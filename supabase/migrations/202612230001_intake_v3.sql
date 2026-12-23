CREATE OR REPLACE FUNCTION public.panah_intake_v3(account_id uuid, action_name text, request_body jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
 mail text; a contract_private.site_checks; f jsonb; info jsonb; stamp text; cid uuid; doc text; fid uuid; k text; refs jsonb:='{}';
begin
 select lower(trim(email)) into strict mail from auth.users where id=account_id and email_confirmed_at is not null and email is not null;
 perform pg_advisory_xact_lock(hashtextextended(mail,41));
 select * into a from contract_private.site_checks where account=account_id for update;

 select id into cid from contract_private.applications where id=a.candidate or lower(trim(form->>'ایمیل'))=mail order by (id=a.candidate) desc nulls last limit 1;
 if found then
 return (select jsonb_build_object('receipt',id,'phase',phase,'sent',sent_at is not null,'gateway',contract_private.gateway_state(id,invite),
 'signed',exists(select from public.contracts c where lower(trim(c.email))=mail and c.created_at>=applications.approved_at),
 'approved',exists(select from public.contracts c where lower(trim(c.email))=mail and c.created_at>=applications.approved_at and c.is_approved)) from contract_private.applications where id=cid);
 end if;
 if action_name='status' then return '{}'::jsonb;end if;
 f:=request_body->'identity';
 if f is null then raise exception 'missing';end if;
 if action_name='begin' then
 if a.day=current_date and a.attempts>=12 then return '{"limit":true}'::jsonb;end if;
 if request_body->>'stage'<>'1' and (a.ticket is null or a.ticket::text is distinct from request_body->>'ticket' or a.checked is null or a.checked<now()-interval '24 hours' or a.result->>'stage' is distinct from (case when f->>'role'='abroad' then 1 else (request_body->>'stage')::int-1 end)::text or a.fields is distinct from to_jsonb(encode(sha256(convert_to((request_body->'previous')::text,'UTF8')),'hex'))) then return '{"expired":true}'::jsonb;end if;
 insert into contract_private.site_checks as t(account,attempts,ticket,fields)
 values(account_id,1,gen_random_uuid(),to_jsonb(encode(sha256(convert_to(f::text,'UTF8')),'hex')))
 on conflict(account) do update set attempts=case when t.day=current_date then t.attempts+1 else 1 end,day=current_date,ticket=t.ticket,fields=t.fields,checked=t.checked,result=t.result returning * into a;
 return jsonb_build_object('attempt',a.attempts,'prior',case when request_body->>'stage'='1' then '{}'::jsonb else a.result end);
 end if;

 if action_name='checked' and a.attempts=(request_body->>'attempt')::int and a.day=current_date then
 update contract_private.site_checks set ticket=gen_random_uuid(),fields=to_jsonb(encode(sha256(convert_to(f::text,'UTF8')),'hex')),result=request_body->'result',checked=now() where account=account_id returning * into a;
 return jsonb_build_object('ticket',a.ticket);end if;
 if a.ticket is null or a.ticket::text is distinct from request_body->>'ticket' or a.fields is distinct from to_jsonb(encode(sha256(convert_to(f::text,'UTF8')),'hex')) then return '{"expired":true}'::jsonb;end if;

 if action_name<>'submit' or a.checked is null or a.checked<now()-interval '24 hours' or a.result->>'stage' is distinct from '3' then return '{"expired":true}'::jsonb;end if;
 info:=request_body->'details';
 if jsonb_typeof(info) is distinct from 'object' or octet_length(info::text)>16000 then raise exception 'invalid';end if;
 foreach k in array array['city','degree','subject','years','specialty','mode','fee','university'] loop
 if jsonb_typeof(info->k) is distinct from 'string' or trim(info->>k)='' or length(info->>k)>300 or trim(info->>k) ~* '^(private:|https?:|data:)' then raise exception 'invalid';end if;
 end loop;
 stamp:=to_char(clock_timestamp() at time zone 'Asia/Tehran','MM/DD/YYYY HH24:MI:SS');
 if not contract_private.import_response(jsonb_build_array(stamp,f->>'name',f->>'mobile',mail,f->>'national',info->>'city',info->>'degree',info->>'subject',f->>'member',info->>'years',info->>'specialty',info->>'mode',info->>'fee',case when f->>'card'<>'' then '****'||right(f->>'card',4) else '' end,f->>'iban','','','','','','','',info->>'university',f->>'birth','')) then raise exception 'retry';end if;
 select id into strict cid from contract_private.applications where source_stamp=stamp;
 foreach k in array array['آپلود رزومه','آپلود پروانه فعالیت','تصویر کارت ملی'] loop
 if k='تصویر کارت ملی' and f->>'role'='abroad' then continue;end if;
 doc:=request_body->'files'->>k;
 if doc is null or length(doc)>2850000 or doc !~ '^data:(application/pdf;base64,JVBER|image/png;base64,iVBOR|image/jpeg;base64,/9j/)' then raise exception 'invalid document';end if;
 insert into contract_private.files(owner_id,content) values(cid,doc) returning id into fid;
 refs:=refs||jsonb_build_object(k,'private:'||fid);
 end loop;
 update contract_private.applications set form=form||refs||jsonb_build_object('منبع','سایت پناه','مسیر',f->>'role','واتساپ',f->>'whatsapp','استان یا کشور',info->>'region','نوع متقاضی',case f->>'role' when 'abroad' then 'روان‌شناس خارج از ایران • بررسی دستی' when 'md' then 'روان‌پزشک • بررسی دستی پروانه' else 'روان‌شناس ایران' end,'گزارش بررسی',a.result::text,'زمان استعلام',a.checked::text) where id=cid;
 update contract_private.site_checks set candidate=cid,fields=null,ticket=null,result=null where account=account_id;
 return jsonb_build_object('receipt',cid);
end $function$
;
revoke all on function public.panah_intake_v3(uuid,text,jsonb) from public,anon,authenticated;
grant execute on function public.panah_intake_v3(uuid,text,jsonb) to service_role;

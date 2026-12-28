begin;
create function workshop_private.refund(order_id uuid,total int,why text) returns void language plpgsql set search_path='' as $$
declare o workshop_private.orders; delta int; credit boolean;
begin
 select * into strict o from workshop_private.orders where id=order_id and outcome='confirmed' for update;
 delta:=total-o.refunded;
 if delta<=0 then return; end if;
 credit:=o.gateway='credit' or (o.prefer_credit and o.gateway='zibal');
 update workshop_private.orders set refunded=total where id=o.id;
 insert into workshop_private.refunds(oid,amount,destination,reason,processed)
 values(o.id,delta,case when credit then 'credit' else o.gateway end,why,case when credit then now() end);
 if credit then
 insert into workshop_private.accounts(person,wallet) values(o.member,delta)
 on conflict(person) do update set wallet=workshop_private.accounts.wallet+delta;
 end if;
end $$;

create function workshop_private.resale() returns trigger language plpgsql set search_path='' as $$
declare previous uuid;
begin
 if new.outcome='confirmed' and not new.publishing and new.fee>0 then
 select id into previous from workshop_private.orders where event_id=new.event_id and withdrawn is not null
 and refunded<fee and withdrawn<=new.created_at order by withdrawn limit 1 for update;
 if found then perform workshop_private.refund(previous,new.fee,'resale'); end if;
 end if;
 return new;
end $$;
create trigger workshop_resale after update of outcome on workshop_private.orders for each row execute function workshop_private.resale();

create function workshop_private.percent(o workshop_private.orders,e workshop_private.events) returns int language sql stable set search_path='' as $$
 select case when e.changed or (now() at time zone 'Asia/Tehran')::date<=workshop_private.workday(o.confirmed_at,7) then 100
 when e.starts-now()>interval '72 hours' then 100 when e.starts-now()>=interval '48 hours' then 75
 when e.starts-now()>=interval '24 hours' then 50 else 0 end
$$;

-- Per-session allocation uses cumulative rounding, so all instalments add up exactly.
create view workshop_private.ledger as
 select e.id,e.title,e.teacher,e.rate,e.lessons,e.cancelled,e.starts,e.minimum,e.reason,e.delivered,e.ads,e.visits,
 count(*) filter(where not o.publishing and o.withdrawn is null)::int registrations,
 coalesce(sum(o.fee) filter(where not o.publishing),0) sales,
 coalesce(sum(o.refunded) filter(where not o.publishing),0) refunds,
 coalesce(sum(o.fee-o.refunded) filter(where o.publishing),0) costs,
 round(coalesce(sum(o.fee-o.refunded) filter(where not o.publishing),0)*e.rate/100.0)::bigint commission,
 coalesce(sum(o.fee-o.refunded) filter(where not o.publishing),0)-
 round(coalesce(sum(o.fee-o.refunded) filter(where not o.publishing),0)*e.rate/100.0)::bigint net
 from workshop_private.events e join workshop_private.orders o on o.event_id=e.id and o.outcome='confirmed'
 where e.published_at is not null group by e.id;
create view workshop_private.dues as
 select s.*,l.teacher,l.title,
 case when l.cancelled is not null then coalesce(s.amount,0)
 else l.net*s.num/l.lessons-l.net*(s.num-1)/l.lessons end earned,
 exists(select from workshop_private.complaints c where c.sid=s.id and c.resolution is null) disputed
 from workshop_private.sessions s join workshop_private.ledger l on l.id=s.event_id;

create function public.workshop_finance(wid uuid default null, management boolean default false) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare u uuid:=auth.uid(); admin boolean:=management and therapist_private.is_owner(u);
begin
 if u is null or (management and admin is not true) then raise exception 'forbidden';end if;
 return jsonb_build_object(
 'visits',workshop_private.visits(u),'rate',workshop_private.rate(u),
 'account',(select to_jsonb(a) from workshop_private.accounts a where person=u),
 'accounts',case when admin then (select jsonb_agg(jsonb_build_object('person',person,'iban',iban,'name',workshop_private.teacher_name(person),'recheck',recheck,'verified',verified))
 from workshop_private.accounts where (iban is not null and not verified) or recheck) end,
 'events',(select jsonb_agg(to_jsonb(l) order by starts desc) from workshop_private.ledger l where (admin or teacher=u) and (wid is null or id=wid)),
 'sessions',(select jsonb_agg(to_jsonb(s) order by ends) from workshop_private.dues s where (admin or teacher=u) and (wid is null or event_id=wid)),
 'complaints',(select jsonb_agg(to_jsonb(c)-'person') from workshop_private.complaints c where admin or person=u),
 'lessons',(select jsonb_agg(jsonb_build_object('id',s.id,'num',num,'ends',ends,'reported',reported) order by num)
 from workshop_private.sessions s join workshop_private.orders o on o.event_id=s.event_id where s.event_id=wid and o.member=u and not o.publishing and o.outcome='confirmed' and o.withdrawn is null),
 'preference',(select prefer_credit from workshop_private.orders where event_id=wid and member=u and outcome='confirmed'), 'percent',(select workshop_private.percent(o,e) from workshop_private.orders o join workshop_private.events e on e.id=o.event_id where e.id=wid and member=u and o.outcome='confirmed'),
 'refunds',(select jsonb_agg(to_jsonb(r)||jsonb_build_object('title',e.title,'receipt',o.receipt,'gateway',o.gateway) order by r.created desc) from workshop_private.refunds r join workshop_private.orders o on o.id=r.oid join workshop_private.events e on e.id=o.event_id where (admin or o.member=u) and (wid is null or e.id=wid)),
 'strikes',(select count(*) from workshop_private.events where teacher=u and reason in ('teacher','absent') and cancelled>now()-interval '6 months'));
end $$;

create function public.workshop_action(kind text,target uuid,details jsonb default '{}') returns void
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); admin boolean:=therapist_private.is_owner(u); val text:=trim(coalesce(details->>'value',''));
 e workshop_private.events; o workshop_private.orders; s workshop_private.dues; a workshop_private.accounts;
 n int; pct int; done int; code text; event_key uuid:=target; amount_due bigint;
begin
 if u is null then raise exception 'forbidden';end if;
 if kind in ('verify','reinstate','refund_paid','approve','paid','resolve','deliver','change','excuse') and admin is not true then raise exception 'forbidden';end if;
 if kind='iban' then
 if workshop_private.teacher_name(u) is null or val !~ '^IR[0-9]{24}$' or mod((substr(val,5)||'1827'||substr(val,3,2))::numeric,97)<>1 then raise exception 'bad_iban';end if;
 insert into workshop_private.accounts(person,iban) values(u,val) on conflict(person) do update set iban=val,verified=false;
 elsif kind='verify' then
 update workshop_private.accounts set verified=true where person=target and person<>u and iban=val and not verified;
 elsif kind='reinstate' then
 update workshop_private.accounts set recheck=false,blocked_until=null where person=target and person<>u and recheck;
 elsif kind='refund_paid' then
 update workshop_private.refunds set processed=now(),reference=val,operator=u where id=target and processed is null and length(val) between 5 and 100
 and amount=(details->>'amount')::int and exists(select from workshop_private.orders where id=oid and member<>u);
 else
 if kind='resolve' then select sid into event_key from workshop_private.complaints where id=target;end if;
 if kind in ('report','approve','withdraw','paid','complain','resolve') then
 select event_id into event_key from workshop_private.sessions where id=event_key;
 end if;
 select * into e from workshop_private.events where id=event_key and published_at is not null for update;
 if not found or (e.cancelled is not null and kind not in ('paid','excuse','resolve','withdraw')) then raise exception 'closed';end if;
 if kind in ('report','approve','withdraw','paid','complain') then
 select * into strict s from workshop_private.dues where id=target;
 if kind='report' and e.teacher=u and s.ends<=now() and s.reported is null
 and not exists(select from workshop_private.sessions where event_id=e.id and num<s.num and reported is null) then
 update workshop_private.sessions set reported=now() where id=target;
 elsif kind='complain' and s.ends<=now() and (s.reported is null or s.reported+interval '48 hours'>now())
 and length(val) between 4 and 500 and exists(select from workshop_private.orders where event_id=e.id and member=u and not publishing and outcome='confirmed' and withdrawn is null) then
 insert into workshop_private.complaints(sid,person,reason) values(target,u,val);
 elsif kind='approve' and e.teacher<>u and not s.disputed and s.reported+interval '48 hours'<=now() and s.approved is null then
 update workshop_private.sessions set approved=now() where id=target;
 elsif kind='withdraw' and e.teacher=u and s.approved is not null and s.requested is null and not s.disputed and s.earned>0 then
 select * into strict a from workshop_private.accounts where person=u and verified for update;
 update workshop_private.sessions set requested=now(),iban=a.iban,amount=s.earned,due=workshop_private.workday(now(),3) where id=target;
 elsif kind='paid' and e.teacher<>u and s.requested is not null and s.paid is null and not s.disputed and length(val) between 5 and 100 and s.amount=(details->>'amount')::bigint then
 update workshop_private.sessions set paid=now(),reference=val where id=target;
 else raise exception 'unavailable';end if;
 elsif kind='resolve' then
 update workshop_private.complaints set resolution=val where id=target and resolution is null and length(val) between 4 and 500 and person<>u and e.teacher<>u;
 elsif kind='deliver' and e.teacher<>u and e.ads ? val and coalesce((e.delivered->>val)::int,0)<(e.ads->>val)::int then
 e.delivered:=e.delivered||jsonb_build_object(val,coalesce((e.delivered->>val)::int,0)+1);
 update workshop_private.events set delivered=e.delivered,fulfilled_at=case when e.delivered=e.ads then now() end where id=e.id;
 elsif kind='change' and e.starts>now() and e.teacher<>u then
 update workshop_private.events set changed=true where id=e.id;
 elsif kind in ('leave','preference','credit') then
 select * into strict o from workshop_private.orders where member=u and event_id=e.id and withdrawn is null and
 ((kind='credit' and outcome is null and deadline>clock_timestamp()) or (kind<>'credit' and outcome='confirmed')) for update;
 if kind='credit' and o.gateway is null then
 update workshop_private.accounts set wallet=wallet-o.fee where person=u and wallet>=o.fee;
 if not found then raise exception 'insufficient_credit';end if;
 update workshop_private.orders set gateway='credit',outcome='confirmed',confirmed_at=now() where id=o.id;
 elsif kind='preference' and o.gateway='zibal' then
 update workshop_private.orders set prefer_credit=(val='yes') where id=o.id;
 elsif kind='leave' and not o.publishing and e.starts>now() then
 pct:=workshop_private.percent(o,e);
 if val<>pct::text then raise exception 'changed';end if;
 update workshop_private.orders set withdrawn=now() where id=o.id;
 perform workshop_private.refund(o.id,round(o.fee*pct::numeric/100)::int,'leave');
 else raise exception 'unavailable';end if;
 elsif kind='cancel' or kind='excuse' then
 if kind='excuse' then
 if e.reason is null or e.reason not in ('teacher','absent') or e.teacher=u then raise exception 'unavailable';end if;
 code:='emergency';
 else
 code:=val;
 if code not in ('teacher','absent','minimum','emergency','platform','technical','change','remaining') or
 (e.teacher<>u and admin is not true) or ((admin is not true or e.teacher=u) and code not in ('teacher','minimum'))
 then raise exception 'forbidden';end if;
 if code='minimum' and (select registrations from workshop_private.ledger where id=e.id)>=e.minimum then raise exception 'minimum_met'; end if;
 if code='remaining' then
 select count(*) into done from workshop_private.sessions where event_id=e.id and approved is not null;
 if done=0 or done>=e.lessons or exists(select from workshop_private.sessions where event_id=e.id and num>done and approved is not null) then raise exception 'unavailable';end if;
 else done:=0;
 if exists(select from workshop_private.sessions where event_id=e.id and requested is not null) then raise exception 'reconcile';end if;
 end if;
 for o in select * from workshop_private.orders where event_id=e.id and outcome='confirmed' and not publishing order by id for update loop
 perform workshop_private.refund(o.id,o.fee-(o.fee::bigint*done/e.lessons)::int,code);
 end loop;
 if done>0 then
 select net into amount_due from workshop_private.ledger where id=e.id;
 select amount_due-coalesce(sum(amount),0) into amount_due from workshop_private.sessions where event_id=e.id and requested is not null;
 select count(*) into n from workshop_private.sessions where event_id=e.id and approved is not null and requested is null;
 if amount_due<0 or (n=0 and amount_due<>0) then raise exception 'reconcile';end if;
 for s in select * from workshop_private.dues where event_id=e.id and approved is not null and requested is null order by num loop
 update workshop_private.sessions set amount=amount_due/n where id=s.id;
 amount_due:=amount_due-amount_due/n;n:=n-1;
 end loop;
 end if;
 end if;
 select * into strict o from workshop_private.orders where event_id=e.id and publishing;
 perform workshop_private.refund(o.id,o.fee-workshop_private.ad_fee(e.delivered)-
 case when e.visits or code in ('platform','emergency') then 0 else 200000 end,code);
 update workshop_private.events set cancelled=coalesce(cancelled,now()),reason=code,restored=code in ('platform','emergency') where id=e.id;
 perform pg_advisory_xact_lock(hashtextextended(e.teacher::text,724));
 select count(*) into n from workshop_private.events where teacher=e.teacher and reason in ('teacher','absent') and cancelled>now()-interval '6 months';
 if code in ('teacher','absent') or kind='excuse' then
 insert into workshop_private.accounts(person,blocked_until,recheck)
 values(e.teacher,case when n>=3 then now()+interval '30 days' when n=2 then now()+interval '14 days' end,n>=4)
 on conflict(person) do update set blocked_until=excluded.blocked_until,recheck=excluded.recheck;
 end if;
 perform 1;
 else raise exception 'forbidden';end if;
 end if;
 if not found then raise exception 'changed';end if;
 insert into workshop_private.audit values(u,kind,target,now());
end $$;
revoke all on all functions in schema workshop_private from public,anon,authenticated;
revoke all on function public.workshop_finance(uuid,boolean),public.workshop_action(text,uuid,jsonb) from public,anon;
grant execute on function public.workshop_finance(uuid,boolean),public.workshop_action(text,uuid,jsonb) to authenticated;
commit;

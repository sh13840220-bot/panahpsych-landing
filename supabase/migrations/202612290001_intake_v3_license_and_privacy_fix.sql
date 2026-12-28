-- Fix & harden panah_intake_v3:
-- 1. Preserve 'آپلود پروانه فعالیت' for md and abroad roles (only ir uses online PCOIRAN license lookup).
-- 2. Avoid storing NULL for 'شماره پروانه' in applications.form (coalesce to '').
-- 3. Prevent unauthenticated email enumeration: guests get {"existing": true} instead of another person's UUID/phase.
-- 4. Add hashed-IP rate limiting (max 20 checks/day/IP, max 5 distinct guest emails/day/IP) to prevent Jibit API abuse.
-- 5. Enable RLS on contract_private.guest_checks & intake_ip_limits, and revoke execute on legacy panah_site_intake.

alter table contract_private.guest_checks enable row level security;
revoke all on contract_private.guest_checks from public, anon, authenticated;

create table if not exists contract_private.intake_ip_limits (
  ip_hash text primary key,
  day date not null default current_date,
  attempts int not null default 0,
  guest_emails text[] not null default '{}'::text[]
);
alter table contract_private.intake_ip_limits enable row level security;
revoke all on contract_private.intake_ip_limits from public, anon, authenticated;

revoke all on function public.panah_site_intake(uuid, text, jsonb) from public, anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.panah_intake_v3(account_id uuid, action_name text, request_body jsonb DEFAULT '{}'::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  mail text;
  a contract_private.site_checks;
  g contract_private.guest_checks;
  ip_row contract_private.intake_ip_limits;
  ip_key text;
  cur_day date;
  cur_attempts int;
  cur_ticket uuid;
  cur_fields jsonb;
  cur_result jsonb;
  cur_checked timestamptz;
  cur_candidate uuid;
  f jsonb;
  info jsonb;
  stamp text;
  cid uuid;
  doc text;
  fid uuid;
  k text;
  refs jsonb := '{}';
begin
  if account_id is not null then
    select lower(trim(email)) into strict mail
    from auth.users
    where id = account_id and email_confirmed_at is not null and email is not null;
    perform pg_advisory_xact_lock(hashtextextended(mail, 41));
    select * into a from contract_private.site_checks where account = account_id for update;
    cur_day := a.day;
    cur_attempts := a.attempts;
    cur_ticket := a.ticket;
    cur_fields := a.fields;
    cur_result := a.result;
    cur_checked := a.checked;
    cur_candidate := a.candidate;
  else
    mail := lower(trim(coalesce(request_body->'identity'->>'email', request_body->>'email', '')));
    if mail = '' or length(mail) > 254 or mail !~ '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$' then
      raise exception 'invalid_email';
    end if;
    perform pg_advisory_xact_lock(hashtextextended(mail, 41));
    select * into g from contract_private.guest_checks where email_key = mail for update;
    cur_day := g.day;
    cur_attempts := g.attempts;
    cur_ticket := g.ticket;
    cur_fields := g.fields;
    cur_result := g.result;
    cur_checked := g.checked;
    cur_candidate := g.candidate;
  end if;

  select id into cid
  from contract_private.applications
  where id = cur_candidate or lower(trim(form->>'ایمیل')) = mail
  order by (id = cur_candidate) desc nulls last
  limit 1;

  if found then
    if account_id is null then
      return '{"existing":true}'::jsonb;
    end if;
    return (
      select jsonb_build_object(
        'receipt', id,
        'phase', phase,
        'sent', sent_at is not null,
        'gateway', contract_private.gateway_state(id, invite),
        'signed', exists(select from public.contracts c where lower(trim(c.email)) = mail and c.created_at >= applications.approved_at),
        'approved', exists(select from public.contracts c where lower(trim(c.email)) = mail and c.created_at >= applications.approved_at and c.is_approved)
      )
      from contract_private.applications
      where id = cid
    );
  end if;

  if action_name = 'status' then
    return '{}'::jsonb;
  end if;

  f := request_body->'identity';
  if f is null then
    raise exception 'missing';
  end if;

  if action_name = 'begin' then
    if cur_day = current_date and cur_attempts >= 12 then
      return '{"limit":true}'::jsonb;
    end if;

    ip_key := nullif(left(trim(coalesce(request_body->>'ip_hash', '')), 64), '');
    if ip_key is not null then
      insert into contract_private.intake_ip_limits(ip_hash, day, attempts, guest_emails)
      values (ip_key, current_date, 0, '{}'::text[])
      on conflict (ip_hash) do nothing;

      select * into strict ip_row from contract_private.intake_ip_limits where ip_hash = ip_key for update;
      if ip_row.day <> current_date then
        ip_row.day := current_date;
        ip_row.attempts := 0;
        ip_row.guest_emails := '{}'::text[];
      end if;

      if ip_row.attempts >= 20 then
        return '{"ipLimit":true,"limit":true}'::jsonb;
      end if;
      if account_id is null and not (mail = any(ip_row.guest_emails)) and coalesce(cardinality(ip_row.guest_emails), 0) >= 5 then
        return '{"ipLimit":true,"limit":true}'::jsonb;
      end if;

      update contract_private.intake_ip_limits
      set day = current_date,
          attempts = ip_row.attempts + 1,
          guest_emails = case
            when account_id is null and not (mail = any(ip_row.guest_emails))
              then array_append(ip_row.guest_emails, mail)
            else ip_row.guest_emails
          end
      where ip_hash = ip_key;
    end if;

    if request_body->>'stage' <> '1' and (
      cur_ticket is null
      or cur_ticket::text is distinct from request_body->>'ticket'
      or cur_checked is null
      or cur_checked < now() - interval '24 hours'
      or cur_result->>'stage' is distinct from (case when f->>'role' = 'abroad' then 1 else (request_body->>'stage')::int - 1 end)::text
      or cur_fields is distinct from to_jsonb(encode(sha256(convert_to((request_body->'previous')::text, 'UTF8')), 'hex'))
    ) then
      return '{"expired":true}'::jsonb;
    end if;

    if account_id is not null then
      insert into contract_private.site_checks as t(account, attempts, ticket, fields)
      values (account_id, 1, gen_random_uuid(), to_jsonb(encode(sha256(convert_to(f::text, 'UTF8')), 'hex')))
      on conflict(account) do update
        set attempts = case when t.day = current_date then t.attempts + 1 else 1 end,
            day = current_date,
            ticket = t.ticket,
            fields = t.fields,
            checked = t.checked,
            result = t.result
      returning * into a;
      return jsonb_build_object('attempt', a.attempts, 'prior', case when request_body->>'stage' = '1' then '{}'::jsonb else a.result end);
    else
      insert into contract_private.guest_checks as t(email_key, attempts, ticket, fields)
      values (mail, 1, gen_random_uuid(), to_jsonb(encode(sha256(convert_to(f::text, 'UTF8')), 'hex')))
      on conflict(email_key) do update
        set attempts = case when t.day = current_date then t.attempts + 1 else 1 end,
            day = current_date,
            ticket = t.ticket,
            fields = t.fields,
            checked = t.checked,
            result = t.result
      returning * into g;
      return jsonb_build_object('attempt', g.attempts, 'prior', case when request_body->>'stage' = '1' then '{}'::jsonb else g.result end);
    end if;
  end if;

  if action_name = 'checked' and cur_attempts = (request_body->>'attempt')::int and cur_day = current_date then
    if account_id is not null then
      update contract_private.site_checks
      set ticket = gen_random_uuid(),
          fields = to_jsonb(encode(sha256(convert_to(f::text, 'UTF8')), 'hex')),
          result = request_body->'result',
          checked = now()
      where account = account_id
      returning * into a;
      return jsonb_build_object('ticket', a.ticket);
    else
      update contract_private.guest_checks
      set ticket = gen_random_uuid(),
          fields = to_jsonb(encode(sha256(convert_to(f::text, 'UTF8')), 'hex')),
          result = request_body->'result',
          checked = now()
      where email_key = mail
      returning * into g;
      return jsonb_build_object('ticket', g.ticket);
    end if;
  end if;

  if cur_ticket is null
     or cur_ticket::text is distinct from request_body->>'ticket'
     or cur_fields is distinct from to_jsonb(encode(sha256(convert_to(f::text, 'UTF8')), 'hex')) then
    return '{"expired":true}'::jsonb;
  end if;

  if action_name <> 'submit'
     or cur_checked is null
     or cur_checked < now() - interval '24 hours'
     or cur_result->>'stage' is distinct from '3' then
    return '{"expired":true}'::jsonb;
  end if;

  info := request_body->'details';
  if jsonb_typeof(info) is distinct from 'object' or octet_length(info::text) > 16000 then
    raise exception 'invalid';
  end if;
  foreach k in array array['city', 'degree', 'subject', 'years', 'specialty', 'mode', 'fee', 'university'] loop
    if jsonb_typeof(info->k) is distinct from 'string'
       or trim(info->>k) = ''
       or length(info->>k) > 300
       or trim(info->>k) ~* '^(private:|https?:|data:)' then
      raise exception 'invalid';
    end if;
  end loop;

  stamp := to_char(clock_timestamp() at time zone 'Asia/Tehran', 'MM/DD/YYYY HH24:MI:SS');
  if not contract_private.import_response(
    jsonb_build_array(
      stamp,
      f->>'name',
      f->>'mobile',
      mail,
      f->>'national',
      info->>'city',
      info->>'degree',
      info->>'subject',
      f->>'member',
      info->>'years',
      info->>'specialty',
      info->>'mode',
      info->>'fee',
      case when f->>'card' <> '' then '****' || right(f->>'card', 4) else '' end,
      f->>'iban',
      '', '', '', '', '', '', '',
      info->>'university',
      f->>'birth',
      ''
    )
  ) then
    raise exception 'retry';
  end if;

  select id into strict cid from contract_private.applications where source_stamp = stamp;

  foreach k in array array['آپلود رزومه', 'آپلود پروانه فعالیت', 'تصویر کارت ملی'] loop
    if k = 'تصویر کارت ملی' and f->>'role' = 'abroad' then
      continue;
    end if;
    if k = 'آپلود پروانه فعالیت' and f->>'role' = 'ir' then
      continue;
    end if;
    doc := request_body->'files'->>k;
    if doc is null
       or length(doc) > 2850000
       or doc !~ '^data:(application/pdf;base64,JVBER|image/png;base64,iVBOR|image/jpeg;base64,/9j/)' then
      raise exception 'invalid document';
    end if;
    insert into contract_private.files(owner_id, content) values (cid, doc) returning id into fid;
    refs := refs || jsonb_build_object(k, 'private:' || fid);
  end loop;

  update contract_private.applications
  set form = form || refs || jsonb_build_object(
    'شماره پروانه', coalesce(f->>'license', ''),
    'منبع', 'سایت پناه',
    'مسیر', f->>'role',
    'واتساپ', coalesce(f->>'whatsapp', ''),
    'استان یا کشور', info->>'region',
    'نوع متقاضی', case f->>'role'
      when 'abroad' then 'روان‌شناس خارج از ایران • بررسی دستی'
      when 'md' then 'روان‌پزشک • بررسی دستی پروانه'
      else 'روان‌شناس ایران'
    end,
    'گزارش بررسی', cur_result::text,
    'زمان استعلام', cur_checked::text
  )
  where id = cid;

  if account_id is not null then
    update contract_private.site_checks set candidate = cid, fields = null, ticket = null, result = null where account = account_id;
  else
    update contract_private.guest_checks set candidate = cid, fields = null, ticket = null, result = null where email_key = mail;
  end if;

  return jsonb_build_object('receipt', cid);
end
$function$;

revoke all on function public.panah_intake_v3(uuid, text, jsonb) from public, anon, authenticated;
grant execute on function public.panah_intake_v3(uuid, text, jsonb) to service_role;

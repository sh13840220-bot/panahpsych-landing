-- Restore the four previous routine definitions and the original RPC grants.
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

CREATE OR REPLACE FUNCTION public.panah_applications()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
 perform therapist_private.actor(true);
 return coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'form',form,'gateway',contract_private.gateway_state(a.id,a.invite),'approved',approved_at,'sent',sent_at,'phase',phase,'rev',revision,'wanted',wanted,'manual_ticket',case when deadline>now() and phase='correction' and (select kind from contract_private.trail tt where tt.candidate=a.id and tt.kind in ('correction','offline') order by tt.at_time desc limit 1)='offline' then fix end,'deadline',coalesce(deadline,i.expires_at),
 'signed',exists(select from public.contracts c where lower(trim(c.email))=lower(trim(form->>'ایمیل')) and c.created_at>=a.approved_at),
 'trail',coalesce((select jsonb_agg(to_jsonb(t)-'actor'-'candidate' order by t.at_time desc) from contract_private.trail t where t.candidate=a.id),'[]'::jsonb)) order by to_timestamp(source_stamp,'MM/DD/YYYY HH24:MI:SS') desc) from contract_private.applications a left join contract_private.invites i on i.token=a.invite),'[]'::jsonb);
end $function$;

CREATE OR REPLACE FUNCTION public.partner_terms_v2(ticket uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  today date := (now() at time zone 'Asia/Tehran')::date;
  first_day date;
  next_day date;
  following date;
  year_no int;
  idx int;
  mm int;
  dd int;
  final_day date;
  prefix text;
  app_row contract_private.applications;
  inv_email text;
  gw text;
  latest_session contract_private.kyc_sessions;
  rev_row contract_private.kyc_reviews;
  draft_fields jsonb;
  raw_sheba text;
begin
  select email into inv_email from contract_private.invites where token = ticket and expires_at > now();
  if inv_email is null then raise exception 'invalid'; end if;

  select * into app_row from contract_private.applications where invite = ticket;
  select y, d into strict year_no, first_day from contract_private.nowruz where d <= today order by d desc limit 1;
  select d into strict next_day from contract_private.nowruz where y = year_no + 1;
  select d into strict following from contract_private.nowruz where y = year_no + 2;
  idx := today - first_day;
  mm := case when idx < 186 then idx / 31 + 1 else (idx - 186) / 30 + 7 end;
  dd := case when idx < 186 then idx % 31 + 1 else (idx - 186) % 30 + 1 end;
  final_day := least(next_day + idx, following - 1);
  prefix := '/' || lpad(mm::text, 2, '0') || '/';

  gw := case when app_row.id is not null then contract_private.gateway_state(app_row.id, app_row.invite) else null end;

  select * into latest_session from contract_private.kyc_sessions
  where invitation = ticket
  order by created_at desc
  limit 1;

  select * into rev_row from contract_private.kyc_reviews
  where invitation = ticket
  limit 1;

  select fields into draft_fields from contract_private.invite_drafts where invitation = ticket;

  raw_sheba := regexp_replace(upper(coalesce(app_row.form->>'شماره شبا', '')), '^IR', '');

  return jsonb_build_object(
    'role', app_row.form->>'مسیر',
    'gateway', gw,
    'postal', (select postal from contract_private.terms where version = '2.0'),
    'version', '2.0',
    'starts', today,
    'ends', final_day,
    'start', year_no::text || prefix || lpad(dd::text, 2, '0'),
    'end', (year_no + 1)::text || prefix || lpad((dd - (next_day + idx - final_day))::text, 2, '0'),
    'prefill', case when app_row.id is null then null else jsonb_build_object(
      'name', coalesce(app_row.form->>'نام و نام خانوادگی', ''),
      'nationalId', coalesce(app_row.form->>'کد ملی', ''),
      'systemId', coalesce(app_row.form->>'شماره نظام روانشناسی', ''),
      'licenseId', coalesce(app_row.form->>'شماره پروانه', ''),
      'phone', coalesce(nullif(app_row.form->>'شماره موبایل', ''), nullif(app_row.form->>'واتساپ', ''), ''),
      'email', coalesce(nullif(trim(app_row.form->>'ایمیل'), ''), inv_email),
      'sheba', raw_sheba,
      'hasBirthDate', coalesce(trim(app_row.form->>'تاریخ تولد شمسی'), '') ~ '^13\d{2}/(0[1-9]|1[012])/(0[1-9]|[12]\d|3[01])$'
    ) end,
    'draft', coalesce(draft_fields, '{}'::jsonb),
    'kyc', case when gw is null then null else jsonb_build_object(
      'state', gw,
      'reference', coalesce(latest_session.reference, rev_row.reference),
      'verifiedAt', coalesce(latest_session.verified_at, rev_row.confirmed_at),
      'reason', latest_session.failure_reason,
      'paymentUrl', case when gw = 'payment_pending' then latest_session.payment_url else null end,
      'gatewayLink', case when gw in ('pending', 'payment_pending') then latest_session.gateway_link else null end,
      'expiresAt', latest_session.expires_at
    ) end
  );
end
$function$;

CREATE OR REPLACE FUNCTION public.submit_invited_contract(invitation uuid, payload jsonb)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  recipient text;
  terms jsonb;
  cid uuid;
  signed_id text;
  original jsonb;
  v_method text;
  v_ref text;
  v_at timestamptz;
  v_summary jsonb;
  v_snapshot jsonb;
  v_sha text;
  signed_ts timestamptz := now();
  p_nat text;
  o_nat text;
  p_phone text;
  o_phone text;
  p_med text;
  p_lic text;
  o_lic text;
  o_med text;
  p_sheba text;
  o_sheba text;
begin
  select id into cid from contract_private.applications where invite = invitation for update;
  terms := public.partner_terms_v2(invitation);

  p_nat := regexp_replace(translate(trim(coalesce(payload->>'national_id', '')), '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'), '[\s-]', '', 'g');
  p_phone := regexp_replace(translate(trim(coalesce(payload->>'phone', '')), '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'), '[\s-]', '', 'g');
  p_med := regexp_replace(translate(trim(coalesce(payload->>'medical_id', '')), '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'), '[\s-]', '', 'g');
  p_lic := regexp_replace(translate(trim(coalesce(payload->>'license_id', '')), '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'), '[\s-]', '', 'g');
  p_sheba := regexp_replace(upper(regexp_replace(translate(trim(coalesce(payload->>'sheba', '')), '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'), '[\s-]', '', 'g')), '^IR', '');

  if terms->>'role' = 'abroad' then
    select form into strict original from contract_private.applications where id = cid;
    if terms->>'gateway' is not null or payload->'accepted' is distinct from 'true'::jsonb then
      raise exception 'پذیرش قرارداد لازم است';
    end if;
    o_phone := regexp_replace(translate(trim(coalesce(nullif(original->>'واتساپ', ''), original->>'شماره موبایل', '')), '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'), '[\s-]', '', 'g');
    if p_phone is distinct from o_phone
      or regexp_replace(translate(coalesce(payload->>'full_name', ''), 'يك', 'یک'), '[[:space:]‌]', '', 'g') is distinct from regexp_replace(translate(coalesce(original->>'نام و نام خانوادگی', ''), 'يك', 'یک'), '[[:space:]‌]', '', 'g') then
      raise exception 'نام و شماره واتساپ باید با درخواست یکسان باشند';
    end if;
    if coalesce(payload->>'signature_data', '') !~ '^data:image/(jpeg;base64,/9j/|png;base64,iVBORw0KGgo)[A-Za-z0-9+/]+={0,2}$'
      or length(payload->>'signature_data') not between 100 and 6990540 then
      raise exception 'عکس امضا و تاریخ با فرمت JPG یا PNG تا پنج مگابایت الزامی است';
    end if;
  elsif terms->>'gateway' is not null then
    if terms->>'gateway' <> 'verified' then
      raise exception 'نتیجه موفق احراز هویت جیبیت هنوز ثبت نشده است.';
    end if;
    select form into strict original from contract_private.applications where id = cid;
    o_nat := regexp_replace(translate(trim(coalesce(original->>'کد ملی', '')), '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'), '[\s-]', '', 'g');
    o_phone := regexp_replace(translate(trim(coalesce(original->>'شماره موبایل', '')), '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'), '[\s-]', '', 'g');
    o_med := regexp_replace(translate(trim(coalesce(original->>'شماره نظام روانشناسی', '')), '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'), '[\s-]', '', 'g');
    o_lic := regexp_replace(translate(trim(coalesce(original->>'شماره پروانه', '')), '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'), '[\s-]', '', 'g');
    o_sheba := regexp_replace(upper(regexp_replace(translate(trim(coalesce(original->>'شماره شبا', '')), '۰۱۲۳۴۵۶۷۸۹٠١٢٣٤٥٦٧٨٩', '01234567890123456789'), '[\s-]', '', 'g')), '^IR', '');
    if p_nat is distinct from o_nat
      or p_phone is distinct from o_phone
      or (original->>'مسیر' = 'md' and p_med = '')
      or (coalesce(original->>'مسیر', '') <> 'md' and p_med is distinct from o_med)
      or (coalesce(original->>'مسیر', '') <> 'md' and o_lic <> '' and p_lic is distinct from o_lic)
      or p_sheba is distinct from o_sheba
      or regexp_replace(translate(coalesce(payload->>'full_name', ''), 'يك', 'یک'), '[[:space:]‌]', '', 'g') is distinct from regexp_replace(translate(coalesce(original->>'نام و نام خانوادگی', ''), 'يك', 'یک'), '[[:space:]‌]', '', 'g') then
      raise exception 'نام، کد ملی، شماره نظام، موبایل و شبا باید با درخواست تأییدشده یکسان باشند.';
    end if;
  end if;

  if payload->>'version' is distinct from terms->>'version' or payload->>'starts' is distinct from terms->>'starts' then
    raise exception 'تاریخ یا نسخه قرارداد تغییر کرده است. صفحه را تازه‌سازی و متن را دوباره بررسی کنید.';
  end if;
  if coalesce(trim(payload->>'address'), '') = '' then
    raise exception 'نشانی درمانگر الزامی است';
  end if;

  delete from contract_private.invites
  where token = invitation and expires_at > now() and lower(email) = lower(trim(payload->>'email'))
  returning email into recipient;
  if recipient is null then
    raise exception 'دعوت‌نامه نامعتبر، استفاده‌شده یا منقضی است';
  end if;

  if terms->>'gateway' = 'verified' then
    if payload->'accepted' is distinct from 'true'::jsonb then
      raise exception 'پذیرش قرارداد لازم است';
    end if;
    payload := payload - 'signature_data';
  end if;

  if (terms->>'gateway' is null and coalesce(payload->>'signature_data', '') not like 'data:image/%')
     or octet_length(payload::text) > 32000000 then
    raise exception 'تصویر امضا یا اندازه فایل معتبر نیست';
  end if;

  insert into public.contracts(full_name, national_id, email, phone, father_name, medical_id, license_id, sheba, address, signature_data, pdf_data, is_approved)
  values (
    payload->>'full_name',
    p_nat,
    recipient,
    p_phone,
    payload->>'father_name',
    p_med,
    nullif(p_lic, ''),
    p_sheba,
    payload->>'address',
    payload->>'signature_data',
    payload->>'pdf_data',
    false
  )
  returning id::text into signed_id;

  if terms->>'gateway' = 'verified' then
    insert into contract_private.intake_acceptances(candidate, invitation, contract_id, version, verified_at, verification_reference, verified_by)
    select cid, $1, signed_id, terms->>'version', k.confirmed_at, k.reference, k.confirmed_by
    from contract_private.kyc_reviews k
    where k.candidate = cid and k.invitation = $1 and k.confirmed_at is not null;
    if not found then
      raise exception 'نتیجه احراز هویت موجود نیست';
    end if;

    select k.reference, k.confirmed_at, s.result_summary
    into v_ref, v_at, v_summary
    from contract_private.kyc_reviews k
    left join lateral (
      select result_summary from contract_private.kyc_sessions
      where invitation = $1 and status = 'verified'
      order by verified_at desc nulls last limit 1
    ) s on true
    where k.candidate = cid and k.invitation = $1 and k.confirmed_at is not null;

    v_method := 'jibit_biometric';
  elsif terms->>'role' = 'abroad' then
    v_method := 'abroad_photo';
    v_at := signed_ts;
  else
    v_method := 'signature_image';
    v_at := signed_ts;
  end if;

  insert into contract_private.signed_terms(candidate, contract_id, version, starts, ends, legal_address)
  values (cid, signed_id, terms->>'version', (terms->>'starts')::date, (terms->>'ends')::date, terms->>'postal');

  v_snapshot := jsonb_build_object(
    'contract_id', signed_id,
    'version', terms->>'version',
    'starts', terms->>'starts',
    'ends', terms->>'ends',
    'start_jalali', terms->>'start',
    'end_jalali', terms->>'end',
    'legal_address', terms->>'postal',
    'role', terms->>'role',
    'gender', coalesce(payload->>'gender', ''),
    'full_name', payload->>'full_name',
    'father_name', coalesce(payload->>'father_name', ''),
    'national_id', p_nat,
    'medical_id', p_med, 'license_id', p_lic,
    'phone', p_phone,
    'email', recipient,
    'sheba', p_sheba,
    'address', payload->>'address',
    'accepted_discipline', true,
    'verification_method', v_method,
    'verification_reference', v_ref,
    'verified_at', v_at,
    'signed_at', signed_ts
  );

  v_sha := encode(sha256(convert_to(v_snapshot::text || '|' || coalesce(md5(payload->>'pdf_data'), ''), 'UTF8')), 'hex');

  insert into contract_private.legal_archives(
    contract_id, candidate_id, invitation_token,
    verification_method, verification_reference, verified_at, verification_summary,
    contract_snapshot, document_sha256, archived_at
  ) values (
    signed_id::uuid, cid, invitation,
    v_method, v_ref, v_at, v_summary,
    v_snapshot, v_sha, signed_ts
  );

  delete from contract_private.invite_drafts where invitation = $1;

  if cid is not null then
    update contract_private.applications set revision = revision + 1, phase = 'signed' where id = cid;
    insert into contract_private.trail(candidate, kind, body)
    values (
      cid,
      'signed',
      case when terms->>'role' = 'abroad' then 'عکس متقاضی با برگه امضا و تاریخ، نیازمند بررسی دستی · ' else '' end
      || 'قرارداد نسخه ۲ · ' || (terms->>'start') || ' تا ' || (terms->>'end')
      || coalesce(' · گواهی جیبیت: ' || v_ref, '')
    );
  end if;
end
$function$;

grant execute on function public.panah_gateway_review(uuid, integer, text, text) to authenticated;
grant execute on function public.panah_verification_input(uuid, text) to authenticated;
grant execute on function public.panah_owner_registry_input(uuid) to authenticated;
grant execute on function public.contract_kyc_prepare(uuid, text) to service_role;
grant execute on function public.contract_kyc_store_session(uuid, text, text) to service_role;
grant execute on function public.contract_kyc_lookup(uuid, text) to service_role;
grant execute on function public.contract_kyc_finalize(uuid, text, text, text, jsonb) to service_role;
grant execute on function public.request_contract_sms(uuid) to anon, authenticated;

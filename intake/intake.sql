-- Private backend entry only. Provide verified identity and trusted document URLs
-- after server-side validation. No public RPC and no client-controlled status.
create or replace function contract_private.submit_site_intake(
  applicant uuid, details jsonb, license_url text, resume_url text
) returns uuid language plpgsql security invoker set search_path='' as $$
declare
  mail text;
  stamp text;
  candidate uuid;
begin
  select email into strict mail from auth.users
    where id=applicant and email_confirmed_at is not null and email is not null;
  perform pg_advisory_xact_lock(hashtextextended(lower(mail),0));
  select id into candidate from contract_private.applications
    where lower(trim(form->>'ایمیل'))=lower(mail) order by source_stamp desc limit 1;
  if candidate is not null then return candidate; end if;
  if coalesce(details->>'nationalCode','') !~ '^[0-9]{10}$'
    or coalesce(details->>'mobile','') !~ '^09[0-9]{9}$'
    or coalesce(details->>'birthDate','') !~ '^[0-9]{4}/[0-9]{2}/[0-9]{2}$'
    or coalesce(details->>'registry','') !~ '^[0-9]{1,12}$'
    or coalesce(trim(details->>'name'),'')=''
    or coalesce(license_url,'')='' or coalesce(resume_url,'')=''
    then raise exception 'incomplete application'; end if;
  stamp:=to_char(clock_timestamp() at time zone 'Asia/Tehran','MM/DD/YYYY HH24:MI:SS');
  if not contract_private.import_response(jsonb_build_array(
    stamp,details->>'name',details->>'mobile',mail,details->>'nationalCode',
    details->>'city',details->>'degree',details->>'field',details->>'registry',
    details->>'experience',details->>'specialty',details->>'session',details->>'fee',
    '','','',license_url,resume_url,details->>'notes','','','',details->>'university',details->>'birthDate',''
  )) then raise exception 'retry intake' using errcode='40001'; end if;
  select id into strict candidate from contract_private.applications where source_stamp=stamp;
  return candidate;
end $$;
revoke all on function contract_private.submit_site_intake(uuid,jsonb,text,text) from public, anon, authenticated;

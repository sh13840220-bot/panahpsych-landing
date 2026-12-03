-- Public card information and rates are maintained by Panah through Table Editor.
create table public.booking_profiles (
  psychologist_id uuid primary key references public.psychologists(id),
  degree text,
  photo_url text check (photo_url like 'https://%')
);
create table public.visit_rates (
  psychologist_id uuid references public.psychologists(id),
  kind text check (kind in ('online','phone','in_person')),
  duration_minutes smallint check (duration_minutes in (45,60)),
  fee_toman integer not null check (fee_toman > 0),
  primary key (psychologist_id,kind,duration_minutes)
);
alter table public.visit_offices add column province text, add column city text, add column country text default 'ایران';

create table public.booking_payments (
  id uuid primary key default gen_random_uuid(),
  slot_id uuid not null,
  client_id uuid not null references auth.users(id),
  client_name text not null check (length(trim(client_name)) between 2 and 100),
  location text not null check (length(trim(location)) between 1 and 240),
  therapist text not null,
  starts_at timestamptz not null,
  kind text not null,
  duration_minutes smallint not null,
  office text,
  fee_toman integer not null check (fee_toman>0),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  tracking_code text,
  status text not null default 'waiting' check (status in ('waiting','review','confirmed','rejected','cancelled','late'))
);
create index payment_slot on public.booking_payments(slot_id,status);
create index payment_owner on public.booking_payments(client_id,created_at desc);
create unique index one_confirmed_reference on public.booking_payments(tracking_code) where status='confirmed';
alter table public.booking_profiles enable row level security;
alter table public.visit_rates enable row level security;
alter table public.booking_payments enable row level security;
revoke all on public.booking_profiles,public.visit_rates,public.booking_payments from public,anon,authenticated;
grant select on public.booking_payments to authenticated;
create policy own_receipts on public.booking_payments for select to authenticated using (client_id=(select auth.uid()));

create function public.booking_options(mode text, visit_day date default null)
returns jsonb language sql stable security definer set search_path='' as $$
  with free as (
    select s.*, (s.starts_at at time zone 'Asia/Tehran')::date as day, p.full_name,p.specialty
    from public.appointment_slots s join public.psychologists p on p.id=s.psychologist_id
    where p.status='active' and s.kind=mode and s.is_open and s.starts_at>now() and s.client_id is null
      and not exists(select from public.booking_payments b where b.slot_id=s.id and
        (b.status='review' or (b.status='waiting' and b.expires_at>now())))
  )
  select jsonb_build_object(
    'days',coalesce((select jsonb_agg(distinct day order by day) from free),'[]'),
    'slots',coalesce((select jsonb_agg(jsonb_build_object(
      'id',s.id,'psychologist_id',s.psychologist_id,'therapist',s.full_name,'specialty',s.specialty,
      'degree',pr.degree,'photo_url',pr.photo_url,'fee_toman',r.fee_toman,'starts_at',s.starts_at,
      'duration_minutes',s.duration_minutes,'country',o.country,'province',o.province,'city',o.city,
      'office_name',o.name,'office_address',o.address) order by s.starts_at,s.id)
      from free s left join public.booking_profiles pr on pr.psychologist_id=s.psychologist_id
      left join public.visit_rates r on r.psychologist_id=s.psychologist_id and r.kind=s.kind and r.duration_minutes=s.duration_minutes
      left join public.visit_offices o on o.id=s.office_id where s.day=visit_day),'[]')
  )
$$;

create function public.start_booking(visit uuid, full_name_input text, location_input text,
  quoted_fee integer, expected_start timestamptz, expected_kind text, expected_duration integer, expected_office text)
returns public.booking_payments language plpgsql security definer set search_path='' as $$
declare s public.appointment_slots; b public.booking_payments; therapist_name text; price integer; office_label text;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  select * into s from public.appointment_slots where id=visit for update;
  if not found or s.client_id is not null or not s.is_open or s.starts_at<=now() or s.psychologist_id=auth.uid() then raise exception 'unavailable'; end if;
  select p.full_name,r.fee_toman into therapist_name,price from public.psychologists p
    join public.visit_rates r on r.psychologist_id=p.id and r.kind=s.kind and r.duration_minutes=s.duration_minutes
    where p.id=s.psychologist_id and p.status='active';
  select concat_ws('، ',name,address) into office_label from public.visit_offices where id=s.office_id;
  if price is null or price is distinct from quoted_fee or s.starts_at is distinct from expected_start or
     s.kind is distinct from expected_kind or s.duration_minutes is distinct from expected_duration or
     office_label is distinct from expected_office then raise exception 'quote_changed'; end if;
  select * into b from public.booking_payments where slot_id=visit and (status='review' or (status='waiting' and expires_at>now())) limit 1;
  if found then
    if b.client_id=auth.uid() then return b; end if;
    raise exception 'unavailable';
  end if;
  insert into public.booking_payments(slot_id,client_id,client_name,location,therapist,starts_at,kind,duration_minutes,office,fee_toman,expires_at)
    values(visit,auth.uid(),trim(full_name_input),trim(location_input),therapist_name,s.starts_at,s.kind,s.duration_minutes,office_label,price,least(now()+interval '15 minutes',s.starts_at))
    returning * into b;
  return b;
end $$;

create function public.report_booking_payment(payment_id uuid, reference_input text)
returns public.booking_payments language plpgsql security definer set search_path='' as $$
declare b public.booking_payments;
begin
  select * into b from public.booking_payments where id=payment_id and client_id=auth.uid();
  if not found then raise exception 'unknown_payment'; end if;
  perform 1 from public.appointment_slots where id=b.slot_id for update;
  select * into b from public.booking_payments where id=payment_id for update;
  if b.status<>'waiting' then return b; end if;
  if reference_input is null then
    update public.booking_payments set status='cancelled' where id=b.id returning * into b;
  else
    if length(trim(reference_input)) not between 4 and 64 then raise exception 'invalid_reference'; end if;
    update public.booking_payments set tracking_code=trim(reference_input),
      status=case when expires_at>clock_timestamp() then 'review' else 'late' end
      where id=b.id returning * into b;
  end if;
  return b;
end $$;

-- Staff change review to confirmed only after matching the bank reference and amount.
create function public.confirm_booking_payment() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if old.status='confirmed' then raise exception 'already_confirmed'; end if;
  if new.status='confirmed' then
    if old.status<>'review' or old.tracking_code is null or new.tracking_code is distinct from old.tracking_code then raise exception 'review_required'; end if;
    update public.appointment_slots set client_id=old.client_id,client_name=old.client_name,status='confirmed'
      where id=old.slot_id and starts_at=old.starts_at and starts_at>now() and is_open and client_id is null;
    if not found then raise exception 'unavailable'; end if;
  end if;
  return new;
end $$;
create trigger finalize_payment after update of status on public.booking_payments
for each row execute function public.confirm_booking_payment();

create function public.guard_booking_slot() returns trigger language plpgsql security definer set search_path='' as $$
begin
  if old.client_id is null and exists(select from public.booking_payments b where b.slot_id=old.id and
    (b.status='review' or (b.status='waiting' and b.expires_at>now()))) then
    raise exception 'awaiting_payment';
  end if;
  if tg_op='DELETE' then return old; end if;
  if old.client_id is null and new.client_id is not null and exists(
    select from public.visit_rates r where r.psychologist_id=old.psychologist_id and r.kind=old.kind and r.duration_minutes=old.duration_minutes
  ) and not exists(select from public.booking_payments where slot_id=old.id and client_id=new.client_id and status='confirmed') then
    raise exception 'payment_required';
  end if;
  return new;
end $$;
create trigger protect_booking before update or delete on public.appointment_slots for each row execute function public.guard_booking_slot();
revoke all on function public.booking_options(text,date),public.start_booking(uuid,text,text,integer,timestamptz,text,integer,text),public.report_booking_payment(uuid,text),public.confirm_booking_payment(),public.guard_booking_slot() from public,anon,authenticated;
grant execute on function public.booking_options(text,date),public.start_booking(uuid,text,text,integer,timestamptz,text,integer,text),public.report_booking_payment(uuid,text) to authenticated;

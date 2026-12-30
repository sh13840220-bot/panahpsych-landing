begin;

create table if not exists workshop_private.payment_attempts (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references workshop_private.orders(id),
  gateway text not null check(gateway in ('zibal', 'digipay')),
  ticket text,
  redirect_url text,
  status text not null default 'pending' check(status in ('pending', 'cancelled', 'failed', 'confirmed')),
  created_at timestamptz not null default now(),
  unique(gateway, ticket)
);

create index if not exists workshop_payment_attempts_order
  on workshop_private.payment_attempts(order_id, created_at desc);

alter table workshop_private.payment_attempts enable row level security;
revoke all on workshop_private.payment_attempts from public, anon, authenticated;

-- Allow explicit retry or gateway switching while keeping two-tab race protection when retry=false.
drop function if exists public.workshop_checkout(uuid, uuid, text);
create function public.workshop_checkout(
  oid uuid,
  buyer uuid,
  provider text,
  retry boolean default false
) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  o workshop_private.orders;
  active workshop_private.payment_attempts;
  attempt_id uuid;
begin
  select * into o from workshop_private.orders where id = oid and member = buyer for update;
  if not found
    or o.outcome is not null
    or o.deadline <= clock_timestamp() + interval '30 seconds'
    or provider not in ('zibal', 'digipay')
    or provider is null
    or (not coalesce(retry, false) and o.gateway is not null and provider <> o.gateway)
    or exists(
      select from workshop_private.orders r
      where r.event_id = o.event_id and r.member = buyer and r.outcome is not null
    )
    or not exists(
      select from workshop_private.events
      where id = o.event_id and cancelled is null and workshop_private.teacher_name(teacher) is not null
    )
  then
    raise exception 'unavailable';
  end if;

  if not coalesce(retry, false) and o.gateway = provider then
    select * into active
    from workshop_private.payment_attempts
    where order_id = oid and gateway = provider and status = 'pending'
    order by created_at desc
    limit 1;
    if found then
      return jsonb_build_object(
        'amount', o.fee::bigint * 10,
        'fresh', false,
        'url', active.redirect_url,
        'attempt_id', active.id
      );
    elsif o.redirect_url is not null then
      return jsonb_build_object(
        'amount', o.fee::bigint * 10,
        'fresh', false,
        'url', o.redirect_url,
        'attempt_id', o.id
      );
    end if;
  end if;

  update workshop_private.payment_attempts
    set status = 'cancelled'
  where order_id = oid and status = 'pending';

  insert into workshop_private.payment_attempts(order_id, gateway)
    values (oid, provider)
    returning id into attempt_id;

  update workshop_private.orders
    set gateway = provider, ticket = null, redirect_url = null
  where id = oid;

  return jsonb_build_object(
    'amount', o.fee::bigint * 10,
    'fresh', true,
    'url', null,
    'attempt_id', attempt_id
  );
end $$;

drop function if exists public.workshop_ticket(uuid, text, text, text);
create function public.workshop_ticket(
  oid uuid,
  provider text,
  ref text,
  destination text,
  attempt_id uuid default null
) returns void
language plpgsql security definer set search_path='' as $$
declare
  target_id uuid;
begin
  if attempt_id is not null then
    target_id := attempt_id;
  else
    select id into target_id
    from workshop_private.payment_attempts
    where order_id = oid and gateway = provider and ticket is null and status = 'pending'
    order by created_at desc
    limit 1;
  end if;

  if ref is null then
    if target_id is not null then
      update workshop_private.payment_attempts
        set status = 'failed'
      where id = target_id and order_id = oid and gateway = provider and ticket is null and status = 'pending';
    end if;
    update workshop_private.orders
      set gateway = null, ticket = null, redirect_url = null
    where id = oid and gateway = provider and ticket is null and outcome is null;
    if not found then raise exception 'changed'; end if;
    return;
  end if;

  if target_id is not null then
    update workshop_private.payment_attempts
      set ticket = ref, redirect_url = destination
    where id = target_id and order_id = oid and gateway = provider and ticket is null and status = 'pending';
    if not found then raise exception 'changed'; end if;
  end if;

  update workshop_private.orders
    set ticket = ref, redirect_url = destination, gateway = provider
  where id = oid and gateway = provider and ticket is null and outcome is null;
  if not found then raise exception 'changed'; end if;
end $$;

create or replace function public.workshop_cancel_attempt(
  oid uuid,
  provider text,
  ref text
) returns void
language plpgsql security definer set search_path='' as $$
declare
  o workshop_private.orders;
begin
  select * into o from workshop_private.orders where id = oid for update;
  if not found or o.outcome is not null then
    return;
  end if;

  update workshop_private.payment_attempts
    set status = 'cancelled'
  where order_id = oid
    and gateway = provider
    and status = 'pending'
    and (
      (provider = 'zibal' and ticket = ref)
      or (provider = 'digipay' and (id::text = ref or ticket = ref or order_id::text = ref))
    );

  if o.gateway = provider and (
    (provider = 'zibal' and o.ticket = ref)
    or (provider = 'digipay' and (o.id::text = ref or o.ticket = ref or exists(
      select from workshop_private.payment_attempts a
      where a.order_id = oid and a.gateway = 'digipay' and a.id::text = ref and a.status = 'cancelled'
    )))
  ) then
    update workshop_private.orders
      set gateway = null, ticket = null, redirect_url = null
    where id = oid and outcome is null;
  end if;
end $$;

create or replace function public.workshop_lookup(provider text, ref text) returns jsonb
language sql stable security definer set search_path='' as $$
  select coalesce(
    (
      select jsonb_build_object(
        'id', o.id,
        'wid', o.event_id,
        'amount', o.fee::bigint * 10,
        'outcome', o.outcome,
        'attempt_id', a.id
      )
      from workshop_private.payment_attempts a
      join workshop_private.orders o on o.id = a.order_id
      where a.gateway = provider
        and a.ticket is not null
        and ((provider = 'zibal' and a.ticket = ref) or (provider = 'digipay' and a.id::text = ref))
      order by a.created_at desc
      limit 1
    ),
    (
      select jsonb_build_object(
        'id', id,
        'wid', event_id,
        'amount', fee::bigint * 10,
        'outcome', outcome,
        'attempt_id', id
      )
      from workshop_private.orders
      where gateway = provider
        and ticket is not null
        and ((provider = 'zibal' and ticket = ref) or (provider = 'digipay' and id::text = ref))
      limit 1
    )
  )
$$;

create or replace function public.workshop_finish(
  oid uuid,
  provider text,
  tracking text,
  paid bigint
) returns text
language plpgsql security definer set search_path='' as $$
declare
  o workshop_private.orders;
  e workshop_private.events;
  matched workshop_private.payment_attempts;
  state text := 'manual';
begin
  select * into e from workshop_private.events
    where id = (select event_id from workshop_private.orders where id = oid) for update;
  select * into o from workshop_private.orders where id = oid for update;
  if not found or tracking is null or length(tracking) = 0 or paid is distinct from o.fee::bigint * 10 then
    raise exception 'invalid_receipt';
  end if;

  select * into matched
  from workshop_private.payment_attempts
  where order_id = oid
    and gateway = provider
    and ticket is not null
    and (provider <> 'zibal' or ticket = tracking)
  order by created_at desc
  limit 1;

  if not found then
    if o.gateway is distinct from provider
      or o.ticket is null
      or (provider = 'zibal' and tracking <> o.ticket)
    then
      raise exception 'invalid_receipt';
    end if;
  end if;

  if o.outcome is not null then
    if o.receipt <> tracking or o.gateway <> provider then
      raise exception 'changed';
    end if;
    return o.outcome;
  end if;

  if e.cancelled is null and o.deadline > clock_timestamp() and workshop_private.teacher_name(e.teacher) is not null then
    state := 'confirmed';
    if o.publishing then
      update workshop_private.events set published_at = now() where id = e.id;
    end if;
  end if;

  update workshop_private.orders
    set gateway = provider,
        ticket = coalesce(matched.ticket, o.ticket),
        redirect_url = coalesce(matched.redirect_url, o.redirect_url),
        receipt = tracking,
        outcome = state,
        confirmed_at = now()
  where id = oid;

  if matched.id is not null then
    update workshop_private.payment_attempts
      set status = 'confirmed'
    where id = matched.id;
  end if;

  return state;
end $$;

do $$
declare f regprocedure;
begin
  foreach f in array array[
    'public.workshop_checkout(uuid,uuid,text,boolean)'::regprocedure,
    'public.workshop_ticket(uuid,text,text,text,uuid)'::regprocedure,
    'public.workshop_cancel_attempt(uuid,text,text)'::regprocedure,
    'public.workshop_lookup(text,text)'::regprocedure,
    'public.workshop_finish(uuid,text,text,bigint)'::regprocedure
  ] loop
    execute format('revoke all on function %s from public,anon,authenticated', f);
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;

commit;

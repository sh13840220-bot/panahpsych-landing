create table public.zibal_attempts (
  payment_id uuid primary key references public.booking_payments(id),
  token uuid unique not null default gen_random_uuid(),
  amount bigint not null check (amount > 0),
  track text unique,
  created_at timestamptz not null default now(),
  verified_at timestamptz,
  outcome text check (outcome in ('manual','confirmed'))
);
alter table public.zibal_attempts enable row level security;
revoke all on public.zibal_attempts from public, anon, authenticated;
grant select,insert,update,delete on public.zibal_attempts to service_role;

create function public.finish_zibal(ticket text, paid bigint)
returns text language plpgsql security invoker set search_path='' as $$
declare a public.zibal_attempts; b public.booking_payments; result text := 'manual';
begin
  select * into strict a from public.zibal_attempts where track=ticket and amount=paid for update;
  if a.verified_at is not null then return a.outcome; end if;
  select * into strict b from public.booking_payments where id=a.payment_id for update;
  if b.status='waiting' and b.fee_toman::bigint*10=paid and b.expires_at>clock_timestamp() then
    begin
      update public.booking_payments set status='review', tracking_code='zibal-'||ticket where id=b.id;
      update public.booking_payments set status='confirmed' where id=b.id;
      result := 'confirmed';
    exception when others then
      result := 'manual';
    end;
  end if;
  update public.zibal_attempts set verified_at=now(), outcome=result where payment_id=a.payment_id;
  return result;
end $$;
revoke all on function public.finish_zibal(text,bigint) from public,anon,authenticated;
grant execute on function public.finish_zibal(text,bigint) to service_role;

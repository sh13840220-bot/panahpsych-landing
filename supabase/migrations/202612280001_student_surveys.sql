-- Store participation separately from answers. Only the RPCs below expose data to clients.
begin;
create table public.survey_rates (
  singleton boolean primary key default true check(singleton),
  unit_toman integer not null check(unit_toman between 1 and 10000),
  coins_per_question integer not null check(coins_per_question between 1 and 100),
  discount_coins integer not null check(discount_coins > 0),
  discount_toman integer not null check(discount_toman > 0)
);
insert into public.survey_rates values (true, 50, 2, 100, 50000);

create table public.student_surveys (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users,
  title text not null check(length(btrim(title)) between 3 and 120),
  description text not null check(length(description)<=1000),
  category text not null check(category in ('sleep','education','relationships','health','work','lifestyle','other')),
  questions jsonb not null check(jsonb_array_length(questions) between 1 and 100),
  target integer not null check(target between 1 and 10000),
  received integer not null default 0 check(received between 0 and target),
  reward integer not null check(reward>0),
  fee_toman integer not null check(fee_toman>0),
  created_at timestamptz not null default now(),
  published_at timestamptz
);
create index survey_owner on public.student_surveys(owner_id);
create table public.survey_attempts (
  payment_id uuid primary key references public.student_surveys,
  token uuid unique not null default gen_random_uuid(),
  amount bigint not null check(amount>0),
  track text unique,
  created_at timestamptz not null default now(),
  verified_at timestamptz,
  outcome text check(outcome='confirmed')
);
create table public.survey_answers (
  survey_id uuid not null references public.student_surveys,
  position integer not null,
  answers jsonb not null,
  primary key(survey_id,position)
);
create table public.survey_participation (
  member uuid references auth.users,
  survey_id uuid references public.student_surveys,
  coins integer not null check(coins>0),
  earned_at timestamptz not null default now(),
  primary key(member,survey_id)
);
create table public.club_redemptions (
  payment_id uuid primary key references public.booking_payments,
  member uuid not null references auth.users,
  coins integer not null check(coins>0),
  discount_toman integer not null check(discount_toman>0)
);
create index redemptions_by_member on public.club_redemptions(member);
alter table public.survey_rates enable row level security;
alter table public.student_surveys enable row level security;
alter table public.survey_attempts enable row level security;
alter table public.survey_answers enable row level security;
alter table public.survey_participation enable row level security;
alter table public.club_redemptions enable row level security;
revoke all on public.survey_rates, public.student_surveys, public.survey_attempts, public.survey_answers,
  public.survey_participation, public.club_redemptions from public,anon,authenticated;
grant select,update on public.student_surveys to service_role;
grant select,insert,update,delete on public.survey_attempts to service_role;

create function public.survey_create(payload jsonb, quoted_fee integer)
returns uuid language plpgsql security definer set search_path='' as $$
declare
  r public.survey_rates; q jsonb; qs jsonb:=payload->'questions';
  n integer:=jsonb_array_length(qs); goal integer:=(payload->>'target')::integer;
  cost integer; sid uuid;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  if n is null or n not between 1 and 100 or goal is null or goal not between 1 and 10000
    or jsonb_typeof(payload->'title') is distinct from 'string'
    or jsonb_typeof(payload->'description') is distinct from 'string'
    or pg_column_size(payload)>1000000 then raise exception 'invalid_survey'; end if;
  for q in select value from jsonb_array_elements(qs) loop
    if jsonb_typeof(q->'text') is distinct from 'string' or length(btrim(q->>'text')) not between 1 and 500
      or coalesce(q->>'kind','') not in ('choice','scale','text')
      or q - 'kind' - 'text' - 'options' <> '{}'::jsonb then raise exception 'invalid_question'; end if;
    if q->>'kind'='choice' then
      if jsonb_typeof(q->'options') is distinct from 'array' or jsonb_array_length(q->'options') not between 2 and 12
        or exists(select from jsonb_array_elements(q->'options') x where jsonb_typeof(x)<>'string' or length(btrim(x#>>'{}')) not between 1 and 150)
        or (select count(distinct btrim(x)) from jsonb_array_elements_text(q->'options') x)<>jsonb_array_length(q->'options')
        then raise exception 'invalid_options'; end if;
    elsif q ? 'options' then raise exception 'invalid_options';
    end if;
  end loop;
  select * into strict r from public.survey_rates;
  cost:=n*goal*r.unit_toman;
  if cost is distinct from quoted_fee or cost>200000000 then raise exception 'quote_changed'; end if;
  insert into public.student_surveys(owner_id,title,description,category,questions,target,fee_toman,reward)
  values(auth.uid(),btrim(payload->>'title'),btrim(payload->>'description'),payload->>'category',qs,goal,cost,n*r.coins_per_question)
  returning id into sid;
  return sid;
end $$;

create function public.finish_survey_zibal(ticket text, paid bigint)
returns text language plpgsql security invoker set search_path='' as $$
declare a public.survey_attempts;
begin
  select * into strict a from public.survey_attempts where track=ticket and amount=paid for update;
  if a.verified_at is not null then return a.outcome; end if;
  update public.student_surveys set published_at=now()
    where id=a.payment_id and published_at is null and fee_toman::bigint*10=paid;
  if not found then raise exception 'payment_mismatch'; end if;
  update public.survey_attempts set verified_at=now(),outcome='confirmed' where payment_id=a.payment_id;
  return 'confirmed';
end $$;

create function public.survey_submit(sid uuid, responses jsonb)
returns integer language plpgsql security definer set search_path='' as $$
declare s public.student_surveys; q jsonb; a jsonb; i integer:=0;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  select * into s from public.student_surveys where id=sid and published_at is not null for update;
  if not found or s.received>=s.target then raise exception 'survey_closed'; end if;
  if s.owner_id=auth.uid() then raise exception 'own_survey'; end if;
  if jsonb_array_length(responses) is distinct from jsonb_array_length(s.questions) then raise exception 'incomplete'; end if;
  for q in select value from jsonb_array_elements(s.questions) loop
    a:=responses->i;
    if jsonb_typeof(a) is distinct from 'string' or length(btrim(responses->>i)) not between 1 and 2000
      or (q->>'kind'='choice' and not ((q->'options') ? (responses->>i)))
      or (q->>'kind'='scale' and (responses->>i) !~ '^[1-5]$') then raise exception 'invalid_answer'; end if;
    i:=i+1;
  end loop;
  insert into public.survey_participation(member,survey_id,coins) values(auth.uid(),sid,s.reward)
    on conflict do nothing;
  if not found then raise exception 'already_answered'; end if;
  insert into public.survey_answers(survey_id,position,answers) values(sid,s.received+1,responses);
  update public.student_surveys set received=received+1 where id=sid;
  return s.reward;
end $$;

-- The survey row lock assigns consecutive positions. New submissions never move an earlier page.
create function public.survey_results(sid uuid, after_position integer default 0)
returns jsonb language sql stable security definer set search_path='' as $$
  select coalesce(jsonb_agg(page.answers order by page.position),'[]') from (
    select a.position,a.answers from public.survey_answers a
    join public.student_surveys s on s.id=a.survey_id where s.id=sid and s.owner_id=auth.uid()
      and a.position>after_position order by a.position limit 50
  ) page
$$;

-- Waiting orders reserve coins only until expiry. Review/confirmed orders keep the debit.
create function public.club_balance(member_id uuid)
returns bigint language sql stable security definer set search_path='' as $$
  select coalesce((select sum(coins) from public.survey_participation where member=member_id),0) -
    coalesce((select sum(d.coins) from public.club_redemptions d join public.booking_payments b on b.id=d.payment_id
      where d.member=member_id and (b.status in ('confirmed','review') or
        (b.status='waiting' and b.expires_at>now()))),0)
$$;
create function public.survey_home(sid uuid default null)
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object(
    'rates',(select to_jsonb(r)-'singleton' from public.survey_rates r),
    'balance',public.club_balance(auth.uid()),
    'surveys',coalesce((select jsonb_agg(
      (to_jsonb(s)-'owner_id'-'questions'-'fee_toman') ||
      jsonb_build_object('mine',coalesce(s.owner_id=auth.uid(),false),'answered',p.member is not null,
        'count',jsonb_array_length(s.questions),'questions',case when s.id=sid then s.questions end,
        'fee',case when s.owner_id=auth.uid() then s.fee_toman end)
      order by s.created_at desc)
      from public.student_surveys s left join public.survey_participation p on p.member=auth.uid() and p.survey_id=s.id
      where (s.published_at is not null and (s.received<s.target or s.id=sid)) or s.owner_id=auth.uid()),'[]'),
    'history',coalesce((select jsonb_agg(h order by h.at desc) from (
      select s.title, p.coins, p.earned_at as at from public.survey_participation p
      join public.student_surveys s on s.id=p.survey_id where p.member=auth.uid()
      union all
      select case when b.status='confirmed' then 'تخفیف نوبت مشاوره' else 'رزرو امتیاز برای نوبت مشاوره' end,
        -d.coins,b.created_at from public.club_redemptions d join public.booking_payments b on b.id=d.payment_id
      where d.member=auth.uid() and (b.status in ('confirmed','review') or (b.status='waiting' and b.expires_at>now()))
    ) h),'[]'))
$$;
create function public.club_quote()
returns jsonb language sql stable security definer set search_path='' as $$
  select jsonb_build_object('balance',public.club_balance(auth.uid()),'coins',discount_coins,'amount',discount_toman)
    from public.survey_rates
$$;
create function public.start_club_booking(visit uuid, full_name_input text, location_input text,
  quoted_fee integer, expected_start timestamptz, expected_kind text, expected_duration integer, expected_office text,
  quoted_coins integer, quoted_discount integer)
returns public.booking_payments language plpgsql security definer set search_path='' as $$
declare r public.survey_rates; b public.booking_payments;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
  perform 1 from public.appointment_slots where id=visit for update;
  select * into strict r from public.survey_rates;
  if r.discount_coins is distinct from quoted_coins or r.discount_toman is distinct from quoted_discount
    or public.club_balance(auth.uid())<r.discount_coins or quoted_fee<=r.discount_toman then
    raise exception 'quote_changed';
  end if;
  if exists(select from public.booking_payments where slot_id=visit and
      (status='review' or (status='waiting' and expires_at>now()))) then raise exception 'unavailable'; end if;
  b:=public.start_booking(visit,full_name_input,location_input,quoted_fee,expected_start,expected_kind,expected_duration,expected_office);
  update public.booking_payments set fee_toman=fee_toman-r.discount_toman where id=b.id returning * into strict b;
  insert into public.club_redemptions values(b.id,auth.uid(),r.discount_coins,r.discount_toman);
  return b;
end $$;

revoke all on function public.survey_home(uuid), public.survey_create(jsonb,integer), public.survey_submit(uuid,jsonb),
  public.survey_results(uuid,integer),public.finish_survey_zibal(text,bigint),public.club_balance(uuid),public.club_quote(),
  public.start_club_booking(uuid,text,text,integer,timestamptz,text,integer,text,integer,integer) from public,anon,authenticated;
grant execute on function public.survey_home(uuid) to anon,authenticated;
grant execute on function public.survey_create(jsonb,integer),public.survey_submit(uuid,jsonb),public.survey_results(uuid,integer),
  public.club_quote(),public.start_club_booking(uuid,text,text,integer,timestamptz,text,integer,text,integer,integer) to authenticated;
grant execute on function public.finish_survey_zibal(text,bigint) to service_role;
commit;

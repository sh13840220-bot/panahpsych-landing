-- Requires the owner check from articles, profiles, booking and Supabase Storage.
begin;
create schema workshop_private;
revoke all on schema workshop_private from public, anon, authenticated;
create table workshop_private.applications (
  user_id uuid primary key references auth.users,
  name text not null check(length(name) between 3 and 100),
  license text not null check(length(license) between 2 and 50),
  degree text not null check(length(degree) between 3 and 200),
  identity_path text not null, degree_path text not null,
  status text not null default 'pending' check(status in ('pending','approved','rejected')),
  reviewed_by uuid references auth.users, reviewed_at timestamptz,
  submitted_at timestamptz default now()
);
create table workshop_private.events (
  id uuid primary key, teacher uuid not null references auth.users,
  name text not null, title text not null check(length(title) between 3 and 120),
  description text not null check(length(description) between 10 and 3000),
  starts timestamptz not null check(isfinite(starts)),
  minutes int not null check(minutes between 15 and 1440),
  capacity int not null check(capacity between 1 and 1000),
  price int not null check(price between 0 and 200000000),
  location text not null check(length(location) between 5 and 500),
  online boolean not null, fields text[] not null,
  ads jsonb not null, fulfilled_at timestamptz, visits boolean not null,
  rate int not null, lessons int not null check(lessons between 1 and 52), minimum int not null check(minimum between 1 and capacity),
  cancelled timestamptz, reason text, restored boolean default false, delivered jsonb default '{}', changed boolean default false,
  published_at timestamptz
);
create index workshop_teacher on workshop_private.events(teacher);
create table workshop_private.orders (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references workshop_private.events,
  member uuid not null references auth.users,
  publishing boolean not null, fee int not null check(fee between 0 and 200000000),
  withdrawn timestamptz, refunded int default 0 check(refunded between 0 and fee), prefer_credit boolean default false,
  shared jsonb, created_at timestamptz not null default now(), deadline timestamptz not null,
  outcome text check(outcome in ('confirmed','manual')),
  confirmed_at timestamptz,
  gateway text check(gateway in ('zibal','digipay','credit')),
  ticket text, redirect_url text, receipt text, unique(gateway,ticket), unique(gateway,receipt)
);
create unique index workshop_publication on workshop_private.orders(event_id) where publishing;
create unique index workshop_participant on workshop_private.orders(event_id,member) where outcome='confirmed';
create index workshop_seats on workshop_private.orders(event_id,deadline);

create table workshop_private.accounts(
 person uuid primary key references auth.users, iban text, verified boolean default false, wallet bigint not null default 0 check(wallet>=0),
 blocked_until timestamptz, recheck boolean default false
);
create table workshop_private.sessions(
 id uuid primary key default gen_random_uuid(), event_id uuid references workshop_private.events, num int not null, ends timestamptz not null,
 reported timestamptz, approved timestamptz, requested timestamptz, amount bigint, iban text, due date,
 paid timestamptz, reference text unique, unique(event_id,num)
);
create table workshop_private.refunds(
 id uuid primary key default gen_random_uuid(), oid uuid not null references workshop_private.orders,
 amount int not null check(amount>0), destination text not null, reason text not null,
 created timestamptz default now(), processed timestamptz, reference text unique, operator uuid
);
create table workshop_private.complaints(
 id uuid primary key default gen_random_uuid(), sid uuid references workshop_private.sessions, person uuid not null,
 reason text not null, resolution text, unique(sid,person)
);
create table workshop_private.holidays(day date primary key);
create table workshop_private.audit(actor uuid, action text, target uuid, happened timestamptz default now());
alter table workshop_private.accounts enable row level security;
alter table workshop_private.sessions enable row level security;
alter table workshop_private.refunds enable row level security;
alter table workshop_private.complaints enable row level security;
alter table workshop_private.holidays enable row level security;
alter table workshop_private.audit enable row level security;

create function workshop_private.visits(u uuid) returns int language sql stable set search_path='' as $$
 select count(*)::int from public.appointment_slots where psychologist_id=u and status='completed' and client_id is not null and starts_at<now()
$$;
create function workshop_private.rate(u uuid) returns int language sql stable set search_path='' as $$
 select case when not exists(select from public.psychologists where id=u and status='active') then 15
 when workshop_private.visits(u)>=100 then 5 when workshop_private.visits(u)>=50 then 8 else 10 end
$$;
create function workshop_private.workday(t timestamptz,n int) returns date language sql stable set search_path='' as $$
 select d::date from generate_series((t at time zone 'Asia/Tehran')::date+1,(t at time zone 'Asia/Tehran')::date+90,interval '1 day') d
 where extract(dow from d) not in (4,5) and not exists(select from workshop_private.holidays where day=d::date)
 order by d offset n-1 limit 1
$$;

alter table workshop_private.applications enable row level security;
alter table workshop_private.events enable row level security;
alter table workshop_private.orders enable row level security;
revoke all on all tables in schema workshop_private from public, anon, authenticated;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('workshop-documents','workshop-documents',false,5242880,array['image/jpeg','image/png','application/pdf']);
create policy workshop_insert on storage.objects for insert to authenticated with check (
  bucket_id='workshop-documents' and split_part(name,'/',1)=auth.uid()::text
  and name ~ '^[0-9a-f-]+/[0-9a-f-]{36}\.(pdf|jpg|png)$'
);
create function public.workshop_can_read_document(object_path text) returns boolean
language sql stable security definer set search_path='' as $$
  select therapist_private.is_owner(auth.uid()) and exists(
    select 1 from workshop_private.applications where status='pending'
    and user_id<>auth.uid() and object_path in (identity_path,degree_path))
$$;
create policy workshop_read on storage.objects for select to authenticated using (
  bucket_id='workshop-documents' and public.workshop_can_read_document(name)
);

create function public.workshop_apply(full_name text, license_no text, education text, identity_file text, degree_file text)
returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
  if u is null or (select count(*) from storage.objects where bucket_id='workshop-documents'
    and split_part(name,'/',1)=u::text and name in (identity_file,degree_file))<>2 then raise exception 'documents_required'; end if;
  insert into workshop_private.applications as a(user_id,name,license,degree,identity_path,degree_path)
  values(u,trim(full_name),trim(license_no),trim(education),identity_file,degree_file)
  on conflict(user_id) do update set name=excluded.name,license=excluded.license,degree=excluded.degree,
    identity_path=excluded.identity_path,degree_path=excluded.degree_path,status='pending',
    submitted_at=now(),reviewed_by=null,reviewed_at=null where a.status='rejected';
  if not found then raise exception 'already_applied'; end if;
end $$;

create function public.workshop_review(applicant uuid, submitted timestamptz, approve boolean)
returns void language plpgsql security definer set search_path='' as $$
begin
  if therapist_private.is_owner(auth.uid()) is not true or applicant=auth.uid() then raise exception 'forbidden'; end if;
  update workshop_private.applications set status=case when approve then 'approved' else 'rejected' end,
    reviewed_by=auth.uid(),reviewed_at=now()
    where user_id=applicant and status='pending' and submitted_at=submitted;
  if not found then raise exception 'changed'; end if;
end $$;

create function workshop_private.teacher_name(u uuid) returns text language sql stable set search_path='' as $$
  select coalesce((select nullif(trim(full_name),'') from public.psychologists where id=u and status='active'),
    (select name from workshop_private.applications where user_id=u and status='approved'))
$$;
create function workshop_private.balance(u uuid) returns int language sql stable set search_path='' as $$
  select greatest(0,(select count(*) from public.appointment_slots
    where psychologist_id=u and status='completed' and client_id is not null and starts_at<now())
    -5*(select count(*) from workshop_private.events e join workshop_private.orders o on o.event_id=e.id and o.publishing
      where e.teacher=u and not e.restored and e.visits and (e.published_at is not null or (o.outcome is null and o.deadline>now()))))::int
$$;
create function workshop_private.profile_data(u uuid, wanted text[]) returns jsonb language sql stable set search_path='' as $$
  select coalesce(jsonb_object_agg(k,v),'{}') from public.profiles p
    cross join lateral (values ('full_name',p.full_name),('phone',p.phone),('email',p.email),
      ('province',p.province),('city',p.city)) as fields(k,v)
    where p.id=u and k=any(wanted) and nullif(trim(v),'') is not null
$$;
create function workshop_private.ad_fee(ads jsonb) returns int language plpgsql immutable set search_path='' as $$
declare k text; v jsonb; total int:=0; rate int;
begin
  if jsonb_typeof(ads) is distinct from 'object' then raise exception 'bad_ads'; end if;
  for k,v in select * from jsonb_each(ads) loop
    rate:=case k when 'banner' then 50000 when 'whatsapp' then 50000 when 'telegram' then 100000
      when 'ig_story' then 1000000 when 'ig_post' then 2000000 when 'bale' then 100000 end;
    if rate is null or jsonb_typeof(v)<>'number' or v::text !~ '^[1-9][0-9]?$'
      or v::int>30 or (k='banner' and v::int<>1) then raise exception 'bad_ads'; end if;
    total:=total+v::int*rate;
  end loop;
  return total;
end $$;

create function public.workshop_create(request_id uuid, draft jsonb, quoted int) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); instructor text; fee int; by_visits boolean:=draft->>'method'='visits';
  start_at timestamptz:=(draft->>'starts')::timestamptz; fields text[]; place text:=trim(draft->>'location');
begin
  if u is null then raise exception 'forbidden'; end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text, 724));
  if exists(select from workshop_private.events where id=request_id and teacher=u) then return request_id; end if;
  instructor:=workshop_private.teacher_name(u);
  if exists(select from workshop_private.accounts where person=u and (blocked_until>now() or recheck)) then raise exception 'suspended'; end if;
  if instructor is null then raise exception 'unverified'; end if;
  if by_visits and workshop_private.balance(u)<5 then raise exception 'insufficient_visits'; end if;
  fee:=workshop_private.ad_fee(draft->'ads')+case when by_visits then 0 else 200000 end;
  if quoted is distinct from fee or (draft->>'method') not in ('visits','paid') then raise exception 'quote_changed'; end if;
  fields:=array(select distinct jsonb_array_elements_text(draft->'fields'));
  if not ('full_name'=any(fields)) or not fields <@ array['full_name','phone','email','province','city']
    or array_position(fields,null) is not null then raise exception 'bad_fields'; end if;
  if start_at<=clock_timestamp() or (draft->>'online')::boolean and place !~ '^https://[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}([/?#][^[:space:]]*)?$'
    then raise exception 'invalid_event'; end if;
  insert into workshop_private.events(id,teacher,name,title,description,starts,minutes,capacity,price,location,online,fields,ads,visits,rate,lessons,minimum,published_at)
    values(request_id,u,instructor,trim(draft->>'title'),trim(draft->>'description'),start_at,
      (draft->>'minutes')::int,(draft->>'capacity')::int,(draft->>'price')::int,place,
      (draft->>'online')::boolean,fields,draft->'ads',by_visits,workshop_private.rate(u),coalesce((draft->>'lessons')::int,1),coalesce((draft->>'minimum')::int,1),case when fee=0 then now() end);
  insert into workshop_private.sessions(event_id,num,ends)
    select id,i,starts+(i-1)*interval '7 days'+minutes*interval '1 minute' from workshop_private.events cross join lateral generate_series(1,lessons) i where id=request_id;
  insert into workshop_private.orders(event_id,member,publishing,fee,deadline,outcome,confirmed_at)
    values(request_id,u,true,fee,least(start_at,now()+interval '20 minutes'),
      case when fee=0 then 'confirmed' end,case when fee=0 then now() end);
  return request_id;
end $$;

create function workshop_private.occupied(wid uuid) returns int language sql stable set search_path='' as $$
  select count(*)::int from workshop_private.orders where event_id=wid and withdrawn is null and not publishing
    and (outcome='confirmed' or (outcome is null and deadline>now()))
$$;
create function public.workshop_join(wid uuid, consent jsonb, quoted int) returns uuid
language plpgsql security definer set search_path='' as $$
declare u uuid:=auth.uid(); e workshop_private.events; oid uuid; snapshot jsonb;
begin
  select * into e from workshop_private.events where id=wid and cancelled is null and published_at is not null for update;
  if not found or u is null or u=e.teacher or e.starts<=clock_timestamp() or workshop_private.teacher_name(e.teacher) is null then raise exception 'closed'; end if;
  snapshot:=workshop_private.profile_data(u,e.fields);
  if quoted is distinct from e.price or snapshot is distinct from consent or not snapshot ?& e.fields then raise exception 'profile_changed'; end if;
  select id into oid from workshop_private.orders where member=u and event_id=wid
    and (outcome is not null or deadline>now()) order by created_at desc limit 1;
  if found then return oid; end if;
  if workshop_private.occupied(wid)>=e.capacity then raise exception 'full'; end if;
  insert into workshop_private.orders(event_id,member,publishing,fee,shared,deadline,outcome,confirmed_at)
    values(wid,u,false,e.price,snapshot,least(e.starts,now()+interval '20 minutes'),
      case when e.price=0 then 'confirmed' end,case when e.price=0 then now() end) returning id into oid;
  return oid;
end $$;

-- One gateway reservation per order, even when two tabs race. No client-side prices.
create function public.workshop_checkout(oid uuid, buyer uuid, provider text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare o workshop_private.orders; fresh boolean;
begin
  select * into o from workshop_private.orders where id=oid and member=buyer for update;
  if not found or o.outcome is not null or o.deadline<=clock_timestamp()+interval '30 seconds'
    or provider not in ('zibal','digipay') or provider is null or (o.gateway is not null and provider<>o.gateway)
    or exists(select from workshop_private.orders r where r.event_id=o.event_id and r.member=buyer and r.outcome is not null)
    or not exists(select from workshop_private.events where id=o.event_id and cancelled is null and workshop_private.teacher_name(teacher) is not null)
    then raise exception 'unavailable'; end if;
  fresh:=o.gateway is null;
  if fresh then update workshop_private.orders set gateway=provider where id=oid; end if;
  return jsonb_build_object('amount',o.fee::bigint*10,'fresh',fresh,'url',o.redirect_url);
end $$;
create function public.workshop_ticket(oid uuid, provider text, ref text, destination text) returns void
language plpgsql security definer set search_path='' as $$
begin
  update workshop_private.orders set ticket=ref,redirect_url=destination,
    gateway=case when ref is not null then provider end
    where id=oid and gateway=provider and ticket is null and outcome is null;
  if not found then raise exception 'changed'; end if;
end $$;
create function public.workshop_lookup(provider text, ref text) returns jsonb
language sql stable security definer set search_path='' as $$
  select jsonb_build_object('id',id,'wid',event_id,'amount',fee::bigint*10,'outcome',outcome)
  from workshop_private.orders where gateway=provider and ticket is not null
    and ((provider='zibal' and ticket=ref) or (provider='digipay' and id::text=ref))
$$;
create function public.workshop_finish(oid uuid, provider text, tracking text, paid bigint) returns text
language plpgsql security definer set search_path='' as $$
declare o workshop_private.orders; e workshop_private.events; state text:='manual';
begin
  select * into e from workshop_private.events where id=(select event_id from workshop_private.orders where id=oid) for update;
  select * into o from workshop_private.orders where id=oid and gateway=provider and ticket is not null for update;
  if not found or tracking is null or length(tracking)=0 or paid is distinct from o.fee::bigint*10
    or (provider='zibal' and tracking<>o.ticket) then raise exception 'invalid_receipt'; end if;
  if o.outcome is not null then
    if o.receipt<>tracking then raise exception 'changed'; end if;
    return o.outcome;
  end if;
  if e.cancelled is null and o.deadline>clock_timestamp() and workshop_private.teacher_name(e.teacher) is not null then
    state:='confirmed';
    if o.publishing then update workshop_private.events set published_at=now() where id=e.id; end if;
  end if;
  update workshop_private.orders set receipt=tracking,outcome=state,confirmed_at=now() where id=oid;
  return state;
end $$;

create function public.workshop_fulfill(wid uuid) returns void
language plpgsql security definer set search_path='' as $$
begin
  if therapist_private.is_owner(auth.uid()) is not true then raise exception 'forbidden'; end if;
  update workshop_private.events set delivered=ads,fulfilled_at=now() where id=wid and cancelled is null and published_at is not null and ads<>'{}' and fulfilled_at is null;
  if not found then raise exception 'changed'; end if;
end $$;
create function public.workshop_admin() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
  if therapist_private.is_owner(auth.uid()) is not true then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'applications',coalesce((select jsonb_agg(to_jsonb(a) order by submitted_at) from workshop_private.applications a
      where status='pending' and user_id<>auth.uid()),'[]'),
    'campaigns',coalesce((select jsonb_agg(jsonb_build_object('id',id,'title',title,'name',name,'starts',starts,'ads',ads) order by starts)
      from workshop_private.events where cancelled is null and published_at is not null and ads<>'{}' and fulfilled_at is null),'[]'));
end $$;

create function public.workshop_home(wid uuid default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare u uuid:=auth.uid(); items jsonb;
begin
  select coalesce(jsonb_agg(jsonb_build_object(
    'cancelled',e.cancelled,'reason',e.reason,'lessons',e.lessons,'minimum',e.minimum,'changed',e.changed,'id',e.id,'title',e.title,'description',e.description,'online',e.online,'name',e.name,'starts',e.starts,
    'minutes',e.minutes,'capacity',e.capacity,'price',e.price,'published',e.published_at is not null,
    'available',e.capacity-workshop_private.occupied(e.id),'mine',coalesce(e.teacher=u,false),
    'location',case when wid is not null and e.cancelled is null and (e.teacher=u or (o.outcome='confirmed' and o.withdrawn is null)) then e.location end,
    'ads',case when e.teacher=u then e.ads end,'fulfilled',e.fulfilled_at is not null,
    'visits',case when e.teacher=u then e.visits end,'fields',e.fields,
    'profile',case when wid is not null and u is not null and u<>e.teacher and (o.id is null or (o.outcome is null and o.deadline<=now()))
      then workshop_private.profile_data(u,e.fields) end,
    'order',case when o.id is not null then jsonb_build_object('id',o.id,'fee',o.fee,'gateway',o.gateway,
      'withdrawn',o.withdrawn,'refund',o.refunded,'status',coalesce(o.outcome,case when o.deadline<=now() then 'expired' else 'waiting' end),'deadline',o.deadline) end,
    'roster',case when wid is not null and e.teacher=u and workshop_private.teacher_name(u) is not null then
      coalesce((select jsonb_agg(r.shared order by r.confirmed_at) from workshop_private.orders r
        where e.cancelled is null and r.withdrawn is null and r.event_id=e.id and not r.publishing and r.outcome='confirmed'),'[]') end
  ) order by e.starts),'[]') into items from workshop_private.events e
  left join lateral (select * from workshop_private.orders r where r.member=u and r.event_id=e.id
    order by (r.outcome='confirmed') desc nulls last,r.created_at desc limit 1) o on true
  where (wid is null or e.id=wid) and (e.teacher=u or o.id is not null or
    (e.cancelled is null and e.published_at is not null and e.starts>now() and workshop_private.teacher_name(e.teacher) is not null));
  return jsonb_build_object('events',items,'teacher',workshop_private.teacher_name(u),
    'rate',workshop_private.rate(u),'admin',therapist_private.is_owner(u),'balance',case when u is not null then workshop_private.balance(u) else 0 end,
    'application',(select status from workshop_private.applications where user_id=u));
end $$;

revoke all on all functions in schema workshop_private from public, anon, authenticated;
do $$
declare f regprocedure;
begin
  foreach f in array array[
    'public.workshop_can_read_document(text)'::regprocedure,
    'public.workshop_apply(text,text,text,text,text)'::regprocedure,
    'public.workshop_review(uuid,timestamptz,boolean)'::regprocedure,
    'public.workshop_fulfill(uuid)'::regprocedure,'public.workshop_admin()'::regprocedure,
    'public.workshop_create(uuid,jsonb,int)'::regprocedure,
    'public.workshop_join(uuid,jsonb,int)'::regprocedure,'public.workshop_home(uuid)'::regprocedure
  ] loop
    execute format('revoke all on function %s from public,anon,authenticated',f);
    execute format('grant execute on function %s to authenticated',f);
  end loop;
  foreach f in array array[
    'public.workshop_checkout(uuid,uuid,text)'::regprocedure,
    'public.workshop_ticket(uuid,text,text,text)'::regprocedure,
    'public.workshop_lookup(text,text)'::regprocedure,
    'public.workshop_finish(uuid,text,text,bigint)'::regprocedure
  ] loop
    execute format('revoke all on function %s from public,anon,authenticated',f);
    execute format('grant execute on function %s to service_role',f);
  end loop;
end $$;
grant execute on function public.workshop_home(uuid) to anon;
commit;

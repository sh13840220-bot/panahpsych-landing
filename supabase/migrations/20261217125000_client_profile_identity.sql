-- Add client identity fields to public.profiles
alter table public.profiles
  add column if not exists birth_date date,
  add column if not exists gender text,
  add column if not exists province text,
  add column if not exists city text;

-- Validate gender values when provided
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_gender_check'
  ) then
    alter table public.profiles
      add constraint profiles_gender_check
      check (gender is null or gender in ('female', 'male', 'prefer_not_to_say'));
  end if;
end $$;

-- Validate birth_date is reasonable (not in the future, not before 1900-01-01)
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_birth_date_check'
  ) then
    alter table public.profiles
      add constraint profiles_birth_date_check
      check (birth_date is null or (birth_date >= date '1900-01-01' and birth_date <= current_date));
  end if;
end $$;

-- Validate province and city lengths when provided
do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_province_length_check'
  ) then
    alter table public.profiles
      add constraint profiles_province_length_check
      check (province is null or (length(trim(province)) >= 1 and length(trim(province)) <= 80));
  end if;
  if not exists (
    select 1 from pg_constraint where conname = 'profiles_city_length_check'
  ) then
    alter table public.profiles
      add constraint profiles_city_length_check
      check (city is null or (length(trim(city)) >= 1 and length(trim(city)) <= 80));
  end if;
end $$;

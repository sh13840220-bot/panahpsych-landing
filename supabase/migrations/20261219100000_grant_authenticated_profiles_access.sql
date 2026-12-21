-- Restore authenticated client profile read/write privileges (RLS enforces auth.uid() = id)
grant select, insert, update on table public.profiles to authenticated;

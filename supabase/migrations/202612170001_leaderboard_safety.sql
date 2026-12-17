begin;

-- Leaderboard safety (not yet deployed; run with the Supabase CLI after review).
-- 1. Display names shown on the Daily board are checked against a blocklist on the server.
--    Letters are compared after lower-casing and removing everything but a-z, so
--    spacing, digits and punctuation cannot hide a blocked word.
create table if not exists public.blocked_name_terms (
 term text primary key check (term ~ '^[a-z]{3,20}$')
);
alter table public.blocked_name_terms enable row level security;
revoke all on table public.blocked_name_terms from anon, authenticated;
insert into public.blocked_name_terms(term) values
 ('fuck'),('shit'),('cunt'),('bitch'),('whore'),('slut'),('nigg'),('fagg'),('retard'),('rape'),('nazi'),('hitler'),('kike'),('spic'),('chink'),('tranny'),('pedo'),('dick'),('cock'),('pussy')
on conflict (term) do nothing;

create or replace function public.display_name_allowed(p_name text)
returns boolean language sql stable security definer set search_path = '' as $$
 select not exists (
  select 1 from public.blocked_name_terms t
  where regexp_replace(lower(coalesce(p_name,'')), '[^a-z]', '', 'g') like '%' || t.term || '%'
 );
$$;
revoke all on function public.display_name_allowed(text) from public, anon;
grant execute on function public.display_name_allowed(text) to authenticated;

create or replace function public.player_profiles_name_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
 if not public.display_name_allowed(new.display_name) or not public.display_name_allowed(new.username) then
  raise exception 'NAME_NOT_ALLOWED' using errcode = '22023';
 end if;
 return new;
end $$;
drop trigger if exists player_profiles_name_guard on public.player_profiles;
create trigger player_profiles_name_guard before insert or update of username, display_name on public.player_profiles
 for each row execute function public.player_profiles_name_guard();

-- 2. Minimum plausible clear times per Daily operation. The old value was a 60 s placeholder
--    for every operation. These come from bot runs with perfect aim (Breach about 60 s; later
--    operations are longer) with a margin, so a real fast run is never rejected.
update public.daily_min_times set min_ms = v.min_ms from (values
 ('breach', 40000),('command', 55000),('research', 70000),('containment', 75000),
 ('nest', 90000),('hospital', 80000),('freight', 85000),('signal', 90000)
) as v(operation, min_ms) where public.daily_min_times.operation = v.operation;

commit;

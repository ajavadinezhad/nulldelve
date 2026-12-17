begin;

-- Mirrors dailyChallenge() in src/daily-breach.js: d = days since 1970-01-01 UTC,
-- operation = OPS[(5*d+3)%8], twist = TWISTS[(5*d+1)%6] (Postgres arrays are 1-based).
create or replace function public.daily_challenge(p_day date)
returns table(operation text, twist text) language plpgsql immutable security definer set search_path = '' as $$
declare
 d integer := p_day - date '1970-01-01';
 ops text[] := array['breach','command','research','containment','nest','hospital','freight','signal'];
 twists text[] := array['blackout','scarce-ammo','runner-swarm','glass-shell','thick-fog','heavy-shells'];
begin
 return query select ops[((5*d+3)%8)+1], twists[((5*d+1)%6)+1];
end $$;
revoke all on function public.daily_challenge(date) from public, anon;
grant execute on function public.daily_challenge(date) to authenticated;

create table if not exists public.daily_min_times (
 operation text primary key,
 min_ms integer not null check (min_ms > 0)
);
-- TUNE: placeholder minimum plausible clear time per operation (ms); raise after real runs are measured.
insert into public.daily_min_times(operation, min_ms) values
 ('breach', 60000),('command', 60000),('research', 60000),('containment', 60000),
 ('nest', 60000),('hospital', 60000),('freight', 60000),('signal', 60000)
on conflict (operation) do nothing;
alter table public.daily_min_times enable row level security;
revoke all on table public.daily_min_times from anon, authenticated;

create table if not exists public.daily_results (
 user_id uuid references auth.users(id) on delete cascade,
 day date,
 operation text not null,
 twist text not null,
 elapsed_ms integer not null check (elapsed_ms > 0),
 kills integer not null check (kills >= 0),
 submitted_at timestamptz not null default now(),
 primary key (user_id, day)
);
create index if not exists daily_results_board_idx on public.daily_results (day, elapsed_ms, submitted_at);
alter table public.daily_results enable row level security;
revoke all on table public.daily_results from anon, authenticated;

create or replace function public.submit_daily_result(p_day date, p_operation text, p_twist text, p_elapsed_ms integer, p_kills integer)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
 owner_id uuid := auth.uid();
 today date := (now() at time zone 'utc')::date;
 expected record;
 floor_ms integer;
 inserted integer;
begin
 if owner_id is null or not exists (select 1 from auth.users where id = owner_id) then raise exception 'Sign in required' using errcode = '42501'; end if;
 if p_day is null or p_day not in (today, today - 1) then return jsonb_build_object('ok', false, 'reason', 'day'); end if;
 select * into expected from public.daily_challenge(p_day);
 if p_operation is distinct from expected.operation or p_twist is distinct from expected.twist then return jsonb_build_object('ok', false, 'reason', 'challenge'); end if;
 select min_ms into floor_ms from public.daily_min_times where operation = p_operation;
 if p_kills is null or p_kills < 0 then return jsonb_build_object('ok', false, 'reason', 'kills'); end if;
 if p_elapsed_ms is null or p_elapsed_ms < coalesce(floor_ms, 1) or p_elapsed_ms > 86400000 then return jsonb_build_object('ok', false, 'reason', 'time'); end if;
 insert into public.daily_results(user_id, day, operation, twist, elapsed_ms, kills)
 values (owner_id, p_day, p_operation, p_twist, p_elapsed_ms, p_kills)
 on conflict (user_id, day) do nothing;
 get diagnostics inserted = row_count;
 if inserted = 0 then return jsonb_build_object('ok', false, 'reason', 'duplicate'); end if;
 return jsonb_build_object('ok', true);
end $$;
revoke all on function public.submit_daily_result(date, text, text, integer, integer) from public, anon;
grant execute on function public.submit_daily_result(date, text, text, integer, integer) to authenticated;

create or replace function public.daily_leaderboard(p_day date)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
 owner_id uuid := auth.uid();
 top_rows jsonb;
 me_row jsonb;
begin
 if owner_id is null or not exists (select 1 from auth.users where id = owner_id) then raise exception 'Sign in required' using errcode = '42501'; end if;
 with ranked as (
  select r.user_id, r.elapsed_ms, row_number() over (order by r.elapsed_ms, r.submitted_at) as rank
  from public.daily_results r where r.day = p_day
 )
 select coalesce(jsonb_agg(jsonb_build_object('rank', k.rank, 'username', p.username, 'display_name', coalesce(p.display_name, 'Operator'), 'avatar', coalesce(p.avatar, 'sentinel'), 'elapsed_ms', k.elapsed_ms) order by k.rank), '[]'::jsonb)
 into top_rows
 from ranked k left join public.player_profiles p on p.user_id = k.user_id
 where k.rank <= 50;
 with ranked as (
  select r.user_id, r.elapsed_ms, row_number() over (order by r.elapsed_ms, r.submitted_at) as rank
  from public.daily_results r where r.day = p_day
 )
 select jsonb_build_object('rank', k.rank, 'username', p.username, 'elapsed_ms', k.elapsed_ms) into me_row
 from ranked k left join public.player_profiles p on p.user_id = k.user_id where k.user_id = owner_id;
 return jsonb_build_object('top', top_rows, 'me', me_row);
end $$;
revoke all on function public.daily_leaderboard(date) from public, anon;
grant execute on function public.daily_leaderboard(date) to authenticated;

-- Abandoned anonymous guests (60 days without any use) are deleted with their saves, profile and results.
-- GoTrue does not bump last_sign_in_at on refresh-token grants, so a guest who plays every day would look
-- idle 60 days after install. "Use" is therefore the latest of: sign-in, account creation, any auth session
-- activity (refreshed_at where the column exists, else updated_at/created_at; read through to_jsonb so a
-- GoTrue version without refreshed_at cannot break the job), the cloud save write and the last daily result.
create or replace function public.delete_idle_guests()
returns integer language plpgsql security definer set search_path = '' as $$
declare removed integer;
begin
 delete from auth.users u
 where u.is_anonymous
  and greatest(
   u.last_sign_in_at,
   u.created_at,
   (select max(coalesce((to_jsonb(s) ->> 'refreshed_at')::timestamptz, (to_jsonb(s) ->> 'updated_at')::timestamptz, (to_jsonb(s) ->> 'created_at')::timestamptz))
    from auth.sessions s where s.user_id = u.id),
   (select c.updated_at from public.cloud_saves c where c.user_id = u.id),
   (select max(r.submitted_at) from public.daily_results r where r.user_id = u.id)
  ) < now() - interval '60 days';
 get diagnostics removed = row_count;
 return removed;
end $$;
revoke all on function public.delete_idle_guests() from public, anon, authenticated;

-- Runs daily. Skipped with a notice only when pg_cron is not installed;
-- if pg_cron is installed, any scheduling error propagates.
do $$
begin
 if not exists (select 1 from pg_extension where extname = 'pg_cron') then
  raise notice 'pg_cron not installed, guest cleanup not scheduled';
 else
  perform cron.unschedule(jobid) from cron.job where jobname = 'nulldelve-guest-cleanup';
  perform cron.schedule('nulldelve-guest-cleanup', '17 3 * * *', $job$select public.delete_idle_guests()$job$);
 end if;
end $$;

commit;

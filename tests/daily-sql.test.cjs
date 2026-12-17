const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {DAILY_TWISTS,dailyChallenge,dayNumber}=require('../src/daily-breach.js');
const {CAMPAIGN_OPERATIONS}=require('../src/campaign-operations.js');
const sql=fs.readFileSync('supabase/migrations/202612140001_daily_results.sql','utf8');
// The daily pool is the original eight operations (r72 level-pack operations are campaign-only).
const ops=CAMPAIGN_OPERATIONS.slice(0,8).map(o=>o.id),twists=DAILY_TWISTS.map(t=>t.id);
const lit=a=>`array[${a.map(x=>`'${x}'`).join(',')}]`;
const fnBody=name=>{const m=sql.match(new RegExp(`create or replace function public\\.${name}\\([\\s\\S]*?\\n end \\$\\$;|create or replace function public\\.${name}\\([\\s\\S]*?\\$\\$;`,'i'));assert.ok(m,name);return m[0];};
test('SQL seed arrays and formula mirror the JS daily challenge',()=>{
 const s=fnBody('daily_challenge');
 assert.ok(s.toLowerCase().includes(lit(ops)),'operation array');
 assert.ok(s.toLowerCase().includes(lit(twists)),'twist array');
 assert.match(s,/\(5\s*\*\s*d\s*\+\s*3\)\s*%\s*8\)\s*\+\s*1/);
 assert.match(s,/\(5\s*\*\s*d\s*\+\s*1\)\s*%\s*6\)\s*\+\s*1/);
 assert.match(s,/p_day - date '1970-01-01'/);
 assert.equal(ops.length,8);assert.equal(twists.length,6);
 for(const key of ['2026-12-14','2026-12-15','1970-01-01','2030-02-28']){const d=dayNumber(key),c=dailyChallenge(key);assert.equal(ops[(5*d+3)%8],c.operation);assert.equal(twists[(5*d+1)%6],c.twist);}
});
test('every function is security definer, locked down and granted to authenticated only',()=>{
 for(const [n,sig] of [['daily_challenge','date'],['submit_daily_result','date, text, text, integer, integer'],['daily_leaderboard','date']]){
  assert.match(fnBody(n),/security definer\s+set search_path = ''/i);
  assert.match(sql,new RegExp(`revoke all on function public\\.${n}\\(${sig}\\) from public, anon`,'i'));
  assert.match(sql,new RegExp(`grant execute on function public\\.${n}\\(${sig}\\) to authenticated`,'i'));
 }
});
test('tables have RLS and no client grants; min times are tunable placeholders',()=>{
 assert.match(sql,/alter table public\.daily_results enable row level security/i);
 assert.match(sql,/alter table public\.daily_min_times enable row level security/i);
 assert.match(sql,/revoke all on table public\.daily_results from anon, authenticated/i);
 assert.match(sql,/revoke all on table public\.daily_min_times from anon, authenticated/i);
 assert.doesNotMatch(sql,/grant (?!execute).*to (?:anon|authenticated)/i);
 assert.match(sql,/-- TUNE:/);
 assert.match(sql,/user_id uuid references auth\.users\(id\) on delete cascade/i);
 assert.match(sql,/primary key \(user_id, day\)/i);
 for(const o of ops)assert.match(sql,new RegExp(`\\('${o}', 60000\\)`));
});
test('submit validates days, challenge, time, and duplicates',()=>{
 const s=fnBody('submit_daily_result');
 assert.match(s,/\(now\(\) at time zone 'utc'\)::date/);
 assert.match(s,/p_day not in \(today, today - 1\)/);
 for(const r of ['day','challenge','kills','time','duplicate'])assert.match(s,new RegExp(`'reason', '${r}'`));
 assert.match(s,/on conflict \(user_id, day\) do nothing/i);
 assert.match(s,/auth\.uid\(\)/);
});
test('leaderboard returns top 50 by time then submission, with call sign, never user ids',()=>{
 const s=fnBody('daily_leaderboard');
 assert.match(s,/order by .*elapsed_ms, .*submitted_at/i);
 assert.match(s,/<= 50/);
 assert.match(s,/display_name/);assert.match(s,/avatar/);
 assert.match(s,/'username', p\.username/);
 assert.equal((s.match(/'username'/g)||[]).length,2,'top rows and me');
 assert.doesNotMatch(s,/'user_id'/);
});
test('guest cleanup is a guarded daily pg_cron job',()=>{
 assert.match(sql,/do \$\$/i);
 assert.match(sql,/nulldelve-guest-cleanup/);
 assert.match(sql,/cron\.schedule\('nulldelve-guest-cleanup', '17 3 \* \* \*', \$job\$select public\.delete_idle_guests\(\)\$job\$\)/);
 assert.match(sql,/raise notice/i);
 assert.doesNotMatch(sql,/exception when others/i);
 assert.match(sql,/pg_extension where extname = 'pg_cron'/);
});
test('guest idleness counts every kind of use, not only sign-ins',()=>{
 const s=fnBody('delete_idle_guests');
 assert.match(s,/security definer\s+set search_path = ''/i);
 assert.match(s,/delete from auth\.users u/i);
 assert.match(s,/u\.is_anonymous/);
 assert.match(s,/greatest\(/i);
 assert.match(s,/u\.last_sign_in_at/);assert.match(s,/u\.created_at/);
 // Refresh-token grants do not bump last_sign_in_at; session activity does. Read through to_jsonb so a missing refreshed_at column cannot break the job.
 assert.match(s,/from auth\.sessions s where s\.user_id = u\.id/i);
 assert.match(s,/to_jsonb\(s\) ->> 'refreshed_at'/);assert.match(s,/to_jsonb\(s\) ->> 'updated_at'/);
 assert.match(s,/from public\.cloud_saves c where c\.user_id = u\.id/i);
 assert.match(s,/max\(r\.submitted_at\) from public\.daily_results r where r\.user_id = u\.id/i);
 assert.match(s,/< now\(\) - interval '60 days'/);
 assert.doesNotMatch(sql,/coalesce\(last_sign_in_at, created_at\) < now/);
 assert.match(sql,/revoke all on function public\.delete_idle_guests\(\) from public, anon, authenticated/i);
 assert.doesNotMatch(sql,/grant execute on function public\.delete_idle_guests/i);
});

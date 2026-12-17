# Guest Mode and Daily Breach Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let new players start without signing in, as Supabase anonymous guests who can link Google later, and add a seeded Daily Breach run with a Supabase leaderboard. Expose Remix on cleared operations.

**Architecture:** A pure `src/daily-breach.js` holds the date seed, twists and ranked-attempt bookkeeping, mirrored by a SQL seed function so the server can verify submissions. `cloud-account.js` gains anonymous sign-in, Google identity linking and two daily RPC calls. The menu and `main.js` wire it in behind `runConfig.daily`.

**Tech Stack:** Plain ES modules (no bundler), three.js r180 vendored, node:test `.cjs` tests that `require()` ES modules, Supabase (REST + SQL migrations, hand-written client).

**Spec:** `docs/superpowers/specs/2026-12-14-guest-mode-daily-breach-design.md`

## Global Constraints

- Work on a copy of AJ's folder `/home/aj/Projects/game`, including its uncommitted work. Never reset or overwrite it. Write changed files back with the device file tools. **Don't commit.** AJ commits.
- Every import uses the cache-bust suffix. Bump it from `combat-feel-r66` to `daily-r67` in `src/bootstrap.js` and in every `?v=` import, in the final task.
- Guard new globals used inside functions that tests slice out of `main.js` with `typeof X!=='undefined'`.
- Twists respect `reducedEffects`: with it on, Blackout dims to 35% light instead of flickering to near-dark.
- Operation id order for the seed is `CAMPAIGN_OPERATIONS.map(o=>o.id)` (8 ids). The SQL copy must list the same ids in the same order.
- Twist ids, in this order: `blackout`, `scarce-ammo`, `runner-swarm`, `glass-shell`, `thick-fog`, `heavy-shells`.
- The day boundary is 00:00 UTC. A day key is the string `YYYY-MM-DD`.
- Daily runs: difficulty `normal`, `remix:true`, standard loadout, no cash, XP, Armory or campaign progress changes, and a separate checkpoint key `nulldelve.autosave.daily.v1`.
- Copy (exact): unlock line `Daily Breach unlocked: one operation, one twist, same for every operator.`, link prompt `Link Google so your progress survives a lost phone.`, offline board `Connect to see today's board.`
- Run the full suite with `node --test tests/*.test.cjs`. `tests/native-auth` javac failures in the cloud container are known and not regressions.

## Review Focus

1. **The clock crosses midnight UTC mid-run.** The run stays tied to the day key it started with, and submission sends that key. The server accepts today or yesterday. Test in Task 1 (`challenge is fixed by start day`) and Task 3 (SQL accepts yesterday).
2. **Offline at first launch.** Play starts as an offline guest. The anonymous sign-in is retried on the next launch and never blocks play. Test in Task 5.
3. **Daily checkpoint vs campaign checkpoint.** Loading one as the other is rejected. Test in Task 2.
4. **Quit before first combat.** The ranked attempt is not used. Quit after combat started uses it, without submitting. Test in Task 1.
5. **Link conflict.** The provider returns `identity_already_exists`. The game shows the keep-which-save choice and never merges. Test in Task 4.

---

### Task 1: Daily seed, twists and ranked attempts

**Files:**
- Create: `src/daily-breach.js`
- Test: `tests/daily-breach.test.cjs`

**Interfaces:**
- Produces:
  - `DAILY_TWISTS: ReadonlyArray<{id,name,rule}>` (6 entries; `rule` is the one-line copy from the spec table)
  - `dayKey(nowMs:number): string` (UTC `YYYY-MM-DD`)
  - `dayNumber(key:string): number` (days since 1970-01-01 UTC)
  - `dailyChallenge(key:string): {day, operation, twist}`
  - `msUntilReset(nowMs): number`
  - `dailyUnlocked(storage): boolean` (true when `completedCampaignOperations(storage)` includes `CAMPAIGN_OPERATIONS[0].id`)
  - `createDailyAttempts(storage)` → `{status(day):'fresh'|'combat'|'ranked-used', markCombat(day), finish(day): {ranked:boolean}, abandon(day)}`, stored under `nulldelve.daily.v1`

- [ ] **Step 1: Write failing tests**
  - `seed formula`: for `d=dayNumber(key)`, `operation===OPS[(5*d+3)%8]` and `twist===DAILY_TWISTS[(5*d+1)%6].id`. This formula is fixed so SQL can mirror it.
  - `never repeats yesterday`: for 400 consecutive days, operation and twist each differ from the previous day.
  - `challenge is fixed by start day`: `dailyChallenge('2026-12-14')` deep-equals itself and `.day==='2026-12-14'`. `dayKey(Date.UTC(2026,11,14,23,59,59))==='2026-12-14'` and `+2000ms` gives `'2026-12-15'`.
  - `msUntilReset(Date.UTC(2026,11,14,18,0))===6*3600e3`.
  - `attempts`: fresh → `abandon` → still `'fresh'`; `markCombat` → `'combat'`; `finish` → `{ranked:true}`, then `'ranked-used'`; a second `finish` → `{ranked:false}`. Quit after combat: `markCombat` then `abandon` → `'ranked-used'`. Corrupt storage JSON behaves as fresh.
  - `dailyUnlocked` false on empty storage, true after a won record for the first operation.
- [ ] **Step 2: Run `node --test tests/daily-breach.test.cjs`.** Expect FAIL (module missing).
- [ ] **Step 3: Implement `src/daily-breach.js`** using the formula above. Keep only the last 7 day keys in storage.
- [ ] **Step 4: Run the test.** Expect PASS.

### Task 2: Daily run rules and checkpoint isolation

**Files:**
- Modify: `src/session-rules.js`, `src/difficulty.js` (no changes to existing values), `src/progression.js` (variant assignment), `src/checkpoint-ammo.js` if the reserve is read there
- Create: `src/daily-rules.js`
- Test: `tests/daily-rules.test.cjs`

**Interfaces:**
- Consumes: `dailyChallenge`, `DAILY_TWISTS` (Task 1)
- Produces:
  - `dailyRules(baseRules, twistId)`: a new frozen rules object. `scarce-ammo` halves `primaryReserve` and `pistolReserve` and sets `pickupScale:.5`. `glass-shell` sets `damage:2` and `hp:.5×`. Every other twist leaves the base values and sets `pickupScale:1`.
  - `dailyVariant(variant, twistId, index)`: `runner-swarm` turns `normal` into `runner` when `index%2===0`. `heavy-shells` turns `normal` into `brute` when `index%6===3` and into `sentinel` when `index%9===5`. Bosses and other variants are never changed.
  - `blackoutLevel(tSeconds, reduced)`: light multiplier, `0.08` (or `0.35` if reduced) during seconds 25–30 of each 30-second cycle, else `1`
  - `FOG_SCALE={'thick-fog':2/3}`, defaulting to 1
  - In `session-rules.js`: `dailyRunUrl(day)` returns `?mission=campaign&difficulty=normal&operation=<op>&remix=1&daily=<day>&play=1`. `checkpointMatchesOperation` also requires `checkpoint.daily===config.daily`, with both null for campaign.

- [ ] **Step 1: Write failing tests** for each export above, including: `dailyVariant('boss','runner-swarm',0)==='boss'`; `dailyRules(normal,'glass-shell').damage===2`; and `checkpointMatchesOperation` rejects a daily checkpoint for a campaign config and the reverse.
- [ ] **Step 2: Run.** Expect FAIL.
- [ ] **Step 3: Implement `src/daily-rules.js` and the session-rules changes.** In `progression.js`, where the zone queue pushes `variant`, pass it through `dailyVariant` when `state.daily` is set (store `state.daily={day,twist}`, serialize it, and accept it in `restoreState`).
- [ ] **Step 4: Run the new test plus `tests/*progression*` and `tests/*session*`.** Expect PASS.

### Task 3: Supabase migration for daily results and guest cleanup

**Files:**
- Create: `supabase/migrations/202612140001_daily_results.sql`
- Test: `tests/daily-sql.test.cjs`

**Interfaces:**
- Produces (SQL, all `security definer set search_path=''`, executable by `authenticated` only):
  - `public.daily_challenge(p_day date) returns table(operation text, twist text)`: same formula as Task 1, with `d = p_day - date '1970-01-01'`, using literal arrays of the 8 operation ids and 6 twist ids
  - Table `public.daily_min_times(operation text primary key, min_ms int not null)`, seeded with a placeholder of 60000 per operation and a `-- TUNE:` comment
  - Table `public.daily_results(user_id uuid references auth.users on delete cascade, day date, operation text, twist text, elapsed_ms int, kills int, submitted_at timestamptz default now(), primary key(user_id,day))`, RLS on, no grants to anon or authenticated
  - `public.submit_daily_result(p_day date, p_operation text, p_twist text, p_elapsed_ms int, p_kills int) returns jsonb`: `{ok:true}` / `{ok:false,reason:'day'|'challenge'|'time'|'duplicate'}`. Allowed days are `(now() at time zone 'utc')::date` and the day before.
  - `public.daily_leaderboard(p_day date) returns jsonb`: `{top:[{rank,display_name,avatar,elapsed_ms}], me:{rank,elapsed_ms}|null}`, top 50 ordered by `elapsed_ms, submitted_at`
  - A `pg_cron` job `nulldelve-guest-cleanup` (daily) that deletes `auth.users` where `is_anonymous and coalesce(last_sign_in_at,created_at) < now() - interval '60 days'`. Wrap it in `do $$ ... $$` so the migration still applies if `pg_cron` isn't enabled, raising a notice.

- [ ] **Step 1: Write failing tests** that read the SQL file and assert:
  - the operation-id array literal equals `CAMPAIGN_OPERATIONS.map(o=>o.id)` and the twist array equals `DAILY_TWISTS.map(t=>t.id)`;
  - the multipliers are `5` and the offsets `3` and `1`;
  - `revoke all ... from public, anon` appears for each function;
  - there's an `on conflict (user_id, day) do nothing`;
  - the day check includes `- 1`.
- [ ] **Step 2: Run.** Expect FAIL.
- [ ] **Step 3: Write the migration.**
- [ ] **Step 4: Run.** Expect PASS. If the Supabase CLI is available, also run `supabase db lint`. Otherwise note it for AJ.

### Task 4: Cloud client: anonymous sign-in, linking, daily calls

**Files:**
- Modify: `src/cloud-account.js`, `src/player-identity.js`
- Test: `tests/cloud-guest.test.cjs` (use the injectable `fetcher` and `storage` already in `createCloudAccount`)

**Interfaces:**
- Produces on the `createCloudAccount` instance:
  - `signInAnonymously({captchaToken}={})`: `POST /auth/v1/signup` with body `{}` (plus `gotrue_meta_security:{captcha_token}` when given). It stores the session exactly like the Google flow and sets `snapshot().anonymous=true`.
  - `beginGoogleLink(redirect)`: `GET /auth/v1/user/identities/authorize?provider=google&redirect_to=…&skip_http_redirect=true`, authorized, with PKCE stored like `beginGoogleSignIn`. Returns `{url}`.
  - The existing callback handler, on `error_code=identity_already_exists` in the return URL, throws `CloudAccountError('LINK_CONFLICT')` and keeps the guest session.
  - `verifyGoogleSession` also sets `anonymous` from `user.is_anonymous===true`.
  - `submitDailyResult({day,operation,twist,elapsedMs,kills})` calls the RPC and returns its JSON. `fetchDailyLeaderboard(day)` returns `{top,me}`.
  - `snapshot()` gains `anonymous:boolean`.
- In `player-identity.js`:
  - `operatorAccessReady(state)` returns true when `state.offlineGuest===true`, or when `configured && signedIn && profileLoaded && normalizePlayerIdentity(profile)` (Google no longer required).
  - Add `guestIdentity(random=Math.random)` → `{username:'operator_'+4 digits, displayName:'OPERATOR-'+same digits, avatar: one of PLAYER_AVATARS}`.

- [ ] **Step 1: Write failing tests:**
  - anonymous sign-in sends `POST /auth/v1/signup` with the publishable key, stores the session, and sets `anonymous:true`;
  - the captcha token is passed through;
  - the link URL contains `skip_http_redirect=true` and a `code_challenge`;
  - an `identity_already_exists` callback throws `LINK_CONFLICT` and `snapshot().signedIn` is still true;
  - `operatorAccessReady({offlineGuest:true})===true` and `operatorAccessReady({configured:true,signedIn:true,profileLoaded:true,profile:validAnon})===true` without `googleVerified`;
  - `guestIdentity(()=>0)` passes `normalizePlayerIdentity`.
- [ ] **Step 2: Run.** Expect FAIL.
- [ ] **Step 3: Implement.** Update any existing test that asserted Google was mandatory so it asserts the new rule instead. Change the assertion and leave the test in place.
- [ ] **Step 4: Run the new test plus `tests/*cloud*` and `tests/*identity*`.** Expect PASS.

### Task 5: Guest flow in the menu and main loop

**Files:**
- Modify: `src/game-menu.js`, `src/account-ui.js`, `src/main.js`
- Test: `tests/guest-flow.test.cjs`

**Interfaces:**
- Consumes: Task 4 exports
- Produces: `startAsGuest({cloud, storage, random})` in a new `src/guest-start.js`. It runs `signInAnonymously` (with a captcha token when `backend-config.json` has `captchaSiteKey`), then `saveProfile(guestIdentity())`, retrying up to 3 times on `USERNAME_TAKEN`. On a network failure it sets `nulldelve.guest.offline.v1='1'` and resolves `{offline:true}`. It never rejects. `retryGuestSignIn(...)` runs on later launches when that flag is set and clears it on success.

- [ ] **Step 1: Write failing tests** for `startAsGuest`: success path; `USERNAME_TAKEN` retried; a fetch throwing gives `{offline:true}` and sets the flag; a retry on the next launch clears the flag.
- [ ] **Step 2: Run.** Expect FAIL.
- [ ] **Step 3: Implement `src/guest-start.js` and wire it in.**
  - Welcome view: a primary **Play now** button (calls `startAsGuest`, then starts Operation 1) and a secondary **Continue with Google**.
  - `main.js` `getStatus`: pass `offlineGuest` into `cloud`.
  - Account panel for anonymous users: `Guest operator` plus a **Link Google** button calling `beginGoogleLink`.
  - On `LINK_CONFLICT`: a two-button view (**Keep this phone's progress** / **Use the Google account's progress**) that shows operations cleared, cash and last-played for each side. Keep-phone signs into Google and calls `writeSave` with the server revision. Use-Google signs into Google and loads its save.
  - Link prompt with the exact copy, on the debrief after the first Operation 1 win only (flag `nulldelve.linkPrompt.v1`).
  - Captcha: load Turnstile lazily, only when `captchaSiteKey` is set.
- [ ] **Step 4: Run the full suite.** Expect PASS, apart from the known javac case.
- [ ] **Step 5: Manual check** with `python3 tools/local-play.py 8001` (or plain http.server, since the wall is gone): Play now reaches Operation 1, and the offline path works with the network disabled in devtools.

### Task 6: Daily Breach menu, run, and leaderboard

**Files:**
- Modify: `src/game-menu.js`, `src/main.js`, `src/mood-lighting.js` (blackout hook), the fog vision radius in `main.js` (search `vision` / `fog` for the radius constant), `src/operation-records.js` (daily results are not stored as campaign records)
- Create: `src/daily-board-ui.js`
- Test: `tests/daily-flow.test.cjs`

**Interfaces:**
- Consumes: Tasks 1–4
- Produces: `renderDailyCard(container,{challenge,msLeft,status,onPlay,onBoard})` and `renderDailyBoard(container,{board,offline,anonymous,onLink})` in `src/daily-board-ui.js`

- [ ] **Step 1: Write failing tests** for the UI functions with a fake DOM (follow the existing menu tests' pattern):
  - the card shows the operation name, twist name and rule, and `resets in 6h 0m`;
  - `status:'ranked-used'` labels Play as `Practice`;
  - the offline board shows the exact copy;
  - an anonymous board shows the Link banner;
  - the card isn't rendered when `dailyUnlocked` is false.
- [ ] **Step 2: Run.** Expect FAIL.
- [ ] **Step 3: Implement and wire.**
  - Main menu card, shown only when unlocked. Play navigates to `dailyRunUrl(day)`.
  - In `main.js`, when `runConfig.daily` is set:
    - use `dailyRules`, a fresh economy (no purchases) and the daily checkpoint key;
    - skip cash, XP, Armory and campaign-progress writes;
    - call `markCombat` on the first alert;
    - on extraction call `finish`, and if `ranked`, `submitDailyResult` (keep it in storage and retry on the next menu open if offline);
    - apply `blackoutLevel` via mood lighting and `FOG_SCALE` to the vision radius.
  - Show the unlock line once on the debrief of the first Operation 1 win.
- [ ] **Step 4: Run the new test and the full suite.** Expect PASS.

### Task 7: Remix toggle on cleared operations

**Files:**
- Modify: `src/game-menu.js`
- Test: extend the existing game-menu test file (search `tests/` for `operationRecordKey` or `remix`)

- [ ] **Step 1: Write a failing test.** A cleared operation shows a Remix toggle, an uncleared one doesn't, and with the toggle on, `onNewGame` receives `remix:true` and the personal best reads the `:remix` key.
- [ ] **Step 2: Run.** Expect FAIL.
- [ ] **Step 3: Implement.** Replace both hard-coded `remix:false` with the toggle state (default off).
- [ ] **Step 4: Run.** Expect PASS.

### Task 8: Docs, owner checklist, cache-bust

**Files:**
- Modify: `privacy.html`, `account-deletion.html`, `docs/PLAY_CONSOLE_ANSWERS.md`, `docs/LAUNCH_CHECKLIST.md`, `src/bootstrap.js`, all `?v=` imports
- [ ] **Step 1: Update the privacy page.** Every install gets an anonymous account identifier. Guests' data is deleted after 60 days inactive. Leaderboard shows call sign, display name and avatar to other players.
- [ ] **Step 2: Update Data safety answers.** Add the "User IDs" collected item and note that leaderboard data is shared publicly within the app.
- [ ] **Step 3: Add owner steps to `LAUNCH_CHECKLIST.md`.** Apply the migration. Enable anonymous sign-ins, manual linking and the captcha in Supabase. Add `captchaSiteKey` to `backend-config.json`. Enable `pg_cron`. Tune `daily_min_times` from real best times (start at 40%).
- [ ] **Step 4: Bump the cache-bust** to `daily-r67`. Run `grep -r "combat-feel-r66" src index.html` and expect no output.
- [ ] **Step 5: Run the full suite.** Expect PASS (javac case excepted). Write all changed files back to AJ's folder and list them for AJ.

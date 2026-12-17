# Guest mode and Daily Breach: design

Date: 2026-12-14 · Status: approved by AJ in thread (guest = anonymous cloud guest; Daily Breach = daily operation; leaderboard on own Supabase)

## Why

NullDelve heads to the Play Store. Two gaps hurt first sessions and retention:

1. **Sign-in wall.** Google sign-in is required before any play (`main.js` getStatus `loginRequired:true`, `player-identity.js` `operatorAccessReady`). Many players uninstall at a wall like that.
2. **Little reason to come back** after the 8 operations. Difficulty tiers, Siege, Nest hunt and a hidden Remix mode exist. There is no daily hook and no shared goal.

AJ's standing rule for every feature: **don't make the game hard to learn.** Each new thing appears one at a time, explains itself in one line, and adds no new controls.

## Goals

- A new player is playing Operation 1 within seconds of first launch, with no form to fill in.
- Guests keep their progress across reinstalls once they link Google, and they never lose a save silently.
- One shared daily challenge that everyone plays under the same conditions, with a fair leaderboard.
- Remix, which is already built, becomes reachable.

## Non-goals

- Hive Mind, puzzle queens, Wire-chewers and the drone. These are designed later, after this ships.
- Google Play Games integration.
- Strong anti-cheat. Results come from the phone. We only reject the impossible.
- Friends lists, social features, rewards or currency for Daily Breach.

## Anti-goals (failure even if it works)

- Guest mode that adds a new sign-up form or name prompt before play.
- A twist list that needs a tutorial, or more than one twist per day.
- Armory spending that buys leaderboard positions.
- Silent merging or overwriting of two different saves.

## Approaches considered

**Guest identity**
- *Local-only guest:* no server account. Linking uploads the local save. Leaderboard only after linking. Zero new data collection.
- *Anonymous cloud guest (chosen by AJ):* a silent Supabase anonymous account at first launch. Existing `cloud_saves` and `player_profiles` RLS and RPCs work unchanged, because anonymous users get the `authenticated` role. Guests get cloud backup and leaderboard entry right away, and linking Google keeps the same user id. Costs: Data safety and privacy updates, captcha and rate limits against account minting, and guest accounts in the deletion flow.

**Daily format**
- *Daily operation (chosen):* one campaign operation in Remix plus one twist, ranked by clear time. Reuses progression, records and the best-time UI.
- *Daily arena:* a 5-minute Siege-style score attack. Needs new scoring and plays less like the campaign.

**Leaderboard backend**
- *Own Supabase (chosen):* table plus submit RPC with server checks. Works on web and Android, and matches the existing save design.
- *Play Games leaderboards:* new native SDK bridge, Android only, a separate sign-in. Rejected.

## Design: Guest mode

**First launch.** The welcome view offers two buttons: **Play now** (primary) and **Continue with Google**. Play now:
1. Calls Supabase anonymous sign-in (`POST /auth/v1/signup` with no email or password through the existing hand-written REST client in `cloud-account.js`, which does not use supabase-js).
2. Creates a profile with an auto call sign `operator_XXXXXX` (6 random digits, retried on `USERNAME_TAKEN`), display name `OPERATOR-XXXXXX`, and a random preset avatar. Nothing is asked. (changed in build: 6 digits instead of 4, because 10,000 call signs run out and retries then fail; a million leaves room.)
3. Starts Operation 1 as today.

If the network is down at first launch, the player still plays. They become an offline guest with local saves only, and the game retries the anonymous sign-in quietly on later launches. Play never blocks on the network.

**Access rule change.** `operatorAccessReady` currently requires `googleVerified`. It becomes: signed in (anonymous or Google) with a loaded profile, **or** offline guest. `loginRequired` stays true only for things that genuinely need an account, which is nothing at launch apart from the leaderboard view for offline guests.

**Account panel.** Guests see "Guest operator · progress saved to this device and the cloud while you stay signed in" plus a **Link Google** button. They can edit their call sign, display name and avatar exactly as Google users do now.

**Link prompts.** The game asks at most twice, never mid-combat:
- On the debrief after first clearing Operation 1: "Link Google so your progress survives a lost phone." Buttons: Link / Later.
- When a guest opens the Daily Breach leaderboard: a one-line banner with the Link button.

**Linking.** Use Supabase manual identity linking (`GET /auth/v1/user/identities/authorize?provider=google`, with the same PKCE and Android redirect as today). The user id is unchanged, so save, profile and daily results carry over automatically.

**Conflict.** If that Google account already belongs to another NullDelve user, linking fails with an identity-exists error. The game then shows both saves side by side (operations cleared, cash, last played) and asks **Keep this phone's progress** or **Use the Google account's progress**.
- Choosing the Google account: sign into the Google user and discard the guest locally. The orphaned anonymous user is removed by the cleanup job.
- Choosing this phone: sign into the Google user and upload the guest's save over the Google user's save (compare-and-swap with its current revision). The guest's daily results are not transferred. This is the builder's call, noted below.
- Never merge.

**Deletion.** The existing delete-account function already validates any bearer token, so guests can delete. Add a scheduled cleanup that removes anonymous users with no sign-in for 60 days, plus their rows by cascade. (changed in build: "no use for 60 days": the latest of sign-in, account creation, auth session activity, cloud save write and daily result, in `public.delete_idle_guests()`, because Supabase does not bump `last_sign_in_at` on token refresh and daily players would otherwise be deleted 60 days after install.) Mention this in the privacy page.

**Abuse limits.** Enable anonymous sign-ins and Supabase CAPTCHA (Turnstile or hCaptcha) for anonymous sign-up. Keep Supabase's per-IP rate limit. (changed in build: do NOT enable Supabase CAPTCHA for sign-ups and do NOT set `captchaSiteKey` for the Android build until `challenges.cloudflare.com` is allowlisted in the Android WebView request policy and verified on a device; the policy blocks non-Supabase subresources, so Turnstile cannot load and every Play now would end as an offline guest. Launch relies on Supabase's per-IP rate limit. The game still supports Turnstile when a site key is configured.)

**Owner tasks outside code (AJ):** Supabase dashboard: anonymous sign-ins on, manual linking on, captcha keys (changed in build: no captcha at launch, see Abuse limits). Play Console: Data safety update (an account identifier is now created for every install), privacy.html, account-deletion.html. Android build: no native change expected beyond making the sign-in screen optional.

## Design: Daily Breach

**Unlock.** After the player first clears Operation 1. Before that, nothing is shown, so a new player's menu is unchanged. On unlock, a one-time debrief line reads: "Daily Breach unlocked: one operation, one twist, same for every operator."

**Menu.** A main-menu card reading "Daily Breach · Freight: Cold Chain · Twist: Blackout · resets in 6h 12m", with Play and Leaderboard. The day boundary is 00:00 UTC, and the countdown uses local time.

**Daily seed.** A deterministic function of the UTC date (for example a hash of `YYYY-MM-DD`) picks:
- the operation, from all 8, never the same as yesterday;
- the twist, from the six below, never the same as yesterday.
Everyone gets the same pair. Playing an operation not yet reached in the campaign is allowed and treated as a preview. It does not mark the campaign operation cleared.

**Rules for every daily run:** Normal difficulty, Remix on, a fixed standard-issue loadout (stock primary, pistol, base grenades and medkits, no attachments or skill-tree bonuses). The Armory, cash, XP and campaign progress are untouched by a daily run, in and out. The daily run uses its own checkpoint slot and never overwrites a campaign checkpoint.

**Twists.** One per day, each explained in one line on the briefing card:

| Twist | One-line rule |
|---|---|
| Blackout | Facility lights fail for 5 seconds every 30 seconds. |
| Scarce ammo | Half the reserve ammo and fewer pickups. |
| Runner swarm | Many workers become runners. |
| Glass shell | You and the roaches both take double damage. |
| Thick fog | Your vision radius shrinks by a third. |
| Heavy shells | More brutes and sentinels. |

**Attempts.** The first finished attempt of the UTC day is the **ranked** attempt. Finished means extracted, or died or quit after combat started. Later attempts are practice and show their time without submitting. Abandoning before the first combat doesn't use the attempt.

**Leaderboard.** Top 50 by clear time, plus the player's own rank if outside the 50. Shows call sign, avatar and time. Offline guests see "Connect to see today's board." Deaths and quits are not ranked.

**Server.**
- Table `daily_results(user_id, day date, operation text, twist text, elapsed_ms int, kills int, submitted_at)`, primary key `(user_id, day)`, RLS with no direct writes.
- RPC `submit_daily_result(day, operation, twist, elapsed_ms, kills)`:
  - rejects if the day is not today or yesterday (UTC);
  - rejects if the operation or twist doesn't match the server's own seed for that day (the same seed function in SQL);
  - rejects if `elapsed_ms` is below the per-operation floor;
  - inserts once (`on conflict do nothing`).
- RPC `daily_leaderboard(day)` returns the top 50 joined to `player_profiles` (call sign, display name and avatar only), plus the caller's own row and rank.
- Per-operation minimum times live in a small SQL table so AJ can tune them.

**Remix in the campaign.** After an operation is cleared, its card in the operation picker gets a Remix toggle (default off). Records are already kept separately (`operationRecordKey` adds `:remix`). This only removes the hard-coded `remix:false` in `game-menu.js` and gates the toggle on that operation being cleared.

## Constraints

- Plain ES modules, no bundler, three.js vendored. Bump the cache-bust string in `bootstrap.js`.
- AJ's local folder has uncommitted work ahead of GitHub. Build on it and don't reset anything.
- Tests slice functions out of `main.js` into node:vm, so guard new globals with `typeof X!=='undefined'`.
- FX and twists must respect `reducedEffects`. In that mode, Blackout dims the lights instead of flickering them.
- Snapshot validation and restore (`snapshot-validation.js`, `progression.restoreState`) must accept daily runs and reject a daily checkpoint loaded as campaign, and the reverse.

## Left to the builder

- Exact seed hash and twist tuning numbers (fog radius, spawn ratios, flicker timing).
- Leaderboard visual layout, within the existing menu style.
- The per-operation minimum times. Start at 40% of AJ's own best clear times and mark them for tuning.
- (My call) A guest who keeps this phone's progress in a link conflict does not carry its daily results over.
- (My call) The anonymous-user cleanup runs as a Supabase scheduled function (`pg_cron`).

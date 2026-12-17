# Nulldelve: Google Play launch checklist

Prepared December 8, 2026. This is the order of work from today to a public
Google Play release. Every unticked item needs the owner (AJ) personally:
an account, a device, a signature, or a decision. Details live in the existing
docs; this list links to them instead of repeating them.

| Doc | What it holds |
| --- | --- |
| `ANDROID_RELEASE.md` | Build and signing commands, current candidate status |
| `PLAY_STORE_LISTING.md` | Listing text, release notes, reviewer access steps, artwork list |
| `PLAY_CONSOLE_ANSWERS.md` | Data safety, content rating, target audience and other declarations |
| `PLAY_CLOSED_TEST_PLAN.md` | Device matrix, test sessions, 14-day schedule, exit criteria |
| `CLOUD_ACCOUNT_SETUP.md` | Supabase and Google sign-in setup |

Already done (by earlier work): signed 0.1.4 AAB/APK, Play icon and feature
graphic, listing text, privacy and deletion pages, deletion function, data
safety worksheet, closed test plan.

## 0. Guest mode and Daily Breach backend (owner, Supabase)

Do these before any build that includes guest play. Order matters for step 3.

- [ ] In Supabase Auth settings, enable **Anonymous sign-ins**. If this is off,
      Play now silently falls back to an offline guest and no account is created.
- [ ] Enable **Manual linking** (identity linking) so a guest can link Google and
      keep the same account.
- [ ] **Do NOT enable CAPTCHA protection** for sign-ups in Supabase, and do NOT
      set `captchaSiteKey` in the Android build's `backend-config.json`, at launch.
      The Android WebView's native request policy blocks every non-Supabase
      subresource, so Turnstile (`challenges.cloudflare.com`) cannot load there:
      with CAPTCHA on, every Play now becomes an offline guest that never gets a
      cloud account. Rely on Supabase's per-IP rate limit for anonymous sign-ups
      (Authentication, Rate Limits) at launch. Turn CAPTCHA on only after
      `challenges.cloudflare.com` is allowlisted in the WebView policy (Android
      sources) and a real device shows Play now creating an anonymous user with
      the challenge on.
- [ ] Enable the **pg_cron** extension (Database, Extensions) **first**.
- [ ] Then apply `supabase/migrations/202612140001_daily_results.sql`. It only
      schedules the guest cleanup job if pg_cron is already enabled; otherwise it
      prints a NOTICE and skips it.
- [ ] Run `select * from cron.job;` and confirm `nulldelve-guest-cleanup` is
      listed. It runs `public.delete_idle_guests()`, which deletes anonymous
      accounts not used for 60 days, with their saves, profile and daily results.
      "Used" is the latest sign-in, session refresh, cloud save or daily result,
      so a guest who plays daily is never deleted. If missing, enable pg_cron and re-run
      the scheduling statement from the migration.
- [ ] Verify with a real build: tap **Play now** and confirm a new anonymous user
      appears under Authentication, Users in the Supabase dashboard.
- [ ] Verify account deletion works for a guest (existing delete-account
      function), and that linking Google keeps the same user ID.
- [ ] Tune `daily_min_times` (placeholder 60000 ms per operation, marked
      `-- TUNE:`) from real best clear times. Start at 40% of the best time you
      see per operation, so impossible times are rejected but honest ones pass.
- [ ] Re-read the updated `privacy.html` and `PLAY_CONSOLE_ANSWERS.md` (User IDs,
      leaderboard sharing) before publishing, and publish the pages (step 1).

## 1. Publish the policy pages (about 10 minutes)

The live site still serves the November 24 privacy page, which describes an
older sync flow ("you're asked which version to keep", "cash"). Play reviewers
read the live URL.

- [ ] Review the updated `privacy.html` (December 14 version) and
      `account-deletion.html`: guest accounts and Google linking, the Daily
      Breach leaderboard and results, automatic deletion of guests not used for
      60 days, plus the earlier data list, children section, "what is deleted /
      what is kept" list and 30-day email deletion promise.
- [ ] Commit and push them to `main`.
- [ ] Open both URLs on your phone and check the date, links and the
      Continue with Google button on the deletion page.

## 2. Developer account (one-time)

- [ ] Finish Play Console registration ($25), identity verification and contact
      phone/email verification. Note the account type: a **personal** account
      created after November 13, 2023 must run the 12-tester, 14-day closed test
      before production.
- [ ] Verify an Android device in the Play Console mobile app if Console asks.
- [ ] Decide which email is shown publicly on the store listing (your Gmail or a
      dedicated support address). If you change it, update the two HTML pages too.

## 3. Build the upload candidate

Wait until the current rendering/effects/audio work is merged, then:

- [ ] Bump `versionCode` to 6 and `versionName` to 0.1.5 in
      `android/app/build.gradle`, and the cache string in `src/bootstrap.js` as usual.
- [ ] Run `node --test tests/*.test.cjs`.
- [ ] Run `bash tools/build-android.sh release` and keep the `.aab` from `dist/android/`.
- [ ] Back up `android/signing/upload.jks` and its password somewhere off this
      laptop. Losing it means a key reset request to Google.
- [ ] Re-check the content rating facts in `PLAY_CONSOLE_ANSWERS.md` against the
      new combat effects (any blood or remains changes the answers).

## 4. Create the app in Play Console

- [ ] Create app: name **Nulldelve**, Game, Free, default language English (US).
- [ ] Accept Play App Signing (Google holds the app key; your `upload.jks` is the
      upload key).
- [ ] Store listing: paste short and full description from
      `PLAY_STORE_LISTING.md`; upload `docs/play-store/icon-512.png` and
      `feature-1024x500.png`.
- [ ] **Screenshots:** capture at least 4 phone screenshots from the installed
      Play build (Play needs at least 2; landscape and portrait gameplay, armory,
      skill tree, a puzzle). Optional: 7" and 10" tablet screenshots if you test
      on a tablet.
- [ ] Enter every App content declaration from `PLAY_CONSOLE_ANSWERS.md`.
- [ ] Create a **dedicated reviewer Google account** (not your personal one), sign
      in to the game once with it, create its operator, and enter its email and
      password in App access with the steps from `PLAY_STORE_LISTING.md`.
      (Reviewers can also tap Play now as a guest; mention it in App access.)

## 5. Internal testing (you, 1 to 3 days)

- [ ] Upload the AAB to the **Internal testing** track and add yourself.
- [ ] Install from the Play opt-in link on your Samsung (not the sideloaded APK).
- [ ] Must-pass device checks before inviting anyone (full list in
      `PLAY_CLOSED_TEST_PLAN.md`):
  - [ ] Google sign-in returns to the app, cold and warm; cancel and retry work.
  - [ ] The Android native auth callback forwards `error` and `error_code` (not
        only `code`) to the game. Check both: link a guest to a Google account
        that already has a Nulldelve account (expect the "Sign in to compare"
        conflict screen), and cancel the Google screen during Link Google (expect
        "Link cancelled. You're still playing as a guest."). If either shows "This
        sign-in link expired", the callback is dropping the error parameters.
  - [ ] First-run username, display name and avatar; play Breach to a checkpoint.
  - [ ] Force-stop, reopen, Continue: progress and coins intact.
  - [ ] Both orientations, move while firing, every action button, Android Back.
  - [ ] Airplane mode mid-mission, then reconnect: checkpoint uploads.
  - [ ] **Real account deletion** with a throwaway Google account, in app and on
        the web page. This is the last unverified backend path.
  - [ ] 30-minute late-operation run: note crashes, heat, frame drops.
- [ ] Read the **pre-launch report** in Console and fix crashes or accessibility
      blockers it finds.

## 6. Closed test: 12+ testers for 14 days

- [ ] Recruit **15 to 20** real testers so dropouts do not reset you below 12.
      Friends, family, coworkers, a game-dev Discord or Reddit tester-swap
      community. Each needs a Google account (Gmail) and an Android phone.
      Do not buy fake tester services; Google can reject low engagement.
- [ ] Create a Google Group (or email list) for testers and add it to the
      **Closed testing** track. Promote the internal build to that track.
- [ ] Send testers the opt-in link plus a short note: install from Play, sign in
      with Google, play a few times a week, stay opted in for 14 days, report
      problems with the template in `PLAY_CLOSED_TEST_PLAN.md`.
- [ ] Day 1: confirm in Console that at least 12 testers are opted in. Write
      down the date; any tester who opts out and back in restarts their 14 days.
- [ ] Follow the day-by-day focus in `PLAY_CLOSED_TEST_PLAN.md`. Ship at least
      one fix update during the test and keep notes of what changed; the
      production application asks for it.
- [ ] Day 15 or later: Console Dashboard → **Apply for production**. Draft
      answers are at the end of `PLAY_CONSOLE_ANSWERS.md`. Review is usually
      about 7 days.

## 7. Production release

- [ ] After access is granted: create a Production release with the closed-test
      build (or a newer one), write release notes, choose countries.
- [ ] Use a **staged rollout** (for example 20%), watch Android vitals and
      reviews for a few days, then go to 100%.
- [ ] Update `android.html` on the website to point to the Play listing.

## Open items you may want decided first

- Public support email (step 2).
- Whether to keep the Google-profile-picture link out of Data safety (see the
  Photos note in `PLAY_CONSOLE_ANSWERS.md`).
- The 30-day promise for emailed deletion requests in the policy pages: change
  it if you want a different window.

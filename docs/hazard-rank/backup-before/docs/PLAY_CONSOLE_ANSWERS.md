# Nulldelve: draft Play Console answers

Prepared December 8, 2026 from the source in this folder (Android manifest,
`src/cloud-account.js`, `supabase/`, `src/arsenal.js`, `src/roach.js`). These are
drafts for the owner to enter, not submitted declarations. Play Console wording
changes over time: read each question as it appears and answer for the exact
build you upload. Store listing text lives in `PLAY_STORE_LISTING.md`; the
reviewer-access steps live there too.

Re-check every answer if the build gains ads, analytics, crash reporting, chat,
leaderboards, purchases, or a new SDK.

## Data safety

### Overview questions

| Question | Answer | Why |
| --- | --- | --- |
| Does your app collect or share any of the required user data types? | **Yes** | Account ID (anonymous or Google), optional email, chosen names, game progress and Daily Breach results go to Supabase. |
| Is all of the user data collected by your app encrypted in transit? | **Yes** | Supabase REST/Auth over HTTPS only; manifest sets `usesCleartextTraffic="false"`. |
| Which account creation methods does your app support? | **OAuth** (Sign in with Google) | Play now creates an anonymous guest account with no credentials; Google can be linked later. Tick OAuth only; do not tick username/password. Re-check the console wording for anonymous accounts. |
| Delete account URL | `https://ajavadinezhad.github.io/nulldelve/account-deletion.html` | Must be live first (see launch checklist). |
| Do you provide a way for users to request that some or all of their data is deleted, without requiring them to delete their account? | **No** | Only full account deletion is offered (guests included, plus automatic deletion after 60 days of guest inactivity). Switch to Yes only if you will honour partial deletion by email. |

### Data types

Mark everything below as **Collected**, **not Shared** (but see the leaderboard note under Sharing), **not processed
ephemerally**, and **Required** (users cannot turn it off, because every player has an
account, guest or Google, and cloud saving is automatic).

| Category → type | Purposes to tick | Source in the app |
| --- | --- | --- |
| Personal info → **Email address** | Account management | Only when the player links Google; guests have none |
| Personal info → **User IDs** | Account management, App functionality | Supabase account UUID (every install gets an anonymous one on Play now); Google account identifier when linked; unique username (call sign). Leaderboard shows username, display name and avatar to other players; the UUID is not exposed |
| Personal info → **Name** | Account management, App functionality | Chosen or automatic display name (OPERATOR-NNNNNN); shown on the Daily Breach leaderboard; Supabase also stores the Google profile name in the sign-in record |
| App activity → **Other actions** | App functionality | Cloud save: campaign progress, checkpoint, coins, equipment, skills, reward claims; Daily Breach results (day, operation, twist, clear time, kill count) |

Leave every other type unticked. Reasons for the ones that might look relevant:

- **Location:** none. Supabase logs IP addresses for security, but nothing derives
  a location from them. Google's definition only counts IP-derived location.
- **Photos:** none uploaded. Avatars are 8 built-in presets. Supabase keeps a
  *link* to the Google profile picture in the sign-in record (Google sign-in always
  sends it). The game never fetches or shows it, so this draft does not declare
  Photos. This is a judgment call. The privacy policy now mentions the link,
  so the disclosure is covered either way.
- **Financial info / purchase history:** coins are virtual and cannot be bought.
- **Device or other IDs:** no advertising ID, Android ID or device fingerprint.
  The manifest requests only `INTERNET`.
- **App info and performance:** no crash reporter or analytics SDK. Android
  vitals is Google's own data and is not declared.
- **Messages, contacts, calendar, health, audio, files:** none.

### Sharing

**Leaderboard exception:** the Daily Breach leaderboard shows other signed-in players the call sign, display name, avatar and clear time. If Play's form treats that as sharing, declare Personal info → Name and User IDs (username) as **Shared** with other users for App functionality. Otherwise, no data is shared: Supabase and Google act as service providers processing
data on the developer's behalf, which Play's definitions exclude from "sharing".
There is no advertising, analytics, or sale of data.

### Security practices (shown on the listing)

- Data is encrypted in transit: **Yes**
- You can request that data be deleted: **Yes** (in app and at the web URL)
- Committed to Play Families Policy: not applicable (not a Families app)
- Independent security review: **No**

## Content rating (IARC questionnaire)

Category: **Game**. Contact email: the support address.

Answer from what the build actually shows. Facts from the source:

- Top-down camera; the player is a human operator fighting giant mutated
  cockroach-like creatures (workers, runners, brutes, chargers, spitters,
  leapers, screechers, a matriarch boss). There are no human enemies and no
  attacks on humans.
- Weapons are modern-style firearms (pistols, SMGs, rifles, shotguns, DMR, LMG,
  riot slug launcher), melee, frag and incendiary grenades, and explosive barrels.
- At the time of writing a killed creature simply disappears; there is no blood,
  gore, dismemberment or remains. **Re-check this before rating**: another piece
  of work is changing combat effects. If it adds splatter, ichor or remains, answer
  the blood/gore questions accordingly.
- Themes: abandoned facility, quarantine, a hospital annex with "patients became
  cargo" story text, darkness and swarms. No jump-scare footage of humans being
  harmed was found.

| Topic | Draft answer |
| --- | --- |
| Violence | **Yes.** Violence against fantasy/non-human creatures (mutated insects), not against humans or realistic animals. Realistic-looking weapons used against those creatures. No blood or gore (re-check). Player can be attacked and fail. |
| Fear / horror | **Yes, mild.** Dark facility, swarming creatures, hospital/quarantine story text. No graphic horror imagery. |
| Sexuality / nudity | No |
| Language / crude humour | No |
| Controlled substances (drugs, alcohol, tobacco) | No. Medkits are generic healing items, not drugs. |
| Gambling / simulated gambling | No. No random paid rewards; coins are earned in play and cannot be bought. |
| Users can interact or communicate | **No chat or free text.** The Daily Breach leaderboard shows other signed-in players a call sign, display name, preset avatar and clear time (no user IDs). Progress and saves stay private (row-level security). Answer the IARC "users can interact" question with this in mind. |
| Shares user location | No |
| Digital purchases | No |
| Unrestricted internet / web browsing | No. The WebView blocks remote pages; the "Report an issue" and email links open outside the app. |
| Collects personal info (if asked) | Yes: optional email (Google link), account ID and chosen or automatic names, as in Data safety. |

Expected outcome: IARC sets the rating, so do not type an age anywhere. With
these answers it will most likely land around PEGI 7–12 / ESRB E10+–Teen /
USK 12. Read the certificate you receive and make sure the target audience
below does not go younger than it.

## Target audience and content

- **Target age groups: 13–15, 16–17, 18 and over.** Do not tick any group under
  13: that would put the game under the Families policy (teacher-approved/
  Designed for Families requirements, stricter data rules) and the privacy policy
  says the game is not directed at children under 13.
- Could the store listing unintentionally appeal to children? **No.** Dark
  shooter theme; no cartoon characters or child-oriented art.

## Other App content declarations

| Declaration | Answer |
| --- | --- |
| Privacy policy | `https://ajavadinezhad.github.io/nulldelve/privacy.html` |
| App access | **All or some functionality is restricted.** Provide a dedicated reviewer Google account and the steps in `PLAY_STORE_LISTING.md` → "App access". |
| Ads | **No, my app does not contain ads.** |
| Advertising ID | **No.** No `AD_ID` permission and no ads or analytics SDK. Confirm the merged manifest of the final AAB still has no `com.google.android.gms.permission.AD_ID`. |
| Government app | No |
| Financial features | My app doesn't provide any financial features |
| Health apps | My app does not have any health features |
| News app | No |
| Data safety | As above |

## Store settings

- App or game: **Game**; category: **Action**.
- Tags (pick up to 5 offered by Console): Shooter, Action, Sci-fi, Single player,
  Puzzle (use whichever of these exist in the tag list).
- Price: **Free.** A free app cannot later become paid.
- Contact email: shown publicly on the store listing. Consider a dedicated
  address instead of your personal Gmail before publishing.
- Website: `https://ajavadinezhad.github.io/nulldelve/`

## Production access application (after the 14-day closed test)

Play asks three groups of questions. Fill the brackets with real figures from
the test; never invent engagement.

1. **About your closed test**
   - How easy was it to recruit testers? *[e.g. "Recruited [N] testers from
     friends, family and [community]. [N] stayed opted in for 14+ days."]*
   - How engaged were testers? *[Which operations testers reached, number of
     feedback reports, devices covered; how this differs from expected
     production use (e.g. testers were asked to try later operations sooner).]*
   - Feedback summary: *[Top themes: controls, difficulty, sign-in, performance.]*
2. **About your game**
   - Intended audience: players 13+ who like top-down tactical shooters and
     light physical puzzles.
   - Value: a free, ad-free campaign of 8 operations with exploration, puzzles,
     an armory and skill tree, with cloud saves.
   - Expected installs in the first year: pick an honest range (e.g. 0–10K).
3. **About production readiness**
   - Changes made from tester feedback: *[list fixes and the version codes that
     shipped them during the test.]*
   - How you decided it is ready: *[No open crash/progression blockers in the
     closed-test plan's exit criteria; device matrix covered; pre-launch report
     clean.]*

Sources checked December 8, 2026:
- [Data safety form](https://support.google.com/googleplay/android-developer/answer/10787469)
- [Account deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111)
- [Testing requirements for new personal accounts](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Content ratings](https://support.google.com/googleplay/android-developer/answer/9898843)

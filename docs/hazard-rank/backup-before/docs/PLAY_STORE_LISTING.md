# Nulldelve — 0.1.4 (5) store submission package

Prepared November 25, 2026. Not submitted. Release artifact signatures, lint and
runtime/source matching passed. Installed-phone sign-in and gameplay testing,
reviewer credentials, current device screenshots and owner declarations remain gates.

December 8, 2026: question-by-question Console answers are in
`PLAY_CONSOLE_ANSWERS.md` and the owner's step-by-step launch order is in
`LAUNCH_CHECKLIST.md`. The worksheet below is kept as background.

## Identity and listing

- App: Nulldelve
- Developer: ajavadinezhad
- Application ID: com.ajavadinezhad.nulldelve
- Language: English (United States)
- Category: Game / Action
- Price: free preview; no ads and no in-app purchases in this release
- Bundle: dist/android/nulldelve-0.1.4-play.aab
- Version code: 5; target API: 36; minimum Android: 8.0/API26
- Support: ahmadjavadi17@gmail.com
- Website: https://ajavadinezhad.github.io/nulldelve/
- Privacy: https://ajavadinezhad.github.io/nulldelve/privacy.html
- Deletion: https://ajavadinezhad.github.io/nulldelve/account-deletion.html

## Short description

Explore dark facilities, solve puzzles, and survive mutated swarms.

## Full description

Every door leads into the unknown.

Nulldelve is a top-down tactical shooter about exploring abandoned facilities,
restoring broken systems, and surviving mutated insect swarms. Discover rooms as
you enter them, inspect physical systems, and find a way forward.

Choose rifles, sidearms, shotguns and specialist weapons. Earn coins, choose your
loadout at the armory, and develop connected skill branches. Use cover, watch your
ammunition, and decide when to spend your supplies.

Progress through industrial sectors, research areas, a hospital, a freight complex
and a communications annex. Restore power, recover keys and artifacts, move crates
onto switches, and trace connections across several rooms to open the next route.

- Explore with fog of war and a map of discovered rooms.
- Face different mutations and larger encounters as operations progress.
- Move and turn with a touch stick; fire with a separate control.
- Find secrets and occasional field supplies.
- Continue from automatic checkpoints.
- Sign in with Google, create your operator, and save progress to your account.

Google sign-in and an internet connection are required to enter the game. During
a session, temporary connection loss keeps checkpoint changes on the device until
cloud saving reconnects.

This is an early playable preview. Bugs and balance issues may remain. Feedback
helps improve future updates.

## Release notes

Google sign-in with operator profiles and automatic cloud progress.
Heavier later encounters, rare grenade drops and modest supplies across missions.
Coin currency, connected skills, and separate phone movement and fire controls.

## App access — English reviewer instructions draft

All gameplay requires sign-in. Mark restricted access in Play Console.

1. Launch Nulldelve and select Continue with Google.
2. Sign-in opens in the system browser. Complete Google sign-in and return to Nulldelve.
3. For a new game account, choose a unique username, a display name and one preset
   avatar; select Enter Nulldelve. The username is3–20letters/digits/underscores,
   beginning with a letter. The display name is1–24characters.
4. Select New operation and Breach. Tutorial prompts explain controls. The armory
   and Settings are available from the main menu; pause offers return navigation.
5. Settings → Account → Delete account removes the game account and cloud data.
   It does not delete the Google account. The web deletion URL is also available.

OWNER ACTION REQUIRED: provision a dedicated reusable reviewer account and its
access details privately in Play Console. Do not use the owner's personal Google
credentials or put passwords in this repository. Do not assume reviewers will
create an account or provide their own Google credentials. Test review access
without owner approval, SMS, expiring codes, or location restrictions before submit.
No hidden reviewer bypass or universal credentials are implemented.

## Data safety — implementation worksheet, pending Console review

The current account-enabled build must not be declared as collecting no data.

| Data | Destination and purpose | Collection |
| --- | --- | --- |
| Email address | Supabase Auth; account management | Required to sign in |
| Account ID and username | Supabase Auth/database; account management | Required |
| Chosen display name | Supabase player profile; account management/app functionality | Required |
| Preset avatar identifier | Supabase player profile; operator appearance | Required; no uploaded photo |
| Gameplay progress, checkpoint, coin balance, equipment, skills and reward claims | Supabase private cloud save; app functionality | Automatic while signed in |
| Provider security logs, including IP addresses | Supabase/Google service operation and security | Confirm provider handling/retention for final declarations |

Use the current Console data-type definitions: Personal info / Email address,
User IDs and Name; gameplay falls under App activity / Other actions. Review
whether additional current form categories apply to provider logs before submit.
Do not report virtual coin spending as real financial purchase history. This build
contains no paid coins, advertising, chat, public profile browsing, location APIs,
contacts access, uploaded media or gameplay analytics SDK.

Data is sent over HTTPS. The app authenticates requests, and database policies
restrict player records to their owner. Review the service-provider exception
before declaring data as shared: the absence of advertising does not itself
answer the sharing question. Account creation is mandatory, so collected account
and automatic save data are not optional merely because a player could uninstall.
Local display/control settings and sign-in tokens are not included in cloud saves.

Deletion is available inside the app and at the web URL. The function's deployed
owner verification was inspected; missing/invalid tokens return401 and a foreign
origin403. Simulated authenticated handler tests and a rolled-back live database
cascade passed. A successful authenticated real HTTP deletion is still unverified.
Provider log/backup retention is described separately in the privacy policy.

## Content, audience and graphics

Complete IARC for the actual firearms, insect deaths, explosions, incendiaries,
mutations and frightening hospital/facility themes. Do not invent an age rating.
The owner must confirm the intended age groups; do not select children by default.

Prepared artwork:
- docs/play-store/icon-512.png (512×512)
- docs/play-store/feature-1024x500.png (1024×500, illustrated key art)

Still required: current installed0.1.4screenshots showing real gameplay and menus,
including both phone orientations. Do not substitute old browser screenshots or
key art for evidence of the installed app. Inspect the final images before upload.
The latest privacy and deletion pages must be published and checked against this
exact release before submission; the local changes are not yet on GitHub Pages.

## Console sequence after owner registration

Registration/payment and identity verification were previously postponed. Do not
assume the developer account is complete. Once the owner finishes those tasks:
create the app, enroll in Play App Signing, upload the verified bundle to internal
testing, enter the listing and accurate declarations, add private reviewer access,
and review the pre-launch report. No tester invitations or publication are done
by preparing these files. Applicable personal-account closed testing follows later.

Official references checked November25,2026:
- https://support.google.com/googleplay/android-developer/answer/15748846
- https://support.google.com/googleplay/android-developer/answer/10787469
- https://support.google.com/googleplay/android-developer/answer/10144311
- https://support.google.com/googleplay/android-developer/answer/9866151

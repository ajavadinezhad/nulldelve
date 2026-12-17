# Android preview and Google Play builds

## Current candidate — November 25, 2026

Signed Nulldelve0.1.4/code5 (runtime r62) is available in
`dist/android/nulldelve-0.1.4-release.apk` and
`dist/android/nulldelve-0.1.4-play.aab`. Release lint and both signature checks
passed; all160public runtime files match source. API36target/minimum26.
The existing upload key was reused. No signing secrets are packaged.
The APK was installed successfully over the owner's existing Samsung app without
clearing data. Installation is not runtime sign-off; device checks are recorded
separately below and in `PLAY_CLOSED_TEST_PLAN.md`.

Google sign-in is mandatory. The game opens Supabase authorization in the system
browser, which redirects through Google and Supabase back to
`com.ajavadinezhad.nulldelve://auth/callback`. Supabase's exact allowlist entry was
saved and verified with owner approval. A singleTask activity handles warm and
cold callbacks. The strict native parser accepts only bounded one-use codes or a
sanitized denial at the fixed scheme/host/path, returning to the bundled HTTPS
entry. The game redeems the code using its originating stored PKCE verifier.
No token, client secret or arbitrary destination is accepted in the callback.
The website continues using its normal HTTPS callback. Custom schemes can have
competing handlers; PKCE protects an intercepted code from redemption elsewhere.

The app requests Internet access and bundles gameplay assets on the stable
`https://appassets.androidplatform.net` origin. It blocks arbitrary remote pages
and scripts. Google authentication pages run outside the WebView. Private display
settings and checkpoints remain available as a device cache; sign-in is required
at launch. Do not describe this candidate as a no-account/offline-first app.

Deletion verification: the deployed function checks the bearer with Auth.getUser
and deletes only that returned owner. The legacy gateway toggle was turned off
with owner approval to support asymmetric Google JWTs. Live invalid/missing token
requests returned401; a foreign origin returned403. An isolated function adapter
tested successful owner deletion, wrong IDs, invalid authentication, CORS and
server failure. A live SQL transaction created temporary Auth/profile/save rows,
verified ON DELETE CASCADE and unchanged other-user count, then rolled back.
This is simulated success plus live rejection/cascade verification, not a real
Google-session-to-HTTP-deletion sign-off.

All119test files pass with JDK17; no skipped native parser checks. Native callback
code rejects duplicate code parameters, token fragments, foreign schemes/hosts,
extra paths, oversize codes and script strings. The Android PKCE test covers app
restart and rejects redemption from a foreign web origin.

## Historical build notes

Initial signed outputs were built successfully and placed in `dist/android/`:
`nulldelve-0.1.0-release.apk` and `nulldelve-0.1.0-play.aab` (about 1.6 MB each).
Android release lint passed; APK and bundle signatures were verified, and packaged
runtime files were compared with the source. No private signing files, assistant
files or native libraries are in either package. Physical-device runtime testing
and a Play Console upload have not been performed.

The Android application bundles the existing game for offline use. It uses an
HTTPS asset origin, local checkpoints, hardware-accelerated WebGL, immersive
display, the game's touch controls, Android Back handling, and system document
pickers for JSON backup import/export. Browser saves and Android saves are
separate: transfer through the game's backup export/import when needed.

## Identity and requirements

- App name: Nulldelve
- Application ID: `com.ajavadinezhad.nulldelve` (confirm before the first Play upload)
- Initial version: `0.1.0`, version code `1`
- Android 8.0/API 26 minimum, API 36 target and compile SDK
- OpenGL ES 3.0 and a current Android System WebView are required
- JDK 17; pinned Gradle 8.13 and Android Gradle Plugin 8.13.2
- Install Android SDK platform 36 and build-tools 35.0.0 after accepting Google's
  SDK terms. Set `ANDROID_HOME` or an ignored `android/local.properties` file.

The wrapper is Java-only and contains no bundled native libraries. It requests no
camera, microphone, location, storage or Internet permission. External HTTPS links
open in the user's browser; remote content does not load inside the game WebView.
No login, advertising, analytics or purchases are added.

## Build

From the repository root:

```bash
bash tools/build-android.sh debug
```

Installable debug APK: `android/app/build/outputs/apk/debug/app-debug.apk`.

For release builds, provide an upload keystore and these environment variables
without committing their values:

```bash
export NULLDELVE_KEYSTORE=/absolute/path/to/upload.jks
export NULLDELVE_KEY_ALIAS=upload
read -rsp 'Keystore password: ' NULLDELVE_STORE_PASSWORD; echo
export NULLDELVE_STORE_PASSWORD
export NULLDELVE_KEY_PASSWORD="$NULLDELVE_STORE_PASSWORD"
bash tools/build-android.sh release
```

Alternatively, an ignored `android/signing.properties` can hold those same four
settings. The initial local build uses that file and an upload key inside the
ignored `android/signing/` directory. Keep both private and back them up together.

Outputs:

- `android/app/build/outputs/apk/release/app-release.apk` — signed test installation
- `android/app/build/outputs/bundle/release/app-release.aab` — signed Play upload

Keep the upload keystore and its password backed up privately. They are excluded
from Git. Never publish signing files or put passwords into shell command text.
Increment `versionCode` for every subsequent Play upload. All builds copy only
runtime assets, never the full repository, assistant files or attachments.

## Before publication

Build success alone is not device validation or Play approval. Test on a physical
phone: both orientations, simultaneous move/aim, long waves, audio interruption,
Android Back, app switching, checkpoint continuation after force-stop/update,
backup export/import and airplane mode. Check tablets and navigation-bar insets.
Browser-driven testing has not completed every mission.

Use Play Console's internal testing track first. Complete the store listing,
content rating, target audience, app-access and Data safety declarations, and
publish an accurate privacy policy. This preview stores progress on the device;
it does not implement accounts or upload gameplay. External links are handled by
the browser. Verify declarations against the final shipped build and any future
SDKs. Google Play may impose account-specific testing and verification steps.

Official references:
- https://developer.android.com/develop/ui/views/layout/webapps/load-local-content
- https://developer.android.com/google/play/requirements/target-sdk
- https://google.play/business/guides/releasewithconfidence/

## Campaign completion preview (0.1.1 / code 2)

Google Play signup and publishing are on hold at the user's request. Focus is
on the playable preview and feedback before committing to store publication.

The seven operations now have concise exit debriefs. Completing every operation
unlocks the campaign finale; optional logs add lore without hiding the next
story lead. Real wave breaks display a regroup countdown. Runtime imports use
one cache revision (`completion-r30`). All 77 test files pass. The ending layout
was checked at desktop, 390×844 portrait and 844×390 landscape sizes using a
disposable design fixture, not a claimed completed playthrough.

Signed APK and AAB builds pass verification; all 113 packaged game files match
the source. Artifacts are in `dist/android/nulldelve-0.1.1-release.apk` and
`dist/android/nulldelve-0.1.1-play.aab`. The user confirmed the prior 0.1.0 APK
works on their Samsung phone. Version 0.1.1 still needs an on-device check.
Full manual playthroughs of every mission have not been completed; see
`HANDS_ON_PLAYTEST.md` for actual coverage.

## r31 preview (0.1.2 / code 3)

Includes the gap-review fixes and closer stable phone framing. Signed APK/AAB
verification passes; all113 packaged game assets match source. See
PREVIEW_GAPS_R31.md for implementation and test evidence. Output:
`dist/android/nulldelve-0.1.2-release.apk` and
`dist/android/nulldelve-0.1.2-play.aab`. This version is not yet verified on a
physical phone. Google Play publication remains on hold.

## Current release candidate — 0.1.3 / code 4 (r57)

Built current source into `dist/android/nulldelve-0.1.3-release.apk` and
`dist/android/nulldelve-0.1.3-play.aab`. Debug compilation/lint and signed release
builds pass; all150 packaged runtime files match the current source exactly.
The APK and bundle signatures are checked by the release script before copying.
All115 test files pass with the installed JDK used for native policy tests.

This candidate has the current first-time training, 48px phone action targets,
local privacy/deletion pages, native renderer-crash recovery, and explicit
exclusion of local state from Android backup/device transfer. The new optional
Supabase service is implemented but **not configured or deployed**: the packaged
backend configuration is intentionally blank. It requests Internet permission
for the optional service, while rejecting arbitrary remote WebView content.
Older paragraphs describing no permissions apply only to those historical builds.

When the owner connects a project, deploy/verify its private database rules,
revision-safe save function, authenticated account deletion and email-code
provider. Populate only its public URL/key, then rebuild and reverify this exact
candidate before distributing an account-enabled build. Configured cloud accounts
replace manual backup controls in Settings; unconfigured builds retain the local
recovery tools until the service is verified. No Play upload or account invitations
were sent. Physical Android runtime/thermal and full campaign completion remain
required; see `PLAY_CLOSED_TEST_PLAN.md` and `CLOUD_ACCOUNT_SETUP.md`.

Store artwork is under `docs/play-store/`. Capture the final installed Android
build's screenshots on actual devices before completing its listing; no new
native-device screenshots were produced by the browser layout checks.

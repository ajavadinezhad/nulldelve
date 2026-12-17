# Google sign-in, operator identity and automatic progress sync

The client is prepared but **not activated**. Backend deployment status appears
below. The public backend configuration must remain blank until the chosen
email flow and activation checks are verified. Automated tests send no emails.

## Deployment owned by the account owner

1. Create/select the intended Supabase project. Apply
   `supabase/migrations/202611240001_cloud_progress.sql` through the project's
   migration workflow. The table has one row per authenticated user, private RLS
   reads, no direct client writes, and an atomic revision compare-and-swap RPC.
2. Deploy the `delete-account` Edge Function in `supabase/functions/delete-account`.
   Its `verify_jwt = false` gateway setting does **not** mean anonymous deletion:
   the function validates the supplied token with Auth `getUser` before creating
   the admin client, and deletes only that verified user's ID. A submitted body
   user ID is never read. The cloud save cascades from `auth.users` deletion.
3. Ensure the Edge environment supplies `SUPABASE_URL`, `SUPABASE_ANON_KEY` and
   `SUPABASE_SERVICE_ROLE_KEY`. The service-role key stays exclusively on the
   server. Never put it in frontend configuration, an APK, repository files,
   screenshots or support messages. Default allowed browser origins are
   `https://ajavadinezhad.github.io` and
   `https://appassets.androidplatform.net`; any additional testing origins must be
   deliberately added through the server's `ALLOWED_ORIGINS` setting.
4. Enable email sign-in. Configure production email delivery/SMTP for the project.
   The game now supports the default email sign-in links using PKCE. Links must
   open in the same browser that requested them; the verifier stays on that
   device. Allow only the exact deployed game and deletion-page callback URLs.
   Custom numeric-code templates are no longer required. Configure appropriate rate limits and expiry. Verify a
   real sign-up and an existing-account sign-in before enabling the feature.
5. Populate only the **public** Supabase HTTPS project URL and publishable/anon key
   in the public backend configuration. The client rejects arbitrary domains,
   non-HTTPS URLs, service-role JWTs and secret keys. It does not follow redirects.
   Leave the configuration blank until setup and delivery have been verified.

## Save behavior

Email and passwordless credentials belong to Supabase Auth. The private database
row contains game backup JSON, a revision number and its update time; no password,
email code or auth tokens are put in the game save. Client session tokens live in
project-scoped local storage and are never returned by the account state API or
included in support/error text.

Signing in automatically resumes the account's cloud checkpoint. An account with
no cloud save uploads its current checkpoint automatically. There is no device /
cloud mode or storage-choice screen. Before adopting a different cloud revision,
the game durably protects the device checkpoint in a bounded per-account recovery
archive (up to three copies). If that protection cannot be written, synchronization
stops and leaves the device progress intact. The account panel exposes those
copies under a collapsed **Recover earlier progress** tool; restoring one requires
confirmation and resumes automatic syncing.

Checkpoint uploads use compare-and-swap revisions. If another device saves first,
the losing device protects its checkpoint and resumes the latest cloud progress.
Network failures preserve local play and retry when connected. A rejected refresh
token signs the account out safely. Signing out leaves local game progress.
Deleting an account removes Auth and its cloud row; device progress and protected
recovery copies are handled separately by the game's account flow.

Backups and responses are bounded to 8 MiB plus small response framing overhead.
The database independently enforces the JSON payload size and checks owner IDs.

## Required activation verification

Use disposable accounts and the final configured browser/native build:

- Receive a real OTP for a new and existing account; expired/incorrect codes fail.
- Save from device A, sign in on B, and verify automatic cloud restoration with
  a protected recovery copy of any displaced device checkpoint.
- Race A and B against the same revision: exactly one update succeeds and the
  other protects its checkpoint before adopting the accepted cloud row. Verify
  recovery confirmation restores the protected checkpoint and syncs it.
- With two accounts, attempt direct REST reads/updates of the other's row and RPC
  owner spoofing. They must not expose or change that account's data. The RPC has
  no caller-supplied owner argument, and direct client writes are revoked.
- Turn networking off, reach a checkpoint, and resume local play. Restore network
  and confirm sync recovers without losing the newer local checkpoint.
- Verify app updates retain the project-scoped account session and local progress.
- Delete the signed-in disposable account through the game. Check Auth user and
  cloud row removal, failure handling, and that a submitted different account ID
  cannot change the deletion target. Verify a deleted user's old JWT cannot
  recreate a save; the RPC checks that its Auth user still exists.

The Node tests use injected HTTP, storage and Edge Auth/admin doubles, and inspect
schema security constraints. They do **not** prove real SMTP delivery, a deployed
RLS policy, Android networking or live account deletion. Those checks remain
required before activation. The game's privacy policy, Data safety answers and
store screenshots must describe the activated build, including cloud account
storage and its deletion route. Public support: ahmadjavadi17@gmail.com.

## Deployment status — 2026-11-24

Project `jgmqtibhrpqqqoxycakh` (Nulldelve) has the cloud-save migration
deployed. A live SQL permission check confirmed RLS enabled, no anonymous read
or RPC execution, authenticated SELECT and RPC execution, and no direct client
UPDATE permission. These checks do not replace the two-account tests above.

The `delete-account` Edge Function was deployed through the dashboard. Its
legacy JWT gateway verification remains enabled; configure the intended verified
user authentication mode and test it before activation. No account was deleted.

Custom SMTP is not configured. The dashboard requires it to edit the email
templates, so numeric OTP delivery and public signup remain unverified. The
game's public backend configuration is deliberately still blank. No cloud-enabled
build or public site update has been published.

The owner chose Supabase's built-in email temporarily. Custom SMTP remains off;
public signup is limited to project team addresses by the built-in sender. The
local browser build now supports default sign-in links with SHA-256 PKCE,
project-scoped temporary verifier storage, callback code removal, returned-email
matching and generation guards. Numeric-code entry is no longer shown.

For the owner-requested test, Site URL is temporarily `http://localhost:8058/`.
The isolated preview serves only the 150 allowlisted public runtime files from
`/tmp/nulldelve-link-test-public`, never the repository root. Public project URL
and publishable key are configured locally; the website and Android artifacts
have not been republished. Supabase accepted a link request for the authorized
owner email on 2026-11-24. Actual inbox receipt and callback/save verification
await the owner's click in the same Chrome browser. An accepted request does not
by itself prove delivery. Native app link routing is not yet implemented; do not
claim this browser flow works inside the APK. Replace the temporary Site URL with
the deployed game URL and configure exact callbacks before any public rollout.

## Primary implementation references

- [Supabase passwordless email](https://supabase.com/docs/guides/auth/auth-email-passwordless)
- [Email templates](https://supabase.com/docs/guides/auth/auth-email-templates)
- [Auth REST API](https://supabase.github.io/auth/)
- [Verified user lookup](https://supabase.com/docs/reference/javascript/auth-getuser)
- [Server-only account deletion](https://supabase.com/docs/reference/javascript/auth-admin-deleteuser)
- [User data and deletion behavior](https://supabase.com/docs/guides/auth/managing-user-data)

## Current direction: Google first-time setup

The owner replaced email-link entry with **Continue with Google**, followed by a
unique username (3–20 lowercase ASCII letters/digits/underscores), display name
(1–24 Unicode characters), and one of eight locally bundled operator avatars.
Identity is a separate owner-private table, not part of a checkpoint or imported
backup. Main/pause menus show an editable operator chip; gameplay uses a compact
avatar in the existing cash row so the phone HUD does not gain another panel.

Migration `202611240002_player_profiles.sql` was deployed successfully on
2026-11-24. Username uniqueness is enforced by PostgreSQL, profile writes use an
owner-bound RPC, and Auth deletion cascades to identity and saves. Remote profile
loading must succeed before the creation form appears, preventing a transient
read failure from replacing a returning player's identity.

Google is currently **disabled** in the Supabase dashboard: a Google OAuth Web
client ID and client secret have not been connected. Configure the Google client
with authorized redirect URI:
`https://jgmqtibhrpqqqoxycakh.supabase.co/auth/v1/callback`.
Keep the secret only in the Supabase provider settings, never frontend config.
Do not skip nonce checks or permit missing emails. Google sign-in does not need
the temporary SMTP sender. Email request testing was stopped at the owner's
request; inbox receipt was not verified. Google sign-in is not yet live-tested.

Browser OAuth uses SHA-256 PKCE and removes the one-use callback code from the
address bar. Native Android system-browser callback routing remains a separate
required integration before claiming APK account support. The public website
and signed Android artifacts have not been updated with this implementation.

### Welcome popup follow-up (r60)

First-visit entry now uses a centered welcome dialog with Continue with Google
and Maybe later, with no Back navigation. A device-local viewed marker prevents
refreshes from repeatedly opening the unsigned welcome. This marker never
represents authentication. Actual Supabase sessions remain stored separately;
returning signed-in operators load their private identity, while authenticated
accounts without an identity see the name/avatar setup dialog. Local checkpoint
presence does not substitute for account state.

The public Auth settings were checked again on 2026-11-24: `external.google` is
false. Thus the visible Google button reports setup is pending; no real Google
login or profile creation has yet been verified. Desktop and 393px phone popup
layouts were checked using an isolated UI fixture (no authenticated test user).
The new browser UI is being published; native account callbacks still need work.


### Mandatory Google gate (prepared locally, not published)

The owner explicitly changed sign-in from optional to mandatory. The local
implementation has no dismiss/Back path through the login popup, defers direct
mission and checkpoint launch until Google and identity verification pass, and
blocks resume/menu navigation while signed out. The old welcome-seen marker
never grants access. A restored Supabase session is checked against `/auth/v1/user`
for a Google provider, then the private player identity is fetched. Returning
verified accounts proceed automatically without another Google consent screen.
Only completed identities appear as the main menu's right-aligned avatar chip;
the duplicate unsigned header login button has been removed.

Do not publish this gate until Google sign-in has been connected and tested:
the current public provider remains disabled. The owner approved creating a
separate Google Cloud project named Nulldelve, without enabling paid services or
adding billing. Google's new-project form requires a billing account; submitting
with that field blank returns "Billing account is required". No project or OAuth
client has been created, and no billing account has been linked. The existing
projects (VPSs, Void and SSD-HPCAN) have not been modified. Owner input is needed
to select a billing path personally or authorize reusing a particular project.

### Google Cloud setup — 2026-11-25

After the owner explicitly selected My Billing Account 1, a separate Google Cloud
project was created successfully: project ID `nulldelve`, name Nulldelve, no
organization. The Google Auth Platform configuration is now present (the owner
completed the configuration while browser control was handed over). No paid
compute service was enabled and no existing project's credentials were changed.

A Web application OAuth client form named `Nulldelve Web` is prepared, not yet
submitted. Its JavaScript origin is `https://ajavadinezhad.github.io`; its only
Google redirect URI is
`https://jgmqtibhrpqqqoxycakh.supabase.co/auth/v1/callback`.
The owner must finish client creation and enter its secret directly into the
Supabase Google provider form; it must never be put in this repository or chat.

Supabase Site URL was changed from local testing to
`https://ajavadinezhad.github.io/nulldelve/`. Exact extra callbacks saved and
visibly verified: the hosted `account-deletion.html` page and
`http://localhost:8058/` for isolated local browser testing. No wildcard callback
was added. Google provider activation, real OAuth, profile creation, and refresh
persistence checks remain pending. The mandatory gate remains unpublished.

### Verified Google flow and production publication — 2026-11-25

The owner entered the OAuth client ID/secret directly in Supabase. Google was
then enabled and the dashboard visibly reported `Google ENABLED`. The client
secret was never read into source, chat, or frontend configuration.

Real Chrome checks against the isolated local browser build succeeded:
- mandatory welcome shows Continue with Google, with no Back or dismissal;
- Google redirects through the exact Supabase callback and PKCE returns to the
  originating browser; the callback code is removed from the URL;
- the post-sign-in username/display-name/avatar form appears;
- the owner completed identity `AJ`, username `ajavadinezhad`, preset `sentinel`;
- refresh restores the signed-in account and profile without another consent;
- the account panel reports Checkpoint saved to cloud;
- the profile chip is aligned opposite the title, including a 393px phone layout;
- an authenticated Breach deployment starts and the compact AJ avatar appears in
  the gameplay cash row. The test mission was paused without buying or shooting.
These are browser checks, not physical Android OAuth/callback sign-off.

Google branding now links to the hosted game and public privacy policy. After
explicit owner approval of public publication, the Google Auth Audience page
visibly reported **In production**. No logo, sensitive API scopes or wildcard
callbacks were added. The mandatory browser build is ready for publication;
Android system-browser callback routing and a live disposable-account deletion
check remain outstanding before claiming native/store account readiness.

### Android release preparation — November25,2026

The exact custom callback `com.ajavadinezhad.nulldelve://auth/callback` is now
allowed in Supabase with owner approval; the existing website callbacks remain.
The installed Android candidate uses the system browser and returns a PKCE code
to the bundled asset page. No wildcard or callback token transport was added.
The deployed delete-account function source was inspected and its Auth.getUser
owner check verified. With owner approval, legacy-secret gateway verification
was disabled; signed-in owner validation inside the function remains mandatory.
Unsigned/invalid-token requests reject401and foreign origins403. A rolled-back
live disposable-row transaction proved profile/save cascades without retaining
a test account. Simulated function tests cover successful deletion; a successful
real authenticated HTTP deletion remains unverified.

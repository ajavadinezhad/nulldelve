# Gap fixes (cache string `gapfix-r79`)

r79: the desktop main menu clipped Settings when the Daily tile was unlocked; the logo now scales down and the button column scrolls as a last resort.

Fixes for the ranked gap audit (`NullDelve-gap-audit.md` in the project files). Nothing is committed or pushed.
A copy of `src/`, `styles/`, `tests/`, `tools/`, `docs/`, `index.html` and `puzzle-lab.html` from before this work is in `/tmp/nulldelve-gapfix-backup/`.

Tests: `node --test tests/*.test.cjs` → 1065 pass, 0 fail, 2 skipped (the Android callback test now skips when no JDK `javac` is installed).

## What changed, by audit item

1. **Dodging matters** — `src/enemy-projectiles.js`, `src/dodge-roll.js`, `src/enemy-ai.js`
   - Spitters fire a fan of 3 visible acid globs (blocked by walls). Screechers send an expanding ring. Runners do a short telegraphed lunge.
   - From operation 3, room fights send small packs out of vents behind the player ("VENT · BEHIND YOU"), at most 2 to 4 per room.
   - Base dodge roll for everyone: right-click or X (remappable), Dodge button on phones. About 2.6 tiles, 0.9 s cooldown, brief invulnerability.
2. **Boss fights** — `src/boss-fight.js`
   - Campaign bosses (not Daily) get a name per operation, 6× health, a 2.2 s entrance with a sting, and a top-of-screen HP bar.
   - Phase 1: the boss's signature move, or a 5-glob acid fan. Phase 2 (below half): 4 adds, +20% speed, telegraphed radial volleys.
   - Ammo caches drop at the entrance and at phase 2. The weak-spot crit zone is much smaller on bosses. The boss enters after the first burst instead of inside it.
   - Escape goals are gone from boss rooms (Transit is now hold, Evacuation and Cold Chain are plain); Loading Yard is the escape room.
3. **Replay and meta** — `src/economy.js`, `src/daily-streak.js`, `src/operation-records.js`, `src/mission-salvage.js`
   - Replaying a cleared operation pays full XP and 45% of first-kill coins per kill, only inside a fresh replay attempt and once per enemy per attempt (checkpoint reloads cannot farm it).
   - Best stars are saved per operation and difficulty; the mission deck shows a ★ total out of 33.
   - Daily Breach banks +60 coins and +40 XP into the real profile (paid on the next normal session) and a 7-day streak chest (+150 coins, +120 XP).
   - After the campaign finale, a Threat 1–5 selector on the deck: +30% health, +8% speed, +10% bite per level, with a one-time coin and XP reward per operation per level.
   - Past rank 10, XP keeps counting as "+N" levels that pay 75 coins each.
4. **Phone performance** — `src/main.js`, `src/world-render.js`, `src/roach.js`, `src/device-presentation.js`
   - `solid()` no longer allocates per call; fog only recomputes when the player moves a quarter tile, a door or crate changes, or every 0.5 s.
   - World floor and wall batches are split into 32-column chunks so off-screen parts are culled.
   - Phones: no MSAA, pixel ratio 1.5 on Balanced, a smaller shadow area, only walls and characters cast shadows, lighter roach models, and a 60 fps cap. A Frame rate setting (Auto, 30, 60, Unlimited).
5. **Phone controls** — `src/touch-controls.js`, `styles/touch-controls.css`
   - Dodge, Grenade (tap throws at medium range) and Medkit sit by the right thumb, with item counts. The field ability sits beside them.
   - Wider phone view (about 15 tiles across instead of 11). Optional auto-aim (on by default) fires at the nearest visible roach when the aim stick is free. Faster aim turning.
   - Fixed: the room goal banner stretched down the whole portrait screen (a top and a bottom offset from two layouts). Fixed doubled Help and Pause icons.
6. **Room pacing** — `src/room-objectives.js`, `src/progression.js`, `src/level-pack.js`
   - Completing a goal sends every remaining special (and any boss) plus a short tail as a "last surge" instead of deleting them.
   - Escape is now "reach the exit, then hold it for 8 s".
   - Canteen, Dormitory and Office rooms are about 2× bigger, and each ends on its biggest fight (Office rooftop: 80 base).
7. **Readability and feel** — `src/roach-death.js`, `src/roach.js`, `src/combat-feel.js`, `src/audio.js`
   - Dead roaches turn dark and slightly smaller, leave a splat, and clear after about 2.5 s.
   - A coloured ring under every live roach, by type. The red screen edge pulses below 30% health.
   - Death: about 1 s of grey slow motion and a sting before the card. The card says "Killed by … · room · cleared/total".
   - Win sting, boss stings, UI click sounds. Screen shake is its own slider; "Reduce flashes" no longer removes corpses or shake.
   - The footer shows the real build (r78).
8. **Builds** — `src/run-perks.js`
   - 6 new perks (18 total), 3 of them rare behaviour perks: Ricochet rounds, Arc rounds, Blast slugs. Also Slipstream, Plated and Big game.
   - Every third room clear is a gold chest with a guaranteed rare card.
   - Perks carry into the next operation until you die or leave (session storage).
9. **Levels** — `src/room-furnishings.js`: mid-room cover in Reactor, Containment, Transit and Evacuation (checked by the furnishing tests).
10. **Launch** — `src/error-log.js`: a local error log (last 20). "Report an issue" pre-fills recent errors. Startup failures are logged too.

## Not done (needs AJ's call or a longer pass)
- New gun types found mid-run, and two primaries in a run.
- Distinct floor plans for operations 9–11, and making puzzles optional outside Boot Camp and Breach.
- Gamepad support.
- Leaderboard name filtering and real minimum times (server side), and the full OFL licence text.
- Commit and push, the live privacy page, and the Android version bump: these wait for AJ.

## Publishing the phone playtest
`docs/gapfix/stage.py <out-dir>` copies changed `src/` and `styles/` files with the `tools/local-play.py` patches applied, compared against a snapshot of what was last published (edit `BK`). Bump the cache string before each publish (`docs/gapfix/bump.sh gapfix-r78 gapfix-r79`), or phones keep the old modules cached.

## Second audit pass (r80 → r81)
Work is committed on `claude/project-thread-9z9pu1` (on top of GitHub main 418535f); main is untouched.
- Buttons: the basic Break away dash is hidden on touch (Dodge replaces it); rank abilities get their own slot. The desktop ability slot is 48 px and no longer covers the medkit.
- Phone mission deck: in portrait, difficulty and Deploy come before the picture; in landscape, card and controls sit side by side with Deploy first. The title no longer wraps.
- Phone auto-aim only fires while the move stick is held, and 35% slower.
- Vent packs start in operation 1 (one per room in ops 1–2), and ambushes between rooms come sooner.
- The death card says "Retry from checkpoint" / "Restart operation". A colourblind-safe ring palette (Settings → Display). Phone tap targets are at least 44 px, and menu rows stay clear of the footer.
- Gamepad (`src/gamepad.js`): left stick moves, right stick aims, RT fires, A dodges, X interacts (hold), B reloads, Y swaps, LB grenade, RB ability, D-pad up medkit and down knife, Back map, Start pause. In menus the D-pad moves focus, A presses and B goes back.
- Field weapons (`src/run-guns.js`): about one cleared room in three drops a weapon case. Walking over it puts that gun in the second slot for the rest of the operation. It can be the new HAMMER launcher, whose shots explode. It is lost on a checkpoint reload and at the next operation.
- Puzzle locks can be forced in action rooms. Hold Interact at the door for 5 s while an alarm wave attacks. This covers the archive cipher, power routing, pressure valves and the Dead Signal feeder and transmitter locks. Forcing marks the puzzle solved.
- Boss health is now 4.5× (it was 6×, which took a bot over 2 minutes).
- `?jump=<room id>` on localhost starts that room's fight, for bot playtests.
- Fonts: the full OFL texts are in `assets/fonts/` and packaged in the APK. Android is bumped to 0.1.5 (versionCode 6).
- Leaderboard safety: `supabase/migrations/202612170001_leaderboard_safety.sql` adds a server-side display-name blocklist and real minimum Daily clear times. Written but NOT deployed; it needs `supabase db push` by AJ.
- Not done: distinct floor plans for operations 9–11. Freight's floor-mask approach is the way, but it needs a design pass.

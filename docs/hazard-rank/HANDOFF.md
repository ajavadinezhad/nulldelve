# NullDelve: Hazard look and "Rank up, pick 1 of 2" (cache string `hazard-rank-r71`)

All the work is in the working folder. Nothing was committed, pushed, stashed or reset.
A copy of `src/`, `styles/`, `tests/`, `docs/`, `tools/` and `index.html` from before this work is in `/tmp/nulldelve-hazard-backup/`.
`hazard-rank.patch` in this folder is a diff of `src/`, `styles/`, `tests/` and `index.html` against that backup, plus the new assets.
Most of its 80 file entries only change the cache string, from `fun-r70` to `hazard-rank-r71`.

## A. Hazard visual style
- **New `styles/hazard.css`**, loaded last in `index.html`, re-skins every screen without touching the older stylesheets:
  - Palette: charcoal radial background, hazard yellow `#FFC400` as the only accent, white text, `#1d1c1a` panels and hard `6px 6px 0 #000` shadows.
  - Yellow and black tape bands at the top and bottom of every menu.
  - Focus states are a white edge (keyboard and gamepad).
- **Fonts:** Bebas Neue (titles, buttons, numbers) and Barlow Condensed 600/800 (body text). They are stored in `assets/fonts/` (latin woff2 files plus an OFL note) and loaded with `@font-face`, so they also work offline and on Android.
- **Main menu** (`drawMain` in `src/game-menu.js`):
  - Yellow tag line, for example "OPERATION 03 · CONTAINMENT".
  - Giant logo: "NULL" in white, "DELVE" in yellow, with a hard shadow.
  - Skewed slab buttons, in this order: big yellow **▶ DEPLOY** (with the Power badge), OPERATIONS, ARMORY, DAILY BREACH (a slab with a lock until Operation 01 is cleared), SETTINGS.
  - Boxed chips top right: **RANK n** (yellow edge, XP bar, red "!" when a pick is waiting), Power and coins.
  - On the right, a large dark roach silhouette with glowing red eyes (`assets/hazard-roach.svg`).
  - Layouts for phone portrait and phone landscape. In portrait the roach sits faded behind the buttons.
- **HUD:**
  - Objective banner: yellow, top center, taped ends, with a thin black progress line.
  - Health: segmented, skewed yellow blocks (red when low). The armor bar is white.
  - Ammo: a large Bebas number at the bottom right, "/reserve" in yellow, gun name and ★ above it.
  - Combo appears in yellow Bebas. Crit numbers are yellow Bebas with a black outline (`src/weapons.js` label, `showCrit`).
  - The minimap, toasts, interact prompt and item buttons use the same style.
  - On desktop the bottom bar is split: health on the left, gear in the middle, ammo on the right. With touch controls the compact single panel stays, in Hazard colors.
- **In the world:**
  - Wall tops carry yellow and black hazard tape: one 64 px canvas texture shared by all walls, so it costs almost nothing (`src/world-render.js`).
  - The main facility floor is a warmer charcoal.
  - The hold zone is a yellow dashed ring, and the escape zone is a white one (`src/objective-marker.js`).
- **Other screens** get the same palette and type: armory, operation map, settings, pause, results, perk cards, roach intro cards and toasts.

## B. Rank up, pick 1 of 2
- **New `src/rank.js`:**
  - 10 ranks on the old XP curve, capped at 10, so an old level becomes the same rank.
  - The 18 unlocks (two per rank, ranks 2 to 10), their icons, `rankEffects()` and the pick rules.
  - Daily Breach gets **no** rank effects.

| Rank | Pick one | Or the other |
|---|---|---|
| 2 | Auto-turret | Grenade pack (+2 grenades per op, 35% bigger blast) |
| 3 | Shield shove (V) | Dash (V, the long break-away) |
| 4 | Medic drone (1 HP/s while fighting) | Second wind (one revive per op at 50%) |
| 5 | Fire rounds (burn 1/s for 3 s) | Shock rounds (zap 2 nearby roaches) |
| 6 | Drum mags (+50% magazine) | Fast hands (at 3+ combo, each kill refills the magazine) |
| 7 | Proximity mines (auto-drop in fights, max 3) | Decoy beacon (pops when you are hurt and pulls roaches for 6 s) |
| 8 | Overdrive (V also fires 60% faster with pierce for 5 s) | Bigger crits (×3) |
| 9 | Second gun (the sidearm slot becomes a VX9 SMG) | Armor plate (50 extra armor every op) |
| 10 | Gold skin + nuke frags (1.8× blast radius) | Gold skin + swarm (+2 faster mini turrets) |

- **New `src/rank-gadgets.js`:** turrets, the drone, mines, the decoy, burning and shock targets, with small 3D props. Gadgets need no extra buttons, so the game stays easy to learn.
- **`src/main.js`:**
  - The +HP and +damage per level and the Toughness, Mobility and Firepower track bonuses are gone (`operatorBonuses()` is now flat).
  - Medkits are back to a flat 50 HP. The old field skills no longer change anything in play.
  - V uses the rank 3 pick, or the basic break-away before rank 3.
  - `gameDebug.rank()` shows the current rank kit, for testing.
- **Menus:**
  - After an operation, the lobby opens a full-screen **RANK n** banner with two big cards. Pick with a click, a tap or the 1/2 keys.
  - "Later" or Escape returns to the lobby. The rank chip then shows "!" and reopens the pick.
  - **Armory → Rank** replaces the old Skills tab. It shows the whole path: TAKEN (yellow), SWAP · FREE (the other side, free to swap at base), PICK, and locked.
  - The rank-up screen never appears during an active run or in Daily Breach.
- **Power (`src/power.js`):** gun base + 4 per upgrade + **4 per rank above 1**. The +2 per level and +3 per skill node terms are gone.
- **Saves (`src/campaign-profile.js`):**
  - The profile gains an optional `picks` field, which `normalizeCampaignProfile` checks.
  - Old saves keep their cash, guns and upgrades. Their XP becomes a rank, and every rank they have reached waits as a pick on the next lobby visit. Old skill points are dropped.
  - Picks travel through the profile, so cloud backups, backup files and deployment links carry them.

## Tests
`node --test tests/*.test.cjs`: **1024 passed, 1 failed, 1 skipped** (1026 tests). Before this work: 1020 passed, 1 failed, 1 skipped.
- The one failure is the existing `javac` native callback parser test, which needs `javac`.
- **New `tests/rank.test.cjs` (12 tests):**
  - the rank path;
  - mapping XP to rank, and the cap at 10;
  - pick rules and free swaps;
  - effects, with none in Daily;
  - V ability mapping;
  - save migration;
  - saving picks through the profile;
  - turrets, the drone, mines, the decoy, burning and shock;
  - how `main.js` wires them in.
- **New menu tests:** Hazard lobby, the rank-up flow, no rank-up during a run or in Daily, and the Armory Rank tab.
- **Updated** for the new design: menu button order, flat medkit healing, power, profile state (`picks:{}`) and the shop Rank tab.
- **Retired** (they tested removed features):
  - `tests/skill-tree-ui.test.cjs`, moved to `/tmp/nulldelve-hazard-backup/removed-tests/`;
  - four skill-tree and training-reset menu tests;
  - two Quickloader reload tests.

## Screenshots (`screenshots/`)
- `01-main-menu-desktop.png`
- `02-main-menu-phone.png`
- `02b-main-menu-phone-landscape.png`
- `03-in-game-hud.png` (rank 10: gold operator, three turrets, drum mags, plate). The red tint is the game's low-health and damage pulse while the turrets fight.
- `03b-in-game-hud-phone-landscape.png`
- `04-rank-up-pick.png`
- `04b-rank-up-pick-phone.png`
- `05-armory-rank-tab.png`

They were taken with headless Chrome against `python3 tools/local-play.py 8001`, using made-up test profiles.

## How to revert
- Copy the backup over the working folder:
  ```bash
  cp -a /tmp/nulldelve-hazard-backup/{src,styles,tests,index.html} /home/aj/Projects/game/
  ```
- Then delete the new files:
  - `src/rank.js`
  - `src/rank-gadgets.js`
  - `styles/hazard.css`
  - `tests/rank.test.cjs`
  - `assets/hazard-roach.svg`
  - `assets/fonts/`
- Alternatively, apply `hazard-rank.patch` in reverse, from the repository root.

## Not done / caveats
- Balance needs a playtest:
  - turret damage (1 every 0.7 s), drone 1 HP/s, mines 6 damage, decoy 25 s cooldown;
  - the flat +4 Power per rank against the old required Power numbers;
  - the plain 100 HP now that the level HP bonus is gone.
- The second wind and decoy states are not saved in checkpoints. Loading a checkpoint gives you a fresh second wind for that run.
- The old field-skill code and storage (`field-skills.js`) stay in place but no longer affect play.
- `README.md` and `docs/SKILL_BALANCE.md` still describe the old level and skill system.
- I did not do a full play-through by hand. The browser checks covered:
  - the menu, the rank-up pick by key, and the Armory Rank tab;
  - siege fights with turrets, shock, the decoy and the SMG sidearm;
  - second wind reviving the player.
  The checks logged no console errors.

---

# Polish pass (cache string `hazard-polish-r72`)

This pass comes after AJ's first play. Copies of every file as it was before this pass are in `/tmp/nulldelve-hazard-backup-2/` (`src`, `styles`, `index.html`). `hazard-polish.patch` is the diff against those copies. The first backup also survives a reboot now, in `docs/hazard-rank/backup-before/`.

## Old-style objects on the ground, restyled
- **Pressure plates and crate pads** (`src/puzzle-art.js`):
  - The plate base is black and the corner brackets are hazard yellow.
  - The status lamps are danger red while waiting and green when a crate sits on the plate (they used to be pale blue).
  - The push crates are charcoal with yellow bands. The ↔ stencil is in Bebas.
- **Loot** (`src/loot-view.js`): ammo and grenade cases are charcoal, with yellow latches, handles and levers.
- **Rooms and devices** (`src/progression-art.js`): the cyan "active/done" lights are now hazard yellow, and the navy-grey idle parts are charcoal. One assert in the progression-art test was updated for the new colours.
- **Player ring** (`src/main.js`): yellow; white during shove or dash; red when hurt.
- **Other markers** (`src/main.js`):
  - Enemy spawn rings: yellow (red for bosses).
  - Exit rings: green.
  - Door status lights: green when open, red when locked.
- **Minimap** (`src/minimap.js`):
  - Charcoal and grey instead of teal.
  - Doors: yellow when closed, green when open, red when locked.
  - Your arrow is yellow, and room labels are in Bebas.
- **Left alone on purpose:**
  - The per-operation floor tints (green lab, white hospital, rust freight), because they tell the areas apart.
  - Machinery props.

## First-launch loading screen (`index.html`)
- The inline style and markup were rewritten. There is no panel any more:
  - charcoal background with tape bands at the top and bottom;
  - yellow "TACTICAL BREACH" tag and a big NULL / DELVE logo with a hard shadow;
  - a skewed loading bar with sliding hazard stripes and a sweeping yellow fill;
  - a "PREPARING THE FACILITY…" status line;
  - the red-eyed roach, faded in the corner.
- The Bebas font is preloaded, so the logo shows in the right face straight away.
- The bar stops moving when the device asks for reduced motion.
- Phone landscape puts the logo on one line.
- The "Unable to start" error card uses the same style.

## Tests and screenshots
- Tests: **1024 passed, 1 failed** (the same javac test that already failed), 1 skipped.
- Before and after shots are in `screenshots/polish/`:
  - `before-*` and `after-*` for Breach, Command, Research, Hospital and Freight;
  - `after-loading-*` for desktop, phone and phone landscape.
- The local-play server stays up on port 8001.

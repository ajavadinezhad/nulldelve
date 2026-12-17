# Level overhaul r72 — handoff

Boot Camp, three new operations (09 Staff Canteen, 10 Dormitory, 11 Office Block) and a furnishing pass on the original rooms. Nothing is committed. Backups of every file as it was before this work: `/tmp/nulldelve-levels-backup/` (src, tests, styles, index.html, puzzle-lab.html, docs, tools).

## How to play

```
python3 tools/local-play.py 8012
```

- **Boot Camp**: a brand-new player (no finished operations, no `nulldelve.bootcamp.v1` flag) who deploys Breach is sent to Boot Camp first. Direct link: `/?mission=campaign&operation=bootcamp&play=1`. 8 cards, each cleared only by the real action: walk to 3 yellow marks → shoot 3 targets → reload → push the crate onto the plate (the gate opens) → pick up ammo + medkit (the Drill Hall door opens) → beat 6 slow roaches → use V → interact at the yellow exit → Breach starts. **Skip training ▸** is on every card. In-game Help → **Replay training** reopens Boot Camp. No cash, XP, perks, contracts, bonus grenades or checkpoints come from Boot Camp; the medkit pickup only heals you and is never added to your inventory. When Boot Camp ends or is skipped, the old Breach pop-up lessons are marked as done, so they don't repeat.
- **09 Staff Canteen** (unlocks after Dead Signal, Power 63): staff entrance → service hallway (vent ambush) → kitchen (hunt the elite between the stove rows; the walk-in freezer is a spawn) → pantry crate-onto-plate (frees the serving hatch) → dining hall (HOLD among the tables) → manager office key card → loading dock Matriarch → bay door exit.
- **10 Dormitory** (Power 70): bunk corridor HUNT (roaches crawl out of the bunk rooms) → warden key in bunk room C → shower block ESCAPE (steam) → shut the steam main → laundry PROTECT → release the laundry chute → rec room Matriarch → fire exit.
- **11 Office Block** (Power 77): cubicle maze HUNT → boardroom HOLD → executive badge → server room PROTECT → upload console → stairwell → rooftop Matriarch → helipad.
- To try a level without playing the campaign, set `localStorage['nulldelve.campaign.v1']` to `{"version":1,"completed":["breach","command","research","containment","nest","hospital","freight","signal"]}` (add `canteen`, then `dormitory`, for the later ones).

Every room has one goal. Locked doors explain themselves ("SERVING HATCH JAMMED · WEIGHT THE PANTRY PLATE") and point the guidance to the right spot. Finishing a route task shows a toast that names the next door.

## Files

New
- `src/level-pack.js`: all four wings as data (rooms, floor, doors, locks, zones, routes, puzzle, supplies, props). They sit east of x=251; doors start at index 38.
- `src/prop-kit.js`: the furniture kit (counters, stoves, tables, lockers, bunks, partitions, racks, washers, pool table, pallets, truck, AC units…). Props block movement and bullets like the old cover; decor props don't.
- `src/room-furnishings.js`: the furniture added to the original rooms.
- `src/boot-camp.js`: Boot Camp steps, cards, targets, pickups, first-run/skip flags, and the per-level crate puzzle.
- `styles/bootcamp.css`: the Hazard-style training card. It is linked from `index.html`.
- `tests/level-overhaul.test.cjs`: 8 tests (listed below).
- `tools/level-overview.html`: a dev page that draws a top-down layout from the real data (`?level=canteen`, or `?x0=0&x1=100`).

Changed
- World and saves: `world-layout.js` (width 251→517, doors 38→51, and old 251-wide snapshots upgrade), `snapshot-validation.js`.
- Progression: `progression.js` (pack zones, locks, launches, route toasts, restore; pack zones sort after the old ones so the old zone order is unchanged), `operation-routes.js`, `campaign-operations.js` (3 map nodes, deploy, completion, exits, guidance), `campaign-progress.js` (Boot Camp is always unlocked), `campaign-threat.js` (stages 9–11, and a slow Boot Camp drill), `enemy-squads.js` (signature roaches), `power.js` (63/70/77).
- Economy, rewards and story: `mission-salvage.js` (caches and contract/replay payouts), `mission-supplies.js`, `field-skills.js`, `campaign-profile.js`, `campaign-story.js` (3 debriefs), `paid-guidance.js`.
- Look: `mission-previews.js` (3D menu cards for the new levels), `operation-environments.js` (themes), `world-position-recovery.js`.
- Other: `onboarding.js` (exports the icon helper and a basics-done marker), `daily-breach.js` (Daily stays on the original eight; the server SQL mirrors it).
- `main.js`, small guarded insertions only: carve/props/doors, crate puzzle, Boot Camp hooks, exit/skip/replay, no Boot Camp rewards or checkpoints, a reload when only the URL hash changes.
- `audio.js`, one line: the music scheduler from the other session stored `window.setInterval` unbound, so every Resume threw "Illegal invocation" and the game couldn't start. I bound it.
- Cache bust: every `?v=hazard-polish-r72` is now `?v=levels-r72`. The other session's `level-music-r73` import is unchanged.
- Tests updated for 11 operations and the wider map: campaign-map, campaign-operations, campaign-story, daily-sql, mission-supplies, operation-environments, operation-routes, paid-guidance, progression, puzzle-layout, world-upgrade, world-variety, helpers/mission-traversal (it now walks the new levels too).

## Old levels

Furniture was added inside 13 original rooms: Archive shelving, Security desk and cell partition, Storage racks, Command consoles, Extraction lockers, Maintenance workshop with a half wall, Generator machinery and pipe barriers, Bio Lab benches, Reactor pipe barrier, Transit platform edge, half wall and benches, Containment tanks, Evacuation check-in, benches and shelving, and Nest debris. Room outlines, doors, devices, puzzle pieces, spawn corners and objective centres did not move.
- **Insertion** (the crate puzzle) was left untouched on purpose.
- **Reactor** and **Containment** got only light dressing, because they are full of puzzle consoles.
- **Hospital, Freight and Signal** already had themed props from earlier rounds and were not changed.
- I did not lengthen the short corridors into hallways. Carving them wider would move the door necks that checkpoints and door indices depend on. The new levels show the hallway style instead.

## Tests

`node --test tests/*.test.cjs`: **1038 pass, 1 fail**. The one failure is the known native-auth javac test.

New tests in `tests/level-overhaul.test.cjs`:
- 11 operations plus Boot Camp, unlock order, Power 63/70/77, a Matriarch in each new level, and encounter size at most 32.
- An old 251-wide snapshot upgrades without moving doors or explored tiles.
- A flood fill over the real carved grid reaches every new door, device, spawn corner, objective centre, exit, supply and crate lane.
- In the furnished old rooms, every device, clue, cache, exit and spawn corner is still reachable, no prop sits on a device, and no prop sits within 1.2 tiles of a doorway.
- Deploying straight into a new operation scopes its doors and survives a checkpoint roundtrip.
- Each Boot Camp step needs its real action, there is no persistent reward, it is offered only once, and the Breach pop-ups are suppressed afterwards.
- A level's crate puzzle restores correctly from a saved task.
- All 4 new levels finish with real collision, crate pushing and door gates on 3 difficulties × Remix.

The existing all-48 traversal of the old operations still passes with the new furniture in place.

## Browser playtest (in-app browser, port 8012)

- A first Breach deploy redirected to Boot Camp. I walked the yellow marks, shot all 3 targets (they fall flat and turn green), reloaded, and pushed the crate onto the plate, which showed "PLATE DOWN · TRAINING GATE OPEN".
- Skip took me straight into Breach, the old pop-up lessons did not appear, and `nulldelve.bootcamp.v1` was set.
- In the Canteen, the hallway vent ambush launched. In the Dormitory I entered the bunk corridor. In the Office, the cubicle hunt launched ("ELITE SIGHTED").
- The 11-node map shows Canteen, Dormitory and Office locked in order.
- I did not play the Boot Camp supplies, drill or exit, or any full new level, by hand. The scripted key input in a hidden browser pane was too unreliable for that. Those parts are covered by the traversal and Boot Camp tests above.

## Screenshots (in this folder)

- `bootcamp-overview.png`, `canteen-overview.png`, `dormitory-overview.png`, `office-overview.png`: top-down layout of each new level.
- `old-levels-1-5-overview.png`: the furnished original rooms, Breach to Nest. This view leaves out the older cover from `environment.js`.
- In-game: `bootcamp-firing-range.jpg`, `canteen-hallway-ambush.jpg`, `dormitory-bunk-room.jpg`, `office-cubicle-hunt.jpg`, `breach-after-skip.jpg`.

## Known gaps

- Power for the new levels is 63/70/77. That continues power.js's +7 step; the brief suggested about 72/78/84. It is a one-line change in `src/power.js`.
- Music for the new levels comes from the other session's `musicTrack()`, which generates a track for unknown ids. No hand-written themes were added.
- The HUD objective in Boot Camp reads "Finish the drills"; the cards carry the detail.
- The Daily Breach rotation still uses only the original eight operations. The server SQL would have to change first.
- `tests/skill-tree-ui.test.cjs` shows as deleted in git. I didn't touch it; another session did.

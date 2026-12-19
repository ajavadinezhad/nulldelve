# Puzzle restyle: Hive-infected machines (direction C)

AJ picked direction C on 2026-12-18. It has two parts: the new yellow-and-black look on every puzzle, and a reason to solve puzzles in Hive Spread.

## Look
- **Panels** (`styles/puzzle-settings.css`, the "Hazard kit" block at the end of the file):
  - flat black cards with hard black shadows;
  - Bebas Neue titles and a picture icon for each machine kind (`PANEL_ICONS` in `src/puzzle-settings-ui.js`);
  - a segmented yellow meter with the operating band boxed in green;
  - yellow breakers, wheels and levers;
  - a ✓ / ✕ status;
  - pips for breaker load and wheel quarter-turns (`paintPips` in `src/puzzle-hardware.js`).
  
  As before, no solution, target value or next input is shown. The meter shows only the live reading and the band, which the old needle showed too.
- **In the room** (`src/progression-art.js`, `src/puzzle-art.js`):
  - every machine sits on a hazard-striped pad;
  - each unsolved machine group has a floating yellow picture chip (bolt, wheel, key or gear), which hides once the machine is solved;
  - screens and trim are yellow on black;
  - pressure plates are striped pads with a dashed crate stencil, tinted green when seated.

## Play (Hive Spread only)
- **Goo on machines:** goo tendrils grow over every unsolved machine in an infested room (`machineGooTick` in `src/hive-world.js`).
- **Fixing a machine** does two things (`fixMachine`):
  - It burns the nest in the room you're standing in, with the same rewards as shooting the nest (chest, perk, light).
  - It adds one crack to the Heart's shield (`crackHeart` in `src/hive-spread.js`). Each crack takes away 20% of the Heart's full HP, up to 3 cracks, and always leaves the Heart at least 1 HP. Cracks don't open the membrane: every nest still has to burn first. Yellow crack marks show on the membrane.
- **What counts as "fixed":** the trigger is the existing bonus-chest flag flip in `actionTick` (`hiveMachineFixed()` in `src/main.js`). This covers every route puzzle or errand in the other operations, and the plate, archive and relays in Breach.
- **Panel strip:** the puzzle panel shows the payoff as pictures in its footer ("Burns the goo" / "Cracks the Heart shield"), using `getReward` → `hiveWorld.machineReward`.
- **Saves:** `cracks` is saved in the hive snapshot (optional, 0–3, checked by `restoreHive`). Old saves still load.
- **Tests:** `tests/hive-machines.test.cjs`.

Pictures from before and after are in this folder. Nothing has been committed yet: the work sits in the shared working tree alongside the other threads' work.

## Puzzle audit (AJ: "remove the useless ones, the game is getting busy")

I walked a bot to every visible device in all 11 campaign operations under Hive Spread and pressed Use on each one. Most of the old puzzles had stopped working:

- **Dead ends:** about 20 errands showed an "E · …" prompt that did nothing, because they waited for a room wave to be cleared. Hive Spread never launches room waves. These were the coolant, evac power, sample, isolate, scrub, pump breaker, manifest, antennas, keycards and others.
- **Leftovers from neighbouring operations:** some devices belong to another operation that shares the map. Examples are the Nest signal consoles in Research and Containment, the Command generator in Research, and Reactor and Containment machines in Nest. They showed with no prompt at all.
- **Locked forever:** the rail control, motor distribution and theatre pressure panels opened locked and never unlocked.
- **Busywork:** carry-it-across-the-map routes, relic pickups, lore logs and the Breach timed relays. Every door is open in Hive Spread, so these gate nothing.

**What stays** (`src/hive-puzzles.js`, Hive Spread only):

| Operation | Puzzle kept |
|---|---|
| Breach | crate onto the plate, Archive keys |
| Research | Reactor switchgear |
| Containment | valve manifold |
| Hospital | theatre pressure levers (now open without the sample/diagnostics chain) |
| Signal | motor distribution levers (now open without clearing the Breaker Gallery) |
| Canteen | crate-onto-plate hatch (pack level puzzle) |

Command, Nest, Freight, Dormitory and Office are pure nest burning.

**How cut devices are removed:**
- They are hidden: the device art, chips, the relay timer, the restart screen, the arena strips, the relic seals, the rail board and the cable network.
- They can't be used: `nearestDevice` filters them out.
- They no longer show as minimap landmarks.

Daily, Siege, Nest modes and Boot Camp don't use Hive Spread, so they keep everything. Tests for this are in `tests/hive-machines.test.cjs`: which puzzles are kept per operation, no prompt on cut devices, and the Hospital and Signal panels being solvable.

## Second cut: no puzzles at all in Hive Spread (AJ: "destroying nests, more enemies and more exciting fights is better")

- **Puzzles removed:** `KEEP` in `src/hive-puzzles.js` is now empty, so every campaign operation is nest burning only. To bring a puzzle back to one operation, add it there.
- **Crates and plates:** they are hidden and have no collision during Hive Spread (`syncHiveCrates` / `cratePuzzle()` / the `hiveCratesOff` gate in `solid()` in `src/main.js`). Canteen's serving hatch is opened automatically.
- **Bigger nest fights** (`src/hive-spread.js`):

  | Setting | Before | Now |
  |---|---|---|
  | Nest pool | 12 | 16 (+ stage) |
  | Regrown nest pool | 6 | 8 |
  | Small-nest pool | 4 | 6 |
  | Live cap | 7 | 9 (+ stage/4) |
  | Total cap | 16 | 21 (+ stage) |
  | Burst size | 4 | 5 |
  | Trickle after the pool | 8 | 12, about 20% faster |
  | Wake range | 13 | 14 |
  | Heart guard | 8 + stage | 10 + stage |

- **Heart:** Heart HP is unchanged. It never relied on cracks: cracks were only a bonus, and now nothing triggers them. `crackHeart` and `fixMachine` stay in the code but are unused.
- **Manual:** the "Fix machines" tile now reads "Grenades · burn nests fast", and "Use · doors · machines" now reads "doors · chests".
- **Unchanged:** Daily, Siege, Nest modes and Boot Camp.

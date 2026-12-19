# Hive Spread: handoff

AJ picked "Hive spread" from the level-shape mockups, then said "apply to all of it". Every campaign operation is now one open floor:

- Purple goo creeps from room to room.
- Burn the nests in any order to win rooms back. The lights come on and a chest and perk drop.
- Then crack the Heart.

Boot Camp stays a plain tutorial. Daily Breach, Siege and Nest modes are unchanged.

Nothing is committed. Before I edited anything I copied src, styles, tests, index.html, puzzle-lab.html and tools to `/tmp/nulldelve-hive-backup/`. That copy holds the `hordetop-r83` cache string. To undo my work, apply `hive-spread.patch` in reverse to the backup state, or copy the named files back. Other threads edited the same folder while I worked (career, visuals), so a full copy-back would also undo their work.

## How to play it

```
python3 tools/local-play.py 8317
```

Open http://127.0.0.1:8317/?mission=campaign&operation=breach&play=1. Any campaign operation id works in place of `breach`.

1. You start in a clean, yellow-lit room. Every other room is covered in goo, with a pulsing purple nest and an HP bar over it.
2. Nests send roaches at you once you are within about 13 tiles or in their room. They come in action-room bursts, then a slow trickle until the nest is burned.
3. Shoot a nest until it pops. You get a burst and sparks, the goo recedes, warm light fades in, and you gain +8 HP. The first burn in each room also gives the room chest: coins once per profile, 2 magazines, and the pick-1-of-3 perk cards. A regrown nest gives ammo only, to keep pop-ups down.
4. Every 45–60 s the goo creeps through a doorway into the clean room nearest you, and a small nest grows there. The rules:
   - It never spreads into the room you are standing in, into a room cleaned in the last 20 s, or into the Heart room.
   - There is no text card. You get a purple pulse on the minimap and a creature cry.
   - The number of re-infections is capped: 2 early, up to 4 in the last operations.
5. The Heart is a big red pulsing blob in the exit room, inside a purple membrane.
   - The membrane blocks every shot until the last nest burns.
   - When it opens you get "HEART EXPOSED", +25 HP and 2 magazines. Its guard rushes out: 8 or more roaches, with the Matriarch from Signal (op 8) on.
   - Destroying the Heart kills its guard and gives the normal win screen with stars, coins and Next operation.

HUD: the room counter is now a purple nest icon with "N left". It turns into a red pulsing "HEART" once the nests are gone. On phones it sits top-centre. The minimap tints discovered floor purple (infested) or yellow (clean) and marks nests and the Heart.

## Rules and data

- **`src/hive-spread.js`** holds the pure rules (no DOM, no three.js):
  - The per-operation config (`HIVE_SPREAD`).
  - The room graph: `hiveNeighbours`, `hiveRoute` and `hiveRoomAt`.
  - Spread: `spreadCandidates` and `tickHive`.
  - Damage: `hitNest` and `hitHeart`.
  - Spawning: `nestSpawnCount`, which reuses the action-room bursts.
  - Saving: `serializeHive` and `restoreHive`, which validates.
- **Breach** is written by hand: 6 rooms and the door graph `insertion–archive–security–{storage, command}–extraction`. Command is the room that makes Breach a loop.
- **The other 10 operations** come from the real map through `tools/hive-layouts.mjs`, which:
  - reads the room rectangles, carved corridors and door positions;
  - links rooms through corridors;
  - treats hallways (Canteen, Dormitory, Office) as hubs that link rooms but never hold goo.

  Re-run it after any map change and paste its output over `HIVE_LAYOUTS`. Room rectangles, door indices and checkpoint coordinates are only read, never moved.
- **Scaling by operation number `s`** (Breach is 1, Office is 11):

  | Setting | Formula | Range across operations |
  |---|---|---|
  | Nest HP | 30 × (1 + 0.07(s−1)) | 30 → 51 |
  | Heart HP | 60 + 6(s−1) | 60 → 120 |
  | Spread interval | shrinks with `s` | 45–60 s → 34–46 s |
  | Re-infections | 2 + ⌊(s−1)/4⌋, max 4 | 2 → 4 |
  | Nest pool | 12 + ⌊(s−1)/2⌋ | 12 → 17 |
  | Live caps | rise slowly | 7 / 16 → 9 / 27 |

  The Matriarch guards the Heart from stage 8 (Signal) on.
- **Fixed room waves** never launch in Hive Spread. The nests replace them. All doors on the hive graph stay unlocked, so puzzles no longer gate anything. In Breach the plate, Archive and relays still open their bonus chests. In the other operations, any route puzzle or errand you still finish opens a bonus chest.
- **Spawns:**
  - Ambushes on room entry are off.
  - The opening skirmish is cut to 4 roaches.
  - Vent flank packs never fire, because no room wave is active.
- **Saves:** the progression snapshot now carries `hive` (rooms clean or infested, nest HP, generation, spawned counts, spread timer, re-infections, Heart HP).
  - `restoreHive` rejects anything off: HP above max, goo in a corridor, a Heart marked down while nests stand, or the wrong operation.
  - The save validator's shadow progression accepts it.
  - Old saves without `hive` still load and get a fresh hive.
- **Kill reward ids** are `kill.hive-<op>-<room>[-gen].<n>`. They fit the existing reward-id format.

## Files

- **New files:**
  - `src/hive-spread.js`: rules and layouts.
  - `src/hive-world.js`: goo, light pools, nests, the Heart and membrane, doorway creep, spawning, bullet and grenade hits, minimap overlay and route targets.
  - `tests/hive-spread.test.cjs`: 13 tests.
  - `tools/hive-layouts.mjs`: layout generator.
- **Changed files:**
  - `src/progression.js`:
    - adds the `hiveSpread` and `onHive` options;
    - creates and ticks the hive;
    - keeps link doors open;
    - suppresses fixed waves;
    - saves and restores the hive.
  - `src/campaign-operations.js`: the win condition is now the Heart going down; guidance reads "Burn the nests · N left" and then "Destroy the Heart".
  - `src/main.js`:
    - adds a guarded "Hive Spread" block plus one-line hooks in shoot, grenade blast, explosive rounds, action tick, start, restore, HUD counter, ambush and minimap;
    - `openRoomChest` takes an optional point;
    - lets the "HEART" toast through the quiet filter.
  - `src/minimap.js`: `overlay` option for tints, pulses, nests and the Heart.
  - `styles/action-rooms.css`: nest and Heart counter, phone position.
- **Patch:** `docs/hive-spread/hive-spread.patch` is a unified diff against the backup.
  - Cache strings in it are normalised to the backup's `hordetop-r83`.
  - In shared files, only my hunks are included; the career and visuals threads' edits are left out.
  - The cache-bump-only files are not in it.
- **Cache-bust:** see the final line of this file.

## Tests

`node --test tests/*.test.cjs`: **1094 tests, 1092 pass, 0 fail, 2 skipped.** The baseline was 1081, 1079 pass, 2 skipped. The native-auth javac test is one of the skips on this machine. All 13 new tests pass.

## Bot numbers

The bot runs in headless Chrome on the real GPU. Its aim is "decent": about 0.45 tiles of error, and it holds fire 30% of the time. It uses a fresh profile that has finished Boot Camp and earlier operations, with **no upgrades bought** (150 coins, starting carbine). It burns the nearest nest by walking distance.

| Run | Result | Time | First roach | Nests burned (regrown incl.) | Spreads | Peak on screen | No roach on screen | HP low | Kills | Console errors |
|---|---|---|---|---|---|---|---|---|---|---|
| Breach, desktop | **Win**, 3 stars | 3:06 (screen 3:00) | 0.8 s | 7 | 2 | 6 | 79% | 53 | 94 | 0 |
| Breach, phone (844×390 touch) | **Win** | 1:51 | 0.4 s | 6 | 1 | 7 | 65% | 61 | 86 | 0 |
| Command (op 2) | **Win** | 2:43 | 1.1 s | 5 | 2 | 6 | 84% | 44 | 65 | 0 |
| Containment (op 4) | **Win** | 3:16 | 0.5 s | 5 | 2 | 7 | 73% | 87 | 82 | 0 |
| Nest (op 5, Matriarch Heart) | **Death** ×4 | 2:30–3:05 | 0.6–0.8 s | 5–6 (all nests) | 1–2 | 7–9 | 49–89% | 0 | 79–111 | 0 |

With the Matriarch guarding the Heart, the zero-upgrade bot died at the Heart every time: twice in Containment and four times in Nest. It burned every nest each time, then died to the Matriarch. In the last Nest run it aimed at the Heart first and still died. So the Matriarch guard now starts at **Signal (op 8)**. Containment's win above used a plain guard. I did not replay Nest after this change, so that run is still to do.

### Screenshots in this folder

- `desk-breach-*` (desktop Breach): infested room, burning a nest (`burn-1`), a spread (`spread-1`, goo creeping into Archive), Heart membrane, open Heart, perk cards, win screen.
- `phone-breach-*`: the same set on phone.
- `desk-command-*` and `desk-containment-*`: infested room, spread, open Heart, win screen.

## Caveats and next steps

- **Dead air is still high.** 65–84% of samples have no roach on screen, against about 60% for Action rooms. The bot burns a nest quickly and then walks to the next one. Ideas:
  - Have sleeping roaches sit on the goo in every infested room.
  - Let nests wake from farther away.
  - Send a small pack with each spread.
- **The boss Heart is untested at intended Power.** All runs used a zero-upgrade carbine, and that loadout could not beat the Matriarch guard. It is now on from Signal (op 8) only. A human with shop upgrades should try Signal, Canteen, Dormitory and Office. The threshold is `s>=8` in `scaledHive` (`src/hive-spread.js`); lower it to bring the boss back earlier.
- **Long levels.** Canteen and Dormitory have 8 nests each; the bunk rooms are "small" nests (18 HP, 4 roaches). Office has 6. Expect 4–6 minutes.
- **Puzzle content in later operations is now skippable.** The doors are open and the puzzles only give bonus chests. Story beats tied to tasks (Nest relics and relays, Hospital samples) still happen if you do them, but nothing asks you to.
- **The Heart stands in the exit room near the exit point.** In Nest Core it sits beside a crate. It is solid (you walk around it), but check that it reads well.
- **Phone layout:** the nest counter moved top-centre so the Use/Close button no longer covers it. The "NEW SPITTER" roach intro cards still appear; they come from earlier work.
- **The bot's helpers are not shipped.** The bot tool lives in my scratchpad (`hivebot.js`). It needed its own grid pathfinder; the game's `pursue` returns no route for long hops.
- **Android build not rebuilt.**
Final cache-bust string: `hive-spread-r86` (from `visuals-r85`, one pass over src, styles, tests, index.html and puzzle-lab.html).

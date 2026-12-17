# Action rooms (r74): handoff

This is the "Action rooms" direction AJ picked: fight within seconds of pressing Play, crowded room fights, a chest and a perk on every clear, puzzles as optional side loot, and less text on screen.

Nothing is committed. Before I edited anything I copied src, styles, tests, index.html, puzzle-lab.html, tools and docs to `/tmp/nulldelve-action-backup/`. Copy them back to undo everything.

## How to play it

```
python3 tools/local-play.py 8014
```

Then open http://127.0.0.1:8014/ and press Deploy. A new profile gets Boot Camp first, then Breach.

## What changed

All of this applies to **campaign runs only**. Daily Breach keeps its old rules, room sizes and enemy queues, so its board stays the same for everyone. Siege and Nest modes are also unchanged.

1. **Fight first**
   - Every fresh deployment starts with an *opening skirmish*. 4 slow roaches in Boot Camp, 8 in an operation, joined by the operation's signature roach from Command onward.
   - They spawn a short walk from you on open floor, using a seeded, repeatable layout.
   - Doors open as you walk up to them.
   - Walking into a new room after 5 quiet seconds starts a small *ambush* of 4–8 roaches, at most 12 per operation. This breaks up long empty walks.
2. **Breach puzzles are optional**
   - The insertion crate door starts powered, and the Archive code lock is lifted.
   - Security locks down the moment you walk in; the relays are no longer needed.
   - The route is now just: clear Security, clear Storage, reach the exit. The Archive manifest and Storage terminal errands are optional.
   - The crate plate, Archive code and relays are all still in place. Solving one opens a **bonus chest**: coins (paid once per profile), two magazines and a free perk pick.
   - No room outline or door index moved.
3. **Real room fights**
   - Room sizes are bigger: `actionRoomTotal = max(total, round(total × 1.3 + 9))`, capped at 150. Security goes from 8 to 19 roaches, Storage from 14 to 27, Command from 20 to 35, and so on up.
   - Up to 12–24 roaches can be alive at once.
   - Roaches arrive in about 3 overlapping bursts. The next burst starts as soon as the live count drops to the refill line. There are no "NEXT WAVE · 6s" countdowns.
   - Brutes, chargers and spitters appear from Breach onward. Later operations mix in their own signature roaches.
   - Ammo flows faster in campaign runs: a drop every 2nd kill with 1.6× credit. Each fresh deployment also starts with 2 extra magazines.
4. **Room-clear payoff**
   - When a room is cleared, a chest bursts open (lid, sparks and glow) and coins fly to the coin counter.
   - The chest pays once per profile through the existing reward ledger, using ids `chest.<op>.<zone>` and `bonus.<op>.<puzzle>`. It also gives 2 magazines.
   - After 0.85 s the pick-1-of-3 perk cards appear, restyled in the Hazard look: Bebas and Barlow fonts, 58 px icons and one short line each. One tap or the 1–3 keys picks.
5. **Boot Camp (about 40–60 s)**
   - Steps: shoot the live roaches, reload, dash, clear the drill hall (10 roaches), then the exit.
   - The crate, the walk-to-marks step and the supplies errand are gone from the route.
   - There are 3 small icon prompts at the top: Shoot, Reload ("Auto reload" on phone) and Dash. Each disappears after 3.5 s.
   - A prompt that is ignored for 8 s counts as taught, so nothing blocks the route.
   - Boot Camp tops up your reserve ammo so training never ends on an empty gun.
   - The old onboarding pop-up cards are off in campaign runs.
6. **Less noise**
   - The room banner is now a small roach icon with a count.
   - The checkpoint tick is hidden.
   - During a fight only messages that matter get through: perk, bonus, no ammo, objective done. The objective panel and XP bar fade out.
   - On phone: the Reload, Swap, Melee and grenade-swap buttons are gone. "Use" appears only when there is something to use. During a fight the status block shrinks to health and ammo.
7. **Result screens**
   - **Win:** animated stars (clear it; keep at least 50% health; finish under par), then coins counting up (including the first-clear payout as it arrives), XP, kills, time and a rank bar. Below them is one big **Next operation** button.
   - **Death:** coins, kills, time and one big **Retry** button. Retry uses the checkpoint when there is one.

## Files

- **New:** `src/action-rooms.js` (pure rules), `styles/action-rooms.css`, `assets/roach-pill.svg`, `tests/action-rooms.test.cjs` (13 tests).
- **Changed:**
  - `src/progression.js`: `actionRooms` option, room totals and live caps, burst spawning, no rest timer, Breach optional gates, Security launches on entry, save validator accepts the new totals.
  - `src/campaign-operations.js`: Breach completion and guidance.
  - `src/enemy-squads.js`: `mix` option.
  - `src/boot-camp.js`: action steps and prompts.
  - `src/main.js`: guarded block "Action rooms" plus about 10 one-line hooks.
  - `src/loot.js`: `generous` drops.
  - `src/mission-salvage.js`: chest rewards.
  - `src/encounter-status.js`: compact counter.
  - `index.html`: stylesheet link.
- **Cache-bust:** `twinstick-r73` became `action-rooms-r74` everywhere in src, tests, index.html and puzzle-lab.html, as one revision. 59 files differ only by this string, so they are not in the patch.
- **Patch:** `docs/action-rooms/action-rooms.patch` is a unified diff against the backup for the 13 files above.

## Tests

`node --test tests/*.test.cjs`: **1057 tests, 1055 pass, 1 fail, 1 skipped.** The failure is the known native-auth javac test, which also failed before this work (baseline was 1044 tests, 1042 pass). All 13 new tests pass.

## Numbers (headless Chrome on the real GPU, scripted bot)

I aimed the bot like a decent human: about 0.45 tiles of aim error and firing about 70% of the time. It plays a fresh profile from the menu: Deploy, then Boot Camp, then Breach.

| | Before | After |
|---|---|---|
| First roach on screen | 48 s after load (about 43 s after Deploy) | **1.7 s after Deploy** (desktop), 1.4 s (phone) |
| Boot Camp | 6 roaches, 70 s, first fight at step 6/8 | 14 roaches, **36 s**, fight from second 1 |
| Breach roaches | 22 (25 killed) | **about 60 killed** (8 opener + 19 Security + 27 Storage + ambush) |
| Peak roaches on screen | 2 | **10** desktop, 5 phone |
| Time with no roach on screen, first 3 min | about 85% | **about 60%** |
| Pop-ups, first 3 min | about 36 (8 cards, 7 toasts, 1 modal, about 20 wave/countdown banners) | **about 10** (4 toasts, up to 3 small prompts, 2 perk picks, 1 bonus chest) |
| Did health drop? | Never below 100 | **Yes.** Down to 61 for the decent-aim bot. A sloppier bot (about 1.2 tiles of aim error) died in Security twice. |
| Whole Breach | 2.7–4.6 min estimate | 64 s for this bot (a person will be slower) |

### Screenshots in this folder

- `before-*`: the old build, from the feel diagnosis.
- `after-desk-*`: desktop Boot Camp and Breach run.
- `after-phone-boot-*` and `after-phone-breach-*`: phone runs.
- `after-*-screen-win.png` and `after-*-screen-death.png`: the new result screens.

## Caveats and next steps

- **Optional puzzles only in Boot Camp and Breach.** The other 10 operations still gate their route on puzzles. They do get the bigger mixed rooms, bursts, opening skirmish, ambushes, chests and the new HUD. To extend this, add an operation to `ACTION_OPTIONAL_PUZZLE_OPS` and give it rules in `progression.js` and `campaign-operations.js`, as Breach has.
- **About 60% of the first 3 minutes still has no roach on screen.** The bot kills almost instantly and still walks between rooms. More ambush points, or shorter routes, would help.
- **Difficulty is tuned by bot only.** Later operations were not played. Rooms there now hold up to 150 roaches, with Power and difficulty unchanged, so they may be too hard.
- **The phone bot is weak.** Its simulated aim stick missed a lot and it died in Breach Security at 48 s. It also took a long time to find the Boot Camp exit; that looks like the bot's pathing, not the game. The phone combat numbers are low-confidence.
- **Some pop-ups are still on screen.** The "NEW CHARGER" roach intro cards and the big combo text still show. Hide or shrink them if they feel noisy.
- **Android build not rebuilt.** The new asset and stylesheet need the usual Android build step.
- **Breach is now about 1–2 minutes.** It may want a third room if it feels too short.

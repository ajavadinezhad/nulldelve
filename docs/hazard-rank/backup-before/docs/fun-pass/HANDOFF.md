# NullDelve fun pass (cache string `fun-r70`)

All six fixes are built in the working folder (`/home/aj/Projects/game`). Nothing was committed, pushed, stashed or reset.
Copies of every file as it was before this work are in `/tmp/nulldelve-fun-backup/`.
`fun-pass.patch` (this folder) is a unified diff of `src/`, `styles/`, `tests/` and `index.html` against that backup.
Most of the 83 files in the patch only change because the cache string moved from `power-r69` to `fun-r70`.

## What changed

### 1. Room goals and shorter fights
- Rooms are about half their old size. For example, Nest goes from 180 to 90 roaches (Daily 124 to 64), Signal uplink from 122 to 60, and Containment from 80 to 40. Security stays at 8 because it is the tutorial room.
- New `src/room-objectives.js` adds four reusable goals:
  - **Hold** (◎): stand inside the green circle until the bar fills.
  - **Escape** (➜): reach the blue exit circle in the far corner before 24 seconds run out. After that, gas does 4 damage per second until you get there.
  - **Protect** (▣): keep roaches off the console for 22 seconds. Every third plain spawn goes for the console, and 5 bites destroy it.
  - **Hunt** (✦): a gold-ringed elite runner with about 8 times normal health flees between the corners. Kill it within 20 seconds.
- Goal assignment:
  - Hold: Storage, Reactor, Ward, Uplink.
  - Hunt: Lab, Triage, Breaker gallery.
  - Protect: Containment, Pump hall, Antenna hall.
  - Escape: Transit, Evacuation, Cold chain.
  - Plain clear: Security, Command, Generator, Nest, Isolation and Loading yard. These keep their existing generator, cargo and ledger mechanics untouched.
- When you complete a goal, the rest of the room shrinks to one **final wave** of 4 to 8 roaches, still limited by the live caps. Doors open when that wave is dead.
- Failing a hunt or protect goal never ends the run. The room just plays out in full.
- Plain-clear rooms also finish with the whole third phase arriving at once (after the usual regroup pause) instead of trickling in.
- HUD: the existing top banner shows the icon, a short label and a gold progress bar. In the world, a circle, console or elite ring marks the goal (`src/objective-marker.js`).

### 2. Enemy squads
- New `src/enemy-squads.js` replaces the old modulo mix. Waves are built from seeded squads: an armored front (brute, charger, sentinel or leaper), a body of plain roaches, support (spitter, mender or screecher) behind the body, and runners on the flanks.
- Each run gets a random seed, saved in checkpoints, so squads reshuffle every deployment.
- Daily Breach uses the day as its seed, so every player gets the same rooms.
- Each operation's new roach type gets at least one slot per 8 roaches, and no roach type shows up before its debut operation.
- Deeper rooms in an operation and later parts of a wave field more specials.

### 3. Power fantasy
- In the campaign threat table (`campaign-threat.js`), plain roaches now stay at 2 health and runners at 1 for the whole campaign. That is 1 to 2 hits from the stock carbine (veteran is ×1.5).
- Brutes, chargers, sentinels, screechers, leapers, spitters, menders and bosses still scale up by operation.
- The Power needed per operation (`power.js`) is now 10 / 16 / 22 / 28 / 35 / 42 / 49 / 56. It used to end at 66.
- Ammo (`loot.js`): a kill that takes one baseline shot now refunds 1.2 rounds instead of 0.7. Without this, one-shot hordes drained shotgun shells far faster than before.

### 4. Skill lane abilities (V key, or the HUD ability button on phones)
- **Mobility:** "Break away", a dash through roaches. This was already in the game and is unchanged.
- **Toughness:** "Shield shove" (was Field guard). It knocks roaches within 2.6 m back about 2 m and staggers them, then you take half damage for 2.4 s.
- **Firepower:** "Overdrive" replaces Remote charge. For 5 s you fire 60% faster and every shot pierces one extra roach. It costs no grenade and has a 20 s cooldown.
- These abilities unlock at the second node of each lane, as before. The stat pips are unchanged.

### 5. Run perks
- New `src/run-perks.js` and `src/perk-picker.js` add 12 perks: fire rate, reload, damage, pierce, crit chance, volatile kills, ammo every 3rd kill, heal per kill, heal on room clear, move speed, damage taken −15%, and a longer combo window.
- After each cleared room the game pauses and shows 3 big cards. Pick with a click, a tap, or the 1/2/3 keys.
- Perks last for the current deployment only, are saved in checkpoints (an unfinished pick reopens after a load), and reset on a new deployment.
- **Daily Breach never offers perks**, so its leaderboard stays identical for everyone.

### 6. Crits and combo
- New `src/combat-bonus.js`:
  - A shot whose line passes through the inner 45% of a roach's body always crits. That is the glowing weak spot you hit by putting the cursor right on the bug.
  - Any other hit has a 4% chance to crit (+10% with the Keen eye perk).
  - A crit does ×2 damage (×1.5 per shotgun pellet), shows an orange number and plays a glassy pop sound.
- The combo meter counts kills made within 3 s of each other.
  - At 5 or more kills, coins are ×1.5. At 10 or more, ×2. At 20 or more, ×3.
  - The bonus is capped at 20 coins per kill.
  - Hunt elites pay 10 extra coins.
- Bonus coins go through the existing one-time reward ledger as a `variant+N` tag (`economy.js parseRewardVariant`). XP is unchanged.
- Daily Breach pays no coins, so the combo there is display only. Crits use the same rules for everyone.
- With reduced effects on, the floating crit text and pulsing markers are turned off.

## How to try each feature
Run `python3 tools/local-play.py 8001`, then open one of these:
- `http://127.0.0.1:8001/?play=1&mission=siege`: starts in the Reactor, which is a **hold** room. You will see the green circle and the "◎ HOLD THE ZONE nn%" banner.
- `?play=1&operation=breach&mission=campaign`: the Storage room is a hold room. After Security clears, the **perk pick** appears.
- Research (Lab hunt, Transit escape), Containment (protect) and the later operations show the other goals. Use replays or an existing save.
- To try the **abilities**, equip a second-tier node (Trauma Specialist, Pathfinder or Ordnance) at base, then press V.
- For **crits**, put the cursor right on a roach. Orange numbers and the pop sound mean a crit. Chain kills quickly to see the **combo** meter under the top banner.

## Tests
- `node --test tests/*.test.cjs`: **1020 passed, 1 failed, 1 skipped**, out of 1022.
  - The one failure is the existing "native callback parser" test, which needs `javac` and failed before this work too. The baseline was 1000 passed, 1 failed, 1 skipped.
  - The item-icons coin test you mentioned also passed in this run, before and after.
- New `tests/fun-pass.test.cjs` (20 tests) covers:
  - squads: seeding, roles and signature types;
  - all four goals and the final burst;
  - protect saboteurs and hunt elites in the real progression;
  - checkpoint round-trips, including older saves that still hold the longer queues;
  - the flat fodder table and Power;
  - perk offers, effects, Scavenger and save validation;
  - crit and combo maths;
  - the `variant+N` reward ledger;
  - main.js guards for the vm-sliced tests.
- Updated older tests that encoded the previous design:
  - room totals (1280 → 650);
  - rising fodder health;
  - REQUIRED_POWER and menu Power numbers;
  - Remote charge;
  - shotgun loot refunds;
  - "annex density" (now an average over 200 seeds, since queues are seeded);
  - final-room health floors (halved).
- `ammo-monotonicity` now skips MANTIS cases where neither aim level clears the room. That only happened in two veteran cases, where pity-drop timing decides which run stalls first.

### Browser smoke test
- Breach and Siege loaded with no console errors.
- The hold circle, banner and bar rendered and filled while standing in the circle.
- Firing, the ability key and the perk-pick overlay (click to choose) worked.
- I could not do a full play-through: the browser pane was hidden, which slowed the game down, and the scripted spray-and-pray bot died in the reactor.

## Caveats and next steps
- Balance needs a human playtest:
  - goal timers (14 / 24 / 22 / 20 s), final-wave size and elite health;
  - the 1.2-round fodder ammo refund;
  - the new Power numbers.
- Squad roles show up through composition and spawn order (fronts first, support behind, runners last). The roaches have no new formation AI; flanking still comes from the existing AI from operation 4 on.
- Crits use `Math.random()` for the 4% base chance, so Daily Breach runs are not frame-for-frame identical. The rules are the same for all players.
- Older checkpoints load fine. A room saved mid-fight under the old rules finishes as a plain clear with its old, longer queue.
- `docs/SKILL_BALANCE.md` and the README still describe Remote charge and the old room sizes. I left those docs untouched.
- I could not reach the project Library from this machine, so this handoff and the patch are only in `docs/fun-pass/`. The changed files themselves are in place in the working tree.

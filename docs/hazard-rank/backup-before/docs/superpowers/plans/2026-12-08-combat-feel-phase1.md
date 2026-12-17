# Combat feel phase 1 (combat impact) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Make hits, kills and explosions feel strong: shake, hit-pause, hit flash, kick, death animation + corpses, glowing tracers, combat light, rich explosions, damage vignette, kill sound.

**Architecture:** New pure-logic module `src/game-feel.js` (shake, hit-stop, budgets) with node tests; new `src/roach-death.js` (corpse system); visual changes in `roach.js`, `weapons.js`, `explosion.js`; wiring in `main.js`. Everything gated by `menu.settings.reducedEffects` and `quality`.

**Tech Stack:** plain ES modules, three.js r180 (vendored), node:test.

**Spec:** docs/superpowers/specs/2026-12-08-combat-feel-design.md

## Global Constraints
- No new dependencies, no asset files; everything generated in code.
- `node --test tests/*.test.cjs` stays green (except the pre-existing javac test that needs android/ sources).
- reducedEffects: no shake, no hit-pause, no flashes, no vignette pulse.
- Gameplay state (enemy.x/z, hp, timers) is never changed by feel code; hit-pause only delays the fixed-step simulation by ≤ 70 ms per event and ≤ 120 ms per second.
- Budgets by quality: particles low 48 / medium 96 / high 160; corpses 8 / 18 / 30; combat lights 0 / 1 / 2.

## Review Focus
1. Rapid fire (LMG) kills many roaches → hit-stop must not stack into a stutter (cap per second).
2. Quality switched mid-run → budgets and lights update without errors.
3. Checkpoint reload / operation restart → corpses and effects cleared (enemies list reset at main.js loadSnapshot).
4. Paused game → shake and hit-stop don't advance or leak.
5. Boss kill → corpse scale correct, telegraphs hidden on corpse.

---

### Task 1: game-feel core (shake, hit-stop, budgets)
**Files:** Create `src/game-feel.js`, Test `tests/game-feel.test.cjs`
**Produces:** `createCameraShake({random})` → `{add(trauma), update(dt)→{x,z}, reset(), setEnabled(bool)}`; `createHitStop({maxPerSecond=.12})` → `{trigger(seconds), consume(elapsed)→number, reset(), setEnabled(bool)}`; `effectBudget(quality)` → `{particles, corpses, lights}`.
- [ ] Tests: trauma clamps to 1 and decays to 0 within 1 s; offset magnitude ≤ .45; disabled → {0,0}; hit-stop consume(.016) returns 0 during stop and full elapsed after; repeated triggers capped by maxPerSecond; budgets match Global Constraints; unknown quality → medium.
- [ ] Implement, run `node --test tests/game-feel.test.cjs`, commit.

### Task 2: roach hit flash, kick and death pose
**Files:** Modify `src/roach.js`; Test `tests/game-feel.test.cjs`
**Produces:** `flashRoach(mesh, kick=1)`, `poseRoachDeath(mesh, progress)` (0..1 flip/curl/squash), `clearRoachFlash(mesh)`.
- [ ] Test with a real `createRoach` group under three in node: flash swaps materials then restores after animateRoach advances .1 s; death pose at 1 has body rotation.z ≈ π and telegraphs hidden.
- [ ] Implement, test, commit.

### Task 3: corpse system
**Files:** Create `src/roach-death.js`; Test `tests/game-feel.test.cjs`
**Produces:** `createCorpses(scene)` → `{add(mesh,{x,z,floor}), update(dt), setLimit(n), clear(), count()}`. Death anim .35 s, rest 8 s, sink 1 s then removed; over limit removes oldest.
- [ ] Tests: limit respected; corpse removed from scene after 9.4 s; clear() empties.
- [ ] Implement, test, commit.

### Task 4: tracers, particles, death burst, explosions, combat lights
**Files:** Modify `src/weapons.js` (budget setter, `deathBurst`), `src/explosion.js` (fireball, smoke, debris, scorch, shockwave, `onBurst` hook), `src/main.js` (`trace` → additive quad).
- [ ] Existing hit-feedback / explosive-barrels tests still pass; new test: `createExplosions(scene).burst` adds and fully removes all meshes after 12 s of updates.
- [ ] Implement, test, commit.

### Task 5: wiring in main.js + vignette + kill audio
**Files:** Modify `src/main.js`, `index.html` (#damage-vignette), `styles/style.css`, `src/audio.js` (`kill(variant)`, heavier `explosion`), `src/bootstrap.js` cache-bust.
- [ ] Shake on: shot (tiny), kill, player hurt, explosion (by distance). Hit-stop on kill (.045 s; boss .09 s) and explosions near player. Muzzle light on shot. Corpse handoff in `rewardEnemyKill` before mesh swap. Quality → budgets. Reset on snapshot load.
- [ ] Full suite green; commit; copy changed files to AJ's folder.

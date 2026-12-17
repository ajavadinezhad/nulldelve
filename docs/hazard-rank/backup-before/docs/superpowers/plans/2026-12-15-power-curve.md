# Power Curve Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make upgrades matter: Power number + ring, steady op curve, level/skill power, 8 tiered guns, per-op roach intros and finales.
**Architecture:** Pure modules (power.js, campaign-threat.js, field-skills.js, arsenal.js, player-level.js) hold numbers and are unit-tested in node; main.js/game-menu.js only wire them. Daily runs opt out of the new curve.
**Tech Stack:** Plain ES modules, three.js r180, node:test (.cjs tests).
**Spec:** docs/superpowers/specs/2026-12-15-power-curve-design.md

## Global Constraints
- No hard gear locks; operation unlock stays sequential.
- Daily Breach: old flat enemy curve, old horde totals, no level/track bonuses.
- Visual first: icons and numbers, no new paragraphs of text.
- New globals used inside main.js functions sliced by tests need `typeof X!=='undefined'` guards.
- Bump cache-bust (`?v=`) to power-r69 across imports.

## Review Focus
- Old save owning a cut gun (and upgrades on it) gets exactly one refund; equipped cut gun becomes carbine. Test in Task 4.
- Restoring a checkpoint keeps the higher max health (not forced to 100). Test in Task 3.
- Daily run with a stock carbine sees the old enemy health. Test in Task 2.
- Power with unknown/removed primary id falls back to carbine base. Test in Task 1.
- Remix sequences still spawn the new boss finales. Test in Task 6.

---
### Task 1: power.js
Files: create src/power.js, tests/power.test.cjs.
Produces: `operatorPower({primary,upgrades,level,learned}) -> number`, `REQUIRED_POWER` (op id -> number), `powerStatus(power,required) -> 'ready'|'risky'|'danger'`, `GUN_POWER`.
- [ ] Tests: carbine, no upgrades, level 1, no nodes -> 10; mantis + 9 upgrade levels -> 72; level 6 adds 10; 5 nodes add 15; unknown primary -> carbine base; powerStatus(66,66)='ready', (53,66)='risky', (52,66)='danger'.
- [ ] Implement, run, commit.

### Task 2: difficulty curve
Files: src/campaign-threat.js, src/progression.js, tests/campaign-threat.test.cjs.
- [ ] `encounterStats(base,rules,encounter,variant,{daily}={})`: campaign uses steep HEALTH tables (factor [1,1.4,1.8,2.3,2.8,3.3,3.9,4.5]) and bite multiplier [1,1.08,1.16,1.24,1.32,1.4,1.5,1.6]; daily uses legacy tables and bite x1.
- [ ] Zone totals: nest 180, hospital 35/62/98, freight 46/73/96, signal 40/78/122 (daily keeps legacy values).
- [ ] Update affected tests; commit.

### Task 3: level-up and track power
Files: src/player-level.js, src/field-skills.js, src/main.js, tests/player-level.test.cjs, tests/field-skills.test.cjs.
- [ ] `levelBonuses(level) -> {maxHp, damageMultiplier}` (100+5/level cap 200; +3%/level cap 1.45).
- [ ] `trackBonuses(learned) -> {maxHp, damageMultiplier, sprintMultiplier, reloadMultiplier}`; SKILL_BRANCHES names Toughness/Mobility/Firepower.
- [ ] main.js: player maxHp and gun damage use both (campaign only); restore keeps computed maxHp.
- [ ] Commit.

### Task 4: 8 guns with refund
Files: src/arsenal.js, src/economy.js, src/campaign-profile.js, src/weapon-tuning.js, tests.
- [ ] PRIMARY_WEAPONS = carbine, smg, shotgun, marksman, orison, lmg, lancet, mantis with spec damages, ascending cost/unlock.
- [ ] `refundRetiredWeapons(profileState, economyState) -> refunded coins`, idempotent.
- [ ] Commit.

### Task 5: Power UI
Files: src/game-menu.js, styles/lobby.css, src/main.js (status exposes power inputs).
- [ ] Lobby Power chip; Play tile ring class power-ready/risky/danger and bolt badge; operation card badge replaces MISSION_GEAR text.
- [ ] menu-navigation test for ring class; commit.

### Task 6: roach roster, intros, finales
Files: src/progression.js, src/main.js, src/mutation-notes.js, styles/visual-hud.css.
- [ ] Per-op first appearances per spec; boss on transit, evacuation, signal-uplink.
- [ ] Intro card on first sight (swatch + name + warning), auto-hides.
- [ ] Tests; commit.

### Task 7: upgrade looks on gun model
Files: src/weapons.js or weapon-preview.js.
- [ ] Accent tier by total upgrade levels (3/6/9). Commit.

### Task 8: verify and deliver
- [ ] Full suite (expect only the 2 known env failures), bump cache-bust, write files to AJ's folder, patch to project files.

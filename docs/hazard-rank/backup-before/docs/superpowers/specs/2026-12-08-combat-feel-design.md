# NullDelve combat feel and graphics upgrade: design

Date: 2026-12-08 · Requested by AJ · Direction chosen: **Mix: dark mood, punchy fights**

## Intent
AJ asked for a major upgrade focused on graphics and game feel. AJ chose a mix: moody, darker lighting while exploring, with crisp and strong feedback in fights (snappy, readable, bold). It has to keep running well on phones (Android WebView), so every effect is budgeted and scales with the existing Low/Medium/High quality setting.

## Goals
- Every hit, kill and explosion gives clear, satisfying feedback (visual, camera, audio).
- Exploration feels darker and tenser (pools of light, shadowed corners), but roaches, the player and hazards always stay readable on a small screen. Operations get distinct colour identities.
- No frame-rate regression on Medium (phone default). Effects respect `reducedEffects` (shake, flashes and hit-pause off).

## Non-goals
- No new gameplay, balance, enemies, levels or UI redesign.
- No external models, textures or audio files: everything stays generated in code (keeps the app small and offline).
- No bundler or npm; three.js r180 stays as vendored.

## Anti-goals (fails even if it "works")
- Screen shake or flashes that make aiming harder or cause discomfort.
- Gore or particles that hide roaches or the fog-of-war edge.
- Hit-pause that makes the game feel laggy or eats input.

## Approaches considered
1. **Post-processing stack (EffectComposer, bloom, colour grade pass) everywhere.** Best looking, but full-screen passes are expensive on mid-range phones. Rejected as the default.
2. **Cheap in-scene effects + post-processing only on High.** Pooled particles, additive glow sprites, a few point lights, camera shake, hit-pause in the fixed stepper; bloom/grade pass only on High. **Chosen**: most of the punch at little GPU cost.
3. **Pre-baked sprite sheets/sound samples.** Richer art, but adds assets and breaks the "everything generated" rule. Rejected.

## Design (three phases, shipped and checked one at a time)

### Phase 1: combat impact
- New `src/game-feel.js`: camera shake (trauma model, capped, decays fast), hit-pause (40–70 ms on kills and big hits, never on input), damage vignette pulse. Pure logic with node tests.
- Enemy hit flash (brief white/emissive tint) and small knockback along the shot direction.
- Death animation for roaches (flip, legs curl, quick sink) and a corpse that fades after ~8 s, pooled and capped (e.g. 24 on Medium, 12 on Low).
- Tracers: thicker additive quads with a fading glow instead of 1px lines; muzzle flash gets a short point light on Medium/High.
- Explosions: flash, fireball sprites, smoke, debris chunks, scorch decal, strong shake; replaces the single ring in `explosion.js`.
- Particle pool shared and capped per quality level.

### Phase 2: lighting and mood
- ACES tone mapping, lower ambient light, and per-operation colour palettes: darker base, warm/cold light pools from ceiling fixtures, flickering and alarm lights.
- Readability in the dark: a soft light around the player, faint glowing eyes/rim tint on roaches, hazards keep emissive accents.
- Fights light up the scene: muzzle flashes and explosions throw real light briefly, so combat pops against the dark.
- Pooled dynamic lights (max 2–4 by quality) for muzzle flashes, explosions, alarm beacons.
- Emissive fixtures get additive glow sprites; real bloom pass only on High.

### Phase 3: audio
- Layered per-weapon gunshots (transient + body + tail), roach death crunch and hit thuds, explosion sub-rumble and debris, low-health heartbeat, combat intensity layer in the ambience during waves. Still synthesized in `audio.js`, voice cap kept.

## Constraints
- Tests: `node --test tests/*.test.cjs` stays green; new modules get tests.
- Bump the cache-bust string in `src/bootstrap.js` per release.
- Medium on a phone must hold frame rate; Low disables lights, shake strength halved, fewer particles.

## Left to the builder
Exact tuning numbers, pool sizes and colours, decided during playtesting with AJ.

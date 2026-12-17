# Power curve: upgrades matter for beating levels (design)

Approved by AJ, 2026-12-15 ("yeah do it"; gun card: trim to 8 with refunds).

## Intent
Later operations should effectively require upgrading. Any unlocked operation can always be started (no gear lock), but an under-powered operator will usually lose. Leveling, skills and guns must feel like real power. AJ's standing rules: easy to learn, not complex, visual over text.

## Goals / non-goals / anti-goals
- Goals: one readable Power number; a steady op 1 to 8 difficulty climb; level-ups that add health and damage; skill tracks that add raw power; 8 clearly tiered guns; one new roach type introduced per operation with a picture; each operation ends in a boss or last stand.
- Non-goals: new maps or layouts; changing puzzles; changing the sequential operation unlock; Daily Breach balance (stays equal-footing stock loadout on the old flat curve).
- Anti-goals: hard gear locks; walls of text; breaking existing saves or double-refunding.

## Approaches considered
1. **Power number + recommended Power per operation (picked).** One number, colored ring on Play. Simple and visual.
2. RPG enemy levels with under-level damage falloff. More systems to learn; rejected.
3. Silent steeper tuning only. Players lose without knowing why; rejected.

## Design
- **Power** (src/power.js): gun base (carbine 10, smg 14, shotgun 16, marksman 18, orison 24, lancet 24, mantis 26, lmg 36) + 4 per upgrade level on the equipped gun (max 9 levels) + 2 per operator level above 1 + 3 per learned skill node. Required: breach 10, command 18, research 26, containment 34, nest 42, hospital 50, freight 58, signal 66. Status: ready (>= required, green), risky (>= 80%, amber), danger (red).
- **Lobby**: a Power chip (bolt icon + number) beside level and coins; Play tile gets a colored ring and a small "bolt current / needed" badge. Operation map card shows the same badge instead of the old "Upgrade advised" text.
- **Difficulty curve** (campaign threat): enemy health scales by stage with factor [1,1.4,1.8,2.3,2.8,3.3,3.9,4.5] (explicit integer tables); bite damage x[1,1.08,1.16,1.24,1.32,1.4,1.5,1.6]. Horde totals rise steadily per operation (Nest, Hospital, Freight, Signal zones enlarged). Daily runs keep the old curve and totals.
- **Level-ups**: max health 100 + 5 per level above 1 (cap 200); gun damage +3% per level above 1 (cap +45%). Campaign only.
- **Skill tracks**: branches shown as Toughness (Medicine nodes), Mobility, Firepower (Demolition nodes), with pips. Every learned node also adds a track bonus regardless of the equipped specialization: Toughness +8 max health, Firepower +5% gun damage, Mobility +3% sprint and 3% faster reload (reload floor stays 0.5s).
- **Guns**: keep carbine, smg, shotgun, marksman, orison, lancet, mantis, lmg (LMG is the top gun: it holds up best in big swarms), with ascending cost/unlock and per-shot damage raised for later guns (marksman 5, orison 1.5, lmg 1.5, lancet 5, mantis 9). Cut hush, scattergun, kestrel, jackal, vesper: on load, owned cut guns are removed and their price plus upgrade spend is refunded once; equipped cut gun falls back to carbine. Upgrade stars recolor and add parts to the gun model (3+ bronze, 6+ silver, 9 gold).
- **Roach roster per operation**: breach worker+runner, command brute+Matriarch, research charger, containment sentinel, nest screecher, hospital leaper, freight spitter, signal mender. First sight of a type shows a one-picture intro card (roach swatch, name, one short warning).
- **Finales**: boss Matriarch added to the last zone of Research (transit), Containment (evacuation) and Dead Signal (uplink); Breach keeps the Storage ambush last stand.

## Left to the builder
Exact CSS, icon drawing, card timing, and test updates for retuned numbers.

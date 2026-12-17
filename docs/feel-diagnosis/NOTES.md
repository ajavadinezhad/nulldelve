# Feel diagnosis (2026-12-17, build twinstick-r73)

Read-only playtest by scripted bot in headless Chrome on the real GPU (Radeon 780M), via tools/local-play.py.
Desktop 1280x720 keyboard+mouse; phone 844x390 touch sticks. Raw event logs: boot1.out, breach.out, phoneboot.out.

Caveats: the bot aims perfectly, so fights are easier than for a human. In the Breach run I skipped the crate
puzzle and the Archive cipher in code to reach the fights; the relays and both fights were played for real.

## Numbers
- Taps from menu to control: 1 (Deploy). New player lands in Boot Camp.
- Load -> first shot: 13s (desktop, at Boot Camp targets); 11s phone.
- Load -> first live roach: 48s desktop / 54s phone (Boot Camp step 6 of 8).
- Load -> first kill: 49s.
- Boot Camp: 6 roaches total, sent in waves of 3/2/1 with 6s "NEXT WAVE" countdowns. 70s to finish.
- Breach (op 1): 22 roaches in the whole op (audit tool: 2.7-4.6 min, 187 tiles walked). Before the first
  fight it needs a 2-crate push puzzle, the Archive glyph cipher and the timed relay run.
- Breach fights: Security purge, 8 roaches in 8s; Storage, 14 roaches in ~17s. Player HP never dropped below 100.
- Peak roaches visible on screen at once: 2 (desktop Boot Camp and Breach), 1 (phone).
- Time with zero roaches on screen: ~85% of the first 3 minutes (Boot Camp: 0 roaches until 48s, swarm 47-69s).
- Text pop-ups in the first 3 min: 8 Boot Camp cards + 7 toasts + 1 perk modal + ~20 wave/countdown banners.
- Systems put in front of the player in 5 min: move, aim/fire, reload, crate push/pull, supplies, medkit,
  V ability, doors/E, relays, glyph cipher, salvage coins, XP, combo, perks, hold-zone objective, minimap, camera leads (20).
- Death: "Operation failed" card with Restart checkpoint / Retry / Main menu. No stats, no progress kept on screen.
- Win: "Sector secured" + 2 lines of story + Daily unlock. Coins/XP/rank only under a collapsed "Run details".
- FPS: uncapped headless, ~100 fps average over Breach, p95 frame 22ms. Not the problem. No console errors.

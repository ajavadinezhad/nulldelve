# Level select: "Mission deck" redesign (levelselect-r75)

Not committed. Backups of every touched file (pre-change): `/tmp/nulldelve-levelselect-backup/` (same relative paths).

## What changed
- `src/campaign-map.js`: the SVG atlas map is gone. `createCampaignMap({selected,onSelect,completed})` now returns
  `section.campaign-strip` with 11 `button.campaign-tile` (number, per-op icon, name only when unlocked,
  green check when completed, lock icon and no name when locked). Same contract, `disabled` locks, aria-labels,
  `data-focus-key="operation-<id>"`. Arrow keys / Home / End move focus along unlocked tiles; on phones the
  selected tile is scrolled into view.
- `src/game-menu.js` `drawCampaignMap()`: new `.mission-deck` grid = strip + `.deck-hero` (mission preview art,
  `OP 03` tag, huge name, Power and Personal best chips, Cleared chip) + `.deck-side` (3 skull difficulty tiles
  still backed by the `operation-difficulty` radios, Remix toggle when cleared, loadout card, big Deploy, Armory).
  Header gets a `2 / 11` progress readout + bar; title shows "DESCENT" on phones.
- `styles/hazard.css`: appended "LEVEL SELECT: Mission deck" section (desktop ≥900px two columns + strip; phone
  strip → hero → difficulty → pinned Deploy/Armory, loadout card hidden on phones).
- `tests/campaign-map.test.cjs`: rewritten for the tile markup (kept the 11-ops / locks / focus-key / onSelect /
  no-placeholder assertions, added tile content, locked-no-name and arrow-key tests).
  `tests/menu-navigation.test.cjs` passes unchanged.
- Cache revision bumped `action-rooms-r74` → `levelselect-r75` in `index.html`, `src/*.js`, `styles/*` (docs left as-is).

## Verification
- `node --test tests/*.test.cjs`: 1059 tests, 1057 pass, 1 skipped, 1 fail (native-auth javac, pre-existing).
- Screenshots via `tools/local-play.py 8013` + headless Chrome, with 2 operations cleared:
  `docs/level-select/desktop.png` (1440×900), `docs/level-select/phone.png` (390×844).

## Not done / notes
- No roach-count chip: there is no per-operation enemy count data, so it was left out.
- Breach/Command/Research/Containment share the same "campaign" preview picture (existing `mission-previews.js`
  behaviour); giving each its own render would be a follow-up.

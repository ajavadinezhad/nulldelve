/**
 * Puzzle audit (Dec 18): in Hive Spread every door is open, so most of the old puzzles and
 * errands no longer gate anything. Many were dead ends (their prompt did nothing because the
 * room wave they waited for never launches) or belonged to a neighbouring operation that shares
 * the map. To keep the floor calm, each operation keeps only its real machine puzzle(s); every
 * other device is hidden and cannot be used. Daily Breach, Siege, Nest modes and Boot Camp
 * never use Hive Spread, so they keep everything.
 *
 * A kept puzzle would crack the Heart's shield and burn its room's goo (see hive-world.js).
 * Crate-and-plate puzzles are switched off in main.js (syncHiveCrates).
 */
// Second cut (AJ, Dec 18: "destroying nests and more enemies is better"): no puzzle stays.
// The table is kept so a puzzle can be brought back to one operation by adding it here.
const KEEP=Object.freeze({});
/** Operations that keep a puzzle in Hive Spread (the others are pure nest-burning). */
export const HIVE_PUZZLE_OPERATIONS=Object.freeze(Object.keys(KEEP));
/** True when Hive Spread is on for this operation (the progression carries a hive). */
export function hivePuzzlesActive(state){return !!state?.hive&&typeof state.hive==='object';}
/** Does this device stay in the world during a Hive Spread run of `operation`? */
export function hiveKeepsDevice(device,operation){
 if(!device)return false;const keep=KEEP[operation];if(!keep)return false;
 return keep.kinds.includes(device.kind)||(!!device.task&&keep.tasks.includes(device.task));
}
/** The Breach crate-and-plate puzzle stays only in Breach. */
export function hiveKeepsPlate(){return false;}
/** Visible and usable: always outside Hive Spread, else only the kept puzzles. */
export function deviceInPlay(device,state){return !hivePuzzlesActive(state)||hiveKeepsDevice(device,state.hive.operation);}

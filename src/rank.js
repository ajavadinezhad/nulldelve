import {playerLevel} from './player-level.js';
/**
 * Rank up, pick 1 of 2. Ten ranks earned with operation XP (same curve as the old levels).
 * At ranks 2-10 the player keeps ONE of TWO big unlocks. Picks are permanent for the profile
 * and can be swapped for free at base (Armory → Rank). Daily Breach never applies rank unlocks.
 */
export const MAX_RANK=10;
const option=(id,name,text,icon)=>Object.freeze({id,name,text,icon});
export const RANK_PATH=Object.freeze([
 {rank:2,options:[option('turret','Auto-turret','A turret floats beside you and shoots the nearest roach.','turret'),option('grenades','Grenade pack','+2 grenades every operation and a 35% bigger blast.','grenade')]},
 {rank:3,options:[option('shove','Shield shove','V knocks roaches back, then you take half damage.','shield'),option('dash','Dash','V dashes you far through the swarm.','dash')]},
 {rank:4,options:[option('drone','Medic drone','A drone slowly heals you in every fight.','drone'),option('secondwind','Second wind','Once per operation you get back up at half health.','heart')]},
 {rank:5,options:[option('fire','Fire rounds','Every hit sets roaches on fire.','fire'),option('shock','Shock rounds','Every hit zaps 2 nearby roaches.','shock')]},
 {rank:6,options:[option('drum','Drum mags','+50% magazine on every gun.','mag'),option('fasthands','Fast hands','At 3+ combo every kill refills your magazine.','reload')]},
 {rank:7,options:[option('mines','Proximity mines','Mines drop at your feet in fights and blow up roaches.','mine'),option('decoy','Decoy beacon','When hurt, a beacon pulls roaches away from you.','decoy')]},
 {rank:8,options:[option('overdrive','Overdrive','V also fires 60% faster with piercing shots for 5s.','bolt'),option('crits','Bigger crits','Critical hits deal ×3 damage.','crit')]},
 {rank:9,options:[option('secondgun','Second gun','Your sidearm becomes a VX9 SMG.','gun'),option('plate','Armor plate','Start every operation with a 50-point armor plate.','plate')]},
 {rank:10,options:[option('nuke','Gold + Nuke','Gold operator skin. Frag grenades become nukes.','nuke'),option('swarm','Gold + Swarm','Gold operator skin. Two extra mini turrets.','swarm')]},
].map(step=>Object.freeze({...step,options:Object.freeze(step.options)})));
const OPTION_IDS=new Map(RANK_PATH.flatMap(step=>step.options.map(item=>[item.id,step.rank])));
export function rankStep(rank){return RANK_PATH.find(step=>step.rank===Number(rank))??null;}
export function rankOption(id){for(const step of RANK_PATH){const found=step.options.find(item=>item.id===id);if(found)return found;}return null;}
/** Rank from total XP: old operator level, capped at 10 (old level 12 players are rank 10). */
export function rankFromXP(totalXP=0){
 const level=playerLevel(totalXP),rank=Math.min(MAX_RANK,level.level),max=rank>=MAX_RANK;
 return {rank,xp:max?level.next:level.xp,next:level.next,max};
}
/** Keep only one valid pick per rank 2-10: {"2":"turret","3":"dash"}. */
export function normalizeRankPicks(value){
 const picks={};if(!value||typeof value!=='object'||Array.isArray(value))return picks;
 for(const step of RANK_PATH){const id=value[step.rank]??value[String(step.rank)];if(typeof id==='string'&&OPTION_IDS.get(id)===step.rank)picks[step.rank]=id;}
 return picks;
}
/** Ranks the player has reached but not picked yet, lowest first. */
export function pendingRankPicks(picks={},rank=1){const valid=normalizeRankPicks(picks);return RANK_PATH.filter(step=>step.rank<=rank&&!valid[step.rank]).map(step=>step.rank);}
/** Take one side of a reached rank (also used for a free swap at base). */
export function chooseRankPick(picks={},rank,id,currentRank=1){
 const step=rankStep(rank);if(!step)return {ok:false,message:'That rank has no unlock.'};
 if(step.rank>currentRank)return {ok:false,message:`Reach rank ${step.rank} first.`};
 const pick=step.options.find(item=>item.id===id);if(!pick)return {ok:false,message:'That unlock is not on this rank.'};
 return {ok:true,picks:{...normalizeRankPicks(picks),[step.rank]:pick.id},message:`${pick.name} unlocked.`};
}
export function otherRankSide(rank,id){const step=rankStep(rank);return step?.options.find(item=>item.id!==id)??null;}
const NONE=Object.freeze({turrets:0,turretRate:1,bonusGrenades:0,grenadeRadius:1,ability:null,medicDrone:false,secondWind:false,rounds:null,magMultiplier:1,fastHands:false,mines:false,decoy:false,overdrive:false,critMultiplier:null,secondGun:false,armorPlate:0,gold:false,nuke:false});
/** What the current picks do in a fight. Daily Breach gets none of it. */
export function rankEffects(picks={},{daily=false}={}){
 if(daily)return NONE;const has=new Set(Object.values(normalizeRankPicks(picks)));
 return Object.freeze({
  turrets:(has.has('turret')?1:0)+(has.has('swarm')?2:0),turretRate:has.has('swarm')?1.35:1,
  bonusGrenades:has.has('grenades')?2:0,grenadeRadius:(has.has('grenades')?1.35:1)*(has.has('nuke')?1.8:1),
  ability:has.has('shove')?'shove':has.has('dash')?'dash':null,
  medicDrone:has.has('drone'),secondWind:has.has('secondwind'),
  rounds:has.has('fire')?'fire':has.has('shock')?'shock':null,
  magMultiplier:has.has('drum')?1.5:1,fastHands:has.has('fasthands'),
  mines:has.has('mines'),decoy:has.has('decoy'),
  overdrive:has.has('overdrive'),critMultiplier:has.has('crits')?3:null,
  secondGun:has.has('secondgun'),armorPlate:has.has('plate')?50:0,
  gold:has.has('nuke')||has.has('swarm'),nuke:has.has('nuke')
 });
}
/** Existing field-ability ids: no pick keeps the short basic break-away. */
export function rankAbilitySkill(effects){return effects?.ability==='shove'?'surgeon':effects?.ability==='dash'?'pathfinder':'none';}
/** 24×24 stroke icons for the rank cards (drawn, no text needed). */
export const RANK_GLYPHS=Object.freeze({
 turret:'M4 19h16M7 19v-5h10v5M12 14V9h7M9 6h6',grenade:'M12 9a6 6 0 1 0 .01 0zM12 9V5h3M15 5l2-2',shield:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',
 dash:'M3 12h11M3 7h7M3 17h7M14 6l6 6-6 6',drone:'M4 8h5M15 8h5M6.5 8v2M17.5 8v2M8 12h8l-2 5h-4zM12 12V9',heart:'M12 20S4 15 4 9.5A4 4 0 0 1 12 8a4 4 0 0 1 8 1.5C20 15 12 20 12 20zM9 12.5h6M12 9.5v6',
 fire:'M12 21c-4 0-6-3-6-6 0-4 4-6 4-10 3 2 4 4 4 6 1-1 2-2 2-3 2 2 2 4 2 7 0 3-2 6-6 6z',shock:'M13 2 5 14h6l-2 8 8-12h-6z',mag:'M8 3h8v18H8zM8 8h8M8 13h8',
 reload:'M20 12a8 8 0 1 1-3-6.3M20 4v5h-5',mine:'M4 16h16v3H4zM7 16l2-4h6l2 4M12 12V8',decoy:'M12 6v15M8 21h8M6 6a8 8 0 0 1 12 0M9 9a4 4 0 0 1 6 0',
 bolt:'M13 2 4 14h7l-1 8 9-12h-7z',crit:'M12 2v6M12 16v6M2 12h6M16 12h6M12 9.5a2.5 2.5 0 1 0 .01 0z',gun:'M3 10h14l2-2h2v4h-4v2h-3l-1 5H9l1-5H3z',
 plate:'M5 4h14v8c0 5-3 7-7 9-4-2-7-4-7-9zM5 10h14',nuke:'M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0M12 10 9 4a9 9 0 0 1 6 0zM10.3 13 4 15a9 9 0 0 0 3 5zM13.7 13l6.3 2a9 9 0 0 1-3 5z',
 swarm:'M3 19h6M5 19v-3h2v3M15 19h6M17 19v-3h2v3M9 11h6M11 11V8h2v3',lock:'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z'
});

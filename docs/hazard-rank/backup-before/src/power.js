/** One readable Power number: gun + its upgrades + operator level + learned skills. */
// Value follows practical campaign strength: the belt-fed LMG is the late-game workhorse;
// precision rifles are armor specialists that run short of ammunition against swarms.
export const GUN_POWER=Object.freeze({carbine:10,smg:14,shotgun:16,marksman:18,orison:24,lancet:24,mantis:26,lmg:36});
// Fun pass: fodder no longer scales, so each step asks for less; armored threats still need upgrades.
export const REQUIRED_POWER=Object.freeze({breach:10,command:16,research:22,containment:28,nest:35,hospital:42,freight:49,signal:56});
const tier=value=>Number.isFinite(value)?Math.max(0,Math.min(3,Math.floor(value))):0;
export function operatorPower({primary='carbine',upgrades={},level=1,learned=[]}={}){
 const gun=GUN_POWER[primary]??GUN_POWER.carbine;
 const upgradeLevels=tier(upgrades?.damage)+tier(upgrades?.magazine)+tier(upgrades?.reload);
 const levels=Number.isFinite(level)?Math.max(0,Math.floor(level)-1):0;
 const nodes=Array.isArray(learned)?new Set(learned).size:0;
 return gun+4*upgradeLevels+2*levels+3*nodes;
}
export function powerStatus(power,required){
 if(!Number.isFinite(power))return 'danger';
 if(power>=required)return 'ready';
 return power>=required*.8?'risky':'danger';
}

/**
 * Field weapons: guns found during a run.
 *
 * Some room chests drop a weapon case. Walking over it puts that gun in your second
 * slot (Swap / 2 / Y on a pad), so you carry two primaries for the rest of the
 * operation. Field weapons are a loan: they never replace your Armory gun.
 * Includes the HAMMER launcher, whose shots explode where they land.
 */
import {primaryWeapon} from './arsenal.js?v=gunswap-r95';
export const HAMMER=Object.freeze({id:'hammer',name:'HAMMER Launcher',capacity:4,reload:2.4,interval:.75,baseDamage:2,range:16,stagger:.35,pellets:1,spread:0,model:'marksman',explosive:Object.freeze({radius:2.2,damage:3}),reserve:16});
export const FIELD_RESERVE_UNITS=130;
export const FIELD_GUN_IDS=Object.freeze(['hammer','shotgun','lmg','marksman','lancet','smg','orison','mantis']);
/** Stats for a field gun id (armory guns at no upgrades, or the HAMMER). */
export function fieldGun(id){
 if(id==='hammer')return {...HAMMER,explosive:{...HAMMER.explosive}};
 const base=primaryWeapon(id);if(!base||base.id!==id)return null;
 // About 130 damage units in reserve for every field gun: no gun arrives starved or overloaded.
 const reserve=Math.max(base.capacity,Math.round(FIELD_RESERVE_UNITS/Math.max(1,(base.baseDamage??1)*(base.pellets??1))));
 return {...base,model:id,reserve};
}
/**
 * Hive Spread knows how many room chests a run has, so it plans the weapon cases instead of
 * rolling one in three (which left short operations with none, or long ones with four):
 * one case in the first half, and a second in the second half when there are six or more chests.
 */
export function fieldGunPlanned(seed,index,total){
 if(!Number.isInteger(index)||!Number.isInteger(total)||total<1||index<0||index>=total)return false;
 const half=Math.ceil(total/2),first=hash(`${seed}|plan|a`)%half;
 if(index===first)return true;
 return total>=6&&index===half+hash(`${seed}|plan|b`)%(total-half);
}
const hash=text=>[...String(text)].reduce((h,c)=>(Math.imul(h,31)+c.charCodeAt(0))>>>0,2166136261);
/** Whether a cleared room drops a weapon case (about one room in three, seeded), and which gun. */
export function fieldGunDrop(seed,zoneId,{exclude=[],stage=1,plan=null}={}){
 const h=hash(`${seed}|gun|${zoneId}`);
 if(plan){if(!fieldGunPlanned(seed,plan.index,plan.total))return null;}
 else if(h%3!==0)return null;
 // The HAMMER and heavier guns get likelier deeper in the campaign.
 const pool=FIELD_GUN_IDS.filter(id=>!exclude.includes(id)&&(stage>=3||!['mantis','lmg'].includes(id)));
 return pool.length?pool[(h>>>3)%pool.length]:null;
}

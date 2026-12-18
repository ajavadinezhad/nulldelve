import {PACK_SUPPLIES} from './level-pack.js?v=hordetop-r83';
/** Two finite medical-security supply allotments on the hospital's required route. */
/** `scale` (Daily Breach scarce ammo, rules.pickupScale) shrinks the allotment before the reserve caps apply. */
export function grantHospitalAmmo(weapons,budget=64,{scale=1}={}){
 const primary=weapons.rifle,pistol=weapons.pistol,value=Math.max(1,(primary.baseDamage??primary.damage??1)*(primary.pellets??1)),ratio=supplyScale(scale);
 const rifleGain=Math.min(Math.floor(Math.ceil(Math.max(64,Math.min(80,Number.isFinite(budget)?budget:64))/value)*ratio),Math.max(0,300-primary.reserve)),pistolGain=Math.min(Math.floor(18*ratio),Math.max(0,Math.min(150-pistol.reserve,36-pistol.reserve-(pistol.ammo??0))));
 primary.reserve+=rifleGain;pistol.reserve+=pistolGain;return {rifle:rifleGain,pistol:pistolGain};
}

/** Communications allotments use the same conservative budget as Hospital. */
export function grantSignalAmmo(weapons,options){return grantHospitalAmmo(weapons,64,options);}
function supplyScale(scale){const value=Number(scale);return Number.isFinite(value)&&value>0&&value<1?value:1;}

/** Small, finite caches on the approach to later encounters, not deployment gifts.
 * These use the ordinary floor pickup renderer and remain in checkpoint loot.
 */
export const ENCOUNTER_SUPPLIES=Object.freeze([
 {id:'staging-maintenance',operation:'command',x:12,z:52,after:'command',before:'generator'},
 {id:'staging-coolant',operation:'research',x:62,z:52,after:'reactor',before:'transit'},
 {id:'staging-evac',operation:'containment',x:92,z:52,after:'containment',before:'evacuation'},
 {id:'staging-decoder',operation:'nest',x:61,z:12,task:'nestRelay',before:'nest'},
 {id:'staging-surgery',operation:'hospital',x:136,z:36,after:'hospital-ward',before:'hospital-isolation'},
 {id:'staging-dispatch',operation:'freight',x:189,z:29,after:'freight-yard',before:'freight-cold'},
 {id:'staging-transmitter',operation:'signal',x:237,z:34,after:'signal-relay',before:'signal-uplink'},
 ...PACK_SUPPLIES,
].map(Object.freeze));
export function stageEncounterSupplies(loot,{operation,progression,player,weapons,solid=()=>false,lineOfSight=()=>true,ammoScale=1}={}){
 if(!loot||!player||!progression||!weapons?.rifle)return [];
 const zones=progression.zones??[],tasks=progression.operationTasks??{};
 if(zones.some(zone=>zone.status==='active'))return [];
 const claims=loot.supplyClaims??(loot.supplyClaims=[]),added=[];
 for(const cache of ENCOUNTER_SUPPLIES){
  if(cache.operation!==operation||claims.includes(cache.id)||Math.hypot(player.x-cache.x,player.z-cache.z)>6)continue;
  if(cache.after&&zones.find(zone=>zone.id===cache.after)?.status!=='cleared')continue;
  if(zones.find(zone=>zone.id===cache.before)?.status!=='dormant')continue;
  if(cache.task&&!tasks[cache.task]?.linked)continue;
  const points=Array.from({length:12},(_,i)=>({x:cache.x+Math.cos(i*Math.PI/6)*1.1,z:cache.z+Math.sin(i*Math.PI/6)*1.1}));
  const point=points.find(p=>!solid(p.x,p.z,.38)&&lineOfSight(player.x,player.z,p.x,p.z)&&!loot.drops.some(d=>Math.hypot(p.x-d.x,p.z-d.z)<.6));
  if(!point)continue;
  // Only twelve unmodified damage-units: high-damage guns receive fewer rounds.
  // No cash, instant reload, full heal, or inventory refill is awarded here.
  const value=Math.max(1,(weapons.rifle.baseDamage??1)*(weapons.rifle.pellets??1));
  const ammo={id:cache.id+'-ammo',kind:'ammo',...point,amount:0,rifle:Math.max(1,Math.floor(Math.ceil(12/value)*supplyScale(ammoScale))),pistol:0};
  loot.drops.push(ammo);added.push(ammo);claims.push(cache.id);
  // Recovery aid only when actually hurt; at most eight health, once per cache.
  if(player.hp>0&&player.hp<player.maxHp*.65){
   const healing=points.find(p=>!solid(p.x,p.z,.38)&&lineOfSight(player.x,player.z,p.x,p.z)&&Math.hypot(p.x-point.x,p.z-point.z)>.65&&!loot.drops.some(d=>Math.hypot(p.x-d.x,p.z-d.z)<.6));
   if(healing){const drop={id:cache.id+'-health',kind:'health',...healing,amount:8,rifle:0,pistol:0};loot.drops.push(drop);added.push(drop);}
  }
 }
 return added;
}

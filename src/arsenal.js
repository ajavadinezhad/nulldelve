/** Primary weapons share the rifle equipment slot and its reserve ammunition. */
export const PRIMARY_WEAPONS=Object.freeze([
 {id:'carbine',name:'MK4 Carbine',capacity:30,reload:1.7,interval:.11,baseDamage:1,range:18,stagger:0,pellets:1,spread:0,cost:0,description:'Balanced accuracy and sustained fire.'},
 {id:'smg',name:'VX9 SMG',capacity:36,reload:1.6,interval:.065,baseDamage:1,range:15,stagger:.04,pellets:1,spread:0,cost:220,description:'Compact automatic weapon with a high rate of fire.'},
 {id:'shotgun',name:'BREACH-12 Shotgun',capacity:6,reload:2.2,interval:.75,baseDamage:1,range:10,stagger:.22,pellets:5,spread:.22,cost:300,description:'Five-pellet close-range blast. Slow fire and limited magazine.'},
 {id:'marksman',name:'SABLE DMR',capacity:10,reload:2.1,interval:.48,baseDamage:5,range:28,stagger:.18,pellets:1,spread:0,cost:450,description:'Scoped rifle. High single-shot damage and long reach.'},
 {id:'orison',name:'ORISON Burst Carbine',capacity:24,reload:1.9,interval:.28,burstCount:3,burstInterval:.075,baseDamage:1.5,range:20,stagger:.03,pellets:1,spread:0,cost:680,unlockAfter:'command',description:'Three-round controlled bursts. Each round uses ammunition; a deliberate recovery separates bursts.'},
 {id:'lancet',name:'LANCET Penetration Rifle',capacity:8,reload:2.1,interval:.5,baseDamage:5,range:26,stagger:.1,pellets:1,spread:0,pierce:2,pierceMultiplier:.6,cost:800,unlockAfter:'research',description:'Pierces two aligned creatures; the second takes 60% damage. Eight rounds, slow follow-up; walls and barrels stop the shot.'},
 {id:'mantis',name:'MANTIS AMR',capacity:5,reload:3.3,interval:.95,baseDamage:9,range:32,stagger:.3,pellets:1,spread:0,cost:1100,unlockAfter:'containment',description:'Heavy single-shot precision for armored mutations. Five rounds, slow follow-up and a lengthy reload.'},
 {id:'lmg',name:'M60 WARDEN LMG',capacity:60,reload:3.6,interval:.085,baseDamage:1.5,range:21,stagger:0,pellets:1,spread:0,cost:1300,unlockAfter:'nest',description:'Heavy automatic weapon. Large belt box and slow reload.'},
].map(Object.freeze));
/** Retired in the power-curve update. Owned copies are refunded once (price + upgrades) on profile load. */
export const RETIRED_WEAPONS=Object.freeze({hush:380,scattergun:520,kestrel:820,jackal:780,vesper:1150});
export function primaryWeapon(id){return PRIMARY_WEAPONS.find(w=>w.id===id)??PRIMARY_WEAPONS[0];}
/** Deterministic fan in radians. The central pellet follows the exact aim direction. */
export function shotDirections(dx,dz,profile){const length=Math.hypot(dx,dz);if(length<.001)return [];const base=Math.atan2(dz,dx),count=Math.max(1,Math.min(9,Math.floor(profile?.pellets??1))),spread=Math.max(0,Math.min(.8,profile?.spread??0));return Array.from({length:count},(_,i)=>{const angle=base+(count===1?0:(i/(count-1)-.5)*spread);return {x:Math.cos(angle),z:Math.sin(angle)};});}
export function primaryReserve(id){return id==='lancet'?24:id==='orison'?48:id==='mantis'?20:id==='shotgun'?12:id==='smg'?90:id==='marksman'?36:id==='lmg'?120:60;}

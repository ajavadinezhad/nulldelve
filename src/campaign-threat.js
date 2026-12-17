/** Authored opposition, independent of owned equipment and player health. */
const stages=[
 ['security','storage'],['command','generator'],['lab','reactor','transit'],
 ['containment','evacuation'],['nest'],
 ['hospital-triage','hospital-ward','hospital-isolation'],
 ['freight-pumps','freight-yard','freight-cold'],['signal-yard','signal-relay','signal-uplink'],
 ['canteen-hall','canteen-kitchen','canteen-dining','canteen-dock'],['dorm-bunks','dorm-showers','dorm-laundry','dorm-rec'],['office-cubicles','office-boardroom','office-server','office-roof']
];
// Explicit integer breakpoints prevent +5% from doubling a one-health runner.
// Daily Breach keeps this flat curve so every operator meets it with stock gear.
const FLAT={normal:[2,2,3,3,4,4,5,5,5,6,6],runner:[1,1,1,2,2,2,3,3,3,3,4],brute:[6,7,8,9,10,12,13,14,15,16,17],charger:[8,8,9,10,11,13,14,15,16,17,18],sentinel:[14,14,15,17,19,21,23,25,27,29,31],screecher:[10,10,11,12,13,15,16,17,18,19,20],leaper:[7,7,8,9,10,11,12,13,14,15,16],spitter:[6,6,7,8,9,10,11,12,13,14,15],mender:[8,8,9,10,11,12,13,14,15,16,17],boss:[24,28,32,36,40,44,48,52,56,60,64]};
// Campaign power curve. Plain roaches stay 1-2 hits for a stock gun all campaign
// (power fantasy); armored and special mutations keep scaling x[1..4.5] by operation,
// so later operations still reward upgraded guns, levels and skills (power.js).
const STEEP={normal:[2,2,2,2,2,2,2,2,2,2,2],runner:[1,1,1,1,1,1,1,1,1,1,1],brute:[6,8,11,14,17,20,23,27,30,33,36],charger:[8,11,14,18,22,26,31,36,40,44,48],sentinel:[14,20,25,32,39,46,55,63,70,77,84],screecher:[10,14,18,23,28,33,39,45,50,55,60],leaper:[7,10,13,16,20,23,27,32,35,38,41],spitter:[6,8,11,14,17,20,23,27,30,33,36],mender:[8,11,14,18,22,26,31,36,40,44,48],boss:[24,34,43,55,67,79,94,108,118,128,138]};
const BITE=[1,1.08,1.16,1.24,1.32,1.4,1.5,1.6,1.68,1.76,1.84];
const pace=[1,1,1.02,1.04,1.06,1.08,1.1,1.12,1.13,1.14,1.15];
/** Room order inside its operation: 0 entry, 1 middle, 2 finale. */
export function encounterDepth(encounter){const group=stages.find(zones=>zones.includes(encounter));return group?Math.max(0,group.indexOf(encounter)):0;}
export function campaignThreat(encounter,{daily=false}={}){
 // Boot Camp drill: slow, gentle roaches for the first fight.
 if(encounter==='bootcamp-drill')return {stage:1,hp:1,speed:.55,bite:.4,flank:false};
 const stage=stages.findIndex(zones=>zones.includes(encounter));
 return {stage:stage+1,hp:stage<0?1:(daily?FLAT:STEEP).normal[stage]/2,speed:pace[stage]??1,bite:daily||stage<0?1:BITE[stage],flank:stage>=3};
}
export function encounterStats(base,rules,encounter,variant,{daily=false}={}){
 const threat=campaignThreat(encounter,{daily}),table=daily?FLAT:STEEP;
 return {...base,hp:Math.ceil((table[variant]?.[threat.stage-1]??base.hp)*rules.hp),speed:base.speed*rules.speed*threat.speed,
 biteDamage:Math.round(base.biteDamage*rules.damage*threat.bite),
 behavior:rules.behavior==='direct'?'direct':threat.flank?'flank':rules.behavior,
 windupDuration:rules.windupDuration};
}

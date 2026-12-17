/**
 * Specialists (unlockable characters with one passive) and outfits (suit
 * colours). A specialist's passive is expressed in the same fields as run
 * perks, so it combines with them through combineEffects. Daily Breach and the
 * weekly challenge ignore specialists so their results stay comparable.
 */
export const SPECIALISTS=Object.freeze([
 {id:'operator',name:'Operator',text:'Balanced. No strengths, no weaknesses.',unlockText:'Always available',effects:{}},
 {id:'medic',name:'Medic',text:'Heals 25 after every cleared room. 10 less max health.',unlockText:'Achievement: Field medic (clear 50 rooms)',effects:{healOnClear:25,bonusHp:-10}},
 {id:'scout',name:'Scout',text:'Moves 12% faster and dodges recharge twice as fast. 15 less max health.',unlockText:'Achievement: Untouchable',effects:{move:1.12,quickDodge:true,bonusHp:-15}},
 {id:'sharpshooter',name:'Sharpshooter',text:'+15% critical chance and +10% damage. Fires 10% slower.',unlockText:'Achievement: Elite hunter',effects:{critChance:.15,damage:1.1,fireInterval:1.1}},
 {id:'heavy',name:'Heavy',text:'+40 max health and takes 10% less damage. Moves 10% slower.',unlockText:'Achievement: Queen killer (5 bosses)',effects:{bonusHp:40,damageTaken:.9,move:.9}},
 {id:'demolitionist',name:'Demolitionist',text:'Every 6th shot explodes and kills burst. 10 less max health.',unlockText:'Achievement: Hold the line (Horde wave 10)',effects:{blastEvery:6,volatileKills:true,bonusHp:-10}}
].map(Object.freeze));
export const specialistById=id=>SPECIALISTS.find(s=>s.id===id)??SPECIALISTS[0];

/** Outfits recolour the operator's cloth and armour. */
export const OUTFITS=Object.freeze([
 {id:'standard',name:'Standard issue',unlockText:'Always available',colors:null},
 {id:'hazmat',name:'Hazmat yellow',unlockText:'Achievement: Exterminator',colors:{cloth:0xc9a227,dark:0x6b5a1c,armor:0x3a3a2e}},
 {id:'arctic',name:'Arctic',unlockText:'Achievement: On the clock',colors:{cloth:0xc9d3d6,dark:0x8a979c,armor:0x56646a}},
 {id:'night',name:'Night ops',unlockText:'Achievement: Rock bottom',colors:{cloth:0x2b2f36,dark:0x1b1e23,armor:0x111317}},
 {id:'ember',name:'Ember',unlockText:'Achievement: Last one standing',colors:{cloth:0x8f3b22,dark:0x52231a,armor:0x2a1712}},
 {id:'carbon',name:'Carbon',unlockText:'Achievement: Challenger',colors:{cloth:0x3c4146,dark:0x24282c,armor:0x0f6e6a}},
 {id:'gold',name:'Gilded',unlockText:'Achievement: Plague doctor',colors:{cloth:0xb08d3c,dark:0x6e5521,armor:0xd8b24a}}
].map(Object.freeze));
export const outfitById=id=>OUTFITS.find(o=>o.id===id)??OUTFITS[0];

// The friendly soldier's base colours in character.js.
const BASE={cloth:0x65705a,dark:0x414d3e,armor:0x3b4a40};
/** Recolours a soldier mesh in place. Materials are cloned so shared ones stay untouched. */
export function applyOutfit(mesh,id){
 const outfit=outfitById(id);if(!mesh?.traverse)return false;
 const target=outfit.colors??BASE;
 mesh.traverse(node=>{const m=node.material;if(!m?.color)return;
  const base=node.userData.outfitBase??m.color.getHex();
  const slot=Object.keys(BASE).find(k=>BASE[k]===base);if(!slot)return;
  if(!node.userData.outfitBase){node.userData.outfitBase=base;node.material=m.clone();}
  node.material.color.setHex(target[slot]);});
 return true;
}

/** Combines effect objects in the run-perk shape: multipliers multiply, bonuses add, switches OR. */
export function combineEffects(base,...extra){
 const out={...base};
 for(const e of extra){if(!e)continue;for(const [k,v] of Object.entries(e)){
  if(typeof v==='boolean')out[k]=!!out[k]||v;
  else if(['fireInterval','reload','damage','move','damageTaken','comboWindow','specialDamage'].includes(k))out[k]=(out[k]??1)*v;
  else if(['blastEvery','ammoEvery'].includes(k))out[k]=out[k]?Math.min(out[k],v):v;
  else out[k]=(out[k]??0)+v;}}
 return out;
}

/**
 * Run perks: after each cleared room the operator picks 1 of 3. Perks last for
 * the current deployment only and are saved with checkpoints. Daily Breach
 * never offers perks, so its leaderboard stays identical for every player.
 */
import {createRng,hashSeed} from './enemy-squads.js?v=hordetop-r83';

export const RUN_PERKS=Object.freeze([
 {id:'rapid',name:'Hair trigger',icon:'⚡',text:'Fire 20% faster.'},
 {id:'reload',name:'Quick hands',icon:'↻',text:'Reload 30% faster.'},
 {id:'heavy',name:'Hollow points',icon:'✹',text:'+15% gun damage.'},
 {id:'pierce',name:'Punch-through',icon:'➶',text:'Shots pierce one more roach.'},
 {id:'keen',name:'Keen eye',icon:'◉',text:'+10% critical hit chance.'},
 {id:'volatile',name:'Volatile kills',icon:'✺',text:'Kills burst and hurt nearby roaches.'},
 {id:'scavenger',name:'Scavenger',icon:'▤',text:'Every 3rd kill refills 4 rounds.'},
 {id:'leech',name:'Bloodrush',icon:'✚',text:'Heal 1 per kill.'},
 {id:'medic',name:'Field dressing',icon:'♥',text:'Heal 20 when a room is cleared.'},
 {id:'fleet',name:'Light boots',icon:'»',text:'Move 10% faster.'},
 {id:'thick',name:'Thick skin',icon:'⛨',text:'Take 15% less damage.'},
 {id:'momentum',name:'Momentum',icon:'∞',text:'Combo lasts twice as long.'},
 // Rare perks change how the gun behaves, not just its numbers.
 {id:'ricochet',name:'Ricochet rounds',icon:'⤳',text:'RARE · Hits bounce to the nearest roach for half damage.',rare:true},
 {id:'arc',name:'Arc rounds',icon:'ϟ',text:'RARE · Kills arc lightning into 2 nearby roaches.',rare:true},
 {id:'blast',name:'Blast slugs',icon:'✸',text:'RARE · Every 5th shot explodes on impact.',rare:true},
 {id:'slip',name:'Slipstream',icon:'↯',text:'Dodge recharges twice as fast and reloads 5 rounds.'},
 {id:'tank',name:'Plated',icon:'▣',text:'+25 max health.'},
 {id:'hunter',name:'Big game',icon:'♛',text:'+35% damage to bosses and specials.'}
].map(Object.freeze));
// Evolutions: owning both parent perks puts the evolved perk on the next card set.
// Each card of a parent names its partner, so the pairs never need looking up.
export const PERK_EVOLUTIONS=Object.freeze([
 {id:'storm',name:'Storm rounds',icon:'☈',from:['rapid','arc'],text:'EVOLVED · Fire 35% faster and every kill arcs lightning.'},
 {id:'juggernaut',name:'Juggernaut',icon:'⛊',from:['tank','thick'],text:'EVOLVED · +60 max health and take 30% less damage.'},
 {id:'vampire',name:'Vampire',icon:'❣',from:['leech','medic'],text:'EVOLVED · Heal 3 per kill and 40 per cleared room.'},
 {id:'deadeye',name:'Deadeye',icon:'⌖',from:['keen','heavy'],text:'EVOLVED · +25% critical chance and +30% gun damage.'},
 {id:'ghost',name:'Ghost step',icon:'≋',from:['slip','fleet'],text:'EVOLVED · Move 22% faster; dodge recharges twice as fast.'},
 {id:'demolition',name:'Demolition',icon:'✷',from:['blast','volatile'],text:'EVOLVED · Every 3rd shot explodes and every kill bursts.'},
 {id:'bottomless',name:'Bottomless mag',icon:'◎',from:['scavenger','reload'],text:'EVOLVED · Every 2nd kill refills 6 rounds; reload twice as fast.'},
 {id:'pinball',name:'Pinball rounds',icon:'⟿',from:['ricochet','pierce'],text:'EVOLVED · Shots pierce 2 more roaches and still ricochet.'}
].map(p=>Object.freeze({...p,evolution:true,from:Object.freeze(p.from)})));
const IDS=new Set([...RUN_PERKS,...PERK_EVOLUTIONS].map(p=>p.id));
export function perkInfo(id){return RUN_PERKS.find(p=>p.id===id)??PERK_EVOLUTIONS.find(p=>p.id===id)??null;}
/** The evolution a perk belongs to, with its partner perk. */
export function perkPartner(id){const evo=PERK_EVOLUTIONS.find(e=>e.from.includes(id));return evo?{evolution:evo,partner:perkInfo(evo.from.find(x=>x!==id))}:null;}
/** Evolutions whose two parents are owned and that are not owned yet. */
export function readyEvolutions(owned=[]){const have=new Set(owned);return PERK_EVOLUTIONS.filter(e=>!have.has(e.id)&&e.from.every(id=>have.has(id))).map(e=>e.id);}

/** Three different perks not yet owned, seeded by run and room. */
export function perkOffer(owned=[],seed=1,roomId='',{rare=false}={}){
 const have=new Set(owned),pool=RUN_PERKS.filter(p=>!have.has(p.id)).map(p=>p.id),rng=createRng(hashSeed(`${seed}|perk|${roomId}`)),out=[];
 // A gold chest guarantees one rare behaviour perk when any is left.
 if(rare){const rares=pool.filter(id=>perkInfo(id)?.rare);if(rares.length){const pick=rares[Math.floor(rng()*rares.length)%rares.length];out.push(pick);pool.splice(pool.indexOf(pick),1);}}
 while(pool.length&&out.length<3)out.push(pool.splice(Math.floor(rng()*pool.length)%pool.length,1)[0]);
 return out;
}
/** Combined multipliers for the owned perks; neutral when none are owned. */
export function perkEffects(owned=[]){
 const has=new Set(Array.isArray(owned)?owned:[]);
 return {
  fireInterval:has.has('rapid')?1/1.2:1,reload:has.has('reload')?.7:1,damage:has.has('heavy')?1.15:1,
  extraPierce:has.has('pierce')?1:0,critChance:has.has('keen')?.1:0,volatileKills:has.has('volatile'),
  ammoEvery:has.has('scavenger')?3:0,ammoAmount:4,healOnKill:has.has('leech')?1:0,healOnClear:has.has('medic')?20:0,
  move:has.has('fleet')?1.1:1,damageTaken:has.has('thick')?.85:1,comboWindow:has.has('momentum')?2:1,
  ricochet:has.has('ricochet'),arcKills:has.has('arc'),blastEvery:has.has('blast')?5:0,quickDodge:has.has('slip'),bonusHp:has.has('tank')?25:0,specialDamage:has.has('hunter')?1.35:1,
  ...evolvedEffects(has)
 };
}
// Evolved perks replace their parents' numbers with stronger ones.
function evolvedEffects(has){const e={};
 if(has.has('storm')){e.fireInterval=1/1.35;e.arcKills=true;}
 if(has.has('juggernaut')){e.bonusHp=60;e.damageTaken=.7;}
 if(has.has('vampire')){e.healOnKill=3;e.healOnClear=40;}
 if(has.has('deadeye')){e.critChance=.25;e.damage=1.3;}
 if(has.has('ghost')){e.move=1.22;e.quickDodge=true;}
 if(has.has('demolition')){e.blastEvery=3;e.volatileKills=true;}
 if(has.has('bottomless')){e.ammoEvery=2;e.ammoAmount=6;e.reload=.5;}
 if(has.has('pinball')){e.extraPierce=2;e.ricochet=true;}
 return e;}
export function createRunPerks(){
 let owned=[],pending=[],kills=0;
 return {
  get owned(){return [...owned];},get pending(){return [...pending];},get effects(){return perkEffects(owned);},
  offer(seed,roomId,options={}){if(pending.length)return [...pending];pending=perkOffer(owned,seed,roomId,options);const ready=readyEvolutions(owned);if(ready.length){pending=[ready[0],...pending.filter(id=>id!==ready[0])].slice(0,3);}return [...pending];},
  choose(id){if(!pending.includes(id))return false;owned.push(id);pending=[];return true;},
  skip(){pending=[];},
  /** Counts kills for Scavenger; returns rounds to add for this kill. */
  noteKill(){kills++;const e=perkEffects(owned);return e.ammoEvery&&kills%e.ammoEvery===0?e.ammoAmount:0;},
  reset(){owned=[];pending=[];kills=0;},
  serialize(){return {version:1,owned:[...owned],pending:[...pending],kills};},
  restore(value){
   if(value==null){owned=[];pending=[];kills=0;return true;}
   if(value.version!==1||!Array.isArray(value.owned)||!Array.isArray(value.pending))return false;
   const valid=list=>list.every(id=>IDS.has(id))&&new Set(list).size===list.length;
   if(!valid(value.owned)||!valid(value.pending)||value.pending.length>3||value.pending.some(id=>value.owned.includes(id)))return false;
   owned=[...value.owned];pending=[...value.pending];kills=Number.isSafeInteger(value.kills)&&value.kills>=0?value.kills:0;return true;
  }
 };
}

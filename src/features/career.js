/**
 * Career: lifetime stats, daily and weekly missions, achievements and the
 * one-time coin rewards they pay. Everything is plain data in local storage;
 * coins go through the same one-time cash ledger as every other reward, so a
 * mission or achievement can never pay twice.
 */
import {createRng,hashSeed} from '../enemy-squads.js?v=hordetop-r83';

export const CAREER_KEY='nulldelve.career.v1';
const DAY=/^\d{4}-\d{2}-\d{2}$/;

export function dayKey(now=Date.now()){return new Date(now).toISOString().slice(0,10);}
/** ISO week key, e.g. 2026-W51 (weeks start Monday, UTC). */
export function weekKey(now=Date.now()){
 const d=new Date(now);const date=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()));
 const dow=date.getUTCDay()||7;date.setUTCDate(date.getUTCDate()+4-dow);
 const year=date.getUTCFullYear(),start=Date.UTC(year,0,1);const week=Math.ceil(((date-start)/86400000+1)/7);
 return `${year}-W${String(week).padStart(2,'0')}`;
}
export function msUntilNextDay(now=Date.now()){const d=new Date(now);return Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()+1)-now;}

// Kinds of roach a mission may ask for, with a readable plural.
const VARIANT_NAMES={runner:'runners',spitter:'spitters',brute:'brutes',charger:'chargers',screecher:'screechers',leaper:'leapers',mender:'menders',sentinel:'sentinels'};
export const VARIANT_LABEL=Object.freeze({normal:'Roach',runner:'Runner',spitter:'Spitter',brute:'Brute',charger:'Charger',screecher:'Screecher',leaper:'Leaper',mender:'Mender',sentinel:'Sentinel',boss:'Matriarch'});

/** Mission templates. `goal` is the count, `coins`/`xp` the payout. */
const DAILY_POOL=[
 {stat:'kills',text:n=>`Kill ${n} roaches`,goals:[60,80,100],coins:40,xp:30},
 {stat:'variant',text:(n,v)=>`Kill ${n} ${VARIANT_NAMES[v]}`,goals:[6,8,10],coins:45,xp:35},
 {stat:'rooms',text:n=>`Clear ${n} rooms`,goals:[3,4,5],coins:45,xp:35},
 {stat:'cleanRooms',text:n=>`Clear ${n} room${n===1?'':'s'} without getting hurt`,goals:[1,2],coins:60,xp:45},
 {stat:'elites',text:n=>`Kill ${n} elite roach${n===1?'':'es'}`,goals:[2,3],coins:55,xp:40},
 {stat:'dodges',text:n=>`Dodge ${n} times`,goals:[15,25],coins:35,xp:25},
 {stat:'hordeWave',text:n=>`Reach wave ${n} in Horde`,goals:[4,6],coins:55,xp:40,max:true},
 {stat:'perks',text:n=>`Pick ${n} perks`,goals:[3,5],coins:35,xp:25},
 {stat:'wins',text:()=>`Finish an operation`,goals:[1],coins:50,xp:40}
];
const WEEKLY_POOL=[
 {stat:'kills',text:n=>`Kill ${n} roaches`,goals:[600,800],coins:150,xp:120},
 {stat:'bosses',text:n=>`Defeat ${n} boss${n===1?'':'es'}`,goals:[2,3],coins:180,xp:140},
 {stat:'wins',text:n=>`Finish ${n} operations`,goals:[4,5],coins:170,xp:130},
 {stat:'elites',text:n=>`Kill ${n} elite roaches`,goals:[12,18],coins:160,xp:120},
 {stat:'hordeWave',text:n=>`Reach wave ${n} in Horde`,goals:[10,12],coins:200,xp:150,max:true},
 {stat:'evolutions',text:n=>`Evolve ${n} perk${n===1?'':'s'}`,goals:[1,2],coins:160,xp:120}
];
function buildMissions(pool,count,seedText,prefix){
 const rng=createRng(hashSeed(seedText)),bag=[...pool],out=[];
 while(out.length<count&&bag.length){const t=bag.splice(Math.floor(rng()*bag.length)%bag.length,1)[0];const goal=t.goals[Math.floor(rng()*t.goals.length)%t.goals.length];const keys=Object.keys(VARIANT_NAMES);const variant=t.stat==='variant'?keys[Math.floor(rng()*keys.length)%keys.length]:null;
  out.push(Object.freeze({id:`${prefix}.${out.length}`,stat:t.stat,variant,goal,max:!!t.max,text:t.text(goal,variant),coins:t.coins,xp:t.xp}));}
 return out;
}
export function dailyMissions(day){return DAY.test(day)?buildMissions(DAILY_POOL,3,'daily-missions|'+day,`mission.${day}`):[];}
export function weeklyMissions(week){return /^\d{4}-W\d{2}$/.test(week)?buildMissions(WEEKLY_POOL,3,'weekly-missions|'+week,`mission.${week}`):[];}

/** Achievements. `unlock` names a specialist or outfit the achievement opens. */
export const ACHIEVEMENTS=Object.freeze([
 {id:'kills100',name:'Pest control',text:'Kill 100 roaches.',stat:'kills',goal:100,coins:50},
 {id:'kills1000',name:'Exterminator',text:'Kill 1,000 roaches.',stat:'kills',goal:1000,coins:150,unlock:'outfit:hazmat'},
 {id:'kills5000',name:'Plague doctor',text:'Kill 5,000 roaches.',stat:'kills',goal:5000,coins:400,unlock:'outfit:gold'},
 {id:'boss1',name:'Giant slayer',text:'Defeat a boss.',stat:'bosses',goal:1,coins:100},
 {id:'boss5',name:'Queen killer',text:'Defeat 5 bosses.',stat:'bosses',goal:5,coins:250,unlock:'specialist:heavy'},
 {id:'elite25',name:'Elite hunter',text:'Kill 25 elite roaches.',stat:'elites',goal:25,coins:150,unlock:'specialist:sharpshooter'},
 {id:'clean10',name:'Untouchable',text:'Clear 10 rooms without getting hurt.',stat:'cleanRooms',goal:10,coins:150,unlock:'specialist:scout'},
 {id:'rooms50',name:'Field medic',text:'Clear 50 rooms.',stat:'rooms',goal:50,coins:150,unlock:'specialist:medic'},
 {id:'breach',name:'First breach',text:'Finish operation 01.',stat:'wins',goal:1,coins:50},
 {id:'descent',name:'Rock bottom',text:'Finish the last operation, Office.',stat:'finale',goal:1,coins:500,unlock:'outfit:night'},
 {id:'horde10',name:'Hold the line',text:'Reach wave 10 in Horde.',stat:'hordeWave',goal:10,coins:150,unlock:'specialist:demolitionist'},
 {id:'horde20',name:'Last one standing',text:'Reach wave 20 in Horde.',stat:'hordeWave',goal:20,coins:300,unlock:'outfit:ember'},
 {id:'evolve',name:'Mad science',text:'Evolve a perk.',stat:'evolutions',goal:1,coins:100},
 {id:'dodge200',name:'Slippery',text:'Dodge 200 times.',stat:'dodges',goal:200,coins:100},
 {id:'missions15',name:'On the clock',text:'Complete 15 missions.',stat:'missions',goal:15,coins:200,unlock:'outfit:arctic'},
 {id:'daily5',name:'Regular',text:'Win 5 Daily Breaches.',stat:'dailyWins',goal:5,coins:200},
 {id:'weekly1',name:'Challenger',text:'Beat a weekly challenge.',stat:'weeklyWins',goal:1,coins:150,unlock:'outfit:carbon'}
].map(Object.freeze));
export const achievementById=id=>ACHIEVEMENTS.find(a=>a.id===id)??null;

export const HORDE_MILESTONES=Object.freeze([5,10,15,20,25,30,40,50]);
export const hordeMilestoneCoins=wave=>30+wave*6;
export const WEEKLY_CHALLENGE_REWARD=Object.freeze({coins:200,xp:150});

/** Coin rewards owned by the career (missions, achievements, Horde, weekly challenge), or null. */
export function featureReward(id){
 if(typeof id!=='string')return null;
 let m=/^mission\.(\d{4}-\d{2}-\d{2})\.([0-2])$/.exec(id);
 if(m){const mission=dailyMissions(m[1])[Number(m[2])];return mission?{id,amount:mission.coins,xp:mission.xp,label:'Daily mission'}:null;}
 m=/^mission\.(\d{4}-W\d{2})\.([0-2])$/.exec(id);
 if(m){const mission=weeklyMissions(m[1])[Number(m[2])];return mission?{id,amount:mission.coins,xp:mission.xp,label:'Weekly mission'}:null;}
 m=/^ach\.([a-z0-9]{2,20})$/.exec(id);
 if(m){const a=achievementById(m[1]);return a?{id,amount:a.coins,label:`Achievement · ${a.name}`}:null;}
 m=/^horde\.(\d{1,2})$/.exec(id);
 if(m&&HORDE_MILESTONES.includes(Number(m[1])))return {id,amount:hordeMilestoneCoins(Number(m[1])),xp:Number(m[1])*5,label:`Horde wave ${m[1]}`};
 m=/^weekly\.(\d{4}-W\d{2})$/.exec(id);
 if(m)return {id,amount:WEEKLY_CHALLENGE_REWARD.coins,xp:WEEKLY_CHALLENGE_REWARD.xp,label:'Weekly challenge'};
 return null;
}

const COUNTERS=['kills','elites','bosses','rooms','cleanRooms','wins','finale','dodges','perks','evolutions','missions','dailyWins','weeklyWins','deaths','runs'];
function blank(){return {version:1,stats:Object.fromEntries(COUNTERS.map(k=>[k,0])),variants:{},hordeBest:0,day:null,daily:[0,0,0],week:null,weekly:[0,0,0],claimed:{},seen:{},specialist:'operator',outfit:'standard'};}
const count=v=>Number.isSafeInteger(v)&&v>=0?Math.min(v,1e9):0;
function normalize(raw){
 const s=blank();if(!raw||typeof raw!=='object')return s;
 for(const k of COUNTERS)s.stats[k]=count(raw.stats?.[k]);
 for(const [k,v] of Object.entries(raw.variants??{}))if(VARIANT_LABEL[k])s.variants[k]=count(v);
 s.hordeBest=count(raw.hordeBest);
 if(DAY.test(raw.day)){s.day=raw.day;s.daily=[0,1,2].map(i=>count(raw.daily?.[i]));}
 if(/^\d{4}-W\d{2}$/.test(raw.week)){s.week=raw.week;s.weekly=[0,1,2].map(i=>count(raw.weekly?.[i]));}
 for(const [k,v] of Object.entries(raw.claimed??{}))if(v===true&&featureReward(k))s.claimed[k]=true;
 for(const [k,v] of Object.entries(raw.seen??{}))if(v===true&&typeof k==='string'&&k.length<40)s.seen[k]=true;
 if(typeof raw.specialist==='string')s.specialist=raw.specialist;if(typeof raw.outfit==='string')s.outfit=raw.outfit;
 return s;
}

/**
 * The career store. `record(event)` takes game events; `claim(id)` asks the
 * host to pay a reward through the cash ledger. `onComplete` hears newly
 * finished missions and achievements (for a toast).
 */
export function createCareer({storage,now=()=>Date.now(),onComplete=()=>{}}={}){
 let state=load();
 function load(){try{return normalize(JSON.parse(storage?.getItem(CAREER_KEY)||'null'));}catch{return blank();}}
 function save(){try{storage?.setItem(CAREER_KEY,JSON.stringify(state));}catch{}}
 function roll(){const d=dayKey(now()),w=weekKey(now());if(state.day!==d){state.day=d;state.daily=[0,0,0];}if(state.week!==w){state.week=w;state.weekly=[0,0,0];}}
 const statValue=stat=>stat==='hordeWave'?state.hordeBest:state.stats[stat]??0;
 function missionList(kind){roll();const list=kind==='daily'?dailyMissions(state.day):weeklyMissions(state.week),progress=kind==='daily'?state.daily:state.weekly;
  return list.map((m,i)=>({...m,progress:Math.min(m.goal,progress[i]),done:progress[i]>=m.goal,claimed:!!state.claimed[m.id]}));}
 function achievementList(){return ACHIEVEMENTS.map(a=>({...a,progress:Math.min(a.goal,statValue(a.stat)),done:statValue(a.stat)>=a.goal,claimed:!!state.claimed['ach.'+a.id]}));}
 function unlocked(){const out=new Set(['specialist:operator','outfit:standard']);for(const a of achievementList())if(a.done&&a.unlock)out.add(a.unlock);return out;}
 /** Missions touched by an event: `amount` added to matching counters, or a best value for max missions. */
 function bumpMissions(stat,amount,variant=null,best=null){
  for(const kind of ['daily','weekly']){const list=kind==='daily'?dailyMissions(state.day):weeklyMissions(state.week),progress=kind==='daily'?state.daily:state.weekly;
   list.forEach((m,i)=>{if(m.stat!==stat&&!(m.stat==='variant'&&stat==='variant'))return;if(m.stat==='variant'&&m.variant!==variant)return;const before=progress[i];progress[i]=m.max?Math.max(progress[i],best??0):Math.min(1e6,progress[i]+amount);if(before<m.goal&&progress[i]>=m.goal){state.stats.missions++;onComplete({kind:'mission',text:m.text,id:m.id});}});}
 }
 function record(event={}){
  roll();const before=new Set(achievementList().filter(a=>a.done).map(a=>a.id));
  const add=(stat,n=1)=>{state.stats[stat]=count(state.stats[stat]+n);bumpMissions(stat,n);};
  switch(event.type){
   case 'kill':{add('kills');const v=VARIANT_LABEL[event.variant]?event.variant:'normal';state.variants[v]=count((state.variants[v]??0)+1);bumpMissions('variant',1,v);if(event.elite)add('elites');if(event.variant==='boss')add('bosses');break;}
   case 'room':add('rooms');if(event.clean)add('cleanRooms');break;
   case 'win':add('wins');if(event.finale)add('finale');if(event.daily)add('dailyWins');if(event.weekly)add('weeklyWins');break;
   case 'death':add('deaths');break;
   case 'run':add('runs');break;
   case 'dodge':add('dodges');break;
   case 'perk':add('perks');if(event.evolution)add('evolutions');break;
   case 'hordeWave':{const w=count(event.wave);if(w>state.hordeBest)state.hordeBest=w;bumpMissions('hordeWave',0,null,w);break;}
   default:return;
  }
  for(const a of achievementList())if(a.done&&!before.has(a.id))onComplete({kind:'achievement',text:a.name,id:'ach.'+a.id,unlock:a.unlock});
  save();
 }
 function markClaimed(id){if(featureReward(id)){state.claimed[id]=true;save();}}
 function claimable(){return [...missionList('daily'),...missionList('weekly')].filter(m=>m.done&&!m.claimed).map(m=>m.id).concat(achievementList().filter(a=>a.done&&!a.claimed).map(a=>'ach.'+a.id)).concat(HORDE_MILESTONES.filter(w=>state.hordeBest>=w&&!state.claimed['horde.'+w]).map(w=>'horde.'+w));}
 return {
  get state(){return state;},
  record,missionList,achievementList,unlocked,claimable,markClaimed,
  isClaimed:id=>!!state.claimed[id],
  variantKills:()=>({...state.variants}),
  hordeBest:()=>state.hordeBest,
  specialist:()=>unlocked().has('specialist:'+state.specialist)?state.specialist:'operator',
  outfit:()=>unlocked().has('outfit:'+state.outfit)?state.outfit:'standard',
  choose(kind,id){if(!unlocked().has(kind+':'+id))return false;if(kind==='specialist')state.specialist=id;else if(kind==='outfit')state.outfit=id;else return false;save();return true;},
  markSeen(key){if(!state.seen[key]){state.seen[key]=true;save();}},
  seen:key=>!!state.seen[key],
  reload(){state=load();}
 };
}

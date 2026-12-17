/**
 * Simple reusable room goals layered on top of an encounter's spawn queue.
 * hold: stand in the marked circle until the bar fills.
 * escape: reach the marked exit before the gas timer runs out (gas then hurts).
 * protect: keep the marked console alive until the timer ends.
 * hunt: kill the fleeing elite before it escapes.
 * escape then becomes: hold the exit for a few seconds while the room pours in.
 * Finishing a goal sends every remaining special plus a short burst as one last surge.
 * Failing hunt/protect is never game over: the room simply plays out in full.
 */
export const OBJECTIVE_TYPES=Object.freeze(['hold','escape','protect','hunt']);
export const ZONE_OBJECTIVES=Object.freeze({
 storage:'hold',lab:'hunt',reactor:'hold',transit:'hold',containment:'protect',
 'hospital-triage':'hunt','hospital-ward':'hold','freight-pumps':'protect','freight-yard':'escape',
 'signal-yard':'hunt','signal-relay':'protect','signal-uplink':'hold'
});
export const OBJECTIVE_RULES=Object.freeze({
 hold:Object.freeze({duration:14,radius:2.2}),
 escape:Object.freeze({duration:24,radius:1.6,gasDamage:4,gasInterval:1,holdDuration:8,holdRadius:2.2}),
 protect:Object.freeze({duration:22,maxHp:100,hitDamage:20,reach:1.8}),
 hunt:Object.freeze({duration:20,retarget:2.5,eliteHpScale:8})
});
const LABELS=Object.freeze({hold:'HOLD THE ZONE',escape:'REACH THE EXIT',protect:'PROTECT THE CONSOLE',hunt:'HUNT THE ELITE'});
const ICONS=Object.freeze({hold:'◎',escape:'➜',protect:'▣',hunt:'✦'});
const finite=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);

/** A short last rush: a fifth of the room, between 4 and 8 roaches. */
export function burstSize(total){return Math.max(4,Math.min(8,Math.round((Number(total)||0)*.2)));}
/** Goal met: every remaining special (and any boss) plus the last `size` plain roaches arrive as one surge. */
export function finalBurst(queue,rewardQueue,size){
 const plain=v=>v==='normal'||v==='runner',keepPlain=Math.max(0,size);let plainSeen=0;const keepIdx=new Set();
 for(let i=queue.length-1;i>=0;i--){if(!plain(queue[i]))keepIdx.add(i);else if(plainSeen<keepPlain){keepIdx.add(i);plainSeen++;}}
 const idx=[...keepIdx].sort((a,b)=>a-b);
 return {queue:idx.map(i=>queue[i]),rewardQueue:idx.map(i=>rewardQueue[i]).filter(v=>v!==undefined)};
}
/** Room point helpers from authored spawn corners. */
export function roomCenter(corners){
 const xs=corners.map(c=>c[0]),zs=corners.map(c=>c[1]);
 return {x:(Math.min(...xs)+Math.max(...xs))/2,z:(Math.min(...zs)+Math.max(...zs))/2};
}
export function farthestCorner(corners,from,inset=.35){
 const center=roomCenter(corners);let best=corners[0],score=-1;
 for(const c of corners){const d=Math.hypot(c[0]-from.x,c[1]-from.z);if(d>score){score=d;best=c;}}
 return {x:best[0]+(center.x-best[0])*inset,z:best[1]+(center.z-best[1])*inset};
}
/** Nudge a point onto open floor with a small spiral search. */
export function openPoint(point,isOpen=()=>true){
 if(isOpen(point.x,point.z))return {x:point.x,z:point.z};
 for(let r=.5;r<=4;r+=.5)for(let i=0;i<12;i++){const a=i*Math.PI/6,x=point.x+Math.cos(a)*r,z=point.z+Math.sin(a)*r;if(isOpen(x,z))return {x,z};}
 return {x:point.x,z:point.z};
}
export function createObjective(type,{corners,player,isOpen}={}){
 if(!OBJECTIVE_TYPES.includes(type)||!Array.isArray(corners)||!corners.length)return null;
 const rules=OBJECTIVE_RULES[type],from=player??roomCenter(corners);
 const point=openPoint(type==='escape'?farthestCorner(corners,from):roomCenter(corners),isOpen);
 const objective={type,status:'active',progress:0,timer:rules.duration,x:point.x,z:point.z};
 if(type==='protect'){objective.hp=rules.maxHp;objective.saboteurIds=[];}
 if(type==='escape')objective.gasTick=0;
 if(type==='hunt'){objective.targetId=null;const flee=farthestCorner(corners,from);objective.fleeX=flee.x;objective.fleeZ=flee.z;objective.retarget=rules.retarget;}
 return objective;
}
/**
 * Advance one objective. Returns an event: null, 'complete', 'failed', 'gas'
 * or 'escaped' (the hunted elite got away).
 */
export function stepObjective(objective,{player,dt=0,target=null,corners=null}={}){
 if(!objective||objective.status!=='active'||!player)return null;
 const step=Number.isFinite(dt)&&dt>0?Math.min(dt,.5):0,rules=OBJECTIVE_RULES[objective.type];
 if(objective.type==='hold'){
  if(dist(player,objective)<=rules.radius)objective.progress=Math.min(1,objective.progress+step/rules.duration);
  if(objective.progress>=1){objective.status='complete';return 'complete';}
  return null;
 }
 if(objective.type==='escape'){
  if(objective.reached){
   // Second half: hold the exit while the room pours in.
   if(dist(player,objective)<=rules.holdRadius)objective.holdProgress=Math.min(1,(objective.holdProgress??0)+step/rules.holdDuration);
   objective.progress=objective.holdProgress??0;
   if(objective.holdProgress>=1){objective.status='complete';return 'complete';}
   return null;
  }
  objective.timer=Math.max(0,objective.timer-step);objective.progress=1-objective.timer/rules.duration;
  if(dist(player,objective)<=rules.radius){objective.reached=true;objective.holdProgress=0;objective.progress=0;return 'reached';}
  if(objective.timer===0){objective.gasTick-=step;if(objective.gasTick<=0){objective.gasTick=rules.gasInterval;return 'gas';}}
  return null;
 }
 if(objective.type==='protect'){
  if(objective.hp<=0){objective.status='failed';return 'failed';}
  objective.timer=Math.max(0,objective.timer-step);objective.progress=1-objective.timer/rules.duration;
  if(objective.timer===0){objective.status='complete';return 'complete';}
  return null;
 }
 if(objective.type==='hunt'){
  if(objective.targetId&&target&&target.hp<=0&&!target.escaped){objective.status='complete';objective.progress=1;return 'complete';}
  if(!objective.targetId)return null; // Timer starts once the elite is on the floor.
  objective.timer=Math.max(0,objective.timer-step);objective.progress=1-objective.timer/rules.duration;
  objective.retarget-=step;
  if(objective.retarget<=0&&Array.isArray(corners)&&corners.length){objective.retarget=rules.retarget;const flee=farthestCorner(corners,player);objective.fleeX=flee.x;objective.fleeZ=flee.z;}
  if(objective.timer===0){objective.status='failed';return 'escaped';}
  return null;
 }
 return null;
}
/** A saboteur bite on the protected console. */
export function damageObjective(objective,amount=OBJECTIVE_RULES.protect.hitDamage){
 if(!objective||objective.type!=='protect'||objective.status!=='active')return false;
 objective.hp=Math.max(0,objective.hp-Math.max(0,Number(amount)||0));return true;
}
/** Every third ordinary spawn during protect goes for the console. */
export function isSaboteurSpawn(objective,spawnIndex,variant){
 return !!objective&&objective.type==='protect'&&objective.status==='active'&&['normal','runner'].includes(variant)&&spawnIndex%3===1;
}
/** HUD cue: icon, two-word label, 0..1 bar. */
export function objectiveStatus(objective){
 if(!objective||objective.status!=='active')return null;
 const icon=ICONS[objective.type],label=LABELS[objective.type];
 if(objective.type==='hold')return {icon,label,progress:objective.progress,text:`${icon} ${label} ${Math.floor(objective.progress*100)}%`};
 if(objective.type==='escape'&&objective.reached)return {icon,label:'HOLD THE EXIT',progress:objective.holdProgress??0,text:`${icon} HOLD THE EXIT ${Math.floor((objective.holdProgress??0)*100)}%`};
 if(objective.type==='escape')return objective.timer>0?{icon,label,progress:1-objective.progress,text:`${icon} ${label} ${Math.ceil(objective.timer)}s`}:{icon,label:'GAS · REACH THE EXIT',progress:0,text:`${icon} GAS · REACH THE EXIT`};
 if(objective.type==='protect')return {icon,label,progress:objective.hp/OBJECTIVE_RULES.protect.maxHp,text:`${icon} ${label} ${Math.ceil(objective.timer)}s`};
 return {icon,label,progress:objective.targetId?1-objective.progress:1,text:objective.targetId?`${icon} ${label} ${Math.ceil(objective.timer)}s`:`${icon} ${label}`};
}
/** Validate saved objective state; anything odd becomes null (a plain clear room). */
export function normalizeObjective(saved){
 if(saved==null||typeof saved!=='object'||!OBJECTIVE_TYPES.includes(saved.type))return null;
 const rules=OBJECTIVE_RULES[saved.type];
 if(!['active','complete','failed'].includes(saved.status)||!finite(saved.progress,0,1)||!finite(saved.timer,0,rules.duration)||!finite(saved.x,0,400)||!finite(saved.z,0,200))return null;
 const out={type:saved.type,status:saved.status,progress:saved.progress,timer:saved.timer,x:saved.x,z:saved.z};
 if(saved.type==='protect'){if(!finite(saved.hp,0,rules.maxHp)||!Array.isArray(saved.saboteurIds)||saved.saboteurIds.length>100||!saved.saboteurIds.every(id=>typeof id==='string'))return null;out.hp=saved.hp;out.saboteurIds=[...saved.saboteurIds];}
 if(saved.type==='escape'){out.gasTick=finite(saved.gasTick,0,5)?saved.gasTick:0;if(saved.reached===true){out.reached=true;out.holdProgress=finite(saved.holdProgress,0,1)?saved.holdProgress:0;}}
 if(saved.type==='hunt'){if(saved.targetId!==null&&typeof saved.targetId!=='string')return null;if(!finite(saved.fleeX,0,400)||!finite(saved.fleeZ,0,200))return null;out.targetId=saved.targetId;out.fleeX=saved.fleeX;out.fleeZ=saved.fleeZ;out.retarget=finite(saved.retarget,0,rules.retarget)?saved.retarget:rules.retarget;}
 return out;
}

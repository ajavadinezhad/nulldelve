/** Pure, renderer-free game-feel helpers: camera shake, hit-stop and effect budgets. */
const clamp=(v,min,max)=>Math.max(min,Math.min(max,Number.isFinite(v)?v:0));

/** Trauma-based shake: offset grows with trauma², trauma decays linearly. */
export function createCameraShake({random=Math.random,maxOffset=.42,decay=1.6}={}){
 let trauma=0,enabled=true;
 return {
  add(amount){if(enabled)trauma=clamp(trauma+amount,0,1);},
  update(dt){
   if(!(dt>0)||trauma<=0||!enabled)return {x:0,z:0};
   const power=trauma*trauma*maxOffset;trauma=Math.max(0,trauma-decay*dt);
   const angle=random()*Math.PI*2,radius=.55+random()*.45;
   return {x:Math.cos(angle)*power*radius,z:Math.sin(angle)*power*radius};
  },
  trauma:()=>trauma,
  reset(){trauma=0;},
  setEnabled(value){enabled=!!value;if(!enabled)trauma=0;}
 };
}

/** Delays the fixed-step simulation by a few frames; rendering and input keep running. */
export function createHitStop({maxPerSecond=.12,maxSingle=.07,minGap=.3}={}){
 let remaining=0,enabled=true,spent=0,sinceLast=Infinity;
 return {
  trigger(seconds){
   if(!enabled||remaining>0||sinceLast<minGap)return;
   const allowed=Math.max(0,maxPerSecond-spent),amount=Math.min(clamp(seconds,0,maxSingle),allowed);
   if(amount<.01)return;remaining=amount;sinceLast=0;
  },
  consume(elapsed){
   elapsed=Math.max(0,Number(elapsed)||0);
   sinceLast+=elapsed;spent=Math.max(0,spent-elapsed*maxPerSecond);
   if(remaining<=0)return elapsed;
   const held=Math.min(remaining,elapsed);remaining-=held;spent+=held;
   return elapsed-held;
  },
  active:()=>remaining>0,
  reset(){remaining=0;spent=0;sinceLast=Infinity;},
  setEnabled(value){enabled=!!value;if(!enabled)remaining=0;}
 };
}

const BUDGETS={low:{particles:48,corpses:8,lights:0},medium:{particles:96,corpses:18,lights:0},high:{particles:160,corpses:30,lights:2}};
export function effectBudget(quality){return {...(BUDGETS[quality]??BUDGETS.medium)};}

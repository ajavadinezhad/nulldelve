/**
 * Base dodge roll, available to every operator from the start.
 * A short fast burst through creatures with brief invulnerability, on a short
 * cooldown, so dodging is a moment-to-moment skill rather than a rare ability.
 */
export const DODGE=Object.freeze({speed:11,duration:.24,cooldown:.9,graceAfter:.08});

export function createDodgeRoll(){
 let cooldown=0,remaining=0,grace=0,direction={x:0,z:-1};
 return {
  get rolling(){return remaining>0;},
  /** True while rolling and for a short moment after: hits pass through. */
  get invulnerable(){return remaining>0||grace>0;},
  get cooldown(){return cooldown;},
  get ready(){return cooldown<=0&&remaining<=0;},
  get direction(){return {...direction};},
  /** Start a roll along `dir` (any length). Returns false while cooling down. */
  start(dir,{cooldownScale=1}={}){
   if(cooldown>0||remaining>0)return false;
   let x=Number(dir?.x)||0,z=Number(dir?.z)||0;const l=Math.hypot(x,z);
   if(l<.01)return false;x/=l;z/=l;
   direction={x,z};remaining=DODGE.duration;cooldown=DODGE.cooldown*Math.max(.2,Math.min(1,cooldownScale));grace=0;return true;
  },
  /** Advance; while rolling, calls move(dx,dz) for this step. */
  update(dt,move=()=>{}){
   if(!Number.isFinite(dt)||dt<=0)return;dt=Math.min(dt,.1);
   cooldown=Math.max(0,cooldown-dt);
   if(remaining>0){const step=Math.min(dt,remaining);move(direction.x*DODGE.speed*step,direction.z*DODGE.speed*step);remaining=Math.max(0,remaining-step);if(remaining===0)grace=DODGE.graceAfter;}
   else grace=Math.max(0,grace-dt);
  },
  cancel(){remaining=0;grace=0;},
  reset(){remaining=0;grace=0;cooldown=0;}
 };
}

/** Remembers the last real movement direction for a short while after the stick or keys are released. */
export function createMoveMemory(holdSeconds=.3){
 let last=null,age=Infinity;
 return {
  note(x,z,dt=0){const l=Math.hypot(x,z);if(l>.1){last={x:x/l,z:z/l};age=0;}else age+=Math.max(0,dt);},
  get(){return age<=holdSeconds&&last?{...last}:null;},
  reset(){last=null;age=Infinity;}
 };
}

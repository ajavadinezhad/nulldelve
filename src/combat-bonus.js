/**
 * Critical hits and kill combos.
 * Crit: a shot whose line passes close to the roach's glowing centre (its weak
 * spot from above) always crits; any other hit has a small base chance.
 * Combo: quick kills raise a meter that decays; higher tiers pay bonus coins.
 */
export const CRIT_RULES=Object.freeze({weakSpot:.45,baseChance:.04,multiplier:2,pelletMultiplier:1.5});
export const COMBO_RULES=Object.freeze({window:3,tiers:Object.freeze([[20,3],[10,2],[5,1.5]]),maxBonus:20});

/** Perpendicular distance from the enemy centre to the shot line. */
export function shotOffset(origin,direction,enemy){
 const dx=enemy.x-origin.x,dz=enemy.z-origin.z,len=Math.hypot(direction.x,direction.z)||1;
 return Math.abs(dx*direction.z/len-dz*direction.x/len);
}
/** Returns {crit, multiplier, weakSpot}. roll is a 0..1 random number. */
export function critHit({offset=Infinity,radius=.32,roll=1,bonusChance=0,pellet=false}={}){
 const weakSpot=Number.isFinite(offset)&&offset<=Math.max(.05,radius)*CRIT_RULES.weakSpot;
 const crit=weakSpot||roll<CRIT_RULES.baseChance+Math.max(0,Math.min(.5,Number(bonusChance)||0));
 return {crit,weakSpot,multiplier:crit?(pellet?CRIT_RULES.pelletMultiplier:CRIT_RULES.multiplier):1};
}
export function comboMultiplier(count){
 for(const [needed,mult] of COMBO_RULES.tiers)if(count>=needed)return mult;
 return 1;
}
/** Extra coins on top of a kill's base payout at the current combo tier. */
export function comboBonus(baseCoins,count){
 const mult=comboMultiplier(count);if(mult<=1||!(baseCoins>0))return 0;
 return Math.min(COMBO_RULES.maxBonus,Math.max(1,Math.round(baseCoins*(mult-1))));
}
export function createCombo(){
 let count=0,timer=0,best=0;
 return {
  get count(){return count;},get best(){return best;},get multiplier(){return comboMultiplier(count);},
  /** 0..1 share of the decay window left, for the HUD bar. */
  fill(windowScale=1){return count?Math.max(0,Math.min(1,timer/(COMBO_RULES.window*windowScale))):0;},
  kill(windowScale=1){count++;best=Math.max(best,count);timer=COMBO_RULES.window*Math.max(.5,Math.min(3,windowScale||1));return count;},
  update(dt){if(!count||!Number.isFinite(dt)||dt<=0)return false;timer=Math.max(0,timer-dt);if(timer===0){count=0;return true;}return false;},
  reset(){count=0;timer=0;}
 };
}

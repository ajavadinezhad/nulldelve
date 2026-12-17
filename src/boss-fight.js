/**
 * Boss fights for campaign action rooms.
 *
 * Every boss gets an entrance (it spawns alone after a warning with a sting), a
 * named HP bar, 4.5 times the old health, and two phases:
 *  - phase 1: its signature move (Nest pulse, Isolation shriek, Cold-chain rush)
 *    or, for bosses without one, a five-glob acid fan.
 *  - phase 2 (below half health): it calls in adds, moves faster and adds a
 *    radial volley with a clear wind-up, on top of phase 1.
 * Daily Breach keeps the old boss so its board stays comparable.
 *
 * The rules (names, hp scale, phase checks, timers) are plain functions so tests
 * can load them without three.js; the DOM bar is optional.
 */
export const BOSS_RULES=Object.freeze({hpScale:4.5,introDelay:2.2,phaseTwoAt:.5,fanEvery:4,fanCount:5,fanSpread:.2,fanRange:10,volleyEvery:4.6,volleyWindup:.9,volleyCount:10,adds:4,enrageSpeed:1.2,weakSpot:.16});
const NAMES=Object.freeze({
 breach:'STORAGE MATRIARCH',command:'BROOD WARDEN',research:'SPECIMEN ZERO',containment:'CONTAINMENT QUEEN',nest:'NEST MATRIARCH',
 hospital:'THE SURGEON',freight:'COLD-CHAIN HULK',signal:'ANTENNA MOTHER',canteen:'LARDER QUEEN',dormitory:'NIGHT MOTHER',office:'THE EXECUTIVE'
});
export function bossName(operation){return NAMES[operation]??'MATRIARCH';}
/** True when the boss already has a signature move from the encounter rules. */
export function bossHasSignature(enemy){return enemy?.encounter==='nest'||enemy?.bossMechanic==='pulse'||enemy?.encounter==='hospital-isolation'||enemy?.encounter==='freight-cold';}
/** Which phase a boss is in from its health. */
export function bossPhase(enemy){return enemy&&enemy.maxHp>0&&enemy.hp/enemy.maxHp<=BOSS_RULES.phaseTwoAt?2:1;}
/** Scale a fresh boss for a real fight; returns the enemy. */
export function prepareBoss(enemy,{operation=null,scale=BOSS_RULES.hpScale}={}){
 if(!enemy||enemy.variant!=='boss'||enemy.bossPrepared)return enemy;
 const hp=Math.max(1,Math.round((enemy.maxHp??enemy.hp)*scale));
 enemy.hp=enemy.maxHp=hp;enemy.bossPrepared=true;enemy.bossName=bossName(operation);enemy.bossPhase=1;
 enemy.fanTimer=BOSS_RULES.fanEvery*.6;enemy.volleyTimer=BOSS_RULES.volleyEvery*.5;enemy.volleyWindup=0;enemy.volleyTurn=0;
 enemy.spawnDelay=Math.max(enemy.spawnDelay??0,BOSS_RULES.introDelay);
 return enemy;
}
/**
 * Advance a boss's extra attacks. Callbacks:
 *  fan(boss,directionToPlayer) · volley(boss,offset) · summon(boss,count) · enraged(boss) · telegraph(boss,progress)
 * Returns the phase.
 */
export function stepBoss(boss,player,dt,{lineOfSight=()=>true,fan=()=>{},volley=()=>{},summon=()=>{},enraged=()=>{},telegraph=()=>{}}={}){
 if(!boss?.bossPrepared||boss.hp<=0||(boss.spawnDelay??0)>0||!(dt>0))return boss?.bossPhase??1;
 const phase=bossPhase(boss);
 if(phase===2&&boss.bossPhase!==2){boss.bossPhase=2;boss.speed=(boss.speed??1.45)*BOSS_RULES.enrageSpeed;boss.volleyTimer=1.2;summon(boss,BOSS_RULES.adds);enraged(boss);}
 const busy=(boss.pulseWindup??0)>0||(boss.shriekWindup??0)>0||(boss.chargeWindup??0)>0||(boss.chargeRemaining??0)>0||(boss.staggerTime??0)>0;
 const d=Math.hypot(player.x-boss.x,player.z-boss.z),sees=lineOfSight(boss.x,boss.z,player.x,player.z);
 if(!bossHasSignature(boss)){
  boss.fanTimer=Math.max(0,(boss.fanTimer??0)-dt);
  if(boss.fanTimer===0&&!busy&&sees&&d>2.2&&d<=BOSS_RULES.fanRange){boss.fanTimer=BOSS_RULES.fanEvery*(phase===2?.75:1);fan(boss,{x:(player.x-boss.x)/(d||1),z:(player.z-boss.z)/(d||1)});}
 }
 if(phase===2){
  if((boss.volleyWindup??0)>0){
   boss.volleyWindup=Math.max(0,boss.volleyWindup-dt);telegraph(boss,1-boss.volleyWindup/BOSS_RULES.volleyWindup);
   if(boss.volleyWindup===0){boss.volleyTurn=(boss.volleyTurn??0)+1;volley(boss,boss.volleyTurn*Math.PI/BOSS_RULES.volleyCount);telegraph(boss,0);}
  }else{
   boss.volleyTimer=Math.max(0,(boss.volleyTimer??0)-dt);
   if(boss.volleyTimer===0&&!busy&&d<=14){boss.volleyTimer=BOSS_RULES.volleyEvery;boss.volleyWindup=BOSS_RULES.volleyWindup;telegraph(boss,.001);}
  }
 }
 return phase;
}

/** Top-of-screen boss bar. Pass a document; returns {show(boss),update(boss),hide()}. */
export function createBossBar(doc=globalThis.document){
 if(!doc?.createElement)return {show(){},update(){},hide(){}};
 let node=doc.getElementById('boss-bar');
 if(!node){node=doc.createElement('div');node.id='boss-bar';node.hidden=true;node.setAttribute('role','status');node.innerHTML='<b class="boss-bar-name"></b><span class="boss-bar-track"><i class="boss-bar-fill"></i><i class="boss-bar-mark"></i></span>';doc.body.append(node);}
 const name=node.querySelector('.boss-bar-name'),fill=node.querySelector('.boss-bar-fill');let last=-1;
 return {
  show(boss){node.hidden=false;name.textContent=boss.bossName??'MATRIARCH';last=-1;this.update(boss);},
  update(boss){if(!boss)return;const ratio=Math.max(0,Math.min(1,boss.hp/Math.max(1,boss.maxHp)));if(Math.abs(ratio-last)<.002)return;last=ratio;fill.style.transform=`scaleX(${ratio})`;node.classList.toggle('enraged',bossPhase(boss)===2);node.setAttribute('aria-label',`${boss.bossName}: ${Math.round(ratio*100)}% health`);},
  hide(){node.hidden=true;}
 };
}

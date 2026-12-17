/**
 * Horde: one arena, endless waves. Each wave is bigger and tougher; every 5th
 * wave brings a boss, every 3rd cleared wave offers a perk, and every cleared
 * wave restocks some ammo and health. The run ends when the operator falls.
 * This module is pure logic; main.js passes in spawning and the world checks.
 */
export const HORDE_ARENA=Object.freeze({x:75,z:43,w:22,h:20,name:'EVACUATION'});
export const HORDE_RULES=Object.freeze({breather:4.5,trickle:1.1,groupMin:3,groupMax:5,minSpawnDistance:6.5,healPerWave:12,perkEvery:3,bossEvery:5});

// Kinds join the mix as waves go on: [first wave, kind].
const UNLOCKS=[[2,'runner'],[3,'spitter'],[4,'brute'],[5,'charger'],[6,'screecher'],[7,'leaper'],[8,'mender'],[9,'sentinel']];
export function waveSize(wave){return Math.min(60,6+Math.round(wave*3.2));}
export function waveHealthScale(wave){return 1+.09*Math.max(0,wave-1);}
export function specialShare(wave){return Math.min(.45,.12+.025*wave);}
export function isBossWave(wave){return wave>0&&wave%HORDE_RULES.bossEvery===0;}

/** The list of kinds for a wave, deterministic for a seed. */
export function waveRoster(wave,rng=Math.random){
 const kinds=UNLOCKS.filter(([w])=>wave>=w).map(([,k])=>k),size=waveSize(wave),out=[];
 for(let i=0;i<size;i++)out.push(kinds.length&&rng()<specialShare(wave)?kinds[Math.floor(rng()*kinds.length)%kinds.length]:'normal');
 if(isBossWave(wave))out.splice(Math.min(4,out.length),0,'boss');
 return out;
}

/** Spawn points on the arena edge, at least `min` tiles from the player. */
export function spawnPoints(arena,player,isFree,min=HORDE_RULES.minSpawnDistance){
 const pts=[];
 for(let i=1;i<arena.w-1;i+=1.5){pts.push([arena.x+i,arena.z+1],[arena.x+i,arena.z+arena.h-1.5]);}
 for(let j=1;j<arena.h-1;j+=1.5){pts.push([arena.x+1,arena.z+j],[arena.x+arena.w-1.5,arena.z+j]);}
 return pts.filter(([x,z])=>Math.hypot(x-player.x,z-player.z)>=min&&isFree(x,z));
}

export function createHorde({arena=HORDE_ARENA,player,isFree=()=>true,spawn=()=>null,onWaveStart=()=>{},onWaveCleared=()=>{},rng=Math.random}={}){
 let wave=0,queue=[],timer=2.5,breather=true,spawned=[],clearedWaves=0;
 function startWave(){wave++;queue=waveRoster(wave,rng);spawned=[];breather=false;timer=.4;onWaveStart({wave,size:queue.length,boss:isBossWave(wave)});}
 function spawnGroup(){
  const pts=spawnPoints(arena,player,isFree);if(!pts.length)return;
  const n=Math.min(queue.length,HORDE_RULES.groupMin+Math.floor(rng()*(HORDE_RULES.groupMax-HORDE_RULES.groupMin+1)));
  const [cx,cz]=pts[Math.floor(rng()*pts.length)%pts.length];
  for(let i=0;i<n;i++){const kind=queue.shift();const a=rng()*Math.PI*2,r=i?.6+rng()*.6:0;let x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(!isFree(x,z)){x=cx;z=cz;}
   const enemy=spawn(x,z,kind,{wave,scale:waveHealthScale(wave)});if(enemy)spawned.push(enemy);}
 }
 return {
  get wave(){return wave;},get clearedWaves(){return clearedWaves;},get breather(){return breather;},
  get remaining(){return queue.length+spawned.filter(e=>e.hp>0).length;},
  update(dt){
   timer-=dt;
   if(breather){if(timer<=0)startWave();return;}
   if(queue.length&&timer<=0){spawnGroup();timer=HORDE_RULES.trickle*(wave>12?.8:1);}
   if(!queue.length&&spawned.every(e=>e.hp<=0)){clearedWaves=wave;breather=true;timer=HORDE_RULES.breather;onWaveCleared({wave,perk:wave%HORDE_RULES.perkEvery===0});}
  }
 };
}

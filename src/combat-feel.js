import * as THREE from '../vendor/three.module.js';
import {createCameraShake,createHitStop,effectBudget} from './game-feel.js?v=hordetop-r83';
import {createCorpses} from './roach-death.js?v=hordetop-r83';
import {flashRoach} from './roach.js?v=hordetop-r83';

const HEAVY={boss:1,sentinel:.7,brute:.6,charger:.55,mender:.5,screecher:.5};
const SHOTGUNS=new Set(['shotgun','scattergun']);
const HEAVY_GUNS=new Set(['shotgun','scattergun','lmg','marksman']);

/**
 * Combat juice, wired from main.js: camera shake, hit-stop, hit flash, corpses,
 * short-lived combat lights and a damage vignette. Never changes game state.
 */
export function createCombatFeel({scene,audio,combatEffects,floorAt=()=>0,isFloor=()=>true,document:doc=globalThis.document}={}){
 const shake=createCameraShake(),hitStop=createHitStop(),corpses=createCorpses(scene);
 const lights=[],lightTimers=[];let reduced=false,shakeScale=1,budget=effectBudget('medium'),light=0,beatTimer=0,combatLevel=0;
 let vignette=null;
 if(doc?.createElement&&doc.body){
  vignette=doc.createElement('div');vignette.id='damage-vignette';vignette.setAttribute('aria-hidden','true');
  Object.assign(vignette.style,{position:'fixed',inset:'0',pointerEvents:'none',opacity:'0',zIndex:'4',background:'radial-gradient(ellipse at center, rgba(0,0,0,0) 48%, rgba(170,18,12,.55) 100%)'});
  doc.body.appendChild(vignette);
 }
 function ensureLights(){
  while(lights.length<budget.lights){const l=new THREE.PointLight(0xffc27a,0,9,2);l.position.set(0,-50,0);scene.add(l);lights.push(l);lightTimers.push({life:0,max:1,peak:0});}
  lights.forEach((l,i)=>{l.visible=i<budget.lights&&!reduced;});
 }
 function flashLight(x,y,z,color,intensity,duration){
  if(reduced||!budget.lights)return;
  const index=light++%budget.lights,l=lights[index],t=lightTimers[index];if(!l)return;
  l.color.setHex(color);l.position.set(x,y,z);t.life=t.max=duration;t.peak=intensity;l.intensity=intensity;
 }
 return {
  /** Muzzle flash light and a weapon-scaled nudge. */
  shot(x,z,angle,type='rifle',at=null){
   if(reduced)return;
   shake.add(SHOTGUNS.has(type)?.16:HEAVY_GUNS.has(type)?.08:.035);
   if(at)flashLight(at.x-Math.sin(angle)*.15,at.y+.12,at.z-Math.cos(angle)*.15,0xffc27a,SHOTGUNS.has(type)?26:18,.06);
   else flashLight(x-Math.sin(angle)*1.2,1.3,z-Math.cos(angle)*1.2,0xffc27a,SHOTGUNS.has(type)?26:18,.06);
  },
  hit(enemy,direction){
   audio?.hit?.(!!HEAVY[enemy?.variant]);
   if(reduced||!enemy?.mesh||enemy.mesh.visible===false)return;
   flashRoach(enemy.mesh,HEAVY[enemy.variant]?.5:1);
   shake.add(.03);
  },
  /** Take the dead roach's mesh as a corpse. Returns true when the mesh was kept. */
  kill(enemy){
   if(!enemy?.mesh||enemy.feelKilled)return false;enemy.feelKilled=true;
   const weight=HEAVY[enemy.variant]??0,seen=enemy.mesh.visible!==false;
   audio?.kill?.(enemy.variant);
   if(reduced||!seen)return false;
   const floor=floorAt(enemy.x,enemy.z);
   combatEffects?.deathBurst?.(enemy.x,enemy.z,floor,isFloor,enemy.scale??enemy.mesh.scale?.x??1);
   shake.add(.22+weight*.4);if(weight)hitStop.trigger(.035+weight*.05);
   enemy.healthBar?.group&&(enemy.healthBar.group.visible=false);
   corpses.add(enemy.mesh,{x:enemy.x,z:enemy.z,floor});
   return true;
  },
  hurt(damage=10){
   shake.add(Math.min(.55,.2+damage/60));
   if(reduced)return;
   vignette?.animate?.([{opacity:Math.min(1,.45+damage/40)},{opacity:0}],{duration:420,easing:'ease-out'});
  },
  explosion({x,z,radius=3},player){
   const d=player?Math.hypot(player.x-x,player.z-z):0;
   shake.add(Math.max(.15,1-d/(radius*4))*.9);if(d<radius*2)hitStop.trigger(.06);
   if(reduced)return;
   flashLight(x,1.6,z,0xffa040,90,.32);
  },
  /** Low-health heartbeat and combat swell; call once per running frame. */
  pulse(dt,{hpRatio=1,combat=false}={}){
   if(!(dt>0))return;
   beatTimer-=dt;
   const low=hpRatio>0&&hpRatio<.3;if(vignette?.classList&&vignette.classList.contains('low-hp')!==low)vignette.classList.toggle('low-hp',low);
   if(hpRatio>0&&hpRatio<.3&&beatTimer<=0){beatTimer=.62+hpRatio*1.6;audio?.heartbeat?.(1-hpRatio/.3*.6);}
   combatLevel+=((combat?1:0)-combatLevel)*(1-Math.exp(-dt*(combat?2.5:.6)));
   audio?.setIntensity?.(combatLevel);
  },
  /** Simulation seconds to run this frame after hit-stop. */
  consume(elapsed){return hitStop.consume(elapsed);},
  cameraOffset(dt){const o=shake.update(dt);return shakeScale===1?o:{...o,x:o.x*shakeScale,z:o.z*shakeScale};},
  update(dt){
   corpses.update(dt);
   if(dt>0)lights.forEach((l,i)=>{const t=lightTimers[i];if(t.life<=0){l.intensity=0;return;}t.life-=dt;l.intensity=Math.max(0,t.peak*(t.life/t.max));});
  },
  applySettings(settings={}){
   // "Reduce flashes" only removes flashes and lights; shake has its own slider, and corpses
   // always stay (they are dark now, and removing them made it hard to see what died).
   reduced=!!settings.reducedEffects;budget=effectBudget(settings.quality);shakeScale=Number.isFinite(settings.screenShake)?Math.max(0,Math.min(1,settings.screenShake)):(reduced?0:1);
   shake.setEnabled(shakeScale>0);hitStop.setEnabled(shakeScale>0);corpses.setLimit(budget.corpses);
   combatEffects?.setBudget?.(budget.particles);ensureLights();
  },
  clear(){corpses.clear();shake.reset();hitStop.reset();lights.forEach((l,i)=>{l.intensity=0;lightTimers[i].life=0;});},
  corpseCount:()=>corpses.count()
 };
}

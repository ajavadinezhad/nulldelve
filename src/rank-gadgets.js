import * as THREE from '../vendor/three.module.js';
/**
 * Rank gadgets that work on their own (no extra buttons): auto-turrets, medic drone,
 * proximity mines, decoy beacon and burning roaches. The game passes in damage, heal and
 * line-of-sight callbacks; this module owns timers, targets and the small 3D props.
 */
export const GADGET_RULES=Object.freeze({
 turret:Object.freeze({range:8,interval:.7,damage:1,orbit:1.05}),
 drone:Object.freeze({healPerSecond:1}),
 mine:Object.freeze({interval:9,maxArmed:3,arm:.8,trigger:1.1,radius:2.2,damage:6}),
 decoy:Object.freeze({cooldown:25,duration:6,pull:10,hp:12}),
 burn:Object.freeze({duration:3,interval:1,damage:1}),
 shock:Object.freeze({range:3.2,targets:2,share:.5})
});
const YELLOW=0xffc400,BLACK=0x141310;
function prop(scene,kind){
 if(!scene)return null;const group=new THREE.Group();group.name='rank-'+kind;
 const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.55,metalness:.2,...extra});
 if(kind==='turret'){
  const body=new THREE.Mesh(new THREE.BoxGeometry(.34,.22,.34),mat(BLACK));body.position.y=1.15;
  const band=new THREE.Mesh(new THREE.BoxGeometry(.36,.07,.36),mat(YELLOW,{emissive:YELLOW,emissiveIntensity:.35}));band.position.y=1.15;
  const barrel=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,.42),mat(0x3a3a36));barrel.position.set(0,1.17,-.3);barrel.name='barrel';
  group.add(body,band,barrel);
 }else if(kind==='drone'){
  const core=new THREE.Mesh(new THREE.SphereGeometry(.17,12,8),mat(0xf2f2ee));core.position.y=1.5;
  const light=new THREE.Mesh(new THREE.BoxGeometry(.2,.05,.2),mat(0x58e08a,{emissive:0x58e08a,emissiveIntensity:.9}));light.position.y=1.68;
  group.add(core,light);
 }else if(kind==='mine'){
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(.24,.28,.08,16),mat(YELLOW));disc.position.y=.05;
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.1,.1,.06,10),mat(0xe23b2e,{emissive:0xe23b2e,emissiveIntensity:.8}));cap.position.y=.11;cap.name='blink';
  group.add(disc,cap);
 }else if(kind==='decoy'){
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,1.3,8),mat(BLACK));pole.position.y=.65;
  const head=new THREE.Mesh(new THREE.BoxGeometry(.26,.26,.26),mat(YELLOW,{emissive:YELLOW,emissiveIntensity:.8}));head.position.y=1.4;head.name='blink';
  const ring=new THREE.Mesh(new THREE.RingGeometry(.7,.82,28),new THREE.MeshBasicMaterial({color:YELLOW,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.05;ring.name='pulse';
  group.add(pole,head,ring);
 }
 scene.add(group);return group;
}
function drop(scene,group){if(!scene||!group)return;scene.remove(group);group.traverse(node=>{node.geometry?.dispose?.();node.material?.dispose?.();});}
const alive=enemy=>enemy&&enemy.hp>0&&(enemy.spawnDelay??0)<=0;
export function createRankGadgets({scene=null}={}){
 let effects={turrets:0,turretRate:1,medicDrone:false,mines:false,decoy:false};
 const turrets=[],mines=[];let drone=null,decoy=null,decoyCooldown=0,mineTimer=GADGET_RULES.mine.interval*.5,time=0;
 function configure(next={}){
  effects={turrets:Math.max(0,Math.min(3,Math.floor(next.turrets)||0)),turretRate:Number(next.turretRate)||1,medicDrone:!!next.medicDrone,mines:!!next.mines,decoy:!!next.decoy};
  while(turrets.length>effects.turrets)drop(scene,turrets.pop().mesh);
  while(turrets.length<effects.turrets)turrets.push({cooldown:.4+.3*turrets.length,mesh:prop(scene,'turret'),x:0,z:0});
  if(effects.medicDrone&&!drone)drone={mesh:prop(scene,'drone')};if(!effects.medicDrone&&drone){drop(scene,drone.mesh);drone=null;}
  if(!effects.mines)reset();
 }
 function reset(){for(const mine of mines.splice(0))drop(scene,mine.mesh);if(decoy){drop(scene,decoy.mesh);decoy=null;}decoyCooldown=0;mineTimer=GADGET_RULES.mine.interval*.5;}
 function nearest(x,z,enemies,range,lineOfSight){let best=null,distance=range;for(const enemy of enemies){if(!alive(enemy))continue;const d=Math.hypot(enemy.x-x,enemy.z-z);if(d<=distance&&(!lineOfSight||lineOfSight(x,z,enemy.x,enemy.z))){best=enemy;distance=d;}}return best;}
 function explode(mine,enemies,ctx){
  const rule=GADGET_RULES.mine;ctx.explode?.(mine.x,mine.z,rule.radius);
  for(const enemy of enemies)if(alive(enemy)&&Math.hypot(enemy.x-mine.x,enemy.z-mine.z)<=rule.radius+(enemy.radius??.32))ctx.damage?.(enemy,rule.damage,'mine');
 }
 /** One fixed step. ctx: {player,enemies,combat,floor,lineOfSight,damage,heal,trace,explode,reducedEffects}. */
 function update(dt,ctx={}){
  if(!Number.isFinite(dt)||dt<=0||!ctx.player)return;dt=Math.min(dt,.1);time+=dt;
  const {player,enemies=[],combat=false,lineOfSight=null}=ctx,floor=Number(ctx.floor)||0;
  // Turrets orbit the operator and fire at the nearest roach they can see.
  turrets.forEach((turret,index)=>{
   const angle=time*1.4+index*Math.PI*2/Math.max(1,turrets.length);turret.x=player.x+Math.cos(angle)*GADGET_RULES.turret.orbit;turret.z=player.z+Math.sin(angle)*GADGET_RULES.turret.orbit;
   turret.cooldown=Math.max(0,turret.cooldown-dt);const target=nearest(turret.x,turret.z,enemies,GADGET_RULES.turret.range,lineOfSight);
   if(turret.mesh){turret.mesh.position.set(turret.x,floor,turret.z);if(target)turret.mesh.rotation.y=Math.atan2(-(target.x-turret.x),-(target.z-turret.z));}
   if(target&&turret.cooldown===0){turret.cooldown=GADGET_RULES.turret.interval/effects.turretRate;ctx.trace?.(turret.x,turret.z,target.x,target.z,YELLOW);ctx.damage?.(target,GADGET_RULES.turret.damage,'turret');}
  });
  if(drone){if(drone.mesh)drone.mesh.position.set(player.x-.7,floor+Math.sin(time*3)*.08,player.z+.5);if(combat&&player.hp>0&&player.hp<player.maxHp)ctx.heal?.(GADGET_RULES.drone.healPerSecond*dt);}
  if(effects.mines){
   if(combat){mineTimer-=dt;if(mineTimer<=0&&mines.length<GADGET_RULES.mine.maxArmed){mineTimer=GADGET_RULES.mine.interval;const mine={x:player.x,z:player.z,arm:GADGET_RULES.mine.arm,mesh:prop(scene,'mine')};mine.mesh?.position.set(mine.x,floor,mine.z);mines.push(mine);}}
   for(let i=mines.length-1;i>=0;i--){const mine=mines[i];mine.arm=Math.max(0,mine.arm-dt);const blink=mine.mesh?.getObjectByName('blink');if(blink)blink.visible=mine.arm>0||Math.sin(time*8)>0;if(mine.arm>0)continue;if(enemies.some(enemy=>alive(enemy)&&Math.hypot(enemy.x-mine.x,enemy.z-mine.z)<=GADGET_RULES.mine.trigger+(enemy.radius??.32))){mines.splice(i,1);drop(scene,mine.mesh);explode(mine,enemies,ctx);}}
  }
  decoyCooldown=Math.max(0,decoyCooldown-dt);
  if(decoy){decoy.remaining-=dt;const pulse=decoy.mesh?.getObjectByName('pulse');if(pulse&&!ctx.reducedEffects)pulse.scale.setScalar(1+.25*Math.sin(time*6));if(decoy.remaining<=0||decoy.hp<=0){drop(scene,decoy.mesh);decoy=null;}}
  // Burning roaches lose 1 health a second for 3 seconds.
  for(const enemy of enemies){if(!enemy.burn||!alive(enemy)){if(enemy&&enemy.hp<=0)enemy.burn=null;continue;}enemy.burn.remaining-=dt;enemy.burn.tick-=dt;if(enemy.burn.tick<=0){enemy.burn.tick+=GADGET_RULES.burn.interval;ctx.damage?.(enemy,GADGET_RULES.burn.damage,'burn');}if(enemy.burn&&enemy.burn.remaining<=0)enemy.burn=null;}
 }
 function ignite(enemy){if(!alive(enemy))return false;enemy.burn={remaining:GADGET_RULES.burn.duration+.05,tick:GADGET_RULES.burn.interval};return true;}
 /** Up to two other roaches near the hit one, for shock rounds. */
 function shockTargets(source,enemies,lineOfSight=null){return enemies.filter(enemy=>enemy!==source&&alive(enemy)&&Math.hypot(enemy.x-source.x,enemy.z-source.z)<=GADGET_RULES.shock.range&&(!lineOfSight||lineOfSight(source.x,source.z,enemy.x,enemy.z))).sort((a,b)=>Math.hypot(a.x-source.x,a.z-source.z)-Math.hypot(b.x-source.x,b.z-source.z)).slice(0,GADGET_RULES.shock.targets);}
 function onPlayerHurt(player,floor=0){if(!effects.decoy||decoy||decoyCooldown>0||!player)return false;decoyCooldown=GADGET_RULES.decoy.cooldown;decoy={x:player.x,z:player.z,radius:.4,hp:GADGET_RULES.decoy.hp,remaining:GADGET_RULES.decoy.duration,mesh:prop(scene,'decoy')};decoy.mesh?.position.set(decoy.x,floor,decoy.z);return true;}
 function decoyTarget(enemy){return decoy&&enemy&&Math.hypot(enemy.x-decoy.x,enemy.z-decoy.z)<=GADGET_RULES.decoy.pull?decoy:null;}
 function biteDecoy(){if(decoy)decoy.hp-=1;}
 function setVisible(value){for(const item of [...turrets,drone,...mines,decoy])if(item?.mesh)item.mesh.visible=!!value;}
 return {configure,reset,update,ignite,shockTargets,onPlayerHurt,decoyTarget,biteDecoy,setVisible,get state(){return {turrets:turrets.map(t=>({x:t.x,z:t.z,cooldown:t.cooldown})),drone:!!drone,mines:mines.map(m=>({x:m.x,z:m.z,arm:m.arm})),decoy:decoy?{x:decoy.x,z:decoy.z,hp:decoy.hp,remaining:decoy.remaining}:null,decoyCooldown,effects:{...effects}};}};
}

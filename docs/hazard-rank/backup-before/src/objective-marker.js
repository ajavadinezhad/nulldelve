import * as THREE from '../vendor/three.module.js';
import {OBJECTIVE_RULES} from './room-objectives.js?v=fun-r70';
/** World cues for the active room goal: a circle to hold, an exit, a console, or the elite's ring. */
const COLORS={hold:0x8fe3a4,escape:0x9fd3ff,protect:0x6fc6e8,hunt:0xf2c14e,gas:0xb7d96a,danger:0xee826a};
export function createObjectiveMarker(scene){
 const group=new THREE.Group();group.visible=false;scene.add(group);
 const ringMaterial=new THREE.MeshBasicMaterial({color:COLORS.hold,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide});
 const fillMaterial=new THREE.MeshBasicMaterial({color:COLORS.hold,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide});
 const ring=new THREE.Mesh(new THREE.RingGeometry(.9,1,48),ringMaterial),fill=new THREE.Mesh(new THREE.CircleGeometry(1,48),fillMaterial);
 ring.rotation.x=fill.rotation.x=-Math.PI/2;ring.position.y=.05;fill.position.y=.04;group.add(ring,fill);
 const consoleMesh=new THREE.Mesh(new THREE.BoxGeometry(.8,1.1,.8),new THREE.MeshStandardMaterial({color:0x31414f,emissive:COLORS.protect,emissiveIntensity:.35,roughness:.6}));
 consoleMesh.position.y=.55;group.add(consoleMesh);
 const eliteMaterial=new THREE.MeshBasicMaterial({color:COLORS.hunt,transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide});
 const eliteRing=new THREE.Mesh(new THREE.RingGeometry(.62,.76,32),eliteMaterial);eliteRing.rotation.x=-Math.PI/2;eliteRing.visible=false;scene.add(eliteRing);
 function update({objective=null,elite=null,time=0,reducedEffects=false}={}){
  const active=objective&&objective.status==='active';
  group.visible=!!active&&objective.type!=='hunt';
  eliteRing.visible=!!(active&&objective.type==='hunt'&&elite&&elite.hp>0&&elite.mesh?.visible);
  if(eliteRing.visible){eliteRing.position.set(elite.x,.06,elite.z);eliteRing.scale.setScalar(reducedEffects?1:1+Math.sin(time*8)*.08);}
  if(!group.visible)return;
  group.position.set(objective.x,0,objective.z);
  const gas=objective.type==='escape'&&objective.timer<=0,color=gas?COLORS.gas:objective.type==='protect'&&objective.hp<=40?COLORS.danger:COLORS[objective.type];
  ringMaterial.color.setHex(color);fillMaterial.color.setHex(color);
  const radius=objective.type==='hold'?OBJECTIVE_RULES.hold.radius:objective.type==='escape'?OBJECTIVE_RULES.escape.radius:OBJECTIVE_RULES.protect.reach;
  const pulse=reducedEffects?1:1+Math.sin(time*5)*.04;
  ring.scale.setScalar(radius*pulse);
  // Hold fills inward-out as you stand in it; the others show a soft disc.
  fill.scale.setScalar(objective.type==='hold'?Math.max(.05,radius*objective.progress):radius*.95);
  consoleMesh.visible=objective.type==='protect';
  if(consoleMesh.visible)consoleMesh.material.emissive.setHex(color);
 }
 function dispose(){scene.remove(group);scene.remove(eliteRing);for(const mesh of [ring,fill,consoleMesh,eliteRing]){mesh.geometry.dispose();mesh.material.dispose();}}
 return {update,dispose};
}

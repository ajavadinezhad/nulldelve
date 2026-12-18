import * as THREE from '../vendor/three.module.js';
import {poseRoachDeath} from './roach.js?v=hordetop-r83';
// Corpses must never read as live roaches: once the death flip ends they turn dark and
// flat, shrink a little, leave a bright splat, and clear away after a short rest.
const corpseMaterial=new THREE.MeshStandardMaterial({color:0x1c1814,roughness:1,metalness:0});
const splatGeometry=new THREE.CircleGeometry(.5,14);
/** Dead roaches play a short death animation, rest on the floor, then sink away. */
export function createCorpses(scene,{dying=.35,rest=2.5,sink=.8}={}){
 const corpses=[];let limit=18;
 function remove(index){const [c]=corpses.splice(index,1);scene.remove(c.mesh);if(c.splat){scene.remove(c.splat);c.splat.material.dispose();}}
 return {
  add(mesh,{x,z,floor=0}={}){
   if(!mesh)return;
   if(limit<=0){scene.remove(mesh);return;}
   while(corpses.length>=limit)remove(0);
   if(Number.isFinite(x)&&Number.isFinite(z))mesh.position.set(x,floor,z);
   mesh.visible=true;if(!mesh.parent)scene.add(mesh);
   let splat=null;
   if(scene.add&&Number.isFinite(mesh.position.x)){splat=new THREE.Mesh(splatGeometry,new THREE.MeshBasicMaterial({color:0xc8d23a,transparent:true,opacity:.75,depthWrite:false}));splat.rotation.x=-Math.PI/2;splat.position.set(mesh.position.x,(mesh.position.y||0)+.03,mesh.position.z);splat.scale.setScalar(.35*(mesh.scale?.x||1));scene.add(splat);}
   corpses.push({mesh,age:0,floor:mesh.position.y,splat,dark:false});poseRoachDeath(mesh,0);
  },
  update(dt){
   if(!(dt>0))return;
   for(let i=corpses.length-1;i>=0;i--){
    const c=corpses[i];c.age+=dt;
    if(c.age<=dying+dt)poseRoachDeath(c.mesh,c.age/dying);
    else if(!c.dark){c.dark=true;c.mesh.traverse?.(part=>{if(part.isMesh&&part.material&&!part.material.transparent)part.material=corpseMaterial;});c.mesh.scale?.multiplyScalar(.85);}
    if(c.splat){const grow=Math.min(1,c.age/.25);c.splat.scale.setScalar((.35+grow*.55)*(c.mesh.scale?.x||1));c.splat.material.opacity=.75*Math.max(0,1-Math.max(0,c.age-dying-rest*.5)/(rest*.5+sink));}
    const sinking=c.age-dying-rest;
    if(sinking>0)c.mesh.position.y=c.floor-Math.min(1,sinking/sink)*.7*c.mesh.scale.y;
    if(sinking>=sink)remove(i);
   }
  },
  setLimit(n){limit=Math.max(0,Math.floor(Number(n)||0));while(corpses.length>limit)remove(0);},
  clear(){while(corpses.length)remove(0);},
  count:()=>corpses.length
 };
}

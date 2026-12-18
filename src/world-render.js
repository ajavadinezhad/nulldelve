import * as THREE from '../vendor/three.module.js';
import {HOSPITAL_ROOMS} from './hospital-layout.js?v=hordetop-r83';
/** Hazard tape: one tiny shared yellow/black diagonal-stripe texture for the wall tops (null outside a browser). */
function hazardTape(){
 if(typeof document==='undefined')return null;
 try{const canvas=document.createElement('canvas');canvas.width=canvas.height=64;const ctx=canvas.getContext('2d');if(!ctx)return null;ctx.fillStyle='#1a1916';ctx.fillRect(0,0,64,64);ctx.fillStyle='#e8b300';for(let i=-64;i<128;i+=32){ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i+16,0);ctx.lineTo(i+16-64,64);ctx.lineTo(i-64,64);ctx.closePath();ctx.fill();}
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=2;return texture;}catch{return null;}
}
/** Columns per draw batch. Splitting the 500-tile-wide world into column chunks lets the
 * camera (and the shadow camera) skip every batch off screen instead of drawing the whole map. */
export const WORLD_CHUNK=32;
/** Shared batches keep the facility and clinical wing cheap to draw; each batch covers one column chunk. */
export function buildWorld(scene,map,width,height){
 const hospitalStart=Math.min(...HOSPITAL_ROOMS.map(room=>room.x))-1,floors=new Map(),walls=new Map();
 const push=(bucket,key,item)=>{let list=bucket.get(key);if(!list)bucket.set(key,list=[]);list.push(item);};
 for(let z=0;z<height;z++)for(let x=0;x<width;x++){
  const region=x>=153?2:x>=hospitalStart?1:0,chunk=Math.floor(x/WORLD_CHUNK);
  if(map[z][x]===0)push(floors,chunk+':'+((region*3)+(x*13+z*7)%3),[x,z]);
  else if(map[z+1]?.[x]===0||map[z-1]?.[x]===0||map[z]?.[x+1]===0||map[z]?.[x-1]===0)push(walls,chunk+':'+region,[x,z]);
 }
 const tape=hazardTape();
 const dummy=new THREE.Object3D(),floorGeo=new THREE.PlaneGeometry(.97,.97),boxGeo=new THREE.BoxGeometry(1,1,1);
 const floorMaterials=[0x2f302b,0x33342e,0x2b2c27,0x9daeb3,0xa7b7bb,0x97a9b0,0x41484c,0x4e5152,0x3d484b].map(color=>new THREE.MeshStandardMaterial({color,roughness:.9}));
 const wallMaterials=new Map();const wallMaterial=(cap,color)=>{const key=cap?'tape':color;if(!wallMaterials.has(key))wallMaterials.set(key,new THREE.MeshStandardMaterial(cap?{color:0xffffff,map:tape,roughness:.7}:{color,roughness:.85}));return wallMaterials.get(key);};
 for(const [key,items] of floors){const i=Number(key.split(':')[1]);const mesh=new THREE.InstancedMesh(floorGeo,floorMaterials[i],items.length);mesh.name=i<3?'facility-floor':i<6?'hospital-floor':'freight-floor';items.forEach(([x,z],n)=>{dummy.position.set(x,0,z);dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix);});mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;scene.add(mesh);}
 for(const [key,items] of walls){const region=Number(key.split(':')[1]);for(const [y,w,h,d,color]of [[.72,.98,1.44,.98,region===2?0x71614d:region?0x9ba9af:0x4c5954],[1.48,1.02,.08,1.02,region===2?0xa99679:region?0xd5dcde:0x899387],[.18,1.01,.16,1.01,region===2?0x394652:region?0x4a6574:0x293831]]){
  const cap=y===1.48&&tape,mesh=new THREE.InstancedMesh(boxGeo,wallMaterial(cap,color),items.length);if(cap)mesh.userData.hazardTape=true;mesh.name=region===2?'freight-wall':region?'hospital-wall':'facility-wall';items.forEach(([x,z],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,0,0);dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});mesh.computeBoundingSphere();mesh.castShadow=true;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;scene.add(mesh);
 }}
}

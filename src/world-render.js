import * as THREE from '../vendor/three.module.js';
import {HOSPITAL_ROOMS} from './hospital-layout.js?v=gunswap-r95';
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
/** Linked caverns: tiles the hive carved get dark organic floor; walls beside them become rough rock. */
const CAVE_FLOORS=[0x2c2329,0x31272d,0x282026],CAVE_ROCK=[0x3b3237,0x463a3f,0x33292f];
const caveHash=(x,z)=>{let h=Math.imul(x*374761393+z*668265263,1274126177);h^=h>>>15;return (h>>>0)/4294967296;};
export function buildWorld(scene,map,width,height,{cave=null}={}){
 const hospitalStart=Math.min(...HOSPITAL_ROOMS.map(room=>room.x))-1,floors=new Map(),walls=new Map();
 const caveFloors=new Map(),rocks=new Map();
 const push=(bucket,key,item)=>{let list=bucket.get(key);if(!list)bucket.set(key,list=[]);list.push(item);};
 for(let z=0;z<height;z++)for(let x=0;x<width;x++){
  const region=x>=153?2:x>=hospitalStart?1:0,chunk=Math.floor(x/WORLD_CHUNK);
  if(map[z][x]===0){if(cave?.has(z*width+x))push(caveFloors,chunk+':'+((x*13+z*7)%3),[x,z]);else push(floors,chunk+':'+((region*3)+(x*13+z*7)%3),[x,z]);}
  else if(map[z+1]?.[x]===0||map[z-1]?.[x]===0||map[z]?.[x+1]===0||map[z]?.[x-1]===0){
   const rocky=cave&&[[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,-1],[1,-1],[-1,1]].some(([dx,dz])=>cave.has((z+dz)*width+x+dx));
   if(rocky)push(rocks,chunk+':'+(Math.floor(caveHash(x,z)*3)),[x,z]);else push(walls,chunk+':'+region,[x,z]);
  }
 }
 const tape=hazardTape();
 const dummy=new THREE.Object3D(),floorGeo=new THREE.PlaneGeometry(.97,.97),boxGeo=new THREE.BoxGeometry(1,1,1);
 const floorMaterials=[0x2f302b,0x33342e,0x2b2c27,0x9daeb3,0xa7b7bb,0x97a9b0,0x41484c,0x4e5152,0x3d484b].map(color=>new THREE.MeshStandardMaterial({color,roughness:.9}));
 const wallMaterials=new Map();const wallMaterial=(cap,color)=>{const key=cap?'tape':color;if(!wallMaterials.has(key))wallMaterials.set(key,new THREE.MeshStandardMaterial(cap?{color:0xffffff,map:tape,roughness:.7}:{color,roughness:.85}));return wallMaterials.get(key);};
 for(const [key,items] of floors){const i=Number(key.split(':')[1]);const mesh=new THREE.InstancedMesh(floorGeo,floorMaterials[i],items.length);mesh.name=i<3?'facility-floor':i<6?'hospital-floor':'freight-floor';items.forEach(([x,z],n)=>{dummy.position.set(x,0,z);dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix);});mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;scene.add(mesh);}
 for(const [key,items] of walls){const region=Number(key.split(':')[1]);for(const [y,w,h,d,color]of [[.72,.98,1.44,.98,region===2?0x71614d:region?0x9ba9af:0x4c5954],[1.48,1.02,.08,1.02,region===2?0xa99679:region?0xd5dcde:0x899387],[.18,1.01,.16,1.01,region===2?0x394652:region?0x4a6574:0x293831]]){
  const cap=y===1.48&&tape,mesh=new THREE.InstancedMesh(boxGeo,wallMaterial(cap,color),items.length);if(cap)mesh.userData.hazardTape=true;mesh.name=region===2?'freight-wall':region?'hospital-wall':'facility-wall';items.forEach(([x,z],i)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,0,0);dummy.scale.set(w,h,d);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});mesh.computeBoundingSphere();mesh.castShadow=true;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;scene.add(mesh);
 }}
 // Cave floor and rough rock: height, width and tilt vary per tile so the outline reads as natural stone.
 for(const [key,items] of caveFloors){const i=Number(key.split(':')[1]);const mesh=new THREE.InstancedMesh(floorGeo,new THREE.MeshStandardMaterial({color:CAVE_FLOORS[i],roughness:1}),items.length);mesh.name='cave-floor';items.forEach(([x,z],n)=>{dummy.position.set(x,0,z);dummy.rotation.set(-Math.PI/2,0,caveHash(z,x)*.5);dummy.scale.set(1.02,1.02,1);dummy.updateMatrix();mesh.setMatrixAt(n,dummy.matrix);});mesh.computeBoundingSphere();mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;scene.add(mesh);}
 const rockGeo=new THREE.DodecahedronGeometry(.72,0);
 for(const [key,items] of rocks){const i=Number(key.split(':')[1]);const mesh=new THREE.InstancedMesh(rockGeo,new THREE.MeshStandardMaterial({color:CAVE_ROCK[i],roughness:.95,flatShading:true}),items.length*2);mesh.name='cave-rock';let n=0;
  for(const [x,z] of items){const a=caveHash(x,z),b=caveHash(z+3,x+7),c=caveHash(x+11,z+5);
   dummy.position.set(x,.55+a*.35,z);dummy.rotation.set(b*.8,a*6.28,c*.6);dummy.scale.set(.95+b*.28,1.1+a*1.1,.95+c*.28);dummy.updateMatrix();mesh.setMatrixAt(n++,dummy.matrix);
   dummy.position.set(x+(b-.5)*.5,.2,z+(c-.5)*.5);dummy.rotation.set(c,b*6.28,a);dummy.scale.set(1.1,.6,1.1);dummy.updateMatrix();mesh.setMatrixAt(n++,dummy.matrix);}
  mesh.computeBoundingSphere();mesh.castShadow=true;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;scene.add(mesh);}
}

/** Rock outcrops the hive pushed up through a room floor: chunky stacked stones, one batch. */
export function addRockTiles(scene,tiles,width){
 if(!tiles?.size)return null;
 const geo=new THREE.DodecahedronGeometry(.62,0),dummy=new THREE.Object3D(),list=[...tiles];
 const mesh=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0x3f3439,roughness:.95,flatShading:true}),list.length*3);mesh.name='cave-rock';let n=0;
 for(const k of list){const x=k%width,z=Math.floor(k/width),a=caveHash(x,z),b=caveHash(z+5,x+2),c=caveHash(x+9,z+13);
  for(const [ox,oz,y,s,h] of [[0,0,.7,1.05,1.6+a*.8],[(b-.5)*.5,(c-.5)*.5,.25,1.2,.8],[(c-.5)*.6,(a-.5)*.6,1.4+a*.4,.7,.9]]){dummy.position.set(x+ox,y,z+oz);dummy.rotation.set(b*.7,a*6.28,c*.5);dummy.scale.set(s,h,s);dummy.updateMatrix();mesh.setMatrixAt(n++,dummy.matrix);}}
 mesh.computeBoundingSphere();mesh.castShadow=true;mesh.receiveShadow=true;mesh.matrixAutoUpdate=false;scene.add(mesh);return mesh;
}

import * as THREE from '../vendor/three.module.js';
/**
 * "Dark mood, punchy fights": lower base light, a soft operator light, warm or cold
 * pools of light on the floor of every room, and a few flickering fixtures.
 * Pools are one instanced additive decal, so they cost a single draw call.
 */
export const MOOD={sun:.55,ambient:.78,exposure:1.12,playerLight:{low:0,medium:55,high:65}};
export function moodIntensity(base,kind){return Number.isFinite(base)?base*(kind==='sun'?MOOD.sun:MOOD.ambient):0;}

/** Pool layout: one per room, two along the long axis of big rooms; never on walls. */
export function poolSpots(rooms=[],isFloor=()=>true){
 const spots=[];
 for(const room of rooms){
  if(!room||!Number.isFinite(room.x)||!Number.isFinite(room.w))continue;
  const cx=room.x+room.w/2-.5,cz=room.z+room.h/2-.5,big=Math.max(room.w,room.h)>=11,radius=Math.max(1.8,Math.min(4.2,Math.min(room.w,room.h)*.36));
  const candidates=big?(room.w>=room.h?[[cx-room.w*.24,cz],[cx+room.w*.24,cz]]:[[cx,cz-room.h*.24],[cx,cz+room.h*.24]]):[[cx,cz]];
  for(const [x,z] of candidates)if(isFloor(Math.round(x),Math.round(z)))spots.push({x,z,radius,flicker:(Math.round(x*7+z*13)%5)===0});
 }
 return spots;
}
function poolTexture(){
 const size=64;const data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const d=Math.hypot(x-size/2+.5,y-size/2+.5)/(size/2),a=Math.max(0,1-d)**2.2;const i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(a*255);}
 const texture=new THREE.DataTexture(data,size,size);texture.needsUpdate=true;return texture;
}
export function createMoodLighting({scene,renderer,rooms=[],isFloor,facilityLights=[]}){
 if(renderer){renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=MOOD.exposure;}
 const operatorLight=new THREE.PointLight(0xffe2bd,MOOD.playerLight.medium,17,2);operatorLight.position.set(0,6,0);scene.add(operatorLight);
 const spots=poolSpots(rooms,isFloor),texture=poolTexture(),geometry=new THREE.PlaneGeometry(2,2);
 const material=new THREE.MeshBasicMaterial({map:texture,color:0xffd9a0,transparent:true,opacity:.27,depthWrite:false,blending:THREE.AdditiveBlending});
 const steady=spots.filter(s=>!s.flicker),flickers=spots.filter(s=>s.flicker).slice(0,8);
 const pools=new THREE.InstancedMesh(geometry,material,Math.max(1,steady.length));pools.name='light-pools';pools.count=steady.length;pools.renderOrder=1;
 const dummy=new THREE.Object3D();steady.forEach((s,i)=>{dummy.position.set(s.x,.028,s.z);dummy.rotation.set(-Math.PI/2,0,0);dummy.scale.set(s.radius,s.radius,1);dummy.updateMatrix();pools.setMatrixAt(i,dummy.matrix);});
 scene.add(pools);
 const flickerMeshes=flickers.map((s,i)=>{const m=new THREE.Mesh(geometry,material.clone());m.rotation.x=-Math.PI/2;m.position.set(s.x,.029,s.z);m.scale.set(s.radius,s.radius,1);m.userData.seed=i*1.7+.3;m.renderOrder=1;scene.add(m);return m;});
 let quality='medium',time=0,steadyFlicker=false,blackout=1;
 const facility=facilityLights.filter(light=>light&&Number.isFinite(light.intensity)),facilityBase=new Map();
 return {
  spots:()=>spots.length,
  setTint(color){material.color.set(color);for(const m of flickerMeshes)m.material.color.set(color);},
  applyQuality(value,reducedEffects=false){steadyFlicker=!!reducedEffects;quality=['low','medium','high'].includes(value)?value:'medium';operatorLight.visible=quality!=='low';operatorLight.intensity=MOOD.playerLight[quality];material.opacity=(quality==="low"?.32:.27)*blackout;},
  /** Daily Breach Blackout: facility lights and pools scale to `level` (1 restores); the operator light stays on. */
  setBlackout(level){
   const next=Math.max(0,Math.min(1,Number.isFinite(level)?level:1));if(next===blackout)return;
   for(const light of facility){if(!facilityBase.has(light))facilityBase.set(light,light.intensity);light.intensity=facilityBase.get(light)*next;if(next===1)facilityBase.delete(light);}
   blackout=next;material.opacity=(quality==="low"?.32:.27)*blackout;
  },
  update(dt,{x,z,floor=0}={}){
   if(Number.isFinite(x)&&Number.isFinite(z))operatorLight.position.set(x,floor+6,z);
   if(!(dt>0))return;time+=dt;
   for(const m of flickerMeshes){if(steadyFlicker){m.material.opacity=.2*blackout;continue;}const s=m.userData.seed,wave=Math.sin(time*2.3+s)*Math.sin(time*7.1+s*3);const cut=Math.sin(time*.9+s*5)>.93?.15:1;m.material.opacity=(.14+Math.max(0,wave)*.12)*cut*blackout;}
  },
  dispose(){scene.remove(pools,operatorLight,...flickerMeshes);geometry.dispose();texture.dispose();material.dispose();for(const m of flickerMeshes)m.material.dispose();}
 };
}

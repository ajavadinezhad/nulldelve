import * as THREE from '../vendor/three.module.js';
/**
 * Layered explosions: flash, fireball, shockwave, smoke, debris and a scorch mark.
 * Geometry is shared; each live piece owns a cheap material so it can fade.
 */
const sphere=new THREE.SphereGeometry(1,12,8),ring=new THREE.RingGeometry(.82,1,40),disc=new THREE.CircleGeometry(1,20),chunk=new THREE.BoxGeometry(1,1,1),HOT=new THREE.Color(0xffc060),EMBER=new THREE.Color(0x7a1d08);
export function createExplosions(scene,{onBurst=null}={}){
 const pieces=[];let detail=1,serial=0;
 function add(geometry,material,{x,y,z,life,kind,velocity=null,scale=1,grow=0,opacity=1,rotateX=false,spin=0}){
  const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);mesh.scale.setScalar(scale);if(rotateX)mesh.rotation.x=-Math.PI/2;mesh.castShadow=false;scene.add(mesh);
  pieces.push({mesh,life,maxLife:life,kind,velocity,scale,grow,opacity,spin});
 }
 const additive=(color,opacity)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:THREE.AdditiveBlending});
 const plain=(color,opacity,side=THREE.FrontSide)=>new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side});
 function burst(x,z,radius=3){
  radius=Number.isFinite(radius)&&radius>0?radius:3;const r=radius/3;serial++;
  add(sphere,additive(0xfff3cf,1),{x,y:.6,z,life:.12,kind:'flash',scale:.6*r,grow:9*r});
  const fire=Math.round(4*detail);for(let i=0;i<fire;i++){const a=serial+i*2.4,d=(.25+(i%2)*.35)*r;add(sphere,additive(i%2?0xff8a2a:0xffb14a,.95),{x:x+Math.cos(a)*d,y:.45+i*.08,z:z+Math.sin(a)*d,life:.42+i*.05,kind:'fire',velocity:new THREE.Vector3(Math.cos(a)*.8,1.1,Math.sin(a)*.8),scale:.35*r,grow:2.2*r});}
  add(ring,plain(0xffcf8a,.85,THREE.DoubleSide),{x,y:.12,z,life:.38,kind:'wave',scale:.3,grow:radius*2.6,rotateX:true});
  const smoke=Math.round(5*detail);for(let i=0;i<smoke;i++){const a=serial*.7+i*1.25;add(sphere,plain(0x2b2a27,.55),{x:x+Math.cos(a)*.4*r,y:.5,z:z+Math.sin(a)*.4*r,life:1.6+i*.15,kind:'smoke',velocity:new THREE.Vector3(Math.cos(a)*.5,.9+(i%3)*.2,Math.sin(a)*.5),scale:.4*r,grow:.9*r});}
  const debris=Math.round(6*detail);for(let i=0;i<debris;i++){const a=serial*1.9+i*1.05,s=2.5+(i%3)*1.2;add(chunk,new THREE.MeshBasicMaterial({color:i%2?0x2d2a26:0x5a4a3a}),{x,y:.5,z,life:1.3,kind:'debris',velocity:new THREE.Vector3(Math.cos(a)*s,3.2+(i%2)*1.5,Math.sin(a)*s),scale:.09+(i%3)*.03,spin:6+i});}
  add(disc,plain(0x0c0a08,.72),{x,y:.031+(serial%5)*.0005,z,life:11,kind:'scorch',scale:radius*.42,rotateX:true});
  try{onBurst?.({x,z,radius});}catch{}
 }
 function update(dt){
  if(dt<=0)return;
  for(let i=pieces.length-1;i>=0;i--){
   const p=pieces[i];p.life-=dt;
   if(p.life<=0){scene.remove(p.mesh);p.mesh.material.dispose();pieces.splice(i,1);continue;}
   const t=1-p.life/p.maxLife,m=p.mesh;
   if(p.grow)m.scale.setScalar(p.scale+p.grow*(1-(1-t)**2));
   if(p.velocity){m.position.addScaledVector(p.velocity,dt);
    if(p.kind==='debris'){p.velocity.y-=14*dt;m.rotation.x+=p.spin*dt;m.rotation.z+=p.spin*.7*dt;if(m.position.y<.05){m.position.y=.05;p.velocity.set(p.velocity.x*.4,Math.abs(p.velocity.y)*.25,p.velocity.z*.4);}}
    else p.velocity.multiplyScalar(Math.exp(-2.2*dt));}
   if(p.kind==='fire')m.material.color.lerpColors(HOT,EMBER,t);
   if(m.material.transparent)m.material.opacity=p.opacity*(p.kind==='scorch'?Math.min(1,p.life/3):p.kind==='smoke'?Math.sin(Math.min(1,t*4)*Math.PI/2)*(1-t):(1-t));
  }
 }
 return {burst,update,setDetail(v){detail=Math.max(.4,Math.min(1.4,Number(v)||1));},clear(){while(pieces.length){const p=pieces.pop();scene.remove(p.mesh);p.mesh.material.dispose();}},count:()=>pieces.length};
}

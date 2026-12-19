import * as THREE from '../vendor/three.module.js';
export const GRENADE_CHARGE_SECONDS=1.25,THROW_RELEASE=.22,THROW_ANIMATION=.6;
export const throwRange=power=>3+7*Math.max(0,Math.min(1,Number(power)||0));
export function grenadeTarget(player,aim,power,solid=()=>false){let dx=aim.x-player.x,dz=aim.z-player.z,d=Math.hypot(dx,dz);if(d<.05){dx=-Math.sin(player.angle??0);dz=-Math.cos(player.angle??0);d=10;}else{dx/=d;dz/=d;}const length=Math.min(throwRange(power),d);let x=player.x,z=player.z;for(let step=.1;step<=length+.001;step+=.1){const nx=player.x+dx*step,nz=player.z+dz*step;if(solid(nx,nz,.15))break;x=nx;z=nz;}return {x,z};}
/** Recheck from the actual release position after the operator's windup movement. */
export function grenadeRelease(player,target,power,solid=()=>false){
 const hand={x:player.x-Math.sin(player.angle??0)*.35,z:player.z-Math.cos(player.angle??0)*.35};
 let clear=true;for(let i=1;i<=4;i++)if(solid(player.x+(hand.x-player.x)*i/4,player.z+(hand.z-player.z)*i/4,.15)){clear=false;break;}
 const from=clear?hand:{x:player.x,z:player.z},to=Math.hypot(target.x-from.x,target.z-from.z)<.05?{...from}:grenadeTarget(from,target,power,solid);
 return {from,to};
}
export function grenadeArc(from,to,t,power=0){t=Math.max(0,Math.min(1,t));return {x:from.x+(to.x-from.x)*t,z:from.z+(to.z-from.z)*t,y:1.25*(1-t)+.1*t+4*t*(1-t)*(.65+1.1*power)};}
/** Power that makes a throw land exactly `distance` away (3 to 10 tiles). */
export const powerForDistance=distance=>Math.max(0,Math.min(1,((Number(distance)||0)-3)/7));
/** Throw focus: time slows to this share of normal while a grenade is being aimed, then eases back so the slow-mo cannot be held forever. */
export const FOCUS=Object.freeze({scale:.28,hold:2.4,fade:.6});
export function focusTimeScale(seconds){if(!(seconds>=0))return 1;if(seconds<=FOCUS.hold)return FOCUS.scale;return Math.min(1,FOCUS.scale+(1-FOCUS.scale)*(seconds-FOCUS.hold)/FOCUS.fade);}
export function createGrenadeActions({scene=null,onImpact=()=>{},onPose=()=>{},getChargeDuration=()=>1,getTimeScale=()=>1,getBlastRadius=()=>3}={}){
 let held=false,charge=0,action=null,manual=null,preview=null,pulse=0;const flights=[];
 const geometry=scene?new THREE.SphereGeometry(.095,10,7):null,frag=scene?new THREE.MeshStandardMaterial({color:0x81815b,roughness:.7}):null,fire=scene?new THREE.MeshStandardMaterial({color:0xc5823c,roughness:.5}):null;
 const positions=new Float32Array(33*3),lineGeometry=scene?new THREE.BufferGeometry():null;if(lineGeometry)lineGeometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
 const line=scene?new THREE.Line(lineGeometry,new THREE.LineDashedMaterial({color:0xf0bf73,dashSize:.22,gapSize:.14,transparent:true,opacity:.8})):null;
 const marker=scene?new THREE.Mesh(new THREE.RingGeometry(.24,.3,24),new THREE.MeshBasicMaterial({color:0xf0bf73,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false})):null;
 // Blast footprint: shows what the grenade will reach, scaled to the current blast radius.
 const blast=scene?new THREE.Mesh(new THREE.RingGeometry(.93,1,48),new THREE.MeshBasicMaterial({color:0xff9a3c,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false})):null;
 const fill=scene?new THREE.Mesh(new THREE.CircleGeometry(1,40),new THREE.MeshBasicMaterial({color:0xff9a3c,transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false})):null;
 if(scene){line.visible=marker.visible=blast.visible=fill.visible=false;marker.rotation.x=blast.rotation.x=fill.rotation.x=-Math.PI/2;marker.renderOrder=blast.renderOrder=fill.renderOrder=3;scene.add(line,marker,blast,fill);}
 const hide=()=>{if(line)line.visible=marker.visible=blast.visible=fill.visible=false;};
 function pose(){onPose({charging:held,phase:action?Math.min(1,action.elapsed/THROW_ANIMATION):null,power:manual&&preview?preview.power:charge});}
 function cancel(){held=false;charge=0;manual=null;preview=null;hide();pose();}
 function aimed(player,aim,solid){if(manual){const to=grenadeTarget(player,manual,1,solid);return {to,power:powerForDistance(Math.hypot(to.x-player.x,to.z-player.z))};}return {to:grenadeTarget(player,aim,charge,solid),power:charge};}
 function releaseFlight(player,solid){const {from,to}=grenadeRelease(player,action.to,action.power,solid??action.solid),duration=.42+Math.hypot(to.x-from.x,to.z-from.z)*.06;const mesh=scene?new THREE.Mesh(geometry,action.fire?fire:frag):null;if(mesh){mesh.castShadow=true;mesh.position.set(from.x,1.25,from.z);scene.add(mesh);}flights.push({from,to,power:action.power,fire:action.fire,duration,elapsed:0,mesh});action.released=true;}
 return {get charging(){return held;},get power(){return charge;},
  /** Where the held throw would land right now (null when not aiming). */
  get target(){return held&&preview?{x:preview.to.x,z:preview.to.z}:null;},
  get manualTarget(){return manual?{...manual}:null;},
  /** Finger aiming: a fixed ground point replaces the charge-based range until release or cancel. */
  setTarget(point){if(!held)return false;manual=point&&Number.isFinite(point.x)&&Number.isFinite(point.z)?{x:point.x,z:point.z}:null;return true;},
  /** The throw the current aim would make: {to, power}. */
  aimedThrow:(player,aim,solid)=>held?aimed(player,aim,solid):null,
  isAnimating:()=>!!action,isBusy:()=>held||!!action||flights.length>0,begin(){if(action||held)return false;held=true;charge=0;manual=null;preview=null;pose();return true;},cancel,launch(player,aim,power=.15,incendiary=false,solid){if(action)return false;held=false;manual=null;preview=null;charge=Math.max(0,Math.min(1,power));action={to:grenadeTarget(player,aim,charge,solid),power:charge,fire:incendiary,solid,elapsed:0,released:false};hide();pose();return true;},update(dt,player,aim,solid){if(!Number.isFinite(dt)||dt<=0)return;
  for(let i=flights.length-1;i>=0;i--){const f=flights[i];f.elapsed+=dt;const t=Math.min(1,f.elapsed/f.duration),p=grenadeArc(f.from,f.to,t,f.power);if(f.mesh){f.mesh.position.set(p.x,p.y,p.z);f.mesh.rotation.x+=dt*9;f.mesh.rotation.z+=dt*6;}if(t>=1){scene?.remove(f.mesh);flights.splice(i,1);onImpact(f.to.x,f.to.z,f.fire);}}
  if(action){action.elapsed+=dt;if(!action.released&&action.elapsed>=THROW_RELEASE)releaseFlight(player,solid);if(action.elapsed>=THROW_ANIMATION){action=null;charge=0;}pose();}
  if(held){
   // Charge runs on real time so the throw focus slow-mo does not also slow the range build-up.
   const real=dt/Math.max(.05,Math.min(1,Number(getTimeScale())||1));pulse+=real;
   charge=Math.min(1,charge+real/(GRENADE_CHARGE_SECONDS*Math.max(.8,Math.min(1,Number(getChargeDuration())||1))));
   preview=aimed(player,aim,solid);
   if(line){const target=preview.to,from={x:player.x,z:player.z};for(let i=0;i<=32;i++){const p=grenadeArc(from,target,i/32,preview.power);positions.set([p.x,p.y,p.z],i*3);}lineGeometry.attributes.position.needsUpdate=true;lineGeometry.computeBoundingSphere();line.computeLineDistances();line.visible=marker.visible=blast.visible=fill.visible=true;
    const radius=Math.max(.5,Number(getBlastRadius())||3),beat=1+Math.sin(pulse*7)*.08;marker.position.set(target.x,.06,target.z);marker.scale.setScalar(beat*1.4);blast.position.set(target.x,.05,target.z);blast.scale.setScalar(radius);fill.position.set(target.x,.045,target.z);fill.scale.setScalar(radius);}
   pose();}
 },clear(){cancel();action=null;for(const f of flights)scene?.remove(f.mesh);flights.length=0;pose();},dispose(){this.clear();if(scene){scene.remove(line,marker,blast,fill);lineGeometry.dispose();line.material.dispose();for(const m of [marker,blast,fill]){m.geometry.dispose();m.material.dispose();}geometry.dispose();frag.dispose();fire.dispose();}}};
}

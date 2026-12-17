import * as THREE from '../vendor/three.module.js';

const shellGeometry=new THREE.SphereGeometry(1,14,10);
const segmentGeometry=new THREE.CylinderGeometry(1,1,1,5);
const UP=new THREE.Vector3(0,1,0);
const mats={
 shell:new THREE.MeshStandardMaterial({color:0x4e291b,roughness:.43,metalness:.12}),
 wing:new THREE.MeshStandardMaterial({color:0x6d3b23,roughness:.5,metalness:.08}),
 ridge:new THREE.MeshStandardMaterial({color:0x94603a,roughness:.65}),
 dark:new THREE.MeshStandardMaterial({color:0x221811,roughness:.82}),
 leg:new THREE.MeshStandardMaterial({color:0x7b5030,roughness:.75}),
 eye:new THREE.MeshStandardMaterial({color:0x15110b,roughness:.18,emissive:0xff8a3a,emissiveIntensity:.9})
};

// Collision radii describe the body; thin legs and antennae may extend beyond them.
export const ROACH_VARIANTS={
 spitter:{hp:6,speed:1.7,radius:.38,biteDamage:8,biteRange:1.05,attackCooldown:1.4,stopDistance:.85,scale:1.1},
 mender:{hp:8,speed:1.55,radius:.43,biteDamage:9,biteRange:1.1,attackCooldown:1.4,stopDistance:.85,scale:1.25},
 normal:{hp:2,speed:2.7,radius:.32,biteDamage:12,biteRange:1.05,attackCooldown:.85,stopDistance:.78,scale:1},
 runner:{hp:1,speed:4.4,radius:.24,biteDamage:7,biteRange:.9,attackCooldown:.55,stopDistance:.65,scale:.72},
 brute:{hp:6,speed:1.9,radius:.46,biteDamage:19,biteRange:1.25,attackCooldown:1.15,stopDistance:1,scale:1.4},
 charger:{hp:8,speed:2.25,radius:.43,biteDamage:17,biteRange:1.15,attackCooldown:1.3,stopDistance:.9,scale:1.25},
 sentinel:{hp:14,speed:1.55,radius:.56,biteDamage:23,biteRange:1.45,attackCooldown:1.6,stopDistance:1.1,scale:1.65},
 screecher:{hp:10,speed:1.8,radius:.45,biteDamage:12,biteRange:1.1,attackCooldown:1.3,stopDistance:.85,scale:1.35},
 leaper:{hp:7,speed:2.9,radius:.35,biteDamage:10,biteRange:1.05,attackCooldown:1.1,stopDistance:.8,scale:1.05},
 boss:{hp:24,speed:1.45,radius:.75,biteDamage:28,biteRange:1.65,attackCooldown:1.4,stopDistance:1.3,scale:2.2}
};
const palettes={
 spitter:{shell:0x5e4930,wing:0xa47a42,ridge:0xf0bf72,dark:0x30271f,leg:0x8c7152,eye:0xffc780},
 mender:{shell:0x2e4652,wing:0x657f89,ridge:0x9bd8e6,dark:0x202f38,leg:0x738c94,eye:0xc4eff1},
 screecher:{shell:0x59335d,wing:0x95648e,ridge:0xedb26d,dark:0x2b202e,leg:0x9a729a,eye:0xffc881},
 leaper:{shell:0xb7b4a7,wing:0xd6d2c4,ridge:0x817969,dark:0x393b3b,leg:0xaaa694,eye:0xf0a254},
 charger:{shell:0x6e3917,wing:0xa56526,ridge:0xf3bb66,dark:0x30251d,leg:0x986741,eye:0xffc15b},
 sentinel:{shell:0x25384b,wing:0x405c78,ridge:0x9bb6c9,dark:0x172331,leg:0x637a94,eye:0x9ed8ee},
 runner:{shell:0x294d2a,wing:0x527b37,ridge:0x9cad5a,dark:0x17251a,leg:0x648047,eye:0xd6ad4e},
 brute:{shell:0x36233f,wing:0x593969,ridge:0x9a769e,dark:0x211a29,leg:0x75547c,eye:0xd3a357},
 boss:{shell:0x401719,wing:0x752a2a,ridge:0xb06c4d,dark:0x211213,leg:0x754032,eye:0xf2b05a}
};
const variantMaterials={normal:mats};
for(const [name,palette] of Object.entries(palettes)){
 variantMaterials[name]=Object.fromEntries(Object.entries(mats).map(([part,base])=>{
  const material=base.clone();material.color.set(palette[part]);
  if(name==='brute'||name==='boss'){material.roughness=.38;material.metalness=.18;}
  if(part==='eye'){material.emissive.set(palette.eye);material.emissiveIntensity=1.1;}
  return [part,material];
 }));
}
const spikeGeometry=new THREE.ConeGeometry(1,1,6);
function spike(parent,start,end,r,material){const a=new THREE.Vector3(...start),v=new THREE.Vector3(...end).sub(a);const mesh=new THREE.Mesh(spikeGeometry,material);mesh.position.copy(a).addScaledVector(v,.5);mesh.scale.set(r,v.length(),r);mesh.quaternion.setFromUnitVectors(UP,v.normalize());mesh.castShadow=true;parent.add(mesh);}

function ellipsoid(parent,position,scale,material){const m=new THREE.Mesh(shellGeometry,mats[material]);m.position.set(...position);m.scale.set(...scale);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;}
function segment(parent,start,end,r,material='leg'){
 const a=new THREE.Vector3(...start),b=new THREE.Vector3(...end),v=b.clone().sub(a);
 const m=new THREE.Mesh(segmentGeometry,mats[material]);m.position.copy(a).addScaledVector(v,.5);m.scale.set(r,v.length(),r);m.quaternion.setFromUnitVectors(UP,v.normalize());m.castShadow=true;parent.add(m);return m;
}
const ringGeometry=new THREE.RingGeometry(.78,.94,28);
const RING_COLORS={normal:0xff5a2e,runner:0x9dff3a,brute:0xc06bff,charger:0xff9a1f,sentinel:0x6fd3ff,screecher:0xff4fd8,leaper:0xffffff,spitter:0xe8ff3a,mender:0x5effd2,boss:0xff2020};
const ringMaterials={};
/** Colourblind-safe ring palette (Okabe–Ito); switches the shared ring materials in place. */
const RING_COLORBLIND={normal:0xe69f00,runner:0x56b4e9,brute:0xcc79a7,charger:0xd55e00,sentinel:0x0072b2,screecher:0xffffff,leaper:0xf0e442,spitter:0x009e73,mender:0x999999,boss:0xd55e00};
let ringPalette='standard';
export function setRingPalette(name){ringPalette=name==='colorblind'?'colorblind':'standard';for(const [variant,material] of Object.entries(ringMaterials))material.color.setHex((ringPalette==='colorblind'?RING_COLORBLIND:RING_COLORS)[variant]??RING_COLORS.normal);}
function ringMaterial(variant){if(!ringMaterials[variant]){const m=new THREE.MeshBasicMaterial({color:(ringPalette==='colorblind'?RING_COLORBLIND:RING_COLORS)[variant]??RING_COLORS.normal,transparent:true,opacity:.7,depthWrite:false,side:THREE.DoubleSide});ringMaterials[variant]=m;}return ringMaterials[variant];}
/** Phones draw a lighter roach: no seam ridges, leg spurs, outer antenna joints or tail cerci (~40 parts → ~24). */
let roachDetail='high';
export function setRoachDetail(level){roachDetail=level==='low'?'low':'high';}
/** Giant cockroach facing local -Z. A low body remains readable under the top-down fog. */
export function createRoach(scene,variant='normal'){
 if(!ROACH_VARIANTS[variant])variant='normal';const stats=ROACH_VARIANTS[variant];
 const root=new THREE.Group();root.name=`cockroach-${variant}`;root.scale.set((variant==='boss'?1:.94)*stats.scale,stats.scale,stats.scale);
 const body=new THREE.Group();root.add(body);
 ellipsoid(body,[0,.25,.12],[.31,.19,.46],'shell');
 // Overlapping wing cases and a pale seam make the back recognisable from above.
 for(const side of [-1,1]){const wing=ellipsoid(body,[side*.132,.315,.12],[.17,.105,.41],'wing');wing.rotation.z=side*-.13;}
 const low=roachDetail==='low';
 if(!low){segment(body,[0,.427,-.20],[0,.427,.48],.009,'ridge');
 for(let i=0;i<3;i++){const z=.36+i*.065;segment(body,[-.20+i*.035,.34,z],[.20-i*.035,.34,z],.009,'ridge');}}
 ellipsoid(body,[0,.29,-.29],[.27,.16,.21],'shell');
 ellipsoid(body,[0,.205,-.48],[.175,.12,.14],'dark');
 for(const side of [-1,1]){
  ellipsoid(body,[side*.127,.257,-.515],[.04,.036,.045],'eye');
  if(!low)segment(body,[side*.055,.17,-.565],[side*.09,.12,-.63],.018,'ridge');
 }
 const legs=[];
 for(let i=0;i<3;i++)for(const side of [-1,1]){
  const leg=new THREE.Group();leg.position.set(side*.22,.21,-.20+i*.25);body.add(leg);
  const fore=i===0?-.16:i===2?.15:0;
  segment(leg,[0,0,0],[side*.19,-.015,fore],.025);
  segment(leg,[side*.19,-.015,fore],[side*.31,-.18,fore+(i===0?-.13:.12)],.017);
  // Terminal spur is long enough to read without adding separate small barbs.
  if(!low)segment(leg,[side*.31,-.18,fore+(i===0?-.13:.12)],[side*.33,-.19,fore+(i===0?-.19:.17)],.009,'dark');
  legs.push({group:leg,side,index:i});
 }
 const antennae=[];
 for(const side of [-1,1]){
  const antenna=new THREE.Group();antenna.position.set(side*.085,.25,-.54);body.add(antenna);
  segment(antenna,[0,0,0],[side*.15,.13,-.13],.012,'ridge');
  if(!low)segment(antenna,[side*.15,.13,-.13],[side*.25,.14,-.21],.007,'leg');
  antennae.push({group:antenna,side});
  if(!low)segment(body,[side*.09,.19,.52],[side*.13,.2,.67],.012,'dark');
 }
 // Broader armour plates and longer chitin spines distinguish the heavy mutations.
 if(variant==='brute'||variant==='boss'||variant==='sentinel'){
  for(let i=0;i<3;i++){
   const plate=ellipsoid(body,[0,.39,-.10+i*.21],[.27-i*.025,.075,.15],'shell');
   plate.rotation.x=-.13;
   for(const side of [-1,1])segment(body,[side*.04,.459,-.15+i*.21],[side*.22,.43,-.08+i*.21],.012,'ridge');
  }
 }
 if(variant==='screecher'){for(const side of [-1,1]){ellipsoid(body,[side*.20,.43,.08],[.17,.16,.20],'ridge');ellipsoid(body,[side*.15,.43,.34],[.12,.13,.13],'ridge');}}
 if(variant==='leaper'){for(const side of [-1,1]){ellipsoid(body,[side*.30,.25,.37],[.13,.13,.30],'shell');segment(body,[side*.28,.22,.35],[side*.50,.30,.68],.045,'ridge');segment(body,[side*.50,.30,.68],[side*.65,.06,.90],.025,'leg');}}
 if(variant==='spitter'){for(const side of [-1,1])ellipsoid(body,[side*.24,.36,-.22],[.19,.17,.24],'ridge');}
 if(variant==='mender'){for(const side of [-1,1]){ellipsoid(body,[side*.24,.44,.15],[.13,.25,.22],'ridge');segment(body,[side*.24,.55,.15],[0,.72,.08],.035,'wing');}}
 if(variant==='charger'){for(const side of [-1,1])spike(body,[side*.12,.25,-.48],[side*.17,.35,-.85],.055,mats.ridge);}
 if(variant==='sentinel'){for(let i=0;i<3;i++)for(const side of [-1,1])ellipsoid(body,[side*.23,.31,-.06+i*.22],[.13,.12,.17],'ridge');}
 if(variant==='boss'){
  for(let i=0;i<4;i++)for(const side of [-1,1]){
   const z=-.18+i*.19;
   spike(body,[side*.24,.32,z],[side*.42,.54,z+.06],.055,mats.ridge);
  }
  for(let i=0;i<3;i++)spike(body,[0,.43,-.08+i*.22],[0,.65,-.03+i*.22],.05,mats.ridge);
  for(const side of [-1,1])spike(body,[side*.09,.18,-.57],[side*.18,.22,-.72],.036,mats.ridge);
 }
 if(variant!=='normal')root.traverse(mesh=>{
  if(!mesh.isMesh)return;const part=Object.keys(mats).find(key=>mats[key]===mesh.material);
  if(part)mesh.material=variantMaterials[variant][part];
 });
 if(variant==='boss'){
  const telegraph=new THREE.Group();telegraph.name='nest-pulse-telegraph';telegraph.visible=false;telegraph.position.y=.018;telegraph.scale.setScalar(1/stats.scale);root.add(telegraph);
  const dangerMaterial=new THREE.MeshBasicMaterial({color:0xef7c53,transparent:true,opacity:.18,depthWrite:false,side:THREE.DoubleSide});
  const danger=new THREE.Mesh(new THREE.RingGeometry(0,5.5,56,1,.6,Math.PI*2-1.2),dangerMaterial);danger.rotation.x=-Math.PI/2;telegraph.add(danger);
  const edgeMaterial=new THREE.MeshBasicMaterial({color:0xffb276,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide});
  const edge=new THREE.Mesh(new THREE.RingGeometry(5.37,5.5,56,1,.6,Math.PI*2-1.2),edgeMaterial);edge.rotation.x=-Math.PI/2;edge.position.y=.008;telegraph.add(edge);
  const safeMaterial=new THREE.MeshBasicMaterial({color:0x8de6b0,transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide});
  const safe=new THREE.Mesh(new THREE.CircleGeometry(5.5,16,-.6,1.2),safeMaterial);safe.rotation.x=-Math.PI/2;safe.position.y=.006;telegraph.add(safe);
  root.userData.pulseTelegraph=telegraph;root.userData.pulseMaterial=dangerMaterial;
 }
 // Conservative 1.7 × 7.9m warning covers the 6.2m rush plus its .85m hit radius at both ends.
 if(variant==='charger'||variant==='boss'){const warning=new THREE.Mesh(new THREE.PlaneGeometry(1.7,7.9),new THREE.MeshBasicMaterial({color:0xffaa46,transparent:true,opacity:.25,depthWrite:false,side:THREE.DoubleSide}));warning.name='charge-warning';warning.rotation.x=-Math.PI/2;warning.position.set(0,.025,-3.1/stats.scale);warning.scale.set(1/root.scale.x,1/root.scale.z,1);warning.visible=false;root.add(warning);root.userData.chargeTelegraph=warning;}
 if(variant==='screecher'||variant==='leaper'||variant==='boss'){
  const radial=variant!=='leaper',radius=radial?3.2:1.15,warning=new THREE.Group();warning.name=variant+'-danger-zone';warning.scale.set(1/root.scale.x,1/root.scale.y,1/root.scale.z);warning.position.y=.025/stats.scale;warning.visible=false;root.add(warning);
  const fill=new THREE.Mesh(new THREE.CircleGeometry(radius,40),new THREE.MeshBasicMaterial({color:radial?0xebaa7a:0xf0c887,transparent:true,opacity:.15,depthWrite:false,side:THREE.DoubleSide}));fill.rotation.x=-Math.PI/2;warning.add(fill);
  const edge=new THREE.Mesh(new THREE.RingGeometry(radius-.07,radius,40),new THREE.MeshBasicMaterial({color:radial?0xffbd8c:0xffdfa2,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}));edge.rotation.x=-Math.PI/2;edge.position.y=.007;warning.add(edge);
  root.userData[radial?'shriekTelegraph':'leapTelegraph']=warning;root.userData.specialFill=fill.material;
 }
 if(variant==='spitter'||variant==='mender'){
  const spit=variant==='spitter',radius=spit?1.05:3.2,warning=new THREE.Group();warning.name=spit?'spit-target-warning':'mend-radius-warning';warning.scale.set(1/root.scale.x,1/root.scale.y,1/root.scale.z);warning.position.y=.025/stats.scale;warning.visible=false;root.add(warning);
  const fill=new THREE.Mesh(new THREE.CircleGeometry(radius,32),new THREE.MeshBasicMaterial({color:spit?0xf4a34e:0x9bd8e6,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}));fill.rotation.x=-Math.PI/2;warning.add(fill);
  const edge=new THREE.Mesh(new THREE.RingGeometry(radius-.09,radius,32),new THREE.MeshBasicMaterial({color:spit?0xffc77e:0xb9eaf1,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}));edge.rotation.x=-Math.PI/2;edge.position.y=.01;warning.add(edge);
  root.userData[spit?'spitTelegraph':'mendTelegraph']=warning;root.userData[spit?'spitFill':'mendFill']=fill.material;
 }
 // Readability: a thin glowing ring under every live roach in a colour no floor uses, so
 // brown roaches never melt into brown floors. One shared material per variant.
 {const ring=new THREE.Mesh(ringGeometry,ringMaterial(variant));ring.rotation.x=-Math.PI/2;ring.position.y=.02;ring.scale.setScalar(.62/Math.max(.5,stats.scale)*stats.scale);ring.renderOrder=1;root.add(ring);root.userData.readRing=ring;}
 Object.assign(root.userData,{variant,body,legs,antennae,phase:0,time:0,lastPosition:null,speed:0,animationRate:variant==='runner'?1.3:variant==='boss'?.65:variant==='brute'?.8:1});
 scene.add(root);return root;
}
/** Call after copying enemy position and heading; pass zero delta when paused. */
export function animateRoach(mesh,dt){
 if(dt<=0)return;dt=Math.min(dt,.05);const u=mesh.userData;if(!u.legs)return;
 if(u.flashTime>0){u.flashTime-=dt;if(u.flashTime<=0)clearRoachFlash(mesh);}
 if(u.chargeTelegraph){u.chargeTelegraph.visible=(u.chargeWindup??0)>0;u.chargeTelegraph.material.opacity=.18+(u.chargeWindup??0)*.28;}
 if(u.shriekTelegraph){u.shriekTelegraph.visible=(u.shriekWindup??0)>0;u.specialFill.opacity=.12+(u.shriekWindup??0)*.24;}
 if(u.leapTelegraph){u.leapTelegraph.visible=!!u.leapTarget;if(u.leapTarget){const dx=u.leapTarget.x-mesh.position.x,dz=u.leapTarget.z-mesh.position.z,c=Math.cos(mesh.rotation.y),s=Math.sin(mesh.rotation.y);u.leapTelegraph.position.x=(dx*c-dz*s)/mesh.scale.x;u.leapTelegraph.position.z=(dx*s+dz*c)/mesh.scale.z;u.specialFill.opacity=.12+(u.leapWindup??0)*.2;}}
 if(u.spitTelegraph){u.spitTelegraph.visible=!!u.spitTarget;if(u.spitTarget){const dx=u.spitTarget.x-mesh.position.x,dz=u.spitTarget.z-mesh.position.z,c=Math.cos(mesh.rotation.y),s=Math.sin(mesh.rotation.y);u.spitTelegraph.position.x=(dx*c-dz*s)/mesh.scale.x;u.spitTelegraph.position.z=(dx*s+dz*c)/mesh.scale.z;u.spitFill.opacity=.13+(u.spitWindup??0)*.25;}}
 if(u.mendTelegraph){u.mendTelegraph.visible=(u.mendWindup??0)>0;u.mendFill.opacity=.12+(u.mendWindup??0)*.2;}
 const pulse=u.pulse;if(u.pulseTelegraph){u.pulseTelegraph.visible=!!pulse?.active;if(pulse?.active){u.pulseTelegraph.rotation.y=-pulse.angle-mesh.rotation.y;u.pulseMaterial.opacity=.15+(pulse.progress??0)*.2;}}
 const last=u.lastPosition;const moved=last?Math.hypot(mesh.position.x-last.x,mesh.position.z-last.z):0;
 u.lastPosition={x:mesh.position.x,z:mesh.position.z};u.speed+=(Math.min(1,moved/dt/1.1)-u.speed)*(1-Math.exp(-16*dt));
 u.time+=dt;u.phase+=dt*(8+u.speed*15)*(u.animationRate??1);
 for(const leg of u.legs){const phase=u.phase+leg.index*Math.PI*.8+(leg.side===1?Math.PI:0);leg.group.rotation.y=Math.sin(phase)*.3*u.speed;leg.group.rotation.z=leg.side*Math.max(0,Math.cos(phase))*.23*u.speed;}
 const windup=Math.max(0,Math.min(1,u.attackWindup??0));
 u.biteTime=Math.max(0,(u.biteTime??0)-dt);
 const lunge=u.biteTime>0?Math.sin((1-u.biteTime/.2)*Math.PI):0;
 u.body.rotation.x=-windup*.32+lunge*.12-(u.chargeWindup??0)*.18-(u.leapWindup??0)*.22;
 u.hitKick=Math.max(0,(u.hitKick??0)-dt*6);
 u.body.position.z=-lunge*.14+u.hitKick*.16;
 u.body.position.y=Math.sin(u.phase*2)*.012*u.speed+Math.sin(u.time*3)*.004+windup*.1+((u.leapProgress??0)>0?Math.sin(u.leapProgress*Math.PI)*.85:0);
 u.body.rotation.z=Math.sin(u.phase)*.025*u.speed+(u.shriekWindup??0)*Math.sin(u.time*24)*.025;
 for(const a of u.antennae){a.group.rotation.y=Math.sin(u.time*4+a.side)*.18+a.side*windup*.28;a.group.rotation.x=Math.sin(u.time*3.3+a.side)*.1;}
}

const flashMaterial=new THREE.MeshBasicMaterial({color:0xfff0d2});flashMaterial.userData.roachFlash=true;
/** Brief bright hit flash plus a backward body kick; purely visual. */
export function flashRoach(mesh,kick=1){
 const u=mesh?.userData;if(!u?.body)return;
 if(!u.flashParts){u.flashParts=[];mesh.traverse(part=>{if(part.isMesh&&!part.material.transparent)u.flashParts.push([part,part.material]);});}
 for(const [part] of u.flashParts)part.material=flashMaterial;
 u.flashTime=.07;u.hitKick=Math.min(1,(u.hitKick??0)+Math.max(0,kick));
}
export function clearRoachFlash(mesh){
 const u=mesh?.userData;if(!u?.flashParts)return;
 for(const [part,material] of u.flashParts)part.material=material;u.flashTime=0;
}
/** Death pose, progress 0..1: flip on its back, curl legs, flatten slightly. */
export function poseRoachDeath(mesh,progress){
 const u=mesh?.userData;if(!u?.body)return;
 clearRoachFlash(mesh);
 for(const key of ['chargeTelegraph','shriekTelegraph','leapTelegraph','spitTelegraph','mendTelegraph','pulseTelegraph'])if(u[key])u[key].visible=false;if(u.readRing)u.readRing.visible=false;
 const t=Math.max(0,Math.min(1,progress)),ease=1-(1-t)**3,hop=Math.sin(t*Math.PI)*.35;
 const side=u.deathSide??(u.deathSide=(mesh.id%2)?1:-1);
 u.body.rotation.set(0,0,side*Math.PI*ease);u.body.position.set(0,hop+ease*.46,0);
 for(const leg of u.legs){leg.group.rotation.y=0;leg.group.rotation.z=-leg.side*(.2+ease*.75);}
 for(const a of u.antennae)a.group.rotation.x=ease*.6;
}

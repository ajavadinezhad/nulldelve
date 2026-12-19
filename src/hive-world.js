/**
 * Hive Spread in the 3D world: goo on infested floors, warm light in clean rooms,
 * pulsing nests with HP bars, the creep along a doorway when the goo spreads,
 * and the Heart behind its membrane. The rules live in hive-spread.js; this only
 * shows them, spawns the nests' roaches and turns bullets into nest damage.
 */
import * as THREE from '../vendor/three.module.js';
import {hiveConfig,nestsLeft,heartSealed,hitNest,hitHeart,nestPool,nestSpawnCount,nestRewardTag,hiveRoomAt,hiveRoute,hiveNextRoom} from './hive-spread.js?v=gunswap-r95';
import {crackHeart,HEART_CRACKS} from './hive-spread.js?v=gunswap-r95';
import {hiveKeepsDevice} from './hive-puzzles.js?v=gunswap-r95';
import {buildSquadQueue} from './enemy-squads.js?v=gunswap-r95';
import {BURST_SPAWN_GAP} from './action-rooms.js?v=gunswap-r95';

/** Fire-tick damage (every 0.6 s): one incendiary grenade burns an early nest by itself. */
export const NEST_BURN=5,HEART_BURN=3;
const GOO=0x7b2cbf,GOO_GLOW=0xc04dff,WARM=0xffc65a,HEART=0xd61f3c;

function canvasTexture(size,draw){
 if(typeof document==='undefined')return null;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size;const ctx=canvas.getContext('2d');if(!ctx)return null;draw(ctx,size);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
/** Blobby goo with darker veins and a ragged edge, seeded so every room looks the same each run. */
function gooTexture(seed){
 let s=seed>>>0||1;const rnd=()=>((s=Math.imul(s^s>>>15,2246822507)+0x6d2b79f5>>>0)/4294967296);
 return canvasTexture(256,(ctx,n)=>{
  ctx.clearRect(0,0,n,n);
  for(let i=0;i<70;i++){const x=n*(.12+rnd()*.76),y=n*(.12+rnd()*.76),r=n*(.05+rnd()*.13);const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(120,40,190,.95)');g.addColorStop(.7,'rgba(90,24,150,.85)');g.addColorStop(1,'rgba(70,16,120,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  ctx.strokeStyle='rgba(30,4,50,.7)';ctx.lineCap='round';
  for(let i=0;i<16;i++){ctx.lineWidth=1+rnd()*3;ctx.beginPath();let x=n*(.2+rnd()*.6),y=n*(.2+rnd()*.6);ctx.moveTo(x,y);for(let k=0;k<6;k++){x+=(rnd()-.5)*n*.18;y+=(rnd()-.5)*n*.18;ctx.lineTo(x,y);}ctx.stroke();}
  for(let i=0;i<26;i++){const x=n*(.15+rnd()*.7),y=n*(.15+rnd()*.7),r=1.5+rnd()*4;ctx.fillStyle='rgba(225,140,255,.75)';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
 });
}
const radial=(inner,outer)=>canvasTexture(128,(ctx,n)=>{const g=ctx.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.addColorStop(0,inner);g.addColorStop(1,outer);ctx.fillStyle=g;ctx.fillRect(0,0,n,n);});

export function createHiveWorld({scene,progression,spawnEnemy,enemies,solid,audio,explosions,sparks,reducedEffects=()=>false,stage=()=>1,onBurn=()=>{},onHeartOpen=()=>{},onHeartDown=()=>{},onBlocked=()=>{}}){
 let built=null,pulses=[],heartWasSealed=true;
 const nestGeo=new THREE.IcosahedronGeometry(.6,1),podGeo=new THREE.SphereGeometry(.22,10,8),plane=new THREE.PlaneGeometry(1,1),ringGeo=new THREE.RingGeometry(.7,1,40),sphereGeo=new THREE.SphereGeometry(1,24,16);
 const hive=()=>{const h=progression.state.hive;return h&&hiveConfig(h.operation)?h:null;};
 const centre=r=>({x:r.x+(r.w-1)/2,z:r.z+(r.h-1)/2});
 /** Nearest open floor to a wanted point, so a nest never sits inside a desk or wall. */
 function openPoint(x,z,radius=.7){
  if(!solid(x,z,radius))return {x,z};
  for(let d=.5;d<5;d+=.5)for(let a=0;a<16;a++){const nx=x+Math.cos(a/16*Math.PI*2)*d,nz=z+Math.sin(a/16*Math.PI*2)*d;if(!solid(nx,nz,radius))return {x:nx,z:nz};}
  return {x,z};
 }
 function makeNest(){
  const group=new THREE.Group();
  const flesh=new THREE.MeshStandardMaterial({color:0x5a1a86,emissive:GOO_GLOW,emissiveIntensity:.55,roughness:.45});
  const core=new THREE.Mesh(nestGeo,flesh);core.scale.set(1.15,.75,1.15);core.position.y=.45;core.castShadow=true;group.add(core);
  const pods=[];for(let i=0;i<6;i++){const pod=new THREE.Mesh(podGeo,flesh);const a=i/6*Math.PI*2+.3;pod.position.set(Math.cos(a)*.72,.2+(i%2)*.12,Math.sin(a)*.72);pod.scale.setScalar(.8+(i%3)*.25);group.add(pod);pods.push(pod);}
  const glow=new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:GOO_GLOW,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));glow.rotation.x=-Math.PI/2;glow.position.y=.05;glow.scale.setScalar(1.3);group.add(glow);
  const back=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({color:0x14081c})),fill=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({color:0xd27bff}));
  const bar=new THREE.Group();back.rotation.x=fill.rotation.x=-Math.PI/2;back.scale.set(2.08,.26,1);fill.scale.set(2,.16,1);fill.position.y=.015;bar.add(back,fill);bar.position.set(0,2.2,-1.15);group.add(bar);
  scene.add(group);return {group,core,pods,glow,flesh,bar,fill,burn:0};
 }
 function build(h){
  const config=hiveConfig(h.operation),rooms={};
  for(const r of config.rooms){
   const c=centre(r),tex=gooTexture(r.x*131+r.z*7+r.w);
   const goo=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({map:tex,color:tex?0xffffff:GOO,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));
   // Goo spills over the cave edges the hive carved, but never into a neighbouring room.
   const gap=Math.min(9,...config.rooms.filter(o=>o!==r).map(o=>Math.max(o.x-(r.x+r.w),r.x-(o.x+o.w),o.z-(r.z+r.h),r.z-(o.z+o.h),0))),pad=2*Math.max(0,Math.min(2,Math.floor((gap-1)/2)))+.3;
   goo.rotation.x=-Math.PI/2;goo.position.set(c.x,.035,c.z);goo.scale.set(r.w+pad,r.h+pad,1);goo.renderOrder=2;scene.add(goo);
   const dim=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({color:0x1a0628,transparent:true,opacity:0,depthWrite:false}));dim.rotation.x=-Math.PI/2;dim.position.set(c.x,.03,c.z);dim.scale.set(r.w,r.h,1);dim.renderOrder=1;scene.add(dim);
   const lightTex=radial('rgba(255,214,120,1)','rgba(255,190,80,0)');
   const light=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({map:lightTex,color:lightTex?0xffffff:WARM,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));light.rotation.x=-Math.PI/2;light.position.set(c.x,.04,c.z);light.scale.set(r.w*1.15,r.h*1.15,1);light.renderOrder=3;scene.add(light);
   const spot=r.hub?null:r.nest?openPoint(r.nest[0],r.nest[1]):openPoint(c.x,c.z);
   rooms[r.id]={def:r,pad,goo,dim,light,spot,nest:null,husk:null,cover:0,lit:0,burst:{inBurst:0,gap:0},queue:null,queueGen:-1,from:null};
  }
  const hp=openPoint(config.heart.x,config.heart.z,1);
  const heartMat=new THREE.MeshStandardMaterial({color:HEART,emissive:0xff2a40,emissiveIntensity:.6,roughness:.35});
  const heartGroup=new THREE.Group();heartGroup.position.set(hp.x,0,hp.z);
  const heart=new THREE.Mesh(nestGeo,heartMat);heart.scale.set(1.5,1.25,1.5);heart.position.y=.9;heart.castShadow=true;heartGroup.add(heart);
  for(let i=0;i<5;i++){const vein=new THREE.Mesh(podGeo,heartMat);const a=i/5*Math.PI*2;vein.position.set(Math.cos(a)*.95,.3,Math.sin(a)*.95);vein.scale.set(1.4,.7,1.4);heartGroup.add(vein);}
  const membrane=new THREE.Mesh(sphereGeo,new THREE.MeshStandardMaterial({color:0xa64dff,emissive:0x7b2cbf,emissiveIntensity:.5,transparent:true,opacity:.42,roughness:.2,depthWrite:false}));membrane.scale.set(1.75,1.5,1.75);membrane.position.y=.75;heartGroup.add(membrane);
  const hBack=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({color:0x1c0508})),hFill=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({color:0xff4a5e}));const hBar=new THREE.Group();hBack.rotation.x=hFill.rotation.x=-Math.PI/2;hBack.scale.set(3.08,.3,1);hFill.scale.set(3,.2,1);hFill.position.y=.015;hBar.add(hBack,hFill);hBar.position.set(0,2.9,-1.9);heartGroup.add(hBar);
  scene.add(heartGroup);
  built={operation:h.operation,config,rooms,heart:{group:heartGroup,mesh:heart,mat:heartMat,membrane,bar:hBar,fill:hFill,x:hp.x,z:hp.z,open:0,dead:0,burst:{inBurst:0,gap:0},queue:null}};
  sync(true);return built;
 }
 function dispose(){if(!built)return;for(const r of Object.values(built.rooms)){for(const m of [r.goo,r.dim,r.light])scene.remove(m);if(r.nest)scene.remove(r.nest.group);if(r.husk)scene.remove(r.husk);}scene.remove(built.heart.group);built=null;}
 function ensure(){const h=hive();if(!h){if(built)dispose();return null;}if(!built||built.operation!==h.operation){dispose();build(h);}return built;}
 function husk(spot){const mesh=new THREE.Mesh(nestGeo,new THREE.MeshStandardMaterial({color:0x1d1a1a,roughness:.95}));mesh.scale.set(.95,.3,.95);mesh.position.set(spot.x,.12,spot.z);scene.add(mesh);return mesh;}
 /** Match meshes to the saved state (fresh deployment or checkpoint). `snap` skips fades. */
 function sync(snap=false){
  const h=hive();if(!h||!built)return;
  for(const [id,view] of Object.entries(built.rooms)){
   const state=h.rooms[id];if(!state)continue;
   if(state.status==='infested'&&state.nest&&view.spot){if(!view.nest)view.nest=makeNest();view.nest.group.position.set(view.spot.x,0,view.spot.z);view.nest.burn=0;view.nest.group.visible=true;if(view.husk){scene.remove(view.husk);view.husk=null;}}
   else if(view.nest){scene.remove(view.nest.group);view.nest=null;}
   if(state.status==='clean'&&state.lastGen!=null&&view.spot&&!view.husk&&snap)view.husk=husk(view.spot);
   if(snap){const infested=state.status==='infested';view.cover=infested?1:0;view.lit=infested?0:1;view.from=null;}
  }
  heartWasSealed=heartSealed(h);
  if(snap){built.heart.open=heartWasSealed?0:1;built.heart.dead=h.heartDown?1:0;}
 }
 function nestLiving(tag){const prefix=`kill.${tag}.`;let n=0;for(const e of enemies)if(e.hp>0&&e.rewardIdentity?.startsWith(prefix))n++;return n;}
 function spawnFrom(view,{x,z},tag,index,variant){
  for(let tries=0;tries<6;tries++){const a=(index*2.39+tries*1.1)%(Math.PI*2),d=1.2+(tries%3)*.4,px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(solid(px,pz,.45))continue;const e=spawnEnemy(px,pz,variant,{rewardIdentity:`kill.${tag}.${index}`});if(e){e.alerted=true;e.spawnDelay=.35;}return !!e;}
  return false;
 }
 function variantFor(view,h,gen,index,pool){
  if(view.queueGen!==gen||!view.queue){view.queue=buildSquadQueue({zone:`hive-${view.def.id}-${gen}`,total:Math.max(1,pool),seed:h.seed,stage:Math.max(1,stage()),depth:0,mix:true});view.queueGen=gen;}
  return index<view.queue.length?view.queue[index]:index%2?'runner':'normal';
 }
 function spawnTick(dt,player,h){
  const config=built.config,totalLiving=enemies.reduce((n,e)=>n+(e.hp>0?1:0),0),playerRoom=hiveRoomAt(config,player.x,player.z);
  let added=0;
  for(const [id,view] of Object.entries(built.rooms)){
   const state=h.rooms[id],nest=state?.nest;if(state?.status!=='infested'||!nest||nest.grow>0||!view.spot)continue;
   if(playerRoom!==id&&Math.hypot(player.x-view.spot.x,player.z-view.spot.z)>config.wakeRange)continue;
   view.burst.gap=Math.max(0,view.burst.gap-dt);if(view.burst.gap>0)continue;
   const tag=nestRewardTag(h.operation,id,nest.gen),pool=nestPool(config,id,nest.gen),living=nestLiving(tag);
   const plan=nestSpawnCount({pool,spawned:nest.spawned,inBurst:view.burst.inBurst,living,totalLiving:totalLiving+added,config});
   if(!plan.count)continue;if(plan.newBurst)view.burst.inBurst=0;
   for(let i=0;i<plan.count&&nest.spawned<9999;i++){if(spawnFrom(view,view.spot,tag,nest.spawned,variantFor(view,h,nest.gen,nest.spawned,pool))){nest.spawned++;view.burst.inBurst++;added++;}}
   view.burst.gap=plan.trickle?config.trickleGap:BURST_SPAWN_GAP;
   if(view.nest)view.nest.kick=1;
  }
  // The open Heart throws its last guard out in one rush when you come close.
  const heart=built.heart;
  if(!heartSealed(h)&&!h.heartDown&&h.heart.spawned<config.heart.pool&&Math.hypot(player.x-heart.x,player.z-heart.z)<config.wakeRange+2){
   heart.burst.gap=Math.max(0,heart.burst.gap-dt);
   if(heart.burst.gap===0){const tag=nestRewardTag(h.operation,'heart');if(!heart.queue)heart.queue=buildSquadQueue({zone:'hive-heart',total:config.heart.pool,seed:h.seed,stage:Math.max(1,stage())+1,depth:1,mix:true,boss:!!config.heart.boss});if(heart.queue[0]==='boss'&&heart.queue.length>3){heart.queue.shift();heart.queue.splice(3,0,'boss');}
    if(spawnFrom(heart,heart,tag,h.heart.spawned,heart.queue[h.heart.spawned]??'normal'))h.heart.spawned++;heart.burst.gap=BURST_SPAWN_GAP;}
  }
 }
 function update(dt,{player,time=0,running=true}={}){
  if(!ensure())return;const h=hive(),config=built.config,step=Math.max(0,Math.min(dt,.1)),reduced=reducedEffects();
  for(const [id,view] of Object.entries(built.rooms)){
   const state=h.rooms[id],infested=state?.status==='infested';
   // Goo creeps in over `creep` seconds (from the doorway), and recedes over about a second when the nest burns.
   const creeping=infested&&state.nest&&state.nest.grow>config.grow;
   const want=infested?(creeping?1-(state.nest.grow-config.grow)/config.creep:1):0;
   view.cover+=(want-view.cover)*Math.min(1,step*(infested?6:2.2));if(Math.abs(want-view.cover)<.002)view.cover=want;
   view.lit+=((infested?0:1)-view.lit)*Math.min(1,step*1.6);
   const c=centre(view.def),from=view.from??c,k=Math.max(.001,view.cover);
   view.goo.visible=view.dim.visible=view.cover>.01;view.goo.material.opacity=.82*Math.min(1,view.cover*1.4);view.dim.material.opacity=.45*view.cover;
   view.goo.scale.set((view.def.w+view.pad)*Math.min(1,.15+k),(view.def.h+view.pad)*Math.min(1,.15+k),1);
   view.goo.position.set(from.x+(c.x-from.x)*Math.min(1,k),.035,from.z+(c.z-from.z)*Math.min(1,k));
   if(!creeping&&view.cover>=1)view.from=null;
   view.light.visible=view.lit>.01;view.light.material.opacity=.32*view.lit*(reduced?1:.93+.07*Math.sin(time*2.1+view.def.x));
   const nest=view.nest,ns=state?.nest;
   if(nest&&ns){
    const grown=ns.grow>0?Math.max(.15,1-ns.grow/(config.grow+config.creep)):1,beat=reduced?0:Math.sin(time*(3.2+ns.gen*.4))*.06+(nest.kick??0)*.12;nest.kick=Math.max(0,(nest.kick??0)-step*3);
    nest.group.scale.setScalar(grown*(ns.gen>0?.78:1)*(1+beat));nest.flesh.emissiveIntensity=.45+.35*Math.max(0,Math.sin(time*3.2))+(nest.flash??0);nest.flash=Math.max(0,(nest.flash??0)-step*4);
    nest.glow.material.opacity=.3+.25*Math.max(0,Math.sin(time*2.4));nest.glow.scale.setScalar(1.25+.2*Math.sin(time*2.4));
    for(let i=0;i<nest.pods.length;i++)nest.pods[i].position.y=.2+(i%2)*.12+(reduced?0:Math.sin(time*4+i)*.05);
    const ratio=ns.hp/ns.maxHp;nest.fill.scale.x=2*ratio;nest.fill.position.x=-(2-2*ratio)/2;nest.fill.material.color.setHex(ratio>.5?0xd27bff:ratio>.25?0xff9a3c:0xff4a3c);nest.bar.visible=grown>.6;
   }
  }
  // Heart and membrane.
  const heart=built.heart,sealed=heartSealed(h);
  heart.open+=((sealed?0:1)-heart.open)*Math.min(1,step*1.5);
  heart.membrane.visible=heart.open<.98;heart.membrane.material.opacity=.42*(1-heart.open)+(heart.flash??0)*.3;heart.membrane.scale.set(1.75*(1+heart.open*.5),1.5*(1-heart.open*.7),1.75*(1+heart.open*.5));heart.flash=Math.max(0,(heart.flash??0)-step*3);
  const beat=reduced?0:Math.max(0,Math.sin(time*(sealed?2.2:4.4)))**3*(sealed?.06:.12);
  if(h.heartDown){heart.dead=Math.min(1,heart.dead+step*1.5);heart.mesh.scale.set(1.5*(1-heart.dead*.6),1.25*(1-heart.dead*.85),1.5*(1-heart.dead*.6));heart.mat.color.setHex(0x2a1214);heart.mat.emissiveIntensity=Math.max(0,.6-heart.dead);heart.bar.visible=false;}
  else{heart.mesh.scale.set(1.5*(1+beat),1.25*(1+beat),1.5*(1+beat));heart.mat.emissiveIntensity=.5+beat*4+(heart.hitFlash??0);heart.hitFlash=Math.max(0,(heart.hitFlash??0)-step*4);const ratio=h.heart.hp/h.heart.maxHp;heart.fill.scale.x=3*ratio;heart.fill.position.x=-(3-3*ratio)/2;heart.bar.visible=!sealed;}
  if(heartWasSealed&&!sealed){heartWasSealed=false;onHeartOpen(heart.x,heart.z);}
  for(const p of pulses)p.age+=step;pulses=pulses.filter(p=>p.age<3.2);
  if(player){
   // Nests, the Heart and its membrane are solid: you walk around them, not through.
   const here=hiveRoomAt(config,player.x,player.z);if(here)built.lastRoom=here;
   const bodies=Object.values(built.rooms).filter(v=>v.nest&&v.spot).map(v=>[v.spot.x,v.spot.z,.95]);
   if(!h.heartDown)bodies.push([heart.x,heart.z,sealed?1.85:1.35]);
   for(const [bx,bz,r] of bodies){const dx=player.x-bx,dz=player.z-bz,d=Math.hypot(dx,dz);if(d<r+.3){const k=(r+.3)/(d||1),nx=bx+(d?dx:1)*k,nz=bz+(d?dz:0)*k;if(!solid(nx,nz,.3)){player.x=nx;player.z=nz;}}}
  }
  machineGooTick(time,reduced);
  if(running&&player&&!h.heartDown)spawnTick(step,player,h);
 }
 function burn(id,view){
  const spot=view.spot;audio.explosion?.();if(!reducedEffects()){explosions.burst?.(spot.x,spot.z,2.4);for(let i=0;i<5;i++)sparks?.(spot.x+Math.cos(i*1.26)*.5,spot.z+Math.sin(i*1.26)*.5);}
  if(view.nest){scene.remove(view.nest.group);view.nest=null;}if(view.husk)scene.remove(view.husk);view.husk=husk(spot);view.burst={inBurst:0,gap:0};
 }
 /** A bullet step at (x,z). True when a nest, the Heart or its membrane took the shot. */
 function hit(x,z,damage,from=null){
  const h=hive();if(!h||!built||!(damage>0))return false;
  for(const [id,view] of Object.entries(built.rooms)){
   const ns=h.rooms[id]?.nest;if(!ns||!view.nest||h.rooms[id].status!=='infested')continue;
   const grown=ns.grow>0?Math.max(.15,1-ns.grow/(built.config.grow+built.config.creep)):1;
   if(Math.hypot(x-view.spot.x,z-view.spot.z)>.95*grown*(ns.gen>0?.8:1)+.1)continue;
   view.nest.flash=.8;view.nest.kick=1;const result=hitNest(h,built.config,id,damage);
   if(result.burned){burn(id,view);onBurn(id,view.spot.x,view.spot.z,{first:!!result.firstBurn,left:nestsLeft(h)});}
   return true;
  }
  const heart=built.heart;if(h.heartDown)return false;
  const d=Math.hypot(x-heart.x,z-heart.z);if(from&&Math.hypot(from.x-heart.x,from.z-heart.z)<(heartSealed(h)?1.75:1.25))return false;
  if(heartSealed(h)){if(d>1.75)return false;heart.flash=1;onBlocked(heart.x,heart.z);return true;}
  if(d>1.25)return false;
  heart.hitFlash=.9;const result=hitHeart(h,damage);
  if(result.down){audio.explosion?.();if(!reducedEffects()){explosions.burst?.(heart.x,heart.z,4);explosions.burst?.(heart.x+1,heart.z-.6,2.5);}onHeartDown(heart.x,heart.z);}
  return true;
 }
 /** Grenade blasts hurt nests and the open Heart too. */
 function blast(x,z,radius,damage){
  const h=hive();if(!h||!built)return;
  for(const [id,view] of Object.entries(built.rooms))if(view.nest&&view.spot&&Math.hypot(x-view.spot.x,z-view.spot.z)<=radius+.9)hit(view.spot.x,view.spot.z,damage);
  if(Math.hypot(x-built.heart.x,z-built.heart.z)<=radius+1.2)hit(built.heart.x,built.heart.z,damage);
 }
 /** Knife swing from (x,z) facing (dx,dz): nests and the open Heart can be hacked at too, so an empty gun never strands you. */
 function melee(x,z,dx,dz,damage){
  const h=hive();if(!h||!built||!(damage>0))return false;const L=Math.hypot(dx,dz)||1;
  for(let d=.5;d<=1.9;d+=.35)if(hit(x+dx/L*d,z+dz/L*d,damage))return true;
  return false;
 }
 /** Ground fire (incendiary grenades) burns nests and the open Heart: stand-ins for the fire-zone tick. */
 function fireTargets(){
  const h=hive();if(!h||!built)return [];
  const out=Object.entries(built.rooms).filter(([id,v])=>v.nest&&v.spot&&h.rooms[id]?.status==='infested').map(([id,v])=>({kind:'hiveNest',x:v.spot.x,z:v.spot.z,hp:1,burn:NEST_BURN}));
  if(!h.heartDown&&!heartSealed(h))out.push({kind:'hiveNest',x:built.heart.x,z:built.heart.z,hp:1,burn:HEART_BURN});
  return out;
 }
 /** The goo arrives: a doorway creep and a purple pulse on the minimap. */
 function spread(event,doorPoint){
  if(!ensure())return;const view=built.rooms[event.to];if(!view)return;
  view.from=doorPoint?{x:doorPoint.x,z:doorPoint.z}:null;view.cover=Math.min(view.cover,.02);
  if(view.husk){scene.remove(view.husk);view.husk=null;}
  sync(false);const c=centre(view.def);pulses.push({x:c.x,z:c.z,age:0});
 }
 // ---- Hive-infected machines: goo grows over unfixed puzzle machines in infested rooms. ----
 // Fixing one burns its room's nest and cracks the Heart's shield (crackHeart in hive-spread.js).
 const MACHINE_KINDS=['power','valve','glyph','task','relay'];
 const machineGooMat=new THREE.MeshStandardMaterial({color:GOO_GLOW,emissive:GOO_GLOW,emissiveIntensity:.9,roughness:.3});
 const tendrilGeo=new THREE.TorusGeometry(.5,.09,6,20,Math.PI*1.15),crackGeo=new THREE.BoxGeometry(1,1,1),crackMat=new THREE.MeshBasicMaterial({color:0xffd23a});
 const machineGoo={owner:null,group:null,items:new Map()};
 function machineSolved(d){const st=progression.state;if(d.kind==='power')return !!st.power?.solved;if(d.kind==='valve')return !!st.valves?.solved;if(d.kind==='glyph')return !!st.archive?.solved;if(d.kind==='task')return !!st.operationTasks?.[d.task];if(d.kind==='relay')return !!(st.relay?.completed||st.relay?.solved);return !!d.active;}
 function buildMachineGoo(){
  machineGoo.group=new THREE.Group();machineGoo.group.name='hive-machine-goo';scene.add(machineGoo.group);
  for(const d of progression.state.devices??[]){
   if(!MACHINE_KINDS.includes(d.kind)||!Number.isFinite(d.x)||!hiveKeepsDevice(d,built.operation))continue;const room=hiveRoomAt(built.config,d.x,d.z);if(!room||!built.rooms[room]||built.rooms[room].def.hub)continue;
   const g=new THREE.Group();g.position.set(d.x,0,d.z);const seed=Math.abs(Math.round(d.x*7+d.z*13));
   // Two tendrils arch over the machine and one coils round its foot, with a few pods.
   for(let i=0;i<2;i++){const t=new THREE.Mesh(tendrilGeo,machineGooMat);t.rotation.set(0,(seed%5)*.6+i*1.7,0);t.position.y=.12;g.add(t);}
   const coil=new THREE.Mesh(tendrilGeo,machineGooMat);coil.rotation.x=-Math.PI/2;coil.rotation.z=seed%3;coil.scale.setScalar(1.1);coil.position.y=.08;g.add(coil);
   for(let i=0;i<3;i++){const a=seed*.7+i*2.1,pod=new THREE.Mesh(podGeo,machineGooMat);pod.position.set(Math.cos(a)*.5,.12+(i%2)*.25,Math.sin(a)*.5);pod.scale.setScalar(.5+(i%2)*.25);g.add(pod);}
   g.visible=false;machineGoo.group.add(g);machineGoo.items.set(d,{group:g,room,k:0});
  }
 }
 function heartCracks(){
  const heart=built.heart;if(heart.cracks)return heart.cracks;
  heart.cracks=[0,1,2].map(i=>{const g=new THREE.Group(),a=i*2.1+.4;g.position.set(Math.cos(a)*1,1.95,Math.sin(a)*1);g.rotation.y=-a;
   [[0,-.1,.55,.3],[.2,.12,.5,-.55],[.36,.36,.42,.45]].forEach(([x,z,len,rot])=>{const m=new THREE.Mesh(crackGeo,crackMat);m.position.set(x,0,z);m.scale.set(.12,.05,len);m.rotation.y=rot;g.add(m);});
   g.visible=false;heart.group.add(g);return g;});
  return heart.cracks;
 }
 function machineGooTick(time,reduced){
  if(machineGoo.owner!==built){if(machineGoo.group)scene.remove(machineGoo.group);machineGoo.group=null;machineGoo.items.clear();machineGoo.owner=built;}
  const h=hive();if(!h||!built)return;if(!machineGoo.group)buildMachineGoo();
  for(const [d,item] of machineGoo.items){const view=built.rooms[item.room],want=h.rooms[item.room]?.status==='infested'&&!machineSolved(d)?Math.min(1,view.cover):0;item.k+=(want-item.k)*.08;if(Math.abs(want-item.k)<.01)item.k=want;item.group.visible=item.k>.02;item.group.scale.setScalar(.25+.75*item.k);if(!reduced&&item.group.visible)item.group.rotation.y=Math.sin(time*.9+d.x)*.12;}
  const cracks=h.cracks??0,sealed=heartSealed(h);heartCracks().forEach((c,i)=>{c.visible=i<cracks&&sealed&&!h.heartDown;});
 }
 /** A puzzle machine at (x,z) was fixed: burn its room's nest and crack the Heart's shield. */
 function fixMachine(x,z){
  const h=hive();if(!h||!ensure()||h.heartDown)return null;
  const config=built.config,id=hiveRoomAt(config,x,z),out={goo:false,heart:false};
  const view=id?built.rooms[id]:null,ns=id?h.rooms[id]?.nest:null;
  if(view?.spot&&ns&&h.rooms[id].status==='infested'){const result=hitNest(h,config,id,ns.hp);if(result.burned){burn(id,view);onBurn(id,view.spot.x,view.spot.z,{first:!!result.firstBurn,left:nestsLeft(h),machine:true});out.goo=true;}}
  if(crackHeart(h).cracked){out.heart=true;built.heart.flash=1;}
  return out;
 }
 /** What fixing a machine at (x,z) would do now, for the puzzle panel's picture strip. */
 function machineReward(x,z){
  const h=hive();if(!h||!built||h.heartDown)return null;const id=hiveRoomAt(built.config,x,z);
  const goo=!!(id&&h.rooms[id]?.status==='infested'&&h.rooms[id].nest),heart=(h.cracks??0)<HEART_CRACKS;
  return goo||heart?{goo,heart}:null;
 }
 /** Minimap overlay: purple rooms are infested, yellow rooms are clean. */
 function overlay(){
  const h=hive();if(!h||!built)return null;
  return {tints:built.config.rooms.map(r=>({x:r.x,z:r.z,w:r.w,h:r.h,color:h.rooms[r.id]?.status==='infested'?'rgba(170,60,255,.5)':'rgba(255,196,0,.22)'})),pulses:pulses.map(p=>({...p})),nests:Object.values(built.rooms).filter(v=>v.nest&&v.spot).map(v=>({x:v.spot.x,z:v.spot.z})),heart:h.heartDown?null:{x:built.heart.x,z:built.heart.z,open:!heartSealed(h)}};
 }
 /** Where to send the player next: the closest live nest by walking (rooms first), else the open Heart. */
 function target(player){
  const h=hive();if(!h||!built||h.heartDown)return null;const config=built.config,here=hiveRoomAt(config,player.x,player.z)??built.lastRoom??null;if(here)built.lastRoom=here;
  const options=Object.entries(built.rooms).filter(([id,v])=>v.spot&&h.rooms[id]?.status==='infested'&&h.rooms[id].nest).map(([id,v])=>({x:v.spot.x,z:v.spot.z,kind:'nest',room:id}));
  if(!options.length)options.push({x:built.heart.x,z:built.heart.z,kind:'heart',room:config.heart.room});
  for(const o of options){o.doors=here?hiveRoute(config,here,o.room):null;if(o.doors?.length){const r=config.rooms.find(x=>x.id===hiveNextRoom(config,here,o.room));if(r)o.next=centre(r);}o.cost=(o.doors?o.doors.length*12:6)+Math.hypot(o.x-player.x,o.z-player.z);}
  options.sort((a,b)=>a.cost-b.cost);return options[0];
 }
 return {melee,fireTargets,ensure,sync:()=>{if(ensure())sync(true);},update,hit,blast,spread,overlay,target,active:()=>!!hive(),nestsLeft:()=>nestsLeft(hive()),sealed:()=>heartSealed(hive()),dispose,fixMachine,machineReward};
}

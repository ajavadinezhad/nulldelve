import * as THREE from '../vendor/three.module.js';

// Compact, locally modelled equipment. The muzzle points down local -Z.
const materials={
  receiver:new THREE.MeshStandardMaterial({color:0x30383a,metalness:.72,roughness:.4}),
  steel:new THREE.MeshStandardMaterial({color:0x6b7571,metalness:.8,roughness:.3}),
  black:new THREE.MeshStandardMaterial({color:0x151c1c,metalness:.25,roughness:.66}),
  polymer:new THREE.MeshStandardMaterial({color:0x76755b,metalness:.08,roughness:.78}),
  glass:new THREE.MeshStandardMaterial({color:0x55847d,metalness:.25,roughness:.12}),
  brass:new THREE.MeshStandardMaterial({color:0xbba56b,metalness:.72,roughness:.38}),
};
const cube=new THREE.BoxGeometry(1,1,1),cylinder=new THREE.CylinderGeometry(1,1,1,10),sphere=new THREE.SphereGeometry(1,7,5);
function part(group,geometry,material,x,y,z,sx,sy,sz){const mesh=new THREE.Mesh(geometry,materials[material]);mesh.position.set(x,y,z);mesh.scale.set(sx,sy,sz);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;}
function block(group,material,x,y,z,w,h,d){return part(group,cube,material,x,y,z,w,h,d);}
function tube(group,material,x,y,z,r,length){const mesh=part(group,cylinder,material,x,y,z,r,length,r);mesh.rotation.x=Math.PI/2;return mesh;}

export function weapon(type='rifle'){
  const group=new THREE.Group();group.name='weapon';group.userData.type=type;
  if(type==='rifle'||type==='carbine'){
    block(group,'receiver',0,0,-.23,.17,.18,.53);
    block(group,'black',0,.105,-.24,.12,.035,.59);
    // Ribbed fore-end, exposed barrel, and a bored muzzle cap.
    block(group,'polymer',0,-.005,-.62,.19,.19,.32);
    for(const z of [-.52,-.60,-.68]){block(group,'black',.101,0,z,.018,.055,.035);block(group,'black',-.101,0,z,.018,.055,.035);}
    tube(group,'steel',0,0,-.95,.035,.37);
    tube(group,'black',0,0,-1.17,.052,.11);
    tube(group,'black',0,0,-1.235,.027,.025);
    block(group,'receiver',0,.12,-.92,.045,.15,.065);
    block(group,'black',0,.205,-.92,.027,.025,.045);
    // Adjustable buttstock and textured recoil pad.
    tube(group,'steel',0,0,.15,.045,.25);
    block(group,'polymer',0,-.015,.33,.145,.17,.29);
    block(group,'black',0,-.015,.49,.16,.2,.04);
    block(group,'polymer',0,-.16,.01,.105,.25,.13).rotation.x=-.2;
    const magazine=block(group,'black',0,-.21,-.28,.12,.32,.19);magazine.rotation.x=-.13;group.userData.magazine=magazine;
    for(const z of [-.33,-.25])block(group,'steel',.065,-.22,z,.01,.22,.016);
    // Trigger guard, charging handle, ejection port, and optic.
    block(group,'steel',.104,.005,-.16,.018,.07,.12);
    block(group,'black',.12,.06,-.04,.075,.035,.06);
    block(group,'black',0,-.14,-.09,.11,.025,.16);
    block(group,'black',0,.15,-.18,.11,.055,.18);
    tube(group,'receiver',0,.22,-.18,.073,.18);
    tube(group,'glass',0,.22,-.28,.052,.008);
    block(group,'black',0,.2,-.37,.04,.07,.04);
    group.userData.muzzle=new THREE.Vector3(0,0,-1.25);
  }else if(type==='lancet'){
    // Long split heat shield and narrow straight magazine make the penetration rifle distinct.
    block(group,'receiver',0,0,-.22,.20,.20,.60);block(group,'black',0,.12,-.25,.15,.04,.62);
    for(const x of [-.09,.09]){block(group,'steel',x,.015,-.76,.035,.13,.53);for(const z of [-.58,-.70,-.82,-.94])block(group,'black',x,.018,z,.04,.14,.035);}
    tube(group,'steel',0,.01,-1.20,.028,.42);block(group,'black',0,.01,-1.46,.13,.10,.12);
    for(const x of [-.07,.07])block(group,'brass',x,.01,-1.46,.012,.06,.065);
    block(group,'polymer',0,-.015,.27,.15,.17,.35);block(group,'black',0,-.015,.47,.18,.21,.04);block(group,'black',0,-.17,.025,.10,.26,.13).rotation.x=-.2;
    group.userData.magazine=block(group,'steel',0,-.20,-.27,.09,.27,.18);
    for(const z of [-.09,-.44])block(group,'black',0,.17,z,.07,.10,.06);
    tube(group,'receiver',0,.25,-.27,.07,.38);tube(group,'glass',0,.25,-.47,.055,.012);
    block(group,'brass',.11,.025,-.16,.02,.045,.12);group.userData.muzzle=new THREE.Vector3(0,.01,-1.53);
  }else if(type==='orison'){
    // Raised three-port bridge sight and angled foregrip distinguish the burst carbine.
    block(group,'receiver',0,0,-.20,.19,.20,.53);block(group,'polymer',0,-.01,-.61,.21,.18,.34);
    for(const z of [-.49,-.59,-.69])block(group,'black',0,.005,z,.225,.19,.02);
    tube(group,'steel',0,.01,-.92,.034,.29);tube(group,'black',0,.01,-1.11,.05,.09);
    for(const z of [-.11,-.40])block(group,'steel',0,.20,z,.04,.16,.05);block(group,'black',0,.29,-.25,.13,.05,.37);
    for(const z of [-.14,-.25,-.36])block(group,'brass',.072,.29,z,.012,.025,.04);
    block(group,'polymer',0,-.005,.27,.13,.16,.37);block(group,'black',0,-.005,.48,.17,.21,.04);
    block(group,'black',0,-.17,.02,.10,.26,.13).rotation.x=-.2;block(group,'polymer',0,-.17,-.66,.09,.22,.12).rotation.x=.35;
    group.userData.magazine=block(group,'black',0,-.23,-.24,.12,.32,.18);for(const x of [-.067,.067])block(group,'steel',x,-.23,-.24,.012,.22,.07);
    tube(group,'glass',0,.34,-.35,.035,.012);group.userData.muzzle=new THREE.Vector3(0,.01,-1.17);
  }else if(type==='jackal'){
    // Short thick riot barrel, tubular four-round action, and folding stock.
    block(group,'receiver',0,0,-.25,.25,.24,.55);tube(group,'steel',0,.01,-.79,.085,.52);tube(group,'black',0,.01,-1.07,.11,.08);
    tube(group,'polymer',0,-.13,-.69,.065,.48);for(const z of [-.53,-.63,-.73,-.83])block(group,'black',0,-.12,z,.16,.12,.03);
    block(group,'black',0,-.16,.015,.12,.27,.14).rotation.x=-.2;group.userData.magazine=block(group,'black',0,-.2,-.22,.17,.22,.22);
    block(group,'steel',0,.04,.23,.08,.08,.38);block(group,'black',0,-.015,.44,.18,.23,.07);block(group,'steel',0,.17,-.22,.06,.12,.25);tube(group,'glass',0,.23,-.34,.04,.01);
    group.userData.muzzle=new THREE.Vector3(0,.01,-1.12);
  }else if(type==='vesper'){
    // Long vented needle shroud and narrow translucent-style magazine housing.
    block(group,'receiver',0,0,-.21,.16,.16,.55);block(group,'polymer',0,.015,-.70,.14,.17,.46);
    for(const z of [-.53,-.63,-.73,-.83]){block(group,'black',.078,.02,z,.015,.10,.04);block(group,'black',-.078,.02,z,.015,.10,.04);}
    tube(group,'steel',0,.015,-1.06,.024,.26);tube(group,'black',0,.015,-1.22,.043,.08);block(group,'black',0,.10,-.33,.10,.035,.58);
    block(group,'polymer',0,-.005,.27,.12,.13,.38);block(group,'black',0,-.005,.48,.15,.18,.035);block(group,'black',0,-.15,.015,.09,.24,.12).rotation.x=-.17;
    group.userData.magazine=block(group,'glass',0,-.23,-.25,.08,.35,.14);for(const z of [-.28,-.22])block(group,'steel',.047,-.23,z,.012,.26,.018);
    block(group,'black',0,.17,-.25,.09,.10,.24);tube(group,'glass',0,.21,-.38,.035,.01);group.userData.muzzle=new THREE.Vector3(0,.015,-1.27);
  }else if(type==='mantis'){
    // Long heavy barrel, slab muzzle brake, oversized scope and skeleton buttstock.
    block(group,'receiver',0,0,-.26,.21,.21,.64);block(group,'black',0,.13,-.30,.17,.045,.66);
    block(group,'steel',0,0,-.76,.18,.18,.37);for(const z of [-.64,-.73,-.82]){block(group,'black',.10,0,z,.02,.08,.04);block(group,'black',-.10,0,z,.02,.08,.04);}
    tube(group,'steel',0,.01,-1.22,.035,.58);block(group,'black',0,.01,-1.59,.16,.13,.18);
    for(const x of [-.085,.085])for(const z of [-1.54,-1.61])block(group,'steel',x,.01,z,.012,.075,.027);
    block(group,'receiver',0,-.015,.17,.07,.08,.24);for(const x of [-.06,.06])block(group,'steel',x,-.01,.34,.025,.055,.34);
    block(group,'black',0,-.015,.53,.18,.23,.06);block(group,'black',0,.095,.38,.15,.06,.20);
    block(group,'black',0,-.17,.025,.11,.27,.13).rotation.x=-.22;group.userData.magazine=block(group,'black',0,-.22,-.31,.14,.29,.20);
    for(const z of [-.11,-.48])block(group,'steel',0,.18,z,.075,.12,.06);
    tube(group,'receiver',0,.27,-.29,.085,.50);tube(group,'black',0,.27,-.61,.12,.17);tube(group,'glass',0,.27,-.70,.093,.01);
    tube(group,'black',0,.27,.015,.09,.11);tube(group,'glass',0,.27,.075,.067,.01);block(group,'black',.09,.27,-.25,.09,.10,.10);
    for(const side of [-1,1]){const leg=block(group,'steel',side*.105,-.09,-.96,.025,.04,.50);leg.rotation.y=side*.14;block(group,'black',side*.14,-.115,-.71,.075,.055,.09);}
    group.userData.muzzle=new THREE.Vector3(0,.01,-1.69);
  }else if(type==='kestrel'){
    // Bullpup action: magazine sits behind the grip, with a raised bridge sight.
    block(group,'receiver',0,0,-.11,.23,.22,.67);block(group,'black',0,.14,-.14,.18,.05,.68);
    block(group,'black',0,-.015,.30,.21,.24,.27);block(group,'steel',0,-.015,.46,.23,.27,.045);
    block(group,'receiver',0,-.03,-.53,.22,.19,.28);for(const z of [-.45,-.52,-.59])block(group,'black',0,-.03,z,.235,.20,.022);
    tube(group,'steel',0,.015,-.82,.04,.30);tube(group,'black',0,.015,-1.015,.057,.09);
    block(group,'black',0,-.18,-.24,.115,.26,.14).rotation.x=-.18;
    group.userData.magazine=block(group,'black',0,-.23,.135,.14,.32,.18);for(const x of [-.075,.075])block(group,'steel',x,-.23,.135,.014,.23,.07);
    for(const z of [-.15,-.40])block(group,'steel',0,.22,z,.045,.14,.05);block(group,'black',0,.30,-.28,.12,.045,.32);
    tube(group,'receiver',0,.345,-.28,.07,.17);tube(group,'glass',0,.345,-.37,.05,.01);
    block(group,'steel',.13,.035,.015,.025,.07,.16);block(group,'black',.15,.10,-.08,.075,.035,.07);
    group.userData.muzzle=new THREE.Vector3(0,.015,-1.065);
  }else if(type==='hush'){
    // Short precision chassis, enclosed optic, and a broad integral barrel shroud.
    block(group,'receiver',0,0,-.21,.17,.18,.50);block(group,'black',0,.11,-.24,.13,.035,.55);
    block(group,'polymer',0,0,-.56,.18,.19,.25);tube(group,'black',0,0,-.93,.073,.48);tube(group,'steel',0,0,-1.18,.045,.025);
    for(const z of [-.47,-.54,-.61])block(group,'steel',.096,.02,z,.012,.05,.03);
    block(group,'polymer',0,-.025,.28,.14,.17,.36);block(group,'black',0,-.025,.48,.16,.20,.04);
    block(group,'black',0,-.16,.015,.10,.24,.13).rotation.x=-.18;
    group.userData.magazine=block(group,'black',0,-.19,-.24,.12,.25,.16);
    block(group,'black',0,.17,-.22,.11,.10,.30);tube(group,'receiver',0,.24,-.25,.065,.27);tube(group,'glass',0,.24,-.39,.052,.01);
    group.userData.muzzle=new THREE.Vector3(0,0,-1.20);
  }else if(type==='scattergun'){
    // Twin muzzle tubes and a cylindrical drum read clearly from overhead.
    block(group,'receiver',0,0,-.18,.22,.23,.48);block(group,'black',0,.14,-.20,.18,.035,.47);
    for(const x of [-.065,.065]){tube(group,'steel',x,.025,-.73,.049,.65);tube(group,'black',x,.025,-1.08,.061,.08);}
    block(group,'polymer',0,-.035,-.57,.26,.17,.28);for(const z of [-.48,-.55,-.62])block(group,'black',0,-.035,z,.27,.18,.018);
    const drum=part(group,cylinder,'black',0,-.24,-.22,.21,.24,.21);drum.rotation.z=Math.PI/2;group.userData.magazine=drum;
    block(group,'steel',.13,-.24,-.22,.03,.26,.25);block(group,'polymer',0,-.17,.02,.11,.26,.14).rotation.x=-.22;
    block(group,'polymer',0,-.02,.29,.17,.20,.32);block(group,'black',0,-.02,.47,.19,.23,.04);
    block(group,'black',0,.19,-.22,.09,.07,.17);tube(group,'glass',0,.23,-.31,.035,.009);
    group.userData.muzzle=new THREE.Vector3(0,.025,-1.13);
  }else if(type==='smg'){
    block(group,'receiver',0,0,-.2,.16,.19,.43);block(group,'black',0,.115,-.2,.13,.035,.47);
    tube(group,'steel',0,0,-.52,.035,.24);tube(group,'black',0,0,-.68,.05,.10);
    block(group,'black',0,-.02,-.4,.18,.17,.18);block(group,'polymer',0,-.18,-.02,.10,.26,.12).rotation.x=-.12;
    group.userData.magazine=block(group,'black',0,-.28,-.23,.10,.43,.12);block(group,'steel',.055,-.28,-.23,.014,.30,.05);
    for(const x of [-.065,.065])tube(group,'steel',x,0,.20,.02,.43);
    block(group,'black',0,-.02,.42,.17,.2,.035);block(group,'black',0,.16,-.12,.09,.055,.13);
    tube(group,'glass',0,.20,-.19,.04,.008);block(group,'black',0,.14,-.46,.03,.06,.035);
    group.userData.muzzle=new THREE.Vector3(0,0,-.74);
  }else if(type==='shotgun'){
    block(group,'receiver',0,0,-.12,.18,.20,.47);tube(group,'steel',0,.045,-.79,.047,.93);
    tube(group,'black',0,-.07,-.69,.048,.77);tube(group,'black',0,.045,-1.27,.057,.045);
    block(group,'polymer',0,-.07,-.65,.21,.17,.34);for(let i=0;i<5;i++)block(group,'black',0,-.07,-.52-i*.06,.222,.18,.018);
    block(group,'polymer',0,-.11,.04,.12,.25,.15).rotation.x=-.24;block(group,'polymer',0,-.02,.32,.15,.18,.38);block(group,'black',0,-.02,.53,.17,.22,.045);
    block(group,'brass',.105,.035,-.15,.025,.055,.14);block(group,'black',0,.11,-.26,.11,.025,.5);block(group,'brass',0,.11,-1.16,.025,.04,.025);
    group.userData.muzzle=new THREE.Vector3(0,.045,-1.3);
  }else if(type==='marksman'){
    // Long free-floating barrel, slim stock, and a recognisable magnified scope.
    block(group,'receiver',0,0,-.23,.15,.17,.62);block(group,'black',0,.105,-.27,.12,.035,.69);
    block(group,'polymer',0,-.01,-.68,.16,.16,.37);for(const z of [-.56,-.65,-.74])block(group,'black',.087,0,z,.018,.06,.035);
    tube(group,'steel',0,0,-1.10,.027,.53);tube(group,'black',0,0,-1.42,.047,.12);tube(group,'black',0,0,-1.49,.023,.025);
    block(group,'polymer',0,-.02,.32,.14,.16,.40);block(group,'black',0,-.025,.54,.16,.21,.045);block(group,'polymer',0,.085,.30,.12,.07,.20);
    block(group,'black',0,-.16,.025,.10,.25,.12).rotation.x=-.22;group.userData.magazine=block(group,'black',0,-.19,-.24,.12,.24,.14);block(group,'steel',.065,-.19,-.24,.01,.15,.04);
    for(const z of [-.12,-.47])block(group,'black',0,.15,z,.08,.11,.055);
    tube(group,'receiver',0,.235,-.30,.065,.48);tube(group,'black',0,.235,-.59,.091,.14);tube(group,'glass',0,.235,-.665,.073,.009);tube(group,'black',0,.235,-.02,.077,.09);tube(group,'glass',0,.235,.03,.056,.009);
    block(group,'black',.075,.235,-.29,.065,.09,.09);block(group,'black',0,.315,-.29,.08,.07,.08);block(group,'steel',.1,.015,-.06,.055,.035,.13);
    group.userData.muzzle=new THREE.Vector3(0,0,-1.505);
  }else if(type==='lmg'){
    // Thick receiver, hanging ammunition box, feed belt, carry handle and folded bipod.
    block(group,'receiver',0,0,-.22,.24,.24,.61);block(group,'black',0,.14,-.23,.22,.06,.58);block(group,'steel',0,.18,-.13,.12,.04,.18);
    block(group,'polymer',0,-.015,-.66,.22,.21,.30);for(const z of [-.56,-.63,-.70])block(group,'black',0,-.01,z,.236,.22,.018);
    tube(group,'steel',0,.035,-.98,.047,.42);tube(group,'black',0,.035,-1.24,.062,.11);tube(group,'black',0,.035,-1.31,.036,.025);
    tube(group,'black',0,-.08,-.99,.028,.40);block(group,'receiver',0,.15,-1.12,.04,.18,.06);
    block(group,'polymer',0,-.025,.33,.18,.21,.36);block(group,'black',0,-.025,.53,.20,.24,.04);block(group,'black',0,-.17,.02,.12,.26,.14).rotation.x=-.2;
    group.userData.magazine=block(group,'polymer',0,-.29,-.27,.32,.40,.31);block(group,'black',0,-.50,-.27,.34,.035,.33);for(const x of [-.10,0,.10])block(group,'steel',x,-.30,-.435,.018,.25,.015);
    block(group,'receiver',.15,.055,-.20,.07,.07,.18);for(let i=0;i<5;i++){const belt=block(group,'brass',.18+i*.033,.025-i*.025,-.20,.025,.025,.12);belt.rotation.z=-.2;}
    block(group,'black',0,.24,-.44,.10,.055,.27);for(const z of [-.56,-.33])block(group,'steel',0,.18,z,.04,.13,.045);
    for(const side of [-1,1]){const leg=block(group,'steel',side*.085,-.10,-.91,.025,.035,.48);leg.rotation.y=side*.13;block(group,'black',side*.115,-.12,-.66,.055,.05,.09);}
    block(group,'black',0,.18,-.15,.10,.05,.12);tube(group,'glass',0,.21,-.22,.04,.009);
    group.userData.muzzle=new THREE.Vector3(0,.035,-1.325);
  }else{
    block(group,'black',0,-.035,-.16,.14,.12,.34);
    block(group,'steel',0,.04,-.21,.15,.105,.44);
    block(group,'black',0,-.17,-.015,.13,.24,.15).rotation.x=-.22;
    group.userData.magazine=block(group,'black',0,-.30,.015,.15,.03,.16);
    tube(group,'black',0,.035,-.445,.035,.03);
    block(group,'black',0,.108,-.38,.035,.035,.045);
    block(group,'black',0,.108,-.035,.11,.035,.04);
    block(group,'black',0,-.13,-.18,.115,.025,.17);
    block(group,'receiver',.08,.02,-.12,.015,.045,.09);
    for(const z of [-.07,-.025,.02])block(group,'black',.077,.045,z,.009,.07,.012);
    group.userData.muzzle=new THREE.Vector3(0,.035,-.46);
  }
  if(group.userData.magazine){group.userData.magazine.name='weapon-magazine';group.userData.magazine.userData.restPosition=group.userData.magazine.position.clone();}
  return group;
}

// Effects are ordinary depth-tested meshes beneath the visibility overlay. The caller
// should emit only the player's shots and pass dt=0 while the operation is paused.
export function createCombatEffects(scene){
  const particles=[],marks=[],splatter=[],xpLabels=[];
  const xpTextures=new Map();
  const fluid=new THREE.MeshBasicMaterial({color:0x89bf43,transparent:true,opacity:.72,depthWrite:false});
  const smokeMaterial=new THREE.MeshBasicMaterial({color:0xbfc8b9,transparent:true,opacity:.22,depthWrite:false});
  const dustMaterial=new THREE.MeshBasicMaterial({color:0xc3b894,transparent:true,opacity:.48,depthWrite:false});
  const markMaterial=new THREE.MeshBasicMaterial({color:0x101714,transparent:true,opacity:.7,depthWrite:false});
  const markGeometry=new THREE.CircleGeometry(.075,7);
  const hitGeometry=new THREE.BoxGeometry(1,1,1),recoveryGeometry=new THREE.RingGeometry(.3,.335,14,1,0,Math.PI*1.5);
  const hitMaterials={shell:new THREE.MeshBasicMaterial({color:0xe5b56b,transparent:true,opacity:.9,depthWrite:false}),rear:new THREE.MeshBasicMaterial({color:0x9bdded,transparent:true,opacity:.9,depthWrite:false}),resisted:new THREE.MeshBasicMaterial({color:0xa3b0c5,transparent:true,opacity:.65,depthWrite:false,side:THREE.DoubleSide})};
  let serial=0,budget=64;
  const shardMaterial=new THREE.MeshStandardMaterial({color:0x3a2015,roughness:.5,metalness:.1});
  const sparkMaterial=new THREE.MeshBasicMaterial({color:0xffe2a0,transparent:true,opacity:1,depthWrite:false,blending:THREE.AdditiveBlending});
  function removeParticle(index){const p=particles[index];scene.remove(p.mesh);if(p.ownMaterial)p.mesh.material.dispose();particles.splice(index,1);}
  function particle(geometry,material,position,velocity,life,kind){
    while(particles.length>=budget)removeParticle(0);
    const ownMaterial=kind!=='brass'&&kind!=='shard'&&kind!=='spark',mesh=new THREE.Mesh(geometry,ownMaterial?material.clone():material);
    mesh.position.copy(position);mesh.castShadow=false;scene.add(mesh);
    const p={mesh,velocity,life,maxLife:life,kind,ownMaterial,spin:((serial++%5)+3),bounced:false};particles.push(p);return p;
  }
  function shot(x,z,angle,type='rifle',at=null){
    const forward=new THREE.Vector3(-Math.sin(angle),0,-Math.cos(angle)),right=new THREE.Vector3(Math.cos(angle),0,-Math.sin(angle));
    const floor=at?at.y-1.18:0,origin=new THREE.Vector3(x,1.18+floor,z).addScaledVector(right,.28).addScaledVector(forward,.5);
    const casing=particle(cylinder,materials.brass,origin,new THREE.Vector3(right.x*(1.6+(serial%3)*.2),1.6,right.z*1.6),5,'brass');
    casing.mesh.scale.set(.027,.11,.027);casing.mesh.rotation.z=Math.PI/2;
    const muzzle=at?new THREE.Vector3(at.x,at.y,at.z):new THREE.Vector3(x,1.18,z).addScaledVector(right,.28).addScaledVector(forward,['rifle','carbine','shotgun','marksman','lmg','hush','scattergun','kestrel','mantis','jackal','vesper','lancet','orison'].includes(type)?1.56:.77);
    const puff=particle(sphere,smokeMaterial,muzzle,new THREE.Vector3(forward.x*.5,.28,forward.z*.5),.3,'smoke');puff.mesh.scale.setScalar(.055);
  }
  function impact(x,z){
    if(marks.length>=40){scene.remove(marks.shift());}
    const mark=new THREE.Mesh(markGeometry,markMaterial);mark.rotation.x=-Math.PI/2;mark.rotation.z=(serial%7);mark.position.set(x,.034,z);scene.add(mark);marks.push(mark);
    for(let i=0;i<3;i++){const a=i*2.1+serial*.7,p=particle(sphere,dustMaterial,new THREE.Vector3(x,.08,z),new THREE.Vector3(Math.cos(a)*.5,.5+i*.13,Math.sin(a)*.5),.28+i*.05,'dust');p.mesh.scale.setScalar(.035);}
  }
  /** Brief world-space cues: metal shards, exposed-hit cross, recovery arc. */
  function hit(x,z,{shell=false,rear=false,resisted=false,height=1.2}={}){
    height=Number.isFinite(height)?Math.max(.8,Math.min(3,height)):1.2;
    if(shell)for(let i=0;i<3;i++){const a=i*Math.PI*2/3+serial*.2,p=particle(hitGeometry,hitMaterials.shell,new THREE.Vector3(x,height,z),new THREE.Vector3(Math.cos(a)*1.2,.7,Math.sin(a)*1.2),.2,'shell');p.mesh.scale.set(.075,.025,.025);p.mesh.rotation.y=a;}
    if(rear)for(const angle of [-Math.PI/4,Math.PI/4]){const p=particle(hitGeometry,hitMaterials.rear,new THREE.Vector3(x,height+.02,z),new THREE.Vector3(0,.1,0),.24,'rear');p.mesh.scale.set(.32,.025,.045);p.mesh.rotation.y=angle;}
    if(resisted){const p=particle(recoveryGeometry,hitMaterials.resisted,new THREE.Vector3(x,height,z),new THREE.Vector3(0,.1,0),.32,'resisted');p.mesh.rotation.x=-Math.PI/2;}
  }
  function removeEffect(list,index){
    const [{mesh}]=list.splice(index,1);
    scene.remove(mesh);
    mesh.material.dispose();
  }
  function enemySplatter(x,z,floor=0,isFloor=()=>true){
    for(let i=0;i<3;i++){
      const angle=serial*.8+i*2.4, dx=Math.cos(angle), dz=Math.sin(angle);
      const spray=particle(sphere,fluid,new THREE.Vector3(x,floor+.65,z),new THREE.Vector3(dx*1.5,.5+i*.25,dz*1.5),.32,'fluid');
      spray.mesh.scale.setScalar(.055);
      const distance=.13+i*.13, px=x+dx*distance,pz=z+dz*distance;
      if(!isFloor(px,pz))continue;
      if(splatter.length>=72)removeEffect(splatter,0);
      const spot=new THREE.Mesh(markGeometry,fluid.clone());
      spot.material.color.set(0x527b2c);
      spot.rotation.set(-Math.PI/2,0,angle);
      spot.position.set(px,floor+.037,pz);
      spot.scale.set(1.2+i*.4,.75+i*.14,1);
      scene.add(spot);
      splatter.push({mesh:spot,life:12});
    }
  }
  /** Kill burst: fluid spray, chitin shards and a wide floor stain. */
  function deathBurst(x,z,floor=0,isFloor=()=>true,size=1){
    size=Number.isFinite(size)?Math.max(.6,Math.min(2.4,size)):1;
    for(let i=0;i<7;i++){const a=serial*.9+i*.9,speed=1.4+(i%3)*.7,p=particle(sphere,fluid,new THREE.Vector3(x,floor+.45*size,z),new THREE.Vector3(Math.cos(a)*speed,1.2+(i%2)*.8,Math.sin(a)*speed),.45,'fluid');p.mesh.scale.setScalar(.06*size);}
    for(let i=0;i<4;i++){const a=serial*1.3+i*1.6,p=particle(hitGeometry,shardMaterial,new THREE.Vector3(x,floor+.4*size,z),new THREE.Vector3(Math.cos(a)*1.8,2+i*.3,Math.sin(a)*1.8),1.6,'shard');p.mesh.scale.set(.11*size,.03,.07*size);p.floor=floor;}
    if(isFloor(x,z)){
      if(splatter.length>=72)removeEffect(splatter,0);
      const spot=new THREE.Mesh(markGeometry,fluid.clone());spot.material.color.set(0x4c7428);spot.rotation.set(-Math.PI/2,0,serial*.7);
      spot.position.set(x,floor+.036,z);spot.scale.set(4.2*size,3.1*size,1);scene.add(spot);splatter.push({mesh:spot,life:14});
    }
    serial++;
  }
  function sparks(x,z,y=.4,count=3){
    for(let i=0;i<count;i++){const a=serial*1.7+i*2.1,p=particle(hitGeometry,sparkMaterial,new THREE.Vector3(x,y,z),new THREE.Vector3(Math.cos(a)*2.6,1.4+i*.4,Math.sin(a)*2.6),.16,'spark');p.mesh.scale.set(.09,.02,.02);p.mesh.rotation.y=-a;}
    serial++;
  }
  function setBudget(n){budget=Math.max(16,Math.floor(Number(n)||64));while(particles.length>budget)removeParticle(0);}
  function experience(x,z,height,{amount=1,reducedMotion=false}={}){label(x,z,height,{text:`+${amount} XP`,reducedMotion});}
  /** Floating text above the floor: XP, crit numbers. Textures are cached per text/colour. */
  function label(x,z,height,{text='',color='#f6f4ee',scale=1,reducedMotion=false,life=1.45}={}){
    const key=text+'|'+color;
    let texture=xpTextures.get(key);
    if(!texture){
      const canvas=document.createElement('canvas');
      canvas.width=256;canvas.height=96;
      const ctx=canvas.getContext('2d');
      if(!ctx)return;
      // Hazard look: Bebas Neue (falls back to a bold condensed face before the font loads), hard black outline.
      ctx.font="64px 'Bebas Neue', 'Arial Narrow', sans-serif";
      ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.strokeStyle='#000';ctx.lineWidth=10;ctx.lineJoin='round';
      ctx.strokeText(text,128,48);
      ctx.fillStyle=color;ctx.fillText(text,128,48);
      texture=new THREE.CanvasTexture(canvas);
      texture.colorSpace=THREE.SRGBColorSpace;
      if(xpTextures.size>64){for(const value of xpTextures.values())value.dispose?.();xpTextures.clear();}
      xpTextures.set(key,texture);
    }
    if(xpLabels.length>=10)removeEffect(xpLabels,0);
    const mesh=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,transparent:true,depthTest:false,depthWrite:false}));
    mesh.position.set(x,height,z-.38);
    mesh.renderOrder=11; // Draw above the fog plane after visibility is checked at the kill.
    mesh.scale.set(2.05*scale,.77*scale,1);
    scene.add(mesh);
    xpLabels.push({mesh,life,reducedMotion,z:mesh.position.z});
  }
  function clearFeedback(){
    for(const list of [splatter,xpLabels])while(list.length)removeEffect(list,list.length-1);
  }
  function update(dt){
    if(dt<=0)return;
    for(const list of [splatter,xpLabels])for(let i=list.length-1;i>=0;i--){
      const effect=list[i];
      effect.life-=dt;
      if(effect.life<=0){removeEffect(list,i);continue;}
      const floating=list===xpLabels;
      if(floating&&!effect.reducedMotion){
        const rise=Math.min(1,(1.45-effect.life)/.42);
        effect.mesh.position.z=effect.z-.65*(1-(1-rise)**2);
      }
      effect.mesh.material.opacity=floating?Math.min(1,effect.life*2.5):.65*Math.min(1,effect.life/3);
    }
    for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;if(p.life<=0){removeParticle(i);continue;}
      p.mesh.position.addScaledVector(p.velocity,dt);
      if(p.kind==='brass'){
        if(p.mesh.position.y>.065){p.velocity.y-=7*dt;p.mesh.rotation.x+=p.spin*dt;p.mesh.rotation.z+=p.spin*.7*dt;}
        if(p.mesh.position.y<=.065){p.mesh.position.y=.065;if(!p.bounced){p.velocity.y=Math.abs(p.velocity.y)*.24;p.velocity.x*=.45;p.velocity.z*=.45;p.bounced=true;}else{p.velocity.set(0,0,0);p.mesh.rotation.x=Math.PI/2;}}
      }else if(p.kind==='shard'){
        if(p.mesh.position.y>p.floor+.03){p.velocity.y-=9*dt;p.mesh.rotation.x+=p.spin*dt;p.mesh.rotation.y+=p.spin*.6*dt;}else{p.mesh.position.y=p.floor+.03;p.velocity.set(0,0,0);}
        if(p.life<.3)p.mesh.scale.multiplyScalar(Math.max(0,1-dt*4));
      }else{if(p.kind==='fluid'||p.kind==='spark')p.velocity.y-=7*dt;p.velocity.multiplyScalar(Math.exp(-3*dt));p.mesh.scale.addScalar(dt*.22);if(p.kind!=='spark')p.mesh.material.opacity=(p.kind==='smoke'?.22:['shell','rear'].includes(p.kind)?.9:p.kind==='resisted'?.65:p.kind==='spark'?1:.48)*Math.max(0,p.life/p.maxLife);}
    }
  }
  function dispose(){clearFeedback();for(const texture of xpTextures.values())texture.dispose();xpTextures.clear();fluid.dispose();while(particles.length)removeParticle(particles.length-1);for(const mark of marks)scene.remove(mark);marks.length=0;markGeometry.dispose();hitGeometry.dispose();recoveryGeometry.dispose();for(const material of Object.values(hitMaterials))material.dispose();markMaterial.dispose();smokeMaterial.dispose();dustMaterial.dispose();shardMaterial.dispose();sparkMaterial.dispose();}
  return {shot,impact,hit,enemySplatter,deathBurst,sparks,setBudget,experience,label,clearFeedback,update,dispose};
}

/** Upgrade stars show on the gun: 3+ bronze, 6+ silver, 9 gold (with a glowing muzzle ring). */
const UPGRADE_LOOKS=[{min:9,name:'gold',color:0xf2c14e,glow:.8},{min:6,name:'silver',color:0xdfe6ea,glow:.3},{min:3,name:'bronze',color:0xc98445,glow:.2}];
export function upgradeLookTier(levels=0){return UPGRADE_LOOKS.find(look=>(Number(levels)||0)>=look.min)?.name??null;}
export function applyUpgradeLook(model,levels=0){
  const old=model.getObjectByName('upgrade-look');if(old)model.remove(old);
  const look=UPGRADE_LOOKS.find(item=>(Number(levels)||0)>=item.min);model.userData.upgradeTier=look?.name??null;if(!look)return model;
  const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());
  const accent=new THREE.MeshStandardMaterial({color:look.color,emissive:look.color,emissiveIntensity:look.glow,metalness:.75,roughness:.32});
  const trim=new THREE.Group();trim.name='upgrade-look';
  const stripe=new THREE.Mesh(cube,accent);stripe.scale.set(Math.max(.025,size.x*.22),.022,size.z*.55);stripe.position.set(center.x,bounds.max.y+.006,center.z);trim.add(stripe);
  for(const side of [-1,1]){const plate=new THREE.Mesh(cube,accent);plate.scale.set(.012,size.y*.28,size.z*.18);plate.position.set(center.x+side*(size.x/2+.004),center.y,center.z+size.z*.08);trim.add(plate);}
  if(look.name==='gold'&&model.userData.muzzle){const ring=new THREE.Mesh(new THREE.TorusGeometry(.045,.012,6,14),accent);ring.position.copy(model.userData.muzzle);trim.add(ring);}
  model.add(trim);return model;
}

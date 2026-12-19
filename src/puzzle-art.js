import * as THREE from '../vendor/three.module.js';

/** Visuals only: the puzzle controller owns pushing, seating and unlocking. */
export function createPuzzleArt(scene, box, crates, plates, door) {
  const root=new THREE.Group();root.name='pressure-plate-puzzle';scene.add(root);
  const dark=new THREE.MeshStandardMaterial({color:0x141310,roughness:.8,metalness:.3});
  const yellow=new THREE.MeshStandardMaterial({color:0xffc400,roughness:.55,metalness:.15});
  const bodyMaterial=new THREE.MeshStandardMaterial({color:0x4a463d,roughness:.75,metalness:.3});
  const cube=new THREE.BoxGeometry(1,1,1);
  function part(parent,x,y,z,w,h,d,material){
    const mesh=new THREE.Mesh(cube,material);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
  }
  function stencil(text,w,h,color='#ffc400'){
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;
    const ctx=canvas.getContext('2d');ctx.fillStyle=color;ctx.textAlign='center';ctx.font="64px 'Bebas Neue','Arial Narrow',sans-serif";ctx.fillText(text,128,60);

    const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));mesh.rotation.x=-Math.PI/2;return mesh;
  }
  for(const [index,crate] of crates.entries()){
    const g=new THREE.Group();g.name=`pushable-weight-${index+1}`;root.add(g);crate.mesh=g;
    const w=crate.w??1.05,d=crate.h??1.05;
    part(g,0,.53,0,w,.98,d,bodyMaterial);
    part(g,0,1.04,0,w+.04,.06,d+.04,dark);
    // Wide yellow bands wrap the equipment box so it reads differently from wooden cover.
    for(const x of [-w*.31,w*.31]){
      part(g,x,1.08,0,.13,.035,d+.07,yellow);
      for(const z of [-d*.51,d*.51])part(g,x,.55,z,.13,.96,.035,yellow);
    }
    for(const x of [-w*.52,w*.52])part(g,x,.7,0,.045,.13,.42,dark);
    for(const z of [-d*.38,d*.38])part(g,0,.075,z,w+.03,.12,.13,dark);
    const label=stencil('↔',.62,.32);label.position.set(0,1.105,0);g.add(label);
    g.position.set(crate.x,0,crate.z);
  }
  // Fixed check / cross silhouettes remain readable when a crate covers a plate.
  function stateMark(parent,x,y,z){
    const ready=new THREE.Group(),waiting=new THREE.Group();ready.position.set(x,y,z);waiting.position.set(x,y,z);parent.add(ready,waiting);
    const white=new THREE.MeshBasicMaterial({color:0xf0f3f7});
    function stroke(parent,x1,z1,x2,z2){const bar=part(parent,(x1+x2)/2,0,(z1+z2)/2,.065,.018,Math.hypot(x2-x1,z2-z1),white);bar.rotation.y=Math.atan2(x2-x1,z2-z1);}
    stroke(ready,-.16,0,-.04,.12);stroke(ready,-.04,.12,.2,-.16);
    for(const angle of [-Math.PI/4,Math.PI/4]){const bar=part(waiting,0,0,0,.065,.018,.29,white);bar.rotation.y=angle;}
    return active=>{ready.visible=active;waiting.visible=!active;};
  }
  const indicators=[],marks=[];
  const lampGeo=new THREE.CylinderGeometry(.085,.085,.035,12);
  // Hazard: green = seated, danger red = still waiting.
  const green=new THREE.Color(0x46e07a),red=new THREE.Color(0xff3b26);
  let plateTex=null;
  function plateTexture(){if(plateTex||typeof document==='undefined')return plateTex;const canvas=document.createElement('canvas');canvas.width=canvas.height=128;const c=canvas.getContext('2d');
    c.fillStyle='#0b0b0a';c.fillRect(0,0,128,128);c.save();c.beginPath();c.rect(0,0,128,128);c.rect(16,16,96,96);c.clip('evenodd');c.fillStyle='#ffc400';for(let x=-128;x<256;x+=24){c.beginPath();c.moveTo(x,0);c.lineTo(x+12,0);c.lineTo(x+140,128);c.lineTo(x+128,128);c.closePath();c.fill();}c.restore();
    c.strokeStyle='#ffc400';c.lineWidth=5;c.setLineDash([12,8]);c.strokeRect(32,32,64,64);c.setLineDash([]);c.fillStyle='#ffc400';c.fillRect(52,52,24,24);c.fillStyle='#0b0b0a';c.fillRect(58,52,4,24);c.fillRect(66,52,4,24);
    plateTex=new THREE.CanvasTexture(canvas);plateTex.colorSpace=THREE.SRGBColorSpace;return plateTex;}
  const plateViews=plates.map((plate,index)=>{
    const g=new THREE.Group();g.name=`pressure-sensor-${index?'B':'A'}`;g.position.set(plate.x,0,plate.z);root.add(g);
    part(g,0,.04,0,1.5,.08,1.5,dark);
    const platform=part(g,0,.095,0,1.31,.055,1.31,bodyMaterial);
    const status=new THREE.MeshBasicMaterial({color:red});
    // Hazard kit: a striped pad with a dashed crate-shaped target stencilled in the middle.
    const face=new THREE.Mesh(new THREE.PlaneGeometry(1.31,1.31),new THREE.MeshBasicMaterial({map:plateTexture(),transparent:true,depthWrite:false}));face.rotation.x=-Math.PI/2;face.position.y=.126;g.add(face);
    for(const x of [-.63,.63])for(const z of [-.63,.63]){
      const lamp=new THREE.Mesh(lampGeo,status);lamp.position.set(x,.105,z);g.add(lamp);
    }
    // Each sensor has a matching lamp on the fixed doorway frame, outside the sliding leaf.
    const lampMaterial=new THREE.MeshBasicMaterial({color:red});
    const frame=new THREE.Group();frame.position.set(door.x+(index?1.6:-1.6),1.66,door.z);root.add(frame);
    part(frame,0,0,0,.32,.08,.42,dark);
    const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.115,.115,.04,16),lampMaterial);lamp.position.y=.065;frame.add(lamp);
    marks.push([stateMark(g,.89,.15,0),stateMark(frame,0,.1,.32)]);
    indicators.push(lampMaterial);
    return {platform,status,face};
  });
  function update(){
    crates.forEach(crate=>{crate.mesh.position.x=crate.x;crate.mesh.position.z=crate.z;});
    plates.forEach((plate,index)=>{
      for(const mark of marks[index])mark(plate.active);
      const color=plate.active?green:red;plateViews[index].status.color.copy(color);indicators[index].color.copy(color);
      plateViews[index].platform.position.y=plate.active?.065:.095;plateViews[index].face.position.y=plate.active?.096:.126;plateViews[index].face.material.color.set(plate.active?0x8dffaa:0xffffff);
    });
    if(door.status?.material){door.status.material.color.set(door.unlocked?0x7bd88f:0xff3b26);}
  }
  update();return update;
}

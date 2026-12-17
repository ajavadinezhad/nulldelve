/**
 * Enemy ranged threats: acid globs that travel and expanding shriek rings.
 * Both are visible and slow enough to sidestep or roll through, so they make
 * the player move instead of holding a doorway.
 *
 * Pure rules (step, hits) are kept apart from the three.js view so tests can
 * load this file without a renderer: pass `view=null` for a headless world.
 */
export const ACID_GLOB=Object.freeze({speed:6.2,radius:.3,life:2.2,damage:9,spread:.24,count:3});
export const SHRIEK_RING=Object.freeze({speed:5.2,maxRadius:4.6,thickness:.42,damage:13});
export const BOSS_VOLLEY=Object.freeze({speed:5.4,radius:.38,life:3,damage:14,count:10});

/** Fan of `count` shots from (x,z) toward (tx,tz), spread evenly over ±spread*(count-1)/2. */
export function fanDirections(x,z,tx,tz,count=3,spread=ACID_GLOB.spread){
 const base=Math.atan2(tz-z,tx-x),n=Math.max(1,Math.floor(count)),out=[];
 for(let i=0;i<n;i++){const a=base+(i-(n-1)/2)*spread;out.push({x:Math.cos(a),z:Math.sin(a)});}
 return out;
}
/** Evenly spaced directions all around a point (boss radial volley); `offset` turns the pattern. */
export function radialDirections(count=BOSS_VOLLEY.count,offset=0){
 const n=Math.max(1,Math.floor(count)),out=[];
 for(let i=0;i<n;i++){const a=offset+i*Math.PI*2/n;out.push({x:Math.cos(a),z:Math.sin(a)});}
 return out;
}

export function createEnemyProjectiles({THREE=null,scene=null}={}){
 const shots=[],rings=[];
 let globGeometry=null,globMaterial=null,ringMaterial=null,bossMaterial=null;
 const view=THREE&&scene;
 if(view){
  globGeometry=new THREE.SphereGeometry(1,10,8);
  globMaterial=new THREE.MeshBasicMaterial({color:0xb6ff3a,transparent:true,opacity:.95});
  bossMaterial=new THREE.MeshBasicMaterial({color:0xff4a2a,transparent:true,opacity:.95});
  ringMaterial=new THREE.MeshBasicMaterial({color:0xd58cff,transparent:true,opacity:.75,depthWrite:false,side:THREE.DoubleSide});
 }
 const dropMesh=item=>{if(item.mesh&&scene){scene.remove(item.mesh);if(item.mesh.geometry!==globGeometry){item.mesh.geometry?.dispose?.();item.mesh.material?.dispose?.();}}item.mesh=null;};
 return {
  get shots(){return shots;},get rings(){return rings;},
  /** One travelling shot. Returns the shot. */
  fire(x,z,dir,{speed=ACID_GLOB.speed,radius=ACID_GLOB.radius,life=ACID_GLOB.life,damage=ACID_GLOB.damage,kind='acid'}={}){
   const length=Math.hypot(dir?.x??0,dir?.z??0)||1,shot={x,z,vx:(dir?.x??1)/length*speed,vz:(dir?.z??0)/length*speed,radius,life,damage,kind,mesh:null};
   if(view){shot.mesh=new THREE.Mesh(globGeometry,kind==='boss'?bossMaterial:globMaterial);shot.mesh.scale.setScalar(radius);shot.mesh.position.set(x,.55,z);scene.add(shot.mesh);}
   shots.push(shot);return shot;
  },
  /** An expanding ring centred on (x,z) that hurts once when its edge passes the player. */
  ring(x,z,{speed=SHRIEK_RING.speed,maxRadius=SHRIEK_RING.maxRadius,thickness=SHRIEK_RING.thickness,damage=SHRIEK_RING.damage}={}){
   const ring={x,z,r:.2,speed,maxRadius,thickness,damage,hit:false,mesh:null};
   if(view){ring.mesh=new THREE.Mesh(new THREE.RingGeometry(.93,1.07,48),ringMaterial.clone());ring.mesh.rotation.x=-Math.PI/2;ring.mesh.position.set(x,.08,z);ring.mesh.scale.setScalar(ring.r);scene.add(ring.mesh);}
   rings.push(ring);return ring;
  },
  /**
   * Advance everything. `blocked(x,z)` stops shots at walls; `lineOfSight` stops rings
   * behind cover; `onHit(damage,kind)` is called for each hit on the player and returns
   * false when the hit was ignored (dodge invulnerability), which lets the shot pass.
   */
  update(dt,{player,blocked=()=>false,lineOfSight=()=>true,onHit=()=>true,visible=()=>true,playerRadius=.32}={}){
   if(!Number.isFinite(dt)||dt<=0)return;
   for(let i=shots.length-1;i>=0;i--){
    const s=shots[i],steps=Math.max(1,Math.ceil(Math.hypot(s.vx,s.vz)*dt/.15));let gone=false;
    for(let k=0;k<steps&&!gone;k++){
     s.x+=s.vx*dt/steps;s.z+=s.vz*dt/steps;
     if(blocked(s.x,s.z)){gone=true;break;}
     if(player&&player.hp>0&&Math.hypot(player.x-s.x,player.z-s.z)<=s.radius+playerRadius){if(onHit(s.damage,s.kind)!==false)gone=true;}
    }
    s.life-=dt;if(s.life<=0)gone=true;
    if(gone){dropMesh(s);shots.splice(i,1);continue;}
    if(s.mesh){s.mesh.position.set(s.x,.55,s.z);s.mesh.visible=visible(s.x,s.z);}
   }
   for(let i=rings.length-1;i>=0;i--){
    const r=rings[i];r.r+=r.speed*dt;
    if(!r.hit&&player&&player.hp>0){const d=Math.hypot(player.x-r.x,player.z-r.z);if(Math.abs(d-r.r)<=r.thickness/2+playerRadius&&lineOfSight(r.x,r.z,player.x,player.z)&&onHit(r.damage,'ring')!==false)r.hit=true;}
    if(r.r>=r.maxRadius){dropMesh(r);rings.splice(i,1);continue;}
    if(r.mesh){r.mesh.scale.setScalar(r.r);r.mesh.material.opacity=.75*(1-r.r/r.maxRadius)+.15;r.mesh.visible=visible(r.x,r.z);}
   }
  },
  clear(){for(const s of shots)dropMesh(s);for(const r of rings)dropMesh(r);shots.length=0;rings.length=0;}
 };
}

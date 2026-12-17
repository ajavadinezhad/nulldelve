import * as THREE from '../vendor/three.module.js';
/** Visible finite coin stacks. The wallet owns claims; these never respawn rewards. */
export function createSalvageArt(scene,{caches=[],operation,claimed=()=>false,visible=()=>false}={}){
 const views=new Map(),geometry=new THREE.CylinderGeometry(1,1,1,16),gold=new THREE.MeshStandardMaterial({color:0xc39448,metalness:.6,roughness:.4}),face=new THREE.MeshStandardMaterial({color:0xe0b56b,metalness:.55,roughness:.45});
 for(const cache of caches){
  const group=new THREE.Group();group.name=cache.id;group.position.set(cache.x,0,cache.z);group.visible=false;
  for(const [x,z,count]of [[-.18,0,3],[.15,.09,2],[.1,-.2,1]])for(let i=0;i<count;i++){
   const coin=new THREE.Mesh(geometry,gold);coin.scale.set(.15,.045,.15);coin.position.set(x,.04+i*.05,z);coin.castShadow=true;coin.receiveShadow=true;group.add(coin);
   const stamp=new THREE.Mesh(geometry,face);stamp.scale.set(.105,.006,.105);stamp.position.set(x,.065+i*.05,z);group.add(stamp);
  }
  scene.add(group);views.set(cache.id,{group,operation:cache.operation});
 }
 return {update(){for(const [id,view]of views){const group=view.group;group.visible=view.operation===(typeof operation==='function'?operation():operation)&&!claimed(id)&&visible(group.position.x,group.position.z);}},clear(){for(const {group}of views.values())scene.remove(group);views.clear();geometry.dispose();gold.dispose();face.dispose();}};
}

import * as THREE from '../vendor/three.module.js';
import {soldier,animateSoldier} from './character.js?v=hordetop-r83';
import {weapon} from './weapons.js?v=hordetop-r83';

const portraitCache=new Map();
/** Hero render of the operator holding the equipped primary. Static image: no render loop or lasting WebGL context. */
export function operatorPortrait(type='carbine'){
 if(portraitCache.has(type))return portraitCache.get(type);
 const canvas=document.createElement('canvas'),renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(720,900,false);renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.95;
 try{
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(24,720/900,.1,40);
  const operator=soldier(0xa4e4b4,scene);
  const old=operator.getObjectByName('weapon');if(old){const gun=weapon(type);gun.position.copy(old.position);old.parent.add(gun);old.parent.remove(old);}
  try{animateSoldier(operator,0);}catch{}
  operator.rotation.y=Math.PI*1.22;scene.add(operator);
  camera.position.set(.1,1.2,5.2);camera.lookAt(0,.95,0);
  scene.add(new THREE.HemisphereLight(0x5d6f86,0x0d0a06,.7));
  const key=new THREE.DirectionalLight(0xffc98a,2.6);key.position.set(2.2,3.2,3);scene.add(key);
  const rim=new THREE.DirectionalLight(0x7fb6ff,4.5);rim.position.set(-2.8,2.4,-2.5);scene.add(rim);
  const fill=new THREE.PointLight(0xd9a75a,6,6,1.6);fill.position.set(0,.2,1.6);scene.add(fill);
  renderer.render(scene,camera);
  const image=canvas.toDataURL('image/png');portraitCache.set(type,image);return image;
 }finally{renderer.dispose();renderer.forceContextLoss();}
}

import * as THREE from '../vendor/three.module.js';
/**
 * Grounded field equipment in the yellow-and-black hazard style, with shared meshes and no
 * floating markers. Each pickup sits on a flat hazard-stripe ring so it reads as "grab me"
 * from the top-down camera: a yellow ammo can, a white med case with a red cross, and
 * black (frag) or red (fire) grenades banded in yellow.
 */
function stripeTexture(){
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=128;c.height=16;const g=c.getContext('2d');
 g.fillStyle='#ffc400';g.fillRect(0,0,128,16);g.fillStyle='#0d0d0c';
 for(let x=-16;x<144;x+=16){g.beginPath();g.moveTo(x,16);g.lineTo(x+8,16);g.lineTo(x+16,0);g.lineTo(x+8,0);g.closePath();g.fill();}
 const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t;
}
export function createLootView(scene){
 const views=new Map(),box=new THREE.BoxGeometry(1,1,1),cylinder=new THREE.CylinderGeometry(1,1,1,10),sphere=new THREE.SphereGeometry(1,12,8),ringGeo=new THREE.RingGeometry(.38,.5,36,1),disc=new THREE.CircleGeometry(1,24);
 const stripes=stripeTexture(),ringStripes=stripes?.clone();if(stripes){stripes.repeat.set(1.2,1);ringStripes.repeat.set(5,1);ringStripes.needsUpdate=true;}
 const materials={
  yellow:new THREE.MeshStandardMaterial({color:0xffc400,roughness:.5,metalness:.25,emissive:0x2a1f00}),
  black:new THREE.MeshStandardMaterial({color:0x121211,roughness:.7,metalness:.3}),
  stripe:new THREE.MeshStandardMaterial({color:stripes?0xffffff:0xffc400,map:stripes,roughness:.55,emissive:stripes?0xffffff:0,emissiveMap:stripes,emissiveIntensity:.15}),
  brass:new THREE.MeshStandardMaterial({color:0xd0ad62,roughness:.4,metalness:.75}),
  white:new THREE.MeshStandardMaterial({color:0xefece2,roughness:.65,metalness:.05}),
  red:new THREE.MeshStandardMaterial({color:0xd8392b,roughness:.6,emissive:0x2a0602}),
  ember:new THREE.MeshStandardMaterial({color:0xff5a1f,roughness:.5,emissive:0x4a1100}),
  ring:new THREE.MeshBasicMaterial({color:ringStripes?0xffffff:0xffc400,map:ringStripes,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}),
  shadow:new THREE.MeshBasicMaterial({color:0x020605,transparent:true,opacity:.35,depthWrite:false})
 };
 const flat=new Set(['ring','shadow']);
 function part(g,kind,mat,x,y,z,w,h,d,rotation=0){const mesh=new THREE.Mesh(kind,materials[mat]);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);mesh.rotation.y=rotation;mesh.castShadow=!flat.has(mat);mesh.receiveShadow=true;g.add(mesh);return mesh;}
 function base(){const group=new THREE.Group();
  const shadow=part(group,disc,'shadow',0,.008,0,.4,.4,1);shadow.rotation.x=-Math.PI/2;
  const ring=part(group,ringGeo,'ring',0,.02,0,1,1,1);ring.rotation.x=-Math.PI/2;ring.name='loot-ring';return group;}
 function ammo(){const g=base();g.name='loot-ammo';
  // Yellow ammo can: black lid and handle, hazard band on the sides, brass rounds poking out.
  part(g,box,'black',0,.13,0,.56,.24,.36);part(g,box,'yellow',0,.265,0,.58,.04,.38);part(g,box,'stripe',0,.288,.12,.5,.006,.07);
  part(g,box,'black',0,.305,0,.26,.035,.05);for(const x of [-.11,.11])part(g,box,'black',x,.29,0,.035,.04,.05);
  for(const side of [-1,1]){const band=part(g,box,'stripe',0,.12,side*.182,.54,.07,.006);if(side<0)band.rotation.y=Math.PI;}
  for(const x of [-.29,.29])part(g,box,'black',x,.15,0,.02,.18,.2);
  for(let i=0;i<3;i++){const r=part(g,cylinder,'brass',-.17+i*.055,.31,.12,.02,.09,.02);r.rotation.z=.35;}
  return g;
 }
 function medical(){const g=base();g.name='loot-health';
  // White hard med case, black corners and handle, red cross on the lid, hazard band on the front.
  part(g,box,'white',0,.14,0,.52,.24,.36);
  for(const x of [-.25,.25])for(const z of [-.17,.17])part(g,box,'black',x,.14,z,.05,.26,.05);
  part(g,box,'red',0,.265,0,.2,.012,.06);part(g,box,'red',0,.266,0,.06,.012,.2);
  part(g,box,'black',0,.3,-.13,.2,.03,.04);
  const band=part(g,box,'stripe',0,.07,.182,.46,.05,.006);band.name='loot-health-band';
  return g;
 }
 function ordnance(fire=false){const g=base();g.name=fire?'loot-fire-grenade':'loot-grenade';
  // Black frag (or red-orange incendiary) shell with yellow bands, spoon and pull ring.
  part(g,sphere,fire?'ember':'black',0,.19,0,.19,.21,.19);
  for(const y of [.11,.27])part(g,cylinder,'yellow',0,y,0,.195,.03,.195);
  part(g,cylinder,'yellow',0,.4,0,.08,.07,.08);part(g,box,'yellow',.09,.33,0,.05,.18,.08);
  const pin=part(g,cylinder,'brass',-.09,.41,0,.06,.014,.06);pin.rotation.z=Math.PI/2;
  return g;
 }
 const prototypes={ammo:ammo(),health:medical(),grenade:ordnance(),fireGrenade:ordnance(true)};
 function build(drop){const view=(prototypes[drop.kind]??prototypes.ammo).clone(true);let hash=0;for(const char of drop.id)hash=(hash*31+char.charCodeAt(0))|0;view.rotation.y=(hash%11)*.12-.6;scene.add(view);return view;}
 function clear(){for(const view of views.values())scene.remove(view);views.clear();}
 return {update(state,visible,time=0){const live=new Set();materials.ring.opacity=.8+.2*Math.sin(time*4);for(const drop of state.drops){live.add(drop.id);let view=views.get(drop.id);if(!view){view=build(drop);views.set(drop.id,view);}view.visible=visible(drop.x,drop.z);view.position.set(drop.x,0,drop.z);view.scale.setScalar(drop.compact?.6:1);}for(const [id,view] of views)if(!live.has(id)){scene.remove(view);views.delete(id);}},clear,dispose(){clear();for(const g of [box,cylinder,sphere,ringGeo,disc])g.dispose();stripes?.dispose();ringStripes?.dispose();for(const mat of Object.values(materials))mat.dispose();}};
}

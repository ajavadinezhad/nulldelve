import * as THREE from '../vendor/three.module.js';
/**
 * Furniture kit for "real place" rooms. A prop is {t,x,z,w,h} in world tiles
 * (w along x, h along z, centred on x/z). Cover props block movement, sight
 * and fire exactly like the older facility cover; decor props never collide.
 */
const STEEL=0x8d969b,STEEL_TOP=0xc3c9cc,DARK=0x24282b,WOOD=0x7a5a3c,WOOD_DARK=0x5a412c,PAINT=0x4f6b7a,CLOTH=0x6f7f62,WHITE=0xd8d8d0,HAZARD=0xffc400,RED=0xb4473a,GREEN=0x2f6b45,CONCRETE=0x7c7f76;
export const PROP_TYPES=Object.freeze({
 counter:{cover:true},stove:{cover:true},table:{cover:true},locker:{cover:true},bunk:{cover:true},partition:{cover:true},
 desk:{cover:true},rack:{cover:true},shelf:{cover:true},washer:{cover:true},sofa:{cover:true},pool:{cover:true},
 pallet:{cover:true},truck:{cover:true},ac:{cover:true},crates:{cover:true},bench:{cover:true},wall:{cover:true},
 sink:{cover:true},freezer:{cover:true},console:{cover:true},barrier:{cover:true},
 chair:{cover:false},rug:{cover:false},stripe:{cover:false},mark:{cover:false},target:{cover:false},drain:{cover:false},helipad:{cover:false},
});
export function propCover(props){return props.filter(p=>PROP_TYPES[p.t]?.cover).map(p=>({x:p.x,z:p.z,w:p.w,h:p.h}));}
/** Pure part list (testable without WebGL): [{color,x,y,z,w,h,d,emissive?}]. */
export function propParts(p){
 const parts=[],add=(color,x,y,z,w,h,d,emissive=0)=>parts.push({color,x,y,z,w,h,d,emissive});
 const {x,z,w,h}=p,along=w>=h,len=Math.max(w,h);
 switch(p.t){
  case 'counter':add(STEEL,x,.45,z,w,.9,h);add(STEEL_TOP,x,.93,z,w+.06,.06,h+.06);break;
  case 'stove':add(DARK,x,.45,z,w,.9,h);add(0x3a3e41,x,.93,z,w+.04,.05,h+.04);for(let i=0;i<Math.max(1,Math.round(len/1.1));i++){const o=-len/2+.55+i*1.1;add(RED,along?x+o:x,.97,along?z:z+o,.38,.02,.38,0x5a1810);}break;
  case 'table':add(WOOD,x,.72,z,w,.08,h);for(const sx of [-1,1])for(const sz of [-1,1])add(WOOD_DARK,x+sx*(w/2-.12),.36,z+sz*(h/2-.12),.1,.7,.1);break;
  case 'locker':add(PAINT,x,.95,z,w,1.9,h);for(let i=0;i<Math.max(1,Math.round(len/.6));i++){const o=-len/2+.3+i*.6;add(0x2c3e48,along?x+o:x,1.0,along?z:z,along?.03:w+.02,1.6,along?h+.02:.03);}add(0x9aa9b0,x,1.92,z,w+.04,.04,h+.04);break;
  case 'bunk':add(0x55606a,x,.55,z,w,.12,h);add(CLOTH,x,.66,z,w-.12,.1,h-.12);add(0x55606a,x,1.35,z,w,.12,h);add(0x7d8c6c,x,1.46,z,w-.12,.1,h-.12);for(const sx of [-1,1])for(const sz of [-1,1])add(0x3f474e,x+sx*(w/2-.05),.8,z+sz*(h/2-.05),.08,1.6,.08);break;
  case 'partition':add(0x8a8f7d,x,.65,z,w,1.3,h);add(0x5f6457,x,1.32,z,w+.02,.05,h+.02);break;
  case 'desk':add(WOOD,x,.74,z,w,.07,h);add(WOOD_DARK,x,.37,z,w-.1,.7,h-.1);add(0x1d2a33,x,1.02,z,.5,.32,.06,0x10333f);break;
  case 'rack':add(0x1c2125,x,1.0,z,w,2,h);for(let i=0;i<6;i++)add(i%2?0x31d07a:0x3aa0e0,x,.35+i*.27,along?z-h/2-.01:z,along?w-.3:.03,.04,along?.03:h-.3,i%2?0x1b8a4a:0x1a5a8c);break;
  case 'shelf':add(0x6b5a45,x,.9,z,w,1.8,h);for(let i=0;i<4;i++)add(0x9c8a6a,x,.2+i*.45,z,w+.04,.04,h+.04);break;
  case 'washer':add(WHITE,x,.5,z,w,1,h);add(0x2e3a44,x,1.01,z,w*.6,.02,h*.6);break;
  case 'sofa':add(0x5b3f4f,x,.3,z,w,.6,h);add(0x6c4b5d,x,.6,z,along?w:.3,.6,along?.3:h);break;
  case 'pool':add(WOOD_DARK,x,.45,z,w,.9,h);add(GREEN,x,.91,z,w-.25,.03,h-.25);break;
  case 'pallet':add(0x8a6a45,x,.08,z,w,.16,h);add(0x9c7b4f,x,.55,z,w-.15,.8,h-.15);add(HAZARD,x,.96,z,w-.4,.02,.08);break;
  case 'truck':add(0x3d4a56,x,1.1,z,w,2.2,h);add(0xd4d6d0,x,2.22,z,w-.1,.04,h-.1);add(HAZARD,along?x:x-w/2-.01,.5,along?z-h/2-.01:z,along?w*.9:.02,.12,along?.02:h*.9);break;
  case 'ac':add(0x9aa2a6,x,.6,z,w,1.2,h);add(DARK,x,1.21,z,w*.55,.02,h*.55);break;
  case 'crates':add(0x7d6440,x,.55,z,w,1.1,h);add(0x5b4930,x,1.11,z,w-.2,.02,h-.2);break;
  case 'bench':add(0x6d6b5f,x,.25,z,w,.5,h);break;
  case 'wall':add(CONCRETE,x,.75,z,w,1.5,h);add(0x9c9f94,x,1.52,z,w+.04,.06,h+.04);break;
  case 'sink':add(WHITE,x,.45,z,w,.9,h);add(0x4b6a7a,x,.91,z,w*.6,.02,h*.6);break;
  case 'freezer':add(0xbfd3db,x,.9,z,w,1.8,h);add(0x7fa8b8,x,1.81,z,w+.04,.04,h+.04);break;
  case 'console':add(0x2c3439,x,.5,z,w,1,h);add(0x48d0c0,x,1.01,z,w*.7,.02,h*.5,0x1c7a70);break;
  case 'barrier':add(HAZARD,x,.45,z,w,.9,h);add(DARK,x,.92,z,w+.02,.06,h+.02);break;
  case 'chair':add(0x4a4f55,x,.25,z,w,.5,h);break;
  case 'rug':add(p.color??0x3d3248,x,.012,z,w,.01,h);break;
  case 'stripe':add(HAZARD,x,.014,z,w,.01,h);break;
  case 'drain':add(0x2a3035,x,.014,z,w,.01,h);break;
  case 'helipad':add(0x2c2f33,x,.012,z,w,.01,h);add(HAZARD,x,.016,z,w*.12,.01,h*.7);add(HAZARD,x-w*.18,.016,z,w*.12,.01,h*.7);add(HAZARD,x+w*.18,.016,z,w*.12,.01,h*.7);add(HAZARD,x,.017,z,w*.36,.01,h*.1);break;
  case 'mark':add(HAZARD,x,.015,z,w,.01,h);add(DARK,x,.017,z,w*.55,.01,h*.55);add(HAZARD,x,.019,z,w*.25,.01,h*.25);break;
  case 'target':add(0x3a3e41,x,.6,z,.12,1.2,.12);add(WHITE,x,1.15,z,.7,.7,.06);add(RED,x,1.15,z-.04,.35,.35,.02,0x5a1810);break;
  default:add(0x777777,x,.5,z,w,1,h);
 }
 return parts;
}
/** Batch every part into a few instanced meshes, one per colour. */
export function buildProps(scene,props,name='room-props'){
 const root=new THREE.Group();root.name=name;scene.add(root);const batches=new Map();
 for(const p of props)for(const part of propParts(p)){const key=part.color+':'+part.emissive;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(part);}
 const geometry=new THREE.BoxGeometry(1,1,1),transform=new THREE.Object3D();
 for(const [key,parts]of batches){const [color,emissive]=key.split(':').map(Number);const mesh=new THREE.InstancedMesh(geometry,new THREE.MeshStandardMaterial({color,roughness:.78,metalness:.18,...(emissive?{emissive,emissiveIntensity:.6}:{})}),parts.length);parts.forEach((p,i)=>{transform.position.set(p.x,p.y,p.z);transform.scale.set(p.w,p.h,p.d);transform.updateMatrix();mesh.setMatrixAt(i,transform.matrix);});mesh.castShadow=parts[0].y>.05;mesh.receiveShadow=true;mesh.computeBoundingSphere();root.add(mesh);}
 return root;
}

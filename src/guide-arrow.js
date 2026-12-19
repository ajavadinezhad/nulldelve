import * as THREE from '../vendor/three.module.js';
/**
 * Guide arrow: shows where the next step is, with no words.
 * - a yellow double chevron on the floor beside the player, turned toward the next waypoint;
 * - a bouncing down-arrow over the target while it is on screen;
 * - an arrow clamped to the screen edge, pointing at the target, while it is off screen.
 * Everything hides when there is no target or the player is standing at it.
 */
export const GUIDE_RULES=Object.freeze({ring:1.6,arrive:2.5});
const SVG_NS='http://www.w3.org/2000/svg';
function chevronGeometry(){
 const s=new THREE.Shape();s.moveTo(.34,0);s.lineTo(-.16,.32);s.lineTo(-.04,0);s.lineTo(-.16,-.32);s.closePath();
 return new THREE.ShapeGeometry(s);
}
function svgArrow(doc,className,path){
 const box=doc.createElement('div');box.className=className;box.hidden=true;box.setAttribute('aria-hidden','true');
 const svg=doc.createElementNS(SVG_NS,'svg');svg.setAttribute('viewBox','0 0 32 32');
 const p=doc.createElementNS(SVG_NS,'path');p.setAttribute('d',path);svg.append(p);box.append(svg);return box;
}
/** Screen-edge placement for an off-screen point; returns null when the point is on screen. */
export function edgePlacement(sx,sy,width,height,{top=72,bottom=118,left=36,right=36,pad=8}={}){
 if(sx>=pad&&sx<=width-pad&&sy>=pad&&sy<=height-pad)return null;
 const x0=left,x1=Math.max(left+1,width-right),y0=top,y1=Math.max(top+1,height-bottom),cx=(x0+x1)/2,cy=(y0+y1)/2,dx=sx-cx,dy=sy-cy;
 const kx=dx>0?(x1-cx)/dx:dx<0?(x0-cx)/dx:Infinity,ky=dy>0?(y1-cy)/dy:dy<0?(y0-cy)/dy:Infinity,k=Math.min(kx,ky,1);
 return {x:cx+dx*k,y:cy+dy*k,angle:Math.atan2(dy,dx)};
}
export function createGuideArrow(scene,{camera,host=null,canvas=null}={}){
 const ground=new THREE.Group();ground.visible=false;ground.renderOrder=20;scene.add(ground);
 const geometry=chevronGeometry();
 const front=new THREE.MeshBasicMaterial({color:0xffc400,transparent:true,opacity:.9,depthWrite:false,depthTest:false,side:THREE.DoubleSide});
 const back=front.clone();back.opacity=.5;
 const outline=new THREE.MeshBasicMaterial({color:0x111111,transparent:true,opacity:.55,depthWrite:false,depthTest:false,side:THREE.DoubleSide});
 const chevrons=[];
 for(const [offset,material]of [[.16,front],[-.18,back]]){
  const shadow=new THREE.Mesh(geometry,outline);shadow.rotation.x=-Math.PI/2;shadow.position.set(offset,0,0);shadow.scale.setScalar(1.22);shadow.renderOrder=20;
  const mesh=new THREE.Mesh(geometry,material);mesh.rotation.x=-Math.PI/2;mesh.position.set(offset,.01,0);mesh.renderOrder=21;
  ground.add(shadow,mesh);chevrons.push({mesh,shadow,offset});
 }
 const doc=typeof document!=='undefined'?document:null;
 const pin=doc?svgArrow(doc,'guide-pin','M10 4h12v12h6L16 29 4 16h6z'):null;
 const edge=doc?svgArrow(doc,'guide-edge','M4 10v12h12v6l13-12L16 4v6z'):null;
 if(host&&pin&&edge)host.append(pin,edge);
 const projected=new THREE.Vector3();
 let angle=0,hasAngle=false;
 function hideDom(){if(pin&&!pin.hidden)pin.hidden=true;if(edge&&!edge.hidden)edge.hidden=true;}
 function hide(){ground.visible=false;hasAngle=false;hideDom();}
 /** target {x,z}; waypoint {x,z} is where to walk now (a door on the route), defaulting to the target. */
 function update({player=null,target=null,waypoint=null,floorY=0,time=0,reducedEffects=false,show=true}={}){
  if(!show||!player||!target||!Number.isFinite(target.x)||!Number.isFinite(target.z)||Math.hypot(target.x-player.x,target.z-player.z)<GUIDE_RULES.arrive){hide();return false;}
  const way=waypoint&&Number.isFinite(waypoint.x)&&Number.isFinite(waypoint.z)&&Math.hypot(waypoint.x-player.x,waypoint.z-player.z)>.6?waypoint:target;
  const dx=way.x-player.x,dz=way.z-player.z,goal=Math.atan2(-dz,dx);
  // Turn smoothly so a waypoint switch does not snap the arrow around.
  if(!hasAngle){angle=goal;hasAngle=true;}else{let d=goal-angle;d=Math.atan2(Math.sin(d),Math.cos(d));angle+=d*.25;}
  const calm=!!reducedEffects,beat=calm?0:(Math.sin(time*5)+1)/2;
  ground.visible=true;ground.rotation.y=angle;ground.position.set(player.x+Math.cos(angle)*GUIDE_RULES.ring,(Number.isFinite(floorY)?floorY:0)+.09,player.z-Math.sin(angle)*GUIDE_RULES.ring);
  for(const c of chevrons){const slide=calm?0:beat*.1;c.mesh.position.x=c.offset+slide;c.shadow.position.x=c.offset+slide;}
  front.opacity=calm?.9:.72+beat*.26;back.opacity=calm?.5:.3+(1-beat)*.35;ground.scale.setScalar(calm?1.3:1.3+beat*.08);
  if(!camera||!pin||!edge)return true;
  const el=canvas??null,w=el?.clientWidth||(typeof innerWidth!=='undefined'?innerWidth:0),h=el?.clientHeight||(typeof innerHeight!=='undefined'?innerHeight:0);
  if(!w||!h){hideDom();return true;}
  projected.set(target.x,(Number.isFinite(floorY)?floorY:0)+.6,target.z).project(camera);
  // Phones keep the edge arrow inside the thumb controls (sticks low, action buttons on the right).
  const touch=!!doc?.body?.classList.contains('touch-controls-enabled'),inset=touch?{top:64,bottom:Math.min(150,h*.38),left:Math.min(200,w*.24),right:Math.min(205,w*.25)}:undefined;
  const sx=(projected.x+1)/2*w,sy=(1-projected.y)/2*h,place=edgePlacement(sx,sy,w,h,inset);
  pin.classList.toggle('calm',calm);edge.classList.toggle('calm',calm);
  if(place){pin.hidden=true;edge.hidden=false;edge.style.transform=`translate(${place.x.toFixed(1)}px,${place.y.toFixed(1)}px) translate(-50%,-50%) rotate(${place.angle.toFixed(3)}rad)`;}
  else{edge.hidden=true;pin.hidden=false;pin.style.transform=`translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-100%)`;}
  return true;
 }
 function dispose(){hide();scene.remove(ground);geometry.dispose();front.dispose();back.dispose();outline.dispose();pin?.remove();edge?.remove();}
 return {update,hide,dispose,get visible(){return ground.visible;}};
}

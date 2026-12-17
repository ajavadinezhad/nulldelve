import {poseRoachDeath} from './roach.js?v=fun-r70';
/** Dead roaches play a short death animation, rest on the floor, then sink away. */
export function createCorpses(scene,{dying=.35,rest=8,sink=1}={}){
 const corpses=[];let limit=18;
 function remove(index){const [c]=corpses.splice(index,1);scene.remove(c.mesh);}
 return {
  add(mesh,{x,z,floor=0}={}){
   if(!mesh)return;
   if(limit<=0){scene.remove(mesh);return;}
   while(corpses.length>=limit)remove(0);
   if(Number.isFinite(x)&&Number.isFinite(z))mesh.position.set(x,floor,z);
   mesh.visible=true;if(!mesh.parent)scene.add(mesh);
   corpses.push({mesh,age:0,floor:mesh.position.y});poseRoachDeath(mesh,0);
  },
  update(dt){
   if(!(dt>0))return;
   for(let i=corpses.length-1;i>=0;i--){
    const c=corpses[i];c.age+=dt;
    if(c.age<=dying+dt)poseRoachDeath(c.mesh,c.age/dying);
    const sinking=c.age-dying-rest;
    if(sinking>0)c.mesh.position.y=c.floor-Math.min(1,sinking/sink)*.7*c.mesh.scale.y;
    if(sinking>=sink)remove(i);
   }
  },
  setLimit(n){limit=Math.max(0,Math.floor(Number(n)||0));while(corpses.length>limit)remove(0);},
  clear(){while(corpses.length)remove(0);},
  count:()=>corpses.length
 };
}

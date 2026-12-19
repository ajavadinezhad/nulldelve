// Derives Hive Spread room graphs from the real world map (rooms, corridors, doors).
// Usage: node tools/hive-layouts.mjs  -> prints the HIVE_LAYOUTS block for src/hive-spread.js.
// Rooms, door indices and coordinates are read, never moved.
import {EXPANSION_ROOMS,EXPANSION_DOORS,carveExpansion} from '../src/facility-expansion.js';
import {HOSPITAL_ROOMS,HOSPITAL_DOORS,carveHospital} from '../src/hospital-layout.js';
import {FREIGHT_ROOMS,FREIGHT_DOORS,carveFreight} from '../src/freight-layout.js';
import {SIGNAL_ROOMS,SIGNAL_DOORS,carveSignal} from '../src/signal-layout.js';
import {PACK_ROOMS,PACK_DOORS,carvePack} from '../src/level-pack.js';
import {WORLD_WIDTH as W,WORLD_HEIGHT as H} from '../src/world-layout.js';
import {campaignOperationExit} from '../src/campaign-operations.js';
const map=Array.from({length:H},()=>Array(W).fill(1));
const rooms=[{x:2,z:21,w:12,h:11,name:'INSERTION'},{x:2,z:4,w:12,h:12,name:'ARCHIVE'},{x:18,z:4,w:11,h:12,name:'SECURITY'},{x:18,z:21,w:11,h:11,name:'STORAGE'},{x:33,z:21,w:12,h:11,name:'EXTRACTION'},{x:33,z:4,w:12,h:12,name:'COMMAND'},...EXPANSION_ROOMS,...HOSPITAL_ROOMS,...FREIGHT_ROOMS,...SIGNAL_ROOMS,...PACK_ROOMS];
const doors=[{x:7,z:18},{x:15.5,z:10},{x:23,z:18},{x:30.5,z:26},{x:38,z:18},{x:30.5,z:10},...EXPANSION_DOORS,...HOSPITAL_DOORS,...FREIGHT_DOORS,...SIGNAL_DOORS,...PACK_DOORS];
function carve(x,z,w,h){for(let j=z;j<z+h;j++)for(let i=x;i<x+w;i++)map[j][i]=0;}
rooms.filter(r=>!r.floorMask).forEach(r=>carve(r.x,r.z,r.w,r.h));carve(6,15,3,7);carve(13,9,6,3);carve(22,15,3,7);carve(28,25,6,3);carve(37,15,3,7);carve(28,9,6,3);
carveExpansion(carve);carveHospital(carve);carveFreight(carve);carveSignal(carve);carvePack(carve);
// Hand-picked per operation: which existing rooms form its hive. Corridors link rooms but never hold goo.
const OPS={
 command:{rooms:['EXTRACTION','COMMAND','GENERATOR','MAINTENANCE'],clean:['EXTRACTION'],heart:'COMMAND',spawn:[41,29]},
 research:{rooms:['COMMAND','BIO LAB','REACTOR','TRANSIT','GENERATOR'],clean:['COMMAND'],heart:'TRANSIT',spawn:[49,10],boss:true},
 containment:{rooms:['TRANSIT','EVACUATION','CONTAINMENT','REACTOR'],clean:['TRANSIT'],heart:'CONTAINMENT',spawn:[73,52],boss:true},
 nest:{rooms:['CONTAINMENT','EVACUATION','REACTOR','BIO LAB','NEST CORE'],clean:['CONTAINMENT'],heart:'NEST CORE',spawn:[86,42],boss:true},
 hospital:{rooms:['HOSPITAL ADMISSION','HOSPITAL PHARMACY','HOSPITAL TRIAGE','HOSPITAL WARD','HOSPITAL SURGERY','HOSPITAL ISOLATION'],clean:['HOSPITAL ADMISSION'],heart:'HOSPITAL ISOLATION',spawn:[112,56],boss:true},
 freight:{rooms:['FREIGHT ARRIVAL','PUMP HALL','LOADING YARD','COLD CHAIN','RAIL CONTROL'],clean:['FREIGHT ARRIVAL'],heart:'RAIL CONTROL',spawn:[162,57],boss:true},
 signal:{rooms:['SIGNAL ARRIVAL','BREAKER GALLERY','ANTENNA HALL','TRANSMISSION CORE','SERVICE EXIT'],clean:['SIGNAL ARRIVAL'],heart:'SERVICE EXIT',spawn:[212,57],boss:true},
 canteen:{rooms:['STAFF ENTRANCE','SERVICE HALLWAY','LOCKER ROOM','KITCHEN','WALK-IN FREEZER','PANTRY','DINING HALL','STAFF TOILETS','MANAGER OFFICE','LOADING DOCK'],corridors:['SERVICE HALLWAY'],small:['WALK-IN FREEZER','PANTRY'],clean:['STAFF ENTRANCE'],heart:'LOADING DOCK',boss:true},
 dormitory:{rooms:['ARRIVAL STAIRWELL','BUNK CORRIDOR','BUNK ROOM A','BUNK ROOM B','BUNK ROOM C','BUNK ROOM D','BUNK ROOM E','SHOWER BLOCK','LAUNDRY','REC ROOM'],corridors:['BUNK CORRIDOR'],small:['BUNK ROOM A','BUNK ROOM B','BUNK ROOM C','BUNK ROOM D','BUNK ROOM E'],clean:['ARRIVAL STAIRWELL'],heart:'REC ROOM',boss:true},
 office:{rooms:['LOBBY','MAIN CORRIDOR','CUBICLE FLOOR','BOARDROOM','COPY ROOM','SERVER ROOM','STAIRWELL','ROOFTOP'],corridors:['MAIN CORRIDOR'],small:['STAIRWELL','COPY ROOM'],clean:['LOBBY'],heart:'ROOFTOP',boss:true},
};
const slug=name=>name.toLowerCase().replace(/^hospital |^signal |^freight /,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const out={};
for(const [op,spec] of Object.entries(OPS)){
 const defs=spec.rooms.map(n=>{const r=rooms.find(x=>x.name===n);if(!r)throw new Error(op+': no room '+n);return r;});
 const corridor=new Set(spec.corridors??[]);
 // Smallest rooms first, so a freezer inside a kitchen owns its own floor.
 const order=[...defs].sort((a,b)=>a.w*a.h-b.w*b.h);
 const owner=(x,z)=>{for(const r of order)if(x>=r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.h)return corridor.has(r.name)?'#':r.name;for(const r of rooms)if(x>=r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.h)return null;return '#';};
 const inCorridor=(x,z)=>defs.some(r=>corridor.has(r.name)&&x>=r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.h);
 const floor=(x,z)=>x>=0&&z>=0&&x<W&&z<H&&map[z][x]===0;
 const links=new Map();const add=(a,b,door)=>{if(a===b)return;const [x,y]=[a,b].sort(),key=x+'|'+y;const prev=links.get(key);if(!prev||(prev.door==null&&door!=null))links.set(key,{a:x,b:y,door});};
 const seen=new Set();
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  if(!floor(x,z))continue;const o=owner(x,z);if(o===null)continue;
  if(o!=='#'){for(const [dx,dz] of [[1,0],[0,1]]){const nx=x+dx,nz=z+dz;if(!floor(nx,nz))continue;const n=owner(nx,nz);if(n&&n!=='#'&&n!==o){const d=doors.findIndex(dd=>Math.abs(dd.x-(x+nx)/2)<1.6&&Math.abs(dd.z-(z+nz)/2)<1.6);add(o,n,d<0?null:d);}}continue;}
  if(seen.has(x+','+z))continue;
  const touch=new Map(),tiles=[];const q=[[x,z]];seen.add(x+','+z);let hub=null;
  while(q.length){const [cx,cz]=q.pop();tiles.push([cx,cz]);if(!hub&&inCorridor(cx,cz))hub=defs.find(r=>corridor.has(r.name)&&cx>=r.x&&cx<r.x+r.w&&cz>=r.z&&cz<r.z+r.h).name;
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,nz=cz+dz;if(!floor(nx,nz))continue;const n=owner(nx,nz);if(n===null)continue;if(n!=='#'){if(!touch.has(n))touch.set(n,[]);touch.get(n).push([cx,cz]);continue;}const k=nx+','+nz;if(seen.has(k))continue;seen.add(k);q.push([nx,nz]);}}
  const names=[...touch.keys()];
  const onTiles=doors.map((d,i)=>[d,i]).filter(([d])=>tiles.some(([tx,tz])=>Math.hypot(d.x-tx,d.z-tz)<1.2));
  const doorFor=n=>{let best=null,bd=1e9;for(const [d,i] of onTiles){const dist=Math.min(...touch.get(n).map(([px,pz])=>Math.hypot(d.x-px,d.z-pz)));if(dist<bd){bd=dist;best=i;}}return best!=null&&(bd<6||names.length===2)?best:null;};
  if(hub){for(const n of names)add(n,hub,doorFor(n));}
  else for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++)add(names[i],names[j],doorFor(names[i])??doorFor(names[j]));
 }
 // Doors to open: any door whose centre touches a corridor/room of this hive.
 const exit=campaignOperationExit(op);
 const heartRoom=defs.find(r=>r.name===spec.heart);
 const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
 const heart={room:slug(spec.heart),x:clamp(exit.x,heartRoom.x+2.5,heartRoom.x+heartRoom.w-3.5),z:clamp(exit.z,heartRoom.z+2.5,heartRoom.z+heartRoom.h-3.5)};
 const roomList=defs.map(r=>{if(corridor.has(r.name))return {id:slug(r.name),name:r.name,x:r.x,z:r.z,w:r.w,h:r.h,hub:true};const id=slug(r.name);const cx=r.x+(r.w-1)/2,cz=r.z+(r.h-1)/2;const nest=r.name===spec.heart?[clamp(cx+(cx<heart.x?-2:2),r.x+2,r.x+r.w-3),clamp(cz,r.z+2,r.z+r.h-3)]:[cx,cz];return {id,name:r.name,x:r.x,z:r.z,w:r.w,h:r.h,...(spec.clean.includes(r.name)?{start:'clean'}:{nest:nest.map(v=>Math.round(v*2)/2)}),...(spec.small?.includes(r.name)?{small:true}:{})};});
 const ids=new Set(roomList.map(r=>r.id));
 const linkList=[...links.values()].map(l=>[slug(l.a),slug(l.b),l.door]).filter(([a,b])=>ids.has(a)&&ids.has(b));
 out[op]={rooms:roomList,links:linkList,heart,boss:!!spec.boss};
 // Sanity: every room reachable from the clean room.
 const start=slug(spec.clean[0]),reach=new Set([start]);let grew=true;while(grew){grew=false;for(const [a,b] of linkList){if(reach.has(a)&&!reach.has(b)){reach.add(b);grew=true;}if(reach.has(b)&&!reach.has(a)){reach.add(a);grew=true;}}}
 if(reach.size!==ids.size)console.error('WARN',op,'unreachable',[...ids].filter(i=>!reach.has(i)));
}
console.log(JSON.stringify(out));

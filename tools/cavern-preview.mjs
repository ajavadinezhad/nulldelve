// Prints an operation's map after the linked-cavern pass. Usage: node tools/cavern-preview.mjs breach
import {EXPANSION_ROOMS,EXPANSION_DOORS,carveExpansion} from '../src/facility-expansion.js';
import {HOSPITAL_ROOMS,HOSPITAL_DOORS,carveHospital} from '../src/hospital-layout.js';
import {FREIGHT_ROOMS,FREIGHT_DOORS,carveFreight} from '../src/freight-layout.js';
import {SIGNAL_ROOMS,SIGNAL_DOORS,carveSignal} from '../src/signal-layout.js';
import {PACK_ROOMS,PACK_DOORS,carvePack} from '../src/level-pack.js';
import {WORLD_WIDTH as W,WORLD_HEIGHT as H} from '../src/world-layout.js';
import {hiveConfig} from '../src/hive-spread.js';
import {carveCaverns} from '../src/hive-caverns.js';
import {EXPLORATION_SHORTCUTS,NEST_CONDUIT_GATES} from '../src/exploration.js';
const op=process.argv[2]??'breach';
const map=Array.from({length:H},()=>Array(W).fill(1));
const rooms=[{x:2,z:21,w:12,h:11,name:'INSERTION'},{x:2,z:4,w:12,h:12,name:'ARCHIVE'},{x:18,z:4,w:11,h:12,name:'SECURITY'},{x:18,z:21,w:11,h:11,name:'STORAGE'},{x:33,z:21,w:12,h:11,name:'EXTRACTION'},{x:33,z:4,w:12,h:12,name:'COMMAND'},...EXPANSION_ROOMS,...HOSPITAL_ROOMS,...FREIGHT_ROOMS,...SIGNAL_ROOMS,...PACK_ROOMS];
const doors=[{x:7,z:18,axis:'x'},{x:15.5,z:10,axis:'z'},{x:23,z:18,axis:'x'},{x:30.5,z:26,axis:'z'},{x:38,z:18,axis:'x'},{x:30.5,z:10,axis:'z'},...EXPANSION_DOORS,...HOSPITAL_DOORS,...FREIGHT_DOORS,...SIGNAL_DOORS,...PACK_DOORS];
function carve(x,z,w,h){for(let j=z;j<z+h;j++)for(let i=x;i<x+w;i++)map[j][i]=0;}
rooms.filter(r=>!r.floorMask).forEach(r=>carve(r.x,r.z,r.w,r.h));carve(6,15,3,7);carve(13,9,6,3);carve(22,15,3,7);carve(28,25,6,3);carve(37,15,3,7);carve(28,9,6,3);
carveExpansion(carve);carveHospital(carve);carveFreight(carve);carveSignal(carve);carvePack(carve);
const before=map.map(r=>[...r]);
const config=hiveConfig(op);
const t=Date.now();
const out=carveCaverns({map,width:W,height:H,config,doors,allRooms:rooms,blocked:EXPLORATION_SHORTCUTS.map(s=>s.gate),guarded:NEST_CONDUIT_GATES});
const ms=Date.now()-t;
const xs=config.rooms.flatMap(r=>[r.x,r.x+r.w]),x0=Math.max(0,Math.min(...xs)-5),x1=Math.min(W,Math.max(...xs)+5);
const zs=config.rooms.flatMap(r=>[r.z,r.z+r.h]),z0=Math.max(0,Math.min(...zs)-5),z1=Math.min(H,Math.max(...zs)+5);
const nests=new Map(config.rooms.filter(r=>r.nest).map(r=>[Math.round(r.nest[0])+','+Math.round(r.nest[1]),r]));
for(let z=z0;z<z1;z++){let line='';for(let x=x0;x<x1;x++){const k=z*W+x;line+=nests.has(x+','+z)?'N':(Math.round(config.heart.x)===x&&Math.round(config.heart.z)===z)?'H':before[z][x]===0?'.':out.floor.has(k)?'~':'#';}console.log(line);}
console.log(op,'carved',out.floor.size,'loops',JSON.stringify(out.loops),ms+'ms');
// Leak check: floor reachable from the clean room before vs after (closed doors and secret gates count as walls).
{
 const linkDoors=new Set(config.links.map(l=>l[2]).filter(Number.isInteger));const shut=new Set();
 const gates=[...doors.filter((d,i)=>!linkDoors.has(i)),...EXPLORATION_SHORTCUTS.filter(s=>s.operation===op).map(s=>s.gate)];
 for(const d of gates)for(let i=Math.floor(d.x-2);i<=Math.ceil(d.x+2);i++)for(let j=Math.floor(d.z-2);j<=Math.ceil(d.z+2);j++)if(d.axis==='x'?(Math.abs(i-d.x)<=1.5&&Math.abs(j-d.z)<=.5):(Math.abs(j-d.z)<=1.5&&Math.abs(i-d.x)<=.5))shut.add(j*W+i);
 const flood=g=>{const start=config.rooms.find(r=>r.start==='clean');const seen=new Set([start.z*W+start.x+1+W]);const q=[[start.x+1,start.z+1]];while(q.length){const [x,z]=q.pop();for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz,k=nz*W+nx;if(g[nz]?.[nx]!==0||shut.has(k)||seen.has(k))continue;seen.add(k);q.push([nx,nz]);}}return seen;};
 const a=flood(before),b=flood(map);const leaks=[...b].filter(k=>!a.has(k)&&!out.floor.has(k));
 console.log('leak tiles',leaks.length,leaks.slice(0,5).map(k=>[k%W,Math.floor(k/W)]));
}

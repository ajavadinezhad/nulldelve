// Shared by tests/hive-caverns.test.cjs: carve every Hive Spread operation on the real map and audit it.
import {EXPANSION_ROOMS,EXPANSION_DOORS,carveExpansion} from '../src/facility-expansion.js';
import {HOSPITAL_ROOMS,HOSPITAL_DOORS,carveHospital} from '../src/hospital-layout.js';
import {FREIGHT_ROOMS,FREIGHT_DOORS,carveFreight} from '../src/freight-layout.js';
import {SIGNAL_ROOMS,SIGNAL_DOORS,carveSignal} from '../src/signal-layout.js';
import {PACK_ROOMS,PACK_DOORS,carvePack} from '../src/level-pack.js';
import {WORLD_WIDTH as W,WORLD_HEIGHT as H} from '../src/world-layout.js';
import {hiveConfig,HIVE_STAGES} from '../src/hive-spread.js';
import {carveCaverns,rectGap} from '../src/hive-caverns.js';
import {EXPLORATION_SHORTCUTS,NEST_CONDUIT_GATES} from '../src/exploration.js';
const rooms=[{x:2,z:21,w:12,h:11,name:'INSERTION'},{x:2,z:4,w:12,h:12,name:'ARCHIVE'},{x:18,z:4,w:11,h:12,name:'SECURITY'},{x:18,z:21,w:11,h:11,name:'STORAGE'},{x:33,z:21,w:12,h:11,name:'EXTRACTION'},{x:33,z:4,w:12,h:12,name:'COMMAND'},...EXPANSION_ROOMS,...HOSPITAL_ROOMS,...FREIGHT_ROOMS,...SIGNAL_ROOMS,...PACK_ROOMS];
const doors=[{x:7,z:18,axis:'x'},{x:15.5,z:10,axis:'z'},{x:23,z:18,axis:'x'},{x:30.5,z:26,axis:'z'},{x:38,z:18,axis:'x'},{x:30.5,z:10,axis:'z'},...EXPANSION_DOORS,...HOSPITAL_DOORS,...FREIGHT_DOORS,...SIGNAL_DOORS,...PACK_DOORS];
export function baseMap(){const map=Array.from({length:H},()=>Array(W).fill(1));const carve=(x,z,w,h)=>{for(let j=z;j<z+h;j++)for(let i=x;i<x+w;i++)map[j][i]=0;};
 rooms.filter(r=>!r.floorMask).forEach(r=>carve(r.x,r.z,r.w,r.h));carve(6,15,3,7);carve(13,9,6,3);carve(22,15,3,7);carve(28,25,6,3);carve(37,15,3,7);carve(28,9,6,3);
 carveExpansion(carve);carveHospital(carve);carveFreight(carve);carveSignal(carve);carvePack(carve);return map;}
export function cavernsFor(op,map=baseMap()){return {map,out:carveCaverns({map,width:W,height:H,config:hiveConfig(op),doors,allRooms:rooms,blocked:EXPLORATION_SHORTCUTS.filter(s=>s.operation===op).map(s=>s.gate),guarded:NEST_CONDUIT_GATES})};}
export async function checkAll(){
 const results=[];
 for(const op of HIVE_STAGES){
  const before=baseMap(),{map,out}=cavernsFor(op),again=cavernsFor(op).out,config=hiveConfig(op);
  const links=new Set(config.links.map(l=>l[2]).filter(Number.isInteger)),shut=new Set();
  for(const d of [...doors.filter((d,i)=>!links.has(i)),...EXPLORATION_SHORTCUTS.filter(s=>s.operation===op).map(s=>s.gate)])for(let i=Math.floor(d.x-2);i<=Math.ceil(d.x+2);i++)for(let j=Math.floor(d.z-2);j<=Math.ceil(d.z+2);j++)if(d.axis==='x'?(Math.abs(i-d.x)<=1.5&&Math.abs(j-d.z)<=.5):(Math.abs(j-d.z)<=1.5&&Math.abs(i-d.x)<=.5))shut.add(j*W+i);
  const flood=g=>{const s=config.rooms.find(r=>r.start==='clean');const seen=new Set([(s.z+1)*W+s.x+1]);const q=[[s.x+1,s.z+1]];while(q.length){const [x,z]=q.pop();for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz,k=nz*W+nx;if(g[nz]?.[nx]!==0||shut.has(k)||seen.has(k))continue;seen.add(k);q.push([nx,nz]);}}return seen;};
  const a=flood(before),b=flood(map);let walled=0,roomCut=0;
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){if(before[z][x]===0&&map[z][x]!==0)walled++;if(before[z][x]===1&&map[z][x]===0&&rooms.some(r=>rectGap(r,x,z)===0))roomCut++;}
  results.push({op,carved:out.floor.size,leaks:[...b].filter(k=>!a.has(k)&&!out.floor.has(k)).length,walled,roomCut,deterministic:[...out.floor].join()===[...again.floor].join()});
 }
 return results;
}

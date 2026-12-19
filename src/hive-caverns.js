/**
 * Linked caverns: the hive has eaten through the facility. Before the world is drawn, a
 * Hive Spread operation's rooms get ragged cave edges, its corridors become wide winding
 * tunnels, and a short new tunnel joins rooms that sit close but had no door, so the floor
 * loops. Pure grid work (no DOM, no three.js), seeded per operation so every run looks the same.
 *
 * Safety rules, so nothing that worked before breaks:
 * - Only wall tiles are carved; no floor tile ever becomes wall.
 * - Nothing is carved inside any room outline, so props, nests and devices stay where they were.
 * - Nothing is carved within 3 tiles of floor this operation cannot reach (other operations,
 *   locked doors, secret shortcuts), so no new route leaks out of the level.
 * - Two different rooms always keep at least 2 wall tiles between their cave edges.
 */

const hash=(x,z,seed)=>{let h=(x*374761393+z*668265263+seed*2147483647)|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296;};
/** Smooth value noise, about one bump every `scale` tiles. */
function noise(x,z,seed,scale=3){
 const fx=x/scale,fz=z/scale,ix=Math.floor(fx),iz=Math.floor(fz),tx=fx-ix,tz=fz-iz,sx=tx*tx*(3-2*tx),sz=tz*tz*(3-2*tz);
 const a=hash(ix,iz,seed),b=hash(ix+1,iz,seed),c=hash(ix,iz+1,seed),d=hash(ix+1,iz+1,seed);
 return a+(b-a)*sx+(c-a)*sz+(a-b-c+d)*sx*sz;
}
/** Chebyshev tiles from a tile to a room outline (0 inside). */
export function rectGap(r,x,z){return Math.max(r.x-x,x-(r.x+r.w-1),r.z-z,z-(r.z+r.h-1),0);}
const seedOf=text=>[...String(text)].reduce((n,c)=>(n*31+c.charCodeAt(0))|0,7);

/** Door-like barriers as tile sets: [x,z] tiles a closed slab of half-length 1.5 covers. */
function barrierTiles(b){
 const out=[];const along=b.axis==='x';
 for(let i=Math.floor(b.x-1.5);i<=Math.ceil(b.x+1.5);i++)for(let j=Math.floor(b.z-1.5);j<=Math.ceil(b.z+1.5);j++){
  if(along?(Math.abs(i-b.x)<=1.5&&Math.abs(j-b.z)<=.5):(Math.abs(j-b.z)<=1.5&&Math.abs(i-b.x)<=.5))out.push([i,j]);
 }
 return out;
}

/**
 * Carve the caverns into `map` (rows of 0 floor / 1 wall) in place.
 * @param config  the operation's Hive Spread config (rooms, links)
 * @param doors   every world door ({x,z,axis}); doors not on the hive graph count as walls
 * @param allRooms every room outline in the world (so other levels' rooms are never cut)
 * @param blocked extra closed barriers ({x,z,axis}): secret shortcut gates
 * @param guarded barriers that must not be walked around ({x,z,axis}): timed shutters
 * @returns {{floor:Set<number>, owner:(x:number,z:number)=>string|null, loops:string[][]}}
 */
export function carveCaverns({map,width,height,config,doors=[],allRooms=[],blocked=[],guarded=[]}){
 const empty={floor:new Set(),owner:()=>null,loops:[]};
 if(!config?.rooms?.length||!map?.length)return empty;
 const seed=seedOf(config.operation),W=width,H=height,key=(x,z)=>z*W+x;
 const isFloor=(x,z)=>x>=0&&z>=0&&x<W&&z<H&&map[z][x]===0;
 const rooms=config.rooms,linkDoors=new Set(config.links.map(l=>l[2]).filter(Number.isInteger));
 // 1. The floor this operation can reach: flood from its rooms, stopping at closed barriers.
 const wallish=new Set();
 doors.forEach((d,i)=>{if(!linkDoors.has(i))for(const [x,z] of barrierTiles(d))wallish.add(key(x,z));});
 for(const b of blocked)for(const [x,z] of barrierTiles(b))wallish.add(key(x,z));
 const reach=new Uint8Array(W*H),queue=[];
 for(const r of rooms)for(let z=r.z;z<r.z+r.h;z++)for(let x=r.x;x<r.x+r.w;x++)if(isFloor(x,z)&&!wallish.has(key(x,z))&&!reach[key(x,z)]){reach[key(x,z)]=1;queue.push(x,z);}
 while(queue.length){const z=queue.pop(),x=queue.pop();for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz;if(!isFloor(nx,nz))continue;const k=key(nx,nz);if(reach[k]||wallish.has(k))continue;reach[k]=1;queue.push(nx,nz);}}
 // 2. Keep well away from anything this level cannot reach, and from guarded shutters.
 const forbid=new Uint8Array(W*H);const keepOut=(x,z,radius)=>{for(let j=z-radius;j<=z+radius;j++)for(let i=x-radius;i<=x+radius;i++)if(i>=0&&j>=0&&i<W&&j<H)forbid[key(i,j)]=1;};
 for(let z=0;z<H;z++)for(let x=0;x<W;x++)if((map[z][x]===0&&!reach[key(x,z)])||wallish.has(key(x,z)))keepOut(x,z,3);
 for(const g of guarded)for(const [x,z] of barrierTiles(g))keepOut(x,z,3);
 const inAnyRoom=(x,z)=>allRooms.some(r=>rectGap(r,x,z)===0)||rooms.some(r=>rectGap(r,x,z)===0);
 const carvable=(x,z)=>x>=2&&z>=2&&x<W-2&&z<H-2&&map[z][x]===1&&!forbid[key(x,z)]&&!inAnyRoom(x,z);
 const carved=new Set(),ownerOf=new Map();
 const dig=(x,z,owner=null)=>{if(!carvable(x,z))return false;map[z][x]=0;const k=key(x,z);carved.add(k);if(owner)ownerOf.set(k,owner);return true;};
 // Two rooms keep at least 2 wall tiles apart: a tile may join room A only if every other room is 3+ away.
 const clearOfOthers=(x,z,self,min=3)=>{
  if(!rooms.every(r=>r===self||rectGap(r,x,z)>=min))return false;
  for(let j=z-2;j<=z+2;j++)for(let i=x-2;i<=x+2;i++){const o=ownerOf.get(key(i,j));if(o&&o!==self.id)return false;}
  return true;
 };

 // 3. Ragged cave edges: bulge every room outward up to 3 tiles (hallway hubs 2), shaped by noise.
 const odds=[0,.62,.45,.26];
 for(const r of rooms){
  const depth=r.hub?2:3;
  for(let d=1;d<=depth;d++)for(let z=r.z-d;z<r.z+r.h+d;z++)for(let x=r.x-d;x<r.x+r.w+d;x++){
   if(rectGap(r,x,z)!==d||!clearOfOthers(x,z,r))continue;
   // Grow only from floor already touching this room's cave, so bulges stay attached.
   const touching=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dz])=>{const nx=x+dx,nz=z+dz;return rectGap(r,nx,nz)<d&&isFloor(nx,nz);});
   if(!touching)continue;
   if(noise(x,z,seed)<odds[d])dig(x,z,r.id);
  }
 }
 // 4. Wide tunnels: every corridor tile this level reaches gets widened to 5–7 tiles.
 const corridor=[];
 for(let z=0;z<H;z++)for(let x=0;x<W;x++)if(reach[key(x,z)]&&!carved.has(key(x,z))&&!rooms.some(r=>!r.hub&&rectGap(r,x,z)===0))corridor.push([x,z]);
 for(const [cx,cz] of corridor){
  const near=rooms.filter(r=>rectGap(r,cx,cz)<=2);
  for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){
   const ring=Math.max(Math.abs(dx),Math.abs(dz));if(!ring)continue;
   const x=cx+dx,z=cz+dz;
   if(ring===2&&noise(x,z,seed+11,2.5)>.62)continue;
   if(ring===3&&noise(x,z,seed+23,3)>.3)continue;
   // Never widen toward a room the corridor does not lead into.
   if(!rooms.every(r=>near.includes(r)||rectGap(r,x,z)>=3))continue;
   dig(x,z);
  }
 }
 // 5. Loops: up to two short new tunnels between close rooms with no door between them.
 const linked=new Set(config.links.map(([a,b])=>[a,b].sort().join('|')));
 const pairs=[];
 for(let i=0;i<rooms.length;i++)for(let j=i+1;j<rooms.length;j++){
  const a=rooms[i],b=rooms[j];if(a.hub||b.hub||linked.has([a.id,b.id].sort().join('|')))continue;
  const ox0=Math.max(a.x,b.x),ox1=Math.min(a.x+a.w,b.x+b.w),oz0=Math.max(a.z,b.z),oz1=Math.min(a.z+a.h,b.z+b.h);
  let plan=null;
  if(ox1-ox0>=6){const [top,bottom]=a.z<b.z?[a,b]:[b,a];const gap=bottom.z-(top.z+top.h);if(gap>=2&&gap<=12)plan={axis:'z',from:top.z+top.h,to:bottom.z-1,mid:Math.floor((ox0+ox1)/2),gap};}
  else if(oz1-oz0>=6){const [left,right]=a.x<b.x?[a,b]:[b,a];const gap=right.x-(left.x+left.w);if(gap>=2&&gap<=12)plan={axis:'x',from:left.x+left.w,to:right.x-1,mid:Math.floor((oz0+oz1)/2),gap};}
  if(plan)pairs.push({a,b,plan});
 }
 pairs.sort((p,q)=>p.plan.gap-q.plan.gap);
 const loops=[];
 for(const {a,b,plan} of pairs){
  if(loops.length>=2)break;
  const tiles=[];
  for(let s=plan.from;s<=plan.to;s++){
   const wobble=Math.round((noise(s,plan.mid,seed+41,4)-.5)*3),half=2;
   for(let o=-half;o<=half;o++){const along=plan.mid+wobble+o;tiles.push(plan.axis==='z'?[along,s]:[s,along]);}
  }
  const ok=tiles.every(([x,z])=>isFloor(x,z)||(x>=2&&z>=2&&x<W-2&&z<H-2&&!forbid[key(x,z)]&&!inAnyRoom(x,z)&&rooms.every(r=>r===a||r===b||rectGap(r,x,z)>=3)));
  if(!ok)continue;
  for(const [x,z] of tiles)dig(x,z);
  loops.push([a.id,b.id]);
 }
 // 6. Smooth: fill one-tile wall pimples and drop lone carved specks so the caves read as blobs.
 for(const k of [...carved]){const x=k%W,z=Math.floor(k/W);let n=0;for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)if((dx||dz)&&isFloor(x+dx,z+dz))n++;if(n<=1){map[z][x]=1;carved.delete(k);ownerOf.delete(k);}}
 for(let pass=0;pass<2;pass++)for(let z=2;z<H-2;z++)for(let x=2;x<W-2;x++){
  if(map[z][x]!==1||!carvable(x,z))continue;
  const orth=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dz])=>isFloor(x+dx,z+dz)).length;
  if(orth>=3&&[[1,0],[-1,0],[0,1],[0,-1]].every(([dx,dz])=>!isFloor(x+dx,z+dz)||reach[key(x+dx,z+dz)]||carved.has(key(x+dx,z+dz)))){
   const near=rooms.filter(r=>rectGap(r,x,z)<=3);if(near.length>1)continue;
   dig(x,z,near[0]?.id??null);
  }
 }
 return {floor:carved,owner:(x,z)=>ownerOf.get(key(Math.round(x),Math.round(z)))??null,loops};
}

/**
 * Rock outcrops: break each room's rectangle with rock tongues growing off its walls and a
 * free-standing rock cluster to fight around. Runs after every prop is placed, so it can stay
 * clear of them. Only room floor becomes rock, only where `keep` says nothing stands, and a
 * blob is dropped if it would cut any floor off from the rest of the level.
 * @param keep  (x,z)=>true when something (a prop, device, nest, spawn, exit) needs that tile clear
 * @param start [x,z] the player's start: every floor tile reachable from it must stay reachable
 * @returns {Set<number>} tiles turned to rock (z*width+x)
 */
export function placeOutcrops({map,width,height,config,keep=()=>false,start}){
 const rock=new Set();
 if(!config?.rooms?.length||!start)return rock;
 const W=width,H=height,key=(x,z)=>z*W+x,seed=seedOf(config.operation)+97;
 const isFloor=(x,z)=>x>=0&&z>=0&&x<W&&z<H&&map[z][x]===0;
 const flood=()=>{const sx=Math.round(start[0]),sz=Math.round(start[1]);const seen=new Uint8Array(W*H);if(!isFloor(sx,sz))return {seen,count:0};seen[key(sx,sz)]=1;const q=[sx,sz];let count=1;
  while(q.length){const z=q.pop(),x=q.pop();for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz;if(!isFloor(nx,nz))continue;const k=key(nx,nz);if(seen[k])continue;seen[k]=1;count++;q.push(nx,nz);}}return {seen,count};};
 let base=flood();
 const inRoom=(r,x,z)=>x>=r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.h;
 const ownerAt=(x,z)=>rooms.find(r=>inRoom(r,x,z))?.id??null;
 const rooms=config.rooms;
 // Tiles of a blob must sit on this room's reachable floor, away from mouths into other areas.
 const okTile=(r,x,z)=>{
  if(!inRoom(r,x,z)||!isFloor(x,z)||!base.seen[key(x,z)]||keep(x,z))return false;
  for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){const nx=x+dx,nz=z+dz;if(isFloor(nx,nz)&&!inRoom(r,nx,nz)&&Math.max(Math.abs(dx),Math.abs(dz))<=2){
   // Floor outside the room within 2 tiles: fine if it is the room's own cave edge, not a tunnel mouth.
   const o=ownerAt(nx,nz);if(o!==null||!isWallBand(r,nx,nz))return false;}}
  return true;
 };
 // A tile just outside the room that is only part of its ragged edge (wall on its far side).
 const isWallBand=(r,x,z)=>{const gap=Math.max(r.x-x,x-(r.x+r.w-1),r.z-z,z-(r.z+r.h-1));if(gap>3)return false;
  const dx=x<r.x?-1:x>=r.x+r.w?1:0,dz=z<r.z?-1:z>=r.z+r.h?1:0;let cx=x,cz=z;for(let s=0;s<4;s++){cx+=dx;cz+=dz;if(!isFloor(cx,cz))return true;}return false;};
 const tryBlob=(r,tiles)=>{
  const uniq=[...new Set(tiles.map(([x,z])=>key(x,z)))];if(uniq.length<2||!uniq.every(k=>okTile(r,k%W,Math.floor(k/W))))return false;
  for(const k of uniq)map[Math.floor(k/W)][k%W]=1;
  const after=flood();
  if(after.count!==base.count-uniq.length){for(const k of uniq)map[Math.floor(k/W)][k%W]=0;return false;}
  base=after;for(const k of uniq)rock.add(k);return true;
 };
 rooms.forEach((r,ri)=>{
  if(r.hub||r.w*r.h<60)return;
  const s=seed+ri*131;
  // Rock tongues off the walls: 2–3 per room, 1–2 tiles deep.
  const edge=[];for(let x=r.x;x<r.x+r.w;x++){edge.push([x,r.z,0,1]);edge.push([x,r.z+r.h-1,0,-1]);}for(let z=r.z+1;z<r.z+r.h-1;z++){edge.push([r.x,z,1,0]);edge.push([r.x+r.w-1,z,-1,0]);}
  edge.sort((a,b)=>hash(a[0],a[1],s)-hash(b[0],b[1],s));
  let tongues=0;const want=r.w*r.h>=160?3:2;
  for(const [x,z,nx,nz] of edge){if(tongues>=want)break;
   const len=2+Math.floor(hash(x,z,s+1)*3),deep=1+(hash(z,x,s+2)>.5?1:0),tiles=[];
   for(let i=0;i<len;i++)for(let d=0;d<(i===0||i===len-1?1:deep);d++){const tx=x+(nx===0?i:0)+nx*d,tz=z+(nz===0?i:0)+nz*d;tiles.push([tx,tz]);}
   if(tryBlob(r,tiles))tongues++;
  }
  // One free-standing rock cluster in a big room, for cover in the fight.
  if(Math.min(r.w,r.h)>=10){
   for(let t=0;t<14;t++){const cx=r.x+3+Math.floor(hash(t,ri,s+3)*(r.w-6)),cz=r.z+3+Math.floor(hash(ri,t,s+4)*(r.h-6));
    const tiles=[[cx,cz],[cx+1,cz],[cx,cz+1]];if(hash(cx,cz,s+5)>.4)tiles.push([cx+1,cz+1]);if(hash(cz,cx,s+6)>.6)tiles.push([cx-1,cz]);
    if(tiles.every(([x,z])=>[[0,0],[2,0],[-2,0],[0,2],[0,-2]].every(([a,b])=>isFloor(x+a,z+b)||rock.has(key(x+a,z+b))||tiles.some(([p,q])=>p===x+a&&q===z+b)))&&tryBlob(r,tiles))break;}
  }
 });
 return rock;
}

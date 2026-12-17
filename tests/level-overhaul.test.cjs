const {test}=require('node:test'),assert=require('node:assert/strict');
const root=require('node:path').resolve(__dirname,'..')+'/';
const pack=require('../src/level-pack.js'),{ROOM_FURNISHINGS,furnishingCover}=require('../src/room-furnishings.js');
const {CAMPAIGN_OPERATIONS,normalizeCampaignOperation,deployCampaignOperation,campaignOperationExit,isCampaignOperationUnlocked}=require('../src/campaign-operations.js');
const {WORLD_WIDTH,WORLD_HEIGHT,WORLD_DOOR_COUNT,SIGNAL_WIDTH,SIGNAL_DOOR_COUNT,upgradeWorldSnapshot}=require('../src/world-layout.js');
const {createProgression}=require('../src/progression.js'),{createPressurePuzzle}=require('../src/pressure-puzzle.js');
const {REQUIRED_POWER}=require('../src/power.js'),{campaignThreat}=require('../src/campaign-threat.js');
const {createBootCampLogic,MARK_REACH,shouldRunBootCamp,markBootCampDone,bootCampDone,createLevelPuzzle,syncLevelPuzzle}=require('../src/boot-camp.js');

function storage(){const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};}
/** The real carved world (main.js map slice) with every old and new cover rectangle. */
async function world(){
 const fs=require('node:fs'),vm=require('node:vm'),THREE=await import(root+'vendor/three.module.js');
 const {EXPANSION_ROOMS,carveExpansion,addExpansionProps}=await import(root+'src/facility-expansion.js'),{buildArt}=await import(root+'src/environment.js'),{HOSPITAL_ROOMS,carveHospital,addHospitalProps}=await import(root+'src/hospital-layout.js');
 const signal=require('../src/signal-layout.js'),freight=require('../src/freight-layout.js');
 const old=global.document;global.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})};
 const source=fs.readFileSync(root+'src/main.js','utf8'),context={...pack,W:WORLD_WIDTH,H:WORLD_HEIGHT,EXPANSION_ROOMS,carveExpansion,HOSPITAL_ROOMS,carveHospital,...freight,...signal};vm.createContext(context);
 vm.runInContext(source.slice(source.indexOf('const map=Array.'),source.indexOf('const puzzle=createPressurePuzzle()'))+';globalThis.floor=map;globalThis.rooms=roomDefs',context);
 const scene=new THREE.Scene(),cover=[{x:8,z:26,w:3,h:1.5},{x:6,z:8,w:2,h:3},{x:23,z:9,w:3,h:2},{x:22,z:26,w:2,h:3},{x:39,z:8,w:2,h:3},{x:39,z:26,w:3,h:2}],box=()=>({material:{emissive:{set(){}},color:{set(){}}},rotation:{},position:{},scale:{}});
 try{buildArt(scene,box,cover,context.rooms.slice(0,6));addExpansionProps(scene,box,cover);addHospitalProps(scene,box,cover);freight.addFreightProps(scene,box,cover);signal.addSignalProps(scene,box,cover);}finally{global.document=old;}
 const baseCover=[...cover];cover.push(...furnishingCover(),...pack.packCover());
 return {map:context.floor,rooms:context.rooms,cover,baseCover};
}
const blockedBy=(map,cover,r=.32)=>(x,z)=>{for(const dx of [-r,r])for(const dz of [-r,r])if(map[Math.round(z+dz)]?.[Math.round(x+dx)]!==0)return true;return cover.some(c=>Math.abs(x-c.x)<c.w/2+r&&Math.abs(z-c.z)<c.h/2+r);};
/** Flood fill on a half-tile grid with every door open; returns a reach(x,z,within) test. */
function flood(map,cover,start){const step=.5,w=WORLD_WIDTH*2,h=WORLD_HEIGHT*2,blocked=blockedBy(map,cover),seen=new Uint8Array(w*h),q=[[Math.round(start[0]/step),Math.round(start[1]/step)]];seen[q[0][1]*w+q[0][0]]=1;
 for(let i=0;i<q.length;i++){const [x,z]=q[i];for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz;if(nx<1||nz<1||nx>=w-1||nz>=h-1||seen[nz*w+nx]||blocked(nx*step,nz*step)||blocked((x+nx)*step/2,(z+nz)*step/2))continue;seen[nz*w+nx]=1;q.push([nx,nz]);}}
 return (x,z,within=1.2)=>{for(let gz=Math.floor((z-within)/step);gz<=Math.ceil((z+within)/step);gz++)for(let gx=Math.floor((x-within)/step);gx<=Math.ceil((x+within)/step);gx++)if(gx>=0&&gz>=0&&seen[gz*w+gx]&&Math.hypot(gx*step-x,gz*step-z)<=within)return true;return false;};}

test('op list holds eleven campaign operations plus a separate Boot Camp',()=>{
 assert.equal(CAMPAIGN_OPERATIONS.length,11);assert.deepEqual(CAMPAIGN_OPERATIONS.slice(8).map(o=>o.id),['canteen','dormitory','office']);
 assert.ok(!CAMPAIGN_OPERATIONS.some(o=>o.id==='bootcamp'));assert.equal(normalizeCampaignOperation('bootcamp'),'bootcamp');
 assert.equal(isCampaignOperationUnlocked('bootcamp',[]),true);assert.equal(isCampaignOperationUnlocked('canteen',CAMPAIGN_OPERATIONS.slice(0,7).map(o=>o.id)),false);assert.equal(isCampaignOperationUnlocked('canteen',CAMPAIGN_OPERATIONS.slice(0,8).map(o=>o.id)),true);
 assert.deepEqual([REQUIRED_POWER.canteen,REQUIRED_POWER.dormitory,REQUIRED_POWER.office],[63,70,77]);
 for(const level of pack.PACK_LEVELS.filter(l=>!l.training)){assert.ok(level.zones.some(z=>z.boss),level.id+' has a Matriarch');assert.ok(level.zones.every(z=>z.total<=80),level.id+' keeps rooms within the live caps');{const last=level.zones.find(z=>z.boss);assert.ok(level.zones.every(z=>z.total<=last.total),level.id+' ends on its biggest fight');}assert.ok(level.zones.every(z=>campaignThreat(z.id).stage>=9),level.id+' continues the threat curve');}
 assert.equal(campaignThreat('bootcamp-drill').speed<.6,true);
});

test('world grows east only: old snapshots upgrade from 251 wide without moving anything',()=>{
 assert.equal(WORLD_WIDTH,517);assert.equal(WORLD_DOOR_COUNT,pack.PACK_FIRST_DOOR+pack.PACK_DOORS.length);assert.equal(SIGNAL_DOOR_COUNT,38);
 for(const room of pack.PACK_ROOMS)assert.ok(room.x>=253&&room.x+room.w<=WORLD_WIDTH-1&&room.z>=1&&room.z+room.h<=WORLD_HEIGHT-1,room.name);
 const old={world:[SIGNAL_WIDTH,69],doors:Array.from({length:38},(_,i)=>({open:i===3,slide:i===3?1:0,unlocked:i===0})),explored:[251*10+240,251*60+5]};
 const up=upgradeWorldSnapshot(old);assert.deepEqual(up.world,[WORLD_WIDTH,69]);assert.equal(up.doors.length,WORLD_DOOR_COUNT);assert.equal(up.doors[3].open,true);assert.equal(up.doors[0].unlocked,true);
 assert.deepEqual(up.explored,[WORLD_WIDTH*10+240,WORLD_WIDTH*60+5]);assert.equal(old.doors.length,38,'source untouched');
});

test('every new door, device, crate lane, spawn corner and exit is reachable on the real carved grid',async()=>{
 const {map,cover}=await world();
 for(const level of pack.PACK_LEVELS){
  const reach=flood(map,cover,level.spawn);
  assert.equal(map[level.spawn[1]][level.spawn[0]],0,level.id+' spawn on floor');assert.equal(blockedBy(map,cover)(...level.spawn),false,level.id+' spawn clear');
  for(const d of level.doors)assert.ok(reach(d.x,d.z,1.6),level.id+' door '+d.key);
  for(const r of level.routes)assert.ok(reach(r.x,r.z,1.2),level.id+' device '+r.task);
  for(const z of level.zones)for(const [x,zz] of z.corners)assert.ok(reach(x,zz,1.5),level.id+' spawn corner '+z.id+' '+x+','+zz);
  for(const z of level.zones){const cx=z.corners.reduce((s,c)=>s+c[0],0)/z.corners.length,cz=z.corners.reduce((s,c)=>s+c[1],0)/z.corners.length;assert.ok(reach(cx,cz,2.4),level.id+' objective centre '+z.id);}
  assert.ok(reach(level.exit.x,level.exit.z,.8),level.id+' exit');
  for(const s of level.supplies)assert.ok(reach(s.at[0],s.at[1],1.2),level.id+' supply '+(s.id??s.kind));
  if(level.puzzle){const [cx,cz]=level.puzzle.crate,[px,pz]=level.puzzle.plate,ux=Math.sign(px-cx),uz=Math.sign(pz-cz);assert.ok(ux===0||uz===0,'straight push');assert.ok(reach(cx-ux*.86,cz-uz*.86,.3),level.id+' push position');const lane=blockedBy(map,cover,.53);for(let t=0;t<=1;t+=.05)assert.equal(lane(cx+(px-cx)*t,cz+(pz-cz)*t),false,level.id+' crate lane');}
  for(const [x,z] of level.marks)assert.ok(reach(x,z,.6),'mark');for(const [x,z] of level.targets)assert.ok(reach(x,z,4),'target visible from floor');
 }
});

test('furnished old rooms keep every device, clue, spawn corner, cache and corridor mouth open',async()=>{
 const {map,cover,rooms}=await world(),blocked=blockedBy(map,cover);
 const reach=flood(map,cover,[7,29]),p=createProgression({doors:Array.from({length:WORLD_DOOR_COUNT},()=>({})),enemies:[],spawnEnemy:()=>null});
 const points=[...p.state.devices.filter(d=>d.x<253).map(d=>[d.x,d.z,d.id]),...p.state.clues.map(c=>[c.x,c.z,c.id]),...require('../src/mission-salvage.js').SALVAGE_CACHES.filter(c=>c.x<253).map(c=>[c.x,c.z,c.id]),...require('../src/mission-supplies.js').ENCOUNTER_SUPPLIES.filter(c=>c.x<253).map(c=>[c.x,c.z,c.id]),...CAMPAIGN_OPERATIONS.slice(0,8).map(o=>{const e=campaignOperationExit(o.id);return [e.x,e.z,o.id+' exit'];})];
 for(const [x,z,id] of points)assert.ok(reach(x,z,1.7),id+' reachable');
 // Furniture never sits on a device, and never inside a 1.2-tile band at a room's corridor mouth.
 for(const f of ROOM_FURNISHINGS){for(const [x,z,id] of points)assert.ok(Math.abs(x-f.x)>f.w/2+.45||Math.abs(z-f.z)>f.h/2+.45,f.room+' '+f.t+' clear of '+id);
  const room=rooms.find(r=>r.name===f.room);assert.ok(room,f.room);
  for(let x=room.x;x<room.x+room.w;x++)for(let z=room.z;z<room.z+room.h;z++){const edge=x===room.x||z===room.z||x===room.x+room.w-1||z===room.z+room.h-1;if(!edge)continue;const out=[[x-1,z],[x+1,z],[x,z-1],[x,z+1]].some(([ox,oz])=>(ox<room.x||oz<room.z||ox>=room.x+room.w||oz>=room.z+room.h)&&map[oz]?.[ox]===0);if(!out)continue;assert.ok(Math.abs(x-f.x)>f.w/2+1.2||Math.abs(z-f.z)>f.h/2+1.2,f.room+' '+f.t+' blocks the mouth at '+x+','+z);}}
 const src=require('node:fs').readFileSync(root+'src/progression.js','utf8');
 for(const m of src.matchAll(/id:'([a-z-]+)',label:'[^']+',total[^\n]*?corners:(\[\[[^\]]*\](?:,\[[^\]]*\])*\])/g)){const corners=JSON.parse(m[2]);if(corners[0][0]>=253)continue;for(const [x,z] of corners)assert.ok(reach(x,z,1.6),m[1]+' corner '+x+','+z);}
 assert.equal(ROOM_FURNISHINGS.some(f=>f.room==='INSERTION'),false,'the crate puzzle room is untouched');
 assert.ok(!blocked(7,29),'Breach spawn clear');
});

test('direct deployment into each new operation scopes its own hordes and door gates',()=>{
 for(const level of pack.PACK_LEVELS){const doors=Array.from({length:WORLD_DOOR_COUNT},()=>({open:false})),enemies=[],player={},progression=createProgression({doors,enemies,spawnEnemy:(x,z,variant)=>{const e={id:'e'+enemies.length,x,z,variant,hp:2};enemies.push(e);return e;}});
  assert.equal(deployCampaignOperation(level.id,{player,puzzle:createPressurePuzzle(),progression,doors}),true);assert.deepEqual([player.x,player.z],level.spawn);
  for(const other of pack.PACK_LEVELS.filter(l=>l!==level))for(const d of other.doors)assert.equal(doors[pack.packDoorIndex(other.id,d.key)].progressLocked,true,'other wing sealed');
  for(const lock of level.locks)assert.equal(doors[pack.packDoorIndex(level.id,lock.door)].progressLocked,!pack.packConditionMet(lock.open,{zones:progression.state.zones,tasks:progression.state.operationTasks}),level.id+' '+lock.door);
  const saved=progression.serializeState(),copy=createProgression({doors,enemies,spawnEnemy:()=>null});assert.equal(copy.restoreState(saved,new Map()),true,'checkpoint roundtrip');assert.equal(copy.state.operationId,level.id);
 }
});

test('Boot Camp banner names the current step with a count and the floor guide points at the next place',()=>{
 const level=pack.packLevel('bootcamp'),logic=createBootCampLogic(level),player={x:level.spawn[0],z:level.spawn[1]};
 assert.equal(logic.update({player}),'move');assert.equal(logic.objective('move'),'Step 1/8 · Walk to the yellow marks (0/3)');
 const first=logic.target('move',{player});assert.ok(Math.hypot(first[0]-player.x,first[1]-player.z)<4,'first mark sits right by the spawn');
 // Thumb-stick forgiveness: stopping ~1.1 tiles short still counts.
 assert.ok(MARK_REACH>=1.2);Object.assign(player,{x:first[0]+1.1,z:first[1]});logic.update({player});assert.equal(logic.objective('move'),'Step 1/8 · Walk to the yellow marks (1/3)');
 assert.notDeepEqual(logic.target('move',{player}),first,'guide moves on to an unvisited mark');
 for(const [x,z] of level.marks){Object.assign(player,{x,z});logic.update({player});}
 assert.equal(logic.objective(logic.current()),'Step 2/8 · Shoot the targets (0/3)');logic.hit(...level.targets[0]);assert.match(logic.objective('shoot'),/\(1\/3\)$/);
 assert.equal(logic.target('reload',{player}),null);assert.deepEqual(logic.target('exit',{player}),[level.exit.x,level.exit.z]);
 assert.equal(logic.target('fight',{player,drill:'active'}),null,'no door arrow once the swarm is live');assert.ok(logic.target('fight',{player,drill:'dormant'}));
});
test('Boot Camp card comes back if another system hid the shared training panel',async()=>{
 const {createBootCamp}=await import(root+'src/boot-camp.js');
 const el=()=>({children:[],className:'',textContent:'',append(...c){this.children.push(...c);},setAttribute(){},classList:{add(){},remove(){}}});
 const host={...el(),hidden:true,replaceChildren(){this.children=[];}},doc={createElement:()=>el(),createElementNS:()=>el()};
 const camp=createBootCamp({host,level:pack.packLevel('bootcamp'),doc});const player={x:0,z:0};
 camp.update({player});assert.equal(host.hidden,false);host.hidden=true;camp.update({player});assert.equal(host.hidden,false,'redrawn after an outside hide');
 assert.equal(camp.objective(),'Step 1/8 · Walk to the yellow marks (0/3)');
});
test('Boot Camp gates each card on real actions, never grants persistent items, and is offered once',()=>{
 const level=pack.packLevel('bootcamp'),logic=createBootCampLogic(level),player={x:level.spawn[0],z:level.spawn[1]};
 assert.equal(logic.update({player}),'move');for(const [x,z] of level.marks){Object.assign(player,{x,z});logic.update({player});}
 assert.equal(logic.current(),'shoot');assert.equal(logic.hit(0,0),-1);for(const [x,z] of level.targets)assert.notEqual(logic.hit(x,z),-1);assert.equal(logic.hit(...level.targets[0]),-1,'a downed target stays down');
 assert.equal(logic.update({player}),'reload');assert.equal(logic.update({player,reloading:true}),'crate');assert.equal(logic.update({player,puzzleSolved:true}),'supplies');
 Object.assign(player,{x:level.supplies[0].at[0],z:level.supplies[0].at[1]});assert.deepEqual(logic.collect(player),['ammo']);assert.deepEqual(logic.collect(player),[],'single pickup');Object.assign(player,{x:level.supplies[1].at[0],z:level.supplies[1].at[1]});logic.collect(player);
 assert.equal(logic.update({player,puzzleSolved:true}),'fight');assert.equal(logic.update({player,puzzleSolved:true,drill:'cleared'}),'ability');assert.equal(logic.update({player,puzzleSolved:true,drill:'cleared',abilityCooling:true}),'exit');
 const s=storage();assert.equal(shouldRunBootCamp({operation:'breach',completed:[],storage:s}),true);assert.equal(shouldRunBootCamp({operation:'breach',completed:['breach'],storage:s}),false);assert.equal(shouldRunBootCamp({operation:'breach',daily:'2026-12-16',completed:[],storage:s}),false);
 markBootCampDone(s);assert.equal(bootCampDone(s),true);assert.equal(shouldRunBootCamp({operation:'breach',completed:[],storage:s}),false);
 const training=JSON.parse(s.getItem('nulldelve.training.v2.desktop'));for(const id of ['move','aim','fire','reload','push','puzzle'])assert.ok(training.done.includes(id),'Breach pop-up '+id+' does not repeat');
 const drill=pack.PACK_ZONES.find(z=>z.id==='bootcamp-drill');assert.equal(drill.total,6);
 const doors=Array.from({length:WORLD_DOOR_COUNT},()=>({})),enemies=[],progression=createProgression({doors,enemies,spawnEnemy:(x,z,variant)=>{const e={id:'e'+enemies.length,x,z,variant,hp:2};enemies.push(e);return e;}});deployCampaignOperation('bootcamp',{player,puzzle:createPressurePuzzle(),progression,doors});
 progression.state.operationTasks.bootSupplies=true;Object.assign(player,{x:(drill.bounds[0]+drill.bounds[1])/2,z:(drill.bounds[2]+drill.bounds[3])/2});progression.update(player,.1);
 const zone=progression.state.zones.find(z=>z.id==='bootcamp-drill');assert.equal(zone.status,'active');assert.ok([...zone.queue,...zone.wave.map(e=>e.variant)].every(v=>v==='normal'),'six plain slow roaches');
 const main=require('node:fs').readFileSync(root+'src/main.js','utf8');assert.match(main,/runConfig\.operation==='bootcamp'\?Promise\.resolve\(null\)/,'drill kills pay nothing');assert.match(main,/runConfig\.operation==='bootcamp'\)\{checkpointPending=null;return;\}/,'no checkpoint overwrite');assert.match(main,/Replay training/);
});

test('level crate puzzles seat from a finished task and reset otherwise',()=>{
 const def=pack.packLevel('canteen').puzzle,p=createLevelPuzzle(def);assert.equal(p.solved,false);syncLevelPuzzle(p,{[def.task]:true});assert.equal(p.solved,true);assert.deepEqual([p.crates[0].x,p.crates[0].z],def.plate);syncLevelPuzzle(p,{});assert.equal(p.solved,false);assert.deepEqual([p.crates[0].x,p.crates[0].z],def.crate);
 assert.equal(createLevelPuzzle(null).crates.length,0);
});

test('the new levels finish with real collision, crate pushing and door gates on every difficulty and remix',async()=>{
 const traverse=await require('./helpers/mission-traversal.cjs').createMissionTraversal();
 for(const id of ['bootcamp','canteen','dormitory','office'])for(const difficulty of ['easy','normal','hard'])for(const remix of [false,true]){const r=traverse(difficulty,id,remix);assert.ok(r.travel>90,id+' spans its hallway and rooms');assert.ok(r.kills>0,id);}
});

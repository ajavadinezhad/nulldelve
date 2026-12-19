const {test}=require('node:test'),assert=require('node:assert/strict');
const hive=require('../src/hive-spread.js');
const {createProgression}=require('../src/progression.js');
const {deployCampaignOperation,campaignOperationObjectivesComplete,campaignOperationGuidance}=require('../src/campaign-operations.js');
const {WORLD_DOOR_COUNT}=require('../src/world-layout.js');
const {createPressurePuzzle}=require('../src/pressure-puzzle.js');
const {validateSnapshot}=require('../src/snapshot-validation.js');

const doorsFor=()=>Array.from({length:WORLD_DOOR_COUNT},()=>({x:0,z:0,open:false,axis:'x'}));
function deployed(op='breach',{hiveSpread=true,daily=null}={}){
 const doors=doorsFor(),enemies=[],events=[];
 const progression=createProgression({doors,enemies,spawnEnemy:(x,z,variant)=>{const e={id:'e'+(enemies.length+1),x,z,hp:2,variant};enemies.push(e);return e;},actionRooms:true,hiveSpread,seed:7,onHive:e=>events.push(e)});
 if(daily)progression.state.daily=daily;
 const player={x:0,z:0};deployCampaignOperation(op,{player,puzzle:createPressurePuzzle(),progression,doors});progression.refreshLocks();
 return {progression,doors,enemies,events,player};
}

test('hive spread is campaign only and every campaign operation but Boot Camp opts in',()=>{
 assert.equal(hive.hiveSpreadEnabled({mission:'campaign',operation:'breach'}),true);
 assert.equal(hive.hiveSpreadEnabled({mission:'campaign',daily:'2026-12-18',operation:'breach'}),false);
 assert.equal(hive.hiveSpreadEnabled({mission:'siege',operation:'breach'}),false);
 assert.equal(hive.hiveSpreadEnabled({mission:'campaign',operation:'bootcamp'}),false);
 for(const op of hive.HIVE_STAGES)assert.ok(hive.hiveConfig(op),op);
});

test('every hive is one connected floor with a clean start, nests and a Heart room',()=>{
 for(const op of hive.HIVE_STAGES){
  const config=hive.hiveConfig(op),ids=config.rooms.map(r=>r.id),state=hive.createHiveState(op,{seed:3});
  assert.ok(ids.includes(config.heart.room),op+' heart room');
  assert.ok(Object.values(state.rooms).some(r=>r.status==='clean'),op+' clean start');
  assert.ok(hive.nestsLeft(state)>=3,op+' nests');
  for(const id of ids)assert.ok(hive.hiveRoute(config,ids[0],id),`${op}: ${id} reachable`);
  for(const [a,b,door] of config.links){assert.ok(ids.includes(a)&&ids.includes(b));assert.ok(door===null||Number.isInteger(door)&&door>=0&&door<WORLD_DOOR_COUNT);}
  for(const r of config.rooms.filter(r=>r.hub))assert.equal(state.rooms[r.id].status,'clean','corridors never hold goo');
 }
});

test('later operations are tougher but bounded',()=>{
 const first=hive.hiveConfig('command'),last=hive.hiveConfig('office');
 assert.ok(last.nestHp>first.nestHp&&last.heart.hp>first.heart.hp&&last.maxReinfections>=first.maxReinfections);
 assert.ok(last.spreadEvery[0]>=34&&last.maxReinfections<=4&&last.nestHp<=60);
});

test('room graph: neighbours, routes and corridor hubs',()=>{
 const breach=hive.hiveConfig('breach');
 assert.deepEqual(hive.hiveNeighbours(breach,'security').sort(),['archive','command','storage']);
 assert.deepEqual(hive.hiveRoute(breach,'insertion','extraction').length,4);
 assert.deepEqual(hive.hiveRoute(breach,'storage','storage'),[]);
 assert.equal(hive.hiveRoomAt(breach,7,29),'insertion');assert.equal(hive.hiveRoomAt(breach,15.5,10),null);
 const dorm=hive.hiveConfig('dormitory');
 assert.ok(hive.hiveNeighbours(dorm,'bunk-room-a').includes('rec-room'),'goo crosses the corridor hub');
 assert.ok(!hive.hiveNeighbours(dorm,'bunk-room-a').includes('bunk-corridor'));
});

test('the goo spreads on a timer into the clean room nearest you, never onto you, up to a cap',()=>{
 const config=hive.hiveConfig('breach'),s=hive.createHiveState('breach',{seed:7});
 // Clean the archive so two rooms can take goo.
 s.rooms.archive.nest.hp=1;assert.equal(hive.hitNest(s,config,'archive',5).burned,true);
 let events=[];for(let i=0;i<config.firstSpread*10+5;i++)events.push(...hive.tickHive(s,config,.1,{playerRoom:'insertion'}));
 assert.equal(events.length,1);assert.equal(events[0].to,'archive','not into the player room');assert.equal(s.rooms.archive.status,'infested');
 assert.ok(s.rooms.archive.nest.gen>0&&s.rooms.archive.nest.grow>0,'a small regrown nest');
 assert.equal(hive.nestRewardTag('breach','archive',s.rooms.archive.nest.gen),'hive-breach-archive-1');
 for(let i=0;i<20000;i++)events.push(...hive.tickHive(s,config,.1,{playerRoom:'security'}));
 assert.ok(s.reinfections<=config.maxReinfections);
});

test('freshly cleaned rooms get a grace period and spread waits for a valid room',()=>{
 const config=hive.hiveConfig('breach'),s=hive.createHiveState('breach',{seed:2});
 s.elapsed=30;s.rooms.archive.nest.hp=1;hive.hitNest(s,config,'archive',1);
 assert.deepEqual(hive.spreadCandidates(s,config,{playerRoom:'storage'}),[],'archive was just cleaned; insertion only touches clean rooms');
 s.spreadTimer=0;assert.deepEqual(hive.tickHive(s,config,.1,{playerRoom:'storage'}),[]);assert.equal(s.spreadTimer,config.retry);
 s.elapsed+=config.cleanGrace+1;
 assert.deepEqual(hive.spreadCandidates(s,config,{playerRoom:'storage'}),[{from:'security',to:'archive'}]);
 assert.deepEqual(hive.spreadCandidates(s,config,{playerRoom:'archive'}),[],'never onto the player');
});

test('the Heart is sealed until every nest burns, then dies to damage',()=>{
 const config=hive.hiveConfig('breach'),s=hive.createHiveState('breach',{seed:1});
 assert.deepEqual(hive.hitHeart(s,999),{blocked:true,down:false});
 for(const id of Object.keys(s.rooms))if(s.rooms[id].nest)assert.equal(hive.hitNest(s,config,id,999).burned,true);
 assert.equal(hive.nestsLeft(s),0);assert.equal(hive.heartSealed(s),false);
 assert.equal(hive.hitHeart(s,config.heart.hp-1).down,false);assert.equal(hive.hitHeart(s,1).down,true);
 assert.deepEqual(hive.tickHive(s,config,100,{}),[],'nothing spreads after the win');
});

test('nest spawning uses bursts, then a capped trickle',()=>{
 const config=hive.hiveConfig('breach');
 const first=hive.nestSpawnCount({pool:12,spawned:0,inBurst:0,living:0,totalLiving:0,config});assert.ok(first.count>0);
 assert.equal(hive.nestSpawnCount({pool:12,spawned:3,inBurst:3,living:config.liveCap,totalLiving:0,config}).count,0,'live cap');
 assert.equal(hive.nestSpawnCount({pool:12,spawned:3,inBurst:3,living:0,totalLiving:config.totalCap,config}).count,0,'map cap');
 assert.deepEqual(hive.nestSpawnCount({pool:12,spawned:12,living:0,totalLiving:0,config}),{count:1,newBurst:false,trickle:true});
 assert.equal(hive.nestSpawnCount({pool:12,spawned:12+config.trickleMax,living:0,totalLiving:0,config}).count,0);
 assert.match(`kill.${hive.nestRewardTag('dormitory','bunk-room-a',12)}.9999`,/^kill\.[a-z][a-z0-9-]{0,39}\.(0|[1-9][0-9]{0,3})$/);
});

test('saved hives round-trip and tampered ones are refused',()=>{
 const config=hive.hiveConfig('hospital'),s=hive.createHiveState('hospital',{seed:9});
 const id=Object.keys(s.rooms).find(k=>s.rooms[k].nest);hive.hitNest(s,config,id,5);
 const back=hive.restoreHive(JSON.parse(JSON.stringify(hive.serializeHive(s))));assert.deepEqual(back,s);
 const bad=JSON.parse(JSON.stringify(s));bad.rooms[id].nest.hp=999;assert.equal(hive.restoreHive(bad),null);
 const down=JSON.parse(JSON.stringify(s));down.heartDown=true;assert.equal(hive.restoreHive(down),null,'cannot win with nests left');
 const hub=hive.restoreHive({...JSON.parse(JSON.stringify(hive.createHiveState('office'))),operation:'office'});assert.ok(hub);
 const fake=JSON.parse(JSON.stringify(hive.createHiveState('office')));fake.rooms['main-corridor']={status:'infested',nest:{hp:1,maxHp:1,gen:0,spawned:0,grow:0},cleanAt:null};assert.equal(hive.restoreHive(fake),null,'no goo in a corridor');
 assert.equal(hive.restoreHive({...s,operation:'bootcamp'}),null);
});

test('progression: nests replace the room waves, every hive door opens, and the Heart ends the operation',()=>{
 const {progression,doors,events,player}=deployed('breach');
 const h=progression.state.hive;assert.ok(h);assert.equal(h.operation,'breach');
 for(const d of hive.hiveDoors(hive.hiveConfig('breach')))assert.ok(!doors[d].progressLocked,'door '+d);
 player.x=24;player.z=10;for(let i=0;i<700;i++)progression.update(player,.1);
 assert.equal(progression.state.zones.find(z=>z.id==='security').status,'dormant');
 player.x=24;player.z=26;progression.update(player,.1);assert.equal(progression.state.zones.find(z=>z.id==='storage').status,'dormant');
 assert.ok(events.some(e=>e.type==='spread'),'the clock spreads goo');
 assert.match(campaignOperationGuidance('breach',{player,puzzle:createPressurePuzzle(),progression}).title,/Burn the nests · \d left/);
 assert.equal(campaignOperationObjectivesComplete('breach',{player,progression}),false);
 for(const id of Object.keys(h.rooms))if(h.rooms[id].nest)hive.hitNest(h,hive.hiveConfig('breach'),id,999);
 assert.equal(campaignOperationGuidance('breach',{player,puzzle:createPressurePuzzle(),progression}).title,'Destroy the Heart');
 hive.hitHeart(h,999);assert.equal(campaignOperationObjectivesComplete('breach',{player,progression}),true);
});

test('progression: other operations get their own hive; all fixed waves stay dormant',()=>{
 for(const op of ['command','nest','canteen']){
  const {progression,doors,player}=deployed(op);
  assert.equal(progression.state.hive?.operation,op);
  for(const d of hive.hiveDoors(hive.hiveConfig(op)))assert.ok(!doors[d].progressLocked,`${op} door ${d}`);
  for(const r of hive.hiveConfig(op).rooms){player.x=r.x+r.w/2;player.z=r.z+r.h/2;progression.update(player,.1);}
  assert.deepEqual(progression.state.zones.filter(z=>z.status==='active').map(z=>z.id),[],op);
 }
});

test('progression: Daily Breach, siege and plain action rooms never get a hive',()=>{
 assert.equal(deployed('breach',{hiveSpread:false}).progression.state.hive,null);
 assert.equal(deployed('breach',{daily:{day:'2026-12-18',twist:'blackout'}}).progression.state.hive,null);
 const {progression,player}=deployed('breach');progression.startMission('siege',player);progression.refreshLocks();assert.equal(progression.state.hive,null);
});

test('checkpoints keep the hive; old saves without one still load',()=>{
 const {progression}=deployed('breach');const h=progression.state.hive;
 h.rooms.archive.nest.hp=3;h.reinfections=1;h.spreadTimer=12;
 const saved=JSON.parse(JSON.stringify(progression.serializeState()));assert.ok(saved.hive);
 const other=deployed('breach').progression;assert.equal(other.restoreState(saved,new Map()),true);
 assert.equal(other.state.hive.rooms.archive.nest.hp,3);assert.equal(other.state.hive.reinfections,1);
 const old=JSON.parse(JSON.stringify(saved));delete old.hive;const third=deployed('breach').progression;
 assert.equal(third.restoreState(old,new Map()),true);third.refreshLocks();assert.ok(third.state.hive,'a fresh hive for an old save');
 const wrong=JSON.parse(JSON.stringify(saved));wrong.hive.operation='command';assert.equal(deployed('breach').progression.restoreState(wrong,new Map()),false);
 // The save validator's shadow progression accepts a saved hive.
 const shadow=createProgression({doors:doorsFor(),enemies:[],spawnEnemy:()=>null});assert.equal(shadow.restoreState(saved,new Map()),true);
 assert.equal(typeof validateSnapshot,'function');
});

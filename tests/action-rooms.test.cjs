const {test}=require('node:test'),assert=require('node:assert/strict');
const rooms=require('../src/action-rooms.js');
const {buildSquadQueue}=require('../src/enemy-squads.js');
const {createProgression}=require('../src/progression.js');
const {deployCampaignOperation,campaignOperationObjectivesComplete,campaignOperationGuidance}=require('../src/campaign-operations.js');
const {createBootCampLogic,ACTION_BOOTCAMP_STEPS,ACTION_PROMPT_STEPS,BOOTCAMP_STEPS}=require('../src/boot-camp.js');
const {packLevel}=require('../src/level-pack.js');
const {cashReward,normalizeRewardLedger}=require('../src/mission-salvage.js');
const {encounterStatus}=require('../src/encounter-status.js');
const {WORLD_DOOR_COUNT}=require('../src/world-layout.js');
const {createPressurePuzzle}=require('../src/pressure-puzzle.js');

const doorsFor=()=>Array.from({length:WORLD_DOOR_COUNT},()=>({x:0,z:0,open:false,axis:'x'}));
/** A progression whose spawns become real, killable enemies at the requested points. */
function arena({actionRooms=true,daily=null}={}){
 const enemies=[];let id=1;
 const spawnEnemy=(x,z,variant='normal',{encounter,rewardIdentity}={})=>{const e={id:'e'+id++,x,z,hp:2,variant,encounter,rewardIdentity,spawnDelay:0};enemies.push(e);return e;};
 const progression=createProgression({doors:doorsFor(),enemies,spawnEnemy,actionRooms,seed:7});
 if(daily)progression.state.daily=daily;
 return {progression,enemies};
}
const living=enemies=>enemies.filter(e=>e.hp>0).length;

test('action rooms are campaign only; Daily Breach and legacy modes keep their rules',()=>{
 assert.equal(rooms.actionRoomsEnabled({mission:'campaign',daily:null}),true);
 assert.equal(rooms.actionRoomsEnabled({mission:'campaign',daily:'2026-12-17'}),false);
 assert.equal(rooms.actionRoomsEnabled({mission:'siege'}),false);
 assert.equal(rooms.puzzlesOptional('breach'),true);
 assert.equal(rooms.puzzlesOptional('command'),false);
});

test('early rooms hold 15-30 roaches, later rooms ramp up, training stays small',()=>{
 const security=rooms.actionRoomTotal({total:8}),storage=rooms.actionRoomTotal({total:14});
 for(const n of [security,storage])assert.ok(n>=15&&n<=30,`early room ${n}`);
 assert.ok(rooms.actionRoomTotal({total:30})>storage,'later rooms are bigger');
 assert.ok(rooms.actionRoomTotal({total:90})<=150,'capped');
 assert.equal(rooms.actionRoomTotal({total:6,training:true}),10);
 assert.ok(rooms.actionLiveCap({liveCap:6})>=12,'room for 8-12 on screen');
 assert.ok(rooms.actionLiveCap({liveCap:24})<=24);
});

test('bursts overlap: the next burst starts when the live count drops, never on a timer',()=>{
 const total=19,{size,refill}=rooms.burstShape(total);
 assert.ok(size>=3&&refill>=2&&refill<size);
 assert.deepEqual(rooms.actionSpawnCount({living:0,inBurst:0,total,available:12,queued:19,batch:5}),{count:5,newBurst:false});
 // Burst complete with plenty alive: wait.
 assert.equal(rooms.actionSpawnCount({living:refill+1,inBurst:size,total,available:12,queued:10,batch:5}).count,0);
 // Down to the refill line while roaches are still alive: the next burst comes in.
 const next=rooms.actionSpawnCount({living:refill,inBurst:size,total,available:12,queued:10,batch:5});
 assert.ok(next.count>0&&next.newBurst);
 assert.equal(rooms.actionSpawnCount({living:0,inBurst:0,total,available:0,queued:5,batch:5}).count,0,'live cap respected');
});

test('Breach in action rooms: fight starts on entry, peaks at a crowd, and never rests on a countdown',()=>{
 const {progression,enemies}=arena();const player={x:0,z:0};
 assert.ok(deployCampaignOperation('breach',{player,puzzle:createPressurePuzzle(),progression,doors:progression.state.doors??doorsFor()}));
 const doors=progression.state.doors??null;
 progression.refreshLocks();
 // Walk into Security: it locks down without the relays.
 Object.assign(player,{x:23.5,z:10});
 let peak=0,rested=false,overlapped=false;const security=progression.state.zones.find(z=>z.id==='security');
 for(let t=0;t<600&&security.status!=='cleared';t++){
  const before=security.spawned,alive=living(enemies);
  progression.update(player,.1);
  if(security.spawned>before&&alive>0&&before>0)overlapped=true;
  rested||=security.phaseRested===true;peak=Math.max(peak,living(enemies));
  // Kill one roach every 0.3s, like a player picking them off.
  if(t%3===0){const e=enemies.find(e=>e.hp>0);if(e)e.hp=0;}
 }
 assert.equal(security.status,'cleared');
 assert.ok(security.total>=15&&security.total<=30,`security total ${security.total}`);
 assert.ok(peak>=8,`peak ${peak}`);assert.equal(rested,false);assert.ok(overlapped,'a burst arrived while roaches were still alive');
 void doors;
});

test('action rooms mix specials into operation 1; Daily and legacy queues do not',()=>{
 const mixed=buildSquadQueue({zone:'security',total:19,seed:'run:7:0',stage:1,mix:true});
 const plain=buildSquadQueue({zone:'security',total:19,seed:'run:7:0',stage:1});
 const specials=q=>q.filter(v=>!['normal','runner'].includes(v));
 assert.ok(specials(mixed).length>=2,`specials ${specials(mixed)}`);
 assert.ok(specials(mixed).every(v=>['brute','charger','spitter'].includes(v)));
 assert.equal(specials(plain).length,0);
 assert.deepEqual(buildSquadQueue({zone:'security',total:19,seed:'run:7:0',stage:1,mix:true}),mixed,'seeded and repeatable');
 const daily=arena({daily:{day:'2026-12-17',twist:'none'}});
 assert.equal(daily.progression.state.zones.find(z=>z.id==='security').total<=24,true);
});

test('Breach puzzles are optional: the Archive door opens and clearing both rooms is the whole route',()=>{
 const {progression}=arena();const player={x:0,z:0},doors=doorsFor();
 const p2=createProgression({doors,enemies:[],spawnEnemy:()=>null,actionRooms:true});
 deployCampaignOperation('breach',{player,puzzle:createPressurePuzzle(),progression:p2,doors});p2.refreshLocks();
 assert.equal(doors[1].progressLocked,false,'Archive cipher no longer blocks the route');
 const legacyDoors=doorsFor(),legacy=createProgression({doors:legacyDoors,enemies:[],spawnEnemy:()=>null});
 deployCampaignOperation('breach',{player,puzzle:createPressurePuzzle(),progression:legacy,doors:legacyDoors});legacy.refreshLocks();
 assert.equal(legacyDoors[1].progressLocked,true,'legacy rules unchanged');
 for(const z of p2.state.zones)if(['security','storage'].includes(z.id))z.status='cleared';
 for(const z of legacy.state.zones)if(['security','storage'].includes(z.id))z.status='cleared';
 assert.equal(campaignOperationObjectivesComplete('breach',{player,progression:p2}),true);
 assert.equal(campaignOperationObjectivesComplete('breach',{player,progression:legacy}),false,'legacy still needs the route tasks');
 const steps=campaignOperationGuidance('breach',{player,puzzle:createPressurePuzzle(),progression:p2}).steps.map(s=>s.label);
 assert.ok(!steps.some(s=>/insertion|Archive|relays/i.test(s)),steps.join());
 void progression;
});

test('older saves still load into an action-rooms progression',()=>{
 const doors=doorsFor(),legacy=createProgression({doors,enemies:[],spawnEnemy:()=>null});
 deployCampaignOperation('breach',{player:{x:0,z:0},puzzle:createPressurePuzzle(),progression:legacy,doors});
 const snapshot=legacy.serializeState();
 const fresh=createProgression({doors:doorsFor(),enemies:[],spawnEnemy:()=>null,actionRooms:true});
 assert.equal(fresh.restoreState(structuredClone(snapshot)),true);
 const action=createProgression({doors:doorsFor(),enemies:[],spawnEnemy:()=>null,actionRooms:true});
 assert.equal(action.restoreState(action.serializeState()),true,'action totals fit the save validator');
});

test('opening skirmish: deterministic roaches on open floor a short walk from the start',()=>{
 assert.deepEqual(rooms.openingSkirmish('breach',1),rooms.openingSkirmish('breach',1));
 assert.ok(rooms.openingSkirmish('breach',1).length>=6);
 assert.equal(rooms.openingSkirmish('command',2)[5],'brute','operation signature joins the opener');
 assert.ok(rooms.openingSkirmish('bootcamp').every(v=>v==='normal'));
 const open=(x,z)=>x>=0&&z>=0&&x<20&&z<20&&!(x===10&&z<15);
 const points=rooms.skirmishPoints({x:2,z:2},open,{count:8});
 assert.equal(points.length,8);
 for(const p of points){assert.ok(open(p.x,p.z));assert.ok(Math.hypot(p.x-2,p.z-2)>=3,'not on top of the player');}
 assert.deepEqual(rooms.skirmishPoints({x:2,z:2},open,{count:8}),points);
});

test('room and bonus chests pay a fixed amount once per profile',()=>{
 const chest=cashReward(rooms.chestRewardId('breach','security')),bonus=cashReward(rooms.bonusRewardId('breach','archive'));
 assert.ok(chest&&chest.amount>0);assert.ok(bonus&&bonus.amount>chest.amount);
 assert.equal(cashReward('chest.nowhere.security'),null);
 assert.equal(cashReward('chest.breach.'),null);
 const ledger=normalizeRewardLedger({'chest.breach.security':true,'bonus.breach.plate':true,'chest.fake.x':true});
 assert.deepEqual(Object.keys(ledger).sort(),['bonus.breach.plate','chest.breach.security']);
});

test('action Boot Camp: fight first, no crate, at most three prompts',()=>{
 const level=packLevel('bootcamp'),logic=createBootCampLogic(level,{action:true});
 assert.deepEqual(logic.steps,ACTION_BOOTCAMP_STEPS);
 assert.ok(!ACTION_BOOTCAMP_STEPS.includes('crate')&&!ACTION_BOOTCAMP_STEPS.includes('move'));
 assert.ok(ACTION_PROMPT_STEPS.length<=3);
 assert.equal(logic.update({player:{x:0,z:0},kills:0}),'shoot');
 assert.equal(logic.update({player:{x:0,z:0},kills:2}),'reload');
 assert.equal(logic.update({player:{x:0,z:0},kills:2,reloading:true}),'ability');
 assert.equal(logic.update({player:{x:0,z:0},kills:2,abilityCooling:true}),'fight');
 assert.equal(logic.update({player:{x:0,z:0},kills:9,drill:'cleared'}),'exit');
 // Skipping reload or the dash never blocks the exit once the drill hall is clear.
 const lazy=createBootCampLogic(level,{action:true});
 assert.equal(lazy.update({player:{x:0,z:0},kills:9,drill:'cleared'}),'exit');
 assert.ok(lazy.target('reload',{player:{x:0,z:0}}),'the floor arrow keeps pointing onward');
 // Legacy Boot Camp is unchanged.
 assert.deepEqual(createBootCampLogic(level).steps,BOOTCAMP_STEPS);
});

test('compact room counter has no countdown or banner text',()=>{
 const zone={status:'active',label:'SECURITY PURGE',remaining:12,total:19,spawned:8,queue:[1,2],wave:[],phaseRested:false,objective:null};
 assert.deepEqual(encounterStatus(zone,{compact:true}).text,'12');
 assert.match(encounterStatus(zone).text,/SECURITY PURGE/);
});

test('stars reward a clean, quick clear',()=>{
 assert.equal(rooms.runStars({win:false}),0);
 assert.equal(rooms.runStars({win:true,hpFraction:.2,elapsed:600,par:240}),1);
 assert.equal(rooms.runStars({win:true,hpFraction:.8,elapsed:200,par:240}),3);
});

test('a Boot Camp prompt left alone for 8 seconds counts as taught',()=>{
 const logic=createBootCampLogic(packLevel('bootcamp'),{action:true}),player={x:0,z:0};
 assert.equal(logic.update({player,kills:2,now:0}),'reload');
 assert.equal(logic.update({player,kills:2,now:5}),'reload');
 assert.equal(logic.update({player,kills:2,now:8.5}),'ability');
 const t=logic.target('fight',{player}),door=packLevel('bootcamp').doors.find(d=>d.key==='drill');
 assert.ok(t[0]>door.x+3,'the arrow leads inside the drill hall, where the swarm starts');
});

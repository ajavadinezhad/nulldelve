const {test}=require('node:test'),assert=require('node:assert/strict');
const career=require('../src/features/career.js');
const {SPECIALISTS,OUTFITS,combineEffects,specialistById}=require('../src/features/loadout.js');
const horde=require('../src/features/horde.js');
const elites=require('../src/features/elites.js');
const weekly=require('../src/features/weekly.js');
const {perkEffects,perkInfo,createRunPerks,PERK_EVOLUTIONS,perkPartner,readyEvolutions}=require('../src/run-perks.js');
const {cashReward}=require('../src/mission-salvage.js');
const {restartOperationUrl}=require('../src/session-rules.js');
const {shareText}=require('../src/features/feel.js');

function memory(){const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};}

test('daily and weekly missions are three per period, deterministic, and pay through the cash ledger',()=>{
 const a=career.dailyMissions('2026-12-17'),b=career.dailyMissions('2026-12-17');
 assert.equal(a.length,3);assert.deepEqual(a,b);assert.equal(new Set(a.map(m=>m.stat)).size,3,'three different kinds');
 assert.equal(career.weeklyMissions('2026-W51').length,3);
 const r=cashReward(a[0].id);assert.equal(r.amount,a[0].coins);assert.equal(r.xp,a[0].xp);
 assert.equal(cashReward('mission.2026-12-17.3'),null);assert.equal(cashReward('ach.nope'),null);
 assert.equal(cashReward('ach.kills100').amount,50);assert.equal(cashReward('horde.10').amount,career.hordeMilestoneCoins(10));assert.equal(cashReward('horde.7'),null);
 assert.equal(cashReward('weekly.2026-W51').amount,200);
});
test('career records events, completes missions once, and unlocks specialists and outfits by achievement',()=>{
 let now=Date.parse('2026-12-17T10:00:00Z');const done=[];const storage=memory();
 const c=career.createCareer({storage,now:()=>now,onComplete:d=>done.push(d)});
 for(let i=0;i<100;i++)c.record({type:'kill',variant:'normal'});
 assert.ok(done.some(d=>d.id==='ach.kills100'),'achievement toast once');assert.equal(done.filter(d=>d.id==='ach.kills100').length,1);
 for(let i=0;i<50;i++)c.record({type:'room',clean:false});
 assert.ok(c.unlocked().has('specialist:medic'));assert.equal(c.choose('specialist','medic'),true);assert.equal(c.specialist(),'medic');
 assert.equal(c.choose('specialist','heavy'),false,'locked specialists cannot be picked');
 assert.ok(c.claimable().includes('ach.kills100'));c.markClaimed('ach.kills100');assert.ok(!c.claimable().includes('ach.kills100'));
 c.record({type:'hordeWave',wave:7});c.record({type:'hordeWave',wave:3});assert.equal(c.hordeBest(),7);assert.ok(c.claimable().includes('horde.5'));
 // survives a reload, and a new day resets daily progress
 const again=career.createCareer({storage,now:()=>now});assert.equal(again.state.stats.kills,100);assert.equal(again.specialist(),'medic');
 now+=86400000;assert.ok(again.missionList('daily').every(m=>m.progress===0||m.max));
});
test('specialists combine with perks; Daily and the weekly challenge use the standard operator',()=>{
 const heavy=combineEffects(perkEffects(['tank']),specialistById('heavy').effects);assert.equal(heavy.bonusHp,65);assert.ok(Math.abs(heavy.move-.9)<1e-9);
 const scout=combineEffects(perkEffects([]),specialistById('scout').effects);assert.equal(scout.quickDodge,true);
 assert.equal(SPECIALISTS[0].id,'operator');assert.equal(OUTFITS[0].id,'standard');
 assert.equal(combineEffects(perkEffects(['blast']),{blastEvery:6}).blastEvery,5,'the more frequent blast wins');
});
test('perk evolutions: owning both parents offers the evolved perk first, and it is stronger',()=>{
 assert.equal(PERK_EVOLUTIONS.length,8);for(const e of PERK_EVOLUTIONS)for(const id of e.from)assert.ok(perkInfo(id)&&!perkInfo(id).evolution);
 assert.equal(perkPartner('rapid').evolution.id,'storm');assert.deepEqual(readyEvolutions(['rapid','arc']),['storm']);
 const run=createRunPerks();run.restore({version:1,owned:['rapid','arc'],pending:[],kills:0});const offer=run.offer(3,'lab');assert.equal(offer[0],'storm');assert.equal(offer.length,3);
 assert.ok(run.choose('storm'));assert.ok(perkEffects(run.owned).fireInterval<perkEffects(['rapid']).fireInterval);
 assert.equal(perkEffects(['tank','thick','juggernaut']).bonusHp,60);assert.equal(perkEffects(['juggernaut']).damageTaken,.7);
 assert.ok(run.restore(run.serialize()),'evolved perks survive a checkpoint');
});
test('Horde waves grow, add kinds over time, and bring a boss every fifth wave',()=>{
 assert.ok(horde.waveSize(10)>horde.waveSize(1));assert.ok(horde.waveHealthScale(10)>1);
 assert.ok(horde.waveRoster(1,()=>.01).every(k=>k==='normal'),'wave 1 is plain roaches');
 assert.ok(horde.waveRoster(5).includes('boss'));assert.ok(!horde.waveRoster(4).includes('boss'));
 const player={x:86,z:53};const pts=horde.spawnPoints(horde.HORDE_ARENA,player,()=>true);assert.ok(pts.length>10);assert.ok(pts.every(([x,z])=>Math.hypot(x-86,z-53)>=horde.HORDE_RULES.minSpawnDistance));
 const spawned=[];let started=0,cleared=0;const h=horde.createHorde({player,spawn:(x,z,kind)=>{const e={hp:1,kind};spawned.push(e);return e;},onWaveStart:()=>started++,onWaveCleared:()=>cleared++,rng:()=>.5});
 for(let i=0;i<200;i++)h.update(.1);assert.equal(started,1);assert.equal(spawned.length,horde.waveSize(1));
 for(const e of spawned)e.hp=0;h.update(.1);assert.equal(cleared,1);assert.equal(h.clearedWaves,1);
});
test('elites: never in Daily, Boot Camp or operation 01; one twist each; volatile and splitter twists exist',()=>{
 assert.equal(elites.eliteChance({daily:true,operationIndex:5}),0);assert.equal(elites.eliteChance({bootcamp:true}),0);assert.equal(elites.eliteChance({operationIndex:0}),0);
 assert.ok(elites.eliteChance({operationIndex:5})>0);assert.ok(elites.eliteChance({mission:'horde',hordeWave:10})>0);
 assert.equal(elites.rollElite('boss',1,()=>0),null);assert.ok(elites.ELITE_TWISTS[elites.rollElite('normal',1,()=>0)]);
 const e=elites.applyTwist({hp:2,speed:2,mesh:null},'swift');assert.equal(e.elite,true);assert.ok(e.speed>2);
});
test('weekly challenge: same two modifiers for everyone, only on a cleared operation, and the URL carries it',()=>{
 const a=weekly.weeklyChallenge('2026-W51',['breach']),b=weekly.weeklyChallenge('2026-W51',['breach']);assert.deepEqual(a,b);assert.equal(a.modifiers.length,2);assert.equal(a.operation,'breach');
 assert.equal(weekly.weeklyChallenge('2026-W51',[]).operation,null);
 assert.match(restartOperationUrl('/',{mission:'campaign',operation:'breach',weekly:'2026-W51'}),/weekly=1/);
 assert.match(restartOperationUrl('/',{mission:'horde'}),/mission=horde/);
});
test('week keys and share text',()=>{
 assert.equal(career.weekKey(Date.parse('2026-12-17T12:00:00Z')),'2026-W51');assert.equal(career.weekKey(Date.parse('2027-01-01T12:00:00Z')),'2026-W53');
 assert.match(shareText({horde:true,wave:12,kills:80,time:'4:10'}),/wave 12 in Horde/);
});

const {test}=require('node:test'),assert=require('node:assert/strict');
const {createDodgeRoll,createMoveMemory,DODGE}=require('../src/dodge-roll.js');
const {createEnemyProjectiles,fanDirections,radialDirections}=require('../src/enemy-projectiles.js');
const {prepareBoss,stepBoss,bossPhase,bossName,BOSS_RULES}=require('../src/boss-fight.js');
const {updateRoachEnemy,RUNNER_LUNGE}=require('../src/enemy-ai.js');
const {recordDailyWin,pendingDailyRewards,clearDailyReward,dailyRewardId}=require('../src/daily-streak.js');
const {createEconomy}=require('../src/economy.js');
const {perkOffer,perkInfo,perkEffects}=require('../src/run-perks.js');
const {recordError,readErrorLog,errorReportText}=require('../src/error-log.js');
const {starTotals,recordResult}=require('../src/operation-records.js');
const {cashReward}=require('../src/mission-salvage.js');
const memory=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),get length(){return m.size;},key:i=>[...m.keys()][i]??null};};

test('dodge roll moves fast, grants brief invulnerability and has a short cooldown',()=>{
 const roll=createDodgeRoll();let moved=0;assert.equal(roll.start({x:1,z:0}),true);assert.equal(roll.invulnerable,true);
 for(let i=0;i<10;i++)roll.update(.05,(dx)=>{moved+=dx;});
 assert.ok(moved>2&&moved<3,'about 2.6 tiles');assert.equal(roll.rolling,false);assert.equal(roll.start({x:1,z:0}),false,'cooling down');
 for(let i=0;i<10;i++)roll.update(.1,()=>{});assert.equal(roll.start({x:0,z:1}),true);assert.equal(roll.start({x:0,z:0}),false);
 const quick=createDodgeRoll();quick.start({x:1,z:0},{cooldownScale:.5});assert.ok(Math.abs(quick.cooldown-DODGE.cooldown/2)<1e-9);
 const mem=createMoveMemory(.3);mem.note(0,-1,0);mem.note(0,0,.2);assert.deepEqual(mem.get(),{x:0,z:-1});mem.note(0,0,.2);assert.equal(mem.get(),null);
});

test('acid globs travel, stop at walls and can be dodged; shriek rings hit once as they pass',()=>{
 const p=createEnemyProjectiles();const player={x:5,z:0,hp:100};let hits=0;
 p.fire(0,0,{x:1,z:0},{speed:10});for(let i=0;i<10;i++)p.update(.1,{player,onHit:()=>{hits++;return true;}});
 assert.equal(hits,1);assert.equal(p.shots.length,0);
 p.fire(0,0,{x:1,z:0},{speed:10});for(let i=0;i<25;i++)p.update(.1,{player,onHit:()=>false});assert.equal(p.shots.length,0,'a dodged glob flies on and expires');
 p.fire(0,0,{x:1,z:0},{speed:10});p.update(.2,{player,blocked:x=>x>1,onHit:()=>{hits++;return true;}});assert.equal(hits,1,'walls stop globs');assert.equal(p.shots.length,0);
 p.ring(0,0,{speed:5,maxRadius:8});let ringHits=0;for(let i=0;i<20;i++)p.update(.1,{player,onHit:()=>{ringHits++;return true;}});assert.equal(ringHits,1);
 assert.equal(fanDirections(0,0,1,0,3,.2).length,3);assert.equal(radialDirections(10).length,10);
});

test('spitters hand their shot to the projectile system and runners lunge',()=>{
 const mesh={userData:{},rotation:{y:0}};const spitter={variant:'spitter',hp:6,x:0,z:0,mesh,speed:1.7,cooldown:0,spitCooldown:0,alerted:true};let spat=null;
 const opts={lineOfSight:()=>true,move:(e,dx,dz)=>{e.x+=dx;e.z+=dz;},onBite:()=>{throw new Error('no instant splash');},onSpit:(e,t)=>{spat=t;}};
 updateRoachEnemy(spitter,{x:5,z:0},.1,opts);for(let i=0;i<20;i++)updateRoachEnemy(spitter,{x:5,z:0},.1,opts);assert.deepEqual(spat,{x:5,z:0});
 const runner={variant:'runner',hp:1,x:0,z:0,mesh:{userData:{},rotation:{y:0}},speed:4.4,cooldown:0,alerted:true,radius:.24};let bitten=0;
 const ropts={lineOfSight:()=>true,move:(e,dx,dz)=>{e.x+=dx;e.z+=dz;},onBite:d=>{bitten+=d;}};
 for(let i=0;i<12;i++)updateRoachEnemy(runner,{x:2.5,z:0},.05,ropts);assert.equal(bitten,RUNNER_LUNGE.damage);
});

test('bosses get a name, six times the health, an entrance delay and a second phase with adds',()=>{
 const boss=prepareBoss({variant:'boss',hp:24,maxHp:24,x:0,z:0,spawnDelay:.7,encounter:'command'},{operation:'command'});
 assert.equal(boss.maxHp,24*BOSS_RULES.hpScale);assert.equal(boss.bossName,bossName('command'));assert.ok(boss.spawnDelay>=BOSS_RULES.introDelay);
 boss.spawnDelay=0;let fans=0,volleys=0,summoned=0,enraged=0;const cb={fan:()=>fans++,volley:()=>volleys++,summon:(b,n)=>{summoned+=n;},enraged:()=>enraged++};
 for(let i=0;i<60;i++)stepBoss(boss,{x:5,z:0},.1,cb);assert.ok(fans>=1,'signature-less bosses fire an acid fan');assert.equal(bossPhase(boss),1);assert.equal(volleys,0);
 boss.hp=boss.maxHp*.4;for(let i=0;i<80;i++)stepBoss(boss,{x:5,z:0},.1,cb);
 assert.equal(enraged,1);assert.equal(summoned,BOSS_RULES.adds);assert.ok(volleys>=1,'phase 2 radial volleys');
});

test('a daily win banks coins and XP once per day and every seventh day adds a streak chest',()=>{
 const s=memory();assert.equal(recordDailyWin(s,'2026-12-01').streak,1);assert.equal(recordDailyWin(s,'2026-12-01').repeat,true);
 for(let d=2;d<=7;d++)recordDailyWin(s,`2026-12-0${d}`);const pending=pendingDailyRewards(s);
 assert.ok(pending.includes('streak.2026-12-07'));assert.equal(pending.filter(id=>id.startsWith('daily.')).length,7);
 clearDailyReward(s,'daily.2026-12-01');assert.ok(!pendingDailyRewards(s).includes('daily.2026-12-01'));
 assert.equal(recordDailyWin(s,'2026-12-09').streak,1,'a missed day restarts the streak');
 assert.equal(cashReward('daily.2026-12-01').amount,dailyRewardId('daily.2026-12-01').amount);assert.ok(cashReward('threat.office.3').amount>0);assert.ok(cashReward('prestige.2'));
});

test('replay kills pay XP and a coin bounty only inside an active replay attempt, once per enemy',()=>{
 const e=createEconomy();assert.equal(e.claimEnemyReward('kill.storage.1','normal').ok,true);const credits=e.state.credits,xp=e.state.xp;
 assert.equal(e.claimEnemyReward('kill.storage.1','normal').ok,false,'checkpoint replays never pay');
 const attempt=e.beginReplayAttempt('breach','abcdefgh12');assert.equal(attempt.ok,true);
 const paid=e.claimEnemyReward('kill.storage.1','normal',attempt.rewardId);assert.equal(paid.ok,true);assert.ok(e.state.credits>credits);assert.ok(e.state.xp>xp);
 assert.equal(e.claimEnemyReward('kill.storage.1','normal',attempt.rewardId).ok,false,'once per attempt');
 const restored=createEconomy(JSON.parse(JSON.stringify(e.serialize())));assert.equal(restored.state.xp,e.state.xp,'replay XP survives a reload');
});

test('stars persist per operation and rare perks come from gold chests',()=>{
 const s=memory();recordResult(s,{mission:'campaign',operation:'breach',difficulty:'normal'},{elapsed:100},true,50,2);recordResult(s,{mission:'campaign',operation:'breach',difficulty:'normal'},{elapsed:120},true,50,3);
 const records=JSON.parse(s.getItem([...Array(s.length).keys()].map(i=>s.key(i)).find(k=>k.includes('record'))||'{}'));
 const totals=starTotals(records);assert.equal(totals.byOperation.breach,3);assert.equal(totals.possible,33);
 const offer=perkOffer([],3,'lab',{rare:true});assert.ok(offer.some(id=>perkInfo(id).rare));assert.equal(perkEffects(['tank']).bonusHp,25);
});

test('the local error log keeps a short, de-duplicated history for bug reports',()=>{
 const s=memory();recordError(s,{message:'boom',source:'http://x/src/main.js?v=1',line:3});recordError(s,{message:'boom',source:'http://x/src/main.js?v=1',line:3});
 const log=readErrorLog(s);assert.equal(log.length,1);assert.equal(log[0].count,2);assert.equal(log[0].source,'src/main.js');assert.match(errorReportText(s),/boom/);
});

test('gamepad: sticks map to move and aim with a dead zone; buttons fire actions once per press',()=>{
 const {read,createGamepadInput,PAD}=require('../src/gamepad.js');
 const pad=(axes,down=[])=>({connected:true,id:'pad',axes,buttons:Array.from({length:17},(_,i)=>({pressed:down.includes(i),value:down.includes(i)?1:0}))});
 assert.equal(read([]),null);const s=read([pad([.1,0,1,0],[PAD.RT])]);assert.deepEqual(s.move,{x:0,z:0});assert.equal(s.aim.active,true);assert.equal(s.fire,true);
 let pads=[pad([0,0,0,0],[PAD.A])];const actions=[],menu=[];const g=createGamepadInput({getPads:()=>pads,onAction:a=>actions.push(a),onMenu:m=>menu.push(m)});
 g.poll(.016,{inRun:true});g.poll(.016,{inRun:true});assert.deepEqual(actions,['dodge']);
 pads=[pad([0,0,0,0],[PAD.X])];g.poll(.016,{inRun:true});pads=[pad([0,0,0,0])];g.poll(.016,{inRun:true});assert.deepEqual(actions.slice(1),['interact','interactEnd']);
 pads=[pad([0,0,0,0],[PAD.DOWN,PAD.A])];g.poll(.016,{inRun:false});assert.deepEqual(menu,['ArrowDown','press']);
});

test('field weapons: about one room in three drops a case, the HAMMER explodes, armory guns load at base stats',()=>{
 const {fieldGun,fieldGunDrop,FIELD_GUN_IDS}=require('../src/run-guns.js');
 assert.equal(fieldGun('hammer').explosive.radius>0,true);assert.equal(fieldGun('shotgun').pellets,5);assert.equal(fieldGun('nope'),null);
 const drops=Array.from({length:90},(_,i)=>fieldGunDrop(7,'room'+i,{stage:5})).filter(Boolean);assert.ok(drops.length>15&&drops.length<45,'roughly a third');
 assert.ok(drops.every(id=>FIELD_GUN_IDS.includes(id)));assert.equal(fieldGunDrop(7,'room1',{stage:5}),fieldGunDrop(7,'room1',{stage:5}),'seeded');
 assert.ok(Array.from({length:90},(_,i)=>fieldGunDrop(7,'r'+i,{stage:1})).every(id=>!['mantis','lmg'].includes(id)),'heavy guns wait for later operations');
});

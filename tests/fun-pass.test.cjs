const {test}=require('node:test'),assert=require('node:assert/strict');
const {buildSquadQueue,makeSquad,createRng,hashSeed,specialChance,OPERATION_SIGNATURES}=require('../src/enemy-squads.js');
const {createObjective,stepObjective,damageObjective,burstSize,finalBurst,normalizeObjective,objectiveStatus,isSaboteurSpawn,ZONE_OBJECTIVES,OBJECTIVE_RULES}=require('../src/room-objectives.js');
const {RUN_PERKS,perkOffer,perkEffects,createRunPerks}=require('../src/run-perks.js');
const {critHit,shotOffset,createCombo,comboBonus,comboMultiplier,CRIT_RULES}=require('../src/combat-bonus.js');
const {createEconomy,parseRewardVariant,isEnemyRewardVariant}=require('../src/economy.js');
const {createProgression}=require('../src/progression.js');
const {encounterStats}=require('../src/campaign-threat.js'),{ROACH_VARIANTS}=require('../src/roach.js'),{DIFFICULTY_RULES}=require('../src/difficulty.js');
const {operatorPower,REQUIRED_POWER}=require('../src/power.js');

const corners=[[10,10],[20,10],[10,20],[20,20]];

// --- squads ---
test('squad queues are seeded: same seed same queue, different seeds reshuffle',()=>{
 const a=buildSquadQueue({zone:'lab',total:24,seed:7,stage:3}),b=buildSquadQueue({zone:'lab',total:24,seed:7,stage:3}),c=buildSquadQueue({zone:'lab',total:24,seed:8,stage:3});
 assert.deepEqual(a,b);assert.notDeepEqual(a,c);assert.equal(a.length,24);
 const r=createRng(hashSeed('x'));const first=r();assert.ok(first>=0&&first<1);assert.equal(createRng(hashSeed('x'))(),first);
});
test('squads put heavies in front, support behind the body and runners on the flanks',()=>{
 const rng=createRng(3);
 for(let i=0;i<300;i++){const squad=makeSquad(rng,{stage:8,progress:1,depth:2}),first=squad.indexOf('normal'),last=squad.lastIndexOf('normal');
  assert.ok(first>=0,'every squad has a body');
  for(const [index,variant] of squad.entries()){
   if(['brute','charger','sentinel','leaper'].includes(variant))assert.ok(index<first,'heavies lead');
   if(['spitter','mender','screecher'].includes(variant))assert.ok(index>last,'support stands behind');
   if(variant==='runner')assert.ok(index>last,'runners flank last');
  }}
});
test('each operation features its own new roach type and the breach opener stays plain',()=>{
 for(const [index,signature] of OPERATION_SIGNATURES.entries()){
  const stage=index+1;
  for(let seed=1;seed<=20;seed++){const q=buildSquadQueue({zone:'z',total:24,seed,stage});
   if(stage===1)assert.ok(q.every(v=>v==='normal'||v==='runner'));
   else assert.ok(q.filter(v=>v===signature).length>=3,`${signature} must be prominent in its operation`);
   assert.ok(q.every(v=>OPERATION_SIGNATURES.slice(0,stage).includes(v)||v==='normal'),'no roach type appears before its debut');
  }
 }
 assert.ok(specialChance(8,1,2)>specialChance(8,0,0));assert.equal(specialChance(1,1,2),0);
 assert.equal(buildSquadQueue({zone:'nest',total:90,seed:1,stage:5,boss:true})[0],'boss');
});
test('daily breach builds identical rooms for everyone on the same day',()=>{
 const run=()=>{const enemies=[],p=createProgression({doors:[],enemies,seed:Math.floor(Math.random()*1e6)+1,spawnEnemy:(x,z,variant)=>{const e={id:'d'+enemies.length,x,z,variant,hp:2};enemies.push(e);return e;}});p.state.daily={day:'2026-12-15',twist:'blackout'};p.update({x:59,z:10},.1);const z=p.state.zones.find(z=>z.id==='lab');return [...z.wave.map(e=>e.variant),...z.queue];};
 assert.deepEqual(run(),run());
 const campaign=seed=>{const enemies=[],p=createProgression({doors:[],enemies,seed,spawnEnemy:(x,z,variant)=>{const e={id:'c'+enemies.length,x,z,variant,hp:2};enemies.push(e);return e;}});p.update({x:59,z:30},.1);const z=p.state.zones.find(z=>z.id==='reactor');return [...z.wave.map(e=>e.variant),...z.queue];};
 assert.notDeepEqual(campaign(11),campaign(12),'campaign runs reshuffle their squads');
});

// --- objectives ---
test('hold fills only inside the circle, then completes',()=>{
 const o=createObjective('hold',{corners});assert.deepEqual([o.x,o.z],[15,15]);
 assert.equal(stepObjective(o,{player:{x:11,z:11},dt:5}),null);assert.equal(o.progress,0);
 let event=null;for(let i=0;i<40&&!event;i++)event=stepObjective(o,{player:{x:15.5,z:15},dt:.5});
 assert.equal(event,'complete');assert.equal(o.status,'complete');assert.equal(objectiveStatus(o),null);
});
test('escape heads for the far corner; gas ticks after the timer until the exit is reached',()=>{
 const o=createObjective('escape',{corners,player:{x:10,z:10}});assert.ok(o.x>15&&o.z>15,'exit is the far corner');
 const events=[];for(let i=0;i<60;i++)events.push(stepObjective(o,{player:{x:10,z:10},dt:.5}));
 assert.ok(events.filter(e=>e==='gas').length>=5);assert.match(objectiveStatus(o).text,/GAS/);
 assert.equal(stepObjective(o,{player:{x:o.x,z:o.z},dt:.1}),'reached','reaching the exit starts the hold');
 assert.match(objectiveStatus(o).text,/HOLD THE EXIT/);
 let event=null;for(let i=0;i<40&&!event;i++)event=stepObjective(o,{player:{x:o.x,z:o.z},dt:.25});
 assert.equal(event,'complete','holding the exit for its duration completes the goal');
});
test('protect fails when saboteurs break the console and succeeds when the timer runs out',()=>{
 const lost=createObjective('protect',{corners});for(let i=0;i<5;i++)assert.equal(damageObjective(lost),true);assert.equal(stepObjective(lost,{player:{x:0,z:0},dt:.1}),'failed');
 const safe=createObjective('protect',{corners});damageObjective(safe);let event=null;for(let i=0;i<60&&!event;i++)event=stepObjective(safe,{player:{x:0,z:0},dt:.5});assert.equal(event,'complete');
 assert.equal(isSaboteurSpawn(safe,1,'runner'),false,'only while active');assert.equal(isSaboteurSpawn(createObjective('protect',{corners}),1,'brute'),false);assert.equal(isSaboteurSpawn(createObjective('protect',{corners}),4,'normal'),true);
});
test('hunt starts its timer when the elite appears; a kill completes, a timeout lets it escape',()=>{
 const o=createObjective('hunt',{corners,player:{x:10,z:10}});assert.equal(stepObjective(o,{player:{x:10,z:10},dt:30}),null,'no elite yet');assert.equal(o.timer,OBJECTIVE_RULES.hunt.duration);
 o.targetId='e1';const elite={id:'e1',hp:5};assert.equal(stepObjective(o,{player:{x:10,z:10},dt:1,target:elite,corners}),null);
 elite.hp=0;assert.equal(stepObjective(o,{player:{x:10,z:10},dt:1,target:elite,corners}),'complete');
 const slow=createObjective('hunt',{corners});slow.targetId='e2';let event=null;for(let i=0;i<50&&!event;i++)event=stepObjective(slow,{player:{x:12,z:12},dt:.5,target:{id:'e2',hp:9},corners});assert.equal(event,'escaped');
});
test('final burst keeps a short tail of the queue and saved objectives validate',()=>{
 assert.equal(burstSize(10),4);assert.equal(burstSize(30),6);assert.equal(burstSize(200),8);
 const cut=finalBurst(['normal','brute','normal','normal','runner','normal'],[0,1,2,3,4,5],2);assert.deepEqual(cut,{queue:['brute','runner','normal'],rewardQueue:[1,4,5]},'every special stays, plus the last plain roaches');
 assert.deepEqual(finalBurst(['boss','normal','normal'],[0,1,2],1),{queue:['boss','normal'],rewardQueue:[0,2]},'a boss is never cut');
 for(const type of ['hold','escape','protect','hunt']){const o=createObjective(type,{corners});assert.deepEqual(normalizeObjective(JSON.parse(JSON.stringify(o))),o);}
 assert.equal(normalizeObjective({type:'hold',status:'active',progress:2,timer:1,x:1,z:1}),null);assert.equal(normalizeObjective({type:'dance'}),null);assert.equal(normalizeObjective(undefined),null);
 assert.equal(Object.keys(ZONE_OBJECTIVES).length,12);
 for(const boss of ['transit','evacuation','freight-cold'])assert.notEqual(ZONE_OBJECTIVES[boss],'escape','boss rooms never end by running to a corner');
});
function arena(seed=1){const enemies=[],p=createProgression({doors:[],enemies,seed,spawnEnemy:(x,z,variant,options={})=>{const e={id:'a'+enemies.length,x,z,variant,hp:2,encounter:options.encounter,elite:!!options.elite};enemies.push(e);return e;}});return {p,enemies};}
test('a held storage zone cuts the room to one final rush, which must still be cleared',()=>{
 const {p}=arena(),player={x:23,z:26};p.update(player,.1);const zone=p.state.zones.find(z=>z.id==='storage');
 assert.equal(zone.objective.type,'hold');const hold={x:zone.objective.x,z:zone.objective.z};
 for(let i=0;i<40&&zone.objective.status==='active';i++)p.update(hold,.5);
 assert.equal(zone.objective.status,'complete');assert.equal(zone.burst,true);assert.ok(zone.queue.length<=burstSize(zone.total));
 for(let i=0;i<60&&zone.status==='active';i++){zone.wave.forEach(e=>e.hp=0);p.update(hold,.5);}
 assert.equal(zone.status,'cleared');assert.ok(zone.spawned<zone.total,'the goal shortened the fight');
});
test('protect saboteurs target the console and hunt elites flee instead of biting',()=>{
 const {p,enemies}=arena();p.state.zones.find(z=>z.id==='containment');const player={x:86,z:30};p.update(player,.1);
 const zone=p.state.zones.find(z=>z.id==='containment');assert.equal(zone.objective.type,'protect');
 for(let i=0;i<10&&!zone.objective.saboteurIds.length;i++){zone.wave.forEach(e=>e.hp=0);p.update(player,3.5);}
 const saboteur=enemies.find(e=>zone.objective.saboteurIds.includes(e.id));assert.ok(saboteur);saboteur.spawnDelay=0;
 const target=p.getSabotageTarget(saboteur);assert.deepEqual([target.x,target.z],[zone.objective.x,zone.objective.z]);
 Object.assign(saboteur,{x:target.x,z:target.z});const hp=zone.objective.hp;assert.equal(p.sabotage(saboteur),true);assert.equal(zone.objective.hp,hp-OBJECTIVE_RULES.protect.hitDamage);
 const hunt=arena(),hp2={x:59,z:10};hunt.p.update(hp2,.1);const lab=hunt.p.state.zones.find(z=>z.id==='lab');assert.equal(lab.objective.type,'hunt');
 const elite=hunt.enemies.find(e=>e.id===lab.objective.targetId);assert.ok(elite&&elite.elite&&elite.variant==='runner');elite.spawnDelay=0;
 const flee=hunt.p.getSabotageTarget(elite);assert.deepEqual([flee.x,flee.z],[lab.objective.fleeX,lab.objective.fleeZ]);assert.equal(hunt.p.sabotage(elite),false,'elite never damages anything');
});
test('objective, burst and run seed survive checkpoints; older long-queue saves still load',()=>{
 const {p,enemies}=arena(77),player={x:23,z:26};p.update(player,.1);const saved=p.serializeState();
 assert.equal(saved.runSeed,77);const storage=saved.zones.find(z=>z.id==='storage');assert.equal(storage.objective.type,'hold');
 const other=arena();assert.equal(other.p.restoreState(saved,new Map(enemies.map(e=>[e.id,e]))),true);assert.equal(other.p.state.runSeed,77);
 assert.deepEqual(other.p.state.zones.find(z=>z.id==='storage').objective,storage.objective);
 const legacy=structuredClone(saved),old=legacy.zones.find(z=>z.id==='storage');delete old.objective;delete old.burst;delete legacy.runSeed;old.total=24;old.queue=[...old.queue,...Array(10).fill('normal')];old.rewardQueue=old.queue.map((_,i)=>i+old.spawned);
 const third=arena();assert.equal(third.p.restoreState(legacy,new Map(enemies.map(e=>[e.id,e]))),true,'pre-fun-pass 24-roach Storage queue loads');
 assert.equal(third.p.state.zones.find(z=>z.id==='storage').objective,null,'old rooms finish as a plain clear');
});

// --- power fantasy ---
test('plain roaches stay a 1-2 hit kill for the stock carbine in every operation',()=>{
 for(const zone of ['security','command','lab','containment','nest','hospital-ward','freight-cold','signal-uplink'])for(const variant of ['normal','runner']){
  const hp=encounterStats(ROACH_VARIANTS[variant],DIFFICULTY_RULES.normal,zone,variant).hp;assert.ok(Math.ceil(hp/1)<=2,`${zone} ${variant}`);
 }
 assert.ok(encounterStats(ROACH_VARIANTS.sentinel,DIFFICULTY_RULES.normal,'signal-uplink','sentinel').hp>encounterStats(ROACH_VARIANTS.sentinel,DIFFICULTY_RULES.normal,'containment','sentinel').hp,'armor still scales');
 assert.ok(operatorPower({primary:'carbine'})>=REQUIRED_POWER.breach);assert.ok(operatorPower({primary:'lmg',upgrades:{damage:3,magazine:3,reload:3},level:4,learned:['a','b']})>=REQUIRED_POWER.signal,'a developed late build meets the final requirement');
});

// --- perks ---
test('perk offers are three distinct unowned perks, seeded by run and room',()=>{
 assert.equal(RUN_PERKS.length,18);assert.equal(RUN_PERKS.filter(p=>p.rare).length,3,'three rare behaviour perks');const offer=perkOffer([],5,'lab');assert.equal(offer.length,3);assert.equal(new Set(offer).size,3);assert.deepEqual(perkOffer([],5,'lab'),offer);
 const owned=RUN_PERKS.slice(0,16).map(p=>p.id),late=perkOffer(owned,5,'x');assert.equal(late.length,2);assert.ok(late.every(id=>!owned.includes(id)));assert.deepEqual(perkOffer(RUN_PERKS.map(p=>p.id),1,'x'),[]);
});
test('perk effects are neutral by default and stack only what was picked',()=>{
 const none=perkEffects([]);assert.deepEqual([none.fireInterval,none.reload,none.damage,none.extraPierce,none.critChance,none.move,none.damageTaken,none.comboWindow],[1,1,1,0,0,1,1,1]);
 const some=perkEffects(['rapid','thick','pierce','momentum']);assert.ok(some.fireInterval<1);assert.equal(some.damageTaken,.85);assert.equal(some.extraPierce,1);assert.equal(some.comboWindow,2);assert.equal(some.damage,1);
});
test('run perks pick, scavenge and round-trip through checkpoints; bad data is rejected',()=>{
 const perks=createRunPerks(),options=perks.offer(9,'storage');assert.equal(perks.offer(9,'other').join(),options.join(),'an open pick is not rerolled');
 assert.equal(perks.choose('nope'),false);assert.equal(perks.choose(options[1]),true);assert.deepEqual(perks.owned,[options[1]]);assert.deepEqual(perks.pending,[]);
 const scav=createRunPerks();scav.offer(1,'a');scav.restore({version:1,owned:['scavenger'],pending:[],kills:0});assert.deepEqual([1,2,3,4,5,6].map(()=>scav.noteKill()),[0,0,4,0,0,4]);
 const saved=perks.serialize(),copy=createRunPerks();assert.equal(copy.restore(saved),true);assert.deepEqual(copy.serialize(),saved);
 const pending=createRunPerks();pending.offer(2,'lab');const again=createRunPerks();assert.equal(again.restore(pending.serialize()),true);assert.equal(again.pending.length,3);
 for(const bad of [{version:2,owned:[],pending:[]},{version:1,owned:['rapid','rapid'],pending:[]},{version:1,owned:['x'],pending:[]},{version:1,owned:['rapid'],pending:['rapid']}])assert.equal(createRunPerks().restore(bad),false);
 assert.equal(createRunPerks().restore(null),true,'old checkpoints have no perks');
});

// --- crits and combo ---
test('a shot through the weak spot always crits; a grazing hit only on the small base chance',()=>{
 const enemy={x:5,z:0,radius:.4};assert.ok(shotOffset({x:0,z:0},{x:1,z:0},enemy)<1e-9);assert.ok(Math.abs(shotOffset({x:0,z:.3},{x:1,z:0},enemy)-.3)<1e-9);
 assert.equal(critHit({offset:0,radius:.4,roll:.99}).crit,true);assert.equal(critHit({offset:.35,radius:.4,roll:.99}).crit,false);
 assert.equal(critHit({offset:.35,radius:.4,roll:.01}).crit,true);assert.equal(critHit({offset:.35,radius:.4,roll:.1,bonusChance:.1}).crit,true,'Keen eye raises the base chance');
 assert.equal(critHit({offset:0,radius:.4,roll:1}).multiplier,CRIT_RULES.multiplier);assert.equal(critHit({offset:0,radius:.4,roll:1,pellet:true}).multiplier,CRIT_RULES.pelletMultiplier);assert.equal(critHit({offset:1,radius:.4,roll:1}).multiplier,1);
});
test('combo rises with quick kills, decays, and pays capped bonus coins at higher tiers',()=>{
 const combo=createCombo();for(let i=0;i<4;i++)combo.kill();assert.equal(combo.multiplier,1);combo.kill();assert.equal(combo.multiplier,1.5);
 assert.equal(combo.update(2.9),false);assert.equal(combo.count,5);assert.equal(combo.update(.2),true);assert.equal(combo.count,0);
 combo.kill(2);assert.equal(combo.update(5),false,'Momentum doubles the window');
 assert.equal(comboMultiplier(25),3);assert.equal(comboBonus(1,3),0);assert.equal(comboBonus(1,5),1);assert.equal(comboBonus(30,25),20);assert.equal(comboBonus(0,25),0);
});
test('combo and elite bonus coins pay once through the reward ledger with normal XP',()=>{
 assert.deepEqual(parseRewardVariant('runner+3'),{variant:'runner',bonus:3});assert.equal(parseRewardVariant('runner+0'),null);assert.equal(parseRewardVariant('runner+21'),null);assert.equal(parseRewardVariant('ghost+1'),null);
 assert.ok(isEnemyRewardVariant('boss+20'));assert.ok(isEnemyRewardVariant('paid'));assert.equal(isEnemyRewardVariant('normal+x'),false);
 const economy=createEconomy({credits:0}),plain=createEconomy({credits:0});
 const result=economy.claimEnemyReward('kill.lab.3','runner+3');plain.claimEnemyReward('kill.lab.3','runner');
 assert.equal(result.amount,plain.state.credits+3);assert.equal(economy.state.credits,plain.state.credits+3);assert.equal(economy.state.xp,plain.state.xp);
 assert.equal(economy.claimEnemyReward('kill.lab.3','runner+3').alreadyClaimed,true);
});

// --- main wiring (source guards for the vm-sliced tests) ---
test('main guards the new run globals inside sliced combat functions',()=>{
 const source=require('node:fs').readFileSync('src/main.js','utf8');
 const shoot=source.slice(source.indexOf('function shoot('),source.indexOf('function applyPlayerDamage('));
 assert.match(shoot,/typeof perkMods==='function'/);assert.match(shoot,/typeof critHit==='function'/);
 const damage=source.slice(source.indexOf('function applyPlayerDamage('),source.indexOf('function beginReload('));assert.match(damage,/typeof perkMods==='function'/);
 assert.match(source,/runConfig\.daily\|\|typeof runPerks==='undefined'\|\|!perkPicker/,'Daily Breach never offers perks');
 assert.match(source,/runPerks:runPerks\.serialize\(\)/);assert.match(source,/runPerks\.restore\(data\.runPerks\?\?null\)/);
});

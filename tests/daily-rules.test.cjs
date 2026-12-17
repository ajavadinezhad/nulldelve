const {test}=require('node:test'),assert=require('node:assert/strict');
const {dailyRules,dailyVariant,blackoutLevel,FOG_SCALE}=require('../src/daily-rules.js');
const {dailyRunUrl,checkpointMatchesOperation}=require('../src/session-rules.js');
const {DIFFICULTY_RULES}=require('../src/difficulty.js');
const {dailyChallenge}=require('../src/daily-breach.js');
const base=DIFFICULTY_RULES.normal;
test('dailyRules scarce-ammo halves reserves and pickups',()=>{
 const r=dailyRules(base,'scarce-ammo');
 assert.equal(r.primaryReserve,base.primaryReserve/2);assert.equal(r.pistolReserve,base.pistolReserve/2);assert.equal(r.pickupScale,.5);assert.ok(Object.isFrozen(r));
 assert.equal(base.pickupScale,undefined);
});
test('dailyRules glass-shell doubles damage and halves hp',()=>{
 const r=dailyRules(base,'glass-shell');assert.equal(r.damage,2);assert.equal(r.hp,base.hp*.5);assert.equal(r.pickupScale,1);
});
test('dailyRules other twists keep base values',()=>{
 for(const id of ['blackout','runner-swarm','thick-fog','heavy-shells']){const r=dailyRules(base,id);assert.deepEqual({...r,pickupScale:undefined},{...base,pickupScale:undefined});assert.equal(r.pickupScale,1);assert.ok(Object.isFrozen(r));}
});
test('dailyVariant runner-swarm',()=>{
 assert.equal(dailyVariant('normal','runner-swarm',0),'runner');assert.equal(dailyVariant('normal','runner-swarm',1),'normal');
 assert.equal(dailyVariant('boss','runner-swarm',0),'boss');assert.equal(dailyVariant('brute','runner-swarm',2),'brute');
});
test('dailyVariant heavy-shells',()=>{
 assert.equal(dailyVariant('normal','heavy-shells',3),'brute');assert.equal(dailyVariant('normal','heavy-shells',5),'sentinel');
 assert.equal(dailyVariant('normal','heavy-shells',0),'normal');assert.equal(dailyVariant('boss','heavy-shells',3),'boss');assert.equal(dailyVariant('runner','heavy-shells',3),'runner');
 assert.equal(dailyVariant('normal','blackout',3),'normal');
});
test('blackoutLevel',()=>{
 assert.equal(blackoutLevel(0),1);assert.equal(blackoutLevel(24.9),1);assert.equal(blackoutLevel(25),.08);assert.equal(blackoutLevel(29.9),.08);assert.equal(blackoutLevel(30),1);assert.equal(blackoutLevel(55,true),.35);
});
test('FOG_SCALE',()=>{assert.equal(FOG_SCALE['thick-fog'],2/3);assert.equal(FOG_SCALE['blackout']??1,1);});
test('dailyRunUrl',()=>{
 const c=dailyChallenge('2026-12-15');
 assert.equal(dailyRunUrl('2026-12-15'),`?mission=campaign&difficulty=normal&operation=${c.operation}&remix=1&daily=2026-12-15&play=1`);
});
test('checkpoint isolation',()=>{
 const camp={mission:'campaign',difficulty:'normal',operation:'a',remix:true},daily={...camp,daily:'2026-12-15'};
 assert.equal(checkpointMatchesOperation({config:camp},camp),true);
 assert.equal(checkpointMatchesOperation({config:daily},daily),true);
 assert.equal(checkpointMatchesOperation({config:daily},camp),false);
 assert.equal(checkpointMatchesOperation({config:camp},daily),false);
 assert.equal(checkpointMatchesOperation({config:daily},{...daily,daily:'2026-12-16'}),false);
});
const {createProgression}=require('../src/progression.js');
function prog(){const doors=Array.from({length:18},()=>({open:false})),enemies=[];return createProgression({doors,enemies,spawnEnemy:(x,z,variant)=>{const e={id:'e'+enemies.length,x,z,variant,hp:2};enemies.push(e);return e;}});}
test('progression applies daily twist to queue and serializes daily',()=>{
 const plain=prog(),p=prog();p.state.daily={day:'2026-12-15',twist:'runner-swarm'};plain.state.daily={day:'2026-12-15',twist:'no-such-twist'};
 for(const q of [plain,p])q.startMission('nest',{x:0,z:0});
 for(const q of [plain,p])q.update({x:85,z:10},.1);
 const qs=q=>{const z=q.state.zones.find(z=>z.id==='nest');return [...z.wave.map(e=>e.variant),...z.queue];};
 const a=qs(plain),b=qs(p);
 assert.ok(a.length>0);assert.equal(b.length,a.length);assert.equal(b.length,64,'daily runs the halved (fun pass) Nest horde');
 let changed=0;
 for(let i=0;i<a.length;i++){
  if(a[i]==='normal'&&i%2===0){assert.equal(b[i],'runner',`index ${i}`);changed++;}
  else assert.equal(b[i],a[i],`index ${i} must be untouched`);
 }
 assert.ok(changed>0,'at least one normal variant must change');
 assert.deepEqual(p.serializeState().daily,{day:'2026-12-15',twist:'runner-swarm'});
 assert.equal(prog().serializeState().daily,null);
});
test('restoreState validates daily',()=>{
 const src=prog();src.state.daily={day:'2026-12-15',twist:'glass-shell'};
 const snap=src.serializeState(),ok=prog();assert.equal(ok.restoreState(snap,new Map()),true);assert.deepEqual(ok.state.daily,{day:'2026-12-15',twist:'glass-shell'});
 for(const bad of [{day:'x',twist:'glass-shell'},{day:'2026-12-15',twist:'nope'},'str',undefined]){const o=prog();assert.equal(o.restoreState({...snap,daily:bad},new Map()),true);assert.equal(o.state.daily,null);}
});
test('twist id list matches DAILY_TWISTS',()=>{
 const {DAILY_TWIST_IDS}=require('../src/daily-rules.js'),{DAILY_TWISTS}=require('../src/daily-breach.js');
 assert.deepEqual([...DAILY_TWIST_IDS],DAILY_TWISTS.map(t=>t.id));
});

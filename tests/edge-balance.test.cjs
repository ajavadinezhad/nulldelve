const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('fs');
const {roundsWorth,CHEST_AMMO_UNITS}=require('../src/loot.js');
const {fieldGun,fieldGunDrop,fieldGunPlanned,FIELD_GUN_IDS,FIELD_RESERVE_UNITS}=require('../src/run-guns.js');
const {primaryWeapon}=require('../src/arsenal.js');
const hive=require('../src/hive-spread.js');
const units=g=>(g.baseDamage??1)*(g.pellets??1);

test('chest ammo is the same firepower for every gun, not two magazines of whatever you carry',()=>{
 for(const id of ['carbine','smg','shotgun','marksman','orison','lancet','mantis','lmg']){
  const gun=primaryWeapon(id),given=roundsWorth(gun,CHEST_AMMO_UNITS)*units(gun);
  assert.ok(given>=CHEST_AMMO_UNITS*.85&&given<=CHEST_AMMO_UNITS*1.2,`${id}: ${given} damage units`);
 }
 assert.equal(roundsWorth(primaryWeapon('carbine'),CHEST_AMMO_UNITS),64);
 assert.equal(roundsWorth({baseDamage:0},10),10,'a broken gun still gets rounds');
});

test('field guns arrive with a fair reserve: never starved, never a mountain',()=>{
 for(const id of FIELD_GUN_IDS){const g=fieldGun(id),total=(g.reserve+g.capacity)*units(g)+(g.explosive?g.reserve*g.explosive.damage:0);
  assert.ok(g.reserve>=g.capacity,`${id} has at least a spare magazine`);
  assert.ok(total>=80&&total<=260,`${id}: ${total} damage units`);}
 assert.equal(FIELD_RESERVE_UNITS,130);
});

test('Hive Spread plans weapon cases: one for short operations, two for long ones, never zero',()=>{
 for(const total of [3,4,5,6,8])for(let seed=1;seed<200;seed++){
  const hits=Array.from({length:total},(_,i)=>fieldGunPlanned(seed,i,total)).filter(Boolean).length;
  assert.equal(hits,total>=6?2:1,`seed ${seed}, ${total} chests`);
 }
 assert.equal(fieldGunPlanned(1,5,3),false);assert.equal(fieldGunPlanned(1,-1,3),false);
 // With a plan the drop follows it; without one the old one-in-three roll stays.
 const seed=17,total=4,planned=Array.from({length:total},(_,i)=>fieldGunDrop(seed,'room'+i,{stage:3,plan:{index:i,total}}));
 assert.equal(planned.filter(Boolean).length,1);
});

test('route guidance survives links through open corridors (no door index)',()=>{
 for(const op of hive.HIVE_STAGES){const c=hive.hiveConfig(op);
  for(const a of c.rooms)for(const b of c.rooms){if(a.id===b.id)continue;const route=hive.hiveRoute(c,a.id,b.id);if(!route)continue;
   const next=hive.hiveNextRoom(c,a.id,b.id);assert.ok(next&&c.rooms.some(r=>r.id===next),`${op} ${a.id}->${b.id}`);
   assert.ok(c.links.some(([x,y])=>(x===a.id&&y===next)||(y===a.id&&x===next)),`${op}: first hop ${next} touches ${a.id}`);}}
});

test('no objective is stranded by an empty gun or a missing fire item',()=>{
 const main=fs.readFileSync('src/main.js','utf8'),world=fs.readFileSync('src/hive-world.js','utf8');
 assert.match(main,/function updateEmptyGunSupply/,'every gun dry -> an emergency ammo drop');
 assert.match(main,/hiveWorld\?\.melee\(player\.x,player\.z/,'the knife hits nests and the open Heart');
 assert.match(main,/hiveWorld\.fireTargets\(\)/,'ground fire reaches nests');
 assert.match(world,/function fireTargets/);
 const {NEST_BURN}=require('../src/hive-world.js');
 // One incendiary (5.5 s at a 0.6 s tick = 9 ticks) burns any first-generation nest of the first operations.
 assert.ok(9*NEST_BURN>=hive.hiveConfig('command').nestHp);
});

test('the Overdrive lesson no longer says it spends a frag grenade',()=>{
 const text=fs.readFileSync('src/onboarding.js','utf8');
 assert.doesNotMatch(text,/remote blast uses one frag grenade/);
 assert.doesNotMatch(text,/demolition'\|\|c\.items\?\.grenade>0/);
});

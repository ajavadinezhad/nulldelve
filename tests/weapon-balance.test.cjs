const {test}=require('node:test'),assert=require('node:assert/strict');
const {PRIMARY_WEAPONS,primaryWeapon,shotDirections,primaryReserve}=require('../src/arsenal.js');
const {ROACH_VARIANTS}=require('../src/roach.js');
const {DIFFICULTY_RULES}=require('../src/difficulty.js');
const {createEconomy}=require('../src/economy.js');
// Same ray/circle condition as the live hit test, without assuming every pellet connects.
function pelletHits(weapon,distance,radius){return shotDirections(1,0,weapon).filter(ray=>Math.abs(ray.z*distance)<=radius+.12).length;}
test('catalog keeps finite kill budgets for every enemy and difficulty without making heavy mutations one-shot fodder',()=>{for(const gun of PRIMARY_WEAPONS)for(const rule of Object.values(DIFFICULTY_RULES))for(const [variant,enemy]of Object.entries(ROACH_VARIANTS)){const hits=pelletHits(gun,3,enemy.radius),hp=Math.ceil(enemy.hp*rule.hp),shots=Math.ceil(hp/(gun.baseDamage*hits));assert.ok(Number.isInteger(shots)&&shots>0,gun.id+':'+variant);if(variant==='boss'||variant==='sentinel'&&rule.hp>=1)assert.ok(shots>=2,gun.id+':'+variant);assert.ok(Number.isSafeInteger(gun.capacity+primaryReserve(gun.id)));}});
test('new weapon upgrade effects survive economy restore and match the stats used by shop and combat',()=>{for(const id of ['orison','lancet']){const gun=primaryWeapon(id),economy=createEconomy({credits:3000});for(const upgrade of ['damage','magazine','reload'])assert.equal(economy.purchase(id+'.'+upgrade).ok,true);const base={damage:gun.baseDamage,capacity:gun.capacity,reload:gun.reload,interval:gun.interval},live=economy.stats(id,base),restored=createEconomy(economy.serialize()).stats(id,base);assert.deepEqual(restored,live);assert.equal(live.damage,gun.baseDamage+(id==='lancet'?1.5:.75));assert.equal(live.capacity,gun.capacity+(id==='lancet'?2:3));assert.ok(live.reload<gun.reload);assert.equal(economy.stats(id==='lancet'?'orison':'lancet',base).damage,gun.baseDamage);}});

// Full magazine from the first shot through reload, including burst follow-ups.
function sustainedDamage(gun,hits=1){const burst=gun.burstCount??1,groups=Math.ceil(gun.capacity/burst),lastRounds=gun.capacity-(groups-1)*burst;const firing=(groups-1)*gun.interval+(lastRounds-1)*(gun.burstInterval??gun.interval);return gun.capacity*gun.baseDamage*hits/(firing+gun.reload);}
test('specialist purchases provide distinct useful combat lanes without universally replacing the starter',()=>{
 const starter=primaryWeapon('carbine'),burst=primaryWeapon('orison'),piercer=primaryWeapon('lancet'),dmr=primaryWeapon('marksman');
 assert.ok(sustainedDamage(burst)>=sustainedDamage(starter)*.95,'burst recovery must not erase its practical sustained output');assert.ok(burst.range>starter.range);assert.ok(burst.burstInterval<starter.interval,'three-round delivery remains its close pressure advantage');
 assert.ok(sustainedDamage(primaryWeapon('lmg'))>sustainedDamage(starter));assert.ok(primaryWeapon('mantis').baseDamage>piercer.baseDamage&&piercer.baseDamage>=dmr.baseDamage&&dmr.baseDamage>starter.baseDamage,'later precision guns hit harder per shot');
 assert.ok(sustainedDamage(piercer)*(1+piercer.pierceMultiplier)>sustainedDamage(dmr),'aligned-target penetration repays its single-target deficit');assert.ok(sustainedDamage(piercer)<sustainedDamage(dmr));
});

const {test}=require('node:test'),assert=require('node:assert/strict');
const {levelBonuses}=require('../src/player-level.js');
const {trackBonuses,SKILL_BRANCHES}=require('../src/field-skills.js');
const {operatorMoveSpeed}=require('../src/combat-movement.js');
test('levels add 5 health and 3% damage each, capped',()=>{
 assert.deepEqual(levelBonuses(1),{bonusHp:0,damageMultiplier:1});
 const six=levelBonuses(6);assert.equal(six.bonusHp,25);assert.ok(Math.abs(six.damageMultiplier-1.15)<1e-9);
 assert.deepEqual(levelBonuses(60),{bonusHp:100,damageMultiplier:1.45});
 assert.deepEqual(levelBonuses(NaN),{bonusHp:0,damageMultiplier:1});
});
test('skill tracks are Toughness, Mobility and Firepower and each node adds raw power',()=>{
 assert.deepEqual(SKILL_BRANCHES.map(b=>b.name),['Toughness','Mobility','Firepower']);
 const all=trackBonuses(['medic','surgeon','plating','triage','sealant','runner','pathfinder','demolition','ordnance']);
 assert.equal(all.bonusHp,40);assert.ok(Math.abs(all.moveMultiplier-1.06)<1e-9);assert.ok(Math.abs(all.damageMultiplier-1.1)<1e-9);
 assert.deepEqual(trackBonuses(),{toughness:0,mobility:0,firepower:0,bonusHp:0,moveMultiplier:1,damageMultiplier:1});
});
test('mobility track speeds walking and sprinting but stays bounded',()=>{
 assert.equal(operatorMoveSpeed({}),4);assert.ok(Math.abs(operatorMoveSpeed({moveMultiplier:1.06})-4.24)<1e-9);assert.ok(Math.abs(operatorMoveSpeed({moveMultiplier:3})-4.48)<1e-9);assert.equal(operatorMoveSpeed({grabbed:true,moveMultiplier:1.1}),2.4);
});
test('rank picks replaced passive level and track bonuses: base health, damage and speed stay flat, Daily gets no rank kit',()=>{
 const s=require('node:fs').readFileSync('src/main.js','utf8');
 assert.match(s,/function operatorBonuses\(\)\{return \{maxHp:100,damageMultiplier:1,moveMultiplier:1\};\}/);
 assert.ok(!/levelBonuses\(|trackBonuses\(/.test(s),'main no longer applies the old % bonuses');
 assert.match(s,/function rankKit\(\)\{try\{return rankEffects\(campaignProfile\.state\.picks,\{daily:/);
 assert.match(s,/stats\.damage\*=\(typeof operatorBonuses==='function'/);
 assert.match(s,/moveMultiplier:\(typeof operatorBonuses==='function'/);
 assert.match(s,/const player=\{x:7,z:29,hp:\(typeof operatorBonuses/);
});
test('upgrade stars change the gun: bronze at 3, silver at 6, gold with a muzzle ring at 9',()=>{
 const {weapon,applyUpgradeLook,upgradeLookTier}=require('../src/weapons.js');
 assert.deepEqual([0,2,3,5,6,8,9].map(upgradeLookTier),[null,null,'bronze','bronze','silver','silver','gold']);
 const stock=weapon('lmg'),plain=stock.children.length;applyUpgradeLook(stock,0);assert.equal(stock.children.length,plain);assert.equal(stock.getObjectByName('upgrade-look'),undefined);
 const gold=applyUpgradeLook(weapon('lmg'),9);assert.equal(gold.userData.upgradeTier,'gold');assert.equal(gold.getObjectByName('upgrade-look').children.length,4);
 applyUpgradeLook(gold,3);assert.equal(gold.userData.upgradeTier,'bronze');assert.equal(gold.children.filter(c=>c.name==='upgrade-look').length,1);assert.equal(gold.getObjectByName('upgrade-look').children.length,3);
});

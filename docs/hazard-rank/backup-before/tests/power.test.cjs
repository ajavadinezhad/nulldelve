const {test}=require('node:test'),assert=require('node:assert/strict');
const {operatorPower,REQUIRED_POWER,powerStatus,GUN_POWER}=require('../src/power.js');
test('power adds gun, its upgrades, level and learned skills',()=>{
 assert.equal(operatorPower({primary:'carbine'}),10);
 assert.equal(operatorPower({primary:'lmg',upgrades:{damage:3,magazine:3,reload:3}}),72);
 assert.equal(operatorPower({primary:'carbine',level:6}),20);
 assert.equal(operatorPower({primary:'carbine',learned:['medic','surgeon','plating','triage','sealant']}),25);
 assert.equal(operatorPower({primary:'kestrel'}),10);
 assert.equal(operatorPower({primary:'carbine',upgrades:{damage:9,magazine:-4}}),22);
 assert.equal(operatorPower({}),10);
});
test('every operation asks for more power, ending at 56',()=>{
 const ids=['breach','command','research','containment','nest','hospital','freight','signal'];
 assert.deepEqual(ids.map(id=>REQUIRED_POWER[id]),[10,16,22,28,35,42,49,56]);
 assert.deepEqual(Object.keys(GUN_POWER),['carbine','smg','shotgun','marksman','orison','lancet','mantis','lmg']);
});
test('ready at the requirement, risky from 80 percent, danger below',()=>{
 assert.equal(powerStatus(66,66),'ready');assert.equal(powerStatus(53,66),'risky');assert.equal(powerStatus(52,66),'danger');assert.equal(powerStatus(NaN,10),'danger');
});

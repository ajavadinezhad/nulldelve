const {test}=require('node:test'),assert=require('node:assert/strict');
const hive=require('../src/hive-spread.js');

test('fixing machines cracks the Heart shield up to three times and never kills it',()=>{
 const s=hive.createHiveState('breach'),max=s.heart.maxHp;
 for(let i=1;i<=hive.HEART_CRACKS;i++){const r=hive.crackHeart(s);assert.equal(r.cracked,true);assert.equal(s.cracks,i);}
 assert.equal(s.heart.hp,max-hive.HEART_CRACKS*Math.round(max*hive.HEART_CRACK_SHARE));
 assert.equal(hive.crackHeart(s).cracked,false,'no fourth crack');
 assert.equal(hive.heartSealed(s),true,'cracks do not open the membrane: the nests still have to burn');
 const tiny=hive.createHiveState('breach');tiny.heart.hp=2;hive.crackHeart(tiny);assert.equal(tiny.heart.hp,1);assert.equal(tiny.heartDown,false);
 const down=hive.createHiveState('breach');down.heartDown=true;assert.equal(hive.crackHeart(down).cracked,false);
});

test('saved cracks survive a checkpoint and bad values are rejected',()=>{
 const s=hive.createHiveState('command');hive.crackHeart(s);hive.crackHeart(s);
 const back=hive.restoreHive(hive.serializeHive(s));assert.equal(back.cracks,2);assert.equal(back.heart.hp,s.heart.hp);
 const old=hive.serializeHive(hive.createHiveState('command'));delete old.cracks;assert.ok(hive.restoreHive(old),'old saves without cracks still load');
 for(const bad of [-1,4,1.5,'2']){const d=hive.serializeHive(s);d.cracks=bad;assert.equal(hive.restoreHive(d),null,String(bad));}
});


// ---- Puzzle audit: Hive Spread keeps one real puzzle per operation and hides the rest. ----
const {createProgression}=require('../src/progression.js');
const {deployCampaignOperation}=require('../src/campaign-operations.js');
const {WORLD_DOOR_COUNT}=require('../src/world-layout.js');
const {createPressurePuzzle}=require('../src/pressure-puzzle.js');
const {hiveKeepsDevice,deviceInPlay}=require('../src/hive-puzzles.js');
function deployed(op,{hiveSpread=true}={}){
 const doors=Array.from({length:WORLD_DOOR_COUNT},()=>({x:0,z:0,open:false,axis:'x'})),enemies=[];
 const progression=createProgression({doors,enemies,spawnEnemy:(x,z,variant)=>{const e={id:'e'+(enemies.length+1),x,z,hp:2,variant};enemies.push(e);return e;},actionRooms:true,hiveSpread,seed:7});
 const player={x:0,z:0};deployCampaignOperation(op,{player,puzzle:createPressurePuzzle(),progression,doors});progression.refreshLocks();
 return {progression,player};
}
test('Hive Spread campaign runs have no puzzle machines at all; other modes keep them',()=>{
 for(const op of ['breach','command','research','containment','nest','hospital','freight','signal','canteen','dormitory','office']){
  const {progression}=deployed(op);assert.deepEqual(progression.state.devices.filter(d=>deviceInPlay(d,progression.state)).map(d=>d.id),[],op);
 }
 const {progression}=deployed('breach',{hiveSpread:false});
 assert.equal(progression.state.devices.every(d=>deviceInPlay(d,progression.state)),true,'without Hive Spread nothing is hidden');
});
test('hidden machines give no panel or prompt',()=>{
 for(const [op,match] of [['breach',d=>d.kind==='glyph'],['research',d=>d.kind==='power'],['hospital',d=>d.task==='hospitalSterile'],['signal',d=>d.task==='signalLoad']]){
  const {progression,player}=deployed(op);const d=progression.state.devices.find(match);Object.assign(player,{x:d.x,z:d.z});
  assert.equal(progression.settingsPanel(player),null,op);assert.ok(!/E ·/.test(progression.getPrompt?.(player)??''),op);
 }
});

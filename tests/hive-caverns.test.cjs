const test=require('node:test');const assert=require('node:assert');
const load=()=>import('../tools/cavern-check.mjs');
test('linked caverns only turn wall into floor, stay inside each level and keep rooms apart',async()=>{
 const {checkAll}=await load();
 for(const r of await checkAll()){
  assert.equal(r.leaks,0,r.op+' leaks into floor it could not reach before');
  assert.equal(r.walled,0,r.op+' turned floor into wall');
  assert.equal(r.roomCut,0,r.op+' carved inside a room outline');
  assert.ok(r.carved>150,r.op+' carved too little to read as caves ('+r.carved+')');
  assert.ok(r.deterministic,r.op+' carves differently on a second run');
 }
});

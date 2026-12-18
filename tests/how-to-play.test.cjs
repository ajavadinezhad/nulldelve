const {test}=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.join(__dirname,'..');
const words=s=>s.split(/\s+/).filter(w=>/[a-z0-9]/i.test(w)).length;
const load=()=>import(pathToFileURL(path.join(root,'src/how-to-play.js')).href);
function memoryStorage(){const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};}
test('every manual page draws a picture and short captions on phone and desktop',async()=>{
 const {MANUAL_PAGES,manualPage}=await load();
 const ids=MANUAL_PAGES.map(p=>p.id);
 for(const want of ['controls','goal','grenade','fight','perks','base'])assert.ok(ids.includes(want),want);
 for(const id of ids)for(const touch of [true,false]){
  const page=manualPage(id,{touch});
  assert.match(page.scene,/^<svg /,`${id} has a scene`);
  assert.ok(page.tiles.length>=3,`${id} has picture tiles`);
  for(const t of page.tiles){assert.match(t.art,/^<svg /);assert.ok(words(t.caption)<=4,`${id}: "${t.caption}" stays short`);assert.ok(words(t.sub)<=4,`${id}: "${t.sub}" stays short`);}
 }
 assert.equal(manualPage('nope'),null);
});
test('desktop controls follow the player\'s key bindings',async()=>{
 const {manualPage}=await load();
 const page=manualPage('controls',{touch:false,bindings:{grenade:'KeyZ'}});
 assert.ok(page.tiles.some(t=>t.caption==='Hold grenade'&&t.art.includes('>Z<')),'rebound grenade key shown');
});
test('the manual teaches the newer features',async()=>{
 const {manualPage}=await load();
 const all=['controls','goal','grenade','fight','perks','base'].flatMap(id=>[true,false].map(touch=>manualPage(id,{touch}))).map(p=>p.tiles.map(t=>t.caption+' '+t.sub).join(' ')).join(' ').toLowerCase();
 for(const word of ['nest','goo','fix machines','heart','slow','pick 1 of 3','career','horde','right thumb','left thumb'])assert.ok(all.includes(word),word);
});
test('briefings show once per device',async()=>{
 const {briefingDue,markBriefing,BRIEFINGS}=await load();const s=memoryStorage();
 assert.deepEqual(BRIEFINGS.hive,['goal','grenade','perks']);
 assert.equal(briefingDue(s,'hive'),true);markBriefing(s,'hive');assert.equal(briefingDue(s,'hive'),false);assert.equal(briefingDue(s,'base'),true);
 assert.equal(briefingDue(s,'unknown'),false);
 s.setItem('nulldelve.manual.v1','{bad json');assert.equal(briefingDue(s,'base'),true,'corrupt data is ignored');
});

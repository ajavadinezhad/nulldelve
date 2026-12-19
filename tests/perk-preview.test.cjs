const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const root=path.join(__dirname,'..');
/** Records calls so scenes can run without a real canvas. */
function fakeContext(){const calls={fillText:[]};const noop=()=>{};return new Proxy({calls,measureText:s=>({width:String(s).length*5}),fillText:(s)=>calls.fillText.push(String(s))},{get(target,key){if(key in target)return target[key];return noop;},set(){return true;}});}
test('every perk and evolution has an animated preview that draws without errors',async()=>{
 const perks=await import(pathToFileURL(path.join(root,'src/run-perks.js')).href);
 const preview=await import(pathToFileURL(path.join(root,'src/perk-preview.js')).href);
 const ids=[...perks.RUN_PERKS,...perks.PERK_EVOLUTIONS].map(p=>p.id);
 assert.deepEqual(Object.keys(preview.PERK_PREVIEWS).sort(),[...ids].sort(),'one preview per perk, no extras');
 for(const id of ids)for(const t of [0,.3,.9,1.7,2.6,9.4,preview.perkStillTime(id)]){const g=fakeContext();assert.equal(preview.drawPerkPreview(g,id,t),true,`${id} @ ${t}`);assert.ok(g.calls.fillText.length>0,`${id} labels itself`);}
 assert.equal(preview.drawPerkPreview(fakeContext(),'nope',0),false);
});
test('preview player animates, freezes for reduced motion, and stops when closed',async()=>{
 const {createPerkPreviewPlayer}=await import(pathToFileURL(path.join(root,'src/perk-preview.js')).href);
 const made=[];globalThis.document={createElement:()=>{const el={dataset:{},width:0,height:0,setAttribute(){},getContext:()=>fakeContext()};made.push(el);return el;}};
 try{let queued=0,cancelled=0;const player=createPerkPreviewPlayer({raf:()=>++queued,cancel:()=>cancelled++,now:()=>0});
  const canvas=player.create('rapid');assert.equal(canvas.className,'perk-preview');assert.equal(canvas.dataset.perk,'rapid');
  player.play();assert.equal(queued,1,'animation loop started');player.stop();assert.equal(cancelled,1);assert.equal(player.size,0);
  const still=createPerkPreviewPlayer({still:()=>true,raf:()=>++queued});still.create('arc');still.play();assert.equal(queued,1,'reduced motion draws one frame, no loop');
 }finally{delete globalThis.document;}
});
test('perk picker cards show the preview and keep the name, icon and text',()=>{
 const source=fs.readFileSync(path.join(root,'src/perk-picker.js'),'utf8');
 assert.match(source,/import \{createPerkPreviewPlayer\} from '\.\/perk-preview\.js\?v=/);
 assert.match(source,/button\.append\(key,preview,name,text\)/);
 assert.match(source,/function close\(\)\{[^}]*previews\.stop\(\)/,'closing the picker stops the animation');
 assert.match(source,/reduced-effects/,'respects the Reduced effects setting');
});

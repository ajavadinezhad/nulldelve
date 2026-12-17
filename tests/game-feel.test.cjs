const {test}=require('node:test'),assert=require('node:assert/strict');
const {createCameraShake,createHitStop,effectBudget}=require('../src/game-feel.js');
test('camera shake clamps trauma, stays bounded and settles within a second',()=>{
 let n=0;const shake=createCameraShake({random:()=>((n++*37)%100)/100});
 shake.add(5);assert.equal(shake.trauma(),1);
 let peak=0;for(let i=0;i<60;i++){const o=shake.update(1/60);peak=Math.max(peak,Math.hypot(o.x,o.z));}
 assert.ok(peak>0.05&&peak<=.45,'peak '+peak);assert.equal(shake.trauma(),0);
 const rest=shake.update(1/60);assert.equal(rest.x,0);assert.equal(rest.z,0);
});
test('disabled shake and paused frames never move the camera',()=>{
 const shake=createCameraShake();shake.setEnabled(false);shake.add(1);assert.deepEqual(shake.update(.016),{x:0,z:0});
 shake.setEnabled(true);shake.add(.6);const before=shake.trauma();assert.deepEqual(shake.update(0),{x:0,z:0});assert.equal(shake.trauma(),before);
 shake.reset();assert.equal(shake.trauma(),0);
});
test('hit-stop holds the simulation briefly, then releases full frames',()=>{
 const stop=createHitStop();stop.trigger(.05);
 assert.equal(stop.consume(.016),0);assert.equal(stop.consume(.016),0);assert.equal(stop.consume(.016),0);
 assert.ok(Math.abs(stop.consume(.016)-.014)<1e-9);assert.equal(stop.consume(.016),.016);
});
test('rapid kills cannot stack hit-stop into a stutter',()=>{
 const stop=createHitStop({maxPerSecond:.12});let held=0;
 let stops=0,was=false;for(let i=0;i<180;i++){stop.trigger(.07);const e=1/60,run=stop.consume(e);held+=e-run;const now=run<e;if(now&&!was)stops++;was=now;}
 assert.ok(held<=.12*3+.12,'held '+held);assert.ok(stops<=10,'stops '+stops);
 const off=createHitStop();off.setEnabled(false);off.trigger(.07);assert.equal(off.consume(.016),.016);
 const single=createHitStop();single.trigger(1);let total=0;for(let i=0;i<30;i++)total+=.016-single.consume(.016);assert.ok(total<=.0701);
});
test('effect budgets scale with quality',()=>{
 assert.deepEqual(effectBudget('low'),{particles:48,corpses:8,lights:0});
 assert.deepEqual(effectBudget("medium"),{particles:96,corpses:18,lights:0});
 assert.deepEqual(effectBudget('high'),{particles:160,corpses:30,lights:2});
 assert.deepEqual(effectBudget('nonsense'),effectBudget('medium'));
});
const THREE=require('../vendor/three.module.js');
const {createRoach,animateRoach,flashRoach,poseRoachDeath,clearRoachFlash}=require('../src/roach.js');
test('a hit roach flashes and kicks back, then returns to its own materials',()=>{
 const scene=new THREE.Scene(),roach=createRoach(scene,'brute');
 const before=[];roach.traverse(m=>{if(m.isMesh)before.push([m,m.material]);});
 flashRoach(roach,1);animateRoach(roach,1/60);
 assert.ok(before.some(([m,mat])=>m.material!==mat),'flash swaps materials');
 assert.ok(roach.userData.body.position.z>0,'body kicked backward');
 for(let i=0;i<12;i++)animateRoach(roach,1/60);
 assert.ok(before.every(([m,mat])=>m.material===mat),'materials restored');
 flashRoach(roach);clearRoachFlash(roach);assert.ok(before.every(([m,mat])=>m.material===mat));
});
test('death pose flips the roach, curls its legs and hides attack telegraphs',()=>{
 const scene=new THREE.Scene(),roach=createRoach(scene,'charger');roach.userData.chargeTelegraph.visible=true;
 flashRoach(roach);poseRoachDeath(roach,1);
 assert.ok(Math.abs(Math.abs(roach.userData.body.rotation.z)-Math.PI)<.01);
 assert.equal(roach.userData.chargeTelegraph.visible,false);
 const flashed=[];roach.traverse(m=>{if(m.isMesh&&m.material.userData?.roachFlash)flashed.push(m);});assert.equal(flashed.length,0);
 assert.ok(roach.userData.legs.every(l=>Math.abs(l.group.rotation.z)>.5));
});
const {createCorpses}=require('../src/roach-death.js');
test('corpses play out, respect their limit and leave the scene',()=>{
 const scene=new THREE.Scene(),corpses=createCorpses(scene);corpses.setLimit(3);
 const roaches=[];for(let i=0;i<5;i++){const r=createRoach(scene,'normal');roaches.push(r);corpses.add(r,{x:i,z:0,floor:0});}
 assert.equal(corpses.count(),3);assert.ok(!scene.children.includes(roaches[0])&&!scene.children.includes(roaches[1]));
 corpses.update(.5);assert.ok(Math.abs(Math.abs(roaches[4].userData.body.rotation.z)-Math.PI)<.01);
 for(let i=0;i<100;i++)corpses.update(.1);assert.equal(corpses.count(),0);assert.equal(scene.children.length,0);
 const r=createRoach(scene,'boss');corpses.add(r,{x:0,z:0,floor:0});corpses.clear();assert.equal(corpses.count(),0);assert.equal(scene.children.length,0);
 corpses.setLimit(0);corpses.add(createRoach(scene,'normal'),{x:0,z:0});assert.equal(scene.children.length,0);
});
const {createExplosions}=require('../src/explosion.js');
test('layered explosions report their blast, then fully clean up',()=>{
 const scene=new THREE.Scene(),blasts=[];const fx=createExplosions(scene,{onBurst:b=>blasts.push(b)});
 fx.burst(4,5,3);fx.burst(1,1);assert.equal(blasts.length,2);assert.deepEqual(blasts[0],{x:4,z:5,radius:3});
 assert.ok(scene.children.length>=20);
 for(let i=0;i<130;i++)fx.update(.1);assert.equal(scene.children.length,0);assert.equal(fx.count(),0);
 fx.setDetail(.4);fx.burst(0,0,2);const low=fx.count();fx.clear();fx.setDetail(1.4);fx.burst(0,0,2);assert.ok(fx.count()>low);fx.clear();assert.equal(scene.children.length,0);
});
const {createCombatFeel}=require('../src/combat-feel.js');
test('combat feel keeps a seen kill as a corpse and stays inert with reduced effects',()=>{
 const scene=new THREE.Scene(),sounds=[],bursts=[];
 const feel=createCombatFeel({scene,audio:{kill:v=>sounds.push(v)},combatEffects:{deathBurst:(...a)=>bursts.push(a),setBudget:()=>{}},document:null});
 feel.applySettings({quality:'medium'});
 const enemy={x:2,z:3,variant:'boss',mesh:createRoach(scene,'boss')};
 assert.equal(feel.kill(enemy),true);assert.equal(feel.kill(enemy),false);assert.deepEqual(sounds,['boss']);assert.equal(bursts.length,1);assert.equal(feel.corpseCount(),1);
 assert.ok(feel.consume(.016)<.016,'hit-stop holds the frame');
 let moved=false;for(let i=0;i<5;i++){const o=feel.cameraOffset(1/60);if(o.x||o.z)moved=true;}assert.ok(moved);
 feel.applySettings({quality:"high"});const lights=scene.children.filter(c=>c.isPointLight);assert.equal(lights.length,2);
 feel.clear();assert.equal(feel.corpseCount(),0);
 feel.applySettings({quality:'high',reducedEffects:true});
 const other={x:0,z:0,variant:'normal',mesh:createRoach(scene,'normal')};assert.equal(feel.kill(other),false);assert.equal(feel.consume(.016),.016);
 feel.hurt(30);feel.explosion({x:0,z:0,radius:3},{x:0,z:0});assert.deepEqual(feel.cameraOffset(.016),{x:0,z:0});
 assert.ok(scene.children.filter(c=>c.isPointLight).every(l=>!l.visible));
});
test('heartbeat plays only at low health and combat swells the ambience',()=>{
 const calls={beat:0,hit:0,intensity:[]};const scene=new THREE.Scene();
 const feel=createCombatFeel({scene,audio:{heartbeat:()=>calls.beat++,hit:()=>calls.hit++,setIntensity:v=>calls.intensity.push(v)},document:null});
 for(let i=0;i<120;i++)feel.pulse(1/60,{hpRatio:.8,combat:false});assert.equal(calls.beat,0);
 for(let i=0;i<120;i++)feel.pulse(1/60,{hpRatio:.1,combat:true});assert.ok(calls.beat>=2&&calls.beat<=3,'beats '+calls.beat);
 assert.ok(calls.intensity.at(-1)>.9);
 for(let i=0;i<600;i++)feel.pulse(1/60,{hpRatio:1,combat:false});assert.ok(calls.intensity.at(-1)<.05);
 feel.pulse(0,{hpRatio:.1});feel.hit({variant:'brute',mesh:createRoach(scene,'brute')});assert.equal(calls.hit,1);
});
test('every weapon family gets a layered, bounded gunshot and new cues are safe while paused',async()=>{
 const {createGameAudio}=await import('../src/audio.js');const nodes=[];
 class P{constructor(){this.value=0;}setValueAtTime(v){this.value=v;}linearRampToValueAtTime(){}exponentialRampToValueAtTime(){}cancelScheduledValues(){}setTargetAtTime(v){this.value=v;}}
 class N{constructor(kind){this.kind=kind;this.gain=new P();this.frequency=new P();this.Q=new P();this.pan=new P();nodes.push(this);}connect(){}disconnect(){this.disconnected=true;}start(){this.started=true;}stop(){}}
 class C{constructor(){this.state='running';this.currentTime=0;this.sampleRate=8000;}createGain(){return new N('gain');}createOscillator(){return new N('osc');}createBufferSource(){return new N('source');}createBiquadFilter(){return new N('filter');}createStereoPanner(){return new N('panner');}createBuffer(c,l){return {getChannelData:()=>new Float32Array(l)};}async resume(){}async close(){}}
 const audio=createGameAudio({AudioContext:C});await audio.unlock();
 for(const type of ['pistol','rifle','carbine','lmg','marksman','shotgun','hush','scattergun','kestrel','mantis','jackal','vesper','lancet','orison','unknown']){const before=nodes.length;audio.shot(type);assert.ok(nodes.length>before,type);}
 audio.hit(true);audio.kill('boss');audio.setIntensity(1);audio.setPaused(true);const count=nodes.length;audio.hit();audio.heartbeat();audio.kill();assert.equal(nodes.length,count);audio.dispose();
});

const {test}=require('node:test'),assert=require('node:assert/strict'),THREE=require('../vendor/three.module.js');
const {createMoodLighting,poolSpots,moodIntensity,MOOD}=require('../src/mood-lighting.js');
test('pools sit on floor tiles, one per room and two in big rooms',()=>{
 const spots=poolSpots([{x:2,z:4,w:12,h:12},{x:20,z:4,w:6,h:6},{x:40,z:4,w:6,h:6}],(x,z)=>x<40);
 assert.equal(spots.length,3);assert.ok(spots.every(s=>s.radius>=1.8&&s.radius<=4.2));
 assert.deepEqual(poolSpots([null,{x:1}],()=>true),[]);
});
test('mood lighting darkens the base light, follows the operator and scales with quality',()=>{
 assert.ok(moodIntensity(2.6,'sun')<2.6*.6);assert.ok(moodIntensity(1.6,'ambient')<1.6);assert.equal(moodIntensity(NaN,'sun'),0);
 const scene=new THREE.Scene(),renderer={};const mood=createMoodLighting({scene,renderer,rooms:[{x:0,z:0,w:12,h:12},{x:20,z:0,w:8,h:8}],isFloor:()=>true});
 assert.equal(renderer.toneMapping,THREE.ACESFilmicToneMapping);assert.equal(renderer.toneMappingExposure,MOOD.exposure);
 const light=scene.children.find(c=>c.isPointLight);mood.update(.016,{x:5,z:6,floor:.5});assert.deepEqual([light.position.x,light.position.y,light.position.z],[5,6.5,6]);
 mood.applyQuality('low');assert.equal(light.visible,false);mood.applyQuality('high');assert.equal(light.visible,true);assert.equal(light.intensity,MOOD.playerLight.high);
 for(let i=0;i<200;i++)mood.update(.05,{x:0,z:0});
 mood.setTint(0x88ccff);mood.dispose();assert.equal(scene.children.length,0);
});

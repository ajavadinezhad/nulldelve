const {test}=require('node:test'),assert=require('node:assert/strict');
test('guide arrow: floor chevron faces the waypoint and hides at the target or without one',async()=>{
 const THREE=await import('../vendor/three.module.js'),{createGuideArrow,GUIDE_RULES}=await import('../src/guide-arrow.js');
 const scene=new THREE.Scene(),arrow=createGuideArrow(scene);
 assert.equal(arrow.update({player:{x:0,z:0},target:null}),false);assert.equal(arrow.visible,false);
 assert.equal(arrow.update({player:{x:0,z:0},target:{x:10,z:0},reducedEffects:true}),true);assert.equal(arrow.visible,true);
 const g=scene.children.find(c=>c.isGroup&&c.visible);assert.ok(Math.abs(g.position.x-GUIDE_RULES.ring)<1e-6&&Math.abs(g.position.z)<1e-6);
 // A waypoint (route door) steers the floor arrow, not the far target.
 arrow.hide();arrow.update({player:{x:0,z:0},target:{x:10,z:0},waypoint:{x:0,z:6},reducedEffects:true});assert.ok(g.position.z>1.5&&Math.abs(g.position.x)<1e-6);
 arrow.update({player:{x:9,z:0},target:{x:10,z:0}});assert.equal(arrow.visible,false);
 arrow.update({player:{x:0,z:0},target:{x:10,z:0},show:false});assert.equal(arrow.visible,false);
 arrow.dispose();
});
test('guide arrow: off-screen targets clamp to the screen edge, on-screen ones do not',async()=>{
 const {edgePlacement}=await import('../src/guide-arrow.js');
 assert.equal(edgePlacement(400,300,800,600),null);
 const right=edgePlacement(2000,300,800,600);assert.ok(right.x<=800-36+1e-6&&right.x>700);assert.ok(Math.abs(right.angle)<.2);
 const up=edgePlacement(400,-500,800,600);assert.ok(Math.abs(up.y-72)<1e-6);assert.ok(up.angle<0);
});
test('main frame loop drives the guide arrow and the help button is gone',()=>{
 const fs=require('node:fs'),main=fs.readFileSync(require.resolve('../src/main.js'),'utf8'),html=fs.readFileSync(require.resolve('../index.html'),'utf8');
 assert.ok(!html.includes('id="help-button"'));assert.ok(html.includes('styles/guide-arrow.css'));
 assert.match(main,/updateGuideArrow\(\);\n\}\);/);assert.match(main,/hiveWorld\.target\(player\)/);
});

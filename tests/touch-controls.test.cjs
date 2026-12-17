const {test}=require('node:test'),assert=require('node:assert/strict');const {stickVector,createTwinStickInput,shouldShowTouchControls}=require('../src/touch-controls.js');
test('phone controls select automatically on touch hardware with explicit on/off overrides',()=>{assert.equal(shouldShowTouchControls('auto',{coarse:true}),true);assert.equal(shouldShowTouchControls('auto',{touchPoints:5}),false);assert.equal(shouldShowTouchControls('auto',{}),false);assert.equal(shouldShowTouchControls('on',{}),true);assert.equal(shouldShowTouchControls('off',{coarse:true,touchPoints:5}),false);});
test('stick deadzone ignores idle drift and clamps diagonals without losing analog speed',()=>{assert.deepEqual(stickVector(.04,.04),{x:0,z:0});const half=stickVector(.575,0);assert.ok(Math.abs(half.x-.5)<1e-8);const diagonal=stickVector(2,2);assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.z)-1)<1e-8);assert.deepEqual(stickVector(NaN,1),{x:0,z:0});});
test('two fingers move and aim independently and releasing movement does not stop aiming',()=>{const input=createTwinStickInput();assert.equal(input.begin('move',1,1,0),true);assert.equal(input.begin('aim',2,0,-1),true);assert.deepEqual(input.getState().move,{x:1,z:0});assert.equal(input.getState().aim.z,-1);assert.equal(input.getState().firing,false);input.end('move',1);assert.deepEqual(input.getState().move,{x:0,z:0});assert.equal(input.getState().firing,false);input.end('aim',2);assert.equal(input.getState().firing,false);});
test('pointer capture ownership prevents a second finger hijacking an active stick and cancellation clears it',()=>{const input=createTwinStickInput();input.begin('move',10,.6,0);assert.equal(input.begin('move',11,-1,0),false);assert.equal(input.begin('aim',10,1,0),false);assert.equal(input.update('move',11,-1,0),false);assert.ok(input.getState().move.x>0);assert.equal(input.end('move',11),false);input.end('move',10);assert.deepEqual(input.getState().move,{x:0,z:0});input.begin('aim',11,1,0);input.reset();assert.equal(input.getState().firing,false);assert.equal(input.getState().aim.active,false);assert.equal(input.begin('move',11,0,1),true);});

test('outer movement ring sprints without requiring another finger and release clears sprint',()=>{const input=createTwinStickInput();input.begin('move',1,.6,0);assert.equal(input.getState().sprint,false);input.update('move',1,1,0);assert.equal(input.getState().sprint,true);input.begin('aim',2,0,-1);assert.equal(input.getState().sprint,true);assert.equal(input.getState().firing,false);input.end('move',1);assert.equal(input.getState().sprint,false);assert.equal(input.getState().firing,false);input.begin('move',3,1,0);input.reset();assert.equal(input.getState().sprint,false);});
test('phone interaction labels describe the nearby action while retaining full device context',()=>{const {touchInteractionContext}=require('../src/touch-controls.js');for(const [prompt,label] of [['E · OPEN DOOR','Open'],['F · CLOSE DOOR','Close'],['E · READ REACTOR PLAQUE','Read'],['E · REREAD RESEARCH LOG 1','Read'],['E · ROTATE JUNCTION A · QUARTER TURN','Rotate'],['E · LEAVE SECTOR','Exit'],['E · EVACUATE','Exit'],['E · LOCKED · MISSING RELICS','Locked'],['E · INSERT SERVICE FUSE','Insert'],['E · CHARGE SIGNAL RELAY A','Charge']]){const context=touchInteractionContext(prompt);assert.equal(context.label,label);assert.equal(context.available,true);assert.equal(context.description,prompt.slice(prompt.indexOf(' · ')+3));}assert.deepEqual(touchInteractionContext(''),{label:'Interact',description:'Interact',available:false});assert.equal(touchInteractionContext('CIPHER ACCEPTED').label,'Check');});

test('held Interact has one touch owner and releases on cancel/reset without replaying the action',()=>{const {createHeldInteraction}=require('../src/touch-controls.js'),events=[],hold=createHeldInteraction(()=>events.push('grab'),()=>events.push('release'));assert.equal(hold.begin(4),true);assert.equal(hold.begin(5),false);assert.equal(hold.end(5),false);assert.equal(hold.held,true);assert.equal(hold.end(4),true);assert.equal(hold.held,false);assert.deepEqual(events,['grab','release']);hold.begin(6);hold.reset();hold.end(6);assert.deepEqual(events,['grab','release','grab','release']);assert.equal(hold.held,false);});
test('phone crate prompts offer Grab before holding and Release during a grip',()=>{const {touchInteractionContext}=require('../src/touch-controls.js');assert.equal(touchInteractionContext('E · HOLD TO GRAB CRATE').label,'Grab');assert.equal(touchInteractionContext('E · RELEASE TO LET GO').label,'Release');});

test('invalid deadzones never produce reversed or non-finite stick input',()=>{for(const deadzone of [-1,1,2,NaN,Infinity])assert.deepEqual(stickVector(.8,.4,deadzone),{x:0,z:0});});

test('the raw stick input never fires by itself; the twin-stick layer decides auto-fire',()=>{
 const input=createTwinStickInput();input.begin('aim',1,.55,0);assert.equal(input.getState().aim.active,true);
 for(const [x,z] of [[1,0],[0,-1],[2,2],[-1,0]]){input.update('aim',1,x,z);assert.equal(input.getState().firing,false);}
 input.end('aim',1);assert.equal(input.getState().firing,false);
});

test('phone movement sets facing, independent aim overrides it, and idle keeps last direction',()=>{
 const {touchAimDirection}=require('../src/touch-controls.js'),input=createTwinStickInput();
 assert.equal(touchAimDirection(input.getState()),null);input.begin('move',1,.6,.6);const moving=touchAimDirection(input.getState());assert.ok(Math.abs(moving.x-Math.SQRT1_2)<1e-8);assert.ok(Math.abs(moving.z-Math.SQRT1_2)<1e-8);
 input.begin('aim',2,-1,0);assert.deepEqual(touchAimDirection(input.getState()),{x:-1,z:0});input.end('aim',2);assert.deepEqual(touchAimDirection(input.getState()),moving);input.end('move',1);assert.equal(touchAimDirection(input.getState()),null);assert.equal(touchAimDirection(null),null);assert.equal(touchAimDirection({move:{x:NaN,z:0}}),null);assert.equal(input.getState().firing,false);
});

function withTouchHarness(run,options={}){
 const {createTouchControls}=require('../src/touch-controls.js');
 class Node{
  constructor(){this.listeners={};this.children=[];this.style={};this.dataset={};this.classes=new Set();this.classList={toggle:(name,on)=>on?this.classes.add(name):this.classes.delete(name),remove:(...names)=>names.forEach(name=>this.classes.delete(name))};}
  addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}removeEventListener(type,fn){this.listeners[type]=(this.listeners[type]??[]).filter(f=>f!==fn);}
  emit(type,event={}){for(const fn of this.listeners[type]??[])fn({preventDefault(){},button:0,...event});}
  setAttribute(){}setPointerCapture(){}replaceChildren(){this.children=[];}append(...nodes){for(const node of nodes){node.parentElement=this;this.children.push(node);}}
  getBoundingClientRect(){return {left:0,top:0,width:96,height:96};}
 }
 const win=new Node(),doc=new Node();doc.body=new Node();doc.createElement=doc.createElementNS=()=>new Node();const host=new Node();host.ownerDocument=doc;
 const previousAdd=globalThis.addEventListener,previousRemove=globalThis.removeEventListener,events=[];let running=true;
 globalThis.addEventListener=win.addEventListener.bind(win);globalThis.removeEventListener=win.removeEventListener.bind(win);
 const controls=createTouchControls({host,isRunning:()=>running,onAction:action=>events.push(action),device:()=>({coarse:true}),...options});
 try{run({controls,host,doc,win,events,setRunning:value=>{running=value;}});}finally{controls.dispose();globalThis.addEventListener=previousAdd;globalThis.removeEventListener=previousRemove;}
}
test('Fire steering stays continuous through backward drags for every facing',()=>{
 const {fireDragDirection}=require('../src/touch-controls.js');
 for(const angle of [0,.7,Math.PI/2,Math.PI,-2.3]){
  const facing={x:Math.cos(angle),z:Math.sin(angle)};
  let last=fireDragDirection(facing,0,0);
  for(let distance=0;distance<=120;distance++){
   const direction=fireDragDirection(facing,-facing.x*distance,-facing.z*distance);
   assert.ok(direction.x*facing.x+direction.z*facing.z>.999999,'radial drag never reverses aim');
   assert.ok(direction.x*last.x+direction.z*last.z>.999,'no discontinuity near former44px singularity');last=direction;
  }
  for(let across=-180;across<=180;across++){
   const direction=fireDragDirection(facing,-facing.z*across,facing.x*across);
   assert.ok(Number.isFinite(direction.x)&&Number.isFinite(direction.z));assert.ok(Math.abs(Math.hypot(direction.x,direction.z)-1)<1e-10);
   if(across>-180)assert.ok(direction.x*last.x+direction.z*last.z>.999,'one-pixel adjustment cannot flip the gun');last=direction;
  }
  assert.ok(fireDragDirection(facing,-facing.z*100,facing.x*100).x*facing.x+fireDragDirection(facing,-facing.z*100,facing.x*100).z*facing.z<0,'crosswise drag can turn past90degrees');
 }
 for(const [facing,dx,dz] of [[{x:0,z:0},0,0],[{x:NaN,z:1},0,0],[{x:1,z:0},Infinity,0]])assert.equal(fireDragDirection(facing,dx,dz),null);
});
const touchDown=(doc,id,x,y,extra={})=>doc.emit('pointerdown',{pointerId:id,pointerType:'touch',clientX:x,clientY:y,...extra});
const touchMove=(doc,id,x,y)=>doc.emit('pointermove',{pointerId:id,pointerType:'touch',clientX:x,clientY:y});
const touchUp=(win,id)=>win.emit('pointerup',{pointerId:id,pointerType:'touch'});
test('left half moves and right half aims, each stick floating to where the thumb lands',()=>withTouchHarness(({controls,host,doc,win})=>{
 touchDown(doc,1,100,300);touchMove(doc,1,160,300);assert.ok(controls.getState().move.x>.9);assert.equal(controls.getState().aim.active,false);
 const move=host.children.find(n=>n.dataset.stick==='move');assert.equal(move.style.left,(100-48)+'px');assert.equal(move.style.top,(300-48)+'px');
 touchDown(doc,2,600,200);touchMove(doc,2,600,180);assert.equal(controls.getState().aim.active,true);assert.ok(controls.getState().aim.z<0);
 touchUp(win,1);assert.deepEqual(controls.getState().move,{x:0,z:0});assert.equal(controls.getState().aim.active,true);assert.equal(move.style.left,'');
 touchUp(win,2);assert.equal(controls.getState().aim.active,false);
}));
test('pushing the aim stick fires automatically; a light touch only turns',()=>withTouchHarness(({controls,doc,win})=>{
 const {TOUCH_TUNING}=require('../src/touch-controls.js');assert.ok(TOUCH_TUNING.autoFire>0&&TOUCH_TUNING.autoFire<1);
 touchDown(doc,2,600,200);touchMove(doc,2,600+36*.3,200);assert.equal(controls.getState().aim.active,true);assert.equal(controls.getState().firing,false);
 touchMove(doc,2,600+36,200);assert.equal(controls.getState().firing,true);
 touchUp(win,2);assert.equal(controls.getState().firing,false);
}));
test('a second finger on the same side cannot hijack a stick, and lifting it leaves the owner alone',()=>withTouchHarness(({controls,doc,win})=>{
 touchDown(doc,1,100,300);touchMove(doc,1,160,300);touchDown(doc,3,140,250);touchMove(doc,3,60,250);assert.ok(controls.getState().move.x>.9);touchUp(win,3);assert.ok(controls.getState().move.x>.9);touchUp(win,1);assert.deepEqual(controls.getState().move,{x:0,z:0});
}));
test('taps on buttons and menus never start a stick, nor do mouse clicks',()=>withTouchHarness(({controls,doc})=>{
 touchDown(doc,1,100,300,{target:{closest:selector=>selector.includes('button')?{}:null}});touchMove(doc,1,160,300);assert.deepEqual(controls.getState().move,{x:0,z:0});
 doc.emit('pointerdown',{pointerId:2,pointerType:'mouse',clientX:600,clientY:200});touchMove(doc,2,640,200);assert.equal(controls.getState().aim.active,false);
}));
test('stopped or disabled phone controls cannot start sticks, and disposal clears side/size classes',()=>withTouchHarness(({controls,doc,setRunning})=>{
 setRunning(false);touchDown(doc,1,600,200);touchMove(doc,1,660,200);assert.equal(controls.getState().firing,false);setRunning(true);
 controls.configure('off');touchDown(doc,2,600,200);touchMove(doc,2,660,200);assert.equal(controls.getState().firing,false);
 controls.configure('on',{handedness:'left',size:'large'});assert.ok(doc.body.classes.has('touch-left-handed'));assert.ok(doc.body.classes.has('touch-large-controls'));controls.dispose();assert.equal(doc.body.classes.size,0);
}));
test('left-handed players move on the right and aim on the left',()=>{const {touchZoneFor}=require('../src/touch-controls.js');assert.equal(touchZoneFor(100,800),'move');assert.equal(touchZoneFor(700,800),'aim');assert.equal(touchZoneFor(100,800,'left'),'aim');assert.equal(touchZoneFor(700,800,'left'),'move');});
test('rotating the viewport releases floating sticks and held Interact',()=>withTouchHarness(({controls,host,doc,win,events})=>{
 touchDown(doc,1,100,300);touchMove(doc,1,160,300);touchDown(doc,2,600,200);touchMove(doc,2,660,200);
 const actions=host.children.find(n=>n.className==='touch-actions');actions.children[0].emit('pointerdown',{pointerId:3});assert.equal(controls.getState().interactHeld,true);
 win.emit('resize');assert.deepEqual(controls.getState().move,{x:0,z:0});assert.equal(controls.getState().firing,false);assert.equal(controls.getState().interactHeld,false);assert.deepEqual(events,['interact','interactEnd']);
}));
test('automatic hybrid controls follow real touch use and return to precise-input presentation',()=>withTouchHarness(({controls,doc,win})=>{
 assert.equal(controls.enabled,false);win.emit('pointerdown',{pointerType:'touch'});assert.equal(controls.enabled,true);touchDown(doc,8,600,200);touchMove(doc,8,660,200);assert.equal(controls.getState().firing,true);
 win.emit('pointerdown',{pointerType:'mouse'});assert.equal(controls.enabled,false);assert.equal(controls.getState().firing,false);controls.configure('on');win.emit('pointerdown',{pointerType:'mouse'});assert.equal(controls.enabled,true);controls.configure('off');win.emit('pointerdown',{pointerType:'touch'});assert.equal(controls.enabled,false);
},{device:()=>({coarse:false,touchPoints:5})}));
test('aim help pulls a rough aim onto the nearest roach in the cone but leaves dead-centre crits to the player',()=>{
 const {assistAim}=require('../src/touch-controls.js'),{shotOffset,critHit}=require('../src/combat-bonus.js'),origin={x:0,z:0},roach={x:10,z:2,radius:.4};
 const rough=assistAim(origin,{x:1,z:0},[roach]),offset=shotOffset(origin,rough,roach);assert.ok(offset<=roach.radius&&offset>roach.radius*.45,'rough aim hits the body, not the weak spot');assert.equal(critHit({offset,radius:roach.radius,roll:1}).crit,false);
 const exact=assistAim(origin,{x:10,z:2},[roach]);assert.ok(shotOffset(origin,exact,roach)<1e-9);assert.equal(critHit({offset:0,radius:roach.radius,roll:1}).crit,true);
 assert.deepEqual(assistAim(origin,{x:0,z:1},[roach]),{x:0,z:1},'outside the cone is untouched');
 assert.deepEqual(assistAim(origin,{x:1,z:0},[{x:40,z:0,radius:.4}]),{x:1,z:0},'out of range is untouched');
 const near={x:4,z:1.2,radius:.4},far={x:12,z:0.3,radius:.4},pick=assistAim(origin,{x:1,z:0},[far,near]);assert.ok(shotOffset(origin,pick,far)<=far.radius,'prefers the target closest to the stick line');
 assert.equal(assistAim(origin,{x:NaN,z:0},[roach]).x,NaN);
});
test('small movement-stick pushes walk slowly while the outer ring still runs at full speed',()=>{const {curveStick}=require('../src/touch-controls.js');assert.deepEqual(curveStick({x:0,z:0}),{x:0,z:0});const half=curveStick({x:.5,z:0});assert.ok(half.x<.4&&half.x>.2);const full=curveStick({x:0,z:1});assert.ok(Math.abs(full.z-1)<1e-9);});
test('touch aim turns toward the stick at a capped rate instead of snapping',()=>{const {smoothAim}=require('../src/touch-controls.js'),rate=12,step=smoothAim({x:1,z:0},{x:-1,z:0},1/60,rate);assert.ok(Math.abs(Math.atan2(step.z,step.x))-rate/60<1e-9);assert.deepEqual(smoothAim(null,{x:0,z:1},1/60),{x:0,z:1});const close=smoothAim({x:1,z:0},{x:Math.cos(.05),z:Math.sin(.05)},1/60,rate);assert.ok(Math.abs(Math.atan2(close.z,close.x)-.05)<1e-9);});

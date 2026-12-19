export function stickVector(x,z,deadzone=.15){
 const length=Math.hypot(x,z);if(!Number.isFinite(deadzone)||deadzone<0||deadzone>=1||!Number.isFinite(length)||length<=deadzone)return {x:0,z:0};
 const magnitude=(Math.min(1,length)-deadzone)/(1-deadzone);return {x:x/length*magnitude,z:z/length*magnitude};
}
export function createTwinStickInput(){
 const sticks={move:{pointer:null,x:0,z:0},aim:{pointer:null,x:0,z:0}};
 function update(name,id,x,z){const stick=sticks[name];if(!stick||stick.pointer!==id)return false;Object.assign(stick,stickVector(x,z));return true;}
 function end(name,id){const stick=sticks[name];if(!stick||stick.pointer!==id)return false;Object.assign(stick,{pointer:null,x:0,z:0});return true;}
 return {begin(name,id,x=0,z=0){const stick=sticks[name];if(!stick||stick.pointer!==null||Object.values(sticks).some(s=>s.pointer===id))return false;stick.pointer=id;return update(name,id,x,z);},update,end,reset(){for(const stick of Object.values(sticks))Object.assign(stick,{pointer:null,x:0,z:0});},getState(){const move={x:sticks.move.x,z:sticks.move.z},aim={x:sticks.aim.x,z:sticks.aim.z,active:sticks.aim.pointer!==null&&Math.hypot(sticks.aim.x,sticks.aim.z)>0};return {move,aim,sprint:sticks.move.pointer!==null&&Math.hypot(move.x,move.z)>=.85,firing:false};}};
}
/** Independent aiming overrides movement; releasing both retains the game's last facing. */
export function touchAimDirection(state){
 const source=state?.aim?.active?state.aim:state?.move;
 const x=source?.x??0,z=source?.z??0,length=Math.hypot(x,z);
 return Number.isFinite(length)&&length>0?{x:x/length,z:z/length}:null;
}
/** Drag across the locked facing to turn. Radial drags never cross a vector singularity. */
export function fireDragDirection(facing,dx,dz){
 const length=Math.hypot(facing?.x??NaN,facing?.z??NaN);
 if(!Number.isFinite(length)||length<.01||!Number.isFinite(dx)||!Number.isFinite(dz))return null;
 const x=facing.x/length,z=facing.z/length,across=x*dz-z*dx;
 const turn=Math.sign(across)*Math.max(0,Math.abs(across)-6)/56,angle=Math.atan2(z,x)+turn;
 return {x:Math.cos(angle),z:Math.sin(angle)};
}
export function shouldShowTouchControls(mode,{coarse=false,activeInput=null}={}){return mode==='on'||mode!=='off'&&(activeInput==='touch'||coarse&&activeInput!=='mouse');}
/** Small action labels retain the full nearby-device context for assistive input. */
export function touchInteractionContext(prompt){
 const description=typeof prompt==='string'?prompt.replace(/^[^·]{1,24} · /,'').trim():'';
 if(!description)return {label:'Interact',description:'Interact',available:!!prompt};
 let label='Use';
 if(/\bLOCKED\b|\bNO POWER\b|\bCHARGE A FIRST\b/.test(description))label='Locked';
 else if(/\bEVACUATE\b|\bLEAVE SECTOR\b/.test(description))label='Exit';
 else if(/^(?:REREAD|READ)\b/.test(description))label='Read';
 else if(/^(?:HOLD.*GRAB|GRAB)\b/.test(description))label='Grab';
 else if(/^RELEASE\b/.test(description))label='Release';
 else if(/^RIDE\b/.test(description))label='Ride';
 else if(/^ROTATE\b/.test(description))label='Rotate';
 else if(/^OPEN\b/.test(description))label='Open';
 else if(/^CLOSE\b/.test(description))label='Close';
 else if(/^(?:RESTART|CHARGE)\b/.test(description))label='Charge';
 else if(/^LINK\b/.test(description))label='Link';
 else if(/^INSERT\b/.test(description))label='Insert';
 else if(/^EXAMINE\b/.test(description))label='Examine';
 else if(/COMPLETE|ACCEPTED|ALREADY|ONLINE|CONNECTED|ESTABLISHED/.test(description))label='Check';
 return {label,description,available:true};
}
/** One finger owns the held action until release, cancellation or input reset. */
export function createHeldInteraction(onStart,onEnd){let pointer=null;return {get held(){return pointer!==null;},begin(id){if(pointer!==null)return false;pointer=id;onStart();return true;},end(id){if(pointer!==id)return false;pointer=null;onEnd();return true;},reset(){if(pointer!==null){pointer=null;onEnd();}}};}
/** Twin-stick tuning: the aim stick fires once pushed past AUTO_FIRE; aim help pulls shots onto a nearby roach. */
export const TOUCH_TUNING=Object.freeze({autoFire:.35,assistCone:.45,assistRange:15,assistKeep:.7,stickRadius:60,moveCurve:1.6,aimTurnRate:26});
/** Gentle response: small thumb movements walk slowly, the outer ring still reaches full speed. */
export function curveStick(v,power=TOUCH_TUNING.moveCurve){const m=Math.hypot(v?.x??0,v?.z??0);if(!Number.isFinite(m)||m<=0)return {x:0,z:0};const k=Math.min(1,m)**power/m;return {x:v.x*k,z:v.z*k};}
/** Turns the gun toward the stick's direction at a capped speed (radians per second) instead of snapping. */
export function smoothAim(previous,next,dt,rate=TOUCH_TUNING.aimTurnRate){
 if(!next)return previous??null;const pl=Math.hypot(previous?.x??NaN,previous?.z??NaN);if(!Number.isFinite(pl)||pl<.01||!(dt>0))return next;
 const from=Math.atan2(previous.z,previous.x),to=Math.atan2(next.z,next.x);let delta=Math.atan2(Math.sin(to-from),Math.cos(to-from));const step=rate*dt;if(Math.abs(delta)>step)delta=Math.sign(delta)*step;const angle=from+delta;return {x:Math.cos(angle),z:Math.sin(angle)};
}
/**
 * Soft aim help for touch. If a target sits within the cone around the stick's
 * direction, the shot line is pulled until it passes inside the target's body
 * (assistKeep × radius from its centre) but no closer, so a precise aim still
 * earns the centre-hit critical and a rough aim still hits.
 */
export function assistAim(origin,direction,targets,{cone=TOUCH_TUNING.assistCone,range=TOUCH_TUNING.assistRange,keep=TOUCH_TUNING.assistKeep}={}){
 const len=Math.hypot(direction?.x??NaN,direction?.z??NaN);if(!Number.isFinite(len)||len<.01||!origin)return direction??null;
 const ux=direction.x/len,uz=direction.z/len;let best=null,bestScore=Infinity;
 for(const t of targets??[]){const dx=t.x-origin.x,dz=t.z-origin.z,dist=Math.hypot(dx,dz);if(!(dist>.01)||dist>range)continue;const along=(dx*ux+dz*uz)/dist,angle=Math.acos(Math.max(-1,Math.min(1,along)));if(angle>cone)continue;const score=angle*8+dist*.15;if(score<bestScore){bestScore=score;best={t,dx,dz,dist};}}
 if(!best)return {x:ux,z:uz};
 const {t,dx,dz}=best,radius=Math.max(.05,t.radius??.32),side=dx*uz-dz*ux,limit=radius*keep;
 if(Math.abs(side)<=limit)return {x:ux,z:uz};
 const offset=-Math.sign(side)*limit;
 // Point on the target's body perpendicular to the line of sight, on the side the stick was pointing.
 const perpX=dz/best.dist,perpZ=-dx/best.dist,tx=dx+perpX*offset,tz=dz+perpZ*offset,tl=Math.hypot(tx,tz);
 return {x:tx/tl,z:tz/tl};
}
/** Which stick a touch starts: the left half moves and the right half aims (mirrored for left-handed). */
export function touchZoneFor(x,width,handedness='right'){const left=x<width/2;return (handedness==='left'?!left:left)?'move':'aim';}
/** Taps on buttons, menus and fields keep their own meaning; everywhere else on the play view starts a stick. */
export const NON_STICK_TARGETS='button,a,input,select,textarea,label,[role="button"],[role="slider"],[role="dialog"],dialog,#overlay,.touch-actions,.hud-menu-controls,.map-panel';
const ICONS={grab:'M10 10h12v13H10zM10 14h12M16 10v13M3 17h4v9h7m15-9h-4v9h-7',interact:'M8 5h15v23H8zM4 17h15m-5-5 5 5-5 5',reload:'M25 12a11 11 0 1 0 1 10M25 5v8h-8',weapon:'M4 13h8V9h12v4h5v5H17l-5 9H6l4-9H4z',knife:'m7 27 7-7m-3 3 4 4M14 20 25 5l2 9-9 10z'};
export function createTouchControls({host,isRunning,onAction,getFacing=()=>null,device=()=>({coarse:globalThis.matchMedia?.('(pointer: coarse)')?.matches??false,touchPoints:globalThis.navigator?.maxTouchPoints??0})}){
 const idle=()=>({move:{x:0,z:0},aim:{x:0,z:0,active:false},sprint:false,firing:false});
 if(!host)return {enabled:false,getState:idle,reset(){},configure(){}};
 const heldInteract=createHeldInteraction(()=>onAction('interact'),()=>onAction('interactEnd'));
 const input=createTwinStickInput(),knobs={},stickNodes={},origins={},cleanups=[];let grenadeAim=null;const endGrenadeAim=kind=>{const aim=grenadeAim;if(!aim)return;grenadeAim=null;aim.button.classList.remove('aiming');try{aim.button.releasePointerCapture?.(aim.pointer);}catch{}onAction(kind);};let enabled=false,mode='auto',lastInteractPrompt=null,activeInput=null,currentOptions={handedness:'right',size:'normal'};
 const doc=host.ownerDocument??document,win=doc.defaultView??globalThis,make=(tag,cls,text)=>{const node=doc.createElement(tag);node.className=cls;if(text)node.textContent=text;return node;};
 const firing=()=>{const a=input.getState().aim;return a.active&&Math.hypot(a.x,a.z)>=TOUCH_TUNING.autoFire;};
 function paint(name){const state=input.getState()[name],knob=knobs[name],stick=stickNodes[name];const travel=(stick.getBoundingClientRect?.().width||110)*.3;knob.style.transform=`translate(${state.x*travel}px,${state.z*travel}px)`;const engaged=stick.dataset.pointer!=null;stick.classList.toggle('engaged',engaged);if(name==='aim')stick.classList.toggle('firing',firing());}
 function place(name,origin){const stick=stickNodes[name];if(origin){const r=stick.getBoundingClientRect?.(),w=r?.width||110,h=r?.height||110;stick.style.left=(origin.x-w/2)+'px';stick.style.top=(origin.y-h/2)+'px';stick.style.right='auto';stick.style.bottom='auto';stick.classList.toggle('floating',true);}else{for(const p of ['left','top','right','bottom'])stick.style[p]='';stick.classList.toggle('floating',false);}}
 function release(name,id){if(!input.end(name,id))return false;delete stickNodes[name].dataset.pointer;origins[name]=null;place(name,null);paint(name);return true;}
 function reset(){endGrenadeAim('grenadeCancel');heldInteract.reset();input.reset();for(const name of Object.keys(stickNodes)){delete stickNodes[name].dataset.pointer;origins[name]=null;place(name,null);paint(name);}}
 function listen(node,name,callback,options){node.addEventListener(name,callback,options);cleanups.push(()=>node.removeEventListener(name,callback,options));}
 host.replaceChildren();
 for(const [name,label] of [['move','Move'],['aim','Aim · fire']]){
  const stick=make('div','touch-stick touch-stick-'+name);stick.setAttribute('aria-hidden','true');stick.dataset.stick=name;
  const track=make('span','touch-stick-track'),knob=make('span','touch-stick-knob'),caption=make('span','touch-stick-label',label);stick.append(track,knob,caption);knobs[name]=knob;stickNodes[name]=stick;host.append(stick);
 }
 const vector=(name,e)=>{const o=origins[name],r=stickNodes[name].getBoundingClientRect?.(),radius=Math.max(TOUCH_TUNING.stickRadius,(r?.width||110)*.5);return {x:(e.clientX-o.x)/radius,z:(e.clientY-o.y)/radius};};
 const startStick=e=>{
  if(!enabled||!isRunning()||e.button>0||e.pointerType==='mouse')return;
  if(e.target?.closest?.(NON_STICK_TARGETS))return;
  const name=touchZoneFor(e.clientX,win.innerWidth||800,currentOptions.handedness);
  if(input.getState()[name]&&stickNodes[name].dataset.pointer!=null)return;
  if(!input.begin(name,e.pointerId,0,0))return;
  e.preventDefault();origins[name]={x:e.clientX,y:e.clientY};stickNodes[name].dataset.pointer=String(e.pointerId);place(name,origins[name]);paint(name);
 };
 const moveStick=e=>{for(const name of Object.keys(stickNodes))if(origins[name]&&input.update(name,e.pointerId,vector(name,e).x,vector(name,e).z)){e.preventDefault();paint(name);}};
 listen(doc,'pointerdown',startStick,{passive:false});listen(doc,'pointermove',moveStick,{passive:false});
 const actions=make('div','touch-actions');for(const [action,label] of [['interact','Use'],['reload','Reload'],['weapon','Swap'],['knife','Melee']]){const button=make('button','touch-action touch-action-'+action);button.type='button';button.dataset.action=action;button.setAttribute('aria-label',label);const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg'),path=doc.createElementNS('http://www.w3.org/2000/svg','path');svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('aria-hidden','true');path.setAttribute('d',ICONS[action]);svg.append(path);button.append(svg,make('span','',label));if(action==='interact'){
 listen(button,'pointerdown',event=>{if(!enabled||!isRunning()||event.button>0)return;event.preventDefault();if(heldInteract.begin(event.pointerId)){try{button.setPointerCapture(event.pointerId);}catch{}}});
 const end=event=>{if(heldInteract.end(event.pointerId))event.preventDefault();};for(const type of ['pointerup','pointercancel','lostpointercapture'])listen(button,type,end);
 listen(button,'click',event=>{if(event.detail===0&&enabled&&isRunning()){onAction(action);onAction('interactEnd');}});
 }else listen(button,'click',()=>{if(enabled&&isRunning())onAction(action);});actions.append(button);}host.append(actions);
 const arc=make('div','touch-arc'),itemBadges={};
 for(const [action,label,icon] of [['dodge','Dodge','M5 22c6-1 9-6 11-12m0 0-4 1m4-1 1 4M18 26c4-2 7-6 8-11'],['grenade','Grenade','M16 9a8 8 0 1 0 .1 0M13 6h6v4h-6zM19 7l4-3'],['medkit','Medkit','M6 10h20v16H6zM12 10V6h8v4M16 14v8M12 18h8']]){
  const button=make('button','touch-action touch-arc-'+action);button.type='button';button.dataset.action=action;button.setAttribute('aria-label',label);
  const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg'),path=doc.createElementNS('http://www.w3.org/2000/svg','path');svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('aria-hidden','true');path.setAttribute('d',icon);svg.append(path);
  const badge=make('b','touch-arc-count');if(action!=='dodge'){itemBadges[action]=badge;button.append(svg,badge);}else button.append(svg);
  // pointerdown, not click: the move thumb must not wait for a click delay mid-fight.
  if(action==='grenade'){
   // Hold to focus (slow-mo + landing marker), drag the same finger to move the marker, lift to throw.
   listen(button,'pointerdown',event=>{if(!enabled||!isRunning()||event.button>0||grenadeAim)return;event.preventDefault();event.stopPropagation();grenadeAim={pointer:event.pointerId,x:event.clientX,y:event.clientY,button};try{button.setPointerCapture(event.pointerId);}catch{}button.classList.add('aiming');onAction('grenadeAim',{x:event.clientX,y:event.clientY});});
   listen(button,'pointermove',event=>{if(!grenadeAim||event.pointerId!==grenadeAim.pointer)return;event.preventDefault();onAction('grenadeDrag',{dx:event.clientX-grenadeAim.x,dy:event.clientY-grenadeAim.y,x:event.clientX,y:event.clientY,startX:grenadeAim.x,startY:grenadeAim.y});});
   listen(button,'pointerup',event=>{if(!grenadeAim||event.pointerId!==grenadeAim.pointer)return;event.preventDefault();endGrenadeAim('grenadeRelease');});
   for(const type of ['pointercancel','lostpointercapture'])listen(button,type,event=>{if(grenadeAim&&event.pointerId===grenadeAim.pointer)endGrenadeAim('grenadeCancel');});
  }else listen(button,'pointerdown',event=>{if(!enabled||!isRunning()||event.button>0)return;event.preventDefault();event.stopPropagation();onAction(action);});
  listen(button,'click',event=>{if(event.detail===0&&enabled&&isRunning())onAction(action);});
  arc.append(button);
 }
 host.append(arc);
 function configure(next=mode,{handedness='right',size='normal'}={}){currentOptions={handedness,size};reset();doc.body.classList.toggle('touch-left-handed',handedness==='left');doc.body.classList.toggle('touch-large-controls',size==='large');mode=next;const nextEnabled=shouldShowTouchControls(mode,{...device(),activeInput});if(nextEnabled!==enabled)reset();enabled=nextEnabled;host.hidden=!enabled;doc.body.classList.toggle('touch-controls-enabled',enabled);}
 configure();
 // Pointer capture is not used for the floating sticks; release owners wherever the finger lifts.
 const releasePointer=event=>{heldInteract.end(event.pointerId);for(const name of Object.keys(stickNodes))release(name,event.pointerId);};
 listen(globalThis,'pointerup',releasePointer);listen(globalThis,'pointercancel',releasePointer);
 listen(globalThis,'pointerdown',event=>{if(mode!=='auto'||!['touch','mouse'].includes(event.pointerType))return;const next=event.pointerType;if(activeInput===next)return;activeInput=next;if(shouldShowTouchControls(mode,{...device(),activeInput})!==enabled)configure(mode,currentOptions);},{capture:true});
 listen(globalThis,'keydown',event=>{if(mode==='auto'&&activeInput==='touch'&&!event.ctrlKey&&!event.altKey&&!event.metaKey){activeInput='mouse';configure(mode,currentOptions);}});
 listen(globalThis,'blur',reset);listen(globalThis,'resize',reset);listen(doc,'visibilitychange',()=>{if(doc.hidden)reset();});
 return {get enabled(){return enabled;},setItems(counts={}){for(const [key,badge] of Object.entries(itemBadges)){const n=Math.max(0,Math.floor(Number(counts[key])||0));if(badge.textContent===String(n))continue;badge.textContent=String(n);badge.parentElement.classList.toggle('empty',n===0);}},getState:()=>enabled?{...input.getState(),move:curveStick(input.getState().move),facingLocked:false,firing:firing(),interactHeld:heldInteract.held,grenadeAiming:!!grenadeAim}:idle(),reset,configure,setInteractAvailable(prompt){if(prompt===lastInteractPrompt)return;lastInteractPrompt=prompt;const button=actions.querySelector('[data-action="interact"]');if(!button)return;const context=touchInteractionContext(prompt);button.classList.toggle('available',context.available);button.setAttribute('aria-label',context.description);button.title=context.description;button.querySelector('span').textContent=context.available?context.label:'Use';button.querySelector('path').setAttribute('d',['Grab','Release'].includes(context.label)?ICONS.grab:ICONS.interact);},dispose(){reset();cleanups.forEach(fn=>fn());doc.body.classList.remove('touch-controls-enabled','touch-left-handed','touch-large-controls');host.replaceChildren();}};
}

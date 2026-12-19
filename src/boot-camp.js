import * as THREE from '../vendor/three.module.js';
import {CRATE_SIZE} from './pressure-puzzle.js?v=gunswap-r95';
import {trainingIcon,markTrainingBasicsDone} from './onboarding.js?v=gunswap-r95';
import {formatKey} from './controls.js?v=gunswap-r95';
import {compatibleStorage} from './storage-compat.js?v=gunswap-r95';
/**
 * Boot Camp: a short training wing played once before Breach. Every step is
 * gated by a real action; nothing here grants persistent items, cash or XP.
 */
export const BOOTCAMP_KEY='nulldelve.bootcamp.v1';
export function bootCampDone(storage){try{return compatibleStorage(storage)?.getItem(BOOTCAMP_KEY)==='done';}catch{return false;}}
export function markBootCampDone(storage){try{compatibleStorage(storage)?.setItem(BOOTCAMP_KEY,'done');}catch{}markTrainingBasicsDone(storage);}
/** New players deploying Breach for the first time go through Boot Camp first. */
export function shouldRunBootCamp({operation,daily=null,completed=[],storage}){return operation==='breach'&&!daily&&!completed.length&&!bootCampDone(storage);}

/** A level's own crate-and-plate puzzle (same rules as the Insertion puzzle). */
export function createLevelPuzzle(def){
 if(!def)return {def:null,solved:true,crates:[],plates:[],grabbed:null};
 return {def,solved:false,grabbed:null,crates:[{x:def.crate[0],z:def.crate[1],w:CRATE_SIZE,h:CRATE_SIZE,seated:false}],plates:[{x:def.plate[0],z:def.plate[1],active:false}]};
}
export function resetLevelPuzzle(puzzle,actor){
 if(!puzzle.def||puzzle.solved)return false;
 puzzle.grabbed=null;Object.assign(puzzle.crates[0],{x:puzzle.def.crate[0],z:puzzle.def.crate[1],seated:false});puzzle.plates[0].active=false;
 if(actor&&Math.abs(actor.x-puzzle.crates[0].x)<.9&&Math.abs(actor.z-puzzle.crates[0].z)<.9)actor.z+=1.4;
 return true;
}
/** A finished task (checkpoint or replayed continuation) seats the crate on its plate. */
export function syncLevelPuzzle(puzzle,tasks){
 if(!puzzle.def)return;const done=tasks?.[puzzle.def.task]===true;
 if(done){puzzle.solved=true;puzzle.grabbed=null;Object.assign(puzzle.crates[0],{x:puzzle.def.plate[0],z:puzzle.def.plate[1],seated:true});puzzle.plates[0].active=true;}
 else if(puzzle.solved){puzzle.solved=false;resetLevelPuzzle(puzzle);}
}

/** Marks register within ~1.2 tiles so thumb-stick play does not need pixel-perfect stops. */
export const MARK_REACH=1.2;
export const BOOTCAMP_STEPS=Object.freeze(['move','shoot','reload','crate','supplies','fight','ability','exit']);
/** Action rooms Boot Camp (~60s): live roaches first; reload and the ability are taught mid-fight. */
export const ACTION_BOOTCAMP_STEPS=Object.freeze(['shoot','reload','ability','fight','exit']);
/** Only these three get a prompt; the rest is guided by the floor arrow alone. */
export const ACTION_PROMPT_STEPS=Object.freeze(['shoot','reload','ability']);
/** Pure step tracker; ctx = {player,reloading,abilityCooling,puzzleSolved,drill,suppliesDone,atExit}. */
export function createBootCampLogic(level,{action=false}={}){
 const STEPS=action?ACTION_BOOTCAMP_STEPS:BOOTCAMP_STEPS;
 const state={marks:level.marks.map(()=>false),targets:level.targets.map(()=>false),reloaded:false,abilityUsed:false,supplies:{ammo:false,health:false},kills:0};
 const done={
  move:()=>state.marks.every(Boolean),shoot:()=>state.targets.every(Boolean),reload:()=>state.reloaded,
  crate:ctx=>!!ctx.puzzleSolved,supplies:()=>state.supplies.ammo&&state.supplies.health,
  fight:ctx=>ctx.drill==='cleared',ability:()=>state.abilityUsed,exit:()=>false,
  // Action rooms: nothing blocks the route. Reload and Dash count once the drill is done.
  ...(action?{shoot:ctx=>state.kills>=2||ctx.drill==='active'||ctx.drill==='cleared',reload:ctx=>state.reloaded||ctx.drill==='cleared',ability:ctx=>state.abilityUsed||ctx.drill==='cleared'}:{})
 };
 function update(ctx){
  const p=ctx.player;if(p)level.marks.forEach(([x,z],i)=>{if(Math.hypot(p.x-x,p.z-z)<MARK_REACH)state.marks[i]=true;});
  if(ctx.reloading&&(action||state.targets.some(Boolean)))state.reloaded=true;
  if(ctx.abilityCooling)state.abilityUsed=true;
  if(Number.isFinite(ctx.kills))state.kills=Math.max(state.kills,ctx.kills);
  // Action rooms: a prompt that was shown for 8 seconds counts as taught, so nobody gets stuck on it.
  if(action&&Number.isFinite(ctx.now)){const cur=current(ctx);if(cur!==state.lastStep){state.lastStep=cur;state.stepAt=ctx.now;}else if(ctx.now-state.stepAt>8){if(cur==='reload')state.reloaded=true;if(cur==='ability')state.abilityUsed=true;}}
  return current(ctx);
 }
 function current(ctx={}){return STEPS.find(id=>!done[id](ctx));}
 function hit(x,z){const i=level.targets.findIndex(([tx,tz],n)=>!state.targets[n]&&Math.hypot(x-tx,z-tz)<.5);if(i<0)return -1;state.targets[i]=true;return i;}
 function collect(player){const got=[];for(const s of level.supplies){if(state.supplies[s.kind==='ammo'?'ammo':'health'])continue;if(Math.hypot(player.x-s.at[0],player.z-s.at[1])<1.1){state.supplies[s.kind==='ammo'?'ammo':'health']=true;got.push(s.kind);}}return got;}
 /** Where the floor arrow points for a step (world x,z), or null when the step has no place. */
 function target(step,ctx={}){
  const p=ctx.player,near=list=>{let best=null,d=Infinity;for(const pt of list){const n=p?Math.hypot(p.x-pt[0],p.z-pt[1]):0;if(n<d){d=n;best=pt;}}return best;};
  if(step==='move')return near(level.marks.filter((_,i)=>!state.marks[i]));
  if(step==='shoot'&&!action)return near(level.targets.filter((_,i)=>!state.targets[i]));
  if(action&&(step==='shoot'||step==='reload'||step==='ability'))return target('fight',ctx);
  if(step==='crate')return ctx.crate?[ctx.crate.x,ctx.crate.z]:level.puzzle?.crate??null;
  if(step==='supplies')return near(level.supplies.filter(s=>!state.supplies[s.kind==='ammo'?'ammo':'health']).map(s=>s.at));
  if(step==='fight'){if(ctx.drill==='active')return null;const d=level.doors?.find(d=>d.key==='drill');return d?[d.x+(action?4.5:1.5),d.z+.5]:null;}
  if(step==='exit')return level.exit?(level.exit.at??[level.exit.x,level.exit.z]):null;
  return null;
 }
 /** Objective banner text: names the step itself, with a count where it has one. */
 function objective(step){
  if(!step)return '';const n=STEPS.indexOf(step)+1,count=(a)=>` (${a.filter(Boolean).length}/${a.length})`;
  if(action)return {shoot:'Shoot the roaches',reload:'Reload',ability:'Dash',fight:'Clear the drill hall',exit:'Reach the exit'}[step]??'';
  const text={move:'Walk to the yellow marks'+count(state.marks),shoot:'Shoot the targets'+count(state.targets),reload:'Reload your gun',crate:'Push the crate onto the plate',supplies:'Grab the ammo and medkit'+count([state.supplies.ammo,state.supplies.health]),fight:'Beat the drill swarm',ability:'Use your ability',exit:'Walk to the exit, press Interact'}[step];
  return `Step ${n}/${STEPS.length} · ${text}`;
 }
 return {state,update,current,hit,collect,target,objective,steps:STEPS,action,done:(id,ctx={})=>done[id]?.(ctx)??false};
}

const CARD={
 move:{title:'Walk to the 3 yellow marks',icons:b=>[['keys',['moveUp','moveLeft','moveDown','moveRight']],['icon','walk']],touch:[['icon','stick'],['icon','walk']]},
 shoot:{title:'Shoot the 3 targets',icons:()=>[['icon','mouse'],['key','fire'],['icon','aim']],touch:[['icon','stick'],['icon','aim']]},
 reload:{title:'Reload your gun',icons:()=>[['key','reload'],['icon','ammo']],touch:[['icon','tap'],['icon','ammo']]},
 crate:{title:'Push the crate onto the plate',sub:'South room. Walk into the crate. Hold Interact to pull.',icons:()=>[['icon','walk'],['icon','push'],['icon','crate'],['icon','power']],touch:[['icon','stick'],['icon','push'],['icon','crate']]},
 supplies:{title:'Grab the ammo and the medkit',sub:'Through the open gate, north room.',icons:()=>[['icon','walk'],['icon','ammo'],['icon','medkit']],touch:[['icon','walk'],['icon','ammo'],['icon','medkit']]},
 fight:{title:'Beat the drill swarm',sub:'Open the east door. Keep moving and shoot.',icons:()=>[['icon','mouse'],['key','fire'],['key','ability'],['icon','bolt']],touch:[['icon','tap'],['icon','aim'],['icon','bolt']]},
 ability:{title:'Use your ability',sub:'Tap it to dash out of trouble. It recharges.',icons:()=>[['key','ability'],['icon','bolt']],touch:[['icon','tap'],['icon','bolt']]},
 exit:{title:'Walk to the exit and press Interact',sub:'Breach starts next.',icons:()=>[['icon','walk'],['key','interact'],['icon','flag']],touch:[['icon','walk'],['icon','tap'],['icon','flag']]},
};
/** Action Boot Camp prompts: one icon row and one or two words, shown briefly at the top. */
const PROMPT={
 shoot:{title:'Shoot',touchTitle:'Move + shoot',icons:b=>[['keys',['moveUp','moveLeft','moveDown','moveRight']],['icon','mouse'],['icon','aim']],touch:[['icon','stick'],['icon','walk'],['icon','stick'],['icon','aim']]},
 reload:{title:'Reload',touchTitle:'Auto reload',icons:()=>[['key','reload'],['icon','ammo']],touch:[['icon','ammo']]},
 ability:{title:'Dash',icons:()=>[['key','ability'],['icon','bolt']],touch:[['icon','tap'],['icon','bolt']]},
};
/** Seconds a training prompt stays up before it fades. */
export const PROMPT_SECONDS=3.5;
/** Card + world pieces. host = #tutorial (Hazard card styling). */
export function createBootCamp({scene,host,level,getBindings=()=>({}),touch=()=>false,onSkip=()=>{},doc=globalThis.document,action=false,now=()=>globalThis.performance?.now?.()??Date.now()}){
 const logic=createBootCampLogic(level,{action});
 const root=new THREE.Group();root.name='boot-camp';scene?.add(root);
 const mat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.7}),cube=new THREE.BoxGeometry(1,1,1);
 const part=(g,c,x,y,z,w,h,d)=>{const m=new THREE.Mesh(cube,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;g.add(m);return m;};
 const targets=level.targets.map(([x,z])=>{const g=new THREE.Group();g.position.set(x,0,z);root.add(g);part(g,0x3a3e41,0,.6,0,.12,1.2,.12);const board=new THREE.Group();board.position.set(0,1.15,0);board.rotation.x=-1.05;g.add(board);const face=part(board,0xd8d8d0,0,0,0,.8,.8,.06);part(board,0xb4473a,0,0,.04,.36,.36,.02);return {g,board,face};});
 const supplies=level.supplies.map(s=>{const g=new THREE.Group();g.position.set(s.at[0],0,s.at[1]);root.add(g);if(s.kind==='ammo'){part(g,0x6b6a2e,0,.22,0,.7,.44,.45);part(g,0xffc400,0,.45,0,.72,.04,.1);}else{part(g,0xd8d8d0,0,.2,0,.6,.4,.45);part(g,0xb4473a,0,.41,0,.36,.02,.1);part(g,0xb4473a,0,.41,0,.1,.02,.3);}const ring=new THREE.Mesh(new THREE.RingGeometry(.55,.66,24),new THREE.MeshBasicMaterial({color:0xffc400,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.03;g.add(ring);return {kind:s.kind,g};});
 // Visited yellow marks get a green ring so progress is visible on the floor.
 const marks=level.marks.map(([x,z])=>{const ring=new THREE.Mesh(new THREE.RingGeometry(.62,.78,28),new THREE.MeshBasicMaterial({color:0x7bd88f,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(x,.05,z);ring.visible=false;root.add(ring);return ring;});
 // Guide: a chevron on the floor beside the player pointing at the step's place, and a ring on it.
 const guide=new THREE.Group();guide.name='boot-camp-guide';guide.visible=false;root.add(guide);
 const arrowShape=new THREE.Shape([new THREE.Vector2(0,.55),new THREE.Vector2(.42,-.1),new THREE.Vector2(.16,-.1),new THREE.Vector2(.16,-.5),new THREE.Vector2(-.16,-.5),new THREE.Vector2(-.16,-.1),new THREE.Vector2(-.42,-.1)]);
 const arrow=new THREE.Mesh(new THREE.ShapeGeometry(arrowShape),new THREE.MeshBasicMaterial({color:0xffc400,transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide}));arrow.rotation.order='YXZ';arrow.rotation.x=-Math.PI/2;arrow.position.y=.07;guide.add(arrow);
 const beacon=new THREE.Mesh(new THREE.RingGeometry(.85,1.05,32),new THREE.MeshBasicMaterial({color:0xffc400,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}));beacon.rotation.x=-Math.PI/2;beacon.position.y=.06;beacon.visible=false;root.add(beacon);
 let pulse=0;
 function updateGuide(step,ctx){
  const t=logic.target(step,ctx),p=ctx.player;pulse+=.08;
  beacon.visible=!!t;if(t){beacon.position.set(t[0],.06,t[1]);beacon.scale.setScalar(1+Math.sin(pulse)*.08);}
  if(!t||!p){guide.visible=false;return;}
  const dx=t[0]-p.x,dz=t[1]-p.z,d=Math.hypot(dx,dz);guide.visible=d>1.6;if(!guide.visible)return;
  const r=Math.min(1.5,d-.6);guide.position.set(p.x+dx/d*r,0,p.z+dz/d*r);
  // Shape points along +y; after laying flat that is -z, so turn it to face (dx,dz).
  arrow.rotation.y=Math.atan2(-dx,-dz);
 }
 let shown=null,skip=null,promptUntil=0;
 function drawPrompt(step){
  if(!host||!doc)return;
  if(step!==shown){shown=step;const card=PROMPT[step];
   if(!card){host.hidden=true;return;}
   const b=getBindings(),t=touch();host.replaceChildren();host.classList?.remove('bootcamp-card');host.classList?.add('bootcamp-toast');host.setAttribute?.('data-lesson','bootcamp-'+step);host.setAttribute?.('aria-label','Training: '+card.title);
   const title=doc.createElement('strong');title.className='bootcamp-title';title.textContent=t&&card.touchTitle?card.touchTitle:card.title;
   const row=doc.createElement('div');row.className='training-visual';
   for(const [kind,value] of (t?card.touch:card.icons(b))){if(kind==='icon')row.append(trainingIcon(doc,value));else for(const name of (kind==='keys'?value:[value])){const k=doc.createElement('kbd');const text=formatKey(b[name]??'');k.className='training-key'+(text.length>2?' wide':'');k.textContent=text;row.append(k);}}
   skip=doc.createElement('button');skip.type='button';skip.className='bootcamp-skip';skip.textContent='Skip ▸';skip.setAttribute?.('aria-label','Skip Boot Camp and start Breach');skip.onclick=()=>onSkip();
   host.append(row,title,skip);host.hidden=false;promptUntil=now()+PROMPT_SECONDS*1000;return;}
  if(!host.hidden&&now()>promptUntil)host.hidden=true;
 }
 function drawCard(step){
  if(action)return drawPrompt(step);
  if(!host||!doc)return;if(step===shown&&!host.hidden)return;shown=step;
  const card=CARD[step];if(!card){host.hidden=true;return;}
  const b=getBindings(),t=touch();host.replaceChildren();host.hidden=false;host.setAttribute?.('data-lesson','bootcamp-'+step);host.setAttribute?.('aria-label','Boot Camp training');host.classList?.add('bootcamp-card');
  const copy=doc.createElement('div');copy.className='bootcamp-copy';
  const n=logic.steps.indexOf(step)+1;
  const label=doc.createElement('small');label.className='bootcamp-step';label.textContent=`BOOT CAMP · ${n} / ${logic.steps.length}`;
  const title=doc.createElement('strong');title.className='bootcamp-title';title.textContent=card.title;
  copy.append(label,title);if(card.sub){const sub=doc.createElement('span');sub.className='bootcamp-sub';sub.textContent=card.sub;copy.append(sub);}
  const row=doc.createElement('div');row.className='training-visual';
  for(const [kind,value] of (t?card.touch:card.icons(b))){
   if(kind==='icon')row.append(trainingIcon(doc,value));
   else for(const name of (kind==='keys'?value:[value])){const k=doc.createElement('kbd');const text=formatKey(b[name]??'');k.className='training-key'+(text.length>2?' wide':'');k.textContent=text;row.append(k);}
  }
  skip=doc.createElement('button');skip.type='button';skip.className='bootcamp-skip';skip.textContent='Skip training ▸';skip.setAttribute?.('aria-label','Skip Boot Camp and start Breach');skip.onclick=()=>onSkip();
  host.append(copy,row,skip);
 }
 let lastCtx={};
 function update(ctx){
  lastCtx=ctx;const step=logic.update(ctx);
  targets.forEach((t,i)=>{if(logic.state.targets[i]){t.board.rotation.x=Math.max(-Math.PI/2,t.board.rotation.x-.25);t.face.material.color.set(0x7bd88f);}});
  marks.forEach((ring,i)=>{ring.visible=logic.state.marks[i];});
  supplies.forEach(s=>{s.g.visible=!logic.state.supplies[s.kind==='ammo'?'ammo':'health'];});
  updateGuide(step,ctx);drawCard(step);return step;
 }
 return {logic,update,objective:()=>logic.objective(logic.current(lastCtx)),hit:(x,z)=>logic.hit(x,z)>=0,collect:player=>logic.collect(player),hide(){if(host)host.hidden=true;shown=null;},dispose(){scene?.remove(root);if(host){host.hidden=true;host.classList?.remove('bootcamp-card');host.classList?.remove('bootcamp-toast');}}};
}

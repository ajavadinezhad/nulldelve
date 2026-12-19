import {compatibleStorage} from './storage-compat.js?v=gunswap-r95';
import {formatKey} from './controls.js?v=gunswap-r95';
const LESSONS=['move','aim','push','pull','puzzle','door','fire','reload','ability','loot','checkpoint','armory','medkit','grenade'];
const BASICS=['move','aim','puzzle','door','fire','reload','ability'];
// Line icons for training cards (24x24, stroked). Pictures first; words only as one-word captions.
const ICON_PATHS={
 walk:'M13 4a2 2 0 1 1 0 .1M10 21l2-6 3 3v3M9 12l3-4 3 3 3 1M12 8l-1 5',
 sprint:'M5 6l6 6-6 6M12 6l6 6-6 6',
 mouse:'M12 3a6 6 0 0 1 6 6v6a6 6 0 0 1-12 0V9a6 6 0 0 1 6-6zM12 3v7M6 10h12',
 aim:'M12 3v4M12 17v4M3 12h4M17 12h4M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6',
 crate:'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8',
 push:'M3 12h10M9 8l4 4-4 4',
 pull:'M21 12H11M15 8l-4 4 4 4',
 power:'M13 2L5 14h6l-1 8 8-12h-6z',
 door:'M6 21V4h12v17M3 21h18M14 12h1',
 ammo:'M9 21V9l2-5 2 5v12zM9 14h4',
 bolt:'M13 2L5 14h6l-1 8 8-12h-6z',
 medkit:'M4 8h16v12H4zM9 8V5h6v3M12 11v6M9 14h6',
 grenade:'M12 9a6 6 0 1 1 0 12 6 6 0 0 1 0-12zM10 9V6h4v3M14 6l3-2',
 flag:'M5 21V4M5 4h11l-2 4 2 4H5',
 coin:'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM12 8v8M9.5 10h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4',
 gun:'M3 10h12v-2h4v4h2v2h-8l-2 5H7l2-5H3z',
 stick:'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6',
 tap:'M9 11V5a1.5 1.5 0 0 1 3 0v6l4 1a2 2 0 0 1 1.5 2.3L16 20H10l-3-5a1.5 1.5 0 0 1 2.5-1.5z',
 hold:'M12 7v5l3 2M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18',
 shield:'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z',
 check:'M5 12l4 4 10-10',
 arrow:'M5 12h14M13 6l6 6-6 6'};
export function trainingIcon(doc,name){const ns='http://www.w3.org/2000/svg';if(!doc.createElementNS){const span=doc.createElement('span');span.className='training-icon';return span;}const svg=doc.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','training-icon');svg.setAttribute('aria-hidden','true');const path=doc.createElementNS(ns,'path');path.setAttribute('d',ICON_PATHS[name]??ICON_PATHS.arrow);svg.append(path);return svg;}
/** Boot Camp finished: the in-run pop-up basics must not repeat in Breach. */
export function markTrainingBasicsDone(storage){storage=compatibleStorage(storage);for(const mode of ['desktop','touch']){try{const key=`nulldelve.training.v2.${mode}`;let state=null;try{state=JSON.parse(storage?.getItem(key)||'null');}catch{}if(state?.version!==2||!Array.isArray(state.done)||!Array.isArray(state.acknowledged))state={version:2,enrolled:true,done:[],acknowledged:[],skipped:false};for(const id of [...BASICS,'push','pull','loot'])if(!state.done.includes(id)&&!state.acknowledged.includes(id))state.done.push(id);storage?.setItem(key,JSON.stringify(state));storage?.setItem(mode==='touch'?'nulldelve.tutorial.touch.v1':'nulldelve.tutorial.v1','done');}catch{}}}
/** Training observes real play. Acknowledging a card never fabricates an action,
 * spends supplies, changes puzzle state or unlocks progression. */
export function createOnboarding({storage,host,getBindings,getContext=()=>({})}){
 storage=compatibleStorage(storage);let enabled=false,touch=false,origin=null,previousCrates=[],baseline={},shown=null,hidden=false,state=null,highlight=null;
 const key=()=>`nulldelve.training.v2.${touch?'touch':'desktop'}`,legacy=()=>touch?'nulldelve.tutorial.touch.v1':'nulldelve.tutorial.v1';
 const fresh=()=>({version:2,enrolled:true,done:[],acknowledged:[],skipped:false});
 const known=id=>state?.done.includes(id)||state?.acknowledged.includes(id);
 function save(){try{storage?.setItem(key(),JSON.stringify(state));if(state.skipped||BASICS.every(known))storage?.setItem(legacy(),'done');}catch{}}
 function record(id,kind='done'){if(!state||!LESSONS.includes(id)||known(id))return;state[kind].push(id);save();}
 function clearHighlight(){highlight?.classList?.remove('training-focus');highlight=null;}
 function stop(){enabled=false;hidden=true;host.hidden=true;shown=null;clearHighlight();}
 function skip(){if(state){state.skipped=true;save();}stop();}
 function words(id){const b=getBindings(),k=name=>formatKey(b[name]);return {
 move:touch?'Left thumb anywhere on the left half moves. Push to the edge to sprint.':`Move with ${['moveUp','moveLeft','moveDown','moveRight'].map(k).join(' / ')}. Hold ${k('sprint')} to sprint.`,
 aim:touch?'Right thumb anywhere on the right half aims your weapon.':`Turn with the mouse or ${['aimUp','aimLeft','aimDown','aimRight'].map(k).join(' / ')}.`,
 push:'Walk into a movable crate to push it. Keep yourself an escape route.',
 pull:touch?'Hold Grab beside a crate, then move to pull. Release to let go.':`Hold ${k('interact')} beside a crate, then move to pull. Release to let go.`,
 puzzle:'Watch the equipment’s power indicators as you move nearby objects.',
 door:touch?'Approach a door or console, then tap its contextual Interact button.':`${k('interact')} operates a nearby door or console.`,
 fire:touch?'Push the right stick toward a roach to shoot. Aim help pulls shots onto it, so you can back away while firing.':`Click or ${k('fire')} fires. Aim at a creature; firing slows movement briefly.`,
 reload:touch?'Reload moves rounds from reserve into your magazine. Tap Reload when safe.':`${k('reload')} reloads from reserve. Find a safe moment; it takes time.`,
 ability:getContext().ability?.id==='guard'?`${touch?'Ability icon':k('ability')}: briefly reduces incoming damage. Wait for it to recharge.`:getContext().ability?.id==='demolition'?`${touch?'Ability icon':k('ability')}: Overdrive. For 5 s you fire faster and shots pierce. No item needed; wait for it to recharge.`:touch?'Lightning: a free short escape through the swarm. It needs time to recharge.':`${k('ability')}: a free short escape through the swarm. It needs time to recharge.`,
 loot:'Walk over ammo cases and medical pouches to collect what you can use.',
 checkpoint:'Checkpoint saved. Continue returns here; you do not need to save manually.',
 armory:'Coins buy weapons, upgrades and supplies at base before your next operation.',
 medkit:touch?'The medkit icon uses one owned kit to restore missing health.':`${k('medkit')} uses one owned medkit to restore missing health.`,
 grenade:touch?'Hold the grenade button: time slows. Drag to move the ring, release to throw. Stay clear of the blast.':`Hold ${k('grenade')}: time slows. Aim the ring, release to throw. Stay clear of the blast.`,
 }[id];}
 /** Picture version of each lesson: groups of key caps and icons, each with at most one caption word. */
 function visual(id){const b=getBindings(),k=name=>formatKey(b[name]),key=name=>({key:k(name)}),icon=name=>({icon:name});const ability=getContext().ability?.id;
  const desktop={
   move:[[[key('moveUp'),key('moveLeft'),key('moveDown'),key('moveRight')],'Move'],[[key('sprint')],'Sprint']],
   aim:[[[icon('mouse')],'Aim']],
   push:[[[icon('walk'),icon('push'),icon('crate')],'Push']],
   pull:[[[{key:k('interact'),hold:true},icon('pull'),icon('crate')],'Pull']],
   puzzle:[[[icon('crate'),icon('arrow'),icon('power')],'']],
   door:[[[key('interact'),icon('door')],'']],
   fire:[[[icon('mouse'),{key:k('fire')},icon('aim')],'Fire']],
   reload:[[[key('reload'),icon('ammo')],'Reload']],
   ability:[[[key('ability'),icon(ability==='guard'?'shield':ability==='demolition'?'grenade':'bolt')],'']],
   loot:[[[icon('walk'),icon('ammo'),icon('medkit')],'']],
   checkpoint:[[[icon('flag'),icon('check')],'']],
   armory:[[[icon('coin'),icon('arrow'),icon('gun')],'']],
   medkit:[[[key('medkit'),icon('medkit')],'']],
   grenade:[[[{key:k('grenade'),hold:true},icon('grenade')],'Throw']]};
  if(!touch)return desktop[id]??[];
  const touchVisual={move:[[[icon('stick')],'Move']],aim:[[[icon('stick'),icon('aim')],'']],pull:[[[{icon:'tap',hold:true},icon('pull'),icon('crate')],'Pull']],door:[[[icon('tap'),icon('door')],'']],fire:[[[icon('tap'),icon('aim')],'Fire']],reload:[[[icon('tap'),icon('ammo')],'Reload']],ability:[[[icon('tap'),icon(ability==='guard'?'shield':ability==='demolition'?'grenade':'bolt')],'']],medkit:[[[icon('tap'),icon('medkit')],'']],grenade:[[[{icon:'tap',hold:true},icon('grenade')],'Throw']]};
  return touchVisual[id]??desktop[id]??[];
 }
 function drawVisual(doc,id){const row=doc.createElement('div');row.className='training-visual';row.setAttribute?.('aria-hidden','true');
  for(const [tokens,caption] of visual(id)){const group=doc.createElement('span');group.className='training-group';const line=doc.createElement('span');line.className='training-tokens';
   for(const token of tokens){let node;if(token.key){node=doc.createElement('kbd');node.className='training-key'+(token.key.length>2?' wide':'');node.textContent=token.key;}else node=trainingIcon(doc,token.icon);if(token.hold){const wrap=doc.createElement('span');wrap.className='training-hold';wrap.append(node,trainingIcon(doc,'hold'));node=wrap;}line.append(node);}
   group.append(line);if(caption)group.append(Object.assign(doc.createElement('small'),{className:'training-caption',textContent:caption}));row.append(group);}
  return row;
 }
 function draw(id){if(!enabled||hidden||!id){if(!host.hidden)host.hidden=true;clearHighlight();shown=null;return;}if(id===shown&&!host.hidden)return;shown=id;host.replaceChildren();host.hidden=false;host.setAttribute?.('aria-label','Field training');host.setAttribute?.('data-lesson',id);
  const doc=host.ownerDocument??document,text=doc.createElement('span');text.className='training-copy visually-hidden';text.textContent=words(id);const actions=doc.createElement('div');actions.className='training-actions';
  const acknowledge=doc.createElement('button');acknowledge.type='button';acknowledge.className='training-ok';acknowledge.textContent='✓';acknowledge.setAttribute?.('aria-label','Dismiss this lesson');acknowledge.onclick=()=>{record(id,'acknowledged');shown=null;host.hidden=true;clearHighlight();};
  const skipButton=doc.createElement('button');skipButton.type='button';skipButton.className='training-skip';skipButton.textContent='✕';skipButton.setAttribute?.('aria-label','Skip training');skipButton.title='Skip training';skipButton.onclick=skip;actions.append(acknowledge,skipButton);host.append(text,actions,drawVisual(doc,id));clearHighlight();
  const target={move:'.touch-stick-move',aim:'.touch-stick-aim',fire:'.touch-stick-aim',reload:'[data-action="reload"]',ability:'#use-skill',door:'[data-action="interact"]',pull:'[data-action="interact"]',medkit:'#use-medkit',grenade:'#use-grenade'}[id];if(target){highlight=doc.querySelector?.(target);highlight?.classList?.add('training-focus');}
 }
 function start(player,{force=false,touch:mode=false,eligible=true,returning=false}={}){touch=mode;hidden=false;shown=null;let saved=null,legacyDone=false;try{saved=JSON.parse(storage?.getItem(key())||'null');legacyDone=storage?.getItem(legacy())==='done';}catch{}
  const valid=saved?.version===2&&Array.isArray(saved.done)&&Array.isArray(saved.acknowledged);state=force?fresh():valid?{...fresh(),...saved,done:saved.done.filter(id=>LESSONS.includes(id)),acknowledged:saved.acknowledged.filter(id=>LESSONS.includes(id))}:fresh();
  enabled=force||(!state.skipped&&(valid||eligible&&!returning&&!legacyDone));origin={x:player.x,z:player.z};previousCrates=[];baseline={...getContext().stats};if(enabled)save();draw(enabled&&!known('move')?'move':null);return enabled;
 }
 return {start,replay:(player,options={})=>start(player,{...options,force:true}),skip,event(name){if(enabled)record(name==='crate'?'push':name);},hide(){hidden=true;host.hidden=true;clearHighlight();},refresh(){if(enabled&&!hidden){const id=shown;shown=null;draw(id);}},
 update(player,puzzle){if(!enabled||hidden)return;const c=getContext()??{},stats=c.stats??{};if(origin&&Math.hypot(player.x-origin.x,player.z-origin.z)>1)record('move');
  const crates=puzzle?.crates??[];for(let i=0;i<crates.length;i++){const old=previousCrates[i],crate=crates[i];if(old&&Math.hypot(crate.x-old.x,crate.z-old.z)>.015)record(puzzle.grabbed===i||puzzle.grabbed===crate.id?'pull':'push');}previousCrates=crates.map(crate=>({x:crate.x,z:crate.z}));
  if(puzzle?.plates?.some(plate=>plate.active))record('push');if(puzzle?.solved)record('puzzle');if((stats.shots??0)>(baseline.shots??0))record('fire');if(c.reloading)record('reload');if(c.abilityCooling)record('ability');if((stats.medkits??0)>(baseline.medkits??0))record('medkit');if((stats.grenades??0)>(baseline.grenades??0))record('grenade');
  if(!known('move'))return draw('move');if(!known('aim'))return draw('aim');const nearCrate=crates.some(crate=>!crate.seated&&Math.hypot(player.x-crate.x,player.z-crate.z)<3);
  if(!puzzle?.solved&&nearCrate&&!known('push'))return draw('push');if(!puzzle?.solved&&nearCrate&&known('push')&&!known('pull'))return draw('pull');if(!puzzle?.solved&&known('push')&&!known('puzzle'))return draw('puzzle');
  if(c.nearInteract&&!known('door'))return draw('door');if(c.combat&&!known('fire'))return draw('fire');if(c.weapon?.ammo<c.weapon?.capacity&&c.weapon?.reserve>0&&!known('reload'))return draw('reload');if(c.items?.medkit>0&&player.hp<player.maxHp&&!known('medkit'))return draw('medkit');if(c.combat&&((c.items?.grenade??0)+(c.items?.fireGrenade??0)>0)&&!known('grenade'))return draw('grenade');
  if(!c.combat&&c.abilityReady&&!known('ability'))return draw('ability');if(!c.combat&&c.lootNearby&&!known('loot'))return draw('loot');if(!c.combat&&c.checkpoint&&puzzle?.solved&&!known('checkpoint'))return draw('checkpoint');if(!c.combat&&c.cash>0&&known('checkpoint')&&!known('armory'))return draw('armory');draw(null);
 },serialize:()=>state?JSON.parse(JSON.stringify(state)):null,get active(){return enabled&&!hidden;},get current(){return shown;}};
}

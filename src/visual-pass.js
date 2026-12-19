/**
 * Visual pass (Dec 18): pictures instead of words.
 * - objectiveCue(): picks the icon shown beside the in-level objective.
 * - Training demos: a tiny looping cartoon on every tutorial / Boot Camp card.
 * - Hint beacon: after a camera hint, the target keeps pulsing in the room.
 * - operationIntel(): goal icons + enemy pictures on the level select deck.
 * Everything here is decoration: no game state is read or changed except the
 * player position the beacon follows.
 */
import * as THREE from '../vendor/three.module.js';
import {OPERATION_SIGNATURES} from './enemy-squads.js?v=gunswap-r95';
import {MUTATION_NOTES} from './mutation-notes.js?v=gunswap-r95';

const VERSION='gunswap-r95';
if(typeof document!=='undefined'&&document.head&&!document.querySelector('link[data-visual-pass]')){
 const link=document.createElement('link');link.rel='stylesheet';link.href=`./styles/visual-pass.css?v=${VERSION}`;link.dataset.visualPass='1';document.head.append(link);
}

// ---- 1. Objective icon --------------------------------------------------------
const CUES=[
 ['exit',/evacuat|extract|exit|leave|depart|platform|helipad|reach the|reach sector/i],
 ['nest',/\b(nests?|heart|hive|queen|matriarch)\b/i],
 ['cargo',/cargo|trolley|escort|freight route|dispatch/i],
 ['fuse',/fuse|component|\bparts?\b|key card|master key|badge|relic/i],
 ['intel',/intel|ledger|manifest|records?\b|logs?\b|sample|archive upload|upload/i],
 ['crate',/crate|plate|floor switch|insertion/i],
 ['hold',/hold|defend|protect|keep .* off|survive the|stay inside/i],
 ['combat',/clear|destroy|defeat|shoot|kill|burn|swarm|horde|wave|ambush|purge|beat/i],
 ['power',/power|relay|link|restore|charge|circuit|breaker|feed|coolant|drain|pressure|valve|shield/i],
 ['console',/console|decode|uplink|terminal|transmit|transmitter|antenna|motor|switch/i]
];
/** Which picture goes beside an objective title. Old values (exit/combat/power/search) still work. */
export function objectiveCue(title=''){for(const [cue,re]of CUES)if(re.test(String(title)))return cue;return 'search';}

// ---- 2. Training demos ----------------------------------------------------------
const SVG='http://www.w3.org/2000/svg';
const ROACH='<g class="d-roach"><ellipse rx="7" ry="4.4" fill="#8a5326" stroke="#000" stroke-width="1.5"/><ellipse cx="-6" rx="2.6" ry="2.9" fill="#4a2a12" stroke="#000" stroke-width="1.2"/></g>';
const OP='<g class="d-op"><circle r="5.5" fill="#5f6b3a" stroke="#000" stroke-width="1.5"/><rect x="2" y="-1.6" width="9" height="3.2" fill="#222" stroke="#000" stroke-width="1"/></g>';
const STICK=(x,y)=>`<g transform="translate(${x} ${y})"><circle r="15" fill="none" stroke="#ffc400" stroke-width="1.6" opacity=".7"/><circle r="9" fill="none" stroke="#ffc400" stroke-dasharray="2 3" opacity=".5"/><g class="d-thumb"><circle r="6.5" fill="#ffc400"/><path d="M-3-12 q3-6 6 0 v8 h-6z" fill="#f6f4ee" stroke="#000" stroke-width="1"/></g></g>`;
const TAP=(x,y,label='')=>`<g transform="translate(${x} ${y})"><rect x="-11" y="-11" width="22" height="22" fill="#0b0b0a" stroke="#ffc400" stroke-width="1.6" class="d-button"/>${label}<g class="d-finger"><path d="M2 6 v-9 a2 2 0 0 1 4 0 v6 l4 1 a3 3 0 0 1 2 3 l-1 7 h-8 l-4-6 a2 2 0 0 1 3-2z" fill="#f6f4ee" stroke="#000" stroke-width="1"/></g></g>`;
const KEY=(x,y,k,cls='')=>`<g transform="translate(${x} ${y})"><g class="d-key ${cls}"><rect x="-7" y="-7" width="14" height="14" fill="#0b0b0a" stroke="#ffc400" stroke-width="1.4"/><text y="3.5" text-anchor="middle" font-size="9" fill="#ffc400" font-family="Impact,sans-serif">${k}</text></g></g>`;
const SCENES={
 move:t=>`${STICK(18,28)}<g class="d-walk" transform="translate(52 28)">${OP}</g><path d="M50 40h38" stroke="#ffc400" stroke-dasharray="3 4" opacity=".4"/>`,
 aim:t=>`${STICK(18,28)}<g transform="translate(62 28)"><g class="d-turn">${OP}</g></g><g transform="translate(86 14)">${ROACH}</g>`,
 fire:t=>`${STICK(18,28)}<g transform="translate(46 28)">${OP}</g><g class="d-shot"><path d="M0 0h7" stroke="#ffc400" stroke-width="2.4" stroke-linecap="round"/></g><g class="d-hit" transform="translate(84 28)">${ROACH}</g>`,
 reload:t=>`${t?TAP(18,28,'<path d="M-5-4a6 6 0 1 1-1 7" fill="none" stroke="#ffc400" stroke-width="1.6"/>'):KEY(18,28,'R','d-press')}<g transform="translate(48 18)"><rect width="34" height="7" fill="#2b2924" stroke="#000"/><rect class="d-ammo" width="34" height="7" fill="#ffc400"/></g><g class="d-mag" transform="translate(60 34)"><rect x="-4" y="-6" width="8" height="12" fill="#c9c2b2" stroke="#000"/></g>`,
 push:t=>`<rect x="70" y="20" width="16" height="16" fill="none" stroke="#ffc400" stroke-width="2" class="d-plate"/><g class="d-crate"><rect x="-7" y="-7" width="14" height="14" fill="#b78a52" stroke="#000" stroke-width="1.5"/><path d="M-7-7l14 14M7-7l-14 14" stroke="#6b4a26"/></g><g class="d-pusher">${OP}</g>`,
 pull:t=>`${t?TAP(14,28,'<path d="M-5 0h10M-2-3l-3 3 3 3" stroke="#ffc400" fill="none" stroke-width="1.5"/>'):KEY(14,28,'E','d-hold')}<g class="d-pullcrate"><rect x="-7" y="-7" width="14" height="14" fill="#b78a52" stroke="#000" stroke-width="1.5"/></g><g class="d-puller">${OP}</g>`,
 puzzle:t=>`<rect x="58" y="20" width="16" height="16" fill="none" stroke="#ffc400" stroke-width="2" class="d-plate"/><g class="d-crate2"><rect x="-7" y="-7" width="14" height="14" fill="#b78a52" stroke="#000" stroke-width="1.5"/></g><path class="d-bolt" d="M88 14 l-7 11 h5 l-2 9 8-12 h-5z" fill="#ffc400" stroke="#000"/>`,
 door:t=>`${t?TAP(16,28,'<path d="M-4 6v-12h8v12" fill="none" stroke="#ffc400" stroke-width="1.5"/>'):KEY(16,28,'E','d-press')}<rect x="64" y="10" width="4" height="36" fill="#555"/><rect class="d-door" x="68" y="12" width="14" height="32" fill="#3b4652" stroke="#ffc400" stroke-width="1.4"/><g transform="translate(44 28)">${OP}</g>`,
 ability:t=>`${t?TAP(14,28,'<path d="M-4-2l4-6v5h4l-4 6v-5z" fill="#ffc400"/>'):KEY(14,28,'V','d-press')}<g transform="translate(56 18)">${ROACH}</g><g transform="translate(62 40)">${ROACH}</g><path class="d-trail" d="M34 29h50" stroke="#8ff0ff" stroke-width="3" stroke-linecap="round"/><g class="d-dash">${OP}</g>`,
 loot:t=>`<g transform="translate(60 28)" class="d-pickup"><rect x="-6" y="-5" width="12" height="10" fill="#d33" stroke="#000"/><path d="M0-3v6M-3 0h6" stroke="#fff" stroke-width="1.6"/></g><g class="d-walk2">${OP}</g><g transform="translate(20 8)"><rect width="56" height="5" fill="#2b2924" stroke="#000"/><rect class="d-hp" width="56" height="5" fill="#5be37d"/></g>`,
 medkit:t=>`${t?TAP(16,30,'<path d="M-4-1h8M0-5v8" stroke="#d33" stroke-width="2.4"/>'):KEY(16,30,'Q','d-press')}<g transform="translate(36 22)"><path d="M6 2 a4 4 0 0 1 6 5 l-6 6 -6-6 a4 4 0 0 1 6-5z" fill="#ff3b26" class="d-heart"/></g><g transform="translate(52 26)"><rect width="38" height="7" fill="#2b2924" stroke="#000"/><rect class="d-hp" width="38" height="7" fill="#5be37d"/></g>`,
 grenade:t=>`${t?TAP(14,30,'<circle r="5" fill="none" stroke="#ffc400" stroke-width="1.5"/>'):KEY(14,30,'G','d-hold')}<path d="M30 40 Q56 0 80 34" fill="none" stroke="#ffc400" stroke-dasharray="2 3" opacity=".6"/><circle class="d-nade" r="3.4" fill="#4a5a3a" stroke="#000"/><circle class="d-boom" cx="80" cy="34" r="12" fill="#ff8a1f"/><g transform="translate(80 34)" class="d-hit2">${ROACH}</g>`,
 checkpoint:t=>`<path d="M40 46V12" stroke="#f6f4ee" stroke-width="2"/><path class="d-flag" d="M40 12h22l-5 6 5 6H40z" fill="#ffc400" stroke="#000"/><path class="d-check" d="M66 30l5 5 10-11" fill="none" stroke="#5be37d" stroke-width="3" stroke-linecap="round"/>`,
 armory:t=>`<g transform="translate(18 28)" class="d-coin"><circle r="9" fill="#ffc400" stroke="#000" stroke-width="1.5"/><text y="3.5" text-anchor="middle" font-size="10" font-family="Impact,sans-serif">$</text></g><path d="M34 28h14M43 23l5 5-5 5" stroke="#ffc400" fill="none" stroke-width="2"/><g transform="translate(60 22)" class="d-gun"><path d="M0 4h24v-3h6v6h3v3H20l-3 7h-6l3-7H0z" fill="#c9c2b2" stroke="#000"/></g>`,
 fight:t=>`<g transform="translate(48 28)">${OP}</g><g class="d-c1">${ROACH}</g><g class="d-c2">${ROACH}</g><g class="d-c3">${ROACH}</g>`,
 exit:t=>`<rect x="72" y="16" width="22" height="24" fill="none" stroke="#ffc400" stroke-width="2" stroke-dasharray="4 3" class="d-exit"/><path d="M78 28h10M84 24l4 4-4 4" stroke="#ffc400" fill="none" stroke-width="2"/><g class="d-walk3">${OP}</g>`
};
const ALIAS={shoot:'fire',crate:'push',supplies:'loot',interact:'door'};
/** Lesson id ("move", "bootcamp-shoot"...) -> scene name, or null. */
export function lessonScene(lesson){const id=String(lesson||'').replace(/^bootcamp-/,'');const name=ALIAS[id]??id;return SCENES[name]?name:null;}
/** One looping SVG cartoon for a lesson. */
export function createLessonDemo(doc,lesson,{touch=false}={}){
 const name=lessonScene(lesson);if(!name||!doc?.createElementNS)return null;
 const svg=doc.createElementNS(SVG,'svg');svg.setAttribute('viewBox','0 0 100 56');svg.setAttribute('class',`lesson-demo demo-${name}`);svg.setAttribute('aria-hidden','true');svg.dataset.demo=name;
 svg.innerHTML=`<rect width="100" height="56" fill="#12110e"/>${SCENES[name](touch)}`;return svg;
}
/** Watches the tutorial card and slips a demo in whenever its lesson changes. */
export function watchTrainingDemos(host,{touch=()=>false}={}){
 if(!host||typeof MutationObserver==='undefined')return ()=>{};
 const sync=()=>{const lesson=host.getAttribute('data-lesson');const current=host.querySelector(':scope > .lesson-demo');
  if(!lesson||!lessonScene(lesson)){current?.remove();return;}
  if(current&&current.dataset.lesson===lesson)return;current?.remove();
  const demo=createLessonDemo(host.ownerDocument,lesson,{touch:touch()});if(!demo)return;demo.dataset.lesson=lesson;
  const anchor=host.querySelector(':scope > .bootcamp-title, :scope > .training-visual');host.insertBefore(demo,anchor??host.firstChild);};
 const observer=new MutationObserver(()=>{observer.disconnect();try{sync();}finally{observer.observe(host,{attributes:true,attributeFilter:['data-lesson','hidden'],childList:true});}});
 sync();observer.observe(host,{attributes:true,attributeFilter:['data-lesson','hidden'],childList:true});
 return ()=>observer.disconnect();
}

// ---- 3. Hint beacon -------------------------------------------------------------
/** A yellow pulsing column + ring that stays on a camera-hint target until you get there (or 25 s pass). */
export function createHintBeacon(scene,{getPlayer=()=>null,reduced=()=>false,life=25}={}){
 const group=new THREE.Group();group.visible=false;scene.add(group);
 const mat=new THREE.MeshBasicMaterial({color:0xffc400,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide});
 const ring=new THREE.Mesh(new THREE.RingGeometry(.7,.9,40),mat);ring.rotation.x=-Math.PI/2;ring.position.y=.06;
 const ring2=new THREE.Mesh(new THREE.RingGeometry(.7,.78,40),mat.clone());ring2.rotation.x=-Math.PI/2;ring2.position.y=.05;
 const beamMat=new THREE.MeshBasicMaterial({color:0xffc400,transparent:true,opacity:.22,depthWrite:false});
 const beam=new THREE.Mesh(new THREE.CylinderGeometry(.18,.32,3.2,12,1,true),beamMat);beam.position.y=1.6;
 const arrow=new THREE.Mesh(new THREE.ConeGeometry(.32,.6,4),mat);arrow.rotation.x=Math.PI;arrow.position.y=2.2;
 group.add(ring,ring2,beam,arrow);
 let until=0,frame=0;
 const now=()=>(typeof performance!=='undefined'?performance.now():Date.now())/1000;
 function tick(){frame=0;if(!group.visible)return;const t=now(),p=getPlayer();
  if(t>until||(p&&Math.hypot(p.x-group.position.x,p.z-group.position.z)<1.4)){hide();return;}
  const calm=reduced(),k=calm?.5:(t*1.2)%1;
  ring2.scale.setScalar(1+k*1.6);ring2.material.opacity=calm?.5:(1-k)*.8;arrow.position.y=calm?2.2:2.2+Math.sin(t*4)*.18;arrow.rotation.y=calm?0:t*2;
  frame=requestAnimationFrame(tick);}
 function show(target){if(!target||!Number.isFinite(target.x)||!Number.isFinite(target.z))return false;group.position.set(target.x,0,target.z);group.visible=true;until=now()+life;if(!frame&&typeof requestAnimationFrame==='function')frame=requestAnimationFrame(tick);return true;}
 function hide(){group.visible=false;if(frame&&typeof cancelAnimationFrame==='function')cancelAnimationFrame(frame);frame=0;}
 function dispose(){hide();scene.remove(group);for(const m of [ring,ring2,beam,arrow]){m.geometry.dispose();}mat.dispose();ring2.material.dispose();beamMat.dispose();}
 return {show,hide,dispose,get visible(){return group.visible;}};
}

// ---- 7. Level select intel ------------------------------------------------------
const GOALS={breach:['crate','console','power','combat','exit'],command:['combat','fuse','power','exit'],research:['combat','power','console','exit'],containment:['combat','power','hold','exit'],nest:['fuse','power','nest','exit'],hospital:['fuse','power','intel','combat','exit'],freight:['power','cargo','intel','exit'],signal:['combat','power','console','exit'],canteen:['combat','crate','fuse','exit'],dormitory:['fuse','hold','nest','exit'],office:['combat','hold','intel','exit']};
const OP_ORDER=['breach','command','research','containment','nest','hospital','freight','signal','canteen','dormitory','office'];
/** Enemy types an operation shows: plain workers, earlier signatures, and its NEW one. */
export function operationEnemies(id){const i=OP_ORDER.indexOf(id);if(i<0)return [];const seen=[];for(const v of OPERATION_SIGNATURES.slice(0,i+1))if(!seen.includes(v))seen.push(v);const sig=OPERATION_SIGNATURES[i];const others=seen.filter(v=>v!==sig).slice(-2);return [{id:'normal',isNew:false},...others.map(v=>({id:v,isNew:false})),{id:sig,isNew:!OPERATION_SIGNATURES.slice(0,i).includes(sig)}];}
export function operationGoals(id){return GOALS[id]??[];}
const SHAPE={normal:[7,4.4],runner:[6,3.4],brute:[9,6],charger:[8.5,5],sentinel:[9,6.5],screecher:[7,5],leaper:[7.5,4],spitter:[7,5],mender:[7,5.2]};
function roachSvg(doc,variant){const note=MUTATION_NOTES.find(n=>n.id===variant)??MUTATION_NOTES[0];const [rx,ry]=SHAPE[variant]??SHAPE.normal;const svg=doc.createElementNS(SVG,'svg');svg.setAttribute('viewBox','-14 -12 28 24');svg.setAttribute('aria-hidden','true');
 const legs=[-1,0,1].map(i=>`<path d="M${i*4} 0 L${i*4+(i?-2:1)} ${-ry-4.5} M${i*4} 0 L${i*4+(i?-2:1)} ${ry+4.5}" stroke="#000" stroke-width="1.3"/>`).join('');
 const extra=variant==='sentinel'||variant==='brute'?`<path d="M${-rx*.2} ${-ry} q${rx*.9} ${ry} 0 ${ry*2}" fill="none" stroke="#000" stroke-width="1.4"/>`:variant==='spitter'?`<circle cx="${rx*.4}" r="2" fill="#b7d96a" stroke="#000"/>`:variant==='mender'?`<path d="M1-2v4M-1 0h4" stroke="#5be37d" stroke-width="1.6"/>`:variant==='screecher'?`<path d="M${rx+2}-4q3 4 0 8" fill="none" stroke="#a47ac1" stroke-width="1.4"/>`:variant==='leaper'?`<path d="M-3 ${ry} l-5 4 M3 ${ry} l5 4" stroke="#000" stroke-width="1.6"/>`:variant==='runner'?`<path d="M-${rx+5}-2h-3M-${rx+5} 2h-3" stroke="#f6f4ee" stroke-width="1"/>`:'';
 svg.innerHTML=`<g transform="rotate(-90)">${legs}<ellipse rx="${rx}" ry="${ry}" fill="${note.color}" stroke="#000" stroke-width="1.6"/><ellipse cx="${-rx+1}" rx="${ry*.55}" ry="${ry*.65}" fill="#3a2010" stroke="#000" stroke-width="1.2"/>${extra}</g>`;return {svg,name:note.name};}
/** "GOALS: icons · ENEMIES: pictures" row for the mission deck. */
export function operationIntel(doc,id){
 const box=doc.createElement('section');box.className='deck-intel';box.setAttribute('aria-label','What is inside');
 const goals=doc.createElement('div');goals.className='deck-intel-goals';const goalTag=doc.createElement('b');goalTag.textContent='GOALS';goals.append(goalTag);
 operationGoals(id).forEach((cue,i)=>{if(i){const arrow=doc.createElement('i');arrow.className='deck-intel-arrow';goals.append(arrow);}const icon=doc.createElement('span');icon.className='cue-icon';icon.dataset.cue=cue;icon.title=cue;goals.append(icon);});
 const foes=doc.createElement('div');foes.className='deck-intel-foes';const foeTag=doc.createElement('b');foeTag.textContent='ENEMIES';foes.append(foeTag);
 for(const enemy of operationEnemies(id)){const {svg,name}=roachSvg(doc,enemy.id);const card=doc.createElement('span');card.className='deck-foe'+(enemy.isNew?' deck-foe-new':'');card.title=name;card.setAttribute('aria-label',name+(enemy.isNew?' (new)':''));card.append(svg);if(enemy.isNew){const tag=doc.createElement('small');tag.textContent='NEW';card.append(tag);}foes.append(card);}
 box.append(goals,foes);return box;
}

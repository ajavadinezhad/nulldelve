import {formatKey,DEFAULT_BINDINGS} from './controls.js?v=hive-spread-r87';
import {compatibleStorage} from './storage-compat.js?v=hive-spread-r87';
/**
 * How to play: a picture manual the player can open any time (lobby "?" chip,
 * pause menu, in-run help), plus short first-time briefings that reuse its pages.
 * Pictures first: every tile is a drawing with a one-to-three word caption.
 * DOM only; it never touches gameplay state. The owner pauses and resumes.
 */
export const MANUAL_KEY='nulldelve.manual.v1';
/** Page order. `touchOnly`/`desktopOnly` pick the controls drawing. */
export const MANUAL_PAGES=Object.freeze([
 {id:'controls',tab:'Controls',title:'Controls'},
 {id:'goal',tab:'Goal',title:'Burn the hive'},
 {id:'grenade',tab:'Grenade',title:'Slow-mo grenade'},
 {id:'fight',tab:'Survive',title:'Stay alive'},
 {id:'perks',tab:'Perks',title:'Perks'},
 {id:'base',tab:'Base',title:'Between runs'},
]);
/** First-time briefings: which pages, shown once each per device. */
export const BRIEFINGS=Object.freeze({hive:['goal','grenade','perks'],base:['base']});
function readSeen(storage){try{const v=JSON.parse(compatibleStorage(storage)?.getItem(MANUAL_KEY)||'null');return v&&typeof v==='object'&&v.seen&&typeof v.seen==='object'?v:{seen:{}};}catch{return {seen:{}};}}
export function briefingDue(storage,id){return !!BRIEFINGS[id]&&!readSeen(storage).seen[id];}
export function markBriefing(storage,id){const v=readSeen(storage);v.seen[id]=true;try{compatibleStorage(storage)?.setItem(MANUAL_KEY,JSON.stringify(v));}catch{}}

// ---------- drawings ----------
const C={y:'#ffc400',r:'#ff3b26',g:'#7bd88f',p:'#a64dff',pd:'#5b2390',w:'#f6f4ee',m:'#b5afa2',l:'#3d3a34',k:'#121110',b:'#6fc3ff'};
const svg=(box,body,cls='')=>`<svg class="htp-art ${cls}" viewBox="${box}" aria-hidden="true" focusable="false">${body}</svg>`;
const text=(x,y,s,fill=C.m,size=11,anchor='middle')=>`<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="${anchor}" class="htp-label">${s}</text>`;
function roach(x,y,s=1,rot=0,fill='#8c5a32',cls=''){
 return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><g class="${cls}"><path d="M-7-5l-5-4M-7 0h-6M-7 5l-5 4M7-5l5-4M7 0h6M7 5l5 4M-3-11l-3-5M3-11l3-5" stroke="${fill}" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="0" cy="1" rx="7" ry="10" fill="${fill}"/><ellipse cx="0" cy="-9" rx="4.5" ry="3.5" fill="#5a3a20"/></g></g>`;
}
const soldier=(x,y,rot=0)=>`<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-1.6" y="-17" width="3.2" height="11" fill="${C.w}"/><circle r="8" fill="${C.y}" stroke="#000" stroke-width="1.5"/></g>`;
function nest(x,y,s=1,burning=false){
 return `<g transform="translate(${x} ${y}) scale(${s})" class="htp-nest"><ellipse rx="22" ry="9" cy="8" fill="${C.pd}" opacity=".7"/><path d="M-14 6c-4-10 2-20 9-17 2-8 12-8 14 0 8-2 12 8 7 17z" fill="${C.p}"/><circle cx="-4" cy="-3" r="3" fill="#e2b6ff"/><circle cx="6" cy="0" r="2.2" fill="#e2b6ff"/>${burning?`<path class="htp-flame" d="M-6 4c-4-8 2-12 2-20 6 6 10 10 6 20zM4 4c0-6 4-8 4-14 5 5 6 10 2 14z" fill="${C.y}" stroke="${C.r}" stroke-width="1.4"/>`:''}</g>`;
}
function heart(x,y,s=1,{shield=false,cracked=false,hit=false}={}){
 return `<g transform="translate(${x} ${y}) scale(${s})"><path class="htp-beat" d="M0 14C-18 2-18-12-8-13c4 0 7 3 8 6 1-3 4-6 8-6 10 1 10 15-8 27z" fill="${C.r}" stroke="#000" stroke-width="1.5"/>${shield?`<circle r="21" fill="${C.p}" fill-opacity=".25" stroke="${C.p}" stroke-width="3" ${cracked?'stroke-dasharray="9 5"':''}/>`:''}${cracked?`<path d="M-6-20l4 9-5 6 6 8" stroke="${C.w}" stroke-width="2" fill="none"/>`:''}${hit?`<path d="M0-26v8M0 18v8M-26 0h8M18 0h8" stroke="${C.y}" stroke-width="2.4"/><circle r="22" fill="none" stroke="${C.y}" stroke-width="1.5"/>`:''}</g>`;
}
const arrow=(x,y)=>`<path d="M${x-7} ${y}h12m-5-6l6 6-6 6" stroke="${C.y}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const stick=(x,y,color,knob='',label='')=>`<g transform="translate(${x} ${y})"><circle r="26" fill="#000" fill-opacity=".35" stroke="${color}" stroke-width="2.5"/><circle r="17" fill="none" stroke="${color}" stroke-opacity=".35" stroke-dasharray="3 4"/><circle class="${knob}" r="11" fill="${color}" stroke="#000" stroke-width="1.5"/>${label?text(0,41,label,C.w,10):''}</g>`;
const ICONS={
 medkit:`<rect x="-11" y="-8" width="22" height="17" rx="2" fill="${C.w}"/><rect x="-5" y="-12" width="10" height="5" fill="none" stroke="${C.w}" stroke-width="2"/><path d="M0-4v10M-5 1h10" stroke="${C.r}" stroke-width="3"/>`,
 grenade:`<circle cy="3" r="9" fill="#5b6b3a" stroke="#000" stroke-width="1.4"/><rect x="-3" y="-10" width="6" height="5" fill="${C.m}"/><path d="M3-9l6-4" stroke="${C.m}" stroke-width="2"/>`,
 dash:`<path d="M-11 6l8-8M-4 9l12-12M2 9l8-8" stroke="${C.y}" stroke-width="3" stroke-linecap="round"/><path d="M4-7h6v6" stroke="${C.y}" stroke-width="3" fill="none"/>`,
 tap:`<path d="M-3 9V-6a3 3 0 0 1 6 0v8l7 2c2 .6 3 2.4 2.5 4.4L11 16H-1l-6-8a2.6 2.6 0 0 1 4-3z" fill="${C.w}" stroke="#000" stroke-width="1.2"/>`,
 ammo:`<rect x="-10" y="-6" width="20" height="14" fill="#6b6a2e"/><rect x="-10" y="-2" width="20" height="3" fill="${C.y}"/><path d="M-6-6v-6M0-6v-7M6-6v-6" stroke="${C.y}" stroke-width="3"/>`,
 coin:`<circle r="10" fill="${C.y}" stroke="#7a5a00" stroke-width="2"/><path d="M0-5v10M-3-2h5a2 2 0 0 1 0 4h-4a2 2 0 0 0 0 4h5" stroke="#7a5a00" stroke-width="1.6" fill="none"/>`,
 camera:`<rect x="-11" y="-6" width="22" height="15" rx="2" fill="none" stroke="${C.w}" stroke-width="2"/><circle cy="1.5" r="4.5" fill="none" stroke="${C.w}" stroke-width="2"/><rect x="-5" y="-10" width="8" height="4" fill="${C.w}"/>`,
 reload:`<path d="M8-4a9 9 0 1 0 1 8" stroke="${C.w}" stroke-width="2.6" fill="none"/><path d="M10-12v8h-8" stroke="${C.w}" stroke-width="2.6" fill="none"/>`,
 chest:`<rect x="-12" y="-4" width="24" height="14" fill="#6b4a1e" stroke="#000"/><path d="M-12-4c0-8 24-8 24 0" fill="#7d5826" stroke="#000"/><rect x="-2" y="-2" width="4" height="6" fill="${C.y}"/>`,
 clock:`<circle r="11" fill="none" stroke="${C.b}" stroke-width="2.4"/><path d="M0-6v6l4 3" stroke="${C.b}" stroke-width="2.4" fill="none"/>`,
 wrench:`<path d="M6-11a6 6 0 0 0-6 8l-9 9 3 3 9-9a6 6 0 0 0 8-6l-4 3-3-1-1-3z" fill="${C.m}" stroke="#000"/>`,
 gun:`<path d="M-13-2h16v-3h5v5h4v3H1l-3 7h-5l3-7h-9z" fill="${C.w}"/>`,
 star:`<path d="M0-11l3.2 7 7.6.8-5.7 5 1.7 7.5L0 5.6-6.8 9.3l1.7-7.5-5.7-5 7.6-.8z" fill="${C.y}"/>`,
 medal:`<path d="M-6-12l6 8 6-8" stroke="${C.r}" stroke-width="3" fill="none"/><circle cy="3" r="8" fill="${C.y}" stroke="#7a5a00" stroke-width="2"/>`,
 bolt:`<path d="M2-12l-9 13h6l-2 11 9-14h-6z" fill="${C.y}"/>`,
 rank:`<path d="M-9 0l9-7 9 7M-9 7l9-7 9 7" stroke="${C.y}" stroke-width="3" fill="none"/>`,
 infinity:`<path d="M0 0c-4-6-12-6-12 0s8 6 12 0 12-6 12 0-8 6-12 0" stroke="${C.r}" stroke-width="3" fill="none"/>`,
 calendar:`<rect x="-10" y="-8" width="20" height="18" fill="none" stroke="${C.w}" stroke-width="2"/><path d="M-10-3h20M-5-11v5M5-11v5" stroke="${C.w}" stroke-width="2"/><rect x="-2" y="1" width="5" height="5" fill="${C.y}"/>`,
 map:`<path d="M-11-8l7-3 8 3 7-3v18l-7 3-8-3-7 3z" fill="none" stroke="${C.w}" stroke-width="2"/><path d="M-4-11v18M4-8v18" stroke="${C.w}" stroke-width="1.6"/>`,
 door:`<rect x="-8" y="-12" width="16" height="24" fill="none" stroke="${C.g}" stroke-width="2.4"/><path d="M-2 0h12M6-4l4 4-4 4" stroke="${C.g}" stroke-width="2.4" fill="none"/>`,
 knife:`<path d="M-11 9l14-14 4-2-2 4-14 14z" fill="${C.w}"/><path d="M-11 9l-2 2" stroke="${C.m}" stroke-width="3"/>`,
};
const icon=(name,x=0,y=0,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${ICONS[name]??''}</g>`;
function keycap(label,x,y,w){w=w??Math.max(22,label.length*8+12);return `<g transform="translate(${x} ${y})"><rect x="${-w/2}" y="-11" width="${w}" height="22" rx="3" fill="${C.w}" stroke="#000" stroke-width="1.5"/><rect x="${-w/2}" y="7" width="${w}" height="4" fill="#000" opacity=".25"/>${text(0,4,label,'#111',11)}</g>`;}
const frame=body=>`<rect x="1" y="1" width="318" height="178" rx="6" fill="#141311" stroke="${C.l}" stroke-width="2"/><path d="M1 60h318M1 120h318M80 1v178M160 1v178M240 1v178" stroke="#fff" stroke-opacity=".035"/>${body}`;

const SCENES={
 controlsTouch:()=>svg('0 0 320 180',frame(
  `${roach(238,52,1,-120,undefined,'htp-wiggle')}${roach(262,74,.8,-100)}
  <g class="htp-walk">${soldier(160,96,55)}</g>
  <path class="htp-shots" d="M172 88L232 56" stroke="${C.y}" stroke-width="2.5" stroke-dasharray="4 10"/>
  ${stick(56,132,C.y,'htp-knob-move','MOVE')}${stick(264,132,C.r,'htp-knob-aim','AIM · FIRE')}
  <g transform="translate(206 26)">${['medkit','grenade','dash'].map((n,i)=>`<g transform="translate(${i*30} 0)"><rect x="-13" y="-13" width="26" height="26" fill="#1d1c1a" stroke="${C.l}" stroke-width="1.5"/>${icon(n,0,0,.75)}</g>`).join('')}</g>
  <g class="htp-thumb-left" opacity=".8">${icon('tap',62,146,1.3)}</g>`)),
 controlsDesk:(k)=>svg('0 0 320 180',frame(
  `${keycap(k('moveUp'),58,48)}${keycap(k('moveLeft'),34,74)}${keycap(k('moveDown'),58,74)}${keycap(k('moveRight'),82,74)}${text(58,104,'MOVE',C.w,10)}
  <g transform="translate(262 60)"><rect x="-17" y="-26" width="34" height="50" rx="17" fill="${C.w}" stroke="#000" stroke-width="1.5"/><path d="M0-26v18M-17-8h34" stroke="#000" stroke-width="1.5"/><path d="M-17-8v-1a17 17 0 0 1 17-17v18z" fill="${C.r}"/></g>${text(262,104,'AIM · FIRE',C.w,10)}
  <g class="htp-walk">${soldier(160,80,55)}</g>${roach(228,40,.9,-120,undefined,'htp-wiggle')}
  <path class="htp-shots" d="M172 72L220 46" stroke="${C.y}" stroke-width="2.5" stroke-dasharray="4 10"/>
  ${keycap(k('fire'),160,146,74)}${text(160,170,'or click',C.m,10)}`)),
 goal:()=>svg('0 0 320 180',frame(
  `${nest(42,72,1.05,true)}${text(42,112,'BURN NESTS',C.w,11)}${text(42,128,'any order',C.m,10)}
  ${arrow(86,72)}
  ${heart(128,70,1.05,{shield:true,cracked:true})}${text(128,112,'SHIELD DROPS',C.w,11)}
  ${arrow(170,72)}
  ${heart(212,70,1.05,{hit:true})}${text(212,112,'SHOOT HEART',C.w,11)}
  ${arrow(254,72)}
  ${icon('door',290,70,1.4)}${text(290,112,'EXIT',C.w,11)}
  <rect x="20" y="142" width="280" height="24" rx="3" fill="#1d1c1a" stroke="${C.l}"/><g transform="translate(36 154)">${nest(0,0,.42)}</g>${text(52,158,'3 LEFT',C.w,11,'start')}${text(292,158,'top bar = what is next',C.m,10,'end')}`)),
 grenade:(touch)=>svg('0 0 320 180',frame(
  `<rect x="0" y="0" width="320" height="180" fill="${C.b}" opacity=".06" class="htp-veil"/>
  ${roach(232,54,.85,-140)}${roach(252,74,.85,-150,undefined,'htp-wiggle')}${roach(226,84,.8,-120)}
  ${soldier(92,118,60)}
  <path d="M100 110Q160 20 236 70" stroke="${C.w}" stroke-width="2" stroke-dasharray="5 6" fill="none"/>
  <g class="htp-marker"><circle cx="238" cy="70" r="26" fill="${C.r}" fill-opacity=".14" stroke="${C.r}" stroke-width="2" stroke-dasharray="6 4"/><circle cx="238" cy="70" r="4" fill="${C.r}"/></g>
  ${icon('clock',34,30,1.2)}${text(54,34,'TIME SLOWS',C.b,11,'start')}
  ${touch?`<g transform="translate(150 150)"><rect x="-16" y="-16" width="32" height="32" fill="#1d1c1a" stroke="${C.y}" stroke-width="2"/>${icon('grenade',0,0,.9)}</g><path class="htp-drag" d="M168 150Q210 140 236 98" stroke="${C.y}" stroke-width="2" stroke-dasharray="2 5" fill="none"/><g class="htp-finger">${icon('tap',156,160,1.3)}</g>`:`${keycap('G',150,152)}${text(178,156,'hold · aim · let go',C.m,10,'start')}`}`)),
 fight:()=>svg('0 0 320 180',frame(
  `${roach(120,60,.9,90)}${roach(132,96,.9,80,undefined,'htp-wiggle')}${roach(110,124,.9,70)}${roach(150,40,.8,110)}
  <path d="M60 96Q120 80 200 92" stroke="${C.y}" stroke-width="10" stroke-opacity=".25" fill="none" class="htp-dashtrail"/>
  ${soldier(210,92,90)}${icon('dash',210,58,1)}${text(210,40,'DASH THROUGH',C.w,11)}
  <g transform="translate(274 110)">${icon('chest',0,0,1.3)}<circle cx="-14" cy="-22" r="6" fill="${C.y}"/><circle cx="2" cy="-28" r="6" fill="${C.y}"/><circle cx="16" cy="-20" r="6" fill="${C.y}"/></g>${text(274,144,'ROOM CHEST',C.w,10)}`)),
 perks:()=>svg('0 0 320 180',frame(
  `${[[-1,-12,'»','SPEED'],[0,0,'♥','HEALTH'],[1,12,'✹','DAMAGE']].map(([i,rot,glyph,name])=>`<g transform="translate(${160+i*78} 86) rotate(${rot})"><g class="${i===0?'htp-pick':''}"><rect x="-34" y="-50" width="68" height="100" rx="4" fill="#272522" stroke="${i===0?C.y:C.l}" stroke-width="${i===0?3:2}"/><rect x="-34" y="-50" width="68" height="8" fill="${C.y}"/>${text(0,6,glyph,i===0?C.y:C.w,30)}${text(0,36,name,C.w,10)}</g></g>`).join('')}
  ${icon('tap',176,128,1.4)}${text(160,172,'PICK 1 · KEEP IT ALL RUN',C.w,11)}`)),
 base:()=>svg('0 0 320 180',frame(
  `<path d="M120 40Q60 40 60 90M200 40Q260 40 260 90M260 104Q260 150 200 150M60 104Q60 150 120 150" stroke="${C.y}" stroke-width="2.5" fill="none" stroke-dasharray="5 5" class="htp-shots"/>
  <g transform="translate(160 40)"><rect x="-40" y="-26" width="80" height="44" rx="3" fill="#1d1c1a" stroke="${C.y}" stroke-width="2"/>${nest(-14,-6,.5,true)}${heart(16,-6,.45)}${text(0,13,'OPERATION',C.w,10)}</g>
  <g transform="translate(260 97)"><rect x="-44" y="-24" width="88" height="44" rx="3" fill="#1d1c1a" stroke="${C.l}" stroke-width="1.5"/>${icon('coin',-14,-6,1)}${icon('star',14,-6,1)}${text(0,15,'COINS + XP',C.w,10)}</g>
  <g transform="translate(160 150)"><rect x="-48" y="-24" width="96" height="44" rx="3" fill="#1d1c1a" stroke="${C.l}" stroke-width="1.5"/>${icon('gun',-16,-6,1)}${icon('rank',18,-6,1)}${text(0,15,'ARMORY · RANK',C.w,10)}</g>
  <g transform="translate(60 97)"><rect x="-44" y="-24" width="88" height="44" rx="3" fill="#1d1c1a" stroke="${C.l}" stroke-width="1.5"/>${icon('bolt',0,-6,1.1)}${text(0,15,'MORE POWER',C.w,10)}</g>
  ${text(160,101,'REPEAT',C.m,12)}`)),
};

/** Small tile drawings (64x56). */
const tile=body=>svg('0 0 64 56',body,'htp-tile-art');
const TILES={
 stickL:()=>tile(`<circle cx="32" cy="28" r="20" fill="none" stroke="${C.y}" stroke-width="2.5"/><circle class="htp-knob-move" cx="32" cy="28" r="9" fill="${C.y}"/>`),
 stickR:()=>tile(`<circle cx="32" cy="28" r="20" fill="none" stroke="${C.r}" stroke-width="2.5"/><circle class="htp-knob-aim" cx="32" cy="28" r="9" fill="${C.r}"/><path d="M50 8l6-4M54 14l7-1" stroke="${C.y}" stroke-width="2"/>`),
 icon:(name,s=1.5,extra='')=>tile(`${icon(name,32,28,s)}${extra}`),
 keys:(...keys)=>{const widths=keys.map(k=>k.length>2?Math.max(26,k.length*7+8):22),gap=3,total=widths.reduce((a,b)=>a+b,0)+gap*(keys.length-1),sc=Math.min(1.6,60/total);let x=-total/2;return tile(`<g transform="translate(32 28) scale(${sc})">${keys.map((k,n)=>{const out=keycap(k,x+widths[n]/2,0,widths[n]);x+=widths[n]+gap;return out;}).join('')}</g>`);},
 goo:()=>tile(`<ellipse cx="32" cy="34" rx="28" ry="12" fill="${C.p}" fill-opacity=".55"/>${soldier(32,28,0)}<path d="M10 14l-5 4 5 4M18 14l-5 4 5 4" stroke="${C.m}" stroke-width="2" fill="none"/>`),
 regrow:()=>tile(`${nest(32,32,.75)}<path d="M50 12a14 14 0 1 1-6-4" stroke="${C.p}" stroke-width="2.4" fill="none"/><path d="M44 2v7h7" stroke="${C.p}" stroke-width="2.4" fill="none"/>`),
 machine:()=>tile(`${icon('wrench',18,28,1.1)}${arrow(36,28)}${heart(52,28,.55,{shield:true,cracked:true})}`),
 nestHp:()=>tile(`${nest(32,34,.85)}<rect x="12" y="6" width="40" height="5" fill="#000"/><rect x="12" y="6" width="24" height="5" fill="${C.r}"/>`),
 heartGuard:()=>tile(`${heart(40,30,.7)}${roach(14,22,.6,70)}${roach(16,42,.6,110)}`),
 burnHeal:()=>tile(`${nest(22,32,.6,true)}${arrow(40,28)}${text(54,33,'+HP',C.g,12)}`),
 slowmo:()=>tile(`${icon('clock',32,28,1.6)}`),
 dragRing:()=>tile(`<circle cx="40" cy="26" r="14" fill="${C.r}" fill-opacity=".15" stroke="${C.r}" stroke-width="2" stroke-dasharray="4 3"/>${icon('tap',22,38,1)}`),
 boom:()=>tile(`<path d="M32 6l5 12 12-5-6 12 12 5-13 3 4 13-11-8-9 10 1-13-13-2 11-7-7-11 13 4z" fill="${C.y}" stroke="${C.r}" stroke-width="2"/>`),
 elite:()=>tile(`<circle cx="32" cy="28" r="18" fill="${C.y}" fill-opacity=".18"/>${roach(32,28,1.1,0,'#b4473a')}`),
 lowhp:()=>tile(`<path d="M32 46C10 32 10 14 21 13c5 0 9 4 11 8 2-4 6-8 11-8 11 1 11 19-11 33z" fill="none" stroke="${C.r}" stroke-width="3"/><path d="M14 30h10l4-8 6 16 4-8h12" stroke="${C.r}" stroke-width="2.4" fill="none"/>`),
 roomClear:()=>tile(`${nest(24,32,.6,true)}${arrow(40,28)}<rect x="46" y="12" width="14" height="22" rx="2" fill="#272522" stroke="${C.y}" stroke-width="2"/>`),
 cards:()=>tile(`${[-1,0,1].map(i=>`<rect x="${24+i*12}" y="${10+Math.abs(i)*3}" width="16" height="26" rx="2" fill="#272522" stroke="${i===0?C.y:C.l}" stroke-width="2" transform="rotate(${i*10} ${32+i*12} 28)"/>`).join('')}`),
 run:()=>tile(`${icon('star',20,28,1.2)}${arrow(38,28)}${icon('door',52,28,.9)}`),
 gold:()=>tile(`<g transform="translate(32 30) scale(1.5)">${ICONS.chest.replace('#6b4a1e','#c99a17').replace('#7d5826','#e0b52a')}</g>`),
};

const touchControlTiles=()=>[
 [TILES.stickL(),'Left thumb','push far = sprint'],
 [TILES.stickR(),'Right thumb','aim = shoot'],
 [TILES.icon('dash',1.6),'Dash','free · recharges'],
 [TILES.icon('grenade',1.6),'Hold grenade','slow-mo aim'],
 [TILES.icon('medkit',1.5),'Medkit','heal'],
 [TILES.icon('reload',1.5),'Auto reload','when empty'],
 [TILES.icon('tap',1.5),'Use','doors · machines'],
 [TILES.icon('camera',1.5),'Lost?','camera shows the way'],
];
function deskControlTiles(k){return [
 [tile(`<g transform="translate(32 30) scale(.82)">${keycap(k('moveUp'),0,-12,22)}${keycap(k('moveLeft'),-24,12,22)}${keycap(k('moveDown'),0,12,22)}${keycap(k('moveRight'),24,12,22)}</g>`),'Move',`${k('sprint')} sprint`],
 [TILES.icon('gun',1.6),'Mouse','aim · click fire'],
 [TILES.keys(k('reload')),'Reload',''],
 [TILES.keys(k('ability')),'Ability','dash · recharges'],
 [TILES.keys(k('grenade')),'Hold grenade','slow-mo aim'],
 [TILES.keys(k('medkit')),'Medkit','heal'],
 [TILES.keys(k('interact')),'Use','doors · machines'],
 [TILES.keys(k('map'),k('help')),'Map · Help',''],
];}
function pageTiles(id,{touch,k}){
 if(id==='controls')return touch?touchControlTiles():deskControlTiles(k);
 if(id==='goal')return [
  [TILES.nestHp(),'Shoot nests','they pop'],
  [TILES.goo(),'Goo','slows you'],
  [TILES.regrow(),'Goo creeps back','burn again'],
  [TILES.machine(),'Fix machines','cracks the shield'],
  [TILES.heartGuard(),'Heart guard','rushes out'],
  [TILES.burnHeal(),'Burn = heal','+ chest'],
 ];
 if(id==='grenade')return touch?[
  [TILES.icon('grenade',1.6),'1 · Hold','time slows'],
  [TILES.dragRing(),'2 · Drag','move the ring'],
  [TILES.boom(),'3 · Let go','boom'],
 ]:[
  [TILES.keys(k('grenade')),'1 · Hold','time slows'],
  [TILES.icon('gun',1.6),'2 · Aim','mouse moves ring'],
  [TILES.boom(),'3 · Let go','tap = quick throw'],
 ];
 if(id==='fight')return [
  [TILES.icon('dash',1.6),'Dash','through the swarm'],
  [TILES.lowhp(),'Low health','use a medkit'],
  [TILES.icon('ammo',1.5),'Ammo','chests · cases'],
  [TILES.elite(),'Glowing roach','elite: tougher'],
 ];
 if(id==='perks')return [
  [TILES.roomClear(),'Burn a nest','room is yours'],
  [TILES.cards(),'Pick 1 of 3',''],
  [TILES.run(),'Lasts this run','gone after'],
  [TILES.gold(),'Gold chest','rare perk'],
 ];
 if(id==='base')return [
  [TILES.icon('coin',1.6),'Armory','coins → guns'],
  [TILES.icon('rank',1.6),'Rank up','pick an unlock'],
  [TILES.icon('bolt',1.6),'Power','needed for ops'],
  [TILES.icon('medal',1.6),'Career','tasks → coins'],
  [TILES.icon('infinity',1.6),'Horde','endless waves'],
  [TILES.icon('calendar',1.5),'Daily','new every day'],
 ];
 return [];
}
function scene(id,{touch,k}){
 if(id==='controls')return touch?SCENES.controlsTouch():SCENES.controlsDesk(k);
 if(id==='grenade')return SCENES.grenade(touch);
 return SCENES[id]?.()??'';
}
/** Everything a page shows, as plain data (for tests and for the DOM builder). */
export function manualPage(id,{touch=false,bindings=DEFAULT_BINDINGS}={}){
 const page=MANUAL_PAGES.find(p=>p.id===id);if(!page)return null;
 const k=name=>formatKey(bindings?.[name]??DEFAULT_BINDINGS[name]);
 return {...page,scene:scene(id,{touch,k}),tiles:pageTiles(id,{touch,k}).map(([art,caption,sub])=>({art,caption,sub:sub||''}))};
}
const TAB_ICONS={controls:'tap',goal:'',grenade:'grenade',fight:'dash',perks:'star',base:'medal'};
function tabArt(id){if(id==='goal')return svg('-14 -14 28 28',`<g transform="scale(.6)">${nest(0,0,1)}</g>`,'htp-tab-art');return svg('-14 -14 28 28',ICONS[TAB_ICONS[id]]??'','htp-tab-art');}

export function createHowToPlay({doc=globalThis.document,touch=()=>false,getBindings=()=>DEFAULT_BINDINGS,onReplayTraining=null,onOpenChange=()=>{}}={}){
 let root=null,pages=[],index=0,briefing=null,onClosed=null,swipeX=null,previousFocus=null;
 const isOpen=()=>!!root;
 function el(tag,cls,txt){const n=doc.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
 function btn(cls,label,fn,txt){const b=el('button',cls,txt);b.type='button';b.setAttribute('aria-label',label);b.onclick=fn;return b;}
 function render(){
  if(!root)return;const id=pages[index],data=manualPage(id,{touch:!!touch(),bindings:getBindings()});
  root.replaceChildren();
  const card=el('div','htp-card');card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.setAttribute('aria-label',briefing?'Briefing: '+data.title:'How to play: '+data.title);
  const head=el('header','htp-head');
  if(briefing){head.append(el('small','htp-kicker',briefing==='base'?'NEW AT BASE':'BRIEFING'));}
  else{const tabs=el('nav','htp-tabs');tabs.setAttribute('aria-label','Manual pages');
   MANUAL_PAGES.forEach((p,i)=>{const t=btn('htp-tab'+(i===index?' active':''),p.tab,()=>go(i));t.innerHTML=tabArt(p.id);t.append(el('span','',p.tab));if(i===index)t.setAttribute('aria-current','page');tabs.append(t);});head.append(tabs);}
  head.append(btn('htp-close','Close',()=>close(),'✕'));card.append(head);
  const body=el('div','htp-body');
  body.append(el('h2','htp-title',data.title));
  const stage=el('div','htp-scene');stage.innerHTML=data.scene;body.append(stage);
  const grid=el('div','htp-tiles htp-tiles-'+data.tiles.length);
  for(const t of data.tiles){const cell=el('div','htp-tilecell');const art=el('div','htp-tile-pic');art.innerHTML=t.art;cell.append(art,el('strong','',t.caption));if(t.sub)cell.append(el('small','',t.sub));grid.append(cell);}
  body.append(grid);card.append(body);
  const foot=el('footer','htp-foot');
  const prev=btn('htp-nav prev','Previous page',()=>go(index-1),'◂');prev.disabled=index===0;
  const dots=el('div','htp-dots');pages.forEach((_,i)=>{const d=el('i',i===index?'on':'');dots.append(d);});
  const last=index===pages.length-1;
  const next=btn('htp-nav next'+(last?' done':''),last?(briefing?'Got it':'Close'):'Next page',()=>last?close():go(index+1),last?(briefing?'GOT IT ▸':'CLOSE'):'▸');
  foot.append(prev,dots,next);
  if(!briefing&&onReplayTraining){const replay=btn('htp-replay','Replay Boot Camp training',()=>{close();onReplayTraining();},'');replay.innerHTML=`${svg('-12 -12 24 24',`<path d="M-5-8l13 8-13 8z" fill="${C.y}"/>`,'htp-tab-art')}<span>Replay Boot Camp</span>`;foot.append(replay);}
  card.append(foot);root.append(card);
  next.focus?.();
 }
 function go(i){if(i<0||i>=pages.length)return;index=i;render();}
 function onKey(e){if(!root)return;if(e.key==='Escape'||e.key==='Backspace'){e.preventDefault();e.stopImmediatePropagation();close();}else if(e.key==='ArrowRight'){e.preventDefault();e.stopImmediatePropagation();go(index+1);}else if(e.key==='ArrowLeft'){e.preventDefault();e.stopImmediatePropagation();go(index-1);}else if(e.key!=='Tab'&&e.key!=='Enter'&&e.key!==' ')e.stopImmediatePropagation();}
 function onBack(e){if(!root)return;e.preventDefault();e.stopImmediatePropagation();close();}
 function open({page='controls',briefing:kind=null,onClose=null}={}){
  if(root)close(false);
  briefing=kind&&BRIEFINGS[kind]?kind:null;pages=briefing?[...BRIEFINGS[briefing]]:MANUAL_PAGES.map(p=>p.id);index=Math.max(0,pages.indexOf(page));onClosed=onClose;
  previousFocus=doc.activeElement;root=el('section','htp-overlay'+(briefing?' briefing':''));root.id='how-to-play';
  root.addEventListener('pointerdown',e=>{swipeX=e.clientX;});root.addEventListener('pointerup',e=>{if(swipeX===null)return;const dx=e.clientX-swipeX;swipeX=null;if(Math.abs(dx)>60&&!e.target.closest?.('button'))go(index+(dx<0?1:-1));});
  root.addEventListener('click',e=>{if(e.target===root)close();});
  doc.body.append(root);doc.addEventListener('keydown',onKey,true);globalThis.addEventListener?.('nulldelve-back',onBack,true);
  render();try{onOpenChange(true);}catch{}return true;
 }
 function close(notify=true){
  if(!root)return false;root.remove();root=null;doc.removeEventListener('keydown',onKey,true);globalThis.removeEventListener?.('nulldelve-back',onBack,true);
  const done=onClosed;onClosed=null;try{previousFocus?.focus?.();}catch{}previousFocus=null;
  if(notify){try{onOpenChange(false);}catch{}try{done?.();}catch{}}return true;
 }
 return {open,close,isOpen,refresh:render,get page(){return pages[index]??null;}};
}

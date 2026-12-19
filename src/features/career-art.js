/**
 * Pictures for the Career screen: stat icons, roach portraits, operator
 * figures in each outfit, specialist emblems, medals and progress rings.
 * Everything is inline SVG built from fixed data in this file, so the
 * screen needs no image files and no WebGL.
 */
const Y='#ffc400',W='#f6f4ee',K='#0b0b0a',M='#6f6a60';

const svg=(body,vb='0 0 64 64',cls='')=>`<svg class="${cls}" viewBox="${vb}" aria-hidden="true" focusable="false">${body}</svg>`;

/** Top-down roach, coloured and shaped per variant. Unknown ones are a black silhouette. */
const ROACH_LOOK={
 normal:{c:'#8a6a45',s:1},
 runner:{c:'#c9a070',s:.8,lean:true},
 spitter:{c:'#a47a42',s:1,sac:'#9be15d'},
 brute:{c:'#6b4a30',s:1.2,wide:true},
 charger:{c:'#8b3d2a',s:1.05,horns:true},
 screecher:{c:'#95648e',s:1,rings:true},
 leaper:{c:'#d6d2c4',s:.95,jump:true},
 mender:{c:'#657f89',s:1,cross:true},
 sentinel:{c:'#4d5560',s:1.05,plate:true},
 boss:{c:'#7a2b2b',s:1.25,crown:true,wide:true}
};
export function roachArt(id,known=true){
 const L=ROACH_LOOK[id]??ROACH_LOOK.normal,c=known?L.c:'#151412',line=known?'#1a120b':'#2b2a27';
 const bw=(L.wide?17:L.lean?11:14)*L.s,bh=22*L.s,hy=60-bh-8;
 let legs='';for(const [y,dx] of [[62,1],[72,1.15],[82,1.25]]){const len=(L.jump&&y===82?26:16)*L.s*dx;
  legs+=`<path d="M${50-bw*.7} ${y} l${-len} ${y===62?-8:y===82?10:2}" /><path d="M${50+bw*.7} ${y} l${len} ${y===62?-8:y===82?10:2}" />`;}
 let extra='';
 if(known){
  if(L.sac)extra+=`<ellipse cx="50" cy="84" rx="${bw*.55}" ry="${bh*.35}" fill="${L.sac}" opacity=".9"/>`;
  if(L.horns)extra+=`<path d="M44 ${hy-4} l-6 -12 l9 7 z M56 ${hy-4} l6 -12 l-9 7 z" fill="#e8d9b5"/>`;
  if(L.rings)extra+=`<g fill="none" stroke="#e7b6e0" stroke-width="2.5" opacity=".8"><circle cx="50" cy="${hy}" r="20"/><circle cx="50" cy="${hy}" r="30" opacity=".5"/></g>`;
  if(L.cross)extra+=`<path d="M46 66h8v-8h6v8h8" fill="none"/><rect x="47" y="64" width="6" height="18" fill="#7bd88f"/><rect x="41" y="70" width="18" height="6" fill="#7bd88f"/>`;
  if(L.plate)extra+=`<path d="M${50-bw-3} ${hy+2} Q50 ${hy-16} ${50+bw+3} ${hy+2} L${50+bw} ${hy+12} L${50-bw} ${hy+12} Z" fill="#9aa4ad" stroke="#1d2126" stroke-width="2"/>`;
  if(L.crown)extra+=`<path d="M38 ${hy-12} l4 -12 l8 8 l8 -8 l4 12 z" fill="${Y}" stroke="${K}" stroke-width="2"/>`;
 }
 const body=`<g stroke="${line}" stroke-width="3" stroke-linecap="round" fill="none">${legs}<path d="M46 ${hy-6} q-8 -14 -16 -18 M54 ${hy-6} q8 -14 16 -18"/></g>
  <ellipse cx="50" cy="${60+bh*.35}" rx="${bw}" ry="${bh}" fill="${c}" stroke="${line}" stroke-width="3"/>
  ${known?`<path d="M50 ${60-bh*.5} V${60+bh*1.25}" stroke="${line}" stroke-width="2" opacity=".6"/>`:''}
  <ellipse cx="50" cy="${hy}" rx="${9*L.s}" ry="${8*L.s}" fill="${c}" stroke="${line}" stroke-width="3"/>
  ${known?`<circle cx="${50-4*L.s}" cy="${hy-2}" r="1.8" fill="${L.crown?'#ff3b26':'#f6e7c2'}"/><circle cx="${50+4*L.s}" cy="${hy-2}" r="1.8" fill="${L.crown?'#ff3b26':'#f6e7c2'}"/>`:''}
  ${extra}${known?'':`<text x="50" y="76" text-anchor="middle" font-family="Bebas Neue,Impact,sans-serif" font-size="34" fill="#8a8478">?</text>`}`;
 return svg(body,'0 0 100 110','roach-art');
}

const hex=n=>'#'+n.toString(16).padStart(6,'0');
/** Front-facing operator in an outfit's colours (null = standard issue). */
export function operatorArt(colors){
 const cl=hex(colors?.cloth??0x65705a),dk=hex(colors?.dark??0x414d3e),ar=hex(colors?.armor??0x3b4a40);
 return svg(`<g stroke="${K}" stroke-width="3" stroke-linejoin="round">
  <rect x="34" y="84" width="13" height="30" fill="${cl}"/><rect x="53" y="84" width="13" height="30" fill="${cl}"/>
  <rect x="32" y="110" width="16" height="8" fill="${dk}"/><rect x="52" y="110" width="16" height="8" fill="${dk}"/>
  <rect x="20" y="46" width="12" height="34" rx="4" fill="${cl}"/><rect x="68" y="46" width="12" height="34" rx="4" fill="${cl}"/>
  <rect x="30" y="42" width="40" height="46" rx="6" fill="${cl}"/>
  <path d="M32 46h36v30l-6 10h-24l-6-10z" fill="${ar}"/>
  <rect x="38" y="56" width="10" height="9" fill="${dk}"/><rect x="52" y="56" width="10" height="9" fill="${dk}"/>
  <rect x="42" y="34" width="16" height="10" fill="#c79a74"/>
  <path d="M34 28q0-20 16-20t16 20v6h-32z" fill="${ar}"/>
  <rect x="38" y="24" width="24" height="7" fill="${K}"/></g>
  <rect x="40" y="26" width="20" height="2.5" fill="${Y}" opacity=".85"/>`,'0 0 100 122','operator-art');
}

/** Stat icons used by missions and achievements. */
const ICONS={
 kills:`<ellipse cx="32" cy="36" rx="11" ry="15" fill="#8a6a45" stroke="${K}" stroke-width="3"/><circle cx="32" cy="18" r="7" fill="#8a6a45" stroke="${K}" stroke-width="3"/><g stroke="${K}" stroke-width="3" stroke-linecap="round"><path d="M22 30l-10-4M22 40l-11 2M24 48l-9 8M42 30l10-4M42 40l11 2M40 48l9 8"/></g><g stroke="${Y}" stroke-width="5" stroke-linecap="round"><path d="M12 12l40 40M52 12l-40 40"/></g>`,
 rooms:`<rect x="16" y="8" width="32" height="50" fill="#3d3a34" stroke="${K}" stroke-width="3"/><path d="M20 12h24v46H20z" fill="${Y}"/><circle cx="39" cy="36" r="3" fill="${K}"/><path d="M8 58h48" stroke="${W}" stroke-width="4"/>`,
 cleanRooms:`<path d="M32 6l22 8v16c0 14-10 24-22 28C20 54 10 44 10 30V14z" fill="#3b7d5a" stroke="${K}" stroke-width="3"/><path d="M22 32l8 8 14-16" fill="none" stroke="${W}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
 elites:`<ellipse cx="32" cy="40" rx="11" ry="14" fill="#8b3d2a" stroke="${K}" stroke-width="3"/><circle cx="32" cy="24" r="7" fill="#8b3d2a" stroke="${K}" stroke-width="3"/><path d="M32 2l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="${Y}" stroke="${K}" stroke-width="2"/>`,
 dodges:`<circle cx="40" cy="14" r="6" fill="${W}"/><path d="M38 22l-8 14 10 6-4 14M30 36l-10 4M38 28l10 6" stroke="${W}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M4 24h14M2 34h12M6 44h10" stroke="${Y}" stroke-width="4" stroke-linecap="round"/>`,
 hordeWave:`<path d="M4 44q7-10 14 0t14 0 14 0 14 0" fill="none" stroke="#ff3b26" stroke-width="5"/><path d="M4 30q7-10 14 0t14 0 14 0 14 0" fill="none" stroke="${Y}" stroke-width="5"/><path d="M4 16q7-10 14 0t14 0 14 0 14 0" fill="none" stroke="${W}" stroke-width="5"/>`,
 perks:`<rect x="10" y="12" width="26" height="38" rx="3" fill="#3d3a34" stroke="${K}" stroke-width="3" transform="rotate(-10 23 31)"/><rect x="26" y="10" width="26" height="38" rx="3" fill="${Y}" stroke="${K}" stroke-width="3" transform="rotate(8 39 29)"/><path d="M40 20l-6 12h6l-3 10 9-14h-6l3-8z" fill="${K}"/>`,
 wins:`<path d="M16 58V6" stroke="${W}" stroke-width="5" stroke-linecap="round"/><path d="M18 8h32l-8 10 8 10H18z" fill="${Y}" stroke="${K}" stroke-width="3"/>`,
 bosses:`<path d="M12 22l8 10 12-18 12 18 8-10-4 26H16z" fill="${Y}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><circle cx="26" cy="38" r="3" fill="${K}"/><circle cx="38" cy="38" r="3" fill="${K}"/><path d="M14 54h36" stroke="${W}" stroke-width="4"/>`,
 evolutions:`<path d="M24 6h16M28 6v16L14 50a6 6 0 0 0 6 8h24a6 6 0 0 0 6-8L36 22V6" fill="#2c2a26" stroke="${W}" stroke-width="3" stroke-linejoin="round"/><path d="M19 42h26l5 8a6 6 0 0 1-6 8H20a6 6 0 0 1-6-8z" fill="#9be15d"/><circle cx="30" cy="34" r="3" fill="#9be15d"/><circle cx="36" cy="28" r="2" fill="#9be15d"/>`,
 finale:`<path d="M6 12h14v12h12v12h12v12h14" fill="none" stroke="${W}" stroke-width="5" stroke-linejoin="round"/><path d="M50 18v16m-6-6 6 6 6-6" fill="none" stroke="${Y}" stroke-width="5" stroke-linecap="round"/>`,
 missions:`<rect x="12" y="10" width="40" height="48" rx="3" fill="#3d3a34" stroke="${K}" stroke-width="3"/><rect x="22" y="6" width="20" height="9" fill="${Y}" stroke="${K}" stroke-width="2"/><path d="M20 30l5 5 9-10M20 46l5 5 9-10" fill="none" stroke="${Y}" stroke-width="4" stroke-linecap="round"/><path d="M38 32h8M38 48h8" stroke="${W}" stroke-width="3"/>`,
 dailyWins:`<rect x="8" y="12" width="48" height="44" rx="3" fill="#3d3a34" stroke="${K}" stroke-width="3"/><rect x="8" y="12" width="48" height="12" fill="#ff3b26"/><path d="M20 6v12M44 6v12" stroke="${W}" stroke-width="4" stroke-linecap="round"/><path d="M22 40l7 7 13-14" fill="none" stroke="${Y}" stroke-width="5" stroke-linecap="round"/>`,
 weeklyWins:`<path d="M18 8h28v14a14 14 0 0 1-28 0z" fill="${Y}" stroke="${K}" stroke-width="3"/><path d="M18 14H8q0 14 12 14M46 14h10q0 14-12 14" fill="none" stroke="${Y}" stroke-width="4"/><rect x="28" y="36" width="8" height="10" fill="${Y}"/><rect x="18" y="46" width="28" height="10" fill="#3d3a34" stroke="${K}" stroke-width="3"/>`,
 coin:`<circle cx="32" cy="32" r="24" fill="${Y}" stroke="${K}" stroke-width="4"/><circle cx="32" cy="32" r="15" fill="none" stroke="#b58a00" stroke-width="4"/><path d="M32 22v20" stroke="#b58a00" stroke-width="5" stroke-linecap="round"/>`,
 lock:`<rect x="14" y="28" width="36" height="28" rx="3" fill="${M}" stroke="${K}" stroke-width="3"/><path d="M22 28v-8a10 10 0 0 1 20 0v8" fill="none" stroke="${M}" stroke-width="6"/><circle cx="32" cy="42" r="4" fill="${K}"/>`,
 check:`<path d="M12 34l13 13 27-28" fill="none" stroke="${Y}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`,
 // Tab icons
 tabMissions:'',tabAchievements:'',tabSpecialists:'',tabOutfits:'',tabBestiary:'',
 // Weekly modifiers
 fast:`<path d="M8 18l16 14-16 14M28 18l16 14-16 14" fill="none" stroke="${Y}" stroke-width="6" stroke-linejoin="round"/><path d="M48 16v32" stroke="${W}" stroke-width="5"/>`,
 tough:`<path d="M32 6l22 8v16c0 14-10 24-22 28C20 54 10 44 10 30V14z" fill="#8a6a45" stroke="${K}" stroke-width="3"/><path d="M18 26h28M16 38h32" stroke="${K}" stroke-width="3"/>`,
 glass:`<path d="M14 54l18-48 18 48z" fill="#ff3b26" stroke="${K}" stroke-width="3"/><path d="M32 20l-4 12 8 4-4 12" fill="none" stroke="${W}" stroke-width="3"/>`,
 chain:`<circle cx="32" cy="32" r="10" fill="${Y}"/><g stroke="${Y}" stroke-width="4" stroke-linecap="round"><path d="M32 4v10M32 50v10M4 32h10M50 32h10M12 12l7 7M45 45l7 7M52 12l-7 7M19 45l-7 7"/></g>`,
 sprint:`<path d="M36 4L14 36h14l-4 24 26-36H36z" fill="${Y}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>`
};
ICONS.variant=ICONS.kills;ICONS.elitesMod=ICONS.elites;
ICONS.tabMissions=ICONS.missions;ICONS.tabAchievements=`<circle cx="32" cy="38" r="18" fill="${Y}" stroke="${K}" stroke-width="3"/><path d="M22 4h8l2 16M42 4h-8l-2 16" fill="none" stroke="#ff3b26" stroke-width="6"/><path d="M32 28l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="${K}"/>`;
ICONS.tabSpecialists=`<circle cx="22" cy="20" r="9" fill="${W}"/><path d="M6 54a16 16 0 0 1 32 0z" fill="${W}"/><circle cx="44" cy="22" r="8" fill="${Y}"/><path d="M30 56a14 14 0 0 1 28 0z" fill="${Y}"/>`;
ICONS.tabOutfits=`<path d="M22 6l10 6 10-6 16 10-6 12-6-3v33H18V25l-6 3-6-12z" fill="${Y}" stroke="${K}" stroke-width="3" stroke-linejoin="round"/><path d="M26 30h12" stroke="${K}" stroke-width="3"/>`;
ICONS.tabBestiary=`<ellipse cx="32" cy="38" rx="12" ry="17" fill="#8a6a45" stroke="${K}" stroke-width="3"/><circle cx="32" cy="17" r="8" fill="#8a6a45" stroke="${K}" stroke-width="3"/><g stroke="${W}" stroke-width="3" stroke-linecap="round"><path d="M20 30l-12-5M20 42l-13 3M23 52l-9 8M44 30l12-5M44 42l13 3M41 52l9 8M28 11l-6-8M36 11l6-8"/></g>`;

export function icon(name,cls='career-icon'){return svg(ICONS[name]??ICONS.missions,'0 0 64 64',cls);}
export const hasIcon=name=>name in ICONS;

/** Round progress ring with an icon in the middle. */
export function ringArt(name,progress,goal,{done=false,locked=false,variant=null}={}){
 const f=Math.max(0,Math.min(1,progress/Math.max(1,goal))),R=44,C=2*Math.PI*R;
 const inner=variant?roachArt(variant,true).replace('<svg','<svg x="22" y="20" width="56" height="62"'):svg(ICONS[locked?'lock':name]??ICONS.missions,'0 0 64 64').replace('<svg','<svg x="24" y="24" width="52" height="52"');
 return `<svg class="career-ring${done?' done':''}${locked?' locked':''}" viewBox="0 0 100 100" aria-hidden="true">
  <circle cx="50" cy="50" r="${R}" fill="#151412" stroke="#2c2a26" stroke-width="9"/>
  <circle cx="50" cy="50" r="${R}" fill="none" stroke="${done?Y:'#d9a400'}" stroke-width="9" stroke-dasharray="${(C*f).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)" stroke-linecap="${f>0&&f<1?'round':'butt'}"/>
  ${inner}</svg>`;
}

/** Specialist emblem: an operator figure with a coloured badge for the role. */
const ROLE={
 operator:{color:'#b5afa2',mark:`<path d="M20 4l4.5 9 10 1.5-7.2 7 1.7 10-9-4.7-9 4.7 1.7-10-7.2-7 10-1.5z" fill="${K}"/>`},
 medic:{color:'#7bd88f',mark:`<path d="M16 6h8v10h10v8H24v10h-8V24H6v-8h10z" fill="${K}"/>`},
 scout:{color:'#5fc4ff',mark:`<path d="M6 30L20 6l14 24-14-8z" fill="${K}"/>`},
 sharpshooter:{color:'#ff3b26',mark:`<g fill="none" stroke="${K}" stroke-width="3.5"><circle cx="20" cy="20" r="11"/><path d="M20 2v10M20 28v10M2 20h10M28 20h10"/></g>`},
 heavy:{color:'#ffc400',mark:`<path d="M20 4l14 5v10c0 9-6 15-14 18C12 34 6 28 6 19V9z" fill="${K}"/>`},
 demolitionist:{color:'#ff8a3d',mark:`<circle cx="18" cy="24" r="12" fill="${K}"/><path d="M26 14l6-6" stroke="${K}" stroke-width="4"/><path d="M32 4l2 4 4 1-3 3" fill="none" stroke="${K}" stroke-width="2.5"/>`}
};
export const roleColor=id=>(ROLE[id]??ROLE.operator).color;
export function specialistArt(id){
 const r=ROLE[id]??ROLE.operator;
 return `<span class="specialist-art" style="--role:${r.color}">${operatorArt(null)}${svg(`<circle cx="20" cy="20" r="19" fill="${r.color}" stroke="${K}" stroke-width="3"/>${r.mark}`,'0 0 40 40','specialist-badge')}</span>`;
}

/** Specialist effects as three bars plus up/down, relative to the standard Operator. */
export function specialistStats(effects={}){
 const hp=100+(effects.bonusHp??0),take=effects.damageTaken??1;
 const tough=Math.round(hp/take);
 const speed=Math.round(100*(effects.move??1)*(effects.quickDodge?1.08:1));
 const dmg=Math.round(100*(effects.damage??1)*(1+(effects.critChance??0))/(effects.fireInterval??1)*(effects.blastEvery?1.12:1));
 return [
  {key:'health',label:'HP',value:tough,base:100,min:70,max:150},
  {key:'speed',label:'SPD',value:speed,base:100,min:80,max:125},
  {key:'damage',label:'DMG',value:dmg,base:100,min:80,max:130}
 ];
}

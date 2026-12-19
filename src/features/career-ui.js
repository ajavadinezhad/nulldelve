/**
 * Career screen: missions, achievements, specialists, outfits and the bestiary.
 * One full-screen panel with five picture tabs, opened from the main menu.
 * Mostly pictures: progress rings, medals, roach portraits and operator
 * figures. Longer text only appears in the info strip when a tile is tapped.
 */
import {SPECIALISTS,OUTFITS} from './loadout.js?v=gunswap-r95';
import {WEEKLY_MODIFIERS} from './weekly.js?v=gunswap-r95';
import {icon,ringArt,roachArt,operatorArt,specialistArt,specialistStats,roleColor} from './career-art.js?v=gunswap-r95';
import {VARIANT_LABEL,HORDE_MILESTONES,hordeMilestoneCoins,msUntilNextDay} from './career.js?v=gunswap-r95';

export const BESTIARY=Object.freeze([
 {id:'normal',tip:'Fast in a crowd, weak alone. Back up and keep firing.'},
 {id:'runner',tip:'Tiny and quick. It lunges in a straight line, so step sideways.'},
 {id:'spitter',tip:'Spits a fan of three acid globs. Move across the fan, not away from it.'},
 {id:'brute',tip:'Slow and tough, bites hard. Keep your distance and reload early.'},
 {id:'charger',tip:'Lowers its head, then charges. Dodge just as it starts.'},
 {id:'screecher',tip:'Sends out an expanding ring. Dodge through the ring to stay safe.'},
 {id:'leaper',tip:'Jumps the last few metres. Fire while it lands.'},
 {id:'mender',tip:'Heals nearby roaches. Kill it first.'},
 {id:'sentinel',tip:'Armoured at the front. Flank it or use a grenade.'},
 {id:'boss',tip:'Each operation has its own boss. Below half health it calls help.'}
]);
const TABS=[['missions','Missions','tabMissions'],['achievements','Medals','tabAchievements'],['specialists','Squad','tabSpecialists'],['outfits','Outfits','tabOutfits'],['bestiary','Roaches','tabBestiary']];

function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
/** Element whose inner markup is SVG built in career-art.js from fixed data. */
function art(tag,cls,markup){const n=el(tag,cls);n.innerHTML=markup;return n;}
function hours(ms){const h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000);return h?`${h}h ${m}m`:`${m}m`;}
const num=n=>n>=10000?Math.round(n/1000)+'k':n.toLocaleString('en-US');
function coinChip(amount,cls=''){const c=el('span','career-coins '+cls);c.append(art('i','',icon('coin','coin-icon')),el('b','',`+${amount}`));return c;}
function sectionHead(iconName,title,aside){const h=el('h3','career-head');h.append(art('i','',icon(iconName,'head-icon')),el('span','',title));if(aside)h.append(el('small','',aside));return h;}

export function createCareerScreen({career,claim=async()=>({ok:false}),onClose=()=>{},onChange=()=>{},getWeekly=()=>null}){
 const root=el('section','career-screen');root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Career');
 document.body.append(root);
 let tab='missions',status='',info=null,focusKey=null;
 function claimButton(id,amount){const b=el('button','career-claim');b.type='button';b.setAttribute('aria-label',`Collect ${amount} coins`);b.append(art('i','',icon('coin','coin-icon')),el('b','',`+${amount}`));
  b.onclick=async e=>{e.stopPropagation();b.disabled=true;const r=await claim(id).catch(()=>({ok:false}));if(r?.ok||r?.alreadyClaimed){career.markClaimed(id);status=r.ok?`+${r.amount} coins${r.xp?` · +${r.xp} XP`:''}`:'Already collected.';}else status=r?.message||'Could not collect right now.';render();onChange();};return b;}
 /** Tapping a tile shows its full description in the info strip. */
 function tappable(node,key,text){node.dataset.key=key;node.tabIndex=0;node.setAttribute('role','button');if(text)node.setAttribute('aria-label',text);
  const show=()=>{info={key,text};focusKey=key;for(const n of root.querySelectorAll('[data-key].picked'))n.classList.remove('picked');node.classList.add('picked');const s=root.querySelector('.career-info');if(s){s.textContent=text;s.hidden=!text;}};
  node.addEventListener('click',show);node.addEventListener('keydown',e=>{if(e.code==='Enter'||e.code==='Space'){e.preventDefault();show();}});
  if(info?.key===key)node.classList.add('picked');return node;}
 function missionTile(m){
  const t=el('div','mission-tile'+(m.done?' done':'')+(m.claimed?' claimed':''));
  t.append(art('div','mission-ring',ringArt(m.stat,m.progress,m.goal,{done:m.done,variant:m.variant})));
  const mid=el('div','mission-mid');const count=el('div','mission-count');count.append(el('b','',num(Math.min(m.progress,m.goal))),el('span','',` / ${num(m.goal)}`));mid.append(count,el('small','',m.text));t.append(mid);
  if(m.claimed)t.append(art('i','mission-check',icon('check')));else if(m.done)t.append(claimButton(m.id,m.coins));else t.append(coinChip(m.coins,'muted'));
  return tappable(t,m.id,`${m.text}. Reward ${m.coins} coins.`);}
 function drawWeekly(list){const wk=getWeekly();if(!wk)return;
  list.append(sectionHead('weeklyWins','Weekly challenge',wk.operation?(wk.claimed?'Beaten':'+200'):null));
  const card=el('div','weekly-card'+(wk.claimed?' claimed':'')+(wk.operation?'':' locked'));
  if(!wk.operation){card.append(art('i','weekly-lock',icon('lock')),el('b','weekly-name','Clear op 01'));list.append(tappable(card,'weekly','Finish operation 01 to unlock the weekly challenge.'));return;}
  const left=el('div','weekly-left');left.append(el('b','weekly-name',wk.name));const mods=el('div','weekly-mods');
  for(const k of wk.modifiers){const chip=el('span','weekly-mod');chip.append(art('i','',icon(k==='elites'?'elitesMod':k)),el('span','',WEEKLY_MODIFIERS[k].name));mods.append(chip);}
  left.append(mods);card.append(left);
  const play=el('button','weekly-play'+(wk.claimed?' again':''));play.type='button';play.setAttribute('aria-label',wk.claimed?'Play again':'Play');play.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z" fill="currentColor"/></svg>';play.onclick=e=>{e.stopPropagation();wk.play();};card.append(play);
  list.append(tappable(card,'weekly',wk.modifiers.map(k=>WEEKLY_MODIFIERS[k].text).join(' ')+(wk.claimed?' Beaten this week. New on Monday.':' Beat it once this week for +200 coins and +150 XP.')));}
 function drawHorde(list){const best=career.hordeBest(),ms=HORDE_MILESTONES,n=ms.length;list.append(sectionHead('hordeWave','Horde',`Best wave ${best}`));
  const i=ms.findIndex(w=>best<w);const frac=i<0?1:i===0?0:(i-1+(best-ms[i-1])/(ms[i]-ms[i-1]))/(n-1);
  const track=el('div','horde-track');const rail=el('i','horde-rail');const fill=el('span');fill.style.width=(100*frac).toFixed(1)+'%';rail.append(fill);track.append(rail);
  for(const w of ms){const id='horde.'+w,got=best>=w,claimed=career.isClaimed(id),amount=hordeMilestoneCoins(w);
   const node=el('div','horde-node'+(got?' got':'')+(claimed?' claimed':''));node.append(el('b','horde-wave',String(w)));
   if(claimed)node.append(art('i','horde-mark',icon('check')));else if(got)node.append(claimButton(id,amount));else node.append(coinChip(amount,'muted small'));
   track.append(tappable(node,id,`Reach wave ${w} in Horde for ${amount} coins.`));}
  list.append(track);}
 function drawMissions(list){
  drawWeekly(list);
  list.append(sectionHead('dailyWins','Daily',`New in ${hours(msUntilNextDay())}`));
  const d=el('div','mission-grid');for(const m of career.missionList('daily'))d.append(missionTile(m));list.append(d);
  list.append(sectionHead('missions','This week','New Monday'));
  const w=el('div','mission-grid');for(const m of career.missionList('weekly'))w.append(missionTile(m));list.append(w);
  drawHorde(list);
 }
 function rewardThumb(unlock){if(!unlock)return null;const [kind,id]=unlock.split(':');
  const t=el('span','medal-reward '+kind);t.innerHTML=kind==='outfit'?operatorArt(OUTFITS.find(o=>o.id===id)?.colors):specialistArt(id);return t;}
 function drawAchievements(list){const all=career.achievementList(),earned=all.filter(a=>a.done).length;
  const top=el('div','medal-summary');const bar=el('i','medal-bar');const f=el('span');f.style.width=Math.round(100*earned/all.length)+'%';bar.append(f);top.append(art('i','',icon('tabAchievements','head-icon')),el('b','',`${earned}`),el('span','',`/ ${all.length}`),bar);list.append(top);
  const grid=el('div','medal-grid');list.append(grid);
  for(const a of all){const m=el('div','medal'+(a.done?' done':'')+(a.claimed?' claimed':'')+(a.done&&!a.claimed?' ready':''));
   const stat=a.stat==='hordeWave'?'hordeWave':a.stat;m.append(art('div','medal-ring',ringArt(stat,a.progress,a.goal,{done:a.done})));
   const r=rewardThumb(a.unlock);if(r)m.append(r);
   m.append(el('b','medal-name',a.name));
   if(a.done&&!a.claimed)m.append(claimButton('ach.'+a.id,a.coins));else if(a.claimed)m.append(art('i','medal-check',icon('check')));else m.append(el('span','medal-count',`${num(a.progress)}/${num(a.goal)}`));
   const unlock=a.unlock?a.unlock.startsWith('specialist:')?` Unlocks specialist: ${SPECIALISTS.find(s=>s.id===a.unlock.slice(11))?.name}.`:` Unlocks outfit: ${OUTFITS.find(o=>o.id===a.unlock.slice(7))?.name}.`:'';
   grid.append(tappable(m,'ach.'+a.id,`${a.name}: ${a.text} ${a.coins} coins.${unlock}`));}}
 function statBars(effects){const box=el('div','spec-stats');
  for(const s of specialistStats(effects)){const row=el('div','spec-stat '+(s.value>s.base?'up':s.value<s.base?'down':'even'));
   const track=el('i','spec-track');const pct=v=>Math.max(4,Math.min(100,100*(v-s.min)/(s.max-s.min)));
   const base=el('span','spec-base');base.style.width=pct(s.base)+'%';const val=el('span','spec-val');val.style.width=pct(s.value)+'%';track.append(val,base);
   row.append(el('b','',s.label),track,el('small','',s.value>s.base?'▲':s.value<s.base?'▼':'')) ;box.append(row);}
  return box;}
 function drawPicker(list,kind,items){const open=career.unlocked(),current=kind==='specialist'?career.specialist():career.outfit();
  const grid=el('div','career-gallery '+kind);list.append(grid);
  for(const item of items){const has=open.has(kind+':'+item.id),b=el('button','gallery-card'+(item.id===current?' selected':'')+(has?'':' locked'));b.type='button';
   if(kind==='specialist')b.style.setProperty('--role',roleColor(item.id));
   const stage=art('div','gallery-stage',kind==='outfit'?operatorArt(item.colors):specialistArt(item.id));
   if(!has)stage.append(art('i','gallery-lock',icon('lock')));if(item.id===current)stage.append(art('i','gallery-on',icon('check')));
   b.append(stage,el('b','gallery-name',item.name));
   if(kind==='specialist')b.append(statBars(item.effects));
   const detail=kind==='specialist'?`${item.name}: ${item.text}${has?'':' Locked. '+item.unlockText+'.'}${kind==='specialist'?' Not used in Daily Breach or the weekly challenge.':''}`:`${item.name}.${has?'':' Locked. '+item.unlockText+'.'}`;
   b.setAttribute('aria-label',detail);b.dataset.key=kind+':'+item.id;if(info?.key===b.dataset.key)b.classList.add('picked');
   b.onclick=()=>{info={key:b.dataset.key,text:detail};focusKey=b.dataset.key;if(has&&career.choose(kind,item.id)){status=`${item.name} selected.`;onChange();}render();};
   grid.append(b);}}
 function drawBestiary(list){const kills=career.variantKills();const met=BESTIARY.filter(e=>kills[e.id]).length;
  const top=el('div','medal-summary');const bar=el('i','medal-bar');const f=el('span');f.style.width=Math.round(100*met/BESTIARY.length)+'%';bar.append(f);top.append(art('i','',icon('tabBestiary','head-icon')),el('b','',String(met)),el('span','',`/ ${BESTIARY.length}`),bar);list.append(top);
  const grid=el('div','career-gallery bestiary');list.append(grid);
  for(const entry of BESTIARY){const n=kills[entry.id]??0,card=el('div','gallery-card beast'+(n?'':' locked')+(entry.id==='boss'?' boss':''));
   card.append(art('div','gallery-stage',roachArt(entry.id,!!n)),el('b','gallery-name',n?VARIANT_LABEL[entry.id]:'???'));
   if(n){const c=el('span','beast-kills');c.append(art('i','',icon('kills','kill-icon')),el('b','',num(n)));card.append(c);}
   grid.append(tappable(card,'beast:'+entry.id,n?`${VARIANT_LABEL[entry.id]}: ${entry.tip}`:'Not met yet. Kill one to add it here.'));}}
 function render(){
  root.replaceChildren();const head=el('header','career-header');const back=el('button','career-back');back.type='button';back.setAttribute('aria-label','Back');back.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="square"/></svg>';back.onclick=close;head.append(back,el('h2','','Career'));
  const pending=career.claimable().length;if(pending){const b=el('span','career-badge');b.setAttribute('aria-label',`${pending} rewards to collect`);b.append(art('i','',icon('coin','coin-icon')),el('b','',String(pending)));head.append(b);}root.append(head);
  const tabs=el('nav','career-tabs');tabs.setAttribute('role','tablist');
  const dot=id=>id==='missions'?career.claimable().some(c=>c.startsWith('mission.')||c.startsWith('horde.')):id==='achievements'?career.claimable().some(c=>c.startsWith('ach.')):false;
  for(const [id,label,ic] of TABS){const t=el('button','career-tab'+(id===tab?' active':''));t.type='button';t.setAttribute('role','tab');t.setAttribute('aria-selected',String(id===tab));t.append(art('i','',icon(ic,'tab-icon')),el('span','',label));if(dot(id))t.append(el('i','tab-dot'));t.onclick=()=>{tab=id;status='';info=null;render();};tabs.append(t);}root.append(tabs);
  const list=el('div','career-list');root.append(list);
  if(tab==='missions')drawMissions(list);else if(tab==='achievements')drawAchievements(list);else if(tab==='specialists')drawPicker(list,'specialist',SPECIALISTS);else if(tab==='outfits')drawPicker(list,'outfit',OUTFITS);else drawBestiary(list);
  const strip=el('p','career-info',info?.text??'');strip.hidden=!info?.text;strip.setAttribute('aria-live','polite');root.append(strip);
  const s=el('p','career-status',status);s.setAttribute('role','status');root.append(s);
  if(focusKey){const n=[...root.querySelectorAll('[data-key]')].find(x=>x.dataset.key===focusKey);n?.focus({preventScroll:true});}
 }
 function open(start){if(start)tab=start;status='';info=null;focusKey=null;career.reload();render();root.hidden=false;root.querySelector('.career-tab.active')?.focus({preventScroll:true});}
 function close(){root.hidden=true;onClose();}
 root.addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();e.stopPropagation();close();}});
 return {open,close,isOpen:()=>!root.hidden};
}

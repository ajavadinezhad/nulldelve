/**
 * Career screen: missions, achievements, specialists, outfits and the bestiary.
 * One full-screen panel with five tabs, opened from the main menu.
 */
import {SPECIALISTS,OUTFITS} from './loadout.js?v=hordetop-r83';
import {WEEKLY_MODIFIERS} from './weekly.js?v=hordetop-r83';
import {VARIANT_LABEL,HORDE_MILESTONES,hordeMilestoneCoins,msUntilNextDay} from './career.js?v=hordetop-r83';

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
const COLORS={normal:'#8a6a45',runner:'#c9a070',spitter:'#a47a42',brute:'#6b4a30',charger:'#8b3d2a',screecher:'#95648e',leaper:'#d6d2c4',mender:'#657f89',sentinel:'#4d5560',boss:'#5a2626'};
const TABS=[['missions','Missions'],['achievements','Achievements'],['specialists','Specialists'],['outfits','Outfits'],['bestiary','Bestiary']];

function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
function bar(value,goal){const b=el('i','career-bar');const f=el('span');f.style.width=Math.round(100*Math.min(1,value/Math.max(1,goal)))+'%';b.append(f);return b;}
function hours(ms){const h=Math.floor(ms/3600000),m=Math.floor(ms%3600000/60000);return h?`${h}h ${m}m`:`${m}m`;}

export function createCareerScreen({career,claim=async()=>({ok:false}),onClose=()=>{},onChange=()=>{},getWeekly=()=>null}){
 const root=el('section','career-screen');root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Career');
 document.body.append(root);
 let tab='missions',status='';
 function claimButton(id,amount){const b=el('button','career-claim',`Claim +${amount}`);b.type='button';b.onclick=async()=>{b.disabled=true;const r=await claim(id).catch(()=>({ok:false}));if(r?.ok||r?.alreadyClaimed){career.markClaimed(id);status=r.ok?`+${r.amount} coins${r.xp?` · +${r.xp} XP`:''}`:'Already collected.';}else status=r?.message||'Could not collect right now.';render();onChange();};return b;}
 function row({title,text,progress,goal,done,claimed,id,amount,extra}){
  const r=el('div','career-row'+(done?' done':'')+(claimed?' claimed':''));const body=el('div','career-row-body');body.append(el('b','',title));if(text)body.append(el('small','',text));if(goal)body.append(bar(progress,goal),el('span','career-count',`${Math.min(progress,goal).toLocaleString('en-US')} / ${goal.toLocaleString('en-US')}`));if(extra)body.append(el('small','career-unlock',extra));r.append(body);
  if(claimed)r.append(el('span','career-tag','Collected'));else if(done&&id)r.append(claimButton(id,amount));else r.append(el('span','career-tag muted',`+${amount}`));return r;}
 function drawWeekly(list){const wk=getWeekly();if(!wk)return;
  list.append(el('h3','career-head','Weekly challenge'));const card=el('div','career-row career-weekly'+(wk.claimed?' claimed':''));const body=el('div','career-row-body');
  if(!wk.operation){body.append(el('b','','Locked'),el('small','','Finish operation 01 to unlock the weekly challenge.'));card.append(body);list.append(card);return;}
  body.append(el('b','',`${wk.name} · ${wk.modifiers.map(k=>WEEKLY_MODIFIERS[k].name).join(' + ')}`));for(const k of wk.modifiers)body.append(el('small','',WEEKLY_MODIFIERS[k].text));body.append(el('small','career-unlock',wk.claimed?'Beaten this week. A new challenge comes on Monday.':'Beat it once this week for +200 coins and +150 XP. Your standard operator plays it.'));card.append(body);
  const play=el('button','career-claim',wk.claimed?'Play again':'Play');play.type='button';play.onclick=()=>wk.play();card.append(play);list.append(card);}
 function drawMissions(list){
  drawWeekly(list);
  list.append(el('h3','career-head',`Daily · new in ${hours(msUntilNextDay())}`));
  for(const m of career.missionList('daily'))list.append(row({title:m.text,progress:m.progress,goal:m.goal,done:m.done,claimed:m.claimed,id:m.id,amount:m.coins}));
  list.append(el('h3','career-head','Weekly · new every Monday'));
  for(const m of career.missionList('weekly'))list.append(row({title:m.text,progress:m.progress,goal:m.goal,done:m.done,claimed:m.claimed,id:m.id,amount:m.coins}));
  list.append(el('h3','career-head',`Horde records · best wave ${career.hordeBest()}`));
  for(const w of HORDE_MILESTONES)list.append(row({title:`Reach wave ${w}`,progress:career.hordeBest(),goal:w,done:career.hordeBest()>=w,claimed:career.isClaimed('horde.'+w),id:'horde.'+w,amount:hordeMilestoneCoins(w)}));
 }
 function drawAchievements(list){const all=career.achievementList();list.append(el('h3','career-head',`${all.filter(a=>a.done).length} of ${all.length} earned`));
  for(const a of all){const unlock=a.unlock?a.unlock.startsWith('specialist:')?`Unlocks specialist: ${SPECIALISTS.find(s=>s.id===a.unlock.slice(11))?.name}`:`Unlocks outfit: ${OUTFITS.find(o=>o.id===a.unlock.slice(7))?.name}`:null;
   list.append(row({title:a.name,text:a.text,progress:a.progress,goal:a.goal,done:a.done,claimed:a.claimed,id:'ach.'+a.id,amount:a.coins,extra:unlock}));}}
 function drawPicker(list,kind,items){const open=career.unlocked(),current=kind==='specialist'?career.specialist():career.outfit();
  list.append(el('p','career-note',kind==='specialist'?'Your specialist comes with you on campaign runs and in Horde. Daily Breach and the weekly challenge use the standard operator.':'Outfits change your operator\'s colours. Earn them with achievements.'));
  const grid=el('div','career-grid');list.append(grid);
  for(const item of items){const has=open.has(kind+':'+item.id),b=el('button','career-card'+(item.id===current?' selected':'')+(has?'':' locked'));b.type='button';b.disabled=!has;
   if(kind==='outfit'){const sw=el('i','career-swatch');const c=item.colors;sw.style.background=c?`linear-gradient(90deg,#${c.cloth.toString(16).padStart(6,'0')} 0 50%,#${c.armor.toString(16).padStart(6,'0')} 50%)`:'linear-gradient(90deg,#65705a 0 50%,#3b4a40 50%)';b.append(sw);}
   b.append(el('b','',item.name),el('small','',has?(item.text??(item.id===current?'Wearing':'Tap to wear')):`Locked · ${item.unlockText}`));
   if(item.id===current)b.append(el('span','career-tag','Selected'));
   b.onclick=()=>{if(career.choose(kind,item.id)){status=`${item.name} selected.`;render();onChange();}};grid.append(b);}}
 function drawBestiary(list){const kills=career.variantKills();list.append(el('p','career-note','Kill a roach type to add it here.'));const grid=el('div','career-grid');list.append(grid);
  for(const entry of BESTIARY){const n=kills[entry.id]??0,card=el('div','career-card bestiary'+(n?'':' locked'));const icon=el('i','bestiary-icon');icon.style.background=n?COLORS[entry.id]:'#2b2a27';card.append(icon,el('b','',n?VARIANT_LABEL[entry.id]:'Unknown'),el('small','',n?entry.tip:'Not met yet.'));if(n)card.append(el('span','career-count',`${n.toLocaleString('en-US')} killed`));grid.append(card);}}
 function render(){
  root.replaceChildren();const head=el('header','career-header');const back=el('button','career-back','← Back');back.type='button';back.onclick=close;head.append(back,el('h2','','Career'));
  const pending=career.claimable().length;if(pending)head.append(el('span','career-badge',`${pending} to collect`));root.append(head);
  const tabs=el('nav','career-tabs');tabs.setAttribute('role','tablist');for(const [id,label] of TABS){const t=el('button','career-tab'+(id===tab?' active':''),label);t.type='button';t.setAttribute('role','tab');t.setAttribute('aria-selected',String(id===tab));t.onclick=()=>{tab=id;status='';render();};tabs.append(t);}root.append(tabs);
  const list=el('div','career-list');root.append(list);
  if(tab==='missions')drawMissions(list);else if(tab==='achievements')drawAchievements(list);else if(tab==='specialists')drawPicker(list,'specialist',SPECIALISTS);else if(tab==='outfits')drawPicker(list,'outfit',OUTFITS);else drawBestiary(list);
  const s=el('p','career-status',status);s.setAttribute('role','status');root.append(s);
 }
 function open(start){if(start)tab=start;status='';career.reload();render();root.hidden=false;root.querySelector('.career-tab.active')?.focus({preventScroll:true});}
 function close(){root.hidden=true;onClose();}
 root.addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();e.stopPropagation();close();}});
 return {open,close,isOpen:()=>!root.hidden};
}

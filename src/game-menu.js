import {playerLevel} from './player-level.js';
import {avatarPath,operatorAccessReady} from './player-identity.js?v=gunswap-r95';
import {renderAccount} from './account-ui.js?v=gunswap-r95';
import {FIELD_SKILLS,SKILL_BRANCHES,SKILL_NODES,trainingPoints,skillLearnable,fieldSkillUnlocked,fieldSkillEffects} from './field-skills.js?v=gunswap-r95';
import {compatibleStorage} from './storage-compat.js?v=gunswap-r95';
import {formatDuration,operationRecordKey} from './operation-records.js?v=gunswap-r95';
import {createCampaignMap} from './campaign-map.js?v=gunswap-r95';
import {CAMPAIGN_OPERATIONS,isCampaignOperationUnlocked} from './campaign-operations.js?v=gunswap-r95';
import {createItemIcon} from './item-icons.js?v=gunswap-r95';
import {buildMissionPreview} from './mission-previews.js?v=gunswap-r95';
import {renderShop} from './shop-ui.js?v=gunswap-r95';
import {renderDailyCard,renderDailyTile,renderDailyBoard,renderDailyHero} from './daily-board-ui.js?v=gunswap-r95';
import {operatorPortrait} from './lobby-art.js?v=gunswap-r95';
import {operatorPower,REQUIRED_POWER,powerStatus} from './power.js?v=gunswap-r95';
import {rankFromXP,RANK_PATH,RANK_GLYPHS,MAX_RANK,pendingRankPicks,rankOption} from './rank.js?v=gunswap-r95';
import {objectiveCue,operationIntel} from './visual-pass.js?v=gunswap-r95';
import {createRankPreviewPlayer} from './rank-preview.js?v=gunswap-r95';
const rankPreviews=typeof document!=='undefined'&&typeof createRankPreviewPlayer==='function'?createRankPreviewPlayer({still:()=>typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches}):{create:()=>null,play(){},stop(){}};
const rankPreview=id=>{const canvas=rankPreviews.create(id);return canvas?[canvas]:[];};
import {normalizeSettings,DEFAULT_BINDINGS,ACTION_LABELS,BINDING_ACTIONS,validateBinding,formatKey} from './controls.js?v=gunswap-r95';
/** Kept in step with the ?v= cache string, so the footer always names the running build. */
const BUILD_TAG='gunswap-r95';
const SETTINGS_KEY='nulldelve.settings.v1';
const DEFAULT_SETTINGS=normalizeSettings();
const MISSIONS=[
 {id:'campaign',name:'Facility descent',description:'Explore the full facility, restore its systems, recover the intel, and find your way out.',meta:'STORY OPERATION · FULL FACILITY'},
 {id:'siege',name:'Reactor siege',description:'Restore reactor power, defeat the swarm, and hold for the evacuation lift.',meta:'REACTOR ARENA · SURVIVAL'},
 {id:'nest',name:'Nest hunt',description:'Enter the mutated nest and take on the facility’s most dangerous creatures.',meta:'NEST ARENA · MUTATED THREATS'}
];
const DIFFICULTIES=[
 {id:'easy',name:'Recruit / Easy'},
 {id:'normal',name:'Operator / Normal'},
 {id:'hard',name:'Veteran / Hard'}
];
// Targets are Armory upgrade tiers for the equipped primary.
function upgradeTier(armory,type){
 const primary=armory.primary??'carbine',key=primary==='carbine'?'rifle':primary;
 const offer=armory.offers?.find(item=>item.id===key+'.'+type);
 return Math.max(0,Math.min(3,Number(offer?.level??offer?.owned)||0));
}
/** Power from the equipped gun, its upgrade levels and rank. */
function currentPower(current){
 const armory=current?.armory??{};
 try{return operatorPower({primary:armory.primary??'carbine',upgrades:{damage:upgradeTier(armory,'damage'),magazine:upgradeTier(armory,'magazine'),reload:upgradeTier(armory,'reload')},rank:rankFromXP(current?.xp).rank});}catch{return 10;}
}
/** Easy asks a little less Power, Hard a little more; nothing is ever locked. */
function neededPower(operation,difficulty='normal'){const base=REQUIRED_POWER[operation]??REQUIRED_POWER.breach;return Math.round(base*(difficulty==='easy'?.85:difficulty==='hard'?1.15:1));}
/** Bolt icon + "current / needed", colored green, amber or red. */
function powerBadge(power,need,className='power-badge'){
 const status=powerStatus(power,need),badge=element('span',`${className} power-${status}`);
 badge.setAttribute('aria-label',`Power ${power} of ${need} needed, ${status==='ready'?'ready':status==='risky'?'risky':'likely to lose'}`);
 const bolt=element('i','power-bolt');bolt.setAttribute('aria-hidden','true');badge.append(bolt,element('b','',String(power)),element('small','','/'+need));return badge;
}
/** A drawn rank icon (24×24 stroke path) inside a span. */
function rankGlyph(icon,className='rank-glyph'){const span=element('span',className);span.setAttribute('aria-hidden','true');span.innerHTML=`<svg viewBox="0 0 24 24"><path d="${RANK_GLYPHS[icon]??RANK_GLYPHS.bolt}"/></svg>`;return span;}
function readSettings(){try{return normalizeSettings(JSON.parse(compatibleStorage(localStorage).getItem(SETTINGS_KEY)??'{}'));}catch{return normalizeSettings();}}
function element(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;}
function button(text,action,className='menu-button'){const node=element('button',className,text);node.type='button';node.addEventListener('click',action);return node;}
function skillIcon(node){const paths={armory:'menu-armory',move:'skill-mobility',armor:'skill-armor',reload:'skill-reload',melee:'skill-melee',charge:'skill-charge',healing:'skill-triage',blast:'skill-blast'};if(!paths[node.icon])return createItemIcon(node.icon);const image=element('img','skill-icon');image.src='./assets/'+paths[node.icon]+'.svg';image.alt='';image.setAttribute('aria-hidden','true');image.width=28;image.height=28;image.draggable=false;return image;}
function formatTime(value){if(!value)return 'Time unavailable';try{const date=new Date(value);return Number.isNaN(date.getTime())?'Time unavailable':date.toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});}catch{return 'Time unavailable';}}

/** DOM-only game menu. The owning game controls gameplay, save storage and settings effects. */
export function createGameMenu({overlay,onNewGame=()=>{},onPrepareOperation=()=>{},onAccountAction=async()=>{},onExportBackup=null,onPreviewBackup=null,onImportBackup=null,onContinue=()=>{},onLoad=()=>{},onLoadCheckpoint=()=>{},onSave=()=>{},onPurchase=()=>{},onFieldSkill=()=>{},onRespecFieldSkills=null,onRankPick=async()=>({ok:false}),onResume=()=>{},onClose=()=>{},onSettings=()=>{},onDailyPlay=()=>false,onDailyBoard=async()=>({offline:true,board:null}),onMainOpen=()=>{},onCareer=null,onManual=null,onResetCrates=null,canResetCrates=()=>false,onHorde=null,hordeBest=()=>0,careerBadge=()=>0,getStatus=()=>({active:false,slots:[],canContinue:false})}){
 const settings=readSettings();
 const previousDifficulty=status().config?.difficulty;
 let open=false,view='main',mission='campaign',operation=CAMPAIGN_OPERATIONS[0].id,difficulty=['easy','normal','hard'].includes(previousDifficulty)?previousDifficulty:'normal',statusText='',busy=false,returnView='main',previousFocus=null,settingsTab='controls',shopTab='weapons',shopSelectedWeapon=null,shopDetailTab='upgrades',selectedSkill=null,selectedSkillBranch=null,backupPreview=null,backupFilename='',keyboardOpen=null;
 let dailyBoard=null,rankUpDeferred=false;
 let shell=null,content=null,statusNode=null,captureAction=null,revealSkillDetails=false,revealSkillTree=false,confirmTrainingReset=false;
 const compactSkills=()=>typeof matchMedia==='function'&&matchMedia('(max-width:1100px)').matches;
 const accountDraft={};let privacyReturnView=null;
 function clearProfileDraft(){delete accountDraft.editProfile;delete accountDraft.username;delete accountDraft.displayName;delete accountDraft.avatar;}
 const nestedScrollPositions=new Map();
 function status(){try{return getStatus()??{active:false,slots:[],canContinue:false};}catch{return {active:false,slots:[],canContinue:false};}}
 function notice(message){statusText=message;if(statusNode)statusNode.textContent=message;}
 async function action(callback,args=[],{close=true,message=''}={}){
  if(busy)return;busy=true;notice('');shell?.setAttribute('aria-busy','true');
  try{const initialView=view;const result=await callback(...args);if(result===false||result?.ok===false){if(!close)render(false);notice(result?.reason??result?.message??'That action could not be completed. Please try again.');return;}if(close){hide();}else{render(view!==initialView);notice(result?.message??message);}}
  catch(error){if(!close)render(false);notice(typeof error?.message==='string'&&error.message.trim()?error.message:'That action could not be completed. Please try again.');}
  finally{busy=false;shell?.removeAttribute('aria-busy');}
 }
 function clearConfirmations(){backupPreview=null;backupFilename='';confirmTrainingReset=false;}
 function changeView(next){if(busy)return;clearConfirmations();captureAction=null;statusText='';view=next;if(next==='missions')returnView='main';render();}
 function heading(eyebrow,title,description){if(view==='main'||view==='pause')content.append(element('h2','menu-title',title));if(description)content.append(element('p','menu-description',description));}
 function actions(){const row=element('div','menu-actions');content.append(row);return row;}
 function openPanel(next,home=view){returnView=home==='pause'?'pause':'main';changeView(next);}
 async function prepareView(next,back='main'){await action(async()=>{const result=await onPrepareOperation();if(result===false||result?.ok===false)return result;returnView=back;view=next;if(next==='campaign-map'){const done=status().completedOperations??[];operation=CAMPAIGN_OPERATIONS.find(item=>!done.includes(item.id)&&isCampaignOperationUnlocked(item.id,done))?.id??operation;}return result;},[],{close:false});}
 function homeAction(row,label,callback,detail,primary=false){const control=button('',callback,`menu-button home-action${primary?' primary':''}`);control.append(element('strong','',label));if(detail)control.append(element('small','',detail));const symbols={'Continue':'play','Resume':'play','New operation':'operation','Armory':'armory','Saved games':'saves','Save / load':'saves','Settings':'settings','Main menu':'home','How to play':'notes'},icon=element('img','menu-action-icon');icon.src='./assets/menu-'+(symbols[label]??'operation')+'.svg';icon.alt='';icon.setAttribute('aria-hidden','true');icon.width=32;icon.height=32;control.append(icon);row.append(control);return control;}
 function latestSave(current){return current.checkpoint??null;}
 /** The welcome or link-conflict popup that must be answered before anything else. */
 function gate(current=status()){return current.linkConflict?'link-conflict':current.loginRequired&&!operatorAccessReady(current.cloud)?'welcome':null;}
 function drawAccount(){renderAccount(content,{state:{...status().cloud,linkConflict:status().linkConflict??null,requireGoogle:!!status().loginRequired,pending:status().cloud?.pending},draft:accountDraft,onAction:(id,data)=>{if(id==='edit-profile'){accountDraft.editProfile=true;render(false);return;}if(id==='confirm-recovery'){accountDraft.recoveryConfirm=data.id;render(false);return;}if(id==='confirm-signout'||id==='cancel-signout'){accountDraft.signOutConfirm=id==='confirm-signout';render(false);return;}delete accountDraft.signOutConfirm;void action(async()=>{const result=await onAccountAction(id,data);if(id==='profile'&&result!==false&&result?.ok!==false){if(!accountDraft.editProfile)view='main';clearProfileDraft();}accountDraft.recoveryConfirm=null;return result;},[],{close:false});}});}
 function lobbyIcon(name){const icon=element('img','lobby-icon');icon.src='./assets/menu-'+name+'.svg';icon.alt='';icon.setAttribute('aria-hidden','true');icon.width=36;icon.height=36;icon.draggable=false;return icon;}
 function hiddenLabel(text){return element('strong','visually-hidden',text);}
 function nextOperation(current){const done=current.completedOperations??[];return CAMPAIGN_OPERATIONS.find(item=>!done.includes(item.id)&&isCampaignOperationUnlocked(item.id,done))??CAMPAIGN_OPERATIONS[CAMPAIGN_OPERATIONS.length-1];}
 /** Hazard lobby: tag line, giant logo, a column of skewed slab buttons, rank/coins chips and the roach. */
 function drawMain(current){
  const lobby=element('div','lobby hazard-lobby');content.append(lobby);
  const armory=current.armory??{},rank=rankFromXP(current.xp),pending=current.dailyRun?[]:pendingRankPicks(current.rankPicks,rank.rank),credits=Math.max(0,Math.floor(Number(armory.credits)||0));
  const stats=element('div','lobby-stats');
  const rankChip=button('',()=>{if(pending.length){rankUpDeferred=false;changeView('rank-up');return;}shopTab='rank';return prepareView('armory');},'lobby-rank'+(pending.length?' has-pick':''));
  rankChip.dataset.focusKey='lobby-rank';rankChip.setAttribute('aria-label',`Rank ${rank.rank}${rank.max?', max rank':`, ${rank.xp} of ${rank.next} XP`}${pending.length?`, ${pending.length} unlock${pending.length===1?'':'s'} to pick`:''}`);
  const xp=element('i','lobby-xp');const fill=element('span');fill.style.width=Math.round(100*rank.xp/Math.max(1,rank.next))+'%';xp.append(fill);
  rankChip.append(element('b','',`RANK ${rank.rank}`),xp);if(pending.length)rankChip.append(element('em','lobby-rank-pick','!'));
  const coins=element('div','lobby-coins');coins.setAttribute('aria-label',`${credits} coins`);const coin=element('img');coin.src='./assets/cash.svg';coin.alt='';coin.setAttribute('aria-hidden','true');coins.append(coin,element('span','',credits.toLocaleString?credits.toLocaleString('en-US'):String(credits)));
  const powerValue=currentPower(current),powerChip=element('div','lobby-power');powerChip.setAttribute('aria-label',`Power ${powerValue}`);const powerBolt=element('i','power-bolt');powerBolt.setAttribute('aria-hidden','true');powerChip.append(powerBolt,element('span','',String(powerValue)));
  stats.append(rankChip,powerChip,coins);lobby.append(stats);
  // Career: missions, achievements, specialists, outfits and the bestiary (src/features/career-ui.js).
  if(onCareer){const waiting=Number(careerBadge())||0,career=button('',()=>onCareer(),'lobby-career'+(waiting?' has-pick':''));career.dataset.focusKey='lobby-career';career.setAttribute('aria-label',`Career: missions and achievements${waiting?`, ${waiting} reward${waiting===1?'':'s'} to collect`:''}`);career.append(element('b','','CAREER'));if(waiting)career.append(element('em','lobby-rank-pick',String(Math.min(9,waiting))));stats.prepend(career);}
  // How to play: the picture manual (src/how-to-play.js), always one tap away.
  if(onManual){const help=button('?',()=>onManual(),'lobby-manual');help.dataset.focusKey='lobby-manual';help.setAttribute('aria-label','How to play');help.title='How to play';stats.prepend(help);}
  const left=element('div','lobby-left');lobby.append(left);
  const resume=!!current.active,resumeSave=!resume&&!!current.canContinue,next=nextOperation(current);
  const shownId=(resume||resumeSave)&&CAMPAIGN_OPERATIONS.some(item=>item.id===(current.checkpoint?.operation??current.config?.operation))?(current.checkpoint?.operation??current.config?.operation):next.id;
  const shown=CAMPAIGN_OPERATIONS.find(item=>item.id===shownId)??next,number=String(CAMPAIGN_OPERATIONS.indexOf(shown)+1).padStart(2,'0');
  const logo=element('h1','lobby-logo');logo.append(element('span','logo-null','NULL'),element('span','logo-delve','DELVE'));left.append(logo);
  const slabs=element('nav','lobby-slabs');slabs.setAttribute('aria-label','Menu');left.append(slabs);
  const label=resume?'Resume':resumeSave?'Continue':'Deploy';
  const play=button('',()=>{if(resume)return action(onResume);if(resumeSave)return action(onContinue);if(!isCampaignOperationUnlocked(next.id,status().completedOperations??[]))return;return action(onNewGame,[{mission:'campaign',difficulty,operation:next.id,remix:false}]);},'lobby-play slab slab-primary');
  play.dataset.focusKey='lobby-play';
  const need=neededPower(shown.id,difficulty),powerState=powerStatus(powerValue,need);play.className+=' power-'+powerState;play.setAttribute('aria-label',`${label}: operation ${number}, ${shown.name}, power ${powerValue} of ${need}`);
  const bar=element('span','lobby-play-bar slab-label');const triangle=element('i','lobby-play-icon');triangle.setAttribute('aria-hidden','true');bar.append(triangle,element('strong','',label));
  // The two ways to play sit side by side at the top: the campaign operation and endless Horde waves.
  const kickerText=(long,short)=>{const k=element('span','kicker-text');k.append(element('span','k-long',long),element('span','k-short',short));return k;};
  const modes=element('div','lobby-modes'+(onHorde?'':' single'));slabs.append(modes);
  const playKicker=element('span','lobby-mode-kicker');playKicker.setAttribute('aria-hidden','true');playKicker.append(kickerText(`OPERATION ${number}`,`OP ${number}`),powerBadge(powerValue,need,'lobby-power-need'));
  play.append(playKicker,bar);modes.append(play);
  const daily=current.daily;
  if(onHorde){const open=true,best=Math.max(0,Math.floor(Number(hordeBest())||0)),horde=button('',()=>{if(open)return action(onHorde);},'lobby-horde slab slab-primary lobby-mode-horde'+(open?'':' locked'));horde.dataset.focusKey='lobby-horde';horde.title=open?'Horde: endless waves':'Horde unlocks after operation 01';horde.setAttribute('aria-label',open?`Horde: endless waves${best?`, best wave ${best}`:''}`:horde.title);if(!open)horde.setAttribute('aria-disabled','true');
   const kicker=element('span','lobby-mode-kicker');kicker.setAttribute('aria-hidden','true');kicker.append(open?kickerText('ENDLESS WAVES','WAVES'):kickerText('CLEAR OP 01','OP 01 FIRST'));if(open)kicker.append(element('b','lobby-horde-best',best?`BEST ${best}`:'NEW'));
   const hbar=element('span','lobby-play-bar slab-label');const glyph=element('i',open?'lobby-horde-icon':'lobby-horde-lock',open?'∞':'');glyph.setAttribute('aria-hidden','true');hbar.append(glyph,element('strong','','HORDE'));horde.append(kicker,hbar);modes.append(horde);}
  for(const [text,hidden,key,callback] of [['OPERATIONS','New operation','operation',()=>prepareView('campaign-map')],['ARMORY','Armory','armory',()=>{shopTab=shopTab==='rank'?'weapons':shopTab;return prepareView('armory');}]]){const control=button('',callback,'lobby-rail-button slab');control.title=hidden==='New operation'?'Operations':hidden;control.setAttribute('aria-label',control.title);control.dataset.focusKey='lobby-'+key;control.append(element('span','slab-label',text),hiddenLabel(hidden));slabs.append(control);}
  // Daily Breach appears only once Operation 1 has been cleared; before that a locked slab shows it is coming.
  const dailyHost=slabs;
  if(daily?.unlocked&&typeof renderDailyTile!=='undefined')renderDailyTile(dailyHost,{challenge:daily.challenge,msLeft:daily.msLeft,status:daily.status,onPlay:()=>action(onDailyPlay),onBoard:()=>openDailyBoard()});
  else{const locked=element('div','daily-tile locked');locked.setAttribute('aria-label','Daily Breach unlocks after operation 01');const lock=element('span','daily-tile-lock');lock.setAttribute('aria-hidden','true');locked.append(lock,element('span','daily-tile-name','Daily Breach'));dailyHost.append(locked);}
  const settingsSlab=button('',()=>openPanel('settings','main'),'lobby-rail-button slab');settingsSlab.title='Settings';settingsSlab.setAttribute('aria-label','Settings');settingsSlab.dataset.focusKey='lobby-settings';settingsSlab.append(element('span','slab-label','SETTINGS'),hiddenLabel('Settings'));slabs.append(settingsSlab);
  const stage=element('div','lobby-stage');stage.setAttribute('aria-hidden','true');const roach=element('img','lobby-roach');roach.src='./assets/hazard-roach.svg';roach.alt='';roach.draggable=false;stage.append(roach);lobby.append(stage);
 }
 /** Full-screen rank-up: "RANK 3" and two big cards. Pick one (click, tap or 1/2). Escape = later. */
 function drawRankUp(current){
  rankPreviews.stop();const rank=rankFromXP(current.xp),pending=pendingRankPicks(current.rankPicks,rank.rank),step=RANK_PATH.find(item=>item.rank===pending[0]);
  if(!step){content.append(element('p','menu-description','No unlock to pick.'));return;}
  const panel=element('section','rank-up');panel.setAttribute('aria-label',`Rank ${step.rank}: pick one of two unlocks`);
  panel.append(element('p','rank-up-tag',pending.length>1?`RANK UP · ${pending.length} PICKS WAITING`:'RANK UP'),element('h2','rank-up-title',`RANK ${step.rank}`),element('p','rank-up-hint','PICK ONE · SWAP FREE IN THE ARMORY'));
  const cards=element('div','rank-up-cards');
  step.options.forEach((option,index)=>{const card=button('',()=>action(onRankPick,[step.rank,option.id],{close:false,message:`${option.name} unlocked.`}),'rank-card');card.dataset.focusKey='rank-card-'+option.id;card.dataset.rankKey=String(index+1);card.setAttribute('aria-label',`${option.name}: ${option.text} (key ${index+1})`);card.append(element('kbd','rank-card-key',String(index+1)),rankGlyph(option.icon,'rank-card-glyph'),...rankPreview(option.id),element('strong','rank-card-name',option.name),element('span','rank-card-text',option.text));cards.append(card);if(index===0)cards.append(element('span','rank-up-or','OR'));});
  panel.append(cards);(typeof queueMicrotask==='function'?queueMicrotask:f=>f())(()=>rankPreviews.play());const later=button('Later',()=>{rankUpDeferred=true;changeView('main');},'rank-up-later');later.dataset.focusKey='rank-up-later';panel.append(later);content.append(panel);
 }
 /** Armory → Rank: the whole path. Taken side is yellow, the other side can be swapped in for free. */
 function drawRankPath(current){
  rankPreviews.stop();const rank=rankFromXP(current.xp),picks=current.rankPicks??{},path=element('section','rank-path');path.setAttribute('aria-label','Rank path');
  const head=element('div','rank-path-head');const meter=element('i','lobby-xp');const fill=element('span');fill.style.width=Math.round(100*rank.xp/Math.max(1,rank.next))+'%';meter.append(fill);
  head.append(element('b','rank-path-rank',`RANK ${rank.rank}`),meter,element('small','',rank.max?'MAX RANK':`${rank.xp} / ${rank.next} XP`));path.append(head);
  if(current.dailyRun)path.append(element('p','rank-path-note','Daily Breach: everyone fights with no rank unlocks.'));
  for(const step of RANK_PATH){
   const reached=step.rank<=rank.rank,row=element('div','rank-row'+(reached?'':' locked'));row.append(element('b','rank-row-number',String(step.rank)));
   for(const option of step.options){
    const taken=picks[step.rank]===option.id,state=!reached?'locked':taken?'taken':picks[step.rank]?'other':'open';
    const card=button('',()=>{if(state==='locked'||state==='taken')return;return action(onRankPick,[step.rank,option.id],{close:false,message:state==='other'?`Swapped to ${option.name}.`:`${option.name} unlocked.`});},'rank-option rank-'+state);
    card.dataset.focusKey='rank-option-'+option.id;card.disabled=state==='locked'||state==='taken';
    card.setAttribute('aria-label',`Rank ${step.rank}, ${option.name}: ${option.text} ${state==='taken'?'(taken)':state==='other'?'(swap for free)':state==='open'?'(pick)':'(locked)'}`);
    card.append(rankGlyph(state==='locked'?'lock':option.icon,'rank-option-glyph'),...rankPreview(option.id),element('strong','',option.name),element('small','',state==='taken'?'TAKEN':state==='other'?'SWAP · FREE':state==='open'?'PICK':`RANK ${step.rank}`));row.append(card);
   }
   path.append(row);
  }
  content.append(path);(typeof queueMicrotask==='function'?queueMicrotask:f=>f())(()=>rankPreviews.play());
 }
 function openDailyBoard(){fetchDailyBoard();openPanel('daily-board',view==='pause'?'pause':'main');}
 function fetchDailyBoard(){const day=status().daily?.challenge?.day??null;dailyBoard={day,loading:true};Promise.resolve().then(()=>onDailyBoard()).then(result=>{if(dailyBoard?.day!==day)return;dailyBoard={day,...result};},error=>{if(dailyBoard?.day!==day)return;dailyBoard={day,error:typeof error?.message==='string'&&error.message.trim()?error.message:'The board could not be loaded. Try again shortly.'};}).finally(()=>{if(open&&view==='daily-board')render(false);});}
 function drawDailyBoard(current){
  heading('','Daily Breach');const daily=current.daily;
  const screen=element('div','daily-screen');content.append(screen);
  if(daily?.challenge&&typeof renderDailyHero!=='undefined')renderDailyHero(screen,{challenge:daily.challenge,msLeft:daily.msLeft,status:daily.status,onPlay:()=>action(onDailyPlay)});
  else if(daily?.challenge)screen.append(element('p','menu-description',`Today's board · ${daily.challenge.day}`));
  if(typeof renderDailyBoard!=='undefined')renderDailyBoard(screen,{board:dailyBoard?.loading?null:dailyBoard?.board??null,offline:!!dailyBoard?.offline||(!dailyBoard&&!!daily?.offline),anonymous:!!(dailyBoard?.anonymous??daily?.anonymous),error:dailyBoard?.error,onLink:()=>action(onAccountAction,['link-google'],{close:false})});
 }
 function drawPause(){
  const current=status();heading('OPERATION PAUSED','Paused');
  const row=actions();row.classList.add('home-actions','pause-actions');
  homeAction(row,'Resume',()=>action(onResume),null,true);
  homeAction(row,'Settings',()=>openPanel('settings','pause'));
  if(onManual)homeAction(row,'How to play',()=>onManual());
  if(onResetCrates&&canResetCrates())homeAction(row,'Reset crates',()=>action(onResetCrates));
  homeAction(row,'Main menu',()=>changeView('main'));
  drawGuidance(current);
 }
 function drawEquipment(current){
  const row=element('section','menu-equipment');row.setAttribute('aria-label','Medical and explosive equipment');
  const grenadeType=current.armory?.grenadeType==='fire'?'fireGrenade':'grenade';
  for(const [type,label] of [['medkit','Medkit'],[grenadeType,grenadeType==='fireGrenade'?'Fire grenade':'Frag grenade']]){
   const chip=element('div','menu-equipment-item'),text=element('div','');text.append(element('strong','',label));text.append(element('small','',`${current.armory?.items?.[type]??0}${current.active?' · '+formatKey(settings.bindings[type==='fireGrenade'?'grenade':type]):''}`));chip.append(createItemIcon(type),text);row.append(chip);
  }
  content.append(row);
 }
 function drawGuidance(current){
  const guidance=current.missionGuidance;if(!guidance||Array.isArray(guidance)&&!guidance.length)return;
  const panel=element('section','menu-guidance');panel.setAttribute('aria-label','Current mission objective');panel.append(element('strong','','Next objective'));
  if(Array.isArray(guidance)){
   const entries=guidance.filter(Boolean),next=entries.find(entry=>!entry.done);
   panel.append(element('p','',next?(typeof next==='string'?next:next.label??''):'All objectives complete.'));
   const list=element('ul','pause-steps');for(const entry of entries){const label=typeof entry==='string'?entry:entry.label??'',li=element('li',entry.done?'complete done':entry===next?'next':''),cue=element('span','pause-step-icon');cue.dataset.cue=typeof objectiveCue==='function'?objectiveCue(label):'search';cue.setAttribute('aria-hidden','true');li.append(cue,element('span','',`${entry.done?'✓ ':''}${label}`));list.append(li);}panel.append(list);
   const details=element('details','mission-details');details.append(element('summary','','Mission details'));if(current.researchLogs?.length){const title=element('h3','','Recovered research');details.append(title);for(const log of current.researchLogs){details.append(element('strong','',log.label),element('p','',log.text));}if(current.researchLogs.length===3)details.append(element('p','','All logs recovered: the colony is receiving commands from beneath the facility.'));}panel.append(details);
  }else panel.append(element('p','',String(guidance)));content.append(panel);
 }
 function drawMissions(){
  heading('','New operation');
  const option=MISSIONS[0],card=button('',()=>prepareView('campaign-map'),'mission-card facility-campaign-card');card.dataset.focusKey='campaign-facility';
  const preview=element('div','mission-preview');preview.append(buildMissionPreview('campaign'));
  card.append(preview,element('strong','mission-name',option.name),element('span','mission-description','Descend into an infested facility.'));
  content.append(card);
 }
 function drawCampaignMap(){
  heading('','Facility descent');
  const completed=status().completedOperations??[];
  if(!isCampaignOperationUnlocked(operation,completed))operation=(CAMPAIGN_OPERATIONS.find(item=>!completed.includes(item.id)&&isCampaignOperationUnlocked(item.id,completed))??CAMPAIGN_OPERATIONS.find(item=>isCampaignOperationUnlocked(item.id,completed))??CAMPAIGN_OPERATIONS[0]).id;
  // Mission deck: big picture of the selected operation, a compact deploy column, and a strip of operation tiles.
  const deck=element('div','mission-deck'),hero=element('section','deck-hero'),side=element('div','deck-side');
  const strip=createCampaignMap({selected:operation,onSelect:id=>{if(!CAMPAIGN_OPERATIONS.some(item=>item.id===id))return;if(!isCampaignOperationUnlocked(id,status().completedOperations??[])){notice('Complete the previous operation to unlock this location.');return;}operation=id;render(false);},completed});
  deck.append(strip,hero,side);content.append(deck);
  const selected=CAMPAIGN_OPERATIONS.find(item=>item.id===operation)??CAMPAIGN_OPERATIONS[0],index=CAMPAIGN_OPERATIONS.indexOf(selected);
  const preview=element('div','mission-preview deck-hero-art');preview.append(buildMissionPreview(selected.id));
  const caption=element('div','deck-hero-caption'),chips=element('div','deck-chips');
  const recommendation=element('div','mission-gear');recommendation.setAttribute('role','status');recommendation.setAttribute('aria-atomic','true');
  const personalBest=element('p','operation-best');personalBest.setAttribute('role','status');personalBest.setAttribute('aria-label','Personal best for selected operation and difficulty');
  const cleared=completed.includes(selected.id);chips.append(recommendation,personalBest);if(cleared)chips.append(element('span','deck-chip deck-chip-cleared','Cleared'));
  caption.append(element('span','deck-tag','OP '+String(index+1).padStart(2,'0')),element('h3','deck-name',selected.name),chips,element('p','visually-hidden',selected.description.replace(/^Enter the ruins\. /,'')));
  hero.setAttribute('aria-live','polite');hero.title=selected.description.replace(/^Enter the ruins\. /,'');hero.append(preview,caption);
  function updateGearRecommendation(){
   const power=currentPower(status()),need=neededPower(selected.id,difficulty),state=powerStatus(power,need);
   recommendation.className='mission-gear power-'+state+(state==='ready'?'':' mission-gear-warning');
   recommendation.replaceChildren(powerBadge(power,need));
  }
  const fieldset=element('fieldset','menu-fieldset deck-difficulty');fieldset.append(element('legend','','Difficulty'));
  const choices=element('div','difficulty-options');
  let remix=false,threat=0;
  function updatePersonalBest(){const record=status().personalBests?.[operationRecordKey({mission:'campaign',operation:selected.id,difficulty,remix})];personalBest.replaceChildren();personalBest.hidden=false;if(!Number.isFinite(record?.elapsed)){personalBest.append(element('span','','Personal best'),element('strong','','—'));}else{personalBest.append(element('span','','Personal best'),element('strong','',formatDuration(record.elapsed)));if(Number.isInteger(record.stars))personalBest.append(element('small','deck-best-stars','★'.repeat(record.stars)+'☆'.repeat(3-record.stars)));if(Number.isFinite(record.kills))personalBest.append(element('small','',`${Math.max(0,Math.floor(record.kills))} kills`));if(Number.isFinite(record.exploration))personalBest.append(element('small','',`${Math.round(Math.max(0,Math.min(100,record.exploration)))}% mapped`));}}
  for(const option of DIFFICULTIES){const label=element('label',`difficulty-option${difficulty===option.id?' selected':''}`),input=element('input');label.dataset.difficulty=option.id;input.type='radio';input.name='operation-difficulty';input.value=option.id;input.checked=difficulty===option.id;input.addEventListener('change',()=>{if(!input.checked)return;difficulty=option.id;for(const row of choices.children)row.className=`difficulty-option${row.dataset.difficulty===difficulty?' selected':''}`;updatePersonalBest();updateGearRecommendation();});input.setAttribute('aria-label',option.name);
   const skulls=element('span','difficulty-skulls');skulls.setAttribute('aria-hidden','true');for(let n=0;n<=DIFFICULTIES.indexOf(option);n++){const skull=element('i','difficulty-skull');skull.innerHTML='<svg viewBox="0 0 24 24"><path d="M12 2.5c-4.7 0-8 3.2-8 7.6 0 2.6 1.2 4.3 3 5.4V19h2.4v-2h1.4v2h2.4v-2h1.4v2H17v-3.5c1.8-1.1 3-2.8 3-5.4 0-4.4-3.3-7.6-8-7.6zM8.7 9.2a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zm6.6 0a1.9 1.9 0 1 1 0 3.8 1.9 1.9 0 0 1 0-3.8zM12 13.3l1.1 2.1h-2.2z"/></svg>';skulls.append(skull);}
   label.append(input,skulls,element('strong','difficulty-name',option.name.split(' / ').pop()));choices.append(label);}
  updatePersonalBest();updateGearRecommendation();fieldset.append(choices);if(cleared){const remixLabel=element('label','remix-toggle'),remixInput=element('input');remixInput.type='checkbox';remixInput.checked=false;remixInput.setAttribute('aria-label','Remix');remixInput.addEventListener('change',()=>{remix=!!remixInput.checked;updatePersonalBest();});remixLabel.append(remixInput,element('strong','','Remix'),element('small','','Remixed puzzles'));fieldset.append(remixLabel);
   // Threat ladder: unlocked by finishing the campaign. Each level is tougher and pays a one-time bonus per operation.
   if((status().completedOperations??[]).includes('office')){const row=element('div','threat-ladder');row.setAttribute('role','group');row.setAttribute('aria-label','Threat level');const label=element('strong','','Threat');const value=element('span','threat-value');const paint=()=>{value.textContent=threat?`${threat} · +${threat*30}% health`:'Off';};
    const down=button('−',()=>{threat=Math.max(0,threat-1);paint();},'menu-button secondary threat-step'),up=button('+',()=>{threat=Math.min(5,threat+1);paint();},'menu-button secondary threat-step');down.setAttribute('aria-label','Lower threat');up.setAttribute('aria-label','Raise threat');paint();row.append(label,down,value,up);fieldset.append(row);}}side.append(fieldset);try{if(typeof operationIntel==='function')hero.append(operationIntel(document,selected.id));}catch{}
  drawDeploymentLoadout(side,status());
  const deployActions=element('div','menu-actions deck-actions');side.append(deployActions);
  const deploy=button('',()=>{if(!isCampaignOperationUnlocked(operation,status().completedOperations??[])){notice('Complete the previous operation before deploying here.');return;}action(onNewGame,[{mission:'campaign',difficulty,operation,remix:cleared&&remix,threat:cleared&&(status().completedOperations??[]).includes('office')?threat:0}]);},'menu-button primary deck-deploy'),play=element('i','deck-play');play.setAttribute('aria-hidden','true');deploy.append(play,element('strong','','Deploy'));
  deployActions.append(deploy,button('Armory',()=>{shopTab='weapons';shopDetailTab='upgrades';shopSelectedWeapon=status().armory?.primary??null;prepareView('armory','campaign-map');},'menu-button secondary deck-armory'));
 }
 function drawDeploymentLoadout(target,current){
  const armory=current.armory??{},primary=armory.primary??'carbine',equipped=armory.weapons?.find(gun=>gun.weaponId===primary),skill=[...FIELD_SKILLS,...SKILL_NODES].find(node=>node.id===current.fieldSkill)??FIELD_SKILLS[0];
  const strip=element('section','deployment-loadout');strip.setAttribute('aria-label','Deployment equipment');
  const weapon=element('div','deployment-weapon');weapon.append(skillIcon({icon:'armory'}));const copy=element('div','deployment-weapon-copy');copy.append(element('strong','',equipped?.label??'MK4 Carbine'));
  const upgrades=element('div','deployment-upgrades');
  for(const [type,label]of [['damage','Damage'],['magazine','Magazine'],['reload','Reload']]){
   const level=upgradeTier(armory,type),item=element('span','deployment-upgrade');item.title=label+' '+level+'/3';item.setAttribute('aria-label',item.title);item.append(element('small','',label==='Magazine'?'MAG':label==='Damage'?'DMG':'RLD'));
   for(let n=0;n<3;n++){const pip=element('i',n<level?'filled':'');pip.setAttribute('aria-hidden','true');item.append(pip);}upgrades.append(item);
  }
  copy.append(upgrades);weapon.append(copy);strip.append(weapon);
  const choices=element('div','deployment-specialization'),armor=element('span','deployment-equipment');armor.append(skillIcon({icon:'armor'}),element('strong','',String(Math.max(0,Math.min(60,Number(armory.shield)||0)))));armor.setAttribute('aria-label','Armor '+Math.max(0,Math.min(60,Number(armory.shield)||0))+' of 60');
  const specialty=element('span','deployment-equipment');specialty.append(skillIcon(skill),element('span','',skill.name));choices.append(armor,specialty);strip.append(choices);target.append(strip);
 }
 function drawSlots(mode,current){
  const saving=mode==='save';heading('','Saved games');
  if(current.active&&current.config?.daily)content.append(element('p','menu-description','Manual saves are off during Daily Breach.'));
  if(!saving&&current.checkpoint){
   const checkpoint=current.checkpoint;const article=element('article','save-slot checkpoint-slot');const copy=element('div','slot-copy');
   copy.append(element('strong','slot-name',checkpoint.name??'Automatic checkpoint'),element('small','slot-meta',formatTime(checkpoint.time)));
   if(checkpoint.summary)copy.append(element('span','slot-summary',String(checkpoint.summary)));
   article.append(copy,button('Load checkpoint',()=>action(onLoadCheckpoint),'menu-button primary'));content.append(article);
  }
  const slots=Array.isArray(current.slots)?current.slots:[];
  const grid=element('div','save-slots');
  for(let slot=1;slot<=3;slot++){
   const save=slots.find(item=>item&&Number(item.slot)===slot)??(slots[slot-1]?.slot===undefined?slots[slot-1]:null);
   const article=element('article','save-slot');const copy=element('div','slot-copy');
   copy.append(element('strong','slot-name',`Slot ${slot} · ${save?.name??'Empty slot'}`));
   if(save){const missionName=MISSIONS.find(m=>m.id===save.mission)?.name??String(save.mission??'Operation');const diffName=DIFFICULTIES.find(d=>d.id===save.difficulty)?.name??String(save.difficulty??'Operator');copy.append(element('span','slot-meta',`${missionName} · ${diffName}`),element('small','slot-meta',formatTime(save.time)));if(save.summary)copy.append(element('span','slot-summary',String(save.summary)));}

   const controls=element('div','slot-actions');if(current.active&&!current.config?.daily){const saveButton=button(save?'Overwrite':'Save here',()=>action(onSave,[slot],{close:false,message:`Operation saved to slot ${slot}.`}),'menu-button secondary');saveButton.dataset.focusKey=`save-${slot}`;saveButton.setAttribute('aria-label',`Save operation to slot ${slot}`);controls.append(saveButton);}const loadButton=button('Load',()=>action(onLoad,[slot]),'menu-button secondary');loadButton.disabled=!save;loadButton.setAttribute('aria-label',`Load operation from slot ${slot}`);loadButton.dataset.focusKey=`load-${slot}`;controls.append(loadButton);article.append(copy,controls);grid.append(article);
  }
  content.append(grid);drawBackup();if(saving&&!current.active)content.append(element('p','menu-description','Start or load an operation before saving.'));
 }
 async function downloadBackup(){const text=await onExportBackup();const url=URL.createObjectURL(new Blob([text],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='nulldelve-backup.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);return {message:'Backup downloaded.'};}
 function drawPersistenceWarning(current){if(!current.persistenceWarning)return;const panel=element('section','persistence-warning');panel.setAttribute('role','status');panel.append(element('strong','','Session only'),element('span','',typeof current.persistenceWarning==='string'?current.persistenceWarning:'Download a backup before closing this page.'));if(onExportBackup&&!current.cloud?.configured){const download=button('Download backup',()=>action(downloadBackup,[],{close:false}),'menu-button secondary');download.dataset.focusKey='warning-backup';panel.append(download);}shell.append(panel);}
 function drawBackup(){
  if(!onExportBackup&&!onPreviewBackup)return;
  const panel=element('section','backup-panel');panel.append(element('h3','','Progress backup'),element('p','menu-description','Checkpoint, purchases and skills.'));
  const row=element('div','menu-actions backup-actions');
  function backupButton(label,kind,callback){const control=button('',callback,'menu-button secondary');const icon=element('span','backup-icon backup-icon-'+kind);icon.setAttribute('aria-hidden','true');control.append(icon,element('span','',label));return control;}
  if(onExportBackup&&!status().cloud?.configured){const download=backupButton('Download','download',()=>action(downloadBackup,[],{close:false}));download.dataset.focusKey='backup-download';row.append(download);}
  if(onPreviewBackup){const input=element('input');input.type='file';input.hidden=true;input.accept='.json,application/json';input.setAttribute('aria-label','Backup file');input.addEventListener('change',async()=>{const file=input.files?.[0];if(!file)return;backupPreview=null;backupFilename=file.name??'';if(file.size>10*1024*1024){render(false);notice('Choose a backup smaller than 10 MB.');return;}await action(async()=>{const preview=await onPreviewBackup(await file.text());if(!preview||preview.ok===false||!(Number.isInteger(preview.id)&&preview.id>0||typeof preview.id==='string'&&preview.id.length>0))return {ok:false,message:preview?.message??'This backup could not be verified.'};backupPreview=preview;return {message:'Ready to restore.'};},[],{close:false});});const restore=backupButton('Restore','restore',()=>input.click());restore.setAttribute('aria-label','Choose a backup file to preview');restore.dataset.focusKey='backup-file';row.append(restore);panel.append(input);}panel.append(row);
  if(backupFilename){const name=element('p','backup-file-name',backupFilename);name.title=backupFilename;panel.append(name);}
  if(backupPreview){const preview=element('div','backup-preview');preview.append(element('strong','','Restore backup?'),element('p','menu-description','Replaces current progress.'));const confirm=button('Restore this backup',()=>action(async()=>{const result=await onImportBackup?.(backupPreview.id);if(result?.ok!==false){backupPreview=null;backupFilename='';}return result;},[],{close:false}),'menu-button danger');confirm.dataset.focusKey='backup-confirm';const controls=element('div','backup-confirm-actions');controls.append(confirm,button('Cancel',()=>{backupPreview=null;backupFilename='';render(false);},'menu-button secondary'));preview.append(controls);panel.append(preview);}content.append(panel);
 }

 function drawArmory(current){
  heading('','Armory');
  if(current.armory?.available===false){content.append(element('p','shop-status',current.armory.reason||'Available before deployment.'));return;}
  renderShop(content,{...current.armory,medkitHealing:fieldSkillEffects('none').medkitHealing,bindings:settings.bindings},id=>action(onPurchase,[id],{close:false,message:'Armory updated.'}),{group:shopTab,onGroupChange:group=>{shopTab=group;render(false);},selectedWeapon:shopSelectedWeapon,onWeaponSelect:id=>{shopSelectedWeapon=id;shopDetailTab='upgrades';render(false);},detailTab:shopDetailTab,onDetailTab:tab=>{shopDetailTab=tab;render(false);}});
  if(shopTab==='rank')drawRankPath(current);

 }
 function persist(){try{compatibleStorage(localStorage).setItem(SETTINGS_KEY,JSON.stringify(settings));}catch{}try{onSettings({...settings});}catch{notice('The display settings could not be applied.');}}
 function drawSettings(){
  heading('','Settings');
  const tabs=element('div','menu-tabs');tabs.setAttribute('aria-label','Settings categories');for(const [id,label] of [['controls','Controls'],['audio','Audio'],['display','Display'],['progress',status().cloud?.configured?'Account':'Progress']]){const tab=button(label,()=>{settingsTab=id;render(false);},`menu-button secondary${settingsTab===id?' selected':''}`);tab.dataset.focusKey='settings-'+id;tab.setAttribute('aria-pressed',String(settingsTab===id));tabs.append(tab);}content.append(tabs);
  const grid=element('div','settings-grid');
  function range(key,title,min,max,step,format){const label=element('label','setting-row'),id=`game-setting-${key}`;label.htmlFor=id;const input=element('input');input.id=id;input.type='range';input.min=min;input.max=max;input.step=step;input.value=settings[key];const output=element('output','',format(settings[key]));output.htmlFor=id;input.addEventListener('input',()=>{settings[key]=Number(input.value);output.textContent=format(settings[key]);persist();});label.append(element('span','',title),input,output);grid.append(label);}
  function choice(key,title,options){const row=element('label','setting-row'),id=`game-setting-${key}`;row.htmlFor=id;const select=element('select');select.id=id;for(const [value,text] of options){const option=element('option','',text);option.value=value;select.append(option);}select.value=settings[key];select.addEventListener('change',()=>{settings[key]=select.value;persist();});row.append(element('span','',title),select);grid.append(row);}
  function toggle(key,title){const row=element('label','setting-row'),id=`game-setting-${key}`;row.htmlFor=id;const input=element('input');input.id=id;input.type='checkbox';input.checked=settings[key];input.addEventListener('change',()=>{settings[key]=input.checked;persist();});row.append(element('span','',title),input);grid.append(row);}
  const section=title=>{const h=element('h3','settings-section-title',title);grid.append(h);};
  if(settingsTab==='display'){range('brightness','Brightness',.7,1.5,.05,value=>`${Math.round(value*100)}%`);
  choice('quality','Graphics',[['low','Battery saver'],['medium','Balanced'],['high','Sharp']]);
  range('zoom','Camera view size',14,32,1,value=>`${value} · ${value<22?'closer':'wider'}`);
  range('hudScale','Desktop HUD size',.85,1.5,.05,value=>`${Math.round(value*100)}%`);toggle('showMinimap','Show minimap');choice('fpsCap','Frame rate',[['auto','Automatic · 60 on phones'],['30','30 · battery saver'],['60','60'],['off','Unlimited']]);toggle('vibration','Vibration on phones');range('screenShake','Screen shake',0,1,.05,value=>`${Math.round(value*100)}%`);toggle('reducedEffects','Reduce flashes');toggle('colorblind','Colourblind-safe colours');}
  if(settingsTab==='audio'){toggle('muted','Mute all sound');
  for(const [key,title] of [['masterVolume','Master volume'],['sfxVolume','Effects volume'],['musicVolume','Music volume']])range(key,title,0,1,.05,value=>`${Math.round(value*100)}%`);}
  if(settingsTab==='progress'){if(status().cloud?.configured)drawAccount();else drawBackup();}
  if(settingsTab==='controls'){const touchCapable=settings.touchControls==='on'||globalThis.matchMedia?.('(pointer: coarse)')?.matches||globalThis.navigator?.maxTouchPoints>0;if(touchCapable){choice('touchHandedness','Movement stick',[['right','Left side'],['left','Right side']]);choice('touchSize','Touch control size',[['normal','Normal'],['large','Large']]);toggle('touchAutoAim','Phone auto-aim: fires while you move');}choice('touchControls','Touch controls',[['auto','Automatic'],['on','On'],['off','Off']]);if(!touchCapable||settings.touchControls!=='on')choice('aimMode','Desktop aiming',[['auto','Mouse + keyboard'],['mouse','Mouse only'],['keyboard','Keyboard only']]);
  const keyboard=element('details','keyboard-controls');if(keyboardOpen===null)keyboardOpen=!(settings.touchControls==='on'||settings.touchControls!=='off'&&(globalThis.matchMedia?.('(pointer: coarse)')?.matches||globalThis.navigator?.maxTouchPoints>0));keyboard.open=keyboardOpen;keyboard.addEventListener('toggle',()=>{keyboardOpen=keyboard.open;});keyboard.append(element('summary','','Keyboard controls'));
  const note=element('p','settings-controls-note','Select a control, then press a key. Esc cancels.');keyboard.append(note);
  const bindings=element('div','binding-grid');
  for(const key of BINDING_ACTIONS){const row=element('div','binding-row');row.append(element('span','',ACTION_LABELS[key]));const control=button(formatKey(settings.bindings[key]),()=>{captureAction=key;for(const other of bindings.querySelectorAll('button'))other.classList.remove('capturing');control.classList.add('capturing');control.textContent='Press a key…';notice(`Choose a key for ${ACTION_LABELS[key].toLowerCase()}. Escape cancels.`);},'menu-button secondary binding-button');control.dataset.action=key;control.dataset.focusKey='binding-'+key;control.setAttribute('aria-label',`Change ${ACTION_LABELS[key].toLowerCase()} key, currently ${formatKey(settings.bindings[key])}`);row.append(control);bindings.append(row);}
  keyboard.append(bindings);grid.append(keyboard);}content.append(grid);
  const settingsActions=actions();if(settingsTab!=='progress')settingsActions.append(button('Restore defaults',()=>{captureAction=null;const defaults=normalizeSettings();const keys=settingsTab==='controls'?['bindings','aimMode','touchControls','touchHandedness','touchSize','touchAutoAim']:settingsTab==='audio'?['muted','masterVolume','sfxVolume','musicVolume']:['brightness','quality','zoom','hudScale','showMinimap','reducedEffects','fpsCap','screenShake','colorblind'];for(const key of keys)if(key in defaults)settings[key]=defaults[key];persist();render(false);},'menu-button secondary'));
 }

 function render(focus=true){
  if(!open)return;for(const node of content?.querySelectorAll('nav')??[])if(node.dataset.scrollKey)nestedScrollPositions.set(node.dataset.scrollKey,{left:node.scrollLeft,top:node.scrollTop});const oldFocus=document.activeElement,oldScroll=content?.scrollTop??0;const focusKey=oldFocus?.dataset?.focusKey??oldFocus?.dataset?.offerId??oldFocus?.dataset?.action??oldFocus?.id;const focusIndex=shell?[...shell.querySelectorAll('button:not(:disabled),input,select,summary')].indexOf(oldFocus):-1;captureAction=null;const current=status();view=gate(current)??(view==='link-conflict'?'main':view);if(view==='main'&&!rankUpDeferred&&!current.active&&!current.dailyRun&&pendingRankPicks(current.rankPicks,rankFromXP(current.xp).rank).length)view='rank-up';if(view==='rank-up'&&!pendingRankPicks(current.rankPicks,rankFromXP(current.xp).rank).length)view='main';overlay.replaceChildren();overlay.classList.add('menu-overlay');
  shell=element('div','game-menu');shell.dataset.view=view;shell.setAttribute('role','dialog');shell.setAttribute('aria-modal','true');shell.setAttribute('aria-label','Nulldelve game menu');
  if(view==='welcome'||view==='link-conflict'){
   shell.classList.add('onboarding-shell');shell.setAttribute('aria-label',view==='welcome'?'Welcome to Nulldelve':'Choose which progress to keep');const logo=element('header','onboarding-brand','NULLDELVE');shell.append(logo);
   content=element('main','menu-content onboarding-content');content.setAttribute('aria-label','Operator setup');shell.append(content);drawAccount();
   statusNode=element('p','menu-status',statusText);statusNode.setAttribute('role','status');statusNode.setAttribute('aria-live','polite');shell.append(statusNode);overlay.append(shell);overlay.style.display='flex';
   const candidates=[...shell.querySelectorAll('button:not(:disabled),input,select,summary')],target=focus?candidates[0]:candidates.find(n=>focusKey&&(n.dataset.focusKey===focusKey||n.id===focusKey))??candidates[Math.max(0,Math.min(focusIndex,candidates.length-1))];if(!focus)content.scrollTop=oldScroll;target?.focus({preventScroll:true});return;
  }
  if(view==='main'||view==='pause'){const brand=element('header','menu-brand'),logo=element('h1');logo.append(element('span','logo-null','NULL'),element('span','','DELVE'));brand.append(logo);if(current.cloud?.offlineGuest&&!current.cloud?.signedIn){const account=button('',()=>openPanel('account'),'operator-chip');account.setAttribute('aria-label','Guest operator account');account.append(element('span','','Guest operator'));brand.append(account);}if(current.cloud?.profile){const identity=current.cloud.profile,account=button('',()=>openPanel('account'),'operator-chip');account.setAttribute('aria-label','Edit operator '+identity.displayName);if(identity){const image=element('img');image.src=avatarPath(identity.avatar);image.alt='';image.width=40;image.height=40;account.append(image,element('span','',identity.displayName));}else account.append(element('span','',current.cloud.signedIn?'Account':'Continue with Google'));brand.append(account);}shell.append(brand);}else{
   const navigation=element('nav','menu-navigation');navigation.setAttribute('aria-label','Menu navigation');const control=button('',()=>back(),'menu-button menu-back-control'),arrow=element('span','menu-back-arrow');arrow.setAttribute('aria-hidden','true');control.append(arrow,element('span','','Back'));control.dataset.focusKey='navigation-back';const navTitle=element('h2','menu-navigation-title',{'rank-up':'Rank up','missions':'New operation','campaign-map':'Facility descent','armory':'Armory','privacy':'Privacy policy','settings':'Settings','account':'Operator','save':'Save','load':'Load','saves':'Checkpoints','daily-board':'Daily Breach'}[view]??'Menu');if(view==='campaign-map'){navTitle.textContent='';navTitle.append(element('span','deck-title-pre','Facility '),element('span','','descent'));}navigation.append(control,navTitle);if(view==='campaign-map'){const done=(current.completedOperations??[]).filter(id=>CAMPAIGN_OPERATIONS.some(item=>item.id===id)).length,total=CAMPAIGN_OPERATIONS.length,progress=element('div','deck-progress');progress.setAttribute('aria-label',`${done} of ${total} operations cleared`);const bar=element('span','deck-progress-bar'),fill=element('i');fill.style.width=Math.round(done/total*100)+'%';bar.append(fill);progress.append(element('strong','',`${done} / ${total}`),bar);navigation.append(progress);{const best={};for(const [key,value] of Object.entries(status().personalBests??{})){const [mission,id]=key.split(':');if(mission==='campaign'&&Number.isInteger(value?.stars))best[id]=Math.max(best[id]??0,value.stars);}const stars={earned:Object.values(best).reduce((a,b)=>a+Math.max(0,Math.min(3,b)),0),possible:total*3};const chip=element('span','deck-stars',`★ ${stars.earned} / ${stars.possible}`);chip.setAttribute('aria-label',`${stars.earned} of ${stars.possible} stars earned`);navigation.append(chip);}}shell.append(navigation);
  }drawPersistenceWarning(current);
  const layout=element('div','menu-layout');content=element('main','menu-content');content.setAttribute('aria-label',view==='pause'?'Pause menu':view==='main'?'Main menu':view==='saves'?'Saved games':view);layout.append(content);shell.append(layout);
  if(view==='account')drawAccount();else if(view==='privacy'){const frame=element('iframe','privacy-frame');frame.src='privacy.html';frame.title='Nulldelve privacy policy';content.append(frame);}else if(view==='pause')drawPause();else if(view==='missions')drawMissions();else if(view==='campaign-map')drawCampaignMap();else if(['save','load','saves'].includes(view))drawSlots(view,current);else if(view==='settings')drawSettings();else if(view==='armory')drawArmory(current);else if(view==='daily-board')drawDailyBoard(current);else if(view==='rank-up')drawRankUp(current);else drawMain(current);
  statusNode=element('p','menu-status',statusText);statusNode.setAttribute('role','status');statusNode.setAttribute('aria-live','polite');shell.append(statusNode);
  const footer=element('footer','preview-footer');footer.append(element('span','',`EARLY PREVIEW · ${BUILD_TAG.replace(/^.*-/,'')}`));const feedback=element('a','','Report an issue ↗');feedback.href='https://github.com/ajavadinezhad/nulldelve/issues/new?template=bug_report.yml';
  // If this device logged errors, the report opens with them filled in (nothing is sent until the player submits).
  try{const log=JSON.parse(globalThis.localStorage?.getItem('nulldelve.errorLog.v1')||'[]');if(Array.isArray(log)&&log.length){const text=log.slice(-5).reverse().map(e=>`${e.t} ${e.build} ${e.source}:${e.line} ${e.message}`).join('\n');feedback.href='https://github.com/ajavadinezhad/nulldelve/issues/new?labels=bug&title='+encodeURIComponent(`Bug report (${BUILD_TAG})`)+'&body='+encodeURIComponent(`What happened:\n\n\nRecent errors on this device:\n\`\`\`\n${text}\n\`\`\`\n`);}}catch{}feedback.target='_blank';feedback.rel='noopener noreferrer';feedback.setAttribute('aria-label','Report an issue on GitHub (opens a new tab)');const privacy=button('Privacy',()=>{privacyReturnView=view;changeView('privacy');},'privacy-link');footer.append(privacy,feedback);shell.append(footer);overlay.append(shell);overlay.style.display='flex';
  for(const node of content.querySelectorAll('nav')){const saved=nestedScrollPositions.get(node.dataset.scrollKey);if(saved){node.scrollLeft=saved.left;node.scrollTop=saved.top;}}
  const candidates=[...shell.querySelectorAll('button:not(:disabled),input,select,summary')];let target=focus?(view==='main'&&candidates.find(node=>node.dataset.focusKey==='lobby-play'))||(view==='rank-up'&&candidates.find(node=>node.dataset.focusKey?.startsWith('rank-card-')))||candidates[0]:candidates.find(node=>focusKey&&(node.dataset.focusKey===focusKey||node.dataset.offerId===focusKey||node.dataset.action===focusKey||node.id===focusKey))??candidates[Math.max(0,Math.min(focusIndex,candidates.length-1))];if(!focus)content.scrollTop=oldScroll;target?.focus({preventScroll:true});
 }
 function show(next='main'){
  if(!open)previousFocus=document.activeElement;
  if(next==='campaign-map'){const current=status(),done=current.completedOperations??[];operation=CAMPAIGN_OPERATIONS.find(item=>!done.includes(item.id)&&isCampaignOperationUnlocked(item.id,done))?.id??operation;if(['easy','normal','hard'].includes(current.config?.difficulty))difficulty=current.config.difficulty;}
  if(!open)rankUpDeferred=false;clearConfirmations();open=true;busy=false;view=['rank-up','main','pause','missions','campaign-map','save','load','saves','settings','armory','account','welcome','link-conflict','daily-board'].includes(next)?next:'main';returnView=next==='pause'?'pause':status().active?'pause':'main';statusText='';if(view==='daily-board')fetchDailyBoard();render();
  if(view==='main')try{onMainOpen();}catch{}
 }
 function back(){if(!open)return false;if(gate())return true;if(busy)return true;if(view==='account'&&accountDraft.editProfile){clearProfileDraft();render();return true;}if(captureAction){captureAction=null;render(false);notice('Key change cancelled.');return true;}if(backupPreview||confirmTrainingReset){clearConfirmations();render(false);notice('Cancelled.');return true;}if(view==='rank-up'){rankUpDeferred=true;changeView('main');}else if(view==='privacy'){const previous=privacyReturnView??returnView;privacyReturnView=null;changeView(previous);}else if(view==='pause')action(onResume);else if(view==='campaign-map')changeView('main');else if(view!=='main')changeView(returnView);else if(status().active)changeView('pause');else return false;return true;}
 function hide(){if(gate()){open=true;view=gate();render(false);return;}clearConfirmations();captureAction=null;open=false;overlay.style.display='none';overlay.classList.remove('menu-overlay');if(previousFocus?.isConnected)previousFocus.focus?.({preventScroll:true});onClose();}
 overlay.addEventListener('keydown',event=>{
  if(!open)return;
  if(event.code==='Escape'){event.preventDefault();event.stopImmediatePropagation();back();return;}
  if(!captureAction&&view==='rank-up'&&(event.code==='Digit1'||event.code==='Digit2')){const card=[...(content?.querySelectorAll('button')??[])].find(node=>node.dataset.rankKey===event.code.slice(5));if(card){event.preventDefault();card.click?.();}return;}
  if(!captureAction)return;
  event.preventDefault();event.stopImmediatePropagation();
  if(event.code==='Escape'){captureAction=null;render(false);notice('Key change cancelled.');return;}
  if(event.repeat)return;
  const result=validateBinding(settings.bindings,captureAction,event.code);
  if(!result.ok){notice(result.message);return;}
  settings.bindings[captureAction]=event.code;captureAction=null;persist();render(false);notice(result.message);
 },true);
 // Keep keyboard focus inside the modal while it is visible. Gameplay key filtering
 // belongs to the owner, which can query isOpen() before processing input.
 overlay.addEventListener('keydown',event=>{
  if(event.key!=='Tab')return;const panel=open?overlay:overlay.querySelector('.result-panel');if(!panel)return;
  const controls=[...panel.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),summary,iframe,a[href]')].filter(node=>!node.hidden&&node.getAttribute?.('aria-hidden')!=='true'&&(!node.getClientRects||node.getClientRects().length>0));if(!controls.length)return;
  const first=controls[0],last=controls.at(-1);
  if(event.shiftKey&&(document.activeElement===first||!panel.contains(document.activeElement))){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&(document.activeElement===last||!panel.contains(document.activeElement))){event.preventDefault();first.focus();}
 });
 show('main');
 return {show,hide,back,notice,refresh:()=>render(false),isOpen:()=>open,settings};
}

const {compatibleStorage}=require('../src/storage-compat.js');
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const controls=require('../src/controls.js');
const skillCatalog=require('../src/field-skills.js');
const {FIELD_SKILLS,fieldSkillUnlocked,fieldSkillEffects}=skillCatalog;
const {formatDuration,operationRecordKey}=require('../src/operation-records.js');
const {DIFFICULTY_RULES}=require('../src/difficulty.js');
const CAMPAIGN_OPERATIONS=['breach','command','research','containment','nest'].map(id=>({id,name:id+' operation',description:id+' briefing'}));
const isCampaignOperationUnlocked=(id,completed=[])=>{const index=CAMPAIGN_OPERATIONS.findIndex(item=>item.id===id);return index>=0&&CAMPAIGN_OPERATIONS.slice(0,index).every(item=>completed.includes(item.id));};
function harness(active=false,onClose=()=>{},touch=false,shopRenderer=null,purchase=()=>({ok:true}),respec=null,backup={}){
 let doc;class Node{constructor(tag='div'){this.tagName=tag;this.children=[];this.listeners={};this.dataset={};this.attrs={};this.style={};this.className='';this.textContent='';this.scrollTop=0;this.classList={add:()=>{},remove:()=>{},toggle:()=>{}};}append(...nodes){this.children.push(...nodes);}replaceChildren(...nodes){this.children=nodes;}setAttribute(k,v){this.attrs[k]=v;}removeAttribute(k){delete this.attrs[k];}addEventListener(k,fn){(this.listeners[k]??=[]).push(fn);}focus(){doc.activeElement=this;}scrollIntoView(options){this.lastScroll=options;}contains(n){return n===this||this.children.some(c=>c.contains?.(n));}querySelectorAll(selector){const tags=selector.split(',').map(s=>s.split(':')[0]);const all=[];for(const c of this.children){if(tags.includes(c.tagName)&&!(selector.includes(':disabled')&&c.disabled))all.push(c);all.push(...c.querySelectorAll?.(selector)??[]);}return all;}querySelector(s){return this.querySelectorAll(s)[0]??null;}get isConnected(){return overlay.contains(this);}}
 doc={createElement:t=>new Node(t),activeElement:null};const overlay=new Node(),state={active,slots:[],canContinue:false,armory:{available:true,credits:150,items:{}},missionGuidance:[{label:'Done',done:true},{label:'Open the door',done:false}]};let resumed=0,deployed=null,prepared=0,purchased=[];
 const createCampaignMap=({selected,onSelect})=>{const map=new Node('section');for(const operation of CAMPAIGN_OPERATIONS){const dot=new Node('button');dot.textContent=operation.name;dot.dataset.focusKey='operation-'+operation.id;dot.addEventListener('click',()=>onSelect(operation.id));map.append(dot);}return map;};
 const context={playerLevel:require("../src/player-level.js").playerLevel,operatorAccessReady:require('../src/player-identity.js').operatorAccessReady,avatarPath:require('../src/player-identity.js').avatarPath,renderAccount:(host,options)=>{const old=global.document;global.document=doc;try{return require('../src/account-ui.js').renderAccount(host,options);}finally{global.document=old;}},renderDailyTile:(host,options)=>{const old=global.document;global.document=doc;try{return require('../src/daily-board-ui.js').renderDailyTile(host,options);}finally{global.document=old;}},renderDailyCard:(host,options)=>{const old=global.document;global.document=doc;try{return require('../src/daily-board-ui.js').renderDailyCard(host,options);}finally{global.document=old;}},renderDailyBoard:(host,options)=>{const old=global.document;global.document=doc;try{return require('../src/daily-board-ui.js').renderDailyBoard(host,options);}finally{global.document=old;}},journalIcon:()=>new Node('svg'),createPuzzleDiscovery:()=>({list:()=>[]}),renderFieldJournal:target=>target.append(new Node('section')),...skillCatalog,FIELD_SKILLS,fieldSkillUnlocked,fieldSkillEffects,...require('../src/power.js'),...require('../src/rank.js'),matchMedia:()=>({matches:touch}),compatibleStorage,...controls,formatDuration,operationRecordKey,DIFFICULTY_RULES,CAMPAIGN_OPERATIONS,isCampaignOperationUnlocked,createCampaignMap,document:doc,localStorage:{getItem:()=>null,setItem:()=>{}},buildMissionPreview:()=>new Node('img'),createItemIcon:()=>new Node('img'),renderShop:(target,armory,onPurchase,options)=>shopRenderer?.({target,armory,onPurchase,options,Node}),console};vm.createContext(context);let src=fs.readFileSync('src/game-menu.js','utf8').replace(/^import .*;\n/gm,'').replace('export function createGameMenu','function createGameMenu');vm.runInContext(src+';globalThis.make=createGameMenu',context);const menu=context.make({overlay,getStatus:()=>state,onExportBackup:()=>'{}',onClose,onResume:()=>{resumed++;},onNewGame:config=>{deployed=config;},onPurchase:id=>{purchased.push(id);return purchase(id);},onRespecFieldSkills:respec,onPrepareOperation:()=>{prepared++;state.active=false;},...backup});
 const text=n=>n.textContent+(n.children??[]).map(text).join('');const buttons=()=>overlay.querySelectorAll('button');const find=label=>buttons().find(b=>text(b)===label||b.children.some(c=>c.tagName==='strong'&&c.textContent===label));const click=label=>{const b=find(label);assert.ok(b,`Missing button ${label}`);b.focus();return Promise.all((b.listeners.click??[]).map(f=>f()));};const escape=()=>{const e={code:'Escape',preventDefault(){},stopImmediatePropagation(){}};for(const f of overlay.listeners.keydown??[])f(e);};return {menu,overlay,doc,state,find,click,escape,text:()=>text(overlay),resumed:()=>resumed,deployed:()=>deployed,prepared:()=>prepared,purchased:()=>purchased};
}
test('main menu has one action group and pause puts Resume first',()=>{const h=harness();assert.deepEqual(h.overlay.querySelectorAll('button').map(b=>b.attrs['aria-label']??b.textContent),['Rank 1, 0 of 150 XP','Deploy: operation 01, breach operation, power 10 of 10','Operations','Armory','Settings','Privacy']);h.menu.show('pause');assert.equal(h.overlay.querySelectorAll('button')[0].children[0].textContent,'Resume');assert.ok(h.text().includes('Next objectiveOpen the door'));});
test('next operation keeps the completed run difficulty instead of reverting to normal',()=>{const h=harness();h.state.config={difficulty:'easy'};h.state.completedOperations=['breach'];h.menu.show('campaign-map');const radios=h.overlay.querySelectorAll('input').filter(n=>n.name==='operation-difficulty');assert.equal(radios.find(n=>n.checked).value,'easy');});
test('Escape returns from a submenu before resuming play',async()=>{const h=harness(true);h.menu.show('pause');h.click('Settings');h.escape();assert.ok(h.find('Resume'));assert.equal(h.resumed(),0);h.escape();await Promise.resolve();assert.equal(h.resumed(),1);});
test('Facility descent opens its map, selecting an operation preserves focus, and Escape returns one step',async()=>{const h=harness();h.state.completedOperations=['breach','command'];await h.click('New operation');assert.ok(!h.text().includes('Reactor siege'));assert.ok(!h.text().includes('Nest hunt'));assert.equal(h.overlay.querySelectorAll('button').filter(b=>b.dataset.focusKey?.startsWith('operation-')).length,5);h.click('research operation');assert.equal(h.doc.activeElement.dataset.focusKey,'operation-research');assert.ok(h.text().includes('research briefing'));h.escape();assert.ok(h.find('New operation'),'Back from the map returns to the lobby');h.menu.show('settings');h.click('Audio');assert.equal(h.doc.activeElement.dataset.focusKey,'settings-audio');assert.ok(h.text().includes('Master volume'));assert.ok(!h.text().includes('Brightness'));});
test('Deploy includes the selected campaign operation',async()=>{const h=harness();h.state.completedOperations=['breach','command','research'];await h.click('New operation');h.click('containment operation');h.click('Deploy');await Promise.resolve();assert.equal(h.deployed().mission,'campaign');assert.equal(h.deployed().operation,'containment');assert.equal(h.deployed().difficulty,'normal');});
test('locked map callbacks cannot select an operation and deployment rechecks progress',async()=>{const h=harness();await h.click('New operation');h.click('nest operation');h.click('Deploy');await Promise.resolve();assert.equal(h.deployed().operation,'breach');const second=harness();second.state.completedOperations=['breach','command'];await second.click('New operation');second.click('research operation');second.state.completedOperations=[];second.click('Deploy');await Promise.resolve();assert.equal(second.deployed(),null);second.menu.refresh();assert.ok(second.text().includes('breach briefing'));});
test('menus use short action labels and omit repeated instructional copy',async()=>{const h=harness();assert.ok(!h.text().includes('OPERATIONS TERMINAL'));assert.ok(!h.text().includes('NO ACCOUNT'));assert.ok(!h.text().includes('Explore Facility descent'));assert.ok(!h.text().includes('Controls, audio, and display'));h.menu.show('pause');assert.ok(!h.text().includes('Return to your operation'));assert.ok(!h.text().includes('Checkpoint and manual saves'));h.menu.show('settings');assert.ok(!h.text().includes('remembered on this device'));h.menu.show('campaign-map');assert.ok(!h.text().includes('Select a location'));assert.ok(!h.text().includes('forgiving operation'));assert.ok(!h.text().includes('AVAILABLE'));assert.ok(h.find('Deploy'));});
test('armory opens before deployment and returns to the campaign map',async()=>{const h=harness(true);h.menu.show('pause');assert.ok(!h.find('Armory'));h.menu.show('main');await h.click('Armory');assert.equal(h.prepared(),1);assert.equal(h.state.active,false);assert.ok(h.text().includes('Armory'));h.escape();assert.ok(h.find('New operation'));await h.click('New operation');await h.click('Armory');assert.ok(h.text().includes('Armory'));h.escape();assert.ok(h.find('Deploy'));});
test('difficulty choices update visible selection and real rules, survive loadout, and deploy the choice',async()=>{const h=harness();await h.click('New operation');let radios=h.overlay.querySelectorAll('input').filter(n=>n.name==='operation-difficulty');assert.deepEqual(radios.map(n=>n.attrs['aria-label']),['Recruit / Easy','Operator / Normal','Veteran / Hard']);const easy=radios.find(n=>n.value==='easy');radios.forEach(n=>n.checked=n===easy);easy.listeners.change[0]();assert.equal(h.overlay.querySelectorAll('label').find(n=>n.dataset.difficulty==='easy').className,'difficulty-option selected');assert.ok(!h.text().includes('Wave size'));assert.ok(!h.overlay.querySelectorAll('input').some(n=>n.id==='campaign-remix'));const hard=radios.find(n=>n.value==='hard');radios.forEach(n=>n.checked=n===hard);hard.listeners.change[0]();await h.click('Armory');h.escape();radios=h.overlay.querySelectorAll('input').filter(n=>n.name==='operation-difficulty');assert.equal(radios.find(n=>n.checked).value,'hard');h.click('Deploy');await Promise.resolve();assert.equal(h.deployed().difficulty,'hard');});
test('Loadout Back roundtrip returns through the map to the lobby',async()=>{const h=harness();await h.click('New operation');await h.click('Armory');h.escape();assert.ok(h.find('Deploy'));h.escape();assert.ok(h.find('Armory'));assert.ok(h.find('New operation'));});
test('personal best follows selected difficulty through Armory navigation',async()=>{const h=harness();h.state.personalBests={'campaign:breach:normal':{elapsed:245,kills:37,exploration:84},'campaign:breach:hard':{elapsed:123,kills:45,exploration:90}};await h.click('New operation');assert.match(h.text(),/Personal best4:0537 kills84% mapped/);let radios=h.overlay.querySelectorAll('input').filter(n=>n.name==='operation-difficulty');const hard=radios.find(n=>n.value==='hard');radios.forEach(n=>n.checked=n===hard);hard.listeners.change[0]();assert.match(h.text(),/Personal best2:0345 kills90% mapped/);await h.click('Armory');h.escape();h.click('Deploy');await Promise.resolve();assert.equal(h.deployed().remix,false);assert.equal(h.deployed().difficulty,'hard');});
test('session-only progress warning offers a backup action',()=>{const h=harness();h.state.persistenceWarning='Browser storage is unavailable.';h.menu.refresh();assert.match(h.text(),/Session onlyBrowser storage is unavailable/);assert.ok(h.find('Download backup'));});
test('pause menu omits supplies and manual save controls',()=>{const h=harness(true);h.menu.show('pause');assert.ok(!h.text().includes('Medkit'));assert.ok(!h.text().includes('Frag grenade'));assert.ok(!h.text().includes('Save / load'));assert.ok(h.find('Resume'));});

test('Field notes is absent from both menus',()=>{const h=harness(true);assert.equal(h.find('Field notes'),undefined);h.menu.show('pause');assert.equal(h.find('Field notes'),undefined);assert.ok(h.find('Resume'));});

test('main menu omits carried equipment and manual save actions',()=>{const h=harness();assert.ok(!h.text().includes('Medkit'));assert.ok(!h.text().includes('Frag grenade'));assert.ok(!h.text().includes('Saved games'));});

test('closing a resumed menu lets its owner restore gameplay focus after menu focus restoration',async()=>{const calls=[];let h;h=harness(true,()=>{calls.push(h.menu.isOpen());h.doc.activeElement={id:'game-canvas'};});h.menu.show('pause');await h.click('Resume');assert.equal(h.resumed(),1);assert.deepEqual(calls,[false]);assert.equal(h.doc.activeElement.id,'game-canvas');});

test('phone settings collapse desktop key bindings while keeping Back outside the disclosure',()=>{const h=harness(false,()=>{},true);h.menu.show('settings');const details=h.overlay.querySelectorAll('details').find(n=>n.className==='keyboard-controls');assert.ok(details);assert.equal(details.open,false);assert.ok(details.querySelectorAll('button').some(n=>n.dataset.action==='moveUp'));assert.ok(h.find('Back'));assert.equal(details.contains(h.find('Back')),false);const desktop=harness();desktop.menu.show('settings');assert.equal(desktop.overlay.querySelectorAll('details').find(n=>n.className==='keyboard-controls').open,true);});

test('expanded phone keyboard controls stay open across menu refreshes',()=>{const h=harness(false,()=>{},true);h.menu.show('settings');let disclosure=h.overlay.querySelectorAll('details').find(n=>n.className==='keyboard-controls');disclosure.open=true;for(const fn of disclosure.listeners.toggle??[])fn();h.menu.refresh();disclosure=h.overlay.querySelectorAll('details').find(n=>n.className==='keyboard-controls');assert.equal(disclosure.open,true);});

test('ordinary deployment ignores remix personal-best records',async()=>{const h=harness();h.state.personalBests={'campaign:breach:normal':{elapsed:245},'campaign:breach:normal:remix':{elapsed:80}};await h.click('New operation');assert.match(h.text(),/Personal best4:05/);assert.ok(!h.text().includes('Personal best1:20'));assert.ok(!h.text().includes('Remixed puzzles'));});

test('phone weapon strip keeps its horizontal position through refresh and category round trips',async()=>{let options;const h=harness(false,()=>{},true,({target,options:current,Node})=>{options=current;if(current.group==='weapons'){const list=new Node('nav');list.dataset.scrollKey='weapon-roster';list.scrollLeft=0;target.append(list);}});await h.click('Armory');let roster=h.overlay.querySelectorAll('nav').find(n=>n.dataset.scrollKey==='weapon-roster');roster.scrollLeft=780;h.menu.refresh();assert.equal(h.overlay.querySelectorAll('nav').find(n=>n.dataset.scrollKey==='weapon-roster').scrollLeft,780);options.onGroupChange('gear');assert.equal(h.overlay.querySelectorAll('nav').filter(n=>n.dataset.scrollKey==='weapon-roster').length,0);options.onGroupChange('weapons');assert.equal(h.overlay.querySelectorAll('nav').find(n=>n.dataset.scrollKey==='weapon-roster').scrollLeft,780);});
test('supplies show the flat medkit healing: old field skills no longer change it',async()=>{let received;const h=harness(false,()=>{},false,({armory})=>received=armory);h.state.fieldSkill='medic';await h.click('Armory');assert.equal(received.medkitHealing,50);h.state.fieldSkill='none';h.menu.refresh();assert.equal(received.medkitHealing,50);});

test('attachment editing keeps the inspected gun and detail tab after refresh and reopening without extra purchases',async()=>{let latest;const h=harness(false,()=>{},false,state=>latest=state);await h.click('Armory');latest.options.onWeaponSelect('smg');latest.options.onDetailTab('attachment');assert.deepEqual(h.purchased(),[]);await latest.onPurchase('attachment.smg.handling');assert.deepEqual(h.purchased(),['attachment.smg.handling']);assert.equal(latest.options.selectedWeapon,'smg');assert.equal(latest.options.detailTab,'attachment');await h.click('Back');await h.click('Armory');assert.equal(latest.options.selectedWeapon,'smg');assert.equal(latest.options.detailTab,'attachment');assert.deepEqual(h.purchased(),['attachment.smg.handling']);});

test('rejected or throwing attachment changes redraw authoritative selection while preserving error feedback',async()=>{for(const reject of [()=>({ok:false,message:'Another tab is updating the armory.'}),()=>{throw new Error('Storage failed.');}]){let renders=0,latest;const h=harness(false,()=>{},false,state=>{renders++;latest=state;},reject);await h.click('Armory');latest.options.onWeaponSelect('smg');latest.options.onDetailTab('attachment');const before=renders;await latest.onPurchase('attachment.smg.handling');assert.equal(renders,before+1);assert.equal(latest.options.selectedWeapon,'smg');assert.equal(latest.options.detailTab,'attachment');assert.match(h.text(),/Another tab is updating the armory.|Storage failed./);assert.deepEqual(h.purchased(),['attachment.smg.handling']);}});


test('result dialogs retain keyboard focus after the game menu has closed',()=>{
 const h=harness();h.menu.hide();const panel=h.doc.createElement('section'),retry=h.doc.createElement('button'),menu=h.doc.createElement('button'),details=h.doc.createElement('summary');panel.className='result-panel';panel.append(retry,menu,details);h.overlay.replaceChildren(panel);
 const oldQuery=h.overlay.querySelector.bind(h.overlay);h.overlay.querySelector=selector=>selector==='.result-panel'?panel:oldQuery(selector);
 const tab=(shiftKey=false)=>{const event={key:'Tab',shiftKey,prevented:false,preventDefault(){this.prevented=true;}};for(const listener of h.overlay.listeners.keydown??[])listener(event);return event;};
 details.focus();assert.equal(tab().prevented,true);assert.equal(h.doc.activeElement,retry);
 assert.equal(tab(true).prevented,true);assert.equal(h.doc.activeElement,details);
 h.doc.activeElement=h.doc.createElement('button');assert.equal(tab().prevented,true);assert.equal(h.doc.activeElement,retry);
 h.overlay.replaceChildren();h.overlay.querySelector=oldQuery;assert.equal(tab().prevented,false,'hidden result markup must not capture gameplay focus');
});

test('Tab ignores hidden footer and branch controls in compact landscape menus',()=>{const h=harness();const controls=h.overlay.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),summary,iframe,a[href]');const first=controls[0],last=controls.at(-1),hidden=h.doc.createElement('button');hidden.getClientRects=()=>[];h.overlay.append(hidden);const tab=(shiftKey=false)=>{const event={key:'Tab',shiftKey,prevented:false,preventDefault(){this.prevented=true;}};for(const listener of h.overlay.listeners.keydown??[])listener(event);return event;};last.focus();assert.equal(tab().prevented,true);assert.equal(h.doc.activeElement,first);first.focus();assert.equal(tab(true).prevented,true);assert.equal(h.doc.activeElement,last);});

// Native Back uses the same navigation action as keyboard Escape, not gameplay pause.
test('native menu back returns one view and only resumes from pause',async()=>{const h=harness(true);h.menu.show('pause');await h.click('Settings');assert.equal(h.menu.back(),true);assert.ok(h.find('Resume'));assert.equal(h.resumed(),0);h.menu.back();await Promise.resolve();assert.equal(h.resumed(),1);assert.equal(h.menu.back(),false);const base=harness();await base.click('Settings');base.menu.back();assert.ok(base.find('New operation'));assert.equal(base.menu.back(),false);});
test('progress backup is reachable from settings without restoring manual save slots',async()=>{const h=harness();await h.click('Settings');await h.click('Progress');assert.match(h.text(),/Progress backup/);assert.ok(h.find('Download'));assert.ok(h.find('Back'));assert.ok(!h.text().includes('Slot 1'));assert.ok(!h.find('Restore defaults'));});
test('touch ergonomics settings are editable and defaults reset them',async()=>{const h=harness(false,()=>{},true);h.menu.show('settings');let inputs=h.overlay.querySelectorAll('select');for(const [id,value]of [['game-setting-touchHandedness','left'],['game-setting-touchSize','large']]){const select=inputs.find(n=>n.id===id);assert.ok(select);select.value=value;select.listeners.change[0]();}assert.equal(h.menu.settings.touchHandedness,'left');assert.equal(h.menu.settings.touchSize,'large');await h.click('Restore defaults');assert.equal(h.menu.settings.touchHandedness,'right');assert.equal(h.menu.settings.touchSize,'normal');});


test('successive native Back actions keep submenu navigation ahead of resume or exit',async()=>{const h=harness(true);h.menu.show('pause');await h.click('Settings');await h.click('Progress');assert.equal(h.menu.back(),true);assert.equal(h.resumed(),0);assert.ok(h.find('Resume'));assert.equal(h.menu.back(),true);await Promise.resolve();assert.equal(h.resumed(),1);assert.equal(h.menu.isOpen(),false);});

test('refresh preserves the menu scroll instead of scrolling its focused control into view',()=>{
 const h=harness();const button=h.find('Settings');button.focus();h.menu.refresh();assert.equal(h.doc.activeElement,h.find('Settings'));assert.equal(h.doc.activeElement.lastScroll,undefined);
});
test('unplayed difficulty keeps the personal best row present',async()=>{
 const h=harness();await h.click('New operation');const best=h.overlay.querySelectorAll('p').find(n=>n.className==='operation-best');assert.equal(best.hidden,false);assert.ok(best.children.some(n=>n.textContent==='—'));
});

test('every submenu keeps exactly one Back control outside its content scroller',async()=>{
 const h=harness(false,()=>{},true);for(const view of ['missions','campaign-map','armory','settings']){h.menu.show(view);const back=h.find('Back'),content=h.overlay.querySelectorAll('main')[0],navigation=h.overlay.querySelectorAll('nav').find(n=>n.className==='menu-navigation');assert.ok(back,view);assert.equal(content.contains(back),false,view);assert.equal(navigation.contains(back),true,view);assert.equal(h.overlay.querySelectorAll('button').filter(n=>n.dataset.focusKey==='navigation-back').length,1);}
});
test('backup preview rejects failure objects and accepts the real numeric preview identity',async()=>{
 let valid=false,imported=null;const h=harness(false,()=>{},true,null,()=>({ok:true}),null,{onPreviewBackup:()=>valid?{id:7,checkpoint:{name:'Checkpoint'},hasProfile:true}:{ok:false,message:'Backup rejected'},onImportBackup:id=>{imported=id;return {ok:true};}});h.menu.show('settings');await h.click('Progress');
 const upload=async()=>{const input=h.overlay.querySelectorAll('input').find(n=>n.type==='file');input.files=[{size:2,text:async()=>'{}'}];await input.listeners.change[0]();};
 await upload();assert.ok(!h.find('Restore this backup'));assert.match(h.text(),/Backup rejected/);valid=true;await upload();assert.ok(h.find('Restore this backup'));await h.click('Restore this backup');assert.equal(imported,7);
});

test('Back cancels a backup restore before leaving Settings and reopening cannot restore stale data',async()=>{
 const h=harness(false,()=>{},true,null,()=>({ok:true}),null,{onPreviewBackup:()=>({id:7}),onImportBackup:()=>{throw new Error('Must not restore');}});
 await h.click('Settings');await h.click('Progress');const input=h.overlay.querySelectorAll('input').find(n=>n.type==='file');input.files=[{size:2,name:'progress.json',text:async()=>'{}'}];await input.listeners.change[0]();assert.ok(h.find('Restore this backup'));
 h.menu.back();assert.ok(h.find('Progress'));assert.ok(!h.find('Restore this backup'));assert.ok(!h.text().includes('progress.json'));h.menu.back();assert.ok(h.find('New operation'));await h.click('Settings');assert.ok(!h.find('Restore this backup'));
});



test('deployment shows the actual equipped gun, upgrade pips, armor and specialization without requiring purchases',()=>{
 const h=harness();h.state.fieldSkill='quickloader';h.state.armory={primary:'smg',shield:27,weapons:[{weaponId:'smg',label:'VX9 SMG'}],offers:[{id:'smg.damage',level:2},{id:'smg.magazine',level:1},{id:'smg.reload',level:0}]};h.menu.show('campaign-map');
 const strip=h.overlay.querySelectorAll('section').find(node=>node.className==='deployment-loadout');assert.ok(strip);assert.match(h.text(),/VX9 SMG/);assert.match(h.text(),/Tactical Reload/);const upgrades=strip.querySelectorAll('span').filter(node=>node.className==='deployment-upgrade');assert.deepEqual(upgrades.map(node=>node.attrs['aria-label']),['Damage 2/3','Magazine 1/3','Reload 0/3']);assert.equal(strip.querySelectorAll('i').filter(node=>node.className==='filled').length,3);assert.equal(strip.querySelectorAll('button').length,0);assert.ok(h.find('Deploy'));assert.deepEqual(h.purchased(),[]);
});
test('privacy is accessible in the menu and returns to the exact prior panel',async()=>{const h=harness(true);h.menu.show('pause');await h.click('Settings');await h.click('Audio');await h.click('Privacy');const frame=h.overlay.querySelectorAll('iframe')[0];assert.equal(frame.src,'privacy.html');assert.equal(frame.title,'Nulldelve privacy policy');assert.equal(h.menu.back(),true);assert.ok(h.text().includes('Master volume'));assert.equal(h.resumed(),0);h.menu.back();assert.ok(h.find('Resume'));});
test('configured accounts replace manual backup controls with automatic cloud progress',async()=>{const h=harness();h.state.cloud={configured:true,signedIn:false};await h.click('Settings');await h.click('Account');assert.ok(h.text().includes('Continue with Google'));assert.ok(!h.text().includes('Restore backup'));assert.ok(!h.text().includes('Download'));h.state.persistenceWarning='Session only';h.menu.refresh();assert.ok(!h.find('Download backup'));assert.equal(h.overlay.querySelectorAll('input').some(n=>n.type==='password'),false);});
test('first-visit welcome is a popup without Back and returning operators keep profile setup separate from sign-in',()=>{const h=harness();h.state.cloud={configured:true,signedIn:false};h.menu.show('welcome');assert.ok(h.text().includes('Continue with Google'));assert.equal(h.find('Maybe later'),undefined);assert.equal(h.find('Back'),undefined);assert.ok(h.overlay.querySelectorAll('div').some(n=>n.className==='game-menu'));h.state.cloud={configured:true,signedIn:true,profileLoaded:true,profile:null};h.menu.show('welcome');assert.ok(h.text().includes('Create your operator'));assert.ok(h.text().includes('Username'));assert.ok(h.text().includes('Display name'));assert.ok(h.text().includes('Choose an avatar'));assert.equal(h.find('Back'),undefined);assert.equal(h.find('Maybe later'),undefined);assert.ok(h.overlay.querySelectorAll('input').length===2);});

test('mandatory login cannot be escaped, hidden, or bypassed by menu navigation and local checkpoints',()=>{const h=harness();h.state.loginRequired=true;h.state.cloud={configured:true,signedIn:false,profileLoaded:false};h.state.checkpoint={name:'Existing checkpoint'};h.state.canContinue=true;for(const target of ['main','missions','armory','pause']){h.menu.show(target);assert.ok(h.text().includes('Continue with Google'));assert.equal(h.find('Back'),undefined);assert.equal(h.find('Maybe later'),undefined);assert.equal(h.find('New operation'),undefined);h.escape();assert.ok(h.text().includes('Continue with Google'));h.menu.hide();assert.equal(h.menu.isOpen(),true);}h.state.cloud={configured:true,signedIn:true,googleVerified:true,profileLoaded:true,profile:null};h.menu.show('main');assert.ok(h.text().includes('Create your operator'));assert.equal(h.find('Back'),undefined);});

test('Back discards unsaved operator edits and returns to account overview',async()=>{
 const h=harness();
 h.state.cloud={configured:true,signedIn:true,profileLoaded:true,profile:{username:'operator',displayName:'Operator',avatar:'sentinel'}};
 h.menu.show('account');
 h.find('Edit operator').onclick();
 assert.ok(h.find('Save operator'));
 const name=h.overlay.querySelectorAll('input').find(input=>input.autocomplete==='nickname');
 name.value='Unsaved';
 name.oninput();
 await h.click('Back');
 assert.ok(h.find('Edit operator'));
 assert.ok(h.text().includes('Cloud save'));
 h.find('Edit operator').onclick();
 assert.equal(h.overlay.querySelectorAll('input').find(input=>input.autocomplete==='nickname').value,'Operator');
});

const nodes=n=>[n,...(n.children??[]).flatMap(nodes)];
test('operation picture shows Power against what the operation needs, by difficulty and equipped primary',()=>{
 const h=harness();
 h.state.completedOperations=['breach','command'];
 h.state.armory.primary='smg';
 h.state.armory.offers=[{id:'smg.damage',level:1},{id:'smg.magazine',level:0},{id:'rifle.damage',level:3}];
 h.menu.show('campaign-map');
 // Research needs 22: SMG 14 + one upgrade level x4 = 18 is risky, never locked.
 assert.match(h.text(),/18\/22/);assert.ok(nodes(h.overlay).some(n=>/mission-gear power-risky/.test(n.className)));
 const hard=h.overlay.querySelectorAll('input').find(input=>input.value==='hard');
 hard.checked=true;
 hard.listeners.change[0]();
 assert.match(h.text(),/18\/25/);assert.ok(nodes(h.overlay).some(n=>/mission-gear power-danger/.test(n.className)));
 assert.ok(h.find('Deploy'));
 assert.ok(h.find('Armory'));
 h.state.armory.offers[0].level=3;h.state.armory.offers[1].level=3;
 h.menu.refresh();
 assert.match(h.text(),/38\/25/);assert.ok(nodes(h.overlay).some(n=>/mission-gear power-ready/.test(n.className)));
});

test('lobby shows a Power chip and rings the Play tile by readiness for the next operation',()=>{
 const h=harness();h.state.completedOperations=['breach','command','research'];h.state.armory.primary='carbine';h.state.armory.offers=[];
 h.menu.show('main');
 const play=h.overlay.querySelectorAll('button').find(b=>/lobby-play/.test(b.className));assert.ok(play);assert.match(play.className,/power-danger/);assert.match(play.attrs['aria-label'],/power 10 of 28/);
 assert.equal(nodes(h.overlay).filter(n=>n.className==='lobby-power').length,1);
});

// Account panel buttons use onclick (account-ui.js); menu buttons use listeners.
const press=async(h,label)=>{const b=h.find(label);assert.ok(b,`Missing button ${label}`);if(b.onclick)b.onclick();else await Promise.all((b.listeners.click??[]).map(f=>f()));await new Promise(r=>setImmediate(r));};
test('guests: Play now on the welcome popup, offline guests pass the gate, and guest sign-out is confirmed in the menu',async()=>{
 const calls=[];const h=harness(false,()=>{},false,null,()=>({ok:true}),null,{onAccountAction:async id=>{calls.push(id);return {ok:true};}});
 h.state.loginRequired=true;h.state.cloud={configured:false};h.menu.show('main');assert.ok(h.find('Play now'));assert.equal(h.find('New operation'),undefined);
 await press(h,'Play now');assert.deepEqual(calls,['guest']);
 h.state.cloud={configured:false,offlineGuest:true};h.menu.show('main');assert.ok(h.find('New operation'),'an offline guest reaches the main menu');assert.ok(h.find('Guest operator'));
 h.state.cloud={configured:true,signedIn:true,anonymous:true,profileLoaded:true,profile:{username:'operator_1234',displayName:'OPERATOR-1234',avatar:'raven'}};h.menu.show('account');
 await press(h,'Sign out');assert.deepEqual(calls,['guest'],'the first Sign out only asks');assert.ok(h.text().includes('Signing out of a guest account loses its cloud progress. Link Google first to keep it.'));
 await press(h,'Cancel');assert.ok(!h.text().includes('Signing out of a guest account'));await press(h,'Sign out');await press(h,'Sign out');assert.deepEqual(calls,['guest','signout']);
 h.menu.show('account');await press(h,'Link Google');assert.deepEqual(calls,['guest','signout','link-google']);
});

test('a pending link conflict is a popup that cannot be escaped or hidden until a choice is made',async()=>{
 const calls=[];const h=harness(false,()=>{},false,null,()=>({ok:true}),null,{onAccountAction:async id=>{calls.push(id);return {ok:true};}});
 h.state.loginRequired=true;h.state.cloud={configured:true,signedIn:true,googleVerified:true,profileLoaded:true,profile:{username:'operator',displayName:'Operator',avatar:'raven'}};
 h.state.linkConflict={stage:'choose',phone:{cleared:1,cash:10,lastPlayed:null},google:{cleared:2,cash:20,lastPlayed:null}};
 for(const target of ['main','missions','armory']){h.menu.show(target);assert.ok(h.find("Keep this phone's progress"));assert.equal(h.find('Back'),undefined);assert.equal(h.find('New operation'),undefined);h.escape();h.menu.hide();assert.equal(h.menu.isOpen(),true);assert.ok(h.find("Use the Google account's progress"));}
 await press(h,"Use the Google account's progress");assert.deepEqual(calls,['conflict-use-google']);
 h.state.linkConflict=null;h.menu.show('main');assert.ok(h.find('New operation'));
});

test('the Daily Breach tile unlocks after operation 01 and keeps play, board and practice',async()=>{
 const {dailyChallenge}=require('../src/daily-breach.js');const challenge=dailyChallenge('2026-12-15');const calls=[];
 const h=harness(false,()=>{},false,null,()=>({ok:true}),null,{onDailyPlay:()=>{calls.push('play');return true;},onDailyBoard:async()=>{calls.push('board');return {offline:false,anonymous:true,board:{top:[{rank:1,username:'alpha_1',display_name:'Alpha',avatar:'raven',elapsed_ms:61000}],me:null}};},onMainOpen:()=>calls.push('open'),onAccountAction:async id=>{calls.push(id);return {ok:true};}});
 const tile=()=>h.overlay.querySelectorAll('button').find(b=>b.className==='daily-tile-play');
 assert.equal(tile(),undefined,'no playable tile without daily status');
 h.state.daily={unlocked:false,challenge,msLeft:3600e3,status:'fresh'};h.menu.refresh();assert.equal(tile(),undefined,'locked tile is not playable');
 h.state.daily={unlocked:true,challenge,msLeft:3600e3,status:'fresh'};h.menu.refresh();assert.ok(tile());assert.ok(h.text().includes('Daily'));assert.ok(h.text().includes('1h 0m'));assert.match(tile().attrs['aria-label'],/resets in 1h 0m/);
 assert.deepEqual(calls,['open'],'the first main menu retries pending ranked results');calls.length=0;
 tile().onclick();await new Promise(r=>setImmediate(r));assert.deepEqual(calls,['play']);
 h.menu.show('main');assert.deepEqual(calls,['play','open'],'opening the main menu retries pending ranked results');
 const board=h.overlay.querySelectorAll('button').find(b=>b.attrs['aria-label']==='Leaderboard');assert.ok(board);
 board.onclick();await new Promise(r=>setImmediate(r));await new Promise(r=>setImmediate(r));assert.ok(calls.includes('board'));assert.ok(h.text().includes('@alpha_1'));assert.ok(h.text().includes('1:01.0'));assert.ok(h.text().includes('Link Google so your progress survives a lost phone.'));
 await press(h,'Link');assert.ok(calls.includes('link-google'));
 h.escape();assert.ok(h.find('New operation'),'Back returns to the main menu');
 h.state.daily.status='ranked-used';h.menu.refresh();assert.ok(h.text().includes('Practice'));
});
test('the daily board shows the offline copy and opens directly from the debrief',async()=>{
 const {dailyChallenge}=require('../src/daily-breach.js');
 const h=harness(false,()=>{},false,null,()=>({ok:true}),null,{onDailyBoard:async()=>({offline:true,anonymous:true,board:null})});h.state.daily={unlocked:true,challenge:dailyChallenge('2026-12-15'),msLeft:1,status:'fresh'};
 h.menu.show('daily-board');await new Promise(r=>setImmediate(r));assert.ok(h.text().includes("Connect to see today's board."));assert.ok(!h.find('Link'));
 const failing=harness(false,()=>{},false,null,()=>({ok:true}),null,{onDailyBoard:async()=>{throw new Error('The board is unavailable.');}});failing.state.daily=h.state.daily;failing.menu.show('daily-board');await new Promise(r=>setImmediate(r));assert.ok(failing.text().includes('The board is unavailable.'));
});
test('a daily run offers no manual save buttons',()=>{
 const h=harness(true);h.menu.show('save');assert.ok(h.find('Save here'),'campaign runs can save');
 const d=harness(true);d.state.config={mission:'campaign',difficulty:'normal',operation:'breach',remix:true,daily:'2026-12-15'};d.menu.show('save');assert.ok(!d.find('Save here'));assert.ok(!d.find('Overwrite'));assert.ok(d.text().includes('Manual saves are off during Daily Breach.'));
});

test('cleared operations offer a Remix toggle that drives deploy and personal best',async()=>{const h=harness();h.state.completedOperations=['breach'];h.state.personalBests={'campaign:breach:normal':{elapsed:245},'campaign:breach:normal:remix':{elapsed:80}};await h.click('New operation');h.click('breach operation');const toggles=()=>h.overlay.querySelectorAll('input').filter(n=>n.type==='checkbox');assert.equal(toggles().length,1);assert.match(h.text(),/Personal best4:05/);const t=toggles()[0];t.checked=true;t.listeners.change[0]();assert.match(h.text(),/Personal best1:20/);h.click('Deploy');await Promise.resolve();assert.equal(h.deployed().remix,true);});
test('uncleared operations have no Remix toggle',async()=>{const h=harness();await h.click('New operation');assert.equal(h.overlay.querySelectorAll('input').filter(n=>n.type==='checkbox').length,0);});

// Rank up, pick 1 of 2 (Hazard menus).
const rankXP=rank=>{let xp=0,next=150;for(let r=1;r<rank;r++){xp+=next;next+=50;}return xp;};
test('the lobby is the Hazard layout: logo, Deploy slab first, rank chip and coins',()=>{
 const h=harness();h.state.armory.credits=1240;h.menu.show('main');
 assert.match(h.text(),/NULLDELVE/);assert.match(h.text(),/OPERATION 01/);
 const play=h.overlay.querySelectorAll('button').find(b=>/lobby-play/.test(b.className));assert.match(play.className,/slab-primary/);assert.equal(h.doc.activeElement,play,'Deploy takes focus');
 assert.ok(h.text().includes('RANK 1'));assert.ok(h.text().includes('1,240'));
});
test('Deploy and Horde are the two big tiles side by side at the top of the lobby',async()=>{
 let started=0;const h=harness(false,()=>{},false,null,()=>({ok:true}),null,{onHorde:()=>{started++;return {ok:true};},hordeBest:()=>12});
 const find=(n,re)=>{if(re.test(n.className??''))return n;for(const c of n.children??[]){const f=find(c,re);if(f)return f;}return null;};
 h.state.daily={unlocked:true,status:{},challenge:{},msLeft:1000};h.menu.show('main');
 const modes=find(h.overlay,/lobby-modes/);assert.ok(modes);assert.match(modes.children[0].className,/lobby-play/);assert.match(modes.children[1].className,/lobby-mode-horde/);
 const slabs=find(h.overlay,/lobby-slabs/);assert.equal(slabs.children[0],modes,'the two modes come first');
 assert.match(modes.children[1].attrs['aria-label'],/best wave 12/);
 await Promise.all(modes.children[1].listeners.click.map(f=>f()));assert.equal(started,1);
 h.state.daily={unlocked:false};h.menu.show('main');const locked=find(h.overlay,/lobby-mode-horde/);assert.match(locked.className,/locked/);assert.equal(locked.attrs['aria-disabled'],'true');
});
test('reaching a rank with no pick opens the full-screen rank-up with two cards; picking saves through onRankPick',async()=>{
 const picks=[];const h=harness(false,()=>{},false,null,()=>({ok:true}),null,{onRankPick:async(rank,id)=>{picks.push([rank,id]);h.state.rankPicks={...h.state.rankPicks,[rank]:id};return {ok:true};}});
 h.state.xp=rankXP(3);h.state.rankPicks={};h.menu.show('main');
 assert.match(h.text(),/RANK 2/);const cards=h.overlay.querySelectorAll('button').filter(b=>b.className==='rank-card');assert.equal(cards.length,2);
 assert.equal(h.doc.activeElement,cards[0]);assert.ok(h.text().includes('Auto-turret'));assert.ok(h.text().includes('Grenade pack'));
 await Promise.all(cards[0].listeners.click.map(f=>f()));
 assert.deepEqual(picks,[[2,'turret']]);assert.match(h.text(),/RANK 3/,'the next waiting rank follows');
 h.escape();assert.ok(h.find('Armory'),'Escape (later) returns to the lobby');assert.ok(h.text().includes('!'),'the rank chip flags the waiting pick');
});
test('rank-up never interrupts an active run or Daily Breach',()=>{
 const h=harness(true);h.state.xp=rankXP(4);h.state.rankPicks={};h.menu.show('main');assert.ok(!h.text().includes('Auto-turret'));
 const d=harness();d.state.dailyRun=true;d.state.xp=rankXP(4);d.menu.show('main');assert.ok(!d.text().includes('Auto-turret'));
});
test('Armory Rank tab shows the whole path: taken, swap for free, open and locked',async()=>{
 let options;const picks=[];const h=harness(false,()=>{},false,state=>{options=state.options;},()=>({ok:true}),null,{onRankPick:async(rank,id)=>{picks.push([rank,id]);return {ok:true};}});
 h.state.xp=rankXP(4);h.state.rankPicks={2:'turret',3:'dash'};h.escape();await h.click('Armory');options.onGroupChange('rank');
 const option=id=>h.overlay.querySelectorAll('button').find(b=>b.dataset.focusKey==='rank-option-'+id);
 assert.match(option('turret').className,/rank-taken/);assert.equal(option('turret').disabled,true);
 assert.match(option('grenades').className,/rank-other/);assert.match(option('drone').className,/rank-open/);assert.match(option('fire').className,/rank-locked/);assert.equal(option('fire').disabled,true);
 await Promise.all(option('grenades').listeners.click.map(f=>f()));assert.deepEqual(picks,[[2,'grenades']]);
});

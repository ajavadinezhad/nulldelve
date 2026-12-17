const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {renderDailyCard,renderDailyBoard,formatResetIn,formatBoardTime}=require('../src/daily-board-ui.js');
const {DAILY_TWISTS,dailyChallenge,createDailyAttempts}=require('../src/daily-breach.js');
const {CAMPAIGN_OPERATIONS}=require('../src/campaign-operations.js');
const run=require('../src/daily-run.js');
const {recordResult,readOperationRecords}=require('../src/operation-records.js');
const {createSaveSlots}=require('../src/save-slots.js');
const {DIFFICULTY_RULES}=require('../src/difficulty.js');
const THREE=require('../vendor/three.module.js');
const {createMoodLighting,MOOD}=require('../src/mood-lighting.js');

class Node{constructor(tag){this.tagName=tag;this.children=[];this.attributes={};this.textContent='';this.className='';this.dataset={};this.listeners={};}append(...x){this.children.push(...x);}setAttribute(k,v){this.attributes[k]=v;}addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}click(){this.onclick?.();for(const fn of this.listeners.click??[])fn();}}
const nodes=(root,tag)=>[...(root.tagName===tag?[root]:[]),...root.children.flatMap(x=>nodes(x,tag))];
const text=n=>n.textContent+n.children.map(text).join('');
function host(){global.document={createElement:tag=>new Node(tag)};return new Node('main');}
const mem=()=>{const m=new Map();return {map:m,getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
const DAY='2026-12-15',challenge=dailyChallenge(DAY),opName=CAMPAIGN_OPERATIONS.find(o=>o.id===challenge.operation).name,twist=DAILY_TWISTS.find(t=>t.id===challenge.twist);

test('daily card shows the operation, twist name and rule, and the reset countdown',()=>{
 const target=host();let played=0,boards=0;renderDailyCard(target,{challenge,msLeft:6*3600e3,status:'fresh',onPlay:()=>played++,onBoard:()=>boards++});
 const all=text(target);assert.ok(all.includes('Daily Breach'));assert.ok(all.includes(opName));assert.ok(all.includes('Twist: '+twist.name));assert.ok(all.includes(twist.rule));assert.ok(all.includes('resets in 6h 0m'));
 const buttons=nodes(target,'button');assert.deepEqual(buttons.map(text),['Play','Leaderboard']);buttons[0].click();buttons[1].click();assert.equal(played,1);assert.equal(boards,1);
 assert.equal(formatResetIn(6*3600e3+12*60e3+59e3),'6h 12m');assert.equal(formatResetIn(30e3),'0h 0m');
});
test('a used ranked attempt labels Play as Practice',()=>{
 const target=host();renderDailyCard(target,{challenge,msLeft:1,status:'ranked-used',onPlay(){},onBoard(){}});
 assert.deepEqual(nodes(target,'button').map(text),['Practice','Leaderboard']);
});
test('the offline board shows the exact copy and no rows',()=>{
 const target=host();renderDailyBoard(target,{board:null,offline:true,anonymous:true,onLink(){}});
 assert.ok(text(target).includes("Connect to see today's board."));assert.equal(nodes(target,'li').length,0);assert.equal(nodes(target,'button').length,0);
});
test('an anonymous board shows the Link banner and Google users do not',()=>{
 const board={top:[{rank:1,username:'operator_004242',display_name:'OPERATOR-004242',avatar:'raven',elapsed_ms:245300}],me:null};
 const target=host();let linked=0;renderDailyBoard(target,{board,offline:false,anonymous:true,onLink:()=>linked++});
 assert.ok(text(target).includes('Link Google so your progress survives a lost phone.'));const link=nodes(target,'button').find(b=>text(b)==='Link');assert.ok(link);link.click();assert.equal(linked,1);
 const signed=host();renderDailyBoard(signed,{board,offline:false,anonymous:false,onLink(){}});assert.equal(nodes(signed,'button').length,0);
});
test('board rows show rank, call sign, display name, avatar and time; own rank outside the top is added',()=>{
 const board={top:[{rank:1,username:'alpha_1',display_name:'Alpha',avatar:'raven',elapsed_ms:245300},{rank:2,username:'bravo_2',display_name:'Bravo',avatar:'not-real',elapsed_ms:250000}],me:{rank:73,elapsed_ms:372000,username:'me_here'}};
 const target=host();renderDailyBoard(target,{board,offline:false,anonymous:false,onLink(){}});
 const rows=nodes(target,'li');assert.equal(rows.length,3);assert.ok(text(rows[0]).includes('1'));assert.ok(text(rows[0]).includes('@alpha_1'));assert.ok(text(rows[0]).includes('Alpha'));assert.ok(text(rows[0]).includes('4:05.3'));
 const images=nodes(target,'img');assert.equal(images[0].src,'./assets/avatars/raven.svg');assert.equal(images[1].src,'./assets/avatars/sentinel.svg');
 assert.ok(text(rows[2]).includes('73'));assert.ok(text(rows[2]).includes('6:12.0'));assert.equal(formatBoardTime(61050),'1:01.0');
 const inside=host();renderDailyBoard(inside,{board:{top:board.top,me:{rank:2,elapsed_ms:250000,username:'bravo_2'}},offline:false,anonymous:false,onLink(){}});assert.equal(nodes(inside,'li').length,2);
 const empty=host();renderDailyBoard(empty,{board:{top:[],me:null},offline:false,anonymous:false,onLink(){}});assert.ok(text(empty).includes('No ranked clears yet today.'));
 const failed=host();renderDailyBoard(failed,{board:null,offline:false,anonymous:false,error:'The board could not be loaded.',onLink(){}});assert.ok(text(failed).includes('The board could not be loaded.'));
});
test('the menu status hides the card until Operation 1 has been cleared',()=>{
 const storage=mem(),now=Date.parse('2026-12-15T18:00:00Z');
 assert.equal(run.dailyMenuStatus({storage,now}).unlocked,false);
 storage.setItem('nulldelve.records.v1',JSON.stringify({'campaign:breach:normal':{elapsed:200,kills:3}}));
 const status=run.dailyMenuStatus({storage,now});assert.equal(status.unlocked,true);assert.deepEqual(status.challenge,dailyChallenge(DAY));assert.equal(status.msLeft,6*3600e3);assert.equal(status.status,'fresh');
 createDailyAttempts(storage).finish(DAY);assert.equal(run.dailyMenuStatus({storage,now}).status,'ranked-used');
});
test('daily params are validated and fix the run config',()=>{
 assert.equal(run.parseDailyDay('2026-12-15'),'2026-12-15');for(const bad of [null,'','2026-13-01','2026-02-30','2026-1-01','x2026-12-15','2026-12-15x'])assert.equal(run.parseDailyDay(bad),null,bad);
 assert.deepEqual(run.dailyRunConfig(DAY),{mission:'campaign',difficulty:'normal',operation:challenge.operation,remix:true,daily:DAY});
 assert.equal(run.pendingLoadDaily(JSON.stringify({config:{daily:DAY}})),DAY);assert.equal(run.pendingLoadDaily(JSON.stringify({config:{}})),null);assert.equal(run.pendingLoadDaily('{bad'),null);assert.equal(run.pendingLoadDaily(null),null);
});
test('twist rules reach the values main.js reads',()=>{
 const day=t=>{for(let n=0;n<12;n++){const key=new Date(Date.parse('2026-12-01T00:00:00Z')+n*86400e3).toISOString().slice(0,10);if(dailyChallenge(key).twist===t)return key;}};
 const glass=run.dailyRunRules(DIFFICULTY_RULES.normal,day('glass-shell'));assert.equal(glass.damage,2);assert.equal(glass.hp,.5);
 const scarce=run.dailyRunRules(DIFFICULTY_RULES.normal,day('scarce-ammo'));assert.equal(scarce.pistolReserve,12);assert.equal(scarce.pickupScale,.5);assert.equal(run.reserveScale(scarce,DIFFICULTY_RULES.normal),.5);
 assert.equal(run.reserveScale(DIFFICULTY_RULES.normal,DIFFICULTY_RULES.normal),1);assert.equal(run.dailyRunRules(DIFFICULTY_RULES.hard,null),DIFFICULTY_RULES.hard);
 assert.ok(Math.abs(run.visionRadius(day('thick-fog'))-10*2/3)<1e-9);assert.equal(run.visionRadius(day('blackout')),10);assert.equal(run.visionRadius(null),10);
 assert.equal(run.dailyTwist(day('blackout')),'blackout');assert.equal(run.dailyTwist(null),null);
});
test('scarce ammo halves kill ammo drops and drops emptied piles',()=>{
 const state={drops:[{id:1,kind:'ammo',rifle:1,pistol:1},{id:2,kind:'health',amount:6,rifle:0,pistol:0},{id:3,kind:'ammo',rifle:9,pistol:3}]};const added=[state.drops[0],state.drops[1]];
 const kept=run.scaleAmmoDrops(state,added,.5);assert.deepEqual(kept.map(d=>d.id),[2]);assert.deepEqual(state.drops.map(d=>d.id),[2,3]);assert.equal(state.drops[1].rifle,9,'older drops are untouched');
 const again={drops:[{id:4,kind:'ammo',rifle:9,pistol:3}]};assert.deepEqual(run.scaleAmmoDrops(again,[...again.drops],.5).map(d=>[d.rifle,d.pistol]),[[4,1]]);
 const same={drops:[{id:5,kind:'ammo',rifle:9,pistol:3}]};run.scaleAmmoDrops(same,[...same.drops],1);assert.equal(same.drops[0].rifle,9);
});
test('daily runs leave campaign progress untouched',()=>{
 const calls=[];const progress={completed:()=>['breach'],isUnlocked:()=>false,complete:id=>calls.push(['complete',id]),recordLog:id=>calls.push(['log',id]),recordArtifact:id=>calls.push(['artifact',id]),persist:()=>calls.push(['persist']),restoreTransient:()=>calls.push(['restore']),researchLogs:()=>['a'],artifacts:()=>[],serialize:()=>({}),isSessionOnly:()=>false};
 const ro=run.readOnlyProgress(progress);ro.complete('command');ro.recordLog('x');ro.recordArtifact('y');ro.persist();ro.restoreTransient({});assert.deepEqual(calls,[]);assert.deepEqual(ro.completed(),['breach']);assert.deepEqual(ro.researchLogs(),['a']);
 assert.equal(run.readOnlyProgress(progress,false),progress);
});
test('daily results are not stored as campaign records',()=>{
 const storage=mem(),stats={elapsed:120,kills:9,shots:1,medkits:0,grenades:0};
 const result=recordResult(storage,{mission:'campaign',operation:'freight',difficulty:'normal',remix:true,daily:DAY},stats,true,40);
 assert.equal(result.elapsed,120);assert.equal(result.personalBest,false);assert.equal(result.delta,null);assert.equal(storage.getItem('nulldelve.records.v1'),null);assert.deepEqual(readOperationRecords(storage),{});
});
test('the daily checkpoint uses its own key',()=>{
 const storage=mem(),entry=key=>({version:1,metadata:{slot:'checkpoint',name:key,time:new Date().toISOString(),mission:'campaign',difficulty:'normal'},snapshot:{name:key}});
 storage.setItem('nulldelve.autosave.v1',JSON.stringify(entry('campaign')));storage.setItem(run.DAILY_CHECKPOINT_KEY,JSON.stringify(entry('daily')));
 assert.equal(run.DAILY_CHECKPOINT_KEY,'nulldelve.autosave.daily.v1');
 assert.equal(createSaveSlots(storage).checkpointInfo().name,'campaign');assert.equal(createSaveSlots(storage,{checkpointKey:run.DAILY_CHECKPOINT_KEY}).checkpointInfo().name,'daily');
});
test('the unlock line appears only on the win that unlocks the daily',()=>{
 assert.equal(run.DAILY_UNLOCK_LINE,'Daily Breach unlocked: one operation, one twist, same for every operator.');
 assert.equal(run.unlockLine(false,true),run.DAILY_UNLOCK_LINE);assert.equal(run.unlockLine(true,true),null);assert.equal(run.unlockLine(false,false),null);
});
test('ranked submission is kept while offline and retried later; rejected or stale entries are dropped',async()=>{
 const storage=mem(),entry={day:DAY,operation:challenge.operation,twist:challenge.twist,elapsedMs:200000,kills:40};let mode='offline';const sent=[];
 const cloud={getState:()=>({signedIn:true,userId:'user-1'}),submitDailyResult:async value=>{sent.push(value);if(mode==='offline'){const error=new Error('Cloud sync is unavailable.');error.code='NETWORK';throw error;}return mode==='reject'?{ok:false,reason:'too fast'}:{ok:true};}};
 const subs=run.createDailySubmissions(storage,{now:()=>Date.parse('2026-12-15T20:00:00Z')});
 assert.deepEqual(await subs.submit(cloud,entry),{ok:false,queued:true});assert.equal(subs.pending().length,1);
 assert.deepEqual(await subs.flush(cloud),{sent:0,pending:1});
 mode='online';assert.deepEqual(await subs.flush(cloud),{sent:1,pending:0});assert.equal(subs.pending().length,0);assert.equal(sent.length,3);
 mode='reject';assert.deepEqual(await subs.submit(cloud,entry),{ok:false,queued:false,reason:'too fast'});assert.equal(subs.pending().length,0);
 mode='online';assert.deepEqual(await subs.submit(cloud,entry),{ok:true});
 mode='offline';await subs.submit(cloud,entry);const later=run.createDailySubmissions(storage,{now:()=>Date.parse('2026-12-17T01:00:00Z')});assert.deepEqual(await later.flush(cloud),{sent:0,pending:0},'the server only accepts today or yesterday');
 const invalid={getState:()=>({userId:'user-1'}),submitDailyResult:async()=>{const error=new Error('bad');error.code='INVALID_RESULT';throw error;}};assert.equal((await subs.submit(invalid,entry)).queued,false);
 assert.deepEqual(await run.createDailySubmissions(storage).flush(null),{sent:0,pending:0});
});
test('blackout dims the facility lights and pools, keeps the operator light, and restores them',()=>{
 const scene=new THREE.Scene(),hemi=new THREE.HemisphereLight(0xffffff,0x000000,1.2),sun=new THREE.DirectionalLight(0xffffff,1.4),renderer={};scene.add(hemi,sun);
 const mood=createMoodLighting({scene,renderer,rooms:[{x:0,z:0,w:12,h:12}],isFloor:()=>true,facilityLights:[hemi,sun]});const operator=scene.children.find(c=>c.isPointLight),intensity=operator.intensity;
 mood.setBlackout(.08);assert.ok(Math.abs(hemi.intensity-1.2*.08)<1e-9);assert.ok(Math.abs(sun.intensity-1.4*.08)<1e-9);assert.equal(operator.intensity,intensity);
 mood.setBlackout(.35);assert.ok(Math.abs(hemi.intensity-1.2*.35)<1e-9,'levels do not compound');
 mood.setBlackout(1);assert.equal(hemi.intensity,1.2);assert.equal(sun.intensity,1.4);assert.equal(renderer.toneMappingExposure,MOOD.exposure);
});
test('main.js wires the daily run',()=>{
 const src=fs.readFileSync('src/main.js','utf8');
 assert.match(src,/parseDailyDay\(params\.get\('daily'\)\)/);assert.match(src,/dailyRunRules\(/);assert.match(src,/DAILY_CHECKPOINT_KEY/);
 assert.match(src,/progression\.state\.daily=\{day:runConfig\.daily,twist:/);assert.match(src,/markCombat\(runConfig\.daily\)/);assert.match(src,/attempts\.finish\(day\)/);assert.match(src,/\.abandon\(runConfig\.daily\)/);
 assert.match(src,/submit\(cloudAccount,/);assert.match(src,/scaleAmmoDrops\(/);assert.match(src,/setBlackout\(/);assert.match(src,/visionRadius\(/);assert.match(src,/takeUnlockLine\(/);
});

function debrief({win,config,storage=mem(),cloud,record,setup}){
 const vm=require('node:vm'),{campaignDebrief}=require('../src/campaign-story.js'),{checkpointMatchesOperation,dailyRunUrl}=require('../src/session-rules.js'),{createBurstFire}=require('../src/weapon-actions.js'),daily=require('../src/daily-breach.js'),{formatDuration}=require('../src/operation-records.js');
 const elements=new Map(),callbacks=[],before=[],sent=[],toasts=[];
 const make=()=>({children:[],className:'',textContent:'',classList:{remove(){}},style:{},append(...nodes){this.children.push(...nodes);},before(node){before.push(node);},focus(){}}),get=selector=>{if(!elements.has(selector))elements.set(selector,make());return elements.get(selector);};
 const cloudAccount=cloud??{getState:()=>({signedIn:true,anonymous:true}),submitDailyResult:async entry=>{sent.push(entry);return {ok:true};}};
 const context={replayRewardId:null,campaignDebrief,campaignProfile:{claimCashReward:async id=>{callbacks.push('reward:'+id);return {ok:false};}},CAMPAIGN_OPERATIONS,ended:false,active:true,shooting:true,audio:{setPaused(){}},tutorial:{hide(){}},touchControls:{reset(){}},keys:new Set(),menu:{hide(){},show:view=>callbacks.push(view)},document:{body:{classList:{remove(){}}},createElement:()=>make()},persistCampaignProfile(){},campaignProgress:{complete:id=>callbacks.push('complete:'+id),researchLogs:()=>[],completed:()=>[]},recordResult:record??(()=>({elapsed:123,kills:8,exploration:20,shots:40,medkits:1,grenades:1,personalBest:false,delta:null})),browserStorage:()=>storage,operationStats:{},explorationPercent:()=>20,runConfig:config,operationTitle:()=>'Op',formatDuration,progression:{state:{logs:[],zones:[]}},latestSnapshot:()=>null,checkpointMatchesOperation,queueCheckpointLoad(){},prepareOperation:()=>callbacks.push('prepare'),deploymentUrl:()=>'/?retry=1',location:{href:'',pathname:'/game/'},$:get,
  createDailyAttempts:daily.createDailyAttempts,createDailySubmissions:run.createDailySubmissions,dailyTwist:run.dailyTwist,DAILY_TWISTS,dailyUnlocked:daily.dailyUnlocked,unlockLine:run.unlockLine,takeUnlockLine:run.takeUnlockLine,dailyMenuStatus:run.dailyMenuStatus,dayKey:daily.dayKey,dailyRunUrl,cloudAccount,combatIsActive:()=>true,player:{},enemies:[],burstFire:createBurstFire(),resumeDailyAttempt:run.resumeDailyAttempt,toast:text=>toasts.push(text)};
 vm.createContext(context);const source=fs.readFileSync('src/main.js','utf8');vm.runInContext(source.slice(source.indexOf("/** The day's ranked attempt"),source.indexOf('\nfunction trace(')),context);if(setup)vm.runInContext(setup,context);vm.runInContext(`end(${win})`,context);
 return {context,get,before,callbacks,sent,storage,toasts};
}
const dailyConfig={mission:'campaign',difficulty:'normal',operation:challenge.operation,remix:true,daily:DAY};
test('a daily extraction spends the ranked attempt, submits it, and never touches the campaign',async()=>{
 const storage=mem();createDailyAttempts(storage).markCombat(DAY);
 const h=debrief({win:true,config:{...dailyConfig},storage});await new Promise(r=>setImmediate(r));
 assert.deepEqual(JSON.parse(JSON.stringify(h.sent)),[{day:DAY,operation:challenge.operation,twist:challenge.twist,elapsedMs:123000,kills:8}]);
 assert.ok(!h.callbacks.some(x=>/^complete:|^reward:/.test(x)),'no campaign completion or cash');assert.equal(createDailyAttempts(storage).status(DAY),'ranked-used');
 const line=h.before.find(n=>n.className==='result-daily');assert.match(line.textContent,/time submitted/);
 const board=h.before.find(n=>n.textContent==='Leaderboard');assert.ok(board);board.onclick();assert.deepEqual(h.callbacks,['daily-board']);
 h.get('#back-menu').onclick();assert.equal(h.context.location.href,'/game/','Main menu reloads into the real campaign state');
 assert.equal(h.context.sectorDeparture,undefined);assert.match(h.get('#result-context').textContent,new RegExp('Daily Breach · Twist: '+twist.name));
 const second=debrief({win:true,config:{...dailyConfig},storage});assert.deepEqual(second.sent,[]);assert.match(second.before.find(n=>n.className==='result-daily').textContent,/Practice run · 2:03 · not ranked/);
});
test('an offline ranked extraction waits in storage for the next menu open',async()=>{
 const storage=mem();const cloud={getState:()=>({signedIn:false}),submitDailyResult:async()=>{const e=new Error('offline');e.code='SIGNED_OUT';throw e;}};
 const h=debrief({win:true,config:{...dailyConfig},storage,cloud});await new Promise(r=>setImmediate(r));
 assert.match(h.before.find(n=>n.className==='result-daily').textContent,/sent when you reconnect/);assert.equal(run.createDailySubmissions(storage).pending().length,1);
});
test('dying after combat uses the attempt without submitting; dying before it does not',()=>{
 const storage=mem();createDailyAttempts(storage).markCombat(DAY);const h=debrief({win:false,config:{...dailyConfig},storage});assert.deepEqual(h.sent,[]);assert.equal(createDailyAttempts(storage).status(DAY),'ranked-used');assert.match(h.before.find(n=>n.className==='result-daily').textContent,/Ranked attempt used/);
 const fresh=mem();debrief({win:false,config:{...dailyConfig},storage:fresh});assert.equal(createDailyAttempts(fresh).status(DAY),'fresh');
});
test('the unlock line shows once, on the debrief of the first Operation 1 win',()=>{
 const storage=mem(),config={mission:'campaign',difficulty:'normal',operation:'breach',remix:false,daily:null};
 const first=debrief({win:true,config:{...config},storage,record:recordResult});const line=first.before.find(n=>n.className==='result-daily-unlock');assert.equal(line?.textContent,'Daily Breach unlocked: one operation, one twist, same for every operator.');
 const again=debrief({win:true,config:{...config},storage,record:recordResult});assert.ok(!again.before.some(n=>n.className==='result-daily-unlock'));
 const lost=debrief({win:false,config:{...config},storage:mem(),record:recordResult});assert.ok(!lost.before.some(n=>n.className==='result-daily-unlock'));
});
test('the unlock line is keyed on a persisted flag, so it never fires twice',()=>{
 const storage=mem();assert.equal(run.takeUnlockLine(storage,false,false),null);assert.equal(storage.getItem(run.DAILY_UNLOCK_SEEN_KEY),null,'nothing is marked before the unlock');
 assert.equal(run.takeUnlockLine(storage,false,true),run.DAILY_UNLOCK_LINE);assert.equal(storage.getItem(run.DAILY_UNLOCK_SEEN_KEY),'1');
 assert.equal(run.takeUnlockLine(storage,false,true),null,'a second unlocking win (records wiped, restore) stays quiet');
 const already=mem();assert.equal(run.takeUnlockLine(already,true,true),null);assert.equal(already.getItem(run.DAILY_UNLOCK_SEEN_KEY),'1','an earlier unlock marks the flag');
 assert.equal(run.takeUnlockLine(null,false,true),run.DAILY_UNLOCK_LINE,'no storage still shows the line');
});
test('after a reinstall and cloud restore (campaign progress, no records) an Operation 1 win shows no unlock line',()=>{
 const storage=mem(),config={mission:'campaign',difficulty:'normal',operation:'breach',remix:false,daily:null};
 storage.setItem('nulldelve.campaign.v1',JSON.stringify({version:1,completed:['breach','command']}));
 const h=debrief({win:true,config:{...config},storage,record:recordResult});assert.ok(!h.before.some(n=>n.className==='result-daily-unlock'));
 assert.match(fs.readFileSync('src/main.js','utf8'),/const dailyWasUnlocked=[^;]*;[^\n]*campaignProgress\.complete\(runConfig\.operation\)/,'the before-state is read before the win is recorded');
});

test('resuming a daily checkpoint after combat on a fresh page is practice and submits nothing',async()=>{
 const storage=mem();createDailyAttempts(storage).markCombat(DAY);
 const h=debrief({win:true,config:{...dailyConfig},storage,setup:'resumeDailyRun()'});await new Promise(r=>setImmediate(r));
 assert.deepEqual(h.sent,[],'no submission');assert.equal(createDailyAttempts(storage).status(DAY),'ranked-used','the ranked attempt is spent');
 assert.match(h.before.find(n=>n.className==='result-daily').textContent,/Practice run · 2:03 · not ranked/);assert.ok(h.toasts.some(t=>/PRACTICE RUN/.test(t)));
 assert.equal(run.createDailySubmissions(storage).pending().length,0,'nothing is queued either');
 const fresh=mem();const before=debrief({win:true,config:{...dailyConfig},storage:fresh,setup:'resumeDailyRun()'});await new Promise(r=>setImmediate(r));assert.equal(before.sent.length,1,'a checkpoint from before first combat stays ranked');
 assert.deepEqual(run.resumeDailyAttempt(createDailyAttempts(mem()),DAY),{ranked:true});
 const src=fs.readFileSync('src/main.js','utf8');assert.match(src,/if\(restoreSnapshot\(pending\)\)\{startOperation\(false\);if\(runConfig\.daily&&typeof resumeDailyRun==='function'\)resumeDailyRun\(\);\}/,'every page-load restore of a daily snapshot goes through resumeDailyRun');
});
test('manual saves are unavailable in a daily run and never hold daily snapshots',()=>{
 const storage=mem(),slots=createSaveSlots(storage),daily={config:{...dailyConfig}};
 assert.throws(()=>slots.save(1,daily,{name:'x'}),/Manual saves are off during Daily Breach/);assert.equal(storage.getItem('nulldelve.saves.v2'),null,'nothing written to the campaign slots');
 storage.setItem('nulldelve.saves.v2',JSON.stringify({version:2,slots:[{metadata:{slot:1,name:'old daily',time:'2026-12-15T10:00:00Z',mission:'campaign',difficulty:'normal'},snapshot:daily},null,null]}));
 assert.equal(slots.load(1),null,'a legacy daily manual save cannot be loaded (and so never reaches the pendingLoad daily path)');
 const src=fs.readFileSync('src/main.js','utf8');assert.match(src,/onSave:slot=>\{if\(runConfig\.daily\)throw new Error\(DAILY_SAVE_OFF\);/);assert.match(src,/function queueLoad\(slot\)\{const snapshot=saveSlots\.load\(slot\);if\(snapshot\?\.config\?\.daily!=null\)throw/);
 assert.equal(run.isDailySnapshot(daily),true);assert.equal(run.isDailySnapshot({config:{daily:null}}),false);
});
test('a daily operator starts with two medkits and two frag grenades',()=>{
 const {createEconomy}=require('../src/economy.js'),economy=run.issueDailyKit(createEconomy());
 assert.equal(economy.state.items.medkit,2);assert.equal(economy.state.items.grenade,2);assert.equal(economy.state.items.fireGrenade,0);assert.equal(economy.state.grenadeType,'frag');
 assert.equal(economy.consume('medkit'),true);assert.equal(economy.state.items.medkit,1);
 assert.match(fs.readFileSync('src/main.js','utf8'),/createEconomy\(DAILY_DAY\?undefined:[^;]+;[^\n]*if\(DAILY_DAY\)issueDailyKit\(economy\);/);
});
test('scarce ammo also shrinks staged mission supplies',()=>{
 const {grantHospitalAmmo,grantSignalAmmo,stageEncounterSupplies,ENCOUNTER_SUPPLIES}=require('../src/mission-supplies.js');
 const make=()=>({rifle:{baseDamage:1,damage:1,pellets:5,reserve:0,ammo:1},pistol:{reserve:0,ammo:2}});
 assert.deepEqual(grantHospitalAmmo(make()),{rifle:13,pistol:18});assert.deepEqual(grantHospitalAmmo(make(),64,{scale:.5}),{rifle:6,pistol:9});assert.deepEqual(grantSignalAmmo(make(),{scale:.5}),{rifle:6,pistol:9});
 const cache=ENCOUNTER_SUPPLIES[0],stage=ammoScale=>{const loot={drops:[]};const args={operation:cache.operation,progression:{zones:[{id:cache.after,status:'cleared'},{id:cache.before,status:'dormant'}],operationTasks:{}},player:{x:cache.x,z:cache.z,hp:100,maxHp:100},weapons:{rifle:{baseDamage:1,pellets:1,reserve:0}},ammoScale};return stageEncounterSupplies(loot,args)[0].rifle;};
 assert.equal(stage(1),12);assert.equal(stage(.5),6);
 const src=fs.readFileSync('src/main.js','utf8');assert.match(src,/grantHospitalAmmo\(weapons,64,\{scale:typeof rules!=='undefined'\?rules\?\.pickupScale\?\?1:1\}\)/);assert.match(src,/grantSignalAmmo\(weapons,supplyOptions\)/);assert.match(src,/ammoScale:typeof rules!=='undefined'\?rules\?\.pickupScale\?\?1:1/);
});
test('board rows without call signs show no @null and are not mistaken for the player',()=>{
 const board={top:[{rank:1,username:null,display_name:'Ghost',avatar:'raven',elapsed_ms:200000},{rank:2,username:'bravo_2',display_name:'Bravo',avatar:'raven',elapsed_ms:250000}],me:{rank:9,elapsed_ms:400000,username:null}};
 const target=host();renderDailyBoard(target,{board,offline:false,anonymous:false,onLink(){}});
 assert.ok(!text(target).includes('@null'));const rows=nodes(target,'li');assert.equal(rows.length,3,'own row added: a null call sign does not match another null');
 assert.ok(!rows[0].className.includes('mine'));assert.ok(rows[2].className.includes('mine'));assert.ok(!nodes(rows[2],'small').length,'own row without a call sign has no @line');
 const inside=host();renderDailyBoard(inside,{board:{top:board.top,me:{rank:1,elapsed_ms:200000,username:null}},offline:false,anonymous:false,onLink(){}});const own=nodes(inside,'li');assert.equal(own.length,2);assert.ok(own[0].className.includes('mine'),'matched by rank and time');
 const {isOwnRow}=require('../src/daily-board-ui.js');assert.equal(isOwnRow({rank:3,username:'a',elapsed_ms:1},{rank:3,username:'b',elapsed_ms:1}),false);assert.equal(isOwnRow({rank:3,username:'a',elapsed_ms:1},{rank:4,username:'a',elapsed_ms:2}),true);
});
test('a queued result is only ever sent by the account that earned it',async()=>{
 const storage=mem(),entry={day:DAY,operation:challenge.operation,twist:challenge.twist,elapsedMs:200000,kills:40},sent=[];let user='user-1',online=false;
 const cloud={getState:()=>({signedIn:!!user,userId:user}),submitDailyResult:async value=>{if(!online){const e=new Error('offline');e.code='NETWORK';throw e;}sent.push({user,value});return {ok:true};}};
 const subs=run.createDailySubmissions(storage,{now:()=>Date.parse('2026-12-15T20:00:00Z')});
 await subs.submit(cloud,entry);assert.equal(subs.pending()[0].userId,'user-1');
 online=true;user=null;assert.deepEqual(await subs.flush(cloud),{sent:0,pending:1},'signed out: kept, not sent');
 user='user-2';assert.deepEqual(await subs.flush(cloud),{sent:0,pending:0},'another account: dropped');assert.deepEqual(sent,[]);
 user='user-1';online=false;await subs.submit(cloud,entry);online=true;assert.deepEqual(await subs.flush(cloud),{sent:1,pending:0});
 assert.deepEqual(sent,[{user:'user-1',value:entry}],'the server payload carries no user id');
 const anonymous=mem(),guest=run.createDailySubmissions(anonymous,{now:()=>Date.parse('2026-12-15T20:00:00Z')});user=null;online=false;await guest.submit(cloud,entry);user='user-3';online=true;assert.deepEqual(await guest.flush(cloud),{sent:0,pending:0},'a result earned signed out is never claimed by whoever signs in');
});
test('the blackout check reads a cached twist instead of recomputing the challenge every frame',()=>{
 const vm=require('node:vm'),src=fs.readFileSync('src/main.js','utf8');let calls=0;
 const start=src.indexOf('function runDailyTwist('),context={runConfig:{daily:DAY},dailyTwist:day=>{calls++;return run.dailyTwist(day);}};vm.createContext(context);vm.runInContext(src.slice(start,src.indexOf('\n',start)),context);
 for(let i=0;i<120;i++)assert.equal(vm.runInContext('runDailyTwist()',context),challenge.twist);assert.equal(calls,1);
 context.runConfig.daily=null;assert.equal(vm.runInContext('runDailyTwist()',context),null);assert.equal(calls,1);
 assert.match(src,/moodLighting\.setBlackout\(runDailyTwist\(\)==='blackout'/);assert.ok(!/setBlackout\(dailyTwist\(/.test(src));
});

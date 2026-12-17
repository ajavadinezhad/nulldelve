const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {createCloudAccount}=require('../src/cloud-account.js');
const {operatorAccessReady}=require('../src/player-identity.js');
const {startAsGuest,retryGuestSignIn,isOfflineGuest,GUEST_OFFLINE_KEY,saveSummary,createTurnstileCaptcha,clearOfflineGuest}=require('../src/guest-start.js');
const {chooseStage,keepPhoneProgress,useGoogleProgress}=require('../src/guest-link.js');
const CONFIG={url:'https://testprojectabcd.supabase.co',publishableKey:'sb_publishable_abcdefghijk12345'},UID='11111111-1111-4111-8111-111111111111';
const response=(data,status=200)=>({ok:status>=200&&status<300,status,headers:{get:()=>null},text:async()=>data===null?'':JSON.stringify(data)});
const memory=()=>{const values=new Map();return {values,getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};};
const anonTokens=()=>({access_token:'guest-access',refresh_token:'guest-refresh',expires_in:3600,token_type:'bearer',user:{id:UID,email:'',is_anonymous:true,app_metadata:{provider:'anonymous',providers:['anonymous']}}});
/** A real cloud client over a scripted fetch: `offline` makes every fetch throw. */
async function cloud({offline=false,taken=0,storage=memory()}={}){
 const calls=[],state={offline,taken};
 const client=createCloudAccount({storage,fetcher:async(url,request)=>{calls.push({url,body:request.body?JSON.parse(request.body):undefined});if(state.offline)throw new TypeError('Failed to fetch');if(url.endsWith('/auth/v1/signup'))return response(anonTokens());if(url.includes('/rest/v1/player_profiles'))return response([]);if(url.endsWith('/rpc/save_player_profile')){const body=JSON.parse(request.body);if(state.taken-->0)return response({error:'USERNAME_TAKEN'});return response({username:body.p_username,display_name:body.p_display_name,avatar:body.p_avatar});}return response({});}});
 await client.init(CONFIG);return {client,calls,state,storage};
}
const sequence=values=>{let i=0;return ()=>values[i++%values.length];};

test('Play now signs in anonymously and saves an operator_NNNNNN profile without asking anything',async()=>{
 const {client,calls,storage}=await cloud();
 const result=await startAsGuest({cloud:client,storage,random:sequence([.123456,.4])});
 assert.equal(result.ok,true);assert.equal(result.offline,false);
 assert.deepEqual(calls.map(c=>c.url.replace(CONFIG.url,'')),['/auth/v1/signup','/rest/v1/rpc/save_player_profile']);
 assert.deepEqual(calls[1].body,{p_username:'operator_123456',p_display_name:'OPERATOR-123456',p_avatar:'raven'});
 const state=client.getState();assert.equal(state.anonymous,true);assert.equal(state.profile.username,'operator_123456');assert.ok(operatorAccessReady(state));
 assert.equal(storage.getItem(GUEST_OFFLINE_KEY),null);
});

test('a taken call sign is retried with new digits up to three times',async()=>{
 const {client,calls,storage}=await cloud({taken:2});
 const result=await startAsGuest({cloud:client,storage,random:sequence([.111111,0,.222222,0,.333333,0])});
 assert.equal(result.ok,true);const names=calls.filter(c=>c.url.endsWith('save_player_profile')).map(c=>c.body.p_username);
 assert.deepEqual(names,['operator_111111','operator_222222','operator_333333']);assert.equal(client.getState().profile.username,'operator_333333');
 const exhausted=await cloud({taken:10});const last=await startAsGuest({cloud:exhausted.client,storage:exhausted.storage,random:Math.random});
 assert.equal(exhausted.calls.filter(c=>c.url.endsWith('save_player_profile')).length,4,'one attempt plus three retries');
 assert.equal(last.ok,true);assert.equal(last.offline,true,'play is never blocked: a guest with no call sign plays offline and retries later');
});

test('a fetch that throws makes an offline guest, sets the flag, and never rejects',async()=>{
 const {client,storage}=await cloud({offline:true});
 const result=await startAsGuest({cloud:client,storage});
 assert.deepEqual({ok:result.ok,offline:result.offline},{ok:true,offline:true});
 assert.equal(storage.getItem(GUEST_OFFLINE_KEY),'1');assert.equal(isOfflineGuest(storage),true);
 assert.equal(client.getState().signedIn,false);
 assert.equal(operatorAccessReady({...client.getState(),offlineGuest:isOfflineGuest(storage)}),true,'offline guests may play');
 const unconfigured=createCloudAccount({storage:memory(),fetcher:async()=>{throw Error('no');}});const store=memory();
 assert.equal((await startAsGuest({cloud:unconfigured,storage:store})).offline,true,'no backend config at first launch is offline too');assert.equal(store.getItem(GUEST_OFFLINE_KEY),'1');
 const brokenCaptcha=await cloud();assert.equal((await startAsGuest({cloud:brokenCaptcha.client,storage:brokenCaptcha.storage,captcha:async()=>{throw Error('script blocked');}})).offline,true);
 assert.equal(brokenCaptcha.calls.length,0,'no signup without a captcha token when captcha is required');
});

test('the retry on the next launch signs in quietly and clears the flag; without the flag it does nothing',async()=>{
 const storage=memory();const first=await cloud({offline:true,storage});await startAsGuest({cloud:first.client,storage});assert.equal(isOfflineGuest(storage),true);
 const still=await retryGuestSignIn({cloud:first.client,storage});assert.equal(still.offline,true);assert.equal(isOfflineGuest(storage),true,'still offline keeps the flag');
 first.state.offline=false;const result=await retryGuestSignIn({cloud:first.client,storage,random:sequence([.424242,0])});
 assert.equal(result.ok,true);assert.equal(result.offline,false);assert.equal(isOfflineGuest(storage),false);assert.equal(first.client.getState().profile.username,'operator_424242');
 const fresh=await cloud();const skipped=await retryGuestSignIn({cloud:fresh.client,storage:fresh.storage});assert.equal(skipped.skipped,true);assert.equal(fresh.calls.length,0);
});

test('a guest who signed in but lost the network before the profile save keeps the same user on retry',async()=>{
 const storage=memory(),c=await cloud({storage});await c.client.signInAnonymously();c.state.offline=true;
 const offline=await startAsGuest({cloud:c.client,storage});assert.equal(offline.offline,true);assert.equal(isOfflineGuest(storage),true);assert.equal(c.client.getState().signedIn,true);
 c.state.offline=false;c.calls.length=0;const result=await retryGuestSignIn({cloud:c.client,storage,random:sequence([.5555,0])});
 assert.equal(result.ok,true);assert.deepEqual(c.calls.map(x=>x.url.replace(CONFIG.url,'').split('?')[0]),['/rest/v1/player_profiles','/rest/v1/rpc/save_player_profile'],'no second signup');assert.equal(isOfflineGuest(storage),false);
});

test('the captcha token is requested only when a captcha is configured and passed to anonymous sign-in',async()=>{
 const {client,calls,storage}=await cloud();await startAsGuest({cloud:client,storage,captcha:async()=>'turnstile-token',random:sequence([.1,0])});
 assert.deepEqual(calls[0].body,{gotrue_meta_security:{captcha_token:'turnstile-token'}});
 const loads=[],win={turnstile:null},fake={render:(node,options)=>{assert.equal(options.sitekey,'0x4AAA-site');queueMicrotask(()=>options.callback('tok-1'));return 'w1';},remove(){}};
 const doc={head:{append:node=>{loads.push(node.src);queueMicrotask(()=>{win.turnstile=fake;node.onload();});}},body:{append(){}},createElement:tag=>({tag,style:{}})};const captcha=createTurnstileCaptcha('0x4AAA-site',{document:doc,window:win});assert.equal(loads.length,0,'Turnstile is not loaded until a guest starts');
 const pending=captcha();await new Promise(r=>setImmediate(r));assert.equal(loads.length,1);assert.match(loads[0],/^https:\/\/challenges\.cloudflare\.com\/turnstile\/v0\/api\.js\?render=explicit$/);
 assert.equal(await pending,'tok-1');assert.equal(createTurnstileCaptcha('',{document:doc,window:win}),null);
 const main=fs.readFileSync('src/main.js','utf8');assert.doesNotMatch(main,/challenges\.cloudflare\.com/,'no eager Turnstile script');
});

test('save summaries show operations cleared, cash and last played for each side of a link conflict',()=>{
 const payload={format:'nulldelve-backup',version:1,createdAt:'2026-12-10T10:00:00.000Z',campaign:{completed:['breach','command']},profile:{economy:{credits:340}},checkpoint:{metadata:{time:'2026-12-12T09:00:00.000Z'}}};
 assert.deepEqual(saveSummary(payload,'2026-12-01T00:00:00Z'),{cleared:2,cash:340,lastPlayed:'2026-12-12T09:00:00.000Z'});
 assert.deepEqual(saveSummary({campaign:{completed:'x'},profile:{}},'2026-12-01T00:00:00Z'),{cleared:0,cash:0,lastPlayed:'2026-12-01T00:00:00Z'});
 assert.deepEqual(saveSummary(null),{cleared:0,cash:0,lastPlayed:null});
});

const {renderAccount}=require('../src/account-ui.js');
class Node{constructor(tag){this.tagName=tag;this.children=[];this.attributes={};this.textContent='';this.value='';this.style={};}append(...x){this.children.push(...x);}setAttribute(k,v){this.attributes[k]=v;}}
const nodes=(root,tag)=>[...(root.tagName===tag?[root]:[]),...root.children.flatMap(x=>nodes(x,tag))];
const text=n=>n.textContent+n.children.map(text).join(' ');
function ui(state,draft={}){global.document={createElement:tag=>new Node(tag)};const host=new Node('main'),actions=[];renderAccount(host,{state:{requireGoogle:true,...state},draft,onAction:(...args)=>actions.push(args)});const buttons=nodes(host,'button');return {host,actions,buttons,text:text(host),button:label=>buttons.find(b=>b.textContent===label)};}
const guestProfile={username:'operator_1234',displayName:'OPERATOR-1234',avatar:'raven'};

test('the welcome view leads with Play now and keeps Continue with Google as the secondary choice, with no form',()=>{
 const h=ui({configured:true,signedIn:false});assert.deepEqual(h.buttons.map(b=>b.textContent),['Play now','Continue with Google']);
 assert.match(h.buttons[0].className,/primary/);assert.doesNotMatch(h.buttons[1].className,/primary/);assert.equal(nodes(h.host,'input').length,0);
 h.button('Play now').onclick();h.button('Continue with Google').onclick();assert.deepEqual(h.actions.map(a=>a[0]),['guest','google']);
 const offline=ui({configured:false});assert.ok(offline.button('Play now'),'Play now works even when the account service is unreachable');offline.button('Play now').onclick();assert.equal(offline.actions[0][0],'guest');
 const email=ui({configured:true,signedIn:true,googleVerified:false,anonymous:false,profileLoaded:true,profile:guestProfile});assert.ok(email.button('Play now'),'an email-only session is treated as signed out');assert.ok(!email.text.includes('Guest operator'));
});

test('guests see Guest operator with Link Google, and Sign out asks first in the menu',()=>{
 const state={configured:true,signedIn:true,anonymous:true,googleVerified:false,profileLoaded:true,profile:guestProfile};
 const h=ui(state);assert.ok(h.text.includes('Guest operator'));assert.ok(h.text.includes('Progress saved to this device and the cloud while you stay signed in.'));assert.ok(!h.text.includes('Google account'));
 h.button('Link Google').onclick();h.button('Sign out').onclick();assert.deepEqual(h.actions.map(a=>a[0]),['link-google','confirm-signout']);
 const confirm=ui(state,{signOutConfirm:true});assert.ok(confirm.text.includes('Signing out of a guest account loses its cloud progress. Link Google first to keep it.'));
 confirm.button('Sign out').onclick();confirm.button('Cancel').onclick();assert.deepEqual(confirm.actions.map(a=>a[0]),['signout','cancel-signout']);
 const google=ui({...state,anonymous:false,googleVerified:true,email:'aj@example.com'});assert.ok(!google.button('Link Google'));google.button('Sign out').onclick();assert.equal(google.actions[0][0],'signout');
 const setup=ui({...state,profile:null});setup.button('Sign out').onclick();assert.equal(setup.actions[0][0],'confirm-signout','the guest profile form also confirms sign-out');
});

test('a link conflict first offers a sign-in to compare, then both saves side by side with two choices and no merge',()=>{
 const first=ui({configured:true,signedIn:true,anonymous:true,profileLoaded:true,profile:guestProfile,linkConflict:{stage:'signin'}});
 assert.deepEqual(first.buttons.map(b=>b.textContent),['Sign in to compare','Stay a guest']);first.buttons[0].onclick();first.buttons[1].onclick();assert.deepEqual(first.actions.map(a=>a[0]),['conflict-signin','conflict-cancel']);
 const choose=ui({configured:true,signedIn:true,googleVerified:true,profileLoaded:true,profile:guestProfile,linkConflict:{stage:'choose',phone:{cleared:3,cash:120,lastPlayed:'2026-12-12T09:00:00Z'},google:{cleared:5,cash:900,lastPlayed:null}}});
 assert.deepEqual(choose.buttons.map(b=>b.textContent),["Keep this phone's progress","Use the Google account's progress"]);
 for(const value of ['This phone','Google account','Operations cleared','3','5','Cash','120','900','Last played'])assert.ok(choose.text.includes(value),value);
 assert.match(choose.text,/never merged/i);choose.buttons[0].onclick();choose.buttons[1].onclick();assert.deepEqual(choose.actions.map(a=>a[0]),['conflict-keep-phone','conflict-use-google']);
});

const main=fs.readFileSync('src/main.js','utf8'),initSource=main.slice(main.indexOf('async function initializeAccount(){'),main.indexOf('void initializeAccount().then'));
/** Runs main.js initializeAccount in a sandbox with a scripted account. */
async function launch({signedIn=false,anonymous=false,google=false,profile=null,offlineFlag=false,linkError=null,consume=null,network=true,configured=true,marker=null,remote=null}={}){
 const shown=[],calls=[],values=new Map(offlineFlag?[['nulldelve.guest.offline.v1','1']]:[]);if(marker)values.set('nulldelve.linkConflict.v1',JSON.stringify(marker));
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)};
 const state={configured,signedIn,anonymous,profile:null,profileLoaded:false,googleVerified:false};
 const context={googleSignInRedirect:()=>'https://example.test/',active:false,paused:false,linkConflict:null,browserStorage:()=>storage,
  loadAccountConfig:async()=>{calls.push('config');if(!network)throw new TypeError('Failed to fetch');},
  retryGuestSignIn:async()=>{if(values.get('nulldelve.guest.offline.v1')!=='1')return {skipped:true};calls.push('retry');if(!network)return {offline:true};state.signedIn=true;state.anonymous=true;state.profileLoaded=true;state.profile={username:'operator_1111',displayName:'OPERATOR-1111',avatar:'raven'};values.delete('nulldelve.guest.offline.v1');return {ok:true};},
  guestCaptcha:()=>null,GUEST_OFFLINE_KEY:'nulldelve.guest.offline.v1',isOfflineGuest:s=>s.getItem('nulldelve.guest.offline.v1')==='1',chooseStage,cloudBackup:async()=>({campaign:{completed:['breach']}}),saveSlots:{checkpointInfo:()=>null},
  cloudAccount:{init:async()=>{},getState:()=>state,
   consumeSignInLink:async()=>{if(linkError){const e=new Error('conflict');e.code=linkError;throw e;}if(consume)consume(state);},
   verifyGoogleSession:async()=>{calls.push('verify');if(!network){const e=new Error('offline');e.code='NETWORK';throw e;}state.googleVerified=google;return google;},
   fetchProfile:async()=>{calls.push('profile');state.profileLoaded=true;state.profile=profile;return profile;},
   fetchSave:async()=>{calls.push('fetchSave');return remote;}},
  updatePlayerIdentity:()=>{},launchRequestedOperation:()=>calls.push('launch'),cloudSync:{connect:async()=>calls.push('sync')},menu:{show:view=>shown.push(view),isOpen:()=>true,refresh:()=>{}},pauseRun:()=>{}};
 context.accountAccessReady=()=>!context.linkConflict&&operatorAccessReady({...state,offlineGuest:context.isOfflineGuest(storage)});
 vm.createContext(context);const result=await vm.runInContext(initSource+';initializeAccount()',context);return {shown,calls,result,values,state,context};
}
const ready={username:'operator_1234',displayName:'OPERATOR-1234',avatar:'raven'};

test('an anonymous guest with a profile enters play; email-only sessions still do not',async()=>{
 const guest=await launch({signedIn:true,anonymous:true,profile:ready});assert.deepEqual(guest.shown,['main']);assert.deepEqual(guest.calls,['verify','profile','sync','launch']);
 const email=await launch({signedIn:true,anonymous:false,google:false,profile:ready});assert.deepEqual(email.shown,['welcome']);assert.ok(!email.calls.includes('profile'));
});

test('offline at launch: an offline guest still plays, the retry runs and never blocks, and a later online launch clears the flag',async()=>{
 const offline=await launch({configured:false,network:false,offlineFlag:true});assert.deepEqual(offline.shown,['main']);assert.ok(offline.calls.includes('launch'));assert.equal(offline.result.ok,true,'no connection error for an offline guest');
 const stillOffline=await launch({network:false,offlineFlag:true});assert.deepEqual(stillOffline.shown,['main']);assert.equal(stillOffline.values.get('nulldelve.guest.offline.v1'),'1');
 const online=await launch({offlineFlag:true});assert.deepEqual(online.calls.slice(0,1),['retry']);assert.deepEqual(online.shown,['main']);assert.equal(online.values.has('nulldelve.guest.offline.v1'),false);
 const fresh=await launch({configured:false,network:false});assert.deepEqual(fresh.shown,['welcome'],'first launch offline still shows Play now');
 const lostNetwork=await launch({signedIn:true,anonymous:true,network:false});assert.deepEqual(lostNetwork.shown,['main'],'a cloud guest without network keeps playing');assert.equal(lostNetwork.values.get('nulldelve.guest.offline.v1'),'1');
});

test('a link conflict keeps the guest session and opens the conflict popup instead of syncing',async()=>{
 const h=await launch({signedIn:true,anonymous:true,profile:ready,linkError:'LINK_CONFLICT'});
 assert.equal(JSON.stringify(h.context.linkConflict),'{"stage":"signin"}');assert.ok(!h.calls.includes('sync'),'nothing is uploaded or adopted before a choice');assert.ok(!h.calls.includes('launch'));assert.equal(h.state.signedIn,true);
 const other=await launch({signedIn:true,anonymous:true,profile:ready,linkError:'INVALID_LINK'});assert.equal(other.context.linkConflict,null);
});

test('after signing into the Google account to compare, both summaries are shown and nothing syncs until a choice',async()=>{
 const marker={createdAt:Date.now()};
 const h=await launch({signedIn:true,google:true,profile:ready,marker,remote:{revision:7,updated_at:'2026-12-10T00:00:00Z',payload:{campaign:{completed:['breach','command','research']}}}});
 assert.equal(h.context.linkConflict.stage,'choose');assert.equal(h.context.linkConflict.google.cleared,3);assert.equal(h.context.linkConflict.phone.cleared,1);assert.equal(h.context.linkConflict.google.lastPlayed,'2026-12-10T00:00:00Z');assert.equal(h.context.linkConflict.googleRevision,7,'the shown Google revision is kept for the write');
 assert.ok(!h.calls.includes('sync'));assert.ok(!h.calls.includes('launch'));assert.ok(h.values.has('nulldelve.linkConflict.v1'),'the choice survives a reload');
 const empty=await launch({signedIn:true,google:true,profile:ready,marker});assert.equal(empty.context.linkConflict,null,'an empty Google save needs no choice');assert.ok(empty.calls.includes('sync'));assert.ok(!empty.values.has('nulldelve.linkConflict.v1'));
 const cancelled=await launch({signedIn:true,anonymous:true,profile:ready,marker});assert.equal(cancelled.context.linkConflict,null);assert.ok(!cancelled.values.has('nulldelve.linkConflict.v1'));assert.ok(cancelled.calls.includes('sync'));
});

test('a completed link returns to play on the same account without a keep-which-save choice',async()=>{
 const h=await launch({signedIn:true,anonymous:true,google:true,profile:ready,consume:state=>{state.anonymous=false;state.profileLoaded=false;}});
 assert.deepEqual(h.shown,['main']);assert.deepEqual(h.calls,['verify','profile','sync','launch']);assert.equal(h.context.linkConflict,null);
});

test('main wires the guest actions, the debrief link prompt and the guest gate',()=>{
 assert.match(main,/import \{[^}]*startAsGuest[^}]*\} from '\.\/guest-start\.js\?v=/);
 assert.match(main,/offlineGuest:/);assert.match(main,/if\(action==='guest'\)/);assert.match(main,/if\(action==='link-google'\)/);assert.match(main,/beginGoogleLink\(/);
 for(const id of ['conflict-signin','conflict-cancel','conflict-keep-phone','conflict-use-google'])assert.match(main,new RegExp(`action==='${id}'`));
 assert.match(main,/'Link Google so your progress survives a lost phone\.'/);assert.match(main,/nulldelve\.linkPrompt\.v1/);
});

test('the debrief asks a guest to link Google once, after an Operation 1 win only',()=>{
 const source=main.slice(main.indexOf("const LINK_PROMPT_KEY="),main.indexOf('function end(win){'));
 function run({win=true,operation='breach',anonymous=true,signedIn=true,seen=false,daily=false}={}){
  const values=new Map(seen?[['nulldelve.linkPrompt.v1','1']]:[]),inserted=[],actions=[];const make=tag=>({tag,children:[],attrs:{},className:'',textContent:'',append(...n){this.children.push(...n);},setAttribute(k,v){this.attrs[k]=v;},remove(){this.removed=true;}});
  const context={runConfig:{mission:'campaign',operation,difficulty:'normal',...(daily?{daily:{day:'2026-12-15'}}:{})},CAMPAIGN_OPERATIONS:[{id:'breach'},{id:'command'}],cloudAccount:{getState:()=>({signedIn,anonymous})},browserStorage:()=>({getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v)}),document:{createElement:make},$:()=>({before:node=>inserted.push(node)}),accountAction:async id=>{actions.push(id);return {ok:true};}};
  vm.createContext(context);vm.runInContext(source+';showLinkPrompt('+win+')',context);return {inserted,values,actions};
 }
 const shown=run();assert.equal(shown.inserted.length,1);const all=n=>[n,...n.children.flatMap(all)],nodes=all(shown.inserted[0]);
 assert.ok(nodes.some(n=>n.textContent==='Link Google so your progress survives a lost phone.'));const link=nodes.find(n=>n.textContent==='Link'),later=nodes.find(n=>n.textContent==='Later');
 link.onclick();assert.deepEqual(shown.actions,['link-google']);later.onclick();assert.equal(shown.inserted[0].removed,true);assert.equal(shown.values.get('nulldelve.linkPrompt.v1'),'1');
 for(const options of [{seen:true},{win:false},{operation:'command'},{anonymous:false},{signedIn:false},{daily:true}])assert.equal(run(options).inserted.length,0,JSON.stringify(options));
 assert.match(main.slice(main.indexOf('function end(win){'),main.indexOf('\nfunction trace(')),/typeof showLinkPrompt!=='undefined'/);
});

test('an offline guest account view offers a reconnect, not a second Play now',()=>{
 const h=ui({configured:false,offlineGuest:true});assert.deepEqual(h.buttons.map(b=>b.textContent),['Retry connection']);assert.ok(h.text.includes('Guest operator'));
 const signedOut=ui({configured:true,signedIn:false,offlineGuest:true});assert.deepEqual(signedOut.buttons.map(b=>b.textContent),['Continue with Google']);
 assert.match(main,/if\(action==='reconnect'\)\{if\(accountAccessReady\(\)&&cloudAccount\.getState\(\)\.signedIn\)/);
});

/** A fake cloud whose Google save can change between the choice and the write. */
function fakeCloud({revision=7,payload={campaign:{completed:['breach','command','research']}}}={}){
 const calls=[];let row={revision,updated_at:'2026-12-10T00:00:00Z',payload};
 return {calls,set row(value){row=value;},
  cloud:{fetchSave:async()=>{calls.push('fetchSave');return row;},writeSave:async(backup,{expectedRevision})=>{calls.push(['writeSave',expectedRevision,backup]);if(!row&&expectedRevision===0||row&&expectedRevision===row.revision){row={revision:(row?.revision??0)+1,updated_at:'2026-12-15T00:00:00Z',payload:backup};return {ok:true,...row};}return {ok:false,conflict:true};}},
  sync:{bind:written=>calls.push(['bind',written.revision]),useCloud:async()=>{calls.push('useCloud');}}};
}
const phoneBackup=async()=>({campaign:{completed:['breach']}});

test('keep-phone writes over exactly the Google save that was shown, then binds it and clears the marker',async()=>{
 const f=fakeCloud(),conflict=chooseStage({row:await f.cloud.fetchSave(),phone:await phoneBackup(),phoneTime:'2026-12-14T00:00:00Z'});f.calls.length=0;let cleared=0;
 assert.equal(conflict.googleRevision,7);assert.equal(conflict.google.cleared,3);assert.equal(conflict.phone.cleared,1);
 const result=await keepPhoneProgress({cloud:f.cloud,sync:f.sync,conflict,backup:phoneBackup,clearMarker:()=>cleared++});
 assert.equal(result.ok,true);assert.equal(result.conflict,null);assert.equal(cleared,1);
 assert.deepEqual(f.calls,[['writeSave',7,{campaign:{completed:['breach']}}],['bind',8]],'no re-fetch before the write: the shown revision is the one written over');
});

test('keep-phone never overwrites a Google save that changed after it was shown: it refreshes the choice and asks again',async()=>{
 const f=fakeCloud(),conflict=chooseStage({row:await f.cloud.fetchSave(),phone:await phoneBackup()});let cleared=0;
 f.row={revision:9,updated_at:'2026-12-15T09:00:00Z',payload:{campaign:{completed:['breach','command','research','vault']},profile:{economy:{credits:900}}}};f.calls.length=0;
 const result=await keepPhoneProgress({cloud:f.cloud,sync:f.sync,conflict,backup:phoneBackup,clearMarker:()=>cleared++});
 assert.equal(result.ok,false);assert.match(result.message,/just changed/);assert.equal(cleared,0,'the choice survives');
 assert.equal(f.calls.filter(c=>c[0]==='writeSave').length,1,'one rejected compare-and-swap, no second write');assert.ok(!f.calls.some(c=>c[0]==='bind'));
 assert.equal(result.conflict.stage,'choose');assert.equal(result.conflict.googleRevision,9);assert.deepEqual(result.conflict.google,{cleared:4,cash:900,lastPlayed:'2026-12-15T09:00:00Z'});assert.deepEqual(result.conflict.phone,conflict.phone);
 const again=await keepPhoneProgress({cloud:f.cloud,sync:f.sync,conflict:result.conflict,backup:phoneBackup,clearMarker:()=>cleared++});
 assert.equal(again.ok,true,'a second choice after seeing the new save goes through');assert.equal(cleared,1);
});

test('keep-phone without a shown revision writes nothing and asks again',async()=>{
 const f=fakeCloud();const result=await keepPhoneProgress({cloud:f.cloud,sync:f.sync,conflict:{stage:'choose'},backup:phoneBackup});
 assert.equal(result.ok,false);assert.ok(!f.calls.some(c=>c[0]==='writeSave'));assert.equal(result.conflict.googleRevision,7);
});

test('use-Google adopts the cloud save and clears the choice only after the adopt succeeds',async()=>{
 const f=fakeCloud();let cleared=0;
 const result=await useGoogleProgress({sync:f.sync,clearMarker:()=>cleared++});assert.equal(result.ok,true);assert.equal(result.conflict,null);assert.deepEqual(f.calls,['useCloud']);assert.equal(cleared,1);
 const failing={useCloud:async()=>{throw new Error('Cloud progress could not be restored.');}};
 await assert.rejects(useGoogleProgress({sync:failing,clearMarker:()=>cleared++}),/could not be restored/);assert.equal(cleared,1,'the marker stays after a failed adopt');
});

/** Runs main.js accountAction in a sandbox with the real guest-link helpers. */
function actions({conflict=null,useCloudFails=false,offline=false}={}){
 const f=fakeCloud(),values=new Map([['nulldelve.linkConflict.v1','{}'],...(offline?[['nulldelve.guest.offline.v1','1']]:[])]),shown=[],calls=[];
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)};
 if(useCloudFails)f.sync.useCloud=async()=>{throw new Error('Cloud progress could not be restored.');};
 const source=main.slice(main.indexOf('async function accountAction('),main.indexOf('async function loadAccountConfig('));
 const context={linkConflict:conflict,browserStorage:()=>storage,clearLinkMarker:()=>values.delete('nulldelve.linkConflict.v1'),keepPhoneProgress,useGoogleProgress,clearOfflineGuest,cloudBackup:phoneBackup,
  cloudAccount:{...f.cloud,signOut:async()=>calls.push('signOut'),getState:()=>({signedIn:true,anonymous:true})},cloudSync:{...f.sync,forget:()=>calls.push('forget')},
  menu:{show:v=>shown.push(v)},launchRequestedOperation:()=>calls.push('launch'),updatePlayerIdentity:()=>{},requireAccount:()=>calls.push('requireAccount'),initializeAccount:{}};
 vm.createContext(context);vm.runInContext(source,context);return {run:(id,data)=>vm.runInContext('accountAction',context)(id,data),context,values,shown,calls,f};
}

test('main: the keep-phone and use-Google choices go through the helpers and keep the choice on failure',async()=>{
 const shownRow={revision:7,updated_at:'2026-12-10T00:00:00Z',payload:{campaign:{completed:['breach','command','research']}}};
 const keep=actions({conflict:chooseStage({row:shownRow,phone:await phoneBackup()})});
 assert.equal((await keep.run('conflict-keep-phone')).ok,true);assert.equal(keep.context.linkConflict,null);assert.ok(!keep.values.has('nulldelve.linkConflict.v1'));assert.deepEqual(keep.shown,['main']);
 assert.deepEqual(keep.f.calls.map(c=>Array.isArray(c)?c.slice(0,2):c),[['writeSave',7],['bind',8]]);
 const stale=actions({conflict:chooseStage({row:{...shownRow,revision:5},phone:await phoneBackup()})});
 const staleResult=await stale.run('conflict-keep-phone');assert.equal(staleResult.ok,false);assert.equal(stale.context.linkConflict.googleRevision,7,'refreshed to the save now on the server');assert.deepEqual(stale.shown,[]);assert.ok(stale.values.has('nulldelve.linkConflict.v1'));
 const google=actions({conflict:{stage:'choose'}});assert.equal((await google.run('conflict-use-google')).ok,true);assert.deepEqual(google.f.calls,['useCloud']);assert.equal(google.context.linkConflict,null);assert.ok(!google.values.has('nulldelve.linkConflict.v1'));
 const failed=actions({conflict:{stage:'choose'},useCloudFails:true});await assert.rejects(failed.run('conflict-use-google'));
 assert.deepEqual(failed.context.linkConflict,{stage:'choose'},'the choice stays open after a failed adopt');assert.ok(failed.values.has('nulldelve.linkConflict.v1'));
});

test('signing out of a guest clears the offline-guest flag',async()=>{
 const h=actions({offline:true});assert.equal((await h.run('signout')).ok,true);assert.ok(h.calls.includes('signOut'));assert.equal(h.values.has('nulldelve.guest.offline.v1'),false);
 const storage=memory();storage.setItem(GUEST_OFFLINE_KEY,'1');clearOfflineGuest(storage);assert.equal(isOfflineGuest(storage),false);
});

test('the guest captcha is not cached as null when the account config was not loaded',()=>{
 const source=main.slice(main.indexOf('function guestCaptcha(){'),main.indexOf('async function initializeAccount(){'));let made=0;
 const context={accountConfig:null,createTurnstileCaptcha:key=>{made++;return key?()=>'token':null;}};vm.createContext(context);vm.runInContext(source,context);
 assert.equal(vm.runInContext('guestCaptcha()',context),null);context.accountConfig={captchaSiteKey:'0x4AAA-site'};
 const captcha=vm.runInContext('guestCaptcha()',context);assert.equal(typeof captcha,'function','a later config load gets its captcha');assert.equal(vm.runInContext('guestCaptcha()',context),captcha,'a real captcha is cached');assert.equal(made,2);
});

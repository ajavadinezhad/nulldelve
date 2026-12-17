const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {operatorAccessReady,normalizePlayerIdentity}=require('../src/player-identity.js');
const {chooseStage,offlineGuestChoice,prepareGoogleLink,LINK_DAILY_MID_RUN,LINK_UNSAVED}=require('../src/guest-link.js');
const offline=require('../src/account-offline.js');
const main=fs.readFileSync('src/main.js','utf8'),initSource=main.slice(main.indexOf('async function initializeAccount(){'),main.indexOf('void initializeAccount().then'));
const UID='11111111-1111-4111-8111-111111111111',ready={username:'operator_123456',displayName:'OPERATOR-123456',avatar:'raven'};
const OFFLINE_KEY='nulldelve.guest.offline.v1',MARKER_KEY='nulldelve.linkConflict.v1';
const err=code=>{const e=new Error(code+' failure');e.code=code;return e;};
const phoneProgress={format:'nulldelve-backup',version:1,createdAt:'2026-12-15T10:00:00Z',campaign:{completed:['breach']},checkpoint:{metadata:{time:'2026-12-15T09:00:00Z'}},profile:{economy:{credits:50}}};

/** Runs main.js initializeAccount in a sandbox with a scripted account; the real offline helpers are wired in. */
async function launch({signedIn=true,anonymous=false,google=true,profile=ready,verifyError=null,profileError=null,cached=null,offlineFlag=false,marker=null,remote=null,linkError=null,phone=phoneProgress,linkConflict=null,profileLoaded=false,consume=null}={}){
 const shown=[],calls=[],values=new Map();if(offlineFlag)values.set(OFFLINE_KEY,'1');if(marker)values.set(MARKER_KEY,JSON.stringify(marker));
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)};
 if(cached)offline.rememberProfile(storage,UID,cached);
 const state={configured:true,signedIn,anonymous,userId:signedIn?UID:null,profile:profileLoaded?profile:null,profileLoaded,profileCached:false,googleVerified:false};
 const context={googleSignInRedirect:()=>'https://example.test/',active:false,paused:false,linkConflict,browserStorage:()=>storage,
  loadAccountConfig:async()=>{},
  retryGuestSignIn:async()=>{if(values.get(OFFLINE_KEY)!=='1')return {skipped:true};calls.push('retry');if(state.signedIn&&!state.anonymous)values.delete(OFFLINE_KEY);return {ok:true};},
  guestCaptcha:()=>null,GUEST_OFFLINE_KEY:OFFLINE_KEY,isOfflineGuest:s=>s.getItem(OFFLINE_KEY)==='1',chooseStage,offlineGuestChoice,
  isTransientAccountError:offline.isTransientAccountError,cachedProfile:offline.cachedProfile,rememberProfile:offline.rememberProfile,
  cloudBackup:async()=>phone,saveSlots:{checkpointInfo:()=>phone?.checkpoint?{time:phone.checkpoint.metadata.time}:null},
  cloudAccount:{init:async()=>{},getState:()=>({...state}),
   consumeSignInLink:async()=>{if(linkError)throw err(linkError);if(consume)consume(state);},
   verifyGoogleSession:async()=>{calls.push('verify');if(verifyError){if(verifyError==='SIGNED_OUT'){state.signedIn=false;state.userId=null;}throw err(verifyError);}state.googleVerified=google&&!state.anonymous;return state.googleVerified;},
   fetchProfile:async()=>{calls.push('profile');if(profileError)throw err(profileError);state.profileLoaded=true;state.profileCached=false;state.profile=profile;return profile;},
   useCachedProfile:value=>{const identity=normalizePlayerIdentity(value);if(!state.signedIn||state.profileLoaded||!identity)return false;calls.push('cached');state.profile=identity;state.profileLoaded=true;state.profileCached=true;return true;},
   fetchSave:async()=>{calls.push('fetchSave');return remote;}},
  updatePlayerIdentity:()=>{},launchRequestedOperation:()=>calls.push('launch'),cloudSync:{connect:async()=>calls.push('sync')},menu:{show:view=>shown.push(view)},pauseRun:()=>calls.push('pause')};
 context.accountAccessReady=()=>!context.linkConflict&&operatorAccessReady({...state,offlineGuest:context.isOfflineGuest(storage)});
 vm.createContext(context);const result=await vm.runInContext(initSource+';initializeAccount()',context);return {shown,calls,result,values,state,context,storage};
}

test('I5: a signed-in Google player keeps local play on network, timeout, 5xx and 429 errors, using the cached profile',async()=>{
 for(const code of ['NETWORK','TIMEOUT','SERVICE','RATE_LIMIT']){
  const h=await launch({verifyError:code,cached:ready});
  assert.deepEqual(h.shown,['main'],code);assert.ok(h.calls.includes('launch'),code);assert.equal(h.result.ok,true);assert.equal(h.state.profileCached,true);assert.deepEqual(h.state.profile,ready);
  assert.equal(h.context.initializeAccount.error,'',code+': no connection error is shown over play');assert.equal(h.values.has(OFFLINE_KEY),false,'a Google account is not turned into an offline guest');
 }
 const later=await launch({profileError:'SERVICE',cached:ready});assert.deepEqual(later.shown,['main'],'a failing profile fetch also falls back');
});

test('I5: a real auth failure, an unknown error or a missing cache still goes to the welcome screen',async()=>{
 const expired=await launch({verifyError:'SIGNED_OUT',cached:ready});assert.deepEqual(expired.shown,['welcome']);assert.ok(!expired.calls.includes('launch'));
 const bad=await launch({verifyError:'BAD_RESPONSE',cached:ready});assert.deepEqual(bad.shown,['welcome']);
 const nothing=await launch({verifyError:'NETWORK'});assert.deepEqual(nothing.shown,['welcome'],'no cached identity for this account: cannot pass the gate');
});

test('I5: an anonymous guest also keeps play on 5xx/429 (not only network) and is marked to retry',async()=>{
 for(const code of ['NETWORK','SERVICE','RATE_LIMIT']){const h=await launch({anonymous:true,google:false,verifyError:code});assert.deepEqual(h.shown,['main'],code);assert.equal(h.values.get(OFFLINE_KEY),'1');}
});

test('I5: a good launch caches the profile for this account; a cached profile is refetched on the next connection',async()=>{
 const h=await launch();assert.deepEqual(h.shown,['main']);assert.deepEqual(offline.cachedProfile(h.storage,UID),ready);
 const stale={username:'old_name',displayName:'Old',avatar:'ember'};
 const again=await launch({profileLoaded:true,profile:ready});again.state.profileCached=false;assert.ok(!again.calls.includes('profile'),'a loaded profile is not refetched');
 const refetch=await launch({profileLoaded:true,profile:ready,cached:stale,consume:state=>{state.profileCached=true;}});assert.ok(refetch.calls.includes('profile'),'a cached profile is replaced by the real one when online');
 assert.match(main,/addEventListener\('online',\(\)=>\{[^\n]*profileCached/,'coming back online refreshes a cached identity');
});

test('M1: offline guest signs into Google that already has a different save: the keep-which-save choice, not a silent adopt',async()=>{
 const remote={revision:4,updated_at:'2026-12-01T00:00:00Z',payload:{format:'nulldelve-backup',version:1,campaign:{completed:['breach','command','research']}}};
 const h=await launch({offlineFlag:true,remote});
 assert.equal(h.context.linkConflict?.stage,'choose');assert.equal(h.context.linkConflict.googleRevision,4);assert.equal(h.context.linkConflict.phone.cleared,1);assert.equal(h.context.linkConflict.google.cleared,3);
 assert.ok(!h.calls.includes('sync'),'nothing adopted or uploaded before the choice');assert.ok(!h.calls.includes('launch'));assert.ok(h.values.has(MARKER_KEY),'the choice survives a reload');
 const same=await launch({offlineFlag:true,remote:{...remote,payload:{...phoneProgress,createdAt:'2026-11-01T00:00:00Z'}}});assert.equal(same.context.linkConflict,null,'the same save needs no choice');assert.ok(same.calls.includes('sync'));
 const empty=await launch({offlineFlag:true,remote:null});assert.equal(empty.context.linkConflict,null);assert.ok(empty.calls.includes('sync'),'no Google save: the phone progress is uploaded');
 const fresh=await launch({offlineFlag:true,remote,phone:{format:'nulldelve-backup',version:1,campaign:{completed:[]},checkpoint:null}});assert.equal(fresh.context.linkConflict,null,'no device progress: adopt the Google save');
 const notOffline=await launch({remote});assert.equal(notOffline.context.linkConflict,null,'a returning Google player is not asked');assert.ok(!notOffline.calls.includes('fetchSave'));
});

test('M1: offlineGuestChoice compares saves ignoring the export time and key order',()=>{
 const row={revision:2,updated_at:'2026-12-01T00:00:00Z',payload:{version:1,format:'nulldelve-backup',campaign:{completed:['breach']},checkpoint:{metadata:{time:'2026-12-15T09:00:00Z'}},profile:{economy:{credits:50}},createdAt:'x'}};
 assert.equal(offlineGuestChoice({row,phone:phoneProgress}),null);
 const choice=offlineGuestChoice({row:{...row,payload:{...row.payload,profile:{economy:{credits:51}}}},phone:phoneProgress,phoneTime:'t'});assert.equal(choice.stage,'choose');assert.equal(choice.googleRevision,2);
 assert.equal(offlineGuestChoice({row:null,phone:phoneProgress}),null);
});

test('M2: a cancelled Google link continues as the guest with a "Link cancelled" notice',async()=>{
 const h=await launch({anonymous:true,google:false,linkError:'LINK_CANCELLED'});
 assert.deepEqual(h.shown,['main']);assert.equal(h.context.linkConflict,null);assert.ok(h.calls.includes('launch'));assert.equal(h.context.initializeAccount.notice,"LINK_CANCELLED failure");
 assert.match(main,/void initializeAccount\(\)\.then\(result=>\{[^\n]*initializeAccount\.notice/,'the notice is shown after launch');
});

test('M3: re-running the launch (an online event) while the choice is open keeps the conflict marker',async()=>{
 const choose={stage:'choose',google:{cleared:3},phone:{cleared:1},googleRevision:4};
 const h=await launch({linkConflict:choose,marker:{createdAt:Date.now()},profileLoaded:true});
 assert.ok(h.values.has(MARKER_KEY),'the marker stays while the choice is open');assert.equal(h.context.linkConflict,choose);
 const signin=await launch({anonymous:true,google:false,linkConflict:{stage:'signin'},marker:{createdAt:Date.now()},profileLoaded:true});assert.ok(signin.values.has(MARKER_KEY));
 const closed=await launch({anonymous:true,google:false,marker:{createdAt:Date.now()},profileLoaded:true});assert.ok(!closed.values.has(MARKER_KEY),'a stale marker with no open choice is still cleared');
});

test('M4: prepareGoogleLink saves a campaign checkpoint first and never leaves a daily mid-run',()=>{
 let saves=0;
 assert.deepEqual(prepareGoogleLink({midRun:false,daily:true,saveCheckpoint:()=>{saves++;return true;}}),{ok:true});assert.equal(saves,0,'nothing to save outside a run');
 assert.deepEqual(prepareGoogleLink({midRun:true,daily:false,saveCheckpoint:()=>{saves++;return true;}}),{ok:true});assert.equal(saves,1);
 assert.deepEqual(prepareGoogleLink({midRun:true,daily:false,saveCheckpoint:()=>false}),{ok:false,message:LINK_UNSAVED});
 assert.deepEqual(prepareGoogleLink({midRun:true,daily:true,saveCheckpoint:()=>{saves++;return true;}}),{ok:false,message:LINK_DAILY_MID_RUN});assert.equal(saves,1);
 assert.match(LINK_DAILY_MID_RUN,/ranked attempt/);
});

test('M4: main checks prepareGoogleLink before navigating to Google',async()=>{
 const source=main.slice(main.indexOf('async function accountAction('),main.indexOf('async function loadAccountConfig('));
 function run({active=true,ended=false,daily=null,canSave=true}){
  const calls=[];const context={active,ended,runConfig:{daily},checkpointPending:null,prepareGoogleLink,
   queueCheckpoint:reason=>{context.checkpointPending=reason;},commitCheckpoint:()=>{calls.push('commit');if(canSave)context.checkpointPending=null;},
   cloudSync:{flush:async()=>calls.push('flush')},cloudAccount:{beginGoogleLink:async()=>{calls.push('begin');return {url:'https://accounts.google.com/x'};},getState:()=>({})},
   googleSignInRedirect:()=>'https://example.test/',location:{assign:url=>calls.push('assign')},browserStorage:()=>null};
  vm.createContext(context);vm.runInContext(source,context);return vm.runInContext('accountAction',context)('link-google').then(result=>({result,calls,context}));
 }
 const campaign=await run({});assert.equal(campaign.result.ok,true);assert.deepEqual(campaign.calls,['commit','flush','begin','assign'],'checkpoint saved before leaving');
 const combat=await run({canSave:false});assert.equal(combat.result.ok,false);assert.equal(combat.result.message,LINK_UNSAVED);assert.ok(!combat.calls.includes('assign'));assert.equal(combat.context.checkpointPending,null,'a refused save does not leave a stray checkpoint queued');
 const daily=await run({daily:'2026-12-15'});assert.equal(daily.result.ok,false);assert.equal(daily.result.message,LINK_DAILY_MID_RUN);assert.ok(!daily.calls.includes('assign'));
 const menu=await run({active:false});assert.deepEqual(menu.calls,['flush','begin','assign']);
});

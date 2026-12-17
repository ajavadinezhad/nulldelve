const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {createCloudAccount}=require('../src/cloud-account.js');
const {operatorAccessReady,guestIdentity,normalizePlayerIdentity,PLAYER_AVATARS}=require('../src/player-identity.js');
const CONFIG={url:'https://testprojectabcd.supabase.co',publishableKey:'sb_publishable_abcdefghijk12345'},UID='11111111-1111-4111-8111-111111111111',OTHER='22222222-2222-4222-8222-222222222222';
const response=(data,status=200)=>({ok:status>=200&&status<300,status,headers:{get:()=>null},text:async()=>data===null?'':JSON.stringify(data)});
const memory=()=>{const values=new Map();return {values,getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key)};};
const anonTokens=()=>({access_token:'guest-access',refresh_token:'guest-refresh',expires_in:3600,token_type:'bearer',user:{id:UID,email:'',is_anonymous:true,app_metadata:{provider:'anonymous',providers:['anonymous']}}});
const googleTokens=(id=UID)=>({access_token:'linked-access',refresh_token:'linked-refresh',expires_in:3600,user:{id,email:'aj@example.com',is_anonymous:false,app_metadata:{provider:'anonymous',providers:['anonymous','google']}}});
async function guest(handler=()=>response({}),options={}){const calls=[],storage=options.storage??memory(),client=createCloudAccount({storage,...options,fetcher:async(url,request)=>{calls.push({url,request});if(url.endsWith('/auth/v1/signup'))return response(anonTokens());if(url.endsWith('/auth/v1/settings'))return response({external:{google:true}});return handler(url,request);}});await client.init(CONFIG);await client.signInAnonymously();return {client,calls,storage};}

test('anonymous sign-in posts an empty signup with the publishable key, stores the session and marks the guest',async()=>{
 const {client,calls,storage}=await guest();const call=calls[0];
 assert.equal(call.url,CONFIG.url+'/auth/v1/signup');assert.equal(call.request.method,'POST');assert.deepEqual(JSON.parse(call.request.body),{});assert.equal(call.request.headers.apikey,CONFIG.publishableKey);assert.equal(call.request.headers.Authorization,undefined);
 const state=client.getState();assert.equal(state.signedIn,true);assert.equal(state.anonymous,true);assert.equal(state.userId,UID);assert.equal(state.email,null);assert.equal(state.googleVerified,false);assert.doesNotMatch(JSON.stringify(state),/guest-access|guest-refresh/);
 const resumed=createCloudAccount({storage,fetcher:async()=>{throw Error('must not fetch');}});await resumed.init(CONFIG);assert.equal(resumed.getState().signedIn,true);assert.equal(resumed.getState().anonymous,true);
 await assert.rejects(client.signInAnonymously(),e=>e.code==='SIGNED_IN');assert.equal(calls.filter(c=>c.url.endsWith('/signup')).length,1);
});

test('the captcha token is passed through as gotrue_meta_security and anonymous sign-in failures stay signed out',async()=>{
 const calls=[],client=createCloudAccount({storage:memory(),fetcher:async(url,request)=>{calls.push({url,request});return response(anonTokens());}});await client.init(CONFIG);await client.signInAnonymously({captchaToken:'captcha-123'});assert.deepEqual(JSON.parse(calls[0].request.body),{gotrue_meta_security:{captcha_token:'captcha-123'}});
 const failing=createCloudAccount({storage:memory(),fetcher:async()=>response({msg:'Anonymous sign-ins are disabled'},422)});await failing.init(CONFIG);await assert.rejects(failing.signInAnonymously(),e=>e.code==='SERVICE');assert.equal(failing.getState().signedIn,false);assert.equal(failing.getState().anonymous,false);
 const offline=createCloudAccount({storage:memory(),fetcher:async()=>{throw Error('offline');}});await offline.init(CONFIG);await assert.rejects(offline.signInAnonymously(),e=>e.code==='NETWORK');assert.equal(offline.getState().signedIn,false);
});

test('linking Google uses the authorized identities endpoint with PKCE and returns the provider URL',async()=>{
 const {client,calls,storage}=await guest(url=>url.includes('/auth/v1/user/identities/authorize')?response({url:'https://accounts.google.com/o/oauth2/v2/auth?client_id=x'}):response({}));
 const result=await client.beginGoogleLink('https://game.example/');assert.equal(result.url,'https://accounts.google.com/o/oauth2/v2/auth?client_id=x');
 const call=calls.find(c=>c.url.includes('/identities/authorize'));const url=new URL(call.url);assert.equal(url.origin+url.pathname,CONFIG.url+'/auth/v1/user/identities/authorize');assert.equal(call.request.method,'GET');assert.equal(call.request.headers.Authorization,'Bearer guest-access');
 assert.equal(url.searchParams.get('provider'),'google');assert.equal(url.searchParams.get('redirect_to'),'https://game.example/');assert.equal(url.searchParams.get('skip_http_redirect'),'true');assert.match(url.searchParams.get('code_challenge'),/^[\w-]{43}$/);assert.equal(url.searchParams.get('code_challenge_method'),'s256');assert.equal(url.searchParams.get('code_verifier'),null);
 const pending=JSON.parse(storage.getItem('nulldelve.cloud.session.v1:testprojectabcd.supabase.co:link'));assert.match(pending.verifier,/^[\w-]{43}$/);assert.equal(pending.flow,'google-link');assert.equal(pending.userId,UID);
 await assert.rejects(client.beginGoogleLink('https://evil.example/?x=1'),e=>e.code==='INVALID_REDIRECT');
 const signedOut=createCloudAccount({storage:memory(),fetcher:async()=>{throw Error('must not fetch');}});await signedOut.init(CONFIG);await assert.rejects(signedOut.beginGoogleLink('https://game.example/'),e=>e.code==='SIGNED_OUT');
});

test('a completed link exchanges the PKCE code, keeps the same user id and is no longer anonymous',async()=>{
 let exchange;const {client}=await guest((url,request)=>{if(url.includes('/identities/authorize'))return response({url:'https://accounts.google.com/o/oauth2/v2/auth'});if(url.includes('grant_type=pkce')){exchange=JSON.parse(request.body);return response(googleTokens());}return response({});});
 await client.beginGoogleLink('https://game.example/');const result=await client.consumeSignInLink({href:'https://game.example/?code=link-code',replaceURL:()=>{}});
 assert.equal(result.handled,true);assert.equal(exchange.auth_code,'link-code');assert.match(exchange.code_verifier,/^[\w-]{43}$/);assert.equal(client.getState().userId,UID);assert.equal(client.getState().anonymous,false);assert.equal(client.getState().email,'aj@example.com');
});

test('a link exchange that returns a different user is refused and the guest session is kept',async()=>{
 const {client}=await guest(url=>{if(url.includes('/identities/authorize'))return response({url:'https://accounts.google.com/o/oauth2/v2/auth'});if(url.includes('grant_type=pkce'))return response(googleTokens(OTHER));return response({});});
 await client.beginGoogleLink('https://game.example/');await assert.rejects(client.consumeSignInLink({href:'https://game.example/?code=x',replaceURL:()=>{}}),e=>e.code==='INVALID_LINK');assert.equal(client.getState().userId,UID);assert.equal(client.getState().anonymous,true);
});

test('identity_already_exists throws LINK_CONFLICT, keeps the guest session and never exchanges a code',async()=>{
 for(const suffix of ['?error=server_error&error_code=identity_already_exists&error_description=Identity+is+already+linked+to+another+user','#error=server_error&error_code=identity_already_exists&error_description=Identity']){
  const {client,calls,storage}=await guest(url=>url.includes('/identities/authorize')?response({url:'https://accounts.google.com/o/oauth2/v2/auth'}):response({}));
  await client.beginGoogleLink('https://game.example/');let cleaned;
  await assert.rejects(client.consumeSignInLink({href:'https://game.example/'+suffix,replaceURL:url=>cleaned=url}),e=>e.code==='LINK_CONFLICT'&&e.name==='CloudAccountError');
  assert.equal(cleaned,'https://game.example/');const state=client.getState();assert.equal(state.signedIn,true);assert.equal(state.anonymous,true);assert.equal(state.userId,UID);
  assert.equal(calls.some(c=>c.url.includes('grant_type=pkce')),false);assert.equal([...storage.values.keys()].some(k=>k.endsWith(':link')),false);assert.ok([...storage.values.keys()].some(k=>k.startsWith('nulldelve.cloud.session')));
 }
});

test('identity_already_exists without a pending Google link is an invalid link and leaves other pending sign-ins alone',async()=>{
 const href='https://game.example/?error=server_error&error_code=identity_already_exists';
 const signedOut=createCloudAccount({storage:memory(),fetcher:async url=>url.endsWith('/auth/v1/settings')?response({external:{google:true}}):response({url:'https://accounts.google.com/x'})});await signedOut.init(CONFIG);
 await assert.rejects(signedOut.consumeSignInLink({href,replaceURL:()=>{}}),e=>e.code==='INVALID_LINK');
 const {client,storage}=await guest();const pendingKey='nulldelve.cloud.session.v1:testprojectabcd.supabase.co:link';storage.setItem(pendingKey,JSON.stringify({verifier:'v'.repeat(43),createdAt:Date.now(),redirect:'https://game.example/',flow:'google'}));
 await assert.rejects(client.consumeSignInLink({href,replaceURL:()=>{}}),e=>e.code==='INVALID_LINK');assert.ok(storage.getItem(pendingKey),'an unrelated pending sign-in is kept');assert.equal(client.getState().anonymous,true);
});

test('a completed link keeps the same account, so no keep-which-save choice is raised',async()=>{
 const {client}=await guest(url=>{if(url.includes('/identities/authorize'))return response({url:'https://accounts.google.com/o/oauth2/v2/auth'});if(url.includes('grant_type=pkce'))return response(googleTokens());return response({});});
 await client.beginGoogleLink('https://game.example/');await client.consumeSignInLink({href:'https://game.example/?code=link-code',replaceURL:()=>{}});
 assert.equal(client.getState().needsChoice,false);assert.equal(client.getState().userId,UID);
});

test('verifyGoogleSession reports anonymous from the server user',async()=>{
 let anon=true;const {client}=await guest(url=>url.endsWith('/auth/v1/user')?response({id:UID,is_anonymous:anon,app_metadata:{providers:anon?['anonymous']:['anonymous','google']}}):response({}));
 assert.equal(await client.verifyGoogleSession(),false);assert.equal(client.getState().anonymous,true);anon=false;assert.equal(await client.verifyGoogleSession(),true);assert.equal(client.getState().anonymous,false);assert.equal(client.getState().googleVerified,true);
});

test('daily RPCs send the migration parameter names with the session bearer and return the server JSON',async()=>{
 const migration=fs.readFileSync('supabase/migrations/202612140001_daily_results.sql','utf8');assert.match(migration,/submit_daily_result\(p_day date, p_operation text, p_twist text, p_elapsed_ms integer, p_kills integer\)/);assert.match(migration,/daily_leaderboard\(p_day date\)/);
 const board={top:[{rank:1,username:'operator_1',display_name:'Op',avatar:'raven',elapsed_ms:61000}],me:{rank:1,elapsed_ms:61000,username:'operator_1'}};
 const {client,calls}=await guest(url=>{if(url.endsWith('/rest/v1/rpc/submit_daily_result'))return response({ok:false,reason:'duplicate'});if(url.endsWith('/rest/v1/rpc/daily_leaderboard'))return response(board);return response({});});
 assert.deepEqual(await client.submitDailyResult({day:'2026-12-14',operation:'op-a',twist:'blackout',elapsedMs:61000,kills:12}),{ok:false,reason:'duplicate'});
 const submit=calls.find(c=>c.url.endsWith('/submit_daily_result'));assert.equal(submit.request.method,'POST');assert.equal(submit.request.headers.Authorization,'Bearer guest-access');assert.deepEqual(JSON.parse(submit.request.body),{p_day:'2026-12-14',p_operation:'op-a',p_twist:'blackout',p_elapsed_ms:61000,p_kills:12});
 assert.deepEqual(await client.fetchDailyLeaderboard('2026-12-14'),board);const read=calls.find(c=>c.url.endsWith('/daily_leaderboard'));assert.deepEqual(JSON.parse(read.request.body),{p_day:'2026-12-14'});
 const before=calls.length;for(const bad of [{day:'14/12/2026',operation:'op-a',twist:'blackout',elapsedMs:1,kills:0},{day:'2026-12-14',operation:'op-a',twist:'blackout',elapsedMs:-1,kills:0},{day:'2026-12-14',operation:'op-a',twist:'blackout',elapsedMs:1.5,kills:0},{day:'2026-12-14',operation:'',twist:'blackout',elapsedMs:1,kills:0},{day:'2026-12-14',operation:'op-a',twist:'blackout',elapsedMs:1,kills:-1}])await assert.rejects(client.submitDailyResult(bad),e=>e.code==='INVALID_RESULT');await assert.rejects(client.fetchDailyLeaderboard('today'),e=>e.code==='INVALID_DAY');assert.equal(calls.length,before);
});

test('daily leaderboard with no entries returns an empty board and malformed responses are rejected',async()=>{
 let body={top:[],me:null};const {client}=await guest(url=>url.endsWith('/daily_leaderboard')?response(body):response({}));assert.deepEqual(await client.fetchDailyLeaderboard('2026-12-14'),{top:[],me:null});
 body={top:'nope'};await assert.rejects(client.fetchDailyLeaderboard('2026-12-14'),e=>e.code==='BAD_RESPONSE');
});

test('operator access allows offline guests and signed-in profiles without Google',()=>{
 const validAnon={username:'operator_000000',displayName:'OPERATOR-000000',avatar:'sentinel'};
 assert.equal(operatorAccessReady({offlineGuest:true}),true);assert.equal(operatorAccessReady({configured:true,signedIn:true,profileLoaded:true,profile:validAnon}),true);
 assert.equal(operatorAccessReady({configured:true,signedIn:true,profileLoaded:false,profile:validAnon}),false);assert.equal(operatorAccessReady({offlineGuest:'yes'}),false);assert.equal(operatorAccessReady(null),false);
});

test('guestIdentity builds a valid operator identity from six digits and a preset avatar',()=>{
 const zero=guestIdentity(()=>0);assert.deepEqual(zero,{username:'operator_000000',displayName:'OPERATOR-000000',avatar:PLAYER_AVATARS[0]});assert.ok(normalizePlayerIdentity(zero));
 const high=guestIdentity(()=>0.999999);assert.equal(high.username,'operator_999999');assert.equal(high.displayName,'OPERATOR-'+high.username.slice(9));assert.ok(PLAYER_AVATARS.includes(high.avatar));assert.ok(normalizePlayerIdentity(high));
 const mid=guestIdentity(()=>0.0425);assert.equal(mid.username,'operator_042500','six digits, zero padded');assert.equal(mid.displayName,'OPERATOR-042500');
});

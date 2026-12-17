const {test}=require('node:test'),assert=require('node:assert/strict');
const {PROFILE_CACHE_KEY,isTransientAccountError,rememberProfile,cachedProfile,forgetProfiles}=require('../src/account-offline.js');
const {createCloudAccount}=require('../src/cloud-account.js');
const {operatorAccessReady}=require('../src/player-identity.js');
const memory=()=>{const values=new Map();return {values,getItem:key=>values.get(key)??null,setItem:(key,value)=>values.set(key,String(value)),removeItem:key=>values.delete(key)};};
const UID='11111111-1111-4111-8111-111111111111',OTHER='22222222-2222-4222-8222-222222222222';
const profile={username:'operator_123456',displayName:'OPERATOR-123456',avatar:'raven'};
const CONFIG={url:'https://testprojectabcd.supabase.co',publishableKey:'sb_publishable_abcdefghijk12345'};
const response=(data,status=200)=>({ok:status>=200&&status<300,status,headers:{get:()=>null},text:async()=>data===null?'':JSON.stringify(data)});

test('only network, timeout, service (5xx) and rate-limit errors are transient; auth failures are not',()=>{
 for(const code of ['NETWORK','TIMEOUT','SERVICE','RATE_LIMIT'])assert.equal(isTransientAccountError({code}),true,code);
 for(const code of ['SIGNED_OUT','INVALID_LINK','BAD_RESPONSE','NOT_CONFIGURED',undefined])assert.equal(isTransientAccountError({code}),false,String(code));
 assert.equal(isTransientAccountError(null),false);assert.equal(isTransientAccountError(new Error('plain')),false);
});

test('the last good profile is cached per user id and only handed back to that user',()=>{
 const storage=memory();rememberProfile(storage,UID,profile);
 assert.deepEqual(cachedProfile(storage,UID),profile);assert.equal(cachedProfile(storage,OTHER),null,'another account never gets it');
 rememberProfile(storage,OTHER,{...profile,username:'other_op'});assert.equal(cachedProfile(storage,OTHER).username,'other_op');assert.deepEqual(cachedProfile(storage,UID),profile);
 rememberProfile(storage,UID,null);assert.deepEqual(cachedProfile(storage,UID),profile,'a missing profile never erases the last good one');
 rememberProfile(storage,'not-a-uuid',profile);assert.equal(cachedProfile(storage,'not-a-uuid'),null);
 storage.setItem(PROFILE_CACHE_KEY,JSON.stringify({[UID]:{username:'<bad>',displayName:'x',avatar:'raven'}}));assert.equal(cachedProfile(storage,UID),null,'an edited cache is validated');
 storage.setItem(PROFILE_CACHE_KEY,'{nope');assert.equal(cachedProfile(storage,UID),null);
 rememberProfile(storage,UID,profile);forgetProfiles(storage);assert.equal(storage.getItem(PROFILE_CACHE_KEY),null);
 assert.doesNotThrow(()=>{rememberProfile(null,UID,profile);cachedProfile(null,UID);forgetProfiles(null);});
});

test('the cache keeps a few accounts at most',()=>{
 const storage=memory();const ids=Array.from({length:6},(_,i)=>`${i}1111111-1111-4111-8111-111111111111`);
 for(const id of ids)rememberProfile(storage,id,profile);
 assert.equal(Object.keys(JSON.parse(storage.getItem(PROFILE_CACHE_KEY))).length,4);assert.deepEqual(cachedProfile(storage,ids[5]),profile);assert.equal(cachedProfile(storage,ids[0]),null);
});

test('a signed-in session can use a cached profile until the real one loads; the next fetch replaces it',async()=>{
 const storage=memory();let rows=[{username:'fresh_name',display_name:'Fresh',avatar:'ember'}];
 storage.setItem('nulldelve.cloud.session.v1:testprojectabcd.supabase.co',JSON.stringify({version:1,accessToken:'a',refreshToken:'r',expiresAt:Date.now()+3600e3,user:{id:UID,email:'aj@example.com',anonymous:false}}));
 const client=createCloudAccount({storage,fetcher:async()=>response(rows)});await client.init(CONFIG);
 assert.equal(operatorAccessReady(client.getState()),false);
 assert.equal(client.useCachedProfile({username:'<bad>'}),false);assert.equal(client.getState().profileLoaded,false);
 assert.equal(client.useCachedProfile(profile),true);const state=client.getState();
 assert.equal(state.profileCached,true);assert.deepEqual(state.profile,profile);assert.equal(operatorAccessReady(state),true,'offline play continues with the cached identity');
 await client.fetchProfile();assert.equal(client.getState().profileCached,false);assert.equal(client.getState().profile.username,'fresh_name');
 assert.equal(client.useCachedProfile(profile),false,'a loaded profile is never replaced by the cache');
 const signedOut=createCloudAccount({storage:memory(),fetcher:async()=>response({})});await signedOut.init(CONFIG);assert.equal(signedOut.useCachedProfile(profile),false);
});

test('a cancelled or denied Google link is a LINK_CANCELLED that keeps the guest, not an expired-link error',async()=>{
 const anon={access_token:'guest-access',refresh_token:'guest-refresh',expires_in:3600,user:{id:UID,email:'',is_anonymous:true}};
 for(const suffix of ['?error=access_denied&error_description=The+user+denied','#error=server_error&error_code=unexpected_failure','?error=access_denied&error_code=bad_oauth_callback']){
  const storage=memory(),calls=[],client=createCloudAccount({storage,fetcher:async url=>{calls.push(url);if(url.endsWith('/auth/v1/signup'))return response(anon);if(url.endsWith('/auth/v1/settings'))return response({external:{google:true}});if(url.includes('/identities/authorize'))return response({url:'https://accounts.google.com/o/oauth2/v2/auth'});return response({});}});
  await client.init(CONFIG);await client.signInAnonymously();await client.beginGoogleLink('https://game.example/');
  await assert.rejects(client.consumeSignInLink({href:'https://game.example/'+suffix,replaceURL:()=>{}}),e=>e.code==='LINK_CANCELLED'&&e.message==="Link cancelled. You're still playing as a guest.");
  const state=client.getState();assert.equal(state.signedIn,true);assert.equal(state.anonymous,true);assert.equal(state.userId,UID);
  assert.equal([...storage.values.keys()].some(k=>k.endsWith(':link')),false,'the pending link is dropped');assert.ok(!calls.some(url=>url.includes('grant_type=pkce')));
 }
 const plain=createCloudAccount({storage:memory(),fetcher:async()=>response({})});await plain.init(CONFIG);
 await assert.rejects(plain.consumeSignInLink({href:'https://game.example/?error=access_denied',replaceURL:()=>{}}),e=>e.code==='INVALID_LINK','a plain sign-in error keeps its message');
});

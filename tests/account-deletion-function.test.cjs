const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
// Run the deployed function body with an isolated Supabase adapter; no real user or token.
function setup({valid=true,deleteError=false}={}){
 let handler;const deleted=[],validated=[];
 const code=fs.readFileSync('supabase/functions/delete-account/index.ts','utf8').replace(/^import .*;\n/,'').replace('(status:number,value:Record<string,unknown>)','(status,value)');
 const env={SUPABASE_URL:'https://test.supabase.co',SUPABASE_ANON_KEY:'public',SUPABASE_SERVICE_ROLE_KEY:'server-only'};
 const createClient=(_url,key)=>key==='server-only'?{auth:{admin:{deleteUser:async(id,soft)=>{deleted.push({id,soft});return {error:deleteError?Error('internal secret'):null};}}}}:{auth:{getUser:async token=>{validated.push(token);return valid?{data:{user:{id:'disposable-user'}},error:null}:{data:{user:null},error:Error('invalid')};}}};
 vm.runInNewContext(code,{Deno:{env:{get:k=>env[k]},serve:fn=>handler=fn},createClient,Response});
 const invoke=(options={})=>handler(new Request('https://test.supabase.co/functions/v1/delete-account',{method:'POST',headers:{Origin:'https://appassets.androidplatform.net',Authorization:'Bearer simulated-token','Content-Type':'application/json',...options.headers},body:JSON.stringify(options.body??{userId:'someone-else'}),...options.request}));
 return {invoke,deleted,validated};
}
test('deletion authenticates supplied bearer and deletes only the server-verified owner, never the submitted ID',async()=>{const a=setup(),r=await a.invoke();assert.equal(r.status,200);assert.deepEqual(await r.json(),{ok:true});assert.deepEqual(a.validated,['simulated-token']);assert.deepEqual(a.deleted,[{id:'disposable-user',soft:false}]);});
test('invalid and missing credentials never reach admin deletion',async()=>{for(const headers of [{Authorization:''},{Authorization:'not-bearer'},{Authorization:'Bearer invalid'}]){const a=setup({valid:false}),r=await a.invoke({headers});assert.equal(r.status,401);assert.equal(a.deleted.length,0);}});
test('foreign web origins and wrong methods are rejected; preflight requires no login',async()=>{const a=setup();assert.equal((await a.invoke({headers:{Origin:'https://evil.example'}})).status,403);assert.equal((await a.invoke({request:{method:'GET',body:undefined}})).status,405);const preflight=await a.invoke({request:{method:'OPTIONS',body:undefined}});assert.equal(preflight.status,204);assert.equal(preflight.headers.get('Access-Control-Allow-Origin'),'https://appassets.androidplatform.net');assert.equal(a.deleted.length,0);});
test('failed server deletion never reports success or leaks its internal error',async()=>{const a=setup({deleteError:true}),r=await a.invoke();assert.equal(r.status,503);assert.doesNotMatch(await r.text(),/internal secret|server-only/);});

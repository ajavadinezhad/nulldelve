const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const {ANDROID_AUTH_REDIRECT,googleSignInRedirect}=require('../src/native-auth.js');
test('only the native asset origin and bridge select the exact Android redirect',()=>{
 const native={redirectUri:()=>ANDROID_AUTH_REDIRECT};
 assert.equal(googleSignInRedirect({location:{origin:'https://appassets.androidplatform.net',pathname:'/assets/game/index.html'},native}),ANDROID_AUTH_REDIRECT);
 for(const location of [{origin:'https://ajavadinezhad.github.io',pathname:'/nulldelve/'},{origin:'https://evil.example',pathname:'/assets/game/index.html'},{origin:'https://appassets.androidplatform.net',pathname:'/assets/game/privacy.html'}])assert.equal(googleSignInRedirect({location,native}),location.origin+location.pathname);
});
const javacAvailable=(()=>{const bin=process.env.JAVA_HOME?path.join(process.env.JAVA_HOME,'bin','javac'):'javac';const probe=spawnSync(bin,['-version'],{encoding:'utf8'});return probe.status===0;})();
test('actual native callback parser accepts bounded codes and rejects arbitrary navigation and token URLs',{skip:javacAvailable?false:'needs a JDK (javac) on this machine'},()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'native-auth-')),bin=name=>process.env.JAVA_HOME?path.join(process.env.JAVA_HOME,'bin',name):name;
 try{const compile=spawnSync(bin('javac'),['-d',dir,'android/app/src/main/java/com/ajavadinezhad/nulldelve/AuthCallback.java','tests/fixtures/android/AuthCallbackTest.java'],{encoding:'utf8'});assert.equal(compile.status,0,compile.stderr);const run=spawnSync(bin('java'),['-cp',dir,'com.ajavadinezhad.nulldelve.AuthCallbackTest'],{encoding:'utf8'});assert.equal(run.status,0,run.stderr);assert.match(run.stdout,/checks passed/);}finally{fs.rmSync(dir,{recursive:true,force:true});}
});

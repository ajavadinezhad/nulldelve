/** Cloud-first checkpoint sync. A changed remote is adopted automatically;
 * replaced device progress is archived durably before any restore. */
export function createCloudSync({client,getBackup,restoreBackup,onChange=()=>{},storage,delayMs=2500}={}){
 let revision=null,remote=null,pending=false,error='',lastSaved=null,queued=false,flight=null,generation=0,timer=null,recoverySequence=0;
 const key=()=>{const s=client.getState();return `nulldelve.cloud.binding.${s.project??''}.${s.userId??''}`;};
 const recoveryKey=()=>key()+'.recovery';
 const notify=()=>onChange(state());
 function recoveries(){try{const saved=JSON.parse(storage?.getItem(recoveryKey())??'null');return Array.isArray(saved?.entries)?saved.entries.filter(e=>typeof e.id==='string'&&e.payload).slice(0,3):[];}catch{return [];}}
 function getRecoveries(){return recoveries().map(({id,createdAt,revision})=>({id,createdAt,revision}));}
 function state(){return {...client.getState(),revision,needsChoice:false,pending,error,lastSaved,hasRemote:!!remote,remoteTime:remote?.updated_at??null,recoveries:getRecoveries()};}
 function remember(){try{storage?.setItem(key(),JSON.stringify({revision}));}catch{}}
 function forget(){if(timer!==null)clearTimeout(timer);timer=null;revision=null;remote=null;queued=false;pending=false;error='';lastSaved=null;generation++;notify();}
 async function archive(run){
  const target=recoveryKey(),payload=await getBackup();if(run!==generation)return false;
  // Avoid duplicate archives when reconnecting to the same cloud revision.
  const previous=recoveries(),encoded=JSON.stringify(payload);if(previous.some(e=>JSON.stringify(e.payload)===encoded))return true;
  const createdAt=new Date().toISOString(),entry={id:createdAt+'-'+generation+'-'+(++recoverySequence),createdAt,revision,payload};
  const entries=[entry,...previous].slice(0,3);let value=JSON.stringify({version:1,entries});
  while(value.length>8*1024*1024&&entries.length>1){entries.pop();value=JSON.stringify({version:1,entries});}
  if(value.length>8*1024*1024)throw new Error('Device recovery is too large. Progress stays on this device.');
  try{if(!storage?.setItem||!storage?.getItem)throw new Error();storage.setItem(target,value);if(storage.getItem(target)!==value)throw new Error();}
  catch{throw new Error('Unable to preserve device recovery. Free device storage and reconnect; your progress is unchanged.');}
  return run===generation;
 }
 async function adopt(latest,run){
  if(!latest||!Number.isSafeInteger(latest.revision)||latest.revision<1)throw new Error('Cloud progress could not be loaded. Device progress is safe.');
  if(!await archive(run)||run!==generation)return;
  await restoreBackup(latest.payload);if(run!==generation)return;
  revision=latest.revision;remote=latest;queued=false;lastSaved=latest.updated_at??null;remember();
 }
 async function connect(){
  const auth=client.getState();if(!auth.signedIn)return forget();
  const run=++generation;pending=true;error='';notify();
  try{const fetched=await client.fetchSave();if(run!==generation)return;remote=fetched;
   let binding=null;try{binding=JSON.parse(storage?.getItem(key())??'null');}catch{}
   if(!fetched){revision=0;remember();queued=true;}
   else if(Number.isSafeInteger(binding?.revision)&&binding.revision===fetched.revision){revision=fetched.revision;queued=true;}
   else{revision=null;queued=false;await adopt(fetched,run);}
  }catch(e){if(run===generation)error=e.message||'Cloud is unavailable. Device progress is safe.';}
  finally{if(run===generation){pending=false;notify();if(queued&&revision!==null)await flush();}}
 }
 async function flush(){
  if(timer!==null)clearTimeout(timer);timer=null;queued=true;if(flight||pending||revision===null||!client.getState().signedIn)return flight;
  const run=generation;flight=(async()=>{
   while(queued&&run===generation){queued=false;pending=true;error='';notify();
    try{const payload=await getBackup();if(run!==generation)break;const result=await client.writeSave(payload,{expectedRevision:revision});if(run!==generation)break;
     if(result?.conflict){const latest=await client.fetchSave();if(run!==generation)break;revision=null;queued=false;await adopt(latest,run);break;}
     if(!result?.ok)throw new Error('Cloud save was not accepted. Device progress is safe.');
     revision=result.revision;remote={...result,payload};lastSaved=result.updated_at??new Date().toISOString();remember();
    }catch(e){if(run===generation)error=e.message||'Cloud save failed. Device progress is safe.';break;}
    finally{if(run===generation){pending=false;notify();}}
   }
  })();try{await flight;}finally{flight=null;if(run===generation){pending=false;notify();}}return state();
 }
 async function useCloud(){if(pending)return;const run=generation;pending=true;error='';notify();try{
  const latest=await client.fetchSave();if(run!==generation)return;if(!latest)throw new Error('No cloud progress is available.');await adopt(latest,run);
 }catch(e){if(run===generation)error=e.message||'Cloud progress could not be restored.';throw e;}finally{if(run===generation){pending=false;notify();}}}
 async function restoreRecovery(id){
  if(pending||flight||!client.getState().signedIn)return false;
  const entry=recoveries().find(e=>e.id===id);if(!entry)throw new Error('That device recovery is unavailable.');
  const run=generation;pending=true;error='';notify();try{
   const latest=await client.fetchSave();if(run!==generation)return false;
   if(!await archive(run)||run!==generation)return false;
   await restoreBackup(entry.payload);if(run!==generation)return false;
   revision=latest?.revision??0;remote=latest;remember();queued=true;
  }catch(e){if(run===generation)error=e.message||'Device recovery could not be restored.';throw e;}finally{if(run===generation){pending=false;notify();}}
  if(run===generation)await flush();return true;
 }
 /** Adopts a cloud revision this device itself just wrote (link-conflict keep-phone). */
 function bind(row){if(!Number.isSafeInteger(row?.revision)||row.revision<1)return;revision=row.revision;remote=row;queued=false;error='';lastSaved=row.updated_at??new Date().toISOString();remember();notify();}
 return {getState:state,bind,connect,getRecoveries,restoreRecovery,schedule:()=>{if(!client.getState().signedIn)return;queued=true;if(timer===null&&revision!==null)timer=setTimeout(()=>{timer=null;void flush();},delayMs);},flush,useCloud,useDevice:connect,forget};
}

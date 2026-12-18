import {dailyChallenge,dailyUnlocked,dayKey,dayNumber,msUntilReset,createDailyAttempts} from './daily-breach.js?v=hordetop-r83';
import {dailyRules,FOG_SCALE} from './daily-rules.js?v=hordetop-r83';
import {compatibleStorage} from './storage-compat.js?v=hordetop-r83';
/** Glue between the Daily Breach modules and the running game in main.js. */
export const DAILY_CHECKPOINT_KEY='nulldelve.autosave.daily.v1';
export const DAILY_PENDING_KEY='nulldelve.daily.pending.v1';
export const DAILY_UNLOCK_LINE='Daily Breach unlocked: one operation, one twist, same for every operator.';
export const BASE_VISION_RADIUS=10;
export function parseDailyDay(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const time=Date.parse(value+'T00:00:00Z');return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===value?value:null;
}
export function dailyRunConfig(day){return {mission:'campaign',difficulty:'normal',operation:dailyChallenge(day).operation,remix:true,daily:day};}
export function dailyTwist(day){return day?dailyChallenge(day).twist:null;}
export function dailyRunRules(baseRules,day){return day?dailyRules(baseRules,dailyTwist(day)):baseRules;}
/** Scarce ammo halves the primary reserve too; arsenal.js sizes it per weapon. */
export function reserveScale(rules,baseRules){const base=Number(baseRules?.primaryReserve),value=Number(rules?.primaryReserve);return base>0&&Number.isFinite(value)?value/base:1;}
export function visionRadius(day,base=BASE_VISION_RADIUS){return base*(FOG_SCALE[dailyTwist(day)]??1);}
/** Scales the ammo in freshly added kill drops; a drop left empty is removed from the loot state. */
export function scaleAmmoDrops(state,added,scale){
 if(!(scale<1))return added;const removed=new Set();
 for(const drop of added){if(drop.kind!=='ammo')continue;drop.rifle=Math.floor((Number(drop.rifle)||0)*scale);drop.pistol=Math.floor((Number(drop.pistol)||0)*scale);if(drop.rifle<=0&&drop.pistol<=0)removed.add(drop);}
 if(removed.size){const kept=state.drops.filter(drop=>!removed.has(drop));state.drops.length=0;state.drops.push(...kept);}
 return added.filter(drop=>!removed.has(drop));
}
/** Campaign progress is readable during a daily run but never written. */
export function readOnlyProgress(progress,daily=true){
 if(!daily)return progress;
 return {...progress,complete:()=>false,recordLog:()=>false,recordArtifact:()=>false,persist:()=>true,restoreTransient:()=>false};
}
/** Standard issue for every daily operator: the spec's base medkits and grenades, on the run's throwaway economy. */
export const DAILY_KIT=Object.freeze({medkit:2,grenade:2});
export function issueDailyKit(economy){if(!economy?.state)return economy;Object.assign(economy.state.items,DAILY_KIT);economy.state.grenadeType='frag';return economy;}
/** A daily snapshot must never sit in, or load from, the campaign's manual save slots. */
export function isDailySnapshot(snapshot){return !!(snapshot&&typeof snapshot==='object'&&snapshot.config&&snapshot.config.daily!=null);}
export const DAILY_SAVE_OFF='Manual saves are off during Daily Breach.';
/** Resuming a daily checkpoint on a fresh page after combat started spends the ranked attempt: the resumed run is practice. */
export function resumeDailyAttempt(attempts,day){
 if(!day||!attempts)return {ranked:false};
 const status=attempts.status(day);
 if(status==='combat'){attempts.abandon(day);return {ranked:false,spent:true};}
 return {ranked:status==='fresh'};
}
export function unlockLine(wasUnlocked,nowUnlocked){return !wasUnlocked&&nowUnlocked?DAILY_UNLOCK_LINE:null;}
export const DAILY_UNLOCK_SEEN_KEY='nulldelve.daily.unlockSeen.v1';
/** The one-time unlock line, keyed on a persisted flag: once the daily is unlocked the flag is set,
 * so a later unlocking win (wiped records, a restore) never shows the line again. */
export function takeUnlockLine(storage,wasUnlocked,nowUnlocked){
 if(!nowUnlocked)return null;
 let seen=false;try{seen=storage?.getItem(DAILY_UNLOCK_SEEN_KEY)==='1';}catch{}
 if(seen)return null;
 try{storage?.setItem(DAILY_UNLOCK_SEEN_KEY,'1');}catch{/* Without storage the line can show again on a later unlock. */}
 return unlockLine(wasUnlocked,nowUnlocked);
}
/** The daily day of a snapshot waiting in session storage, so a load keeps the run isolated. */
export function pendingLoadDaily(raw){try{return parseDailyDay(JSON.parse(raw)?.config?.daily??null);}catch{return null;}}
export function dailyMenuStatus({storage,now=Date.now()}={}){
 const day=dayKey(now);
 return {unlocked:dailyUnlocked(storage),challenge:dailyChallenge(day),msLeft:msUntilReset(now),status:createDailyAttempts(storage).status(day)};
}
const TRANSIENT_DROP=new Set(['INVALID_RESULT']);
function accountId(cloud){try{const id=cloud?.getState?.()?.userId;return typeof id==='string'&&id?id:null;}catch{return null;}}
const payload=({day,operation,twist,elapsedMs,kills})=>({day,operation,twist,elapsedMs,kills});
/** Ranked results that could not be sent wait in storage until the next menu open.
 * Each waits under the account that earned it and is only ever sent by that account. */
export function createDailySubmissions(storage,{now=()=>Date.now()}={}){
 storage=compatibleStorage(storage);
 const read=()=>{try{const value=JSON.parse(storage?.getItem(DAILY_PENDING_KEY)||'[]');return Array.isArray(value)?value.filter(entry=>parseDailyDay(entry?.day)):[];}catch{return [];}};
 const write=list=>{try{if(list.length)storage?.setItem(DAILY_PENDING_KEY,JSON.stringify(list));else storage?.removeItem?.(DAILY_PENDING_KEY);}catch{}};
 const fresh=entry=>dayNumber(dayKey(now()))-dayNumber(entry.day)<=1;
 const keep=entry=>write([...read().filter(item=>item.day!==entry.day),entry]);
 const drop=entry=>write(read().filter(item=>item.day!==entry.day));
 async function send(cloud,entry){
  if(!cloud?.submitDailyResult)return {ok:false,queued:true};
  try{const result=await cloud.submitDailyResult(payload(entry));if(result?.ok)return {ok:true};return {ok:false,queued:false,reason:result?.reason??'rejected'};}
  catch(error){return TRANSIENT_DROP.has(error?.code)?{ok:false,queued:false,reason:error.message}:{ok:false,queued:true};}
 }
 let flushing=null;
 return {
  pending:read,
  async submit(cloud,entry){const owned={...payload(entry),userId:accountId(cloud)};const result=await send(cloud,owned);if(result.queued)keep(owned);else drop(owned);return result;},
  flush(cloud){
   if(flushing)return flushing;
   flushing=(async()=>{let sent=0;const user=accountId(cloud);for(const entry of read()){if(!fresh(entry)){drop(entry);continue;}if(!cloud?.submitDailyResult||!user)continue;if(entry.userId!==user){drop(entry);continue;}const result=await send(cloud,entry);if(!result.queued){drop(entry);if(result.ok)sent++;}}return {sent,pending:read().length};})().finally(()=>{flushing=null;});
   return flushing;
  }
 };
}
/** Storage for the run's throwaway profile, progress and skills; nothing reaches the device. */
export function createMemoryStorage(){const values=new Map();return {getItem:key=>values.has(key)?values.get(key):null,setItem:(key,value)=>{values.set(key,String(value));},removeItem:key=>{values.delete(key);},key:index=>[...values.keys()][index]??null,get length(){return values.size;}};}

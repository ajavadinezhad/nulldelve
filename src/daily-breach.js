import {CAMPAIGN_OPERATIONS} from './campaign-operations.js?v=hordetop-r83';
import {completedCampaignOperations} from './operation-records.js?v=hordetop-r83';
import {compatibleStorage} from './storage-compat.js?v=hordetop-r83';
import {createCampaignProgress} from './campaign-progress.js?v=hordetop-r83';
const KEY='nulldelve.daily.v1',DAY_MS=86400e3,KEEP_DAYS=7;
export const DAILY_TWISTS=Object.freeze([
 {id:'blackout',name:'Blackout',rule:'Facility lights fail for 5 seconds every 30 seconds.'},
 {id:'scarce-ammo',name:'Scarce ammo',rule:'Half the reserve ammo and fewer pickups.'},
 {id:'runner-swarm',name:'Runner swarm',rule:'Many workers become runners.'},
 {id:'glass-shell',name:'Glass shell',rule:'You and the roaches both take double damage.'},
 {id:'thick-fog',name:'Thick fog',rule:'Your vision radius shrinks by a third.'},
 {id:'heavy-shells',name:'Heavy shells',rule:'More brutes and sentinels.'},
].map(Object.freeze));
/** UTC YYYY-MM-DD. The day boundary is 00:00 UTC. */
export function dayKey(nowMs){return new Date(nowMs).toISOString().slice(0,10);}
export function dayNumber(key){return Math.floor(Date.parse(key+'T00:00:00Z')/DAY_MS);}
/** Fixed formula; the SQL seed function mirrors it. */
export function dailyChallenge(key){
 // The daily pool stays the original eight operations: the server SQL seed mirrors it.
 const d=dayNumber(key),ops=CAMPAIGN_OPERATIONS.slice(0,8).map(o=>o.id);
 return {day:key,operation:ops[(((5*d+3)%ops.length)+ops.length)%ops.length],twist:DAILY_TWISTS[(((5*d+1)%6)+6)%6].id};
}
export function msUntilReset(nowMs){return (Math.floor(nowMs/DAY_MS)+1)*DAY_MS-nowMs;}
/** Unlocked once Operation 1 is cleared. Campaign progress is what a cloud restore brings back
 * (the per-difficulty records are not in the backup); the records still count for older saves. */
export function dailyUnlocked(storage){
 const first=CAMPAIGN_OPERATIONS[0].id;
 try{if(createCampaignProgress(storage??null).completed().includes(first))return true;}catch{/* Fall back to the records. */}
 return completedCampaignOperations(storage).includes(first);
}
/** Ranked attempt bookkeeping per UTC day: absent=fresh, 'combat'=combat started, 'used'=ranked attempt spent. */
export function createDailyAttempts(storage){
 storage=compatibleStorage(storage);
 const read=()=>{try{const v=JSON.parse(storage?.getItem(KEY)||'{}')?.days;return v&&typeof v==='object'&&!Array.isArray(v)?v:{};}catch{return {};}};
 const write=days=>{const keep=Object.keys(days).sort().slice(-KEEP_DAYS);try{storage?.setItem(KEY,JSON.stringify({days:Object.fromEntries(keep.map(k=>[k,days[k]]))}));}catch{}};
 const set=(day,value)=>{const days=read();days[day]=value;write(days);};
 const state=day=>read()[day];
 return {
  status(day){const s=state(day);return s==='used'?'ranked-used':s==='combat'?'combat':'fresh';},
  markCombat(day){if(!state(day))set(day,'combat');},
  finish(day){if(state(day)==='used')return {ranked:false};set(day,'used');return {ranked:true};},
  abandon(day){if(state(day)==='combat')set(day,'used');},
 };
}

/**
 * A small local crash log. Uncaught errors and rejected promises are kept on this
 * device only (last 20, trimmed), so a player can attach them to "Report an issue".
 * Nothing is sent anywhere by this module.
 */
import {compatibleStorage} from './storage-compat.js?v=hordetop-r83';
export const ERROR_LOG_KEY='nulldelve.errorLog.v1';
const MAX=20,trim=(value,n)=>String(value??'').replace(/[\u0000-\u001f]+/g,' ').slice(0,n);
export function readErrorLog(storage){try{const list=JSON.parse(compatibleStorage(storage)?.getItem(ERROR_LOG_KEY)||'[]');return Array.isArray(list)?list.filter(e=>e&&typeof e.message==='string').slice(-MAX):[];}catch{return [];}}
export function recordError(storage,{message,source='',line=0,stack='',build=''}={},now=Date.now()){
 const entry={t:new Date(now).toISOString(),message:trim(message,300),source:trim(String(source).replace(/^.*\/(src\/)/,'$1').replace(/\?.*$/,''),120),line:Number.isFinite(line)?line:0,stack:trim(stack,600),build:trim(build,40)};
 const list=readErrorLog(storage);const last=list.at(-1);
 if(last&&last.message===entry.message&&last.source===entry.source&&last.line===entry.line){last.count=(last.count??1)+1;last.t=entry.t;}else list.push(entry);
 try{compatibleStorage(storage)?.setItem(ERROR_LOG_KEY,JSON.stringify(list.slice(-MAX)));}catch{}
 return entry;
}
/** Plain-text summary for a bug report body (newest first, short). */
export function errorReportText(storage,limit=5){return readErrorLog(storage).slice(-limit).reverse().map(e=>`${e.t} ${e.build} ${e.source}:${e.line} ${e.message}${e.count>1?` (x${e.count})`:''}`).join('\n');}
/** Install window listeners once. */
export function installErrorLog(win=globalThis,{storage=win.localStorage,build=''}={}){
 if(!win?.addEventListener||win.__nulldelveErrorLog)return false;win.__nulldelveErrorLog=true;
 win.addEventListener('error',event=>{recordError(storage,{message:event.message||event.error?.message||'Script error',source:event.filename,line:event.lineno,stack:event.error?.stack,build});});
 win.addEventListener('unhandledrejection',event=>{const r=event.reason;recordError(storage,{message:'Unhandled: '+(r?.message??String(r)),stack:r?.stack,build});});
 return true;
}

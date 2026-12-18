import {CAMPAIGN_OPERATIONS} from './campaign-operations.js?v=hordetop-r83';
import {compatibleStorage} from './storage-compat.js?v=hordetop-r83';
const KEY='nulldelve.records.v1';
// Keep legacy normal keys readable; alternate puzzle layouts have separate best times.
export function operationRecordKey(config){return config.mission+(config.operation?':'+config.operation:'')+':'+config.difficulty+(config.remix?':remix':'');}
export function createOperationStats(saved={}){return {elapsed:Math.max(0,Number(saved.elapsed)||0),kills:Math.max(0,Number(saved.kills)||0),shots:Math.max(0,Number(saved.shots)||0),medkits:Math.max(0,Number(saved.medkits)||0),grenades:Math.max(0,Number(saved.grenades)||0)};}
export function recordResult(storage,config,stats,won,exploration,stars=0){storage=compatibleStorage(storage);
 const result={...createOperationStats(stats),won:!!won,exploration,mission:config.mission,difficulty:config.difficulty,operation:config.operation??null,remix:!!config.remix};
 // Daily Breach results live on the daily board, never in campaign records.
 if(config.daily){result.daily=config.daily;result.previousBest=null;result.delta=null;result.personalBest=false;return result;}
 let records={};try{records=JSON.parse(storage.getItem(KEY)||'{}')||{};}catch{}
 if(typeof records!=='object'||Array.isArray(records)||records===null)records={};
 const key=operationRecordKey(config),previous=records[key];result.previousBest=Number.isFinite(previous?.elapsed)?previous.elapsed:null;result.delta=result.previousBest===null?null:result.elapsed-result.previousBest;result.personalBest=!!won&&(!previous||result.elapsed<previous.elapsed);
 // Best stars per operation and difficulty are kept even when the time is not a personal best.
 const bestStars=Math.max(Number.isInteger(previous?.stars)?previous.stars:0,won&&Number.isInteger(stars)?Math.max(0,Math.min(3,stars)):0);result.stars=won?Math.max(0,Math.min(3,stars|0)):0;result.newStars=bestStars>(previous?.stars??0);
 if(result.personalBest||result.newStars){records[key]={...(result.personalBest?{elapsed:result.elapsed,kills:result.kills,exploration}:previous),stars:bestStars};try{storage.setItem(KEY,JSON.stringify(records));}catch{}}
 return result;
}
export function formatDuration(seconds){const n=Math.max(0,Math.floor(seconds));return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;}

export function completedCampaignOperations(storage){try{const records=readOperationRecords(storage);return CAMPAIGN_OPERATIONS.map(operation=>operation.id).filter(id=>['easy','normal','hard'].some(d=>[false,true].some(remix=>Number.isFinite(records[operationRecordKey({mission:'campaign',operation:id,difficulty:d,remix})]?.elapsed))));}catch{return [];}}

const campaignOperationIds=new Set(CAMPAIGN_OPERATIONS.map(operation=>operation.id));
function isCampaignRecordKey(key){const parts=key.split(':');if(parts.shift()!=='campaign')return false;if(campaignOperationIds.has(parts[0]))parts.shift();return ['easy','normal','hard'].includes(parts[0])&&(parts.length===1||(parts.length===2&&parts[1]==='remix'));}
export function readOperationRecords(storage){storage=compatibleStorage(storage);try{const value=JSON.parse(storage?.getItem(KEY)||'{}');if(!value||typeof value!=='object'||Array.isArray(value))return {};return Object.fromEntries(Object.entries(value).filter(([key,r])=>isCampaignRecordKey(key)&&Number.isFinite(r?.elapsed)&&r.elapsed>=0));}catch{return {};}}

/** Best stars across difficulties for each campaign operation, and the campaign total. */
export function starTotals(records={}){
 const best={};for(const [key,value] of Object.entries(records&&typeof records==='object'?records:{})){const id=key.split(':')[1],op=key.startsWith('campaign:')?CAMPAIGN_OPERATIONS.find(o=>o.id===id):null;if(!op||!Number.isInteger(value?.stars))continue;best[op.id]=Math.max(best[op.id]??0,Math.max(0,Math.min(3,value.stars)));}
 return {byOperation:best,earned:Object.values(best).reduce((a,b)=>a+b,0),possible:CAMPAIGN_OPERATIONS.length*3};
}

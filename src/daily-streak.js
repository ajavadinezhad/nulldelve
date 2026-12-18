/**
 * Daily Breach rewards and streaks.
 *
 * A Daily run plays on a throwaway profile so its board stays fair, so the reward
 * is written to the real browser storage as pending reward ids. The next normal
 * session pays them into the real profile through the usual one-time cash ledger,
 * so a reward can never be paid twice.
 */
import {compatibleStorage} from './storage-compat.js?v=hordetop-r83';
export const DAILY_STREAK_KEY='nulldelve.dailyStreak.v1';
export const DAILY_REWARD=Object.freeze({coins:60,xp:40});
export const STREAK_REWARD=Object.freeze({every:7,coins:150,xp:120});
const DAY=/^\d{4}-\d{2}-\d{2}$/;
const dayNumber=key=>Math.floor(Date.parse(key+'T00:00:00Z')/86400000);
function read(storage){try{const v=JSON.parse(compatibleStorage(storage)?.getItem(DAILY_STREAK_KEY)||'null');if(v&&typeof v==='object')return {last:DAY.test(v.last)?v.last:null,count:Number.isInteger(v.count)&&v.count>0?Math.min(v.count,10000):0,best:Number.isInteger(v.best)?Math.min(v.best,10000):0,pending:Array.isArray(v.pending)?v.pending.filter(id=>dailyRewardId(id)).slice(-30):[]};}catch{}return {last:null,count:0,best:0,pending:[]};}
function write(storage,state){try{compatibleStorage(storage)?.setItem(DAILY_STREAK_KEY,JSON.stringify(state));}catch{}}
/** Cash-ledger entry for a daily id, or null. */
export function dailyRewardId(id){
 const m=typeof id==='string'&&/^(daily|streak)\.(\d{4}-\d{2}-\d{2})$/.exec(id);if(!m)return null;
 return m[1]==='daily'?{id,amount:DAILY_REWARD.coins,xp:DAILY_REWARD.xp,label:'Daily Breach reward'}:{id,amount:STREAK_REWARD.coins,xp:STREAK_REWARD.xp,label:`${STREAK_REWARD.every}-day streak chest`};
}
export function dailyStreak(storage,today=null){const s=read(storage);if(today&&s.last&&dayNumber(today)-dayNumber(s.last)>1)return {...s,count:0};return s;}
/** A finished Daily on `day`: extends the streak and queues its rewards. Repeat wins the same day change nothing. */
export function recordDailyWin(storage,day){
 if(!DAY.test(day))return null;const s=read(storage);
 if(s.last===day)return {streak:s.count,rewards:[],repeat:true};
 const gap=s.last?dayNumber(day)-dayNumber(s.last):null;if(gap!==null&&gap<0)return {streak:s.count,rewards:[],repeat:true};
 s.count=gap===1?s.count+1:1;s.last=day;s.best=Math.max(s.best,s.count);
 const rewards=['daily.'+day];if(s.count%STREAK_REWARD.every===0)rewards.push('streak.'+day);
 s.pending=[...s.pending,...rewards].slice(-30);write(storage,s);
 return {streak:s.count,rewards,repeat:false};
}
/** Reward ids waiting to be paid into the real profile. */
export function pendingDailyRewards(storage){return read(storage).pending;}
/** Drop one id once the cash ledger has paid it (or reports it already paid). */
export function clearDailyReward(storage,id){const s=read(storage);const next=s.pending.filter(x=>x!==id);if(next.length!==s.pending.length){s.pending=next;write(storage,s);}}

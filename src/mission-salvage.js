import {EXPLORATION_CACHES} from './exploration.js?v=hordetop-r83';
import {chestReward} from './action-rooms.js?v=hordetop-r83';
import {dailyRewardId} from './daily-streak.js?v=hordetop-r83';
import {featureReward} from './features/career.js?v=hordetop-r83';
/** Finite authored exploration coins and first-clear contracts; never random loot. */
export const SALVAGE_CACHES=Object.freeze([
 ['breach','archive',8,14,20],['breach','storage',25,25,25],
 ['command','maintenance',8,57,25],['command','generator',40,48,30],
 ['research','lab',63,6,30],['research','transit',62,58,35],
 ['containment','return',83,34,35],['containment','evac',88,58,40],
 ['nest','core',91,12,40],['nest','uplink',92,50,45],
 ['hospital','pharmacy',119,33,35],['hospital','isolation',139,58,45],
 ['signal','service',241,58,40],['signal','uplink',241,14,45],
 ['freight','arrival',166,59,40],['freight','coldchain',188,14,45],
 ['canteen','lockers',330.5,27,40],['canteen','dock',356,62,45],
 ['dormitory','bunks',399.5,42,45],['dormitory','rec',445,48,50],
 ['office','copy',466,41,45],['office','roof',512,55,50],
].map(([operation,site,x,z,amount])=>Object.freeze({id:`salvage.${operation}.${site}`,operation,x,z,amount,label:'Salvage coins'})));
const PAYOUTS=Object.freeze({breach:45,command:60,research:75,containment:95,nest:120,hospital:150,freight:180,signal:190,canteen:200,dormitory:210,office:225});
export const cacheById=id=>SALVAGE_CACHES.find(cache=>cache.id===id)??null;
export const missionPayout=operation=>Object.prototype.hasOwnProperty.call(PAYOUTS,operation)?PAYOUTS[operation]:0;
export function cashReward(id){const replay=replayReward(id);if(replay)return replay;const daily=dailyRewardId(id);if(daily)return daily;const feature=featureReward(id);if(feature)return feature;const threat=typeof id==='string'&&/^threat\.(breach|command|research|containment|nest|hospital|freight|signal|canteen|dormitory|office)\.([1-5])$/.exec(id);const prestige=typeof id==='string'&&/^prestige\.([1-9][0-9]{0,2})$/.exec(id);if(prestige&&Number(prestige[1])<=200)return {id,amount:75,label:`Rank 10 +${prestige[1]}`};if(threat)return {id,operation:threat[1],amount:60*Number(threat[2])+Math.round(missionPayout(threat[1])*.25),xp:30*Number(threat[2]),label:`Threat ${threat[2]} clear`};const chest=chestReward(id);if(chest)return chest;const cache=cacheById(id)??EXPLORATION_CACHES.find(cache=>cache.id===id);if(cache)return {id:cache.id,operation:cache.operation,amount:cache.amount,label:'Salvage coins'};if(typeof id==='string'&&id.startsWith('contract.')){const operation=id.slice(9),amount=missionPayout(operation);if(amount)return {id,operation,amount,label:'First-clear contract'};}return null;}
export const validEnemyRewardId=id=>typeof id==='string'&&/^kill\.[a-z][a-z0-9-]{0,39}\.(0|[1-9][0-9]{0,3})$/.test(id);
export function normalizeRewardLedger(value){return Object.fromEntries(Object.keys(value&&typeof value==='object'&&!Array.isArray(value)?value:{}).filter(id=>value[id]===true&&(cashReward(id)||validEnemyRewardId(id))).map(id=>[id,true]));}

// Full replays fund a small resupply, not another first-clear windfall. A durable
// per-operation attempt token is required by economy.claimReward before payout.
const REPLAY_PAYOUTS=Object.freeze({breach:30,command:40,research:45,containment:55,nest:65,hospital:75,freight:90,signal:95,canteen:100,dormitory:105,office:110});
export function replayReward(id){
 const match=typeof id==='string'&&/^replay\.(breach|command|research|containment|nest|hospital|freight|signal|canteen|dormitory|office)\.([a-z0-9-]{8,80})$/.exec(id);
 return match?{id,operation:match[1],token:match[2],amount:REPLAY_PAYOUTS[match[1]],label:'Replay resupply'}:null;
}

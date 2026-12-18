import {normalizePlayerIdentity} from './player-identity.js?v=hordetop-r83';
/** Keeps a signed-in player in the game when the account service is unreachable.
 * The last good identity is cached per account so the entry gate can pass offline. */
export const PROFILE_CACHE_KEY='nulldelve.profile.cache.v1';
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,KEEP=4;
/** Network loss, timeouts, 5xx (SERVICE) and 429 (RATE_LIMIT). Expired or revoked sessions are not transient. */
const TRANSIENT=new Set(['NETWORK','TIMEOUT','SERVICE','RATE_LIMIT']);
export function isTransientAccountError(error){return TRANSIENT.has(error?.code);}
function read(storage){try{const value=JSON.parse(storage?.getItem(PROFILE_CACHE_KEY)||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{};}catch{return {};}}
export function rememberProfile(storage,userId,profile){
 const identity=normalizePlayerIdentity(profile);if(!identity||typeof userId!=='string'||!UUID.test(userId))return false;
 const entries=Object.entries(read(storage)).filter(([id])=>id!==userId).slice(-(KEEP-1));
 try{storage?.setItem(PROFILE_CACHE_KEY,JSON.stringify(Object.fromEntries([...entries,[userId,identity]])));return true;}catch{return false;}
}
export function cachedProfile(storage,userId){if(typeof userId!=='string'||!UUID.test(userId))return null;return normalizePlayerIdentity(read(storage)[userId]);}
export function forgetProfiles(storage){try{storage?.removeItem(PROFILE_CACHE_KEY);}catch{}}

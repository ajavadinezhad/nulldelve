/** Preset-only local artwork. User-supplied URLs/HTML never reach the interface. */
export const PLAYER_AVATARS=Object.freeze(['sentinel','specter','vanguard','raven','cipher','ember','warden','nomad']);
export function normalizePlayerIdentity(value){
 if(!value||typeof value!=='object')return null;
 const username=typeof value.username==='string'?value.username.trim().toLowerCase():'',displayName=typeof (value.display_name??value.displayName)==='string'?(value.display_name??value.displayName).trim():'';
 if(!/^[a-z][a-z0-9_]{2,19}$/.test(username)||displayName.length<1||Array.from(displayName).length>24||/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069<>]/.test(displayName)||!PLAYER_AVATARS.includes(value.avatar))return null;
 return {username,displayName,avatar:value.avatar};
}
export function avatarPath(id){return './assets/avatars/'+(PLAYER_AVATARS.includes(id)?id:'sentinel')+'.svg';}
/** An offline guest, or any signed-in account (anonymous guest or Google) with a
 * completed identity, can enter the game. Google is optional and linked later. */
export function operatorAccessReady(state){return state?.offlineGuest===true||!!(state?.configured&&state.signedIn&&state.profileLoaded&&normalizePlayerIdentity(state.profile));}
/** Default identity for a new guest: operator_NNNNNN / OPERATOR-NNNNNN (a million call signs) and a preset avatar. */
export function guestIdentity(random=Math.random){const digits=String(Math.min(999999,Math.max(0,Math.floor(random()*1000000)))).padStart(6,'0');return {username:'operator_'+digits,displayName:'OPERATOR-'+digits,avatar:PLAYER_AVATARS[Math.min(PLAYER_AVATARS.length-1,Math.max(0,Math.floor(random()*PLAYER_AVATARS.length)))]};}
export function shouldShowWelcome(state){return !operatorAccessReady(state);}

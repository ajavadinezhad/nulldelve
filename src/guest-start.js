import {guestIdentity} from './player-identity.js?v=hordetop-r83';
/** Set while a guest plays without a cloud account; the next launch retries quietly. */
export const GUEST_OFFLINE_KEY='nulldelve.guest.offline.v1';
const USERNAME_RETRIES=3;
export function isOfflineGuest(storage){try{return storage?.getItem(GUEST_OFFLINE_KEY)==='1';}catch{return false;}}
/** A signed-out guest is no longer an offline guest; the next Play now starts fresh. */
export function clearOfflineGuest(storage){setOffline(storage,false);}
function setOffline(storage,value){try{if(value)storage?.setItem(GUEST_OFFLINE_KEY,'1');else storage?.removeItem(GUEST_OFFLINE_KEY);}catch{/* Without storage the guest still plays this session. */}}
/** Starts play as a guest: a Supabase anonymous account plus an automatic call sign.
 * Play never waits on the network: any failure leaves an offline guest with local
 * saves and the flag that makes the next launch retry. Never rejects. */
export async function startAsGuest({cloud,storage,random=Math.random,captcha=null}={}){
 try{
  const state=cloud?.getState?.()??{};
  if(!state.configured){setOffline(storage,true);return {ok:true,offline:true,code:'NOT_CONFIGURED'};}
  if(state.signedIn&&!state.anonymous){setOffline(storage,false);return {ok:true,offline:false};}
  // A brand-new anonymous user has no profile yet; an existing guest may already have one.
  if(!state.signedIn){const captchaToken=captcha?await captcha():undefined;await cloud.signInAnonymously(captchaToken===undefined?{}:{captchaToken});}
  else if(!state.profileLoaded)await cloud.fetchProfile();
  if(!cloud.getState().profile){
   for(let attempt=0;;attempt++){
    try{await cloud.saveProfile(guestIdentity(random));break;}
    catch(error){if(error?.code!=='USERNAME_TAKEN'||attempt>=USERNAME_RETRIES)throw error;}
   }
  }
  setOffline(storage,false);return {ok:true,offline:false,profile:cloud.getState().profile};
 }catch(error){setOffline(storage,true);return {ok:true,offline:true,code:typeof error?.code==='string'?error.code:'NETWORK'};}
}
/** Runs on launch for an offline guest; clears the flag once a cloud guest exists. */
export async function retryGuestSignIn({cloud,storage,random=Math.random,captcha=null}={}){
 if(!isOfflineGuest(storage))return {ok:true,offline:false,skipped:true};
 const state=cloud?.getState?.()??{};
 if(state.signedIn&&!state.anonymous){setOffline(storage,false);return {ok:true,offline:false};}
 return startAsGuest({cloud,storage,random,captcha});
}
/** Operations cleared, cash and last played for one side of a link conflict. */
export function saveSummary(payload,fallbackTime=null){
 const completed=payload?.campaign?.completed,credits=Number(payload?.profile?.economy?.credits),time=payload?.checkpoint?.metadata?.time;
 return {cleared:Array.isArray(completed)?completed.length:0,cash:Number.isFinite(credits)?Math.max(0,Math.floor(credits)):0,lastPlayed:typeof time==='string'&&Number.isFinite(Date.parse(time))?time:fallbackTime??null};
}
/** Cloudflare Turnstile, loaded on first use only and only with a site key. */
export function createTurnstileCaptcha(siteKey,{document=globalThis.document,window=globalThis}={}){
 if(typeof siteKey!=='string'||!siteKey.trim())return null;
 let script=null;
 function load(){
  if(window.turnstile)return Promise.resolve(window.turnstile);
  if(!script)script=new Promise((resolve,reject)=>{const node=document.createElement('script');node.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';node.async=true;node.onload=()=>resolve();node.onerror=()=>{script=null;reject(new Error('The security check could not load.'));};document.head.append(node);});
  return script.then(()=>{if(!window.turnstile)throw new Error('The security check could not load.');return window.turnstile;});
 }
 return async function token(){
  const turnstile=await load();
  const host=document.createElement('div');host.className='captcha-host';host.style.position='fixed';host.style.bottom='12px';host.style.right='12px';host.style.zIndex='1000';document.body.append(host);
  return new Promise((resolve,reject)=>{let id=null;const done=fn=>value=>{try{if(id!==null)turnstile.remove?.(id);}catch{}host.remove?.();fn(value);};const timer=setTimeout(done(reject),30000,new Error('The security check timed out.'));
   try{id=turnstile.render(host,{sitekey:siteKey,appearance:'interaction-only',callback:value=>{clearTimeout(timer);done(resolve)(value);},'error-callback':()=>{clearTimeout(timer);done(reject)(new Error('The security check failed.'));}});}catch(error){clearTimeout(timer);done(reject)(error);}
  });
 };
}

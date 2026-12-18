import {saveSummary} from './guest-start.js?v=hordetop-r83';
/** The keep-which-save choice after a guest's Google link hit an account that already exists.
 * It remembers the revision of the Google save the player was shown, so a choice never
 * overwrites a save the player did not see. Progress is never merged. */
export function chooseStage({row,phone,phoneTime=null}){
 return {stage:'choose',phone:saveSummary(phone,phoneTime),...googleSide(row)};
}
/** The Google side of the choice; no save at all is revision 0. */
function googleSide(row){return {google:saveSummary(row?.payload,row?.updated_at??null),googleRevision:row?(Number.isSafeInteger(row.revision)?row.revision:null):0};}
/** Keep this phone's progress: compare-and-swap over exactly the Google save that was shown.
 * If it changed since, nothing is written; the refreshed choice is returned to ask again. */
export async function keepPhoneProgress({cloud,sync,conflict,backup,clearMarker=()=>{}}){
 const expected=conflict?.googleRevision;
 const written=Number.isSafeInteger(expected)?await cloud.writeSave(await backup(),{expectedRevision:expected}):null;
 if(!written?.ok){
  const row=await cloud.fetchSave();
  return {ok:false,conflict:{...conflict,...googleSide(row)},message:"The Google account's save just changed. Check both saves and choose again."};
 }
 sync.bind(written);clearMarker();
 return {ok:true,conflict:null,message:"This phone's progress is now on your Google account."};
}
/** Use the Google account's progress: adopt the cloud save (device progress is archived first).
 * The choice stays pending until the adopt succeeds, so a failure can be retried. */
export async function useGoogleProgress({sync,clearMarker=()=>{}}){
 await sync.useCloud();clearMarker();
 return {ok:true,conflict:null,message:"Playing with the Google account's progress."};
}
/** Sorted-key JSON without the export time: the same progress compares equal after a cloud round trip. */
function canonical(value){
 if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';
 if(value&&typeof value==='object')return '{'+Object.keys(value).filter(key=>key!=='createdAt').sort().map(key=>JSON.stringify(key)+':'+canonical(value[key])).join(',')+'}';
 return JSON.stringify(value)??'null';
}
/** An offline guest who signs into a Google account that already has a save: when this device has
 * progress of its own and the saves differ, ask which to keep (never a silent adopt). */
export function offlineGuestChoice({row,phone,phoneTime=null}){
 if(!row||!phone)return null;
 const local=saveSummary(phone).cleared>0||!!phone.checkpoint;
 if(!local||canonical(phone)===canonical(row.payload))return null;
 return chooseStage({row,phone,phoneTime});
}
export const LINK_UNSAVED="Reach a safe spot first: this run can't be saved during combat, and linking Google leaves the game for a moment.";
export const LINK_DAILY_MID_RUN='Linking Google leaves the game and ends this ranked attempt. Finish the run, then link Google from the menu.';
/** Linking Google navigates away: save the campaign run first; a daily run is never left mid-attempt. */
export function prepareGoogleLink({midRun=false,daily=false,saveCheckpoint=()=>false}={}){
 if(!midRun)return {ok:true};
 if(daily)return {ok:false,message:LINK_DAILY_MID_RUN};
 return saveCheckpoint()?{ok:true}:{ok:false,message:LINK_UNSAVED};
}

import {PLAYER_AVATARS,avatarPath} from './player-identity.js?v=hordetop-r83';
const el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
/** Account actions live inside the existing scrollable, focus-trapped menu. */
const when=value=>{if(!value)return 'Never';const date=new Date(value);return Number.isNaN(date.getTime())?'Unknown':date.toLocaleString(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});};
/** The link-conflict choice: both saves side by side, two buttons, never a merge. */
function renderLinkConflict(panel,conflict,action){
 if(conflict.stage!=='choose'){
  panel.append(el('h3','That Google account already has an operator'));
  panel.append(el('p','Sign in to it to compare both saves. Nothing is merged or replaced until you choose.'));
  action('Sign in to compare','conflict-signin').className='menu-button primary';action('Stay a guest','conflict-cancel');return;
 }
 panel.append(el('h3','Choose which progress to keep'));
 const sides=el('div');sides.className='link-conflict-sides';
 for(const [title,side]of [['This phone',conflict.phone],['Google account',conflict.google]]){const card=el('section');card.className='account-card link-conflict-side';card.append(el('h4',title));const list=el('dl');for(const [label,value]of [['Operations cleared',String(side?.cleared??0)],['Cash',String(side?.cash??0)],['Last played',when(side?.lastPlayed)]])list.append(el('dt',label),el('dd',value));card.append(list);sides.append(card);}
 panel.append(sides,el('p','The other save is replaced. Progress is never merged.'));
 action("Keep this phone's progress",'conflict-keep-phone').className='menu-button primary';action("Use the Google account's progress",'conflict-use-google').className='menu-button primary';
}
export function renderAccount(host,{state={},draft={},onAction=()=>{}}={}){
 // Anonymous guests and Google users count as signed in; email-only sessions do not.
 const signedIn=state.signedIn&&(!state.requireGoogle||state.googleVerified||state.anonymous);
 const panel=el('section');panel.className='account-panel';panel.setAttribute('aria-label','Account and cloud progress');host.append(panel);
 const p=(text,group=panel)=>group.append(el('p',text));
 const action=(text,id,disabled=false,data={},group=panel)=>{const b=el('button',text);b.type='button';b.className='menu-button secondary';b.disabled=disabled||!!state.pending;b.onclick=()=>onAction(id,{email:draft.email??'',code:draft.code??'',...data});group.append(b);return b;};
 if(state.linkConflict){renderLinkConflict(panel,state.linkConflict,(text,id)=>action(text,id));return;}
 const guest=signedIn&&state.anonymous&&!state.googleVerified;
 // Signing out of an anonymous account makes it unreachable, so guests confirm first.
 const signOut=(group=panel)=>{if(!guest)return action('Sign out','signout',false,{},group);if(!draft.signOutConfirm)return action('Sign out','confirm-signout',false,{},group);const box=el('div');box.className='account-signout-confirm';box.setAttribute('role','alert');box.append(el('p','Signing out of a guest account loses its cloud progress. Link Google first to keep it.'));action('Sign out','signout',false,{},box).className='menu-button danger';action('Cancel','cancel-signout',false,{},box);group.append(box);return box;};
 if(state.checking){const loading=el('p','Checking your account…');loading.setAttribute('role','status');panel.append(loading);return;}
 if(!signedIn||!state.profile)panel.append(el('h3',!state.configured?'Account':!signedIn?'Welcome to Nulldelve':'Create your operator'));
 if(state.connectionError){p(state.connectionError);action('Retry connection','reconnect').className='menu-button primary';signOut();return;}
 if(!state.configured&&state.offlineGuest){p('Guest operator · progress saved on this device. Cloud backup starts when you are online.');action('Retry connection','reconnect');return;}
 if(!state.configured){p(state.requireGoogle?'Play now on this device. Sign-in and cloud saves connect when you are online.':'Cloud saves are not available in this build. Your checkpoints stay on this device.');if(state.requireGoogle){action('Play now','guest').className='menu-button primary';action('Retry connection','reconnect');}return;}
 if(!signedIn){
  p(state.offlineGuest?'Guest operator · progress saved on this device.':state.requireGoogle?'Play now. Link Google any time to keep your progress safe.':'Your operator. Your progress.');
  if(state.status&&state.status!=='Sign in to sync your progress.'&&state.status!=='Sign in with Google to continue.')p(state.status);
  if(!state.offlineGuest)action('Play now','guest').className='menu-button primary';
  action('Continue with Google','google');
  p('Google handles sign-in. We never ask for your Google password.');
  const privacy=el('a','Privacy policy');privacy.href='privacy.html';privacy.target='_blank';privacy.rel='noopener noreferrer';panel.append(privacy);
 }else{
  if(state.profileLoaded===false){p('Could not load your operator.');action('Retry connection','reconnect');signOut();return;}
  if(state.profileLoaded===true&&(!state.profile||draft.editProfile)){
   if(state.profile)panel.append(el('h4','Edit operator'));
   const form=el('form');form.className='account-form identity-form';
   const input=(label,key,max)=>{const wrapper=el('label',label),field=el('input');field.type='text';field.required=true;field.maxLength=max;field.value=draft[key]??state.profile?.[key]??'';field.autocomplete=key==='username'?'username':'nickname';field.oninput=()=>draft[key]=field.value;wrapper.append(field);form.append(wrapper);return field;};
   const username=input('Username','username',20);username.minLength=3;username.pattern='[a-zA-Z][a-zA-Z0-9_]{2,19}';username.setAttribute('aria-describedby','username-help');const help=el('small','3–20 letters, numbers or underscores. Starts with a letter.');help.id='username-help';form.append(help);
   const display=input('Display name','displayName',48);draft.avatar=draft.avatar??state.profile?.avatar??PLAYER_AVATARS[0];
   const avatars=el('fieldset'),legend=el('legend','Choose an avatar'),grid=el('div');grid.className='avatar-grid';avatars.append(legend,grid);const buttons=[];
   for(const id of PLAYER_AVATARS){const choice=el('button');choice.type='button';choice.className='avatar-option';choice.setAttribute('aria-label',id[0].toUpperCase()+id.slice(1));choice.setAttribute('aria-pressed',String(draft.avatar===id));const image=el('img');image.src=avatarPath(id);image.alt='';image.width=56;image.height=56;choice.append(image);choice.onclick=()=>{draft.avatar=id;for(const [key,node]of buttons)node.setAttribute('aria-pressed',String(key===id));};choice.disabled=!!state.pending;buttons.push([id,choice]);grid.append(choice);}form.append(avatars);
   const save=el('button',state.profile?'Save operator':'Enter Nulldelve');save.type='submit';save.className='menu-button primary';save.disabled=!!state.pending;form.append(save);form.onsubmit=event=>{event.preventDefault();if(form.reportValidity&&!form.reportValidity())return;onAction('profile',{username:username.value,displayName:display.value,avatar:draft.avatar});};panel.append(form);signOut();return;
  }
  panel.className+=' account-overview';
  const profile=el('div');profile.className='account-card account-identity';
  if(state.profile){
   const card=el('div');card.className='operator-card';
   const avatar=el('img');avatar.src=avatarPath(state.profile.avatar);avatar.alt='';avatar.width=56;avatar.height=56;
   const names=el('div');names.append(el('strong',state.profile.displayName),el('small','@'+state.profile.username));card.append(avatar,names);profile.append(card);
   action('Edit operator','edit-profile',false,{},profile);
  }
  panel.append(profile);
  const cloud=el('section');cloud.className='account-card account-cloud';
  cloud.append(el('h3','Cloud save'));
  panel.append(cloud);
  p(state.pending?'Syncing your progress…':state.lastSaved?'Checkpoint saved to cloud.':'Checkpoints save automatically when online.',cloud);
  if(state.error){const message=el('p',state.error);message.setAttribute('role','status');cloud.append(message);action('Reconnect cloud saves','reconnect',false,{},cloud);}
  const recoveries=Array.isArray(state.recoveries)?state.recoveries:[];
  if(recoveries.length){
   const recovery=el('details'),summary=el('summary','Recover earlier progress');if(draft.recoveryConfirm)recovery.open=true;recovery.append(summary,el('p','Restore a protected checkpoint from this device. It will become your current progress and sync automatically.'));
   for(const saved of recoveries){
    const stamp=new Date(saved.createdAt),label=Number.isFinite(stamp.getTime())?stamp.toLocaleString():'Earlier checkpoint';
    const confirmed=draft.recoveryConfirm===saved.id;
    const button=el('button',confirmed?'Confirm restore and sync':label);button.type='button';button.className='menu-button secondary';button.disabled=!!state.pending;
    button.onclick=()=>onAction(confirmed?'restore-recovery':'confirm-recovery',{id:saved.id});recovery.append(button);
   }
   cloud.append(recovery);
  }
  const settings=el('section');settings.className='account-card account-settings';
  const account=el('div');account.className='account-signin';
  const identity=el('div');
  if(guest){identity.append(el('h3','Guest operator'),el('p','Progress saved to this device and the cloud while you stay signed in.'));account.append(identity);action('Link Google','link-google',false,{},account).className='menu-button primary';}
  else{identity.append(el('h3','Google account'),el('p',state.email??'Signed in'));account.append(identity);}
  signOut(account);
  settings.append(account);
  panel.append(settings);
  const deletion=el('details'),summary=el('summary','Delete account');deletion.className='account-deletion';const body=el('div');body.className='account-deletion-body';body.append(el('p','Permanently deletes your account and cloud progress. The local checkpoint stays on this device.'));
  const confirm=el('input');confirm.placeholder='Type DELETE';confirm.setAttribute('aria-label','Type DELETE to confirm account deletion');confirm.autocomplete='off';const remove=el('button','Permanently delete account');remove.type='button';remove.className='menu-button secondary account-delete-action';remove.disabled=true;confirm.oninput=()=>remove.disabled=confirm.value!=='DELETE'||!!state.pending;remove.onclick=()=>onAction('delete');body.append(confirm,remove);deletion.append(summary,body);settings.append(deletion);
 }
}

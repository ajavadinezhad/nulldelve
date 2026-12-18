import {perkInfo,perkPartner} from './run-perks.js?v=hordetop-r83';
/** "Pick 1 of 3" overlay. Big icons, one short line each; keys 1-3 or a tap choose. */
export function createPerkPicker({parent=document.body,onChoose=()=>{}}={}){
 const root=document.createElement('div');root.id='perk-pick';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','perk-pick-title');
 root.innerHTML='<div class="perk-panel"><h2 id="perk-pick-title">ROOM CLEARED · PICK ONE</h2><p>Lasts until this operation ends.</p><div class="perk-cards"></div></div>';
 parent.append(root);
 const cards=root.querySelector('.perk-cards');let options=[];
 function choose(index){const id=options[index];if(!id)return false;close();onChoose(id);return true;}
 function open(ids=[]){
  options=ids.filter(id=>perkInfo(id)).slice(0,3);if(!options.length)return false;
  cards.replaceChildren(...options.map((id,index)=>{const info=perkInfo(id),button=document.createElement('button');button.type='button';button.className='perk-card';button.dataset.perk=id;
   const icon=document.createElement('span');icon.className='perk-icon';icon.setAttribute('aria-hidden','true');icon.textContent=info.icon;
   const name=document.createElement('b');name.textContent=info.name;const text=document.createElement('small');text.textContent=info.text;const key=document.createElement('kbd');key.textContent=String(index+1);
   button.append(key,icon,name,text);if(info.evolution)button.classList.add('perk-evolved');else{const pair=perkPartner(id);if(pair){const hint=document.createElement('em');hint.className='perk-pair';hint.textContent=`+ ${pair.partner.name} → ${pair.evolution.name}`;button.append(hint);}}button.setAttribute('aria-label',`${info.name}: ${info.text}`);button.onclick=()=>choose(index);return button;}));
  root.hidden=false;cards.querySelector('button')?.focus({preventScroll:true});return true;
 }
 function close(){root.hidden=true;options=[];}
 /** Returns true when the key was used by the picker. */
 function handleKey(code){if(root.hidden)return false;const match=/^(?:Digit|Numpad)([1-3])$/.exec(code);if(match)return choose(Number(match[1])-1)||true;return code!=='Escape';}
 return {open,close,choose,handleKey,isOpen:()=>!root.hidden,get options(){return [...options];}};
}

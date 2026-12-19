/**
 * Picked-perk strip on the HUD. Each chip shows the perk's icon and a short
 * plain label of what it does (same caption as its pick card), so it reads
 * without hovering. Tapping a chip explains it in full. Chips flash when the
 * perk actually fires (a heal, a burst, a bounce), so players see it working.
 */
import {perkInfo,PERK_EVOLUTIONS} from './run-perks.js?v=gunswap-r95';
import {PERK_PREVIEWS} from './perk-preview.js?v=gunswap-r95';

/** Short caption for a chip, e.g. "+20% FIRE RATE". */
export function perkChipLabel(id){return PERK_PREVIEWS[id]?.[1]?.label??perkInfo(id)?.name?.toUpperCase()??'';}
/** Owned perks to show: an evolution replaces the two perks it grew from. */
export function visiblePerks(owned=[]){const have=new Set(owned),hidden=new Set();for(const e of PERK_EVOLUTIONS)if(have.has(e.id))e.from.forEach(id=>hidden.add(id));return owned.filter(id=>perkInfo(id)&&!hidden.has(id));}

export function renderPerkHud(node,owned,{onExplain=()=>{}}={}){
 if(!node)return;const ids=visiblePerks(owned),key=ids.join(',');node.hidden=!ids.length;if(node.dataset.perks===key)return;node.dataset.perks=key;
 node.replaceChildren(...ids.map(id=>{const info=perkInfo(id),chip=document.createElement('div');chip.className='perk-chip';chip.setAttribute('role','button');chip.tabIndex=-1;chip.dataset.perk=id;if(info.evolution)chip.classList.add('perk-chip-evolved');if(info.rare)chip.classList.add('perk-chip-rare');
  const icon=document.createElement('i');icon.setAttribute('aria-hidden','true');icon.textContent=info.icon;const label=document.createElement('em');label.textContent=perkChipLabel(id);const count=document.createElement('b');count.className='perk-chip-count';count.hidden=true;
  chip.append(icon,label,count);chip.setAttribute('aria-label',`${info.name}: ${info.text}`);chip.title=`${info.name}: ${info.text}`;
  chip.addEventListener('pointerdown',event=>event.stopPropagation());chip.onclick=event=>{event.stopPropagation();onExplain(info);pingPerk(node,id);};return chip;}));
}
/** Flash the chip of whichever listed perk is owned and shown. */
export function pingPerk(node,...ids){if(!node||node.hidden)return;for(const id of ids){const chip=node.querySelector(`[data-perk="${id}"]`);if(!chip)continue;chip.classList.remove('perk-chip-fired');void chip.offsetWidth;chip.classList.add('perk-chip-fired');clearTimeout(chip._fired);chip._fired=setTimeout(()=>chip.classList.remove('perk-chip-fired'),520);return;}}
/** Shot counter on Blast slugs / Demolition chips: "3/5" until the next explosive shot. */
export function setPerkCount(node,id,text){const chip=node?.querySelector(`[data-perk="${id}"] .perk-chip-count`);if(!chip)return;chip.hidden=!text;if(chip.textContent!==text)chip.textContent=text;}

import {CAMPAIGN_OPERATIONS,isCampaignOperationUnlocked} from './campaign-operations.js?v=hordetop-r83';
const NS='http://www.w3.org/2000/svg';
function svgNode(tag,attributes={},parent){const node=document.createElementNS(NS,tag);for(const [key,value] of Object.entries(attributes))node.setAttribute(key,String(value));parent?.append(node);return node;}
/** 24×24 stroke icons, one per operation, so the strip reads at a glance without text. */
const OPERATION_ICONS={
 breach:'M6 21V4h12v17M3 21h18M14 12h1.5',
 command:'M12 3v18M7 21h10M9 21l3-10 3 10M8 7a5.6 5.6 0 0 1 8 0M5.5 4.5a9 9 0 0 1 13 0',
 research:'M9 3h6M10 3v6l-5.5 10A1.4 1.4 0 0 0 5.7 21h12.6a1.4 1.4 0 0 0 1.2-2L14 9V3M7.5 15h9',
 containment:'M6 6a6 2.5 0 0 0 12 0a6 2.5 0 0 0-12 0v12a6 2.5 0 0 0 12 0V6M6 12a6 2.5 0 0 0 12 0',
 nest:'M3 14c0 4 4 6 9 6s9-2 9-6M3 14h18M8 14a2.5 3 0 0 1 5 0M12 14a2.5 3.5 0 0 1 5 0M6 11l-2-3M18 11l2-3',
 hospital:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
 freight:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10M7.5 5l9 4',
 signal:'M12 11v10M8 21h8M8.5 7.5a5 5 0 0 0 0 7M15.5 7.5a5 5 0 0 1 0 7M5.5 4.5a9 9 0 0 0 0 13M18.5 4.5a9 9 0 0 1 0 13',
 canteen:'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2 1-3 4-3 8h3',
 dormitory:'M3 6v15M3 16h18v5M3 12h18v4M6 12V9h5v3',
 office:'M3 10h18M5 10v11M19 10v11M8 10V4h8v6M10 14h4'
};
/** Operation picker: one square tile per operation in campaign order. Locked tiles keep no name. */
export function createCampaignMap({selected,onSelect,completed=[]}){
 const root=document.createElement('section');root.className='campaign-strip';root.setAttribute('aria-label','Facility Descent operations');
 const tiles=[];
 for(const [index,op] of CAMPAIGN_OPERATIONS.entries()){
  const unlocked=isCampaignOperationUnlocked(op.id,completed),done=completed.includes(op.id);
  const control=document.createElement('button');control.disabled=!unlocked;control.type='button';
  control.className='campaign-tile'+(selected===op.id?' selected':'')+(done?' completed':'')+(!unlocked?' locked':'');
  control.dataset.focusKey='operation-'+op.id;
  control.title=!unlocked?`Complete ${CAMPAIGN_OPERATIONS[index-1]?.name??'the previous operation'} to unlock`:done?'Completed · replay available':'Ready to deploy';
  control.setAttribute('aria-label',`${op.name}${!unlocked?', locked: complete the previous operation':done?', completed':''}`);
  if(selected===op.id)control.setAttribute('aria-current','true');
  const number=document.createElement('span');number.className='campaign-tile-number';number.textContent=String(index+1).padStart(2,'0');
  const icon=svgNode('svg',{class:'campaign-tile-icon',viewBox:'0 0 24 24','aria-hidden':'true'});
  svgNode('path',{d:!unlocked?'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5zM12 15v2':OPERATION_ICONS[op.id]??OPERATION_ICONS.breach},icon);
  control.append(number,icon);
  if(unlocked){const label=document.createElement('span');label.className='campaign-tile-name';label.textContent=op.name;control.append(label);}
  if(done){const check=svgNode('svg',{class:'campaign-tile-check',viewBox:'0 0 24 24','aria-hidden':'true'});svgNode('path',{d:'M5 12.5l4.5 4.5L19 7'},check);control.append(check);}
  control.onclick=()=>onSelect(op.id);root.append(control);tiles.push(control);
 }
 // Arrow keys walk the strip like a carousel; locked tiles are skipped.
 root.onkeydown=event=>{
  const keys={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1};if(!(event.key in keys)&&event.key!=='Home'&&event.key!=='End')return;
  const open=tiles.filter(tile=>!tile.disabled),at=open.indexOf(document.activeElement);if(at<0)return;
  const next=event.key==='Home'?0:event.key==='End'?open.length-1:Math.max(0,Math.min(open.length-1,at+keys[event.key]));
  event.preventDefault();open[next].focus();open[next].scrollIntoView?.({block:'nearest',inline:'nearest'});
 };
 // When the strip scrolls sideways (phones), bring the selected tile into view once laid out.
 globalThis.requestAnimationFrame?.(()=>{const tile=tiles.find(node=>node.classList?.contains('selected'));if(!tile||root.scrollWidth<=root.clientWidth)return;root.scrollLeft=Math.max(0,tile.offsetLeft-(root.clientWidth-tile.offsetWidth)/2);});
 return root;
}

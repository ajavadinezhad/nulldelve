/**
 * "Swap guns?" card for weapon cases on the floor.
 *
 * Stepping on a weapon case no longer swaps silently: the run pauses and this card shows a
 * picture of the gun in your second slot beside a picture of the gun in the case, with
 * damage, magazine and fire rate side by side. SWAP takes the new gun (your old field gun
 * is left on the floor so you can change your mind); KEEP MINE leaves the case where it is.
 * Keys: E / Enter / 1 swap, Esc / 2 keep. Tap or click the buttons on a phone.
 */
const CSS=`
#gun-swap{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:#0b0b0acc;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));font-family:var(--hz-body,'Barlow Condensed',sans-serif);color:#f6f4ee}
#gun-swap[hidden]{display:none}
#gun-swap .gs-panel{width:min(720px,100%);background:#141310;border:3px solid #000;box-shadow:8px 8px 0 #000;position:relative;padding:18px 18px 16px;animation:gs-in .22s ease-out}
#gun-swap .gs-panel::before{content:'';position:absolute;left:0;right:0;top:0;height:10px;background:repeating-linear-gradient(-45deg,#ffc400 0 14px,#000 14px 28px)}
#gun-swap h2{margin:6px 0 2px;font:400 40px/1 var(--hz-display,'Bebas Neue',Impact,sans-serif);letter-spacing:.05em;color:#ffc400;text-shadow:3px 3px 0 #000;text-align:center}
#gun-swap .gs-sub{margin:0 0 12px;text-align:center;font:600 15px/1.2 var(--hz-body,'Barlow Condensed',sans-serif);letter-spacing:.08em;text-transform:uppercase;color:#b5afa2}
#gun-swap .gs-row{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:stretch}
#gun-swap .gs-gun{background:#1f1d19;border:2px solid #000;box-shadow:4px 4px 0 #000;padding:8px 10px 10px;display:flex;flex-direction:column;gap:6px;min-width:0}
#gun-swap .gs-gun.gs-new{border-top:6px solid #ffc400;background:#26231c}
#gun-swap .gs-gun.gs-old{border-top:6px solid #5d5a52}
#gun-swap .gs-tag{font:800 13px/1 var(--hz-body,'Barlow Condensed',sans-serif);letter-spacing:.14em;color:#8d887b}
#gun-swap .gs-new .gs-tag{color:#ffc400}
#gun-swap .gs-pic{height:86px;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at center,#3a352a 0,#1a1814 70%);border:1px solid #000}
#gun-swap .gs-pic img{max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(3px 3px 0 #000)}
#gun-swap .gs-old .gs-pic img{filter:grayscale(.55) brightness(.85) drop-shadow(3px 3px 0 #000)}
#gun-swap .gs-name{font:400 24px/1 var(--hz-display,'Bebas Neue',Impact,sans-serif);letter-spacing:.04em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#gun-swap .gs-stats{display:grid;gap:4px}
#gun-swap .gs-stat{display:grid;grid-template-columns:42px 1fr 34px;gap:6px;align-items:center;font:600 13px/1 var(--hz-body,'Barlow Condensed',sans-serif);letter-spacing:.06em;color:#b5afa2}
#gun-swap .gs-bar{height:8px;background:#000;position:relative}
#gun-swap .gs-bar i{position:absolute;left:0;top:0;bottom:0;background:#8d887b}
#gun-swap .gs-new .gs-bar i{background:#ffc400}
#gun-swap .gs-stat b{text-align:right;color:#f6f4ee;font-weight:800}
#gun-swap .gs-stat b.up{color:#7ee081}#gun-swap .gs-stat b.down{color:#ff6b5b}
#gun-swap .gs-arrow{align-self:center;font:400 46px/1 var(--hz-display,'Bebas Neue',Impact,sans-serif);color:#ffc400;text-shadow:3px 3px 0 #000}
#gun-swap .gs-actions{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}
#gun-swap .gs-actions button{min-height:52px;border:2px solid #000;box-shadow:4px 4px 0 #000;font:400 28px/1 var(--hz-display,'Bebas Neue',Impact,sans-serif);letter-spacing:.06em;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:10px;border-radius:0}
#gun-swap .gs-yes{background:#ffc400;color:#000}
#gun-swap .gs-no{background:#2a2823;color:#f6f4ee}
#gun-swap .gs-actions button:focus-visible{outline:3px solid #fff;outline-offset:2px}
#gun-swap .gs-actions button:active{transform:translate(2px,2px);box-shadow:2px 2px 0 #000}
#gun-swap kbd{font:800 13px/1 var(--hz-body,'Barlow Condensed',sans-serif);padding:3px 6px;border:2px solid currentColor;opacity:.75}
@media (pointer:coarse){#gun-swap kbd{display:none}}
@media (max-height:430px){#gun-swap .gs-panel{padding:14px 12px 10px}#gun-swap h2{font-size:30px}#gun-swap .gs-sub{margin-bottom:8px;font-size:13px}#gun-swap .gs-pic{height:60px}#gun-swap .gs-name{font-size:20px}#gun-swap .gs-actions{margin-top:10px}#gun-swap .gs-actions button{min-height:46px;font-size:24px}}
@keyframes gs-in{from{transform:translateY(14px) scale(.97);opacity:0}to{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){#gun-swap .gs-panel{animation:none}}
`;
/** Numbers shown on the card, from a weapon's stats. */
export function gunSwapStats(gun){
 const damage=Math.round(((gun?.baseDamage??gun?.damage??1)*(gun?.pellets??1))*10)/10;
 const rate=Math.round(10/Math.max(.05,gun?.interval??.2))/10;
 return {damage,mag:gun?.capacity??0,rate};
}
const STAT_ROWS=[['damage','DMG'],['mag','MAG'],['rate','RATE']];
export function createGunSwap({parent=document.body,thumbnail=()=>'',onSwap=()=>{},onKeep=()=>{}}={}){
 if(!document.getElementById('gun-swap-style')){const style=document.createElement('style');style.id='gun-swap-style';style.textContent=CSS;document.head.append(style);}
 const root=document.createElement('div');root.id='gun-swap';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','gun-swap-title');
 root.innerHTML='<div class="gs-panel"><h2 id="gun-swap-title">SWAP GUNS?</h2><p class="gs-sub">New gun found on the floor</p><div class="gs-row"><div class="gs-gun gs-old"></div><div class="gs-arrow" aria-hidden="true">&#9654;</div><div class="gs-gun gs-new"></div></div><div class="gs-actions"><button type="button" class="gs-yes">SWAP <kbd>E</kbd></button><button type="button" class="gs-no">KEEP MINE <kbd>ESC</kbd></button></div></div>';
 parent.append(root);
 const oldCard=root.querySelector('.gs-old'),newCard=root.querySelector('.gs-new'),yes=root.querySelector('.gs-yes'),no=root.querySelector('.gs-no');
 let pending=null;
 function fill(card,tag,gun,stats,compare){
  card.replaceChildren();
  const label=document.createElement('span');label.className='gs-tag';label.textContent=tag;
  const pic=document.createElement('div');pic.className='gs-pic';const src=thumbnail(gun.model);if(src){const img=document.createElement('img');img.src=src;img.alt=gun.name;pic.append(img);}
  const name=document.createElement('div');name.className='gs-name';name.textContent=gun.name;
  const list=document.createElement('div');list.className='gs-stats';
  for(const [key,text] of STAT_ROWS){
   const row=document.createElement('div');row.className='gs-stat';const k=document.createElement('span');k.textContent=text;
   const bar=document.createElement('span');bar.className='gs-bar';const fillBar=document.createElement('i');
   const top=Math.max(stats[key],compare[key],.001);fillBar.style.width=`${Math.round(stats[key]/top*100)}%`;bar.append(fillBar);
   const value=document.createElement('b');value.textContent=String(stats[key]);
   if(tag==='NEW'&&stats[key]!==compare[key])value.className=stats[key]>compare[key]?'up':'down';
   row.append(k,bar,value);list.append(row);
  }
  card.append(label,pic,name,list);
 }
 function open(current,next,data=null){
  pending=data;const a=gunSwapStats(current),b=gunSwapStats(next);
  fill(oldCard,'YOURS',current,a,b);fill(newCard,'NEW',next,b,a);
  root.querySelector('.gs-sub').textContent=current.field?'Your old gun stays on the floor':'Field guns last until this operation ends';
  root.hidden=false;yes.focus({preventScroll:true});return true;
 }
 function close(){root.hidden=true;const data=pending;pending=null;return data;}
 function swap(){if(root.hidden)return false;onSwap(close());return true;}
 function keep(){if(root.hidden)return false;onKeep(close());return true;}
 yes.onclick=swap;no.onclick=keep;
 /** Returns true when the key belongs to the card (so the game ignores it). */
 function handleKey(code,interactCode){
  if(root.hidden)return false;
  if(code==='Enter'||code==='NumpadEnter'||code==='Digit1'||code==='Numpad1'||code===interactCode)return swap();
  if(code==='Escape'||code==='Digit2'||code==='Numpad2'||code==='Backspace')return keep();
  return true;
 }
 return {open,close,swap,keep,handleKey,isOpen:()=>!root.hidden};
}

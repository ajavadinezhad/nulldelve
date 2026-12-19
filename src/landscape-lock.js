// Phones play sideways and full screen. Android app: the manifest locks landscape and
// MainActivity hides the system bars. Browser: upright phones get a "turn your phone"
// card; sideways phones outside full screen get a "tap to play full screen" card that
// enters full screen and locks landscape. Leaving full screen brings the card back.
// Where full screen can't work (iPhone Safari, a frame that blocks it) the card offers
// the next best thing once per session. Each card pauses the run (window blur).
const COARSE=matchMedia('(pointer:coarse)');
const PORTRAIT=matchMedia('(orientation:portrait)');
const STANDALONE=matchMedia('(display-mode:fullscreen), (display-mode:standalone)');
// The Android app is already full screen and locked sideways by its manifest.
const NATIVE_APP=location.hostname==='appassets.androidplatform.net'||typeof window.NulldelveNative!=='undefined';
const isPhone=()=>!NATIVE_APP&&COARSE.matches&&Math.min(screen.width,screen.height)<=600;
const inFrame=(()=>{try{return window.top!==window;}catch{return true;}})();
const fsElement=()=>document.fullscreenElement||document.webkitFullscreenElement||null;
const fsAvailable=()=>!!(document.fullscreenEnabled||document.webkitFullscreenEnabled);
const SKIP='nulldelve.fullscreenSkip';
let fsFailed=false;
const skipped=()=>{try{return sessionStorage.getItem(SKIP)==='1';}catch{return false;}};
const skip=()=>{try{sessionStorage.setItem(SKIP,'1');}catch{}update();};

const css=`#rotate-phone{position:fixed;inset:0;z-index:2147483000;display:none;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#0b0b0a;color:#f4efe2;font-family:'Bebas Neue',Impact,sans-serif;text-align:center;padding:20px;touch-action:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
#rotate-phone.show{display:flex}
#rotate-phone svg{width:120px;height:120px}
#rotate-phone[data-mode=fullscreen] svg{width:96px;height:96px}
#rotate-phone .phone{transform-origin:60px 60px;animation:rotate-phone-turn 2.2s ease-in-out infinite}
#rotate-phone .grow{transform-origin:60px 60px;animation:rotate-phone-grow 1.6s ease-in-out infinite}
#rotate-phone h2{margin:0;font-weight:400;font-size:40px;letter-spacing:.06em;line-height:1}
#rotate-phone h2 span{color:#ffc400}
#rotate-phone p{margin:0;font-family:system-ui,sans-serif;font-size:15px;opacity:.75;max-width:420px}
#rotate-phone .row{display:flex;gap:14px;flex-wrap:wrap;justify-content:center}
#rotate-phone button{font-family:inherit;font-size:24px;letter-spacing:.06em;background:#ffc400;color:#0b0b0a;border:2px solid #000;border-radius:0;box-shadow:4px 4px 0 #000;padding:8px 22px;cursor:pointer}
#rotate-phone button.ghost{background:transparent;color:#f4efe2;border-color:#f4efe2;box-shadow:none}
@keyframes rotate-phone-turn{0%,20%{transform:rotate(0)}55%,85%{transform:rotate(-90deg)}100%{transform:rotate(0)}}
@keyframes rotate-phone-grow{0%,100%{transform:scale(.82)}50%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){#rotate-phone .phone{animation:none;transform:rotate(-90deg)}#rotate-phone .grow{animation:none}}`;
const ROTATE=`<svg viewBox="0 0 120 120" aria-hidden="true"><path d="M28 96a44 44 0 0 1 0-72" fill="none" stroke="#ffc400" stroke-width="5" stroke-linecap="round"/><path d="M18 30l10-8 4 12" fill="none" stroke="#ffc400" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><g class="phone"><rect x="42" y="22" width="36" height="76" rx="7" fill="#1c1c19" stroke="#f4efe2" stroke-width="5"/><circle cx="60" cy="88" r="3.5" fill="#f4efe2"/></g></svg><h2>Turn your phone <span>sideways</span></h2>`;
const EXPAND=`<svg viewBox="0 0 120 120" aria-hidden="true"><g class="grow" fill="none" stroke="#ffc400" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M18 44V18h26M76 18h26v26M102 76v26H76M44 102H18V76"/></g></svg>`;
const FULL=EXPAND+`<h2>Tap to play <span>full screen</span></h2>`;
const FRAME=EXPAND+`<h2>Play <span>full screen</span></h2><p>This page can't go full screen here. Open the game in its own tab for the full view.</p><div class="row"><button type="button" data-act="open">Open full screen</button><button type="button" class="ghost" data-act="skip">Play here</button></div>`;
const HOME=EXPAND+`<h2>Play <span>full screen</span></h2><p>Your browser can't hide its bars. Tap Share, then Add to Home Screen, and start the game from that icon.</p><div class="row"><button type="button" data-act="skip">Play anyway</button></div>`;

let box=null,mode='';
function ensureBox(){if(box)return box;const style=document.createElement('style');style.textContent=css;document.head.append(style);box=document.createElement('div');box.id='rotate-phone';box.setAttribute('role','alertdialog');box.addEventListener('click',onTap);document.body.append(box);return box;}
export function screenMode(){
  if(!isPhone())return '';
  if(PORTRAIT.matches)return 'rotate';
  if(fsElement()||STANDALONE.matches||skipped())return '';
  if(fsAvailable()&&!fsFailed)return 'fullscreen';
  return inFrame?'frame':'home';
}
function update(){
  const next=screenMode(),el=ensureBox(),was=el.classList.contains('show');
  if(next!==mode){mode=next;el.dataset.mode=next;el.innerHTML=next==='rotate'?ROTATE:next==='fullscreen'?FULL:next==='frame'?FRAME:next==='home'?HOME:'';el.setAttribute('aria-label',el.querySelector('h2')?.textContent||'');}
  el.classList.toggle('show',!!next);
  if(next&&!was)dispatchEvent(new Event('blur'));
}
async function goFullscreen(){
  const root=document.documentElement,req=root.requestFullscreen||root.webkitRequestFullscreen;
  try{if(!fsElement()){const result=req.call(root,{navigationUI:'hide'});if(result?.then)await result;}}catch{fsFailed=true;}
  try{await screen.orientation?.lock?.('landscape');}catch{}
  setTimeout(update,250);
}
function onTap(e){
  const act=e.target.closest?.('[data-act]')?.dataset.act;
  if(mode==='fullscreen'){goFullscreen();return;}
  if(act==='open'){window.open(location.href,'_blank','noopener');return;}
  if(act==='skip')skip();
}
function start(){
  update();
  for(const q of [PORTRAIT,COARSE,STANDALONE])q.addEventListener?.('change',update);
  addEventListener('resize',update);
  document.addEventListener('fullscreenchange',update);
  document.addEventListener('webkitfullscreenchange',update);
}
if(document.body)start();else addEventListener('DOMContentLoaded',start,{once:true});

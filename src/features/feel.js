/**
 * Phone vibration and the run share card.
 * Vibration uses the Android app's bridge when present, else the Vibration API
 * (Chrome on Android); desktops and iPhones simply do nothing.
 */
const PATTERNS=Object.freeze({hurt:35,heavyHurt:70,explosion:55,boss:140,levelUp:90,kill:12,win:120});

export function createHaptics({enabled=()=>true}={}){
 let last=0;
 function buzz(kind){
  const ms=PATTERNS[kind];if(!ms||!enabled())return false;
  const now=globalThis.performance?.now?.()??Date.now();if(now-last<60&&kind!=='boss')return false;last=now;
  try{if(globalThis.NulldelveNative?.vibrate){globalThis.NulldelveNative.vibrate(ms);return true;}}catch{}
  try{if(typeof navigator!=='undefined'&&typeof navigator.vibrate==='function'&&navigator.userActivation?.hasBeenActive!==false&&matchMedia?.('(pointer:coarse)').matches)return navigator.vibrate(ms);}catch{}
  return false;
 }
 return {buzz};
}

/** Text for sharing a run. Keeps to one short line plus the link. */
export function shareText(run){
 const where=run.horde?`reached wave ${run.wave} in Horde`:run.win?`cleared ${run.title}`:`fell in ${run.title}`;
 return `I ${where} in NULLDELVE · ${run.kills} kills in ${run.time}${run.specialist&&run.specialist!=='Operator'?` as the ${run.specialist}`:''}. https://ajavadinezhad.github.io/nulldelve/`;
}

/** Draws the share card (1080x1080) on a canvas. */
export function drawShareCard(run,doc=document){
 const c=doc.createElement('canvas');c.width=1080;c.height=1080;const g=c.getContext('2d');if(!g)return c;
 g.fillStyle='#141414';g.fillRect(0,0,1080,1080);
 // hazard stripes top and bottom
 g.save();for(const y of [0,1040]){g.fillStyle='#f5c400';g.fillRect(0,y,1080,40);g.fillStyle='#141414';for(let x=-40;x<1120;x+=56){g.beginPath();g.moveTo(x,y);g.lineTo(x+28,y);g.lineTo(x+8,y+40);g.lineTo(x-20,y+40);g.closePath();g.fill();}}g.restore();
 g.textAlign='left';g.fillStyle='#f2f2f2';g.font='bold 120px "Bebas Neue", Impact, sans-serif';g.fillText('NULL',80,210);g.fillStyle='#f5c400';g.fillText('DELVE',80+g.measureText('NULL').width+18,210);
 g.fillStyle='#f5c400';g.font='bold 64px "Bebas Neue", Impact, sans-serif';
 g.fillText(run.horde?`HORDE · WAVE ${run.wave}`:`${run.win?'CLEARED':'FELL IN'} · ${String(run.title).toUpperCase()}`,80,340);
 g.fillStyle='#a9a9a9';g.font='36px sans-serif';g.fillText(`${run.difficulty??''}${run.specialist?` · ${run.specialist}`:''}`,80,400);
 const tiles=[['KILLS',run.kills],['TIME',run.time],['COINS',`+${run.coins}`]];
 tiles.forEach(([label,value],i)=>{const x=80+i*320;g.fillStyle='#1f1f1f';g.fillRect(x,470,290,220);g.strokeStyle='#3a3a3a';g.lineWidth=4;g.strokeRect(x,470,290,220);g.fillStyle='#f2f2f2';g.font='bold 96px "Bebas Neue", Impact, sans-serif';g.textAlign='center';g.fillText(String(value),x+145,610);g.fillStyle='#a9a9a9';g.font='32px sans-serif';g.fillText(label,x+145,660);g.textAlign='left';});
 if(run.perks?.length){g.fillStyle='#a9a9a9';g.font='32px sans-serif';g.fillText('BUILD',80,770);g.fillStyle='#f2f2f2';g.font='38px sans-serif';const line=run.perks.slice(0,6).join(' · ');g.fillText(line.length>58?line.slice(0,57)+'…':line,80,825);}
 g.fillStyle='#6f6f6f';g.font='30px sans-serif';g.fillText('ajavadinezhad.github.io/nulldelve',80,990);
 return c;
}

/** Shares the card: system share sheet with the image where allowed, else text, else a download. */
export async function shareRun(run,doc=document){
 const text=shareText(run);
 try{if(globalThis.NulldelveNative?.shareText){globalThis.NulldelveNative.shareText(text);return 'native';}}catch{}
 const canvas=drawShareCard(run,doc);
 const blob=await new Promise(r=>{try{canvas.toBlob(r,'image/png');}catch{r(null);}});
 try{if(blob&&navigator.canShare){const file=new File([blob],'nulldelve-run.png',{type:'image/png'});if(navigator.canShare({files:[file]})){await navigator.share({files:[file],text});return 'image';}}}catch(e){if(e?.name==='AbortError')return 'cancelled';}
 try{if(navigator.share){await navigator.share({text});return 'text';}}catch(e){if(e?.name==='AbortError')return 'cancelled';}
 if(blob){const a=doc.createElement('a');a.href=URL.createObjectURL(blob);a.download='nulldelve-run.png';doc.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);try{await navigator.clipboard?.writeText(text);}catch{}return 'download';}
 return 'none';
}

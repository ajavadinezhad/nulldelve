/**
 * One place where the game reports events to the new features (career,
 * vibration, specialists, outfits, share card). main.js calls these hooks;
 * each one is safe to call at any time and never throws into the game loop.
 */
import {createCareer} from './career.js?v=hordetop-r83';
import {specialistById,applyOutfit,combineEffects} from './loadout.js?v=hordetop-r83';
import {createHaptics,shareRun} from './feel.js?v=hordetop-r83';
import {createCareerScreen} from './career-ui.js?v=hordetop-r83';
import {perkInfo} from '../run-perks.js?v=hordetop-r83';
import {weeklyPlayerEffects} from './weekly.js?v=hordetop-r83';

const safe=fn=>(...args)=>{try{return fn(...args);}catch(error){try{console.warn('features',error);}catch{}return undefined;}};

export function createFeatureHub({storage,claimCash=async()=>({ok:false}),toast=()=>{},vibrationEnabled=()=>true,onMenuChange=()=>{},getWeekly=()=>null}={}){
 const career=createCareer({storage,onComplete:done=>{toast(done.kind==='mission'?`MISSION COMPLETE · ${done.text.toUpperCase()}`:`ACHIEVEMENT · ${done.text.toUpperCase()}${done.unlock?' · NEW UNLOCK':''}`);haptics.buzz('levelUp');}});
 const haptics=createHaptics({enabled:vibrationEnabled});
 let hurtThisRoom=false,screen=null;
 /** Runs where the specialist applies (not Daily, not the weekly challenge, not Boot Camp). */
 const specialistAllowed=config=>!!config&&!config.daily&&!config.weekly&&config.operation!=='bootcamp';
 const hub={
  career,haptics,
  kill:safe(enemy=>{career.record({type:'kill',variant:enemy?.variant,elite:!!enemy?.elite});if(enemy?.variant==='boss')haptics.buzz('boss');}),
  hurt:safe(damage=>{hurtThisRoom=true;haptics.buzz(damage>=18?'heavyHurt':'hurt');}),
  explosion:safe(()=>haptics.buzz('explosion')),
  roomCleared:safe(()=>{career.record({type:'room',clean:!hurtThisRoom});hurtThisRoom=false;}),
  roomStarted:safe(()=>{hurtThisRoom=false;}),
  dodge:safe(()=>career.record({type:'dodge'})),
  perk:safe(id=>career.record({type:'perk',evolution:!!perkInfo(id)?.evolution})),
  hordeWave:safe(wave=>career.record({type:'hordeWave',wave})),
  runStarted:safe(()=>{hurtThisRoom=false;career.record({type:'run'});}),
  runEnded:safe(({win,config,finale=false})=>{if(win)career.record({type:'win',finale,daily:!!config?.daily,weekly:!!config?.weekly});else career.record({type:'death'});haptics.buzz(win?'win':'heavyHurt');}),
  /** Specialist passive merged into the run-perk effects. */
  effects:safe((base,config)=>config?.weekly?combineEffects(base,...weeklyPlayerEffects(config.weeklyMods)):specialistAllowed(config)?combineEffects(base,specialistById(career.specialist()).effects):base),
  specialistName:safe(config=>specialistAllowed(config)?specialistById(career.specialist()).name:'Operator'),
  dressPlayer:safe(mesh=>applyOutfit(mesh,career.outfit())),
  /** Adds a Share button to the result card. */
  addShareButton:safe((actions,run)=>{if(!actions||actions.querySelector('.result-share'))return;const b=document.createElement('button');b.type='button';b.className='result-action result-share';b.textContent='Share run';b.onclick=async()=>{const how=await shareRun(run).catch(()=>'none');if(how==='download')toast('RUN CARD SAVED · TEXT COPIED');else if(how==='none')toast('SHARING IS NOT AVAILABLE HERE');};actions.append(b);}),
  claimableCount:safe(()=>career.claimable().length),
  openCareer:safe(start=>{screen??=createCareerScreen({career,claim:claimCash,onClose:onMenuChange,onChange:onMenuChange,getWeekly});screen.open(start);}),
  careerOpen:()=>!!screen?.isOpen(),
  closeCareer:safe(()=>screen?.close())
 };
 return hub;
}

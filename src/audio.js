const DEFAULTS={masterVolume:.65,sfxVolume:.8,musicVolume:.35,muted:false};
const clamp=(value,min=0,max=1)=>Math.max(min,Math.min(max,Number.isFinite(Number(value))?Number(value):0));

/**
 * Per-level background music: driving, slightly dark action loops built live
 * from drums, a bassline, an arpeggio and a pad. Each entry is a small recipe;
 * add one keyed by an operation id to give a level its own track. Levels with
 * no entry still get a stable track derived from their id.
 *   bpm    tempo                     root   bass pitch in Hz
 *   scale  semitone steps            chords scale degree per bar (4-bar loop)
 *   kick/snare/hat  16-step strings ('x' hit, 'o' open hat / accent)
 *   bass   16-step string: digit = chord tone offset, 'o' = octave up, '.' rest
 *   arp    degree offsets cycled on 8th or 16th notes (arpRate 2 or 1)
 *   lead/bassWave oscillator shapes  cutoff bass filter Hz  bell metallic overtone on the arp
 */
export const MUSIC_TRACKS={
 breach:{bpm:116,root:82.4,scale:[0,2,3,5,7,8,10],chords:[0,5,2,6],kick:'x.....x.x.......',snare:'....x.......x...',hat:'x.x.x.x.x.x.x.xo',bass:'0.0o0.0.0.0o0.2.',arp:[0,2,4,7],arpRate:2,lead:'triangle',bassWave:'sawtooth',cutoff:700},
 command:{bpm:124,root:73.4,scale:[0,2,3,5,7,9,10],chords:[0,0,6,4],kick:'x...x...x...x...',snare:'....x.......x..x',hat:'..x...x...x...x.',bass:'00.0o.0.00.0o.4.',arp:[0,4,7,4],arpRate:2,lead:'square',bassWave:'square',cutoff:600},
 research:{bpm:132,root:92.5,scale:[0,1,3,5,7,8,10],chords:[0,1,0,6],kick:'x...x...x...x...',snare:'....x.......x...',hat:'xxoxxxoxxxoxxxox',bass:'0000o0000000o040',arp:[0,2,4,2,7,4],arpRate:1,lead:'sine',bassWave:'sawtooth',cutoff:900,bell:true},
 containment:{bpm:100,root:65.4,scale:[0,2,3,5,7,8,11],chords:[0,5,4,4],kick:'x.x.......x.....',snare:'........x.......',hat:'x...x...x...x.o.',bass:'0...0.0.0...o.4.',arp:[0,4,2,7],arpRate:2,lead:'triangle',bassWave:'sawtooth',cutoff:500},
 nest:{bpm:140,root:55,scale:[0,1,3,5,7,8,10],chords:[0,1,0,1],kick:'x..x..x...x..x..',snare:'....x.......x...',hat:'x.xxx.xxx.xxx.xo',bass:'0.0.00.0o.0.00.1',arp:[0,1,4,1],arpRate:1,lead:'sawtooth',bassWave:'sawtooth',cutoff:450},
 hospital:{bpm:118,root:98,scale:[0,2,3,5,7,8,11],chords:[0,3,4,0],kick:'x.......x.x.....',snare:'....x.......x...',hat:'x.x.x.x.x.x.x.x.',bass:'0.0.0.o.0.0.0.4.',arp:[7,4,2,0,2,4],arpRate:2,lead:'sine',bassWave:'triangle',cutoff:800,bell:true},
 freight:{bpm:126,root:61.7,scale:[0,2,3,5,7,8,10],chords:[0,0,5,6],kick:'x..x..x.x..x..x.',snare:'....x..x....x...',hat:'x.ox.ox.x.ox.oxo',bass:'0..0..o.0..0..4.',arp:[0,4,7],arpRate:2,lead:'triangle',bassWave:'square',cutoff:650,bell:true},
 signal:{bpm:136,root:69.3,scale:[0,1,4,5,7,8,10],chords:[0,1,0,6],kick:'x...x...x...x...',snare:'....x.......x...',hat:'.x.x.x.x.x.x.xox',bass:'0.o.0.o.0.o.0.o1',arp:[0,2,4,6,4,2],arpRate:1,lead:'square',bassWave:'sawtooth',cutoff:750},
 siege:{bpm:150,root:77.8,scale:[0,2,3,5,7,8,10],chords:[0,5,6,4],kick:'x.x...x.x.x...x.',snare:'....x.......x.xx',hat:'xxxxxxxxxxxxxxxo',bass:'0000o0000000o0o0',arp:[0,2,4,7,4,2],arpRate:1,lead:'sawtooth',bassWave:'sawtooth',cutoff:900}
};
const SCALE_POOL=[[0,2,3,5,7,8,10],[0,1,3,5,7,8,10],[0,2,3,5,7,8,11],[0,1,4,5,7,8,10]];
const KICKS=['x...x...x...x...','x.....x.x.......','x..x..x...x..x..'],SNARES=['....x.......x...','....x.......x..x'],HATS=['x.x.x.x.x.x.x.xo','xxoxxxoxxxoxxxox','.x.x.x.x.x.x.x.x'],BASSES=['0.0o0.0.0.0o0.2.','0000o0000000o040','0.o.0.o.0.o.0.o1'];
function hashText(text){let h=2166136261;for(const c of String(text)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function seeded(seed){let a=seed>>>0||1;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
/** Recipe for any track id; unknown ids get a stable track built from the id. */
export function musicTrack(id){
 if(!id)return null;if(MUSIC_TRACKS[id])return {id,...MUSIC_TRACKS[id]};
 const r=seeded(hashText(id)),pick=list=>list[Math.floor(r()*list.length)];
 return {id,bpm:110+Math.round(r()*35),root:55*2**(Math.floor(r()*12)/12),scale:pick(SCALE_POOL),chords:[0,pick([1,5,6]),pick([2,3,5]),pick([4,6])],kick:pick(KICKS),snare:pick(SNARES),hat:pick(HATS),bass:pick(BASSES),arp:pick([[0,2,4,7],[0,4,7,4],[0,2,4,2,7,4]]),arpRate:pick([1,2]),lead:pick(['triangle','square','sine']),bassWave:pick(['sawtooth','square']),cutoff:500+r()*400,bell:r()<.4};
}
/** Which track a run should use: the operation, else the side mission. */
export function musicTrackFor(config={}){return config?.operation??(config?.mission&&config.mission!=='campaign'?config.mission:'breach');}

/** All audio is generated locally. Creating this controller never starts an AudioContext. */
export function createGameAudio(environment={}){
 let context=null,master=null,sfx=null,music=null,noiseBuffer=null,disposed=false,paused=false;
 let intensity=0,settings={...DEFAULTS},ambient=[],lastCreature=-Infinity,lastAttack=-Infinity,serial=0;
 const voices=[],musicVoices=[],maxMusicVoices=environment.maxMusicVoices??64;let track=null,motif=[],beat=0,nextBeat=0,timer=null;
 // Bound calls: an unbound window.setInterval throws "Illegal invocation" in browsers.
 const timers={set:(...a)=>(environment.setInterval??globalThis.setInterval)(...a),clear:(...a)=>(environment.clearInterval??globalThis.clearInterval)(...a)};
 const Context=environment.AudioContext??globalThis.AudioContext??globalThis.webkitAudioContext;
 const setGain=(node,value)=>{if(!node||!context)return;try{node.gain.cancelScheduledValues(context.currentTime);node.gain.setValueAtTime(value,context.currentTime);}catch{}};
 function updateGains(){
  setGain(master,settings.muted?0:settings.masterVolume);
  setGain(sfx,paused?0:settings.sfxVolume);
  setGain(music,paused?0:settings.musicVolume*.3);intensity=-1;
 }
 function applySettings(next={}){
  for(const key of ['masterVolume','sfxVolume','musicVolume'])if(next[key]!==undefined)settings[key]=clamp(next[key]);
  if(typeof next.muted==='boolean')settings.muted=next.muted;
  updateGains();
 }
 function clearVoice(voice,stop=false){
  const index=voices.indexOf(voice);if(index<0)return;
  voices.splice(index,1);voice.source.onended=null;
  if(stop){try{voice.source.stop();}catch{}}
  for(const node of voice.nodes){try{node.disconnect();}catch{}}
 }
 function register(source,nodes){
  while(voices.length>=28)clearVoice(voices[0],true);
  const voice={source,nodes};voices.push(voice);source.onended=()=>clearVoice(voice);
 }
 function playable(){return !disposed&&!paused&&!settings.muted&&context&&context.state!=='closed'&&context.state!=='suspended';}
 function envelope(gain,volume,duration,attack=.004){
  const t=context.currentTime;
  gain.gain.setValueAtTime(.0001,t);
  gain.gain.linearRampToValueAtTime(Math.max(.0001,volume),t+attack);
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration);
 }
 function output(source,volume,duration,{filterType,frequency=1000,q=.7,pan=0,attack=.004,ui=false}={}){
  const gain=context.createGain(),nodes=[source,gain];let tail=source;
  if(filterType){const filter=context.createBiquadFilter();filter.type=filterType;filter.frequency.value=frequency;filter.Q.value=q;tail.connect(filter);tail=filter;nodes.push(filter);}
  tail.connect(gain);tail=gain;
  if(context.createStereoPanner){const panner=context.createStereoPanner();panner.pan.value=clamp(pan,-1,1);gain.connect(panner);tail=panner;nodes.push(panner);}
  tail.connect(ui?master:sfx);envelope(gain,ui?volume*settings.sfxVolume:volume,duration,attack);register(source,nodes);
  source.start(context.currentTime);source.stop(context.currentTime+duration+.025);
 }
 function tone(start,end,duration,volume,type='sine',options={}){
  if(!playable()&&!(options.ui&&!disposed&&!settings.muted&&context?.state==='running'))return;
  try{const source=context.createOscillator();source.type=type;source.frequency.setValueAtTime(Math.max(10,start),context.currentTime);source.frequency.exponentialRampToValueAtTime(Math.max(10,end),context.currentTime+duration);output(source,volume,duration,options);}catch{}
 }
 function noise(duration,volume,options={}){
  if(!playable())return;
  try{const source=context.createBufferSource();source.buffer=noiseBuffer;output(source,volume,duration,options);}catch{}
 }
 function startAmbient(){
  if(!context||ambient.length)return;
  // Low, slightly detuned tones form a restrained facility drone without a repeated tune.
  for(const [frequency,volume,type] of [[43,.3,'sine'],[64.7,.085,'triangle'],[86.3,.045,'sine']]){
   const oscillator=context.createOscillator(),gain=context.createGain();oscillator.type=type;oscillator.frequency.value=frequency;gain.gain.value=volume;oscillator.connect(gain);gain.connect(music);oscillator.start();ambient.push({source:oscillator,nodes:[oscillator,gain]});
  }
  const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();source.buffer=noiseBuffer;source.loop=true;filter.type='lowpass';filter.frequency.value=190;gain.gain.value=.09;source.connect(filter);filter.connect(gain);gain.connect(music);source.start();ambient.push({source,filter,nodes:[source,filter,gain]});
 }
 function stopMusicVoice(voice,stop=true){
  const index=musicVoices.indexOf(voice);if(index<0)return;musicVoices.splice(index,1);
  for(const source of voice.sources){source.onended=null;if(stop){try{source.stop();}catch{}}}
  for(const node of voice.nodes){try{node.disconnect();}catch{}}
 }
 function stopMusic(){if(timer!=null){timers.clear?.(timer);timer=null;}while(musicVoices.length)stopMusicVoice(musicVoices[0]);}
 /** One soft note on the music bus: oscillator(s) -> lowpass -> slow envelope. */
 function musicNote(time,frequency,duration,volume,{wave='triangle',cutoff=2000,bell=false,drop=0,pan=0,attack=.005,q=.7}={}){
  while(musicVoices.length>=maxMusicVoices)stopMusicVoice(musicVoices[0]);
  try{
   const sources=[],filter=context.createBiquadFilter(),gain=context.createGain(),nodes=[filter,gain];
   const add=(ratio,level)=>{const osc=context.createOscillator(),g=context.createGain();osc.type=ratio===1?wave:'sine';osc.frequency.setValueAtTime(frequency*ratio,time);if(drop)osc.frequency.exponentialRampToValueAtTime(Math.max(10,drop*ratio),time+Math.min(duration,.14));g.gain.value=level;osc.connect(g);g.connect(filter);sources.push(osc);nodes.push(osc,g);};
   add(1,1);if(bell)add(2.76,.22);
   filter.type='lowpass';filter.frequency.value=cutoff*(1+intensity*.8);filter.Q.value=q;filter.connect(gain);let tail=gain;
   if(context.createStereoPanner){const panner=context.createStereoPanner();panner.pan.value=clamp(pan,-1,1);gain.connect(panner);tail=panner;nodes.push(panner);}
   tail.connect(music);
   gain.gain.setValueAtTime(.0001,time);gain.gain.linearRampToValueAtTime(Math.max(.0001,volume),time+attack);gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
   const voice={sources,nodes};musicVoices.push(voice);
   for(const source of sources){source.start(time);source.stop(time+duration+.05);}
   sources[0].onended=()=>stopMusicVoice(voice,false);
  }catch{}
 }
 /** Filtered noise hit on the music bus (snare and hats). */
 function musicNoise(time,duration,volume,type,frequency,q=.8){
  while(musicVoices.length>=maxMusicVoices)stopMusicVoice(musicVoices[0]);
  try{
   const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();
   source.buffer=noiseBuffer;filter.type=type;filter.frequency.value=frequency;filter.Q.value=q;source.connect(filter);filter.connect(gain);gain.connect(music);
   gain.gain.setValueAtTime(Math.max(.0001,volume),time);gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
   const voice={sources:[source],nodes:[source,filter,gain]};musicVoices.push(voice);
   source.start(time);source.stop(time+duration+.03);source.onended=()=>stopMusicVoice(voice,false);
  }catch{}
 }
 const pitch=(degree,octave=0)=>{const s=track.scale,n=s.length;return track.root*2**((s[((degree%n)+n)%n]+12*(octave+Math.floor(degree/n)))/12);};
 function buildMotif(){track.step=60/track.bpm/4;}
 /** One 16th-note step: drums, bass, arpeggio, and a pad at the top of each bar. */
 function scheduleBeat(time){
  const step=beat%16,bar=Math.floor(beat/16),chord=track.chords[bar%track.chords.length],fill=bar%4===3&&step>=12,len=track.step;
  if(step===0)musicNote(time,pitch(chord,1),len*16,.13,{wave:'sawtooth',cutoff:1400,attack:len*3});
  if(track.kick[step]==='x'){musicNote(time,150,.2,.7,{wave:'sine',drop:48,cutoff:4000,attack:.002});musicNote(time,320,.05,.35,{wave:'triangle',drop:120,cutoff:3000,attack:.001});musicNoise(time,.012,.25,'highpass',3500);}
  if(track.snare[step]==='x'||(fill&&step%2===1)){musicNoise(time,.16,.75,'bandpass',1900,.7);musicNote(time,200,.09,.3,{wave:'triangle',drop:140,cutoff:3000,attack:.001});}
  const hat=track.hat[step];if(hat==='x'||hat==='o')musicNoise(time,hat==='o'?.16:.035,(hat==='o'?.18:.13)*(step%4===0?1:.75),'highpass',7500,.6);
  const b=track.bass[step];if(b&&b!=='.'){const octave=b==='o'?1:0,offset=b==='o'?0:Number(b);const f=pitch(chord+offset,octave);musicNote(time,f,len*.9,.38,{wave:track.bassWave,cutoff:track.cutoff,q:4,attack:.004});musicNote(time,f*2.005,len*.8,.24,{wave:track.bassWave,cutoff:track.cutoff*2.6,attack:.004});}
  // The arpeggio sits out the first bar of each 8-bar phrase so the groove breathes, and doubles in fights.
  if(bar%8!==0&&step%track.arpRate===0){const i=Math.floor(step/track.arpRate)%track.arp.length,f=pitch(chord+track.arp[i],2);musicNote(time,f,len*track.arpRate*.85,.3,{wave:track.lead,cutoff:2600,bell:!!track.bell,pan:i%2?.35:-.35});if(intensity>.5)musicNote(time,f*2,len*.6,.07,{wave:'triangle',cutoff:5000});}
  beat++;
 }
 function musicTick(){
  if(!track||paused||disposed||!context||context.state!=='running')return;
  const now=context.currentTime;if(nextBeat<now)nextBeat=now+.08;
  while(nextBeat<now+.35){scheduleBeat(nextBeat);nextBeat+=track.step;}
 }
 function startMusic(){if(timer!=null||!track||paused||disposed||!context||!timers.set)return;nextBeat=context.currentTime+.15;timer=timers.set(musicTick,100);timer?.unref?.();musicTick();}
 function retuneDrone(){
  if(!context)return;const base=track?track.root/2**Math.round(Math.log2(track.root/43)):43;
  const ratios=[1,1.505,2.007];let i=0;
  // The slow facility drone only plays between tracks; a level track replaces it (the room hiss stays, quieter).
  for(const item of ambient){const gain=item.nodes.at(-1)?.gain,level=item.level??=gain?.value;try{gain?.setTargetAtTime?.(level*(track?(item.filter?.4:0):1),context.currentTime,.8);if(!item.filter&&item.source?.frequency){item.source.frequency.setTargetAtTime?.(base*ratios[i],context.currentTime,1.5);i++;}}catch{}}
 }
 /** Switch the background music to a level's track (null keeps only the facility drone). */
 function setTrack(id){
  const next=musicTrack(id);if((next?.id??null)===(track?.id??null))return;
  stopMusic();track=next;beat=0;if(track)buildMotif();retuneDrone();startMusic();
 }
 async function unlock(){
  if(disposed||!Context)return false;
  try{
   if(!context){
    context=new Context();master=context.createGain();sfx=context.createGain();music=context.createGain();
    const compressor=context.createDynamicsCompressor?.();
    sfx.connect(master);music.connect(master);
    if(compressor){master.connect(compressor);compressor.connect(context.destination);ambient.compressor=compressor;}else master.connect(context.destination);
    const length=Math.max(1,Math.floor(context.sampleRate*1.25));noiseBuffer=context.createBuffer(1,length,context.sampleRate);const data=noiseBuffer.getChannelData(0);let seed=12347;
    for(let i=0;i<length;i++){seed=(seed*16807)%2147483647;data[i]=(seed/2147483647)*2-1;}
    updateGains();startAmbient();retuneDrone();startMusic();
   }
   if(context.state==='suspended'&&context.resume)await context.resume();
   return context.state!=='closed';
  }catch{return false;}
 }
 function setPaused(value){if(paused===!!value)return;paused=!!value;if(paused){while(voices.length)clearVoice(voices[0],true);stopMusic();}updateGains();if(!paused)startMusic();}
 // Layered gunshots: low body + high crack + filtered tail, tuned per weapon family.
 const GUNS={
  pistol:{body:[175,62,.105,.28],crack:[1650,.065,.18],tail:[900,.16,.05]},
  rifle:{body:[115,43,.12,.35],crack:[1050,.09,.22],tail:[700,.26,.08]},
  carbine:{body:[130,48,.11,.32],crack:[1250,.08,.21],tail:[760,.22,.07]},
  lmg:{body:[96,36,.14,.38],crack:[900,.09,.24],tail:[560,.3,.09]},
  marksman:{body:[82,30,.2,.42],crack:[1400,.11,.26],tail:[520,.5,.11]},
  shotgun:{body:[90,32,.22,.4],crack:[1900,.16,.27,'lowpass'],tail:[420,.42,.12]},
  hush:{body:[150,70,.08,.16],crack:[2600,.05,.07,'bandpass'],tail:null}
 };
 const FAMILY={scattergun:'shotgun',kestrel:'carbine',jackal:'carbine',vesper:'pistol',mantis:'marksman',lancet:'marksman',orison:'lmg'};
 function shot(type='rifle'){
  const gun=GUNS[type]??GUNS[FAMILY[type]]??GUNS.rifle;
  const [start,end,duration,volume]=gun.body;tone(start,end,duration,volume,'sine');
  const [frequency,crackDuration,crackVolume,filterType='highpass']=gun.crack;noise(crackDuration,crackVolume,{filterType,frequency});
  if(gun.tail&&voices.length<20){const [tailFrequency,tailDuration,tailVolume]=gun.tail;noise(tailDuration,tailVolume,{filterType:'lowpass',frequency:tailFrequency,attack:.012});}
 }
 function reload(){noise(.11,.1,{filterType:'bandpass',frequency:2400,q:1.1});tone(760,300,.09,.07,'triangle');}
 function door(open=true){noise(.32,.12,{filterType:'lowpass',frequency:650});tone(open?125:165,open?190:62,.32,.12,'triangle');}
 function bite(){noise(.085,.15,{filterType:'bandpass',frequency:700,q:1.5});tone(145,50,.13,.15,'sawtooth');}
 function melee(){noise(.045,.065,{filterType:'highpass',frequency:1800});tone(380,240,.055,.035,'triangle');}
 function attack(x,z,px,pz,variant){creature(x,z,px,pz,variant,{attack:true});}
 function explosion(){tone(110,23,.5,.48);tone(62,22,.95,.42);noise(.48,.3,{filterType:'lowpass',frequency:1100});noise(.9,.14,{filterType:'lowpass',frequency:320});}
 /** Wet chitin crunch; heavier mutations add a low body thud. */
 function kill(variant='normal'){const heavy=['boss','sentinel','brute','charger'].includes(variant);noise(.12,.2,{filterType:'bandpass',frequency:heavy?650:1300,q:1.3});tone(heavy?120:190,heavy?32:70,heavy?.32:.16,heavy?.32:.16,'sawtooth');if(heavy)noise(.3,.12,{filterType:'lowpass',frequency:420});}
 let lastHit=-Infinity;
 /** Short meaty thud for a landed round; throttled so automatic fire stays clean. */
 function hit(heavy=false){if(!playable()||context.currentTime-lastHit<.045)return;lastHit=context.currentTime;noise(.06,heavy?.14:.1,{filterType:'bandpass',frequency:heavy?520:900,q:1.6});}
 function heartbeat(strength=1){const v=.16*clamp(strength,.3,1);tone(62,40,.13,v,'sine');setTimeout?.(()=>tone(56,38,.15,v*.75,'sine'),190);}
 /** 0..1 combat intensity swells the facility drone without adding voices. */
 function setIntensity(value){
  const next=clamp(value);if(Math.abs(next-intensity)<.02||!context)return;intensity=next;
  try{const t=context.currentTime;music.gain.setTargetAtTime(paused?0:settings.musicVolume*.3*(1+intensity*.35),t,.4);const filter=ambient.find(item=>item.filter)?.filter;filter?.frequency.setTargetAtTime(190+intensity*260,t,.5);}catch{}
 }
 /** Bright glassy pop for a critical hit; throttled like hit(). */
 let lastCrit=-Infinity;
 function crit(){if(!playable()||context.currentTime-lastCrit<.06)return;lastCrit=context.currentTime;tone(1500,2600,.07,.07,'square');noise(.05,.09,{filterType:'highpass',frequency:3200});}
 /** Rising chime when the combo reaches a new coin tier. */
 function combo(tier=1){const base=520*Math.min(3,Math.max(1,tier));tone(base,base*1.5,.16,.06,'triangle');tone(base*1.5,base*2,.2,.035,'sine');}
 /** Shield shove whump. */
 function shove(){tone(160,60,.22,.18,'triangle');noise(.18,.12,{filterType:'lowpass',frequency:500});}
 function pickup(){tone(660,990,.17,.085,'sine');tone(990,1320,.23,.045,'sine');}
 function purchase(){tone(440,880,.17,.075,'triangle',{ui:true});tone(880,1175,.22,.04,'sine',{ui:true});}
 function puzzle(success=true){tone(success?523:180,success?784:85,.28,.095,'triangle');if(success)tone(1046,1175,.3,.045);}
 /** Quick cloth whoosh for the dodge roll. */
 function dodge(){noise(.13,.075,{filterType:'highpass',frequency:1500});tone(240,520,.1,.035,'triangle');}
 /** Wet acid spit from a spitter or a boss volley. */
 function spit(x,z,px,pz){const d=[x,z,px,pz].every(Number.isFinite)?Math.hypot(x-px,z-pz):6;if(d>14)return;const v=.1*(1-d/14)+.02;noise(.14,v,{filterType:'bandpass',frequency:1500,q:2,pan:Number.isFinite(x-px)?clamp((x-px)/8,-1,1):0});tone(480,200,.12,v*.5,'sine');}
 /** Rising alarm when a boss enters, and a falling one when it dies. */
 function bossSting(enter=true){if(enter){tone(70,140,1.1,.22,'sawtooth');tone(140,280,1.1,.08,'square');noise(.8,.12,{filterType:'lowpass',frequency:400});}else{tone(220,55,1.3,.2,'sawtooth');noise(1,.16,{filterType:'lowpass',frequency:700});}}
 /** Short stings for the end of a run: a rising chord on a win, a low fall on death. */
 function sting(win=true){if(win){tone(392,392,.5,.08,'triangle',{ui:true});tone(494,494,.5,.06,'triangle',{ui:true});setTimeout?.(()=>{tone(587,587,.7,.08,'triangle',{ui:true});tone(784,784,.8,.05,'sine',{ui:true});},180);}else{tone(196,98,1.2,.14,'sawtooth',{ui:true});tone(147,73,1.4,.1,'triangle',{ui:true});}}
 /** Soft UI blip for menu buttons. */
 function ui(kind='click'){tone(kind==='back'?520:760,kind==='back'?420:900,.05,.035,'triangle',{ui:true});}
 function wave(){tone(210,170,.65,.075,'triangle');noise(.35,.05,{filterType:'bandpass',frequency:470});}
 function creature(x,z,playerX,playerZ,variant='normal',{attack=false}={}){
  if(!playable()||![x,z,playerX,playerZ].every(Number.isFinite))return;
  const distance=Math.hypot(x-playerX,z-playerZ);if(distance>=12||context.currentTime-(attack?lastAttack:lastCreature)<(attack?.045:.18))return;
  if(attack)lastAttack=context.currentTime;else lastCreature=context.currentTime;const volume=(1-distance/12)**2*(variant==='boss'?.2:.12),pan=clamp((x-playerX)/8,-1,1);
  const frequency=variant==='boss'?350:variant==='brute'?600:variant==='runner'?1800:1100;
  noise(.16+(serial++%3)*.03,volume,{filterType:'bandpass',frequency,q:2.2,pan});
  if(variant==='boss'||variant==='brute')tone(variant==='boss'?75:110,45,.2,volume*.55,'sawtooth',{pan});
 }
 function dispose(){
  if(disposed)return;disposed=true;stopMusic();
  while(voices.length)clearVoice(voices[0],true);
  for(const item of ambient){try{item.source.stop();}catch{}for(const node of item.nodes){try{node.disconnect();}catch{}}}
  try{ambient.compressor?.disconnect();master?.disconnect();sfx?.disconnect();music?.disconnect();}catch{}
  ambient=[];
  if(context?.close){try{const closing=context.close();closing?.catch?.(()=>{});}catch{}}
  context=null;
 }
 return {unlock,applySettings,dodge,spit,bossSting,sting,ui,shot,reload,door,bite,melee,attack,explosion,kill,hit,crit,combo,shove,heartbeat,setIntensity,setTrack,pickup,purchase,puzzle,wave,creature,setPaused,dispose};
}

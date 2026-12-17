/**
 * Seeded enemy squads. Each wave is built from small readable groups instead of a
 * fixed modulo pattern: a front-line special, a body of plain roaches and fast
 * flankers. The same seed always yields the same queue, so Daily Breach is fair.
 */
// The new roach type each operation introduces, in campaign order.
export const OPERATION_SIGNATURES=Object.freeze(['runner','brute','charger','sentinel','screecher','leaper','spitter','mender','spitter','leaper','sentinel']);
const SUPPORT=new Set(['spitter','mender','screecher']);
const MIX_EARLY=Object.freeze(['brute','charger','spitter']);
const MIX_CHANCE=(stage,progress)=>Math.min(.85,.26+.03*(Math.max(1,stage)-1)+.2*Math.max(0,Math.min(1,progress)));

/** FNV-1a 32-bit hash of any string. */
export function hashSeed(text){
 let h=0x811c9dc5;const s=String(text);
 for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0;}
 return h>>>0;
}
/** Small deterministic generator (mulberry32), returns floats in [0,1). */
export function createRng(seed){
 let a=(Number(seed)>>>0)||1;
 return ()=>{a=(a+0x6d2b79f5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}
const pick=(rng,list)=>list[Math.floor(rng()*list.length)%list.length];

/** Chance that a squad carries a special, growing with operation and wave progress. */
export function specialChance(stage,progress,depth=0){
 if(stage<=1)return 0;
 return Math.min(.85,.05+.035*stage+.3*Math.max(0,Math.min(2,depth))+.3*Math.max(0,Math.min(1,progress)));
}
/**
 * One squad: [front special?] [body of plain roaches] [runner flankers].
 * Support specials (spitter/mender/screecher) stand behind the body instead.
 */
export function makeSquad(rng,{stage=1,progress=0,depth=0,mix=false}={}){
 const signature=OPERATION_SIGNATURES[stage-1]??'runner',earlier=OPERATION_SIGNATURES.slice(1,Math.max(1,stage-1));
 let special=null;
 // Action rooms mix specials in from operation 1: brutes, chargers and spitters early,
 // the operation's own signature type more often later. Daily Breach never mixes.
 if(mix){const chance=Math.max(specialChance(stage,progress,depth),MIX_CHANCE(stage,progress));if(rng()<chance){const early=MIX_EARLY,pool=stage<=2?early:[...new Set([...earlier,...early])];special=stage>1&&rng()<.5?signature:pick(rng,pool);}}
 else if(rng()<specialChance(stage,progress,depth))special=earlier.length&&rng()>=.6?pick(rng,earlier):signature;
 const body=1+Math.floor(rng()*2)+(stage>=4?1:0),flank=stage<=1?1:1+Math.floor(rng()*2);
 const squad=[];
 if(special&&!SUPPORT.has(special))squad.push(special);
 for(let i=0;i<body;i++)squad.push('normal');
 if(special&&SUPPORT.has(special))squad.push(special);
 for(let i=0;i<flank;i++)squad.push('runner');
 return squad;
}
/**
 * Full spawn queue for one encounter. The operation's own new roach type is
 * guaranteed to appear prominently (at least one per ~8 bodies after the opener).
 */
export function buildSquadQueue({zone='zone',total=1,seed=1,stage=1,depth=0,boss=false,mix=false}={}){
 const count=Math.max(1,Math.floor(Number(total)||1)),rng=createRng(hashSeed(`${seed}|${zone}`)),queue=[];
 while(queue.length<count)queue.push(...makeSquad(rng,{stage,depth,mix,progress:queue.length/count}));
 queue.length=count;
 const signature=OPERATION_SIGNATURES[stage-1]??'runner';
 if(stage>1){
  const wanted=Math.max(1,Math.floor(count/8));let have=queue.filter(v=>v===signature).length;
  // Swap plain roaches for the signature type, starting a third of the way in.
  for(const step of [3,1])for(let i=Math.min(count-1,Math.floor(count/3));i<count&&have<wanted;i+=step)if(queue[i]==='normal'){queue[i]=signature;have++;}
 }
 if(boss)queue[0]='boss';
 return queue;
}

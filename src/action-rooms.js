/**
 * Action rooms: the fight-first campaign core.
 *
 * Pure rules only (no DOM, no three.js), so tests can load them directly.
 * Daily Breach never uses any of this: its board stays identical for everyone.
 */
import {OPERATION_SIGNATURES} from './enemy-squads.js?v=hordetop-r83';

/** Operations whose puzzle locks are optional side content (bonus chests) instead of the main path. */
export const ACTION_OPTIONAL_PUZZLE_OPS=Object.freeze(['bootcamp','breach']);

/** Campaign runs use action rooms; Daily Breach and the legacy siege/nest modes do not. */
export function actionRoomsEnabled({mission='campaign',daily=null}={}){return mission==='campaign'&&!daily;}

/** True when this operation's puzzles open bonus chests instead of gating the route. */
export function puzzlesOptional(operation){return ACTION_OPTIONAL_PUZZLE_OPS.includes(operation);}

/**
 * Roaches in one locked room. Early rooms land at 15-30 and later rooms ramp up,
 * so the campaign still escalates. Training rooms stay small and slow.
 */
export function actionRoomTotal(definition){
 const base=Math.max(1,Math.floor(Number(definition?.total)||1));
 if(definition?.training)return Math.max(base,10);
 return Math.min(150,Math.max(base,Math.round(base*1.3+9)));
}

/** How many may be alive at once in one room: enough for 8-12 on screen at the peak. */
export function actionLiveCap(definition){
 const cap=Math.max(1,Math.floor(Number(definition?.liveCap)||6));
 if(definition?.training)return Math.max(cap,6);
 return Math.min(24,Math.max(cap+4,12));
}

/** Bigger batches so a burst arrives as a crowd, not a trickle. */
export function actionBatch(definition){
 const batch=Math.max(1,Math.floor(Number(definition?.batch)||3));
 return definition?.training?Math.max(batch,3):Math.max(batch+2,5);
}

/**
 * Overlapping bursts: a room arrives in about three bursts. The next burst starts as
 * soon as the live count drops to the refill line (never on a countdown).
 */
export function burstShape(total){
 const count=Math.max(1,Math.floor(Number(total)||1)),size=Math.max(3,Math.ceil(count/3));
 return {size,refill:Math.max(2,Math.round(size*.4))};
}

/**
 * Spawns for this tick. `inBurst` is how many of the current burst already arrived.
 * Returns {count,newBurst}: newBurst means a fresh burst starts with these spawns.
 */
export function actionSpawnCount({living=0,inBurst=0,total=1,available=0,queued=0,batch=3}={}){
 const {size,refill}=burstShape(total),room=Math.max(0,Math.min(available,queued));
 if(!room)return {count:0,newBurst:false};
 if(inBurst>=size){
  if(living>refill)return {count:0,newBurst:false};
  return {count:Math.min(batch,room),newBurst:true};
 }
 return {count:Math.min(batch,room,size-inBurst),newBurst:false};
}

/** Seconds between spawns inside one burst: fast, so a burst reads as a rush. */
export const BURST_SPAWN_GAP=.45;

/** The opening skirmish: live roaches within seconds of pressing Play. Deterministic per operation. */
export function openingSkirmish(operation,stage=1){
 if(operation==='bootcamp')return ['normal','normal','normal','normal'];
 const s=Math.max(1,Math.floor(Number(stage)||1)),list=['runner','normal','normal','runner','normal','brute','normal','runner'];
 const signature=OPERATION_SIGNATURES[s-1];
 if(s>1&&signature)list[5]=signature;
 if(s>=4)list.push('normal','runner');
 return list;
}

/**
 * Floor points for the opening skirmish: reachable cells a short walk from the start,
 * spread apart so the roaches come from more than one side.
 * isOpen(x,z) says whether a roach fits at that cell centre.
 */
export function skirmishPoints(start,isOpen,{count=8,min=5,max=11,spacing=1.6}={}){
 const sx=Math.round(start?.x??0),sz=Math.round(start?.z??0),seen=new Map([[sx+','+sz,0]]),queue=[[sx,sz,0]],found=[];
 for(let i=0;i<queue.length&&queue.length<4000;i++){
  const [x,z,d]=queue[i];if(d>=min&&d<=max)found.push({x,z,d});if(d>=max)continue;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,nz=z+dz,key=nx+','+nz;if(seen.has(key)||!isOpen(nx,nz))continue;seen.set(key,d+1);queue.push([nx,nz,d+1]);}
 }
 // Farthest first, then fan out: each pick must stand clear of the ones before it.
 found.sort((a,b)=>b.d-a.d||a.x-b.x||a.z-b.z);
 const picks=[];
 for(const p of found){if(picks.length>=count)break;if(picks.every(q=>Math.hypot(q.x-p.x,q.z-p.z)>=spacing))picks.push(p);}
 for(const p of found){if(picks.length>=count)break;if(!picks.includes(p))picks.push(p);}
 return picks.map(({x,z})=>({x,z}));
}

/** Coin chest ids: one per cleared room and one per optional puzzle, each paid once per profile. */
export const chestRewardId=(operation,zone)=>`chest.${operation}.${zone}`;
export const bonusRewardId=(operation,puzzle)=>`bonus.${operation}.${puzzle}`;
const CHEST_OPS=['breach','command','research','containment','nest','hospital','freight','signal','canteen','dormitory','office'];
/** Coins in a chest; null when the id is not a chest. */
export function chestReward(id){
 const match=typeof id==='string'&&/^(chest|bonus)\.([a-z]+)\.([a-z][a-z0-9-]{0,39})$/.exec(id);
 if(!match||!CHEST_OPS.includes(match[2]))return null;
 const stage=CHEST_OPS.indexOf(match[2]);
 return {id,operation:match[2],amount:match[1]==='bonus'?30+stage*3:15+stage*3,label:match[1]==='bonus'?'Bonus chest':'Room chest'};
}

/** Optional Breach puzzles: solving one opens a bonus chest (coins and a free perk). */
export const BONUS_PUZZLES=Object.freeze({breach:Object.freeze(['plate','archive','relay'])});

/** Three stars: clear it, keep your health, and keep the pace. */
export function runStars({win=false,hpFraction=0,elapsed=0,par=240}={}){
 if(!win)return 0;
 return 1+(hpFraction>=.5?1:0)+(elapsed>0&&elapsed<=par?1:0);
}

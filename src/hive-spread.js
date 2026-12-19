/**
 * Hive Spread: one open floor, goo creeping room to room, nests to burn in any order,
 * then the Heart. Pure rules only (no DOM, no three.js), so tests can load them directly.
 *
 * Built on top of an operation's existing rooms: no room outline, door index or
 * checkpoint coordinate moves. Campaign runs only; Daily Breach never uses it.
 * An operation opts in by having an entry in HIVE_SPREAD.
 */
import {actionSpawnCount} from './action-rooms.js?v=gunswap-r95';

const room=(id,name,x,z,w,h,extra={})=>Object.freeze({id,name,x,z,w,h,...extra});

/**
 * The other campaign operations, read from the real map by tools/hive-layouts.mjs
 * (rooms, the doors between them, corridors that only link). Regenerate after a map change.
 * hub rooms are corridors: they link rooms but never hold goo or a nest.
 */
const HIVE_LAYOUTS={"command":{"rooms":[{"id":"extraction","name":"EXTRACTION","x":33,"z":21,"w":12,"h":11,"start":"clean"},{"id":"command","name":"COMMAND","x":33,"z":4,"w":12,"h":12,"nest":[36.5,9.5]},{"id":"generator","name":"GENERATOR","x":25,"z":43,"w":20,"h":20,"nest":[34.5,52.5]},{"id":"maintenance","name":"MAINTENANCE","x":2,"z":43,"w":18,"h":20,"nest":[10.5,52.5]}],"links":[["command","extraction",4],["extraction","generator",14],["generator","maintenance",15]],"heart":{"room":"command","x":41.5,"z":10},"boss":false},"research":{"rooms":[{"id":"command","name":"COMMAND","x":33,"z":4,"w":12,"h":12,"start":"clean"},{"id":"bio-lab","name":"BIO LAB","x":51,"z":4,"w":18,"h":14,"nest":[59.5,10.5]},{"id":"reactor","name":"REACTOR","x":51,"z":23,"w":18,"h":15,"nest":[59.5,30]},{"id":"transit","name":"TRANSIT","x":51,"z":43,"w":18,"h":20,"nest":[57.5,52.5]},{"id":"generator","name":"GENERATOR","x":25,"z":43,"w":20,"h":20,"nest":[34.5,52.5]}],"links":[["bio-lab","command",6],["bio-lab","reactor",10],["reactor","transit",12],["generator","transit",16]],"heart":{"room":"transit","x":65.5,"z":52},"boss":true},"containment":{"rooms":[{"id":"transit","name":"TRANSIT","x":51,"z":43,"w":18,"h":20,"start":"clean"},{"id":"evacuation","name":"EVACUATION","x":75,"z":43,"w":22,"h":20,"nest":[85.5,52.5]},{"id":"containment","name":"CONTAINMENT","x":75,"z":23,"w":22,"h":15,"nest":[83.5,30]},{"id":"reactor","name":"REACTOR","x":51,"z":23,"w":18,"h":15,"nest":[59.5,30]}],"links":[["containment","reactor",9],["reactor","transit",12],["containment","evacuation",13],["evacuation","transit",17]],"heart":{"room":"containment","x":86,"z":34.5},"boss":true},"nest":{"rooms":[{"id":"containment","name":"CONTAINMENT","x":75,"z":23,"w":22,"h":15,"start":"clean"},{"id":"evacuation","name":"EVACUATION","x":75,"z":43,"w":22,"h":20,"nest":[85.5,52.5]},{"id":"reactor","name":"REACTOR","x":51,"z":23,"w":18,"h":15,"nest":[59.5,30]},{"id":"bio-lab","name":"BIO LAB","x":51,"z":4,"w":18,"h":14,"nest":[59.5,10.5]},{"id":"nest-core","name":"NEST CORE","x":75,"z":4,"w":22,"h":14,"nest":[83.5,10.5]}],"links":[["bio-lab","nest-core",8],["bio-lab","reactor",10],["containment","nest-core",11],["containment","reactor",9],["containment","evacuation",13]],"heart":{"room":"nest-core","x":92,"z":14.5},"boss":true},"hospital":{"rooms":[{"id":"admission","name":"HOSPITAL ADMISSION","x":104,"z":43,"w":18,"h":20,"start":"clean"},{"id":"pharmacy","name":"HOSPITAL PHARMACY","x":104,"z":23,"w":18,"h":15,"nest":[112.5,30]},{"id":"triage","name":"HOSPITAL TRIAGE","x":104,"z":4,"w":18,"h":14,"nest":[112.5,10.5]},{"id":"ward","name":"HOSPITAL WARD","x":128,"z":4,"w":18,"h":14,"nest":[136.5,10.5]},{"id":"surgery","name":"HOSPITAL SURGERY","x":128,"z":23,"w":18,"h":15,"nest":[136.5,30]},{"id":"isolation","name":"HOSPITAL ISOLATION","x":128,"z":43,"w":18,"h":20,"nest":[134.5,52.5]}],"links":[["triage","ward",21],["pharmacy","triage",20],["surgery","ward",22],["pharmacy","surgery",25],["admission","pharmacy",19],["isolation","surgery",23],["admission","isolation",24]],"heart":{"room":"isolation","x":138,"z":59.5},"boss":true},"freight":{"rooms":[{"id":"arrival","name":"FREIGHT ARRIVAL","x":154,"z":43,"w":18,"h":20,"start":"clean"},{"id":"pump-hall","name":"PUMP HALL","x":154,"z":23,"w":18,"h":15,"nest":[162.5,30]},{"id":"loading-yard","name":"LOADING YARD","x":178,"z":23,"w":18,"h":15,"nest":[186.5,30]},{"id":"cold-chain","name":"COLD CHAIN","x":178,"z":4,"w":18,"h":14,"nest":[186.5,10.5]},{"id":"rail-control","name":"RAIL CONTROL","x":178,"z":43,"w":18,"h":20,"nest":[184.5,52.5]}],"links":[["cold-chain","loading-yard",31],["loading-yard","pump-hall",28],["arrival","pump-hall",27],["loading-yard","rail-control",29],["arrival","rail-control",30]],"heart":{"room":"rail-control","x":190,"z":59},"boss":true},"signal":{"rooms":[{"id":"arrival","name":"SIGNAL ARRIVAL","x":204,"z":43,"w":18,"h":20,"start":"clean"},{"id":"breaker-gallery","name":"BREAKER GALLERY","x":204,"z":23,"w":18,"h":15,"nest":[212.5,30]},{"id":"antenna-hall","name":"ANTENNA HALL","x":228,"z":23,"w":18,"h":15,"nest":[236.5,30]},{"id":"transmission-core","name":"TRANSMISSION CORE","x":228,"z":4,"w":18,"h":14,"nest":[236.5,10.5]},{"id":"service-exit","name":"SERVICE EXIT","x":228,"z":43,"w":18,"h":20,"nest":[234.5,52.5]}],"links":[["antenna-hall","transmission-core",35],["antenna-hall","breaker-gallery",34],["breaker-gallery","arrival",33],["antenna-hall","service-exit",36],["service-exit","arrival",37]],"heart":{"room":"service-exit","x":242,"z":59},"boss":true},"canteen":{"rooms":[{"id":"staff-entrance","name":"STAFF ENTRANCE","x":316,"z":27,"w":9,"h":15,"start":"clean"},{"id":"service-hallway","name":"SERVICE HALLWAY","x":325,"z":33,"w":56,"h":3,"hub":true},{"id":"locker-room","name":"LOCKER ROOM","x":326,"z":20,"w":10,"h":10,"nest":[330.5,24.5]},{"id":"kitchen","name":"KITCHEN","x":338,"z":10,"w":19,"h":20,"nest":[347,19.5]},{"id":"walk-in-freezer","name":"WALK-IN FREEZER","x":352,"z":10,"w":5,"h":5,"nest":[354,12],"small":true},{"id":"pantry","name":"PANTRY","x":340,"z":2,"w":10,"h":6,"nest":[344.5,4.5],"small":true},{"id":"dining-hall","name":"DINING HALL","x":359,"z":4,"w":22,"h":26,"nest":[369.5,16.5]},{"id":"staff-toilets","name":"STAFF TOILETS","x":326,"z":39,"w":10,"h":9,"nest":[330.5,43]},{"id":"manager-office","name":"MANAGER OFFICE","x":338,"z":39,"w":10,"h":9,"nest":[342.5,43]},{"id":"loading-dock","name":"LOADING DOCK","x":352,"z":39,"w":29,"h":26,"nest":[364,51.5]}],"links":[["kitchen","pantry",null],["kitchen","walk-in-freezer",null],["dining-hall","kitchen",41],["locker-room","service-hallway",null],["service-hallway","staff-toilets",null],["manager-office","service-hallway",43],["kitchen","service-hallway",40],["loading-dock","service-hallway",44],["dining-hall","service-hallway",42],["service-hallway","staff-entrance",null]],"heart":{"room":"loading-dock","x":377,"z":61.5},"boss":true},"dormitory":{"rooms":[{"id":"arrival-stairwell","name":"ARRIVAL STAIRWELL","x":383,"z":27,"w":9,"h":15,"start":"clean"},{"id":"bunk-corridor","name":"BUNK CORRIDOR","x":392,"z":33,"w":56,"h":3,"hub":true},{"id":"bunk-room-a","name":"BUNK ROOM A","x":393,"z":19,"w":10,"h":11,"nest":[397.5,24],"small":true},{"id":"bunk-room-b","name":"BUNK ROOM B","x":405,"z":19,"w":10,"h":11,"nest":[409.5,24],"small":true},{"id":"bunk-room-c","name":"BUNK ROOM C","x":417,"z":19,"w":10,"h":11,"nest":[421.5,24],"small":true},{"id":"bunk-room-d","name":"BUNK ROOM D","x":393,"z":39,"w":10,"h":11,"nest":[397.5,44],"small":true},{"id":"bunk-room-e","name":"BUNK ROOM E","x":405,"z":39,"w":10,"h":11,"nest":[409.5,44],"small":true},{"id":"shower-block","name":"SHOWER BLOCK","x":417,"z":39,"w":12,"h":14,"nest":[422.5,45.5]},{"id":"laundry","name":"LAUNDRY","x":430,"z":14,"w":18,"h":16,"nest":[438.5,21.5]},{"id":"rec-room","name":"REC ROOM","x":431,"z":39,"w":17,"h":27,"nest":[437,52]}],"links":[["bunk-corridor","bunk-room-a",null],["bunk-corridor","bunk-room-d",null],["bunk-corridor","bunk-room-b",null],["bunk-corridor","bunk-room-e",null],["bunk-corridor","bunk-room-c",null],["bunk-corridor","shower-block",45],["bunk-corridor","laundry",46],["bunk-corridor","rec-room",47],["arrival-stairwell","bunk-corridor",null]],"heart":{"room":"rec-room","x":444,"z":62.5},"boss":true},"office":{"rooms":[{"id":"lobby","name":"LOBBY","x":450,"z":26,"w":10,"h":17,"start":"clean"},{"id":"main-corridor","name":"MAIN CORRIDOR","x":460,"z":33,"w":55,"h":3,"hub":true},{"id":"cubicle-floor","name":"CUBICLE FLOOR","x":461,"z":4,"w":28,"h":26,"nest":[474.5,16.5]},{"id":"boardroom","name":"BOARDROOM","x":492,"z":12,"w":18,"h":18,"nest":[500.5,20.5]},{"id":"copy-room","name":"COPY ROOM","x":461,"z":39,"w":9,"h":8,"nest":[465,42.5],"small":true},{"id":"server-room","name":"SERVER ROOM","x":474,"z":39,"w":19,"h":17,"nest":[483,47]},{"id":"stairwell","name":"STAIRWELL","x":498,"z":39,"w":8,"h":7,"nest":[501.5,42],"small":true},{"id":"rooftop","name":"ROOFTOP","x":494,"z":49,"w":21,"h":18,"nest":[502,57.5]}],"links":[["cubicle-floor","main-corridor",null],["copy-room","main-corridor",null],["lobby","main-corridor",null],["main-corridor","server-room",49],["boardroom","main-corridor",48],["main-corridor","stairwell",50],["rooftop","stairwell",null]],"heart":{"room":"rooftop","x":511,"z":63.5},"boss":true}};

/** Operation order: later operations get tougher nests, faster spread and more re-infections. */
export const HIVE_STAGES=Object.freeze(['breach','command','research','containment','nest','hospital','freight','signal','canteen','dormitory','office']);

/** Build a frozen config for a generated layout, scaled gently by the operation's place in the campaign. */
function scaledHive(operation,layout){
 const s=Math.max(1,HIVE_STAGES.indexOf(operation)+1),k=1+.07*(s-1);
 const rooms=layout.rooms.map(r=>{const small=!!r.small;const {small:_,...rest}=r;return Object.freeze({...rest,...(r.nest&&small?{nestHp:Math.round(18*k),pool:6}:{}),...(r.nest?{nest:Object.freeze([...r.nest])}:{})});});
 return Object.freeze({
  operation,rooms:Object.freeze(rooms),links:Object.freeze(layout.links.map(l=>Object.freeze([...l]))),
  // The Matriarch guards the Heart from Signal on (stage 8+); earlier Hearts get a bigger plain guard.
  heart:Object.freeze({...layout.heart,hp:60+6*(s-1),pool:10+s,boss:!!layout.boss&&s>=8}),
  replacesZones:Object.freeze([]),allZones:true,
  nestHp:Math.round(30*k),regrowHp:Math.round(16*k),pool:16+Math.floor((s-1)/2),regrowPool:8+Math.floor((s-1)/3),
  firstSpread:Math.max(40,55-1.5*(s-1)),spreadEvery:Object.freeze([Math.max(34,45-1.2*(s-1)),Math.max(46,60-1.4*(s-1))]),retry:8,cleanGrace:20,
  maxReinfections:Math.min(4,2+Math.floor((s-1)/4)),grow:6,creep:4,
  liveCap:9+Math.floor(s/4),totalCap:21+s,batch:5,wakeRange:14,trickleGap:Math.max(2.8,4-.12*(s-1)),trickleMax:12,
 });
}

/** Per-operation hive layouts. Rooms and doors are the operation's existing ones. */
export const HIVE_SPREAD=Object.freeze({
 breach:Object.freeze({
  operation:'breach',
  rooms:Object.freeze([
   room('insertion','INSERTION',2,21,12,11,{start:'clean'}),
   room('archive','ARCHIVE',2,4,12,12,{nest:[6,11],nestHp:20,pool:8}),
   room('security','SECURITY',18,4,11,12,{nest:[24,7]}),
   room('storage','STORAGE',18,21,11,11,{nest:[25,29]}),
   room('command','COMMAND',33,4,12,12,{nest:[36,12]}),
   room('extraction','EXTRACTION',33,21,12,11,{nest:[36,24]}),
  ]),
  // [room, room, door index]: the room graph, read from the doors that join them.
  links:Object.freeze([['insertion','archive',0],['archive','security',1],['security','storage',2],['storage','extraction',3],['extraction','command',4],['security','command',5]]),
  heart:Object.freeze({room:'extraction',x:41.5,z:24.5,hp:60,pool:10}),
  // Progression rooms the nests replace: their fixed waves never launch in Hive Spread.
  replacesZones:Object.freeze(['security','storage']),
  nestHp:30,regrowHp:16,pool:16,regrowPool:8,
  firstSpread:55,spreadEvery:Object.freeze([45,60]),retry:8,cleanGrace:20,
  maxReinfections:2,grow:6,creep:4,
  liveCap:9,totalCap:21,batch:5,wakeRange:14,trickleGap:4,trickleMax:12,
 }),
 ...Object.fromEntries(Object.entries(HIVE_LAYOUTS).map(([op,layout])=>[op,scaledHive(op,layout)])),
});

/** The hive layout for an operation, or null when it has none. */
export function hiveConfig(operation){return Object.hasOwn(HIVE_SPREAD,operation??'')?HIVE_SPREAD[operation]:null;}

/** Campaign runs only, and only operations that opted in. Daily, Siege and Nest modes never. */
export function hiveSpreadEnabled({mission='campaign',daily=null,operation=null}={}){return mission==='campaign'&&!daily&&!!hiveConfig(operation);}

/** Doors Hive Spread keeps unlocked: every door between hive rooms. No forced order. */
export function hiveDoors(config){return config?config.links.map(link=>link[2]).filter(d=>Number.isInteger(d)):[];}

const isHub=(config,id)=>!!config?.rooms.find(r=>r.id===id)?.hub;
/** Rooms joined to this one by a door, seen through corridor hubs (goo crosses a hallway). */
export function hiveNeighbours(config,id){
 const direct=[];for(const [a,b] of config?.links??[]){if(a===id)direct.push(b);else if(b===id)direct.push(a);}
 const out=[];for(const n of direct){if(!isHub(config,n)){if(!out.includes(n))out.push(n);continue;}for(const [a,b] of config.links){const m=a===n?b:b===n?a:null;if(m&&m!==id&&!isHub(config,m)&&!out.includes(m))out.push(m);}}
 return out;
}

/** The first room to step into on the shortest route from `from` to `to` (links through open corridors have no door index). */
export function hiveNextRoom(config,from,to){
 if(!config||!from||!to||from===to)return null;
 const prev=new Map([[from,null]]),queue=[from];
 while(queue.length){const at=queue.shift();for(const [a,b] of config.links){const next=a===at?b:b===at?a:null;if(!next||prev.has(next))continue;prev.set(next,at);if(next===to){let k=to;while(prev.get(k)!==from)k=prev.get(k);return k;}queue.push(next);}}
 return null;
}
/** Shortest room-to-room route: the door indices to walk through, or null when unreachable. */
export function hiveRoute(config,from,to){
 if(!config||!from||!to)return null;if(from===to)return [];
 const prev=new Map([[from,null]]),queue=[from];
 while(queue.length){const at=queue.shift();for(const [a,b,door] of config.links){const next=a===at?b:b===at?a:null;if(!next||prev.has(next))continue;prev.set(next,[at,door]);if(next===to){const doors=[];let k=to;while(prev.get(k)){const [p,d]=prev.get(k);doors.unshift(d);k=p;}return doors;}queue.push(next);}}
 return null;
}

/** The hive room containing a floor point, or null. */
const caveOwners=new Map();
/** Linked caverns: tiles carved off a room's edge still belong to that room. */
export function setHiveCaveOwner(operation,owner){if(typeof owner==='function')caveOwners.set(operation,owner);else caveOwners.delete(operation);}
export function hiveRoomAt(config,x,z){
 for(const r of config?.rooms??[])if(x>=r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.h)return r.id;
 return caveOwners.get(config?.operation)?.(x,z)??null;
}

/** Small, stable hash for seeded choices (no Math.random: replays and tests stay repeatable). */
function hash(...parts){let h=2166136261;for(const c of parts.join('|')){h^=c.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}return h>>>0;}
const roll=(seed,...parts)=>hash(seed,...parts)/4294967296;

/** Seconds until the next spread: inside spreadEvery, seeded per spread. */
export function spreadDelay(config,seed,index){const [lo,hi]=config.spreadEvery;return Math.round((lo+(hi-lo)*roll(seed,'spread',index))*10)/10;}

function freshNest(config,r,gen){
 const hp=gen>0?config.regrowHp:r.nestHp??config.nestHp;
 return {hp,maxHp:hp,gen,spawned:0,grow:gen>0?config.grow+config.creep:0};
}

/** A fresh hive: rooms with a nest start infested, the rest (near the spawn) start clean. */
export function createHiveState(operation,{seed=1}={}){
 const config=hiveConfig(operation);if(!config)return null;
 const s=Number.isSafeInteger(seed)&&seed>0?seed:1;
 const rooms={};
 for(const r of config.rooms){const infested=!!r.nest&&r.start!=='clean';rooms[r.id]={status:infested?'infested':'clean',nest:infested?freshNest(config,r,0):null,cleanAt:infested?null:0};}
 return {version:1,operation,seed:s,elapsed:0,spreadTimer:config.firstSpread,reinfections:0,burned:0,rooms,heart:{hp:config.heart.hp,maxHp:config.heart.hp,spawned:0},heartDown:false};
}

/** Nests still standing (growing ones count: the Heart stays sealed until every one burns). */
export function nestsLeft(state){return state?Object.values(state.rooms).filter(r=>r.status==='infested'&&r.nest).length:0;}

/** The Heart's membrane holds while any nest stands. */
export function heartSealed(state){return !state||nestsLeft(state)>0;}

/**
 * Where the goo can creep next: from an infested room into a clean neighbour.
 * Never into the player's room (no goo on your feet), never into a room you just cleaned,
 * never into the Heart room, and never past the re-infection cap.
 */
export function spreadCandidates(state,config,{playerRoom=null}={}){
 if(!state||!config||state.heartDown||state.reinfections>=config.maxReinfections)return [];
 const out=[];
 for(const from of Object.keys(state.rooms))for(const to of hiveNeighbours(config,from)){
  const source=state.rooms[from],target=state.rooms[to],def=config.rooms.find(r=>r.id===to);
  if(source?.status!=='infested'||!source.nest||source.nest.grow>0||target?.status!=='clean'||to===playerRoom||to===config.heart.room||!def||def.hub)continue;
  if(target.cleanAt!=null&&state.elapsed-target.cleanAt<config.cleanGrace)continue;
  if(!out.some(c=>c.to===to))out.push({from,to});
 }
 return out;
}

/** Infest one room: goo arrives and a small nest starts to grow. */
export function infestRoom(state,config,to){
 const r=config.rooms.find(x=>x.id===to),target=state.rooms[to];if(!r||r.hub||!target||target.status!=='clean')return false;
 const gen=Math.min(99,(target.lastGen??0)+1);
 target.status='infested';target.nest=freshNest(config,r,gen);target.cleanAt=null;return true;
}

/**
 * Advance the hive clock. Returns the events to show: {type:'spread',from,to}.
 * When no room can take the goo, it tries again shortly instead of waiting a full cycle.
 */
export function tickHive(state,config,dt,{playerRoom=null}={}){
 const events=[];if(!state||!config||state.heartDown)return events;
 const step=Number.isFinite(dt)&&dt>0?Math.min(dt,1):0;state.elapsed+=step;
 for(const r of Object.values(state.rooms))if(r.nest&&r.nest.grow>0)r.nest.grow=Math.max(0,r.nest.grow-step);
 if(state.reinfections>=config.maxReinfections||nestsLeft(state)===0)return events;
 state.spreadTimer-=step;if(state.spreadTimer>0)return events;
 const options=spreadCandidates(state,config,{playerRoom});
 if(!options.length){state.spreadTimer=config.retry;return events;}
 // The goo heads your way: it creeps into the clean room nearest you (by doors), so the
 // pressure stays where you are instead of pulling you back across the map.
 const hops=o=>{const r=playerRoom?hiveRoute(config,playerRoom,o.to):null;return r?r.length:9;};
 const best=Math.min(...options.map(hops)),near=options.filter(o=>hops(o)===best);
 const pick=near[hash(state.seed,'pick',state.reinfections)%near.length];
 if(infestRoom(state,config,pick.to)){state.reinfections++;events.push({type:'spread',...pick});}
 state.spreadTimer=spreadDelay(config,state.seed,state.reinfections);
 return events;
}

/** Shoot a nest. Returns {burned,hp}; a burned room turns clean at once. */
export function hitNest(state,config,id,amount){
 const target=state?.rooms?.[id];if(!target?.nest||target.status!=='infested'||!(amount>0))return {burned:false,hp:target?.nest?.hp??0};
 target.nest.hp=Math.max(0,target.nest.hp-amount);
 if(target.nest.hp>0)return {burned:false,hp:target.nest.hp};
 target.lastGen=target.nest.gen;target.status='clean';target.nest=null;target.cleanAt=state.elapsed;state.burned++;
 return {burned:true,hp:0,firstBurn:target.lastGen===0};
}

/** Shoot the Heart. The membrane blocks every shot until the last nest burns. */
export function hitHeart(state,amount){
 if(!state||state.heartDown||!(amount>0))return {blocked:false,down:!!state?.heartDown};
 if(heartSealed(state))return {blocked:true,down:false};
 state.heart.hp=Math.max(0,state.heart.hp-amount);
 if(state.heart.hp===0)state.heartDown=true;
 return {blocked:false,down:state.heartDown};
}

/** Roaches one nest can send before it slows to a trickle. */
export function nestPool(config,roomId,gen=0){const r=config.rooms.find(x=>x.id===roomId);return gen>0?config.regrowPool:r?.pool??config.pool;}

/**
 * Spawns for one nest this tick, using the action-room burst rule. After its pool runs dry a
 * nest keeps trickling one roach at a time (a reason to burn it), up to trickleMax.
 */
export function nestSpawnCount({pool,spawned=0,inBurst=0,living=0,totalLiving=0,config}){
 const room=Math.max(0,Math.min(config.liveCap-living,config.totalCap-totalLiving));
 if(spawned<pool)return actionSpawnCount({living,inBurst,total:pool,available:room,queued:pool-spawned,batch:config.batch});
 if(spawned<pool+config.trickleMax&&living<2&&room>0)return {count:1,newBurst:false,trickle:true};
 return {count:0,newBurst:false};
}

/** Kill-reward tag for one nest generation: kill.<tag>.<n> stays inside the reward id format. */
export function nestRewardTag(operation,roomId,gen=0){return `hive-${operation}-${roomId}${gen?'-'+gen:''}`.slice(0,40);}

const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const num=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;

/** A copy safe to save. */
export function serializeHive(state){return state?JSON.parse(JSON.stringify(state)):null;}

/** Validate a saved hive; returns a fresh state object or null when anything is off. */
export function restoreHive(data){
 if(!object(data)||data.version!==1)return null;
 const config=hiveConfig(data.operation);if(!config)return null;
 if(!Number.isSafeInteger(data.seed)||data.seed<1||!num(data.elapsed,0,1e7)||!num(data.spreadTimer,-1,600)||!Number.isInteger(data.reinfections)||data.reinfections<0||data.reinfections>config.maxReinfections||!Number.isInteger(data.burned)||data.burned<0||data.burned>100||typeof data.heartDown!=='boolean')return null;
 if(!object(data.rooms)||Object.keys(data.rooms).length!==config.rooms.length)return null;
 const rooms={};
 for(const r of config.rooms){
  const saved=data.rooms[r.id];if(!object(saved)||!['clean','infested'].includes(saved.status))return null;
  if(saved.cleanAt!=null&&!num(saved.cleanAt,0,1e7))return null;
  if(saved.lastGen!==undefined&&(!Number.isInteger(saved.lastGen)||saved.lastGen<0||saved.lastGen>99))return null;
  let nest=null;
  if(saved.status==='infested'){
   const n=saved.nest;if(!object(n)||!Number.isInteger(n.gen)||n.gen<0||n.gen>99||!num(n.maxHp,1,1000)||!num(n.hp,0,n.maxHp)||!Number.isInteger(n.spawned)||n.spawned<0||n.spawned>9999||!num(n.grow,0,60))return null;
   if(r.hub||r.id===config.heart.room&&n.gen>0)return null;
   nest={hp:n.hp,maxHp:n.maxHp,gen:n.gen,spawned:n.spawned,grow:n.grow};
  }else if(saved.nest!=null)return null;
  rooms[r.id]={status:saved.status,nest,cleanAt:saved.status==='clean'?saved.cleanAt??0:null,...(saved.lastGen!==undefined?{lastGen:saved.lastGen}:{})};
 }
 const h=data.heart;if(!object(h)||!num(h.maxHp,1,1000)||!num(h.hp,0,h.maxHp)||!Number.isInteger(h.spawned)||h.spawned<0||h.spawned>9999)return null;
 if(data.heartDown!==(h.hp===0))return null;
 if(data.cracks!==undefined&&(!Number.isInteger(data.cracks)||data.cracks<0||data.cracks>HEART_CRACKS))return null;
 const state={version:1,operation:data.operation,seed:data.seed,elapsed:data.elapsed,spreadTimer:data.spreadTimer,reinfections:data.reinfections,burned:data.burned,rooms,heart:{hp:h.hp,maxHp:h.maxHp,spawned:h.spawned},heartDown:data.heartDown,...(data.cracks?{cracks:data.cracks}:{})};
 if(state.heartDown&&nestsLeft(state)>0)return null;
 return state;
}

/**
 * Hive-infected machines: fixing a puzzle machine cracks the Heart's shield.
 * Each crack (up to HEART_CRACKS) takes HEART_CRACK_SHARE of the Heart's full HP away now,
 * so the final fight is shorter. It never kills the Heart: at least 1 HP stays.
 */
export const HEART_CRACKS=3,HEART_CRACK_SHARE=.2;
export function crackHeart(state){
 if(!state||state.heartDown)return {cracked:false,cracks:state?.cracks??0};
 const cracks=state.cracks??0;if(cracks>=HEART_CRACKS)return {cracked:false,cracks};
 state.cracks=cracks+1;state.heart.hp=Math.max(1,state.heart.hp-Math.round(state.heart.maxHp*HEART_CRACK_SHARE));
 return {cracked:true,cracks:state.cracks,hp:state.heart.hp};
}

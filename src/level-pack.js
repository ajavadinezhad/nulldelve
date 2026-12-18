import {propCover,buildProps} from './prop-kit.js?v=hordetop-r83';
/**
 * Level pack r72: Boot Camp plus three "real place" operations east of the
 * old world (x >= 253). Every earlier coordinate and door index stays fixed;
 * pack doors start at index 38. Each level is a long main hallway with
 * recognisable rooms off it; furniture doubles as cover.
 * All authoring below is in local coordinates and shifted by the wing origin.
 */
export const PACK_FIRST_DOOR=38;
export const PACK_WORLD_WIDTH=517;
const shiftRect=(ox,[x,z,w,h])=>[x+ox,z,w,h];
const shiftPoint=(ox,[x,z])=>[x+ox,z];
const ALL_PRIOR=['security','storage','command','generator','lab','reactor','transit','containment','evacuation','nest','hospital-triage','hospital-ward','hospital-isolation','freight-pumps','freight-yard','freight-cold','signal-yard','signal-relay','signal-uplink'];

const RAW=[
 {id:'bootcamp',ox:253,training:true,name:'Boot Camp',description:'A short training run: move, shoot, reload, solve a crate plate, grab supplies and beat a slow drill swarm.',
  spawn:[4,33],
  rooms:[['READY ROOM',0,27,10,13],['TRAINING HALL',10,32,33,3],['FIRING RANGE',12,15,16,14],['CRATE PEN',14,38,14,10],['SUPPLY ROOM',32,19,10,10],['DRILL HALL',45,22,16,24]],
  floor:[[18,29,3,3],[19,35,3,3],[35,29,3,3],[43,32,2,3]],
  doors:[{key:'gate',x:30,z:33,axis:'z'},{key:'drill',x:43.5,z:33,axis:'z'}],
  locks:[
   {door:'gate',open:{task:'bootPlate'},reason:'TRAINING GATE · PUSH THE CRATE ONTO THE PLATE',lead:[20,45],leadLabel:'The yellow pressure plate'},
   {door:'drill',open:{task:'bootSupplies'},reason:'DRILL HALL · PICK UP THE AMMO AND MEDKIT',lead:[36.5,22],leadLabel:'The supply room'},
  ],
  zones:[{id:'bootcamp-drill',label:'DRILL SWARM',total:6,batch:3,liveCap:6,corners:[[58,24],[58,43],[59,33],[52,24]],launch:[46,59,23,44],after:{task:'bootSupplies'},training:true}],
  routes:[],
  puzzle:{crate:[20,41],plate:[20,45],task:'bootPlate',door:'gate'},
  marks:[[6.5,32],[7,37],[9,33]],targets:[[15,17],[20,16.5],[25,17]],supplies:[{kind:'ammo',at:[34,22]},{kind:'health',at:[39,22]}],
  exit:{at:[59,44],label:'Training exit',direction:'Cross the Drill Hall to the yellow exit in its southeast corner'},
  props:[
   {t:'locker',x:.45,z:30,w:.7,h:3},{t:'locker',x:.45,z:36.5,w:.7,h:3},{t:'bench',x:5,z:38.4,w:3,h:.6},
   ...[[6.5,32],[7,37],[9,33]].map(([x,z])=>({t:'mark',x,z,w:1.2,h:1.2})),
   {t:'stripe',x:20,z:24,w:15,h:.15},{t:'crates',x:26.5,z:27.3,w:1.2,h:1.2},{t:'crates',x:13.5,z:27.3,w:1.2,h:1.2},
   {t:'barrier',x:15.5,z:46.4,w:2,h:.6},{t:'barrier',x:25.5,z:46.4,w:2,h:.6},{t:'stripe',x:20,z:43.3,w:.12,h:1.4},
   {t:'shelf',x:36.5,z:19.5,w:6,h:.7},{t:'crates',x:40.8,z:27.2,w:1.1,h:1.1},
   {t:'barrier',x:49,z:28,w:2.5,h:.7},{t:'barrier',x:55,z:30.5,w:.7,h:2.5},{t:'barrier',x:50,z:39,w:2.5,h:.7},{t:'barrier',x:56,z:40.5,w:.7,h:2.5},
   {t:'stripe',x:52.5,z:22.4,w:15,h:.15},{t:'mark',x:59,z:44,w:1.4,h:1.4},
  ]},
 {id:'canteen',ox:316,floorOnly:true,name:'Staff Canteen',description:'Fight through a staff hallway, kitchen and dining hall, open the serving hatch and take the manager’s key card to the loading dock.',
  spawn:[4,34],
  rooms:[['WALK-IN FREEZER',36,10,5,5],['STAFF ENTRANCE',0,27,9,15],['SERVICE HALLWAY',9,33,56,3],['LOCKER ROOM',10,20,10,10],['KITCHEN',22,10,19,20],['PANTRY',24,2,10,6],['DINING HALL',43,4,22,26],['STAFF TOILETS',10,39,10,9],['MANAGER OFFICE',22,39,10,9],['LOADING DOCK',36,39,29,26]],
  floor:[[0,27,9,15],[9,33,56,3],[10,20,10,10],[13,30,3,3],[22,16,19,14],[22,10,13,6],[36,10,5,5],[37,15,3,1],[30,30,3,3],[24,2,10,6],[27,8,3,2],[43,4,22,26],[41,20,2,3],[53,30,3,3],[10,39,10,9],[13,36,3,3],[22,39,10,9],[25,36,3,3],[36,39,29,26],[48,36,3,3]],
  doors:[{key:'kitchen',x:31,z:31,axis:'x'},{key:'hatch',x:41.5,z:21,axis:'z'},{key:'dining',x:54,z:31,axis:'x'},{key:'office',x:26,z:37,axis:'x'},{key:'dock',x:49,z:37,axis:'x'}],
  locks:[
   {door:'kitchen',open:{zone:'canteen-hall'},reason:'KITCHEN LOCKED · CLEAR THE VENT AMBUSH'},
   {door:'hatch',open:{task:'canteenHatch'},reason:'SERVING HATCH JAMMED · WEIGHT THE PANTRY PLATE',lead:[31,4],leadLabel:'The pantry counterweight plate'},
   {door:'dining',open:{zone:'canteen-dining'},reason:'DINING HALL BARRICADED FROM INSIDE'},
   {door:'office',open:{zone:'canteen-dining'},reason:'MANAGER OFFICE LOCKED · HOLD THE DINING HALL FIRST'},
   {door:'dock',open:{task:'canteenKeycard'},sealed:['canteen-dining'],reason:'LOADING DOCK · NEEDS THE MANAGER KEY CARD',lead:[26,42],leadLabel:'The manager’s key card'},
  ],
  zones:[
   {id:'canteen-hall',label:'VENT AMBUSH',total:26,batch:6,liveCap:14,corners:[[12,34],[40,34],[62,34],[28,34]],launch:[18,46,33,35]},
   {id:'canteen-kitchen',label:'KITCHEN INFESTATION',total:32,batch:6,liveCap:15,corners:[[38,12],[23,28],[39,28],[23,11]],launch:[23,39,17,28],after:{zone:'canteen-hall'},objective:'hunt'},
   {id:'canteen-dining',label:'DINING HALL SIEGE',total:40,batch:7,liveCap:17,corners:[[44,5],[63,5],[44,28],[63,28]],launch:[44,63,5,28],after:{task:'canteenHatch'},objective:'hold'},
   {id:'canteen-dock',label:'LOADING DOCK NEST',total:52,batch:8,liveCap:20,corners:[[37,40],[63,40],[37,63],[63,63]],launch:[37,63,40,63],after:{task:'canteenKeycard'},boss:true},
  ],
  routes:[{task:'canteenKeycard',at:[26,42],label:'TAKE THE MANAGER KEY CARD',requires:'canteen-dining',hint:'After the dining hall holds, take the key card from the manager’s desk south of the hallway.',done:'KEY CARD TAKEN · LOADING DOCK UNLOCKED',doneHint:'Go back to the hallway and through the dock door to the south-east.'}],
  puzzle:{crate:[26,4],plate:[31,4],task:'canteenHatch',door:'hatch'},
  supplies:[{id:'staging-canteen-pantry',at:[38,22],after:'canteen-kitchen',before:'canteen-dining'},{id:'staging-canteen-office',at:[29,41],after:'canteen-dining',before:'canteen-dock'}],
  exit:{at:[61,62],label:'Loading dock bay door',direction:'Cross the Loading Dock to the bay door in its southeast corner'},
  props:[
   // Locker room: two locker rows and a bench, centre aisle to the archway stays open.
   {t:'locker',x:10.45,z:24.5,w:.7,h:7},{t:'locker',x:18.55,z:24.5,w:.7,h:7},{t:'bench',x:14.5,z:23,w:3,h:.6},
   // Kitchen: two long counter/stove rows make narrow cooking aisles.
   {t:'counter',x:26,z:19,w:5,h:1.1},{t:'stove',x:32.5,z:19,w:4,h:1.1},{t:'stove',x:27.5,z:24.5,w:5,h:1.1},{t:'counter',x:35,z:24.5,w:6,h:1.1},
   {t:'sink',x:22.5,z:13,w:.9,h:2.2},{t:'counter',x:32.5,z:10.5,w:3,h:.9},{t:'freezer',x:40.5,z:12,w:.8,h:3.2},{t:'freezer',x:36.4,z:11,w:.7,h:1.6},
   // Pantry shelves stay out of the crate lane (z 4).
   {t:'shelf',x:24.8,z:7,w:1.4,h:.7},{t:'shelf',x:32.6,z:7,w:2,h:.7},{t:'shelf',x:28.5,z:2.3,w:3,h:.6},{t:'stripe',x:31,z:5.4,w:1.4,h:.1},
   // Dining: table rows leave a central hold space.
   ...[8,14,20,26].flatMap(z=>[{t:'table',x:47,z,w:2.6,h:1.2},{t:'table',x:60,z,w:2.6,h:1.2}]),{t:'table',x:53.5,z:8,w:2.6,h:1.2},{t:'table',x:53.5,z:26,w:2.6,h:1.2},
   ...[8,14,20,26].flatMap(z=>[{t:'chair',x:47,z:z-1,w:.5,h:.5},{t:'chair',x:60,z:z+1,w:.5,h:.5}]),{t:'counter',x:44,z:16.5,w:.9,h:2},
   // Toilets: stall partitions along the south wall.
   ...[11.9,14.4,16.9].map(x=>({t:'partition',x,z:45.6,w:.18,h:2.8})),{t:'sink',x:19.4,z:41,w:.7,h:2.2},
   // Manager office.
   {t:'desk',x:26.5,z:44,w:3,h:1.2},{t:'shelf',x:31.5,z:42,w:.7,h:3},{t:'rug',x:26.5,z:43,w:4,h:3,color:0x4a3a2e},
   // Loading dock: pallets and a truck around an open fighting floor.
   {t:'truck',x:60.5,z:46,w:4,h:7},{t:'pallet',x:40,z:43,w:1.6,h:1.6},{t:'pallet',x:42,z:43,w:1.6,h:1.6},{t:'pallet',x:40,z:57,w:1.6,h:1.6},{t:'crates',x:46,z:60,w:2,h:1.4},
   {t:'pallet',x:54,z:42,w:1.6,h:1.6},{t:'crates',x:56,z:58,w:1.4,h:2},{t:'stripe',x:62,z:60,w:.15,h:6},{t:'stripe',x:58.5,z:64.4,w:7,h:.15},
   {t:'drain',x:24,z:34,w:1,h:.6},{t:'drain',x:44,z:34,w:1,h:.6},{t:'drain',x:60,z:34,w:1,h:.6},
   // Staff entrance coat lockers and a bench; dining buffet; dock racking along the west wall.
   {t:'locker',x:.45,z:30,w:.7,h:3.4},{t:'locker',x:.45,z:38,w:.7,h:3.4},{t:'bench',x:4,z:27.4,w:3,h:.6},{t:'rug',x:4,z:34,w:4,h:4,color:0x3a3428},
   {t:'counter',x:54,z:4.45,w:6,h:.8},{t:'shelf',x:36.45,z:46,w:.7,h:4},{t:'shelf',x:36.45,z:58,w:.7,h:4},{t:'crates',x:44,z:50.5,w:1.4,h:1.4},{t:'pallet',x:56,z:52,w:1.6,h:1.6},{t:'barrier',x:57.5,z:51.2,w:.5,h:1.6},
  ]},
 {id:'dormitory',ox:383,name:'Dormitory',description:'Hunt through the bunk corridor, escape the steam showers, defend the laundry console and break the Matriarch in the rec room.',
  spawn:[4,34],
  rooms:[['ARRIVAL STAIRWELL',0,27,9,15],['BUNK CORRIDOR',9,33,56,3],['BUNK ROOM A',10,19,10,11],['BUNK ROOM B',22,19,10,11],['BUNK ROOM C',34,19,10,11],['BUNK ROOM D',10,39,10,11],['BUNK ROOM E',22,39,10,11],['SHOWER BLOCK',34,39,12,14],['LAUNDRY',47,14,18,16],['REC ROOM',48,39,17,27]],
  floor:[[13,30,3,3],[25,30,3,3],[37,30,3,3],[13,36,3,3],[25,36,3,3],[38,36,3,3],[53,30,3,3],[54,36,3,3]],
  doors:[{key:'showers',x:39,z:37,axis:'x'},{key:'laundry',x:54,z:31,axis:'x'},{key:'rec',x:55,z:37,axis:'x'}],
  locks:[
   {door:'showers',open:{task:'dormKey'},reason:'SHOWER BLOCK LOCKED · FIND THE WARDEN KEY',lead:[40,21],leadLabel:'The warden’s master key'},
   {door:'laundry',open:{task:'dormValve'},reason:'LAUNDRY STEAM-LOCKED · SHUT THE STEAM MAIN',lead:[40,51],leadLabel:'The shower block steam main'},
   {door:'rec',open:{task:'dormChute'},reason:'REC ROOM SEALED · RELEASE THE LAUNDRY CHUTE',lead:[62,16],leadLabel:'The laundry chute release'},
  ],
  zones:[
   {id:'dorm-bunks',label:'BUNK CORRIDOR HUNT',total:30,batch:6,liveCap:15,corners:[[15,21],[27,21],[15,47],[27,47],[62,34]],launch:[18,46,33,35],objective:'hunt'},
   {id:'dorm-showers',label:'STEAM SHOWER SWARM',total:36,batch:7,liveCap:16,corners:[[35,40],[44,40],[35,51],[44,51]],launch:[35,44,40,51],after:{task:'dormKey'},objective:'escape'},
   {id:'dorm-laundry',label:'LAUNDRY DEFENSE',total:44,batch:7,liveCap:18,corners:[[48,15],[63,15],[48,28],[63,28]],launch:[48,63,15,28],after:{task:'dormValve'},objective:'protect'},
   {id:'dorm-rec',label:'REC ROOM MATRIARCH',total:60,batch:9,liveCap:21,corners:[[49,40],[63,40],[49,64],[63,64]],launch:[49,63,40,64],after:{task:'dormChute'},boss:true},
  ],
  routes:[
   {task:'dormKey',at:[40,21],label:'TAKE THE WARDEN MASTER KEY',requires:'dorm-bunks',hint:'Search the north-east bunk room (C) for the warden’s master key.',done:'MASTER KEY TAKEN · SHOWER BLOCK UNLOCKED',doneHint:'The shower block door is south of the corridor.'},
   {task:'dormValve',at:[40,51],label:'SHUT OFF THE STEAM MAIN',requires:'dorm-showers',hint:'Turn off the steam main at the back of the shower block.',done:'STEAM MAIN OFF · LAUNDRY UNLOCKED',doneHint:'The laundry door is north of the corridor, at the east end.'},
   {task:'dormChute',at:[62,16],label:'RELEASE THE LAUNDRY CHUTE',requires:'dorm-laundry',hint:'Release the chute lock in the laundry’s north-east corner.',done:'CHUTE RELEASED · REC ROOM UNLOCKED',doneHint:'The rec room door is south of the corridor, at the east end.'},
  ],
  supplies:[{id:'staging-dorm-bunk',at:[43,34],after:'dorm-bunks',before:'dorm-showers'},{id:'staging-dorm-laundry',at:[56,27],after:'dorm-laundry',before:'dorm-rec'}],
  exit:{at:[61,63],label:'Rec room fire exit',direction:'Cross the Rec Room to the fire exit in its southeast corner'},
  props:[
   // Bunk rooms: bunks on both side walls, the centre stays open to each archway.
   ...[10,22,34].flatMap(ox=>[{t:'bunk',x:ox+1,z:21.5,w:1.4,h:2.6},{t:'bunk',x:ox+1,z:26,w:1.4,h:2.6},{t:'bunk',x:ox+8.6,z:21.5,w:1.4,h:2.6},{t:'locker',x:ox+9,z:26.5,w:.7,h:2.2}]),
   ...[10,22].flatMap(ox=>[{t:'bunk',x:ox+1,z:42,w:1.4,h:2.6},{t:'bunk',x:ox+1,z:46.5,w:1.4,h:2.6},{t:'bunk',x:ox+8.6,z:42,w:1.4,h:2.6},{t:'bunk',x:ox+8.6,z:46.5,w:1.4,h:2.6}]),
   {t:'desk',x:39,z:19.8,w:2.4,h:.8},
   // Shower block: stall partitions along both side walls.
   ...[41,44,47].flatMap(z=>[{t:'partition',x:35.4,z,w:2.8,h:.18},{t:'partition',x:44.6,z,w:2.8,h:.18}]),{t:'bench',x:39.5,z:49.8,w:2.4,h:.5},{t:'drain',x:39.5,z:42,w:.6,h:.6},{t:'drain',x:39.5,z:49,w:.6,h:.6},
   // Laundry: washer banks and folding tables.
   ...[49,51,53].map(x=>({t:'washer',x,z:14.6,w:1.5,h:1.1})),...[57,59].map(x=>({t:'washer',x,z:14.6,w:1.5,h:1.1})),...[17.5,20.5,23.5].map(z=>({t:'washer',x:47.6,z,w:1.1,h:1.5})),
   {t:'table',x:59.5,z:24,w:3.2,h:1.2},{t:'table',x:52,z:25.5,w:1.2,h:3},
   // Rec room: pool table, sofas facing a TV wall, a ping-pong table.
   {t:'pool',x:53,z:46,w:3.2,h:1.8},{t:'sofa',x:52,z:57,w:3,h:.9},{t:'sofa',x:59,z:57,w:3,h:.9},{t:'console',x:55.5,z:64.5,w:4,h:.5},{t:'table',x:60,z:44,w:2.6,h:1.4},{t:'rug',x:55.5,z:60,w:9,h:4},{t:'shelf',x:48.4,z:52,w:.7,h:3},
  ]},
 {id:'office',ox:450,name:'Office Block',description:'Clear a cubicle maze, hold the boardroom, protect the server upload and win the rooftop fight to the helipad.',
  spawn:[4,34],
  rooms:[['LOBBY',0,26,10,17],['MAIN CORRIDOR',10,33,55,3],['CUBICLE FLOOR',11,4,28,26],['BOARDROOM',42,12,18,18],['COPY ROOM',11,39,9,8],['SERVER ROOM',24,39,19,17],['STAIRWELL',48,39,8,7],['ROOFTOP',44,49,21,18]],
  floor:[[16,30,3,3],[31,30,3,3],[49,30,3,3],[14,36,3,3],[32,36,3,3],[50,36,3,3],[50,46,3,3]],
  doors:[{key:'board',x:50,z:31,axis:'x'},{key:'server',x:33,z:37,axis:'x'},{key:'stairs',x:51,z:37,axis:'x'}],
  locks:[
   {door:'board',open:{zone:'office-cubicles'},reason:'BOARDROOM LOCKED · CLEAR THE CUBICLE FLOOR'},
   {door:'server',open:{task:'officeBadge'},reason:'SERVER ROOM · NEEDS AN EXECUTIVE BADGE',lead:[57,14],leadLabel:'The executive access badge'},
   {door:'stairs',open:{task:'officeUpload'},reason:'ROOF STAIRS LOCKED · FINISH THE SERVER UPLOAD',lead:[33,53],leadLabel:'The server upload console'},
  ],
  zones:[
   {id:'office-cubicles',label:'CUBICLE HUNT',total:36,batch:7,liveCap:16,corners:[[12,5],[37,5],[12,28],[37,28]],launch:[12,37,5,28],objective:'hunt'},
   {id:'office-boardroom',label:'BOARDROOM STAND',total:44,batch:7,liveCap:18,corners:[[43,13],[58,13],[43,28],[58,28]],launch:[43,58,13,28],after:{zone:'office-cubicles'},objective:'hold'},
   {id:'office-server',label:'SERVER UPLOAD DEFENSE',total:52,batch:8,liveCap:19,corners:[[25,40],[41,40],[25,54],[41,54]],launch:[25,41,40,54],after:{task:'officeBadge'},objective:'protect'},
   {id:'office-roof',label:'ROOFTOP MATRIARCH',total:80,batch:10,liveCap:24,corners:[[45,50],[63,50],[45,65],[63,65]],launch:[45,63,50,65],after:{task:'officeUpload'},boss:true},
  ],
  routes:[
   {task:'officeBadge',at:[57,14],label:'TAKE THE EXECUTIVE BADGE',requires:'office-boardroom',hint:'Take the executive badge from the boardroom’s north-east cabinet.',done:'BADGE TAKEN · SERVER ROOM UNLOCKED',doneHint:'The server room door is south of the corridor.'},
   {task:'officeUpload',at:[33,53],label:'UPLOAD THE FACILITY ARCHIVE',requires:'office-server',hint:'Use the console at the back of the server room to upload the archive.',done:'ARCHIVE UPLOADED · ROOF STAIRS UNLOCKED',doneHint:'Take the stairwell door at the east end of the corridor up to the roof.'},
  ],
  supplies:[{id:'staging-office-copy',at:[29,34],after:'office-boardroom',before:'office-server'},{id:'staging-office-stairs',at:[52,41],after:'office-server',before:'office-roof'}],
  exit:{at:[61,64],label:'Rooftop helipad',direction:'Cross the rooftop to the helipad in its southeast corner'},
  props:[
   {t:'desk',x:6,z:30,w:3.2,h:1},{t:'sofa',x:2,z:38,w:.9,h:3},{t:'rug',x:5,z:34,w:5,h:5,color:0x2f3b48},
   // Cubicle maze: pods of low partitions with a desk, alternating open sides.
   ...[[15,8],[21,8],[27,8],[33,8],[15,14],[21,14],[27,14],[33,14],[15,21],[21,21],[27,21],[33,21]].flatMap(([x,z],i)=>{const s=i%2?1:-1;return [{t:'partition',x,z:z-1.3,w:2.8,h:.16},{t:'partition',x:x+s*1.3,z,w:.16,h:2.8},{t:'desk',x:x-s*.6,z:z-.6,w:1.2,h:.9}];}),
   {t:'shelf',x:11.4,z:16,w:.7,h:4},{t:'shelf',x:38.6,z:12,w:.7,h:4},
   // Boardroom: long table set north of the hold space, cabinets on the walls.
   {t:'table',x:50.5,z:17,w:8,h:1.6},...[47,49.5,52,54.5].flatMap(x=>[{t:'chair',x,z:15.7,w:.5,h:.5},{t:'chair',x,z:18.3,w:.5,h:.5}]),{t:'shelf',x:57,z:12.4,w:2.4,h:.6},{t:'console',x:42.4,z:21,w:.5,h:3},
   // Copy room.
   {t:'console',x:12,z:41,w:1,h:1.6},{t:'shelf',x:19.4,z:43,w:.7,h:3},
   // Server room: rack rows either side of a central aisle.
   ...[43.5,48.5].flatMap(z=>[{t:'rack',x:28.5,z,w:5,h:1},{t:'rack',x:37.5,z,w:5,h:1}]),{t:'console',x:33,z:54.6,w:2,h:.5},
   // Stairwell landing and rooftop plant.
   {t:'stripe',x:51,z:45.5,w:3,h:.15},{t:'ac',x:47,z:52.5,w:2.2,h:2.2},{t:'ac',x:61,z:52.5,w:2.2,h:2.2},{t:'ac',x:47,z:62,w:2.2,h:2.2},{t:'barrier',x:55,z:55,w:.7,h:2.4},{t:'helipad',x:58.5,z:61.5,w:6,h:5},
  ]},
];

function compile(raw){
 const ox=raw.ox,sp=p=>shiftPoint(ox,p),sr=r=>shiftRect(ox,r);
 const rooms=raw.rooms.map(([name,x,z,w,h])=>Object.freeze({x:x+ox,z,w,h,name,floorMask:true,operation:raw.id}));
 const floor=[...(raw.floorOnly?[]:raw.rooms.map(([,x,z,w,h])=>[x+ox,z,w,h])),...raw.floor.map(sr)];
 const zones=raw.zones.map(z=>Object.freeze({id:z.id,label:z.label,total:z.total,dailyTotal:z.total,batch:z.batch,liveCap:z.liveCap,legacyTotal:z.total,corners:z.corners.map(sp),bounds:[z.launch[0]+ox,z.launch[1]+ox,z.launch[2],z.launch[3]],interactive:true,boss:!!z.boss,operation:raw.id,after:z.after??null,objective:z.objective??null,training:!!z.training}));
 const routes=raw.routes.map(r=>Object.freeze({id:'route-'+r.task,task:r.task,operation:raw.id,x:r.at[0]+ox,z:r.at[1],label:r.label,requires:r.requires,hint:r.hint,doneToast:r.done,doneHint:r.doneHint}));
 return Object.freeze({...raw,spawn:sp(raw.spawn),rooms,floor,zones,routes,
  doors:raw.doors.map(d=>({...d,x:d.x+ox})),
  locks:raw.locks.map(l=>({...l,lead:l.lead?sp(l.lead):null})),
  puzzle:raw.puzzle?{crate:sp(raw.puzzle.crate),plate:sp(raw.puzzle.plate),task:raw.puzzle.task,door:raw.puzzle.door??null}:null,
  marks:(raw.marks??[]).map(sp),targets:(raw.targets??[]).map(sp),
  supplies:(raw.supplies??[]).map(s=>({...s,at:sp(s.at)})),
  exit:{x:raw.exit.at[0]+ox,z:raw.exit.at[1],label:raw.exit.label,direction:raw.exit.direction},
  props:raw.props.map(p=>({...p,x:p.x+ox}))});
}
export const PACK_LEVELS=Object.freeze(RAW.map(compile));
const byId=Object.fromEntries(PACK_LEVELS.map(level=>[level.id,level]));
export const PACK_OPERATION_IDS=Object.freeze(PACK_LEVELS.map(l=>l.id));
export const PACK_CAMPAIGN_IDS=Object.freeze(PACK_LEVELS.filter(l=>!l.training).map(l=>l.id));
export function packLevel(id){return byId[id]??null;}
/** Door list in fixed order; index = PACK_FIRST_DOOR + position. */
export const PACK_DOORS=Object.freeze(PACK_LEVELS.flatMap(level=>level.doors.map(d=>Object.freeze({x:d.x,z:d.z,axis:d.axis}))));
const doorIndex=new Map();{let i=PACK_FIRST_DOOR;for(const level of PACK_LEVELS)for(const d of level.doors)doorIndex.set(level.id+':'+d.key,i++);}
export function packDoorIndex(levelId,key){return doorIndex.get(levelId+':'+key)??-1;}
export const PACK_ROOMS=Object.freeze(PACK_LEVELS.flatMap(level=>level.rooms));
export const PACK_ZONES=Object.freeze(PACK_LEVELS.flatMap(level=>level.zones));
export const PACK_ROUTES=Object.freeze(PACK_LEVELS.flatMap(level=>level.routes));
export const PACK_TASKS=Object.freeze([...new Set(PACK_LEVELS.flatMap(level=>[...level.routes.map(r=>r.task),...(level.puzzle?[level.puzzle.task]:[]),...(level.training?['bootSupplies']:[])]))]);
export const PACK_PROPS=Object.freeze(PACK_LEVELS.flatMap(level=>level.props));
export const PACK_SUPPLIES=Object.freeze(PACK_LEVELS.flatMap(level=>level.supplies.filter(s=>s.id).map(s=>Object.freeze({id:s.id,operation:level.id,x:s.at[0],z:s.at[1],after:s.after,before:s.before}))));
export const PACK_PRIOR=ALL_PRIOR;
export function carvePack(carve){for(const level of PACK_LEVELS)for(const rect of level.floor)carve(...rect);}
export function packCover(){return propCover(PACK_PROPS);}
export function addPackProps(scene,cover){cover.push(...packCover());return buildProps(scene,PACK_PROPS,'level-pack-furniture');}
/** Condition: {zone:id} cleared, {task:id} done. */
export function packConditionMet(cond,{zones,tasks}){if(!cond)return true;if(cond.zone)return zones.find(z=>z.id===cond.zone)?.status==='cleared';if(cond.task)return tasks?.[cond.task]===true;return true;}
/** Progression lock rules [doorIndex, locked, reason] for every pack door. */
export function packLockRules(state){
 const rules=[];
 for(const level of PACK_LEVELS)for(const lock of level.locks){
  const index=packDoorIndex(level.id,lock.door),here=state.operationId===level.id;
  const sealed=(lock.sealed??[]).some(id=>state.zones.find(z=>z.id===id)?.status==='active');
  const open=here&&packConditionMet(lock.open,{zones:state.zones,tasks:state.operationTasks})&&!sealed;
  rules.push([index,!open,here?(sealed?'SECTOR SEALED · ELIMINATE THE HORDE':lock.reason):`${level.name.toUpperCase()} TRANSFER SEALED`]);
 }
 return rules;
}
/** Locked-door guidance targets [doorIndex,{x,z},label] for the current operation. */
export function packDoorLeads(state){
 const level=byId[state.operationId];if(!level)return [];
 return level.locks.filter(l=>l.lead).map(l=>[packDoorIndex(level.id,l.door),{x:l.lead[0],z:l.lead[1]},l.leadLabel]);
}
export function packOperationComplete(id,state){
 const level=byId[id];if(!level)return false;
 const tasks=state.operationTasks??{};
 return level.zones.every(z=>state.zones.find(item=>item.id===z.id)?.status==='cleared')&&level.routes.every(r=>tasks[r.task]===true)&&(!level.puzzle||tasks[level.puzzle.task]===true);
}
export function packGuidanceSteps(id,state){
 const level=byId[id];if(!level)return [];
 const tasks=state.operationTasks??{},cleared=zone=>state.zones.find(z=>z.id===zone)?.status==='cleared',steps=[];
 const routeStep=r=>({label:r.label.charAt(0)+r.label.slice(1).toLowerCase(),done:tasks[r.task]===true,hint:r.hint,target:{task:r.task}});
 const zoneStep=z=>({label:`Clear the ${z.label.toLowerCase()}`,done:cleared(z.id),hint:z.objective?{hold:'Stand in the marked circle until the bar fills, then beat the last wave.',hunt:'Kill the gold elite before it escapes, then beat the last wave.',protect:'Keep roaches off the marked console until its timer ends.',escape:'Run for the marked exit before the steam builds up.'}[z.objective]:z.boss?'Kill the Matriarch and every roach with her.':'Beat every roach in this area.',target:{zone:z.id}});
 if(id==='canteen')steps.push(zoneStep(level.zones[0]),zoneStep(level.zones[1]),{label:'Weight the pantry plate',done:tasks.canteenHatch===true,hint:'In the pantry north of the kitchen, push the crate onto the yellow plate to free the serving hatch.',target:{plate:level.puzzle.plate,task:level.puzzle.task}},zoneStep(level.zones[2]),routeStep(level.routes[0]),zoneStep(level.zones[3]));
 else if(id==='bootcamp')steps.push({label:'Finish the drills',done:tasks.bootPlate===true&&tasks.bootSupplies===true,hint:'Follow the yellow training cards.',target:tasks.bootPlate?{point:level.supplies[0].at}:{plate:level.puzzle.plate,task:level.puzzle.task}},zoneStep(level.zones[0]));
 else for(const zone of level.zones){steps.push(zoneStep(zone));for(const route of level.routes.filter(r=>r.requires===zone.id))steps.push(routeStep(route));}
 return steps;
}

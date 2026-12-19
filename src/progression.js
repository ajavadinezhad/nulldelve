import {dailyVariant,DAILY_TWIST_IDS} from './daily-rules.js?v=gunswap-r95';
import {annexMechanismPanel,annexMechanismSolved} from './annex-mechanisms.js?v=gunswap-r95';
import {freightEscortStatus,FREIGHT_ESCORT_DURATION,freightEscortPhaseReady} from './freight-escort.js?v=gunswap-r95';
import {initialMechanism,mechanismAction,mechanismSolved,mechanismStateValid,mechanismPanel,nextMechanismAction} from './physical-puzzles.js?v=gunswap-r95';
import {puzzleAccessVisible,puzzleAccessPoint} from './puzzle-access.js?v=gunswap-r95';
import {OPERATION_ROUTES} from './operation-routes.js?v=gunswap-r95';
import {deviceInPlay,hivePuzzlesActive} from './hive-puzzles.js?v=gunswap-r95';
import {WIRE_LAYOUT,WIRE_SOLUTION,junctionPorts,createWireCircuit,rotateJunction,powerCircuit} from './wire-circuit.js?v=gunswap-r95';
import {DIFFICULTY_RULES} from './difficulty.js?v=gunswap-r95';
import {buildSquadQueue,hashSeed} from './enemy-squads.js?v=gunswap-r95';
import {actionRoomTotal,actionLiveCap,actionBatch,actionSpawnCount,BURST_SPAWN_GAP,puzzlesOptional,burstShape} from './action-rooms.js?v=gunswap-r95';
import {hiveConfig,hiveDoors,createHiveState,tickHive,hiveRoomAt,serializeHive,restoreHive} from './hive-spread.js?v=gunswap-r95';
import {campaignThreat,encounterDepth} from './campaign-threat.js?v=gunswap-r95';
import {PACK_ZONES,PACK_TASKS,PACK_OPERATION_IDS,packLockRules,packDoorLeads,packConditionMet} from './level-pack.js?v=gunswap-r95';
import {ZONE_OBJECTIVES,OBJECTIVE_RULES,createObjective,stepObjective,damageObjective,isSaboteurSpawn,burstSize,finalBurst,normalizeObjective} from './room-objectives.js?v=gunswap-r95';
export function progressionSequences(remix=false){return remix?{archive:['square','triangle','circle'],power:['power-c','power-a','power-b'],valves:['valve-b','valve-a','valve-b','valve-a']}:{archive:['triangle','circle','square'],power:['power-a','power-b','power-c'],valves:['valve-a','valve-b','valve-a','valve-b']};}
// Facility progression is pure state, independent of rendering and collision.
// Door 0's pressure-plate power requirement remains owned by pressure-puzzle.js.
export const ARTIFACTS=Object.freeze([
 {id:'artifact-archive',kind:'artifact',x:12,z:13,label:'ETCHED ARCHIVE RELIC'},
 {id:'artifact-generator',kind:'artifact',x:29,z:54,label:'GENERATOR CORE RELIC'},
 {id:'artifact-containment',kind:'artifact',x:94,z:36,label:'CONTAINMENT SEAL RELIC'},
].map(Object.freeze));
export const SIGNAL_TASKS=['signalMotorA','signalMotorB','signalMotorC','signalLoad','signalAntennaA','signalAntennaB','signalShutdown','signalSent'];
export const signalFeederTargets=remix=>remix?[6,3]:[5,4];
export const FREIGHT_TASKS=['freightDrain','freightSwitchA','freightSwitchB','freightDispatch','freightManifest','freightRelease'];
export const freightTrackTarget=remix=>remix?[0,1]:[1,0];
export const HOSPITAL_TASKS=['hospitalFuse','hospitalPower','hospitalSample','hospitalAuth','hospitalValveA','hospitalValveB','hospitalValveC','hospitalSterile'];
export const hospitalAirlockTarget=remix=>remix?[1,2,1]:[2,1,0];
export const hospitalFlowSequence=remix=>remix?['hospitalValveC','hospitalValveA','hospitalValveB']:['hospitalValveA','hospitalValveB','hospitalValveC'];
export function createOperationTasks(){return {...Object.fromEntries([...HOSPITAL_TASKS,...FREIGHT_TASKS,...SIGNAL_TASKS,...PACK_TASKS].map(task=>[task,false])),...Object.fromEntries(OPERATION_ROUTES.map(route=>[route.task,false])),signalLoadout:{feeders:[-1,-1,-1]},freightRoute:{switches:[0,0],running:false,remaining:0,delivered:false},hospitalAirlock:{settings:[0,0,0],running:false,remaining:0},generatorDefense:{started:false,progress:0,jammed:false,completed:false,saboteurIds:[]},commandFuse:false,genInserted:false,commandRepair:false,researchCoolant:false,evacPower:false,nestRelay:{started:false,remaining:0,linked:false,decoded:false}};}
export function createProgression({doors,enemies,spawnEnemy,onToast=()=>{},onHint=()=>{},getDifficulty=()=> 'normal',remix=false,seed=null,isOpen=()=>true,onHazard=()=>{},onEnemyEscaped=()=>{},onGoal=null,actionRooms=false,hiveSpread=false,onHive=()=>{}}){
  const goalToast=text=>(onGoal??onToast)(text);
  const initialSequences=progressionSequences(remix);
  const devices=[
    {id:'glyph-circle',kind:'glyph',glyph:'circle',x:4,z:5,label:'CIRCLE',active:false,progress:0},
    {id:'glyph-triangle',kind:'glyph',glyph:'triangle',x:8,z:5,label:'TRIANGLE',active:false,progress:0},
    {id:'glyph-square',kind:'glyph',glyph:'square',x:12,z:5,label:'SQUARE',active:false,progress:0},
    {id:'relay-a',kind:'relay',x:19.5,z:7,label:'CHARGE RELAY',active:false,progress:0},
    {id:'relay-b',kind:'relay',x:27,z:13,label:'RECEIVING RELAY',active:false,progress:0},
    ...[{id:'power-a',x:54,z:35,label:'ROUTING CONSOLE'},{id:'power-b',x:65,z:26,label:'ROUTING CONSOLE'},{id:'power-c',x:60,z:35,label:'ROUTING CONSOLE'}].map(d=>({...d,kind:'power',active:false,progress:0})),
    ...[{id:'valve-a',x:79,z:34,label:'PRESSURE VALVE'},{id:'valve-b',x:92,z:26,label:'PRESSURE VALVE'}].map(d=>({...d,kind:'valve',active:false,progress:0})),
    ...WIRE_LAYOUT.map(d=>({...d,kind:'wire',active:false,progress:0})),
    ...ARTIFACTS.map(d=>({...d,active:false,progress:0})),
    ...[{id:'task-fuse',task:'commandFuse',x:12,z:52,label:'MAINTENANCE FUSE'},{id:'task-generator',task:'commandRepair',x:35,z:56,label:'POWER HOUSE SUPPLY'},{id:'task-coolant',task:'researchCoolant',x:62,z:52,label:'TRANSIT COOLANT'},{id:'task-evac',task:'evacPower',x:92,z:52,label:'EVAC POWER'},{id:'task-signal-a',task:'nestStart',x:55,z:50,label:'SIGNAL TRANSMITTER'},{id:'task-signal-b',task:'nestLink',x:82,z:31,label:'SIGNAL RECEIVER'},{id:'task-signal-c',task:'nestDecode',x:61,z:12,label:'SIGNAL DECODER'}].map(d=>({...d,kind:'task',active:false,progress:0})),
    ...[{id:'log-lab',x:66,z:8,label:'RESEARCH LOG 1',text:'Specimen 07 responds to electrical pulses. The power network became its nervous system.'},{id:'log-containment',x:94,z:30,label:'RESEARCH LOG 2',text:'Containment failed from inside. The colony learned the door access sequence.'},{id:'log-nest',x:92,z:14,label:'RESEARCH LOG 3',text:'The nest is a relay, not the source. Something beneath the facility is still transmitting.'}].map(d=>({...d,kind:'log',active:false,progress:0})),
  ];
  devices.push(...[{id:'hospital-fuse',task:'hospitalFuse',x:108,z:27,label:'PHARMACY POWER FUSE'},{id:'hospital-power',task:'hospitalPower',x:118,z:57,label:'EMERGENCY SUPPLY'},{id:'hospital-sample',task:'hospitalSample',x:114,z:7,label:'SEALED TRIAGE SAMPLE'},{id:'hospital-auth',task:'hospitalAuth',x:132,z:12,label:'WARD SAMPLE DIAGNOSTICS'},{id:'hospital-oxygen',task:'hospitalValveA',x:130,z:27,label:'THEATRE OXYGEN'},{id:'hospital-filter',task:'hospitalValveB',x:142,z:27,label:'THEATRE FILTER'},{id:'hospital-saline',task:'hospitalValveC',x:140,z:35,label:'THEATRE EXHAUST'}].map(d=>({...d,kind:'task',active:false,progress:0})));
  devices.push({id:'hospital-cycle',task:'hospitalSterile',kind:'task',x:136,z:36,label:'AIRLOCK CYCLE',active:false,progress:0});
  devices.push(...[{id:'freight-pump',task:'freightDrain',x:158,z:29,label:'FLOOD PUMP BREAKER'},{id:'freight-switch-a',task:'freightSwitchA',x:180,z:29,label:'WEST TRACK SWITCH'},{id:'freight-switch-b',task:'freightSwitchB',x:192,z:35,label:'EAST TRACK SWITCH'},{id:'freight-dispatch',task:'freightDispatch',x:189,z:29,label:'CARGO DISPATCH'},{id:'freight-manifest',task:'freightManifest',x:191,z:7,label:'QUARANTINE CARGO MANIFEST'},{id:'freight-release',task:'freightRelease',x:190,z:55,label:'RAIL EXTRACTION RELEASE'}].map(d=>({...d,kind:'task',active:false,progress:0})));
  devices.push(...[{id:'signal-motor-a',task:'signalMotorA',x:207,z:29,label:'2 kW VENTILATION MOTOR'},{id:'signal-motor-b',task:'signalMotorB',x:213,z:34,label:'3 kW ANTENNA MOTOR'},{id:'signal-motor-c',task:'signalMotorC',x:218,z:28,label:'4 kW UPLINK MOTOR'},{id:'signal-load',task:'signalLoad',x:212,z:26,label:'FEEDER DISTRIBUTION TEST'},{id:'signal-antenna-a',task:'signalAntennaA',x:230,z:27,label:'ISOLATE WEST ANTENNA FEED'},{id:'signal-antenna-b',task:'signalAntennaB',x:243,z:34,label:'ISOLATE EAST ANTENNA FEED'},{id:'signal-shutdown',task:'signalShutdown',x:237,z:34,label:'CUT COLONY TRANSMITTER'},{id:'signal-send',task:'signalSent',x:237,z:8,label:'TRANSMIT EXPERIMENT EVIDENCE'}].map(d=>({...d,kind:'task',active:false,progress:0})));
  devices.push(...OPERATION_ROUTES.map(route=>({...route,kind:'task',active:false,progress:0})));
  // Fun pass: rooms are about half their old size and end on a short final burst.
  // previousTotal keeps older checkpoints (with the longer queues) loadable.
  const definitions=[
    {id:'security',label:'SECURITY PURGE',total:8,batch:3,liveCap:6,legacyTotal:24,corners:[[20,6],[27,6],[20,14],[27,14]]},
    {id:'storage',label:'STORAGE AMBUSH',total:14,previousTotal:24,batch:4,liveCap:10,legacyTotal:40,bounds:[20,26,23,29],corners:[[19.5,22],[27,22],[19.5,30],[27,30]]},
    {id:'command',label:'COMMAND MUTATION',total:20,previousTotal:36,batch:5,liveCap:12,legacyTotal:48,bounds:[35,42,6,13],corners:[[34,5],[43,5],[34,14],[43,14]],boss:true},
    {id:'lab',label:'BIO LAB OUTBREAK',total:24,previousTotal:44,batch:6,liveCap:16,legacyTotal:32,bounds:[54,65,7,14],corners:[[52,5],[67,5],[52,16],[67,16]]},
    {id:'reactor',label:'REACTOR SWARM',total:30,previousTotal:58,batch:7,liveCap:18,legacyTotal:40,bounds:[54,65,26,34],corners:[[52,24],[67,24],[52,36],[67,36]]},
    {id:'containment',label:'CONTAINMENT BREACH',total:40,previousTotal:80,batch:9,liveCap:22,legacyTotal:48,bounds:[78,93,26,34],corners:[[76,24],[95,24],[76,36],[95,36]]},
    {id:'generator',label:'GENERATOR RESTART',total:22,previousTotal:42,batch:6,liveCap:14,legacyTotal:24,corners:[[27,45],[43,45],[27,61],[43,61]],interactive:true},
    {id:'transit',label:'TRANSIT PURGE',total:32,previousTotal:64,batch:8,liveCap:20,legacyTotal:40,corners:[[53,50],[67,50],[53,61],[67,57]],interactive:true,boss:true},
    {id:'evacuation',label:'EVACUATION LOCKDOWN',total:46,previousTotal:94,batch:10,liveCap:23,legacyTotal:60,corners:[[77,45],[95,45],[77,61],[95,61]],interactive:true,boss:true},
    {id:'nest',label:'NEST CORE HORDE',total:90,dailyTotal:64,previousTotal:180,batch:11,liveCap:24,legacyTotal:64,bounds:[78,93,7,14],corners:[[76,5],[95,5],[76,16],[95,16]],boss:true},
    {id:'freight-pumps',label:'PUMP HALL BREACH',total:24,dailyTotal:20,previousTotal:46,batch:5,liveCap:12,legacyTotal:32,corners:[[155,24],[170,24],[155,36],[170,36]],bounds:[156,169,25,35],interactive:true},
    {id:'freight-yard',label:'LOADING YARD SWARM',total:36,dailyTotal:28,previousTotal:73,batch:7,liveCap:17,legacyTotal:48,corners:[[179,24],[194,24],[179,36],[194,36]],bounds:[180,193,25,35],interactive:true},
    {id:'freight-cold',label:'COLD CHAIN LOCKDOWN',total:48,dailyTotal:36,previousTotal:96,batch:9,liveCap:21,legacyTotal:64,corners:[[179,5],[194,5],[179,16],[194,16]],bounds:[180,193,6,15],interactive:true,boss:true},
    {id:'hospital-triage',label:'TRIAGE OUTBREAK',total:18,dailyTotal:16,previousTotal:35,batch:4,liveCap:10,legacyTotal:26,corners:[[105,5],[120,5],[105,16],[120,16]],bounds:[106,119,6,15],interactive:true},
    {id:'hospital-ward',label:'WARD INFESTATION',total:32,dailyTotal:26,previousTotal:62,batch:7,liveCap:16,legacyTotal:44,corners:[[129,5],[144,5],[129,16],[144,16]],bounds:[130,143,6,15],interactive:true},
    {id:'hospital-isolation',label:'QUARANTINE SWARM',total:48,dailyTotal:40,previousTotal:98,batch:9,liveCap:21,legacyTotal:70,corners:[[129,44],[144,44],[129,61],[144,61]],bounds:[130,143,46,60],interactive:true,boss:true},
    {id:'signal-yard',label:'BREAKER GALLERY BREACH',total:20,dailyTotal:16,previousTotal:40,batch:4,liveCap:10,legacyTotal:24,corners:[[205,24],[220,24],[205,36],[220,36]],bounds:[206,219,25,35],interactive:true},
    {id:'signal-relay',label:'ANTENNA HALL DEFENSE',total:38,dailyTotal:28,previousTotal:78,batch:7,liveCap:16,legacyTotal:44,corners:[[229,24],[244,24],[229,36],[244,36]],bounds:[230,243,25,35],interactive:true},
    {id:'signal-uplink',label:'TRANSMISSION CORE SWARM',total:60,dailyTotal:40,previousTotal:122,batch:9,liveCap:20,legacyTotal:68,corners:[[229,5],[244,5],[229,16],[244,16]],bounds:[230,243,6,15],interactive:true,boss:true},
    ...PACK_ZONES,
  ];
  // Pack zones (r72) sort after every original zone so legacy zone order is unchanged.
  definitions.sort((a,b)=>(Number(!!a.operation)-Number(!!b.operation))||a.total-b.total);
  const difficulty=()=>DIFFICULTY_RULES[getDifficulty()]??DIFFICULTY_RULES.normal;
  // Daily Breach keeps the pre-power-curve horde sizes (dailyTotal) for its stock loadout.
  // Action rooms (campaign, never Daily) fill each locked room with a real crowd.
  const actionOn=daily=>!!actionRooms&&!daily;
  const scaledTotal=(definition,daily=false)=>Math.max(1,Math.round((daily?definition.dailyTotal??definition.total:actionOn(daily)?actionRoomTotal(definition):definition.total)*(difficulty().waveSize??1)));
  const zones=definitions.map(d=>({id:d.id,label:d.label,status:'dormant',wave:[],liveCap:actionRooms?actionLiveCap(d):d.liveCap,total:scaledTotal(d),spawned:0,queued:0,remaining:0,queue:[],rewardQueue:[],spawnTimer:0,phaseRested:false,objective:null,burst:false}));
  // The game passes a fresh random seed per deployment; the default keeps tools and tests repeatable.
  const state={runSeed:Number.isSafeInteger(seed)&&seed>0&&seed<=0xffffffff?seed:1,devices,zones,clue:{x:9,z:13,label:'ARCHIVE PANEL'},remix:!!remix,daily:null,archive:{sequence:initialSequences.archive,input:[],solved:false,mechanism:initialMechanism('glyphs')},relay:{started:false,remaining:0,duration:8,completed:false},elapsed:0,totalEnemies:zones.reduce((sum,zone)=>sum+zone.total,0),liveCap:36,mission:'campaign',operationId:null,operationTasks:createOperationTasks(),circuit:createWireCircuit(),milestone:0,operationZoneIds:null,power:{sequence:initialSequences.power,input:[],solved:false,mechanism:initialMechanism('routing')},valves:{sequence:initialSequences.valves,input:[],solved:false,mechanism:initialMechanism('valves')},logs:[],artifacts:[],evacuation:{started:false,remaining:20,completed:false}};
  // Not saved: the deployment decides it. Puzzles turn optional only where action rooms say so.
  state.actionRooms=!!actionRooms;
  const optionalPuzzles=()=>!!actionRooms&&!state.daily&&puzzlesOptional(state.operationId);
  // Hive Spread (campaign only): nests replace the fixed room waves where an operation opts in.
  state.hiveSpread=!!hiveSpread&&!!actionRooms;state.hive=null;
  const hiveOn=()=>state.hiveSpread&&!state.daily&&state.mission==='campaign'&&!!hiveConfig(state.operationId);
  function ensureHive(){if(!hiveOn()){state.hive=null;return null;}if(!state.hive||state.hive.operation!==state.operationId)state.hive=createHiveState(state.operationId,{seed:state.runSeed});return state.hive;}
  state.clue.id='archive';state.clue.kind='clue';
  state.clues=[state.clue,{id:'signal',kind:'clue',x:216,z:25,label:'FEEDER CAPACITY PLATE'},{id:'freight',kind:'clue',x:164,z:25,label:'CARGO ROUTING PLATE'},{id:'hospital',kind:'clue',x:118,z:31,label:'HOSPITAL FLOW PLAQUE'},{id:'power',kind:'clue',x:59,z:33,label:'REACTOR ROUTING PLAQUE'},{id:'valves',kind:'clue',x:86,z:32,label:'CONTAINMENT MAINTENANCE PLAQUE'}];
  // Inspection describes the mechanism, never its hidden target/order.
  function clueText(id){if(id==='signal')return 'MOTORS 2 / 3 / 4 kW · FEEDER CAPACITIES '+signalFeederTargets(state.remix).join(' / ')+' kW';return {archive:'THREE SYMBOL INPUTS · ACCEPTED / REJECTED',power:'ROUTING INPUTS · ONLINE / OFFLINE',valves:'PRESSURE INPUTS · SAFE / UNSAFE',hospital:'PRESSURE CONTROLS · TEST AT THE CYCLE CONSOLE',freight:'TRACK CONTROLS · TEST AT DISPATCH'}[id]??'SYSTEM CONTROL';}
  function refreshClueLabels(){state.clue.label='ARCHIVE PANEL';}
  refreshClueLabels();
  const [security,storage,command,lab,reactor,containment,nest]=['security','storage','command','lab','reactor','containment','nest'].map(id=>zones.find(z=>z.id===id));
  const generator=zones.find(z=>z.id==='generator'),transit=zones.find(z=>z.id==='transit'),evacuationZone=zones.find(z=>z.id==='evacuation');
  const hospitalTriage=zones.find(z=>z.id==='hospital-triage'),hospitalWard=zones.find(z=>z.id==='hospital-ward'),hospitalIsolation=zones.find(z=>z.id==='hospital-isolation');
  const freightPumps=zones.find(z=>z.id==='freight-pumps'),freightYard=zones.find(z=>z.id==='freight-yard'),freightCold=zones.find(z=>z.id==='freight-cold');
  const [signalYard,signalRelay,signalUplink]=['signal-yard','signal-relay','signal-uplink'].map(id=>zones.find(z=>z.id===id));
  const living=enemy=>enemy&&enemy.hp>0;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  const inBounds=(p,minX,maxX,minZ,maxZ)=>p.x>=minX&&p.x<=maxX&&p.z>=minZ&&p.z<=maxZ;
  const hint=text=>onHint(text);
  let archiveEntered=false,securityEntered=false,lastEvacSecond=-1,lastSignalSecond=-1,nestExitAllowance=false,legacyNestEscape=false;

  // Only this function decides progression locks. A completed security puzzle must
  // never override the temporary storage/command combat seals on shared doors.
  function recomputeLocks(){
    const hive=ensureHive(),hiveOpen=hive?hiveDoors(hiveConfig(hive.operation)):[];
    const securityLocked=security.status!=='cleared',annexLocked=command.status!=='cleared';
    const active=zone=>zone.status==='active',nestSignalLocked=state.operationId==='nest'&&!state.operationTasks.nestRelay.decoded&&!nestExitAllowance,nestArtifactsLocked=state.mission==='campaign'&&state.artifacts.length<3&&!nestExitAllowance;
    const nestLockReason=nestArtifactsLocked?`NEST SEAL · ${state.artifacts.length} / 3 SOCKETS FILLED`:nestSignalLocked?'NEST SIGNAL SHIELD · LINK RELAYS AND DECODE':'SECTOR SEALED · ELIMINATE THE HORDE';
    const commandPowerLocked=state.operationId==='command'&&!state.operationTasks.commandRepair,researchExitLocked=state.operationId==='research'&&(!state.operationTasks.researchCoolant||transit.status!=='cleared');
    const rules=[
      [1,!state.archive.solved&&!optionalPuzzles(),'ARCHIVE CIPHER LOCKED'],
      [2,securityLocked||active(storage),active(storage)?'STORAGE SEALED · ELIMINATE THE HORDE':'SECURITY LOCKDOWN · LINK THE RELAYS AND CLEAR THE PURGE'],
      [3,active(storage),'STORAGE SEALED · ELIMINATE THE HORDE'],
      [4,active(command),'COMMAND SEALED · DEFEAT THE MUTATION HORDE'],
      [5,securityLocked||active(command),active(command)?'COMMAND SEALED · DEFEAT THE MUTATION HORDE':'SECURITY LOCKDOWN · LINK THE RELAYS AND CLEAR THE PURGE'],
      [6,annexLocked||active(lab)||commandPowerLocked,annexLocked?'ANNEX LOCKED · CLEAR COMMAND':active(lab)?'BIO LAB SEALED · ELIMINATE THE HORDE':'POWER CABLE BROKEN · RESTORE THE POWER HOUSE ROUTE'],
      [7,annexLocked||active(reactor),annexLocked?'ANNEX LOCKED · CLEAR COMMAND':'REACTOR SEALED · ELIMINATE THE HORDE'],
      [8,active(lab)||active(nest)||nestSignalLocked||nestArtifactsLocked,active(lab)||active(nest)?'SECTOR SEALED · ELIMINATE THE HORDE':nestLockReason],
      [9,active(reactor)||active(containment),'SECTOR SEALED · ELIMINATE THE HORDE'],
      [10,active(lab)||active(reactor),'SECTOR SEALED · ELIMINATE THE HORDE'],
      [11,active(nest)||active(containment)||nestSignalLocked||nestArtifactsLocked,active(containment)||active(nest)?'SECTOR SEALED · ELIMINATE THE HORDE':nestLockReason],
      [12,active(reactor)||active(transit)||!state.power.solved,active(reactor)||active(transit)?'REACTOR SEALED · ELIMINATE THE HORDE':'POWER OFFLINE · FIND THE ROUTING CLUE'],
      [13,active(containment)||active(evacuationZone)||!state.valves.solved,active(containment)||active(evacuationZone)?'CONTAINMENT SEALED · ELIMINATE THE HORDE':'PRESSURE LOCK · FIND THE MAINTENANCE CLUE'],
      [14,annexLocked||active(generator),active(generator)?'GENERATOR SEALED · CLEAR THE RESTART SWARM':'ANNEX LOCKED · CLEAR COMMAND'],
      [15,active(generator),'GENERATOR SEALED · CLEAR THE RESTART SWARM'],
      [16,active(generator)||active(transit),'TRANSIT SEALED · CLEAR THE SWARM'],
      [17,active(transit)||active(evacuationZone)||researchExitLocked,active(transit)||active(evacuationZone)?'EVACUATION SEALED · CLEAR THE SWARM':'COOLANT LOCK · COMPLETE THE TRANSIT PURGE'],
      [32,state.operationId!=='signal','COMMUNICATIONS TRANSFER SEALED'],
      [33,state.operationId!=='signal'||active(signalYard),'BREAKER GALLERY SEALED · CLEAR THE BREACH'],
      [34,state.operationId!=='signal'||!state.operationTasks.signalLoad||active(signalRelay),'FEEDER LOAD LOCK · BALANCE THE THREE MOTORS'],
      [35,state.operationId!=='signal'||!state.operationTasks.signalShutdown||active(signalUplink),'TRANSMITTER LOCK · ISOLATE BOTH ANTENNA FEEDS'],
      [36,state.operationId!=='signal'||!state.operationTasks.signalShutdown||active(signalRelay),'SERVICE ROUTE · CUT THE TRANSMITTER'],
      [37,state.operationId!=='signal'||!state.operationTasks.signalLoad,'SERVICE SHORTCUT · BALANCE THE FEEDERS'],
      [26,state.operationId!=='freight','FREIGHT TRANSFER SEALED'],
      [27,state.operationId!=='freight'||active(freightPumps),'PUMP HALL SEALED · CLEAR THE BREACH'],
      [28,state.operationId!=='freight'||!state.operationTasks.freightDrain||active(freightPumps)||active(freightYard),'FLOODED TRACK · RESTORE THE PUMP BREAKER'],
      [29,state.operationId!=='freight'||!state.operationTasks.freightManifest,'RAIL CONTROL LOCK · RECOVER THE CARGO MANIFEST'],
      [30,state.operationId!=='freight'||!state.operationTasks.freightRelease,'ARRIVAL BYPASS · RELEASE RAIL CONTROL'],
      [31,state.operationId!=='freight'||!state.operationTasks.freightDispatch||active(freightYard)||active(freightCold),'COLD CHAIN LOCK · DELIVER THE TRANSFER CARGO'],
      [18,state.operationId!=='hospital','HOSPITAL TRANSFER SEALED'],
      [19,state.operationId!=='hospital'||active(hospitalTriage),'HOSPITAL TRIAGE LOCKDOWN'],
      [20,state.operationId!=='hospital'||!state.operationTasks.hospitalPower||active(hospitalTriage),'HOSPITAL POWER OFFLINE · FIND THE PHARMACY FUSE'],
      [21,state.operationId!=='hospital'||hospitalTriage.status!=='cleared'||active(hospitalWard),'TRIAGE SEALED · CLEAR THE OUTBREAK'],
      [22,state.operationId!=='hospital'||!state.operationTasks.hospitalAuth||active(hospitalWard),'DIAGNOSTICS LOCK · AUTHENTICATE THE TRIAGE SAMPLE'],
      [23,state.operationId!=='hospital'||!state.operationTasks.hospitalSterile||active(hospitalIsolation),'QUARANTINE LOCK · STERILIZE SURGERY'],
      [24,state.operationId!=='hospital'||hospitalIsolation.status!=='cleared','PATIENT TRANSFER LOCK · CLEAR ISOLATION'],
      [25,state.operationId!=='hospital'||!state.operationTasks.hospitalSterile||active(hospitalWard),'THEATRE SERVICE LOCK · COMPLETE STERILIZATION'],
      ...packLockRules(state),
    ];
    for(const door of doors)door.hintTarget=null;
    for(const [index,rawLocked,reason] of rules){
      const door=doors[index];if(!door)continue;const locked=rawLocked&&!hiveOpen.includes(index);
      if(locked&&!door.progressLocked)door.open=false;
      door.progressLocked=locked;door.lockReason=locked?reason:'';
    }
    if(zones.some(active))return;
    const target=(index,point,label)=>{if(doors[index]?.progressLocked)doors[index].hintTarget={x:point.x,z:point.z,label};};
    if(doors[0]?.needsPower&&!doors[0].unlocked)doors[0].hintTarget={x:4,z:23.5,label:'A nearby floor circuit'};
    target(1,state.clue,'An Archive clue');
    for(const index of [2,5])if(securityLocked&&!optionalPuzzles())target(index,devices.find(d=>d.id===(state.relay.started?'relay-b':'relay-a')),state.relay.started?'The receiving Security relay':'The Security relay circuit');
    if(!state.power.solved)target(12,state.clues.find(c=>c.id==='power'),'A Reactor maintenance clue');
    if(!state.valves.solved)target(13,state.clues.find(c=>c.id==='valves'),'A Containment maintenance clue');
    if(commandPowerLocked&&!annexLocked){
      const tasks=state.operationTasks;let point,label;
      if(!tasks.commandFuse){point=devices.find(d=>d.task==='commandFuse');label='A missing service component';}
      else if(!tasks.genInserted){point=devices.find(d=>d.task==='commandRepair');label='The Power House supply';}
      else if(!tasks.generatorDefense.completed){point=devices.find(d=>d.task==='commandRepair');label=tasks.generatorDefense.jammed?'The jammed Power House restart console':'The unfinished Power House restart';}
      else{point=devices.find(d=>d.task==='commandRepair');label='The supply cable network';}
      target(6,point,label);
    }
    if(researchExitLocked){const point=!state.power.solved?state.clues.find(c=>c.id==='power'):devices.find(d=>d.task==='researchCoolant');target(17,point,!state.power.solved?'A Reactor maintenance clue':'The Transit coolant console');}
    if(state.operationId==='signal'){target(34,devices.find(d=>d.task==='signalLoad'),'The feeder capacity plate and motor distribution');target(35,devices.find(d=>d.task===(!state.operationTasks.signalAntennaA?'signalAntennaA':!state.operationTasks.signalAntennaB?'signalAntennaB':'signalShutdown')),'An active antenna feed');}
    if(state.operationId==='freight'){target(28,devices.find(d=>d.task==='freightDrain'),'The Pump Hall flood breaker');target(31,devices.find(d=>d.task==='freightDispatch'),'The cargo dispatch console');target(29,devices.find(d=>d.task==='freightManifest'),'The quarantined shipping manifest');}
    if(state.operationId==='hospital'){target(20,devices.find(d=>d.task===(!state.operationTasks.hospitalFuse?'hospitalFuse':'hospitalPower')),'An emergency hospital power supply');target(22,devices.find(d=>d.task===(!state.operationTasks.hospitalSample?'hospitalSample':'hospitalAuth')),'The quarantine diagnostics route');target(23,devices.find(d=>d.id==='hospital-cycle'),'The theatre cycle console');}
    for(const [index,point,label] of packDoorLeads(state))target(index,point,label);
    for(const index of [8,11]){if(nestArtifactsLocked){const artifact=ARTIFACTS.find(a=>!state.artifacts.includes(a.id));target(index,artifact,'A trace of a missing relic');}else if(nestSignalLocked){const point=devices.find(d=>d.task===(state.operationTasks.nestRelay.linked?'nestDecode':state.operationTasks.nestRelay.started?'nestLink':'nestStart'));target(index,point,'A signal controlling the Nest shield');}}
  }
  const taskOperation={...Object.fromEntries(SIGNAL_TASKS.map(task=>[task,'signal'])),...Object.fromEntries(FREIGHT_TASKS.map(task=>[task,'freight'])),...Object.fromEntries(HOSPITAL_TASKS.map(task=>[task,'hospital'])),...Object.fromEntries(OPERATION_ROUTES.map(route=>[route.task,route.operation])),commandFuse:'command',commandRepair:'command',researchCoolant:'research',evacPower:'containment',nestStart:'nest',nestLink:'nest',nestDecode:'nest'};
  const nearestClue=()=>null;
  function nearestDevice(player,includeHidden=false){return devices.filter(d=>deviceInPlay(d,state)&&(includeHidden||devices.includes(player)||puzzleAccessVisible(d))&&!(d.kind==='log'&&d.active)&&(d.kind!=='task'||!state.operationId||taskOperation[d.task]===state.operationId)&&distance(d,player)<=1.7).sort((a,b)=>Number(a.kind==='wire'&&state.circuit.solved)-Number(b.kind==='wire'&&state.circuit.solved)||distance(a,player)-distance(b,player))[0];}
  const settingGroups={pressure:{title:'Theatre pressure',tasks:['hospitalValveA','hospitalValveB','hospitalValveC'],test:'hospitalSterile',operation:'hospital',max:2},feeders:{title:'Motor distribution',tasks:['signalMotorA','signalMotorB','signalMotorC'],test:'signalLoad',operation:'signal',max:1},tracks:{title:'Rail control',tasks:['freightSwitchA','freightSwitchB'],test:'freightDispatch',operation:'freight',max:1}};
  function settingsPanel(player){
    const d=nearestDevice(player);if(!d)return null;
    if(['glyph','power','valve','wire'].includes(d.kind)){
      const key={glyph:'archive',power:'power',valve:'valves'}[d.kind],kind={glyph:'glyphs',power:'routing',valve:'valves',wire:'junction'}[d.kind],system=key?state[key]:state.circuit;
      const group=d.kind==='wire'?[d]:devices.filter(v=>v.kind===d.kind),complete=!!system.solved;
      const hardware=key?mechanismPanel(kind,system.mechanism,state.remix):null;
      const names={glyph:'Archive access',power:'Reactor switchgear',valve:'Containment manifold',wire:'Cable junction'};
      return {kind,id:d.kind==='wire'?d.id:kind,title:names[d.kind],instrument:hardware?.instrument,mode:'actions',complete,locked:complete,controls:group.map((v,i)=>({id:v.id,label:v.kind==='glyph'?v.label:v.kind==='wire'?'Rotate coupling':v.kind==='valve'?['West valve','East valve'][i]:['West breaker','North breaker','East breaker'][i],style:v.kind==='glyph'?'key':v.kind==='power'?'breaker':v.kind==='valve'?'wheel':'junction',symbol:v.glyph,...(hardware?.controls[i]??{}),active:key?!!system.mechanism?.positions[i]:v.active,ports:v.kind==='wire'?junctionPorts(state.circuit,v.index):null}))};
    }
    const entry=Object.entries(settingGroups).find(([,g])=>(g.tasks.includes(d.task)||g.test===d.task)&&(!state.operationId||state.operationId===g.operation));if(!entry)return null;
    const [kind,g]=entry,t=state.operationTasks,complete=kind==='pressure'?t.hospitalSterile:kind==='tracks'?t.freightDispatch:t.signalLoad,running=kind==='pressure'?t.hospitalAirlock.running:kind==='tracks'&&t.freightRoute.running;
    const locked=complete||running||!hivePuzzlesActive(state)&&(kind==='pressure'?!t.hospitalAuth:kind==='tracks'?(!t.freightDrain||freightYard.status==='dormant'):signalYard.status!=='cleared');
    const values=kind==='pressure'?t.hospitalAirlock.settings:kind==='tracks'?t.freightRoute.switches:t.signalLoadout.feeders;
    return {kind,title:g.title,instrument:annexMechanismPanel(kind,values,state.remix).instrument,locked,complete:!!complete,running:!!running,controls:g.tasks.map((task,i)=>({id:task,label:devices.find(d=>d.task===task).label,value:values[i],min:0,max:g.max,options:kind==='feeders'?['A','B']:kind==='tracks'?['│','╱']:null,optionLabels:kind==='tracks'?['Straight','Divert']:null}))};
  }
  function adjustSetting(player,kind,index,value){
    const panel=settingsPanel(player),g=settingGroups[kind];if(!g||!panel||panel.kind!==kind||panel.locked||!Number.isInteger(index)||index<0||index>=g.tasks.length||!Number.isInteger(value)||value<0||value>g.max)return {ok:false};
    const current=panel.controls[index].value,steps=current<0?value+1:(value-current+g.max+1)%(g.max+1),device=devices.find(d=>d.task===g.tasks[index]);
    for(let n=0;n<steps;n++)interact(device);
    return {ok:settingsPanel(player).controls[index].value===value};
  }
  function settingsTestTarget(player){const panel=settingsPanel(player);return panel&&!panel.locked&&settingGroups[panel.kind]?devices.find(d=>d.task===settingGroups[panel.kind].test):null;}
  function panelAction(player,kind,index,perform=interact){
    const panel=settingsPanel(player);if(!panel||panel.kind!==kind||panel.mode!=='actions'||panel.locked||!Number.isInteger(index)||!panel.controls[index])return {ok:false};
    const device=devices.find(d=>d.id===panel.controls[index].id),key={glyphs:'archive',routing:'power',valves:'valves'}[kind],before=key?state[key].input.length:0;
    perform(device);const after=settingsPanel(player);if(!after)return {ok:false};
    return {ok:true,accepted:after.complete?true:null,complete:after.complete};
  }
  function getPrompt(player){
    const d=nearestDevice(player);if(!d)return null;
    const t=state.operationTasks;
    if(d.task==='freightDispatch')return t.freightRoute.delivered?'CARGO ROUTE SEALED':t.freightRoute.running?'CARGO TRANSFER · TRACKS INTERLOCKED':'E · RAIL CONTROL';
    if(d.task==='hospitalSterile')return t.hospitalSterile?'PRESSURE SETTINGS SEALED':t.hospitalAirlock.running?'PRESSURE CYCLE · CONTROLS INTERLOCKED':'E · THEATRE PRESSURE';
    if(d.task==='signalLoad')return t.signalLoad?'FEEDER SETTINGS SEALED':'E · MOTOR DISTRIBUTION';
    if(['hospitalValveA','hospitalValveB','hospitalValveC'].includes(d.task)){
      if(t.hospitalSterile)return 'PRESSURE SETTINGS SEALED';
      if(t.hospitalAirlock.running)return 'PRESSURE CYCLE · CONTROLS INTERLOCKED';
      return `E · ADJUST ${d.label} · ${t.hospitalAirlock.settings[['hospitalValveA','hospitalValveB','hospitalValveC'].indexOf(d.task)]} / 2`;
    }
    if(['freightSwitchA','freightSwitchB'].includes(d.task)){
      if(t.freightRoute.delivered)return 'CARGO ROUTE SEALED';
      if(t.freightRoute.running)return 'CARGO TRANSFER · TRACKS INTERLOCKED';
      return `E · ${d.label} · ${t.freightRoute.switches[d.task==='freightSwitchA'?0:1]?'DIVERT':'STRAIGHT'}`;
    }
    if(['signalMotorA','signalMotorB','signalMotorC'].includes(d.task)){
      const choice=t.signalLoadout.feeders[['signalMotorA','signalMotorB','signalMotorC'].indexOf(d.task)];
      return t.signalLoad?'FEEDER SETTINGS SEALED':`E · ${d.label} · ${choice<0?'DISCONNECTED':choice===0?'FEEDER A':'FEEDER B'}`;
    }
    return `E · ${{glyph:'ARCHIVE CONSOLE',power:'REACTOR SWITCHGEAR',valve:'CONTAINMENT MANIFOLD'}[d.kind]??d.label}${d.active?' · COMPLETE':''}`;
  }
  function chooseSpawn(player,primary,alternatives){
    const candidates=[primary,...alternatives];
    // Callback performs final furniture/map collision checks. Prefer a distinct,
    // distant floor point here so a wave never materializes on top of the player.
    const valid=candidates.filter(([x,z])=>Math.hypot(x-player.x,z-player.z)>=3);
    const pool=valid.length?valid:candidates;
    return pool.reduce((best,p)=>{
      const score=([x,z])=>Math.hypot(x-player.x,z-player.z)-enemies.filter(living).reduce((sum,e)=>sum+(Math.hypot(e.x-x,e.z-z)<1.4?10:0),0);
      return score(p)>score(best)?p:best;
    },pool[0]);
  }
  function refreshCounts(zone){
    zone.queued=zone.queue.length;
    zone.remaining=zone.queued+zone.wave.filter(living).length;
  }
  function spawnBatch(zone,player){
    const definition=definitions.find(d=>d.id===zone.id);
    const localLiving=zone.wave.filter(living).length;
    const encounterLiving=new Set(zones.filter(z=>z.status==='active').flatMap(z=>z.wave.filter(living))).size;
    const available=Math.max(0,Math.min(zone.liveCap-localLiving,state.liveCap-encounterLiving));
    const phaseSize=zone.id==='security'?zone.total:Math.ceil(zone.total/3),phaseRemaining=phaseSize-zone.spawned%phaseSize;
    if(zone===freightYard&&!freightEscortPhaseReady(state.operationTasks.freightRoute,Math.floor(zone.spawned/phaseSize))){zone.spawnTimer=.25;return;}
    if(zone===hospitalIsolation&&zone.spawned>=phaseSize&&!state.operationTasks.hospitalRecords){zone.spawnTimer=.25;return;}
    // Action rooms: overlapping bursts. The next burst starts when the live count falls
    // to the refill line, never on a countdown and never after an empty-room pause.
    const action=actionRooms&&!state.daily&&!definition.interactive;let attempts;
    if(action){
      if(zone.burst)attempts=Math.min(available,zone.queue.length);
      else{const plan=actionSpawnCount({living:localLiving,inBurst:zone.spawned-(zone.actionBurstStart??0),total:zone.total,available,queued:zone.queue.length,batch:actionBatch(definition)});if(plan.newBurst)zone.actionBurstStart=zone.spawned;attempts=plan.count;}
    }else{
    if(!zone.burst&&zone.spawned>0&&zone.spawned%phaseSize===0&&localLiving>0){zone.spawnTimer=.65;return;}
    // After the usual regroup, the last phase of every room arrives as one rush (bounded by live caps).
    if(!zone.burst&&zone.id!=='security'&&zone.spawned>=phaseSize*2)zone.burst=true;
    attempts=zone.burst?Math.min(available,zone.queue.length):Math.min(definition.batch,available,zone.queue.length,phaseRemaining);
    }
    const objective=zone.objective;
    let spawnedNow=0;
    for(let i=0;i<attempts;i++){
      const corner=definition.corners[(zone.spawned+i)%definition.corners.length];
      const [x,z]=chooseSpawn(player,corner,definition.corners);
      // A blocked spawn stays queued. A transient collision must never silently
      // delete an enemy, release an arena early, or permanently stall the wave.
      const elite=objective?.type==='hunt'&&objective.status==='active'&&!objective.targetId&&zone.queue[0]!=='boss';
      const variant=elite?'runner':zone.queue[0],enemy=spawnEnemy(x,z,variant,{encounter:zone.id,rewardIdentity:`kill.${zone.id}.${zone.rewardQueue[0]??zone.spawned}`,elite});
      if(enemy){enemy.rewardIdentity=`kill.${zone.id}.${zone.rewardQueue[0]??zone.spawned}`;if(zone.id==='generator'&&enemy.variant==='runner'&&!zone.wave.some(e=>e.hp>0&&state.operationTasks.generatorDefense.saboteurIds.includes(e.id))){state.operationTasks.generatorDefense.saboteurIds.push(enemy.id);onToast('SABOTEUR APPROACHING · DEFEND THE RESTART CONSOLE');}
        if(elite){objective.targetId=enemy.id;enemy.elite=true;goalToast('ELITE SIGHTED · KILL IT BEFORE IT ESCAPES');}
        else if(isSaboteurSpawn(objective,zone.spawned,enemy.variant)&&objective.saboteurIds.length<100)objective.saboteurIds.push(enemy.id);
        zone.queue.shift();zone.rewardQueue.shift();zone.wave.push(enemy);zone.spawned++;zone.phaseRested=false;spawnedNow++;}
    }
    refreshCounts(zone);
    // Later phases close the gaps slightly; retain the opening pace and full inter-phase respite.
    const phase=zone.id==='security'?0:Math.min(2,Math.floor((zone.spawned-1)/phaseSize));
    zone.spawnTimer=action?(spawnedNow>0?BURST_SPAWN_GAP:.25):zone.burst?.4:spawnedNow>0?(difficulty().reinforcementInterval??3)*[1,.9,.78][phase]:.65;
  }
  /** Goal met: the rest of the room becomes one short final rush. */
  function triggerFinalBurst(zone){
    const cut=finalBurst(zone.queue,zone.rewardQueue,burstSize(zone.total));
    zone.queue=cut.queue;zone.rewardQueue=cut.rewardQueue;zone.burst=true;zone.spawnTimer=Math.min(zone.spawnTimer,.6);zone.phaseRested=true;refreshCounts(zone);
  }
  const OBJECTIVE_HINTS={hold:'Stand inside the marked circle until the bar fills, then beat the last surge.',escape:'Reach the marked exit before the gas timer runs out, hold it, then beat the last surge.',protect:'Keep roaches off the marked console until the timer ends, then beat the final wave.',hunt:'Kill the gold elite before it escapes, then beat the final wave.'};
  function waveSeed(){return state.daily?`daily:${state.daily.day}`:`run:${state.runSeed}:${state.remix?1:0}`;}
  function launchWave(zone,player){
    if(zone.status!=='dormant')return;
    if(state.hive){const config=hiveConfig(state.hive.operation);if(config?.allZones||config?.replacesZones.includes(zone.id))return;}
    const definition=definitions.find(d=>d.id===zone.id);zone.total=scaledTotal(definition,!!state.daily);zone.phaseRested=false;zone.burst=false;zone.actionBurstStart=0;state.totalEnemies=zones.reduce((sum,z)=>sum+z.total,0);zone.status='active';
    // Seeded squads: brute/sentinel fronts, plain bodies, runner flankers and support specials
    // behind. Each operation's new roach type features prominently. Daily uses the day seed.
    const stage=Math.max(1,campaignThreat(zone.id).stage);
    const queue=buildSquadQueue({zone:zone.id,total:zone.total,seed:waveSeed(),stage,depth:encounterDepth(zone.id),boss:!!definition.boss,mix:!!actionRooms&&!state.daily});
    zone.queue=[];zone.rewardQueue=[];
    for(let i=0;i<zone.total;i++){
      const variant=state.daily?dailyVariant(queue[i],state.daily.twist,i):queue[i];
      zone.queue.push(definition.training?'normal':variant);zone.rewardQueue.push(i);
    }
    // Action rooms: the boss enters alone after the opening burst instead of mixed into it.
    if(actionRooms&&!state.daily&&zone.queue[0]==='boss'&&zone.queue.length>2){const at=Math.min(zone.queue.length-1,burstShape(zone.total).size);const [v]=zone.queue.splice(0,1),[r]=zone.rewardQueue.splice(0,1);zone.queue.splice(at,0,v);zone.rewardQueue.splice(at,0,r);}
    const type=ZONE_OBJECTIVES[zone.id]??definition.objective??null;
    zone.objective=type?createObjective(type,{corners:definition.corners,player,isOpen}):null;
    if(zone.objective)goalToast(`${zone.label} · ${{hold:'HOLD THE ZONE',escape:'REACH THE EXIT',protect:'PROTECT THE CONSOLE',hunt:'HUNT THE ELITE'}[type]}`);
    refreshCounts(zone);recomputeLocks();spawnBatch(zone,player);
  }
  function updateObjective(zone,player,dt){
    const objective=zone.objective;if(!objective||objective.status!=='active')return;
    const definition=definitions.find(d=>d.id===zone.id),target=objective.type==='hunt'&&objective.targetId?zone.wave.find(e=>e.id===objective.targetId)??null:null;
    const event=stepObjective(objective,{player,dt,target,corners:definition.corners});
    if(event==='gas')onHazard(OBJECTIVE_RULES.escape.gasDamage);
    else if(event==='reached'){zone.spawnTimer=Math.min(zone.spawnTimer,.3);goalToast('EXIT REACHED · HOLD IT');}
    else if(event==='complete'){state.milestone++;triggerFinalBurst(zone);goalToast({hold:'ZONE HELD',escape:'EXIT HELD',protect:'CONSOLE SAFE',hunt:'ELITE DOWN'}[objective.type]+' · LAST SURGE');}
    else if(event==='failed')goalToast('CONSOLE LOST · CLEAR THE ROOM');
    else if(event==='escaped'){if(target&&target.hp>0){target.hp=0;target.escaped=true;target.lootDropped=true;onEnemyEscaped(target);}refreshCounts(zone);goalToast('ELITE ESCAPED · CLEAR THE ROOM');}
  }
  function finishCircuit(player){
    if(!state.circuit.solved||state.operationTasks.commandRepair||generator.status!=='cleared'||!state.operationTasks.generatorDefense.completed)return false;
    state.operationTasks.commandRepair=true;state.milestone++;recomputeLocks();
    const console=devices.find(d=>d.task==='commandRepair');console.active=true;console.progress=1;
    onToast('CROSS-ROOM CABLE CONNECTED · BIO LAB DOOR POWERED');hint('Follow the yellow cable through Extraction and Command to the east Bio Lab doorway.');return true;
  }
  function interact(player,worldOnly=false){
    const d=nearestDevice(player,!worldOnly),clue=nearestClue(player);
    if(clue&&(!d||distance(clue,player)<distance(d,player))){onToast(clueText(clue.id));return true;}
    if(!d)return false;
    if(d.kind==='wire'){
      if(state.circuit.solved){onToast('GENERATOR CABLE ALREADY CONNECTED');return true;}
      rotateJunction(state.circuit,d.index);d.progress=state.circuit.rotations[d.index]/4;
      if(!finishCircuit(player))onToast(state.circuit.powered?'JUNCTION ROTATED · FOLLOW THE YELLOW CURRENT':'JUNCTION ROTATED · INSERT THE SERVICE FUSE TO SUPPLY POWER');
      return true;
    }
    if(d.kind==='artifact'){
      if(state.artifacts.includes(d.id)){onToast('RELIC ALREADY RECOVERED');return true;}
      const ready=d.id==='artifact-archive'?state.archive.solved:d.id==='artifact-generator'?generator.status==='cleared':containment.status==='cleared'&&state.valves.solved;
      if(!ready){onToast('RELIC RESTRAINT ACTIVE · STABILIZE THIS SECTOR FIRST');hint('The relic is bound to this room’s machinery. Resolve the local threat or puzzle before removing it.');return true;}
      state.artifacts.push(d.id);d.active=true;d.progress=1;state.milestone++;recomputeLocks();onToast(`RELIC RECOVERED · ${state.artifacts.length} / 3`);hint('The relic bears the same markings as the three empty sockets at the Nest seal.');return true;
    }
    if(d.kind==='task'){
      const tasks=state.operationTasks,relay=tasks.nestRelay;
      const finish=(text,instruction)=>{d.active=true;d.progress=1;state.milestone++;onToast(text);hint(instruction);recomputeLocks();return true;};
      const route=OPERATION_ROUTES.find(route=>route.task===d.task);
      if(route){
        if(tasks[route.task]){onToast('SYSTEM ALREADY SECURED');return true;}
        if(!['cleared',...(route.duringCombat?['active']:[])].includes(state.zones.find(zone=>zone.id===route.requires)?.status)){onToast('STABILIZE THE LOCAL THREAT FIRST');return true;}
        if(route.previous&&!tasks[route.previous]){hint(OPERATION_ROUTES.find(item=>item.task===route.previous).hint);return true;}
        if(route.task==='containmentIsolate'&&!state.valves.solved){onToast('RELEASE CONTAINMENT PRESSURE FIRST');return true;}
        tasks[route.task]=true;
        const next=OPERATION_ROUTES.find(item=>item.previous===route.task);
        if(route.doneToast)return finish(route.doneToast,route.doneHint??'Follow the marked route to the next room.');
        if(route.optional)return finish('OPTIONAL BACKUP SECURED',next?.hint??'Backup complete. Continue the main operation when ready.');
        return finish('ROUTE OBJECTIVE SECURED',next?.hint??'Return to the sector exit after completing the remaining objectives.');
      }
      if(SIGNAL_TASKS.includes(d.task)){
        if(tasks[d.task]&&!['signalMotorA','signalMotorB','signalMotorC'].includes(d.task)){onToast('SIGNAL SYSTEM ALREADY SECURED');return true;}
        const motors=['signalMotorA','signalMotorB','signalMotorC'];
        if(motors.includes(d.task)||d.task==='signalLoad'){
          if(signalYard.status!=='cleared'&&!hivePuzzlesActive(state)){onToast('CLEAR THE BREAKER GALLERY FIRST');return true;}
          if(tasks.signalLoad){onToast('FEEDER SETTINGS SEALED');return true;}
          if(motors.includes(d.task)){const index=motors.indexOf(d.task);tasks.signalLoadout.feeders[index]=(tasks.signalLoadout.feeders[index]+1)%2;d.progress=(tasks.signalLoadout.feeders[index]+1)/2;onToast(`${d.label} · FEEDER ${tasks.signalLoadout.feeders[index]===0?'A':'B'}`);return true;}
          const allocated=[0,0],feeders=tasks.signalLoadout.feeders;feeders.forEach((feeder,i)=>{if(feeder>=0)allocated[feeder]+=[2,3,4][i];});
          if(!annexMechanismSolved('feeders',feeders,state.remix)){onToast('DISTRIBUTION REJECTED');return true;}
          tasks.signalLoad=true;return finish('FEEDER LOADS BALANCED · ANTENNA HALL OPEN','Enter Antenna Hall to the east. Its two antenna feeds can be isolated during the defense.');
        }
        if(['signalAntennaA','signalAntennaB'].includes(d.task)){if(!tasks.signalLoad||signalRelay.status==='dormant'){onToast('ENTER THE ANTENNA HALL FIRST');return true;}tasks[d.task]=true;return finish('ANTENNA FEED ISOLATED','Isolate the other antenna feed and secure the hall, then cut the transmitter.');}
        if(d.task==='signalShutdown'){if(signalRelay.status!=='cleared'||!tasks.signalAntennaA||!tasks.signalAntennaB){onToast('ISOLATE BOTH ANTENNA FEEDS AND CLEAR THE DEFENSE');return true;}tasks.signalShutdown=true;return finish('COLONY TRANSMITTER CUT · UPLINK ROUTE OPEN','Proceed north to Transmission Core. The south service passage is now an open shortcut.');}
        if(d.task==='signalSent'){if(!tasks.signalShutdown||signalUplink.status==='dormant'){onToast('REACH TRANSMISSION CORE FIRST');return true;}tasks.signalSent=true;return finish(signalUplink.status==='cleared'?'EVIDENCE TRANSMITTED · SERVICE EXIT RELEASED':'EVIDENCE UPLINK LIVE · DEFEND THE CORE','Leave via the marked southern Service Exit. The colony signal is isolated and the records are outside the facility.');}
      }
      if(FREIGHT_TASKS.includes(d.task)){
        const cargo=tasks.freightRoute;if(tasks[d.task]&&!['freightSwitchA','freightSwitchB'].includes(d.task)){onToast('FREIGHT SYSTEM ALREADY SECURED');return true;}
        if(d.task==='freightDrain'){if(freightPumps.status!=='cleared'){onToast('CLEAR THE PUMP HALL BEFORE RESETTING ITS BREAKER');return true;}tasks.freightDrain=true;return finish('FLOOD CHANNEL DRAINED · LOADING ROUTE OPEN','Cross east into the Loading Yard.');}
        if(['freightSwitchA','freightSwitchB','freightDispatch'].includes(d.task)){
          if(!tasks.freightDrain||freightYard.status==='dormant'){onToast('ENTER THE LOADING YARD FIRST');return true;}
          if(cargo.running||cargo.delivered){onToast(cargo.delivered?'CARGO ROUTE LOCKED · DELIVERY COMPLETE':'TRANSFER MOVING · TRACKS INTERLOCKED');return true;}
          if(d.task!=='freightDispatch'){const index=d.task==='freightSwitchA'?0:1;cargo.switches[index]=1-cargo.switches[index];tasks[d.task]=!!cargo.switches[index];d.progress=cargo.switches[index];onToast(`${d.label} · ${cargo.switches[index]?'DIVERT':'STRAIGHT'}`);return true;}
          if(!annexMechanismSolved('tracks',cargo.switches,state.remix)){onToast('ROUTE REJECTED');return true;}
          cargo.running=true;cargo.remaining=FREIGHT_ESCORT_DURATION;state.milestone++;onToast('CARGO MOVING');return true;
        }
        if(d.task==='freightManifest'){if(!cargo.delivered||freightCold.status!=='cleared'){onToast('CLEAR COLD CHAIN BEFORE REMOVING ITS MANIFEST');return true;}tasks.freightManifest=true;return finish('QUARANTINE MANIFEST RECOVERED','Return south through the Loading Yard and release Rail Control.');}
        if(d.task==='freightRelease'){if(!tasks.freightManifest){onToast('MISSING CARGO MANIFEST');return true;}tasks.freightRelease=true;return finish('RAIL EXTRACTION RELEASED','Reach the marked departure platform in Rail Control.');}
      }
      if(HOSPITAL_TASKS.includes(d.task)){
        if(tasks[d.task]&&(!['hospitalValveA','hospitalValveB','hospitalValveC'].includes(d.task)||tasks.hospitalSterile)){onToast('HOSPITAL SYSTEM ALREADY SECURED');return true;}
        if(d.task==='hospitalFuse'){tasks.hospitalFuse=true;return finish('EMERGENCY FUSE RECOVERED','Return south to Admission and restore the hospital supply.');}
        if(d.task==='hospitalPower'){if(!tasks.hospitalFuse){onToast('MISSING FUSE · SEARCH PHARMACY');return true;}tasks.hospitalPower=true;return finish('HOSPITAL EMERGENCY POWER ONLINE','Proceed north through Pharmacy into Triage.');}
        if(d.task==='hospitalSample'){if(hospitalTriage.status!=='cleared'){onToast('STABILIZE TRIAGE BEFORE HANDLING THE SAMPLE');return true;}tasks.hospitalSample=true;return finish('QUARANTINE SAMPLE SECURED','Carry the sample east to the Ward diagnostic station.');}
        if(d.task==='hospitalAuth'){if(!tasks.hospitalSample||hospitalWard.status!=='cleared'){onToast('DIAGNOSTICS LOCKED · SECURE THE SAMPLE AND CLEAR THE WARD');return true;}tasks.hospitalAuth=true;return finish('SAMPLE AUTHENTICATED · THEATRE ACCESS OPEN','Enter Surgery to the south. Adjust its pressure controls and test the sealed cycle.');}
        const valves=['hospitalValveA','hospitalValveB','hospitalValveC'],airlock=tasks.hospitalAirlock;
        if(valves.includes(d.task)||d.task==='hospitalSterile'){
          if(!tasks.hospitalAuth&&!hivePuzzlesActive(state)){onToast('AIRLOCK LOCKED · AUTHENTICATE THE SAMPLE');return true;}
          if(airlock.running){onToast('PRESSURE CYCLE RUNNING · CONTROLS INTERLOCKED');return true;}
          if(valves.includes(d.task)){const index=valves.indexOf(d.task);airlock.settings[index]=(airlock.settings[index]+1)%3;d.progress=airlock.settings[index]/2;onToast(`${d.label} · ${airlock.settings[index]} / 2`);return true;}
          if(!annexMechanismSolved('pressure',airlock.settings,state.remix)){airlock.running=false;airlock.remaining=0;onToast('PRESSURE MISMATCH · CYCLE REFUSED');return true;}
          airlock.running=true;airlock.remaining=4;d.progress=0;state.milestone++;onToast('AIRLOCK SEALED · STERILIZATION CYCLE STARTED');return true;
        }
      }
      if(d.task==='commandFuse'){if(tasks.commandFuse){onToast('FUSE ALREADY RECOVERED');return true;}if(command.status!=='cleared'){onToast('CLEAR COMMAND BEFORE RECOVERING ITS SERVICE FUSE');return true;}tasks.commandFuse=true;return finish('SERVICE FUSE RECOVERED','Reach Generator east of Maintenance and repair the restart console.');}
      if(d.task==='commandRepair'){
        if(tasks.commandRepair){onToast('GENERATOR REPAIRED');return true;}
        if(!tasks.commandFuse){onToast('MISSING SERVICE FUSE · SEARCH MAINTENANCE TO THE WEST');return true;}
        if(tasks.genInserted&&tasks.generatorDefense.started&&!tasks.generatorDefense.completed){if(tasks.generatorDefense.jammed){tasks.generatorDefense.jammed=false;onToast('RESTART JAM CLEARED · KEEP SABOTEURS AWAY');}else onToast('DEFEND THE RESTART CONSOLE · STAY IN THE POWER HOUSE');return true;}
        if(tasks.genInserted){onToast(generator.status==='active'?'DEFEND THE POWER HOUSE BEFORE ROUTING ITS SUPPLY':'FOLLOW THE BROKEN CABLE THROUGH GENERATOR, EXTRACTION AND COMMAND');return true;}
        tasks.genInserted=true;tasks.generatorDefense.started=true;state.milestone++;d.progress=.5;launchWave(generator,player);recomputeLocks();
        onToast('FUSE INSERTED · POWER HOUSE RESTART SWARM');hint('Keep the restart console running for 22 seconds inside the Power House. Saboteurs can jam it; use Interact to repair a jam after driving them away.');
        return true;
      }
      if(d.task==='researchCoolant'){if(tasks.researchCoolant){onToast('COOLANT PURGE COMPLETE');return true;}if(lab.status!=='cleared'||reactor.status!=='cleared'||!state.power.solved){onToast('COOLANT LOCKED · CLEAR BIO LAB AND RESTORE REACTOR POWER');return true;}tasks.researchCoolant=true;launchWave(transit,player);return finish('TRANSIT COOLANT PURGE · SWARM INCOMING','Defend Transit while the coolant purge clears the lower route.');}
      if(d.task==='evacPower'){if(tasks.evacPower){onToast('EVAC POWER RESTORED');return true;}if(containment.status!=='cleared'||!state.valves.solved){onToast('EVAC POWER LOCKED · CLEAR CONTAINMENT AND RELEASE PRESSURE');return true;}tasks.evacPower=true;launchWave(evacuationZone,player);return finish('EVAC POWER RESTORED · LOCKDOWN INCOMING','Clear the Evacuation lockdown, then return north to the Containment sector exit.');}
      if(d.task==='nestStart'){if(relay.linked){onToast('SIGNAL LINK ESTABLISHED · FIND THE BIO LAB DECODER');return true;}relay.started=true;relay.remaining=30;d.active=true;d.progress=1;onToast('SIGNAL CHARGED · 30s');return true;}
      if(d.task==='nestLink'){if(relay.linked){onToast('SIGNAL LINK ALREADY ESTABLISHED');return true;}if(!relay.started||relay.remaining<=0){onToast('RECEIVER UNCHARGED');return true;}relay.linked=true;relay.started=false;relay.remaining=0;return finish('NEST SIGNAL LINKED','Reach Bio Lab through Reactor. Use its decoder to lower the Nest shield.');}
      if(d.task==='nestDecode'){if(relay.decoded){onToast('NEST SHIELD ALREADY DISABLED');return true;}if(!relay.linked){onToast('DECODER OFFLINE · LINK THE TRANSIT AND CONTAINMENT RELAYS');return true;}relay.decoded=true;const sealReady=state.artifacts.length===3;return finish(sealReady?'NEST APPROACH OPEN':'SIGNAL SHIELD DISABLED · RELIC SEAL STILL LOCKED',sealReady?'The Nest approach is open. Enter from Bio Lab and destroy its guarded core.':`Signal shield disabled. Recover the ${3-state.artifacts.length} missing relic${state.artifacts.length===2?'':'s'} to release the Nest seal.`);}
      return true;
    }
    if(d.kind==='log'){
      if(!state.logs.includes(d.id))state.logs.push(d.id);d.active=true;d.progress=1;
      onToast(`${d.label} · ${d.text}`);hint(state.logs.length===3?'All research logs recovered. The colony was receiving commands from below the facility.':d.text);return true;
    }
    if(['glyph','power','valve'].includes(d.kind)){
      const key={glyph:'archive',power:'power',valve:'valves'}[d.kind],kind={glyph:'glyphs',power:'routing',valve:'valves'}[d.kind],puzzle=state[key];
      if(puzzle.solved){onToast('SYSTEM ONLINE');return true;}
      const bank=devices.filter(v=>v.kind===d.kind),index=bank.indexOf(d);
      puzzle.mechanism=mechanismAction(kind,puzzle.mechanism??initialMechanism(kind),index);
      bank.forEach((v,i)=>{v.active=puzzle.mechanism.positions[i]>0;v.progress=puzzle.mechanism.positions[i]/(kind==='routing'?1:3);});
      if(mechanismSolved(kind,puzzle.mechanism,state.remix)){puzzle.solved=true;puzzle.input=[...puzzle.sequence];recomputeLocks();onToast('SYSTEM ONLINE');}
      return true;
    }
    if(state.relay.completed){onToast('RELAY LINK ESTABLISHED');return true;}
    if(d.id==='relay-a'){
      state.relay.started=true;state.relay.remaining=state.relay.duration;d.active=true;d.progress=1;
      onToast('RELAY CHARGED · 8s');return true;
    }
    if(!state.relay.started){onToast('RECEIVER UNCHARGED');return true;}
    state.relay.completed=true;state.relay.started=false;state.relay.remaining=0;
    for(const relay of devices.filter(x=>x.kind==='relay')){relay.active=true;relay.progress=1;}
    launchWave(security,player);
    onToast(state.hive?'RELAYS LINKED':'RELAYS LINKED · SECURITY PURGE INCOMING');return true;
  }
  function update(player,dt){
    const step=Number.isFinite(dt)&&dt>0?dt:0;state.elapsed+=step;
    if(legacyNestEscape&&inBounds(player,75,97,4,18))nestExitAllowance=true;else if(player.x<70||player.z>22){nestExitAllowance=false;legacyNestEscape=false;}
    const signal=state.operationTasks.nestRelay;if(signal.started&&!signal.linked){signal.remaining=Math.max(0,signal.remaining-step);const device=devices.find(d=>d.task==='nestStart');device.progress=signal.remaining/30;const seconds=Math.ceil(signal.remaining);if(seconds!==lastSignalSecond)lastSignalSecond=seconds;if(signal.remaining===0){signal.started=false;device.active=false;onToast('SIGNAL CHARGE EXPIRED');hint('The signal charge faded.');}}
    if(state.relay.started&&!state.relay.completed){
      state.relay.remaining=Math.max(0,state.relay.remaining-step);devices[3].progress=state.relay.remaining/state.relay.duration;
      if(state.relay.remaining===0){state.relay.started=false;devices[3].active=false;devices[3].progress=0;onToast('RELAY CHARGE EXPIRED');hint('The relay charge faded. Plan a faster route and try the timed link again.');}
    }
    if(state.operationId==='signal'){if(signalYard.status==='dormant'&&inBounds(player,206,219,25,35))launchWave(signalYard,player);if(state.operationTasks.signalLoad&&signalRelay.status==='dormant'&&inBounds(player,230,243,25,35))launchWave(signalRelay,player);if(state.operationTasks.signalShutdown&&signalUplink.status==='dormant'&&inBounds(player,230,243,6,15))launchWave(signalUplink,player);}
    const cargo=state.operationTasks.freightRoute;
    if(state.operationId==='freight'){
      if(freightPumps.status==='dormant'&&inBounds(player,156,169,25,35))launchWave(freightPumps,player);
      if(state.operationTasks.freightDrain&&freightYard.status==='dormant'&&inBounds(player,180,193,25,35))launchWave(freightYard,player);
      if(cargo.delivered&&freightCold.status==='dormant'&&inBounds(player,180,193,6,15))launchWave(freightCold,player);
      if(cargo.running){const escort=freightEscortStatus(cargo,player,enemies);cargo.blocked=escort.blocked;cargo.escorting=escort.near&&!escort.blocked;if(cargo.escorting)cargo.remaining=Math.max(freightYard.status==='cleared'?0:.01,cargo.remaining-step);const dispatch=devices.find(d=>d.task==='freightDispatch');dispatch.progress=1-Math.min(1,cargo.remaining/FREIGHT_ESCORT_DURATION);if(cargo.remaining===0&&freightYard.status==='cleared'){cargo.running=false;cargo.delivered=true;state.operationTasks.freightDispatch=true;dispatch.active=true;state.milestone++;recomputeLocks();onToast('CARGO DELIVERED · COLD CHAIN OPEN');}}
    }
    const defense=state.operationTasks.generatorDefense;
    if(defense.started&&!defense.completed){
      const saboteur=generator.wave.find(enemy=>living(enemy)&&(enemy.spawnDelay??0)<=0&&defense.saboteurIds.includes(enemy.id)&&distance(enemy,{x:35,z:56})<1.8);
      if(saboteur)sabotage(saboteur);
      if(!defense.jammed&&inBounds(player,25,45,43,63))defense.progress=Math.min(22,defense.progress+Math.min(step,.5));
      const console=devices.find(d=>d.task==='commandRepair');console.progress=defense.progress/22;
      if(defense.progress>=22){defense.completed=true;state.milestone++;onToast('RESTART STABLE · FINISH THE SWARM AND ROUTE THE CABLE');if(generator.status==='cleared'){powerCircuit(state.circuit);finishCircuit(player);}}
    }
    const airlock=state.operationTasks.hospitalAirlock;
    if(airlock.running&&!state.operationTasks.hospitalSterile){airlock.remaining=Math.max(0,airlock.remaining-Math.min(step,.5));devices.find(d=>d.id==='hospital-cycle').progress=1-Math.min(1,airlock.remaining/4);if(airlock.remaining===0){airlock.running=false;state.operationTasks.hospitalSterile=true;for(const task of ['hospitalValveA','hospitalValveB','hospitalValveC'])state.operationTasks[task]=true;for(const device of devices.filter(d=>d.task?.startsWith('hospitalValve')||d.id==='hospital-cycle')){device.active=true;device.progress=1;}state.milestone++;onToast('AIRLOCK STERILE · ISOLATION ACCESS OPEN');recomputeLocks();}}
    if(!archiveEntered&&inBounds(player,2,13,4,15))archiveEntered=true;
    {const hive=ensureHive();if(hive){const config=hiveConfig(hive.operation);for(const event of tickHive(hive,config,step,{playerRoom:hiveRoomAt(config,player.x,player.z)}))onHive(event);}}
    // Action rooms: Security locks down as soon as you walk in; the relays become a bonus chest.
    if(optionalPuzzles()&&state.operationId==='breach'&&security.status==='dormant'&&inBounds(player,18,28,4,15)){launchWave(security,player);onToast(`${security.label} · HOSTILES INCOMING`);}
    if(!securityEntered&&inBounds(player,18,28,4,15))securityEntered=true;
    for(const zone of [hospitalTriage,hospitalWard,hospitalIsolation]){const prerequisite=zone===hospitalTriage?state.operationTasks.hospitalPower:zone===hospitalWard?hospitalTriage.status==='cleared':state.operationTasks.hospitalSterile;const definition=definitions.find(d=>d.id===zone.id);if(state.operationId==='hospital'&&prerequisite&&zone.status==='dormant'&&inBounds(player,...definition.bounds)){launchWave(zone,player);if(!zone.objective)onToast(`${zone.label} · REINFORCEMENTS INCOMING`);}}
    for(const definition of definitions){
      if(!definition.operation||definition.operation!==state.operationId)continue;
      const zone=zones.find(z=>z.id===definition.id);
      if(zone.status==='dormant'&&packConditionMet(definition.after,{zones,tasks:state.operationTasks})&&inBounds(player,...definition.bounds)){launchWave(zone,player);if(!zone.objective)onToast(`${zone.label} · ${definition.boss?'MATRIARCH INCOMING':'HOSTILES INCOMING'}`);hint(zone.objective?OBJECTIVE_HINTS[zone.objective.type]:definition.boss?'The Matriarch is here. Keep moving, use the furniture as cover and keep an escape lane open.':definition.training?'Shoot the slow roaches. Press your ability key (V) to dash clear if they get close.':'Use the furniture as cover and clear the room.');}
    }
    for(const definition of definitions){
      if(definition.interactive||!definition.bounds||definition.id==='nest'&&state.mission==='campaign'&&(state.artifacts.length<3||state.operationId==='nest'&&!state.operationTasks.nestRelay.decoded)||state.operationZoneIds&&!state.operationZoneIds.includes(definition.id))continue;
      const zone=zones.find(z=>z.id===definition.id);
      if(zone.status==='dormant'&&inBounds(player,...definition.bounds)){
        launchWave(zone,player);if(!zone.objective)onToast(`${zone.label} · ${zone.total} HOSTILES · EXITS SEALED`);
        hint(zone.objective?OBJECTIVE_HINTS[zone.objective.type]:zone===command?'Defeat the mutation horde to unlock the research annex.':zone===nest?'Survive the nest core horde. The research intel stays locked until the final creature falls.':`Survive ${zone.total} creatures. Reinforcements arrive in batches; keep moving and use cover.`);
      }
    }
    for(const zone of zones){
      if(zone.status!=='active')continue;
      // Regroup time starts when the phase is actually clear, never while
      // its surviving enemies are still fighting the operator.
      const phaseSize=Math.ceil(zone.total/3);
      if(!(actionRooms&&!state.daily)&&!zone.burst&&zone.id!=='security'&&zone.queue.length&&zone.spawned>0&&zone.spawned%phaseSize===0&&!zone.wave.some(living)&&!zone.phaseRested){zone.phaseRested=true;zone.spawnTimer=6;}
      updateObjective(zone,player,step);
      zone.spawnTimer=Math.max(0,zone.spawnTimer-step);
      if(zone.queue.length&&zone.spawnTimer===0)spawnBatch(zone,player);
      refreshCounts(zone);
      if(zone.queue.length===0&&zone.remaining===0){
        zone.status='cleared';recomputeLocks();
        onToast(`${zone.label} CLEARED · ${zone.total} ELIMINATED · EXITS UNLOCKED`);
        if(zone===security)hint('Security is clear. Follow the marked route and complete the remaining sector objectives.');
        else if(zone===storage)hint('Storage is clear. Reach Command and defeat its mutation horde.');
        else if(zone===command)hint('Command is clear. Check the next objective and follow the service route.');
        else if(zone===nest)hint('Nest destroyed. Recover the cyan intel, then reach Evacuation in the southeast.');
        else if(definitions.find(d=>d.id===zone.id)?.operation)hint(`${zone.label} cleared. Follow the marked route to the next room.`);
        else hint(`${zone.label} cleared. Push deeper into the annex and find the nest core.`);
        if(zone===generator&&state.operationTasks.genInserted&&state.operationTasks.generatorDefense.completed){powerCircuit(state.circuit);if(!finishCircuit(player))hint('Power House online. Follow its broken yellow cable north through Extraction into Command, rotating floor junctions to carry power to the Bio Lab door.');}
      }
    }
    if(state.mission==='siege'&&state.power.solved&&reactor.status==='cleared'&&!state.evacuation.completed){
      if(!state.evacuation.started){state.evacuation.started=true;onToast('POWER STABLE · EVACUATION IN 20 SECONDS');hint('Stay inside the reactor while the evacuation lift arrives.');}
      if(inBounds(player,51,69,23,38))state.evacuation.remaining=Math.max(0,state.evacuation.remaining-step);
      const second=Math.ceil(state.evacuation.remaining);if(second!==lastEvacSecond){lastEvacSecond=second;hint(`Hold inside Reactor. Evacuation lift arrives in ${second} seconds.`);}
      if(state.evacuation.remaining===0){state.evacuation.completed=true;onToast('EVACUATION LIFT READY · OPERATION COMPLETE');}
    }
    recomputeLocks();
  }
  function savedMechanism(key,kind){
    let m=state[key].mechanism??initialMechanism(kind);
    if(state[key].solved)for(let n=0;n<32&&!mechanismSolved(kind,m,state.remix);n++){const i=nextMechanismAction(kind,m,state.remix);if(i===null)break;m=mechanismAction(kind,m,i);}
    return structuredClone(m);
  }
  function serializeState(){
    return {
      version:1,runSeed:state.runSeed,remix:state.remix,daily:state.daily?{day:state.daily.day,twist:state.daily.twist}:null,operationId:state.operationId,operationTasks:JSON.parse(JSON.stringify(state.operationTasks)),circuit:{rotations:[...state.circuit.rotations],powered:state.circuit.powered,solved:state.circuit.solved},milestone:state.milestone,elapsed:state.elapsed,archiveEntered,securityEntered,mission:state.mission,operationZoneIds:state.operationZoneIds?[...state.operationZoneIds]:null,power:{input:[...state.power.input],solved:state.power.solved,mechanism:savedMechanism('power','routing')},valves:{input:[...state.valves.input],solved:state.valves.solved,mechanism:savedMechanism('valves','valves')},logs:[...state.logs],artifacts:[...state.artifacts],evacuation:{...state.evacuation},...(state.hive?{hive:serializeHive(state.hive)}:{}),
      archive:{input:[...state.archive.input],solved:state.archive.solved,mechanism:savedMechanism('archive','glyphs')},
      relay:{started:state.relay.started,remaining:state.relay.remaining,completed:state.relay.completed},
      zones:zones.map(zone=>({id:zone.id,status:zone.status,total:zone.total,spawned:zone.spawned,queue:[...zone.queue],rewardQueue:[...zone.rewardQueue],spawnTimer:zone.spawnTimer,phaseRested:zone.phaseRested,burst:zone.burst,objective:zone.objective?JSON.parse(JSON.stringify(zone.objective)):null,
        waveIds:zone.wave.map(enemy=>enemy.id),waveRewardIds:zone.wave.map(enemy=>enemy.rewardIdentity),waveVariants:zone.wave.map(enemy=>enemy.variant||'normal')})),
    };
  }
  const restoreDaily=d=>d&&typeof d.day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d.day)&&DAILY_TWIST_IDS.includes(d.twist)?{day:d.day,twist:d.twist}:null;
  function restoreState(snapshot,enemyById){
    const variants=new Set(['normal','runner','brute','boss','charger','sentinel','screecher','leaper','spitter','mender']),statuses=new Set(['dormant','active','cleared']);
    if(!snapshot||snapshot.version!==1||!snapshot.archive||!snapshot.relay||!Array.isArray(snapshot.zones)||snapshot.zones.length<7||snapshot.zones.length>zones.length)return false;
    if(snapshot.remix!==undefined&&typeof snapshot.remix!=='boolean')return false;
    let restoredHive=null;if(snapshot.hive!=null){restoredHive=restoreHive(snapshot.hive);if(!restoredHive||restoredHive.operation!==(snapshot.operationId??null))return false;}
    const restoredSequences=progressionSequences(snapshot.remix===true);
    for(const [key,kind]of [['archive','glyphs'],['power','routing'],['valves','valves']])if(snapshot[key]?.mechanism!==undefined&&(!mechanismStateValid(kind,snapshot[key].mechanism)||snapshot[key].solved!==mechanismSolved(kind,snapshot[key].mechanism,snapshot.remix===true)))return false;
    if(!Array.isArray(snapshot.archive.input)||snapshot.archive.input.length>3||snapshot.archive.solved&&snapshot.archive.input.length!==3||!snapshot.archive.input.every((glyph,index)=>glyph===restoredSequences.archive[index]))return false;
    if(snapshot.zones.some(saved=>!saved||!zones.some(zone=>zone.id===saved.id))||new Set(snapshot.zones.map(saved=>saved.id)).size!==snapshot.zones.length)return false;
    for(const zone of zones){
      const saved=snapshot.zones.find(item=>item&&item.id===zone.id);
      const definition=definitions.find(d=>d.id===zone.id);if(!saved&&definition.interactive)continue;const total=saved?.total??definition.legacyTotal;
      const maximum=Math.ceil(Math.max(definition.total,definition.legacyTotal??0,definition.previousTotal??0,definition.dailyTotal??0,actionRoomTotal(definition))*Math.max(1.35,...Object.values(DIFFICULTY_RULES).map(rule=>rule.waveSize??1)));
      if(saved?.rewardQueue!==undefined&&(!Array.isArray(saved.rewardQueue)||saved.rewardQueue.length!==saved.queue?.length||!saved.rewardQueue.every(n=>Number.isInteger(n)&&n>=0&&n<total)||new Set(saved.rewardQueue).size!==saved.rewardQueue.length))return false;
      if(saved?.waveRewardIds!==undefined&&(!Array.isArray(saved.waveRewardIds)||saved.waveRewardIds.length!==saved.waveIds?.length||!saved.waveRewardIds.every(id=>typeof id==='string'&&new RegExp('^kill\\.'+zone.id+'\\.(0|[1-9][0-9]{0,3})$').test(id)&&Number(id.split('.').at(-1))<total)))return false;
      if(saved?.phaseRested!==undefined&&typeof saved.phaseRested!=='boolean')return false;
      if(!saved||!Number.isInteger(total)||total<1||total>maximum||!statuses.has(saved.status)||!Array.isArray(saved.queue)||!saved.queue.every(v=>variants.has(v))||!Array.isArray(saved.waveIds)||!Number.isFinite(saved.spawned)||saved.spawned<0||saved.spawned>total||saved.queue.length>total)return false;
    }
    for(const [key,sequence] of [['power',restoredSequences.power],['valves',restoredSequences.valves]]){const saved=snapshot[key];if(saved&&(!Array.isArray(saved.input)||saved.input.length>sequence.length||!saved.input.every((id,i)=>id===sequence[i])||saved.solved&&saved.input.length!==sequence.length))return false;}
    if(snapshot.logs!==undefined&&(!Array.isArray(snapshot.logs)||snapshot.logs.some(id=>!devices.some(d=>d.kind==='log'&&d.id===id))))return false;
    if(snapshot.artifacts!==undefined&&(!Array.isArray(snapshot.artifacts)||snapshot.artifacts.length>3||new Set(snapshot.artifacts).size!==snapshot.artifacts.length||snapshot.artifacts.some(id=>!ARTIFACTS.some(a=>a.id===id))))return false;
    if(snapshot.evacuation!==undefined&&(!snapshot.evacuation||typeof snapshot.evacuation!=='object'||!Number.isFinite(snapshot.evacuation.remaining)||snapshot.evacuation.remaining<0||snapshot.evacuation.remaining>20))return false;
    if(snapshot.operationZoneIds!=null&&(!Array.isArray(snapshot.operationZoneIds)||snapshot.operationZoneIds.some(id=>!zones.some(z=>z.id===id))))return false;
    const taskDefaults=createOperationTasks(),rawTasks=snapshot.operationTasks;
    if(rawTasks?.genInserted!==undefined&&typeof rawTasks.genInserted!=='boolean')return false;
    if(rawTasks!==undefined&&(!rawTasks||typeof rawTasks!=='object'||Array.isArray(rawTasks)))return false;
    const savedTasks=rawTasks?{...taskDefaults,...rawTasks,genInserted:rawTasks.genInserted??!!rawTasks.commandRepair}:taskDefaults;
    for(const route of OPERATION_ROUTES){if(rawTasks?.[route.task]!==undefined&&typeof rawTasks[route.task]!=='boolean')return false;if(rawTasks?.[route.task]===undefined)savedTasks[route.task]=route.operation!=='hospital'&&!PACK_OPERATION_IDS.includes(route.operation);}
    if(PACK_TASKS.some(task=>typeof savedTasks[task]!=='boolean'))return false;
    const signal=savedTasks.signalLoadout;
    if(!signal||!Array.isArray(signal.feeders)||signal.feeders.length!==3||!signal.feeders.every(v=>v===-1||v===0||v===1)||SIGNAL_TASKS.some(task=>typeof savedTasks[task]!=='boolean'))return false;
    const loads=[0,0];signal.feeders.forEach((feeder,i)=>{if(feeder>=0)loads[feeder]+=[2,3,4][i];});
    if(savedTasks.signalLoad&&(!annexMechanismSolved('feeders',signal.feeders,snapshot.remix===true))||savedTasks.signalShutdown&&(!savedTasks.signalLoad||!savedTasks.signalAntennaA||!savedTasks.signalAntennaB)||savedTasks.signalSent&&!savedTasks.signalShutdown)return false;
    const hospitalValves=['hospitalValveA','hospitalValveB','hospitalValveC'],hospitalCount=hospitalValves.filter(task=>savedTasks[task]).length,hospitalSequence=hospitalFlowSequence(snapshot.remix===true);
    if((!rawTasks?.hospitalAirlock&&hospitalValves.some(task=>savedTasks[task]!==hospitalSequence.slice(0,hospitalCount).includes(task)))||savedTasks.hospitalPower&&!savedTasks.hospitalFuse||savedTasks.hospitalAuth&&!savedTasks.hospitalSample||savedTasks.hospitalSterile&&(!savedTasks.hospitalAuth||hospitalCount!==3))return false;
    if(rawTasks?.hospitalAirlock===undefined)savedTasks.hospitalAirlock={settings:savedTasks.hospitalSterile?hospitalAirlockTarget(snapshot.remix===true):[0,0,0],running:false,remaining:0};
    const airlock=savedTasks.hospitalAirlock;
    if(!airlock||!Array.isArray(airlock.settings)||airlock.settings.length!==3||!airlock.settings.every(v=>Number.isInteger(v)&&v>=0&&v<=2)||typeof airlock.running!=='boolean'||!Number.isFinite(airlock.remaining)||airlock.remaining<0||airlock.remaining>12||airlock.running&&(!savedTasks.hospitalAuth||savedTasks.hospitalSterile||!annexMechanismSolved('pressure',airlock.settings,snapshot.remix===true)))return false;
    if(rawTasks?.generatorDefense===undefined)savedTasks.generatorDefense={started:!!savedTasks.genInserted,progress:savedTasks.genInserted?22:0,jammed:false,completed:!!savedTasks.genInserted,saboteurIds:[]};
    const defense=savedTasks.generatorDefense;
    if(!defense||['started','jammed','completed'].some(key=>typeof defense[key]!=='boolean')||!Number.isFinite(defense.progress)||defense.progress<0||defense.progress>22||!Array.isArray(defense.saboteurIds)||defense.saboteurIds.length>100||!defense.saboteurIds.every(id=>typeof id==='string')||defense.completed&&defense.progress!==22)return false;
    if(defense.started!==savedTasks.genInserted||defense.jammed&&(!defense.started||defense.completed)||defense.completed&&!defense.started||!defense.started&&(defense.progress!==0||defense.saboteurIds.length!==0)||savedTasks.commandRepair&&!defense.completed)return false;
    if(airlock.running&&airlock.remaining<=0||!airlock.running&&airlock.remaining!==0||savedTasks.hospitalSterile&&!annexMechanismSolved('pressure',airlock.settings,snapshot.remix===true))return false;
    const cargo=savedTasks.freightRoute;
    if(!cargo||!Array.isArray(cargo.switches)||cargo.switches.length!==2||!cargo.switches.every(v=>v===0||v===1)||typeof cargo.running!=='boolean'||typeof cargo.delivered!=='boolean'||!Number.isFinite(cargo.remaining)||cargo.remaining<0||cargo.remaining>8||cargo.running&&(cargo.remaining<=0||cargo.delivered||!savedTasks.freightDrain||!annexMechanismSolved('tracks',cargo.switches,snapshot.remix===true))||!cargo.running&&cargo.remaining!==0||cargo.delivered&&(!savedTasks.freightDrain||!annexMechanismSolved('tracks',cargo.switches,snapshot.remix===true))||cargo.delivered!==savedTasks.freightDispatch||savedTasks.freightManifest&&!cargo.delivered||savedTasks.freightRelease&&!savedTasks.freightManifest)return false;
    const restoredCircuit=snapshot.circuit===undefined?(savedTasks.commandRepair?{rotations:[...WIRE_SOLUTION],powered:true,solved:true}:createWireCircuit()):createWireCircuit(snapshot.circuit);
    if(!restoredCircuit||restoredCircuit.solved!==savedTasks.commandRepair||restoredCircuit.powered&&!savedTasks.genInserted)return false;
    if(!savedTasks||typeof savedTasks!=='object'||[...HOSPITAL_TASKS,...FREIGHT_TASKS,'commandFuse','genInserted','commandRepair','researchCoolant','evacPower'].some(key=>typeof savedTasks[key]!=='boolean')||!savedTasks.nestRelay||['started','linked','decoded'].some(key=>typeof savedTasks.nestRelay[key]!=='boolean')||!Number.isFinite(savedTasks.nestRelay.remaining)||savedTasks.nestRelay.remaining<0||savedTasks.nestRelay.remaining>30)return false;
    if(snapshot.operationId!=null&&!['breach','command','research','containment','nest','hospital','freight','signal',...PACK_OPERATION_IDS].includes(snapshot.operationId))return false;
    if(Number.isSafeInteger(snapshot.runSeed)&&snapshot.runSeed>0&&snapshot.runSeed<=0xffffffff)state.runSeed=snapshot.runSeed;
    state.circuit=restoredCircuit;state.operationId=snapshot.operationId??null;state.hive=restoredHive;state.operationTasks=JSON.parse(JSON.stringify(savedTasks));state.milestone=Number.isFinite(snapshot.milestone)?Math.max(0,Math.floor(snapshot.milestone)):0;
    state.daily=restoreDaily(snapshot.daily);state.remix=snapshot.remix===true;state.archive.sequence=restoredSequences.archive;state.power.sequence=restoredSequences.power;state.valves.sequence=restoredSequences.valves;refreshClueLabels();
    state.operationZoneIds=snapshot.operationZoneIds?[...snapshot.operationZoneIds]:null;
    state.mission=['campaign','siege','nest'].includes(snapshot.mission)?snapshot.mission:'campaign';
    for(const key of ['power','valves']){state[key].input=[...(snapshot[key]?.input??[])];state[key].solved=!!snapshot[key]?.solved;}
    for(const [key,kind]of [['archive','glyphs'],['power','routing'],['valves','valves']]){
      let m=snapshot[key]?.mechanism?structuredClone(snapshot[key].mechanism):initialMechanism(kind);
      if(snapshot[key]?.solved)for(let n=0;n<32&&!mechanismSolved(kind,m,state.remix);n++){const i=nextMechanismAction(kind,m,state.remix);if(i===null)break;m=mechanismAction(kind,m,i);}
      state[key].mechanism=m;
    }
    state.artifacts=[...(snapshot.artifacts??[])];nestExitAllowance=false;legacyNestEscape=snapshot.artifacts===undefined;
    state.logs=Array.isArray(snapshot.logs)?snapshot.logs.filter(id=>devices.some(d=>d.kind==='log'&&d.id===id)):[];
    state.evacuation.started=!!snapshot.evacuation?.started;state.evacuation.remaining=Math.max(0,Math.min(20,snapshot.evacuation?.remaining ?? 20));state.evacuation.completed=!!snapshot.evacuation?.completed;
    state.elapsed=Number.isFinite(snapshot.elapsed)?Math.max(0,snapshot.elapsed):0;
    archiveEntered=!!snapshot.archiveEntered;securityEntered=!!snapshot.securityEntered;
    state.archive.input=[...snapshot.archive.input];state.archive.solved=!!snapshot.archive.solved;
    state.relay.completed=!!snapshot.relay.completed;state.relay.started=!!snapshot.relay.started&&!state.relay.completed;
    state.relay.remaining=state.relay.started?Math.max(0,Math.min(8,Number(snapshot.relay.remaining)||0)):0;
    for(const d of devices){
      if(d.kind==='glyph'){const i=devices.filter(v=>v.kind==='glyph').indexOf(d),position=state.archive.mechanism.positions[i];d.active=position>0;d.progress=position/3;}
      else if(d.kind==='task'){const relay=state.operationTasks.nestRelay;d.active=d.task==='nestStart'?relay.started||relay.linked:d.task==='nestLink'?relay.linked:d.task==='nestDecode'?relay.decoded:!!state.operationTasks[d.task];d.progress=d.active?1:0;}
      else if(d.kind==='wire'){d.active=state.circuit.solved;d.progress=state.circuit.rotations[d.index]/4;}
      else if(d.kind==='artifact'){d.active=state.artifacts.includes(d.id);d.progress=d.active?1:0;}
      else if(d.kind==='log'){d.active=state.logs.includes(d.id);d.progress=d.active?1:0;}
      else if(d.kind==='power'||d.kind==='valve'){const bank=devices.filter(v=>v.kind===d.kind),puzzle=d.kind==='power'?state.power:state.valves,position=puzzle.mechanism.positions[bank.indexOf(d)];d.active=position>0;d.progress=position/(d.kind==='power'?1:3);}
      else{d.active=state.relay.completed||d.id==='relay-a'&&state.relay.started;d.progress=state.relay.completed?1:d.id==='relay-a'?state.relay.remaining/8:0;}
    }
    for(const zone of zones){
      const saved=snapshot.zones.find(item=>item&&item.id===zone.id);if(!saved){zone.status='dormant';zone.total=scaledTotal(definitions.find(d=>d.id===zone.id),!!state.daily);zone.spawned=0;zone.queue=[];zone.rewardQueue=[];zone.wave=[];zone.spawnTimer=0;zone.phaseRested=false;zone.objective=null;zone.burst=false;refreshCounts(zone);continue;}zone.objective=saved.status==='dormant'?null:normalizeObjective(saved.objective);zone.burst=saved.burst===true;zone.total=saved.total??definitions.find(d=>d.id===zone.id).legacyTotal;zone.status=saved.status;zone.spawned=Math.floor(saved.spawned);zone.queue=[...saved.queue];zone.rewardQueue=zone.queue.map((_,i)=>Number.isInteger(saved.rewardQueue?.[i])&&saved.rewardQueue[i]>=0&&saved.rewardQueue[i]<zone.total?saved.rewardQueue[i]:zone.spawned+i);zone.wave=[];
      zone.spawnTimer=Number.isFinite(saved.spawnTimer)?Math.max(0,Math.min(6,saved.spawnTimer)):0;zone.phaseRested=!!saved.phaseRested;
      for(let i=0;i<saved.waveIds.length;i++){
        const id=saved.waveIds[i],enemy=enemyById instanceof Map?enemyById.get(id):enemyById?.[id];
        if(enemy){enemy.rewardIdentity??=saved.waveRewardIds?.[i]??`kill.${zone.id}.${Math.max(0,saved.spawned-saved.waveIds.length+i)}`;zone.wave.push(enemy);}
        else if(zone.status==='active'){
          // Requeue missing references rather than accidentally releasing an arena.
          const variant=saved.waveVariants?.[i];zone.queue.push(variants.has(variant)?variant:'normal');zone.rewardQueue.push(saved.waveRewardIds?.[i]?Number(saved.waveRewardIds[i].split('.').at(-1)):Math.max(0,saved.spawned-saved.waveIds.length+i));zone.spawned=Math.max(0,zone.spawned-1);
        }
      }
      if(zone.status==='cleared'||zone.status==='dormant'){zone.queue.length=0;zone.rewardQueue.length=0;zone.wave.length=0;zone.phaseRested=false;zone.burst=false;if(zone.status==='dormant')zone.objective=null;}
      refreshCounts(zone);
    }
    state.totalEnemies=zones.reduce((sum,zone)=>sum+zone.total,0);recomputeLocks();return true;
  }
  function startMission(mission,player){
    if(!['siege','nest'].includes(mission))return false;
    state.mission=mission;
    state.archive.solved=true;state.archive.input=[...state.archive.sequence];state.archive.mechanism=savedMechanism('archive','glyphs');state.relay.started=false;state.relay.remaining=0;state.relay.completed=true;
    archiveEntered=securityEntered=true;
    for(const d of devices.filter(d=>['glyph','relay'].includes(d.kind))){d.active=true;d.progress=1;}
    for(const zone of zones){
      const skip=['security','storage','command'].includes(zone.id)||mission==='nest'&&zone.id!=='nest';
      zone.status=skip?'cleared':'dormant';zone.spawned=skip?zone.total:0;zone.queue.length=0;zone.rewardQueue.length=0;zone.wave.length=0;zone.spawnTimer=0;zone.phaseRested=false;zone.objective=null;zone.burst=false;refreshCounts(zone);
    }
    player.x=mission==='siege'?59:85;player.z=mission==='siege'?30:10;
    recomputeLocks();hint(mission==='siege'?'Restore Reactor routing, eliminate the swarm, then hold for evacuation.':'Destroy the nest horde and recover the research intel.');
    // The regular active-game update launches the checkpoint arena, preserving
    // the same wave rules as a full campaign without spawning in the menu.
    return true;
  }
  // Room goals reuse the generator saboteur path: protect saboteurs bite the console,
  // and the hunted elite runs for the corner farthest from the operator.
  function objectiveTarget(enemy){
    if(!living(enemy)||(enemy.spawnDelay??0)>0||!enemy.encounter)return null;
    const objective=zones.find(z=>z.id===enemy.encounter&&z.status==='active')?.objective;
    if(!objective||objective.status!=='active')return null;
    if(objective.type==='protect'&&objective.saboteurIds.includes(enemy.id))return {objective,point:{x:objective.x,z:objective.z,hp:objective.hp,angle:0}};
    if(objective.type==='hunt'&&objective.targetId===enemy.id)return {objective,point:{x:objective.fleeX,z:objective.fleeZ,hp:100,angle:0}};
    return null;
  }
  function getSabotageTarget(enemy){const goal=objectiveTarget(enemy);if(goal)return goal.point;const defense=state.operationTasks.generatorDefense;return living(enemy)&&(enemy.spawnDelay??0)<=0&&defense.started&&!defense.completed&&!defense.jammed&&defense.saboteurIds.includes(enemy.id)?{x:35,z:56,hp:100,angle:0}:null;}
  function sabotage(enemy){const goal=objectiveTarget(enemy);if(goal){if(goal.objective.type!=='protect'||distance(enemy,goal.point)>OBJECTIVE_RULES.protect.reach+(enemy.radius??.32))return false;damageObjective(goal.objective);goalToast(`CONSOLE UNDER ATTACK · ${Math.ceil(goal.objective.hp)}%`);return true;}const defense=state.operationTasks.generatorDefense;if(!getSabotageTarget(enemy)||distance(enemy,{x:35,z:56})>1.8)return false;defense.jammed=true;onToast('RESTART JAMMED · REPAIR THE CONSOLE');return true;}
  recomputeLocks();
  // Test hooks (used by the dev jump flag on localhost and by bot playtests): list rooms and start one directly.
  const zoneDefinitions=()=>definitions.map(d=>({id:d.id,bounds:d.bounds??null,corners:d.corners,boss:!!d.boss}));
  const debugLaunch=(id,player)=>{const z=zones.find(z=>z.id===id);if(!z||z.status!=='dormant')return false;launchWave(z,player);return true;};
  // Action rooms: a puzzle lock can be forced the loud way (hold Interact while an alarm wave attacks).
  // Forcing marks the puzzle solved, so the operation can still be completed; it skips the puzzle's bonus.
  const PUZZLE_OVERRIDES=[
    [/ARCHIVE CIPHER/,()=>{state.archive.solved=true;}],
    [/POWER OFFLINE/,()=>{state.power.solved=true;}],
    [/PRESSURE LOCK/,()=>{state.valves.solved=true;}],
    [/FEEDER LOAD LOCK|BALANCE THE FEEDERS/,()=>{for(const k of ['signalMotorA','signalMotorB','signalMotorC','signalLoad'])state.operationTasks[k]=true;}],
    [/TRANSMITTER LOCK|CUT THE TRANSMITTER/,()=>{for(const k of ['signalAntennaA','signalAntennaB','signalShutdown'])state.operationTasks[k]=true;}],
  ];
  const overridableLock=door=>!!(actionRooms&&!state.daily&&door?.progressLocked&&!zones.some(z=>z.status==='active')&&PUZZLE_OVERRIDES.some(([re])=>re.test(door.lockReason??'')));
  const overrideLock=door=>{if(!overridableLock(door))return false;for(const [re,apply] of PUZZLE_OVERRIDES)if(re.test(door.lockReason??''))apply();state.milestone++;recomputeLocks();return true;};
  return {overridableLock,overrideLock,zoneDefinitions,debugLaunch,panelLocation:step=>{const d=devices.find(d=>d.id===step.id||d.task===step.id),point=puzzleAccessPoint(d,devices);return point?{...step,x:point.x,z:point.z}:step;},settingsPanel,adjustSetting,settingsTestTarget,panelAction,getSabotageTarget,sabotage,state,interact,getPrompt,refreshLocks:recomputeLocks,getDoorLead:index=>{recomputeLocks();return doors[index]?.hintTarget?{...doors[index].hintTarget}:null;},update,serializeState,restoreState,startMission,isMissionComplete:()=>state.mission==='siege'?state.evacuation.completed:state.mission==='nest'?nest.status==='cleared':false,canCollectIntel:()=>nest.status==='cleared'};
}

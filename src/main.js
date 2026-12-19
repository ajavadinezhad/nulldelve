import {playerLevel} from './player-level.js';
import {rankFromXP,rankEffects,rankAbilitySkill,MAX_RANK} from './rank.js?v=gunswap-r95';
import {createRankGadgets} from './rank-gadgets.js?v=gunswap-r95';
import {googleSignInRedirect} from './native-auth.js?v=gunswap-r95';
import {avatarPath,operatorAccessReady} from './player-identity.js?v=gunswap-r95';
import {createCloudAccount} from './cloud-account.js?v=gunswap-r95';
import {createCloudSync} from './cloud-sync.js?v=gunswap-r95';
import {startAsGuest,retryGuestSignIn,isOfflineGuest,GUEST_OFFLINE_KEY,createTurnstileCaptcha,clearOfflineGuest} from './guest-start.js?v=gunswap-r95';
import {chooseStage,keepPhoneProgress,useGoogleProgress,offlineGuestChoice,prepareGoogleLink} from './guest-link.js?v=gunswap-r95';
import {isTransientAccountError,rememberProfile,cachedProfile,forgetProfiles} from './account-offline.js?v=gunswap-r95';
import {createFieldAbility,abilityForSkill,fieldAbilitySummary} from './field-ability.js?v=gunswap-r95';
import {createEnemyProjectiles,fanDirections,radialDirections,ACID_GLOB,BOSS_VOLLEY} from './enemy-projectiles.js?v=gunswap-r95';
import {prepareBoss,stepBoss,createBossBar,BOSS_RULES} from './boss-fight.js?v=gunswap-r95';
import {createDodgeRoll,createMoveMemory} from './dodge-roll.js?v=gunswap-r95';
import {installErrorLog,recordError} from './error-log.js?v=gunswap-r95';
import {createGamepadInput} from './gamepad.js?v=gunswap-r95';
import {fieldGun,fieldGunDrop} from './run-guns.js?v=gunswap-r95';
installErrorLog(globalThis,{build:'gunswap-r95'});
import {recordDailyWin,pendingDailyRewards,clearDailyReward,DAILY_REWARD,STREAK_REWARD} from './daily-streak.js?v=gunswap-r95';
import {worldLandmarkVisible} from './world-landmarks.js';
import {checkpointPrimaryAmmo,checkpointLoot} from './checkpoint-ammo.js?v=gunswap-r95';
import {operatorMoveSpeed,createShotRecovery,resolveCreaturePressure} from './combat-movement.js?v=gunswap-r95';
import {canContinueSector} from './sector-continuity.js?v=gunswap-r95';
import {recoverWorldPosition} from './world-position-recovery.js?v=gunswap-r95';
import {projectileDamage} from './weapon-tuning.js?v=gunswap-r95';
import {encounterStats} from './campaign-threat.js?v=gunswap-r95';
import {createPuzzleSettingsUI} from './puzzle-settings-ui.js?v=gunswap-r95';
import {nextGuidanceStep,puzzleStatusFeedback,GUIDANCE_COST} from './paid-guidance.js?v=gunswap-r95';
import {objectiveCue,watchTrainingDemos,createHintBeacon} from './visual-pass.js?v=gunswap-r95';
import {EXPLORATION_CACHES,EXPLORATION_SHORTCUTS,NEST_CONDUIT_GATES,createExplorationEvents,explorationShortcutBlocked,explorationReleaseForReward,nestConduitBlocked} from './exploration.js?v=gunswap-r95';
import {createExplorationArt} from './exploration-art.js?v=gunswap-r95';
import {createLiftTransfer,stairHeightAt,liftWalkBlocked,recoverLiftLanding} from './transit.js?v=gunswap-r95';
import {buildTransitArt} from './transit-art.js?v=gunswap-r95';
import {SIGNAL_ROOMS,SIGNAL_DOORS,carveSignal,addSignalProps} from './signal-layout.js?v=gunswap-r95';
import {PACK_LEVELS,PACK_ROOMS,PACK_DOORS,carvePack,addPackProps,packLevel} from './level-pack.js?v=gunswap-r95';
import {addRoomFurnishings} from './room-furnishings.js?v=gunswap-r95';
import {createBootCamp,createLevelPuzzle,resetLevelPuzzle,syncLevelPuzzle,shouldRunBootCamp,markBootCampDone} from './boot-camp.js?v=gunswap-r95';
import {createBurstFire} from './weapon-actions.js?v=gunswap-r95';
import {campaignDebrief} from './campaign-story.js?v=gunswap-r95';
import {encounterStatus} from './encounter-status.js?v=gunswap-r95';
import {SALVAGE_CACHES} from './mission-salvage.js?v=gunswap-r95';
import {createSalvageArt} from './salvage-art.js?v=gunswap-r95';
import {FREIGHT_ROOMS,FREIGHT_DOORS,carveFreight,addFreightProps} from './freight-layout.js?v=gunswap-r95';
import {createFieldSkills,fieldSkillEffects,effectiveFieldStats,normalizeFieldSkill} from './field-skills.js?v=gunswap-r95';
import {applyWeaponAttachment} from './weapon-attachments.js?v=gunswap-r95';
import {createMutationNotes,roachIntroMarkup} from './mutation-notes.js?v=gunswap-r95';
import {grantHospitalAmmo,grantSignalAmmo,stageEncounterSupplies} from './mission-supplies.js?v=gunswap-r95';
import {WORLD_WIDTH,WORLD_HEIGHT,upgradeWorldSnapshot} from './world-layout.js?v=gunswap-r95';
import {HOSPITAL_ROOMS,HOSPITAL_DOORS,carveHospital,addHospitalProps} from './hospital-layout.js?v=gunswap-r95';
import {createGrenadeActions,focusTimeScale} from './grenade-actions.js?v=gunswap-r95';
import {createCameraFraming,renderPixelRatio,createRenderGovernor} from './device-presentation.js?v=gunswap-r95';
import {attachGraphicsRecovery,renderGraphicsRecovery,graphicsRecoveryUrl} from './graphics-recovery.js?v=gunswap-r95';
import {compatibleStorage} from './storage-compat.js?v=gunswap-r95';
import {createTouchControls,touchAimDirection,assistAim,smoothAim,TOUCH_TUNING} from './touch-controls.js?v=gunswap-r95';
import {createHudFeedback} from './hud-feedback.js?v=gunswap-r95';
import {createPuzzleDiscovery,encounteredPuzzles} from './puzzle-discovery.js?v=gunswap-r95';
import {createRunPerks,perkEffects,perkInfo} from './run-perks.js?v=gunswap-r95';
import {renderPerkHud,pingPerk,setPerkCount} from './perk-hud.js?v=gunswap-r95';
import {createPerkPicker} from './perk-picker.js?v=gunswap-r95';
import {actionRoomsEnabled,puzzlesOptional,openingSkirmish,skirmishPoints,chestRewardId,bonusRewardId,BONUS_PUZZLES,runStars} from './action-rooms.js?v=gunswap-r95';
import {hiveConfig,hiveSpreadEnabled,hiveDoors,setHiveCaveOwner,nestRewardTag,hiveRoomAt} from './hive-spread.js?v=gunswap-r95';
import {createHiveWorld} from './hive-world.js?v=gunswap-r95';
import {createCombo,critHit,shotOffset,comboBonus} from './combat-bonus.js?v=gunswap-r95';
import {enemyRewardCoins} from './economy.js?v=gunswap-r95';
import {createObjectiveMarker} from './objective-marker.js?v=gunswap-r95';
import {createGuideArrow} from './guide-arrow.js?v=gunswap-r95';
import {OBJECTIVE_RULES} from './room-objectives.js?v=gunswap-r95';
import {GUARD_SHOVE} from './field-ability.js?v=gunswap-r95';
const puzzleDiscovery=createPuzzleDiscovery();
const mutationNotes=createMutationNotes();
import * as THREE from '../vendor/three.module.js';
import {buildArt} from './environment.js?v=gunswap-r95';
import {soldier, animateSoldier, mountMuzzleFlash, muzzlePoint} from './character.js?v=gunswap-r95';
import {weapon, createCombatEffects, applyUpgradeLook} from './weapons.js?v=gunswap-r95';
import {createGunSwap} from './gun-swap.js?v=gunswap-r95';
import {addRoomDetails} from './room-details.js?v=gunswap-r95';
import {createMinimap} from './minimap.js?v=gunswap-r95';
import {createRoach,animateRoach,ROACH_VARIANTS,setRoachDetail,setRingPalette} from './roach.js?v=gunswap-r95';
import {updateRoachEnemy,applyEnemyStagger} from './enemy-ai.js?v=gunswap-r95';
import {createPressurePuzzle,nearestPullableCrate,beginCrateGrab,releaseCrateGrab,overlapsCrate,moveWithCrates,updatePressurePuzzle,resetPressurePuzzle} from './pressure-puzzle.js?v=gunswap-r95';
import {createPuzzleArt} from './puzzle-art.js?v=gunswap-r95';import {deviceInPlay} from './hive-puzzles.js?v=gunswap-r95';
import {createWeaponPreview,weaponThumbnail} from './weapon-preview.js?v=gunswap-r95';
import {createProgression} from './progression.js?v=gunswap-r95';
import {createProgressionArt} from './progression-art.js?v=gunswap-r95';
import {EXPANSION_ROOMS,EXPANSION_DOORS,carveExpansion,addExpansionProps} from './facility-expansion.js?v=gunswap-r95';
import {buildWorld,addRockTiles} from './world-render.js?v=gunswap-r95';
import {carveCaverns,placeOutcrops} from './hive-caverns.js?v=gunswap-r95';
import {createNavigator} from './navigation.js?v=gunswap-r95';
import {createGameMenu} from './game-menu.js?v=gunswap-r95';
import {createSaveSlots} from './save-slots.js?v=gunswap-r95';
import {attachEnemyHealthBar,updateEnemyHealthBar} from './enemy-health.js?v=gunswap-r95';
import {createEconomy} from './economy.js?v=gunswap-r95';
import {createExplosions} from './explosion.js?v=gunswap-r95';import {createCombatFeel} from './combat-feel.js?v=gunswap-r95';import {createMoodLighting,moodIntensity} from './mood-lighting.js?v=gunswap-r95';
import {createGameAudio,musicTrackFor} from './audio.js?v=gunswap-r95';
import {DEFAULT_BINDINGS,actionForCode,formatKey,pointerHasMoved,keyboardAimDirection} from './controls.js?v=gunswap-r95';
import {createFixedStepper,restartOperationUrl,combatIsActive,canCheckpoint,safeRegroup,missionGuidance,checkpointMatchesOperation,dailyRunUrl} from './session-rules.js?v=gunswap-r95';
import {dailyChallenge,dailyUnlocked,createDailyAttempts,dayKey,DAILY_TWISTS} from './daily-breach.js?v=gunswap-r95';
import {blackoutLevel} from './daily-rules.js?v=gunswap-r95';
import {DAILY_CHECKPOINT_KEY,parseDailyDay,dailyRunConfig,dailyTwist,dailyRunRules,reserveScale,visionRadius,scaleAmmoDrops,readOnlyProgress,takeUnlockLine,pendingLoadDaily,dailyMenuStatus,createDailySubmissions,createMemoryStorage,issueDailyKit,resumeDailyAttempt,DAILY_SAVE_OFF} from './daily-run.js?v=gunswap-r95';
import {createLootState,dropEnemyLoot,collectNearbyLoot,refillMagazine,dropSupplyCache,roundsWorth,CHEST_AMMO_UNITS} from './loot.js?v=gunswap-r95';
import {observeHudLayout} from './interface-layout.js?v=gunswap-r95';
import {createMapFocus} from './map-accessibility.js?v=gunswap-r95';
import {encodeDeploymentState,decodeDeploymentState} from './deployment-state.js?v=gunswap-r95';
import {placeLootDrops} from './loot-placement.js?v=gunswap-r95';
import {createExplosiveBarrels} from './explosive-barrels.js?v=gunswap-r95';
import {createDoorHintCamera,previewFog} from './door-hint-camera.js?v=gunswap-r95';
import {createFireZones} from './fire-grenades.js?v=gunswap-r95';
import {itemIconPath} from './item-icons.js?v=gunswap-r95';
import {createLootView} from './loot-view.js?v=gunswap-r95';
import {meleeTargets} from './melee.js?v=gunswap-r95';
import {createOnboarding} from './onboarding.js?v=gunswap-r95';
import {createHowToPlay,briefingDue,markBriefing} from './how-to-play.js?v=gunswap-r95';
import {createOperationStats,recordResult,formatDuration,readOperationRecords} from './operation-records.js?v=gunswap-r95';
import {validateSnapshot} from './snapshot-validation.js?v=gunswap-r95';
import {DIFFICULTY_RULES} from './difficulty.js?v=gunswap-r95';
import {createCampaignProfile} from './campaign-profile.js?v=gunswap-r95';
import {primaryWeapon,shotDirections,primaryReserve} from './arsenal.js?v=gunswap-r95';
import {createCampaignProgress} from './campaign-progress.js?v=gunswap-r95';
import {buildOperationEnvironment} from './operation-environments.js?v=gunswap-r95';
import {createFeatureHub} from './features/hub.js?v=gunswap-r95';
import {createHorde,HORDE_ARENA,HORDE_RULES} from './features/horde.js?v=gunswap-r95';
import {eliteChance,rollElite,applyTwist,eliteHalo,ELITE_TWISTS} from './features/elites.js?v=gunswap-r95';
import {weeklyChallenge,weeklyEnemyScale,weeklyEliteBoost,WEEKLY_MODIFIERS} from './features/weekly.js?v=gunswap-r95';
import {weekKey} from './features/career.js?v=gunswap-r95';
import {CAMPAIGN_OPERATIONS,normalizeCampaignOperation,deployCampaignOperation,campaignOperationComplete,campaignOperationObjectivesComplete,campaignOperationExit,campaignOperationGuidance} from './campaign-operations.js?v=gunswap-r95';
const $=s=>document.querySelector(s), W=WORLD_WIDTH,H=WORLD_HEIGHT;
const hudFeedback=createHudFeedback({query:$});
function browserStorage(){try{return compatibleStorage(localStorage);}catch{return null;}}
// Career, missions, achievements, specialists, outfits, vibration and the share card (src/features).
const features=createFeatureHub({storage:browserStorage(),claimCash:id=>campaignProfile.claimCashReward(id).then(r=>{try{hud();}catch{}return r;}),toast:text=>{try{toast(text);}catch{}},vibrationEnabled:()=>menu?.settings?.vibration!==false,getWeekly:()=>{const wk=weeklyChallenge(weekKey(),campaignProgress.completed());return {...wk,name:CAMPAIGN_OPERATIONS.find(op=>op.id===wk.operation)?.name??'',claimed:!!campaignProfile.state.claimedRewards?.[wk.rewardId],play:()=>{if(!wk.operation||!requireAccount())return;persistCampaignProfile();location.href=deploymentUrl({mission:'campaign',operation:wk.operation,difficulty:'normal',weekly:true});}};},onMenuChange:()=>{try{if(!active)menu.show('main');}catch{}}});
function operationTitle(){return CAMPAIGN_OPERATIONS.find(op=>op.id===runConfig.operation)?.name??(typeof packLevel==='function'?packLevel(runConfig.operation)?.name:null)??(runConfig.mission==='campaign'?'Facility descent':runConfig.mission==='siege'?'Reactor siege':runConfig.mission==='horde'?'Horde':'Nest hunt');}
const params=new URLSearchParams(location.search);
// A Daily Breach page (or a load of a daily snapshot) runs isolated: fixed rules, its own checkpoint, and no campaign, cash, XP or Armory writes.
const DAILY_DAY=parseDailyDay(params.get('daily'))??(params.get('play')==='load'?(()=>{try{return pendingLoadDaily(compatibleStorage(sessionStorage).getItem('nulldelve.pendingLoad'));}catch{return null;}})():null);
const runConfig={mission:['campaign','siege','nest','horde'].includes(params.get('mission'))?params.get('mission'):'campaign',difficulty:['easy','normal','hard'].includes(params.get('difficulty'))?params.get('difficulty'):'normal',operation:normalizeCampaignOperation(params.get('operation')),remix:params.get('remix')==='1',threat:Math.max(0,Math.min(5,Number.parseInt(params.get('threat')??'0',10)||0)),daily:null};if(DAILY_DAY)runConfig.threat=0;if(DAILY_DAY)Object.assign(runConfig,dailyRunConfig(DAILY_DAY));
// Action rooms: campaign runs are fight-first (Daily Breach keeps its fixed rules).
const ACTION_ROOMS=typeof actionRoomsEnabled==='function'&&actionRoomsEnabled({mission:runConfig.mission,daily:runConfig.daily});if(ACTION_ROOMS&&typeof document!=='undefined')document.body?.classList.add('action-rooms');
let actionBonusSeen=null;const actionRun={started:false,credits:0,xp:0};const actionChests=[];
const dailyRunStorage=DAILY_DAY?createMemoryStorage():null;function progressStorage(){return dailyRunStorage??browserStorage();}
const difficultyRules=DIFFICULTY_RULES;
const explorationEvents=createExplorationEvents();
function currentPlayerXP(){try{return economy.state.xp;}catch{return 0;}}
const campaignProgress=readOnlyProgress(createCampaignProgress(browserStorage()),!!DAILY_DAY);
// Weekly challenge: this week's operation with two fixed modifiers (src/features/weekly.js).
if(params.get('weekly')==='1'&&runConfig.mission==='campaign'&&!DAILY_DAY){const wk=weeklyChallenge(weekKey(),campaignProgress.completed());if(wk.operation&&wk.operation===runConfig.operation){runConfig.weekly=wk.week;runConfig.weeklyMods=wk.modifiers;runConfig.threat=0;setTimeout(()=>{try{toast(`WEEKLY CHALLENGE · ${wk.modifiers.map(k=>WEEKLY_MODIFIERS[k].name.toUpperCase()).join(' + ')}`);}catch{}},2600);}}
// First deployment of a brand-new player: Boot Camp runs before Breach (skippable).
if(params.get('play')==='1'&&!DAILY_DAY&&runConfig.mission==='campaign'&&shouldRunBootCamp({operation:runConfig.operation,daily:runConfig.daily,completed:campaignProgress.completed(),storage:browserStorage()})&&!(()=>{try{return compatibleStorage(sessionStorage).getItem('nulldelve.pendingLoad');}catch{return null;}})())runConfig.operation='bootcamp';const fieldSkills=createFieldSkills(progressStorage(),()=>currentPlayerXP());let activeFieldSkill=fieldSkills.selected(campaignProgress.completed()),activeFieldSkillState=null;
/** Rank up, pick 1 of 2 replaced the small passive level and skill-track bonuses: base stats stay flat. */
function operatorBonuses(){return {maxHp:100,damageMultiplier:1,moveMultiplier:1};}
/** The profile's rank unlocks for this run; Daily Breach gets none so its board stays fair. */
function rankKit(){try{return rankEffects(campaignProfile.state.picks,{daily:!!(typeof DAILY_DAY!=='undefined'&&DAILY_DAY)||!!(typeof runConfig!=='undefined'&&runConfig.daily)});}catch{return rankEffects({},{daily:true});}}
/** V key: Shield shove or Dash from rank 3, otherwise the short basic break-away. */
function abilitySkill(){return rankAbilitySkill(rankKit());}
function skillEffects(){return {...fieldSkillEffects('none'),grenadeRadiusMultiplier:typeof rankKit==='function'?rankKit().grenadeRadius:1};}
let rankPlate=0,secondWindUsed=false,rankGadgets=null,droneHeal=0;
const burstFire=createBurstFire();
const operationStats=createOperationStats();let tutorial=null,replayRewardId=null;
const saveSlots=createSaveSlots();const checkpointSlots=DAILY_DAY?createSaveSlots(undefined,{checkpointKey:DAILY_CHECKPOINT_KEY}):saveSlots;function latestSnapshot(){const data=(typeof checkpointSlots!=='undefined'?checkpointSlots:saveSlots).loadCheckpoint();return validateSnapshot(data)?data:null;}const baseSnapshot=latestSnapshot();
const cloudAccount=createCloudAccount({storage:browserStorage()});const cloudSync=createCloudSync({client:cloudAccount,storage:browserStorage(),getBackup:cloudBackup,restoreBackup:restoreCloudBackup,onChange:()=>{if(typeof menu!=='undefined'&&menu){if(!accountAccessReady()){if(active&&!paused)pauseRun();menu.show('welcome');}else if(menu.isOpen())menu.refresh();}}});
let linkConflict=null,accountConfig=null;
const loot=createLootState();const economy=createEconomy(DAILY_DAY?undefined:baseSnapshot?.economy);const campaignProfile=createCampaignProfile({storage:progressStorage(),economy,...(DAILY_DAY?{locks:null}:{}),getCompleted:()=>campaignProgress.completed()});if(!campaignProfile.reload())campaignProfile.restoreLoadout(baseSnapshot?.loadout??{});if(DAILY_DAY)issueDailyKit(economy);activeFieldSkill=fieldSkills.selected(campaignProgress.completed());const incomingDeployment=DAILY_DAY?null:decodeDeploymentState(location.hash);if(incomingDeployment){campaignProfile.restoreTransient(incomingDeployment.profile);campaignProgress.restoreTransient(incomingDeployment.progress);if(incomingDeployment.fieldSkill)fieldSkills.restoreDeployment(incomingDeployment.fieldSkill,campaignProgress.completed());activeFieldSkill=fieldSkills.selected(campaignProgress.completed());campaignProfile.persist();campaignProgress.persist();if(!campaignProfile.isSessionOnly()&&!campaignProgress.isSessionOnly()&&!fieldSkills.isSessionOnly())history.replaceState(null,'',location.pathname+location.search);}
const audio=createGameAudio();audio.setPaused(true);const simulation=createFixedStepper();
let barrelSystem=null,doorHint=null,restoreHintFog=null,guidanceDoorIndex=null;
let grenadeActions=null;
let liftTransfer=null,puzzleSettings=null;
let rules=dailyRunRules(difficultyRules[runConfig.difficulty],runConfig.daily),menu=null,touchControls=null,mapOpen=false,helpOpen=false,aimMode='mouse',lastPointer=null;
let guidanceBusy=false;
let guidanceKey='';let checkpointPending=null,lastCheckpointTime=0;let keyboardAim={x:0,z:-1};const rewardedZones=new Set();

const scene=new THREE.Scene();const lootView=createLootView(scene);scene.background=new THREE.Color('#080e11');
const COARSE_POINTER=!!globalThis.matchMedia?.('(pointer: coarse)')?.matches;setRoachDetail('high');
// Phones render at desktop quality (antialiasing, 2x, full shadows); this governor steps down only if frames drop.
var renderGovernor=COARSE_POINTER?createRenderGovernor():null;
// Phones skip MSAA: at phone pixel densities it costs a lot of fill rate for little visible gain.
const renderer=new THREE.WebGLRenderer({canvas:$('#game'),antialias:true,powerPreference:'default'});renderer.setPixelRatio(renderPixelRatio('medium',{width:innerWidth,height:innerHeight,pixelRatio:devicePixelRatio}));
const fireZones=createFireZones(scene,{isVisible:visible,lineOfSight:(ax,az,bx,bz)=>los(ax,az,bx,bz,true),onDamage:(enemy,damage)=>{if(ended||enemy.hp<=0)return;if(enemy===player){applyPlayerDamage(damage*6*(skillEffects().selfExplosionMultiplier??1));hud();if(player.hp<=0)end(false);return;}if(enemy.kind==='barrel'){barrelSystem?.hit(enemy,damage);return;}if(enemy.kind==='hiveNest'){if(typeof hiveWorld!=='undefined')hiveWorld?.hit(enemy.x,enemy.z,damage*(enemy.burn??1));return;}enemy.alerted=true;enemy.hp=Math.max(0,enemy.hp-damage);if(!enemy.hp)rewardEnemyKill(enemy);updateEnemyHealthBar(enemy);}});
const combatEffects=createCombatEffects(scene);const explosions=createExplosions(scene,{onBurst:blast=>gameFeel.explosion(blast,player)});
let cameraShake={x:0,z:0};const tracerGeometry=new THREE.PlaneGeometry(1,1);const gameFeel=createCombatFeel({scene,audio,combatEffects,floorAt:(x,z)=>stairHeightAt(x,z),isFloor:(x,z)=>!solid(x,z)});
const showWeaponPreview=createWeaponPreview($('#weapon-preview'));
const camera=new THREE.OrthographicCamera();camera.up.set(0,0,-1);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;
const hemisphereLight=new THREE.HemisphereLight(0xc9e8db,0x243028,moodIntensity(1.6,'ambient'));scene.add(hemisphereLight);const sun=new THREE.DirectionalLight(0xffffff,moodIntensity(2.6,'sun'));sun.position.set(-10,25,15);scene.add(sun);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);{const span=COARSE_POINTER?20:34;Object.assign(sun.shadow.camera,{left:-span,right:span,top:span,bottom:-span,near:.1,far:90});}sun.position.set(5,35,20);sun.target.position.set(23,0,17);scene.add(sun.target);sun.shadow.normalBias=.04;
const map=Array.from({length:H},()=>Array(W).fill(1)), explored=new Set(),seenRooms=new Set();
const roomDefs=[{x:2,z:21,w:12,h:11,name:'INSERTION'},{x:2,z:4,w:12,h:12,name:'ARCHIVE'},{x:18,z:4,w:11,h:12,name:'SECURITY'},{x:18,z:21,w:11,h:11,name:'STORAGE'},{x:33,z:21,w:12,h:11,name:'EXTRACTION'},{x:33,z:4,w:12,h:12,name:'COMMAND'},...EXPANSION_ROOMS,...HOSPITAL_ROOMS,...FREIGHT_ROOMS,...SIGNAL_ROOMS,...(typeof PACK_ROOMS==='undefined'?[]:PACK_ROOMS)];
function carve(x,z,w,h){for(let j=z;j<z+h;j++)for(let i=x;i<x+w;i++)map[j][i]=0;}roomDefs.filter(r=>!r.floorMask).forEach(r=>carve(r.x,r.z,r.w,r.h));carve(6,15,3,7);carve(13,9,6,3);carve(22,15,3,7);carve(28,25,6,3);carve(37,15,3,7);carve(28,9,6,3);carveExpansion(carve);carveHospital(carve);carveFreight(carve);carveSignal(carve);if(typeof carvePack==='function')carvePack(carve);
// Linked caverns: in a Hive Spread operation the hive has eaten the rooms into caves joined by wide tunnels.
// Door positions are the same list as `doors` below (the caverns must be carved before the world is drawn).
const hiveCaverns=typeof carveCaverns==='function'&&typeof hiveSpreadEnabled==='function'&&typeof runConfig!=='undefined'&&hiveSpreadEnabled(runConfig)&&!(typeof params!=='undefined'&&params.get('caverns')==='0')?carveCaverns({map,width:W,height:H,config:hiveConfig(runConfig.operation),doors:[{x:7,z:18,axis:'x'},{x:15.5,z:10,axis:'z'},{x:23,z:18,axis:'x'},{x:30.5,z:26,axis:'z'},{x:38,z:18,axis:'x'},{x:30.5,z:10,axis:'z'},...EXPANSION_DOORS,...HOSPITAL_DOORS,...FREIGHT_DOORS,...SIGNAL_DOORS,...(typeof PACK_DOORS==='undefined'?[]:PACK_DOORS)],allRooms:roomDefs,blocked:EXPLORATION_SHORTCUTS.filter(s=>s.operation===runConfig.operation).map(s=>s.gate),guarded:NEST_CONDUIT_GATES}):null;
if(hiveCaverns)setHiveCaveOwner(runConfig.operation,hiveCaverns.owner);
const totalFloor=map.reduce((sum,row)=>sum+row.filter(v=>v===0).length,0);
const puzzle=createPressurePuzzle();
const cover=[{x:8,z:26,w:3,h:1.5},{x:6,z:8,w:2,h:3},{x:23,z:9,w:3,h:2},{x:22,z:26,w:2,h:3},{x:39,z:8,w:2,h:3},{x:39,z:26,w:3,h:2}];
const boxGeo=new THREE.BoxGeometry(1,1,1);function box(x,y,z,w,h,d,color,group=scene){const m=new THREE.Mesh(boxGeo,new THREE.MeshStandardMaterial({color,roughness:.85}));m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;group.add(m);return m;}
const visibleTiles=new Uint8Array(W*H);
const fogPixels=new Uint8Array(W*H*4);
for(let i=0;i<W*H;i++)fogPixels.set([8,14,17,255],i*4);
const fogTexture=new THREE.DataTexture(fogPixels,W,H);fogTexture.colorSpace=THREE.SRGBColorSpace;fogTexture.needsUpdate=true;
const fogOverlay=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:fogTexture,transparent:true,depthWrite:false}));fogOverlay.rotation.x=-Math.PI/2;fogOverlay.position.set((W-1)/2,3,(H-1)/2);fogOverlay.renderOrder=10;scene.add(fogOverlay);
buildWorld(scene,map,W,H,{cave:typeof hiveCaverns==='undefined'?null:hiveCaverns?.floor});const moodLighting=createMoodLighting({scene,renderer,rooms:roomDefs,isFloor:(x,z)=>map[z]?.[x]===0,facilityLights:[hemisphereLight,sun]});
buildArt(scene,box,cover,roomDefs.slice(0,6));
addExpansionProps(scene,box,cover);addHospitalProps(scene,box,cover);addFreightProps(scene,box,cover);addSignalProps(scene,box,cover);if(typeof addPackProps==='function')addPackProps(scene,cover);if(typeof addRoomFurnishings==='function')addRoomFurnishings(scene,cover);
addRoomDetails(scene,box,roomDefs);const transitArt=buildTransitArt(scene);
let salvageBusy=false;
const salvageArt=createSalvageArt(scene,{caches:SALVAGE_CACHES,operation:()=>runConfig.operation,claimed:id=>!!economy.state.claimedRewards?.[id],visible});
const explorationArt=createExplorationArt(scene,{operation:()=>runConfig.operation,claimed:id=>!!economy.state.claimedRewards?.[id],visible,tasks:()=>progression.state.operationTasks,elapsed:()=>progression.state.elapsed,player:()=>player,reducedEffects:()=>!!menu?.settings.reducedEffects});
function nearbySalvage(){return [...SALVAGE_CACHES,...EXPLORATION_CACHES].find(cache=>cache.operation===runConfig.operation&&!economy.state.claimedRewards?.[cache.id]&&Math.hypot(cache.x-player.x,cache.z-player.z)<=1.6&&visible(cache.x,cache.z));}
function collectSalvage(){const cache=nearbySalvage();if(!cache)return false;if(salvageBusy)return true;salvageBusy=true;campaignProfile.claimCashReward(cache.id).then(result=>{if(result.ok&&result.amount>0){audio.pickup();hud();salvageArt.update();toast(`${explorationReleaseForReward(cache.id)?'SERVICE ROUTE OPEN':'SALVAGE SECURED'} · +${result.amount} coins`);if(explorationReleaseForReward(cache.id))audio.door(true);queueCheckpoint('Coin cache secured');}else if(!result.ok)toast(result.message??'Coin cache could not be collected.');}).catch(()=>toast('Coin cache could not be collected. Try again.')).finally(()=>{salvageBusy=false;});return true;}

let operationEnvironment=null;function updateOperationEnvironment(){operationEnvironment?.dispose();operationEnvironment=buildOperationEnvironment({scene,operation:runConfig.operation,roomDefs,cover});scene.background.set(operationEnvironment.background);const fogColor=operationEnvironment.background;for(let i=0;i<fogPixels.length;i+=4){fogPixels[i]=(fogColor>>16)&255;fogPixels[i+1]=(fogColor>>8)&255;fogPixels[i+2]=fogColor&255;}fogTexture.needsUpdate=true;sun.color.set(operationEnvironment.lightColor);sun.intensity=moodIntensity(operationEnvironment.lightIntensity,'sun');if(typeof moodLighting!=='undefined')moodLighting.setTint(operationEnvironment.lightColor);const ambient=scene.children.find(child=>child.isHemisphereLight);if(ambient){ambient.color.set(operationEnvironment.hemisphereSky);ambient.groundColor.set(operationEnvironment.hemisphereGround);}}
updateOperationEnvironment();
const doors=[{x:7,z:18,axis:'x'},{x:15.5,z:10,axis:'z'},{x:23,z:18,axis:'x'},{x:30.5,z:26,axis:'z'},{x:38,z:18,axis:'x'},{x:30.5,z:10,axis:'z'},...EXPANSION_DOORS,...HOSPITAL_DOORS,...FREIGHT_DOORS,...SIGNAL_DOORS,...(typeof PACK_DOORS==='undefined'?[]:PACK_DOORS)].map(door=>({...door}));
for(const door of doors){
 door.open=false;door.slide=0;door.group=new THREE.Group();door.group.position.set(door.x,0,door.z);if(door.axis==='z')door.group.rotation.y=Math.PI/2;scene.add(door.group);
 box(0,.75,0,3,1.5,.24,0x667b73,door.group);box(0,1.53,0,3.1,.08,.3,0xa2afa0,door.group);
 for(const x of [-.8,0,.8])box(x,.8,-.135,.04,1.2,.03,0x2a3b35,door.group);
 box(.95,.8,-.16,.12,.3,.06,0xd1bb73,door.group);
 const status=box(-1.1,1.55,0,.15,.04,.16,0xd7a75f,door.group);door.status=status;
 door.posts=[];for(const side of [-1,1]){const x=door.axis==='x'?door.x+side*1.6:door.x,z=door.axis==='x'?door.z:door.z+side*1.6;door.posts.push(box(x,.8,z,door.axis==='x'?.2:.5,1.6,door.axis==='x'?.5:.2,0x9a9b85));}
}
doors[0].needsPower=true;doors[0].unlocked=false;doors[0].status.material.color.set(0xe96c52);
// Caverns have no doors between hive rooms: the openings are wide tunnel mouths.
if(typeof hiveCaverns!=='undefined'&&hiveCaverns)for(const index of hiveDoors(hiveConfig(runConfig.operation))){const d=doors[index];if(!d)continue;d.open=true;d.slide=1;d.unlocked=true;d.needsPower=false;d.cavern=true;d.group.visible=false;for(const post of d.posts)post.visible=false;}
// Wall-mounted pipes, lights and trims whose wall the hive ate would float in the cave: hide them.
if(typeof hiveCaverns!=='undefined'&&hiveCaverns){const cave=hiveCaverns.floor,skip=/^(facility|hospital|freight|cave)-(floor|wall|rock)$/,m=new THREE.Matrix4(),p=new THREE.Vector3(),zero=new THREE.Matrix4().makeScale(0,0,0);scene.updateMatrixWorld(true);
 const onCave=v=>cave.has(Math.round(v.z)*W+Math.round(v.x));
 scene.traverse(o=>{if(!o.isMesh||skip.test(o.name))return;
  if(o.isInstancedMesh){let hit=false;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);p.setFromMatrixPosition(m.premultiply(o.matrixWorld));if(onCave(p)){o.setMatrixAt(i,zero);hit=true;}}if(hit)o.instanceMatrix.needsUpdate=true;return;}
  if(onCave(o.getWorldPosition(p)))o.visible=false;});
}
const updatePuzzleArt=createPuzzleArt(scene,box,puzzle.crates,puzzle.plates,doors[0]);
// r72 level pack: each new level may own one crate-and-plate puzzle; Boot Camp adds its training cards.
const levelPuzzle=createLevelPuzzle(packLevel(runConfig.operation)?.puzzle);
const updateLevelPuzzleArt=levelPuzzle.def?createPuzzleArt(scene,box,levelPuzzle.crates,levelPuzzle.plates,{x:levelPuzzle.def.plate[0],z:levelPuzzle.def.plate[1]+1.3}):null;
// Hive Spread has no crate puzzles: the crates and plates are hidden and nothing collides with them.
var hiveCratesOff=false;const NO_CRATES={crates:[],plates:[],grabbed:null};
function cratePuzzle(){return typeof hiveCratesOff!=='undefined'&&hiveCratesOff?NO_CRATES:levelPuzzle.def?levelPuzzle:puzzle;}
function syncHiveCrates(){const off=typeof hiveWorld!=='undefined'&&!!hiveWorld?.active();if(off===hiveCratesOff)return;hiveCratesOff=off;if(off){puzzle.grabbed=null;if(levelPuzzle)levelPuzzle.grabbed=null;const t=progression.state.operationTasks,def=levelPuzzle?.def;if(def&&runConfig.operation!=='bootcamp'&&!t[def.task]){t[def.task]=true;progression.refreshLocks();if(typeof openPackDoor==='function')openPackDoor(def.door);}}scene.traverse(o=>{if(o.name==='pressure-plate-puzzle')o.visible=!off;});}
const bootCamp=runConfig.operation==='bootcamp'?createBootCamp({scene,host:$('#tutorial'),level:packLevel('bootcamp'),getBindings:()=>bindings(),touch:()=>!!touchControls?.enabled,onSkip:()=>finishBootCamp(true),action:typeof ACTION_ROOMS!=='undefined'&&ACTION_ROOMS}):null;
function packTick(){
 const tasks=progression.state.operationTasks;
 if(levelPuzzle.def){
  if(tasks[levelPuzzle.def.task]&&!levelPuzzle.solved)syncLevelPuzzle(levelPuzzle,tasks);
  else if(!levelPuzzle.solved&&updatePressurePuzzle(levelPuzzle,player)){tasks[levelPuzzle.def.task]=true;progression.state.milestone++;progression.refreshLocks();openPackDoor(levelPuzzle.def.door);toast(runConfig.operation==='bootcamp'?'PLATE DOWN · TRAINING GATE OPEN':'COUNTERWEIGHT SET · SERVING HATCH OPEN');audio.puzzle(true);queueCheckpoint('Plate puzzle solved');refreshGuidance(true);}
  updateLevelPuzzleArt?.();
 }
 if(!bootCamp)return;
 for(const kind of bootCamp.collect(player)){if(kind==='ammo'){weapons.rifle.reserve=Math.min(300,weapons.rifle.reserve+weapons.rifle.capacity*2);if(selected==='rifle')weapons.rifle.ammo=player.ammo;toast('AMMO PICKED UP');}else{player.hp=player.maxHp;toast('MEDKIT USED · HEALTH FULL');}audio.pickup();hud();}
 const s=bootCamp.logic.state.supplies;if(s.ammo&&s.health&&!tasks.bootSupplies){tasks.bootSupplies=true;progression.refreshLocks();openPackDoor('drill');toast('SUPPLIES TAKEN · DRILL HALL OPEN');refreshGuidance(true);}
 const ability=fieldAbility.status(typeof abilitySkill==='function'?abilitySkill():'none');
 bootCamp.update({player,now:time,kills:operationStats.kills,reloading:reload>0,abilityCooling:(ability?.remaining??0)>0,puzzleSolved:levelPuzzle.solved,crate:levelPuzzle.crates[0],drill:progression.state.zones.find(z=>z.id==='bootcamp-drill')?.status});refreshGuidance();
}
/** A solved plate or finished drill swings its own door open (it stays a normal door afterwards). */
function openPackDoor(key){const level=packLevel(runConfig.operation);if(!level||!key)return;let i=38;for(const l of PACK_LEVELS){for(const d of l.doors){if(l===level&&d.key===key){const door=doors[i];if(door&&!door.progressLocked){door.open=true;audio.door(true);updateFog();}return;}i++;}}}
/** Finish or skip Boot Camp: never rewards; new players go straight on to Breach. */
function finishBootCamp(skipped=false){
 markBootCampDone(browserStorage());bootCamp?.dispose();active=false;paused=true;ended=true;audio.setPaused(true);keys.clear();shooting=false;
 toast(skipped?'TRAINING SKIPPED':'TRAINING COMPLETE');
 const veteran=campaignProgress.completed().length>0;
 navigateFresh(veteran?location.pathname:deploymentUrl({mission:'campaign',difficulty:runConfig.difficulty,operation:'breach'}));
}
/** Boot Camp redirects keep the same ?query, so a hash-only change must still reload the page. */
function navigateFresh(url){const before=location.pathname+location.search;location.href=url;const next=new URL(url,location.href);if(next.pathname+next.search===before)setTimeout(()=>location.reload(),30);}
function replayBootCamp(){if(active&&!ended&&runConfig.operation!=='bootcamp'){queueCheckpoint('Left for training');commitCheckpoint();persistCampaignProfile();}navigateFresh(deploymentUrl({mission:'campaign',difficulty:runConfig.difficulty,operation:'bootcamp'}));}
function nearbyDoor(){return doors.filter(d=>!d.cavern&&Math.hypot(d.x-player.x,d.z-player.z)<2.7).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z))[0];}
function beginInteraction(){if(!(runConfig.operation&&campaignOperationComplete(runConfig.operation,{player,progression}))&&beginCrateGrab(typeof cratePuzzle==='function'?cratePuzzle():puzzle,player,(x,z,r)=>solid(x,z,r,true)))return;interact();}
function interact(point=player){if(typeof weapons!=='undefined'&&typeof selected!=='undefined')weapons[selected].ammo=player.ammo;
 // The exit shares a tile with a cable junction in Extraction. Honor the exit prompt first.
 if(point===player&&runConfig.operation==='bootcamp'&&campaignOperationComplete('bootcamp',{player,progression})){finishBootCamp();return;}if(point===player&&runConfig.operation&&campaignOperationComplete(runConfig.operation,{player,progression})){queueCheckpoint('Sector departed');commitCheckpoint();end(true);return;}
 if(point===player&&typeof puzzleSettings!=='undefined'&&puzzleSettings){const panel=progression.settingsPanel(player);if(panel){if(panel.running)toast('RUNNING');else puzzleSettings.open();return;}}if(point===player&&liftTransfer?.nearby(player,runConfig.operation)&&liftUnsafe()){toast('LIFT HELD · CLEAR THE ROACHES RIGHT AROUND YOU');return;}if(point===player&&liftTransfer?.nearby(player,runConfig.operation)&&!liftUnsafe()&&liftTransfer.start(player,runConfig.operation)){releaseCrateGrab(puzzle);touchControls?.reset();keys.clear();shooting=false;burstFire.cancel();grenadeActions?.cancel();audio.door(true);$('#hud-status').textContent='Service lift in transit';return;}const routeSupplyTask={research:'researchSample',containment:'containmentIsolate',nest:'nestDecode'}[runConfig.operation],routeSupplyBefore=routeSupplyTask==='nestDecode'?!!progression.state.operationTasks?.nestRelay?.decoded:routeSupplyTask?!!progression.state.operationTasks?.[routeSupplyTask]:false;const hospitalSampleBefore=!!progression.state.operationTasks?.hospitalSample,hospitalAuthBefore=!!progression.state.operationTasks?.hospitalAuth,freightDrainBefore=!!progression.state.operationTasks?.freightDrain,freightDispatchBefore=!!progression.state.operationTasks?.freightRoute?.running,signalLoadBefore=!!progression.state.operationTasks?.signalLoad,signalShutdownBefore=!!progression.state.operationTasks?.signalShutdown,signalSentBefore=!!progression.state.operationTasks?.signalSent;if(point===player&&collectSalvage())return;const artifactsBefore=progression.state.artifacts?.length??0,taskBefore=progression.state.milestone??0,cipherBefore=progression.state.archive.solved,powerBefore=progression.state.power.solved,valvesBefore=progression.state.valves.solved,logsBefore=progression.state.logs.length;if(progression.interact(point,point===player)){if(routeSupplyTask&&!routeSupplyBefore&&(routeSupplyTask==='nestDecode'?progression.state.operationTasks?.nestRelay?.decoded:progression.state.operationTasks?.[routeSupplyTask])){grantHospitalAmmo(weapons,64,{scale:typeof rules!=='undefined'?rules?.pickupScale??1:1});audio.pickup('ammo');hud();}if((runConfig.operation==='hospital'&&((!hospitalSampleBefore&&progression.state.operationTasks.hospitalSample)||(!hospitalAuthBefore&&progression.state.operationTasks.hospitalAuth)))||(runConfig.operation==='freight'&&((!freightDrainBefore&&progression.state.operationTasks.freightDrain)||(!freightDispatchBefore&&progression.state.operationTasks.freightRoute?.running)))||(runConfig.operation==='signal'&&((!signalLoadBefore&&progression.state.operationTasks.signalLoad)||(!signalShutdownBefore&&progression.state.operationTasks.signalShutdown)||(!signalSentBefore&&progression.state.operationTasks.signalSent)))){const supplyOptions={scale:typeof rules!=='undefined'?rules?.pickupScale??1:1};if(runConfig.operation==='signal')grantSignalAmmo(weapons,supplyOptions);else grantHospitalAmmo(weapons,64,supplyOptions);audio.pickup('ammo');hud();}if((progression.state.artifacts?.length??0)>artifactsBefore){for(const id of progression.state.artifacts)campaignProgress.recordArtifact(id);}if((progression.state.milestone??0)>taskBefore)queueCheckpoint('Operation milestone');if(!powerBefore&&progression.state.power.solved)queueCheckpoint('Reactor power restored');if(!valvesBefore&&progression.state.valves.solved)queueCheckpoint('Containment vented');if(progression.state.logs.length>logsBefore){for(const id of progression.state.logs)campaignProgress.recordLog(id);for(const id of progression.state.artifacts??[])campaignProgress.recordArtifact(id);queueCheckpoint('Research log recovered');}if(!cipherBefore&&progression.state.archive.solved){queueCheckpoint('Archive cipher solved');audio.puzzle(true);}return;}const d=nearbyDoor();if(!d)return;if(d.progressLocked){if(!progression.overridableLock?.(d))toast('LOCKED');return;}if(d.needsPower&&!d.unlocked){toast('NO POWER');return;}const across=d.axis==='x'?Math.abs(player.z-d.z):Math.abs(player.x-d.x),along=d.axis==='x'?Math.abs(player.x-d.x):Math.abs(player.z-d.z);if(d.open&&((across<.6&&along<1.9)||enemies.some(e=>e.hp>0&&Math.abs(e.x-d.x)<(d.axis==='x'?1.9:.6)&&Math.abs(e.z-d.z)<(d.axis==='x'?.6:1.9)))){toast('CLEAR THE DOORWAY FIRST');return;}if(d.slide>.05&&d.slide<.95)return;d.open=!d.open;if(d.open)tutorial?.event('door');d.status.material.color.set(d.open||d.unlocked?0x9ae8a9:0xd7a75f);audio.door(d.open);updateFog();}
function actor(color){return soldier(color,scene,box);}
const primary=primaryWeapon(campaignProfile.state.primary);const weapons={rifle:{...primary,name:primary.name.toUpperCase(),capacity:primary.id==='carbine'?rules.magazine:primary.capacity,ammo:primary.id==='carbine'?rules.magazine:primary.capacity,reserve:startingPrimaryReserve(primary.id)},pistol:{name:'P9 SIDEARM',capacity:12,ammo:12,reserve:rules.pistolReserve,interval:.29,reload:1.1,baseDamage:2,range:22,stagger:.25,pellets:1,spread:0}};let selected='rifle';
for(const gun of Object.values(weapons)){gun.baseCapacity=gun.capacity;gun.baseReload=gun.reload;}
applySidearmKit();
/** Second gun (rank 9): the sidearm slot carries a VX9 SMG; otherwise the P9 pistol. */
function applySidearmKit(){if(weapons.pistol.kit==='field')return;const smg=typeof rankKit==='function'&&rankKit().secondGun,pistol=weapons.pistol,before=pistol.kit;pistol.kit=smg?'smg':'pistol';if(smg){const base=primaryWeapon('smg');Object.assign(pistol,{name:'VX9 SIDEARM',baseCapacity:base.capacity,baseReload:base.reload,baseDamage:base.baseDamage??base.damage??1,pellets:base.pellets??1,burstCount:base.burstCount??1,burstInterval:base.burstInterval??.075,pierce:base.pierce??1,pierceMultiplier:base.pierceMultiplier??.6});}else Object.assign(pistol,{name:'P9 SIDEARM',baseCapacity:12,baseReload:1.1,baseDamage:2,pellets:1,burstCount:1,burstInterval:.075,pierce:1,pierceMultiplier:.6});let atBase=true;try{atBase=!active||ended;}catch{}if(before!==pistol.kit&&atBase){pistol.reserve=smg?primaryReserve('smg',runConfig.difficulty):rules.pistolReserve;pistol.ammo=pistol.baseCapacity;}}
function applyUpgrades(){for(const [type,gun] of Object.entries(weapons)){if(gun.kit==='field')continue;const id=type==='rifle'?(gun.id??campaignProfile.state.primary):'pistol',base=type==='rifle'?primaryWeapon(id):gun.kit==='smg'?primaryWeapon('smg'):{interval:.29,range:22,spread:0,stagger:.25};const stats=economy.stats(id,{capacity:gun.baseCapacity,reload:gun.baseReload,interval:base.interval,damage:gun.baseDamage});stats.damage*=(typeof operatorBonuses==='function'?operatorBonuses():{maxHp:100,damageMultiplier:1,moveMultiplier:1}).damageMultiplier;{const mags=typeof rankKit==='function'?rankKit().magMultiplier:1;if(mags>1)stats.capacity=Math.round(stats.capacity*mags);}const profile={...gun,...stats,interval:base.interval,range:base.range,spread:base.spread,stagger:base.stagger};Object.assign(gun,type==='rifle'?applyWeaponAttachment(profile,economy.state.attachments?.[id]):profile);}}
applyUpgrades();
function equip(type){if(type===selected||!['rifle','pistol'].includes(type))return;burstFire.cancel();reload=0;weapons[selected].ammo=player.ammo;selected=type;player.ammo=weapons[type].ammo;const old=playerMesh.getObjectByName('weapon');old.parent.remove(old);const gun=weapon(equippedModelType(type));if(typeof applyUpgradeLook==='function')applyUpgradeLook(gun,typeof gunUpgradeLevels==='function'?gunUpgradeLevels(type):0);gun.position.copy(playerMesh.userData.gunMount);playerMesh.add(gun);if(typeof mountMuzzleFlash==='function')mountMuzzleFlash(playerMesh,gun);hud();}
const player={x:7,z:29,hp:(typeof operatorBonuses==='function'?operatorBonuses():{maxHp:100,damageMultiplier:1,moveMultiplier:1}).maxHp,maxHp:(typeof operatorBonuses==='function'?operatorBonuses():{maxHp:100,damageMultiplier:1,moveMultiplier:1}).maxHp,ammo:weapons.rifle.capacity,hurtGrace:0,intel:false,angle:0};const playerMesh=actor(0xa4e4b4);typeof features!=='undefined'&&features.dressPlayer(playerMesh);const ring=new THREE.Mesh(new THREE.RingGeometry(.42,.47,32),new THREE.MeshBasicMaterial({color:0xffc400,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.y=.05;scene.add(ring);
function equippedModelType(type=selected){return type==='rifle'?(weapons.rifle.id??'carbine'):weapons.pistol.kit==='field'?(weapons.pistol.model??'marksman'):weapons.pistol.kit==='smg'?'smg':'pistol';}
function gunUpgradeLevels(type=selected){try{if(type!=='rifle')return 0;const id=weapons.rifle.id??'carbine',levels=economy.state.upgrades[id==='carbine'?'rifle':id]??{};return (levels.damage||0)+(levels.magazine||0)+(levels.reload||0);}catch{return 0;}}
function refreshPlayerWeapon(){const old=playerMesh.getObjectByName('weapon');if(old)old.parent.remove(old);const gun=weapon(equippedModelType());if(typeof applyUpgradeLook==='function')applyUpgradeLook(gun,typeof gunUpgradeLevels==='function'?gunUpgradeLevels():0);gun.position.copy(playerMesh.userData.gunMount);playerMesh.add(gun);if(typeof mountMuzzleFlash==='function')mountMuzzleFlash(playerMesh,gun);}
/** Scarce ammo scales the per-weapon primary reserve like the pistol reserve. */
function startingPrimaryReserve(id){const reserve=primaryReserve(id,runConfig.difficulty);return typeof reserveScale==='function'?Math.round(reserve*reserveScale(rules,difficultyRules[runConfig.difficulty])):reserve;}
function applyPrimaryLoadout(){if(typeof applySidearmKit==='function')applySidearmKit();const config=primaryWeapon(campaignProfile.state.primary);Object.assign(weapons.rifle,{burstCount:1,burstInterval:.075,pierce:1,pierceMultiplier:.6},config,{name:config.name.toUpperCase(),baseCapacity:config.id==='carbine'?rules.magazine:config.capacity,baseReload:config.reload});applyUpgrades();if(!active||ended)weapons.rifle.reserve=typeof startingPrimaryReserve==='function'?startingPrimaryReserve(config.id):primaryReserve(config.id,runConfig.difficulty);weapons.rifle.ammo=weapons.rifle.capacity;if(selected==='rifle')player.ammo=weapons.rifle.ammo;refreshPlayerWeapon();}
refreshPlayerWeapon();
let progression;let nextEnemyId=1;const enemies=[];
function spawnEnemy(x,z,variant='normal',{encounter,rewardIdentity,elite=false}={}){
 const baseStats=ROACH_VARIANTS[variant]||ROACH_VARIANTS.normal;const stats=encounterStats(baseStats,rules,encounter,variant,{daily:typeof DAILY_DAY!=='undefined'&&!!DAILY_DAY});
 // Threat ladder (after the campaign): +30% health, +8% speed and +10% bite per level.
 {const t=typeof runConfig!=='undefined'?runConfig.threat|0:0;if(t>0){stats.hp=Math.ceil(stats.hp*(1+.3*t));stats.speed=(stats.speed??2.7)*(1+.08*t);stats.biteDamage=Math.round((stats.biteDamage??12)*(1+.1*t));}}
 const room=roomDefs.find(r=>x>=r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.h);
 const safe=(cx,cz)=>!solid(cx,cz,stats.radius)&&Math.hypot(cx-player.x,cz-player.z)>3&&!enemies.some(e=>e.hp>0&&Math.hypot(cx-e.x,cz-e.z)<stats.radius+(e.radius??.32)+.2)&&(!room||(cx>=room.x+.5&&cx<room.x+room.w-1&&cz>=room.z+.5&&cz<room.z+room.h-1));
 let spawnFound=safe(x,z);if(!spawnFound){let found=false;for(let radius=.75;radius<8&&!found;radius+=.75)for(let i=0;i<16;i++){const a=i*Math.PI/8,cx=x+Math.cos(a)*radius,cz=z+Math.sin(a)*radius;if(safe(cx,cz)){x=cx;z=cz;found=true;spawnFound=true;break;}}}
 if(!spawnFound)return null;
 const enemy={encounter,rewardIdentity:rewardIdentity??`kill.static.${nextEnemyId-1}`,bossMechanic:encounter==='nest'&&variant==='boss'?'pulse':undefined,id:'e'+nextEnemyId++,alerted:true,x,z,...stats,variant,mesh:createRoach(scene,variant),cooldown:1,spawnDelay:.7,attackWindup:0,staggerTime:0};enemy.mesh.position.set(x,0,z);enemy.mesh.visible=visible(x,z);attachEnemyHealthBar(scene,enemy);enemy.mesh.visible=false;enemy.spawnCue=new THREE.Mesh(new THREE.RingGeometry(.38,.52,24),new THREE.MeshBasicMaterial({color:variant==='boss'?0xff3b26:0xffc400,transparent:true,opacity:.7,depthWrite:false,side:THREE.DoubleSide}));enemy.spawnCue.rotation.x=-Math.PI/2;enemy.spawnCue.position.set(x,.045,z);enemy.spawnCue.visible=visible(x,z);scene.add(enemy.spawnCue);if(elite)makeElite(enemy);else if(typeof maybeEliteTwist==='function')maybeEliteTwist(enemy,variant);if(variant==='boss'&&typeof ACTION_ROOMS!=='undefined'&&ACTION_ROOMS&&!runConfig.daily&&runConfig.operation!=='bootcamp'){prepareBoss(enemy,{operation:runConfig.operation});enemy.spawnCue.scale.setScalar(2.4);bossIntro(enemy);}enemies.push(enemy);return enemy;
}
let bossBar=null,activeBoss=null;
function bossCache(boss){const cap=roundsWorth(weapons.rifle,CHEST_AMMO_UNITS);for(const [dx,dz] of [[1.8,0],[-1.8,0]]){const x=boss.x+dx,z=boss.z+dz;if(!solid(x,z,.3))dropSupplyCache(loot,x,z,{rifle:cap,pistol:12});}}
function bossIntro(boss){activeBoss=boss;bossCache(boss);bossBar??=createBossBar(document);bossBar.show(boss);audio.bossSting?.(true);toast(`◆ ${boss.bossName} INCOMING`);if(typeof gameFeel!=='undefined'&&!menu?.settings.reducedEffects)gameFeel.hurt?.(0);}
/** Per-tick boss extras: fan, radial volley, adds at half health, and the bar. */
function updateBossFight(dt){
 if(!activeBoss)return;const boss=activeBoss;
 if(boss.hp<=0){bossBar?.hide();activeBoss=null;audio.bossSting?.(false);toast(`${boss.bossName} DOWN`);slowMo=.7;return;}
 bossBar?.update(boss);
 stepBoss(boss,player,dt,{lineOfSight:los,
  fan:(b,dir)=>{for(const d of fanDirections(b.x,b.z,b.x+dir.x,b.z+dir.z,BOSS_RULES.fanCount,BOSS_RULES.fanSpread))enemyShots.fire(b.x+d.x*.9,b.z+d.z*.9,d,{damage:11,radius:.34});audio.spit?.(b.x,b.z,player.x,player.z);},
  volley:(b,offset)=>{for(const d of radialDirections(BOSS_VOLLEY.count,offset))enemyShots.fire(b.x+d.x*.9,b.z+d.z*.9,d,{speed:BOSS_VOLLEY.speed,radius:BOSS_VOLLEY.radius,life:BOSS_VOLLEY.life,damage:BOSS_VOLLEY.damage,kind:'boss'});audio.spit?.(b.x,b.z,player.x,player.z);},
  summon:(b,count)=>{const op=runConfig.operation||'op';for(let i=0;i<count;i++){const a=i*Math.PI*2/count,e=spawnEnemy(b.x+Math.cos(a)*2.4,b.z+Math.sin(a)*2.4,i%2?'runner':'normal',{rewardIdentity:`kill.boss-${op}.${i}`});if(e){e.alerted=true;e.spawnDelay=.5+i*.1;}}},
  enraged:b=>{bossCache(b);toast(`${b.bossName} ENRAGED`);audio.bossSting?.(true);},
  telegraph:(b,progress)=>{const base=b.bossBaseScale??=b.mesh.scale.x;b.mesh.scale.setScalar(progress>0?base*(1+.12*Math.abs(Math.sin(progress*Math.PI*4))):base);}
 });
}
/** Hunt target: a tougher gold-ringed runner that flees instead of biting. */
function makeElite(enemy){enemy.elite=true;enemy.maxHp=enemy.hp=Math.max(enemy.hp,Math.ceil(enemy.hp*OBJECTIVE_RULES.hunt.eliteHpScale));if(enemy.mesh?.scale)enemy.mesh.scale.multiplyScalar(1.3);if(enemy.healthBar)enemy.healthBar.width*=1.2;}
[[8,6,'normal'],[25,6,'runner'],[20,13,'normal'],[25,24,'brute'],[36,7,'runner'],[42,13,'normal'],[42,29,'normal']].forEach(([x,z,type])=>{const e=spawnEnemy(x,z,type);if(e){e.alerted=false;e.spawnDelay=0;removeSpawnCue(e);}});

progression=createProgression({actionRooms:typeof ACTION_ROOMS!=='undefined'&&ACTION_ROOMS,hiveSpread:typeof hiveSpreadEnabled==='function'&&typeof ACTION_ROOMS!=='undefined'&&ACTION_ROOMS,onHive:event=>{if(typeof hiveSpreadEvent==='function')hiveSpreadEvent(event);},doors,enemies,spawnEnemy,getDifficulty:()=>runConfig.difficulty,remix:runConfig.remix,seed:Math.floor(Math.random()*0xfffffffe)+1,isOpen:(x,z)=>!solid(x,z,.45),onHazard:damage=>{if(ended||!applyPlayerDamage(damage))return;lastHurtBy='gas';hud();if(player.hp<=0)end(false);},onGoal:text=>{toast(text);if(/HOLD THE ZONE|REACH THE EXIT|PROTECT THE CONSOLE|HUNT THE ELITE|FINAL WAVE|LAST SURGE|HOLD IT/.test(text))audio.wave();},onEnemyEscaped:enemy=>{if(enemy.mesh)enemy.mesh.visible=false;if(enemy.healthBar)enemy.healthBar.group.visible=false;},onToast:text=>{const status=puzzleStatusFeedback(text);if(status)toast(status);}});
if(runConfig.daily)progression.state.daily={day:runConfig.daily,twist:dailyChallenge(runConfig.daily).twist};
// Hive Spread: nests, goo and the Heart (campaign operations that opt in; Breach today).
var hiveWorld=typeof createHiveWorld==='function'&&typeof ACTION_ROOMS!=='undefined'&&ACTION_ROOMS?createHiveWorld({scene,progression,spawnEnemy,enemies,solid:(x,z,r)=>solid(x,z,r),audio,explosions,sparks:(x,z)=>combatEffects.sparks?.(x,z),reducedEffects:()=>!!menu?.settings.reducedEffects,stage:()=>typeof actionStage==='function'?actionStage():1,onBurn:(id,x,z,info)=>{if(typeof hiveNestBurned==='function')hiveNestBurned(id,x,z,info);},onHeartOpen:(x,z)=>{if(typeof hiveHeartOpened==='function')hiveHeartOpened(x,z);},onHeartDown:(x,z)=>{if(typeof hiveHeartDestroyed==='function')hiveHeartDestroyed(x,z);},onBlocked:(x,z)=>{if(typeof hiveMembraneBlocked==='function')hiveMembraneBlocked(x,z);}}):null;
// Pre-ledger completed operations already paid into the existing wallet; never pay them again.
const completedRewardZones={breach:['security','storage'],command:['command','generator'],research:['lab','reactor','transit'],containment:['containment','evacuation'],nest:['nest'],hospital:['hospital-triage','hospital-ward','hospital-isolation'],freight:['freight-pumps','freight-yard','freight-cold'],signal:['signal-yard','signal-relay','signal-uplink']};
if(typeof PACK_LEVELS!=='undefined')for(const level of PACK_LEVELS)completedRewardZones[level.id]=level.zones.map(z=>z.id);
const paidZones=new Set(campaignProgress.completed().flatMap(id=>completedRewardZones[id]??[]));
campaignProfile.migrateEnemyRewards(progression.state.zones.filter(zone=>paidZones.has(zone.id)).flatMap(zone=>Array.from({length:Math.ceil(Math.max(zone.total,120)*1.5)},(_,i)=>`kill.${zone.id}.${i}`)));
const updateProgressionArt=createProgressionArt(scene,box,progression.state);
const missionPoints={intel:{x:93,z:7},exit:{x:92,z:60}};
const intelMesh=box(93,.35,7,.7,.65,.7,0x51dfe5);const intelGlow=new THREE.Mesh(new THREE.RingGeometry(.65,.73,32),new THREE.MeshBasicMaterial({color:0x51dfe5,side:THREE.DoubleSide}));intelGlow.rotation.x=-Math.PI/2;intelGlow.position.set(93,.04,7);scene.add(intelGlow);
const sectorExitMarker=new THREE.Mesh(new THREE.RingGeometry(.65,.82,32),new THREE.MeshBasicMaterial({color:0x7bd88f,transparent:true,opacity:.85,side:THREE.DoubleSide}));sectorExitMarker.rotation.x=-Math.PI/2;sectorExitMarker.position.y=.06;sectorExitMarker.visible=false;scene.add(sectorExitMarker);
const exit=box(92,.025,60,2,.04,2,0x294b3d);const exitRing=new THREE.Mesh(new THREE.RingGeometry(.8,.88,32),new THREE.MeshBasicMaterial({color:0x7bd88f,side:THREE.DoubleSide}));exitRing.rotation.x=-Math.PI/2;exitRing.position.set(92,.06,60);scene.add(exitRing);
let sectorDeparture=null;
let active=false,paused=false,ended=false,shooting=false,reload=0,fire=0,meleeCooldown=0,time=0,fogTick=0;const shotRecovery=createShotRecovery(),fieldAbility=createFieldAbility(),overdriveAbility=createFieldAbility(),dodgeRoll=createDodgeRoll(),moveMemory=createMoveMemory(.3),enemyShots=createEnemyProjectiles({THREE,scene});
// Fun pass: per-run perks (never in Daily Breach), kill combo and the room-goal marker.
const runPerks=createRunPerks(),combo=createCombo();let perkPicker=null,objectiveMarker=null,gunSwap=null;
function perkMods(){return typeof runPerks==='undefined'||(typeof runConfig!=='undefined'&&runConfig.daily)?perkEffects([]):(typeof features!=='undefined'?features.effects(runPerks.effects,runConfig)??runPerks.effects:runPerks.effects);}
const keys=new Set(),mouse=new THREE.Vector2(),aim=new THREE.Vector3(7,0,24),ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),tracers=[];
// Hot path (fog, sight lines, movement): reused context objects and plain loops, so a
// call allocates nothing. Same rules as before.
function solid(x,z,r=0,ignoreCrates=false,ignoreBarrels=false){
 const operation=typeof runConfig==='undefined'?null:runConfig.operation;
 const solidNestContext=solid.nest??={operation:null,tasks:{},elapsed:0,player:null},solidShortcutContext=solid.shortcut??={operation:null,claimed:id=>typeof economy!=='undefined'&&!!economy.state.claimedRewards?.[id]};
 if(typeof nestConduitBlocked==='function'){solidNestContext.operation=operation;solidNestContext.tasks=typeof progression==='undefined'?{}:progression.state.operationTasks;solidNestContext.elapsed=typeof progression==='undefined'?0:progression.state.elapsed;solidNestContext.player=typeof player==='undefined'?null:player;if(nestConduitBlocked(x,z,r,solidNestContext))return true;}
 if(typeof explorationShortcutBlocked==='function'){solidShortcutContext.operation=operation;if(explorationShortcutBlocked(x,z,r,solidShortcutContext))return true;}
 if(x<1||z<1||x>=W-1||z>=H-1)return true;
 const x0=Math.round(x-r),x1=Math.round(x+r),z0=Math.round(z-r),z1=Math.round(z+r);
 if(map[z0]?.[x0]!==0||map[z0]?.[x1]!==0||map[z1]?.[x0]!==0||map[z1]?.[x1]!==0)return true;
 for(let i=0;i<doors.length;i++){const d=doors[i];if((!d.open||d.slide<.92)&&Math.abs(x-d.x)<(d.axis==='x'?1.5:.16)+r&&Math.abs(z-d.z)<(d.axis==='x'?.16:1.5)+r)return true;}
 if(!ignoreCrates&&!(typeof hiveCratesOff!=='undefined'&&hiveCratesOff)){const a=puzzle.crates;for(let i=0;i<a.length;i++)if(overlapsCrate(x,z,r,a[i]))return true;const b=typeof levelPuzzle!=='undefined'?levelPuzzle?.crates:null;if(b)for(let i=0;i<b.length;i++)if(overlapsCrate(x,z,r,b[i]))return true;}
 for(let i=0;i<cover.length;i++){const c=cover[i];if(Math.abs(x-c.x)<c.w/2+r&&Math.abs(z-c.z)<c.h/2+r)return true;}
 if(!ignoreBarrels&&barrelSystem){const bs=barrelSystem.state;for(let i=0;i<bs.length;i++){const b=bs[i];if(b.hp>0&&Math.hypot(x-b.x,z-b.z)<b.radius+r)return true;}}
 return false;
}
function los(ax,az,bx,bz,ignoreBarrels=false){const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d*7);for(let i=1;i<n;i++)if(solid(ax+(bx-ax)*i/n,az+(bz-az)*i/n,0,false,ignoreBarrels))return false;return true;}
/** Fog-of-war sight radius; Thick fog shrinks it for the Daily Breach. */
function visionRange(){if(visionRange.value===undefined)visionRange.value=typeof visionRadius==='function'&&typeof runConfig!=='undefined'?visionRadius(runConfig.daily):10;return visionRange.value;}
function visible(x,z){return Math.hypot(player.x-x,player.z-z)<visionRange()&&los(player.x,player.z,x,z);}
function move(a,dx,dz,{escape=false}={}){
 if(a===player){
  const blocked=(x,z,r)=>solid(x,z,r,true)||liftWalkBlocked(x,z,r,runConfig.operation);
  if((dx||dz)&&blocked(a.x,a.z,.32)){
   moveWithCrates(a,dx,dz,typeof cratePuzzle==='function'?cratePuzzle():puzzle,blocked);
   return;
  }
  const pressure=resolveCreaturePressure(a,dx,dz,enemies,blocked,{escape});
  moveWithCrates(a,pressure.x,pressure.z,typeof cratePuzzle==='function'?cratePuzzle():puzzle,blocked);
  return;
 }
 const radius=a.radius??.32;
 if(!solid(a.x+dx,a.z,radius))a.x+=dx;
 if(!solid(a.x,a.z+dz,radius))a.z+=dz;
}
const pursue=createNavigator(W,H,(x,z,r)=>solid(x,z,r));
barrelSystem=createExplosiveBarrels(scene,{blocked:(x,z,r)=>solid(x,z,r)||enemies.some(e=>e.hp>0&&Math.hypot(e.x-x,e.z-z)<r+(e.radius??.32)),lineOfSight:(ax,az,bx,bz)=>los(ax,az,bx,bz,true),onBlast:({x,z,radius,damage})=>{if(ended)return;audio.explosion();if(!menu?.settings.reducedEffects)explosions.burst(x,z);for(const enemy of enemies){if(enemy.hp<=0||(enemy.spawnDelay??0)>0)continue;const distance=Math.hypot(enemy.x-x,enemy.z-z);if(distance>radius||!los(x,z,enemy.x,enemy.z,true))continue;enemy.hp=Math.max(0,enemy.hp-Math.max(2,Math.round(damage*(1-distance/radius))));enemy.alerted=true;if(!enemy.hp)rewardEnemyKill(enemy);updateEnemyHealthBar(enemy);}const distance=Math.hypot(player.x-x,player.z-z);if(active&&distance<radius&&los(x,z,player.x,player.z,true)&&applyPlayerDamage(Math.max(1,Math.round(30*(1-distance/radius)))*(skillEffects().selfExplosionMultiplier??1))){hud();if(!player.hp)end(false);} }});barrelSystem.update(visible);
function toast(s){if(hudFeedback.notify(s))return;if(typeof actionQuiet==='function'&&actionQuiet(s))return;if(/(HORDE|SWARM|PURGE|OUTBREAK|BREACH).*(HOSTILES|INCOMING)/.test(s))audio.wave();$('#toast').textContent=s;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('#toast').textContent='',2500);}
const drawMinimap=createMinimap({canvas:$('#minimap'),map,width:W,height:H,explored,player,doors,roomDefs,mission:missionPoints,overlay:()=>typeof hiveWorld!=='undefined'&&hiveWorld?hiveWorld.overlay():null,landmarks:()=>[...progression.state.devices.filter(d=>worldLandmarkVisible(d,{operation:runConfig.operation})&&deviceInPlay(d,progression.state)),...(runConfig.operation==='breach'&&!puzzle.solved&&!(typeof hiveCratesOff!=='undefined'&&hiveCratesOff)?puzzle.plates.map((p,i)=>({x:p.x,z:p.z,kind:'plate',label:i?'B':'A',complete:()=>p.active})):[])]});
let previousVisible=[];
/** Fog only recomputes when the player's position (quarter-tile) or a door/crate changes, or every half second. */
let fogKey='',fogAge=0;
function fogStateKey(){let k=Math.round(player.x*4)+','+Math.round(player.z*4);for(let i=0;i<doors.length;i++)k+=doors[i].open&&doors[i].slide>=.92?'1':'0';for(const c of puzzle.crates)k+=','+Math.round(c.x*2)+'.'+Math.round(c.z*2);return k;}
function maybeUpdateFog(dt){fogAge+=dt;const key=fogStateKey();if(key===fogKey&&fogAge<.5)return false;fogKey=key;fogAge=0;updateFog();return true;}
function updateFog(){
 for(const id of previousVisible){visibleTiles[id]=0;const x=id%W,z=Math.floor(id/W);fogPixels[((H-1-z)*W+x)*4+3]=209;}
 previousVisible=[];
 const sight=typeof visionRange==='function'?visionRange():10,reach=Math.ceil(sight)+1;
 for(let z=Math.max(0,Math.floor(player.z)-reach);z<=Math.min(H-1,Math.ceil(player.z)+reach);z++)for(let x=Math.max(0,Math.floor(player.x)-reach);x<=Math.min(W-1,Math.ceil(player.x)+reach);x++){
  const id=z*W+x,d=Math.hypot(x-player.x,z-player.z);if(d>=sight)continue;
  const t=solid(x,z)&&d>.8?(d-.8)/d:1;
  if(los(player.x,player.z,player.x+(x-player.x)*t,player.z+(z-player.z)*t)){visibleTiles[id]=1;explored.add(id);previousVisible.push(id);fogPixels[((H-1-z)*W+x)*4+3]=0;}
 }
 for(const e of enemies){e.mesh.visible=e.hp>0&&(e.spawnDelay??0)<=0&&visible(e.x,e.z);updateEnemyHealthBar(e);}
 intelMesh.visible=!player.intel&&visible(93,7);intelGlow.visible=intelMesh.visible;exitRing.visible=visible(92,60);fogTexture.needsUpdate=true;drawMinimap(visibleTiles);
}

function bindings(){return menu?.settings.bindings??DEFAULT_BINDINGS;}
// Guests (cloud or offline) and Google users may play; a pending link-conflict choice blocks play.
function accountAccessReady(){return !linkConflict&&operatorAccessReady({...cloudAccount.getState(),offlineGuest:isOfflineGuest(browserStorage())});}
function requireAccount(){if(accountAccessReady())return true;if(active&&!paused)pauseRun();menu?.show('welcome');return false;}
function isRunning(){return accountAccessReady()&&!(typeof puzzleSettings!=='undefined'&&puzzleSettings?.isOpen())&&!(typeof guidanceBusy!=='undefined'&&guidanceBusy)&&!liftTransfer?.active&&active&&!paused&&!ended&&!mapOpen&&!helpOpen&&!doorHint?.isActive()&&!menu?.isOpen()&&!(typeof perkPicker!=='undefined'&&perkPicker?.isOpen())&&!(typeof gunSwap!=='undefined'&&gunSwap?.isOpen());}
function isSafeToShop(){return !active||ended;}
function prepareOperation(){puzzleSettings?.close();burstFire.cancel();if(active&&!ended){if(runConfig.daily&&typeof createDailyAttempts==='function')createDailyAttempts(browserStorage()).abandon(runConfig.daily);queueCheckpoint('Returned to base');commitCheckpoint();}persistCampaignProfile();active=false;paused=true;shooting=false;keys.clear();audio.setPaused(true);tutorial?.hide();helpOpen=false;$('#controls-help').hidden=true;document.body.classList.remove('playing');return true;}
function updateXPBar(totalXP){
 const label=$('#player-level'), bar=$('#player-xp');
 if(!label||!bar)return;
 const {rank,xp,next,max}=typeof rankFromXP==='function'?rankFromXP(totalXP):(({level,xp,next})=>({rank:level,xp,next,max:false}))(playerLevel(totalXP));
 label.textContent=String(rank);
 const count=$('#player-xp-count');
 // Past rank 10 XP keeps counting: every further level is a "+N" prestige level that pays coins once.
 const lvl=playerLevel(totalXP),prestige=max?Math.max(0,lvl.level-(typeof MAX_RANK==='number'?MAX_RANK:10)):0;
 if(count)count.textContent=max?`+${prestige} · ${lvl.xp} / ${lvl.next} XP`:xp+' / '+next+' XP';
 bar.max=max?lvl.next:next;
 bar.value=max?lvl.xp:xp;
 if(prestige>0&&typeof campaignProfile!=='undefined'&&!(typeof DAILY_DAY!=='undefined'&&DAILY_DAY)){updateXPBar.paid??=0;for(let n=updateXPBar.paid+1;n<=Math.min(prestige,200);n++)void campaignProfile.claimCashReward('prestige.'+n).then(r=>{if(r?.ok&&r.amount>0){hud?.();toast(`RANK 10 +${n} · +${r.amount} COINS`);}}).catch(()=>{});updateXPBar.paid=Math.max(updateXPBar.paid,prestige);}
 bar.setAttribute('aria-valuetext',max?'Max rank '+rank:xp+' of '+next+' XP to rank '+(rank+1));
}
function hud(){const xp=currentPlayerXP();const signature=JSON.stringify([xp,selected,player.hp,player.maxHp,player.ammo,reload>0,weapons[selected].capacity,weapons[selected].reserve,weapons[selected].name,economy.state.credits,economy.state.shield,typeof rankPlate==='undefined'?0:rankPlate,economy.state.items,economy.state.grenadeType,seenRooms.size,bindings().medkit,bindings().grenade]);if(hud.signature===signature)return;hud.signature=signature;updateXPBar(xp);showWeaponPreview(equippedModelType(),typeof gunUpgradeLevels==='function'?gunUpgradeLevels():0);$('#cash-amount').textContent=economy.state.credits.toLocaleString();$('#medkit-count').textContent=economy.state.items.medkit;const fireSelected=economy.state.grenadeType==='fire',grenadeCount=economy.state.items[fireSelected?'fireGrenade':'grenade'];$('#grenade-count').textContent=grenadeCount;$('#switch-grenade').setAttribute('aria-label',fireSelected?'Switch to frag grenades':'Switch to incendiary grenades');$('#grenade-name').textContent=fireSelected?'Fire':'Frag';$('#grenade-icon').src=itemIconPath(fireSelected?'fireGrenade':'grenade');$('#switch-grenade').hidden=!economy.state.items.fireGrenade&&!fireSelected;$('#medkit-key').textContent=formatKey(bindings().medkit);$('#grenade-key').textContent=formatKey(bindings().grenade);$('#use-medkit').setAttribute('aria-label',`Use medkit, ${economy.state.items.medkit} available, key ${formatKey(bindings().medkit)}`);$('#use-grenade').setAttribute('aria-label',`Hold to set range, release to throw ${fireSelected?'fire':'frag'} grenade, ${grenadeCount} available, key ${formatKey(bindings().grenade)}`);$('#use-medkit').classList.toggle('empty',economy.state.items.medkit===0);if(typeof touchControls!=='undefined')touchControls?.setItems?.({medkit:economy.state.items.medkit,grenade:economy.state.items[economy.state.grenadeType==='fire'?'fireGrenade':'grenade']??0});$('#use-grenade').classList.toggle('empty',grenadeCount===0);const plate=typeof rankPlate==='undefined'?0:rankPlate;$('#armor').textContent=String(Math.ceil(economy.state.shield+plate));$('#armorbar').style.width=Math.min(100,(economy.state.shield+plate)/(60+(typeof rankKit==='function'?rankKit().armorPlate:0))*100)+'%';$('.armor-track').setAttribute('aria-valuenow',String(economy.state.shield));$('#health').textContent=Math.ceil(player.hp);$('#healthbar').style.width=(player.hp/player.maxHp*100)+'%';$('#ammo').textContent=`${player.ammo} / ${weapons[selected].capacity}`;{const fireButton=typeof document==='undefined'?null:document.querySelector?.('.touch-fire');if(fireButton)fireButton.dataset.ammo=String(player.ammo);}$('#reserve').textContent=reload>0?'↻':String(weapons[selected].reserve);$('.player-status').classList.toggle('low-health',player.hp>0&&player.hp<=player.maxHp*.3);$('.ammo-status').classList.toggle('empty-magazine',player.ammo===0&&reload===0);$('.ammo-status').classList.toggle('low-ammo',player.ammo>0&&player.ammo<=Math.max(1,Math.floor(weapons[selected].capacity*.2)));$('.ammo-status').classList.toggle('out-of-ammo',player.ammo===0&&weapons[selected].reserve===0);$('.ammo-status').classList.toggle('reloading',reload>0);$('#weapon').textContent=weapons[selected].name;$('#rooms').textContent=`${seenRooms.size} / ${roomDefs.length}`;}
const LINK_PROMPT_KEY='nulldelve.linkPrompt.v1';
/** One-time debrief prompt for a cloud guest after the first Operation 1 win. */
function showLinkPrompt(win){
 const account=cloudAccount.getState();
 if(!win||runConfig.mission!=='campaign'||runConfig.daily||runConfig.operation!==CAMPAIGN_OPERATIONS[0].id||!account.signedIn||!account.anonymous)return;
 try{const storage=browserStorage();if(!storage||storage.getItem(LINK_PROMPT_KEY))return;storage.setItem(LINK_PROMPT_KEY,'1');}catch{return;}
 const box=document.createElement('section'),copy=document.createElement('p'),row=document.createElement('div'),link=document.createElement('button'),later=document.createElement('button');
 box.className='result-link-prompt';box.setAttribute('role','status');copy.textContent='Link Google so your progress survives a lost phone.';row.className='result-link-actions';
 link.className='result-action';link.textContent='Link';link.onclick=()=>{void accountAction('link-google').catch(error=>{copy.textContent=error?.message||'Google linking is unavailable right now. Try again from your account.';});};
 later.className='result-action';later.textContent='Later';later.onclick=()=>box.remove();
 row.append(link,later);box.append(copy,row);$('#result-actions').before(box);
}
/** The day's ranked attempt starts with the first combat of a daily run. */
function noteDailyCombat(){if(noteDailyCombat.marked||!runConfig.daily||!combatIsActive(player,enemies,progression.state.zones))return;noteDailyCombat.marked=true;createDailyAttempts(browserStorage()).markCombat(runConfig.daily);}
function dailySubmissions(){return dailySubmissions.queue??=createDailySubmissions(browserStorage());}
/** The run's twist, computed once per day key instead of every frame. */
function runDailyTwist(){const day=runConfig.daily??null;if(runDailyTwist.day!==day){runDailyTwist.day=day;runDailyTwist.value=day?dailyTwist(day):null;}return runDailyTwist.value;}
/** A daily checkpoint restored on a fresh page after combat had started spends the ranked attempt; the resumed run is practice and submits nothing. */
function resumeDailyRun(){if(!runConfig.daily)return null;const result=resumeDailyAttempt(createDailyAttempts(browserStorage()),runConfig.daily);if(!result.ranked)toast('DAILY BREACH RESUMED · PRACTICE RUN');return result;}
/** Extraction spends the ranked attempt and submits it; death after combat spends it unranked. */
function finishDailyRun(win,result){
 const day=runConfig.daily,attempts=createDailyAttempts(browserStorage()),line=document.createElement('p');line.className='result-daily';$('#result-actions').before(line);
 if(!win){const used=attempts.status(day)==='combat';attempts.abandon(day);line.textContent=used?'Ranked attempt used. Practice runs stay open today.':'Not ranked.';return;}
 const {ranked}=attempts.finish(day);
 if(!ranked){line.textContent='Practice run · '+formatDuration(result.elapsed)+' · not ranked';return;}
 const entry={day,operation:runConfig.operation,twist:dailyTwist(day),elapsedMs:Math.max(1,Math.round(result.elapsed*1000)),kills:Math.max(0,Math.floor(result.kills))};
 line.textContent='Ranked run · submitting your time…';
 void dailySubmissions().submit(cloudAccount,entry).then(outcome=>{line.textContent=outcome.ok?'Ranked run · time submitted to today\'s board':outcome.queued?'Ranked run · your time will be sent when you reconnect':'Ranked run · the board did not accept this time';}).catch(()=>{});
}
/** Main-menu card data; offline guests and signed-out players see the offline board copy. */
function dailyStatus(){const account=cloudAccount.getState();return {...dailyMenuStatus({storage:browserStorage()}),offline:!account.signedIn,anonymous:!!account.anonymous};}
function flushDailySubmissions(){if(cloudAccount.getState().signedIn)void dailySubmissions().flush(cloudAccount).catch(()=>{});}
async function loadDailyBoard(){const status=dailyStatus();if(status.offline)return {offline:true,anonymous:status.anonymous,board:null};await dailySubmissions().flush(cloudAccount).catch(()=>{});return {offline:false,anonymous:status.anonymous,board:await cloudAccount.fetchDailyLeaderboard(status.challenge.day)};}
/** Play resumes today's interrupted run from its checkpoint as practice (the reload spends the ranked attempt, see resumeDailyRun); otherwise a fresh run starts (a new start after combat spends the ranked attempt). */
function playDaily(){
 if(!requireAccount())return false;const day=dayKey(Date.now());if(active&&!ended)prepareOperation();
 if(createDailyAttempts(browserStorage()).status(day)==='combat'){const saved=createSaveSlots(undefined,{checkpointKey:DAILY_CHECKPOINT_KEY}).loadCheckpoint();if(validateSnapshot(saved)&&saved.config?.daily===day){try{compatibleStorage(sessionStorage).setItem('nulldelve.pendingLoad',JSON.stringify(saved));location.href=location.pathname+'?play=load';return true;}catch{}}}
 location.href=location.pathname+dailyRunUrl(day);return true;
}
/** Second wind (rank 4): once per operation, get back up at half health and shove the swarm away. */
function trySecondWind(){if(typeof secondWindUsed==='undefined'||ended||secondWindUsed||player.hp>0||typeof rankKit!=='function'||!rankKit().secondWind)return false;secondWindUsed=true;player.hp=Math.ceil(player.maxHp*.5);player.hurtGrace=2;shoveEnemies({radius:3.4,push:2.6,stagger:1});toast('SECOND WIND');audio.puzzle?.(true);hud();return true;}
/** Who or what landed the last hit, for the death card. */
let lastHurtBy=null,slowMo=0;
function end(win){if(!win&&typeof trySecondWind==='function'&&trySecondWind())return;
 // Death beat: a second of slow motion and grey before the card, so dying reads as a moment.
 if(!win&&!ended&&active&&!end.beatDone&&typeof renderer!=='undefined'&&typeof setTimeout==='function'){if(end.beating)return;end.beating=true;keys.clear();shooting=false;touchControls?.reset();burstFire.cancel();audio.sting?.(false);renderer.domElement.style.filter=`brightness(${menu?.settings.brightness??1}) grayscale(.85)`;setTimeout(()=>{end.beatDone=true;end(false);},1150);return;}
 if(win&&!ended&&typeof audio!=='undefined')audio.sting?.(true);if(typeof perkPicker!=='undefined')perkPicker?.close();if(win&&runConfig.mission==='campaign'&&!runConfig.daily)sectorDeparture={...runConfig};
 if(ended)return;burstFire.cancel();
 ended=true;active=false;if(typeof carryPerksForward==='function')carryPerksForward(!!win);audio.setPaused(true);tutorial?.hide();shooting=false;keys.clear();touchControls?.reset();menu?.hide();document.body.classList.remove('playing');
 const dailyWasUnlocked=!runConfig.daily&&typeof dailyUnlocked==='function'?dailyUnlocked(browserStorage()):true;persistCampaignProfile();if(win&&runConfig.mission==='campaign'&&runConfig.operation&&!runConfig.daily){campaignProgress.complete(runConfig.operation);void campaignProfile.claimCashReward('contract.'+runConfig.operation).then(result=>{if(result.ok&&result.amount>0){hud();const notes=$('#result-notes');if(notes){const payout=document.createElement('p');payout.textContent=`First-clear payout · +${result.amount} coins`;notes.append(payout);}}}).catch(()=>{});}
 if(win&&runConfig.mission==='campaign'&&!runConfig.daily&&runConfig.threat>0&&runConfig.operation){const id=`threat.${runConfig.operation}.${runConfig.threat}`;void campaignProfile.claimCashReward(id).then(r=>{if(r.ok&&r.amount>0){hud();const notes=$('#result-context');if(notes){const p=document.createElement('span');p.className='result-killer result-daily';p.textContent=`Threat ${runConfig.threat} cleared · +${r.amount} coins`;notes.append(p);}}}).catch(()=>{});}
 if(win&&runConfig.mission==='campaign'&&replayRewardId){void campaignProfile.claimCashReward(replayRewardId).then(result=>{if(result.ok&&result.amount>0){hud();const notes=$('#result-notes');if(notes){const payout=document.createElement('p');payout.textContent=`Replay completion · +${result.amount} coins`;notes.append(payout);}}}).catch(()=>{});}
 const earnedStars=win&&typeof runStars==='function'?runStars({win,hpFraction:player.maxHp?player.hp/player.maxHp:0,elapsed:operationStats.elapsed,par:{bootcamp:90,breach:240}[runConfig.operation]??360}):0;
 const result=recordResult(browserStorage(),runConfig,operationStats,win,explorationPercent(),earnedStars);
 const story=win&&!runConfig.daily?campaignDebrief(runConfig,campaignProgress.completed(),[...new Set([...progression.state.logs,...campaignProgress.researchLogs()])]):null;
 const sectorComplete=win&&runConfig.mission==='campaign'&&!runConfig.daily&&runConfig.operation&&runConfig.operation!==CAMPAIGN_OPERATIONS[CAMPAIGN_OPERATIONS.length-1].id;
 const overlay=$('#overlay');overlay.classList.remove('menu-overlay');overlay.style.display='flex';
 overlay.innerHTML=`<section class="result-panel${win?' result-success':''}" role="dialog" aria-modal="true" aria-labelledby="result-title"><div class="result-heading"><svg class="result-symbol" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="16" r="13"/><path d="${win?'m9 16 5 5 9-10':'m11 11 10 10m0-10L11 21'}"/></svg><h1 id="result-title">${story?.finale?'Campaign complete':sectorComplete?'Sector secured':win?'Mission complete':'Operation failed'}</h1></div><p id="result-context" class="result-context"></p><p id="result-level-up" class="level-up-notice" role="status" aria-atomic="true"></p><section id="result-story" class="result-story" hidden></section><div class="result-actions" id="result-actions"><button id="again" class="result-action">Restart operation</button><button id="back-menu" class="result-action">Main menu</button></div><details class="result-details"><summary>Run details</summary><dl class="debrief" id="result-stats"></dl><div id="result-notes"></div></details></section>`;
 const recentLevelUp=$('#level-up-notice')?.textContent;
 if(recentLevelUp)$('#result-level-up').textContent=recentLevelUp;
 const difficulty={easy:'Recruit',normal:'Operator',hard:'Veteran'}[runConfig.difficulty]??runConfig.difficulty;
 $('#result-context').textContent=operationTitle()+' · '+(runConfig.daily?'Daily Breach · Twist: '+(DAILY_TWISTS.find(t=>t.id===dailyTwist(runConfig.daily))?.name??''):difficulty)+(result.personalBest?' · Personal best':'');
 if(win&&runConfig.daily&&typeof recordDailyWin==='function'){const d=recordDailyWin(browserStorage(),runConfig.daily);const line=document.createElement('span');line.className='result-killer result-daily';line.textContent=d&&!d.repeat?`Daily reward +${DAILY_REWARD.coins} coins · +${DAILY_REWARD.xp} XP${d.rewards.length>1?` · ${STREAK_REWARD.every}-day chest +${STREAK_REWARD.coins}`:''} · streak ${d.streak} day${d.streak===1?'':'s'}`:`Today's reward is already banked · streak ${d?.streak??0}`;$('#result-context')?.append?.(line);}
 if(!win&&!runConfig.daily){const killer=document.createElement('span');killer.className='result-killer';$('#result-context')?.append?.(killer);const zone=(typeof progression!=='undefined'?progression?.state?.zones:null)?.find?.(z=>z.status==='active'),room=$('#sector')?.textContent||'';if(killer){killer.hidden=false;const names={normal:'a roach',runner:'a runner',brute:'a brute',charger:'a charger',sentinel:'a sentinel',screecher:'a screecher',leaper:'a leaper',spitter:'a spitter',mender:'a mender',boss:'the boss',acid:'spitter acid',ring:'a shriek wave',bossShot:'the boss volley',gas:'the gas',blast:'your own blast'};killer.textContent=`Killed by ${names[typeof lastHurtBy!=='undefined'?lastHurtBy:'']??'the swarm'}${room?' · '+room:''}${zone?` · ${Math.max(0,zone.total-zone.remaining)}/${zone.total} roaches cleared`:''}`;}}
 if(story){const panel=$('#result-story');panel.hidden=false;const heading=document.createElement('h2'),body=document.createElement('p');heading.textContent=story.heading;body.textContent=story.body;panel.append(heading,body);}
 const debrief=$('#result-stats');for(const [label,value] of [['Time',formatDuration(result.elapsed)],['Creatures defeated',result.kills],['Facility mapped',result.exploration+'%'],['Shots fired',result.shots],['Supplies used',`${result.medkits} medkits · ${result.grenades} grenades`]]){const term=document.createElement('dt'),detail=document.createElement('dd');term.textContent=label;detail.textContent=value;debrief.append(term,detail);}
 let primary=$('#again');
 if(win&&runConfig.daily){const boardButton=document.createElement('button');boardButton.textContent='Leaderboard';boardButton.className='result-action result-primary';boardButton.onclick=()=>menu.show('daily-board');$('#again').before(boardButton);primary=boardButton;}
 else if(win&&runConfig.mission==='campaign'){const mapButton=document.createElement('button');mapButton.textContent=sectorComplete?'Next operation':'Facility map';mapButton.className='result-action result-primary';mapButton.onclick=()=>{prepareOperation();menu.show('campaign-map');};$('#again').before(mapButton);primary=mapButton;}
 else if(!win&&checkpointMatchesOperation(latestSnapshot(),runConfig)){const button=document.createElement('button');button.id='restart-checkpoint';button.textContent='Restart checkpoint';button.className='result-action result-primary';button.onclick=queueCheckpointLoad;$('#again').before(button);primary=button;}
 else $('#again').className='result-action result-primary';
 if(typeof showLinkPrompt!=='undefined')showLinkPrompt(win);
 if(runConfig.daily&&typeof finishDailyRun==='function')finishDailyRun(win,result);
 const unlocked=!runConfig.daily&&typeof takeUnlockLine==='function'?takeUnlockLine(browserStorage(),dailyWasUnlocked,dailyUnlocked(browserStorage())):null;if(unlocked){const line=document.createElement('p');line.className='result-daily-unlock';line.textContent=unlocked;$('#result-actions').before(line);}
 if(win&&result.delta!==null){const difference=document.createElement('p');difference.className='debrief-delta';difference.textContent=(result.delta<0?'−':'+')+formatDuration(Math.abs(result.delta))+' vs previous best';$('#result-notes').append(difference);}
 if(story?.evidence){const transmission=document.createElement('p');transmission.className='debrief-transmission';transmission.textContent=story.evidence;$('#result-notes').append(transmission);}
 $('#again').onclick=()=>{location.href=deploymentUrl(runConfig);};$('#back-menu').onclick=()=>{if(runConfig.daily){location.href=location.pathname;return;}menu.show('main');};primary.focus?.();
 if(typeof actionResultRewards==='function')actionResultRewards(win,result);
 if(win&&runConfig.weekly){void campaignProfile.claimCashReward('weekly.'+runConfig.weekly).then(r=>{if(r?.ok){hud();const n=document.createElement('span');n.className='result-killer result-daily';n.textContent=`Weekly challenge beaten · +${r.amount} coins`;$('#result-context')?.append(n);}}).catch(()=>{});}
 if(runConfig.mission==='horde'&&typeof hordeRun!=='undefined'&&hordeRun){const title=$('#result-title');if(title)title.textContent=`Wave ${hordeRun.wave}`;const again=$('#again');if(again)again.textContent='Play again';const note=document.createElement('span');note.className='result-killer result-daily';note.textContent=`Horde · reached wave ${hordeRun.wave} · best ${Math.max(hordeRun.wave,features.career.hordeBest())}`;$('#result-context')?.append(note);}
 typeof features!=='undefined'&&features.runEnded({win,config:runConfig,finale:!!win&&runConfig.mission==='campaign'&&runConfig.operation===CAMPAIGN_OPERATIONS[CAMPAIGN_OPERATIONS.length-1].id});
 typeof features!=='undefined'&&features.addShareButton($('#result-actions'),{win,horde:runConfig.mission==='horde',wave:typeof horde!=='undefined'&&horde?horde.wave:0,title:operationTitle(),kills:result.kills,time:formatDuration(result.elapsed),coins:Math.max(0,economy.state.credits-(typeof actionRun!=='undefined'?actionRun.credits??economy.state.credits:economy.state.credits)),difficulty:{easy:'Recruit',normal:'Operator',hard:'Veteran'}[runConfig.difficulty]??'',specialist:features.specialistName(runConfig),perks:runPerks.owned.map(id=>perkInfo(id)?.name).filter(Boolean)});
}

function trace(ax,az,bx,bz,color,y=.7){if(menu?.settings.reducedEffects)return;const dx=bx-ax,dz=bz-az,length=Math.hypot(dx,dz);if(length<.05)return;const line=new THREE.Mesh(tracerGeometry,new THREE.MeshBasicMaterial({color,transparent:true,opacity:.95,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide}));line.rotation.order='YXZ';line.rotation.set(-Math.PI/2,Math.atan2(-dx,-dz),0);line.scale.set(.07,length,1);line.position.set((ax+bx)/2,y,(az+bz)/2);scene.add(line);tracers.push({line,life:.09,maxLife:.09});}
function shoot(followup=false){
 if(typeof fieldAbility!=='undefined'&&fieldAbility.active?.id==='escape')return;
 if((fire>0&&!followup)||reload>0||playerMesh.userData.grenadeCharging||Number.isFinite(playerMesh.userData.throwPhase))return;
 if(player.ammo<=0){if(weapons[selected].reserve>0)beginReload();else{fire=.3;toast('NO AMMO · '+formatKey(bindings().knife)+' KNIFE · COLLECT SUPPLIES');}return;}
 const gun=weapons[selected],aimX=aim.x-player.x,aimZ=aim.z-player.z,hasAim=Math.hypot(aimX,aimZ)>.05,directions=shotDirections(hasAim?aimX:-Math.sin(player.angle),hasAim?aimZ:-Math.cos(player.angle),gun);if(!directions.length)return;
 shotRecovery.recordShot(gun.interval);player.ammo--;operationStats.shots++;audio.shot(equippedModelType());const mods=typeof perkMods==='function'?perkMods():{},overdrive=typeof fieldAbility!=='undefined'?fieldAbility:null,kit=typeof rankKit==='function'?rankKit():{},rankBoost=typeof overdriveAbility!=='undefined'?overdriveAbility:null;if(!followup){fire=gun.interval*(mods.fireInterval??1)*(overdrive?.fireIntervalMultiplier??1)*(rankBoost?.fireIntervalMultiplier??1);burstFire.begin(gun.burstCount??1,gun.burstInterval);}playerMesh.userData.flashTime=menu?.settings.reducedEffects?0:.065;const muzzle=typeof muzzlePoint==='function'?muzzlePoint(playerMesh,player.x,player.z,player.angle,typeof stairHeightAt==='function'?stairHeightAt(player.x,player.z):0):null;if(typeof gameFeel!=='undefined')gameFeel.shot(player.x,player.z,player.angle,equippedModelType(),muzzle);
 if(!menu?.settings.reducedEffects)combatEffects.shot(player.x,player.z,player.angle,equippedModelType(),muzzle);
 const splattered=new Set();shoot.lastImpact=null;shoot.endPoint=null;shoot.count=(shoot.count??0)+1;
 if(gun.explosive&&typeof queueMicrotask==='function'){const dir0=directions[0];queueMicrotask(()=>{if(ended)return;let bx=shoot.lastImpact?.x,bz=shoot.lastImpact?.z;if(!Number.isFinite(bx)){bx=player.x;bz=player.z;for(let d=.5;d<gun.range;d+=.2){const nx=player.x+dir0.x*d,nz=player.z+dir0.z*d;if(solid(nx,nz))break;bx=nx;bz=nz;}}const {radius,damage}=gun.explosive;audio.explosion();if(!menu?.settings.reducedEffects){explosions.burst?.(bx,bz,radius);combatEffects.impact?.(bx,bz);}barrelSystem?.explodeNear?.(bx,bz,radius);if(typeof hiveWorld!=='undefined')hiveWorld?.blast(bx,bz,radius,damage);for(const other of enemies){if(other.hp<=0||(other.spawnDelay??0)>0||Math.hypot(other.x-bx,other.z-bz)>radius+(other.radius??.32)||!los(bx,bz,other.x,other.z))continue;damageEnemy(other,damage);}if(Math.hypot(player.x-bx,player.z-bz)<radius*.6&&los(bx,bz,player.x,player.z)){applyPlayerDamage(6);lastHurtBy='blast';hud();if(player.hp<=0)end(false);}});}
 if(mods.blastEvery&&typeof queueMicrotask==='function'){const hitDamage=gun.damage*(mods.damage??1);queueMicrotask(()=>{if(typeof perkBlastCounter==='function')perkBlastCounter();if(ended||shoot.count%mods.blastEvery!==0)return;const at=shoot.lastImpact??shoot.endPoint;if(!at)return;const {x:bx,z:bz}=at,radius=1.8,damage=Math.max(3,hitDamage*2);audio.explosion();if(!menu?.settings.reducedEffects){explosions.burst?.(bx,bz,radius);combatEffects.impact?.(bx,bz);}barrelSystem?.explodeNear?.(bx,bz,radius);if(typeof hiveWorld!=='undefined')hiveWorld?.blast?.(bx,bz,radius,damage);for(const other of enemies){if(other.hp<=0||(other.spawnDelay??0)>0||Math.hypot(other.x-bx,other.z-bz)>radius+(other.radius??.32)||!los(bx,bz,other.x,other.z))continue;damageEnemy(other,damage);}typeof pingRunPerk==='function'&&pingRunPerk('demolition','blast');typeof features!=='undefined'&&features.explosion?.();});}
 for(const direction of directions){if(ended)break;const hitEnemies=new Set();let x=player.x,z=player.z;for(let distance=.5;distance<gun.range;distance+=.1){x=player.x+direction.x*distance;z=player.z+direction.z*distance;const barrel=barrelSystem?.findHit(x,z,.12);if(barrel){barrelSystem.hit(barrel,gun.damage);break;}if(typeof bootCamp!=='undefined'&&bootCamp?.hit(x,z)){audio.hit?.();break;}if(typeof hiveWorld!=='undefined'&&hiveWorld?.hit(x,z,gun.damage*(mods.damage??1),player)){audio.hit?.();if(!menu?.settings.reducedEffects)combatEffects.impact?.(x,z);break;}if(solid(x,z))break;
  const enemy=enemies.find(e=>!hitEnemies.has(e)&&e.hp>0&&(e.spawnDelay??0)<=0&&Math.hypot(e.x-x,e.z-z)<(e.radius??.32)+.12);if(!enemy)continue;
  const baseDamage=gun.damage*(mods.damage??1),shellDamage=projectileDamage(gun,enemy,player,baseDamage),critical=typeof critHit==='function'?critHit({offset:shotOffset(player,direction,enemy),radius:(enemy.radius??.32)*(enemy.bossPrepared?BOSS_RULES.weakSpot/.45:1),roll:Math.random(),bonusChance:mods.critChance??0,pellet:(gun.pellets??1)>1}):{crit:false,multiplier:1},damage=shellDamage*(critical.crit&&kit.critMultiplier?critical.multiplier*kit.critMultiplier/2:critical.multiplier)*(hitEnemies.size?Math.max(.1,Math.min(1,gun.pierceMultiplier??.6)):1);hitEnemies.add(enemy);if(critical.crit&&typeof showCrit==='function')showCrit(enemy,damage);enemy.alerted=true;const special=enemy.variant!=='normal'&&enemy.variant!=='runner';enemy.hp=Math.max(0,enemy.hp-damage*(special?mods.specialDamage??1:1));shoot.lastImpact={x:enemy.x,z:enemy.z};if(mods.ricochet&&!shoot.bouncing){shoot.bouncing=true;try{const next=enemies.filter(o=>o!==enemy&&!hitEnemies.has(o)&&o.hp>0&&(o.spawnDelay??0)<=0&&Math.hypot(o.x-enemy.x,o.z-enemy.z)<4&&los(enemy.x,enemy.z,o.x,o.z)).sort((a,b)=>Math.hypot(a.x-enemy.x,a.z-enemy.z)-Math.hypot(b.x-enemy.x,b.z-enemy.z))[0];if(next){trace(enemy.x,enemy.z,next.x,next.z,0x9ff0ff);damageEnemy(next,Math.max(.5,damage*.5));typeof pingRunPerk==='function'&&pingRunPerk('pinball','ricochet');}}finally{shoot.bouncing=false;}}if(typeof rankGadgets!=='undefined'&&rankGadgets){if(kit.rounds==='fire'&&enemy.hp>0)rankGadgets.ignite(enemy);else if(kit.rounds==='shock')for(const other of rankGadgets.shockTargets(enemy,enemies,los)){trace(enemy.x,enemy.z,other.x,other.z,0xffe14a);damageEnemy(other,Math.max(1,damage*.5));}}const staggerApplied=gun.stagger>0&&applyEnemyStagger(enemy,gun.stagger);if(!menu?.settings.reducedEffects)combatEffects.hit?.(enemy.x,enemy.z,{shell:shellDamage<baseDamage-.001,rear:shellDamage>baseDamage+.001,resisted:gun.stagger>0&&!staggerApplied&&enemy.hp>0,height:Math.max(1.2,(enemy.scale??1)*1.05)});if(typeof gameFeel!=='undefined')gameFeel.hit(enemy,direction);if(!menu?.settings.reducedEffects&&combatEffects.enemySplatter&&!splattered.has(enemy)&&visible(enemy.x,enemy.z)){
   splattered.add(enemy);
   const floor=stairHeightAt(enemy.x,enemy.z);
   combatEffects.enemySplatter?.(enemy.x,enemy.z,floor,(px,pz)=>!solid(px,pz)&&Math.abs(stairHeightAt(px,pz)-floor)<.08);
  }
  if(enemy.hp===0)rewardEnemyKill(enemy);enemy.mesh.visible=enemy.hp>0;if(!enemy.hp)enemy.healthBar.group.visible=false;updateEnemyHealthBar(enemy);if(hitEnemies.size>=Math.max(1,Math.min(5,Math.min(2,gun.pierce??1)+(mods.extraPierce??0)+(overdrive?.extraPierce??0)+(rankBoost?.extraPierce??0))))break;
 }
 if(ended)return;shoot.endPoint??={x:x-direction.x*.2,z:z-direction.z*.2};if(!muzzle)trace(player.x,player.z,x,z,0xd2f9b2);else if(Math.hypot(x-player.x,z-player.z)>muzzle.forward+.1)trace(muzzle.x,muzzle.z,x,z,0xd2f9b2,muzzle.y);const ix=x-direction.x*.2,iz=z-direction.z*.2;if(!menu?.settings.reducedEffects&&visible(ix,iz)){combatEffects.impact(ix,iz);combatEffects.sparks?.(ix,iz);}
 }
 hud();
}
/** Gadget, burn and shock damage to one roach (rank unlocks). */
function damageEnemy(enemy,amount){if(ended||!enemy||enemy.hp<=0||!(amount>0))return;enemy.alerted=true;enemy.hp=Math.max(0,enemy.hp-amount);if(enemy.hp===0){rewardEnemyKill(enemy);enemy.mesh.visible=false;if(enemy.healthBar)enemy.healthBar.group.visible=false;}else updateEnemyHealthBar(enemy);}
function applyPlayerDamage(damage){if(!Number.isFinite(damage)||damage<=0||(player.hurtGrace??0)>0)return false;if(typeof dodgeRoll!=='undefined'&&dodgeRoll.invulnerable)return false;player.hurtGrace=.4;damage*=typeof fieldAbility==='undefined'?1:fieldAbility.damageMultiplier;damage*=typeof perkMods==='function'?perkMods().damageTaken??1:1;audio.bite();if(typeof rankGadgets!=='undefined'&&rankGadgets)rankGadgets.onPlayerHurt(player,stairHeightAt(player.x,player.z));if(typeof rankPlate!=='undefined'&&rankPlate>0){const blocked=Math.min(rankPlate,damage);rankPlate-=blocked;damage-=blocked;if(damage<=0){if(typeof gameFeel!=='undefined')gameFeel.hurt(blocked);return true;}}const armorCost=Math.max(.8,Math.min(1,Number(skillEffects().armorDamageMultiplier)||1)),absorbed=Math.min(economy.state.shield/armorCost,damage);economy.state.shield=Math.max(0,economy.state.shield-absorbed*armorCost);player.hp=Math.max(0,player.hp-(damage-absorbed));typeof features!=='undefined'&&features.hurt(damage);if(typeof gameFeel!=='undefined')gameFeel.hurt(damage);return true;}
function beginReload(){burstFire.cancel();if(typeof grenadeActions!=='undefined'&&grenadeActions?.isAnimating())return;if(typeof grenadeActions!=='undefined'&&grenadeActions?.charging)grenadeActions.cancel();if(player.ammo>=weapons[selected].capacity||reload>0)return;if(weapons[selected].reserve<=0){toast('NO RESERVE AMMO · '+formatKey(bindings().knife)+' KNIFE · COLLECT GOLD SUPPLIES');return;}reload=reloadDuration();audio.reload();hud();}
function reloadDuration(){return effectiveFieldStats(weapons[selected],'none').reload*(typeof perkMods==='function'?perkMods().reload??1:1);}
function advanceWeaponTimers(dt){meleeCooldown=Math.max(0,meleeCooldown-dt);fire=Math.max(0,fire-dt);if(reload>0){reload=Math.max(0,reload-dt);if(reload===0){player.ammo=refillMagazine(weapons[selected],player.ammo);hud();}}}
const HUD_GLYPHS={expand:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',close:'M6 6l12 12M18 6L6 18',pause:'M9 6v12M15 6v12',play:'M8 5l11 7-11 7z'};
/** Icon-only HUD buttons: the picture is visible, the words go to aria-label and the tooltip. */
function setHudGlyph(selector,kind,label){const node=document.querySelector(selector);if(!node)return;node.setAttribute('aria-label',label);node.title=label;if(node.dataset.glyph===kind)return;node.dataset.glyph=kind;node.innerHTML=`<svg class="hud-glyph" viewBox="0 0 24 24" aria-hidden="true"><path d="${HUD_GLYPHS[kind]}"/></svg>`;}
function resumeRun(){if(!requireAccount())return false;burstFire.cancel();if(typeof puzzle!=='undefined')puzzle.grabbed=null;touchControls?.reset();paused=false;simulation.reset();void audio.unlock();if(typeof musicTrackFor==='function')audio.setTrack?.(musicTrackFor(runConfig));audio.setPaused(false);shooting=false;keys.clear();typeof setHudGlyph!=='undefined'&&setHudGlyph('#pause','pause','Pause, Esc');document.body.classList.add('playing');return true;}
function pauseRun(){liftTransfer?.cancel(player);if(typeof gunSwap!=='undefined')gunSwap?.close();burstFire.cancel();
 if(typeof puzzle!=='undefined')puzzle.grabbed=null;
 if(typeof grenadeActions!=='undefined')grenadeActions?.cancel();
 if(!active||ended)return;
 touchControls?.reset();doorHint?.skip();
 if(helpOpen){helpOpen=false;$('#controls-help').hidden=true;$('#help-button')?.setAttribute('aria-expanded','false');}
 if(mapOpen){mapOpen=false;mapFocus.close();drawMinimap.setExpanded(false);$('.map-panel').classList.remove('map-expanded');$('.map-panel').style.display=menu?.settings?.showMinimap===false?'none':'block';typeof setHudGlyph!=='undefined'&&setHudGlyph('#toggle-map','expand','Open map, '+formatKey(bindings().map));$('#toggle-map').setAttribute('aria-label','Open map');}
 paused=true;shooting=false;keys.clear();simulation.reset();audio.setPaused(true);typeof setHudGlyph!=='undefined'&&setHudGlyph('#pause','play','Resume, Esc');menu?.show('pause');
}
function togglePause(){if(guidanceBusy)return;
 if(mapOpen){toggleMap();return;}
 if(!active||ended)return;
 if(menu?.isOpen()){resumeRun();menu.hide();return;}
 pauseRun();
}
function navigateBack(){if(typeof puzzleSettings!=='undefined'&&puzzleSettings?.isOpen()){puzzleSettings.close();return true;}
 if(doorHint?.isActive()){doorHint.skip();return true;}
 if(helpOpen){toggleHelp();return true;}
 if(menu?.back?.())return true;
 if(!active||ended)return false;
 togglePause();return true;
}
addEventListener('nulldelve-back',event=>{if(navigateBack())event.preventDefault();});
$('#pause').onclick=togglePause;
function toggleHelp(){if(guidanceBusy)return;burstFire.cancel();if(!active||ended||menu?.isOpen())return;if(typeof puzzle!=='undefined')puzzle.grabbed=null;if(typeof grenadeActions!=='undefined')grenadeActions?.cancel();touchControls?.reset();helpOpen=!helpOpen;const help=$('#controls-help');help.hidden=!helpOpen;$('#help-button')?.setAttribute('aria-expanded',String(helpOpen));keys.clear();shooting=false;simulation.reset();if(helpOpen){refreshHelp();help.focus?.();}else renderer.domElement.focus();}
var visualHintBeacon=null;try{if(typeof watchTrainingDemos==='function')watchTrainingDemos($('#tutorial'),{touch:()=>!!touchControls?.enabled});}catch{}
$('#replay-guidance').onclick=async()=>{
 if(!isRunning()||guidanceBusy)return;
 const step=nextGuidanceStep({operation:runConfig.operation,mission:runConfig.mission,player,puzzle,progression});
 if(!step){toast('NO CAMERA STEP AVAILABLE');return;}
 guidanceBusy=true;touchControls?.reset();keys.clear();shooting=false;burstFire.cancel();grenadeActions?.cancel();
 try{
  await campaignProfile.flushRewards();
  const result=await campaignProfile.purchaseOffer('guidance');
  if(!result.ok){toast(result.message);return;}
  doorHint.repeat('paid-'+step.id,progression.panelLocation?.(step)??step,player);try{if(typeof createHintBeacon==='function'){visualHintBeacon??=createHintBeacon(scene,{getPlayer:()=>player,reduced:()=>!!menu?.settings?.reducedEffects});visualHintBeacon.show(progression.panelLocation?.(step)??step);}}catch{}hud();updateDeploymentTransfer();queueCheckpoint('Camera assistance purchased');
 }catch{toast('CAMERA PURCHASE FAILED');}finally{guidanceBusy=false;renderer.domElement.focus();}
};
$('#switch-grenade').onclick=()=>{if(isRunning())cycleGrenade();renderer.domElement.focus();};
$('#use-medkit').onclick=()=>{if(isRunning())useMedkit();renderer.domElement.focus();};$('#use-grenade').onclick=event=>{if(event.detail===0&&isRunning())throwGrenade();renderer.domElement.focus();};const grenadeButton=$('#use-grenade');let grenadePointer=null;
grenadeButton.addEventListener('pointerdown',event=>{if(!isRunning()||event.button>0||grenadePointer!==null)return;event.preventDefault();grenadePointer=event.pointerId;grenadeButton.setPointerCapture?.(event.pointerId);beginGrenadeCharge();});
grenadeButton.addEventListener('pointerup',event=>{if(event.pointerId!==grenadePointer)return;grenadePointer=null;event.preventDefault();if(isRunning())releaseGrenadeCharge();else cancelGrenadeCharge();renderer.domElement.focus();});
function cancelGrenadePointer(event){if(event&&event.type!=='resize'&&event.pointerId!==grenadePointer)return;grenadePointer=null;cancelGrenadeCharge();}
grenadeButton.addEventListener('pointercancel',cancelGrenadePointer);grenadeButton.addEventListener('lostpointercapture',cancelGrenadePointer);window.addEventListener('resize',cancelGrenadePointer);

function toggleMap(){if(guidanceBusy)return;burstFire.cancel();
 if(typeof puzzle!=='undefined')puzzle.grabbed=null;
 if(menu?.isOpen()||ended)return;if(typeof grenadeActions!=='undefined')grenadeActions?.cancel();touchControls?.reset();mapOpen=!mapOpen;shooting=false;keys.clear();drawMinimap.setExpanded(mapOpen);$('.map-panel').classList.toggle('map-expanded',mapOpen);typeof setHudGlyph!=='undefined'&&setHudGlyph('#toggle-map',mapOpen?'close':'expand',(mapOpen?'Close map, ':'Open map, ')+formatKey(bindings().map));$('#toggle-map').setAttribute('aria-label',mapOpen?'Close map':'Open map');$('.map-panel').style.display=mapOpen||menu?.settings.showMinimap?'block':'none';drawMinimap(visibleTiles);if(mapOpen)mapFocus.open();else{mapFocus.close();renderer.domElement.focus();}
}
$('#toggle-map').onclick=toggleMap;
touchControls=createTouchControls({host:$('#touch-controls'),isRunning,getFacing:()=>({x:-Math.sin(player.angle),z:-Math.cos(player.angle)}),onAction:(action,detail)=>{if(action==='grenadeAim')beginTouchGrenadeAim();if(action==='grenadeDrag')dragTouchGrenadeAim(detail);if(action==='grenadeRelease'){if(isRunning())releaseGrenadeCharge();else cancelGrenadeCharge();}if(action==='grenadeCancel')cancelGrenadeCharge();if(action==='interact')beginInteraction();if(action==='interactEnd')releaseCrateGrab(puzzle);if(action==='reload')beginReload();if(action==='weapon')equip(selected==='rifle'?'pistol':'rifle');if(action==='knife')knifeStrike();if(action==='dodge')dodge();if(action==='medkit')useMedkit();if(action==='grenade'){const type=economy.state.grenadeType==='fire'?'fireGrenade':'grenade';if(economy.state.items[type])throwGrenade(.55);else beginGrenadeCharge();}if(action==='fire'){const direction=touchAimDirection(touchControls?.getState());if(direction){keyboardAim=direction;aimMode='keyboard';aim.set(player.x+direction.x*10,0,player.z+direction.z*10);player.angle=Math.atan2(-direction.x,-direction.z);}shoot();}renderer.domElement.focus();}});
puzzleSettings=createPuzzleSettingsUI({getPanel:()=>progression.settingsPanel(player),getReward:()=>typeof hiveWorld!=='undefined'&&hiveWorld?.active()&&!progression.settingsPanel(player)?.complete?hiveWorld.machineReward(player.x,player.z):null,onAdjust:(kind,index,value)=>progression.adjustSetting(player,kind,index,value),onPress:(kind,index)=>progression.panelAction(player,kind,index,point=>interact(point)),onTest:()=>{const target=progression.settingsTestTarget(player);if(!target)return {ok:false};interact(target);const panel=progression.settingsPanel(player);return {ok:!!(panel?.running||panel?.complete)};},onOpen:()=>{releaseCrateGrab(puzzle);touchControls?.reset();keys.clear();shooting=false;burstFire.cancel();grenadeActions?.cancel();simulation.reset();},onClose:()=>{touchControls?.reset();keys.clear();shooting=false;simulation.reset();renderer.domElement.focus();}});
const mapFocus=createMapFocus({panel:$('.map-panel'),closeButton:$('#toggle-map'),onClose:toggleMap});
const paidLeadMarker=new THREE.Mesh(new THREE.RingGeometry(.42,.56,32),new THREE.MeshBasicMaterial({color:0x94d3ef,transparent:true,opacity:.95,depthWrite:false,side:THREE.DoubleSide}));paidLeadMarker.rotation.x=-Math.PI/2;paidLeadMarker.visible=false;scene.add(paidLeadMarker);
doorHint=createDoorHintCamera({onBegin:target=>{paidLeadMarker.position.set(target.x,.09,target.z);paidLeadMarker.visible=true;touchControls?.reset();restoreHintFog=previewFog(fogPixels,W,H,map,target);fogTexture.needsUpdate=true;renderer.domElement.style.filter=`brightness(${menu?.settings.brightness??1}) grayscale(1)`;keys.clear();shooting=false;for(const enemy of enemies){enemy.mesh.visible=false;if(enemy.healthBar)enemy.healthBar.group.visible=false;}lootView.update(loot,()=>false,time);barrelSystem.update(()=>false);toast(target.label);},onEnd:()=>{paidLeadMarker.visible=false;restoreHintFog?.();restoreHintFog=null;fogTexture.needsUpdate=true;renderer.domElement.style.filter=`brightness(${menu?.settings.brightness??1})`;focus.x=player.x;focus.z=player.z;updateFog();lootView.update(loot,visible,time);barrelSystem.update(visible);}});
addEventListener('keydown',e=>{
 void audio.unlock();if(e.defaultPrevented)return;
 if(doorHint?.isActive()){e.preventDefault();if(e.code==='Escape'||actionForCode(e.code,bindings())==='interact')doorHint.skip();return;}
 if(typeof gunSwap!=='undefined'&&gunSwap?.isOpen()&&!menu?.isOpen()){if(gunSwap.handleKey(e.code,bindings().interact))e.preventDefault();return;}
 if(typeof perkPicker!=='undefined'&&perkPicker?.isOpen()&&!menu?.isOpen()){const pick=/^(?:Digit|Numpad)([1-3])$/.exec(e.code);if(pick){e.preventDefault();perkPicker.choose(Number(pick[1])-1);return;}if(e.code!=='Escape')return;}
 if(helpOpen){if(e.code==='Escape'||actionForCode(e.code,bindings())==='help'){e.preventDefault();toggleHelp();}return;}
 if(e.code==='Escape'){e.preventDefault();navigateBack();return;}
 if(puzzleSettings?.isOpen()){keys.clear();return;}
 if(menu?.isOpen()){keys.clear();return;}
 if(e.target?.closest?.('input,select,textarea,summary'))return;if(e.target?.closest?.('button')&&(e.code==='Space'||e.code==='Enter'))return;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)||Object.values(bindings()).includes(e.code))e.preventDefault();
 if(actionForCode(e.code,bindings())==='map'&&!e.repeat){toggleMap();return;}
 if(mapOpen)return;keys.add(e.code);const action=actionForCode(e.code,bindings());
 if(action?.startsWith('aim')&&menu?.settings.aimMode!=='mouse'){
  const direction=keyboardAimDirection(keys,bindings());
  if(direction)keyboardAim=direction;
  aimMode='keyboard';
 }
 if(action==='reload'&&active&&!paused)beginReload();
 if(action==='help'&&!e.repeat)toggleHelp();
 if(active&&!paused&&!e.repeat){
  if(action==='ability')useFieldAbility();if(action==='dodge')dodge();if(action==='cycleGrenade')cycleGrenade();if(action==='medkit')useMedkit();if(action==='grenade')beginGrenadeCharge();if(action==='interact')beginInteraction();
  if(action==='resetPuzzle'&&levelPuzzle.def&&!levelPuzzle.solved&&Math.hypot(player.x-levelPuzzle.def.plate[0],player.z-levelPuzzle.def.plate[1])<14){resetLevelPuzzle(levelPuzzle,player);toast('CRATE RESET');updateLevelPuzzleArt?.();updateFog();}
  else if(action==='resetPuzzle'&&!puzzle.solved){resetPressurePuzzle(puzzle,player);toast('CRATES RESET');updatePuzzleArt();updateFog();}
  if(action==='knife')knifeStrike();if(action==='rifle')equip('rifle');if(action==='pistol')equip('pistol');
 }
});
addEventListener('keyup',e=>{keys.delete(e.code);if(actionForCode(e.code,bindings())==='interact')releaseCrateGrab(puzzle);if(actionForCode(e.code,bindings())==='grenade'){if(isRunning())releaseGrenadeCharge();else cancelGrenadeCharge();}});addEventListener('blur',()=>{keys.clear();shooting=false;if(active&&!paused)pauseRun();});document.addEventListener('visibilitychange',()=>{if(document.hidden&&active&&!paused)pauseRun();});
addEventListener('pointermove',e=>{if(e.target!==renderer.domElement||e.pointerType==='touch')return;if(isRunning())tutorial?.event('aim');if(!Number.isFinite(e.clientX)||!Number.isFinite(e.clientY))return;if(menu?.settings.aimMode!=='keyboard'&&pointerHasMoved(e,lastPointer))aimMode='mouse';lastPointer={x:e.clientX,y:e.clientY};mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);if(aimMode==='mouse'){$('#crosshair').style.left=e.clientX+'px';$('#crosshair').style.top=e.clientY+'px';}});
addEventListener('pointerdown',()=>{void audio.unlock();},{capture:true});document.addEventListener('click',e=>{const b=e.target?.closest?.('#overlay button,#menu button,.menu-panel button,.result-panel button,.game-menu button');if(b&&!b.disabled)audio.ui?.(/back|close|cancel/i.test(b.textContent+' '+(b.getAttribute('aria-label')??''))?'back':'click');},{capture:true});renderer.domElement.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&e.button===0&&isRunning()){renderer.domElement.focus();shooting=true;}if(e.pointerType!=='touch'&&e.button===2&&isRunning()){e.preventDefault();dodge();}});addEventListener('pointerup',()=>shooting=false);addEventListener('contextmenu',e=>e.preventDefault());
let viewHeight=22;let focus={x:player.x,z:player.z};
const cameraFraming=createCameraFraming();
function frameCamera(dt=0){const {height:h,width:w}=cameraFraming.update(viewHeight,innerWidth/innerHeight,!!touchControls?.enabled,dt);camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2;camera.near=.1;camera.far=100;camera.updateProjectionMatrix();}
function resize(){if(menu)document.documentElement.style.setProperty('--hud-scale',String(menu.settings.hudScale??1));frameCamera();renderer.setPixelRatio(renderPixelRatio(menu?.settings.quality??'medium',{width:innerWidth,height:innerHeight,pixelRatio:devicePixelRatio,scale:typeof renderGovernor!=='undefined'&&renderGovernor?renderGovernor.scale:1}));renderer.setSize(innerWidth,innerHeight);}
addEventListener('resize',resize);renderer.domElement.addEventListener('wheel',e=>{e.preventDefault();if(touchControls?.enabled)return;viewHeight=THREE.MathUtils.clamp(viewHeight+Math.sign(e.deltaY)*1.5,14,32);if(menu)menu.settings.zoom=viewHeight;},{passive:false});resize();
function simulate(dt){
 if(typeof hordeRun!=='undefined'&&hordeRun&&isRunning()&&!ended)hordeRun.update(dt);
 if(isRunning()){const escaping=fieldAbility.active?.id==='escape';shotRecovery.update(dt);fieldAbility.update(dt,{player,move});if(typeof overdriveAbility!=='undefined')overdriveAbility.update(dt,{player,move});updateAbilityHud();const lockedDoor=nearbyDoor();if(lockedDoor?.hintTarget)guidanceDoorIndex=doors.indexOf(lockedDoor);operationStats.elapsed+=dt;if(runConfig.daily&&typeof noteDailyCombat==='function')noteDailyCombat();for(const d of doors){if(d.cavern){d.open=true;d.slide=1;continue;}d.slide=THREE.MathUtils.clamp(d.slide+(d.open?1:-1)*dt*2.7,0,1);}const touch=touchControls?.getState();if(!keys.has(bindings().interact)&&!touch?.interactHeld)releaseCrateGrab(puzzle);const pad=typeof gamepad!=='undefined'?gamepad?.state:null;let dx=Number(keys.has(bindings().moveRight))-Number(keys.has(bindings().moveLeft))+(touch?.move.x??0)+(pad?.move.x??0),dz=Number(keys.has(bindings().moveDown))-Number(keys.has(bindings().moveUp))+(touch?.move.z??0)+(pad?.move.z??0);const l=Math.max(1,Math.hypot(dx,dz)),speed=operatorMoveSpeed({grabbed:puzzle.grabbed!=null,sprint:keys.has(bindings().sprint)||touch?.sprint||(pad?Math.hypot(pad.move.x,pad.move.z)>.95&&pad.buttons.LS:false),firing:shooting||touch?.firing||keys.has(bindings().fire),shotRecovery:shotRecovery.active,burstActive:burstFire.active,sprintMultiplier:skillEffects().sprintMultiplier,moveMultiplier:(typeof operatorBonuses==='function'?operatorBonuses():{maxHp:100,damageMultiplier:1,moveMultiplier:1}).moveMultiplier*(typeof perkMods==='function'?perkMods().move??1:1)});moveMemory.note(dx,dz,dt);dodgeRoll.update(dt,(mx,mz)=>move(player,mx,mz,{escape:true}));if(!escaping&&!dodgeRoll.rolling)move(player,dx/l*dt*speed,dz/l*dt*speed);if(updatePressurePuzzle(puzzle,player)){doors[0].unlocked=true;toast('ACCEPTED');queueCheckpoint('Insertion door powered');audio.puzzle(true);}updatePuzzleArt();if(typeof packTick==='function')packTick(dt);progression.update(player,dt);if(typeof actionTick==='function')actionTick(dt);stageEncounterSupplies(loot,{operation:runConfig.operation,progression:progression.state,player,weapons,solid,lineOfSight:los,ammoScale:typeof rules!=='undefined'?rules?.pickupScale??1:1});{const freshRoaches=mutationNotes.record(enemies,visible);if(Array.isArray(freshRoaches)&&typeof showRoachIntro==='function')for(const id of freshRoaches)showRoachIntro(id);}puzzleDiscovery.record(encounteredPuzzles({player,devices:progression.state.devices,plates:puzzle.plates,visible}));const ax=Number(keys.has(bindings().aimRight))-Number(keys.has(bindings().aimLeft)),az=Number(keys.has(bindings().aimDown))-Number(keys.has(bindings().aimUp));if((ax||az)&&menu?.settings.aimMode!=='mouse'){const length=Math.hypot(ax,az);keyboardAim={x:ax/length,z:az/length};aimMode='keyboard';}const touchDirection=touch?.aim?.active&&typeof assistAim==='function'?assistAim(player,touchAimDirection(touch),enemies.filter(e=>e.hp>0&&!((e.spawnDelay??0)>0)&&visible(e.x,e.z)).map(e=>({x:e.x,z:e.z,radius:e.radius??.32}))):touchAimDirection(touch);if(touchDirection){keyboardAim=touch?.aim?.active&&typeof smoothAim==='function'?smoothAim(keyboardAim,touchDirection,dt):touchDirection;aimMode='keyboard';}{const pad=typeof gamepad!=='undefined'?gamepad?.state:null;if(pad?.aim.active){const l=Math.hypot(pad.aim.x,pad.aim.z)||1,want={x:pad.aim.x/l,z:pad.aim.z/l};keyboardAim=typeof smoothAim==='function'?smoothAim(keyboardAim,want,dt,30):want;aimMode='keyboard';}}let autoFiring=false;if(touchControls?.enabled&&menu?.settings.touchAutoAim!==false&&!touch?.aim?.active){const target=autoAimTarget();if(target){const d=Math.hypot(target.x-player.x,target.z-player.z)||1,want={x:(target.x-player.x)/d,z:(target.z-player.z)/d};keyboardAim=typeof smoothAim==='function'?smoothAim(keyboardAim,want,dt,TOUCH_TUNING.aimTurnRate*1.4):want;aimMode='keyboard';const moving=Math.hypot(touch?.move?.x??0,touch?.move?.z??0)>.05;autoFiring=moving&&keyboardAim.x*want.x+keyboardAim.z*want.z>.94;}}if(ax||az||touchDirection)tutorial?.event('aim');if(!(typeof bootCamp!=='undefined'&&bootCamp))tutorial?.update(player,puzzle);if(aimMode==='keyboard')aim.set(player.x+keyboardAim.x*10,0,player.z+keyboardAim.z*10);else{ray.setFromCamera(mouse,camera);ray.ray.intersectPlane(plane,aim);if(typeof cameraShake!=='undefined'){aim.x-=cameraShake.x;aim.z-=cameraShake.z;}}if(Math.hypot(aim.x-player.x,aim.z-player.z)>.05)player.angle=Math.atan2(-(aim.x-player.x),-(aim.z-player.z));{const gt=grenadeActions?.manualTarget?grenadeActions.target:null;if(gt&&Math.hypot(gt.x-player.x,gt.z-player.z)>.05)player.angle=Math.atan2(-(gt.x-player.x),-(gt.z-player.z));}grenadeActions?.update(dt,player,aim,solid);advanceWeaponTimers(dt);player.hurtGrace=Math.max(0,(player.hurtGrace??0)-dt);burstFire.update(dt,()=>{if(!isRunning()||reload>0||player.ammo<=0)return false;shoot(true);return !ended;});if(shooting||touch?.firing||keys.has(bindings().fire)||(typeof gamepad!=='undefined'&&gamepad?.state?.fire))shoot();else if(autoFiring&&fire<=0){shoot();fire*=1.35;}if(ended)return;
 const livingEnemies=enemies.filter(enemy=>enemy.hp>0);
 for(const e of livingEnemies){
   if((e.spawnDelay??0)>0){e.spawnDelay=Math.max(0,e.spawnDelay-dt);e.mesh.visible=false;if(e.spawnCue){e.spawnCue.visible=visible(e.x,e.z);e.spawnCue.scale.setScalar(1+(.7-e.spawnDelay)*.6);e.spawnCue.material.opacity=.35+Math.sin(time*18)*.2;}if(e.spawnDelay===0)removeSpawnCue(e);continue;}
   const wasWinding=(e.attackWindup??0)>0;
   const sabotageTarget=progression.getSabotageTarget(e),decoyTarget=sabotageTarget||typeof rankGadgets==='undefined'?null:rankGadgets?.decoyTarget(e)??null,enemyTarget=sabotageTarget??decoyTarget??player;
   let routed=false;if(e.alerted&&!(e.attackWindup>0)&&!(e.pulseWindup>0||e.chargeWindup>0||e.chargeRemaining>0||e.shriekWindup>0||e.spitWindup>0||e.mendWindup>0||e.leapWindup>0||e.leapRemaining>0||e.lungeWindup>0||e.lungeRemaining>0)&&!(e.staggerTime>0)&&!pursue.canMoveDirect(e,enemyTarget))routed=pursue(e,enemyTarget,dt,move);
   updateRoachEnemy(e,enemyTarget,dt,{lineOfSight:los,move,allowMovement:!routed,onSpit:enemyTarget===player?(source,target)=>{for(const dir of fanDirections(source.x,source.z,target.x,target.z,ACID_GLOB.count,ACID_GLOB.spread))enemyShots.fire(source.x+dir.x*.5,source.z+dir.z*.5,dir,{damage:ACID_GLOB.damage});audio.spit?.(source.x,source.z,player.x,player.z);}:null,onShriek:enemyTarget===player?source=>{enemyShots.ring(source.x,source.z);audio.attack(source.x,source.z,player.x,player.z,'boss');}:null,onMend:(source,pulse)=>{const ally=livingEnemies.filter(other=>other!==source&&other.hp>0&&other.hp<other.maxHp&&other.variant!=='boss'&&other.variant!=='mender'&&(other.spawnDelay??0)<=0&&Math.hypot(other.x-source.x,other.z-source.z)<=pulse.radius&&los(source.x,source.z,other.x,other.z)).sort((a,b)=>Math.hypot(a.x-source.x,a.z-source.z)-Math.hypot(b.x-source.x,b.z-source.z))[0];if(!ally)return false;ally.hp=Math.min(ally.maxHp,ally.hp+pulse.healing);updateEnemyHealthBar(ally);return true;},onBite:damage=>{
     if(sabotageTarget){progression.sabotage(e);return;}
     if(decoyTarget){rankGadgets.biteDecoy();return;}
     if(!applyPlayerDamage(damage))return;lastHurtBy=e.variant;
     $('.player-status').classList.add('damaged');clearTimeout(player.damageTimer);player.damageTimer=setTimeout(()=>$('.player-status').classList.remove('damaged'),180);
     hud();if(player.hp<=0)end(false);
   }});
   if(!wasWinding&&e.attackWindup>0&&visible(e.x,e.z))audio.attack(e.x,e.z,player.x,player.z,e.variant);
   e.chitterTimer=(e.chitterTimer??2)-dt;if(e.chitterTimer<=0){e.chitterTimer=3+(Number(e.id.slice(1))%4);if(visible(e.x,e.z))audio.creature(e.x,e.z,player.x,player.z,e.variant);}
   if(!(e.attackWindup>0)&&!(e.pulseWindup>0||e.chargeWindup>0||e.chargeRemaining>0||e.shriekWindup>0||e.spitWindup>0||e.mendWindup>0||e.leapWindup>0||e.leapRemaining>0||e.lungeWindup>0||e.lungeRemaining>0)&&!(e.staggerTime>0))for(const other of livingEnemies){if(other===e||other.hp<=0||(other.spawnDelay??0)>0)continue;const dx=e.x-other.x,dz=e.z-other.z,d=Math.hypot(dx,dz),spacing=(e.radius??.32)+(other.radius??.32)+.12;if(d>0&&d<spacing)move(e,dx/d*Math.min(.04,(spacing-d)*dt*3),dz/d*Math.min(.04,(spacing-d)*dt*3));}
   e.mesh.position.set(e.x,0,e.z);e.mesh.visible=e.hp>0&&(e.spawnDelay??0)<=0&&visible(e.x,e.z);updateEnemyHealthBar(e);
   if(ended)break;
 }

 if(ended)return;
 fireZones.update(dt,[...livingEnemies,...barrelSystem.state.filter(b=>b.hp>0),...(typeof hiveWorld!=='undefined'&&hiveWorld?hiveWorld.fireTargets():[]),player]);if(ended)return;
 enemyShots.update(dt,{player,blocked:(x,z)=>solid(x,z,.08),lineOfSight:los,visible,onHit:(damage,kind)=>{if(dodgeRoll.invulnerable)return false;if(applyPlayerDamage(damage)){lastHurtBy=kind==='boss'?'bossShot':kind==='ring'?'ring':'acid';$('.player-status').classList.add('damaged');clearTimeout(player.damageTimer);player.damageTimer=setTimeout(()=>$('.player-status').classList.remove('damaged'),180);hud();if(player.hp<=0)end(false);}return true;}});if(ended)return;
 if(typeof rankGadgets!=='undefined'&&rankGadgets){rankGadgets.update(dt,{player,enemies,combat:combatIsActive(player,enemies,progression.state.zones),floor:stairHeightAt(player.x,player.z),lineOfSight:(ax,az,bx,bz)=>los(ax,az,bx,bz),damage:(enemy,amount)=>damageEnemy(enemy,amount),heal:amount=>{droneHeal+=amount;if(droneHeal>=1){const whole=Math.floor(droneHeal);droneHeal-=whole;player.hp=Math.min(player.maxHp,player.hp+whole);hud();}},trace:(ax,az,bx,bz,color)=>trace(ax,az,bx,bz,color),explode:(x,z,radius)=>{audio.explosion();if(!menu?.settings.reducedEffects){explosions.burst(x,z,radius);combatEffects.impact(x,z);}},reducedEffects:!!menu?.settings.reducedEffects});if(ended)return;}
 if(typeof updateEmptyGunSupply==='function')updateEmptyGunSupply(dt);
 const collected=collectNearbyLoot(loot,player,weapons,los,economy.state.items,economy.state.claimedSupplies);if(collected.health||collected.rifle||collected.pistol||collected.grenade||collected.fireGrenade){if(collected.grenade||collected.fireGrenade)persistCampaignProfile();tutorial?.event('loot');audio.pickup();hud();if(collected.health)toast(`+${collected.health} HEALTH`);}
 refreshGuidance();
 const horde=progression.state.zones.find(z=>z.status==='active');
 const encounter=encounterStatus(horde,{tasks:progression.state.operationTasks,compact:typeof ACTION_ROOMS!=='undefined'&&ACTION_ROOMS}),hordeDisplay=$('#horde-status');const hiveCount=!encounter&&typeof hiveStatus==='function'?hiveStatus():null;hordeDisplay.hidden=!encounter&&!hiveCount;if(hiveCount){if(hordeDisplay.textContent!==hiveCount.text)hordeDisplay.textContent=hiveCount.text;hordeDisplay.dataset.phase=hiveCount.phase;hordeDisplay.setAttribute('aria-label',hiveCount.label);hordeDisplay.classList.remove('has-goal');}if(encounter){hordeDisplay.textContent=encounter.text;hordeDisplay.dataset.phase=encounter.phase;hordeDisplay.setAttribute('aria-label',encounter.label);hordeDisplay.style.setProperty('--objective',String(Number.isFinite(encounter.progress)?encounter.progress:0));hordeDisplay.classList.toggle('has-goal',Number.isFinite(encounter.progress));}
 {const goalZone=progression.state.zones.find(z=>z.status==='active'&&z.objective?.status==='active'),goal=goalZone?.objective;objectiveMarker?.update({objective:goal??null,elite:goal?.type==='hunt'&&goal.targetId?enemies.find(e=>e.id===goal.targetId):null,time,reducedEffects:!!menu?.settings.reducedEffects});}
 if(typeof combo!=='undefined'&&combo.count){combo.update(dt);updateComboHud();}
 for(const zone of progression.state.zones)if(zone.status==='cleared'&&!rewardedZones.has(zone.id)){rewardedZones.add(zone.id);typeof features!=='undefined'&&features.roomCleared();player.hp=Math.min(player.maxHp,player.hp+8);hud();if(typeof ACTION_ROOMS!=='undefined'&&ACTION_ROOMS&&typeof openRoomChest==='function')openRoomChest(zone);else if(typeof offerRunPerk==='function'&&runConfig.operation!=='bootcamp')offerRunPerk(zone);queueCheckpoint(zone.label+' cleared');}
 if(runConfig.mission!=='campaign'&&progression.isMissionComplete()){queueCheckpoint('Operation completed');commitCheckpoint();end(true);return;}
 if(safeRegroup(progression.state.zones,enemies,player)){const phase=progression.state.zones.filter(z=>z.status==='active').map(z=>z.id+':'+z.spawned).join('|');if(phase!==commitCheckpoint.regroupPhase){queueCheckpoint('Regroup checkpoint');commitCheckpoint.regroupPhase=phase;}}
 if(checkpointPending)commitCheckpoint();
 if(progression.state.elapsed-lastCheckpointTime>120&&!horde&&enemies.every(e=>e.hp<=0||Math.hypot(player.x-e.x,player.z-e.z)>8)){queueCheckpoint('Field checkpoint');commitCheckpoint();}
 const room=roomDefs.find(r=>player.x>=r.x&&player.x<r.x+r.w&&player.z>=r.z&&player.z<r.z+r.h);if(room){if(!seenRooms.has(room.name)&&room.name!=='INSERTION'&&!horde&&enemies.every(e=>e.hp<=0||Math.hypot(player.x-e.x,player.z-e.z)>5))queueCheckpoint(room.name+' reached');if(!seenRooms.has(room.name))hud.signature=null;if(!seenRooms.has(room.name)&&typeof actionRoomEntered==='function')actionRoomEntered(room);seenRooms.add(room.name);if($('#sector').textContent!==room.name){$('#sector').textContent=room.name;hud();}}if(!player.intel&&progression.canCollectIntel()&&Math.hypot(player.x-93,player.z-7)<1.2){player.intel=true;queueCheckpoint('Research intel recovered');refreshGuidance(true);toast('INTEL SECURED · GET TO EXTRACTION');audio.pickup();}if(!runConfig.operation&&player.intel&&Math.hypot(player.x-92,player.z-60)<1.2){queueCheckpoint('Evacuation reached');commitCheckpoint();end(true);}
 }
}

liftTransfer=createLiftTransfer({doors,blocked:solid});
const liftCurtain=document.createElement('div');liftCurtain.id='lift-transition';liftCurtain.setAttribute('aria-hidden','true');document.body.append(liftCurtain);
/* ---------- Action rooms: opening fight, walk-up doors, chests and bonus puzzles ---------- */
function actionStage(){const i=CAMPAIGN_OPERATIONS.findIndex(op=>op.id===runConfig.operation);return i>=0?i+1:1;}
/** Fresh deployment: open the route, then put live roaches in front of the player within seconds. */
function startActionRooms(){
 if(typeof ACTION_ROOMS==='undefined'||!ACTION_ROOMS)return;
 actionBonusSeen=null;actionAmbushes=0;actionLastRoach=time;const op=runConfig.operation;
 if(op==='breach'&&puzzlesOptional(op)&&doors[0]?.needsPower){doors[0].unlocked=true;doors[0].status?.material?.color?.set?.(0x7bd88f);}
 if(op==='bootcamp'){const tasks=progression.state.operationTasks;tasks.bootPlate=true;tasks.bootSupplies=true;progression.refreshLocks();openPackDoor('gate');openPackDoor('drill');}
 // Crowds need rounds: a fresh deployment carries extra ammo, more in later operations (tougher roaches, bigger nests).
 if(weapons.rifle)weapons.rifle.reserve=Math.min(300,(weapons.rifle.reserve??0)+roundsWorth(weapons.rifle,CHEST_AMMO_UNITS+10*Math.max(0,(typeof actionStage==='function'?actionStage():1)-1)));
 if(typeof hiveWorld!=='undefined'&&hiveWorld){hiveWorld.sync();hiveBody();}
 spawnOpeningSkirmish();
}
function spawnOpeningSkirmish(){
 const op=runConfig.operation||'breach',training=op==='bootcamp',list=openingSkirmish(op,actionStage()).slice(0,typeof hiveWorld!=='undefined'&&hiveWorld?.active()?4:99);
 const points=skirmishPoints(player,(x,z)=>!solid(x,z,.45),{count:list.length,min:training?4:5,max:training?8:11});
 list.forEach((variant,i)=>{const p=points[i%Math.max(1,points.length)];if(!p)return;const e=spawnEnemy(p.x,p.z,variant,{rewardIdentity:`kill.opening-${op}.${i}`});if(!e)return;e.alerted=true;e.spawnDelay=.5+i*.15;if(training){e.speed*=.65;e.biteDamage=Math.max(1,Math.round((e.biteDamage??8)*.5));}});
}
/** Per-frame: doors open as you walk up, optional puzzles pay out, and the HUD knows when you fight. */
function actionTick(dt){
 if(typeof ACTION_ROOMS==='undefined'||!ACTION_ROOMS)return;
 if(typeof syncHiveCrates==='function')syncHiveCrates();
 const d=nearbyDoor();
 if(d&&!d.open&&!d.progressLocked&&!(d.needsPower&&!d.unlocked)&&Math.hypot(d.x-player.x,d.z-player.z)<1.7&&!(d.actionClosedAt&&time-d.actionClosedAt<4)){d.open=true;audio.door?.(true);updateFog();}
 const flags=actionBonusFlags();
 if(!actionBonusSeen)actionBonusSeen=new Set(Object.keys(flags).filter(k=>flags[k]));
 for(const [key,done] of Object.entries(flags))if(done&&!actionBonusSeen.has(key)){actionBonusSeen.add(key);openBonusChest(key);hiveMachineFixed();}
 const fighting=progression.state.zones.some(z=>z.status==='active')||enemies.some(e=>e.hp>0&&(e.spawnDelay??0)<=0&&Math.hypot(e.x-player.x,e.z-player.z)<9&&visible(e.x,e.z));
 if(fighting||enemies.some(e=>e.hp>0&&Math.hypot(e.x-player.x,e.z-player.z)<12&&visible(e.x,e.z)))actionLastRoach=time;
 document.body.classList.toggle('in-fight',fighting);
 updateActionChests(dt);
 if(typeof hiveWorld!=='undefined'&&hiveWorld){hiveWorld.update(dt,{player,time,running:isRunning()});hiveBody();}
 if(isRunning()){actionFlankPacks(dt);updateBossFight(dt);updateWeaponCases();if(typeof ACTION_ROOMS!=='undefined'&&ACTION_ROOMS)updateLockOverride(dt);}
 // Training never ends on an empty gun: Boot Camp tops the reserve back up.
 if(runConfig.operation==='bootcamp'&&weapons.rifle&&(weapons.rifle.reserve??0)<(weapons.rifle.capacity??30)){weapons.rifle.reserve=(weapons.rifle.capacity??30)*2;hud();}
}
/** Dead air breaker: walking into a new room after a quiet stretch springs a small ambush. */
let actionLastRoach=0,actionAmbushes=0;
function actionRoomEntered(room){
 if(typeof ACTION_ROOMS==='undefined'||!ACTION_ROOMS||runConfig.operation==='bootcamp'||!active||ended)return;
 if(typeof hiveWorld!=='undefined'&&hiveWorld?.active())return;
 if(progression.state.zones.some(z=>z.status==='active')||time-actionLastRoach<3||actionAmbushes>=16)return;
 const op=runConfig.operation||'breach',stage=actionStage(),list=openingSkirmish(op,stage).slice(0,4+Math.min(4,Math.floor(stage/2)));
 const points=skirmishPoints(player,(x,z)=>!solid(x,z,.45),{count:list.length,min:4,max:9});if(points.length<2)return;
 const tag=`ambush-${op}-${actionAmbushes++}`.slice(0,40);
 list.forEach((variant,i)=>{const p=points[i%points.length];const e=spawnEnemy(p.x,p.z,variant,{rewardIdentity:`kill.${tag}.${i}`});if(e){e.alerted=true;e.spawnDelay=.4+i*.12;}});
 actionLastRoach=time;
}
/** The lift will not ride with a roach on you or a room wave running. Nests keep a trickle of roaches
 * nearby (Signal's core lift sits between two of them), so the old 8-tile "any combat" rule could hold the
 * lift almost forever: only roaches within 4.5 tiles count now, and a held lift says why. */
function liftUnsafe(){return progression.state.zones.some(z=>z.status==='active')||enemies.some(e=>e.hp>0&&(e.spawnDelay??0)<=0&&Math.hypot(e.x-player.x,e.z-player.z)<4.5);}
/* ---------- Hive Spread: burn the nests in any order, then the Heart ---------- */
function hiveBody(){if(typeof document==='undefined')return;const on=typeof hiveWorld!=='undefined'&&!!hiveWorld?.active();if(document.body.classList.contains('hive-spread')!==on)document.body.classList.toggle('hive-spread',on);}
// Guide arrow: where the next step is (nearest nest, then the Heart, then the exit; puzzle controls; room goals).
var guideArrow=null;const guideCache={at:-1,value:null};
function guideNearestEnemy(min){let best=null,bd=Infinity;for(const e of enemies){if(!(e.hp>0))continue;const d=Math.hypot(e.x-player.x,e.z-player.z);if(d<bd){bd=d;best=e;}}return best&&bd>min?{target:{x:best.x,z:best.z}}:null;}
function guideTargetNow(){
 if(runConfig.mission==='horde')return guideNearestEnemy(10);
 const goal=progression.state.zones.find(z=>z.status==='active'&&z.objective?.status==='active')?.objective;
 if(goal){if(goal.type==='hunt'){const elite=goal.targetId?enemies.find(e=>e.id===goal.targetId&&e.hp>0):null;return elite?{target:{x:elite.x,z:elite.z}}:null;}if(Number.isFinite(goal.x)&&Number.isFinite(goal.z))return {target:{x:goal.x,z:goal.z}};}
 if(typeof hiveWorld!=='undefined'&&hiveWorld?.active()){
  const h=progression.state.hive;
  if(h&&!h.heartDown){const t=hiveWorld.target(player);if(!t)return null;const config=hiveConfig(h.operation),inRoom=config&&typeof hiveRoomAt==='function'?hiveRoomAt(config,player.x,player.z):null,door=t.doors?.length?doors[t.doors[0]]:null;return {target:{x:t.x,z:t.z},waypoint:inRoom&&door?{x:door.x,z:door.z}:t.next??null};}
  const exit=typeof campaignOperationExit==='function'?campaignOperationExit(runConfig.operation):null;return exit?{target:{x:exit.x,z:exit.z}}:null;
 }
 const step=nextGuidanceStep({operation:runConfig.operation,mission:runConfig.mission,player,puzzle,progression});if(!step)return null;
 // During a room fight, point at the nearest roach still standing (nothing when they are on you).
 if(/^fight-/.test(String(step.id??''))&&progression.state.zones.some(z=>z.status==='active'))return guideNearestEnemy(7);
 const place=progression.panelLocation?.(step)??step;
 return Number.isFinite(place?.x)&&Number.isFinite(place?.z)?{target:{x:place.x,z:place.z}}:null;
}
function updateGuideArrow(){
 if(typeof guideArrow==='undefined'||!guideArrow)return;
 try{
  const running=isRunning(),t=performance.now()/1000;
  if(!running){guideCache.at=-1;guideCache.value=null;guideArrow.hide();return;}
  if(t-guideCache.at>.2){guideCache.at=t;guideCache.value=guideTargetNow();}
  const g=guideCache.value;guideArrow.update({player,target:g?.target??null,waypoint:g?.waypoint??null,floorY:stairHeightAt(player.x,player.z),time:t,reducedEffects:!!menu?.settings.reducedEffects,show:!!g});
 }catch(error){guideArrow.hide();if(!updateGuideArrow.warned){updateGuideArrow.warned=true;console.warn('guide arrow',error);}}
}
/** HUD counter: nest icon and how many are left, then the Heart. */
function hiveStatus(){
 if(typeof hiveWorld==='undefined'||!hiveWorld?.active()||!active||ended)return null;const h=progression.state.hive;if(h.heartDown)return null;
 const left=hiveWorld.nestsLeft();if(left)return {phase:'hive',text:`${left} left`,label:`${left} ${left===1?'nest':'nests'} left to burn.`};
 return {phase:'heart',text:'HEART',label:'Every nest is burned. Destroy the Heart.'};
}
let hiveBlockedAt=-9;
function hiveSpreadEvent(event){
 if(typeof hiveWorld==='undefined'||!hiveWorld||event?.type!=='spread')return;
 const link=hiveConfig(progression.state.hive?.operation)?.links.find(([a,b])=>(a===event.from&&b===event.to)||(a===event.to&&b===event.from)),door=link?doors[link[2]]:null;
 hiveWorld.spread(event,door?{x:door.x,z:door.z}:null);
 // A short creature cry, no text card: the minimap pulse shows where.
 audio.creature?.(player.x,player.z,player.x,player.z,'boss');audio.wave?.();
}
/** Which first-burn chest this is (0-based) out of how many: the weapon-case plan needs both. */
function hiveGunPlan(){
 const h=progression.state.hive,config=hiveConfig(h?.operation);if(!h||!config)return null;
 const original=config.rooms.filter(r=>r.nest&&r.start!=='clean'),done=original.filter(r=>{const st=h.rooms[r.id];return st&&!(st.status==='infested'&&st.nest?.gen===0);}).length;
 return {index:Math.max(0,done-1),total:original.length};
}
function hiveNestBurned(id,x,z,{first=false,left=0}={}){
 player.hp=Math.min(player.maxHp,player.hp+8);hud();typeof features!=='undefined'&&features.roomCleared?.();
 // The chest pays the nest back (its HP plus 30% for misses), so ammo tracks what the level asks for:
 // long late operations stay supplied and short early ones no longer overflow to the 300 cap.
 const config=hiveConfig(progression.state.hive?.operation),def=config?.rooms.find(r=>r.id===id),nestHp=first?(def?.nestHp??config?.nestHp??30):(config?.regrowHp??16),ammoUnits=Math.round(nestHp*1.3);
 if(first)openRoomChest({id,label:id.toUpperCase()},{x:x+1.1,z:z+.3},{gunPlan:hiveGunPlan(),ammoUnits});
 else{spawnActionChest(x+1.1,z+.3);chestAmmo(ammoUnits);}
 queueCheckpoint(left?'Nest burned':'Last nest burned');refreshGuidance(true);
}
function hiveHeartOpened(x,z){audio.bossSting?.();chestAmmo(Math.max(CHEST_AMMO_UNITS,progression.state.hive?.heart?.maxHp??60));player.hp=Math.min(player.maxHp,player.hp+25);hud();toast('HEART EXPOSED · SHOOT IT');refreshGuidance(true);}
function hiveHeartDestroyed(x,z){
 if(ended)return;operationStats.kills++;refreshGuidance(true);
 // The Heart is the source: its guard (the Matriarch too) dies with it.
 const guard=`kill.${typeof nestRewardTag==='function'?nestRewardTag(progression.state.hive?.operation??'op','heart'):'hive'}.`;for(const e of enemies)if(e.hp>0&&e.rewardIdentity?.startsWith(guard))damageEnemy(e,e.hp);
 setTimeout(()=>{if(ended||!active)return;queueCheckpoint('Sector departed');commitCheckpoint();end(true);},1400);
}
function hiveMembraneBlocked(x,z){if(time-hiveBlockedAt<2.5)return;hiveBlockedAt=time;toast('HEART SEALED · BURN EVERY NEST');}
/** Room fights send small packs through the vents behind the player (one per room in the first two operations). */
let flankTimer=9,flankPacks=new Map(),flankSerial=0;
function actionFlankPacks(dt){
 if(typeof ACTION_ROOMS==='undefined'||!ACTION_ROOMS||runConfig.operation==='bootcamp'||!active||ended)return;
 const stage=actionStage();
 const zone=progression.state.zones.find(z=>z.status==='active');if(!zone){flankTimer=Math.max(flankTimer,6);return;}
 flankTimer-=dt;if(flankTimer>0)return;flankTimer=Math.max(7,12-stage*.4);
 const done=flankPacks.get(zone.id)??0;if(done>=(stage<3?1:2+Math.min(2,Math.floor(stage/4))))return;
 if(enemies.filter(e=>e.hp>0).length>=22)return;
 const fx=-Math.sin(player.angle),fz=-Math.cos(player.angle);
 const points=skirmishPoints(player,(x,z)=>!solid(x,z,.45),{count:12,min:5,max:8}).filter(p=>((p.x-player.x)*fx+(p.z-player.z)*fz)/Math.max(.1,Math.hypot(p.x-player.x,p.z-player.z))<-.25);
 if(!points.length)return;
 const count=2+(stage>=6?1:0),op=runConfig.operation||'breach',tag=`flank-${op}-${flankSerial++}`.slice(0,40);
 for(let i=0;i<count;i++){const p=points[i%points.length],variant=i===0&&stage>=5?'runner':'normal';const e=spawnEnemy(p.x,p.z,variant,{rewardIdentity:`kill.${tag}.${i}`});if(e){e.alerted=true;e.spawnDelay=1+i*.15;}}
 flankPacks.set(zone.id,done+1);audio.creature?.(points[0].x,points[0].z,player.x,player.z,'runner');toast('VENT · BEHIND YOU');
}
/** Hive-infected machines: a fixed puzzle burns the goo in its room and cracks the Heart's shield. */
function hiveMachineFixed(){if(typeof hiveWorld==='undefined'||!hiveWorld?.active())return;const out=hiveWorld.fixMachine(player.x,player.z);if(out?.heart)toast(out.goo?'HEART SHIELD CRACKED · GOO BURNED':'HEART SHIELD CRACKED');}
function actionBonusFlags(){const op=runConfig.operation;
 // Hive Spread outside Breach: every route puzzle or errand you still finish opens a bonus chest.
 if(op!=='breach'&&typeof hiveWorld!=='undefined'&&hiveWorld?.active()){const st=progression.state,flags={};for(const [k,v] of Object.entries(st.operationTasks??{}))if(typeof v==='boolean')flags[k.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,30)]=v;for(const k of ['power','valves','archive'])if(st[k])flags[k]=!!st[k].solved;flags.plate=!!puzzle.solved;return flags;}
if(!BONUS_PUZZLES[op]||!puzzlesOptional(op))return {};return {plate:!!puzzle.solved,archive:!!progression.state.archive?.solved,relay:!!progression.state.relay?.completed};}
/** During a fight only the messages that matter get through; routine chatter is dropped. */
function actionQuiet(message){
 if(typeof ACTION_ROOMS==='undefined'||!ACTION_ROOMS)return false;const text=String(message??'');
 if(/HOSTILES INCOMING|EXITS SEALED|REINFORCEMENTS INCOMING|ELIMINATED|^NOT READY$|^ACCEPTED$|MATRIARCH INCOMING/.test(text))return true;
 if(document.body.classList.contains('in-fight')&&!/^(PERK|BONUS|CHEST|NO |LOW |ZONE HELD|EXIT REACHED|CONSOLE|ELITE|HEART)/.test(text))return true;
 return false;
}
const chestGeometry=new THREE.BoxGeometry(1,1,1);
function spawnActionChest(x,z,{bonus=false}={}){
 const group=new THREE.Group();group.position.set(x,stairHeightAt(x,z),z);
 const wood=new THREE.MeshStandardMaterial({color:bonus?0x2f5f86:0x6b4a1e,roughness:.7}),gold=new THREE.MeshStandardMaterial({color:0xffc400,emissive:0x5a4300,roughness:.4});
 const base=new THREE.Mesh(chestGeometry,wood);base.scale.set(.9,.45,.6);base.position.y=.23;group.add(base);
 const band=new THREE.Mesh(chestGeometry,gold);band.scale.set(.92,.08,.62);band.position.y=.4;group.add(band);
 const hinge=new THREE.Group();hinge.position.set(0,.45,-.3);group.add(hinge);
 const lid=new THREE.Mesh(chestGeometry,wood);lid.scale.set(.9,.2,.6);lid.position.set(0,.1,.3);hinge.add(lid);
 const glow=new THREE.Mesh(new THREE.RingGeometry(.55,.95,32),new THREE.MeshBasicMaterial({color:0xffc400,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}));glow.rotation.x=-Math.PI/2;glow.position.y=.04;group.add(glow);
 const sparks=[];for(let i=0;i<14;i++){const spark=new THREE.Mesh(chestGeometry,gold);spark.scale.setScalar(.09);spark.position.set(0,.5,0);const a=i/14*Math.PI*2;spark.userData.v=new THREE.Vector3(Math.cos(a)*1.6,3.2+(i%3)*.6,Math.sin(a)*1.6);group.add(spark);sparks.push(spark);}
 group.scale.setScalar(.2);scene.add(group);
 const chest={group,hinge,glow,sparks,t:0};actionChests.push(chest);audio.pickup?.();return chest;
}
function updateActionChests(dt){
 for(let i=actionChests.length-1;i>=0;i--){const c=actionChests[i];c.t+=dt;
  c.group.scale.setScalar(Math.min(1.25,.2+c.t*5)-(c.t>.18?Math.min(.25,(c.t-.18)*2):0));
  c.hinge.rotation.x=-Math.min(1.9,Math.max(0,c.t-.15)*7);c.glow.material.opacity=Math.max(0,.8-c.t*.25);c.glow.scale.setScalar(1+c.t*.8);
  for(const s of c.sparks){s.userData.v.y-=9.8*dt;s.position.addScaledVector(s.userData.v,dt);if(s.position.y<.05){s.position.y=.05;s.userData.v.set(0,0,0);}s.visible=c.t<1.6;}
  if(c.t>6){scene.remove(c.group);c.glow.geometry.dispose();actionChests.splice(i,1);}}
}
/** Coins fly from a world point to the coin counter. Purely visual; the wallet updates separately. */
function flyCoins(x,z,amount){
 const target=$('#credits')?.getBoundingClientRect?.();if(!target||typeof document==='undefined')return;
 const v=new THREE.Vector3(x,.8,z).project(camera),rect=renderer.domElement.getBoundingClientRect(),sx=rect.left+(v.x+1)/2*rect.width,sy=rect.top+(1-v.y)/2*rect.height;
 const tx=target.left+target.width*.3,ty=target.top+target.height/2,count=Math.max(5,Math.min(14,Math.round(amount/3)));
 const reduced=!!menu?.settings.reducedEffects;
 for(let i=0;i<count;i++){const coin=document.createElement('i');coin.className='coin-fly';coin.style.left=sx+'px';coin.style.top=sy+'px';document.body.append(coin);
  const spread=(i-count/2)*9,delay=reduced?0:i*45;
  const run=coin.animate?.([{transform:'translate(-50%,-50%) scale(.6)',opacity:1},{transform:`translate(calc(-50% + ${spread}px),calc(-50% - 60px)) scale(1.2)`,opacity:1,offset:.35},{transform:`translate(calc(-50% + ${tx-sx}px),calc(-50% + ${ty-sy}px)) scale(.7)`,opacity:.9}],{duration:reduced?300:820,delay,easing:'cubic-bezier(.3,.7,.4,1)',fill:'forwards'});
  if(run)run.onfinish=()=>{coin.remove();};else setTimeout(()=>coin.remove(),900);}
 const label=document.createElement('b');label.className='coin-gain';label.textContent='+'+amount;label.style.left=sx+'px';label.style.top=(sy-24)+'px';document.body.append(label);setTimeout(()=>label.remove(),1300);
 setTimeout(()=>{const node=$('#credits');node?.classList.add('coin-bump');setTimeout(()=>node?.classList.remove('coin-bump'),450);},reduced?300:900);
}
function payChest(id,x,z){
 if(runConfig.daily||runConfig.operation==='bootcamp')return;
 void campaignProfile.claimCashReward(id).then(result=>{if(result?.ok&&result.amount>0){flyCoins(x,z,result.amount);setTimeout(()=>{hud();persistCampaignProfile();},900);}}).catch(()=>{});
}
/** A cleared room bursts a chest open, pays its coins once, then offers the perk pick. */
/** Chests also hold ammo (two carbine magazines' worth of damage, the same for every gun), so a bigger room never strands you. */
function chestAmmo(units=CHEST_AMMO_UNITS){const gun=weapons.rifle;if(!gun)return;gun.reserve=Math.min(300,(gun.reserve??0)+roundsWorth(gun,units));hud();}
/**
 * Empty-gun safety net: with every gun dry (magazines and reserves) and no ammo lying close,
 * a small supply drops beside you after a few seconds. Nests, the Heart and fights that have run
 * out of roaches to loot can then never strand a run. One drop per 20 s at most.
 */
var dryTimer=0,dryCooldown=0;
function updateEmptyGunSupply(dt){
 dryCooldown=Math.max(0,dryCooldown-dt);
 const rounds=gun=>{const w=weapons[gun];if(!w)return 0;return Math.max(0,Number(selected===gun?player.ammo:w.ammo)||0)+Math.max(0,Number(w.reserve)||0);};
 const dry=rounds('rifle')===0&&rounds('pistol')===0&&!loot.drops.some(d=>d.kind==='ammo'&&Math.hypot(d.x-player.x,d.z-player.z)<12);
 if(!dry||reload>0){dryTimer=0;return;}
 dryTimer+=dt;if(dryTimer<4||dryCooldown>0)return;
 for(let a=0;a<12;a++){const x=player.x+Math.cos(a*.52)*1.6,z=player.z+Math.sin(a*.52)*1.6;if(solid(x,z,.35)||!los(player.x,player.z,x,z))continue;
  dropSupplyCache(loot,x,z,{rifle:roundsWorth(weapons.rifle,40*(rules.pickupScale>0&&rules.pickupScale<1?rules.pickupScale:1)),pistol:6});
  dryTimer=0;dryCooldown=20;toast('EMERGENCY AMMO DROPPED · GRAB IT');return;}
}
/** Field weapon cases: step on one and a "Swap guns?" card shows both guns before anything changes. */
const weaponCases=[];let weaponCaseArt=null;
function hazardStripeTexture(){const c=document.createElement('canvas');c.width=128;c.height=16;const g=c.getContext('2d');g.fillStyle='#ffc400';g.fillRect(0,0,128,16);g.fillStyle='#0d0d0c';for(let x=-16;x<144;x+=16){g.beginPath();g.moveTo(x,16);g.lineTo(x+8,16);g.lineTo(x+16,0);g.lineTo(x+8,0);g.closePath();g.fill();}const t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;return t;}
function caseArt(){if(weaponCaseArt)return weaponCaseArt;const stripes=hazardStripeTexture(),ringStripes=stripes.clone();ringStripes.repeat.set(6,1);ringStripes.needsUpdate=true;stripes.repeat.set(1.5,1);
 weaponCaseArt={body:new THREE.MeshStandardMaterial({color:0x151513,roughness:.62,metalness:.35}),yellow:new THREE.MeshStandardMaterial({color:0xffc400,roughness:.45,metalness:.2,emissive:0x3a2c00}),stripe:new THREE.MeshStandardMaterial({map:stripes,roughness:.5,emissive:0xffffff,emissiveMap:stripes,emissiveIntensity:.18}),ring:new THREE.MeshBasicMaterial({map:ringStripes,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}),shadow:new THREE.MeshBasicMaterial({color:0x020605,transparent:true,opacity:.35,depthWrite:false})};return weaponCaseArt;}
function spawnWeaponCase(x,z,id,{state=null,declined=false,quiet=false}={}){const g=fieldGun(id);if(!g||solid(x,z,.3))return;const art=caseArt(),group=new THREE.Group();
 const add=(geo,mat,px,py,pz,parent=group)=>{const m=new THREE.Mesh(geo,mat);m.position.set(px,py,pz);m.castShadow=mat!==art.ring&&mat!==art.shadow;m.receiveShadow=true;parent.add(m);return m;};
 const shadow=add(new THREE.CircleGeometry(.62,24),art.shadow,0,.012,0);shadow.rotation.x=-Math.PI/2;
 const ring=add(new THREE.RingGeometry(.66,.8,40,1),art.ring,0,.03,0);ring.rotation.x=-Math.PI/2;
 const spin=new THREE.Group();group.add(spin);
 // A black hard case with a yellow lid band, hazard-stripe sides and the actual gun resting on top.
 add(new THREE.BoxGeometry(.98,.26,.5),art.body,0,.14,0,spin);add(new THREE.BoxGeometry(1.0,.06,.52),art.yellow,0,.3,0,spin);
 for(const side of [-1,1]){const band=add(new THREE.PlaneGeometry(.94,.1),art.stripe,0,.15,side*.252,spin);if(side<0)band.rotation.y=Math.PI;}
 for(const sx of [-.4,.4])add(new THREE.BoxGeometry(.07,.05,.06),art.yellow,sx,.21,.27,spin);
 try{const gun=weapon(g.model);gun.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(gun),size=box.getSize(new THREE.Vector3());const scale=.86/Math.max(.01,size.x,size.z);gun.scale.multiplyScalar(scale);gun.rotation.y=Math.abs(size.z)>Math.abs(size.x)?Math.PI/2:0;gun.updateMatrixWorld(true);const b2=new THREE.Box3().setFromObject(gun);gun.position.y+=.33-b2.min.y;gun.traverse(o=>{if(o.isMesh)o.castShadow=true;});spin.add(gun);}catch{}
 group.position.set(x,0,z);scene.add(group);weaponCases.push({x,z,id,group,spin,ring,state,declined});if(!quiet)toast(`WEAPON CASE · ${g.name.toUpperCase()}`);}
function removeWeaponCase(c){const i=weaponCases.indexOf(c);if(i<0)return false;weaponCases.splice(i,1);scene.remove(c.group);c.group.traverse(o=>{if(o.isMesh&&o.geometry)o.geometry.dispose();});return true;}
function updateWeaponCases(){const pulse=.6+.3*Math.sin((typeof time==='number'?time:0)*4);for(let i=weaponCases.length-1;i>=0;i--){const c=weaponCases[i];c.group.visible=visible(c.x,c.z);c.spin.rotation.y+=.012;c.ring.material.opacity=pulse;const d=Math.hypot(player.x-c.x,player.z-c.z);if(d>1.5)c.declined=false;if(d<.9&&!c.declined&&!(typeof gunSwap!=='undefined'&&gunSwap?.isOpen()))offerWeaponCase(c);}}
function offerWeaponCase(c){const next=fieldGun(c.id);if(!next)return;if(typeof gunSwap==='undefined'||!gunSwap){takeWeaponCase(c);return;}
 const p=weapons.pistol;const current={name:p.name,model:equippedModelType('pistol'),baseDamage:p.baseDamage??p.damage,pellets:p.pellets??1,interval:p.interval,capacity:p.capacity,field:p.kit==='field'};
 burstFire?.cancel?.();shooting=false;keys.clear();touchControls?.reset();gunSwap.open(current,{name:next.name.toUpperCase(),model:next.model,baseDamage:next.baseDamage,pellets:next.pellets??1,interval:next.interval,capacity:next.capacity},c);}
function takeWeaponCase(c){if(!c||!removeWeaponCase(c))return;if(selected==='pistol')weapons.pistol.ammo=player.ammo;const p=weapons.pistol,old=p.kit==='field'&&p.fieldId?{id:p.fieldId,state:{ammo:p.ammo,reserve:p.reserve}}:null;
 equipFieldGun(c.id,c.state);if(old)spawnWeaponCase(player.x,player.z,old.id,{state:old.state,declined:true,quiet:true});}
function keepWeaponCase(c){if(!c)return;c.declined=true;toast('KEPT YOUR GUN · CASE STAYS ON THE FLOOR');}
function equipFieldGun(id,state=null,{quiet=false}={}){const g=fieldGun(id);if(!g)return false;const dmg=(typeof operatorBonuses==='function'?operatorBonuses().damageMultiplier:1);Object.assign(weapons.pistol,{name:g.name.toUpperCase(),kit:'field',fieldId:id,model:g.model,baseCapacity:g.capacity,capacity:g.capacity,ammo:state?.ammo??g.capacity,reserve:state?.reserve??g.reserve,reload:g.reload,baseReload:g.reload,interval:g.interval,baseDamage:g.baseDamage,damage:g.baseDamage*dmg,range:g.range,stagger:g.stagger??0,pellets:g.pellets??1,spread:g.spread??0,burstCount:g.burstCount??1,burstInterval:g.burstInterval??.075,pierce:g.pierce??1,pierceMultiplier:g.pierceMultiplier??.6,explosive:g.explosive??null});if(quiet)return true;audio.pickup();equip('pistol');if(selected==='pistol'){player.ammo=weapons.pistol.ammo;reload=0;}refreshPlayerWeapon?.();hud();toast(`FIELD WEAPON · ${g.name.toUpperCase()} · SWAP TO CHANGE GUNS`);return true;}
/** Puzzle locks can be forced: hold Interact at the door for 5 s while an alarm wave comes. */
let overrideTimer=0,overrideDoor=null,overrideAlarm=false;
function updateLockOverride(dt){
 const door=nearbyDoor(),touch=touchControls?.getState(),pad=typeof gamepad!=='undefined'?gamepad?.state:null,holding=keys.has(bindings().interact)||touch?.interactHeld||pad?.buttons?.X;
 if(!door||!progression.overridableLock?.(door)){if(overrideTimer>0)$('#hud-status').textContent='';overrideTimer=0;overrideDoor=null;overrideAlarm=false;return;}
 if(!holding){if(overrideTimer>0)toast('OVERRIDE PAUSED · HOLD INTERACT TO KEEP FORCING THE LOCK');overrideTimer=Math.max(0,overrideTimer-dt*.5);return;}
 if(overrideDoor!==door){overrideDoor=door;overrideTimer=0;overrideAlarm=false;}
 if(!overrideAlarm){overrideAlarm=true;audio.wave();toast('FORCING THE LOCK · ALARM · HOLD ON');const pts=skirmishPoints(player,(x,z)=>!solid(x,z,.45),{count:6,min:5,max:9}),tag=`override-${runConfig.operation||'op'}-${doors.indexOf(door)}`.slice(0,40);pts.forEach((p,i)=>{const e=spawnEnemy(p.x,p.z,i%3===2?'runner':'normal',{rewardIdentity:`kill.${tag}.${i}`});if(e){e.alerted=true;e.spawnDelay=.5+i*.15;}});}
 overrideTimer+=dt;const pct=Math.min(100,Math.round(overrideTimer/5*100));$('#hud-status').textContent=`Forcing lock ${pct}%`;if(Math.floor(overrideTimer*2)!==Math.floor((overrideTimer-dt)*2))toast(`FORCING LOCK · ${pct}%`);
 if(overrideTimer>=5&&progression.overrideLock(door)){overrideTimer=0;overrideDoor=null;audio.puzzle(true);toast('LOCK FORCED · THE PUZZLE IS BYPASSED');queueCheckpoint('Lock forced');refreshGuidance(true);}
}
function openRoomChest(zone,at=null,{perk=true,gunPlan=null,ammoUnits=CHEST_AMMO_UNITS}={}){
 const x=at?at.x:player.x+.9,z=at?at.z:player.z+.4;spawnActionChest(x,z);chestAmmo(ammoUnits);
 if(runConfig.operation==='bootcamp')return;
 payChest(chestRewardId(runConfig.operation,zone.id),x,z);
 {const gunId=runConfig.daily?null:fieldGunDrop(progression.state.runSeed,zone.id,{exclude:[weapons.rifle.id,weapons.pistol.fieldId].filter(Boolean),stage:actionStage(),plan:gunPlan});if(gunId)spawnWeaponCase(x+1.3,z+.2,gunId);}
 if(perk)setTimeout(()=>{if(!ended&&active&&typeof offerRunPerk==='function')offerRunPerk(zone);},850);
}
/** Optional puzzle solved: bonus chest with coins and a free perk. */
function openBonusChest(key){
 const x=player.x+.9,z=player.z+.4;spawnActionChest(x,z,{bonus:true});chestAmmo();toast('BONUS CHEST');
 payChest(bonusRewardId(runConfig.operation,key),x,z);
 setTimeout(()=>{if(ended||!active||runConfig.daily||!perkPicker||typeof runPerks==='undefined')return;const options=runPerks.offer(progression.state.runSeed,'bonus-'+key);if(options.length){burstFire.cancel();shooting=false;perkPicker.open(options);}},850);
}
/** Result screen: rewards up front, one big button. */
function actionResultRewards(win,result){
 if(typeof ACTION_ROOMS==='undefined'||!ACTION_ROOMS)return;
 const panel=$('#overlay .result-panel');if(!panel)return;panel.classList.add('result-action-rooms');
 const box=document.createElement('section');box.className='result-rewards'+(win?' is-win':' is-loss');
 const coins=()=>Math.max(0,economy.state.credits-actionRun.credits),xp=Math.max(0,currentPlayerXP()-actionRun.xp),level=(({rank,xp,next,max})=>({level:rank,xp,next,max}))(rankFromXP(currentPlayerXP()));
 const stat=(cls,icon,value,label)=>{const item=document.createElement('div');item.className='reward-stat '+cls;item.innerHTML=`<span class="reward-icon" aria-hidden="true">${icon}</span><b>${value}</b><small>${label}</small>`;return item;};
 if(win){const stars=runStars({win,hpFraction:player.maxHp?player.hp/player.maxHp:0,elapsed:result.elapsed,par:{bootcamp:90,breach:240}[runConfig.operation]??360});const row=document.createElement('div');row.className='result-stars';row.setAttribute('aria-label',`${stars} of 3 stars`);for(let i=0;i<3;i++){const star=document.createElement('span');star.textContent='★';star.className=i<stars?'on':'off';star.style.animationDelay=(.15+i*.18)+'s';row.append(star);}box.append(row);}
 const grid=document.createElement('div');grid.className='reward-grid';
 const coinStat=stat('reward-coins','●','+0','coins');grid.append(coinStat);
 if(win)grid.append(stat('reward-xp','▲','+'+xp,'XP'));
 grid.append(stat('reward-kills','✖',String(result.kills),'kills'),stat('reward-time','◷',formatDuration(result.elapsed),'time'));
 box.append(grid);
 if(win){const bar=document.createElement('div');bar.className='reward-rank';bar.innerHTML=`<span>RANK ${level.level}</span><i><em style="width:${level.max?100:Math.round(100*level.xp/Math.max(1,level.next))}%"></em></i><small>${level.max?'MAX':`${level.xp} / ${level.next} XP`}</small>`;box.append(bar);}
 $('#result-context')?.after(box);
 // Count the coins up, and keep counting while late payouts (first-clear contract) land.
 const value=coinStat.querySelector('b');let shown=0,started=performance.now();
 const step=()=>{if(!value.isConnected)return;const want=coins();if(shown<want)shown=Math.min(want,shown+Math.max(1,Math.ceil((want-shown)/8)));value.textContent='+'+shown;if(performance.now()-started<4000)requestAnimationFrame(step);};requestAnimationFrame(step);
 // One big button: Next on a win, Retry on a loss. Everything else is small.
 const actions=$('#result-actions');if(!actions)return;
 if(!win){const retry=$('#restart-checkpoint')??$('#again');if(retry){retry.textContent=retry.id==='restart-checkpoint'?'Retry from checkpoint':'Restart operation';actions.prepend(retry);for(const button of actions.querySelectorAll('button'))button.classList.toggle('result-primary',button===retry);retry.focus?.();}}
 else{const primary=actions.querySelector('.result-primary');if(primary){actions.prepend(primary);primary.focus?.();}}
 actions.classList.add('result-actions-big');
 // The button sits right under the rewards; story and unlock notes follow below it.
 box.after(actions);
}
// Gamepad: polled every frame. In a run its buttons map to game actions; in menus they move focus.
const gamepad=createGamepadInput({
 onAction:action=>{if(action==='grenadeEnd'){if(isRunning())releaseGrenadeCharge();else cancelGrenadeCharge();return;}if(!isRunning())return;if(action==='dodge')dodge();if(action==='reload')beginReload();if(action==='weapon')equip(selected==='rifle'?'pistol':'rifle');if(action==='grenade')beginGrenadeCharge();if(action==='ability')useFieldAbility();if(action==='medkit')useMedkit();if(action==='knife')knifeStrike();if(action==='map')toggleMap();if(action==='pause')pauseRun();if(action==='interact')beginInteraction();if(action==='interactEnd')releaseCrateGrab(puzzle);},
 onMenu:kind=>{const target=document.activeElement&&document.activeElement!==document.body?document.activeElement:document;if(kind==='press'){if(document.activeElement?.click&&document.activeElement!==document.body)document.activeElement.click();else document.querySelector('#overlay button,.game-menu button')?.focus();return;}const key=kind==='back'||kind==='start'?'Escape':kind;const before=document.activeElement;target.dispatchEvent(new KeyboardEvent('keydown',{key,code:key,bubbles:true,cancelable:true}));if(kind.startsWith('Arrow')&&document.activeElement===before){const list=[...document.querySelectorAll('#overlay button:not([disabled]),#overlay input,#overlay select,#overlay a[href]')].filter(e=>e.offsetParent!==null);if(!list.length)return;const i=list.indexOf(document.activeElement),step=kind==='ArrowUp'||kind==='ArrowLeft'?-1:1;const next=list[i<0?0:(i+step+list.length)%list.length];next.focus();next.scrollIntoView?.({block:'nearest'});}}
});
let last=performance.now(),lastPausedRender=0;
/** Frame cap: 60 on phones by default (120 Hz screens otherwise double the battery cost), 30 for battery saving. */
function frameCap(){const v=menu?.settings.fpsCap??'auto';return v==='30'?30:v==='60'?60:v==='off'?0:COARSE_POINTER?60:0;}
renderer.setAnimationLoop(()=>{
 {const cap=frameCap();if(cap&&performance.now()-last<1000/cap-2)return;}
 const now=performance.now(),elapsed=Math.max(0,(now-last)/1000);last=now;if(renderGovernor){const step=renderGovernor.sample(elapsed*1000,{running:isRunning()&&!document.hidden,cap:frameCap()||60});if(step){if(!step.propShadows)dropPropShadows();resize();}}gamepad.poll(elapsed,{inRun:isRunning()&&!menu?.isOpen?.()});
 const dt=Math.min(elapsed,.1);if(liftTransfer.active&&active&&!paused&&!mapOpen&&!helpOpen&&!menu?.isOpen()){if(liftTransfer.update(dt,player)){touchControls?.reset();keys.clear();shooting=false;updateFog();audio.door(false);$('#hud-status').textContent='Service lift arrived';}liftCurtain.style.opacity=liftTransfer.active?String(Math.sin(liftTransfer.progress*Math.PI)*.9):'0';}else liftCurtain.style.opacity='0';let running=isRunning();if(running)time+=dt;audio.setPaused(!running);if(end.beating&&!ended){keys.clear();shooting=false;}slowMo=Math.max(0,slowMo-elapsed);const timeScale=(end.beating&&!ended?.25:slowMo>0?.4:1)*updateGrenadeFocus(running,elapsed);simulation.advance(running?gameFeel.consume(elapsed)*timeScale:elapsed,simulate,running);running=isRunning();if(!running&&!liftTransfer.active&&!doorHint?.isActive()&&now-lastPausedRender<250)return;if(!running)lastPausedRender=now;const hintFocus=doorHint?.update(dt,player);

 transitArt.userData.update(liftTransfer.linkId);
 for(const d of doors){d.group.visible=!d.open||d.slide<.92;d.group.position.set(d.x+(d.axis==='x'?d.slide*3:0),0,d.z+(d.axis==='z'?d.slide*3:0));if(d!==doors[0])d.status.material.color.set(d.progressLocked?0xff3b26:0x7bd88f);}
 const cameraButton=$('#replay-guidance');cameraButton.hidden=!active||ended||!!menu?.isOpen();cameraButton.disabled=guidanceBusy||!!doorHint?.isActive();cameraButton.classList.toggle('unaffordable',economy.state.credits<GUIDANCE_COST);
 salvageArt.update();const explorationFrame=explorationEvents.update(dt,{player,operation:runConfig.operation,visible,enabled:running});explorationArt.update(explorationFrame.active);if(explorationFrame.started.length)queueCheckpoint('Service recess discovered');
 const nearest=isRunning()?nearbyDoor():null;const cashCache=isRunning()?nearbySalvage():null;const devicePrompt=cashCache?`E · SALVAGE · ${cashCache.amount} coins`:isRunning()?progression.getPrompt(player):null;const sectorExit=runConfig.operation?campaignOperationExit(runConfig.operation):null,exitReady=!!sectorExit&&campaignOperationObjectivesComplete(runConfig.operation,{player,progression});missionPoints.exit=runConfig.operation?(exitReady?sectorExit:null):{x:92,z:60};missionPoints.intel=runConfig.operation&&runConfig.operation!=='nest'?null:{x:93,z:7};sectorExitMarker.visible=exitReady&&visible(sectorExit.x,sectorExit.z);if(exitReady)sectorExitMarker.position.set(sectorExit.x,.06,sectorExit.z);const exitPrompt=isRunning()&&exitReady&&Math.hypot(player.x-sectorExit.x,player.z-sectorExit.z)<=1.4?(runConfig.operation==='nest'?'E · EVACUATE':'E · LEAVE SECTOR'):null;const cratePrompt=isRunning()?(puzzle.grabbed!=null?'E · RELEASE TO LET GO':nearestPullableCrate(puzzle,player,(x,z,r)=>solid(x,z,r,true))?'E · HOLD TO GRAB CRATE':null):null;$('#interact').textContent=(exitPrompt||cratePrompt||(isRunning()&&!combatIsActive(player,enemies,progression.state.zones)&&liftTransfer.nearby(player,runConfig.operation)?'E · RIDE LIFT':null)||devicePrompt||(nearest?(nearest.progressLocked?(progression.overridableLock?.(nearest)?'HOLD E · FORCE THE LOCK (ALARM)':'E · LOCKED'):nearest.needsPower&&!nearest.unlocked?'E · LOCKED · NO POWER':`E · ${nearest.open?'CLOSE':'OPEN'} DOOR`):'')).replace(/^E · /,formatKey(bindings().interact)+' · ');
 touchControls?.setInteractAvailable($('#interact').textContent);
 for(const mesh of [playerMesh]){if(!paused)mesh.userData.flashTime=Math.max(0,mesh.userData.flashTime-dt);mesh.userData.flash.visible=mesh.userData.flashTime>0;}
 const stairHeight=stairHeightAt(player.x,player.z);playerMesh.position.set(player.x,stairHeight,player.z);playerMesh.rotation.y=player.angle;{const rolling=dodgeRoll.rolling;playerMesh.scale.set(rolling?1.12:1,rolling?.72:1,rolling?1.12:1);ring.material.color.setHex(dodgeRoll.invulnerable?0xffffff:0xffc400);}if(isRunning()){animateSoldier(playerMesh,active?dt:0,reload>0?{progress:1-reload/reloadDuration(),type:equippedModelType()}:false);for(const e of enemies)if(e.hp>0&&e.mesh.visible)animateRoach(e.mesh,active?dt:0);}combatEffects.update(running?dt:0);explosions.update(running?dt:0);gameFeel.update(running?dt:0);if(running)gameFeel.pulse(dt,{hpRatio:player.hp/Math.max(1,player.maxHp),combat:combatIsActive(player,enemies,progression.state.zones)});moodLighting.update(running?dt:0,{x:player.x,z:player.z,floor:stairHeight});if(runConfig.daily)moodLighting.setBlackout(runDailyTwist()==='blackout'&&!ended?blackoutLevel(operationStats.elapsed,!!menu?.settings.reducedEffects):1);updateProgressionArt(time);ring.material.color.set(player.hurtGrace>0?0xff3b26:fieldAbility.active?.id==='guard'?0xf6f4ee:fieldAbility.active?.id==='escape'?0xffffff:0xffc400);ring.position.set(player.x,stairHeight+.05,player.z);if(hintFocus){focus.x=hintFocus.x;focus.z=hintFocus.z;}else{focus.x+=(player.x-focus.x)*(1-Math.exp(-7*dt));focus.z+=(player.z-focus.z)*(1-Math.exp(-7*dt));}frameCamera(dt);const shake=cameraShake=gameFeel.cameraOffset(running?dt:0);camera.position.set(focus.x+shake.x,40,focus.z+shake.z);camera.lookAt(focus.x+shake.x,0,focus.z+shake.z);camera.updateMatrixWorld();if(aimMode==='keyboard'&&active){const screen=aim.clone().project(camera);$('#crosshair').style.left=THREE.MathUtils.clamp((screen.x+1)*innerWidth/2,16,innerWidth-16)+'px';$('#crosshair').style.top=THREE.MathUtils.clamp((1-screen.y)*innerHeight/2,16,innerHeight-16)+'px';}sun.position.set(player.x-18,35,player.z+3);sun.target.position.set(player.x,0,player.z);if(running)fogTick+=dt;if(running&&fogTick>.07){maybeUpdateFog(fogTick);fogTick=0;}intelMesh.rotation.y=time;for(let i=tracers.length-1;i>=0;i--){tracers[i].life-=dt;if(tracers[i].maxLife)tracers[i].line.material.opacity=.95*Math.max(0,tracers[i].life/tracers[i].maxLife);if(tracers[i].life<=0){scene.remove(tracers[i].line);if(tracers[i].line.geometry!==tracerGeometry)tracers[i].line.geometry.dispose();tracers[i].line.material.dispose();tracers.splice(i,1);}}if(running){lootView.update(loot,visible,time);barrelSystem.update(visible);}renderer.render(scene,camera);
 updateGuideArrow();
});
// Dev jump (localhost only, for bot playtests): ?jump=<room id> starts that room fight at once.
if(/^(127\.0\.0\.1|localhost)$/.test(location.hostname)){const jump=new URLSearchParams(location.search).get('jump');if(jump)setTimeout(()=>{const def=progression.zoneDefinitions().find(d=>d.id===jump);if(!def)return;const c=def.corners??[],cx=c.reduce((a,p)=>a+p[0],0)/Math.max(1,c.length),cz=c.reduce((a,p)=>a+p[1],0)/Math.max(1,c.length);let p={x:cx,z:cz};outer:for(let r=0;r<6;r+=.5)for(let i=0;i<16;i++){const x=cx+Math.cos(i*Math.PI/8)*r,z=cz+Math.sin(i*Math.PI/8)*r;if(!solid(x,z,.4)){p={x,z};break outer;}}player.x=p.x;player.z=p.z;for(const e of enemies)if(e.hp>0&&Math.hypot(e.x-player.x,e.z-player.z)>14){e.hp=0;e.mesh.visible=false;}progression.debugLaunch(jump,player);updateFog();},1500);window.devZones=()=>progression.zoneDefinitions();}
// Daily Breach rewards earned on the throwaway daily profile are paid into the real one here.
if(!DAILY_DAY)for(const id of pendingDailyRewards(browserStorage()))void campaignProfile.claimCashReward(id).then(result=>{if(result?.ok||result?.alreadyClaimed)clearDailyReward(browserStorage(),id);if(result?.ok){hud();toast(`DAILY REWARD · +${result.amount} COINS`);}}).catch(()=>{});
// Phones keep every prop shadow like desktop. Only if the frame-rate governor finds the phone
// struggling do small props stop casting (~1,900 of them double the shadow draw calls).
function dropPropShadows(){const keep=new Set();playerMesh.traverse(o=>keep.add(o));scene.traverse(o=>{if(o.isMesh&&o.castShadow&&!keep.has(o)&&!/wall/.test(o.name))o.castShadow=false;});renderer.shadowMap.needsUpdate=true;}
Object.assign(window,{renderer,scene,gameDebug:{camera,Frustum:THREE.Frustum,equipFieldGun:(...a)=>equipFieldGun(...a),spawnWeaponCase:(...a)=>spawnWeaponCase(...a),player,enemies,map,explored,seenRooms,los,solid,move,updateFog,doors,cover,puzzle,progression,rank:()=>({kit:rankKit(),plate:rankPlate,secondWindUsed,gadgets:rankGadgets?.state??null})}});enemies.forEach(e=>e.mesh.position.set(e.x,0,e.z));updateFog();hud();

function applySettings(settings){if(typeof setRingPalette==='function')setRingPalette(settings?.colorblind?'colorblind':'standard');
 touchControls?.configure(settings.touchControls,{handedness:settings.touchHandedness,size:settings.touchSize});
 renderer.domElement.style.filter=`brightness(${settings.brightness})`;
 renderer.shadowMap.enabled=settings.quality!=='low';const shadowSize=settings.quality==='high'?2048:1024;if(sun.shadow.mapSize.x!==shadowSize){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(shadowSize,shadowSize);renderer.shadowMap.needsUpdate=true;}
 audio.applySettings(settings);fireZones.setReducedEffects(!!settings.reducedEffects);if(typeof gameFeel!=='undefined')gameFeel.applySettings(settings);if(typeof moodLighting!=='undefined')moodLighting.applyQuality(settings.quality,!!settings.reducedEffects);if(typeof explosions!=='undefined')explosions.setDetail?.({low:.5,medium:1,high:1.3}[settings.quality]??1);document.body.classList.toggle('reduced-effects',!!settings.reducedEffects);const fittingScale=settings.hudScale??1;document.documentElement.style.setProperty('--hud-scale',String(fittingScale));if(settings.aimMode==='mouse'||settings.aimMode==='keyboard')aimMode=settings.aimMode;viewHeight=settings.zoom;resize();refreshHelp();$('.map-panel').style.display=settings.showMinimap?'block':'none';
}
function captureSnapshot(){return {
 version:3,fieldAbility:fieldAbility.serialize(),...(typeof runPerks!=='undefined'?{runPerks:runPerks.serialize()}:{}),exploration:explorationEvents.serialize(),replayRewardId,fieldSkill:{...(activeFieldSkillState??fieldSkills.serialize(campaignProgress.completed())),selected:activeFieldSkill},barrels:barrelSystem.serialize(),doorHints:doorHint?.serializeSeen()??[],fireZones:fireZones.serialize(),profileRevision:campaignProfile.state.revision,profilePurchaseRevision:campaignProfile.state.purchaseRevision,loadout:{primary:active&&!ended?(weapons.rifle.id??campaignProfile.state.primary):campaignProfile.state.primary,unlocked:[...campaignProfile.state.unlocked]},stats:{...operationStats},loot:JSON.parse(JSON.stringify(loot)),reserves:{rifle:weapons.rifle.reserve,pistol:weapons.pistol.reserve},economy:economy.serialize(),world:[W,H],config:{...runConfig},player:{x:player.x,z:player.z,hp:player.hp,maxHp:player.maxHp,ammo:player.ammo,intel:player.intel,angle:player.angle,hurtGrace:player.hurtGrace},...(weapons.pistol.kit==='field'&&weapons.pistol.fieldId?{fieldGun:{id:weapons.pistol.fieldId}}:{}),selected,
 magazines:{rifle:selected==='rifle'?player.ammo:weapons.rifle.ammo,pistol:selected==='pistol'?player.ammo:weapons.pistol.ammo},reload,
 enemies:enemies.map(e=>({id:e.id,rewardIdentity:e.rewardIdentity,x:e.x,z:e.z,hp:e.hp,maxHp:e.maxHp,variant:e.variant,facing:Math.atan2(Math.sin(e.mesh?.rotation?.y??e.angle??0),Math.cos(e.mesh?.rotation?.y??e.angle??0)),cooldown:e.cooldown,alerted:e.alerted,spawnDelay:e.spawnDelay,attackWindup:e.attackWindup,staggerTime:e.staggerTime,lootDropped:!!e.lootDropped,encounter:e.encounter,bossMechanic:e.bossMechanic,pulseCooldown:e.pulseCooldown,chargeCooldown:e.chargeCooldown,shriekCooldown:e.shriekCooldown,leapCooldown:e.leapCooldown,spitCooldown:e.spitCooldown,mendCooldown:e.mendCooldown,mendCharges:e.mendCharges,staggerImmunity:e.staggerImmunity,...(e.elite?{elite:true}:{}),...(e.escaped?{escaped:true}:{})})),
 doors:doors.map(d=>({open:d.open,slide:d.slide,unlocked:!!d.unlocked})),
 puzzle:{solved:puzzle.solved,crates:puzzle.crates.map(c=>({x:c.x,z:c.z,seated:c.seated})),plates:puzzle.plates.map(p=>({active:p.active}))},
 progression:progression.serializeState(),explored:[...explored],seenRooms:[...seenRooms],rewardedZones:[...rewardedZones]
};}
function restoreSnapshot(data){burstFire.cancel();if(typeof actionBonusSeen!=='undefined')actionBonusSeen=null;
 if(!validateSnapshot(data))return false;if(typeof DAILY_DAY!=='undefined'&&(data.config.daily??null)!==(DAILY_DAY??null))return false;if(data.world[0]!==W||data.world[1]!==H||data.doors.length!==doors.length)data=upgradeWorldSnapshot(data);
 if(!validateSnapshot(data,{width:W,height:H,doorCount:doors.length,crateCount:puzzle.crates.length,plateCount:puzzle.plates.length,barrelIds:barrelSystem.state.map(b=>b.id)}))return false;
 if(typeof combatEffects!=='undefined')combatEffects.clearFeedback?.();
 if(typeof shotRecovery!=='undefined')shotRecovery.cancel();if(typeof overdriveAbility!=='undefined')overdriveAbility.cancel();if(typeof rankGadgets!=='undefined')rankGadgets?.reset();if(typeof fieldAbility!=='undefined'){fieldAbility.cancel();fieldAbility.restore(data.fieldAbility??{version:1,cooldowns:{escape:0,guard:0,demolition:0}});}
 if(typeof puzzleSettings!=='undefined')puzzleSettings?.close();if(typeof grenadeActions!=='undefined')grenadeActions?.clear();doorHint?.skip();barrelSystem.restore(data.barrels);doorHint?.restoreSeen(data.doorHints??[]);guidanceDoorIndex=data.doorHints?.length?Number(data.doorHints[data.doorHints.length-1].split('|')[0]):null;
 Object.assign(operationStats,createOperationStats(data.stats));
 replayRewardId=typeof data.replayRewardId==='string'&&data.replayRewardId.length<180?data.replayRewardId:null;
 activeFieldSkillState=normalizeFieldSkill(data.fieldSkill,campaignProgress.completed(),currentPlayerXP());activeFieldSkill=activeFieldSkillState.selected;
 Object.assign(runConfig,{operation:null,remix:false},data.config);if(data.config.daily==null&&'daily' in runConfig)runConfig.daily=null;updateOperationEnvironment();rules=difficultyRules[runConfig.difficulty]||difficultyRules.normal;if(runConfig.daily&&typeof dailyRunRules==='function')rules=dailyRunRules(rules,runConfig.daily);campaignProfile.reload();const retainPurchases=campaignProfile.hasPurchasesSince(data);if(!retainPurchases){campaignProfile.restoreLoadout(data.loadout??{});campaignProfile.restoreCheckpointEconomy(data.economy);campaignProfile.state.revision=Math.max(campaignProfile.state.revision,Number(data.profileRevision)||0);}applyPrimaryLoadout();
 const restoredPrimaryAmmo=checkpointPrimaryAmmo(data,weapons.rifle.id??campaignProfile.state.primary,weapons.rifle.capacity);
 Object.assign(player,data.player);if(typeof recoverLiftLanding==='function')recoverLiftLanding(player,runConfig.operation);{const targetHp=(typeof operatorBonuses==='function'?operatorBonuses():{maxHp:100,damageMultiplier:1,moveMultiplier:1}).maxHp;if(!(player.maxHp>0)||player.maxHp!==targetHp){player.hp=Math.min(targetHp,Math.max(0,player.hp/(player.maxHp>0?player.maxHp:100)*targetHp));player.maxHp=targetHp;}}player.hurtGrace=Math.max(0,Math.min(.4,Number(player.hurtGrace)||0));if(!Number.isFinite(player.x)||!Number.isFinite(player.z)||player.x<1||player.z<1||player.x>=W-1||player.z>=H-1)return false;
 if(typeof gameFeel!=='undefined')gameFeel.clear();if(typeof explosions!=='undefined')explosions.clear?.();for(const e of enemies){removeSpawnCue(e);scene.remove(e.mesh);if(e.healthBar)scene.remove(e.healthBar.group);}enemies.length=0;const byId=new Map();nextEnemyId=1;lootView.clear();Object.assign(loot,createLootState(checkpointLoot(data,weapons.rifle.id??campaignProfile.state.primary)));weapons.rifle.reserve=restoredPrimaryAmmo.reserve;if(typeof equipFieldGun==='function'&&typeof fieldGun==='function'){/* A field gun found before the checkpoint comes back with it; one found after it is dropped. */const fid=!runConfig.daily&&typeof data.fieldGun?.id==='string'&&fieldGun(data.fieldGun.id)?data.fieldGun.id:null;if(fid)equipFieldGun(fid,null,{quiet:true});else if(weapons.pistol.kit==='field'){Object.assign(weapons.pistol,{kit:null,fieldId:null,model:undefined,explosive:null,interval:.29,range:22,stagger:.25,spread:0,reload:1.1,capacity:12});applySidearmKit();applyUpgrades();}if(typeof refreshPlayerWeapon==='function')refreshPlayerWeapon();}weapons.pistol.reserve=Math.max(0,Math.min(150,Number(data.reserves?.pistol??60)||0));
 for(const saved of data.enemies){if(!saved.rewardIdentity){const zone=data.progression.zones.find(z=>z.waveIds?.includes(saved.id));const index=zone?.waveIds.indexOf(saved.id);saved.rewardIdentity=zone?`kill.${zone.id}.${Math.max(0,zone.spawned-zone.waveIds.length+index)}`:`kill.static.${Math.max(0,(Number(saved.id?.slice(1))||1)-1)}`;}const base=ROACH_VARIANTS[saved.variant]||ROACH_VARIANTS.normal;const enemy={...base,...saved,maxHp:saved.maxHp??Math.max(saved.hp,encounterStats(base,rules,saved.encounter,saved.variant,{daily:typeof DAILY_DAY!=='undefined'&&!!DAILY_DAY}).hp),speed:encounterStats(base,rules,saved.encounter,saved.variant,{daily:typeof DAILY_DAY!=='undefined'&&!!DAILY_DAY}).speed,biteDamage:encounterStats(base,rules,saved.encounter,saved.variant,{daily:typeof DAILY_DAY!=='undefined'&&!!DAILY_DAY}).biteDamage,behavior:encounterStats(base,rules,saved.encounter,saved.variant,{daily:typeof DAILY_DAY!=='undefined'&&!!DAILY_DAY}).behavior,windupDuration:rules.windupDuration,mesh:saved.hp>0?createRoach(scene,saved.variant):new THREE.Group()};if(saved.variant==='screecher')enemy.shriekCooldown=Math.max(0,Math.min(6,Number.isFinite(saved.shriekCooldown)?saved.shriekCooldown:1));if(saved.variant==='leaper')enemy.leapCooldown=Math.max(0,Math.min(4.8,Number.isFinite(saved.leapCooldown)?saved.leapCooldown:1));if(saved.variant==='charger')enemy.chargeCooldown=Math.max(0,Math.min(4.5,Number.isFinite(saved.chargeCooldown)?saved.chargeCooldown:1));if(saved.variant==='spitter')enemy.spitCooldown=Math.max(0,Math.min(5,Number.isFinite(saved.spitCooldown)?saved.spitCooldown:1));if(saved.variant==='mender'){enemy.mendCooldown=Math.max(0,Math.min(6,Number.isFinite(saved.mendCooldown)?saved.mendCooldown:1));enemy.mendCharges=Math.max(0,Math.min(3,Number.isFinite(saved.mendCharges)?Math.floor(saved.mendCharges):3));}enemy.spitWindup=0;enemy.mendWindup=0;enemy.chargeWindup=0;enemy.chargeRemaining=0;enemy.shriekWindup=0;enemy.leapWindup=0;enemy.leapRemaining=0;enemy.pulseWindup=0;enemy.attackWindup=Math.max(0,Number(enemy.attackWindup)||0);enemy.staggerTime=Math.max(0,Number(enemy.staggerTime)||0);if(enemy.mesh.rotation)enemy.mesh.rotation.y=Number.isFinite(saved.facing)?saved.facing:Math.atan2(player.x-enemy.x,player.z-enemy.z)+Math.PI;enemy.mesh.position.set(enemy.x,0,enemy.z);enemy.mesh.visible=false;if(enemy.elite&&enemy.hp>0&&enemy.mesh?.scale)enemy.mesh.scale.multiplyScalar(1.3);attachEnemyHealthBar(scene,enemy);enemies.push(enemy);byId.set(enemy.id,enemy);nextEnemyId=Math.max(nextEnemyId,(Number(enemy.id?.slice(1))||0)+1);}
 if(!progression.restoreState(data.progression,byId))return false;if((progression.state.daily?.day??null)!==(runConfig.daily??null))return false;progression.state.mission=runConfig.mission;runConfig.remix=!!progression.state.remix;for(const zone of progression.state.zones)for(const enemy of zone.wave){enemy.encounter=zone.id;if(zone.id==='nest'&&enemy.variant==='boss'){enemy.bossMechanic='pulse';enemy.pulseCooldown=Math.max(2,Number(enemy.pulseCooldown)||0);}enemy.pulseWindup=0;}for(const zone of data.progression.zones)if(zone.status==='cleared'&&!zone.waveRewardIds)for(let i=0;i<(zone.total??zone.spawned);i++)campaignProfile.queueEnemyReward(`kill.${zone.id}.${i}`,'paid').catch(()=>{});for(const enemy of enemies)if(enemy.hp<=0&&!enemy.rewardIdentity){enemy.rewardIdentity=`kill.static.${Math.max(0,(Number(enemy.id?.slice(1))||1)-1)}`;}for(const enemy of enemies)if(enemy.hp<=0)campaignProfile.queueEnemyReward(enemy.rewardIdentity,'paid').catch(()=>{});fireZones.clear();if(data.fireZones)fireZones.restore(data.fireZones);for(const id of progression.state.logs)campaignProgress.recordLog(id);for(const id of progression.state.artifacts??[])campaignProgress.recordArtifact(id);
 explorationEvents.restore(data.exploration??{version:1,seen:[]});
 if(typeof runPerks!=='undefined'){runPerks.restore(data.runPerks??null);if(typeof combo!=='undefined')combo.reset();if(typeof updatePerkHud==='function'){updatePerkHud();updateComboHud();}if(runPerks.pending.length&&!runConfig.daily)perkPicker?.open(runPerks.pending);else perkPicker?.close();}
 data.doors?.forEach((d,i)=>{if(doors[i])Object.assign(doors[i],d);});
 progression.state.artifacts=[...new Set([...progression.state.artifacts,...campaignProgress.artifacts()])];progression.state.logs=[...new Set([...progression.state.logs,...campaignProgress.researchLogs()])];for(const device of progression.state.devices){if(device.kind==='artifact'||device.kind==='log'){device.active=(device.kind==='artifact'?progression.state.artifacts:progression.state.logs).includes(device.id);device.progress=device.active?1:0;}}progression.refreshLocks();
 if(typeof recoverWorldPosition==='function'){
  recoverWorldPosition(player,{operation:runConfig.operation,blocked:solid,rooms:roomDefs});
  for(const enemy of enemies)if(enemy.hp>0&&recoverWorldPosition(enemy,{operation:runConfig.operation,blocked:solid,radius:enemy.radius??.32}))enemy.mesh.position.set(enemy.x,0,enemy.z);
 }
 puzzle.grabbed=null;puzzle.solved=!!data.puzzle.solved;puzzle.crates.forEach((c,i)=>Object.assign(c,data.puzzle.crates[i]));puzzle.plates.forEach((p,i)=>Object.assign(p,data.puzzle.plates[i]));doors[0].unlocked=puzzle.solved||(typeof ACTION_ROOMS!=='undefined'&&ACTION_ROOMS&&(data.config?.operation??runConfig.operation)==='breach');updatePuzzleArt();
 explored.clear();for(const id of data.explored)if(Number.isInteger(id)&&id>=0&&id<W*H)explored.add(id);seenRooms.clear();data.seenRooms?.forEach(r=>seenRooms.add(r));rewardedZones.clear();data.rewardedZones?.forEach(z=>rewardedZones.add(z));
 for(let i=0;i<W*H;i++)fogPixels[i*4+3]=255;for(const id of explored){const x=id%W,z=Math.floor(id/W);fogPixels[((H-1-z)*W+x)*4+3]=209;}previousVisible=[];
 weapons.rifle.ammo=restoredPrimaryAmmo.loaded;weapons.pistol.ammo=data.magazines?.pistol??12;reload=0;if(data.selected!==selected)equip(data.selected==='pistol'?'pistol':'rifle');weapons.rifle.ammo=restoredPrimaryAmmo.loaded;weapons.pistol.ammo=data.magazines?.pistol??12;weapons.rifle.ammo=Math.min(weapons.rifle.ammo,weapons.rifle.capacity);weapons.pistol.ammo=Math.min(weapons.pistol.ammo,weapons.pistol.capacity);player.ammo=selected==='rifle'&&restoredPrimaryAmmo.changed?restoredPrimaryAmmo.loaded:Math.min(data.player.ammo,weapons[selected].capacity);reload=restoredPrimaryAmmo.changed?0:Math.max(0,Number(data.reload)||0);
 focus.x=player.x;focus.z=player.z;keyboardAim={x:-Math.sin(player.angle),z:-Math.cos(player.angle)};aimMode=menu?.settings.aimMode==='mouse'?'mouse':'keyboard';lastPointer=null;

 if(typeof hiveWorld!=='undefined'&&hiveWorld){hiveWorld.sync();hiveBody();}
 reload=Math.max(0,reload);refreshPlayerWeapon();persistCampaignProfile();refreshGuidance(true);updateFog();hud();if(retainPurchases)queueCheckpoint('Loadout updated');return true;
}
/** Perks carry from one operation into the next until you die or leave to the menu (roguelite run). */
const CARRY_PERKS_KEY='nulldelve.carryPerks.v1';
function carryPerksForward(win){try{const store=compatibleStorage(sessionStorage);if(!win||runConfig.daily||runConfig.mission!=='campaign'||typeof runPerks==='undefined'){store.removeItem(CARRY_PERKS_KEY);return;}const i=CAMPAIGN_OPERATIONS.findIndex(op=>op.id===runConfig.operation),next=CAMPAIGN_OPERATIONS[i+1]?.id;if(!next||!runPerks.owned.length){store.removeItem(CARRY_PERKS_KEY);return;}store.setItem(CARRY_PERKS_KEY,JSON.stringify({next,owned:runPerks.owned}));}catch{}}
function restoreCarriedPerks(){try{const store=compatibleStorage(sessionStorage),carry=JSON.parse(store.getItem(CARRY_PERKS_KEY)||'null');store.removeItem(CARRY_PERKS_KEY);if(!carry||carry.next!==runConfig.operation||runConfig.daily||!Array.isArray(carry.owned))return;if(runPerks.restore({version:1,owned:carry.owned,pending:[],kills:0})){updatePerkHud();toast(`RUN CONTINUES · ${carry.owned.length} PERK${carry.owned.length===1?'':'S'} KEPT`);}}catch{}}
// Rock outcrops: once per run, after deployment, the hive pushes rock up through room floors
// everywhere no prop, device, nest, Heart, exit, door or the player stands.
function placeHiveOutcrops(){
 if(typeof hiveCaverns==='undefined'||!hiveCaverns||hiveCaverns.rock||typeof placeOutcrops!=='function')return;
 const config=hiveConfig(runConfig.operation);if(!config)return;
 const busy=new Uint8Array(W*H),mark=(x,z,pad=1.5)=>{if(!Number.isFinite(x)||!Number.isFinite(z))return;for(let j=Math.floor(z-pad);j<=Math.ceil(z+pad);j++)for(let i=Math.floor(x-pad);i<=Math.ceil(x+pad);i++)if(i>=0&&j>=0&&i<W&&j<H)busy[j*W+i]=1;};
 const small=[];let smallIndex=-1;
 const m=new THREE.Matrix4(),box3=new THREE.Box3(),size=new THREE.Vector3(),centre=new THREE.Vector3(),skip=/^(facility|hospital|freight|cave)-(floor|wall|rock)$/;scene.updateMatrixWorld(true);
 const moving=new Set();for(const e of enemies)e.mesh?.traverse(c=>moving.add(c));playerMesh?.traverse?.(c=>moving.add(c));
 scene.traverse(o=>{if(!o.isMesh||!o.visible||skip.test(o.name)||o===fogOverlay||moving.has(o))return;
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
  const stamp=matrix=>{box3.copy(o.geometry.boundingBox).applyMatrix4(matrix);box3.getSize(size);box3.getCenter(centre);if(size.y<.08||size.x>8||size.z>8||box3.min.y>1.6)return;const span=Math.max(size.x,size.z);if(span<.6){small.push([centre.x,centre.z,o,matrix===o.matrixWorld?-1:smallIndex]);return;}mark(centre.x,centre.z,span/2);};
  if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);if(m.elements[0]===0&&m.elements[5]===0)continue;smallIndex=i;stamp(m.premultiply(o.matrixWorld));}}else stamp(o.matrixWorld);});
 for(const c of cover)mark(c.x,c.z,Math.max(c.w,c.h)/2+.6);
 for(const d of doors)mark(d.x,d.z,2.5);
 for(const d of progression.state.devices??[])mark(d.x,d.z,1.8);
 for(const r of config.rooms)if(r.nest)mark(r.nest[0],r.nest[1],3.5);mark(config.heart.x,config.heart.z,5);
 {const exit=typeof campaignOperationExit==='function'?campaignOperationExit(runConfig.operation):null;if(exit)mark(exit.x,exit.z,3);}
 mark(player.x,player.z,4);
 hiveCaverns.busy=busy;
 const clean=config.rooms.find(r=>r.start==='clean')??config.rooms[0];
 const rock=placeOutcrops({map,width:W,height:H,config,keep:(x,z)=>!!busy[z*W+x],start:solid(player.x,player.z,0)?[clean.x+clean.w/2,clean.z+clean.h/2]:[player.x,player.z]});
 hiveCaverns.rock=rock;addRockTiles(scene,rock,W);
 // Small clutter (cans, papers) under a new rock is simply hidden.
 const zero=new THREE.Matrix4().makeScale(0,0,0);for(const [x,z,o,i] of small)if(rock.has(Math.round(z)*W+Math.round(x))){if(i<0)o.visible=false;else{o.setMatrixAt(i,zero);o.instanceMatrix.needsUpdate=true;}}
}
function startOperation(saveInitial=true){if(!requireAccount())return false;if(typeof placeHiveOutcrops==='function')placeHiveOutcrops();if(saveInitial&&typeof restoreCarriedPerks==='function')restoreCarriedPerks();if(typeof actionRun!=='undefined'&&(saveInitial||!actionRun.started)){actionRun.started=true;actionRun.credits=economy.state.credits;actionRun.xp=currentPlayerXP();}let replayIssue=null;if(saveInitial&&runConfig.daily&&typeof createDailyAttempts==='function')createDailyAttempts(browserStorage()).abandon(runConfig.daily);if(saveInitial&&runConfig.mission==='campaign'&&!runConfig.daily&&runConfig.operation!=='bootcamp'){const attempt=campaignProfile.beginReplayAttempt(runConfig.operation);replayRewardId=attempt.ok?attempt.rewardId:null;if(!attempt.ok&&campaignProgress.completed().includes(runConfig.operation))replayIssue=attempt.message??'Replay payout unavailable for this deployment.';}if(saveInitial)typeof features!=='undefined'&&features.runStarted();if(saveInitial&&typeof runPerks!=='undefined'){runPerks.reset();combo.reset();perkPicker?.close();updatePerkHud();updateComboHud();}if(typeof rankKit==='function'&&typeof rankPlate!=='undefined'){const kit=rankKit();rankPlate=kit.armorPlate;applyRankKit();if(saveInitial){secondWindUsed=false;rankGadgets?.reset();overdriveAbility.cancel();if(kit.bonusGrenades&&!runConfig.daily&&runConfig.operation!=='bootcamp'){economy.state.items.grenade=Math.min(5,economy.state.items.grenade+kit.bonusGrenades);persistCampaignProfile();}}}active=true;ended=false;resumeRun();menu?.hide();renderer.domElement.focus();toast(replayIssue??operationTitle().toUpperCase());if(typeof maybeHiveBriefing==='function')maybeHiveBriefing();if(saveInitial)queueCheckpoint('Operation deployment');if(checkpointPending)commitCheckpoint();if(runConfig.operation!=='bootcamp'&&!(typeof ACTION_ROOMS!=='undefined'&&ACTION_ROOMS))tutorial?.start(player,{touch:!!touchControls?.enabled,eligible:runConfig.mission==='campaign'&&runConfig.operation==='breach'&&!runConfig.daily,returning:campaignProgress.completed().length>0});}
function continueConnectedSector(config){
 if(!canContinueSector(sectorDeparture,config))return false;
 persistCampaignProfile();Object.assign(runConfig,config);sectorDeparture=null;
 if(!deployCampaignOperation(config.operation,{player,puzzle,progression,doors,continuing:true}))return false;
 progression.state.logs=campaignProgress.researchLogs();progression.state.artifacts=campaignProgress.artifacts();
 for(const device of progression.state.devices)if(device.kind==='log'||device.kind==='artifact')device.active=(device.kind==='log'?progression.state.logs:progression.state.artifacts).includes(device.id);
 Object.assign(operationStats,createOperationStats());activeFieldSkill=fieldSkills.selected(campaignProgress.completed());activeFieldSkillState=null;
 applyPrimaryLoadout();shotRecovery.cancel();fieldAbility.cancel();reload=0;progression.refreshLocks();updateOperationEnvironment();focus.x=player.x;focus.z=player.z;updatePuzzleArt();refreshGuidance(true);
 history.replaceState(null,'',restartOperationUrl(location.pathname,runConfig));if(typeof startActionRooms==='function')startActionRooms();startOperation();updateFog();hud();return true;
}
function queueLoad(slot){const snapshot=saveSlots.load(slot);if(snapshot?.config?.daily!=null)throw new Error('Daily Breach runs cannot be loaded from a save slot.');if(!snapshot)throw new Error('This save slot is empty or could not be read.');try{compatibleStorage(sessionStorage).setItem('nulldelve.pendingLoad',JSON.stringify(snapshot));}catch{throw new Error('Browser session storage is unavailable. Enable storage to load this save.');}location.href=location.pathname+'?play=load';return true;}
// How to play: picture manual (lobby "?", pause menu, in-run help) and one-time briefings.
var howToPlay=typeof createHowToPlay==='function'&&typeof document!=='undefined'?createHowToPlay({touch:()=>!!touchControls?.enabled||(typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches),getBindings:()=>bindings(),onReplayTraining:()=>replayBootCamp()}):null;
function openHowToPlay(page='controls',briefing=null){if(!howToPlay)return false;const wasRunning=isRunning();if(wasRunning)pauseRun();return howToPlay.open({page,briefing,onClose:()=>{if(wasRunning&&active&&!ended){resumeRun();menu?.hide();renderer.domElement.focus();}}});}
/** First hive operation: goal, grenade and perks pictures, once per device. */
function maybeHiveBriefing(){if(!howToPlay||runConfig.operation==='bootcamp'||runConfig.daily||!(typeof hiveWorld!=='undefined'&&hiveWorld?.active?.())||!briefingDue(browserStorage(),'hive'))return;setTimeout(()=>{if(!isRunning()||howToPlay.isOpen()||!briefingDue(browserStorage(),'hive'))return;markBriefing(browserStorage(),'hive');openHowToPlay('goal','hive');},1400);}
/** Back at base after a first real operation: Armory, rank, Career, Horde, once per device. */
function maybeBaseBriefing(){if(!howToPlay||(active&&!ended)||!briefingDue(browserStorage(),'base')||!campaignProgress.completed().some(id=>id!=='bootcamp'))return;setTimeout(()=>{if((active&&!ended)||howToPlay.isOpen()||!menu?.isOpen()||!briefingDue(browserStorage(),'base'))return;markBriefing(browserStorage(),'base');howToPlay.open({page:'base',briefing:'base'});},700);}
menu=createGameMenu({overlay:$('#overlay'),onCareer:()=>features.openCareer(),careerBadge:()=>features.claimableCount()??0,hordeBest:()=>features.career?.hordeBest?.()??0,onHorde:()=>{if(!requireAccount())return {ok:false,message:'Finish your operator first.'};persistCampaignProfile();location.href=deploymentUrl({mission:'horde',difficulty:'normal'});return {ok:true};},
 getStatus:()=>({loginRequired:true,linkConflict,xp:currentPlayerXP(),rank:rankFromXP(currentPlayerXP()),rankPicks:{...campaignProfile.state.picks},dailyRun:!!runConfig.daily,cloud:{...cloudSync.getState(),offlineGuest:isOfflineGuest(browserStorage()),requireGoogle:true,checking:!initializeAccount.settled,connectionError:initializeAccount.error},active:active&&!ended,personalBests:readOperationRecords(browserStorage()),persistenceWarning:campaignProfile.isSessionOnly()||campaignProgress.isSessionOnly()||fieldSkills.isSessionOnly()?'Session only':null,completedOperations:campaignProgress.completed(),mutationNotes:mutationNotes.list(),fieldSkill:fieldSkills.selected(campaignProgress.completed()),skillState:fieldSkills.serialize(campaignProgress.completed()),config:{...runConfig},researchLogs:progression.state.devices.filter(d=>d.kind==='log'&&d.active).map(d=>({label:d.label,text:d.text})),slots:saveSlots.list(),checkpoint:(typeof checkpointSlots!=='undefined'?checkpointSlots:saveSlots).checkpointInfo(),daily:dailyStatus(),missionGuidance:currentGuidance().steps??[],armory:{available:isSafeToShop(),reason:'Available at base before deployment.',bindings:bindings(),credits:economy.state.credits,grenadeType:economy.state.grenadeType,offers:economy.getOffers(),weapons:campaignProfile.getWeaponOffers('none'),items:economy.state.items,sidearm:{stats:effectiveFieldStats({damage:weapons.pistol.damage,capacity:weapons.pistol.capacity,reload:weapons.pistol.reload},'none')},shield:economy.state.shield,primary:campaignProfile.state.primary},canContinue:active&&!ended||!!latestSnapshot()}),
 onPrepareOperation:prepareOperation,onAccountAction:accountAction,onDailyPlay:playDaily,onDailyBoard:loadDailyBoard,onMainOpen:()=>{flushDailySubmissions();if(typeof maybeBaseBriefing==='function')maybeBaseBriefing();},onManual:()=>{if(typeof openHowToPlay==='function')openHowToPlay();},canResetCrates:()=>active&&!ended&&!puzzle.solved&&!(typeof hiveWorld!=='undefined'&&hiveWorld?.active()),onResetCrates:()=>{if(!puzzle.solved){resetPressurePuzzle(puzzle,player);updatePuzzleArt();updateFog();toast('CRATES RESET');}resumeRun();},
 onFieldSkill:id=>{if(typeof DAILY_DAY!=='undefined'&&DAILY_DAY)return {ok:false,message:'The Armory is closed during Daily Breach.'};if(!isSafeToShop())return {ok:false,message:"Choose a field skill before deployment."};const result=id.startsWith('learn:')?fieldSkills.learn(id.slice(6),campaignProgress.completed()):fieldSkills.equip(id,campaignProgress.completed());if(result.ok){activeFieldSkill=fieldSkills.selected(campaignProgress.completed());activeFieldSkillState=null;updateDeploymentTransfer();}return result;},
 onRankPick:async(rank,id)=>{if(typeof DAILY_DAY!=='undefined'&&DAILY_DAY)return {ok:false,message:'Rank unlocks are off in Daily Breach.'};if(!isSafeToShop())return {ok:false,message:'Pick your unlock at base before deployment.'};const result=await campaignProfile.purchaseOffer(`rank.${rank}.${id}`);if(result.ok){audio.purchase();applyPrimaryLoadout();applyRankKit();hud();updateDeploymentTransfer();}return result;},
 onRespecFieldSkills:()=>{if(typeof DAILY_DAY!=='undefined'&&DAILY_DAY)return {ok:false,message:'The Armory is closed during Daily Breach.'};if(!isSafeToShop())return {ok:false,message:'Reset training at base before deployment.'};const result=fieldSkills.respec(campaignProgress.completed(),{atBase:true});if(result.ok){activeFieldSkill=fieldSkills.selected(campaignProgress.completed());activeFieldSkillState=null;updateDeploymentTransfer();}return result;},
 onNewGame:config=>{if(!requireAccount())return {ok:false,message:'Sign in with Google and finish your operator first.'};if(config.mission==='campaign'&&config.operation&&!campaignProgress.isUnlocked(config.operation))return {ok:false,message:'Finish the previous operation to unlock this location.'};if(continueConnectedSector(config))return {ok:true};sectorDeparture=null;persistCampaignProfile();location.href=deploymentUrl(config);},
 onContinue:()=>{if(!requireAccount())return false;if(active&&!ended){resumeRun();return true;}return queueCheckpointLoad();},
 onPurchase:async id=>{if(typeof DAILY_DAY!=='undefined'&&DAILY_DAY)return {ok:false,message:'The Armory is closed during Daily Breach.'};if(!isSafeToShop())return {ok:false,message:'Visit the armory before deployment.'};const result=await campaignProfile.purchaseOffer(id);if(result.ok){audio.purchase();applyPrimaryLoadout();hud();updateDeploymentTransfer();}return result;},
 onResume:resumeRun,onClose:()=>{if(active&&!ended)renderer.domElement.focus();},onLoad:queueLoad,onLoadCheckpoint:queueCheckpointLoad,
 onSave:slot=>{if(runConfig.daily)throw new Error(DAILY_SAVE_OFF);saveSlots.save(slot,captureSnapshot(),{name:operationTitle(),mission:runConfig.mission,difficulty:runConfig.difficulty,summary:`${$('#sector').textContent} · ${Math.ceil(player.hp)} HP · ${explorationPercent()}% mapped`});toast('OPERATION SAVED');},
 onExportBackup:async()=>{if(typeof DAILY_DAY!=='undefined'&&DAILY_DAY)return saveSlots.exportBackup({settings:menu.settings});await campaignProfile.flushRewards();persistCampaignProfile();return saveSlots.exportBackup({profile:campaignProfile.serialize(),campaign:campaignProgress.serialize(),fieldSkill:fieldSkills.serialize(campaignProgress.completed()),settings:menu.settings,...(active?{checkpoint:{snapshot:captureSnapshot(),metadata:{name:'Session recovery',summary:operationTitle()}}}:{})});},onPreviewBackup:text=>saveSlots.previewBackup(text),onImportBackup:applyBackup,
 onSettings:applySettings
});
grenadeActions=createGrenadeActions({scene,getTimeScale:()=>grenadeTimeScale,getBlastRadius:()=>3*(skillEffects().grenadeRadiusMultiplier??1),getChargeDuration:()=>skillEffects().grenadeChargeMultiplier,onImpact:detonateGrenade,onPose:({charging,phase,power})=>{playerMesh.userData.grenadeCharging=charging;playerMesh.userData.throwPhase=phase;const button=$('#use-grenade');button.classList.toggle('charging-grenade',charging);button.style.setProperty('--throw-power',String(power));button.title=charging?`Throw power ${Math.round(power*100)}% · release to throw`:'Hold to set throw power; release to throw';}});
tutorial=createOnboarding({storage:browserStorage(),host:$('#tutorial'),getBindings:bindings,getContext:()=>({stats:operationStats,weapon:{ammo:player.ammo,capacity:weapons[selected].capacity,reserve:weapons[selected].reserve},reloading:reload>0,ability:fieldAbility.status((typeof abilitySkill==='function'?abilitySkill():'none')),abilityReady:!!fieldAbility.status((typeof abilitySkill==='function'?abilitySkill():'none'))?.ready,abilityCooling:(fieldAbility.status((typeof abilitySkill==='function'?abilitySkill():'none'))?.remaining??0)>0,items:economy.state.items,cash:economy.state.credits,checkpoint:lastCheckpointTime>0,nearInteract:!!nearbyDoor()||!!progression.getPrompt(player),combat:enemies.some(enemy=>enemy.hp>0&&(enemy.spawnDelay??0)<=0&&Math.hypot(enemy.x-player.x,enemy.z-player.z)<8&&visible(enemy.x,enemy.z)),lootNearby:loot.drops.some(drop=>Math.hypot(drop.x-player.x,drop.z-player.z)<3&&visible(drop.x,drop.z))})});
applySettings(menu.settings);observeHudLayout($('.player-status'));
let requestedLaunchHandled=false;
function launchRequestedOperation(){if(requestedLaunchHandled||!accountAccessReady())return;requestedLaunchHandled=true;
let pending=null;try{const value=compatibleStorage(sessionStorage).getItem('nulldelve.pendingLoad');compatibleStorage(sessionStorage).removeItem('nulldelve.pendingLoad');if(value)pending=JSON.parse(value);}catch{}
if(pending){if(restoreSnapshot(pending)){startOperation(false);if(runConfig.daily&&typeof resumeDailyRun==='function')resumeDailyRun();}else toast('SAVE COULD NOT BE RESTORED');}
else if(params.get('play')==='1'&&(!runConfig.operation||runConfig.daily||campaignProgress.isUnlocked(runConfig.operation))){
 if(runConfig.mission==='campaign'&&runConfig.operation){deployCampaignOperation(runConfig.operation,{player,puzzle,progression,doors});progression.state.logs=campaignProgress.researchLogs();progression.state.artifacts=campaignProgress.artifacts();for(const device of progression.state.devices)if(device.kind==='log')device.active=progression.state.logs.includes(device.id);else if(device.kind==='artifact')device.active=progression.state.artifacts.includes(device.id);for(const e of enemies)if(runConfig.operation!=='breach'||e.z>16||e.x>29){e.hp=0;e.mesh.visible=false;}for(const z of progression.state.zones)if(z.status==='cleared')rewardedZones.add(z.id);focus.x=player.x;focus.z=player.z;updatePuzzleArt();refreshGuidance(true);}
 if(runConfig.mission==='horde'&&typeof startHorde==='function')startHorde();
 else if(runConfig.mission!=='campaign'){progression.startMission(runConfig.mission,player);for(const z of progression.state.zones)if(z.status==='cleared')rewardedZones.add(z.id);focus.x=player.x;focus.z=player.z;for(const e of enemies){e.hp=0;e.mesh.visible=false;}$('#objective').textContent=runConfig.mission==='siege'?'Survive the reactor horde':'Destroy the nest horde';}
 if(typeof startActionRooms==='function')startActionRooms();startOperation();updateFog();
}else if(params.get('play')==='1'&&runConfig.operation){menu.show('campaign-map');toast('FINISH THE PREVIOUS OPERATION TO UNLOCK THIS LOCATION');}

}

function explorationPercent(){let count=0;for(const id of explored)if(map[Math.floor(id/W)]?.[id%W]===0)count++;return Math.round(count/totalFloor*100);}
function queueCheckpoint(reason){checkpointPending=reason;}
function commitCheckpoint(){
 // Boot Camp never replaces a real campaign checkpoint.
 if(typeof runConfig!=='undefined'&&runConfig.operation==='bootcamp'){checkpointPending=null;return;}
 if(typeof grenadeActions!=='undefined'&&grenadeActions?.isBusy())return;
 if(!checkpointPending||!canCheckpoint({active,ended,player,enemies,zones:progression.state.zones}))return;
 if(Date.now()<(commitCheckpoint.retryAt??0))return;const reason=checkpointPending;checkpointPending=null;
 try{persistCampaignProfile();(typeof checkpointSlots!=='undefined'?checkpointSlots:saveSlots).saveCheckpoint(captureSnapshot(),{name:reason,mission:runConfig.mission,operation:runConfig.operation,difficulty:runConfig.difficulty,summary:`${$('#sector').textContent} · ${Math.ceil(player.hp)} HP · ${explorationPercent()}% mapped`});commitCheckpoint.retryAt=0;commitCheckpoint.failureNotified=false;lastCheckpointTime=progression.state.elapsed;if(typeof cloudSync!=='undefined')cloudSync.schedule();$('#checkpoint-note').textContent='⚑ ✓';clearTimeout(commitCheckpoint.timer);commitCheckpoint.timer=setTimeout(()=>$('#checkpoint-note').textContent='',3000);}catch{checkpointPending=reason;commitCheckpoint.retryAt=Date.now()+5000;if(!commitCheckpoint.failureNotified){toast('CHECKPOINT COULD NOT BE SAVED · RETRYING');commitCheckpoint.failureNotified=true;}}
}
function queueCheckpointLoad(){if(!requireAccount())return false;const snapshot=(typeof checkpointSlots!=='undefined'?checkpointSlots:saveSlots).loadCheckpoint();if(!validateSnapshot(snapshot,{barrelIds:barrelSystem.state.map(b=>b.id)}))return false;try{compatibleStorage(sessionStorage).setItem('nulldelve.pendingLoad',JSON.stringify(snapshot));}catch{return false;}location.href=location.pathname+'?play=load';return true;}

function useMedkit(){
 if(player.hp>=player.maxHp&&(!(skillEffects().medkitArmor>0)||economy.state.shield>=60)){toast('HEALTH IS ALREADY FULL');return;}
 if(!economy.consume('medkit')){toast('NO MEDKITS · RESTOCK AT BASE');return;}
 const healed=Math.min(skillEffects().medkitHealing,player.maxHp-player.hp),armorRepaired=Math.min(60-economy.state.shield,skillEffects().medkitArmor??0);operationStats.medkits++;player.hp+=healed;economy.state.shield+=armorRepaired;persistCampaignProfile();audio.pickup();hud();toast([healed>0?`+${Number(healed.toFixed(2))} HEALTH`:null,armorRepaired>0?`+${armorRepaired} ARMOR`:null].filter(Boolean).join(' · '));
}
function throwGrenade(power=.15,target=aim){
 if(grenadeActions?.isAnimating()||reload>0)return;
 const fire=economy.state.grenadeType==='fire';if(!economy.consume(fire?'fireGrenade':'grenade')){
  const other=fire?'grenade':'fireGrenade';if(economy.state.items[other]>0){economy.state.grenadeType=fire?'frag':'fire';persistCampaignProfile();hud();toast(`GRENADE READY · ${fire?'FRAG':'FIRE'} SELECTED · USE AGAIN TO THROW`);return;}
  toast('NO GRENADES · RESTOCK AT BASE');return;
 }
 operationStats.grenades++;persistCampaignProfile();grenadeActions.launch(player,target,power,fire,solid);hud();
}
function detonateGrenade(x,z,fire){
 if(ended)return;const radius=3*skillEffects().grenadeRadiusMultiplier;if(!fire)barrelSystem.explodeNear(x,z,radius);if(ended)return;if(fire){fireZones.burst(x,z,skillEffects().grenadeRadiusMultiplier);}else{audio.explosion();if(!menu?.settings.reducedEffects){explosions.burst(x,z,radius);combatEffects.impact(x,z);}}
 if(Math.hypot(player.x-x,player.z-z)<=radius&&los(x,z,player.x,player.z)){applyPlayerDamage((fire?8:25)*(skillEffects().selfExplosionMultiplier??1));hud();if(player.hp<=0){end(false);return;}}
 if(typeof hiveWorld!=='undefined')hiveWorld?.blast(x,z,radius,fire?2:8);
 for(const enemy of enemies){if(enemy.hp<=0||(enemy.spawnDelay??0)>0||Math.hypot(enemy.x-x,enemy.z-z)>radius+(enemy.radius??.32)||!los(x,z,enemy.x,enemy.z))continue;enemy.alerted=true;enemy.hp=Math.max(0,enemy.hp-(fire?2:8));if(enemy.hp===0){rewardEnemyKill(enemy);enemy.mesh.visible=false;}updateEnemyHealthBar(enemy);}hud();
}
/** Phone auto-aim: the nearest visible, reachable roach within 9 tiles; keeps the current target while it stays valid. */
let autoAimLock=null;
function autoAimTarget(){
 const valid=e=>e&&e.hp>0&&!((e.spawnDelay??0)>0)&&visible(e.x,e.z)&&Math.hypot(e.x-player.x,e.z-player.z)<=9&&los(player.x,player.z,e.x,e.z);
 if(valid(autoAimLock))return autoAimLock;
 let best=null,bestD=Infinity;for(const e of enemies){if(!valid(e))continue;const d=Math.hypot(e.x-player.x,e.z-player.z);if(d<bestD){bestD=d;best=e;}}
 autoAimLock=best;return best;
}
/** Base dodge roll: last move direction, else the live move input, else facing. */
function dodge(){
 if(!isRunning()||puzzle.grabbed!=null||liftTransfer?.active||fieldAbility.active?.id==='escape')return false;
 const touch=touchControls?.getState();let dx=Number(keys.has(bindings().moveRight))-Number(keys.has(bindings().moveLeft))+(touch?.move.x??0),dz=Number(keys.has(bindings().moveDown))-Number(keys.has(bindings().moveUp))+(touch?.move.z??0);
 const remembered=moveMemory.get(),dir=Math.hypot(dx,dz)>.1?{x:dx,z:dz}:remembered??{x:-Math.sin(player.angle),z:-Math.cos(player.angle)};
 const quick=perkMods().quickDodge;if(!dodgeRoll.start(dir,{cooldownScale:quick?.5:1}))return false;typeof features!=='undefined'&&features.dodge();
 if(quick&&reload<=0){const gun=weapons[selected],add=Math.min(5,gun.capacity-player.ammo,gun.reserve);if(add>0){player.ammo+=add;gun.reserve-=add;hud();typeof pingRunPerk==='function'&&pingRunPerk('ghost','slip');}}
 releaseCrateGrab(puzzle);shotRecovery.cancel();audio.dodge?.();tutorial?.event?.('dodge');return true;
}
function useFieldAbility(){
 if(!isRunning()||puzzle.grabbed!=null||liftTransfer?.active)return;
 const touch=touchControls?.getState(),direction=touch?.move&&Math.hypot(touch.move.x,touch.move.z)>.1?touch.move:moveMemory.get()??{x:-Math.sin(player.angle),z:-Math.cos(player.angle)};
 const result=fieldAbility.activate((typeof abilitySkill==='function'?abilitySkill():'none'),{player,direction,aim,blocked:solid});
 if(result.ok){releaseCrateGrab(puzzle);shotRecovery.cancel();if(result.id!=='demolition')burstFire.cancel();if(result.shove)shoveEnemies(result.shove);else audio.puzzle(true);if(result.id==='demolition')toast('OVERDRIVE · FASTER FIRE · PIERCING ROUNDS');if(typeof rankKit==='function'&&typeof overdriveAbility!=='undefined'&&rankKit().overdrive&&overdriveAbility.activate('ordnance',{player,direction}).ok)toast('OVERDRIVE · FASTER FIRE · PIERCING ROUNDS');}updateAbilityHud();
}
/** Toughness shove: knock nearby roaches back (walls still stop them) and stagger them. */
function shoveEnemies({radius=GUARD_SHOVE.radius,push=GUARD_SHOVE.push,stagger=GUARD_SHOVE.stagger}={}){
 audio.shove?.();let hits=0;
 for(const enemy of enemies){if(enemy.hp<=0||(enemy.spawnDelay??0)>0)continue;const dx=enemy.x-player.x,dz=enemy.z-player.z,d=Math.hypot(dx,dz);if(d>radius+(enemy.radius??.32))continue;const nx=d>.01?dx/d:-Math.sin(player.angle),nz=d>.01?dz/d:-Math.cos(player.angle),steps=8;for(let i=0;i<steps;i++)move(enemy,nx*push/steps,nz*push/steps);enemy.attackWindup=0;applyEnemyStagger(enemy,stagger);enemy.alerted=true;enemy.mesh.position.set(enemy.x,0,enemy.z);hits++;}
 if(!menu?.settings.reducedEffects)combatEffects.impact(player.x,player.z);
 if(hits)toast(`SHOVE · ${hits} KNOCKED BACK`);
}
function updateAbilityHud(){const status=fieldAbility.status((typeof abilitySkill==='function'?abilitySkill():'none')),button=$('#use-skill');if(!button)return;button.hidden=!status;button.classList.toggle('basic-ability',status?.id==='escape'&&status?.cooldown===24);const text=status?(status.remaining>0?String(Math.ceil(status.remaining)):touchControls?.enabled?'':formatKey(bindings().ability)):'';if(button.dataset.state===text+(typeof abilitySkill==='function'?abilitySkill():'none'))return;button.dataset.state=text+(typeof abilitySkill==='function'?abilitySkill():'none');button.setAttribute('aria-label',status?status.name+(status.remaining>0?`, ready in ${Math.ceil(status.remaining)} seconds`:', ready'):'Field ability');button.title=button.getAttribute('aria-label');button.querySelector('b').textContent=text;button.classList.toggle('cooling',!!status?.remaining);button.querySelector('path').setAttribute('d',status?.id==='guard'?'M16 3 27 7v8c0 7-7 12-11 14C12 27 5 22 5 15V7z':status?.id==='demolition'?'m16 2 3 9 10-3-6 8 6 7-10-1-3 9-3-9-10 1 6-7-6-8 10 3z':'m18 3-9 14h8l-4 12 12-17h-9z');}
$('#use-skill').onclick=()=>{useFieldAbility();renderer.domElement.focus();};
perkPicker=createPerkPicker({parent:document.body,onChoose:id=>chooseRunPerk(id)});gunSwap=createGunSwap({parent:document.body,thumbnail:model=>{try{return weaponThumbnail(model);}catch{return '';}},onSwap:c=>takeWeaponCase(c),onKeep:c=>keepWeaponCase(c)});objectiveMarker=createObjectiveMarker(scene);try{guideArrow=createGuideArrow(scene,{camera,host:$('.hud'),canvas:renderer.domElement});}catch{guideArrow=null;}rankGadgets=createRankGadgets({scene});applyRankKit();
/** Rank unlocks that change the body or the props around it: gadgets, sidearm, magazines and the gold skin. */
function applyRankKit(){const kit=rankKit();rankGadgets?.configure(kit);applyGoldSkin(kit.gold);}
function applyGoldSkin(gold){playerMesh.traverse(node=>{if(!node.isMesh||!node.material?.color)return;let inWeapon=false;for(let p=node;p;p=p.parent)if(p.name==='weapon'){inWeapon=true;break;}if(inWeapon)return;if(!node.userData.baseColor){node.material=node.material.clone();node.userData.baseColor=node.material.color.getHex();}node.material.color.setHex(node.userData.baseColor);if(gold)node.material.color.lerp(new THREE.Color(0xd9a520),.72);});}
function beginGrenadeCharge(){burstFire.cancel();if(reload>0||grenadeActions?.isAnimating())return false;const type=economy.state.grenadeType==='fire'?'fireGrenade':'grenade';if(!economy.state.items[type]){throwGrenade();return false;}grenadeHoldStart=performance.now();return grenadeActions.begin();}
/** A quick tap still throws a useful mid-range grenade; a held throw goes where the marker is. */
function releaseGrenadeCharge(){if(!grenadeActions?.charging)return;const aimed=grenadeActions.aimedThrow(player,aim,solid),quick=!grenadeActions.manualTarget&&performance.now()-grenadeHoldStart<180;grenadeActions.cancel();if(quick){throwGrenade(Math.max(.55,aimed?.power??0));return;}throwGrenade(aimed?.power??.15,aimed?.to??aim);}
/** Touch throw focus: the marker starts on the nearest roach in reach (or ahead of the operator) and follows the finger. */
var grenadeHoldStart=0,touchGrenadeBase=null,grenadeScreen=null;
function beginTouchGrenadeAim(){if(!beginGrenadeCharge())return;const e=autoAimTarget(),facing=touchAimDirection(touchControls?.getState())??{x:-Math.sin(player.angle),z:-Math.cos(player.angle)};touchGrenadeBase=e&&Math.hypot(e.x-player.x,e.z-player.z)<=10?{x:e.x,z:e.z}:{x:player.x+facing.x*6,z:player.z+facing.z*6};grenadeActions.setTarget(touchGrenadeBase);}
function groundAtScreen(x,y){grenadeScreen??={ndc:new THREE.Vector2(),hit:new THREE.Vector3()};grenadeScreen.ndc.set(x/innerWidth*2-1,1-y/innerHeight*2);ray.setFromCamera(grenadeScreen.ndc,camera);return ray.ray.intersectPlane(plane,grenadeScreen.hit)?{x:grenadeScreen.hit.x,z:grenadeScreen.hit.z}:null;}
function dragTouchGrenadeAim(detail){if(!grenadeActions?.charging||!touchGrenadeBase||!detail)return;const a=groundAtScreen(detail.startX,detail.startY),b=groundAtScreen(detail.x,detail.y);if(!a||!b)return;const gain=1.6;grenadeActions.setTarget({x:touchGrenadeBase.x+(b.x-a.x)*gain,z:touchGrenadeBase.z+(b.z-a.z)*gain});}
function cancelGrenadeCharge(){grenadeActions?.cancel();}
/** Throw focus: eases time down while a grenade is aimed and dims the edges of the view. Returns the time multiplier. */
var grenadeTimeScale=1,grenadeFocusTime=0,grenadeFocusVeil=null,grenadeFocusShown=-1;
function updateGrenadeFocus(running,elapsed){const aiming=running&&!!grenadeActions?.charging;grenadeFocusTime=aiming?grenadeFocusTime+elapsed:0;const goal=aiming?focusTimeScale(grenadeFocusTime):1;grenadeTimeScale+=(goal-grenadeTimeScale)*Math.min(1,elapsed*(aiming?16:12));if(Math.abs(grenadeTimeScale-goal)<.01)grenadeTimeScale=goal;
 if(!grenadeFocusVeil&&typeof document!=='undefined'){grenadeFocusVeil=document.createElement('div');grenadeFocusVeil.className='grenade-focus-veil';grenadeFocusVeil.setAttribute('aria-hidden','true');renderer.domElement.after(grenadeFocusVeil);}
 const shown=Math.round((1-grenadeTimeScale)/(1-.28)*20)/20;if(grenadeFocusVeil&&shown!==grenadeFocusShown){grenadeFocusShown=shown;grenadeFocusVeil.style.opacity=String(Math.max(0,Math.min(1,shown)));document.body.classList.toggle('grenade-focus',shown>.05);}
 return grenadeTimeScale;}

function cycleGrenade(){economy.state.grenadeType=economy.state.grenadeType==='fire'?'frag':'fire';persistCampaignProfile();hud();}

function removeSpawnCue(enemy){if(!enemy.spawnCue)return;scene.remove(enemy.spawnCue);enemy.spawnCue.geometry.dispose();enemy.spawnCue.material.dispose();enemy.spawnCue=null;}
function missionCue(title){if(typeof objectiveCue==='function')return objectiveCue(title);if(/evacuat|extract|exit|leave/i.test(title))return 'exit';if(/clear|survive|destroy|defeat|hold off/i.test(title))return 'combat';if(/power|relay|link|restore|charge|circuit/i.test(title))return 'power';return 'search';}
function currentGuidance(){return campaignOperationGuidance(runConfig.operation,{player,puzzle,progression})??missionGuidance({mission:runConfig.mission,player,puzzle,progression:progression.state});}
function refreshGuidance(force=false){
 const goal=currentGuidance(),title=(typeof bootCamp!=='undefined'&&bootCamp&&!ended?bootCamp.objective():'')||(goal?.title??'');if(!force&&refreshGuidance.last===title&&refreshGuidance.active===active)return;
 refreshGuidance.last=title;refreshGuidance.active=active;$('#hint').textContent='';$('#objective').textContent=title;$('#objective').dataset.cue=missionCue(title);$('.mission-note').hidden=!active||ended||!title;$('#intel').hidden=true;
}
function refreshHelp(){
 const b=bindings(),help=$('#controls-help');typeof setHudGlyph!=='undefined'&&setHudGlyph('#toggle-map',mapOpen?'close':'expand',(mapOpen?'Close map, ':'Open map, ')+formatKey(b.map));$('#help-button')?.setAttribute('aria-label','Controls help, '+formatKey(b.help));if(!help)return;help.setAttribute('tabindex','-1');help.setAttribute('role','region');help.setAttribute('aria-label','Controls help; play is paused');help.replaceChildren();const heading=document.createElement('strong');heading.textContent='CONTROLS · GAME PAUSED';help.append(heading);
 const rows=[[formatKey(b.ability),'Field ability'],[`${formatKey(b.moveUp)} ${formatKey(b.moveLeft)} ${formatKey(b.moveDown)} ${formatKey(b.moveRight)}`,'Move'],[['aimUp','aimLeft','aimDown','aimRight'].map(k=>formatKey(b[k])).join(' / '),'Aim (or mouse)'],['CLICK / '+formatKey(b.fire),'Fire'],[formatKey(b.knife),'Knife'],[formatKey(b.interact),'Interact / hold to drag crate'],[formatKey(b.reload),'Reload'],[formatKey(b.sprint),'Sprint'],[formatKey(b.rifle)+' / '+formatKey(b.pistol),'Weapons'],[formatKey(b.medkit),'Medkit'],[formatKey(b.grenade),'Hold / release grenade'],[formatKey(b.cycleGrenade),'Switch frag / fire'],[formatKey(b.map),'Full map'],[formatKey(b.resetPuzzle),'Reset crates'],[formatKey(b.help),'Close help']];
 const ability=abilityForSkill((typeof abilitySkill==='function'?abilitySkill():'none'));if(ability){const detail=document.createElement('p');detail.textContent=fieldAbilitySummary((typeof abilitySkill==='function'?abilitySkill():'none'));help.append(detail);}
 if(touchControls?.enabled){const text=document.createElement('p');text.textContent='Left thumb anywhere on the left half moves; push to the edge to sprint. Right thumb anywhere on the right half aims, and pushing it fires. Aim help pulls your shots onto the nearest roach; aim dead centre for critical hits. Your gun reloads itself when empty. Firing briefly slows you to walking. Hold the grenade icon to slow time and show the landing marker, drag your finger to move it, then lift to throw. Hold Interact beside a crate and move to drag it. Release to let go. Tap the lightning, shield, or blast icon for your field ability. Tap other action icons to reload, swap, or strike.';help.append(text);if(!puzzle.solved){const reset=document.createElement('button');reset.type='button';reset.textContent='Reset crates';reset.onclick=()=>{resetPressurePuzzle(puzzle,player);updatePuzzleArt();updateFog();toggleHelp();};help.append(reset);}}else for(const [key,label] of rows){const span=document.createElement('span'),kbd=document.createElement('kbd');kbd.textContent=key;span.append(kbd,document.createTextNode(' '+label));help.append(span);}
 if(typeof openHowToPlay==='function'){const manual=document.createElement('button');manual.type='button';manual.className='help-manual';manual.textContent='How to play';manual.onclick=()=>{toggleHelp();openHowToPlay();};if(help.firstElementChild)help.firstElementChild.after(manual);else help.append(manual);}
 if(tutorial?.replay){const replay=document.createElement('button');replay.type='button';replay.textContent='Replay training';replay.title='Play Boot Camp again (no rewards)';replay.onclick=()=>{toggleHelp();replayBootCamp();};help.append(replay);}
 const close=document.createElement('button');close.type='button';close.textContent='Back to game';close.onclick=toggleHelp;help.append(close);
}
refreshGuidance(true);

/** First sight of a roach type: a picture card (silhouette, name, short warning) that fades on its own. */
function showRoachIntro(id){
 if(id==='normal'||typeof document==='undefined')return;const intro=typeof roachIntroMarkup==='function'?roachIntroMarkup(id):null;if(!intro)return;
 (showRoachIntro.queue??=[]).push(intro);if(showRoachIntro.busy)return;
 const next=()=>{const item=showRoachIntro.queue.shift();if(!item){showRoachIntro.busy=false;return;}showRoachIntro.busy=true;let card=document.getElementById('roach-intro');if(!card){card=document.createElement('div');card.id='roach-intro';card.className='roach-intro';card.setAttribute('role','status');document.body.append(card);}
  card.style.setProperty('--roach',item.color);card.innerHTML=`<div class="roach-intro-art">${item.art}</div><div class="roach-intro-text"><small>NEW</small><strong></strong><span></span></div>`;card.querySelector('strong').textContent=item.name;card.querySelector('span').textContent=item.warning;card.classList.add('show');
  clearTimeout(showRoachIntro.timer);showRoachIntro.timer=setTimeout(()=>{card.classList.remove('show');setTimeout(next,350);},3200);};
 next();
}
function announceLevelUp({level}){
 if(!(level<=(typeof MAX_RANK==='undefined'?10:MAX_RANK)))return;
 const notice=$(ended?'#result-level-up':'#level-up-notice');
 if(!notice)return;
 notice.textContent=`RANK ${level} · PICK 1 OF 2 AT BASE`;
 audio.puzzle?.(true);
 if(ended)return;
 clearTimeout(announceLevelUp.timer);
 announceLevelUp.timer=setTimeout(()=>{notice.textContent='';},5000);
}

function rewardEnemyKill(enemy){if(ended||enemy.lootDropped)return;operationStats.kills++;typeof features!=='undefined'&&features.kill(enemy);if(enemy.twist&&typeof eliteDeath==='function')eliteDeath(enemy);const xpPosition=enemy.mesh?.visible?{x:enemy.x,z:enemy.z}:null;const rewardVariant=typeof noteKillBonuses==='function'?noteKillBonuses(enemy):enemy.variant;(runConfig.daily||runConfig.mission==='horde'||runConfig.operation==='bootcamp'?Promise.resolve(null):campaignProfile.queueEnemyReward(enemy.rewardIdentity??`kill.static.${Math.max(0,(Number(enemy.id?.slice(1))||1)-1)}`,rewardVariant,typeof replayRewardId==='string'?replayRewardId:null)).then(result=>{
 if(result?.ok&&result.levelUp)announceLevelUp(result.levelUp);
 if(result?.ok&&result.xp>0&&xpPosition&&enemies.includes(enemy)&&!ended){
  const {x,z}=xpPosition;
  combatEffects.experience(x,z,stairHeightAt(x,z)+1.6,{amount:result.xp,reducedMotion:!!menu?.settings.reducedEffects});
 }
 hud();cloudSync.schedule();
 }).catch(()=>{});let drops=dropEnemyLoot(loot,enemy,{player,weapons,difficulty:runConfig.difficulty,selected,items:economy.state.items,claimedSupplies:economy.state.claimedSupplies,reachable:los,generous:typeof ACTION_ROOMS!=='undefined'&&ACTION_ROOMS});if(runConfig.daily&&typeof scaleAmmoDrops==='function')drops=scaleAmmoDrops(loot,drops,rules.pickupScale??1);placeLootDrops(loot,drops,enemy,{solid,lineOfSight:los});if(typeof gameFeel==='undefined'||!gameFeel.kill(enemy))scene.remove(enemy.mesh);if(enemy.healthBar)scene.remove(enemy.healthBar.group);enemy.mesh=new THREE.Group();enemy.mesh.visible=false;persistCampaignProfile();hud();}

/** Combo, elite bounty and on-kill perks. Returns the reward tag (variant or "variant+bonus"). */
function noteKillBonuses(enemy){
 let bonus=0;
 if(typeof combo!=='undefined'){const before=combo.multiplier,count=combo.kill(perkMods().comboWindow);bonus=comboBonus(enemyRewardCoins(enemy.variant),count);if(count>=3&&typeof rankKit==='function'&&rankKit().fastHands){const gun=weapons[selected];if(player.ammo<gun.capacity&&gun.reserve>0){player.ammo=refillMagazine(gun,player.ammo);reload=0;}}if(combo.multiplier>before){audio.combo?.(combo.multiplier);}updateComboHud();}
 if(enemy.elite)bonus+=10;
 if(!runConfig.daily&&typeof runPerks!=='undefined'){
  const mods=perkMods();
  if(mods.healOnKill&&player.hp>0){player.hp=Math.min(player.maxHp,player.hp+mods.healOnKill);typeof pingRunPerk==='function'&&pingRunPerk('vampire','leech');}const killDamage=Math.max(2,(weapons[selected]?.damage??1)*(mods.damage??1));
  const rounds=runPerks.noteKill();if(rounds>0){const gun=weapons[selected];gun.reserve=Math.min(gun.reserve+rounds,Math.max(gun.reserve,gun.capacity*8));typeof pingRunPerk==='function'&&pingRunPerk('bottomless','scavenger');}
  if(mods.arcKills&&!noteKillBonuses.arcing){noteKillBonuses.arcing=true;try{for(const other of enemies.filter(o=>o!==enemy&&o.hp>0&&(o.spawnDelay??0)<=0&&Math.hypot(o.x-enemy.x,o.z-enemy.z)<3.2&&los(enemy.x,enemy.z,o.x,o.z)).sort((a,b)=>Math.hypot(a.x-enemy.x,a.z-enemy.z)-Math.hypot(b.x-enemy.x,b.z-enemy.z)).slice(0,2)){trace(enemy.x,enemy.z,other.x,other.z,0xffe14a);damageEnemy(other,killDamage);typeof pingRunPerk==='function'&&pingRunPerk('storm','arc');}}finally{noteKillBonuses.arcing=false;}}
  if(mods.volatileKills&&(!noteKillBonuses.bursting||runPerks.owned.includes('demolition'))&&(noteKillBonuses.depth??0)<6){const wasBursting=noteKillBonuses.bursting;noteKillBonuses.bursting=true;noteKillBonuses.depth=(noteKillBonuses.depth??0)+1;typeof pingRunPerk==='function'&&pingRunPerk('demolition','volatile');try{
   if(!menu?.settings.reducedEffects&&visible(enemy.x,enemy.z))explosions.burst?.(enemy.x,enemy.z,1.4);
   for(const other of enemies){if(other===enemy||other.hp<=0||(other.spawnDelay??0)>0||Math.hypot(other.x-enemy.x,other.z-enemy.z)>1.6+(other.radius??.32)||!los(enemy.x,enemy.z,other.x,other.z))continue;damageEnemy(other,killDamage);}
  }finally{noteKillBonuses.bursting=wasBursting;noteKillBonuses.depth--;}}
 }
 bonus=Math.min(20,bonus);
 return bonus>0?`${enemy.variant}+${bonus}`:enemy.variant;
}
/** Bigger orange damage number and a pop for a critical hit. */
function showCrit(enemy,damage){
 audio.crit?.();
 if(menu?.settings.reducedEffects||!visible(enemy.x,enemy.z))return;
 combatEffects.label?.(enemy.x,enemy.z,stairHeightAt(enemy.x,enemy.z)+1.5,{text:`${Number(damage.toFixed(1))}!`,color:'#ffc400',scale:1.3,life:.75});
}
function updateComboHud(){
 const node=$('#combo-meter');if(!node||typeof combo==='undefined')return;
 const count=combo.count;node.hidden=count<2;if(node.hidden)return;
 const mult=combo.multiplier,text=`${count} COMBO${mult>1&&!runConfig.daily?` · COINS ×${mult}`:''}`;
 if(node.dataset.text!==text){node.dataset.text=text;node.querySelector('b').textContent=text;node.dataset.tier=String(mult);}
 node.style.setProperty('--combo-fill',String(combo.fill(perkMods().comboWindow)));
}
/** After a cleared room: heal perk, then pause for a 1-of-3 perk pick (never in Daily Breach). */
function offerRunPerk(zone){
 if(runConfig.daily||typeof runPerks==='undefined'||!perkPicker)return;
 if(typeof gunSwap!=='undefined'&&gunSwap?.isOpen()){setTimeout(()=>{if(!ended&&active)offerRunPerk(zone);},400);return;}
 const heal=perkMods().healOnClear;if(heal&&player.hp>0){player.hp=Math.min(player.maxHp,player.hp+heal);hud();typeof pingRunPerk==='function'&&pingRunPerk('vampire','medic');}
 // Every third cleared room (by run seed) is a gold chest: one of the three cards is a rare behaviour perk.
 const gold=[...String(progression.state.runSeed)+zone.id].reduce((h,c)=>(h*31+c.charCodeAt(0))>>>0,7)%3===0;
 const options=runPerks.offer(progression.state.runSeed,zone.id,{rare:gold});if(gold&&options.some(id=>perkInfo(id)?.rare))toast('GOLD CHEST · RARE PERK INSIDE');
 if(options.length){burstFire.cancel();shooting=false;perkPicker.open(options);}
}
function chooseRunPerk(id){
 if(!runPerks.choose(id))return;typeof features!=='undefined'&&features.perk(id);touchControls?.reset();keys.clear();const info=perkInfo(id);toast(`PERK · ${info.name.toUpperCase()} · ${info.text.toUpperCase()}`);audio.puzzle(true);updatePerkHud();queueCheckpoint('Perk chosen');renderer.domElement.focus();
}
/** Elite roaches: one visible twist and a better drop (src/features/elites.js). Weekly modifiers scale every spawn. */
var lastEliteToast=-99;
function maybeEliteTwist(enemy,variant){
 if(runConfig.weekly){const scale=weeklyEnemyScale(runConfig.weeklyMods);if(scale.hp!==1)enemy.maxHp=enemy.hp=Math.max(1,Math.ceil((enemy.maxHp??enemy.hp)*scale.hp));if(scale.speed!==1&&Number.isFinite(enemy.speed))enemy.speed*=scale.speed;}
 const index=CAMPAIGN_OPERATIONS.findIndex(op=>op.id===runConfig.operation);
 const chance=eliteChance({operationIndex:index,hordeWave:typeof hordeRun!=='undefined'&&hordeRun?hordeRun.wave:0,mission:runConfig.mission,daily:!!runConfig.daily,bootcamp:runConfig.operation==='bootcamp',boost:runConfig.weekly?weeklyEliteBoost(runConfig.weeklyMods):1});
 const twist=rollElite(variant,chance);if(!twist)return;
 applyTwist(enemy,twist);const halo=eliteHalo(THREE,twist);if(halo&&enemy.mesh){halo.scale.setScalar(1/1.22);enemy.mesh.add(halo);}
 // `time` is a let declared after start-up spawns run; reading it that early throws (TDZ).
 let now=null;try{now=time;}catch{}
 if(now!==null&&now-lastEliteToast>6){lastEliteToast=now;toast(`ELITE · ${ELITE_TWISTS[twist].name.toUpperCase()} · ${ELITE_TWISTS[twist].text.toUpperCase()}`);}
}
function eliteDeath(enemy){
 const {x,z}=enemy;
 if(enemy.twist==='volatile'){audio.explosion?.();if(!menu?.settings.reducedEffects)explosions.burst(x,z);typeof features!=='undefined'&&features.explosion();if(Math.hypot(player.x-x,player.z-z)<2.3)applyPlayerDamage(14);for(const other of enemies)if(other!==enemy&&other.hp>0&&Math.hypot(other.x-x,other.z-z)<2.3)damageEnemy(other,3);}
 if(enemy.twist==='splitter')for(const a of [0,Math.PI]){const e=spawnEnemy(x+Math.cos(a)*.7,z+Math.sin(a)*.7,'runner',{encounter:enemy.encounter,rewardIdentity:'kill.split.'+(nextEnemyId%9999)});if(e){e.spawnDelay=.15;e.alerted=true;}}
 // Better loot: an ammo cache where it fell.
 if(typeof dropSupplyCache==='function'&&!solid(x,z,.3))dropSupplyCache(loot,x,z,{rifle:roundsWorth(weapons.rifle,24),pistol:8});
}
/** Horde mode: endless waves in the Evacuation hall (src/features/horde.js). */
var hordeRun=null;
function startHorde(){
 for(const zone of progression.state.zones){zone.status='cleared';zone.spawned=zone.total;zone.queue.length=0;zone.rewardQueue.length=0;zone.wave.length=0;zone.objective=null;zone.burst=false;rewardedZones.add(zone.id);}
 for(const e of enemies){e.hp=0;if(e.mesh)e.mesh.visible=false;}
 player.x=HORDE_ARENA.x+HORDE_ARENA.w/2;player.z=HORDE_ARENA.z+HORDE_ARENA.h/2;focus.x=player.x;focus.z=player.z;
 const label=()=>{const o=$('#objective');if(o)o.dataset.cue='combat';if(o)o.textContent=hordeRun.breather?`Horde · wave ${hordeRun.wave+1} incoming`:`Horde · wave ${hordeRun.wave} · ${hordeRun.remaining} left`;};
 let n=0;
 hordeRun=createHorde({player,isFree:(x,z)=>!solid(x,z,.5),
  spawn:(x,z,kind,{scale})=>{const enemy=spawnEnemy(x,z,kind,{encounter:'horde',rewardIdentity:`kill.horde.${n++%9999}`});if(!enemy)return null;enemy.alerted=true;if(kind==='boss'){prepareBoss(enemy,{operation:null});bossIntro(enemy);}enemy.hp=enemy.maxHp=Math.max(1,Math.ceil((enemy.maxHp??enemy.hp)*scale));label();return enemy;},
  onWaveStart:({wave,boss})=>{toast(boss?`WAVE ${wave} · BOSS WAVE`:`WAVE ${wave}`);audio.door?.(true);label();},
  onWaveCleared:({wave,perk})=>{player.hp=Math.min(player.maxHp,player.hp+HORDE_RULES.healPerWave);grantHospitalAmmo(weapons,48);audio.pickup?.('ammo');hud();features.hordeWave(wave);
   const best=features.career.hordeBest();for(const w of [5,10,15,20,25,30,40,50])if(wave===w&&best>=w)void campaignProfile.claimCashReward('horde.'+w).then(r=>{if(r?.ok){features.career.markClaimed('horde.'+w);hud();toast(`WAVE ${w} RECORD · +${r.amount} COINS`);}}).catch(()=>{});
   toast(`WAVE ${wave} CLEARED · AMMO +HEALTH`);label();if(perk)setTimeout(()=>{if(!ended&&active)offerRunPerk({id:'horde-'+wave});},700);}});
 label();setInterval(()=>{if(hordeRun&&!ended)label();},500);
}
/** Plated perk: max health follows owned perks (also after a checkpoint restore). */
function syncPerkMaxHp(){if(typeof operatorBonuses!=='function'||typeof runPerks==='undefined')return;const want=operatorBonuses().maxHp+(perkMods().bonusHp||0);if(player.maxHp===want)return;const gain=want-player.maxHp;player.maxHp=want;player.hp=gain>0?Math.min(want,player.hp+gain):Math.min(player.hp,want);hud();}
function updatePerkHud(){
 syncPerkMaxHp();const node=$('#run-perks');if(!node||typeof runPerks==='undefined')return;const owned=runConfig.daily?[]:runPerks.owned;
 renderPerkHud(node,owned,{onExplain:info=>toast(`${info.name.toUpperCase()} · ${info.text.toUpperCase()}`)});perkBlastCounter();
}
/** Flash a perk chip when its effect fires (first owned id wins). */
function pingRunPerk(...ids){if(typeof runConfig!=='undefined'&&runConfig.daily)return;try{pingPerk($('#run-perks'),...ids);}catch{}}
/** Blast slugs / Demolition chip counts shots until the next explosive one. */
function perkBlastCounter(){if(typeof runPerks==='undefined'||typeof perkMods!=='function')return;const every=perkMods().blastEvery,node=$('#run-perks');if(!every||!node)return;const id=runPerks.owned.includes('demolition')?'demolition':'blast',shots=(shoot.count??0)%every;setPerkCount(node,id,`${shots}/${every}`);}
function knifeStrike(){
 if(meleeCooldown>0)return;meleeCooldown=.55;
 const dx=-Math.sin(player.angle),dz=-Math.cos(player.angle);trace(player.x+dx*.3,player.z+dz*.3,player.x+dx*1.5,player.z+dz*1.5,0xe4e8d5,(typeof stairHeightAt==='function'?stairHeightAt(player.x,player.z):0)+1.05);
 let hit=false;for(const enemy of meleeTargets(player,aim,enemies,los)){hit=true;enemy.hp=Math.max(0,enemy.hp-Math.max(1,Math.min(2,Number(skillEffects().meleeDamage)||1)));enemy.alerted=true;applyEnemyStagger(enemy,.25);if(enemy.hp===0){rewardEnemyKill(enemy);enemy.mesh.visible=false;}updateEnemyHealthBar(enemy);}
 // Nests and the open Heart take knife hits too (3x): an empty gun never strands an objective.
 if(!hit&&typeof hiveWorld!=='undefined'&&hiveWorld?.melee(player.x,player.z,dx,dz,3*Math.max(1,Math.min(2,Number(skillEffects().meleeDamage)||1))))hit=true;
 if(hit)audio.melee();hud();
}


attachGraphicsRecovery({canvas:renderer.domElement,pause:()=>{pauseRun();menu?.hide();touchControls?.reset();active=false;ended=true;paused=true;shooting=false;keys.clear();audio.setPaused(true);renderer.setAnimationLoop(null);},showRecovery:({restored})=>{const snapshot=(typeof checkpointSlots!=='undefined'?checkpointSlots:saveSlots).loadCheckpoint(),hasCheckpoint=!!snapshot&&validateSnapshot(snapshot,{barrelIds:barrelSystem.state.map(b=>b.id)});renderGraphicsRecovery({overlay:$('#overlay'),hasCheckpoint,restored,reload:saved=>{location.href=graphicsRecoveryUrl(location.pathname,saved);}});}});

function applyBackup(id){const result=saveSlots.importBackup(id);if(result?.ok===true)finishBackupImport();return result;}
function finishBackupImport(){active=false;paused=true;ended=false;checkpointPending=null;shooting=false;keys.clear();simulation.reset();audio.setPaused(true);tutorial?.hide();location.href=location.pathname;}

function updateDeploymentTransfer(){if(typeof DAILY_DAY!=='undefined'&&DAILY_DAY)return;if(campaignProfile.isSessionOnly()||campaignProgress.isSessionOnly()||fieldSkills.isSessionOnly())history.replaceState(null,'',location.pathname+location.search+encodeDeploymentState({profile:campaignProfile.serialize(),progress:campaignProgress.serialize(),fieldSkill:fieldSkills.serialize(campaignProgress.completed())}));}
function persistCampaignProfile(){const ok=campaignProfile.persist();updateDeploymentTransfer();if(typeof cloudSync!=='undefined')cloudSync.schedule();return ok;}
function deploymentUrl(config){if(typeof DAILY_DAY!=='undefined'&&DAILY_DAY)return config?.daily?location.pathname+dailyRunUrl(config.daily):restartOperationUrl(location.pathname,config);persistCampaignProfile();campaignProgress.persist();return restartOperationUrl(location.pathname,config)+encodeDeploymentState({profile:campaignProfile.serialize(),progress:campaignProgress.serialize(),fieldSkill:fieldSkills.serialize(campaignProgress.completed())});}

// Recover durable reward journal entries interrupted by closing/reloading the page.
campaignProfile.recoverEnemyRewards().then(()=>hud()).catch(()=>{});

async function cloudBackup(){
 // A daily run holds a throwaway profile; back up what the device has stored instead.
 if(typeof DAILY_DAY!=='undefined'&&DAILY_DAY){const payload=JSON.parse(saveSlots.exportBackup());payload.settings=null;payload.saves={...payload.saves,slots:[null,null,null]};return payload;}
 await campaignProfile.flushRewards();campaignProfile.persist();
 const payload=JSON.parse(saveSlots.exportBackup({profile:campaignProfile.serialize(),campaign:campaignProgress.serialize(),fieldSkill:fieldSkills.serialize(campaignProgress.completed())}));
 payload.settings=null;payload.saves={...payload.saves,slots:[null,null,null]};return payload;
}
async function restoreCloudBackup(payload){
 await campaignProfile.flushRewards();
 const preview=saveSlots.previewBackup(JSON.stringify(payload));const result=saveSlots.importBackup(preview.id);
 if(result?.ok!==true)throw new Error('Cloud progress could not be restored. Local progress is unchanged.');
 finishBackupImport();
}
function updatePlayerIdentity(){const profile=cloudAccount.getState().profile,cash=document.querySelector('#credits');if(profile&&!cloudAccount.getState().profileCached&&typeof rememberProfile!=='undefined')rememberProfile(browserStorage(),cloudAccount.getState().userId,profile);let badge=document.querySelector('#hud-operator-avatar');if(!profile){badge?.remove();return;}if(!badge){badge=document.createElement('img');badge.id='hud-operator-avatar';badge.className='hud-operator-avatar';badge.width=20;badge.height=20;cash?.append(badge);}badge.src=avatarPath(profile.avatar);badge.alt=profile.displayName;badge.title=profile.displayName+' · @'+profile.username;}
async function accountAction(action,data={}){
 if(action==='google'){const result=await cloudAccount.beginGoogleSignIn(googleSignInRedirect());location.assign(result.url);return {ok:true};}
 if(action==='guest'){
  if(!cloudAccount.getState().configured)try{await loadAccountConfig();}catch{/* Offline: play as an offline guest. */}
  const result=await startAsGuest({cloud:cloudAccount,storage:browserStorage(),captcha:guestCaptcha()});
  initializeAccount.error='';updatePlayerIdentity();if(!result.offline)await cloudSync.connect();
  if(campaignProgress.completed().length){menu.show('main');return {ok:true,message:result.offline?'Playing offline. Progress stays on this device.':'Playing as a guest.'};}
  location.href=deploymentUrl({mission:'campaign',difficulty:'normal',operation:CAMPAIGN_OPERATIONS[0].id,remix:false});return {ok:true};
 }
 if(action==='link-google'){
  // Linking leaves the page: save the campaign run first; never walk out of a ranked daily attempt.
  const prepared=typeof prepareGoogleLink!=='undefined'?prepareGoogleLink({midRun:typeof active!=='undefined'&&active&&!ended,daily:!!(typeof runConfig!=='undefined'&&runConfig.daily),saveCheckpoint:()=>{const previous=checkpointPending;queueCheckpoint('Before linking Google');commitCheckpoint();const saved=!checkpointPending;if(!saved)checkpointPending=previous;return saved;}}):{ok:true};if(!prepared.ok)return prepared;
  try{await cloudSync.flush();}catch{}const result=await cloudAccount.beginGoogleLink(googleSignInRedirect());location.assign(result.url);return {ok:true};}
 if(action==='conflict-signin'){browserStorage()?.setItem(LINK_CONFLICT_KEY,JSON.stringify({createdAt:Date.now()}));const result=await cloudAccount.beginGoogleSignIn(googleSignInRedirect());location.assign(result.url);return {ok:true};}
 if(action==='conflict-cancel'){linkConflict=null;clearLinkMarker();await cloudSync.connect();menu.show('main');launchRequestedOperation();return {ok:true,message:'You are still playing as a guest.'};}
 if(action==='conflict-keep-phone'||action==='conflict-use-google'){
  // Never a merge: keep-phone writes only over the Google save that was shown; use-Google adopts it.
  const result=action==='conflict-keep-phone'?await keepPhoneProgress({cloud:cloudAccount,sync:cloudSync,conflict:linkConflict,backup:cloudBackup,clearMarker:clearLinkMarker}):await useGoogleProgress({sync:cloudSync,clearMarker:clearLinkMarker});
  linkConflict=result.conflict;if(!result.ok)return {ok:false,message:result.message};
  menu.show('main');launchRequestedOperation();return {ok:true,message:result.message};
 }
 if(action==='profile'){const account=cloudAccount.getState();if(!account.googleVerified&&!account.anonymous)throw new Error('Sign in with Google first.');await cloudAccount.saveProfile(data);await cloudSync.connect();updatePlayerIdentity();launchRequestedOperation();return {ok:true,message:'Operator ready.'};}
 if(action==='signout'){initializeAccount.error='';await cloudAccount.signOut();if(typeof forgetProfiles!=='undefined')forgetProfiles(browserStorage());if(typeof clearOfflineGuest!=='undefined')clearOfflineGuest(browserStorage());cloudSync.forget();updatePlayerIdentity();requireAccount();return {ok:true,message:'Signed out. Local progress is still available.'};}
 if(action==='delete'){await cloudAccount.deleteAccount();if(typeof forgetProfiles!=='undefined')forgetProfiles(browserStorage());cloudSync.forget();updatePlayerIdentity();requireAccount();return {ok:true,message:'Account and cloud progress deleted. Local progress stays on this device.'};}
 if(action==='restore-recovery'){await cloudSync.restoreRecovery(data.id);return {ok:true,message:'Earlier progress restored. Cloud saving continues automatically.'};}
 if(action==='reconnect'){if(accountAccessReady()&&cloudAccount.getState().signedIn){await cloudSync.connect();return {ok:!cloudSync.getState().error,message:cloudSync.getState().error};}return initializeAccount();}
 return {ok:false,message:'That account action is unavailable.'};
}
async function loadAccountConfig(){
 const response=await fetch('backend-config.json',{cache:'no-store',signal:AbortSignal.timeout(10000)});
 if(!response.ok)throw new Error('Account connection unavailable.');
 accountConfig=await response.json();
 await cloudAccount.init({url:accountConfig.supabaseUrl,publishableKey:accountConfig.publishableKey});
}
/** Turnstile is loaded only when backend-config.json names a captchaSiteKey. */
function guestCaptcha(){return guestCaptcha.value||(guestCaptcha.value=createTurnstileCaptcha(accountConfig?.captchaSiteKey));}
async function initializeAccount(){
 if(initializeAccount.flight)return initializeAccount.flight;
 initializeAccount.error='';
 const connect=async()=>{
  try{
   if(!cloudAccount.getState().configured)await loadAccountConfig();
   if(!cloudAccount.getState().configured)throw new Error('Account connection unavailable.');
   // A Google account that already belongs to another operator: keep the guest and ask.
   try{await cloudAccount.consumeSignInLink({redirectTo:googleSignInRedirect()});}catch(error){if(error?.code==='LINK_CANCELLED')initializeAccount.notice=error.message;else if(error?.code!=='LINK_CONFLICT')throw error;else linkConflict={stage:'signin'};}
   // An offline guest who signs into Google: its device progress may differ from that account's save (checked below).
   const wasOfflineGuest=typeof isOfflineGuest!=='undefined'&&isOfflineGuest(browserStorage());
   // An offline guest from an earlier launch gets its cloud account quietly; failures keep play local.
   if(typeof retryGuestSignIn!=='undefined')await retryGuestSignIn({cloud:cloudAccount,storage:browserStorage(),captcha:guestCaptcha()});
   // Only anonymous guests and Google accounts are accepted; email-only sessions are not.
   if(cloudAccount.getState().signedIn&&(await cloudAccount.verifyGoogleSession()||cloudAccount.getState().anonymous)){
    if(!cloudAccount.getState().profileLoaded||cloudAccount.getState().profileCached)await cloudAccount.fetchProfile();
    updatePlayerIdentity();
    if(typeof rememberProfile!=='undefined')rememberProfile(browserStorage(),cloudAccount.getState().userId,cloudAccount.getState().profile);
    const marker=linkMarker();
    if((marker||wasOfflineGuest)&&cloudAccount.getState().googleVerified&&!cloudAccount.getState().anonymous&&!linkConflict){
     // Back from signing into the conflicting Google account, or an offline guest's first Google sign-in: show both saves before any sync.
     const row=await cloudAccount.fetchSave(),phone=row?await cloudBackup():null,phoneTime=saveSlots.checkpointInfo()?.time??null;
     const choice=!row||typeof chooseStage==='undefined'?null:marker?chooseStage({row,phone,phoneTime}):typeof offlineGuestChoice!=='undefined'?offlineGuestChoice({row,phone,phoneTime}):null;
     if(choice){linkConflict=choice;if(!marker)setLinkMarker();initializeAccount.settled=true;menu.show('main');return {ok:true};}
     if(marker)clearLinkMarker();
    }else if(marker&&!linkConflict)clearLinkMarker();
    if(accountAccessReady()){
     await cloudSync.connect();
     initializeAccount.settled=true;
     menu.show('main');
     launchRequestedOperation();
     return {ok:true};
    }
   }
   initializeAccount.settled=true;
   if(accountAccessReady()){menu.show('main');launchRequestedOperation();return {ok:true};}
   menu.show('welcome');
   return {ok:true};
  }catch(error){
   initializeAccount.settled=true;
   // Play never waits on the network: a signed-in player (guest or Google) whose account service is unreachable,
   // failing or rate-limited keeps playing locally with the last identity this device loaded. Expired sessions do not.
   const transient=typeof isTransientAccountError!=='undefined'?isTransientAccountError(error):['NETWORK','TIMEOUT'].includes(error?.code),account=cloudAccount.getState();
   if(transient&&account.signedIn){
    if(typeof GUEST_OFFLINE_KEY!=='undefined'&&account.anonymous)try{browserStorage()?.setItem(GUEST_OFFLINE_KEY,'1');}catch{}
    if(typeof cachedProfile!=='undefined'&&!account.profileLoaded){const cached=cachedProfile(browserStorage(),account.userId);if(cached)cloudAccount.useCachedProfile?.(cached);}
   }
   if(accountAccessReady()){menu.show('main');launchRequestedOperation();return {ok:true};}
   if(active&&!paused)pauseRun();
   const message=error?.code?error.message:'Could not connect to your account. Check your connection and try again.';
   if(cloudAccount.getState().signedIn)initializeAccount.error=message;
   menu.show('welcome');
   return {ok:false,message:initializeAccount.error?'':message};
  }
 };
 initializeAccount.flight=connect();
 try{return await initializeAccount.flight;}finally{initializeAccount.flight=null;}
}
const LINK_CONFLICT_KEY='nulldelve.linkConflict.v1';
/** Set while the player signs into a conflicting Google account to compare saves. */
function linkMarker(){try{const value=JSON.parse((typeof browserStorage!=='undefined'?browserStorage():null)?.getItem(LINK_CONFLICT_KEY)??'null'),age=Date.now()-Number(value?.createdAt);return age>=0&&age<86400000?value:null;}catch{return null;}}
function clearLinkMarker(){try{(typeof browserStorage!=='undefined'?browserStorage():null)?.removeItem(LINK_CONFLICT_KEY);}catch{}}
function setLinkMarker(){try{(typeof browserStorage!=='undefined'?browserStorage():null)?.setItem(LINK_CONFLICT_KEY,JSON.stringify({createdAt:Date.now()}));}catch{}}
void initializeAccount().then(result=>{const note=initializeAccount.notice;initializeAccount.notice='';if(!result.ok&&result.message)menu.notice(result.message);else if(note)menu.notice(note);});
addEventListener('online',()=>{if(!accountAccessReady()){void initializeAccount();return;}if(cloudAccount.getState().profileCached){void (async()=>{try{await cloudAccount.fetchProfile();updatePlayerIdentity();await cloudSync.connect();}catch{/* Still offline: keep playing locally. */}})();return;}if(cloudAccount.getState().signedIn){if(cloudSync.getState().revision===null)void cloudSync.connect();else void cloudSync.flush();}});

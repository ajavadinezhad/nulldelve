import {earnedKillXP,enemyXP,playerLevel} from './player-level.js';
import {damageStep,damageBonus,reloadStep} from './weapon-tuning.js?v=hordetop-r83';
import {cashReward,replayReward,normalizeRewardLedger,validEnemyRewardId} from './mission-salvage.js?v=hordetop-r83';
import {normalizeAttachments} from './weapon-attachments.js?v=hordetop-r83';
// Pure campaign economy. The game owns healing, shield absorption, and explosions;
// this module owns credits, purchases, inventory, upgrades, and saved-state hygiene.
const GUNS=['rifle','smg','shotgun','marksman','lmg','hush','scattergun','kestrel','mantis','jackal','vesper','lancet','orison','pistol'],UPGRADES=['damage','magazine','reload'];
const MAGAZINE_STEPS={rifle:6,smg:6,shotgun:2,marksman:2,lmg:10,hush:3,scattergun:2,kestrel:4,mantis:1,jackal:1,vesper:4,lancet:2,orison:3,pistol:2};
const COSTS={damage:[100,200,350],magazine:[80,160,280],reload:[80,160,280]};
// A flat +1 is a larger gain for automatics and pellet weapons. Price that
// improvement as an earned purchase while keeping the starting supply choices.
const DAMAGE_COSTS={rifle:[180,300,450],smg:[180,300,450],lmg:[180,300,450],vesper:[180,300,450],orison:[180,300,450],shotgun:[200,325,475],scattergun:[200,325,475]};
const REWARDS={normal:1,runner:2,brute:6,charger:8,sentinel:10,screecher:9,leaper:7,spitter:8,mender:9,boss:30};
/** Kill reward tag: a variant, optionally with combo bonus coins ("runner+2", bonus 1..20). */
export function parseRewardVariant(value){
  const match=/^([a-z]+)(?:\+([1-9]|1[0-9]|20))?$/.exec(String(value));
  if(!match||!Object.prototype.hasOwnProperty.call(REWARDS,match[1]))return null;
  return {variant:match[1],bonus:match[2]?Number(match[2]):0};
}
export const enemyRewardCoins=variant=>Object.prototype.hasOwnProperty.call(REWARDS,variant)?REWARDS[variant]:0;
export const isEnemyRewardVariant=variant=>variant==='paid'||!!parseRewardVariant(variant);
const GUN_NAMES={rifle:'MK4',smg:'VX9',shotgun:'BREACH-12',marksman:'SABLE',lmg:'M60',hush:'HUSH-9',scattergun:'TWIN',kestrel:'KESTREL',mantis:'MANTIS',jackal:'JACKAL',vesper:'VESPER',lancet:'LANCET',orison:'ORISON',pistol:'P9'};
export const GUIDANCE_COST=20;
const RETIRED_GUNS=['hush','scattergun','kestrel','jackal','vesper'];
/** Coins already spent on one gun's upgrades (used to refund retired guns). */
export function upgradeSpend(gun,levels={}){
  return UPGRADES.reduce((sum,upgrade)=>{const owned=Math.max(0,Math.min(3,Math.floor(Number(levels?.[upgrade])||0))),table=upgrade==='damage'?(DAMAGE_COSTS[gun]??COSTS.damage):COSTS[upgrade];return sum+table.slice(0,owned).reduce((a,b)=>a+b,0);},0);
}
const ITEM_LIMIT=5,CREDIT_LIMIT=999999999;
const clamp=(value,min,max,fallback=0)=>typeof value==='number'&&Number.isFinite(value)?Math.max(min,Math.min(max,value)):fallback;
const integer=(value,min,max,fallback=0)=>Math.floor(clamp(value,min,max,fallback));

export function createEconomy(snapshot){
  const state={enemyRewardsVersion:1,claimedRewards:{},replayAttempts:{},replayBounties:{},replayXP:0,attachments:normalizeAttachments(),credits:150,upgrades:Object.fromEntries(GUNS.map(gun=>[gun,{damage:0,magazine:0,reload:0}])),magazineBonuses:Object.fromEntries(GUNS.map(gun=>[gun,0])),claimedSupplies:{},items:{medkit:0,grenade:0,fireGrenade:0},grenadeType:'frag',shield:0};
  function restore(saved){
    // An older save with no economy starts at the normal allowance. An explicit
    // economy object with malformed/zero credits never silently grants more money.
    const legacy=saved===undefined||saved===null;
    const data=!legacy&&typeof saved==='object'&&!Array.isArray(saved)?saved:{};
    state.credits=legacy?150:integer(data.credits,0,CREDIT_LIMIT);
    state.attachments=normalizeAttachments(data.attachments);state.claimedSupplies=Object.fromEntries(Object.entries(data.claimedSupplies??{}).filter(([id,value])=>value===true&&/^(kill\.[a-z][a-z0-9-]{0,39}\.(0|[1-9][0-9]{0,3})|staging-[a-z0-9-]{1,64})$/.test(id)).slice(0,10000));
    state.replayAttempts=Object.fromEntries(Object.entries(data.replayAttempts??{}).filter(([operation,id])=>replayReward(id)?.operation===operation));
    state.enemyRewardsVersion=legacy||data.enemyRewardsVersion===1?1:0;state.claimedRewards=normalizeRewardLedger(data.claimedRewards);state.killScores=Object.fromEntries(Object.entries(data.killScores??{}).filter(([id,xp])=>validEnemyRewardId(id)&&Number.isInteger(xp)&&xp>=1&&xp<=15).slice(0,10000));state.replayXP=integer(data.replayXP,0,1000000);state.replayBounties=Object.fromEntries(Object.entries(data.replayBounties??{}).filter(([key,ids])=>Object.values(state.replayAttempts).includes(key)&&ids&&typeof ids==='object').map(([key,ids])=>[key,Object.fromEntries(Object.keys(ids).filter(validEnemyRewardId).slice(0,4000).map(k=>[k,true]))]));state.xp=earnedKillXP(state.claimedRewards,state.killScores)+state.replayXP;
    for(const gun of GUNS)for(const upgrade of UPGRADES)state.upgrades[gun][upgrade]=integer((gun==='rifle'?(data.upgrades?.rifle??data.upgrades?.carbine):data.upgrades?.[gun])?.[upgrade],0,3);
    // Existing purchases used six rounds per tier. Preserve that paid capacity
    // and any loaded ammunition; new purchases add the weapon-specific step.
    for(const gun of GUNS){const level=state.upgrades[gun].magazine,step=MAGAZINE_STEPS[gun],bonus=data.magazineBonuses?.[gun];state.magazineBonuses[gun]=Number.isFinite(bonus)?integer(bonus,level*Math.min(6,step),level*Math.max(6,step)):level*6;}
    for(const item of ['medkit','grenade','fireGrenade'])state.items[item]=integer(data.items?.[item],0,ITEM_LIMIT);
    state.grenadeType=data.grenadeType==='fire'?'fire':'frag';
    state.shield=clamp(data.shield,0,60);
    return state;
  }
  function serialize(){return {...(state.replayXP?{replayXP:state.replayXP}:{}),...(Object.keys(state.replayBounties).length?{replayBounties:JSON.parse(JSON.stringify(state.replayBounties))}:{}),...(Object.keys(state.killScores).length?{killScores:{...state.killScores}}:{}),claimedSupplies:{...state.claimedSupplies},enemyRewardsVersion:state.enemyRewardsVersion,claimedRewards:{...state.claimedRewards},replayAttempts:{...state.replayAttempts},attachments:{...state.attachments},credits:state.credits,upgrades:Object.fromEntries(GUNS.map(gun=>[gun,{...state.upgrades[gun]}])),magazineBonuses:{...state.magazineBonuses},items:{...state.items},grenadeType:state.grenadeType,shield:state.shield};}
  function getOffers(){
    const offers=[];
    for(const gun of GUNS.filter(gun=>!RETIRED_GUNS.includes(gun)))for(const upgrade of UPGRADES){
      const level=state.upgrades[gun][upgrade],maxed=level>=3,cost=maxed?0:(upgrade==='damage'?(DAMAGE_COSTS[gun]??COSTS.damage):COSTS[upgrade])[level];
      const labels={damage:'Damage tuning',magazine:'Extended magazine',reload:'Quick reload kit'};
      const descriptions={damage:`+${damageStep(gun,Math.min(level,2))} damage per hit for this weapon.`,magazine:`+${MAGAZINE_STEPS[gun]} round${MAGAZINE_STEPS[gun]===1?'':'s'} per magazine for this weapon.`,reload:`Reload ${reloadStep(gun)} seconds faster (minimum 0.5s).`};
      offers.push({id:`${gun}.${upgrade}`,kind:'upgrade',label:`${GUN_NAMES[gun]} ${labels[upgrade]}`,description:maxed?'Fully upgraded.':descriptions[upgrade],cost,owned:level,level,maxLevel:3,increment:upgrade==='magazine'?MAGAZINE_STEPS[gun]:upgrade==='damage'?damageStep(gun,Math.min(level,2)):-reloadStep(gun),available:!maxed&&state.credits>=cost});
    }
    for(const [id,label,description,cost] of [['medkit','Field medkit','Use to restore up to 50 health. Carry up to five.',60],['grenade','Frag grenade','A throwable explosive. Carry up to five.',90],['fireGrenade','Incendiary grenade','Burns an area. Carry up to five.',120]]){
      offers.push({id,kind:'item',label,description,effect:id==='fireGrenade'?'Burns an area':id==='grenade'?'Explodes on impact':'Restores health',cost,owned:state.items[id],available:state.items[id]<ITEM_LIMIT&&state.credits>=cost});
    }
    offers.push({id:'armor',kind:'armor',label:'Armor plates',description:'Restore up to 40 shield, to a maximum of 60.',cost:100,owned:state.shield,available:state.shield<60&&state.credits>=100});
    return offers;
  }
  function purchase(id){
    if(typeof id==='string'&&id.startsWith('carbine.'))id='rifle.'+id.slice(8);
    if(id==='guidance'){if(state.credits<GUIDANCE_COST)return {ok:false,message:`${GUIDANCE_COST} coins required.`};state.credits-=GUIDANCE_COST;return {ok:true,message:'Camera assistance purchased.'};}
    const offer=getOffers().find(item=>item.id===id);
    if(!offer)return {ok:false,message:'That item is not available.'};
    if(offer.kind==='upgrade'&&offer.level>=offer.maxLevel)return {ok:false,message:'This weapon upgrade is already at its maximum level.'};
    if(offer.kind==='item'&&state.items[id]>=ITEM_LIMIT)return {ok:false,message:`You can carry only ${ITEM_LIMIT} ${id==='medkit'?'medkits':id==='fireGrenade'?'incendiary grenades':'frag grenades'}.`};
    if(id==='armor'&&state.shield>=60)return {ok:false,message:'Your armor is already full.'};
    if(state.credits<offer.cost)return {ok:false,message:`Not enough coins. You need ${offer.cost-state.credits} more.`};
    state.credits-=offer.cost;
    if(offer.kind==='upgrade'){const [gun,upgrade]=id.split('.');state.upgrades[gun][upgrade]++;if(upgrade==='magazine')state.magazineBonuses[gun]+=MAGAZINE_STEPS[gun];}
    else if(offer.kind==='item')state.items[id]++;
    else state.shield=Math.min(60,state.shield+40);
    return {ok:true,message:`Purchased ${offer.label}.`};
  }
  function rewardKill(variant='normal'){
    const amount=Object.prototype.hasOwnProperty.call(REWARDS,variant)?REWARDS[variant]:0;
    state.credits=Math.min(CREDIT_LIMIT,state.credits+amount);return amount;
  }
  function migrateEnemyRewards(ids=[]){if(state.enemyRewardsVersion===1)return {ok:false,alreadyClaimed:true,message:'Enemy rewards already migrated.'};for(const id of ids)if(validEnemyRewardId(id))state.claimedRewards[id]=true;state.enemyRewardsVersion=1;state.xp=earnedKillXP(state.claimedRewards,state.killScores)+(state.replayXP||0);return {ok:true,amount:0,message:'Existing coins preserved.'};}
  const REPLAY_BOUNTY=.45;
  function claimEnemyReward(id,variant,replayId=null){
    if(!validEnemyRewardId(id)||!isEnemyRewardVariant(variant))return {ok:false,message:'Unknown enemy reward.'};
    if(state.claimedRewards[id]){
      // Replays still pay: full XP and a replay bounty of 45% of the first-kill coins,
      // so a cleared operation is always worth playing again. First-kill windfalls stay one-time.
      // Only inside an active replay of an already-cleared operation, once per enemy per attempt:
      // a checkpoint restore or a first playthrough can never farm it.
      const tag=variant==='paid'?null:parseRewardVariant(variant);
      if(!tag||typeof replayId!=='string'||!Object.values(state.replayAttempts).includes(replayId)||state.replayBounties[replayId]?.[id])return {ok:false,alreadyClaimed:true,amount:0,message:'Enemy reward already paid.'};
      for(const key of Object.keys(state.replayBounties))if(!Object.values(state.replayAttempts).includes(key))delete state.replayBounties[key];
      (state.replayBounties[replayId]??={})[id]=true;
      const previous=playerLevel(state.xp),xp=enemyXP(tag.variant);state.replayXP=Math.min(1000000,(state.replayXP||0)+xp);state.xp=earnedKillXP(state.claimedRewards,state.killScores)+state.replayXP;
      const base=Object.prototype.hasOwnProperty.call(REWARDS,tag.variant)?REWARDS[tag.variant]:0,amount=Math.ceil(base*REPLAY_BOUNTY)+tag.bonus;state.credits=Math.min(CREDIT_LIMIT,state.credits+amount);
      const current=playerLevel(state.xp),levelUp=current.level>previous.level?{level:current.level,points:current.points-previous.points}:null;
      return {ok:true,replay:true,alreadyClaimed:true,amount,xp,...(levelUp?{levelUp}:{}),message:`+${amount} coins`};
    }
    const previous=playerLevel(state.xp);
    state.claimedRewards[id]=true;
    const tag=variant==='paid'?null:parseRewardVariant(variant);
    const xp=tag?enemyXP(tag.variant):0;
    if(xp)state.killScores[id]=xp;
    state.xp=earnedKillXP(state.claimedRewards,state.killScores);
    const current=playerLevel(state.xp);
    const levelUp=xp&&current.level>previous.level?{level:current.level,points:current.points-previous.points}:null;
    const amount=tag?rewardKill(tag.variant)+tag.bonus:0;
    if(tag?.bonus)state.credits=Math.min(CREDIT_LIMIT,state.credits+tag.bonus);
    return {ok:true,amount,xp,...(levelUp?{levelUp}:{}),message:`+${amount} coins`};
  }
  function beginReplayAttempt(operation,token){const id=`replay.${operation}.${token}`;if(!replayReward(id))return {ok:false,message:'Unknown replay operation.'};state.replayAttempts[operation]=id;return {ok:true,rewardId:id,message:'Replay started.'};}
  function claimReward(id){const reward=cashReward(id);if(reward?.token&&state.replayAttempts[reward.operation]!==id)return {ok:false,expired:true,message:'This replay attempt is no longer active.'};if(!reward)return {ok:false,message:'Unknown coin reward.'};if(state.claimedRewards[id])return {ok:false,alreadyClaimed:true,message:'Already collected.'};state.claimedRewards[id]=true;state.credits=Math.min(CREDIT_LIMIT,state.credits+reward.amount);if(Number.isInteger(reward.xp)&&reward.xp>0){state.replayXP=Math.min(1000000,(state.replayXP||0)+reward.xp);state.xp=earnedKillXP(state.claimedRewards,state.killScores)+state.replayXP;}return {ok:true,amount:reward.amount,...(reward.xp?{xp:reward.xp}:{}),message:`+${reward.amount} coins · ${reward.label}`};}
  function consume(item){
    if(!['medkit','grenade','fireGrenade'].includes(item)||state.items[item]<=0)return false;
    state.items[item]--;return true;
  }
  function stats(type,base={}){
    const key=type==='carbine'?'rifle':type,upgrades=GUNS.includes(key)?state.upgrades[key]:{damage:0,magazine:0,reload:0};
    const capacity=integer(base.capacity,1,10000,12),reload=clamp(base.reload,0,100,1.3),interval=clamp(base.interval,.001,100,.2);
    return {damage:clamp(base.damage,1,10000,1)+damageBonus(key,upgrades.damage),capacity:capacity+(state.magazineBonuses[key]??0),reload:Math.max(.5,reload-reloadStep(key)*upgrades.reload),interval};
  }
  restore(snapshot);
  return {state,getOffers,purchase,rewardKill,beginReplayAttempt,claimReward,claimEnemyReward,migrateEnemyRewards,consume,stats,serialize,restore};
}

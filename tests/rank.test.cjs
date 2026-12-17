const {test}=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs');
const {RANK_PATH,MAX_RANK,rankFromXP,normalizeRankPicks,pendingRankPicks,chooseRankPick,rankEffects,rankAbilitySkill,otherRankSide,RANK_GLYPHS}=require('../src/rank.js');
const {createCampaignProfile,normalizeCampaignProfile,CAMPAIGN_PROFILE_KEY}=require('../src/campaign-profile.js');
const {createEconomy}=require('../src/economy.js');
const {createRankGadgets,GADGET_RULES}=require('../src/rank-gadgets.js');
const {abilityForSkill}=require('../src/field-ability.js');
const {playerLevel}=require('../src/player-level.js');
const rankXP=rank=>{let xp=0,next=150;for(let r=1;r<rank;r++){xp+=next;next+=50;}return xp;};
function kills(xp){const claimedRewards={},killScores={};for(let i=0;xp>0;i++){const id=`kill.security.${i}`,score=Math.min(15,xp);claimedRewards[id]=true;killScores[id]=score;xp-=score;}return {claimedRewards,killScores,enemyRewardsVersion:1};}
function storage(){const values=new Map();return {values,getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};}

test('ten ranks, each from 2 to 10 offers exactly two big unlocks with an icon',()=>{
 assert.equal(MAX_RANK,10);assert.deepEqual(RANK_PATH.map(step=>step.rank),[2,3,4,5,6,7,8,9,10]);
 const ids=RANK_PATH.flatMap(step=>step.options.map(o=>o.id));assert.equal(new Set(ids).size,18);
 for(const step of RANK_PATH){assert.equal(step.options.length,2);for(const o of step.options){assert.ok(o.name&&o.text.length<70,o.id);assert.ok(RANK_GLYPHS[o.icon],o.icon);}}
 assert.deepEqual(otherRankSide(3,'shove').id,'dash');
});
test('rank uses the old XP curve and caps at 10, so old operator levels map straight to rank',()=>{
 assert.deepEqual(rankFromXP(0),{rank:1,xp:0,next:150,max:false});
 assert.equal(rankFromXP(rankXP(4)).rank,4);assert.equal(rankFromXP(rankXP(4)-1).rank,3);
 for(const xp of [0,500,1234,3149,3150,9000])assert.equal(rankFromXP(xp).rank,Math.min(10,playerLevel(xp).level));
 const max=rankFromXP(rankXP(14));assert.equal(max.rank,10);assert.equal(max.max,true);assert.equal(max.xp,max.next,'max rank shows a full bar');
 assert.equal(rankFromXP(-5).rank,1);assert.equal(rankFromXP(NaN).rank,1);
});
test('picks are one valid side per reached rank; waiting picks are listed lowest first',()=>{
 assert.deepEqual(normalizeRankPicks({2:'turret',3:'turret','4':'drone',5:'nope',11:'x',x:'dash'}),{2:'turret',4:'drone'});
 assert.deepEqual(normalizeRankPicks(null),{});assert.deepEqual(normalizeRankPicks(['turret']),{});
 assert.deepEqual(pendingRankPicks({},1),[]);assert.deepEqual(pendingRankPicks({},4),[2,3,4]);assert.deepEqual(pendingRankPicks({3:'dash'},4),[2,4]);
 assert.deepEqual(pendingRankPicks({},10).length,9);
});
test('choosing checks the rank is reached and the option belongs to it; swapping sides is free',()=>{
 assert.equal(chooseRankPick({},5,'fire',4).ok,false);
 assert.equal(chooseRankPick({},2,'dash',4).ok,false);
 assert.equal(chooseRankPick({},12,'turret',10).ok,false);
 const first=chooseRankPick({},2,'turret',2);assert.ok(first.ok);assert.deepEqual(first.picks,{2:'turret'});
 const swap=chooseRankPick(first.picks,2,'grenades',2);assert.ok(swap.ok);assert.deepEqual(swap.picks,{2:'grenades'});
});
test('effects: each side does its one big thing, and Daily Breach gets none of it',()=>{
 const none=rankEffects({});assert.equal(none.turrets,0);assert.equal(none.ability,null);assert.equal(none.magMultiplier,1);assert.equal(none.critMultiplier,null);
 const a=rankEffects({2:'turret',3:'shove',4:'drone',5:'fire',6:'drum',7:'mines',8:'overdrive',9:'secondgun',10:'swarm'});
 assert.equal(a.turrets,3);assert.ok(a.turretRate>1);assert.equal(a.ability,'shove');assert.ok(a.medicDrone);assert.equal(a.rounds,'fire');assert.equal(a.magMultiplier,1.5);assert.ok(a.mines);assert.ok(a.overdrive);assert.ok(a.secondGun);assert.ok(a.gold);assert.equal(a.nuke,false);
 const b=rankEffects({2:'grenades',3:'dash',4:'secondwind',5:'shock',6:'fasthands',7:'decoy',8:'crits',9:'plate',10:'nuke'});
 assert.equal(b.bonusGrenades,2);assert.ok(b.grenadeRadius>1.35*1.5);assert.equal(b.ability,'dash');assert.ok(b.secondWind);assert.equal(b.rounds,'shock');assert.ok(b.fastHands);assert.ok(b.decoy);assert.equal(b.critMultiplier,3);assert.equal(b.armorPlate,50);assert.ok(b.gold&&b.nuke);
 const daily=rankEffects(b,{daily:true});assert.equal(daily.bonusGrenades,0);assert.equal(daily.armorPlate,0);assert.equal(daily.critMultiplier,null);assert.equal(daily.gold,false);
});
test('V uses the existing abilities: basic break-away until rank 3, then Shield shove or the long Dash',()=>{
 assert.equal(abilityForSkill(rankAbilitySkill(rankEffects({}))).name,'Break away');
 assert.equal(abilityForSkill(rankAbilitySkill(rankEffects({3:'shove'}))).id,'guard');
 const dash=abilityForSkill(rankAbilitySkill(rankEffects({3:'dash'})));assert.equal(dash.id,'escape');assert.ok(dash.duration>abilityForSkill('none').duration);
});
test('save migration: an old profile keeps cash and guns, its XP becomes a rank and every reached rank waits as a pick',()=>{
 const old={version:1,revision:7,purchaseRevision:7,economy:{credits:2210,...kills(rankXP(5)+40),upgrades:{rifle:{damage:2,magazine:1,reload:0}}},primary:'smg',unlocked:['carbine','smg','shotgun']};
 const migrated=normalizeCampaignProfile(old);
 assert.equal(migrated.economy.credits,2210);assert.deepEqual(migrated.unlocked,['carbine','smg','shotgun']);assert.equal(migrated.primary,'smg');assert.equal(migrated.economy.upgrades.rifle.damage,2);
 assert.equal(migrated.picks,undefined,'old saves have no picks yet');
 const economy=createEconomy(migrated.economy);assert.equal(rankFromXP(economy.state.xp).rank,5);assert.deepEqual(pendingRankPicks(migrated.picks,5),[2,3,4,5]);
 const withPicks=normalizeCampaignProfile({...old,picks:{2:'turret',3:'bogus'}});assert.deepEqual(withPicks.picks,{2:'turret'},'invalid picks are dropped, valid ones kept');
});
test('the profile saves a pick only for a reached rank and keeps it across reloads and swaps',async()=>{
 const store=storage(),economy=createEconomy({credits:300,...kills(rankXP(3))}),profile=createCampaignProfile({storage:store,economy});
 assert.equal((await profile.purchaseOffer('rank.4.drone')).ok,false,'rank 4 not reached');
 assert.equal((await profile.purchaseOffer('rank.2.dash')).ok,false,'dash is a rank 3 option');
 const result=await profile.purchaseOffer('rank.2.turret');assert.ok(result.ok);assert.equal(economy.state.credits,300,'picks are free');
 assert.deepEqual(JSON.parse(store.getItem(CAMPAIGN_PROFILE_KEY)).picks,{2:'turret'});
 assert.ok((await profile.purchaseOffer('rank.3.shove')).ok);
 const again=createCampaignProfile({storage:store,economy:createEconomy()});assert.deepEqual(again.state.picks,{2:'turret',3:'shove'});
 assert.ok((await again.purchaseOffer('rank.2.grenades')).ok,'free swap at base');assert.deepEqual(again.state.picks,{2:'grenades',3:'shove'});
 assert.deepEqual(normalizeCampaignProfile(again.serialize()).picks,{2:'grenades',3:'shove'},'backups and deployment links carry the picks');
});
const enemy=(x,z,hp=2)=>({x,z,hp,maxHp:hp,radius:.32,spawnDelay:0});
test('auto-turrets shoot the nearest visible roach on a cooldown; swarm adds two more and fires faster',()=>{
 const gadgets=createRankGadgets();gadgets.configure(rankEffects({2:'turret'}));const player={x:0,z:0,hp:100,maxHp:100},near=enemy(3,0),far=enemy(7.5,0),hits=[];
 const ctx={player,enemies:[far,near],combat:true,damage:(e,amount,source)=>{hits.push([e,amount,source]);e.hp=Math.max(0,e.hp-amount);},trace(){}};
 gadgets.update(.05,ctx);assert.equal(hits.length,0,'first shot waits for its cooldown');for(let i=0;i<8;i++)gadgets.update(.05,ctx);
 assert.equal(hits[0][0],near);assert.equal(hits[0][2],'turret');const count=hits.length;gadgets.update(.05,ctx);assert.equal(hits.length,count,'cooldown between shots');
 const blocked=[];gadgets.update(1,{...ctx,lineOfSight:()=>false,damage:(...a)=>blocked.push(a)});assert.equal(blocked.length,0,'walls block turrets');
 const swarm=createRankGadgets();swarm.configure(rankEffects({2:'turret',10:'swarm'}));assert.equal(swarm.state.turrets.length,3);
});
test('medic drone heals only in a fight; mines arm, then blow up roaches that walk onto them',()=>{
 const gadgets=createRankGadgets();gadgets.configure(rankEffects({4:'drone',7:'mines'}));const player={x:0,z:0,hp:50,maxHp:100};let healed=0;
 gadgets.update(1,{player,enemies:[],combat:false,heal:a=>healed+=a});assert.equal(healed,0);
 gadgets.update(.1,{player,enemies:[],combat:true,heal:a=>healed+=a});assert.ok(Math.abs(healed-GADGET_RULES.drone.healPerSecond*.1)<1e-9);
 for(let t=0;t<GADGET_RULES.mine.interval;t+=.1)gadgets.update(.1,{player,enemies:[],combat:true});assert.equal(gadgets.state.mines.length,1);
 const victim=enemy(.5,0,8),bystander=enemy(5,5,8),hits=[];let boom=0;
 gadgets.update(.1,{player:{...player,x:20},enemies:[victim,bystander],combat:false,damage:(e,a)=>hits.push([e,a]),explode:()=>boom++});
 assert.equal(boom,1);assert.deepEqual(hits,[[victim,GADGET_RULES.mine.damage]]);assert.equal(gadgets.state.mines.length,0);
});
test('decoy beacon pulls nearby roaches when you get hurt, then breaks or expires; burn and shock rounds hit extra',()=>{
 const gadgets=createRankGadgets();gadgets.configure(rankEffects({7:'decoy'}));const player={x:2,z:2,hp:80,maxHp:100};
 assert.equal(gadgets.decoyTarget(enemy(3,3)),null);assert.ok(gadgets.onPlayerHurt(player));assert.equal(gadgets.onPlayerHurt(player),false,'one at a time, on cooldown');
 const lure=gadgets.decoyTarget(enemy(4,4));assert.ok(lure);assert.equal(lure.x,2);assert.equal(gadgets.decoyTarget(enemy(40,40)),null);
 for(let i=0;i<GADGET_RULES.decoy.hp;i++)gadgets.biteDecoy();gadgets.update(.05,{player,enemies:[]});assert.equal(gadgets.state.decoy,null);
 const burning=enemy(0,0,5),burns=[];assert.ok(gadgets.ignite(burning));for(let t=0;t<4;t+=.1)gadgets.update(.1,{player,enemies:[burning],damage:(e,a,s)=>{burns.push(s);e.hp-=a;}});assert.equal(burns.filter(s=>s==='burn').length,3);assert.equal(burning.burn,null);
 const source=enemy(0,0),a=enemy(1,0),b=enemy(2,0),c=enemy(3,0),far=enemy(9,0);assert.deepEqual(gadgets.shockTargets(source,[source,c,far,b,a]),[a,b]);
});
test('main wires ranks: no picks in Daily, second wind before defeat, plate before health, menu pick at base',()=>{
 const s=fs.readFileSync('src/main.js','utf8');
 assert.match(s,/rankEffects\(campaignProfile\.state\.picks,\{daily:!!\(typeof DAILY_DAY!=='undefined'&&DAILY_DAY\)\|\|/);
 assert.match(s,/function end\(win\)\{if\(!win&&typeof trySecondWind==='function'&&trySecondWind\(\)\)return;/);
 assert.match(s,/if\(typeof rankPlate!=='undefined'&&rankPlate>0\)\{const blocked=Math\.min\(rankPlate,damage\)/);
 assert.match(s,/onRankPick:async\(rank,id\)=>\{if\(typeof DAILY_DAY!=='undefined'&&DAILY_DAY\)return \{ok:false/);
 assert.match(s,/if\(!isSafeToShop\(\)\)return \{ok:false,message:'Pick your unlock at base before deployment\.'\}/);
 assert.match(s,/notice\.textContent=`RANK \$\{level\} · PICK 1 OF 2 AT BASE`/);
});

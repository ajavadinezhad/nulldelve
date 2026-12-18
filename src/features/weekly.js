/**
 * Weekly challenge: one cleared operation replayed with two modifiers that are
 * the same for everyone that week. Beating it once a week pays a chest.
 * Modifiers are listed before deploying, so there is nothing hidden to learn.
 */
import {hashSeed,createRng} from '../enemy-squads.js?v=hordetop-r83';

export const WEEKLY_MODIFIERS=Object.freeze({
 fast:Object.freeze({name:'Fast roaches',text:'Roaches move 25% faster.',enemy:{speed:1.25}}),
 tough:Object.freeze({name:'Thick shells',text:'Roaches have 40% more health.',enemy:{hp:1.4}}),
 glass:Object.freeze({name:'Glass cannon',text:'You deal 40% more damage and take 40% more.',player:{damage:1.4,damageTaken:1.4}}),
 chain:Object.freeze({name:'Chain reaction',text:'Every kill bursts and hurts nearby roaches.',player:{volatileKills:true}}),
 elites:Object.freeze({name:'Elite swarm',text:'Elite roaches are four times as common.',eliteBoost:4}),
 sprint:Object.freeze({name:'Adrenaline',text:'You move 15% faster but have 25 less max health.',player:{move:1.15,bonusHp:-25}})
});
const ROTATION=['breach','command','research','containment','nest','hospital','freight','signal','canteen','dormitory','office'];

/** This week's challenge for a player: an operation they have cleared, plus two modifiers. */
export function weeklyChallenge(week,completed=[]){
 const rng=createRng(hashSeed('weekly-challenge|'+week)),keys=Object.keys(WEEKLY_MODIFIERS),mods=[];
 while(mods.length<2){const k=keys[Math.floor(rng()*keys.length)%keys.length];if(!mods.includes(k))mods.push(k);}
 const cleared=ROTATION.filter(id=>completed.includes(id));
 const operation=cleared.length?cleared[Math.floor(rng()*cleared.length)%cleared.length]:null;
 return {week,operation,modifiers:mods,rewardId:'weekly.'+week};
}
export function weeklyPlayerEffects(mods=[]){return mods.map(k=>WEEKLY_MODIFIERS[k]?.player).filter(Boolean);}
export function weeklyEnemyScale(mods=[]){let hp=1,speed=1;for(const k of mods){const e=WEEKLY_MODIFIERS[k]?.enemy;if(e){hp*=e.hp??1;speed*=e.speed??1;}}return {hp,speed};}
export function weeklyEliteBoost(mods=[]){return mods.reduce((b,k)=>b*(WEEKLY_MODIFIERS[k]?.eliteBoost??1),1);}

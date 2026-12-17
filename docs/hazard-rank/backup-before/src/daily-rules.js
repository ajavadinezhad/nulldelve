/** Rule modifiers for the seeded Daily Breach twists. */
export function dailyRules(baseRules,twistId){
 const r={...baseRules,pickupScale:1};
 if(twistId==='scarce-ammo'){r.primaryReserve=baseRules.primaryReserve/2;r.pistolReserve=baseRules.pistolReserve/2;r.pickupScale=.5;}
 else if(twistId==='glass-shell'){r.damage=2;r.hp=baseRules.hp*.5;}
 return Object.freeze(r);
}
/** Only plain enemies change; bosses and special variants are untouched. */
export function dailyVariant(variant,twistId,index){
 if(variant!=='normal')return variant;
 if(twistId==='runner-swarm'&&index%2===0)return 'runner';
 if(twistId==='heavy-shells'){if(index%6===3)return 'brute';if(index%9===5)return 'sentinel';}
 return variant;
}
export function blackoutLevel(tSeconds,reduced=false){const t=((tSeconds%30)+30)%30;return t>=25?(reduced?.35:.08):1;}
export const FOG_SCALE=Object.freeze({'thick-fog':2/3});
/** Mirrors DAILY_TWISTS ids (kept here to avoid an import cycle through campaign-operations); a test keeps them in sync. */
export const DAILY_TWIST_IDS=Object.freeze(['blackout','scarce-ammo','runner-swarm','glass-shell','thick-fog','heavy-shells']);

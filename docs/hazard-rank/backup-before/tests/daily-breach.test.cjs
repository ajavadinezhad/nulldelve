const {test}=require('node:test'),assert=require('node:assert/strict');
const {DAILY_TWISTS,dayKey,dayNumber,dailyChallenge,msUntilReset,dailyUnlocked,createDailyAttempts}=require('../src/daily-breach.js');
const {CAMPAIGN_OPERATIONS}=require('../src/campaign-operations.js');
const OPS=CAMPAIGN_OPERATIONS.map(o=>o.id);
const mem=()=>{const m=new Map();return {getItem:k=>m.has(k)?m.get(k):null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};};
const keyAt=n=>dayKey(n*86400e3);
test('twist ids and order',()=>{
 assert.deepEqual(DAILY_TWISTS.map(t=>t.id),['blackout','scarce-ammo','runner-swarm','glass-shell','thick-fog','heavy-shells']);
 assert.ok(DAILY_TWISTS.every(t=>t.name&&t.rule));assert.equal(dayNumber('1970-01-02'),1);
});
test('seed formula',()=>{
 for(const key of ['2026-12-14','2026-12-15','2027-03-01','1970-01-01']){const d=dayNumber(key),c=dailyChallenge(key);
  assert.equal(c.operation,OPS[(5*d+3)%8]);assert.equal(c.twist,DAILY_TWISTS[(5*d+1)%6].id);}
});
test('never repeats yesterday',()=>{
 const base=dayNumber('2026-12-14');let prev=dailyChallenge(keyAt(base));
 for(let i=1;i<=400;i++){const c=dailyChallenge(keyAt(base+i));assert.notEqual(c.operation,prev.operation);assert.notEqual(c.twist,prev.twist);prev=c;}
});
test('challenge is fixed by start day',()=>{
 assert.deepEqual(dailyChallenge('2026-12-14'),dailyChallenge('2026-12-14'));assert.equal(dailyChallenge('2026-12-14').day,'2026-12-14');
 const t=Date.UTC(2026,11,14,23,59,59);assert.equal(dayKey(t),'2026-12-14');assert.equal(dayKey(t+2000),'2026-12-15');
});
test('msUntilReset',()=>{assert.equal(msUntilReset(Date.UTC(2026,11,14,18,0)),6*3600e3);});
test('attempts',()=>{
 const s=mem(),a=createDailyAttempts(s),d='2026-12-14';
 assert.equal(a.status(d),'fresh');a.abandon(d);assert.equal(a.status(d),'fresh');
 a.markCombat(d);assert.equal(a.status(d),'combat');assert.deepEqual(a.finish(d),{ranked:true});
 assert.equal(a.status(d),'ranked-used');assert.deepEqual(a.finish(d),{ranked:false});
 const e='2026-12-15';a.markCombat(e);a.abandon(e);assert.equal(a.status(e),'ranked-used');
 assert.equal(createDailyAttempts(s).status(d),'ranked-used');
});
test('attempts keep only 7 days and survive corrupt storage',()=>{
 const s=mem(),a=createDailyAttempts(s);
 for(let i=1;i<=10;i++)a.markCombat('2026-12-'+String(i).padStart(2,'0'));
 assert.equal(Object.keys(JSON.parse(s.getItem('nulldelve.daily.v1')).days).length,7);
 const bad=mem();bad.setItem('nulldelve.daily.v1','{nope');assert.equal(createDailyAttempts(bad).status('2026-12-14'),'fresh');
});
test('dailyUnlocked',()=>{
 const s=mem();assert.equal(dailyUnlocked(s),false);
 s.setItem('nulldelve.records.v1',JSON.stringify({['campaign:'+OPS[0]+':normal']:{elapsed:100,kills:3}}));
 assert.equal(dailyUnlocked(s),true);
});
test('dailyUnlocked follows campaign progress, which a cloud restore brings back without the records',()=>{
 const s=mem();s.setItem('nulldelve.campaign.v1',JSON.stringify({version:1,completed:[OPS[0]]}));
 assert.equal(s.getItem('nulldelve.records.v1'),null);assert.equal(dailyUnlocked(s),true);
 const other=mem();other.setItem('nulldelve.campaign.v1',JSON.stringify({version:1,completed:[]}));assert.equal(dailyUnlocked(other),false);
 const broken=mem();broken.setItem('nulldelve.campaign.v1','{nope');assert.equal(dailyUnlocked(broken),false);
});

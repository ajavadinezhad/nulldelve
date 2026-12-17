const {test}=require('node:test'),assert=require('node:assert/strict');
const {encounterQueues,OPERATIONS}=require('./mission-ammo-balance.test.cjs');
test('each operation introduces its own new roach type and ends with a boss or the Breach last stand',()=>{
 const queues=encounterQueues('normal'),seen=new Set(),debuts={};
 for(const [operation,ids] of Object.entries(OPERATIONS)){const fresh=[...new Set(ids.flatMap(id=>queues[id]))].filter(v=>!seen.has(v));debuts[operation]=fresh.sort();fresh.forEach(v=>seen.add(v));}
 assert.deepEqual(debuts,{breach:['normal','runner'],command:['boss','brute'],research:['charger'],containment:['sentinel'],nest:['screecher'],hospital:['leaper'],freight:['spitter'],signal:['mender']});
 for(const [operation,ids] of Object.entries(OPERATIONS))if(operation!=='breach')assert.ok(ids.some(id=>queues[id].includes('boss')),operation+' has a Matriarch fight');
 for(const operation of ['research','containment','nest','hospital','freight','signal'])assert.ok(queues[OPERATIONS[operation].at(-1)].includes('boss'),operation+' ends on its Matriarch');
});
test('first sight returns the new roach types and each has a one-picture intro card',()=>{
 const {createMutationNotes,roachIntroMarkup}=require('../src/mutation-notes.js');
 const notes=createMutationNotes(null),seen=[{variant:'leaper',hp:7,x:0,z:0},{variant:'leaper',hp:7,x:1,z:0},{variant:'spitter',hp:6,x:0,z:1}];
 assert.deepEqual(notes.record(seen,()=>true),['leaper','spitter']);assert.equal(notes.record(seen,()=>true),false);
 for(const id of ['runner','brute','boss','charger','sentinel','screecher','leaper','spitter','mender']){const card=roachIntroMarkup(id);assert.ok(card.name&&card.warning.split(' ').length<=4,id);assert.match(card.art,/^<svg /);}
 assert.equal(roachIntroMarkup('nope'),null);
 assert.match(require('node:fs').readFileSync('src/main.js','utf8'),/const freshRoaches=mutationNotes\.record\(enemies,visible\);if\(Array\.isArray\(freshRoaches\)&&typeof showRoachIntro==='function'\)/);
});

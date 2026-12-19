const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
test('gun swap card compares damage, magazine and fire rate',async()=>{
 const {gunSwapStats}=await import(path.join(root,'src/gun-swap.js'));
 assert.deepEqual(gunSwapStats({baseDamage:2,pellets:6,interval:.8,capacity:6}),{damage:12,mag:6,rate:1.3});
 assert.deepEqual(gunSwapStats({baseDamage:1.5,interval:.085,capacity:60}),{damage:1.5,mag:60,rate:11.8});
});
test('stepping on a weapon case asks before swapping, and a swapped-out field gun stays on the floor',()=>{
 const main=fs.readFileSync(path.join(root,'src/main.js'),'utf8');
 assert.match(main,/function updateWeaponCases\(\)\{[^\n]*offerWeaponCase\(c\)/);
 assert.doesNotMatch(main,/function updateWeaponCases\(\)\{[^\n]*equipFieldGun\(/);
 assert.match(main,/function takeWeaponCase\(c\)\{[\s\S]{0,400}spawnWeaponCase\(player\.x,player\.z,old\.id,\{state:old\.state,declined:true/);
 assert.match(main,/gunSwap\?\.isOpen\(\)\);\}/,'an open swap card pauses the run');
});

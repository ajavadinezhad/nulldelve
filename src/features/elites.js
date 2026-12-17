/**
 * Elite roaches: an ordinary roach with one visible twist and a better drop.
 * One twist each, shown by a coloured halo and a short toast, so nothing new
 * has to be learned: "it glows, it's tougher, it drops ammo".
 */
export const ELITE_TWISTS=Object.freeze({
 armored:Object.freeze({name:'Armoured',color:0x9fb4c7,hp:3,speed:1,text:'Takes three times the hits'}),
 swift:Object.freeze({name:'Swift',color:0x7bd88f,hp:1.6,speed:1.4,text:'Moves much faster'}),
 volatile:Object.freeze({name:'Volatile',color:0xff6a2b,hp:1.8,speed:1.05,text:'Explodes when it dies. Keep your distance'}),
 splitter:Object.freeze({name:'Splitter',color:0xc77dff,hp:1.8,speed:1,text:'Splits into two runners when it dies'})
});
const KINDS=Object.keys(ELITE_TWISTS);
const NEVER=new Set(['boss','runner']);

/** Chance that a spawn becomes an elite. Off in Daily, the weekly challenge's fixed rules decide there. */
export function eliteChance({operationIndex=0,hordeWave=0,mission='campaign',daily=false,bootcamp=false,boost=1}={}){
 if(daily||bootcamp)return 0;
 if(mission==='horde')return hordeWave<3?0:Math.min(.12,.035+.005*hordeWave)*boost;
 if(operationIndex<1)return 0;
 return Math.min(.1,.04+.006*operationIndex)*boost;
}
/** Picks a twist for a spawn, or null. */
export function rollElite(variant,chance,rng=Math.random){
 if(NEVER.has(variant)||!(chance>0)||rng()>=chance)return null;
 return KINDS[Math.floor(rng()*KINDS.length)%KINDS.length];
}
/** Applies a twist's numbers to an enemy in place. */
export function applyTwist(enemy,twist){
 const t=ELITE_TWISTS[twist];if(!t||!enemy)return enemy;
 enemy.elite=true;enemy.twist=twist;enemy.maxHp=enemy.hp=Math.max(1,Math.ceil((enemy.maxHp??enemy.hp)*t.hp));
 if(Number.isFinite(enemy.speed))enemy.speed*=t.speed;
 if(enemy.mesh?.scale)enemy.mesh.scale.multiplyScalar(1.22);
 return enemy;
}
/** A halo ring that marks the twist; added under the roach. */
export function eliteHalo(THREE,twist){
 const t=ELITE_TWISTS[twist];if(!t||!THREE)return null;
 const mesh=new THREE.Mesh(new THREE.RingGeometry(.5,.62,24),new THREE.MeshBasicMaterial({color:t.color,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide}));
 mesh.rotation.x=-Math.PI/2;mesh.position.y=.06;mesh.name='elite-halo';return mesh;
}

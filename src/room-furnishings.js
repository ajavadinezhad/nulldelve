import {propCover,buildProps} from './prop-kit.js?v=hordetop-r83';
/**
 * r72 furnishing pass for the original sectors. Rooms keep their outer walls,
 * doors, devices, puzzle pieces, spawn corners and objective centres; these props
 * only add themed cover and partial partitions inside them (validated by
 * tests/level-overhaul.test.cjs with a flood fill over the real carved grid).
 * The Insertion crate puzzle room is deliberately left untouched.
 */
export const ROOM_FURNISHINGS=Object.freeze([
 // ARCHIVE: shelving aisles and a reading table.
 {room:'ARCHIVE',t:'shelf',x:3,z:9.5,w:.8,h:3},{room:'ARCHIVE',t:'shelf',x:10.6,z:8,w:.8,h:2.4},{room:'ARCHIVE',t:'table',x:9,z:10.4,w:2,h:1},
 // SECURITY: front desk and a holding-cell partition.
 {room:'SECURITY',t:'desk',x:21,z:12.6,w:2,h:.9},{room:'SECURITY',t:'partition',x:25.6,z:5.6,w:.18,h:3},
 // STORAGE: racks along the walls.
 {room:'STORAGE',t:'shelf',x:18.45,z:28.4,w:.7,h:2.8},{room:'STORAGE',t:'crates',x:28,z:23.2,w:.9,h:.9},
 // COMMAND: operator console rows.
 {room:'COMMAND',t:'console',x:40.6,z:12.6,w:2.2,h:.6},{room:'COMMAND',t:'console',x:42,z:6.8,w:2.2,h:.6},{room:'COMMAND',t:'desk',x:35,z:7,w:1.6,h:.9},
 // EXTRACTION: equipment cases by the landing zone.
 {room:'EXTRACTION',t:'crates',x:43.6,z:22.2,w:1,h:1},{room:'EXTRACTION',t:'locker',x:33.45,z:30.4,w:.7,h:2},
 // MAINTENANCE: a workshop with benches, tool lockers and a half wall.
 {room:'MAINTENANCE',t:'wall',x:11,z:45.2,w:.4,h:4.4},{room:'MAINTENANCE',t:'table',x:15.5,z:47.5,w:3,h:1.1},{room:'MAINTENANCE',t:'shelf',x:15.5,z:43.4,w:4,h:.6},
 {room:'MAINTENANCE',t:'locker',x:19.45,z:57,w:.7,h:3},{room:'MAINTENANCE',t:'table',x:14,z:55.6,w:2.6,h:1.1},{room:'MAINTENANCE',t:'shelf',x:2.45,z:50,w:.7,h:3},
 // GENERATOR: machinery hall.
 {room:'GENERATOR',t:'ac',x:31.5,z:59.4,w:2.4,h:2},{room:'GENERATOR',t:'ac',x:41.5,z:49.5,w:2,h:2.4},
 // BIO LAB: lab benches.
 {room:'BIO LAB',t:'counter',x:56,z:12.2,w:3,h:1},{room:'BIO LAB',t:'counter',x:53.6,z:9.3,w:1,h:2.4},{room:'BIO LAB',t:'sink',x:68.45,z:5.6,w:.7,h:2},
 // REACTOR: a pipe barrier along the north wall.
 {room:'REACTOR',t:'barrier',x:63.5,z:24.4,w:2.5,h:.6},
 // TRANSIT: a platform edge and benches.
 {room:'TRANSIT',t:'barrier',x:59.5,z:55.6,w:4,h:.5},{room:'TRANSIT',t:'bench',x:67.4,z:46.5,w:.6,h:2.4},
 // CONTAINMENT: specimen tanks.
 {room:'CONTAINMENT',t:'freezer',x:89.5,z:23.5,w:2.4,h:.7},{room:'CONTAINMENT',t:'freezer',x:93,z:27,w:.7,h:2.4},
 // EVACUATION: waiting benches.
 {room:'EVACUATION',t:'bench',x:80,z:47.6,w:3,h:.6},{room:'EVACUATION',t:'bench',x:86,z:47.6,w:3,h:.6},{room:'EVACUATION',t:'crates',x:96.4,z:56,w:.9,h:.9},
 // Second pass: denser rooms and partial partitions in the big halls.
 {room:'MAINTENANCE',t:'shelf',x:12,z:61.6,w:4,h:.6},{room:'MAINTENANCE',t:'crates',x:3,z:61.4,w:1.2,h:1.2},
 {room:'GENERATOR',t:'barrier',x:26,z:57,w:.6,h:3},{room:'GENERATOR',t:'barrier',x:44,z:56.5,w:.6,h:3},{room:'GENERATOR',t:'console',x:33,z:44.4,w:3,h:.6},
 {room:'TRANSIT',t:'wall',x:53,z:56.4,w:3,h:.4},{room:'TRANSIT',t:'bench',x:64,z:47.6,w:2.4,h:.6},{room:'TRANSIT',t:'stripe',x:60,z:49,w:14,h:.12},
 {room:'EVACUATION',t:'counter',x:82,z:54,w:3,h:.8},{room:'EVACUATION',t:'shelf',x:88,z:61.6,w:3,h:.6},
 {room:'BIO LAB',t:'counter',x:63,z:9.8,w:2,h:.8},
 // Gap fix r76: mid-room cover in the big fight rooms, off the room centre (hold zones) and the corners (spawns).
 {room:'REACTOR',t:'crates',x:56.4,z:27.8,w:1.1,h:1.1},{room:'REACTOR',t:'crates',x:63.6,z:33.2,w:1.1,h:1.1},{room:'CONTAINMENT',t:'crates',x:81.6,z:27.8,w:1.1,h:1.1},{room:'CONTAINMENT',t:'crates',x:90.4,z:33.2,w:1.1,h:1.1},{room:'TRANSIT',t:'crates',x:56.4,z:49.4,w:1.1,h:1.1},{room:'TRANSIT',t:'crates',x:63.6,z:56.6,w:1.1,h:1.1},{room:'EVACUATION',t:'crates',x:81.6,z:49.4,w:1.1,h:1.1},{room:'EVACUATION',t:'crates',x:90.4,z:56.6,w:1.1,h:1.1},
 // NEST CORE: collapsed debris (no furniture; the nest theme stays organic).
 {room:'NEST CORE',t:'crates',x:88,z:4.6,w:1.6,h:.9},
].map(Object.freeze));
export function furnishingCover(){return propCover(ROOM_FURNISHINGS);}
export function addRoomFurnishings(scene,cover){cover.push(...furnishingCover());return buildProps(scene,ROOM_FURNISHINGS,'room-furnishings');}

// The people of js/crowd.js without a page: the look mix (js/people-look.js: skin tones, hair colours, winter clothes),
// the baked meshes (roles, far level, motion) and the walkers' switch between the full and the simplified mesh.
// usage: node tests/people-look.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { crowdModels, streetModels, crowdBatch, lookOf, LOOKS, FAR_LOD } from '../js/crowd.js';
import { lookFor, heightFor, SKIN } from '../js/people-look.js';
import { createPedestrians, WALKER_FAR_LOD } from '../js/pedestrians.js';
import { visitorInstances } from '../js/visitors.js';

const rgb = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
const lum = (h) => { const [r, g, b] = rgb(h).map((c) => c / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };

// ---- 1) the look mix over every model and every palette row ----
let n = 0; const skins = [], hair = {}, tops = {}, legs = {}, shoes = {};
let longPadded = 0, coatLooks = 0, light = 0;
for (let mi = 0; mi < crowdModels.length; mi++) for (let r = 0; r < LOOKS; r++) {
  const m = crowdModels[mi], { look: L } = lookOf(mi, r);
  assert.deepEqual(L, lookFor(m, mi * 7919 + r * 104729 + 1), 'the same look for the same seed');
  n++; skins.push(L.skin);
  const [sr, sg, sb] = rgb(L.skin);
  assert.ok(sr > sg && sg > sb, 'a warm skin tone: ' + L.skin.toString(16));
  assert.ok(lum(L.skin) > 0.55 && lum(L.skin) < 0.9, 'light to medium skin: ' + L.skin.toString(16));
  if (lum(L.skin) > 0.72) light++;
  hair[L.hairKind] = (hair[L.hairKind] || 0) + 1;
  if (L.hairKind === 'grey') assert.equal(m.hair, 'balding', 'grey hair only on the older men');
  tops[L.topKind] = (tops[L.topKind] || 0) + 1; legs[L.legsKind] = (legs[L.legsKind] || 0) + 1; shoes[L.shoes] = (shoes[L.shoes] || 0) + 1;
  if (m.top === 'coat') { coatLooks++; if (L.topKind === 'long padded coat') longPadded++; }
  if (m.sameTopLegs) assert.equal(L.legs, L.top, 'a coat painted like its trousers keeps one colour for both');
}
const share = (o, ks) => ks.reduce((s, k) => s + (o[k] || 0), 0) / n;
const dark = share(hair, ['black', 'dark']), dyed = share(hair, ['dyed', 'ash']), grey = share(hair, ['grey']);
assert.ok(dark >= 0.75 && dark <= 0.95, 'mostly black or dark brown hair: ' + dark.toFixed(2));
assert.ok(dyed >= 0.05 && dyed <= 0.2, 'a few dyed brown or ash: ' + dyed.toFixed(2));
assert.ok(grey < 0.1, 'grey hair is rare: ' + grey.toFixed(2));
const WINTER = new Set(['long padded coat', 'wool coat', 'trench coat', 'puffer jacket', 'short padded jacket', 'hoodie', 'fleece', 'suit']);
for (const k of Object.keys(tops)) assert.ok(WINTER.has(k), 'December clothes only: ' + k);
assert.ok(longPadded / coatLooks > 0.45, 'long padded coats are the commonest long coat: ' + (longPadded / coatLooks).toFixed(2));
assert.ok(share(tops, ['long padded coat', 'puffer jacket', 'short padded jacket']) > 0.4, 'padding everywhere: ' + share(tops, ['long padded coat', 'puffer jacket', 'short padded jacket']).toFixed(2));
assert.ok(new Set(skins).size >= SKIN.length - 1, 'skin tones vary');
assert.ok(light / n > 0.4 && light / n < 0.9, 'light and medium tones both: ' + (light / n).toFixed(2));
const sneakers = (shoes[0xe7e5e0] || 0) / n;
assert.ok(sneakers > 0.2 && sneakers < 0.5, 'white sneakers on some: ' + sneakers.toFixed(2));
const fem = crowdModels.filter((m) => m.fem).length;
assert.ok(fem >= 6 && crowdModels.length - fem >= 6, `women ${fem}, men ${crowdModels.length - fem}`);
for (const m of crowdModels) { const h = heightFor(m, 12345); assert.ok(m.fem ? h >= 1.58 && h <= 1.68 : h >= 1.68 && h <= 1.82, 'height ' + h); }
assert.ok(crowdModels.some((m) => m.pack) && crowdModels.some((m) => m.carry === 'bag'), 'backpacks and shopping bags');
console.log(`looks: ${n} (${crowdModels.length} people x ${LOOKS}); hair black/dark ${(dark * 100).toFixed(0)} %, dyed/ash ${(dyed * 100).toFixed(0)} %, grey ${(grey * 100).toFixed(1)} %; ` +
  `long padded ${(longPadded / coatLooks * 100).toFixed(0)} % of long coats; light skin ${(light / n * 100).toFixed(0)} %; white sneakers ${(sneakers * 100).toFixed(0)} %`);
console.log('tops', JSON.stringify(Object.fromEntries(Object.entries(tops).map(([k, v]) => [k, +(v / n * 100).toFixed(1)]))));

// the driver of the player's car (js/drive/driver.js) is dressed like the player: black hair, light warm skin, white
// trainers (row DRESS_ROW of model 0), a dark teal jacket and charcoal jeans
{ const { createDriverFigure, DRESS_ROW, JACKET, JEANS } = await import('../js/drive/driver.js');
  const { mesh } = createDriverFigure(THREE), attrs = mesh.geometry.attributes;
  const visitor = crowdBatch(THREE, 0, 1, { street: true });
  const { look: D } = lookOf(0, DRESS_ROW, { street: true });
  const sit = streetModels[0].clips.sit;
  assert.equal(attrs.position, visitor.mesh.geometry.attributes.position, 'driver shares the street mesh');
  assert.notEqual(mesh.material, visitor.mesh.material, 'driving and bench poses are independent');
  assert.equal(attrs.crowdAnim.getX(0), sit.start * 100 + sit.frames);
  assert.equal(attrs.look.getX(0), DRESS_ROW + LOOKS, 'no luggage in the driver seat');
  assert.equal(new THREE.Color().fromBufferAttribute(attrs.topColor, 0).getHex(), JACKET);
  assert.equal(new THREE.Color().fromBufferAttribute(attrs.bottomColor, 0).getHex(), JEANS);
  assert.equal(D.hairKind, 'black', 'the driver has black hair'); assert.equal(D.skin, 0xe6c0a2, 'the driver\'s skin: ' + D.skin.toString(16));
  assert.equal(D.shoes, 0xe7e5e0, 'the driver wears white trainers');
  const [jr, jg, jb] = rgb(JACKET); assert.ok(jb > jr && lum(JACKET) < 0.2, 'a dark teal jacket'); assert.ok(rgb(JEANS)[2] > rgb(JEANS)[0], 'charcoal jeans');
  console.log(`driver: row ${DRESS_ROW} of ${streetModels[0].name}, hair ${D.hair.toString(16)}, skin ${D.skin.toString(16)}, shoes ${D.shoes.toString(16)}, jacket ${JACKET.toString(16)}`); }

// ---- 2) the baked people: every role is there, the far mesh is light, the motion has its clips ----
for (const [mi, m] of crowdModels.entries()) {
  const roles = m.vertices.role;
  for (const r of [1, 3, 4, 5]) assert.ok(roles[r] > 30, `${m.name}: role ${r} has vertices`);
  assert.ok(roles[2] > 30 || m.hood, `${m.name}: hair (or a hood over it)`);
  assert.ok(m.far.indexCount * 3 < m.indexCount, `${m.name}: the far mesh is under a third (${m.far.indexCount / 3} of ${m.indexCount / 3} triangles)`);
  assert.ok(Math.abs(m.height - 1.745) < 0.03, `${m.name}: height ${m.height}`);
  const b = crowdBatch(THREE, mi, 2);
  assert.equal(b.levels[1].attributes.look, b.levels[0].attributes.look, 'both levels share the instance attributes');
}
const C = crowdModels[0].clips;
assert.ok(C.walk.frames >= 16 && C.idle.frames >= 32 && C.sit.frames >= 1 && C.walk.frames + C.idle.frames + C.sit.frames < 100 * 1, 'clips');
assert.ok(C.walk.duration > 0.8 && C.walk.duration < 1.3, 'a walk cycle of about a second: ' + C.walk.duration);

// ---- 3) the visitors: two levels, swapped by js/kit.js beyond FAR_LOD ----
const people = Array.from({ length: 40 }, (_, i) => ({ x: i, y: 0, z: 0, h: 1.65, rotY: 0, sit: i % 5 === 0 }));
const vm = visitorInstances(THREE, people, people.map((_, i) => i));
assert.deepEqual(vm.map(m => m.name).sort(), streetModels.map(m => 'Visitors ' + m.name).sort());
const seats = visitorInstances(THREE, people.map(p=>({...p, sit:true, browse:true})), people.map((_,i)=>i));
assert.equal(seats.length,5);
for (const seat of seats) {
  assert.notEqual(seat.name,'Visitors seoul-f02','no skirt clipping on seated poses');
  const anim=seat.geometry.attributes.crowdAnim;
  for(let i=0;i<seat.count;i++){
    assert.equal(anim.getX(i),C.sit.start*100+C.sit.frames);
    assert.equal(anim.getY(i),0,'no browsing turn while seated');
  }
}
const uniform={shirt:0x24583b,pants:0x1c1c1f,outfit:'knit'};
const [staff] = visitorInstances(THREE,[{x:0,y:0,z:0,...uniform}], [0]);
assert.equal(staff.name,'Visitors seoul-m02','authored uniform uses the matching outfit');
const attrs=staff.geometry.attributes;
assert.equal(attrs.look.getX(0),LOOKS,'uniform opts out of accessories');
assert.equal(new THREE.Color().fromBufferAttribute(attrs.topColor,0).getHex(),uniform.shirt);
assert.equal(new THREE.Color().fromBufferAttribute(attrs.bottomColor,0).getHex(),uniform.pants);
for (const m of vm) { assert.equal(m.userData.lodDistance, FAR_LOD); assert.equal(m.userData.lod.length, 2); assert.equal(m.geometry, m.userData.lod[0]); }

// ---- 4) the walkers: near within FAR_LOD of the camera, far beyond (25 m out, 20 m back), none out of view ----
const scene = new THREE.Scene();
const phys = { support: () => ({ y: 0 }), resolve: () => {} };
const peds = createPedestrians({ THREE, scene, phys, osm: { roads: [] }, count: 36 });
const camera = new THREE.PerspectiveCamera(70, 16 / 9, 0.1, 2000); camera.position.set(0, 1.6, 0); camera.lookAt(0, 1.6, -10); camera.updateMatrixWorld();
const player = { x: 0, y: 0, z: 0 };
for (let i = 0; i < 40; i++) peds.update(0.05, player, camera);
const alive = peds.walkers.filter((w) => w.alive);
assert.ok(alive.length > 20, 'walkers spawned: ' + alive.length);
const at = (d) => { alive.forEach((w, i) => { w.x = (i % 7 - 3) * 1.5; w.z = -d; w.waitCar = 1e9; }); peds.update(0.016, player, camera); return peds.stats(); };
let s = at(16); assert.equal(s.far, 0); assert.equal(s.near, alive.length, 'all near at 16 m');
s = at(24); assert.equal(s.far, 0, 'still near at 24 m');
s = at(50); assert.equal(s.near, 0); assert.equal(s.far, alive.length, 'all far at 50 m');
s = at(23); assert.equal(s.near, 0, 'far kept at 23 m (hysteresis)');
s = at(19); assert.equal(s.far, 0, 'near again at 19 m');
const drawn = (far) => scene.children.filter((o) => o.isInstancedMesh && o.visible && (far ? / far$/.test(o.name) : !/ far$/.test(o.name))).reduce((k, o) => k + o.count, 0);
assert.equal(drawn(false), alive.length); assert.equal(drawn(true), 0);
s = at(-20); assert.equal(s.near + s.far, 0, 'behind the camera: nothing drawn'); assert.equal(s.out, alive.length);
assert.ok(scene.children.filter((o) => o.isInstancedMesh).every((o) => !o.visible), 'empty batches are hidden');
// the padded jackets: the belly no further forward than the chest (crowd.js flattenBelly)
for (let mi = 0; mi < crowdModels.length; mi++) {
  if (crowdModels[mi].top !== 'parka') continue;
  const g = crowdBatch(THREE, mi, 1).levels[0], P = g.getAttribute('position'), R = g.getAttribute('role');
  let belly = -1, chest = -1;
  for (let i = 0; i < P.count; i++) {
    if (R.getX(i) !== 3 || Math.abs(P.getX(i)) > 0.2) continue;
    const y = P.getY(i), z = P.getZ(i);
    if (y > 1.0 && y < 1.12) belly = Math.max(belly, z); else if (y > 1.22 && y < 1.32) chest = Math.max(chest, z);
  }
  assert.ok(belly <= chest + 0.005, `${crowdModels[mi].name}: belly ${belly.toFixed(3)} m forward, chest ${chest.toFixed(3)} m`);
}
console.log(`walkers: ${alive.length}; near/far switch at ${WALKER_FAR_LOD + 1} m out and ${WALKER_FAR_LOD - 4} m back; out of view not drawn`);
console.log('OK');

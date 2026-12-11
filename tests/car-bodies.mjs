// The procedural car bodies (js/cars/, adapted from GTA-Times-Square, MIT) built headless: every type at every
// level of detail has the size its spec says, wheels with their origin at the tread contact, Korean plates front
// and back on the right atlas cells, and the taxis their lettered roof signs. The drive physics' collision circles
// cover the body that is drawn. Run: node tests/car-bodies.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { carGeometries } from '../js/cars/bake.js';
import { CAR_SPECS, CAR_TYPES, PASSENGER_BODIES, SIGN_UV, carLength, carSize, carContacts, banpoTrafficBody, banpoParkedBody } from '../js/cars/specs.js';
import { ATLAS, plateCell, makeCarMaterials } from '../js/cars/materials.js';
import { fleetInstances, vehicleSize, vehicleContacts, plateColor } from '../js/fleet.js';
import { driveSpec } from '../js/drive/specs.js';
import { initPhysics } from '../js/drive/physics.js';
import { COACHWORK, COACHWORK_SECTIONS } from '../js/cars/coachwork-meshes.js';

const inside = (u, v, r, e = 1e-4) => u >= r[0] - e && u <= r[2] + e && v >= r[1] - e && v <= r[3] + e;
const lines = [];
for (const type of CAR_TYPES) {
  const s = CAR_SPECS[type], [W, H, len] = carSize(type), taxi = !!s.sign;
  assert.deepEqual(vehicleSize(type), [W, H, len]);
  assert.deepEqual(vehicleContacts(type), carContacts(type));
  for (const lvl of [0, 1, 2]) {
    const g = carGeometries(THREE, type, lvl), tag = type + ' level ' + lvl;
    const box = new THREE.Box3();
    for (const geo of [g.paint, g.trim, g.glass].filter(Boolean)) {
      for (const name of ['position', 'normal']) assert.ok(geo.getAttribute(name).array.every(Number.isFinite), tag + ' ' + name);
      geo.computeBoundingBox(); box.union(geo.boundingBox);
    }
    // length over the bumpers: carLength is the farther end from the axles' midpoint, doubled
    const reach = Math.max(-box.min.z, box.max.z);
    assert.ok(reach <= len / 2 + 0.005 && reach >= len / 2 - 0.04, `${tag}: ends ${box.min.z.toFixed(3)}..${box.max.z.toFixed(3)} for a length of ${len}`);
    assert.ok(box.max.y <= H + 0.05 && box.max.y >= s.H - 0.03, `${tag}: height ${box.max.y.toFixed(3)} (${s.H}${taxi ? ' + sign' : ''})`);
    assert.ok(box.min.y >= s.yb - 0.01, `${tag}: underside ${box.min.y.toFixed(3)} above the ground clearance ${s.yb}`);
    // mirrors stand out only at full detail
    assert.ok(box.max.x <= W / 2 + (lvl === 2 ? 0.12 : 0.03), `${tag}: half width ${box.max.x.toFixed(3)}`);
    // the wheel: origin at the tread contact, 2 x radius tall, hub face toward +x; the far wheel has the same bounds
    g.wheel.computeBoundingBox(); g.farWheel.computeBoundingBox();
    const wb = g.wheel.boundingBox;
    assert.ok(Math.abs(wb.min.y) < 0.01 && Math.abs(wb.max.y - 2 * s.wr) < 0.012, `${tag}: wheel ${wb.min.y.toFixed(3)}..${wb.max.y.toFixed(3)}`);
    assert.ok(wb.equals(g.farWheel.boundingBox), tag + ': distant wheel bounds');
    assert.ok(g.farWheel.index.count < g.wheel.index.count, tag + ': distant wheel is coarser');
    // plates: front and back, on a plate cell of the right kind (yellow taxi row or the white rows)
    const uv = g.trim.getAttribute('uv'), mat = g.trim.getAttribute('aMat'), pos = g.trim.getAttribute('position');
    const cell = plateCell(0, s.taxiPlate ? ATLAS.taxiRow : 0);
    let front = 0, back = 0, sign = 0, letters = 0;
    for (let i = 0; i < mat.count; i++) {
      if (mat.getW(i) === 1) {
        assert.ok(inside(uv.getX(i), uv.getY(i), cell), `${tag}: plate uv ${uv.getX(i)},${uv.getY(i)} outside its cell`);
        if (pos.getZ(i) > 0) front++; else back++;
      }
      if (mat.getW(i) === 2) { letters++; assert.ok(inside(uv.getX(i), uv.getY(i), SIGN_UV[type]), tag + ': roof-sign lettering on its own atlas cell'); }
      if (mat.getZ(i) === 1 && pos.getY(i) > s.H + 0.02) sign++;
    }
    assert.ok(front >= 4 && back >= 4, `${tag}: plates front ${front}, back ${back}`);
    if (taxi) assert.ok(sign >= 24 && letters >= 8, `${tag}: roof sign ${sign} lit vertices, lettering ${letters}`);
    else assert.equal(letters, 0, tag + ': no lettering on a private car');
    if (lvl === 2) assert.ok(g.glass && g.glass.index.count > 0, tag + ': see-through glass of its own');
    lines.push(`${tag}: ${(g.paint.index.count + g.trim.index.count) / 3} body triangles, wheel ${g.wheel.index.count / 3} / ${g.farWheel.index.count / 3}, ends ${box.min.z.toFixed(2)}..${box.max.z.toFixed(2)} m, height ${box.max.y.toFixed(2)} m`);
  }
  // the three instanced meshes every caller expects, with a plate per instance in the trim's instance colour
  const meshes = fleetInstances(THREE, type, 3, { separateWheels: true });
  assert.deepEqual(meshes.map(m => m.name), [type + ' paint', type + ' trim', type + ' wheels']);
  assert.equal(meshes[2].count, 12);
  assert.ok(meshes[1].instanceColor && meshes[0].instanceColor, type + ': paint and plate instance colours');
  const n = s.taxiPlate ? ATLAS.taxiPlates : ATLAS.privatePlates;
  for (let k = 0; k < 50; k++) { const p = Math.round(plateColor(type, k * 3.7).r * 255); assert.ok(p >= 0 && p < n, type + ': plate index ' + p); }
}

// The source meshes are exported from Blender; no separate scene roots or draw batches
// for their inserts. The exact curves and scaled mesh data must be valid at all LODs.
assert.equal(PASSENGER_BODIES.length, 10);
const silhouettes = new Set();
for (const model of PASSENGER_BODIES) {
  const s = CAR_SPECS[model];
  const g = carGeometries(THREE, model, 1).paint;
  // Profile signature in absolute metres (13 roof/deck heights); paint tint does not enter it.
  const h = new Map();
  const pos = g.getAttribute('position');
  for (let i=0;i<pos.count;i++) {
    const bin=Math.round((pos.getZ(i)+3)*2);
    h.set(bin,Math.max(pos.getY(i),h.get(bin)??0));
  }
  silhouettes.add(JSON.stringify([...h].sort((a,b)=>a[0]-b[0]).map(([z,y])=>[z,Math.round(y*20)])));
}
assert.equal(silhouettes.size, 10, 'passenger types have visibly distinct side silhouettes');
for (const model of PASSENGER_BODIES.filter(model=>CAR_SPECS[model].grille)) {
  const s = CAR_SPECS[model], profile = COACHWORK_SECTIONS[s.grille], parts = COACHWORK[s.grille];
  assert.deepEqual(profile[0].map(x => x || 0), [-1,0,0]);
  assert.deepEqual(profile.at(-1).map(x => x || 0), [1,0,0]);
  assert.ok(profile.every((p,i) => p.every(Number.isFinite) && (!i || p[0] > profile[i-1][0])));
  assert.ok(parts.every(level => level.every(([,verts,tris]) => tris.every(t => t.every(i => i >= 0 && i < verts.length)))));
  const tri = i => {
    const g = carGeometries(THREE, model, i);
    return (g.paint.index.count + g.trim.index.count) / 3;
  };
  assert.ok(tri(-1) < tri(0) / 2 && tri(0) < tri(1) * .51 && tri(1) < 8000, model + ': bounded LOD triangle budgets');
  assert.ok(carGeometries(THREE, model, 2).anchors.head.every(p => p.every(Number.isFinite)));
}
for (const [selector,expected,flagship] of [[banpoTrafficBody,340,[60,50]],[banpoParkedBody,520,[110,90]]]) {
  const counts = Object.fromEntries(PASSENGER_BODIES.map(x=>[x,0]));
  for (let i=0;i<1000;i++) counts[selector((i+.5)/1000)]++;
  assert.deepEqual([counts.executive, counts.grandSuv], flagship);
  assert.equal(PASSENGER_BODIES.filter(x=>CAR_SPECS[x].grille).reduce((a,x)=>a+counts[x],0), expected);
  assert.ok(PASSENGER_BODIES.every(x=>counts[x]>=25));
}

// The drive physics' collision circles cover the drawn body: three on the centre line reach both bumpers and the
// sides, with the yaw inertia kept at its phase-1 value.
for (const type of ['car', 'suv', 'hatch', 'taxi']) {
  const spec = driveSpec(type), v = { spec };
  initPhysics(v);
  const g = carGeometries(THREE, type, 2);
  g.paint.computeBoundingBox(); g.trim.computeBoundingBox();
  const box = g.paint.boundingBox.clone().union(g.trim.boundingBox), p = v.ph;
  assert.equal(spec.wb, CAR_SPECS[type].wb); assert.equal(spec.L, carLength(type));
  assert.ok(p.offs[0] + p.rad >= box.max.z - 1e-3 && p.offs[2] - p.rad <= box.min.z + 1e-3, `${type}: circles ${(p.offs[2] - p.rad).toFixed(2)}..${(p.offs[0] + p.rad).toFixed(2)} cover the bumpers ${box.min.z.toFixed(2)}..${box.max.z.toFixed(2)}`);
  // (the side without the mirrors, which stand out above the bonnet line and fold back on a real car)
  const side = carGeometries(THREE, type, 1).paint; side.computeBoundingBox();
  assert.ok(p.rad >= side.boundingBox.max.x - 0.005, `${type}: side ${side.boundingBox.max.x.toFixed(3)} inside the circles (${p.rad.toFixed(3)})`);
  assert.ok(Math.abs(p.izz - 1550 * (4.7 ** 2 + 1.85 ** 2) / 12 * 1.05) < 1e-6, type + ': phase-1 yaw inertia');
}

// every car material is rigid on the terrain (the car's height already has the relief in it)
const M = makeCarMaterials(THREE, null);
for (const m of [M.paint, M.trim, M.glass, M.ownTrim()]) assert.equal(m.defines.BANPO_RIGID, 1, m.name);
// the player's own trim, made after dark (a page loaded at night), keeps the lamps on for every car
M.setDaylight(0.1, -10);
assert.equal(M.night.value, 1, 'night after a low sun');
const own = M.ownTrim();
assert.equal(M.night.value, 1, 'ownTrim() keeps the night');
assert.equal(own.userData.lamps.uNight.value, 1, 'the own trim is lit at night');
M.setDaylight(1, 30); assert.equal(M.night.value, 0, 'day again');

console.log(lines.join('\n'));
console.log(`OK — ${CAR_TYPES.length} car types x 3 levels: sizes, wheel contacts, Korean plates, taxi roof signs, collision circles`);

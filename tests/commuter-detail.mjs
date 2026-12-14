// Round-trip the two Blender LODs and the CPU contacts against the walk cycle.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as THREE from 'three';
import { groundShadows, silhouetteBones, figureCapacity } from '../js/ground-shadows.js';
import { crowdBatch, streetModels, footContacts } from '../js/crowd.js';

const file = name => readFile(new URL('../assets/models/people/' + name, import.meta.url));
const shade = await file('street-occlusion.bin');
const manifest = JSON.parse(await file('street-people.json'));
assert.equal(manifest.version, 2);
assert.ok(!('portraits' in manifest), 'no face image dependency');
let cursor = 0;
for (const [mi, m] of streetModels.entries()) {
  const {levels} = crowdBatch(THREE, mi, 1, { street: true });
  for (const [i, g] of levels.entries()) {
    const { localShade, position, role, uv } = g.attributes;
    // A fixed compound cornea behind upper and lower sculpted lids. In
    // role zero the low byte of the second word carries signed 1/16 mm.
    const eyes = [], lids = [], pigment = new Set();
    const skinTile = [0, 1, 2, 3, 2, 1][mi];
    for (let k = 0; k < position.count; ++k) {
      const x = position.getX(k), y = position.getY(k), z = position.getZ(k);
      if (role.getX(k) === 0) {
        const travel = ((uv.array[2*k+1] & 255) - 128)/16000;
        if (travel) {
          assert.ok(Math.abs(y-m.eyeY) < .014 && z > .038, 'blink is confined to lids');
          lids.push(travel);
        }
        pigment.add(uv.array[2*k]);
      }
      if (role.getX(k) === 7) {
        assert.equal(g.attributes.skinIndex.getX(k), 5);
        if (Math.abs(uv.getX(k)-.5)<.001 && Math.abs(uv.getY(k)-.5)<.001) {
          assert.ok(Math.abs(y-m.eyeY)<.002, 'cornea on the eye line');
          eyes.push(x);
        }
      }
      if (role.getX(k) === 1) {
        assert.equal(Math.floor(uv.getX(k) * 6), skinTile, 'body uses the designated skin tile');
        assert.ok(uv.getY(k) < 1 / 6, 'skin is in the first atlas row');
      }
    }
    assert.equal(eyes.length, 2);
    assert.ok(Math.abs(eyes[1]-eyes[0]) > .057 && Math.abs(eyes[1]-eyes[0]) < .069);
    assert.ok(Math.min(...lids)<-.004 && Math.max(...lids)>.002, 'both lids move');
    assert.ok(pigment.size > (i ? 25 : 100), 'sculpted skin uses vertex pigment');
    const n = (i ? m.far : m).vertexCount;
    assert.equal(localShade.count, position.count);
    assert.ok(localShade.normalized);
    assert.ok(Math.min(...localShade.array) < 180, 'occlusion in seams');
    assert.ok(shade.subarray(cursor,cursor+n).equals(localShade.array.subarray(0,n)));
    cursor += n;
    assert.ok(localShade.array.subarray(n).every(v => v === 255), 'luggage carries its own shading');
  }
}
assert.equal(cursor, shade.length);
const left = new THREE.Vector3(), right = left.clone();
const stride = [];
const joints = silhouetteBones.map(() => new THREE.Vector3());
const shadows = groundShadows(THREE, figureCapacity, 'walking shadow');
const ramp = { kind: 'ramp', ya: 0, yb: 1, ux: 1, uz: 0, L: 10 };
const sun = { dx: 1, dz: -.6, strength: 1 };
const walk = streetModels[0].clips.walk;
for (let i = 0; i <= 100; i++) {
  footContacts(THREE, [walk.start*100+walk.frames,0,i/100,0], left, right, joints);
  assert.ok(joints.every(p => Number.isFinite(p.length()) && p.length() < 2));
  const head = joints[silhouetteBones.indexOf('head')];
  assert.ok(head.y > 1.46 && head.y < 1.8);
  const start = head.clone();
  shadows.silhouette(0, 0, 0, ramp, sun, joints);
  shadows.draw();
  assert.ok(Math.abs(head.x - start.x - (start.y - .1*head.x)) < 1e-5);
  const mesh = shadows.mesh.geometry;
  const pos = mesh.attributes.position;
  assert.equal(mesh.drawRange.count, (figureCapacity-3)*36);
  for (let j=0; j<mesh.drawRange.count; j++) {
    const index = mesh.index.getX(j);
    assert.ok(Math.abs(pos.getY(index) - .008 - .1*pos.getX(index)) < 1e-5);
  }
  assert.ok(left.length() < .7 && right.length() < .7);
  stride.push(left.z-right.z);
}
assert.equal(stride[0],stride.at(-1));
assert.ok(Math.min(...stride) < -.35 && Math.max(...stride) > .35);
console.log('OK: sculpted eyes and lids, per-vertex occlusion and animated foot contacts');

// Round-trip the two Blender LODs and the CPU contacts against the walk cycle.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import * as THREE from 'three';
import { crowdBatch, streetModels, footContacts } from '../js/crowd.js';

const file = name => readFile(new URL('../assets/models/people/' + name, import.meta.url));
const shade = await file('street-occlusion.bin'), portraits = await file('street-portraits.jpg');
assert.equal(portraits.readUInt16BE(), 0xffd8);
let cursor = 0;
for (const [mi, m] of streetModels.entries()) {
  const {levels} = crowdBatch(THREE, mi, 1, { street: true });
  for (const [i, g] of levels.entries()) {
    const { localShade, position } = g.attributes;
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
const walk = streetModels[0].clips.walk;
for (let i = 0; i <= 100; i++) {
  footContacts(THREE, [walk.start*100+walk.frames,0,i/100,0], left, right);
  assert.ok(left.length() < .7 && right.length() < .7);
  stride.push(left.z-right.z);
}
assert.equal(stride[0],stride.at(-1));
assert.ok(Math.min(...stride) < -.35 && Math.max(...stride) > .35);
console.log('OK: Blender portrait atlas, per-vertex occlusion and animated foot contacts');

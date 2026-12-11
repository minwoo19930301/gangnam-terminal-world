// Source-view geometry and collision/animation compatibility of the Blender-fitted city wardrobe.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as THREE from 'three';
import { crowdModels, crowdBatch, lookOf } from '../js/crowd.js';
import { decodeStreetMeshes, streetLook, streetStyle } from '../js/seoul-wardrobe.js';
const bytes = await fs.readFile(new URL('../assets/models/people/seoul-wardrobe.bin', import.meta.url));
const data = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
assert.ok(decodeStreetMeshes(crowdModels, data), 'the Blender bake matches all 18 near/far arrays');
assert.equal(decodeStreetMeshes(crowdModels, data.slice(0, -1)), null, 'old or truncated bake falls back');
assert.ok(data.byteLength < 370 * 1024, 'the supplemental geometry stays small');
const styles = new Set(), tops = new Set(), colors = new Set();
for (const [mi, model] of crowdModels.entries()) {
  const street = crowdBatch(THREE, mi, 4, { street: true });
  const far = crowdBatch(THREE, mi, 4, { street: true, far: true });
  const stock = crowdBatch(THREE, mi, 4);
  const rigid = crowdBatch(THREE, mi, 1, { street: true, rigid: true });
  assert.ok(street.mesh.isInstancedMesh && street.mesh.count === 4);
  assert.equal(far.mesh.material, stock.mesh.material, 'distant geometry skips cloth shader details');
  assert.equal(rigid.levels[0].getAttribute('position'), stock.levels[0].getAttribute('position'), 'driver uses stock audience mesh');
  styles.add(streetStyle(model.name));
  for (let j = 0; j < 12; j++) {
    const { row, look: old } = lookOf(mi, j);
    const look = streetLook(model, row, old);
    assert.ok(look.topKind && look.legsKind && look.style, model.name);
    assert.equal(look.skin, old.skin);
    assert.equal(look.hair, old.hair);
    if (model.sameTopLegs) assert.equal(look.top, look.legs, 'tonal coat has no false contrast on a shared atlas');
    tops.add(look.topKind); colors.add(look.top);
  }
  for (const [level, g] of street.levels.entries()) {
    const orig = stock.levels[level];
    for (const name of ['uv', 'role', 'skinIndex', 'skinWeight']) {
      assert.deepEqual(g.getAttribute(name).array, orig.getAttribute(name).array, model.name + ' keeps ' + name);
    }
    assert.deepEqual(g.index.array, orig.index.array, model.name + ' keeps indices and draw budget');
    const p = g.getAttribute('position'), q = orig.getAttribute('position');
    let modified = 0, lo = 1e9, hi = -1e9;
    for (let i = 0; i < p.count; i++) {
      const d = Math.hypot(p.getX(i) - q.getX(i), p.getY(i) - q.getY(i), p.getZ(i) - q.getZ(i));
      assert.ok(Number.isFinite(d) && d < .16, model.name + ': sane fitted range');
      modified += d > .003;
      lo = Math.min(lo, p.getY(i)); hi = Math.max(hi, p.getY(i));
    }
    assert.ok(modified > 24, model.name + ': both LODs have a geometry change');
    assert.ok(Math.abs(lo - orig.boundingBox.min.y) < 1e-6 && Math.abs(hi - orig.boundingBox.max.y) < 1e-6,
      model.name + ': keeps the same floor contact and height');
  }
}
assert.deepEqual([...styles].sort(), ['casual', 'office', 'quilt', 'short', 'wool']);
assert.ok(tops.size >= 19 && colors.size >= 20);
console.log(`OK: ${crowdModels.length} skinned models × 2 LODs, ${tops.size} outfit names, ${colors.size} outerwear shades; no extra indices or draws`);

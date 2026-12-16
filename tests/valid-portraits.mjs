// node tests/valid-portraits.mjs
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';

const io = new NodeIO();

async function portrait(style) {
  const base = new URL('../assets/characters/' + style + '/', import.meta.url);
  const doc = await io.read(fileURLToPath(new URL('minjun.glb', base)));
  const female = style.endsWith('-f');
  const { eyes, eye_r } = JSON.parse(await readFile(new URL('hero.json', base), 'utf8')).minjun;
  const part = name => doc.getRoot().listNodes().find(n => n.getName() === 'minjun_' + name)
    .getMesh().listPrimitives()[0];
  const body = part('body');
  const skin = body.getAttribute('POSITION').getArray();
  const blink = body.listTargets().find(t => t.getName() === 'blink').getAttribute('POSITION').getArray();
  const hair = part('hair').getAttribute('POSITION').getArray();

  // Match the gaze origin to each edited cornea, including the small
  // left/right asymmetry. Reloading a different coat must keep this fit.
  const globe = part('eyes').getAttribute('POSITION').getArray();
  for (const center of eyes) {
    for (let axis = 0; axis < 3; axis++) {
      const side = [];
      for (let i = 0; i < globe.length; i += 3)
        if (globe[i] * center[0] > 0) side.push(globe[i + axis]);
      const mid = (Math.min(...side) + Math.max(...side)) / 2;
      assert.ok(Math.abs(mid - center[axis]) < .00001, style + ' eye centre');
    }
  }
  assert.ok(Math.abs(eye_r - (female ? .01478 : .01241)) < .0001, style + ' iris size');

  // Sample the free eyelid margins in a 6 mm strip through each pupil.
  // A small overlap when shut keeps the eyeball covered at oblique angles.
  const gaps = eyes.map(([x, y, z]) => {
    let upper = Infinity, lower = -Infinity, shutUpper = Infinity, shutLower = -Infinity;
    for (let i = 0; i < skin.length; i += 3) {
      if (Math.abs(skin[i] - x) > .003 || skin[i + 2] < z) continue;
      const h = skin[i + 1], closed = h + blink[i + 1];
      if (h > y) {
        upper = Math.min(upper, h);
        shutUpper = Math.min(shutUpper, closed);
      } else {
        lower = Math.max(lower, h);
        shutLower = Math.max(shutLower, closed);
      }
    }
    const label = style + (x > 0 ? ' left' : ' right');
    const [lo, hi] = female ? [.010, .012] : [.0055, .007];
    assert.ok(upper - lower > lo && upper - lower < hi, label + ' open eyelids');
    assert.ok(shutUpper - shutLower < .0005 && shutUpper - shutLower > -.004, label + ' closed eyelids');
    return upper - lower;
  });
  assert.equal(gaps.length, 2);
  assert.ok(Math.abs(gaps[0] - gaps[1]) < .001, style + ' balanced eyelids');

  // The edited head and high hip must survive both reductions. Measure
  // denim by its texture tile so the jacket cuffs cannot affect the span.
  for (const level of ['', '_1', '_2']) {
    const cloth = part('cloth' + level);
    const p = cloth.getAttribute('POSITION').getArray(), uv = cloth.getAttribute('TEXCOORD_0').getArray();
    const xs = [];
    for (let i = 0; i < p.length / 3; ++i) {
      if (p[3*i+1] > .83 && p[3*i+1] < .95 && uv[2*i] > .25 && uv[2*i] < .5 && uv[2*i+1] > 2/3)
        xs.push(p[3*i]);
    }
    const width = Math.max(...xs) - Math.min(...xs);
    assert.ok(Math.abs(width - (female ? .405 : .332)) < .022, style + ' denim width ' + level);
    const strands = part('hair' + level).getAttribute('POSITION');
    const span = strands.getMax([])[0] - strands.getMin([])[0];
    assert.ok(Math.abs(span - (female ? .236 : .163)) < .007, style + ' hair width ' + level);
  }

  if (female) {
    // The jacket displaces the long locks. Both outfits must have substantial
    // strands below the shoulders, on the chest as well as down the back.
    let front = 0, back = 0;
    for (let i = 0; i < hair.length; i += 3) {
      if (hair[i + 1] < 1.4) {
        if (hair[i + 2] > 0) front++;
        else back++;
      }
    }
    assert.ok(front > 60 && back > 200, style + ' long hair');
  } else {
    assert.ok(part('hair').getAttribute('POSITION').getMin([])[1] > 1.55, style + ' short hair');
  }

  // Compare only the head above the neckline. Export order can vary by outfit.
  const head = [];
  for (let i = 0; i < skin.length; i += 3) {
    if (skin[i + 1] > 1.57) head.push(skin.subarray(i, i + 3).join(','));
  }
  return { head: head.sort(), gaps };
}

const male = await portrait('minjun'), female = await portrait('basic-f');
for (const [i, gap] of female.gaps.entries()) {
  assert.ok(gap > male.gaps[i] * 1.2, 'larger female eye opening ' + i);
}
assert.deepEqual((await portrait('jacket')).head, male.head, 'male head changed with outfit');
assert.deepEqual((await portrait('jacket-f')).head, female.head, 'female head changed with outfit');
console.log('VALID portraits passed for both characters in both outfits');

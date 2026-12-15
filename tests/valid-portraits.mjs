// node tests/valid-portraits.mjs
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';

const io = new NodeIO();

async function portrait(style) {
  const base = new URL('../assets/characters/' + style + '/', import.meta.url);
  const doc = await io.read(fileURLToPath(new URL('minjun.glb', base)));
  const { eyes } = JSON.parse(await readFile(new URL('hero.json', base), 'utf8')).minjun;
  const part = name => doc.getRoot().listNodes().find(n => n.getName() === 'minjun_' + name)
    .getMesh().listPrimitives()[0];
  const body = part('body');
  const skin = body.getAttribute('POSITION').getArray();
  const blink = body.listTargets().find(t => t.getName() === 'blink').getAttribute('POSITION').getArray();
  const hair = part('hair').getAttribute('POSITION').getArray();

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
    assert.ok(upper - lower > .007 && upper - lower < .014, label + ' open eyelids');
    assert.ok(shutUpper - shutLower < .0005 && shutUpper - shutLower > -.004, label + ' closed eyelids');
    return upper - lower;
  });
  assert.equal(gaps.length, 2);
  assert.ok(Math.abs(gaps[0] - gaps[1]) < .001, style + ' balanced eyelids');

  if (style.endsWith('-f')) {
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

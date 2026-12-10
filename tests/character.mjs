// The player character's animation (js/character/), headless:
//  1) the motion capture decodes: 14 clips, 5 locomotion loops in order of speed, the CMU acknowledgement kept
//  2) a walker that stands, walks off, jogs, sprints and stops: every bone stays finite, the hips at standing height,
//     a start clip from standing and a stop clip when the keys are let go, and the planted feet never under the ground
//  3) no weapon, aim, hold or throw code left in js/character/ (comments aside), and every file carries the credit line
// usage: node tests/character.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
import * as THREE from 'three';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');
const { CLIPS, LOOPS } = await import('../js/character/mocap.js');
const { makeRig } = await import('../js/character/rig.js');
const { leadPose, leadFeet, restPose, MOCAP_READY } = await import('../js/character/lead-pose.js');
const lines = [];

// ---- 1) clips ------------------------------------------------------------------------------------------------
assert.equal(Object.keys(CLIPS).length, 14);
assert.deepEqual(LOOPS.map(c => c.name), ['walk_slow', 'walk', 'jog', 'run', 'sprint']);
assert.ok(MOCAP_READY);
const clipsSrc = fs.readFileSync(path.join(ROOT, 'js/character/mocap-clips.js'), 'utf8');
assert.ok(clipsSrc.includes('The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.'), 'CMU acknowledgement');
const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
assert.ok(readme.includes('The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.'), 'CMU acknowledgement in the README');
lines.push(`clips: ${Object.keys(CLIPS).length}, loops ${LOOPS.map(c => `${c.name} ${c.speed.toFixed(2)} m/s`).join(', ')}`);

// ---- 2) a walk ---------------------------------------------------------------------------------------------------
{
  const rig = makeRig(), g = new THREE.Group(); g.add(rig.root);
  const ch = { heading: 0, faceYaw: 0, spec: { build: { height: 1 } } }, s = { phase: 0, seed: 0.37, tread: false };
  const seen = {}, dt = 1 / 60, P = new THREE.Vector3();
  let speed = 0, x = 0, minAnkle = Infinity, hipsLo = Infinity, hipsHi = -Infinity, bad = 0;
  // [seconds, the speed the keys ask for]
  const plan = [[1.5, 0], [2.5, 1.6], [2.5, 4.2], [2, 7], [2.5, 0]];
  for (const [secs, want] of plan) for (let i = 0; i < secs / dt; i++) {
    // the walker starts and stops at once (js/physics.js); the character eases the clips as js/character/index.js does
    const first = want > 0.3 && speed < 0.2 && (ch.moveIntent ?? 0) < 0.05;
    speed += (want - speed) * (1 - Math.exp(-dt * (want > speed ? 5 : 6)));
    if (first) speed = Math.min(speed, 0.1);
    x += want * dt; g.position.set(0, 0, x); g.rotation.y = 0; ch.moveIntent = want;
    restPose(rig.list);
    leadPose(ch, s, rig.bones, { dt, g, sc: 1, spd: speed, dirA: 0, intent: want });
    if (s.mo.tr) seen[s.mo.tr.kind] = (seen[s.mo.tr.kind] || 0) + 1;
    g.updateMatrixWorld(true);
    leadFeet(ch, s, rig.bones, g, dt, 1);
    g.updateMatrixWorld(true);
    for (const b of rig.list) if (![b.quaternion.x, b.quaternion.y, b.quaternion.z, b.quaternion.w, b.position.x, b.position.y, b.position.z].every(Number.isFinite)) bad++;
    const hy = rig.bones.hips.getWorldPosition(P).y; hipsLo = Math.min(hipsLo, hy); hipsHi = Math.max(hipsHi, hy);
    for (const f of ['footL', 'footR']) minAnkle = Math.min(minAnkle, rig.bones[f].getWorldPosition(P).y);
  }
  assert.equal(bad, 0, 'every bone finite');
  assert.ok(seen.start > 0, 'a start clip from standing: ' + JSON.stringify(seen));
  assert.ok(seen.stop > 0, 'a stop clip when the keys are let go: ' + JSON.stringify(seen));
  assert.ok(hipsLo > 0.75 && hipsHi < 1.1, `hips between ${hipsLo} and ${hipsHi}`);
  assert.ok(minAnkle > 0.03, 'an ankle went under the ground: ' + minAnkle);
  lines.push(`walk off, jog, sprint, stop: clips ${Object.entries(seen).map(([k, n]) => `${k} ${n} frames`).join(', ')}; hips ${hipsLo.toFixed(2)}..${hipsHi.toFixed(2)} m; lowest ankle ${minAnkle.toFixed(3)} m`);
}

// ---- 3) no weapons, and the credit line --------------------------------------------------------------------------
{
  const BANNED = new Set(['weapon', 'weapons', 'gun', 'guns', 'aim', 'aiming', 'aimw', 'hold', 'holds', 'throw', 'thrown', 'pistol', 'rifle', 'shotgun', 'sniper',
    'knife', 'grenade', 'launcher', 'police', 'cop', 'cops', 'muzzle', 'reload', 'melee', 'guard', 'guardw', 'fist', 'grip', 'support', 'firearm']);
  const dir = path.join(ROOT, 'js/character');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
  for (const f of files) {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    assert.ok(src.startsWith('// Adapted from GTA-Times-Square by Patrick Sun (MIT)'), f + ': credit line');
    const code = f === 'mocap-clips.js' ? '' : src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '').replace(/'[^'\n]*'|"[^"\n]*"|`[^`]*`/g, '""');
    // identifiers split into words (camelCase, snake_case, HOLDS)
    const words = (code.match(/[A-Za-z_$][\w$]*/g) || []).flatMap(id => id.replace(/([a-z0-9])([A-Z])/g, '$1 $2').split(/[\s_$]+/)).map(w => w.toLowerCase());
    const hit = words.find(w => BANNED.has(w));
    assert.ok(!hit, `${f}: ${hit}`);
  }
  lines.push(`${files.length} files in js/character/: credit line on each, no weapon, aim, hold or throw code`);
}
console.log(lines.join('\n'));
console.log('OK');

// The player character's animation (js/character/), headless:
//  1) the motion capture decodes: 14 clips, 5 locomotion loops in order of speed, the CMU acknowledgement kept
//  2) a walker that stands, walks off, jogs, sprints and stops: every bone stays finite, the hips at standing height,
//     a start clip from standing and a stop clip when the keys are let go, and the planted feet never under the ground
//  2a) idle across a full cycle: upright stance, small shifts of weight, wrists by the thighs and planted shoes
//  2b) the model in assets/characters/minjun: three levels, the blink morph, joints of the rig, limb vertices along
//     their rest segments, the download within 9 MB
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

// ---- 2a) the settled stance at spawn and after a moving stop --------------------------------------------------------
for (const pace of [0, 4.2]) {
  const rig = makeRig(), g = new THREE.Group(), b = rig.bones; g.add(rig.root);
  const ch = { heading: 0, faceYaw: 0, spec: { build: { height: 1 } } }, s = { phase: 0, seed: .37 };
  const dt = 1 / 60, pos = n => b[n].getWorldPosition(new THREE.Vector3());
  let speed = 0, lo = Infinity, hi = -Infinity, maxBend = 0;
  function step(intent) {
    speed += (intent - speed) * (1 - Math.exp(-dt * (intent ? 5 : 10)));
    g.position.z += intent * dt;
    restPose(rig.list);
    leadPose(ch, s, b, { dt, g, sc: 1, spd: speed, dirA: 0, intent });
    leadFeet(ch, s, b, g, dt, 1);
    g.updateMatrixWorld(true);
  }
  if (pace) for (let i = 0; i < 120; i++) step(pace);
  for (let i = 0; i < 150; i++) step(0);
  const planted = { L: pos('footL'), R: pos('footR') };
  for (let i = 0; i * dt < CLIPS.idle.dur; i++) {
    step(0);
    const L = pos('footL'), R = pos('footR'), mid = L.clone().lerp(R, .5), hips = pos('hips');
    lo = Math.min(lo, hips.x); hi = Math.max(hi, hips.x);
    assert.ok(L.x - R.x > .17 && L.x - R.x < .30, 'feet about hip width apart');
    for (const p of [hips, pos('spine3'), pos('head')])
      assert.ok(Math.hypot(p.x - mid.x, p.z - mid.z) < .07, 'trunk centred over the feet');
    assert.ok(Math.abs(pos('upperarmL').y - pos('upperarmR').y) < .025, 'level shoulders');
    for (const side of ['L', 'R']) {
      const foot = pos('foot' + side), shin = pos('shin' + side), thigh = pos('thigh' + side);
      const hand = pos('hand' + side), shoulder = pos('upperarm' + side);
      assert.ok(foot.distanceTo(planted[side]) < .01 && Math.abs(foot.y - .085) < .004, 'planted heel');
      assert.ok(Math.abs(pos('toe' + side).y - .03) < .004, 'planted toe');
      maxBend = Math.max(maxBend, foot.sub(shin).angleTo(shin.sub(thigh)));
      assert.ok(Math.abs(hand.x - shoulder.x) < .08 && Math.abs(hand.z - hips.z) < .09 && hand.y < thigh.y,
        'wrists alongside the thighs');
    }
  }
  assert.ok(hi - lo > .006 && hi - lo < .045, 'subtle shift of weight');
  assert.ok(maxBend < .25, 'knees stay nearly straight while standing');
  lines.push(`idle after ${pace} m/s: hip sway ${((hi - lo) * 100).toFixed(1)} cm, knee bend up to ${(maxBend * 180 / Math.PI).toFixed(1)} degrees`);
}

// ---- 2b) the model (assets/characters/minjun, built by tools/build_minjun.py) -------------------------------------
// three levels with the skin, clothes, shoes, hair and eyes; a blink morph on the full skin and lashes; every joint a bone
// of ./rig.js; each limb bone's vertices along its own rest segment (left on +x), so a swapped side or finger shows; the
// download within 9 MB; no weapon or police names in the file or mesh names
{
  const { BONES, REST } = await import('../js/character/rig.js');
  const dir = path.join(ROOT, 'assets/characters/minjun');
  const man = JSON.parse(fs.readFileSync(path.join(dir, 'hero.json'), 'utf8'));
  assert.deepEqual(Object.keys(man), ['minjun']);
  const info = man.minjun, files = fs.readdirSync(dir);
  for (const f of Object.values(info.tex)) assert.ok(files.includes(f), 'texture ' + f);
  const bytes = files.reduce((n, f) => n + fs.statSync(path.join(dir, f)).size, 0);
  assert.ok(bytes < 9e6, 'download ' + bytes);
  assert.ok(!fs.existsSync(path.join(ROOT, 'assets/characters/hero')), 'the old model is out of the tree');
  const buf = fs.readFileSync(path.join(dir, 'minjun.glb'));
  const jl = buf.readUInt32LE(12), j = JSON.parse(buf.subarray(20, 20 + jl).toString()), bin = buf.subarray(20 + jl + 8);
  const CT = { 5126: Float32Array, 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array }, NC = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
  const acc = (i) => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], T = CT[a.componentType], n = NC[a.type];
    const stride = v.byteStride || T.BYTES_PER_ELEMENT * n, off = (v.byteOffset || 0) + (a.byteOffset || 0), out = new Float32Array(a.count * n);
    for (let k = 0; k < a.count; k++) { const row = new T(bin.buffer.slice(bin.byteOffset + off + k * stride, bin.byteOffset + off + k * stride + T.BYTES_PER_ELEMENT * n)); for (let c = 0; c < n; c++) out[k * n + c] = row[c]; }
    return out; };
  const BAN = /weapon|gun|pistol|rifle|knife|police|holster|ammo/i;
  for (const n of [...files, ...j.nodes.map(x => x.name)]) assert.ok(!BAN.test(n), 'name ' + n);
  const joints = j.skins[0].joints.map(i => j.nodes[i].name), names = new Set(BONES.map(b => b[0]));
  for (const b of joints) assert.ok(names.has(b), 'joint not in the rig: ' + b);
  const nodes = Object.fromEntries(j.nodes.filter(x => x.mesh !== undefined).map(x => [x.name, j.meshes[x.mesh]]));
  for (const lod of ['', '_1', '_2']) for (const part of ['body', 'cloth', 'shoes', 'hair', 'eyes']) assert.ok(nodes['minjun_' + part + lod], 'mesh minjun_' + part + lod);
  for (const part of ['body', 'lashes']) assert.deepEqual(nodes['minjun_' + part].extras?.targetNames, ['blink'], part + ': blink morph');
  assert.equal(info.lod.length, 3); assert.ok(info.lod[0].total > 20000 && info.lod[0].total < 40000 && info.lod[1].total < 9000 && info.lod[2].total < 3500, 'levels ' + info.lod.map(l => l.total));
  for (const [level, parts] of info.lod.entries()) {
    let total = 0;
    for (const [part, count] of Object.entries(parts)) {
      if (part === 'total') continue;
      const key = 'minjun_' + part + (level ? '_' + level : '');
      const triangles = nodes[key].primitives.reduce((n, p) => n + j.accessors[p.indices].count / 3, 0);
      assert.equal(triangles, count, key + ' triangles');
      total += triangles;
    }
    assert.equal(total, parts.total, 'triangle total for level ' + level);
  }
  assert.ok(info.eyes[0][0] > 0 && info.eyes[1][0] < 0 && Math.abs(info.eyes[0][1] - 1.66) < 0.05 && info.eye_r > 0.01 && info.eye_r < 0.016, 'eyes ' + JSON.stringify(info.eyes));
  // The slimmer portrait spans 158 mm between helix tips. Verify both
  // pinnae independently in the outer 6 mm on each side.
  const skin = acc(nodes.minjun_body.primitives[0].attributes.POSITION);
  for (const sign of [-1,1]) {
    let ear = 0;
    for (let i=0; i<skin.length; i+=3)
      if (skin[i]*sign > .073 && skin[i+1] > 1.60 && skin[i+1] < 1.67) ear++;
    assert.ok(ear > 90, 'ear contour missing on side ' + sign);
  }
  // The topology should still describe a face with every texture removed.
  // At eye height the nose stands proud of the cheeks, and the lips turn
  // back at the chin. Test actual vertices, not the exporter's metadata.
  function front(x, y, margin = .002) {
    let z = -Infinity;
    for (let i = 0; i < skin.length; i += 3) {
      if (Math.abs(skin[i] - x) <= margin && Math.abs(skin[i+1] - y) <= margin)
        z = Math.max(z, skin[i+2]);
    }
    assert.ok(Number.isFinite(z), 'missing facial geometry at ' + [x,y]);
    return z;
  }
  const tip = front(0, 1.625);
  for (const sign of [-1,1]) {
    assert.ok(tip > front(sign * .028, 1.625) + .014, 'nasal projection above both cheeks');
    const [x, y, z] = info.eyes.find(([x]) => x * sign > 0);
    assert.ok(front(x, y + .016, .003) > z + .012, 'orbital rim above cornea');
    assert.ok(front(sign * .012, 1.593) > front(sign * .024, 1.593) + .003, 'lip volume');
  }
  for (const part of ['body', 'lashes'])
    assert.equal(nodes['minjun_'+part].weights?.[0] ?? 0, 0, part + ' opens with eyes visible');
  const blink = j.accessors[nodes.minjun_body.primitives[0].targets[0].POSITION];
  assert.ok(blink.min[1] < -.004 && blink.max[1] > .0004, 'upper and lower lids move together');
  assert.ok(Math.abs(blink.min[0]) + Math.abs(blink.max[0]) < .0005, 'no lateral drift during blink');
  assert.ok(nodes.minjun_body.primitives[0].attributes.COLOR_0 !== undefined, 'skin has baked colours');
  for (const role of ['body_rough','cloth_albedo','cloth_normal','cloth_orm'])
    assert.ok(info.tex[role], 'material map ' + role);
  // each limb bone's dominant vertices (skin, clothes and shoes): their mean within 7 cm of the segment from the bone's rest
  // joint to its child's, on the bone's own side
  const child = {}; for (const [n, p] of BONES) if (p && !(p in child)) child[p] = n;
  const pts = {};
  for (const part of ['body', 'cloth', 'shoes']) {
    const pr = nodes['minjun_' + part].primitives[0], P = acc(pr.attributes.POSITION), J = acc(pr.attributes.JOINTS_0), W = acc(pr.attributes.WEIGHTS_0);
    for (let v = 0; v < P.length / 3; v++) { let k = 0; for (let c = 1; c < 4; c++) if (W[v * 4 + c] > W[v * 4 + k]) k = c;
      const b = joints[J[v * 4 + k]]; (pts[b] ??= [0, 0, 0, 0]); pts[b][0] += P[v * 3]; pts[b][1] += P[v * 3 + 1]; pts[b][2] += P[v * 3 + 2]; pts[b][3]++; }
  }
  const off = [];
  for (const b of ['upperarmL', 'forearmL', 'handL', 'thighL', 'shinL', 'footL', 'upperarmR', 'forearmR', 'handR', 'thighR', 'shinR', 'footR', 'head', 'neck']) {
    const s = pts[b]; assert.ok(s && s[3] > 20, 'vertices on ' + b);
    const m = new THREE.Vector3(s[0] / s[3], s[1] / s[3], s[2] / s[3]), a = REST[b], c = REST[child[b]] ?? a.clone().add(new THREE.Vector3(0, 0.15, 0.05));   // (the head: up and a little forward, to the face)
    const d = new THREE.Line3(a, c).closestPointToPoint(m, true, new THREE.Vector3()).distanceTo(m);
    off.push(`${b} ${(d * 100).toFixed(1)}`);
    assert.ok(d < 0.07, `${b}: its vertices ${d.toFixed(3)} m off its rest segment`);
    if (b.endsWith('L')) assert.ok(m.x > 0.03, b + ' on +x'); if (b.endsWith('R')) assert.ok(m.x < -0.03, b + ' on -x');
  }
  lines.push(`model: ${info.lod.map(l => l.total).join(' / ')} triangles, ${(bytes / 1e6).toFixed(2)} MB, blink on skin and lashes; limb vertices off their rest segments (cm): ${off.join(', ')}`);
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

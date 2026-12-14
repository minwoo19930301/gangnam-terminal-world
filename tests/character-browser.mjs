// The player's character in third person, in the real page with real keys:
//  1) ?view=3 loads it; walking with W plays the clips by speed (a start, then the loop), it stands where the walker
//     is and faces the way he walks; the feet stay on the ground; Shift sprints at 7 m/s; letting go plays a stop
//  2) V: first person (the character hidden), V again: third person
//  3) by the car, F: it walks to the driver's door, gets in and dissolves; F again: out at the door, appearing
//     F then R or a map jump on the way to the door: the walk is called off; looking up keeps the camera above the
//     ground; the kept view: first person in a building's own area, third person again on the street
//  3d) riding 신세계 B1's escalator without keys: carried up, standing (no walk clip)
//  4) the same walk in the rain (?weather=rain); a run then a teleport: no skid
// Screenshots in shots/character/. usage: node tests/character-browser.mjs [--out shots/character]
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs'; import path from 'node:path';
import { serve } from './serve.mjs';
const A = process.argv.slice(2); const arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const out = arg('out', 'shots/character'); fs.mkdirSync(out, { recursive: true });
const srv = await serve(0); const port = srv.address().port;
const browser = await chromium.launch({ channel: arg('channel', 'chrome'), args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
const logs = [];
const shot = async (page, name) => { const f = path.join(out, name + '.png'); await page.screenshot({ path: f }); console.log('shot', f); };
async function open(extra = '') {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('console', m => { if (m.type() === 'error') logs.push(m.text()); });
  page.on('pageerror', e => logs.push('pageerror ' + e.message));
  // on the 신반포로 pavement by the terminal, looking east-north-east along the road
  await page.goto(`http://127.0.0.1:${port}/index.html?pos=30,0.15,-119.5&yaw=289&pitch=-8&fixedres&view=3&debug${extra}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__world?.ready || window.__world?.errors.some(e => e.startsWith('boot')), null, { timeout: 300000 });
  await page.waitForFunction(() => window.__world.character.avatar?.loaded && window.__world.character.view === 3, null, { timeout: 120000 });
  await page.evaluate(() => window.__world.setTimeMode('day'));
  return page;
}
const S = page => page.evaluate(() => {
  const w = window.__world, a = w.character.avatar, p = w.player, g = a.group, b = a.rig.bones;
  g.updateMatrixWorld(true);
  const foot = n => { const v = b[n].getWorldPosition(b[n].position.clone()); return v.y - (w.player.y + 0) ; };
  const relief = g.position.y - p.y;
  return { view: w.character.view, boarding: w.character.boarding, visible: g.visible, state: a.state, gx: g.position.x, gz: g.position.z, px: p.x, pz: p.z, yaw: p.yaw,
    feet: [b.footL, b.footR].map(f => f.getWorldPosition(f.position.clone()).y - g.position.y), hips: b.hips.getWorldPosition(b.hips.position.clone()).y - g.position.y,
    cam: w.camera.position.toArray(), driving: !!w.drive?.active, errors: w.errors, run: p.run };
});
const frames = (page, n = 2) => page.evaluate(n => new Promise(r => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);

// ---- 1) walking ---------------------------------------------------------------------------------------
let page = await open();
let s = await S(page);
assert.equal(s.view, 3); assert.ok(s.visible, 'the character is shown');
assert.ok(Math.hypot(s.gx - s.px, s.gz - s.pz) < 0.01, 'stands where the walker is');
const camGap = Math.hypot(s.cam[0] - s.px, s.cam[2] - s.pz);
assert.ok(camGap > 1.5 && camGap < 3.6, 'camera behind the shoulder: ' + camGap);
await shot(page, '0-third-person-standing');
// the model: the Korean man of assets/characters/minjun, every mesh skinned to the rig's skeleton; his skin light and
// warm, his hair and brows near black (the textures' mean colour where they are opaque), and his face rendered from
// the front in daylight a skin colour
const look = await page.evaluate(() => {
  const a = window.__world.character.avatar, h = a.hero, cv = document.createElement('canvas'), g = cv.getContext('2d', { willReadFrequently: true });
  const mean = (img, alphaMin = 0.5) => { cv.width = cv.height = 128; g.clearRect(0, 0, 128, 128); g.drawImage(img, 0, 0, 128, 128); const d = g.getImageData(0, 0, 128, 128).data; let r = 0, gg = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > alphaMin * 255) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; } return [r / n, gg / n, b / n].map(Math.round); };
  const meanAny = (img) => { cv.width = cv.height = 128; g.clearRect(0, 0, 128, 128); g.drawImage(img, 0, 0, 128, 128); const d = g.getImageData(0, 0, 128, 128).data; let r = 0, gg = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; } return [r / n, gg / n, b / n].map(Math.round); };
  const meshes = []; a.group.traverse(o => { if (o.isSkinnedMesh) meshes.push(o); });
  const m = h.meshes, T = (part) => m[part].material.map.image;
  // the face from 0.6 m in front at eye height: the middle of the picture (nose and cheeks)
  const G = a.group, eyeY = h.eyeMat.userData.eye.uEyeL.value.y * a.scale, w = window.__world, cam = w.camera.clone(), r = G.rotation.y;
  cam.fov = 30; cam.aspect = 1; cam.updateProjectionMatrix();
  cam.position.set(G.position.x + Math.sin(r) * 0.6, G.position.y + eyeY, G.position.z + Math.cos(r) * 0.6); cam.lookAt(G.position.x, G.position.y + eyeY - 0.03, G.position.z); cam.updateMatrixWorld();
  w.renderer.render(w.scene, cam); const src = w.renderer.domElement; cv.width = src.width; cv.height = src.height; g.drawImage(src, 0, 0);
  const cx = src.width >> 1, cy = src.height >> 1, face = []; for (let y = -40; y <= 40; y += 8) for (let x = -24; x <= 24; x += 8) { const d = g.getImageData(cx + x, cy + y, 1, 1).data; face.push([d[0], d[1], d[2]]); }
  return { key: h.levels.length && m.body.material.name, parts: Object.keys(m).sort(), lods: h.levels.map(L => Object.keys(L.meshes).length),
    bound: meshes.every(x => x.skeleton === a.rig.skeleton), bones: a.rig.skeleton.bones.length, blink: m.body.geometry.userData.morphs?.blink === 0 && m.lashes.geometry.userData.morphs?.blink === 0 && m.body.morphTargetInfluences?.length === 1,
    skin: meanAny(T('body')), hair: mean(T('hair')), brows: mean(T('brows'), 0.5), face };
});
assert.equal(look.key, 'ch_hero_minjun_body', 'the minjun model');
assert.deepEqual(look.parts, ['body', 'brows', 'cloth', 'eyes', 'hair', 'lashes', 'shoes'], 'its parts');
assert.deepEqual(look.lods, [7, 6, 5], 'parts per level of detail');
assert.ok(look.bound && look.bones === 52, 'every mesh on the rig\'s 52 bones');
assert.ok(look.blink, 'the blink morph on the skin and the lashes');
const [sr, sg, sb] = look.skin;
assert.ok(sr > 170 && sr > sg && sg > sb && sr - sb > 25 && sr - sb < 90, 'light warm skin: ' + look.skin);
assert.ok(Math.max(...look.hair) < 45 && Math.max(...look.brows) < 45, 'black hair and brows: ' + look.hair + ' / ' + look.brows);
const skinPx = look.face.filter(c => c[0] > 120 && c[0] >= c[1] && c[1] >= c[2] && c[0] - c[2] > 15).length;
assert.ok(skinPx > look.face.length * 0.6, `the face in daylight is skin-coloured (${skinPx} of ${look.face.length}): ` + JSON.stringify(look.face.slice(0, 8)));
console.log(`model: minjun, ${look.parts.join(', ')}; skin rgb ${look.skin}, hair ${look.hair}, brows ${look.brows}; face samples skin-coloured ${skinPx}/${look.face.length}`);
// standing, as drawn: top of the hair over the soles about the walkers' men's mean (1.72 m, js/character/index.js HERO_SCALE)
const stature = await page.evaluate(() => {
  const a = window.__world.character.avatar, g = a.group, v = window.__world.camera.position.clone(); g.updateMatrixWorld(true);
  let top = -1e9, bot = 1e9;
  g.traverse(o => { if (!o.isSkinnedMesh || !o.parent?.visible) return; const pos = o.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); o.applyBoneTransform(i, v); v.applyMatrix4(o.matrixWorld); top = Math.max(top, v.y); bot = Math.min(bot, v.y); } });
  return { stand: top - bot, soles: bot - g.position.y };
});
assert.ok(stature.stand > 1.69 && stature.stand < 1.75, 'stands about 1.72 m, as the walkers\' men: ' + stature.stand.toFixed(3));
assert.ok(Math.abs(stature.soles) < 0.02, 'the soles on the ground: ' + stature.soles.toFixed(3));
console.log(`stature: ${stature.stand.toFixed(3)} m (soles ${stature.soles.toFixed(3)} m)`);
await page.keyboard.down('KeyW');
const seen = new Set(); let maxSp = 0, feetLow = Infinity, feetHigh = -Infinity, down = 0, samples = 0;
for (let i = 0; i < 40; i++) {
  s = await S(page); if (s.state.transition) seen.add(s.state.transition); maxSp = Math.max(maxSp, s.state.speed);
  if (i > 15) { feetLow = Math.min(feetLow, ...s.feet); feetHigh = Math.max(feetHigh, Math.min(...s.feet)); down += Math.min(...s.feet) < 0.12 ? 1 : 0; samples++; }
  await page.waitForTimeout(50);
}
const s0 = await S(page); await page.waitForTimeout(300); s = await S(page);
// faces the way he walks (the model faces (sin r, cos r)); the walk slides along walls, so it is the motion, not the view
const face = s.state.heading, want = Math.atan2(s.px - s0.px, s.pz - s0.pz);
const dface = Math.abs(Math.atan2(Math.sin(face - want), Math.cos(face - want)));
assert.ok(dface < 0.2, 'faces the way he walks: ' + dface);
assert.ok(maxSp > 3.5 && maxSp < 5, 'walks at the walker speed: ' + maxSp);
assert.ok(s.state.seen.start > 0, 'a start clip from standing: ' + JSON.stringify(s.state.seen));
// the ankles (foot bones) never go under the ground, and a foot is down (ankle under 12 cm) most of the time: at this
// pace (a jog) both feet are off the ground for a moment in every stride
assert.ok(feetLow > 0.02 && feetHigh < 0.3, `feet on the ground: lowest ankle ${feetLow.toFixed(3)}, highest lower ankle ${feetHigh.toFixed(3)}`);
assert.ok(down / samples > 0.3, `a foot on the ground in ${down} of ${samples} samples`);
assert.ok(s.hips > 0.8 && s.hips < 1.05, 'hips at standing height: ' + s.hips);
console.log(`walk: ${maxSp.toFixed(2)} m/s, clips ${Object.keys(s.state.seen).join(', ')}, ankles ${feetLow.toFixed(3)}..${feetHigh.toFixed(3)} m, a foot down in ${down}/${samples} samples, hips ${s.hips.toFixed(2)} m`);
await shot(page, '1-third-person-walk');
await page.keyboard.down('ShiftLeft'); await page.waitForTimeout(1200);
s = await S(page); assert.ok(s.state.speed > 6 && s.state.speed < 7.5, 'sprints at 7 m/s: ' + s.state.speed);
await page.keyboard.up('ShiftLeft'); await page.keyboard.up('KeyW');
const stops0 = s.state.seen.stop || 0; await page.waitForTimeout(1200); s = await S(page);
assert.ok((s.state.seen.stop || 0) > stops0, 'a stop clip when the key is let go: ' + JSON.stringify(s.state.seen));
assert.ok(s.state.speed < 0.1 && s.state.standing, 'standing again');
console.log('sprint 7 m/s, stop clip on letting go');

// ---- 2) V ---------------------------------------------------------------------------------------------
await page.keyboard.press('KeyV'); await frames(page, 3);
assert.equal((await S(page)).view, 'gta');
await page.keyboard.press('KeyV'); await frames(page, 3);
s = await S(page); assert.equal(s.view, 1); assert.ok(!s.visible, 'hidden in first person');
assert.ok(Math.hypot(s.cam[0] - s.px, s.cam[2] - s.pz) < 0.01, 'first-person camera at the eyes');
assert.equal(s.run, 11, 'the walker sprints at 11 m/s in first person');
await page.keyboard.press('KeyV'); await frames(page, 3);
s = await S(page); assert.equal(s.view, 3); assert.ok(s.visible, 'shown again in third person');
console.log('V: first person and back');

// ---- 3) the car ----------------------------------------------------------------------------------------
const car = await page.evaluate(() => { const c = window.__world.drive.cars[0]; return { x: c.pos.x, z: c.pos.z, h: c.heading }; });
// stand by the car's left rear corner, facing it
await page.evaluate(({ x, z, h }) => { const p = window.__world.player, bx = x - Math.sin(h) * 2.7 + Math.cos(h) * 1.5, bz = z - Math.cos(h) * 2.7 - Math.sin(h) * 1.5; p.teleport(bx, 0.15, bz, Math.atan2(-(x - bx), -(z - bz))); }, car);
await page.waitForTimeout(400);
assert.ok(await page.evaluate(() => !!window.__world.drive.near), 'near the car');
await page.keyboard.press('KeyF');
s = await S(page); assert.ok(s.boarding, 'walking to the door');
await page.waitForFunction(() => window.__world.drive.active, null, { timeout: 10000 });
s = await S(page);
const door = await page.evaluate(() => { const c = window.__world.drive.car, a = window.__world.character.avatar.group.position; const sh = Math.sin(c.heading), ch = Math.cos(c.heading), dx = a.x - c.pos.x, dz = a.z - c.pos.z; return { across: dx * ch - dz * sh, along: dx * sh + dz * ch, W: c.spec.W }; });
assert.ok(door.across > door.W / 2 && door.across < door.W / 2 + 1.2 && Math.abs(door.along) < 1.5, 'got in at the driver\'s door: ' + JSON.stringify(door));
assert.ok(s.visible && s.state.fade > 0.2, 'still dissolving at the door: ' + s.state.fade);
await shot(page, '2-getting-in');
await page.waitForTimeout(700);
s = await S(page); assert.ok(!s.visible && s.state.fade < 0.01, 'gone into the car');
await page.keyboard.press('KeyF');
await page.waitForFunction(() => !window.__world.drive.active, null, { timeout: 10000 });
await frames(page, 2);
s = await S(page); assert.ok(s.visible && s.state.fade < 0.6, 'appearing beside the car: ' + s.state.fade);
// out of the car he stands: no stop clip left over from the walk to the door or the drive
assert.ok(s.state.standing && !s.state.transition && s.state.speed < 0.3, 'standing when out of the car: ' + JSON.stringify(s.state));
await shot(page, '3-getting-out');
await page.waitForTimeout(600);
s = await S(page); assert.ok(s.state.fade > 0.99, 'out and shown');
console.log('car: walked to the door, dissolved in; out at the door, appeared');
// from the passenger side: round the nearer bumper to the driver's door, never into the car's body
await page.waitForTimeout(300);
await page.evaluate(() => { const c = window.__world.drive.cars[0], p = window.__world.player, sh = Math.sin(c.heading), ch = Math.cos(c.heading);
  const x = c.pos.x + sh * 0.8 - ch * 1.7, z = c.pos.z + ch * 0.8 + sh * 1.7; p.teleport(x, c.pos.y, z, Math.atan2(-(c.pos.x - x), -(c.pos.z - z))); });
await page.waitForTimeout(300);
assert.ok(await page.evaluate(() => !!window.__world.drive.near), 'near the car on the passenger side');
await page.keyboard.press('KeyF');
let deepest = -Infinity, boardT = Date.now(), wentRound = false;
while (Date.now() - boardT < 8000) {
  const r = await page.evaluate(() => { const w = window.__world, c = w.drive.cars[0], a = w.character.avatar.group.position, sh = Math.sin(c.heading), ch = Math.cos(c.heading), dx = a.x - c.pos.x, dz = a.z - c.pos.z;
    return { along: dx * sh + dz * ch, across: dx * ch - dz * sh, L: c.spec.L, W: c.spec.W, driving: w.drive.active }; });
  if (r.driving) break;
  deepest = Math.max(deepest, Math.min(r.L / 2 - Math.abs(r.along), r.W / 2 - Math.abs(r.across)));
  if (Math.abs(r.along) > r.L / 2) wentRound = true;
  await page.waitForTimeout(30);
}
const boarded = (Date.now() - boardT) / 1000;
assert.ok(await page.evaluate(() => window.__world.drive.active), 'got in from the passenger side');
assert.ok(wentRound, 'went round a bumper');
assert.ok(deepest < 0, 'never inside the car body: ' + deepest);
console.log(`from the passenger side: round the bumper to the driver's door, in after ${boarded.toFixed(1)} s, never inside the body`);
await page.keyboard.press('KeyF');
await page.waitForFunction(() => !window.__world.drive.active, null, { timeout: 10000 });
// F, then R (the respawn) or a map jump on the way to the door: the walk is called off, nobody is pulled back in
for (const how of ['KeyR', 'map']) {
  await page.waitForTimeout(300);
  await page.evaluate(() => { const c = window.__world.drive.cars[0], p = window.__world.player, h = c.heading;
    const x = c.pos.x - Math.sin(h) * 2.7 + Math.cos(h) * 1.5, z = c.pos.z - Math.cos(h) * 2.7 - Math.sin(h) * 1.5; p.teleport(x, c.pos.y, z, Math.atan2(-(c.pos.x - x), -(c.pos.z - z))); });
  await page.waitForTimeout(300);
  await page.keyboard.press('KeyF');
  s = await S(page); assert.ok(s.boarding, `walking to the door (${how})`);
  await page.waitForTimeout(250);
  if (how === 'KeyR') await page.keyboard.press('KeyR');
  else await page.evaluate(() => { const p = window.__world.player; p.teleport(p.x + 30, p.y, p.z, p.yaw); });
  await frames(page, 2);
  const at = await page.evaluate(() => ({ x: window.__world.player.x, z: window.__world.player.z }));
  await page.waitForTimeout(5000);
  s = await S(page);
  assert.ok(!s.boarding && !s.driving, `the walk to the door is called off by ${how}: ` + JSON.stringify({ boarding: s.boarding, driving: s.driving }));
  assert.ok(Math.hypot(s.px - at.x, s.pz - at.z) < 0.5, `left where ${how} put him: ` + JSON.stringify([at, s.px, s.pz]));
  assert.ok(s.state.fade > 0.99, `still shown after ${how}: ` + JSON.stringify({ visible: s.visible, fade: s.state.fade, cam: s.cam, p: [s.px, s.pz] }));
}
console.log('F then R or a map jump: the walk to the door is called off, no getting in');
// looking up: the camera stays above the ground (the boom shortens) and the view follows the mouse up
const up = [];
for (const pitch of [0.85, 1.2, 1.45]) {
  await page.evaluate(pt => { window.__world.player.pitch = pt; }, pitch); await frames(page, 3);
  const r = await page.evaluate(() => { const w = window.__world, p = w.player; return { camY: w.camera.position.y, floor: p.y + (w.relief ? w.relief(p.x, p.z) : 0), rx: w.camera.rotation.x, pitch: p.pitch }; });
  up.push(r);
  assert.ok(r.camY > r.floor + 0.25, `camera above the ground at pitch ${pitch}: ` + JSON.stringify(r));
  assert.ok(Math.abs(r.rx - r.pitch) < 0.01, `the view follows the pitch ${pitch}: ` + JSON.stringify(r));
  if (pitch === 0.85) await shot(page, '6-third-person-looking-up');
}
await page.evaluate(() => { window.__world.player.pitch = 0; });
console.log('looking up: camera ' + up.map(r => (r.camY - r.floor).toFixed(2)).join(', ') + ' m above the ground at pitch 0.85, 1.2, 1.45');
s = await S(page);
assert.deepEqual(s.errors, []);
await page.close();

// ---- 3c) the kept view: the player's chosen camera follows through interiors and back to the street ----
page = await open();   // (?view=3 stores the choice in this tab)
const boot = async q => { await page.goto(`http://127.0.0.1:${port}/index.html?fixedres&${q}`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__world?.ready || window.__world?.errors.some(e => e.startsWith('boot')), null, { timeout: 300000 });
  await page.waitForFunction(() => __world.character.view === 3, null, {timeout:120000});
  return page.evaluate(() => ({ area: window.__world.area, view: window.__world.character.view, kept: sessionStorage.getItem('gtw.view'), errors: window.__world.errors })); };
let k = await boot('#/famille/1F');
assert.ok(k.area.startsWith('in:') && k.view === 3 && k.kept === '3', 'third person in a building, the choice kept: ' + JSON.stringify(k));
k = await boot('pos=30,0.15,-119.5&yaw=289');
await page.waitForFunction(() => window.__world.character.view === 3, null, { timeout: 120000 }).catch(() => { });
k = await page.evaluate(() => ({ area: window.__world.area, view: window.__world.character.view, errors: window.__world.errors }));
assert.ok(k.area.startsWith('out:') && k.view === 3, 'third person again on the street: ' + JSON.stringify(k));
assert.deepEqual(k.errors, []);
console.log('kept view: third person in 파미에 1F, third person again on the street');
await page.close();

// ---- 3d) riding an escalator stands -----------------------------------------------------------------------
// 신세계 B1's up escalator (from (-69, 3.8) along (.36, .93)): no keys; the walker is carried up, the character stands
// (the conveyor's part of the motion is not walking: no walk or stop clip while riding)
page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on('pageerror', e => logs.push('pageerror ' + e.message));
await page.goto(`http://127.0.0.1:${port}/index.html?fixedres&view=3&debug#/shinsegae/B1`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__world?.ready || window.__world?.errors.some(e => e.startsWith('boot')), null, { timeout: 300000 });
await page.waitForFunction(() => window.__world.character.avatar?.loaded && window.__world.character.view === 3, null, { timeout: 120000 });
await page.evaluate(() => window.__world.player.teleport(-69 + 0.36 * 0.6, -6, 3.8 + 0.93 * 0.6, Math.atan2(-0.36, -0.93)));
await page.waitForTimeout(600);
const esc = [];
for (let i = 0; i < 6; i++) { await page.waitForTimeout(400); esc.push(await S(page)); }
const rise = esc[esc.length - 1].px - esc[0].px, ride = Math.hypot(rise, esc[esc.length - 1].pz - esc[0].pz);
assert.ok(ride > 0.8, 'carried up the escalator: ' + ride.toFixed(2) + ' m');
assert.ok(esc.every(e => e.state.standing && e.state.speed < 0.3 && !e.state.transition), 'stands while riding: ' + JSON.stringify(esc.map(e => [e.state.speed.toFixed(2), e.state.standing, e.state.transition])));
console.log(`escalator: carried ${ride.toFixed(2)} m standing (speed ${Math.max(...esc.map(e => e.state.speed)).toFixed(2)} m/s)`);
await page.close();

// ---- 4) rain --------------------------------------------------------------------------------------------
page = await open('&weather=rain');
await page.keyboard.down('KeyW'); await page.waitForTimeout(1500); await page.keyboard.up('KeyW'); await page.keyboard.down('KeyW'); await page.waitForTimeout(400);
await shot(page, '4-third-person-rain');
await page.keyboard.up('KeyW');
// a run, then a jump of the position (R, the map): no run carried over into a skid
await page.keyboard.down('ShiftLeft'); await page.keyboard.down('KeyW'); await page.waitForTimeout(1200);
const before = (await S(page)).state.speed;
await page.keyboard.up('KeyW'); await page.keyboard.up('ShiftLeft');
await page.evaluate(() => { const p = window.__world.player; p.teleport(30, 0.15, -119.5, p.yaw); }); await frames(page, 2);
const after = (await S(page)).state;
assert.ok(before > 2 && after.speed < 0.5, `a teleport stops the run (${before.toFixed(1)} -> ${after.speed.toFixed(2)} m/s)`);
console.log(`teleport after a run: ${before.toFixed(1)} -> ${after.speed.toFixed(2)} m/s`);
// at night, under the street lamps
await page.evaluate(() => window.__world.setTimeMode('night')); await page.waitForTimeout(800);
await shot(page, '5-third-person-night-rain');
s = await S(page); assert.deepEqual(s.errors, []);
await page.close();
const shaderErrors = logs.filter(l => /shader|program|THREE\.WebGL/i.test(l));
assert.deepEqual(shaderErrors, [], 'shader errors');
if (logs.length) console.log('console errors:\n' + [...new Set(logs)].slice(0, 20).join('\n'));
await browser.close(); srv.close();
console.log('OK');

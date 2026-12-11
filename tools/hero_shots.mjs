// Pictures of the player character in the real page (third person): the face from the front and at three quarters, the
// whole body standing, by day, at night or in the rain, from cameras of their own round the character (the page's own
// camera keeps following him). Used to look at a new model (tools/make_hero_mpfb.py) and to compare it with an older one
// served elsewhere.
// usage: node tools/hero_shots.mjs [--base http://127.0.0.1:8765/] [--out shots/hero] [--prefix new] [--mode day|night]
//          [--weather rain] [--views face,three_quarter,profile,mouth,body,side,back,hands] [--walk [--run]] [--lod 0|1|2] [--game]
//          [--pos x,y,z] [--yaw deg] [--channel chrome]
import { chromium } from 'playwright';
import fs from 'node:fs'; import path from 'node:path';
const A = process.argv.slice(2); const arg = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
const base = arg('base', 'http://127.0.0.1:8765/'), out = arg('out', 'shots/hero'), prefix = arg('prefix', 'new'), mode = arg('mode', 'day');
const views = arg('views', 'face,three_quarter,profile,body,back').split(',');
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: arg('channel', 'chrome'), args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
const page = await browser.newPage({ viewport: { width: +arg('w', 960), height: +arg('h', 960) } });
const logs = [];
page.on('console', m => { if (m.type() === 'error') logs.push(m.text()); });
page.on('pageerror', e => logs.push('pageerror ' + e.message));
const weather = arg('weather') ? '&weather=' + arg('weather') : '';
// the 신반포로 pavement by the terminal (as tests/character-browser.mjs), facing the low winter sun (south-west)
const yaw = +arg('yaw', 200);
await page.goto(`${base}index.html?pos=${arg('pos', '30,0.15,-119.5')}&yaw=${yaw}&pitch=-8&fixedres&view=3${weather}`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__world?.ready || window.__world?.errors.some(e => e.startsWith('boot')), null, { timeout: 300000 });
await page.waitForFunction(() => window.__world.character.avatar?.loaded && window.__world.character.view === 3, null, { timeout: 120000 });
await page.evaluate((mode) => { window.__world.setTimeMode(mode); document.getElementById('start')?.classList.add('hidden'); }, mode);
await page.waitForTimeout(+arg('wait', 3000));
// --walk: hold W (with --run, Shift too) and take the pictures on the move
if (A.includes('--walk')) { await page.keyboard.down('KeyW'); if (A.includes('--run')) await page.keyboard.down('ShiftLeft'); await page.waitForTimeout(+arg('walkms', 1600)); }
// [angle round the character from his front (radians, + to his left), distance, camera height, look-at height, fov]
const V = {
  face: [0, 0.62, 1.66, 1.645, 30], mouth: [0.3, 0.62, 1.58, 1.58, 9], three_quarter: [0.75, 0.62, 1.67, 1.645, 30], profile: [1.5708, 0.62, 1.66, 1.645, 30],
  body: [0.4, 3.4, 1.15, 0.92, 40], side: [1.5708, 3.0, 1.1, 0.95, 40], back: [Math.PI, 3.0, 1.5, 1.0, 45], hands: [0.25, 1.4, 1.05, 0.95, 40],
};
// close views (face, three_quarter, profile) are framed on the head bone: its world position and its own facing (the
// idle clip turns and tilts the head a little, so a camera placed by the body's heading sees the face from the side);
// the eyes are turned to the picture's camera. --bodyframe keeps the old framing by the body's heading. The head's turn
// and tilt from the body are printed (degrees).
const CLOSE = new Set(['face', 'three_quarter', 'profile', 'mouth']);
for (const name of views) {
  const [ang, d, h, lh, fov] = V[name];
  const data = await page.evaluate(({ ang, d, h, lh, fov, lod, close }) => {
    const w = window.__world, cam = w.camera.clone(), av = w.character.avatar, G = av.group, g = [G.position.x, G.position.y, G.position.z, G.rotation.y], a = g[3] + ang;
    G.traverse(o => { if (o.morphTargetInfluences) o.morphTargetInfluences.fill(0); });   // (the lids open: no blink caught mid-way)
    if (lod >= 0) av.hero.levels.forEach((L, i) => { L.g.visible = i === lod; });   // (--lod: a level of detail shown up close)
    cam.fov = fov; cam.aspect = w.renderer.domElement.width / w.renderer.domElement.height; cam.updateProjectionMatrix();
    const eu = av.hero.eyeMat.userData.eye, head = av.rig.bones.head; head.updateWorldMatrix(true, false);
    const hm = head.matrixWorld.elements, rest = [0, 1.585, -0.005];
    // a point of the rest pose (character frame) carried by the head bone into the world
    const P = (x, y, z) => { x -= rest[0]; y -= rest[1]; z -= rest[2]; return [hm[0] * x + hm[4] * y + hm[8] * z + hm[12], hm[1] * x + hm[5] * y + hm[9] * z + hm[13], hm[2] * x + hm[6] * y + hm[10] * z + hm[14]]; };
    const D = (x, y, z) => [hm[0] * x + hm[4] * y + hm[8] * z, hm[1] * x + hm[5] * y + hm[9] * z, hm[2] * x + hm[6] * y + hm[10] * z];
    const eyeY = eu.uEyeL.value.y, eyeZ = eu.uEyeL.value.z;
    const fwd = D(0, 0, 1), up = D(0, 1, 0), left = D(1, 0, 0);
    const turn = Math.atan2(fwd[0], fwd[2]) - g[3], tilt = Math.atan2(left[1], Math.hypot(left[0], left[2]));
    let info = { headTurnDeg: +(Math.atan2(Math.sin(turn), Math.cos(turn)) * 180 / Math.PI).toFixed(1), headTiltDeg: +(tilt * 180 / Math.PI).toFixed(1), headPitchDeg: +(-Math.asin(fwd[1]) * 180 / Math.PI).toFixed(1) };
    if (close) {
      const at = P(0, eyeY + (lh - 1.66), eyeZ - 0.02), c = P(Math.sin(ang) * d, eyeY + (h - 1.66), eyeZ - 0.02 + Math.cos(ang) * d);
      cam.position.set(...c); cam.up.set(...up); cam.lookAt(...at);
      eu.uGazeL.value.identity(); eu.uGazeR.value.identity();   // (straight ahead along the head: at the camera of the face view)
      if (Math.abs(ang) > 0.1) {   // other views: the eyes turned toward the camera, as the game turns them (within its limits)
        const y = Math.max(-0.45, Math.min(0.45, ang)), cy = Math.cos(y), sy = Math.sin(y);
        eu.uGazeL.value.set(cy, 0, sy, 0, 1, 0, -sy, 0, cy); eu.uGazeR.value.copy(eu.uGazeL.value);
      }
    } else {
      cam.position.set(g[0] + Math.sin(a) * d, g[1] + h, g[2] + Math.cos(a) * d); cam.lookAt(g[0], g[1] + lh, g[2]);
    }
    cam.updateMatrixWorld();
    w.renderer.render(w.scene, cam); return { url: w.renderer.domElement.toDataURL('image/png'), info };
  }, { ang, d, h, lh, fov, lod: +arg('lod', -1), close: CLOSE.has(name) && !A.includes('--bodyframe') });
  const f = path.join(out, `${prefix}-${name}.png`); fs.writeFileSync(f, Buffer.from(data.url.split(',')[1], 'base64')); console.log('shot', path.resolve(f), JSON.stringify(data.info));
}
if (A.includes('--game')) { const f = path.join(out, `${prefix}-game.png`); await page.screenshot({ path: f }); console.log('shot', path.resolve(f)); }
console.log('errors', JSON.stringify(logs));
await browser.close();

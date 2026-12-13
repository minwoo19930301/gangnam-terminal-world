// Pictures of the player character in the real page (third person): the face from the front and at three quarters, the
// whole body standing, by day, at night or in the rain, from cameras of their own round the character (the page's own
// camera keeps following him). Used to look at a new model (tools/build_minjun.py) and to compare it with an older one
// served elsewhere.
// usage: node tools/hero_shots.mjs [--base http://127.0.0.1:8765/] [--out shots/hero] [--prefix new] [--mode day|night]
//          [--weather rain] [--views face,three_quarter,profile,portrait,reverse,mouth,body,side,back,hands] [--walk [--run]] [--lod 0|1|2] [--game]
//          [--pos x,y,z] [--yaw deg] [--channel chrome] [--clay] [--blink]
// --clay: render the skinned geometry in a neutral studio, without hair, brows, lashes, textures or vertex colours.
// --blink: hold the eyelids closed for each named view (full detail only). --game still captures normal play.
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
  // Frame head and shoulders from normal conversation distance to check
  // proportions without the close lens magnifying the nose and chin.
  portrait: [-0.30, 1.45, 1.69, 1.614, 18], reverse: [-0.83, 1.45, 1.68, 1.635, 15],
  face: [0, 0.62, 1.66, 1.645, 30], mouth: [0.3, 0.62, 1.58, 1.58, 9], three_quarter: [0.75, 0.62, 1.67, 1.645, 30], profile: [1.5708, 0.62, 1.66, 1.645, 30],
  body: [0.4, 3.4, 1.15, 0.92, 40], side: [1.5708, 3.0, 1.1, 0.95, 40], back: [Math.PI, 3.0, 1.5, 1.0, 45], hands: [0.25, 1.4, 1.05, 0.95, 40],
};
// close views (face, three_quarter, profile) are framed on the head bone: its world position and its own facing (the
// idle clip turns and tilts the head a little, so a camera placed by the body's heading sees the face from the side);
// the eyes are turned to the picture's camera. --bodyframe keeps the old framing by the body's heading. The head's turn
// and tilt from the body are printed (degrees).
const CLOSE = new Set(['face', 'three_quarter', 'profile', 'mouth', 'portrait', 'reverse']);
for (const name of views) {
  const [ang, d, h, lh, fov] = V[name];
  const data = await page.evaluate(async ({ ang, d, h, lh, fov, lod, close, clay, blink }) => {
    const THREE = clay ? await import('three') : null;
    const w = window.__world, cam = w.camera.clone(), av = w.character.avatar, G = av.group, g = [G.position.x, G.position.y, G.position.z, G.rotation.y], a = g[3] + ang;
    const level = av.hero.levels[lod >= 0 ? lod : av.hero.lod];
    if (blink && level.meshes.body.geometry.userData.morphs?.blink === undefined) throw new Error('--blink requires the full-detail body (--lod 0)');
    for (const mesh of Object.values(level.meshes)) {
      const lid = mesh.geometry.userData.morphs?.blink;
      if (lid !== undefined) mesh.morphTargetInfluences[lid] = blink ? 1 : 0;
    }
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
      // Leave room for the back of the skull in both profile views.
      const focusZ = (eyeZ - 0.02) * Math.cos(ang);
      const at = P(0, eyeY + (lh - 1.66), focusZ), c = P(Math.sin(ang) * d, eyeY + (h - 1.66), focusZ + Math.cos(ang) * d);
      cam.position.set(...c); cam.up.set(...up); cam.lookAt(...at);
      // Same falloff and per-eye convergence as a stationary player
      // in hero.js. No camera tracking at a full profile.
      const t = Math.max(0, Math.min(1, (Math.cos(ang) - .58) / (.952 - .58)));
      for (const [eye, gaze] of [[eu.uEyeL, eu.uGazeL], [eu.uEyeR, eu.uGazeR]]) {
        const look = t*t*(3-2*t) * Math.atan2(Math.sin(ang)*d - eye.value.x, Math.cos(ang)*d + focusZ - eyeZ);
        const y = Math.max(-.255, Math.min(.255, look)), cy = Math.cos(y), sy = Math.sin(y);
        gaze.value.set(cy, 0, sy, 0, 1, 0, -sy, 0, cy);
      }
    } else {
      cam.position.set(g[0] + Math.sin(a) * d, g[1] + h, g[2] + Math.cos(a) * d); cam.lookAt(g[0], g[1] + lh, g[2]);
    }
    cam.updateMatrixWorld();
    if (clay) {
      // Reuse the live skeleton and morph weights on temporary meshes. The game's
      // scene, shaders and light rig remain available for the next normal frame.
      const studio = new THREE.Scene();
      studio.background = new THREE.Color(0x343a42);
      const material = new THREE.MeshStandardMaterial({ color: 0xc6c1bb, roughness: 0.78 });
      // The hero already stands at the correct ground height. Skip the city material terrain displacement.
      material.defines.BANPO_RIGID = '';
      const fabric = material.clone();
      fabric.side = THREE.DoubleSide; fabric.defines = { ...material.defines };
      for (const part of ['body', 'eyes', 'cloth', 'shoes']) {
        const source = level.meshes[part];
        if (!source) continue;
        source.updateWorldMatrix(true, false);
        const mesh = new THREE.SkinnedMesh(source.geometry, source.material.side === THREE.DoubleSide ? fabric : material);
        mesh.bind(source.skeleton, source.bindMatrix);
        mesh.matrixAutoUpdate = false;
        mesh.matrix.copy(source.matrixWorld);
        mesh.frustumCulled = false;
        if (source.morphTargetInfluences) mesh.morphTargetInfluences = source.morphTargetInfluences;
        studio.add(mesh);
      }
      // Keep the light directions fixed in head space so the planes stay legible as the camera orbits.
      const key = new THREE.DirectionalLight(0xfffaf6, 2.45);
      key.position.set(...D(-0.65, 0.8, 0.55));
      const rim = new THREE.DirectionalLight(0xd7e7ff, 1.85);
      rim.position.set(...D(0.85, 0.35, -0.55));
      studio.add(key, rim, new THREE.HemisphereLight(0xfffaff, 0xf8f1ec, 0.72));
      w.renderer.render(studio, cam);
      material.dispose(); fabric.dispose();
    } else {
      w.renderer.render(w.scene, cam);
    }
    return { url: w.renderer.domElement.toDataURL('image/png'), info };
  }, { ang, d, h, lh, fov, lod: +arg('lod', -1), close: CLOSE.has(name) && !A.includes('--bodyframe'), clay: A.includes('--clay'), blink: A.includes('--blink') });
  const f = path.join(out, `${prefix}-${name}.png`); fs.writeFileSync(f, Buffer.from(data.url.split(',')[1], 'base64')); console.log('shot', path.resolve(f), JSON.stringify(data.info));
}
if (A.includes('--game')) { const f = path.join(out, `${prefix}-game.png`); await page.screenshot({ path: f }); console.log('shot', path.resolve(f)); }
console.log('errors', JSON.stringify(logs));
await browser.close();

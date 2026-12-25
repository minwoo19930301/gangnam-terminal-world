// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: the lead's assembly in src/characters/index.js (spawn: the model group on the rig, the finger poses) and the
// motion-capture branch of animate() in src/characters/anim.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// The player's own character, seen in third person (V in js/main.js). Only the player uses it; the people on the
// streets stay with js/pedestrians.js. The walking controller of js/physics.js (createPlayer) keeps the position: this
// character stands where the walker is, turns to the way the walker moves, and plays the motion-capture clips by the
// walker's speed over the ground (./lead-pose.js: idle, walk, jog, run, sprint, starts, stops, turns on the spot), with
// its feet held where they touch the ground.
// The clips run on the walker's motion, with a dissolve when boarding and an optional upper-body overlay.
import { loadHat } from './headwear.js';
import { usesJacket } from '../shopping/wardrobe.js';
import { createStance } from './stance.js';
import { makeRig } from './rig.js';
import { fingerQuats, fingerBoneName } from './fingers.js';
import { leadPose, leadFeet, restPose, MOCAP_READY } from './lead-pose.js';
import { createActionPose } from '../action/pose.js';

const TURN = 9;   // rad/s the body turns toward the way it walks
// The model stands about 1.79 m (top of the hair over the soles, in the idle clip). The walkers' men stand 1.72 m on
// average as drawn (js/pedestrians.js heights through js/visitors.js visitorScale), so the player is drawn at that
// height. The source's own way (src/characters/index.js): the model group scaled, the build height read by the foot
// planting (lead-pose.js leadFeet) and the clips' speed (leadPose sc). rig.js REST stays as it is.
export const HERO_SCALE = 0.962;

// THREE, scene, relief(x, z). Returns the controller; load() fetches the model (about 6 MB, first use only).
export function createAvatar({ THREE, scene, relief = () => 0, floorAt, sun }) {
  const IDENT = new THREE.Matrix4();
  const group = new THREE.Group(); group.name = 'player character'; group.visible = false;
  const mdlG = new THREE.Group(); mdlG.scale.setScalar(HERO_SCALE); group.add(mdlG);
  const rig = makeRig(); mdlG.add(rig.root);
  const fade = { value: 0 };
  const stance = createStance(rig.bones);
  // the character the pose code reads (ch) and its animation state (s), as in the source
  const ch = { sun, heading: 0, faceYaw: 0, spec: { build: { height: HERO_SCALE } }, speed: 0, bones: rig.bones };
  ch.soleRise = [0, 0];
  const shoes = [[rig.bones.footL, rig.bones.toeL], [rig.bones.footR, rig.bones.toeR]];
  const s = { phase: 0, seed: 0.37, tread: false };
  const fingers = { L: [], R: [] };
  for (const n of ['L', 'R']) for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) fingers[n].push(rig.bones[fingerBoneName(n, i, k)]);
  const relaxed = { L: fingerQuats('relaxed', 1), R: fingerQuats('relaxed', -1) };
  const loose = { L: fingerQuats('open', 1), R: fingerQuats('open', -1) };
  const running = { L: fingerQuats('wheel', 1), R: fingerQuats('wheel', -1) };
  // The sculpted thumbs splay farther than the finger rig. Let them fall
  // beside the index fingers and leave the fingertips loosely curled.
  for (const n of ['L', 'R']) {
    const sign = n === 'L' ? 1 : -1;
    relaxed[n][12].premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.54, 0, sign * .30)));
    const curl = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -sign * .107);
    for (let i = 0; i < 4; i++) {
      relaxed[n][i * 3 + 1].multiply(curl);
    }
    // With the arms down, soften the curl and let the thumb rest by the index.
    for (let i=0;i<15;i++) {
      const digit=Math.floor(i/3);
      loose[n][i].slerp(relaxed[n][i], i<12?.61:.9);
      running[n][i].slerp(relaxed[n][i], i<12?.47:.77);
      if (i<12) relaxed[n][i].slerp(loose[n][i],.29+.09*digit);
      if (i>=12 || i%3) continue;
      // Close the gaps at the knuckles. The bind mesh already contains
      // the natural stagger of the fingers and the little finger's turn.
      const fan=[.060,.012,-.030,-.077][digit];
      const adjust=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),fan);
      for(const pose of [loose,relaxed,running]) pose[n][i].premultiply(adjust);
    }
  }
  let action;
  function setAction(id, focused, flashTime, progress) {
    if (id) action ??= createActionPose(rig.bones, fingers);
    action?.set(id, focused, flashTime, progress);
  }
  function shotOrigin(out) {
    return group.visible && action ? action.origin(out) : null;
  }
  const seen = {};   // frames of each transition clip played (start, stop, turn), for tests
  const st = { loaded: false, loading: null, hero: null, last: null, face: 0, fadeT: 0, fadeTo: 0, fadeRate: 3, shown: false, intent: 0 };
  scene.add(group);

  // Keep one animated skeleton and mount only the selected outfit. Reusing
  // the four lazy model promises avoids rebuilding GPU assets on each toggle.
  const styles = new Map(), textures = new Map();
  let selected, wearAccessories, actors;
  function load(look = {}) {
    const style = usesJacket(look) ? (look.female ? 'jacket-f' : 'jacket') : (look.female ? 'basic-f' : 'minjun');
    selected = look;
    if (st.request === style) {
      if (st.style === style) return dress(look);
      return st.loading;
    }
    st.request = style;
    if (!styles.has(style)) {
      styles.set(style, import('./hero.js').then(async ({ loadHero, makeHero, accessories, fittedActors }) => {
        actors=fittedActors;
        const H = await loadHero('minjun', { fade, textures, url: 'assets/characters/' + style + '/' });
        if (!H) return Promise.reject(new Error('Missing character ' + style));
        wearAccessories ??= accessories(rig.bones, fade);
        const model = new THREE.Group();
        return { model, hero: makeHero(H, ch, model, rig.skeleton, IDENT) };
      }));
    }
    st.loading = styles.get(style).then(({ model, hero }) => {
      if (style !== st.request) return false;
      st.model?.removeFromParent();
      mdlG.add(model);
      Object.assign(st, { model, hero, style, loaded: true });
      return dress(selected);
    }).catch(e => {
      styles.delete(style);
      if (st.request === style) st.request = null;
      console.warn('[character] could not load', e);
      return false;
    });
    return st.loading;
  }
  async function dress(look) {
    const pattern = look.hat ? await loadHat() : null;
    if (selected !== look) return false;
    st.hero.wear(look);
    wearAccessories(look, st.hero.levels, pattern);
    st.look = look;
    actors.set(scene,{look,hero:st.hero,rig});
    return true;
  }

  // dissolve in (1) or out (0) over `seconds`
  function fadeTo(v, seconds = 0.35) { st.fadeTo = v; st.fadeRate = 1 / Math.max(0.01, seconds); if (seconds <= 0) fade.value = v; }

  // every frame. p: { x, y (storey height of the feet), z, intent (the speed the keys ask for, m/s), visible, camera,
  // face (optional: the way to face), snap (turn at once), carry (optional [dx, dz]: what a moving surface moved the
  // walker this frame, left out of the walking speed) }
  function update(dt, p) {
    if (!st.loaded) { group.visible = false; return; }
    if (p.look && p.look !== selected) load(p.look);
    // fade
    if (fade.value !== st.fadeTo) {
      const d = st.fadeTo - fade.value, k = st.fadeRate * dt;
      fade.value = Math.abs(d) <= k ? st.fadeTo : fade.value + Math.sign(d) * k;
    }
    const show = p.visible && fade.value > 0.001;
    group.visible = show;
    // the walker's motion over the ground (teleports and car seats are not walking)
    const last = st.last ??= { x: p.x, z: p.z };
    let dx = p.x - last.x, dz = p.z - last.z; last.x = p.x; last.z = p.z;
    const jump = Math.hypot(dx, dz);
    if (jump > 3) { stance.reset(); ch.speed = 0; s.mo = null; }   // A teleport invalidates the planted feet as well as the speed.
    if (dt <= 0 || jump > 3) { dx = dz = 0; }
    else if (p.carry) { dx -= p.carry[0]; dz -= p.carry[1]; }   // (the escalator's part: riding is standing)
    // Animation follows the same clock as the walker. At low frame rates physics
    // advances several substeps even though the render clock is capped at 50 ms.
    const mt = p.moveDt ?? dt, v = mt > 0 ? Math.hypot(dx, dz) / mt : 0;
    // the walker starts and stops dead (js/physics.js has no acceleration); the clips are eased into a little slower,
    // so a start clip plays from standing and a stop clip when the keys are let go
    const was = ch.speed, intent = p.intent ?? (p.moving ? 1.5 : 0);
    ch.speed += (v - ch.speed) * (1 - Math.exp(-mt * (v > ch.speed ? 5 : 10)));
    // the first frame of a walk from standing (whatever the frame time): slow enough for the start clip to be chosen
    if (intent > 0.3 && st.intent < 0.05 && was < 0.2) ch.speed = Math.min(ch.speed, 0.1);
    if (v > 0.3) st.face = Math.atan2(dx, dz);
    if (p.face !== undefined) st.face = p.face;   // (set from outside: the car door, the start of the view)
    // Keep the chest facing the camera's direction while the legs can still strafe or backpedal.
    let dirA = 0;
    if (action?.focused) {
      st.face = p.camera.rotation.y + Math.PI;
      group.rotation.y = st.face;
      const da = Math.atan2(dx, dz) - st.face;
      dirA = Math.atan2(Math.sin(da), Math.cos(da));
      if (s.mo?.tr?.kind === 'turn') s.mo.tr = null;
    }
    // the body turns toward the way it walks
    let dh = st.face - group.rotation.y; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
    // Ease into the final angle, especially on the last step to a car door.
    const turn = jump > 3 || p.snap ? dh : Math.sign(dh) * Math.min(TURN * mt, Math.abs(dh) * (1 - Math.exp(-18 * mt)));
    group.rotation.y += turn;
    // the way he should face: a jump of it while he stands asks lead-pose.js for a turn on the spot (the clip turns the
    // body; the group's own turn is taken out of the hips meanwhile)
    ch.heading = ch.faceYaw = st.face;
    group.position.set(p.x, p.y + relief(p.x, p.z), p.z);
    st.intent = intent;
    if (!show) { stance.reset(); s.mo = null; return; }
    // the pose: the clips by speed, relaxed hands, the feet held on the ground
    ch.moveIntent = intent;
    restPose(rig.list);
    if (MOCAP_READY) leadPose(ch, s, rig.bones, { dt: mt, g: group, sc: HERO_SCALE, spd: ch.speed, dirA, intent, look: st.look });
    // At the door, lower the hips and duck into the seat while the walk fades.
    // Plant the feet after this bend so both shoes stay on the pavement.
    if (fade.value < 1) {
      const t = 1 - fade.value, bend = t * t * (3 - 2 * t), b = rig.bones;
      b.hips.position.y -= .085 * bend;
      b.spine1.rotateX(.18 * bend);
      b.spine2.rotateX(.14 * bend);
      b.neck.rotateX(.13 * bend);
      if (st.fadeTo === 0) {
        b.upperarmR.rotateX(-.52 * bend);
        b.forearmR.rotateX(-.23 * bend);
      }
    }
    if (s.mo?.tr) seen[s.mo.tr.kind] = (seen[s.mo.tr.kind] || 0) + 1;
    const hands = st.look?.female ? loose : relaxed;
    const curl=THREE.MathUtils.smoothstep(ch.speed,1.1,4.6);
    for (const n of ['L','R']) for(let i=0;i<15;i++) {
      const q=fingers[n][i].quaternion.copy(hands[n][i]);
      if (curl>0) q.slerp(running[n][i],curl);
    }
    if (action?.visible) action.pose(dt, p.camera.rotation.x, ch.speed, s.phase);
    group.updateMatrixWorld(true);
    // When straddling a kerb the player's centre can still be on the road.
    // Sample each shoe independently and keep the root and camera unchanged.
    for (let i = 0; i < shoes.length; i++) {
      ch.soleRise[i] = 0;
      if (!floorAt || !p.surface || p.surface.move || p.surface.kind === 'ramp') continue;
      const a = shoes[i][0].matrixWorld.elements, b = shoes[i][1].matrixWorld.elements;
      const floor = floorAt((a[12] + b[12]) / 2, (a[14] + b[14]) / 2, p.y + .18);
      if (floor.s?.kind === 'poly' && !floor.s.move && floor.y > p.y) ch.soleRise[i] = floor.y - p.y;
    }
    ch.jump = !!p.airborne;
    leadFeet(ch, s, rig.bones, group, mt, ch.jump ? 0 : 1, p.carry);
    stance(mt, {crouch: p.crouch || 0, airborne: ch.jump, vy: p.vy || 0, speed: ch.speed,
      active: !!action?.posing, dirA, soleRise: ch.soleRise, phase: s.phase});
    group.updateMatrixWorld(true);
    const cam = p.camera.position;
    st.hero.update(dt, cam, cam.distanceTo(group.position), p.surface, p.y);
  }
  // standing still at once (out of the car: the car's speed and the walk to the door are not carried over)
  function still() { stance.reset(); ch.speed = 0; st.last = null; s.mo = null; }   // (s.mo: the clip state, fresh and standing)
  return {
    group, load, update, fadeTo, still, rig, ch, scale: HERO_SCALE, setAction, shotOrigin,
    get loaded() { return st.loaded; },
    get fade() { return fade.value; },
    get fadeTarget() { return st.fadeTo; },
    get hero() { return st.hero; },
    // the clip mix for tests: the speed it plays at and whether a start, stop or turn is laid over the loops
    get state() { return { style: st.style, look: st.look, speed: ch.speed, transition: s.mo?.tr?.kind ?? null, standing: !!s.mo?.standing, lod: st.hero?.lod ?? -1, fade: fade.value, heading: group.rotation.y, seen: { ...seen } }; },
  };
}

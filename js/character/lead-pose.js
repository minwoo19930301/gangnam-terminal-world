// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/characters/mocap/lead.js, and fk() of src/characters/anim.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Changes for this repo: the aim and guard layers are left out (no weapons here: the upper body is always the
// clip's), so are the jump layer's ground fix (leadGround) and the procedural gait it lays over; the bones are reset
// to their rest pose here instead of in the source's anim.js.
// The lead's locomotion from motion capture. Replaces the procedural gait for him only:
//  - loops (walk_slow, walk, jog, run, sprint) blended by speed, all on one gait phase (0 = left heel strike,
//    0.5 = right), so the feet of the clips being mixed are always at the same point of the stride; the phase runs at
//    speed / blended stride, so the authored speeds bracket the game's paces and nothing is played faster or slower
//    than it was captured except below the slowest walk
//  - idle (time-driven) mixed in below the slowest walk
//  - transitions laid over the loops: a start (walk or run) from standing, a stop (walk or run), a turn on the spot
//    (90 or 180 degrees, either way); each plays at a rate that keeps its own speed near the game's, and hands its
//    gait phase to the loops so they cross-fade in step
//  - travelling in another direction than he faces: the legs and hips turn toward the travel up to 90 degrees
//    (beyond that the clip plays backwards), the chest stays to the front
//  - feet: each clip says when a foot is down; the lowest point of a planted sole (heel, then ball, then toe tip as the
//    weight rolls over it) is held where it touched the world and stood on the ground (two-bone IK) until the clip
//    lifts the foot, then the foot eases back onto the clip; a foot still swinging fast is kept just clear of the
//    ground until it slows to land; standing, a foot left too far from where the clip has it takes a step
import * as THREE from 'three';
import { CLIPS, LOOPS, BONES, NB, makePose, sample, blend, rootAt, curveAt } from './mocap.js';
import { usesJacket, fullLength } from '../shopping/wardrobe.js';

// position and orientation of a bone in character space (the space of the model group) (src/characters/anim.js)
const stack = [], _tf = new THREE.Vector3();
export function fk(bone, pos, quat) {
  let n = 0; for (let x = bone; x && x.isBone; x = x.parent) stack[n++] = x;
  pos.set(0, 0, 0); quat.identity();
  for (let i = n - 1; i >= 0; i--) { const x = stack[i]; pos.add(_tf.copy(x.position).applyQuaternion(quat)); quat.multiply(x.quaternion); }
}
const H = { fk };
// every bone back to its rest pose (identity rotation, rest offset) before the clips are laid on
export function restPose(list) { for (const x of list) { x.quaternion.identity(); x.position.copy(x.userData.rest); } }
export const MOCAP_READY = LOOPS.length >= 3 && !!CLIPS.idle;
const TAU = Math.PI * 2, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), wrap = (a) => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };
const frac = (x) => x - Math.floor(x);
const pA = makePose(), pB = makePose(), pL = makePose(), pT = makePose(), pI = makePose();
const _t = new THREE.Vector3(), _qt = new THREE.Quaternion(), _s = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
const _x = new THREE.Vector3(1, 0, 0), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _y = new THREE.Vector3(0, 1, 0), _v = new THREE.Vector3(), _k = new THREE.Vector3(), _h = new THREE.Vector3(), _a = new THREE.Vector3(), _qf = new THREE.Quaternion(), _qs = new THREE.Quaternion(), _pole = new THREE.Vector3();
// the first frame a start clip is worth playing from: a little before it begins to move
const startX = {}; for (const k of ['start_walk', 'start_run']) { const c = CLIPS[k]; if (!c) continue; const fps = (c.n - 1) / c.dur, i = c.speedCurve.findIndex((v) => v > 0.12); startX[k] = Math.max(0, i - 0.2 * fps); }

function newState(s, g) {
  return { idleT: s.seed * 2.3, still: 0, tr: null, legYaw: 0, back: 0, standYaw: g ? g.rotation.y : 0, yawOff: 0, cw: [1, 1], feet: [0, 1].map(() => ({ pin: 0, lock: false, wx: 0, wz: 0, ox: 0, oz: 0, step: -1, sx: 0, sz: 0, tx: 0, tz: 0 })), lead: 0 };
}
// clip frame where a transition should begin: the speed and the gait phase closest to now
function entryFrame(c, v, ph, upTo) {
  let best = 0, bc = 1e9; const n = Math.floor(c.n * upTo);
  for (let i = 0; i < n; i++) { const p = c.phase[i], dp = p < 0 ? 0.5 : Math.abs(wrap((p - ph) * TAU)) / TAU, cost = Math.abs(c.speedCurve[i] - v) / Math.max(v, 1) + 2 * dp; if (cost < bc) { bc = cost; best = i; } }
  return best;
}

// Retarget the standing capture only. The actor shifts more than 20 cm and
// keeps the wrists up in front. Keep some of that motion about a narrower
// base, with a soft knee, low shoulders and both palms beside the thighs.
// Angles here are relative to rig.js, not changes to its bind pose.
const stance = makePose();
const idleMotion = new Float32Array(NB);
function stanceJoint(name, pitch, yaw, roll, motion = 0) {
  const i = BONES.indexOf(name);
  _q.setFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ')).toArray(stance.q, i * 4);
  idleMotion[i] = motion;
}
stanceJoint('hips', 0, 0, -.005, .08);
stanceJoint('spine1', .04, 0, 0, .10);
stanceJoint('spine2', .006, 0, 0, .12);
stanceJoint('spine3', -.008, 0, 0, .12);
// Keep the rest pitch close to that of the walking clip so gaze() does
// not have to catch up with a big change of reference on the first step.
stanceJoint('neck', .08, 0, 0, .23);
stanceJoint('head', .15, 0, 0, .23);
for (const side of ['L', 'R']) {
  const sign = side === 'L' ? 1 : -1;
  stanceJoint('clav' + side, 0, 0, -.08 * sign - .016, .10);
  stanceJoint('upperarm' + side, .087 - .028 * sign, -.20 * sign, .141 * sign + .018, .14);
  stanceJoint('forearm' + side, -.218, -.075 * sign, -.008 * sign, .10);
  stanceJoint('hand' + side, .063, -.10 * sign, -.095 * sign, .07);
  // The feet point out slightly, one shoe just ahead of the other.
  const pitch = -.045 + .029 * sign;
  stanceJoint('thigh' + side, pitch, .12 * sign, .025 * sign);
  stanceJoint('shin' + side, .10, 0, 0);
  stanceJoint('foot' + side, -pitch - .10, 0, -.025 * sign);
  stanceJoint('toe' + side, 0, 0, 0);
}
// Lower the shoulder line and bring the elbows under the upper arms.
// Keep a small carrying angle at the elbow so the hands clear the hips.
// These are idle targets only, mixed out by the existing locomotion blend.
function relaxedArms(ease,flare,radius,height=.135) {
  const target=stance.q.slice();
  for (const side of ['L','R']) {
    const sign=side==='L' ? 1 : -1;
    const set=(bone,x,y,z)=>_q.setFromEuler(new THREE.Euler(x,y,z,'YXZ'))
      .toArray(target,4*BONES.indexOf(bone+side));
    set('clav',0,0,-.13*sign-.012);
    set('upperarm',.082-.02*sign,-.15*sign,(.079+ease)*sign+.02);
    set('forearm',-.194,-.046*sign,(.14+flare)*sign);
    set('hand',.044,.274*sign,-.075*sign);
  }
  return {target,radius,height};
}
// Allowance at wrist height in metres, including the fingers. The hanbok
// flares from the chest and the padded jacket stays wide above the waist.
const light=relaxedArms(.008,0,.227), layered=relaxedArms(.023,0,.227);
const flared=relaxedArms(.038,.049,.254), hanbok=relaxedArms(.038,.049,.254,.26);
const padded=relaxedArms(.064,.061,.256,.215);
const coat=relaxedArms(.064,.061,.253), wideCoat=relaxedArms(.064,.061,.273);
const regular={target:stance.q,radius:.218,height:.135};
function armFit(look) {
  if (!look) return regular;
  const top=look.jacketShape;
  if (top==='puffer') return padded;
  if (top==='coat') return look.bottomShape==='skirt' ? wideCoat : coat;
  if (top==='hanbok') return hanbok;
  if (look.bottomShape==='skirt' || fullLength(top)) return flared;
  if (!look.female) return regular;
  return usesJacket(look) ? layered : light;
}
function relaxIdle(p,target) {
  p.p[0] *= .105;
  p.p[1] = .977;  // 3 mm below the bind height, enough for the knees to soften
  p.p[2] = .006 + p.p[2] * .10;
  for (let i = 0; i < NB; i++) {
    _q.fromArray(target, i * 4).slerp(_q2.fromArray(p.q, i * 4), idleMotion[i]).toArray(p.q, i * 4);
  }
}

// At the low point of the walking swing, steer the wrist around the
// garment. Work relative to the pelvis so turning does not change sides.
// Keep the forward swing and the arm length from the capture.
function clearHips(upper,hand,hips,side,radius,top) {
  fk(hand,_h,_q);
  _h.sub(hips.position).applyQuaternion(_q2.copy(hips.quaternion).invert());
  const margin=radius-side*_h.x;
  if (margin<=0 || _h.y>top || Math.abs(_h.z)>.27) return;
  const near=1-THREE.MathUtils.smoothstep(Math.abs(_h.z),.105,.27);
  const low=1-THREE.MathUtils.smoothstep(_h.y,-.015,top);
  // Rotate in the plane of the hips, expressed in the clavicle's frame.
  fk(upper.parent,_v,_q);
  _v.set(0,0,1).applyQuaternion(hips.quaternion).applyQuaternion(_q.invert());
  const roll=side*near*low*Math.min(.19,margin/(.54-Math.max(0,_h.y)));
  upper.quaternion.premultiply(_q.setFromAxisAngle(_v,roll));
}

// Poses the body (hips, spine, neck, head, arms, legs) for this frame. ctx: { spd, sc, dirA, intent, g, dt, look }
export function leadPose(ch, s, b, ctx) {
  const { dt, sc, g } = ctx, M = s.mo || (s.mo = newState(s, g)), v = ctx.spd / sc, intent = ctx.intent / sc;
  const fit=armFit(ctx.look);
  M.idleT += dt;
  if (v < 0.12) M.still += dt; else M.still = 0;
  // ---- travel direction against facing: the legs turn toward it, or run backwards ----
  const moving = v > 0.15, da = ctx.dirA || 0, backT = moving && Math.abs(da) > 1.9 ? 1 : 0;
  M.back += (backT - M.back) * (1 - Math.exp(-dt * 10));
  const back = M.back > 0.5, lyT = !moving ? 0 : back ? wrap(da - Math.PI) : clamp(da, -1.6, 1.6);
  M.legYaw += (lyT - M.legYaw) * (1 - Math.exp(-dt * 9));
  // ---- loops by speed, one phase ----
  const L = LOOPS, L0 = L[0];
  let i = 0; while (i < L.length - 1 && v > L[i + 1].speed) i++;
  let wIdle = 0, w = 0, stride;
  if (v <= L0.speed) { wIdle = 1 - v / L0.speed; wIdle = wIdle * wIdle * (3 - 2 * wIdle); stride = L0.stride; i = 0; w = 0; }
  else if (i >= L.length - 1) { i = L.length - 2; w = 1; stride = L[i + 1].stride; }   // (beyond the fastest clip the cadence rises, the stride does not)
  else { w = (v - L[i].speed) / (L[i + 1].speed - L[i].speed); stride = L[i].stride + (L[i + 1].stride - L[i].stride) * w; }
  const advance = dt * v / stride;
  s.phase += advance * (back ? -1 : 1);
  const ph = frac(s.phase);
  sample(L[i], ph * L[i].n, pA); sample(L[i + 1], ph * L[i + 1].n, pB); blend(pA, pB, w, pL);
  if (wIdle > 0) {
    sample(CLIPS.idle, M.idleT / CLIPS.idle.dur * CLIPS.idle.n, pI);
    relaxIdle(pI,fit?.target ?? stance.q);
    blend(pL, pI, wIdle, pL);
  }
  // ---- transitions ----
  let T = M.tr;
  const stillYaw = !moving && g && intent < 0.05;   // A moving start already turns with the body.
  // a turn on the spot is asked for when the way he should face jumps (a key pressed in a new direction while he stands);
  // a heading set from outside (a respawn, a car door) moves the body with it and asks for nothing
  const face = ch.faceYaw ?? ch.heading, jump = Math.abs(wrap(face - (M.prevFace ?? face))) > 0.3; M.prevFace = face;
  if ((!T || T.want === 0) && g && !ch.jump) {
    const dY = wrap(face - g.rotation.y - (T && T.kind === 'turn' ? M.yawOffLast || 0 : 0));
    if (stillYaw && jump && Math.abs(dY) > 0.6 && v < 0.5) {
      const big = Math.abs(dY) > 2.0, c = CLIPS[(dY > 0 ? 'turn_l' : 'turn_r') + (big ? '180' : '90')];
      if (c) T = M.tr = { c, kind: 'turn', x: 0, w: T ? T.w : 0, want: 1, y0: g.rotation.y + (T && T.kind === 'turn' ? M.yawOffLast || 0 : 0), dY };
    } else if (M.still > 0.2 && intent > 0.3 && v < 0.4) {
      const k = intent > 2.6 ? 'start_run' : 'start_walk', c = CLIPS[k];
      if (c) T = M.tr = { c, kind: 'start', x: startX[k] || 0, w: T ? T.w : 0, want: 1 };
    } else if (intent < 0.05 && v > 0.6 && !back && Math.abs(M.legYaw) < 0.5) {
      const c = CLIPS[v > 2.6 ? 'stop_run' : 'stop_walk'];
      if (c) { let x0 = entryFrame(c, v, ph, 0.7); const R = c.root, zE = R[(c.n - 1) * 3 + 1], rem = ch.stopRemain != null ? ch.stopRemain / sc : null; if (rem != null) { x0 = 0; while (x0 < c.n - 1 && zE - R[x0 * 3 + 1] > rem) x0++; } T = M.tr = { c, kind: 'stop', x: x0, w: T ? T.w : 0, want: 1 }; }
    }
  }
  M.yawOffLast = M.yawOff; M.yawOff = 0;
  if (T) {
    const c = T.c, fps = (c.n - 1) / c.dur;
    if (T.kind === 'turn') {
      const rate = v > 0.3 ? 1.8 : Math.abs(T.dY) > 2 ? 1.35 : 1.25;   // a quick turn: the game has already swung the view round
      T.x += dt * fps * rate;
      if (T.x >= c.n - 1 || v > 0.9) T.want = 0;
      const r = rootAt(c, T.x, _turnR), f = c.turn ? r[2] / c.turn : 1;
      if (g) M.yawOff = wrap(T.y0 + T.dY * clamp(f, 0, 1) - g.rotation.y) * (T.want ? 1 : T.w);   // (the body is held to the clip's turn from the first frame; the game has already swung the heading)
    } else {
      // played by distance: the clip is at the frame where its own root has travelled as far as he has since the start
      // (or, stopping, where it has as far still to go as he has), so its planted feet stay planted under him; never
      // backwards, at most 2.5 times its own pace. With no distance to go by, its speed is matched instead.
      const R = c.root, z0 = T.z0 ?? (T.z0 = R[Math.floor(T.x) * 3 + 1]), zEnd = R[(c.n - 1) * 3 + 1];
      T.dist = (T.dist || 0) + v * dt;
      const remain = ch.stopRemain != null ? ch.stopRemain / sc : null;
      let x2 = Math.floor(T.x);
      if (T.kind === 'start') {
        while (x2 < c.n - 1 && R[x2 * 3 + 1] - z0 < T.dist) x2++;
        // The capture is 30 Hz. Interpolate between root samples for a smooth first step.
        const dz = x2 > 0 ? R[x2 * 3 + 1] - R[x2 * 3 - 2] : 0;
        if (dz > 0) x2 -= clamp((R[x2 * 3 + 1] - z0 - T.dist) / dz, 0, 1);
      }
      else if (remain != null) while (x2 < c.n - 1 && zEnd - R[x2 * 3 + 1] > remain) x2++;
      else while (x2 < c.n - 1 && c.speedCurve[x2] > v) x2++;
      T.x = clamp(Math.max(T.x + dt * fps * (T.kind === 'stop' ? 0.5 : 0), x2), T.x, T.x + dt * fps * 2.5);
      if (T.x >= c.n - 1) T.want = 0;
      if (T.kind === 'start' && (intent < 0.05 || (v > curveAt(c.speedCurve, c.n - 1) * 0.92 && T.x > c.n * 0.6))) T.want = 0;
      if (T.kind === 'stop' && intent > 0.3) T.want = 0;
      // the loops follow the clip's stride (its phase), so the hand-over is in step
      const cp = T.want ? c.phase[Math.min(c.n - 1, Math.round(T.x))] : -1;
      // A stop clip can have a noisy or reversing phase near its last step.
      // Match it gradually, without snapping a foot through half a stride.
      if (cp >= 0) {
        const correction = wrap((cp - frac(s.phase)) * TAU) / TAU * Math.min(1, T.w * 1.5);
        s.phase += clamp(correction, -advance * 0.5, advance * 0.5);
      }
    }
    T.w += ((T.want ? 1 : 0) - T.w) * (1 - Math.exp(-dt * (T.want ? 9 : 7)));
    sample(c, T.x, pT);
    blend(pL, pT, T.w, pL);
    if (!T.want && T.w < 0.01) M.tr = null;
  }
  // ---- write the bones ----
  for (let k = 0; k < NB; k++) b[BONES[k]].quaternion.fromArray(pL.q, k * 4);
  b.hips.position.fromArray(pL.p);
  M.idle = wIdle * (T ? 1 - T.w : 1);
  // Keep the captured heel contacts. Carry the ribcage forward gradually
  // as the stride lengthens, keeping the chin in the gaze solver below.
  const pace=THREE.MathUtils.smoothstep(v,.25,1.45);
  const run=THREE.MathUtils.smoothstep(v,2.3,5.9);
  const lean=(.082-.030*run)*pace;
  const inhale=Math.sin(1.46*M.idleT)*M.idle;
  const shift=Math.sin(.83*M.idleT+.42)*M.idle;
  const step=Math.cos(TAU*s.phase)*pace;
  b.spine1.rotateX(.58*lean+.004*inhale);
  b.spine2.rotateX(.42*lean-.009*inhale);
  b.spine2.rotateY(.027*shift+.018*step);
  b.spine3.rotateZ(.012*shift);
  b.neck.rotateZ(-.008*shift);
  // Let one elbow lead the passing wrist. Reduce the backward flick of
  // the palm on a run. A small shoulder rise travels with the breath.
  for(const side of ['L','R']) {
    const sign=side==='L'?1:-1;
    const arm=b['upperarm'+side], wrist=b['hand'+side];
    b['clav'+side].rotateZ(sign*.012*inhale+.011*shift);
    arm.rotateX(.025*shift*sign+.054*pace+.044*run);
    b['forearm'+side].rotateX(-.049*pace-.064*run-.017*inhale);
    wrist.rotateY(sign*(.083*pace+.135*run));
    wrist.rotateX(-.084*run+.022*step*sign);
    clearHips(arm,wrist,b.hips,sign,fit.radius,fit.height);
  }
  gaze(M, b, dt, wIdle, v);
  const yb = M.yawOff + M.legYaw;
  if (Math.abs(yb) > 1e-4) {
    b.hips.quaternion.premultiply(_q.setFromAxisAngle(_y, yb)); b.hips.position.applyAxisAngle(_y, yb);
    if (Math.abs(M.legYaw) > 1e-4) { const l = M.legYaw; b.spine1.quaternion.premultiply(_q.setFromAxisAngle(_y, -0.45 * l)); b.spine2.quaternion.premultiply(_q.setFromAxisAngle(_y, -0.3 * l)); b.spine3.quaternion.premultiply(_q.setFromAxisAngle(_y, -0.25 * l)); }
  }
  M.cw[0] = pL.c[0]; M.cw[1] = pL.c[1];
  M.standing = !moving && (!T || T.kind !== 'start');
  return M;
}
const _turnR = [0, 0, 0];

// The gaze. Where a captured head points says little: CMU's head frame is set by a head band, and the actors look
// where they happened to look (the idle's man at the floor 40 degrees down, the walkers 17 to 21 down; measured by
// tools/mocap/posture.mjs). The lead looks ahead: the slow part of the clip's head pitch is taken out and replaced by
// a level gaze (a few degrees down walking, as people look at the ground ahead), half the quick part (nods, the head
// settling with each step) is kept; standing he looks about now and then. Shared between the neck (40%) and the head.
const _qc = new THREE.Quaternion(), _qn = new THREE.Quaternion(), _ax = new THREE.Vector3(), _fw = new THREE.Vector3();
const CHAIN = ['hips', 'spine1', 'spine2', 'spine3'];
function gaze(M, b, dt, wIdle, v) {
  // the chest first: the captured men stand and walk with the upper back rounded 9 to 10 degrees forward of their
  // hips; he carries his chest more upright (the slow part of the lean, measured on spine3, is brought to a few degrees,
  // the sway with each step is kept; nothing changes at a run, which leans of itself)
  const up = 1 - Math.min(1, Math.max(0, (v - 2) / 1.2));
  if (up > 0.01) {
    _qc.identity(); for (const n of CHAIN) _qc.multiply(b[n].quaternion);
    _fw.set(0, 1, 0).applyQuaternion(_qc); const lean = Math.atan2(_fw.z, _fw.y);
    M.chP = M.chP == null ? lean : M.chP + (lean - M.chP) * (1 - Math.exp(-dt / 1.1));
    const c = clamp(0.04 + 0.051 * (1 - wIdle) - M.chP, -0.25, 0.1) * up;
    _qc.identity(); _qc.multiply(b.hips.quaternion).multiply(b.spine1.quaternion);
    _ax.set(1, 0, 0).applyQuaternion(_q2.copy(_qc).invert()); b.spine2.quaternion.premultiply(_q.setFromAxisAngle(_ax, 0.5 * c));
    _qc.multiply(b.spine2.quaternion); _ax.set(1, 0, 0).applyQuaternion(_q2.copy(_qc).invert()); b.spine3.quaternion.premultiply(_q.setFromAxisAngle(_ax, 0.5 * c));
  }
  _qc.identity(); for (const n of CHAIN) _qc.multiply(b[n].quaternion);       // the neck's parent, in the body's frame
  _qn.copy(_qc).multiply(b.neck.quaternion).multiply(b.head.quaternion);
  _fw.set(0, 0, 1).applyQuaternion(_qn); const pitch = Math.atan2(-_fw.y, Math.hypot(_fw.x, _fw.z));   // (+ = chin down)
  M.gzP = M.gzP == null ? pitch : M.gzP + (pitch - M.gzP) * (1 - Math.exp(-dt / 1.1));
  // standing: now and then a look to one side or the other, held, then back (the head turns, the eyes lead it)
  M.gzT = (M.gzT ?? 3) - dt;
  if (M.gzT <= 0) { const r = Math.sin(M.idleT * 12.9898) * 43758.5453, u = r - Math.floor(r); M.gzY = Math.abs(M.gzY || 0) > 0.05 ? 0 : (u - 0.5) * 0.9; M.gzT = M.gzY ? 1.2 + 1.5 * u : 2.5 + 3 * u; }
  M.gzYs = (M.gzYs || 0) + ((M.gzY || 0) * wIdle - (M.gzYs || 0)) * (1 - Math.exp(-dt * 3.5));
  const want = 0.07 * wIdle + 0.12 * (1 - wIdle) * Math.min(1, v / 1.5) + 0.04 * (1 - wIdle) * (1 - Math.min(1, v / 1.5));
  const c = clamp(want - M.gzP - 0.5 * (pitch - M.gzP), -0.8, 0.8) + 0.015 * Math.sin(M.idleT * 0.37) * wIdle;   // (and a slight drift of its own)
  // about the body's left-right axis, in each bone's parent frame
  _ax.set(1, 0, 0).applyQuaternion(_q2.copy(_qc).invert()); b.neck.quaternion.premultiply(_q.setFromAxisAngle(_ax, 0.4 * c));
  _qc.multiply(b.neck.quaternion); _ax.set(1, 0, 0).applyQuaternion(_q2.copy(_qc).invert()); b.head.quaternion.premultiply(_q.setFromAxisAngle(_ax, 0.6 * c));
  if (Math.abs(M.gzYs) > 1e-4) { _ax.set(0, 1, 0).applyQuaternion(_q2.copy(_qc).invert()); b.head.quaternion.premultiply(_q.setFromAxisAngle(_ax, 0.7 * M.gzYs)); b.neck.quaternion.premultiply(_q.setFromAxisAngle(_ax.set(0, 1, 0).applyQuaternion(_q2.copy(_qc).multiply(_qs.copy(b.neck.quaternion).invert()).invert()), 0.3 * M.gzYs)); }
}

// Hands a foot that something else has been placing (getting out of a car: src/game/doors.js) back to the foot holding
// below, planted where it stands: its heel at the ankle's point less the heel's reach behind it (side 0 left, 1 right;
// x, z: the ankle in the world; h: the foot's heading in the world)
export function plantFoot(s, side, x, z, h, sc = 1) {
  const M = s.mo; if (!M) return;
  const F = M.feet[side]; F.lock = true; F.step = -1; F.k = 0; F.ox = F.oz = F.ox0 = F.oz0 = 0; F.rt = 1;
  F.wx = x - 0.07 * sc * Math.sin(h); F.wz = z - 0.07 * sc * Math.cos(h);
}
// Holds planted feet in the world (called after the hips have been finally placed).
export function leadFeet(ch, s, b, g, dt, legIK, carry) {
  const M = s.mo; if (!M) return;
  const sc = ch.spec && ch.spec.build ? ch.spec.build.height : 1, on = legIK > 0.02 && g && !ch.jump && dt > 2e-4 && !s.tread;
  // how much the feet are held at all: eased in and out (a fall, a car seat, a jump take the legs over gradually)
  M.ikW = (M.ikW ?? 0) + ((on ? Math.min(1, legIK * 1.5) : 0) - (M.ikW ?? 0)) * (1 - Math.exp(-dt * 14)); const W = M.ikW;
  const ry = g ? g.rotation.y : 0, cy = Math.cos(ry), sy = Math.sin(ry);
  for (let side = 0; side < 2; side++) {
    const F = M.feet[side], sgn = side ? -1 : 1, thigh = side ? b.thighR : b.thighL, shin = side ? b.shinR : b.shinL, foot = side ? b.footR : b.footL;
    // The planted sole and the start of a corrective step travel with an
    // escalator. Measure ankle velocity in that same moving frame.
    if (carry) {
      F.wx += carry[0]; F.wz += carry[1];
      if (F.step >= 0) { F.sx += carry[0]; F.sz += carry[1]; }
      if (F.ppx !== undefined) { F.ppx += carry[0]; F.ppz += carry[1]; }
    }
    if (!on && W < 0.02) { F.lock = false; F.step = -1; F.ox = F.oz = 0; F.dy = 0; continue; }
    if (!g) continue;
    H.fk(foot, _a, _qf); H.fk(side ? b.toeR : b.toeL, _t, _qt);   // the clip's ankle, foot and toes, in character space
    // the sole: heel, ball and toe tip; whichever is lowest is the point the foot stands on (it pivots heel, then ball, then tip)
    _s[0].set(0, -0.085, -0.07).applyQuaternion(_qf).add(_a); _s[1].set(0, -0.03, 0).applyQuaternion(_qt).add(_t); _s[2].set(0, -0.03, 0.075).applyQuaternion(_qt).add(_t);
    let k = 0; for (let j = 1; j < 3; j++) if (_s[j].y < _s[k].y) k = j;
    const P = _s[k], pwx = g.position.x + (P.x * cy + P.z * sy) * sc, pwz = g.position.z + (-P.x * sy + P.z * cy) * sc;
    // down when the clips say so and the sole is at the ground (a foot the blend still holds in the air waits), or
    // while a held foot is still on it
    const awx = g.position.x + (_a.x * cy + _a.z * sy) * sc, awz = g.position.z + (-_a.x * sy + _a.z * cy) * sc;
    const fv = F.ppx === undefined ? 0 : Math.hypot(awx - F.ppx, awz - F.ppz) / Math.max(dt, 1e-3); F.ppx = awx; F.ppz = awz;
    const descending = _a.y < (F.pay ?? _a.y); F.pay = _a.y;   // (only a foot coming down to land, never one just lifted off)
    // (a heel that touches and has all but stopped is down from that moment, even a frame or two before the clip says so)
    const down = on && ((M.cw[side] >= 0.5 && (F.lock || P.y < 0.03)) || (F.lock && P.y < 0.012) || (!F.lock && P.y < 0.012 && descending && fv < 1.2 && (F.rt ?? 1) > 0.25));
    let tx = _a.x, tz = _a.z, lift = 0;
    if (down) {
      if (!F.lock) {   // put down where it is shown now (the clip's place plus whatever offset it is still easing off)
        F.lock = true; F.wx = pwx + (F.ox * cy + F.oz * sy) * sc; F.wz = pwz + (-F.ox * sy + F.oz * cy) * sc; F.ox = F.oz = F.ox0 = F.oz0 = 0; F.k = k; F.step = -1;
      }
      else if (F.step >= 0) F.k = k;   // (mid-step the anchor is being carried anyway)
      else if (k !== F.k) {   // the weight rolls onto another point of the sole: the anchor moves by the distance between them
        const ox = P.x - _s[F.k].x, oz = P.z - _s[F.k].z; F.wx += (ox * cy + oz * sy) * sc; F.wz += (-ox * sy + oz * cy) * sc; F.k = k;
      }
      let dx = (F.wx - g.position.x) / sc, dz = (F.wz - g.position.z) / sc; tx = dx * cy - dz * sy - (P.x - _a.x); tz = dx * sy + dz * cy - (P.z - _a.z);
      if (F.step >= 0) {   // standing: a step, the ankle carried from where it stood to where the clip has it now
        F.step += dt / 0.26; const q = Math.min(1, F.step), e = q * q * (3 - 2 * q), awx0 = g.position.x + (_a.x * cy + _a.z * sy) * sc, awz0 = g.position.z + (-_a.x * sy + _a.z * cy) * sc;
        dx = (F.sx + (awx0 - F.sx) * e - g.position.x) / sc; dz = (F.sz + (awz0 - F.sz) * e - g.position.z) / sc; tx = dx * cy - dz * sy; tz = dx * sy + dz * cy;
        lift = 0.05 * Math.sin(Math.PI * q) / sc;
        if (q >= 1) { F.step = -1; F.wx = pwx; F.wz = pwz; F.k = k; }
      }
      const dev = Math.hypot(tx - _a.x, tz - _a.z);
      if (F.step < 0 && M.standing && dev > (M.idle > .95 ? .035 : .09) && !M.feet[1 - side].lift && (M.feet[1 - side].step < 0)) { F.step = 0; F.sx = g.position.x + (tx * cy + tz * sy) * sc; F.sz = g.position.z + (-tx * sy + tz * cy) * sc; }
      else if (F.step < 0 && dev > 0.32) { F.lock = false; F.ox0 = F.ox = tx - _a.x; F.oz0 = F.oz = tz - _a.z; F.rt = 0; }   // too far to hold: let go, it slides back onto the clip
    } else if (F.lock) { F.lock = false; F.step = -1; const dx = (F.wx - g.position.x) / sc, dz = (F.wz - g.position.z) / sc; const Pk = _s[F.k ?? k]; F.ox0 = F.ox = dx * cy - dz * sy - Pk.x; F.oz0 = F.oz = dx * sy + dz * cy - Pk.z; F.rt = 0; }   // (the anchor is of the point it last stood on)
    F.lift = lift > 0;
    // a foot let go eases back onto the clip over 0.22 s, starting gently (an abrupt start reads as a kick at the knee)
    if (!F.lock) { F.rt = (F.rt ?? 1) + dt; const q = Math.min(1, F.rt / 0.22), kk = 1 - q * q * (3 - 2 * q); F.ox = (F.ox0 || 0) * kk; F.oz = (F.oz0 || 0) * kk; tx = _a.x + F.ox; tz = _a.z + F.oz; }
    // the ground: a planted foot stands on it (eased on over a few frames), and no foot goes into it
    F.pin = F.lock && F.step < 0 ? 1 : 0;
    // and a foot still swinging fast over the ground is held a little clear of it until it slows to land
    const clear = F.lock || !descending || (F.rt ?? 1) < 0.15 ? 0 : Math.min(0.02, Math.max(0, fv - 0.8) * 0.01) / sc;
    // (eased: near full stretch a centimetre of ankle height is many degrees of knee)
    const dyT = (F.lock ? Math.max(-P.y * F.pin, -P.y) : Math.max(0, clear - P.y)) + lift; F.dy = F.lock ? dyT : (F.dy || 0) + (dyT - (F.dy || 0)) * (1 - Math.exp(-dt * 30));   // (planted: on the ground at once)
    // Clear a higher kerb with this foot only. A swinging foot that already
    // clears the edge keeps its original stride.
    const curb = (ch.soleRise?.[side] ?? 0) / sc;
    const ex = (tx - _a.x) * W, ez = (tz - _a.z) * W, ey = (curb ? Math.max(F.dy, curb - P.y) : F.dy) * W; F.e = [ex, ez, ey];
    if (Math.hypot(ex, ez, ey) < 1e-5) continue;   // the clip's own leg
    legSwing(thigh, shin, foot, _v.set(_a.x + ex, _a.y + ey, _a.z + ez), sgn, M.idle, H);
  }
}
// Two-bone IK that only swings the thigh and the shin (their twist stays the clip's, so the correction fades to nothing
// as the target comes back to the clip's ankle, with no jump when it is switched off); the knee stays on the side of the
// hip-ankle line the clip has it, the foot keeps its angle to the ground.
const _H = new THREE.Vector3(), _K0 = new THREE.Vector3(), _A0 = new THREE.Vector3(), _K = new THREE.Vector3(), _u = new THREE.Vector3(), _d1 = new THREE.Vector3(), _d2 = new THREE.Vector3();
const _qp = new THREE.Quaternion(), _qth = new THREE.Quaternion(), _qsh = new THREE.Quaternion(), _qft = new THREE.Quaternion(), _D1 = new THREE.Quaternion(), _D2 = new THREE.Quaternion(), _qtmp = new THREE.Quaternion();
function legSwing(thigh, shin, foot, T, sgn, idle, H) {
  H.fk(thigh, _H, _qth); H.fk(shin, _K0, _qsh); H.fk(foot, _A0, _qft); _qp.copy(_qth).multiply(_qtmp.copy(thigh.quaternion).invert());   // (the hips' orientation)
  const a = _K0.distanceTo(_H), c = _A0.distanceTo(_K0);
  _u.copy(T).sub(_H); let L = _u.length(); _u.multiplyScalar(1 / Math.max(L, 1e-6));
  // Ease the knee into full extension as the trailing foot releases.
  // At rest both legs are near full extension. The walking margin would
  // shorten them by about a centimetre, lifting both planted soles.
  const reach = a + c, soft = reach * (.035 - .033 * idle);
  L = Math.max(L, Math.abs(a - c) + 1e-3);
  if (L > reach - soft) L = reach - soft * Math.exp((reach - soft - L) / soft);
  // the knee's side: off the clip's own hip-ankle line (and a little forward, so a straight leg has one), then off the new line
  _d1.copy(_A0).sub(_H).normalize(); _pole.copy(_K0).sub(_H); _pole.addScaledVector(_d1, -_pole.dot(_d1));
  _d2.set(sgn * 0.14, 0, 1).applyQuaternion(_qp).normalize(); _pole.addScaledVector(_d2, 0.02);
  _pole.addScaledVector(_u, -_pole.dot(_u)); if (_pole.lengthSq() < 1e-10) _pole.copy(_d2).addScaledVector(_u, -_u.dot(_d2));
  _pole.normalize();
  const x = (a * a - c * c + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x));
  _K.copy(_H).addScaledVector(_u, x).addScaledVector(_pole, h);
  _D1.setFromUnitVectors(_d1.copy(_K0).sub(_H).normalize(), _d2.copy(_K).sub(_H).normalize());
  thigh.quaternion.copy(_qtmp.copy(_qp).invert().multiply(_D1).multiply(_qth));   // local = hips^-1 * D1 * thigh
  const qth2 = _qth.premultiply(_D1);   // the thigh's new orientation
  _d1.copy(_A0).sub(_K0).applyQuaternion(_D1).normalize(); _d2.copy(_H).addScaledVector(_u, L).sub(_K).normalize();
  _D2.setFromUnitVectors(_d1, _d2);
  shin.quaternion.copy(_qtmp.copy(qth2).invert().multiply(_D2).multiply(_D1).multiply(_qsh));
  _qsh.premultiply(_D1).premultiply(_D2);
  foot.quaternion.copy(_qtmp.copy(_qsh).invert().multiply(_qft));   // the foot keeps the clip's angle to the ground
}

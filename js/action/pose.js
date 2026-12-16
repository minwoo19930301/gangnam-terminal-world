// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/characters/anim.js, index.js, hand.js and fingers.js. Licence: LICENSES/GTA-Times-Square-MIT.txt

import * as THREE from 'three';
import { fk } from '../character/lead-pose.js';
import { POSES, fingerQuats } from '../character/fingers.js';
import { makeWeaponModel, HOLDS, LEFT_IN_GUN, buttOf } from './props.js';

function gunMatrixForHand() {
  // canonical (right) hand -> bone space: x' = -x*s. For s = -1 (right hand) it is the identity.
  // hand axes expressed in the gun frame: the hand is turned 17 degrees about the grip so the web of the thumb sits behind the backstrap
  const m = new THREE.Matrix4();
  m.makeBasis(new THREE.Vector3(0.955, 0, 0.296), new THREE.Vector3(0.296, 0, -0.955), new THREE.Vector3(0, 1, 0)).setPosition(0.0048, -0.054, -0.1281);
  return m.invert();
}

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _f = V(), _t = V(), _p = V(), _x = V(), _y = V(), _z = V();
const _qp = Q(), _qu = Q(), _ql = Q(), _q1 = Q(), _q2 = Q(), _q3 = Q(), _qs = Q(), _qa = Q();
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _eu = new THREE.Euler();
const XA = new THREE.Vector3(1, 0, 0);
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const TAU = Math.PI * 2;
// quaternion whose -Y axis lies along d and whose X axis is as close to x as possible
function frame(d, x, out) {
  _y.copy(d).negate(); _x.copy(x).addScaledVector(_y, -x.dot(_y));
  if (_x.lengthSq() < 1e-8) _x.set(1, 0, 0).addScaledVector(_y, -_y.x); _x.normalize();
  _z.crossVectors(_x, _y);
  return out.setFromRotationMatrix(_m.makeBasis(_x, _y, _z));
}
// two-bone IK in character space. Leaves the lower bone's character-space orientation in _ql.
function ik2(upper, lower, end, target, pole, hingeSign, soft = 0.965) {
  fk(upper.parent, _a, _qp);
  _a.add(_t.copy(upper.position).applyQuaternion(_qp));
  const a = lower.position.length(), b = end.position.length();
  _b.copy(target).sub(_a); let dist = Math.max(_b.length(), Math.abs(a - b) + 1e-3); const full = a + b, r0 = full * soft;
  if (dist > r0) dist = r0 + (full * 0.9995 - r0) * (1 - Math.exp(-(dist - r0) / (full - r0)));   // the last few percent of reach are approached, never hit: a limb coming straight does not snap
  _b.normalize();
  const angA = Math.acos(clamp((a * a + dist * dist - b * b) / (2 * a * dist), -1, 1));
  _c.crossVectors(_b, pole); if (_c.lengthSq() < 1e-8) _c.set(1, 0, 0); _c.normalize();
  _d.copy(_b).applyAxisAngle(_c, angA);                                   // upper direction
  _e.copy(_a).addScaledVector(_d, a);                                     // elbow / knee
  _f.copy(_a).addScaledVector(_b, dist).sub(_e).normalize();              // lower direction
  _c.multiplyScalar(hingeSign);
  frame(_d, _c, _qu).multiply(frame(_p.copy(lower.position).normalize(), XA, _q1).invert());
  frame(_f, _c, _ql).multiply(frame(_p.copy(end.position).normalize(), XA, _q1).invert());
  upper.quaternion.copy(_qp).invert().multiply(_qu);
  lower.quaternion.copy(_qu).invert().multiply(_ql);
}
const addE = (bone, x, y, z) => bone.quaternion.multiply(_q1.setFromEuler(_eu.set(x, y, z, 'XYZ')));
const blendE = (bone, x, y, z, w, order = 'XYZ') => bone.quaternion.slerp(_q1.setFromEuler(_eu.set(x, y, z, order)), w);

const HAND_IN_GUN = gunMatrixForHand().clone().invert(), MAG_DOWN = [0, -1, 0];
const _gunM = new THREE.Matrix4(), _hm = new THREE.Matrix4(), _hp = V(), _hq = Q(), _hs = V(), _gq = Q(), _gp = V();
const _lm = new THREE.Matrix4(), _cp = V(), _cq = Q(), _cq2 = Q(), _cx = V(), _cy = V(), _cz = V(), ONE = new THREE.Vector3(1, 1, 1);

// Extend the finger-pose registry used by the same skeleton; clips supply the legs and hips.
Object.assign(POSES, {
  grip: { f: [[50, 50, 16], [80, 96, 34], [82, 98, 36], [84, 100, 40]], td: [0.6, -0.76, 0.25], tc: [4, 12, 10], sp: 0.15 },
  support: { f: [[46, 66, 28], [50, 70, 28], [54, 72, 30], [58, 76, 32]], td: [0.5, -0.8, 0.33], tc: [4, 8, 8], sp: 0.15 },
});
const grip = fingerQuats('grip', -1), support = fingerQuats('support', 1);
const HAND_M = gunMatrixForHand();

// Models are built on first selection and reused. Coordinates from the hand already include
// avatar scale, local relief and floor elevation when passed back to the world effects.
export function createActionPose(b, fingers) {
  const cache = new Map();
  const swingDuration = .41;
  let bare = false;
  let model = null, def = null, focused = false;
  let aimW = 0, gripW = 0, age = Infinity, progress = 0;
  function set(id, focus, flashTime = 0, reloadT = 0) {
    bare = id === 'fist';
    if (bare) {
      if (model) { model.visible = false; aimW = gripW = 0; }
      model = def = null;
      focused = focus;
      age = reloadT;
      return;
    }
    if (!id || !Object.hasOwn(HOLDS, id)) {
      if (model) model.visible = false;
      model = def = null; focused = false;
      aimW = gripW = 0; age = Infinity;
      return;
    }
    if (id !== def?.id) {
      if (model) model.visible = false;
      def = HOLDS[id];
      model = cache.get(id);
      if (!model) {
        model = makeWeaponModel(id);
        model.matrix.copy(HAND_M);
        model.matrixAutoUpdate = false;
        b.handR.add(model);
        cache.set(id, model);
      }
      model.visible = true;
      age = Infinity;
    }
    focused = focus;
    progress = reloadT;
    if (flashTime > 0) age = Math.max(0, .1 - flashTime);
  }

  function pose(dt, pitch, speed, phase) {
    if (bare) {
      const u = Math.min(1,age/swingDuration);
      const swing = Math.sin(Math.PI*u)**2;
      const w = Math.max(swing,aimW += ((focused ? 1 : 0)-aimW)*(1-Math.exp(-dt*14)));
      addE(b.spine2,0,.22*swing,0);
      blendE(b.upperarmR,-.55-1.04*swing,0,-.13,w);
      blendE(b.forearmR,-1.62+1.5*swing,0,0,w);
      blendE(b.upperarmL,-.58+.27*swing,0,.15,w);
      blendE(b.forearmL,-1.72,0,0,w);
      for (let i=0; i<15; i++) {
        fingers.R[i].quaternion.slerp(grip[i],w);
        fingers.L[i].quaternion.slerp(support[i],w);
      }
      return;
    }
    // The source keeps the arms raised briefly after the animation event, even on a tap.
    const up = focused || age < .7 || (!def.two && progress > 0);
    aimW += ((up ? 1 : 0) - aimW) * (1 - Math.exp(-dt * 8.5));
    gripW += (1 - gripW) * (1 - Math.exp(-dt * 9));
    const weight = Math.max(aimW, def.two ? gripW : 0);
    if (weight > .001) poseArms(b, model, def, weight, aimW, pitch, speed, phase, progress, age);
    for (let i = 0; i < 15; i++) {
      fingers.R[i].quaternion.slerp(grip[i], gripW);
      fingers.L[i].quaternion.slerp(support[i], weight);
    }
    age += dt;
  }

  return {
    set, pose,
    get visible() { return bare || !!model; },
    // Relaxed empty hands can rest on the forward leg when kneeling.
    get posing() { return !!model || (bare && (focused || age < swingDuration || aimW > .05)); },
    get focused() { return focused; },
    origin(out) { return model ? model.localToWorld(out.fromArray(def.muzzle)) : null; }
  };
}

function poseArms(b, model, HG, armW, aimW, viewPitch, speed, ph, ru, age) {
  const move = sstep(.05, .7, speed), run = sstep(2.6, 4.6, speed);
  const two = HG.two ? 1 : 0, kick = HG.kick ?? 1;
  const pitch = clamp(viewPitch, -1.1, 1.1);
  // (with a long gun he stands bladed: the left shoulder forward, the head turned back over the stock)
  addE(b.spine2, -pitch * 0.25 * aimW, 0, 0); addE(b.spine3, -pitch * 0.25 * aimW + 0.06 * aimW, 0, 0);
  // (review rifle arm) A long gun is held bladed to a set angle, not by a fixed twist on top of the idle: the idle
  // swings the shoulders by +-6 degrees, which moved the left shoulder 4 cm to and from the fore-end, and at 20
  // degrees of blade the support arm could not reach it at all (elbow straight). The shoulder line is measured
  // after the pose below and the trunk turned until the left shoulder is the set angle ahead of the right.
  blendE(b.clavL, 0, -0.18, 0.12, aimW); blendE(b.clavR, 0, 0.18, -0.12, aimW);
  let tw = 0;
  if (two && aimW > 0.001) {
    const want = (HG.bladed ?? 0.66) * aimW;
    for (let it = 0; it < 2; it++) {
      fk(b.upperarmL, _a, _q1); fk(b.upperarmR, _b, _q1);
      const dy = clamp(Math.atan2(_a.z - _b.z, _a.x - _b.x) - want, -0.8, 0.8);
      addE(b.spine2, 0, dy * 0.45, 0); addE(b.spine3, 0, dy * 0.55, 0); tw += dy;
    }
  }
  // (and the head comes down and over to the stock, turned back by as much as the trunk turned)
  addE(b.neck, -pitch * 0.2 * aimW + 0.12 * aimW * two, -tw * 0.47, -0.08 * aimW * two); addE(b.head, -pitch * 0.2 * aimW - 0.05 * aimW + 0.1 * aimW * two, -tw * 0.47, -0.2 * aimW * two);
  const rk = age < 0.3 ? Math.exp(-age * 16) * Math.min(1, age * 60) : 0, rkA = rk * Math.min(kick, 1.7);
  const rkP = rkA * 0.16 * (two ? 0.55 : 1), cp = Math.cos(pitch + rkP), sp = Math.sin(pitch + rkP);
  _d.set(0, sp, cp); _e.set(0, cp, -sp);                                          // gun forward, gun up
  if (two) {
    // A long gun is built into the shoulder, not hung from the eye: the middle of its butt plate (found on the model)
    // sits in the pocket inside and in front of the right shoulder joint, and the gun points from there. Recoil
    // drives it straight back into the shoulder and lifts the muzzle about the butt.
    const bt = HG.butt || (HG.butt = buttOf(HG.id));
    fk(b.spine3, _a, _q3); fk(b.upperarmR, _gp, _qa);
    _gp.add(_t.set(0.05, 0.005, 0.085).applyQuaternion(_q3));
    _gp.addScaledVector(_d, -bt[2] - rkA * 0.022).addScaledVector(_e, -bt[1] + rkA * 0.006); _gp.x -= bt[0];
  } else {
    fk(b.head, _a, _q3);
    _a.add(_t.set(-0.012, 0.09, 0.07).applyQuaternion(_q3));                      // eye
    _gp.copy(_a).addScaledVector(_d, HG.aim[0] - rkA * 0.05).addScaledVector(_e, HG.aim[1] + rkA * 0.02); _gp.x = lerp(_gp.x, 0, 0.5);
  }
  _gq.setFromRotationMatrix(_gunM.makeBasis(XA, _e, _d));
  if (two && aimW < 0.999) {
    // carried: the grip at the right of the waist, the gun across the body to the left, muzzle low when he stands or walks (low ready), up across the chest at a run
    fk(b.spine3, _cp, _cq);
    _cz.set(lerp(0.5, 0.56, run), lerp(-0.36, 0.36, run), 0.84).normalize(); _cx.set(-0.25, 1, 0.1).cross(_cz).normalize(); _cy.crossVectors(_cz, _cx);
    _cq2.setFromRotationMatrix(_m2.makeBasis(_cx, _cy, _cz)).premultiply(_cq);
    _cp.add(_t.set(-0.18 + 0.012 * move * Math.sin(TAU * ph), -0.21 + 0.04 * run + 0.012 * move * Math.cos(2 * TAU * ph), 0.14).applyQuaternion(_cq));
    _gp.lerpVectors(_cp, _gp, aimW); _gq.copy(_cq2.slerp(_gq, aimW));
  }
  // reloading: the gun tips up and rolls its magazine toward the left hand, which leaves it for the magazine and comes back
  const rw = ru < 1 ? sstep(0, 0.16, ru) * (1 - sstep(0.84, 1, ru)) : 0;
  if (rw) { _gq.multiply(_q1.setFromEuler(_eu.set(-0.32 * rw, 0, 0.42 * rw))); _gp.y -= 0.045 * rw * aimW; }
  // the magazine leaves the gun along its well, is changed out of sight, and goes back (the shotgun: a shell goes in)
  const magO = model.userData.mag, md = model.userData.magDir || MAG_DOWN, mo = rw ? sstep(0.16, 0.36, ru) * (1 - sstep(0.6, 0.8, ru)) * (HG.pump ? 0.15 : 0.22) : 0;
  if (magO) { magO.position.set(md[0] * mo, md[1] * mo, md[2] * mo); magO.visible = !rw || (HG.pump ? ru > 0.42 : !(ru > 0.42 && ru < 0.54)); }
  _gunM.compose(_gp, _gq, ONE);
  const sl = HG.slide, sv = sl && age > sl[0] && age < sl[0] + sl[1] ? Math.sin((age - sl[0]) / sl[1] * Math.PI) : 0;
  for (let side = 0; side < 2; side++) {
    const up = side ? b.upperarmL : b.upperarmR, fo = side ? b.forearmL : b.forearmR, ha = side ? b.handL : b.handR;
    if (side) {
      _lm.copy(HG.left || LEFT_IN_GUN);
      if (HG.pump && sv) _lm.elements[14] -= sl[2] * sv;                             // the left hand works the pump
      if (rw && HG.mag) { const m1 = sstep(0.04, 0.16, ru) * (1 - sstep(0.82, 0.97, ru)), e = _lm.elements; e[12] = lerp(e[12], HG.mag[0], m1) + md[0] * mo; e[13] = lerp(e[13], HG.mag[1], m1) + md[1] * mo; e[14] = lerp(e[14], HG.mag[2], m1) + md[2] * mo; }
      _hm.multiplyMatrices(_gunM, _lm);
    } else _hm.multiplyMatrices(_gunM, HAND_IN_GUN);
    _hm.decompose(_hp, _hq, _hs);
    _q2.copy(up.quaternion); _q3.copy(fo.quaternion); _qs.copy(ha.quaternion);
    if (side) _f.set(0.75, -1, -0.15); else _f.set(-0.7, -1, -0.15).lerp(_t.set(-0.22, -0.25, -1), two * (1 - aimW));   // carried, the right elbow is back and out
    ik2(up, fo, ha, _hp, _f.normalize(), 1);
    ha.quaternion.copy(_ql).invert().multiply(_hq);
    // (slerpQuaternions(a, this, t) would overwrite its own second argument, which is why raising the gun used to pop)
    if (armW < 0.999) { _qa.copy(up.quaternion); up.quaternion.copy(_q2).slerp(_qa, armW); _qa.copy(fo.quaternion); fo.quaternion.copy(_q3).slerp(_qa, armW); _qa.copy(ha.quaternion); ha.quaternion.copy(_qs).slerp(_qa, armW); }
  }
  if (rk) { addE(b.spine3, -0.03 * rkA, 0, 0); addE(b.head, 0.02 * rkA, 0, 0); addE(b.clavR, 0, 0, -0.05 * rkA); }   // the kick runs up the arms into the shoulders
  if (model.userData.slide && sl) model.userData.slide.position.z = -sl[2] * sv;
}

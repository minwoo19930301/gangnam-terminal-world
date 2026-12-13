// Adapted from GTA-Times-Square by Patrick Sun (MIT), src/game/weapons.js at 46247fd.
// Game balance, inventory, trigger, spread and animation timings. LICENSES/GTA-Times-Square-MIT.txt
import { Vector3 } from 'three';

const slots = [
  { id: 'fist', name: '주먹', melee: true, interval: .46, mag: 0 },
  { id: 'pistol', name: '권총', auto: false, interval: 0.17, damage: 50, pellets: 1, spread: 0.012, spreadAim: 0, range: 160, falloff: null, mag: 12, reload: 1.3, climb: 0.014, kick: 0 },
  { id: 'shotgun', name: '산탄총', auto: false, interval: 0.9, damage: 15, pellets: 8, spread: 0.075, spreadAim: 0.06, range: 45, falloff: [7, 32, 0.2], mag: 6, reload: 2.0, climb: 0.02, kick: 0.06 },
  { id: 'rifle', name: '자동소총', auto: true, interval: 0.1, damage: 34, pellets: 1, spread: 0.024, spreadAim: 0.006, range: 220, falloff: [60, 200, 0.6], mag: 30, reload: 1.9, climb: 0.005, kick: 0.01 },
  { id: 'sniper', name: '저격소총', auto: false, interval: 1.3, damage: 220, pellets: 1, spread: 0.06, spreadAim: 0.06, range: 420, falloff: null, mag: 5, reload: 2.4, climb: 0.012, kick: 0.07, scope: 11 },
  { id: 'launcher', name: '로켓 런처', interval: 1, mag: 1, reload: 2.2, range: 135, kick: .055, climb: .02 },
];

export function createLoadout(audio) {
  const items = slots.map(s => ({ ...s, ammo: s.mag }));
  let index = 0, t = 0, reloadUntil = 0, drawUntil = 0, lastAttack = -9, kick = 0;
  function equip(i) {
    if (!items[i] || i === index) return;
    lastAttack = -9;
    index = i;
    reloadUntil = kick = 0;
    drawUntil = t + .22;
  }
  function reload() {
    const d = items[index];
    if (reloadUntil || d.ammo >= d.mag) return;
    reloadUntil = t + d.reload;
    audio.reload(d.id, d.reload);
  }
  function update(dt, trigger, pressed) {
    t += dt;
    const d = items[index];
    kick *= Math.exp(-dt * 9);
    if (reloadUntil && t >= reloadUntil) { d.ammo = d.mag; reloadUntil = 0; }
    const canAct = t >= drawUntil && !reloadUntil && t - lastAttack >= d.interval;
    const want = pressed || (trigger && (d.auto || t - lastAttack >= d.interval + .05));
    if (!want || !canAct) return false;
    if (d.melee) { lastAttack = t; return true; }
    if (!d.ammo) { reload(); return false; }
    lastAttack = t;
    d.ammo--;
    audio.shot(d.id);
    return true;
  }
  function finish(player) {
    const d = items[index];
    player.pitch = Math.min(1.15, Math.max(-1.1, player.pitch + d.climb));
    player.yaw += (Math.random()-.5) * (.008 + d.kick*.25);
    kick += d.kick;
    if (!d.ammo) reload();
  }
  return {
    items, equip, reload, update, finish,
    get index() { return index; }, get current() { return items[index]; },
    get age() { return t-lastAttack; }, get kick() { return kick; },
    get reloading() { return !!reloadUntil; },
    get progress() { return reloadUntil ? 1 - (reloadUntil-t)/items[index].reload : 0; },
  };
}

const t1 = new Vector3(), t2 = new Vector3();
export function jitter(d, s) { // turn d by up to s radians, evenly over the cone
    const th = s * Math.sqrt(Math.random()), ph = Math.random() * 6.2832, st = Math.sin(th);
    t1.set(-d.z, 0, d.x); if (t1.lengthSq() < 1e-8) t1.set(1, 0, 0); t1.normalize(); t2.crossVectors(d, t1);
    d.multiplyScalar(Math.cos(th)).addScaledVector(t1, Math.cos(ph) * st).addScaledVector(t2, Math.sin(ph) * st).normalize();
  }
export const falloff = (d, dist) => (!d.falloff ? 1 : dist <= d.falloff[0] ? 1 : dist >= d.falloff[1] ? d.falloff[2] : 1 - (1 - d.falloff[2]) * (dist - d.falloff[0]) / (d.falloff[1] - d.falloff[0]));

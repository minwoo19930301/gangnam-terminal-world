// Siren adapted from Patrick Sun's GTA-Times-Square, src/audio/loops.js (MIT).
// Licence: LICENSES/GTA-Times-Square-MIT.txt
import { createPatrol } from './patrol.js';

function startSiren(mixer) {
  const ctx = mixer.ctx;
  const level = ctx.createGain(), pan = ctx.createStereoPanner();
  const sweep = ctx.createOscillator(), depth = ctx.createGain();
  sweep.frequency.value = .24;
  depth.gain.value = 375;
  sweep.connect(depth);
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1950;
  filter.Q.value = .7;
  const nodes = [sweep];
  for (const type of ['square', 'sawtooth']) {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = 975;
    depth.connect(osc.frequency);
    osc.connect(filter);
    nodes.push(osc);
  }
  level.gain.value = 0;
  filter.connect(level).connect(pan).connect(mixer.sfx);
  for (const node of nodes) node.start();
  return {
    update(distance, side) {
      level.gain.setTargetAtTime(.095 / (1 + distance / 24), ctx.currentTime, .1);
      pan.pan.setTargetAtTime(side * .8, ctx.currentTime, .07);
    },
    stop() {
      level.gain.setTargetAtTime(0, ctx.currentTime, .045);
      for (const node of nodes) node.stop(ctx.currentTime + .24);
    },
  };
}

// Give a direction even when the arrival is just behind the camera.
export function createResponse(options) {
  const { player, camera, sound } = options;
  const status = document.getElementById('response');
  const arrow = status.querySelector('svg'), label = status.querySelector('span');
  const count = document.createElement('small');
  label.after(count);
  const stamina = document.getElementById('stamina');
  const health = document.getElementById('health');
  const down = document.getElementById('down-screen');
  const caption = down.querySelector('p'), duration = 3;
  const noCars = [];
  let patrol, siren, checkpoint, elapsed = 0;
  function countdown() {
    const remaining = Math.max(0,duration-elapsed);
    const text = Math.ceil(remaining)+'초 후 추격이 시작된 곳에서 다시 일어납니다.';
    if (caption.textContent !== text) caption.textContent = text;
    down.style.setProperty('--remaining',remaining/duration);
  }
  function onContact() {
    if (down.hidden === false) return;
    health.value = Math.max(0, health.value - 25);
    if (!health.value) {
      elapsed = 0;
      countdown();
      down.hidden = false;
      document.body.classList.add('player-down');
      stopSiren();
      options.onDown();
    }
  }
  function recover() {
    stamina.hidden = down.hidden = true;
    document.body.classList.remove('player-down');
    health.value = 100;
    elapsed = 0;
  }
  function stopSiren() { siren?.stop(); siren = null; }
  function reset() {
    patrol?.reset();
    recover();
    status.hidden = true;
    stopSiren();
  }
  return {
    notify() {
      if (!down.hidden) return;
      patrol ??= createPatrol({...options,onContact});
      if (patrol.state === 'idle') {
        checkpoint = {x:player.x, y:player.y, z:player.z, yaw:player.yaw};
        health.value = 100;
      }
      patrol.notify();
    },
    reset, stopSiren,
    react(amount,actor) { patrol?.react(amount,actor); },
    get down() { return !down.hidden; },
    get health() { return health.value; },
    // Use the simulation clock, so pausing freezes the recovery as well.
    recovery(dt) {
      if (down.hidden) return;
      elapsed += dt;
      countdown();
      if (elapsed >= duration) {
        const {x,y,z,yaw} = checkpoint;
        reset();
        player.teleport(x,y,z,yaw);
        player.pitch = 0;
      }
      return Math.min(1,elapsed/.68);
    },
    get cars() { return patrol?.cars ?? noCars; },
    get car() { return patrol?.car; },
    get availableCar() { return patrol?.availableCar ?? null; },
    takeCar(v) { return patrol?.takeCar(v) ?? false; },
    get officer() { return patrol?.officer ?? null; },
    get officers() { return patrol?.officers ?? []; },
    get state() { return patrol?.state ?? 'idle'; },
    get position() { return patrol?.position; },
    get audible() { return !!siren; },
    update(dt) {
      if (!patrol || !down.hidden) return;
      patrol.update(dt);
      const pos = patrol.position;
      if (patrol.state === 'idle') {
        if (!stamina.hidden) recover();
        if (!status.hidden) status.hidden = true;
        stopSiren();
        return;
      }
      if (!pos) { status.hidden = true; stopSiren(); return; }
      const dx = pos.x - player.x, dz = pos.z - player.z;
      const m = camera.matrixWorld.elements;
      const angle = Math.atan2(dx*m[0]+dz*m[2], -dx*m[8]-dz*m[10]);
      const approaching = patrol.state === 'approaching';
      // Backup can arrive while the HUD still tracks a pursuing officer.
      const incoming = patrol.incoming;
      if (incoming && sound?.ctx && sound.sfx && !sound.muted && !document.hidden) {
        const x = incoming.x-player.x, z = incoming.z-player.z;
        const range = Math.hypot(x,z);
        siren ??= startSiren(sound);
        siren.update(range, (x*m[0]+z*m[2])/(range||1));
      } else stopSiren();
      if (status.hidden) status.hidden = false;
      stamina.hidden = false;
      const text = approaching ? '경찰 출동 중' : patrol.tired ? '추격 약화 중' :
        patrol.state === 'down' ? '지원 출동 중' : '경찰 추격 중';
      const size = patrol.count+'명';
      if (count.textContent !== size) count.textContent = size;
      count.hidden = patrol.count<2;
      if (label.textContent !== text) label.textContent = text;
      arrow.style.transform = 'rotate('+Math.round(angle*180/Math.PI)+'deg)';
    },
  };
}

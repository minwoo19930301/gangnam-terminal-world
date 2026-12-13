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
  let patrol, siren;
  function stopSiren() { siren?.stop(); siren = null; }
  function reset() {
    patrol?.reset();
    status.hidden = true;
    stopSiren();
  }
  return {
    notify() {
      patrol ??= createPatrol(options);
      patrol.notify();
    },
    reset, stopSiren,
    get car() { return patrol?.car; },
    get availableCar() { return patrol?.availableCar ?? null; },
    takeCar(v) { return patrol?.takeCar(v) ?? false; },
    get officer() { return patrol?.officer ?? null; },
    get state() { return patrol?.state ?? 'idle'; },
    get position() { return patrol?.position; },
    get audible() { return !!siren; },
    update(dt) {
      if (!patrol) return;
      patrol.update(dt);
      const pos = patrol.position;
      if (!pos || patrol.state === 'idle') {
        if (!status.hidden) status.hidden = true;
        stopSiren();
        return;
      }
      const dx = pos.x - player.x, dz = pos.z - player.z, range = Math.hypot(dx,dz);
      const m = camera.matrixWorld.elements;
      const angle = Math.atan2(dx*m[0]+dz*m[2], -dx*m[8]-dz*m[10]);
      const approaching = patrol.state === 'approaching';
      if (approaching && patrol.car && sound?.ctx && sound.sfx && !sound.muted && !document.hidden) {
        siren ??= startSiren(sound);
        siren.update(range, Math.sin(angle));
      } else stopSiren();
      if (status.hidden) status.hidden = false;
      const text = approaching ? '경찰 출동 중' : '경찰 추격 중';
      if (label.textContent !== text) label.textContent = text;
      arrow.style.transform = 'rotate('+Math.round(angle*180/Math.PI)+'deg)';
    },
  };
}

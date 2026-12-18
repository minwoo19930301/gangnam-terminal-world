// Siren and recovery timing adapted from Patrick Sun's GTA-Times-Square (MIT),
// src/audio/loops.js and src/game/downed.js.
// Licence: LICENSES/GTA-Times-Square-MIT.txt
import { createPatrol } from './patrol.js';

const WORD = 2, HOLD = 6, FADE = 2.5, BLACK = .35, BACK = .9;
function ease(t) {
  t = Math.max(0, Math.min(1, t));
  return t*t*(3-2*t);
}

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

// Original two-beat cue. A short impact, then a falling bass note and two
// detuned overtones when the lettering lands. No files or independent context.
function downCue(sound, title) {
  if (!sound?.sfx || sound.muted || sound.ctx.state !== 'running' || document.hidden) return;
  const ctx = sound.ctx, now = ctx.currentTime;
  const out = ctx.createGain();
  out.connect(sound.sfx);
  function tone(hz, end, duration, peak, attack = .005) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.setValueAtTime(hz, now);
    osc.frequency.exponentialRampToValueAtTime(end, now + duration*.42);
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(peak, now+attack);
    gain.gain.exponentialRampToValueAtTime(.0001, now+duration);
    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now+duration);
  }
  if (title) {
    tone(112,40,2.6,.44);
    tone(218,82,1.25,.16);
    tone(327,294,2.9,.055,.09);
    tone(330,297,2.8,.045,.13);
  } else {
    tone(165,56,.84,.42);
    tone(990,700,.23,.06);
  }
  return () => out.gain.setTargetAtTime(0, ctx.currentTime, .01);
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
  const fade = document.getElementById('down-fade');
  const noCars = [];
  let patrol, siren, checkpoint, shot, stopCue, elapsed = 0, returning = 0;
  function present(t) {
    const drain = .26*ease(t/.15) + .74*ease((t-.35)/1.15);
    sound?.setAmbience(1-.85*drain);
    down.style.setProperty('--drain', drain);
    down.style.setProperty('--warm', 1-ease((t-.08)/1.9));
    down.style.setProperty('--title', ease((t-WORD)/.26));
    down.style.setProperty('--rule', ease((t-WORD+.48)/.6));
    down.style.setProperty('--meta', ease((t-WORD-.34)/.5));
    fade.style.opacity = ease((t-HOLD)/FADE);
  }
  function onContact() {
    if (down.hidden === false) return;
    health.value = Math.max(0, health.value - 25);
    if (!health.value) {
      elapsed = 0;
      present(0);
      down.hidden = false;
      document.body.classList.add('player-down');
      stopSiren();
      shot = options.onDown();
      down.querySelector('small').textContent = options.location();
      stopCue = downCue(sound,false);
    }
  }
  function recover() {
    if (!down.hidden) {
      stopCue?.();
      sound?.setAmbience(1);
      shot = stopCue = null;
    }
    stamina.hidden = down.hidden = true;
    document.body.classList.remove('player-down');
    health.value = 100;
    elapsed = 0;
  }
  function stopSiren() { siren?.stop(); siren = null; }
  function reset() {
    patrol?.reset();
    recover();
    returning = 0;
    fade.style.opacity = 0;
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
    silence() { stopSiren(); stopCue?.(); },
    react(amount,actor) { patrol?.react(amount,actor); },
    get down() { return !down.hidden; },
    get health() { return health.value; },
    // Presentation time is unscaled. Pausing stops both halves of the fade.
    recovery(dt) {
      if (returning > 0) {
        returning = Math.max(0, returning-dt);
        fade.style.opacity = ease(returning/BACK);
      }
      if (down.hidden) return;
      const before = elapsed;
      elapsed += dt;
      const slowDt = dt * (.2 - .125*ease((elapsed-WORD+.1)/.1));
      shot?.(elapsed,slowDt);
      if (before < WORD && elapsed >= WORD) stopCue = downCue(sound,true);
      // Finish the current swing. No new attacks or dispatches during recovery.
      for (const officer of patrol.officers) if (officer.alive && officer.swing) {
        officer.swing += slowDt/.82;
        if (officer.swing >= 1) officer.swing = 0;
        officer.model.draw(officer,options.relief(officer.x,officer.z));
      }
      present(elapsed);
      if (elapsed >= HOLD+FADE) {
        const {x,y,z,yaw} = checkpoint;
        const overshoot = elapsed - (HOLD+FADE);
        reset();
        player.teleport(x,y,z,yaw);
        player.pitch = 0;
        returning = BLACK+BACK-overshoot;
        fade.style.opacity = 1;
      }
      return slowDt;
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

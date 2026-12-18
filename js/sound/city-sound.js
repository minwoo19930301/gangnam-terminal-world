// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Sources: src/audio/loops.js (buildRain, buildAmbience: node graphs steered live, with a scheduler pumped a
// third of a second ahead), src/audio/index.js (unlock on the first gesture, the rain bed muffled inside a
// car, a skid on handbrake or hard braking, a crash on a vehicle hit, by speed), src/audio/engine.js (the
// master bus). Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// One AudioContext and one master for every sound of the page (the car's engine in js/drive/engine-sound.js
// plugs into `sfx`), so K (mute) and [ ] (volume) reach all of them. Vehicle recordings are optional;
// the weather and synthesis fallback stay self-contained.
// The context is created inside the first key or pointer press (browsers allow audio only after a gesture).
// Carried over: the rain bed, the city bed (traffic wash, far tyres, wind, gutter water, cars passing),
// the tyre squeal and the crash; a horn of this repo's own (sounds.js horn). Left out: the reverb, positional sources, sirens, music, and
// everything to do with weapons or police.
import { clamp } from './dsp.js';
import { crash, tireSkid, tick, dripOne, trickle, passBy, noiseLoop, horn as hornBuf } from './sounds.js';
import { loadVehicleRecording, vehicleRecording } from './vehicle-recordings.js';

const PREFS = 'gtw.sound';
// how much of each bed reaches the ear where the listener stands (js/weather/state.js shelterAt)
const AMB = { open: 1, cover: 0.9, indoor: 0.2, under: 0.07 }, AMB_LP = { open: 14000, cover: 9000, indoor: 650, under: 320 };
const RAIN = { open: 1, cover: 0.8, indoor: 0.3, under: 0 }, RAIN_OPEN = { open: 1, cover: 0.75, indoor: 0.1, under: 0 };

export function createCitySound({ storage = globalThis.localStorage } = {}) {
  let prefs = { volume: 0.7, muted: false };
  try { Object.assign(prefs, JSON.parse(storage?.getItem(PREFS) || '{}')); } catch { /* defaults */ }
  // (a stored volume that is not a number falls back to the default rather than to silence)
  { const v = typeof prefs.volume === 'number' ? prefs.volume : typeof prefs.volume === 'string' && prefs.volume.trim() ? Number(prefs.volume) : NaN;
    prefs.volume = Number.isFinite(v) ? clamp(v, 0, 1) : 0.7; }
  prefs.muted = prefs.muted === true;
  let ctx = null, master = null, sfx = null, analyser = null, amb = null, rain = null, ambience, ambOut, ambLP, rainOut;
  const cache = new Map(), jobs = [], skids = [];
  let nextSkid = 0;
  const rms = new Float32Array(1024);
  const save = () => { try { storage?.setItem(PREFS, JSON.stringify(prefs)); } catch { /* private mode */ } };
  const now = () => ctx.currentTime;
  // automation only on a real change (a value easing every frame would otherwise queue an event per frame)
  const target = (p, v, tau = 0.25) => { if (p._t === undefined || Math.abs(p._t - v) > Math.max(0.002, Math.abs(v) * 0.01)) { p.setTargetAtTime(v, now(), tau); p._t = v; } };
  function buffer(key, make) {
    let b = cache.get(key);
    if (!b) { const data = make(ctx.sampleRate); b = ctx.createBuffer(1, data.length, ctx.sampleRate); b.copyToChannel(data, 0); cache.set(key, b); }
    return b;
  }
  let collecting = null;   // while a bed is built: its running sources, so it can be stopped
  const mk = {
    gain(v) { const g = ctx.createGain(); g.gain.value = v; return g; },
    biq(type, f, q = 0.707, dB = 0) { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = dB; return b; },
    src(buf, { rate = 1, offset = 0 } = {}) { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; s.start(now(), offset); collecting?.push(s); return s; },
    osc(type, f) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; o.start(); collecting?.push(o); return o; },
    lfo(f, depth, param) { const o = mk.osc('sine', f), g = mk.gain(depth); o.connect(g); g.connect(param); return o; },
    pan(v) { const p = ctx.createStereoPanner(); p.pan.value = v; return p; },
    chain(...n) { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); return n[n.length - 1]; },
  };
  const noiseBuf = (kind, sec, seed) => buffer(`noise_${kind}_${sec}_${seed}`, sr => noiseLoop(sr, kind, sec, seed));
  // a scheduled one-off (a drip, a car passing) inside a bed
  function fire(buf, dest, t, g, pan = 0, rate = 1, cutoff = 0) {
    const s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate;
    const gn = mk.gain(g);
    if (cutoff > 0) mk.chain(s, mk.biq('lowpass', cutoff), gn);
    else s.connect(gn);
    if (pan) { const p = mk.pan(pan); gn.connect(p); p.connect(dest); } else gn.connect(dest);
    s.start(t);
    return { s, gn };
  }
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const range = (a, b) => a + (b - a) * rnd();

  // ---- the city bed: distant traffic wash, far tyres, a breath of wind, gutter water when it is wet ----
  function buildAmbience() {
    const out = mk.gain(1);
    const drift = (s, f, d) => { mk.lfo(f, d, s.playbackRate); return s; };   // no layer ever repeats exactly
    const washG = mk.gain(0.5);
    mk.chain(drift(mk.src(noiseBuf('brown', 9.7, 31)), 0.0131, 0.05), mk.biq('highpass', 55), mk.biq('lowpass', 430, 0.5), washG, out);
    mk.lfo(0.043, 0.17, washG.gain); mk.lfo(0.11, 0.09, washG.gain);
    const hissG = mk.gain(0.12), hissP = mk.pan(0);
    mk.chain(drift(mk.src(noiseBuf('pink', 7.3, 32)), 0.0173, 0.06), mk.biq('bandpass', 1150, 0.5), hissG, hissP, out);
    mk.lfo(0.027, 0.06, hissG.gain); mk.lfo(0.019, 0.6, hissP.pan);
    for (const [f, g] of [[60, 0.012], [120, 0.008], [97.3, 0.008], [98.05, 0.008]]) mk.chain(mk.osc('sine', f), mk.gain(g), out);
    const windBP = mk.biq('bandpass', 430, 1.3), windG = mk.gain(0.08);
    mk.chain(drift(mk.src(noiseBuf('pink', 7.3, 32), { offset: 3.1, rate: 0.9 }), 0.0091, 0.05), windBP, windG, out);
    mk.lfo(0.06, 170, windBP.frequency); mk.lfo(0.083, 0.05, windG.gain); mk.lfo(0.19, 0.02, windG.gain);
    const gutter = mk.gain(0); gutter.connect(out);
    mk.chain(drift(mk.src(buffer('trickle_301', sr => trickle(sr, 301))), 0.021, 0.07), mk.gain(0.09), mk.pan(-0.6), gutter);
    mk.chain(drift(mk.src(buffer('trickle_302', sr => trickle(sr, 302)), { rate: 0.84 }), 0.0157, 0.06), mk.gain(0.05), mk.pan(0.7), gutter);
    const T = { drip: now() + 0.2, pass: now() + 0.6 };
    return {
      out, gutter,
      schedule(h, wet) {
        for (const k in T) if (T[k] < now() - 0.5) T[k] = now() + 0.05;
        while (T.drip < h) {
          if (wet > 0.2) { const v = Math.floor(rnd() * 4), b = rnd() < 0.3 ? buffer('tick_' + v, sr => tick(sr, v)) : buffer('drip_' + v, sr => dripOne(sr, v)); fire(b, gutter, T.drip, range(0.04, 0.16), range(-0.9, 0.9), range(0.8, 1.3)); }
          T.drip += range(0.12, 1.1);
        }
        while (T.pass < h) {
          const v = Math.floor(rnd() * 3), sample = vehicleRecording(ctx, 'pass');
          fire(sample ?? buffer('pass_' + v, sr => passBy(sr, v)), out, T.pass, range(0.08, 0.17), range(-0.7, 0.7), range(0.90, 1.10));
          T.pass += range(5, 12);
        }
      },
    };
  }

  // ---- rain: a broadband hiss of drops on the road, a low wash, ticks on near things, and on a car's roof
  // a dull drumming. open (0..1): how much reaches the ear unmuffled; roof (0..1): sitting in a car ----
  function buildRain() {
    collecting = [];
    const out = mk.gain(1), lp = mk.biq('lowpass', 9000, 0.5), roof = mk.gain(0);
    const hiss = mk.gain(0.55), wash = mk.gain(0.35);
    mk.chain(mk.src(noiseBuf('pink', 6.1, 41)), mk.biq('highpass', 700, 0.6), mk.biq('peaking', 3800, 0.8, 4), hiss, lp);
    mk.chain(mk.src(noiseBuf('brown', 8.3, 42), { offset: 1.3 }), mk.biq('lowpass', 900, 0.6), wash, lp);
    mk.lfo(0.07, 0.08, hiss.gain); mk.lfo(0.031, 0.06, wash.gain);
    mk.chain(mk.src(noiseBuf('pink', 5.7, 43), { offset: 0.7 }), mk.biq('bandpass', 260, 1.4), mk.biq('lowpass', 600, 0.7), roof, out);
    lp.connect(out);
    const sources = collecting; collecting = null;
    let next = now() + 0.05, open = 1;
    return {
      out,
      // after the rain: the sources and their LFOs stopped, the bed let go (built again the next time it rains)
      stop() { for (const n of sources) { try { n.stop(); } catch { /* already stopped */ } } out.disconnect(); },
      set(o, r) { open = clamp(o, 0, 1); target(lp.frequency, 380 + 8600 * open * open, 0.15); target(roof.gain, 0.9 * r, 0.15); },
      schedule(h, amount) {
        if (next < now() - 0.3) next = now() + 0.02;
        while (next < h) {
          if (amount > 0.05) { const v = Math.floor(rnd() * 4); fire(buffer('tick_' + v, sr => tick(sr, v)), lp, next, (0.05 + 0.08 * rnd()) * open, (rnd() - 0.5) * 1.6, 0.8 + 0.6 * rnd()); }
          next += (0.02 + 0.06 * rnd()) / Math.max(0.2, amount);
        }
      },
    };
  }

  function unlock() {
    if (!ctx) {
      const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return null;
      try { ctx = new AC(); } catch (e) { console.warn('[sound] no audio', e); return null; }
      master = mk.gain(prefs.muted ? 0 : prefs.volume);
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -10; comp.ratio.value = 4;
      master.connect(comp); comp.connect(ctx.destination);
      analyser = ctx.createAnalyser(); analyser.fftSize = 1024; comp.connect(analyser);
      sfx = mk.gain(1); sfx.connect(master);
      ambience = mk.gain(1); ambience.connect(master);
      ambLP = mk.biq('lowpass', 14000, 0.5); ambOut = mk.gain(0); ambOut.connect(ambLP); ambLP.connect(ambience);
      rainOut = mk.gain(0); rainOut.connect(ambience);
      amb = buildAmbience(); amb.out.connect(ambOut);
      for (const name of ['impact', 'skid', 'pass']) loadVehicleRecording(ctx, name);
      // the rest is rendered a piece at a time after the first frame, so the first press does not hitch
      jobs.push(() => buffer('skid_0', sr => tireSkid(sr, 0)), () => buffer('crash_l0', sr => crash(sr, false, 0)), () => buffer('crash_h0', sr => crash(sr, true, 0)),
        () => buffer('skid_1', sr => tireSkid(sr, 1)), () => buffer('crash_l1', sr => crash(sr, false, 1)), () => buffer('crash_h1', sr => crash(sr, true, 1)));
      const pump = () => { const j = jobs.shift(); if (j) { j(); setTimeout(pump, 40); } };
      setTimeout(pump, 200);
    }
    if (ctx.state !== 'running') ctx.resume?.();
    return ctx;
  }

  // a sound once, on the effects bus
  function play(key, make, gain, rate = 1) {
    if (!ctx) return null;
    const r = fire(buffer(key, make), sfx, now(), gain, 0, rate);
    return r;
  }
  // a car body against a wall, louder and heavier with the speed into it (m/s along the wall's normal)
  function hit(speed) {
    if (!ctx || prefs.muted || !(speed > 1.2)) return;
    const sample = vehicleRecording(ctx, 'impact');
    if (sample) {
      // A crawl-speed tap gets only a distant thud, not the full glass-and-metal tail.
      const weight = clamp((speed - 1.2) / 13, 0, 1);
      fire(sample, sfx, now(), 0.13 + 0.82 * weight, 0, 0.99 + 0.16 * (1 - weight) + 0.08 * rnd(), 490 + 7550 * weight);
      return;
    }
    const v = rnd() < 0.5 ? 0 : 1, heavy = speed > 9;
    play((heavy ? 'crash_h' : 'crash_l') + v, sr => crash(sr, heavy, v), Math.min(1, heavy ? 0.6 + speed / 40 : 0.2 + speed / 12), 0.94 + 0.12 * rnd());
  }
  // a city car's horn d metres from the listener (the traffic that waits behind the player, or was hit);
  // at most one every 0.35 s, so a queue does not stack them
  let nextHorn = 0, horns = 0;
  function horn(d = 10) {
    if (!ctx || now() < nextHorn) return;
    nextHorn = now() + 0.35; horns++;
    const v = rnd() < 0.5 ? 0 : 1;
    play('horn_' + v, sr => hornBuf(sr, v), Math.min(0.75, 7 / (6 + Math.max(0, d))), 0.97 + 0.06 * rnd());
  }
  // the driven car, once a frame: a squeal while the tyres slide (handbrake, a slide, a hard stop); quieter on a wet road
  function car(v, ground = {}) {
    if (!ctx) return;
    const p = v?.ph, sp = Math.abs(v?.speed || 0), c = v?.controls || {};
    const sliding = !!p && sp > 5 && (c.handbrake || p.slipR > 0.16 || p.slipF > 0.24 || ((c.brake || 0) > 0.85 && sp > 12));
    const t = now();
    if (sliding && !prefs.muted && t >= nextSkid) {
      const k = Math.floor(rnd() * 2), g = Math.min(1, 0.4 + sp / 40) * (1 - 0.5 * (ground.wet || 0)) * (1 - 0.7 * (ground.cover || 0));
      const recording = vehicleRecording(ctx, 'skid'), rate = 0.9 + 0.2 * rnd();
      const s = recording ? fire(recording, sfx, t, g * 0.56, 0, rate) : play('skid_' + k, sr => tireSkid(sr, k), g * 0.8, rate);
      if (s) { skids.push(s); s.s.onended = () => { const i = skids.indexOf(s); if (i >= 0) skids.splice(i, 1); }; }
      nextSkid = t + 0.6;
    }
    if ((!sliding || prefs.muted) && skids.length) { for (const s of skids.splice(0)) s.gn.gain.setTargetAtTime(0, t, 0.06); nextSkid = 0; }
  }
  // the beds, once a frame. shelter: 'open' | 'cover' | 'indoor' | 'under'; inCar: sitting in the driven car
  function update(dt, { rain: r = 0, snow = 0, wet = 0, shelter = 'open', inCar = false } = {}) {
    if (!ctx || ctx.state !== 'running') return;
    const ambK = AMB[shelter] ?? 1;
    target(ambOut.gain, 0.55 * ambK * (inCar ? 0.55 : 1) * (1 - 0.35 * snow), 0.3);   // snow hushes a city
    target(ambLP.frequency, Math.min(AMB_LP[shelter] ?? 14000, inCar ? 1100 : 14000) * (1 - 0.75 * snow), 0.3);
    target(amb.gutter.gain, wet * (shelter === 'open' || shelter === 'cover' ? 1 : 0.15), 0.4);
    if (!rain && r > 0.01) { rain = buildRain(); rain.out.connect(rainOut); rainQuiet = 0; }   // built when it starts to rain
    if (rain) {
      target(rainOut.gain, 0.42 * r * (RAIN[shelter] ?? 1) * (inCar ? 0.6 : 1), 0.3);
      rain.set(inCar ? 0 : RAIN_OPEN[shelter] ?? 1, inCar ? 1 : 0);
      if (!prefs.muted) rain.schedule(now() + 0.35, r * (RAIN[shelter] ?? 1));
      // three seconds after the rain has stopped (the bed has faded out by then): stopped and dropped
      rainQuiet = r < 0.01 ? rainQuiet + dt : 0;
      if (rainQuiet > RAIN_STOP) { rain.stop(); rain = null; }
    }
    if (!prefs.muted) amb.schedule(now() + 0.35, wet * ambK);   // (muted: no one-offs queued)
  }
  let rainQuiet = 0;
  const RAIN_STOP = 3;
  function setMuted(m) { prefs.muted = !!m; applyMaster(); return prefs.muted; }
  function applyMaster() { if (master) target(master.gain, prefs.muted ? 0 : prefs.volume, 0.05); save(); }
  return {
    unlock, update, hit, car, horn,
    // Duck rain and city noise together, independently of user volume and the effects bus.
    setAmbience(level) { if (ambience) target(ambience.gain, level, .1); },
    get ctx() { return ctx; },
    get sfx() { return sfx; },
    get muted() { return prefs.muted; },
    get volume() { return prefs.volume; },
    setMuted,
    toggleMute() { return setMuted(!prefs.muted); },
    setVolume(v) { prefs.volume = Math.round(clamp(v, 0, 1) * 10) / 10; if (prefs.volume > 0) prefs.muted = false; applyMaster(); return prefs.volume; },
    // for tests: the context's state and the level after the master (RMS of the last 1024 samples)
    probe() {
      if (!ctx) return { state: 'none', rms: 0 };
      analyser.getFloatTimeDomainData(rms);
      let s = 0; for (let i = 0; i < rms.length; i++) s += rms[i] * rms[i];
      return { state: ctx.state, rms: Math.sqrt(s / rms.length), rain: !!rain, buffers: cache.size, skids: skids.length, horns };
    },
  };
}

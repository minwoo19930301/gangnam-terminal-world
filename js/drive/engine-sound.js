// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Sources: src/audio/dsp.js (seeded noise, biquad), src/audio/oneshots.js (engineCycles),
// src/audio/loops.js (buildEngine) and the engine gearing of src/audio/index.js.
// Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// The driven car plays real idle/rev and road recordings. The original engine
// synthesis covers startup until the recordings decode and remains the offline fallback.
import { loadVehicleRecording, vehicleRecording } from '../sound/vehicle-recordings.js';

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function makeRand(seed) {
  let a = seed >>> 0 || 1;
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.bi = () => r() * 2 - 1;
  return r;
}
function filt(arr, sr, type, f, q = 0.707) {   // RBJ biquad, transposed direct form II, in place
  f = clamp(f, 10, sr * 0.45);
  const w = TAU * f / sr, c = Math.cos(w), al = Math.sin(w) / (2 * q);
  let b0, b1, b2; const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
  if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
  else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
  else { b0 = al; b1 = 0; b2 = -al; }
  const B0 = b0 / a0, B1 = b1 / a0, B2 = b2 / a0, A1 = a1 / a0, A2 = a2 / a0;
  let z1 = 0, z2 = 0;
  for (let i = 0; i < arr.length; i++) { const x = arr[i], y = B0 * x + z1; z1 = B1 * x - A1 * y + z2; z2 = B2 * x - A2 * y; arr[i] = y; }
  return arr;
}
function noise(n, rng) { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = rng.bi(); return a; }
function normalize(arr, peak = 0.9) {
  let p = 0; for (let i = 0; i < arr.length; i++) p = Math.max(p, Math.abs(arr[i]));
  if (p > 1e-9) { const g = peak / p; for (let i = 0; i < arr.length; i++) arr[i] *= g; }
  return arr;
}

// A four-cylinder firing cycle: harmonics of the cycle rate shaped by exhaust resonances, every firing
// slightly different, with a little combustion noise and a bright valve-train tick.
export function engineCycles(sr, { firingHz, cycles = 8, seed = 1, bright = 0 }) {
  const rng = makeRand(seed), fc = firingHz / 4, nc = Math.round(sr / fc), one = new Float32Array(nc);
  const top = bright ? 6500 : 1700;
  const g = (f, c, w) => Math.exp(-((f - c) * (f - c)) / (2 * w * w));
  for (let k = 1; k * fc < top; k++) {
    const f = k * fc, order = k / 4;
    let a = 1 / Math.pow(Math.max(1, order), bright ? 1.0 : 1.1);
    if (k % 4 !== 0) a *= k % 2 === 0 ? (bright ? 0.2 : 0.34) : (bright ? 0.1 : 0.2) * (0.5 + rng());
    else a *= k === 4 ? 1.15 : 0.75 + 0.35 * rng();
    const env = bright
      ? (1 + 0.6 * g(f, 350, 120) + 0.9 * g(f, 900, 300) + 0.6 * g(f, 2200, 600)) / (1 + Math.pow(f / 2600, 2))
      : (1 + 0.5 * g(f, 95, 40) + 0.7 * g(f, 240, 80) + 0.6 * g(f, 620, 200)) / (1 + Math.pow(f / 900, 2));
    a *= env;
    const ph = rng() * TAU, w = TAU * k / nc;
    for (let i = 0; i < nc; i++) one[i] += Math.sin(ph + w * i) * a;
  }
  normalize(one, 1);
  const out = new Float32Array(nc * cycles), nf = nc / 4;
  const nz = noise(out.length, rng); filt(nz, sr, 'bp', bright ? 1900 : 800, 0.7);
  const tk = noise(out.length, rng); filt(tk, sr, 'hp', bright ? 3000 : 2200, 0.7);
  for (let c = 0; c < cycles; c++) {
    for (let fI = 0; fI < 4; fI++) {
      const amp = 1 + rng.bi() * 0.07;
      const tickAmp = (bright ? 0.1 : 0.16) * (0.6 + 0.8 * rng());
      for (let i = 0; i < nf; i++) {
        const idx = Math.floor(c * nc + fI * nf + i); if (idx >= out.length) break;
        const u = i / nf;
        out[idx] = one[Math.floor(fI * nf + i) % nc] * amp + nz[idx] * (bright ? 0.5 : 0.35) * Math.exp(-u * 4) * amp + tk[idx] * tickAmp * Math.exp(-u * 14);
      }
    }
  }
  return normalize(out, 0.8);
}

const GEARS = [9, 17, 27, 39, 60];   // m/s at the top of each gear
export function engineRate(speed, throttle) {
  const s = Math.abs(speed || 0), th = Math.abs(throttle || 0);
  if (s < 0.4) return 0.05 + 0.3 * th;
  let i = 0; while (i < GEARS.length - 1 && s > GEARS[i] * 0.93) i++;
  return Math.min(1, 0.12 + 0.72 * (s / GEARS[i]) + 0.12 * th);
}

// mixer: the page's shared sound (js/sound/city-sound.js): one AudioContext and one master, so mute and volume
// reach the engine too. Without it the engine makes its own context.
export function createEngineSound({ volume = 0.35, mixer = null } = {}) {
  let ctx = null, master = null, eng = null, rate = 0.06, load = 0.3, speed = 0, lastR = -1, lastL = -1, lastS = -1;
  const buffers = {};
  function buffer(key, make) {
    if (!buffers[key]) { const data = make(ctx.sampleRate), b = ctx.createBuffer(1, data.length, ctx.sampleRate); b.copyToChannel(data, 0); buffers[key] = b; }
    return buffers[key];
  }
  function buildFallback() {
    const nodes = [], t0 = ctx.currentTime;
    const gain = v => { const g = ctx.createGain(); g.gain.value = v; return g; };
    const biq = (type, f, q = 0.707, dB = 0) => { const b = ctx.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.gain.value = dB; return b; };
    const src = (buf) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; s.start(t0); nodes.push(s); return s; };
    const chain = (...n) => { for (let i = 0; i < n.length - 1; i++) n[i].connect(n[i + 1]); };
    const out = gain(0.5);
    const low = src(buffer('eng_low', sr => engineCycles(sr, { firingHz: 30, cycles: 8, seed: 21 })));
    const high = src(buffer('eng_high', sr => engineCycles(sr, { firingHz: 120, cycles: 32, seed: 22, bright: 1 })));
    const lowG = gain(1), highG = gain(0), sum = gain(1);
    const shaper = ctx.createWaveShaper(); { const c = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; c[i] = Math.tanh(1.6 * x) / Math.tanh(1.6); } shaper.curve = c; }
    const tone = biq('lowpass', 700, 0.7), body = biq('peaking', 310, 1.2, 3);
    const rumbleLP = biq('lowpass', 140, 0.6), rumbleG = gain(0.8);
    const intake = src(buffer('white', sr => noise(Math.round(sr * 3.7), makeRand(33)))), intakeBP = biq('bandpass', 500, 1.1), intakeG = gain(0.02);
    low.connect(lowG); lowG.connect(sum); high.connect(highG); highG.connect(sum);
    chain(sum, shaper, body, tone, out); chain(sum, rumbleLP, rumbleG, out); chain(intake, intakeBP, intakeG, out);
    chain(sum, biq('highpass', 1700, 0.7), gain(0.55), out);
    // idle lope: slow wobbles on the speed, deepest at idle, gone by mid revs
    const wobL = gain(0), wobH = gain(0);
    for (const [f, a] of [[1.7, 1], [0.43, 0.7], [6.1, 0.35]]) { const o = ctx.createOscillator(); o.frequency.value = f; o.start(t0); nodes.push(o); const g = gain(a); o.connect(g); g.connect(wobL); g.connect(wobH); }
    wobL.connect(low.playbackRate); wobH.connect(high.playbackRate);
    let first = true;
    function apply(r, L) {
      const t = ctx.currentTime, hz = 27 + 165 * r;
      const set = (p, v) => { if (first) p.value = v; else p.setTargetAtTime(v, t, 0.07); };
      set(low.playbackRate, hz / 30); set(high.playbackRate, hz / 120);
      const wob = 0.005 * (1 - smooth(0.05, 0.45, r)) + 0.001;
      set(wobL.gain, wob * hz / 30); set(wobH.gain, wob * hz / 120);
      set(lowG.gain, 0.12 + 0.88 * (1 - smooth(0.2, 0.8, r))); set(highG.gain, 0.05 + 0.95 * smooth(0.08, 0.85, r));
      set(tone.frequency, (650 + 5600 * Math.pow(r, 1.4)) * (0.62 + 0.63 * L)); set(rumbleG.gain, 0.9 - 0.5 * r);
      set(intakeBP.frequency, 480 + 1500 * r); set(intakeG.gain, (0.012 + 0.22 * r * r) * (0.25 + 1.25 * L));
      set(out.gain, (0.3 + 0.7 * r) * (0.72 + 0.47 * L));
      first = false;
    }
    apply(rate, load);
    return { out, apply, stop: (t) => { for (const n of nodes) { try { n.stop(t); } catch { /* not started */ } } } };
  }
  const sampleKeys = ['idle', 'rev', 'road'];
  function buildRecorded(clips) {
    const out = ctx.createGain(), tone = ctx.createBiquadFilter();
    tone.type = 'lowpass'; tone.Q.value = 0.6; tone.connect(out);
    const layers = clips.map((data, i) => {
      const src = ctx.createBufferSource(), gain = ctx.createGain();
      src.buffer = data; src.loop = true;
      src.connect(gain); gain.connect(i === 2 ? out : tone);
      src.addEventListener('ended', () => { src.disconnect(); gain.disconnect(); }, { once: true });
      return { src, gain: gain.gain };
    });
    const [idle, rev, road] = layers;
    let first = true;
    function apply(r, l, sp) {
      const t = ctx.currentTime;
      const set = (p, v) => { if (first) p.value = v; else p.setTargetAtTime(v, t, 0.08); };
      const mix = smooth(0.10, 0.65, r);
      set(idle.src.playbackRate, 0.91 + 1.15 * r);
      set(rev.src.playbackRate, 0.62 + 0.92 * r);
      set(road.src.playbackRate, 0.78 + 0.42 * smooth(4, 18, sp));
      set(idle.gain, (0.40 + 0.25 * l) * Math.sqrt(1 - mix));
      set(rev.gain, (0.34 + 0.62 * l) * Math.sqrt(mix));
      set(road.gain, 0.52 * smooth(1.5, 22, sp));
      set(tone.frequency, 750 + 4800 * (0.68 * r + 0.32 * l));
      first = false;
    }
    apply(rate, load, speed);
    for (const { src } of layers) src.start();
    return { out, apply, stop: t => { for (const { src } of layers) src.stop(t); } };
  }
  function attach(graph) {
    const gate = ctx.createGain();
    gate.gain.value = 0;
    graph.out.connect(gate); gate.connect(master);
    gate.gain.setTargetAtTime(1, ctx.currentTime, 0.085);
    return { ...graph, gate };
  }
  function fadeOut(graph) {
    const t = ctx.currentTime;
    graph.gate.gain.setTargetAtTime(0, t, 0.085);
    graph.stop(t + 0.55);
    setTimeout(() => { graph.out.disconnect(); graph.gate.disconnect(); }, 750);
  }
  return {
    // Called from the F key press, so the browser allows the audio to start.
    start() {
      try {
        if (!ctx) {
          if (mixer) ctx = mixer.unlock();
          else { const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (AC) ctx = new AC(); }
          if (!ctx) return;
          master = ctx.createGain(); master.gain.value = volume; master.connect(mixer?.sfx ?? ctx.destination);
        }
        ctx.resume?.();
        if (eng) return;
        lastR = lastL = lastS = -1;
        const ready = sampleKeys.map(key => vehicleRecording(ctx, key));
        if (ready.every(Boolean)) eng = attach(buildRecorded(ready));
        else {
          const fallback = eng = attach(buildFallback());
          Promise.all(sampleKeys.map(key => loadVehicleRecording(ctx, key))).then(clips => {
            // A door may close or reopen while loading: never activate a stale voice.
            if (eng !== fallback || !clips.every(Boolean)) return;
            eng = attach(buildRecorded(clips));
            fadeOut(fallback);
          }).catch(error => console.warn('[drive] sampled engine fallback', error));
        }
      } catch (e) { console.warn('[drive] engine sound off', e); }
    },
    stop() {
      if (!eng) return;
      const e = eng; eng = null;
      fadeOut(e);
    },
    update(v) {
      if (!eng) return;
      const th = Math.abs(v.controls.throttle || 0);
      rate += (engineRate(v.speed, th) - rate) * 0.18;
      load += (th - load) * 0.2;
      speed = Math.min(24, Math.abs(v.speed || 0));
      const r = clamp(rate, 0, 1), L = clamp(0.15 + 0.85 * load, 0, 1);
      if (Math.abs(r - lastR) < 0.0015 && Math.abs(L - lastL) < 0.01 && Math.abs(speed - lastS) < 0.12) return;
      lastR = r; lastL = L; lastS = speed; eng.apply(r, L, speed);
    },
  };
}

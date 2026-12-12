// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// src/audio/oneshots.js and src/audio/index.js, with pitch, gain and timing from src/game/weapons.js.
// Licence: LICENSES/GTA-Times-Square-MIT.txt
import { TAU, voiced, smooth, makeRand, N, filt, filtSweep, noise, envExp, burst, sweepTone, ring, put, drive, normalize, fade } from '../sound/dsp.js';

function scream(sr, v) {
  const rng = makeRand(900 + v * 31), len = 1.05 + 0.15 * v;
  const base = v === 0 ? 560 : 430;
  const f0 = (t) => base * (0.62 + 0.5 * smooth(0, 0.14, t) - 0.16 * smooth(0.55, 1.05, t)) * (1 + 0.022 * Math.sin(TAU * 6.3 * t) * smooth(0.25, 0.55, t));
  const y = voiced(sr, len, rng, { f0, formants: [[1050, 5, 1.0], [1750, 7, 0.75], [3150, 8, 0.55], [4200, 9, 0.2]], breath: 0.12, rough: 0.4, jitter: 0.02 });

  for (let i = 0; i < y.length; i++) {
    const t = i / sr;
    y[i] *= smooth(0, .05, t) * smooth(len, len-.28, t) * (1 + .1 * Math.sin(TAU*27*t) * smooth(.4, .7, t));
  }
  drive(y, 1.6);
  return y;
}

function pistol(sr, v) {
  const rng = makeRand(1000 + v * 77);
  // muzzle blast: a near-instant broadband crack, a mid "bark", and a low thump
  const dry = new Float32Array(N(sr, 0.4));
  // (the low thump only supports: on a recording the picture is a spike and a burst of noise, not a kick drum)
  put(dry, burst(sr, rng, 0.08, { type: 'hp', f: 1100 + v * 160, q: 0.7, tau: 0.005 + 0.0007 * v, att: 0.00006, amp: 2.0 }), sr);
  put(dry, burst(sr, rng, 0.25, { type: 'bp', f: 700 + 90 * v, q: 0.5, tau: 0.022, att: 0.0002, amp: 2.4 }), sr);
  put(dry, burst(sr, rng, 0.2, { type: 'bp', f: 3300 - 280 * v, q: 0.7, tau: 0.012, att: 0.0001, amp: 1.5 }), sr);
  put(dry, burst(sr, rng, 0.2, { type: 'bp', f: 1600 + 120 * v, q: 0.6, tau: 0.016, att: 0.0001, amp: 1.4 }), sr);
  put(dry, sweepTone(sr, 0.25, 150 - 10 * v, 60, 0.02, 0.028, 0.5, 0.0004), sr);
  // slide cycling a few hundredths of a second later
  put(dry, ring(sr, 0.05, rng, [[3100, 0.004, 0.5], [4700, 0.003, 0.4], [1900, 0.006, 0.3]]), sr, 0.034 + 0.003 * v, 0.12);
  drive(dry, 1.5);
  const out = new Float32Array(N(sr, 1.5));
  put(out, dry, sr);
  // slap-back off the facades: darker, quieter copies at the street's round-trip times
  const slaps = [[0.083 + 0.006 * v, 0.27, 2600], [0.158 - 0.004 * v, 0.2, 1900], [0.247 + 0.009 * v, 0.13, 1400], [0.335, 0.085, 1000], [0.47 + 0.02 * v, 0.055, 800]];
  for (const [t, g, fc] of slaps) {
    const c = dry.slice(); filt(c, sr, 'lp', fc, 0.6); filt(c, sr, 'hp', 140, 0.7);
    put(out, c, sr, t, g);
  }
  // diffuse roll down the street
  const tail = noise(N(sr, 1.4), rng); filtSweep(tail, sr, 'lp', 3600, 450, 0.6); filt(tail, sr, 'hp', 160, 0.7);
  envExp(tail, sr, 0.21, 0.03, 0.2); put(out, tail, sr, 0.02);
  filt(out, sr, 'hp', 28); fade(out, sr, 0.00005, 0.15);
  return out;
}

function pistolDry(sr) {
  const rng = makeRand(41), out = new Float32Array(N(sr, 0.16));
  put(out, ring(sr, 0.03, rng, [[2700, 0.004, 0.6], [5200, 0.0025, 0.5], [900, 0.006, 0.4]]), sr, 0, 0.5);
  put(out, burst(sr, rng, 0.02, { type: 'hp', f: 2500, tau: 0.002, amp: 0.5 }), sr, 0);
  put(out, ring(sr, 0.08, rng, [[1850, 0.012, 0.7], [3900, 0.006, 0.6], [6400, 0.004, 0.4], [520, 0.01, 0.5]]), sr, 0.043);
  put(out, burst(sr, rng, 0.03, { type: 'bp', f: 3400, q: 1.2, tau: 0.003, amp: 0.9 }), sr, 0.043);
  return fade(out, sr, 0.0001, 0.02);
}

function shellCasing(sr, v) {
  const rng = makeRand(60 + v * 13), out = new Float32Array(N(sr, 0.75));
  const times = [0, 0.13, 0.22, 0.285, 0.33, 0.362, 0.384];
  times.forEach((t, i) => {
    const k = 1 + rng.bi() * 0.04, a = Math.pow(0.62, i);
    const m = [[3250 * k, 0.03, 1], [4980 * k, 0.022, 0.8], [6730 * k, 0.016, 0.55], [9120 * k, 0.01, 0.4], [11800 * k, 0.007, 0.25]];
    put(out, ring(sr, 0.14, rng, m, 0.0001), sr, t * (1 + 0.08 * v), a);
    put(out, burst(sr, rng, 0.01, { type: 'hp', f: 4000, tau: 0.0012, amp: 0.5 }), sr, t * (1 + 0.08 * v), a);
  });
  return fade(out, sr, 0.0001, 0.05);
}

// The original procedural mix uses the same three variants for every slot.
const MIX = {
  pistol:  { rate: 1,    gain: 1,    duration: 1.3 },
  shotgun: { rate: 0.58, gain: 1.35, duration: 2.0 },
  rifle:   { rate: 0.85, gain: 1.05, duration: 1.9 },
  sniper:  { rate: 0.46, gain: 1.6,  duration: 2.4 },
};

export function createActionSound(mixer) {
  const cache = new Map();
  let variant = 0, lastCry = -Infinity, voice = 0;

  // Use the city's context only after its first input gesture. Its master handles
  // volume and mute, including any delayed cues already scheduled here.
  function play(render, v, peak, gain, rate, delay = 0) {
    const ctx = mixer?.ctx;
    if (!ctx || !mixer.sfx || mixer.muted || ctx.state === 'closed') return;
    let buffers = cache.get(render);
    if (!buffers) cache.set(render, buffers = []);
    if (!buffers[v]) {
      const pcm = normalize(render(ctx.sampleRate, v), peak);
      const buf = ctx.createBuffer(1, pcm.length, ctx.sampleRate);
      buf.copyToChannel(pcm, 0);
      buffers[v] = buf;
    }
    const source = ctx.createBufferSource(), level = ctx.createGain();
    source.buffer = buffers[v];
    source.playbackRate.value = rate;
    level.gain.value = gain;
    source.connect(level);
    level.connect(mixer.sfx);
    source.start(ctx.currentTime + delay);
  }

  return {
    panic(response) {
      const ctx = mixer?.ctx;
      if (!response?.count || !ctx || ctx.state === 'closed' || !mixer.sfx || mixer.muted || ctx.currentTime - lastCry < 2.4) return;
      lastCry = ctx.currentTime;
      const gain = .85 / (1 + response.nearest / 16);
      // Stagger the voices across the crowd so the initial sound does not cover them.
      play(scream, voice, .6, gain, 1, .21);
      if (response.count > 1) play(scream, 1-voice, .6, gain*.8, .93, .49);
      if (response.count > 4) play(scream, voice, .6, gain*.55, .79, .87);
      voice = 1-voice;
    },
    shot(id) {
      const mix = MIX[id];
      if (!mix) return;
      play(pistol, variant, 0.95, mix.gain, mix.rate);
      play(shellCasing, variant, 0.22, 0.9, 1, 0.38);
      variant = (variant + 1) % 3;
    },
    reload(id, duration = MIX[id]?.duration) {
      if (!MIX[id] || !Number.isFinite(duration)) return;
      play(pistolDry, 0, 0.3, 0.5, 0.7);
      play(pistolDry, 0, 0.3, 0.6, 0.9, duration * 0.7);
    },
  };
}

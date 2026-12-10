// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Sources: src/audio/oneshots.js (crash, tireSkid, shards) and the buffers of src/audio/loops.js (drip, tick,
// trickle, pass-by). Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Every buffer as a pure function of the sample rate (and a variant number): Float32Array samples, no
// AudioContext, so Node tests can check them. Synthesis only, no recordings. Carried over: the crash
// (here: a car body against a wall), the tyre squeal, rain ticks, gutter water and far traffic passing by.
import { makeRand, N, TAU, filt, filtSweep, noise, pinkNoise, brownNoise, envExp, burst, sweepTone, ring, put, drive, normalize, fade, drip, Biquad } from './dsp.js';

const smoothT = x => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };

// glass and trim bits: many tiny rings whose density thins out
function shards(sr, rng, len, count, amp) {
  const out = new Float32Array(N(sr, len));
  for (let i = 0; i < count; i++) {
    const t = Math.pow(rng(), 2.2) * (len - 0.12), f = rng.range(2200, 9500), g = amp * (0.35 + rng() * 0.65) * (1 - 0.6 * t / len);
    put(out, ring(sr, 0.1, rng, [[f, rng.range(0.008, 0.035), 1], [f * 1.47, 0.01, 0.6], [f * 2.09, 0.006, 0.35]], 0.0001), sr, t, g);
  }
  return out;
}

// A car hitting a wall: a sharp hit, a noisy crunch, a dull thud and sheet metal folding. heavy: above about 30 km/h.
export function crash(sr, heavy, v = 0) {
  const rng = makeRand((heavy ? 600 : 640) + v * 19), len = heavy ? 1.9 : 0.85, out = new Float32Array(N(sr, len));
  const k = heavy ? 1 : 1.6;
  put(out, burst(sr, rng, 0.05, { type: 'hp', f: 1500, tau: 0.006, att: 0.0001, amp: heavy ? 0.6 : 0.9 }), sr);
  const crunch = noise(N(sr, heavy ? 0.9 : 0.45), rng); filtSweep(crunch, sr, 'lp', heavy ? 5200 : 4200, heavy ? 500 : 900, 0.7);
  filt(crunch, sr, 'hp', heavy ? 70 : 160, 0.7); envExp(crunch, sr, heavy ? 0.14 : 0.07, 0.001, heavy ? 1.5 : 1.1); put(out, crunch, sr);
  // the weight of the hit: a dull noisy thud with a little pure tone under it
  put(out, burst(sr, rng, heavy ? 0.5 : 0.25, { type: 'lp', f: heavy ? 130 : 210, q: 0.8, tau: heavy ? 0.1 : 0.045, att: 0.002, amp: heavy ? 5 : 3 }), sr);
  if (heavy) put(out, sweepTone(sr, 0.5, 90, 45, 0.05, 0.1, 0.55, 0.001), sr);
  else put(out, sweepTone(sr, 0.2, 150, 80, 0.03, 0.04, 0.35, 0.001), sr);
  const modes = [[223 * k, 0.16, 0.7], [514 * k, 0.12, 0.8], [871 * k, 0.09, 0.7], [1342 * k, 0.07, 0.6], [2190 * k, 0.045, 0.45], [3470 * k, 0.03, 0.3]];
  for (let i = 0, hits = heavy ? 6 : 3; i < hits; i++) {
    const t = i === 0 ? 0 : 0.03 + rng() * (heavy ? 0.5 : 0.22), d = 1 + rng.bi() * 0.2;
    put(out, ring(sr, 0.5, rng, modes.map(([f, tau, a]) => [f * d, tau, a * (0.5 + rng())]), 0.0004), sr, t, (heavy ? 0.5 : 0.4) * Math.pow(0.8, i));
    put(out, burst(sr, rng, 0.04, { type: 'bp', f: rng.range(900, 2600), q: 0.8, tau: 0.008, amp: 0.5 }), sr, t, Math.pow(0.8, i));
  }
  for (let i = 0; i < (heavy ? 26 : 10); i++) {
    const t = 0.03 + Math.pow(rng(), 1.5) * (len - 0.25);
    put(out, burst(sr, rng, 0.02, { type: 'bp', f: rng.range(1500, 6000), q: 2.5, tau: 0.003, amp: 0.3 * (1 - t / len) }), sr, t);
  }
  put(out, shards(sr, rng, heavy ? 1.6 : 0.7, heavy ? 70 : 16, heavy ? 0.2 : 0.16), sr, 0.02);
  drive(out, heavy ? 1.8 : 1.3);
  if (heavy) filt(out, sr, 'lp', 8500, 0.6);
  return normalize(fade(out, sr, 0.0001, 0.15), heavy ? 0.95 : 0.7);
}

// Tyre squeal: narrow resonances on noise plus a faint buzz, wobbling in pitch, 1.3 s with its own fade in and out.
export function tireSkid(sr, v = 0) {
  const rng = makeRand(700 + v * 23), len = 1.3, n = N(sr, len), out = new Float32Array(n);
  const b1 = new Biquad(sr, 'bp', 1100, 14), b2 = new Biquad(sr, 'bp', 2500, 10), b3 = new Biquad(sr, 'bp', 1700, 6), hp = new Biquad(sr, 'hp', 1500, 0.7);
  let ph = 0, wob = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, u = t / len;
    wob = wob * 0.9992 + rng.bi() * 0.0008;
    const f = (1050 + 90 * v) * (1 + wob * 9 + 0.03 * Math.sin(TAU * 5.3 * t)) * (1 - 0.22 * smoothT((u - 0.55) / 0.45));
    if ((i & 15) === 0) { b1.set('bp', f, 14); b2.set('bp', f * 2.27, 10); b3.set('bp', f * 1.52, 6); }
    ph += f / sr;
    const w = rng.bi(), saw = ((ph % 1) * 2 - 1) * 0.25;
    const y = b1.run(w + saw) * 3.2 + b2.run(w + saw) * 1.5 + b3.run(w) * 0.9 + hp.run(w) * 0.04;
    const e = smoothT(t / 0.05) * (1 - smoothT((u - 0.7) / 0.3)) * (0.82 + 0.18 * Math.sin(TAU * 13 * t + wob * 300));
    out[i] = y * e;
  }
  return normalize(out, 0.5);
}

// a single drop ticking on something near
export function tick(sr, v = 0) {
  const r = makeRand(70 + v), o = new Float32Array(N(sr, 0.09));
  put(o, burst(sr, r, 0.02, { type: 'bp', f: 2300 + 700 * v, q: 1.5, tau: 0.003, amp: 1 }), sr);
  put(o, ring(sr, 0.08, r, v % 2 ? [[1340 + 300 * v, 0.02, 0.5], [3120, 0.012, 0.3]] : [[420 + 60 * v, 0.012, 0.6]]), sr, 0, 0.6);
  return normalize(o, 0.6);
}
export function dripOne(sr, v = 0) { return normalize(drip(sr, makeRand(50 + v), 700 + 260 * v, 1500 + 520 * v, 0.03 + 0.008 * v, 1), 0.6); }
// running water: hundreds of tiny bubble chirps placed cyclically, so the buffer loops without a seam
export function trickle(sr, seed = 301) {
  const r = makeRand(seed), o = new Float32Array(N(sr, 5.9));
  for (let k = 0; k < 620; k++) {
    const d = drip(sr, r, r.range(1100, 3800), r.range(2400, 7200), r.range(0.006, 0.02), r.range(0.05, 0.3)), at = Math.floor(r() * o.length);
    for (let i = 0; i < d.length; i++) o[(at + i) % o.length] += d[i];
  }
  const nz = noise(o.length, r, 0.02); filt(nz, sr, 'hp', 3500, 0.7);
  for (let i = 0; i < o.length; i++) o[i] += nz[i] * (0.6 + 0.4 * Math.sin(TAU * 3 * i / o.length));
  return normalize(o, 0.5);
}
// a car passing somewhere down the street: a band of noise sweeping up and back down over 6 s
export function passBy(sr, v = 0) {
  const r = makeRand(88 + v), o = pinkNoise(N(sr, 6), r), b = new Biquad(sr, 'bp', 600, 0.6);
  for (let i = 0; i < o.length; i++) {
    const u = i / o.length, w = Math.sin(Math.PI * u);
    if ((i & 63) === 0) b.set('bp', 450 + 900 * w * w, 0.6);
    o[i] = b.run(o[i]) * w * w * w;
  }
  return normalize(o, 0.5);
}
export function noiseLoop(sr, kind, sec, seed) {
  const r = makeRand(seed), n = N(sr, sec);
  return kind === 'pink' ? pinkNoise(n, r) : kind === 'brown' ? brownNoise(n, r) : noise(n, r);
}
// A car horn (not in the source, which left horns out): the usual two-trumpet chord a major third apart,
// each a buzzy pulse train through the trumpet's resonance, with the slight rise in pitch as the diaphragm
// settles. v 0: one long blast, v 1: two short ones.
export function horn(sr, v = 0) {
  const rng = makeRand(910 + v), len = v ? 0.62 : 0.55, n = N(sr, len), out = new Float32Array(n);
  const blasts = v ? [[0, 0.2], [0.3, 0.2]] : [[0, 0.5]];
  const tones = [[392 + 6 * v, 1], [494 + 8 * v, 0.8]], bp = tones.map(([f]) => new Biquad(sr, 'bp', f * 2.1, 1.2)), lp = new Biquad(sr, 'lp', 3200, 0.7);
  const ph = [0, 0];
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let e = 0; for (const [a, d] of blasts) if (t >= a && t < a + d) e = smoothT((t - a) / 0.012) * (1 - smoothT((t - a - d + 0.03) / 0.03));
    let y = 0;
    tones.forEach(([f, g], k) => {
      ph[k] = (ph[k] + f * (1 - 0.012 * Math.exp(-t / 0.05)) / sr) % 1;
      const pulse = ph[k] < 0.32 ? 1 : -0.47;   // a narrow pulse: odd and even harmonics, the horn's buzz
      y += g * (pulse * 0.55 + bp[k].run(pulse) * 1.4);
    });
    out[i] = lp.run(y + rng.bi() * 0.02) * e;
  }
  return normalize(fade(out, sr, 0.001, 0.02), 0.6);
}

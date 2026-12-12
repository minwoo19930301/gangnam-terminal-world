// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/audio/dsp.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Sample-level helpers that synthesise every sound in code (no recordings). Pure JS, no AudioContext,
// deterministic (seeded noise): buffers can be rendered, and tested in Node, before any context exists.
// Only the helpers this repo's sounds use are carried over.

export const TAU = Math.PI * 2;
export const N = (sr, sec) => Math.max(1, Math.round(sr * sec));
export const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function makeRand(seed) {
  let a = seed >>> 0 || 1;
  const r = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.bi = () => r() * 2 - 1;
  r.range = (lo, hi) => lo + (hi - lo) * r();
  r.int = (lo, hi) => Math.floor(r.range(lo, hi + 1));
  r.chance = p => r() < p;
  return r;
}

// RBJ biquad, transposed direct form II.
export class Biquad {
  constructor(sr, type, f, q = 0.707) { this.sr = sr; this.z1 = 0; this.z2 = 0; this.set(type, f, q); }
  set(type, f, q = 0.707) {
    f = clamp(f, 10, this.sr * 0.45);
    const w = TAU * f / this.sr, c = Math.cos(w), al = Math.sin(w) / (2 * q);
    let b0, b1, b2;
    const a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
    if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = b0; }
    else if (type === 'hp') { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = b0; }
    else { b0 = al; b1 = 0; b2 = -al; }
    this.b0 = b0 / a0; this.b1 = b1 / a0; this.b2 = b2 / a0; this.a1 = a1 / a0; this.a2 = a2 / a0;
    return this;
  }
  run(x) {
    const y = this.b0 * x + this.z1;
    this.z1 = this.b1 * x - this.a1 * y + this.z2;
    this.z2 = this.b2 * x - this.a2 * y;
    return y;
  }
}
export function filt(arr, sr, type, f, q = 0.707) {
  const b = new Biquad(sr, type, f, q);
  for (let i = 0; i < arr.length; i++) arr[i] = b.run(arr[i]);
  return arr;
}
// cutoff gliding exponentially from f0 to f1 over the buffer
export function filtSweep(arr, sr, type, f0, f1, q = 0.707) {
  const b = new Biquad(sr, type, f0, q), n = arr.length, k = Math.log(f1 / f0);
  for (let i = 0; i < n; i++) { if ((i & 31) === 0) b.set(type, f0 * Math.exp(k * i / n), q); arr[i] = b.run(arr[i]); }
  return arr;
}
export function noise(n, rng, amp = 1) { const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = rng.bi() * amp; return a; }
// pink-ish noise (Paul Kellet's economy filter)
export function pinkNoise(n, rng, amp = 1) {
  const a = new Float32Array(n); let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < n; i++) {
    const w = rng.bi();
    b0 = 0.99765 * b0 + w * 0.0990460; b1 = 0.96300 * b1 + w * 0.2965164; b2 = 0.57000 * b2 + w * 1.0526913;
    a[i] = (b0 + b1 + b2 + w * 0.1848) * 0.25 * amp;
  }
  return a;
}
export function brownNoise(n, rng, amp = 1) {
  const a = new Float32Array(n); let y = 0;
  for (let i = 0; i < n; i++) { y = y * 0.995 + rng.bi() * 0.1; a[i] = y * amp; }
  return a;
}
// linear attack, then exponential decay
export function envExp(arr, sr, tau, att = 0.0005, amp = 1) {
  const na = Math.max(1, att * sr);
  for (let i = 0; i < arr.length; i++) { const t = i / sr; arr[i] *= amp * (i < na ? i / na : Math.exp(-(t - att) / tau)); }
  return arr;
}
// a filtered noise burst with exponential decay
export function burst(sr, rng, len, { type = 'bp', f = 1000, f1 = 0, q = 0.707, tau = 0.02, att = 0.0005, amp = 1 }) {
  const a = noise(N(sr, len), rng);
  if (f1) filtSweep(a, sr, type, f, f1, q); else filt(a, sr, type, f, q);
  return envExp(a, sr, tau, att, amp);
}
// a sine gliding from f0 toward f1 with an exponential decay
export function sweepTone(sr, len, f0, f1, tauF, tauA, amp = 1, att = 0.001) {
  const n = N(sr, len), a = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr, f = f1 + (f0 - f1) * Math.exp(-t / tauF);
    ph += TAU * f / sr;
    a[i] = Math.sin(ph) * amp * (t < att ? t / att : Math.exp(-(t - att) / tauA));
  }
  return a;
}
// damped sine modes [[freq, tau, amp], ...]: struck panels and bits
export function ring(sr, len, rng, modes, att = 0.0003) {
  const n = N(sr, len), a = new Float32Array(n);
  for (const [f, tau, amp] of modes) {
    if (f >= sr * 0.47) continue;
    const ph0 = rng() * TAU, w = TAU * f / sr, nn = Math.min(n, Math.ceil(tau * 9 * sr));   // (stops once below -80 dB)
    for (let i = 0; i < nn; i++) a[i] += Math.sin(ph0 + w * i) * amp * Math.exp(-i / sr / tau);
  }
  const na = Math.max(1, att * sr);
  for (let i = 0; i < na && i < n; i++) a[i] *= i / na;
  return a;
}
export function put(dst, src, sr, at = 0, gain = 1) {
  const o = Math.round(at * sr), n = Math.min(src.length, dst.length - o);
  for (let i = 0; i < n; i++) dst[o + i] += src[i] * gain;
  return dst;
}
export function drive(arr, amount) { const k = 1 / Math.tanh(amount); for (let i = 0; i < arr.length; i++) arr[i] = Math.tanh(arr[i] * amount) * k; return arr; }
export function normalize(arr, peak = 0.9) {
  let p = 0; for (let i = 0; i < arr.length; i++) p = Math.max(p, Math.abs(arr[i]));
  if (p > 1e-9) { const g = peak / p; for (let i = 0; i < arr.length; i++) arr[i] *= g; }
  return arr;
}
export function fade(arr, sr, inS = 0.0005, outS = 0.01) {
  const ni = Math.min(arr.length, Math.round(inS * sr)), no = Math.min(arr.length, Math.round(outS * sr));
  for (let i = 0; i < ni; i++) arr[i] *= i / ni;
  for (let i = 0; i < no; i++) arr[arr.length - 1 - i] *= i / no;
  return arr;
}
// a water drop: a sine rising in pitch as the bubble collapses
export function drip(sr, rng, f0 = 900, f1 = 1900, len = 0.045, amp = 1) {
  const n = N(sr, len), a = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const u = i / n, f = f0 + (f1 - f0) * u * u; ph += TAU * f / sr; a[i] = Math.sin(ph) * amp * Math.min(1, i / (0.002 * sr)) * Math.exp(-u * 5); }
  return a;
}

// Voiced formant synthesis for screams and shouts: a buzzy glottal source through parallel
// resonators. f0(t) and the formant list may vary over the note via callbacks.
export function voiced(sr, len, rng, { f0, formants, breath = 0.1, rough = 0, jitter = 0.01 }) {
  const n = N(sr, len), out = new Float32Array(n);
  const F = formants.map(([f, q, g]) => ({ b: new Biquad(sr, 'bp', f, q), g }));
  const br = new Biquad(sr, 'bp', 2600, 0.9);
  let ph = 0, drift = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    drift = drift * 0.9995 + rng.bi() * 0.0005;
    const f = f0(t) * (1 + drift * jitter * 40);
    ph += f / sr; if (ph >= 1) ph -= 1;
    // glottal pulse: asymmetric saw with a closed phase
    let src = ph < 0.6 ? (ph / 0.6) * 2 - 1 : 1 - (ph - 0.6) / 0.4 * 2;
    src = src * 0.7 + (ph < 0.12 ? 0.6 : -0.08);
    if (rough) src *= 1 + rough * Math.sin(TAU * 71 * t) * Math.sin(TAU * 0.5 * f * t);
    let y = src * 0.04;
    for (const r of F) y += r.b.run(src) * r.g;
    y += br.run(rng.bi()) * breath;
    out[i] = y;
  }
  return out;
}

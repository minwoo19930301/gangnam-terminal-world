// Weather (js/weather/) and sound (js/sound/), headless:
//  1) the weather state: Y order, easing, wet ground and snow cover, grip per shelter
//  2) braking from 60 km/h on a dry, a wet and a snowy road (js/drive/ physics through sys.grip)
//  3) shelterAt against a small collision world: open sky, a canopy, a building, underground
//  4) every synthesised sound buffer: finite, not silent, inside [-1, 1], the same on every run
// usage: node tests/weather.mjs
import assert from 'node:assert/strict';
globalThis.__makeCanvas = (w, h) => ({ width: w, height: h, getContext: () => new Proxy({}, { get: () => () => ({ addColorStop() { } }) }), style: {} });
const { createPhysics } = await import('../js/physics.js');
const { initPhysics, H_STEP } = await import('../js/drive/physics.js');
const { createDriveWorld } = await import('../js/drive/world.js');
const { driveSpec } = await import('../js/drive/specs.js');
const { createWeather, shelterAt, WEATHERS, WET_GRIP, SNOW_GRIP } = await import('../js/weather/state.js');
const S = await import('../js/sound/sounds.js');
const { createCitySound } = await import('../js/sound/city-sound.js');
const lines = [];
const step = (w, s) => { for (let t = 0; t < s; t += 0.1) w.update(0.1); };

// ---- 1) state ------------------------------------------------------------------------------------
{
  const w = createWeather();
  assert.deepEqual(WEATHERS, ['clear', 'rain', 'snow']);
  assert.equal(w.label, '맑음'); assert.equal(w.gripAt('open'), 1);
  assert.equal(w.next(), 'rain'); assert.equal(w.label, '비');
  step(w, 1); assert.ok(w.rain > 0 && w.rain < 0.5, 'rain eases in: ' + w.rain);
  step(w, 8); assert.ok(w.rain > 0.99, 'rain full after 9 s: ' + w.rain);
  assert.ok(w.wet > 0.05 && w.wet < 0.9, 'the road gets wet slowly: ' + w.wet);
  step(w, 25); assert.ok(w.wet > 0.99, 'soaked after 34 s: ' + w.wet);
  assert.ok(Math.abs(w.gripAt('open') - WET_GRIP) < 1e-6, 'wet grip ' + w.gripAt('open'));
  assert.equal(w.gripAt('indoor'), 1, 'a roof keeps the floor dry'); assert.equal(w.gripAt('under'), 1);
  assert.ok(w.cloud > 0.99 && w.haze > 0.5, 'rain clouds the sky');
  assert.equal(w.next(), 'snow');
  step(w, 8); assert.ok(w.rain < 0.01 && w.snow > 0.99, 'rain stops, snow falls');
  step(w, 70); assert.ok(w.cover > 0.99, 'snow settles in a minute: ' + w.cover);
  assert.ok(Math.abs(w.gripAt('open') - SNOW_GRIP) < 1e-6, 'snow grip ' + w.gripAt('open'));
  assert.equal(w.next(), 'clear');
  step(w, 120); assert.ok(w.snow < 0.01 && w.cover < 0.01 && w.wet < 0.01, 'clears and dries');
  assert.equal(w.gripAt('open'), 1);
  const r = createWeather('rain'); assert.equal(r.rain, 1); assert.equal(r.wet, 1, '?weather=rain starts soaked');
  assert.equal(createWeather('fog').name, 'clear', 'unknown weather stays clear');
  lines.push(`state: Y 맑음→비→눈→맑음, rain in ~6 s, wet in ~25 s, snow cover in ~60 s, grip wet ${WET_GRIP} snow ${SNOW_GRIP}`);
}

// ---- 2) braking distance -------------------------------------------------------------------------
const brake = name => {
  const sys = createDriveWorld(createPhysics()); sys.grip = createWeather(name).gripAt('open');
  const v = { spec: driveSpec('car'), pos: { x: 0, y: 0, z: 0 }, heading: Math.PI / 2 }; initPhysics(v);
  Object.assign(v.controls, { throttle: 1, brake: 0, steer: 0, handbrake: false });
  while (Math.abs(v.speed) * 3.6 < 60) sys.step(v);
  const x0 = v.pos.x, from = Math.abs(v.speed) * 3.6; let t = 0;
  Object.assign(v.controls, { throttle: 0, brake: 1 });
  while (Math.abs(v.speed) > 0.03 && t < 20) { sys.step(v); t += H_STEP; }
  assert.ok(Math.abs(v.pos.z) < 0.2, name + ': stops in a straight line ' + v.pos.z);
  return { d: v.pos.x - x0, t, from, grip: sys.grip };
};
{
  const dry = brake('clear'), wet = brake('rain'), snow = brake('snow');
  assert.ok(wet.d > dry.d * 1.15, `rain brakes longer: ${wet.d} vs ${dry.d}`);
  assert.ok(snow.d > wet.d * 1.25, `snow brakes longer still: ${snow.d} vs ${wet.d}`);
  assert.ok(dry.d > 7 && snow.d < 30, 'plausible distances');
  for (const [n, b] of [['dry', dry], ['rain', wet], ['snow', snow]]) lines.push(`brake from ${b.from.toFixed(0)} km/h, ${n} (grip ${b.grip.toFixed(2)}): ${b.d.toFixed(1)} m, ${b.t.toFixed(2)} s`);
}

// ---- 3) shelter ------------------------------------------------------------------------------------
{
  const phys = createPhysics();
  // a canopy (a ceiling 4 m up, no place) and a building (a place's zone with a ceiling)
  phys.addCeiling([[10, -5], [20, -5], [20, 5], [10, 5]], 4);
    const fake = (roof) => ({ ceilingAbove: () => (roof ? 4 : Infinity) });
  assert.equal(shelterAt(fake(false), 0, 0, 0, null), 'open');
  assert.equal(shelterAt(fake(true), 0, 0, 0, null), 'cover', 'a ceiling with no place over it is a canopy');
  assert.equal(shelterAt(fake(true), 0, 0, 0, { place: 'shinsegae' }), 'indoor');
  assert.equal(shelterAt(fake(true), 0, 0, 0, { place: 'out:core' }, new Set(['out:core'])), 'cover', 'an outdoor district under a deck');
  assert.equal(shelterAt(fake(false), 0, 0, 0, { place: 'shinsegae' }), 'open', 'a roof garden under open sky');
  assert.equal(shelterAt(fake(false), 0, -6, 0, null), 'under', 'B1 and down');
  assert.equal(shelterAt(phys, 15, 0, 0, null), 'cover', 'a real ceiling in js/physics.js');
  assert.equal(shelterAt(phys, 30, 0, 0, null), 'open');
  lines.push('shelter: open / cover / indoor / under as expected');
}

// ---- 4) sound buffers ---------------------------------------------------------------------------------
{
  const sr = 24000, check = (name, a) => {
    let peak = 0, sum = 0;
    for (const x of a) { assert.ok(Number.isFinite(x), name + ' finite'); peak = Math.max(peak, Math.abs(x)); sum += x * x; }
    assert.ok(peak <= 1 && peak > 0.1, `${name} peak ${peak}`);
    return { n: a.length, rms: Math.sqrt(sum / a.length) };
  };
  const bufs = { crash_light: S.crash(sr, false, 0), crash_heavy: S.crash(sr, true, 1), skid: S.tireSkid(sr, 0), tick: S.tick(sr, 2), drip: S.dripOne(sr, 1), trickle: S.trickle(sr), pass: S.passBy(sr, 0) };
  for (const [k, a] of Object.entries(bufs)) check(k, a);
  assert.ok(bufs.crash_heavy.length > bufs.crash_light.length, 'a heavy crash rings longer');
  assert.deepEqual(Array.from(S.tireSkid(sr, 0).slice(0, 200)), Array.from(bufs.skid.slice(0, 200)), 'deterministic');
  // no AudioContext in Node: the mixer stays silent and never throws, prefs still work
  const mem = new Map(), store = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  const snd = createCitySound({ storage: store });
  assert.equal(snd.unlock(), null); snd.update(0.016, { rain: 1 }); snd.hit(10); snd.car(null);
  assert.equal(snd.probe().state, 'none');
  assert.equal(snd.toggleMute(), true); assert.equal(snd.setVolume(0.35), 0.4); assert.equal(snd.muted, false, 'raising the volume unmutes');
  assert.equal(createCitySound({ storage: store }).volume, 0.4, 'volume kept in localStorage');
  // a broken stored volume falls back to the default, not to silence; toggleMute works pulled off the object
  for (const bad of ['"loud"', 'null', '""']) { mem.set('gtw.sound', `{"volume":${bad}}`); assert.equal(createCitySound({ storage: store }).volume, 0.7, 'stored volume ' + bad); }
  mem.set('gtw.sound', '{"volume":0}'); assert.equal(createCitySound({ storage: store }).volume, 0, 'a stored 0 stays 0');
  const { toggleMute } = createCitySound({ storage: store }); assert.equal(toggleMute(), true, 'toggleMute without its object');
  lines.push(`sound: ${Object.keys(bufs).length} buffers synthesised, finite and deterministic; no context before a gesture`);
}
console.log(lines.join('\n'));
console.log('OK');

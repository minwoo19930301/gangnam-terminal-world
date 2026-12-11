// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/core/tod.js (makeWeather: rain and ground wetness that ease in and out, road grip from
// wetness). Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// The weather of this repo, separate from the time of day (js/daylight.js stays the master for the sun):
// 맑음, 비, 눈. Y cycles them. Every value eases on the caller's clock (update(dt)), so a switch is never a jump.
//   rain, snow  0..1  how hard it is falling now (about 6 s in, 5 s out)
//   wet         0..1  how wet the ground is (builds over about 25 s of rain, dries over a minute)
//   cover       0..1  how much snow lies on the ground (a minute to settle, a minute and a half to melt)
// Changes for this repo: snow and snow cover (the source has rain only), a shelter test against this repo's
// collision world (js/physics.js), and grip per place (a roof keeps the floor under it dry).
// No three.js import: node tests step it headless.

export const WEATHERS = ['clear', 'rain', 'snow'];
export const WEATHER_LABEL = { clear: '맑음', rain: '비', snow: '눈' };
// Road grip on a fully wet road and under full snow cover (1 = dry). The source used 0.85 for a soaked road;
// with this repo's braking (the front brakes run out of force before grip above about 0.75) that changed
// little, so lower: 0.65 stops a car from 60 km/h about 20 % later (tests/weather.mjs).
export const WET_GRIP = 0.65, SNOW_GRIP = 0.45;

const RAIN_IN = 6, RAIN_OUT = 5, WET_IN = 25, WET_OUT = 60, COVER_IN = 60, COVER_OUT = 90;
const ss = x => { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

export function createWeather(start = 'clear') {
  let t = 0;
  const ramp = v => ({ from: v, to: v, t0: -1e9, dur: 1 });
  const val = k => k.from + (k.to - k.from) * ss((t - k.t0) / k.dur);
  const go = (k, to, full, instant) => { const v = val(k); k.from = instant ? to : v; k.to = to; k.t0 = t; k.dur = Math.max(0.01, full * Math.abs(to - v) + 0.01); };
  const R = ramp(0), S = ramp(0), W = ramp(0), C = ramp(0);
  const w = {
    name: 'clear',
    get label() { return WEATHER_LABEL[w.name]; },
    get rain() { return val(R); },
    get snow() { return val(S); },
    get wet() { return val(W); },
    get cover() { return val(C); },
    // the sky's share of cloud and the extra haze, for js/daylight.js (scene.userData.weatherCloudiness / weatherHaze)
    get cloud() { return Math.min(1, Math.max(val(R), val(S) * 0.9)); },
    get haze() { return Math.max(val(R) * 0.55, val(S) * 0.75); },
    // road grip for a car: open road, or under a roof / underground (always dry)
    gripAt(shelter = 'open') {
      if (shelter === 'indoor' || shelter === 'under') return 1;
      return Math.max(SNOW_GRIP, 1 - (1 - WET_GRIP) * val(W) - (1 - SNOW_GRIP) * val(C));
    },
    set(name, { instant = false } = {}) {
      if (!WEATHERS.includes(name)) return false;
      go(R, name === 'rain' ? 1 : 0, name === 'rain' ? RAIN_IN : RAIN_OUT, instant);
      go(S, name === 'snow' ? 1 : 0, name === 'snow' ? RAIN_IN : RAIN_OUT, instant);
      // snow melting leaves the road wet; rain washes snow away
      go(W, name === 'rain' ? 1 : name === 'snow' ? Math.max(0, val(W) - 0.3) : 0, name === 'rain' ? WET_IN : WET_OUT, instant);
      go(C, name === 'snow' ? 1 : 0, name === 'snow' ? COVER_IN : name === 'rain' ? COVER_OUT / 3 : COVER_OUT, instant);
      w.name = name;
      return true;
    },
    next() { const n = WEATHERS[(WEATHERS.indexOf(w.name) + 1) % WEATHERS.length]; w.set(n); return n; },
    update(dt) { t += Math.max(0, Math.min(dt, 0.25)); },
  };
  if (start !== 'clear') w.set(start, { instant: true });
  return w;
}

// Where (x, y, z) stands against the sky. y is the local storey height of js/physics.js (not the camera's world y).
//   'under'   below the street (B1 and down)
//   'indoor'  inside a building: a place's zone with a ceiling over it (a roof garden with open sky stays outside)
//   'cover'   outside, but under a ceiling: a canopy, a deck, an elevated road
//   'open'    open sky
// zone: phys.zoneAt(...) for that point; outdoor: the place ids that are outdoor districts (js/areas.js OUTDOOR).
export function shelterAt(phys, x, y, z, zone, outdoor = new Set()) {
  if (y < -2) return 'under';
  const roof = phys.ceilingAbove(x, z, y + 0.5, y + 80) < Infinity;
  if (!roof) return 'open';
  return zone && zone.place && !outdoor.has(zone.place) ? 'indoor' : 'cover';
}

// Under a cover: how far the roof reaches from (x, z) in eight directions (east, then turning toward south: angle
// k * 45 degrees, dx = cos, dz = sin), in metres, out to 42 m (the far rain layer's reach). The falling drops inside
// that outline are hidden (./precip.js): under a deck the rain is seen beyond its edge, not under it.
const REACH_STEPS = [1.5, 3, 4.5, 6, 8, 10, 13, 16, 20, 25, 30, 36, 42];
export function coverReach(phys, x, y, z, out = new Float32Array(8)) {
  for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, dx = Math.cos(a), dz = Math.sin(a);
    let r = 0;
    for (const d of REACH_STEPS) { if (phys.ceilingAbove(x + dx * d, z + dz * d, y + 0.5, y + 80) < Infinity) r = d; else break; }
    out[k] = r;
  }
  return out;
}

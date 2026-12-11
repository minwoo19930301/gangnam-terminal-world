// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: the per-frame part of src/fx/rain.js (update: the weather's numbers into the drops, the ground's
// wetness and the sky). Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// The weather, put together: the state (./state.js), the falling rain or snow (./precip.js), the wet or snowy
// ground (js/kit.js `K._.ground`, a patch on the outdoor ground materials) and the sky's cloud and haze
// (js/daylight.js reads scene.userData.weatherCloudiness / weatherHaze; the sun stays daylight's).
import { createWeather } from './state.js';
import { createPrecipitation } from './precip.js';

export { WEATHERS, WEATHER_LABEL, shelterAt, coverReach } from './state.js';

export function createWeatherSystem({ THREE, scene, ground = null, start = 'clear' }) {
  const state = createWeather(start);
  const precip = createPrecipitation(THREE, scene);
  const q = x => Math.round(x * 100) / 100;   // the sky re-syncs only when these change
  // The wet and snowy ground is one set of uniforms for every outdoor-ground material, and the same paving
  // textures are used on indoor and underground floors: indoors and underground it eases to dry (the street
  // seen through a door goes dry too, the lesser fault).
  let outside = 1;
  // once a frame. shelter: where the viewer stands (state.js shelterAt); height: the canvas height in pixels;
  // reach: under a cover, the roof's reach in eight directions (state.js coverReach)
  function update(dt, { shelter = 'open', camera, height, reach = null }) {
    state.update(dt);
    precip.update(dt, { rain: state.rain, snow: state.snow, shelter, camera, height, reach });
    if (ground) {
      const want = shelter === 'indoor' || shelter === 'under' ? 0 : 1;
      outside += (want - outside) * Math.min(1, dt * 4);
      if (Math.abs(want - outside) < 0.01) outside = want;
      ground.wet.value = state.wet * outside; ground.cover.value = state.cover * outside;
      if (scene.fog) ground.sky.value.copy(scene.fog.color).multiplyScalar(0.9);
    }
    scene.userData.weatherCloudiness = q(state.cloud);
    scene.userData.weatherHaze = q(state.haze);
  }
  return { state, precip, update };
}

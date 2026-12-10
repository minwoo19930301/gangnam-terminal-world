# Agent guide (Claude / Codex)

First-person web reconstruction of the 고속터미널 area (Seoul) on real OpenStreetMap geometry. Static site (three.js r160 via CDN importmap, no build step), deployed to GitHub Pages.

- Read `docs/PLACE_API.md` before writing a place module. It defines the coordinate system (x=east, z=south, y=up, meters, origin = 고속터미널역, street level y=0, `K.LEVELS` for basements) and the whole `K` construction API.
- Real geometry: `data/osm.json` (footprints, roads, POIs, subway exits) and the maps `docs/overview.png`, `docs/overview-core.png`, `docs/overview-park.png` (same coordinates).
- Cross-module connections: `js/places/_junctions.js` (JUNCTIONS + WELLS). Honor every entry naming your module.
- Research notes per place: `data/research/<id>.json`.

Rules for a module task:
- Touch ONLY `js/places/<id>.js`, `data/research/<id>.json`, `shots/<id>/`. Never edit engine files (`js/kit.js`, `js/physics.js`, `js/city.js`, `js/main.js`, `js/textures.js`, `tests/*`). Report engine bugs in your final answer instead.
- Never `git commit` / push.
- Must pass: `node tests/smoke.mjs <id>` (prints OK). Also run it together with neighbours you connect to, e.g. `node tests/smoke.mjs gotomall shinsegae`.
- Look at your work: `node tests/shot.mjs --places <id> --city 0 --out shots/<id> --views "name:x,y,z,yawDeg,pitchDeg;…"` then open the PNGs (yaw 0 = north, 90 = west, 180 = south, 270 = east).
- All in-world text Korean (and brand names as written on real signs). Use real tenant/brand names from research.

## Driving engine (`js/drive/`)

Code adapted from GTA-Times-Square by Patrick Sun (MIT, `LICENSES/GTA-Times-Square-MIT.txt`). Every file there starts with that credit line; keep it.
- `physics.js` (bicycle tyre model, fixed 1/120 s step), `world.js` (cars collide with the same walls and floors as walking, through `phys.resolve` / `phys.support`), `specs.js`, `vehicle.js` (drawn with the fleet meshes of `js/fleet.js`), `chasecam.js`, `camera-collide.js`, `engine-sound.js` (WebAudio synthesis, no recordings), `index.js` (F in/out, controls, camera; `DRIVE_SPOTS` lists the parked drivable cars).
- Walking stays in `js/physics.js` `createPlayer`. Do not move walking into `js/drive/`.
- `car.pos.y` is the local storey height; add `relief(x, z)` only for the mesh and the camera.
- `physics.js`, `world.js`, `specs.js` import no three.js module, directly or through `js/fleet.js` (which takes THREE as an argument): `node tests/drive.mjs` steps them headless. Run it, and `node tests/drive-browser.mjs` (real page, real keys, screenshots in `shots/drive/`), after any change here.
- Do not bring weapons, police, phone control, the source's artwork, or the source's name into UI text or file names. The one exception is the licence file `LICENSES/GTA-Times-Square-MIT.txt`, which is named after the source on purpose. Artwork means the logos, title art, photographs, UI art and the Port Authority textures; the exceptions are the third-person model and its textures (CC0, `assets/characters/hero/`, provenance in its `CREDITS.md`) and the CMU motion capture data (credited in the README and `mocap-clips.js`).
- The car collides as 3 circles on its centre line plus 8 small ones at the corners and sides (`sideCircles` in `physics.js`); a body corner can overlap a building outline by up to about 0.15 m. `tests/drive.mjs` checks this.
- Districts: driving 25 m past an outdoor district edge reloads the page at the next district with the car carried over (`js/main.js` `driveAreaWatch`, sessionStorage `gtw.car`: pose, speed, `driving`; `drive.resume()` puts the player back in it after `route.start()`). The Y weather (`gtw.weather`) and the V view (`gtw.view`) are kept the same way; `?weather=` and `?view=` win. A kept third-person view is not restored in a building's own area (`in:`), which opens in first person; the stored choice is left alone and comes back on the street. A car is never driven into a building area. `driveWorldOptions` (`world.js`) gives the bounds (district + 200 m, inside the 220 m of street each page keeps, clamped to the OSM extent) and the outlines, whose corners on a carriageway are moved out to the kerb. `node tests/drive-districts.mjs` crosses 고속터미널 → 반포 on 신반포로; `node tests/drive-roads.mjs` drives every lane of the main roads and reports metres and stop points.
- Traffic reacts (`js/traffic-react.js`, no three.js import, `node tests/traffic-react.mjs`): `createTraffic` (`js/city-scene.js`) runs `reactCar` for the city cars within `REACT_R` (70 m) of the player only, before frustum culling. Boxes they stop for come from `trafficNear()` in `js/main.js` (the player's cars, with `patience`, and the walker on the street level). The near city cars go back to the drive world as boxes (`sys.setDynamic(traffic.near)`): a hit is reported with `tag: 'car'` and the car as `ref`, and `traffic.hit(ref)` stops it and makes it honk (`sound.horn`, synthesised in `js/sound/sounds.js`). Pedestrians get the player's cars in `pedestrians.update(…, cars)` and step aside or stop. `node tests/traffic-browser.mjs` checks it in the page (`shots/traffic/`).
- Place-module tasks still must not edit `js/drive/`.

## Weather and sound (`js/weather/`, `js/sound/`)

Also adapted from GTA-Times-Square (MIT), same credit line on every file.
- `js/weather/state.js`: 맑음 / 비 / 눈 (Y cycles; `?weather=rain|snow` starts there at full strength). Every value eases on the frame clock: rain and snow in ~6 s, wet ground ~25 s, snow cover ~60 s. No three.js import, so `node tests/weather.mjs` steps it headless. `shelterAt` sorts the viewer into open / cover / indoor / under from `phys.ceilingAbove`, the zone's place and `OUTDOOR`; `y` is the local storey height.
- `js/weather/precip.js`: one instanced draw per kind (rain streaks or snowflakes) in three layers that wrap round the camera; hidden indoors and underground, near layer hidden under a canopy. The page renders with `logarithmicDepthBuffer`, so any custom ShaderMaterial needs the `logdepthbuf_*` chunks or it fails the depth test against every surface (`tests/weather-browser.mjs` checks drops show below the horizon).
- `js/weather/index.js` feeds the ground uniforms (`K._.ground` in `js/kit.js`: wet darkening, puddle sheen, snow on up-facing outdoor paving; the material list is `WET_TEX` / `COVER_TEX`) and `scene.userData.weatherCloudiness` / `weatherHaze`, which `js/daylight.js` reads. The sun position stays `js/daylight.js`'s. Indoors and underground the ground uniforms ease to dry, because the same paving textures are used on indoor floors.
- Car grip: `drive.setGrip(weather.state.gripAt(shelter))` every frame, into `sys.grip` of `js/drive/physics.js`. `WET_GRIP` 0.65 and `SNOW_GRIP` 0.45; at 60 km/h the stop goes from about 10 m dry to 12 m wet and 16 m on snow (`tests/weather.mjs`).
- `js/sound/`: WebAudio synthesis only, no recordings. `city-sound.js` owns the one AudioContext, created in the first keydown or pointerdown (never before a gesture); the engine (`js/drive/engine-sound.js`) plugs into its `sfx` bus. Beds: city ambience and rain, muffled in the car, indoors and underground. One-shots: tyre squeal on handbrake or slides, crash scaled by the wall-hit speed (`onHit` of `createDriving`). K mutes (V was the mute key before the third-person view), [ ] sets the volume (kept in localStorage `gtw.sound`). No sound with `?shot`.
- After a change here run `node tests/weather.mjs` and `node tests/weather-browser.mjs` (screenshots in `shots/weather/`, frame time with clear, rain and snow).

## Player character (`js/character/`)

Adapted from GTA-Times-Square (MIT), same credit line on every file. The model is MakeHuman-based (CC0, `assets/characters/hero/`); the clips are CMU motion capture (`mocap-clips.js` keeps the trials and the acknowledgement, which the README repeats).
- V switches first person (the default) and third person (`setView` in `js/main.js`, `?view=3` at boot). The character modules and the ~6 MB model load on the first switch (dynamic `import()`), never at boot.
- Walking stays in `js/physics.js`: the character (`index.js` `createAvatar`) stands where the walker is, faces the way it moves and plays the clips by the walker's speed (`lead-pose.js`: loops, start, stop, turn on the spot, feet held on the ground). Nothing here moves the walker.
- No weapons, holds, aiming, guards, throws or props: `node tests/character.mjs` fails on such names in the code of `js/character/`.
- Its materials define `BANPO_RIGID` (the group is put at `relief(x, z)`; without it the terrain is added twice) and take a shared `fade` uniform: a hashed dissolve when getting in and out of the car (in third person F walks the character to `drive.doorSpot(car)` first). The walk (`boardStep`) is called off by any `player.teleport` (main.js wraps it: R, the map, a floor pick, the fall respawn), by V to first person, and when something else moves the walker more than 1 m; a wall on the way (`phys.resolve`) ends it at once and the character gets in from the door with the fade, as without the walk.
- The third-person boom is shortened when looking up so the camera stays 0.3 m above the floor; the view itself follows `player.pitch` up to its limit (down it stops at the boom's -1.1).
- Third-person camera: behind the right shoulder, pulled in front of walls by `js/drive/camera-collide.js`; shorter than 1 m the character is hidden. Shift sprints at 7 m/s in third person (11 m/s in first).
- After a change here run `node tests/character.mjs` and `node tests/character-browser.mjs` (screenshots in `shots/character/`).

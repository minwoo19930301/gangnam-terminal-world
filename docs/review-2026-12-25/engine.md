# Renderer and materials: review and design

Area: engine. Reviewed 25 Dec 2026, base commit 25d98217. No source file was changed. A working prototype is in
`shots/opus-1225/engine-lab/overlay/` (served over the repo by `lab.mjs`); `existing-files.patch` is its diff against the
existing files and `overlay/js/render/*.js` (500 lines) are the new ones.

## 1. Verdict

Seen from eye level, today's picture reads as flat card. Sun and shade look the same on a wall, people and furniture stand
on nothing, ceilings are one colour from edge to edge, and the noon sun lights basements through 6 m of ground.

The prototype fixes the daytime and indoor picture and costs less than today's picture does. The reason is one discovery:
**the logarithmic depth buffer is the most expensive thing in the renderer.** It writes `gl_FragDepth` in every fragment.
Replacing it with reversed depth (`EXT_clip_control`, 32-bit float target) gives the same image for about a third of the GPU
time, and that pays for shadows, ambient occlusion, materials and room light together.

Sunset improves a little. The night street barely improves: that work is still to be done (step 7).

## 2. Numbers

M4 Pro, 1512x900 at pixel ratio 2 (5.4 megapixels), real area pages. Outdoor rows with the time set to day; the three indoor rows come from a run on the live clock (night), with the last column of the two basements repeated by day. GPU timer query, 30th percentile, best
of 4 interleaved repeats. **The Mac was shared (load average 11 to 57), so absolute values are high and noisy; compare columns.**

| view (area) | log depth + MSAA, today's picture | reversed depth + MSAA, same picture | reversed depth, everything on |
|---|---|---|---|
| terminal street (out:core) | 32.6 ms (24 to 56 for the real canvas build) | 13.0 | 13.3 to 15.3 |
| bus stop (out:core) | 25.5 (21 to 34 real build) | 8.7 | 11.8 to 14.8 |
| terminal tower (out:core) | 35.2 | 9.1 | 11.4 |
| Hangang under the bridge (out:banpo) | 12.3 | 6.6 | 11.4 |
| Shinsegae B1 (in:shinsegae) | 20.5 | 5.7 | 10.4 to 11.8 |
| Gotomall B1 (in:gotomall+station) | 16.8 | 4.8 | 11.3 to 13.8 |
| JW 8F lounge (in:jwmarriott) | not read | 7.2 | 7.9 |

- "Everything on" with the log depth kept: 26 to 48 ms outdoors. Without reversed depth this plan does not reach 60 fps at full resolution.
- CPU time of the draw outdoors is 9 to 12 ms for 1,400 to 1,700 calls. Shadows add 65 to 105 calls a frame (cached tiles).
- Redrawing all three cached shadow tiles in one frame adds 2.6 to 5.8 ms GPU, about 5 ms CPU, about 1,000 calls. One tile a frame keeps that to a third.
- Low setting (no MSAA, no AO, shadows and tone only): 7.8 ms against 7.0 without anything on the terminal street. **Not measured on a phone.**
- `tests/perf.mjs` as written crashes (`Execution context was destroyed`): its views cross area edges and the page reloads. With `--query "area=all"`, 1280x720 at ratio 1: aerial 66 fps, street 95, terminal 55, mall 115, gbHall 83, ssgB1 70, jw8F 63 (ratio fell to .71), hangang 196.
- The live clock matters: an outdoor perf run at night has no sun pass. Set the time.

## 3. What was compared

- **Tone curve** (`tone.jpg`). AgX greys the shop signs, sky and red jumper badly. ACES darkens and shifts yellow signs. Khronos Neutral keeps the authored colours, but its toe oversaturates darks because it subtracts a 4 % specular base these materials do not have. Use Neutral **without the toe** (in the prototype).
- **Ambient occlusion.** Screen-space GTAO at half resolution, 3 slices x 5 steps, bilateral blur, radius .9 m near and 3.5 % of the distance far away. It works at both scales (shelf gaps, building massing). Baked vertex AO was not built: a kit wall is one quad with four vertices, so it has nowhere to store a contact gradient without splitting faces. That is reasoning, not a test.
- **Three's own shadow map** was not used: it redraws every caster each frame, one map per light, and the kit's merged tiles are 320 m wide. The prototype caches the static world.

## 4. Design

New folder `js/render/`:

1. `reverse-depth.js`: turns round `gl.depthFunc`, `clearDepth`, `polygonOffset` once on this context; infinite reversed projection on the camera; `adopt(camera)` for cloned cameras; `ortho(cam)` for shadow cameras. Returns null without the extension, then the log depth stays.
2. `post.js`: scene target (RGBA8, 4x MSAA, D32F depth texture), GTAO, composite. `isXRRenderTarget = true` with `internalFormat 'RGBA8'` keeps three's in-shader tone mapping and sRGB output, so the same programs serve canvas and target.
3. `sun-shadows.js`: one 4096 depth atlas, four 2048 tiles: 26 m, 105 m, 430 m static (redrawn when the eye passes the margin or the sun moves), 45 m moving things (each frame). One hardware-comparison sampler, 5x5 tent. Casters are proxies in two small scenes; `streetBatchView` culls their 384-triangle chunks against the sun's frustum.
   - Relief: receivers rebuild the world position from `vViewPosition`, which already has the lift. Casters keep the `BANPO_RIGID` define and three's patched `project_vertex`.
   - Indoors, tiles 0 and 3 look down from just under the ceiling and become the soft shadow of the ceiling lights; the sun stays in tiles 1 and 2 (sun through the JW curtains works).
4. `surfaces.js`: texture name to roughness, reflectance and relief; window rectangles of the painted facades from `facade-finishes.js` `sections`; sky mirror from the daylight module's own colours; sun highlight; relief from the brightness of the texel already fetched.
5. `night-lighting.js` gains a lamp field: every downward `emit` face the kit draws is splatted into a second one-byte 3D texture beside the room volume. Room light is then the same by day and night.
6. `index.js` **wraps `renderer.render`**. Main scene to canvas goes through the pipeline, everything else passes. No call site in `main.js` changes, and the tests that call `renderer.render(scene, camera)` see the final picture.

Pitfalls met, so nobody meets them twice: three's canvas always has an alpha channel, so the "ambient share" alpha must be 1 on the direct path; the comparison sampler needs a real depth texture before the first draw; `ambientLightColor` is declared after `#include <common>`; `roomLightMap` must stay one byte per cell (two tests read it).

## 5. Guard tests, run with the prototype on by default (`--gpu`)

Pass: static-batch, street-visibility, smoke gotomall+shinsegae, daylight, indoor-light, weather-browser, character-browser, people-browser, apartment-windows, apartment-views, shinsegae-atrium-ceiling, detail-visibility, river-water. (character, river-water, detail and the headless three ran on slightly earlier revisions of the prototype.)
Fail on the untouched base too, on this machine: shinsegae-deli-light ("dark display base changed"), shinsegae-escalator-light ("No visible steps at the 9F public landing"), drive-browser ("still driving", under heavy load).
Not run: the rest of the suite, including the ones that read `renderer.info` (deck-frame-pair, floor-addresses, gotomall-deck-views, shinsegae-market-entrance).

## 6. Known gaps in the prototype

- Parked cars, visitors and walkers cast only while they are in the camera's view (their batches are compacted to the frustum). Trees are already handled with a full copy.
- Any new detail group marks every tile stale; it should mark only the tiles its box touches.
- Sun colour is too yellow once it is 2.6 times stronger: noon asphalt turns brown.
- Bump and glass reflection are modest; the fake skyline in the mirror needs an eye-level check on Shinsegae's curtain wall.
- Indoor pages do not draw every neighbour, so sun could leak in where a roof is missing. Not seen, not searched for.
- `adaptResolution` changes the ratio in 8 to 25 % steps; each would reallocate about 220 MB of targets.
- Memory at 5.4 megapixels, computed: 87 MB colour + 87 MB depth multisampled, 44 MB resolved, 67 MB shadow atlas.
- Whether Safari and phones offer `EXT_clip_control` was not checked. The fallback is today's log depth with the low setting.

## 7. For the place builders

- `js/places/gotomall.js:479,482,485`: the mall's ceilings are unlit `MeshBasicMaterial`, so they get no shade, no lamps, no occlusion. With the room light they can become lit materials. `shinsegae.js` has 39 basic materials to go through the same way.
- Things that glow must use `emit`; they now light the room.
- Codex has not touched an engine file (checked with git diff). Its new shader hooks replace `#include <opaque_fragment>`, which still exists.

## 8. Pictures

`final-1.jpg`, `final-2.jpg` (day), `final-3.jpg` (sunset, night), `tone.jpg`, `t5.jpg` (log against reversed depth, identical), all under `shots/opus-1225/engine-lab/`. In `t6*` the "base" column is not production indoors at night; use `final/*-today.png`.

Reproduce: `node shots/opus-1225/engine-lab/lab.mjs shots --q rz=1 --time day --views "…" --variants 'opus={"shadow":1,"sun":2.6,"sky":0.7,"tone":"neutral","ao":1,"samples":4,"room":1,"surf":1}'`; `perf` instead of `shots` for the numbers; `--plain` for today's build.

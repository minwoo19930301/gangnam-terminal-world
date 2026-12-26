# People: review of Codex's work and the Opus plan

Written 2026-12-25 01:46. Codex was editing while I read. What I judged: crowd bake of 01:12 and `js/crowd.js` of 01:16; player characters up to render round c12 (01:41).
"Seen" = I opened the picture. "Measured" = read from the mesh files. Guesses are marked.

## Verdict

- **Crowd (6 models, walkers + visitors + driver): weak, and the thing people see most.** Codex rebuilt the clothes and tidied hems, collars, shoes and fringe, but kept the six old faces. Seen at 1 to 5 m they are still small heads on long necks, with sloping, over-wide shoulders and tube sleeves. The shirt, blouse, cardigan and suit now have the same ribbed knit cuffs and hem, so the suit reads as a cardigan. Two things got worse than base: shoulders are wider, and Sujin's thigh comes through her skirt when she walks.
- **Player characters 민준 and 지원: good. Keep Codex's version.** The new fringe, crew T-shirt, watch, loafers and trainers are clear improvements over base. Left to fix: dark stains on recoloured jackets, holes in 지원's back hair, plain block hands, balloon T-shirt sleeves.
- **Biggest chance for Opus:** the repo already holds two full VALID bodies (MIT). Only their heads are used today, for the player characters. Reposed and cut to the crowd's triangle budget they already look better than either crowd (`shots/opus-1225/people/valid-lod-full.png`).

## Measurements

Shoulder = widest point of the top, sleeves included, in the bind pose, divided by body height.

| Model | Base | Codex | VALID reposed (reference) |
| --- | --- | --- | --- |
| m01 shirt | .494 m = .276 | .522 m = .292 | male .278 (with puffed shoulders from simple skinning) |
| m02 knit | .502 = .284 | .527 = .297 | |
| m03 suit | .498 = .281 | .528 = .297 | |
| f01 cardigan | .472 = .265 | .503 = .281 | female .245 |
| f02 blouse | .429 = .241 | .482 = .271 | |
| f03 stripe | .479 = .272 | .491 = .278 | |

- Triangles near / far. Base: 8,437 to 8,858 / 2,290 to 2,355. Codex: 8,846 to 9,000 / 1,825 to 2,133. About 3,880 of the near ones are the face.
- The rig puts the shoulder joint at x = 0.19 m for everybody. VALID has 0.175 (male, 1.81 m tall) and 0.157 (female, 1.72 m tall). That is why the women look broad.
- Files: Codex bin 1,535,782 + atlas 599,347 bytes = 2.04 MiB. The test limit is 2.2 MiB. The atlas is unchanged from base.
- Seated visitors stand for 1.36 to 1.86 m tall people (4 places, 67 seated). Standing ones 1.58 to 1.84 m.
- Frame time: no usable result. The Mac was busy; the same page gave 9 to 16 ms on repeat runs. Measure again when it is quiet.

## Keep from Codex

1. All player character work: `js/character/crew.js`, `facings.js`, `accessories.js`, `fabrics.js`, `garments.js`, `hero.js`, `hero-mat.js`, `js/shopping/wardrobe.js`, `tools/blender_terminal_leads.py`, `tools/minjun_hair.py`, `tools/build_minjun.py`, the four GLB folders, `minjun.blend`, `jiwon.blend`. Copy only after Codex stops editing them, as one set.
2. Crowd shoes with a real sole, welt and laces (`shoe()` in `tools/blender_terminal_people.py`).
3. The closed one-piece tops: no more torn hems (base has jagged holes at every hem). Keep the construction idea and the topology test, not the shape.
4. `source/commuter-sculpts.bin.gz` and the 22-bone armature in the .blend: the crowd can be rebuilt without MPFB, which is not installed here.
5. The fringe cards fitted to the skull with cut tips in the shader. Good idea, but the tips are too coarse now (they look like saw teeth at 1 to 3 m).

## Problems

High
1. Sujin's thigh shows through the skirt in walk: seen in 6 of 8 phases from the front, in both levels, still visible at 22 m. Base shows only a speck in 1 of 8. `shots/opus-1225/people/skirt-codex-top-base-bottom.jpg`, `lod-near-14m.png`, `lod-far-22m.png`. Source: `skirt()` weights the cloth `hips = ramp(.62,.96,y)`, but the leg under it follows the thigh fully from y = .585 to .80.
2. Shoulders wider and more sloping than base (table). Source: `jacket()` / `sleeve()` ring sizes plus 4 smoothing passes on the sleeve crown.
3. Faces: the same six MPFB heads with millimetre changes. Same half-open mouth, same gaze, all young. `terminal-remodel/after/heads.png` against `before/heads.png`.
4. Every top has a knit cuff and hem, the suit too. `sleeve()` uses one cuff shape for all six.
5. Seated people are clones: one 4-frame clip, hands on thighs, for everyone. Nobody holds a phone, nobody has a suitcase, in a bus terminal. `codex-review/people-places/sit-9ho-B1.png`, `sit-gyeongbu-bay.png`. (Same in base.)
6. Gyeongbu hall: people sit the wrong way round, shins through the backrest. `js/places/gyeongbu.js:1713` (Codex :2154) calls `lperson(... {sit:true})` without `rotY`, so `kit.js:1006` picks a facing from the coordinates. Lines 1762, 1811, 2025 (Codex 2203, 2252, 2466) also leave out `rotY`; I did not look at those seats.

Medium
7. Level switch: the far mesh drops shirt collar, placket, pockets, suit lapels and laces, so the outfit changes at 24 to 25 m. `lod-near-14m.png` / `lod-far-14m.png`.
8. Light: the crowd is Lambert with fake highlights fixed to the camera, not to the sun. Skin, wool and leather answer light the same way. At night faces go flat brown (`row-night.png`).
9. Grey "ash" hair on young women (Yuri), because `streetLook` keeps `people-look.js`'s ash.
10. Player jackets: dark leather shading stays under light colours as dirt marks. `players/c9/m-upper-blouse.png`, `f-upper-coat.png`. (Same in base.)
11. 지원's back hair: see-through patches near the ends, new in Codex. `players/c9/f-rearNear.png`; base `leads-base/f-back.png` has none.
12. Player hands: palm is a block, no nails or knuckles. `players/c9/m-handsClose.png`.

Low
13. Seated size: `kit.js:1006` uses a signed `%`, so some seated adults are 1.36 m people.
14. AGENTS.md is out of date for people: it says December clothes, 18 models, 46/41 m switch, HERO_SCALE .977. The code has spring/autumn clothes, 6 models, 25/20 m, .962.
15. Codex's page failed once at 01:29 in `gyeongbu_east.js:1183` (parkingArrow); the next load a few minutes later was clean.

## Contracts that must not break

Bones (crowd, 22, in this order): 0 hips, 1 spine1, 2 spine2, 3 spine3, 4 neck, 5 head, 6 clavL, 7 upperarmL, 8 forearmL, 9 handL, 10 thighL, 11 shinL, 12 footL, 13 toeL, 14 clavR, 15 upperarmR, 16 forearmR, 17 handR, 18 thighR, 19 shinR, 20 footR, 21 toeR. Left is +x, up +y, forward +z, metres. Rest positions are `REST` in `js/character/rig.js`; never move them to fit a model. Fingers are rigid with the hand. The player characters use the same rig plus finger bones.

Motion: `people.bin` / `people-motion.bin`, 92 frames of 22 3x4 matrices. walk 0 + 24, idle 24 + 64, sit 88 + 4. `crowdAnim.x = start*100 + frames`, so a clip has under 100 frames. Seated visitors must carry exactly the sit clip's number (`tests/people-look.mjs`). `prepareCrowdRun` appends the run to the one shared bone texture.

Mesh file (`street-people.json` version 2 + `.bin`): position f32x3, normal i8x3, uv u16x2, role u8, skinIndex u8x4, skinWeight u8x4 (sum 255), index u16, each block 4-byte aligned, near and `far` per model. Bone index below 22, at least 19 used. Soles at y = -.0041 to .005. `height` within 1 cm of the top of both levels. `street-occlusion.bin`: one byte per vertex, model order, near then far; re-bake after every mesh change.

Roles: 0 face (vertex colour), 1 skin, 2 hair, 3 top, 4 legs, 5 shoes, 6 accent, 7 eyes, 8 backpack, 9 shopping bag (8 and 9 are added at load by `people-carry.js`). AGENTS.md calls 7 "bag"; that is true only for the old 18 models.

Role 0 packs sRGB and eyelid travel in the uv: word 1 = R*256+G, word 2 = B*256+(mm*16+128). Lids move less than -4 mm and more than +2 mm, within 14 mm of `eyeY`. Role 7: uv .5,.5 is the cornea centre, two per level, 57 to 69 mm apart, bone 5 only.

Atlas `street-people.png` 1344 x 1344, alpha cut at .43. Skin tiles are a sixth wide in the top row; the model order uses tiles 0,1,2,3,2,1 with v below 1/6. Hair is x < 1/3 (f01, f03 in fixed quadrants [1,0] and [0,1]), y 1/3 to 2/3. Cloth is the bottom third: tile 0 knit (cardigan, knit), 1 stripe, 2 woven. Cloth and hair are grey, .5 = the role's median, tinted by instance colour or palette. The block x 2/3 to 1, y 1/3 to 2/3 (448 x 448) is empty.

Shader input: 15 of 16 vertex attribute slots are used. One is left.

Cast: 6 models, 3 women, names seoul-m01, f01, m02, f02, m03, f03; styles shirt, cardigan, knit, blouse, suit, stripe. Model 0 is also the driver. Cardigan, knit and stripe tops are one connected surface with exactly 4 open edges. Suit shirt front |x| < .10. Trousers end below y 1.11, skirt hem above .5. Six different heads.

Budgets: near < 9,200 triangles and < 5,050 without face and eyes; far < 2,500 and < 1,900. bin + png < 2.2 MiB. 12 draws for the walkers.

Hands: grip and steering code uses fixed points (shopping bag at -.202,.785,.012; wheel grip at x = +-.201). Move the hands and those numbers must move too. Backpack straps are fitted to the shoulder height per style.

Defines: `STREET_FIGURE` always; `BANPO_RIGID` when the parent stands on the terrain; player also `HERO_FIGURE`.

Player characters: parts body, cloth, shoes, hair, eyes in 3 levels, plus brows and lashes; `blink` morph on body and lashes; mesh names and vertex order kept in the .blend files; 20,000 to 40,000 / < 9,000 / < 3,500 triangles; folder under 9 MB; credit line on every file in `js/character/`; no weapon words, and also not hold, grip, guard, support, aim, throw as identifiers.

## Opus plan, in order

1. **New bodies and heads from VALID.** New tool `tools/blender_opus_people.py`. Start from `shots/opus-1225/people/valid_probe.py`: it decodes, lowers the arms to our rest pose, and cuts to 3,700 (head) + 4,900 (body) triangles. The probe is only a test: neck gap, one eye misplaced, puffed shoulders. The real tool must cut the neck under the collar, use volume-preserving skinning when lowering the arms, map 84/114 joints to our 22, lengthen sleeves and shorts, and write vertex colours and lid travel from the `ReyeClose_h` / `LeyeClose_h` shapes. Make 3 men and 3 women from 2 heads by changing jaw, cheek, eye and nose shape and age. Give m03 and f01 a 45 to 60 year old face.
2. **Shoulders and arms.** Target .27 of height for men and .245 for women. Move the arm vertices 1.5 cm (men) and 2.5 cm (women) inward in the bind pose. The arm swings about the x axis, so an x offset does not disturb the swing. Leave the hands where they are.
3. **Skirt.** Give skirt and leg the same thigh weight at the same height, delete the hidden leg above y = .60, add 1.5 cm of ease in front.
4. **Six different cuts.** Knit rib only on knit, cardigan and stripe. Shirt and blouse: flat cuff, shirt tail. Suit: plain sleeve end with 2 to 3 cm of white shirt, back vent, notched lapel. Keep collar, lapel and placket in the far mesh.
5. **Seated and standing variety.** One bone texture per model, so 5 different seated poses without a new clip number: phone, crossed ankles, arms folded, leaning back, bag on lap. `prepareCrowdRun` then has to extend all textures.
6. **Suitcases and phones.** New `js/people-props.js`, one instanced draw each. Suitcase beside about a quarter of the visitors and behind some walkers.
7. **Light.** Stay with Lambert. Use the real sun direction for skin sheen, leather and hair; soft edge light for wool; slight red at the shadow edge on skin.
8. **Benches.** Give `rotY` in `gyeongbu.js`. This belongs to the Gyeongbu builder.
9. **Player characters, after Codex stops.** Remove the leather stains for recoloured jackets, close 지원's back hair, shape hands and nails, narrow the T-shirt sleeves.

## Checked

- Codex's folder, headless: seoul-wardrobe, commuter-detail, people-look, character, visitor-view, crowd-reaction, visitor-reaction all pass. They do not catch the skirt or the shoulders.
- Rebuilding the player characters works with the installed Blender 4.5.11 (HERO.md asks for 5.2): two styles in 12 seconds, GLB sizes equal to the shipped ones.
- MPFB is not installed. The base crowd pipeline (`blender_banpo_commuters.py`) cannot run here.

## Not checked

People at the ticket gates themselves, the driver in the car, the crowd running, phone or tablet speed.

## Downloads that would help (not downloaded)

Repo c-frame/valid-avatars-glb at commit c4719df7, licence MIT, folder `avatars/Asian/`:
Asian_M_2_Casual.glb 1.90 MB, Asian_M_3_Busi.glb 1.75 MB, Asian_F_2_Casual.glb 2.47 MB, Asian_F_3_Busi.glb 2.10 MB. Total 8.2 MB. They would give six real faces instead of two altered ones. The user has to approve this.

## Tools left for the builders

Side-by-side sheets are in the same folder: `crowd-*.jpg`, `visitors-*.jpg`, `leads-*.jpg`, `skirt-*.jpg`.

In `shots/opus-1225/people/`: `crowd_shots.mjs <repo> <out> [names]` (six models in a row: front, walk, sit, rear, night, close-ups, near against far, skirt in 8 phases), `lead_shots.mjs <repo> <out>`, `measure.py <people folder>`, `valid_probe.py`, `perf_split.mjs`, `list_people.mjs` (positions of all visitors).

## Comparison views

`node tests/shot.mjs --gpu --places station,centralcity,gyeongbu,gotomall --city 0 --out <dir> --views "hall-row:78.9,0.01,-51.9,-159,-4;hall-face:79.5,0.01,-50.7,-144,-4;hall-seats:73.5,0,-49.5,-60,-14;hall-seats-back:76.2,0,-47.6,0,-6;bay-sofa:145.65,0.02,-87.3,-159,-6;line9-bench:16.05,-6,-126.5,-151,-6;transfer-suit:-66,-10.99,-74.1,23,-4;transfer-belt:-66,-10.97,-76.4,180,-4"`

Visitors keep their positions, but which model and outfit stands where changed between two loads of the same base version. Compare models with `crowd_shots.mjs`, and use these views for pose, scale and light in the real rooms.

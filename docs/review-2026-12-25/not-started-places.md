# shinsegae, jwmarriott, famille, newcore, banpo_shoppingtown

Base commit 25d98217, looked at on 2026-12-25 between 01:25 and 02:20. Pictures are under `shots/opus-1225/before-places/`.

**Correction to the brief.** Codex HAS started `famille` (about 01:30 to 01:55): `famille.js`, `famille_atrium.js`, `famille_atrium_art.js`, `famille_dining_a.js`, `famille_gate1_*.js` and nine new `_famille*.js` files. The other four places had no Codex change at 02:10. Check `git status` in its folder again before building.

## How this was checked

- All 91 "before" renders of the five places, then 180+ extra eye-level views. `shots/opus-1225/tools/vantage.mjs` builds a place headless with the real kit, floods the floor a visitor can reach, picks the longest sight lines and counts triangles, signs and people per floor. Tables: `reports/data/<place>-floors.json`, viewpoints: `reports/data/<place>-views.txt`.
- `tests/shot.mjs` is not a fair judge of indoor views. It applies the street terrain (hotel floors look wavy) and leaves the neighbour out. Indoor findings were confirmed on the real address with `shots/opus-1225/tools/live.mjs`:
  `node shots/opus-1225/tools/live.mjs <place> <outDir> "name:x,y,z,yaw,pitch;..." day|night`
- Two apparent bugs turned out to be bad viewpoints and are NOT findings: cars hovering over Sapyeong-daero (camera was under the raised garden road) and the roofless hotel B2 (camera was in a sealed back-of-house block).

## Ranking, worst first

Triangles per m2 and people are for the whole floor with all detail loaded. "Blank" is the share of 12 px picture blocks with almost no variation, mean of the live views (minimap excluded). It is a rough aid: a patterned ceiling lowers it.

| # | Place and floor | m2 reachable | tri/m2 | people | blank | What a visitor sees |
|---|---|---|---|---|---|---|
| 1 | jwmarriott 3F, 4F, 5F north edge | 2,765 / 1,864 / 3,142 | 37 / 35 / 43 | 26 / 25 / 30 | 85 / 62 / 56 % | No wall: gutted department store and open sky |
| 2 | famille decks 1F, 2F, 3F east wing | up to 2,878 | 1.4 on 3F | 0 | 80 to 90 % | Dark slab, no column, beam or car |
| 3 | jwmarriott 10F, 11F | 1,031 each | 3.5 / 3.2 | 0 | 84 % | Empty floor plate, one colour, no ceiling fixture |
| 4 | newcore 2F, 3F, 4F, 5F, halls 1 and 2 | 12,256 total | 9.5 to 15 | 2 in total | 43 to 55 % | Eight copies of one floor, no shoppers |
| 5 | jwmarriott B3 pool, B4 gym | 3,342 / 3,593 | 16 / 60 | 10 / 43 | 33 / 40 % | Office ceiling over a pool, box machines |
| 6 | newcore 1F, halls 1 and 2 | 6,938 with hall 3 and parking | 59 | 32 | 33 % | Hall about 12 m deep with nothing in it |
| 7 | newcore parking block, 옥상 | 808 a level, 1,565 roof | 33, roof 0.6 | 0 | 80 % | Green plate, 3 or 4 cars, no wheel stops or signs |
| 8 | famille 4F garden | 2,960 | 8 | 3 | 29 % | 200 m of paving, two brown boxes, no bench or planter |
| 9 | jwmarriott 12F to 32F | 291 a floor | 2.4 to 9.7 | 0 or 1 | 45 % | Office ceiling in a hotel corridor, bare lift hall |
| 10 | shinsegae 3F to 7F, 9F, 10F | 6,189 to 8,275 | 224 to 332 | 206 to 321 | 48 to 64 % | Well stocked, but blank grey backs and block clothes |
| 11 | banpo_shoppingtown lobbies 1F to 5F | 300+ per lobby, 8 blocks | (whole floor 68 to 306) | 1 per lobby | 55 to 60 % | Same bare lobby 40 times |
| 12 | jwmarriott 1F lobby west and north | 1,648 | 132 | 2 | 67 % | Bare street ground in the lift hall |
| 13 | jwmarriott 33F, 6F | 446 / 960 | 2 / 47 | 0 / 18 | 26 / 91 % | Two sofas in a double-height room |

Good already, keep: shinsegae B1 food hall and 1F centre, newcore B1, jwmarriott Tamayura, 8F lounge, 9F lounge, hotel arrival lattice, Shoppingtown B1 corridors, all street fronts of Shoppingtown and newcore.

## Faults with evidence

### jwmarriott
1. **Missing party wall.** On `#/jwmarriott` the store walls that close the hotel's north side exist for collision but are not drawn. Standing at (-15, 16.5, 100.4) yaw 21 you see the store's inside and the night sky (`before-places/jw-4F-edge.png`, `live-jw/4F_16.5_0.png`). Collision was measured at 17 points across 64 m on each floor and holds, so nobody falls. Headless with the hotel alone the edge is an open 12 to 21 m drop. The line runs from (-54.69, 111.61) to (7.38, 87.74), local v = 0. Slabs start at v 0 (`jwmarriott.js:586`), no wall is built there.
2. **Street ground as lobby floor.** A pick at (-29.2, 139.0) hits the city ground at y -0.04. The `jwHoney` floor (`jwmarriott.js:1107`) has a hole for the lift core, u' -21.3..-14.6, v 24.2..39.5, that nothing fills. Visible in `live-jw/1F_0_2.png` and before/jwmarriott/001.
3. **10F, 11F** (`floors9to11`, line 2242 on) build two partitions and one 0.42 m sign. The comment says "Unphotographed offices stay undecorated".
4. **B3, B4** (`basements`, line 2505 on). Texture `ceiling` prints lamps and grilles every 2.4 m, and `LIGHTS` adds glowing panels on another grid over them. Treadmills are three boxes and a blue block (`live-jw/B4_-21_1.png`).
5. **Flavors 2F chairs** are stepped upright blocks and fill the foreground (`live-jw/2F_6_1.png`).
6. **Guest corridors**: 21 floors, the same `ceiling` texture as an office, blank lift-hall wall.

### newcore
1. `upperSalesFloor` (line 1404) builds all eight upper floors: same two rows, same 3.58 m side piers, same beige floor, two people in total, both on 5F.
2. Shops are about 15 x 8.6 m with five to seven thin fixtures. The side piers are plain full-depth blocks (`live-newcore/4F_14.2_0.png`).
3. The printed ceiling lamps do not line up with the emissive panels at `y + 3.8` (build loop, line 1683). They read as loose yellow boards.
4. 1F `retail` (line 800): all furniture is within v < 12.5 or at v = W - 6.5. In between, 10 to 25 m of open tile (`live-newcore/1F_0_0.png` to `_3`).
5. Hall 2's side wall to 잠원로 is one flat plane, 44 m deep and 23 m high (`ext-nc/nc2_along.png`).

### famille
1. East decks (`buildDeck`, line 601 to 640). The wedge between s 104.85 and 196 has slabs and dark walls only: posts at the edge, no interior column, no cars (`live-famille/3F_8.9_1.png`).
2. Garden 4F: only the 랑데자뷰 and 텍사스데브라질 shells near s 52 to 88. Nothing from s 90 to 196 (`live-famille/4F_12.5_2.png`).
3. The shopping halls are fine in the base and better in Codex's version.

### shinsegae
1. Shop walls stop at 3.4 m (`H = Math.min(3.4, clearH(id))`, lines 8849 and 8920) under a 4.2 m ceiling. Every partition ends 0.8 m short, so the floor reads as an exhibition hall with loose boards.
2. Partition backs facing the aisle are plain `0xe7e1d6` on both sides with no base, joint, poster or lightbox (3F_11.8_1..3, 4F_16.6_2, 6F_26.2_1, 7F_31_2, 9F_40.6_3).
3. `garment` (line 11887) makes a coat from about 8 boxes, `mannequin` (line 11920) from 10. Up close they are stepped blocks (`live-shinsegae/5F_21.4_0.png`).
4. The ceiling is one cream plane (`ssg_ceil`, emissive) with small downlights at 6 m on most floors (the 4F shoe hall and 8F have their own).
5. Cost is already high: 5.0 to 6.0 M triangles and 1,114 to 1,192 draw calls on 6F to 10F in the live page. Newcore upper floors are at 0.3 to 0.9 M and 121 to 275 calls. So shinsegae must SWAP geometry, the others may ADD.
6. Street side: thin light dashes along the floor lines of the east wall (`ext3/ssg_east2.png`). Guess: T-junction cracks where terrain cuts split stacked wall quads differently.

### banpo_shoppingtown
1. Every lobby is one bare tiled room with a stair, a lift box, a red extinguisher and one person (`live-banpo_shoppingtown/1F_0_2`, `2F_4_3`, `3F_7.5_2`, `4F_11_3`, `5F_14.5_1`).
2. 2F to 5F rooms without a named tenant become `classroom` (3F of a block with a listed clinic becomes `clinic`): same blackboard, desks and wood floor on every floor, though 3F is listed as clinics and offices and 5F as offices (`kind` fallback, line 1544).
3. Corridor posters overlap each other (before/001 and /011) and blur at 1 m.

### All five
- By day, rooms are lit by the outdoor sun without shadow, so one wall is grey and the opposite beige. A trial that swaps in room light where `roomAt` is above 0 evened out corridors but did not cure bareness (`v-light.jpg`, `PATCH=indoor` in `live.mjs`, source untouched). `shots/opus-1225/engine-lab` looks like another reviewer's work on this: use that result.
- `K.sign` text blurs at arm's length where no `pxPerM` is given.

## Codex's famille, what to keep

Pairs: `codex-review/famille-pair.jpg` (left base, right Codex).
- Keep: gallery shopfronts replacing black shutters, the planted trees and lamp posts, the café tables and lit rails of the round court, `_familleCraft.js` (`bayFrame`, trim materials).
- Weak: the walnut FOURB panels hide the clock base head-on. Decks, garden and 2F dining are pixel-alike with the base, so they are free for us.

## Plan

New shared file `js/places/_opusFloorKit.js`, taking the caller's local frame `P(u,v)` and angle, no import of a place module. Builders:
- `shellWall({a,b,y0,y1,style})`: 0.12 m base, panel joints at 1.2 m, 0.06 m top shadow gap, optional lightbox or poster every 4.8 m.
- `bulkhead({a,b,y0,y1})`: soffit from a shop wall top to the ceiling with a light slot.
- `ceilingZone({poly,y,style:'troffer'|'coffer'|'plank'|'baffle'|'pool'})`: plain board plus real fixtures on one grid. Never the printed `ceiling` texture.
- `garmentRail`, `foldTable`, `mannequin`: lofted low-poly shapes, 120 triangles a garment at most, instanced, colour per instance, `stationaryInstances:true`.
- `parkingDeck({P,s0,s1,v0,v1,y,h})`: 0.7 m columns at 8 m with yellow-black guards, 0.5 m beams, bays 2.5 x 5.0 m, wheel stops, 60 % cars, tube lights, pipe run, column numbers, arrows.
- `stairLobby({...})`: directory, notice board, mailboxes, bench, vending machine, plants, umbrella stand, door mat.
- `shoppers(list)`: `K.person` with stated heading, 1 per 40 to 60 m2, clear of doors and aisles' centre line.

Steps, best gain per effort first:

1. **jwmarriott wall and lift-hall floor.** In `build` after the slabs: opaque wall on v = 0.1, u -33.25..33.25, y 11.5..16.2, 16.5..20.7, 21..25.7, walnut panel and art on the hotel side, `solid:false` because collision exists. Fill the 1F hole with honed stone at y 0.009, corners (-34.88, 129.82) and (-23.14, 141.69), leaving the lift car clear.
2. **newcore 2F to 5F.** Rewrite `upperSalesFloor`: four floor characters (2F pale stone and brass, 3F mint and birch, 4F Modern House timber gondolas and rugs, 5F dining and golf), shop depth split by mid gondolas, `ceilingZone` with a dropped aisle band at 3.6 m, pier faces as lit windows, 45 people a floor and hall. Keep `upperBays`, contacts, Ashley, Oksoban, Yucheon, AK and Adidas rooms.
3. **famille decks and garden, newcore parking, 3관 roof.** One `parkingDeck`. famille: s 107..194, v 2..24, y 0, 5, 9. World corners of the wedge (165.6, 97.5), (215.0, 73.0), (258.4, 79.4), (218.5, 89.1). Keep the ramp wells and the s 178..182 drive clear. Garden: planters and benches at s 92..190, v 4..13 every 12 m, pergola near s 120, string lights, 25 people.
4. **shinsegae 2F to 10F shell.** `buildShopPartitions` and `buildUpperCell`: `bulkhead` over every partition, `shellWall` on every back over 2.5 m long, `ceilingZone` by floor. Swap `garment`, `rail`, `mannequin`. Triangle count per floor must not rise.
5. **jwmarriott 10F, 11F, 12F to 32F, 33F.** Office: west strip (-28.75, 108.17) to (1.72, 151.73) with 8 desk clusters, glazed meeting rooms in the two east rooms, plank ceiling. Corridor template: coffer ceiling with cove, door recesses, sconces, carpet border, lift-hall console, mirror and chairs. 33F: rug, dining set, kitchen wall, drapes.
6. **jwmarriott B3, B4.** Pool ceiling as slatted timber with a lit water-shaped cove, tiled piers, basin coping and gutter, 14 loungers, glazed sauna fronts. Gym: three machine meshes (treadmill, bike, cable tower) of 600 to 900 triangles, instanced, mirrors, rubber floor joints, dark baffle ceiling.
7. **newcore 1F.** Cosmetic and accessory islands in the open band v 14..W-9, 4 m columns with lightboxes, coffer ceiling, doormats, 60 people a hall.
8. **banpo_shoppingtown.** `stairLobby` in one place in the block loop gives 48 lobbies, varied by n and f. Change the `kind` fallback: 3F clinic or office, 5F office or study room, two finishes each. Separate the overlapping posters.
9. **jwmarriott 1F, 2F to 6F.** Curved Flavors chair (extend `assets/models/margaux-chair`), lobby seating and planters at u -28..-18, v 8..22, plank ceiling in 3F to 5F foyers.
10. **shinsegae and newcore street sides.** Close the hairlines (engine owner: snap shared wall edges to the same terrain cuts). Relief pilasters and vents on the newcore hall 2 side wall and the shinsegae east wall.

Checks for each: `node tests/smoke.mjs <id>`, `node tests/walk.mjs <id>`, `vantage.mjs <id>` (reach must not fall more than 3 %, people and tri/m2 up where planned), `live.mjs` day and night at the same viewpoints. Newcore also `tests/newcore-transfers.mjs`. shinsegae also `tests/shinsegae-display-streaming.mjs`, `shinsegae-lift-landings.mjs`, `shinsegae-upper-stock-visibility.mjs`. jwmarriott also `tests/jw-fixture-streaming.mjs`, `jw-garden-boundary.mjs`. famille also `tests/famille-grade.mjs`, `famille-hotel.mjs`.

Base smoke of newcore, jwmarriott, famille, banpo_shoppingtown together: OK.

## Not checked
- Every one of the 21 guest floors by eye (12F, 20F, 32F only), inside the closed guest rooms, shinsegae 8F and 10F at night, interiors at night in general.
- Real photographs of the floors that are planned as estimates (hotel 10F, 11F, newcore upper shops). Mark those as estimates in `data/research/<id>.json`.
- No download is needed. Existing GLBs in `assets/models/shopping-goods` are detailed product models and too heavy for full racks.

# Outdoor places and city fabric: review and Opus remodel plan

Reviewed 2026-12-25, 01:25 to about 02:00 KST. Base = commit 25d98217.
Pictures are under `shots/opus-1225/outdoor/`.
"Seen" = I opened the picture. "Measured" = counted from the repo data. "Guess" is marked.

## 0. Three things that change the task

1. **The "before" pictures of these places are mostly not what a visitor sees.** They were taken with `--city 0`, so the grey
   nothing in `streets/000,001,008`, `onebailey/007`, `banwon/005`, `hangang/006` is the missing city, not the model.
   I rendered about 90 street-level views on the live page instead.
2. **`tests/shot.mjs` shows different buildings from the live page.** In screenshot mode `js/main.js:186` leaves out the building models
   of `assets/re/`; a visitor gets those for 343 of the 859 buildings in the three outdoor districts (95 core, 83 jamwon,
   165 banpo). Compare `sheets/shotmode.jpg` with `live-core/gomurae8.png`. Judge streets with the live renderer:
   `node shots/opus-1225/outdoor/live_outdoor.mjs <repo root> out:core|out:jamwon|out:banpo <out dir> "<views>" day|night ["&peds=1"]`
   (walkers are off by default in an automated browser; add `&peds=1`).
3. **Codex HAS started one of my places.** `js/places/gyeongbu_east.js` is rewritten (+1460 / -416 lines; its render folders are dated 01:22 to 01:41).
   At the time of my last check the other files of this area were untouched by Codex: city-scene, streetscape, street-materials,
   facade-finishes, blender-buildings, streets, hangang, jamwon_hangang, onebailey, lebon, banwon, kit, main, street-shade, textures.

## 1. Verdict

The two main roads are good: 신반포로 and 사평대로 have real kerbs, granite pavers, worn asphalt, tree pits and readable road paint
(`live-core4/kerb_near.png`). One step off them the world falls apart. Every side street is an asphalt strip with a white line laid on
an endless flat grey sheet that runs straight into the walls. Buildings under 30 m are one repeated window texture down to the
ground, with no door, shop or step anywhere. The park lawns are a single dark green with a blurred dot texture and knife-cut edges.
At night every non-apartment building outside the detailed places is black. All of this is fixable with a few shared generators,
because the same defects repeat over about 15 km of streets.

## 2. Ranking, most false first (from eye level)

| # | What | Where seen (x,y,z,yaw) | Measured |
|---|---|---|---|
| 1 | Bare ground sheet between road and wall | 420,0,396,156 · 490,0,-862,17 · -1086,0,600,-110 · 60,0,-520,150 · 900,0,-1500,200 | One `concrete` 256 px dot texture, `js/main.js:309` and the precinct fill `js/city-scene.js:263`. No joints, no variation. The residential and commercial precinct polygons that use such a fill cover 187 ha (before their green parts) |
| 2 | Side streets have no kerb, pavement, lamp, tree, drain | 468,0,-673,26 · 420,0,396,156 · -909,0,95,27 | City-drawn (not claimed): residential 10.6 km, tertiary 4.8 km, secondary 1.3 km. `streetside()` runs only for MAJOR roads (`city-scene.js:525`), and even there draws trees and lamps but no kerb (`live-core/scj_s.png`) |
| 3 | Buildings without a ground floor | 508,0,500,0 · 470,0,430,270 · -560,0,600,150 · -700,0,610,180 | Catalogue `buildings.json.gz`: 740 city buildings, 81,526 triangles in all, median 66 each, 5 wall textures. 263 non-apartment generic buildings; 168 stand within 8 m of a road with 327 street edges = 4,973 m of frontage |
| 4 | Those buildings are black at night | 420,0,396,156 night · 586,0,308,-167 night | `lightApartmentWindows` is applied to the `apt` texture only (`js/kit.js:70,86`) |
| 5 | Lawns: one saturated green, hard polygon edges | -350,0,-860,300 · 60,0,-520,150 · 640,0,-330,250 | 256 px, 6,000 dots, 5 m repeat (`js/textures.js` grass). Estate greens were traced from 10 m Sentinel-2 pixels (`data/research/parcel-cover.md`), hence the staircase outlines |
| 6 | Bare grey hillside over 사평대로 | 225,0,160,-63 · 260,0,140,200 | Terrain rises from 6.5 m (225,160) to 17.8 m (300,190); nothing is on it, and with walkers on, people climb it |
| 7 | Long grey slab walls beside 신반포로16길 | -790,0,432,-158 | OSM footway bridges 1081744954 and 1232132155, 178 m each. The straight deck line runs over a dip (terrain -2.1 m at -790,432; -0.1 and +3.1 at the ends). Side skirt 2.1 m, stretched texture (`city-scene.js` ribbon, elevated branch, about line 648) |
| 8 | Riverfront: huge bare plaza, plain bank | -560,0,-720,20 · -800,0,-690,70 · -700,0,-760,330 | 달빛광장 = 1 m squares in four near-equal tans, joints 2 px (`hangang.js:69`). The bank between plaza and water is a flat 0xa89e8b concrete strip (`hangang.js:286`). Lower deck of 잠수교 plain concrete |
| 9 | Lollipop trees and ball hedges | -156,0,-391,289 · -150,0,-370,150 · 260,0,-1560,330 | `K.dome` ellipsoids: `banwon.js:394,438,439,447,456,461`; `jamwon_hangang.js:484,491,595,1113`, shrubs 350,354 |
| 10 | Yard coaches are eight-sided boxes | 362,0,-26,40 · 395,0,-45,330 | `drawCoach` in `gyeongbu_east.js` (after line 1050). Codex left `buildYardEdge` byte-for-byte as it was |
| 11 | Paving laid over a traffic lane | -994,0,227,108 | City footway ribbon at y .05 lies on the south lane of 신반포로 west of the 반포 estate for as far as one can see |
| 12 | 반포천 looks like a swimming pool | -1086,0,600,-110 | `water` texture #3d6f94-#4f83a8 (`city-scene.js:320`), flat, straight concrete-coloured banks |
| 13 | Trees close up | 505,0,-299,-70 | 260 triangles near, 32 far; trunk an 8-sided dark tube without root flare or bark relief. Fine from 15 m on |
| 14 | Road sign faces the wrong traffic, black back | 225,0,160,-63 (back) · 262,0,126,117 (front) | `guide(235,137,PI/2+.46,['↑ 강남역','서초IC · 경부고속도로'])`, `streets.js:1289`. It faces east-north-east, so westbound drivers read "straight on for 강남역", which lies east. Every `guide()` has a plain black back |
| 15 | Empty upper floors in 르본 | lebon/000,002,007,008 | several office floors hold one slab table in a 40 m room |
| 16 | 세빛섬 interiors with office ceiling and faceted plants | hangang/001,003,004 | One `ceiling` tile texture over a glass hall; planters from 3-ring domes |

Not a defect of mine but seen: the back wall of 뉴코아 at 200,0,-420,0 is a blank beige sheet with stray grey dashes (belongs to newcore).

Horizon and sky are acceptable: the procedural clouds and the 남산 silhouette read well. The weak part is the row of flat dark
prisms on the north bank seen from 700,0,-2100,40 (fog does not reach them).

## 3. Codex work in this area

`gyeongbu_east.js` (seen in Codex's own renders `shots/gyeongbu_east/hall4`, `deck2`, and in my live render of its folder,
`codex-review/outdoor/sheet-gbe.jpg`):
- 데블스도어: arched windows, riveted steel door, copper kettles, lit bottle wall, trusses. A clear step up from base. Keep.
- Parking decks: ribbed deck soffit, epoxy floor, coloured columns with hazard bands, sprinkler pipes, level signs. Keep.
- North front (364.9,0,-20.1,204): nodes and gussets on the truss, lit decks behind. Better than base. Keep.
- Yard edge (hedge, plane trees, coaches): unchanged. That is ours to do.
- Weakness: the roof volume above the front is a large plain black box (seen at 364.9,0,-20.1,204 and 330,0,-10,250).

Take the file once Codex has stopped editing it, then patch only `buildYardEdge` and the roof fascia.

## 4. Plan for the Opus builders

Order = visual gain per effort. New code goes into new files so that `city-scene.js` receives short calls only.

### A. Ground skin (largest gain, no geometry)
Files: `js/kit.js` (groundMask, GROUND_COLOR), `js/textures.js` painters `concrete`/`grass` stay as fallbacks,
new `js/city-ground.js`, `js/main.js:309`, `js/city-scene.js:252-266`.
- Register `city-ground` (512 px, 4.8 m) and use it for `drawGround` and for the residential and commercial precinct fill. Add the name to WET_TEX .75 and COVER_TEX .9
  or rain and snow stop working on it. Do not alter `concrete` itself: indoor floors and walls use it.
- Give `groundMask` two more masks, `lotMask` (city-ground) and `lawnMask` (grass). In GROUND_COLOR use the existing `gNoise` in world metres:
  - lot: tone per 9-14 m lot cell (hash, +-9 %), 20x10 cm interlocking block joints fading out beyond 18 m, dark drip and tyre stains at .06 and .31 per metre,
    and use the street-shade B channel (already "edge grime") to darken the last 1.2 m before a wall.
  - lawn: mix three greens (0x5d7a3c, 0x74884a, 0x8f9159) at .045, .23 and 1.7 per metre; worn straw patches where noise > .72; mean brightness +15 %, saturation -30 %.
- In `street-shade.js` draw each building outline as a 2.4 m soft stroke into channel B (same canvas, no new lookup). This gives the missing contact shade under every wall.
Check: gomurae8, jw4, newcore_n, lawn_bp, day, night, `?weather=rain`. No visible 5 m repeat, no change in calls or triangles.

### B. Street edges for side roads
New `js/street-edges.js`, called once after the road loop (`city-scene.js:529`).
- For each non-claimed, non-elevated car road of `residential|tertiary|unclassified|secondary|*_link` with width >= 6: both sides, pieces of at most 7 m.
  Pavement 1.8 m (width 7), 2.4 m (10), 3.2 m (14+), top y .15, material `streets-pavers`; kerb with the existing `kerbDetail(K,a,b,side,.04,.15)`.
- Clip with `cutSurface` against: other car-road ribbons, building outlines (pad .05), `wells`, place cuts, claimed roads + 4.2 m.
  Where less than 1.0 m of width is left before a wall, draw no pavement: a 40 cm L-gutter strip (concrete, y .035) and let the lot paving meet it.
- Drop the kerb to 1 cm over the 2 m next to each zebra and side-road mouth, tactile strip .6 m deep, 30 cm back from the carriageway
  (30 cm set-back and 1 cm maximum step are in Seoul's paving manual, see sources).
- Asphalt side road width <= 7 with buildings close on both sides (서초중앙로31길, 서래마을): remove the double yellow line; leave edge lines only. (Guess: such lanes normally have no centre line.)
- Furniture on a 28 m rhythm, alternate sides, through `streetscape.lamp` and `streetscape.tree` so `street-edits.js` still applies; storm drain every 24 m (`streets-grate`), manhole every 59 m with `roadCover`,
  bollards at corners, one instanced utility pole with transformer and 3 sagging lines per 35 m only in the two lane areas above.
- Collision: `K.slab(..., walk)` or `phys.addSurface` at .15 like streets.js does. No wall for the kerb.
- Drop footway ribbons (`footway`, not crossing) wherever their centre lies on a car road or on the new pavement: this also cures item 11.
- Order matters: `fillTrees`/`streetside` use `rnd()`. Use a separate `K.rand(...)` so existing trees and parked cars stay where they are.
Check: sb33, gomurae8, sbp15, scj_s, sbp_w; `node tests/drive-roads.mjs`, `terrain-regressions`, `sedan-curb`, `traffic-islands`, `ground-coverage`, `parcel-cover`.
Budget: about 33 km of edge = 4,800 pieces before clipping, under 60k triangles for the whole world.

### C. Ground floors for generic buildings
New `js/street-frontages.js`, called in `buildBlock` right after `drawBlenderBuilding` (`city-scene.js:1192`).
- For every edge >= 4 m within 8 m of a non-service car road (327 edges, about 5 km): overlay a real shopfront that stands .12-.38 m in front of the wall,
  3.4 m high, bays of 3.6-4.8 m: tiled stall riser .35 m, dark reveal, glass with a lit interior card, aluminium frame, one door per bay with handle and step,
  fascia .85 m with sign, roller-shutter box, awning on 1 bay in 4, side pilasters. Split bay types: glass shop, half-shut shutter, stair door with letterboxes, garage door.
- Names: move `storefrontSigns` (line 1237) onto these fascias and use the 660 OSM POI names first. For bays without a POI use plain trade words only
  (부동산, 세탁, 미용실, 문구, 수선, 인테리어, 철물). No invented brand names.
- Houses (72 `house`, and `yes` with 3-5 levels off the main roads): one third get a pilotis look: dark recessed card, 4 round columns, 2 parked cars, 1 stair door.
- Above: one instanced set of AC condensers with bracket, downpipes, gas meter boxes at the side walls, rooftop water tank, stair penthouse and railing.
- Night: extend `lightApartmentWindows` or the shared night uniform to `shop`, `oldshop`, `office`, `school`: at 22:00 about 25 % of shop bays, 15 % of offices, 0 % of schools; ground-floor interior cards use `emit` through `K.onNight`.
Check: scj31b, villa_n, seorae_mid, scj_s, jw4 by day and night. Budget 60-90 triangles a bay, about 1,200 bays, 100k triangles, 4 new materials at most.

### D. Lawns, planting beds, hedges
New `js/planting.js`; callers `city-scene.js:393` (parcel green), `hangang.js:281-287`, `jamwon_hangang.js:43`.
- Smooth the Sentinel outlines: Douglas-Peucker 3 m, then two Chaikin passes, clip again with `cutsAt`. Reject pieces under 25 m2.
- Border: 12 cm granite kerb (.16 above ground) round every estate bed; hedge 0.7 m high, 0.6 m deep on the road side for 60 % of the length.
- Hedge and shrub mesh: an instanced leaf-card box and a mound built from the tree atlas in `streetscape.js` (`foliageAtlas`), 90 triangles near and 12 far.
- Grass tufts: one instanced mesh of 6,000 blades-cards that wraps round the camera within 16 m on lawn polygons only (same trick as `js/weather/precip.js`, with the logdepth chunks). Off when `q=low`.
- Park paths: 15 cm concrete edge and 40 cm worn soil fringe.
Check: lawn_bp, bikeS, newcore_n, gosok_e, jh_lawn.

### E. 사평대로 hillside and 신반포로16길 decks
- Hill x 225..335, z 140..215 (반포미도 side): stone-faced retaining wall 2.2-3.4 m high directly behind the pavement of 사평대로 (off 4.4 m from the kerb), concrete cap, green mesh fence,
  planted slope behind it (material lawn + 90 shrubs + 35 pines and zelkovas), collision on the wall so that nobody climbs. Leave openings where OSM footways climb. Wall height and stone are a guess; the slope is from the terrain data.
- Decks 1081744954 and 1232132155: extend `FOOT_OVERPASS`-style handling: .35 m slab, steel edge beam, bar railing with posts every 1.5 m, round columns every 12 m where clearance > 1.2 m, and a proper retaining wall with stone UV in metres where clearance is less. (That these are raised pavements above a dipping road is a guess from the two parallel OSM ways 8-9 m either side of the road.)
  Same skirt problem on every other foot bridge that is not in FOOT_OVERPASS; there are 24 non-car raised ways in the file.
Check: sapy_e, sm_hill, sbp16, deck16_n; `node tests/smoke.mjs streets hangang --city`.

### F. Riverfront (hangang.js, jamwon_hangang.js, river-water.js)
- 달빛광장 polygon (`plaza`, x -825..-460, z -868..-614): 60x30 cm granite slabs in 3 m bands with darker bands every 6 m along the curve of the seating, drain slot at the foot of the steps, 30 cm trim kerb at lawn edges, joints with real contrast. Reuse `pavers(g,w,h,'cream')` with a warm tint.
- Bank (`stoneBank`): replace the flat strip by 4 stepped concrete courses .35 m high and 1.1 m deep down to the water at -1.4, waterline stain band, scattered riprap (instanced, 300 stones) and reed clumps between x -900..-690. Keep the collision wall and the guard rail (`tests/hangang-waterfront.mjs`).
- White smooth bank at -1300,0,-300,300: same courses.
- 잠수교 lower deck: use `asphalt`, expansion joints every 25 m, water stains under the drains.
- 반포천 (area 248405787): dark olive shallow water through `createRiverWater` with a second colour set, boulder edges, reeds, wetland grass on the banks.
- North-bank blocks: tint to the fog colour with distance, add 3 roof heights per block.
Check: sebit_close, river_edge, moon_plaza, humming, bank_w, jh_far.

### G. Tree and hedge replacements in modules
- `banwon.js:389-396` (8 street trees), `openGinkgo` 441-449, box hedge 433-440, bed 452-458: use `K.tree` with the existing positions and heights and the shrub mesh of D.
- `jamwon_hangang.js` `shadeTree` 482, `broadleaf` 486, 359, 595, 1113: same. Keep the poplars' tall outline with a `poplar` crown built from the same leaf cards.
- `streetscape.js`: a third level for d < 14 m: 900-1,200 triangles, root flare, bark normal from the furrow map, 5 main branches, lighter leaf edge. Trunk colour 0x6d6254 instead of the present near-black brown.
- One pass on crown colour: at present neighbouring trees jump between lime and dark green. Keep hue within 8 degrees.

### H. gyeongbu_east yard edge (after Codex's file is taken)
- Coach body: rounded front and rear in plan and side (`js/cars/body.js` loft or a 10-section loft), curved windscreen, wheel arches cut in, 16-sided wheels with rims, mirrors on stalks, lamps recessed, destination glass, luggage doors with seams, roof AC unit. One instanced mesh with 4 liveries along the yard edge.
- Hedge cap: remove the ellipsoid caps (they swim over the hedge as smooth waves), use the hedge mesh of D.

### I. Smaller corrections
- `streets.js:1289`: turn the sign to face eastbound traffic on the south side of the road, or change the text to destinations that lie west. Give `guide()` a grey ribbed back.
- 르본 floors 2, 5-8: partitions, corridor, reception, lights; low priority because few visitors go up.
- 세빛섬 halls: replace the office ceiling by white painted steel ribs that follow the skin; planters from D.

## 5. Order of work and file ownership

1. A + B together (same builder, `city-scene.js`, `kit.js`, `main.js`, `street-shade.js`). Everything else is judged on top of that ground.
2. C (second builder, only `street-frontages.js` plus one call).
3. D + G (third builder, `planting.js`, `streetscape.js`, then banwon and jamwon).
4. E, F, H, I.
`js/kit.js`, `js/main.js` and `js/city-scene.js` must each have one owner at a time.

## 6. Limits to respect
- Live load today at eye level: 0.03 M to 7.7 M triangles and 31 to 2,698 draw calls depending on the view (heaviest: 693,0,-36,82 with 2,698 calls and 7.6 M; -1150,0,-330,250 with 7.7 M). The heavy part is the `assets/re` towers. Do not add more than 150k triangles and 6 materials per district.
- Terrain: geometry is bent per vertex over a 25 m height grid. Keep ground quads at or under 7 m, and build rigid things inside `K.withTerrainAnchor`.
- Areas: a page keeps city ground 220 m beyond its district only.

## 7. Downloads that would help (none made)
All Poly Haven, licence CC0, 1k JPG diffuse:
- withered_grass, `withered_grass_diff_1k.jpg`, 1,138,384 bytes (lawns in December)
- sparse_grass, `sparse_grass_diff_1k.jpg`, 955,945 bytes
- interlocking_concrete_pavers, `interlocking_concrete_pavers_diff_1k.jpg`, 693,979 bytes (lots and lanes)
- concrete_pavers_02, `concrete_pavers_02_diff_1k.jpg`, 699,805 bytes
The plan works without them (procedural).

## 8. Checked and not checked
- `node tests/smoke.mjs streets hangang --city` on the base: OK. `node tests/ground-coverage.mjs`: OK, 0.1 s.
- I did not compare with road-view photographs: the reference photos named in the modules are not in this worktree. Statements about how the real place looks are guesses unless a source is given.
- I did not measure frame rate.

Sources: Seoul paving rules [mediahub.seoul.go.kr/archives/861493](https://mediahub.seoul.go.kr/archives/861493), [news.seoul.go.kr/safe/archives/21252](https://news.seoul.go.kr/safe/archives/21252) (read as search summaries only) · textures [polyhaven.com](https://polyhaven.com/license).

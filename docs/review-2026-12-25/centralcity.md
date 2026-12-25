# Central City · Honam line terminal: review of Codex's rebuild and Opus plan

Reviewed 25 Dec 2026, 01:20 to 02:00 KST. Codex state: `js/places/centralcity.js` as saved at 01:24:46 (+1219 / -300 lines), frozen in
`shots/opus-1225/codex-review/centralcity/centralcity.codex.js.txt` and `centralcity.codex.diff`. Codex had since moved on to `famille_atrium.js`
(new files `_famillePavilion.js`, `_familleTransfer.js`, `_familleCoffeeCourt.js`, `_familleCraft.js`); that work was still moving and is not judged here.
`honam_passages.js` is unchanged by Codex.

Local frame used below: `P(s,t)`, s runs south along the hall, t runs east. Gate line t=6, yard at t<0, hall t 6..39.5, arrivals wall s=168.

## How it was checked
- Same eye-level points rendered in base and Codex. Sheets (base left, Codex right): `codex-review/centralcity/f1.jpg` … `f7.jpg`, detail crop `zoom_exit_jamb.jpg`.
- Interior views go through the page's real route with `shots/opus-1225/tools/live_views.mjs` (new helper, same view format as `shot.mjs`).
  `tests/shot.mjs` builds places with the outdoor terrain on, so indoor floors tilt there. Use shot.mjs only for the `ext_*` views,
  with `--places centralcity,famille,streets,shinsegae,jwmarriott` and without `--city 0`.
- Real photos opened: abloom.kr/media/?bmode=view&idx=18903431 (gates 2, 13, 12) and planmedia.co.kr/centralcity (gates 3 to 5, 7, 8, plan, media sizes).
  They are advertising-operator pages, uploaded 2024-03 and 2025-06/07. Upload dates, not shooting dates.
- `tests/smoke.mjs` (6 modules): OK in both. `tests/walk.mjs` (7 modules): 1723 ok, 1 blocked in both, and it is the same route
  (사진 동선 5, House lobby (18.4,147) "no floor at start"), so the block was there before Codex. `tests/honam-passages.mjs`: all OK in both.

## Verdict
Codex's version is clearly better than the base at eye level and is a sound starting point. The gates now read as red drums with a 6 x 3 m screen,
the planters have real foliage, the platform is one continuous raised walk, and the drop-off canopy no longer collapses into the slope.
It is not yet close to the photos. The roof is too pale and corrugated, the floor does not reflect, and gates 1 to 4 still sit under a low white ceiling
that two operator photos contradict. The gate wall is one unbroken red band because the kiosks stand as far forward as the drums.
Whole parts were not touched at all: the retail islands on the hall axis, the blank east wall, the arrivals hall, the parking decks, the tower and the main gate.

## Keep from Codex (port these)
1. Drop-off shelter, landing and rails (`canopy()`, outdoors/deckLevel block, near line 4341). Base was visibly broken: the roof folded down the bank.
2. Gate line: `roundJamb`, `vent`, `gateHead`, `boardingGate` (900 to 1035). Fix the defects below while porting.
3. LED canvases drawn in code and unlit (`hallDisplay`, `journeyPanel`, `mountainPanel`), the bronze clock on Korean time.
4. `seatIsland`, `shrub`, `ccShrubSpray`, `stationLamp`, `contact()` soft contact shadows. Base shrubs were green cylinders.
5. `boardingPlatform`: continuous +0.12 m walk, yellow edge line, granite piers, real soffit. No break in the walk between gates.
6. `ticketMachine` with drawn screen; `giftBay`, which moves 디지털기프트샵 off the gate 10 door and the tactile line.
7. `coachRoof` (air-conditioning pod and hatches), visible from the parking deck.
8. `floorRuns` + `tactile`: merged floor strips. Base drew them as broken dashes.
9. `galleryFinish`, `hallRail`, 2F balcony zones: base showed "1F" on the 2F balcony.
10. Merged arrivals opening `arrivalOpenings` (two overlapping holes became one 6.2 m door).

Dependency: the one-line sign removal in `famille_atrium.js` only makes sense with Codex's new J7 sign in `station.js`. Do not port one without the other.

## Problems
Line numbers are Codex's frozen file. "Both" means the base has it too and Codex left it.

| # | Problem | Where | Sev. |
|---|---|---|---|
| 1 | Low white ceiling over gates 1 to 4; photos show the high vault there (both) | 1810, 1811; s 3..39 | high |
| 2 | Gates 2, 3 get a 1.97 m head and gate 4 a red board instead of the 6 x 3 m LED | 932 to 960 | high |
| 3 | Ceiling too pale and reads as corrugated sheet; tubes a third too thin | 1477 to 1500, 1536 | high |
| 4 | Floor does not reflect, two marbles meet at s 78 and s 138, a sun glare spot appears under a closed roof (both) | 359, 5558 | high |
| 5 | Kiosk fronts (t 7.68) stand in front of the drums (t 7.03), so the wall is one flat red band | 1107 to 1185, 900 | high |
| 6 | Retail islands on the hall axis are a hexagon box, four blocks and a brown board (both) | 4603 to 4616; s -2, 25, 47.5, 82, 100 | high |
| 7 | East side: blank beige wall about 40 m long; shopfronts are a green or red board over empty glass (both) | s 85..138, t 39.5; s 26..69, t 28..30.5 | high |
| 8 | Arrivals hall is blank walls and blank ceiling (both) | s 168..178, t -96..-26 | high |
| 9 | Arrivals wall is drawn 7.5 m below the lane on the street page; seen from the platform it is a blank slab | 4341 to 4460; terrain | high |
| 10 | Parking deck undersides are one flat brown sheet; no beams, lights, bay numbers (both) | 6207, 6208, 6286, 6287 | medium |
| 11 | Roof parking deck, tower and main gate untouched; tower sign is blurred at 4 x 1 m (both) | 5780 to 5859, 6342 | medium |
| 12 | Exit sign is half eaten by its own box (sign t 7.050, box front t 7.051) | 998, 999 | medium |
| 13 | Door returns use a flat beige for steel; sliding leaves look like folding panels; drums show 12 facets | 900 to 1035 | medium |
| 14 | Back of the curved LED is a black slab across the hall seen from gates 12 and 13 (both) | 5637 | medium |
| 15 | West sign board is 21 m long, the lettering fills only about 7 m of it and the board hides the windows | 4308 | low |
| 16 | From the 2F balcony about 30 thin hanger rods rise from the low ceiling to the vault | 1684 to 1690 | low |
| 17 | Clocks at gates 5 and 7 where photos show departure lists; one shared picture for gates 8 and 11 | 523, 524 | low |

Evidence in short:
- Low ceiling: `gate4Ceiling=RECT(3,6.2,39,19.9)` at y 5.7 (Codex 1810, base has the same). abloom photo of gate 2 and planmedia photo of gate 4 both show
  the full truss vault and the full 6 x 3 m LED. The low ceiling came from one video frame, HgbY_flKpMI_16, which is not in the repo, so I could not re-check it.
- Ceiling tone, mean luminance 0 to 255: photos 82, 95, 116, 123; base 139; Codex 153 to 164. Codex moved away from the photo.
- Tube size from the photos, scaled on the published 3 m LED height: main chord about 0.33 m, web about 0.2 m. Codex 0.213 / 0.126.
- Media size published by planmedia: 13 screens, 6 m wide, 3 m high. Codex's high heads (6.52 x 3.11) match; gates 2 and 3 are 1.97 high and gate 4 has no LED.
- Clock or list: photos show lists at 2, 4, 5, 7, 8, 12 and clocks at 13 and at the gate next to 4 (3). Codex puts clocks at 5 and 7.
- Gate positions: the operator plan has 11 evenly spaced gates, a gap with two rooms, then 12 and 13. The model has the gap between 4 and 5.
  The plan is a schematic, so treat the numbers as an estimate: s about -5, 6, 19, 31, 42, 53, 65, 76, 87, 98, 109, then 131, 143.
- Terrain at the drop-off: +3.3 at s 158.5, -4.26 at s 168 (t -62). 7.5 m in under 10 m. The arrivals doors are therefore drawn in a pit on the street page.

## Not settled
- TICKETS counter. cc_hall08/16, the user's own 2026-11-07 photo record and the operator plan all have one. Commit 37898d3f removed the booth and gives no reason.
  I found no note that says it was the user's wish. Ask before putting it back. The old code is in `37898d3f^`.
- The curved 20 x 3.15 m LED at s 133.5 comes from the user's photo set; its size is marked as fitted. Only its black back is a modelling fault.

## Plan, in order of visual gain per effort
Work in `js/places/centralcity.js` plus new helpers `js/places/_honamGate.js`, `_honamRoof.js`, `_honamFloor.js`, `_honamIslands.js`, `_honamArrivals.js`.

0. Start from Codex's frozen file, not from the base. `js/kit.js` is the same in both trees, so it runs unchanged. Keep the famille_atrium sign line as in base.
1. Small repairs: exit sign face to t 7.058; steel material for returns; clocks only at 1, 3, 11, 13; close the LED back with ribs, cable trays and a slim walkway in warm grey.
2. High vault over gates 1 to 4: delete `gate4Ceiling` (hpoly and addCeiling), the 5.735/5.823 sheets and the rods in `galleryFinish`, the end closures at s 3 and 39; let `vaultSkin`, `transverse`
   and `crossTie` run through; full head on 2, 3, 4. Keep the 2F gallery slab, its rail and collisions.
3. Roof tone and steel: flat pans 0.3 m wide with a thin dark joint, colour so the render lands at 95 to 120 mean luminance; chords 0.33 m, webs 0.2 m, cream 0xefe8d6;
   bright sky glazing between y 5.4 and 7.8 behind the trusses.
4. Floor: one marble across the hall and a reflection in the shader. Same method as `platformStone` in Codex's station.js (an eye-dependent lookup into a drawn plan, no extra pass):
   mirror the sight line at y 0, meet the wall plane t 6, sample a drawn elevation of the gate wall (drums, LEDs, lit kiosks); otherwise meet y 8.4 and sample skylights. Remove the sun highlight indoors.
5. Gate wall depth: drums 24 segments with smooth normals, front at about t 7.7, the fascia curving down into them, a taller red cap behind the LED; kiosks pulled back to t 7.0 or less
   and varied (white stone with ivy and ticket machines, wood shop, vending machines, photo booth). Gate 3 as the white arched waiting room of the photo, doorway still 3.2 m clear.
6. Retail islands: rebuild the five hexagon kiosks and 던킨 with a proper counter, canopy, menu boards, lit case and back unit no higher than 1.4 m, so the axis stays open.
7. East side: pilasters, stone panel joints, a cornice and lit advertising bays on the blank wall; real interiors (counter, menu wall, seats, lamps) for the six shops.
8. Arrivals: brick wall with arches, long light panels, double tactile line, 현재 위치 하차장 board inside; on the street page a one-storey façade with the four doors drawn at `deckLevel`
   (`K.withTerrainSurface(()=>deckLevel, ...)`), so doors and platform share a level. Physics is already flat there.
9. Decks: beams on the 8.5 m column grid, light strips, bay numbers, bumper guards; wheel stops, drains and joints on the roof; a sharp tower sign; lettering filling the west board or a shorter board.
10. Optional, after asking: gate spacing from the operator plan, and the TICKETS booth.

After each step: `node tests/smoke.mjs centralcity famille shinsegae jwmarriott gotomall station`, the same list plus gyeongbu for `tests/walk.mjs`
(must stay at 1723 ok, 1 blocked or better), `tests/honam-passages.mjs`, then the ten views, day and night.
Budget: Codex costs about 7% more quads than base (109,554 against 101,977) and up to 24% more draw calls at gate 13 (819 against 660). Hall views should stay under about 1,100 calls.

## Ten comparison views
`g2:-123.8,0,7.4,156,16;g4:-117.0,0,26.2,163,12;g8:-89.7,0,93.9,59,8;g13:-71.2,0,144.7,55,14;axisN:-71.3,0,140.4,22,6;eastS:-70.5,0,121.8,261,4;plat:-89.4,0.12,116.3,201,2;ext_dropin:-142.5,0.15,184.9,281,4;ext_yard:-118.9,0,110.7,266,5;ext_deckunder:-160.4,0,84.0,271,2`
Base and Codex pictures of all ten are in `codex-review/centralcity/final-base` and `final-codex`.

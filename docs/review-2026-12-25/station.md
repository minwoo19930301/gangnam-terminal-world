# Subway station and underground mall: review of Codex, plan for Opus

Reviewed 2026-12-25 01:26 to 01:41 KST. Codex was still editing js/places/station.js. "Seen" and "measured" are facts from
renders or code. "Guess" is marked.

Code positions refer to these frozen copies, not to Codex's live file:
- shots/opus-1225/codex-review/station/src-snapshot/station.codex-latest.js (01:41, md5 79c638a1e86742ba0db68c60b4fb1a61)
- shots/opus-1225/codex-review/station/src-snapshot/gotomall.codex.js (md5 e29852fc20d2126da483f81e47af8d59)
- "base" is js/places/*.js of our own tree (25d98217)

## How to look at this area

`tests/shot.mjs` bends the basements: it applies the street terrain to B2/B3, and it draws ceilings brighter than the page does.
Judge on the real indoor address instead:

    cd shots/opus-1225/tools-station
    node live.mjs <repoRoot> station/B2 <outDir> "<views>" ["name:px,py|px,py"]   # last argument raycasts pixels
    node probe.mjs <repoRoot> heights | fps

Do not mix outdoor points or points on the track bed into a live run: the page switches district there and the run stops.

Pictures (left base, right Codex): codex-review/station/live/cmpA.jpg, cmpB.jpg; live2/s1..s6.jpg; Codex only: live3/a.jpg, b.jpg,
live4/a.jpg (01:41), live4/r05.jpg; stone against photo: codex-review/station/stone7.jpg.

## What is good and should be kept

- Fare gates `fareHardware().bank` + `lanePaddles`: clipped stainless cabinets, raised readers, glass paddles that open by distance.
  Same silhouette as photo sub48. Used for all six gate rows, mall included.
- Ticket machines `fareKiosks`: tilted screens, coin/note/card slots, refund machine. Base had plain slabs.
- Trains `carriageMaterials` + `train`: real window holes, seats, straps, far wall with parallax. Doors match screen doors (4 per car).
- Line 7 stairs/escalators moved along the platform (`lowerCores`): base sent people to a blank floor at (-71.8,-11,210.5).
- Door positions, floor numbers now readable the right way round (base numbers were mirrored), advertising cases out of the queues.
- `platformStone` lamp-plan idea: floor pools and tube reflections that move with the eye. Good technique, wrong stone drawing.
- Round 05: ARTBOX / GS25 / NATURE REPUBLIC fronts, customer office, toilet front.
- Codex's own walking checks (its log: 48 ramp runs, 5,184 boarding spots, 216 machine spots). I read the logs, I did not rerun them.
- Neither file needs an engine change. New kit calls used: addMesh, areaMayKeep, material, onFrame, prism, all present in our kit.

## Problems, most visible first

1. Floors fight each other in the Line 9 hall (NEW, caused by Codex). Jagged torn edge between two floors, a large part of the
   floor at (42,-21,-131) yaw 110, and the edge moves with the view (compare live3/v9a.png and live4/hall9.png). Cause: `localSlab(f,-8,31,-width,width,y)` (old granite, line 2566) lies at the same height as
   `cutSlab(platformFloor,y,...,{mat:deck})` (line 2457). Base had the same overlap with one material, so it did not show.
   Same cause at the Line 7 lift: `lift()` lays a 'station-granite' landing over the new marble, grey patch with a torn edge at
   (-22.1,-16,169.2) yaw 105. End bridges `localSlab(f,s-4,s+4,...)` (line 2648) needs the same check.
2. Scattered plates on the Line 3 floor. Not random: a deliberate pattern, `if(line===3)` lines 2490-2500: 0.75 m squares every
   1.07 m turned 45 degrees, plus single 0.34 x 0.45 m chips every 2.4 m. Codex lowered them from 38 mm to 7 mm (measured) and kept
   them. Commons photo of this platform (2018-11-23, "Seoul-metro-339 ... platform-20181123-133652") shows continuous speckled
   blue-grey granite with a mirror-like sheen and no plates in that part. An older note in station.json (photo 15) reports a chain of
   0.76 m black diamonds, so an inlay may exist somewhere; as drawn (brown, same tone as the floor, loose chips) it reads as debris.
3. Line 7 stone. Measured contrast is close to the photo (sd 23.2 against 25.9), so "strength" is not the fault; the shape is.
   `mineralCut` draws thin closed loops (contour lines of noise). The real stone is broad diagonal streaks and breccia, each slab a
   different value from near white to dark grey-brown. The pier is worse: sd 14.2 against 29.7 and it is a square 1.01 x 0.93 m box;
   the real one is octagonal with dark bands, steel corner strips and a black granite plinth that spreads onto the floor.
   Since 01:39 the same loops also cover the B1 and B2 concourses.
4. Ceilings. Every station hall uses one texture, 'station-grid' (two greys, 0.6 m squares), dead flat (sd 5.4 on Line 7).
   Real: Line 7 salmon-beige metal panels; Line 3 glossy grey-white metal panels with dark joints and one continuous twin tube;
   Line 9 large grey panels with recessed fittings. Mall: 'gt_shop_ceiling' and 'gt_soffit' are unlit MeshBasicMaterial of one colour
   (gotomall.js 479, 485): sd 0.0, and one single colour covers 31% of the frame at (10,-6,-122) yaw 90.
   Ceiling to floor brightness: photo L7 0.87, L9 0.83; Codex 1.06 and 1.08. Real ceilings are darker than the floor.
5. Screen-door glass is nearly invisible. Glass to floor brightness: photo 0.41 (L7) and 0.22 (L9); Codex 0.86 and 0.79. Real glass is
   dark teal and mirrors the platform. Codex uses the kit 'glass' (opacity 0.32) with a pale tint, so the train looks unprotected and
   one parked train per track fills every view.
6. Line 9 hall is not the real one. Photo sub18 (2026-08-07): tall barrel vault, teal glass end wall, deep curved aluminium coves with a line of
   light, escalators beside it. Model: 3.95 to 4.75 m shallow cove, plain slab over half the hall. Measured free height at the hall:
   present roof -16.2, next thing above -6.3 (loaded with centralcity, shinsegae, jwmarriott, famille). The W9 shaft crosses
   x 0..30, z -136..-128.
7. Two arrival points face blank surfaces, base and Codex: spawn 'B1 9호선 타원 대합실' (10,-6,-125) yaw 0 has a mall column 0.88 m
   ahead; spawn 'B4 9호선 환승 분기홀' (20.4,-21,-137) faces a plain grey shaft wall 2.3 m ahead, 38% of the frame one colour.
8. Mall shops are nearly empty, untouched by Codex: 세느강, 5PM and the like are cream boxes with three or four racks and one cube;
   30 to 34% of the frame is one wall colour. gotomall.js diff only covers gates, machines and exit doors.
9. Plain boxes beside detailed trains: `facilities()` = a red box and a cream box with stickers, repeated every 43 m on all platforms.
   They are blockier than the people. People from behind hold up; what gives them away is one stance (arms held off the body), nobody
   with a phone or in a winter coat, and puffed upper bodies on the cardigan women. That belongs to the people area.
10. Line 3 columns and wall: real columns are round with a zigzag band of two slates; model uses square boxes for s 83..121 and white
   orange-sash columns elsewhere. Real wall has raised letters 고속버스터미널 / BUS TERMINAL on brown and cream bands; model has none.
11. Line 7 concourse is 2.9 m high and flat. The 734 lobby photo shows a double-height hall with a space truss, pendant lamps
   and big banded steel columns (photo date not checked, it may be old). Roof -8.2, next obstacle -6.3: about 4.5 m clear is possible.
12. Cost: triangles drawn against base at five points: l3 1.38M to 1.97M (+43%), l7 +35%, Line 7 stairs +15%, W3 gates +12%, mall aisle -3%. Frame times were taken at load average 27, so only a hint:
   l3 3.8 to 8.7 ms, l7 4.1 to 7.3 ms. Repeat on a quiet machine.

## Plan for Opus

Start from Codex's two frozen files (geometry and walking checks are good), then replace surfaces, light and the halls. Order = gain per effort.

1. Copy the snapshots in, fix coplanar floors, delete the plates.
2. New stone drawing for Line 7 (floor, piers, concourses).
3. Ceilings per line, lit by the same lamp plan as the floor.
4. Dark reflecting screen-door glass.
5. Line 9 vault hall and the two blank arrival views.
6. Octagonal Line 7 piers, round zigzag Line 3 columns, Line 3 wall letters.
7. Real safety cabinets.
8. Mall: lit ceilings, then stock the empty shops.
9. Line 7 concourse height and truss.
10. Moving train on one track per line (only after the rest).

Numbers for the stone: base value (152,141,129) mean, sd 26, per-slab offset +-40, slab about 0.6 x 0.4 to 0.6 m (guess from photo),
streaks stretched about 5:1 along one direction per slab, 1 slab in 6 dark grey, thin dark cracks only inside pale slabs.

## Not checked

Night, lift rides, phones. The free-height probe did not load gyeongbu, famille_atrium or gyeongbu_east: probe again with them before raising a roof.
The outdoor exits were only seen through shot.mjs.

## Downloads that would help (none taken)

- ambientCG "Marble" set with brown-grey streaks as a colour reference for the Line 7 slab, CC0. File and size not checked. Not needed if the
  drawing in step 2 passes the check.

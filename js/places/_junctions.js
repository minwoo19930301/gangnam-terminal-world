import {familleY} from './famille_grade.js';
import {cafeAislePoint,gate9MarketApproach,gate9Plan,sweetParkPoint} from './sweet-park-plan.js';
// Shared connection points between place modules. BOTH modules must honor each entry.
// y is the walkable floor height at the junction. pa lies inside module a's space, pb inside module b's.
// owner = module that builds the connecting corridor / opening frame between pa and pb (the other one only
// leaves a >= width-wide, >= 2.6m-tall opening in its own wall and keeps floor at y up to its boundary).
// handoff, when present, locates the page transition at the shared doorway of a long corridor.
// Smoke test (tests/smoke.mjs) checks there is a walkable floor at y on both pa and pb when both modules load.
import { LEVELS } from '../kit.js';
// The existing public square occupies the hotel footprint but belongs to the
// terminal. All representations of their shared wall must leave its frontage open.
// Size follows the modeled plaza up to the florist-side pier.
export const OPEN_STAGE_FRONT = {x: -63.47, z: 88.89, w: 32, y0: 0, y1: 8.25};
export const JUNCTIONS = [
  // ---- B1 (y = -6) underground network ----
  { id: 'J1', a: 'gotomall', b: 'shinsegae', y: LEVELS.B1, pa: [-70, -89], pb: [-70, -35], handoff: [-70, -86.6], width: 8, owner: 'shinsegae',
    note: 'GOTO south wall opening near x=-70 → corridor south (under 신반포로 sidewalk) → 신세계 B1 north wall (식품관 entrance).' },
  { id: 'J2', a: 'gotomall', b: 'gyeongbu', y: LEVELS.B1, pa: [120, -159], pb: [120, -100], handoff: [120, -157.2], width: 8, owner: 'gyeongbu',
    note: 'GOTO south wall opening near x=120 → corridor south → 경부선 터미널 B1 (다이소 강남고속터미널점 B1 is here).' },
  { id: 'J_GB_ST_WEST', a: 'gyeongbu', b: 'station', y: LEVELS.B1, pa: [34.96, 22.49], pb: [31.22, 23.91], width: 8, owner: 'none',
    note: '경부선 B1 서문(경부 W(0,88), v 84..92) ↔ 3호선 ENTER6 대합실 전실. 양쪽 바닥 -6, 평탄. pa = 경부 W(1.5,88), pb = W(-2.5,88): 문은 문턱 0.5 m 안쪽, 대합실 서쪽 끝벽까지 28 m 미만.' },
  { id:'J_CHICOR_ENTER6', a:'centralcity', b:'station', y:LEVELS.B1, owner:'station',
    pa:sweetParkPoint(1097,282), pb:sweetParkPoint(1097,250), handoff:sweetParkPoint(1097,266), width:4.94, authoredDoor:true,
    note:'스위트 파크 시코르·케이스티파이 사이 회전문을 지나 엔터식스 대합실 서편으로 이어지는 B1 보행로. 방문자 관찰 기반, 폭과 길이는 모형에 맞춰 추정.' },
  { id: 'J3', a: 'gotomall', b: 'centralcity', y: LEVELS.B1, pa: [-150, -57.5], pb: [-128, -5], handoff: [-149.0, -55.0], width: 8, owner: 'centralcity',
    note: 'GOTO south wall opening near x=-150 → corridor → 센트럴시티 B1 (north tip of the complex).' },
  // ---- shared walls between adjacent buildings (openings both sides, no corridor) ----
  { id: 'J4', a: 'shinsegae', b: 'centralcity', y: 0, pa: [-88, 14], pb: [-96, 17], width: 8, owner: 'none',
    note: 'Retained unnumbered west-side 1F opening at (-91.73,15.53). The rotated plan has no numbered gate here; round20 moves the former B1 link to J_CC_9GATE.' },
  { id: 'J5', a: 'shinsegae', b: 'centralcity', y: 0, pa: [-46, 39], pb: [-44, 47], width: 6, owner: 'centralcity', alsoY: [3.6],
    note: 'Real 3GATE crosses the south wall at (-45.96,43.08), into the Central City corridor under JW. The 1M bridge is level at y3.6 above this connection (photos #479–481).' },
  { id: 'J_CC_9GATE', a: 'shinsegae', b: 'centralcity', y: LEVELS.B1, pa: gate9MarketApproach, pb: sweetParkPoint(...gate9Plan), handoff: gate9MarketApproach, width: 6.5, owner: 'centralcity',
    note: 'The B1 food hall approach continues to the centre of the Sweet Park opening between the two wall ends on the November 25 customer guide.' },
  // The B1 café aisle continues from Nespresso and Pierre Marcolini to Sweet
  // Park. Both sides are already walkable; include its neighbouring tile set.
  { id:'J_SWEET_CAFE_AISLE', a:'shinsegae', b:'centralcity', y:LEVELS.B1,
    pa:cafeAislePoint(1024,787.5), pb:sweetParkPoint(1040,787.5), width:2.73, owner:'none', streamOnly:true,
    note:'신세계 식품관 카페 통로에서 스위트 파크 남측 보행로로 이어지는 B1 공개 구간.' },
  // Former J6 at (-55,111.5) is now internal Central City public circulation.
  // It is no longer an entrance to the hotel's invented ground-floor rooms.
  // ---- 7호선 concourse ↔ 파미에스테이션 ----
  { id: 'J7', a: 'station', b: 'centralcity', y: LEVELS.B1, pa: [-45, 191], pb: [-45, 203], width: 8, owner: 'station',
    note: '7호선 B1 concourse (band from (45,150) to (-175,262)) meets the 파미에스테이션 round building B1 (center (-47,215)).' },
  // Round 10: second ground-floor passage, independent of J4 and with no basement descent.
  // Two connections are supported by the user walkthrough; this shared-edge location is a schematic fit,
  // not a surveyed gate position. Official guide + photo control residuals are recorded in both research files.
  { id: 'J8', a: 'shinsegae', b: 'centralcity', y: 0, pa: [-78.917, 37.725], pb: [-86.362, 40.551], width: 8, owner: 'none',
    note: 'Retained unnumbered west-side 1F auxiliary connection at (-82.640,39.138), 신세계 local (u=0,v=68). No numbered gate appears here on the rotated plan. Real 3GATE is J5; B1 9GATE is J_CC_9GATE.' },
  { id: 'J9', a: 'centralcity', b: 'shinsegae', y: 7, pa: [-27.63, 89.62], pb: [-26.9235, 91.1825], width: 3.4, owner: 'none', streamOnly: true,
    note: '광장 상행기 → 신세계 2층 명품관.' },
  { id: 'J_HOS_JW_LOBBY', authoredDoor: true, a: 'centralcity', b: 'jwmarriott', y: 7, pa: [3.083,105.601], pb: [2.724,104.668], width: 2, owner: 'centralcity',
    note: '하우스 오브 신세계 전용 승강기 L층 ↔ JW 메리어트 로비 부티크 공용 통로. 호텔 로비 높이의 평평한 홀 서쪽 2m. 아래 1M 오크 통로에 닿지 않게 좁게 둠.' },
  { id: 'J_SSG_JW_ARCADE', a: 'shinsegae', b: 'jwmarriott', y: 7, pa: [-0.205, 89.336], pb: [0.400, 90.925], width: 2.1, owner: 'jwmarriott',
    note: '신세계 2층 불가리 옆 통로 ↔ JW 메리어트 현관층 연결 갤러리.' },
  // The plaza also loads the neighboring hotel structure for its views.
  { id:'J_RENDER_SSG_JW', a:'shinsegae', b:'jwmarriott', y:7, pa:[-27.63,89.62], pb:[-26.9235,91.1825], width:0, owner:'none', streamOnly:true,
    note:'Loads adjacent hotel structure; not a hotel passage.' },
  { id:'J_RENDER_CC_JW', a:'centralcity', b:'jwmarriott', y:7, pa:[-27.63,89.62], pb:[-26.9235,91.1825], width:0, owner:'none', streamOnly:true,
    note:'Loads adjacent hotel structure; not a hotel passage.' },
  // ---- round 10 ----
  { id: 'J_G11_DAISO', a: 'gotomall', b: 'gyeongbu', y: LEVELS.B1, pa: [244.8, -181.5], pb: [245.3, -179.5], width: 4.5, owner: 'gyeongbu',
    note: '고투몰 중앙광장 G11 문 → 다이소 GATE 4: 양 끝점은 B1 -6m 문과 계단 아래참. 이후 경부 모듈 계단을 올라 GATE 4와 다이소 -4m 홀로 연결된다.' },
  { id: 'J_ONEBAILEY_G2', a: 'gotomall', b: 'onebailey', y: LEVELS.B1, pa: [-287.479, -29.9796], pb: [-290.8408, -38.9565], width: 2.8, owner: 'onebailey',
    note: '서편 연결부에서 원베일리 공공보행통로로 이어지는 기존 모델 동선. G2 왼편 상가 출입구는 J_G2_SQUARE에 등록한다.' },
  { id: 'J_G2_SQUARE', a: 'gotomall', b: 'onebailey', y: LEVELS.B1, pa: [-364.266,-14.038], pb: [-365.951,-13.407], width: 2.68, owner: 'onebailey',
    note: '고투몰 G2 계단 왼편에서 원베일리스퀘어 선큰광장·회전문으로 이어지는 상가 출입구.' },
  { id: 'J_ONEBAILEY_PARK', a: 'onebailey', b: 'hangang', y: 0.07, pa: [-567.9792, -603.6965], pb: [-592, -625], width: 5, owner: 'onebailey',
    note: '보행통로 끝 → 반포나들목 지하차도 → 반포한강공원.' },
  // ---- famille (round 20) ----
  { id:'JF_ST', a:'famille', b:'station', y:LEVELS.B1, pa:[13.580,167.877], pb:[12.833,168.166], width:2.7, alsoY:[familleY], owner:'none', streamOnly:true,
    note:'파미에 후면 상가에서 7호선 대합실로 내려오는 계단. 양방향 접근 시 계단 앞 평지에서 두 구역을 함께 로드.' },
  { id: 'JF1', a: 'famille', b: 'centralcity', y: familleY, pa: [20.033,148.919], pb: [18.517,145.002], width: 4, owner: 'famille',
    note: '사진 #273 HOUSE OF SHINSEGAE 문 (19.6,147.8). 파미에 벽돌 홀과 문 안쪽 로비는 같은 높이이며, 와인셀러로 올라가는 계단은 centralcity가 담당한다.' },
  { id: 'JF2', a: 'famille', b: 'centralcity', y: familleY, pa: [-32.206,172.918], pb: [-37.794,175.082], width: 4.5, owner: 'famille',
    note: 'JW 남면 평행 v≈5 갤러리 이음 (-35,174). 동쪽은 famille, 서쪽은 centralcity. 11.5 m 볼트 갤러리 내 보행 중심선.' },
];
// Vertical wells: owner of the surrounding floor leaves a HOLE (no slab, railing on 3 sides, open on `entry` side);
// the well owner builds stairs/escalators inside it going DOWN from y=top.
export const WELLS = [
  { id: 'W3', floorOwner: 'gotomall', wellOwner: 'station', rect: [-82, -104, -76, -90], top: LEVELS.B1, bottom: LEVELS.B2, entry: 'north',
    note: '3호선 platform access. Escalator+stairs descend southward from z=-104 (y=-6) to B2 (y=-11) platform hall.' },
  { id: 'W9', floorOwner: 'gotomall', wellOwner: 'station', rect: [0, -136, 30, -128], top: LEVELS.B1, bottom: LEVELS.B4, entry: 'west',
    note: '9호선 platform access. Long escalators descend eastward from x=0 (y=-6) to B4 (y=-21).' },
];

import {fareHardware, line9Mezzanine} from './station.js';
import {diningTrays} from './gotomall-meals.js';
import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
import {gotoStockFor, prepareGotoStock} from './gotomall-stock.js';
import {relief} from '../banpo_relief.js';
import {gotoUnitGoods} from '../shopping/goto-units.js';
import {garmentNames} from '../shopping/apparel-search.js';
import {mappedTourFrontages} from './gotomall-tour-frontages.js';
import {placeG11Door} from '../../assets/models/gotomall-g11/place.js';
import {placeExit81Lift} from '../../assets/models/goto-exit81-lift/model.js';
import {detailModule} from '../detail-module.js';
const windowPrint=detailModule(new URL('../../assets/models/g12-window-print/model.js',import.meta.url),
  model=>model.drawG12Print);
export const prepareFullDetail=()=>windowPrint.load();
if(new URL(import.meta.url).protocol==='file:')await prepareFullDetail();
import {placeMadang} from '../../assets/models/gotomall-madang/place.js';
import {placeWestCorner} from '../../assets/models/gotomall-west-corner/place.js';
import {placeYogurtWorld} from '../../assets/models/gotomall-yogurtworld/room.js';
import {westSeatCollisions,westSeatFixtures} from '../../assets/models/gotomall-west-seats/place.js';
import {placeGardenFixture} from '../../assets/models/gotomall-rest-garden/place.js';
import { placeHessed } from '../../assets/models/gotomall-hessed/place.js';
import { placeShopStock, fixtureSilhouette, streamAislePart } from '../../assets/models/gotomall/stock.js';

// 강남터미널 지하도상가 (GOTO MALL 고투몰) — B1 under 신반포로, on the real OSM polygon 1354860678.
// Layout: two parallel corridors, four shop lines A (north outer) · B / C (central back-to-back) · D (south outer),
// 서편 푸드코트 (west bulge under the 고가), 3호선 개찰구 홀 (G7, well W3), 9호선 개찰구 홀 (well W9) with the
// planted rest area, 동편 푸드코트 at the 잠원로 end, street gates (subway exits 1·8·8-1·8-2 + GOTO MALL G-gates).
// All layout is done in a local frame: u = along the mall (east), v = across (south). See research json for sources.
export const meta = {
  // Populated together with each entrance once the OSM band is loaded.
  streetEntrances: [],
  id: 'gotomall',
  name: '강남터미널 지하도상가 (고투몰)',
  claims: [1354860678],
  sources: [
    'https://sisul.or.kr/open_content/undershop/guide/terminal/gangnam.jsp',
    'https://ko.wikipedia.org/wiki/강남터미널지하도상가',
    'https://gotomall.kr/',
    'https://gotomall.kr/stores?view=all',
    'https://gotomall.kr/gotomall/map',
    'https://golmok-store.kr/shop-vr/oBRNPxG1oNsRlYB9e2IB?vr=true', // B-004
    'https://golmok-store.kr/shop-vr/SuQoNhmwicdyTetFRDPY?vr=true', // C-006
    'https://golmok-store.kr/shop-vr/rVthL1ZVLs03iM8YHZlQ?vr=true', // D-076
    'https://www.sisul.or.kr/open_content/undershop/undershop/undershopDetail.do?menu_div=euljiro&page_div=02&shop_seq=32',
    'https://rurubu.jp/andmore/article/25097',
    'https://creatrip.com/en/blog/1665',
    'https://www.localnaeil.com/News/View/641446/10',
    'https://mediahub.seoul.go.kr/archives/2016771',
    'https://gotomall.kr/stores?menu=fashion',
    'https://culture.seoul.go.kr/culture/culture/cultureEvent/view.do?cultcode=153304',
    'https://www.koreatodo.com/express-bus-terminal-shopping',
    'https://blog.naver.com/s9917104/224463975835',
    'https://blog.naver.com/marketer_jyh/224465977099',
    'refs/interior/daiso/106_gotomall_g11_door_stairs_up_marketer_jyh_20261105.jpg',
    'https://www.youtube.com/watch?v=k9yW0vOWPrs',
    'https://www.youtube.com/watch?v=rLMagJuViqo',
    'refs/user_walk/20261107/manifest.json#177-217',
    'refs/user_walk/20261107/places.json#177-217',
    '.codex-jobs/evidence/up20_gotomall.json',
  ],
};

// ---------- local frame ----------
const SL = Math.hypot(1, 0.3745);
const DU = [1 / SL, -0.3745 / SL];          // +u : along the mall toward 잠원로 (east-north-east)
const DV = [-DU[1], DU[0]];                  // +v : across, toward the terminal side (south-south-east)
const O = [0, -126.3];
const ROT = Math.atan2(-DU[1], DU[0]);       // box rotY whose local x = +u, local z = +v
const FACE = { '+v': ROT, '-v': ROT + Math.PI, '+u': ROT + Math.PI / 2, '-u': ROT - Math.PI / 2 };
const P = (u, v) => [O[0] + DU[0] * u + DV[0] * v, O[1] + DU[1] * u + DV[1] * v];
const UV = (x, z) => [(x - O[0]) * DU[0] + (z - O[1]) * DU[1], (x - O[0]) * DV[0] + (z - O[1]) * DV[1]];
const R = (u0, v0, u1, v1) => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
const RUV = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const yawOf = (du, dv) => { const dx = DU[0] * du + DV[0] * dv, dz = DU[1] * du + DV[1] * dv; return Math.atan2(-dx, -dz); };

// ---------- vertical ----------
const FL = -6;        // K.LEVELS.B1
const CY = -2.2;      // ceiling underside
const AY = -2.75;     // photo 01/19: 3.25 m aisle soffit; halls retain 3.8 m
const FY = -3.35;     // open shop lintel, 2.65 m above B1
const GRID0 = -320.8, GRID = 8.398, NB = 82; // column grid / bays along u (main section)

// ---------- shop categories ----------
const CAT = {
  women:   { label: '여성의류', bg: '#34313a', fx: 'clothes' },
  men:     { label: '남성의류', bg: '#2b3a4c', fx: 'clothes' },
  kids:    { label: '아동복', bg: '#3f78ad', fx: 'clothes' },
  shoes:   { label: '구두·신발', bg: '#5a3f2e', fx: 'shoes' },
  bags:    { label: '가방·잡화', bg: '#6a4d39', fx: 'bags' },
  acc:     { label: '액세서리', bg: '#7d4f6e', fx: 'acc' },
  socks:   { label: '양말·스타킹', bg: '#45634f', fx: 'socks' },
  hats:    { label: '모자·스카프', bg: '#6f6244', fx: 'hats' },
  cosme:   { label: '화장품', bg: '#f7f5f2', fg: '#2a2a2a', fx: 'cosme' },
  lens:    { label: '안경·렌즈', bg: '#f7f5f2', fg: '#1e6fb0', fx: 'cosme' },
  phone:   { label: '휴대폰 액세서리', bg: '#2d4b68', fx: 'phone' },
  bedding: { label: '침구·이불', bg: '#5f7590', fx: 'bedding' },
  dishes:  { label: '그릇·주방용품', bg: '#56683a', fx: 'dishes' },
  deco:    { label: '인테리어 소품', bg: '#86683f', fx: 'deco' },
  frames:  { label: '그림·액자', bg: '#6b5747', fx: 'frames' },
  flowers: { label: '조화·꽃', bg: '#4f7a36', fx: 'flowers' },
  curtain: { label: '커튼·쿠션', bg: '#77586b', fx: 'curtain' },
  souvenir:{ label: '전통소품·기념품', bg: '#8a2c2c', fx: 'deco' },
  repair:  { label: '옷수선', bg: '#4c4c4c', fx: 'repair' },
  snack:   { label: '분식', bg: '#c0392b', fx: 'food', menu: ['떡볶이 · 순대 · 튀김', '어묵 · 김밥'] },
  office:  { label: '고투몰 관리사무소', bg: '#1f3b5a', fx: 'office' },
};
const POOL = {
  west: [['deco', 14], ['bedding', 14], ['dishes', 12], ['flowers', 10], ['frames', 8], ['curtain', 8], ['women', 16], ['souvenir', 6], ['acc', 4], ['bags', 4], ['repair', 2]],
  flower: [['flowers', 62], ['deco', 16], ['frames', 10], ['curtain', 12]],
  center: [['women', 22], ['acc', 16], ['cosme', 10], ['bags', 8], ['phone', 9], ['socks', 8], ['shoes', 8], ['hats', 7], ['snack', 3]],
  east: [['women', 44], ['shoes', 10], ['bags', 9], ['acc', 11], ['socks', 6], ['hats', 5], ['men', 7], ['kids', 3], ['cosme', 2], ['phone', 2], ['repair', 1]],
};
// real tenants (research) placed by line + u (store-number letters A–D = 4 lines, per 2019 기사 C-083 / D-142)
const NAMED = [
  { row: 'A', u: -56, name: '프랭크버거', sub: '반포고투몰점', samples: [['버거','burger']], fx: 'food', bg: '#d62b1f', fg: '#fff', menu: ['프랭크버거 · 치즈버거', '감자튀김 · 음료'] },
  { row: 'D', u: -38, name:'떡볶이 · 튀김', sub:'분식', fx:'food', bg:'#983b32', fg:'#fff6ec', menu:['떡볶이 · 순대 · 튀김'] },
  // rLMagJuViqo_170: left of a west-facing G5 / G1–G4 / G6 sign.
  // Operator tour scans 389 / 73 put these shops in D, opposite the C
  // shops. Keep the wide B bay spans for the cross-passage and shop grid.
  { row: 'B', u: -209.5, name: '화장품', fx: 'cosme', bg: '#e4ddce', fg: '#242424', glass: true },
  { row: 'D', u: -192.73, name: '토니모리', unit:'D-029', sub:'위치 추정', small:true, fx:'cosme', bg:'#171717',fg:'#ffffff' },
  { row: 'C', u: -47, name: '더페이스샵', sub: 'THE FACE SHOP', fx: 'cosme', bg: '#ffffff', fg: '#2f5d3c', glass: true },
  { row: 'B', u: -30, name: '화장품', fx: 'cosme', bg: '#ffffff', fg: '#1f86c9', glass: true },
  { row: 'D', u: -14.273, name: '오렌즈고투몰점', unit:'D-060', sub:'컬러렌즈 · 위치 추정', small:true, fx:'cosme', bg:'#ffffff',fg:'#1f86c9' },
  { row: 'C', u: -22, name: '빽다방', sub: "PAIK'S COFFEE · 반포 GOTO MALL점 · T102", fx: 'cafe', bg: '#ffd21f', fg: '#1d2a5b', menu: ['아메리카노 · 앗!메리카노', '빽스치노 · 라떼 · 에이드'] },
  { row: 'D', u: 112, name:'칼국수 · 만두', sub:'식당', fx:'food', bg:'#55453b', fg:'#fff4e6', menu:['칼국수 · 만두'] },
  // Names visible in 2026 photos; exact units are not identified by the photographer.
  // EDIYA is built beside the central round benches below (photo 05).
  { row: 'A', u: 164, name: 'BYC', photo: 'BYC', fx: 'clothes', bg: '#c91c35', fg: '#fff', small: true },
  { row: 'A', u: 215, name: 'pang pang', photo: 'pang pang', fx: 'clothes', bg: '#242526', fg: '#fff', small: true },
  { row: 'A', u: 230, name: 'A86 에이팔육', photo: 'A86', fx: 'clothes', bg: '#242526', fg: '#bce5f4', small: true },
  // Photos 27/28 identify B-line florist plates (B124/B125); their exact
  // chainage is unknown. Keep them away from the filmed west C/D clothing start.
  { row: 'D', u: 276, name: '선경아트', photo: 'christmas', fx: 'flowers', bg: '#242526', fg: '#fff', small: true },
  { row: 'B', u: 290, name: '숲으로', fx: 'flowers', bg: '#242526', fg: '#fff', small: true },
  { row: 'A', u: 184, name: 'Bazaar', fx: 'clothes', bg: '#242526', fg: '#fff', small: true },
  { row: 'C', u: 203, name: 'Monologue', fx: 'clothes', bg: '#242526', fg: '#fff', small: true },
  { row: 'D', u: 322, name: '고주파 체험관', fx: 'experience', bg: '#fffdf4', fg: '#b82830' },
  // Private user walk #183–208 is the primary east-zone tenant order.
  { row: 'D', u: 243, name: '시계·그림', photo: 'clock', fx: 'frames', bg: '#242526', small: true },
  { row: 'A', u: 243, name: '침구', photo: 'bedding', fx: 'bedding', bg: '#242526', small: true },
  { row: 'C', u: 261, name: '성탄 장식', photo: 'christmas', fx: 'deco', bg: '#242526', small: true },
  { row: 'C', u: 265, name: '성탄 장식', photo: 'christmas', fx: 'deco', bg: '#242526', small: true },
  { row: 'C', u: 268, name: '비엔나', unit: 'C-110', photo: 'walk-brand', fx: 'shoes', bg: '#242526', small: true },
  { row: 'D', u: 271, name: '나무', photo: 'walk-brand', fx: 'clothes', bg: '#242526', small: true },
  { row: 'C', u: 284, name: 'GREY 101', photo: 'walk-brand', fx: 'clothes', bg: '#242526', small: true },
  { row: 'D', u: 300, name: 'mai', photo: 'mai', fx: 'dishes', bg: '#242526', fg: '#fff', back: 0xd99570, small: true },
  { row: 'D', u: 304, name: '모자·양말', photo: 'sock-tower', fx: 'hats', bg: '#242526', small: true },
  { row: 'D', u: 325, name: 'rich', photo: 'walk-brand', fx: 'clothes', bg: '#242526', small: true },
  { row: 'A', u: 344, name: '화분·꽃', photo: 'poinsettia', fx: 'flowers', bg: '#242526', small: true },
  { row: 'D', u: 365, name: '바구니·라탄', photo: 'rattan', fx: 'deco', bg: '#242526', small: true },
  // _100 flower front faces +u on the island end, built separately below.
];

// GOTO MALL gates + subway exits. top = street-level entrance point (uv), a = descent direction (uv unit).
// side = which band edge the gate serves. Positions of OSM exits 1 / 8 / 8-1 / 8-2 are real; G-gate positions are
// fitted from the public zone plans and Naver's surface map. Detailed confidence is recorded in the research file.
const EXITS = [
  { id: 'G1', side: 'S', top: [-380.3,39.4], fixedTop:true, a:[0,-1], escalator:true, kind:'mall', dest:'래미안퍼스티지 중심상가 · 반포4동' },
  // The food hall's north front is at -16.8; the generic retail aisle line crossed G010's tables.
  // G2 stays at its fitted point: 3 m further west its street mouth ran into the railing of the
  // 원베일리 스퀘어 sunken court. Its opening ends after the first flight instead, behind the 반포대로 kerb.
  { id: 'G2', side: 'N', doorV: -16.8, top: [-393,-26], a: [1, 0], escalator:true, guideLift:true, kind:'mall', dest:'반포2동 · 신반포중학교 · 한강공원' },
  { id: '원베일리 연결통로', side:'N', u:-316, a:[1,0], connectorOnly:true, kind:'mall', dest:'원베일리 · 고터세빛 관광안내센터' },
  { id: 'G3', side: 'S', top: [-333.5,32.1], fixedTop:true, a:[0,-1], guideLift:true, kind:'mall', dest:'위너스시티 · 르본시티 방면' },
  { id: 'G4', side: 'N', top:[-325,-22.3], a: [1, 0], escalator:true, kind:'mall', dest:'반포한강공원 · 반포대교' },
  { id: 'G5', side: 'S', u: -248, a: [1, 0], kind: 'mall', dest: '센트럴시티 · 신세계면세점 · 호남선' },
  { id: 'G6', side: 'N', u: -206, a: [1, 0], escalator:true, kind: 'mall', dest: '반포쇼핑타운 2·3동 · 한신6차' },
  { id: '8-1', side: 'N', u: -97.3, a: [1, 0], escalator:true, kind: 'metro', gate: 'G8-1', dest: '반포쇼핑타운 3동 · 9호선', elevator: true },
  { id: '8', side: 'S', top: [-64.3, 20.0], a: [1, 0], kind: 'metro', dest: '신세계백화점 · 센트럴시티' },
  { id: '8-2', side: 'N', u: -29.0, a: [1, 0], escalator:true, kind: 'metro', gate: 'G8-2', dest: '반포쇼핑타운 4동 · 신반포로23길' },
  { id: '1', side: 'S', top: [40.9, 37.3], a: [0, -1], kind: 'metro', gate: 'G9', dest: '한가람문구 · 다이소 1번 출입구 · 경부선 터미널' },
  { id: 'G10', side: 'N', u: 60, a: [1, 0], escalator:true, kind: 'mall', dest: '한신4차 · 반포쇼핑타운 5동' },
  // G11 is the photographed terminal-facing indoor door, built separately below.
  { id: 'G12', side: 'N', u: 245, doorV: -9.9, a: [1, 0], guideLift:true, kind: 'mall', dest: '반포쇼핑타운 6·7동 · 한신4차' },
  // G13 is the photo-fitted L stair below; streets owns its surface canopy/lift box.
  { id: 'G14', side: 'N', u: 337, a: [1, 0], escalator:true, kind: 'mall', dest: '뉴코아아울렛 방면' },
  { id: 'G15', side: 'S', u: 367, a: [0, -1], topBack: 12.85, guideLift:true, kind: 'mall', dest: '반포자이프라자 · 반포역 방면' },
  { id: 'G16', side: 'N', u: 354, a: [1, 0], kind: 'mall', dest: '반포역 · 잠원로' },
];
const LINE = { 3: '#EF7C1C', 7: '#747F00', 9: '#BDB092' };
// The public unit plates and shop photographs identify these tenants. Chainage
// is fitted between the gate bays on the three Seoul Facilities Corporation plans.
const shopEntranceAliases = new Map([
  ['A-008 애니타임',['ANY TIME']], ['A-144 명플라워',['Myeong Flower']],
  ['D-086 헤쎄드',['헤쎄드 가방']],
  ['D-029 토니모리',['TONYMOLY','화장품','스킨케어']],
  ['D-060 오렌즈고투몰점',['오렌즈','OLENS','컬러렌즈']],
]);
// A few stocked frontages stay searchable from other buildings. Their map
// destinations use the same purchase points and stock as the local racks.
const clothingStops = new Set(['C-004', 'C-016', 'B-059', 'C-090', 'D-077', 'A-084']);
const directoryBays = [
  ['B', -285.8, 'B-004', '에메트', 'scarves', '#302e29', '#faf7e7'],
  ['C', -274.6, 'C-006', '앤하우스', 'quilts', '#48423b', '#faf5e9'],
  ['A', -283, 'A-008', '애니타임', 'apparel', '#33383b', '#fff9e7'],
  ['A', -265, 'A-012', '레몬상자', 'tarot', '#6d4334', '#ffe6b3'],
  ['A', -215, 'A-021', '미나키즈', 'junior', '#f5efe1', '#51777c'],
  ['D', -266, 'D-016', '클릭', 'apparel', '#454347', '#fff9ec'],
  ['D', -98.25, 'D-057', '바글바글', 'apparel', '#30262a', '#fff0f5'],
  ['C', -181, 'C-028', '제원 · 블레스드진', 'apparel', '#374753', '#f4e7ce'],
  ['B', -107, 'B-052', '보니따', 'apparel', '#705a50', '#faf3e0'],
  ['D', 34, 'D-069·070', '스토리지21', 'apparel', '#324848', '#f7ebd2'],
  ['A', 58, 'A-083', '리스본', 'apparel', '#403f47', '#efe6d2'],
  ['B', 71, 'B-075', '비앤드제이', 'linen', '#6f806b', '#f4efdc'],
  ['D', 76, 'D-086', '헤쎄드', 'bags', '#3c3a44', '#f6e7c7'],
  ['A', 179, 'A-110', '델라', 'apparel', '#766150', '#fff4df'],
  ['A', 231.7, 'A-116', '모노', 'kitchen', '#f6f1e5', '#535d58'],
  ['A', 239.3, 'A-118', '고려주방', 'kitchen', '#263f70', '#fff1ba'],
  ['A', 285, 'A-125', '틸다블루', 'linen', '#5f86ad', '#fff8e8'],
  ['D', 328, 'D-135', '느릅나무', 'linen', '#655f52', '#fff3db'],
  ['B', 290, 'B-122', '숲으로', 'flowers', '#435545', '#fff5dc'],
  ['A', 345, 'A-144', '명플라워', 'flowers', '#675361', '#fff5dd'],
];
// Position between two identified A-row neighbours on the operator's walking tour.
// There are fewer physical bays than leases here. Use one distinct frontage per fit.
const tourBays = [
  [-280.2,'A-009','women'], [-276.7,'A-010','women'], [-268.3,'A-011','men'],
  [-259.9,'A-013','women'], [-255.7,'A-014','women'], [-247.3,'A-015','acc'],
  [-243.8,'A-016','shoes'], [-234.7,'A-017','women'], [-230.5,'A-018','women'],
  [-226.4,'A-019','acc'], [-220.2,'A-020','bags'], [-117.8,'A-042','women'],
  [235.6,'A-117','curtain'],
  [265.4,'A-121','women'], [269.2,'A-122','women'], [273.4,'A-123','acc'],
  [281.8,'A-124','women'], [293.7,'A-128','deco'], [296.5,'A-129','women'],
  [299.3,'A-130','women'], [302.8,'A-131','women'], [307.0,'A-132','bedding'],
  [311.1,'A-134','women'], [315.3,'A-135','women'], [319.5,'A-136','women'],
  [327.2,'A-139','women'], [330.0,'A-140','women'], [332.8,'A-141','women'],
  [335.6,'A-142','acc'], [338.4,'A-143','bedding'],
];
// Operator VR tag order fitted near identified directory bays and between them.
// These positions are approximate; passage openings and photographed shops win.
// Missing tags are intentional where there is no available matching frontage,
// the directory and VR disagree, or the product fixtures do not match the trade.
const tourOtherBays = [
  ['B',-294.2,'B-001','bedding'], ['B',-291.4,'B-002','women'],
  ['B',-288.6,'B-003','women'], ['B',-283.0,'B-005','women'],
  ['B',-280.2,'B-006','acc'], ['B',-277.4,'B-007','women'],
  ['B',-274.6,'B-008','women'], ['B',-268.3,'B-010','women'],
  ['C',-293.5,'C-001','women'], ['C',-289.3,'C-002','women'],
  ['C',-285.1,'C-003','women'], ['C',-280.9,'C-004','women'],
  ['C',-277.4,'C-005','shoes'], ['C',-271.8,'C-007','women'],
  ['C',-268.3,'C-008','women'], ['C',-264.1,'C-009','women'],
  ['C',-251.5,'C-011','phone'], ['C',-247.3,'C-012','bags'],
  ['C',-243.8,'C-013','women'], ['C',-241.0,'C-014','women'],
  ['C',-238.2,'C-015','women'], ['C',-234.7,'C-016','women'],
  ['C',-230.5,'C-017','socks'], ['C',-226.4,'C-018','women'],
  ['C',-211.2,'C-021','women'], ['C',-204.8,'C-023','acc'],
  ['C',-201.1,'C-024','women'], ['C',-192.7,'C-026','bags'],
  ['C',-188.5,'C-027','hats'],
  ['D',-243.3,'D-021','women'],
  ['D',50.1,'D-076','women'], ['D',52.9,'D-077','women'],
  ['D',55.7,'D-078','women'],
];
const unitNames = new Map(gotoUnitGoods.flatMap(shop => shop.units.map(unit => [unit,shop.stores[0]])));
const PLAZA_U0 = 246.0; // west edge of the 중앙광장 crossing (island end, #182–#185)
const G13_DROW_U0 = 361.9; // first south-row unit east of the G13 door bay (#207/#208)
// keep the side of a convex xz polygon where n·p <= c
const clipHalfXZ = (poly, n, c) => { const out = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], da = n[0] * a[0] + n[1] * a[1] - c, db = n[0] * b[0] + n[1] * b[1] - c; if (da <= 0) out.push(a); if ((da < 0) !== (db < 0) && da !== db) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out; };
const dotXZ = (a, b) => a[0] * b[0] + a[1] * b[1];
const PINK_CEILING_PANELS = [-280,-245,-202];
const G13_SIGN_COL = [357.6, 12.6]; // uv of the 동편광장 sign column beside the G13 doors (#205/#206)

export function build(K) {
  const shopArrivals = [];
  const band = K.osmBuilding(1354860678)[0].poly;
  const bandUV = band.map(p => UV(p[0], p[1]));
  const rnd = K.rand(20261106);
  const pick = (pool, r) => { let t = 0; for (const [, w] of pool) t += w; let x = r * t; for (const [k, w] of pool) { x -= w; if (x <= 0) return k; } return pool[0][0]; };

  // Keep structure and gameplay immediate. Shared hall details use rooms; shop stock uses aisle groups.
  // Each callback has a stable local seed so the arrival order never changes shop stock or crowds.
  const shopRows = new Map(), centralSpines = [];
  const detailRooms = [
    [-410, -320.8, '서편 푸드코트'], [-320.8, -220, 'WEST ZONE 서편 통로'],
    [-220, -102.2, 'WEST ZONE 통로'], [-102.2, -10.07, '3호선 홀·중앙 상점'],
    [-10.07, 40.6, '9호선 휴게광장'], [40.6, 150, 'EAST ZONE 서쪽'],
    [150, 260, 'EAST ZONE 의류'], [260, 359.6, 'EAST ZONE 동쪽'],
    [359.6, 443, '동편광장·푸드코트·반포역 접근부'],
  ].map(([u0, u1, name]) => ({ u0, u1, name, jobs: [] }));
  const furnish = (u, fn) => {
    const room = detailRooms.find(r => u >= r.u0 && u < r.u1);
    if (!room) throw new Error('고투몰 detail outside room: ' + u);
    room.jobs.push(fn);
  };

  // Batch neighbouring stock and shoppers along the same aisle. Keep the two
  // sides of the central island independent: its wall can hide one whole aisle.
  function aisleGroup(middle, side) {
    const index = Math.floor((middle - GRID0) / (2 * GRID));
    const key = (side < 0 ? '북' : '남') + ' ' + index;
    let group = shopRows.get(key);
    if (!group) {
      group = { name: '고투몰 진열 구간 ' + key, side, u0: Infinity, u1: -Infinity,
        v0: Infinity, v1: -Infinity, front0: Infinity, front1: -Infinity, jobs: [] };
      shopRows.set(key, group);
    }
    return group;
  }

  function furnishShop(loc, width, depth, job) {
    const [middle] = Lp(loc, width / 2, 0);
    if (!['A', 'B', 'C', 'D'].includes(loc.line)) { furnish(middle, job); return; }
    const row = aisleGroup(middle, ['A', 'B'].includes(loc.line) ? -1 : 1);
    // Stores have solid side partitions and back walls. Other shoppers can see
    // their stock through the open frontage, including the racks just outside it.
    for (const a of [-.24, width + .24]) {
      const [u, front] = Lp(loc, a, 0);
      const [, back] = Lp(loc, a, depth + .22), [, lip] = Lp(loc, a, -.7);
      row.u0 = Math.min(row.u0, u); row.u1 = Math.max(row.u1, u);
      row.v0 = Math.min(row.v0, back, lip); row.v1 = Math.max(row.v1, back, lip);
      row.front0 = Math.min(row.front0, front - .7);
      row.front1 = Math.max(row.front1, front + .7);
    }
    row.jobs.push(job);
  }

  function shopVisible(row, x, y, z) {
    if (y < FL - .6 || y > CY + .6) return true;
    const [u, v] = UV(x, z);
    for (const wall of centralSpines) {
      if (row.side < 0 ? v <= wall.hi + .15 || row.front1 >= wall.lo :
                         v >= wall.lo - .15 || row.front0 <= wall.hi) continue;
      // Intersect rays to the four edges of the visible frontage with the
      // full range of offsets along the contiguous wall. A partially visible
      // group must survive, including when looking diagonally into a crossing.
      const t0 = (wall.lo-v)/(row.front0-v), t1 = (wall.hi-v)/(row.front0-v);
      const t2 = (wall.lo-v)/(row.front1-v), t3 = (wall.hi-v)/(row.front1-v);
      const a = Math.min(t0,t1,t2,t3), b = Math.max(t0,t1,t2,t3);
      const left = Math.min(u + (row.u0-u)*a, u + (row.u0-u)*b);
      const right = Math.max(u + (row.u1-u)*a, u + (row.u1-u)*b);
      if (left > wall.a + .25 && right < wall.b - .25) return false;
    }
    return true;
  }

  // ---------- geometry helpers ----------
  const bx = (u0, u1, v0, v1, y, h, mat, o = {}) => K.box({ x: P((u0 + u1) / 2, (v0 + v1) / 2)[0], z: P((u0 + u1) / 2, (v0 + v1) / 2)[1], y, h, w: Math.abs(u1 - u0), d: Math.abs(v1 - v0), rotY: ROT, mat, skip: o.skip ?? ['bottom'], ...o });
  const wl = (u0, v0, u1, v1, y0, y1, o = {}) => { const a = P(u0, v0), b = P(u1, v1); K.wall(a[0], a[1], b[0], b[1], y0, y1, o); };
  // wall along u at v: plusV = material seen from +v side
  const wallU = (u0, u1, v, y0, y1, o = {}) => wl(Math.min(u0, u1), v, Math.max(u0, u1), v, y0, y1, { ...o, mat: o.plusV ?? o.mat, mat2: o.minusV ?? o.mat });
  const wallV = (u, v0, v1, y0, y1, o = {}) => wl(u, Math.min(v0, v1), u, Math.max(v0, v1), y0, y1, { ...o, mat: o.minusU ?? o.mat, mat2: o.plusU ?? o.mat });
  // tall signs are queued and drawn together at the end so the atlas shelf packer does not waste rows
  const tallSigns = [];
  function flushTallSigns() {
    tallSigns.sort((p, q) => q[1].h * q[1].pxPerM - p[1].h * p[1].pxPerM);
    for (const [t, o] of tallSigns) K.sign(t, o);
    tallSigns.length = 0;
  }
  const sg = (text, u, v, y, w, h, face, o = {}) => { const [x, z] = P(u, v); const opt = { x, z, y, w, h, rotY: FACE[face], pxPerM: 80, ...o }; if (h * opt.pxPerM > 50) tallSigns.push([text, opt]); else K.sign(text, opt); };
  const fq = (mat, u0, v0, u1, v1, y, up = true) => {
    // Raw quads do not apply material.scale; keep apparel's four tiles at 60 cm in local coordinates.
    const tile = mat?.tex === 'gt_apparel_floor' ? 2.4 : mat?.tex === 'gt_floor' ? 1.2 : mat?.tex === 'wood' ? 1.6 : null;
    const uv = tile ? [[u0 / tile, v0 / tile], [u1 / tile, v0 / tile], [u1 / tile, v1 / tile], [u0 / tile, v1 / tile]] : undefined;
    K.quad(mat, R(u0, v0, u1, v1).map(([x, z]) => [x, y, z]), [0, up ? 1 : -1, 0], uv);
  };
  const vq = (mat, u0, v0, u1, v1, y0, y1, face) => { // vertical quad facing `face`
    const a = P(u0, v0), b = P(u1, v1); const n = { '+u': DU, '-u': [-DU[0], -DU[1]], '+v': DV, '-v': [-DV[0], -DV[1]] }[face];
    const uv = mat?.tex === 'gt_station_tile' ? [[0, 0], [Math.hypot(u1 - u0, v1 - v0) / 0.9, 0], [Math.hypot(u1 - u0, v1 - v0) / 0.9, (y1 - y0) / 0.9], [0, (y1 - y0) / 0.9]] : undefined;
    K.quad(mat, [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], [n[0], 0, n[1]], uv);
  };
  const ptsXZ = (uvPoly) => uvPoly.map(([u, v]) => P(u, v));
  const xzRectUV = (x0, z0, x1, z1) => [UV(x0, z0), UV(x1, z0), UV(x1, z1), UV(x0, z1)];
  // Laminated well guards. The shoe, retaining channel, handrail and glass
  // share a single collision line so the clear width stays the same at turns.
  const railXZ = (ax, az, bx2, bz, y = FL) => {
    const L = Math.hypot(bx2 - ax, bz - az);
    if (L < .01) return;
    const dx=(bx2-ax)/L,dz=(bz-az)/L,r=Math.atan2(-dz,dx);
    const boxAt=(s,h,w,t,d,mat)=>{
      K.box({x:ax+dx*s,z:az+dz*s,y:y+h,w,h:t,d,rotY:r,mat,solid:false});
    };
    const metal={tex:'metal',color:0xb8c1bf}, shadow=0x454c4e;
    K.wall(ax,az,bx2,bz,y,y+1.09,{mat:{tex:'glass',color:0x89b6b8},thick:.03});
    boxAt(L/2,.009,L,.104,.142,0x626865);
    boxAt(L/2,.111,L,.037,.148,metal);
    boxAt(L/2,.149,L,.023,.074,shadow);
    boxAt(L/2,1.019,L,.042,.055,shadow);
    boxAt(L/2,1.061,L,.061,.098,metal);
    boxAt(L/2,1.123,L,.012,.083,0xd7dcda);
    const n=Math.max(1,Math.round(L/1.24));
    for(let i=0;i<=n;i++){
      const s=i===0?.028:i===n?L-.028:L*i/n;
      boxAt(s,.16,.039,.869,.048,metal);
      boxAt(s,.146,.089,.11,.079,shadow);
      boxAt(s,.249,.09,.019,.083,metal);
      boxAt(s,.984,.068,.056,.071,0x646967);
      if(i===n||L<.7)continue;
      const c=L*(i+.5)/n;
      for(const h of [.7,.733])boxAt(c,h,L/n-.118,.014,.036,0xbacbcb);
    }
  };
  function edgesAt(u) { const vs = []; for (let i = 0; i < bandUV.length; i++) { const a = bandUV[i], b = bandUV[(i + 1) % bandUV.length]; if ((a[0] <= u) !== (b[0] <= u)) { const t = (u - a[0]) / (b[0] - a[0]); vs.push(a[1] + t * (b[1] - a[1])); } } return vs.sort((p, q) => p - q); }
  function edgesAtV(v) { const us = []; for (let i = 0; i < bandUV.length; i++) { const a = bandUV[i], b = bandUV[(i + 1) % bandUV.length]; if ((a[1] <= v) !== (b[1] <= v)) { const t = (v - a[1]) / (b[1] - a[1]); us.push(a[0] + t * (b[0] - a[0])); } } return us.sort((p, q) => p - q); }
  const vN = u => edgesAt(u)[0];
  const vS = u => { const e = edgesAt(u); return e[e.length - 1]; };
  function lay(u) {
    const n = vN(u), s = vS(u), mid = (n + s) / 2, half = (s - n) / 2;
    // Video aisles have roughly five metres between shop fronts, before racks.
    // Keep the shared station halls and end-plaza approaches at their existing width.
    const retail = u >= -296 && u < 359.6 && !(u >= -102.2 && u < -68.6) && !(u >= -10.07 && u < 40.6);
    const cw = retail ? 5.0 : clamp(half - 3.4 - 4.6, 5.0, 6.0), dO = half - 3.4 - cw;
    return { n, s, mid, cw, dO, fA: n + dO, fB: mid - 3.4, fC: mid + 3.4, fD: s - dO };
  }

  // ---------- textures ----------
  const lcg = (s => () => (s = (s * 16807) % 2147483647) / 2147483647);
  const tx = (key, w, h, scale, draw) => K.texture(key, w, h, (g, W, H) => draw(g, W, H, lcg(key.length * 7919 + 13)), scale);
  const hsl = (h, s, l) => `hsl(${h | 0},${s | 0}%,${l | 0}%)`;
  tx('gt_floor', 256, 256, [1.2, 1.2], (g, W, H, r) => {
    g.fillStyle = '#8e8a84'; g.fillRect(0, 0, W, H);
    // About 18% grain coverage; these 7–9 mm flecks survive the aisle's mip levels.
    for (let i = 0; i < 4200; i++) { g.fillStyle = i % 2 ? '#55534f' : '#ddd9d1'; g.globalAlpha = 0.7; g.fillRect(r() * W, r() * H, 1.5 + r() * 0.5, 1.5 + r() * 0.5); }
    g.globalAlpha = 1;
    g.fillStyle = '#72757a'; for (const p of [0, W / 2]) { g.fillRect(p, 0, 0.6, H); g.fillRect(0, p, W, 0.6); }
  });
  // Warm, satin boards run from the store entrance to its counter. Split
  // the grain at staggered end joints and give each plank its own tone.
  tx('gt_oak',512,1024,[1.68,3.36],(g,w,h,r)=>{
    g.fillStyle='#856446';g.fillRect(0,0,w,h);
    for(let i=0;i<12;i++) {
      const x=w*i/12,b=w/12;
      g.save();g.beginPath();g.rect(x+.56,0,b-.93,h);g.clip();
      const start=-512+Math.floor(488*r());
      for(let y=start;y<h;y+=512){
        const tone=Math.round(148+19*r());
        g.fillStyle='rgb('+tone+','+(tone-25)+','+(tone-53)+')';g.fillRect(x,y+.64,b,511);
        for(let j=0;j<230;j++){
          const u=x+b*r(),v=y+512*r(),l=16+r()*117;
          const c=j%5===0?'rgba(92,55,33,.12)':j%3?'rgba(245,217,167,.09)':'rgba(104,75,51,.17)';
          g.strokeStyle=c;g.lineWidth=.18+r()*1.27;g.beginPath();g.moveTo(u,v);
          g.bezierCurveTo(u+1,v+l*.27,u+Math.sin(v*.051)*2,v+l*.72,u+.6,v+l);g.stroke();
        }
      }
      g.restore();
    }
  });
  // Indirect pool beneath the rail lights and ambient shade along the
  // returns. One baked mask follows the actual opening of each store.
  K.texture('gt_bay_shade',192,192,(g,w,h)=>{
    for(const axis of [0,1]){
      const q=axis?g.createLinearGradient(0,0,0,h):g.createLinearGradient(0,0,w,0);
      q.addColorStop(0,'rgba(37,24,15,.46)');
      q.addColorStop(.12,'rgba(42,31,17,.15)');
      q.addColorStop(.34,'rgba(51,42,28,.013)');
      q.addColorStop(.67,'rgba(49,37,23,.03)');
      q.addColorStop(.9,'rgba(47,38,24,.14)');
      q.addColorStop(1,axis?'rgba(32,24,17,0)':'rgba(30,22,19,.48)');
      g.fillStyle=q;g.fillRect(0,0,w,h);
    }
  },[1,1],{transparent:true,repeat:false});
  K.material('gt_bay_grading',new K.THREE.MeshBasicMaterial({
    map:K.T.custom('gt_bay_shade').tex,transparent:true,depthWrite:false
  }));
  // Diffuse light on the slotted display boards is baked, so switching
  // between shops doesn't add a point light for each shelf or each bulb.
  tx('gt_bay_lighting',1024,1024,[1,1],(g,w,h,r)=>{
    const styles=[
      ['#9e9582','#f4e2c3','#fff7e8','#c7b599','#eee2cc'],
      ['#979895','#ececea','#fffef9','#babab4','#e0dfdb'],
      ['#837a71','#f6dfca','#fff2d8','#ad9b87','#dfc7a7'],
      ['#656059','#c3b5a4','#ffecd3','#847768','#d8c5ae']
    ];
    for(const [i,[dark,base,pool,shadow,bottom]] of styles.entries()){
      g.save();g.translate((i%2)*512,(i>>1)*512);
      g.beginPath();g.rect(0,0,512,512);g.clip();
      const depth=g.createLinearGradient(0,0,0,512);
      for(const [t,c] of [[0,dark],[.033,base],[.061,pool],[.069,shadow],[.119,dark],
        [.22,base],[.462,bottom],[.562,shadow],[.69,bottom],[.925,shadow],[1,dark]])
        depth.addColorStop(t,c);
      g.fillStyle=depth;g.fillRect(0,0,512,512);
      for(let j=0;j<6;j++){
        const x=22+j*94;
        const y=54+(j%2)*17;
        g.save();g.translate(x,y);g.scale(.494,1);
        const lamp=g.createRadialGradient(0,0,0,0,0,253);
        lamp.addColorStop(0,'rgba(255,251,229,.72)');
        lamp.addColorStop(.544,'rgba(255,248,221,.21)');
        lamp.addColorStop(1,'rgba(255,239,216,0)');
        g.fillStyle=lamp;g.fillRect(-253,-253,506,506);g.restore();
      }
      for(let j=0;j<=512;j+=64) {
        g.fillStyle='rgba(66,58,49,.21)';g.fillRect(j,0,1.4,512);
        g.fillStyle='rgba(255,255,239,.69)';g.fillRect(j+1.4,0,.9,512);
      }
      if(i===2)for(let j=0;j<512;j+=7.73){
        g.fillStyle='rgba(111,77,54,.21)';g.fillRect(j,0,3.2,512);
        g.fillStyle='rgba(255,247,203,.35)';g.fillRect(j+2.8,0,1.1,512);
      }
      for(let j=0;j<13000;j++){
        g.fillStyle=j%3?'rgba(44,33,27,.043)':'rgba(252,251,240,.15)';
        g.fillRect(r()*512,r()*512,1.17,1.62+r()*1.15);
      }
      const ends=g.createLinearGradient(0,0,512,0);
      for(const [x,t] of [[0,.42],[.075,.133],[.247,0],[.81,.02],[.95,.174],[1,.446]])
        ends.addColorStop(x,'rgba(32,19,12,'+t+')');
      g.fillStyle=ends;g.fillRect(0,0,512,512);
      g.restore();
    }
  });
  K.material('gt_sales_walls',new K.THREE.MeshBasicMaterial({map:K.T.custom('gt_bay_lighting').tex}));
  function litDisplay(S,W,D,oak,back){
    const i=oak?(S.r<.248?2:0):(S.r>.92?3:1);
    const base=(i%2)*.5,top=1-(i>>1)*.5;
    const uv=[[base+.003,top-.497],[base+.497,top-.497],[base+.497,top-.003],[base+.003,top-.003]];
    function liner(a0,d0,a1,d1,turn){
      const [x,z]=P(...Lp(S,a0,d0)),[u,v]=P(...Lp(S,a1,d1));
      const lo=FL+.017,hi=FL+2.596;
      K.quad('gt_sales_walls',[[x,lo,z],[u,lo,v],[u,hi,v],[x,hi,z]],[Math.sin(turn),0,Math.cos(turn)],uv);
    }
    const face=FACE[S.fr.au?(S.fr.au>0?'+u':'-u'):(S.fr.av>0?'+v':'-v')];
    liner(.056,.064,.056,D-.052,face);
    liner(W-.056,.064,W-.056,D-.052,face+Math.PI);
    if(!back)liner(.054,D-.048,W-.054,D-.048,FACE[outFace(S)]);
  }

  function retailFinish(S,W,D,mat,deck) {
    const floor=(a,d,y)=>{const [x,z]=P(...Lp(S,a,d));return [x,y,z];};
    const bed=y=>[floor(.05,.02,y),floor(W-.05,.02,y),floor(W-.05,D-.05,y),floor(.05,D-.05,y)];
    const uv=[[0,0],[1,0],[1,1],[0,1]];
    if(mat)lquadH(S,.05,W-.05,.02,D-.05,FL+.006,mat,true);
    else{
      const w=(W-.1)/(deck?1.68:2.4),h=(D-.07)/(deck?3.36:2.4);
      K.quad(deck?{tex:'gt_oak',gloss:.32}:M.apparelFloor,bed(FL+.006),[0,1,0],
        uv.map(([a,d])=>[w*a,d*h]));
    }
    K.quad('gt_bay_grading',bed(FL+.012),[0,1,0],uv);
    const opt={solid:false,skip:['bottom']};
    const piers=S.returns??[0,0];
    for(const a of [.061,W-.061]){
      const start=Math.max(.029,piers[Number(a>W/2)]);
      lbox(S,a-.011,a+.011,start,D-.08,FL+.008,.078,deck?0x735943:0x9e9990,opt);
      lbox(S,a-.012,a+.012,start,D-.08,FL+.086,.008,0xc1b8a6,opt);
    }
    lbox(S,piers[0]?.425:.054,W-(piers[1]?.425:.054),.014,.031,FL+.006,.008,0xb6a782,opt);
  }

  tx('gt_apparel_floor', 512, 512, [2.4, 2.4], (g, W, H, r) => {
    g.fillStyle = '#8e8a84'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 16800; i++) { g.fillStyle = i % 2 ? '#55534f' : '#ddd9d1'; g.globalAlpha = 0.7; g.fillRect(r() * W, r() * H, 1.5 + r() * 0.5, 1.5 + r() * 0.5); }
    g.globalAlpha = 1;
    // Four 60 cm tiles within the 2.4 m material repeat.
    g.fillStyle = '#72757a'; for (let p = 0; p < W; p += W / 4) { g.fillRect(p, 0, 1.2, H); g.fillRect(0, p, W, 1.2); }
  });
  // Polished light limestone, narrow metal inserts and perimeter reveals
  // on the .8 m piers. This repeat covers the full height, so the base
  // and the head shadow do not repeat between adjacent slab joints.
  tx('gt_column',256,1024,[.8,3.8],(g,w,h,r)=>{
    const panel=(x,y,W,H)=>{
      g.save();g.beginPath();g.rect(x,y,W,H);g.clip();
      const shift=r()*6|0;
      g.fillStyle='rgb('+(231+shift)+','+(222+shift)+','+(207+shift)+')';g.fillRect(x,y,W,H);
      for(let k=0;k<132;k++){
        const a=r()*W+x,b=r()*H+y;
        const s=4+42*r();
        const fade=g.createRadialGradient(a,b,0,a,b,s);
        fade.addColorStop(0,k%3===0?'rgba(255,252,246,.24)':'rgba(144,119,87,.051)');
        fade.addColorStop(1,'rgba(183,164,128,0)');
        g.fillStyle=fade;g.fillRect(a-s,b-s,s*2,s*2);
      }
      for(let k=0;k<1430;k++){
        g.fillStyle=k%3?'rgba(116,91,61,.13)':'rgba(255,251,248,.29)';
        g.fillRect(x+r()*W,y+r()*H,1+r()*2.1,.73+r()*1.16);
      }
      g.restore();
      g.fillStyle='#9e8e7a';g.fillRect(x,y,W,1.44);
      g.fillStyle='#fff6e8';g.fillRect(x,y+1.56,W,1.14);
    };
    let last=0;
    for(const s of [.14,.72,1.34,1.96,2.58,3.2,3.8]){
      const t=h*s/3.8;panel(0,h-t,w,t-last);last=t;
    }
    for(const x of [0,w-3]){
      g.fillStyle='#716150';g.fillRect(x,0,3,h);
      g.fillStyle='#dfceaf';g.fillRect(x+1.17,0,1.2,h);
    }
    const tone=g.createLinearGradient(0,0,0,h);
    for(const [t,a] of [[0,.44],[.08,.18],[.21,0],[.75,.03],[.95,.09],[1,.49]]){
      tone.addColorStop(t,'rgba(64,55,49,'+a+')');
    }
    g.fillStyle=tone;g.fillRect(0,0,w,h);
  });
  tx('gt_lobby_trim',64,256,[.047,1.3],(g,w,h,r)=>{
    const finish=g.createLinearGradient(0,0,w,0);
    for(const [p,c] of [[0,'#211c18'],[.11,'#594e40'],[.21,'#f0e4c5'],[.34,'#928775'],[.74,'#847766'],[.85,'#f6efe2'],[.94,'#443a31'],[1,'#171613']])finish.addColorStop(p,c);
    g.fillStyle=finish;g.fillRect(0,0,w,h);
    for(let i=0;i<h;i++){
      g.globalAlpha=r()*.18;g.fillStyle=i%2?'#1e1915':'#fffdfa';g.fillRect(0,i,w,1);
    }
    g.globalAlpha=1;
  });
  function dressPier(u,v,h=CY-FL) {
    const foot=FL+.137,y=FL+h-.027;
    const trim={tex:'gt_lobby_trim',gloss:.66};
    for(const side of [-1,1]){
      const e=v+side*.405,k=u+side*.405;
      vq(trim,u-.0235,e,u+.0235,e,foot,y,side>0?'+v':'-v');
      vq(trim,k,v-.0235,k,v+.0235,foot,y,side>0?'+u':'-u');
    }
    bx(u-.407,u+.407,v-.407,v+.407,foot,.019,{tex:'metal',color:0xcfbf9d,gloss:.6},{solid:false});
    bx(u-.414,u+.414,v-.414,v+.414,y,.025,0x7d766b,{solid:false,skip:['top']});
  }
  tx('gt_ceil', 256, 256, [1.2, 1.2], (g, W, H, r) => {
    g.fillStyle = '#efeee9'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 200; i++) { g.fillStyle = 'rgba(0,0,0,0.025)'; g.fillRect(r() * W, r() * H, 3, 3); }
  });
  tx('gt_wall', 128, 256, [1.2, 2.4], (g, W, H, r) => {
    g.fillStyle = '#ece6dc'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(120,100,80,0.05)'; g.fillRect(r() * W, r() * H, 4, 2); }
    g.fillStyle = '#d3cabb'; g.fillRect(0, 0, W, 2); g.fillRect(0, H / 2, W, 2); g.fillRect(0, 0, 2, H);
  });
  tx('gt_station_tile', 128, 128, [0.9, 0.9], (g, W, H) => {
    g.fillStyle = '#e9e9e6'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#bfc2c0';
    for (let p = 0; p < W; p += W / 9) { g.fillRect(p, 0, 0.65, H); g.fillRect(0, p, W, 0.65); }
  });
  tx('gt_clothes', 256, 128, [1.0, 1.15], (g, W, H, r) => {
    g.fillStyle = '#e9e6e0'; g.fillRect(0, 0, W, H); g.fillStyle = '#8a8f96'; g.fillRect(0, 4, W, 4);
    let x = 0; while (x < W) { const w = 5 + r() * 9; const hue = r() < 0.35 ? 0 : r() * 360, sat = hue ? 30 + r() * 50 : 0, lit = hue ? 35 + r() * 45 : 15 + r() * 75; g.fillStyle = hsl(hue, sat, lit); const len = H * (0.55 + r() * 0.42); g.fillRect(x, 10, w - 1, len); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x + w - 2, 10, 1, len); x += w; }
  });
  tx('gt_folded', 128, 256, [1.0, 2.0], (g, W, H, r) => {
    g.fillStyle = '#f2efe9'; g.fillRect(0, 0, W, H);
    for (let s = 0; s < 4; s++) { const y0 = s * H / 4; g.fillStyle = '#c9c2b6'; g.fillRect(0, y0 + H / 4 - 6, W, 6); for (let k = 0; k < 4; k++) { const hue = r() * 360; for (let j = 0; j < 5; j++) { g.fillStyle = hsl(hue, 25 + r() * 40, 40 + r() * 40); g.fillRect(4 + k * W / 4, y0 + H / 4 - 12 - j * 7, W / 4 - 8, 6); } } }
  });
  // NEW-2 / k9_1030: small floral prints on pastel cloth, rather than solid-colour panels.
  for (const [i, base] of ['#f3d9e6', '#cfe3f2', '#f6eec8'].entries()) tx('gt_dress_print_' + i, 128, 256, [0.4, 1.2], (g, W, H, r) => {
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    for (let j = 0; j < 100; j++) {
      const x = r() * W, y = r() * H;
      g.fillStyle = ['#b986a7', '#819eb1', '#b9a379'][i];
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; g.beginPath(); g.ellipse(x + Math.cos(a) * 1.7, y + Math.sin(a) * 2.1, 1.5, 2.2, a, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = '#839578'; g.fillRect(x + 2, y + 3, 1.4, 3.5);
    }
  });
  tx('gt_shoes', 128, 256, [1.0, 2.2], (g, W, H, r) => {
    g.fillStyle = '#f3f1ec'; g.fillRect(0, 0, W, H);
    for (let s = 0; s < 6; s++) { const y = s * H / 6; g.fillStyle = '#b9b2a6'; g.fillRect(0, y + H / 6 - 4, W, 4); for (let k = 0; k < 3; k++) { g.fillStyle = r() < 0.4 ? hsl(25, 40, 15 + r() * 30) : hsl(r() * 360, 30 + r() * 40, 35 + r() * 40); g.fillRect(6 + k * W / 3, y + H / 6 - 16, W / 3 - 14, 12); g.fillRect(6 + k * W / 3, y + H / 6 - 24, 10, 10); } }
  });
  tx('gt_bags', 128, 256, [1.1, 2.2], (g, W, H, r) => {
    g.fillStyle = '#efe9df'; g.fillRect(0, 0, W, H);
    for (let s = 0; s < 4; s++) { const y = s * H / 4; g.fillStyle = '#bdb3a3'; g.fillRect(0, y + H / 4 - 4, W, 4); for (let k = 0; k < 2; k++) { g.fillStyle = r() < 0.5 ? hsl(25, 45, 18 + r() * 25) : hsl(r() * 360, 40, 30 + r() * 35); const bw = W / 2 - 14, bh = 26 + r() * 14; g.fillRect(7 + k * W / 2, y + H / 4 - 4 - bh, bw, bh); g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 2; g.strokeRect(14 + k * W / 2, y + H / 4 - 12 - bh, bw - 14, 10); } }
  });
  tx('gt_acc', 128, 256, [1.0, 2.0], (g, W, H, r) => {
    g.fillStyle = '#2b2b2f'; g.fillRect(0, 0, W, H); g.fillStyle = '#3a3a40'; for (let y = 0; y < H; y += 8) for (let x = 0; x < W; x += 8) g.fillRect(x + 3, y + 3, 2, 2);
    for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? '#e8d27a' : hsl(r() * 360, 60, 70); const x = r() * W, y = r() * H; g.fillRect(x, y, 2, 6 + r() * 8); g.fillRect(x - 2, y + 8, 6, 4); }
  });
  tx('gt_cosme', 128, 256, [1.0, 2.0], (g, W, H, r) => {
    g.fillStyle = '#fbfaf8'; g.fillRect(0, 0, W, H);
    for (let s = 0; s < 6; s++) { const y = s * H / 6; g.fillStyle = '#dad6cf'; g.fillRect(0, y + H / 6 - 3, W, 3); let x = 3; while (x < W - 6) { const w = 5 + r() * 7; g.fillStyle = hsl(r() * 360, 30 + r() * 50, 50 + r() * 40); const h = 10 + r() * 20; g.fillRect(x, y + H / 6 - 3 - h, w - 1, h); x += w; } }
  });
  tx('gt_bedding', 128, 128, [1.0, 1.0], (g, W, H, r) => {
    g.fillStyle = '#e8e2d8'; g.fillRect(0, 0, W, H); let y = 0; while (y < H) { const h = 7 + r() * 9; g.fillStyle = hsl(r() * 360, 15 + r() * 35, 60 + r() * 30); g.fillRect(0, y, W, h - 1); g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, y + h - 2, W, 1); y += h; }
  });
  tx('gt_dishes', 128, 256, [1.0, 2.0], (g, W, H, r) => {
    g.fillStyle = '#f2efe8'; g.fillRect(0, 0, W, H);
    for (let s = 0; s < 5; s++) { const y = s * H / 5; g.fillStyle = '#a99f8f'; g.fillRect(0, y + H / 5 - 4, W, 4); for (let k = 0; k < 4; k++) { g.fillStyle = r() < 0.5 ? '#fdfdfb' : hsl(r() * 360, 30, 70); g.beginPath(); g.arc(16 + k * 31, y + H / 5 - 18, 12, 0, 6.3); g.fill(); g.strokeStyle = hsl(r() * 360, 50, 45); g.lineWidth = 2; g.stroke(); } }
  });
  tx('gt_frames', 256, 256, [1.6, 2.0], (g, W, H, r) => {
    g.fillStyle = '#eee8de'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 9; i++) { const w = 40 + r() * 50, h = 40 + r() * 60, x = r() * (W - w), y = r() * (H - h); g.fillStyle = r() < 0.5 ? '#3a2c20' : '#c9a85a'; g.fillRect(x, y, w, h); const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, hsl(r() * 360, 40, 55)); gr.addColorStop(1, hsl(r() * 360, 50, 35)); g.fillStyle = gr; g.fillRect(x + 5, y + 5, w - 10, h - 10); }
  });
  tx('gt_flowers', 128, 128, [0.9, 0.9], (g, W, H, r) => {
    g.fillStyle = '#3f6b2c'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.3 ? hsl(100 + r() * 40, 50, 30 + r() * 20) : hsl([350, 330, 50, 280, 20, 0, 200][(r() * 7) | 0], 70, 55 + r() * 30); g.beginPath(); g.arc(r() * W, r() * H, 3 + r() * 6, 0, 6.3); g.fill(); }
  });
  tx('gt_curtain', 128, 128, [1.2, 2.4], (g, W, H, r) => {
    let x = 0; while (x < W) { const w = 16 + r() * 22, hue = r() * 360; for (let i = 0; i < w; i++) { g.fillStyle = hsl(hue, 25, 45 + 20 * Math.sin(i / w * 6.28 * 2)); g.fillRect(x + i, 0, 1, H); } x += w; }
  });
  tx('gt_pegs', 128, 256, [1.0, 2.0], (g, W, H, r) => {
    g.fillStyle = '#efece6'; g.fillRect(0, 0, W, H);
    for (let y = 10; y < H; y += 32) for (let x = 6; x < W; x += 20) { g.fillStyle = '#999'; g.fillRect(x + 6, y, 2, 4); g.fillStyle = hsl(r() * 360, 40 + r() * 40, 35 + r() * 45); g.fillRect(x, y + 4, 14, 22); }
  });
  tx('gt_locker', 128, 128, [1.2, 1.2], (g, W, H) => {
    g.fillStyle = '#c7ccd2'; g.fillRect(0, 0, W, H); g.strokeStyle = '#7d858e'; g.lineWidth = 2;
    for (let y = 0; y < H; y += 32) for (let x = 0; x < W; x += 32) { g.strokeRect(x + 1, y + 1, 30, 30); g.fillStyle = '#2f3a46'; g.fillRect(x + 22, y + 12, 4, 8); }
  });
  tx('gt_ad', 128, 256, [1.0, 2.0], (g, W, H, r) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, hsl(r() * 360, 50, 70)); gr.addColorStop(1, hsl(r() * 360, 50, 45)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.fillRect(14, H * 0.62, W - 28, 10); g.fillRect(14, H * 0.70, W - 50, 8);
  });

  // ---------- materials ----------
  K.material('gt_shop_wall', new K.THREE.MeshLambertMaterial({ color: 0xf1efea, emissive: 0x6a6965 }));
  K.material('gt_shop_ceiling', new K.THREE.MeshBasicMaterial({ color: 0xf4f2ee }));
  K.material('gt_storage_glass', new K.THREE.MeshLambertMaterial({ color: 0xe6ecef, emissive: 0x25292b, transparent: true, opacity: 0.85, depthWrite: false, side: K.THREE.DoubleSide }));
  // ceiling: unlit so the white panels read bright underground (Lambert faces pointing down get only ground light)
  K.material('gt_island_polished', new K.THREE.MeshPhongMaterial({ color: 0x4a4c49, shininess: 70, specular: 0x777c78 }));
  // bp_01: pale frosted lift glazing, much less transparent than the stair canopy.
  K.material('gt_lift_glass', new K.THREE.MeshLambertMaterial({ color: 0xc9d4d1, transparent: true, opacity: 0.78, depthWrite: false, side: K.THREE.DoubleSide }));
  K.material('gt_canopy_collision', new K.THREE.MeshBasicMaterial({ visible: false }));
  // Grey granite and finer dark chips under the white ceiling at G6 and
  // the D-057 crossing. Cut four tiles across one repeat, in the mall frame.
  tx('gt_salt_pepper', 512, 512, [2.4,2.4], (g,w,h,r) => {
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const x=128*i,y=128*j,l=132+Math.floor(r()*12);
      g.fillStyle='rgb('+l+','+(l+1)+','+(l-2)+')';
      g.fillRect(x,y,128,128);
    }
    const chips=['#222226','#646664','#393b39','#c3c3b8','#fffef2','#e3ddcc','#524944','#a6b4b0'];
    for(let i=0;i<25500;i++){
      const x=r()*w,y=r()*h,a=r(),s=.3+r()*1.27,t=.48+r()*1.53;
      g.globalAlpha=.25+a*.63;g.fillStyle=chips[r()*8|0];
      g.fillRect(x,y,s,t);
      if(a>.79)g.fillRect(x+s*.4,y-1,.9,t);
    }
    g.globalAlpha=1;
    for(let p=0;p<w;p+=128){
      g.fillStyle='rgba(26,34,36,.72)';g.fillRect(p,0,.94,h);g.fillRect(0,p,w,.94);
      g.fillStyle='rgba(247,242,220,.28)';g.fillRect(p+1,0,.73,h);g.fillRect(0,p+1,w,.73);
    }
  });

  // Three-channel plan. It is shared by both aisles and both station halls.
  // The same lamps drive the reflected ceiling and direct light. The plan is
  // made once, independent of which streamed shopping strip arrives first.
  const promenade=new K.THREE.MeshLambertMaterial({map:K.T.custom('gt_salt_pepper').tex});
  K.material('gt_promenade',promenade);
  const planStart=-400,planLength=840,planDepth=planLength/16;
  const centreLens=[[251.4,5.8,5.5,2.05],[251.4,-4.9,5.5,2.05]];
  function aisleLenses(b,side,u,v) {
    if(side==='S'&&b.k===62)return [
      [u-1.5,v-1.26,1.48,1.06],[u-1.35,v+1.26,1.35,1.04],[u+1.7,v+.12,1.42,1.16]
    ];
    return b.passage||b.k%3===0||side==='S'&&b.k===76?[[u,v,3,1.5]]:[];
  }
  // Line 9 level change. A separate lower ceiling runs from the curved
  // information counter to the garden, with two transverse beams between.
  const lowRow=[-1.15,.42,1.99,3.56,5.13,6.7];
  const lowRails=[3.26,5.13,7,8.87,10.74];
  const gardenPanels=[12.4,14.8,17.2,19.6,22,24.4];
  function receptionCeil(y) {
    fq('gt_soffit',-2,2.8,26.5,12,y,false);
    // Individual panels sit just below the darker joint, visible on
    // approach below the switch from the 3.8 m lobby to this low soffit.
    const hidden={solid:false,skip:['top']};
    const seam=(a,b,c,d)=>bx(a,b,c,d,y-.014,.014,0x898985,hidden);
    for(let i=0;i<=lowRow.length;i++){
      const x=-1.935+i*1.57;
      seam(x-.009,x+.009,2.85,11.95);
    }
    for(const v of [4.195,6.065,7.935,9.805,11.675])seam(-1.96,7.625,v-.009,v+.009);
    for(const [i,u] of lowRow.entries()){
      for(const [j,v] of lowRails.entries()){
        if(j===2&&i%3===1)recessed('gt_cone_vent',u,v,y-.021,.232);
        else downlight(u,v,y-.006,j===4);
      }
    }
    for(const u of [1.21,5.92])for(const v of [4.195,9.805]){
      bx(u-.09,u+.09,v-.07,v+.07,y-.075,.073,0xe8e4da,hidden);
      fq(0xb2a594,u-.052,v-.025,u+.052,v+.025,y-.077,false);
    }
    for(const u of gardenPanels)for(const v of [4.3,6.7,9.1,11]){
      bx(u-.336,u+.336,v-.936,v+.936,y-.018,.021,0x979892,hidden);
      fq(M.led,u-.3,v-.9,u+.3,v+.9,y-.021,false);
    }
    for(const u of [13.6,16,18.4,20.8,23.2,25.6])seam(u-.01,u+.01,2.85,11.94);
  }

  // The suspended baffles in front of D-055 to D-057 run across the
  // aisle, below the edge of the deeper coffer. The burgundy wayfinding
  // ribbon clips under the bottom flanges, facing westbound shoppers.
  const bladeSpan=[-102.34,-90.71,3.556,8.124],bladeCount=32;
  function baffleBay() {
    const [a,b,c,d]=bladeSpan,y=AY-.013,low=y-.204;
    const hidden={solid:false,skip:['top']};
    const inner=0xadaea9,rail=0x737772;
    const diff={tex:'emit',color:0xf7f9ff};
    // Fill the return and attach the furring channels to the concrete.
    bx(a,b,c,d,y,.064,inner,{...hidden,bottom:0xb9b7b0});
    for(const v of [c+.023,d-.023]){
      bx(a,b,v-.024,v+.024,y-.122,.167,0x898982,hidden);
      for(let u=a+.46;u<b-.14;u+=2.07)bx(u-.018,u+.018,v-.025,v+.025,y,.56,rail,hidden);
    }
    for(const v of [c+.47,d-.47]){
      bx(a,b,v-.049,v+.049,y-.061,.083,0x888980,hidden);
      for(let u=a+.155;u<b;u+=1.77)bx(u-.035,u+.035,v-.059,v+.059,y-.074,.071,0xbcc1be,hidden);
    }
    for(let j=0;j<bladeCount;j++){
      const u=a+(j+.5)*(b-a)/bladeCount;
      bx(u-.039,u+.039,c+.092,d-.092,low,.184,0xece9e2,{...hidden,bottom:0xf1efea});
      bx(u-.044,u+.044,c+.088,d-.088,low-.011,.019,0xe4e4de,hidden);
    }
    for(const u of bladeLamps()){
      bx(u-.09,u+.09,c+.261,d-.261,y-.084,.084,0xebece7,hidden);
      fq(diff,u-.066,c+.279,u+.066,d-.279,y-.087,false);
    }
    for(const x of [-95.62,-94,-92.38]){
      bx(x-.025,x+.025,5.58,6.078,AY-.235,.226,rail,hidden);
    }
  }
  function bladeLamps() {
    const [a,b]=bladeSpan;
    return [2,6,10,14,18,22,26,30].map(j=>a+j*(b-a)/bladeCount);
  }

  // The lighting texture and physical fixtures share the same centres.
  // Keep the fan-coil cassettes outside each diffuser's trim and leave
  // room to replace the filter at the nearest column.
  const diningLenses=[
    ...[-375.2,-366.84,-358.45,-350.06,-341.72].map(u=>[u,0,2.71,1.368,3]),
    [-329,0,3,2.1,3],[380.8,-6.73,2.55,1.35,3.5],[389.2,-6.73,2.55,1.35,3.5]
  ];
  const diningPiers=[[-343.3,-13.4,.5],[-335.5,7,.55],[377,1.4,.3],[392,4.5,.45]];
  for(const u of [-345.8,-354.2,-362.6,-371])for(const v of [-8,0,8])diningPiers.push([u,v,.35]);
  for(const u of [376.6,385,393.4])for(const v of [-8,8])diningPiers.push([u,v,v<0?.3:.45]);
  const diningHangers=[];
  for(const u of [373.6,381.6,389.6])for(const x of [u+.07,u+5.43]){
    diningHangers.push([x,-10.552,.067]);
    if(u<389)diningHangers.push([x,2.552,.067]);
  }
  const diningSupports=[...diningPiers,...diningHangers];
  function ceilingSpace(x,z,r){
    if(diningSupports.some(([u,v,a])=>Math.max(Math.abs(x-u),Math.abs(z-v))<a+r+.08))return false;
    return diningLenses.every(([u,v,a,b])=>{
      const dx=Math.max(0,Math.abs(u-x)-r),dz=Math.max(0,Math.abs(v-z)-r);
      return (dx/(a+.196))**2+(dz/(b+.196))**2>1;
    });
  }
  const diningAir=[];
  for(let u=-378;u<-331;u+=6)for(const v of [-13,-7,-2.56,4.98,11,17]){
    if(K.pointInPoly(u,v,bandUV)&&ceilingSpace(u,v,.45))diningAir.push([u,v,3]);
  }
  for(const u of [374,382.84,391.8,396.4])for(const v of [-9.8,10.8]){
    if(ceilingSpace(u,v,.45))diningAir.push([u,v,3.5]);
  }
  const spotSpace=(u,v)=>ceilingSpace(u,v,.124)&&
    !diningAir.some(([x,z])=>Math.max(Math.abs(x-u),Math.abs(z-v))<.677);
  function westKitchenLamps(put){
    for(let i=0;i<25;i++){
      const u=-380.61+2.064*i;
      for(const v of [-15.36,-12.17,-10.34,-7.26,-4.83,-2.4,2.4,4.95,7.68,10.73,13.78,16.86]){
        const z=v===16.86?Math.min(v,vS(u)-.321):v;
        if(spotSpace(u,z)&&K.pointInPoly(u,z,bandUV))put(u,z,z < -5.64 || z > 5.68);
      }
    }
  }
  function eastKitchenLamps(put){
    for(let u=370;u<398;u+=1.8){
      for(const v of [-11.5,-7,6,12])if(spotSpace(u,v))put(u,v,true);
    }
  }
  function eastAisleLamps(put){
    for(let u=379;u<398;u+=2.4)for(const v of [-1.8,1.8])if(spotSpace(u,v))put(u,v,false);
  }

  function shopPlan(bays) {
    K.texture('gt_light_plan',4096,256,(g,w,h)=>{
      g.fillStyle='#560000';g.fillRect(0,0,w,h);
      g.scale(w/planLength,h/planDepth);g.translate(-planStart,planDepth*.5);
      const falloff=(x,z,rx,rz,core,edge='#000000')=>{
        g.save();g.translate(x,z);g.scale(rx,rz);
        const fade=g.createRadialGradient(0,0,0,0,0,1);
        fade.addColorStop(0,core);fade.addColorStop(1,edge);
        g.fillStyle=fade;g.fillRect(-1,-1,2,2);g.restore();
      };
      g.globalCompositeOperation='lighter';
      const spot=(u,v,warm=false)=>{
        falloff(u,v,1.8,2.13,warm?'#310008':'#360000');
        falloff(u,v,.37,.37,warm?'#00ff68':'#00ff00');
      };
      const lens=(u,v,a,b)=>{
        falloff(u,v,a+2,b+2.13,'#510000');
        g.fillStyle='#006600';g.beginPath();g.ellipse(u,v,a,b,0,0,Math.PI*2);g.fill();
      };
      const tray=(x,z,a,b)=>{
        falloff(x,z,a+1.5,b+2.2,'#640014');
        for(const i of [.17,.65,1.13])for(const s of [-1,1]){
          g.fillStyle='#00bd88';
          g.fillRect(x-a+i,z+s*(b-i)-.075,2*(a-i),.15);
          g.fillRect(x+s*(a-i)-.075,z-b+i,.15,2*(b-i));
        }
      };
      for(const b of bays){
        const y=b.L,ua=GRID0+b.k*GRID,u=ua+GRID/2;
        if(b.k===67||b.k===68||b.sec.key==='l9'&&u>-1.8&&u<32)continue;
        const hall=b.sec.key==='l3'||b.sec.key==='l9';
        const end=b.sec.key==='wplaza'||b.sec.key==='eplaza';
        for(const [c0,c1,side] of [[y.fA,y.fB,'N'],[y.fC,y.fD,'S']]){
          const v=(c0+c1)/2;
          const lenses=hall||end?[]:aisleLenses(b,side,u,v);
          if(hall&&b.k===26&&side==='S')continue;
          if(hall)tray(u,v,(GRID-.4)*.5,(c1-c0-.5)*.5);
          if(end)lens(u,v,3.07,1.42);
          else if(lenses.length)for(const l of lenses)lens(...l);
          else for(const x of [ua+1.4,ua+4.2,ua+7])spot(x,v,true);
          if(!hall)for(let x=ua+.7;x<ua+GRID-.2;x+=1.5){
            spot(x,c0+.65);spot(x,c1-.65);
          }
        }
        if(!b.central){
          if(hall)tray(u,y.mid,(GRID-.4)*.5,3.15);
          else for(let v=y.fB+1.2;v<y.fC-.8;v+=2.7)lens(u,v,2.67,.77);
        }
      }
      for(const u of bladeLamps()){
        falloff(u,5.84,1.76,3.517,'#510000');
        g.fillStyle='#008300';g.fillRect(u-.127,3.836,.254,4.008);
      }
      for(const l of centreLens)lens(...l);
      for(let u=243;u<258;u+=1.5)for(const v of [-7.7,-1.4,2.4,9.4,12.3])if(v<9||u>246.5&&u<254.5)spot(u,v);
      for(const [i,u] of lowRow.entries())for(const [j,v] of lowRails.entries()){
        if(j!==2||i%3!==1)spot(u,v,j===4);
      }
      for(const u of [8,10.5])for(const t of [-.24,.24]){
        g.fillStyle='#00bf00';g.fillRect(u+t-.1,2.95,.2,8.9);
        falloff(u+t,7.4,1.91,5.2,'#370000');
      }
      for(const u of gardenPanels)for(const v of [4.3,6.7,9.1,11]){
        falloff(u,v,2.7,3.12,'#390000');
        g.fillStyle='#009f00';g.fillRect(u-.3,v-.9,.6,1.8);
      }

      // Low-contrast pools from the downlights and the translucent plenum
      // at the west end of the long east food aisle.
      const kitchenSpot=(u,v,warm)=>{
        falloff(u,v,2.47,2.85,warm?'#250006':'#300000');
        falloff(u,v, .267,.267,warm?'#008353':'#009000');
      };
      westKitchenLamps(kitchenSpot);
      eastKitchenLamps(kitchenSpot);
      eastAisleLamps(kitchenSpot);
      g.fillStyle='#16412a';g.fillRect(368.5,-3,10,6);
      for(const [u,v,a,b] of diningLenses)lens(u,v,a,b);
      for(let u=403.5;u<441;u+=3)for(const v of [-1.6,1.15]){
        falloff(u,v,2.9,3.16,'#460000');
        g.fillStyle='#00cc00';g.fillRect(u-.088,v-.6,.176,1.2);
      }
      for(let u=-378;u<-346;u+=2.6)falloff(u,-15.92,2.63,2.5,'#23000c');
      for(let u=371;u<396;u+=2.8)for(const v of [-13.6,6.4])falloff(u,v,2.89,2.41,'#3c0012');
      g.globalCompositeOperation='source-over';
      const base=(u,v,a=1.43,b=1.36)=>falloff(u,v,a,b,'rgba(0,0,0,.89)','rgba(0,0,0,0)');
      // Contact along the solid wall sections and the structural grid.
      for(const [u,v,a] of diningPiers)base(u,v,a*2.1+.445,a*2.1+.445);
      for(const shift of [-restStraight,0,restStraight])base(restU,restV+shift,2.52,2.51);
      for(const [u,v,a,b] of [[9.5,3.5],[20.5,11.3],[11.8,5.4],[16.1,10.15,5.21,2.93],[-.15,10.4,2.74,1.8],[251.7,6.55],[253.1,11.25]])base(u,v,a,b);
      for(const b of bays){
        const {fA,fB,fC,fD}=b.L;
        const inner=b.central&&bays[b.k-1]?.central;
        for(const [i,v] of [fA,fD,fB,fC].entries()){
          if(i>1&&b.ua>=-320.8&&b.ua< -298||blocked(b.ua,v-.4,v+.4))continue;
          const sign=[-1,1,1,-1][i];
          base(b.ua,v+sign*.22);
          if((i<2||inner)&&!b.passage)base(b.uc,v+sign*.39,(b.ub-b.ua)*.77,1.13);
        }
      }
    },[1,1],{srgb:false,repeat:false});
  }
  promenade.customProgramCacheKey=()=>'gt-granite-v3';
  promenade.onBeforeCompile=shader=>{
    const T=K.THREE;
    shader.uniforms.mallPlan={value:K.T.custom('gt_light_plan').tex};
    shader.uniforms.restSeat={value:new T.Vector3(restU,restV,restStraight)};
    shader.uniforms.mallFrame={value:new T.Vector4(...O,...DU)};
    shader.uniforms.mallAtlas={value:new T.Vector4(-planStart/planLength,.5,1/planLength,-1/planDepth)};
    shader.vertexShader='varying vec3 vMall;\n'+shader.vertexShader.replace(
      '#include <project_vertex>','#include <project_vertex>\n vMall=(modelMatrix*vec4(transformed,1.)).xyz;');
    shader.fragmentShader='varying vec3 vMall;uniform sampler2D mallPlan;uniform vec3 restSeat;uniform vec4 mallFrame,mallAtlas;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      mat2 mallRotation=mat2(mallFrame.z,-mallFrame.w,mallFrame.w,mallFrame.z);
      vec2 uvStone=mallRotation*(vMall.xz-mallFrame.xy);
      vec2 plan=uvStone*mallAtlas.zw+mallAtlas.xy;
      vec3 grain=texture2D(map,uvStone/2.4).rgb;
      float shade=texture2D(mallPlan,plan).r;
      diffuseColor.rgb*=grain*(.535+.854*shade);
      // The central gallery is dark cut stone, with ivory rings below
      // its round lights. Inlay shares the granite grain and reflection.
      if(uvStone.x > -376.95 && uvStone.x < -340.21 && abs(uvStone.y)<1.819){
        float tx=uvStone.x+375.2;
        float dx=mod(tx+4.195,8.39)-4.195;
        float z=abs(uvStone.y);
        float radius=length(vec2(dx,z));
        float aa=clamp(fwidth(radius),.004,.147);
        float ring=min(abs(radius-.445)-.034,abs(radius-1.12)-.052);
        float border=abs(z-1.52)-.046;
        float joint=abs(abs(dx)-3.29-z*.524)-.034;
        float mark=min(min(border,ring),max(joint,z-1.53));
        float ivory=1.-smoothstep(-aa,aa,mark);
        vec3 slab=grain*vec3(.324,.425,.503);
        vec3 trim=grain*vec3(1.94,1.86,1.616)+vec3(.129,.135,.134);
        diffuseColor.rgb=mix(slab,trim,ivory)*(.662+.648*shade);
      }
      vec2 reflected=mallRotation*(vMall.xz-cameraPosition.xz);
      float eye=max(.6,cameraPosition.y-vMall.y);
      float angle=length(reflected)/eye;
      vec2 aim=uvStone+reflected*(2.66/eye);
      float soffit=aim.x>-2.&&aim.x<26.5&&aim.y>2.8&&aim.y<12.?2.66:3.24;
      if(uvStone.x < -329.)soffit=3.;
      if(uvStone.x > 368.3)soffit=uvStone.x>398.3?2.95:abs(aim.y)<4.5?(aim.x>378.5?3.:3.3):3.5;
      vec2 ceiling=uvStone+reflected*(soffit/eye)+(grain.rg-.245)*vec2(.158,.17);
      vec3 lightMapMall=texture2D(mallPlan,ceiling*mallAtlas.zw+mallAtlas.xy,1.04).rgb;
      float dining=step(368.3,uvStone.x)+step(uvStone.x,-329.);
      float glint=mix(1.,.64,dining)*lightMapMall.g*(.51+grain.g)*(.91+.08*min(angle,4.));
    `).replace('#include <opaque_fragment>',`
      vec3 tint=mix(vec3(.94,.967,1.),vec3(1.,.908,.721),min(1.,lightMapMall.b*2.));
      outgoingLight+=tint*glint*.31*smoothstep(.109,.41,shade);
      vec2 bench=abs(uvStone-restSeat.xy);
      bench.y=max(0.,bench.y-restSeat.z);
      float lamp=max(0.,length(bench)-1.463);
      outgoingLight+=vec3(.684,.361,.071)*exp2(-lamp*8.3);
      outgoingLight+=vec3(.223,.098,.012)*exp2(-lamp*2.48);
      #include <opaque_fragment>
    `);
  };

  // The bulkhead picks up a pool of light around each recessed can,
  // leaving the gaps, metal rings and the return air slots visible.
  function soffitSurface(key,map,base) {
    const mat=new K.THREE.MeshBasicMaterial({color:base,map});
    mat.customProgramCacheKey=()=>'gt-ceiling-falloff';
    mat.onBeforeCompile=shader=>{
      shader.uniforms.lightCeil={value:K.T.custom('gt_light_plan').tex};
      shader.uniforms.frameCeil={value:new K.THREE.Vector4(...O,...DU)};
      shader.uniforms.atlasCeil={value:new K.THREE.Vector4(-planStart/planLength,.5,1/planLength,-1/planDepth)};
      shader.vertexShader='varying vec2 uvCeil; uniform vec4 frameCeil,atlasCeil;\n'+shader.vertexShader.replace(
        '#include <project_vertex>',`
        #include <project_vertex>
        vec2 dXZ=(modelMatrix*vec4(transformed,1.)).xz-frameCeil.xy;
        vec2 dUV=mat2(frameCeil.z,-frameCeil.w,frameCeil.w,frameCeil.z)*dXZ;
        uvCeil=dUV*atlasCeil.zw+atlasCeil.xy;
      `);
      shader.fragmentShader='varying vec2 uvCeil;uniform sampler2D lightCeil;\n'+shader.fragmentShader;
      shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec3 plan=texture2D(lightCeil,uvCeil).rgb;
        vec3 bounce=texture2D(lightCeil,uvCeil,3.25).rgb;
        diffuseColor.rgb*=.535+.395*plan.r;
        diffuseColor.rgb+=mix(vec3(.75,.83,.9),vec3(.93,.78,.52),min(1.,2.*plan.b))*(plan.g*.38+bounce.g*.33);
      `);
    };
    K.material(key,mat);
  }
  const plaster=K.T.custom('gt_ceil').tex;
  soffitSurface('gt_soffit',plaster,0xf2efeb);
  soffitSurface('gt_ceil_u',plaster,0xf3f2ef);
  function inset(key,stops) {
    K.texture(key,128,128,(g,w,h)=>{
      g.clearRect(0,0,w,h);
      const fade=g.createRadialGradient(64,64,0,64,64,64);
      for(const [r,c] of stops)fade.addColorStop(r,'#'+c);
      g.fillStyle=fade;g.beginPath();g.arc(64,64,63,0,Math.PI*2);g.fill();
    });
    K.material(key,new K.THREE.MeshBasicMaterial({map:K.T.custom(key).tex,alphaTest:.47}));
  }
  for(const warm of [false,true])inset(warm?'gt_warm_spot':'gt_white_spot',[
    [0,'ffffff'],[.52,warm?'fffaf2':'f8fdff'],[.66,warm?'ffeec7':'ebf5ff'],
    [.72,'e9e6df'],[.745,'8b8782'],[.78,'56575a'],[.81,'fefefe'],[.93,'d6d5d1'],[.96,'807d78'],[1,'adaca6']
  ]);
  const grille=[[0,'e8e4de'],[.19,'c7c5bf']];
  for(const s of [.2,.36,.52,.68])grille.push([s,'696960'],[s+.041,'43423b'],[s+.082,'fcfaf7'],[s+.144,'acaea6']);
  inset('gt_cone_vent',[...grille,[.85,'53534f'],[.89,'f4f3ee'],[.955,'dedbd2'],[.97,'7e7c77'],[1,'b8b7b0']]);
  function recessed(key,u,v,y,r){
    const corners=R(u-r,v-r,u+r,v+r).map(([x,z])=>[x,y,z]);
    K.quad(key,corners,[0,-1,0],[[0,0],[1,0],[1,1],[0,1]]);
  }

  const M = {
    // gm-D2: soften the kit's warm reflection blend; a cool tint keeps the filmed grey stone neutral.
    floor: { tex: 'gt_floor', color: 0xffffff, scale: [1.2, 1.2], gloss: 0.7 }, apparelFloor: { tex: 'gt_apparel_floor', color: 0xffffff, scale: [2.4, 2.4], gloss: 0.7 }, darkStone: { tex: 'gt_floor', color: 0x464943, gloss: 0.5 }, ceil: { tex: 'gt_ceil_u', scale: [1.2, 1.2] }, wall: { tex: 'gt_wall' }, fascia: 'gt_shop_wall', part: 'gt_shop_wall',
    col: { tex: 'gt_column', gloss: 0.3 }, spine: 0xe9e4dc, led: { tex: 'emit', color: 0xf2f5f4 }, ledWarm: { tex: 'emit', color: 0xffe5b8 },
    steel: 0xb9bec4, dark: 0x2f3337, wood: { tex: 'wood', color: 0xc8a27a }, granite: { tex: 'gt_floor', color: 0xb6b4ae, gloss: 0.3 },
  };

  // Downlights and oval coves traced from 01/14/16/19. All are merged geometry.
  const ellipse = (u, v, ru, rv, seg = 24) => Array.from({ length: seg }, (_, i) => P(u + Math.cos(i * Math.PI * 2 / seg) * ru, v + Math.sin(i * Math.PI * 2 / seg) * rv));
  // The rest area beside D-057 has rounded ends, a low white seat,
  // a lit plinth and a raised planting bed (tour 1 and 8). Centre the
  // island between the existing piers, clear of both eastbound walks.
  const restU=-97.48,restV=.035,restStraight=1.84;
  function restOutline(radius) {
    const rim=[];
    for(const side of [1,-1])for(let j=0;j<=18;j++){
      const a=Math.PI*j/18;
      rim.push(P(restU+side*radius*Math.cos(a),restV+side*(restStraight+radius*Math.sin(a))));
    }
    return rim;
  }
  K.texture('gt_occlusion',96,96,(g,w,h)=>{
    const fade=g.createRadialGradient(48,48,0,48,48,48);
    fade.addColorStop(0,'rgba(29,22,13,.6)');
    fade.addColorStop(.39,'rgba(24,17,11,.39)');
    fade.addColorStop(1,'rgba(19,18,12,0)');
    g.fillStyle=fade;g.fillRect(0,0,w,h);
  },[1,1],{transparent:true,repeat:false});
  K.material('gt_contact',new K.THREE.MeshBasicMaterial({
    map:K.T.custom('gt_occlusion').tex,transparent:true,depthWrite:false,
  }));
  function restContact(x,z,rotY) {
    const sn=Math.sin(rotY),cs=Math.cos(rotY);
    const shadow=(offset,front,y,w,d)=>{
      const Q=(a,b)=>[x+(a+offset)*cs+(b+front)*sn,FL+y,z-(a+offset)*sn+(b+front)*cs];
      K.quad('gt_contact',[Q(-w,-d),Q(w,-d),Q(w,d),Q(-w,d)],[0,1,0],[[0,0],[1,0],[1,1],[0,1]]);
    };
    shadow(0,-.019,.444,.374,.323);
    shadow(0,.485,.019,.413,.457);
    for(const a of [-.115,.115])shadow(a,.464,.021,.119,.233);
  }

  // Equipment by the central rest island (tour 1, 8 and 14). Reuse
  // the pier as the back of the cabinet and leave a clear return around it.
  function fireStand(u,v){
    const brush={tex:'metal',color:0xbfc1bd,gloss:.51};
    const ink=0x202427,red=0xb3242a;
    const part=(a,b,c,d,h,t,m)=>bx(u+a,u+b,v+c,v+d,FL+h,t,m,{solid:false});
    // Fire station on the side return, below a slim red locator.
    part(.403,.477,-.247,.268,0,2.25,0xa62329);
    part(.475,.491,-.194,.208,.324,1.151,0x7f151c);
    part(.477,.777,-.222,.231,0,.107,red);
    for(const dv of [-.108,.108]){
      const [x,z]=P(u+.619,v+dv);
      for(const [h,r,t,m] of [[.097,.091,.418,red],[.113,.094,.045,ink],[.18,.093,.159,0xe6e1d9],[.512,.052,.057,brush]]){
        K.cyl({x,z,y:FL+h,r,h:t,seg:12,solid:false,mat:m});
      }
      part(.562,.716,dv-.016,dv+.016,.565,.026,ink);
    }
    sg('소화기',u+.483,v,FL+2.068,.367,.158,'+u',{bg:'#b52a31',fg:'#fff',pxPerM:200});
  }
  function safetyPier(u,v) {
    const brush={tex:'metal',color:0xbfc1bd,gloss:.51};
    const body=0xe0ded8,ink=0x202427,red=0xb3242a;
    const part=(a,b,c,d,h,t,m,solid=false)=>bx(u+a,u+b,v+c,v+d,FL+h,t,m,{solid});
    const text=(s,x,z,h,w,d,bg=null,fg='#faf9f5',ppm=255)=>
      sg(s,u+x,v+z,FL+h,w,d,z>0?'+v':'-v',{bg,fg,pxPerM:ppm});
    // Twin compartments, push latches, recessed inspection windows and
    // the low skirting. The two reveals have different shelf dimensions.
    part(-.434,.434,.406,.811,0,1.584,brush,true);
    part(-.431,.431,.806,.821,.104,1.405,0x545956);
    for(const x of [-.205,.205]) {
      for(const h of [.113,.821]){
        const t=h>.5?.645:.684;
        part(x-.203,x+.203,.822,.844,h,t,body);
        part(x-.139,x+.139,.844,.852,h+.12,t-.22,0x292e2c);
        const c=x>0?0xb52c20:0xcc9321;
        part(x-.094,x+.092,.852,.86,h+.18,t-.331,c);
        part(x-.062,x+.061,.86,.864,h+.206,.113,0xedeae1);
        part(x-.056,x+.057,.855,.865,h+t-.176,.067,ink);
        part(x-.139,x+.139,.867,.871,h+.117,t-.213,{tex:'glass',color:0xd5e5eb});
        part(x+.158,x+.184,.849,.874,h+.277,.122,brush);
        part(x-.14,x+.139,.845,.854,h+.051,.032,0xa1a398);
      }
    }
    for(const x of [-.35,.35])part(x-.032,x+.032,.775,.858,.01,.098,0x747571);
    part(-.426,.426,.811,.862,1.482,.095,red);
    text('비 상 용 품 함',0,.868,1.53,.696,.067);
    part(-.38,.38,.449,.516,1.578,.23,ink);
    part(-.571,.571,.412,.551,1.732,.702,ink);
    part(-.535,.535,.548,.56,1.769,.631,{tex:'emit',color:0x234263});
    part(-.533,.533,.562,.573,1.77,.123,0x141e2b);
    for(let j=0;j<7;j++)part(-.506+j*.151,-.383+j*.151,.559,.569,1.924,.065+((j*7)%5)*.034,[0x7aa7b6,0x688da2,0x7d9294][j%3]);
    text('고투몰 소식',0,.575,2.255,.79,.165);
    text('강남터미널 지하도상가',0,.577,1.833,.875,.072);
    fireStand(u,v);
    // The reverse doubles as a directory, readable on the north approach.
    part(-.384,.384,-.485,-.407,.17,2.37,0x383b3a);
    part(-.37,.37,-.497,-.481,.235,2.277,0x1c2021);
    text('종합안내',0,-.503,2.365,.581,.132);
    for(const [i,t] of ['출구 안내','고속터미널역','중앙광장','동편광장','서편광장'].entries()){
      const y=2.093-i*.345;
      part(.216,.324,-.507,-.495,y-.064,.128,{tex:'emit',color:[0x3d9baa,0xdd7924,0x489471,0x9680c3,0xb26189][i]});
      text(t,-.025,-.512,y,.414,.111);
      text(i===4?'→':'←',-.285,-.513,y,.099,.12);
      part(-.329,.332,-.506,-.496,y-.158,.007,0x747773);
    }
    part(-.36,.36,-.512,-.499,.224,.069,{tex:'emit',color:0xe87f97});
    // White attendant equipment on the opposite side of the face.
    part(-.838,-.452,.312,.797,0,1.253,0xe8e6e1,true);
    part(-.851,-.444,.304,.81,1.25,.055,brush);
    part(-.773,-.515,.793,.812,.879,.246,0x47504c);
    part(-.759,-.53,.817,.824,.991,.118,0xccceca);
    part(-.826,-.466,.796,.804,.09,.021,brush);
    text('분리수거',-.645,.813,.748,.324,.075,'#dddcd5','#313a37');
  }

  function restIsland() {
    const rim=(r,low,high,mat,opts={})=>K.prism(restOutline(r),FL+low,FL+high,{mat,solid:false,...opts});
    const solid={solid:true,bottom:false};
    const led={tex:'emit',color:0xffdf9f};
    const metal={tex:'metal',color:0xb39f79,gloss:.38};
    rim(1.41,0,.154,metal,{bottom:false,top:false});
    rim(1.426,.068,.138,led);
    rim(1.527,.155,.18,metal);
    rim(1.55,.18,.441,0xe8e3d8,{...solid,side:0xdfd9ce,top:false});
    rim(1.551,.43,.441,0xebe8de);
    rim(1.02,.441,.461,0xc2b69a);
    rim(.996,.451,.835,0xdcd7cb,solid);
    rim(1.007,.813,.835,metal);
    rim(.992,.836,.86,0xf5f0e3);
    rim(.918,.858,.869,0x483b29);
    // Separate the manufactured stone sections, including the two ends.
    for(const k of [-1,1])for(const offset of [-restStraight,0,restStraight]){
      const v=restV+offset;
      fq(0x9e9b91,restU+k, v-.005,restU+k*1.549,v+.005,FL+.443);
    }
    for(const k of [-1,1]){
      const v=restV+k*restStraight;
      fq(0x9e9b91,restU-.005,v+k,restU+.005,v+k*1.549,FL+.443);
    }
    // The leaves curve out over the rim. Each has a raised vein and
    // two differently lit halves, with darker foliage toward the stem.
    const rng=K.rand(121217),leaves=[0x385335,0x6c803c,0x739542,0x5c7839,0x759956,0x496832];
    const point=(u,v,h)=>{const [x,z]=P(u,v);return [x,FL+h,z];};
    for(let i=0;i<79;i++){
      const axial=(rng()-.5)*restStraight*2,dir=rng()*Math.PI*2;
      const spread=Math.sqrt(rng())*.893;
      const u=restU+spread*Math.cos(dir),v=restV+axial+spread*Math.sin(dir);
      const lift=.13+rng()*.39+(1-spread)*.37;
      for(let k=0;k<6;k++){
        const a=dir+k*2.39996,dx=Math.cos(a),dz=Math.sin(a);
        const l=.13+rng()*.206,w=.045+rng()*.037;
        const vertex=(t,r,h)=>point(u+l*t*dx-w*r*dz,v+l*t*dz+w*r*dx,.865+h*lift);
        const root=vertex(0,0,0),left=vertex(.68,-1,.8),right=vertex(.68,1,.78);
        const mid=vertex(.61,0,.92),tip=vertex(1,0,.68+rng()*.52);
        const material=leaves[(rng()*leaves.length)|0];
        K.quad(material,[root,left,tip,mid],[.42, .85,-.32]);
        K.quad(material,[root,mid,tip,right],[-.31,.91,.27]);
      }
    }
    // Low cover and trailing shoots soften the cut edge, with a second,
    // darker tier of fine leaves below the upright ones.
    const fern=[0x495b2e,0x627035,0x778845,0x88a051,0x486836,0x435630,0x607c41];
    function blade(u,v,h,angle,len,bend,span,material) {
      const dx=Math.cos(angle),dz=Math.sin(angle);
      const node=(t,side,elevation)=>point(u+len*t*dx-side*dz*span,v+len*t*dz+side*dx*span,h+elevation);
      const root=node(0,0,0),mid=node(.51,0,bend*.43+.046),end=node(1,0,bend);
      const n1=[-.15,.962,.131],n2=[.41,.84,-.31];
      K.quad(material,[root,node(.42,-1,bend*.49+.009),end,mid],n1);
      K.quad(material,[root,mid,end,node(.41,1,bend*.43+.019)],n2);
    }
    const leafColour=()=>fern[rng()*fern.length|0];
    for(let j=0;j<194;j++){
      const side=j%2?1:-1,a=rng()*Math.PI*2;
      const r=.91*Math.sqrt(rng()),u=restU+r*Math.cos(a),v=restV+(j%3?side*restStraight:0)+r*Math.sin(a);
      const at=j%3?v:restV+restStraight*(rng()*2-1);
      for(let k=0;k<5;k++)blade(u,at,.931+rng()*.066,a+k*1.263,.11+rng()*.18,(rng()-.13)*.163,.054+rng()*.043,leafColour());
    }
    for(let i=0;i<96;i++){
      const side=i%2?1:-1,t=i>>1;
      const a=t<27?(t/27-.5)*Math.PI+side*Math.PI/2:side===1?0:Math.PI;
      const dy=t<27?side*restStraight:(t-27)/20*2*restStraight-restStraight;
      const x=Math.cos(a),z=Math.sin(a);
      const reach=.1+rng()*.17;
      for(let k=0;k<4;k++){
        const r=.815+.065*k;
        blade(restU+r*x,restV+dy+r*z,.988-reach*.19*k,a+(rng()-.5)*1.4,
          .16+rng()*.1,k<2?.012-rng()*.071:-reach*.5,.061,leafColour());
      }
    }

    // Front-facing curved ends plus the straight sides. Leave an unoccupied
    // portion opposite the passage and avoid the space between the piers.
    const sit=(u,v,rotY,id)=>{
      const [x,z]=P(restU+u,restV+v);
      restContact(x,z,rotY);
      K.person(x,FL,z,{sit:true,rotY,h:1.58+.045*(id%5),
        shirt:[0x474b52,0x50373f,0xbcb0a4,0x252d37,0x5b596e,0x747660][id%6],
        pants:[0x333334,0x395368,0x3e3634,0x6f6e6c][id%4]});
    };
    for(const [id,a] of [.32,.94,1.53,2.17,2.8].entries()){
      sit(Math.cos(a)*1.365,restStraight+Math.sin(a)*1.365,FACE['+u']-a,id);
    }
    for(const [i,v] of [-1.34,-.34,1.26].entries())sit(-1.37,v,FACE['-u'],i+5);
    sit(1.37,.37,FACE['+u'],8);
    sit(.08,-restStraight-1.353,FACE['-v'],9);
  }

  // Hand off one continuous strip across each streamed boundary. Shift
  // the west plaza south aisle away from the two stone pier footings.
  function seamV(k,side) {
    if(side==='S'&&k<=2)return 6.95;
    if(k===67||k===69)return side==='S'?6.35:-5.65;
    if(k===NB)return side==='S'?6.28:-5.66;
    if(k===80||k===81)return side==='S'?6.63:-5.58;
    const fronts=lay(GRID0+k*GRID);
    return side==='N'?(fronts.fA+fronts.fB)/2:(fronts.fC+fronts.fD)/2;
  }
  function aisleGuide(b,side,ua,ub) {
    const k=b.k;
    const x=k===12?ua+1.94:ua+GRID*.5-3.1;
    const from=seamV(k,side),to=seamV(k+1,side);
    tactilePath([[ua,from],[ub,to]]);
    if(b.passage&&side==='N'){
      const cross=row=>{
        const a=seamV(k,row),z=seamV(k+1,row);
        return a+(z-a)*(x-ua)/(ub-ua);
      };
      tactilePath([[x,cross('N')],[x,cross('S')]]);
      for(const row of ['N','S'])caution(x,cross(row));
    }
  }

  // 300 mm tactile tiles. The relief is painted into the two reusable
  // textures. Each run is one strip, with studs at junctions and turns.
  for(const kind of ['studs','ribs'])tx('gt_guide_'+kind,192,192,[.3,.3],(g,w,h,r)=>{
    g.fillStyle='#c7a133';g.fillRect(0,0,w,h);
    for(let k=0;k<1700;k++){
      g.fillStyle=k%2?'rgba(72,49,15,.097)':'rgba(255,251,206,.123)';
      g.fillRect(r()*w,r()*h,1.3,1.4);
    }
    if(kind==='studs'){
      for(let i=0;i<6;i++)for(let j=0;j<6;j++){
        const x=i*32+16,y=j*32+16;
        const gr=g.createRadialGradient(x-2,y-1,1,x,y,10);
        gr.addColorStop(0,'#fbe38d');gr.addColorStop(.56,'#e6b83e');
        gr.addColorStop(.79,'#96721a');gr.addColorStop(1,'#c5a038');
        g.fillStyle=gr;g.fillRect(x-10,y-10,20,20);
      }
    }else for(let i=0;i<4;i++){
      const x=14+i*48,gr=g.createLinearGradient(x,0,x+20,0);
      for(const [p,c] of [[0,'#9e7628'],[.12,'#efce6f'],[.29,'#f3d15b'],[.74,'#e7bc35'],[.9,'#896018'],[1,'#99762e']])gr.addColorStop(p,c);
      g.fillStyle=gr;g.fillRect(x,4,20,h-8);
    }
    g.fillStyle='#986f27';g.fillRect(0,0,w,1.84);g.fillRect(0,0,1.84,h);
  });
  function caution(u,v) {
    const w=.296;
    const corners=R(u-w,v-w,u+w,v+w);
    K.quad('gt_guide_studs',corners.map(([x,z])=>[x,FL+.041,z]),[0,1,0],[[0,0],[2,0],[2,2],[0,2]]);
  }
  function tactilePath(points) {
    for(let i=1;i<points.length;i++){
      const a=P(...points[i-1]),b=P(...points[i]);
      const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
      if(length<.01)continue;
      const ux=dx/length,uz=dz/length;
      const edge=(p,t)=>[p[0]-uz*t,FL+.034,p[1]+ux*t];
      const n=Math.max(1,Math.round(length/.3));
      K.box({x:(a[0]+b[0])/2,z:(a[1]+b[1])/2,rotY:Math.atan2(ux,uz),
        w:.30,d:length,y:FL,h:.033,mat:0x947736,solid:false,skip:['top','bottom']});
      K.quad('gt_guide_ribs',[edge(a,-.15),edge(a,.15),edge(b,.15),edge(b,-.15)],
        [0,1,0],[[0,0],[1,0],[1,n],[0,n]]);
      if(i>1)caution(...points[i-1]);
    }
  }
  function downlight(u, v, y = AY, warm = true) {
    recessed(warm?'gt_warm_spot':'gt_white_spot',u,v,y-.019,.112);
  }
  // Cylindrical shop projectors tilt towards the displays on either side.
  // The light source is recessed behind a lip and mounted in a fork.
  function shopProjector(S,a,d,ceiling,lean,caseColour){
    const T=K.THREE,P3=T.Vector3;
    const [x,z]=P(...Lp(S,a,d));
    const [tx,tz]=P(...Lp(S,a+lean,d+.42));
    const base=new P3(x,ceiling-.136,z),dir=new P3(tx-x,-1,tz-z).normalize();
    const across=new P3().crossVectors(dir,new P3(0,0,1)).normalize();
    const down=new P3().crossVectors(dir,across);
    const opt={solid:false};
    lbox(S,a-.061,a+.061,d-.036,d+.036,ceiling-.065,.052,caseColour,opt);
    lbox(S,a-.012,a+.012,d-.014,d+.014,ceiling-.151,.116,0x292728,opt);
    const steps=10,arms=Array.from({length:steps},(_,i)=>{
      const phi=2*Math.PI*i/steps;
      return across.clone().multiplyScalar(Math.cos(phi)).addScaledVector(down,Math.sin(phi));
    });
    const ring=(offset,r)=>arms.map(t=>base.clone().addScaledVector(dir,offset).addScaledVector(t,r).toArray());
    const rings=[ring(-.044,.044),ring(-.024,.057),ring(.093,.057),ring(.092,.048),ring(.076,.043)];
    const metal=0x68645e;
    for(let i=0;i<steps;i++){
      const j=(i+1)%steps;
      const n=arms[i].clone().add(arms[j]).normalize();
      const face=(k,mat,norm)=>K.quad(mat,[rings[k][i],rings[k][j],rings[k+1][j],rings[k+1][i]],norm.toArray());
      face(0,metal,n.clone().addScaledVector(dir,-.63).normalize());
      face(1,caseColour,n);
      face(2,metal,dir);
      face(3,0xc4bcb0,n.negate());
    }
    // Convex lens disc, front and rear caps. The k=0 and k=4 rings each
    // take four quads, with consecutive facets sharing a diagonal.
    for(let i=1;i<=7;i+=2){
      for(const k of [0,4]){
        K.quad(k?M.ledWarm:caseColour,[rings[k][0],rings[k][i],rings[k][i+1],rings[k][i+2]],
          (k?dir:dir.clone().negate()).toArray());
      }
    }
  }
  tx('gt_soft_ceiling',384,384,[1,1],(g,w,h,r)=>{
    g.fillStyle='#ece9e2';g.fillRect(0,0,w,h);
    for(let i=0;i<28000;i++){
      g.fillStyle=i%2?'rgba(95,85,71,.057)':'rgba(254,255,251,.47)';
      g.fillRect(w*r(),h*r(),1.25,1.25);
    }
    for(let i=1;i<4;i++){
      g.fillStyle='rgba(93,82,69,.19)';g.fillRect(w*i/4,0,.78,h);g.fillRect(0,h*i/4,w,.78);
      g.fillStyle='rgba(255,255,255,.6)';g.fillRect(w*i/4+.78,0,.67,h);g.fillRect(0,h*i/4+.78,w,.67);
    }
    for(const flip of [0,1]){
      const line=flip?g.createLinearGradient(0,0,w,0):g.createLinearGradient(0,0,0,h);
      for(const [t,a] of [[0,.44],[.043,.179],[.15,.06],[.451,0],[.74,.004],[.954,.129],[1,.31]])
        line.addColorStop(t,'rgba(45,34,18,'+a+')');
      g.fillStyle=line;g.fillRect(0,0,w,h);
    }
  });
  K.material('gt_retail_lid',new K.THREE.MeshBasicMaterial({map:K.T.custom('gt_soft_ceiling').tex}));
  function retailLamps(S,W,D,cy,seed){
    const trim=seed>.617?0xe3ded3:0x353437;
    const opt={solid:false,skip:['top']};
    const n=Math.max(2,Math.floor((W-.44)/.86));
    lbox(S,.16,W-.16,.375,.425,cy-.032,.032,0x292925,opt);
    for(let j=0;j<n;j++){
      const a=.47+j*(W-.94)/(n-1);
      shopProjector(S,a,.4,cy,j===0?-.32:j===n-1?.32:.084,trim);
      const [u,v]=Lp(S,a,Math.max(1.85,D*.717));
      downlight(u,v,cy-.006,seed<=.68);
    }
    if(W>3.05&&D>3.35){
      const a=W*.5,d=D*.471;
      lbox(S,a-.396,a+.396,d-.334,d+.334,cy-.034,.034,0xd0cbc2,opt);
      lbox(S,a-.375,a+.375,d-.309,d+.309,cy-.04,.011,0x685f54,opt);
      lbox(S,a-.304,a+.304,d-.236,d+.236,cy-.043,.018,0xcac4b8,opt);
      for(let i=-6;i<=6;i++){
        const p=a+i*.045;
        lbox(S,p-.018,p+.018,d-.211,d+.211,cy-.047,.009,0xaba89f,opt);
      }
    }
  }

  // The transparent transom in the operator's D-057 panorama. The halo
  // follows the strokes of the lettering and the glazing stays see-through.
  K.texture('gt_d057_letters',1024,192,(g,w,h)=>{
    g.textAlign='center';g.textBaseline='middle';
    g.font='italic 132px "Snell Roundhand","Apple Chancery","Times New Roman",serif';
    g.lineJoin='round';g.lineCap='round';
    const name='Baggle Baggle';
    for(const [radius,dye,line] of [[41,'#bd74f3',10],[16,'#db9afa',8],[7,'#ffe0fe',4]]){
      g.shadowColor=dye;g.shadowBlur=radius;g.strokeStyle=dye;g.lineWidth=line;
      g.strokeText(name,512,94,863);
    }
    g.shadowBlur=0;g.fillStyle='#fff4ff';g.fillText(name,512,94,863);
  },[1,1],{repeat:false,transparent:true});
  K.material('gt_d057_type',new K.THREE.MeshBasicMaterial({
    map:K.T.custom('gt_d057_letters').tex,transparent:true,depthWrite:false
  }));

  tx('gt_exit_pictogram', 180, 100, [0.45, 0.25], (g, W, H) => {
    g.fillStyle = '#1fa24a'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 7; g.lineCap = 'square';
    g.strokeRect(10, 13, 40, 75); g.beginPath(); g.arc(69, 23, 8, 0, Math.PI * 2); g.fill();
    for (const pts of [[[66,37],[57,55],[76,67],[64,87]],[[60,48],[84,44],[94,58]],[[59,55],[42,73]],[[117,50],[164,50]],[[148,34],[164,50],[148,66]]]) {
      g.beginPath(); g.moveTo(...pts[0]); for (const p of pts.slice(1)) g.lineTo(...p); g.stroke();
    }
  });
  K.material('gt_exit_lit', new K.THREE.MeshBasicMaterial({ map: K.T.custom('gt_exit_pictogram').tex }));
  function exitPictogram(u, v, y, face) {
    const [x, z] = P(u, v), a = FACE[face], rx = Math.cos(a), rz = -Math.sin(a), nx = Math.sin(a), nz = Math.cos(a);
    for (const side of [-1, 1]) {
      const point = (w, h) => [x + rx * w * side + nx * side * 0.012, y + h, z + rz * w * side + nz * side * 0.012];
      K.quad('gt_exit_lit', [point(-0.225,-0.125), point(0.225,-0.125), point(0.225,0.125), point(-0.225,0.125)], [nx * side, 0, nz * side]);
    }
  }
  tx('gt_sky_print',512,256,[6,3],(g,W,H,r)=>{
    const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#8fb9df');sky.addColorStop(0.55,'#bdd5e9');sky.addColorStop(1,'#f4f6f3');g.fillStyle=sky;g.fillRect(0,0,W,H);
    for(let i=0;i<42;i++) {const x=r()*W,y=r()*H;g.fillStyle='rgba(255,255,255,0.20)';g.beginPath();g.ellipse(x,y,25+r()*75,5+r()*15,0,0,Math.PI*2);g.fill();}
  });
  K.material('gt_sky_lit',new K.THREE.MeshBasicMaterial({map:K.T.custom('gt_sky_print').tex,color:0xffffff}));
  function ovalCove(u, v, ru = 3.0, rv = 1.5, y = AY) {
    const light = u >= 240 && u <= 368 ? { tex:'gt_sky_lit', scale:[6,3] } : { tex: 'emit', color: 0xf6f9fb };
    K.prism(ellipse(u, v, ru + 0.07, rv + 0.07), y - 0.04, y + 0.04, { mat: 0xfafafa, holes: [ellipse(u, v, ru, rv)], solid: false, top: false });
    // Opaque closed diffuser and a second continuous backing. Neither depends on street ground winding.
    // Its concealed edge is buried in the rim; retain both closed faces of the diffuser.
    K.hpoly(light, ellipse(u, v, ru + 0.015, rv + 0.015), y + 0.018, false);
    K.hpoly(light, ellipse(u, v, ru + 0.015, rv + 0.015), y + 0.045, true);
    fq(light, u - ru - 0.03, v - rv - 0.03, u + ru + 0.03, v + rv + 0.03, y + 0.06, false);
  }
  function panelCove(u, v, w, d, y = CY) {
    bx(u - w / 2, u + w / 2, v - d / 2, v + d / 2, y - 0.12, 0.12, 0xd2ccc1, { solid: false, skip: ['top'] });
    fq(M.led, u - w / 2 + 0.13, v - d / 2 + 0.13, u + w / 2 - 0.13, v + d / 2 - 0.13, y - 0.125, false);
  }
  function hallCoffer(u, v, w, d) {
    // 04: three cream beams step up toward the centre; narrow warm LED slits, no luminous flat box.
    for (let i = 0; i < 3; i++) {
      const a = w / 2 - i * 0.48, b = d / 2 - i * 0.48, y = CY - 0.45 + i * 0.15;
      if (a < 0.4 || b < 0.4) continue;
      for (const s of [-1, 1]) {
        bx(u - a, u + a, v + s * b - 0.125, v + s * b + 0.125, y, 0.15, 0xe8e3d6, { solid: false, skip: ['top'] });
        bx(u + s * a - 0.125, u + s * a + 0.125, v - b + 0.125, v + b - 0.125, y, 0.15, 0xe8e3d6, { solid: false, skip: ['top'] });
        const led = { tex: 'emit', color: 0xfff1d8 };
        fq(led, u - a + 0.14, v + s * (b - 0.17) - 0.025, u + a - 0.14, v + s * (b - 0.17) + 0.025, y + 0.045, false);
        fq(led, u + s * (a - 0.17) - 0.025, v - b + 0.14, u + s * (a - 0.17) + 0.025, v + b - 0.14, y + 0.045, false);
      }
    }
  }

  // ---------- keep-outs (uv polygons where shop lines must not be) ----------
  const keep = [];
  const addKeep = (poly, tag) => keep.push({ poly, bb: K.polyBBox(poly), tag });
  const W3 = [-82, -104, -76, -90], W9 = [0, -136, 30, -128];
  addKeep(xzRectUV(-83.5, -105.5, -74.5, -88.5), 'W3');
  addKeep(xzRectUV(-88.5, -113, -71, -103), 'W3gates');
  addKeep(xzRectUV(-1.5, -137.5, 31.5, -126.5), 'W9');
  addKeep(xzRectUV(-8.5, -142, 1.5, -121), 'W9gates');
  addKeep(RUV(-102.4, -16, -68.6, -7), 'l3hall');      // 3호선 hall: open north side (ticket machines, gates)
  addKeep(RUV(-2.6, 1.0, 26.5, 20), 'garden');         // 중앙 식물 휴게공간 south of W9
  addKeep(RUV(-92, 4, -70, 14), 'l3south');            // keep a wide walkway south of the 3호선 well
  addKeep(RUV(-6, -14, 24, -7.0), 'l9north');          // keep the walkway north of the 9호선 well open
  function blocked(u, v0, v1) {
    const lo = Math.min(v0, v1), hi = Math.max(v0, v1);
    for (const k of keep) {
      if (u < k.bb[0] || u > k.bb[2] || hi < k.bb[1] || lo > k.bb[3]) continue;
      for (let v = lo + 0.05; v <= hi; v += 0.35) if (K.pointInPoly(u, v, k.poly)) return k.tag;
      if (K.pointInPoly(u, hi - 0.05, k.poly)) return k.tag;
    }
    return null;
  }

  // ---------- exits: resolve geometry first (they carve the shop lines) ----------
  const envOpen = []; // openings in the envelope
  for (const X of EXITS) {
    if (!X.top) { const e = X.side === 'N' ? vN(X.u + 6) : vS(X.u + 6); X.top = [X.u, X.side === 'N' ? e - 2.1 : e + 2.1]; }
    const a = X.a, c = a[1] === 0 ? [0, 1] : [1, 0];
    X.c = c; X.E = (al, ac) => [X.top[0] + a[0] * al + c[0] * ac, X.top[1] + a[1] * al + c[1] * ac];
    if (a[1] !== 0 && X.side === 'S' && !X.fixedTop) { // perpendicular gate: landing next to the band edge
      const e = vS(X.top[0]); if (X.id !== '1') X.top = [X.top[0], e + (X.topBack ?? 14.85)];
    }
    // landing + passage to the band
    const L0 = 11.5, L1 = 14.5;
    let pu0, pu1, pv0, pv1, uc;
    if (a[1] === 0) { // stair runs along u: passage across v from the strip to the band edge at the landing
      const [lu0] = X.E(L0, 0), [lu1] = X.E(L1, 0); pu0 = Math.min(lu0, lu1) + 0.1; pu1 = Math.max(lu0, lu1) - 0.1; uc = (pu0 + pu1) / 2;
      const bandSide = X.side === 'N' ? 1 : -1; const stripFace = X.top[1] + bandSide * 1.85; const e = X.side === 'N' ? vN(uc) : vS(uc);
      pv0 = Math.min(stripFace, e); pv1 = Math.max(stripFace, e); X.bandSideAc = bandSide; // across coordinate sign toward band (c = +v)
    } else { // stair runs along v toward the band: passage continues straight
      pu0 = X.top[0] - 1.6; pu1 = X.top[0] + 1.6; uc = X.top[0];
      const lv = X.E(L1, 0)[1]; const e = X.side === 'N' ? vN(uc) : vS(uc); pv0 = Math.min(lv, e); pv1 = Math.max(lv, e);
    }
    X.pass = [pu0, pv0, pu1, pv1]; X.uc = uc;
    const eV = X.side === 'N' ? vN(uc) : vS(uc); X.eV = eV;
    const [ox, oz] = P(uc, eV);
    // At the northwest corner the long hall edge is oblique to the landing.
    const openingWidth = X.id === 'G2' ? 5.1 : pu1 - pu0;
    envOpen.push({ x: ox, z: oz, w: openingWidth, y0: FL, y1: -3.25 });
    // carve the outer line in front of the opening
    const inner = X.side === 'N' ? eV + 6.5 : eV - 6.5;
    // The photographed B1 four-leaf portal is wider than the preserved stair landing.
    // Only reserve the interior mouth here: the surface canopy, stairs and X.pass stay put.
    X.mouth = X.id === '8-1' ? [uc - 6.3, uc + 6.3] : [uc - 2.2, uc + 2.2];
    const mapJamb = X.id === 'G13' ? uc - 3.4 : X.mouth[0] - 0.15;
    addKeep(RUV(Math.min(pu0 - 0.5, mapJamb), Math.min(eV, inner), Math.max(pu1 + 0.5, X.mouth[1] + 0.15), Math.max(eV, inner)), 'gate:' + X.id);
  }
  // junction openings in the south wall (owners build the corridors)
  const JUNC = [{ id: 'J1', p: [-70, -89], to: '신세계백화점 강남점 B1 · 식품관' }, { id: 'J2', p: [120, -159], to: '경부선 터미널 B1 · 한가람문구 · 다이소 1번 출입구' }, { id: 'J3', p: [-150, -57.5], to: '센트럴시티 B1 · 호남선' }];
  for (const J of JUNC) {
    const [u] = UV(J.p[0], J.p[1]); const e = vS(u); J.u = u; J.e = e;
    // J2: widen 0.68 m to the west so our perimeter ends flush on gyeongbu's corridor wall (x 116), not as a loose stub inside it
    const jw = J.id === 'J2' ? 0.68 : 0;
    const [ox, oz] = P(u - jw / 2, e); envOpen.push({ x: ox, z: oz, w: 8.4 + jw, y0: FL, y1: -3.0 });
    addKeep(RUV(u - 4.8, e - 6.5, u + 4.8, e + 0.5), 'junc:' + J.id);
  }
  // Round 20: user walk #177–188 overrides the old u145 indoor connection.
  // Door is at the foot of the gyeongbu-owned +2 m GATE4 stair, at B1=-6.
  const G11 = { u: 250.5, e: vS(250.5), front: lay(250.5).fD,
    door: [244.8, -181.5], mouth: [241.5, -196], width: 4.5 };
  { const [x, z] = P(G11.u, G11.e); envOpen.push({ x, z, w: 5.8, y0: FL, y1: CY }); }
  // Polish (photos #181–#185): the plaza clears the aisles only. The south (D) row
  // keeps its shops on both sides of the 4.5 m corridor mouth (racks left and right,
  // clock/painting stall just west of the mouth); G11-indoor clears the mouth itself.
  addKeep(RUV(PLAZA_U0, -3.6, 258.7, 8.75), 'G11-central-plaza');
  addKeep(RUV(246.5, G11.front - 0.15, 254.5, G11.e + 0.4), 'G11-indoor');
  // Open the east hall through the B/C island and south outer row. Preserve the
  // two long aisles and all stock outside the photographed openings.
  // Polish (#207/#208): east of the G13 doors the south row and its column line
  // resume at once (rattan shop first); only the door bay itself stays open.
  addKeep(RUV(350, -3.6, G13_DROW_U0, 14.1), 'G13-east-hall');
  addKeep(RUV(300.8, lay(301).fD, 302.8, vS(301)), 'mai-neighbour-shutter');
  // The door bay starts at u 350 (the last south-row shop's side, see G13-east-hall): the envelope stays shut behind
  // that shop, which is open to walk into again, so its back corner no longer leads out of the mall.
  { const [x, z] = P(355.75, vS(355.75)); envOpen.push({ x, z, w: 11.5, y0: FL, y1: CY }); }
  // Walk _5/_20/_40: the east food street opens into the Banpo (Line 7)
  // approach, not the separate Express Bus Terminal Line 7 hall to the south.
  // Only the mall-side vestibule is in this module; the unbuilt station continuation
  // and its surveyed alignment remain in modeling.junctions_to_add.
  const eastEdge = edgesAtV(0).at(-1);
  { const [x, z] = P(eastEdge, 0); envOpen.push({ x, z, w: 6.4, y0: FL, y1: CY }); }
  // The station's 9호선 lift lobby (B1) has its only doorway on the south envelope here (world x 33.4..34.7).
  const LIFT9_DOOR = { u: 31.63, w: 1.3 };
  { const [x, z] = P(LIFT9_DOOR.u, vS(LIFT9_DOOR.u)); envOpen.push({ x, z, w: LIFT9_DOOR.w, y0: FL, y1: FL + 2.3 }); }
  // toilets / special blocks in the main section (none) — food courts live in the end halls.

  // ---------- floor, ceiling, envelope ----------
  const holeW3 = [[W3[0], W3[1]], [W3[2], W3[1]], [W3[2], W3[3]], [W3[0], W3[3]]];
  const holeW9 = [[W9[0], W9[1]], [W9[2], W9[1]], [W9[2], W9[3]], [W9[0], W9[3]]];
  K.slab(band, FL, { mat: 'gt_promenade', under: false, thick: 0.3, holes: [holeW3, holeW9], edgeMat: 0x9a968f });
  // The oval follows the mall axis and ends before the garden's dropped ceiling.
  const oculus = line9Mezzanine(K, (du,dv) => P(15.15+du,-3.72+dv), FL, ROT,
    R(-1.8,-12.25,32,2.8), M.ceil);
  K.slab(band, CY + 0.3, { holes: [oculus], mat: 'concrete', under: M.ceil, thick: 0.3, walk: false, edge: false });
  // The floor wells and upper gallery are independent openings.
  const mallObserver = { poly: band, eyeMin: FL + .05, eyeMax: CY - .05 };
  K.occludingSlab({ ...mallObserver, y: FL, holes: [holeW3, holeW9] });
  K.occludingSlab({ ...mallObserver, y: CY, holes: [oculus] });
  K.occludingSlab({ ...mallObserver, poly: oculus, y: FL + 4.85 });
  K.polyWalls(band, FL, CY + 0.3, { mat: 'concrete', inner: M.wall, thick: 0.25, openings: envOpen });
  // _5/_20 show several column bays before the food-street opening. The 44m
  // mall-side approach is a frame fit, not a surveyed extension of Line 7.
  const approachEnd = 442, approachCeil = FL + 3.0;
  K.slab(R(398.3, -3, approachEnd, 4.35), FL, { mat: M.floor, under: false, edge: false });
  K.slab(R(eastEdge - 0.2, -6.15, approachEnd, 4.5), approachCeil + 0.3, { mat: 'concrete', under: M.ceil, walk: false });
  // gm-L4: an open lower void behind the parapet, not a wall ten centimetres behind it.
  wallU(eastEdge - 0.2, 425, -3.1, FL, approachCeil, { mat: M.wall, thick: 0.2 });
  wallU(425, approachEnd, -6, FL - 2, approachCeil, { mat: { tex: 'gt_station_tile' }, thick: 0.2 });
  wallU(425, approachEnd, -3.04, FL, FL + 1.3, { mat: { tex: 'gt_station_tile' }, thick: 0.12 });
  K.slab(R(425, -6, approachEnd, -3.05), FL - 2, { mat: M.floor, under: false, edge: false });
  wallV(425, -6, -3, FL - 2, approachCeil, { mat: M.wall, thick: 0.12 });
  wallU(eastEdge - 0.2, approachEnd, 4.35, FL, approachCeil, { mat: M.wall, thick: 0.2 });
  // Close the unmodelled boundary safely; no teleport or invented Banpo platforms.
  // A future station-owned continuation removes this single return wall.
  wallV(approachEnd, -6.1, 4.45, FL - 2, approachCeil, { mat: M.wall, thick: 0.18 });
  K.zone({ name: '반포역 방면 연결통로', floor: 'B1', sub: '고투몰 동편 식당가 · 7호선 반포역 방면', poly: R(398.3, -3, approachEnd, 4.35), y0: FL, y1: approachCeil, priority: 3 });
  // Night room light for the roofed lower void behind the parapet (light only, no HUD zone).
  K.coveredLightWell(R(425, -6.1, approachEnd, -3), FL - 2, approachCeil);
  const approachColumns = [404.9, 412.9, 420.9, 428.9, 436.9];
  for (const u of approachColumns) { const [x, z] = P(u, 2.22); K.cyl({ x, z, y: FL, r: 0.42, h: 3, mat: { tex: 'gt_station_tile', gloss: 0.3 }, seg: 16 }); }
  // well edge railings (3 sides, open on the entry side) + fare gates
  railXZ(W3[0], W3[1], W3[0], W3[3]); railXZ(W3[0], W3[3], W3[2], W3[3]); railXZ(W3[2], W3[3], W3[2], W3[1]);
  // Below the mall floor W3 belongs to station.js: flights, landing and the Line 3 lower hall. Station loads only with
  // this mall (js/areas.js CLUSTERS) or on a street page. A page that borrows only this mall's first metres (the
  // Shinsegae page, through J1) would show sky down the well. There the well gets a lining, a floor and stand-in
  // flights on station's own lines. areaMayKeep is false only on such a page: it keeps nothing of the mall this deep.
  if (!K.areaMayKeep(W3[0], W3[1], W3[2], W3[3], K.LEVELS.B4 - 1, K.LEVELS.B4)) {
    const B2 = K.LEVELS.B2, lining = { mat: { tex: 'gt_station_tile' }, thick: 0.12 };
    K.wall(W3[0], W3[1], W3[0], W3[3], B2, FL - 0.3, lining); K.wall(W3[0], W3[3], W3[2], W3[3], B2, FL - 0.3, lining);
    K.wall(W3[2], W3[3], W3[2], W3[1], B2, FL - 0.3, lining); K.wall(W3[0], W3[1], W3[2], W3[1], B2, FL - 0.3, lining);
    K.slab(holeW3, B2, { mat: M.floor, under: false, thick: 0.2 });
    K.stairs(-77.2, -104, -77.2, -90, { ya: FL, yb: B2, w: 1.8, mat: 'darkstone' });
    for (const [x, dir] of [[-80.55, 'down'], [-79, 'up']]) K.escalator(x, -90, x, -104, { ya: B2, yb: FL, w: 1.3, dir });
  }
  railXZ(W9[0], W9[1], W9[2], W9[1]); railXZ(W9[0], W9[3], W9[2], W9[3]); railXZ(W9[2], W9[1], W9[2], W9[3]);

  const metro=fareHardware(K);
  function fareGates(axis, fixed, from, to, n, lineCol, lineNo) { // axis 'x': line along x at z=fixed ; 'z': line along z at x=fixed
    const step = (to - from) / (n - 1), lc = parseInt(lineCol.slice(1), 16);
    // line-colour floor band on both sides of the gate line
    for (const off of [-1.15, 1.15]) {
      const bxw = axis === 'x' ? to - from + 0.6 : 0.18, bxd = axis === 'x' ? 0.18 : to - from + 0.6;
      K.box({ x: axis === 'x' ? (from + to) / 2 : fixed + off, z: axis === 'x' ? fixed + off : (from + to) / 2, y: FL, w: bxw, d: bxd, h: 0.008, mat: lc, solid: false, skip: ['bottom'] });
    }
    const mid=(from+to)/2;
    const frame={at:(s,v=0)=>axis==='x'
      ? {x:mid-v,z:fixed+s,ux:0,uz:1,nx:-1,nz:0,rot:0}
      : {x:fixed+s,z:mid+v,ux:1,uz:0,nx:0,nz:1,rot:Math.PI/2}};
    metro.bank(frame,0,FL,n,lineNo,false,step,true);
  }
  // W3 and W9 are fixed. Allow a turn behind the cabinets at both stair heads
  // and a pedestrian path from the north wall to the west of the W3 enclosure.
  const check3 = { x:-76.05, z:-107.12, span:11.0, count:10 };
  const check9 = { x:-3.32, z:-131.25, span:10.1, count:9 };
  const pockets = [];
  for (const line of [3,9]) {
    const east = line === 9;
    const {x,z,span,count} = east ? check9 : check3;
    const at = (u,v) => east ? [x+v,z+u] : [x+u,z+v];
    const rail = span/2+.12, end = east ? W9[0]-x : W3[1]-z;
    const route = (a,b,c,d) => railXZ(...at(a,b),...at(c,d));
    for (const dir of [-1,1]) {
      const side = east ? W9[2+dir]-z : W3[1+dir]-x;
      route(dir*rail,0,dir*rail,end);
      route(dir*rail,end,side,end);
    }
    pockets[line]=[at(-rail,0),at(rail,0),at(rail,end),at(-rail,end)];
    const mid = east ? z : x;
    fareGates(east?'z':'x',east?x:z,mid-span/2,mid+span/2,count,LINE[line],line);

    // Double-sided metal lightbox, with its soffit and the actual support stems.
    // The former 3.43 m-high sign was buried in the lower ceiling beside the wells.
    const trim = (u,v,h,w,d,height,mat)=>{
      const [x,z]=at(u,v);
      K.box({x,z,y:FL+h,w:east?d:w,d:east?w:d,h:height,mat,solid:false});
    };
    const spanBox = span-.38;
    const dark = 0x20252b, edge = {color:0x52585b,gloss:.42};
    trim(0,0,2.18,spanBox,.235,.64,dark);
    for (const h of [2.175,2.801]) trim(0,0,h,spanBox+.02,.251,.023,edge);
    for (const u of [-.42,0,.42]) trim(spanBox*u,0,2.82,.038,.06,.98,edge);
    trim(0,0,2.169,spanBox-.24,.08,.008,0xe7e7dd);
    for (const dir of [-1,1]) {
      const label = (u,text,sub,bg,fg='#ffffff')=>{
        const [x,z]=at(u*spanBox*.248,dir*.124);
        K.sign(text,{x,z,y:FL+2.51,w:spanBox*.488,h:.526,rotY:east?dir*Math.PI/2:dir<0?Math.PI:0,bg,fg,sub,pxPerM:106});
      };
      trim(0,.123*dir,2.211,spanBox-.08,.008,.036,dir<0?parseInt(LINE[line].slice(1),16):0xf6cd42);
      if (dir<0) {
        label(east?-1:1, line+'호선  타는 곳  ↓',east?'중앙보훈병원 · 개화 방면':'오금 · 대화 방면',LINE[line],east?'#14181b':'#ffffff');
        label(east?1:-1,east?'급행 · 일반 승차':'7호선 갈아타는 곳',east?'고속터미널역  923':'고속터미널역  339','#232933');
      } else {
        label(east?1:-1,'나가는 곳  ↑',east?'고투몰 · 8-2번 · 1번 출구':'고투몰 · 8-1번 · 8번 출구','#212831','#ffda54');
        label(east?-1:1,east?'한가람문구 · 다이소':'신세계백화점 · 센트럴시티',east?'G9 · G11   경부선 터미널':'지하 1층 연결통로 · 호남선','#212831');
      }
    }
  }

  // ---------- shop builder ----------
  // frame: front line at d=0, inward +d. a runs along u (rows) or v (end-hall stalls).
  const shops = [];
  const parts = new Set();
  function Lp(S, a, d) { const f = S.fr; return [f.pu + f.au * a + f.du * d, f.pv + f.av * a + f.dv * d]; }
  function lbox(S, a0, a1, d0, d1, y, h, mat, o) {
    // Keep the underside of high shelves visible from the shop floor. The
    // generic box leaves it out, which exposes the items on the shelf above.
    if(y>FL+1.22&&Math.min(Math.abs(a1-a0),Math.abs(d1-d0))>.044&&
        mat&&o?.bottom!==false&&(!o?.skip||o.skip.length<6)){
      if(!o?.skip)o={...o,skip:[]};
      else if(o.skip.includes('bottom'))o={...o,skip:o.skip.filter(f=>f!=='bottom')};
    }
    const p = Lp(S, a0, d0), q = Lp(S, a1, d1);
    return bx(Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[1], q[1]), y, h, mat, o); }
  const outFace = S => { const f = S.fr; return f.du === 1 ? '-u' : f.du === -1 ? '+u' : f.dv === 1 ? '-v' : '+v'; };
  const inFace = S => { const f = S.fr; return f.du === 1 ? '+u' : f.du === -1 ? '-u' : f.dv === 1 ? '+v' : '-v'; };
  function lsign(S, text, a, d, y, w, h, face, o) { const [u, v] = Lp(S, a, d); sg(text, u, v, y, w, h, face, o); }
  function lquadV(S, a0, a1, d, y0, y1, mat) { const p = Lp(S, a0, d), q = Lp(S, a1, d); vq(mat, p[0], p[1], q[0], q[1], y0, y1, outFace(S)); }
  function lquadH(S, a0, a1, d0, d1, y, mat, up) { const p = Lp(S, a0, d0), q = Lp(S, a1, d1); fq(mat, Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1]), y, up); }

  const fabric = [0xe6dfcf, 0x303137, 0xb6aa96, 0x36567b, 0xd7839f, 0x4e5646, 0xb13e4d, 0xd4d0c4, 0x798aaf, 0xaba6be, 0xdcae55, 0x4f8a82];
  // _445: the right-hand rest-pocket columns are separate from the retail pilasters.
  for (const u of [-309, -316]) {
    bx(u - 0.6, u + 0.6, 2.9, 4.1, FL, CY - FL, 0x7f6a58);
    bx(u - 0.45, u + 0.45, 8.05, 8.95, FL, CY - FL, 0xd8d0c0);
  }
  westSeatCollisions(K,P,FL);
  // Resolve shoppers in mall coordinates before streaming the rows. The
  // proximity groups and the filmed clusters can share an aisle but should
  // never share a standing position, whichever room is loaded first.
  const railPiers=[];
  const standing = new Map();
  function holdSpot(spot){
    const key=Math.floor(spot[0]);
    if(!standing.has(key))standing.set(key,[]);
    standing.get(key).push(spot);
  }
  function clearSpot(u,v) {
    const [x,z]=P(u,v),p={x,z};
    K.phys.resolve(p,.325,FL,FL+1.81,.26);
    return Math.hypot(p.x-x,p.z-z)<.004;
  }
  function reserveSpot(u,v,c0,c1) {
    for (const [du,dv] of [[0,0],[0,.37],[0,-.37],[.43,0],[-.43,0],[0,.77],[0,-.77],
      [.74,0],[-.74,0],[.61,.58],[-.61,.58],[.61,-.58],[-.61,-.58],[.95,.34],[-.95,-.34]]) {
      const a=u+du,b=v+dv,k=Math.floor(a);
      if (b<c0+.56 || b>c1-.56 || blocked(a,b-.31,b+.31)) continue;
      let taken=false;
      for(let j=k-1;j<=k+1;j++) {
        if (standing.get(j)?.some(([x,z])=>(x-a)**2+(z-b)**2<.694**2)) {taken=true;break;}
      }
      if (taken||!clearSpot(a,b))continue;
      holdSpot([a,b]);
      return [a,b];
    }
  }
  function shopper(u, v, seed, rotY, sit = false) {
    // NEW-1 / rL_1520: the first four metres are empty; keep the triple lights visible.
    if (!sit && Math.hypot(u - 194, v - 6.4) < 4) return;
    if (!sit && seed < 1900 && u >= 198 && u <= 209 && v > 3 && v < 9) return;
    const [x, z] = P(u, v);
    // Let the visitor rig place its handles at the moving hand. A fixed
    // colour would select the staff palette and suppress hand luggage.
    const row=Math.abs(Math.floor(seed*379+u*61+v*107))%12;
    const outfit=sit||row>7?undefined:['blouse','cardigan','suit','cardigan','blouse','suit','blouse','cardigan'][row];
    // The seated clip is scaled from standing height. Index by a stable
    // positive variant on either side of the station origin.
    const h=sit?1.61+.027*(row%6):undefined;
    K.person(x,FL,z,{rotY,sit,outfit,h});
  }
  const faceKey = { '+u': 'e', '-u': 'w', '+v': 's', '-v': 'n' };
  // Omit the backs against walls and the broad faces buried between tightly packed garments.
  const stockOpt = S => ({ solid: false, skip: ['bottom', faceKey[inFace(S)]] });
  const frontStockOpt = S => ({ solid: false, skip: ['bottom', ...['n', 's', 'e', 'w'].filter(k => k !== faceKey[outFace(S)])] });
  // Knit, check and small floral patterns share a single cloth atlas.
  // Leave a gutter inside each sample so the hems don't bleed into a
  // neighbouring fabric when viewed from further down the aisle.
  tx('gt_yarn',1024,1024,[1,1],(g,w,h,r)=>{
    const size=w/4;
    for(let swatch=0;swatch<16;swatch++){
      g.save();g.translate(swatch%4*size,(swatch>>2)*size);
      g.beginPath();g.rect(0,0,size,size);g.clip();
      g.fillStyle=swatch===15?'#fffefa':'#f3f2ee';g.fillRect(0,0,size,size);
      if(swatch===2||swatch===3){
        const thin=swatch===3;
        for(let y=12;y<size;y+=thin?20:31){
          g.fillStyle=thin?'#635d5a':'#3c4352';g.fillRect(0,y,size,thin?2:8);
          g.fillStyle=thin?'#83776d':'#6f777d';g.fillRect(0,y+(thin?4:10),size,1.5);
        }
      }else if(swatch===4||swatch===5){
        const t=swatch===4?32:48;
        for(let k=0;k<=256;k+=t){
          g.fillStyle='rgba(56,62,77,.48)';g.fillRect(0,k,size,t*.26);g.fillRect(k,0,t*.15,size);
          g.fillStyle='#9e7762';g.fillRect(0,k+t*.42,size,1.2);g.fillRect(k+t*.51,0,1.4,size);
          g.fillStyle='rgba(34,39,54,.48)';g.fillRect(0,k+t*.84,size,1.95);g.fillRect(k+t*.84,0,2.5,size);
        }
      }else if(swatch===6||swatch===7){
        for(let j=0;j<115;j++){
          const x=r()*size,y=r()*size,a=r()*6.28,d=1.5+r()*2.05;
          g.fillStyle=j%3===0?'#b67b81':'#868970';
          g.beginPath();g.ellipse(x+1.5*d,y+d,1.8*d,.57*d,a,0,Math.PI*2);g.fill();
          for(let k=0;k<5;k++){
            const t=a+Math.PI*.4*k;
            g.fillStyle=k%3?'#a36478':'#d28c8d';
            g.beginPath();g.ellipse(x+Math.cos(t)*d,y+Math.sin(t)*d,d*.94,d*.76,t,0,Math.PI*2);g.fill();
          }
          g.fillStyle='#edce83';g.fillRect(x-d*.46,y-d*.46,d,d);
        }
      }else if(swatch===8||swatch===9){
        for(let i=0;i<256;i+=8){
          g.fillStyle='rgba(32,32,37,.23)';g.fillRect(i,0,2,256);
          g.fillStyle='#ffffff';g.fillRect(i+3,0,1.4,256);
        }
      }else if(swatch===10){
        for(let y=9;y<256;y+=23){
          g.fillStyle='rgba(34,31,35,.4)';g.fillRect(0,y,256,1.6);
          g.fillStyle='#ffffff';g.fillRect(0,y+2,256,2);
        }
      }
      if(swatch===13){
        for(const side of [-1,1])for(let x=-395;x<720;x+=47){
          for(const [o,c,b] of [[1,'#fdfdfa',4],[0,'#959999',1.05],[1,'#c4c8c6',1.31]]){
            g.strokeStyle=c;g.lineWidth=b;g.beginPath();
            g.moveTo(x+o,0);g.lineTo(x+o+side*364,256);g.stroke();
          }
        }
      }
      if(swatch===12||swatch===14){
        const denim=swatch===14;
        for(let x=-256;x<=256;x+=denim?5:11){
          g.strokeStyle=denim?'rgba(78,95,117,.32)':'rgba(90,84,81,.19)';
          g.lineWidth=denim?1.23:.71;g.beginPath();g.moveTo(x,0);g.lineTo(x+(denim?163:0),256);g.stroke();
        }
        if(denim){
          const fade=g.createLinearGradient(0,0,0,256);
          for(const [q,c] of [[0,'#b9c0cc'],[.25,'#f8fcff'],[.65,'#e9eef4'],[1,'#bcc4d0']])fade.addColorStop(q,c);
          g.globalAlpha=.55;g.fillStyle=fade;g.fillRect(0,0,256,256);g.globalAlpha=1;
        }
      }
      if(swatch<15){
        for(let j=0;j<256;j+=3){
          g.fillStyle='rgba(51,49,60,.062)';g.fillRect(j,0,.93,256);
          g.fillStyle='rgba(124,121,116,.12)';g.fillRect(0,j,256,.83);
        }
        for(let j=0;j<1250;j++){
          g.fillStyle=j%2?'rgba(24,21,13,.086)':'rgba(254,251,245,.22)';
          g.fillRect(r()*256,r()*256,.83+r()*1.63,1+r()*2.67);
        }
      }
      g.restore();
    }
  });
  const garmentCloth=new K.THREE.MeshLambertMaterial({map:K.T.custom('gt_yarn').tex,
    vertexColors:true,side:K.THREE.DoubleSide});

  // Each section records height, half-width, relief, centreline and
  // forward bias. The shoulder and sleeve curves meet at the armhole.
  // A low polygon version uses the same seam coordinates and colours.
  const sewn=new Map(),lookRows=new Map();
  // A clamp holds the two sides of the waistband. Match the cut of the
  // stock in this unit: pleats spread on a skirt, jeans taper below the knee.
  function clippedGarment(style,near){
    const T=K.THREE,key='clips-'+style+'-'+Number(near);
    if(sewn.has(key))return sewn.get(key);
    const skirt=style===13,jeans=style===14,shorts=style===15;
    const xyz=[],dye=[],uv=[],ix=[];
    const hem=skirt?.531:shorts?.857:.316;
    function v(x,y,z,shade,tile=style){
      const i=xyz.length/3;
      xyz.push(x,y,z);
      dye.push(shade,shade,shade);
      uv.push((tile%4+.5+1.33*x)/4,1-((tile>>2)+.955-.902*clamp((y-hem)/(1.491-hem),0,1))/4);
      return i;
    }
    function drape(rows,n,pleats=0){
      let prev;
      for(const [h,cx,w,r,tone,pucker=0] of rows){
        const row=[];
        for(let j=0;j<n;j++){
          const a=2*Math.PI*j/n,t=Math.sin(a),u=Math.cos(a);
          const f=pleats*Math.cos(9*a+h*.58);
          row.push(v(cx+u*(w+f*.4),h+pucker*Math.cos(a*5),t*(r+f),
            tone*(.933+.063*t+6.4*f+.029*Math.sin(4*a))));
        }
        if(prev)for(let j=0;j<n;j++){
          const k=(j+1)%n;ix.push(prev[j],row[j],row[k],prev[j],row[k],prev[k]);
        }
        prev=row;
      }
    }
    function stitch(x0,y0,x1,y1,d,thick,colour){
      const a=v(x0,y0,d,colour,15),b=v(x1,y1,d,colour,15);
      const c=v(x1+thick,y1+thick*.69,d+.001,colour,15),e=v(x0+thick,y0+thick*.69,d+.001,colour,15);
      ix.push(a,b,c,a,c,e);
    }
    if(skirt){
      const bottom=[[hem,0,.308,.096,.84,.016],[hem+.036,0,.305,.097,.99,.015],
        [.923,0,.253,.086,.96,.006],[1.252,0,.227,.078,1.02],[1.434,0,.169,.045,.96]];
      drape(near?bottom:[bottom[0],bottom[2],bottom[4]],near?32:10,near?.017:.007);
    }else{
      for(const side of [-1,1]){
        const cuff=shorts?.114:jeans?.067:.092;
        const leg=[[hem,side*.112,cuff,.043,.75,.005],
          [hem+.033,side*.112,cuff,.048,.98,.005],[(hem+1.199)/2,side*.102,jeans?.081:.105,.053,.98],
          [1.025,side*.103,.104,.061,1.01],[1.216,side*.102,.114,.055,.93]];
        drape(near?leg:[leg[0],leg[2],leg[4]],near?12:6,near?.008:0);
        if(near)stitch(side*.109,hem+.012,side*.104,1.194,.06,.004,jeans?1.54:.72);
      }
      drape([[1.134,0,.206,.053,.91],[1.26,0,.216,.072,1.05],[1.432,0,.184,.051,.99]],near?16:8,.003);
      if(near){
        stitch(-.004,1.192,-.007,1.458,.078,.012,.63);
        for(const side of [-1,1]){
          stitch(side*.072,1.417,side*.187,1.302,.058,.006,.64);
          stitch(side*.072,1.427,side*.187,1.312,.059,.005,1.45);
        }
      }
    }
    drape([[1.419,0,.19,.051,.77],[1.478,0,.187,.045,.98],[1.483,0,.176,.036,.67]],near?16:8);
    if(near)for(const side of [-1,1]){
      stitch(side*.078,1.399,side*.078,1.485,.054,.016,.74);
      stitch(side*.133,1.443,side*.133,1.519,.057,.021,.27);
    }
    const geo=new T.BufferGeometry();
    for(const [name,data,n] of [['position',xyz,3],['uv',uv,2],['color',dye,3]])
      geo.setAttribute(name,new T.Float32BufferAttribute(data,n));
    geo.setIndex(ix);geo.computeVertexNormals();geo.computeBoundingSphere();
    sewn.set(key,geo);return geo;
  }

  // D-057 · two clips on the waistband, with flared cloth between the
  // neighbouring garments. Transverse samples of the Blender cloth bake
  // in millimetres, ordered across the loop, from the waistband down.
  const skirtRows = [0,4,8,11,13,14,16,19,23,26,28,29,31,32];
  const skirtBake = [
    // 0 / 32
    195,0,942,188,-12,942,176,-14,943,164,-19,943,152,-24,943,139,-23,943,127,-20,943,114,-24,944,101,-29,944,89,-24,944,76,-22,944,63,-28,943,51,-33,942,39,-27,942,26,-26,941,13,-32,941,
    0,-37,941,-13,-31,940,-25,-29,940,-38,-34,940,-51,-39,940,-63,-33,941,-76,-28,941,-88,-31,942,-101,-33,941,-114,-28,943,-127,-22,943,-139,-21,943,-152,-22,943,-164,-16,943,-176,-8,943,-187,-6,943,
    -195,0,943,-188,6,943,-176,9,943,-164,16,943,-152,22,943,-139,21,943,-127,22,943,-114,28,943,-101,33,942,-88,32,942,-76,28,942,-63,32,942,-51,38,941,-38,35,941,-25,29,942,-12,30,942,
    0,37,942,12,33,942,25,25,942,37,28,942,50,33,942,63,29,943,75,22,944,88,26,943,101,27,943,114,22,943,127,20,943,139,23,943,152,24,943,164,19,943,176,15,943,188,12,943,
    // 4 / 32
    198,4,825,187,-7,824,175,-11,824,166,-21,825,155,-30,826,142,-33,827,128,-28,827,115,-33,827,103,-40,828,92,-30,827,83,-19,826,70,-26,825,56,-29,824,42,-21,824,29,-23,823,15,-31,823,
    3,-38,823,-13,-35,823,-26,-34,824,-42,-32,824,-54,-38,824,-66,-28,825,-79,-32,824,-94,-33,824,-107,-28,824,-121,-29,824,-132,-19,824,-144,-26,825,-157,-29,825,-167,-19,826,-181,-14,826,-193,-10,826,
    -198,0,824,-189,5,825,-177,3,826,-169,14,826,-156,18,825,-144,25,825,-131,20,824,-119,28,824,-105,24,824,-91,27,824,-78,20,825,-67,29,825,-52,31,825,-38,34,825,-24,27,825,-14,36,825,
    2,38,825,15,43,826,29,36,825,39,26,824,53,22,824,68,21,825,76,8,826,89,15,826,102,20,826,117,18,826,129,11,827,142,19,827,155,19,826,168,23,826,178,15,824,191,16,824,
    // 8 / 32
    202,4,708,191,-7,707,177,-7,706,166,-16,706,161,-30,708,147,-35,709,135,-45,712,122,-53,712,111,-43,711,97,-33,710,89,-20,708,74,-28,707,60,-25,706,42,-22,706,31,-14,706,14,-22,706,
    3,-31,707,-15,-27,708,-27,-22,709,-41,-35,708,-55,-33,708,-69,-23,709,-82,-18,709,-99,-20,708,-113,-26,706,-129,-26,705,-143,-20,706,-153,-31,706,-166,-38,708,-178,-27,709,-186,-15,709,-200,-12,708,
    -203,1,705,-192,-1,707,-179,-5,710,-172,8,709,-166,21,708,-150,24,706,-137,18,706,-122,24,705,-108,31,706,-96,20,706,-82,17,707,-67,24,708,-55,35,708,-39,35,709,-23,30,708,-11,40,709,
    5,45,708,20,52,708,32,39,707,40,26,706,54,17,706,70,12,707,78,-2,708,93,6,708,105,14,709,121,9,710,133,17,711,146,28,711,158,36,710,168,25,708,179,20,706,194,16,705,
    // 11 / 32
    205,4,620,190,-3,618,175,0,617,168,-13,618,157,-25,620,152,-40,622,139,-50,624,127,-61,625,114,-52,624,101,-38,622,94,-23,620,79,-34,620,66,-28,618,46,-21,617,32,-19,617,17,-33,618,
    6,-24,619,-13,-16,621,-26,-12,622,-42,-26,621,-57,-24,621,-75,-20,622,-87,-12,621,-104,-22,620,-117,-30,618,-133,-25,617,-148,-27,617,-161,-37,618,-174,-46,620,-184,-33,621,-192,-20,622,-205,-12,620,
    -207,3,615,-194,0,619,-183,-8,622,-174,4,621,-172,18,620,-155,20,618,-143,29,618,-128,38,617,-113,32,617,-97,25,618,-86,14,619,-71,24,620,-58,35,621,-40,34,621,-24,41,622,-8,46,621,
    4,60,621,21,54,620,29,37,619,44,29,617,58,18,617,69,3,618,81,-9,620,97,-1,621,109,9,621,128,8,623,137,19,624,148,34,623,161,41,622,169,28,619,181,23,616,196,16,617,
    // 13 / 32
    205,4,561,189,0,559,173,3,558,165,-10,559,162,-26,562,146,-33,564,140,-50,566,128,-62,567,112,-62,566,103,-43,564,96,-29,561,81,-43,561,68,-36,559,48,-24,557,34,-25,557,16,-37,559,
    3,-30,560,-17,-20,562,-26,-9,563,-43,-24,564,-57,-20,564,-77,-18,564,-90,-11,563,-102,-29,562,-117,-31,560,-135,-33,559,-151,-32,558,-163,-45,559,-179,-50,561,-184,-34,562,-197,-25,564,-203,-10,561,
    -209,5,556,-195,1,560,-188,-10,563,-177,1,563,-173,15,561,-158,26,559,-143,28,558,-131,42,558,-117,36,558,-102,23,559,-89,14,560,-73,26,561,-59,37,563,-41,36,564,-24,43,564,-6,50,563,
    4,65,563,16,50,561,32,42,560,47,30,559,61,18,558,68,0,559,81,-11,561,101,-8,562,116,-1,564,133,8,565,139,21,566,153,35,565,165,44,563,171,29,560,183,24,557,199,17,557,
    // 14 / 32
    205,4,532,189,4,529,172,4,528,168,-11,529,165,-28,533,149,-37,535,135,-46,537,128,-62,537,112,-66,537,102,-47,535,96,-32,532,81,-46,532,66,-45,531,49,-29,528,34,-28,528,13,-33,530,
    -2,-36,532,-11,-15,534,-25,-17,535,-48,-19,535,-60,-28,536,-77,-16,535,-91,-12,533,-102,-31,532,-118,-34,530,-137,-35,529,-152,-34,528,-166,-46,529,-182,-52,532,-190,-37,534,-196,-23,535,-208,-11,532,
    -210,5,526,-196,1,530,-190,-11,534,-178,-1,533,-174,13,531,-159,26,530,-144,28,529,-133,44,529,-118,37,529,-102,26,529,-89,16,531,-77,31,533,-60,37,533,-40,36,534,-22,40,535,-8,52,534,
    5,66,533,19,52,532,27,35,532,44,25,530,60,18,528,69,-1,529,83,-11,531,103,-6,533,112,7,535,133,10,536,142,21,536,152,39,536,166,45,534,171,29,530,183,22,527,199,17,527,
    // 16 / 32
    206,2,473,188,1,470,172,3,468,166,-12,471,168,-29,473,150,-33,477,141,-48,480,125,-59,479,115,-72,479,104,-52,476,97,-37,473,78,-49,473,65,-58,473,44,-44,471,33,-34,471,12,-47,473,
    0,-38,475,-10,-16,475,-22,-24,478,-45,-33,480,-55,-22,479,-75,-12,478,-87,-21,476,-105,-35,473,-121,-32,471,-139,-40,470,-155,-40,470,-171,-52,471,-188,-56,473,-194,-39,475,-202,-26,477,-213,-12,474,
    -214,5,466,-199,1,471,-195,-12,476,-181,-4,475,-171,8,473,-161,26,470,-146,28,469,-137,46,469,-124,38,469,-104,29,470,-92,17,472,-78,34,474,-60,35,475,-39,34,476,-23,44,476,-4,52,476,
    9,67,475,22,50,474,24,31,473,45,30,471,60,17,470,76,3,471,87,-11,472,106,-1,474,108,15,477,130,17,477,137,30,479,156,40,478,170,47,475,171,29,471,183,22,468,200,16,468,
    // 19 / 32
    206,-1,385,189,2,382,173,-5,380,157,-11,382,165,-27,385,144,-27,391,133,-41,394,136,-62,394,127,-75,392,113,-53,389,98,-47,386,79,-63,385,64,-69,385,49,-47,383,35,-42,384,9,-42,385,
    -7,-42,388,-16,-17,390,-31,-11,392,-42,-34,392,-58,-31,392,-78,-18,391,-93,-13,389,-109,-32,387,-121,-44,384,-142,-48,382,-157,-51,381,-179,-57,382,-197,-60,385,-201,-42,387,-204,-27,388,-215,-12,385,
    -220,6,377,-204,-1,383,-200,-14,388,-185,-9,387,-174,3,384,-164,23,381,-150,30,380,-143,51,380,-128,46,381,-108,33,382,-95,22,384,-80,39,387,-63,47,389,-40,41,390,-21,42,389,0,52,388,
    13,68,387,25,47,385,21,28,384,45,28,382,61,17,381,83,7,382,91,-9,383,104,12,386,102,29,390,125,34,392,140,36,392,153,56,391,167,49,387,172,31,382,184,23,378,202,14,378,
    // 23 / 32
    203,-7,268,185,-6,264,168,0,261,150,-5,263,159,-22,266,138,-31,273,120,-35,278,137,-52,278,146,-68,276,118,-64,274,102,-58,270,80,-74,268,63,-77,266,45,-53,266,29,-52,267,3,-63,270,
    -7,-48,272,-15,-20,273,-27,-8,275,-40,-34,275,-57,-33,275,-78,-15,274,-93,-22,273,-118,-35,270,-135,-31,267,-158,-35,266,-172,-27,266,-184,-49,265,-199,-61,266,-206,-43,270,-219,-34,273,-224,-14,268,
    -231,5,258,-213,-3,264,-207,-16,271,-189,-14,269,-182,1,267,-161,17,265,-149,26,264,-153,49,261,-137,48,264,-117,30,265,-100,33,267,-83,53,271,-66,61,274,-41,52,274,-23,45,273,2,56,272,
    19,68,269,24,42,267,20,22,266,47,18,264,65,27,263,86,10,264,102,2,266,102,29,270,97,46,274,124,48,276,140,46,276,157,66,274,168,54,270,180,37,264,183,21,259,200,8,259,
    // 26 / 32
    197,-13,180,179,-5,176,170,11,174,153,1,174,148,-17,178,125,-10,189,117,-27,191,138,-43,190,151,-56,189,124,-69,186,107,-64,182,82,-81,179,65,-76,177,38,-58,178,23,-49,179,0,-68,181,
    -8,-51,185,-8,-20,187,-23,-9,187,-41,-34,187,-55,-23,188,-83,-15,188,-100,-13,186,-125,-31,183,-142,-37,180,-163,-23,178,-180,-20,178,-183,-47,176,-201,-57,177,-207,-38,183,-222,-32,185,-241,-20,181,
    -242,0,169,-222,-6,176,-210,-16,182,-193,-7,182,-175,-8,180,-149,2,179,-155,18,176,-150,42,174,-141,57,176,-122,34,177,-104,37,180,-82,55,184,-67,66,187,-46,46,187,-26,45,187,0,60,184,
    20,67,181,17,38,179,18,18,177,46,30,176,63,20,175,88,3,175,104,11,177,95,40,183,98,57,187,124,46,188,141,50,189,161,70,186,175,58,182,172,37,176,184,25,170,191,3,170,
    // 28 / 32
    187,-16,122,179,2,117,170,19,115,151,11,117,142,-6,120,118,1,131,125,-17,134,136,-43,133,153,-49,131,128,-70,127,111,-69,123,82,-82,120,64,-77,119,36,-59,119,21,-48,120,-4,-68,122,
    -15,-52,126,-1,-22,128,-17,-12,129,-42,-33,129,-55,-19,130,-86,-17,130,-103,-12,127,-132,-25,125,-146,-35,120,-171,-23,119,-186,-16,119,-184,-44,116,-203,-51,118,-205,-30,125,-221,-26,127,-244,-24,123,
    -249,-5,109,-227,-6,118,-212,-11,124,-196,0,125,-176,-2,122,-148,0,119,-149,17,117,-160,41,117,-149,55,117,-125,36,118,-111,47,122,-87,65,127,-69,59,129,-39,55,131,-24,41,131,0,62,127,
    21,64,123,10,35,122,21,19,118,53,24,117,71,34,118,88,9,116,104,18,118,91,48,124,101,63,128,124,44,132,139,54,131,163,70,127,179,59,123,171,38,117,177,21,111,189,0,111,
    // 29 / 32
    180,-18,93,169,-1,89,170,18,85,150,16,88,139,0,91,113,1,102,114,-18,107,140,-31,106,152,-45,102,122,-59,101,114,-73,94,81,-74,91,63,-78,89,39,-53,90,21,-49,90,-6,-68,92,
    -18,-51,97,2,-25,99,-15,-15,100,-42,-32,100,-55,-18,101,-87,-13,101,-105,-13,98,-130,-32,96,-148,-32,91,-169,-13,91,-186,-14,89,-184,-43,86,-204,-48,89,-205,-27,95,-222,-27,98,-246,-26,93,
    -251,-7,80,-230,-12,89,-216,-4,96,-196,1,95,-177,-2,93,-148,-1,90,-154,15,88,-165,39,87,-154,53,87,-125,39,88,-108,44,93,-82,60,98,-66,70,102,-37,57,102,-26,41,102,-2,63,98,
    19,63,93,7,33,92,22,20,89,54,28,88,72,39,89,88,11,86,103,21,89,90,52,95,104,64,99,125,42,102,140,53,102,164,69,98,181,60,94,174,38,87,184,22,82,186,-2,81,
    // 31 / 32
    167,-20,36,160,0,30,166,18,25,147,25,29,132,13,34,106,1,44,110,-17,48,140,-15,50,145,-32,45,112,-41,45,104,-56,39,83,-81,33,63,-79,33,41,-51,30,23,-59,32,-10,-67,33,
    -22,-49,38,7,-31,41,-10,-20,41,-42,-30,41,-57,-16,42,-89,-12,42,-107,-19,40,-136,-36,38,-150,-23,34,-170,-2,33,-185,-10,29,-186,-41,27,-206,-41,30,-207,-19,37,-222,-24,40,-247,-29,34,
    -252,-10,20,-230,-11,30,-219,-1,39,-198,2,37,-179,11,35,-149,5,31,-144,21,30,-169,31,28,-161,48,29,-127,49,30,-109,51,35,-90,75,44,-72,68,45,-40,57,44,-29,40,43,-7,65,40,
    13,60,35,6,27,34,25,29,30,50,54,37,61,38,31,88,19,27,103,28,30,90,60,36,108,65,40,127,40,44,145,44,44,165,67,39,178,52,36,193,32,34,181,20,22,174,-4,23,
    // 32 / 32
    171,-18,7,159,-1,1,164,18,-5,145,25,-1,126,23,7,105,2,14,109,-17,19,139,-7,21,142,-26,17,108,-37,17,90,-42,17,83,-73,5,63,-81,3,41,-53,1,20,-51,4,-10,-66,3,
    -23,-47,8,9,-35,12,-9,-23,12,-42,-29,12,-62,-30,17,-91,-13,13,-107,-25,11,-140,-31,9,-159,-28,6,-169,0,3,-184,-8,0,-187,-40,-3,-207,-38,0,-209,-16,8,-225,-15,12,-246,-30,5,
    -254,-12,-10,-231,-6,1,-220,4,10,-201,15,11,-180,16,6,-150,8,1,-142,23,0,-169,28,-1,-156,43,-1,-130,65,5,-112,60,7,-91,82,16,-72,77,17,-47,53,16,-32,40,14,-9,66,10,
    10,56,6,16,22,7,25,39,3,52,63,9,69,52,6,87,23,-2,103,32,1,90,65,7,109,64,11,127,39,15,140,53,17,169,63,10,188,56,9,200,34,5,195,15,-4,191,-10,-1,
  ];

  function quiltedSkirt(near) {
    const key='drape-'+Number(near);
    if(sewn.has(key))return sewn.get(key);
    const T=K.THREE,xyz=[],uv=[],dye=[],ix=[];
    const stride=near?1:2,n=64/stride;
    let prev;
    for(const [i,level] of skirtRows.entries()){
      if(!near&&i%2&&level!==32)continue;
      const start=xyz.length/3;
      for(let k=0;k<n;k++){
        const j=k*stride,p=(i*64+j)*3;
        const x=skirtBake[p]*.001,z=skirtBake[p+1]*.001,y=.51+skirtBake[p+2]*.001;
        const u=j<=32?1-j/32:(j-32)/32;
        const v=level/32;
        // Diamond channels are pressed into the cloth, with a dark edge
        // along the inside of the hem and the cinched waist.
        const ridge=Math.sin((u*5+v*8)*Math.PI)*Math.sin((u*5-v*8)*Math.PI);
        const l=(level===0||level===32?.748:.974)+.049*ridge-.074*Math.abs(u-.5);
        xyz.push(x,y,z+ridge*.0029*(j<32?-1:1));
        uv.push(.25+(.04+.92*u)*.25,.24-.228*v);
        dye.push(l,l,l);
        if(prev!==undefined){
          const next=(k+1)%n;
          ix.push(prev+k,start+k,start+next,prev+k,start+next,prev+next);
        }
      }
      prev=start;
    }
    const geo=new T.BufferGeometry();
    for(const [name,a,n] of [['position',xyz,3],['color',dye,3],['uv',uv,2]])
      geo.setAttribute(name,new T.Float32BufferAttribute(a,n));
    geo.setIndex(ix);geo.computeVertexNormals();geo.computeBoundingSphere();
    sewn.set(key,geo);return geo;
  }

  function cutGarment(style) {
    if(style===19)return quiltedSkirt(true);
    if(style>=12&&style<=15)return clippedGarment(style,true);
    const T=K.THREE,key=style;
    if(sewn.has(key))return sewn.get(key);
    const xyz=[],uv=[],dye=[],faces=[];
    const tank=style===16||style===17,hood=style===18,vneck=style===20,quilted=style===21;
    if(vneck)style=8;
    if(quilted)style=10;
    if(tank||hood)style=style===16?9:style===17?11:0;
    const dress=style===6||style===7,coat=style===4||style===5;
    const puff=style===10,roll=style===8,short=style===3||style===6;
    const hem=dress?.153:coat?.363:quilted?.588:puff?.684:.565;
    const vertex=(x,y,z,u,v,tile,shade)=>{
      const index=xyz.length/3;
      xyz.push(x,y,z);
      uv.push((tile%4+.04+.92*u)/4,1-((tile>>2)+.96-.92*v)/4);
      dye.push(shade,shade,shade);return index;
    };
    function tube(rows,tile,steps,folds=0) {
      let prev;
      for(const [h,w,r,cx=0,cz=0,shade=1,scallop=0] of rows){
        const row=[];
        for(let i=0;i<steps;i++){
          const a=i*Math.PI*2/steps,c=Math.cos(a),s=Math.sin(a);
          const t=Math.cos(6*a+2.6*h)*.65+.35*Math.sin(10*a+h);
          const y=h+scallop*t,flute=folds*t;
          const x=cx+c*(w+flute*.42),z=cz+s*(r+flute);
          row.push(vertex(x,y,z,.5+.475*c,clamp((y-hem)/(1.549-hem),0,1),tile,shade*(.961+.039*s+.042*t)));
        }
        if(prev)for(let i=0;i<steps;i++){
          const j=(i+1)%steps;
          faces.push(prev[i],row[i],row[j],prev[i],row[j],prev[j]);
        }
        prev=row;
      }
    }
    const around=16;
    const hip=dress?.289:coat?.247:puff?.252:.206;
    const thick=puff?.097:coat?.077:.053;
    const main=[
      [hem,hip*.987,thick,0,0,.81,.014],
      [hem+.036,hip,thick*1.07,0,0,1,.012],
      [dress?.61:hem+.17,dress?.249:hip*.989,thick,.004,.004,1,.007],
      [.941,dress?.142:hip*.937,thick*.93,-.004,.005,.93],
      [1.179,.201,thick*1.04,0,.007,1],
      [1.342,.215,thick*.89,0,0,.98],
      [1.417,.19,thick*.80,0,0,1.1],
      [1.493,.084,.043,0,.005,1.02]
    ];
    // Stitched channels pinch at each seam.
    function quilt(rows) {
      const stitched=[];
      for(let i=0;i<rows.length-1;i++){
        const a=rows[i],b=rows[i+1];
        stitched.push([...a.slice(0,5),.75]);
        const n=3;
        for(let j=1;j<n;j++){
          const t=j/n,k=Math.sin(Math.PI*t);
          const [y,w,r,x,z]=a.slice(0,5).map((o,m)=>o*(1-t)+b[m]*t);
          stitched.push([y,w+.014*k,r+.019*k,x,z,1.05]);
        }
      }
      stitched.push(rows[rows.length-1]);
      return stitched;
    }
    let zipper=main;
    if(puff){
      if(!quilted)zipper=quilt([[hem,.217,.081,0,0],[.82,.232,.091,0,.006],[.958,.227,.091,0,.004],
        [1.084,.222,.083,0,.006],[1.2,.215,.084,0,.003],[1.307,.224,.08,0,.002],
        [1.39,.21,.073,0,.001],[1.463,.121,.059,0,0]]);
      tube(zipper,quilted?13:10,16,.002);
      // Padded stand collar and its dark inner lining.
      tube([[1.379,.158,.104,0,-.024,1.03],[1.495,.151,.111,0,-.032,1.07],
        [1.564,.132,.102,0,-.029,.94],[1.575,.114,.079,0,-.029,.67],[1.411,.097,.071,0,-.025,.25]],
        0,around,.004);
    }else tube(main,style,around,.011);
    if(!dress&&!puff){
      tube([[hem-.007,hip*.98,thick*1.04,0,0,.76,.013],
        [hem+.028,hip*1.019,thick*1.14,0,0,.96,.011]],9,around,.009);
    }
    if(!puff&&!vneck)tube([[1.465,.102,.055,0,.003,.86],[1.494,.093,.061,0,.003,1.06],
      [roll?1.578:1.528,.085,.05,.002,.002,.94],[roll?1.579:1.529,.071,.034,0,.001,.57],
      [1.445,.061,.027,0,.001,.215]],8,around);
    if(hood)tube([[1.293,.154,.087,0,-.066,.95],[1.486,.191,.127,0,-.039,1.04],
      [1.554,.139,.097,0,-.031,.93],[1.557,.113,.081,0,-.035,.53],[1.399,.09,.044,0,-.024,.5]],0,16,.013);
    if(!tank)for(const k of [-1,1]){
      const y=short?1.105:puff?.695:.636,w=puff?.078:.058;
      if(puff)tube(quilt([[y,.043,.052,k*.284,.026],[.81,.066,.066,k*.279,.015],
        [.964,.064,.071,k*.269,.009],[1.105,.068,.077,k*.262,.016],
        [1.238,.073,.08,k*.246,.003],[1.342,.069,.078,k*.22,0],[1.43,.042,.05,k*.176,0]]),
        quilted?13:10,9,.002);
      else tube([[y,.042,.038,k*.267,.014,.7],[y+.087,w,.05,k*.265,.009,.97],
        [short?1.271:1.003,w*1.02,.055,k*.247,.015,1],
        [1.326,w*1.08,thick*.93,k*.218,0,.93],[1.41,.046,thick*.74,k*.199,0,1.04],
        [1.469,.024,.025,.136*k,0,1]],style,9,.004);
      tube([[y-.007,.045,.041,k*.267,.011,.78],[y+.059,.052,.051,k*.266,.012,.958]],8,10,.003);
    }
    function patch(corners,colour,swatch=15) {
      const p=corners.map(([x,y,z],i)=>vertex(x,y,z,i===1||i===2?1:0,i<2?0:1,swatch,colour));
      faces.push(p[0],p[1],p[2],p[0],p[2],p[3]);
    }
    if(vneck){
      // Cut the shirt into three pieces. A slight dip under each point of
      // the collar keeps its reverse side inside the jumper.
      const milk=3.61;
      for(const k of [-1,1]){
        patch([[0,1.207,.081],[.111*k,1.425,.056],[.062*k,1.487,.058],[0,1.455,.067]],milk);
        patch([[0,1.181,.084],[.147*k,1.443,.05],[.126*k,1.454,.054],[0,1.224,.085]],.685,9);
        patch([[0,1.198,.085],[.126*k,1.454,.055],[.118*k,1.45,.056],[0,1.218,.085]],1.376,9);
        patch([[.083*k,1.356,.083],[.128*k,1.455,.063],[.059*k,1.526,.058],[.005*k,1.448,.076]],milk*1.05);
        patch([[.081*k,1.344,.082],[.126*k,1.45,.064],[.128*k,1.455,.064],[.083*k,1.356,.084]],1.28);
        patch([[.081*k,1.345,.081],[.084*k,1.356,.084],[.005*k,1.448,.076],[.005*k,1.441,.074]],1.556);
      }
      patch([[-.009,1.228,.081],[.012,1.228,.081],[.012,1.456,.072],[-.009,1.456,.072]],2.841);
      for(const h of [1.278,1.353,1.425]){
        const z=.082-(h-1.23)*.041;
        tube([[h-.008,.008,.007,0,z,.711],[h+.006,.008,.008,0,z,1.83]],15,7);
      }
    }
    if(coat||puff||style===1){
      for(let i=0;i<zipper.length-1;i++){
        const [h0,,r0,,z0=0]=zipper[i],[h1,,r1,,z1=0]=zipper[i+1];
        const lip=quilted?.008:puff?.005:.014,p=r0+z0+lip,q=r1+z1+lip;
        patch([[-.012,h0,p],[.012,h0,p],[.012,h1,q],[-.012,h1,q]],quilted?.468:puff?.24:.91);
        if(!puff&&i>0&&i<6)tube([[h0,.009,.007,0,p+.006,.39],[h0+.015,.009,.009,0,p+.006,.17]],15,7);
      }
      if(puff){
        // Dark teeth and a small metal loop with a cut-out.
        patch([[-.012,1.447,.083],[.012,1.447,.083],[.012,1.5,.085],[-.012,1.5,.085]],.526);
        patch([[-.012,1.494,.085],[.012,1.494,.085],[.012,1.551,.085],[-.012,1.551,.085]],.651);
        for(const k of [-1,1]){
          patch([[.012*k,1.445,.074],[.024*k,1.445,.075],[.024*k,1.551,.088],[.012*k,1.551,.088]],.82);
          patch([[.006*k,1.356,.097],[.014*k,1.356,.097],[.014*k,1.432,.094],[.006*k,1.432,.094]],1.83);
        }
        patch([[-.015,1.418,.095],[.015,1.418,.095],[.015,1.44,.095],[-.015,1.44,.095]],.951);
        patch([[-.015,1.351,.098],[.015,1.351,.098],[.015,1.365,.098],[-.015,1.365,.098]],1.149);
      }
      for(const k of [-1,1]){
        const z=thick+.022;
        patch([[.074*k,.79,z],[.164*k,.83,z-.016],[.164*k,.856,z-.016],[.074*k,.816,z]],.68);
        if(!puff)patch([[0,1.244,z],[.139*k,1.424,z-.037],[.079*k,1.509,.049],[.017*k,1.434,z]],1.33);
      }
    }
    if(dress)tube([[.937,.155,.067,0,.005,.43],[.97,.157,.071,0,.005,.65]],15,22,.003);
    const geometry=new T.BufferGeometry();
    for(const [name,values,n] of [['position',xyz,3],['uv',uv,2],['color',dye,3]])
      geometry.setAttribute(name,new T.Float32BufferAttribute(values,n));
    geometry.setIndex(faces);
    geometry.computeVertexNormals();geometry.computeBoundingSphere();
    sewn.set(key,geometry);
    return geometry;
  }

  function hangSample(S,mid,d,len,seed,printed,longDress) {
    const T=K.THREE;
    const group=Math.abs(Math.floor((S.uc??S.fr.pu)*29)+seed*7);
    const style=printed||longDress?6+group%2:S.photo==='BYC'?4:
      [0,1,2,3,4,5,8,9,10,11,10,10][group%12];
    const cloth=printed?[0xffe3d6,0xe4eaf6,0xffefcb][seed%3]:fabric[(group+seed)%fabric.length];
    const tint=new T.Color().setHex(cloth);
    if(style===2||style===3||style===4||style===6)tint.lerp(new T.Color(0xfffafa),.24);
    const depth=d-.367;
    const [x,z]=P(...Lp(S,mid,depth)),rot=FACE[outFace(S)];
    const uniform=lookRows.get(style)??[];
    const scale=clamp((len-.051)/.697,.526,1.07);
    uniform.push({x,z,rot,tint,scale});
    lookRows.set(style,uniform);
    // Face-on display hook and rail clamp. The price label is attached
    // at an outer cuff so labels remain clear of the stacked garments.
    const opt={solid:false};
    lbox(S,mid-.012,mid+.012,depth-.044,d+.017,FL+1.546,.021,0x777773,opt);
    lbox(S,mid-.022,mid+.022,d-.024,d+.025,FL+1.548,.079,0xbac1c0,opt);
    lbox(S,mid-.009,mid+.009,depth-.011,depth+.015,FL+1.467,.096,0x645746,opt);
    if(len>.79&&seed%3!==1){
      const a=mid+.241*scale,y=FL+(style===3||style===6?1.17:.889);
      lbox(S,a-.004,a+.004,depth-.081,depth-.074,y+.065,.072,0x807c75,opt);
      lbox(S,a-.027,a+.027,depth-.084,depth-.078,y,.086,0xf8f7ed,opt);
      lquadV(S,a-.019,a+.018,depth-.086,y+.022,y+.035,0x54504a);
    }
  }
  // At the far end of a row the view still needs the right hem and print.
  // Use the same dye and fabric tiles on a closed shoulder and two sleeves.
  function distantCut(style){
    if(style===19)return quiltedSkirt(false);
    if(style>=12&&style<=15)return clippedGarment(style,false);
    const T=K.THREE,key='aisle-'+style,quilted=style===21;
    if(sewn.has(key))return sewn.get(key);
    const tank=style===16||style===17;
    if(style>=16)style=style===16?9:style===17?11:style===20?8:quilted?10:0;
    const coat=style===4||style===5,puff=style===10,dress=style===6||style===7;
    const hem=dress?.153:coat?.363:quilted?.588:puff?.684:.565;
    const hip=dress?.289:coat?.247:puff?.242:.206,r=puff?.11:coat?.075:.056;
    const xyz=[],rgb=[],uv=[],ix=[];
    const levels=(rows,k,n)=>{
      let prev;
      for(const [y,w,d,x,s] of rows){
        const a=xyz.length/3;
        for(let i=0;i<n;i++){
          const angle=i*Math.PI*2/n,c=Math.cos(angle),f=Math.sin(angle);
          xyz.push(x+c*w,y,f*d);
          const l=s*(.958+.05*f);
          rgb.push(l,l,l);
          uv.push((k%4+.5+.437*c)*.25,1-((k>>2)+.96-.92*clamp((y-hem)/(1.549-hem),0,1))*.25);
          if(prev!==undefined){
            const j=(i+1)%n;
            ix.push(prev+i,a+i,a+j,prev+i,a+j,prev+j);
          }
        }
        prev=a;
      }
    };
    levels([[hem,hip,r,0,.87],[.959,dress?.154:hip*.934,r,0,.95],
      [1.379,.212,r,0,1.033],[1.492,.095,.047,0,.98]],style,6);
    if(!tank)for(const j of [-1,1]){
      const bottom=style===3||style===6?1.105:puff?.695:.636;
      levels([[bottom,.046,.039,.269*j,.84],[1.24,puff?.083:.062,r,.235*j,1],
        [1.438,.047,r*.52,.179*j,.99]],style,4);
    }
    levels([[1.445,puff?.154:.096,puff?.102:.053,0,.84],
      [style===8||puff?1.577:1.53,puff?.115:.084,puff?.083:.044,0,.95]],8,6);
    const geo=new T.BufferGeometry();
    for(const [name,a,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])
      geo.setAttribute(name,new T.Float32BufferAttribute(a,n));
    geo.setIndex(ix);geo.computeVertexNormals();geo.computeBoundingSphere();
    sewn.set(key,geo);return geo;
  }
  // Each shop group already has an aisle visibility test. Submit its
  // distant garments together, keeping all visible local detail independent.
  function distantRow(looks,px,pz) {
    const T=K.THREE,parts=[];
    let nv=0,ni=0;
    for(const [style,row] of looks) {
      const geo=distantCut(style);
      const n=geo.attributes.position.count;
      nv+=n*row.length;ni+=geo.index.count*row.length;
      parts.push([geo,row]);
    }
    const xyz=new Float32Array(3*nv),uv=new Uint16Array(2*nv),colour=new Uint8Array(3*nv);
    const indices=nv>65535?new Uint32Array(ni):new Uint16Array(ni);
    let iv=0,ii=0;
    for(const [source,row] of parts){
      const {position,uv:coords,color}=source.attributes;
      for(const p of row) {
        const c=Math.cos(p.rot),s=Math.sin(p.rot);
        for(const k of source.index.array)indices[ii++]=iv+k;
        for(let j=0;j<position.count;j++,iv++){
          const u=position.getX(j)*p.scale,v=position.getZ(j)*(p.sz??1);
          xyz[3*iv]=p.x-px+c*u+s*v;
          xyz[3*iv+1]=(p.base??0)+position.getY(j)*(p.sy??1);
          xyz[3*iv+2]=p.z-pz-s*u+c*v;
          uv[2*iv]=Math.round(65535*coords.getX(j));
          uv[2*iv+1]=Math.round(65535*coords.getY(j));
          const tone=255*color.getX(j);
          colour[3*iv]=Math.min(255,Math.round(tone*p.tint.r));
          colour[3*iv+1]=Math.min(255,Math.round(tone*p.tint.g));
          colour[3*iv+2]=Math.min(255,Math.round(tone*p.tint.b));
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(xyz,3));
    geo.setAttribute('uv',new T.BufferAttribute(uv,2,true));
    geo.setAttribute('color',new T.BufferAttribute(colour,3,true));
    geo.setIndex(new T.BufferAttribute(indices,1));
    geo.computeVertexNormals();geo.computeBoundingSphere();
    const normal=geo.getAttribute('normal');
    const packed=Int8Array.from(normal.array,t=>Math.round(127*t));
    geo.setAttribute('normal',new T.BufferAttribute(packed,3,true));
    return new T.Mesh(geo,garmentCloth);
  }
  function flushClothing() {
    flushStock();flushForms();flushFolds();flushCushions();
    if(!lookRows.size)return;
    const T=K.THREE,pose=new T.Object3D(),group=new T.LOD(),near=new T.Group();
    const all=Array.from(lookRows.values()).flat();
    const x=all.reduce((sum,p)=>sum+p.x,0)/all.length;
    const z=all.reduce((sum,p)=>sum+p.z,0)/all.length;
    let extent=0;
    for(const p of all)extent=Math.max(extent,Math.hypot(p.x-x,p.z-z));
    group.position.set(x,FL,z);
    group.name='고투몰 행거 앞 의류';
    for(const [style,looks] of lookRows) {
      const mesh=new T.InstancedMesh(cutGarment(style),garmentCloth,looks.length);
      for(const [i,p] of looks.entries()){
        pose.position.set(p.x-x,p.base??0,p.z-z);
        pose.rotation.y=p.rot;
        pose.scale.set(p.scale,p.sy??1,p.sz??1);
        pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,p.tint);
      }
      mesh.computeBoundingBox();mesh.computeBoundingSphere();near.add(mesh);
    }
    group.addLevel(near,0);
    group.addLevel(distantRow(lookRows,x,z),8.6+extent,.112);
    K.addMesh(group);lookRows.clear();
  }

  // The edge of a densely packed row is visible in profile. Separate the
  // whole rail into short runs of colour rather than cycling the full palette.
  const colourways=[
    [0x26333f,0x405064,0x788591,0xd9dce1,0xb3b4b0,0x595355],
    [0xdbcdb3,0xa98561,0x594536,0x3c4143,0x8f8e82,0xb2a394],
    [0xdca3a8,0xf0d1bf,0xf5ebdb,0xe6c4bc,0xb39591,0x543942],
    [0xb0bfba,0xd4d9cb,0x647066,0x394342,0x8c7965,0xbfb0a1],
    [0x35383d,0x5f6470,0x979699,0xdcd3c6,0x8e5142,0x35343c],
    [0x7e9fb4,0x8bb1ad,0xedd09e,0xb66f62,0x636473,0xb6add0],
    [0x414d66,0x887a80,0xc69486,0xe9b7ac,0xefebe6,0xd0cac4]
  ];
  function stockColour(S,seed,j,count) {
    const salt=Math.abs(Math.trunc(13*(S.uc??S.fr.pu)+7*seed));
    const row=colourways[(salt+(S.line==='D'?2:0))%colourways.length];
    const key=Math.min(row.length-1,Math.floor(j*row.length/count));
    return row[(key+seed)%row.length];
  }
  // Hems hang at different lengths under one fixed shoulder seam. Length is
  // varied by scaling around the hook, never by raising the entire garment.
  const packedRows=[],cutStock=[];
  function sideSilhouette(fine){
    const T=K.THREE;
    if(cutStock[+fine])return cutStock[+fine];
    const coords=[],dye=[],uv=[],index=[];
    const rings=fine?
      [[0,.026,.068,.80],[-.082,.06,.196,.97],[-.155,.064,.251,.98],[-.34,.062,.265,.88],
       [-.69,.058,.228,.92],[-.927,.066,.26,.83],[-1,.059,.258,.64]]:
      [[0,.06,.07,1],[-.131,.065,.248,1],[-1,.062,.242,.89]];
    const count=fine?8:4;
    for(const [i,[y,w,d,fade]] of rings.entries()){
      for(let k=0;k<count;k++){
        const a=Math.PI*(k*2+(fine?.23:1))/count,c=Math.cos(a),s=Math.sin(a);
        const x=w*c*(k===1||k===6?.87:1);
        const z=s*d*(fine?1:1.37)+(i===3?.014:0);
        coords.push(x,y+(i===6?.027*c+.01*s:0),z);
        const tone=fade*(.52+.59*Math.abs(s));
        dye.push(tone,tone,tone);
        uv.push(.125+.114*s,.761+.218*(y+1));
        const p=count*i+k,q=count*i+(k+1)%count;
        if(i>0)index.push(p,p-count,q-count,p,q-count,q);
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(dye,3));
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geometry.setIndex(index);
    geometry.computeVertexNormals();geometry.computeBoundingSphere();
    cutStock[+fine]=geometry;
    return geometry;
  }
  function fillRail(S,a,d,len,seed,printed,longDress){
    // 12–15 pieces per metre on winter rails. The rail keeps the same
    // footprint and clear entry. Wheel hubs and the guide bar remain above.
    const count=Math.max(5,Math.round(len*(longDress?14:12)));
    const step=(len-.043)/count;
    const tint=printed?[0xf3cccd,0xd0dfea,0xf5e7cb]:null;
    const rot=FACE[outFace(S)];
    for(let j=0;j<count;j++){
      const c=a+.0215+(j+.5)*step;
      const [x,z]=P(...Lp(S,c,d));
      const h=longDress?1.244:1.069-.17*Math.sin(seed*.27+j*.23)**2;
      const jitter=Math.sin(j*12.7+seed*3.61);
      const shade=new K.THREE.Color(S.showKind?
        fabricDye(S,S.showKind,Math.floor(j*6/count),seed):tint?tint[(seed+Math.floor(3*j/count))%3]:stockColour(S,seed,j,count));
      shade.multiplyScalar(.933+.104*jitter);
      packedRows.push({x,z,h:h+.044*jitter,width:step*10.2,rot:rot+.029*jitter,shade});
      // Each hanger sits on its rail and follows the shoulders. Front
      // and rear faces use the same wood, while the hook is metal.
      const point=(q,y)=>{const [x,z]=P(...Lp(S,c,d+q));return [x,FL+y,z];};
      const frame=S.fr;
      const normal=[DU[0]*frame.au+DV[0]*frame.av,0,DU[1]*frame.au+DV[1]*frame.av];
      const timber=j%5?0xcdb99e:0xe7e4d8;
      for(const k of [-1,1]){
        const verts=[point(0,1.542),point(k*.193,1.397),point(k*.148,1.397),point(0,1.498)];
        K.quad(timber,verts,normal);K.quad(timber,verts,normal.map(v=>-v));
      }
      lbox(S,c-.007,c+.007,d-.009,d+.009,FL+1.531,.067,0x888986,{solid:false,skip:['top','bottom']});
    }
  }
  function flushStock() {
    if(!packedRows.length)return;
    const T=K.THREE,display=new T.LOD(),pose=new T.Object3D();
    const n=packedRows.length;
    let x=0,z=0;
    for(const p of packedRows){x+=p.x;z+=p.z;}
    x/=n;z/=n;
    display.position.set(x,FL+1.44,z);
    display.name='고투몰 옷걸이';
    let extent=0;
    for(const p of packedRows)extent=Math.max(extent,Math.hypot(p.x-x,p.z-z));
    for(const fine of [true,false]){
      const mesh=new T.InstancedMesh(sideSilhouette(fine),garmentCloth,n);
      for(const [i,p] of packedRows.entries()){
        pose.position.set(p.x-x,0,p.z-z);
        pose.rotation.y=p.rot;pose.scale.set(p.width,p.h,1);
        pose.updateMatrix();
        mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,p.shade);
      }
      mesh.computeBoundingSphere();mesh.computeBoundingBox();
      display.addLevel(mesh,fine?0:4.2+extent,.11);
    }
    K.addMesh(display);packedRows.length=0;
  }

  // Garments on the wall hang from a continuous metal return. The
  // partitions stay clear of the floor and of the cashier's opening.
  function upperCollection(S,W,D,seed){
    const grey={tex:'metal',color:0xacafae};
    const opt={solid:false};
    function hang(a,d,turn,slot,kind) {
      const style=[1,4,8,2,0,11][(seed+kind)%6];
      const [x,z]=P(...Lp(S,a,d));
      const looks=lookRows.get(style)??[];
      const tint=new K.THREE.Color(stockColour(S,seed,slot%10,10));
      const sy=style===4?.839:.94;
      looks.push({x,z,rot:turn,tint,scale:.658,sy,sz:.736,base:2.33-sy*1.508});
      lookRows.set(style,looks);
      lbox(S,a-.009,a+.009,d-.01,d+.01,FL+2.318,.104,0x898b8a,opt);
    }
    for(const side of [-1,1]){
      const a=side<0?.128:W-.128;
      const normal=FACE[S.fr.au?(side*S.fr.au<0?'+u':'-u'):(side*S.fr.av<0?'+v':'-v')];
      lbox(S,a-.015,a+.015,.33,D-.31,FL+2.394,.03,grey,opt);
      for(let d=.45,j=0;d<D-.33;d+=.455,j++)hang(a,d,normal,j,Number(side>0));
    }
    if(D>1.55){
      lbox(S,.19,W-.19,D-.139,D-.111,FL+2.394,.03,grey,opt);
      for(let a=.36,j=0;a<W-.28;a+=.454,j++)hang(a,D-.125,FACE[outFace(S)],j,2);
    }
  }

  // The aisle columns fall between stores, but a storefront's surveyed
  // boundary can be offset from its column centre. Trim the continuous
  // rail before splitting it, so no end frame or sleeve runs into a pier.
  function clothesRail(S, a, d, len, seed) {
    const f=S.fr;
    let spans=[[a,a+len]];
    for(const [u,v,w,h] of railPiers) {
      const dx=u-f.pu,dz=v-f.pv;
      const r=dx*f.du+dz*f.dv-d,depth=Math.abs(f.du)*w+Math.abs(f.dv)*h;
      if(r+depth<-.476||r-depth>.342) continue;
      const t=dx*f.au+dz*f.av,half=Math.abs(f.au)*w+Math.abs(f.av)*h+.068;
      if(t+half<=a||t-half>=a+len) continue;
      const free=[];
      for(const [lo,hi] of spans) {
        if(t-half-lo>.415)free.push([lo,Math.min(t-half,hi)]);
        if(hi-t-half>.415)free.push([Math.max(t+half,lo),hi]);
      }
      spans=free;
    }
    for(const [lo,hi] of spans) {
      const n=Math.ceil((hi-lo)/1.48), pitch=(hi-lo)/n;
      for(let i=0;i<n;i++)faceRail(S,lo+i*pitch+.036,d,pitch-.107,seed+2*i);
    }
  }
  function faceRail(S, a, d, len, seed) {
    // Photos 14/16/40: white rolling frames, silver hanging rail and a visible
    // wood/white hanger above every tightly packed garment. Keep the sides visible.
    clothContact(S,a+len*.5,d,len*.75+.13,.509);
    const pale = S.photo === 'BYC' ? 0xbac0bf : 0xf0eee7, opt = { solid: false };
    for (const aa of [a, a + len]) {
      lbox(S, aa - 0.025, aa + 0.025, d - 0.025, d + 0.025, FL + 0.08, 1.53, pale, opt);
      lbox(S, aa - 0.045, aa + 0.045, d - 0.32, d + 0.32, FL + 0.085, 0.045, pale, opt);
      for(const dd of [d-.26,d+.26]){
        clothContact(S,aa,dd,.113,.123);
        lbox(S,aa-.031,aa+.031,dd-.034,dd+.034,FL+.013,.074,0x252728,opt);
      }
    }
    lbox(S, a - 0.03, a + len + 0.03, d - 0.025, d + 0.025, FL + 1.58, 0.04, 0xbec3c1, opt);
    const printed = S.photo === 'pastel-print';
    const longDress=printed||S.line==='D'&&S.uc>=-305&&S.uc<=-285;
    fillRail(S,a,d,len,seed,printed,longDress);
    if(S.showKind){
      const lower=['trousers','jeans','skirt','bermudas'].includes(S.showKind);
      const mid=a+len*.5,h=d-.367;
      lbox(S,mid-.013,mid+.013,h-.014,d+.023,FL+1.564,.019,0x8b877d,opt);
      lbox(S,mid-.008,mid+.008,h-.009,h+.011,FL+1.452,.125,0x8d8275,opt);
      if(lower)lbox(S,mid-.167,mid+.167,h-.012,h+.012,FL+1.483,.017,0x777367,opt);
      shopSample(S,mid,h,FACE[outFace(S)],S.showKind,seed,3,1.49,1,1);
    }else if(len>.432)hangSample(S,a+len*.5,d,len,seed,printed,longDress);
  }
  function roundClothesRack(S, a, seed) {
    const d = -0.35, [u, v] = Lp(S, a, d), [x, z] = P(u, v), seg = 16;
    // Two chrome rings with a dense, colour-varied cylinder of hanging garments.
    for (const y of [FL + 0.12, FL + 1.45]) {
      K.hpoly(0xbec3c4, ellipse(u, v, 0.5, 0.5, seg), y + 0.035, true, [ellipse(u, v, 0.465, 0.465, seg)]);
      K.hpoly(0xbec3c4, ellipse(u, v, 0.5, 0.5, seg), y, false, [ellipse(u, v, 0.465, 0.465, seg)]);
    }
    K.cyl({ x, z, y: FL + 0.06, r: 0.025, h: 1.4, seg: 4, mat: 0xb9bec4, solid: false, caps: false });
    for (let j = 0; j < seg; j++) {
      const t0 = j * Math.PI * 2 / seg, t1 = (j + 1) * Math.PI * 2 / seg, tm = (t0 + t1) / 2;
      const p = P(u + Math.cos(t0) * 0.55, v + Math.sin(t0) * 0.55), q = P(u + Math.cos(t1) * 0.55, v + Math.sin(t1) * 0.55);
      const y = FL + 0.4 + (j % 3) * 0.025;
      K.quad(fabric[(j + seed) % fabric.length], [[p[0], y, p[1]], [q[0], y, q[1]], [q[0], y + 1, q[1]], [p[0], y + 1, p[1]]], [DU[0] * Math.cos(tm) + DV[0] * Math.sin(tm), 0, DU[1] * Math.cos(tm) + DV[1] * Math.sin(tm)]);
    }
    K.hpoly(fabric[seed % fabric.length], ellipse(u, v, 0.55, 0.55, seg), FL + 1.4, true);
  }
  function bagItem(S, a, d, y, col, scale = 1) {
    lbox(S, a - 0.15 * scale, a + 0.15 * scale, d - 0.075, d + 0.075, y, 0.3, col, stockOpt(S));
    // Handles are open, with their backs hidden against the body or display wall.
    for (const da of [-0.095 * scale, 0.095 * scale]) lquadV(S, a + da - 0.012, a + da + 0.012, d - 0.055, y + 0.29, y + 0.43, col);
    lquadV(S, a - 0.1 * scale, a + 0.1 * scale, d - 0.055, y + 0.42, y + 0.445, col);
  }
  function bagStands(S, W) {
    for (let j = 0; j < 2; j++) {
      const a = j ? W - 0.55 : 0.55, d = -0.3, [x, z] = P(...Lp(S, a, d));
      K.cyl({ x, z, y: FL + 0.02, h: 0.035, r: 0.25, seg: 8, mat: 0x171819, solid: false, caps: false });
      lbox(S, a - 0.018, a + 0.018, d - 0.018, d + 0.018, FL + 0.04, 1.7, 0x222326, frontStockOpt(S));
      for (let t = 0; t < 2; t++) bagItem(S, a + (t ? 0.12 : -0.12), d - 0.08, FL + 0.3 + t * 0.63, fabric[(j + t * 3 + 2) % fabric.length]);
      lsign(S, j ? '39,900' : '29,900', a, d - 0.18, FL + 1.72, 0.3, 0.2, outFace(S), { bg: '#f8f7ed', fg: '#2d4979', pxPerM: 140 });
    }
  }
  // Colours and stack sizes belong to the shop display. Geometry and ribbon
  // details come from the same editable Blender hat across all displays.
  const hats = [];
  const hatMaterial = new K.THREE.MeshLambertMaterial({vertexColors: true, side: K.THREE.DoubleSide});
  function addHat(S, a, d, y, color, width, height, turn) {
    const [x, z] = P(...Lp(S, a, d));
    hats.push({x, y, z, color, width, height, rotation: FACE[outFace(S)] + turn});
  }
  function flushHats() {
    if (!hats.length) return;
    const pose = new K.THREE.Object3D(), tint = new K.THREE.Color();
    const batch = new K.THREE.InstancedMesh(fixtureSilhouette(K.THREE,'hat'),hatMaterial,hats.length);
    batch.name = '고투몰 리본 모자';
    hats.forEach((hat, i) => {
      pose.position.set(hat.x,hat.y,hat.z);
      pose.rotation.y = hat.rotation;
      pose.scale.set(hat.width,hat.height,hat.width);
      pose.updateMatrix();
      batch.setMatrixAt(i,pose.matrix);
      batch.setColorAt(i,tint.setHex(hat.color));
    });
    streamAislePart(batch,'../interior-finish/millinery-hat.glb','Surface');
    K.addMesh(batch);
    hats.length = 0;
  }
  function shelfStock(S, W, D, kind) {
    lquadV(S, 0.06, W - 0.06, D - 0.035, FL, FL + 2.6, 0xece8e1);
    for (let t = 0; t < 4; t++) {
      const y = FL + 0.6 + t * 0.5, d = D - 0.27;
      lbox(S, 0.12, W - 0.12, D - 0.46, D - 0.06, y - 0.045, 0.045, 0xc4b9a7, frontStockOpt(S));
      for (let a = 0.35, j = 0; a < W - 0.2; a += 0.46, j++) {
        const col = fabric[(j + t * 2) % fabric.length];
        if (kind === 'bags') bagItem(S, a, d, y, col);
        else if (kind === 'hats') {
          addHat(S, a, d, y, col, .6, .95, (j % 3 - 1) * .18);
        } else {
          lbox(S, a - 0.12, a + 0.12, d - 0.06, d + 0.06, y, 0.22, j % 3 ? 0xf0e8d9 : 0xb8aaa0, frontStockOpt(S));
          lbox(S, a - 0.06, a + 0.06, d - 0.08, d - 0.06, y + 0.06, 0.09, j % 2 ? 0xc3a35d : 0xb9bfc5, frontStockOpt(S));
        }
      }
    }
  }
  // A headless shop form, in jeans and ankle boots, shares the actual
  // garment cut with the other stock. The collar, shoulders, neck cap,
  // cuffs, legs and plinth all sit in the same coordinate system.
  const forms=[];
  let formShape;
  function tailorForm(){
    if(formShape)return formShape;
    const T=K.THREE,xyz=[],rgb=[],faces=[];
    function lathe(hex,rings,n=10) {
      const col=new T.Color(hex);
      let prev;
      for(const [y,rx,rz,dx=0,dz=0,tone=1] of rings){
        const start=xyz.length/3;
        for(let i=0;i<n;i++){
          const theta=Math.PI*2*i/n,s=Math.sin(theta),c=Math.cos(theta);
          const shade=tone*(.9+.12*s+.041*c);
          xyz.push(dx+rx*c,y,dz+rz*s);rgb.push(col.r*shade,col.g*shade,col.b*shade);
          if(prev!==undefined){
            const j=(i+1)%n;
            faces.push(prev+i,start+i,start+j,prev+i,start+j,prev+j);
          }
        }
        prev=start;
      }
    }
    const skin=0xdcd2bc;
    lathe(0x373736,[[.014,.227,.209],[.036,.227,.209],[.045,.219,.2],[.045,0,0]],18);
    lathe(0x969591,[[.018,.228,.21],[.025,.228,.21]],18);
    for(const k of [-1,1]){
      const x=k*.106,z=k*.038;
      lathe(0x282421,[[.045,.057,.124,x,z+.036,.35],[.073,.062,.128,x,z+.036],
        [.112,.062,.12,x,z+.039,1.17],[.147,.058,.079,x,z],[.205,.055,.063,x,z],
        [.209,.035,.051,x,z,.8]]);
      lathe(0x3d4754,[[.18,.058,.063,x,z,.55],[.207,.059,.071,x,z],
        [.264,.057,.068,x,z],[.343,.061,.078,x,z],[.481,.056,.07,x*.88,z+.028,.79],
        [.521,.061,.076,x*.85,z+.029],[.67,.075,.083,k*.083,z*.56],
        [.81,.083,.085,k*.076,.002],[.89,.077,.085,k*.073,.002,.75]]);
      lathe(0x54637a,[[.18,.061,.07,x,z],[.201,.062,.071,x,z]]);
      lathe(skin,[[.765,.009,.009,k*.236,.032],[.79,.018,.028,k*.231,.031],
        [.86,.023,.032,k*.239,.03],[.955,.024,.033,k*.234,.02]]);
    }
    lathe(0x3b4350,[[.739,.141,.064],[.796,.162,.091],[.914,.129,.086],[.952,0,0]]);
    lathe(skin,[[1.36,.105,.084],[1.423,.093,.069],[1.471,.058,.054],
      [1.538,.059,.055],[1.545,0,0]],14);
    lathe(0xb29574,[[1.535,.061,.057],[1.552,.061,.057],[1.555,0,0]],14);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setIndex(faces);geo.computeVertexNormals();geo.computeBoundingSphere();
    formShape=geo;
    return geo;
  }
  function mannequin(S, a, d, seed) {
    const [x,z]=P(...Lp(S,a,d)),rot=FACE[outFace(S)]+(seed%2?.21:-.196);
    forms.push({x,z,rot});
    const style=[1,4,0,2,9,5][seed%6],looks=lookRows.get(style)??[];
    const tint=new K.THREE.Color(fabric[(seed*7+4)%fabric.length]);
    if(style===4||style===5)tint.lerp(new K.THREE.Color(0xfff2ea),.27);
    looks.push({x,z,rot,tint,scale:.872,sy:.758,sz:1.84,base:.34});
    lookRows.set(style,looks);
    clothContact(S,a,d,.39,.34);
  }
  function placeForms(S,W,seed,stage=0){
    for(const side of [-1,1]){
      const edge=side<0?.578:W-.578;
      const d=side===stage?.061:1.172;
      const [u,v]=Lp(S,edge,d);
      if(railPiers.some(([x,z,w,h])=>Math.abs(u-x)<w+.33&&Math.abs(v-z)<h+.31))continue;
      mannequin(S,edge,d,seed+Number(side>0));
    }
  }
  function flushForms(){
    if(!forms.length)return;
    const T=K.THREE,pose=new T.Object3D();
    const mesh=new T.InstancedMesh(tailorForm(),hatMaterial,forms.length);
    mesh.name='고투몰 의류 마네킹';
    forms.forEach(({x,z,rot},i)=>{
      pose.position.set(x,FL,z);pose.rotation.y=rot;pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
    });
    mesh.computeBoundingSphere();mesh.computeBoundingBox();K.addMesh(mesh);forms.length=0;
  }
  function clothContact(S,a,d,w,h) {
    const q=(i,j)=>{const [x,z]=P(...Lp(S,a+w*i,d+h*j));return [x,FL+.018,z];};
    K.quad('gt_contact',[q(-1,-1),q(-1,1),q(1,1),q(1,-1)],[0,1,0],[[0,0],[1,0],[1,1],[0,1]]);
  }

  function retailTill(S,a,d,seed,slats=13){
    const half=slats*.0305;
    const opt={solid:false,skip:['bottom']};
    // Denim shop counter, recessed kick and a customer-facing payment unit.
    const pale=(seed&1)?0xb19f88:0xe4dfd4;
    lbox(S,a-half-.015,a+half+.015,d-.256,d+.255,FL+.939,.037,0x55493e,opt);
    lbox(S,a-half,a+half,d-.258,d-.246,FL+.013,.074,0x554739,opt);
    for(let j=0;j<slats;j++){
      const b=a-half+.0035+j*.061;
      lbox(S,b,b+.058,d-.267,d-.247,FL+.086,.847,pale,opt);
    }
    lbox(S,a-.061,a+.115,d-.043,d+.103,FL+.976,.017,0x252527,opt);
    lbox(S,a+.006,a+.047,d+.017,d+.059,FL+.993,.123,0x423d39,opt);
    lbox(S,a-.132,a+.187,d+.014,d+.056,FL+1.056,.201,0x353535,opt);
    lbox(S,a-.109,a+.161,d+.056,d+.059,FL+1.078,.154,0x928b76,opt);
    lbox(S,a-.26,a-.126,d-.18,d-.076,FL+.976,.058,0x474543,opt);
    lbox(S,a-.251,a-.135,d-.168,d-.081,FL+1.034,.009,0xb4cecf,opt);
    lbox(S,a+.215,a+Math.min(half-.005,.33),d+.016,d+.157,FL+.976,.119,0x393837,opt);
    lbox(S,a+.232,a+.314,d+.081,d+.126,FL+1.094,.045,0xf5f2eb,opt);
  }

  // Only extend garments already recorded for this unit. In the central
  // strip the two aisles need different stock even where their walls meet.
  const shopStyles={
    jeans:14, trousers:12, skirt:13, bermudas:15, jacket:1, shirt:3,
    cardigan:1, knitwear:8, puffer:10, dress:7, coat:5, stripedshirt:2,
    sweatshirt:0, pajamas:4, blouse:3, vest:16, sleeveless:17, hoodie:18
  };
  function fabricDye(S,kind,slot,row){
    const variant=slot%6,i=(row+variant)%6;
    if(S.num==='A-117')return [0x49293f,0x1c4238,0xf2ebdb,0x495572,0x792535,0x292729][i];
    if(kind==='jeans')return [0x39495e,0x657e9e,0x8099b2,0x485f7e,0x243652,0x97a7ba][i];
    if(kind==='trousers'||kind==='bermudas')return [0x36363a,0x878387,0x968d82,0xc1b8a1,0x403e38,0x30333b][i];
    if(kind==='coat'||kind==='jacket')return [0x303743,0x978675,0x795741,0xb8a899,0x535446,0xb1a28e][i];
    return stockColour(S,row,variant,6);
  }
  function shopSample(S,a,d,rot,kind,seed,j,high,scale,sy){
    const [x,z]=P(...Lp(S,a,d));
    const style=shopStyles[kind];
    const items=lookRows.get(style)??[];
    const tint=new K.THREE.Color(fabricDye(S,kind,j,seed));
    if(kind==='dress'||kind==='pajamas'||kind==='stripedshirt'||kind==='coat')
      tint.lerp(new K.THREE.Color(0xfff4ee),.26);
    const trousers=style>=12&&style<=15;
    items.push({x,z,rot,tint,scale,sy,sz:.786,base:high-sy*(trousers?1.5:1.493)});
    lookRows.set(style,items);
  }
  // Knitwear folds around the card insert. The revealed inner lip makes
  // the facing edge read as a piece of fabric even at ankle height.
  // The uppermost fold exposes a collar or the back pocket. These
  // transparent stitches are on the moving cloth, not on the shelf.
  K.texture('gt_folded_details',768,256,g=>{
    for(let i=0;i<3;i++){
      g.save();g.translate(i*256,0);g.beginPath();g.rect(0,0,256,256);g.clip();
      const line=(ink,w,a)=>{
        g.strokeStyle=ink;g.lineWidth=w;g.beginPath();g.moveTo(...a[0]);
        for(const p of a.slice(1))g.lineTo(...p);g.stroke();
      };
      const dark='rgba(15,10,8,.54)',bright='rgba(255,245,218,.65)';
      function tag(x,y,w,h){
        g.fillStyle='#f2eee3';g.fillRect(x,y,w,h);
        g.fillStyle='#4a4945';g.fillRect(x+3,y+4,w-6,3);
        for(let j=0;j<8;j++)g.fillRect(x+3+j*2.5,y+h*.63,1+j%2,h*.26);
      }
      if(i===0){
        // Denim. Pocket turned up, belt loop and tan waistband patch.
        g.fillStyle='rgba(31,24,22,.22)';g.fillRect(2,0,252,47);
        for(const y of [7,46,87]){
          line(dark,5,[[0,y],[256,y+9]]);
          line('rgba(239,180,112,.9)',2,[[0,y+1],[256,y+10]]);
        }
        g.fillStyle='#b58451';g.fillRect(137,4,78,41);
        g.strokeStyle='#88603d';g.lineWidth=1.9;g.strokeRect(140,7,72,35);
        g.fillStyle='#704a29';g.fillRect(156,17,41,7);g.fillRect(161,29,27,3);
        for(const shift of [0,5]){
          const x=shift;
          line(dark,4,[[46+x,112],[49+x,202],[123,234-x],[197-x,207],[199-x,117],[46+x,112]]);
          line('rgba(241,181,104,.93)',1.8,[[46+x,112],[49+x,202],[123,234-x],[197-x,207],[199-x,117],[46+x,112]]);
        }
        for(const u of [44,67])line(bright,2.5,[[u,3],[u-4,62]]);
        line(bright,1.5,[[49,154],[122,178],[195,156]]);
      }else if(i===1){
        // Round ribbed neck, taped inner edge and cotton care label.
        g.fillStyle='rgba(32,19,17,.57)';g.beginPath();g.ellipse(128,32,79,54,0,0,Math.PI*2);g.fill();
        tag(115,12,27,33);
        for(let j=0;j<4;j++){
          g.strokeStyle=j%2?dark:bright;g.lineWidth=2.8;
          g.beginPath();g.ellipse(128,31,79+3.1*j,54+2*j,0,0,Math.PI);g.stroke();
        }
        line(dark,2,[[2,54],[43,29]]);line(dark,2,[[211,33],[253,59]]);
        tag(172,81,26,44);
      }else{
        // Turned collar with a half-visible front placket.
        for(const sign of [-1,1]){
          line(dark,4,[[128,90],[128+64*sign,14],[128+91*sign,89],[128+15*sign,74]]);
          line(bright,3,[[128,98],[128+63*sign,22],[128+85*sign,83],[128+15*sign,69]]);
          line(dark,1.8,[[128+11*sign,77],[128+11*sign,255]]);
        }
        for(let y=112;y<256;y+=75){
          g.fillStyle='#fff2d2';g.beginPath();g.arc(128,y,5,0,Math.PI*2);g.fill();
          g.fillStyle='#565044';g.fillRect(127,y-2,2,4);
        }
        tag(166,124,28,52);
      }
      g.restore();
    }
  },[1,1],{transparent:true,repeat:false});
  K.material('gt_fold_seams',new K.THREE.MeshBasicMaterial({
    map:K.T.custom('gt_folded_details').tex,transparent:true,depthWrite:false
  }));
  function sewFold(p,kind){
    if(kind==='skirt')return;
    const k=['jeans','trousers','bermudas'].includes(kind)?0:
      ['cardigan','pajamas','jacket','coat','blouse'].includes(kind)?2:1;
    const c=Math.cos(p.rot),s=Math.sin(p.rot);
    const corner=(i,j)=>{
      const u=i*.404*p.w,v=j*.401*p.d;
      return [p.x+c*u+s*v,FL+p.y+p.h+.0016,p.z-s*u+c*v];
    };
    const u=(k+.01)/3,r=(k+.99)/3;
    K.quad('gt_fold_seams',[corner(-1,1),corner(1,1),corner(1,-1),corner(-1,-1)],[0,1,0],
      [[u,.013],[r,.013],[r,.993],[u,.993]]);
  }

  const folded=[],foldedTemplates=[];
  function foldShape(near) {
    if(foldedTemplates[+near])return foldedTemplates[+near];
    const T=K.THREE,n=near?16:8,xyz=[],rgb=[],uv=[],ix=[];
    const curve=x=>Math.sign(x)*Math.abs(x)**.38;
    const loops=near?[[.017,.854,.44],[.113,.97,.75],[.45,1,.835],[.74,1,.91],[.949,.949,.99],
      [.985,.893,1.03],[1,.65,1.06],[1,.001,.97]]:[[.02,.93,.54],[.675,1,.91],[.985,.907,1],[1,.001,1]];
    let prev;
    for(const [y,r,shade] of loops){
      const start=xyz.length/3;
      for(let i=0;i<n;i++){
        const a=2*Math.PI*i/n+.111;
        const x=.5*r*curve(Math.cos(a)),z=.5*r*curve(Math.sin(a));
        const buckle=near?.019*Math.sin(a*7.3+1.32)*r:0;
        xyz.push(x,y+buckle,z);
        const s=shade*(.964+.04*Math.sin(a));
        rgb.push(s,s,s);uv.push((.5+.873*x)*.25,.877+.193*z);
        if(prev!==undefined){
          const j=(i+1)%n;
          ix.push(prev+i,start+i,start+j,prev+i,start+j,prev+j);
        }
      }
      prev=start;
    }
    if(near){
      const k=xyz.length/3;
      for(let j=0;j<6;j++){
        const x=.15*j-.375;
        for(const [height,t] of [[.34,.911],[.469,.427],[.526,1]]){
          xyz.push(x,height+.051*Math.sin(j*1.9),.502-.086*x*x);
          rgb.push(t,t,t);uv.push(.11+.16*x,.83+height*.068);
        }
        if(j)for(let i=0;i<2;i++){
          const b=k+3*j+i;ix.push(b-3,b,b+1,b-3,b+1,b-2);
        }
      }
    }
    const geo=new T.BufferGeometry();
    for(const [name,a,n] of [['position',xyz,3],['color',rgb,3],['uv',uv,2]])
      geo.setAttribute(name,new T.Float32BufferAttribute(a,n));
    geo.setIndex(ix);geo.computeVertexNormals();geo.computeBoundingSphere();
    foldedTemplates[+near]=geo;return geo;
  }
  function flushFolds(){
    if(!folded.length)return;
    const T=K.THREE,n=folded.length,pose=new T.Object3D(),group=new T.LOD();
    const x=folded.reduce((s,p)=>s+p.x,0)/n,z=folded.reduce((s,p)=>s+p.z,0)/n;
    group.name='고투몰 앞 매대에 접은 옷';group.position.set(x,FL,z);
    let extent=0;
    for(const p of folded)extent=Math.max(extent,Math.hypot(p.x-x,p.z-z));
    for(const fine of [true,false]){
      const mesh=new T.InstancedMesh(foldShape(fine),garmentCloth,n);
      for(const [i,p] of folded.entries()){
        pose.position.set(p.x-x,p.y,p.z-z);pose.rotation.y=p.rot;
        pose.scale.set(p.w,p.h,p.d);pose.updateMatrix();
        mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,p.tint);
      }
      mesh.computeBoundingBox();mesh.computeBoundingSphere();group.addLevel(mesh,fine?0:6.2+extent,.081);
    }
    K.addMesh(group);folded.length=0;
  }
  function salesCounter(S,a,b,d,e,kind,seed){
    const opt={solid:false,skip:['bottom']},mid=(a+b)*.5,front=(d+e)*.5;
    const h=kind==='bermudas'||kind==='shirt'||kind==='jacket'?.604:
      kind==='jeans'||kind==='trousers'||kind==='coat'?.283:.431;
    const top=seed%3===0?0xd0b391:seed%3===1?0xe5e2dc:0x46423f;
    const edge=seed%3===2?0x292723:0xa6a8a6;
    const width=b-a,num=Math.max(1,Math.floor(width/.309));
    // Shallow casters and a powder-coated shelf just inside the fascia.
    for(const c of [a+.034,b-.034])for(const z of [d+.035,e-.035]){
      lbox(S,c-.022,c+.022,z-.024,z+.024,FL+.012,.051,0x383636,opt);
      lbox(S,c-.014,c+.014,z-.014,z+.014,FL+.061,h-.061,edge,opt);
    }
    lbox(S,a,b,d,e,FL+h-.039,.039,top,opt);
    lbox(S,a+.009,b-.009,d+.01,e-.01,FL+.094,.026,top,opt);
    clothContact(S,mid,front,width*.82,.436);
    const rot=FACE[outFace(S)];
    const tiers=h>.35?[.12,h]:[h];
    for(const y of tiers)for(let j=0;j<num;j++){
      const span=width/num;
      const t=a+(j+.5)*span;
      const count=y===h?2+(seed+j)%3:Math.min(4,Math.floor((h-.177)/.061));
      const thick=kind==='puffer'?.065:kind==='shirt'?.034:.051;
      for(let i=0;i<count;i++){
        const jitter=Math.sin(seed*.376+j*.44+i*4.905);
        const [x,z]=P(...Lp(S,t+jitter*.01,front+.008*jitter));
        const col=fabricDye(S,kind,Math.floor(i/2)+j,seed);
        const tint=new K.THREE.Color(col).multiplyScalar((1+.082*jitter)*(y===h?1:.637));
        const item={x,z,rot:rot+jitter*.053,y:y+i*thick,h:thick,w:Math.min(.359,span-.019),d:e-d-.033,tint};
        folded.push(item);
        if(y===h&&i===count-1)sewFold(item,kind);
      }
    }
    if(seed%3===1){
      const c=a+.074;
      lbox(S,c-.004,c+.004,d-.004,d+.009,FL+h-.026,.133,0x757467,opt);
      lbox(S,c-.057,c+.058,d-.01,d+.002,FL+h+.058,.083,0xf3f0d7,opt);
      for(let j=0;j<3;j++)lquadV(S,c-.039,c+.039,d-.012,FL+h+.075+j*.015,FL+h+.079+j*.015,j?0x585753:0x9f4233);
    }
  }
  function shopEntry(S,W,cabinet,kind,sign,seed){
    const f=S.fr;
    let a=sign<0?.116:W-.095-cabinet,b=sign<0?.095+cabinet:W-.116;
    const d=-.314,e=.145;
    for(const [u,v,w,h] of railPiers){
      const x=u-f.pu,z=v-f.pv;
      const q=x*f.du+z*f.dv,r=Math.abs(f.du)*w+Math.abs(f.dv)*h;
      if(q+r<d-.02||q-r>e+.02)continue;
      const c=x*f.au+z*f.av,t=Math.abs(f.au)*w+Math.abs(f.av)*h+.028;
      if(c+t<=a||c-t>=b)continue;
      if(c-a>b-c)b=c-t;
      else a=c+t;
    }
    if(b-a>.303)salesCounter(S,a,b,d,e,kind,seed);
  }

  function seasonalStock(S,W,D,stock) {
    const styles=stock.items.map(i=>i.shape).filter(k=>shopStyles[k]!==undefined);
    if(!styles.length)return;
    const seed=Math.abs(Math.floor(S.uc*11));
    const opt={solid:false,skip:['bottom']};
    const rail=seed%4===1?0x4b4944:seed%5===1?0xb79663:0xa8aaaa;
    const cabinet=(W-.21-Math.min(1,W*.4))*.5;
    const wallDepth=Math.min(D-.21,3.65);
    for(const sign of [-1,1]){
      const kind=styles[Number(sign>0)%styles.length];
      const edge=a=>sign<0?a:W-a;
      const normal=FACE[S.fr.au?(sign*S.fr.au<0?'+u':'-u'):(sign*S.fr.av<0?'+v':'-v')];
      const wall=edge(.174);
      const [u,v]=Lp(S,wall,.5);
      const start=Math.max(S.recess[Number(sign>0)]+.54,
        railPiers.some(([x,z,w,h])=>Math.abs(u-x)<w+.31&&Math.abs(v-z)<h+.65)?1.35:.41);
      const far=D-.39;
      const bottom=['jeans','trousers','skirt','bermudas'].includes(kind);
      const span=bottom?.532:.47;
      const n=Math.floor((far-start)/span)+1;
      const pitch=(far-start)/Math.max(1,n-1);
      // The high wall displays have a short return into the slotted posts.
      // A small shelf above catches the light from the ceiling track.
      const near=edge(.048),outer=edge(.262);
      lbox(S,Math.min(near,outer),Math.max(near,outer),start-.19,far+.18,
        FL+2.43,.03,seed%2?0xc19e79:0xc5c1b8,opt);
      lbox(S,wall-.014,wall+.014,start-.19,far+.18,FL+2.354,.03,rail,opt);
      for(let j=0;j<n;j++){
        const d=start+j*pitch;
        if(j===0||j%3===0||j===n-1){
          lbox(S,near-.014,near+.014,d-.015,d+.015,FL+.091,2.339,rail,opt);
          lbox(S,Math.min(near,wall),Math.max(near,wall),d-.016,d+.016,FL+2.36,.019,rail,opt);
        }
        const lower=bottom;
        lbox(S,wall-.008,wall+.008,d-.012,d+.012,FL+2.243,.123,rail,opt);
        if(lower)lbox(S,wall-.008,wall+.008,d-.129,d+.129,FL+2.249,.018,rail,opt);
        shopSample(S,wall,d,normal,kind,seed,j,2.256,lower?.746:.642,kind==='dress'?.84:.886);
      }
      // Behind the two original free-standing rails there is a 1.3 to 1.9 m
      // return. Run the side display along it, parallel to the wall. Leave
      // at least the original clear width between opposing banks of stock.
      const off=Math.min(.606,cabinet+.091-.49);
      const recess=S.recess[Number(sign>0)];
      const begin=1.19+recess,end=wallDepth-.705,len=end-begin;
      if(len>.65&&off>.602){
        const f=S.fr;
        const [pu,pv]=Lp(S,edge(0),0);
        const rack={...S,fr:{pu,pv,au:f.du,av:f.dv,du:sign*f.au,dv:sign*f.av},showKind:kind};
        clothesRail(rack,begin,-off,len,seed+Number(sign>0));
      }
      if(sign<0||seed%3!==2)shopEntry(S,W,cabinet,kind,sign,seed+Number(sign>0));
      const center=edge(.105+cabinet/2);
      for(const depth of [.916+recess,wallDepth])clothContact(S,center,depth,cabinet*.69,.38);
    }
    // Narrow strip between the two back runs, just above the till.
    const w=W*.5;
    if(W>2.6)retailTill(S,w,D-.43,seed);
    const count=W>=2.6?2:1;
    lbox(S,w-.417,w+.417,D-.157,D-.128,FL+2.38,.029,rail,opt);
    for(const k of [-1,1]){
      const x=w+.39*k;
      lbox(S,x-.012,x+.012,D-.157,D-.049,FL+2.38,.029,rail,opt);
    }
    for(let j=0;j<count;j++) {
      const a=w+(j-(count-1)/2)*.419;
      lbox(S,a-.007,a+.007,D-.148,D-.132,FL+2.267,.125,rail,opt);
      shopSample(S,a,D-.14,FACE[outFace(S)],styles[j%styles.length],seed,1+j,2.292,.6,.736);
    }
  }

  function homewareTables(S, W, D) {
    lquadH(S, 0.02, W - 0.02, 0.01, D - 0.04, FL + 0.009, { tex: 'wood', color: 0xc09060 }, true);
    const count = W > 4.2 ? 3 : 2, tableW = Math.min(1.2, (W - 0.45) / count - 0.1);
    for (let j = 0; j < count; j++) {
      const a = 0.2 + tableW / 2 + j * (W - 0.4 - tableW) / Math.max(1, count - 1), d = j % 2 ? 0.65 : 0.05;
      lbox(S, a - tableW / 2, a + tableW / 2, d - 0.4, d + 0.4, FL + 0.70, 0.05, 0xc09060, { solid: false });
      for (const aa of [a - tableW / 2 + 0.07, a + tableW / 2 - 0.07]) for (const dd of [d - 0.32, d + 0.32])
        lbox(S, aa - 0.035, aa + 0.035, dd - 0.035, dd + 0.035, FL, 0.70, 0x94704f, { solid: false });
      for (let k = 0; k < 6; k++) {
        const aa = a - tableW * 0.37 + (k % 3) * tableW * 0.36, dd = d - 0.18 + Math.floor(k / 3) * 0.34;
        const [x, z] = P(...Lp(S, aa, dd));
        K.cyl({ x, z, y: FL + 0.75, h: 0.12 + (k % 3) * 0.07, r: 0.065, seg: 8, mat: [0xf0e9d9, 0x789388, 0xaa7450][k % 3], solid: false });
        lbox(S, aa - 0.07, aa + 0.07, dd + 0.075, dd + 0.12, FL + 0.75, 0.08, 0xd7c2a0, { solid: false });
      }
    }
    shelfStock(S, W, D, 'acc');
  }

  const FX = {
    experience(S, W, D) {
      // _1660 shows the name and seated customers; no treatment claims are added.
      for (let a = 0.65; a < W - 0.35; a += 1.05) {
        const d = Math.min(D - 0.75, 1.65);
        lbox(S, a - 0.29, a + 0.29, d - 0.30, d + 0.30, FL + 0.4, 0.14, 0x655950, { solid: false });
        lbox(S, a - 0.29, a + 0.29, d + 0.25, d + 0.34, FL + 0.54, 0.62, 0x7c7165, { solid: false });
        lbox(S, a - 0.24, a + 0.24, d - 0.72, d - 0.38, FL + 0.08, 0.27, 0xe6e5df, { solid: false });
        const [x, z] = P(...Lp(S, a, d)); K.person(x, FL, z, { sit: true, h: 1.647, rotY: FACE[outFace(S)], shirt: 0xaa939b });
      }
      lsign(S, '고주파 체험관', W / 2, 0.05, FL + 2.42, W - 0.25, 0.42, outFace(S), { bg: '#fffdf4', fg: '#c22d38' });
    },
    clothes(S, W, D, r) {
      const seed = r * 23 | 0, entry = 0.72, fw = Math.max(0.45, (W - entry - 0.16) / 2);
      // Leave the till, clerk and return clear at the right-hand wall.
      const width=W>2.6?W-1.52:W-.46;
      const rear=Math.max(1.97,D*.64);
      if (S.line === 'D' && S.a0 < -292 && S.a1 > -300) {
        const printed = { ...S, photo: 'pastel-print' }, len = (W - 0.3) / 3;
        for (let j = 0; j < 3; j++) clothesRail(printed, 0.08 + j * (len + 0.05), -0.08, len, j + seed);
        clothesRail(printed,.23,rear,width,seed+1);
        upperCollection(printed,W,D,seed);
        placeForms(printed,W,seed);
        return;
      }
      const saleTables = S.line === 'B' && S.uc > 40.6 && S.uc < 49.5;
      const stage=saleTables||S.photo||W<2.67?0:seed===12?1:seed===3?-1:0;
      const gap=r>.70&&W>3.3?.153:0;
      if(stage!==-1)clothesRail(S,.055,saleTables?.95:-.02,fw-gap,seed);
      if(stage!==1)clothesRail(S,W-fw-.055+gap,saleTables?.95:-.02,fw-gap,seed+3);
      clothesRail(S,.23,rear,width,seed+1);
      upperCollection(S,W,D,seed);
      if(!saleTables)placeForms(S,W,seed,stage);
      if (S.photo === 'pang pang') {
        for (let a = 0.22; a < W - 0.1; a += 0.24) {
          const [x, z] = P(...Lp(S, a, D - 0.12));
          K.dome({ x, y: FL + 2.49, z, rx: 0.065, ry: 0.065, rz: 0.065, seg: 6, rings: 2, hemi: false, mat: M.ledWarm });
        }
      }
    },
    shoes(S, W, D) {
      const photographed = S.line === 'D' && S.uc >= 138 && S.uc <= 155;
      const shelf = photographed ? 0xc8a47a : 0xf0eeea;
      // Preserve full-height stock, but put actual pairs on open shelves at the front.
      lbox(S, 0.3, W - 0.3, D - 0.4, D - 0.06, FL, 2.4, { tex: 'gt_shoes' });
      lbox(S, 0.06, 0.42, 0.5, D - 0.45, FL, 2.2, { tex: 'gt_shoes' });
      lbox(S, W - 0.42, W - 0.06, 0.5, D - 0.45, FL, 2.2, { tex: 'gt_shoes' });
      lbox(S, W / 2 - 0.6, W / 2 + 0.6, D * 0.45, D * 0.45 + 0.45, FL, 0.42, 0x7a5a44);
      for (const a of [0.43, W - 0.43]) {
        for (const aa of [a - 0.34, a + 0.34]) lbox(S, aa - 0.018, aa + 0.018, -0.30, 0.40, FL + 0.12, 1.95, shelf, { solid: false });
        for (let t = 0; t < (photographed ? 7 : 5); t++) {
          const y = FL + 0.25 + t * 0.29, d = -0.16 + t * 0.045;
          lbox(S, a - 0.35, a + 0.35, d - 0.22, d + 0.29, y, 0.035, shelf, { solid: false });
          for (const da of [-0.16, 0.16]) {
            const col = photographed ? [0xd7cbb9, 0xeee9dc, 0x50453a, 0x23252a][t % 4] : fabric[(t + 2) % fabric.length];
            lbox(S, a + da - 0.09, a + da + 0.09, d - 0.19, d + 0.14, y + 0.04, 0.085, col, { solid: false });
            lbox(S, a + da - 0.085, a + da + 0.085, d + 0.04, d + 0.14, y + 0.125, 0.09, col, { solid: false });
          }
        }
      }
      if (photographed) lsign(S, ['특가 세일', '10,000'], W / 2, 0.02, FL + 2.30, 1.0, 0.5, outFace(S), { bg: '#fffdf8', fg: '#bc3e44', pxPerM: 170 });
    },
    bags(S, W, D) {
      shelfStock(S, W, D, 'bags');
      if (S.line === 'B' && S.uc >= 150 && S.uc <= 183) {
        // k9_340: dark stepped tiers run from the shop's front platform to the ceiling.
        lbox(S, 0.08, W - 0.08, -0.40, Math.min(D - 0.1, 1.7), FL + 0.01, 0.12, 0x3c3e40, { solid: false });
        for (let t = 0; t < 5; t++) {
          const d = -0.30 + t * 0.29, y = FL + 0.40 + t * 0.39;
          lbox(S, 0.08, W - 0.08, d - 0.10, d + 0.24, y - 0.05, 0.05, 0x4a4c4e, { solid: false });
          lquadV(S, 0.08, W - 0.08, d + 0.23, y, y + 0.39, 0x4a4c4e);
          for (let a = 0.20, j = 0; a < W - 0.12; a += 0.18, j++) bagItem(S, a, d, y, [0xc9c3b6, 0x2e3338, 0x667f63, 0xd9d1c2, 0xa98e68][(j + t) % 5], 0.65);
        }
      } else bagStands(S, W);
    },
    acc(S, W, D) {
      shelfStock(S, W, D, 'acc'); bagStands(S, W);
      // Leave a 1.2 m way in on the left of the glass counter, past a corner pilaster (the cash desk stands on the right)
      // so customers reach the wall shelves.
      const c0 = Math.min(1.6, W - 0.9);
      lbox(S, c0, W - 0.45, 0.5, 1.0, FL, 0.85, 0xece8e1);
      lbox(S, c0, W - 0.45, 0.5, 1.0, FL + 0.85, 0.25, 'glass', { solid: false });
    },
    cosme(S, W, D) {
      lbox(S, 0.2, W - 0.2, D - 0.42, D - 0.05, FL, 2.3, { tex: 'gt_cosme' });
      lbox(S, 0.05, 0.4, 0.4, D - 0.45, FL, 2.1, { tex: 'gt_cosme' });
      lbox(S, W - 0.4, W - 0.05, 0.4, D - 0.45, FL, 2.1, { tex: 'gt_cosme' });
      if (W > 3.2) lbox(S, W / 2 - 0.35, W / 2 + 0.35, 1.0, D - 1.0, FL, 1.35, { tex: 'gt_cosme' });
      lbox(S, 0.5, 1.5, 0.55, 1.05, FL, 1.0, 0xffffff, { top: 0xdedad2 });
    },
    socks(S, W, D) {
      lbox(S, 0.1, W - 0.1, D - 0.15, D - 0.04, FL + 0.3, 2.1, { tex: 'gt_pegs' }, { solid: false });
      lbox(S, 0.05, 0.2, 0.4, D - 0.2, FL + 0.3, 2.0, { tex: 'gt_pegs' });
      lbox(S, W - 0.2, W - 0.05, 0.4, D - 0.2, FL + 0.3, 2.0, { tex: 'gt_pegs' });
      lbox(S, W / 2 - 0.5, W / 2 + 0.5, 0.6, 1.4, FL, 0.85, 0xe8e0d2, { top: { tex: 'gt_pegs' } });
      if (S.line === 'C' && S.uc >= -155 && S.uc <= -132) {
        // rL_620: four to six tightly stocked hook stands, all about 1.6 m high.
        const n = Math.max(4, Math.min(6, Math.floor(W / 0.62)));
        for (let j = 0; j < n; j++) {
          const a = 0.28 + j * (W - 0.56) / (n - 1), d = -0.08 + (j % 2) * 0.10;
          lbox(S, a - 0.25, a + 0.25, d - 0.26, d + 0.26, FL + 0.03, 0.055, 0xe4e2dc, { solid: false });
          for (const da of [-0.22, 0.22]) lbox(S, a + da - 0.012, a + da + 0.012, d - 0.01, d + 0.01, FL + 0.08, 1.52, 0xa7a9a6, { solid: false });
          lbox(S, a - 0.23, a + 0.23, d - 0.025, d + 0.025, FL + 0.2, 1.38, 0x575b59, { solid: false });
          for (let row = 0; row < 6; row++) for (let col = 0; col < 4; col++) {
            const aa = a - 0.175 + col * 0.116, yy = FL + 0.22 + row * 0.215, colour = [0xeee9dc, 0xe2ddd0, 0x30353b, 0xc5b7a8, 0xe1a2b4][(row + col + j) % 5];
            lbox(S, aa - 0.01, aa + 0.01, d - 0.22, d, yy + 0.16, 0.015, 0xbbbdb8, { solid: false });
            lbox(S, aa - 0.039, aa + 0.039, d - 0.24, d - 0.18, yy, 0.17, colour, frontStockOpt(S));
            lbox(S, aa - 0.053, aa + 0.047, d - 0.25, d - 0.18, yy, 0.05, colour, frontStockOpt(S));
            lquadV(S, aa - 0.044, aa + 0.044, d - 0.255, yy + 0.14, yy + 0.19, 0xf8f7ef);
          }
          lsign(S, '1,500', a, d - 0.05, FL + 1.68, 0.34, 0.17, outFace(S), { bg: '#fffdf4', fg: '#9b363b', pxPerM: 160 });
        }
      }
    },
    hats(S, W, D) {
      shelfStock(S, W, D, 'hats'); bagStands(S, W);
      // _170/_60: stacked sun hats and caps right at the open stall edge.
      for (const a of [0.38, W - 0.4]) {
        lbox(S, a - 0.30, a + 0.30, -0.52, 0.12, FL, 0.70, 0xc7baa2, { solid: false });
        for (let j = 0; j < (S.line === 'A' && S.uc > -230 && S.uc < -205 ? 13 : 6); j++) {
          const color = [0xdcc9aa, 0xf0e9dc, 0x363938, 0xc2928c][j % 4];
          addHat(S, a, -.18, FL + .7 + j * .13, color, j % 2 ? .87 : 1, .95, (j % 3 - 1) * .24);
        }
      }
    },
    bedding(S, W, D, r) {
      lbox(S, 0.08, 0.95, 0.4, D - 0.1, FL, 1.4 + r * 0.6, { tex: 'gt_bedding' });
      lbox(S, W - 0.95, W - 0.08, 0.4, D - 0.1, FL, 1.2 + r * 0.8, { tex: 'gt_bedding' });
      if (W > 2.6) { lbox(S, 1.05, W - 1.05, D - 1.6, D - 0.1, FL, 0.5, 0xf4f1ea, { top: { tex: 'gt_bedding', color: 0xffffff } }); lbox(S, 1.15, W - 1.15, D - 0.5, D - 0.15, FL + 0.5, 0.18, 0xffffff, { solid: false }); }
    },
    deco(S, W, D) {
      if (S.line === 'B' && S.uc >= -270 && S.uc <= -254) { homewareTables(S, W, D); return; }
      lbox(S, 0.2, W - 0.2, D - 0.4, D - 0.05, FL, 2.3, { tex: 'gt_frames' });
      lbox(S, 0.05, 0.4, 0.5, D - 0.45, FL, 1.9, { tex: 'gt_dishes', color: 0xf3e6d6 });
      // A narrow stall moves its centre table aside so a 1 m way stays open past it,
      // on the side away from frontDisplay's table (its side follows the same (r * 13.7) % 1).
      const tc = W >= 3.4 ? W / 2 : (S.r * 13.7) % 1 < 0.4 ? 1.05 : Math.min(2.05, W - 0.71);
      lbox(S, tc - 0.65, tc + 0.65, 0.8, 1.6, FL, 0.75, 0x9a7b55);
      for (const k of [-0.35, 0.05, 0.4]) { const [u, v] = Lp(S, tc + k, 1.2); const [x, z] = P(u, v); K.cyl({ x, z, y: FL + 0.75, r: 0.09 + Math.abs(k) * 0.1, h: 0.25 + Math.abs(k) * 0.4, seg: 8, mat: [0x6f8fae, 0xd9c7a0, 0x9c4d3b][(k * 10 + 5) % 3 | 0], solid: false }); }
      if (S.r < 0.22 || S.photo === 'christmas') { // 20: seasonal displays are confined to a few decor stalls.
        lbox(S, 0.1, W - 0.1, -0.1, 0.1, FL + 2.65, 0.18, 0x365238, { solid: false });
        for (const a of [0.55, W - 0.55]) {
          for (let t = 0; t < 5; t++) { const rr = 0.46 - t * 0.075; lbox(S, a - rr, a + rr, 0.18 - rr, 0.18 + rr, FL + 0.2 + t * 0.3, 0.4, t % 2 ? 0x315137 : 0x3a6041, { solid: false }); }
          for (let t = 0; t < 9; t++) { const rr = 0.34 - t * 0.025; lbox(S, a + Math.sin(t * 2.4) * rr - 0.025, a + Math.sin(t * 2.4) * rr + 0.025, -0.22, -0.17, FL + 0.32 + t * 0.14, 0.05, t % 3 ? M.ledWarm : 0xb42434, { solid: false }); }
        }
        for (let a = 0.2; a < W - 0.1; a += 0.3) lbox(S, a, a + 0.04, -0.12, -0.08, FL + 2.68, 0.04, M.ledWarm, { solid: false });
      }
    },
    frames(S, W, D) {
      lbox(S, 0.1, W - 0.1, D - 0.12, D - 0.04, FL + 0.2, 2.5, { tex: 'gt_frames' }, { solid: false });
      lbox(S, 0.04, 0.12, 0.3, D - 0.2, FL + 0.2, 2.4, { tex: 'gt_frames' }, { solid: false });
      lbox(S, W - 0.12, W - 0.04, 0.3, D - 0.2, FL + 0.2, 2.4, { tex: 'gt_frames' }, { solid: false });
      lbox(S, 0.5, W - 0.5, D * 0.5, D * 0.5 + 0.12, FL, 1.1, { tex: 'gt_frames' });
    },
    curtain(S, W, D) { lbox(S, 0.1, W - 0.1, D - 0.2, D - 0.05, FL + 0.1, 2.6, { tex: 'gt_curtain' }); lbox(S, 0.05, 0.25, 0.4, D - 0.3, FL + 0.1, 2.5, { tex: 'gt_curtain' }); lbox(S, W / 2 - 0.6, W / 2 + 0.6, 0.8, 1.5, FL, 0.9, { tex: 'gt_bedding' }); },
    office: enquiryDesk,
    food(S, W, D, r, info) { foodStall(S,W,D,info); },
    cafe(S, W, D, r, info) { foodStall(S,W,D,info); },
  };

  function makeShop(o) {
    const S = { ...o };
    S.W = S.a1 - S.a0;
    shops.push(S);
    return S;
  }
  function photoWalkStock(S, W, D) {
    // User walk #185–208: merchandise follows each relocated shop frame.
    // These additions decorate existing stocked stores and never obstruct the aisle.
    const opt = { solid: false }, tag = S.photo;
    const bulb = (a, d, y, r, mat) => {
      const [x, z] = P(...Lp(S, a, d));
      K.dome({ x, z, y, rx: r, ry: r, rz: r, mat, seg: 6, rings: 2, hemi: false });
    };
    const disk = (a, d, y, radius, mat, inner = 0) => {
      const face = FACE[outFace(S)], normal = [Math.sin(face), 0, Math.cos(face)];
      const pt = (aa, yy) => { const [x, z] = P(...Lp(S, aa, d)); return [x, yy, z]; };
      for (let k = 0; k < 24; k++) {
        const t = k * Math.PI / 12, q = (k + 1) * Math.PI / 12;
        K.quad(mat, [pt(a + Math.cos(t) * inner, y + Math.sin(t) * inner), pt(a + Math.cos(t) * radius, y + Math.sin(t) * radius), pt(a + Math.cos(q) * radius, y + Math.sin(q) * radius), pt(a + Math.cos(q) * inner, y + Math.sin(q) * inner)], normal);
      }
    };
    if (tag === 'clock') {
      // Clocks are shown above the retained rows of framed canvases.
      for (let a = 0.34, j = 0; a < W - 0.2; a += 0.68, j++) {
        const y = FL + 2.08 + (j % 2) * 0.22;
        disk(a, -0.045, y, 0.27, j % 2 ? 0xbaa77c : 0x3c3a35);
        disk(a, -0.05, y, 0.235, 0xf5f1dc);
        for (let h = 0; h < 12; h++) {
          const t = h * Math.PI / 6, aa = a + Math.sin(t) * 0.2, yy = y + Math.cos(t) * 0.2;
          lbox(S, aa - 0.009, aa + 0.009, -0.058, -0.05, yy - 0.016, 0.032, 0x333433, opt);
        }
        lbox(S, a - 0.008, a + 0.008, -0.065, -0.055, y, 0.16, 0x333433, opt);
        lbox(S, a, a + 0.12, -0.067, -0.057, y - 0.008, 0.016, 0x333433, opt);
      }
    }
    if (tag === 'bedding') {
      lsign(S, '2장 15,000', W * 0.52, -0.12, FL + 2.15, Math.min(1.5, W - 0.25), 0.38, outFace(S), { bg: '#f3de3b', fg: '#242622', pxPerM: 180 });
      for (let a = 0.35, j = 0; a < W - 0.15; a += 0.55, j++) for (let t = 0; t < 5; t++)
        lbox(S, a - 0.23, a + 0.23, -0.12, 0.38, FL + 0.45 + t * 0.11, 0.105, { tex: 'gt_bedding', color: [0xf0e4dc, 0xd9dfdc, 0xc6ceda][(j + t) % 3] }, opt);
    }
    if (tag === 'christmas') {
      // #191/#194: several tree heights, overhead wreaths and boxed ornaments.
      for (const [a, d, h] of [[0.45, -0.06, 1.75], [W - 0.48, 0.12, 2.15], [W * 0.52, Math.min(1.2, D * 0.5), 1.25]]) {
        lbox(S, a - 0.16, a + 0.16, d - 0.16, d + 0.16, FL, 0.28, 0x646048, opt);
        for (let k = 0; k < 7; k++) {
          const r = (h * 0.24) * (1 - k / 8), y = FL + 0.25 + k * (h - 0.25) / 7;
          const [x, z] = P(...Lp(S, a, d));
          K.dome({ x, z, y, rx: r, ry: (h - 0.25) / 5.5, rz: r, mat: k % 2 ? 0x345737 : 0x29482e, seg: 8, rings: 3 });
          for (let j = 0; j < 5; j++) {
            const t = j * Math.PI * 2 / 5 + k * 0.9;
            bulb(a + Math.cos(t) * r * 0.83, d + Math.sin(t) * r * 0.83, y + 0.08, j % 2 ? 0.025 : 0.035, j % 3 ? M.ledWarm : 0xb6293d);
          }
        }
      }
      for (let a = 0.48, j = 0; a < W - 0.22; a += 0.85, j++) {
        const yy = FL + 2.23 + (j % 2) * 0.16;
        for (let k = 0; k < 12; k++) {
          const t = k * Math.PI / 6;
          bulb(a + Math.cos(t) * 0.23, 0.025, yy + Math.sin(t) * 0.23, 0.073, k % 4 ? 0x365535 : 0xb33342);
          if (k % 3 === 0) bulb(a + Math.cos(t) * 0.24, -0.05, yy + Math.sin(t) * 0.24, 0.022, M.ledWarm);
        }
        lbox(S, a - 0.09, a + 0.09, -0.065, -0.015, yy - 0.28, 0.18, 0xa32b3b, opt);
      }
      for (let j = 0; j < 3; j++) {
        const a = W * 0.32 + j * 0.31, d = -0.18;
        lbox(S, a - 0.145, a + 0.145, d - 0.18, d + 0.20, FL, 0.14, 0xc9b58d, opt);
        for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++)
          bulb(a - 0.095 + col * 0.095, d - 0.19, FL + 0.19 + row * 0.105, 0.047, [0xb62c3b, 0xd6bd74, 0x4b7549][j]);
        for (const aa of [a - 0.15, a + 0.15]) lbox(S, aa - 0.008, aa + 0.008, d - 0.23, d + 0.23, FL + 0.14, 0.46, 0xe6ddd0, opt);
      }
      for (let a = 0.18, j = 0; a < W - 0.1; a += 0.32, j++) {
        const yy = AY - 0.16 - Math.abs(Math.sin(j * 0.8)) * 0.17;
        lbox(S, a - 0.006, a + 0.006, -0.09, -0.075, yy, AY - yy, 0x343b32, opt);
        bulb(a, -0.09, yy, 0.035, j % 3 ? M.ledWarm : [0xbb3339, 0x5e78d2, 0x48a961][j % 3]);
      }
    }
    if (tag === 'sock-tower') {
      const a = Math.max(0.4, W - 0.48), d = -0.08, width = 0.66, depth = 0.46;
      for (const aa of [a - width / 2, a + width / 2]) for (const dd of [d - depth / 2, d + depth / 2])
        lbox(S, aa - 0.012, aa + 0.012, dd - 0.012, dd + 0.012, FL + 0.05, 1.83, 0xe2e4dc, opt);
      for (let t = 0; t < 7; t++) {
        const yy = FL + 0.14 + t * 0.245;
        lbox(S, a - 0.33, a + 0.33, d - 0.23, d + 0.23, yy, 0.025, 0xe6e7de, opt);
        for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) {
          const aa = a - 0.22 + j * 0.22, col = [0xc0b6d8, 0xe2c6b2, 0xcedab7, 0xc0d6dc, 0xe0a9b3][(t + j + k) % 5];
          lbox(S, aa - 0.10, aa + 0.10, d - 0.23, d + 0.20, yy + 0.027 + k * 0.061, 0.055, col, opt);
          for (let p = 0; p < 3; p++) lbox(S, aa - 0.085 + p * 0.062, aa - 0.062 + p * 0.062, d - 0.238, d - 0.232, yy + 0.04 + k * 0.061, 0.028, [0x536c65, 0xf3e8c9, 0x88739a][(t + p) % 3], opt);
        }
        for (let k = 0; k < 8; k++) for (const side of [-1, 1]) {
          const aa = a + side * 0.335, dd = d - 0.20 + k * 0.056;
          lbox(S, aa - 0.007, aa + 0.007, dd - 0.008, dd + 0.008, yy + k * 0.025, 0.075, 0xe7e8df, opt);
        }
      }
      for (let j = 0; j < 4; j++) {
        const aa = 0.35 + j * Math.max(0.3, (W - 0.7) / 3), yy = FL + 2.17 + (j % 2) * 0.12;
        disk(aa, -0.04, yy, 0.16, [0xb7a437, 0x3d7978, 0xd6c6a8, 0xa95b64][j]);
        disk(aa, -0.048, yy, 0.11, [0xc4b046, 0x4f8988, 0xe4d6bb, 0xbc7180][j]);
      }
    }
    if (tag === 'poinsettia') {
      for (let j = 0; j < 8; j++) {
        const a = 0.25 + (j % 4) * Math.max(0.35, (W - 0.5) / 4), d = -0.12 + Math.floor(j / 4) * 0.43, [x, z] = P(...Lp(S, a, d));
        K.cyl({ x, z, y: FL, r: 0.14, h: 0.23, mat: j % 2 ? 0xebe8df : 0xa33c33, seg: 8, solid: false });
        for (let k = 0; k < 6; k++) {
          const t = k * Math.PI / 3;
          bulb(a + Math.cos(t) * 0.12, d + Math.sin(t) * 0.12, FL + 0.34, 0.10, 0x3e6a38);
          bulb(a + Math.cos(t) * 0.075, d + Math.sin(t) * 0.075, FL + 0.49, 0.075, j % 3 ? 0xb92e3e : 0xe2859c);
        }
      }
    }
    if (tag === 'rattan') {
      for (let j = 0; j < 5; j++) {
        const a = 0.33 + j * Math.max(0.45, (W - 0.6) / 5), d = j % 2 ? 0.28 : -0.06, [x, z] = P(...Lp(S, a, d)), r = 0.18 + (j % 3) * 0.035;
        for (let t = 0; t < 3; t++) {
          const yy = FL + t * 0.17;
          K.cyl({ x, z, y: yy, r, h: 0.23, mat: j % 2 ? 0xb99b6e : 0xd2b98e, seg: 12, solid: false });
          for (let k = 0; k < 4; k++) K.prism(ellipse(...Lp(S, a, d), r + 0.008, r + 0.008, 12), yy + 0.025 + k * 0.05, yy + 0.037 + k * 0.05, { mat: 0x9a7b51, holes: [ellipse(...Lp(S, a, d), r - 0.012, r - 0.012, 12)], solid: false });
        }
      }
      const a = W * 0.5, d = Math.min(1.4, D * 0.55);
      lbox(S, a - 0.27, a + 0.27, d - 0.25, d + 0.25, FL + 0.42, 0.06, 0xc5a574, opt);
      for (const aa of [a - 0.23, a + 0.23]) for (const dd of [d - 0.2, d + 0.2]) lbox(S, aa - 0.022, aa + 0.022, dd - 0.022, dd + 0.022, FL, 0.44, 0x9d7d51, opt);
      for (let j = 0; j < 9; j++) {
        const aa = a - 0.25 + j * 0.0625, h = 0.40 + Math.sqrt(Math.max(0, 0.25 ** 2 - (aa - a) ** 2));
        lbox(S, aa - 0.012, aa + 0.012, d + 0.21, d + 0.24, FL + 0.44, h, 0xb99866, opt);
      }
      for (let t = 0; t < 5; t++) lbox(S, a - 0.25, a + 0.25, d + 0.20, d + 0.25, FL + 0.50 + t * 0.075, 0.018, 0xd6bd94, opt);
    }
  }
  function frontDisplay(loc, W, fx, r) { // goods spilling to the shop front (typical of 지하상가)
    // These photographed fixtures already have a complete front display.
    if (loc.num === 'B-001' || loc.line === 'D' && loc.uc > 138 && loc.uc < 155 || loc.line === 'C' && loc.uc > -155 && loc.uc < -132 || loc.line === 'B' && loc.uc > -270 && loc.uc < -254) return;
    if (fx === 'clothes') {
      if(loc.photo==='BYC')return;
      const n = 1 + (r * 3 | 0), face = outFace(loc), normal = [Math.sin(FACE[face]), 0, Math.cos(FACE[face])];
      for (let j = 0; j < n; j++) {
        const a = 0.65 + j * Math.max(0, W - 1.3) / Math.max(1, n - 1), d = -0.42, y = FL + 1.75 + (j % 2) * 0.2;
        const vertex = (da, dy) => { const [x, z] = P(...Lp(loc, a + da, d)); return [x, y + dy, z]; };
        const col = j % 2 ? 0xe8a0b0 : 0xf0b020;
        // Eyewire for hanging price cards runs back to the entrance track.
        lbox(loc,a-.004,a+.004,d+.003,d+.012,y+.098,FL+2.56-y-.098,0x93877f,{solid:false});
        lbox(loc,a-.004,a+.004,d+.003,.402,FL+2.55,.009,0x93877f,{solid:false});
        // Three quads form a small octagonal hand-made circular card, not a banner.
        K.quad(col, [vertex(-0.15,-0.06),vertex(0.15,-0.06),vertex(0.15,0.06),vertex(-0.15,0.06)], normal);
        K.quad(col, [vertex(-0.15,0.06),vertex(0.15,0.06),vertex(0.06,0.15),vertex(-0.06,0.15)], normal);
        K.quad(col, [vertex(-0.06,-0.15),vertex(0.06,-0.15),vertex(0.15,-0.06),vertex(-0.15,-0.06)], normal);
        lsign(loc, j % 2 ? '9,900' : '세일', a, d, y, 0.25, 0.11, face, { bg: null, fg: '#292521', bold: false, pxPerM: 180 });
      }
      if (r < 0.38) lsign(loc, r < 0.19 ? ['특가', '3,900'] : ['할인매장', '10,000'], W * 0.72, -0.43, FL + 1.78, 0.52, 0.45, face, { bg: r < 0.19 ? '#ffe45a' : '#fff9e9', fg: '#b62d29', pxPerM: 160 });
      return;
    }
    if (W < 2.6 || r > 0.92) return;
    const a0 = r < 0.4 ? 0.15 : W - 1.25, a1 = a0 + 1.1;
    if (fx === 'shoes' || fx === 'socks') lbox(loc, a0, a1, -0.18, 0.72, FL, 0.75, 0xe9e2d6, { top: { tex: fx === 'shoes' ? 'gt_shoes' : 'gt_pegs' } });
    else if (fx === 'bedding' || fx === 'curtain') lbox(loc, a0, a1, 0.12, 0.8, FL, 0.6 + r * 0.5, { tex: 'gt_bedding' });
    else if (fx === 'deco') lbox(loc, a0, a1, 0.12, 0.72, FL, 0.8, 0xb79c78, { top: { tex: 'gt_dishes' } });
  }
  // A-132 · draped sample of a double-sided cushion after contact with
  // the display shelf. Millimetres, 17 x 13 points on each panel.
  const cushionPanels = [
    -252,-5,200,-220,-8,189,-186,-3,189,-154,-4,178,-125,-6,173,-93,-6,165,-60,-1,168,-26,0,165,7,0,157,36,-8,143,64,8,153,92,-5,146,119,3,165,152,2,166,182,7,179,214,8,189,248,11,190,
    -250,-9,166,-232,17,171,-198,17,164,-166,19,156,-133,22,154,-98,27,154,-64,30,151,-30,31,148,0,23,132,35,24,131,67,19,125,94,29,139,127,32,146,159,35,157,192,36,162,225,27,161,253,9,156,
    -256,-5,133,-233,21,136,-204,39,138,-170,47,137,-137,46,129,-103,54,132,-68,57,129,-33,57,126,1,56,120,32,50,113,66,51,113,97,56,119,128,64,131,163,57,131,197,54,133,226,35,129,242,6,124,
    -253,-6,99,-228,17,102,-206,44,103,-173,55,103,-140,68,103,-105,69,100,-71,73,99,-37,81,100,-3,76,93,31,81,96,65,76,91,97,86,100,131,78,100,166,75,101,198,62,99,221,36,95,239,7,90,
    -246,-9,66,-231,22,68,-203,42,68,-175,63,69,-141,72,69,-108,84,69,-74,89,68,-39,95,68,-5,95,66,29,96,65,64,101,67,98,96,67,133,91,67,166,81,66,193,59,65,219,38,61,220,3,62,
    -252,-6,33,-230,21,33,-206,46,34,-174,62,34,-143,77,34,-109,86,34,-75,94,33,-40,100,33,-6,105,33,29,106,32,64,102,32,99,98,32,133,94,32,164,77,32,198,67,32,202,32,30,218,3,34,
    -248,-9,-1,-230,21,-1,-204,45,-1,-176,65,-1,-143,76,-1,-110,88,-1,-76,96,-2,-41,101,-2,-6,104,-2,29,105,-3,64,104,-3,99,101,-3,133,91,-2,167,84,-2,195,64,-2,218,38,0,222,3,2,
    -246,-10,-34,-225,18,-35,-206,46,-36,-176,64,-36,-144,79,-36,-110,88,-36,-76,94,-37,-41,101,-37,-6,100,-37,29,104,-38,64,101,-38,98,96,-37,133,90,-37,166,78,-36,195,61,-35,216,34,-35,231,3,-31,
    -251,-7,-67,-231,21,-69,-205,45,-71,-176,64,-71,-143,76,-71,-110,86,-71,-76,95,-72,-41,94,-71,-6,98,-72,28,93,-71,63,96,-72,98,89,-71,132,85,-72,166,76,-71,198,62,-69,221,36,-66,227,2,-64,
    -252,-8,-102,-231,20,-103,-205,43,-105,-174,57,-105,-141,69,-105,-108,78,-105,-74,74,-99,-41,82,-104,-7,77,-99,28,82,-104,62,77,-101,97,78,-105,131,76,-105,166,71,-105,199,60,-103,217,34,-100,233,5,-92,
    -245,-14,-134,-232,19,-138,-203,36,-139,-169,45,-138,-136,54,-136,-105,47,-120,-73,55,-127,-40,53,-121,-7,53,-125,27,55,-126,61,55,-129,95,55,-129,130,57,-135,164,56,-137,198,49,-136,229,35,-131,248,8,-122,
    -255,-10,-167,-228,5,-167,-196,16,-167,-162,23,-164,-129,24,-153,-96,26,-146,-70,21,-124,-41,24,-140,-7,25,-137,26,27,-145,60,30,-152,93,26,-147,127,28,-155,162,26,-154,194,31,-165,229,25,-164,256,6,-155,
    -248,-11,-200,-214,-9,-196,-185,-13,-180,-153,-7,-177,-119,-5,-170,-89,-5,-154,-69,-12,-130,-38,-10,-145,-5,-9,-146,24,-4,-161,58,-5,-159,91,-2,-167,124,-7,-161,153,1,-177,186,2,-184,220,4,-190,254,5,-190,
    -252,-17,200,-218,-17,196,-189,-11,180,-158,-16,180,-124,-16,179,-90,-14,174,-60,-9,160,-26,-11,163,5,-9,150,38,-10,155,64,-1,144,90,-11,157,123,-4,156,151,-8,174,185,-4,179,215,-3,186,249,-1,191,
    -258,-19,166,-229,-37,171,-196,-44,170,-162,-44,163,-129,-39,153,-95,-44,157,-63,-40,146,-28,-42,148,6,-44,149,33,-36,134,67,-35,138,102,-33,134,129,-38,151,161,-38,160,195,-34,164,229,-25,164,254,-3,157,
    -255,-17,132,-229,-40,138,-200,-59,140,-167,-66,137,-133,-69,137,-98,-71,135,-65,-71,133,-30,-72,131,3,-74,130,34,-70,127,69,-67,125,104,-67,130,134,-67,131,168,-63,136,202,-52,135,231,-33,131,249,-4,123,
    -253,-18,100,-229,-44,103,-201,-63,105,-170,-80,106,-136,-82,104,-102,-90,106,-67,-90,104,-33,-95,105,2,-98,106,36,-95,104,71,-94,104,105,-85,101,139,-88,105,172,-76,104,204,-62,102,227,-37,97,233,-3,92,
    -253,-19,66,-225,-40,69,-201,-64,70,-170,-80,71,-137,-93,72,-102,-96,71,-68,-105,72,-33,-104,72,1,-104,71,36,-102,71,71,-102,70,106,-102,71,140,-95,71,174,-86,71,204,-70,68,210,-35,68,227,-6,59,
    -245,-16,33,-228,-46,35,-200,-66,36,-172,-86,36,-138,-96,37,-104,-102,37,-69,-104,37,-34,-105,36,1,-103,36,36,-106,36,71,-104,36,106,-104,36,140,-96,36,174,-90,36,197,-63,34,218,-38,34,209,-4,30,
    -251,-20,0,-226,-44,0,-201,-68,1,-171,-85,1,-138,-97,2,-103,-102,2,-69,-103,2,-34,-102,2,1,-104,2,36,-105,1,71,-105,1,106,-104,1,140,-99,1,174,-90,1,199,-66,0,211,-37,1,227,-8,3,
    -251,-21,-34,-228,-47,-34,-200,-68,-34,-171,-88,-33,-137,-96,-33,-103,-103,-33,-68,-106,-33,-34,-102,-33,1,-106,-33,36,-106,-33,71,-105,-34,106,-104,-34,140,-99,-34,174,-89,-34,200,-65,-32,224,-43,-30,232,-8,-31,
    -248,-18,-68,-227,-47,-69,-202,-71,-69,-170,-85,-68,-137,-94,-68,-102,-100,-68,-68,-103,-67,-34,-106,-67,1,-104,-68,35,-105,-68,71,-104,-69,105,-99,-69,139,-93,-69,172,-83,-68,204,-68,-67,223,-39,-64,219,-7,-62,
    -243,-15,-101,-227,-46,-102,-201,-69,-103,-170,-84,-103,-135,-90,-102,-101,-90,-99,-67,-100,-102,-33,-94,-99,0,-102,-103,34,-96,-100,69,-96,-103,104,-92,-103,138,-86,-103,172,-77,-103,200,-60,-101,226,-37,-96,239,-5,-90,
    -254,-22,-132,-226,-43,-136,-199,-65,-138,-165,-70,-135,-133,-76,-134,-98,-76,-129,-66,-76,-126,-32,-81,-131,1,-77,-121,32,-75,-128,67,-77,-132,100,-69,-129,135,-70,-134,169,-63,-134,203,-56,-135,229,-34,-130,242,-2,-124,
    -255,-22,-167,-227,-42,-171,-194,-45,-165,-160,-45,-158,-125,-49,-155,-99,-43,-137,-66,-49,-147,-32,-49,-144,1,-44,-134,29,-50,-150,63,-45,-146,97,-44,-152,131,-40,-147,164,-41,-159,198,-38,-165,232,-31,-164,254,-6,-156,
    -246,-23,-200,-216,-18,-189,-182,-21,-188,-150,-19,-178,-120,-17,-167,-94,-13,-146,-63,-16,-140,-34,-16,-135,-7,-19,-153,26,-14,-155,59,-16,-164,91,-9,-158,122,-15,-170,156,-8,-170,187,-10,-182,220,-8,-189,255,-6,-190,
  ];

  // Two printed cushion covers share an atlas with mattress ticking and
  // unbleached cotton. The edges inside each cell are the turned-in seams.
  tx('gt_home_fabrics',1024,1024,[1,1],(g,w,h,r)=>{
    for(let q=0;q<4;q++){
      g.save();g.translate(q%2*512,q>1?512:0);
      g.beginPath();g.rect(0,0,512,512);g.clip();
      g.fillStyle='#fcfaf6';g.fillRect(0,0,512,512);
      if(q===1)for(let y=0;y<580;y+=109)for(let x=(y/109)%2?55:0;x<560;x+=106){
        for(let i=0;i<3;i++){
          const a=r()*Math.PI*2,d=11+r()*18;
          g.fillStyle='rgba(115,129,106,.69)';
          g.beginPath();g.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d,12.6,4.8,a+.43,0,Math.PI*2);g.fill();
        }
        const angle=r()*1.28;
        for(let j=0;j<6;j++){
          const a=angle+j*Math.PI/3;
          g.fillStyle=j%2?'#d5897c':'#dda494';
          g.beginPath();g.ellipse(x+Math.cos(a)*11,y+Math.sin(a)*11,12,6,a+.123,0,Math.PI*2);g.fill();
        }
        g.fillStyle='#a37c51';g.beginPath();g.arc(x,y,4.6,0,Math.PI*2);g.fill();
      }
      if(q===2)for(let x=0;x<520;x+=26){
        g.fillStyle='#abafae';g.fillRect(x,0,3.2,512);g.fillRect(x+6,0,1.3,512);
      }
      if(q===3)for(const sign of [-1,1])for(let i=-512;i<1024;i+=83){
        for(const [j,c,d] of [[-2,'#d4d1cc',5.2],[2,'#fffefa',4.4],[-1,'#bbb6b1',1.2]]){
          g.beginPath();g.moveTo(i+j,0);g.lineTo(i+j+sign*465,512);
          g.lineWidth=d;g.strokeStyle=c;g.stroke();
        }
      }
      for(let y=0;y<512;y+=4){
        g.fillStyle=y%8?'rgba(66,52,48,.081)':'rgba(91,83,68,.12)';
        g.fillRect(0,y,512,1.3);g.fillRect(y,0,1,512);
      }
      for(let i=0;i<21000;i++){
        g.fillStyle=i%2?'rgba(20,19,18,.119)':'rgba(255,253,248,.5)';
        g.fillRect(r()*512,r()*512,2.06,1.24);
      }
      g.restore();
    }
  });
  const cushionRows=new Map();
  const homeFabric=new K.THREE.MeshLambertMaterial({map:K.T.custom('gt_home_fabrics').tex,vertexColors:true});
  function cushionShape(fine,print){
    const key='pillow-'+fine+'-'+print;
    if(sewn.has(key))return sewn.get(key);
    const T=K.THREE,xyz=[],uv=[],rgb=[],ix=[];
    const jump=fine?1:2,w=16/jump,h=12/jump,per=(w+1)*(h+1);
    function vertex(a,b,c,u,v,t){
      const i=xyz.length/3;xyz.push(a,b,c);rgb.push(t,t,t);
      uv.push((print%2+.033+.934*u)*.5,1-((print>>1)+.033+.934*v)*.5);
      return i;
    }
    for(let k=0;k<2;k++)for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      const n=((k*13+j*jump)*17+i*jump)*3,u=i/w,v=j/h;
      const x=cushionPanels[n]/516,y=cushionPanels[n+1]/213,z=cushionPanels[n+2]/401;
      const band=Math.min(i,w-i,j,h-j);
      const crease=(print===3&&fine)?.012*Math.cos(u*12*Math.PI)*Math.cos(v*10*Math.PI):0;
      const shade=(band===0?.68:band===1?.938:1.02)+(k?-.061:.015)+crease;
      const a=vertex(x,y+crease,z,u,v,shade);
      if(i&&j){
        const b=a-w-1;
        if(k)ix.push(a,b,b-1,a,b-1,a-1);
        else ix.push(a,a-1,b-1,a,b-1,b);
      }
    }
    const rim=[];
    for(let i=0;i<w;i++)rim.push(i);
    for(let j=0;j<h;j++)rim.push(j*(w+1)+w);
    for(let i=w;i>0;i--)rim.push(h*(w+1)+i);
    for(let j=h;j>0;j--)rim.push(j*(w+1));
    // The fabric piping sticks just proud of the seam.
    const piping=[];
    if(fine)for(const a of rim){
      const avg=i=>(xyz[a*3+i]+xyz[(a+per)*3+i])*.5;
      piping.push(vertex(avg(0)*1.024,avg(1),avg(2)*1.031,.05,.05,1.086));
    }
    for(let i=0;i<rim.length;i++){
      const k=(i+1)%rim.length,a=rim[i],b=rim[k];
      if(fine){
        const c=piping[i],d=piping[k];
        ix.push(a,c,d,a,d,b,c,a+per,b+per,c,b+per,d);
      }else ix.push(a,a+per,b+per,a,b+per,b);
    }
    const g=new T.BufferGeometry();
    for(const [name,values,n] of [['position',xyz,3],['uv',uv,2],['color',rgb,3]])
      g.setAttribute(name,new T.Float32BufferAttribute(values,n));
    g.setIndex(ix);g.computeVertexNormals();g.computeBoundingSphere();
    sewn.set(key,g);return g;
  }
  function cushion(S,a,d,y,w,h,depth,tint,print,tilt=0,yaw=0){
    const [x,z]=P(...Lp(S,a,d));
    if(!cushionRows.has(print))cushionRows.set(print,[]);
    cushionRows.get(print).push({x,z,y,w,h,depth,tint,tilt,turn:FACE[outFace(S)]+yaw});
  }
  function flushCushions(){
    const T=K.THREE,pose=new T.Object3D();
    for(const [print,row] of cushionRows){
      const group=new T.LOD(),n=row.length;
      const cx=row.reduce((v,p)=>v+p.x,0)/n,cz=row.reduce((v,p)=>v+p.z,0)/n;
      group.name='고투몰 침구 매장 · 베개와 쿠션';group.position.set(cx,FL,cz);
      let reach=0;
      for(const fine of [true,false]){
        const m=new T.InstancedMesh(cushionShape(fine,print),homeFabric,n),colour=new T.Color();
        for(const [i,p] of row.entries()){
          pose.position.set(p.x-cx,p.y,p.z-cz);pose.rotation.set(p.tilt,p.turn,0,'YXZ');
          pose.scale.set(p.w,p.h,p.depth);pose.updateMatrix();
          m.setMatrixAt(i,pose.matrix);m.setColorAt(i,colour.setHex(p.tint));
          reach=Math.max(reach,Math.hypot(p.x-cx,p.z-cz));
        }
        m.computeBoundingBox();m.computeBoundingSphere();
        group.addLevel(m,fine?0:reach+5.6,.092);
      }
      K.addMesh(group);
    }
    cushionRows.clear();
  }

  // The lace border is cut away along the embroidered scallops. A tested
  // alpha edge avoids sorting problems with other rows visible through it.
  K.texture('gt_valance',512,256,(g,w,h)=>{
    g.clearRect(0,0,w,h);
    g.fillStyle='#fffdf8';g.fillRect(0,0,w,22);
    g.strokeStyle='#fffdf8';
    for(let j=-256;j<768;j+=11){
      g.beginPath();g.lineWidth=2.28;
      for(const k of [-1,1]){g.moveTo(j,19);g.lineTo(j+k*97,163);}
      g.stroke();
    }
    for(let y=139;y<167;y+=6){
      g.lineWidth=3.48;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();
    }
    for(let x=64;x<512;x+=128){
      for(const r of [48,57,65]){
        g.lineWidth=r===57?5:3.4;g.beginPath();g.arc(x,163,r,0,Math.PI);g.stroke();
      }
      for(let k=-4;k<=4;k++){
        const a=Math.PI*(k/9+.5);
        g.beginPath();g.arc(x+Math.cos(a)*70,163+Math.sin(a)*70,7,0,Math.PI*2);
        g.lineWidth=3.8;g.stroke();
      }
      for(const [ty,r] of [[81,38],[168,17]])for(let j=0;j<8;j++){
        const a=j*Math.PI/4;
        g.lineWidth=ty<120?7.6:4.8;
        g.beginPath();g.ellipse(x+r*.73*Math.cos(a),ty+r*.73*Math.sin(a),r*.72,r*.306,a,0,Math.PI*2);g.stroke();
      }
    }
  },[1,1],{transparent:true,doubleSide:true});
  K.material('gt_lace',new K.THREE.MeshLambertMaterial({
    map:K.T.custom('gt_valance').tex,side:K.THREE.DoubleSide,alphaTest:.426,color:0xfffcf1
  }));
  tx('gt_curtain_loom',512,512,[1,1],(g,w,h,r)=>{
    const colours=['#f4ecdd','#bdb0a0','#fffdf5','#c0c2c1'];
    for(let k=0;k<4;k++){
      g.fillStyle=colours[k];g.fillRect(k*128,0,128,512);
      for(let j=0;j<128;j++){
        const amount=.031+.322*Math.pow((1-Math.cos(2*Math.PI*j/128))*.5,1.94);
        g.fillStyle='rgba(38,27,24,'+amount+')';g.fillRect(k*128+j,0,1,512);
      }
    }
    for(let i=0;i<19029;i++){
      g.fillStyle=i%2?'rgba(61,52,40,.083)':'rgba(255,254,250,.24)';
      g.fillRect(r()*512,r()*512,.962,8*r()+1);
    }
    for(const y of [7,14,482,484,489,504]){
      g.fillStyle='rgba(82,71,57,.34)';g.fillRect(0,y,w,1.2);
    }
  });
  function curtainRun(S,a,d,b,e,hem,top,colour,lace=false){
    const span=Math.hypot(b-a,e-d),n=Math.max(1,Math.round(span/(lace?.097:.146)));
    const da=(b-a)/span,dd=(e-d)/span,relief=lace?.021:.037;
    const [x,z]=P(...Lp(S,a,d)),[u,v]=P(...Lp(S,a+dd,d-da));
    const normal=[u-x,0,v-z];
    const edge=(j,h)=>{
      const phi=j*Math.PI/3;
      const t=j/(n*6);
      const wave=Math.sin(7*t+colour)*.76+Math.cos(13*t+colour)*.395;
      const f=relief*(.77+.256*h)*Math.cos(phi)+(.003+.019*wave)*Math.cos(phi/6)*(1-h);
      const p=span*t+(.011+.009*wave)*Math.sin(t*6*Math.PI)*(1-h);
      const [x,z]=P(...Lp(S,a+da*p+dd*f,d+dd*p-da*f));
      return [x,FL+hem+h*(top-hem)+.006*Math.sin(phi*.5)*(1-h),z];
    };
    const mat=lace?'gt_lace':'gt_curtain_loom';
    let lo=edge(0,0),hi=edge(0,1);
    for(let j=0;j<n*6;j++){
      const low=edge(j+1,0),high=edge(j+1,1);
      const base=((colour+Math.floor((j+12*Math.sin(j*.047))/26))%4)*.25;
      const start=lace?j/(6*8):base+.0031+(j%6)*.0405;
      const end=start+(lace?1/(6*8):.0405);
      K.quad(mat,[lo,low,high,hi],normal,[[start,.002],[end,.002],[end,.998],[start,.998]]);
      lo=low;hi=high;
    }
  }

  // Textile samples in the east arcade: a rolled lip, weighted corners and
  // hems that curl away from the vertical when resting against a cabinet.
  tx('gt_throw',512,512,[1,1],(g,w,h,r)=>{
    const tones=['#e7c69b','#fffdf2','#d2981c','#778ca3'];
    for(const [k,tone] of tones.entries()){
      g.save();g.translate(k%2*256,k>1?256:0);
      g.beginPath();g.rect(0,0,256,256);g.clip();
      g.fillStyle=tone;g.fillRect(0,0,256,256);
      if(k===0||k===3){
        for(const [y,width,t] of [[18,14,'#f9f6ed'],[14,6,'#302e2c'],[31,6,'#302e2c'],[39,3,'#302e2c'],[104,4,'#b42b26']]){
          g.fillStyle=t;
          for(let j=0;j<2;j++){
            g.globalAlpha=j?.8:1;
            const x=128*j+y;
            g.fillRect(x,0,width,256);g.fillRect(0,x,width,256);
          }
        }
      }else if(k===1){
        for(let j=0;j<4;j++){
          const stem=j*85;
          g.beginPath();g.moveTo(stem,268);
          for(let a=0;a<7;a++)g.quadraticCurveTo(stem+(a%2?-31:31),244-43*a,stem,225-43*a);
          g.strokeStyle='#5d5d50';g.lineWidth=2.36;g.stroke();
          for(let l=0;l<9;l++){
            const x=stem+23*(l%2?1:-1),y=242-l*31;
            g.fillStyle=l%3?'#383732':'#d5b889';
            g.beginPath();g.ellipse(x,y,12,4,l%2?-.83:.83,0,Math.PI*2);g.fill();
          }
        }
      }else{
        for(let i=-280;i<521;i+=27)for(const s of [-1,1]){
          g.beginPath();g.moveTo(i,0);g.lineTo(i+s*256,256);
          g.lineWidth=4;g.strokeStyle='#b47b22';g.stroke();
          g.lineWidth=2;g.strokeStyle='#ffdc61';g.stroke();
        }
      }
      for(let y=0;y<256;y+=4){
        g.fillStyle='rgba(50,41,34,.12)';g.fillRect(0,y,256,1);
        g.fillStyle='rgba(255,250,234,.16)';g.fillRect(y,0,1,256);
      }
      g.fillStyle='rgba(38,17,10,.65)';g.fillRect(0,241,256,4);
      for(let i=0;i<256;i+=8)g.fillRect(i,249,5,1);
      g.restore();
    }
  });

  function sampleThrow(S,a,b,d,y,h,k){
    const t=FACE[outFace(S)],front=[Math.sin(t),0,Math.cos(t)];
    const bands=[[0,.039,.036],[.023,-.001,.047],[.072,-.034,.032],
      [.139,-.046,-.004],[.58,-.051,-h*.55],[.95,-.075,-h+.028],[1,-.093,-h]];
    const pieces=16;
    const at=(i,[v,dz,dy])=>{
      const u=i/pieces,phi=6*Math.PI*u+.53*k;
      const fold=.51*Math.sin(18.73*u+k)+.31*Math.cos(10.14*u+k)+.33*Math.cos(phi*2);
      const sag=.029*Math.sin(Math.PI*u)-.037*fold;
      const [x,z]=P(...Lp(S,a+(b-a)*u+.007*v*fold,d+dz+(.007+v*.038)*fold));
      return [x,FL+y+dy+sag*v**2,z];
    };
    const uv=(i,v)=>[(k%2+.024+.952*i/pieces)*.5,1-((k>>1)+.01+.986*v)*.5];
    for(let j=1;j<bands.length;j++){
      const p=bands[j-1],q=bands[j],s=Math.hypot(q[1]-p[1],q[2]-p[2]);
      const f=(p[2]-q[2])/s;
      const n=[front[0]*f,(p[1]-q[1])/s,front[2]*f];
      for(let i=0;i<pieces;i++){
        const points=[at(i,p),at(i+1,p),at(i+1,q),at(i,q)];
        const coords=[uv(i,p[0]),uv(i+1,p[0]),uv(i+1,q[0]),uv(i,q[0])];
        K.quad('gt_throw',points,n,coords);
        if(j>2)K.quad('gt_throw',points,n.map(v=>-v),coords);
      }
    }
  }

  function seoulCurtain(S,W,D){
    const {box}=decorPieces(S);
    const brass=0xaf8554,wood=0x70523f,ivory=0xfff6e9;
    const thread=[0xfce9e6,0xcbd6bf,0x99a6b7,0xeee7db,0x8d635f,0x5e8a8e,0xe49229,0xce6630,0xe9b929,0xfbf9f5];
    const samples=[0x406779,0xf6d133,0xc86937,0xe1efe9,0x467274,0xeec997];
    const face=outFace(S);
    // The rear pelmet is above the two sales tables, clear of the till.
    box(.091,W-.091,D-.232,D-.139,2.329,.059,wood);
    curtainRun(S,.097,D-.143,W-.097,D-.143,.048,2.359,2);
    const left=.114;
    for(const s of [0,1]){
      const lip=.20+S.recess[s],edge=x=>s?W-x:x;
      const start=s?W-1.581:left;
      const width=1.456,first=lip+.579;
      const a=edge(.151),near=first+.544,far=D-.821;
      box(edge(.123),edge(1.575),first,first+.52,.016,.704,wood,true);
      box(edge(.116),edge(1.58),first-.004,first+.526,.72,.031,ivory);
      if(far>near+.124){
        box(a-.018,a+.018,near,far,2.347,.039,brass);
        curtainRun(S,a,s?far:near,a,s?near:far,.069,2.361,3-s);
        lbox(S,a-.073,a+.073,near,far,FL,1.721,0,{skip:['top','bottom','n','s','e','w']});
      }
      // Three stacks of biscuit quilts, with a standing cushion on top.
      for(let i=0;i<3;i++){
        const q=i+s*3,x=start+width*(i+.5)/3,depth=first+.254;
        const n=[6,5,4,5,7,6][q];
        for(let j=0;j<n;j++){
          const w=.442+.014*Math.sin(q+j),t=.751+j*.118;
          const [u,v]=P(...Lp(S,x,depth));
          const tint=new K.THREE.Color(thread[(j+q*3)%10]);
          folded.push({x:u,z:v,y:t,w,d:.468,h:.119,tint,rot:FACE[face]+.042*Math.sin(j+q)});
          if(j===n-2)sampleThrow(S,x-w*.41,x+w*.41,depth-.234,t+.062,.117,(q+1)%4);
        }
        const y=.751+n*.118;
        cushion(S,x,depth+.115,y+.1843,.44,.164,.368,thread[8-i-s],q%4,1.43,.018);
        cushion(S,x,depth-.082,y+.1558,.436,.147,.356,samples[q],(q+1)%4,.994,-.019);
      }
      // The first shallow table still carries the items for sale.
      box(edge(.108),edge(1.595),lip-.02,lip,.043,.061,wood);
      box(edge(.109),edge(1.594),lip-.021,lip,.592,.032,brass);
      for(let i=0;i<3;i++){
        const x=start+i*width/3;
        sampleThrow(S,x+.019,x+width/3-.016,lip-.028,.585,.443+.043*((i+s)%3),(i+s)%4);
      }
    }
    // The cabinets under the rear display have a second row of fabric
    // swatches and a narrow rail for the curtain sample books.
    for(const start of [.106,W-1.597]){
      box(start,start+1.491,D-.796,D-.751,.625,.027,brass);
      for(let j=0;j<4;j++){
        const x=start+.015+.369*j;
        sampleThrow(S,x,x+.342,D-.819,.608,.414+.048*(j%3),j);
      }
    }
    retailTill(S,W*.5,D-.441,3);
    for(const a of [W*.5-.347,W*.5+.347])box(a-.006,a+.006,.305,.316,2.281,.303,brass);
    lsign(S,'커튼 도매전문',W*.5,.303,FL+2.164,1.029,.273,face,
      {bg:'#f5de40',fg:'#a03024',bold:true,pxPerM:212,box:.012});
  }

  // A working sample fastened to a rod at the entrance. The drawstring
  // gathers the lower part of the panel toward the jamb.
  function tiedPanel(S,a,b,d,hue,left){
    const {box}=decorPieces(S);
    const n=44,t=FACE[outFace(S)],normal=[Math.sin(t),0,Math.cos(t)];
    box(a-.018,b+.018,d-.022,d+.022,2.016,.028,0xb9a07b);
    const layers=[[.124,.92],[.283,.77],[.553,.56],[.843,.32],[.89,.275],
      [.966,.296],[1.097,.392],[1.379,.711],[1.71,.924],[1.977,1],[2.023,1]];
    const point=(i,j)=>{
      const [y,m]=layers[j],v=i/n,phi=i*Math.PI/3;
      const q=(b-a)*(.5+(v-.5)*m+(left?1:-1)*.458*(1-m));
      const dz=m*(.039*Math.cos(phi)+.019*Math.sin(3*v+j*.37));
      const [x,z]=P(...Lp(S,a+q,d+dz));
      return [x,FL+y+(j?.002:.017)*Math.cos(phi*.53),z];
    };
    const uv=(i,j)=>[(hue+.019+(i%6)*.159)*.25,.016+.974*(layers[j][0]-.124)/1.899];
    for(let j=1;j<layers.length;j++)for(let i=0;i<n;i++){
      const pts=[point(i,j-1),point(i+1,j-1),point(i+1,j),point(i,j)];
      const p=uv(i,j-1),q=uv(i,j);
      const coords=[p,[p[0]+.03975,p[1]],[q[0]+.03975,q[1]],q];
      K.quad('gt_curtain_loom',pts,normal,coords);
      K.quad('gt_curtain_loom',pts,normal.map(t=>-t),coords);
    }
    const tie=a+(b-a)*(left?.832:.168),r=.147*(b-a)+.019;
    box(tie-r,tie+r,d-.029,d+.028,.869,.043,0xbb945d);
    for(const e of [-.027,.027]){
      box(tie+e-.004,tie+e+.004,d-.033,d-.025,.661+e,.23-e,0x926642);
      box(tie+e-.011,tie+e+.011,d-.042,d-.021,.643+e,.069,0xe3c494);
    }
  }

  function blindSamples(S,a,b,d,side,palette){
    const {box}=decorPieces(S);
    const paint=0xeee9d9,bar=0x514338,trim=0x946a44;
    const span=b-a,middle=(a+b)*.5;
    for(const t of [a+.048,b-.048]){
      box(t-.021,t+.021,d-.011,d+.024,.085,1.835,bar);
      box(t-.029,t+.029,d-.241,d+.332,.036,.061,trim);
      for(const depth of [d-.183,d+.276]){
        box(t-.036,t+.036,depth-.025,depth+.025,.008,.038,bar);
        clothContact(S,t,depth,.169,.133);
      }
    }
    box(a,b,d-.064,d+.057,1.906,.062,bar);
    const x0=a+.081,x1=b-.081;
    const slats=palette?13:19;
    // A miniature Venetian blind and two ladder strings.
    const colors=palette?[0xe1b789,0xd9ae78]:[0xefefed,0xe1dfde];
    for(let i=0;i<slats;i++){
      const y=1.852-i*.049;
      box(x0,x1,d-.032,d+.043,y,.039,colors[i%2]);
      box(x0,x1,d-.043,d-.016,y-.008,.014,palette?0x947151:0xc6c8c8);
    }
    const bottom=1.852-(slats-1)*.049;
    box(x0,x1,d-.043,d+.047,bottom-.063,.042,bar);
    for(const t of [a+span*.242,b-span*.242]){
      box(t-.006,t+.006,d-.045,d-.038,bottom-.047,1.966-bottom,0x958270);
    }
    const cord=side?a+.068:b-.068;
    box(cord-.005,cord+.005,d-.052,d-.044,.821,1.116,0xb3a082);
    box(cord-.017,cord+.017,d-.065,d-.031,.789,.063,trim);
    box(a+.022,b-.022,d-.041,d+.447,.264,.071,paint);
    for(let i=0;i<2;i++){
      const t=middle+span*(i?1:-1)*.216;
      for(let j=0;j<3;j++){
        const y=.335+j*.086;
        box(t-span*.195,t+span*.195,d+.019,d+.407,y,.078,[0x697569,0xd4c1a8,0x78504a][(i+j+side)%3]);
        box(t-.031,t+.031,d+.012,d+.021,y+.028,.023,paint);
      }
    }
  }

  function linenBoutique(S,W,D,info,stock){
    const seed=Math.abs(Math.floor(S.uc*23)),face=outFace(S),theta=FACE[face];
    const opt={solid:false},ivory=0xf0ebe1,pearl=0xe1d9c9,brass=0xb29067,walnut=0x946c4c;
    const paint=seed%2?ivory:0xe9e2d9;
    const box=(a,b,d,e,y,h,mat,solid=false)=>lbox(S,a,b,d,e,FL+y,h,mat,solid?undefined:opt);
    const c=[0xf9f5e9,0xc3b1a8,0xe8cfc7,0xa4bdb7,0x9b9193,0xe8d8bd,0x97a7b9,0xe6e2da];
    const hue=i=>c[(i+seed)%c.length];
    const isD=S.num==='D-131',isA=S.num==='A-132',lace=isA||isD||info.fx==='curtain';
    const fold=(a,d,y,w,h,depth,k,angle=0)=>{
      const [x,z]=P(...Lp(S,a,d));
      folded.push({x,z,y,rot:theta+angle,w,d:depth,h,tint:new K.THREE.Color(k)});
    };
    // Drapery returns run into the back corner, behind the shelves.
    box(.073,W-.073,D-.237,D-.105,2.353,.042,walnut);
    curtainRun(S,.093,D-.161,W-.093,D-.161,.042,2.364,seed%4);
    // Vary the working samples in the unnumbered stalls, preserving the
    // individually documented bedding and lace shops.
    const sample=info.fx==='curtain'&&!S.num;
    const gathered=sample&&(S.r<.05||S.r>.5&&S.r<.72);
    const blind=sample&&(S.r<.05||S.r>.25&&S.r<.38||S.r>.94);
    if(lace&&!S.photo&&!blind&&!gathered){
      box(.085,W-.085,.082,.119,2.481,.032,0x65564c);
      curtainRun(S,.091,.082,W-.091,.082,2.048,2.492,0,true);
      for(let a=.137;a<W-.11;a+=.269)box(a-.011,a+.011,.069,.126,2.47,.074,brass);
    }
    const tiled=stock||info.fx==='curtain';
    const depths=stockRecess(S,W);
    if(!stock){
      // A view through the middle of both displays stays open all the way
      // to the rear till. A filled bed would trap the clerk in the pillows.
      const rear=D-1.172,a=W-.546;
      box(a-.4,a+.4,rear-.246,rear+.249,.05,.889,paint,true);
      box(a-.376,a+.376,rear-.194,rear+.23,.012,.053,walnut);
      retailTill(S,a,rear,seed);
      if(S.r<.36||isD){
        const [u,v]=Lp(S,a,D-.607),[x,z]=P(u,v);
        K.person(x,FL,z,{rotY:theta,shirt:isD?0x95847c:0x3a383b,pants:0x2c2c32});
      }
      // Rolls of curtain fabric and hemmed samples below the rear pelmet.
      const span=W-1.157;
      box(.114,span,D-.467,D-.288,.041,.418,pearl,true);
      box(.107,span+.012,D-.479,D-.26,.452,.024,brass);
      for(let j=0;j<Math.floor((span-.163)/.162);j++){
        const a=.204+.162*j;
        const [x,z]=P(...Lp(S,a,D-.373));
        const len=.331+((j*17+seed)%5)*.131;
        K.cyl({x,z,y:FL+.477,r:.074,h:len,mat:hue(j),seg:12,solid:false});
        K.cyl({x,z,y:FL+.477+len,r:.03,h:.007,mat:0x8c725a,seg:8,solid:false});
        K.cyl({x,z,y:FL+.54+len*.54,r:.075,h:.042,mat:0xf5efdc,seg:12,solid:false});
      }
    }
    for(const side of [0,1]){
      const edge=t=>side?W-t:t;
      const pier=depths[side];
      const offset=pier>.08?pier+.276:.014;
      const near=stock?1.316+S.recess[side]:Math.max(.977,offset+.809);
      const far=stock?Math.min(D-.21,3.65)-.588:side?D-1.54:D-.576;
      if(far-near>.352){
        const a=edge(.174);
        box(edge(.147),edge(.202),near,far,2.361,.034,brass);
        if(sample&&side===(S.r>.48?0:1)&&far-near>1.287){
          // Loose fabric books below the covers. The plywood case is
          // returned along a single side, leaving the centre aisle open.
          const x=edge(.345),angle=FACE[side?'-u':'+u']-theta;
          const n=Math.max(2,Math.floor((far-near-.086)/.503)),step=(far-near-.086)/n;
          const contact={skip:['top','bottom','n','s','e','w']};
          lbox(S,edge(.081),edge(.608),near,far,FL,2.285,0,contact);
          for(const d of [near,far-.035])box(edge(.075),edge(.603),d,d+.035,.016,2.224,walnut);
          for(const [k,h] of [.066,.609,1.146,1.691,2.222].entries()){
            box(edge(.073),edge(.604),near,far,h,.033,paint);
            if(k===4)break;
            for(let j=0;j<n;j++){
              const d=near+.043+(j+.5)*step,colour=(k*7+j+seed)%4;
              if(k<2){
                for(let t=0;t<4;t++)fold(x,d,h+.033+.108*t,step*.918,.108,.468,hue(k+j*2+t),angle);
              }else{
                const tone=[0x92abac,0xd49c71,0xf2e3d4,0x876d5f][colour];
                cushion(S,edge(.239),d,h+.2324,step*.883,.161,.411,hue(k+j),0,1.267,angle);
                cushion(S,edge(.449),d,h+.2037,step*.931,.163,.398,tone,colour,.966,angle);
              }
            }
          }
        }else if(tiled||!side){
          const d0=side?far:near,d1=side?near:far;
          curtainRun(S,a,d0,a,d1,.084,2.371,(side*2+seed)%4);
          lbox(S,edge(.078),edge(.235),near,far,FL,1.52,0,{skip:['top','bottom','n','s','e','w']});
        }else{
          const step=(far-near)/Math.max(1,Math.floor((far-near)/.578));
          box(edge(.076),edge(.568),near,far,.019,.331,paint,true);
          for(const d of [near,far])box(edge(.096),edge(.541),d-.017,d+.015,.237,2.022,paint);
          for(let k=0;k<4;k++){
            const y=.354+k*.461;
            box(edge(.071),edge(.559),near,far,y-.029,.035,ivory);
            box(edge(.549),edge(.561),near,far,y-.027,.009,brass);
            for(let j=0;j<Math.round((far-near)/step);j++){
              const d=near+(j+.5)*step;
              for(let l=0;l<3;l++)
                fold(edge(.322),d,y+.009+.117*l,.403,.117,step*.893,hue(l+k+j*2),.042*Math.sin(l+j));
            }
          }
        }
      }
      if(stock){
        // Leave both interactive samples at the front lip of each table.
        // The deep sizes are stacked on a raised ledge behind them.
        const span=(W-1.21)*.5,first=.774+S.recess[side],back=first+.527;
        const x0=.129,x1=span+.078;
        box(edge(x0),edge(x1),first,back,.025,.714,pearl,true);
        box(edge(x0-.01),edge(x1+.01),first-.011,back+.015,.729,.031,brass);
        const count=Math.max(1,Math.round((x1-x0)/.459));
        const step=(x1-x0)/count;
        for(let i=0;i<count;i++){
          const center=edge(x0+step*(i+.5));
          const n=2+(i+seed+side)%3,depth=first+.253;
          for(let j=0;j<n;j++)
            fold(center,depth,.76+j*.116,step*.902,.116,.473,hue(3*side+j+i),.026*Math.cos(j+side));
          cushion(S,center,depth,.76+.116*n+.115,step*.87,.185,.36,hue(i+5+side),(seed+i)%4,.4,.032);
        }
        const lip=.2+S.recess[side];
        box(edge(.119),edge(span+.091),lip-.012,lip,.03,.059,walnut);
        for(let i=0;i<count;i++){
          const a=x0+step*(i+.5);
          box(edge(a-step*.486),edge(a+step*.486),lip-.008,lip,.084,.537,ivory);
          box(edge(a-.063),edge(a+.063),lip-.028,lip-.008,.514,.016,brass);
        }
        continue;
      }
      const width=(W-1.142)*.5;
      const a0=.114,a1=width,depth=.33;
      const first=offset-.103,end=offset+.764;
      const posts=[a0+.074,a1-.074];
      const X=t=>edge(t);
      const mask={skip:['top','bottom','n','s','e','w']};
      if(blind&&side===(S.r>.94?0:1)){
        const a=Math.min(X(a0),X(a1)),b=Math.max(X(a0),X(a1));
        blindSamples(S,a,b,first+.345,side,S.r>.24);
        lbox(S,a,b,first+.067,first+.783,FL,1.905,0,mask);
        continue;
      }
      if(gathered&&(!side||!blind)){
        const a=Math.min(X(a0),X(a1)),b=Math.max(X(a0),X(a1)),d=first+.242;
        for(const x of [a+.061,b-.061])box(x-.008,x+.008,d-.008,d+.008,2.037,.561,brass);
        tiedPanel(S,a,b,d,side+1,!side);
        lbox(S,a,b,d-.069,d+.069,FL,1.982,0,mask);
        continue;
      }
      // A shelf with two levels, squared metal legs and a low foot rail.
      lbox(S,X(a0),X(a1),first,end,FL,1.051,0,mask);
      for(const x of posts)for(const d of [first+.054,end-.054]){
        box(X(x-.018),X(x+.018),d-.016,d+.016,.024,.679,brass);
        box(X(x-.027),X(x+.027),d-.033,d+.033,.017,.042,0x4f4541);
        clothContact(S,X(x),d,.097,.133);
      }
      for(const h of [.132,.674])box(X(a0),X(a1),first,end,h,.036,paint);
      const sections=Math.max(1,Math.round((a1-a0)/.528));
      for(let i=0;i<sections;i++){
        const step=(a1-a0)/sections,w=step*.917;
        const a=X(a0+(i+.5)*step);
        for(let j=0;j<4;j++)fold(a,offset+depth,.171+j*.113,w,.113,.66,hue(i*2+j+side));
        if(sample&&(side===1||S.r>.8)){
          sampleThrow(S,a-step*.427,a+step*.427,first-.016,.665,.409+.066*((i+side)%3),(i+side+seed)%4);
        }
        const n=2+(seed+i+side)%3;
        for(let j=0;j<n;j++)fold(a,offset+depth,.712+.103*j,w,.103,.655,hue(i*3+side+4+Math.floor(j/2)),.061*Math.sin(j+side));
        const y=.712+.103*n;
        const tilt=.61+.119*Math.sin(i*6+side*2);
        const d=offset+.204;
        // Keep the bottom of each inclined pillow resting on its pile.
        const base=.129+.126*(tilt-.49);
        const spacing=.293-.171*(tilt-.49);
        const yaw=.062*Math.sin(i*1.7+seed);
        cushion(S,a,d+spacing,y+.18,w*.923,.181,.379,hue(i+5),0,1.198,yaw);
        const tone=isD||i===1?0xfff8ed:isA?side?0xdcb69e:0x729e9b:hue(i*2+side+7);
        cushion(S,a,d,y+base,w*.963,.176,.431,tone,(seed+i+side)%4,tilt,yaw);
        if(i===0){
          box(a-.067,a+.067,first-.018,first-.011,.611,.093,0xfff5da);
          box(a-.043,a+.043,first-.022,first-.018,.656,.009,walnut);
          box(a-.033,a+.033,first-.022,first-.018,.628,.013,0xb69e7b);
        }
      }
    }
  }

  K.material('gt_honey',new K.THREE.MeshBasicMaterial({color:0xffebae,side:K.THREE.DoubleSide}));
  K.material('gt_opal',new K.THREE.MeshBasicMaterial({color:0xfff7e3,side:K.THREE.DoubleSide}));
  // C-011. Clear envelopes on punched hanging cards. Adjacent cases differ
  // in their lens cutouts, folding covers, colours and printed inserts.
  tx('gt_blisters',1024,1024,[1,1],(g,w,h,r)=>{
    const colours=['#28262c','#e5dfca','#8d9c86','#3d536f','#ac7984','#833c39','#c2cfdf','#a98d63',
      '#d39b71','#42645f','#494849','#c3bdc1','#595074','#e7bdb6','#b8a875','#162335'];
    const round=(x,y,a,b,radius,t)=>{
      g.fillStyle=t;g.beginPath();g.roundRect(x,y,a,b,radius);g.fill();
    };
    for(let i=0;i<32;i++){
      g.save();g.translate(128*(i%8),256*(i>>3));
      const k=colours[i%16],back=i>=24?
        ['#f2dcad','#f0dfdf','#e4c2c6','#cfd9e1','#fff8ee','#f9e2d2','#b3c7cc','#ddd5bf'][i-24]:
        i%5?'#faf9f7':'#ede8ed';
      g.fillStyle='#c2bebd';g.fillRect(0,0,128,256);
      round(6,7,116,241,3,back);
      g.fillStyle=i%6===0?'#e47949':i%3===0?'#f4c551':'#e2e5e6';g.fillRect(8,8,112,13);
      round(46,14,36,6,3,'#7d7774');round(57,9,12,8,4,'#7d7774');
      g.fillStyle='#645f65';g.fillRect(13,27,53,3);g.fillRect(13,33,41,1);
      const dark=i%8===0||i%5===0;
      if(i<24){
        round(25,44,86,171,12,'#aba8a9');
        round(21,39,86,171,12,k);
        round(25,43,78,163,9,'rgba(255,255,255,.111)');
        if(i%4===1){
          g.strokeStyle='#ddd9c9';g.lineWidth=2.6;
          for(let j=0;j<4;j++){
            g.beginPath();g.arc(64,126,16+j*5,0,2*Math.PI);g.stroke();
          }
          round(61,163,6,16,2,'#ede8dc');
        }else if(i%4===2){
          for(let m=0;m<16;m++){
            const x=34+r()*60,y=93+r()*95;
            g.fillStyle=m%2?'#f2e7df':'#ffcfd3';
            g.beginPath();g.arc(x,y,4+r()*2,0,Math.PI*2);g.fill();
          }
        }else if(i%4===3){
          round(32,43,2,161,1,'rgba(65,53,51,.64)');
          round(82,111,25,15,4,'rgba(255,255,255,.48)');
          round(86,115,9,8,3,'#695646');
        }
        const wide=i%3===0;
        round(29,47,wide?32:16,wide?33:44,7,'#f2eee7');
        for(const [x,y] of wide?[[38,56],[52,63],[39,72]]:[[37,56],[37,68],[37,81]]){
          g.fillStyle='#46434a';g.beginPath();g.arc(x,y,5.66,0,Math.PI*2);g.fill();
          g.fillStyle='#878890';g.beginPath();g.arc(x-1.4,y-1.8,2.5,0,Math.PI*2);g.fill();
        }
        round(54,186,20,4,2,dark?'#8e929d':'#ede4dc');
      }else{
        // Ring grips and woven wrist straps.
        for(let j=0;j<4;j++){
          g.lineWidth=11-j*1.9;g.strokeStyle=j===3?'#b6b6ac':colours[(j+i+11)%16];
          g.beginPath();g.ellipse(62,138,18+j*4,54+j*4,(i%3-1)*.25,0,Math.PI*2);g.stroke();
        }
        round(53,54,18,41,4,k);round(57,47,10,15,4,'#aa9867');
      }
      round(18,220,41,6,3,'#999698');
      for(let j=0;j<15;j++)g.fillRect(67+j*3.05,222,1+r()*1.29,13);
      const gloss=g.createLinearGradient(8,108,126,141);
      for(const [x,opacity] of [[0,.837],[.09,.089],[.287,.018],[.42,.173],[.458,.362],[.487,.031],[.838,.151],[.923,.56],[1,.12]])
        gloss.addColorStop(x,'rgba(252,254,255,'+opacity+')');
      g.fillStyle=gloss;g.fillRect(6,31,115,209);
      g.restore();
    }
  });
  K.material('gt_envelopes',new K.THREE.MeshPhongMaterial({
    map:K.T.custom('gt_blisters').tex,shininess:37,specular:0x484748,emissive:0x151517
  }));

  // Section through the iron arm of the sewing machine, in metres. Combine
  // the handwheel, thread path, needle bar and tension disks in one mesh.
  function sewingHead(S){
    const T=K.THREE,xyz=[],rgb=[],normal=[],colour=new T.Color();
    const bone=0xe5e4d9,jade=0xb5cdc3,chrome=0xa9b3b4,iron=0x45484a,coral=0xb13734;
    function part(g,tint,x,y,z,ax=0,az=0){
      colour.setHex(tint);
      if(ax)g.rotateX(ax);
      if(az)g.rotateZ(az);
      const p=g.getAttribute('position'),n=g.getAttribute('normal');
      for(let j=0;j<(g.index?.count??p.count);j++){
        const i=g.index?g.index.getX(j):j;
        xyz.push(p.getX(i)+x,p.getY(i)+y,p.getZ(i)+z);
        normal.push(n.getX(i),n.getY(i),n.getZ(i));rgb.push(colour.r,colour.g,colour.b);
      }
      g.dispose();
    }
    const arm=new T.Shape();
    arm.moveTo(.981,.825);arm.lineTo(1.195,.825);arm.lineTo(1.188,1.091);
    arm.quadraticCurveTo(1.181,1.143,1.137,1.143);
    arm.lineTo(.693,1.143);arm.quadraticCurveTo(.632,1.14,.629,1.098);
    arm.lineTo(.636,.957);arm.lineTo(.753,.957);arm.lineTo(.757,.993);
    arm.quadraticCurveTo(.763,1.04,.819,1.04);arm.lineTo(.928,1.04);
    arm.quadraticCurveTo(.994,1.04,.992,.951);arm.closePath();
    part(new T.ExtrudeGeometry(arm,{depth:.139,bevelThickness:.014,bevelSize:.014,
      bevelSegments:3,curveSegments:5,steps:1}),jade,0,0,.691);
    const hoop=(R,r,col,x,y,z,a=0,b=0)=>part(new T.TorusGeometry(R,r,6,24),col,x,y,z,a,b);
    const disc=(radius,height,tone,x,y,z,angle=0,twist=0)=>
      part(new T.CylinderGeometry(radius,radius,height,24,1),tone,x,y,z,angle,twist);
    const cord=(points,thick,col)=>{
      const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
      part(new T.TubeGeometry(path,Math.max(6,points.length*4),thick,5,false),col,0,0,0);
    };
    const side=Math.PI*.5;
    disc(.037,.112,iron,1.22,1.069,.761,0,side);
    disc(.079,.022,chrome,1.22,1.069,.761,0,side);
    disc(.093,.037,iron,1.252,1.069,.761,0,side);
    disc(.077,.009,bone,1.275,1.069,.761,0,side);
    disc(.04,.018,jade,1.287,1.069,.761,0,side);
    for(let j=0;j<9;j++){
      const angle=j*2*Math.PI/9;
      disc(.008,.009,iron,1.281,1.069+.06*Math.cos(angle),.761+.06*Math.sin(angle),0,side);
    }
    for(const [x,y,r] of [[.696,1.046,.033],[1.083,.93,.039],[1.09,1.052,.019]]){
      disc(r,.041,iron,x,y,.672,side);
      disc(r*.91,.034,chrome,x,y,.653,side);
      disc(r*.67,.022,bone,x,y,.637,side);
      disc(r*.212,.006,iron,x,y,.624,side);
    }
    disc(.027,.008,chrome,.867,1.16,.761);
    disc(.006,.053,iron,.867,1.181,.761);
    disc(.009,.015,coral,1.107,1.161,.768);
    for(const x of [.668,.736]){
      disc(.012,.112,chrome,x,.914,.761);
      disc(.014,.019,iron,x,.866,.761);
    }
    disc(.002,.061,iron,.736,.831,.759);
    part(new T.BoxGeometry(.086,.008,.031),chrome,.703,.829,.766);
    for(let i=0;i<5;i++)part(new T.BoxGeometry(.017,.047,.004),iron,1.009+i*.031,1.061,.676);
    part(new T.BoxGeometry(.149,.047,.005),0x46736d,.872,1.084,.675);
    for(let j=0;j<3;j++)part(new T.BoxGeometry(.022,.006,.006),bone,.826+.027*j,1.091,.671);
    cord([[1.376,1.231,.903],[1.38,1.318,.903],[1.213,1.312,.904],[.977,1.23,.819],
      [.864,1.198,.754],[.713,1.19,.753],[.684,1.147,.673],[.675,1.084,.641],
      [.707,1.015,.646],[.731,.912,.737],[.737,.834,.75]],.00158,coral);
    cord([[1.25,1.228,.903],[1.25,1.311,.904],[1.201,1.292,.871],
      [1.151,1.221,.81],[1.115,1.175,.764]],.00157,0x465172);
    // Shears set by the edge, with a brass pivot and two handle bows.
    for(const k of [-1,1]){
      hoop(.026,.004,iron,1.286+k*.032,.804,.556,side);
      const blade=new T.Shape();
      blade.moveTo(0,0);blade.lineTo(.008*k,.017);blade.lineTo(.102,.035*k);
      blade.lineTo(.091,.011*k);blade.closePath();
      part(new T.ExtrudeGeometry(blade,{depth:.002,bevelEnabled:false}),chrome,1.337,.803+.002*k,.466,side);
      cord([[1.286+k*.032,.807,.531],[1.311+.013*k,.809,.489],[1.344,.808,.467]],.004,iron);
    }
    disc(.007,.014,0xb6954b,1.344,.81,.467);
    const geometry=new T.BufferGeometry();
    for(const [key,list] of [['position',xyz],['normal',normal],['color',rgb]])
      geometry.setAttribute(key,new T.Float32BufferAttribute(list,3));
    geometry.computeBoundingBox();geometry.computeBoundingSphere();
    const m=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,metalness:.163,roughness:.617}));
    const [x,z]=P(...Lp(S,0,0));m.position.set(x,FL,z);m.rotation.y=ROT;
    m.scale.set(S.fr.au,1,S.fr.dv);m.name='옷수선 · 재봉틀과 손바퀴';K.addMesh(m);
  }

  // Alterations kiosk. Keep the signs generic here. G-006 is an
  // architectural reference, not an asserted address for these two bays.
  function alterations(S,W,D){
    const front=outFace(S),theta=FACE[front],mid=W*.5;
    const opt={solid:false},chrome={tex:'metal',color:0xd1d4d1,gloss:.76};
    const oak=0xab845e,ink=0x423f42,bone=0xf1e9d6,celadon=0xb4ccc3;
    const box=(a,b,d,e,y,h,mat,solid=false)=>lbox(S,a,b,d,e,FL+y,h,mat,solid?undefined:opt);
    const roll=(a,d,y,h,r,mat)=>{
      const [x,z]=P(...Lp(S,a,d));
      K.cyl({x,z,y:FL+y,r,h,mat,seg:12,solid:false});
    };
    const thread=(a,d,y,k)=>{
      const tone=[0x2c2e31,0xc25542,0xb6a897,0x486174,0xd6b087,0xf2ede3,0x6f886d][k%7];
      roll(a,d,y,.008,.038,bone);roll(a,d,y+.008,.087,.033,tone);
      roll(a,d,y+.095,.006,.034,bone);roll(a,d,y+.101,.003,.011,ink);
    };
    // Powder-coated workbench with a hanging motor, braces and treadle.
    box(.172,1.593,.378,1.052,.738,.057,bone,true);
    box(.167,1.599,.366,.393,.736,.059,0x806750);
    box(.475,1.274,.506,.904,.793,.021,celadon);
    for(const a of [.286,1.479]){
      box(a-.044,a+.044,.412,1.011,.037,.046,0x64726e);
      box(a-.034,a+.034,.635,.808,.074,.671,celadon);
      box(a-.056,a+.056,.515,.919,.687,.061,celadon);
    }
    box(.297,1.476,.612,.658,.153,.047,celadon);
    box(.612,.938,.668,.924,.063,.033,0x454645);
    box(.768,.782,.751,.768,.088,.574,chrome);
    box(1.125,1.451,.564,.867,.485,.223,ink);
    box(.211,.394,.479,.948,.593,.133,0x976c4c);
    sewingHead(S);
    for(const a of [1.251,1.376]){
      roll(a,.903,.795,.512,.006,chrome);
      roll(a,.903,1.125,.012,.051,ink);
      thread(a,.903,1.137,a>1.3?1:3);
    }
    box(1.211,1.405,.896,.911,1.305,.012,chrome);
    // A pair of trousers being taken in and a measuring tape on the table.
    for(const k of [0,1]){
      const a=.49+.194*k;
      box(a,a+.189,.437,.83,.815,.009,0x3b495a);
      box(a+.161,a+.164,.439,.804,.824,.002,0xb4936a);
    }
    box(.217,.249,.364,.962,.795,.003,0xffd362);
    for(let j=0;j<34;j++)box(.217,.224+(j%5?.002:.012),.372+j*.017,.375+j*.017,.798,.001,ink);
    const [x,z]=P(...Lp(S,.834,1.457));
    roll(.834,1.457,.018,.044,.216,ink);
    roll(.834,1.457,.058,.334,.039,chrome);
    roll(.834,1.457,.379,.076,.229,0x584c47);
    K.person(x,FL,z,{rotY:theta,sit:true,h:1.672,shirt:0x817265,pants:0x373942});
    // Rolled samples above drawers, and several dozen thread colours.
    const behind=D-.434;
    box(.104,W-.104,behind,D-.087,.02,.794,0xb39775,true);
    for(let k=0;k<8;k++){
      const w=(W-.208)/8,a=.107+k*w;
      box(a,a+w-.008,behind-.012,behind,.136,.612,bone);
      box(a+.101,a+.256,behind-.031,behind-.012,.579,.023,chrome);
    }
    for(let k=0;k<5;k++){
      const y=1.052+.192*k;
      box(.157,1.467,D-.302,D-.094,y-.019,.019,oak);
      for(let j=0;j<12;j++)thread(.239+j*.102,D-.247,y,j*2+k);
    }
    for(const a of [.202,.871,1.436])
      box(a-.016,a+.016,D-.174,D-.107,.817,1.165,0x715545);
    for(const [a,k] of [[1.925,'trousers'],[2.583,'jacket'],[3.24,'blouse']]){
      shopSample(S,a,D-.208,theta,k,4,2,2.18,.889,.957);
      box(a-.007,a+.007,D-.237,D-.162,2.148,.15,chrome);
    }
    box(1.57,W-.138,D-.212,D-.191,2.245,.032,chrome);
    for(const a of [1.607,W-.173])box(a-.014,a+.014,D-.213,D-.086,2.221,.048,chrome);
    const d=S.returns[1]+.497;
    const start=W-1.626;
    const mask={skip:['top','bottom','n','s','e','w']};
    faceRail({...S,showKind:S.r>.94?'trousers':'jacket'},start,d,1.421,5);
    lbox(S,start-.047,start+1.469,d-.461,d+.362,FL,1.579,0,mask);
    // Pressing board under a pair of labelled ticket envelopes.
    const t=D-.893;
    box(W-.521,W-.097,t-.366,t+.334,.025,.917,oak,true);
    box(W-.54,W-.078,t-.372,t+.357,.918,.051,0x999386);
    box(W-.492,W-.148,t-.134,t+.106,.965,.077,chrome);
    box(W-.424,W-.212,t-.108,t+.067,1.039,.091,0x385968);
    box(W-.407,W-.23,t-.083,t+.054,1.116,.038,bone);
    for(const a of [.102,W-.096])box(a-.022,a+.022,.054,D-.07,2.392,.047,0x736356);
    if(S.num!=='G-006'){
      box(.191,W-.47,.114,.354,2.087,.382,0xf5f0e1);
      lsign(S,'옷수선 전문',mid+.363,.104,FL+2.277,W-1.834,.349,front,
        {fg:'#a44834',bg:'#fffdf8',pxPerM:184});
      lsign(S,'바지  ·  치마  ·  재킷',.737,.099,FL+2.277,1.076,.349,front,
        {fg:'#2c445a',bg:'#fffdf8',pxPerM:171});
    }
    for(const a of [.485,1.038])box(a-.009,a+.009,.763,.781,1.52,.921,chrome);
    box(.413,1.114,.694,.839,1.515,.057,0xe8e5dc);
    box(.448,1.084,.716,.819,1.506,.011,'gt_opal');
  }

  function accessoryKiosk(S,W,D){
    const front=outFace(S),theta=FACE[front],seed=Math.abs(Math.floor(S.uc*337));
    const film=S.num==='C-011',citrus=film||seed%4===2;
    const shell=citrus?0xf3d14d:seed%2?0xf0eeea:0x405467;
    const dark=0x303338,metal=0x85888a,edge=0xf0ede7;
    const opt={solid:false},margin=S.returns;
    const box=(a,b,d,e,y,h,mat,solid=false)=>lbox(S,a,b,d,e,FL+y,h,mat,solid?undefined:opt);
    const board=(a,d,turn,y,w,h,tint)=>{
      const [x,z]=P(...Lp(S,a,d));
      K.box({x,z,y:FL+y,w,d:.038,rotY:turn,h,mat:tint,solid:false});
    };
    // The pegs run across the face of the display. Cartons use a common
    // back and a relief strip under each row, with the same print on each LOD.
    const sleeves=(a,d,turn,width,y,rows,spacing,series,brace)=>{
      const [x,z]=P(...Lp(S,a,d)),c=Math.cos(turn),s=Math.sin(turn);
      const v=(u,h,f)=>[x+c*u+s*f,FL+h,z-s*u+c*f];
      const n=[s,0,c],size=Math.round(width/.147),step=width/size;
      board(a,d,turn,y-.052,width,rows*spacing+.112,brace);
      for(let j=0;j<rows;j++){
        const level=y+j*spacing;
        const H=spacing-.023;
        const [X,Y,Z]=v(0,level+H+.004,.044);
        K.box({x:X,z:Z,y:Y,w:width,d:.064,h:.012,rotY:turn,mat:metal,solid:false});
        for(let k=0;k<size;k++){
          if((seed+k*43+j*7+size)%33===3)continue;
          const i=series===3?(j<2?(seed+k+j*3)%24:24+(k+j+seed)%8):
            (seed+j*9+k*(2+j%2)+series)%24;
          const l=(k-size*.5)*step+.006,r=l+step-.012;
          const u=(i%8+.026)/8,U=u+.948/8,V=1-((i>>3)+.027)/4;
          const lip=.061+.009*Math.sin(k*37+j+seed);
          const A=v(l,level,lip),B=v(r,level,lip),C=v(r,level+H,.052),E=v(l,level+H,.052);
          K.quad('gt_envelopes',[A,B,C,E],n,[[u,V-.236],[U,V-.236],[U,V],[u,V]]);
          K.quad(0xd5d3cf,[v(l,level,.02),A,E,v(l,level+H,.02)],[-c,0,s]);
          K.quad(0xbababd,[B,v(r,level,.02),v(r,level+H,.02),C],[c,0,-s]);
          K.quad(0xe9e6db,[A,B,v(r,level,.02),v(l,level,.02)],[0,-1,0]);
        }
      }
      for(const sign of [-1,1]){
        const [X,Y,Z]=v(sign*width*.494,y-.058,.023);
        K.box({x:X,z:Z,y:Y,w:.021,d:.079,rotY:turn,h:rows*spacing+.12,mat:brace,solid:false});
      }
    };
    // The two openings left by the front pier are different at every bay.
    const width=(W-1.237)*.5;
    const start=side=>Math.max(.038,margin[side]+.121);
    const shelfHeight=seed%3===1?.581:.469;
    for(const side of [0,1]){
      const lo=side?W-width:.116,hi=side?W-.116:width;
      const a=(lo+hi)*.5,d=start(side);
      const faceWidth=hi-lo;
      if(side===0||W<3.18){
        box(lo,hi,d,d+.458,0,shelfHeight,edge,true);
        box(lo+.012,hi-.012,d-.004,d+.051,.017,.081,dark);
        box(lo-.009,hi+.009,d-.012,d+.465,shelfHeight-.024,.035,shell);
        box(lo,hi,d+.179,d+.329,shelfHeight,1.446,edge,true);
        sleeves(a,d+.165,theta,faceWidth,shelfHeight+.059,5,.257,side,seed%4===3?shell:edge);
        box(lo-.009,hi+.009,d+.052,d+.38,shelfHeight+1.428,.04,shell);
        box(lo+.023,hi-.023,d+.089,d+.141,shelfHeight+1.41,.018,'gt_opal');
        if(film)lsign(S,'휴대폰 케이스',a,d+.037,FL+1.984,.613,.111,front,
          {bg:'#e8e5eb',fg:'#322d3b',box:.01,pxPerM:309});
      }else{
        // Portable four-sided accessory rack on a weighted round base.
        const y=.523,r=Math.min(.294,faceWidth*.361),cen=d+r+.102;
        const [x,z]=P(...Lp(S,a,cen));
        K.cyl({x,z,y:FL+.028,r:r+.061,h:.086,seg:14,mat:dark,solid:false});
        K.cyl({x,z,y:FL+.114,r:.033,h:1.813,seg:10,mat:metal,solid:false});
        clothContact(S,a,cen,r+.165,r+.162);
        const mask={skip:['top','bottom','n','s','e','w']};
        lbox(S,a-r-.068,a+r+.068,cen-r-.068,cen+r+.068,FL,1.765,0,mask);
        for(const k of [-1,1]){
          sleeves(a,cen+k*r,theta+(k>0?Math.PI:0),2*r,y,5,.238,3,dark);
          const normal=FACE[S.fr.au?(S.fr.au*k>0?'+u':'-u'):(S.fr.av*k>0?'+v':'-v')];
          sleeves(a+k*r,cen,normal,2*r,y,5,.238,3,dark);
        }
        box(a-r,a+r,cen-r,cen+r,y-.087,.043,dark);
        box(a-r,a+r,cen-r,cen+r,y+1.236,.035,edge);
      }
    }
    const back=D-.178,span=W-.274;
    box(.105,W-.105,D-.421,D-.085,.025,.616,0xd8cbb8,true);
    const count=Math.max(1,Math.round(span/.872));
    for(let k=0;k<count;k++){
      const step=span/count,a=.137+step*(k+.5);
      box(a-step*.493,a+step*.493,D-.438,D-.421,.07,.517,edge);
      box(a-.071,a+.071,D-.456,D-.438,.476,.024,metal);
      sleeves(a,back,theta,step-.038,.722,6,.249,k%3,shell);
    }
    // The left and right returns hold the narrower screen protectors.
    for(let side=0;side<2;side++){
      const a=side?W-.106:.106,d=start(side)+(side&&W>=3.18?.934:.609);
      const far=D-(side?1.691:.543);
      if(far-d<.382)continue;
      const turn=FACE[S.fr.au?(S.fr.au*(side?-1:1)>0?'+u':'-u'):(S.fr.av*(side?-1:1)>0?'+v':'-v')];
      sleeves(a,(d+far)*.5,turn,far-d,.692,6,.261,1,edge);
      box(a-.053,a+.053,d,far,.036,.567,shell,true);
    }
    const slim=W<2.68,a=W-(slim?.465:.523),d=D-1.373,half=slim?.34:.403;
    box(a-half,a+half,d-.251,d+.255,.017,.926,metal,true);
    retailTill(S,a,d,seed,slim?11:13);
    if(film||S.r<.36){
      const [x,z]=P(...Lp(S,a,D-.781));
      K.person(x,FL,z,{rotY:theta,shirt:0x475162,pants:0x302e33});
    }
    if(film){
      const l=.471;
      box(l,W-.115,.189,.284,2.097,.38,0xf7dc45);
      lsign(S,'필름 부착 전문점',(W-.115+l)/2,.184,FL+2.29,W-l-.169,.352,front,
        {bg:'#ffe44b',fg:'#bd3025',pxPerM:202});
    }
  }

  // D-142. The operator's address and number are public. The counter,
  // storage and clerical fittings are a reconstruction for this bay.
  function enquiryDesk(S,W,D){
    const front=outFace(S),mid=W*.5;
    const opt={solid:false};
    const box=(a,b,d,e,y,h,mat,solid=false)=>lbox(S,a,b,d,e,FL+y,h,mat,solid?undefined:opt);
    const navy=0x213c54,ink=0x303238,pine=0xb69573,pale=0xf0efea,trim=0xc1c5c6;
    const steel={tex:'metal',color:0xb8bdbe,gloss:.67};
    const sign=(label,a,d,y,w,h,style={})=>lsign(S,label,a,d,FL+y,w,h,front,
      {bg:'#25445d',fg:'#fffdf4',pxPerM:250,...style});
    const counter=1.074,lip=counter-.034;
    const near=.213,right=W-.181;
    box(near,right,counter,counter+.562,.028,.863,0xd6d4cd,true);
    box(near-.018,right+.019,lip,counter+.594,.89,.044,0xe8e6da);
    box(near,right,counter-.018,counter,.018,.106,navy);
    for(let k=0;k<31;k++){
      const step=(right-near)/31,a=near+k*step;
      box(a+.003,a+step-.003,counter-.016,counter,.128,.744,k%3?0xc6ac8f:0xc3a887);
    }
    box(near,right,lip-.003,counter,.856,.021,navy);
    // Recessed glazed returns and a taller writing ledge on the service side.
    for(const a of [.517,1.282,W-.842,W-.151]){
      box(a-.017,a+.017,.982,1.039,.021,2.519,steel);
      box(a-.021,a+.021,.977,1.047,.067,.168,navy);
    }
    for(const [a,b] of [[.537,1.265],[W-.825,W-.168]]){
      box(a,b,1.009,1.019,.937,1.412,{tex:'glass',color:0xb4d4d7});
      for(const h of [1.314,1.371,1.415])box(a,b,1,1.007,h,.027,0xced9dc);
    }
    box(.497,W-.133,.977,1.045,2.328,.161,navy);
    box(.506,W-.145,.967,1.057,2.327,.012,steel);
    sign('고투몰   관리운영사무실',mid+.18,.966,2.408,1.647,.137,{pxPerM:275});
    sign('안내',.88,.995,1.669,.501,.198,{bg:'#f5f5ed',fg:'#233e50',pxPerM:321});
    sign('고객 문의   ·   분실물',mid+.131,counter-.025,.594,1.844,.303,{box:.012});
    sign('02-535-8182',mid+.131,counter-.025,.396,1.34,.111,
      {bg:'#e6e2d9',fg:'#213d54',pxPerM:292});
    box(mid-.577,mid+.723,.936,1.463,.933,.023,navy);
    box(mid-.308,mid+.531,.954,1.397,.955,.009,0x507271);
    // Intake forms, pen stand, phone and the rear of a service monitor.
    for(let i=0;i<3;i++){
      const a=mid+.034+i*.009;
      box(a,a+.206,1.038+i*.008,1.333+i*.008,.966+i*.004,.004,pale);
    }
    for(let i=0;i<7;i++)box(mid+.076,mid+.224,1.101+i*.027,1.104+i*.027,.978,.002,0x9fa3a9);
    box(mid-.206,mid-.134,1.169,1.234,.964,.028,ink);
    const [penX,penZ]=P(...Lp(S,mid-.173,1.197));
    K.cyl({x:penX,z:penZ,y:FL+.989,h:.153,r:.006,mat:navy,solid:false,seg:8});
    box(1.24,1.458,1.266,1.44,.934,.094,0x464a4d);
    box(1.234,1.461,1.251,1.313,1.018,.051,ink);
    box(W-1.171,W-.835,1.212,1.475,.935,.02,ink);
    box(W-1.031,W-.984,1.318,1.368,.954,.211,ink);
    box(W-1.251,W-.751,1.271,1.324,1.073,.298,0x393a3b);
    box(W-1.168,W-.853,1.254,1.278,1.197,.077,ink);
    box(W-1.229,W-.774,1.326,1.331,1.092,.259,0xb6d4df);
    box(W-1.234,W-.793,1.468,1.622,.934,.019,ink);
    const [x,z]=P(...Lp(S,mid+.419,2.067));
    K.person(x,FL,z,{rotY:FACE[front],shirt:0x607692,pants:0x343944});
    // Files, closed cupboards and numbered trays for held belongings.
    const over=D-.574,step=(W-.309)/5;
    box(.134,W-.134,over+.16,D-.089,.043,1.989,0x9b9d96,true);
    for(let i=0;i<5;i++){
      const a=.155+i*step;
      box(a,a+step-.005,over,over+.193,.082,.762,pale);
      box(a+.092,a+.211,over-.016,over,.706,.02,steel);
      box(a-.012,a+.012,over,over+.204,.844,1.236,0xe1dbcc);
      for(let j=0;j<3;j++){
        const y=.899+j*.393;
        box(a,a+step,over-.007,over+.234,y-.031,.028,pale);
        if(i===0||i===3){
          box(a+.044,a+step-.044,over+.007,over+.217,y,.235,0x4c6668);
          box(a+.232,a+.477,over-.001,over+.011,y+.122,.068,0xe4e1d3);
          box(a+.308,a+.399,over-.006,over,y+.144,.016,0x959590);
        }else for(let k=0;k<9;k++){
          const p=a+.033+k*.071,h=.274+.028*Math.cos(2*k+i);
          box(p,p+.063,over+.006,over+.173,y,h,[navy,pine,0x899097,0x52696e][(k+i+j)%4]);
          box(p+.004,p+.061,over,over+.009,y+.136,.079,pale);
        }
      }
    }
    box(.138,W-.14,over-.01,over+.233,2.052,.041,pale);
    const board=(a,b)=>
      box(a,b,1.819,3.24,1.041,.953,0x425568);
    board(.064,.118);board(W-.118,W-.064);
    for(const edge of [.127,W-.127])for(const d of [2.063,2.514,2.976]){
      box(edge-.009,edge+.009,d-.185,d+.185,1.209,.615,0xfff9ed);
      box(edge-.012,edge+.012,d-.164,d+.164,1.741,.035,navy);
      for(let i=0;i<8;i++)box(edge-.012,edge+.012,d-.142,d+.109,1.299+i*.047,.009,trim);
    }
  }

  // B-104 Clay Tree. The operator's interior photo is open, whereas the
  // corridor capture has its shutter down. Keep the open layout in play.
  // Radius/height sections in units of rim radius. The inside, foot and lip
  // of a piece are all visible. Nested pieces share a single exterior profile.
  const thrownShapes=new Map();
  let glazeMaterial;
  function porcelainShape(kind,fine){
    const key=kind+(fine?'Full':'Shelf');
    if(thrownShapes.has(key))return thrownShapes.get(key);
    const T=K.THREE,xyz=[],rgb=[],ix=[],tau=2*Math.PI;
    function spin(profile,steps=fine?(kind==='fan'?24:18):9){
      const first=xyz.length/3;
      for(const [j,[r,y,t=1,accent=0]] of profile.entries()){
        const start=first+j*steps;
        for(let i=0;i<steps;i++){
          const phi=tau*i/steps,s=Math.sin(phi),c=Math.cos(phi);
          const q=t*(.973+.036*c+.044*s);
          let ink=accent;
          if(ink===2)ink=i%3===1?.91:.06;
          if(ink===3)ink=i%3!==1?.81:.28;
          xyz.push(c*r,y,s*r);
          rgb.push(q*(1-.939*ink),q*(1-.824*ink),q*(1-.611*ink));
          if(j){
            const a=start+i,b=start+(i+1)%steps;
            if(profile[j-1][0])ix.push(a-steps,a,b-steps);
            if(r)ix.push(a,b,b-steps);
          }
        }
      }
    }
    const mug=kind==='cup',jar=kind==='jar',low=kind==='plate',pan=kind==='pan';
    if(kind==='wicker'){
      wickerShape(T,fine,xyz,rgb,ix);
    }else if(kind==='fan'){
      // A fluted mouth opening from a circular pedestal.
      spin(fine?[[0,0],[.566,0,.61],[.599,.044],[.561,.122],[.289,.187],[.239,.361],[.247,.551],
        [.287,.597,.704],[.506,.772],[.869,1.099],[1,1.346],[.994,1.383,1,.65],[.947,1.38],
        [.936,1.329],[.729,1.031],[.462,.832],[0,.717,.5]]:
        [[0,0],[.58,0],[.238,.22],[.26,.568],[1,1.343],[.937,1.38],[0,.75]]);
      if(fine)for(let j=0;j<xyz.length;j+=3){
        const y=xyz[j+1],w=.921+.08*Math.cos(12*Math.atan2(xyz[j],xyz[j+2]));
        if(y>.612){xyz[j]*=w;xyz[j+2]*=w;}
      }
    }else if(kind==='stack'){
      const layers=[[0,0],[.598,0,.53],[.64,.079]];
      for(let i=0;i<6;i++){
        const h=i*.321;
        layers.push([.753,h+.088,.68],[.973,h+.153],[1,h+.258],[.726,h+.383,.74]);
      }
      layers.push([.37,2.104],[.303,2.314],[.365,2.351],[.278,2.401],[.248,2.229],[0,2.116,.32]);
      spin(fine?layers:[[0,0],[.69,0],[1,.145],[1,1.828],[.337,2.048],[.356,2.362],[0,2.32,.36]]);
    }else if(kind==='totem'){
      spin(fine?[[0,0],[.788,0,.61],[.794,.055],[.675,.089],[.323,.406],
        [.142,.913],[.139,.954,.41],[.555,1.041,.887],[.876,1.318],[1,1.668],
        [.93,1.956],[.808,2.095],[.484,2.334],[.247,2.389],[.193,2.416,.507],
        [.16,2.476],[.48,2.568],[.604,2.717],[.596,2.763],[.522,2.759],[0,2.542,.39]]:
        [[0,0],[.811,0],[.148,.964],[1,1.516],[.833,2.126],[.212,2.431],[.606,2.735],[0,2.61]]);
    }else if(kind==='pot'||kind==='bottle'){
      if(kind==='pot'){
        spin(fine?[[0,0,.56],[.837,0,.45],[.938,.032,.57],[.984,.091,.87],[.992,.171,.63],
          [.995,.382,1.19],[.998,.496,.89],[1,.657],[1.033,.677,1.1],[1.033,.7],[.984,.724,.48],
          [.956,.748],[.909,.822],[.717,.898],[.201,.934],[.161,.962,.61],[0,.961]]:
          [[0,0],[.943,0],[1,.688],[.898,.797],[.212,.952],[0,.95]]);
        spin([[.136,.931,.08],[.136,1.059,.12],[.194,1.097,.17],[.191,1.14,.11],[0,1.147,.14]],fine?12:6);
        for(const k of [-1,1]){
          const base=xyz.length/3,n=fine?9:5,m=fine?6:4;
          for(let i=0;i<=n;i++)for(let j=0;j<m;j++){
            const p=Math.PI*(i/n-.5),a=tau*j/m,h=.069*Math.cos(a),q=base+i*m+j;
            xyz.push(k*(.934+(.375+h)*Math.cos(p)),.494+.056*Math.sin(a)+.077*Math.cos(p),
              (.326+h)*Math.sin(p));
            rgb.push(.151,.138,.112);
            if(i===n)continue;
            const s=base+i*m+(j+1)%m;
            if(k>0)ix.push(q,s,q+m,s,s+m,q+m);
            else ix.push(q,q+m,s,s,q+m,s+m);
          }
        }
      }else{
        spin(fine?[[0,0],[.877,0,.59],[.978,.126],[1,.353],[1,4.083],[.943,4.32],
          [.727,4.487],[.73,4.55,.57],[.873,4.567,.84],[.861,5.316],[.792,5.475],[0,5.475]]:
          [[0,0],[.981,0],[1,4.178],[.831,4.479],[.831,5.475],[0,5.475]],fine?15:7);
      }
    }else if(kind==='ladle'||kind==='slice'){
      const ladle=kind==='ladle';
      if(ladle){
        spin(fine?[[0,-.45],[.48,-.39],[.84,-.19],[1,0],[.964,.067],[.723,-.157],[.49,-.252],[0,-.322]]:
          [[0,-.452],[1,.04],[0,-.31]],fine?18:9);
        for(let k=0;k<xyz.length;k+=3){
          const h=xyz[k+1];xyz[k+1]=-4.384-xyz[k+2];xyz[k+2]=h;
        }
      }else{
        const rect=(a,b,lo,hi)=>{
          const j=xyz.length/3;
          for(const z of [-.099,.021])for(const y of [lo,hi])for(const x of [a,b]){
            xyz.push(x,y,z);rgb.push(.93,.93,.93);
          }
          for(const [x,y,z,w] of [[4,5,7,6],[0,2,3,1],[0,1,5,4],[2,6,7,3],[0,4,6,2],[1,3,7,5]]){
            ix.push(j+x,j+y,j+z,j+x,j+z,j+w);
          }
        };
        rect(-.756,.756,-5.518,-5.307);
        rect(-.756,.756,-4.08,-3.806);
        for(let k=0;k<4;k++)rect(-.756+k*.438,-.558+k*.438,-5.307,-4.08);
        rect(-.452,.452,-3.806,-3.65);
      }
      spin([[.095,-3.896],[.11,-2.684],[.2,-2.588],[.195,-.25],[.147,-.029],[0,0]],fine?10:6);
    }else if(jar){
      spin(fine?[[0,0],[.54,0,.37],[.54,.08,.72],[.62,.12],[.89,.67],[1,1.23],[.95,1.64],
        [.86,1.82],[.765,1.94],[.58,2.016],[.558,2.09],[.629,2.104,.65],[.625,2.189],
        [.596,2.206],[.525,2.204],[.517,2.057,.6],[.81,1.588,.41],[0,.26,.09]]:
        [[0,0],[.56,0],[1,1.18],[.829,1.8],[.59,1.99],[.63,2.19],[0,2.17,.13]]);
    }else if(mug){
      spin(fine?[[0,0],[.777,0,.44],[.792,.073,.87],[.892,.129],[.937,.26],
        [.946,.59,1,.81],[.953,.667],[.965,1.01,1,2],[.97,1.27,1,3],
        [.987,1.579],[.989,1.633,1,.93],[1,1.971],[.995,2.034,1,.95],[.938,2.04],
        [.92,1.989],[.841,.335,.65],[.696,.197,.52],[0,.177,.61]]:
        [[0,0],[.87,0],[1,2],[.91,2],[0,.7,.4]]);
      // Bent handle, with its ends set into the outside wall.
      const n=fine?13:6,m=fine?6:4,base=xyz.length/3;
      for(let i=0;i<=n;i++)for(let j=0;j<m;j++){
        const p=Math.PI*(i/n-.5),a=tau*j/m,oy=.116*Math.cos(a),k=base+i*m+j;
        xyz.push(.921+(.609+oy)*Math.cos(p),1.113+(.641+oy)*Math.sin(p),.116*Math.sin(a));
        rgb.push(.92,.92,.92);
        if(i<n){
          const l=base+i*m+(j+1)%m;
          ix.push(k,k+m,l,l,k+m,l+m);
        }
      }
    }else{
      const stack=kind==='plates'||kind==='bowls';
      const flat=low||kind==='plates'||pan,r=pan?.73:flat?.46:.365;
      const rise=flat?.284:.854,dy=flat?.110:.204,n=stack?4:1;
      const z=(n-1)*dy,y=rise+z;
      const profile=[[0,0,.52],[r,0,.52],[r,.073,.71],[r+.174,.094,.86]];
      if(!flat)profile.push([.711,.203],[.913,.48]);
      if(stack&&fine){
        for(let j=0;j<n-1;j++){
          const h=rise+j*dy;
          profile.push([1,h-.028,.88],[.997,h,1,.63],[flat?.805:.919,h+.026,.62]);
        }
      }
      profile.push([1,y-.051],[1,y,1,pan?0:.96]);
      if(fine){
        profile.push([.971,y+.009],[.948,y-.006,1,pan?0:.769]);
        if(flat)profile.push([.862,y-.041],[.805,y-.067,1,pan?0:2],[.743,y-.09]);
        else profile.push([.905,z+.561,1,2],[.863,z+.486,1,3],[.814,z+.384]);
        profile.push([r+.086,z+.151,.91],[r,z+.142,.97,pan?0:.76],[r-.036,z+.14]);
      }
      profile.push([0,z+.14,.93]);
      spin(profile);
    }
    const g=new T.BufferGeometry();
    g.setIndex(ix);
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.computeVertexNormals();g.computeBoundingSphere();
    thrownShapes.set(key,g);
    return g;
  }
  function crockery(S,W,D){
    const T=K.THREE,stock=new Map();
    const [cx,cz]=P(...Lp(S,W*.5,D*.5));
    function set(type,a,d,y,r,tone,tilt=0,turn=0,dy=1){
      const [x,z]=P(...Lp(S,a,d));
      if(!stock.has(type))stock.set(type,[]);
      stock.get(type).push([x-cx,y,z-cz,r,tone,tilt,turn,dy]);
    }
    function finish(){
      glazeMaterial??=new T.MeshPhongMaterial({vertexColors:true,specular:0x77706a,shininess:59});
      const lod=new T.LOD(),pose=new T.Object3D(),colour=new T.Color();
      lod.position.set(cx,FL,cz);lod.name='주방 상점 · 그릇과 생활자기';
      for(const fine of [true,false]){
        const group=new T.Group();
        for(const [key,row] of stock){
          const m=new T.InstancedMesh(porcelainShape(key,fine),glazeMaterial,row.length);
          for(const [index,[x,y,z,r,col,tilt,turn,dy]] of row.entries()){
            pose.position.set(x,y,z);pose.rotation.set(tilt,FACE[outFace(S)]+turn,0,'YXZ');
            pose.scale.set(r,r*dy,r);pose.updateMatrix();
            m.setMatrixAt(index,pose.matrix);m.setColorAt(index,colour.setHex(col));
          }
          m.computeBoundingBox();m.computeBoundingSphere();group.add(m);
        }
        lod.addLevel(group,fine?0:5.922,.107);
      }
      K.addMesh(lod);
    }
    return {set,finish};
  }

  function kitchenware(S,W,D,info,buildStock){
    const front=outFace(S),mid=W*.5,stock=crockery(S,W,D);
    const mono=S.num==='A-116',blue=S.num==='A-118',ye=S.num==='C-104',mai=S.photo==='mai';
    const bright=S.num==='D-115'||mono;
    const steel={tex:'metal',color:0xaaa9a6,gloss:.65},cream=0xf2edde,oak=0x996d49,black=0x403c39;
    const box=(a,b,d,e,y,h,mat,solid=false)=>lbox(S,a,b,d,e,FL+y,h,mat,solid?undefined:{solid:false});
    const solid=(a,b,d,e,h)=>lbox(S,a,b,d,e,FL,h,0,{skip:['n','s','e','w','top','bottom']});
    const tones=bright||blue?[0xf5f1d9,0xe7b220,0x42ac9b,0xd03d39,0x7dacbe,0xbb587d,0x7b9752,0xfff9e8]:
      [0xe9ddc8,0x457576,0xfff9de,0x818e7f,0x4d5a7b,0xccb497,0xf3f1e0,0x69544b];
    const colour=k=>tones[(k*3+Math.floor(S.r*10))%tones.length];
    const put=(type,a,d,y,r,tint,tilt=0,turn=0,dy=1)=>stock.set(type,a,d,y,r,tint,tilt,turn,dy);
    function row(a,b,d,e,y,type,seed,turn=0){
      const along=b-a>e-d,w=along?b-a:e-d;
      const count=Math.max(1,Math.floor((w-.016)/(type==='cup'?.173:type==='jar'?.298:.30)));
      for(let i=0;i<count;i++){
        const k=seed+i,t=(i+.5)/count;
        const u=along?a+(b-a)*t:(a+b)/2,v=along?(d+e)/2:d+(e-d)*t;
        const r=Math.min(w/count*.428,(along?e-d:b-a)*.451,.145);
        const style=type==='mixed'?['plates','bowls','plate','bowls','jar'][k%5]:type;
        const shade=style==='jar'&&ye?[0x805640,0x4c3931,0x9aaea6][k%3]:colour(k);
        const reach=style==='cup'?.063:r*.917;
        const point=(x,z)=>{const [a,b]=P(...Lp(S,u+x,v+z));return [a,FL+y+.002,b];};
        K.quad('gt_contact',[point(-reach,-reach),point(-reach,reach),point(reach,reach),point(reach,-reach)],
          [0,1,0],[[0,0],[0,1],[1,1],[1,0]]);

        if(style==='cup')put(style,u,v,y,.05+.004*(k%2),shade,0,turn+(k%3-1)*.378);
        else if(style==='plate'){
          // Contact point on the outside lip after tilting the platter.
          const tilt=1.323,stand=.018,lip=.233;
          const rise=r*(Math.sin(tilt)-lip*Math.cos(tilt));
          put(style,u,v,y+stand+rise,r,shade,tilt,turn);
          const base=r*.585;
          box(u-base,u+base,v-base,v+base,y,stand,black);
        }else if(style==='jar')put(style,u,v,y,Math.min(.138,r),shade,0,0,.812+.11*(k%3));
        else put(style,u,v,y,r*(.802+.086*(k%3)),shade);
      }
    }
    function rack(a,b,d,e,base,steps,seed,turn=0){
      const tall=steps>3,edge=ye&&turn>0?black:cream;
      if(!base)solid(a,b,d,e,steps*.372);
      for(const u of [a+.019,b-.019])for(const v of [d+.019,e-.019])
        box(u-.015,u+.015,v-.015,v+.015,base||.019,steps*.373+.109,edge);
      box(a,b,d,e,base+steps*.373+.097,.019,edge);
      for(let k=0;k<steps;k++){
        const y=base+.148+k*.373;
        box(a,b,d,e,y-.027,.027,edge);
        const type=(tall&&k===steps-1&&ye)?'jar':['bowls','plates','mixed','cup','mixed','plate'][(k+seed)%6];
        row(a+.026,b-.026,d+.026,e-.026,y,type,seed+k,turn);
      }
    }
    function table(a,b,d,e,shade,seed){
      const y=mai?.783:.747;
      box(a,b,d,e,.083,y-.083,shade,true);
      box(a+.031,b-.031,d+.031,e-.029,.011,.072,black);
      box(a-.012,b+.012,d-.008,e+.008,y-.026,.039,cream);
      for(let k=0;k<3;k++){
        box(a+.027,b-.027,d-.012,d,.109+k*.207,.199,shade);
        box((a+b)/2-.052,(a+b)/2+.052,d-.037,d-.011,.253+k*.207,.021,steel);
      }
      if(!blue)row(a,b,d,d+.33,y+.013,'plates',seed);
      const back=bright||blue?d+.477:e;
      if(!bright||a>mid)row(a,b,d+.332,back,y+.013,bright?'cup':'bowls',seed+3);
    }
    // Stamped steel rails, hooks and silicone utensils. The two tables
    // leave the same gap as the floor plan, even at a column return.
    function toolStand(a,b,d,seed){
      const w=b-a,n=Math.max(2,Math.floor((w-.015)/.14));
      const colours=[0xa32827,0xe55027,0xffc941,0x61a885,0xcd4360,0x78a8bf,0x575859,0x933b37];
      for(const x of [a+.021,b-.021]){
        box(x-.013,x+.013,d+.039,d+.064,.76,1.316,steel);
        box(x-.022,x+.022,d-.026,d+.129,.76,.021,steel);
      }
      for(let i=0;i<5;i++)box(a,b,d+.063,d+.071,1.37+.142*i,.008,steel);
      for(let i=0;i<=n;i++){
        const u=a+.024+(b-a-.048)*i/n;
        box(u-.004,u+.004,d+.066,d+.076,1.377,.635,steel);
      }
      for(const v of [1.408,2.046])box(a,b,d+.034,d+.07,v-.023,.031,steel);
      for(let i=0;i<n;i++){
        const t=(i+.5)/n,x=a+w*t,tone=colours[(i+seed)%8];
        box(x-.006,x+.006,d-.044,d+.077,1.934,.011,steel);
        box(x-.005,x+.005,d-.056,d-.041,1.914,.055,steel);
        const k=(i+seed)%5;
        put(k<2?'ladle':'slice',x,d-.032,1.934,.051+(i%2)*.005,blue&&i<3?0xd6382b:tone);
        const y=1.149;
        box(x-.044,x+.044,d-.029,d+.025,.76,.387,tone);
        box(x-.044,x+.044,d-.036,d-.028,.982,.117,0xf7f4ec);
        box(x-.039,x+.039,d-.039,d-.036,1.071,.014,tone);
        box(x-.029,x+.029,d-.039,d-.036,1.004,.009,0x89857d);
        box(x-.046,x+.046,d-.026,d+.029,y-.003,.016,0xeee9d8);
      }
    }
    // The stacked product boxes behind the cup samples sit under the sign.
    function cupStand(a,b,d){
      const n=Math.max(2,Math.floor((b-a)/.187));
      for(const u of [a+.015,b-.015])box(u-.012,u+.012,d,d+.18,.76,1.298,cream);
      for(let j=0;j<6;j++){
        const base=.778+j*.211;
        box(a,b,d,d+.195,base-.016,.016,cream);
        if(j===4)continue;
        if(j===5||j===3){
          for(let i=0;i<n-1;i++){
            const x=a+.042+i*(b-a-.075)/(n-1);
            box(x,x+(b-a-.075)/(n-1)-.006,d+.042,d+.191,base,.192,colour(i+4*j));
            box(x+.019,x+.107,d+.038,d+.042,base+.021,.079,cream);
          }
        }else row(a+.032,b-.032,d+.011,d+.182,base,'cup',j+2);
      }
      row(a+.036,b-.036,d+.011,d+.182,1.622,'cup',6);
      box(a,b,d,d+.194,2.048,.024,cream);
    }

    if(blue||mono){
      // Move the two fitted Blender cabinets behind the column at this entry.
      const z0=1.022,sx=(W-.24)/3.6,sz=(D-z0-.139)/3;
      const [x,z]=P(...Lp(S,mid,z0));
      placeShopStock(K,'kitchen',[x,FL+.019,z],ROT,[sx,1,sz*S.fr.dv]);
      for(const [a,b] of [[-1.54,-.69],[.69,1.54]])solid(mid+a*sx,mid+b*sx,z0+.375*sz,z0+1.218*sz,.8);
      solid(.119,W-.119,z0+2.534*sz,D-.09,2.14);
      for(const [a,b] of [[.095,mid-.558],[mid+.558,W-.49]])table(a,b,.106,.829,blue?oak:cream,a<mid?1:3);
      toolStand(.116,mid-.593,.694,mono?1:0);
      cupStand(mid+.587,W-.511,.59);
      lsign(S,info.name,W*.5,-.042,FL+2.458,Math.min(W-.36,2.8),.32,front,
        {bg:info.bg,fg:info.fg,pxPerM:180,box:.018});
    }else if(buildStock){
      buildStock();
      const rear=D-.79;
      rack(.148,W-.148,rear+.127,D-.237,1,3,1);
      rack(.102,.478,S.returns[0]+.817,rear-.028,0,6,2,Math.PI*.5);
      rack(W-.478,W-.102,.84,rear-.028,0,6,5,-Math.PI*.5);
      for(const [a,b] of [[.105,mid-.5],[mid+.5,W-.105]]){
        const z=S.recess[Number(a>mid)];
        row(a,b,z+.562,z+.721,.662,'cup',a<mid?4:8);
        row(a,b,rear+.262,rear+.458,1.001,'cup',a<mid?3:4);
      }
    }else{
      rack(.104,W-.104,D-.488,D-.096,0,6,0);
      for(const side of [0,1]){
        const edge=side?W-.279:.279;
        const a=side?mid+.532:S.returns[0] ? .47 : .116;
        const b=side?W-(S.returns[1] ? .47 : .116):mid-.532;
        const z=mai&&side?.314:.062;
        table(a,b,z,z+.693,mai?(side?0x9b9c9a:0xd08e66):0xd7ba8f,side+3);
        if(bright)toolStand(a+.02,b-.02,z+.548,side*4);
        rack(edge-.18,edge+.18,Math.max(S.returns[side]+.064,z+.762),D-.509,0,6,side+2,
          (side?1:-1)*S.fr.dv*Math.PI*.5);
      }
    }
    function hangingPans(a,b,d,h){
      const n=Math.floor((b-a)/.297);
      box(a,b,d-.039,d-.024,h,.023,steel);
      for(const t of [a+.024,b-.024])box(t-.011,t+.011,d-.052,d+.032,h-.031,.089,steel);
      for(let i=0;i<n;i++){
        const t=a+(b-a)*(i+.5)/n;
        const r=.119+(i%2)*.012;
        const base=h-.412;
        box(t-.005,t+.005,d-.071,d-.031,h,.013,steel);
        box(t-.013,t+.013,d-.081,d-.043,h-.158,.165,i%4===2?0xad4434:black);
        box(t-.011,t+.011,d-.074,d-.052,base+r*.8,.263-r*.8,steel);
        put('pan',t,d-.035,base,r,i%3?0x92989c:0x45464a,Math.PI/2,0,1.51);
      }
    }
    if(blue){
      hangingPans(.172,mid-.609,.099,.688);
      hangingPans(mid+.619,W-.565,.099,.688);
      for(let i=0;i<8;i++){
        const a=.202+i*.16;
        box(a-.002,a+.002,.595,.756,1.402,.017,steel);
        put('cup',a,.549,1.244,.051,0xf8f0e1,0,.17*(i-4));
        box(a-.059,a+.059,.495,.632,1.227,.017,cream);
        box(a-.007,a+.007,.604,.622,1.238,.176,steel);
      }
      // Lidded pots on the two counters above the hanging pans.
      for(const [a,b] of [[.159,mid-.601],[mid+.616,W-.546]]){
        const n=Math.floor((b-a)/.338);
        for(let i=0;i<n;i++){
          const u=a+(i+.5)*(b-a)/n;
          put('pot',u,.269,.76,.109+(i%2)*.014,i%2?0xbcc6cb:0xc7b999);
        }
      }
    }
    if(bright){
      const start=mono?.12:.503,w=mid-.568-start;
      const n=Math.floor(w/.096);
      for(let j=0;j<n;j++)put('bottle',start+w*(j+.5)/n,mono?.537:.469,.76,.0385,
        colour(j+2),0,0,1+(j%3)*.087);
    }
    if(ye){
      // Separate ledges for small pieces in front of the purchasable sets.
      for(const [a,b] of [[.158,mid-.539],[mid+.539,W-.156]]){
        const z=S.recess[Number(a>mid)]+.196;
        box(a,b,z-.019,z+.004,.091,.022,black);
        for(const t of [a+.018,b-.018]){
          box(t-.013,t+.013,z-.026,z+.006,.098,.527,black);
          box(t-.011,t+.011,z-.006,z+.018,.615,.492,black);
          box(t-.011,t+.011,z+.121,z+.145,.66,.447,black);
          box(t-.018,t+.018,z-.012,z+.172,1.096,.019,black);
        }
        box(a,b,z-.016,z+.289,1.115,.021,black);
        box(a,b,z-.019,z-.008,.573,.036,black);
        for(let i=0;i<4;i++){
          const u=a+.027+i*(b-a-.036)/4,w=(b-a-.061)/4;
          box(u,u+w-.012,z-.011,z-.003,.156,.386,0x9c8067);
          box(u+.021,u+w-.027,z-.013,z-.011,.187,.322,0xb79575);
          box(u+.116,u+.179,z-.028,z-.012,.453,.013,steel);
        }
        row(a,b,z+.018,z+.27,1.138,'mixed',a<mid?4:0);
      }
    }

    stock.finish();
  }

  // Six subdivided surfaces from the Blender study in round08/botany.
  // Each 7 by 5 grid is stored in thousandths of the blade length.
  const leafSections={
    rose:[8,-52,8,12,-26,3,13,0,1,12,26,3,8,52,8,
      154,-256,119,168,-146,93,173,-37,76,168,73,74,154,182,82,
      377,-476,308,402,-281,241,411,-86,198,402,109,192,377,304,211,
      552,-617,577,585,-361,460,597,-106,387,585,150,381,552,405,418,
      661,-655,839,699,-364,699,712,-73,607,699,219,587,661,510,615,
      749,-550,975,795,-260,868,811,29,787,795,319,743,749,608,726,
      876,-331,937,963,-79,895,992,174,846,963,427,787,876,679,721],
    ray:[-2,-18,0,-1,-9,0,0,0,0,-1,9,0,-2,18,0,
      162,-48,93,166,-21,77,167,7,71,166,34,81,162,61,101,
      332,-71,205,337,-30,179,339,11,167,337,52,173,332,93,193,
      539,-88,256,545,-37,238,548,14,233,545,65,247,539,117,273,
      770,-87,245,777,-35,235,779,16,240,777,68,268,770,120,310,
      922,-70,192,928,-29,185,930,12,192,928,52,222,922,93,266,
      988,-44,179,997,-21,170,999,3,170,997,27,185,988,50,209],
    leaf:[0,-4,0,0,-2,0,0,0,0,0,2,0,0,4,0,
      138,-134,122,146,-72,101,149,-10,88,146,52,107,138,114,133,
      313,-230,181,328,-121,158,333,-11,146,328,99,181,313,208,228,
      501,-242,184,517,-119,170,522,3,169,517,126,219,501,248,282,
      699,-165,124,710,-75,123,714,15,133,710,105,187,699,195,252,
      859,-51,36,865,-11,33,866,29,38,865,68,73,859,108,116,
      999,56,-103,1000,58,-103,1000,60,-103,1000,62,-103,999,64,-103],
    lily:[4,-14,2,5,-7,1,5,0,0,5,7,1,4,14,2,
      142,-96,82,147,-57,51,148,-19,41,147,19,63,142,58,107,
      328,-161,161,336,-96,116,339,-30,104,336,36,142,328,101,213,
      550,-208,260,562,-116,230,566,-25,231,562,67,281,550,159,364,
      800,-154,395,812,-61,383,816,32,395,812,124,444,800,217,518,
      959,-38,434,966,16,427,968,70,433,966,125,458,959,179,496,
      978,90,324,979,93,316,979,95,315,979,98,324,978,100,340],
    orchid:[2,-18,28,3,-9,18,4,0,14,3,9,18,2,18,28,
      154,-119,172,163,-49,126,166,20,101,163,89,107,154,158,133,
      346,-269,287,367,-114,231,374,40,200,367,194,204,346,349,233,
      564,-380,276,592,-172,252,601,35,233,592,242,220,564,450,212,
      796,-383,186,821,-186,207,830,11,198,821,208,142,796,406,56,
      938,-291,180,958,-152,213,964,-13,210,958,125,153,938,264,61,
      982,-91,224,994,-54,244,999,-16,246,994,22,223,982,59,182],
    heart:[-1,-58,37,2,-29,22,4,0,12,2,29,22,-1,58,37,
      28,-279,226,45,-148,169,51,-17,124,45,114,123,28,245,134,
      167,-401,381,189,-227,281,197,-53,202,189,121,201,167,295,220,
      422,-394,425,444,-226,322,451,-59,243,444,109,258,422,276,297,
      641,-266,329,658,-143,250,663,-20,192,658,104,216,641,227,262,
      816,-88,99,824,-28,69,827,33,50,824,93,77,816,153,115,
      999,70,-94,1000,73,-94,1000,76,-94,1000,79,-94,999,82,-94]
  };
  const stemShapes=new Map();
  const silkMat=new K.THREE.MeshLambertMaterial({side:K.THREE.DoubleSide,vertexColors:true});
  function flowerShape(kind,grade){
    const T=K.THREE,key=kind+'-'+grade;
    if(stemShapes.has(key))return stemShapes.get(key);
    const xyz=[],rgb=[],ids=[],tau=Math.PI*2,up=new T.Vector3(0,1,0);
    const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
    const rot=(v)=>new T.Quaternion().setFromUnitVectors(up,v.clone().normalize());
    const seed=kind.length+kind.charCodeAt(0);
    const rand=k=>{const a=Math.sin(k*37.9+seed)*4407.183;return a-Math.floor(a);};
    const gold=0xd39b31,olive=0x415629;
    const greens=[0x3f662f,0x758343,0x365c31,0x2a5532,0x7e9d58,0x446537];
    const vtx=(v,c,light)=>{
      xyz.push(v.x,v.y,v.z);
      rgb.push(c.r*light,c.g*light,c.b*light);
    };
    const quad=(a,b,c,d)=>ids.push(a,b,c,a,c,d);
    function rings(p,profile,n,colour,orient=null,crimp=0){
      const c=new T.Color(),pos=vec();
      for(const [j,[r,h,t=1,col=colour]] of profile.entries()){
        const start=xyz.length/3;
        c.setHex(col);
        for(let k=0;k<n;k++){
          const ang=k*tau/n,cs=Math.cos(ang),sn=Math.sin(ang),peak=j===profile.length-1?crimp:0;
          pos.set(r*cs,h+peak*(Math.cos(ang*4)+.5*sn),-r*sn);
          if(orient)pos.applyQuaternion(orient);
          vtx(pos.add(p),c,t*(.92+.122*cs));
          if(!j)continue;
          const next=start+(k+1)%n,now=start+k;
          if(profile[j-1][0])ids.push(now-n,next-n,now);
          if(r)ids.push(now,next-n,next);
        }
      }
    }
    function stem(p,q,r,col=olive){
      const axis=q.clone().sub(p);
      rings(p,[[r,0,.68],[r*.78,axis.length(),1.12]],grade>1&&r>.004?5:3,col,rot(axis));
    }
    function blade(p,kind,theta,len,width,height,col,axis=null,slope=0){
      const s=leafSections[kind],c=new T.Color(col),cs=Math.cos(theta),sn=Math.sin(theta);
      const pos=vec(),leaf=kind==='leaf'||kind==='heart';
      // Split down the vein. Tapered endpoints are a single vertex instead
      // of a collapsed row. Only broad nearby leaves need all five samples.
      const coarse=!grade||grade===1&&len<.129;
      const slim=kind==='leaf'||kind==='lily'||kind==='ray';
      const broad=grade===2&&len>.235&&kind!=='ray';
      const narrow=kind==='leaf'&&len<.13||kind==='ray';
      const uRows=coarse?[0,3,6]:broad?[0,1,2,3,4,5,6]:grade===2&&!narrow?[0,2,4,6]:[0,3,6];
      let lo=0,cols=0;
      for(const u of uRows){
        const row=xyz.length/3;
        const b=u===0||u===6&&(coarse||slim)?[2]:broad?[0,1,2,3,4]:[0,2,4];
        for(const v of b){
          const index=3*(u*5+v);
          const d=s[index]*len*.001,w=s[index+1]*width*.001,z=s[index+2]*height*.001;
          pos.set(cs*d-sn*w,z+d*slope,-sn*d-cs*w);
          if(axis)pos.applyQuaternion(axis);
          const fade=(leaf?.426:.511)+u*.091;
          const light=fade*(leaf&&v===2?1.29:1+.144*sn+.051*(v-2));
          vtx(pos.add(p),c,light);
        }
        if(cols===1)for(let i=1;i<b.length;i++)ids.push(lo,row+i-1,row+i);
        else if(b.length===1)for(let i=1;i<cols;i++)ids.push(lo+i-1,row,lo+i);
        else for(let i=1;i<cols;i++)quad(lo+i-1,row+i-1,row+i,lo+i);
        lo=row;cols=b.length;
      }
    }
    function bud(p,r,col,axis){
      if(r<.014||grade<2){
        rings(p,[[0,-r*.367,.52],[r,r*.42],[0,r,1.236]],r<.014?4:5,col,axis);
        return;
      }
      rings(p,[[.28*r,-.283*r,.53],[.906*r,.243*r,.88],[r,.516*r],[.64*r,.849*r,1.19],
        [0,.92*r,1.21]],grade===2?9:6,col,axis);
    }
    function head(p,dir,style,r,col,j){
      const q=rot(dir);
      if(!grade){
        rings(p,[[0,0,.5],[r,r*.434],[0,r*.845,1.27]],5,col,q);
        return;
      }
      if(style==='rose'){
        const n=grade===2?4:2;
        for(let k=0;k<n;k++){
          const m=6-k,sc=(1-.187*k)*r;
          const off=p.clone().addScaledVector(dir,k*.076*r);
          for(let i=0;i<m;i++){
            const a=tau*i/m+1.42*k+j*2.19;
            blade(off,'rose',a,sc,sc*(1+.15*k),r*(.825+.08*k),col,q,.072*Math.cos(5*a));
          }
        }
        bud(p.clone().addScaledVector(dir,.771*r),.22*r,col,q);
      }else if(style==='orchid'){
        for(let i=0;i<5;i++)
          blade(p,'orchid',j*.46+tau*i/5,r,r*(i%2?1.73:1.24),r,col,q,i%2?.18:-.109);
        bud(p.clone().addScaledVector(dir,r*.18),.236*r,j%3?0x91255a:gold,q);
      }else if(style==='lily'){
        for(let i=0;i<6;i++){
          const a=i*tau/6+j*2.48;
          blade(p,'lily',a,r,1.382*r,r,col,q,i%2?.28:-.04);
          if(grade===2){
            const tip=vec(.267*r*Math.cos(a),.626*r,.267*r*Math.sin(a)).applyQuaternion(q).add(p);
            stem(p,tip,.014*r,0xb88842);bud(tip,.061*r,0x954a19,q);
          }
        }
      }else{
        const four=style==='spray',n=four?4:grade===2?19:10;
        for(let i=0;i<n;i++){
          const a=tau*i/n+j*.16;
          blade(p,four?'orchid':'ray',a,r,r*(four?1.261:1.32),r,col,q,(i%2?-.075:.122)+.069*Math.sin(a));
        }
        bud(p.clone().addScaledVector(dir,r*.082),r*.289,four?0xc47c16:0x976121,q);
      }
    }
    // All arrangements use the same point of origin, the bottom of the pot.
    // Each species is generated once per level and instanced at its sales bay.
    const fern=kind==='fern',large=kind==='palm'||kind==='heart';
    const plant=fern||large,orchid=kind==='orchid',spray=kind==='spray';
    const parcel=kind==='gift',small=kind==='posy',tree=kind==='holly';
    if(kind==='fir'){
      const pine=[0x1c4730,0x2f5533,0x335a36,0x3c633a,0x51734a];
      const reds=[0xb12924,0xcd9c52,0xfcdf94,0xfaead5,0x94232e];
      rings(vec(),[[0,.007,.42],[.137,.007,.55],[.161,.217],[.178,.221],[.178,.249],
        [.159,.251],[.152,.241,.61],[0,.241,.27]],grade?14:8,0x997459);
      stem(vec(0,.221,0),vec(0,1.738,0),.025,0x53402d);
      const layers=11;
      for(let i=0;i<layers;i++){
        const t=i/layers,y=.364+1.283*t,wide=(.463-.405*t)*(.956+.078*rand(i+6));
        if(grade<2){
          // Separate, overlapping whorls keep their serrated edges at a distance.
          const m=grade?18:9;
          for(let j=0;j<m;j++){
            const a=j*tau/m;
            const root=vec(0,y+.216,0);
            blade(root,'leaf',-a,wide,.966*wide,wide*.31,pine[(j+2*i)%5],null,-.213/wide);
          }
        }
        const n=9-i%3;
        for(let j=0;j<n;j++){
          const a=i*2.404+j*tau/n,cs=Math.cos(a),sn=Math.sin(a);
          const R=wide*(.941+.106*rand(i*7+j));
          const root=vec(0,y+.046,0),end=vec(cs*R,y+.074*rand(i*3+j),sn*R);
          if(grade===2){
            stem(root,end,.0085,pine[1]);
            for(let k=0;k<7;k++){
              const p=root.clone().lerp(end,k/7);
              const span=R*(.528-k*.051),offset=.681-.04*k;
              for(const side of [-1,1]){
                const angle=a+side*offset;
                const c=pine[(j+i+2*k)%pine.length];
                blade(p,'leaf',-angle,span,span*1.065,span*.43,c,null,.204+.368*rand(i+j+2*k));
                if(k===6||R<.145)continue;
                const tip=p.clone().add(vec(Math.cos(angle)*span*.53,span*.177,Math.sin(angle)*span*.53));
                blade(tip,'ray',-angle+side*.52,span*.705,span*1.404,span*.381,pine[(k+j+2)%5],null,.195);
              }
            }
          }
          if((i+j)%3===1&&grade){
            const drop=.041+.016*rand(j+2*i),len=drop*1.101;
            const base=end.clone().add(vec(0,-drop-len*.7,0));
            stem(end,base,.0029,0xd9c084);
            const c=reds[(3*i+j)%5];
            rings(base,[[0,-drop,.52],[drop*.84,-drop*.58,.686],[drop,0],[drop*.842,drop*.556,1.24],
              [.206*drop,drop,1.17],[.195*drop,drop*1.16,.91,0xd4b267],[0,drop*1.16,.92]],8,c);
          }
        }
        if(grade)for(let j=0;j<12;j++){
          const a=j*tau/12+i*.376;
          const p=vec(Math.cos(a)*wide,y+.063+.018*Math.cos(a*3),Math.sin(a)*wide);
          bud(p,.012,0xffe1a3,null);
        }
      }
      // A brass finial sits on the trunk, above the last tier.
      rings(vec(),[[.014,1.619],[.012,1.704],[.045,1.728],[.056,1.785],
        [.027,1.829],[.013,1.835],[0,1.939]],grade?12:6,0xd2a968);
    }else if(kind==='wreath'||kind==='vine'){
      const round=kind==='wreath',steps=round?(grade?32:19):grade?19:12;
      function path(t){
        return round?vec(.212*Math.sin(t*tau),.212*(Math.cos(t*tau)-1),0):
          vec(.049*Math.sin(t*7.8),-.692*t,.043*Math.sin(t*10.61));
      }
      for(let j=0;j<steps;j++){
        const t=j/steps,p=path(t),q=path(t+1/steps);
        stem(p,q,round?.014:.0033);
        const a=round?t*tau:(j%2?1.36:-1.36);
        const d=round?.038:.055;
        const ax=round?Math.cos(a):0,ay=round?-Math.sin(a):-1;
        for(let k=0;k<(round?3:1);k++){
          const side=round?k-1:Math.sign(a),cs=Math.cos(a),sn=Math.sin(a);
          const dir=vec(ax+.703*side*sn,ay+.703*side*cs,.283+.173*rand(j*7+k));
          const pt=q.clone().addScaledVector(dir,d*.573);
          stem(q,pt,.0019);
          const norm=rot(vec(0,0,1));
          const ang=Math.atan2(dir.y,dir.x);
          blade(pt,round?'leaf':'heart',ang,round?.069:.104,.089,.052,greens[(j+k)%6],norm,.042);
        }
        if(round&&j%2===0){
          const out=vec(0,0,1),c=j%6===2?0xafa067:0xbd2341;
          bud(p.clone().add(vec(0,0,.024)),j%4?.027:.034,c,rot(out));
        }
      }
      if(round){
        for(const side of [-1,1]){
          const base=vec(0,-.421,.046);
          blade(base,'orchid',side>0?-.084:3.216,.113,.14,.065,0xa51429,rot(vec(0,0,1)),.067);
          blade(base,'lily',-Math.PI*.5+side*.38,.164,.16,.039,0xb92235,rot(vec(0,0,1)),.063);
        }
        bud(vec(0,-.42,.069),.034,0xd9504c,rot(vec(0,0,1)));
      }
    }else if(kind==='vase'){
      rings(vec(),[[0,0,.45],[.051,0,.49],[.054,.014],[.073,.056],[.069,.093],
        [.04,.145],[.026,.151],[.026,.19],[.032,.192],[.031,.199,1.12,0xb59955],
        [.019,.199],[.018,.171,.59],[0,.122,.19]],grade===2?18:8,0xb4c8c2);
    }else{

    const h=large?.354:spray?.335:small?.173:orchid?.203:tree?.189:.25;
    const r=large?.166:spray?.147:small?.108:orchid?.143:tree?.156:.12;
    const pot=plant?0xb97750:parcel?0xe3d1b2:spray?0xeceaee:small?0x514f47:0xf9f0df;
    const n=grade===2?16:grade?10:6;
    rings(vec(),[[0,0,.4],[r*.675,0,.65],[r*.681,.022,.62],[r*.745,.027,.91],
      [r*.946,h-.049],[r,h-.044],[r,h-.012],[r*.938,h-.009,1.12],
      [r*.916,h-.025,.64],[0,h-.026,.53,plant?0x433b27:0x292f1b]],n,pot);
    if(grade){
      rings(vec(),[[r*.81,h*.452,.71],[r*.826,h*.51,1],[r*.841,h*.547,.86]],n,0xab8c5d);
    }
    if(plant){
      const count=large?14:17,ivy=kind==='heart';
      for(let j=0;j<count;j++){
        const a=j*2.39996,cs=Math.cos(a),sn=Math.sin(a),t=j/(count-1);
        const u=r*(.35+.475*t),start=vec(u*cs*.4,h-.04,u*sn*.4),
          pos=vec(u*cs,h+(large?.59:.147)*(1-t)+.021,u*sn);
        stem(start,pos,large?.005:.0028);
        const len=(large?.362:.249)*(.867+.212*rand(j));
        if(!fern){
          blade(pos,ivy?'heart':'leaf',-a,len,ivy?len:len*.925,.389,greens[j%6],null,1.133-1.399*t);
        }else{
          const tip=vec(cs*len,pos.y-.035,sn*len).add(vec(pos.x,0,pos.z));
          const mid=pos.clone().lerp(tip,.496);mid.y+=.071;
          stem(pos,mid,.0029);stem(mid,tip,.002);
          if(!grade)blade(pos,'leaf',-a,len,len*.846,.249,greens[j%6]);
          else for(let k=0;k<7;k++){
            const left=k%2===0?1:-1;
            const p=k<4?pos.clone().lerp(mid,k/4):mid.clone().lerp(tip,(k-4)/3);
            blade(p,'leaf',-a+left*.971,.116-.009*k,.09,.061,greens[(j+k)%6],null,.191);
          }
        }
      }
    }else if(orchid){
      for(let j=0;j<8;j++)blade(vec(0,h-.023,0),'leaf',j*2.39996,.219,.145,.335,greens[j%6],null,.2+j%3*.179);
      for(let k=0;k<3;k++){
        const a=.786+k*2.147;
        let p=vec(.042*Math.cos(a),h-.057,.042*Math.sin(a));
        const end=h+.421+.115*k;
        for(let l=0;l<7;l++){
          const t=l/6,rad=.047+.224*t;
          const y=end+.124*Math.sin(Math.PI*t)-.038*t;
          const v=vec(rad*Math.cos(a),y,rad*Math.sin(a));
          stem(p,v,.0031);p=v;
          if(l){
            const dir=vec(Math.cos(a+(l%2?.808:-.829)),.558-t,Math.sin(a+(l%2?.808:-.829))).normalize();
            const q=p.clone().addScaledVector(dir,.052);
            stem(p,q,.0026);
            const hue=k===2?0xb85b95:0xfff2f5;
            if(l<6)head(q,dir,'orchid',.0635,hue,l+2*k);else bud(q,.023,hue,rot(dir));
          }
        }
      }
    }else if(spray||tree){
      for(let j=0;j<8;j++){
        const a=2.39996*j,cs=Math.cos(a),sn=Math.sin(a);
        let p=vec(.042*cs,h-.044,.042*sn);
        const L=(tree?1.53:1.024)*(.754+.308*rand(j+4));
        for(let k=1;k<=7;k++){
          const u=(.033+.235*(1-j/9)*k/7),v=vec(cs*u,h+L*k/7,sn*u);
          stem(p,v,.0057-.00053*k,0x766037);p=v;
          if(k>1){
            const theta=a+(k%2?.777:-.868);
            const dir=vec(Math.cos(theta),.405,Math.sin(theta)).normalize();
            const out=v.clone().addScaledVector(dir,(tree?.218:.105)*(1.22-k/10));
            stem(v,out,.0032);
            if(tree){
              for(let i=0;i<7;i+=grade?1:2){
                const x=v.clone().lerp(out,i*.148);
                blade(x,'leaf',-theta+.71*(i%2?-1:1),.103,.112,.106,greens[(j+2*i)%6],null,.38);
              }
              if(k%2===0)bud(out,.026,j%2?0xc12824:0xb18a55,rot(dir));
            }else{
              for(let i=0;i<(grade?3:1);i++){
                const f=out.clone().lerp(v,i*.405);
                head(f,dir,'spray',.037+.007*rand(i+j),i%2?0xffc826:0xffdd5d,j+k+i);
                if(i===2)blade(f,'leaf',-theta,.078,.062,.049,greens[k%6]);
              }
            }
          }
        }
      }
    }else{
      const tulip=kind==='lily',daisy=kind==='daisy',cream=kind==='white';
      const tints=tulip?[0xfaeeeb,0xe8958d,0xffffdf]:daisy?[0xe89d21,0xffedbc,0xffc22c]:
        cream?[0xe2e8d0,0xfcf1da,0xf3f3e6]:parcel?[0xc95d86,0xffe3d7,0xded3ed]:
        small?[0xfedae4,0xf49fa9,0x9c405b]:[0xdb3347,0xba213e,0xf2787c];
      const n=small?8:parcel?11:13;
      for(let j=0;j<n;j++){
        const a=j*2.39996,cs=Math.cos(a),sn=Math.sin(a);
        const dist=Math.sqrt(j/n),u=(small?.117:.151)*dist;
        const p=vec(u*.4*cs,h-.046,u*.4*sn);
        const q=vec(u*cs,h+(small?.18:parcel?.379:.339)-dist*.144+.043*rand(j+3),u*sn);
        const dir=vec(cs*dist,.934+.129*rand(j),sn*dist).normalize();
        stem(p,q,.0032);
        for(let k=0;k<2;k++){
          const f=p.clone().lerp(q,.356+.268*k);
          blade(f,'leaf',-a+(k?.531:-.431),small?.098:.126,.151,.121,greens[(j+k)%6],null,.451);
        }
        head(q,dir,tulip?'lily':daisy||parcel&&j%4===0?'ray':'rose',small?.054:.066,tints[j%3],j);
      }
      if(parcel){
        rings(vec(),[[.084,h-.118,.76],[.126,h+.038,.94],[.217,h+.263,1.1]],20,0xc2a5a6,null,.054);
        rings(vec(),[[.119,h-.008],[.125,h+.014]],12,0x694652);
      }
    }
    }
    const geom=new T.BufferGeometry();
    geom.setIndex(ids);
    geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    const paint=Uint8Array.from(rgb,t=>Math.round(255*Math.min(1,t)));
    geom.setAttribute('color',new T.BufferAttribute(paint,3,true));
    geom.computeVertexNormals();geom.computeBoundingSphere();
    stemShapes.set(key,geom);
    return geom;
  }

  function cutFlowers(S,W,D){
    const T=K.THREE,pose=new T.Object3D(),tint=new T.Color(),lots=new Map();
    const [cx,cz]=P(...Lp(S,W*.5,D*.5));
    function plant(a,d,h,kind,size=1,seed=0){
      const [x,z]=P(...Lp(S,a,d));
      if(!lots.has(kind))lots.set(kind,[]);
      lots.get(kind).push([x-cx,h,z-cz,size,seed]);
      if(kind==='vine'||kind==='wreath')return;
      const r=.129*size;
      const v=(x,z)=>{const [a,b]=P(...Lp(S,x,z));return [a,FL+h+.003,b];};
      K.quad('gt_contact',[v(a-r,d-r),v(a-r,d+r),v(a+r,d+r),v(a+r,d-r)],[0,1,0],
        [[0,0],[0,1],[1,1],[1,0]]);
    }
    function finish(){
      const lod=new T.LOD();
      lod.position.set(cx,FL,cz);lod.name='화원 · 절화와 관엽';
      for(const grade of [2,1,0]){
        const g=new T.Group();
        for(const [kind,list] of lots){
          const m=new T.InstancedMesh(flowerShape(kind,grade),silkMat,list.length);
          m.name=kind;
          for(const [i,[x,y,z,size,seed]] of list.entries()){
            pose.position.set(x,y,z);
            pose.rotation.y=kind==='vine'||kind==='wreath'?FACE[outFace(S)]:seed*2.3911+i*.635;
            pose.scale.set(size,size*(1+.069*Math.sin(seed)),size);
            pose.updateMatrix();m.setMatrixAt(i,pose.matrix);
            tint.setHex([0xffffff,0xffedd7,0xece9f3,0xf6efe5,0xe8e3d9][i%5]);
            m.setColorAt(i,tint);
          }
          m.computeBoundingSphere();m.computeBoundingBox();g.add(m);
        }
        lod.addLevel(g,[11.261,5.251,0][grade],.095);
      }
      K.addMesh(lod);
    }
    return {plant,finish};
  }

  // The purchasable callas in C-105 sit in the vases on the two shelves.
  // Use the same counter width, item pitch and wall setback as prepareGotoStock.
  function callaDisplay(S,W,D,plant){
    const tint=0xe6d9b9,bronze=0x9a805a,edge=0x54504c;
    const box=(a,b,d,e,y,h,col)=>lbox(S,a,b,d,e,FL+y,h,col,{solid:false});
    const gate=Math.min(1,W*.4),w=(W-.21-gate)/2;
    for(let side=0;side<2;side++){
      const a=side?W-.105-w:.105,b=a+w;
      for(let row=0;row<2;row++){
        const y=row?1:.66,d=row?Math.min(3.65,D-.21)-.58:.2+S.recess[side];
        // A glazed neck hides only the base of each stalk.
        for(let j=0;j<4;j++){
          const x=a+w*(j+.5)/4;
          plant(x,d+.27,y,'vase',1,j);
          if(j<3)plant(x+w/8,d+.438,y,'posy',.47,j+4);
        }
        for(const u of [a+.025,b-.025])box(u-.011,u+.011,d-.021,d+.019,.031,y-.068,bronze);
        box(a,b,d-.018,d-.004,y-.036,.024,bronze);
        box(a,b,d-.024,d-.001,.026,.079,edge);
        const n=Math.floor(w/.051);
        for(let k=0;k<n;k++){
          const u=a+.025+k*(w-.05)/(n-1);
          box(u-.009,u+.009,d-.014,d-.001,.11,y-.166,tint);
        }
        curtainRun(S,a,d-.031,b,d-.031,y-.201,y+.004,1,true);
      }
      const c=(a+b)/2;
      lsign(S,'조화  ·  카라',c,S.recess[side]+.153,FL+.361,.515,.135,outFace(S),
        {bg:'#efebda',fg:'#555842',box:.025,pxPerM:194});
    }
    const x=W/2;
    box(x-.546,x+.546,D-.414,D-.096,.617,.032,bronze);
    for(const u of [x-.516,x+.516])box(u-.014,u+.014,D-.357,D-.148,.013,.609,edge);
    for(let j=0;j<5;j++){
      const [xx,zz]=P(...Lp(S,x-.369+.175*j,D-.239));
      const length=.58+j%3*.136;
      K.cyl({x:xx,z:zz,y:FL+.649,r:.069,h:length,seg:13,solid:false,mat:[0x9a8273,0xf3e0c7,0x98ada4][j%3]});
      K.cyl({x:xx,z:zz,y:FL+.649+length,r:.03,h:.002,seg:10,solid:false,mat:0x746043});
    }
    lsign(S,'꽃다발 포장',x,D-.051,FL+1.977,.912,.207,outFace(S),
      {bg:'#eddfc6',fg:'#645344',box:.015,pxPerM:197});
  }

  // The G13 passage starts at u = 350. The island leaves its last 1.8 m
  // for a flower shop facing east, directly opposite MAYO.
  function floralIsland(S){
    const {plant,finish}=cutFlowers(S,6,1.8);
    const green=0x31483b,bone=0xebe5d7,oak=0x916b4d,rail=0x715542;
    const box=(a,b,d,e,y,h,col,solid=false)=>lbox(S,a,b,d,e,FL+y,h,col,solid?undefined:{solid:false});
    // One collision volume under the entire stepped counter.
    lbox(S,.044,5.956,.078,1.683,FL,.906,0,{skip:['top','bottom','n','s','e','w']});
    box(.018,5.982,1.634,1.69,.014,2.699,bone);
    box(.028,5.972,.091,1.69,2.543,.087,bone);
    box(.023,5.977,-.028,.134,2.339,.39,green);
    box(.025,5.975,-.033,.139,2.333,.014,0xb99865);
    box(.075,5.925,.028,.068,2.313,.021,'gt_opal');
    for(const x of [.094,2.016,3.99,5.906]){
      box(x-.023,x+.023,1.526,1.628,.039,2.511,rail);
      box(x-.025,x+.025,.165,1.579,2.396,.157,rail);
    }
    for(const [i,name] of ['절화','꽃다발','화분'].entries()){
      const x=1+i*2;
      lsign(S,name,x,.168,FL+2.169,.489,.164,'+u',
        {bg:'#f9f2df',fg:'#364634',box:.026,pxPerM:200,twoSided:true});
      for(const t of [x-.18,x+.18])box(t-.006,t+.006,.169,.185,2.223,.32,0x8c806d);
    }
    for(let k=0;k<3;k++){
      const a=.046+k*1.981,b=a+1.94;
      for(let j=0;j<3;j++){
        const d=.103+j*.504,h=.159+j*.381+(k===1?.071:0);
        const shade=j===1?green:k===1?oak:bone;
        box(a,b,d,d+.485,.06,h-.06,shade);
        box(a+.015,b-.015,d+.036,d+.472,.011,.052,green);
        box(a-.009,b+.009,d-.014,d+.49,h-.027,.027,oak);
        const kinds=k===0?[['daisy','posy','rose'],['lily','white'],['orchid','spray']]:
          k===1?[['posy','gift'],['gift','white'],['rose','gift']]:
          [['fern','posy'],['heart','fern'],['palm','orchid']];
        const count=(k===2||j===2)?4:5;
        for(let t=0;t<count;t++){
          const x=a+(b-a)*(t+.5)/count;
          const type=kinds[j][(t+k*j)%kinds[j].length];
          const scale=(k===2?.732:j===2?.883:.82)+.073*Math.sin(6.51*t+3*k+j);
          plant(x,d+.252+.027*Math.sin(t),h,type,scale,k*9+j*5+t);
        }
        for(const x of [a+.024,b-.024])box(x-.021,x+.021,d-.011,d+.006,.062,h-.089,rail);
      }
    }
    for(let i=0;i<=6;i++){
      const x=.157+.946*i;
      if(i%2===0)plant(x,.132,2.433,'vine',.862,i);
      else {
        box(x-.007,x+.007,.774,.788,2.229,.31,rail);
        const [xx,z]=P(...Lp(S,x,.78));
        K.cyl({x:xx,z,y:FL+2.196,r:.121,h:.044,mat:green,seg:16,solid:false});
        K.cyl({x:xx,z,y:FL+2.183,r:.079,h:.017,mat:M.ledWarm,seg:16,solid:false});
      }
    }
    finish();
  }

  // Shallow shelves on the two long aisle walls face outwards, away from
  // the sales floor. Stop short of the corner column and leave the floor clear.
  function mayoWindow(S,side,W,D){
    const [u,v]=Lp(S,side?W:0,0);
    const wall={...S,fr:{pu:u,pv:v,au:1,av:0,du:0,dv:side?-1:1}};
    const outward=outFace(wall);
    const bronze=0xb79b6a,slate=0x282823,enamel=0xeaddc9,liner=0xd6c6ae;
    const box=(a,b,d,e,y,h,mat)=>lbox(wall,a,b,d,e,FL+y,h,mat,{solid:false});
    const {plant,finish}=cutFlowers(wall,D,.26),shop=crockery(wall,D,.26);
    box(.065,D-.065,-.081,-.054,.129,2.371,liner);
    box(.08,D-.08,-.12,-.083,.105,.057,bronze);
    box(.072,D-.072,-.142,-.082,.157,.452,slate);
    box(.076,D-.076,-.164,-.084,2.206,.297,slate);
    lsign(wall,'MAYO',D*.5,-.174,FL+2.351,1.165,.226,outward,{bg:'#282823',fg:'#f0e8dc',pxPerM:177});
    const step=(D-.18)/4;
    for(let j=0;j<=4;j++){
      const a=.09+j*step;
      box(a-.021,a+.021,-.241,-.076,.609,1.636,slate);
      box(a-.007,a+.007,-.246,-.233,.611,1.589,bronze);
      if(j===4)continue;
      const k=(j+side)%2;
      const start=a+.019,end=a+step-.019;
      box(start,end,-.108,-.083,.614,1.609,k?0xe5d8c2:enamel);
      box(start,end,-.246,-.074,.605,.043,slate);
      box(start,end,-.255,-.223,2.161,.064,slate);
      box(start+.012,end-.012,-.23,-.161,2.147,.016,'gt_opal');
      const c=(start+end)/2;
      if(k){
        box(c-.008,c+.008,-.192,-.107,2.004,.157,bronze);
        plant(c,-.188,2.021,'wreath',1.263,j);
        box(start,end,-.246,-.088,1.157,.03,slate);
        for(let i=0;i<3;i++)shop.set(['stack','jar','totem'][i],c+.263*(i-1),-.178,.65,.072,
          [0x7e6851,0xecebdb,0xd9a959][i],0,0,1.436);
      }else{
        for(let t=0;t<3;t++){
          const h=.649+t*.501;
          box(start,end,-.246,-.081,h+.474,.027,slate);
          box(start+.026,end-.026,-.218,-.174,h+.467,.009,'gt_opal');
          for(let m=0;m<4;m++){
            const x=start+(end-start)*(m+.5)*.25;
            shop.set(['totem','jar','stack','fan'][(m+t+j)%4],x,-.181,h,.071,
              [0x997858,0xe3d0a3,0x9e634d,0xf8f2e7,0x75968e][(m+t*2+j)%5],0,0,1.21+(m%2)*.361);
          }
        }
      }
    }
    shop.finish();finish();
  }

  function festiveShop(S,W,D,info){
    const mid=W*.5,mayo=S.line==='M',toys=S.uc<263,front=outFace(S);
    const {plant,finish}=cutFlowers(S,W,D),pots=crockery(S,W,D);
    const dark=0x302e2b,rail=0x97744c,oak=0x996c46,white=0xf6f2e6,cream=0xd0be9b;
    const tones=[0xf3ebd8,0xc49d59,0x8b5445,0xa6b0ad,0xddc9bd,0xceb68a];
    const box=(a,b,d,e,y,h,col,solid=false)=>lbox(S,a,b,d,e,FL+y,h,col,solid?undefined:{solid:false});
    const keep=(a,b,d,e,h)=>lbox(S,a,b,d,e,FL,h,0,{skip:['n','s','e','w','top','bottom']});
    function gift(a,d,y,w,k){
      const red=0x912c29,col=[red,cream,0x265445,0xa6b19a,0x8e483d][k%5];
      const band=k%3===1?red:0xeac77a,h=w*(.646+.23*(k%3));
      box(a-w*.5,a+w*.5,d-w*.435,d+w*.435,y,h,col);
      box(a-w*.519,a+w*.519,d-w*.45,d+w*.45,y+h-.033,.036,col);
      box(a-w*.081,a+w*.081,d-w*.457,d+w*.457,y,h+.005,band);
      box(a-w*.524,a+w*.524,d-w*.074,d+w*.074,y,h+.006,band);
      for(const i of [-1,1]){
        const x=a+i*.105*w;
        box(x-.068*w,x+.068*w,d-.017,d+.017,y+h+.005,.026,band);
      }
    }
    const berry=0xb73934,brass={tex:'metal',color:0xc79e48,gloss:.875};
    function bead(a,d,y,r,mat){
      const [x,z]=P(...Lp(S,a,d));
      K.dome({x,z,y:FL+y,rx:r,rz:r,ry:r,seg:10,rings:5,hemi:false,mat});
    }
    function roll(a,d,y,r,h,mat){
      const [x,z]=P(...Lp(S,a,d));
      K.cyl({x,z,y:FL+y,r,h,mat,solid:false,seg:12});
    }
    function baubles(a,d,y,k){
      const colour=k%2===0?berry:0x365442;
      box(a-.149,a+.149,d-.108,d+.104,y,.021,colour);
      box(a-.149,a+.149,d-.119,d-.108,y,.056,cream);
      box(a-.149,a+.149,d+.098,d+.109,y,.112,colour);
      for(const x of [a-.149,a+.138])box(x,x+.011,d-.108,d+.108,y,.086,colour);
      for(let i=0;i<3;i++)for(let j=0;j<2;j++){
        const x=a+.092*(i-1),z=d-.056+.102*j;
        bead(x,z,y+.065,.044,[brass,0xfff2de,colour][(i+j+k)%3]);
        roll(x,z,y+.107,.011,.012,brass);
      }
    }
    function candle(a,d,y,k){
      const colour=[0xfcf1d4,0xb93131,0xe9d298,0x6a8077][k%4];
      roll(a,d,y,.111,.009,brass);
      roll(a,d,y+.008,.079,.017,0x957751);
      roll(a,d,y+.025,.036,.064,brass);
      roll(a,d,y+.089,.091,.011,brass);
      roll(a,d,y+.099,.074,.169,colour);
      roll(a,d,y+.137,.075,.008,brass);
      roll(a,d,y+.182,.076,.056,white);
      roll(a,d,y+.266,.004,.014,dark);
      if(k%3)bead(a,d,y+.288,.014,M.ledWarm);
    }
    function brassFan(a,d,y,k){
      // Hammered brass and thin black posts on an ebonised base.
      box(a-.117,a+.117,d-.053,d+.053,y,.031,dark);
      box(a-.035,a+.035,d-.065,d-.051,y+.005,.021,brass);
      box(a-.007,a+.007,d-.007,d+.007,y+.027,.156,dark);
      const normal=[Math.sin(FACE[front]),0,Math.cos(FACE[front])];
      const p=(theta,r,delta)=>{
        const [x,z]=P(...Lp(S,a+Math.cos(theta)*r,d+delta));
        return [x,FL+y+.161+Math.sin(theta)*r,z];
      };
      for(let j=0;j<28;j++){
        const t=-.252+j*.136,lo=j%2?-.012:.012;
        const pts=[p(t,.012,lo*.3),p(t,.136,lo),p(t+.136,.136,-lo),p(t+.136,.012,-lo*.3)];
        const col=j%2?0x9a773a:0xe8c271;
        K.quad(col,pts,normal);K.quad(col,pts,normal.map(v=>-v));
      }
      bead(a,d-.016,y+.162,.023,brass);
    }
    function globe(a,d,y,k){
      roll(a,d,y,.106,.041,k%2?berry:0x3a5c44);
      roll(a,d,y+.037,.112,.014,brass);
      roll(a,d,y+.05,.103,.037,white);
      roll(a,d,y+.087,.079,.013,cream);
      // Two tiny figures made of packed snow, under a glass dome.
      for(const i of [-1,1]){
        const x=a+.039*i;
        bead(x,d,y+.125,.035,white);bead(x,d,y+.177,.024,white);
        roll(x,d,y+.145,.026,.011,berry);
        roll(x,d,y+.196,.029,.006,dark);
        roll(x,d,y+.201,.021,.024,dark);
        for(const sign of [-1,1])bead(x+.009*sign,d-.021,y+.181,.003,dark);
      }
      bead(a,d,y+.178,.126,{tex:'glass',color:0xb4ccce});
    }

    function dresser(a,b,d,e,levels,shade,seed){
      const span=b-a,m=Math.floor(span/.865);
      keep(a,b,d,e,.12+levels*.433);
      for(const u of [a+.014,b-.014])for(const v of [d+.019,e-.021])
        box(u-.014,u+.014,v-.014,v+.014,.018,.067+levels*.43,shade);
      for(let j=1;j<m;j++){
        const t=a+span*j/m;
        box(t-.011,t+.011,e-.037,e-.014,.033,.073+levels*.43,shade);
      }
      for(let k=0;k<=levels;k++){
        const y=.104+k*.43;
        box(a,b,d,e,y-.022,.022,shade);
        if(k===levels)continue;
        box(a+.043,b-.043,d+.094,d+.115,y+.401,.009,'gt_opal');
        const n=Math.max(1,Math.floor(span/.348));
        for(let j=0;j<n;j++){
          const x=a+span*(j+.5)/n,z=(d+e)*.5,r=(j+seed+3*k)%7;
          const h=.793+.136*(r%4);
          if(mayo&&r<5){
            const type=['totem','jar','stack','jar','fan'][(r+2*k)%5];
            const rad=type==='totem'?.095:type==='stack'?.107:.11+.013*(r%3);
            pots.set(type,x,z,y,rad,tones[(r+k)%6],0,0,h);
            const p=(u,v)=>{const [x,z]=P(...Lp(S,u,v));return [x,FL+y+.002,z];};
            const q=rad*1.03;
            K.quad('gt_contact',[p(x-q,z-q),p(x-q,z+q),p(x+q,z+q),p(x+q,z-q)],
              [0,1,0],[[0,0],[0,1],[1,1],[1,0]]);
          }
          else if(mayo&&r===6)brassFan(x,z,y,r);
          else if(!mayo&&r===1)globe(x,z,y,j+k);
          else if(!mayo&&r===2)candle(x,z,y,j+2*k);
          else if(!mayo&&r===3)baubles(x,z,y,j+k);
          else if(r===6)plant(x,z,y,'posy',.549,r);
          else gift(x,z,y,.259,k+j+seed);
        }
      }
      if(levels===2){
        const n=Math.floor(span/.342);
        for(let j=0;j<n;j++){
          const x=a+span*(j+.5)/n,z=(d+e)*.5,y=.964;
          if(mayo){if(j%2===0)brassFan(x,z,y,j);else pots.set('stack',x,z,y,.105,0xece5df);}
          else if(j%2===0)baubles(x,z,y,j+seed);
          else candle(x,z,y,j);
        }
      }
    }
    function fir(a,d,scale,k){
      const r=scale*.432;
      keep(a-r,a+r,d-r,d+r,1.29*scale);
      plant(a,d,.016,'fir',scale,k);
      for(let i=0;i<3;i++){
        const u=a+(i-1)*r*.534,z=d-.603*r;
        gift(u,z,.018,.126+.029*(i%2),k+i);
      }
    }
    const y=2.319;
    box(.089,W-.089,.116,.179,y,.041,rail);
    for(const x of [.146,mid,W-.146])box(x-.01,x+.01,.135,.155,y,.235,rail);
    const n=mayo?7:5;
    for(let j=0;j<n;j++){
      const x=.422+(W-.844)*j/(n-1);
      if(S.returns[1]&&x>W-.491||Math.abs(mid-x)<.547)continue;
      plant(x,.134,y+.019,'wreath',mayo?.733:.852,j);
    }
    if(mayo){
      for(const side of [0,1])mayoWindow(S,side,W,D);
      dresser(.116,1.782,.218,.611,5,dark,0);
      dresser(W-1.778,W-.118,.197,.596,5,dark,2);
      dresser(.142,W-1.598,D-.503,D-.107,5,white,3);
      dresser(1.079,mid-1.468,1.031,1.517,2,oak,1);
      dresser(mid+1.472,W-.986,1.031,1.517,2,white,3);
      fir(.537,1.195,.889,1);
      fir(W-.532,1.193,.849,3);
      box(W-1.39,W-.208,D-1.482,D-1.009,.011,.904,cream,true);
      box(W-1.405,W-.189,D-1.513,D-1.005,.89,.049,dark);
      box(W-.857,W-.626,D-1.369,D-1.214,.934,.035,rail);
      box(W-.759,W-.711,D-1.292,D-1.256,.949,.138,dark);
      box(W-.905,W-.561,D-1.301,D-1.273,1.067,.186,dark);
      box(W-.897,W-.569,D-1.304,D-1.299,1.076,.167,0x466065);
      lsign(S,'계산대',W-.806,D-1.53,FL+.638,.441,.156,front,
        {bg:'#36352e',fg:'#f5efdd',box:.02,pxPerM:194});
      const [x,z]=P(...Lp(S,W-.848,D-.634));
      K.person(x,FL,z,{rotY:FACE[front],shirt:0x455452,pants:0x413735});
    }else{
      const dx=S.returns[1]?.901:.618;
      fir(.634,.61,toys?1.035:.931,2);
      fir(W-dx,.582,toys?.826:.925,3);
      dresser(.087,W-.092,D-.516,D-.089,5,white,2);
      dresser(.129,mid-.536,1.224,1.649,2,toys?oak:dark,4);
      dresser(mid+.536,W-.128,1.218,1.66,2,toys?dark:oak,1);
    }
    pots.finish();finish();
  }

  function florist(S,W,D,info,buildStock){
    const {plant,finish}=cutFlowers(S,W,D),mid=W*.5,front=outFace(S);
    const sunny=S.num==='A-137',lace=S.num==='D-122',season=S.photo==='christmas';
    const myeong=S.num==='A-144',forest=S.num==='B-122',mare=S.num==='C-105';
    const ivory=0xe8dfcb,slate=0x3c433f,wood=0xa9805f,steel=0xb5b7b4;
    const box=(a,b,d,e,y,h,mat,solid=false)=>lbox(S,a,b,d,e,FL+y,h,mat,solid?undefined:{solid:false});
    const foot=(a,b,d,e,h)=>lbox(S,a,b,d,e,FL,h,0,{skip:['n','s','e','w','top','bottom']});
    const seed=Math.round(S.r*359);
    function line(a,b,d,h,kinds,step,scale,k=0){
      const n=Math.max(1,Math.floor((b-a)/step));
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,s=seed+j+k*5;
        const u=a+t*(b-a),v=d+.026*Math.cos(s);
        plant(u,v,h,kinds[(j+k)%kinds.length],scale*(1+.069*Math.cos(s*2.69)),s);
      }
    }
    function stand(a,b,d,e,h,shade){
      box(a,b,d,e,h-.04,.04,shade);
      box(a+.004,b-.004,d-.003,d+.014,h-.091,.053,shade);
      for(const x of [a+.04,b-.04])for(const z of [d+.038,e-.038])
        box(x-.02,x+.02,z-.02,z+.02,.019,h-.059,shade);
      if(h>.261)box(a+.017,b-.017,d+.017,e-.017,.103,.024,shade);
      foot(a,b,d,e,h);
    }
    // Front garlands are attached to the suspension rail and kept above
    // the pots. The middle of the entrance stays clear up to the fascia.
    if(!mare&&!myeong){
      const rail=.152;
      box(.108,W-.108,rail-.018,rail+.018,2.409,.026,steel);
      for(const a of [.123,W-.123])box(a-.01,a+.01,rail-.015,rail+.015,2.41,.168,steel);
      for(const k of [0,1]){
        const from=k?W-.393:.393,u=from+(S.returns[k]?(k?-.297:.297):0);
        const wreath=(season||lace)&&(k===1||season);
        plant(u,rail,2.414,wreath?'wreath':'vine',wreath?.92:.774,k);
      }
      if(lace||season||sunny){
        const n=Math.floor((W-.45)/.422);
        for(let i=0;i<n;i++){
          const a=.276+i*(W-.552)/(n-1),depth=.32;
          if(S.returns[Number(a>mid)]&&(a<.46||a>W-.46))continue;
          const drop=.205+.079*Math.cos(i*3.943);
          box(a-.006,a+.006,depth-.006,depth+.006,2.522-drop,drop+.066,0x6a635b);
          const [x,z]=P(...Lp(S,a,depth));
          K.cyl({x,z,y:FL+2.469-drop,r:.025,h:.059,seg:8,mat:0x9d865d,solid:false});
          K.dome({x,z,y:FL+2.443-drop,rx:.038,ry:.049,rz:.038,seg:9,rings:5,hemi:false,mat:M.ledWarm});
        }
      }
      if(lace){
        box(.124,W-.127,.43,.464,2.367,.024,wood);
        for(const a of [.137,W-.14])box(a-.009,a+.009,.435,.452,2.389,.187,steel);
        curtainRun(S,.129,.439,W-.128,.439,2.101,2.367,0,true);
        for(const x of [.084,W-.084]){
          curtainRun(S,x,.496,x,D-.125,.39,2.319,2,true);
          box(x-.016,x+.016,.443,D-.103,2.31,.028,wood);
        }
      }
    }

    if(myeong||forest){
      directoryInterior(S,info,W,D,buildStock);
      for(const side of [0,1]){
        const a=side?mid+.564:S.returns[0]?.499:.126;
        const b=side?W-(S.returns[1]?.503:.128):mid-.566;
        if(myeong){
          const top=side?.548:.279;
          stand(a,b,.119,1.026,top,side?0xe3d5c4:ivory);
          line(a,b,.322,top,side?['posy','white']:['gift','posy'],.351,.833,1);
          line(a,b,.786,top,side?['gift','rose']:['lily','daisy'],.361,.906,3);
        }else{
          foot(a,b,.115,.841,.58);
          plant((a+b)*.5,.319,.016,side?'heart':'palm',side?.785:.982,seed);
          plant((a+b)*.5,.711,.017,'orchid',.945,seed+2);
        }
      }
      finish();return;
    }
    if(mare&&buildStock){
      buildStock();
      callaDisplay(S,W,D,plant);
      for(const side of [0,1]){
        const a=side?mid+.507:.127,b=side?W-.121:mid-.505;
        const start=S.recess[side]+.754,end=D-.812;
        const a0=side?W-.459:.137;
        stand(a0,a0+.345,start+.074,end,.38,wood);
        const n=Math.max(1,Math.floor((end-start)/.416));
        for(let i=0;i<n;i++)plant(a0+.172,start+(end-start)*(i+.5)/n,.38,i%2?'lily':'orchid',.833,i);
        box(a,b,D-.444,D-.106,1.708,.037,ivory);
        for(const t of [a+.051,b-.051])box(t-.017,t+.017,D-.219,D-.181,1,.755,steel);
        line(a,b,D-.269,1.745,['posy','white'],.316,.627,side);
      }
      finish();return;
    }
    const back=D-.948;
    for(let i=0;i<2;i++){
      const d=back+i*.433,h=i?.969:.541;
      stand(.103,W-.103,d,d+.418,h,season?wood:ivory);
      line(.142,W-.142,d+.219,h,i?['orchid','heart','lily']:['white','gift','daisy','rose'],.461,i?.872:.93,i+1);
    }
    for(let side=0;side<=1;side++){
      const left=side?.554+mid:S.returns[0]?.488:.108;
      const right=side?W-(S.returns[1]?.488:.108):mid-.554;
      const width=right-left,start=width<.52?S.returns[side]+.05:.079;
      const a=width<.52&&!side?.126:left,b=width<.52&&side?W-.126:right;
      const trees=season&&side===1;
      const waterfall=lace&&side===0;
      const kinds=waterfall?['white','orchid','posy']:side?['rose','posy','daisy','gift']:['gift','lily','white'];
      for(let i=0;i<3;i++){
        const d=start+i*.43,h=.137+.266*i+(side?.077:0);
        if(trees&&i===0){
          foot(a,b,d,d+.41,.76);
          plant((a+b)/2,d+.198,.017,'holly',1.078,seed+2);
        }else{
          stand(a,b,d,d+.417,h,i%2?wood:side?ivory:slate);
          const spray=sunny&&!side&&i===1;
          line(a,b,d+.208,h,spray?['spray']:kinds,spray?.612:.408,spray?1.196:.861,i);
        }
      }
      const d=start+1.341,e=back-.058;
      if(e-d<.312)continue;
      const edge=side?W-.392:.392;
      stand(edge-.275,edge+.275,d,e,.247,slate);
      const types=side?['palm','orchid','fern','heart']:['spray','palm','white','orchid'];
      const count=Math.max(1,Math.floor((e-d)/.557));
      for(let k=0;k<count;k++){
        const z=d+(e-d)*(k+.5)/count;
        plant(edge,z,.247,types[(k+seed)%types.length],.894,k+1);
      }
      const bridge=1.798;
      box(edge-.184,edge+.184,d,e,bridge-.033,.033,wood);
      for(const z of [d+.052,e-.052]){
        const x=side?W-.258:.258;
        box(x-.016,x+.016,z-.017,z+.017,bridge,.776,steel);
      }
      for(let i=0;i<count;i++)plant(edge,d+(e-d)*(i+.5)/count,bridge,i%2?'posy':'fern',.673,i);
    }
    finish();
  }

  function decorPieces(S){
    const opt={solid:false};
    const gold={color:0xbc914c,tex:'metal',gloss:.72};
    const brass=0x98734b,pewter=0x504741;
    const colours=[0x7f3e39,0x776452,0xe6dcc1,0xb1c6c4,0xd9a37a,0x475e5a,0xe2c4a9];
    const box=(a,b,d,e,y,h,mat,solid=false)=>
      lbox(S,a,b,d,e,FL+y,h,mat,solid?undefined:opt);
    const cyl=(a,d,y,h,r,mat,seg=12)=>{
      const [x,z]=P(...Lp(S,a,d));
      K.cyl({x,z,y:FL+y,r,h,mat,seg,solid:false});
    };
    const bead=(a,d,y,r,h,mat)=>{
      const [x,z]=P(...Lp(S,a,d));
      K.dome({x,z,y:FL+y,rx:r,rz:r,ry:h,seg:9,rings:5,hemi:false,mat});
    };
    const vase=(a,d,y,size,k)=>{
      const colour=colours[k%7],u=size;
      cyl(a,d,y,.056*u,.064*u,brass);
      bead(a,d,y+.116*u,.102*u,.114*u,colour);
      cyl(a,d,y+.162*u,.089*u,.061*u,colour);
      cyl(a,d,y+.246*u,.013*u,.066*u,gold);
      cyl(a,d,y+.259*u,.004*u,.046*u,pewter);
    };
    // A fluted glass shade with folded edging, solder ribs and hanging beads.
    const lamp=(a,d,y,scale,amber)=>{
      const r=.202*scale,limb=(h,hh,R,m)=>cyl(a,d,y+h*scale,hh*scale,R*scale,m,16);
      limb(0,.029,.137,pewter);limb(.028,.008,.128,gold);
      bead(a,d,y+.067*scale,.097*scale,.058*scale,brass);
      limb(.102,.432,.016,gold);limb(.149,.162,.022,pewter);
      for(const h of [.14,.29,.318])limb(h,.022,.034,brass);
      bead(a,d,y+.409*scale,.066*scale,.08*scale,'gt_opal');
      const point=(t,f,k)=>{
        const [x,z]=P(...Lp(S,a+r*f*Math.cos(t),d+r*f*Math.sin(t)));
        return [x,FL+y+k*scale,z];
      };
      for(let j=0;j<28;j++){
        const gap=2*Math.PI/28;
        const t=j*gap,end=t+gap,f=j%2?.976:1,fl=j%2?1:.976;
        const A=point(t,f,j%2?.398:.372),B=point(end,fl,j%2?.372:.398);
        const C=point(end,.793,.538),E=point(t,.793,.538);
        const n=[Math.cos(t+gap/2)*.916,.4,Math.sin(t+gap/2)*.916];
        const m=amber&&j%3?'gt_honey':'gt_opal';
        K.quad(m,[A,B,C,E],n);
        K.quad(m,[E,C,point(end,.233,.609),point(t,.233,.609)],n);
        K.quad(brass,[A,B,point(end,fl+.002,j%2?.384:.41),point(t,f+.002,j%2?.41:.384)],n);
        if(j%2===0){
          K.quad(brass,[point(t,f+.008,.384),point(t+.018,f+.008,.384),
            point(t+.018,.803,.539),point(t,.803,.539)],n);
          bead(a+Math.cos(t)*r,d+Math.sin(t)*r,y+.359*scale,.011*scale,.019*scale,gold);
        }
      }
      limb(.598,.024,.049,pewter);
      bead(a,d,y+.632*scale,.02*scale,.025*scale,gold);
    };
    return {gold,brass,pewter,colours,box,cyl,bead,vase,lamp};
  }

  // One atlas for enamel clock dials, botanical prints and framed landscapes.
  // Allocate at the first visit to a gallery, outside the entrance loading pass.
  let artLoaded=false;
  function artPrints(){
    if(artLoaded)return;
    artLoaded=true;
    tx('gt_applied_art',1024,1024,[1,1],(g,w,h,r)=>{
      const full=Math.PI*2;
      function oval(x,y,a,b,t,c){
        g.beginPath();g.ellipse(x,y,a,b,t,0,full);g.fillStyle=c;g.fill();
      }
      function rule(x,y,u,v,b,c){
        g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=b;g.strokeStyle=c;g.stroke();
      }
      const inks=['#443627','#73583f','#c19b47','#3a4942'];
      for(let j=0;j<16;j++){
        g.save();g.translate(128+(j%4)*256,128+Math.floor(j/4)*256);
        g.beginPath();g.rect(-128,-128,256,256);g.clip();
        const ink=inks[j%4];
        g.fillStyle=['#efe4c8','#fcf7ec','#314943','#efebe6'][j%4];g.fillRect(-129,-129,258,258);
        if(j<4){
          const col=j===2?'#dec37b':ink;
          for(const [k,c] of [[120,col],[118,'#cbb27c'],[114,ink],[113,j===2?'#234648':'#f5e9d2']])
            oval(0,0,k,k,0,c);
          for(let i=0;i<60;i++){
            g.save();g.rotate(full*i/60);
            rule(0,-109,0,i%5?-105:-97,i%5?1.25:4,col);g.restore();
          }
          g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;
          g.font=j===1?'bold 20px Georgia':'bold 22px serif';
          const latin=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'];
          for(let i=0;i<12;i++){
            const phi=i*full/12;
            if(j!==2||!(i%3))g.fillText(j===1?latin[i]:String(i||12),83*Math.sin(phi),-83*Math.cos(phi)+2);
          }
          for(const [t,len,width] of [[1.73+.07*j,57,7],[.178-.04*j,88,4],[.48+.035*j,96,1.4]]){
            g.save();g.rotate(t*full);rule(0,10,0,-len,width,width<2?'#ac4725':col);g.restore();
          }
          oval(0,0,7,7,0,col);oval(0,0,3,3,0,'#ffdf7c');
        }else if(j%3===1){
          const sky=g.createLinearGradient(0,-121,0,95);
          sky.addColorStop(0,j<8?'#95bfc6':'#92a5b7');sky.addColorStop(.49,'#f1e7d2');
          sky.addColorStop(1,'#ffefcc');g.fillStyle=sky;g.fillRect(-128,-128,256,256);
          oval(63,-56,23,23,0,'#f5ad6e');
          for(let f=0;f<4;f++){
            g.beginPath();g.moveTo(-129,129);
            let noise=0;
            for(let i=-129;i<131;i+=2){
              noise=noise*.93+5*(r()-.5);
              g.lineTo(i,noise+f*21-33+Math.sin(i*.041+f*13+j)*14+26*Math.cos(i*.025+f*3));
            }
            g.lineTo(129,129);g.fillStyle=['#a3b6b0','#6c908c','#4c6c6d','#37554f'][f];g.fill();
          }
          g.fillStyle='#93afb1';g.fillRect(-128,55,256,74);
          for(let i=0;i<193;i++){
            const x=r()*256-128,y=r()*71+56;
            rule(x-4,y,x+r()*22,y+1,2,Math.abs(x-60)<20?'#f2d79b86':'#e7e7d453');
          }
          for(let t=0;t<3;t++){
            const x=53*t-76,y=69+27*r();
            rule(x,y,x,y-34,2,'#564339');rule(x-15,y,x+18,y,4,'#564339');
            g.fillStyle=t===2?'#b95235':'#fff1d7';g.beginPath();g.moveTo(x+2,y-32);
            g.lineTo(x+13,y-4);g.lineTo(x+1,y-4);g.fill();
          }
        }else{
          const yellow=j%3===2;
          if(yellow){g.fillStyle=j%2?'#b5d0b7':'#198f8b';g.fillRect(-128,-128,256,256);}
          for(let i=0;i<28;i++){
            const a=i*.81+j,x=112*Math.sin(a),y=86*Math.cos(a);
            rule(0,129,x,y,2,'#4a6a3b');
            oval(x,y,14+r()*26,9+r()*6,a,inks[i%2+2]);
          }
          for(let i=0;i<7;i++){
            const a=2.285*i,x=33*Math.sqrt(i)*Math.cos(a),y=39*Math.sqrt(i)*Math.sin(a)-15;
            const q=i?15+r()*17:43;
            for(let k=0;k<21;k++){
              const t=k*full/21;
              oval(x+.75*q*Math.cos(t),y+.75*q*Math.sin(t),q*(.45+.17*r()),q*.21,t,
                yellow?['#f4b908','#e48e1d','#fce156'][k%3]:['#d26954','#efbb8f','#f5e2d4'][k%3]);
            }
            oval(x,y,q*.59,q*.59,0,yellow?'#5c4123':'#d9a23a');
            for(let k=0;k<60;k++){
              const z=Math.sqrt(r())*q*.52;
              oval(x+z*Math.cos(k),y+z*Math.sin(k),1.3,1.3,0,'#ffdb6299');
            }
          }
        }
        if(j>=4)for(let i=0;i<933;i++)oval(r()*256-128,r()*256-128,r()*5,1.3,r()*3,i%2?'#fff1cf29':'#664b2021');
        g.restore();
      }
    });
  }

  // Framed samples have different margins and a paper finish. Wall prints
  // share a second 4×4 atlas, allocated with the first picture-frame store.
  let galleryLoaded=false;
  function gallerySamples(){
    if(galleryLoaded)return;
    galleryLoaded=true;
    tx('gt_framed_print',1024,1024,[1,1],(g,W,H,r)=>{
      const tau=Math.PI*2;
      const palette=['#43605e','#b05431','#242733','#c89d40','#6c808d','#f4c552','#55312a','#c78063'];
      function disc(x,y,w,h,t,c){
        g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,t,0,tau);g.fill();
      }
      for(let i=0;i<16;i++){
        g.save();g.translate((i%4)*256,(i>>2)*256);
        g.beginPath();g.rect(0,0,256,256);g.clip();
        g.fillStyle=['#f6f0dd','#faf4ea','#eee5da','#eee9d5'][i%4];g.fillRect(0,0,256,256);
        const ink=palette[(i+2)%8],ochre=palette[i%8],paper='#f9f3e7';
        if(i<4){
          // Blank mount board, size and a small placeholder silhouette.
          g.textAlign='center';g.fillStyle='#625b53';g.font='13px Georgia';
          g.fillText('액자',128,43);
          g.strokeStyle='#ada79f';g.lineWidth=1;g.strokeRect(69,61,118,133);
          if(i!==1){
            disc(128,104,24,28,0,ink);disc(128,156,50,27,0,ink);
            g.fillStyle=ink;g.fillRect(78,156,100,25);g.fillRect(115,113,26,39);
          }
          g.fillStyle='#59534e';g.font='15px Georgia';
          g.fillText(['10 × 15','13 × 18','15 × 20','20 × 25'][i],128,222);
        }else if(i<8){
          // Ink ridges, branches and white sky.
          disc(169-26*(i%3),66,24,24,0,ochre);
          for(let k=0;k<5;k++){
            g.beginPath();g.moveTo(-8,264);
            let drift=0;
            for(let x=-8;x<265;x++){
              drift=drift*.96+3.2*(r()-.5);
              const y=94+33*k+32*Math.sin(x*.03+i+2*k)+drift;
              g.lineTo(x,y);
            }
            g.lineTo(264,264);g.fillStyle=['#cad0c6','#a2b5b1','#7e9492','#567471','#304b4f'][k];g.fill();
          }
          for(let j=0;j<38;j++){
            const x=256*r(),y=199+42*Math.sin(x*.031+i+8)+21*r();
            g.fillStyle=ink;g.fillRect(x,y,1.6,45);
            for(let k=0;k<6;k++)disc(x,y+5*k,3+k*1.26,4,-.7+r(),ink);
          }
        }else if(i<12){
          // Small still lives of citrus and ceramic vessels.
          g.fillStyle=ink;g.fillRect(0,164,256,92);
          disc(130,194,104,9,0,'#31262755');
          const x=96+(i%2)*64;
          disc(x,139,51,57,0,ochre);
          g.fillStyle=ochre;g.fillRect(x-22,57,44,64);disc(x,58,22,5,0,'#4e453d');
          for(let j=0;j<7;j++){
            const u=x-56+108*r(),v=14+37*r();
            g.strokeStyle='#47513c';g.beginPath();g.moveTo(x,58);g.lineTo(u,v);g.stroke();
            disc(u,v,6,16,-1+r()*2,j%2?'#738449':'#365241');
          }
          for(let j=0;j<3;j++){
            const u=59+(i%2?0:83)+j*29,v=172+14*r();
            disc(u,v,18,17,.1,'#faad28');disc(u-6,v-9,8,4,-.35,'#ffdb71');
          }
        }else{
          // Screen-printed discs and an offset line engraving.
          g.fillStyle=ochre;g.fillRect(26,24,205,208);
          disc(154,91,78,78,0,ink);disc(98,168,66,66,0,paper);
          for(let j=0;j<19;j++){
            g.beginPath();g.arc(71,142,38+4*j,.7,tau-.65);
            g.strokeStyle=j%2?ink:'#cba460';g.lineWidth=1.6;g.stroke();
          }
        }
        for(let j=0;j<1086;j++)disc(r()*256,r()*256,r()*2.9,.756,.65,j%2?'#fff6e526':'#55453716');
        g.restore();
      }
    });
  }

  // Half pairs made from Blender lasts. Each band follows the sole, the
  // vamp and the collar up to the foot opening. Samples are in millimetres.
  const lasts={
    trainer:{
      rows:[
        [[0,0,-136],[24,0,-128],[36,0,-110],[40,0,-75],[39,0,-39],[44,0,-9],[51,0,27],[52,0,61],[46,0,92],[34,3,116],[12,5,132],[-8,6,135],[-27,5,129],[-44,2,111],[-52,0,84],[-52,0,42],[-41,0,6],[-33,0,-33],[-34,0,-77],[-30,0,-111],[-20,0,-129]],
        [[0,8,-139],[25,8,-131],[39,8,-113],[43,7,-77],[42,7,-40],[47,6,-9],[54,5,27],[55,5,63],[49,5,95],[36,8,119],[12,10,135],[-8,11,138],[-29,10,132],[-47,7,114],[-55,5,86],[-55,5,43],[-44,6,6],[-35,7,-34],[-36,8,-79],[-32,8,-114],[-21,8,-132]],
        [[0,29,-138],[25,29,-130],[38,29,-112],[42,27,-76],[41,24,-40],[46,21,-9],[53,19,27],[54,19,62],[48,19,94],[35,22,118],[12,24,134],[-8,25,137],[-28,24,131],[-46,21,113],[-54,19,85],[-54,19,43],[-43,20,6],[-34,23,-34],[-35,27,-78],[-31,29,-113],[-21,29,-131]],
        [[0,33,-137],[25,33,-129],[38,33,-111],[42,31,-75],[41,28,-40],[46,25,-9],[53,23,27],[54,23,62],[48,23,93],[35,26,117],[12,28,133],[-8,29,136],[-28,28,130],[-46,25,112],[-54,23,84],[-54,23,43],[-43,24,6],[-34,27,-34],[-35,31,-77],[-31,33,-112],[-21,33,-130]],
        [[0,65,-129],[24,65,-122],[37,65,-105],[41,63,-71],[40,60,-37],[44,57,-8],[51,55,25],[52,46,58],[46,41,88],[34,44,110],[12,46,125],[-8,47,128],[-27,46,122],[-44,43,106],[-52,41,79],[-52,51,40],[-42,56,6],[-33,59,-32],[-34,63,-73],[-30,65,-106],[-20,65,-122]],
        [[0,94,-124],[19,94,-119],[30,94,-107],[36,92,-84],[38,87,-59],[41,84,-36],[45,72,-10],[44,58,14],[37,48,36],[26,51,53],[9,53,63],[-7,54,64],[-22,53,59],[-36,50,45],[-44,49,25],[-46,66,-3],[-40,82,-29],[-34,87,-57],[-32,92,-85],[-26,94,-107],[-16,94,-119]],
        [[0,105,-116],[13,103,-113],[23,100,-104],[31,94,-88],[35,89,-70],[38,86,-51],[38,86,-30],[35,89,-11],[29,95,5],[19,101,17],[7,105,24],[-6,105,25],[-18,102,20],[-28,95,8],[-35,88,-7],[-39,84,-28],[-37,85,-48],[-34,89,-69],[-29,94,-88],[-22,100,-104],[-12,103,-113]],
        [[0,107,-112],[11,105,-109],[20,101,-102],[28,95,-91],[34,89,-76],[36,86,-59],[35,89,-42],[31,97,-27],[24,105,-13],[16,113,-4],[5,117,1],[-5,117,1],[-16,113,-4],[-24,105,-13],[-31,97,-26],[-35,89,-42],[-36,86,-59],[-34,89,-76],[-28,95,-91],[-20,101,-102],[-11,105,-109]],
      ],extra:[
        [24,1,[[-23,98,17],[-16,106,17],[-8,109,18],[0,110,19],[8,108,20],[16,102,21],[23,91,21]]],
        [24,1,[[-23,81,32],[-16,91,32],[-8,98,31],[0,100,30],[8,99,29],[16,92,28],[23,84,28]]],
        [24,1,[[-23,74,39],[-16,81,39],[-8,86,40],[0,85,41],[8,83,42],[16,75,43],[23,68,43]]],
        [24,1,[[-23,59,54],[-16,65,54],[-8,70,53],[0,71,52],[8,71,51],[16,65,50],[23,60,50]]],
        [24,1,[[-23,55,61],[-16,55,61],[-8,58,62],[0,56,63],[8,55,64],[16,54,65],[23,52,65]]],
        [29,3,[[-26,96,12],[-26,90,18],[-26,83,24],[-26,77,30],[-26,72,36],[-26,66,42],[-26,60,48],[-26,54,54],[-26,53,60],[-26,52,66],[-26,52,72]]],
        [29,3,[[26,94,12],[26,88,18],[26,82,24],[26,76,30],[26,70,36],[26,63,42],[26,57,48],[26,52,54],[26,51,60],[26,51,66],[26,50,72]]],
        [17,0,[[0,29,-140],[25,29,-132],[39,29,-114],[43,27,-77],[42,24,-41],[47,21,-9],[54,19,27],[55,19,63],[49,19,96],[36,22,120],[12,24,136],[-8,25,139],[-28,24,133],[-47,21,115],[-55,19,86],[-55,19,44],[-44,20,6],[-35,23,-35],[-36,27,-79],[-32,29,-115],[-21,29,-133],[0,29,-140]]],
        [36,1,[[47,25,-9],[45,57,-8],[46,72,-10],[36,89,-11]]],
        [36,1,[[-44,24,6],[-43,56,6],[-41,82,-29],[-38,85,-48]]],
      ],cy:-55,lift:0},
    court:{
      rows:[
        [[0,0,-136],[23,0,-128],[35,0,-110],[39,0,-75],[38,0,-39],[43,0,-9],[49,0,27],[50,0,61],[45,0,92],[32,3,116],[11,5,132],[-7,6,135],[-26,5,129],[-43,2,111],[-50,0,84],[-50,0,42],[-40,0,6],[-32,0,-33],[-32,0,-77],[-29,0,-111],[-19,0,-129]],
        [[0,6,-139],[25,6,-131],[37,6,-113],[41,6,-77],[40,5,-40],[45,5,-9],[52,5,27],[53,5,63],[47,5,95],[34,8,119],[12,10,135],[-8,11,138],[-28,10,132],[-45,7,114],[-53,5,86],[-53,5,43],[-42,5,6],[-33,5,-34],[-34,6,-79],[-30,6,-114],[-21,6,-132]],
        [[0,21,-138],[24,21,-130],[37,21,-112],[41,20,-76],[40,19,-40],[44,19,-9],[51,18,27],[52,18,62],[46,18,94],[34,21,118],[12,23,134],[-8,24,137],[-27,23,131],[-44,20,113],[-52,18,85],[-52,18,43],[-42,18,6],[-33,19,-34],[-34,20,-78],[-30,21,-113],[-20,21,-131]],
        [[0,25,-137],[24,25,-129],[36,25,-111],[40,24,-75],[39,23,-40],[44,23,-9],[51,22,27],[52,22,62],[46,22,93],[34,25,117],[11,27,133],[-8,28,136],[-27,27,130],[-44,24,112],[-52,22,84],[-52,22,43],[-41,22,6],[-33,23,-34],[-34,24,-77],[-30,25,-112],[-20,25,-130]],
        [[0,57,-129],[23,57,-122],[35,57,-105],[39,56,-71],[38,55,-37],[43,55,-8],[50,54,25],[50,45,58],[45,40,88],[33,43,110],[11,45,125],[-7,46,128],[-26,45,122],[-43,42,106],[-50,40,79],[-50,50,40],[-40,54,6],[-32,55,-32],[-33,56,-73],[-29,57,-106],[-20,57,-122]],
        [[0,86,-126],[18,86,-120],[29,86,-108],[34,82,-84],[36,75,-59],[40,70,-35],[43,71,-9],[42,57,17],[36,47,39],[25,50,56],[9,52,66],[-7,53,68],[-22,52,62],[-35,49,48],[-42,48,27],[-44,65,-1],[-38,70,-28],[-32,75,-56],[-31,82,-85],[-25,86,-108],[-16,86,-121]],
        [[0,98,-119],[13,96,-115],[22,91,-106],[29,84,-89],[33,76,-70],[36,72,-49],[36,75,-28],[34,80,-8],[27,88,10],[18,96,23],[6,100,30],[-6,100,30],[-17,97,25],[-27,88,13],[-34,79,-4],[-37,74,-25],[-35,72,-47],[-32,76,-68],[-28,84,-89],[-21,91,-106],[-12,96,-115]],
        [[0,101,-115],[10,99,-112],[19,92,-104],[27,84,-92],[32,77,-76],[34,72,-58],[33,76,-39],[29,86,-22],[23,97,-8],[15,107,3],[5,111,8],[-5,111,8],[-15,107,3],[-23,97,-8],[-29,86,-22],[-33,76,-39],[-34,72,-58],[-32,77,-76],[-27,84,-92],[-19,92,-104],[-10,99,-112]],
      ],extra:[
        [24,1,[[-23,94,17],[-16,103,17],[-8,106,18],[0,108,19],[8,106,20],[16,100,21],[23,89,21]]],
        [24,1,[[-23,80,32],[-16,92,32],[-8,99,31],[0,102,30],[8,101,29],[16,94,28],[23,84,28]]],
        [24,1,[[-23,74,39],[-16,83,39],[-8,88,40],[0,87,41],[8,85,42],[16,77,43],[23,69,43]]],
        [24,1,[[-23,60,54],[-16,67,54],[-8,73,53],[0,73,52],[8,74,51],[16,67,50],[23,61,50]]],
        [24,1,[[-23,54,61],[-16,58,61],[-8,61,62],[0,60,63],[8,57,64],[16,53,65],[23,51,65]]],
        [29,3,[[-26,91,12],[-26,86,18],[-26,81,24],[-26,76,30],[-26,71,36],[-26,66,42],[-26,60,48],[-26,55,54],[-26,52,60],[-26,51,66],[-26,51,72]]],
        [29,3,[[26,90,12],[26,85,18],[26,80,24],[26,75,30],[26,69,36],[26,63,42],[26,57,48],[26,51,54],[26,50,60],[26,50,66],[26,49,72]]],
        [17,0,[[0,21,-140],[24,21,-132],[38,21,-114],[42,20,-77],[41,19,-41],[45,19,-9],[52,18,27],[53,18,63],[47,18,96],[35,21,120],[12,23,136],[-8,24,139],[-27,23,133],[-45,20,115],[-53,18,86],[-53,18,44],[-43,18,6],[-34,19,-35],[-35,20,-79],[-31,21,-115],[-20,21,-133],[0,21,-140]]],
        [36,3,[[45,23,-9],[44,55,-8],[44,71,-9],[35,80,-8]]],
        [36,3,[[-42,22,6],[-41,54,6],[-39,70,-28],[-36,72,-47]]],
      ],cy:-53,lift:0},
    loafer:{
      rows:[
        [[0,6,-136],[23,6,-128],[35,6,-110],[39,6,-75],[38,5,-39],[42,3,-9],[49,0,27],[50,0,61],[44,0,92],[32,3,116],[11,5,132],[-7,6,135],[-26,5,129],[-42,2,111],[-50,0,84],[-50,0,42],[-39,1,6],[-31,4,-33],[-32,6,-77],[-28,6,-111],[-19,6,-129]],
        [[0,11,-139],[24,11,-131],[37,11,-113],[41,10,-77],[40,9,-40],[45,6,-9],[52,3,27],[53,3,63],[47,3,95],[34,6,119],[12,8,135],[-8,9,138],[-27,8,132],[-45,5,114],[-53,3,86],[-53,3,43],[-42,4,6],[-33,8,-34],[-34,10,-79],[-30,11,-114],[-20,11,-132]],
        [[0,23,-138],[24,23,-130],[36,23,-112],[40,22,-76],[39,19,-40],[44,15,-9],[51,11,27],[52,11,62],[46,11,94],[33,14,118],[11,16,134],[-8,17,137],[-27,16,131],[-44,13,113],[-52,11,85],[-52,11,43],[-41,13,6],[-33,18,-34],[-33,22,-78],[-30,23,-113],[-20,23,-131]],
        [[0,27,-137],[24,27,-129],[36,27,-111],[40,26,-75],[39,23,-40],[44,19,-9],[50,15,27],[51,15,62],[46,15,93],[33,18,117],[11,20,133],[-8,21,136],[-27,20,130],[-44,17,112],[-51,15,84],[-51,15,43],[-41,17,6],[-32,22,-34],[-33,26,-77],[-29,27,-112],[-20,27,-130]],
        [[0,59,-129],[23,59,-122],[35,59,-105],[39,58,-71],[38,55,-37],[43,51,-8],[49,47,25],[50,38,58],[44,33,88],[32,36,110],[11,38,125],[-7,39,128],[-26,38,122],[-43,35,106],[-50,33,79],[-50,43,40],[-40,49,6],[-31,54,-32],[-32,58,-73],[-29,59,-106],[-19,59,-122]],
        [[0,84,-127],[18,82,-121],[28,78,-108],[34,72,-84],[35,67,-58],[39,64,-33],[42,64,-5],[41,50,21],[35,40,45],[25,43,62],[9,45,73],[-6,46,74],[-21,45,68],[-34,42,54],[-41,41,32],[-43,58,2],[-37,64,-26],[-32,67,-55],[-30,72,-85],[-25,78,-109],[-15,82,-122]],
        [[0,86,-121],[12,84,-117],[22,80,-106],[28,74,-88],[32,69,-67],[35,66,-46],[36,68,-22],[33,71,-1],[27,76,18],[18,82,32],[6,84,40],[-5,85,40],[-17,82,34],[-26,76,22],[-33,70,3],[-36,67,-20],[-34,66,-43],[-31,69,-66],[-27,74,-89],[-21,80,-106],[-12,84,-117]],
        [[0,86,-117],[10,84,-114],[19,80,-105],[26,74,-91],[31,69,-73],[33,66,-53],[32,69,-33],[29,76,-14],[22,84,3],[14,91,14],[5,94,20],[-5,94,20],[-14,91,14],[-22,84,3],[-29,76,-13],[-32,69,-33],[-33,66,-53],[-31,69,-73],[-26,74,-91],[-19,80,-105],[-10,84,-114]],
      ],extra:[
        [16,3,[[42,65,-5],[41,51,21],[35,41,45],[25,44,62],[9,46,73],[-6,47,74],[-21,46,68],[-34,43,54],[-41,42,32],[-43,59,2]]],
        [19,3,[[-32,55,41],[-24,65,41],[-16,77,41],[-8,83,41],[0,85,41],[8,83,41],[16,75,41],[24,65,41],[32,50,41]]],
        [19,3,[[-32,53,44],[-24,62,44],[-16,74,44],[-8,80,44],[0,81,44],[8,79,44],[16,72,44],[24,62,44],[32,48,44]]],
        [19,3,[[-32,51,47],[-24,60,47],[-16,71,47],[-8,76,47],[0,78,47],[8,76,47],[16,69,47],[24,60,47],[32,45,47]]],
        [19,3,[[-32,49,50],[-24,58,50],[-16,67,50],[-8,73,50],[0,74,50],[8,73,50],[16,66,50],[24,57,50],[32,42,50]]],
        [19,3,[[-32,46,53],[-24,55,53],[-16,64,53],[-8,69,53],[0,71,53],[8,69,53],[16,62,53],[24,54,53],[32,42,53]]],
        [19,3,[[-32,44,56],[-24,53,56],[-16,61,56],[-8,66,56],[0,67,56],[8,66,56],[16,59,56],[24,52,56],[32,42,56]]],
        [20,0,[[-14,72,49],[0,78,49],[14,71,49]]],
      ],cy:-48,lift:6},
    boot:{
      rows:[
        [[0,9,-136],[23,9,-128],[35,9,-110],[39,9,-75],[38,7,-39],[43,4,-9],[49,0,27],[50,0,61],[45,0,92],[33,3,116],[11,5,132],[-7,6,135],[-26,5,129],[-43,2,111],[-50,0,84],[-50,0,42],[-40,2,6],[-32,6,-33],[-33,9,-77],[-29,9,-111],[-20,9,-129]],
        [[0,16,-139],[25,16,-131],[38,16,-113],[42,15,-77],[41,13,-40],[46,9,-9],[52,4,27],[53,4,63],[47,4,95],[35,7,119],[12,9,135],[-8,10,138],[-28,9,132],[-46,6,114],[-53,4,86],[-53,4,43],[-43,7,6],[-34,11,-34],[-35,15,-79],[-31,16,-114],[-21,16,-132]],
        [[0,33,-138],[24,33,-130],[37,33,-112],[41,31,-76],[40,27,-40],[45,22,-9],[52,16,27],[52,16,62],[47,16,94],[34,19,118],[12,21,134],[-8,22,137],[-27,21,131],[-45,18,113],[-52,16,85],[-52,16,43],[-42,19,6],[-33,25,-34],[-34,31,-78],[-30,33,-113],[-20,33,-131]],
        [[0,37,-137],[24,37,-129],[37,37,-111],[40,35,-75],[40,31,-40],[44,26,-9],[51,20,27],[52,20,62],[46,20,93],[34,23,117],[12,25,133],[-8,26,136],[-27,25,130],[-44,22,112],[-52,20,84],[-52,20,43],[-41,23,6],[-33,29,-34],[-34,35,-77],[-30,37,-112],[-20,37,-130]],
        [[0,69,-129],[23,69,-122],[36,69,-105],[39,67,-71],[39,63,-37],[43,58,-8],[50,52,25],[51,43,58],[45,38,88],[33,41,110],[11,43,125],[-8,44,128],[-26,43,122],[-43,40,106],[-51,38,79],[-51,48,40],[-40,55,6],[-32,61,-32],[-33,67,-73],[-29,69,-106],[-20,69,-122]],
        [[0,119,-133],[19,119,-128],[31,119,-115],[37,117,-92],[39,113,-68],[43,108,-44],[46,90,-18],[45,76,7],[38,66,29],[27,69,45],[9,71,55],[-7,72,56],[-23,71,51],[-37,68,37],[-45,67,17],[-47,84,-11],[-41,102,-37],[-35,111,-65],[-33,117,-93],[-27,119,-116],[-17,119,-128]],
        [[0,126,-132],[12,126,-130],[24,126,-122],[33,126,-109],[39,126,-93],[42,126,-75],[41,126,-56],[36,126,-39],[28,126,-24],[18,126,-14],[6,126,-8],[-6,126,-8],[-18,126,-14],[-28,126,-24],[-36,126,-39],[-41,126,-56],[-42,126,-75],[-39,126,-93],[-33,126,-109],[-24,126,-122],[-12,126,-130]],
        [[0,202,-128],[12,200,-125],[23,196,-118],[32,189,-106],[38,183,-91],[41,180,-74],[40,181,-57],[36,186,-41],[28,189,-27],[18,192,-18],[6,194,-13],[-6,194,-13],[-18,192,-18],[-28,189,-27],[-36,186,-41],[-40,181,-57],[-41,180,-74],[-38,183,-91],[-32,189,-106],[-23,196,-118],[-12,200,-125]],
      ],extra:[
        [22,3,[[44,58,-8],[44,108,-44],[43,126,-75],[42,180,-74]]],
        [13,3,[[0,33,-140],[24,33,-132],[38,33,-114],[42,31,-77],[41,27,-41],[46,22,-9],[53,16,27],[53,16,63],[48,16,96],[35,19,120],[12,21,136],[-8,22,139],[-27,21,133],[-46,18,115],[-53,16,87],[-53,16,44],[-43,19,6],[-34,25,-35],[-35,31,-79],[-31,33,-115],[-20,33,-133],[0,33,-140]]],
      ],cy:-70,lift:9},
    pump:{
      rows:[
        [[0,58,-136],[22,58,-128],[33,58,-110],[36,57,-75],[35,45,-39],[40,26,-9],[46,1,27],[46,0,61],[35,0,92],[23,3,116],[8,5,132],[-5,6,135],[-18,5,129],[-31,2,111],[-42,0,84],[-47,0,42],[-37,14,6],[-29,42,-33],[-30,58,-77],[-27,58,-111],[-18,58,-129]],
        [[0,61,-139],[23,61,-131],[35,61,-113],[38,60,-77],[37,47,-40],[42,28,-9],[48,3,27],[49,2,63],[38,2,95],[25,5,119],[8,7,135],[-6,8,138],[-20,7,132],[-33,4,114],[-44,2,86],[-49,2,43],[-39,16,6],[-31,44,-34],[-32,61,-79],[-28,61,-114],[-19,61,-132]],
        [[0,68,-138],[22,68,-130],[34,68,-112],[38,66,-76],[37,53,-40],[41,33,-9],[48,7,27],[48,6,62],[37,6,94],[24,9,118],[8,11,134],[-6,12,137],[-19,11,131],[-32,8,113],[-43,6,85],[-48,6,43],[-39,20,6],[-31,50,-34],[-31,67,-78],[-28,68,-113],[-19,68,-131]],
        [[0,72,-137],[22,72,-129],[34,72,-111],[37,70,-75],[37,57,-40],[41,37,-9],[47,11,27],[48,10,62],[37,10,93],[24,13,117],[8,15,133],[-5,16,136],[-19,15,130],[-32,12,112],[-43,10,84],[-48,10,43],[-38,24,6],[-30,54,-34],[-31,71,-77],[-28,72,-112],[-19,72,-130]],
        [[0,99,-129],[22,99,-122],[33,96,-105],[36,82,-71],[36,65,-37],[40,46,-8],[46,35,25],[46,33,58],[36,28,88],[23,31,110],[8,33,125],[-5,34,128],[-19,33,122],[-31,30,106],[-42,28,79],[-47,35,40],[-37,46,6],[-30,65,-32],[-30,82,-73],[-27,96,-106],[-18,99,-122]],
        [[0,102,-129],[16,102,-123],[27,99,-108],[32,85,-82],[33,68,-53],[37,49,-24],[40,38,7],[39,38,36],[30,35,62],[19,38,81],[7,38,93],[-5,38,94],[-17,38,87],[-27,37,71],[-36,36,47],[-40,38,14],[-35,49,-18],[-30,68,-50],[-28,85,-83],[-23,99,-109],[-14,102,-123]],
        [[0,105,-124],[12,105,-119],[20,102,-107],[27,89,-85],[30,72,-60],[33,53,-33],[33,41,-4],[31,41,22],[24,41,45],[15,41,62],[5,41,71],[-5,41,72],[-15,41,64],[-23,41,48],[-30,41,26],[-34,41,-2],[-32,53,-30],[-29,72,-59],[-26,89,-86],[-19,102,-107],[-11,105,-119]],
        [[0,106,-121],[9,106,-117],[17,103,-105],[24,89,-87],[29,72,-64],[31,53,-38],[30,42,-11],[27,42,14],[21,42,35],[13,42,50],[5,42,58],[-5,42,58],[-13,42,50],[-21,42,35],[-27,42,14],[-30,42,-11],[-31,53,-38],[-29,72,-64],[-24,89,-87],[-17,103,-105],[-9,106,-117]],
      ],extra:[
        [16,3,[[0,107,-121],[9,107,-117],[17,104,-105],[24,90,-87],[29,73,-64],[31,54,-38],[30,43,-11],[27,43,14],[21,43,35],[13,43,50],[5,43,58],[-5,43,58],[-13,43,50],[-21,43,35],[-27,43,14],[-30,43,-11],[-31,54,-38],[-29,73,-64],[-24,90,-87],[-17,104,-105],[-9,107,-117],[0,107,-121]]],
      ],cy:-31,lift:58},
    clog:{
      rows:[
        [[0,0,-136],[27,0,-128],[41,0,-110],[46,0,-75],[44,0,-39],[50,0,-9],[57,0,27],[59,0,61],[52,0,92],[38,3,116],[13,5,132],[-9,6,135],[-30,5,129],[-50,2,111],[-59,0,84],[-59,0,42],[-47,0,6],[-37,0,-33],[-38,0,-77],[-34,0,-111],[-23,0,-129]],
        [[0,9,-139],[29,9,-131],[44,9,-113],[48,8,-77],[47,8,-40],[53,8,-9],[61,7,27],[62,7,63],[55,7,95],[40,10,119],[14,12,135],[-9,13,138],[-32,12,132],[-53,9,114],[-62,7,86],[-62,7,43],[-49,7,6],[-39,8,-34],[-40,8,-79],[-36,9,-114],[-24,9,-132]],
        [[0,31,-138],[28,31,-130],[43,31,-112],[47,30,-76],[46,28,-40],[52,27,-9],[60,26,27],[61,26,62],[54,26,94],[40,29,118],[14,31,134],[-9,32,137],[-32,31,131],[-52,28,113],[-61,26,85],[-61,26,43],[-49,26,6],[-38,28,-34],[-40,30,-78],[-35,31,-113],[-24,31,-131]],
        [[0,35,-137],[28,35,-129],[43,35,-111],[47,34,-75],[46,32,-40],[52,31,-9],[59,30,27],[60,30,62],[54,30,93],[39,33,117],[13,35,133],[-9,36,136],[-31,35,130],[-52,32,112],[-60,30,84],[-60,30,43],[-48,30,6],[-38,32,-34],[-39,34,-77],[-35,35,-112],[-24,35,-130]],
        [[0,39,-129],[27,39,-122],[41,39,-105],[46,39,-71],[45,39,-37],[50,49,-8],[58,61,25],[59,53,58],[52,48,88],[38,51,110],[13,53,125],[-9,54,128],[-31,53,122],[-50,50,106],[-59,48,79],[-59,58,40],[-47,49,6],[-37,39,-32],[-38,39,-73],[-34,39,-106],[-23,39,-122]],
        [[0,42,-134],[21,42,-128],[34,42,-115],[41,42,-90],[43,42,-62],[47,52,-36],[51,64,-7],[50,65,20],[43,55,44],[30,58,62],[10,60,73],[-8,61,75],[-26,60,68],[-41,57,53],[-50,56,31],[-52,64,0],[-46,52,-29],[-39,42,-60],[-37,42,-91],[-30,42,-115],[-19,42,-129]],
        [[0,45,-131],[15,45,-127],[27,45,-116],[35,45,-97],[40,45,-75],[44,55,-51],[44,68,-26],[41,77,-3],[33,83,18],[22,86,32],[8,87,41],[-7,87,41],[-21,87,35],[-33,84,21],[-41,76,1],[-45,68,-23],[-43,55,-48],[-39,45,-74],[-34,45,-97],[-26,45,-116],[-14,45,-127]],
        [[0,46,-130],[12,46,-127],[24,46,-117],[33,46,-101],[39,46,-82],[42,56,-60],[41,68,-37],[36,80,-16],[29,90,2],[18,93,14],[6,93,21],[-6,93,21],[-18,93,14],[-29,90,2],[-36,80,-16],[-41,68,-37],[-42,56,-60],[-39,46,-82],[-33,46,-101],[-24,46,-117],[-12,46,-127]],
      ],extra:[
        [43,0,[[-31,73,44],[-29,73,46]]],
        [43,0,[[29,70,44],[31,70,46]]],
        [43,0,[[-31,60,65],[-29,60,67]]],
        [43,0,[[-11,69,65],[-9,69,67]]],
        [43,0,[[9,67,65],[11,67,67]]],
        [43,0,[[29,59,65],[31,59,67]]],
        [43,0,[[-31,59,84],[-29,59,86]]],
        [43,0,[[-11,61,84],[-9,61,86]]],
        [43,0,[[9,60,84],[11,60,86]]],
        [43,0,[[29,57,84],[31,57,86]]],
        [43,0,[[-31,57,100],[-29,57,102]]],
        [43,0,[[-11,59,100],[-9,59,102]]],
        [43,0,[[9,58,100],[11,58,102]]],
        [43,0,[[29,55,100],[31,55,102]]],
        [18,1,[[0,31,-140],[28,31,-132],[44,31,-113],[48,30,-77],[47,28,-40],[53,27,-9],[61,26,27],[62,26,63],[55,26,95],[40,29,119],[14,31,136],[-9,32,139],[-32,31,133],[-53,28,114],[-62,26,86],[-62,26,44],[-50,26,6],[-38,28,-34],[-40,30,-79],[-35,31,-114],[-24,31,-133],[0,31,-140]]],
      ],cy:-54,lift:0},
  };
  const shoesByLast=new Map();
  const leather=new K.THREE.MeshPhongMaterial({vertexColors:true,shininess:31,specular:0x373533});
  // Only leather takes the instance colour. The sole, piping, laces and
  // insole retain their own colours, in the same instanced draw.
  leather.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',
      '#include <color_vertex>\n vColor.rgb=mix(color.rgb,vColor.rgb,uv.x);');
  };
  leather.customProgramCacheKey=()=> 'gt-footwear-1';
  function lastShape(style,pair,grade){
    const key=style+'-'+Number(pair)+'-'+grade;
    if(shoesByLast.has(key))return shoesByLast.get(key);
    const T=K.THREE,points=[],colours=[],tint=[],indices=[];
    const {rows,extra,lift,cy}=lasts[style];
    const dark=0x2d2825,cream=0xf7f2e2,tan=0xbe865b;
    const pale=style==='court'||style==='trainer';
    const white=0xffffff,ink=new T.Color(),v=new T.Vector3();
    const ringCount=rows[0].length,edges=grade===2?Array.from({length:ringCount},(_,i)=>i):
      grade?[0,1,2,4,6,7,8,10,12,13,14,15,16,18,19,20]:[0,2,5,7,8,10,12,14,16,18,19];
    const add=(pos,colour,w=0,k=1)=>{
      points.push(pos.x*.001,pos.y*.001,pos.z*.001);
      ink.setHex(colour);colours.push(ink.r*k,ink.g*k,ink.b*k);tint.push(w,0);
    };
    for(let m=0;m<(pair?2:1);m++){
      const flip=m?-1:1;
      const theta=pair?flip*-.061:0,cs=Math.cos(theta),sn=Math.sin(theta);
      function position(x,y,z){
        return new T.Vector3(x*flip*cs+z*sn+(pair?-flip*68:0),y,z*cs-x*flip*sn);
      }
      const tri=(a,b,c)=>m?indices.push(a,c,b):indices.push(a,b,c);
      function connect(a,b,n){
        for(let i=0;i<n;i++){
          const j=(i+1)%n;
          tri(a+i,b+i,b+j);tri(a+i,b+j,a+j);
        }
      }
      function cap(start,n,below){
        for(let i=1;i<n-1;i++){
          if(below)tri(start,start+i,start+i+1);
          else tri(start,start+i+1,start+i);
        }
      }
      const n=edges.length;
      function band(row,col,weight,light,kind=0){
        const start=points.length/3;
        for(const i of edges){
          let [x,y,z]=rows[row][i];
          if(kind){x*=.876;z=cy+(z-cy)*.907;y-=kind===1?2:style==='boot'?23:18;}
          v.copy(position(x,y,z));
          add(v,col,weight,light*(1+.042*Math.sin(i*3.11)));
        }
        return start;
      }
      const b0=band(0,dark,0,.746);
      cap(b0,n,true);
      let prev=b0;
      if(grade){
        const welt=band(1,dark,0,.932);
        connect(prev,welt,n);prev=welt;
      }
      const sole=band(2,pale?cream:style==='clog'?white:dark,style==='clog'?.96:0,1.074);
      connect(prev,sole,n);
      prev=band(2,white,1,.461);
      for(const j of grade===2?[3,4,5,6,7]:grade||style==='boot'?[4,5,7]:[4,7]){
        const next=band(j,white,1,[0,0,0,.761,.923,1,1.043,.94][j]);
        connect(prev,next,n);prev=next;
      }
      if(grade){
        const rim=band(7,tan,.43,.935,1);
        connect(prev,rim,n);prev=rim;
      }
      const base=band(7,0x543427,0,.746,2);
      connect(prev,base,n);cap(base,n,false);
      if(lift){
        const r=style==='pump'?16:31,a=points.length/3;
        for(const h of [0,lift+6])for(let j=0;j<8;j++){
          const ang=Math.PI*.25*j,w=r*(h?1.32:1);
          add(position(w*Math.sin(ang),h,-104-w*.844*Math.cos(ang)),dark,0,h?1.114:.673);
        }
        connect(a,a+8,8);cap(a,8,true);cap(a+8,8,false);
      }
      if(grade===2)for(const [radius,idx,path] of extra){
        let prev=-1;
        let triad;
        for(let j=0;j<path.length;j++){
          const p=position(...path[j]);
          const vector=position(...path[Math.min(path.length-1,j+1)]).sub(position(...path[Math.max(j-1,0)])).normalize();
          const norm=triad||new T.Vector3(0,1,0);
          const x=new T.Vector3().crossVectors(vector,norm).normalize();
          const y=new T.Vector3().crossVectors(x,vector).normalize();triad=y;
          const start=points.length/3;
          for(let a=0;a<4;a++){
            const t=a*Math.PI*.5;
            v.copy(p).addScaledVector(x,flip*Math.cos(t)*radius*.1).addScaledVector(y,Math.sin(t)*radius*.1);
            add(v,[dark,cream,0x635546,tan][idx],0,.967+.121*Math.sin(t));
          }
          if(j)connect(prev,start,4);
          prev=start;
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colours,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(tint,2));
    g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
    shoesByLast.set(key,g);
    return g;
  }

  function shoeRack(S,W,D){
    const T=K.THREE,rows=new Map();
    const [cx,cz]=P(...Lp(S,W*.5,D*.5));
    const col=new T.Color(),pose=new T.Object3D();
    function put(style,a,d,y,turn,size,colour,pair){
      const key=style+(pair?'2':'1');
      if(!rows.has(key))rows.set(key,{style,pair,lots:[]});
      const [x,z]=P(...Lp(S,a,d));
      rows.get(key).lots.push([x-cx,z-cz,y,turn,size,colour]);
      const w=(pair?.148:.083)*size,f=.166*size;
      const c=Math.cos(turn),s=Math.sin(turn);
      const p=(u,h)=>[x+c*u+s*h,FL+y+.002,z-s*u+c*h];
      K.quad('gt_contact',[p(-w,-f),p(-w,f),p(w,f),p(w,-f)],[0,1,0],[[0,0],[0,1],[1,1],[1,0]]);
    }
    function finish(){
      if(!rows.size)return;
      const lod=new T.LOD();
      lod.name='고투몰 · 신발장';lod.position.set(cx,FL,cz);
      for(const grade of [2,1,0]){
        const group=new T.Group();
        for(const {style,pair,lots} of rows.values()){
          const m=new T.InstancedMesh(lastShape(style,pair,grade),leather,lots.length);
          for(const [i,[x,z,y,turn,size,colour]] of lots.entries()){
            pose.position.set(x,y,z);pose.rotation.y=turn;
            pose.scale.setScalar(size);pose.updateMatrix();
            m.setMatrixAt(i,pose.matrix);m.setColorAt(i,col.setHex(colour));
          }
          m.computeBoundingSphere();m.computeBoundingBox();group.add(m);
        }
        lod.addLevel(group,[9.1,4.91,0][grade],.091);
      }
      K.addMesh(lod);
    }
    return {put,finish};
  }

  // C-005 keeps the front tables low, B-018 has open boxes to the ceiling,
  // B-035 favours boots and B-064 has a yellow clearance header.
  function shoeShop(S,W,D,stock){
    const {box,brass}=decorPieces(S),{put,finish}=shoeRack(S,W,D);
    const seed=Math.abs(Math.round(S.uc*139)),mid=W*.5,id=S.num;
    const high=id==='B-035',root=id==='B-018',discount=id==='B-016';
    const pale=id==='C-005',photo=S.line==='D'&&S.uc>=138&&S.uc<=155;
    const front=outFace(S),theta=FACE[front];
    const neutral=0xede8df,oak=0xc49a73,black=0x302f2d;
    const shell=root?0x342f2a:high?0x414549:photo?oak:0xe6e1d5;
    const edge=discount?0xcd6a36:high?0x4e4844:root?0x292627:photo?0x825b35:0x978775;
    const wax=[0xf0e7d3,0x544f49,0x2b2523,0x835c42,0x2d3949,0xd3bda6,0xebe5dd,
      0x242633,0xb67f64,0xcdbdb2,0xefefee,0x5c4243,0x937359,0x362527,0x424742];
    const palettes=[['trainer','court','loafer','clog'],['pump','loafer','boot','court'],
      ['loafer','pump','boot','trainer'],['court','trainer','clog','boot']];
    const range=high?['boot','loafer','boot','trainer']:discount?palettes[0]:root?palettes[2]:palettes[seed%4];
    const slots=stockRecess(S,W);
    const block=(a,b,d,e,h)=>lbox(S,a,b,d,e,FL,h,0,{skip:['n','s','e','w','top','bottom']});
    function carton(a,b,d,e,y,h,k,side=0){
      const base=root?(k%6?0xe5dece:0x51453b):[0xaea89d,0xd2b698,0x514d47,0xd4cabc,0xc98265][k%5];
      const white=k%3?0xf8f3e8:0xe5d7c1;
      box(a+.004,b-.004,d+.004,e-.004,y,h-.024,base);
      box(a,b,d,e,y+h-.025,.025,base);
      if(side){
        const x=side===1?b:a,t=side===1?1:-1;
        box(x-.005*t,x+.003*t,d+.027,d+.13,y+.029,.051,white);
        box(x+.003*t,x+.004*t,d+.047,d+.096,y+.063,.006,black);
      }else{
        box(a+.019,a+.119,d-.001,d+.008,y+.022,.054,white);
        box(a+.028,a+.094,d-.003,d-.001,y+.053,.009,black);
        box(b-.052,b-.023,d-.001,d+.004,y+.048,.018,0x514743);
      }
    }
    function styles(a,b,d,e,y,k,pair=false){
      const turn=e-d>b-a?((a+b)*.5<mid?FACE['+u']:FACE['-u']):theta;
      const side=e-d>b-a,gap=pair?.308:.186;
      const n=Math.max(1,Math.floor((side?e-d:b-a)/gap));
      const step=(side?e-d:b-a)/n;
      for(let i=0;i<n;i++){
        const t=(i+.5)/n,j=k+Math.floor(i/2),type=range[j%range.length];
        const x=side?(a+b)/2:a+(b-a)*t,z=side?d+(e-d)*t:(d+e)/2;
        const offset=(i%3-1)*(pair?.087:.224);
        const size=Math.min(1.066,step/(pair?.301:.167),(side?b-a:e-d)/.326)*(.939+.081*Math.sin(j*31)**2);
        put(type,x,z,y,turn+offset,size,wax[(k+i*3+seed)%wax.length],pair);
      }
    }
    // A short tier of shoeboxes sits below each lit shelf.
    function cases(a,b,d,e,h,side=0){
      const len=side?e-d:b-a,n=Math.max(1,Math.floor(len/.221)),w=len/n;
      for(let i=0;i<n;i++){
        const x=side?a:a+i*w,z=side?d+w*i:d;
        for(let j=0;j<h;j++)carton(x,side?b:x+w-.005,z,side?z+w-.005:e,.039+.126*j,.125,i+side+j+seed,side);
      }
    }
    function table(a,b,d,e,side){
      const frame=seed%2?neutral:oak;
      const n=photo?6:seed%2?3:4,dy=photo?.269:.302;
      block(a,b,d,e,.529+dy*n);
      box(a+.035,b-.035,d+.022,e-.021,.019,.379,frame);
      box(a+.024,b-.024,d+.012,e-.014,.03,.057,edge);
      for(const x of [a+.019,b-.019]){
        for(const z of [e-.036,d+.104])box(x-.016,x+.016,z-.014,z+.014,.046,.501+dy*(n-1),shell);
      }
      for(let j=0;j<n;j++){
        const h=.439+dy*j,z=d+.024*j;
        box(a,b,z,z+.359,h-.026,.026,neutral);
        box(a,b,z-.006,z+.01,h-.029,.009,edge);
        styles(a+.017,b-.017,z+.014,z+.353,h,seed+7*side+j,j<2);
      }
    }
    if(stock){
      box(mid-.364,mid+.364,D-.677,D-.184,.024,.915,shell,true);
      retailTill(S,mid,D-.43,seed);
    }else{
      const a=W-.555,z=D-1.111;
      box(a-.399,a+.399,z-.26,z+.26,.018,.921,shell,true);
      retailTill(S,a,z,seed);
      if(S.r<.36){
        const [x,t]=P(...Lp(S,a,D-.446));
        K.person(x,FL,t,{rotY:theta,shirt:wax[seed%wax.length],pants:0x242529});
      }
    }
    for(const side of [0,1]){
      const edgeAt=x=>side?W-x:x;
      const a=side?mid+.544:.109,b=side?W-.109:mid-.544;
      const frontDesk=slots[side]+.167;
      const shelfStart=stock?.834+S.recess[side]:frontDesk+.574;
      const shelfEnd=stock?Math.min(D-.21,3.65)-.601:side?D-1.534:D-.58;
      if(!stock)table(a,b,frontDesk,frontDesk+.563,side);
      if(stock){
        // The purchase menu and these two fixtures share the same unit's
        // ordered product list. The front row always carries the named cut.
        const sku=stock.items[side%stock.items.length];
        const style={shoe:'trainer',ankleboot:'boot',loafer:'loafer',clog:'clog'}[sku.shape];
        const x0=a-.008,x1=b+.008,w=x1-x0;
        for(let t=0;t<2;t++){
          const y=t===0?.659:.967;
          const z=t===0?.20+S.recess[side]:D-.792;
          const tiers=t||pale?1:high?3:2;
          block(x0,x1,z,z+.566,y+(tiers-1)*.311);
          box(x0+.015,x1-.015,z+.008,z+.558,.034,y-.061,shell);
          box(x0+.024,x1-.024,z+.003,z+.558,.026,.061,edge);
          const intervals=Math.max(1,Math.floor(w/.312));
          for(let i=1;i<intervals;i++){
            const u=x0+w*i/intervals;
            box(u-.003,u+.003,z+.006,z+.012,.089,y-.133,0xb3aaa0);
          }
          if(tiers>1)for(const x of [x0+.023,x1-.023]){
            box(x-.017,x+.017,z+.063,z+.094,y-.011,(tiers-1)*.311,edge);
            box(x-.017,x+.017,z+.425,z+.458,y-.011,(tiers-1)*.311,edge);
          }
          for(let j=0;j<tiers;j++){
            const level=y+j*.311;
            box(x0,x1,z,z+.568,level-.028,.028,neutral);
            box(x0,x1,z-.006,z+.016,level-.031,.007,edge);
            const n=Math.max(2,Math.floor((w-.058)/.293));
            const span=(w-.058)/n;
            for(let i=0;i<n;i++){
              const a=x0+.029+(i+.5)*span,q=i+t*4+3*j+side;
              const size=Math.min(span/.296,.986);
              const variant=j===0?style:range[(q+2)%4];
              const v=z+.209+.016*(i%2);
              put(variant,a,v,level,theta+.092*Math.sin(q*5),size,wax[(q*2+seed)%wax.length],true);
              const card=a+.039;
              box(card-.047,card+.047,z+.014,z+.045,level,.044,0xefe5c8);
              box(card-.028,card+.021,z+.011,z+.014,level+.021,.007,0x403936);
            }
          }
          if(t===0||root){
            for(let i=0;i<intervals;i++){
              const u=x0+.011+i*(w-.022)/intervals;
              carton(u,u+(w-.022)/intervals-.006,z+.387,z+.548,y,.13,i+side+9);
            }
          }
        }
      }
      const left=side?W-.465:.092,right=side?W-.092:.465;
      const u=shelfStart,v=shelfEnd;
      if(v-u>.369){
        const rack=side?2:1;
        block(left,right,u,v,2.16);
        box(left,right,u,v,.016,.023,edge);
        for(const z of [u+.019,v-.019])
          box(left,right,z-.017,z+.017,.018,2.309,shell);
        cases(left+.026,right-.026,u+.053,v-.053,3,rack);
        for(let j=0;j<7;j++){
          const y=.472+j*.29;
          box(left,right,u,v,y-.023,.023,shell);
          box(edgeAt(.448),edgeAt(.47),u,v,y-.022,.011,edge);
          if(j===6)continue;
          if(root&&j>=1){
            const n=Math.max(1,Math.floor((v-u-.082)/.219)),w=(v-u-.082)/n;
            for(let i=0;i<n;i++)for(let t=0;t<2;t++)
              carton(left+.023,right-.023,u+.04+w*i,u+.04+w*(i+1)-.007,y+.129*t,.128,i+j+t+side,rack);
          }else styles(left+.009,right-.009,u+.046,v-.046,y,seed+13*side+j,j%2===0);
        }
        // An upholstered fitting bench belongs beside the cabinets. The
        // former 42 cm high block in the entry made walking avatars step up.
        if(!side&&v-u>.702){
          const z=u+(v-u)*.5,len=Math.min(.812,v-u-.09);
          const cloth=high?0x9e372d:root?0xa17554:0x7a655b;
          for(const x of [.549,.797])for(const w of [z-len*.5+.063,z+len*.5-.063]){
            box(x-.019,x+.019,w-.022,w+.022,.009,.328,edge);
            clothContact(S,x,w,.087,.139);
          }
          box(.508,.842,z-len*.5,z+len*.5,.309,.059,edge);
          box(.503,.847,z-len*.5,z+len*.5,.367,.082,cloth);
          box(.512,.838,z-len*.5+.011,z+len*.5-.011,.449,.008,cloth);
          block(.503,.847,z-len*.5,z+len*.5,.457);
        }
      }
      if(stock){
        // The 1 m rear display belongs to the interaction system. Two
        // additional tiers are fixed to the rear panel above those samples.
        for(const x of [a+.025,b-.025])box(x-.018,x+.018,D-.151,D-.118,1.012,1.284,edge);
        for(let i=0;i<3;i++){
          const y=1.719+.307*i;
          box(a,b,D-.443,D-.062,y-.029,.029,shell);
          if(i!==2)styles(a+.022,b-.022,D-.427,D-.083,y,seed+i+side+4,!side);
        }
      }
    }
    if(!stock){
      const a=.096,b=W-1.137,near=D-.488,far=D-.118;
      block(a,b,near,far,2.319);
      box(a,b,near,far,.015,.024,edge);
      cases(a+.035,b-.035,near+.016,far-.013,3);
      for(const x of [a+.013,b-.013])box(x-.013,x+.013,near,far,.012,2.335,shell);
      for(let i=0;i<7;i++){
        const y=.471+.308*i;
        box(a,b,near,far,y-.03,.03,shell);
        if(i!==6)styles(a+.037,b-.037,near+.009,far-.009,y,seed+4+i,i%2!==0);
      }
    }
    if(id==='B-064'||photo||discount){
      const color=id==='B-064'||discount?'#ffde40':'#fffdf5';
      const a=discount?W-.694:mid;
      const sale=discount?['긴급처분','5,900']:id==='B-064'?'성수동 수제화 제품':['특가 세일','10,000'];
      lsign(S,sale,a,.044,FL+2.228,id==='B-064'?2.529:.939,.376,front,{bg:color,fg:'#ad2e32',pxPerM:145});
    }
    finish();
  }

  // Some units mapped as shoe stores have apparel in their own shop photos.
  // Keep the directory and the sale samples, including the hanger interactions.
  // One flattened, folded pair per hook. Axis at the punched tag, toe below.
  const knits=new Map();
  const knitCloth=new K.THREE.MeshPhongMaterial({vertexColors:true,shininess:6,specular:0x161515});
  knitCloth.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',
      '#include <color_vertex>\n vColor.rgb=mix(color.rgb,vColor.rgb,uv.x);');
  };
  knitCloth.customProgramCacheKey=()=> 'gt-knit-1';

  function hangingPair(grade){
    if(knits.has(grade))return knits.get(grade);
    const T=K.THREE,v=[],colour=[],weights=[],tri=[],ink=new T.Color();
    const n=grade===2?12:grade?8:4;
    const paper=0xfff9ea,navy=0x302827,white=0xffffff;
    function stitch(x,y,z,c,w,light){
      v.push(x*.001,y*.001,z*.001);ink.setHex(c);
      colour.push(ink.r*light,ink.g*light,ink.b*light);weights.push(w,0);
    }
    function rows(parts){
      let prev=-1;
      for(const [h,x,r,d,c,w,f] of parts){
        const a=v.length/3;
        for(let j=0;j<n;j++){
          const t=2*Math.PI*(j+(grade?.5:0))/n;
          const u=Math.sin(t),z=Math.cos(t);
          stitch(x+r*u,-h,z*d,c,w,f*(1-.32*u*u+.028*Math.cos(29*u)));
        }
        if(prev>=0){
          for(let i=0;i<n;i++){
            const j=(i+1)%n;
            tri.push(prev+i,a+i,a+j,prev+i,a+j,prev+j);
          }
        }
        prev=a;
      }
      for(let j=1;j<n-1;j++)tri.push(prev,prev+j+1,prev+j);
    }
    const top=[29,-22,45,16,white,1,1];
    const bottom=[246,61,9,5,white,.66,.88];
    rows(grade?[top,[54,-22,46,17,white,1,.82],
      ...(grade===2?[[65,-22,44,17,white,1,1],[66,-22,44,17,paper,.05,1],
      [71,-22,44,17,paper,.05,1],[72,-22,44,17,white,1,.98],
      [78,-22,44,17,white,1,1],[79,-22,44,17,paper,.05,1],
      [82,-22,44,17,paper,.05,1],[83,-22,44,17,white,1,1]]:[]),
      [127,-22,42,16,white,1,1],[146,-18,48,21,white,1,.93],
      [168,-10,52,23,white,1,.97],[191,12,49,21,white,1,1],
      [211,34,41,18,white,1,.97],[219,45,32,17,paper,.64,.84],
      [237,55,21,14,paper,.64,1],bottom]:
      [top,[151,-20,47,20,white,1,.9],[208,27,48,20,white,1,.96],bottom]);

    // Outer hangtag and the print, separate from the colour of the yarn.
    function strip(x1,x2,t,b,d,c,k=1){
      const a=v.length/3;
      for(const [x,y] of [[x1,b],[x2,b],[x2,t],[x1,t]])stitch(x,-y,d,c,0,k);
      tri.push(a,a+1,a+2,a,a+2,a+3);
    }
    strip(-71,27,-7,44,20,paper);
    if(grade){
      strip(-49,5,19,22,20.6,navy);
      strip(-38,-6,27,29,20.6,navy,.76);
      strip(-27,-17,-3,4,20.6,navy);
      strip(-71,27,36,43,20.6,0xcebda0);
      if(grade===2){
        for(let j=0;j<10;j++)strip(-64+j*8,-63+j*8,47,58,17.4,0xcebda0,.516);
      }
    }
    const g=new T.BufferGeometry();
    for(const [key,values,stride] of [['position',v,3],['color',colour,3],['uv',weights,2]])
      g.setAttribute(key,new T.Float32BufferAttribute(values,stride));
    g.setIndex(tri);g.computeVertexNormals();g.computeBoundingSphere();
    knits.set(grade,g);
    return g;
  }

  // Section rings exported in millimetres from six Blender hat blocks.
  // The deformed brim, crown and finish are shared across the colourways.
  const hatBlocks={
    bucket:{rows:[
      [[0,45,93],[22,45,89],[43,44,80],[61,42,65],[74,44,46],[83,45,24],[86,45,0],[83,43,-24],[74,43,-46],[61,44,-65],[43,45,-80],[22,45,-89],[0,43,-93],[-22,43,-89],[-43,44,-80],[-61,46,-65],[-74,44,-46],[-83,43,-24],[-86,43,0],[-83,45,24],[-74,45,46],[-61,44,65],[-43,43,80],[-22,43,89]],
      [[0,8,164],[39,9,158],[76,4,142],[107,0,116],[132,4,82],[147,9,42],[152,8,0],[147,3,-42],[132,0,-82],[107,5,-116],[76,10,-142],[39,7,-158],[0,2,-164],[-39,1,-158],[-76,6,-142],[-107,10,-116],[-132,6,-82],[-147,1,-42],[-152,2,0],[-147,7,42],[-132,10,82],[-107,5,116],[-76,0,142],[-39,3,158]],
      [[0,11,166],[40,12,160],[77,7,144],[109,3,117],[133,7,83],[149,12,43],[154,11,0],[149,6,-43],[133,3,-83],[109,8,-117],[77,13,-144],[40,10,-160],[0,5,-166],[-40,4,-160],[-77,9,-144],[-109,13,-117],[-133,9,-83],[-149,4,-43],[-154,5,0],[-149,10,43],[-133,13,83],[-109,8,117],[-77,3,144],[-40,6,160]],
      [[0,14,165],[40,15,159],[76,10,143],[108,6,117],[133,10,82],[148,15,43],[153,14,0],[148,9,-43],[133,6,-82],[108,11,-117],[76,16,-143],[40,13,-159],[0,8,-165],[-40,7,-159],[-76,12,-143],[-108,16,-117],[-133,12,-82],[-148,7,-43],[-153,8,0],[-148,13,43],[-133,16,82],[-108,11,117],[-77,6,143],[-40,9,159]],
      [[0,16,156],[38,17,151],[72,12,135],[103,9,110],[126,12,78],[140,17,40],[145,16,0],[140,11,-40],[126,9,-78],[103,13,-110],[72,17,-135],[38,15,-151],[0,10,-156],[-38,9,-151],[-72,14,-135],[-103,17,-110],[-126,14,-78],[-140,9,-40],[-145,10,0],[-140,15,40],[-126,17,78],[-103,13,110],[-73,9,135],[-38,11,151]],
      [[0,54,110],[26,55,106],[51,52,95],[72,51,78],[88,52,55],[99,55,28],[102,55,0],[99,52,-28],[88,51,-55],[72,53,-78],[51,55,-95],[26,54,-106],[0,52,-110],[-26,51,-106],[-51,54,-95],[-72,55,-78],[-88,54,-55],[-99,51,-28],[-102,51,0],[-99,54,28],[-88,55,55],[-72,53,78],[-51,51,95],[-26,52,106]],
      [[0,56,109],[26,56,105],[50,56,94],[71,56,77],[87,56,54],[98,56,28],[101,56,0],[98,56,-28],[87,56,-54],[71,56,-77],[50,56,-94],[26,56,-105],[0,56,-109],[-26,56,-105],[-50,56,-94],[-71,56,-77],[-87,56,-54],[-98,56,-28],[-101,56,0],[-98,56,28],[-87,56,54],[-71,56,77],[-51,56,94],[-26,56,105]],
      [[0,59,108],[26,59,104],[50,59,93],[71,59,76],[87,59,54],[97,59,28],[100,59,0],[97,59,-28],[87,59,-54],[71,59,-76],[50,59,-93],[26,59,-104],[0,59,-108],[-26,59,-104],[-50,59,-93],[-71,59,-76],[-87,59,-54],[-97,59,-28],[-100,59,0],[-97,59,28],[-87,59,54],[-71,59,76],[-50,59,93],[-26,59,104]],
      [[0,120,100],[24,120,97],[46,120,87],[66,120,71],[81,120,50],[90,120,26],[93,120,0],[90,120,-26],[81,120,-50],[66,120,-71],[46,120,-87],[24,120,-97],[0,120,-100],[-24,120,-97],[-46,120,-87],[-66,120,-71],[-81,120,-50],[-90,120,-26],[-93,120,0],[-90,120,26],[-81,120,50],[-66,120,71],[-47,120,87],[-24,120,97]],
      [[0,137,96],[23,137,93],[44,137,83],[63,137,68],[77,137,48],[86,137,25],[89,137,0],[86,137,-25],[77,137,-48],[63,137,-68],[44,137,-83],[23,137,-93],[0,137,-96],[-23,137,-93],[-44,137,-83],[-63,137,-68],[-77,137,-48],[-86,137,-25],[-89,137,0],[-86,137,25],[-77,137,48],[-63,137,68],[-45,137,83],[-23,137,93]],
      [[0,140,87],[21,140,84],[40,140,76],[57,140,62],[70,140,44],[78,140,23],[81,140,0],[78,140,-23],[70,140,-44],[57,140,-62],[40,140,-76],[21,140,-84],[0,140,-87],[-21,140,-84],[-40,140,-76],[-57,140,-62],[-70,140,-44],[-78,140,-23],[-81,140,0],[-78,140,23],[-70,140,44],[-57,140,62],[-41,140,76],[-21,140,84]],
      [[0,139,59],[14,139,57],[27,139,51],[39,139,42],[48,139,30],[53,139,15],[55,139,0],[53,139,-15],[48,139,-30],[39,139,-42],[27,139,-51],[14,139,-57],[0,139,-59],[-14,139,-57],[-27,139,-51],[-39,139,-42],[-48,139,-30],[-53,139,-15],[-55,139,0],[-53,139,15],[-48,139,30],[-39,139,42],[-28,139,51],[-14,139,57]],
      [[0,139,18],[4,139,18],[8,139,16],[12,139,13],[15,139,9],[16,139,5],[17,139,0],[16,139,-5],[15,139,-9],[12,139,-13],[8,139,-16],[4,139,-18],[0,139,-18],[-4,139,-18],[-8,139,-16],[-12,139,-13],[-15,139,-9],[-16,139,-5],[-17,139,0],[-16,139,5],[-15,139,9],[-12,139,13],[-9,139,16],[-4,139,18]]],
      tone:[[2,80],[0,77],[0,86],[1,90],[0,96],[0,100],[1,94],[0,93],[0,100],[0,100],[0,96],[0,93],[0,91]]},
    fedora:{rows:[
      [[0,5,95],[23,6,92],[44,10,82],[62,14,67],[76,18,47],[85,20,25],[88,22,0],[85,24,-25],[76,26,-47],[62,30,-67],[44,34,-82],[23,38,-92],[0,39,-95],[-23,38,-92],[-44,34,-82],[-62,30,-67],[-76,26,-47],[-85,24,-25],[-88,22,0],[-85,20,25],[-76,18,47],[-62,14,67],[-44,10,82],[-23,6,92]],
      [[0,0,177],[42,1,171],[82,5,153],[116,9,125],[142,13,88],[158,15,46],[164,17,0],[158,19,-46],[142,21,-88],[116,25,-125],[82,29,-153],[42,33,-171],[0,34,-177],[-42,33,-171],[-82,29,-153],[-116,25,-125],[-142,21,-88],[-158,19,-46],[-164,17,0],[-158,15,46],[-142,13,88],[-116,9,125],[-82,5,153],[-42,1,171]],
      [[0,3,179],[43,4,173],[83,8,155],[117,12,126],[144,16,89],[160,18,46],[166,20,0],[160,22,-46],[144,24,-89],[117,28,-126],[83,32,-155],[43,36,-173],[0,37,-179],[-43,36,-173],[-83,32,-155],[-117,28,-126],[-144,24,-89],[-160,22,-46],[-166,20,0],[-160,18,46],[-144,16,89],[-117,12,126],[-83,8,155],[-43,4,173]],
      [[0,6,176],[42,7,170],[81,11,152],[115,15,124],[141,19,88],[157,21,45],[163,23,0],[157,25,-45],[141,27,-88],[115,31,-124],[81,35,-152],[42,39,-170],[0,40,-176],[-42,39,-170],[-81,35,-152],[-115,31,-124],[-141,27,-88],[-157,25,-45],[-163,23,0],[-157,21,45],[-141,19,88],[-115,15,124],[-82,11,152],[-42,7,170]],
      [[0,22,113],[27,22,109],[52,23,98],[74,25,80],[91,26,57],[101,27,29],[105,27,0],[101,27,-29],[91,28,-57],[74,29,-80],[52,31,-98],[27,32,-109],[0,32,-113],[-27,32,-109],[-52,31,-98],[-74,29,-80],[-91,28,-57],[-101,27,-29],[-105,27,0],[-101,27,29],[-91,26,57],[-74,25,80],[-53,23,98],[-27,22,109]],
      [[0,24,110],[26,24,106],[51,25,95],[72,27,78],[88,28,55],[99,29,28],[102,29,0],[99,29,-28],[88,30,-55],[72,31,-78],[51,33,-95],[26,34,-106],[0,34,-110],[-26,34,-106],[-51,33,-95],[-72,31,-78],[-88,30,-55],[-99,29,-28],[-102,29,0],[-99,29,28],[-88,28,55],[-72,27,78],[-51,25,95],[-26,24,106]],
      [[0,47,109],[26,47,105],[50,48,94],[71,50,77],[87,51,54],[98,52,28],[101,52,0],[98,52,-28],[87,53,-54],[71,54,-77],[50,56,-94],[26,57,-105],[0,57,-109],[-26,57,-105],[-50,56,-94],[-71,54,-77],[-87,53,-54],[-98,52,-28],[-101,52,0],[-98,52,28],[-87,51,54],[-71,50,77],[-51,48,94],[-26,47,105]],
      [[0,48,107],[26,48,103],[49,49,92],[70,51,75],[86,52,53],[96,53,28],[99,53,0],[96,53,-28],[86,54,-53],[70,55,-75],[49,57,-92],[26,58,-103],[0,58,-107],[-26,58,-103],[-49,57,-92],[-70,55,-75],[-86,54,-53],[-96,53,-28],[-99,53,0],[-96,53,28],[-86,52,53],[-70,51,75],[-50,49,92],[-26,48,103]],
      [[0,87,103],[16,87,100],[34,89,90],[55,91,73],[75,93,52],[90,96,27],[96,99,0],[94,102,-27],[85,105,-52],[70,107,-73],[49,109,-90],[26,111,-100],[0,111,-103],[-26,111,-100],[-49,109,-90],[-70,107,-73],[-85,105,-52],[-94,102,-27],[-96,99,0],[-90,96,27],[-75,93,52],[-55,91,73],[-34,89,90],[-16,87,100]],
      [[0,119,94],[15,119,91],[31,121,81],[50,123,66],[68,125,47],[82,128,24],[87,131,0],[85,134,-24],[77,137,-47],[63,139,-66],[45,141,-81],[23,143,-91],[0,143,-94],[-23,143,-91],[-45,141,-81],[-63,139,-66],[-77,137,-47],[-85,134,-24],[-87,131,0],[-82,128,24],[-68,125,47],[-50,123,66],[-31,121,81],[-15,119,91]],
      [[0,127,81],[13,127,78],[27,129,70],[43,131,57],[59,133,40],[71,136,21],[75,139,0],[73,142,-21],[66,145,-40],[54,147,-57],[39,149,-70],[20,151,-78],[0,151,-81],[-20,151,-78],[-39,149,-70],[-54,147,-57],[-66,145,-40],[-73,142,-21],[-75,139,0],[-71,136,21],[-59,133,40],[-43,131,57],[-27,129,70],[-13,127,78]],
      [[0,111,62],[10,111,60],[21,113,54],[33,115,44],[45,117,31],[55,120,16],[58,123,0],[57,126,-16],[51,129,-31],[42,131,-44],[30,133,-54],[16,135,-60],[0,135,-62],[-16,135,-60],[-30,133,-54],[-42,131,-44],[-51,129,-31],[-57,126,-16],[-58,123,0],[-55,120,16],[-45,117,31],[-33,115,44],[-21,113,54],[-10,111,60]],
      [[0,101,38],[6,101,36],[13,103,33],[20,105,27],[27,107,19],[33,110,10],[35,113,0],[34,116,-10],[31,119,-19],[25,121,-27],[18,123,-33],[9,125,-36],[0,125,-38],[-9,125,-36],[-18,123,-33],[-25,121,-27],[-31,119,-19],[-34,116,-10],[-35,113,0],[-33,110,10],[-27,107,19],[-20,105,27],[-13,103,33],[-6,101,36]],
      [[0,100,12],[2,100,11],[4,102,10],[6,104,8],[9,106,6],[10,109,3],[11,112,0],[11,115,-3],[10,118,-6],[8,120,-8],[6,122,-10],[3,124,-11],[0,124,-12],[-3,124,-11],[-6,122,-10],[-8,120,-8],[-10,118,-6],[-11,115,-3],[-11,112,0],[-10,109,3],[-9,106,6],[-6,104,8],[-4,102,10],[-2,100,11]]],
      tone:[[2,72],[0,78],[0,89],[0,95],[0,100],[1,93],[1,100],[0,84],[0,96],[0,107],[0,100],[0,94],[0,72],[0,63]]},
    cap:{rows:[
      [[0,13,92],[22,13,88],[42,13,79],[60,13,65],[74,13,46],[82,13,24],[85,13,0],[82,13,-24],[74,13,-46],[60,13,-65],[42,13,-79],[22,13,-88],[0,13,-92],[-22,13,-88],[-42,13,-79],[-60,13,-65],[-74,13,-46],[-82,13,-24],[-85,13,0],[-82,13,24],[-74,13,46],[-60,13,65],[-43,13,79],[-22,13,88]],
      [[0,4,178],[33,3,172],[62,1,155],[84,0,126],[95,1,85],[91,9,26],[94,9,0],[91,9,-26],[81,9,-51],[66,9,-72],[47,9,-88],[24,9,-98],[0,9,-101],[-24,9,-98],[-47,9,-88],[-66,9,-72],[-81,9,-51],[-91,9,-26],[-94,9,0],[-91,9,26],[-95,1,85],[-84,0,126],[-62,1,155],[-33,3,172]],
      [[0,7,181],[34,6,175],[64,4,157],[86,3,127],[97,4,86],[93,12,27],[96,12,0],[93,12,-27],[83,12,-52],[68,12,-73],[48,12,-90],[25,12,-100],[0,12,-103],[-25,12,-100],[-48,12,-90],[-68,12,-73],[-83,12,-52],[-93,12,-27],[-96,12,0],[-93,12,27],[-97,4,86],[-86,3,127],[-64,4,157],[-34,6,175]],
      [[0,18,111],[34,18,107],[64,18,96],[86,18,79],[97,18,55],[93,18,27],[96,18,0],[93,18,-27],[83,18,-52],[68,18,-73],[48,18,-90],[25,18,-100],[0,18,-103],[-25,18,-100],[-48,18,-90],[-68,18,-73],[-83,18,-52],[-93,18,-27],[-96,18,0],[-93,18,27],[-97,18,55],[-86,18,79],[-64,18,96],[-34,18,107]],
      [[0,34,106],[25,32,102],[49,30,91],[69,32,75],[85,34,53],[95,32,27],[98,30,0],[95,32,-27],[85,34,-53],[69,32,-75],[49,30,-91],[25,32,-102],[0,34,-106],[-25,32,-102],[-49,30,-91],[-69,32,-75],[-85,34,-53],[-95,32,-27],[-98,30,0],[-95,32,27],[-85,34,53],[-69,32,75],[-49,30,91],[-25,32,102]],
      [[0,71,101],[24,69,98],[47,67,88],[66,69,72],[81,71,51],[91,69,26],[94,67,0],[91,69,-26],[81,71,-51],[66,69,-72],[47,67,-88],[24,69,-98],[0,71,-101],[-24,69,-98],[-47,67,-88],[-66,69,-72],[-81,71,-51],[-91,69,-26],[-94,67,0],[-91,69,26],[-81,71,51],[-66,69,72],[-47,67,88],[-24,69,98]],
      [[0,99,88],[21,97,85],[41,95,76],[58,97,62],[71,99,44],[79,97,23],[82,95,0],[79,97,-23],[71,99,-44],[58,97,-62],[41,95,-76],[21,97,-85],[0,99,-88],[-21,97,-85],[-41,95,-76],[-58,97,-62],[-71,99,-44],[-79,97,-23],[-82,95,0],[-79,97,23],[-71,99,44],[-58,97,62],[-41,95,76],[-21,97,85]],
      [[0,120,61],[15,118,59],[28,116,53],[40,118,43],[49,120,31],[55,118,16],[57,116,0],[55,118,-16],[49,120,-31],[40,118,-43],[28,116,-53],[15,118,-59],[0,120,-61],[-15,118,-59],[-28,116,-53],[-40,118,-43],[-49,120,-31],[-55,118,-16],[-57,116,0],[-55,118,16],[-49,120,31],[-40,118,43],[-29,116,53],[-15,118,59]],
      [[0,135,33],[8,133,32],[15,131,29],[22,133,24],[27,135,17],[30,133,9],[31,131,0],[30,133,-9],[27,135,-17],[22,133,-24],[15,131,-29],[8,133,-32],[0,135,-33],[-8,133,-32],[-15,131,-29],[-22,133,-24],[-27,135,-17],[-30,133,-9],[-31,131,0],[-30,133,9],[-27,135,17],[-22,133,24],[-16,131,29],[-8,133,32]],
      [[0,137,9],[2,135,8],[4,133,7],[6,135,6],[7,137,4],[8,135,2],[8,133,0],[8,135,-2],[7,137,-4],[6,135,-6],[4,133,-7],[2,135,-8],[0,137,-9],[-2,135,-8],[-4,133,-7],[-6,135,-6],[-7,137,-4],[-8,135,-2],[-8,133,0],[-8,135,2],[-7,137,4],[-6,135,6],[-4,133,7],[-2,135,8]],
      [[0,142,8],[2,140,7],[3,138,7],[5,140,5],[6,142,4],[7,140,2],[7,138,0],[7,140,-2],[6,142,-4],[5,140,-5],[3,138,-7],[2,140,-7],[0,142,-8],[-2,140,-7],[-3,138,-7],[-5,140,-5],[-6,142,-4],[-7,140,-2],[-7,138,0],[-7,140,2],[-6,142,4],[-5,140,5],[-4,138,7],[-2,140,7]],
      [[0,143,4],[1,141,4],[2,139,4],[3,141,3],[3,143,2],[4,141,1],[4,139,0],[4,141,-1],[3,143,-2],[3,141,-3],[2,139,-4],[1,141,-4],[0,143,-4],[-1,141,-4],[-2,139,-4],[-3,141,-3],[-3,143,-2],[-4,141,-1],[-4,139,0],[-4,141,1],[-3,143,2],[-3,141,3],[-2,139,4],[-1,141,4]]],
      tone:[[2,69],[0,73],[0,89],[0,90],[0,93],[0,98],[0,96],[0,98],[0,98],[0,95],[1,94],[1,96]]},
    straw:{rows:[
      [[0,26,93],[22,28,89],[43,28,80],[61,27,65],[74,24,46],[83,21,24],[86,20,0],[83,21,-24],[74,23,-46],[61,25,-65],[43,26,-80],[22,26,-89],[0,24,-93],[-22,23,-89],[-43,23,-80],[-61,24,-65],[-74,25,-46],[-83,26,-24],[-86,26,0],[-83,24,24],[-74,21,46],[-61,20,65],[-43,21,80],[-22,23,89]],
      [[0,28,202],[49,39,196],[94,40,175],[133,32,143],[163,18,101],[182,6,52],[188,1,0],[182,5,-52],[163,15,-101],[133,24,-143],[94,29,-175],[49,27,-196],[0,20,-202],[-49,15,-196],[-94,14,-175],[-133,19,-143],[-163,26,-101],[-182,30,-52],[-188,27,0],[-182,18,52],[-163,7,101],[-133,0,143],[-94,3,175],[-49,14,196]],
      [[0,30,206],[49,41,199],[95,43,178],[135,34,145],[165,20,103],[184,7,53],[191,2,0],[184,6,-53],[165,17,-103],[135,27,-145],[95,31,-178],[49,29,-199],[0,22,-206],[-49,17,-199],[-95,16,-178],[-135,21,-145],[-165,28,-103],[-184,32,-53],[-191,29,0],[-184,20,53],[-165,8,103],[-135,2,145],[-96,4,178],[-49,16,199]],
      [[0,33,205],[49,44,198],[95,46,177],[134,37,145],[165,23,102],[184,10,53],[190,5,0],[184,10,-53],[165,20,-102],[134,30,-145],[95,34,-177],[49,32,-198],[0,25,-205],[-49,20,-198],[-95,19,-177],[-134,24,-145],[-165,31,-102],[-184,35,-53],[-190,32,0],[-184,23,53],[-165,11,102],[-134,5,145],[-95,8,177],[-49,19,198]],
      [[0,34,190],[46,43,183],[88,45,164],[124,37,134],[152,25,95],[170,14,49],[176,10,0],[170,14,-49],[152,22,-95],[124,31,-134],[88,35,-164],[46,33,-183],[0,27,-190],[-46,22,-183],[-88,22,-164],[-124,26,-134],[-152,32,-95],[-170,35,-49],[-176,33,0],[-170,25,49],[-152,15,95],[-124,10,134],[-88,12,164],[-46,22,183]],
      [[0,37,134],[32,42,129],[62,42,116],[88,39,94],[107,33,67],[120,27,35],[124,25,0],[120,27,-35],[107,31,-67],[88,35,-94],[62,37,-116],[32,36,-129],[0,34,-134],[-32,31,-129],[-62,31,-116],[-88,33,-94],[-107,36,-67],[-120,38,-35],[-124,36,0],[-120,32,35],[-107,28,67],[-88,25,94],[-62,26,116],[-32,31,129]],
      [[0,36,112],[27,36,108],[52,36,97],[74,36,79],[90,36,56],[100,36,29],[104,36,0],[100,36,-29],[90,36,-56],[74,36,-79],[52,36,-97],[27,36,-108],[0,36,-112],[-27,36,-108],[-52,36,-97],[-74,36,-79],[-90,36,-56],[-100,36,-29],[-104,36,0],[-100,36,29],[-90,36,56],[-74,36,79],[-52,36,97],[-27,36,108]],
      [[0,38,112],[27,38,108],[52,38,97],[74,38,79],[90,38,56],[100,38,29],[104,38,0],[100,38,-29],[90,38,-56],[74,38,-79],[52,38,-97],[27,38,-108],[0,38,-112],[-27,38,-108],[-52,38,-97],[-74,38,-79],[-90,38,-56],[-100,38,-29],[-104,38,0],[-100,38,29],[-90,38,56],[-74,38,79],[-52,38,97],[-27,38,108]],
      [[0,54,109],[26,54,105],[50,54,94],[71,54,77],[87,54,54],[98,54,28],[101,54,0],[98,54,-28],[87,54,-54],[71,54,-77],[50,54,-94],[26,54,-105],[0,54,-109],[-26,54,-105],[-50,54,-94],[-71,54,-77],[-87,54,-54],[-98,54,-28],[-101,54,0],[-98,54,28],[-87,54,54],[-71,54,77],[-51,54,94],[-26,54,105]],
      [[0,56,107],[26,56,103],[49,56,92],[70,56,75],[86,56,53],[96,56,28],[99,56,0],[96,56,-28],[86,56,-53],[70,56,-75],[49,56,-92],[26,56,-103],[0,56,-107],[-26,56,-103],[-49,56,-92],[-70,56,-75],[-86,56,-53],[-96,56,-28],[-99,56,0],[-96,56,28],[-86,56,53],[-70,56,75],[-50,56,92],[-26,56,103]],
      [[0,85,102],[25,85,99],[47,85,89],[67,85,72],[82,85,51],[92,85,26],[95,85,0],[92,85,-26],[82,85,-51],[67,85,-72],[47,85,-89],[25,85,-99],[0,85,-102],[-25,85,-99],[-47,85,-89],[-67,85,-72],[-82,85,-51],[-92,85,-26],[-95,85,0],[-92,85,26],[-82,85,51],[-67,85,72],[-48,85,89],[-25,85,99]],
      [[0,116,90],[22,116,87],[42,116,78],[59,116,64],[73,116,45],[81,116,23],[84,116,0],[81,116,-23],[73,116,-45],[59,116,-64],[42,116,-78],[22,116,-87],[0,116,-90],[-22,116,-87],[-42,116,-78],[-59,116,-64],[-73,116,-45],[-81,116,-23],[-84,116,0],[-81,116,23],[-73,116,45],[-59,116,64],[-42,116,78],[-22,116,87]],
      [[0,132,68],[16,132,66],[31,132,59],[45,132,48],[55,132,34],[61,132,18],[63,132,0],[61,132,-18],[55,132,-34],[45,132,-48],[31,132,-59],[16,132,-66],[0,132,-68],[-16,132,-66],[-31,132,-59],[-45,132,-48],[-55,132,-34],[-61,132,-18],[-63,132,0],[-61,132,18],[-55,132,34],[-45,132,48],[-32,132,59],[-16,132,66]],
      [[0,143,32],[8,143,31],[15,143,28],[21,143,23],[26,143,16],[29,143,8],[30,143,0],[29,143,-8],[26,143,-16],[21,143,-23],[15,143,-28],[8,143,-31],[0,143,-32],[-8,143,-31],[-15,143,-28],[-21,143,-23],[-26,143,-16],[-29,143,-8],[-30,143,0],[-29,143,8],[-26,143,16],[-21,143,23],[-15,143,28],[-8,143,31]],
      [[0,144,13],[3,144,12],[6,144,11],[8,144,9],[10,144,6],[12,144,3],[12,144,0],[12,144,-3],[10,144,-6],[8,144,-9],[6,144,-11],[3,144,-12],[0,144,-13],[-3,144,-12],[-6,144,-11],[-8,144,-9],[-10,144,-6],[-12,144,-3],[-12,144,0],[-12,144,3],[-10,144,6],[-8,144,9],[-6,144,11],[-3,144,12]]],
      tone:[[2,66],[0,76],[1,83],[1,96],[0,98],[0,100],[0,88],[1,86],[1,98],[0,84],[0,95],[0,98],[0,100],[0,101],[0,100]]},
    beret:{rows:[
      [[0,5,87],[21,5,84],[40,5,76],[57,5,62],[70,5,44],[78,5,23],[81,5,0],[78,5,-23],[70,5,-44],[57,5,-62],[40,5,-76],[21,5,-84],[0,5,-87],[-21,5,-84],[-40,5,-76],[-57,5,-62],[-70,5,-44],[-78,5,-23],[-81,5,0],[-78,5,23],[-70,5,44],[-57,5,62],[-41,5,76],[-21,5,84]],
      [[0,0,97],[23,0,94],[45,0,84],[64,0,69],[78,0,48],[87,0,25],[90,0,0],[87,0,-25],[78,0,-48],[64,0,-69],[45,0,-84],[23,0,-94],[0,0,-97],[-23,0,-94],[-45,0,-84],[-64,0,-69],[-78,0,-48],[-87,0,-25],[-90,0,0],[-87,0,25],[-78,0,48],[-64,0,69],[-45,0,84],[-23,0,94]],
      [[0,11,99],[24,11,96],[46,11,86],[65,11,70],[80,11,50],[89,11,26],[92,11,0],[89,11,-26],[80,11,-50],[65,11,-70],[46,11,-86],[24,11,-96],[0,11,-99],[-24,11,-96],[-46,11,-86],[-65,11,-70],[-80,11,-50],[-89,11,-26],[-92,11,0],[-89,11,26],[-80,11,50],[-65,11,70],[-46,11,86],[-24,11,96]],
      [[5,24,103],[30,25,100],[53,26,90],[73,25,73],[88,24,52],[98,22,27],[101,19,0],[98,16,-27],[88,13,-52],[73,9,-73],[53,6,-90],[30,4,-100],[5,2,-103],[-20,1,-100],[-43,0,-90],[-63,1,-73],[-78,2,-52],[-88,4,-27],[-91,7,0],[-88,10,27],[-78,13,52],[-63,17,73],[-43,20,90],[-20,22,100]],
      [[11,39,141],[45,40,136],[77,41,122],[104,40,100],[125,39,71],[138,37,37],[142,34,0],[138,31,-37],[125,28,-71],[104,24,-100],[77,21,-122],[45,19,-136],[11,17,-141],[-23,16,-136],[-54,15,-122],[-81,16,-100],[-102,17,-71],[-115,19,-37],[-120,22,0],[-115,25,37],[-102,28,71],[-81,32,100],[-54,35,122],[-23,37,136]],
      [[17,53,150],[53,54,145],[86,55,130],[115,54,106],[137,53,75],[151,51,39],[156,48,0],[151,45,-39],[137,42,-75],[115,38,-106],[86,35,-130],[53,33,-145],[17,31,-150],[-19,30,-145],[-53,29,-130],[-81,30,-106],[-103,31,-75],[-117,33,-39],[-122,36,0],[-117,39,39],[-103,42,75],[-81,46,106],[-53,49,130],[-19,51,145]],
      [[23,68,138],[56,69,133],[87,70,119],[113,69,97],[134,68,69],[147,66,36],[151,63,0],[147,60,-36],[134,57,-69],[113,53,-97],[87,50,-119],[56,48,-133],[23,46,-138],[-10,45,-133],[-41,44,-119],[-68,45,-97],[-88,46,-69],[-101,48,-36],[-105,51,0],[-101,54,36],[-88,57,69],[-68,61,97],[-41,64,119],[-10,66,133]],
      [[25,72,113],[52,73,109],[77,74,98],[99,73,80],[115,72,57],[126,70,29],[130,67,0],[126,64,-29],[115,61,-57],[99,57,-80],[77,54,-98],[52,52,-109],[25,50,-113],[-3,49,-109],[-28,48,-98],[-50,49,-80],[-66,50,-57],[-77,52,-29],[-80,55,0],[-77,58,29],[-66,61,57],[-50,65,80],[-28,68,98],[-3,70,109]],
      [[27,77,74],[44,78,72],[61,79,64],[75,78,53],[86,77,37],[93,75,19],[96,72,0],[93,69,-19],[86,66,-37],[75,62,-53],[61,59,-64],[44,57,-72],[27,55,-74],[9,54,-72],[-8,53,-64],[-22,54,-53],[-33,55,-37],[-40,57,-19],[-42,60,0],[-40,63,19],[-33,66,37],[-22,70,53],[-8,73,64],[9,75,72]],
      [[29,83,29],[36,84,28],[42,85,25],[48,84,21],[52,83,15],[55,81,8],[56,78,0],[55,75,-8],[52,72,-15],[48,68,-21],[42,65,-25],[36,63,-28],[29,61,-29],[22,60,-28],[15,59,-25],[10,60,-21],[6,61,-15],[3,63,-8],[2,66,0],[3,69,8],[6,72,15],[10,76,21],[15,79,25],[22,81,28]],
      [[29,84,5],[31,85,5],[32,86,5],[33,85,4],[34,84,3],[34,82,1],[34,79,0],[34,76,-1],[34,73,-3],[33,69,-4],[32,66,-5],[31,64,-5],[29,62,-5],[28,61,-5],[27,60,-5],[26,61,-4],[25,62,-3],[25,64,-1],[24,67,0],[25,70,1],[25,73,3],[26,77,4],[27,80,5],[28,82,5]],
      [[35,97,4],[36,98,4],[37,99,4],[37,98,3],[38,97,2],[38,95,1],[39,92,0],[38,89,-1],[38,86,-2],[37,82,-3],[37,79,-4],[36,77,-4],[35,75,-4],[34,74,-4],[33,73,-4],[32,74,-3],[31,75,-2],[31,77,-1],[31,80,0],[31,83,1],[31,86,2],[32,90,3],[33,93,4],[34,95,4]]],
      tone:[[1,78],[1,86],[1,76],[0,68],[0,86],[0,96],[0,103],[0,96],[0,99],[0,96],[0,94],[0,93]]},
    beanie:{rows:[
      [[0,1,89],[21,1,84],[42,1,77],[57,1,62],[72,1,45],[78,1,23],[84,1,0],[78,1,-23],[72,1,-45],[57,1,-62],[42,1,-77],[21,1,-84],[0,1,-89],[-21,1,-84],[-42,1,-77],[-57,1,-62],[-72,1,-45],[-78,1,-23],[-84,1,0],[-78,1,23],[-72,1,45],[-57,1,62],[-42,1,77],[-21,1,84]],
      [[0,0,110],[26,0,103],[51,0,95],[70,0,76],[89,0,55],[96,0,28],[103,0,0],[96,0,-28],[89,0,-55],[70,0,-76],[51,0,-95],[26,0,-103],[0,0,-110],[-26,0,-103],[-51,0,-95],[-70,0,-76],[-89,0,-55],[-96,0,-28],[-103,0,0],[-96,0,28],[-89,0,55],[-70,0,76],[-51,0,95],[-26,0,103]],
      [[0,4,112],[26,4,105],[52,4,97],[72,4,77],[91,4,56],[98,4,28],[105,4,0],[98,4,-28],[91,4,-56],[72,4,-77],[52,4,-97],[26,4,-105],[0,4,-112],[-26,4,-105],[-52,4,-97],[-72,4,-77],[-91,4,-56],[-98,4,-28],[-105,4,0],[-98,4,28],[-91,4,56],[-72,4,77],[-52,4,97],[-26,4,105]],
      [[0,45,111],[26,45,104],[52,45,96],[71,45,76],[90,45,56],[97,45,28],[104,45,0],[97,45,-28],[90,45,-56],[71,45,-76],[52,45,-96],[26,45,-104],[0,45,-111],[-26,45,-104],[-52,45,-96],[-71,45,-76],[-90,45,-56],[-97,45,-28],[-104,45,0],[-97,45,28],[-90,45,56],[-71,45,76],[-52,45,96],[-26,45,104]],
      [[0,49,110],[26,49,103],[51,49,95],[70,49,76],[89,49,55],[96,49,28],[103,49,0],[96,49,-28],[89,49,-55],[70,49,-76],[51,49,-95],[26,49,-103],[0,49,-110],[-26,49,-103],[-51,49,-95],[-70,49,-76],[-89,49,-55],[-96,49,-28],[-103,49,0],[-96,49,28],[-89,49,55],[-70,49,76],[-51,49,95],[-26,49,103]],
      [[0,51,100],[23,51,94],[47,51,87],[64,51,69],[81,51,50],[88,51,25],[94,51,0],[88,51,-25],[81,51,-50],[64,51,-69],[47,51,-87],[23,51,-94],[0,51,-100],[-23,51,-94],[-47,51,-87],[-64,51,-69],[-81,51,-50],[-88,51,-25],[-94,51,0],[-88,51,25],[-81,51,50],[-64,51,69],[-47,51,87],[-23,51,94]],
      [[0,57,101],[24,57,95],[47,57,88],[65,57,70],[82,57,51],[89,57,25],[95,57,0],[89,57,-25],[82,57,-51],[65,57,-70],[47,57,-88],[24,57,-95],[0,57,-101],[-24,57,-95],[-47,57,-88],[-65,57,-70],[-82,57,-51],[-89,57,-25],[-95,57,0],[-89,57,25],[-82,57,51],[-65,57,70],[-47,57,88],[-24,57,95]],
      [[0,87,100],[23,87,94],[47,87,87],[64,87,69],[81,87,50],[88,87,25],[94,87,0],[88,87,-25],[81,87,-50],[64,87,-69],[47,87,-87],[23,87,-94],[0,87,-100],[-23,87,-94],[-47,87,-87],[-64,87,-69],[-81,87,-50],[-88,87,-25],[-94,87,0],[-88,87,25],[-81,87,50],[-64,87,69],[-47,87,87],[-23,87,94]],
      [[0,118,93],[22,118,87],[43,118,80],[59,118,64],[75,118,46],[81,118,23],[87,118,0],[81,118,-23],[75,118,-46],[59,118,-64],[43,118,-80],[22,118,-87],[0,118,-93],[-22,118,-87],[-43,118,-80],[-59,118,-64],[-75,118,-46],[-81,118,-23],[-87,118,0],[-81,118,23],[-75,118,46],[-59,118,64],[-43,118,80],[-22,118,87]],
      [[0,143,74],[17,143,70],[35,143,64],[48,143,51],[60,143,37],[65,143,19],[70,143,0],[65,143,-19],[60,143,-37],[48,143,-51],[35,143,-64],[17,143,-70],[0,143,-74],[-17,143,-70],[-35,143,-64],[-48,143,-51],[-60,143,-37],[-65,143,-19],[-70,143,0],[-65,143,19],[-60,143,37],[-48,143,51],[-35,143,64],[-17,143,70]],
      [[0,159,46],[11,159,44],[22,159,40],[30,159,32],[38,159,23],[41,159,12],[43,159,0],[41,159,-12],[38,159,-23],[30,159,-32],[22,159,-40],[11,159,-44],[0,159,-46],[-11,159,-44],[-22,159,-40],[-30,159,-32],[-38,159,-23],[-41,159,-12],[-43,159,0],[-41,159,12],[-38,159,23],[-30,159,32],[-22,159,40],[-11,159,44]],
      [[0,166,15],[4,166,14],[7,166,13],[10,166,10],[12,166,8],[13,166,4],[14,166,0],[13,166,-4],[12,166,-8],[10,166,-10],[7,166,-13],[4,166,-14],[0,166,-15],[-4,166,-14],[-7,166,-13],[-10,166,-10],[-12,166,-8],[-13,166,-4],[-14,166,0],[-13,166,4],[-12,166,8],[-10,166,10],[-7,166,13],[-4,166,14]],
      [[0,166,5],[1,166,5],[3,166,5],[3,166,4],[4,166,3],[5,166,1],[5,166,0],[5,166,-1],[4,166,-3],[3,166,-4],[3,166,-5],[1,166,-5],[0,166,-5],[-1,166,-5],[-3,166,-5],[-3,166,-4],[-4,166,-3],[-5,166,-1],[-5,166,0],[-5,166,1],[-4,166,3],[-3,166,4],[-3,166,5],[-1,166,5]]],
      tone:[[2,73],[0,85],[0,95],[0,100],[0,94],[0,70],[0,79],[0,95],[0,98],[0,100],[0,96],[0,94],[0,91]]}
  };
  const headwearMeshes=new Map();
  function hatMesh(id,grade){
    const key=id+grade;
    if(headwearMeshes.has(key))return headwearMeshes.get(key);
    const T=K.THREE,{rows,tone}=hatBlocks[id],v=[],colour=[],weights=[],faces=[],ink=new T.Color();
    const sides=grade===2?24:grade?12:8;
    const step=24/sides;
    const keep=grade===2?rows.map((_,i)=>i):grade?
      rows.map((_,i)=>i).filter(i=>i<2||tone[i][0]!==tone[i-1][0]||i+1===rows.length||tone[i][0]!==tone[i+1][0]||i%2===0):
      [...new Set([0,1,3,5,Math.ceil(rows.length*.63),rows.length-2,rows.length-1])];
    let prior;
    for(const j of keep){
      const a=v.length/3;
      const [trim,k]=tone[j];
      ink.setHex(trim===0?0xffffff:trim===2?0x967759:['cap','bucket'].includes(id)?0xf4d6a3:0x2c2524);
      for(let i=0;i<24;i+=step){
        const [x,y,z]=rows[j][i];
        v.push(x*.001,y*.001,z*.001);
        const rib=id==='beanie'?i%2?.83:1.07:id==='cap'&&i%4===0?.835:1;
        const f=rib*k*.01;
        colour.push(ink.r*f,ink.g*f,ink.b*f);weights.push(trim?0:1,0);
      }
      if(prior!=null)for(let i=0;i<sides;i++){
        const n=(i+1)%sides;
        faces.push(prior+i,prior+n,a+n,prior+i,a+n,a+i);
      }
      prior=a;
    }
    for(let j=1;j<sides-1;j++)faces.push(prior,prior+j,prior+j+1);
    const g=new T.BufferGeometry();
    for(const [key,values,size] of [['position',v,3],['color',colour,3],['uv',weights,2]])
      g.setAttribute(key,new T.Float32BufferAttribute(values,size));
    g.setIndex(faces);g.computeVertexNormals();g.computeBoundingSphere();
    headwearMeshes.set(key,g);return g;
  }

  // Leather goods: rounded section rings and centre lines sampled from
  // the Blender patterns, in mm. Handles stay in the distant silhouette.
  const cutPatterns={
    tote:{rows:[
      [[59,0,49],[90,0,47],[108,0,43],[118,0,36],[123,0,23],[123,0,-23],[118,0,-36],[108,0,-43],[90,0,-47],[59,0,-49],[-59,0,-49],[-90,0,-47],[-108,0,-43],[-118,0,-36],[-123,0,-23],[-123,0,23],[-118,0,36],[-108,0,43],[-90,0,47],[-59,0,49]],
      [[65,7,57],[99,7,54],[118,7,50],[130,7,42],[135,7,27],[135,7,-27],[130,7,-42],[118,7,-50],[99,7,-54],[65,7,-57],[-65,7,-57],[-99,7,-54],[-118,7,-50],[-130,7,-42],[-135,7,-27],[-135,7,27],[-130,7,42],[-118,7,50],[-99,7,54],[-65,7,57]],
      [[70,65,63],[107,67,59],[128,68,53],[140,69,47],[146,69,29],[146,69,-30],[140,69,-44],[128,68,-55],[107,67,-59],[70,65,-60],[-70,65,-63],[-107,67,-59],[-128,68,-53],[-140,69,-47],[-146,69,-29],[-146,69,30],[-140,69,44],[-128,68,55],[-107,67,59],[-70,65,60]],
      [[82,157,61],[125,159,56],[149,160,50],[163,161,46],[170,162,27],[170,162,-29],[163,161,-41],[149,160,-53],[125,159,-57],[82,157,-56],[-82,157,-61],[-125,159,-56],[-149,160,-50],[-163,161,-46],[-170,162,-27],[-170,162,29],[-163,161,41],[-149,160,53],[-125,159,57],[-82,157,56]],
      [[87,221,57],[133,223,51],[158,226,45],[174,227,43],[181,228,24],[181,228,-27],[174,227,-36],[158,226,-49],[133,223,-52],[87,221,-51],[-87,221,-57],[-133,223,-51],[-158,226,-45],[-174,227,-43],[-181,228,-24],[-181,228,27],[-174,227,36],[-158,226,49],[-133,223,52],[-87,221,51]],
      [[87,225,57],[134,228,51],[159,231,44],[175,233,44],[182,234,24],[182,234,-28],[175,233,-35],[159,231,-50],[134,228,-52],[87,225,-50],[-87,225,-57],[-134,228,-51],[-159,231,-44],[-175,233,-44],[-182,234,-24],[-182,234,28],[-175,233,35],[-159,231,50],[-134,228,52],[-87,225,50]],
      [[84,222,54],[128,226,47],[153,229,40],[168,232,41],[175,233,22],[175,233,-26],[168,232,-32],[153,229,-47],[128,226,-49],[84,222,-45],[-84,222,-54],[-128,226,-47],[-153,229,-40],[-168,232,-41],[-175,233,-22],[-175,233,26],[-168,232,32],[-153,229,47],[-128,226,49],[-84,222,45]],
      [[79,197,42],[121,201,34],[145,205,28],[159,207,33],[165,209,15],[165,209,-20],[159,207,-21],[145,205,-36],[121,201,-36],[79,197,-32],[-79,197,-42],[-121,201,-34],[-145,205,-28],[-159,207,-33],[-165,209,-15],[-165,209,20],[-159,207,21],[-145,205,36],[-121,201,36],[-79,197,32]]],tone:[0,1,0,0,0,1,1,2],paths:[
      [1,7.3,[[-69,206,-58],[-69,235,-58],[-67,255,-58],[-60,274,-58],[-49,291,-58],[-35,303,-58],[-18,311,-58],[0,314,-58],[18,311,-58],[34,303,-58],[49,291,-58],[60,274,-58],[67,255,-58],[69,235,-58],[69,206,-58]]],
      [3,2.4,[[-60,206,-58],[-61,210,-58],[-64,214,-58],[-69,215,-58],[-74,214,-58],[-77,210,-58],[-78,206,-58],[-77,202,-58],[-74,198,-58],[-69,197,-58],[-64,198,-58],[-61,202,-58],[-60,206,-58]]],
      [1,7,[[-69,12,-58],[-69,68,-66],[-69,170,-64],[-69,198,-58]]],
      [3,2.4,[[78,206,-58],[77,210,-58],[74,214,-58],[69,215,-58],[64,214,-58],[61,210,-58],[60,206,-58],[61,202,-58],[64,198,-58],[69,197,-58],[74,198,-58],[77,202,-58],[78,206,-58]]],
      [1,7,[[69,12,-58],[69,68,-66],[69,170,-64],[69,198,-58]]],
      [1,7.3,[[-69,206,58],[-69,235,58],[-67,255,58],[-60,274,58],[-49,291,58],[-35,303,58],[-18,311,58],[0,314,58],[18,311,58],[34,303,58],[49,291,58],[60,274,58],[67,255,58],[69,235,58],[69,206,58]]],
      [3,2.4,[[-60,206,58],[-61,210,58],[-64,214,58],[-69,215,58],[-74,214,58],[-77,210,58],[-78,206,58],[-77,202,58],[-74,198,58],[-69,197,58],[-64,198,58],[-61,202,58],[-60,206,58]]],
      [1,7,[[-69,12,58],[-69,68,66],[-69,170,64],[-69,198,58]]],
      [3,2.4,[[78,206,58],[77,210,58],[74,214,58],[69,215,58],[64,214,58],[61,210,58],[60,206,58],[61,202,58],[64,198,58],[69,197,58],[74,198,58],[77,202,58],[78,206,58]]],
      [1,7,[[69,12,58],[69,68,66],[69,170,64],[69,198,58]]],
      [4,1.7,[[88,221,58],[134,223,51],[159,226,45],[175,227,43],[182,228,24],[182,228,-27],[175,227,-36],[159,226,-49],[134,223,-52],[88,221,-51],[-88,221,-58],[-134,223,-51],[-159,226,-45],[-175,227,-43],[-182,228,-24],[-182,228,27],[-175,227,36],[-159,226,49],[-134,223,52],[-88,221,51],[88,221,58]]]]},
    purse:{rows:[
      [[49,0,38],[75,0,36],[90,0,33],[98,0,28],[102,0,18],[102,0,-18],[98,0,-28],[90,0,-33],[75,0,-36],[49,0,-38],[-49,0,-38],[-75,0,-36],[-90,0,-33],[-98,0,-28],[-102,0,-18],[-102,0,18],[-98,0,28],[-90,0,33],[-75,0,36],[-49,0,38]],
      [[56,3,44],[86,3,42],[103,3,38],[113,3,32],[117,3,21],[117,3,-21],[113,3,-32],[103,3,-38],[86,3,-42],[56,3,-44],[-56,3,-44],[-86,3,-42],[-103,3,-38],[-113,3,-32],[-117,3,-21],[-117,3,21],[-113,3,32],[-103,3,38],[-86,3,42],[-56,3,44]],
      [[61,12,52],[93,12,50],[111,12,45],[121,12,38],[126,12,25],[126,12,-25],[121,12,-38],[111,12,-45],[93,12,-50],[61,12,-52],[-61,12,-52],[-93,12,-50],[-111,12,-45],[-121,12,-38],[-126,12,-25],[-126,12,25],[-121,12,38],[-111,12,45],[-93,12,50],[-61,12,52]],
      [[62,76,54],[94,76,52],[112,76,47],[123,76,39],[128,76,26],[128,76,-26],[123,76,-39],[112,76,-47],[94,76,-52],[62,76,-54],[-62,76,-54],[-94,76,-52],[-112,76,-47],[-123,76,-39],[-128,76,-26],[-128,76,26],[-123,76,39],[-112,76,47],[-94,76,52],[-62,76,54]],
      [[59,133,44],[90,133,42],[108,133,38],[118,133,32],[123,133,21],[123,133,-21],[118,133,-32],[108,133,-38],[90,133,-42],[59,133,-44],[-59,133,-44],[-90,133,-42],[-108,133,-38],[-118,133,-32],[-123,133,-21],[-123,133,21],[-118,133,32],[-108,133,38],[-90,133,42],[-59,133,44]],
      [[53,153,33],[82,153,32],[98,153,29],[107,153,24],[111,153,16],[111,153,-16],[107,153,-24],[98,153,-29],[82,153,-32],[53,153,-33],[-53,153,-33],[-82,153,-32],[-98,153,-29],[-107,153,-24],[-111,153,-16],[-111,153,16],[-107,153,24],[-98,153,29],[-82,153,32],[-53,153,33]],
      [[43,156,30],[66,156,29],[79,156,26],[87,156,22],[91,156,14],[91,156,-14],[87,156,-22],[79,156,-26],[66,156,-29],[43,156,-30],[-43,156,-30],[-66,156,-29],[-79,156,-26],[-87,156,-22],[-91,156,-14],[-91,156,14],[-87,156,22],[-79,156,26],[-66,156,29],[-43,156,30]],
      [[23,157,8],[35,157,8],[42,157,7],[46,157,6],[48,157,4],[48,157,-4],[46,157,-6],[42,157,-7],[35,157,-8],[23,157,-8],[-23,157,-8],[-35,157,-8],[-42,157,-7],[-46,157,-6],[-48,157,-4],[-48,157,4],[-46,157,6],[-42,157,7],[-35,157,8],[-23,157,8]]],tone:[1,0,0,0,0,0,1,1],paths:[
      [1,4.4,[[-115,142,1],[-115,171,1],[-111,191,1],[-100,210,1],[-81,227,1],[-58,239,1],[-30,247,1],[0,250,1],[30,247,1],[57,239,1],[81,227,1],[100,210,1],[111,191,1],[115,171,1],[115,142,1]]],
      [3,2.4,[[-107,143,3],[-108,147,3],[-111,150,3],[-115,151,3],[-119,150,3],[-122,147,3],[-123,143,3],[-122,139,3],[-119,136,3],[-115,135,3],[-111,136,3],[-108,139,3],[-107,143,3]]],
      [3,2.4,[[123,143,3],[122,147,3],[119,150,3],[115,151,3],[111,150,3],[108,147,3],[107,143,3],[108,139,3],[111,136,3],[115,135,3],[119,136,3],[122,139,3],[123,143,3]]],
      [1,4.8,[[-112,138,37],[-112,111,49],[-104,93,55],[-89,84,56],[0,66,58],[89,84,56],[104,93,55],[112,111,49],[112,138,37]]],
      [3,8,[[-15,67,64],[15,67,64]]]]},
    bucket:{rows:[
      [[20,0,67],[47,0,62],[66,0,52],[80,0,37],[86,0,16],[86,0,-16],[80,0,-37],[66,0,-52],[47,0,-62],[20,0,-67],[-20,0,-67],[-47,0,-62],[-66,0,-52],[-80,0,-37],[-86,0,-16],[-86,0,16],[-80,0,37],[-66,0,52],[-47,0,62],[-20,0,67]],
      [[24,7,75],[55,7,69],[77,7,58],[92,7,41],[100,7,18],[100,7,-18],[92,7,-41],[77,7,-58],[55,7,-69],[24,7,-75],[-24,7,-75],[-55,7,-69],[-77,7,-58],[-92,7,-41],[-100,7,-18],[-100,7,18],[-92,7,41],[-77,7,58],[-55,7,69],[-24,7,75]],
      [[25,28,80],[58,28,74],[82,28,62],[98,28,44],[106,28,19],[106,28,-19],[98,28,-44],[82,28,-62],[58,28,-74],[25,28,-80],[-25,28,-80],[-58,28,-74],[-82,28,-62],[-98,28,-44],[-106,28,-19],[-106,28,19],[-98,28,44],[-82,28,62],[-58,28,74],[-25,28,80]],
      [[29,113,98],[56,114,76],[81,111,65],[112,108,53],[100,109,19],[109,113,-21],[111,114,-53],[76,111,-61],[62,108,-84],[28,109,-94],[-23,113,-78],[-64,114,-86],[-88,111,-71],[-90,108,-43],[-120,109,-23],[-110,113,21],[-92,114,44],[-94,111,75],[-58,108,79],[-24,109,82]],
      [[24,179,73],[45,180,56],[68,177,49],[92,174,39],[81,175,14],[91,179,-16],[90,180,-39],[62,177,-45],[51,174,-63],[23,175,-69],[-19,179,-58],[-53,180,-65],[-71,177,-52],[-75,174,-32],[-99,175,-17],[-89,179,15],[-76,180,33],[-77,177,56],[-47,174,58],[-20,175,62]],
      [[21,201,64],[40,202,48],[61,199,44],[81,196,34],[72,197,12],[82,201,-14],[79,202,-34],[55,199,-39],[46,196,-56],[20,197,-60],[-17,201,-51],[-48,202,-58],[-62,199,-45],[-67,196,-28],[-89,197,-15],[-78,201,13],[-69,202,29],[-69,199,49],[-41,196,50],[-18,197,55]],
      [[25,225,78],[47,226,59],[74,223,55],[95,220,42],[85,221,15],[99,225,-17],[93,226,-41],[65,223,-48],[56,220,-70],[23,221,-72],[-20,225,-63],[-57,226,-71],[-73,223,-54],[-80,220,-35],[-105,221,-19],[-91,225,16],[-82,226,36],[-82,223,60],[-48,220,60],[-22,221,68]],
      [[23,228,70],[43,229,52],[70,226,50],[87,223,37],[78,224,13],[93,228,-16],[85,229,-36],[60,226,-43],[52,223,-63],[21,224,-64],[-19,228,-57],[-53,229,-65],[-66,226,-48],[-75,223,-32],[-98,224,-17],[-83,228,14],[-78,229,33],[-75,226,54],[-44,223,54],[-21,224,63]],
      [[19,206,46],[35,207,35],[58,204,34],[71,201,25],[64,202,9],[77,206,-11],[69,207,-24],[50,204,-29],[43,201,-43],[17,202,-42],[-16,206,-39],[-44,207,-44],[-54,204,-32],[-63,201,-22],[-80,202,-11],[-67,206,9],[-65,207,23],[-62,204,36],[-36,201,36],[-17,202,43]]],tone:[1,0,0,0,0,1,0,1,2],paths:[
      [1,6,[[-91,214,0],[-91,245,0],[-88,267,0],[-79,287,0],[-64,305,0],[-46,319,0],[-24,327,0],[0,330,0],[24,327,0],[45,319,0],[64,305,0],[79,287,0],[88,267,0],[91,245,0],[91,214,0]]],
      [1,3.4,[[21,201,65],[40,202,48],[61,199,44],[82,196,34],[73,197,12],[83,201,-14],[80,202,-34],[55,199,-39],[46,196,-57],[20,197,-61],[-17,201,-51],[-48,202,-59],[-62,199,-45],[-68,196,-28],[-90,197,-15],[-79,201,13],[-70,202,29],[-70,199,49],[-41,196,50],[-18,197,55],[21,201,65]]],
      [3,2.4,[[-5,198,64],[-6,202,64],[-8,204,64],[-12,205,64],[-15,204,64],[-18,202,64],[-19,198,64],[-18,194,64],[-16,192,64],[-12,191,64],[-8,192,64],[-6,194,64],[-5,198,64]]],
      [1,3.6,[[-12,198,67],[0,186,86],[-17,155,97],[-19,102,103]]],
      [3,4.7,[[-19,101,103],[-19,118,103]]],
      [3,2.4,[[19,198,64],[18,202,64],[16,204,64],[12,205,64],[9,204,64],[6,202,64],[5,198,64],[6,194,64],[8,192,64],[12,191,64],[16,192,64],[18,194,64],[19,198,64]]],
      [1,3.6,[[12,198,67],[0,186,86],[17,155,97],[19,102,103]]],
      [3,4.7,[[19,101,103],[19,118,103]]]]},
    pack:{rows:[
      [[44,0,58],[77,0,55],[97,0,48],[110,0,38],[116,0,22],[116,0,-22],[110,0,-38],[97,0,-48],[77,0,-55],[44,0,-58],[-44,0,-58],[-77,0,-55],[-97,0,-48],[-110,0,-38],[-116,0,-22],[-116,0,22],[-110,0,38],[-97,0,48],[-77,0,55],[-44,0,58]],
      [[49,8,73],[87,8,69],[110,8,61],[124,8,48],[131,8,27],[131,8,-28],[124,8,-49],[110,8,-62],[87,8,-70],[49,8,-74],[-49,8,-74],[-87,8,-70],[-110,8,-62],[-124,8,-49],[-131,8,-28],[-131,8,27],[-124,8,48],[-110,8,61],[-87,8,69],[-49,8,73]],
      [[52,27,76],[91,27,72],[116,27,64],[131,27,50],[138,27,28],[138,27,-30],[131,27,-52],[116,27,-66],[91,27,-74],[52,27,-79],[-52,27,-79],[-91,27,-74],[-116,27,-66],[-131,27,-52],[-138,27,-30],[-138,27,28],[-131,27,50],[-116,27,64],[-91,27,72],[-52,27,76]],
      [[52,203,69],[91,203,65],[115,203,56],[130,203,43],[137,203,21],[137,203,-37],[130,203,-59],[115,203,-72],[91,203,-80],[52,203,-84],[-52,203,-84],[-91,203,-80],[-115,203,-72],[-130,203,-59],[-137,203,-37],[-137,203,21],[-130,203,43],[-115,203,56],[-91,203,65],[-52,203,69]],
      [[49,267,63],[87,267,59],[110,267,51],[124,267,38],[131,267,17],[131,267,-38],[124,267,-59],[110,267,-72],[87,267,-80],[49,267,-84],[-49,267,-84],[-87,267,-80],[-110,267,-72],[-124,267,-59],[-131,267,-38],[-131,267,17],[-124,267,38],[-110,267,51],[-87,267,59],[-49,267,63]],
      [[40,320,51],[71,320,48],[90,320,41],[102,320,30],[107,320,11],[107,320,-36],[102,320,-55],[90,320,-66],[71,320,-73],[40,320,-76],[-40,320,-76],[-71,320,-73],[-90,320,-66],[-102,320,-55],[-107,320,-36],[-107,320,11],[-102,320,30],[-90,320,41],[-71,320,48],[-40,320,51]],
      [[24,349,32],[43,349,30],[54,349,25],[61,349,17],[65,349,4],[65,349,-31],[61,349,-44],[54,349,-52],[43,349,-57],[24,349,-59],[-24,349,-59],[-43,349,-57],[-54,349,-52],[-61,349,-44],[-65,349,-31],[-65,349,4],[-61,349,17],[-54,349,25],[-43,349,30],[-24,349,32]],
      [[9,354,19],[15,354,17],[19,354,14],[22,354,8],[23,354,-1],[23,354,-26],[22,354,-36],[19,354,-41],[15,354,-45],[9,354,-47],[-9,354,-47],[-15,354,-45],[-19,354,-41],[-22,354,-36],[-23,354,-26],[-23,354,-1],[-22,354,8],[-19,354,14],[-15,354,17],[-9,354,19]]],tone:[1,1,0,0,0,0,0,1],paths:[
      [1,7,[[-41,347,-16],[-41,356,-16],[-40,363,-16],[-36,369,-16],[-29,374,-16],[-21,378,-16],[-11,380,-16],[0,381,-16],[11,380,-16],[20,378,-16],[29,374,-16],[36,369,-16],[40,363,-16],[41,356,-16],[41,347,-16]]],
      [1,11,[[-61,319,-76],[-64,264,-126],[-67,199,-131],[-76,67,-99],[-82,17,-69]]],
      [1,4,[[-136,194,-5],[-133,268,-7],[-114,319,-9],[-59,354,-12],[0,355,-12]]],
      [1,11,[[61,319,-76],[64,264,-126],[67,199,-131],[76,67,-99],[82,17,-69]]],
      [1,4,[[136,194,-5],[133,268,-7],[114,319,-9],[59,354,-12],[0,355,-12]]],
      [3,4,[[89,335,-5],[118,326,2]]],
      [1,4,[[-103,57,76],[-96,153,74],[0,160,77],[96,153,74],[103,57,76]]],
      [1,5,[[-83,139,74],[0,144,78],[83,139,74]]],
      [3,4,[[66,142,79],[64,119,82]]]]},
    case:{rows:[
      [[75,28,81],[101,28,78],[115,28,73],[123,28,65],[127,28,48],[127,28,-48],[123,28,-65],[115,28,-73],[101,28,-78],[75,28,-81],[-75,28,-81],[-101,28,-78],[-115,28,-73],[-123,28,-65],[-127,28,-48],[-127,28,48],[-123,28,65],[-115,28,73],[-101,28,78],[-75,28,81]],
      [[89,35,95],[121,35,92],[137,35,86],[146,35,76],[150,35,56],[150,35,-56],[146,35,-76],[137,35,-86],[121,35,-92],[89,35,-95],[-89,35,-95],[-121,35,-92],[-137,35,-86],[-146,35,-76],[-150,35,-56],[-150,35,56],[-146,35,76],[-137,35,86],[-121,35,92],[-89,35,95]],
      [[94,61,102],[127,61,99],[144,61,92],[154,61,82],[158,61,60],[158,61,-60],[154,61,-82],[144,61,-92],[127,61,-99],[94,61,-102],[-94,61,-102],[-127,61,-99],[-144,61,-92],[-154,61,-82],[-158,61,-60],[-158,61,60],[-154,61,82],[-144,61,92],[-127,61,99],[-94,61,102]],
      [[94,383,102],[127,383,99],[144,383,92],[154,383,82],[158,383,60],[158,383,-60],[154,383,-82],[144,383,-92],[127,383,-99],[94,383,-102],[-94,383,-102],[-127,383,-99],[-144,383,-92],[-154,383,-82],[-158,383,-60],[-158,383,60],[-154,383,82],[-144,383,92],[-127,383,99],[-94,383,102]],
      [[89,408,95],[121,408,92],[137,408,86],[146,408,76],[150,408,56],[150,408,-56],[146,408,-76],[137,408,-86],[121,408,-92],[89,408,-95],[-89,408,-95],[-121,408,-92],[-137,408,-86],[-146,408,-76],[-150,408,-56],[-150,408,56],[-146,408,76],[-137,408,86],[-121,408,92],[-89,408,95]],
      [[78,417,86],[105,417,83],[120,417,78],[128,417,69],[132,417,51],[132,417,-51],[128,417,-69],[120,417,-78],[105,417,-83],[78,417,-86],[-78,417,-86],[-105,417,-83],[-120,417,-78],[-128,417,-69],[-132,417,-51],[-132,417,51],[-128,417,69],[-120,417,78],[-105,417,83],[-78,417,86]],
      [[68,417,77],[93,417,75],[105,417,70],[112,417,62],[116,417,45],[116,417,-45],[112,417,-62],[105,417,-70],[93,417,-75],[68,417,-77],[-68,417,-77],[-93,417,-75],[-105,417,-70],[-112,417,-62],[-116,417,-45],[-116,417,45],[-112,417,62],[-105,417,70],[-93,417,75],[-68,417,77]],
      [[38,417,26],[51,417,25],[58,417,24],[62,417,21],[64,417,15],[64,417,-15],[62,417,-21],[58,417,-24],[51,417,-25],[38,417,-26],[-38,417,-26],[-51,417,-25],[-58,417,-24],[-62,417,-21],[-64,417,-15],[-64,417,15],[-62,417,21],[-58,417,24],[-51,417,25],[-38,417,26]]],tone:[1,0,0,0,0,1,1,0],paths:[
      [1,6.8,[[-46,419,1],[-46,429,1],[-44,436,1],[-40,442,1],[-33,448,1],[-23,452,1],[-12,455,1],[0,456,1],[12,455,1],[23,452,1],[33,448,1],[40,442,1],[44,436,1],[46,429,1],[46,419,1]]],
      [1,14,[[-114,14,-64],[-121,14,-64],[-121,37,-64]]],
      [1,14,[[-114,14,64],[-121,14,64],[-121,37,64]]],
      [1,5,[[-151,34,0],[-162,54,0],[-162,376,0],[-151,401,0]]],
      [1,14,[[114,14,-64],[121,14,-64],[121,37,-64]]],
      [1,14,[[114,14,64],[121,14,64],[121,37,64]]],
      [1,5,[[151,34,0],[162,54,0],[162,376,0],[151,401,0]]],
      [0,4.6,[[-100,52,95],[-100,72,101],[-100,377,101],[-100,393,95]]],
      [0,4.6,[[-60,52,95],[-60,72,101],[-60,377,101],[-60,393,95]]],
      [0,4.6,[[-20,52,95],[-20,72,101],[-20,377,101],[-20,393,95]]],
      [0,4.6,[[20,52,95],[20,72,101],[20,377,101],[20,393,95]]],
      [0,4.6,[[60,52,95],[60,72,101],[60,377,101],[60,393,95]]],
      [0,4.6,[[100,52,95],[100,72,101],[100,377,101],[100,393,95]]]]},
    barrel:{rows:[
      [[56,0,63],[93,0,60],[115,0,54],[128,0,43],[134,0,26],[134,0,-26],[128,0,-43],[115,0,-54],[93,0,-60],[56,0,-63],[-56,0,-63],[-93,0,-60],[-115,0,-54],[-128,0,-43],[-134,0,-26],[-134,0,26],[-128,0,43],[-115,0,54],[-93,0,60],[-56,0,63]],
      [[65,8,78],[108,8,74],[133,8,66],[148,8,54],[155,8,33],[155,8,-33],[148,8,-54],[133,8,-66],[108,8,-74],[65,8,-78],[-65,8,-78],[-108,8,-74],[-133,8,-66],[-148,8,-54],[-155,8,-33],[-155,8,33],[-148,8,54],[-133,8,66],[-108,8,74],[-65,8,78]],
      [[69,29,91],[115,29,87],[141,29,78],[157,29,63],[165,29,38],[165,29,-38],[157,29,-63],[141,29,-78],[115,29,-87],[69,29,-91],[-69,29,-91],[-115,29,-87],[-141,29,-78],[-157,29,-63],[-165,29,-38],[-165,29,38],[-157,29,63],[-141,29,78],[-115,29,87],[-69,29,91]],
      [[71,86,92],[117,86,88],[144,86,79],[161,86,64],[169,86,39],[169,86,-39],[161,86,-64],[144,86,-79],[117,86,-88],[71,86,-92],[-71,86,-92],[-117,86,-88],[-144,86,-79],[-161,86,-64],[-169,86,-39],[-169,86,39],[-161,86,64],[-144,86,79],[-117,86,88],[-71,86,92]],
      [[67,152,75],[110,152,71],[136,152,64],[152,152,52],[159,152,31],[159,152,-31],[152,152,-52],[136,152,-64],[110,152,-71],[67,152,-75],[-67,152,-75],[-110,152,-71],[-136,152,-64],[-152,152,-52],[-159,152,-31],[-159,152,31],[-152,152,52],[-136,152,64],[-110,152,71],[-67,152,75]],
      [[60,178,43],[99,178,41],[122,178,37],[136,178,30],[143,178,18],[143,178,-18],[136,178,-30],[122,178,-37],[99,178,-41],[60,178,-43],[-60,178,-43],[-99,178,-41],[-122,178,-37],[-136,178,-30],[-143,178,-18],[-143,178,18],[-136,178,30],[-122,178,37],[-99,178,41],[-60,178,43]],
      [[48,182,24],[79,182,23],[98,182,20],[109,182,17],[114,182,10],[114,182,-10],[109,182,-17],[98,182,-20],[79,182,-23],[48,182,-24],[-48,182,-24],[-79,182,-23],[-98,182,-20],[-109,182,-17],[-114,182,-10],[-114,182,10],[-109,182,17],[-98,182,20],[-79,182,23],[-48,182,24]],
      [[41,183,9],[67,183,9],[82,183,8],[92,183,6],[96,183,4],[96,183,-4],[92,183,-6],[82,183,-8],[67,183,-9],[41,183,-9],[-41,183,-9],[-67,183,-9],[-82,183,-8],[-92,183,-6],[-96,183,-4],[-96,183,4],[-92,183,6],[-82,183,8],[-67,183,9],[-41,183,9]]],tone:[1,1,0,0,0,0,1,1],paths:[
      [1,7.3,[[-69,147,-81],[-69,169,-81],[-67,184,-81],[-60,199,-81],[-49,211,-81],[-35,221,-81],[-18,227,-81],[0,229,-81],[18,227,-81],[34,221,-81],[49,211,-81],[60,199,-81],[67,184,-81],[69,169,-81],[69,147,-81]]],
      [3,2.4,[[-60,147,-81],[-61,152,-81],[-64,155,-81],[-69,156,-81],[-74,155,-81],[-77,152,-81],[-78,147,-81],[-77,142,-81],[-74,139,-81],[-69,138,-81],[-64,139,-81],[-61,142,-81],[-60,147,-81]]],
      [1,7,[[-69,13,-86],[-69,64,-96],[-69,98,-94],[-69,139,-81]]],
      [3,2.4,[[78,147,-81],[77,152,-81],[74,155,-81],[69,156,-81],[64,155,-81],[61,152,-81],[60,147,-81],[61,142,-81],[64,139,-81],[69,138,-81],[74,139,-81],[77,142,-81],[78,147,-81]]],
      [1,7,[[69,13,-86],[69,64,-96],[69,98,-94],[69,139,-81]]],
      [1,7.3,[[-69,147,81],[-69,169,81],[-67,184,81],[-60,199,81],[-49,211,81],[-35,221,81],[-18,227,81],[0,229,81],[18,227,81],[34,221,81],[49,211,81],[60,199,81],[67,184,81],[69,169,81],[69,147,81]]],
      [3,2.4,[[-60,147,81],[-61,152,81],[-64,155,81],[-69,156,81],[-74,155,81],[-77,152,81],[-78,147,81],[-77,142,81],[-74,139,81],[-69,138,81],[-64,139,81],[-61,142,81],[-60,147,81]]],
      [1,7,[[-69,13,86],[-69,64,96],[-69,98,94],[-69,139,81]]],
      [3,2.4,[[78,147,81],[77,152,81],[74,155,81],[69,156,81],[64,155,81],[61,152,81],[60,147,81],[61,142,81],[64,139,81],[69,138,81],[74,139,81],[77,142,81],[78,147,81]]],
      [1,7,[[69,13,86],[69,64,96],[69,98,94],[69,139,81]]],
      [4,1.7,[[48,182,24],[80,182,23],[99,182,20],[110,182,17],[115,182,10],[115,182,-10],[110,182,-17],[99,182,-20],[80,182,-23],[48,182,-24],[-48,182,-24],[-80,182,-23],[-99,182,-20],[-110,182,-17],[-115,182,-10],[-115,182,10],[-110,182,17],[-99,182,20],[-80,182,23],[-48,182,24],[48,182,24]]],
      [1,5,[[-144,176,0],[-111,186,0],[111,186,0],[144,176,0]]],
      [3,3,[[97,186,0],[137,186,1]]]]}
  };
  const carryShapes=new Map();
  function carryMesh(style,grade){
    const key=style+grade;
    if(carryShapes.has(key))return carryShapes.get(key);
    const T=K.THREE,{rows,tone,paths}=cutPatterns[style],verts=[],color=[],weights=[],idx=[];
    const ink=new T.Color(),palette=[0xffffff,0x49352d,0x342f2d,0xc69449,0xe8d8c0];
    const push=([x,y,z],mat,f)=>{
      verts.push(x*.001,y*.001,z*.001);ink.setHex(palette[mat]);
      color.push(ink.r*f,ink.g*f,ink.b*f);weights.push(mat===0?1:mat===1?.124:0,0);
    };
    function connect(a,b,n){
      for(let i=0;i<n;i++){
        const j=(i+1)%n;
        idx.push(a+i,a+j,b+j,a+i,b+j,b+i);
      }
    }
    const edges=grade===2?Array.from({length:20},(_,i)=>i):grade?
      [0,2,3,4,5,6,7,9,10,12,13,14,15,16,17,19]:[0,2,3,6,7,10,12,13,16,17];
    const n=edges.length;
    let prev=-1;
    for(const j of grade?rows.keys():[0,1,3,4,rows.length-2,rows.length-1]){
      const start=verts.length/3;
      for(const i of edges)push(rows[j][i],tone[j],j===0?.432:j===1?.812:j===3?1.027:.941);
      if(prev>=0)connect(prev,start,n);prev=start;
    }
    for(let j=1;j<n-1;j++)idx.push(0,j+1,j,prev,prev+j,prev+j+1);
    for(const [mat,r,line] of paths){
      if(!grade&&r<5.3||grade===1&&r<2.4)continue;
      const point=i=>new T.Vector3(...line[i]);
      let last=-1,norm=null;
      const sides=grade===2?6:4;
      for(let i=0;i<line.length;i++){
        if(!grade&&line.length>10&&i>0&&i<line.length-1&&i%2===0)continue;
        const tangent=point(Math.min(i+1,line.length-1)).sub(point(Math.max(i-1,0))).normalize();
        const here=point(i),axis=norm||new T.Vector3(0,0,1);
        const right=new T.Vector3().crossVectors(tangent,axis);
        if(right.lengthSq()<.000001)right.crossVectors(tangent,new T.Vector3(0,1,0));
        if(right.lengthSq()<.000001)right.crossVectors(tangent,new T.Vector3(1,0,0));
        right.normalize();norm=new T.Vector3().crossVectors(right,tangent).normalize();
        const start=verts.length/3;
        for(let j=0;j<sides;j++){
          const a=Math.PI*2*j/sides;
          const p=here.clone().addScaledVector(right,r*Math.cos(a)).addScaledVector(norm,-r*Math.sin(a));
          push(p.toArray(),mat,.903+.123*Math.cos(a));
        }
        if(last>=0)connect(last,start,sides);
        last=start;
      }
    }
    const geo=new T.BufferGeometry();
    for(const [key,values,size] of [['position',verts,3],['color',color,3],['uv',weights,2]])
      geo.setAttribute(key,new T.Float32BufferAttribute(values,size));
    geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();
    carryShapes.set(key,geo);return geo;
  }

  function displayModels(S,W,D,shape,caption,radius){
    const T=K.THREE,list=new Map(),[cx,cz]=P(...Lp(S,W*.5,D*.5));
    function put(id,a,d,y,yaw,shade,scale){
      if(!list.has(id))list.set(id,[]);
      const [x,z]=P(...Lp(S,a,d));
      list.get(id).push([x-cx,y,z-cz,yaw,shade,scale]);
      if(!radius)return;
      const w=radius(id)*scale;
      const pt=(p,q)=>[x+p,FL+y+.002,z+q];
      K.quad('gt_contact',[pt(-w,-w),pt(-w,w),pt(w,w),pt(w,-w)],[0,1,0],[[0,0],[0,1],[1,1],[1,0]]);
    }
    function finish(){
      if(!list.size)return;
      const lod=new T.LOD(),pose=new T.Object3D(),c=new T.Color();
      lod.name='고투몰 · '+caption;lod.position.set(cx,FL,cz);
      for(const g of [2,1,0]){
        const group=new T.Group();
        for(const [id,units] of list){
          const m=new T.InstancedMesh(shape(id,g),knitCloth,units.length);
          for(const [i,[x,y,z,yaw,shade,scale]] of units.entries()){
            pose.position.set(x,y,z);pose.rotation.y=yaw;pose.scale.setScalar(scale);pose.updateMatrix();
            m.setMatrixAt(i,pose.matrix);m.setColorAt(i,c.setHex(shade));
          }
          m.computeBoundingSphere();m.computeBoundingBox();group.add(m);
        }
        const distance=radius?[10.5,5.7,0]:[7.68,3.71,0];
        lod.addLevel(group,distance[g],.085);
      }
      K.addMesh(lod);
    }
    return {put,finish};
  }

  // Folded scarves draped over a rail. The tails are different lengths
  // and include woven borders. Both sides are visible from the aisle.
  const silk=new K.THREE.MeshPhongMaterial({vertexColors:true,side:K.THREE.DoubleSide,shininess:13,specular:0x302720});
  function wraps(S,W,D){
    const T=K.THREE,ink=new T.Color(),vertices=[],colours=[],indices=[];
    const [cx,cz]=P(...Lp(S,W*.5,D*.5));
    const coloursOfThread=[0x813e42,0x687b88,0xe0ba89,0x3b4a55,0xdbc6c0,0xc18860,0x5b6256,0x83736f];
    function drape(a,d,y,yaw,length,width,seed){
      const [x,z]=P(...Lp(S,a,d)),c=Math.cos(yaw),s=Math.sin(yaw);
      const border=coloursOfThread[(seed+3)%8],raw=coloursOfThread[seed%8];
      const samples=10;
      let prior=-1;
      const rows=[[-.067,.82],[-.061,.73],[-.056,.717],[-.052,.595],[-.048,.297],
        [-.022,.004],[-.015,-.021],[0,-.029],[.015,-.021],[.022,.004],
        [.049,.265],[.051,.512],[.069,.757],[.074,.783],[.076,.846],
        [.077,.86],[.077,.876],[.079,.891],[.08,.946],[.082,1]];
      for(const [i,[depth,part]] of rows.entries()){
        const start=vertices.length/3;
        for(let j=0;j<=samples;j++){
          const t=j/samples-.5;
          const wave=Math.cos(19*t+.9*seed+part*.84),silhouette=part>.24?1:0;
          const u=width*t*(.873+.095*part)+.016*Math.sin(part*5+seed);
          const v=depth+.016*wave*silhouette+.009*Math.sin(part*8+seed)*silhouette;
          const h=part*length+(part>.96?.014*Math.sin(t*8+seed):0);
          vertices.push(x-cx+c*u+s*v,y-h,z-cz+c*v-s*u);
          const edge=i===1||i===2||i===12||i===13||i===16||i===15||j===0||j===samples;
          ink.setHex(edge?border:i===14||i===18?0xe9d7b2:raw);
          const light=.903+.105*wave-.076*part;
          colours.push(ink.r*light,ink.g*light,ink.b*light);
          if(prior!==-1&&j){
            const b=prior+j,a=start+j;
            indices.push(b-1,b,a,b-1,a,a-1);
          }
        }
        prior=start;
      }
    }
    function finish(){
      if(!vertices.length)return;
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colours,3));
      g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();
      const scarves=new T.Mesh(g,silk);
      scarves.name='고투몰 · 실크 스카프';scarves.position.set(cx,FL,cz);
      K.addMesh(scarves);
    }
    return {drape,finish};
  }

  function pegRacks(S,W,D,stock){
    const T=K.THREE,{box}=decorPieces(S),pairs=[];
    const mid=W*.5,end=D-.12,off=stockRecess(S,W);
    const seed=Math.abs(Math.floor(S.uc*19));
    const [cx,cz]=P(...Lp(S,mid,D*.5));
    const racks=S.num==='A-092';
    const dark=0x383535,metal=0x9d978a;
    const cream=0xf3eee2,frame=racks?dark:seed%2?0x9b856a:0xdfd7c2;
    const palette=stock?[0xfffcf3,0xe3deca,0x99938a,0x333134,0xecddc3,0x464650,0xe3daba,0xe9bead]:
      racks?[0x202023,0x313339,0x7a7580,0xe8e5dc,0xfffbec,0xeac7d0,0x19181f,0xf6f1de]:
      seed%3?[0x343237,0x665b53,0xa39483,0xece5d0,0xcaa6a2,0x9199a1,0x984e42,0x3c4d50]:
        [0x414149,0x87736a,0xc98f74,0xded0ad,0xede5d7,0xa7aba2,0xd7b7b2,0x844745];
    // The rear and side walls share the same shelf profile. Positive d is
    // always behind the front of that shelf, irrespective of the shop row.
    function display(a,b,z,side,rows,base,tall,offset){
      if(b-a<.191)return;
      const dir=side===0?1:-1;
      const yaw=side==null?FACE[outFace(S)]:
        FACE[S.fr.au?(dir*S.fr.au>0?'+u':'-u'):(dir*S.fr.av>0?'+v':'-v')];
      const local=(x,d)=>side==null?[x,z+d]:[z-dir*d,x];
      function panel(left,right,f,e,y,h,mat,solid){
        const [a,d]=local(left,f),[b,g]=local(right,e);
        box(Math.min(a,b),Math.max(a,b),Math.min(d,g),Math.max(d,g),y,h,mat,solid);
      }
      const gap=tall?.362:.291,high=base+gap*rows;
      if(base<.7){
        panel(a,b,-.241,.075,.018,base-.034,frame,true);
        panel(a+.009,b-.009,-.256,.082,base-.016,.023,cream);
        for(let x=a+.017;x<b-.202;x+=.314)
          panel(x,Math.min(b-.013,x+.303),-.247,-.241,.068,base-.115,cream);
      }
      panel(a,b,0,.043,base,high-base+.068,cream);
      for(const x of [a,b])panel(x-.009,x+.009,-.033,.056,base,high-base+.068,frame);
      const count=Math.max(1,Math.floor((b-a-.052)/.177));
      for(let i=0;i<rows;i++){
        const y=base+gap*(i+1)-.018;
        panel(a,b,-.019,.003,y-.01,.021,metal);
        for(let j=0;j<count;j++){
          const x=a+(j+.5)*(b-a)/count;
          const k=seed+i*2+j+offset;
          const [u,v]=local(x,-.13);
          const [px,pz]=P(...Lp(S,u,v));
          const h=tall?1.221+.081*(k%2):i===3||i===2&&stock?.781:.904+.044*(k%3);
          const shade=palette[(seed+offset+i*3+Math.floor(j/(racks?2:seed%3+1)))%8];
          pairs.push([px-cx,y,pz-cz,yaw+.092*Math.sin(x*16.1+y),h,shade]);
          panel(x-.0035,x+.0035,-.16,-.012,y-.003,.006,metal);
        }
      }
      panel(a-.013,b+.013,-.186,.064,high+.041,.032,frame);
      panel(a+.012,b-.012,-.16,-.133,high+.034,.007,0xfff4d1);
    }
    function finish(){
      if(!pairs.length)return;
      const lod=new T.LOD(),pose=new T.Object3D(),c=new T.Color();
      lod.position.set(cx,FL,cz);lod.name='고투몰 · 양말 진열';
      for(const grade of [2,1,0]){
        const m=new T.InstancedMesh(hangingPair(grade),knitCloth,pairs.length);
        for(const [i,[x,y,z,yaw,h,shade]] of pairs.entries()){
          pose.position.set(x,y,z);pose.rotation.y=yaw;pose.scale.set(1,h,1);pose.updateMatrix();
          m.setMatrixAt(i,pose.matrix);m.setColorAt(i,c.setHex(shade));
        }
        m.computeBoundingSphere();m.computeBoundingBox();
        lod.addLevel(m,[9.65,4.63,0][grade],.082);
      }
      K.addMesh(lod);
    }
    return {display,finish,frame,palette,cream,dark};
  }

  function sockShop(S,W,D,stock){
    const {box}=decorPieces(S),{display,finish,frame,palette,cream,dark}=pegRacks(S,W,D,stock);
    const mid=W*.5,end=D-.12,off=stockRecess(S,W);
    const seed=Math.abs(Math.floor(S.uc*19));
    const racks=S.num==='A-092';
    const width=mid-.56, till=W-.568;
    for(let s=0;s<2;s++){
      const a=s?W-width:.143,b=s?W-.143:width;
      const z=off[s]+.493;
      if(racks||!stock&&(seed%4!==1||s)){
        display(a,b,z,null,racks||s&&seed%2?5:6,.387,racks||s&&seed%2,3+s);
        if(s===0&&!S.num&&seed%4!==0){
          box((a+b)/2-.036,(a+b)/2+.036,z-.011,z+.009,2.101,.29,frame);
          lsign(S,'1,500',(a+b)/2,z-.03,FL+2.345,.468,.172,outFace(S),{bg:'#f8f4e9',fg:'#6e2326',pxPerM:210});
        }
      }else{
        box(a,b,z-.316,z+.247,.016,.698,frame,true);
        box(a-.01,b+.01,z-.325,z+.265,.714,.032,cream);
        for(const x of [a+.02,b-.02])box(x-.021,x+.021,z-.319,z+.259,.746,.065,cream);
        box(a,b,z-.325,z-.317,.746,.064,cream);
        box(a,b,z-.326,z-.319,.029,.054,dark);
        box(a+.034,b-.034,z-.329,z-.325,.512,.101,0xddbc4a);
        if(stock)lsign(S,'양말',(a+b)*.5,z-.334,FL+.562,.286,.094,outFace(S),{bg:'#ddbc4a',fg:'#33291e',pxPerM:220});
        const count=Math.floor((b-a-.08)/.18);
        for(let k=0;k<count;k++){
          const x=a+.04+(b-a-.08)*(k+.5)/count;
          for(let j=0;j<3;j++)for(let m=0;m<4+(k+j)%3;m++){
            const t=z-.285+j*.17;
            box(x-.068,x+.068,t,t+.158,.746+.029*m,.028,palette[(k+2*j+s)%8]);
            box(x-.069,x+.069,t+.032,t+.078,.748+.029*m,.028,cream);
          }
        }
      }
      display(z+.296,s?D-1.497:end-.349,s?W-.151:.151,s,racks?5:6,.391,racks,5+s);

    }
    display(.119,till-.513,end,null,S.num==='G-005'?3:6,.404,false,4);
    display(till-.463,till+.441,end,null,1,1.907,false,5);
    const t=D-1.132;
    const half=W<2.68?.339:.402;
    box(till-half,till+half,t-.244,t+.249,.011,.928,frame,true);
    retailTill(S,till,t,seed,W<2.68?11:13);
    if(S.r<.46||stock){
      const [x,z]=P(...Lp(S,till,D-.499));
      K.person(x,FL,z,{rotY:FACE[outFace(S)],shirt:0x8d7967,pants:0x302b2e});
    }
    finish();
  }

  function emetShop(S,W,D,info){
    // The rear shop is the original sewn textile display. Clear the pier
    // in the left jamb and raise the cross-aisle scarves above head level.
    const front=.928,depth=(D-front-.097)/3;
    const [x,z]=P(...Lp(S,W*.5,front)),face=outFace(S),angle=FACE[face];
    placeShopStock(K,'Emet',[x,FL+.014,z],angle,[(W-.146)/3.6,1.13,depth]);
    const footprint={skip:['top','bottom','n','s','e','w']};
    for(const [l,r] of [[.053,.323],[.677,.947]]){
      lbox(S,l*W,r*W,front+.114,front+1.048*depth,FL,1,0,footprint);
    }
    lbox(S,.226,W-.226,front+1.962*depth,front+2.817*depth,FL,1.32,0,footprint);
    // Two stands at the opening. The short stand ends at the column.
    const {box}=decorPieces(S),silkRail=wraps(S,W,D);
    const sx=(W-.146)/3.6;
    for(const offset of [-1.14,1.12]){
      const centre=W*.5-sx*offset;
      box(centre-sx*.472,centre+sx*.472,front+.22*depth,front+.96*depth,0,.026,0x563e2c);
    }
    // The two low shelves in west.glb need a carcass and wall fixings.
    const z0=front+1.998*depth,z1=front+2.807*depth;
    box(.303,W-.303,z0,z1,.012,.815,0x967256);
    const door=(W-.636)/4;
    for(let i=0;i<4;i++){
      const l=.318+door*i;
      box(l+.007,l+door-.007,z0-.018,z0,.084,.681,0xb28a69);
      box(l+door*.36,l+door*.64,z0-.037,z0-.018,.665,.026,0x705244);
    }
    for(const d of [.19,1.48]){
      const along=front+depth*d;
      for(const l of [.274,W-.274])
        box(l-.01,l+.01,along-.013,along+.013,2.43,.168,0x56534b);
    }
    for(const [side,l,r] of [[0,.47,W*.5-.538],[1,W*.5+.538,W-.117]]){
      box(l,r,.182,.784,.012,.499,0x7e5841,true);
      box(l-.012,r+.012,.169,.798,.511,.035,0x9c7252);
      for(const u of [l+.025,r-.025])box(u-.013,u+.013,.39,.416,.546,1.588,0x3c3a35);
      const n=side?3:2;
      for(let j=0;j<2;j++){
        const y=1.328+.758*j;
        box(l+.02,r-.02,.39,.416,y-.013,.026,0x584f40);
        const step=(r-l-.091)/n;
        for(let i=0;i<n;i++){
          const a=l+.045+step*(i+.5);
          silkRail.drape(a,.403,y,angle,.628+.052*Math.cos(i+j),step-.022,3*side+4*j+i);
        }
      }
    }
    silkRail.finish();
    lsign(S,info.name,W-.312,-.161,FL+2.175,.594,.27,face,{bg:info.bg,fg:info.fg,pxPerM:180,box:.045});
  }

  function hatShop(S,W,D,stock){
    const {box}=decorPieces(S),caps=displayModels(S,W,D,hatMesh,'모자',id=>id==='straw'?.192:id==='cap'?.115:.147),silkRail=wraps(S,W,D);
    const seed=Math.abs(Math.round(47*S.uc)),mid=W*.5;
    const acorn=S.num==='C-027',packed=S.num==='D-098';
    const tower=S.photo==='sock-tower';
    const hosiery=acorn||packed||tower?pegRacks(S,W,D,stock):null;
    const off=stockRecess(S,W),face=outFace(S),front=FACE[face];
    const wood=seed%2?0xb49779:0xe2ddd2;
    const light=0xf1ebdf,rail=0x46433e;
    const shades=[0x464040,0x716e61,0xe1d0b4,0x4b5d54,0x913a35,0x2e3954,0x393534,0xc6945a,0xead6cd,0x617580,0x463a36,0xad8c70];
    const look=seed%3;
    const styles=[['bucket','cap','straw','fedora'],['fedora','beret','bucket','cap'],['beanie','cap','bucket','beret']][look];
    const pay=W-.567;
    const half=W<2.68?.339:.402;
    function wardrobe(a,b,z,side,flags,index){
      if(b-a<.254)return;
      const dir=side===0?1:-1;
      const yaw=side==null?front:FACE[S.fr.au?(dir*S.fr.au>0?'+u':'-u'):(dir*S.fr.av>0?'+v':'-v')];
      const local=(x,d)=>side==null?[x,z+d]:[z-dir*d,x];
      function panel(l,r,f,e,y,h,mat,solid=false){
        const [a,d]=local(l,f),[b,g]=local(r,e);
        box(Math.min(a,b),Math.max(a,b),Math.min(d,g),Math.max(d,g),y,h,mat,solid);
      }
      panel(a,b,-.421,.019,.015,.389,wood,true);
      for(let i=0;i<Math.ceil((b-a)/.481);i++){
        const width=(b-a)/Math.ceil((b-a)/.481),x=a+width*i;
        panel(x+.005,x+width-.005,-.428,-.421,.081,.299,light);
        panel(x+width*.36,x+width*.64,-.443,-.428,.287,.019,rail);
      }
      for(const u of [a+.012,b-.012])panel(u-.012,u+.012,-.426,.018,.404,1.867,wood);
      panel(a,b,.005,.018,.391,1.877,light);
      const n=flags?2:6,step=1.837/n;
      for(let j=0;j<=n;j++){
        const y=.428+j*step,t=seed+index*7+j;
        panel(a,b,-.431,.018,y-.024,.024,wood);
        panel(a+.025,b-.025,-.409,-.388,y-.029,.005,0xffedc7);
        if(j===n)break;
        if(flags){
          const h=y+step-.114;
          panel(a+.02,b-.02,-.248,-.226,h-.013,.026,rail);
          const cnt=Math.max(1,Math.floor((b-a-.079)/.164));
          for(let k=0;k<cnt;k++){
            const x=a+.035+(b-a-.07)*(k+.5)/cnt;
            silkRail.drape(...local(x,-.237),h,yaw,.651+.048*Math.sin(t+k),Math.min((b-a-.076)/cnt-.024,.176),t+k);
          }
        }else{
          const style=styles[t%4];
          const size={straw:.441,bucket:.361,fedora:.39,beret:.335,cap:.297,beanie:.256}[style];
          const width=b-a-.065,cols=Math.max(1,Math.floor(width/size));
          for(let k=0;k<cols;k++){
            const x=a+.032+width*(k+.5)/cols,scale=Math.min(.945,width/cols/size);
            const theta=yaw+.293*Math.cos(k*1.19+j*3.3);
            caps.put(style,...local(x,style==='cap'?-.191:-.211),y,theta,shades[(t+k)%12],scale);
          }
        }
      }
    }
    for(let side=0;side<2;side++){
      const a=side?mid+.569:.122,b=side?W-.122:mid-.569;
      const z=off[side]+.193,end=side?D-1.506:D-.629;
      const socks=hosiery&&(side||packed);
      const scarves=!hosiery&&look===1&&side===0;
      if(socks){
        hosiery.display(a,b,z+.384,null,side?5:6,.413,!!side,3+side);
      }else{
        const x=(a+b)*.5;
        box(a,b,z,z+.629,.014,.619,wood,true);
        box(a-.006,b+.006,z-.006,z+.64,.633,.028,light);
        box(a+.02,b-.02,z-.019,z,.024,.047,rail);
        if(scarves){
          for(const u of [a+.042,b-.042])box(u-.015,u+.015,z+.296,z+.32,.661,1.536,rail);
          for(let j=0;j<2;j++){
            const y=1.429+.709*j;
            box(a+.031,b-.031,z+.293,z+.319,y-.013,.026,rail);
            const n=Math.max(2,Math.floor((b-a-.14)/.19));
            for(let i=0;i<n;i++){
              const x=a+.061+(i+.5)*(b-a-.122)/n;
              silkRail.drape(x,z+.306,y,front,.608+.026*Math.sin(i*4+j),.179,seed+j*3+i);
            }
          }
        }else{
          const tiers=acorn?5:3+(seed+side)%3;
          for(const u of [a+.048,b-.048]){
            box(u-.016,u+.016,z+.472,z+.513,.661,(tiers-1)*.332,rail);
          }
          for(let j=0;j<tiers;j++){
            const y=.661+.332*j;
            if(j)box(a+.013,b-.013,z+.068,z+.536,y-.026,.026,light);
            const style=styles[(seed+side+j)%4],cnt=Math.max(1,Math.floor((b-a-.182)/(style==='cap'?.31:.416)));
            for(let i=0;i<cnt;i++){
              const x=a+.088+(i+.5)*(b-a-.176)/cnt;
              const tone=shades[(seed+j+3*i+side)%12];
              if(S.line==='A' && S.uc>-225 && S.uc<-222 && cnt===1){
                addHat(S,x,z+.282,FL+y+.001,tone,.79,.952,.068*Math.sin(j+side));
              }else caps.put(style,x,z+.282,y,front+.291*Math.sin(i+4*j+seed),tone,.975);
            }
          }
          if(side&&!S.num&&!tower){
            box(x-.041,x+.041,z+.009,z+.025,.662,.251,wood);
            lsign(S,'29,900',x,z,FL+.869,Math.min(.441,b-a),.129,face,{bg:'#fff9e9',fg:'#2e2821',pxPerM:198});
          }
        }
      }
      if(sockWall(side))hosiery.display(z+.762,end,side?W-.153:.153,side,6,.391,false,seed);
      else wardrobe(z+.758,end,side?W-.119:.119,side,!hosiery&&side===(seed%2),side+2);
    }
    function sockWall(side){return hosiery&&(packed||side===1);}
    wardrobe(.121,pay-.512,D-.124,null,false,4);
    const till=D-1.127;
    box(pay-half,pay+half,till-.243,till+.251,.012,.927,wood,true);
    retailTill(S,pay,till,seed,W<2.68?11:13);
    if(S.r<.42||packed){
      const [x,z]=P(...Lp(S,pay,D-.517));
      K.person(x,FL,z,{rotY:front,shirt:seed%2?0x44424c:0xb0a58d,pants:0x333039});
    }
    caps.finish();silkRail.finish();hosiery?.finish();
  }

  // C-012 and C-026 mix scarves with leather goods. B-091 carries
  // hosiery at the door, and the C-052 front tier has wheeled cases.
  function handbagShop(S,W,D,stock){
    const {box}=decorPieces(S),seed=Math.abs(Math.floor(S.uc*67)),mid=W*.5;
    const goods=displayModels(S,W,D,carryMesh,'가방',id=>id==='bucket'?.129:.169);
    const fabric=wraps(S,W,D);
    const front=outFace(S),yaw=FACE[front],off=stockRecess(S,W);
    const has=key=>stock?.items.some(t=>t.shape===key);
    const scarf=has('scarf'),rack=has('socks')?pegRacks(S,W,D,stock):null;
    const packs=has('backpack'),travel=has('luggage'),knit=has('knitwear');
    const cream=0xf1ebdf,met=0x625349,black=0x2b2927;
    const dense=S.num==='B-038'||S.num==='B-085'||S.num==='C-012';
    const dark=S.num==='A-089'||seed%4===2&&!S.num;
    const trim=dark?0x47403a:seed%3===0?0xcaa97c:0xada292;
    const board=dark?0x947351:dense?0xd6c2a4:0xe8e2dc;
    const colours=[0x282427,0x5a392d,0xb98960,0xd5ab76,0x5f5242,0xb14f3d,0xfbedd6,0x303137,
      0x212428,0xc5843d,0x203446,0x7a3631,0xca907e,0x536054,0xbec5c2,0x713729];
    const style=travel?['case','purse','tote','barrel']:
      packs?['pack','barrel','pack','tote','bucket']:
      dense?['tote','purse','bucket','purse','tote']:
      seed%2?['purse','bucket','barrel','tote']:['barrel','tote','purse','bucket'];
    const pay=W-.552,half=W<2.68?.339:.402;
    function display(a,b,z,side,which,index){
      if(b-a<.316)return;
      const dir=side===0?1:-1;
      const turn=side==null?yaw:FACE[S.fr.au?(dir*S.fr.au>0?'+u':'-u'):(dir*S.fr.av>0?'+v':'-v')];
      const local=(x,d)=>side==null?[x,z+d]:[z-dir*d,x];
      function panel(l,r,f,e,y,h,mat,solid=false){
        const [a,d]=local(l,f),[b,g]=local(r,e);
        box(Math.min(a,b),Math.max(a,b),Math.min(d,g),Math.max(d,g),y,h,mat,solid);
      }
      const n=which==='scarf'?2:which==='case'?3:dense?6:4;
      const base=which==='case'?.091:dense?.164:.333;
      const step=(2.284-base)/n;
      panel(a,b,-.369,.018,.019,base-.023,trim,true);
      if(base>.14){
        const cnt=Math.ceil((b-a)/.467);
        for(let i=0;i<cnt;i++){
          const w=(b-a)/cnt,x=a+i*w;
          panel(x+.004,x+w-.004,-.378,-.369,.033,base-.067,board);
          if(base>.26)panel(x+.134,x+w-.134,-.393,-.377,base-.113,.018,met);
        }
      }
      for(const u of [a+.012,b-.012])panel(u-.012,u+.012,-.372,.017,base,2.289-base,trim);
      panel(a,b,.003,.022,base,2.28-base,cream);
      for(let i=0;i<=n;i++){
        const y=base+step*i,t=seed+i+index;
        panel(a,b,-.379,.019,y-.022,.022,board);
        if(i===n)break;
        panel(a+.025,b-.025,-.348,-.333,y+step-.029,.007,0xffefcc);
        if(which==='scarf'){
          const h=y+step-.147;
          panel(a+.021,b-.021,-.195,-.173,h-.012,.024,met);
          const cnt=Math.max(1,Math.floor((b-a-.066)/.184));
          for(let k=0;k<cnt;k++){
            const x=a+.033+(b-a-.066)*(k+.5)/cnt;
            fabric.drape(...local(x,-.184),h,turn,.676+.037*Math.cos(k*5+t),.168,k+t);
          }
          continue;
        }
        const id=which==='case'?'case':style[t%style.length];
        const fullWidth={case:.43,pack:.358,purse:.324,bucket:.284,barrel:.399,tote:.411}[id];
        const spacing=dense?fullWidth*.837:fullWidth;
        const span=b-a-.079,cnt=Math.max(1,Math.floor(span/spacing));
        const scale=Math.min(span/cnt/fullWidth,dense?.833:id==='case'?.928:.954);
        for(let k=0;k<cnt;k++){
          const x=a+.04+(k+.5)*span/cnt;
          const tilt=.223*Math.sin(t+2.4*k);
          goods.put(id,...local(x,id==='pack'?-.207:-.182),y,turn+tilt,colours[(t*3+k)%16],scale);
          if(k%4===1){
            panel(x-.045,x+.045,-.352,-.328,y,.048,0xfbf3dc);
            panel(x-.029,x+.027,-.355,-.352,y+.021,.006,black);
          }
        }
      }
    }
    for(let s=0;s<2;s++){
      const a=s?mid+.557:.125,b=s?W-.125:mid-.557;
      const z=off[s]+.182,u=z+(s&&knit?.794:.717),end=s?D-1.508:D-.59;
      if(s&&rack){
        rack.display(a,b,z+.389,null,5,.372,true,4);
      }else if(s&&knit){
        clothesRail({...S,showKind:'cardigan'},a+.018,z+.416,b-a-.036,seed);
        lbox(S,a,b,z-.023,z+.754,FL,1.52,0,{skip:['n','s','e','w','top','bottom']});
      }else if(s&&scarf){
        display(a,b,z+.529,null,'scarf',2);
      }else{
        const tiers=travel&&!s?3:dense?4:seed%3===1?2:3;
        const base=travel&&!s?.274:dense?.374:.492;
        const step=travel&&!s?.57:dense?.444:.486;
        box(a,b,z,z+.555,.017,base-.023,trim,true);
        box(a+.011,b-.011,z-.004,z,.027,.041,black);
        for(const x of [a+.023,b-.023]){
          box(x-.017,x+.017,z+.412,z+.452,base,(tiers-1)*step,met);
          box(x-.017,x+.017,z+.141,z+.181,base,(tiers-1)*step,met);
        }
        for(let i=0;i<tiers;i++){
          const y=base+step*i;
          box(a-.012,b+.012,z-.01,z+.564,y-.032,.032,board);
          const id=travel&&!s?'case':packs&&s?'pack':i===0?(s?'purse':'tote'):style[(i+seed+s)%style.length];
          const w=id==='purse'?.354:id==='pack'?.377:.439;
          const n=Math.max(1,Math.floor((b-a-.109)/w)),span=b-a-.104;
          for(let k=0;k<n;k++){
            const x=a+.052+span*(k+.5)/n;
            goods.put(id,x,z+.263,y,yaw+.215*Math.sin(seed+s+k*3+i),colours[(seed+k+i*2+s*7)%16],Math.min(.981,span/n/w));
          }
        }
        if(!S.num){
          const x=(a+b)/2;
          box(x-.028,x+.028,z-.009,z+.022,base,.152,met);
          lsign(S,s?'39,900':'29,900',x,z-.014,FL+base+.128,.342,.119,front,{bg:'#fff9ec',fg:'#322822',pxPerM:192});
        }
      }
      if(rack&&s)rack.display(u,end,W-.155,s,6,.352,false,5);
      else display(u,end,s?W-.125:.125,s,scarf&&!s?'scarf':travel&&!s?'case':'mixed',3+s);
    }
    display(.119,pay-.469,D-.115,null,S.num==='C-026'?'scarf':'mixed',9);
    const z=D-1.118;
    box(pay-half,pay+half,z-.251,z+.245,.012,.927,board,true);
    retailTill(S,pay,z,seed,W<2.68?11:13);
    if(S.r<.39||dense){
      const [x,z]=P(...Lp(S,pay,D-.474));
      K.person(x,FL,z,{rotY:yaw,shirt:seed%2?0x554b48:0x70665c,pants:0x363239});
    }
    rack?.finish();fabric.finish();goods.finish();
  }

  // Accessory cards are only 9 cm wide. The near level keeps fasteners,
  // stones and rims. The two lower levels share their colour and outline.
  const accessoryCards=new Map();
  function mountedSet(id,grade){
    const key=id+grade;
    if(accessoryCards.has(key))return accessoryCards.get(key);
    const T=K.THREE,v=[],c=[],t=[],indices=[],ink=new T.Color();
    const gold=0xc89b53,silver=0xd2d0cd,dark=0x544739,pearl=0xfff4df;
    const stone=0xffffff;
    const eye=id==='drop'||id==='hoops';
    const paper=id==='drop'?0x514a47:id==='pin'?0xe8daca:0xf4ede2;
    const isDark=paper===0x514a47;
    function point(x,y,z,col,w=0,light=1){
      v.push(.001*x,.001*y,.001*z);ink.setHex(col);
      c.push(ink.r*light,ink.g*light,ink.b*light);t.push(w,0);
    }
    function panel(x,y,z,width,h,col,w=0,rear=false){
      const a=v.length/3;
      for(const [u,k] of [[-1,-1],[1,-1],[1,1],[-1,1]])
        point(x+u*width*.5,y+k*h*.5,z,col,w,.94+.06*k);
      if(rear)indices.push(a,a+2,a+1,a,a+3,a+2);
      else indices.push(a,a+1,a+2,a,a+2,a+3);
    }
    function gem(x,y,z,rx,ry,deep,col,w,rotation=0){
      const a=v.length/3,n=grade===2?8:grade?6:4;
      const cs=Math.cos(rotation),sn=Math.sin(rotation);
      point(x-rx*.146,y+ry*.119,z+deep,col,w,1.35);
      for(let i=0;i<n;i++){
        const angle=i*Math.PI*2/n,u=rx*Math.cos(angle),h=ry*Math.sin(angle);
        point(x+cs*u-sn*h,y+sn*u+cs*h,z,col,w,.764+.217*Math.sin(angle));
        indices.push(a,a+1+i,a+1+(i+1)%n);
      }
    }
    function rim(x,y,z,w,h,r,col){
      const a=v.length/3,n=grade===2?20:10;
      for(let i=0;i<n;i++){
        const q=2*Math.PI*i/n;
        for(const k of [1,-1])
          point(x+(w+k*r)*Math.cos(q),y+(h+k*r)*Math.sin(q),z,col,0,.94+.33*Math.sin(q*3));
        const l=a+2*i,b=a+2*((i+1)%n);
        indices.push(l,b,b+1,l,b+1,l+1);
      }
    }
    function butterfly(x,y,r){
      for(const k of [-1,1]){
        gem(x+k*13,y,6,13,9,6,stone,1,k*.211);
        if(grade===2){
          gem(x+k*9,y-7,7,5,9,2.2,stone,1,k*.631);
          gem(x+k*13,y+2,10.6,8,3,.72,stone,.86,k*.204);
        }
      }
      gem(x,y,10,r,r+1,5,gold,0);
    }
    const h=eye?103:122;
    panel(0,-h*.5+8,0,89,h,paper);
    if(grade){
      panel(0,-h*.5+8,-3,89,h,0xb1a797,0,true);
      panel(0,0,.24,13,6,isDark?0xd3c6b9:dark);
      panel(0,-12,.27,31,2,isDark?gold:dark);
      panel(0,-h+15,.28,58,1.4,isDark?gold:0xb6a184);
      if(grade===2){
        for(const x of [-18,-9,0,9,18])panel(x,-16,.3,6,1.2,0xa9967b);
      }
    }
    if(id==='drop'||id==='hoops'){
      for(const x of [-21,21]){
        if(!grade){gem(x,-51,1,13,21,3,stone,1);continue;}
        gem(x,-33,2,5.4,5.4,4,gold,0);
        if(id==='drop'){
          panel(x,-46,3,2.6,26,gold);
          gem(x,-61,4,10,13,7,pearl,0);
          if(grade===2){
            rim(x,-60,5,12,16,1.2,gold);
            gem(x,-41,4,4,5,2.4,stone,1);
            gem(x-3,-58,9.9,2,2,1,pearl,0);
          }
        }else{
          rim(x,-53,4,13.5,18,2.2,gold);
          gem(x,-71,5,5.6,7,3,stone,1);
          if(grade===2)for(const a of [-.83,-.48,.48,.83])
            gem(x+13.5*Math.sin(a),-53-18*Math.cos(a),5.5,2.4,2.4,2.1,pearl,0);
        }
      }
    }else if(id==='bow'){
      for(const y of [-41,-79]){
        if(grade)butterfly(0,y,4.3);
        else panel(0,y,1,49,18,stone,1);
      }
    }else if(id==='pin'){
      for(const y of [-34,-59,-84]){
        panel(0,y,3,62,9,gold);
        panel(-2,y,4,52,7,stone,1);
        if(grade)for(const x of [-28,28])gem(x,y,5,5.7,5.7,4,pearl,0);
        if(grade===2)for(const x of [-17,-8,1,10,19])gem(x,y,5,2.9,3.1,2.1,silver,0);
      }
    }else{
      if(!grade)gem(0,-62,1,28,28,4,stone,1);
      else{
        rim(0,-61,4,27,28,3.4,gold);
        for(let j=0;j<(grade===2?15:7);j++){
          const theta=Math.PI*j*2/(grade===2?15:7);
          gem(27*Math.cos(theta),-61+28*Math.sin(theta),5,4.8,4.8,3.7,
            j%2?pearl:stone,j%2?0:1);
        }
      }
    }
    const geo=new T.BufferGeometry();
    for(const [tag,values,n] of [['position',v,3],['color',c,3],['uv',t,2]])
      geo.setAttribute(tag,new T.Float32BufferAttribute(values,n));
    geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
    accessoryCards.set(key,geo);
    return geo;
  }

  function jewelleryShop(S,W,D,stock){
    const {box}=decorPieces(S),seed=Math.abs(Math.floor(S.uc*331));
    const mid=W*.5,off=stockRecess(S,W);
    const id=S.num,front=outFace(S),yaw=FACE[front];
    const scarf=stock?.items.some(t=>t.shape==='scarf');
    const mixed=id==='D-019'||id==='B-107';
    const hair=['A-015','C-023','A-030','B-065'].includes(id);
    const jewel=id==='C-034'||id==='A-090'||!id&&seed%3===0;
    const pale=id==='C-034'||seed%4===3;
    const cream=0xf2ece0,black=0x302f30,metal=0x957959;
    const shell=id==='B-065'?0xc3865e:pale?0xf1e8db:seed%3?0xc2ac90:0x554941;
    const silkRail=wraps(S,W,D),stockings=id==='A-019'?pegRacks(S,W,D,stock):null;
    const cards=displayModels(S,W,D,mountedSet,'머리핀과 귀걸이');
    const hats=mixed?displayModels(S,W,D,hatMesh,'모자',()=>.15):null;
    const bags=mixed?displayModels(S,W,D,carryMesh,'잡화',()=>.16):null;
    const kinds=hair?['bow','pin','bow','pin','band']:
      jewel?['drop','band','hoops','drop']:['pin','band','drop','bow','hoops'];
    const colours=[0x49393a,0x8c5142,0xe3c89f,0x3b4249,0x756859,0x952f48,
      0x918478,0x3b746d,0x7896ac,0xb9a5a1,0xdeaaaa,0x322c2c];
    const pay=W-.536;
    function necklaces(a,b,z,offset){
      const count=Math.max(1,Math.floor((b-a)/.317));
      const size=Math.min(.998,(b-a)/count/.32);
      for(let i=0;i<count;i++){
        const x=a+(b-a)*(i+.5)/count;
        const c=(offset+i)%2?0x544741:0x293039;
        const {cyl}=decorPieces(S);
        const y=.774,w=size;
        cyl(x,z,y,.021,.103*w,metal,12);
        cyl(x,z,y+.021,.048,.058*w,c,12);
        const contour=[[.051,.105,.059],[.093,.128,.068],[.181,.122,.075],
          [.215,.086,.062],[.237,.057,.051],[.332,.05,.049],[.348,.044,.047]];
        const p=(j,t)=>{
          const [h,r,d]=contour[j];
          const [u,v]=P(...Lp(S,x+r*w*Math.sin(t),z-d*w*Math.cos(t)));
          return [u,FL+y+h,v];
        };
        for(let j=1;j<contour.length;j++)for(let k=0;k<14;k++){
          const t=k*Math.PI/7,end=(k+1)*Math.PI/7;
          const turn=yaw-S.fr.dv*(t+end)*.5;
          const normal=[Math.sin(turn),0,Math.cos(turn)];
          K.quad(c,[p(j-1,t),p(j-1,end),p(j,end),p(j,t)],normal);
        }
        cyl(x,z,y+.334,.015,.044*w,c,12);
        // The strand follows the changing cross-section of the shoulder.
        // Use arc length so both ends of the necklace have the same spacing.
        for(const side of [-1,1]){
          let last=null;
          for(let k=0;k<=90;k++){
            const t=k/90,h=.102+.143*t;
            const j=contour.findIndex(p=>p[0]>=h);
            const [y0,w0,d0]=contour[j-1],[y1,w1,d1]=contour[j];
            const r=(h-y0)/(y1-y0),a=t*2.337;
            const u=(w*(w0+(w1-w0)*r)+.006)*Math.sin(a);
            const d=(w*(d0+(d1-d0)*r)+.006)*Math.cos(a);
            if(last&&Math.hypot(u-last[0],d-last[1],h-last[2])<.015)continue;
            last=[u,d,h];
            if(side===1&&k===0)continue;
            const [px,pz]=P(...Lp(S,x+u*side,z-d));
            K.dome({x:px,z:pz,y:FL+y+h,rx:.008,rz:.008,ry:.008,seg:6,rings:3,hemi:false,
              mat:k%3?0xf9e4c8:0xd3a962,solid:false});
          }
        }
        const [u,v]=P(...Lp(S,x,z-(.068*w+.011)));
        K.dome({x:u,z:v,y:FL+y+.086,rx:.017,rz:.012,ry:.023,seg:8,rings:5,hemi:false,
          mat:colours[(seed+offset+i)%12],solid:false});
      }
    }
    function shopFrame(a,b,z,side,type,num){
      if(b-a<.231)return;
      const dir=side===0?1:-1;
      const angle=side==null?yaw:FACE[S.fr.au?(dir*S.fr.au>0?'+u':'-u'):(dir*S.fr.av>0?'+v':'-v')];
      const local=(x,d)=>side==null?[x,z+d]:[z-dir*d,x];
      function panel(l,r,f,e,y,h,mat,solid=false){
        const [a,d]=local(l,f),[b,g]=local(r,e);
        box(Math.min(a,b),Math.max(a,b),Math.min(d,g),Math.max(d,g),y,h,mat,solid);
      }
      const wide=type==='hat'||type==='bag',reach=wide?.411:type==='wrap'?.322:.23;
      const height=2.148;
      const base=type==='low'?.742:.446;
      const top=type==='low'?1.19:height;
      const rows=wide?4:type==='wrap'?2:type==='low'?2:seed%2?9:8;
      const step=(top-base)/rows;
      panel(a,b,-reach,.012,.019,base-.024,shell,true);
      panel(a+.006,b-.006,-reach-.009,-reach,.021,.055,black);
      const drawers=Math.ceil((b-a)/.437);
      for(let j=0;j<drawers;j++){
        const w=(b-a)/drawers,x=a+w*j;
        panel(x+.006,x+w-.006,-reach-.009,-reach,.086,base-.127,cream);
        if(w>.21)panel(x+w*.361,x+w*.639,-reach-.024,-reach-.008,base-.154,.014,metal);
      }
      panel(a,b,-reach-.016,.026,base-.026,.026,shell);
      panel(a,b,.001,.034,base,top-base+.072,pale?0xfffbf5:0xe6ddce);
      for(const u of [a+.008,b-.008])
        panel(u-.01,u+.01,-.033,.048,base,top-base+.082,shell);
      for(let j=0;j<rows;j++){
        const row=seed+num*7+j;
        if(wide){
          const y=base+step*j;
          if(j)panel(a,b,-reach,.026,y-.026,.026,cream);
          const span=b-a-.063,total=Math.max(1,Math.floor(span/.371));
          for(let k=0;k<total;k++){
            const x=a+.032+span*(k+.5)/total;
            const t=row+k,colour=colours[t%12];
            const size=Math.min(.943,span/total/.379);
            const dir=angle+.174*Math.sin(t*5);
            if(type==='hat'){
              const cut=['cap','bucket','fedora','beanie'][row%4];
              hats.put(cut,...local(x,-.186),y,dir,colour,size);
            }else{
              const cut=id==='D-019'?'pack':['bucket','tote','purse'][row%3];
              bags.put(cut,...local(x,-.21),y,dir,colour,size);
            }
          }
          continue;
        }
        const h=base+step*(j+1)-.018;
        if(type==='wrap'){
          const y=h-.069;
          panel(a,b,-.201,-.179,y-.011,.022,black);
          const total=Math.max(1,Math.floor((b-a-.08)/.181));
          for(let k=0;k<total;k++){
            const x=a+.04+(k+.5)*(b-a-.08)/total;
            silkRail.drape(...local(x,-.19),y,angle,.628+.04*Math.cos(k*3.03+j),.17,row+k);
          }
        }else{
          panel(a+.008,b-.008,-.131,-.106,h-.011,.023,metal);
          for(const x of [a+.024,b-.024])panel(x-.008,x+.008,-.115,.001,h-.009,.018,black);
          const width=b-a-.079,total=Math.max(1,Math.floor(width/.12));
          for(let k=0;k<total;k++){
            const x=a+.04+(k+.5)*width/total;
            const shade=colours[(row+Math.floor(k*.5))%12];
            const style=kinds[(row+Math.floor(k/3))%kinds.length];
            const itemScale=.97+.068*Math.sin(k+row*.3);
            cards.put(style,...local(x,-.133),h,angle,shade,itemScale);
          }
        }
      }
      panel(a-.007,b+.007,-reach+.012,.052,top+.062,.036,shell);
      panel(a+.018,b-.018,-reach+.031,-reach+.052,top+.055,.008,0xffe7bf);
    }
    for(let s=0;s<2;s++){
      const a=s?mid+.554:.123,b=s?W-.123:mid-.554;
      const z=off[s]+.174;
      const u=z+.775,v=s?D-1.534:D-.596;
      const low=jewel||hair||!id&&seed%2===0;
      if(s&&stockings){
        stockings.display(a,b,z+.376,null,6,.392,false,3);
      }else{
        const type=mixed?s?'hat':'bag':scarf&&!s?'wrap':low&&(!s||jewel)?'low':'card';
        shopFrame(a,b,z+.53,null,type,1+s);
        if(type==='low'){
          box(a+.012,b-.012,z+.035,z+.292,.014,.728,shell,true);
          box(a+.006,b-.006,z+.019,z+.299,.742,.032,cream);
          if(jewel&&s){
            necklaces(a+.022,b-.022,z+.153,s*3);
          }else{
            const n=Math.max(1,Math.floor((b-a-.06)/.142));
            for(let i=0;i<n;i++){
              const x=a+.031+(b-a-.062)*(i+.5)/n;
              box(x-.06,x+.06,z+.108,z+.186,.774,.028,black);
              box(x-.006,x+.006,z+.151,z+.162,.802,.139,metal);
              const style=kinds[(i+3*s)%kinds.length];
              cards.put(style,x,z+.147,.935,yaw,colours[i%12],1.13);
            }
          }
        }
      }
      if(!s&&id==='A-019'){
        lsign(S,'3장 5,000원',(a+b)/2,z+.139,FL+2.127,Math.min(b-a,1.12),.225,front,
          {bg:'#f5ce89',fg:'#683728',pxPerM:195});
      }
      if(s&&stockings)stockings.display(u,v,W-.142,s,6,.388,false,5);
      else shopFrame(u,v,s?W-.132:.132,s,mixed?s?'bag':'hat':scarf&&!s?'wrap':'card',4+s);
    }
    shopFrame(.141,pay-.478,D-.127,null,mixed?'bag':'card',6);
    const z=D-1.167;
    box(pay-.399,pay+.399,z-.252,z+.245,.011,.928,shell,true);
    retailTill(S,pay,z,seed);
    if(S.r<.453||id==='C-034'){
      const [x,z]=P(...Lp(S,pay,D-.485));
      K.person(x,FL,z,{rotY:yaw,shirt:seed%2?0x604e48:0x989a94,pants:0x343136});
    }
    cards.finish();hats?.finish();bags?.finish();stockings?.finish();silkRail.finish();
  }

  // Short lathed profiles for skincare testers. Cap, shoulders, label and
  // base use the same draw as the coloured bottle. Dimensions in mm.
  const sampleBodies=new Map();
  function sampleMesh(id,grade){
    const key=id+grade;
    if(sampleBodies.has(key))return sampleBodies.get(key);
    const T=K.THREE,v=[],c=[],weights=[],triangles=[],ink=new T.Color();
    const white=0xffffff,ivory=0xf6f2e9,black=0x272627,metal=0xab915d;
    function add(x,h,z,color,w=0,bright=1){
      v.push(x*.001,h*.001,z*.001);
      ink.setHex(color);
      c.push(ink.r*bright,ink.g*bright,ink.b*bright);
      weights.push(w,0);
    }
    function tile(x,h,z,width,height,colour,mix=0,rear=false){
      const a=v.length/3;
      for(const [i,j] of [[-1,-1],[1,-1],[1,1],[-1,1]])
        add(x+i*width*.5,h+j*height*.5,z,colour,mix,.948+j*.052);
      if(rear)triangles.push(a,a+2,a+1,a,a+3,a+2);
      else triangles.push(a,a+1,a+2,a,a+2,a+3);
    }
    function iris(x,h,z,r){
      const n=grade===2?24:grade?14:8;
      let prev=v.length/3;
      add(x,h,z+1.5,black);
      for(const [j,scale] of (grade?[.39,.44,.71,.9,1]:[.44,1]).entries()){
        const start=v.length/3;
        for(let k=0;k<n;k++){
          const t=2*Math.PI*k/n;
          const dark=j===0||j===4;
          add(x+r*scale*Math.sin(t),h+r*scale*Math.cos(t),z+1.12*(1-scale),
            dark?black:white,dark?0:1,k%2?.85:1.12);
          const next=(k+1)%n;
          if(!j)triangles.push(prev,start+next,start+k);
          else triangles.push(prev+k,prev+next,start+next,prev+k,start+next,start+k);
        }
        prev=start;
      }
      if(grade)tile(x-3,h+4,z+1.78,2.7,2.7,white);
    }
    function band(first,n){
      for(let j=0;j<n;j++){
        const i=(j+1)%n;
        triangles.push(first+j,first+i,first+i+n,first+j,first+i+n,first+j+n);
      }
    }
    function lid(first,n){
      for(let j=1;j<n-1;j++)triangles.push(first,first+j,first+j+1);
    }
    const square=id==='iris'||id==='mask'||id==='carton'||id==='palette';
    if(square){
      const [w,h,d]={iris:[41,101,22],mask:[55,156,6],carton:[31,144,31],palette:[45,97,14]}[id];
      for(let j=0;j<2;j++)for(const [x,z] of [[-w,d],[w,d],[w,-d],[-w,-d]])
        add(x,h*j,z,white,id==='iris'?.142:1,j?1:.829);
      band(0,4);lid(4,4);
      if(id==='iris'){
        iris(0,61,d+.61,24);
        if(grade)tile(0,19,d+1.1,42,4,black);
      }else if(id==='palette'){
        tile(0,h*.5,d+1,w*1.92,h*.944,black);
        const n=grade?3:2,size=grade?23:35;
        for(let i=0;i<n;i++)for(let j=0;j<n;j++)
          tile((i+.5-n*.5)*(size+3),h*.5+(j+.5-n*.5)*(size+3),d+1.6,
            size,size,[0x854635,0xca8b82,0xd9a37a,0xd6b99c,0xa86352][(i+j*2)%5],.12);
      }else{
        tile(0,.52*h,d+.47,w*1.825,h*.56,ivory,.105);
        if(grade){
          tile(0,.615*h,d+.84,w*1.11,6,black);
          tile(0,.414*h,d+.87,w*.885,4,metal);
          tile(0,.348*h,d+.85,w*.81,3,black);
        }
      }
    }else{
      const profiles={
        pump:[[0,27,1],[7,29,1],[94,29,1],[113,28,1],[120,14,1],[123,14,0],[133,13,0],[134,7,0],[144,7,0],[145,14,0],[152,14,0]],
        cream:[[0,39,1],[3,42,1],[38,42,1],[40,42,0],[43,43,0],[63,43,0],[66,39,0]],
        serum:[[0,19,1],[5,22,1],[62,22,1],[71,18,1],[75,12,0],[97,12,0],[98,8,0],[112,7,0],[118,4,0]],
        lip:[[0,11,1],[4,11,1],[42,11,1],[44,12,0],[52,12,0],[53,9,0],[75,9,0],[76,7,1],[96,7,1]],
        mist:[[0,21,1],[6,24,1],[114,24,1],[124,22,1],[131,14,0],[155,14,0],[157,13,0]]
      };
      const profile=profiles[id],n=grade===2?14:grade?8:6;
      const use=grade===2?profile:profile.filter(([h,r,k],j)=>j===0||j===profile.length-1||
        j===1||profile[j-1][2]!==k||profile[j+1][2]!==k||grade===1&&j%2===0);
      let a=0;
      for(const [j,[h,r,k]] of use.entries()){
        a=v.length/3;
        for(let i=0;i<n;i++){
          const ang=2*Math.PI*i/n;
          const high=id==='lip'&&h===96?h+4.5*Math.sin(ang):h;
          add(r*Math.sin(ang),high,r*Math.cos(ang),k?white:id==='lip'?black:ivory,k,j?.985:.768);
        }
        if(j)band(a-n,n);
      }
      lid(a,n);
      if(grade){
        const w=profile[1][1],y=id==='cream'?21:id==='lip'?24:id==='serum'?37:67;
        tile(0,y,w+.48,w*1.287,y*.915,ivory,.064);
        tile(0,y+2,w+.917,w*.811,2.8,black);
        if(grade===2)tile(0,y-4,w+.934,w*.68,1.7,metal);
        if(id==='pump')tile(13,148,12,34,5,ivory);
      }
    }
    const g=new T.BufferGeometry();
    for(const [k,values,n] of [['position',v,3],['color',c,3],['uv',weights,2]])
      g.setAttribute(k,new T.Float32BufferAttribute(values,n));
    g.setIndex(triangles);g.computeVertexNormals();g.computeBoundingSphere();
    sampleBodies.set(key,g);
    return g;
  }

  function beautyShop(S,W,D,name){
    const {box,cyl}=decorPieces(S);
    const testers=displayModels(S,W,D,sampleMesh,'화장품과 렌즈');
    const tony=S.num==='D-029',lens=S.num==='D-060',leaf=name==='더페이스샵';
    const seed=Math.abs(Math.floor(S.uc*129)),mid=W*.5,off=stockRecess(S,W);
    const face=outFace(S),front=FACE[face];
    const pale=0xf1eee8,edge=lens?0x3a3938:leaf?0x455743:tony?0xb9b7b0:seed%2?0xc49883:0xb5a791;
    const chalk=0xfff9ef,wood=leaf?0xac8761:seed%2?0xe0d0ba:0xefe9dd;
    const low=W<2.64,slats=low?9:13,half=.03+slats*.0305;
    const pay=W-half-.138,till=D-1.096;
    const skin=[0xe8b8a3,0x8bb8b7,0xd8ceba,0xcda780,0xd9a7a6,0xa4b7a6,0x739eaa,0xdaa464,0xeec7bc];
    const lipstick=[0xcb6560,0x942f41,0xb33e39,0xc95859,0x8e4544,0x914749,0xde6557,0xbe5257,0xec937f];
    const fresh=[0xe8e0c1,0x9aaa82,0x99b9a9,0x6c8262,0xc9c3ac,0xa3b581,0xf2e7d4,0xb2bab6,0x89a2a2];
    const colours=lens?[0x96826b,0x6a5543,0x8398a2,0x99a090,0x4e7179,0x72634d,0x65616a,0xa57e56,0x706758]:leaf?fresh:skin;
    const cycle=lens?['iris','carton','iris','carton','iris','carton','iris']:
      tony?['pump','cream','mask','serum','mist','lip','palette']:
      leaf?['cream','pump','carton','mist','serum','mask','cream']:
      seed%2?['mist','pump','cream','serum','carton','mask','pump']:
      ['palette','lip','mist','serum','cream','mask','carton'];
    function row(a,b,point,angle,y,k,style,withCards){
      const pitch={iris:.101,mask:.131,carton:.086,pump:.089,lip:.048,serum:.067,cream:.104,palette:.112,mist:.08}[style];
      const n=Math.max(1,Math.floor((b-a)/pitch));
      for(let i=0;i<n;i++){
        const t=k+Math.floor(i/3);
        const x=a+(i+.5)*(b-a)/n;
        const tone=(style==='lip'?lipstick:colours)[(t+seed)%9];
        const size=Math.min(1.027,(b-a)/n/pitch)*(.948+.047*Math.sin(t*3.6));
        testers.put(style,...point(x),y,angle,tone,size);
        if(withCards&&i%5===1){
          const width=.047,f=point(x);
          const dt=angle-front;
          const l=Math.abs(Math.cos(dt))>.5;
          const dir=l?1:Math.sin(dt)*S.fr.dv;
          const w=l?width*.5:.012,d=l?.012:width*.5;
          const u=f[0]-(l?0:dir*.097),v=f[1]-(l?.097:0);
          box(u-w,u+w,v-d,v+d,y,.038,0xf8eed8);
          box(u-w*.78,u+w*.78,v-d*.78,v+d*.78,y+.038,.005,edge);
        }
      }
    }
    function wall(a,b,z,side,offset){
      if(b-a<.291)return;
      const dir=side===0?1:-1;
      const angle=side==null?front:FACE[S.fr.au?(dir*S.fr.au>0?'+u':'-u'):(dir*S.fr.av>0?'+v':'-v')];
      const point=(x,d)=>side==null?[x,z+d]:[z-dir*d,x];
      function panel(l,r,f,e,y,h,mat,solid=false){
        const [a,d]=point(l,f),[b,g]=point(r,e);
        box(Math.min(a,b),Math.max(a,b),Math.min(d,g),Math.max(d,g),y,h,mat,solid);
      }
      const bays=Math.ceil((b-a)/1.098),length=(b-a)/bays;
      panel(a,b,-.302,.017,.017,.487,pale,true);
      panel(a,b,-.319,-.302,.019,.066,edge);
      panel(a,b,.001,.026,.5,1.858,lens?0xded1b9:wood);
      for(let j=0;j<bays;j++){
        const x=a+length*j,u=x+length;
        panel(x+.008,u-.008,-.314,-.299,.099,.379,lens?edge:wood);
        panel(x+.002,x+.021,-.27,.028,.49,1.87,pale);
        panel(u-.021,u-.002,-.27,.028,.49,1.87,pale);
        const levels=lens?7:6,spacing=1.698/levels;
        for(let i=0;i<=levels;i++){
          const y=.526+i*spacing,k=offset+i+j;
          panel(x+.017,u-.017,-.282,.006,y-.024,.024,pale);
          panel(x+.032,u-.032,-.248,-.22,y-.032,.008,0xfff6cf);
          if(i===levels)continue;
          const id=cycle[(k+seed)%cycle.length];
          row(x+.036,u-.036,t=>point(t,-.143),angle,y,k,id,i===2||i===3);
        }
        panel(x+.009,u-.009,-.285,.026,2.22,.135,lens?edge:chalk);
        panel(x+.073,u-.073,-.286,-.237,2.232,.02,lens?chalk:edge);
      }
    }
    function island(a,b,z,side){
      const width=b-a;
      if(width<.25)return;
      const footer=tony&&side?0xbb322e:lens?edge:wood;
      box(a,b,z+.005,z+.587,.017,.733,footer,true);
      box(a+.024,b-.024,z-.006,z+.002,.031,.068,edge);
      const count=Math.ceil(width/.592);
      for(let i=0;i<count;i++){
        const x=a+width*i/count,t=a+width*(i+1)/count;
        box(x+.006,t-.006,z-.007,z+.011,.111,.614,pale);
        box(x+(t-x)*.41,x+(t-x)*.59,z-.024,z,.66,.017,edge);
      }
      box(a-.012,b+.012,z-.016,z+.594,.75,.027,chalk);
      const tiers=lens?3:tony?4:3;
      for(let j=0;j<tiers;j++){
        const k=side*3+j;
        const height=.777+.104*j,d=z+.037+.527*j/tiers;
        if(j)box(a+.008,b-.008,d,d+.526/tiers,.777,height-.777,tony?chalk:wood);
        const kind=lens?'iris':tony?[['mask','carton','mist','pump'],['lip','cream','serum','pump']][side][j]:
          cycle[(k+seed)%cycle.length];
        row(a+.028,b-.028,x=>[x,d+.059],front,height,k,kind,false);
      }
      if(tony){
        lsign(S,side?'SALE':'MASK  SHEET',(a+b)*.5,z-.024,FL+.43,
          Math.min(side?.48:.903,width-.06),side?.37:.171,face,
          {bg:side?'#bc332d':'#fffdf8',fg:side?'#ffffff':'#302e2c',pxPerM:196});
      }
    }
    const label=tony?'TONYMOLY':lens?'OLENS':leaf?'THE FACE SHOP':name;
    const tone=lens?'#222e33':tony?'#242324':leaf?'#3e513e':'#34332f';
    const width=Math.min(W-.472,(tony||lens)?1.996:leaf?2.44:1.246);
    lsign(S,label,mid,-.087,FL+2.561,width,.339,face,
      {bg:tony||leaf?'#f9f8f4':tone,fg:tony||leaf?tone:'#ffffff',bold:true,pxPerM:189,box:.027});
    if(tony||lens){
      const a=tony?.193:W-.196;
      box(a-.016,a+.016,-.618,-.026,2.214,.305,0x373634);
      lsign(S,label,a,-.322,FL+2.367,.572,.279,'+u',{twoSided:true,bg:tone,fg:'#ffffff',pxPerM:196});
    }
    for(let s=0;s<2;s++){
      const a=s?mid+.59:.128,b=s?W-.128:mid-.59;
      const z=off[s]+.194;
      if(W<5)island(a,b,z,s);
      else {
        const n=Math.ceil((b-a)/1.976),length=(b-a)/n;
        for(let j=0;j<n;j++)island(a+length*j+.048,a+length*(j+1)-.048,z,s);
      }
      wall(z+.728,s?D-1.49:D-.512,s?W-.122:.122,s,s*3);
    }
    wall(.116,pay-half-.082,D-.121,null,7);
    box(pay-half,pay+half,till-.249,till+.247,.012,.927,lens?edge:pale,true);
    retailTill(S,pay,till,seed,slats);
    if(S.r<.4||lens||tony){
      const [x,z]=P(...Lp(S,pay,D-.478));
      K.person(x,FL,z,{rotY:front,shirt:lens?0x302e31:0xe6dfd4,pants:0x29282c});
    }
    if(tony){
      const x=.823;
      for(const a of [x-.263,x+.263])box(a-.006,a+.006,.156,.167,2.23,.355,0x9a9a98);
      lsign(S,'SALE',x,.151,FL+2.086,.588,.302,face,{bg:'#b62529',fg:'#fff7ed',pxPerM:191,box:.016});
      for(let i=0;i<2;i++){
        const a=i?W-.381:1.099,d=off[i]+.21;
        box(a-.006,a+.006,d-.044,d-.032,.783,.528,0xc9c5b9);
        lsign(S,i?'립 틴트':'마스크팩',a,d-.051,FL+1.332,.257,.095,face,
          {bg:'#fff9f4',fg:'#383637',pxPerM:233,box:.012});
      }
    }
    if(lens){
      const a=mid+.648;
      const z=off[1]+.238;
      lsign(S,'OLENS',a+.246,z-.082,FL+.612,.408,.09,face,
        {bg:'#313c40',fg:'#ffffff',pxPerM:202,box:.018});
      for(let i=0;i<3;i++){
        const x=a+.113+i*.143;
        testers.put('iris',x,z-.108,.371,front,colours[2*i],1.42);
      }
      box(a+.023,a+.477,z-.148,z-.049,.344,.027,edge);
    }
    testers.finish();
  }

  function fashionDisplay(S,W,D,stock,buildStock){
    const seed=Math.abs(Math.floor(S.uc*11));
    const {box}=decorPieces(S);
    const off=stockRecess(S,W),mid=W*.5;
    const edge=0x594938,cream=0xe1dfda;
    if(buildStock){
      buildStock();
      box(mid-.37,mid+.37,D-.68,D-.18,.015,.924,cream,true);
      seasonalStock(S,W,D,stock);return;
    }
    const till=W-.558,d=D-1.162;
    const span=till-.518-.411,n=Math.max(2,Math.floor(span/.551));
    const look={
      'A-031':['shirt','blouse','knitwear'],
      'D-038':['jacket','blouse','coat'],
      'D-103':['coat','puffer','trousers'],
      'D-107':['knitwear','sweatshirt','hoodie'],
      'D-110':['coat','cardigan','puffer'],
      'A-117':['jacket','knitwear','shirt','dress'],
      'B-033':['puffer','hoodie','stripedshirt']
    }[S.num]||['cardigan','jacket','shirt'];
    const u=.411,z=D-.236,turn=FACE[outFace(S)];
    box(u,u+span,D-.49,D-.106,.018,.315,cream,true);
    box(u-.021,u+span+.021,D-.508,D-.088,.333,.026,edge);
    box(u,u+span,z-.011,z+.011,2.157,.023,edge);
    for(const x of [u+.021,u+span-.021]){
      box(x-.014,x+.014,z-.022,D-.07,2.153,.035,edge);
    }
    for(let j=0;j<n;j++){
      const t=u+span*(j+.5)/n,kind=look[j%look.length];
      box(t-.009,t+.009,z-.012,z+.012,2.014,.151,edge);
      shopSample(S,t,z,turn,kind,seed,j,2.028,.836,.844);
      const [x,pz]=P(...Lp(S,t,D-.306));
      const layers=3+(seed+j)%3;
      for(let m=0;m<layers;m++){
        const item={x,z:pz,y:.359+m*.044,rot:turn+.046*Math.sin(m+j),
          w:.296,d:.324,h:.044,tint:new K.THREE.Color(fabricDye(S,kind,j,m))};
        folded.push(item);if(m===layers-1)sewFold(item,kind);
      }
    }

    box(till-.409,till+.409,d-.254,d+.254,.014,.925,cream,true);
    retailTill(S,till,d,seed);
    if(S.r<.36){
      const [x,z]=P(...Lp(S,till,D-.465));
      K.person(x,FL,z,{rotY:FACE[outFace(S)],shirt:0x67717a,pants:0x38312a});
    }
    for(let s=0;s<2;s++){
      const a=s?mid+.557:.104,b=s?W-.104:mid-.557;
      const z=off[s]+.682;
      const vision=S.num==='A-117';
      const kind=vision?(s?'stripedshirt':'dress'):s?'trousers':S.num==='A-016'?'shirt':'cardigan';
      if(vision){
        // The rail on the column side sits farther inside the store.
        const t=(a+b)*.5,face=outFace(S);
        for(const p of [t-.249,t+.249])box(p-.004,p+.004,z-.219,z-.211,1.933,.617,edge);
        lsign(S,s?'오픈 세일':'비전홈패션',t,z-.219,FL+1.823,.825,.284,face,
          {bg:s?'#fff2dc':'#fffbef',fg:s?'#bf2e34':'#34382d',bold:true,pxPerM:226,box:.014});
      }
      clothesRail({...S,showKind:kind},a+.046,z,b-a-.092,seed+11*s);
      lbox(S,a,b,z-.442,z+.327,FL,1.52,0,{skip:['n','s','e','w','top','bottom']});
      const x=s?W-.218:.218,f=z+.429,e=s?D-1.588:D-.364;
      const count=Math.floor((e-f)/.524);
      if(count<1)continue;
      box(x-.019,x+.019,f,e,2.117,.03,edge);
      lbox(S,x-.109,x+.109,f,e,FL,2.088,0,{skip:['n','s','e','w','top','bottom']});
      for(let i=0;i<count;i++){
        const at=f+(i+.5)*(e-f)/count;
        box(x-.011,x+.011,at-.012,at+.012,1.977,.146,edge);
        shopSample(S,x,at,FACE[s?'-u':'+u'],kind,seed,i,1.992,.87,.942);
      }
    }
  }

  function gallery(S){
    artPrints();
    const gold={tex:'metal',color:0xcbac65,gloss:.724},iron=0x3b3632,milk=0xfff5dd;
    const fronts=[outFace(S),'+u','-u'];
    // local orientations 0 rear wall, 1 left return, 2 right return.
    function sheet(a,d,y,w,h,l,k,side,dial=false,sample=false){
      const phi=FACE[fronts[side]],vx=Math.sin(phi),vz=Math.cos(phi);
      const [x,z]=P(...Lp(S,a,d)),p=(u,v,t)=>[x+u*vz+t*vx,FL+y+v,z-u*vx+t*vz];
      const normal=[vx,0,vz];
      const uv=(u,v)=>[((k%4)+.5+.491*u)*.25,1-(Math.floor(k/4)+.5-.491*v)*.25];
      if(dial){
        const n=28,r=w*.5;
        for(let j=0;j<n;j++){
          const t=2*Math.PI*j/n,b=2*Math.PI*(j+1)/n;
          const a=Math.cos(t),s=Math.sin(t),c=Math.cos(b),q=Math.sin(b);
          K.quad('gt_applied_art',[p(0,0,l),p(a*r,s*r,l),p(c*r,q*r,l),p(0,0,l)],normal,
            [uv(0,0),uv(a,s),uv(c,q),uv(0,0)]);
        }
      }else{
        const x=w*.5,z=h*.5;
        K.quad(sample?'gt_framed_print':'gt_applied_art',[p(-x,-z,l),p(x,-z,l),p(x,z,l),p(-x,z,l)],normal,
          [uv(-1,-1),uv(1,-1),uv(1,1),uv(-1,1)]);
      }
    }
    function panel(a,d,y,w,h,from,to,c,side,u=0){
      const width=w*.5;
      if(side){
        const t=side===1?1:-1;
        lbox(S,a+t*from,a+t*to,d+u-width,d+u+width,FL+y-h*.5,h,c,{solid:false});
      }else lbox(S,a+u-width,a+u+width,d-to,d-from,FL+y-h*.5,h,c,{solid:false});
    }
    function frame(a,d,y,w,h,k,side=0,sample=false){
      const mat=[gold,iron,0x67402b,0xa0765c,milk][k%5],b=Math.min(.041,w*.055);
      panel(a,d,y,w,h,0,.029,milk,side);
      for(const f of [-1,1]){
        panel(a,d,y+f*(h-b)*.5,w,b,.022,.061,mat,side);
        panel(a,d,y,b,h-2*b,.022,.061,mat,side,f*(w-b)*.5);
        panel(a,d,y+f*(h-2*b-.008)*.5,w-2*b,.008,.025,.052,gold,side);
        panel(a,d,y,.008,h-2*b-.016,.025,.052,gold,side,f*(w-2*b-.008)*.5);
      }
      const m=k%2?b*3.8:b*2.54;
      sheet(a,d,y,w-m,h-m,.031,sample?k%16:4+k%12,side,false,sample);
    }
    function clock(a,d,y,r,k,side=0,open=false){
      const phi=FACE[fronts[side]],[x,z]=P(...Lp(S,a,d)),vx=Math.sin(phi),vz=Math.cos(phi);
      const p=(t,f,b)=>{
        const q=Math.cos(t)*f*r;
        return [x+q*vz+b*vx,FL+y+Math.sin(t)*f*r,z-q*vx+b*vz];
      };
      const n=28,ink=[iron,gold,0xaf8849,0xddcdb4][k%4],bronze=0x916a38;
      function ring(t,u,b,c,col){
        for(let i=0;i<n;i++){
          const j=i*Math.PI*2/n,k=(i+1)*Math.PI*2/n,m=(j+k)*.5;
          const ds=t-u,dz=(c-b)/r;
          const tilt=Math.atan2(dz,ds);
          const sn=Math.sin(tilt),cs=Math.cos(tilt);
          K.quad(col,[p(j,t,b),p(k,t,b),p(k,u,c),p(j,u,c)],
            [sn*Math.cos(m)*vz+cs*vx,sn*Math.sin(m),cs*vz-sn*Math.cos(m)*vx]);
        }
      }
      if(open){
        // Only freestanding dials expose their back to the customer.
        for(let i=0;i<n;i++){
          const t=i*2*Math.PI/n,u=(i+1)*2*Math.PI/n;
          K.quad(0x53483e,[p(0,0,0),p(u,1,0),p(t,1,0),p(0,0,0)],[-vx,0,-vz]);
        }
        const w=Math.min(r*.813,.127);
        panel(a,d,y,w,w,-.017,-.001,iron,side);
        panel(a,d,y-.181*w,.683*w,.217*w,-.019,-.016,0x715f4b,side);
        panel(a,d,y+.471*r,.204*w,.189*w,-.012,.002,bronze,side);
      }

      ring(1,1,0,.038,bronze);
      ring(1,.963,.038,.055,ink);
      ring(.963,.882,.055,.058,ink);
      ring(.882,.841,.058,.049,gold);
      ring(.841,.834,.049,.041,bronze);
      sheet(a,d,y,r*1.69,0,.042,k%4,side,true);
    }
    return {clock,frame};
  }

  // Open rattan baskets. The cut at the rim exposes two braided strands.
  // At the back of the aisle only the silhouette and binding bands remain.
  function wickerShape(T,fine,xyz,rgb,ix){
    const n=fine?48:12,tau=2*Math.PI;
    const r=y=>.738+.269*y-.034*y*y;
    const vertex=(t,f,y,c)=>{
      xyz.push(f*Math.cos(t),y,f*Math.sin(t));rgb.push(c,c,c);
    };
    function course(h,offset,bend,c){
      const start=xyz.length/3;
      for(let i=0;i<n;i++){
        const t=tau*i/n,sign=i%4===0?1:i%4===2?-1:0;
        vertex(t,r(h)+offset+bend*sign,h,c*(1+bend*sign*7));
        if(start){
          const a=start+i,b=start+(i+1)%n;
          ix.push(a-n,a,b-n,b-n,a,b);
        }
      }
    }
    course(.005,-.737,0,.39);course(.005,0,0,.49);
    for(let j=0;j<(fine?10:1);j++){
      const b=fine?.032*(j%2?-1:1):0,y=.01+j*.095;
      course(y,0,b,.573);course(y+(fine?.046:.557),.022,b,1.07);course(fine?y+.09:.962,0,b,.9);
    }
    course(.976,.049,0,.68);course(1,.044,0,1.14);
    course(1.029,-.019,0,1.05);course(1,-.065,0,.82);
    course(.959,-.054,0,.78);course(.081,-.054,0,.38);course(.078,-.756,0,.63);
    if(!fine)return;
    for(let i=0;i<n;i+=2){
      for(let j=0;j<12;j++){
        const h=.008+.088*j,f=r(h)+.017+.038*Math.sin(i*Math.PI*.5+Math.PI*(j-.5)),
          t=tau*i/n,a=xyz.length/3;
        vertex(t-.024,f,h,.81);vertex(t,f+.012,h,1.11);vertex(t+.024,f,h,.913);
        if(j)ix.push(a-3,a,a-2,a-2,a,a+1,a-2,a+1,a-1,a-1,a+1,a+2);
      }
    }
    for(const side of [1,-1])for(let i=0;i<=16;i++){
      const phi=Math.PI*i/16,p=xyz.length/3;
      for(const z of [-1,1]){
        const x=(.397+z*.022)*Math.cos(phi),y=.902+(.526+z*.023)*Math.sin(phi);
        xyz.push(x,y,side*(.976-.579*x*x+z*.009));
        const t=z>0?1.08:.615;
        rgb.push(t,t,t);
      }
      if(i)ix.push(p-2,p,p-1,p-1,p,p+1,p-1,p,p-2,p+1,p,p-1);
    }
  }

  // D-108 baskets, C-095 shades, C-101 pictures and the adjacent gift shops.
  // The island end is seen head on when returning from G11. Use a separate
  // vertical display plane here, independent of the numbered D-row unit.
  function pictureWall(u,L){
    gallerySamples();
    const S={fr:{pu:u,pv:L.fB,au:0,av:1,du:-1,dv:0}};
    const {frame,clock}=gallery(S),{box}=decorPieces(S);
    const span=L.fC-L.fB,w=(span-.44)/8;
    const brass=0xbf9354,ivory=0xe7ddd0;
    box(.152,span-.152,-.107,-.024,.104,2.326,ivory);
    box(.158,span-.158,-.139,-.107,1.823,.042,brass);
    for(let i=0;i<8;i++){
      const x=.22+w*(i+.5),h=.678+.079*(i%3);
      // The overhead sign occupies the upper centre, above the bezels.
      clock(x,-.111,2.125,.227,i%4);
      frame(x,-.111,1.79-h*.5,.91*w,h,i+4,0,i%2!==0);
      const a=x-w*.481,b=x+w*.481;
      box(a,b,-.463,-.109,.062,.278,0x918578);
      box(a,b,-.474,-.105,.336,.031,ivory);
      for(let j=0;j<3;j++){
        const z=-.184-j*.094,k=.617-.102*j;
        frame(x,z,.367+k*.5,w*(.907-j*.065),k,4+(3*i+j*5)%12,0,(i+j)%3!==1);
      }
      box(a,b,-.464,-.431,.364,.063,brass);
    }
  }

  function pictureShop(S,W,D,info){
    gallerySamples();
    const {box,brass}=decorPieces(S),{frame,clock}=gallery(S);
    const time=S.photo==='clock',mid=W*.5,seed=Math.abs(Math.floor(S.uc*7));
    const wood=seed%2?0x895c3c:0x6b5747;
    const neutral=seed%3?0xe9e5dd:0x584839;
    const gold=0xb5976e,light=0xf2f0e9;
    const span=W-.256,n=Math.max(3,Math.floor(span/.708)),dx=span/n;
    const hang=(side,a,d,y,w,h,k)=>frame(a,d,y,w,h,4+(k+seed)%12,side,(k+seed)%2===0);
    const block=(a,b,d,e,h)=>lbox(S,a,b,d,e,FL,h,0,{skip:['n','s','e','w','top','bottom']});
    box(.075,W-.075,D-.112,D-.068,.089,2.371,neutral);
    box(.084,W-.084,D-.189,D-.115,2.356,.05,wood);
    for(let i=0;i<n;i++){
      const a=.128+(i+.5)*dx;
      const height=.813+.079*(i%2);
      if(time)clock(a,D-.12,1.927,Math.min(.385,dx*.433),seed+i);
      else hang(0,a,D-.121,1.794,dx-.064,height,i+3);
      if(a+dx*.5<W-1.041)hang(0,a,D-.12,.944,dx*.813,.584,i+6);
    }
    const endX=W-.587,deep=D-1.128;
    block(endX-.41,endX+.41,deep-.25,deep+.25,.941);
    box(endX-.397,endX+.397,deep-.235,deep+.238,.022,.884,light);
    box(endX-.405,endX+.405,deep-.253,deep+.253,.906,.033,wood);
    retailTill(S,endX,deep,seed);
    if(S.r<.36){
      const [x,z]=P(...Lp(S,endX,D-.49));
      K.person(x,FL,z,{rotY:FACE[outFace(S)],shirt:seed%2?0x403937:0xa89f94,pants:0x26252b});
    }
    if(time){
      // The clock with a low centre would obstruct taller players. Keep the
      // row over the side displays and a higher, smaller pair in the middle.
      for(let i=0;i<6;i++){
        const a=.273+(W-.546)*i/5,small=i===2||i===3;
        const y=small?2.283:2.094+.098*(i%2),r=small?.138:.239;
        box(a-.008,a+.008,-.06,-.04,y+r-.022,2.53-y-r+.022,brass);
        clock(a,-.038,y,r,i+1,0,true);
      }
    }
    for(const s of [0,1]){
      const edge=s?W-.079:.079;
      const near=Math.max(.094,S.returns[s]+.108),far=s?D-1.58:D-.497;
      const len=far-near,count=Math.max(2,Math.floor(len/.764)),dz=len/count;
      box(edge-.017,edge+.017,near,far,.075,2.307,neutral);
      box(edge-.028,edge+.028,near,far,2.306,.038,wood);
      const wall=edge+(s?-.024:.024);
      const full=D>5&&s===0;
      for(let i=0;i<count;i++){
        const z=near+dz*(i+.5),k=5*i+7*s+1;
        if(time&&i%2===0)clock(wall,z,1.836,Math.min(.366,dz*.405),seed+i+s,s+1);
        else hang(s+1,wall,z,1.824,dz*.893,.771,k);
        if(!full&&i===0)continue;
        hang(s+1,wall,z,1.044,dz*.72,.574,k+4);
      }
      const a=s?mid+.555:.138,b=s?W-.138:mid-.555;
      const front=near+.049,end=front+.675;
      const width=b-a,step=width/Math.max(2,Math.round(width/.417));
      block(a,b,front,end,1.206);
      box(a+.029,b-.029,front+.027,end-.018,.025,.296,wood);
      for(let j=0;j<4;j++){
        const d=front+.13+.155*j,y=.306+.083*j;
        box(a,b,d-.113,d+.042,.274,y-.274,light);
        box(a,b,d-.116,d-.09,y,.039,gold);
        let i=0;
        for(let x=a+step*.5;x<b;x+=step){
          const k=(i+seed+j+s*3)%4,h=.376+.031*j+.023*(i%2);
          frame(x,d,y+h*.5,step*.919,h,j%2===1?k:4+(k+5*j+3*s)%12,0,j!==2);
          if(j===3)box(x-.053,x+.053,d,d+.029,y,h*.812,wood);
          i++;
        }
      }
      // Side-mounted floor bins end before the till. They carry oversize
      // frames and a rail with coloured corner moulding samples.
      if(far-end>.681){
        const a=s?W-.422:.112,b=s?W-.112:.422;
        const sign=s?-1:1;
        const z0=end+.061,z1=far-.038;
        const n=Math.max(1,Math.floor((z1-z0)/.489));
        block(a,b,z0,z1,.768);
        box(a,b,z0,z1,.018,.21,wood);
        const pitch=(z1-z0)/n;
        for(let j=0;j<2;j++){
          const x=edge+sign*(.128+j*.106);
          for(let i=0;i<n;i++){
            const d=z0+(i+.5)*pitch,y=.454-j*.096;
            hang(s+1,x,d,.228+y*.5,pitch*.922,y,11+i+j);
          }
        }
        const u=edge+sign*.326;
        box(u-.016,u+.016,z0,z1,.225,.052,gold);
      }
    }
  }

  // T-048. In the operator's close-up, a work board, red case and pale
  // cylinders sit next to the engraving bench. A fabric rack fills the mouth.
  function sealStudio(S,W,D){
    const {box,cyl,bead,brass,gold}=decorPieces(S);
    const iron=0x423c36,ebony=0x231c1b,ash=0xc9a077,paper=0xf8f1dd,red=0x9e221d;
    const colors=[0x8b4b2b,0xe1c296,0xa04a3d,0x493530,0xc37c48,0x5e8172,0xf1dfb7];
    const block=(a,b,d,e,h)=>lbox(S,a,b,d,e,FL,h,0,{skip:['n','s','e','w','top','bottom']});
    const right=W-.105,left=.105,back=D-.109;
    function roll(a,d,y,k){
      const c=colors[k%7],r=.016+.003*(k%3);
      cyl(a,d,y,.089,r,c);
      cyl(a,d,y,.008,r+.001,red);
      cyl(a,d,y+.073,.005,r+.001,gold);
      bead(a,d,y+.088,r,.012,c);
    }
    function pad(x,z,y,w,k){
      const body=k?0x3c2d22:red;
      box(x-w,x+w,z-.072,z+.072,y,.019,body);
      box(x-w+.008,x+w-.008,z-.061,z+.061,y+.019,.003,k?ash:0xf8dc75);
      for(let j=0;j<Math.floor(w/.022);j++){
        const a=x-w+.029+j*.044;
        box(a-.013,a+.013,z-.049,z+.048,y+.022,.026,colors[(j+2*k)%7]);
        box(a-.013,a+.013,z-.05,z-.045,y+.022,.026,k?gold:red);
      }
    }
    // The right-hand display and cloth return are shallow enough for two
    // shoulders to clear the front edge when the visitor turns to the desk.
    const end=1.738;
    block(right-.33,right,.071,end,1.97);
    box(right-.318,right,.089,end,.024,.34,0x804f2e);
    for(const z of [.091,end-.032]){
      box(right-.319,right,z,z+.028,.298,1.76,iron);
    }
    for(let t=0;t<5;t++){
      const y=.365+t*.344;
      box(right-.321,right,.071,end,y-.026,.026,ash);
      for(let i=0;i<6;i++){
        const z=.24+i*.265;
        if(t%2===0){
          for(let j=0;j<2;j++){
            const a=right-.227+j*.137;
            box(a-.057,a+.057,z-.108,z+.109,y,.12,colors[(i+j+2*t)%7]);
            box(a-.058,a-.056,z-.071,z+.072,y+.033,.051,paper);
            box(a-.058,a+.059,z-.11,z+.11,y+.12,.019,brass);
          }
        }else for(let k=0;k<4;k++){
          const d=z+(k-1.5)*.054;
          box(right-.266,right-.054,d-.023,d+.023,y,.182,colors[(i+t+k)%7]);
          box(right-.271,right-.263,d-.012,d+.012,y+.043,.11,paper);
        }
      }
    }
    for(const f of [0,1]){
      const x=left+.068+f*.093;
      curtainRun(S,x,.072,x,1.422,.114+.222*f,1.714-.274*f,f===0?3:1,!!f);
      box(x-.015,x+.015,.058,1.456,1.707-.274*f,.028,gold);
      box(x-.011,x+.011,.058,.088,.036,1.676-.274*f,ash);
    }
    block(left,left+.206,.04,1.47,1.72);
    box(left,left+.334,.029,.077,1.046,.889,0x50362b);
    // Red and bronze tags hang from fine cords over the fabric samples.
    for(let j=0;j<6;j++){
      const a=left+.308,z=.286+j*.171;
      const len=.172+.058*(j%3),y=1.976-len;
      box(left,a+.01,z-.008,z+.008,1.98,.016,brass);
      cyl(a,z,y,len+.006,.003,red,6);
      bead(a,z,y,.023,.031,gold);cyl(a,z,y-.143,.109,.008,red,8);
      for(let i=-1;i<2;i++)cyl(a+.006*i,z+.011*i,y-.196,.074,.007,i%2?red:ash,6);
    }
    block(left,right,D-.797,back,.862);
    box(left,right,D-.782,back,.041,.802,0x794633);
    box(left-.015,right+.015,D-.811,back,.843,.036,ash);
    const front=D-.808;
    for(let i=0;i<5;i++){
      const x=.163+i*.334;
      box(x,x+.311,front,front+.036,.096,.675,0xceae87);
      box(x+.086,x+.212,front-.025,front,.698,.017,brass);
    }
    const z=front+.211;
    pad(.365,z,.879,.169,0);pad(1.606,z,.879,.184,1);
    box(.672,1.327,z-.144,z+.139,.879,.009,0x3c5349);
    box(.719,.991,z-.117,z+.095,.888,.003,paper);
    for(let j=0;j<3;j++){
      const a=.763+.069*j;
      box(a,a+.024,z-.073,z-.041,.891,.002,red);
      box(a+.005,a+.008,z-.067,z-.053,.893,.001,paper);
      box(a+.011,a+.021,z-.061,z-.056,.893,.001,paper);
    }
    cyl(1.127,z-.04,.888,.031,.066,ebony,18);
    cyl(1.127,z-.04,.918,.005,.059,red,18);
    cyl(1.253,z-.06,.888,.046,.018,ebony);
    cyl(1.253,z-.06,.934,.076,.009,brass);
    cyl(1.253,z-.06,1.01,.027,.017,0xba6d43);
    for(let i=0;i<4;i++){
      const y=.985+.276*i;
      box(.143,.651,back-.197,back,y-.023,.023,iron);
      box(1.349,1.857,back-.197,back,y-.023,.023,iron);
      for(let j=0;j<8;j++){
        roll(.18+.061*j,back-.104,y,j+3*i);
        roll(1.39+.061*j,back-.093,y,6+i+j);
      }
    }
    for(const x of [.143,.624,1.349,1.83])box(x,x+.027,back-.182,back,.877,1.116,ash);
    box(.703,1.294,back-.067,back,1.234,.88,0x46362d);
    box(.735,1.262,back-.072,back-.067,1.261,.821,paper);
    for(const [i,t] of ['인','감'].entries())lsign(S,t,1,back-.075,FL+1.814-i*.308,.212,.209,outFace(S),
      {bg:null,fg:i===1?'#a6261c':'#2b2924',pxPerM:430});
    box(.108,W-.108,back-.093,back,2.182,.052,brass);
    lsign(S,'영원사',1,back-.108,FL+2.298,.86,.213,outFace(S),
      {bg:'#243c34',fg:'#e8dfba',box:.018,pxPerM:221});
  }

  function giftStore(S,W,D,info,buildStock){
    const {box,cyl,lamp,brass,gold,pewter,vase}=decorPieces(S);
    const {frame,clock}=gallery(S);
    const id=S.num,mid=W*.5,cane=id==='D-108',light=id==='C-095',chest=id==='B-116';
    const watches=id==='D-106'||id==='C-101',han=id==='B-084',cabinet=info.name==='나무샘';
    const wooden=cabinet||light||cane||S.uc<-260,seed=Math.abs(Math.round(S.uc*13));
    const walnut=0x885331,oak=0xba875c,dark=0x543828,cream=0xe7e1d4,black=0x37312d;
    const edge=wooden?walnut:chest?0x398180:pewter;
    const top=light?dark:chest?0xf2b52e:cabinet?oak:wooden?0xd3a06e:cream;
    const wall=light?0x473127:cane?0xdbcaab:chest?0xedecdf:watches?0xe9e0cf:0xe6dfd3;
    const shades=[0xbc9a6a,0x8b532b,0xb97338,0x82512e,0xc29362];
    const tones=[0x9d5653,0xb2b4a8,0xe0be7c,0x688290,0x637651,0x9c7634,0xd5d6c4,0x535046];
    const pieces=crockery(S,W,D);
    const left=S.returns[0],right=S.returns[1];
    const soft=stockRecess(S,W);
    const block=(a,b,d,e,h)=>lbox(S,a,b,d,e,FL,h,0,{skip:['n','s','e','w','top','bottom']});
    function series(a,b,d,e,y,k,type){
      const side=e-d>b-a,length=side?e-d:b-a,depth=side?b-a:e-d;
      const n=Math.max(1,Math.floor(length/(type==='lamp'?.451:type==='basket'?.41:.322)));
      for(let i=0;i<n;i++){
        const t=(i+.5)/n,q=k+i;
        const x=side?(a+b)*.5:a+t*(b-a),z=side?d+t*(e-d):(d+e)*.5;
        const r=Math.min(depth,length/n)*.446;
        const category=type==='mixed'?['fan','stack','lamp','basket','jar','stack','jar'][q%7]:type;
        if(category==='basket'){
          pieces.set('wicker',x,z,y,r,shades[q%5],0,side?Math.PI*.5:0,1.08+q%3*.18);
        }else if(category==='lamp'){
          lamp(x,z,y,Math.min(1.28,r*4.74)*(.799+.085*(q%3)),q%3!==1);
        }else if(category==='vase')vase(x,z,y,Math.min(1.45,r*8.41),q);
        else pieces.set(category,x,z,y,Math.min(r,.139),tones[q%8]);
      }
    }
    function base(a,b,d,e,y,style){
      block(a,b,d,e,y);
      if(style==='legs'){
        for(const x of [a+.054,b-.054])for(const z of [d+.057,e-.057]){
          box(x-.023,x+.023,z-.023,z+.023,.012,y-.034,edge);
          clothContact(S,x,z,.092,.105);
        }
        box(a+.023,b-.023,d+.032,e-.032,.134,.032,top);
        series(a+.102,b-.102,d+.097,e-.097,.166,seed,cane||cabinet?'basket':'vase');
      }else{
        box(a+.014,b-.014,d+.014,e-.013,.061,y-.091,top);
        box(a+.043,b-.043,d+.036,e-.028,.016,.052,edge);
        const n=Math.max(1,Math.floor((b-a)/.398));
        for(let i=0;i<n;i++){
          const x=a+(i+.5)*(b-a)/n,w=(b-a)*.5/n;
          for(let j=0;j<2;j++){
            const f=(y-.14)*.5;
            box(x-w+.028,x+w-.028,d,d+.021,.093+j*f,f-.014,top);
            box(x-.061,x+.061,d-.018,d,.06+(j+1)*f-.048,.015,gold);
          }
        }
      }
      box(a,b,d,e,y-.041,.041,top);
      box(a,b,d-.002,d+.017,y-.041,.008,edge);
    }
    const back=D-.103;
    box(.063,W-.063,back,D-.067,.021,2.474,wall);
    for(let a=.138;a<W-.132;a+=.624)box(a,a+.008,back-.006,back,.068,2.337,wooden?oak:0xcbbfaf);
    if(id==='A-128'){
      buildStock();linenBoutique(S,W,D,info,true);
      base(mid-.374,mid+.374,D-.68,D-.18,.939,'desk');
      retailTill(S,mid,D-.43,seed);
      return;
    }
    // The original sale samples stay on the low front shelves. Add side and
    // back shelves behind them so all interactive objects stay in full view.
    let sideEnd=D-1.52;
    if(buildStock){
      buildStock();
      const rear=Math.min(D-.21,3.65)-.58;
      sideEnd=rear-.034;
      base(mid-.369,mid+.369,D-.68,D-.18,.939,'desk');
      retailTill(S,mid,D-.43,seed);
      for(const s of [0,1]){
        const a=s?mid+.501:.107,b=s?W-.107:mid-.501;
        const d=.2+S.recess[s];
        const m=Math.floor((b-a)/.38);
        for(let i=0;i<m;i++){
          const u=a+(b-a)*i/m,v=a+(b-a)*(i+1)/m;
          box(u+.008,v-.008,d-.014,d,.052,.539,top);
          box((u+v)*.5-.053,(u+v)*.5+.053,d-.034,d-.014,.467,.016,gold);
        }
        const x=a+.027,z=b-.027;
        const upper=cane?1.022:1.177;
        for(const t of [x,z])box(t-.012,t+.012,d+.59,d+.896,.028,upper,edge);
        block(a,b,d+.578,d+.923,upper);
        for(const y of [.542,upper]){
          box(a,b,d+.568,d+.926,y-.024,.024,top);
          if(!watches)series(a+.021,b-.021,d+.578,d+.914,y,seed+s*4,cane?'basket':light?'lamp':'mixed');
          else for(let j=0;j<4;j++){
            const u=a+(b-a)*(j+.5)/4;
            box(u-.073,u+.073,d+.764,d+.895,y,.185,edge);
            frame(u,d+.765,y+.1395,.26,.279,7+j+2*s+(y>.8?4:0));
          }
        }
      }
    }else{
      const x=W-.584,z=D-1.13;
      base(x-.422,x+.422,z-.266,z+.266,.939,'desk');
      retailTill(S,x,z,seed);
      if(S.r<.36){
        const [a,b]=P(...Lp(S,x,D-.469));
        K.person(a,FL,b,{rotY:FACE[outFace(S)],shirt:tones[seed%8],pants:0x333638});
      }
      for(const s of [0,1]){
        const a=s?mid+.566:.125,b=s?W-.125:mid-.566;
        const d=.063+Math.max(s?right:left,soft[s]+.085);
        const h=s?.829:.715;
        if(han&&s){
          clothesRail(S,a+.035,d+.505,b-a-.071,seed);
          block(a,b,d+.021,d+.868,1.64);
          continue;
        }
        base(a,b,d,d+.738,h,cabinet||s||watches?'legs':'chest');
        const ty=cabinet?'basket':watches?'stack':s?'mixed':'vase';
        series(a+.04,b-.04,d+.025,d+.336,h,seed+s,ty);
        box(a+.025,b-.025,d+.347,d+.714,h,.137,top);
        series(a+.039,b-.039,d+.356,d+.7,h+.137,seed+4+s,wooden?'lamp':s?'jar':'mixed');
      }
      base(.139,W-1.197,D-.61,D-.18,.868,'desk');
      series(.161,W-1.218,D-.562,D-.211,.868,seed,'mixed');
    }
    const n=Math.max(3,Math.floor((W-.21)/(watches?.566:.837)));
    for(let i=0;i<n;i++){
      const w=(W-.296)/n,a=.148+w*(i+.5);
      if(watches||chest||han&&i===1){
        clock(a,back-.007,2.07,Math.min(w*.462,.307),i+seed);
        if(watches)frame(a,back-.01,1.625,w*.76,.293,i+seed);
      }else if(cane||cabinet){
        const d=back-.379;
        box(a-w/2,a+w/2,d,back,1.52,.044,edge);
        box(a-w/2,a+w/2,d,back,2.031,.044,edge);
        for(let j=0;j<2;j++)series(a-w/2+.012,a+w/2-.012,d+.023,back-.022,1.564+.511*j,seed+i+j,
          cabinet&&i%2?'mixed':'basket');
      }else frame(a,back-.01,1.916,w*.933,.827,seed+i);
    }
    for(const s of [0,1]){
      const f=s?right:left;
      const x=s?W-.08:.08;
      const far=sideEnd,start=buildStock?(light||chest&&s?1.774:1.146)+S.recess[s]:Math.max(1.118,f+1.026);
      if(far-start>.379){
        const a=s?W-.493:.096,b=s?W-.096:.493;
        block(a,b,start,far,1.94);
        box(a,b,start,far,.027,.363,top);
        for(const y of [.39,.875,1.36,1.845]){
          box(a,b,start,far,y-.032,.032,edge);
          series(a+.026,b-.026,start+.028,far-.028,y,seed+4*s+Math.floor(y*33),
            cane?'basket':y>1.8?'vase':light?'lamp':'mixed');
        }
        for(const t of [start+.023,far-.023]){
          for(const u of [a+.022,b-.022])box(u-.011,u+.011,t-.011,t+.011,.104,2.133,edge);
        }
      }
      const z0=.107+Math.max(f,.01),w=Math.min(.749,start-z0-.104);
      if(w>.273){
        if(watches||han)clock(x,z0+w*.5,1.918,Math.min(.342,w*.454),seed+s+1,s+1);
        else frame(x,z0+w*.5,1.91,w*.89,.788,seed+6+s,s+1);
      }
    }
    if(chest||light||han){
      if(light||chest){
        for(const s of [0,1]){
          const a=s?W-.492:.492,d=1.421+S.recess[s];
          if(d+.173>D-1.11||chest&&!s)continue;
          const r=.163,h=1.252;
          block(a-r,a+r,d-r,d+r,1.72);
          cyl(a,d,.017,.029,r,pewter,18);
          cyl(a,d,.046,.019,.126,gold,18);
          cyl(a,d,.063,h-.063,.021,pewter);
          for(const f of [.091,.189,h-.086,h-.028])cyl(a,d,f,.021,.039,brass);
          lamp(a,d,h,1.166,true);
        }
      }
      for(let i=0;i<4;i++){
        const a=.94+i*(W-1.88)/3,d=1.568+.332*(i%2);
        const len=.209+.108*(i%2),h=2.537-len;
        cyl(a,d,h,len,.007,brass);
        cyl(a,d,h-.075,.084,.022,gold);
        const [x,z]=P(...Lp(S,a,d));
        K.dome({x,z,y:FL+h-.139,rx:.117,rz:.117,ry:.107,seg:14,rings:7,hemi:false,
          mat:i%2?'gt_honey':'gt_opal'});
      }
    }
    if(cabinet){
      // #207/208. Painted steps, console and bent backs on the two
      // jambs. The clear path continues between them into the store.
      const brown=0x815237,lightOak=0xc99966;
      const contact=(a,z,w,f,h)=>block(a-w*.5,a+w*.5,z-f*.5,z+f*.5,h);
      const tables=[[.703,-.157,1.013,.363,.821,0xfff8dd],[.538,-.582,.609,.428,.619,0xd6aa36],
        [W-.696,-.183,.669,.484,.724,brown]];
      for(const [i,[x,z,w,f,h,col]] of tables.entries()){
        const a=x-w/2,b=x+w/2,d=z-f/2,e=z+f/2;
        contact(x,z,w,f,h);
        box(a,b,d,e,h-.039,.039,col);
        box(a+.034,b-.034,d+.031,e-.031,h-.112,.074,col);
        for(const u of [a+.06,b-.06])for(const v of [d+.054,e-.054]){
          box(u-.024,u+.024,v-.024,v+.024,.015,h-.121,col);
          box(u-.026,u+.026,v-.025,v+.025,.015,.051,lightOak);
          clothContact(S,u,v,.182,.148);
        }
        if(i===0){
          for(const u of [x-.243,x+.243]){
            box(u-.22,u+.22,d+.021,d+.043,h-.108,.063,col);
            box(u-.032,u+.032,d+.005,d+.022,h-.086,.016,brass);
          }
          vase(x-.277,z,h,.994,5);vase(x-.112,z,h,.626,2);
        }
      }
      for(const [i,a] of [W-1.023,W-.388].entries()){
        const z=-.679,c=i?0x734630:0x9c6337;
        contact(a,z,.435,.427,.866);
        for(const u of [-.143,.143])for(const v of [-.13,.13]){
          cyl(a+u,z+v,.016,.442,.019,c,9);
          clothContact(S,a+u,z+v,.104,.112);
        }
        cyl(a,z,.439,.044,.219,c,24);
        cyl(a,z,.481,.011,.196,lightOak,24);
        for(let j=-2;j<=2;j++){
          const u=.074*j,off=-.189+.052*j*j*.25;
          cyl(a+u,z+off,.467,.412-.012*j*j,.013,c,9);
        }
        const point=(t,h,k)=>{
          const [x,w]=P(...Lp(S,a+.223*k*Math.sin(t),z-.202*k*Math.cos(t)));
          return [x,FL+.853+h+.031*Math.cos(2*t),w];
        };
        for(let j=-7;j<7;j++){
          const a0=j*.16,b=a0+.16,m=a0+.08;
          const q=m+ROT;
          K.quad(c,[point(a0,-.041,1),point(b,-.041,1),point(b,.041,1),point(a0,.041,1)],
            [Math.sin(q),0,Math.cos(q)]);
          K.quad(c,[point(a0,.041,.884),point(b,.041,.884),point(b,-.041,.884),point(a0,-.041,.884)],
            [-Math.sin(q),0,-Math.cos(q)]);
          K.quad(lightOak,[point(a0,.041,1),point(b,.041,1),point(b,.041,.884),point(a0,.041,.884)],[0,1,0]);
        }
      }
    }
    pieces.finish();
  }

  function clayTree(S,W,D){
    const {gold,brass,pewter,colours,box,cyl,bead,vase,lamp}=decorPieces(S);
    const opt={solid:false},walnut=0x6f4b32,pine=0xbb9069,ebony=0x342b2a;
    const face=outFace(S),turn=FACE[face];
    const books=(a,d,y,n)=>{
      for(let j=0;j<n;j++){
        const b=a+j*.039,h=.16+.039*Math.sin(j*14+a);
        box(b,b+.037,d,d+.125,y,h,colours[j%7]);
        box(b+.003,b+.034,d-.002,d,y+h*.635,.016,gold);
      }
    };
    const tray=(a,d,y,n)=>{
      for(let j=0;j<n;j++)cyl(a,d,y+.021*j,.019,.11-.009*j,j%2?0xc8d8ce:0xf2ddbe);
    };
    // A terracotta back, a framed mirror and a timber cabinet with three
    // bays. The staff member has a clear space beside the deep cabinet.
    box(.057,W-.057,D-.091,D-.064,.031,2.5,0x98584c);
    for(const a of [.092,W-.092]){
      for(const d of [a<1?.674:.095,D-.135])box(a-.031,a+.031,d-.037,d+.036,.028,2.451,walnut);
      for(const y of [.04,2.405])box(a-.021,a+.021,a<1?.702:.124,D-.102,y,.067,walnut);
    }
    for(const y of [.027,2.297,2.428])box(.072,W-.072,D-.137,D-.091,y,.065,walnut);
    for(let i=0;i<11;i++){
      const t=.147+i*.237;
      box(t,t+.024,D-.108,D-.089,.061,2.399,0xad7157);
    }
    const rear=D-.498;
    box(.107,1.628,rear,D-.092,.017,.682,walnut,true);
    for(let k=0;k<3;k++){
      const a=.12+k*.501;
      box(a,a+.486,rear-.016,rear,.071,.566,pine);
      box(a+.036,a+.45,rear-.019,rear-.017,.102,.469,0x977050);
      box(a+.198,a+.267,rear-.051,rear-.015,.507,.023,gold);
    }
    for(let i=0;i<4;i++){
      const x=.125+i*.492;
      box(x-.022,x+.022,rear+.045,rear+.078,.673,1.629,walnut);
    }
    for(let j=0;j<4;j++){
      const y=.701+.413*j;
      box(.094,1.638,rear-.027,D-.125,y-.031,.031,walnut);
      box(.095,1.631,rear-.032,rear-.027,y-.029,.01,brass);
      for(let k=0;k<3;k++){
        const a=.374+k*.49,d=rear+.144;
        if(j===1&&k===1)lamp(a,d,y,.526,true);
        else if((k+j)%3===0)books(a-.149,d-.085,y,8);
        else{
          vase(a-.086,d,y,1.169-j*.106,j+k*2);
          if(k%2)tray(a+.096,d,y,4);else vase(a+.101,d+.04,y,.647,j+3);
        }
      }
    }
    const medallion=(a,d,y)=>{
      const [x,z]=P(...Lp(S,a,d)),n=[Math.sin(turn),0,Math.cos(turn)];
      const pt=(t,r,f)=>[x+Math.cos(turn)*r*Math.cos(t)+n[0]*f,FL+y+r*1.172*Math.sin(t),z-Math.sin(turn)*r*Math.cos(t)+n[2]*f];
      for(let i=0;i<32;i++){
        const t=i*Math.PI/16,b=t+Math.PI/16;
        for(const [r,R,p,q,c] of [[.001,.222,.024,.018,0xadb4ae],[.222,.239,.018,.038,gold],
          [.239,.26,.038,.031,walnut],[.26,.281,.031,.046,brass],[.281,.301,.046,0,walnut]])
          K.quad(c,[pt(t,r,p),pt(b,r,p),pt(b,R,q),pt(t,R,q)],n);
      }
    };
    medallion(W-.619,D-.146,1.853);
    box(W-.978,W-.178,D-1.389,D-.888,.011,.945,walnut,true);
    retailTill(S,W-.578,D-1.136,1);
    const [x,z]=P(...Lp(S,W-.553,D-.51));
    K.person(x,FL,z,{rotY:turn,shirt:0x885c4c,pants:0x353337});
    // A pier leaves the first 40 cm of the low-u jamb unusable.
    const consoleTable=(a,b,d,e,h)=>{
      const footprint={skip:['top','bottom','n','s','e','w']};
      lbox(S,a,b,d,e,FL,h+.16,0,footprint);
      for(const x of [a+.044,b-.044])for(const v of [d+.057,e-.057]){
        cyl(x,v,.011,h,.023,walnut);cyl(x,v,.018,.061,.03,gold);
        bead(x,v,h*.742,.036,.061,walnut);
        clothContact(S,x,v,.088,.109);
      }
      box(a,b,d,e,h-.053,.053,pine);
      box(a-.009,b+.009,d-.005,e+.005,h-.029,.013,brass);
      box(a+.019,b-.019,d+.034,e-.034,.139,.028,walnut);
      for(let i=0;i<3;i++)vase(a+.141+i*(b-a-.282)*.5,d+.212,.167,.97-i*.153,i+3);
    };
    consoleTable(.114,.901,.696,1.478,.783);
    consoleTable(W-.938,W-.127,.011,1.117,.752);
    lamp(.387,1.065,.783,1.219,true);
    vase(.742,1.134,.783,1.107,3);tray(.686,.842,.783,4);
    lamp(W-.416,.413,.752,.981,false);
    books(W-.894,.075,.752,6);
    vase(W-.729,.459,.752,1.44,4);vase(W-.664,.758,.752,.823,2);
    for(let j=0;j<4;j++){
      const y=.42+j*.414;
      box(.087,.468,1.518,D-.545,y-.033,.033,pine);
      for(let i=0;i<4;i++){
        const d=1.664+i*.28;
        if((i+j)%3===0)tray(.278,d,y,4);
        else vase(.26,d,y,.838+i*.093,i+j*2);
      }
    }
    for(const v of [1.563,D-.586])box(.11,.146,v-.018,v+.018,.018,1.868,walnut);
    box(.09,.469,1.52,D-.521,.027,.31,walnut,true);
    // Slim bronze hangers on the left return carry fabric pieces over the
    // lower island. The other return is crowded with handmade medallions.
    for(const [a,b] of [[W-.079,W-.06],[.059,.077]])box(a,b,a<1?.708:.141,D-.108,.043,2.439,0x8f6b51);
    for(let k=0;k<16;k++){
      const p=.176+k*.19;
      box(W-.088,W-.079,p,p+.007,.083,2.381,0x644535);
      if(p>.7)box(.077,.085,p,p+.007,.083,2.381,walnut);
    }
    box(W-.219,W-.203,.143,1.949,2.322,.026,gold);
    for(const d of [.151,1.008,1.911])box(W-.22,W-.068,d-.014,d+.014,2.303,.066,walnut);
    const styles=['blouse','vest','pajamas','dress'];
    for(let j=0;j<4;j++){
      const d=.377+j*.429;
      const [x,z]=P(...Lp(S,W-.209,d));
      const style=shopStyles[styles[j]];
      const row=lookRows.get(style)??[],sy=j<2?.809:j===2?.925:1;
      const tint=new K.THREE.Color([0xecdfca,0x405953,0xe2bec2,0x323846][j]);
      row.push({x,z,rot:FACE['-u'],tint,sy,scale:.644,sz:.658,base:2.225-1.493*sy});
      lookRows.set(style,row);
      box(W-.216,W-.202,d-.007,d+.007,2.18,.16,brass);
      box(W-.224,W-.197,d-.136,d+.136,2.182,.012,pine);
    }
    for(const y of [1.726,2.168]){
      box(.092,.227,.668,1.508,y,.026,walnut);
      for(let j=0;j<4;j++){
        const d=.795+j*.188;
        vase(.159,d,y+.026,.617+j*.059,(y<2?2:4)+j);
      }
    }
    for(const v of [.722,1.469])box(.084,.119,v-.019,v+.019,1.621,.816,pine);
    // Branches in the pottery. These are freestanding beside the lamp.
    const sprig=(a,d,y,len,k)=>{
      const p=(x,z,h)=>{const [u,v]=P(...Lp(S,x,z));return [u,FL+h,v];};
      for(let i=0;i<5;i++){
        const angle=i*2.513;
        const dx=Math.sin(angle)*.095,dz=Math.cos(angle)*.095;
        const h=len*(.784+.211*Math.cos(i*7.21));
        K.quad(0x5a673c,[p(a,d,y),p(a+.005,d,y),p(a+dx+.005,d+dz,y+h),p(a+dx,d+dz,y+h)],[Math.sin(turn),0,Math.cos(turn)]);
        for(let l=1;l<=4;l++){
          const t=l*.183,s=(l%2?1:-1)*.029;
          const x=a+t*dx,v=d+t*dz,b=y+t*h;
          const leaf=[p(x,v,b),p(x+s,v-.007,b+.018),p(x+2*s,v,b+.055),p(x+s,v+.016,b+.034)];
          const c=[0x687243,0x62713b,0x84906a][(i+l)%3];
          K.quad(c,leaf,[.23,.831,.505]);K.quad(c,leaf,[-.23,-.831,-.505]);
        }
        bead(a+dx,d+dz,y+h,.023,.021,k);
      }
    };
    sprig(.742,1.134,1.061,.264,0xf0d7d2);
    sprig(W-.729,.459,1.11,.373,0xe3b463);
    for(const a of [.543,1.394,W-.283]){
      const y=a<1?1.95:2.16;
      cyl(a,.292,y,.61-(y-1.95),.004,brass,6);
      for(let n=0;n<4;n++)bead(a,.292,y+.027*n,.014,.012,n%2?gold:0x907966);
      bead(a,.292,y-.026,.03,.043,0xdba570);
    }

    // Small lamps hang below the old brass gallery rail.
    box(.17,W-.183,1.578,1.611,2.429,.068,brass);
    for(const a of [.362,1.148,2.34]){
      const d=1.596,y=a<.5?1.958:2.121;
      cyl(a,d,y+.025,2.431-y,.009,ebony);
      cyl(a,d,y,.091,.032,brass);
      bead(a,d,y-.058,.079,.084,'gt_honey');
      cyl(a,d,y-.071,.014,.083,gold);
    }
  }

  // The G7 side of D-057: paired lines of clamped winter bottoms, white
  // hangers, glass transom, lit shelving and a narrow continuous centre aisle.
  function baggleBoutique(S,W,D){
    const face=outFace(S),turn=FACE[face],mid=W*.5;
    const opt={solid:false};
    const pale=0xf1eee9,brass=0xbca782,steel={tex:'metal',color:0xc9ccd1,gloss:.72};
    const box=(a,b,d,e,y,h,mat,body=false)=>lbox(S,a,b,d,e,FL+y,h,mat,body?undefined:opt);
    const wire=(a,b,d,e,y,z,r,mat)=>{
      const start=Lp(S,a,d),end=Lp(S,b,e);
      const p=P(...start),q=P(...end);
      const u=[p[0],FL+y,p[1]],v=[q[0],FL+z,q[1]];
      const axes=[[1,0,0],[0,0,1]];
      for(const axis of axes){
        const points=[];
        for(const [base,k] of [[u,-1],[u,1],[v,1],[v,-1]])points.push(base.map((c,j)=>c+k*r*axis[j]));
        const N=axis[0]?[0,0,1]:[1,0,0];
        K.quad(mat,points,N);K.quad(mat,points,N.map(t=>-t));
      }
    };
    // Laminated transom with the pink script, two stainless mullions and
    // a blade facing both directions along the arcade.
    for(const a of [.086,W-.086]){
      box(a-.021,a+.021,-.019,.073,0,2.6,steel);
      box(a-.031,a+.031,-.024,.078,.008,.104,0x6c6561);
    }
    box(.1,W-.1,-.032,.076,2.528,.068,steel);
    box(.111,W-.111,.021,.031,1.965,.561,{tex:'glass',color:0xf6e9f2});
    box(.096,W-.096,.014,.039,1.957,.015,steel);
    // On this south row positive u is to the viewer's left.
    const vertex=(a,h)=>{const [x,z]=P(...Lp(S,a,-.064));return[x,FL+h,z];};
    K.quad('gt_d057_type',[vertex(W-.134,1.976),vertex(.134,1.976),vertex(.134,2.487),vertex(W-.134,2.487)],
      [Math.sin(turn),0,Math.cos(turn)],[[0,0],[1,0],[1,1],[0,1]]);
    for(const a of [mid-.784,mid+.784]){
      wire(a,a,-.027,-.035,2.24,2.539,.004,0xc9b9bc);
    }
    box(W-.172,W-.108,-.411,.074,2.287,.229,0x392836);
    for(const side of [-1,1]){
      lsign(S,'바글바글',W-.14+.036*side,-.17,FL+2.402,.442,.202,side<0?'-u':'+u',
        {bg:'#332633',fg:'#fff6eb',pxPerM:210});
    }
    const rack=(a,kind,d0,d1,palette,scale)=>{
      const bottom=kind===19||kind===12;
      const y=bottom?1.595:1.686;
      const width=.203,foot=.133;
      for(const d of [d0+.071,d1-.067]){
        box(a-width,a+width,d-.028,d+.028,.076,.036,pale);
        for(const k of [-1,1]){
          const x=a+foot*k;
          box(x-.026,x+.026,d-.024,d+.024,.012,.065,0x505055);
          clothContact(S,x,d,.094,.123);
        }
        box(a-.015,a+.015,d-.018,d+.018,.101,y-.102,steel);
        box(a-.021,a+.021,d-.025,d+.025,1.032,.042,0x646767);
      }
      box(a-.018,a+.018,d0-.015,d1+.02,y-.017,.035,pale);
      clothContact(S,a,(d0+d1)/2,.297,(d1-d0)*.81);
      const spacing=kind===19?.163:kind===10?.185:.122;
      const n=Math.floor((d1-d0-.066)/spacing)+1;
      for(let j=0;j<n;j++){
        const d=d0+.018+j*spacing;
        const [x,z]=P(...Lp(S,a,d)),tint=new K.THREE.Color(palette[j%palette.length]);
        const base=y-(bottom?1.563:1.622);
        const style=kind===20&&j?8:kind===10&&j===0?21:kind;
        if(!lookRows.has(style))lookRows.set(style,[]);
        lookRows.get(style).push({x,z,rot:turn+.039*Math.sin(j*2.47),tint,scale,sy:1,sz:kind===19?.887:kind===10?.711:.803,base});
        const tip=bottom?.134:.175;
        const yy=y-(bottom?.103:.105);
        box(a-.006,a+.006,d-.006,d+.006,yy,.11,steel);
        if(bottom){
          box(a-tip,a+tip,d-.012,d+.012,yy,.019,pale);
          for(const k of [-1,1]){
            const t=a+k*.118;
            box(t-.021,t+.021,d-.031,d+.032,yy-.041,.051,0xdedddc);
            box(t-.014,t+.014,d-.036,d+.035,yy-.014,.021,steel);
          }
        }else{
          for(const k of [-1,1])wire(a,a+k*tip,d,d,yy,yy-.109,.015,pale);
        }
        if(j===0){
          const t=a+.11;
          const v=d-(kind===10?.089:kind===19?.051:.056);
          box(t-.003,t+.003,v-.004,v,yy-.192,.161,0x7d7570);
          box(t-.027,t+.027,v-.008,v-.002,yy-.228,.096,kind===19?0x434443:0xece7d9);
          box(t-.021,t+.019,v-.01,v-.008,yy-.2,.013,kind===19?0xf2e8dd:0x606265);
        }
      }

    };
    for(const a of [.103,W-.947]) {
      // The footprint includes the hems on the first hangers outside
      // the threshold, well short of the tactile path.
      lbox(S,a,a+.844,-.429,1.105,FL,1.52,0,{skip:['top','bottom','n','s','e','w']});
    }
    const ivory=[0xe2e9e8,0x4f555a,0xe6ded7,0xe4decd,0xcfc6bd,0x322f34];
    const slate=[0x28323e,0x525d66,0x3c414b,0x777370,0xb6a894,0x22242b];
    rack(.329,12,-.368,1.019,slate,.914);
    rack(.761,10,-.358,.961,ivory,.617);
    rack(W-.325,19,-.391,1.082,ivory,.853);
    rack(W-.764,20,-.351,1.008,[0x868684,0x304059,0xc0a28d,0xe5d6ca,0x282931],.626);
    for(const a of [.28,W-.28]) {
      const [u,v]=Lp(S,a,.014);
      downlight(u,v,FL+2.573,true);
    }
    // The shelves carry folded winter knits ordered by colour and size.
    const shelf=D-.537,step=(W-.145)/6;
    const oat=[0xf0e8d9,0xb29c81,0x825949,0xa68077,0xf6efe2,0xc2ab9d];
    const pine=[0x3c5b54,0x879b8c,0xe2e5d5,0x849fa5,0xb0c2c4,0x46424a];
    const warm=[0xeb9d83,0x985355,0xf1cfbd,0xf8e3dd,0xe7a097,0x804d54];
    box(.074,W-.074,shelf+.024,D-.092,.056,.558,0xdcd1bf,true);
    box(.095,W-.095,shelf+.054,D-.1,.016,.067,0x725e52);
    box(.068,W-.068,shelf-.014,D-.072,.61,.041,0xc6a580);
    for(let j=0;j<6;j++){
      const a=.073+(j+.5)*step;
      const cut=step/2-.004;
      box(a-cut,a+cut,shelf-.002,shelf+.022,.067,.539,0xf4ece0);
      const pivot=a+(j%2?-.16:.16);
      box(pivot-.03,pivot+.03,shelf-.017,shelf-.001,.495,.021,brass);
    }
    for(let j=0;j<=3;j++){
      const a=.073+step*2*j;
      box(a-.011,a+.011,shelf,D-.079,.636,1.793,pale);
      box(a-.008,a+.008,shelf-.008,shelf,.638,1.791,brass);
    }
    for(let t=0;t<5;t++){
      const y=.65+t*.356;
      const cols=[slate,ivory,warm,pine,oat][t];
      box(.073,W-.073,shelf-.001,D-.068,y+.326,.027,0xece7dc);
      box(.086,W-.086,shelf+.023,shelf+.063,y+.314,.015,0xffefc3);
      box(.086,W-.086,shelf+.146,D-.078,y+.308,.02,0xb7a48d);
      for(let j=0;j<6;j++){
        const a=.073+(j+.5)*step;
        const n=2+(t*7+j*7+t*j*13)%3;
        const h=.069-.007*((t*3+j)%3);
        for(let k=0;k<n;k++){
          const [x,z]=P(...Lp(S,a+.01*Math.sin(t*12+k+j),shelf+.221+.026*Math.sin(t+k*2)));
          const tint=new K.THREE.Color(cols[(j+Math.floor(k/3))%6]);
          const p={x,z,y:y+.006+k*h,rot:turn+.091*Math.cos(j*4+k*2+t),
            w:step*(.786+.063*Math.sin(t+j)),d:.382,h,tint};
          folded.push(p);
          if(k===n-1)sewFold(p,t===3?'blouse':'knitwear');
        }
        if((t*2+j)%3===0){
          const tab=a+.057;
          box(tab-.051,tab+.051,shelf-.019,shelf-.008,y+.3,.051,0xfff7df);
          box(tab-.024,tab+.021,shelf-.021,shelf-.019,y+.314,.01,slate[0]);
        }
      }
    }
    for(const k of [-1,1]){
      const edge=k<0?.146:W-.146;
      box(edge-.012,edge+.012,1.072,D-.551,2.342,.026,brass);
      for(let j=0;j<5;j++){
        const d=1.373+.493*j,style=k<0?'knitwear':j%2?'coat':'jacket';
        shopSample(S,edge,d,FACE[k<0?'+u':'-u'],style,32,j,2.268,.685,.919);
        box(edge-.009,edge+.009,d-.008,d+.008,2.242,.109,0xa69582);
      }
    }
    mannequin(S,W-.497,1.602,13);
    box(.112,.874,2.142,2.659,0,.946,0xdbc7ae,true);
    retailTill(S,.493,2.399,1);
  }

  function directoryInterior(loc, info, W, D, buildStock) {
    if (info.specialty === 'bags') {
      // D-086 has a structural pier extending 62 cm into the left jamb.
      // Fit both exported levels and their collision strips behind the pier.
      const start=.653,depth=D-start+.033,scale=depth/3.9;
      const [x,z]=P(...Lp(loc,W/2,start));
      const fixture=Object.create(K);
      fixture.addMesh=mesh=>{mesh.scale.y=.961;K.addMesh(mesh);};
      placeHessed(fixture,x,FL+.012,z,FACE[outFace(loc)],W-.14,depth);
      const footprint={skip:['top','bottom','n','s','e','w']};
      const front=start+.724*scale,rear=start+3.342*scale;
      for (const [lo,hi] of [[.03,.315],[.685,.97]])
        lbox(loc,W*lo,W*hi,start,front,FL,1.52,0,footprint);
      for (const [lo,hi] of [[.02,.13],[.87,.98]])
        lbox(loc,W*lo,W*hi,front,rear,FL,2.06,0,footprint);
      lbox(loc,.06,W-.06,rear,start+3.748*scale,FL,1.78,0,footprint);
      // Angle the blade on the left jamb toward incoming shoppers.
      const axis=FACE['+u']-.67;
      const [bx,bz]=P(...Lp(loc,W-.244,-.187));
      K.box({x:bx,y:FL+2.149,z:bz,w:.57,h:.242,d:.032,rotY:axis,mat:0x29272b,solid:false,skip:[]});
      K.sign(info.name,{x:bx,y:FL+2.27,z:bz,w:.52,h:.20,rotY:axis,
        bg:'#29272b',fg:'#fcf6eb',twoSided:true,pxPerM:190});
      return;
    }
    if (info.specialty === 'quilts') {
      const key = 'AnHouse';
      const [x,z] = P(...Lp(loc,W/2,.04));
      placeShopStock(K,key,[x,FL+.014,z],FACE[outFace(loc)],[(W-.16)/3.6,1,(D-.10)/3.0]);
      for (const [a,b] of [[.035,.27],[.73,.965]]) lbox(loc,W*a,W*b,.065*D,.34*D,FL,.74,0xffffff,
        {skip:['top','bottom','n','s','e','w']});
      const leftEdge=loc.fr.dv>0?W-.25:.25;
      lsign(loc,info.name,leftEdge,-.16,FL+2.16,.60,.27,outFace(loc),
        {bg:info.bg,fg:info.fg,pxPerM:180,box:.045});
      return;
    }
    const sx = (W - .22) / 3.6, sz = (D - .15) / 3.0;
    const [x,z] = P(...Lp(loc,W/2,.045));
    if (loc.num === 'A-008' && info.name === '애니타임') {
      placeShopStock(K,info.specialty,[x,FL+.02,z],ROT,[sx,1,sz*loc.fr.dv],
        {file:'../gotomall-anytime/anytime.glb',name:'애니타임'});
      const footprint = {skip:['top','bottom','n','s','e','w']};
      // Rack and stand footprints are fitted to this bay in metres.
      for (const [left,right,near,far] of [[-1.15,-.81,.20,.60],[-1.20,-.32,.86,1.28],
        [.41,.75,.48,.86],[.84,1.16,.14,.52],[.65,1.07,1.30,3.47],
        [-1.16,-.48,4.40,5.02],[.48,1.16,4.40,5.02]]) {
        lbox(loc,W/2+left,W/2+right,near+.045,far+.045,FL,.73,0,footprint);
      }
      lsign(loc,'SALE',W*.50,.11,FL+2.22,.61,.30,outFace(loc),
        {bg:'#ffe994',fg:'#b33d36',box:.012,pxPerM:180});
      for (const side of [.16,W-.16]) lsign(loc,'ANY TIME',side,-.10,FL+2.37,.51,.19,outFace(loc),
        {rotY:FACE[outFace(loc)]+(side < W/2 ? .82 : -.82),bg:'#252629',fg:'#faf9ec',box:.035,twoSided:true,pxPerM:180});
      return;
    }
    if (loc.num === 'D-057' && info.name === '바글바글') {
      baggleBoutique(loc,W,D);
      return;
    }
    const myeong = loc.num === 'A-144' && info.name === '명플라워';
    // Leave room for the small purchasable items in front of the existing linen
    // collection. Its display islands and back-wall shelving remain visible.
    const inset = myeong?1.17:info.specialty==='flowers'?.933:buildStock?Math.min(1.15,D*.32):0;
    const [stockX,stockZ] = P(...Lp(loc,W/2,.045+inset));
    const stockDepth = sz-inset/3;
    placeShopStock(K,info.specialty,[stockX,FL+.02,stockZ],ROT,[sx,1,stockDepth*loc.fr.dv],
      myeong ? {file:'../gotomall-myeong/myeong.glb',name:'명플라워'} : undefined);
    if (buildStock) buildStock();
    if (myeong) {
      const footprint = {skip:['top','bottom','n','s','e','w']};
      for (const side of [-1,1]) {
        const center = W/2+side*1.08*sx;
        lbox(loc,center-.50*sx,center+.50*sx,.045+inset+.135*stockDepth,.045+inset+1.386*stockDepth,FL,.98,0,footprint);
      }
      lbox(loc,W/2-1.66*sx,W/2+1.66*sx,.045+inset+2.22*stockDepth,.045+inset+2.94*stockDepth,FL,1.45,0,footprint);
      // Photograph shows clear handled bags right on the front display.
      // Shells share the existing glass material and add no collision.
      const sleeve={tex:'glass',color:0xe8f1e8};
      for(const i of [-1,0,1]){
        const a=W/2+(1.08+i*.33)*sx,d=.045+inset+.34*stockDepth;
        lbox(loc,a-.119*sx,a+.119*sx,d-.110*stockDepth,d+.110*stockDepth,FL+.313,.258,sleeve,
          {solid:false,skip:['top','bottom']});
      }
    } else {
      // The Blender bays have islands against the flanks and a clear customer aisle.
      const islands = info.specialty === 'tarot' ? [[-1.57,-.26,.81,2.46],[.94,1.6,1.55,2.29]] :
        [[-1.54,-.69,.41,1.12],[.69,1.54,.43,1.19]];
      for (const [a,b,c,d] of islands) lbox(loc,W/2+a*sx,W/2+b*sx,inset+c*stockDepth,inset+d*stockDepth,FL,.8,0xffffff,
        {skip:['top','bottom','n','s','e','w']});
    }
    if (info.name === '틸다블루') {
      for (let a=.04, i=0; a<W-.03; a+=.19, i++) lbox(loc,a,Math.min(a+.19,W-.03),-.025,.10,FL+2.17,.40,
        i%2 ? 0xeceadf : 0x7599bd,{solid:false});
    }
    lsign(loc,info.name,W/2,-.04,FL+2.46,Math.min(W-.36,2.80),.32,outFace(loc),
      {bg:info.bg,fg:info.fg,font:info.specialty==='linen'?'Georgia,serif':'sans-serif',pxPerM:160,box:.018});
    if (info.specialty === 'tarot') {
      for (const a of [.32,W-.32]) lsign(loc,['타로','사주'],a,.15,FL+1.12,.44,1.05,outFace(loc),
        {bg:'#783d41',fg:'#ffe19a',pxPerM:110,box:.025});
    }
  }
  // Set only the affected front rail back. The hanger, the wooden arms,
  // the product itself and its physical footprint use the same transform.
  function stockRecess(S,W) {
    const f=S.fr,along=W*.5-Math.min(1,W*.40)*.5;
    const recess=[0,0];
    for(const [u,v,w,h] of railPiers){
      const x=u-f.pu,z=v-f.pv;
      const q=x*f.du+z*f.dv,r=Math.abs(f.du)*w+Math.abs(f.dv)*h;
      if(q+r<.177||q-r>1.154)continue;
      const c=x*f.au+z*f.av,t=Math.abs(f.au)*w+Math.abs(f.av)*h+.024;
      if(c+t>.105&&c-t<along)recess[0]=Math.max(recess[0],q+r-.12);
      if(c+t>W-along&&c-t<W-.105)recess[1]=Math.max(recess[1],q+r-.12);
    }
    return recess;
  }

  const mealDisplays = {
    '빽다방':['icedcoffee','juice','icedlatte'], '디저트 · 음료':['juice','donut'],
    '얌샘김밥 반포고투몰점':['gimbap'], '냉면':['noodles','dumplings'], '비빔밥':['bibimbap'],
    '도넛 · 꽈배기':['donut'], '도넛':['donut'], '분식':['gimbap','tteokbokki'],
    '카페':['coffee'], '압구정칼국수':['noodles','gimbap'], '쇼부':['noodles','salmonrice'],
    '냉면 · 비빔밥':['noodles','bibimbap'], '떡볶이 · 튀김':['tteokbokki','tempura'],
    'COMPOSE COFFEE':['americano','icedcoffee'],'칼국수 · 만두':['noodles','dumplings'],
    '반포메밀집':['noodles','dumplings'],'던킨 반포자이점':['donut','coffee'],
    '아빠곰탕 반포점':['soup','dumplings'],'진돈까스 반포식당':['cutlet','noodles'],
    '김가네 신반포점':['gimbap','bibimbap'],'다모아':['noodles'],'명인만두':['dumplings'],
    '죠스떡볶이':['tteokbokki','tempura'],'본설렁탕':['soup'],
  };

  function buildShop(S, info) {
    const f = S.fr, W = S.W, r = S.r, name = info.name, sub = info.sub; S.fx = info.fx; S.col = S.col || info.bg;
    const depthAt = a => S.depth(S.a0 + a);
    const D = Math.min(depthAt(0), depthAt(W));
    const loc = { ...S, fr: { ...f, pu: f.pu + f.au * S.a0, pv: f.pv + f.av * S.a0 } }; // a measured from shop start
    const stock = (!info.specialty || name==='틸다블루') && !S.photo && gotoStockFor(S.num, name);
    if(stock)loc.recess=stockRecess(loc,W);
    const adjust=(a,d)=>d<1.3?d+loc.recess[Number(a>W*.5)]:d;
    const footwearOrder=info.fx==='shoes'&&stock&&stock.items.every(t=>['shoe','ankleboot','loafer','clog'].includes(t.shape));
    const fashionAccessories=info.fx==='acc'&&['B-006','B-033','D-038','A-084','D-103','D-107','D-110','A-123'].includes(S.num);
    const buildStock = stock && info.fx!=='cosme' && (info.fx!=='acc'||fashionAccessories) && info.fx!=='bags' && info.fx!=='hats' && info.fx!=='socks' && !footwearOrder && prepareGotoStock(K, {shop:stock,width:W,depth:D,frontOnly:!!info.specialty,floorY:FL,
      angle:FACE[outFace(loc)],point:(a,d)=>P(...Lp(loc,a,adjust(a,d))),
      box:(a,b,c,d,y,h,mat,solid)=>lbox(loc,a,b,adjust(a,c),adjust(a,d),FL+y,h,mat,
        solid ? {skip:['top','bottom','n','s','e','w']} : {solid:false})});
    // partitions (deduped per line)
    for (const [a, aw] of [[S.a0, 0], [S.a1, W]]) {
      const key = S.line + ':' + a.toFixed(2);
      if (parts.has(key)) continue; parts.add(key);
      const p = Lp(loc, aw, 0), q = Lp(loc, aw, depthAt(aw));
      // Row A ends at u -6.2 against the 9호선 gate hall: its end partition faces the public hall, so that
      // side (+u, drawn by `mat` because the wall runs toward -v) takes the mall wall finish, not the bare shop panel.
      const hallEnd = S.line === 'A' && aw === W && Math.abs(S.a1 + 6.224) < 0.05;
      wl(p[0], p[1], q[0], q[1], FL, CY, { mat: hallEnd ? M.wall : M.part, mat2: M.part, thick: 0.1 });
    }
    // 13–17: warm shop floors, pale ceilings, black spot tracks; no entrance doors.
    const darkKnitShop = S.line === 'D' && S.uc > -119 && S.uc < -102;
    const linen=!info.specialty&&S.num!=='B-104'&&S.num!=='B-001'&&
      (info.fx==='bedding'||info.fx==='curtain'||S.num==='D-131');
    const kitchen=info.fx==='dishes'&&!linen;
    const botanical=info.fx==='flowers';
    const festive=S.line==='M'||info.fx==='deco'&&S.photo==='christmas';
    const furnishing=info.fx==='deco'&&!festive;
    const prints=info.fx==='frames';
    const footwear=info.fx==='shoes';
    const hosiery=info.fx==='socks'||S.num==='A-092';
    const headwear=info.fx==='hats';
    const luggage=info.fx==='bags'&&!info.specialty;
    const accessories=info.fx==='acc';
    const beauty=info.fx==='cosme';
    const service=beauty||accessories||luggage||headwear||hosiery||footwear||prints||furnishing||festive||botanical||kitchen||info.fx==='office'||info.fx==='phone'||info.fx==='repair';
    if(service||linen||loc.num==='B-104')loc.returns=stockRecess(loc,W).map(v=>v?v+.14:0);
    if(service||info.fx==='clothes'||darkKnitShop||linen||loc.num==='B-104'){
      retailFinish(loc,W,D,info.floor,darkKnitShop||r<.5);
      if(botanical||kitchen||!info.specialty||loc.num==='D-057')litDisplay(loc,W,D,darkKnitShop||r<.5,info.back);
    }
    else lquadH(loc,.05,W-.05,.02,D-.05,FL+.006,info.floor??M.floor,true);
    lquadV(loc, 0.05, W - 0.05, D - 0.03, FL, FY, info.back ?? 'gt_shop_wall');
    const shopY = FL + 2.6;
    const apparelLight=service||linen||loc.num==='B-104'||info.fx==='clothes'&&(!info.specialty||loc.num==='D-057');
    if(apparelLight&&!darkKnitShop){
      K.quad('gt_retail_lid',[[.02,.01],[W-.02,.01],[W-.02,D-.04],[.02,D-.04]].map(([a,d])=>{
        const [x,z]=P(...Lp(loc,a,d));return [x,shopY,z];
      }),[0,-1,0],[[.003,.003],[.997,.003],[.997,.997],[.003,.997]]);
    }else lquadH(loc,.02,W-.02,.01,D-.04,shopY,darkKnitShop?0x4b4540:'gt_shop_ceiling',false);
    lquadV(loc, 0.02, W - 0.02, 0, shopY, AY + 0.04, 'gt_shop_wall');
    // glass shopfront (cosmetics etc.)
    if (info.glass) { const p = Lp(loc, 0.05, 0.05), q = Lp(loc, W - 0.05, 0.05); wl(p[0], p[1], q[0], q[1], FL, FY, { mat: 'glass', thick: 0.03, openings: [{ at: W / 2, w: Math.min(1.8, W - 0.8), y0: FL, y1: FL + 2.4 }] }); }
    furnishShop(loc, W, D, () => {
    if(apparelLight)retailLamps(loc,W,D,shopY,r);
    else for (const d of [0.4, Math.max(0.9, D * 0.7)]) {
      if (d === 0.4) lbox(loc, 0.2, W - 0.2, d - 0.025, d + 0.025, shopY - 0.055, 0.04, 0x252525, frontStockOpt(loc));
      for (let a = 0.55; a < W - 0.15; a += 1.15) {
        if (d === 0.4) lbox(loc, a - 0.045, a + 0.045, d - 0.055, d + 0.055, shopY - 0.13, 0.09, 0xf4f2ee, stockOpt(loc));
        const [u, v] = Lp(loc, a, d); downlight(u, v, shopY - (d === 0.4 ? 0.13 : 0.01), false);
      }
    }
    if (!apparelLight && r < 0.18 && W > 3) {
      lbox(loc, W / 2 - 0.36, W / 2 + 0.36, D * 0.5 - 0.36, D * 0.5 + 0.36, AY - 0.045, 0.05, 0xdfdcd5, { solid: false });
      lquadH(loc, W / 2 - 0.27, W / 2 + 0.27, D * 0.5 - 0.27, D * 0.5 + 0.27, AY - 0.05, 0x9d9b94, false);
    }
    if (!buildStock && !info.specialty && info.fx === 'clothes' && W > 3.3 && r > 0.70) {
      // Photo 15: stacked folded pastel knitwear on a low white entry table.
      lbox(loc, W / 2 - 0.52, W / 2 + 0.52, -0.20, 0.42, FL, 0.63, 0xf2f0ea, { solid: false });
      for (let j = 0; j < 3; j++) for (let t = 0; t < 5; t++)
        lbox(loc, W / 2 - 0.46 + j * 0.32, W / 2 - 0.18 + j * 0.32, -0.13, 0.36, FL + 0.63 + t * 0.045, 0.038, fabric[(j + t + 4) % fabric.length], { solid: false });
      lsign(loc, '7,000', W / 2, -0.24, FL + 1.03, 0.38, 0.24, outFace(loc), { bg: '#fff9ed', fg: '#222222', pxPerM: 150 });
    }
    // gm-D4: one flush 45×15cm corner plate; keep actual brand fascias separate.
    const food = ['food', 'cafe'].includes(info.fx), sw = food ? Math.min(W - 0.35, 3.3) : Math.min(W - 0.35, 1.2);
    if (!beauty && !info.specialty && S.photo !== 'BYC' && (food || S.named || !S.num)) lsign(loc, name, W / 2, -0.09, FL + (food ? 2.83 : 2.6), sw, food ? 0.3 : 0.35, outFace(loc), { bg: food ? info.bg : '#242526', fg: food ? info.fg || '#ffffff' : '#ffffff', bold: true, sub: food ? sub : undefined, pxPerM: 150, box: 0.025 });
    if (S.photo === 'BYC') {
      lsign(loc, 'BYC', W * 0.5, -0.22, FL + 2.47, 1.25, 0.9, outFace(loc), { bg: '#cb1834', fg: '#ffffff', pxPerM: 180 });
      for (let j = 0; j < 5; j++) {
        const a = 0.38 + j * (W - 0.76) / 4;
        lbox(loc,a-.007,a+.007,-.575,-.566,FL+2.035,.516,0x918a77,{solid:false});
        lbox(loc,a-.007,a+.007,-.575,.412,FL+2.55,.012,0x918a77,{solid:false});
        lsign(loc, ['7,000', '20,000', '10,000', '12,000', '12,000'][j], a, -0.57, FL + 1.91, 0.48, 0.32, outFace(loc), { bg: '#fff8f0', fg: '#242424', pxPerM: 160 });
        for (let k = 0; k < 8; k++) lbox(loc, a - 0.24 + k * 0.06, a - 0.21 + k * 0.06, -0.60, -0.58, FL + 2.035, 0.035, 0x363132, { solid: false });
      }
    }
    if (['BYC', 'pang pang', 'A86'].includes(S.photo)) {
      const [u, v] = Lp(loc, 0.18, -0.35);
      bx(u-.017,u+.017,v-.34,v+.34,FL+2.27,.4,0x252d30,{solid:false,skip:[]});
      sg(S.photo === 'A86' ? ['A86', '에이팔육'] : S.photo === 'BYC' ? 'BYC' : 'pang pang', u, v, FL + 2.47, 0.62, 0.36, '+u', { twoSided:true, bg: '#252d30', fg: S.photo === 'A86' ? '#bee7fa' : '#ffffff', pxPerM: 170 });
      if (S.photo === 'A86') {
        lsign(loc, 'A086', 0.18, -0.16, FL + 2.73, 0.32, 0.12, outFace(loc), { bg: '#d7c836', fg: '#33332f', pxPerM: 170 });
        lsign(loc, ['고투몰1통로', '181'], 0.38, 0.02, FL + 2.29, 0.45, 0.29, outFace(loc), { bg: '#2a2d2d', fg: '#f0eee5', pxPerM: 150 });
      }
    }
    if (S.photo && S.uc >= 240) {
      const [u,v]=Lp(loc,0.25,-0.35);
      // One core and two outward faces. Two back-to-back box signs hid
      // both labels because the backing was deeper than the text offset.
      bx(u-.017,u+.017,v-.36,v+.36,FL+2.225,.35,0x202629,{solid:false,skip:[]});
      sg(name,u,v,FL+2.4,.66,.31,'+u',{twoSided:true,bg:'#202629',fg:'#ffffff',pxPerM:180});
      if (S.num) lsign(loc,S.num,0.3,-0.11,FL+2.62,0.43,0.13,outFace(loc),{bg:'#d99eae',fg:'#343034',pxPerM:170});
      if (S.photo === 'bedding') lsign(loc,'2장 15,000',W/2,-0.12,FL+2.25,W-0.25,0.38,outFace(loc),{bg:'#f0d73b',fg:'#171b23',pxPerM:150});
      if (name === '나무') lsign(loc,'재고정리 30,000',W/2,-0.16,FL+2.15,Math.min(1.65,W-0.2),0.42,outFace(loc),{bg:'#f4dd44',fg:'#292b20',pxPerM:150});
    }
    if (S.num && !(S.photo && S.uc >= 240)) lsign(loc, S.num, 0.24, -0.065, FL + 2.6, 0.45, 0.15, outFace(loc), { bg: '#242526', fg: '#fff', pxPerM: 190 });
    if (darkKnitShop) lsign(loc, '세일', W / 2, -0.09, FL + 2.18, 0.7, 0.36, outFace(loc), { bg: '#f2c230', fg: '#453523', pxPerM: 150 });
    if (S.line === 'B' && S.uc > 40.6 && S.uc < 49.5) {
      lsign(loc, '할인매장', W / 2, -0.08, FL + 2.30, W - 0.1, 0.42, outFace(loc), { bg: '#f6d64b', fg: '#bd3d30', pxPerM: 130 });
      lbox(loc, 0.08, W - 0.08, -0.38, 0.6, FL, 0.72, 0x242325, { solid: false });
      for (let a = 0.2; a < W - 0.1; a += 0.28) lbox(loc, a, a + 0.23, -0.3, 0.4, FL + 0.72, 0.10, fabric[Math.floor(a * 4) % fabric.length], { solid: false });
    }
    if (!buildStock && !info.specialty && info.fx === 'clothes' && S.photo !== 'BYC' && r < 0.22) {
      const label = r < 0.1 ? '품목 3,000원' : '14,900';
      lsign(loc, label, W / 2, 0.16, FL + 2.12, Math.min(W - 0.3, 2.65), 0.38, outFace(loc), { bg: '#f8f5ec', fg: '#252324', pxPerM: 100 });
    }
    if(beauty){
      beautyShop(loc,W,D,name);
      return;
    }
    if(accessories){
      if(fashionAccessories)fashionDisplay(loc,W,D,stock,buildStock);
      else if(S.num==='A-024')sockShop(loc,W,D,stock);
      else jewelleryShop(loc,W,D,stock);
      return;
    }
    if(luggage){
      if(S.num==='A-031')fashionDisplay(loc,W,D,null,null);
      else handbagShop(loc,W,D,stock);
      return;
    }
    if(headwear){
      if(info.specialty==='scarves')emetShop(loc,W,D,info);
      else hatShop(loc,W,D,stock);
      return;
    }
    if(hosiery){
      sockShop(loc,W,D,stock);
      return;
    }
    if(footwear){
      if(S.num==='C-097')accessoryKiosk(loc,W,D);
      else if(['B-031','B-092','A-016','D-032','D-074'].includes(S.num))
        fashionDisplay(loc,W,D,stock,buildStock);
      else shoeShop(loc,W,D,footwearOrder?stock:null);
      return;
    }
    if(prints){
      if(info.name==='수제도장')sealStudio(loc,W,D);
      else pictureShop(loc,W,D,info);
      return;
    }
    if(furnishing){
      giftStore(loc,W,D,info,buildStock);return;
    }
    if(festive){
      festiveShop(loc,W,D,info);return;
    }
    if(botanical){
      florist(loc,W,D,info,buildStock);return;
    }
    if(kitchen){
      kitchenware(loc,W,D,info,buildStock);return;
    }
    if (info.specialty) {
      directoryInterior(loc,info,W,D,buildStock);
      return;
    }
    // counter / cash desk for retail
    if (buildStock) {
      // The two face-out displays flank the entry. The till fits between the rear racks.
      if (W > 2.6) lbox(loc,W/2-.37,W/2+.37,D-.68,D-.18,FL,.95,0xd8cfc0,{top:0x5b4b3c});
      buildStock();
      if(loc.num==='B-102')seoulCurtain(loc,W,D);
      else if(linen)linenBoutique(loc,W,D,info,true);
      else seasonalStock(loc,W,D,stock);
      return;
    }
    if(info.fx==='repair'){
      alterations(loc,W,D);return;
    }
    if(info.fx==='phone'){
      accessoryKiosk(loc,W,D);return;
    }
    if(loc.num==='B-104'){
      clayTree(loc,W,D);return;
    }
    if(loc.num==='A-117'){
      // The public interior shows a clothing sale, despite the home-textile directory entry.
      fashionDisplay(loc,W,D,null,null);
      return;
    }
    if(linen) {
      linenBoutique(loc,W,D,info,false);return;
    }
    // A cashier needs a clear bay between the till and the rear shelving.
    const staffed = !['food', 'cafe', 'experience'].includes(info.fx) && r < 0.36 && D > 1.8;
    if (!['food', 'cafe', 'office', 'cosme'].includes(info.fx) && W > 2.6) {
      const rear = D - (staffed ? .956 : .75);
      const apparel=info.fx==='clothes';
      lbox(loc, W - 1.15, W - 0.35, rear - .5, rear, FL, .95, 0xd8cfc0, { top: 0x5b4b3c });
      if(apparel)retailTill(loc,W-.75,rear-.25,Math.floor(r*23));
    }
    (FX[info.fx] || FX.clothes)(loc, W, D, r, info);
    photoWalkStock(loc, W, D);
    frontDisplay(loc, W, info.fx, (r * 13.7) % 1);
    if (staffed) {
      // No shopping bag on the clerk. Work beside the till in the shops
      // where a display, mirror or fitted cabinet takes up its rear bay.
      for (const [a,d] of [[.8,.49],[.8,.55],[.97,.53],[.62,.51],[1.57,.82],
        [1.63,1.22],[1.52,.56],[1.38,1.92],[.98,1.99],[W/2,1.32],[W/2,.77],[W/2,.679],[.5,1.88]]) {
        if(W-a<.49 || D-d<.45) continue;
        const [u,v]=Lp(loc,W-a,D-d);
        if(!clearSpot(u,v))continue;
        const [x,z]=P(u,v);
        K.person(x,FL,z,{rotY:FACE[outFace(loc)],shirt:[0x35353a,0xefece6,0x827661][Math.floor(r*1000)%3],pants:0x2c2c32});
        break;
      }
    }
    });
    if (info.fx==='food'||info.fx==='cafe'){
      const {l,r,z:depth,places,left,right}=mealSpace(loc,W);
      if(info.samples){
        const dishes=info.samples;
        for(const [i,[label,shape]] of dishes.entries()){
          const positions=places.filter((_,j)=>j%dishes.length===i).map(a=>{
            const [x,z]=P(...Lp(loc,a,depth));return [x,FL+.892,z];
          });
          presentMeals(loc,name+' · '+label+' 진열',shape,positions);
        }
        const counter=Lp(loc,(left+right)*.5,-.5);
        holdSpot(counter);
        const [x,z]=P(...counter);
        K.interact({place:'gotomall',floor:'B1',shop:name,label:name+' · 직원에게 주문',
          x,y:FL,z,yaw:FACE[outFace(loc)],r:1.30});
      }else counterMeals(info,loc,l,r,depth,.892,places);
    }
    // shop zone (HUD + map)
    const p0 = Lp(loc, 0, 0), p1 = Lp(loc, W, D);
    const zone=K.zone({ name: info.zname || name, floor: 'B1', sub: info.foodCourt && info.unit ? info.sub : info.zsub, poly: R(Math.min(p0[0], p1[0]), Math.min(p0[1], p1[1]), Math.max(p0[0], p1[0]), Math.max(p0[1], p1[1])), y0: FL - 0.5, y1: CY, priority: 4 });
    if((S.num || info.foodCourt) && !info.samples && info.fx!=='office') {
      // Shoppers can stop at the open frontage. Bind it to the numbered bay so two
      // shops with the same sign still show their own stock and receipt address.
      const [x,z]=P(...Lp(loc,W/2,-.28));
      // A view from across this narrow aisle can activate the opposite
      // merchant. Aim the local map pin and public search at this entrance.
      const aliases=shopEntranceAliases.get(S.num+' '+name);
      const yaw=FACE[outFace(loc)];
      if (aliases) {
        const [entryX,entryZ]=P(...Lp(loc,W/2,-.683));
        zone.mapArrival={x:entryX,y:FL,z:entryZ,yaw,pitchDeg:-5};
        shopArrivals.push({name,aliases:[...aliases,S.num,S.num.replace('-','')],floor:'B1',mapDestination:true,
          arrivalType:'고투몰 '+S.num+' · 매장 입구 · 위치 추정',...zone.mapArrival});
      } else zone.mapArrival={x,y:FL,z,yaw,pitchDeg:-12};
      if (stock && clothingStops.has(S.num)) {
        const goods = stock.items.map(i => i.name);
        const aliases = [...new Set([S.num, S.num.replace('-',''), ...goods, ...stock.items.flatMap(garmentNames)])];
        shopArrivals.push({name,aliases,floor:'B1',mapDestination:true,...zone.mapArrival,
          arrivalType:'고투몰 '+S.num+' · '+goods.join(' · ')+' · 위치 추정'});
      }
      // Leave the shop entrance open. At the public arrival points keep
      // the sightline between the follow camera and player clear too.
      holdSpot(Lp(loc,W/2,-.28));
      if (aliases || (stock && clothingStops.has(S.num))) {
        for(let d=.73;d<3.72;d+=.74)holdSpot(Lp(loc,W/2,-d));
      }
      K.interact({shop:name,shopZone:zone,floor:'B1',label:name+' · 매장 보기',x,y:FL,z,
        yaw,r:Math.min(1.22,W*.46)});
    }
  }

  // ---------- sections ----------
  function sectionOf(u) {
    if (u < -296) return { key: 'wplaza', name: 'WEST ZONE', pool: 'west' };
    if (u < -102.2) return { key: 'west', name: 'WEST ZONE', pool: 'west' };
    if (u < -68.6) return { key: 'l3', name: '3호선 개찰구 홀', pool: 'center' };
    if (u < -10.07) return { key: 'center', name: '중앙', pool: 'center' };
    if (u < 40.6) return { key: 'l9', name: '9호선 개찰구 홀', pool: 'center' };
    if (u < 359.6) return { key: 'east', name: 'EAST ZONE', pool: 'east' };
    return { key: 'eplaza', name: '동편 휴게', pool: 'east' };
  }
  const CENTRAL = [[3, 26], [30, 37], [43, 81]]; // bay index ranges (inclusive start, exclusive end) where lines B/C exist
  const hasCentral = k => CENTRAL.some(([a, b]) => k >= a && k < b);
  // Polish (#182–#185): bay 67 is no longer a passage; its island runs to the plaza edge at u246.
  const PASSAGE = new Set([7, 12, 17, 22, 33, 47, 52, 57, 62, 77]); // cross passages through lines B/C
  const isPassage = k => hasCentral(k) && PASSAGE.has(k);
  function namedFor(row, ua, ub) { return NAMED.find(n => n.row === row && n.u >= ua && n.u < ub); }

  function rowIntervals(ua, ub, v0, v1) {
    const out = []; let cur = null; const st = 0.2;
    for (let u = ua; u <= ub + 1e-6; u += st) { const b = blocked(u, v0, v1); if (!b) { if (!cur) cur = [u, u]; else cur[1] = u; } else if (cur) { out.push(cur); cur = null; } }
    if (cur) out.push(cur);
    return out.map(([a, b]) => [a <= ua + 1e-6 ? ua : a + 0.15, b >= ub - st ? ub : b - 0.15]).filter(([a, b]) => b - a >= 1.9);
  }

  const bays = [], guideBoards = [];
  let passN = 0;
  for (let k = 0; k < NB; k++) {
    // gm-L3: the crossing starts behind the round light, leaving the glazed B frontage below the sign.
    let ua = GRID0 + k * GRID - ([12, 13].includes(k) ? 4.4 : 0);
    let ub = GRID0 + (k + 1) * GRID - ([11, 12].includes(k) ? 4.4 : 0);
    if (k === 79) ub = 350; if (k === 80) ua = 350;
    if (k === 67) ub = PLAZA_U0; if (k === 68) ua = PLAZA_U0;
    const uc = (ua + ub) / 2;
    const Ly = lay(uc); const sec = sectionOf(uc);
    bays.push({ k, ua, ub, uc, L: Ly, sec, central: hasCentral(k) && !isPassage(k) && k !== 68 && k < 80, passage: isPassage(k) });
  }
  shopPlan(bays);
  // Calculate clear frontage once. The product poses register while
  // shops are authored and the matching geometry is streamed later.
  function markColumns(b){
    const {ua,L:Ly,sec}=b;
    const columns=[];
    const fronts=[Ly.fA,Ly.fD,Ly.fB,Ly.fC];
    for(const [index,v] of fronts.entries()) {
      if(index>=2&&ua>=-320.8&&ua< -298)continue;
      if(blocked(ua,v-.4,v+.4))continue;
      const inward=[-1,1,1,-1][index];
      const retail=['west','center','east'].includes(sec.key);
      const crossing=b.passage||bays[b.k-1]?.passage;
      const cv=v+inward*(retail&&!crossing?.48:.22);
      if(retail&&!crossing)railPiers.push([ua,cv,.4,.4],[ua,v+inward*.025,.18,.075]);
      else railPiers.push([ua,cv,.41,.41]);
      columns.push({index,v,cv,inward,retail,crossing});
    }
    return columns;
  }
  for(const b of bays)b.columns=markColumns(b);
  for (const b of bays) {
    const { ua, ub, L: Ly, sec } = b;
    const lines = [
      { line: 'A', v0: Ly.n, v1: Ly.fA, fr: { pu: 0, pv: Ly.fA, au: 1, av: 0, du: 0, dv: -1 }, depth: u => Ly.fA - vN(u) - 0.14 },
      { line: 'D', v0: Ly.fD, v1: Ly.s, fr: { pu: 0, pv: Ly.fD, au: 1, av: 0, du: 0, dv: 1 }, depth: u => vS(u) - 0.14 - Ly.fD },
    ];
    if (b.central) lines.push(
      { line: 'B', v0: Ly.fB, v1: Ly.mid, fr: { pu: 0, pv: Ly.fB, au: 1, av: 0, du: 0, dv: 1 }, depth: () => 3.3 },
      { line: 'C', v0: Ly.mid, v1: Ly.fC, fr: { pu: 0, pv: Ly.fC, au: 1, av: 0, du: 0, dv: -1 }, depth: () => 3.3 });
    for (const Ln of lines) {
      const endFlowerShop = b.k === 79 && ['B', 'C'].includes(Ln.line);
      const ivs = rowIntervals(ua, endFlowerShop ? ub - 1.8 : ub, Ln.v0, Ln.v1);
      for (const [a0, c] of ivs) {
        // The D row starts just east of the 9호선 lift doorway, so the stall's side wall does not stand in it.
        const a = Ln.line === 'D' && Math.abs(a0 - LIFT9_DOOR.u) < LIFT9_DOOR.w / 2 + 0.2 ? LIFT9_DOOR.u + LIFT9_DOOR.w / 2 + 0.08 : a0;
        const nm = namedFor(Ln.line, a, c);
        let n = nm && !nm.small ? 1 : Math.max(1, Math.round((c - a0) / (2.7 + rnd() * 1.5)));
        if (!nm && c - a > 7.5 && n < 2) n = 2;
        const w = (c - a) / n;
        // fascia over the whole run
        wallU(a, c, Ln.fr.pv, AY + 0.04, CY, { mat: M.fascia, thick: 0.14 });
        K.box({ x: P((a + c) / 2, Ln.fr.pv)[0], z: P((a + c) / 2, Ln.fr.pv)[1], y: FY - 0.06, w: c - a, d: 0.2, h: 0.06, rotY: ROT, mat: 0x8d939a, solid: false, skip: [] });
        for (let i = 0; i < n; i++) {
          const r = rnd();
          let poolKey = sec.pool;
          // _700/_760: west A/B are apparel too; the homeware-heavy random pool
          // contradicted these frames. Keep the separately documented D florists.
          if (b.uc > -296 && b.uc < -102.2 && ['A', 'B', 'C'].includes(Ln.line)) poolKey = 'east';
          if (Ln.line === 'D' && b.uc > -285 && b.uc < -228) poolKey = 'flower';
          let ck = pick(POOL[poolKey], rnd());
          // gm-L9: the west U-turn opens onto pastel apparel; florists continue east.
          if (Ln.line === 'D' && b.uc > -305 && b.uc < -285) ck = 'women';
          if (Ln.line === 'A' && b.uc > -230 && b.uc < -205) ck = 'hats'; // _170 near right, opposite cosmetics
          if (Ln.line === 'A' && b.k === 67) ck = 'women'; // _240 across the poster column
          if (ck === 'shoes' && (b.k + i) % 12 !== 0) ck = 'women';
          if (Ln.line === 'B' && b.uc > 150 && b.uc < 183) ck = 'bags'; // _340: outside the G13 pocket, u168..182
          if (Ln.line === 'D' && b.uc > 138 && b.uc < 155) ck = 'shoes'; // relocated k9_1520
          if (Ln.line === 'B' && b.uc > -121 && b.uc < -109) ck = 'hats'; // relocated rL_60
          if (Ln.line === 'C' && b.uc > -155 && b.uc < -132) ck = 'socks'; // relocated rL_620
          if (Ln.line === 'D' && b.uc > -119 && b.uc < -102) ck = 'women'; // _1240 knitwear
          if (Ln.line === 'B' && b.uc > -270 && b.uc < -254) ck = 'deco'; // _760 homeware
          if (Ln.line === 'B' && b.uc > -156 && b.uc < -141) ck = 'shoes'; // _700 left
          if (Ln.line === 'A' && b.uc > -156 && b.uc < -141) ck = 'women';
          if (Ln.line === 'B' && b.uc > 40.6 && b.uc < 49.5) ck = 'women'; // _460 sale shop
          if (Ln.line === 'B' && b.uc > 349 && b.uc < 359.6) ck = 'women';
          if (Ln.line === 'D' && a + i * w < -292 && a + (i + 1) * w > -300) ck = 'women';
          // L3's changed subdivision count must not re-dress the unrelated curtain stall.
          if (Ln.line === 'D' && a + i * w > -197.7 && a + (i + 1) * w < -194.7) ck = 'curtain';
          const S = makeShop({ line: Ln.line, a0: a + i * w, a1: a + (i + 1) * w, fr: Ln.fr, depth: Ln.depth, r });
          // Keep known tenants at their existing frontage when a neighbouring passage changes bay counts.
          const jewellery = Ln.line === 'C' && S.a0 <= 145.29 && S.a1 > 145.29;
          const office = Ln.line === 'D' && S.a0 <= 285.26 && S.a1 > 285.26;
          const num = jewellery ? 'C-083' : office ? 'D-142' : '';
          let info;
          // zone sub = store number only (short map labels; the section is named by the corridor zones)
          const tenant = namedFor(Ln.line, S.a0, S.a1);
          S.photo = tenant?.photo;
          if (tenant) {
            // A procedural bay number is not evidence of the photographed shop's address.
            const sub = [tenant.unit, tenant.sub].filter(Boolean).join(' · ');
            info = { name: tenant.name, sub, fx: tenant.fx, bg: tenant.bg, fg: tenant.fg,
              menu: tenant.menu, samples: tenant.samples, glass: tenant.glass, back: tenant.back, zsub: sub };
          }
          // A 2019 report identifies this jewellery shop, but the current VR
          // splits C-083 into two differently named units. Keep its historic
          // frontage without claiming the modern plate is the same lease.
          else if (jewellery) info = { name: '주얼리 하우스', sub: '목걸이·팔찌·반지', fx: 'acc', bg: '#3b2a46', fg: '#f3d98b', zsub: '2019년 소개 · 액세서리' };
          else if (office) info = { ...CAT.office, name: '고투몰 관리사무소', sub: '고객센터 · D-142', zsub: 'D-142 · 고객센터 · 분실물' };
          else { const C = CAT[ck]; info = { name: C.label, sub: '', fx: C.fx, bg: C.bg, fg: C.fg, menu: C.menu, glass: ck === 'cosme' || ck === 'lens', zname: C.label, zsub: '게임 예시 · '+C.label }; }
          // The counter is only a subdivision order, not evidence of a lease number.
          S.num = tenant ? tenant.unit ?? '' : office ? num : ''; S.uc = (S.a0 + S.a1) / 2; S.col = info.bg; S.named = !!tenant || jewellery || office;
          const documented = directoryBays.find(([row, u]) => row === S.line && u >= S.a0 && u < S.a1);
          const tour = !tenant && (S.line === 'A'
            ? tourBays.find(([u]) => u >= S.a0 && u < S.a1)
            : tourOtherBays.filter(([row]) => row === S.line).map(([,u,unit,category]) => [u,unit,category])
                .find(([u]) => u >= S.a0 && u < S.a1));
          const inferred = !tenant && !jewellery && !office &&
            mappedTourFrontages.find(([row,u]) => row === S.line && u >= S.a0 && u < S.a1);
          if (documented) {
            const [, , unit, name, specialty, bg, fg] = documented;
            const category = {scarves:'hats',quilts:'bedding',apparel:'women',junior:'kids',linen:'bedding',flowers:'flowers',kitchen:'dishes',bags:'bags'}[specialty];
            const label = category ? CAT[category].label : '타로·사주';
            info = {name, specialty, fx:category ? CAT[category].fx : 'experience', bg, fg, zsub:unit+' · '+label};
            S.num = unit; S.named = true; S.col = bg;
          } else if (tour) {
            const [,unit,category] = tour;
            const name = unitNames.get(unit);
            info = { ...CAT[category], name, zsub:unit+' · 위치 추정' };
            S.num = unit; S.named = true; S.col = info.bg;
          } else if (inferred) {
            const [,,unit,category] = inferred;
            const name = unitNames.get(unit.split('·')[0]);
            info = { ...CAT[category], name, zsub:unit+' · 위치 추정' };
            S.num = unit; S.named = true; S.col = info.bg;
          }
          S.placeholder = !S.named;
          buildShop(S, info);
        }
      }
    }
    // central block: spine wall / end walls
    if (b.central) {
      const end = b.k === 79 ? ub-1.8 : ub;
      wallU(ua, end, Ly.mid, FL, CY, {mat:M.spine, thick:.2});
      const last = centralSpines.at(-1);
      if (last && Math.abs(last.b - ua) < .01 && Math.abs(last.offset - Ly.mid) < .2) {
        last.b = end;
        last.offset = Ly.mid;
        last.lo = Math.min(last.lo, Ly.mid);
        last.hi = Math.max(last.hi, Ly.mid);
      } else centralSpines.push({a:ua, b:end, lo:Ly.mid, hi:Ly.mid, offset:Ly.mid});
      const prev = bays[b.k - 1], next = bays[b.k + 1];
      for (const [cond, u, face] of [[!prev || !prev.central, ua, '-u'], [!next || !next.central, ub, '+u']]) {
        if (!cond) continue;
        const openEndShop = b.k === 79 && face === '+u' || b.k === 3 && face === '-u';
        if (!(b.k === 79 && face === '+u')) wallV(u, Ly.fB, Ly.fC, FL, CY, { mat: M.wall, thick: 0.25, openings: openEndShop ? [{ at: (Ly.fC - Ly.fB) / 2, w: 5.8, y0: FL, y1: FL + 2.65 }] : [] });
        const off = face === '-u' ? -0.15 : 0.15;
        if (b.k === 79 && face === '+u') {
          // gm-L5: preserve the island, replace its end directory with the flower front.
          furnish(u, () => {
            const S = {fr:{pu:350,pv:Ly.mid-3,au:0,av:1,du:-1,dv:0}};
            floralIsland(S);
            // #202: the island end is the potted-plant stall; MAYO is across the G13–G14 crossing (#203).
            sg('화분  ·  꽃',350.041,Ly.mid,FL+2.543,1.479,.316,'+u',{bg:'#31483b',fg:'#fff4d9',pxPerM:186});
          });
        } else if (b.k === 67 && face === '+u') {
          // #182/#183/#185: the plaza's west side is the clock and painting stall; canvases and
          // wall clocks face the G11 mouth across the crossing.
          furnish(u, () => {
            pictureWall(u,Ly);
            sg('시계 · 그림', u + .151, Ly.mid, FL + 2.668, 1.4, 0.3, '+u', { bg: '#242526', fg: '#fff', pxPerM: 170 });
          });
        } else if (b.k === 3 && face === '-u') {
          // gm-L9: the west-facing end stall has three rails of pastel dresses.
          furnish(u, () => {
            const S = { fr: { pu: u - .328, pv: Ly.mid - 2.7, au: 0, av: 1, du: 1, dv: 0 }, r: 0.4 };
            for (let i = 0; i < 3; i++) clothesRail(S, 0.1 + i * 1.75, 0.02, 1.6, i + 8);
            for (const y of [FL + 0.6, FL + 1.65]) lquadV(S, 0.05, 5.35, 0.09, y, y + 0.75, { tex: 'gt_clothes', color: 0xf3d9e6 });
          });
        } else if ((b.k + (face === '-u' ? 0 : 1)) % 2) {
          guideBoards.push({ u, dir: Math.sign(off), v: Ly.mid, face, w: 6.0, sec: sec.name }); // 매장 안내도 (drawn plan), placed at the end
        } else {
          furnish(u, () => {
          const [x, z] = P(u + off * 1.1, Ly.mid); K.box({ x, z, y: FL + 0.6, w: 0.12, d: 2.6, h: 2.0, rotY: ROT, mat: { tex: 'emit', color: 0xffffff }, solid: false });
          sg(['GOTO MALL', '강남터미널 지하쇼핑센터'], u + off * 1.6, Ly.mid, FL + 1.6, 2.4, 1.0, face, { bg: '#f7f3ec', fg: '#2a2a2a', sub: '600여 개 매장 · 상가 10:00~22:00 · 통로 24시간' });
          });
        }
      }
    }
    // column grid on the line fronts (free-standing in halls)
    for(const {index,v,cv,inward,retail,crossing} of b.columns){
      if (retail && !crossing) {
        // gm-L1: the 0.8m structure remains inside the partition. Only a 0.36m
        // white pilaster appears at the aisle, 5cm proud of the storefront.
        bx(ua - 0.4, ua + 0.4, cv - 0.4, cv + 0.4, FL, CY - FL, 0xf1efea, { skip: ['bottom', 'top'] });
        bx(ua - 0.18, ua + 0.18, Math.min(v - inward * 0.05, v + inward * 0.1), Math.max(v - inward * 0.05, v + inward * 0.1), FL, CY - FL, 0xe8e5de, { skip: ['bottom', 'top'] });
      } else {
        bx(ua - 0.40, ua + 0.40, cv - 0.40, cv + 0.40, FL, CY - FL, M.col, { skip: ['bottom', 'top'] });
        bx(ua - 0.41, ua + 0.41, cv - 0.41, cv + 0.41, FL, 0.14, M.darkStone, { solid: false });
        furnish(ua,()=>dressPier(ua,cv,retail?AY-FL:CY-FL));
        if (b.k === 68 && index === 0) furnish(ua, () => {
          sg(['고투몰', '안전하게 이용해요'], ua, cv + 0.42, FL + 2.04, 0.59, 0.88, '+v', { bg: '#a8cbd1', fg: '#486275', pxPerM: 160 });
          sg(['이용 안내', '통행로를 비워 주세요'], ua, cv + 0.425, FL + 1.44, 0.50, 0.28, '+v', { bg: '#f8f7f1', fg: '#4d534d', pxPerM: 170 });
        });
      }
    }
    // Preserve the original per-bay random sequence for both crowds regardless
    // of which aisle is visited first. Each crowd shares its nearby shop batch.
    if (![67,68].includes(b.k)) {
      const crowdRand = K.rand(7000 + b.k), base = GRID0 + b.k * GRID, middle = base + GRID / 2;
      for (const [c0, c1, side] of [[Ly.fA, Ly.fB, 'N'], [Ly.fC, Ly.fD, 'S']]) {
        const row = aisleGroup(middle, side === 'N' ? -1 : 1), cm = (c0+c1)/2;
        row.u0 = Math.min(row.u0, base); row.u1 = Math.max(row.u1, base + GRID);
        row.v0 = Math.min(row.v0, c0); row.v1 = Math.max(row.v1, c1);
        row.front0 = Math.min(row.front0, c0); row.front1 = Math.max(row.front1, c1);
        const quiet = side === 'N' && middle > -285 && middle < -240;
        const retailCrowd = ['west', 'center', 'east'].includes(sec.key);
        const n = retailCrowd ? (quiet ? 4 : (middle > -290 && middle < -190 ? 7 : 6) + (crowdRand() * 3 | 0)) : 3 + (crowdRand() * 3 | 0);
        for (let i = 0; i < n; i++) {
          const cluster = Math.floor(i / 4), rackSide = (b.k + cluster) % 2 ? 1 : -1;
          const u = base + .55 + cluster * 3.49 + (i % 4) * .831 + crowdRand() * .133;
          const browse = i % 4 < 2;
          const v = cm + (browse ? rackSide * ((c1 - c0) / 2 - 0.85) : (i % 4 === 2 ? -1 : 1) * (0.4 + crowdRand() * 1.0));
          const spot = !blocked(u,v-.3,v+.3) && reserveSpot(u,v,c0,c1);
          if (spot) {
            const facing = browse ? FACE[rackSide > 0 ? '+v' : '-v'] : FACE[i % 3 ? '+u' : '-u'];
            row.jobs.push(() => shopper(spot[0], spot[1], b.k * 11 + i, facing));
          }
        }
      }
    }
    furnish(b.uc, () => {
    if ([67,68].includes(b.k)) return; // one continuous user-photo plaza ceiling below
    // L3 moves the shop opening, not the photographed sign/light sequence.
    const ua = GRID0 + b.k * GRID, ub = ua + GRID, ceilingU = (ua + ub) / 2;
    if (sec.key === 'l9' && ceilingU > -1.8 && ceilingU < 32) return;
    // 01/19: warm grey soffit, one closed white oval per three bays, downlights in between.
    for (const [c0, c1, side] of [[Ly.fA, Ly.fB, 'N'], [Ly.fC, Ly.fD, 'S']]) {
      const cm = (c0 + c1) / 2;
      const hall = ['l3', 'l9'].includes(sec.key), end = ['wplaza', 'eplaza'].includes(sec.key);
      if (!hall) {
        const ovals = end ? [] : aisleLenses(b,side,ceilingU,cm);
        K.hpoly(end ? M.ceil : 'gt_soffit', R(ua, c0, ub, c1), AY, false, ovals.map(o => ellipse(...o)));
        if (end) panelCove(ceilingU, cm, 6.4, 3.1, AY);
        else if (ovals.length) for (const o of ovals) ovalCove(...o);
        else for (const u of [ua + 1.4, ua + 4.2, ua + 7.0]) downlight(u, cm);
        for (let u = ua + 0.7; u < ub - 0.2; u += 1.5) for (const v of [c0 + 0.65, c1 - 0.65]) downlight(u, v, AY, false);
        fq('gt_promenade',ua,c0,ub,c1,FL+.004);
        // The 2026 walk shows a centred guide in BOTH parallel aisles.
        aisleGuide(b,side,ua,ub);
        if (side === 'N' && [55, 60].includes(b.k)) sg(['교환·환불·카드결제를 거부하지 않습니다', '고투몰에서 즐거운 쇼핑 하세요'], ceilingU + 1.4, cm, FL + 2.79, 4.6, 0.32, '-u', { bg: '#f8f4ed', fg: '#992e3a', pxPerM: 100 });
        if (b.k % 4 === 0 || sec.key === 'center' && b.k % 4 === 2) exitPictogram(ua + 0.8, cm, FL + 2.7, '-u');
        const overPinkPanel = side === 'N' && PINK_CEILING_PANELS.some(u => Math.abs(u-(ua+1.8)) < 3.25);
        if (ceilingU < 240 && !overPinkPanel && !(side === 'S' && [2, 3].includes(b.k))) {
          const u = ua + 1.8;
          bx(u - 0.015, u + 0.015, cm - 0.015, cm + 0.015, AY - 0.15, 0.15, 0x77736e, { solid: false });
          sg('✦', u, cm, AY - 0.43, 0.30, 0.60, '+u', { rotY: FACE['+u'] + 0.28, bg: '#a02030', fg: '#f2c230', twoSided: true, pxPerM: 180 });
        }
        if (side === 'S' && b.k === 20) sg('교환·환불·카드결제를 거부하지 않습니다', -143, cm, FL + 2.78, 4.3, 0.26, '-u', { bg: '#fff0f2', fg: '#a33445', twoSided: true, pxPerM: 150 });
        if (b.k % 2 === 0) {
          const vu = ceilingU + 2.3, vv = c0 + 0.85;
          recessed('gt_cone_vent',vu,vv,AY-.012,.254);
        }
        if (b.k % 8 === 1) {
          const [x, z] = P(ceilingU, c0 + 0.45);
          K.cyl({ x, z, y: AY - 0.08, r: 0.13, h: 0.08, seg: 10, mat: 0xe5e5df, solid: false });
          K.dome({ x, z, y: AY - 0.13, rx: 0.105, ry: 0.105, rz: 0.105, mat: 0x353c3e, seg: 10, rings: 3 });
        }
      } else {
        if(b.k===26&&side==='S')continue;
        hallCoffer(ceilingU, cm, GRID - 0.4, c1 - c0 - 0.5);
        for (const u of [ua + 1.4, ua + 4.2, ua + 7]) downlight(u, cm, CY - 0.10);
      }
    }
    if (!b.central) { // hall / passage ceiling panels
      if (['l3', 'l9'].includes(sec.key)) hallCoffer(ceilingU, Ly.mid, GRID - 0.4, Ly.fC - Ly.fB - 0.5);
      else for (let v = Ly.fB + 1.2; v < Ly.fC - 0.8; v += 2.7) panelCove(ceilingU, v, 5.6, 1.8);
    }
    });
    if (b.passage && b.k !== 67) { // user plaza has its own columns/totem, no bench island
      K.zone({ name: `가로통로 ${++passN}`, floor: 'B1', sub: '북측 ↔ 남측 통로 · 벤치·화분', poly: R(ua, Ly.fB, ub, Ly.fC), y0: FL - 0.5, y1: CY, priority: 3 });
      furnish(b.uc, () => {
      for (const vv of [Ly.mid - 1.2, Ly.mid + 1.2]) { bx(b.uc - 1.4, b.uc + 1.4, vv - 0.25, vv + 0.25, FL, 0.45, M.wood); }
      bx(b.uc - 0.6, b.uc + 0.6, Ly.mid - 0.6, Ly.mid + 0.6, FL, 0.7, 0x8c8277, { top: 'grass' });
      const [tx0, tz0] = P(b.uc, Ly.mid); K.tree(tx0, tz0, { y: FL + 0.7, h: 2.3, kind: 'zelkova' });
      });
    }
  }

  // gm-T1: close shoppers at filmed browsing positions, separate from the walking
  // clusters above. All belong to the same nearby lazy detail rooms as their stock.
  for (const [u, aisle, seed, dir] of [[-208,'N',301,-1], [250,'N',311,-1], [182,'N',321,-1], [-145,'N',331,-1], [-110,'S',341,1], [151,'S',351,1], [-113,'N',361,-1], [-151,'S',371,1], [320,'S',381,1]]) {
    const L = lay(u), [low,high]=aisle==='N'?[L.fA,L.fB]:[L.fC,L.fD];
    for(let i=0;i<4;i++) {
      const side=i<2?1:-1, uu=u+dir*(i%2?2.6:1.35),vv=(low+high)/2+side*(i%2?1:1.65);
      const pos=!blocked(uu,vv-.3,vv+.3)&&reserveSpot(uu,vv,low,high);
      if(pos)furnish(u,()=>shopper(pos[0],pos[1],seed+i,i%2?FACE[i<2?'+u':'-u']:FACE[side>0?'+v':'-v']));
    }
  }
  furnish(201, () => {
    // NEW-1: fourteen distant shoppers, with an open foreground to the three ceiling panels.
    for (let i = 0; i < 14; i++) {
      const u = (i<2?198.94:198.4) + Math.floor(i / 2) * 1.53, L = lay(u), cm = (L.fC + L.fD) / 2;
      const side = i % 2 ? 1 : -1, browse = i % 4 < 2, v = cm + side * (browse ? 1.65 : 0.5 + (i % 3) * 0.36);
      shopper(u, v, 1900 + i, browse ? FACE[side > 0 ? '+v' : '-v'] : FACE[i % 3 ? '+u' : '-u']);
    }
  });
  furnish(-308, () => {
    // gm-T1 / _445: three women with totes ahead-left, walking toward the toilet sign.
    for (const [i, [u, v]] of [[-307.93, 7.0], [-308.55, 7.54], [-309.04, 6.82]].entries()) shopper(u, v, 420 + i * 3, FACE['-u']);
  });
  furnish(-296, () => {
    for (const u of [-299, -296, -293]) {
      bx(u - 0.015, u + 0.015, 6.15, 6.18, AY - 0.15, 0.15, 0x77736e, { solid: false });
      sg('✦', u, 6.16, AY - 0.43, 0.30, 0.60, '-v', { rotY: FACE['-v'] + 0.28, bg: '#a02030', fg: '#f2c230', twoSided: true, pxPerM: 180 });
    }
  });

  // Continuous hall detours use the preserved W3/W9 edges and avoid the benches.
  furnish(-105, () => {
    // gm-C4/_680: merchandise wraps the south-east corner of the B/C island.
    // The long side already has its own row. Wrap the corner with a
    // single short rack, leaving the crossing and clustered shoppers clear.
    const corner = { fr: { pu: -101.65, pv: 2.9, au: 0, av: 1, du: -1, dv: 0 } };
    clothesRail(corner, .06, 0, .764, 9);
    bx(-102.4, -102.0, 2.4, 2.8, FL, 2.65, 0xe8e5de, { solid: false });
    sg('9,900', -102.2, 2.83, FL + 2.0, 0.8, 0.5, '+v', { bg: '#f2d04a', fg: '#a82d33', pxPerM: 170 });
  });
  const hallGuide = (key, side, bends) => {
    const group=bays.filter(b=>b.sec.key===key),start=group[0].k,end=group.at(-1).k+1;
    tactilePath([[GRID0+start*GRID,seamV(start,side)],...bends,[GRID0+end*GRID,seamV(end,side)]]);
  };
  furnish(-85, () => {
    hallGuide('l3', 'N', [[-85.75,-12.15],[-82.76,-12.15],[-70.38,-7.45]]);
    hallGuide('l3', 'S', [[-87,8.02],[-81,8.68]]);
  });
  furnish(12, () => {
    hallGuide('l9', 'N', [[-5.82,-7.54],[-3.5,-10.4],[-1.2,-11.67],[3.65,-11.66],[23.9,-7.47],[25.64,-7.47]]);
    hallGuide('l9', 'S', [[0.5,3.2],[7.65,3.78],[9.33,4.76],[11.5,5.04], [23.5, 8], [27.8, 10.1], [29.75, 9.5], [31.25, 7.75]]);
  });

  // gm-D4: thin bars only at crossings, not a repeated sign every third shop bay.
  const destE = u => u < -102 ? ['3·7·9호선 고속터미널역 →', '신세계백화점 · 센트럴시티 · G7'] : u < -3 ? ['9호선 · 경부선 터미널 →', 'EAST ZONE · 1번 출구'] : u < 300 ? ['EAST ZONE · 동편 푸드코트 →', '잠원로 · G13 · G15'] : ['동편 푸드코트 · 화장실 →', '반포역 방면 연결통로'];
  const destW = u => u > 40 ? ['← 3·7·9호선 고속터미널역', '경부선 터미널 · 신세계백화점'] : u > -68 ? ['← 3호선 · 센트럴시티', 'WEST ZONE · 8-1번 출구'] : u > -300 ? ['← 서편 푸드코트 · 화장실', 'WEST ZONE · G2 · G4'] : ['← 서편 푸드코트', '요거트월드 G-012 · 화장실'];
  for (const b of bays) {
    if (!b.passage || b.k === 12 || b.uc >= 240) continue;
    furnish(b.uc, () => {
    const Ly = b.L; const zoneTag = b.sec.key === 'west' || b.sec.key === 'wplaza' ? 'WEST ZONE' : b.sec.key === 'east' || b.sec.key === 'eplaza' ? 'EAST ZONE' : '고속터미널역';
    for (const [c0, c1] of [[Ly.fA, Ly.fB], [Ly.fC, Ly.fD]]) {
      const cm = (c0 + c1) / 2; const u = b.uc;
      if (b.k === 62 && c0 === Ly.fC) continue; // gm-C6/D4: rL_1520 shows the three panels without a G13 bar
      if (blocked(u, cm - 1.6, cm + 1.6) || Math.abs(u + 1.8) < 4) continue;
      const [x, z] = P(u, cm);
      K.box({ x, z, y: FL + 2.56, w: 0.07, d: 5.0, h: 0.35, rotY: ROT, mat: 0x1b2233, solid: false, skip: [] });
      for (const vv of [cm - 2.1, cm + 2.1]) { const [rx, rz] = P(u, vv); K.box({ x: rx, z: rz, y: FL + 2.91, w: 0.025, d: 0.025, h: 0.34, rotY: ROT, mat: 0x777777, solid: false }); }
      const e = destE(u), w = destW(u);
      sg(e[0].replace('EAST ZONE · ', ''), u - 0.045, cm, FL + 2.76, 4.3, 0.16, '-u', { bg: null, fg: '#ffffff', sub: e[1].replace('EAST ZONE · ', ''), pxPerM: 190 });
      sg(w[0], u + 0.045, cm, FL + 2.76, 4.3, 0.16, '+u', { bg: null, fg: '#ffffff', sub: w[1].replace('WEST ZONE · ', ''), pxPerM: 190 });
      for (const face of ['-u', '+u']) sg(u < -102 ? 'G5' : u < 150 ? 'G9' : 'G13', u + (face === '+u' ? 0.048 : -0.048), cm + 2.25, FL + 2.74, 0.30, 0.22, face, { bg: '#3a7bd5', fg: '#fff', pxPerM: 190 });
    }
    });
  }

  // rLMagJuViqo_170: facing west, south is left (G5), north right (G6).
  // The existing cross-passage provides the relative layout; exact chainage is unknown.
  furnish(-211.8, () => {
    const u = -211.8, L = lay(u), v = (L.fA + L.fB) / 2, y = FL + 2.8;
    bx(u - 0.07, u + 0.07, v - 2.85, v + 2.85, y - 0.175, 0.35, 0x1b2233, { solid: false });
    for (const dv of [-2.4, 2.4]) bx(u - 0.015, u + 0.015, v + dv - 0.015, v + dv + 0.015, y + 0.175, 0.275, 0x666a6c, { solid: false });
    for (const dv of [-1.35, 1.35]) bx(u - 0.17, u + 0.18, v + dv - 0.175, v + dv + 0.175, FL + 2.25, 0.35, 0x9a9c9e, { solid: false });
    // For the +u-facing panel the reader's left is +v.
    const label = (text, dv, w, bg = null, fg = '#ffffff') => sg(text, u + 0.085, v + dv, y, w, 0.16, '+u', { bg, fg, pxPerM: 200 });
    label('←', 2.60, 0.33); label('G5', 2.22, 0.33, '#4d92d3');
    sg(['출구  고속버스터미널', '(호남선)'], u + 0.085, v + 1.40, y, 1.22, 0.23, '+u', { bg: null, fg: '#ffffff', pxPerM: 200 });
    label('↑', 0.60, 0.32); label('G1~G4', 0.01, 0.75, '#4d92d3');
    // Yellow station pictogram: merged geometry, with two dark windows and wheels.
    vq(0xf0db6c, u + 0.09, v - 0.74, u + 0.09, v - 0.43, y - 0.18, y + 0.18, '+u');
    for (const dv of [-0.65, -0.51]) vq(0x28334b, u + 0.096, v + dv - 0.045, u + 0.096, v + dv + 0.045, y + 0.005, y + 0.105, '+u');
    for (const dv of [-0.65, -0.51]) vq(0x28334b, u + 0.098, v + dv - 0.035, u + 0.098, v + dv + 0.035, y - 0.12, y - 0.06, '+u');
    label('신반포역', -1.25, 0.86); label('출구', -1.92, 0.34); label('G6', -2.30, 0.33, '#4d92d3'); label('→', -2.64, 0.30);
    sg('← G6 · 신반포역     G1~G4 ↓     호남선 · G5 →', u - 0.085, v, y, 5.3, 0.17, '-u', { bg: '#1b2233', fg: '#fff', pxPerM: 190 });
  });

  // zone banners at the WEST / EAST ZONE thresholds (both corridors)
  for (const [u, face, title, sub, col] of [[-101.4, '+u', '서편광장', '서편 통로 · 상점 · 휴게공간', '#1d6fb8'], [41.4, '-u', '동편광장', '여성의류 · 신발 · 가방 · 액세서리 · 양말', '#3da64a']]) {
    const Ly = lay(u);
    furnish(u, () => {
    for (const cm of [(Ly.fA + Ly.fB) / 2, (Ly.fC + Ly.fD) / 2]) {
      const [x, z] = P(u, cm); K.box({ x, z, y: FL + 2.6, w: 0.08, d: 5.1, h: 0.35, rotY: ROT, mat: 0x1b2233, solid: false, skip: [] });
      for (const f of [face, face === '+u' ? '-u' : '+u']) sg(title, u + (f === '+u' ? 0.05 : -0.05), cm, FL + 2.78, 4.7, 0.19, f, { bg: '#1b2233', fg: '#fff', sub, pxPerM: 180 });
    }
    });
  }
  // corridor / section zones (map + HUD)
  const SECT = [
    { u0: -320.8, u1: -102.2, name: '고투몰 WEST ZONE', short: 'WEST ZONE', sub: '서편 통로 · 상점 · 휴게공간' },
    { u0: -102.2, u1: -68.6, name: '3호선 고속터미널역 개찰구 (G7)', short: '3호선 홀', sub: '3호선 · 7호선 환승 · 신세계 연결' },
    { u0: -68.6, u1: -10.07, name: '고투몰 중앙', short: '중앙', sub: '화장품 · 렌즈 · 카페 · 8·8-2번 출구' },
    { u0: -10.07, u1: 40.6, name: '9호선 고속터미널역 개찰구', short: '9호선 홀', sub: '9호선 · 식물 휴게공간 · 1번 출구' },
    { u0: 40.6, u1: 359.6, name: '고투몰 EAST ZONE', short: 'EAST ZONE', sub: '여성의류 · 신발 · 가방 · 액세서리' },
    { u0: 359.6, u1: 368.3, name: '고투몰 동편 휴게', short: '동편', sub: '동편 푸드코트 방면' },
  ];
  function numRange(line,u0,u1) {
    const units=new Set();
    for(const shop of shops){
      if(shop.line!==line || shop.uc<u0 || shop.uc>=u1)continue;
      // Use the plates on the current frontages, including shared units like D-069·070.
      for(const number of shop.num?.match(/\d+/g)??[])units.add(Number(number));
    }
    const runs=[];
    for(const n of [...units].sort((a,b)=>a-b)){
      const last=runs.at(-1);
      if(last && n===last[1]+1)last[1]=n;
      else runs.push([n,n]);
    }
    const label=n=>line+'-'+String(n).padStart(3,'0');
    return runs.map(([a,b])=>a===b?label(a):label(a)+'~'+label(b)).join(' · ');
  }
  for (const s of SECT) {
    const Ls = lay((s.u0 + s.u1) / 2);
    K.zone({ name: s.name, floor: 'B1', sub: s.sub, poly: R(s.u0, Ls.n - 0.3, s.u1, Ls.s + 0.3), y0: FL - 0.5, y1: CY, priority: 1 });
    // corridor segments (~40 m) named with the store-number ranges on both sides — the map's wayfinding layer
    const nseg = Math.max(1, Math.round((s.u1 - s.u0) / 42)), step = (s.u1 - s.u0) / nseg;
    for (let i = 0; i < nseg; i++) {
      const u0 = s.u0 + i * step, u1 = u0 + step, Lq = lay((u0 + u1) / 2), part = nseg > 1 ? ` ${i + 1}구간` : '';
      for (const [c0, c1, side, l1, l2] of [[Lq.fA, Lq.fB, '북측 통로', 'A', 'B'], [Lq.fC, Lq.fD, '남측 통로', 'C', 'D']]) {
        const rg = [numRange(l1, u0, u1), numRange(l2, u0, u1)].filter(Boolean).join(' · ');
        K.zone({ name: `${s.short} ${side}${part}`, floor: 'B1', sub: rg || s.sub, poly: R(u0, c0, u1, c1), y0: FL - 0.5, y1: CY, priority: 2 });
      }
    }
  }
  { const Lp0 = lay(-308); K.zone({ name: '서편 휴게광장', floor: 'B1', sub: '화강석 벤치 · 유리 기둥 · G2 출구', poly: R(-320.8, Lp0.fB - 1.2, -296, Lp0.fC + 1.2), y0: FL - 0.5, y1: CY, priority: 2 }); }
  K.zone({ name: '강남터미널 지하도상가 (고투몰)', floor: 'B1', sub: '점포 약 620개 · 10:00~22:00 · 통로 24시간', poly: band, y0: FL - 0.5, y1: CY + 0.2, priority: 0 });

  // ---------- halls: 3호선 / 9호선 ----------
  // The polished hall finish follows the OSM boundary and retains both station wells.
  for (const [a, b, well] of [[-102.2, -68.6, holeW3], [-10.07, 40.6, holeW9]]) {
    let clipped = bandUV;
    for (const [edge, greater] of [[a, true], [b, false]]) {
      const next = [];
      for (let i = 0; i < clipped.length; i++) {
        const p = clipped[i], q = clipped[(i + 1) % clipped.length];
        const pin = greater ? p[0] >= edge : p[0] <= edge, qin = greater ? q[0] >= edge : q[0] <= edge;
        if (pin) next.push(p);
        if (pin !== qin) next.push([edge, p[1] + (q[1] - p[1]) * (edge - p[0]) / (q[0] - p[0])]);
      }
      clipped = next;
    }
    K.hpoly('gt_promenade', ptsXZ(clipped), FL + 0.003, true, [well]);
  }
  { // 23/35: small marble entrance hall south of the station gates, clear of W3 and J1.
    const column = ellipse(-74.6, 4.9, 0.48, 0.48, 8);
    K.prism(column, FL, CY, { mat: 0xc0c3be });
    K.hpoly({ tex: 'marble', color: 0xe1dfd6, scale: [2.4, 2.4] }, R(-78, -1.8, -68.8, 11.8), FL + 0.02);
    furnish(-74, () => {
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, [x, z] = P(-74.6 + Math.cos(a) * 0.485, 4.9 + Math.sin(a) * 0.485);
        K.box({ x, z, y: FL + 0.16, w: 0.022, d: 0.022, h: 3.55, mat: 0x909993, solid: false });
      }
      for (const v of [4.9, -0.3]) {
        const ring = R(-76.55, v - 1.95, -72.65, v + 1.95);
        K.prism(ring, CY - 0.22, CY - 0.12, { mat: 0x8e938e, holes: [R(-75.15, v - 0.55, -74.05, v + 0.55)], solid: false });
        for (let u = -76.42; u < -72.78; u += 0.20) for (let vv = v - 1.82; vv < v + 1.82; vv += 0.20) {
          if (Math.abs(u + 74.6) < 0.63 && Math.abs(vv - v) < 0.63) continue;
          fq(M.led, u, vv, u + 0.075, vv + 0.075, CY - 0.225, false);
        }
      }
      fq(0xd4b56c, -76.8, 7.3, -68.9, 7.6, FL + 0.026);
      for (const v of [7.34, 7.41, 7.48, 7.55]) fq(0xead28c, -76.8, v, -68.9, v + 0.018, FL + 0.028);
      sg('나가는 곳  ↑', -77.0, 5.7, FL + 2.65, 2.1, 0.32, '+u', { bg: '#f0cc24', fg: '#292c27' });
    });
  }
  furnish(-85, () => { // ticket machines along the north wall west of the 3호선 gates
    const [tx,tz]=P(-97.65,vN(-97.65)+.569);
    metro.fareKiosks(tx,tz,FL,ROT);
    { const [x, z] = P(-70.2, 0.2); K.box({ x, z, y: -3.05, w: 0.12, d: 3.6, h: 0.8, rotY: ROT, mat: 0xffffff, solid: false, skip: [] }); }
    sg('고속터미널', -70.27, 0.2, -2.62, 3.4, 0.62, '-u', { bg: '#ffffff', fg: '#1b1b1b', sub: '3호선 · 고속터미널역 · 339' });
    vq({ tex: 'emit', color: LINE[3] }, -70.27, 1.9, -70.27, -1.5, -3.04, -2.96, '-u');
    sg('3호선 · 7호선 환승', -70.13, 0.2, -2.62, 3.4, 0.62, '+u', { bg: LINE[3], fg: '#fff', sub: '개찰구 ← · 8-1번 출구 · 신세계백화점 연결' });
    restIsland();
    safetyPier(bays[27].ua,bays[27].L.fC-.22);
    // floor arrows toward the gates
    for (const u of [-95, -67]) { const [x, z] = P(u, -9.5); K.floorText(u < -80 ? '3호선 →' : '← 3호선', { x, z, y: FL + 0.01, w: 2.6, h: 0.8, rotY: ROT - Math.PI / 2, bg: '#ebe5d9', fg: LINE[3] }); }
  });
  { // 9호선 hall: lockers, planted rest area, station sign
    for (const [u, v] of [[9.5, 3.5], [20.5, 11.3]]) bx(u - 0.4, u + 0.4, v - 0.4, v + 0.4, FL, CY - FL, 0xf0eeea, { skip: ['bottom', 'top'] });
    const plazaUnits = [
      { a: 1, b: 7, depth: 1.5, name: 'EDIYA COFFEE', bg: '#153778', type: 'cafe' },
      { a: 7.2, b: 12, depth: 0.72, name: '김밥 · 분식', bg: '#573d31', type: 'food', menu: ['김밥 · 떡볶이', '어묵 · 만두'] },
      { a: 12.2, b: 17, depth: 0.72, name: '국수 · 만두', bg: '#6a4935', type: 'food', menu: ['칼국수 · 만두', '비빔국수'] },
      { a: 17.2, b: 21.5, depth: 0.72, name: '화장품', bg: '#343038', type: 'cosme' },
      { a: 21.7, b: 26.5, depth: 1.5, name: '휴대폰 액세서리', bg: '#283642', type: 'phone' },
    ];
    for (const { a, b, depth, name } of plazaUnits) {
      const back = Math.min(vS(a), vS(b)) - 0.16;
      K.zone({ name, floor: 'B1', sub: '중앙광장 상점', poly: R(a, back - depth, b, back), y0: FL - 0.5, y1: CY, priority: 5 });
    }
    // The documented pale planted seating is near the line 9 gallery. The dark granite seats belong to the west lounge.
    const arcPoly = (u, v, rx, rz, a0, a1, n = 20) => Array.from({ length: n + 1 }, (_, i) => {
      const a = a0 + (a1 - a0) * i / n; return P(u + Math.cos(a) * rx, v + Math.sin(a) * rz);
    });
    const ringPoly = (u, v, rx0, rz0, rx1, rz1, a0, a1, n = 16) =>
      [...arcPoly(u, v, rx1, rz1, a0, a1, n), ...arcPoly(u, v, rx0, rz0, a1, a0, n)];
    const pondOuter=arcPoly(16.1,10.15,3.55,1.2,0,Math.PI*2,36);
    const pondInner=arcPoly(16.1,10.15,3.38,1.02,0,Math.PI*2,36);
    const invisible={top:false,bottom:false,side:false};
    // Keep the walkway, seat edge and water feature stable before the visible fixtures stream.
    K.prism(pondOuter,FL,FL+.82,{...invisible,holes:[pondInner]});
    K.prism(ringPoly(16.1,10.15,3.53,1.18,4.15,1.82,Math.PI,Math.PI*2,24),FL+.12,FL+.45,invisible);
    K.prism(R(7.54,4.76,8.06,5.45),FL,FL+.91,{...invisible,walkTop:false});
    furnish(12, () => {
    const u0 = 31.5, v = vN(u0 + 2) + 0.14; bx(u0, u0 + 4.8, v, v + 0.6, FL, 2.1, { tex: 'gt_locker' }, { top: 0x7d858e });
    sg('물품보관함', u0 + 2.4, v + 0.62, -3.6, 2.4, 0.4, '+v', { bg: '#24282e', fg: '#fff' });
    // White curved planter rim, dark water and irregular pale rocks, thick trailing ivy (03).
    K.hpoly({tex:'water',color:0x35443c},pondInner,FL+.67);
    K.prism(ringPoly(16.1,10.15,3.98,1.66,4.01,1.69,Math.PI,Math.PI*2,24),FL+.068,FL+.083,
      {mat:{tex:'emit',color:0xffcd78},solid:false});
    placeGardenFixture(K,'seat',P,ROT,FL);
    placeGardenFixture(K,'planting',P,ROT,FL);
    for (let j = 0; j < 10; j++) {
      const a = Math.PI + 0.2 + j * (Math.PI - 0.4) / 9;
      const [x, z] = P(16.1 + Math.cos(a) * 3.86, 10.15 + Math.sin(a) * 1.53);
      K.person(x, FL, z, { sit: true, h: 1.62 + .036*(j%5), rotY: FACE['+v'] + Math.atan2(Math.cos(a), Math.sin(a)), shirt: [0x7b3544, 0xc2bba3, 0x4c596a, 0x8b8b88][j % 4] });
    }
    // Small orange curved information desk and black GOTOMALL portal seen in 03/04.
    K.prism(ringPoly(-0.15, 10.4, 0.65, 0.5, 1.90, 1.02, Math.PI, Math.PI * 2, 18), FL, FL + 1.0, { mat: 0xe87a1c });
    K.prism(ringPoly(-0.15, 10.4, 0.61, 0.46, 1.97, 1.08, Math.PI, Math.PI * 2, 18), FL + 1.0, FL + 1.06, { mat: 0xcb793b });
    sg('안내', -0.15, 9.33, FL + 0.66, 0.88, 0.3, '-v', { bg: null, fg: '#ffffff' });
    bx(-0.8, -0.2, 9.72, 10.12, FL + 1.06, 0.025, 0x32383b, { solid: false });
    bx(-0.8, -0.2, 9.99, 10.04, FL + 1.085, 0.34, 0x313940, { solid: false });
    const [ix, iz] = P(-0.15, 10.7); K.person(ix, FL, iz, { shirt: 0xb22e36, pants: 0x252933 });
    sg('쓰레기를 버리지 마세요', 1.0, 10.0, FL + 1.25, 0.46, 0.36, '-v', { bg: '#f9f8ef', fg: '#b93436', pxPerM: 150 });
    // gm-D5 / rLMagJuViqo_860: straight grey transverse beams in front of flush white panels.
    const plazaCeil = FL + 2.66, beamBottom = FL + 2.405; // cove face stays at 2.40 m clearance
    receptionCeil(plazaCeil);
    for (const edge of [2.8, 12]) vq(0xd3d1cb, -2, edge, 26.5, edge, plazaCeil, CY, edge === 2.8 ? '-v' : '+v');
    for (const edge of [-2, 26.5]) vq(0xd3d1cb, edge, 2.8, edge, 12, plazaCeil, CY, edge < 0 ? '-u' : '+u');
    for (const u of [13.6, 20.8]) foodAC(u, 8.1, plazaCeil);
    for (const edge of [2.8, 11.98]) {
      bx(-2, 26.5,edge-.027,edge+.027,plazaCeil-.041,.1,0x60605b, {solid:false});
      fq(M.led,-1.98,edge-.019,26.47,edge+.019,plazaCeil-.044,false);
    }
    for (const u of [8.0, 10.5]) {
      bx(u - 0.36, u + 0.36, 2.8, 12.0, beamBottom, 0.60, 0x5a5c5e, { solid: false, skip: ['top'] });
      for (const du of [-0.24, 0.24]) fq({ tex: 'emit', color: 0xf6f8fa }, u + du - 0.045, 2.95, u + du + 0.045, 11.85, beamBottom - 0.005, false);
    }
    // The screen stands on the north-west edge of the planted bench, left in the east-facing _860 view.
    bx(11.5, 12.1, 4.95, 5.85, FL, 0.12, 0x202326, { solid: false });
    bx(11.76, 11.94, 4.95, 5.85, FL + 0.12, 1.78, 0x171a1e, { solid: false });
    vq({ tex: 'emit', color: 0xdce6e8 }, 11.748, 5.04, 11.748, 5.76, FL + 0.38, FL + 1.72, '-u');
    sg(['고투몰', '매장 안내'], 11.736, 5.4, FL + 1.48, 0.64, 0.25, '-u', { bg: '#1b2233', fg: '#ffffff', pxPerM: 170 });
    for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++)
      vq({ tex: 'emit', color: [0x3769a1, 0x499679, 0xb6904d][i] }, 11.731, 5.10 + i * 0.19, 11.731, 5.24 + i * 0.19, FL + 0.52 + j * 0.13, FL + 0.60 + j * 0.13, '-u');
    for (const [u, v] of [[9.5, 3.5], [20.5, 11.3]]) {
      sg('●', u - 0.412, v, FL + 1.8, 0.28, 0.28, '-u', { bg: null, fg: '#2d76bc', pxPerM: 180 });
      sg('안내', u - 0.418, v, FL + 1.8, 0.16, 0.08, '-u', { bg: null, fg: '#ffffff', pxPerM: 220 });
    }
    // The hall sign uses separate white text and blue gate badges as in photo 04.
    bx(-1.85, -1.75, -0.55, 4.75, FL + 2.52, 0.46, 0x20262d, { solid: false });
    sg('고속터미널역', -1.87, 0.13, FL + 2.75, 1.2, 0.32, '-u', { bg: null, fg: '#fff' });
    sg('↑ 고속버스터미널(호남선)', -1.87, 1.68, FL + 2.75, 1.7, 0.28, '-u', { bg: null, fg: '#fff' });
    vq({ tex: 'emit', color: 0xffffff }, -1.895, 2.57, -1.895, 2.75, FL + 2.64, FL + 2.86, '-u');
    vq(0x20262d, -1.90, 2.59, -1.90, 2.73, FL + 2.75, FL + 2.83, '-u');
    for (const vv of [2.6, 2.72]) vq(0x20262d, -1.90, vv - 0.018, -1.90, vv + 0.018, FL + 2.63, FL + 2.68, '-u');
    sg('출구', -1.87, 2.98, FL + 2.75, 0.35, 0.27, '-u', { bg: null, fg: '#fff' });
    for (let i = 0; i < 6; i++) sg('G' + (i + 1), -1.87, 3.3 + i * 0.19, FL + 2.75, 0.17, 0.24, '-u', { bg: '#1d6fb8', fg: '#fff', pxPerM: 180 });
    sg('→', -1.87, 4.52, FL + 2.75, 0.3, 0.3, '-u', { bg: null, fg: '#fff' });
    // 03/05: a busy shallow retail edge behind the benches, rather than a bare station wall.
    // Depth reduces behind the planter so its original rim and the W9 approach are preserved.
    for (const unit of plazaUnits) {
      const { a, b, depth, name, type } = unit, back = Math.min(vS(a), vS(b)) - 0.16, front = back - depth;
      const W = b - a, centre = (a + b) / 2;
      const S = { fr: { pu: a, pv: front, au: 1, av: 0, du: 0, dv: 1 } };
      bx(a, b, front, back, FL + 2.65, CY - FL - 2.65, 0xe7e1d7, { solid: false, skip: ['top'] });
      for (const u of [a, b]) bx(u - 0.025, u + 0.025, front, back, FL, 2.65, 0x8e8980, { solid: false });
      vq({ tex: 'emit', color: type === 'cafe' ? 0xe4cfa9 : 0xf2ede3 }, a + 0.06, back - 0.025, b - 0.06, back - 0.025, FL + 0.4, FL + 2.6, '-v');
      // Keep tenant names visible below the photographed low plaza soffit.
      sg(name, centre, front - 0.035, FL + 2.46, W - 0.18, 0.28, '-v', { bg: unit.bg, fg: '#ffffff', bold: type !== 'cafe' });
      for (let u = a + 0.5; u < b; u += 1.25) downlight(u, front + depth * 0.45, AY, true);
      if (type === 'food') {
        foodMenuFront(S, W, unit);
        bx(a + 0.15, b - 0.65, front + 0.08, back - 0.04, FL, 0.88, 0xf0efea, { top: 0xc6c8c4, solid: false });
        for (let u = a + 0.3; u < b - 0.6; u += 0.65) vq(0xb1b2aa, u, front + 0.06, u + 0.018, front + 0.06, FL + 0.05, FL + 0.81, '-v');
        bx(b - 0.62, b - 0.1, front + 0.15, back - 0.03, FL, 1.9, 0xb9bec4, { solid: false });
      } else if (type === 'cafe') {
        bx(a + 0.18, b - 0.18, front + 0.2, front + 0.75, FL, 0.92, 0xc79b65, { top: 0xf0e7d5, solid: false });
        bx(a + 0.65, a + 1.4, front + 0.35, front + 0.72, FL + 0.92, 0.4, 0x333638, { solid: false });
        sg(['커피 · 라떼 · 음료', '아메리카노'], centre + 0.7, back - 0.06, FL + 1.94, 2.4, 0.58, '-v', { bg: '#242b33', fg: '#fff', bold: false });
        for (let u = a + 1.7; u < b - 0.3; u += 0.22) bx(u, u + 0.09, back - 0.28, back - 0.15, FL + 1.25, 0.2, 0xf6eee1, { solid: false });
        for (const u of [a + 0.65, b - 0.65]) bx(u - 0.25, u + 0.25, front + 0.88, front + 1.14, FL + 0.43, 0.06, 0x745238, { solid: false });
      } else {
        for (let row = 0; row < 4; row++) {
          const yy = FL + 0.55 + row * 0.43;
          bx(a + 0.15, b - 0.15, back - 0.32, back - 0.02, yy, 0.035, 0xf1eee6, { solid: false });
          for (let u = a + 0.3; u < b - 0.2; u += 0.23) bx(u, u + 0.11, back - 0.24, back - 0.08, yy + 0.035, type === 'phone' ? 0.25 : 0.17, fabric[(Math.floor(u * 10) + row) % fabric.length], { solid: false, skip: ['bottom', 's'] });
        }
        if (type === 'cosme') {
          vq({ tex: 'glass', color: 0xd2dad1 }, a + 0.06, front, b - 0.06, front, FL + 0.06, FL + 2.6, '-v');
          for (const u of [a + 0.06, centre, b - 0.06]) bx(u - 0.02, u + 0.02, front - 0.015, front + 0.015, FL, 2.6, 0x393e3c, { solid: false });
          sg('GOTOMALL', centre, front - 0.055, FL + 2.38, 2.9, 0.42, '-v', { bg: '#23262a', fg: '#ffae20' });
        } else bx(a + 0.25, b - 0.25, front + 0.12, front + 0.55, FL, 0.92, 0x373b3d, { top: 'glass', solid: false });
      }
    }
    for (const [u, colour] of [[8, 0x48a9dc], [20, 0xdb88b4]]) {
      bx(u - 0.055, u + 0.055, 11.34, 11.46, FL, 1.9, 0x35393b, { solid: false });
      bx(u - 0.84, u + 0.84, 11.33, 11.47, FL + 1.42, 0.96, 0x252a2d, { solid: false });
      vq({ tex: 'emit', color: colour }, u - 0.8, 11.31, u + 0.8, 11.31, FL + 1.45, FL + 2.35, '-v');
      sg(['고투몰', '9호선 휴게광장 · 매장 안내'], u, 11.28, FL + 1.92, 1.45, 0.53, '-v', { bg: null, fg: '#ffffff', bold: false });
    }
    // _860: a stroller and shoppers at the existing plaza edge.
    // This does not identify the unlabelled video plaza's absolute location.
    placeGardenFixture(K,'stroller',P,ROT,FL);
    // _860: groups stand beside the stroller and the planted seat.
    for (const [i, [u, v]] of [[-0.6, 5.95], [0.7, 7.5], [1.4, 8.2], [2.1, 5.2], [9.4, 6.2], [10.1, 6.7], [11.2, 7.0], [12, 6.4]].entries())
      shopper(u, v, 180 + i, FACE[i % 3 === 0 ? '+v' : i % 2 ? '+u' : '-u']);
    });
    K.zone({ name: '중앙 식물 휴게공간', floor: 'B1', sub: '곡선 화단 · 수경시설 · 벤치', poly: R(11.65, 6.05, 20.55, 11.50), y0: FL - 0.5, y1: CY, priority: 6 });
    K.zone({ name: '9호선 휴게광장', floor: 'B1', sub: '흰 화단 벤치 · 안내', poly: R(-2.2, 3.4, 11.5, 12.0), y0: FL - 0.5, y1: CY, priority: 3 });
    K.zone({ name: '9호선 개찰구 (승차)', floor: 'B1', sub: '9호선 타는 곳 · 급행/일반', poly: pockets[9], y0: FL - 0.5, y1: CY, priority: 4 });
    K.zone({ name: '3호선 개찰구 (승차)', floor: 'B1', sub: '3호선 타는 곳 · 7호선 환승', poly: pockets[3], y0: FL - 0.5, y1: CY, priority: 4 });
    // facility zones (map layer)
    K.zone({ name: '3호선 승강장 가는 곳', floor: 'B1', sub: '계단·에스컬레이터 → B2 승강장', rect: W3, y0: FL - 0.5, y1: CY, priority: 1 });
    K.zone({ name: '9호선 승강장 가는 곳', floor: 'B1', sub: '에스컬레이터 → B4 급행·일반 승강장', rect: W9, y0: FL - 0.5, y1: CY, priority: 1 });
    K.zone({ name: '교통카드 충전 · 발매기', floor: 'B1', sub: '1회용 교통카드 · 3·7호선', poly: R(-100.2, vN(-97) + 0.1, -94.6, vN(-97) + 1.6), y0: FL - 0.5, y1: CY, priority: 4 });
    K.zone({ name: '물품보관함', floor: 'B1', sub: '9호선 개찰구 앞', poly: R(31.3, vN(33.5) + 0.1, 36.5, vN(33.5) + 1.4), y0: FL - 0.5, y1: CY, priority: 4 });
  }

  // ---------- end halls: 서편 푸드코트 (bulge) and 동편 푸드코트 ----------
  // One group per product and worktop. Load the close-up mesh only when the
  // player approaches its service side, independent of the hall's furniture.
  function presentMeals(loc,name,shape,positions){
    if (!positions.length) return;
    // One rigid instanced mesh per dish, with a separate vertical
    // offset for each level tray along the sloping concourse.
    const ground=relief(positions[0][0],positions[0][2]);
    for(const p of positions)p[1]+=relief(p[0],p[2])-ground;
    displayGoods(K,{name,shape,positions,angle:FACE[outFace(loc)],ground,floor:'B1',floorY:FL});
  }
  // The five independent kiosks sit between dining rows. Their backs
  // face occupied tables, so the work and display sides are both visible.
  function islandKitchen(S,W,it){
    const {box,cyl,bead}=decorPieces(S);
    const cafe=it.fx==='cafe',donut=it.unit==='T-020',spicy=it.unit==='T-043';
    const soba=it.unit==='T-021',face=outFace(S),reverse=inFace(S);
    const ink=0x292628,cream=0xf1e9db,brass=0xba924f;
    const steel={color:0xb4b6b6,tex:'metal',gloss:.58},black=0x353031;
    const trim=cafe?0xe7b219:donut?0xee7623:spicy?0xb3281a:soba?0x573623:0x88583d;
    const panel=cafe?0x313230:donut?0xfcf4e9:spicy?0x772316:soba?0x956544:0x72503b;
    const tag=(s,a,d,y,w,h,fg,bg=null,dir=face)=>
      lsign(S,s,a,d,FL+y,w,h,dir,{bg,fg,pxPerM:260,offset:.004});
    const lit={tex:'emit',color:0xffedca};
    const glass={tex:'glass',color:0xf1f7f7};
    const label=cafe?'주문 · 결제':donut?'주문':'주문하는 곳';
    box(.095,W-.095,.087,.672,.013,.114,black);
    box(.102,W-.102,.063,.696,.119,.756,steel);
    box(.096,W-.096,.021,.71,.872,.047,cafe?0x574536:steel);
    box(.074,W-.074,.008,.723,.918,.022,cream);
    box(.124,W-.124,.018,.044,.843,.027,trim);
    for(let i=0;i<8;i++){
      const x=.119+(W-.238)*i/8,span=(W-.238)/8;
      box(x+.004,x+span-.004,.029,.067,.118,.721,panel);
      if(cafe||soba||donut)for(let t=0;t<5;t++){
        const a=x+span*(t+.115)/5;
        box(a,a+span*.148,.013,.031,.127,.706,donut?0xe0d6c5:cafe?0x413f39:0x85563a);
      }
      // Preparatory-side stainless drawers and recessed handles.
      box(x+.01,x+span-.01,.692,.704,.154,.424,0x898b8a);
      for(const y of [.586,.706]){
        box(x+.012,x+span-.012,.691,.713,y,.111,steel);
        box(x+span*.35,x+span*.65,.713,.731,y+.051,.026,black);
      }
    }
    const title=cafe?'COMPOSE COFFEE':donut?'DUNKIN’':it.name;
    box(W*.5-1.076,W*.5+1.076,-.006,.018,.341,.302,cafe?ink:trim);
    tag(title,W*.5,-.009,.492,1.922,.218,cafe?'#ffca28':donut?'#fff5f6':'#fff4e1');
    for(const a of [.07,W-.07]){
      box(a-.06,a+.06,.016,.689,.01,2.972,cafe?ink:cream);
      box(a-.043,a+.043,.004,.014,.132,2.466,trim);
      box(a-.069,a+.069,-.002,.697,.012,.115,steel);
      box(a-.038,a+.038,.285,.419,2.98,.522,steel);
    }
    foodMenuFront(S,W,it);
    box(.02,W-.02,.074,.681,2.643,.325,panel);
    box(.006,W-.006,.048,.693,2.96,.037,black);
    box(.091,W-.091,.214,.604,2.075,.569,0x433e39);
    box(.094,W-.094,.158,.633,2.032,.046,black);
    box(.141,W-.141,.201,.296,2.015,.017,lit);
    for(const h of [2.174,2.483])box(.126,W-.126,.604,.619,h,.022,steel);
    for(const a of [.7,1.57,3.13,4.44])box(a-.169,a+.169,.619,.628,2.247,.155,0xb8b5a9);
    const fg=it.fg||'#fffdf7';
    tag(title,W/2,.069,2.8,W-.19,.287,fg,it.bg);
    tag(title,W/2,.684,2.8,W-.165,.269,fg,it.bg,reverse);

    // Clear the centre so the customer and the staff member can see
    // each other over the display. The terminal fits between plates 4 and 5.
    const terminal=.18+(W-.36)*4/6;
    box(terminal-.154,terminal+.154,.198,.576,.94,.037,ink);
    box(terminal-.047,terminal+.047,.344,.435,.975,.263,steel);
    box(terminal-.186,terminal+.186,.262,.343,1.155,.251,black);
    box(terminal-.156,terminal+.156,.258,.263,1.196,.184,0x2c464d);
    tag(label,terminal,.255,1.291,.283,.081,'#fff7da');
    box(terminal-.124,terminal+.124,.082,.271,.94,.053,steel);
    box(terminal-.099,terminal+.099,.068,.093,.953,.019,ink);
    for(const a of [.197,1.853,W-1.854,W-.198]){
      box(a-.014,a+.014,.082,.112,.94,.452,steel);
      box(a-.012,a+.012,.106,.596,1.371,.021,steel);
    }
    for(const [l,r] of [[.184,1.864],[W-1.866,W-.184]]){
      box(l,r,.084,.098,.993,.373,glass);
      box(l,r,.065,.576,1.385,.017,glass);
      box(l,r,.048,.083,1.378,.028,black);
      box(l+.058,r-.058,.143,.213,1.366,.014,lit);
    }
    if(cafe){
      box(.27,1.775,.137,.565,1.404,.039,ink);
      box(.308,1.748,.186,.542,1.442,.275,steel);
      box(.311,1.745,.126,.191,1.52,.167,black);
      tag('COMPOSE COFFEE',1.026,.122,1.604,1.136,.1,'#ffdb64');
      for(let i=0;i<9;i++){
        const x=.422+i*.153;
        cyl(x,.277,1.717,.089,.05,i%2?cream:0xe2b555);
        cyl(x,.277,1.806,.008,.055,cream);
      }
      for(let j=0;j<2;j++){
        const x=W-.536-j*.411;
        cyl(x,.322,1.402,.012,.14,ink);
        cyl(x,.322,1.414,.311,.103,steel);
        cyl(x,.322,1.725,.171,.126,0x553a29);
        cyl(x,.322,1.896,.013,.129,black);
        box(x-.089,x+.089,.111,.286,1.591,.031,0x5a5551);
      }
    } else if(donut){
      for(const start of [.24,W-1.818]){
        for(let j=0;j<2;j++){
          const h=1.404+j*.128;
          box(start,start+1.564,.105,.574,h,.018,0x975b37);
          for(let i=0;i<10;i++){
            const x=start+.107+i*.15;
            bead(x,.221,h+.052,.064,.037,0xd5995d);
            bead(x,.217,h+.071,.061,.023,[0x632d24,0xedc3c6,0xf6dfaf][(i+j)%3]);
            cyl(x,.221,h+.091,.004,.017,0x70402c,8);
          }
        }
        box(start,start+1.564,.079,.094,1.406,.239,glass);
        box(start,start+1.564,.081,.532,1.645,.021,black);
      }
    } else {
      // Stacks of soup bowls and steel buckets of wooden chopsticks.
      for(const a of [.419,.76,1.104,1.442]){
        for(let i=0;i<4;i++){
          const y=1.404+i*.042;
          cyl(a,.316,y,.044,.104,spicy?0x342b29:cream,14);
          cyl(a,.316,y+.04,.009,.108,spicy?0xcc3926:0xd6cbb8,14);
        }
      }
      for(const a of [W-.484,W-.767]){
        cyl(a,.334,1.404,.136,.076,steel);
        for(let i=0;i<8;i++){
          const x=a+.046*Math.cos(i*.833),d=.334+.047*Math.sin(i*.833);
          cyl(x,d,1.537,.079+.021*(i%4),.005,0xb5894e,5);
        }
      }
      if(spicy){
        box(W-1.738,W-1.038,.178,.504,1.403,.076,steel);
        box(W-1.718,W-1.058,.197,.488,1.477,.012,0xae3412);
        for(let i=0;i<14;i++)bead(W-1.67+i*.043,.298+Math.sin(i*2)*.05,1.49,.023,.009,0xe5823b);
      }
    }
  }


  function counterMeals(it,loc,left,right,depth,height,slots) {
    const dishes = mealDisplays[it.name];
    if (!dishes) return; // G-022 has its own pans and warming trays.
    const count=slots?.length??Math.min(6,Math.floor((right-left)/.57));
    for (const [index,shape] of dishes.entries()) {
      const positions=[];
      for (let i=index;i<count;i+=dishes.length) {
        const along=slots?.[i]??left+(right-left)*(i+.5)/count;
        const [x,z]=P(...Lp(loc,along,depth));
        positions.push([x,FL+height,z]);
      }
      presentMeals(loc,'고투몰 '+it.name+' · '+shape,shape,positions);
    }
  }
  function stallRow(list, frm, a0, a1, depthFn, zsub) {
    const n = list.length, w = (a1 - a0) / n;
    const fa = frm.au !== 0 ? 'u' : 'v';
    // fascia
    const p = [frm.pu + frm.au * a0, frm.pv + frm.av * a0], q = [frm.pu + frm.au * a1, frm.pv + frm.av * a1];
    wl(p[0], p[1], q[0], q[1], FY, CY, { mat: M.fascia, thick: 0.14 });
    list.forEach((it, i) => {
      const S = makeShop({ line: 'F' + fa + frm.pu.toFixed(1) + frm.pv.toFixed(1), a0: a0 + i * w, a1: a0 + (i + 1) * w, fr: frm, depth: depthFn, r: rnd() });
      buildShop(S, { foodCourt:true, unit:it.unit, samples:it.samples, fx: it.fx || 'food', name: it.name, sub: it.sub, bg: it.bg, fg: it.fg, menu: it.menu, glass: it.glass, zsub, floor: 0xd7d0c4, back: 0xf0ebe3 });
      const loc = { ...S, fr: { ...frm, pu: frm.pu + frm.au * S.a0, pv: frm.pv + frm.av * S.a0 } };

      furnish(Lp(loc, w / 2, 0)[0], () => {
        // Keep both table sets separate even at the narrower east approach stalls.
        const inset = Math.min(1.25, w * 0.22);
        for (const [j, a] of [inset, w - inset].entries()) {
          // Tables at the north and east returns share one corner. Keep
          // their seats on their own side of the column and service desk.
          const d=loc.fr.du===1?-1.371:loc.fr.pv===-14.6?-2.37:-2.95;
          const gap=loc.fr.pv===7 && loc.fr.pu<371 && j===1?.906:0;
          diningSet(loc,a-gap,d,i%2===0&&j===0);
        }
      });
    });
  }
  // The food courts have two orientations. Keep all worktop, sample and
  // counter coordinates in the shop frame so a meal always sits on its tray.
  function counterPlan(S,W){
    const [left,right]=stockRecess(S,W);
    const a=left?.454:.154,b=W-(right?.47:.158);
    // In the east hall the 90 cm columns sit behind the south counter.
    // Use a shallower top on that row rather than passing it through them.
    const short=S.fr.pv===7 && S.fr.pu>=370 && S.fr.pu<387;
    const kiosk=b-a>2.84;
    const z=short?.308:.419;
    const end=kiosk?b-.85:b-.504;
    return {a,b,z,kiosk,back:short?.519:.74,left:a+.061,right:end-.047};
  }
  function mealSpace(S,W){
    const plan=counterPlan(S,W);
    const l=plan.left+(plan.kiosk?.546:0),r=plan.right-(plan.kiosk?.711:0);
    const count=Math.max(1,Math.min(6,Math.floor((r-l)/.494)));
    const places=Array.from({length:count},(_,i)=>l+(r-l)*(i+.5)/count);
    return {...plan,l,r,places};
  }

  function foodStall(S,W,D,info){
    foodTextures();
    const {box,cyl,bead}=decorPieces(S),name=info.name,face=outFace(S);
    const {a,b,z,kiosk,back,left,right}=counterPlan(S,W);
    const bar=right+.047,centre=(a+bar)/2;
    const coffee=info.fx==='cafe',paik=name==='빽다방',compose=name==='COMPOSE COFFEE';
    const burger=name==='프랭크버거',pink=name==='슈퍼몬스터',ramen=name==='쇼부';
    const dough=name.startsWith('도넛')||name.startsWith('던킨'),youth=info.unit==='G-022';
    const stone=0xeeeae1,iron=0x303335,dark=0x1d2023;
    const steel={tex:'metal',color:0xc1c3bf,gloss:.59},chrome=0xc7ccc9,brushed=0x939b9b;
    const style={
      'T-008':[0xadb192,0x395645,0x344039,'#fffce0'],
      'T-009':[0x71392a,0xad3c1e,0x9c301d,'#fffbed'],
      'T-011':[0xd9c29d,0x764728,0x78543e,'#fffbea'],
      'T-015':[0x855638,0x542a1d,0x662a1f,'#fbefda'],
      'T-016':[0xdec29b,0xf3e7cf,0x245282,'#1d4e81'],
      'T-017':[0x80766a,0x423b37,0x302e2c,'#fff3d7']
    }[info.unit];
    const bamboo=info.unit==='T-009',lunch=info.unit==='T-016';
    const soupPot=info.unit==='T-011'||info.unit==='T-015';
    const edge=style?style[2]:paik?0x223a77:compose?0xffd43b:burger?0x9c332c:pink?0xdb396d:ramen?0xbb3225:
      coffee?0x655548:dough?0xad7436:0x66503c;
    const colour=style?style[0]:paik?0xf5c93e:compose?0x1a343a:pink?0xe9bac2:ramen?0x3c3633:
      burger?0x323435:coffee?0xb18b61:dough?0xd4ab7d:youth?0xecebe4:0xd4c6b5;
    const caption=(label,x,d,y,w,h,bg,fg)=>lsign(S,label,x,d,FL+y,w,h,face,{bg,fg,pxPerM:198});
    // Rail, inset kick plate, panel joints and a continuous ledge.
    box(a,bar,.122,back,0,.827,colour,true);
    box(a-.025,bar+.017,.081,back+.016,.827,.053,coffee||dough?0xd2b488:steel);
    box(a,bar,.101,.122,.012,.094,iron);
    const n=Math.max(2,Math.ceil((bar-a)/.661)),span=(bar-a)/n;
    for(let i=0;i<n;i++){
      const x=a+i*span;
      box(x+.006,x+span-.006,.109,.122,.11,.709,colour);
      box(x,x+.006,.108,.122,.104,.719,brushed);
      if(coffee||burger||dough){
        for(let k=0;k<6;k++)box(x+span*(k+.16)/6,x+span*(k+.82)/6,.096,.109,.113,.69,colour);
      }else{
        box(x+.048,x+span-.047,.097,.109,.665,.116,colour);
        box(x+span*.37,x+span*.63,.072,.097,.709,.024,brushed);
      }
    }
    box(a,bar,.083,.103,.8,.025,edge);
    if(style){
      // The same white wall changes to a lit tile face, slats, or two-tone
      // timber at the different kitchens. No extra partition in the aisle.
      const label=name.split(' ')[0];

      if(soupPot){
        const n=Math.floor((bar-a)/.104);
        for(let i=0;i<n;i++){
          const x=a+(i+.5)*(bar-a)/n;
          box(x-.019,x+.019,.058,.109,.114,.581,i%3?style[1]:0x886447);
        }
      }else if(lunch||bamboo){
        const cols=Math.max(3,Math.ceil((bar-a)/.157));
        const span=(bar-a)/cols;
        for(let i=0;i<cols;i++){
          const x=a+i*span;
          for(let j=0;j<4;j++){
            const y=.119+j*.145;
            box(x+.002,x+span-.003,.054,.109,y,.14,(i+j*3)%9?style[0]:style[1]);
          }
        }
      }else{
        for(let j=0;j<4;j++)box(a,bar,.056,.108,.129+.137*j,.129,j%2?style[1]:style[0]);
      }
      box(a,bar,.053,.108,.102,.022,iron);
      box(a,bar,.046,.108,.691,.024,edge);
      const r=Math.min(.796,(bar-a)*.36);
      box(centre-r,centre+r,.026,.056,.277,.259,style[1]);
      caption(label,centre,.022,.406,r*1.85,.186,null,style[3]);
      // Separate colour for the payment bezel so consecutive stalls don't
      // read as a single unbroken run from the nearest table.
      const q=(bar+b)*.5;
      if(kiosk)box(q-.248,q+.248,.122,.136,1.561,.014,style[1]);
    }

    if(paik||compose||pink||burger){
      const label=paik?'빽다방':compose?'COMPOSE COFFEE':pink?'슈퍼몬스터':'FRANK BURGER';
      caption(label,centre,.07,.445,Math.min((bar-a)*.7,2.36),.271,null,paik?'#182c61':pink?'#b01b4c':'#f5ecd6');
    }
    // Payment station with a paper slot, reader and receipt tray.
    const q=(bar+b)/2,iw=kiosk?.285:.19;
    const dz=back-.067;
    box(q-iw,q+iw,.159,dz,0,.151,iron,true);
    box(q-iw*.75,q+iw*.75,.239,dz,.151,.835,brushed);
    box(q-iw,q+iw,.166,dz,.956,.796,iron);
    box(q-iw+.025,q+iw-.025,.149,.166,.972,.745,stone);
    box(q-iw+.047,q+iw-.047,.134,.149,1.175,.518,0x293943);
    box(q-iw+.056,q+iw-.056,.127,.134,1.185,.373,0xd9dfd9);
    caption('주문',q,.128,1.618,iw*1.07,.072,null,'#faf9f6');
    for(let j=0;j<3;j++)for(let i=0;i<3;i++){
      const x=q+(i-1)*iw*.493,y=1.215+j*.107;
      box(x-iw*.199,x+iw*.199,.124,.127,y,.081,[edge,0xe0a767,0x728581][(j+i)%3]);
    }
    box(q-iw*.627,q+iw*.218,.111,.149,1.043,.026,iron);
    box(q+iw*.37,q+iw*.83,.079,.149,.977,.142,dark);
    box(q-iw*.65,q+iw*.65,.075,.206,.784,.036,brushed);
    box(q-iw*.65,q-iw*.56,.186,.276,.802,.156,brushed);
    // Steel base cabinets, service backsplash and slicer / sink ledge.
    const rear=D-.78;
    box(.124,W-.124,rear,D-.104,0,.861,brushed,true);
    box(.1,W-.1,rear-.031,D-.091,.861,.051,steel);
    box(.13,W-.13,D-.129,D-.086,.912,1.33,coffee?0xcaa678:chrome);
    const m=Math.ceil((W-.26)/.68),rack=(W-.26)/m;
    for(let i=0;i<m;i++){
      const x=.13+i*rack;
      box(x+.014,x+rack-.014,rear-.018,rear,.112,.689,steel);
      box(x+.08,x+rack-.08,rear-.04,rear-.018,.708,.023,iron);
      box(x,x+.014,D-.146,D-.129,.912,1.33,brushed);
    }
    const sink=W-.655,drain=D-.458;
    box(sink-.371,sink+.367,drain-.227,drain+.227,.912,.029,steel);
    box(sink-.32,sink+.32,drain-.184,drain+.184,.941,.004,0x565d62);
    cyl(sink,drain+.196,.94,.359,.023,brushed);
    box(sink-.024,sink+.024,drain-.05,drain+.22,1.297,.04,steel);
    cyl(sink,drain-.04,1.223,.093,.023,brushed);
    const rearEnd=W-1.19;
    if(coffee) espresso(.216,rearEnd);
    else hotLine(.216,rearEnd);
    const [px,pz]=P(...Lp(S,centre,back+.536));
    K.person(px,FL,pz,{rotY:FACE[face],shirt:coffee||burger||ramen?0x262727:pink?0xba3764:0xe9e4d9,pants:0x313034});
    if(youth)youthSnackCounter(S);
    foodMenuFront(S,W,info);
    const {l,r,places}=mealSpace(S,W);
    function tray(x,w){
      const d=Math.min(.184,(back-.12)*.475);
      box(x-w,x+w,z-d,z+d,.88,.009,coffee||dough?0x654936:0x492c25);
      box(x-w+.013,x+w-.013,z-d+.013,z+d-.013,.889,.003,coffee?0xe2cba5:0x9a7963);
      for(const h of [-1,1])box(x-w,x+w,z+h*d-.005,z+h*d+.005,.889,.01,0x523828);
    }
    if(!youth){
      for(const x of places){
        const [px,pz]=P(...Lp(S,x,z));
        K.withTerrainAnchor(px,pz,()=>tray(x,Math.min(.224,(r-l)/places.length*.447)));
      }
      if(kiosk){
        const k=bar-.345;
        // Clerk-facing monitor, customer-facing total and a card slot.
        box(k-.236,k+.236,z-.126,z+.136,.88,.044,iron);
        box(k-.084,k+.084,z-.029,z+.039,.924,.123,brushed);
        box(k-.224,k+.224,z-.059,z+.054,1.029,.256,iron);
        box(k-.185,k+.185,z-.064,z-.059,1.092,.13,0x1a2930);
        caption('계산',k,z-.067,1.156,.27,.084,null,'#b7edd7');
        box(k-.121,k+.121,z-.205,z-.088,.88,.069,dark);
        box(k-.102,k+.094,z-.213,z-.205,.892,.019,brushed);
      }
    }
    // Stainless lamp rail and a short glazed serving hatch. Leave the clerk
    // and pay station open. The glass starts behind the edge of the worktop.
    if(kiosk){
      const l=a+.064,r=Math.min(centre-.339,l+(coffee?1.291:youth?2.935:1.733));
      if(r-l>.443){
        const y=coffee?1.456:1.363;
        for(const x of [l,r]){
          box(x-.016,x+.016,.113,.145,.88,y-.88,brushed);
          box(x-.022,x+.022,.124,back-.014,y,.037,brushed);
        }
        box(l-.024,r+.024,.105,back-.009,y+.037,.026,steel);
        box(l+.02,r-.02,.118,.125,.957,y-.957,{tex:'glass',color:0xe3eeee});
        box(l+.042,r-.042,.141,.195,y+.028,.009,0xffedc4);
        if(bamboo){
          // Three bamboo steaming racks, banded rims and a ribbed lid.
          for(const x of [l+.261,r-.267]){
            const d=back*.5+.028;
            for(let i=0;i<3;i++){
              const base=y+.063+i*.086;
              cyl(x,d,base,.084,.173,i%2?0xd3a464:0xc69453,24);
              for(const h of [.004,.077])cyl(x,d,base+h,.009,.177,0x8c602f,24);
            }
            cyl(x,d,y+.321,.026,.175,0xbf8846,24);
            for(let i=-4;i<=4;i++){
              const dx=i*.032,r=Math.sqrt(.16*.16-dx*dx);
              box(x+dx-.012,x+dx+.012,d-r,d+r,y+.347,.009,0xd5a962);
            }
            box(x-.045,x+.045,d-.013,d+.013,y+.356,.028,0x825a30);
          }
        }else if(style){
          const count=Math.min(6,Math.floor((r-l-.094)/.222));
          for(let j=0;j<count;j++){
            const x=l+(r-l)*(j+.5)/count,base=y+.063,d=back*.5+.038;
            if(soupPot){
              for(let i=0;i<3+(j%2);i++){
                cyl(x,d,base+.039*i,.041,.092,0x302923,14);
                cyl(x,d,base+.039*i+.037,.008,.096,0x544942,14);
              }
            }else if(lunch){
              const cap=j%3===0?0x282521:j%3===1?0xce3a2f:0xddd0a7;
              cyl(x,d,base,.122,.054,0x622b16,12);
              cyl(x,d,base+.026,.053,.055,stone,12);
              cyl(x,d,base+.122,.031,.049,cap,12);
              cyl(x,d,base+.153,.041,.012,cap,9);
            }else{
              for(let i=0;i<2+j%3;i++)cyl(x,d,base+.022*i,.021,.104,0xece9dc,14);
            }
          }
        }

        if(coffee){
          for(let j=0;j<6;j++)cup(l+.084+j*(r-l-.176)/5,.25,y+.063,j%2?edge:stone);
        }
      }
    }
    // Back-counter cold case. Shelf windows and visible rows of cans
    // are fitted behind both the service opening and the line of piers.
    if(W>4.91){
      const x=.678,back=D-.923;
      box(.167,1.201,back-.522,back-.034,0,1.974,iron,true);
      box(.19,1.18,back-.532,back-.522,.23,1.5,0x252c34);
      for(let j=0;j<5;j++){
        const y=.284+j*.274;
        box(.204,1.164,back-.709,back-.53,y-.029,.029,steel);
        for(let i=0;i<7;i++){
          const a=.284+i*.134;
          const colour=[0x976b44,0xb53524,0x85a653,0x2b6597,0xd69f42,0xc4d7d5][(j+Math.floor(i*.5))%6];
          cyl(a,back-.624,y,.175,.051,colour,9);
          cyl(a,back-.624,y+.175,.014,.05,steel,9);
          cyl(a,back-.624,y+.056,.039,.052,stone,9);
        }
      }
      box(.212,1.154,back-.724,back-.717,.228,1.495,{tex:'glass',color:0xddebf2});
      box(x-.014,x+.014,back-.748,back-.7,.19,1.576,brushed);
      for(const x of [.199,1.165]){
        box(x-.018,x+.018,back-.746,back-.514,.14,1.803,iron);
        box(x-.015,x+.015,back-.755,back-.746,.889,.337,steel);
      }
      box(.17,1.195,back-.742,back-.512,1.73,.241,coffee?edge:0xf3ead4);
      caption(coffee?'냉장 음료':'음료',x,back-.747,1.845,.483,.121,null,coffee?'#fffbea':'#343231');
      box(.17,1.195,back-.742,back-.512,.013,.217,iron);
      for(let i=0;i<5;i++)box(.213,1.127,back-.751,back-.742,.052+i*.032,.012,brushed);
    }

    function espresso(l,r){
      const mid=(l+r)/2,span=Math.min(.41,(r-l)*.29),d=D-.43;
      const x=r-mid>1.52?l+1.04:mid;
      // Two-group machine, steam wands and a warmed cup rail.
      box(x-span,x+span,d-.287,d+.211,.912,.062,iron);
      box(x-span,x+span,d-.062,d+.211,.974,.382,steel);
      box(x-span,x+span,d-.276,d+.211,1.298,.167,edge);
      box(x-span+.017,x+span-.017,d-.291,d-.276,1.321,.088,brushed);
      box(x-span,x+span,d-.24,d+.192,1.465,.022,iron);
      for(const side of [-1,1]){
        const t=x+side*span*.394;
        cyl(t,d-.165,1.207,.091,.046,steel);
        box(t-.019,t+.019,d-.36,d-.16,1.21,.022,dark);
        cyl(x+side*(span-.029),d-.231,1.061,.237,.009,brushed);
        for(let i=-1;i<=1;i++){
          const a=t+i*.043;
          box(a-.012,a+.012,d-.296,d-.291,1.356,.03,i?stone:0x93deba);
        }
        for(let i=0;i<2;i++)cup(t+(i-.5)*.117,d-.157,1.487,0xf8f3e7);
        cup(t,d-.148,.974,stone);
      }
      for(let i=0;i<Math.min(2,Math.floor((r-x-span)/.312));i++){
        const q=x+span+.162+i*.312;
        cyl(q,d,.912,.34,.113,iron);
        cyl(q,d,1.252,.032,.146,brushed);
        cyl(q,d,1.284,.289,.132,0x523c33);
        cyl(q,d,1.573,.026,.141,dark);
        box(q-.04,q+.04,d-.185,d,1.122,.076,brushed);
      }
      if(r-l>3.3){
        const a=x+1.267,b=r-.069;
        for(let j=0;j<2;j++){
          const y=1.009+.536*j;
          box(a,b,D-.461,D-.147,y-.053,.053,edge);
          for(let i=0;i<Math.floor((b-a)/.146);i++){
            const x=a+.074+i*.146;
            cyl(x,D-.331,y,.223,.056,[0x885240,0xc88644,0x544237,0xc1a56b][(i+j)%4]);
            cyl(x,D-.331,y+.061,.088,.057,stone);
            cyl(x,D-.331,y+.223,.064,.031,iron);
          }
        }
      }
      if(kiosk){
        for(let i=0;i<3;i++){
          const x=a+.122+i*.129;
          cyl(x,z,.88,.224,.047,i===1?edge:stone);
          for(let j=0;j<4;j++)cyl(x,z,1.108-.013*j,.009,.054,stone);
        }
      }
    }
    function cup(a,d,y,colour){
      cyl(a,d,y,.08,.043,colour);
      cyl(a,d,y+.08,.007,.047,colour);
      cyl(a,d,y+.087,.001,.039,0x563223);
    }
    function hotLine(l,r){
      const d=D-.429;
      const oven=burger||dough;
      const mid=(l+r)*.5;
      // Stainless extraction canopy. Vertical baffles catch the light.
      box(l,r,D-.99,D-.127,2.083,.304,steel);
      box(l+.058,r-.058,D-.81,D-.183,2.387,.19,brushed);
      box(l,r,D-1.017,D-.99,2.071,.054,iron);
      box(l+.07,r-.07,D-1.024,D-1.017,2.181,.145,0x45494a);
      const n=Math.floor((r-l-.11)/.077);
      for(let i=0;i<n;i++){
        const u=l+.082+i*.077;
        box(u,u+.022,D-1.044,D-1.024,2.181,.145,brushed);
      }
      box(l+.057,r-.057,D-.931,D-.83,2.061,.022,0xfff0cf);
      if(oven){
        box(l,mid+.337,d-.263,d+.202,.912,.613,brushed);
        for(let j=0;j<2;j++){
          const y=.967+j*.276;
          box(l+.036,mid+.19,d-.28,d-.263,y,.229,dark);
          box(l+.053,mid+.17,d-.281,d-.28,y+.03,.165,0x62483b);
          box(l+.12,mid+.12,d-.322,d-.28,y+.172,.022,steel);
          box(mid+.231,mid+.3,d-.278,d-.263,y+.063,.088,0xc75537);
        }
      }
      const first=oven?mid+.441:l+.041;
      const count=Math.min(4,Math.floor((r-first)/.53));
      for(let j=0;j<count;j++){
        const x=first+(j+.5)*(r-first)/count;
        box(x-.25,x+.25,d-.269,d+.229,.912,.083,iron);
        cyl(x,d,.995,.026,.219,dark);
        cyl(x,d,1.021,.217,.188,steel,18);
        cyl(x,d,1.238,.016,.203,brushed,18);
        for(const s of [-1,1]){
          box(x+s*.204-.034,x+s*.204+.034,d-.063,d+.063,1.152,.031,iron);
        }
        if(j%2===0){
          cyl(x,d,1.254,.021,.19,steel,18);
          cyl(x,d,1.275,.046,.038,dark);
        }else {
          cyl(x,d,1.254,.002,.183,0xa4512d,18);
          for(let k=0;k<16;k++){
            const t=k*2.398,dist=.025+.007*k;
            bead(x+Math.cos(t)*dist,d+Math.sin(t)*dist,1.254,.02,.011,[0xe6ae63,0x91a147,0xffdbab][k%3]);
          }
        }
      }
      // Short stacks of rice bowls, kept clear of the employee and the sink.
      const low=D-1.01;
      if(W>3.8)for(let j=0;j<2;j++){
        const x=W-.43-j*.29;
        box(x-.129,x+.129,low,D-.14,1.449,.038,iron);
        for(let i=0;i<5-j;i++){
          cyl(x,low+.154,1.487+i*.04,.041,.104,stone,14);
          cyl(x,low+.154,1.522+i*.04,.012,.109,chrome,14);
        }
      }
    }
  }

  function foodTextures() {
    if (foodTextures.ready) return;
    foodTextures.ready = true;
    // Coloured dish silhouettes stand in for the food photographs in 09; labels use K.sign.
    K.texture('gt_food_menu', 1024, 128, (g, W, H) => {
      g.fillStyle = '#fffef8'; g.fillRect(0, 0, W, H);
      const palette = ['#c53820', '#eab233', '#e7e0c4', '#b53129', '#bc702c', '#658e37', '#d79b30', '#d86124'];
      for (let j = 0; j < 8; j++) {
        const x = j * 128 + 64;
        g.fillStyle = '#303632'; g.beginPath(); g.ellipse(x, 45, 53, 35, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#f5f1db'; g.beginPath(); g.ellipse(x, 44, 46, 29, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = palette[j]; g.beginPath(); g.ellipse(x, 44, 40, 24, 0, 0, Math.PI * 2); g.fill();
        for (let k = 0; k < 26; k++) {
          const angle = k * 2.4, radius = 7 + k % 5 * 6;
          g.fillStyle = ['#f3d77d', '#eeedd9', '#3d7835', '#d84428'][k % 4];
          g.beginPath(); g.ellipse(x + Math.cos(angle) * radius, 44 + Math.sin(angle) * radius * 0.57, 4 + k % 3, 2.5, angle, 0, Math.PI * 2); g.fill();
        }
        g.fillStyle = '#e2ddd3'; g.fillRect(j * 128, 6, 1, 115);
      }
    }, [1, 1]);
    K.material('gt_food_menu_lit', new K.THREE.MeshBasicMaterial({ map: K.T.custom('gt_food_menu').tex }));
    K.texture('gt_food_tile', 128, 128, (g, W, H) => {
      g.fillStyle = '#3d3e3c'; g.fillRect(0, 0, W, H);
      for (let j = 0; j < 900; j++) { const x = (j * 47) % W, y = (j * 71) % H; g.fillStyle = j % 2 ? '#454643' : '#373936'; g.fillRect(x, y, 1, 1); }
      g.fillStyle = '#262926'; g.fillRect(0, 0, 1, H); g.fillRect(0, 0, W, 1);
    }, [0.6, 0.6]);
    K.material('gt_food_polished', new K.THREE.MeshPhongMaterial({ map: K.T.custom('gt_food_tile').tex, shininess: 48, specular: 0x414541 }));
    K.texture('gt_drain', 128, 128, (g, W, H) => {
      g.fillStyle = '#b8bbbd'; g.fillRect(0, 0, W, H);
      for (let y = 8; y < H; y += 16) for (let x = 6; x < W; x += 16) {
        g.strokeStyle = '#838b90'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 3, y + 4); g.lineTo(x + 3, y - 4); g.stroke();
        g.strokeStyle = '#e3e5e6'; g.beginPath(); g.moveTo(x - 1, y + 4); g.lineTo(x + 5, y - 4); g.stroke();
      }
    }, [1, 0.6]);
  }
  function youthSnackCounter(S) {
    // Keep every prop on the existing cabinet, behind its aisle edge.
    const opt = {solid:false}, base = FL + .88;
    for (const [i,a] of [.92,1.76,2.60].entries()) {
      const d = .42, w = .37, l = .21;
      lbox(S,a-w,a+w,d-l,d+l,base,.035,0x62686b,opt);
      for (const side of [-1,1]) {
        lbox(S,a+side*w-.014,a+side*w+.014,d-l,d+l,base+.035,.062,0xc3c8c7,opt);
        lbox(S,a-w,a+w,d+side*l-.013,d+side*l+.013,base+.035,.062,0xc3c8c7,opt);
      }
      if (i===0) lbox(S,a-w+.02,a+w-.02,d-l+.02,d+l-.02,base+.035,.027,0xa13c25,opt);
      for (let j=0;j<18;j++) {
        const x = a + (j%6-2.5)*.101 + .013*Math.sin(j*2.7);
        const z = d + (Math.floor(j/6)-1)*.111 + .009*Math.cos(j*2.1);
        if (i===1) {
          lbox(S,x-.032,x+.032,z-.042,z+.042,base+.039,.025,[0xb97e3e,0xe3ab58,0xcc8739][j%3],opt);
        } else {
          const [px,pz] = P(...Lp(S,x,z));
          K.dome({x:px,z:pz,y:base+.052,rx:i===0?.034:.039,ry:.017,rz:i===0?.018:.032,
            mat:i===0?(j%2?0xe67d49:0xce6037):(j%2?0x514345:0x372d2e),seg:6,rings:2});
        }
      }
    }
  }
  const plateKinds=['noodles','soup','rice','tteok','gimbap','sundae','dumpling','shrimp',
    'burger','fries','coffee','ice','lemon','donut','katsu','twist'];
  function menuPictures(){
    if(menuPictures.ready)return;
    menuPictures.ready=true;
    K.texture('gt_dish_card',1024,1024,(g,w,h)=>{
      const rnd=K.rand(614);
      for(const [i,kind] of plateKinds.entries()){
        g.save();g.translate((i%4)*256+128,Math.floor(i/4)*256+128);
        const oval=(x,y,rx,ry,fill,t=0)=>{
          g.beginPath();g.ellipse(x,y,rx,ry,t,0,2*Math.PI);g.fillStyle=fill;g.fill();
        };
        const fill=(x,y,w,h,mat)=>{g.fillStyle=mat;g.fillRect(x,y,w,h);};
        const gold=['#ebc06e','#f6d499','#dd8633','#edac56'],green=['#4a6c2b','#729046','#96ab4b'];
        const grain=['#faf2dd','#f4dbaf','#f3efe7','#be9c7c'];
        const toast=['#a14f16','#cb7226','#dc9453','#eba84a','#f1bc6d'];
        const sprinkle=(x,y,rx,ry,n,s,colours)=>{
          for(let j=0;j<n;j++){
            const a=rnd()*6.283,d=Math.sqrt(rnd());
            oval(x+rx*d*Math.cos(a),y+ry*d*Math.sin(a),s*(.7+rnd()),s*.53,colours[j%colours.length],rnd()*3);
          }
        };
        fill(-128,-128,256,256,'#fffaf0');
        for(let j=8;j>0;j--)oval(4,32,98+j*1.6,63+j*1.53,'rgba(87,42,15,.043)');
        const cup=['coffee','ice','lemon'].includes(kind);
        if(cup){
          const iced=kind!=='coffee',r=iced?52:75;
          if(!iced){
            oval(63,1,43,38,'#b9ad9a');
            oval(64,1,30,27,'#fffaf0');
          }
          const y=iced?-73:-35;
          for(let x=-r;x<r;x++){
            const tone=iced?(kind==='lemon'?['#c98017','#f8b538','#ffcf46']:['#3f1d0c','#552c18','#774024']):['#897b73','#d9cfc1','#eee8de'];
            const light=Math.abs(x-r*.33)/r;
            const b=69+Math.sqrt(1-(x/r)**2)*17;
            fill(x,y,1,b-y,tone[light>.77?0:light>.5?1:2]);
          }
          oval(0,y,r+1,21,'#cbc3b5');
          oval(0,y,r-5,17,kind==='lemon'?'#ffc530':'#793f23');
          if(iced){
            for(let j=0;j<17;j++)oval(rnd()*60-30,y+4*rnd()-3,10,7,'#ffedd38c',rnd()*3);
            fill(29,-110,5,37,'#413836');
            fill(-42,y+18,6,119,'#ffffff55');
            if(kind==='lemon'){
              oval(-36,-71,26,24,'#e8a414');
              oval(-36,-71,22,21,'#fff5bc');
              oval(-36,-71,20,19,'#ffdf4b');
            }
          }else{
            for(let j=0;j<5;j++)oval(0,y+9-j*3,8+j*4,3,'#f4d6a8');
          }
        }else if(kind==='burger'){
          for(const [y,r,d,mat] of [[67,91,27,'#ba6219'],[60,91,25,'#e1a355'],[41,95,31,'#54311c'],[27,95,29,'#ec9f17'],[9,89,24,'#a63922'],[-2,89,21,'#d44e20']]){
            oval(0,y,r,d,mat);
            if(y===41)sprinkle(0,53,92,14,238,3,['#341809','#723d22','#5c3114']);
          }
          for(let j=0;j<23;j++)oval(rnd()*174-87,rnd()*24-15,17,10,green[j%3],rnd()-.5);
          for(let j=0;j<25;j++)oval(0,-13-j,91,31+j,toast[Math.floor(j/5)]);
          sprinkle(0,-51,75,33,82,3,['#fcde9c','#f7d992']);
        }else{
          const bowl=['soup','noodles','rice','tteok'].includes(kind);
          for(let j=0;j<(bowl?29:9);j++)oval(0,(bowl?31:15)-j,99+j*.36,69,bowl?'#282722':'#bba890');
          oval(0,2,109,72,bowl?'#535044':'#dfd7c7');
          oval(0,1,103,69,'#f5eddd');
          oval(0,2,96,63,['soup','tteok'].includes(kind)?'#b93817':kind==='noodles'?'#c49959':'#d9cab2');
          if(kind==='rice'||kind==='soup'||kind==='noodles'){
            if(kind==='rice')sprinkle(0,2,93,58,836,3.7,grain);
            if(kind==='noodles'){
              g.strokeStyle='#f8db97';g.lineWidth=3;
              for(let j=0;j<32;j++){
                g.beginPath();g.ellipse(rnd()*69-34,rnd()*40-20,21+rnd()*26,7+rnd()*14,rnd()-.5,0,6.28);g.stroke();
              }
            }
            for(let j=0;j<6;j++){
              const x=Math.cos(j*1.047)*49,y=Math.sin(j*1.047)*30;
              sprinkle(x,y,25,15,56,4.8,[green,toast,grain,['#d53e14','#bf5628'],['#3e2518','#714229'],green][j]);
            }
            if(kind!=='soup'){
              oval(0,0,36,22,'#fcf9ea',-.13);oval(0,-4,16,14,'#eca120');oval(6,-11,6,2,'#ffde69');
            }
          }else if(kind==='gimbap'||kind==='sundae'){
            for(let k=0;k<2;k++)for(let j=0;j<4;j++){
              const x=(j-1.5)*41+k*11-6,y=k*36-13;
              oval(x,y+5,24,20,'#211e1a');
              oval(x,y,24,20,'#363630');
              if(kind==='gimbap'){
                oval(x,y,20,17,'#fffbec');
                oval(x-4,y+4,8,6,'#e88328');oval(x+4,y-6,8,4,'#f7c43a');
                oval(x-9,y-4,5,6,green[0]);oval(x+8,y+3,5,7,'#5b3620');
              }else sprinkle(x,y,19,16,44,2,['#82635c','#67453e']);
            }
          }else if(kind==='donut'||kind==='twist'){
            for(let j=0;j<3;j++){
              const x=(j-1)*48,y=12-j*11;
              if(kind==='donut'){
                for(let t=0;t<10;t++)oval(x,y-t,43,36,toast[t>>1],-.35);
                sprinkle(x,y-13,38,32,115,1.8,grain);
                oval(x,y-7,15,12,'#673219');
              }else for(let t=0;t<7;t++){
                const a=x+Math.sin(t*2.75)*12,b=y+t*15-38;
                oval(a,b,21,16,toast[t%3],-.4);
                sprinkle(a,b-3,18,11,27,3,gold);
              }
            }
          }else if(kind==='katsu'){
            for(let k=0;k<7;k++){
              const x=k*21-67,y=4-k*2;
              oval(x,y,14,49,'#643115',-.35);
              sprinkle(x,y,16,44,130,3,toast);
              oval(x,y-5,11,37,'#783216',-.35);
            }
          }else{
            const red=kind==='tteok',wide=kind==='dumpling';
            for(let k=0;k<(wide?8:red?38:24);k++){
              const a=k*2.4,r=Math.sqrt(rnd())*.82,x=Math.sin(a)*r*89,y=Math.cos(a)*r*56,t=rnd()*3.1;
              const w=wide?28:red?21:31,h=wide?19:red?8:9;
              oval(x,y+4,w,h,'#8c3a15',t);
              oval(x,y,w,h,wide?grain[k%3]:red?(k%2?'#e35e1f':'#dd4820'):gold[k%4],t);
              oval(x,y-3,w*.71,h*.29,wide?'#fff0bc':red?'#fe9952':'#f8d770',t);
            }
            if(red)sprinkle(0,1,43,27,27,3.6,green);
          }
        }
        g.restore();
      }
    },[1,1]);
    K.material('gt_dish_light',new K.THREE.MeshBasicMaterial({map:K.T.custom('gt_dish_card').tex}));
  }
  function foodPicture(S,x,y,width,height,i,d,face=outFace(S)){
    const angle=FACE[face];
    const n=Math.sin(angle),m=Math.cos(angle),[px,pz]=P(...Lp(S,x,d)),l=width*.5,b=FL+y-height*.5;
    const u=(i%4+.018)/4,v=1-(Math.floor(i/4)+1-.018)/4,uv=.241;
    const p=(r,h)=>[px+m*r,b+h,pz-n*r];
    K.quad('gt_dish_light',[p(-l,0),p(l,0),p(l,height),p(-l,height)],[n,0,m],
      [[u,v],[u+uv,v],[u+uv,v+uv],[u,v+uv]]);
  }
  function foodMenuFront(S,W,info){
    menuPictures();
    // Dish cards on a narrow backlit rail. Space them by actual width
    // instead of repeating an eight-item image irrespective of cuisine.
    const face=outFace(S);
    const f=S.fr,forward=f.du*f.av-f.dv*f.au;
    const piers=stockRecess(S,W);
    const a=piers[0]?.455:.128,b=W-(piers[1]?.455:.128);
    const youth=info.unit==='G-022',coffee=info.fx==='cafe'||info.type==='cafe';
    const shop=info.name||'',pink=shop==='슈퍼몬스터';
    const recipes=youth?['국물떡볶이','수제튀김','순대','김밥']:
      (info.menu?.length?info.menu:[coffee?'커피 · 아이스커피 · 에이드':'김밥 · 라면 · 떡볶이']).join(' · ').split(' · ');
    const labels=[...new Set(recipes)].slice(0,Math.max(2,Math.floor((b-a)/.585)));
    const rail={'T-008':0x374c40,'T-009':0x923425,'T-011':0x78543e,
      'T-015':0x682520,'T-016':0x235687,'T-017':0x282623,'T-020':0x783824,'T-043':0x892114};
    const ink=rail[info.unit]??(coffee?0x353839:youth?0xecece8:pink?0xa12f38:shop==='쇼부'?0xb03329:0x372f28);
    const tint=coffee?'#fff6dc':youth?'#723428':'#ffffff';
    const tile=(b-a)/labels.length;
    const request=txt=>{
      if(/버거/.test(txt))return 'burger';
      if(/감자튀김/.test(txt))return 'fries';
      if(/떡볶/.test(txt))return 'tteok';
      if(/에이드|주스|음료/.test(txt))return 'lemon';
      if(/아이스|라떼/.test(txt))return 'ice';
      if(coffee||/커피|카페/.test(txt))return 'coffee';
      if(/순대/.test(txt))return 'sundae';
      if(/김밥/.test(txt))return 'gimbap';
      if(/튀김|새우/.test(txt))return 'shrimp';
      if(/꽈배기/.test(txt))return 'twist';
      if(/도넛/.test(txt))return 'donut';
      if(/돈가스|돈까스|고로케/.test(txt))return 'katsu';
      if(/전골|국밥|찌개|탕/.test(txt))return 'soup';
      if(/만두|옹심이/.test(txt))return 'dumpling';
      if(/밥|비빔/.test(txt)&&!/면/.test(txt))return 'rice';
      return 'noodles';
    };
    lbox(S,a,b,.106,.214,FL+2.048,.588,ink,{solid:false});
    for(const [j,txt] of labels.entries()){
      const c=forward===1?a+tile*(j+.5):b-tile*(j+.5);
      const stacked=tile<1.156;
      const img=stacked?.347:.484;
      const x=stacked?c:c-forward*(tile*.5-.307);
      foodPicture(S,x,stacked?2.426:2.341,img,stacked?.329:.468,plateKinds.indexOf(request(txt)),.097);
      lsign(S,txt,stacked?c:c+forward*.254,.106,FL+(stacked?2.15:2.337),
        Math.min(stacked?tile-.092:tile-.651,1.437),stacked?.124:.205,face,
        {bg:null,fg:tint,pxPerM:225});
      if(j>0){
        const side=c-forward*tile*.5;
        lbox(S,side-.009,side+.009,.091,.106,FL+2.069,.543,0xc9c6b6,{solid:false});
      }
    }
    lbox(S,a,b,.084,.214,FL+2.024,.024,0xb0a695,{solid:false});
    lbox(S,a+.036,b-.036,.089,.14,FL+2.015,.009,0xfff7da,{solid:false});
  }

  // Chair coordinates are relative to the centre of the seat, facing +z.
  // Each streamed dining room owns its instances, sharing the frame meshes.
  const seatPlans=new Map(),chairQueue=new Map();
  const upholstery=new K.THREE.MeshPhongMaterial({
    vertexColors:true,shininess:24,specular:0x27231d
  });
  function restaurantChair(key){
    if(seatPlans.has(key))return seatPlans.get(key);
    const T=K.THREE,pos=[],col=[],idx=[];
    const stool=key==='red'||key==='bar',tub=key==='cafe',shell=key==='yellow';
    const oak=key==='timber',seat={
      red:0xba3926,bar:0x453a33,yellow:0xeeb627,cafe:0x9b9f95,
      timber:0x775237,black:0x403837,ruby:0x8e3730
    }[key];
    const dark=oak?0x714630:shell?0x747672:key==='red'?0x93291f:0x292928;
    const trim=oak?0xa57444:tub?0x877365:0x605950;
    const point=(p,hex,shade=1)=>{
      pos.push(...p);const c=new T.Color(hex).multiplyScalar(shade);
      col.push(c.r,c.g,c.b);return pos.length/3-1;
    };
    function side(low,high){
      for(let i=0;i<low.length;i++){
        const j=(i+1)%low.length;
        idx.push(low[i],high[i],low[j],low[j],high[i],high[j]);
      }
    }
    function cap(ids,reverse){
      for(let j=1;j<ids.length-1;j++)idx.push(ids[0],ids[reverse?j:j+1],ids[reverse?j+1:j]);
    }
    function post(p,q,r,t,mat,seg=7){
      const start=new T.Vector3(...p),end=new T.Vector3(...q);
      const axis=end.clone().sub(start).normalize();
      const turn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis);
      const row=(base,r)=>Array.from({length:seg},(_,i)=>{
        const a=i*2*Math.PI/seg;
        const u=new T.Vector3(Math.cos(a)*r,0,Math.sin(a)*r).applyQuaternion(turn).add(base);
        return point(u.toArray(),mat);
      });
      const l=row(start,r),h=row(end,t);
      side(l,h);cap(l,true);cap(h,false);
    }
    function pad(x,z,y,w,d,h,rad,mat){
      // Rolled seam above a recessed lower edge.
      let lower;
      for(const [dy,inset,shade] of [[0,.017,.6],[.007,.004,.87],[h*.51,0,1],[h-.006,.004,1],[h,.019,1.11]]){
        const points=[];
        for(let j=0;j<4;j++)for(let i=0;i<=3;i++){
          const t=(j+i/3)*Math.PI*.5;
          const rx=Math.cos(t)*(rad-inset),rz=Math.sin(t)*(rad-inset);
          const a=x+rx+([0,3].includes(j)?1:-1)*(w*.5-rad);
          const b=z+rz+(j<2?1:-1)*(d*.5-rad);
          points.push(point([a,y+dy,b],mat,shade));
        }
        if(!lower)cap(points,true);
        else side(lower,points);
        lower=points;
      }
      cap(lower,false);
    }
    const dz=stool?.137:.168;
    for(const u of [-1,1])for(const v of [-1,1]){
      const x=u*(stool?.142:.173),z=v*dz;
      const xx=x+u*(tub?.034:.016),zz=z+v*(tub?.026:.013);
      post([xx,.008,zz],[xx,.031,zz],.018,.017,0x282627,6);
      post([xx,.03,zz],[x*.921,.427,z*.895],oak?.018:.014,oak?.024:.017,dark);
      if(!stool&&v===-1){
        post([x*.92,.392,z*.89],[x*.99,.803,z-.059],.017,.015,dark);
      }
    }
    for(const s of [-1,1]){
      const z=s*dz*.908;
      post([-.163,.389,z],[.163,.389,z],.015,.015,dark);
      post([s*.155,.386,-dz],[s*.155,.386,dz],.013,.013,trim);
      if(!tub&&!shell){
        const x=s*(stool?.144:.172);
        post([x,.18,-dz],[x,.18,dz],.01,.01,dark);
      }
    }
    if(stool){
      const red=key==='red',r=red?.225:.204;
      post([0,.399,0],[0,.423,0],r*.8,r,dark,18);
      post([0,.423,0],[0,.462,0],r,r,seat,20);
      post([0,.462,0],[0,.471,0],r,r-.012,seat,20);
      post([0,.436,0],[0,.44,0],r+.001,r+.001,red?0xe36446:trim,20);
    }else{
      pad(0,0,.394,.396,.379,.029,.037,dark);
      pad(0,.011,.421,tub?.452:.432,.421,.054,tub?.143:.064,seat);
      // A moulded back is a curved, raked shell, with a gap at the seat.
      const mats=oak?0x97683e:seat;
      function rim(row,bottom){
        for(let i=0;i<12;i++){
          const a=row[i],b=row[i+1],c=row[24-i],d=row[25-i];
          if(bottom)idx.push(a,b,c,a,c,d);
          else idx.push(a,c,b,a,d,c);
        }
      }
      let prior;
      for(const [h,w,c] of [[0,.92,.71],[.044,1,.93],[.86,1,1],[.968,.98,1],[1,.913,1.12]]){
        const row=[];
        for(const back of [false,true])for(let i=0;i<=12;i++){
          const s=(back?i-6:6-i)/6;
          const base=tub?.479:oak?.672:shell?.514:.532;
          const x=s*w*(tub?.225:.211);
          const y=base+(.858-base)*h-.022*s*s;
          const z=-.168-h*.071+(tub?.126:oak?.041:.057)*s*s-(back?.026:0);
          row.push(point([x,y,z],mats,c*(back?.82:1)));
        }
        if(prior)side(prior,row);else rim(row,true);
        prior=row;
      }
      rim(prior,false);
      if(oak){
        for(const x of [-.121,-.06,0,.06,.121])post([x,.459,-.182],[x,.706,-.194],.011,.011,dark);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));
    g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
    seatPlans.set(key,g);return g;
  }
  K.material('gt_seat_occlusion',new K.THREE.MeshBasicMaterial({
    map:K.T.custom('gt_occlusion').tex,transparent:true,depthWrite:false,opacity:.56
  }));
  function floorContact(u,v,w,d) {
    const corners = R(u-w,v-d,u+w,v+d).map(([x,z])=>[x,FL+.016,z]);
    K.quad('gt_seat_occlusion',corners,[0,1,0],[[0,0],[1,0],[1,1],[0,1]]);
  }
  function pedestal(u,v,wide=false,cafe=false) {
    floorContact(u,v,wide?.894:.619,.546);
    if(cafe){
      const [x,z]=P(u,v);
      for(const [y,r,h,mat] of [[.008,.251,.025,0x564d49],[.033,.212,.016,0xbaab91],
                                [.049,.074,.045,0x8d806d],[.09,.053,.542,0x6f6151],
                                [.629,.074,.049,0x8d806d],[.674,.179,.046,0x423b31],
                                [.71,.346,.016,0xb69e7c]]){
        K.cyl({x,z,y:FL+y,r,h,mat,seg:r>.14?24:12,solid:false});
      }
    }else{
      const w=wide?.384:.219,coat=0x353331;
      bx(u-w,u+w,v-.216,v+.216,FL+.008,.027,coat,{solid:false});
      bx(u-w+.014,u+w-.014,v-.202,v+.202,FL+.035,.012,0x474340,{solid:false});
      bx(u-.068,u+.068,v-.068,v+.068,FL+.046,.047,0x514d4b,{solid:false});
      bx(u-.044,u+.044,v-.044,v+.044,FL+.09,.599,0x313031,{solid:false});
      bx(u-w,u+w,v-.141,v+.141,FL+.687,.033,coat,{solid:false});
      const t=wide?.596:.346;
      bx(u-t,u+t,v-.346,v+.346,FL+.708,.017,0xa69681,{solid:false});
    }
  }

  function placeSeat(u,v,yaw,key){
    floorContact(u,v,.457,.441);
    const stool=key==='red'||key==='bar';
    const footX=stool?.158:key==='cafe'?.207:.189;
    const footZ=stool?.15:key==='cafe'?.194:.181;
    const c=Math.cos(yaw-ROT),s=Math.sin(yaw-ROT);
    for(const dx of [-footX,footX])for(const dz of [-footZ,footZ]){
      floorContact(u+c*dx+s*dz,v-s*dx+c*dz,.086,.086);
    }
    if(!chairQueue.has(key))chairQueue.set(key,[]);
    chairQueue.get(key).push([...P(u,v),yaw]);
  }
  function flushSeats(){
    const T=K.THREE,pose=new T.Object3D();
    for(const [key,places] of chairQueue){
      const im=new T.InstancedMesh(restaurantChair(key),upholstery,places.length);
      im.name='고투몰 식당가 · '+({ruby:'자주색',black:'검정',timber:'나무',yellow:'노랑',cafe:'카페',red:'붉은 스툴',bar:'갈색 스툴'}[key])+' 좌석';
      for(const [i,[x,z,yaw]] of places.entries()){
        pose.position.set(x,FL,z);
        pose.rotation.y=yaw;pose.updateMatrix();
        im.setMatrixAt(i,pose.matrix);
      }
      im.computeBoundingSphere();
      K.addMesh(im,{stationaryInstances:true});
    }
    chairQueue.clear();
  }


  function diningSet(S, a, d, occupied = false) {
    const [u0,v0]=Lp(S,a,d);
    floorContact(u0,v0,S.fr.au?.871:.563,S.fr.au?.563:.871);
    lbox(S,a-.594,a+.594,d-.344,d+.344,FL+.709,.016,0xb0a794,{solid:false});
    lbox(S,a-.366,a+.366,d-.158,d+.158,FL+.685,.026,0x3d3b38,{solid:false});
    lbox(S,a-.382,a+.382,d-.215,d+.215,FL+.046,.013,0x393835,{solid:false});
    lbox(S,a-.064,a+.064,d-.064,d+.064,FL+.055,.042,0x4b4944,{solid:false});
    // 08: white 1.2 x 0.7 laminate, black steel bases and padded vinyl chairs.
    lbox(S, a - 0.6, a + 0.6, d - 0.35, d + 0.35, FL + 0.72, 0.04, 0xf3f1e9, { solid: false });
    lbox(S, a - 0.045, a + 0.045, d - 0.045, d + 0.045, FL + 0.03, 0.69, 0x222625, { solid: false });
    lbox(S, a - 0.4, a + 0.4, d - 0.23, d + 0.23, FL + 0.008, 0.04, 0x252927, { solid: false });
    for (const side of [-1, 1]) {
      const cd = d + side * 0.71;
      const [u,v]=Lp(S,a,cd);
      placeSeat(u,v,FACE[side>0?outFace(S):inFace(S)],u>396?'timber':'black');
    }
    if (occupied) { const [x, z] = P(...Lp(S, a, d + 0.71)); K.person(x, FL, z, { sit: true, h: 1.683, rotY: FACE[outFace(S)] }); }
  }
  function diningCove(u,v,a,b,hgt){
    const n=56,y=FL+hgt-.009;
    const rim=(r,s,l,h,mat)=>K.prism(ellipse(u,v,a+r,b+r,n),y+l,y+h,{
      holes:[ellipse(u,v,a+s,b+s,n)],mat,solid:false,top:false
    });
    rim(.124,.078,-.019,.023,0xc8c2b7);
    rim(.085,.019,-.041,.024,0xf3f1eb);
    rim(.032,0,-.039,.02,0x96948f);
    // Each diffuser is closed at its exact contour. A square plane behind
    // it would show at the corners where the ceiling follows the terrain.
    const light={tex:'emit',color:0xeff3f2};
    for(const [h,up] of [[-.006,false],[.003,true]]){
      K.hpoly(light,ellipse(u,v,a+.018,b+.018,n),y+h,up);
    }
    for(let i=0;i<16;i++){
      const t=i*Math.PI/8,[x,z]=P(u+(a+.055)*Math.cos(t),v+(b+.055)*Math.sin(t));
      K.cyl({x,z,r:.008,y:y-.044,h:.005,mat:0x938f85,seg:6,solid:false});
    }
  }


  function westTill(box,a,d,h){
    const dark=0x27282b,cream=0xece6da;
    box(a-.185,a+.185,d-.133,d+.132,h,.036,dark);
    box(a-.026,a+.026,d-.038,d+.043,h+.036,.144,dark);
    box(a-.168,a+.168,d-.063,d+.02,h+.123,.22,dark);
    box(a-.15,a+.15,d-.068,d-.063,h+.146,.176,0x385064);
    for(let i=0;i<3;i++)box(a-.076,a+.119,d-.072,d-.068,h+.178+i*.044,.012,cream);
    box(a+.195,a+.322,d-.09,d+.11,h,.115,0xdad9d2);
    box(a+.204,a+.314,d-.059,d-.048,h+.115,.024,cream);
  }
  // G-013 already belongs to the west corner. Continue across its side
  // passage along the southern edge, clear of G1 and the G3 landing.
  function westernReturn(){
    K.texture('gt_west_ceramic',512,512,(g,w,h)=>{
      const rnd=K.rand(494);
      for(let x=0;x<w;x+=256)for(let z=0;z<h;z+=256){
        const v=238+Math.floor(rnd()*11);
        g.fillStyle='rgb('+v+','+(v-3)+','+(v-7)+')';g.fillRect(x,z,256,256);
        g.fillStyle='#c3bdb6';g.fillRect(x,z,256,1.5);g.fillRect(x,z,1.5,256);
        g.fillStyle='#f6f5ef';g.fillRect(x+2,z+2,254,1);g.fillRect(x+2,z+2,1,254);
      }
      for(let i=0;i<16000;i++){
        g.fillStyle=i%4===0?'rgba(136,122,101,.16)':'rgba(254,254,244,.46)';
        g.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd());
      }
    },[1.2,1.2]);
    const front=14.04,depth=6.06;
    const cream=0xece6da,tile=0xdcd8d2,steel={tex:'metal',color:0xa7a4a2,gloss:.53};
    const dark=0x27282b,frost={tex:'glass',color:0xe0eeef};
    // Relative order from scans 490, 489, 484, 483 and 485. The spans and
    // interior fit-out are approximations within the existing perimeter.
    const walls=[-376.45,-369.4,-363.76,-358.51,-351.97,-345.73];
    const spaces=[
      ['G-014','크리스탈안경','크리스탈안경',0xe7eded,'#eef9fb','#29475b',0x457081],
      ['G-015','모야','모야',0x50473e,'#51453d','#f8eacf',0xb56136],
      ['G-016','스트릿츄러스강남고투몰점','STREET CHURROS',0x25292c,'#262729','#faf0d9',0xba752c],
      ['G-017','1구역 편의점','편의점',0xfaf8f1,'#f8f9f7','#397631',0x5c933e],
      ['G-018','빽다방 반포고투몰점','PAIK’S COFFEE',0x17336c,'#17336c','#fffdf4',0xf6bd25]
    ];
    // Link the two southern landings to the existing ribs at the WC and
    // the long arcade. The west turn clears the imported corner frontage.
    furnish(-361,()=>{
      const aisle=11.39;
      tactilePath([[-380.3,24.6],[-380.3,12.879],[-375.66,12.879],[-375.66,aisle],[-333.5,aisle],[-333.5,16.68]]);
      tactilePath([[-375.66,aisle],[-375.66,5.42],[-376.9,5.42]]);
      tactilePath([[-333.5,aisle],[-333.5,5.4]]);
      for(const [a,b] of [[-333.5,5.4],[-380.3,24.6],[-333.5,16.68]])caution(a,b);
      for(const [s,a] of [[-1,walls[0]],[1,-340.836]]){
        const west=s<0,d=west?16.68:15.34;
        const face=west?'-u':'+u';
        const plaque=(x,y,w,t,m)=>bx(a+s*x-.015,a+s*x+.015,d-w/2,d+w/2,FL+y,t,m,{solid:false});
        const text=(v,y,w,h,txt,fg)=>sg(txt,a+s*.146,d+v,FL+y,w,h,face,{fg,bg:null,pxPerM:217});
        plaque(.073,.469,2.135,1.707,steel);
        plaque(.102,.493,2.079,1.657,0x302e2c);
        plaque(.131,1.699,2.081,.451,0x23384c);
        text(0,1.916,1.748,.236,west?'←  서편 식당가':'서편 식당가  →','#fafcfd');
        const lines=west?['크리스탈안경','모야','스트릿츄러스','1구역 편의점','빽다방','첼로']:['첼로','빽다방','1구역 편의점','스트릿츄러스','모야','크리스탈안경'];
        for(const [j,title] of lines.entries()){
          const h=1.574-.19*j;
          text(s*.675,h,.508,.117,'G-0'+(west?14+j:19-j),'#e4bd75');
          text(-s*.249,h,1.166,.126,title,'#fffcf8');
        }
      }
    });

    const y=FL+3;
    for(const [i,u] of walls.entries()){
      const end=i===0||i===walls.length-1;
      wallV(u,front,end?vS(u)-.033:front+depth,FL,CY,{mat:M.wall,thick:.116});
      bx(u-.081,u+.081,front-.036,front+depth,FL,.12,dark,{solid:false});
      bx(u-.134,u+.134,front-.129,front+.325,FL,3,cream,{solid:false});
      bx(u-.141,u+.141,front-.145,front+.335,FL,.092,steel,{solid:false});
      for(const a of [-.11,.11])bx(u+a-.011,u+a+.011,front-.148,front-.129,FL+.091,2.89,steel,{solid:false});
      for(let j=1;j<5;j++)bx(u-.127,u+.127,front-.136,front-.128,FL+j*.572,.011,0xbcb6ae,{solid:false});
    }
    wallU(walls[0],walls.at(-1),front+depth,FL,CY,{mat:M.wall,thick:.12});
    for(const [index,[unit,name,sign,paint,bg,ink,accent]] of spaces.entries()){
      const u=walls[index],W=walls[index+1]-u,mid=u+W*.5,D=depth;
      const S={fr:{pu:u,pv:front,au:1,av:0,du:0,dv:1}};
      const {box,cyl,bead}=decorPieces(S);
      const caption=(text,a,d,h,w,t,fg=ink,bg=null)=>lsign(S,text,a,d,FL+h,w,t,'-v',{bg,fg,pxPerM:233,offset:.004});
      const center=W*.5;
      const finish=index===0?0xdce6e7:index===3?0xf0ece6:index===1?0xe9dec9:0xe8cfa4;
      // The sill is flush. Cabinet depth and glazed jambs define the
      // walkable opening even during a room-detail switch.
      lquadH(S,.063,W-.063,.047,D-.068,FL+.012,{tex:'gt_west_ceramic',color:finish,gloss:.48},true);
      lquadH(S,.071,W-.071,-.036,.047,FL+.013,steel,true);
      lquadH(S,.06,W-.06,.02,D-.065,FL+2.736,M.ceil,false);
      box(.061,W-.061,-.046,.38,2.277,.702,paint);
      box(.1,W-.1,-.061,.222,2.204,.074,dark);
      box(.136,W-.136,-.069,-.045,2.311,.583,paint);
      box(.149,W-.149,-.073,-.047,2.29,.029,accent);
      // A whole shelf is level in its own assembly. The common support
      // datum must be reapplied at each item when crossing terrain tiles.
      const goods=new Map();
      const sample=(shape,a,d,h,face='-v')=>{
        const key=shape+' '+face;
        if(!goods.has(key))goods.set(key,[]);
        const [x,z]=P(u+a,front+d);
        goods.get(key).push([x,FL+h,z]);
      };
      const stock=()=>{
        for(const [key,positions] of goods){
          const [shape,face]=key.split(' ');
          const ground=relief(positions[0][0],positions[0][2]);
          for(const t of positions)t[1]+=relief(t[0],t[2])-ground;
          displayGoods(K,{name:'고투몰 '+unit+' '+name+' · '+shape,shape,positions,
            angle:FACE[face],ground,floor:'B1',floorY:FL});
        }
      };

      if(unit==='G-014'){
        const glaze={tex:'glass',color:0xeafafc};
        const frost=0xe1e3e1,porcelain=0xe5e6e8,chrome=0xaaa9ad;
        const cool={tex:'emit',color:0xeef2ff};
        const edge=D-.112;
        const caseStart=.539,caseEnd=D-.613;
        // Wall rails with one row of frames at each of six eye levels.
        const span=(W-.907)/4;
        for(let k=0;k<4;k++){
          const x=.454+k*span;
          for(let j=0;j<6;j++){
            const h=.797+j*.205;
            for(let i=0;i<6;i++)sample('eyeglasses',x+span*(i+.5)/6,edge-.158,h);
          }
        }
        for(const x of [1.41,W-1.41])for(let j=0;j<2;j++)for(let i=0;i<7;i++){
          sample('eyeglasses',x-.72+i*.238,.415+j*.254,.779);
        }
        stock();
        // Structural solids are present before the visual stock streams.
        box(.117,W-.117,D-.565,D-.117,.035,.587,porcelain,true);
        for(const x of [1.41,W-1.41]){
          box(x-1.041,x+1.041,.214,.932,.011,.723,porcelain,true);
        }
        for(const x of [.127,W-.594])box(x,x+.467,caseStart,caseEnd,.009,.549,frost,true);
        box(1.827,5.12,3.446,4.193,.016,.826,porcelain,true);
        const [px,pz]=P(u+center+.16,front+4.709);
        K.person(px,FL,pz,{rotY:FACE['-v'],shirt:0xc6d6dd,pants:0x343c48});
        furnish(mid,()=>{
          const pad=0xdadddb,plinth=0x696e76;
          for(let k=0;k<4;k++){
            const x=.454+k*span;
            box(x+.012,x+span-.012,edge-.066,edge,.626,1.672,0xe7e4e3);
            for(const a of [x,x+span-.019])box(a,a+.019,edge-.297,edge,.616,1.682,porcelain);
            for(let j=0;j<6;j++){
              const h=.797+j*.205;
              box(x+.018,x+span-.026,edge-.252,edge-.064,h-.016,.016,pad);
              box(x+.019,x+span-.025,edge-.25,edge-.236,h-.029,.013,cool);
              for(let i=0;i<6;i++){
                const a=x+span*(i+.5)/6;
                box(a-.036,a+.036,edge-.264,edge-.254,h-.037,.025,i%4?0xf4eede:0x97cad2);
              }
            }
            box(x+.022,x+span-.018,edge-.351,edge,2.149,.073,cool);
            box(x+.023,x+span-.024,edge-.472,edge-.116,.622,.035,chrome);
          }
          box(.292,W-.292,edge-.377,edge,2.23,.35,porcelain);
          caption('CRYSTAL OPTICAL',center,edge-.382,2.392,2.611,.185,'#34446c');
          for(let i=0;i<10;i++){
            const x=.136+i*(W-.272)/10;
            box(x+.011,x+(W-.272)/10-.011,D-.58,D-.564,.086,.485,frost);
            box(x+.175,x+.445,D-.602,D-.58,.503,.016,chrome);
          }
          // Contact-lens packs and individual sample cards on both returns.
          const colours=[0xa6c7d3,0x81bcb9,0xd5dfea,0xc2b7da,0xd6c6b0,0x98aabd];
          for(const s of [1,-1]){
            const wall=s>0?.133:W-.133;
            const line=(a,b,d,e,y,h,mat)=>box(wall+s*(s>0?a:b),wall+s*(s>0?b:a),d,e,y,h,mat);
            const step=(caseEnd-caseStart)/4;
            for(let j=0;j<4;j++){
              const d=caseStart+j*step;
              line(.035,.062,d,d+step,.552,1.828,0xdddfe3);
              line(.022,.427,d,d+.029,.559,1.826,porcelain);
              for(let k=0;k<5;k++){
                const y=.683+k*.316;
                line(.057,.371,d+.028,d+step-.014,y-.037,.037,porcelain);
                line(.313,.376,d+.034,d+step-.031,y-.039,.015,cool);
                for(let t=0;t<10;t++){
                  const z=d+.055+t*(step-.056)/10,b=(step-.056)*.091;
                  if((j*31+t*13+k*7)%37===0)continue;
                  const h=.137+((j+k)%3)*.025;
                  line(.107,.308,z,z+b,y,h,colours[(k+j)%6]);
                  line(.306,.314,z+.003,z+b-.003,y+.027,h*.42,0xe8e9df);
                }
              }
              line(0,.49,d+.011,d+step-.022,2.297,.083,chrome);
            }
          }
          for(const x of [1.41,W-1.41]){
            box(x-1.054,x+1.054,.189,.956,.705,.063,steel);
            box(x-1.034,x+1.034,.2,.942,.768,.011,0xf5f3f4);
            box(x-1.04,x+1.04,.203,.22,.779,.176,glaze);
            box(x-1.036,x+1.036,.201,.954,.959,.012,glaze);
            for(const a of [x-1.034,x,x+1.034]){
              box(a-.012,a+.012,.2,.218,.758,.216,chrome);
              box(a-.011,a+.011,.213,.949,.94,.023,chrome);
            }
            box(x-1.043,x+1.043,.197,.222,.937,.027,cool);
            box(x-1.041,x+1.041,.197,.214,.045,.067,plinth);
            caption('크리스탈안경',x,.192,.414,1.16,.151,'#55617a');
          }
          // Consultation counter, curved lens meter, receipt printer, two stools.
          box(1.794,5.151,3.421,4.227,.842,.047,steel);
          box(1.794,5.151,3.421,4.227,.889,.018,porcelain);
          for(const x of [2.64,4.201]){
            cyl(x,2.911,.013,.034,.213,plinth,16);
            cyl(x,2.911,.047,.368,.037,chrome);
            cyl(x,2.911,.415,.072,.219,0x3b4153,20);
            cyl(x,2.911,.487,.012,.203,0x4c5264,20);
          }
          box(2.043,2.512,3.576,4.109,.907,.06,plinth);
          box(2.141,2.422,3.949,4.091,.967,.351,frost);
          bead(2.275,3.818,1.267,.214,.139,frost);
          bead(2.275,3.643,1.25,.111,.089,0x2d3339);
          box(4.12,4.703,3.691,4.091,.907,.064,chrome);
          box(4.367,4.431,3.838,3.91,.971,.173,dark);
          box(4.133,4.689,3.755,3.841,1.132,.369,dark);
          box(4.157,4.664,3.749,3.754,1.153,.312,0x314a67);
          for(let i=0;i<3;i++)box(4.203,4.517-i*.038,3.745,3.749,1.227+.067*i,.018,0xc5d3d9);
        });
      }

      // Short returns protect the dining area below the menu cards.
      const diningTrim=(mat,rail)=>{
        for(const s of [1,-1]){
          const x=s>0?.109:W-.109;
          box(x-.041,x+.041,.358,5.421,.112,.817,mat);
          box(x-.058,x+.058,.336,5.441,.929,.044,rail);
          for(let i=0;i<20;i++)box(x-.044,x+.044,.4+i*.253,.408+i*.253,.118,.807,rail);
        }
      };
      const picture=(key,a,d,h,w,t=w,face)=>foodPicture(S,a,h,w,t,plateKinds.indexOf(key),d,face);

      const clerk=(a,d,shirt)=>{
        const spot=[u+a,front+d],[x,z]=P(...spot);
        holdSpot(spot);
        K.person(x,FL,z,{rotY:FACE['-v'],shirt,pants:0x333944});
      };
      const till=(a,d,h)=>westTill(box,a,d,h);

      if(unit==='G-015'){
        const O=0xd58942,antique=0x938579,glass={tex:'glass',color:0xc5d1d5};
        // Two table runs, facing the laminated partition and open hatch.
        const tables=[.996,4.615];
        box(.118,2.184,3.741,4.345,.016,.842,tile,true);
        box(3.308,W-.13,3.551,4.245,.015,1.124,O,true);
        box(.13,W-.132,5.348,D-.106,.016,.838,steel,true);
        box(.141,.647,2.725,3.561,.012,.791,0xe9e8e3,true);
        for(const x of tables)box(x-.593,x+.593,1.06,1.748,.707,.053,cream,true);
        for(const [k,x] of tables.entries()){
          sample(k?'noodles':'soup',x-.187,1.302,.76);
          sample(k?'gimbap':'cutlet',x+.177,1.502,.76);
        }
        for(const x of [.426,.872,1.309])sample(x<1?'noodles':'soup',x,3.937,.9);
        stock();
        clerk(1.481,4.861,0xf0e7d7);
        furnish(mid,()=>{
          menuPictures();
          diningTrim(0xe2c9a1,0x95673d);
          // Paper menus sit just off the wall. They face inward.
          for(const [s,face] of [[1,'+u'],[-1,'-u']]){
            const a=s>0?.114:W-.114;
            for(let i=0;i<2;i++){
              const d=.879+i*.664;
              box(a-.023,a+.023,d-.277,d+.277,1.329,.742,0x855f4a);
              box(a-.029,a+.029,d-.265,d+.265,1.344,.712,0xffeed1);
              picture((s>0?['gimbap','noodles']:['rice','katsu'])[i],a+s*.031,d,1.784,.446,.404,face);
              lsign(S,(s>0?['김밥','국수']:['덮밥','돈가스'])[i],a+s*.032,d,FL+1.457,.36,.09,face,
                {fg:'#452f21',bg:null,pxPerM:246});
            }
          }
          // Self-service water, cups, and small side dishes.
          box(.128,.684,2.707,3.578,.803,.046,steel);
          box(.158,.544,3.092,3.539,.849,.629,tile);
          box(.524,.601,3.092,3.539,1.318,.16,0x6e6c6a);
          for(const z of [3.211,3.399]){
            cyl(.574,z,1.25,.071,.022,steel);
            cyl(.574,z,1.235,.021,.018,z<3.3?0x276897:0xb64b31);
          }
          box(.522,.671,3.093,3.535,.849,.087,dark);
          for(const x of [.249,.411,.568])for(let j=0;j<5;j++){
            cyl(x,2.875,.849+j*.022,.081,.053,cream);
            cyl(x,2.875,.922+j*.022,.008,.056,steel);
          }
          for(const x of tables){
            pedestal(u+x,front+1.404,true);
            for(const s of [-1,1]){
              const v=front+1.404+s*.708;
              placeSeat(u+x,v,FACE[s>0?'-v':'+v'],x<2?'black':'yellow');
            }
            box(x+.382,x+.558,1.293,1.451,.76,.112,antique);
            box(x+.395,x+.546,1.353,1.369,.872,.047,cream);
            for(const a of [x-.48,x-.372]){
              cyl(a,1.387,.76,.107,.041,steel);
              cyl(a,1.387,.866,.004,.034,dark);
            }
          }
          // Front joinery and side bench.
          for(let i=0;i<14;i++){
            const a=.123+i*.147;
            box(a,a+.143,3.723,3.743,.101,.712,i%2?0xe2e2df:0xdddcdc);
          }
          box(.105,2.219,3.695,4.366,.858,.042,0x724b36);
          box(3.273,W-.12,3.524,4.263,1.139,.053,0x996b41);
          box(3.309,W-.13,3.537,3.554,.061,.067,dark);
          for(const x of [3.456,5.183]){
            cyl(x,3.948,1.192,.266,.106,0xe3d9c9);
            for(let i=0;i<6;i++)cyl(x-.061+i*.023,3.948,1.458,.068+(i%3)*.014,.006,0x997862,6);
          }
          box(2.193,2.219,3.865,4.137,.9,.52,glass);
          till(1.779,4.101,.9);
          caption('반납하는 곳',4.422,3.534,.852,1.19,.157,'#fff1da');
          for(const a of [.812,1.557,2.303]){
            box(a-.343,a+.343,5.307,5.364,.087,.708,0x8f9698);
            box(a-.31,a-.284,5.261,5.317,.298,.393,steel);
          }
          box(.115,3.019,5.274,5.924,.854,.045,steel);
          box(.136,3.046,5.301,5.907,1.728,.064,steel);
          for(const y of [.899,1.792])for(let i=0;i<7;i++){
            const a=.38+i*.393;
            for(let j=0;j<5+i%3;j++){
              cyl(a,5.571,y+.024*j,.026,.107,cream);
              cyl(a,5.571,y+.024*j+.022,.004,.11,tile);
            }
          }
          box(3.043,5.338,5.173,5.937,1.774,.411,steel);
          box(3.013,5.366,5.15,5.956,1.748,.066,0x605d58);
          box(3.156,5.222,5.178,5.234,1.741,.012,{tex:'emit',color:0xfff4cc});
          for(const a of [3.401,4.197,4.945]){
            cyl(a,5.618,.854,.064,.242,dark);
            cyl(a,5.618,.918,.394,.223,steel,16);
            cyl(a,5.618,1.312,.027,.241,0x8c8984,16);
            cyl(a,5.618,1.339,.057,.04,dark);
            for(const s of [-1,1])box(a+s*.256-.052,a+s*.256+.052,5.579,5.657,1.219,.038,dark);
          }
          // Backlit photo strip and orange header from the shop listing.
          box(.162,W-.162,3.333,3.581,1.89,.576,0xf5e7cc);
          box(.17,W-.17,3.329,3.332,2.375,.088,O);
          caption('모 야',1.074,3.325,2.151,1.069,.291,'#47362b');
          for(const [i,label] of ['우동','돈가스','김밥','국수'].entries()){
            const a=2.341+i*.849;
            box(a-.389,a+.389,3.318,3.332,1.932,.391,0xf4efdf);
            picture(['noodles','katsu','gimbap','noodles'][i],a+.191,3.312,2.128,.333);
            caption(label,a-.169,3.314,2.123,.376,.111,'#543831');
          }
          for(const a of [.297,W-.297])box(a-.019,a+.019,3.401,3.426,2.462,.267,dark);
        });
      }

      if(unit==='G-016'||unit==='G-018'){
        const coffee=unit==='G-018';
        const blue=coffee?0x173870:0x373432,vanilla=coffee?0xffd638:0xf8eed4;
        const ring=coffee?0x203b72:0x489e99;
        const edge=coffee?2.936:3.159,top=1.035;
        const tables=coffee?[1.263,W-1.255]:[1.18,W-1.18];
        const tone=coffee?0xc28744:0xc2ac8e;
        const plate=coffee?'icedlatte':'churro';
        for(const [j,x] of tables.entries()){
          box(x-.344,x+.344,.987,1.679,.719,.041,tone,true);
          sample(plate,x-.128,1.214,.76);
          sample(coffee?'icedcoffee':'americano',x+.132,1.445,.76);
        }
        box(.138,W-.138,edge,edge+.766,.011,top-.011,vanilla,true);
        box(.146,W-.146,5.214,D-.118,.012,.858,steel,true);
        const shelf=coffee?2.072:1.719;
        box(.142,.742,edge+.769,5.206,.014,.908,steel,true);
        for(const [j,kind] of (coffee?['americano',plate,'icedcoffee','juice','coffee']:['churro','icedcoffee','churro','americano']).entries()){
          sample(kind,shelf+.244*j,edge+.213,top+.062);
        }
        stock();
        clerk(coffee?3.85:3.327,4.608,coffee?0x293d66:0x47474c);
        furnish(mid,()=>{
          menuPictures();
          diningTrim(coffee?0xecd885:0xd6b697,coffee?0x25406e:0x8c6650);
          for(const x of tables){
            const v=front+1.333;
            pedestal(u+x,v);
            box(x-.356,x+.356,.977,1.689,.748,.014,tone);
            for(const s of [-1,1]){
              const yaw=FACE[s>0?'-u':'+u'];
              placeSeat(u+x+s*.647,v,yaw,coffee?'yellow':'black');
            }
          }
          floorContact(mid,front+edge,(W-.22)/2,.382);
          // Tiled front with a projecting walnut service ledge.
          box(.129,W-.129,edge-.036,edge,.028,.103,blue);
          box(.107,W-.107,edge-.077,edge+.78,top,.061,coffee?0x674532:0x573b29);
          box(.112,W-.112,edge-.049,edge+.612,top+.053,.009,0xb8a17c);
          box(.153,W-.153,edge-.042,edge-.013,.957,.042,{tex:'emit',color:0xffe5b7});
          for(let j=0;j<18;j++){
            const a=.165+j*(W-.33)/18;
            box(a,a+(W-.33)/18-.006,edge-.013,edge,.132,.829,j%2?vanilla:(coffee?0xfad538:0xeee8db));
          }
          if(coffee){
            caption('빽다방',center,edge-.018,.68,1.266,.318,'#142d61');
            caption('PAIK’S COFFEE',center,edge-.018,.374,1.469,.168,'#183968');
          }else{
            caption('STREET CHURROS',center,edge-.017,.341,1.895,.178,'#173c3a');
            caption('츄러스',center,edge-.017,.691,1.128,.367,'#fff4db','#338981');
          }
          till(.802,edge+.347,top+.062);
          // Cups, condiment bottles and a small illuminated counter board.
          for(const a of [W-.465,W-.689,W-.927]){
            for(let i=0;i<7;i++){
              cyl(a,edge+.42,top+.062+.027*i,.116,.054,vanilla);
              cyl(a,edge+.42,top+.166+.027*i,.012,.057,ring);
            }
          }
          box(W-1.767,W-1.228,edge+.125,edge+.272,top+.062,.026,dark);
          box(W-1.701,W-1.291,edge+.162,edge+.193,top+.088,.572,dark);
          picture(coffee?'ice':'twist',W-1.496,edge+.158,top+.445,.374);
          caption(coffee?'아이스커피':'츄러스',W-1.496,edge+.157,top+.167,.359,.092,'#fcf6d9');
          // Espresso machine, filter handles, cup rail and steam wands.
          const x=W-1.026;
          box(x-.629,x+.629,5.193,5.83,.87,.083,dark);
          box(x-.601,x+.601,5.192,5.532,.953,.017,steel);
          for(const a of [x-.567,x+.567])box(a-.044,a+.044,5.295,5.816,.953,.384,steel);
          box(x-.61,x+.61,5.528,5.788,.962,.416,dark);
          box(x-.636,x+.636,5.188,5.843,1.329,.226,steel);
          box(x-.592,x+.592,5.172,5.188,1.367,.135,blue);
          for(const a of [x-.334,x,x+.334]){
            cyl(a,5.348,1.213,.119,.081,dark,14);
            box(a-.023,a+.023,5.103,5.346,1.226,.037,dark);
            cyl(a,5.348,.97,.088,.061,cream);
            for(let i=0;i<3;i++){
              box(a-.094+.069*i,a-.043+.069*i,5.16,5.174,1.427,.021,i?cream:0x8ab682);
            }
          }
          for(const a of [x-.498,x+.498])cyl(a,5.268,1.037,.295,.012,steel,7);
          for(let i=0;i<7;i++)cyl(x-.462+i*.154,5.427,1.555,.111,.059,cream);
          // Grid behind the pass, cooler doors, steel pans and syrup pumps.
          box(.144,W-.152,5.848,5.934,.877,1.448,0xebdfc9);
          for(let j=0;j<7;j++)box(.146,W-.155,5.841,5.848,.953+j*.206,.006,0xb6a78c);
          for(let j=0;j<10;j++){
            const a=.221+j*(W-.426)/10;
            box(a,a+(W-.426)/10-.016,5.196,5.216,.141,.663,0x989997);
            box(a+.065,a+.228,5.168,5.2,.743,.023,steel);
          }
          for(const y of [.87,1.386]){
            if(y>1)box(.176,2.624,5.402,5.852,y-.036,.036,steel);
            for(let i=0;i<10;i++){
              const a=.334+i*.229;
              const tone=[0x96442a,0x9a763e,0xb5c383,0xc78951,0xdfd5ae][i%5];
              cyl(a,5.588,y,.236,.082,tone);
              cyl(a,5.588,y+.236,.063,.039,tone);
              cyl(a,5.588,y+.299,.049,.027,dark);
              cyl(a,5.588,y+.064,.089,.083,cream);
              box(a-.013,a+.096,5.569,5.604,y+.345,.014,cream);
            }
          }
          // Hanging menu boards keep the serving aperture clear.
          const items=coffee?[['coffee','커피'],['ice','아이스커피'],['ice','라떼'],['lemon','에이드']]:
            [['twist','츄러스'],['ice','라떼'],['coffee','커피'],['lemon','에이드']];
          for(const [j,[kind,txt]] of items.entries()){
            const a=center+(1.5-j)*.922;
            box(a-.453,a+.453,edge+.201,edge+.319,1.926,.691,blue);
            picture(kind,a,edge+.195,2.347,.78,.451);
            caption(txt,a,edge+.195,2.024,.692,.114,'#f7efdc');
            box(a-.037,a+.037,edge+.234,edge+.294,2.617,.119,steel);
          }
        });
      }

      if(unit==='G-017'){
        // The shop profile uses 지하식품. Its illuminated strip and the
        // 360-degree directory identify the same bay as 1구역 편의점.
        const cold=0xe6e8e7,border=0x596164,red=0xe45e19,lime=0x85c638;
        const light={tex:'emit',color:0xf9ffff};
        const rack=4.396,hot=1.533,blue=0x2692c4;
        box(.141,hot,.335,1.263,.012,.87,tile,true);
        box(hot+.018,2.731,.234,1.293,.011,.783,blue,true);
        box(rack,W-.141,.429,1.076,.012,.248,steel,true);
        box(.136,W-.126,5.205,D-.102,.012,.213,cold,true);
        for(const a of [.136,W-.668])box(a,a+.532,1.863,5.133,.012,.343,cold,true);
        clerk(.911,1.866,0xf7f5ef);
        furnish(mid,()=>{
          const chips=[0xb93124,0xe4b331,0xe78326,0x78ab48,0xf1d589,0x257699,0x693e28,0x944779];
          const drinks=[0x43875e,0xa55f34,0x603922,0x95bed8,0xe3a32c,0x266183,0xe5e0d8,0x71823a];
          const packageRow=(a,b,z,h,count,j)=>{
            const step=(b-a)/count;
            for(let i=0;i<count;i++){
              if((i*29+j*17)%23===11)continue;
              const q=a+step*i+.011,w=step-.014,k=(Math.floor(i*.477)+j*3)%chips.length;
              const c=chips[k],t=.125+((j*3+k)%5)*.019;
              box(q,q+w,z,z+.164,h,t,c);
              box(q-.003,q+w+.003,z+.035,z+.138,h+t,.013,c);
              box(q+.007,q+w-.007,z-.004,z,h+t*.25,t*.346,k%3?0xfaf0da:0x643432);
              box(q+w*.162,q+w*.82,z-.007,z-.004,h+t*.354,.013,k%3?0x923825:0xffefea);
            }
          };
          for(const a of [.154,1.682,3.249,4.815]){
            const w=1.503;
            box(a,a+w,5.856,5.914,.215,1.981,0x909e9e);
            for(const x of [a+.014,a+w-.014]){
              box(x-.014,x+.014,5.217,5.847,.215,1.951,border);
              box(x-.011,x+.011,5.285,5.302,.291,1.755,light);
            }
            for(let j=0;j<5;j++){
              const h=.279+j*.361;
              box(a+.026,a+w-.026,5.259,5.848,h-.035,.035,cold);
              box(a+.027,a+w-.027,5.251,5.264,h-.034,.015,0x6eb1bf);
              for(let i=0;i<11;i++){
                const x=a+.103+i*.129,idx=(j*5+Math.floor(a)+Math.floor(i*.4))%8;
                if((j*7+i+Math.floor(a)*11)%37===12)continue;
                const c=drinks[idx],t=.14+((idx+2*j)%4)*.028;
                cyl(x,5.412,h,t,.049,c,8);
                cyl(x,5.412,h+.045,.067,.05,(j+i)%4?0xe2e2d5:0xbb3c31,8);
                cyl(x,5.412,h+t,.033,.028,c,8);
                cyl(x,5.412,h+t+.033,.021,.031,idx%3?0xf1f1e9:0x4782aa,8);
              }
            }
            box(a+.023,a+w-.023,5.225,5.856,2.029,.221,0xd6dddc);
            box(a+.038,a+w-.038,5.238,5.274,2.013,.016,light);
            box(a+.038,a+w-.038,5.23,5.242,.225,1.782,frost);
            box(a+.059,a+.091,5.19,5.235,.807,.605,dark);
            caption(a<3?'냉장 음료':'생수 · 음료',a+w*.5,5.219,2.128,.794,.115,'#326078');
          }
          // Inward-facing groceries, a toe kick and price strips on each tier.
          for(const s of [1,-1]){
            const a=s>0?.132:W-.132;
            const slot=(p,q,d,e,h,t,mat)=>box(a+s*(s>0?p:q),a+s*(s>0?q:p),d,e,h,t,mat);
            slot(.018,.073,1.872,5.124,.354,1.802,cold);
            for(let j=0;j<5;j++){
              const h=.386+j*.339;
              slot(.05,.503,1.867,5.127,h-.031,.031,tile);
              slot(.501,.524,1.864,5.13,h-.034,.033,j%2?0xac4931:0x668b35);
              for(let i=0;i<16;i++){
                const d=1.893+i*.201;
                if((j*14+i*7)%29===19)continue;
                const c=chips[(j*5+(s+1)+Math.floor(i*.49))%8];
                const t=.166+((j*3+i)%4)*.018;
                slot(.186,.436,d,d+.193,h,t,c);
                slot(.436,.442,d+.019,d+.169,h+t*.246,.067,0xf1dcaf);
                slot(.524,.529,d+.041,d+.146,h-.032,.03,cold);
              }
            }
          }
          // Front shelves can be seen both from the passage and the till.
          for(const a of [rack+.026,W-.16])box(a-.016,a+.016,.439,1.043,.26,1.75,border);
          box(rack,W-.153,1.023,1.067,.245,1.703,0x72766e);
          for(let j=0;j<5;j++){
            const h=.29+j*.327;
            box(rack,W-.141,.421,1.051,h-.034,.034,steel);
            box(rack,W-.141,.402,.422,h-.031,.017,j%2?0xf1e8d0:lime);
            packageRow(rack+.042,W-.203,.554,h,11,j+2);
          }
          box(rack,W-.141,.433,1.046,1.917,.087,tile);
          box(rack,W-.141,.425,.531,1.909,.011,light);
          for(let j=0;j<2;j++){
            box(.142,hot,.179,.492,.246+j*.293,.027,tile);
            packageRow(.167,hot-.028,.194,.273+j*.293,10,j);
          }
          box(.117,hot,.204,1.266,.882,.059,0x97734e);
          till(.654,.697,.941);
          for(let i=0;i<3;i++)cyl(1.087+i*.121,.401,.941,.181,.055,chips[i*2]);
          // Chest freezer, metal rim and illuminated hot snack cabinet.
          box(hot+.024,2.73,.198,.235,.03,.082,border);
          box(hot+.027,2.712,.231,1.313,.794,.056,cold);
          box(hot+.077,2.668,.275,1.129,.85,.018,frost);
          caption('아이스크림',2.138,.231,.477,.932,.201,'#ffffff');
          box(1.586,2.664,.534,1.123,.868,.068,steel);
          box(1.621,2.627,1.062,1.138,.936,.579,border);
          for(const a of [1.611,2.624])box(a-.014,a+.014,.532,1.061,.936,.557,steel);
          for(let j=0;j<3;j++){
            const h=.956+j*.164;
            box(1.637,2.602,.547,1.067,h-.019,.019,tile);
            for(let i=0;i<7;i++)bead(1.727+i*.127,.761,h+.043,.059,.043,0xd9a257);
          }
          box(1.583,2.657,.511,1.142,1.493,.057,border);
          box(1.614,2.631,.539,.671,1.475,.018,{tex:'emit',color:0xffdda4});
          box(1.626,2.61,.546,.552,.936,.539,frost);
          for(const a of [.158,center+.854]){
            const b=a<1?center-.854:W-.158;
            for(const [j,c] of [lime,0xe69935,red].entries())box(a,b,-.088,-.071,2.366+j*.159,.154,c);
            for(const x of [a+.04,b-.04,(a+b)*.5])box(x-.016,x+.016,-.095,-.087,2.35,.528,cold);
          }
          caption('고 투 몰',center,-.074,2.695,1.254,.242,'#708827','#f8f9f7');
          caption('1구역 편의점',center,-.074,2.436,1.291,.125,'#413b3b','#f8f9f7');
        });
      }

      const merch=unit==='G-014'||unit==='G-016';
      const visit=front-.614;
      const [x,z]=P(mid,visit),arrival={x,z,y:FL,yaw:FACE['-v'],pitchDeg:-8};
      const zone=K.zone({name,sub:unit+' · 위치 추정',floor:'B1',poly:R(u+.06,front-.024,u+W-.06,front+D-.06),y0:FL-.34,y1:y,priority:4});
      zone.mapArrival=arrival;
      if(merch){
        K.interact({shop:name,shopZone:zone,label:name+' · 상품 보기',floor:'B1',r:1.32,x,z,y:FL,yaw:arrival.yaw});
      }
      holdSpot([mid,visit]);
      furnish(mid,()=>{
        const span=Math.min(W-1.21,sign.length*(index===2?.244:index===4?.287:.389));
        if(index!==3)caption(sign,center,-.073,2.608,span,.375,ink,bg);
        caption(unit,W-.422,index===3?-.099:-.073,2.451,.429,.109,ink,bg);
        box(.154,W-.154,.128,.207,2.18,.026,{tex:'emit',color:0xffefcf});
        for(let j=0;j<4;j++){
          const a=.562+j*(W-1.124)/3;
          for(const d of [.762,2.43,4.74])downlight(u+a,front+d,FL+2.732,index!==0);
        }
        for(const a of [.215,W-.215]){
          box(a-.032,a+.032,.017,.118,.1,2.107,steel);
          box(a-.047,a+.047,.002,.135,2.13,.072,steel);
        }
        box(.174,W-.174,D-.092,D-.061,.06,2.54,index===0?0xcee3e7:cream);
        for(const s of [-1,1]){
          const a=center+s*(center-.241);
          box(a-.027,a+.027,.322,D-.082,2.225,.053,accent);
        }
      });
    }
  }


  // A pair of straight runs and two half circles of the same pitch. Only
  // the plates move. Each colour of plate shares its rice and toppings.
  function sushiTrain(S,start,end,d,y,r){
    const T=K.THREE,half=(end-start)*.5,span=half*2,arc=Math.PI*r;
    const path=2*(span+arc),count=48,step=path/count;
    const [cx,cz]=P(...Lp(S,start+half,d));
    const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:28,specular:0x34302e});
    const plates=[];
    function makeDish(kind){
      const xyz=[],rgb=[],normals=[],idx=[],c=new T.Color();
      const enamel=[0x374957,0x843029,0xc4aa63,0xd0ddd7][kind];
      const add=(geometry,x,b,z,color,rx=0)=>{
        if(rx)geometry.rotateX(rx);
        geometry.translate(x,b,z);
        const n=xyz.length/3,p=geometry.attributes.position;
        c.setHex(color);
        for(let i=0;i<p.count;i++){
          xyz.push(p.getX(i),p.getY(i),p.getZ(i));
          const a=geometry.attributes.normal;
          normals.push(a.getX(i),a.getY(i),a.getZ(i));
          rgb.push(c.r,c.g,c.b);
        }
        for(const k of geometry.index.array)idx.push(n+k);
        geometry.dispose();
      };
      const bead=(x,b,z,w,h,l,color)=>add(new T.SphereGeometry(1,9,6).scale(w,h,l),x,b,z,color);
      const profile=[[0,.003],[.053,0],[.061,.001],[.062,.005],[.086,.011],[.109,.027],
        [.109,.031],[.103,.031],[.077,.016],[.061,.014],[0,.014]];
      add(new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),24),0,0,0,enamel);
      const rim=new T.TorusGeometry(.102,.0023,4,24);
      add(rim,0,.031,0,kind===2?0x342826:0xe4cf9a,Math.PI*.5);
      const rice=0xffefd9;
      for(const s of [-1,1]){
        const z=s*.032,x=s*.008;
        if(kind===2){
          add(new T.CylinderGeometry(.029,.027,.044,12),x,.036,z,0x232522);
          add(new T.CylinderGeometry(.025,.025,.002,12),x,.058,z,rice);
          for(let k=0;k<6;k++){
            const q=k*1.0472;
            bead(x+.014*Math.cos(q),.064,z+.014*Math.sin(q),.008,.008,.008,k%2?0xe87221:0xd74c18);
          }
        }else{
          bead(x,.036,z,.048,.021,.024,rice);
          bead(x,.054,z,.062,.012,.027,[0xf68754,0xc64139,0,0xffd460][kind]);
          if(kind===3){
            add(new T.BoxGeometry(.016,.041,.05),x,.041,z,0x272c24);
            add(new T.BoxGeometry(.016,.006,.042),x,.065,z,0x202a23);
          }else if(!kind){
            for(let k=-1;k<=1;k++){
              const line=new T.BoxGeometry(.004,.003,.032);
              line.rotateY(.442);
              add(line,x+k*.021,.065-Math.abs(k)*.002,z,0xffd1b3);
            }
          }
        }
      }
      const geom=new T.BufferGeometry();
      for(const [key,arr] of [['position',xyz],['color',rgb],['normal',normals]])
        geom.setAttribute(key,new T.Float32BufferAttribute(arr,3));
      geom.setIndex(idx);
      const mesh=new T.InstancedMesh(geom,mat,count/4);
      mesh.name='스시마이우 · 회전 접시 '+(kind+1);
      mesh.rotation.y=ROT;mesh.position.set(cx,FL+y,cz);
      mesh.boundingSphere=new T.Sphere(new T.Vector3(),half+r+.18);
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      plates.push(mesh);
      K.addMesh(mesh);
    }
    for(let j=0;j<4;j++)makeDish(j);
    const pose=new T.Object3D();
    function draw(t){
      for(let j=0;j<count;j++){
        const travel=(j*step+t*.158)%path;
        let x,z,angle;
        if(travel<span){
          x=travel-half;z=-r;angle=0;
        }else if(travel<span+arc){
          angle=(travel-span)/r;
          x=half+r*Math.sin(angle);z=-r*Math.cos(angle);
        }else if(travel<2*span+arc){
          x=half-(travel-span-arc);z=r;angle=Math.PI;
        }else{
          angle=Math.PI+(travel-2*span-arc)/r;
          x=-half+r*Math.sin(angle);z=-r*Math.cos(angle);
        }
        pose.position.set(x,0,z);pose.rotation.y=-angle;pose.updateMatrix();
        plates[j%4].setMatrixAt(j>>2,pose.matrix);
      }
      for(let j=0;j<4;j++)plates[j].instanceMatrix.needsUpdate=true;
    }
    draw(0);
    K.onFrame((dt,t,player)=>{
      if(!plates[0].visible||Math.abs(player.y-FL)>2.75)return;
      const x=player.x-cx,z=player.z-cz;
      if(x*x+z*z<22*22)draw(t);
    });
  }

  function westStock(S,name,unit){
    const face=outFace(S);
    const clerk=(x,d,color,outfit)=>{
      const seat=Lp(S,x,d),[px,pz]=P(...seat);
      holdSpot(seat);
      K.person(px,FL,pz,{rotY:FACE[face],outfit,shirt:color,pants:0x323031});
    };
    const samples=new Map();
    const show=(shape,x,d,h)=>{
      const [px,pz]=P(...Lp(S,x,d));
      if(!samples.has(shape))samples.set(shape,[]);
      samples.get(shape).push([px,FL+h,pz]);
    };
    const photo=(key,x,d,h,w,H=w)=>foodPicture(S,x,h,w,H,plateKinds.indexOf(key),d);
    const install=()=>{
      for(const [shape,positions] of samples){
        const ground=relief(positions[0][0],positions[0][2]);
        for(const p of positions)p[1]+=relief(p[0],p[2])-ground;
        displayGoods(K,{name:'고투몰 '+unit+' '+name+' · '+shape,shape,positions,
          angle:FACE[face],ground,floor:'B1',floorY:FL});
      }
    };
    return {clerk,show,photo,install};
  }

  // Opposite fronts of the west food/service islands. Scans 484/499/497
  // and 485/482/481 show the two short passages between the longer ones.
  // The gallery keeps its five light wells and the existing column grid.
  function westIslands(){
    const panel=0xeee7d9,grout=0xcac1ae,frame=0x363537;
    const metal={tex:'metal',color:0xacaeaf,gloss:.49},white=0xf2ede1;
    const lit={tex:'emit',color:0xfff6df},slate=0x374046;
    const units=[
      ['G-025','퍼니과자','퍼니과자',0xa8312b,'#a7312a','#fff8af'],
      ['G-024','터미널 에스프레소 하우스','터미널 에스프레소 하우스',0x232425,'#222425','#f4f1df'],
      ['G-023','그라츠커피랩 반포점','GRAZ COFFEE LAB',0x912e29,'#902e2a','#fff6d7'],
      ['G-026','향기플라워','향기플라워',0x446753,'#446553','#fff5dc'],
      ['G-027','명동얼큰수제비','명동얼큰수제비',0x633928,'#693523','#fffcf1'],
      ['G-028','아로이 팟','아로이 팟',0xe8c358,'#f1d170','#4c321f']
    ];
    // The six partitions stay in place while shop details reload.
    furnish(-356,()=>{
      // Column face dimensions follow the original structure. Only dress
      // the two outer piers with floor equipment so both crossings stay clear.
      const dark=0x252529,frame={tex:'metal',color:0xa49583,gloss:.55};
      for(const [i,u] of [-371,-362.6,-354.2,-345.8].entries()){
        const part=(w,h,t,mat)=>bx(u-w,u+w,-w,w,FL+h,t,mat,{solid:false});
        part(.379,.008,.134,dark);
        part(.372,.14,.017,frame);
        part(.369,2.939,.054,0x8f8476);
        part(.363,2.911,.028,panel);
        for(let j=1;j<5;j++)part(.354,.598*j,.007,frame);
        for(const s of [1,-1]){
          const x=u+s*.348;
          for(const v of [-.348,.348])bx(x-.009,x+.009,v-.009,v+.009,FL+.162,2.761,frame,{solid:false});
        }
        if(i===0||i===3){
          fireStand(u-.044,0);
          // Removable guide at eye level on the face opposite the cabinet.
          bx(u-.411,u-.347,-.284,.284,FL+1.129,.856,0x27424b,{solid:false});
          bx(u-.428,u-.411,-.265,.265,FL+1.159,.451,0xf1e7d5,{solid:false});
          sg(i===0?'화장실':'식당가',u-.414,0,FL+1.804,.486,.126,'-u',{bg:null,fg:'#f5f1e7',pxPerM:238});
          sg(i===0?'↘':'↑',u-.43,0,FL+1.394,.307,.211,'-u',{bg:null,fg:'#1b393d',pxPerM:211});
        }else{
          // Stagger the paper holders on the north and south shoulders.
          for(const s of [-1,1]){
            const face=s>0?'+v':'-v';
            const slab=(d,e,h,t,m)=>bx(u-.239,u+.239,Math.min(s*d,s*e),Math.max(s*d,s*e),FL+h,t,m,{solid:false});
            slab(.351,.398,1.114,.762,frame);
            slab(.398,.407,1.144,.702,white);
            slab(.407,.411,1.659,.186,0x425345);
            sg('고투몰',u,s*.414,FL+1.749,.394,.084,face,{bg:null,fg:'#fff5d8',pxPerM:298});
            sg(s>0?'G1 · G3':'G2',u,s*.411,FL+1.505,.416,.137,face,{bg:null,fg:'#1e3948',pxPerM:271});
            sg('나가는 곳',u,s*.411,FL+1.278,.321,.073,face,{bg:null,fg:'#645038',pxPerM:271});
          }
        }
      }
    });

    const spans=[[-370.932,-362.972],[-360.82,-354.609],[-352.207,-345.58]];
    for(const [i,[unit,name,sign,paint,bg,ink]] of units.entries()){
      const [lo,hi]=spans[i%3];
      const south=i<3,dir=south?1:-1,front=south?4.22:-5.22,back=dir*1.82;
      const u=(lo+hi)/2,W=hi-lo,D=Math.abs(front-back),a=W/2;
      const S={fr:{pu:south?lo:hi,pv:front,au:dir,av:0,du:0,dv:-dir}};
      const face=outFace(S),rear=inFace(S);
      const {box,cyl,bead}=decorPieces(S);
      const caption=(title,x,d,y,w,h,fg=ink,bg=null,toward=face)=>
        lsign(S,title,x,d,FL+y,w,h,toward,{bg,fg,pxPerM:225,offset:.006});
      // Separate opaque columns and high glass. The rear reveals kitchen
      // activity from the centre without exposing service aisles to players.
      const lower=south?.965:1.002;
      box(.018,W-.018,D-.126,D-.016,.009,lower,panel,true);
      box(.018,W-.018,D-.116,D-.024,lower+.009,1.213,{tex:'glass',color:0xd8e4df},true);
      box(0,W,D-.126,D,lower+1.222,1.77-lower,panel);
      for(const x of [0,W-.126]){
        box(x,x+.126,.019,D-.133,.012,2.988,panel,true);
        box(x-.016,x+.142,-.048,.297,.014,2.948,metal);
      }
      box(.127,W-.127,-.034,.285,2.296,.672,paint);
      lquadH(S,.124,W-.124,.017,D-.107,FL+.014,{tex:'gt_west_ceramic',color:south?0xeee0ca:0xe0dfd5},true);
      lquadH(S,.124,W-.124,.024,D-.115,FL+2.811,M.ceil,false);
      const stop=front+dir*.679;
      const [x,z]=P(u,stop);
      const zone=K.zone({name,sub:unit+' · 위치 추정',floor:'B1',
        poly:R(lo+.03,Math.min(front,back),hi-.03,Math.max(front,back)),priority:4,y0:FL-.34,y1:FL+2.99});
      zone.mapArrival={x,z,y:FL,yaw:FACE[face],pitchDeg:-8};
      if(['G-023','G-024','G-026','G-027'].includes(unit)){
        K.interact({shop:name,shopZone:zone,label:name+' · 상품 보기',floor:'B1',r:1.24,x,z,y:FL,yaw:FACE[face]});
      }
      holdSpot([u,stop]);
      const {clerk,show,photo,install}=westStock(S,name,unit);
      furnish(u,()=>{
        menuPictures();
        const span=Math.min(W-1.46,sign.length*(i===2?.231:.34));
        caption(sign,a,-.037,2.613,span,.314,ink,bg);
        caption(unit,.503,-.037,2.46,.412,.102,ink,bg);
        box(.121,W-.121,-.042,.113,2.224,.072,frame);
        box(.145,W-.145,-.026,.091,2.215,.01,lit);
        box(.138,W-.138,D-.139,D,.057,.079,slate);
        box(.133,W-.133,D-.163,D,.968,.069,metal);
        for(let j=0;j<8;j++){
          const x=.133+j*(W-.266)/7;
          box(x-.021,x+.021,D-.131,D-.006,.974,1.269,metal);
          if(j<7)box(x-.002,x+.002,D-.019,D,.119,.844,grout);
        }
        box(.039,W-.039,D-.017,D,2.187,.088,paint);
        caption(sign,a,D+.002,2.54,span,.179,'#38332f',null,rear);
        for(const x of [.65,a-.913,a+.913,W-.65]){
          const [pu,pv]=Lp(S,x,.848);
          downlight(pu,pv,FL+2.807,!south);
        }
        for(const x of [.056,W-.056]){
          box(x-.052,x+.052,-.058,.227,.177,2.053,panel);
          for(let k=0;k<4;k++)box(x-.054,x+.054,-.062,.228,.336+k*.517,.015,grout);
          box(x-.057,x+.057,-.062,.228,.032,.12,frame);
        }
        // End walls are tiled on both returns, with a coloured trim at
        // the same height as the light strip in front.
        for(const x of [0,W]){
          box(x-.01,x+.01,.286,D-.014,.014,.094,slate);
          box(x-.017,x+.017,.293,D-.014,2.297,.063,paint);
          for(let j=1;j<5;j++){
            const d=.297+j*(D-.317)/5;
            box(x-.004,x+.004,d,d+.009,.103,2.794,grout);
            box(x-.005,x+.005,.292,D-.019,j*.572,.008,grout);
          }
        }
      });
      if(unit==='G-025'){
        // Pillow packs: sixteen small illustrations in one atlas and one
        // mesh for the whole display. The crimped top leans into the bin.
        K.texture('gt_packet_print',768,1024,(g,w,h)=>{
          const rnd=K.rand(490);
          const types=['바삭칩','약과','새우','옥수수','초코','버터쿠키','카라멜','젤리',
            '쌀과자','크래커','밤','건망고','고구마','뻥튀기','땅콩','웨하스'];
          const inks=['#ac3030','#e1942c','#eb522c','#f9c63f','#594231','#396978','#c07f45','#286449',
            '#c4903d','#3b7199','#853627','#f0ad16','#97566e','#d7b153','#a74928','#4d8379'];
          for(let k=0;k<types.length;k++){
            g.save();g.translate((k%4)*192,Math.floor(k/4)*256);
            const tone=inks[k];
            g.fillStyle=tone;g.fillRect(0,0,192,256);
            g.fillStyle='rgba(255,248,221,.20)';
            for(let i=0;i<22;i++)g.fillRect(i*9,0,3,256);
            g.fillStyle='#fff1cf';g.fillRect(0,45,192,67);
            g.fillStyle=tone;g.fillRect(0,50,192,3);
            g.font='bold 36px sans-serif';g.textAlign='center';
            g.fillText(types[k],96,97,157);
            for(let j=0;j<21;j++){
              const a=j*2.3999,d=Math.sqrt(j/21);
              const x=96+49*d*Math.cos(a),y=169+34*d*Math.sin(a);
              for(const t of [1,0]){
                g.fillStyle=t?'rgba(55,27,8,.52)':(k===4?'#4d2a1b':['#f0b564','#f5deae','#e89636','#f2c272'][j%4]);
                g.beginPath();g.ellipse(x,y+t*3,13+9*rnd(),9+5*rnd(),j*1.11,0,2*Math.PI);g.fill();
              }
            }
            g.fillStyle='rgba(255,255,244,.56)';
            for(let j=0;j<7;j++)g.fillRect(29+j*3,219,1,13);
            for(let j=0;j<4;j++)g.fillRect(119,214+j*5,43+j*2,2);
            g.restore();
          }
        },[1,1]);
        const oak=0xc78e55,edge=0x83532e;
        const runs=[[.233,3.114],[4.817,W-.233]];
        for(const [p,q] of runs)box(p,q,.086,.989,.012,.449,oak,true);
        box(.196,W-.192,D-.538,D-.137,.013,.353,edge,true);
        box(W-1.439,W-.184,1.044,D-.557,.019,.893,oak,true);
        clerk(6.037,1.417,0xab322e);
        furnish(u,()=>{
          const T=K.THREE,xyz=[],uv=[],ids=[];
          const r=K.rand(489);
          const packet=(x,d,y,w,h,k)=>{
            const start=xyz.length/3;
            const bends=[[0,.92,.007],[.108,.949,.01],[.246,1,.028],[.724,1,.027],[.917,.97,.009],[1,.94,.006]];
            for(const s of [1,-1]){
              for(const [j,[v,width,bulge]] of bends.entries()){
                for(let i=0;i<5;i++){
                  const q=i/4;
                  const z=bulge*(1-Math.pow(2*q-1,2));
                  xyz.push(x-a+(q-.5)*w*width,y+h*v,D/2-d-.027*v+s*z);
                  uv.push((k%4+.027+q*.946)/4,1-(Math.floor(k/4)+.023+(1-v)*.953)/4);
                  if(j&&i){
                    const t=xyz.length/3-1;
                    ids.push(t-6,t-5,t,t-6,t,t-1);
                  }
                }
              }
            }
            for(let i=0;i<4;i++){
              const q=i+start;
              ids.push(q,q+30,q+31,q,q+31,q+1,q+25,q+26,q+56,q+25,q+56,q+55);
            }
          };
          const row=(p,q,y,d,step,seed)=>{
            const n=Math.floor((q-p)/step),w=(q-p)/n;
            for(let j=0;j<n;j++){
              const colour=(seed+Math.floor(j*.322))%16;
              if(r()<.044)continue;
              packet(p+w*(j+.5),d+r()*.017,y,w*.978,.183+(colour%3)*.012+r()*.025,colour);
            }
          };
          for(const [j,[p,q]] of runs.entries()){
            floorContact(u-a+(p+q)/2,front-.38,(q-p)*.53,.624);
            for(let z=0;z<4;z++){
              const d=.089+.217*z,h=.466+z*.161;
              box(p,q,d,d+.234,.452,h-.451,oak);
              box(p,q,d-.021,d,h-.03,.082,edge);
              for(let k=0;k<4;k++){
                const x=p+.09+(q-p)*k/4;
                box(x,x+.136,d-.032,d-.02,h-.014,.052,0xffefc6);
                box(x,x+.027,d-.037,d-.033,h-.016,.055,0xc23821);
                box(x+.038,x+.119,d-.037,d-.033,h+.01,.007,0x885a34);
              }
              row(p+.021,q-.021,h,d+.043,.158,j*9+z*2);
              row(p+.024,q-.024,h,d+.134,.151,j*9+z*2);
            }
            for(const x of [p,q])box(x-.015,x+.015,.079,.994,.052,.963,oak);
            for(let i=0;i<29;i++){
              const x=p+(q-p)*i/29;
              box(x+.005,x+.015,.071,.086,.078,.376,0x996534);
            }
            box(p,q,.067,.092,.051,.057,edge);
          }
          const span=(W-.481)/5;
          for(let j=0;j<5;j++){
            const x=.24+span*j;
            box(x+.001,x+span-.006,D-.205,D-.136,.353,1.727,0x875833);
            box(x,x+.027,D-.561,D-.147,.36,1.791,oak);
            for(let i=0;i<5;i++){
              const h=.408+i*.338;
              box(x+.026,x+span,D-.564,D-.198,h-.027,.027,oak);
              box(x+.023,x+span,D-.578,D-.563,h-.026,.046,i%2?0x9c3921:0xe3a73a);
              row(x+.03,x+span-.014,h,D-.432,.169,j*3+i*2);
            }
            box(x,x+span,D-.612,D-.135,2.074,.07,edge);
            box(x+.03,x+span-.03,D-.593,D-.528,2.06,.015,lit);
          }
          // Receipt till, set just behind the bins.
          const b=W-.739;
          box(b-.644,b+.517,1.026,D-.549,.912,.041,frame);
          box(b-.196,b+.201,1.136,1.35,.953,.079,frame);
          box(b-.036,b+.036,1.225,1.311,1.031,.177,metal);
          box(b-.184,b+.184,1.148,1.224,1.139,.251,frame);
          box(b-.164,b+.164,1.143,1.147,1.161,.20,slate);
          const mesh=new T.BufferGeometry();
          mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
          mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
          mesh.setIndex(ids);mesh.computeVertexNormals();mesh.computeBoundingSphere();
          const m=new T.Mesh(mesh,new T.MeshPhongMaterial({map:K.T.custom('gt_packet_print').tex,side:T.DoubleSide,shininess:16}));
          const [mx,mz]=P(...Lp(S,a,D/2));
          m.name='퍼니과자 · 봉지 과자';m.rotation.y=ROT;m.position.set(mx,FL,mz);K.addMesh(m);
        });
      }

      if(unit==='G-026'){
        const elm=0xbe9566,leaf=0x425744,cocoa=0x6e503d;
        const beds=[[.211,3.121],[4.907,W-.211]];
        for(const [p,q] of beds)box(p,q,.108,1.241,.013,.188,elm,true);
        box(.149,2.821,D-.757,D-.152,.01,.797,white,true);
        box(2.863,W-.154,D-.645,D-.152,.012,.457,leaf,true);
        box(5.051,7.679,1.522,2.081,.014,.833,elm,true);
        clerk(5.327,2.423,0x375648);
        for(let j=0;j<7;j++)show('bouquet',5.825+j*.252,1.793,.875);
        show('flowerbasket',1.642,D-.459,.849);
        furnish(u,()=>{
          const {plant,finish}=cutFlowers(S,W,D);
          // Stepped open trays, each with cut blooms at the low edge and
          // taller sprays inside. Leave a central opening for the cashier.
          for(const [j,[p,q]] of beds.entries()){
            const keys=j?['white','rose','lily','daisy','posy','white','lily']:['rose','daisy','white','gift','lily','daisy','white'];
            for(let tier=0;tier<3;tier++){
              const d=.081+tier*.396,h=.206+.233*tier;
              box(p,q,d,d+.397,.172,h-.172,tier?leaf:0x49644e);
              box(p-.007,q+.007,d-.008,d+.006,h-.144,.128,tier?0xb39265:elm);
              box(p-.014,q+.014,d-.017,d+.022,h-.022,.027,cocoa);
              for(let k=0;k<7;k++){
                const x=p+(q-p)*(k+.5)/7;
                const key=keys[(k+2*tier)%7];
                plant(x,d+.189,h,key,key==='posy'?1.113:.887+.08*Math.sin(k*2.151+j),k+tier*7+j);
                if(k%3===1){
                  box(x-.05,x+.05,d-.017,d-.008,h-.103,.056,0xfeefc6);
                  box(x-.041,x+.027,d-.019,d-.017,h-.082,.006,leaf);
                }
              }
            }
            for(const x of [p,q])for(let tier=0;tier<3;tier++){
              const d=.083+tier*.396;
              box(x-.017,x+.017,d,d+.394,.014,.209+tier*.229,cocoa);
            }
          }
          box(5.021,7.704,1.497,2.107,.847,.028,0x885937);
          for(let i=0;i<23;i++){
            const x=5.068+.113*i;
            box(x,x+.038,1.509,1.522,.081,.762,0xa67b56);
          }
          box(5.169,5.662,1.671,2.029,.875,.068,leaf);
          box(5.246,5.578,1.707,1.803,.943,.19,frame);
          box(5.257,5.567,1.703,1.707,.954,.166,slate);
          caption('꽃다발 · 생화',6.316,1.48,.518,1.49,.244,'#fff2d8','#435c4a');
          // Wrapping bench, upright paper rolls and ribbon spools.
          box(.131,2.842,D-.785,D-.145,.807,.042,elm);
          for(let i=0;i<6;i++){
            const x=.36+i*.155;
            cyl(x,D-.39,.849,.674+i%2*.15,.069,[0xb3af7d,0xd6b1a7,0xbfa283][i%3]);
            cyl(x,D-.39,1.523+i%2*.15,.003,.027,frame);
          }
          for(let j=0;j<4;j++){
            const x=2.01+j*.171;
            for(let i=0;i<3;i++){
              const h=.849+.049*i;
              cyl(x,D-.395,h,.048,.068,[0x873c39,0x6c9370,0xeaafb6,0xddb773][(i+j)%4]);
              cyl(x,D-.395,h+.044,.005,.073,panel);
            }
          }
          for(let i=0;i<8;i++){
            const x=3.201+i*.578;
            plant(x,D-.408,.469,['spray','palm','fern','orchid','heart','spray','gift','palm'][i],.92,i+2);
          }
          box(.278,7.689,D-.404,D-.132,1.796,.044,cocoa);
          for(let i=0;i<14;i++){
            const x=.524+i*.529;
            plant(x,D-.289,1.84,i%3?'posy':'fern',.652,i*3);
          }
          for(const x of [1.04,3.97,6.848]){
            box(x-.021,x+.021,D-.343,D-.288,1.838,.966,metal);
          }
          for(let i=0;i<4;i++){
            const x=1.024+1.969*i;
            cyl(x,.117,2.199,.097,.049,leaf);
            cyl(x,.117,2.183,.028,.018,cocoa);
            plant(x,.117,2.192,'vine',.877,i);
          }
          plant(.537,1.923,.014,'palm',1.324,1);
          plant(1.123,2.201,.014,'spray',1.312,6);
          plant(1.683,2.29,.014,'heart',1.175,8);
          finish();
        });
      }

      if(unit==='G-024'||unit==='G-023'){
        const red=unit==='G-023';
        const joinery=red?0xdeb991:0x212228,soffit=red?0xa3342f:0x191a1b;
        const bar=red?.196:.469,top=red?.989:.886;
        const seats=[a-2.22,a-.941,a+.941,a+2.22];
        const warm=red?0xf2e3c8:0x966333;
        box(red?2.113:.149,W-.149,bar,bar+.644,.014,top-.014,joinery,true);
        if(red)box(.156,2.111,.155,.865,.044,.589,0xb68f69,true);
        box(.145,W-.145,D-.611,D-.137,.014,.859,frame,true);
        clerk(red?3.795:2.22,red?1.322:1.44,red?0x4e4543:0x323039);
        if(red){
          for(let j=0;j<2;j++)for(let n=0;n<5;n++){
            show('cake',.511+n*.319,.422,.807+j*.252);
          }
          for(const [j,b] of ['icedcoffee','icedlatte','coffee'].entries())show(b,2.393+.258*j,.437,1.052);
        }else{
          for(let j=0;j<4;j++)show(j%2?'americano':'coffee',seats[j],.645,.953);
        }
        furnish(u,()=>{
          const edge=red?0xac8764:0x25221c;
          const start=red?2.112:.139;
          box(start,W-.117,bar-.051,bar+.692,top,.063,warm);
          box(start,W-.148,bar-.026,bar+.116,top-.081,.019,lit);
          box(start,W-.151,bar-.026,bar,.054,.082,frame);
          const n=Math.floor((W-start-.138)/.064);
          for(let i=0;i<n;i++){
            const x=start+.008+i*.064;
            box(x,x+.028,bar-.017,bar,.141,top-.232,red?0xcfa676:0x34373d);
          }
          box(.126,W-.124,D-.632,D-.131,.873,.039,metal);
          for(let i=0;i<8;i++){
            const x=.152+i*(W-.294)/8;
            box(x,x+(W-.294)/8-.014,D-.635,D-.61,.111,.694,slate);
            box(x+.091,x+.268,D-.662,D-.635,.701,.022,metal);
          }
          if(red){
            // Split cake tiers with glazed doors and concealed light rails.
            const glass={tex:'glass',color:0xdef1f0};
            box(.197,2.095,.121,.144,.637,.685,glass);
            for(const x of [.173,1.142,2.098])box(x-.021,x+.021,.106,.848,.615,.731,metal);
            for(const h of [.807,1.059,1.329]){
              box(.148,2.11,.101,.874,h-.025,.025,white);
              box(.168,2.1,.121,.179,h-.036,.011,lit);
              if(h<1.2)for(let k=0;k<5;k++){
                const a=.511+k*.319;
                box(a-.061,a+.061,.113,.166,h-.071,.046,0xe6cfa4);
              }
            }
            // Keep the case out of the solid counter's volume.
            box(.15,2.109,.102,.871,1.329,.022,metal);
            westTill(box,4.948,.434,top+.063);
            K.texture('gt_graz_cake',256,192,(g,w,h)=>{
              const oval=(x,y,a,b,c)=>{
                g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.fill();
              };
              g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);
              oval(133,131,104,42,'#e1d4c4');oval(128,128,102,42,'#f8f4e9');
              for(const [j,t] of ['#b57749','#efdcbb','#963f2e','#ebbf78','#ffecce'].entries()){
                const y=125-j*13;
                g.fillStyle=t;g.fillRect(57,y-14,142,15);oval(128,y,71,24,t);
              }
              oval(128,61,71,27,'#ffefd3');
              for(let i=0;i<10;i++){
                const k=i*Math.PI*.2,x=128+Math.sin(k)*55,y=58+Math.cos(k)*19;
                oval(x,y,12,10,'#dc9768');oval(x,y-3,11,9,'#fff7e4');
                oval(x,y-11,8,10,i%2?'#bc2831':'#e54a33');oval(x-3,y-16,2,3,'#ff9f6c');
              }
              oval(128,54,17,8,'#563723');
            },[1,1]);
            for(const [j,t] of ['아메리카노','라떼','케이크','에이드'].entries()){
              const x=a+(j-1.5)*1.034;
              box(x-.505,x+.505,.224,.381,1.773,.573,white);
              if(j===2){
                const point=(dx,h)=>{
                  const [px,pz]=P(...Lp(S,x+dx,.218));
                  return [px,FL+h,pz];
                };
                K.quad({tex:'gt_graz_cake'},[point(-.258,1.961),point(.258,1.961),point(.258,2.294),point(-.258,2.294)],
                  [Math.sin(FACE[face]),0,Math.cos(FACE[face])],[[0,0],[1,0],[1,1],[0,1]]);
              }else photo(['coffee','ice',null,'lemon'][j],x,.218,2.127,.56,.334);
              caption(t,x,.217,1.862,.721,.127,'#432924');
              box(x-.024,x+.024,.291,.334,2.346,.462,metal);
            }
          }else{
            westTill(box,a,.812,top+.063);
            for(const p of seats){
              placeSeat(...Lp(S,p,.123),FACE[rear],'black');
              cyl(p,.644,top+.063,.004,.115,0xd8cabc);
            }
            box(.225,1.512,1.519,2.243,.91,1.106,soffit);
            for(const y of [1.01,1.354,1.698]){
              box(.209,1.529,1.37,1.53,y-.029,.029,edge);
              for(let j=0;j<6;j++){
                const x=.363+j*.198;
                box(x-.083,x+.083,1.391,1.518,y,.234,j%3===1?0xbf8a55:0x333236);
                box(x-.062,x+.062,1.388,1.391,y+.07,.091,0xe6d6a9);
              }
            }
            for(const x of [1.88,3.172,4.478]){
              cyl(x,.799,2.094,.715,.009,frame);
              cyl(x,.799,2.053,.055,.046,metal);
              bead(x,.799,1.982,.074,.091,{tex:'emit',color:0xffdca3});
            }
          }
          // Two-group machine, steam controls, grinder, stacked cups.
          const x=red?1.397:4.745;
          box(x-.578,x+.578,1.745,2.146,.912,.057,metal);
          box(x-.549,x+.549,2.021,2.162,.969,.492,frame);
          for(const m of [-1,1]){
            const c=x+.246*m;
            box(x+.493*m-.028,x+.493*m+.028,1.852,2.194,.966,.419,metal);
            cyl(c,1.858,.969,.089,.063,white);
            cyl(c,1.858,1.189,.074,.076,metal);
            box(c-.017,c+.017,1.569,1.862,1.195,.039,frame);
            cyl(c+m*.177,1.804,1.029,.252,.009,metal,7);
          }
          box(x-.59,x+.59,1.708,2.214,1.263,.22,soffit);
          box(x-.52,x+.52,1.699,1.712,1.298,.122,metal);
          for(let i=0;i<10;i++){
            const b=x-.437+i*.099;
            box(b-.018,b+.018,1.689,1.699,1.336,.041,i%5?frame:lit);
            cyl(b,1.903,1.483,.084,.047,white);
          }
          const g=red?2.329:3.777;
          box(g-.135,g+.135,1.813,2.146,.912,.455,frame);
          cyl(g,1.979,1.367,.086,.085,metal);
          cyl(g,1.979,1.453,.17,.112,0x63412c);
          cyl(g,1.979,1.623,.033,.127,frame);
          for(const x of red?[5.16,5.495,5.83]:[2.957,3.217]){
            for(let i=0;i<9;i++){
              cyl(x,2.043,.912+.033*i,.084,.063,white);
              cyl(x,2.043,.985+.033*i,.011,.065,edge);
            }
          }
        });
      }

      if(unit==='G-027'||unit==='G-028'){
        const broth=unit==='G-027',p=broth?2.516:.197,q=broth?W-.192:W-2.599;
        const x=broth?1.318:W-1.323;
        const oak=broth?0x945f36:0x363330,coral=broth?0x753424:0xebbc54;
        const bar=.81,lip=bar+.053;
        box(x-.352,x+.352,.867,1.565,.721,.041,oak,true);
        box(p,q,.437,1.124,.012,bar-.012,broth?metal:0x242628,true);
        box(.146,W-.146,2.373,D-.136,.014,.843,metal,true);
        clerk(broth?4.419:1.714,1.781,broth?0xce6035:0x313332);
        show(broth?'soup':'noodles',x-.127,1.165,.762);
        show(broth?'dumplings':'shrimprice',x+.119,1.291,.762);
        for(const [j,key] of (broth?['soup','hotpot','dumplings']:['noodles','shrimprice','friedrice']).entries()){
          show(key,p+.441+.419*j,.706,lip);
        }
        furnish(u,()=>{
          const v=Lp(S,x,1.216);
          pedestal(...v);
          for(const s of [-1,1]){
            const [m,n]=Lp(S,x+s*.654,1.216);
            placeSeat(m,n,FACE[s>0?'+u':'-u'],broth?'timber':'ruby');
          }
          // Front of house, pickup rail and display samples.
          box(p-.031,q+.031,.391,1.168,bar,.053,broth?metal:oak);
          box(p-.006,q+.006,.419,.439,.061,.079,frame);
          for(let j=0;j<5;j++){
            const w=(q-p)/5,x=p+w*j;
            box(x+.014,x+w-.01,.421,.442,.147,.589,broth?0x9d9f9d:0x353236);
            if(broth)box(x+.091,x+.228,.405,.426,.676,.017,metal);
          }
          box(p-.006,q+.006,.404,.423,.754,.042,coral);
          westTill(box,q-.659,.789,lip);
          for(let j=0;j<2;j++){
            const m=p+1.75+j*.244;
            for(let k=0;k<9;k++){
              const h=lip+k*.021;
              cyl(m,.801,h,.031,.098,broth?white:0x5e3234);
              cyl(m,.801,h+.027,.006,.101,broth?metal:0x37282a);
            }
          }
          // Hood, enamel burners and stockpots along the far wall.
          box(.123,W-.12,2.331,D-.134,.857,.051,metal);
          box(p-.01,q+.023,2.248,3.211,1.815,.1,frame);
          box(p+.031,q-.024,2.28,3.209,1.915,.457,metal);
          box(p+.019,q-.031,2.265,2.281,1.955,.326,broth?0x869193:0x937c57);
          for(let j=0;j<14;j++){
            const m=p+.15+j*(q-p-.3)/13;
            box(m-.037,m+.037,2.259,2.269,2.033,.173,0x605d59);
          }
          box(p+.131,q-.131,2.343,2.444,1.806,.012,lit);
          for(let j=0;j<4;j++){
            const m=p+.421+j*(q-p-.842)/3,h=.209+(j%3)*.085;
            cyl(m,2.814,.908,.056,.257,frame,16);
            cyl(m,2.814,.964,h,.227,broth?metal:slate,18);
            cyl(m,2.814,.964+h,.028,.237,0xa9a7a6,18);
            for(const s of [-1,1])box(m+s*.255-.047,m+s*.255+.047,2.781,2.849,.902+h,.034,frame);
            cyl(m,2.814,.992+h,.045,.055,frame);
          }
          box(x-.961,x+.961,2.759,3.281,1.703,.041,oak);
          for(let j=0;j<8;j++){
            const m=x-.765+j*.219;
            for(const h of [.908,1.744]){
              cyl(m,2.967,h,.202,.081,[0xb79c65,0x69352b,0x808344,0x834427][j%4]);
              cyl(m,2.967,h+.056,.063,.082,panel);
              cyl(m,2.967,h+.202,.07,.029,slate);
            }
          }
          for(let j=0;j<9;j++){
            const b=.177+j*(W-.33)/9;
            box(b,b+(W-.33)/9-.019,2.338,2.376,.093,.706,slate);
            box(b+.059,b+.202,2.289,2.352,.684,.024,metal);
          }
          // Pictorial hanging rail across the pickup side.
          const dishes=broth?[['수제비','soup'],['만두','dumpling'],['국수','noodles']]:
            [['쌀국수','noodles'],['볶음밥','rice'],['새우','shrimp']];
          for(const [i,[txt,key]] of dishes.entries()){
            const w=(q-p)/3,m=q-w*(i+.5);
            box(m-w*.484,m+w*.484,.228,.391,1.741,.565,coral);
            box(m-w*.453,m+w*.453,.21,.235,1.774,.488,white);
            photo(key,m+w*.224,.206,2.023,w*.432,.448);
            caption(txt,m-w*.231,.203,2.033,w*.413,.147,'#592d20');
            box(m-.019,m+.019,.284,.326,2.304,.502,metal);
          }
          for(const t of [-1,1]){
            const m=x+t*.167;
            cyl(m,1.476,.762,.123,.043,metal);
            cyl(m,1.476,.885,.019,.04,frame);
          }
        });
      }

      furnish(u,()=>{
        // Visitor-facing notice cards on the short returns. The inboard
        // faces use compact boards, the end bays get full-width listings.
        for(const s of [-1,1]){
          const dx=s*dir,at=s<0?0:W,face=dx>0?'+u':'-u',m=D*.5;
          const layer=(h,l,b,e,w,mat)=>{
            const left=at+s*l,right=at+s*b;
            box(Math.min(left,right),Math.max(left,right),m-w/2,m+w/2,e,h,mat);
          };
          const tag=(txt,y,w,h,fg)=>lsign(S,txt,at+s*.067,m,FL+y,w,h,face,{fg,bg:null,pxPerM:211,offset:.006});
          const outside=lo<-370&&dx<0||hi>-346&&dx>0;
          if(outside){
            const width=south?1.452:1.811;
            layer(1.636,.002,.042,.547,width,frame);
            layer(1.584,.042,.051,.57,width-.05,0xf8f0e4);
            layer(.314,.051,.057,1.821,width-.064,paint);
            layer(.016,.051,.056,1.542,width-.25,paint);
            tag(unit,1.977,.593,.147,ink);
            tag(sign,1.682,width-.148,i===2?.122:.153,'#3a3742');
            const info=[['과자','쿠키 · 젤리'],[],['커피','케이크 · 음료'],['꽃다발','생화 · 조화'],[],['쌀국수','볶음밥 · 새우']][i];
            if(i===3||i===0){
              const id='gt_ends_'+unit;
              K.texture(id,512,256,(g,w,h)=>{
                const rnd=K.rand(490+i);
                g.fillStyle=i?'#f1ded8':'#f5da93';g.fillRect(0,0,w,h);
                for(let j=0;j<26;j++){
                  const x=rnd()*w,y=rnd()*h;
                  g.save();g.translate(x,y);g.rotate(j*1.21);
                  if(i){
                    const color=['#dc6c74','#fff9ee','#f3ae61','#b93b4b'][j%4];
                    for(let k=0;k<8;k++){
                      g.rotate(Math.PI/4);g.fillStyle=color;
                      g.beginPath();g.ellipse(0,19,11,22,0,0,Math.PI*2);g.fill();
                    }
                    g.fillStyle='#a57526';g.beginPath();g.arc(0,0,8,0,Math.PI*2);g.fill();
                  }else{
                    g.fillStyle=['#ab4128','#317f61','#e77834','#7c4a40'][j%4];
                    g.fillRect(-18,-33,36,66);g.fillStyle='#fff0cd';g.fillRect(-18,-25,36,24);
                    g.fillStyle='#fcc85d';g.beginPath();g.arc(0,17,11,0,Math.PI*2);g.fill();
                  }
                  g.restore();
                }
              },[1,1]);
              const X=at+s*.061;
              function corner(v,h){
                const [x,b]=P(...Lp(S,X,m+v));
                return [x,FL+h,b];
              }
              const q=(width-.226)/2;
              K.quad({tex:id},[corner(s*q,.979),corner(-s*q,.979),corner(-s*q,1.486),corner(s*q,1.486)],
                [Math.sin(FACE[face]),0,Math.cos(FACE[face])],[[0,0],[1,0],[1,1],[0,1]]);
            }else{
              foodPicture(S,at+s*.061,1.229,.912,.507,plateKinds.indexOf(i===2?'ice':'noodles'),m,face);
            }
            tag(info.join(' · '),.779,width-.17,.13,'#573b27');
          }else if((dx===1)!==south){
            layer(.464,.005,.032,1.39,1.159,paint);
            tag(sign,1.69,.978,.117,ink);
            tag(unit,1.506,.513,.073,ink);
          }
        }
      });

      install();
    }
  }


  // The G1/G2/G4 returns are condensed to fit the sloping street outline.
  // Frontage order comes from scans 474–477 / 501–506. The cross-aisle
  // to the G4 passage and the G2 landing remain separate at both ends.
  function westRim(){
    const ivory=0xf9f6e9,tile=0xe8e1d5,slate=0x303439,walnut=0x785541;
    const steel={tex:'metal',color:0xb9b4ac,gloss:.52},lit={tex:'emit',color:0xfff4de};
    const units=[
      [9,'어더어사 고투몰점','어더어사',0xc79695,'#462c29'],
      [8,'소림사 고투몰점','소 림 사',0xecece5,'#534236'],
      [7,'라밥','라밥   김밥 맛집',0xefbf59,'#285467'],
      [6,'반포수선','반포수선',0xffffff,'#273d63'],
      [5,'삼촌네','삼촌네',0xf9efd2,'#b04026'],
      [4,'용우동','용우동',0xb44126,'#fff5c8'],
      [3,'두리원','반포교자   두리원',0xede7d4,'#523c2f'],
      [2,'메가커피고투몰점','MEGA MGC COFFEE',0xf2b42c,'#291f18'],
      [1,'반포수입상회','반포수입상회',0x41352c,'#fff1cd'],
      [19,'첼로(Wash & Clean)','첼로   Wash & Clean',0x3e4654,'#f7f0e4']
    ];
    const walls=[-375.796,-371.416,-366.849,-362.539,-357.742,-353.011,-347.815];
    const spur=[-335.06,-330.588,-326.056,-321.28];
    for(const [i,[id,name,label,paint,ink]] of units.entries()){
      const near=id<=3,wash=id===19;
      const unit='G-'+String(id).padStart(3,'0');
      const ends=wash?[-345.73,-340.836]:near?spur:walls;
      const idx=wash?0:near?i-6:i,l=ends[idx],r=ends[idx+1];
      const W=r-l,a=W/2,u=l+a,s=near?-1:1;
      const D=wash?2.622:near?3.078:3.292,v=wash?14.04:near?-10.238:-11.722;
      const back=v+s*D;
      const S={uc:u,fr:{pu:l,pv:v,au:1,av:0,du:0,dv:s},r:id*.101,num:unit,returns:[.05,.05],recess:[0,0]};
      const {box,cyl,bead}=decorPieces(S);
      const face=outFace(S);
      const caption=(str,x,d,b,w,h,fg=ink,bg=null,toward=face)=>
        lsign(S,str,x,d,FL+b,w,h,toward,{bg,fg,pxPerM:233,offset:.006});
      if(!wash)wallV(l,v,near&&idx===0?vN(l)+.05:back,FL,CY,{thick:.116,mat:M.wall});
      if(idx===ends.length-2)wallV(r,v,near?vN(r)+.05:back,FL,CY,{thick:.116,mat:M.wall});
      wallU(l,r,back,FL,CY,{thick:.109,mat:M.wall});
      box(.069,W-.069,-.049,.326,2.297,.701,{color:paint,tex:'emit'});
      box(.071,W-.071,-.074,.199,2.219,.078,slate);
      for(const x of [.073,W-.073]){
        box(x-.067,x+.067,-.088,.285,.017,2.992,tile);
        box(x-.071,x+.071,-.094,.289,.013,.117,slate);
      }
      lquadH(S,.062,W-.062,.054,D-.056,FL+.013,{tex:'gt_west_ceramic',color:near?0xe6dbcb:0xe7e3da},true);
      lquadH(S,.062,W-.062,.034,D-.056,FL+2.777,M.ceil,false);
      const [x,z]=P(u,v-s*.543);
      const zone=K.zone({name,sub:unit+' · 위치 추정',floor:'B1',poly:R(l+.061,Math.min(v,back),r-.061,Math.max(v,back)),
        y0:FL-.34,y1:FL+2.997,priority:4});
      zone.mapArrival={x,y:FL,z,yaw:FACE[face],pitchDeg:-9};
      holdSpot([u,v-s*.543]);
      if([1,2,4,5,19].includes(id))K.interact({x,z,y:FL,yaw:FACE[face],floor:'B1',shop:name,shopZone:zone,r:1.17,label:name+' · 상품 보기'});
      furnish(u,()=>{
        const sw=Math.min(W-1.121,label.length*(label.length<10?.344:.194));
        caption(label,a,-.054,2.627,sw,.322);
        caption(unit,.394,-.055,2.454,.403,.099);
        box(.141,W-.141,-.012,.084,2.208,.011,lit);
        for(const x of [.495,a,W-.495]){
          for(const d of [.693,D-.683])downlight(u-a+x,v+s*d,FL+2.772,id!==6);
        }
        for(const x of [.166,W-.166]){
          box(x-.022,x+.022,-.03,.096,.08,2.13,steel);
          box(x-.021,x+.021,.062,D-.061,2.182,.046,steel);
        }
        box(.098,W-.098,D-.083,D-.059,.047,2.492,tile);
        box(.098,W-.098,D-.087,D-.082,2.362,.122,paint);
      });
      const {clerk,show,photo,install}=westStock(S,name,unit);
      if(id===6){
        holdSpot(Lp(S,.834,1.457));
        furnish(u,()=>{
          alterations(S,W,D);
          box(1.576,W-.115,.537,.597,1.931,.232,ivory);
          for(const x of [1.692,W-.25])box(x-.007,x+.007,.552,.566,2.163,.606,steel);
          caption('바지  ·  치마  ·  재킷  수선',(1.576+W-.115)*.5,.533,2.045,2.052,.18,'#7a3528');
        });
      }
      if(id===5){
        holdSpot(Lp(S,W-.568,D-.499));
        furnish(u,()=>{
          sockShop(S,W,D,true);
          box(.134,W-1.08,D-.291,D-.262,2.274,.036,steel);
          for(const x of [.198,W-1.176])box(x-.019,x+.019,D-.288,D-.071,2.274,.056,steel);
          for(const [j,kind] of ['blouse','jacket','stripedshirt','knitwear','cardigan','shirt'].entries()){
            const x=.483+.571*j;
            shopSample(S,x,D-.281,FACE[face],kind,7,j,2.231,.838,.916);
            box(x-.006,x+.006,D-.293,D-.268,2.162,.127,steel);
          }
        });
      }

      if(id===1){
        // Folded knitwear at knee height, rack of windbreakers behind.
        const mask={skip:['top','bottom','n','s','e','w']};
        for(const [b,c,d,e] of [[.181,a-.648,.177,.808],[a+.653,W-.188,.125,.802],
          [.712,a-.224,D-1.044,D-.269],[a+.069,W-.834,D-1.044,D-.248]]){
          lbox(S,b,c,d,e,FL,.877,0,mask);
        }
        box(.175,.596,1.14,D-.341,.017,.78,walnut,true);
        box(W-.653,W-.155,1.137,1.924,.011,.944,tile,true);
        clerk(W-.48,2.334,0x574751,'blouse');
        furnish(u,()=>{
          for(const [b,c,d,e,kind,k] of [[.181,a-.648,.177,.808,'knitwear',4],[a+.653,W-.188,.125,.802,'shirt',9]]){
            salesCounter(S,b,c,d,e,kind,k);
          }
          for(let j=0;j<5;j++){
            const y=.793+.254*j;
            box(.14,.611,1.121,D-.335,y,.028,ivory);
            for(let k=0;k<5;k++){
              const d=1.137+k*.287;
              for(let m=0;m<3+(j+k)%2;m++)
                box(.162,.521-.015*m,d,d+.247,y+.028+m*.048,.047,fabricDye(S,'knitwear',k+m,j));
            }
          }
          for(const x of [.173,.58])for(const d of [1.153,D-.374])
            box(x-.015,x+.015,d-.018,d+.018,.797,1.247,steel);
          faceRail({...S,showKind:'stripedshirt'},.752,D-.607,a-1.016,3);
          faceRail({...S,showKind:'jacket'},a+.109,D-.578,a-.982,9);
          box(W-.689,W-.127,1.124,1.939,.955,.044,walnut);
          westTill(box,W-.485,1.531,.999);
          for(const x of [.539,W-.616]){
            box(x-.008,x+.008,.542,.558,1.96,.806,steel);
            box(x-.234,x+.234,.536,.57,1.822,.203,ivory);
            caption(x<1?'니트':'셔츠',x,.529,1.924,.344,.12,'#58352e');
          }
        });
      }

      if(id===9){
        // A privacy partition, a rolling stool, and small cards standing
        // under strip lights. Preserve the sightline to the second counter.
        const rose=0xd7a59f,dark=0x514045;
        const panel={tex:'glass',color:0xd9e5e7};
        const cases=[[.17,1.716,.167,1.025],[a+.655,W-.181,.225,.942]];
        for(const [b,c,d,e] of cases)box(b,c,d,e,.018,1.039,ivory,true);
        box(.126,1.88,1.953,2.044,.024,2.104,tile,true);
        box(1.793,1.882,2.041,D-.108,.019,1.866,tile,true);
        box(2.292,W-.083,D-.583,D-.11,.019,.862,rose,true);
        clerk(W-.852,1.469,0x574843,'cardigan');
        for(const [i,[b,c,d]] of cases.entries()){
          const w=(c-b-.168)/3;
          for(let j=0;j<3;j++)for(let k=0;k<2;k++){
            const x=b+.084+(j+.5)*w,z=d+.185+.251*k;
            const shape=i?['earrings','hairclip','bracelet'][j]:k?'earrings':'piercingstuds';
            for(let m=-1;m<=1;m++)show(shape,x+m*w*.29,z,1.133);
          }
        }
        furnish(u,()=>{
          for(const [i,[b,c,d,e]] of cases.entries()){
            const top=1.057;
            box(b,c,d-.024,d-.002,.089,.827,i?rose:0xdea9ad);
            box(b-.026,c+.026,d-.036,e+.005,top,.035,steel);
            caption(i?'귀걸이':'피어싱',.5*(b+c),d-.028,.586,.645,.162,'#573934');
            box(b+.034,c-.034,d+.031,e-.015,1.092,.017,dark);
            for(const x of [b+.019,c-.019]){
              for(const z of [d-.006,e-.013])box(x-.012,x+.012,z-.009,z+.009,1.087,.291,steel);
              box(x-.003,x+.003,d,e-.018,1.092,.284,panel);
            }
            box(b,c,d-.008,d-.002,1.092,.285,panel);
            box(b-.019,c+.019,d-.015,e+.016,1.376,.014,panel);
            box(b,c,d-.018,d+.019,1.377,.018,steel);
            box(b,c,d,d+.018,1.357,.021,lit);
            for(let j=0;j<3;j++){
              const w=(c-b-.168)/3,x=b+.084+(j+.5)*w;
              for(let k=0;k<2;k++){
                const z=d+.185+.251*k;
                box(x-w*.462,x+w*.462,z-.113,z+.113,1.109,.024,j===1?ivory:0xecd4d3);
              }
            }
          }
          for(const r of [0,1,2]){
            const y=1.125+r*.357;
            box(2.361,W-.144,D-.308,D-.114,y-.031,.031,ivory);
            for(let j=0;j<7;j++){
              const x=2.512+j*.269;
              box(x-.079,x+.079,D-.177,D-.148,y,.169,(j+r)%2?0x503c3e:ivory);
              for(let k=0;k<2;k++){
                const q=x+.061*k-.031;
                bead(q,D-.19,y+.108,.016,.016,j%3?0xc3995e:steel);
                cyl(q,D-.19,y+.049,.059,.005,steel);
                bead(q,D-.19,y+.042,.016,.022,j%2?0xa5aac5:0xf7f1df);
              }
            }
          }
          westTill(box,3.483,D-.361,.881);
          for(const x of [.175,1.837])box(x-.025,x+.025,1.929,2.081,.039,2.145,steel);
          box(.181,1.833,1.923,1.954,1.325,.743,rose);
          caption('피어싱',1.01,1.914,1.696,.775,.2,'#563b3c');
          cyl(1.01,1.528,.014,.048,.189,slate);
          cyl(1.01,1.528,.062,.427,.028,steel);
          cyl(1.01,1.528,.489,.082,.217,dark);
          box(.139,1.337,D-.552,D-.093,.019,.859,ivory);
          box(.124,1.369,D-.566,D-.088,.878,.024,steel);
        });
      }

      if(wash){
        // Front repair samples, tins and polishes on the back wall,
        // brushes and replacement laces on the ochre slotted panel.
        const yellow=0xe9983d,walnut=0x69452e,pale=0xc5d8e7;
        const colors=[0x30579b,0xa83628,0xdcb92c,0x323432,0xced5d6,0x246358];
        const counters=[[.185,a-.562,.102,.899],[a+.584,W-.153,.166,.783]];
        for(const [b,c,d,e] of counters)box(b,c,d,e,.022,.734,walnut,true);
        box(.105,W-.097,D-.451,D-.112,.022,.738,pale,true);
        box(.092,.473,.916,D-.47,.012,1.891,walnut,true);
        clerk(W-.799,1.345,0x455245,'knit');
        for(const [i,[b,c,d]] of counters.entries())for(let j=0;j<4;j++){
          const x=b+(c-b)*(j+.5)*.25;
          if(i){
            for(let k=0;k<2;k++)show(['loafer','clog','shoe','ankleboot'][j],x,d+.164+.138*k,.801);
          }else{
            for(let k=0;k<3;k++)show('barsoap',x,d+.143+k*.116,.832);
          }
        }
        furnish(u,()=>{
          for(const [i,[b,c,d,e]] of counters.entries()){
            box(b,c,d-.012,d,.093,.51,ivory);
            box(b,c,d-.016,d,.615,.11,i?yellow:pale);
            box(b-.019,c+.019,d-.019,e+.012,.756,.045,ivory);
            caption(i?'구두 · 운동화':'신발 관리용품',(b+c)*.5,d-.021,.357,1.013,.115,'#253750');
            if(!i)for(let j=0;j<4;j++){
                const x=b+(c-b)*(j+.5)*.25;
                box(x-.184,x+.184,d+.068,d+.47,.801,.031,colors[j]);
                for(let k=0;k<3;k++){
                  const xx=x+(k-1)*.111;
                  cyl(xx,e-.178,.801,.246,.048,colors[(j+k)%6]);
                  cyl(xx,e-.178,.853,.091,.049,ivory);
                  cyl(xx,e-.178,1.047,.034,.026,slate);
                }
            }
          }
          westTill(box,W-.944,.614,.801);
          for(const x of [.143,1.285,2.484,3.581,W-.143])
            box(x-.017,x+.017,D-.421,D-.138,.76,1.478,steel);
          for(let j=0;j<4;j++){
            const y=.76+.334*j;
            box(.122,W-.131,D-.456,D-.116,y,.035,ivory);
            box(.122,W-.131,D-.47,D-.448,y-.007,.061,slate);
            for(let k=0;k<4;k++){
              const x=.693+k*1.16;
              for(let m=-3;m<=3;m++){
                const p=x+.126*m,clr=colors[(j*2+k)%6];
                if((j+k)%3===0){
                  for(let n=0;n<3;n++){
                    cyl(p,D-.289,y+.035+n*.069,.058,.058,clr);
                    cyl(p,D-.289,y+.093+n*.069,.011,.059,steel);
                  }
                }else if((j+k)%3===1){
                  box(p-.058,p+.058,D-.358,D-.229,y+.035,.205,clr);
                  box(p-.045,p+.045,D-.362,D-.355,y+.147,.052,pale);
                }else{
                  cyl(p,D-.284,y+.035,.204,.053,clr);
                  cyl(p,D-.284,y+.084,.084,.054,ivory);
                  cyl(p,D-.284,y+.239,.026,.039,slate);
                }
              }
              box(x-.105,x+.105,D-.478,D-.469,y-.006,.05,yellow);
            }
          }
          box(.473,.492,.92,D-.476,.547,1.417,yellow);
          for(let j=0;j<5;j++)for(let k=0;k<4;k++){
            const d=1.014+j*.22,y=.653+k*.314;
            box(.494,.506,d-.073,d+.073,y,.214,colors[(k+j)%6]);
            box(.505,.545,d-.056,d+.056,y+.029,.128,k%2?ivory:walnut);
            box(.507,.511,d-.063,d+.063,y+.171,.031,ivory);
          }
        });
      }

      if(id===2||id===8){
        const bake=id===8,metal=0x94918c,edge=bake?0xb99b79:0x312522;
        const glass={tex:'glass',color:0xe7efef};
        const accent=bake?0xf6f0e8:0xffcd2f;
        const left=bake?.16:.853,end=W-.168;
        box(left,end,.23,.934,.018,.819,accent,true);
        box(.137,W-.137,D-.839,D-.116,.018,.84,steel,true);
        if(!bake)box(.167,.757,.155,.598,.014,1.716,slate,true);
        clerk(bake?W-1.168:2.396,1.475,bake?0xb19889:0x363638,bake?'cardigan':'shirt');
        if(bake){
          for(let j=0;j<3;j++){
            const y=.994+.243*j;
            for(let k=0;k<2;k++)for(let m=0;m<8;m++){
              const first=['soborobun','pastry','saltbread'][j];
              show(k?['applebun','breadloaf','pastry'][j]:first,.424+.173*m,.415+.233*k,y);
            }
          }
          show('cupandsaucer',2.31,.392,.899);
          show('coffee',2.641,.397,.899);
        }else{
          for(const [k,key] of ['icedcoffee','icedlatte','juice','americano'].entries())
            show(key,1.188+k*.245,.387,.899);
          for(const [k,key] of ['cake','donut','pastry'].entries())
            show(key,3.157+k*.351,.427,.899);
        }
        furnish(u,()=>{
          menuPictures();
          box(left-.027,end+.024,.169,.962,.837,.062,bake?ivory:slate);
          box(left,end,.205,.23,.035,.083,edge);
          box(.117,W-.125,D-.861,D-.094,.858,.054,steel);
          for(let j=0;j<6;j++){
            const w=(W-.34)/6,x=.17+j*w;
            box(x+.006,x+w-.006,D-.853,D-.827,.138,.679,metal);
            box(x+.063,x+w-.067,D-.861,D-.853,.206,.466,steel);
            box(x+w*.244,x+w*.756,D-.89,D-.853,.741,.024,slate);
          }
          westTill(box,bake?W-.962:2.444,.545,.899);
          if(bake){
            for(const x of [.224,1.849]){
              for(const d of [.288,.864])box(x-.016,x+.016,d-.012,d+.014,.899,.776,steel);
              box(x-.002,x+.002,.29,.865,.899,.764,glass);
            }
            box(.21,1.861,.238,.289,.899,.064,edge);
            box(.214,1.858,.268,.274,.963,.693,glass);
            for(let k=0;k<3;k++){
              const y=.994+.243*k;
              box(.223,1.849,.301,.859,y-.026,.026,k===0?walnut:0xbaa392);
              box(.227,1.846,.277,.302,y-.049,.042,edge);
              box(.264,1.809,.31,.332,y+.177,.014,lit);
              caption(['소보로','페이스트리','소금빵'][k],1.021,.263,y-.016,.329,.075,'#442919','#fffcf5');
            }
            box(.198,1.875,.242,.896,1.666,.051,ivory);
            box(.732,1.909,1.157,1.27,1.693,.562,ivory);
            caption('오늘 구운 빵',1.32,1.149,1.979,.936,.157,'#70482a');
            for(const x of [.777,1.864])box(x-.007,x+.007,1.173,1.191,2.253,.516,steel);
            caption('소 림 사',a,.196,.482,1.205,.271,'#665042');
            for(const x of [.58,W-.58])for(let j=0;j<2;j++){
              box(x-.313,x+.313,D-.464,D-.102,1.432+j*.391,.031,walnut);
              for(let m=0;m<4;m++){
                const c=x-.219+.145*m,y=1.463+.391*j;
                box(c-.062,c+.062,D-.369,D-.168,y,.229,m%2?0xfeedd4:0xb7946f);
                box(c-.047,c+.047,D-.373,D-.363,y+.105,.059,0x775940);
              }
            }
          }else{
            const x=.462;
            box(x-.278,x+.278,.122,.157,.741,.942,ivory);
            box(x-.249,x+.249,.113,.126,.987,.673,slate);
            box(x-.228,x+.228,.106,.119,1.014,.619,lit);
            box(x-.173,x+.173,.087,.128,.833,.066,slate);
            box(x-.089,x+.089,.071,.093,.787,.06,ivory);
            for(let j=0;j<3;j++)for(let k=0;k<2;k++)photo(['coffee','ice','lemon'][(k+j)%3],x+(k-.5)*.206,.098,1.137+j*.176,.154);
            caption('주문',x,.14,.631,.292,.117,'#ffd249');
            const lip=W-.417;
            box(2.939,lip,.259,.264,.899,.282,glass);
            for(const x of [2.939,lip-.006])box(x,x+.006,.264,.845,.899,.282,glass);
            box(2.923,lip+.012,.247,.862,1.181,.027,metal);
            caption('MEGA   MGC   COFFEE',a+.304,.198,.514,2.185,.194,'#2e2217');
            for(let j=0;j<3;j++){
              const w=(W-.524)/3,x=.262+w*(j+.5);
              box(x-w*.5+.009,x+w*.5-.01,D-.247,D-.126,1.776,.723,slate);
              photo(['coffee','ice','lemon'][j],x-.309,D-.251,2.137,.502);
              caption(['아메리카노','카페라떼','레모네이드'][j],x+.268,D-.252,2.183,.544,.116,'#ffce39');
              caption(['커피','라떼','에이드'][j],x+.267,D-.252,2.018,.317,.077,'#f7f2e7');
            }
          }
          // A rear espresso machine with two brew heads, steam wand
          // and a separate bean grinder. Both sit on the same worktop.
          const x=bake?1.682:2.922,d=D-.573;
          box(x-.562,x+.562,d-.239,d+.32,.912,.062,steel);
          box(x-.534,x+.534,d+.067,d+.271,.974,.411,slate);
          for(const sign of [-1,1]){
            const c=x+sign*.24;
            cyl(c,d-.094,.974,.089,.064,ivory);
            cyl(c,d-.094,1.165,.091,.081,steel);
            box(c-.02,c+.02,d-.379,d-.083,1.167,.041,slate);
            cyl(c+sign*.18,d-.186,1.029,.225,.011,metal);
          }
          box(x-.571,x+.571,d-.206,d+.257,1.254,.212,edge);
          for(let j=0;j<8;j++){
            const c=x-.435+j*.124;
            box(c-.027,c+.027,d-.213,d-.205,1.341,.036,j%4?metal:lit);
            cyl(c,d+.046,1.466,.096,.051,ivory);
          }
          const g=x+(bake?.808:-.806);
          box(g-.149,g+.149,d-.17,d+.212,.912,.436,slate);
          cyl(g,d,1.348,.092,.093,steel);
          cyl(g,d,1.44,.181,.132,0x513124);
          cyl(g,d,1.621,.033,.137,slate);
          for(const q of bake?[2.841,3.079]:[.571,.79,1.015,1.241]){
            for(let j=0;j<8;j++){
              cyl(q,d,.912+j*.034,.087,.072,accent);
              cyl(q,d,.992+j*.034,.007,.075,ivory);
            }
          }
        });
      }

      if(id===3||id===4||id===7){
        // Narrow return counters. Each kitchen keeps a separate pickup
        // end and a different service surface below the menu light box.
        const gyoza=id===3,udon=id===4;
        const red=0x913729,black=0x2c3032,teak=0xab7547,cream=0xe4d6ba;
        const front=gyoza?.891:udon?.53:.269,backEdge=front+.686;
        const counter=gyoza?teak:udon?0x3f4b4b:0xeee6d0;
        const top=gyoza?.817:udon?.869:.919;
        const lft=.192,end=W-.184,prep=D-.781;
        box(lft,end,front,backEdge,.019,top-.065,counter,true);
        box(.132,W-.133,prep,D-.132,.022,.815,steel,true);
        const worker=gyoza?W-1.181:udon?1.182:a+.267;
        clerk(worker,(backEdge+prep)/2,gyoza?0x484141:udon?0xddd5cd:0xddad37,gyoza?'knit':udon?'shirt':'cardigan');
        const foods=gyoza?['dumplings','noodles','soup']:
          udon?['noodles','tempura','cutlet','friedrice']:['gimbap','bibimbap','cutlet'];
        const start=udon?W-2.197:gyoza?.54:.596;
        for(const [j,key] of foods.entries())show(key,start+j*.433,front+.271,top);
        const menu=gyoza?[['dumpling','만두'],['noodles','칼국수'],['soup','만둣국']]:
          udon?[['noodles','우동'],['shrimp','새우튀김'],['katsu','돈가스'],['rice','볶음밥']]:
          [['gimbap','김밥'],['rice','비빔밥'],['katsu','돈가스']];
        furnish(u,()=>{
          menuPictures();
          box(lft-.033,end+.031,front-.033,backEdge+.033,top-.046,.046,gyoza?walnut:steel);
          box(lft,end,front-.016,front,.036,.071,black);
          const width=(end-lft)/8;
          for(let j=0;j<8;j++){
            const x=lft+j*width;
            box(x+.012,x+width-.012,front-.018,front,.118,top-.182,counter);
            if(gyoza)for(let k=0;k<4;k++){
              const b=x+width*(k+.5)/4;
              box(b-.03,b+.03,front-.033,front-.016,.119,top-.183,walnut);
            }
          }
          if(!gyoza){
            box(lft,end,front-.039,front-.018,.272,.293,udon?black:0xf5cf63);
            caption(udon?'용 우 동':'라 밥',a,front-.047,.416,.834,.186,udon?'#fff8d4':'#274353');
          }
          const till=udon?.829:W-.747;
          westTill(box,till,front+.369,top);
          const rack=udon?1.416:gyoza?1.959:1.843;
          for(const x of [rack,rack+.228]){
            for(let k=0;k<8;k++){
              const y=top+k*.022;
              cyl(x,front+.331,y,.028,.091,udon?black:ivory);
              cyl(x,front+.331,y+.026,.004,.094,udon?red:steel);
            }
          }
          // Order boards are attached to the drop rod, clear of the
          // illuminated header and turned toward their own aisle.
          const w=(W-.631)/menu.length,mid=2.057;
          const d=front+.148;
          for(const x of [.453,W-.453])box(x-.011,x+.011,d+.011,d+.037,2.217,.555,steel);
          for(const [j,[key,title]] of menu.entries()){
            const x=.315+w*(j+.5);
            box(x-w*.5+.009,x+w*.5-.009,d,d+.068,mid-.187,.374,gyoza?walnut:udon?0x212121:0xdeae37);
            box(x-w*.5+.032,x+w*.5-.032,d-.021,d,mid-.169,.338,gyoza?lit:udon?black:ivory);
            photo(key,x-.253,d-.027,mid,.311);
            caption(title,x+.193,d-.033,mid,.52,.129,udon?'#fffce7':'#503825');
          }
          box(.134,W-.134,prep-.034,D-.089,.837,.056,steel);
          box(.159,W-.159,prep-.049,prep-.027,.721,.067,black);
          for(let j=0;j<5;j++){
            const width=(W-.331)/5,x=.165+j*width;
            box(x+.008,x+width-.008,prep-.018,prep,.121,.571,steel);
            box(x+.071,x+.229,prep-.046,prep-.018,.556,.022,black);
          }
          const hood=udon?W-1.637:1.532;
          box(hood-1.261,hood+1.261,prep-.072,D-.11,1.817,.217,steel);
          box(hood-.541,hood+.541,D-.644,D-.147,2.034,.635,steel);
          box(hood-1.15,hood+1.15,prep-.083,prep-.071,1.875,.088,black);
          for(let j=-17;j<=17;j++){
            const x=hood+j*.063;
            box(x-.004,x+.004,prep-.092,prep-.081,1.873,.093,steel);
          }
          box(hood-1.184,hood+1.184,prep+.066,prep+.114,1.79,.028,lit);
          if(gyoza){
            // Two stacks of woven steam trays with lift handles.
            for(const [i,x] of [2.516,2.958].entries()){
              const z=front+.354;
              cyl(x,z,top,.094,.207,steel,24);
              for(let j=0;j<2+i*2;j++){
                const b=top+.094+j*.093;
                cyl(x,z,b,.089,.19,0xc5915e,24);
                cyl(x,z,b+.009,.013,.193,0x89613a,24);
                cyl(x,z,b+.079,.014,.192,cream,24);
              }
              const b=top+.094+(2+i*2)*.093;
              cyl(x,z,b,.03,.194,teak,24);
              for(let k=-4;k<=4;k++){
                const span=Math.sqrt(.182**2-(k*.035)**2);
                box(x-span,x+span,z+k*.035-.013,z+k*.035+.013,b+.03,.005,cream);
              }
              box(x-.05,x+.05,z-.019,z+.019,b+.035,.033,walnut);
            }
          }else if(udon){
            const x=2.36,z=front+.389;
            box(x-.377,x+.377,z-.244,z+.254,top,.063,steel);
            for(let j=0;j<3;j++){
              const c=x+(j-1)*.223;
              cyl(c,z,top+.063,.066,.094,black);
              cyl(c,z,top+.129,.019,.091,steel);
              cyl(c,z,top+.148,.007,.085,j===0?0x8e9a44:j===1?0xe8c73a:0xb54133);
              box(c+.046,c+.06,z+.045,z+.217,top+.156,.016,steel);
            }
          }else{
            // Split bamboo rolling mat and sliced rolls.
            const x=2.642,z=front+.4;
            for(let j=-14;j<=14;j++){
              const p=x+.02*j;
              box(p-.009,p+.009,z-.228,z+.215,top,.017,0xbb9160);
            }
            for(let k=0;k<6;k++){
              const c=x-.208+.082*k;
              cyl(c,z,top+.017,.065,.037,0x26302a);
              cyl(c,z,top+.082,.002,.033,ivory);
              for(let m=-1;m<=1;m++)cyl(c+.012*m,z,top+.084,.002,.007,m===0?0xa03424:m===1?0x477232:0xe9b535);
            }
          }
          // Stockpots below the hood, rice warmer and service shelf.
          for(let j=0;j<3;j++){
            const x=hood-.727+.727*j,z=D-.481;
            box(x-.308,x+.308,z-.255,z+.254,.893,.054,black);
            cyl(x,z,.947,.27,.225,steel,20);
            for(const m of [-1,1])box(x+m*.242-.035,x+m*.242+.035,z-.051,z+.051,1.167,.029,black);
            cyl(x,z,1.217,.026,.234,steel,20);
            cyl(x,z,1.243,.05,.045,black);
          }
          const x=udon?.912:W-.817,z=D-.453;
          cyl(x,z,.893,.34,.28,ivory,24);
          cyl(x,z,1.233,.061,.281,black,24);
          cyl(x,z,1.294,.037,.249,steel,24);
          box(x-.107,x+.107,z-.061,z+.053,1.331,.054,black);
          box(x-.543,x+.543,D-.507,D-.099,1.609,.039,steel);
          for(let j=0;j<4;j++)for(let k=0;k<5;k++)
            cyl(x-.352+j*.234,D-.36,1.648+k*.035,.047,.094,k%2?cream:ivory);
        });
      }

      if(id===9){
        // The G-010 dining tables face this return. Both door numbers are
        // read facing east, so the north landing is to the viewer's left.
        furnish(u,()=>{
          const d=1.711;
          box(-.074,-.057,.211,D-.048,.014,.119,slate);
          box(-.084,-.058,d-.924,d+.924,1.172,.633,steel);
          box(-.093,-.083,d-.912,d+.912,1.184,.609,0x26384c);
          caption('←  G2',-.098,d-.455,1.564,.641,.215,'#f9db86',null,'-u');
          caption('G1  →',-.098,d+.455,1.564,.641,.215,'#f9db86',null,'-u');
          caption('나가는 곳',-.098,d,1.289,.537,.12,'#ffffff',null,'-u');
        });
      }

      install();
    }
  }


  function foodHallSkin(u0, u1, v0, v1, yCeil) {
    // Clip finishes to the OSM envelope; the existing floor/roof retain collision and well ownership.
    let poly = bandUV;
    for (const [axis, limit, sign] of [[0, u0, 1], [0, u1, -1], [1, v0, 1], [1, v1, -1]]) {
      const out = [];
      for (let i = 0; i < poly.length; i++) {
        const a = poly[i], b = poly[(i + 1) % poly.length], ai = (a[axis] - limit) * sign >= 0, bi = (b[axis] - limit) * sign >= 0;
        if (ai) out.push(a);
        if (ai !== bi) { const t = (limit - a[axis]) / (b[axis] - a[axis]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
      }
      poly = out;
    }
    foodTextures();
    const finish = ptsXZ(poly);
    K.hpoly('gt_promenade',finish,FL+.008,true);
    K.hpoly('gt_soffit',finish,yCeil,false,null,ROT);
    K.occludingSlab({poly:finish, y:yCeil, eyeMin:FL+.05, eyeMax:yCeil-.05});
  }
  function foodAC(u, v, y) {
    bx(u - 0.45, u + 0.45, v - 0.45, v + 0.45, y - 0.045, 0.045, 0xf2f2f0, { solid: false, skip: ['top'] });
    fq(0x767a75, u - 0.30, v - 0.30, u + 0.30, v + 0.30, y - 0.048, false);
    for (let q = -0.25; q <= 0.25; q += 0.10) fq(0xaeb2ac, u - 0.28, v + q - 0.012, u + 0.28, v + q + 0.012, y - 0.05, false);
  }
  function drainCover(u, v) { fq('gt_drain', u - 0.5, v - 0.3, u + 0.5, v + 0.3, FL + 0.018); }
  function toilets(u0, u1, v0, vBack, doorFace, freestanding = false) { // block between u0..u1, front at v0, back toward vBack (outer wall)
    const um = (u0 + u1) / 2, dir = Math.sign(vBack - v0);
    wallU(u0, u1, v0, FL, CY, { mat: M.wall, thick: 0.2, openings: [{ at: (um - u0) / 2, w: 1.5, y0: FL, y1: FL + 2.3 }, { at: (um - u0) * 1.5, w: 1.5, y0: FL, y1: FL + 2.3 }] });
    for (const u of [u0, um, u1]) wallV(u, v0, freestanding ? vBack : (dir > 0 ? vS(u) : vN(u)) - dir * 0.14, FL, CY, { mat: M.wall, thick: 0.2 });
    if (freestanding) wallU(u0, u1, vBack, FL, CY, { mat: M.wall, thick: 0.2 });
    for (const [ua, ub2, label, col] of [[u0, um, '남자 화장실', '#1f5fa8'], [um, u1, '여자 화장실', '#c0392b']]) {
      const c = (ua + ub2) / 2; furnish(c, () => sg(label, c, v0 - dir * 0.12, FL + 2.75, 2.2, 0.45, doorFace, { bg: col, fg: '#fff', sub: '수유실 · 장애인 화장실 옆' }));
      for (let i = 0; i < 3; i++) { const uu = ua + 0.6 + i * 1.35; if (uu + 1.2 > ub2 - 0.3) break; const vb = vBack - dir * 0.2; bx(uu, uu + 0.06, Math.min(vb, vb - dir * 1.6), Math.max(vb, vb - dir * 1.6), FL, 2.0, 0xc9d3dc); }
      furnish(c, () => {
      const su = ua === u0 ? [ua + 0.12, ua + 0.65] : [ub2 - 0.65, ub2 - 0.12]; const sv = [v0 + dir * 0.5, v0 + dir * 2.9];
      bx(su[0], su[1], Math.min(...sv), Math.max(...sv), FL, 0.85, 0xf4f4f4, { top: 0xdcdcdc });
      const mu = ua === u0 ? ua + 0.12 : ub2 - 0.12; vq({ tex: 'emit', color: 0xcfd8de }, mu, Math.min(...sv), mu, Math.max(...sv), FL + 1.15, FL + 2.1, ua === u0 ? '+u' : '-u');
      fq(M.led, ua + 0.5, Math.min(v0, vBack) + 1.2, ub2 - 0.5, Math.min(v0, vBack) + 1.5, CY - 0.012, false);
      });
    }
    K.zone({ name: '화장실 · 수유실', floor: 'B1', sub: '남자 · 여자 화장실', poly: R(u0, Math.min(v0, vBack), u1, Math.max(v0, vBack)), y0: FL - 0.5, y1: CY, priority: 4 });
  }

  {
    const shop=placeYogurtWorld(K,P,ROT,FL);
    shopArrivals.push(shop);
    // The glass frontage is set back from the G-012 map marker.
    K.interact({place:'gotomall',floor:'B1',shop:shop.name,label:shop.name+' · 주문',
      x:shop.x-Math.sin(shop.yaw)*1.08,y:FL,z:shop.z-Math.cos(shop.yaw)*1.08,yaw:shop.yaw,r:1.25});
  }
  placeWestCorner(K,P,ROT,FL);
  { // ---- 서편 푸드코트 (west bulge, under the 강남터미널 고가) ----
    // G-020/021 and G-022 open onto the C/D approach in the official tour.
    // Preserve the four seating groups in _970 and the common service aisle.
    function kitchenBay(a,b,v,s,depth,it){
      const line='G-'+it.unit,fr={pu:0,pv:v,au:1,av:0,du:0,dv:s};
      wallU(a,b,v,FY,CY,{mat:M.fascia,thick:.14});
      const S=makeShop({line,fr,a0:a,a1:b,depth:()=>depth,r:rnd()});
      buildShop(S,{foodCourt:true,fx:'food',zsub:'서편 푸드코트',floor:0xd7d0c4,back:0xf0ebe3,...it});
    }
    kitchenBay(-328.298,-321.518,11.393,1,5.02,{unit:'G-020',name:'얌샘김밥 반포고투몰점',
      sub:'G-020 · G-021  얌샘김밥 플러스',bg:'#1f6b3a',fg:'#fff',menu:['김밥 · 라면 · 떡볶이','돈가스 · 덮밥']});
    kitchenBay(-334.348,-327.052,2.3,-1,2.58,{unit:'G-022',name:'청년떡볶이',sub:'G-022 · 국물떡볶이 · 분식',bg:'#c0392b'});
    // The west block in zone 1 holds G010, G011 and the L-shaped G012. Across the south side window is
    // a public passage to the WC and G013. Leave the existing G1/G2 landing approaches clear around it.
    placeMadang(K,P,ROT,FL);
    westernReturn();
    // G-033, G-032 and G-031 face the north return. The tiled seats
    // are retained in the same positions as the older survey.
    for(const [i,[left,right,id,name,label,paint,fg]] of [
      [-378.5,-370.421,33,'명랑시대쌀핫도그 반포고투몰점','명랑핫도그',0x313e50,'#fdfbf1'],
      [-370.421,-357.069,32,'이디야커피','EDIYA  COFFEE',0x1c345a,'#f9faff'],
      [-357.069,-347.7,31,'공차','Gong cha   공차',0xf4ecdf,'#9d2436']
    ].entries()){
      const unit='G-0'+id,front=-16.8,u=(left+right)/2,W=right-left;
      const D=front-Math.max(vN(left),vN(right))-.151;
      const S={num:unit,line:'G',uc:u,r:rnd(),fr:{pu:left,pv:front,au:1,av:0,du:0,dv:-1}};
      const {box,cyl,bead}=decorPieces(S);
      const {clerk,show,photo,install}=westStock(S,name,unit);
      const a=W/2,face='+v';
      const caption=(str,x,d,b,w,h,fg,bg=null)=>lsign(S,str,x,d,FL+b,w,h,face,{fg,bg,pxPerM:236,offset:.005});
      if(i===0)wallV(left,front,vN(left)+.096,FL,CY,{thick:.11,mat:M.wall});
      wallV(right,front,vN(right)+.096,FL,CY,{thick:.11,mat:M.wall});
      wallU(left,right,front-D,FL,CY,{thick:.106,mat:M.part});
      box(.065,W-.063,-.051,.261,2.344,.64,{color:paint,tex:'emit'});
      box(.076,W-.076,-.062,.267,2.287,.057,0x262628);
      for(const x of [.081,W-.081])box(x-.064,x+.064,-.077,.25,.019,2.968,0xe8e4d9);
      lquadH(S,.067,W-.067,.014,D-.059,FL+.012,{tex:'gt_west_ceramic',color:0xe1d8cf},true);
      lquadH(S,.067,W-.067,.011,D-.058,FL+2.835,M.ceil,false);
      const pay=left+(id===32?9.837:id===33?W-1.944:a);
      const stop=front-(id===32?.319:id===33?.493:.093);
      const [x,z]=P(pay,stop);
      const zone=K.zone({name,sub:unit+' · 위치 추정',floor:'B1',poly:R(left+.056,front-D+.056,right-.056,front),y0:FL-.44,y1:CY,priority:4});
      zone.mapArrival={x,y:FL,z,yaw:FACE[face],pitchDeg:-7};
      holdSpot([pay,stop]);
      if(id!==31)K.interact({x,y:FL,z,yaw:FACE[face],r:1.25,floor:'B1',label:name+' · 상품 보기',shop:name,shopZone:zone});
      furnish(u,()=>{
        caption(label,a,-.056,2.644,label.length*(id===32?.274:.348),.372,fg);
        caption(unit,.428,-.056,2.524,.411,.096,fg);
        for(let x=.732;x<W-.35;x+=1.38)for(const d of [.722,D-.869])downlight(left+x,front-d,FL+2.835,true);
      });
      const chrome={tex:'metal',color:0xb6b4ae,gloss:.59};
      const glass={tex:'glass',color:0xe5efed},milk=0xf4eedc;
      const night=0x27262a,wood=0x875536,cream=0xe4dac2;
      const opal={tex:'emit',color:0xffecc7};
      const tag=(str,x,d,y,w,h,fg='#38291f',bg='#f5eee3')=>caption(str,x,d,y,w,h,fg,bg);
      const panel=(b,c,z,h,mat)=>{
        const n=Math.max(1,Math.round((c-b)/.617));
        for(let j=0;j<n;j++){
          const w=(c-b)/n,l=b+j*w;
          box(l+.008,l+w-.006,z-.016,z,.13,h-.172,mat);
          box(l+w*.323,l+w*.677,z-.032,z-.017,h-.153,.021,chrome);
        }
      };
      if(id===31||id===33){
        const tea=id===31,ink=tea?0x792c37:0x384448;
        const low=tea?0xe4decf:0x6a9190,body=tea?0xb6946d:0x946549;
        const edge=tea?1.234:.891,end=W-(tea?1.183:1.257),d=tea?.664:1.122;
        const work=D-1.014,kiosk=end+.591;
        const top=.966,till=tea?a+.036:end-.687;
        box(edge,end,d,d+.812,.019,.876,low,true);
        box(.128,W-.128,work,D-.127,.019,.843,chrome,true);
        box(kiosk-.357,kiosk+.346,.271,.812,.018,1.653,night,true);
        box(.119,edge-.059,d+.124,work-.251,.019,.954,wood,true);
        if(tea){
          for(let j=0;j<7;j++)show(j<5?'bubbletea':'tea',edge+.297+j*.335,d+.252,top);
          for(let j=0;j<4;j++)show('icedlatte',a+.735+j*.398,d+.264,top);
        }else{
          for(let j=0;j<13;j++)show('corndog',edge+.277+.135*j,d+.302,1.055);
          for(let j=0;j<6;j++)show('corndog',edge+.372+.271*j,d+.577,1.055);
        }
        clerk(tea?a-.688:a+.729,(d+.762+work)*.5,tea?0x942e37:0x394147,tea?'shirt':'knit');
        furnish(u,()=>{
          menuPictures();
          box(.129,W-.121,D-.118,D-.079,.863,1.721,tea?0xd2cabc:0xe3d3ba);
          for(let j=0;j<8;j++)box(.132,W-.122,D-.123,D-.112,.977+j*.185,.009,0xaca18e);
          box(.102,W-.102,work-.045,D-.104,.862,.059,chrome);
          panel(.138,W-.138,work,.848,chrome);
          box(edge-.027,end+.027,d-.055,d+.846,.895,.071,tea?night:chrome);
          box(edge,end,d-.027,d,.05,.069,night);
          for(let k=0;k<12;k++){
            const w=(end-edge)/12,x=edge+k*w;
            box(x+.007,x+w-.005,d-.015,d,.127,.744,low);
          }
          box(.102,edge-.037,d+.103,work-.191,.973,.038,cream);
          box(edge,end,d-.025,d-.01,.762,.037,body);
          westTill(box,till,d+.441,top);
          // Freestanding pay terminal and receipt slot.
          box(kiosk-.328,kiosk+.327,.25,.278,.083,1.373,tea?milk:0x969a94);
          box(kiosk-.292,kiosk+.293,.236,.254,.922,.624,night);
          box(kiosk-.271,kiosk+.271,.231,.241,.951,.571,opal);
          for(let j=0;j<3;j++)for(let s=0;s<2;s++){
            const x=kiosk+(j-1)*.171;
            if(tea)photo(['lemon','ice','coffee'][j],x,.223,1.104+s*.243,.151);
            else{
              box(x-.019,x+.019,.214,.225,1.016+s*.243,.127,0xc57827);
              box(x-.004,x+.004,.215,.224,.987+s*.243,.034,0xd19264);
            }
          }
          box(kiosk-.179,kiosk+.174,.147,.256,.783,.093,night);
          box(kiosk-.088,kiosk+.089,.123,.225,.739,.066,cream);
          tag('주문',kiosk,.227,.509,.392,.123,'#2a2e33');
          // Faceted metal feet around the recessed counter.
          for(const x of [edge-.048,end+.047]){
            box(x-.039,x+.039,d-.054,d+.083,.037,2.311,chrome);
            box(x-.057,x+.057,d-.066,d+.089,.033,.107,night);
          }
          if(tea){
            tag('밀크티',a-.346,d-.034,.458,.773,.201,'#832f34');
            tag('공차',a+.5,d-.034,.446,.546,.203,'#ffffff','#9c2434');
            for(let j=0;j<5;j++){
              const x=.781+j*.703,z=D-.55;
              cyl(x,z,.921,.064,.24,night);
              cyl(x,z,.985,.532,.214,chrome,20);
              cyl(x,z,1.517,.063,.228,night);
              cyl(x,z,1.58,.049,.058,wood);
              box(x-.026,x+.026,z-.338,z-.183,1.053,.032,night);
              cyl(x,z-.319,1.003,.181,.024,chrome);
              box(x-.147,x+.147,z-.223,z-.188,1.292,.131,j%2?ink:0x4b5454);
              tag(['홍차','우롱차','녹차','얼그레이','블랙티'][j],x,z-.229,1.358,.22,.073,'#fff',null);
            }
            for(let j=0;j<8;j++){
              const x=a+.619+j*.413,z=D-.477;
              cyl(x,z,.921,.368,.119,[0x302825,0xc18956,0x819e56,0xf0ce87][j%4]);
              cyl(x,z,1.289,.051,.127,cream);
              box(x-.115,x+.115,z-.127,z-.103,1.063,.096,milk);
              box(x-.026,x+.026,z-.081,z+.051,1.34,.168,night);
              box(x-.022,x+.022,z-.238,z+.061,1.498,.021,chrome);
            }
            for(let j=0;j<5;j++){
              const w=(end-edge)/5,x=edge+w*(j+.5);
              box(x-w*.5+.01,x+w*.5-.015,d+.533,d+.609,1.826,.509,night);
              box(x-w*.5+.027,x+w*.5-.033,d+.512,d+.534,1.842,.479,opal);
              photo(['ice','coffee','lemon','ice','coffee'][j],x-.346,d+.505,2.084,.371);
              tag(['블랙 밀크티','우롱 밀크티','망고 스무디','타로 밀크티','초콜릿 밀크티'][j],
                x+.227,d+.509,2.129,.609,.104,'#6a2c27',null);
              tag(j===2?'과일':'밀크티',x+.176,d+.509,1.977,.383,.084,'#714e3e',null);
            }
          }else{
            // Vent hood above two fryers with slotted baskets and long grips.
            const fryer=1.765;
            box(.431,3.411,work-.122,D-.166,1.894,.29,chrome);
            box(.589,3.276,work-.128,work-.12,1.961,.141,night);
            for(let j=0;j<21;j++)box(.637+j*.122,.652+j*.122,work-.135,work-.122,1.966,.13,chrome);
            for(const x of [fryer-.463,fryer+.463]){
              box(x-.402,x+.402,work+.029,D-.167,.921,.232,chrome);
              box(x-.36,x+.36,work+.084,D-.228,1.153,.008,0x8c5728);
              for(const k of [-1,1]){
                const c=x+k*.172;
                for(const t of [-1,1])box(c+t*.14-.007,c+t*.14+.007,work+.166,work+.692,1.142,.088,chrome);
                for(let j=0;j<8;j++)box(c-.136,c+.136,work+.178+j*.071,work+.187+j*.071,1.189,.011,chrome);
                box(c-.021,c+.021,work-.149,work+.191,1.204,.036,night);
              }
            }
            box(edge+.129,edge+2.132,d+.068,d+.729,top,.066,chrome);
            box(edge+.167,edge+2.094,d+.087,d+.704,top+.066,.023,0x9b744e);
            box(edge+.112,edge+2.154,d+.033,d+.039,top,.371,glass);
            box(edge+.086,edge+2.176,d+.027,d+.759,top+.373,.025,chrome);
            for(const x of [edge+.125,edge+2.141])for(const z of [d+.037,d+.734])box(x-.015,x+.015,z-.011,z+.023,top,.373,chrome);
            for(let j=0;j<6;j++){
              const x=a-.237+j*.203,z=d+.362;
              cyl(x,z,top,.208,.079,[0xa52421,0xe9bf21,0xf5eecc][j%3]);
              cyl(x,z,top+.208,.041,.064,night);
              cyl(x,z,top+.249,.071,.023,cream);
            }
            box(a-1.138,a+1.137,d-.085,d-.034,.208,.462,night);
            tag('명랑핫도그',a,d-.091,.438,1.305,.241,'#fff8f6',null);
            tag('한 끼 핫도그',a,D-.138,1.722,1.862,.257,'#6d4027','#ebdbbd');
            for(let j=0;j<4;j++){
              const x=4.366+j*.776;
              box(x-.37,x+.37,D-.207,D-.141,1.93,.489,cream);
              tag(['통모짜','감자','점보','명랑'][j],x,D-.216,2.193,.51,.113);
            }
          }
        });
      }

      if(id===32){
        const navy=0x25334b,oak=0xb9884f;
        // A line of tables runs into the shop at the left of the open
        // entrance. Keep clear of the centre where the tour enters.
        const tables=[[1.766,.933],[1.766,2.194],[1.766,3.603],
          [4.625,.933],[4.625,2.194],[4.625,3.603]];
        const counter=7.441,far=W-.877,back=D-.972;
        box(counter,far,.921,1.683,.019,.876,wood,true);
        box(counter,W-.149,back,D-.11,.018,.835,chrome,true);
        box(W-.842,W-.134,1.768,3.224,.018,2.043,navy,true);
        for(const [j,[x,z]] of tables.entries()){
          if(j===4||j===1)continue;
          show(j%2?'americano':'cupandsaucer',x-.109,z-.029,.764);
          show(j===5?'sandwich':'cake',x+.126,z+.027,.764);
        }
        for(let j=0;j<3;j++)for(let k=0;k<4;k++)
          show(['pastry','cake','donut','saltbread'][(j+k)%4],counter+.318+k*.323,1.269,.987+j*.192);
        for(const [j,key] of ['icedcoffee','icedlatte','juice'].entries())show(key,11.249+j*.318,1.199,.945);
        clerk(9.838,2.181,0x263b58,'cardigan');
        furnish(u,()=>{
          menuPictures();
          // Standing sign, a timber lintel and the café side of the partition.
          for(const x of [.371,7.014,W-.37]){
            box(x-.167,x+.167,.017,.425,.014,2.358,milk);
            box(x-.186,x+.186,.005,.447,.023,.107,navy);
            box(x-.189,x+.189,.153,.386,2.271,.139,wood);
          }
          box(.532,W-.536,.31,.472,2.175,.163,wood);
          box(.56,W-.547,.348,.397,2.154,.021,opal);
          box(.121,.17,.613,D-.136,.082,2.274,wood);
          box(.118,counter-.362,D-.127,D-.086,.091,2.235,wood);
          for(let k=0;k<20;k++){
            const x=.166+k*.346;
            box(x,x+.028,D-.153,D-.124,.092,2.287,0x583d2e);
          }
          for(const x of [1.766,4.625]){
            box(x-.571,x+.571,D-.197,D-.148,1.102,.952,navy);
            box(x-.536,x+.536,D-.212,D-.195,1.142,.871,cream);
            photo(x===1.766?'ice':'coffee',x,D-.218,1.634,.611);
            tag(x===1.766?'아이스 라떼':'오늘의 커피',x,D-.217,1.262,.659,.103,'#37281b',null);
          }
          for(const [j,[x,d]] of tables.entries()){
            const [u0,v0]=Lp(S,x,d);
            pedestal(u0,v0,false,true);
            cyl(x,d,.721,.043,.356,oak,32);
            for(const k of [-1,1]){
              const [u,v]=Lp(S,x+k*.677,d);
              const rot=FACE[k===-1?'+u':'-u'];
              placeSeat(u,v,rot,'cafe');
              if((j===2&&k===-1)||(j===3&&k===1)||j===5){
                const [px,pz]=P(u,v);
                K.person(px,FL,pz,{rotY:rot,sit:true,h:k===1?1.641:1.719,shirt:k===1?0x615e58:0x474651,pants:night});
              }
            }
          }
          for(const x of [1.766,4.625,8.847,10.274,11.705]){
            const z=x<6?2.189:1.449;
            cyl(x,z,2.138,.644,.007,night,8);
            cyl(x,z,2.051,.108,.077,wood);
            cyl(x,z,1.976,.086,.149,0xbb9560,16);
            cyl(x,z,1.941,.036,.157,opal,16);
          }
          // Sandwich chiller, bottle fridge, pickup bar and espresso machine.
          panel(counter,far,.921,.885,wood);
          box(counter-.016,far+.022,.884,1.715,.895,.05,navy);
          box(counter-.051,far+.031,.896,.945,.81,.036,oak);
          for(let j=0;j<5;j++){
            const x=counter+.104+j*.103;
            box(x,x+.034,.864,.89,.106,.627,oak);
          }
          box(counter+.097,counter+1.527,1.01,1.016,.945,.564,glass);
          for(const x of [counter+.107,counter+1.515]){
            box(x-.004,x+.004,1.014,1.612,.945,.561,glass);
            for(const d of [1.014,1.604])box(x-.016,x+.016,d-.013,d+.013,.945,.594,chrome);
          }
          for(const h of [.987,1.179,1.371]){
            box(counter+.101,counter+1.519,1.026,1.61,h-.035,.035,chrome);
            box(counter+.101,counter+1.519,1.017,1.032,h-.018,.011,opal);
          }
          box(counter+.078,counter+1.532,.993,1.616,1.506,.029,navy);
          westTill(box,9.837,1.264,.945);
          tag('주문',9.837,.853,.488,.41,.167,'#ffeed7',null);
          tag('받는 곳',11.588,.853,.488,.651,.158,'#ffeed7',null);
          box(counter-.023,W-.117,back-.056,D-.088,.853,.059,chrome);
          panel(counter,W-.162,back,.853,chrome);
          for(let k=0;k<4;k++){
            const w=(W-counter-.338)/4,x=counter+.068+w*(k+.5);
            box(x-w*.5+.01,x+w*.5-.01,D-.572,D-.129,1.774,.694,navy);
            photo(['coffee','ice','donut','lemon'][k],x-.29,D-.588,2.111,.434);
            tag(['아메리카노','카페라떼','베이커리','과일 음료'][k],x+.244,D-.586,2.105,.62,.119,'#fff6e1',null);
          }
          const x=9.945,z=D-.549;
          box(x-.794,x+.794,z-.348,z+.272,.912,.077,chrome);
          box(x-.772,x+.772,z+.075,z+.276,.989,.365,night);
          for(let j=-1;j<=1;j++){
            const p=x+.441*j;
            cyl(p,z-.121,.989,.093,.067,milk);
            cyl(p,z-.121,1.183,.071,.084,chrome);
            box(p-.016,p+.016,z-.417,z-.126,1.194,.037,night);
          }
          box(x-.81,x+.81,z-.253,z+.322,1.254,.245,navy);
          for(let j=0;j<12;j++){
            const p=x-.708+j*.127;
            box(p-.028,p+.028,z-.262,z-.251,1.354,.043,j%4?chrome:opal);
            cyl(p,z,1.499,.085,.052,milk);
          }
          for(const q of [8.051,8.467,11.332]){
            box(q-.137,q+.137,z-.221,z+.184,.912,.387,night);
            cyl(q,z,1.299,.217,.12,wood);
            cyl(q,z,1.516,.032,.139,chrome);
          }
          box(W-.855,W-.846,1.814,3.153,.271,1.524,glass);
          for(let j=0;j<4;j++){
            const y=.28+j*.372;
            box(W-.968,W-.845,1.832,3.153,y,.027,chrome);
            for(let k=0;k<7;k++){
              const z=1.942+k*.176;
              cyl(W-.906,z,y+.027,.199,.05,j%2?milk:0x966242);
              cyl(W-.906,z,y+.226,.035,.027,navy);
            }
          }
        });
      }

      // North frontage
      install();
    }
    furnish(-362,()=>{
      const S={fr:{pu:0,pv:0,au:1,av:0,du:0,dv:-1}};
      // Keep the northbound approaches to G2 and to each counter clear.
      const pairs=[[-377.25,-374.58],[-371.09,-368.56],[-364.93,-360.62],[-358.77,-355.584],[-352.61,-348.95]];
      for(const [j,[a,b]] of pairs.entries()){
        diningSet(S,a,13.85,j%2===0);
        diningSet(S,b,13.85,false);
      }
    });

    // Scan 472 shows two windows above a charcoal apron, a line of spare
    // chairs and the side of the black-and-red blade sign. The depth of the
    // bar and the path of the plates are fitted inside the two facing shops.
    {
      const l=-338.992,r=-322.835,u=(l+r)/2,W=r-l;
      // Leave a through lane north of the waiting chairs, including
      // the established district walk at local (-334.01, -4.00).
      const front=-3.083,back=-.347,D=back-front;
      const S={uc:u,fr:{pu:l,pv:front,au:1,av:0,du:0,dv:1}};
      const {box,cyl,bead}=decorPieces(S);
      const bronze={tex:'metal',color:0xb29462,gloss:.58},steel={tex:'metal',color:0xabafad,gloss:.64};
      const glass={tex:'glass',color:0xb8cede},lit={tex:'emit',color:0xffe4b7};
      const brick=0x813d2c,rust=0x9b352c,charcoal=0x262627,ivory=0xf6efde;
      const walnut=0x653b2c,pine=0xc48d5d;
      const start=1.673,end=12.192,d=1.372,belt=.177;
      const caption=(s,x,z,y,w,h,fg='#f9f7f0',bg=null)=>
        lsign(S,s,x,z,FL+y,w,h,'-v',{fg,bg,pxPerM:242,offset:.004});
      const [x,z]=P(l+14.617,front-.54);
      const zone=K.zone({name:'스시마이우',sub:'G-029·030 · 위치 추정',floor:'B1',priority:4,
        poly:R(l+.07,front,r-.07,back),y0:FL-.41,y1:CY});
      zone.mapArrival={x,y:FL,z,yaw:FACE['-v'],pitchDeg:-6};
      holdSpot([l+14.617,front-.54]);
      wallU(l,r,back,FL,CY,{thick:.115,mat:M.part});
      for(const t of [l,r])wallV(t,front,back,FL,CY,{thick:.106,mat:M.wall});
      box(.067,W-.067,.042,.398,2.227,.772,charcoal);
      box(.132,12.897,.814,1.733,.017,.787,walnut,true);
      box(13.061,14.022,.206,.924,.024,.932,walnut,true);
      box(15.377,W-.071,.167,D-.131,.024,2.024,charcoal,true);
      box(.137,15.227,D-.349,D-.102,.021,.868,steel,true);
      box(.186,12.833,.865,1.714,.803,.175,charcoal,true);
      lquadH(S,.051,W-.051,.013,D-.073,FL+.011,{tex:'gt_west_ceramic',color:0xaca09a},true);
      lquadH(S,.055,W-.055,.148,D-.063,FL+2.764,M.ceil,false);
      // One open entrance on the right. Staff remain on the inner side.
      const {clerk,show,install}=westStock(S,'스시마이우','G-029');
      clerk(3.684,2.038,ivory,'shirt');
      clerk(8.436,2.054,0xe3ddce,'knit');
      clerk(13.467,1.626,0x354052,'cardigan');
      for(const [j,shape] of ['sushi','tunanigiri','scallopnigiri'].entries()){
        show(shape,4.743+j*.277,.701,.824);
        show(shape,9.028+j*.251,.701,.824);
      }
      install();
      furnish(u,()=>{
        // Clearances at each end cover the full diameter of the plates.
        box(.116,12.951,.588,.873,.769,.055,pine);
        box(.133,12.936,.588,.621,.736,.039,bronze);
        box(.141,12.928,.06,.178,.019,.668,charcoal);
        for(let j=0;j<46;j++){
          const x=.214+j*.277;
          box(x,x+.213,.042,.064,.103,.511,0x3f3935);
        }
        box(.142,12.926,.022,.267,.658,.055,walnut);
        for(const x of [.141,6.519,12.933]){
          box(x-.066,x+.065,.026,.351,.012,2.237,ivory);
          for(const h of [.129,1.855,2.078])box(x-.068,x+.069,.021,.358,h,.031,bronze);
        }
        for(const l of [.223,6.607]){
          box(l,l+6.22,.091,.141,.714,.049,bronze);
          lquadV(S,l,l+6.22,.117,FL+.764,FL+2.055,glass);
          box(l,l+6.22,.084,.161,2.044,.057,bronze);
        }
        // The folding chairs outside the glass face the tactile strip,
        // as in the north-side view of the shop. Leave the strip unobstructed.
        for(const x of [1.238,1.79,2.342,2.894,3.446,5.342,5.894,7.326,7.878,8.43,8.982,10.682,11.234,11.786]){
          const [m,n]=Lp(S,x,-.278);
          placeSeat(m,n,FACE['-v'],x<4?'cafe':'black');
        }
        for(const x of [4.392,9.823]){
          box(x-.362,x+.362,-.394,.011,.017,.681,charcoal);
          box(x-.391,x+.391,-.411,.032,.698,.043,pine);
          box(x-.318,x+.318,-.367,-.347,.752,.387,ivory);
          caption('대기석',x,-.378,.961,.434,.131,'#302723');
          for(const z of [-.054,-.139,-.224]){
            box(x-.231,x+.232,z-.037,z+.041,.741,.061,z<-.2?ivory:walnut);
          }
        }
        // Hardwood ledge, recessed steel track, low guide rails.
        box(.128,12.904,.836,1.757,.921,.073,steel);
        box(start,end,d-.301,d+.301,.993,.021,charcoal);
        for(const x of [start,end])cyl(x,d,.993,.021,.301,charcoal,32);
        box(start,end,d-.056,d+.056,1.014,.044,bronze);
        for(let k=0;k<2;k++){
          const x=k?end:start;
          cyl(x,d,1.014,.044,.056,bronze);
          box(start,end,d+(k?1:-1)*.301-.007,d+(k?1:-1)*.301+.007,1.013,.047,steel);
        }
        sushiTrain(S,start,end,d,1.014,belt);
        for(let j=0;j<9;j++){
          const x=j===4?6.138:1.846+1.214*j;
          const c=x+.328;
          if(j!==2&&j!==3&&j!==6){
            for(let k=0;k<2;k++){
              const q=c+.139*k;
              cyl(q,.679,.824,.086,.043,ivory);
              cyl(q,.679,.91,.004,.037,0x42342d);
            }
            cyl(c-.137,.736,.824,.127,.041,0x4e3021);
            cyl(c-.137,.736,.951,.023,.037,rust);
          }
          box(x-.019,x+.019,.917,1.012,1.011,.327,bronze);
          box(x-.362,x+.362,.922,.973,1.186,.188,charcoal);
          caption(['광어','연어','참치','새우','계란','가리비','도미','장어','유부'][j],x,.915,1.281,.342,.097);
          const [m,n]=Lp(S,x,.391);
          placeSeat(m,n,FACE['+v'],'red');
          if(j===0||j===2||j===5||j===7){
            const [px,pz]=P(m,n);
            K.person(px,FL,pz,{sit:true,h:1.625,rotY:FACE['+v'],shirt:[0x514c3b,0x5b5e6d,0x803c3d][j%3]});
          }
        }
        for(let j=0;j<9;j++){
          const x=1.219+j*1.312;
          cyl(x,1.487,1.997,.767,.009,charcoal,7);
          cyl(x,1.487,1.944,.066,.077,bronze);
          bead(x,1.487,1.806,.157,.179,lit);
          for(let k=0;k<6;k++){
            const z=(k-2.5)*.044;
            cyl(x,1.487,1.799+z,.008,.005+.157*Math.sqrt(1-(z/.183)**2),brick,16);
          }
        }
        box(.113,15.28,D-.141,D-.085,.898,1.435,brick);
        for(let j=0;j<39;j++){
          const x=.184+.385*j;
          box(x,x+.052,D-.17,D-.132,.911,1.421,walnut);
        }
        box(.127,15.234,D-.371,D-.107,.889,.048,steel);
        for(let j=0;j<22;j++){
          const x=.584+j*.648;
          for(let k=0;k<5;k++){
            cyl(x,D-.251,.937+.024*k,.023,.097,[ivory,charcoal,rust][j%3]);
          }
        }
        for(const x of [3.88,10.337]){
          caption('스시마이우',x,.036,2.586,1.812,.342);
          box(x+1.074,x+1.489,.029,.052,2.361,.448,rust);
          caption('초밥',x+1.281,.021,2.58,.346,.141);
        }
        caption('G-029 · G-030',.762,.034,2.421,.905,.115,'#e4c687');
        box(13.008,14.035,.151,.953,.956,.052,pine);
        westTill(box,13.452,.536,1.008);
        box(13.106,13.917,.171,.222,.177,.534,rust);
        caption('접수',13.507,.163,.452,.446,.19);
        for(let i=0;i<3;i++)for(let k=0;k<5;k++){
          const x=15.415+i*.212,y=.192+.355*k;
          box(x,x+.192,.155,.168,y,.339,0x504740);
          box(x+.032,x+.092,.147,.153,y+.222,.064,ivory);
          bead(x+.137,.134,y+.106,.015,.015,bronze);
        }
        caption('보관함',15.731,.146,2.158,.497,.108,'#312823','#f8efdd');
      });
    }

    // Fridge, self-service shelf and tray return under the same kitchen
    // headers. The public face is set back from the row of red stools.
    for(const [l,r,serve] of [[-338.992,-334.415,true],[-326.976,-322.835,false]]){
      const W=r-l,a=W/2,v=2.3,D=2.59;
      const S={fr:{pu:l,pv:v,au:1,av:0,du:0,dv:-1}};
      const {box,cyl,bead}=decorPieces(S);
      const dark=0x303036,red=0x99332e,milk=0xe6e0d1,metal={tex:'metal',color:0xb4b2ad,gloss:.56};
      const lit={tex:'emit',color:0xfff7eb},glass={tex:'glass',color:0xcfdcda};
      const caption=(text,x,d,y,w,h,fg,bg=null)=>
        lsign(S,text,x,d,FL+y,w,h,'+v',{fg,bg,pxPerM:222,offset:.005});
      const side=serve?l:r;
      wallV(side,v,-2.064,FL,CY,{mat:M.part,thick:.117});
      box(.051,W-.052,.021,1.384,2.28,.708,milk);
      box(.052,W-.052,.699,D-.11,.011,.862,metal,true);
      box(.064,W-.065,D-.214,D-.077,.873,1.908,milk);
      const x=serve?.819:W-.743;
      box(x-.554,x+.566,.373,1.156,.032,2.133,dark,true);
      const b=serve?1.491:.149,c=serve?W-.194:x-.641;
      furnish(l+a,()=>{
        menuPictures();
        lquadH(S,.053,W-.049,.015,D-.104,FL+.013,0xe7e1d7,true);
        lquadH(S,.053,W-.049,.091,D-.121,FL+2.72,0xe6e3dd,false);
        box(.056,W-.056,.017,.076,2.278,.068,red);
        box(.108,W-.106,.237,.294,2.251,.031,lit);
        caption(serve?'물  ·  수저':'식기 반납',(b+c)/2,.013,2.552,1.409,.203,'#842f29');
        box(b,c,.597,D-.088,.873,.043,metal);
        box(b,c,.645,.712,.11,.729,0xb7b6ab);
        const width=(c-b)/3;
        for(let j=0;j<3;j++){
          const t=b+width*j;
          box(t+.011,t+width-.008,.637,.652,.124,.694,milk);
          box(t+.173,t+width-.175,.616,.642,.72,.026,metal);
          box(t+.033,t+width-.029,D-.332,D-.223,1.249,.698,red);
          foodPicture(S,t+.5*width,1.604,.544,.544,plateKinds.indexOf(serve?['tteok','dumpling','sundae'][j]:['shrimp','gimbap','tteok'][j]),D-.337);
        }
        box(x-.546,x+.55,.32,.395,1.878,.249,lit);
        caption(serve?'시원한 음료':'정수기',x,.311,1.999,.793,.157,'#4a4c55');
        if(serve){
          box(x-.506,x+.506,.281,.375,.246,1.594,glass);
          box(x-.467,x+.467,.364,.375,.256,1.564,0x595958);
          for(let j=0;j<5;j++){
            const y=.271+j*.301;
            box(x-.493,x+.493,.22,.368,y,.025,metal);
            for(let k=0;k<6;k++){
              const p=x-.377+k*.151;
              cyl(p,.296,y+.025,.214,.053,[0x85271f,0x348159,0x344567,0xeba240][(j+Math.floor(k/3))%4]);
              cyl(p,.296,y+.107,.046,.054,milk);
              cyl(p,.296,y+.239,.035,.029,dark);
            }
          }
          box(x-.015,x+.015,.201,.225,.242,1.593,metal);
          for(let j=0;j<4;j++){
            const u=b+.273+.236*j;
            for(let k=0;k<8;k++)cyl(u,.941,.916+.026*k,.032,.088,k%2?milk:metal);
          }
          for(let j=0;j<4;j++){
            const u=c-.289-.246*j;
            cyl(u,.86,.916,.173,.093,metal);
            for(let k=0;k<9;k++){
              const t=u+(k%3-1)*.028,d=.864+(Math.floor(k/3)-1)*.027;
              cyl(t,d,1.069,.149+.029*(k%2),.006,metal,7);
              if(j%2)bead(t,d,1.239+.024*(k%2),.016,.031,metal);
            }
          }
        }else{
          box(x-.506,x+.51,.335,.393,.138,1.642,metal);
          box(x-.354,x+.354,.322,.341,.778,.534,dark);
          for(const q of [-1,1]){
            cyl(x+.181*q,.262,.961,.233,.033,metal);
            box(x+.181*q-.034,x+.181*q+.034,.219,.34,1.158,.056,q===1?red:0x447cae);
          }
          box(x-.388,x+.388,.109,.352,.738,.05,metal);
          const mid=(b+c)/2;
          box(b+.068,c-.064,.739,1.517,1.396,.043,metal);
          for(const t of [b+.122,c-.119])for(const d of [.799,1.462])cyl(t,d,.916,.48,.025,metal);
          for(let j=0;j<6;j++){
            const t=mid-.593;
            box(t-.344,t+.344,.81,1.366,.916+j*.032,.03,j%2?dark:0x624031);
          }
          for(let k=0;k<2;k++)for(let j=0;j<4;j++)
            cyl(mid+.341+k*.418,1.106,.916+j*.049,.057,.17,milk);
          caption('식판은 여기에 놓아주세요',mid,.731,1.533,1.948,.144,'#fef4e8','#7f342c');
        }
      });
    }

    // Close the remnant of the roller-shutter bay at the G4 return.
    wallU(-347.69,-343.543,-16.828,FL,CY,{mat:M.wall,thick:.133});
    wallV(-343.543,-16.831,vN(-343.543)+.068,FL,CY,{mat:M.wall,thick:.121});
    furnish(-333,()=>{
      const lit={tex:'emit',color:0xfff4df},metal={tex:'metal',color:0xababa9,gloss:.51};
      const steel=0x3b3b3b,cream=0xeee9df,red=0x9a372d;
      const panel=(u,v,w,h,y,mat,d=.03)=>{
        bx(u-d*.5,u+d*.5,v-w*.5,v+w*.5,FL+y,h,mat,{solid:false});
      };
      const board=(x,v,s,w,title,code,rows)=>{
        const face=s>0?'+u':'-u';
        const text=(str,y,h,fg,span=w-.164)=>sg(str,x+s*.072,v,FL+y,span,h,face,{fg,bg:null,pxPerM:246,offset:.003});
        panel(x,v,w,1.639,.48,steel,.073);
        panel(x+s*.038,v,w-.042,1.601,.499,cream,.012);
        panel(x+s*.051,v,w-.047,.281,1.816,0x23384b,.013);
        panel(x+s*.051,v,w-.047,.037,.511,red,.013);
        text(title,1.952,.169,'#ffffff');
        text(code,1.542,.226,'#914030',w*.638);
        for(let j=0;j<rows.length;j++){
          const h=1.26-j*.218;
          text(rows[j],h,.123,'#37332e');
          if(j)panel(x+s*.052,v,w-.163,.008,h+.104,0xb3a997,.015);
        }
      };
      // The columns at the two ends are approached from opposite sides.
      for(const [s,x] of [[-1,-339.061],[1,-322.768]]){
        const face=s<0?'-u':'+u';
        for(const v of [-2.084,-1.117,-.244,.623,1.486]){
          panel(x,v,.841,2.261,.059,v<-.25?0x57473b:0xd4c7b2);
          if(v<-.25){
            for(let j=0;j<5;j++)panel(x+s*.019,v+(j-2)*.15,.052,2.247,.068,0x392e29,.013);
          }
        }
        panel(x,-.343,5.101,.113,.028,steel);
        panel(x,-.343,5.119,.427,2.343,0x1d2838);
        const desc=s<0?'←  G2 · G4     식당가     G1 · G3  →':'←  G1 · G3     식당가     G2 · G4  →';
        sg(desc,x+s*.026,-.343,FL+2.553,4.314,.21,face,{bg:null,fg:'#fbfafa',pxPerM:216});
        board(x+s*.064,-1.671,s,1.364,'회전초밥','G-029 · 030',['스시마이우','입구 · 대기석','A · B 통로']);
        board(x+s*.064,.935,s,1.382,'분식','G-022',['청년떡볶이','주문 · 반납','C · D 통로']);
      }
      board(-328.379,12.862,-1,1.875,'얌샘김밥','G-020 · 021',['김밥 · 떡볶이','라면 · 돈가스','←  주문하는 곳']);
      board(-343.462,-18.286,1,1.825,'서편 식당가','G-031 ~ 033',['공차','이디야커피','명랑핫도그']);
      for(const x of [-347.625,-343.604])bx(x-.044,x+.044,-16.773,-16.672,FL+.016,2.817,metal,{solid:false});
      bx(-347.676,-343.56,-16.781,-16.596,FL+2.637,.238,steel,{solid:false});
      bx(-347.676,-343.56,-16.691,-16.599,FL+2.589,.048,lit,{solid:false});
      // The narrow menu stand has two reading faces.
      const x=-331.694,v=4.171;
      panel(x,v,.991,1.732,.209,steel,.117);
      panel(x,v,.906,.078,.027,metal,.381);
      for(const c of [-.389,.389])panel(x,v+c,.036,.162,.064,steel,.088);
      for(const s of [1,-1]){
        const dir=s>0?'+u':'-u';
        const text=(str,y,w,h,fg)=>sg(str,x+s*.087,v,FL+y,w,h,dir,{fg,bg:null,pxPerM:248,offset:.002});
        panel(x+s*.063,v,.927,1.681,.231,cream,.017);
        panel(x+s*.074,v,.928,.278,1.643,red,.009);
        text('청년떡볶이',1.79,.739,.139,'#ffffff');
        const S={fr:{pu:x,pv:v,au:0,av:1,du:-s,dv:0}};
        for(const [j,[key,label]] of [['tteok','국물떡볶이'],['sundae','순대'],['shrimp','수제튀김']].entries()){
          const h=1.379-j*.408;
          foodPicture(S,s*.237,h,.306,.306,plateKinds.indexOf(key),-.087,dir);
          sg(label,x+s*.089,v-s*.166,FL+h,.458,.104,dir,{fg:'#4d3631',bg:null,pxPerM:277,offset:.003});
        }
      }
    });

    // Western food return
    // The rotated restaurant rooms leave a dead-end wedge against the skewed outer wall. Close its 1.5 m mouth
    // square to the outer wall, from the 요거트월드 rear corner (world coordinates of that model corner).
    K.wall(-360.38, 12.87, -361.74, 13.56, FL, CY, { mat: M.wall, thick: 0.14 });
    toilets(-386.0,-380.48,6.80,12.18,'-v',true);
    furnish(-382,()=>tactilePath([[-376.9,5.42],[-382.1,5.42],[-382.1,6.49]]));
    const cols = [];
    for (const u of [-345.8, -354.2, -362.6, -371.0]) for (const v of [-8, 0, 8]) { cols.push([u, v]); bx(u - 0.35, u + 0.35, v - 0.35, v + 0.35, FL, CY - FL, M.col, { skip: ['bottom', 'top'] }); }
    bx(-343.8, -342.8, -13.9, -12.9, FL, CY - FL, 0xd8d0c0);
    bx(-336.05, -334.95, 6.45, 7.55, FL, CY - FL, 0xd8d0c0);
    westIslands();
    westRim();
    furnish(-360, () => {
    const meals = diningTrays(K,P,FL,ROT,'고투몰 서편');
    // Table blocks stay clear of the central cut-throughs.
    const seats = { fr: { pu: 0, pv: 0, au: 1, av: 0, du: 0, dv: 1 } };
    for (const v of [-5.8, 6.6]) for (const u of [-373.8, -367.6, -359.8, -351.8, -339.4]) {
      if (v < 0 && u > -371 && u < -344.6) continue; // the frame closes behind the stool row
      if (cols.some(([cu, cv]) => Math.abs(u - cu) < 1.1 && Math.abs(v - cv) < 1.5)) continue;
      if (u === -339.4 && v < 0) diningSet(seats, -337.192, -7.62, false);
      else {
        diningSet(seats, u === -339.4 ? -338.428 : u, u === -339.4 ? 7.412 : v, u < -367);
        if(u < -367) meals.serve(u,v,v<0?'gimbap':'bibimbap',.76);
      }
    }
    foodHallSkin(-390, -329, -24, 20.2, FL + 3.0);
    for(const cove of diningLenses)if(cove[0]<0)diningCove(...cove);
    // _910: the column stands ahead-right of the westbound camera; furniture
    // defines a five-metre walking lane rather than an empty dining hall.
    vq(0x8a8b8d, -347.6, -16.75, -343.6, -16.75, FL + 0.03, FL + 2.7, '+v');
    for (let yy = FL + 0.08; yy < FL + 2.7; yy += 0.075) vq(0x636264, -347.6, -16.73, -343.6, -16.73, yy, yy + 0.012, '+v');
    sg('EDIYA COFFEE', -342.77, -13.4, FL + 1.77, 0.62, 0.25, '+u', { bg: '#222326', fg: '#ffffff', pxPerM: 150 });
    bx(-342.76, -342.69, -13.85, -13.05, FL + 0.04, 1.14, 0xc9a77c, { solid: false });
    sg(['생과일주스', '시원한 한 잔'], -342.67, -13.45, FL + 0.66, 0.75, 0.9, '+u', { bg: '#e6d5b8', fg: '#304e75', pxPerM: 130 });
    for (const u of [-347.804,-346.188,-344.542,-342.493]) {
      floorContact(u,-15.2,.619,.551);
      bx(u-.369,u+.369,-15.5,-14.9,FL+.653,.057,0x92612f,{solid:false});
      bx(u - 0.4, u + 0.4, -15.55, -14.85, FL + 0.71, 0.055, 0xe07a2a, { solid: false });
      for (const du of [-0.31, 0.31]) for (const v of [-15.47, -14.93]) bx(u + du - 0.025, u + du + 0.025, v - 0.025, v + 0.025, FL, 0.71, 0x92612f, { solid: false });
      for (const v of [-16.05, -14.35]) {
        placeSeat(u,v,FACE[v<-15?'+v':'-v'],'yellow');
      }
    }
    sg(['식사 메뉴', '김밥 · 우동 · 만두'], -354.2, -5.59, FL + 1.75, 1.15, 1.05, '-v', { bg: '#f1e8d4', fg: '#574b39', pxPerM: 130 });
    bx(-348.04, -347.96, -8.04, -7.96, FL, 2.55, 0x727572, { solid: false });
    bx(-348.04, -347.94, -8.52, -7.48, FL + 2.2, 0.6, 0x22262b, { solid: false });
    sg('고투몰 안내', -347.925, -8, FL + 2.5, 0.94, 0.5, '+u', { bg: '#2a5fa8', fg: '#ffffff', pxPerM: 140 });
    for (let station = -367.5; station < -344.5; station += 2.5) {
      const u = station === -345 ? -345.461 : station;
      bx(u - 0.35, u + 0.35, -7.246, -6.546, FL + 0.72, 0.05, 0xe4dfd2, { solid: false });
      pedestal(u,-6.896);
      for(const du of [-.57,.57])placeSeat(u+du,-6.896,FACE[du<0?'+u':'-u'],'bar');
    }
    // _970 is the C/D return, not the A/B mouth: occupied red stools are
    // immediately LEFT of the camera at (-336.8,4.5), alongside a counter.
    for (const [j, u] of [-337.0, -332.8, -328.6, -324.4].entries()) {
      bx(u - 0.60, u + 0.60, 3.4, 4.1, FL + 0.72, 0.05, 0xe4ddd0, { solid: false });
      pedestal(u,3.75,true);
      for (const du of [-0.312, 0.312]) for (const v of [3.02, 4.48]) {
        placeSeat(u+du,v,FACE[v<3.75?'+v':'-v'],'red');
      }
      shopper(u - 0.312, 4.48, 40 + j, FACE['-v'], true);
      if (j % 2 === 0) shopper(u + 0.312, 3.02, 44 + j, FACE['+v'], true);
      meals.serve(u,3.75,j%2?'gimbap':'tteokbokki');
    }
    meals.finish();
    tactilePath([[-340, -12], [-338.8, -6], [-340.2, -1.2], [-340.2, 5.4], [-329.2, 5.4], [-320.8,seamV(0,'S')]]);
    for (const [j, u] of [-341.5, -337.4, -332.7, -327].entries()) shopper(u, 5.4 + (j % 2 ? 0.7 : j===2?.618:-0.5), 90 + j, FACE[j % 2 ? '+u' : '-u']);
    tactilePath([[-320.8,seamV(0,'N')], [-329.2, -6], [-340.2, -6]]);
    westKitchenLamps((u,v,warm)=>downlight(u,v,FL+3,warm));
    for(const [u,v,h] of diningAir)if(u<0)foodAC(u,v,FL+h);
    for (const [u, v] of [[-369.2, -14.7], [-350.7, -14.7], [-379.6, 2.0]]) drainCover(u, v);
    // gm-D4: no overhead bar in the _970 return view; entrance directions
    // sit against the north food frontage outside that view.
    sg('서편 식당가 · 화장실 →', -335.127, -12.063, FL + 2.41, 2.915, 0.30, '-u', { bg: '#1b2233', fg: '#fff', pxPerM: 170 });
    });
    K.zone({ name: '고투몰 서편 푸드코트', floor: 'B1', sub: '얌샘김밥 · 요거트월드 G-012 · 화장실', poly: ptsXZ(bandUV.filter(p => p[0] < -320.5).concat([[-320.8, 16.4], [-320.8, -13.6]])), y0: FL - 0.5, y1: CY, priority: 1 });
  }
  K.detail({name:'고투몰 서편 화강석 휴게석',floor:'B1',poly:R(-319.8,-3.5,-298,4.25),y0:FL,y1:CY,
    visibleFrom:(x,y,z)=>{
      if(y<FL-.55 || y>CY+.25)return false;
      const [u,v]=UV(x,z);
      const du=Math.max(-319.8-u,0,u+298),dv=Math.max(-3.5-v,0,v-4.25);
      return du*du+dv*dv<75*75;
    }},()=>{
      // Give the west benches the same adult scale as the dining areas.
      const benches=Object.create(K);
      benches.person=(x,y,z,options)=>{
        const variant=Math.abs(Math.floor(x*9+z*11))%6;
        K.person(x,y,z,{h:1.601+.026*variant,...options});
      };
      westSeatFixtures(benches,P,ROT,FL);
    });
  furnish(-308, () => { // ---- 서편 휴게광장: rLMagJuViqo_445 ----
    tx('gt_rest_marble', 128, 256, [1.2, 2.4], (g, W, H, r) => {
      g.fillStyle = '#7f6a58'; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 26; i++) {
        const yy = r() * H; g.strokeStyle = i % 3 ? '#aa927a' : '#c6b19a'; g.lineWidth = 0.5 + r();
        g.beginPath(); g.moveTo(0, yy); for (let x = 0; x <= W; x += 12) g.lineTo(x, yy + Math.sin(x / 23 + i) * 11 + x * 0.25); g.stroke();
      }
    });
    fq({tex:'gt_island_polished'},-319.8,-3.5,-298,4.25,FL+.023);
    for (const u of [-309, -316]) bx(u - 0.605, u + 0.605, 2.895, 4.105, FL, CY - FL, { tex: 'gt_rest_marble', gloss: 0.5 }, { solid: false });
    for (const v of [-1.8, 1.8]) {
      const outer = ellipse(-309.5, v, 8.3, 2.15, 48), inner = ellipse(-309.5, v, 8.18, 2.03, 48);
      K.hpoly(M.led, outer, CY - 0.36, false, [inner]);
    }
    bx(-315.38, -315.31, 3.0, 4.0, FL + 1.88, 0.65, 0x232527, { solid: false });
    vq({ tex: 'emit', color: 0x2a5fa8 }, -315.29, 3.03, -315.29, 3.97, FL + 1.92, FL + 2.50, '+u');
    sg('고투몰 안내', -315.27, 3.5, FL + 2.2, 0.8, 0.2, '+u', { bg: null, fg: '#ffffff', pxPerM: 120 });
    // The two-faced restroom box projects from the left cream column.
    bx(-308.95, -308.25, 7.35, 8.1, FL + 1.99, 0.62, 0x202b48, { solid: false });
    sg(['화장실', '←'], -308.22, 7.72, FL + 2.3, 0.74, 0.6, '+u', { bg: '#202b48', fg: '#ffffff', pxPerM: 150 });
    sg(['화장실', '←'], -308.6, 7.32, FL + 2.3, 0.7, 0.6, '-v', { bg: '#202b48', fg: '#ffffff', pxPerM: 150 });
    for (const u of [-313, -303, -293]) {
      sg(['고투몰', '쇼핑'], u, 6.3, FL + 2.87, 0.36, 0.7, '+u', { bg: '#963749', fg: '#ffffff', pxPerM: 120 });
      sg(['고투몰', '쇼핑'], u - 0.02, 6.3, FL + 2.87, 0.36, 0.7, '-u', { bg: '#963749', fg: '#ffffff', pxPerM: 120 });
    }
  });
  furnish(407, () => {
    // _5/_20: an open parapet overlooks a lower space; the advert wall sits
    // almost two metres behind the round column centres at v=2.22.
    fq('gt_promenade',398.3,-3,approachEnd-.2,4.3,FL+.009);
    vq({ tex: 'gt_station_tile', color: 0xffffff, gloss: 0.3 }, 425, -3, 441.8, -3, FL, FL + 1.3, '+v');
    vq({ tex: 'gt_station_tile', color: 0xffffff, gloss: 0.3 }, 425, -5.95, 441.8, -5.95, FL - 2, approachCeil, '+v');
    for (const u of [407.5, 415.5, 423.5, 431.5, 439.0]) {
      bx(u - 2.05, u + 2.05, 4.25, 4.31, FL + 0.4, 2.1, 0x738e8c, { solid: false });
      vq({ tex: 'emit', color: 0x9dcac3 }, u - 2, 4.24, u + 2, 4.24, FL + 0.45, FL + 2.45, '-v');
      for (let j = 0; j < 5; j++) vq({ tex: 'emit', color: j % 2 ? 0xc0dfd6 : 0x75aaa6 }, u - 1.95 + j * 0.78, 4.23, u - 1.32 + j * 0.78, 4.23, FL + 0.55, FL + 2.32, '-v');
      sg('고투몰', u, 4.20, FL + 1.4, 1.0, 0.24, '-v', { bg: null, fg: '#edf6ef' });
    }
    for (const [i, u] of approachColumns.entries()) {
      const [x, z] = P(u, 2.22);
      K.cyl({ x, z, y: FL + 0.04, r: 0.435, h: 0.10, mat: 0x555b5d, seg: 16, solid: false });
      K.cyl({ x, z, y: FL + 0.80, r: 0.435, h: 0.10, mat: 0x9ea3a6, seg: 16, solid: false });
      bx(u - 0.21, u + 0.21, 1.72, 1.83, FL + 0.08, 0.58, 0xbfc4c5, { solid: false });
      if (i % 2 === 0) {
        bx(u - 0.125, u + 0.125, 1.73, 1.84, FL + 1.68, 0.25, 0xc0282a, { solid: false });
        sg('화재', u, 1.71, FL + 1.82, 0.18, 0.10, '-v', { bg: null, fg: '#ffffff', pxPerM: 140 });
      }
    }
    for (let u = 403.5; u < 441; u += 3) for (const v of [-1.6, 1.15]) {
      bx(u - 0.12, u + 0.12, v - 0.67, v + 0.67, approachCeil - 0.045, 0.045, 0xbfc2c0, { solid: false });
      fq(M.led, u - 0.075, v - 0.6, u + 0.075, v + 0.6, approachCeil - 0.05, false);
    }
    for (let u = 425; u < 441.8; u += 1.5) bx(u - 0.025, u + 0.025, -3.0, -2.95, FL + 1.3, 0.8, 0xb8bcbf, { solid: false });
    for (const y of [FL + 1.45, FL + 1.77, FL + 2.08]) bx(425, 441.8, -3.0, -2.95, y, 0.05, 0xb8bcbf, { solid: false });
    // TStorage ends at u=425, so _20 is 13 m west of _5 before this frontage.
    bx(415, 425, -2.98, -2.80, FL, 2.72, 0xe6ecef, { solid: false });
    for (const u of [415, 418.33, 421.66, 425]) bx(u - 0.025, u + 0.025, -2.79, -2.73, FL, 2.72, 0x2b385b, { solid: false });
    bx(415, 425, -2.8, -2.71, FL + 2.48, 0.24, 0x2b385b, { solid: false });
    for (const u of [416.65, 420, 423.35]) {
      vq('gt_storage_glass', u - 1.59, -2.72, u + 1.59, -2.72, FL + 0.15, FL + 2.45, '+v');
      sg('TStorage', u, -2.68, FL + 1.68, 1.9, 0.43, '+v', { bg: null, fg: '#3a3f44', pxPerM: 160 });
      sg('편리하고 안전한 물품보관', u, -2.68, FL + 2.02, 2.4, 0.18, '+v', { bg: null, fg: '#596168', bold: false, pxPerM: 150 });
    }
    tactilePath([[398.3, 0], [441.6, 0]]);
    sg('고투몰 · 동편 식당가  ↑', 403.4, 0, FL + 2.52, 3.6, 0.37, '+u', { bg: '#202b48', fg: '#ffffff' });
    sg('7호선 반포역 방면  ↑', 400.2, 0, FL + 2.52, 3.6, 0.37, '-u', { bg: '#202b48', fg: '#ffffff' });
    for (const [i, u] of [408, 416.8, 421, 433.7].entries()) shopper(u, i % 2 ? -0.8 : 0.8, 70 + i, i % 2 ? FACE['+u'] : FACE['-u']);
  });
  { // ---- 동편 푸드코트 (east end, 잠원로) ----
    // Directory order follows the operator's T section. The compressed
    // returns of this end of B1 do not have surveyed unit boundaries.
    const unit=(number,name,menu,bg,fg='#ffffff')=>({
      name,unit:number,menu:[menu],bg,fg,sub:number+' · 위치 추정'
    });
    const east = [
      unit('T-015','아빠곰탕 반포점','곰탕 · 만두','#4a3730','#fff7df'),
      unit('T-017','진돈까스 반포식당','돈까스 · 우동','#292420','#ffdfbe'),
      unit('T-016','김가네 신반포점','김밥 · 비빔밥','#18457d','#fff4e4'),
      unit('T-008','다모아','칼국수 · 잔치국수','#194334'),
      unit('T-009','명인만두','고기만두 · 김치만두','#ad321f'),
    ];
    const fu = 398.6, uE = v => { const e = edgesAtV(v); return e[e.length - 1]; };
    const eastFront = { pu: fu, pv: 0, au: 0, av: 1, du: 1, dv: 0 };
    // gm-L6: the east-facing return has a plain south wall. Retain its food tenants west of u388.
    stallRow(east.slice(0, 3), eastFront, -15.5, -3.7, v => uE(v) - 0.14 - fu, '동편 푸드코트');
    stallRow(east.slice(3), { pu: 0, pv: 7.0, au: 1, av: 0, du: 0, dv: 1 }, 370.5, 386.8, u => Math.min(4.0, vS(u) - 7.14), '동편 푸드코트');
    wallU(370.5, 386.8, 11.0, FL, CY, { mat: M.wall, thick: 0.14 }); // shop backs; leaves a 2.5 m corridor to the toilet doors
    wallV(fu, 3.7, 9.5, FL, CY, { mat: 0xe1ddd4, thick: 0.14 });
    stallRow([unit('T-011','본설렁탕','설렁탕 · 만두','#563934')], { pu: fu, pv: 0, au: 0, av: 1, du: 1, dv: 0 }, 10.0, 15.2, v => uE(v) - 0.14 - fu, '동편 푸드코트');
    const north = [
      { name:'슈퍼몬스터', sub:'T-024 · 반포고투몰점', bg:'#c73d65', fg:'#fff8f1',
        samples:[['떡볶이','tteokbokki'],['수제 튀김','tempura']], menu:['떡볶이 · 수제 튀김'] },
      { name:'인사동칼국수만두', sub:'T-033·034 · 고투몰 본점', bg:'#6b3a1e', fg:'#fff3d6',
        samples:[['뚝배기만두전골','hotpot'],['칼국수','noodles']], menu:['뚝배기만두전골 · 인사동칼국수','감자옹심이'] },
      { name:'쇼부', sub:'생라멘 · 덮밥', bg:'#621e19', menu:['생라멘 · 냉모밀 · 돈까스덮밥','새우튀김덮밥 · 연어덮밥'] }
    ];
    const islands=[
      [unit('T-021','반포메밀집','물막국수 · 비빔막국수 · 만두','#44605b'),
       unit('T-020','던킨 반포자이점','도넛 · 커피','#ec7323'),
       {name:'압구정칼국수',sub:'반포고투몰점',bg:'#7a2e1f',fg:'#fff',menu:['칼국수 · 만두','비빔국수']}],
      [unit('T-043','죠스떡볶이','떡볶이 · 튀김 · 순대','#b3261e'),
       {name:'COMPOSE COFFEE',sub:'컴포즈커피',bg:'#272627',fg:'#ffd019',fx:'cafe',menu:['아메리카노 · 카페라떼']}]
    ];
    const fv = -14.6;
    stallRow(north, { pu: 0, pv: fv, au: 1, av: 0, du: 0, dv: -1 }, 372.5, 396.5, u => fv - vN(u) - 0.14, '동편 푸드코트');
    toilets(371, 385, 13.6, 18.9, '-v');
    const cols = [];
    for (const u of [376.6, 385.0, 393.4]) for (const v of [-8, 8]) {
      cols.push([u, v]);
      if (v < 0) { const [x, z] = P(u, v); K.cyl({ x, z, y: FL, r: 0.3, h: CY - FL, mat: 0xf1efea, seg: 24 }); }
      else bx(u - 0.45, u + 0.45, v - 0.45, v + 0.45, FL, CY - FL, 0xd9d2c4, { skip: ['bottom', 'top'] });
    }
    { const [x, z] = P(377, 1.4); K.cyl({ x, z, y: FL, r: 0.3, h: 3.3, mat: 0xf1efea, seg: 24 }); }
    bx(391.55, 392.45, 4.05, 4.95, FL, CY - FL, 0xd9d2c4);
    const service = [];
    for (const side of [-1,1]) for (let j=0;j<(side<0?3:2);j++) {
      const u=373.6+j*8, v=side<0?-10.2:2.2, W=5.5;
      const S={fr:{pu:u,pv:v,au:1,av:0,du:0,dv:side}};
      const it=islands[side<0?0:1][j];
      service.push({side,j,u,v,W,S,it});
      counterMeals(it,S,.18,W-.18,.27,.946);
      const [x,z]=P(u+W/2,v-side*.55);
      const shopZone={place:'gotomall',floor:'B1',name:it.name,sub:it.unit?it.sub:'동편 푸드코트',
        mapArrival:{x,y:FL,z,yaw:FACE[outFace(S)],pitchDeg:-11}};
      K.interact({shop:it.name,shopZone,x,y:FL,z,yaw:FACE[outFace(S)],r:1.61,label:it.name+' · 주문'});
    }
    furnish(383, () => {
    const meals = diningTrays(K,P,FL,ROT,'고투몰 동편');
    foodHallSkin(368.3, 404, -19.5, 19.7, FL + 3.5);
    const endBay = bays.at(-1);
    tactilePath([[endBay.ub, seamV(NB,'N')], [371.2, -6.2], [371.2, 0], [398.3, 0]]);
    tactilePath([[endBay.ub, seamV(NB,'S')], [371.2, 6.4], [371.2, 0]]);
    // 02: one continuous stretched white light strip, framed in two recessed steps.
    for (const v of [-3.25, 3.0]) bx(368.3, 398.5, v, v + 0.25, FL + 3.05, 0.25, 0xd8d2c8, { solid: false, skip: ['top'] });
    for (const u of [368.3, 398.25]) bx(u, u + 0.25, -3.25, 3.25, FL + 3.05, 0.25, 0xd8d2c8, { solid: false, skip: ['top'] });
    for (const v of [-3.12, 3.0]) fq(0xeeeae1, 368.4, v, 398.4, v + 0.12, FL + 3.17, false);
    fq({ tex: 'emit', color: 0xf6f4ee }, 368.5, -3, 398.3, 3, FL + 3.3, false);
    for (let u = 368.5; u < 398.3; u += 3) bx(u, u + 0.055, -3.02, 3.02, FL + 3.27, 0.04, 0xc7c2b8, { solid: false, skip: ['top'] });
    eastKitchenLamps((u,v,warm)=>downlight(u,v,FL+3.5,warm));
    for(const [u,v,h] of diningAir)if(u>0)foodAC(u,v,FL+h);
    for(const cove of diningLenses)if(cove[0]>0)diningCove(...cove);
    // _40 has five dense rows of small north-side tables. The east-facing
    // _1795 view changes to round cafe tables on the left and open floor right.
    const smallTable = (u, v, seed, cafe = false) => {
      const [x, z] = P(u, v);
      if (cafe) K.cyl({ x, z, y: FL + 0.72, r: 0.35, h: 0.05, mat: 0xf1eee7, seg: 24, solid: false });
      else bx(u - 0.35, u + 0.35, v - 0.35, v + 0.35, FL + 0.72, 0.05, 0xe8e2d5, { solid: false });
      pedestal(u,v,false,cafe);
      for (const side of [-1, 1]) {
        const cu=u+side*.62;
        placeSeat(cu,v,FACE[side>0?'-u':'+u'],cafe?'cafe':seed%3?'ruby':'black');
        if ((seed + side) % 4 !== 0) shopper(cu, v, seed + (side > 0 ? 41 : 0), FACE[side > 0 ? '-u' : '+u'], true);
      }
      meals.serve(u,v,cafe?'cafe':['bibimbap','tteokbokki','gimbap'][seed%3]);
    };
    for (const [i, u] of [373.8, 376.1, 378.4, 380.7, 383.0, 386.0].entries()) for (const [j, v] of [-2.2, -3.85, -5.5, -7.15, -8.8].entries()) {
      if (!cols.some(([cu, cv]) => Math.abs(u - cu) < 1.05 && Math.abs(v - cv) < 0.8)) smallTable(u, v, 180 + i * 5 + j);
    }
    for (const [i, u] of [389.5, 392.0, 395.0].entries()) for (const v of [-2.3, -5.4]) smallTable(u, v, 230 + i, true);
    // Keep the southern row of islands west of u=387. The eastern
    // junction, sightline to the restrooms and arrows remain unobstructed.
    meals.finish();
    for (const {side,j,u,v,W,S,it} of service) {
      islandKitchen(S,W,it);
      for (let i=0;i<6;i++) {
        const a=.18+(W-.36)*(i+.5)/6;
        const [px,pz]=P(...Lp(S,a,.27));
        K.withTerrainAnchor(px,pz,()=>lbox(S,a-.21,a+.21,.065,.475,FL+.94,.006,j%2?0x85786e:0x5b4032,{solid:false}));
      }
      shopper(u + 2.4, v + side * 1.1, 120 + j, FACE[side < 0 ? '+v' : '-v']);
      for (let q = 0; q < 2; q++) {
        const queueU = side < 0 && j === 1 ? 380.55 + q * .814 : u + .65 + q * .814;
        shopper(queueU, v - side * 0.7, 130 + j * 3 + q, FACE[side < 0 ? '-v' : '+v']);
      }
    }
    // Lower downlit strip over the food-street section; preserve the broad
    // luminous rest-plaza ceiling further west (older photographed view 02).
    fq(M.ceil, 378.5, -4.5, 398.3, 4.5, FL + 3.0, false);
    eastAisleLamps((u,v,warm)=>downlight(u,v,FL+3,warm));
    for (const [j, u] of [374.8, 378.1, 382.0, 386.5, 391.2, 395.1].entries()) {
      shopper(u, j % 2 ? 0.75 : -0.75, 150 + j, FACE[j % 2 ? '+u' : '-u']);
      if (j % 2 === 0) shopper(u + 0.6, -1.25, 160 + j, FACE['-u']);
    }
    for (const u of [372, 387.52]) {
      bx(u - 0.32, u + 0.32, -9.05, -8.98, FL + 0.05, 1.66, 0x272c29, { solid: false });
      vq({ tex: 'emit', color: 0xfffdf5 }, u - 0.3, -8.97, u + 0.3, -8.97, FL + 0.08, FL + 1.68, '+v');
      for (let j = 0; j < 4; j++) {
        const a = P(u - 0.27, -8.96), b = P(u + 0.27, -8.96), y0 = FL + 0.20 + j * 0.32, y1 = y0 + 0.29;
        K.quad('gt_food_menu_lit', [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], [DV[0], 0, DV[1]], [[j / 4, 0], [(j + 1) / 4, 0], [(j + 1) / 4, 1], [j / 4, 1]]);
      }
      sg('메뉴 안내', u, -8.94, FL + 1.56, 0.54, 0.17, '+v', { bg: '#fffdf5', fg: '#33382f', bold: false });
    }
    // _40's corrected u387 camera: menu stand six metres ahead-left, round column ten metres ahead.
    bx(380.95, 381.05, 0.88, 1.52, FL + 0.02, 1.8, 0xd4d4d0, { solid: false });
    vq({ tex: 'emit', color: 0xffffff }, 381.07, 0.91, 381.07, 1.49, FL + 0.08, FL + 1.76, '+u');
    sg(['오늘의 메뉴', '칼국수 · 만두', '식사 안내'], 381.09, 1.2, FL + 1.0, 0.54, 1.45, '+u', { bg: null, fg: '#526666', pxPerM: 120 });
    bx(394.8, 396.1, -4.5, -3.8, FL, 1.02, 0xf5f1e8, { top: 0xd8d4ca, solid: false });
    sg(['커피 · 음료', '주문'], 394.77, -4.15, FL + 0.6, 0.62, 0.58, '-u', { bg: null, fg: '#6d5842', pxPerM: 120 });
    // Angled price sheet on the actual counter, clear of the table for two.
    bx(395.058,395.288,-4.36,-3.94,FL+1.022,.014,0x716b5b,{solid:false});
    bx(395.138,395.176,-4.334,-3.966,FL+1.035,.459,0x4c4538,{solid:false});
    sg(['커피 · 음료','오늘의 메뉴'],395.134,-4.15,FL+1.266,.347,.431,'-u',{bg:'#b55420',fg:'#fff7e7',pxPerM:350});
    // 31: narrow EAST ZONE sign, illuminated pillars, six coloured direction arrows.
    // A small two-sided hanging blade aligned with the open junction.
    for(const u of [388.82,390.1])bx(u-.009,u+.009,3.531,3.549,FL+2.887,.184,0x44474b,{solid:false});
    bx(388.64,390.28,3.482,3.598,FL+2.554,.354,0x242529,{solid:false});
    for(const [v,face] of [[3.481,'-v'],[3.599,'+v']]){
      sg('EAST ZONE',389.46,v,FL+2.731,1.547,.313,face,{bg:'#22252a',fg:'#fff',sub:'동편광장',pxPerM:170,offset:.005});
    }
    for (const u of [378.04, 381.5]) {
      bx(u - 0.44, u + 0.44, 3.95, 4.2, FL, 2.55, 0x252927, { solid: false });
      vq({ tex: 'emit', color: 0xf3eee3 }, u - 0.39, 3.93, u + 0.39, 3.93, FL + 0.25, FL + 2.35, '-v');
      sg(['GOTOMALL', '매장 안내', '즐거운 쇼핑'], u, 3.91, FL + 1.6, 0.74, 0.65, '-v', { bg: null, fg: '#c57271', pxPerM: 130 });
      vq(0xea9baf, u - 0.39, 3.92, u + 0.39, 3.92, FL + 0.2, FL + 0.33, '-v');
    }
    const arrowColours = [0x729738, 0x348ebe, 0x58a798, 0x79ab44, 0xd89491, 0xdf9a52];
    for (let i = 0; i < 6; i++) {
      const angle = -Math.PI / 2 + i * Math.PI / 3, cu = 389.46, cv = 3.54;
      const transform = (a, b) => P(cu + Math.cos(angle) * a - Math.sin(angle) * b, cv + Math.sin(angle) * a + Math.cos(angle) * b);
      K.hpoly(0xece8de, [[0.52, -0.25], [1.18, -0.25], [1.18, -0.42], [1.62, 0], [1.18, 0.42], [1.18, 0.25], [0.52, 0.25]].map(p => transform(...p)), FL + 0.025);
      K.hpoly(arrowColours[i], [[0.56, -0.21], [1.22, -0.21], [1.22, -0.32], [1.53, 0], [1.22, 0.32], [1.22, 0.21], [0.56, 0.21]].map(p => transform(...p)), FL + 0.027);
    }
    K.hpoly(0x505e5e, ellipse(389.46, 3.54, 0.72, 0.55, 32), FL + 0.029);
    for(const dir of [-1,1]){
      const [x,z]=P(389.46,3.54+dir*.144);
      K.floorText('동편광장',{x,z,y:FL+.034,w:.956,h:.219,rotY:ROT+(dir===1?0:Math.PI),fg:'#ffffff',pxPerM:278});
    }
    fq(0xc3ccc6,389.021,3.531,389.899,3.549,FL+.033);
    for (const [u, v] of [[376.5, -12.4], [392.5, -12.4], [396.2, -3]]) drainCover(u, v);
    // _1795: plants and green delivery crates at the edge of the food street.
    for (const u of [392.9]) {
      const v = 4.6, [x, z] = P(u, v);
      K.cyl({ x, z, y: FL, r: 0.27, h: 0.42, mat: 0xc5b69b, seg: 10, solid: false });
      for (let i = 0; i < 13; i++) {
        const a = i * 2.4;
        bx(u + Math.cos(a) * 0.31 - 0.12, u + Math.cos(a) * 0.31 + 0.12, v + Math.sin(a) * 0.25 - 0.10, v + Math.sin(a) * 0.25 + 0.10, FL + 0.48 + i % 4 * 0.17, 0.08, i % 2 ? 0x66844e : 0x3c653d, { solid: false });
      }
      for (let i = 0; i < 3; i++) {
        bx(391.65, 392.2, 3.69, 4.04, FL + i * 0.3, 0.29, 0x2f7d4a, { solid: false });
        for (let j = 0; j < 5; j++) vq(0x1b5635, 391.68 + j * 0.1, 3.68, 391.73 + j * 0.1, 3.68, FL + 0.06 + i * 0.3, FL + 0.23 + i * 0.3, '-v');
      }
    }
    for (const [u, v] of cols.slice(0, 3)) {
      bx(u - 0.38, u + 0.38, v + 0.36, v + 0.64, FL + 2.15, 0.4, 0xe4e2da, { solid: false });
      bx(u - 0.31, u + 0.31, v + 0.64, v + 0.66, FL + 2.18, 0.06, 0x74766f, { solid: false });
    }
    K.hpoly(M.darkStone, ptsXZ([[370.5, -3.4], [396.5, 5.0], [396.5, 5.16], [370.5, -3.24]]), FL + 0.012);
    for (const [face, du] of [['+u', 0.045], ['-u', -0.045]]) sg(face === '-u' ? '동편 푸드코트 · 화장실' : '3·7·9호선 고속터미널역 →', 364 + du, 2, FL + 3.05, 5.1, 0.20, face, { bg: '#1b2233', fg: '#fff', pxPerM: 180 });
    bx(363.965, 364.035, -0.65, 4.65, FL + 2.875, 0.35, 0x1b2233, { solid: false });
    });
    K.zone({ name: '고투몰 동편 푸드코트', floor: 'B1', sub: '압구정칼국수 · 화장실 · 반포역 방면', poly: ptsXZ(RUV(368.3, -18.6, 404, 19.7)), y0: FL - 0.5, y1: CY, priority: 1 });
  }

  // Polish (#207/#208, walk 2026-11-07): east of MAYO the island runs on with the 수제도장 stall,
  // 나무샘 (antique tables and chairs set out front) and a dessert stall with tables, toward the
  // food street. The round-13 frame _100 that put an oval planter here is the view east under
  // the 경축 banner at u≈345 (same banner, bar sign and florist as #201), not a west view at u369.
  {
    const L = lay(363), i0 = 359.3, i1 = 367.6;
    wallU(i0, i1, L.mid, FL, CY, { mat: M.spine, thick: 0.2 });
    wallV(i1, L.fB, L.fC, FL, CY, { mat: M.wall, thick: 0.22 });
    const cFr = { pu: 0, pv: L.fC, au: 1, av: 0, du: 0, dv: -1 }, bFr = { pu: 0, pv: L.fB, au: 1, av: 0, du: 0, dv: 1 };
    for (const [line, fr, v] of [['C', cFr, L.fC], ['B', bFr, L.fB]]) wallU(i0, i1, v, AY + 0.04, CY, { mat: M.fascia, thick: 0.14 });
    const isle = [
      ['C', cFr, i0, 361.3, { name: '수제도장', sub: '도장 · 명패', fx: 'frames', bg: '#242526' }],
      ['C', cFr, 361.3, 365.0, { name: '나무샘', sub: '원목 가구 · 소품', fx: 'deco', bg: '#242526' }],
      ['C', cFr, 365.0, i1, { name: '디저트 · 음료', sub: '동편 식당가', fx: 'cafe', bg: '#e8b04a', fg: '#3a2414', menu: ['츄러스 · 아이스크림', '커피 · 음료'] }],
      ['B', bFr, i0, 363.4, { ...CAT.women, name: CAT.women.label }],
      ['B', bFr, 363.4, i1, { ...CAT.acc, name: CAT.acc.label }],
    ];
    for (const [line, fr, a0, a1, info] of isle) {
      const S = makeShop({ line: 'E' + line, a0, a1, fr, depth: () => 3.3, r: 0.3 + a0 % 0.4 });
      S.named = true; S.uc = (a0 + a1) / 2;
      buildShop(S, info);
    }
    furnish(363, () => {
      // 수제도장: the white two-column banner at the front.
      sg(['수제도장', '전문'], 359.619, L.fC + 0.122, FL + 1.483, 0.449, 0.751, '+v', { bg: '#f7f5ef', fg: '#2e3576', pxPerM: 170 });
      // 나무샘: small painted tables, a white console and bentwood chairs set out on the floor.
      const tbl = (u, v, w, d, h, col) => { bx(u - w / 2, u + w / 2, v - d / 2, v + d / 2, FL + h - 0.04, 0.04, col, { solid: false }); for (const du of [-1, 1]) for (const dv of [-1, 1]) bx(u + du * (w / 2 - 0.04) - 0.02, u + du * (w / 2 - 0.04) + 0.02, v + dv * (d / 2 - 0.04) - 0.02, v + dv * (d / 2 - 0.04) + 0.02, FL, h - 0.04, col, { solid: false }); };
      // Dessert stall: poster stand and two white tables with red and grey chairs (#208).
      bx(365.3, 366.0, L.fC + 0.25, L.fC + 0.3, FL, 1.75, 0xe9dfcf, { solid: false });
      sg(['츄러스', '아이스크림'], 365.65, L.fC + 0.31, FL + 1.15, 0.62, 1.05, '+v', { bg: '#f1e6d6', fg: '#7b3f22', pxPerM: 150 });
      for (const [k, [u, v]] of [[366.4, L.fC + 1.1], [367.3, L.fC + 1.7]].entries()) {
        tbl(u, v, 0.6, 0.6, 0.72, 0xf3f1ea);
        for (const [cu, cv, col] of [[u - 0.5, v, 0xc23b36], [u + 0.5, v, k ? 0xc23b36 : 0x9c9fa1]]) { bx(cu - 0.2, cu + 0.2, cv - 0.2, cv + 0.2, FL + 0.44, 0.04, col, { solid: false }); bx(cu - 0.2, cu + 0.2, cv - 0.2, cv - 0.17, FL + 0.44, 0.42, col, { solid: false }); for (const du of [-0.17, 0.17]) for (const dv of [-0.17, 0.17]) bx(cu + du - 0.015, cu + du + 0.015, cv + dv - 0.015, cv + dv + 0.015, FL, 0.44, 0x55585a, { solid: false }); }
      }
      shopper(367.3 - 0.5, L.fC + 1.7, 48, FACE['+u'], true);
      // The welcome board moves to the island's east end, facing the food street.
      sg('고투몰에서 즐거운 쇼핑 하세요', i1 + 0.13, L.mid, FL + 2.48, 2.5, 0.8, '+u', { bg: '#efe6d2', fg: '#8a7858', pxPerM: 150 });
      // Blue folding chair kept beside the island end, clear of both aisles.
      bx(368.25, 368.75, -2.05, -1.55, FL + 0.43, 0.055, 0x2f5fae, { solid: false });
      bx(368.69, 368.75, -2.05, -1.55, FL + 0.48, 0.45, 0x2f5fae, { solid: false });
      for (const du of [-0.19, 0.19]) for (const dv of [-0.20, 0.20]) bx(368.5 + du - 0.018, 368.5 + du + 0.018, -1.8 + dv - 0.018, -1.8 + dv + 0.018, FL, 0.44, 0x8c9194, { solid: false });
      shopper(368.5, -1.8, 52, FACE['-u'], true);
      for (const cu of [360.5, 363.5, 366.5]) panelCove(cu, 5.8, 2.98, 3.2, CY - 0.18);
      for (const cu of [360, 366]) foodAC(cu, 8.05, CY - 0.20);
    });
  }

  // ---------- exits ----------
  const ADS = [[['GOTO MALL', '신상품 입고'], '#c2185b', '강남터미널 지하쇼핑센터'], [['반포한강공원', '지하보도 →'], '#2e7d32', '스트리트갤러리 · 핑크라인 따라'], [['고투몰', '매장 안내'], '#1f3b5a', 'gotomall.kr · 02-535-8182'], [['경부선', '고속버스'], '#455a64', '서울고속버스터미널 · 1번 출구'], [['3·7·9호선', '고속터미널역'], '#6d4c41', '환승 안내']];
  let adN = 0;
  // These stairs have no ground-floor lobby large enough for area
  // detection. The centre, width and outward normal come from each flight.
  meta.streetEntrances.length=0;
  const streetDoor=(a,b,y,w)=>{
    const dx=a[0]-b[0],dz=a[1]-b[1],length=Math.hypot(dx,dz);
    const nx=dx/length,nz=dz/length;
    meta.streetEntrances.push({x:a[0]+nx*.49,z:a[1]+nz*.49,y,w,nx,nz,other:null,authoredDoor:true});
  };
  for (const X of EXITS) {
    if (X.connectorOnly) {
      // The adjacent model owns the next part of this corridor. Keep its fixed
      // underground threshold when registering the western public stairs.
      const [u0,,u1] = X.pass, [u,v] = X.E(13,-1.86), front = X.eV + .35;
      K.slab(R(u0,v-.28,u1,front),FL,{mat:M.floor,edge:false});
      K.slab(R(u0-.10,v-.28,u1+.10,front),CY+.25,{under:M.ceil,walk:false,edge:false});
      for (const side of [u0,u1]) wallV(side,v-.28,front,FL,CY,{mat:M.wall});
      sg('고터·세빛 관광안내센터',u,front,FL+2.70,2.60,.29,'+v',
        {bg:'#902452',fg:'#fff0f5',sub:'반포한강공원 · 지하 공공보행통로',pxPerM:160,box:.045});
      K.zone({name:'원베일리 공공보행통로 연결부',floor:'B1',sub:'고터세빛 관광안내센터 · 반포한강공원',
        poly:R(u0,v-.28,u1,front),y0:FL-.5,y1:CY,priority:4});
    } else buildExit(X);
  }
  function buildExit(X) {
    const a = X.a, c = X.c, E = X.E;
    const rect = (al0, al1, ac0, ac1) => { const p = E(al0, ac0), q = E(al1, ac1); return [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[0], q[0]), Math.max(p[1], q[1])]; };
    const polyOf = r => R(r[0], r[1], r[2], r[3]);
    const wallAlong = (al0, al1, ac, y0, y1, o) => { const p = E(al0, ac), q = E(al1, ac); wl(p[0], p[1], q[0], q[1], y0, y1, o); };
    const wallAcross = (al, ac0, ac1, y0, y1, o) => { const p = E(al, ac0), q = E(al, ac1); wl(p[0], p[1], q[0], q[1], y0, y1, o); };
    const faceA = a[0] === 1 ? '+u' : a[0] === -1 ? '-u' : a[1] === 1 ? '+v' : '-v';
    const faceNA = { '+u': '-u', '-u': '+u', '+v': '-v', '-v': '+v' }[faceA];
    const HOLE = 9.0, L0 = 11.5, L1 = 14.5, END = X.elevator ? 16.9 : L1;
    // G2's stairwell reached 2.5-3 m past the 반포대로 kerb. Its opening now ends after the first flight and the
    // lower flight runs on under the sidewalk. The roof slab there has its underside at ROOF, 2.4 m over the landing.
    const OPEN = X.id === 'G2' ? 5.5 : HOLE, ROOF = -0.6;
    const northCanopy = X.side === 'N';
    // bp_02: 8-1 extends west of the bus shelter, leaving the lift freestanding at its east end.
    // bp_34 aerial: 8-2 roof instead covers the full eastward run. Keep B1 geometry unchanged.
    // G2's canopy stops at the end of its opening instead of running over 반포대로 and its crossing.
    // G14 and G16 lie on the same line, only 17 m apart. End the
    // housing after the nine-metre surface opening, with turning space
    // in front of G16. G14's second landing stays under the pavement.
    const CAN0 = X.id === '8-1' ? -7 : -0.1;
    const CAN1 = X.id === 'G2' ? OPEN + 0.3 : X.id === 'G14' ? HOLE + 2.14 : CAN0 + 16;
    const metro = X.kind === 'metro';
    const title = metro ? `${X.id}번 출구` : `${X.id} 출구`;
    // stairs (two flights) + landings
    const s0 = E(0, 0), s5 = E(5, 0), s65 = E(6.5, 0), s115 = E(L0, 0);
    const pa = P(...s5), pb = P(...s0), pc = P(...s115), pd = P(...s65);
    // The flight tops out on the pavement that streets.js lays at the mouth: its 0.15 m raised sidewalk (G1, G12, G14)
    // or the 0.18 m plinth slab at exit 1, not on the bare y=0 ground plane (which the groundHole removes here).
    const TOP = { G1: 0.15, G12: 0.15, G14: 0.15, '1': 0.18 }[X.id] ?? 0;
    streetDoor(pb,pa,TOP,2.58);
    K.stairs(pa[0], pa[1], pb[0], pb[1], { w: 3.2, ya: -3, yb: TOP, mat: { tex: 'tile', color: 0xd9d4ca }, sideMat: 0x8c8882 });
    if (X.escalator) {
      // The public plans mark escalators on these branches; the fitted lower run shares a stair landing.
      const sa = P(...E(L0, -0.55)), sb = P(...E(6.5, -0.55));
      const ea = P(...E(L0, 1.1)), eb = P(...E(6.5, 1.1));
      K.stairs(sa[0], sa[1], sb[0], sb[1], { w: 2.1, ya: FL, yb: -3, mat: M.floor, sideMat: 0x8c8882 });
      K.escalator(ea[0], ea[1], eb[0], eb[1], { w: 0.82, ya: FL, yb: -3, dir: 'up', mat: 0x626867 });
    } else K.stairs(pc[0], pc[1], pd[0], pd[1], { w: 3.2, ya: FL, yb: -3, mat: { tex: 'tile', color: 0xd9d4ca }, sideMat: 0x8c8882 });
    K.slab(polyOf(rect(5, 6.5, -1.65, 1.65)), -3, { mat: { tex: 'tile', color: 0xd9d4ca }, under: 0x9a968f, thick: 0.25, ceil: false });
    K.slab(polyOf(rect(L0, X.elevator ? L1 + 0.25 : END + 0.05, -1.65, 1.65)), FL, { mat: M.floor, under: false });
    // J_ONEBAILEY_G2: carry the level landing through the outer wall to its boundary.
    // The owner's corridor starts at E(13,-1.75) = (-289.8764,-36.3812).
    // covered part ceiling
    K.slab(polyOf(rect(HOLE, END + 0.1, -1.85, 1.85)), CY + 0.3, { mat: 'concrete', under: M.ceil, thick: 0.3, walk: false, edge: false });
    fq(M.led, ...rect(HOLE + 0.6, END - 0.4, -0.15, 0.15), CY - 0.012, false);
    if (OPEN < HOLE) {
      K.slab(polyOf(rect(OPEN, HOLE, -1.85, 1.85)), ROOF + 0.3, { mat: 'concrete', under: M.ceil, thick: 0.3, walk: false, edge: false });
      fq(M.led, ...rect(OPEN + 0.5, HOLE - 0.4, -0.15, 0.15), ROOF - 0.012, false);
    }
    // ground hole over the open stairwell
    K.groundHole(polyOf(rect(-0.1, OPEN, -1.85, 1.85)));
    // Underground walls; north-side surface plinths are built separately below.
    const passAlong = a[1] === 0; // passage leaves through a side wall (else through the end)
    for (const sgn of [-1, 1]) {
      const toBand = passAlong && sgn === X.bandSideAc;
      // The 8 landing is also the north entrance of the Line 3 upper hall.
      const toLine3 = X.id === '8' && sgn === 1;
      if(toLine3)K.slab(polyOf(rect(L0+.1,L1-.1,1.65,1.75)),FL,{mat:M.floor,under:false,edge:false});
      wallAlong(-0.1, OPEN, sgn * 1.75, -6.3, northCanopy ? 0 : 1.0, { mat: sgn > 0 ? M.granite : M.wall, mat2: sgn > 0 ? M.wall : M.granite, thick: 0.2, capMat: 0xcfc9bf });
      if (OPEN < HOLE) wallAlong(OPEN, HOLE, sgn * 1.75, -6.3, ROOF, { mat: sgn > 0 ? M.granite : M.wall, mat2: sgn > 0 ? M.wall : M.granite, thick: 0.2 });
      wallAlong(HOLE, END, sgn * 1.75, -6.3, CY, { mat: M.wall, thick: 0.2, openings: toBand || toLine3 ? [{ at: (L0 + L1) / 2 - HOLE, w: toLine3 ? 2.8 : 3.0, y0: FL, y1: -3.25 }] : [] });
    }
    if (OPEN < HOLE) {
      wallAcross(HOLE, -1.85, 1.85, CY, ROOF, { mat: M.wall, mat2: M.granite, thick: 0.2 });
      wallAcross(OPEN, -1.85, 1.85, ROOF, 0, { mat: M.wall, mat2: M.granite, thick: 0.2, capMat: 0xcfc9bf });
    } else wallAcross(HOLE, -1.85, 1.85, CY, northCanopy ? 0 : 1.0, { mat: M.wall, mat2: M.granite, thick: 0.2, capMat: 0xcfc9bf });
    if (passAlong) wallAcross(END, -1.85, 1.85, -6.3, CY, { mat: M.wall, thick: 0.2 });
    // passage to the band
    const [pu0, pv0, pu1, pv1] = X.pass;
    K.slab(R(pu0, pv0, pu1, pv1), FL, { mat: M.floor, under: false, edge: false });
    if (X.id === 'G2') {
      // Extend across the diagonal OSM edge so the corner of the threshold has support.
      const westEnd=vN(pu0);
      const patch=[P(pu0,pv1),P(pu0,westEnd),P(X.uc,pv1)];
      K.slab(patch,FL,{mat:M.floor,under:false,edge:false});
      K.slab(patch,CY+.3,{mat:'concrete',under:M.ceil,thick:.3,walk:false,edge:false});
      wallV(pu0,pv1,westEnd,FL,CY,{mat:M.wall,thick:.2});
    }
    if (X.id === 'G1') {
      // The diagonal OSM edge leaves a floorless triangle west of the landing: floor it and carry the stair's
      // west side wall straight on to the solid envelope, so the opening no longer looks out onto nothing.
      const uw = X.uc - 1.75, vw = vS(uw), patch = [P(uw - .1, vS(uw - .1)), P(X.uc, pv0), P(uw - .1, pv0)];
      K.slab(patch, FL, { mat: M.floor, under: false, edge: false });
      K.slab(patch, CY + .3, { mat: 'concrete', under: M.ceil, thick: .3, walk: false, edge: false });
      wallV(uw, vw, pv1, FL, CY, { mat: M.wall, thick: .2 });
    }
    K.slab(R(pu0 - 0.1, pv0, pu1 + 0.1, pv1), CY + 0.3, { mat: 'concrete', under: M.ceil, thick: 0.3, walk: false, edge: false });
    if (pv1 - pv0 > 0.7) {
      if (X.id === 'G2') {
        // From the mall, the retail branch turns left before the stairs (B110 merchant directions).
        const mid = (pv0 + pv1) / 2;
        wallV(pu0, pv0, pv1, FL, CY, { mat: M.wall, thick: .2,
          openings: [{ at: mid - pv0, w: 2.68, y0: FL, y1: FL + 2.77 }] });
        sg('원베일리 스퀘어', pu0 + .11, mid, FL + 2.94, 2.62, .27, '+u', { bg: '#333c43', fg: '#fbf7e8' });
      } else wallV(pu0, pv0, pv1, FL, CY, { mat: M.wall, thick: .2 });
      wallV(pu1, pv0, pv1, FL, CY, { mat: M.wall, thick: .2 });
      fq(M.led, (pu0 + pu1) / 2 - 0.12, pv0 + 0.3, (pu0 + pu1) / 2 + 0.12, pv1 - 0.3, CY - 0.012, false);
      if (pv1 - pv0 > 4) for (let v = pv0 + 1.2; v < pv1 - 2.2; v += 3.2) { // ad lightboxes on the passage walls
        const ad = ADS[(adN++) % ADS.length], ad2 = ADS[(adN++) % ADS.length];
        sg(ad[0], pu0 + 0.12, v + 0.9, FL + 1.7, 1.7, 1.5, '+u', { bg: ad[1], fg: '#fff', sub: ad[2] });
        sg(ad2[0], pu1 - 0.12, v + 0.9, FL + 1.7, 1.7, 1.5, '-u', { bg: ad2[1], fg: '#fff', sub: ad2[2] });
      }
    }
    // The original portal at v=11.66 intersects the WC in front of G1.
    // Set the two glass screens back from the shopping aisle. The actual
    // stair flights, wells, floor plates and outer openings do not move.
    const southPortal=X.id==='G1'?19.036:X.id==='G3'?14.322:null;
    if(southPortal!==null){
      const west=X.id==='G1',gate=southPortal;
      const [g0,g1]=X.mouth;
      const bounds=west?[-386.13,-376.45]:[-338.57,-328.43];
      for(const [l,r] of [[bounds[0],g0],[g1,bounds[1]]]){
        wallU(l,r,gate,FL,CY,{mat:M.wall,thick:.128});
        bx(l,r,gate-.081,gate+.081,FL,.089,0x4b4542,{solid:false});
        bx(l,r,gate-.097,gate+.097,FL+2.34,.615,0x363739,{solid:false});
      }
      if(!west)for(const x of bounds)wallV(x,gate,vS(x)-.039,FL,CY,{mat:M.wall,thick:.127});
      for(const c of [g0+.482,g1-.482]){
        // Keep closed panes solid even when their streamed decals are off.
        wallU(c-.567,c+.567,gate,FL,FL+2.299,{mat:{tex:'glass',color:0xdee6e0},thick:.022});
      }
      furnish(X.uc,()=>{
        const schedule=west?['래미안퍼스티지 중심상가','반포4동']:['위너스시티','르본시티 방면'];
        for(const [j,a] of [(bounds[0]+g0)/2,(g1+bounds[1])/2].entries()){
          sg(schedule[j],a,gate-.103,FL+2.65,Math.min(j?1.363:2.537,(j?bounds[1]-g1:g0-bounds[0])-.11),
            .197,'-v',{bg:null,fg:'#ebe6db',pxPerM:218});
          const w=Math.min(1.88,(j?bounds[1]-g1:g0-bounds[0])-.285);
          // Read the destination on exit, and the local directory on entry.
          const hint=west?['화장실','서편 식당가']:['서편 식당가','고속터미널역'];
          const bearing=west?['↗','→']:['←','→'];
          for(const s of [-1,1]){
            const arrival=s>0;
            const surface=(front,back)=>s>0?[gate+back,gate+front]:[gate-front,gate-back];
            const label=(y,text,size,width,fg)=>sg(text,a,gate+s*.156,FL+y,width,size,arrival?'+v':'-v',
              {bg:null,fg,pxPerM:237,offset:.005});
            bx(a-w*.5,a+w*.5,...surface(.117,.065),FL+.456,1.532,0x595453,{solid:false});
            bx(a-w*.5+.031,a+w*.5-.031,...surface(.124,.116),FL+.49,1.466,0xf2efe6,{solid:false});
            bx(a-w*.5+.038,a+w*.5-.038,...surface(.135,.123),FL+1.568,.383,arrival?0x315461:0x233043,{solid:false});
            bx(a-w*.5+.038,a+w*.5-.038,...surface(.134,.122),FL+.499,.074,arrival?0x247882:0xe1ad44,{solid:false});
            label(1.741,arrival?'고투몰':'나가는 곳',.157,w-.183,'#ffffff');
            label(1.248,arrival?bearing[j]:X.id,.418,Math.min(.856,w-.313),'#293c50');
            label(.752,arrival?hint[j]:schedule[j],.163,w-.151,'#293240');
          }
        }
      });
    }

    // inner signage: header over the tunnel mouth (seen while descending) and over the mall-side opening
    const hm = E(HOLE - 0.12, 0);
    sg(metro ? '고속터미널역' : 'GOTO MALL 고투몰', hm[0], hm[1], -1.1, 3.0, 0.55, faceNA, { bg: '#1f2a3d', fg: '#fff', sub: metro ? '3·7·9호선 · GOTO MALL 강남터미널 지하쇼핑센터' : '강남터미널 지하쇼핑센터 · 3·7·9호선 고속터미널역' });
    const inward = X.side === 'N' ? 1 : -1; // +v into the band from a north gate
    const Ly = lay(X.uc), front = X.doorV ?? (X.side === 'N' ? Ly.fA : Ly.fD);
    // Photos 06/07/12: blue G4, green G13 and pink 8-1 headers, glass threshold doors.
    const gateColor = X.id === 'G12' ? '#843f53' : X.id === 'G4' ? '#1d6fb8' : ['G13', 'G15'].includes(X.id) ? '#3b8445' : X.id === '8-1' ? '#c49aa6' : '#252627';
    const gateDest = X.id === 'G4' ? '반포한강공원' : X.id === 'G13' ? '고속버스터미널(경부·영동선)' : X.id === 'G15' ? '원촌중학교' : X.dest;
    if (X.id === 'G5') furnish(X.uc, () => {
      // 2023 walk-up photo: three deep-blue header bays, dark stiles,
      // paired dot graphics, and an offset tactile strip. The photo does
      // not give the later corridor alignment; keep X.pass and J3 as-is.
      const v = front + 0.04, [lo, hi] = X.mouth, mid = X.uc;
      const frame = 0x252a30, face = '-v', glass = {tex:'glass', color:0xc1d4d8};
      const b = (u0,u1,d0,d1,y,h,mat) => bx(u0,u1,v+d0,v+d1,FL+y,h,mat,{solid:false});
      fq(M.ceil,lo-.08,Math.min(v,X.eV)-.10,hi+.08,Math.max(v,X.eV)+.10,FL+3.25,false);
      for (const u of [mid-1.36,mid+1.06]) downlight(u,v-.75,FL+3.25);
      // The door is set between pale stone returns, above a narrow band
      // of darker polished floor. Keep the finishes on the existing approach.
      fq({tex:'gt_floor',color:0x8d8180,gloss:.5},lo,v-2.05,hi,v-.018,FL+.009);
      for (const [a,c] of [[lo-.12,lo],[hi,hi+.12]]) {
        for (let k=0;k<5;k++) b(a,c,-.095,.108,.036+k*.576,.569,M.granite);
      }
      // Dark jambs divide the three upper blue panels without extending the
      // gate outside its existing keep. The separate captions use plain text.
      const seams = [lo,mid-.65,mid+.70,hi];
      for (let i=0;i<3;i++) {
        const L=seams[i]+.026,R=seams[i+1]-.026,C=(L+R)/2,w=R-L;
        const panel = i===1 ? '#123957' : '#11344f';
        b(L,R,-.064,.064,2.34,.56,parseInt(panel.slice(1),16));
        b(L+.025,R-.025,-.075,-.063,2.40,.035,0x2e5b7d);
        if (i===2) sg('고투몰',C,v-.077,FL+2.64,w-.10,.18,face,{bg:null,fg:'#e9f0f6',bold:false,pxPerM:180});
        else {
          sg('G5',C+.39,v-.077,FL+2.67,.23,.23,face,{bg:'#e8eceb',fg:'#213747',pxPerM:180});
          sg('호남선 터미널',C-.16,v-.078,FL+2.67,.89,.20,face,{bg:panel,fg:'#f0f4fa',pxPerM:175});
        }
      }
      for (const u of seams) b(u-.029,u+.029,-.077,.077,2.31,.64,frame);
      b(lo,hi,-.075,.075,2.29,.065,frame);
      b(lo,hi,-.075,.075,2.90,.042,frame);
      sg('고투몰  G5',mid,v+.085,FL+2.61,2.34,.22,'+v',{bg:null,fg:'#e4eff4',pxPerM:150});
      const renderMark = (letter, color) => {
        const id = 'gt_g5_photo_dot_'+letter;
        K.texture(id,256,256,(g,w,h)=>{
          g.clearRect(0,0,w,h); g.fillStyle=color; g.font='bold 300px Arial,sans-serif';
          g.textAlign='center'; g.textBaseline='alphabetic'; g.fillText(letter,w/2,h*.94,w*.92);
          g.globalCompositeOperation='destination-in';g.beginPath();
          for(let j=4;j<256;j+=7)for(let k=4;k<256;k+=7){g.moveTo(k+2.45,j);g.arc(k,j,2.45,0,Math.PI*2);}
          g.fill();g.globalCompositeOperation='source-over';
        },[1,1],{transparent:true});
        K.material(id,new K.THREE.MeshBasicMaterial({map:K.T.custom(id).tex,transparent:true,alphaTest:.22,depthWrite:false,side:K.THREE.DoubleSide}));
        return {tex:id};
      };
      const blueG=renderMark('G','#3384bc'), paleFive=renderMark('5','#e5eced');
      // Park the inner leaves open at the sides so the level game entrance
      // reads as a passage, not an invitation to walk through closed glass.
      const panes = [[lo+.06,mid-1.44,paleFive],[mid-1.40,mid-.77,blueG],
        [mid+.77,mid+1.40,paleFive],[mid+1.44,hi-.06,blueG]];
      for (const [L,R,mark] of panes) {
        b(L+.021,R-.021,-.018,.018,.07,2.18,glass);
        for (const h of [.047,2.24]) b(L,R,-.034,.034,h,.044,frame);
        for (const u of [L,R]) b(u-.022,u+.022,-.036,.036,.046,2.23,frame);
        const nearMid=Math.abs(L-mid)<Math.abs(R-mid)?L:R;
        const hand=nearMid+(nearMid<mid?-.07:.07);
        b(hand-.018,hand+.018,-.071,-.033,.62,1.12,0x283039);
        const a=P(R-.045,v-.044),c=P(L+.045,v-.044),top=FL+1.42,bot=FL+.15;
        K.quad(mark,[[a[0],bot,a[1]],[c[0],bot,c[1]],[c[0],top,c[1]],[a[0],top,a[1]]],[-DV[0],0,-DV[1]]);
      }
      // Traveler-facing right-hand tactile approach, stopping at the
      // visible threshold instead of suggesting a route beyond the photo.
      fq(0xd9b44e,lo+.03,v-.30,hi-.03,v-.025,FL+.018);
      for (let u=lo+.15;u<hi-.13;u+=.15) {
        for (const dv of [-.23,-.14,-.055]) fq(0xf2ce68,u-.021,v+dv-.022,u+.021,v+dv+.022,FL+.020);
      }
      tactilePath([[mid-1.22,v-2.04],[mid-1.22,v-.297]]);
      exitPictogram(mid+.08,v-.084,FL+2.87,face);
    });
    else furnish(X.uc, () => {
      // Two automatic doors parked behind the fixed sidelights. In the earlier
      // curtain one walked through the glass. At 8-1 the full-width fascia is
      // recessed to the head of the stair so it clears the angled W3 fare line.
      const face = inward > 0 ? '+v' : '-v', backFace = inward > 0 ? '-v' : '+v';
      const wide = X.id === '8-1';
      const gateV = southPortal ?? (wide ? X.eV + .365 : front - inward * .04);
      const [g0, g1] = X.mouth, gw = g1 - g0, opening = wide ? 1.40 : 1.078;
      const bays = wide ? 3 : 1, leafW = (gw/2-opening)/bays;
      const frame = X.id === 'G15' ? 0x44392f : 0x2b2e30;
      const metal = {color:0xabb0ac,gloss:.56};
      const b = (a,c,d,t,y,h,m) => bx(a,c,gateV+inward*d,gateV+inward*t,FL+y,h,m,{solid:false});
      fq(M.ceil, g0-.08, Math.min(gateV,X.eV)-.34, g1+.08, Math.max(gateV,X.eV)+.34, FL+3.25, false);
      for (const u of [X.uc-1.25,X.uc+1.25]) downlight(u,gateV+inward*(wide?.23:-.75),FL+3.25);
      const glass = {tex:'glass',color:0xbed6d3};
      for (const side of [-1,1]) {
        const jamb=X.uc+side*opening;
        for (let i=0;i<bays;i++) {
          const u=jamb+side*leafW*(i+.5), l=u-leafW/2, r=u+leafW/2;
          vq(glass,l+.023,gateV,r-.023,gateV,FL+.04,FL+2.31,face);
          for (const h of [.034,2.295]) b(l,r,-.039,.039,h,.056,frame);
          b(l,r,-.022,.022,.086,.082,metal);
          b(l+.025,r-.025,.016,.021,.968,.039,0xe3e5df);
          const seam=jamb+side*leafW*i;
          b(seam-.025,seam+.025,-.045,.045,.031,2.315,frame);
        }
        const stop = X.uc+side*gw*.5;
        b(stop-.045,stop+.045,-.074,.074,.026,2.947,frame);
        // Slightly offset plane, weather seals and paired safety decals on each slider.
        const lead=jamb-side*.065, tail=lead+side*opening;
        const l=Math.min(lead,tail), r=Math.max(lead,tail);
        const v=gateV-inward*.101;
        vq(glass,l+.02,v,r-.02,v,FL+.046,FL+2.294,face);
        for(const u of [lead,tail]) b(u-.022,u+.022,-.128,-.074,.035,2.273,frame);
        for(const h of [.046,2.26]) b(l,r,-.129,-.073,h,.052,metal);
        b(lead-.012,lead+.012,-.132,-.069,.12,2.11,metal);
        for(const h of [.905,.939]) b(l+.03,r-.03,-.106,-.09,h,.012,0xdbdedb);
      }
      b(g0,g1,-.175,.135,2.315,.055,frame);
      b(g0,g1,-.065,.065,2.37,.58,parseInt(gateColor.slice(1),16));
      b(g0,g1,-.088,.088,2.956,.27,M.granite);
      b(X.uc-.165,X.uc+.165,.091,.16,2.292,.071,0x192228);
      b(X.uc-.02,X.uc+.02,.16,.164,2.323,.013,0x63ffcc);
      for(const v of [-.17,.16]) b(g0,g1,v,v+.019,.023,.006,metal);
      if (X.id === 'G4') {
        sg('Welcome to GOTO MALL', X.uc - inward * 1.12, gateV + inward * 0.075, FL + 2.65, 1.98, 0.22, face, { bg: null, fg: '#ffffff', bold: false, pxPerM: 130 });
        sg('G4 출구 | 반포한강공원', X.uc + inward * 1.08, gateV + inward * 0.075, FL + 2.65, 2.1, 0.23, face, { bg: null, fg: '#ffffff', pxPerM: 130 });
        sg(['서편 매장 안내','G-002  메가MGC커피','G-022  청년떡볶이'],X.uc+2.68,gateV+inward*.09,FL+1.58,
          1.04,.78,face,{bg:'#f6f0db',fg:'#353c43',pxPerM:110});
      } else if (X.id === '8-1') {
        sg('한강공원', X.uc - 2.1, gateV + 0.075, FL + 2.65, 2.5, 0.24, face, { bg: null, fg: '#ffffff', pxPerM: 150 });
        sg('G8-1', X.uc + 3.6, gateV + 0.075, FL + 2.65, 0.7, 0.23, face, { bg: '#8d8b90', fg: '#fff', pxPerM: 180 });
      } else sg(`${title} | ${gateDest}`, X.uc, gateV + inward * 0.075, FL + 2.65, gw - 0.2, 0.24, face, { bg: null, fg: '#ffffff', pxPerM: 130 });
      sg('GOTO MALL 고투몰', X.uc, gateV - inward * 0.075, FL + 2.65, gw - 0.25, 0.34, backFace, { bg: null, fg: '#ffffff', sub: '강남터미널 지하쇼핑센터', pxPerM: 110 });
      for (const side of [-1, 1]) {
        const isG = side * inward < 0;
        // Keep metro exit 8 / 8-1 / 8-2 readable; stripping the leading 8 alone would blank exit 8.
        const letter = isG ? (X.id.startsWith('G') || X.id === '1' ? 'G' : '8') : (X.id === '1' ? '9' : X.id.slice(1));
        if (!letter) continue;
        const key = `gt_gate_dots_${X.id}_${isG ? 'lead' : 'number'}`;
        K.texture(key, 512, 512, (g, W, H) => {
          g.clearRect(0, 0, W, H); g.fillStyle = isG ? '#eeeeec' : gateColor;
          g.font = 'bold 650px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
          g.fillText(letter, W / 2, H * 0.97, W * 0.94);
          // A single dot mask clips the actual glyph silhouette, rather than speckling the glass.
          g.globalCompositeOperation = 'destination-in'; g.beginPath();
          for (let y = 5; y < H; y += 10) for (let x = 5; x < W; x += 10) { g.moveTo(x + 3.5, y); g.arc(x, y, 3.5, 0, Math.PI * 2); }
          g.fill(); g.globalCompositeOperation = 'source-over';
        }, [1, 1], { transparent: true });
        K.material(key, new K.THREE.MeshBasicMaterial({ map: K.T.custom(key).tex, transparent: true, alphaTest: 0.25, side: K.THREE.DoubleSide, depthWrite: false }));
        const u = X.uc + side * (opening + leafW * (wide ? 1.5 : .5)), half = wide ? 1.43 : leafW/2-.065;
        // Texture's +u axis follows the reader's right, so south-side gates no longer mirror.
        const a = P(u - inward * half, gateV + inward * 0.045), b = P(u + inward * half, gateV + inward * 0.045);
        K.quad({ tex: key }, [[a[0], FL + 0.3, a[1]], [b[0], FL + 0.3, b[1]], [b[0], FL + 1.7, b[1]], [a[0], FL + 1.7, a[1]]], [DV[0] * inward, 0, DV[1] * inward]);
      }
      if (X.id === 'G15') {
        for (let i = 0; i < 18; i++) {
          const al = 11.5 - i * 5 / 18, y = FL + (i + 1) * 3 / 18 + 0.003;
          const r = rect(al - 0.035, al, -1.5, 1.5); fq(0xb9beba, ...r, y);
        }
        for (const side of [-1, 1]) {
          const a = P(...E(11.5, side * 1.57)), b = P(...E(6.5, side * 1.57));
          K.quad({ tex: 'glass', color: 0xd9e2db }, [[a[0], FL + 0.1, a[1]], [b[0], -2.9, b[1]], [b[0], -2.05, b[1]], [a[0], FL + 0.95, a[1]]], [DU[0] * side, 0, DU[1] * side]);
        }
        // 30: red infrared heater, silver grille and brown transom above the glass.
        const hu = X.uc + 1.45, hv = gateV + inward * 0.18;
        bx(hu - 0.43, hu + 0.43, hv - 0.10, hv + 0.10, FL + 2.79, 0.28, 0x9e2428, { solid: false });
        for (let t = 0; t < 5; t++) vq(0xbab4a4, hu - 0.31, hv + inward * 0.11, hu + 0.31, hv + inward * 0.11, FL + 2.82 + t * 0.045, FL + 2.83 + t * 0.045, face);
      }
      exitPictogram(X.uc, gateV + inward * 0.09, FL + (X.id === '8-1' ? 2.93 : 3.08), face);
      if (X.id === '8-1') {
        // gm-L8: keep both vending machines west of the walk to W3.
        for (const [u, colour] of [[-91, 0xf1f1ee], [-89.9, 0x285da0]]) {
          const frontV = gateV + 4.1;
          bx(u - 0.47, u + 0.47, frontV, frontV + 0.75, FL + 0.03, 1.96, colour, { solid: false });
          vq(0x27343e, u - 0.37, frontV - 0.01, u + 0.20, frontV - 0.01, FL + 0.85, FL + 1.72, '-v');
          for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
            const uu = u - 0.31 + col * 0.13, yy = FL + 0.91 + row * 0.20;
            bx(uu - 0.042, uu + 0.042, frontV - 0.055, frontV - 0.015, yy, 0.13, [0xe5e6db, 0xd65d46, 0x57a0b7, 0xdab858][(col + row) % 4], { solid: false });
          }
          vq(0x23282b, u - 0.33, frontV - 0.02, u + 0.31, frontV - 0.02, FL + 0.24, FL + 0.45, '-v');
          vq(0xb5c9c2, u + 0.27, frontV - 0.02, u + 0.40, frontV - 0.02, FL + 1.0, FL + 1.22, '-v');
          sg('음료', u, frontV - 0.025, FL + 1.83, 0.67, 0.17, '-v', { bg: null, fg: colour === 0x285da0 ? '#ffffff' : '#274753' });
        }
        tactilePath([[g0, gateV + 1.5], [X.uc - 1.2, gateV + 1.5]]);
        fq({ color: 0x3974a4, gloss: 0.3 }, X.uc - 4.7, gateV + 1.9, X.uc - 3.3, gateV + 2.65, FL + 0.025);
        const [sx, sz] = P(X.uc - 4, gateV + 2.25);
        K.floorText('자전거 이동통로', { x: sx, z: sz, y: FL + 0.03, w: 1.25, h: 0.45, rotY: ROT, fg: '#ffffff' });
      }
      if(southPortal!==null){
        // The new ribs already reach the landing. One caution pad at the opening.
        caution(X.uc,gateV);
      }else{
        const tv0 = Math.min(X.eV, gateV + inward * 0.8), tv1 = Math.max(X.eV, gateV + inward * 0.8);
        fq(0xd7ae35, X.uc - 0.19, tv0, X.uc + 0.19, tv1, FL + 0.014);
        fq(0xe0b745, g0, gateV - 0.22, g1, gateV + 0.22, FL + 0.015);
        for (const du of [-0.13, -0.065, 0, 0.065, 0.13]) fq(0xf0c95e, X.uc + du - 0.012, tv0, X.uc + du + 0.012, tv1, FL + 0.018);
      }
      if (X.id === 'G13') {
        // 07: the narrow EAST ZONE map is mounted beside the door, outside the walking lane.
        const u = X.uc + inward * 2.8, v = gateV + inward * 0.05;
        bx(u - 0.45, u + 0.45, v - 0.06, v + 0.06, FL + 0.05, 2.0, 0x232323, { solid: false });
        const rect = (a0, a1, y0, y1, col) => vq({ tex: 'emit', color: col }, u + a0, v + inward * 0.075, u + a1, v + inward * 0.075, FL + y0, FL + y1, face);
        rect(-0.45, 0.45, 0.05, 0.3, 0x74a441);
        sg(['동편광장', 'EAST ZONE'], u, v + inward * 0.08, FL + 1.85, 0.78, 0.25, face, { bg: null, fg: '#ffffff', pxPerM: 150 });
        rect(-0.035, 0.035, 0.45, 1.62, 0xd5ded9);
        for (let j = 0; j < 6; j++) {
          const h = 0.5 + j * 0.19;
          rect(-0.2, 0.2, h, h + 0.035, j < 2 ? 0xa8ce4d : j < 4 ? 0xe3a1ae : 0x91cfe8);
          sg(`G${13 - j * 2}`, u - inward * 0.28, v + inward * 0.085, FL + h + 0.03, 0.19, 0.08, face, { bg: null, fg: '#eeeeec', pxPerM: 150 });
          sg(`G${14 - j * 2}`, u + inward * 0.28, v + inward * 0.085, FL + h + 0.03, 0.19, 0.08, face, { bg: null, fg: '#eeeeec', pxPerM: 150 });
        }
        sg('GOTOMALL', u, v + inward * 0.085, FL + 0.17, 0.7, 0.12, face, { bg: null, fg: '#ffffff', pxPerM: 150 });
      }
    });
    // ---- street level: canopy, glass, header sign ----
    if (northCanopy) {
      // 2026 bp_02: low grey stone, almost full-height green glass and fine light steel.
      const BASE = 0.45, TOP = 2.8, RAKE = CAN1 - 0.75, FRAME = 0xa3a8ab;
      const glass = { tex: 'glass', color: 0x9fbfae };
      const cbx = (al0, al1, ac0, ac1, y, h, mat) => { const r = rect(al0, al1, ac0, ac1); bx(r[0], r[2], r[1], r[3], y, h, mat, { solid: false, skip: [] }); };
      const vertex = (al, ac, y) => { const [x, z] = P(...E(al, ac)); return [x, y, z]; };
      // Solid-looking 80 mm fins, sloping in the length/height plane (no dark outline).
      const fin = (al0, y0, al1, y1, ac) => {
        const da = al1 - al0, dy = y1 - y0, len = Math.hypot(da, dy), oa = dy * 0.04 / len, oy = -da * 0.04 / len;
        const section = [[al0 - oa, y0 - oy], [al1 - oa, y1 - oy], [al1 + oa, y1 + oy], [al0 + oa, y0 + oy]];
        const p = side => section.map(([al, y]) => vertex(al, ac + side * 0.04, y));
        const left = p(-1), right = p(1);
        K.quad(FRAME, left, [-DV[0], 0, -DV[1]]); K.quad(FRAME, right, [DV[0], 0, DV[1]]);
        for (let i = 0; i < 4; i++) {
          const j = (i + 1) % 4, na = section[i][1] - section[j][1], ny = section[j][0] - section[i][0], nl = Math.hypot(na, ny);
          K.quad(FRAME, [left[i], left[j], right[j], right[i]], [DU[0] * na / nl, ny / nl, DU[1] * na / nl]);
        }
      };
      for (const side of [-1, 1]) {
        wallAlong(CAN0, CAN1, side * 1.75, 0, BASE, { mat: 0x8e8f8c, thick: 0.2, capMat: 0x8e8f8c });
        const printedSide=X.id==='G12'&&side===1;
        // On the street side the printed film sits flush with frosted green glass.
        if(printedSide)K.material('g12-street-glass',new K.THREE.MeshLambertMaterial({
          color:0x75958b,transparent:true,opacity:.67,depthWrite:false,
        }));
        wallAlong(CAN0, RAKE, side * 1.75, BASE, TOP,
          { mat: printedSide?'g12-street-glass':glass, thick: 0.03 });
        if(printedSide){
          const [x,z]=P(...E(RAKE-2.8,1.773));
          K.detail({name:'고투몰 G12 · 지상 유리 점인쇄',floor:'지상',y0:0,y1:3.15,
            poly:polyOf(rect(RAKE-5.4,RAKE,1.75,2)),resource:windowPrint,visualOnly:true,
            visibleFrom:(px,py,pz)=>py>=-.25&&(px-x)*DV[0]+(pz-z)*DV[1]>0,
          },()=>windowPrint.value(K,x,(BASE+TOP)/2,z,ROT));
        }
        const n = [DV[0] * side, 0, DV[1] * side];
        K.quad(glass, [vertex(RAKE, side * 1.75, BASE), vertex(CAN1, side * 1.75, BASE), vertex(RAKE, side * 1.75, TOP), vertex(RAKE, side * 1.75, TOP)], n);
        for (let al = CAN0; al < RAKE - 0.04; al += 1.5) cbx(al - 0.04, al + 0.04, side * 1.75 - 0.04, side * 1.75 + 0.04, BASE, TOP - BASE, FRAME);
        cbx(RAKE - 0.04, RAKE + 0.04, side * 1.75 - 0.04, side * 1.75 + 0.04, BASE, TOP - BASE, FRAME);
        cbx(CAN0, RAKE, side * 1.75 - 0.04, side * 1.75 + 0.04, TOP - 0.08, 0.08, FRAME);
        if(!printedSide)for (let al = CAN0 + 4.5; al < RAKE; al += 4.5) fin(al, BASE, al - 0.65, TOP, side * 1.75);
        fin(CAN1, BASE, RAKE, TOP, side * 1.75);
      }
      wallAcross(CAN1, -1.85, 1.85, 0, BASE, { mat: 0x8e8f8c, thick: 0.2, capMat: 0x8e8f8c });
      // Flush roof and raked glazed closed end; transverse roof ribs at 2.5 m centres.
      K.quad(glass, [vertex(CAN0, -1.75, TOP), vertex(RAKE, -1.75, TOP), vertex(RAKE, 1.75, TOP), vertex(CAN0, 1.75, TOP)], [0, 1, 0]);
      K.quad(glass, [vertex(RAKE, -1.75, TOP), vertex(CAN1, -1.75, BASE), vertex(CAN1, 1.75, BASE), vertex(RAKE, 1.75, TOP)], [DU[0] * (TOP - BASE) / Math.hypot(TOP - BASE, 0.75), 0.75 / Math.hypot(TOP - BASE, 0.75), DU[1] * (TOP - BASE) / Math.hypot(TOP - BASE, 0.75)]);
      for (let al = CAN0; al < RAKE; al += 2.5) cbx(al - 0.04, al + 0.04, -1.75, 1.75, TOP - 0.08, 0.08, FRAME);
      for (const al of [CAN0, RAKE]) cbx(al, al + 0.08, -1.75, 1.75, TOP - 0.15, 0.15, FRAME);
      // Collision stays just inside the sloping end, without adding a visible vertical glass panel.
      wallAcross(CAN1, -1.85, 1.85, 0, TOP, { mat: 'gt_canopy_collision', thick: 0.02 });
      for (const side of [-1, 1]) wallAlong(RAKE, CAN1, side * 1.75, 0, TOP, { mat: 'gt_canopy_collision', thick: 0.02 });
      const hp = ac => E(CAN0 - 0.06, ac);
      cbx(CAN0 - 0.07, CAN0 - 0.02, -1.3, 1.3, 2.18, 0.4, FRAME);
      if (metro) {
        sg(X.id, ...hp(-1.02), 2.38, 0.42, 0.3, faceNA, { bg: '#f5c400', fg: '#111', pxPerM: 110 });
        sg('고속터미널역', ...hp(-0.04), 2.38, 1.3, 0.25, faceNA, { bg: '#e5e9e6', fg: '#303a36', pxPerM: 110 });
        [3, 7, 9].forEach((ln, i) => sg(String(ln), ...hp(0.78 + i * 0.19), 2.38, 0.17, 0.21, faceNA, { bg: LINE[ln], fg: '#fff', pxPerM: 110 }));
      } else sg(`고투몰 ${X.id}`, ...hp(0), 2.38, 2.3, 0.28, faceNA, { bg: '#e5e9e6', fg: '#303a36', pxPerM: 110 });
    } else {
    for (const al of [-0.1, HOLE / 2, HOLE]) for (const sgn of [-1, 1]) { const [u, v] = E(al, sgn * 1.75); const [x, z] = P(u, v); K.box({ x, z, y: 1.0, w: 0.12, d: 0.12, h: 1.78, rotY: ROT, mat: 0x4c5258, solid: false }); }
    for (const sgn of [-1, 1]) wallAlong(-0.1, HOLE, sgn * 1.75, 1.0, 2.6, { mat: 'glass', thick: 0.03 });
    wallAcross(HOLE, -1.75, 1.75, 1.0, 2.6, { mat: 'glass', thick: 0.03 });
    { const r = rect(-0.7, HOLE + 0.3, -2.05, 2.05); bx(r[0], r[2], r[1], r[3], 2.78, 0.05, { tex: 'glass', color: 0xa8c6d8 }, { solid: false, skip: [] });
      for (const sgn of [-1, 1]) { const q = rect(-0.7, HOLE + 0.3, sgn * 2.05 - 0.06, sgn * 2.05 + 0.06); bx(q[0], q[2], q[1], q[3], 2.7, 0.12, 0x4c5258, { solid: false, skip: [] }); } }
    { const q = rect(-0.78, -0.62, -2.05, 2.05); bx(q[0], q[2], q[1], q[3], 2.12, 0.66, 0x2b3038, { solid: false, skip: [] }); }
    const hp = ac => E(-0.8, ac); // across offset: + = reading direction (right)
    if (metro) {
      sg('고속터미널역', ...hp(-0.1), 2.55, 2.1, 0.4, faceNA, { bg: '#2b3038', fg: '#fff', pxPerM: 96 });
      sg('Express Bus Terminal', ...hp(-0.1), 2.25, 2.1, 0.18, faceNA, { bg: '#2b3038', fg: '#c9d0d8', bold: false });
      sg(X.id, ...hp(-1.55), 2.45, 0.8, 0.52, faceNA, { bg: '#f5c400', fg: '#111', pxPerM: 96 });
      [3, 7, 9].forEach((ln, i) => sg(String(ln), ...hp(1.25 + i * 0.3), 2.45, 0.26, 0.26, faceNA, { bg: LINE[ln], fg: '#fff' }));
    } else {
      sg(`GOTO MALL  ${X.id}`, ...hp(0), 2.52, 3.8, 0.4, faceNA, { bg: '#2b3038', fg: '#fff', pxPerM: 96 });
      sg(`강남터미널 지하쇼핑센터 · ${X.dest}`, ...hp(0), 2.24, 3.8, 0.18, faceNA, { bg: '#2b3038', fg: '#ffd84a', bold: false });
    }
    // side sign on the parapet (outer face) for pedestrians walking along the sidewalk
    { const side = (X.side === 'N' ? -1 : 1) * (a[1] === 0 ? 1 : 0); if (side) { const p = E(HOLE / 2, side * 1.87); sg(metro ? `고속터미널역 ${X.id}` : `GOTO MALL ${X.id}`, p[0], p[1], 0.55, 2.6, 0.32, side > 0 ? '+v' : '-v', { bg: '#2b3038', fg: '#fff', sub: X.dest }); } }
    }
    // ---- step-free access ----
    const Q = (al, ac) => P(...E(al, ac));
    const ebx = (al0, al1, ac0, ac1, y, h, mat, o) => { const r = rect(al0, al1, ac0, ac1); bx(r[0], r[2], r[1], r[3], y, h, mat, o); };
    if (X.id === 'G1') {
      // Shinbanpo-ro panorama: dark timber-coloured louvers over the glazed stair enclosure.
      const finish=0x6c4d3e;
      ebx(-.08,8.65,-1.95,1.95,2.80,.18,finish,{solid:false});
      for (const ac of [-1.79,1.79]) {
        wallAlong(.10,8.50,ac,1.03,2.18,{mat:'gt_lift_glass',solid:false});
        for (const al of [.10,2.89,5.69,8.49]) ebx(al-.045,al+.045,ac-.045,ac+.045,1,1.90,finish,{solid:false});
        for (let k=0;k<6;k++) ebx(.02,8.55,ac-.065,ac+.065,2.14+k*.108,.06,finish,{solid:false});
      }
    }
    if (X.elevator) {
      // bp_01 + corrected manifest: the freestanding glass lift is beside 8-1, not 8-2.
      // Keep the B1 cabin at the existing passage end; the small horizontal offset is recorded as a guess.
      const e0 = L1 + 0.25, e1 = e0 + 2.0, ew = 1.0, dw = 0.6;
      const steel = 0xc3c8cd;
      K.slab(polyOf(rect(e0, e1, -ew, ew)), FL, { mat: { tex: 'metal', color: 0xb0b5ba }, ceil: false, edge: false });
      wallAcross(e1, -ew, ew, FL, CY, { mat: steel, thick: 0.12 });
      for (const side of [-1, 1]) wallAlong(e0, e1, side * ew, FL, CY, { mat: steel, thick: 0.12 });
      for (const [p0, p1] of [[-ew, -dw], [dw, ew]]) wallAcross(e0, p0, p1, FL, CY, { mat: steel, thick: 0.12 });
      wallAcross(e0, -dw, dw, FL + 2.2, CY, { mat: steel, thick: 0.12 });
      sg('엘리베이터', ...E(e0 - 0.08, 0), FL + 2.5, 1.1, 0.22, faceNA, { bg: '#e1e5e5', fg: '#303a36' });
      const ex = -84, ez = -113, TOPY = 4.0;
      const footprint = placeExit81Lift(K, ex, ez);
      const [bx1, bz1] = Q((e0 + e1) / 2, 0);
      const elevator = K.elevator({ name: `${title} 엘리베이터`, x: ex, z: ez, rotY: 0, w: 2.6, d: 2.6, shaft: false,
        floors: [{ label: '1F', y: 0, name: '신반포로 보도 · 8-1번 출구' }, { label: 'B1', y: FL, name: '고투몰 · 고속터미널역', dx: bx1 - ex, dz: bz1 - ez }] });
      K.interact({ x: bx1, z: bz1, y: FL, r: 1.5, label: elevator.name, elevator });
      K.zone({ name: elevator.name, floor: '1F', sub: 'B1 고투몰 연결', poly: footprint, y0: -0.1, y1: TOPY, priority: 4 });
      K.zone({ name: elevator.name, floor: 'B1', sub: '지상 1F · 8-1번 출구', poly: polyOf(rect(e0, e1, -ew, ew)), y0: FL - 0.5, y1: CY, priority: 4 });
    } else if (X.guideLift) {
      // Operator plans identify the lift beside this stair. Its exact landing and
      // shaft dimensions are unmeasured. Keep the underground approach on the slab.
      // G2's street cab stands on the sidewalk beside the stair mouth; at 13 m it was on 반포대로's lanes.
      const cabAl = X.id === 'G2' ? 1.6 : 13.0 - (X.topBack ? 14.85 - X.topBack : 0);
      const [ex,ez] = Q(L0+1.4,0), [tx,tz] = Q(cabAl, X.side === 'N' ? -3.4 : 3.4);
      K.elevator({name:title+' 엘리베이터',x:ex,z:ez,w:2,d:2,shaft:false,rotY:FACE[faceNA],
        floors:[{label:'B1',y:FL,name:'고투몰 '+X.id},{label:'1F',y:{G3:.15,G15:.15}[X.id]??0,name:X.dest,dx:tx-ex,dz:tz-ez}]}); // street cab stands on streets' 0.15 m sidewalk at G3 / G15
      const cab = X.side === 'N' ? -3.4 : 3.4;
      const d = cabAl - 13.0;
      ebx(11.9+d,14.1+d,cab-1.12,cab+1.12,0,.08,0xa1a4a2,{solid:false});
      ebx(11.85+d,14.15+d,cab-1.18,cab+1.18,2.56,.16,0x646f70,{solid:false});
      for(const al of [11.94+d,14.06+d]) for(const ac of [cab-1.06,cab+1.06])
        ebx(al-.035,al+.035,ac-.035,ac+.035,0,2.56,0x7e8786,{solid:false});
      for(const ac of [cab-1.06,cab+1.06]) wallAlong(11.94+d,14.06+d,ac,.08,2.56,{mat:'gt_lift_glass',solid:false});
      sg('엘리베이터',...E(11.83+d,cab),2.33,1.65,.28,faceNA,{bg:'#3b5358',fg:'#ffffff'});
      sg('엘리베이터',...E(L0+1.4,.08),FL+2.18,1.15,.22,faceNA,{bg:'#3b5358',fg:'#ffffff'});
    }
    // zone for the whole exit (stair + passage)
    const ext = rect(-0.1, END, -1.85, 1.85);
    // Night light: the room-light grid has 1.2 m layers with linear filtering, so a limit
    // of -0.6 keeps the glass enclosure (y 1.03+) dark while the stair stays lit to the mouth.
    const zx = K.zone({ name: metro ? `고속터미널역 ${title}` : `고투몰 ${title}`, floor: 'B1', sub: `${X.gate ? X.gate + ' · ' : ''}${X.dest}`, poly: polyOf(ext), y0: FL - 0.5, y1: 0, priority: 3 });
    zx.roofLimit = -0.6;
    // G3's 3.7 m strip falls between the coarse light-grid cells, so its landing ceiling and upper walls went black
    // at night. A light well 1.2 m wider on each side, up to the pavement, lights the stair core and landing.
    if (X.id === 'G3') K.coveredLightWell(polyOf([ext[0] - 1.2, ext[1] - 1.2, ext[2] + 1.2, ext[3] + 1.2]), FL - 0.5, 0);
    if (pv1 - pv0 > 0.7) K.zone({ name: metro ? `${title} 연결통로` : `${title} 연결통로`, floor: 'B1', sub: X.dest, poly: R(pu0, pv0, pu1, pv1), y0: FL - 0.5, y1: CY, priority: 3 });
  }

  // junction signage (owners build the corridors)
  for (const J of JUNC) {
    const Ly = lay(J.u);
    // short jamb returns outside the opening so the seam to the owner's (8 m) corridor never shows the void
    // J2: gyeongbu's corridor wall (x 116) already meets our perimeter; a west return would stand loose inside its corridor
    for (const sg2 of [-1, 1]) if (!(J.id === 'J2' && sg2 < 0)) wallV(J.u + sg2 * 4.3, J.e + 0.12, J.e + 1.4, FL, CY + 0.3, { mat: M.wall, thick: 0.2 });
    K.zone({ name: `${J.to.split(' · ')[0]} 연결통로`, floor: 'B1', sub: `${J.id} · ${J.to}`, poly: R(J.u - 4.2, J.e - 6.5, J.u + 4.2, J.e), y0: FL - 0.5, y1: CY, priority: 3 });
    sg(J.to.split(' · ')[0] + ' ↑', J.u, Ly.fD - 0.06, FL + 2.46, 3.6, 0.45, '-v', { bg: '#252627', fg: '#ffd84a', sub: J.to + ' · 연결통로' });
    sg('GOTO MALL 고투몰', J.u, Ly.fD + 0.06, FL + 2.46, 3.6, 0.45, '+v', { bg: '#252627', fg: '#ffffff', sub: '← WEST ZONE · 3호선    EAST ZONE · 9호선 →' });
    K.box({ x: P(J.u, Ly.fD)[0], z: P(J.u, Ly.fD)[1], y: FL + 2.2, w: 3.7, d: 0.1, h: 0.5, rotY: ROT, mat: 0x252627, solid: false, skip: [] });
  }

  {
    const front=lay(301).fD;
    bx(300.8,302.8,front+0.08,front+0.18,FL,2.6,0x92958e);
    furnish(301,()=>{for(let y=FL+0.07;y<FL+2.6;y+=0.075)vq(0x6f7673,300.8,front+0.06,302.8,front+0.06,y,y+0.015,'-v');});
  }
  // ---------- user photo #182–208: central plaza and east hall ----------
  // Two freestanding cream-marble columns replace the wrongly placed exit housing.
  for(const [u,v] of [[253.1,11.25],[251.7,6.6]]) {
    bx(u-0.4,u+0.4,v-0.4,v+0.4,FL,CY-FL,M.col);
    bx(u-0.41,u+0.41,v-0.41,v+0.41,FL,0.10,0xb09b69,{solid:false});
    dressPier(u,v,AY-FL);
  }
  K.zone({name:'중앙광장',floor:'B1',sub:'다이소 강남고속버스터미널점은 G11 방면 · 맞은편 G12',poly:R(PLAZA_U0,-9.4,258.7,14.1),y0:FL,y1:CY,priority:4});
  K.zone({name:'동편광장',floor:'B1',sub:'G13 · G14 · 엘리베이터',poly:R(350,-8.4,364,13.5),y0:FL,y1:CY,priority:4});
  furnish(252,()=>{
    const ovals=centreLens;
    K.hpoly('gt_soffit',R(241.86,-8.5,258.67,13.3),AY,false,ovals.map(o=>ellipse(...o)));
    for(const o of ovals)ovalCove(...o);
    // The south-row shops beside the mouth keep their own floors and ceilings.
    fq('gt_promenade',PLAZA_U0,-8.5,258.67,8.9,FL+0.009);
    for(const [v0,v1] of [[-8.5,lay(244).fB],[lay(244).fC,8.9]])fq('gt_promenade',241.86,v0,PLAZA_U0,v1,FL+0.009);
    fq('gt_promenade',246.5,8.9,254.5,13.3,FL+0.009);
    for(let u=243;u<258;u+=1.5)for(const v of [-7.7,-1.4,2.4,9.4,12.3])if(v<9||u>246.5&&u<254.5)downlight(u,v,AY,false);
    tactilePath([[241.86,6.35],[246.68,6.35],[249,5.27],[254.51,5.27],[256.72,6.35],[258.67,6.35]]);
    tactilePath([[241.86,-5.65],[258.67,-5.65]]);
    tactilePath([[249,13.2],[249,-5.65]]);
    tactilePath([[258,-5.65],[258,-10.1]]);
    caution(249,-5.65);caution(258,-5.65);
    sg(['안전한 지하도상가 이용 주의사항','소지품 주의','수상한 물건 발견 시 신고','통행로를 비워 주세요'],253.1,11.67,FL+1.95,0.69,1.12,'+v',{bg:'#252725',fg:'#e9e5cb',pxPerM:170});
    const [cx,cz]=P(253.1,11.5);K.cyl({x:cx,z:cz,y:AY-0.2,r:0.08,h:0.13,mat:0xe2e2db,seg:8,solid:false});
    K.dome({x:cx,z:cz,y:AY-0.24,rx:0.07,ry:0.06,rz:0.07,mat:0x252e30,seg:8,rings:2});
    // TV above the route totem: schematic news graphic, never the private photo.
    bx(251.08,252.32,7.02,7.13,FL+2.55,0.67,0x202729,{solid:false});
    vq({tex:'emit',color:0x759baa},251.13,7.145,252.27,7.145,FL+2.60,FL+3.16,'+v');
    sg('생활 정보',251.7,7.15,FL+2.75,0.95,0.15,'+v',{bg:'#243245',fg:'#fff'});
    bx(251.24,252.16,7.02,7.1,FL+0.05,2.40,0x222728,{solid:false});
    sg('중앙광장',251.7,7.12,FL+2.27,0.79,0.17,'+v',{bg:null,fg:'#ffffff'});
    sg('GOTO ZONE',251.7,7.12,FL+2.08,0.79,0.13,'+v',{bg:null,fg:'#ed9bb9'});
    const rows=['← 고속터미널역 ③⑦⑨ 300m','← G1~G10 출구 150m','↑ 엘리베이터 20m','← 화장실 140m','반포역 ⑦ → 230m','G13~G16 출구 → 150m','식당가 → 125m'];
    rows.forEach((t,i)=>sg(t,251.7,7.12,FL+1.87-i*0.22,0.83,0.17,'+v',{bg:null,fg:'#ffffff',pxPerM:230}));
    vq(0xe26b99,251.24,7.125,252.16,7.125,FL+0.08,FL+0.24,'+v');
    for(const [u,v,seed]of [[246.8,8.5,2020],[255.4,8.0,2021],[246.8,-2.0,2022],[255.3,-5.4,2023]])shopper(u,v,seed,FACE['+u']);
  });
  furnish(354,()=>{
    // #202–#204: a freestanding cream-marble column at the G13–G14 crossing, with the yellow
    // 고투가게 sale board, a fire extinguisher and a framed notice (seen right of MAYO in #203).
    {const cu=353.6,cv=5.6;
      bx(cu-0.4,cu+0.4,cv-0.4,cv+0.4,FL,CY-FL,M.col);
      bx(cu-0.41,cu+0.41,cv-0.41,cv+0.41,FL,0.10,0xb09b69,{solid:false});
      dressPier(cu,cv,AY-FL);
      sg(['고투가게','이전기념 세일 →'],cu,cv+0.42,FL+1.45,0.7,1.5,'+v',{bg:'#f4db3f',fg:'#a32329',pxPerM:150});
      sg(['상가 이용 안내','관리사무소 02-535-8182'],cu+0.42,cv,FL+1.75,0.55,0.4,'+u',{bg:'#f6f4ee',fg:'#2e3b55',pxPerM:180});
      const [ex,ez]=P(cu+0.62,cv+0.25);K.cyl({x:ex,z:ez,y:FL+0.06,r:0.08,h:0.5,seg:10,mat:0xc8232b,solid:false});
      bx(cu+0.5,cu+0.74,cv+0.13,cv+0.37,FL,0.06,0xd2552e,{solid:false});}
    // #205/#206: the sign column stands just in front of, and east of, the doors, its
    // black sign facing the mall; the lift passage opens behind it to the left.
    const [tu,tv]=G13_SIGN_COL;
    bx(tu-0.4,tu+0.4,tv-0.4,tv+0.4,FL,CY-FL,M.col);
    bx(tu-0.41,tu+0.41,tv-0.41,tv+0.41,FL,0.10,0xb09b69,{solid:false});
    dressPier(tu,tv,AY-FL);
    sg(['동편광장  EAST ZONE','화장실 ← 60m'],tu,tv-0.42,FL+2.05,0.76,0.75,'-v',{bg:'#202727',fg:'#fff',pxPerM:170});
    vq(0x6bae3c,tu-0.38,tv-0.425,tu+0.38,tv-0.425,FL+1.62,FL+1.67,'-v');
    sg(['통로에 물건을','쌓지 마세요'],tu,tv-0.42,FL+1.32,0.7,0.4,'-v',{bg:'#1f2326',fg:'#f2cf3a',pxPerM:170});
    sg('화장실 ← 60m',tu-0.42,tv,FL+2.0,0.76,0.4,'-u',{bg:'#202727',fg:'#fff',pxPerM:170});
    for(let u=350.5;u<364;u+=1.5)for(const v of [-2,1,10.2,12])downlight(u,v,AY,false);
  });
  const eastBar=(u,parts)=>furnish(u,()=>{
    const v=6.35,w=5.3;
    bx(u-0.055,u+0.055,v-w/2,v+w/2,FL+2.57,0.38,0x172025,{solid:false});
    for(const vv of [v-2.3,v+2.3])bx(u-0.015,u+0.015,vv-0.015,vv+0.015,FL+2.95,0.3,0x666c6d,{solid:false});
    const n=parts.length,seg=w/n;
    parts.forEach(([badge,t,sub],i)=>{
      const cv=v+w/2-seg*(i+0.5);
      if(badge)sg(badge,u-0.065,cv+seg*0.32,FL+2.77,Math.min(0.43,seg*0.23),0.27,'-u',{bg:'#b9e04a',fg:'#253023',pxPerM:210});
      sg(t,u-0.066,cv-(badge?0.17:0),FL+2.79,seg-(badge?0.5:0.1),0.16,'-u',{bg:null,fg:'#ffffff',sub,pxPerM:200});
    });
    sg('← 중앙광장 · G11 · 고속터미널역',u+0.065,v,FL+2.77,4.8,0.22,'+u',{bg:null,fg:'#fff',pxPerM:170});
  });
  eastBar(265,[['G13','↑ G13~G16 출구','⑦ 반포역 방면']]);
  eastBar(300,[['','반포3동 주민센터','화장실 ↑110m · 엘리베이터 ↑80m']]);
  eastBar(345,[['G14','← 출구',''],['G15','↑ G15·G16','⑦ 반포역 · 화장실 ↑80m'],['G13','출구 →','엘리베이터 →10m · 고속버스터미널']]);
  furnish(306,()=>sg('고투몰 15주년',306,6.35,FL+2.75,4.8,0.42,'-u',{bg:'#f4eddc',fg:'#aa6757',sub:'고객 여러분과 함께합니다',pxPerM:170}));
  furnish(345,()=>sg(['경축  고터·세빛 관광특구 지정','주식회사 고투몰'],346.4,6.35,FL+2.68,4.9,0.48,'-u',{bg:'#eee5cd',fg:'#70547d',pxPerM:170}));

  // ---------- polish #202/#203/#207/#208: island and south row resume east of the G13–G14 crossing ----------
  // MAYO (wreaths, Christmas decor) faces the crossing to the west and shows lit stock to the
  // south aisle; the crossing between it and the plant stall stays open toward G14.
  {
    const L = lay(357), u0 = 355.2, u1 = 359.3;
    const S = makeShop({ line: 'M', a0: L.fB, a1: L.fC, fr: { pu: u0, pv: 0, au: 0, av: 1, du: 1, dv: 0 }, depth: () => u1 - u0, r: 0.1 });
    S.named = true;
    buildShop(S, { name: 'MAYO', sub: '리스 · 크리스마스 장식', fx: 'deco', bg: '#323b2c', fg: '#fff' });
    wallV(u0, L.fB, L.fC, AY + 0.04, CY, { mat: M.fascia, thick: 0.14 });
    // #207/#208: rattan baskets, a craft shelf and chairs are set out at the corner where the
    // south row resumes, against the lift passage's outer wall, instead of a bare wall.
    furnish(359.6, () => {
      const dC = P(G13_DROW_U0 + 0.25, lay(G13_DROW_U0 + 0.25).fD), A = [342, -242.5], B = [342, -239.6];
      const segs = [[dC, A], [A, B]];
      for (const [p, q] of segs) {
        const L = Math.hypot(q[0] - p[0], q[1] - p[1]), t = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n = [-t[1], t[0]]; // n: toward the bay
        const at = (s, o) => [p[0] + t[0] * s + n[0] * o, p[1] + t[1] * s + n[1] * o], rot = Math.atan2(-t[1], t[0]);
        const box = (s0, s1, o0, o1, y, h, mat) => { const [x, z] = at((s0 + s1) / 2, (o0 + o1) / 2); K.box({ x, z, y, w: s1 - s0, d: o1 - o0, h, rotY: rot, mat, solid: false }); };
        box(0.1, L - 0.1, 0.09, 0.13, FL, 2.05, 0x7d5f40);
        for (const s of [0.1, L - 0.14]) box(s, s + 0.04, 0.13, 0.45, FL, 2.05, 0x7d5f40);
        for (let k = 0; k < 4; k++) {
          box(0.15, L - 0.15, 0.1, 0.44, FL + 0.35 + k * 0.45, 0.03, 0x9a7853);
          for (let s = 0.2; s < L - 0.3; s += 0.3) box(s, s + 0.22, 0.14, 0.38, FL + 0.38 + k * 0.45, 0.16 + ((s * 13 + k) % 3) * 0.06, [0xd9c9a8, 0x8f6b4a, 0xe8e2d4, 0x5d7a4c, 0xb6553f][Math.floor(s * 7 + k) % 5]);
        }
      }
      // Baskets piled at the corner and two chairs (navy cushion, bentwood with grey cushion).
      for (const [u, v, r, n] of [[360.0, 9.9, 0.3, 4], [360.5, 10.4, 0.26, 3], [360.8, 9.7, 0.22, 2]]) for (let k = 0; k < n; k++) { const [x, z] = P(u, v); K.cyl({ x, z, y: FL + k * 0.26, r: r - k * 0.025, h: 0.25, seg: 10, mat: k % 2 ? 0xa98250 : 0xc29a62, solid: false }); }
      bx(360.9, 361.35, 10.8, 11.25, FL + 0.45, 0.12, 0x26314f, { solid: false });
      bx(361.3, 361.35, 10.8, 11.25, FL + 0.45, 0.55, 0x26314f, { solid: false });
    });
    // The south-row column line runs on past the door bay (#207/#208).
    for (const u of [359.38, 367.78]) {
      const cv = lay(u - 0.5).fD + 0.22;
      bx(u - 0.40, u + 0.40, cv - 0.40, cv + 0.40, FL, CY - FL, M.col, { skip: ['bottom', 'top'] });
      bx(u - 0.41, u + 0.41, cv - 0.41, cv + 0.41, FL, 0.14, M.darkStone, { solid: false });
    }
  }

  // ---------- round 20: surveyed-photo G11 and G13 connections ----------
  // A small rigid world frame moves complete assemblies, including signs/stock.
  // a is transverse, d runs from the mall into the connection.
  function connectionFrame(origin, direction) {
    const len = Math.hypot(...direction), d = direction.map(t => t / len), r = [d[1], -d[0]], rot = Math.atan2(d[0], d[1]);
    const p = (a, v) => [origin[0] + r[0] * a + d[0] * v, origin[1] + r[1] * a + d[1] * v];
    const poly = (a0, v0, a1, v1) => [p(a0,v0),p(a1,v0),p(a1,v1),p(a0,v1)];
    const box = (a0,a1,v0,v1,y,h,mat,o={}) => { const [x,z]=p((a0+a1)/2,(v0+v1)/2); K.box({x,z,y,w:a1-a0,d:v1-v0,h,rotY:rot,mat,...o}); };
    const sign = (t,a,v,y,w,h,o={}) => { const [x,z]=p(a,v); K.sign(t,{x,z,y,w,h,rotY:rot+Math.PI,bg:null,fg:'#fff',pxPerM:150,...o}); };
    const strip = (a0,v0,a1,v1,y,mat) => K.hpoly(mat,poly(a0,v0,a1,v1),y);
    return {p,poly,box,sign,strip,rot,d,r};
  }
  function dottedDoor(F,letters,a,d,w,y,h,color,back=false) {
    const key='gt_walk_dots_'+letters+'_'+color.replace('#','');
    K.texture(key,512,512,(g,W,H)=>{
      g.clearRect(0,0,W,H);g.fillStyle=color;g.font='bold 620px Arial';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(letters,W/2,H*0.95,W*0.96);
      g.globalCompositeOperation='destination-in';g.beginPath();
      for(let yy=5;yy<H;yy+=10)for(let xx=5;xx<W;xx+=10){g.moveTo(xx+3.5,yy);g.arc(xx,yy,3.5,0,Math.PI*2);}g.fill();g.globalCompositeOperation='source-over';
    },[1,1],{transparent:true});
    K.material(key,new K.THREE.MeshBasicMaterial({map:K.T.custom(key).tex,transparent:true,alphaTest:0.25,side:K.THREE.DoubleSide,depthWrite:false}));
    const p=F.p(a+(back?-w/2:w/2),d),q=F.p(a+(back?w/2:-w/2),d),n=back?1:-1;
    K.quad(key,[[p[0],y,p[1]],[q[0],y,q[1]],[q[0],y+h,q[1]],[p[0],y+h,p[1]]],[F.d[0]*n,0,F.d[1]*n]);
  }
  const g11F = connectionFrame(G11.door,[G11.door[0]-G11.mouth[0],G11.door[1]-G11.mouth[1]]);
  const g13F = connectionFrame([337.8,-237.8],[-2,4.5]);
  {
    const F=g11F, len=Math.hypot(G11.door[0]-G11.mouth[0],G11.door[1]-G11.mouth[1]), w=G11.width/2;
    // #179–#181: the corridor floor is a darker, polished grey speckled granite than the mall aisles.
    const g11Floor={tex:'gt_floor',color:0xa9a8a4,scale:[1.2,1.2],gloss:0.9};
    K.slab(F.poly(-w,-len,w,0.3),FL,{mat:g11Floor,under:false});
    K.slab(F.poly(-w,-len,w,0.3),AY+0.22,{mat:'concrete',under:M.ceil,thick:0.22,walk:false});
    const lips=[P(247.3,G11.e-0.2),P(253.7,G11.e-0.2)], ends=[F.p(-w,-len),F.p(w,-len)];
    const join=[lips[0],lips[1],ends[1],ends[0]];
    K.slab(join,FL,{mat:g11Floor,under:false});
    K.slab(join,AY+0.22,{mat:'concrete',under:M.ceil,thick:0.22,walk:false});
    for(let i=0;i<2;i++) {
      K.wall(...lips[i],...ends[i],FL,AY,{mat:M.wall,thick:0.16});
      K.wall(...F.p(i?w:-w,-len),...F.p(i?w:-w,0.3),FL,AY,{mat:M.wall,thick:0.16});
    }
    // No artificial up/down detour: gyeongbu owns the rise beyond these doors.
    K.zone({name:'G11 다이소 연결통로',floor:'B1',sub:'G11 문을 지나 계단 위 다이소 4번 출입구',poly:F.poly(-w,-len,w,0.3),y0:FL,y1:CY,priority:4});
    K.zone({name:'G11 중앙광장 진입홀',floor:'B1',sub:'통로 끝 G11 문을 지나 다이소 4번 출입구로',poly:join,y0:FL,y1:CY,priority:4});
    furnish(G11.u,()=>{
      placeG11Door(K,[G11.door[0],FL,G11.door[1]],F.rot);
      for (const a of [-1.12,1.12]) {
        F.sign('G11 출구 | 고속버스터미널',a,-0.105,FL+2.77,2.08,0.26,{sub:'경부·영동선'});
      }
      F.sign('고투몰에 오신 것을 환영합니다',1.6,0.09,FL+2.77,1.1,0.3,{rotY:F.rot});
      F.sign(['리뉴얼 오픈','고투몰'],-1.65,0.065,FL+1.65,0.8,0.65,{rotY:F.rot,bg:'#f3eee6',fg:'#a64761'});
      F.sign(['서초','요트 모먼트'],1.65,0.068,FL+1.65,0.8,0.65,{rotY:F.rot,bg:'#20232c',fg:'#fff'});
      dottedDoor(F,'G',1.62,0.065,0.85,FL+0.25,1.0,'#f0eee9',true);
      dottedDoor(F,'11',1.9,0.067,0.4,FL+1.02,0.36,'#df5a78',true);
      F.strip(-2.2,-0.5,2.2,-0.12,FL+0.025,0xe1b644);
      // Left/west tactile guide when walking from the stair toward the mall.
      F.strip(-1.68,-len,-1.12,-0.48,FL+0.026,0xd7b345);
      tactilePath([UV(...F.p(-1.4,-len)),[249,13.2]]);
      for(let d=-len+1.1;d<0;d+=1.5) for(const a of [-1.35,1.35]) {const [u,v]=UV(...F.p(a,d));downlight(u,v,AY,false);}
      for(const d of [-5.3,-8.8,-11.5]) {
        F.box(-2.23,-2.08,d-0.62,d+0.62,FL+0.35,1.8,0x929696,{solid:false});
        F.box(-2.07,-2.04,d-0.5,d-0.47,FL+1.05,0.32,0x4d5353,{solid:false});
      }
      // #179–#181: no banner hangs across the corridor's mall end; the view runs straight to the notice column.
    });
  }
  // Custom G13 L stair. No street housing: the streets job owns canopy/glass.
  {
    const F=g13F, width=4.5, midY=FL+13*6/33, lipY=FL+2*6/33;
    const hall=[P(350.4,8.1),P(360.5,8.1),F.p(2.7,0),F.p(-2.7,0)];
    K.slab(hall,FL,{mat:M.floor,under:false});
    K.slab(hall,AY+0.22,{mat:'concrete',under:M.ceil,thick:0.22,walk:false});
    // Polish (#204–#208): the door bay is squared to the mall. West: the last south-row
    // shop's side, then a frontal wall with the grey electrical-room door (right of the
    // doors in #205). East: no diagonal wall; the bay runs on behind the sign column into
    // the lift passage and the resumed south row with its column line (#206–#208).
    const jw=F.p(-2.7,0), jwV=UV(...jw)[1], westCorner=P(349.5,jwV);
    K.wall(...westCorner,...jw,FL,AY,{mat:M.wall,thick:0.18});
    K.slab([P(349.5,8.1),hall[0],jw,westCorner],AY+0.22,{mat:'concrete',under:M.ceil,thick:0.22,walk:false});
    // The lift passage's east wall closes on the first resumed south-row unit.
    const dRow=lay(G13_DROW_U0+0.25).fD, dCorner=P(G13_DROW_U0+0.25,dRow);
    K.wall(342,-242.5,...dCorner,FL,AY,{mat:M.wall,thick:0.15});
    const eastBay=[hall[1],P(G13_DROW_U0+0.25,8.1),dCorner,[342,-242.5],[339.1,-243.4]];
    K.slab(eastBay,AY+0.22,{mat:'concrete',under:M.ceil,thick:0.22,walk:false});
    K.slab(F.poly(-2.3,-0.3,2.3,0.4),FL,{mat:M.floor,under:false});
    const photoStairs=(A,B,ya,yb,n)=>{
      K.ramp(...A,...B,{w:width,ya,yb,mat:'gt_canopy_collision',rails:false});
      const T=connectionFrame(A,[B[0]-A[0],B[1]-A[1]]),L=Math.hypot(B[0]-A[0],B[1]-A[1]);
      for(let i=0;i<n;i++)T.box(-width/2,width/2,L*i/n,L*(i+1)/n,ya-0.18,(yb-ya)*(i+1)/n+0.18,M.granite,{solid:false});
    };
    const s1=F.p(0,0.35),s2=F.p(0,0.95),s3=F.p(0,1.65),s4=F.p(0,4.35);
    photoStairs(s1,s2,FL,lipY,2);
    K.slab(F.poly(-2.3,0.95,2.3,1.65),lipY,{mat:M.granite,under:false});
    photoStairs(s3,s4,lipY,midY,11);
    const mid=[335,-231.5], top=[329,-232.5], U=connectionFrame(mid,[-6,-1]);
    // The two stair axes meet in a fully open 4.5m-wide turning landing.
    K.slab(F.poly(-2.3,4.35,2.3,8.1),midY,{mat:M.granite,under:false});
    K.slab(U.poly(-2.25,0,2.25,0.65),midY,{mat:M.granite,under:false});
    const upperLen=Math.hypot(6,1), rest0=2.72, rest1=3.32, restY=midY+9*6/33;
    photoStairs(U.p(0,0.65),U.p(0,rest0),midY,restY,9);
    K.slab(U.poly(-2.25,rest0,2.25,rest1),restY,{mat:M.granite,under:false});
    streetDoor(top,mid,0,3.9);
    photoStairs(U.p(0,rest1),top,restY,0,11);
    K.slab(U.poly(-2.25,upperLen,2.25,upperLen+1.3),0,{mat:M.granite,under:false});
    // Only the actual L well is open, ending before the street landing.
    // Polish (#211–#215): flight 1 and the turning landing are under a flat lay-in
    // ceiling; only flight 2, inside the street canopy, is open to the surface. The hole
    // therefore starts where flight 2 needs headroom (HOLE0) and keeps clear of the
    // paved strip south of the canopy where the street photos stand.
    const HOLE0=1.7;
    const lowerHole=F.poly(-2.4,0.22,2.4,8.2),upperHole=U.poly(-2.35,HOLE0,2.15,upperLen-0.02);
    K.groundHole(upperHole);
    // Until streets drops its old lower-well cut, fill that cut at its own paver level with an
    // identical paver texture, so the footway over the landing reads solid (#219–#221). If the
    // cut is removed, the two identical surfaces coincide.
    {
      K.texture('gt_g13_street_pavers',256,256,(g,w,h)=>{
        g.fillStyle='#777a75';g.fillRect(0,0,w,h);
        for(let j=0;j<8;j++)for(let i=-1;i<4;i++){g.fillStyle=['#aaa9a4','#a4a6a0','#b0b0aa','#a8aaa5'][(i+9+j*3)%4];g.fillRect(i*64+(j%2)*32+1,j*32+1,62,30);}
      },[.8,.8]);
      const oldCut=[[334.717502,-236.773694],[339.103797,-234.824229],[336.695396,-229.405327],[332.309101,-231.354791]];
      const kerb=clipHalfXZ(oldCut,[-0.387,-1],106.94); // footway side of the 신반포로 kerb
      const fill=clipHalfXZ(kerb,U.d,dotXZ(U.p(0,HOLE0),U.d)-0.05);
      if(fill.length>2)K.slab(fill,0.15,{mat:'gt_g13_street_pavers',thick:0.15,ceil:false});
    }
    // Retaining walls follow the UNION boundary of the two wells. Drawing both
    // rectangle walls would barricade the turn and cut through the upper flight.
    const outlines=[F.poly(-2.35,0.2,2.35,8.1),U.poly(-2.35,-0.45,2.35,upperLen)];
    const cross=(a,b)=>a[0]*b[1]-a[1]*b[0];
    for(let n=0;n<2;n++)for(let i=0;i<4;i++) {
      if(n===0&&i===0||n===1&&i===2)continue; // door and open street end
      const A=outlines[n][i],B=outlines[n][(i+1)%4],D=[B[0]-A[0],B[1]-A[1]],other=outlines[1-n],cuts=[0,1];
      for(let j=0;j<4;j++){
        const C=other[j],E=other[(j+1)%4],V=[E[0]-C[0],E[1]-C[1]],Q=[C[0]-A[0],C[1]-A[1]],den=cross(D,V);
        if(Math.abs(den)<1e-8)continue;const t=cross(Q,V)/den,q=cross(Q,D)/den;
        if(t>0&&t<1&&q>=0&&q<=1)cuts.push(t);
      }
      cuts.sort((a,b)=>a-b);
      for(let j=1;j<cuts.length;j++){
        const t0=cuts[j-1],t1=cuts[j],mid=(t0+t1)/2;
        if(K.pointInPoly(A[0]+D[0]*mid,A[1]+D[1]*mid,other))continue;
        K.wall(A[0]+D[0]*t0,A[1]+D[1]*t0,A[0]+D[0]*t1,A[1]+D[1]*t1,FL,0,{mat:M.granite,thick:0.18});
      }
    }
    const clipHalf=clipHalfXZ, dot=dotXZ, cut=dot(U.p(0,HOLE0),U.d), farF=dot(F.p(0,8.1),F.d);
    const ceilA=clipHalf(F.poly(-2.35,-0.1,2.35,8.1),U.d,cut);
    const ceilB=clipHalf(U.poly(-2.35,-0.45,2.35,HOLE0),[-F.d[0],-F.d[1]],-farF);
    for(const c of [ceilA,ceilB])if(c.length>2)K.slab(c,-0.6,{mat:'concrete',under:M.ceil,thick:0.18,walk:false});
    // Beam where the lay-in ceiling meets the open flight (#215).
    U.box(-2.35,2.35,HOLE0-0.12,HOLE0,-0.78,0.8,0xe9e7e1,{solid:false});
    // A level B1 branch reaches the existing street-lift footprint from the east
    // of the stair. Streets owns its surface box/door; shaft:false avoids two boxes.
    const liftFloor=[[339.1,-243.4],[342,-242.5],[342,-230.5],[337.8,-230.5],[337.8,-233],[339.1,-234]];
    K.slab(liftFloor,FL,{mat:M.floor,under:false});
    K.slab(liftFloor,AY+0.22,{mat:'concrete',under:M.ceil,thick:0.22,walk:false});
    for(const [a,b] of [[[342,-242.5],[342,-230.5]],[[342,-230.5],[337.8,-230.5]],[[337.8,-230.5],[337.8,-233]]])K.wall(...a,...b,FL,AY,{mat:M.wall,thick:0.15});
    // Open east pocket joins hall u360; the shaft is a 2.2m stainless recess.
    K.elevator({name:'G13 엘리베이터',x:339,z:-232,rotY:Math.PI,w:2.2,d:2.2,shaft:false,floors:[{label:'B1',y:FL,name:'동편광장'},{label:'1F',y:.15,name:'신반포로 보도'}]}); // the cab stands on the 0.15 m sidewalk slab
    K.zone({name:'G13 동편광장 출입홀',floor:'B1',sub:'고속버스터미널 · 엘리베이터',poly:[...hall.slice(0,2),[342,-230.5],[337.8,-230.5],hall[3]],y0:FL,y1:CY,priority:4});
    K.zone({name:'G13 출구 계단',floor:'B1',sub:'신반포로 · 버스정류장',poly:lowerHole,y0:FL,y1:0,priority:4});
    const [landingX,landingZ]=U.p(0,(rest0+rest1)/2);
    K.zone({name:'G13 출구 계단',floor:'B1',sub:'신반포로 · 상부 계단참',poly:upperHole,y0:FL,y1:0,priority:4,
      mapArrival:{x:landingX,y:restY,z:landingZ,yaw:U.rot+Math.PI}});
    K.spawn({name:'G13 동편광장 출입문',x:338.2,y:FL,z:-240.5,yaw:156*Math.PI/180});
    furnish(354,()=>{
      // Retain four glass leaves, double handles, dotted graphics and the map.
      for(let j=0;j<4;j++) {const a=-2.25+j*1.125,b=a+1.125;
        F.box(a+0.03,b-0.03,-0.025,0.025,FL+0.05,2.3,{tex:'glass',color:0xd6dedb},{solid:false});
        for(const y of [FL+0.02,FL+2.35])F.box(a,b,-0.045,0.045,y,0.06,0x292f2d,{solid:false});
      }
      for(let j=0;j<=4;j++){const a=-2.25+j*1.125;F.box(a-0.027,a+0.027,-0.05,0.05,FL+0.02,2.4,0x292f2d,{solid:false});}
      for(const a of [-1.225,-1.025,1.025,1.225])F.box(a-0.016,a+0.016,-0.09,-0.06,FL+0.5,1.35,0x343b37,{solid:false});
      F.box(-2.25,2.25,-0.075,0.075,FL+2.42,0.65,0x3c8d3e,{solid:false});
      F.sign('G13 출구 | 고속버스터미널',0,-0.084,FL+2.75,4.3,0.28,{sub:'경부·영동선'});
      F.sign('GOTO MALL 입구',0,0.084,FL+2.76,4.1,0.3,{rotY:F.rot});
      dottedDoor(F,'G',0.48,-0.058,1.55,FL+0.22,1.25,'#8ed04a');
      dottedDoor(F,'13',-1.15,-0.058,1.8,FL+0.22,1.25,'#eeeeec');
      for(const a of [-1.05,1.05]){
        F.box(a-0.48,a+0.48,-0.24,-0.08,FL+2.9,0.22,0x9b2d2b,{solid:false});
        for(let j=0;j<5;j++)F.box(a-0.4,a+0.4,-0.25,-0.24,FL+2.94+j*0.028,0.012,0xbcb7a9,{solid:false});
      }
      const ep=F.p(0.25,-0.28),eu=UV(...ep);exitPictogram(eu[0],eu[1],FL+3.15,'-v');
      F.strip(-2.2,-0.58,2.2,-0.22,FL+0.025,0xdab747);
      caution(357.5,seamV(80,'S'));
      tactilePath([[357.5,seamV(80,'S')],UV(...F.p(-1,-0.6))]);
      F.strip(-2.2,1.12,2.2,1.5,lipY+0.02,0xdab747);
      F.sign('계단조심',0,1.58,lipY+0.11,1.5,0.16,{bg:'#e9c849',fg:'#222'});
      F.strip(-1.8,6.6,1.8,6.98,midY+0.018,0xdab747);
      U.strip(-1.9,0.02,1.9,0.4,midY+0.02,0xdab747);
      U.strip(-1.9,rest0+0.11,1.9,rest1-0.1,restY+0.018,0xdab747);
      F.sign('G13 →',0,8.0,midY+1.5,2.6,0.62,{bg:'#171d22',fg:'#b9e04a',sub:'신반포로 · 버스정류장'});
      // Metal nosings, centre double handrails, wall rails; keep rail bodies thin.
      const flightDetail=(A,B,ya,yb,n)=>{
        const T=connectionFrame(A,[B[0]-A[0],B[1]-A[1]]),L=Math.hypot(B[0]-A[0],B[1]-A[1]);
        for(let i=1;i<=n;i++)T.strip(-2.18,L*i/n-0.035,2.18,L*i/n,ya+(yb-ya)*i/n+0.008,0xbfc3c0);
        for(const side of [-2.12,-0.13,0.13,2.12]){
          const pa=T.p(side,0),pb=T.p(side,L),normal=[T.r[0],0,T.r[1]];
          for(const hh of [0.62,0.92])K.quad(0xb8bfbe,[[pa[0],ya+hh,pa[1]],[pb[0],yb+hh,pb[1]],[pb[0],yb+hh+0.045,pb[1]],[pa[0],ya+hh+0.045,pa[1]]],normal);
          for(let t=0;t<=L;t+=1.2)T.box(side-0.018,side+0.018,t-0.018,t+0.018,ya+(yb-ya)*t/L+0.08,0.85,0xb8bfbe,{solid:false});
        }
      };
      flightDetail(s1,s2,FL,lipY,2);flightDetail(s3,s4,lipY,midY,11);
      flightDetail(U.p(0,0.65),U.p(0,rest0),midY,restY,9);flightDetail(U.p(0,rest1),top,restY,0,11);
      // Lay-in grid and downlights over flight 1 and the landing, stopping at the beam.
      const inCeil=(a,d)=>dot(F.p(a,d),U.d)<=cut-0.15;
      for(let d=0;d<=8.0;d+=0.6){let a0=-2.3;while(a0<2.3&&!inCeil(a0,d))a0+=0.05;if(a0<2.2)F.box(a0,2.3,d-0.009,d+0.009,-0.799,0.012,0xbec3be,{solid:false});}
      for(let a=-2.1;a<2.3;a+=0.6){let d1=0;while(d1<8.0&&inCeil(a,d1+0.05))d1+=0.05;F.box(a-0.008,a+0.008,0,d1,-0.799,0.012,0xbec3be,{solid:false});}
      for(const d of [0.6,2.1,3.6,5.1,6.6])for(const a of [-1.35,1.35])if(inCeil(a,d)){const [u,v]=UV(...F.p(a,d));downlight(u,v,-0.8,false);}
      // Small hanging AC box over the landing (#211).
      if(inCeil(-0.6,6.4))F.box(-1.2,0.0,6.0,6.8,-1.1,0.32,0xd9dbd8,{solid:false});
      const E=connectionFrame([339,-233.15],[0,1]);
      E.box(-1.08,1.08,-0.05,0.05,FL,2.45,0xa5acad,{solid:false});
      E.box(-0.015,0.015,-0.065,-0.055,FL,2.4,0x535b5b,{solid:false});
      E.sign('엘리베이터',0,-0.07,FL+2.6,1.8,0.22,{bg:'#202a26'});
      E.box(-1.45,-1.3,-0.07,0.01,FL+1.05,0.28,0x333938,{solid:false});
      // Electrical cabinets and yellow sale board stand beside the gate, not in it.
      // Grey electrical-room door and stacked cartons on the squared west wall (#205/#209).
      {const wv=jwV-0.1;
        bx(350.5,351.75,wv-0.04,wv,FL,2.25,0x898f8d,{solid:false});
        bx(351.6,351.66,wv-0.08,wv-0.04,FL+0.95,0.22,0x4f5553,{solid:false});
        sg('전기실',351.12,wv-0.05,FL+1.85,0.6,0.18,'-v',{bg:null,fg:'#fff'});
        sg('관계자 외 출입금지',351.12,wv-0.05,FL+1.55,0.85,0.16,'-v',{bg:'#c9302c',fg:'#fff',pxPerM:180});
        for(const [u0,v0,h] of [[352.2,wv-0.75,0.55],[352.25,wv-0.72,0.5],[352.9,wv-0.8,0.45]])bx(u0,u0+0.62,v0,v0+0.6,FL+(u0===352.25?0.55:0),h,0xc9a77a,{solid:false});}
      // White standing air conditioner between the sign column and the doors (#205).
      F.box(2.55,3.05,-0.75,-0.35,FL,1.85,0xf1f1ee,{solid:false});
      for(let y=FL+1.25;y<FL+1.75;y+=0.06)F.box(2.58,3.02,-0.765,-0.75,y,0.02,0xc9ccc9,{solid:false});
    });
  }

  // Photo 102 explicitly routes G9 through Hangaram before Daiso GATE 1.
  { const X = EXITS.find(e => e.id === '1'); furnish(X.uc, () => {
    sg(['나가는 길 안내', 'G9 → 한가람문구 · 다이소'], X.uc - 2.7, lay(X.uc).fD - 0.11, FL + 1.85, 1.7, 1.05, '-v', { bg: '#fffdf5', fg: '#b45e1f', sub: '한가람문구를 지나 다이소 1번 출입구', pxPerM: 120 });
  }); }

  // Seoul's photo has the D-057 sign on the left when walking west. Rebuild
  // that south-aisle cue as a narrow printed panel formed across the transverse
  // metal baffles, then repeat at the westward decision points. The precise
  // spacing of signs beyond the photographed patch is a fit to our floor plan.
  tx('gt_river_main',768,128,[3.9,.58],(g,w,h)=>{
    g.fillStyle='#8b204b';g.fillRect(0,0,w,h);
    g.fillStyle='#a6305c';g.fillRect(0,0,w,3);g.fillRect(0,h-3,w,3);
    g.fillStyle='#fceff2';g.textAlign='center';g.textBaseline='middle';
    g.font='bold 67px sans-serif';
    [...'반포한강공원'].forEach((letter,i)=>{g.save();g.translate(w-140-i*78,h/2);g.rotate(Math.PI/2);g.fillText(letter,0,0);g.restore();});
    g.font='21px sans-serif';g.fillText('Banpo Hangang Park',172,h*.62);
    for (const center of [40,w-42]) {
      g.lineWidth=5;g.strokeStyle='#fceff2';
      for(const d of [-7,8]){g.beginPath();g.moveTo(center+d+12,h*.23);g.lineTo(center+d-11,h/2);g.lineTo(center+d+12,h*.77);g.stroke();}
    }
  });
  tx('gt_river_arrow',256,96,[1.2,.46],(g,w,h)=>{
    g.fillStyle='#8b204b';g.fillRect(0,0,w,h);
    g.lineWidth=6;g.strokeStyle='#fceff2';
    for(const x of [52,114,176]){g.beginPath();g.moveTo(x+16,16);g.lineTo(x-14,h/2);g.lineTo(x+16,h-16);g.stroke();}
  });
  const southPink = [-94,-116,-142,-166,-191,-215,-237,-261,-283,-301];
  for (const [i,u] of southPink.entries()) furnish(u,()=>{
    const L=lay(u),v=(L.fC+L.fD)/2,y=AY-.255;
    if (blocked(u,v-.8,v+.8)) return;
    if(i===0)baffleBay();
    const wide=i===0||i===4||i===8, length=wide?3.9:1.2;
    bx(u-length/2,u+length/2,v-.29,v+.29,y+.007,.036,0x702040,{solid:false,skip:['bottom']});
    // The printed underside uses one UV over the whole ribbon, not tiling.
    K.quad(wide?'gt_river_main':'gt_river_arrow',
      R(u-length/2,v-.29,u+length/2,v+.29).map(([x,z])=>[x,y,z]),
      [0,-1,0],[[0,1],[1,1],[1,0],[0,0]]);
  });
  furnish(-307,()=>{
    const L=lay(-307), v=(L.fC+L.fD)/2;
    // West plaza: right turn when facing G1, past the public seating.
    sg('고터·세빛 관광안내센터   →',-306.8,v,FL+2.58,3.12,.25,'+u',
      {bg:'#902452',fg:'#fff0f5',sub:'반포한강공원 · 지하 공공보행통로',pxPerM:172,box:.046});
  });

  // The city photograph shows burgundy panels on the underside of white metal
  // baffles. Fit the panels to the three existing indicative sign positions.
  for (const u of PINK_CEILING_PANELS) furnish(u, () => {
    const L = lay(u);
    const [x,z] = P(u,(L.fA+L.fB)/2);
    const T=K.THREE, pose=new T.Object3D();
    pose.position.set(x,AY-.19,z); pose.rotation.y=ROT;
    pose.scale.z=Math.min(1,(L.fB-L.fA-.25)/3.45);
    pose.updateMatrix();
    for(const key of ['Surface','Diffuser']) {
      const finish=key==='Diffuser' ? T.MeshBasicMaterial : T.MeshLambertMaterial;
      const batch=new T.InstancedMesh(fixtureSilhouette(T,key),new finish({vertexColors:true,side:T.DoubleSide}),1);
      batch.name='고투몰 서편 핑크라인 천장'+(key==='Diffuser'?' · 발광면':'');
      batch.setMatrixAt(0,pose.matrix);
      streamAislePart(batch,'../interior-architecture/mall-ceiling.glb',key);
      K.addMesh(batch);
    }
  });

  // ---------- 안내도: photos 10/11, charcoal ground / three coloured zones / pale twin spine ----------
  // The photographed vertical diagram is schematic, not geographic north. Keep the OSM world frame.
  {
    const mapColors = [0x91cfe8, 0xe3a1ae, 0xa8ce4d];
    const ranges = [[0, 357 / 883], [357 / 883, 654 / 883], [654 / 883, 1]];
    const names = ['서편광장', '중앙광장', '동편광장'];
    const U0 = Math.min(...bandUV.map(p => p[0])), U1 = Math.max(...bandUV.map(p => p[0]));
    function mapBoard(B, vertical = false) {
      const rot = B.rot ?? FACE[B.face], nx = Math.sin(rot), nz = Math.cos(rot), rx = Math.cos(rot), rz = -Math.sin(rot);
      const [cx0, cz0] = B.world ?? P(B.u, B.v);
      const cx = cx0 + nx * (B.free ? 0 : 0.18), cz = cz0 + nz * (B.free ? 0 : 0.18);
      const w = vertical ? 0.9 : Math.min(B.w, 3.7), h = vertical ? 2.2 : 1.68;
      const y = vertical ? FL + 1.1 : FL + 1.65;
      const at = (a, b, off = 0.055) => [cx + rx * a + nx * (off + (B.free ? 0.08 : 0)), y + b, cz + rz * a + nz * (off + (B.free ? 0.08 : 0))];
      if (!B.back) K.box({ x: cx, z: cz, y: y - h / 2, w, h, d: B.free ? 0.25 : 0.08, rotY: rot, mat: vertical ? 0x232323 : 0x9c3639, solid: false });
      const facePoly = (pts, col, off = 0.055) => {
        const vertices = pts.map(([a, b]) => at(a, b, off));
        if (vertices.length === 4) { K.quad({ tex: 'emit', color: col }, vertices, [nx, 0, nz]); return; }
        for (let i = 1; i < vertices.length - 1; i++) K.quad({ tex: 'emit', color: col }, [vertices[0], vertices[i], vertices[i + 1], vertices[i + 1]], [nx, 0, nz]);
      };
      const rect = (a0, b0, a1, b1, col, off = 0.055) => facePoly([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], col, off);
      const disk = (a, b, r, col, off = 0.058) => facePoly(Array.from({ length: 12 }, (_, i) => [a + Math.cos(i * Math.PI / 6) * r, b + Math.sin(i * Math.PI / 6) * r]), col, off);
      const label = (t, a, b, ww, hh, fg = '#ffffff', bg = null) => {
        const [x, yy, z] = at(a, b, 0.066);
        K.sign(t, { x, z, y: yy, w: ww, h: hh, rotY: rot, bg, fg, pxPerM: 160, offset: 0.006 });
      };
      rect(-w / 2, -h / 2, w / 2, h / 2, vertical ? 0x232323 : 0x303638);
      // Two angular brand-colour footer ribbons, as on the photographed lightboxes.
      facePoly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, -h / 2 + 0.16], [-w / 2, -h / 2 + 0.06]], vertical ? 0xb44e72 : 0x087eb8, 0.059);
      facePoly([[-w / 2, -h / 2], [w / 2, -h / 2 + 0.05], [-w / 2, -h / 2 + 0.18]], vertical ? 0xd77791 : 0x099ddd, 0.060);
      // 24: diagonal pink ribbons leave black behind the GOTOMALL logo.
      label(vertical ? B.title || '중앙광장' : '고투몰 매장 안내도', vertical ? -0.13 : -w * 0.24, h / 2 - 0.16, vertical ? 0.58 : w * 0.43, vertical ? 0.15 : 0.20);
      if (vertical) label(B.zone || 'GOTO ZONE', -0.09, h / 2 - 0.32, 0.68, 0.12, '#eb91a7');
      else label('화장실  →', w * 0.30, h / 2 - 0.20, w * 0.25, 0.17);
      // Schematic plane coordinates: vertical board reads west at the top; horizontal reads west right.
      const spine = t => vertical ? [0.02, 0.66 - t * 1.50] : [w * (0.44 - 0.88 * t), -0.05];
      const stripe = (t0, t1, transverse0, transverse1, col) => {
        const [a0, b0] = spine(t0), [a1, b1] = spine(t1);
        if (vertical) rect(a0 + transverse0, b1, a1 + transverse1, b0, col, 0.059);
        else rect(a1, b0 + transverse0, a0, b1 + transverse1, col, 0.059);
      };
      ranges.forEach(([t0, t1], i) => {
        stripe(t0, t1, -0.071, 0.071, 0xdce5df);
        stripe(t0, t1, -0.053, -0.012, mapColors[i]);
        stripe(t0, t1, 0.012, 0.053, mapColors[i]);
        for (let t = t0 + 0.035; t < t1; t += 0.073) stripe(t, Math.min(t + 0.009, t1), -0.066, 0.066, 0xdce5df);
      });
      for (const [t, i] of [[0.055, 0], [357 / 883, 1], [0.92, 2]]) {
        const [a, b] = spine(t); disk(a, b, vertical ? 0.103 : 0.13, 0xdce5df);
        if (!vertical) label(names[i], a, b, 0.34, 0.09, '#354147');
      }
      // Gate order and zone lengths are visible in the source; offsets remain a schematic drawing.
      const gateGroups = [[0.055, 1, 2], [0.13, 3, 4], [0.27, 5, 6], [0.404, 7, 8], [0.52, 9, 10], [0.72, 11, 12], [0.88, 13, 14], [0.98, 15, 16]];
      for (const [t, left, right] of gateGroups) for (const [side, no] of [[-1, left], [1, right]]) {
        const [a, b] = spine(t), col = mapColors[no <= 6 ? 0 : no <= 12 ? 1 : 2];
        if (vertical) {
          rect(a + side * 0.07, b - 0.012, a + side * 0.15, b + 0.012, 0xdce5df, 0.060);
          label('G' + no, a + side * 0.18, b, 0.10, 0.065, '#263337', '#' + col.toString(16));
        } else {
          rect(a - 0.012, b + side * 0.07, a + 0.012, b + side * 0.19, 0xdce5df, 0.060);
          label('G' + no, a, b + side * 0.23, 0.14, 0.08, '#263337', '#' + col.toString(16));
        }
      }
      for (let i = 0; i < 3; i++) {
        const mid = (ranges[i][0] + ranges[i][1]) / 2, [a, b] = spine(mid);
        label(['357m', '297m', '229m'][i], vertical ? 0.33 : a, vertical ? b : -0.51, vertical ? 0.15 : 0.32, vertical ? 0.065 : 0.085, '#' + mapColors[i].toString(16));
      }
      const [stationA, stationB] = spine(357 / 883);
      for (const [i, ln] of [3, 7, 9].entries()) {
        label(String(ln), vertical ? -0.31 + i * 0.075 : stationA - 0.12 + i * 0.12, vertical ? stationB + 0.15 : stationB + 0.43, vertical ? 0.065 : 0.10, vertical ? 0.065 : 0.10, '#ffffff', LINE[ln]);
      }
      if (!vertical) label('고속터미널역', stationA, stationB + 0.56, 0.50, 0.085);
      const here = clamp((B.u - U0) / (U1 - U0), 0.02, 0.98), [ha, hb] = spine(here);
      const pa = vertical ? ha + 0.13 : ha, pb = vertical ? hb : hb - 0.20;
      disk(pa, pb, vertical ? 0.07 : 0.085, 0xd74448, 0.063);
      disk(pa, pb, vertical ? 0.049 : 0.061, 0xfff3eb, 0.064);
      label('현위치', pa, pb, vertical ? 0.08 : 0.11, vertical ? 0.032 : 0.042, '#c73339');
      label('GOTOMALL', 0, -h / 2 + (vertical ? 0.27 : 0.24), vertical ? 0.6 : 0.65, vertical ? 0.10 : 0.12);
    }
    const boards = [...guideBoards, { u: -91, v: vN(-91) + 0.14, face: '+v', w: 3.4 }, { u: 15, v: vN(15) + 0.14, face: '+v', w: 3.4 }];
    for (const B of boards) furnish(B.u, () => mapBoard(B));
    furnish(354, () => mapBoard({ u:354, v:15.46, world:g13F.p(-2.7,-0.03), rot:g13F.rot+Math.PI, w:0.9, title:'동편광장', zone:'EAST ZONE' }, true));
    // Freestanding 10/11-style maps beside columns, readable in both directions.
    for (const B of [
      { u: 251.24, v: 6.6, title: '중앙광장', zone: 'GOTO ZONE' },
      { u: -101, v: 2.6, title: '서편광장', zone: 'WEST ZONE' },
      // #205/#206: the G13 hall floor in front of the sign column is clear; its map is the one at the doors.
      { u: -296.8, v: lay(-296.8).mid + 0.1, title: '서편광장', zone: 'WEST ZONE' },
    ]) {
      // Register a verified clear walking side of each existing map. Keep the
      // interaction live even while the board's visual detail is still loading.
      const side = B.u === -101 ? 1 : -1;
      const [x,z] = P(B.u + side * 0.8, B.v);
      K.interact({place:'gotomall', floor:'B1', shopDirectory:true,
        label:'고투몰 매장 안내', x, y:FL, z, r:1.2});
      furnish(B.u, () => {
      mapBoard({ ...B, face: '+u', free: true }, true);
      mapBoard({ ...B, face: '-u', free: true, back: true }, true);
      });
    }
  }

  // ---------- spawns ----------
  const sp = (name, u, v, y, du, dv) => { const [x, z] = P(u, v); K.spawn({ name, x, y, z, yaw: yawOf(du, dv) }); };
  const Lw = lay(-200), Le = lay(200), Lc = lay(-24);
  flushTallSigns();
  for (const row of shopRows.values()) {
    const poly = R(row.u0, row.v0, row.u1, row.v1);
    K.detail({floor:'B1', y0:FL, y1:CY, poly, name:row.name,
      visibleFrom:(x,y,z)=>shopVisible(row,x,y,z)}, () => {
      for (const job of row.jobs) job();
      row.jobs.length = 0;
      flushClothing();
      flushHats();
      flushSeats();
      flushTallSigns();
    });
  }
  for (const room of detailRooms) {
    K.detail({ floor: 'B1', y0: FL, y1: CY, poly: R(room.u0, -45, room.u1, 65), name: room.name }, K => {
      for (const fn of room.jobs) fn();
      flushClothing();
      flushHats();
      flushSeats();
      flushTallSigns();
    });
  }
  sp('고투몰 서편 푸드코트', -334, -4, FL, -1, 0);
  sp('고투몰 WEST ZONE (북측 통로)', -200, (Lw.fA + Lw.fB) / 2, FL, 1, 0);
  sp('3호선 개찰구 앞 (G7)', -72, -2, FL, -1, 0);
  sp('고투몰 중앙 (빽다방 앞)', -24, (Lc.fC + Lc.fD) / 2, FL, 1, 0);
  sp('9호선 휴게광장 · 연결', -4, 4, FL, 1, 0);
  sp('G11 · 다이소 4번 출입구 가는 곳', G11.u, G11.front - 2, FL, 0, 1);
  sp('고투몰 EAST ZONE (남측 통로)', 200, (Le.fC + Le.fD) / 2, FL, -1, 0);
  sp('고투몰 동편 푸드코트', 369.5, -2, FL, 1, 0);
  sp('사진 통로 · 점자블록', 170, -5.4, FL, 1, 0);
  sp('사진 꽃집 · 선정아트', 276, (lay(276).fC + lay(276).fD) / 2, FL, 0, 1);
  sp('사진 의류 · BYC', 164, -5.1, FL, 0, -1);
  sp('사진 동편광장 · 카페', 383.1, 6.6, FL, 0, -1);
  { const X = EXITS.find(e => e.id === '8-1'); const t = X.E(-2.5, 0); sp('고속터미널역 8-1번 출구 (지상)', t[0], t[1], 0, 1, 0); }
  for (const arrival of shopArrivals) K.spawn(arrival);
}

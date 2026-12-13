import {registerNewcoreSamples} from './newcore_merchandise.js';
import {ashleyEntrance} from '../../assets/models/newcore-ashley-entry/model.js';
import {oksobanReception} from '../../assets/models/newcore-oksoban-entry/model.js';
import {placeCafeFront,placeHallOneEntrance} from '../../assets/models/newcore-mamas/model.js';
import {yucheonDining} from '../../assets/models/newcore-yucheon/model.js';
import {registerAshleyDessert} from '../../assets/models/newcore-dessert/model.js';
import {akGolfSalesFloor} from '../../assets/models/newcore-akgolf/model.js';
import { registerGolf } from '../../assets/models/newcore-golf/model.js';
import { dishes as deliDishes, registerDeli } from '../../assets/models/kims-deli/model.js';
import { registerFloorFinishes, floorSamples } from '../../assets/models/newcore-floor/surfaces.js';
import { loadArchitecture, fitArchitecture } from '../../assets/models/architectural-retail/place.js';
import { upperFixtures } from '../../assets/models/newcore/upper-fixtures.js';
import { registerKidsFixture } from '../../assets/models/modernhouse-kids/model.js';
import { registerPicnicRack } from '../../assets/models/modernhouse-picnic/model.js';
import {registerCatTable} from '../../assets/models/modernhouse-catware/model.js';
import { registerProvence } from '../../assets/models/modernhouse-provence/model.js';
import { registerOksobanTable } from '../../assets/models/newcore/oksoban.js';

// Exact OSM footprints; photo-based elevations; official floor uses. Metre
// heights, core positions and indoor bay positions are documented estimates.
const arcadeArchitecture=await loadArchitecture('newcore-arch.glb');

export const meta = {
  id: 'newcore', name: '뉴코아아울렛 강남점',
  // 6169292 repeats the first three ways: suppress its generic solid shells too.
  claims: [413372929, 413372930, 413372931, 443718139, 6169292],
  sources: ['data/osm.json', 'refs/aerial/newcore_banwon.jpg',
    'refs/roadview/newcore_01_front.jpg', 'refs/roadview/newcore_02_across_xi.jpg',
    'refs/roadview/newcore_03_along_SW.jpg', 'refs/interior/newcore/notes.json',
    'https://www.elandretail.com/store02.do?BDID=0003001B&branchID=00110001&lang=000600KO',
    'https://www.elandretail.com/store02.do?BDID=0003002B&branchID=00110001&lang=000600KO',
    'https://www.elandretail.com/store02.do?BDID=0003003B&branchID=00110001&lang=000600KO',
    'https://www.elandretail.com/store05.do?branchID=00110001&lang=000600KO',
    'https://m.blog.naver.com/cherish37/224465298452',
    'https://m.blog.naver.com/love__lover/224464082861',
    '.codex-jobs/evidence/walk_s1_banpo_newcore.json',
    'https://www.youtube.com/watch?v=qZYgbakp2UA',
    'https://www.youtube.com/watch?v=T92eDMIb3vE'],
};
const C = { cream: 0xe3d8c1, trim: 0xeee4cf, stone: 0xc5b99f, slate: 0x899297,
  black: 0x1b1c1b, glass: 0x8da9a7, wood: { tex: 'wood', color: 0xd9bb87 }, metal: 0x434a4b };

// u runs SE along the frontage, v runs inward SW. The shell/slabs always use
// the original polygon, never its axis-aligned bounding box.
function frame(K, id) {
  const p = K.osmBuilding(id)[0].poly, a = p[2], b = p[1];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
  const ox = (a[0] + b[0]) / 2, oz = (a[1] + b[1]) / 2;
  const W = Math.abs((p[0][0] - b[0]) * -uz + (p[0][1] - b[1]) * ux);
  const angle = Math.atan2(-uz, ux), P = (u, v) => [ox + ux * u - uz * v, oz + uz * u + ux * v];
  return localFrame(K, { p, L, W, angle, P });
}
function localFrame(K, F) {
  const { P, angle } = F;
  const B = (u, y, v, w, h, d, mat = C.cream, extra = {}) => {
    const [x, z] = P(u, v); return K.box({ x, y, z, w, h, d, rotY: angle, mat, ...extra });
  };
  const S = (text, u, y, v, w, h, bg = null, extra = {}) => {
    const [x, z] = P(u, v); K.sign(text, { x, y, z, w, h, rotY: angle + Math.PI, bg, fg: '#f4efdf', ...extra });
  };
  const Q = (u0, v0, u1, v1) => [P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)];
  const wall = (u0, v0, u1, v1, y0, y1, opts = {}) => K.wall(...P(u0, v0), ...P(u1, v1), y0, y1, opts);
  const cyl = (u, y, v, r, h, mat, seg = 10) => { const [x, z] = P(u, v); K.cyl({ x, y, z, r, h, mat, seg, solid: false }); };
  const person = (u, y, v, opts = {}) => { const [x, z] = P(u, v); K.person(x, y, z, { rotY: angle, ...opts }); };
  return { ...F, K, B, S, Q, wall, cyl, person };
}
// Register purchase points with the permanent floor, before its furniture streams in.
function shopContact(F, name, floor, u, y, v) {
  const [x, z] = F.P(u, v);
  F.K.interact({ x, y, z, floor, r: 1.65, shop: name, label: name + ' · 상품 보기' });
}

function textures(K) {
  registerFloorFinishes(K);
  K.texture('newcore-cart-belt', 128, 128, (g, w, h) => {
    g.fillStyle = '#777e7d'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) {
      g.fillStyle = '#565e5c'; g.fillRect(0, y, w, 1);
      g.fillStyle = '#9ea5a2'; g.fillRect(0, y + 1, w, 1);
    }
    g.fillStyle = '#575e5b'; g.fillRect(0, 0, 2, h);
  }, [.42, .80]);
  K.texture('newcore-limestone', 512, 512, (g, w, h) => {
    g.fillStyle = '#ddd2ba'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8bda8'; g.lineWidth = 2;
    for (let row = 0; row < 4; row++) {
      const y = row * 128; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
      for (let col = -1; col < 3; col++) { const x = col * 256 + (row % 2) * 128; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 128); g.stroke(); }
    }
    // Pale cut stone in the Hall 1 entrance photograph has pinholes, water tracks
    // below the mortar and softly worn upper edges on the projecting mouldings.
    let seed=3211;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let i=0;i<3100;i++){
      const x=random()*w,y=random()*h;
      g.fillStyle=i%4?'rgba(100,88,67,.09)':'rgba(255,250,225,.21)';
      g.fillRect(x,y,.45+random()*1.55,.45+random()*1.35);
    }
    for(let row=0;row<4;row++){
      const y=row*128;
      g.fillStyle='rgba(255,252,234,.30)';g.fillRect(0,y+2,w,1.3);
      for(let i=0;i<13;i++){
        const x=random()*w,run=5+random()*33,drip=g.createLinearGradient(0,y,0,y+run);
        drip.addColorStop(0,'rgba(116,104,83,.11)');drip.addColorStop(1,'rgba(116,104,83,0)');
        g.fillStyle=drip;g.fillRect(x,y+3,1+random()*3,run);
      }
    }
  }, [2.4, 1.2]);
  K.texture('newcore-blue-tile', 512, 256, (g, w, h) => {
    g.fillStyle = '#879399'; g.fillRect(0, 0, w, h); g.strokeStyle = '#626e76'; g.lineWidth = 2;
    for (let j = 0; j < 4; j++) for (let i = -1; i < 5; i++) g.strokeRect(i * 128 + (j % 2) * 64, j * 64, 128, 64);
  }, [2, 1]);
  for (const [key, base, scale] of [['newcore-polished-stone', '#b8afa0', 0.6], ['newcore-grey-paving', '#a3a4a1', 0.3]]) {
    K.texture(key, 256, 256, (g, w, h) => {
      const rand = K.rand(904); g.fillStyle = base; g.fillRect(0, 0, w, h);
      const paving = key === 'newcore-grey-paving';
      for (let i = 0; i < 6500; i++) {
        g.fillStyle = paving ? (i % 2 ? 'rgba(245,247,245,.12)' : 'rgba(51,57,57,.08)')
          : (i % 2 ? 'rgba(247,241,218,.09)' : 'rgba(63,57,48,.07)');
        g.fillRect(rand() * w, rand() * h, 3, 2);
      }
      g.strokeStyle = paving ? '#878b89' : '#817e75'; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
    }, [scale, scale]);
  }
  K.texture('newcore-plaster', 256, 256, (g, w, h) => {
    const rand = K.rand(907); g.fillStyle = '#ebe9df'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = i % 2 ? '#dbd9cf' : '#f3f0e8'; g.fillRect(rand() * w, rand() * h, 1, 2); }
  }, [0.8, 0.8]);
  K.texture('newcore-ash', 512, 256, (g, w, h) => {
    const rand = K.rand(913); g.fillStyle = '#d8bb87'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 180; i++) { const yy = rand() * h; g.strokeStyle = i % 3 ? 'rgba(157,120,65,.18)' : 'rgba(247,229,179,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(w / 3, yy - 5, w * 0.7, yy + 5, w, yy); g.stroke(); }
  }, [1.35, 0.8]);
  K.texture('newcore-subway-tile', 512, 256, (g, w, h) => {
    g.fillStyle = '#c0bcac'; g.fillRect(0, 0, w, h);
    for (let row = 0; row < 4; row++) for (let col = -1; col < 4; col++) {
      const x = col * 192 + (row % 2) * 96, yy = row * 64;
      g.fillStyle = '#ede9da'; g.fillRect(x + 2, yy + 2, 188, 60);
      g.fillStyle = '#fcf9ee'; g.fillRect(x + 4, yy + 3, 184, 2);
    }
  }, [0.8, 0.4]);
  K.texture('newcore-market-column-poster', 256, 512, (g, w, h) => {
    // _800 resolves a dark poster, but not its actual copy or product brand.
    g.fillStyle = '#262826'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#eee8d8'; g.textAlign = 'center'; g.font = 'bold 36px sans-serif';
    // Leave the top dark where the retained ceiling spot grazes the sightline.
    g.fillText('킴스클럽', w / 2, 176); g.font = '28px sans-serif'; g.fillText('신선식품', w / 2, 220);
    g.fillStyle = '#d6c5a2'; g.beginPath(); g.ellipse(w / 2, 340, 86, 67, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#8e683d'; g.beginPath(); g.ellipse(w / 2, 340, 64, 47, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#c0b7a3'; for (let i = 0; i < 3; i++) g.fillRect(46, 440 + i * 15, 164 - i * 18, 4);
  }, [1, 1]);
  for (const [i, band] of ['#31528b', '#772d43'].entries()) K.texture('newcore-market-bag-' + i, 256, 384, (g, w, h) => {
    g.fillStyle = '#eeede6'; g.fillRect(0, 0, w, h);
    g.fillStyle = band; g.fillRect(34, 0, 63, h); g.fillRect(0, h - 35, w, 20);
    g.fillStyle = '#faf9ef'; g.font = 'bold 42px sans-serif'; g.textAlign = 'center';
    ['가', '루'].forEach((t, j) => g.fillText(t, 65, 115 + j * 65));
    g.fillStyle = '#7b786e'; g.font = '26px sans-serif'; g.fillText('곡물', 169, 280);
    g.strokeStyle = '#d1cfc5'; g.lineWidth = 3;
    for (const xx of [12, 240]) { g.beginPath(); g.moveTo(xx, 15); g.lineTo(xx + (xx < 100 ? 10 : -10), h - 12); g.stroke(); }
  }, [1, 1]);
  for (const [i, color] of ['#ad3e32', '#dfb842', '#53844c', '#cf7944'].entries()) K.texture('newcore-food-pack-' + i, 128, 192, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h); g.fillStyle = '#f1ead3'; g.fillRect(16, 35, 96, 92);
    g.fillStyle = '#4b503b'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText(['반찬', '간편식', '신선식품', '즉석조리'][i], w / 2, 74);
    g.fillStyle = '#a98a52'; g.beginPath(); g.ellipse(64, 105, 32, 15, 0, 0, Math.PI * 2); g.fill();
  }, [1, 1]);
  K.texture('newcore-shelf-label', 384, 160, (g, w, h) => {
    g.fillStyle = '#e3e5de'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fafbf4'; g.fillRect(10, 9, w - 20, h - 18);
    g.fillStyle = '#353d3c'; g.font = '26px sans-serif'; g.fillText('상품 안내', 24, 44);
    // Tiny catalogue/barcode marks. Do not invent current grocery prices.
    for (let i = 0; i < 38; i++) g.fillRect(24 + i * 4, 62, i % 3 ? 2 : 3, 37);
    for (let i = 0; i < 3; i++) g.fillRect(24, 113 + i * 9, 122 - i * 17, 3);
    g.font = 'bold 39px sans-serif'; g.fillText('가격표', 195, 110);
  }, [1, 1]);
  K.texture('newcore-condiment-label', 256, 256, (g, w, h) => {
    g.fillStyle = '#f5eed8'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#96905b'; g.lineWidth = 3; g.strokeRect(10, 10, w - 20, h - 20);
    g.fillStyle = '#3e432d'; g.textAlign = 'center'; g.font = 'bold 62px sans-serif'; g.fillText('조미료', w / 2, 115);
    for (let i = 0; i < 5; i++) g.fillRect(56, 153 + i * 10, 144 - i * 13, 3);
  }, [1, 1]);
  K.texture('newcore-dry-grocery', 256, 384, (g, w, h) => {
    g.fillStyle = '#e4d6b5'; g.fillRect(0, 0, w, h); g.fillStyle = '#9a3a2e'; g.fillRect(20, 18, 67, 45);
    g.fillStyle = '#3d352c'; g.textAlign = 'center'; g.font = 'bold 49px serif'; g.fillText('부침가루', w / 2, 120);
    g.fillStyle = '#cdb58f'; g.beginPath(); g.ellipse(128, 244, 95, 69, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#786846'; g.font = '24px sans-serif'; g.fillText('간편한 요리', w / 2, 349);
  }, [1, 1]);
  K.texture('newcore-esl-13500', 384, 160, (g, w, h) => {
    // The number is legible in _400: an archived frame price, not a live offer.
    g.fillStyle = '#f4f5ef'; g.fillRect(0, 0, w, h); g.strokeStyle = '#737b79'; g.lineWidth = 4; g.strokeRect(5, 5, w - 10, h - 10);
    g.fillStyle = '#343b39'; g.font = '24px sans-serif'; g.fillText('상품 가격', 18, 38);
    for (let i = 0; i < 34; i++) g.fillRect(18 + i * 3, 55, i % 3 ? 1 : 2, 66);
    g.font = 'bold 57px sans-serif'; g.fillText('13,500', 142, 112); g.font = '24px sans-serif'; g.fillText('원', 326, 141);
  }, [1, 1]);
  K.texture('newcore-green-bottle-label', 128, 256, (g, w, h) => {
    g.fillStyle = '#ede9dd'; g.fillRect(0, 0, w, h); g.fillStyle = '#b93632'; g.fillRect(12, 15, 104, 24);
    // _600 shows a green beverage bottle; its exact brand is not resolved.
    g.fillStyle = '#334037'; g.textAlign = 'center'; g.font = 'bold 43px serif'; g.fillText('전통', w / 2, 99);
    for (let i = 0; i < 4; i++) g.fillRect(25, 155 + i * 16, 78, 4);
  }, [1, 1]);
  K.texture('newcore-window-poster', 256, 512, (g, w, h) => {
    // Graphic colour fields approximate roadview01's fashion posters.
    g.fillStyle = '#28292b'; g.fillRect(0, 0, w, h);
    for (const [x, yy, ww, hh, col] of [[0, 100, 160, 160, '#bca9af'], [105, 0, 150, 270, '#43604f'], [30, 270, 200, 210, '#c8b8a3']]) { g.fillStyle = col; g.fillRect(x, yy, ww, hh); }
    g.fillStyle = '#f0e9da'; g.textAlign = 'center'; g.font = '24px sans-serif'; g.fillText('패션', w / 2, 475);
  }, [1, 1]);
  foodTextures(K);
}

function arch(F, u, span, label, awning = C.black, height = 9.65, opaque = false, hallOneEntry = false) {
  const cafeFront = label === 'café MAMAS';
  const { K, P, B, S, angle } = F, r = span / 2 - 0.65, spring = height - r;
  // Roadview01/03: pale green glazing ABOVE the black boutique windows.
  const infill = opaque ? (cafeFront ? 0xa5a8a6 : 0x777d7d) : { color: 0x91aaa3, gloss: 0.3 };
  B(u, 3.35, -0.12, span - 1.05, height - 3.25, 0.16, 'newcore-blue-tile', { solid: false });
  B(u, 3.35, -0.24, r * 2, spring - 3.3, 0.08, infill, { solid: false });
  const pt = (uu, y, v) => { const [x, z] = P(uu, v); return [x, y, z]; };
  const normal = [Math.sin(angle + Math.PI), 0, Math.cos(angle + Math.PI)];
  for (let j = 0; j < 24; j++) {
    const a = j * Math.PI / 24, b = (j + 1) * Math.PI / 24;
    K.quad(infill, [pt(u, spring, -0.25), pt(u + Math.cos(a) * r, spring + Math.sin(a) * r, -0.25), pt(u + Math.cos(b) * r, spring + Math.sin(b) * r, -0.25), pt(u, spring, -0.25)], normal);
    if (opaque) for (const [rr, thick, v, mat] of [[r, 0.18, -0.38, C.stone], [r + 0.2, 0.33, -0.48, C.trim], [r + 0.55, 0.12, -0.34, C.stone]]) {
      const q = [pt(u + Math.cos(a) * rr, spring + Math.sin(a) * rr, v), pt(u + Math.cos(a) * (rr + thick), spring + Math.sin(a) * (rr + thick), v), pt(u + Math.cos(b) * (rr + thick), spring + Math.sin(b) * (rr + thick), v), pt(u + Math.cos(b) * rr, spring + Math.sin(b) * rr, v)];
      K.quad(mat, q, normal);
      K.quad(C.cream, [q[1], q[2], pt(u + Math.cos(b) * (rr + thick), spring + Math.sin(b) * (rr + thick), 0), pt(u + Math.cos(a) * (rr + thick), spring + Math.sin(a) * (rr + thick), 0)], normal);
    }
  }
  // Window bars terminate at the arch, rather than stopping in mid glazing.
  if (!opaque) {
    // Hall 2's pale projecting architrave and dark inner steel stop.
    fitArchitecture(K,arcadeArchitecture,'NewcoreArch',(x,y,z)=>{
      const [wx,wz]=P(u+x*r/3,-.265+z);
      return [wx,spring+y*r/3,wz];
    });
    for (const du of [-r * 0.5, 0, r * 0.5]) {
      const top = spring + Math.sqrt(r * r - du * du);
      B(u + du, 3.45, -0.31, 0.045, top - 3.45, 0.055, 0x535b57, { solid: false });
    }
    for (let y = 4.45; y < height - 0.35; y += 2.2) {
      const half = y <= spring ? r : Math.sqrt(Math.max(0, r * r - (y - spring) ** 2));
      B(u, y, -0.31, half * 2, 0.035, 0.055, 0x616861, { solid: false });
    }
  }
  for (const side of [-1, 1]) {
    const x = u + side * (span / 2 - 0.3);
    B(x, 0, -0.25, 1.05, spring, 0.65, 'newcore-limestone'); B(x, 0, -0.40, 1.32, 0.42, 0.95, C.trim);
    B(x, spring - 0.2, -0.36, 1.4, 0.30, 0.9, C.trim, { solid: false });
    B(x, 0.85, -0.59, 0.69, spring - 1.55, 0.055, C.stone, { solid: false });
    B(x, 0.93, -0.63, 0.53, spring - 1.71, 0.055, C.cream, { solid: false });
  }
  if (opaque) B(u, height - 0.3, -0.53, 0.8, 0.85, 0.7, C.trim, { solid: false });
  const aw = span - 1.6;
  const awningTop = hallOneEntry ? 5.97 : cafeFront ? 6.03 : opaque ? 4.3 : 3.7;
  K.quad(awning, [pt(u - aw / 2, awningTop, -0.3), pt(u + aw / 2, awningTop, -0.3), pt(u + aw / 2, 2.95, -2), pt(u - aw / 2, 2.95, -2)], [0, 1, 0]);
  B(u, 2.70, -1.98, aw, 0.25, 0.08, awning, { solid: false });
  if (!hallOneEntry) S(label, u, 2.84, -2.04, cafeFront ? 2.02 : Math.min(aw - 0.5, 6), 0.29, null, cafeFront ? {font:'Georgia, serif'} : {});
}
function doors(F, u, w = 4.4) {
  for (const side of [-1, 1]) {
    F.B(u + side * (w / 2 - 0.42), 0, 0.12, 0.78, 2.65, 0.09, { tex: 'glass', color: 0x34403a });
    F.B(u + side * (w / 2 - 0.04), 0, 0.1, 0.075, 2.85, 0.12, C.metal);
    F.B(u + side * 1.18, 0.9, -0.01, 0.035, 0.65, 0.06, 0xd1d5d0, { solid: false });
  }
  F.B(u, 2.72, 0, w, 0.2, 0.2, C.black, { solid: false });
}

// E-Land's plans show the stepped bank on B1–5F in hall 1 and 1F–5F in
// hall 2. The separate paired B1 cart symbols in hall 2 have continuous belts.
function retailTransfers(F, hall) {
  if (hall !== 1 && hall !== 2) return [];
  const mainU = hall === 1 ? F.L * .19 + 1.35 : F.L * .075;
  const main = {u: mainU, v: F.W / 2 + .80, run: 10.4, cart: false};
  const cart = {u: F.L * .205, v: F.W - 3.05, run: 27.5, cart: true};
  return Array.from({length: 5}, (_, i) => {
    const bank = hall === 2 && i === 0 ? cart : main;
    const hole = F.Q(bank.u-bank.run/2, bank.v-1.52, bank.u+bank.run/2, bank.v+1.52);
    return {...bank, hole};
  });
}

function buildTransfer(F, bank, lo, hi, closeLow) {
  const {u, v, run, cart} = bank;
  const a = u - run/2, b = u + run/2;
  for (const [offset, dir] of [[-.77, 'up'], [.77, 'down']]) {
    const center = v + offset;
    if (cart) {
      F.K.ramp(...F.P(a,center), ...F.P(b,center), {
        w: 1.28, ya: lo.y, yb: hi.y, move: dir === 'up' ? .55 : -.55,
        mat: 'newcore-cart-belt', railMat: 0x343937,
      });
      // Glazed sides, ribbed belts and flush ends keep the cart lanes
      // visually distinct from the pairs of stepped escalators.
      for (const side of [-1,1]) {
        const [ax,az] = F.P(a,center+side*.64), [bx,bz] = F.P(b,center+side*.64);
        const pane = [[ax,lo.y+.12,az],[bx,hi.y+.12,bz],[bx,hi.y+.89,bz],[ax,lo.y+.89,az]];
        const nx = -(bz-az)/run, nz = (bx-ax)/run;
        F.K.quad('glass',pane,[nx,0,nz]);
        F.K.quad('glass',[...pane].reverse(),[-nx,0,-nz]);
      }
      for (const [end, y, side] of [[a, lo.y, -1], [b, hi.y, 1]]) {
        F.B(end+side*.18, y+.007, center, .36, .01, 1.28, 0xa5aaa2, {solid:false});
        F.B(end+side*.035, y+.018, center, .045, .012, 1.23, 0xe0b954, {solid:false});
      }
    } else {
      F.K.escalator(...F.P(a,center), ...F.P(b,center), {
        w: 1.26, ya: lo.y, yb: hi.y, dir, openTruss: true, mat: 0x7b8383, railMat: 0x454d4c,
      });
    }
  }
  for (const side of [-1,1]) {
    F.wall(a,v+side*1.52,b,v+side*1.52,hi.y,hi.y+1.02,{mat:'glass',thick:.065});
  }
  // Nothing boards at the low end when the next bank is elsewhere (or absent).
  if (closeLow) F.wall(a,v-1.52,a,v+1.52,hi.y,hi.y+1.02,{mat:'glass',thick:.065});
  const name = cart ? '카트 무빙워크' : '에스컬레이터';
  F.S(name+'   '+lo.label+' · '+hi.label, a-.38, lo.y+.70, v+2.05, 1.6, .26,
    '#34443f', {rotY:F.angle+Math.PI/2});
}

function core(F, floors, name, roof, retailHall=0, opts={}) {
  const { K, L, W, P, Q, wall, S } = F;
  const a = -L / 2 + 4, b = a + 7.4, v0 = W - 9.4, v1 = W - 3.2;
  const hole = Q(a - 0.2, v0 - 1.4, b + 3, v1 + 1.4), [x, z] = P(b + 8, W - 3.5);
  const transfers=retailTransfers(F,retailHall);
  K.elevator({ name: name + ' 엘리베이터', x, z, rotY: F.angle + Math.PI, w: 2.5, d: 2.5, floors });
  floors.forEach((f, i) => {
    const next = floors[i + 1];
    let finish = opts.floor ?? 'tile';
    if (retailHall && f.label !== '옥상') {
      finish = f.y >= 0 ? 'newcore-sales-porcelain' :
        retailHall === 2 ? 'newcore-market-floor' : 'newcore-pavers';
    }
    const mat = finish === 'newcore-market-floor' ? { tex: finish, gloss: .6 } : finish;
    K.slab(F.p, f.y, { mat, under: f.y === 0 ? C.black : (opts.under ?? 'ceiling'),
      holes: i ? [hole, ...(transfers[i - 1] ? [transfers[i - 1].hole] : [])] : [],
      thick: floorSamples[finish]?.thickness ?? .28 });
    K.zone({ name, floor: f.label, sub: f.name, poly: F.p, y0: f.y, y1: next?.y ?? Math.max(roof, f.y + 3.2) });
    S([f.label, f.name], b + 7.8, f.y + 2.05, W - 1.8, 3.1, 0.8, '#3c403d');
    if (i) {
      wall(a - 0.2, v0 - 1.4, b + 3, v0 - 1.4, f.y, f.y + 1, { mat: 'glass', thick: 0.07 });
      wall(a - 0.2, v1 + 1.4, b + 3, v1 + 1.4, f.y, f.y + 1, { mat: 'glass', thick: 0.07 });
      wall(b + 3, v0 - 1.4, b + 3, v1 + 1.4, f.y, f.y + 1, { mat: C.metal, thick: 0.1 });
      K.slab(Q(a - 2.2, v0 - 1.4, a + 0.1, v1 + 1.4), f.y, { mat, thick: 0.18 });
      // Guard the well edge beside the flights; the top floor has no leaving flight.
      wall(a + 0.1, next ? v0 + 1.2 : v0 - 1.4, a + 0.1, v1 - 1.2, f.y, f.y + 1.05, { mat: C.metal, thick: 0.08 });
    }
    if (!next) return;
    if(transfers[i]) buildTransfer(F,transfers[i],f,next,transfers[i+1]?.u!==transfers[i].u);
    // A storey-high rise climbs in two flights; the 10.8 m roof-parking rise of
    // 3관 climbs in four (a double U) so every step stays near 0.17 m. Flights
    // run on the v0 lane towards b and back on the v1 lane towards a.
    const legs = next.y - f.y > 6 ? 4 : 2, h = (next.y - f.y) / legs;
    const post = (u, v, top) => F.B(u, f.y, v, 0.2, top - f.y, 0.2, C.metal);
    for (let k = 0; k < legs; k++) {
      const y0 = f.y + k * h, y1 = y0 + h, out = k % 2 === 0;
      // Middle flights stop at the west landing; the first and last use the full run.
      const ua = legs === 4 && k > 0 && k < legs - 1 ? a + 2.5 : a;
      // K.stairs closes a flight as a block with a flat bottom at its low end.
      // Flights stack in the same lane storey after storey, so each one is built
      // in up to four pieces (whole steps each): its underside then steps up with
      // it and stays clear of the heads on the flight below.
      const n = Math.max(1, Math.round(h / 0.17)), parts = Math.min(4, n);
      const [us, ue, lane] = out ? [ua, b, v0] : [b, ua, v1];
      for (let s = 0; s < parts; s++) {
        const t0 = Math.round(n * s / parts) / n, t1 = Math.round(n * (s + 1) / parts) / n;
        K.stairs(...P(us + (ue - us) * t0, lane), ...P(us + (ue - us) * t1, lane), { ya: y0 + h * t0, yb: y0 + h * t1, w: 2.4, mat: 0xb5b6ae, rails: true });
        // On the lowest floor the first flight rises from the hall floor: close
        // the space under its upper pieces so nobody walks in below head height.
        if (i === 0 && k === 0 && s > 0) {
          for (const sv of [lane - 1.2, lane + 1.2]) wall(us + (ue - us) * t0, sv, us + (ue - us) * t1, sv, f.y, y0 + h * t0, { mat: 0xb5b6ae, thick: 0.1 });
          if (s === parts - 1) wall(ue, lane - 1.2, ue, lane + 1.2, f.y, y0 + h * t0, { mat: 0xb5b6ae, thick: 0.1 });
        }
      }
      if (k === legs - 1) break;
      if (out) {
        K.slab(Q(b - 0.1, v0 - 1.25, b + 2.8, v1 + 1.25), y1, { mat: 'tile', thick: 0.18 });
        wall(b - 0.1, v0 + 1.2, b - 0.1, v1 - 1.2, y1, y1 + 1.05, { mat: C.metal, thick: 0.08 });
        // The landing's outer end and both sides are open drops as well.
        wall(b + 2.8, v0 - 1.25, b + 2.8, v1 + 1.25, y1, y1 + 1.05, { mat: C.metal, thick: 0.08 });
        for (const sv of [v0 - 1.25, v1 + 1.25]) wall(b - 0.1, sv, b + 2.8, sv, y1, y1 + 1.05, { mat: C.metal, thick: 0.08 });
        // Posts carry the landing down to the floor at its outer corners.
        for (const sv of [v0 - 1.35, v1 + 1.35]) post(b + 2.7, sv, y1);
      } else {
        // West landing of the double U, inside the well, above the first flight.
        K.slab(Q(a - 0.1, v0 - 1.25, a + 2.5, v1 + 1.25), y1, { mat: 'tile', thick: 0.18 });
        wall(a - 0.1, v0 - 1.25, a - 0.1, v1 + 1.25, y1, y1 + 1.05, { mat: C.metal, thick: 0.08 });
        wall(a + 2.5, v0 + 1.2, a + 2.5, v1 - 1.2, y1, y1 + 1.05, { mat: C.metal, thick: 0.08 });
        for (const sv of [v0 - 1.25, v1 + 1.25]) wall(a - 0.1, sv, a + 2.5, sv, y1, y1 + 1.05, { mat: C.metal, thick: 0.08 });
        for (const u of [a, a + 2.4]) for (const sv of [v0 - 1.35, v1 + 1.35]) post(u, sv, y1);
      }
    }
  });
  if (floors[0].y < 0) K.groundHole(F.p);
  if (name === '뉴코아아울렛 1관') stairLanding(F, { a, b, v0, v1, hole });
  // Do not cap a roof-parking stairwell at its top landing.
  if (roof > floors[floors.length - 1].y + 0.1) K.slab(F.p, roof, { mat: 'roofgravel', under: opts.under ?? 'ceiling', thick: 0.3 });
  // The uncapped well has no ceiling, so the room light would skip it at night.
  // The light of one well stops under the first flight or landing above its
  // floor, so the shaft is declared in layers closer than a storey.
  else for (let y = floors[0].y, top = floors[floors.length - 1].y; y < top - 1; y += 1.35) K.coveredLightWell(hole, y, top);
  return { hole, transfers, a, b, v0, v1, lift: [b + 8, W - 3.5] };
}

function streetFront(F, number, roof) {
  const { K, L, W, P, Q, B, S } = F;
  const n = Math.max(2, Math.round((L - 8) / 8.5)), bay = (L - 8) / n;
  const centers = Array.from({ length: n }, (_, i) => -L / 2 + 4 + (i + 0.5) * bay);
  const openings = centers.map(u => { const [x, z] = P(u, 0); return { x, z, w: bay - 1.8, y0: 0, y1: 3.35 }; });
  for (const [u, v, w] of [[L / 2, W * 0.27, 4], [L / 2, W * 0.58, 4.5], [L / 2, W * 0.84, 3], [0, W, 4]]) {
    const [x, z] = P(u, v); openings.push({ x, z, w, y0: 0, y1: 3.5 });
  }
  K.polyWalls(F.p, 0, roof, { mat: 'newcore-limestone', inner: 0xe9e5db, thick: 0.3, openings });
  centers.forEach((u, i) => {
    const label = number === 2 ? ['하나은행', 'NEWCORE', 'FRANGERIE', '폴바셋', 'Black&White', 'luxury gallery', 'DESIGNERS'][i % 7]
      : number === 3 ? ["KIM'S CLUB", '버거킹', 'café MAMAS', 'STARBUCKS', '밀도', 'CHAI797 Plus'][i % 6]
      : ['NEWCORE OUTLET', 'OLIVE YOUNG', 'NEWCORE'][i % 3];
    const awning = number === 3 && i === 1 ? 0xa32e42 : C.black;
    const doorW = Math.min(4.4, bay - 2.2);
    const hallOneEntry=number===1&&i===Math.floor(n/2);
    arch(F, u, bay, label, awning, Math.min(9.65, roof - 1.15), number !== 2, hallOneEntry); doors(F, u, doorW);
    if(hallOneEntry)placeHallOneEntrance(F,u);
    if (label === 'café MAMAS') placeCafeFront(F,u);
    if (number === 2) {
      // Dark fixed shop windows beside the unchanged walk-through doorway.
      const wingW = (bay - 1.8 - doorW) / 2;
      for (const side of [-1, 1]) {
        const uu = u + side * (doorW / 2 + wingW / 2);
        B(uu, .08, -.10, wingW, 2.62, .07, { color: 0x252b29, gloss: .3 }, { solid: false });
        B(uu, .06, -.16, wingW + .04, .08, .06, C.black, { solid: false });
        if (label === 'DESIGNERS' || label === 'luxury gallery') panel(F, uu, 1.35, -.16, wingW * .93, 2.45, 'newcore-window-poster', Math.PI);
      }
      B(u, 2.92, -.12, doorW, .40, .08, 0x252b29, { solid: false });
    }
    if (number === 2 && label === 'DESIGNERS') {
      const r = bay * 0.29, y = 4.75, normal = [Math.sin(F.angle + Math.PI), 0, Math.cos(F.angle + Math.PI)];
      const point = (du, yy) => { const [x, z] = P(u + du, -0.38); return [x, yy, z]; };
      for (let j = 0; j < 20; j++) {
        const a = j * Math.PI / 20, b = (j + 1) * Math.PI / 20;
        K.quad(0x62696a, [point(0, y), point(Math.cos(a) * r, y + Math.sin(a) * r), point(Math.cos(b) * r, y + Math.sin(b) * r), point(0, y)], normal);
      }
      S('DESIGNERS', u, 5.05, -0.42, bay - 2.4, 0.55);
    }
    // The source shows raised numerals on the slate infill, not a floating
    // two-line placard or a round medallion. The 3 belongs by the P tower.
    if (number === 3 && i === 0) {
      S(String(number), u, 7.15, -0.35, 1.05, 1.22);
      S('뉴코아 ' + number + '관', u, 6.38, -0.35, 1.5, 0.28);
    }
    if (number === 2 && i === Math.floor(n / 2)) S('뉴코아 2관', u + bay / 2 - 0.3, 2.4, -0.69, 0.7, 0.25, '#555b58');
  });
  for (const [y, h, d] of [[9.9, 0.22, 0.5], [10.2, 0.35, 0.7], [roof - 0.75, 0.22, 0.55], [roof - 0.43, 0.3, 0.9]]) {
    if (y > roof - 0.3 || (number === 3 && y < roof - 1)) continue;
    B(0, y, -0.18, L + 0.2, h, d, C.trim, { solid: false });
  }
  if (number === 3) {
    // Slit windows occupy the existing roof-parking parapet; the roof level
    // and all usable floors stay at their established heights.
    B(0, 10.72, -0.20, L, 0.16, 0.55, C.trim, { solid: false });
    for (let u = -L / 2 + 5; u < L / 2 - 1; u += 3.0) {
      B(u, 10.97, -0.13, 2.35, 0.40, 0.13, 0x343d39, { solid: false });
      for (const y of [11.06, 11.19, 11.32]) B(u, y, -0.22, 2.35, 0.025, 0.055, 0x637069, { solid: false });
    }
    B(0, 11.52, -0.2, L + 0.2, 0.16, 0.7, C.trim, { solid: false });
    B(0, 11.69, -0.24, L + 0.35, 0.12, 0.88, C.cream, { solid: false });
  }
  if (number !== 3) {
    // T92eDMIb3vE_50 agrees with photo05: cool grey/off-white upper 1관
    // stripes, separate from the warmer stone arches on the lower floors.
    if (number === 1) B(0, 10.65, -0.025, L - 0.3, roof - 11.2, 0.08, 0xf0f0eb, { solid: false });
    for (let u = -L / 2 + 2.3; u < L / 2 - 2; u += 5.4) {
      B(u, 10.7, -0.05, 2.65, roof - 11.6, 0.15, number === 1 ? 0x62666b : C.cream, { solid: false });
      // T92e_50: 1관 stripes meet directly, without cream pilaster trims.
      if (number !== 1) B(u - 2.45, 10.65, -0.22, 0.27, roof - 11.2, 0.4, C.trim, { solid: false });
    }
    chromeLetters(F, 0, roof - 6, 12.2, 2.25);
  }
  // Photo02's 잠원로4길/P tower is at 3관's NORTH end, not the 1관 end.
  const towerU = number === 3 ? -L / 2 + 2.5 : number === 2 ? L / 2 - 1.2 : L / 2 - 2.5;
  // Tower cladding remains visual, so it does not seal the corner entrance.
  if (number === 2) {
    // Roadview03: broaden toward 1관, keeping the old north edge beside
    // DESIGNERS clear. The glass is on the edge away from that arcade.
    B(towerU, 0, 1.25, 7, roof + 4, 2.3, 0xf0eee6, { solid: false });
    B(towerU + 2.65, .35, -.16, 1.5, roof + .9, .15, 0x648b94, { solid: false });
    B(towerU + 2.65, .35, -.26, 1.42, roof + .9, .035, 'glass', { solid: false });
    for (let y = 1; y < roof; y += 2.25) B(towerU + 2.65, y, -.30, 1.5, .06, .09, 0x536a70, { solid: false });
    B(towerU - 3, .35, -.16, 1, roof + 2, .15, 0x20282b, { solid: false });
    B(towerU, roof + 2.4, -.20, 6, 1.6, .4, 0x252b2e, { solid: false });
    S('NEWCORE', towerU, roof + 3.2, -.43, 5.65, 1.02, null, { fg: '#e7e9e7', font: 'Georgia, Times New Roman, serif' });
  } else {
    B(towerU, 0, 1.25, 4.4, roof + 4, 2.3, 'newcore-limestone', { solid: false });
    B(towerU, 0.35, -0.16, 2.6, roof + 0.9, 0.15, 0x243e49, { solid: false });
    B(towerU, 0.35, -0.26, 2.42, roof + 0.9, 0.035, 'glass', { solid: false });
    for (let y = 1; y < roof; y += 2.25) B(towerU, y, -0.3, 2.6, 0.08, 0.09, 0x495b61, { solid: false });
    S(number === 3 ? 'P' : 'NEWCORE', towerU, roof + 2.35, -0.25, number === 3 ? 1.8 : 4.1, 1.15, null, { fg: number === 3 ? '#346c9c' : '#595c5b' });
  }
  // Private paving at grade; no roads or commercial landuse replaced.
  K.slab(Q(-L / 2, -10, L / 2, 0), 0, { mat: 'newcore-grey-paving', thick: 0.08, ceil: false });
  if (number === 2) {
    // Separate dark inlays and small pale paving squares in roadview01/03.
    for (let u = -L / 2 + 1; u < L / 2 - .5; u += 2) B(u, .008, -1.8, 1.5, .014, .5, 'darkstone', { solid: false });
    for (let u = -L / 2 + .6; u < L / 2 - .3; u += 1.2) for (const v of [-3.3, -4.5, -5.7]) B(u, .009, v, .10, .012, .10, 0xe0e2dd, { solid: false });
  } else B(0, .008, -1.8, L - 1, .014, .45, 'darkstone', { solid: false });
  // 2관 rail is v=-9.5; the requested kerb at -9.8 remains city-owned.
  const tactileV = number === 2 ? -7.3 : -6.25;
  B(0, .025, tactileV, L - 1, .018, .3, 0xd7b83a, { solid: false });
  for (const dv of [-.09, 0, .09]) B(0, .045, tactileV + dv, L - 1, .008, .024, 0xe7c94d, { solid: false });
  centers.forEach((u, i) => {
    if (number !== 2 && i % 2 !== 0) return;
    const treeV = i % 2 ? -8.5 : -7.8;
    const [x, z] = P(u + 1.6, treeV); K.tree(x, z, { h: 7.3, kind: 'zelkova' });
    B(u + 1.6, .018, treeV, 1.6, .025, 1.6, 0x545e53, { solid: false });
    for (let j = -.65; j <= .65; j += .18) B(u + 1.6 + j, .046, treeV, .04, .018, 1.45, C.black, { solid: false });
  });
  for (const u of centers) {
    const len = Math.max(2.4, bay - 3.2), v = -9.5;
    for (const du of [-len / 2, 0, len / 2]) B(u + du, 0, v, 0.055, 0.9, 0.055, C.black);
    for (const y of [0.36, 0.85]) B(u, y, v, len, 0.045, 0.05, C.black, { solid: false });
    for (let du = -len / 2 + 0.25; du < len / 2; du += 0.32) B(u + du, 0.36, v, 0.025, 0.49, 0.035, C.black, { solid: false });
  }
}
function chromeLetters(F, u, y, w, h) {
  const face = { font: 'Georgia, Times New Roman, serif', bold: true, padding: .015 };
  // Separated dark bevel, silver face and highlight, keeping text as text.
  F.S('NEWCORE', u + .08, y - .09, -.26, w, h, null, { ...face, fg: '#33383c' });
  F.S('NEWCORE', u + .025, y - .025, -.34, w, h, null, { ...face, fg: '#90989f' });
  F.S('NEWCORE', u, y, -.38, w, h, null, { ...face, fg: '#d2d7dc' });
}
function southEnd(F, roof) {
  const { K, L, W, P } = F, origin = P(L / 2, W / 2), angle = F.angle - Math.PI / 2;
  const G = localFrame(K, { ...F, angle, P: (u, v) => [origin[0] + Math.cos(angle) * u + Math.sin(angle) * v, origin[1] - Math.sin(angle) * u + Math.cos(angle) * v] });
  for (const u of [-W * 0.23, W * 0.08]) { arch(G, u, W * 0.30, 'NEWCORE OUTLET'); doors(G, u, 4); }
  G.B(0, 10.6, -0.025, W - 0.3, roof - 11.2, 0.08, 0xf0f0eb, { solid: false });
  for (let u = -W / 2 + 2; u < W / 2 - 2; u += 4.8) G.B(u, 10.6, -0.05, 2.4, roof - 11.5, 0.17, 0x62666b, { solid: false });
  for (const y of [10, 10.4, roof - 0.6]) G.B(0, y, -0.2, W, 0.25, 0.65, C.trim, { solid: false });
  chromeLetters(G, -3, roof - 5.8, 12.2, 2.25);
  G.S(['1', '뉴코아 1관'], W * 0.08, 6.3, -0.3, 1.7, 1.3);
  G.S('우리은행 신반포금융센터', W * 0.32, 3.35, -0.33, 5.9, 0.6, '#305c78');
  K.slab(G.Q(-W / 2, -9, W / 2, 0), 0, { mat: 'sidewalk', thick: 0.08, ceil: false });
  for (const u of [-W * 0.25, -W * 0.07]) {
    const [x, z] = G.P(u, -5.7);
    G.B(u, 0.015, -5.7, 3.8, 0.025, 5.2, 0x377caf, { solid: false });
    K.floorText('장애인 전용', { x, y: 0.05, z, w: 2.8, h: 1.4, rotY: angle, fg: '#ffffff' });
    for (const du of [-1.85, 1.85]) G.B(u + du, 0.045, -5.7, 0.10, 0.018, 5.2, 0xffffff, { solid: false });
  }
}
// Drawn boards retain verified wording, not invented brand logos. Food-only
// photographic insets below reuse the supplied references without new assets.
function foodTextures(K) {
  const dish = (g, x, y, r, variant = 0) => {
    g.fillStyle = '#e5e6df'; g.beginPath(); g.ellipse(x, y, r, r * .78, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = ['#b67637', '#a34d2e', '#a5a26e'][variant % 3]; g.beginPath(); g.ellipse(x, y, r * .82, r * .64, 0, 0, Math.PI * 2); g.fill();
    for (let i = 0; i < 28; i++) { const a = i * 2.4, rr = r * .68 * Math.sqrt((i + 1) / 28); g.fillStyle = ['#edce84', '#516f3c', '#e9e0b7', '#983f29'][i % 4]; g.fillRect(x + Math.cos(a) * rr - 3, y + Math.sin(a) * rr * .7 - 3, 7, 5); }
  };
  K.texture('newcore-food-art', 512, 384, (g, w, h) => { g.fillStyle = '#233337'; g.fillRect(0, 0, w, h); dish(g, w / 2, h / 2, 168); }, [1, 1]);
  K.texture('newcore-food-poster', 512, 768, (g, w, h) => {
    g.fillStyle = '#a7d9e7'; g.fillRect(0, 0, w, h); g.textAlign = 'center';
    g.fillStyle = '#d92b66'; g.font = 'bold 78px sans-serif'; g.fillText('주문 1위', w / 2, 104);
    g.fillStyle = '#497a8f'; g.font = '36px sans-serif'; g.fillText('이유있는 선택', w / 2, 160);
    dish(g, w / 2, 420, 213); g.fillStyle = '#32505c'; g.font = 'bold 46px sans-serif'; g.fillText('대표메뉴', w / 2, 666); g.fillText('장어솥밥', w / 2, 726);
  }, [1, 1]);
  K.texture('newcore-menu-grid', 768, 512, (g, w, h) => {
    g.fillStyle = '#e9f6f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#26856b'; g.fillRect(0, 0, 95, h);
    g.textAlign = 'center'; g.font = 'bold 26px sans-serif'; g.fillStyle = '#fff9e7'; g.fillText('차림표', 47, 50);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const x = 160 + c * 132, yy = 57 + r * 122; dish(g, x, yy, 43, r + c); g.fillStyle = '#35453f'; g.font = '18px sans-serif'; g.fillText(['솥밥', '국수', '정식', '곁들임', '음료'][c], x, yy + 53); }
  }, [1, 1]);
  K.texture('newcore-pot-symbol', 256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = '#aa3929'; g.beginPath(); g.arc(128, 128, 120, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#fff2ce'; g.lineWidth = 7; g.beginPath(); g.arc(128, 128, 113, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.moveTo(66, 94); g.lineTo(190, 94); g.lineTo(172, 167); g.quadraticCurveTo(128, 191, 84, 167); g.closePath(); g.stroke();
    g.beginPath(); g.ellipse(128, 87, 64, 15, 0, 0, Math.PI * 2); g.stroke(); g.strokeRect(111, 61, 34, 10);
    g.fillStyle = '#fff2ce'; g.font = 'bold 29px sans-serif'; g.textAlign = 'center'; g.fillText('솥내음', 128, 219);
  }, [1, 1], { transparent: true, doubleSide: true });
  K.texture('newcore-exit', 256, 128, (g, w, h) => {
    g.fillStyle = '#138c72'; g.fillRect(0, 0, w, h); g.strokeStyle = '#effff0'; g.lineWidth = 7; g.strokeRect(15, 10, 58, 108);
    g.fillStyle = '#effff0'; g.beginPath(); g.arc(110, 28, 10, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(104, 44); g.lineTo(89, 68); g.lineTo(124, 81); g.lineTo(135, 109); g.moveTo(103, 52); g.lineTo(129, 61); g.lineTo(147, 45); g.moveTo(104, 72); g.lineTo(84, 110); g.stroke();
    g.font = 'bold 62px sans-serif'; g.fillText('←', 165, 80);
  }, [1, 1]);
  const tenants = ['오근내 닭갈비', 'RIMINI', 'STEAK US', 'PhởVua', 'PizzaMall', '한성돈까스', '솥내음', '반궁', '봉혜자 별미요릿집', '평양옥', '신룽푸 마라탕', 'Perché no!!', '백미당', '두끼', '옥된장', 'CHAI797 Plus', 'CAFÉ MAMAS', 'meal°', 'STARBUCKS', 'FRANGERIE'];
  K.texture('newcore-directory', 1536, 1024, (g, w, h) => {
    g.fillStyle = '#293832'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c5b379'; g.lineWidth = 3; g.strokeRect(56, 42, w - 112, 179); g.strokeRect(63, 49, w - 126, 165);
    g.textAlign = 'center'; g.fillStyle = '#d4be80'; g.font = 'italic 44px serif'; g.fillText('Select Dining', w / 2, 88);
    g.fillStyle = '#f4eee0'; g.font = 'bold 79px serif'; g.fillText("KIM'S FOOD STREET", w / 2, 177);
    g.font = '29px sans-serif'; g.fillText('전세계 9개국, 57개국 맛집으로 떠나는 글로벌 미식여행', w / 2, 273);
    tenants.forEach((name, i) => { const x = 218 + (i % 4) * 366, yy = 373 + Math.floor(i / 4) * 130; g.font = 'bold 34px sans-serif'; g.fillStyle = '#f0ecdc'; g.fillText(name, x, yy, 330); g.font = '23px sans-serif'; g.fillStyle = '#d4b98a'; g.fillText(i === 19 ? '2관 1F' : [12, 15, 16, 17, 18].includes(i) ? '3관 1F' : '1관 B1', x, yy + 40); });
  }, [1, 1]);
  K.texture('newcore-food-map', 1536, 960, (g, w, h) => {
    g.fillStyle = '#f6f2e9'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#62503f'; g.font = 'italic 52px serif'; g.fillText('Select Dining', w / 2, 82); g.font = 'bold 82px serif'; g.fillText("KIM'S FOOD STREET", w / 2, 174);
    g.strokeStyle = '#263333'; g.lineWidth = 35; g.beginPath(); g.moveTo(80, 335); g.lineTo(410, 335); g.lineTo(410, 690); g.lineTo(1350, 690); g.moveTo(410, 690); g.lineTo(200, 750); g.lineTo(90, 870); g.moveTo(680, 690); g.lineTo(680, 335); g.lineTo(1450, 335); g.moveTo(1160, 335); g.lineTo(1160, 690); g.moveTo(680, 690); g.lineTo(820, 807); g.lineTo(1100, 807); g.lineTo(1310, 690); g.stroke();
    const shops = [['평양옥', 275, 430], ['봉혜자', 525, 540], ['오근내 닭갈비', 270, 620], ['두끼', 525, 342], ['반궁', 600, 630], ['STEAK US', 775, 580], ['한성돈까스', 900, 570], ['솥내음', 1030, 423], ['PhởVua', 1030, 565], ['옥된장', 1110, 620], ['STARBUCKS', 1360, 595], ['스시마우', 1235, 595], ['PizzaMall', 380, 850], ['신차이', 610, 840], ['RIMINI', 1320, 850], ['Perché no!!', 875, 754], ['용호낙지', 805, 425], ['명동손칼국수', 940, 284], ['코아손만두', 1180, 284], ['임선생 비빔밥', 1390, 284]];
    shops.forEach(([name, x, yy], i) => { g.fillStyle = ['#914d33', '#355c48', '#403a32'][i % 3]; g.font = 'bold 26px sans-serif'; g.fillText(name, x, yy, 175); });
    g.fillStyle = '#f7f3e6'; g.font = '24px sans-serif'; g.fillText('식당가 통로', 790, 699); g.fillText('킴스클럽 가는 길 →', 1300, 699);
  }, [1, 1]);
  K.texture('newcore-restaurant-guide', 1024, 640, (g, w, h) => {
    g.fillStyle = '#192b30'; g.fillRect(0, 0, w, h); g.fillStyle = '#f5eedf'; g.textAlign = 'center'; g.font = 'italic 32px serif'; g.fillText('The', w / 2, 54); g.font = 'bold 55px serif'; g.fillText('RESTAURANT', w / 2, 112); g.font = 'bold 34px serif'; g.fillText('≪ 5F GUIDE ≪', w / 2, 158);
    ['애슐리 퀸즈', '옥소반', '유천냉면'].forEach((name, i) => { const x = 177 + i * 337; dish(g, x, 337, 147, i); g.fillStyle = '#d6ba7e'; g.font = 'bold 33px sans-serif'; g.fillText(name, x, 516); g.fillStyle = '#f2eddf'; g.font = '24px sans-serif'; g.fillText(['월드와이드뷔페', '샤브샤브 전문점', '냉면 전문점'][i], x, 563); });
  }, [1, 1]);
}
function panel(F, u, y, v, w, h, mat, turn = 0, tilt = 0) {
  const rot = F.angle + turn, [x, z] = F.P(u, v), c = Math.cos(rot), s = Math.sin(rot), ct = Math.cos(tilt), st = Math.sin(tilt);
  const p = (a, b) => [x + c * a - s * st * b, y + ct * b, z - s * a - c * st * b];
  F.K.quad(mat, [p(-w / 2, -h / 2), p(w / 2, -h / 2), p(w / 2, h / 2), p(-w / 2, h / 2)], [s * ct, st, c * ct], [[0, 0], [1, 0], [1, 1], [0, 1]]);
}
const foodPhotoCache = new WeakMap();
function foodPhoto(F, u, y, v, w, h, variant = 0, turn = 0) {
  // Food photographs only, cropped from supplied photo08: no people or logos.
  panel(F, u, y, v, w, h, 'newcore-food-art', turn);
  if (typeof document === 'undefined') return; // node smoke has no image loader
  const T = F.K.THREE; let cache = foodPhotoCache.get(F.K);
  if (!cache) { cache = new Map(); foodPhotoCache.set(F.K, cache); }
  if (!cache.has(variant)) {
    const tex = new T.TextureLoader().load(new URL('../../refs/interior/newcore/08_foodstreet_map.jpg', import.meta.url).href);
    tex.colorSpace = T.SRGBColorSpace;
    const crops = [[.066, .645, .345, .767], [.374, .645, .644, .767], [.68, .645, .968, .767]];
    const [x0, y0, x1, y1] = crops[variant % 3]; tex.offset.set(x0, 1 - y1); tex.repeat.set(x1 - x0, y1 - y0); cache.set(variant, tex);
  }
  const rot = F.angle + turn, [x, z] = F.P(u, v), mesh = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: cache.get(variant) }));
  mesh.rotation.y = rot; mesh.position.set(x + Math.sin(rot) * .006, y, z + Math.cos(rot) * .006); F.K.addMesh(mesh);
}
function guest(F, u, y, v, i = 0, sit = false, rot = F.angle) {
  const h = 1.68, [x, z] = F.P(u, v);
  F.person(u, y, v, { h, sit, rotY: rot, shirt: [0xe5dfd0, 0x374354, 0xa48372, 0x676b5a, 0x273032][i % 5], pants: 0x3e4650 });
  // Match K.person's fixed-height head; hair is a cap, no facial detail.
  const top = y + (sit ? .45 : h * .47) + h * .36 + h * .13;
  F.K.dome({ x, y: top, z, rx: .145, ry: .10, rz: .145, mat: i % 3 ? 0x272725 : 0x554139, seg: 8, rings: 3 });
}
function pendant(F, u, y, v, r = .24, mat = C.black) {
  const [x, z] = F.P(u, v); F.cyl(u, y + .17, v, .018, .55, C.black, 6);
  F.K.dome({ x, y, z, rx: r, ry: .19, rz: r, mat, seg: 12, rings: 4 });
  F.cyl(u, y - .015, v, r * .78, .02, { tex: 'emit', color: 0xffdca0 }, 12);
}
function menuStand(F, u, y, v, text = '차림표') {
  F.B(u, y, v, .66, .055, .55, C.black, { solid: false }); F.B(u, y + .055, v, .045, 1.15, .045, C.metal, { solid: false });
  panel(F, u, y + 1.28, v, .86, .65, C.black, 0, .35);
  panel(F, u, y + 1.29, v + .012, .79, .57, 'newcore-menu-grid', 0, .35);
  F.S(text, u, y + 1.65, v + .05, .85, .13, '#e6eee5', { rotY: F.angle, fg: '#344b40' });
}
function table(F, u, y, v, occupied = false) {
  const { B, cyl } = F;
  B(u, y + 0.72, v, 1.35, 0.075, 0.78, { tex: 'newcore-ash', gloss: .3 });
  for (const du of [-0.5, 0.5]) for (const dv of [-0.25, 0.25]) B(u + du, y, v + dv, 0.04, 0.72, 0.04, 0xe8e7dd, { solid: false });
  for (const du of [-0.36, 0.36]) for (const side of [-1, 1]) {
    const vv = v + side * 0.66;
    B(u + du, y + 0.43, vv, 0.43, 0.065, 0.43, 0xd8cba3);
    for (let j = 0; j < 5; j++) { const a = (j - 2) * .24, uu = u + du + Math.sin(a) * .43, vz = vv + side * (Math.cos(a) * .25); B(uu, y + .67, vz, .105, .16, .045, 'newcore-ash', { rotY: F.angle - side * a, solid: false }); }
    for (const xx of [-0.15, 0.15]) for (const dz of [-.15, .15]) B(u + du + xx, y, vv + dz, 0.028, dz * side > 0 ? .72 : .43, .028, 0xc9aa70, { solid: false });
  }
  B(u + 0.43, y + 0.799, v, 0.22, 0.008, 0.28, 0xf7f2dd, { solid: false });
  for (let j = 0; j < 4; j++) B(u + .43, y + .808, v - .09 + j * .06, .17, .003, .025, j % 2 ? 0xb39269 : 0x9e725f, { solid: false });
  if (occupied) {
    for (const [i, du, dv] of [[0, -.36, .66], [1, .36, -.66], [2, -.36, -.66]]) guest(F, u + du, y, v + dv, Math.abs(Math.round(u)) + i, true, F.angle + (dv > 0 ? Math.PI : 0));
    B(u - .28, y + .8, v, .47, .025, .32, 0x454942, { solid: false });
    cyl(u - .32, y + .825, v, .13, .055, 0xe8e5d8);
    B(u + .45, y + .5, v + .72, .21, .26, .12, 0x374658, { solid: false });
  }
}
function planter(F, u, y, v, w) {
  const { K, B, P } = F;
  B(u, y, v, w, .90, .34, 'newcore-ash');
  for (const side of [-1, 1]) {
    B(u, y + .08, v + side * .18, w - .12, .73, .035, 0xe8e1ca, { solid: false });
    for (let du = -w / 2 + .12; du < w / 2; du += .45) B(u + du, y + .06, v + side * .21, .045, .78, .045, 0xcbae78, { solid: false });
    for (const yy of [.09, .46, .81]) B(u, y + yy, v + side * .21, w, .04, .045, 0xcbae78, { solid: false });
  }
  B(u, y + .86, v, w + .03, .16, .4, 0xf0eadb, { solid: false });
  B(u, y + 1.015, v, w - .1, .008, .29, 0x494937, { solid: false });
  const rand = K.rand(Math.round((u + 100) * 99 + v));
  for (let du = -w / 2 + .18; du < w / 2; du += .24) for (let j = 0; j < 7; j++) {
    const ang = rand() * Math.PI * 2, len = .14 + rand() * .17, root = y + 1.02, tip = root + .13 + rand() * .22;
    const p = (uu, yy, vv) => { const [x, z] = P(uu, vv); return [x, yy, z]; };
    const a = p(u + du, root, v), b = p(u + du + Math.cos(ang) * len, tip, v + Math.sin(ang) * len), m = p(u + du + Math.cos(ang) * len * .5, root + .13, v + Math.sin(ang) * len * .5 + .045);
    const q = [a, m, b, p(u + du + Math.cos(ang) * len * .5, root + .10, v + Math.sin(ang) * len * .5 - .045)];
    K.quad([0x496334, 0x74894c, 0x607c3c][j % 3], q, [0, 1, 0]); K.quad(0x526d38, [...q].reverse(), [0, -1, 0]);
  }
}

function foodRoom(F, ci) {
  const { K, L, W, Q, B, S, wall, cyl, person } = F, y = K.LEVELS.B1;
  const names = ['오근내 닭갈비', '봉혜자 별미요릿집', '솥내음', '한성돈까스', 'PhởVua', '옥된장'];
  const us = [-30, -18, -6, 6, 18, 30];
  // Photo08 puts Sotnaeum beside/behind PhởVua, reached from a side aisle.
  // Keep its complete fitted bay, turned into the rear inset; these metre
  // positions remain estimates, not a surveyed interpretation of the map.
  const sot = localFrame(K, { ...F, angle: F.angle + Math.PI,
    P: (u, v) => F.P(9 - u, W + 2 - v) });
  // Keep PhởVua in the same block as Sotnaeum (photo08), two metres less
  // recessed. Its stainless counter/stools are moved intact, not replaced.
  const pho = localFrame(K, { ...F, angle: F.angle + Math.PI,
    P: (u, v) => F.P(22 - u, W - v) });
  wall(-L / 2 + 1, 2, L / 2 - 1, 2, y, y + 3.2, { mat: 0xe7dfca });
  for (const [i, u] of us.entries()) for (const du of [-5.5, 5.5]) {
    // The former Sotnaeum bay now holds the displaced RIMINI fittings.
    wall(u + du, 2, u + du, 11.4, y, y + 3.1, { mat: 0xe3dcc9, thick: 0.12 });
    if (i === 2) sot.wall(u + du, 2, u + du, 11.4, y, y + 3.1, { mat: 0xe3dcc9, thick: 0.12 });
    if (i === 4) pho.wall(u + du, 2, u + du, 11.4, y, y + 3.1, { mat: 0xe3dcc9, thick: 0.12 });
  }
  K.zone({ name: '킴스 푸드 스트리트', floor: 'B1', sub: '솥내음 · 봉혜자 · 공용 좌석', poly: Q(-L / 2 + 1, 1, L / 2 - 1, 21), y0: y, y1: -2.7, priority: 2 });
  K.zone({ name: '킴스 푸드 스트리트', floor: 'B1', sub: '솥내음 · 안쪽 통로', poly: Q(9.5, 21, 20.5, W - 0.1), y0: y, y1: -2.7, priority: 2 });
  us.forEach((u, i) => {
    const room = i === 2 ? sot : i === 4 ? pho : F;
    if (names[i] === '한성돈까스') registerNewcoreSamples(room,names[i],'B1',y,u+.7,3.72,y+1.01);
    // The pho stools face a second service counter at the front of that bay.
    shopContact(room, names[i], 'B1', i === 4 ? u + 3.9 : u + 1, y, i === 4 ? 10.6 : 4.7);
  });
  const rearCounters = [
    ['PizzaMall', -7, W - 3, false], ['신차이', 18, 3.3, true],
    ['RIMINI', -6, 3.3, true], ['STARBUCKS', 26, W - 3, false],
  ];
  for (const [name, u, counterV, moved] of rearCounters) {
    if (name === 'RIMINI') registerNewcoreSamples(F,name,'B1',y,u+2.8,counterV+.19,y+.95);
    shopContact(F, name, 'B1', u + 3, y, counterV + (moved ? 1 : -1));
  }
  // Separate exposed ceiling below the 6m structural floor interval.
  K.hpoly(C.black, F.p, y + 3.35, false, [ci.hole,ci.transfers[0].hole]);
  for (let u = -32; u < L / 2 - 4; u += 16) B(u, y, 21.5, 0.65, 3.35, 0.65, 0xd5cbb5);
  K.detail({ name: '1관 킴스 푸드 스트리트', floor: 'B1', poly: F.p, y0: y, y1: 0 }, () => {
    // Large pale tiles in seating areas, contrasting herringbone aisle.
    K.hpoly({ tex: 'newcore-sales-porcelain', color: 0xd4cebc }, Q(-L / 2 + 2, 17.5, L / 2 - 2, 21), y + 0.012, true);
    for (let u = -L / 2 + 3; u < L / 2 - 1; u += 5.5) {
      // Stop the beam (and its lamps) short of the stair well, as in 2관.
      const end = u > ci.a - 0.3 && u < ci.b + 3.1 ? ci.v0 - 1.5 : W - 0.5;
      B(u, y + 3.05, (end + 0.5) / 2, 0.15, 0.17, end - 0.5, C.metal, { solid: false });
      for (const v of [5, 14.3, 21]) {
        if (v > end) continue;
        B(u, y + 2.99, v, 1.2, 0.07, 0.07, 0x292d2d, { solid: false });
        for (const du of [-0.40, 0.40]) cyl(u + du, y + 2.82, v, 0.085, 0.15, { tex: 'emit', color: 0xffedc1 }, 8);
      }
    }
    for (const v of [12.2, 19.4, W - 1.4]) {
      B(0, y + 2.90, v, L - 1, 0.24, 0.45, 0x555b5c, { solid: false });
      for (let u = -L / 2 + 1; u < L / 2; u += 1.3) B(u, y + 2.88, v, 0.045, 0.28, 0.5, 0x7b8080, { solid: false });
    }
    us.forEach((u, i) => {
      // Reuse every table, planter, menu and counter in the corrected bay.
      const room = i === 2 ? sot : i === 4 ? pho : F;
      const { B, S, cyl, person } = room;
      const dark = i === 1, front = 11.3;
      B(u, y + 2.3, front, 10.8, 0.75, 0.35, dark ? 0x574c43 : 0xd3c3a3, { solid: false });
      S(names[i], u, y + 2.64, front + 0.21, 8, 0.5, null, { rotY: room.angle, fg: dark ? '#fff9e9' : '#463b2c' });
      B(u, y, 3.3, 9.4, 0.93, 1.2, dark ? 0x66513e : C.wood);
      B(u, y + 0.93, 3.3, 9.6, 0.08, 1.3, 0xd7d8ce, { solid: false });
      for (let j = 0; j < 4; j++) {
        B(u - 3.3 + j * 2.1, y + 1.45, 2.2, 1.75, 0.65, 0.06, 0x263c3d, { solid: false });
        S(['차림표', ['솥밥 · 국수', '정갈한 한 끼', '따뜻한 식사', '오늘의 메뉴'][j]], u - 3.3 + j * 2.1, y + 1.77, 2.27, 1.6, 0.53, '#ede3c5', { rotY: room.angle, fg: '#342e25' });
        cyl(u - 3.3 + j * 2.1, y + 1.04, 3.4, 0.17, 0.17, 0x3d4444);
      }
      if (i === 4) {
        // Photo09: stainless counter with a line of black bar stools.
        B(u, y, 9.8, 8.3, 1.02, 0.8, 0x9aa6a4);
        B(u, y + 1.02, 9.8, 8.5, 0.08, 1.1, 0xd4dcda);
        for (let du = -3.2; du <= 3.2; du += 1.07) { cyl(u + du, y, 11.1, 0.07, 0.65, C.metal); cyl(u + du, y + 0.65, 11.1, 0.23, 0.08, C.black); }
      } else {
        for (const du of [-3.4, 0, 3.4]) table(room, u + du, y, 7.6, (i + Math.round(du)) % 2 === 0);
        planter(room, u - 2.3, y, 10.8, 5.7);
      }
      B(u + 3.9, y, 11.8, 0.85, 0.1, 0.6, C.black, { solid: false });
      B(u + 3.9, y + 0.1, 11.8, 0.075, 1, 0.08, C.metal, { solid: false });
      S(['차림표', names[i], '솥밥 · 면 · 식사'], u + 3.9, y + 1.2, 11.85, 0.95, 0.72, '#e8e7c8', { rotY: room.angle, fg: '#3e4b44' });
      B(u + 5.1, y + 0.8, 11.38, 0.68, 1.45, 0.13, 0x212829, { solid: false });
      S(['추천 메뉴', names[i]], u + 5.1, y + 1.5, 11.46, 0.56, 1.2, '#d3e7dc', { rotY: room.angle, fg: '#515e46' });
      if (i === 2) S(['솥내음', '정갈한 한 끼'], u, y + 2.62, front + 0.23, 4, 0.55, null, { rotY: room.angle, fg: '#4d3b25' });
      if (dark) for (const du of [-3.6, 0, 3.6]) { cyl(u + du, y + 2.55, 7.6, 0.03, 0.5, C.black); cyl(u + du, y + 2.35, 7.6, 0.18, 0.2, { tex: 'emit', color: 0xffdda0 }); }
      person(u + 1, y, 4.4, { shirt: 0x4c4b43 });
    });
    for (let u = -L / 2 + 5; u < L / 2 - 4; u += 3.5) {
      // Open the right turn without dropping the existing seating detail.
      const bank=ci.transfers[0];
      if(Math.abs(u-bank.u)<bank.run/2+1.5) continue;
      const inBranch = u > 8 && u < 14;
      table(F, inBranch ? u + 25 : u, y, inBranch ? 24 : 19, Math.round(u) % 3 === 0);
    }
    for (const [i, [name, u, counterV, moved]] of rearCounters.entries()) {
      const tableV = moved ? 7.6 : W - 7.4;
      B(u, y, counterV, 8.6, 0.95, 1.1, C.wood);
      S(name, u, y + 2.35, moved ? 11.3 : W - 3.65, 7.5, 0.6, '#35423c', moved ? { rotY: F.angle } : {});
      for (const du of [-2.4, 1.2]) table(F, u + du, y, tableV, i % 2 === 0);
    }
    S(['솥내음  →', '안쪽 식당가'], 11.5, y + 2.5, 16.8, 2.7, 0.65, '#353b37', { rotY: F.angle - Math.PI / 2 });
    // Keep the directory beside the new opening, not across its sightline.
    S(["KIM'S FOOD STREET", '킴스 푸드 스트리트', '솥내음 · 봉혜자 · 리미니 · 피자몰'], -L / 2 + 1, y + 2.05, 8.5, 5, 1.3, '#353b37', { rotY: F.angle + Math.PI / 2 });
    S(['1관 B1', '킴스 푸드 스트리트', "KIM'S CLUB →"], ci.b + 4, y + 2, W - 1.4, 3.5, 1.15, null, { fg: '#262924' });
    // Small guide on the entry side, with the photographed loop/spine motif.
    B(-L / 2 + 7, y, 12.1, 2.6, 2.5, 0.14, 0xe5dfcb);
    S(["KIM'S FOOD STREET", '← 킴스클럽 가는 길', '식당가 안내'], -L / 2 + 7, y + 1.85, 12.2, 2.3, 0.85, '#eee8d5', { rotY: F.angle, fg: '#524835' });
    B(-L / 2 + 7, y + 0.75, 12.2, 2.0, 0.1, 0.04, 0x37443e, { solid: false });
    for (const du of [-0.8, 0, 0.8]) B(-L / 2 + 7 + du, y + 0.75, 12.2, 0.1, 0.45, 0.04, 0x37443e, { solid: false });
    for (let col = 0; col < 10; col++) for (let row = 0; row < 4; row++) {
      const u = -L / 2 + 1 + col * 0.44;
      B(u, y + 0.2 + row * 0.45, 1.2, 0.42, 0.43, 0.65, 0xb6b6ab);
      B(u + 0.12, y + 0.38 + row * 0.45, 1.55, 0.04, 0.08, 0.04, C.black, { solid: false });
    }
    // Preserve the seated diners and add small groups moving along the aisle.
    let walker = 0;
    for (const u of [-38, -28, -18, -8, 2, 22, 32, 40]) for (const [du, v] of [[-1, 13.3], [0, 15.2], [1, 16.4]]) {
      person(u + du, y, v, { h: 1.6 + walker % 4 * .05, rotY: F.angle + [1.4, -1.7, .3][walker % 3],
        shirt: [0xd8cbb7, 0x3c4550, 0x847764, 0x62746b][walker++ % 4], pants: 0x343c45 });
    }
  });
}

function retail(F, number) {
  const { K, L, W, B, S, wall, person } = F;
  const names = number === 1 ? ['OLIVE YOUNG', '아웃도어', '우리은행'] : ['DESIGNERS', 'luxury gallery', 'Black&White', 'FRANGERIE', '하나은행'];
  const span = (L - 8) / names.length, depth = 12.5;
  // In 1관 the south end wall (with its street door) closes the bank bay; a last partition would leave a 4 m blank strip.
  for (let i = 0; i <= names.length; i++) { if (number === 1 && i === names.length) continue; const u = -L / 2 + 4 + i * span; wall(u, 1, u, depth, 0, 3.45, { mat: 0xe6dfd3, thick: 0.12 }); }
  for (let u = -L / 2 + 15; u < L / 2 - 5; u += 14) B(u, 0, depth + 6, 0.62, 4.8, 0.62, 0xe4ddce);
  names.forEach((name, i) => {
    if (['OLIVE YOUNG', '아웃도어', 'Black&White', 'FRANGERIE', 'luxury gallery'].includes(name)) {
      const u = -L / 2 + 4 + (i + .5) * span;
      registerNewcoreSamples(F,name,'1F',0,u+.60,depth-.87,.92);
      shopContact(F, name, '1F', u+.9, 0, depth-.2);
    }
  });
  K.detail({ name: number + '관 1층 매장', floor: '1F', poly: F.p, y0: 0, y1: 5 }, () => {
    names.forEach((name, i) => {
      const u = -L / 2 + 4 + (i + 0.5) * span;
      S(name, u, 3, depth + 0.08, span - 1.2, 0.7, name === 'OLIVE YOUNG' ? '#678735' : '#303937', { rotY: F.angle });
      if (number===2 && (name==='DESIGNERS' || name==='luxury gallery')) {
        // The exterior records establish the branch's dark fashion-window frames.
        // The recesses in these two public-facing display bays are model estimates.
        const factor=Math.min(span-.8,7.6)/7;
        fitArchitecture(K,arcadeArchitecture,'BoutiqueWindow',(x,h,z)=>{
          const [wx,wz]=F.P(u+x*factor,depth+.09+z);
          return [wx,h,wz];
        });
        for(const side of [-1,1]){
          const x=u+side*2.64*factor;
          B(x,.31,depth+.218,1.60*factor,2.12,.018,{tex:'glass',color:0xc8ceca},{solid:false});
        }
      }
      B(u, 0, depth - 1, Math.min(span - 2.4, 5), 0.92, 0.78, name.includes('은행') ? 0xd1d4cd : C.wood);
      for (const du of [-span * 0.27, span * 0.27]) {
        if (name.includes('은행')) {
          B(u + du, 0, 3, 1.3, 1.65, 0.72, 0xe7e6d9); B(u + du, 0.9, 3.38, 0.85, 0.5, 0.04, 0x284f65, { solid: false });
        } else if (name === 'OLIVE YOUNG' || name === 'FRANGERIE') {
          for (const v of [3.5, 7]) {
            // Narrower than the product rows at ±0.4, so they show on both faces.
            B(u + du, 0, v, 0.66, 1.35, 2.5, 0xdfded0);
            for (let j = 0; j < 4; j++) for (let k = 0; k < 5; k++) B(u + du + (j % 2 ? 0.4 : -0.4), 0.25 + Math.floor(j / 2) * 0.55, v - 1 + k * 0.45, 0.14, 0.27, 0.16, [0xe0aa91, 0x8cab61, 0xe4d8ac, 0xbebcd3][k % 4], { solid: false });
          }
        } else {
          B(u + du, 0, 6.8, 0.06, 1.75, 2.8, 0x727a76, { solid: false });
          for (let j = 0; j < 8; j++) {
            B(u + du, 0.7, 5.6 + j * 0.34, 0.52, 0.8, 0.075, [0x444c54, 0xb7a88e, 0x71685e, 0xddddcd][j % 4], { solid: false });
            B(u + du, 1.5, 5.6 + j * 0.34, 0.3, 0.08, 0.025, 0x303937, { solid: false });
          }
        }
      }
      person(u + 0.9, 0, depth - 2.5, { shirt: 0x565b60 });
    });
    for (let u = -5; u < L / 2 - 5; u += 10) {
      B(u, 0, W - 6.5, 4.2, 0.78, 2, C.wood);
      for (let j = 0; j < 5; j++) B(u - 1.5 + j * 0.7, 0.78, W - 6.5, 0.5, 0.15, 0.55, 0xd5d1bb, { solid: false });
    }
    for (let u = -L / 2 + 4; u < L / 2 - 2; u += 6) for (const v of [5, 16, W - 2]) B(u, 4.25, v, 2.2, 0.08, 0.5, { tex: 'emit', color: 0xfff0cf }, { solid: false });
  });
}
function marketStock(F, u, y, v, row, tier) {
  const { B, cyl } = F;
  const count = row === 13 ? 11 : 5, spacing = row === 13 ? .18 : .37;
  for (let k = -count; k <= count; k++) for (const side of [-1, 1]) {
    const uu = u + side * 0.52, vv = v + k * spacing, turn = side * Math.PI / 2;
    if (row === 13) {
      // _400: short round jars at upper left, dark yellow-wrapped bottles
      // at upper right, blue/maroon white sacks on the shelf immediately below.
      if (tier === 2 || (tier === 0 && k % 3 === 0)) {
        marketBag(F, uu, y, vv, side, Math.abs(k) % 2);
      } else {
        const jar = tier === 3 ? side * k > -3 : (tier === 0 || k % 3 === 0);
        const r = jar ? .058 : .047, h = jar ? .14 : .215;
        cyl(uu, y, vv, r, h, { color: jar ? (k % 2 ? 0xc1a670 : 0xd4c69f) : 0x30251c, gloss: .5 }, 12);
        if (!jar) cyl(uu, y + h, vv, .025, .04, { color: 0x33261a, gloss: .5 }, 10);
        cyl(uu, y + (jar ? h : .255), vv, jar ? .061 : .03, .022, 0xc3a052, 12);
        // Curved wrap exposes round shoulders instead of a flat square label.
        const wrap = jar ? 'newcore-condiment-label' : { tex: 'newcore-condiment-label', color: 0xe4cb77 };
        for (let q = 0; q < 6; q++) {
          const aa = turn - 1.15 + q * 2.3 / 6, bb = turn - 1.15 + (q + 1) * 2.3 / 6;
          const point = (a, yy) => { const [x, z] = F.P(uu + Math.sin(a) * (r + .001), vv + Math.cos(a) * (r + .001)); return [x, yy, z]; };
          const lo = y + .025, hi = y + (jar ? .115 : .19), mid = F.angle + (aa + bb) / 2;
          F.K.quad(wrap, [point(aa, lo), point(bb, lo), point(bb, hi), point(aa, hi)], [Math.sin(mid), 0, Math.cos(mid)], [[q / 6, 0], [(q + 1) / 6, 0], [(q + 1) / 6, 1], [q / 6, 1]]);
        }
      }
    } else if (row === 24) {
      if (side * k > 2) {
        // Green beverage bottles at the left of _600; not verified soy sauce.
        cyl(uu, y, vv, .055, .22, { color: 0x31563e, gloss: .3 }, 8);
        cyl(uu, y + .22, vv, .026, .055, 0x31563e, 6);
        cyl(uu, y + .275, vv, .03, .025, 0x9f5430, 6);
        panel(F, uu + side * .056, y + .13, vv, .095, .17, 'newcore-green-bottle-label', turn);
      } else {
        // Thin sealed pouches, tapering shoulders and creased top seams.
        B(uu, y, vv, .095, .255, .265, 0xeee2c8, { solid: false });
        B(uu, y + .255, vv, .065, .035, .24, 0xe4d6b9, { solid: false });
        B(uu, y + .29, vv, .035, .016, .255, 0xc7baa0, { solid: false });
        panel(F, uu + side * .049, y + .14, vv, .26, .28, 'newcore-dry-grocery', turn);
      }
    } else B(uu, y, vv, 0.23, 0.24, 0.23, [0xdab358, 0x698a60, 0xb95a43, 0xe5d9b0][(k + 5) % 4], { solid: false });
    if (k % (row === 13 ? 4 : 2) === 0) {
      const priceCard = row === 13 && k === -8 && Math.abs(u + 10.183) < .1 && tier === 3;
      panel(F, u + side * .705, y - .02, vv, priceCard ? .42 : .25, priceCard ? .16 : .105,
        priceCard ? 'newcore-esl-13500' : 'newcore-shelf-label', turn);
    }
  }
}
function marketBag(F, u, y, v, side, variant) {
  // Bulging paper sacks with tapered shoulders and a folded top seam.
  const rows = [[0, .105, .035], [.055, .16, .07], [.235, .15, .06], [.29, .115, .018]];
  const pt = (du, yy, dv) => { const [x, z] = F.P(u + du, v + dv); return [x, y + yy, z]; };
  for (let j = 0; j < rows.length - 1; j++) {
    const [ya, wa, da] = rows[j], [yb, wb, db] = rows[j + 1];
    for (const face of [-1, 1]) {
      const rot = F.angle + face * Math.PI / 2;
      F.K.quad('newcore-market-bag-' + variant, [pt(face * da, ya, face * wa / 2), pt(face * da, ya, -face * wa / 2), pt(face * db, yb, -face * wb / 2), pt(face * db, yb, face * wb / 2)], [Math.sin(rot), 0, Math.cos(rot)], [[0, ya / .29], [1, ya / .29], [1, yb / .29], [0, yb / .29]]);
      const rotEnd = F.angle + (face > 0 ? 0 : Math.PI);
      const ends = [pt(-da, ya, face * wa / 2), pt(da, ya, face * wa / 2), pt(db, yb, face * wb / 2), pt(-db, yb, face * wb / 2)];
      F.K.quad(0xe3e1d8, face > 0 ? ends : ends.reverse(), [Math.sin(rotEnd), 0, Math.cos(rotEnd)]);
    }
  }
  F.B(u, y + .29, v, .037, .018, .12, 0xd8d5cb, { solid: false });
}
function shoppingCart(F, u, y, v, foreground = false) {
  // _800's red foreground bar belongs to a cart, not a fixed queue railing.
  const { B, cyl } = F, steel = 0xa7adab;
  B(u, y + 0.36, v, 0.64, 0.025, 0.93, steel, { solid: false });
  for (const du of [-0.31, 0.31]) {
    for (let j = 0; j < 8; j++) B(u + du, y + 0.37, v - 0.43 + j * 0.12, 0.016, 0.45, 0.016, steel, { solid: false });
    for (const yy of [0.48, 0.64, 0.82]) B(u + du, y + yy, v, 0.025, 0.018, 0.95, steel, { solid: false });
    B(u + du, y + 0.17, v + 0.42, 0.035, 0.84, 0.035, steel, { solid: false });
    for (const dv of [-0.38, 0.38]) {
      B(u + du, y + 0.09, v + dv, 0.025, 0.28, 0.025, steel, { solid: false });
      cyl(u + du, y + 0.03, v + dv, 0.065, 0.1, 0x343838, 8);
    }
  }
  for (const dv of [-0.46, 0.46]) for (const yy of [0.48, 0.64, 0.82]) B(u, y + yy, v + dv, 0.64, 0.018, 0.02, steel, { solid: false });
  B(u, y + 0.98, v + 0.43, 0.72, 0.055, 0.06, foreground ? 0xc8322c : 0xb53732, { solid: false });
  if (foreground) B(u, y + 0.977, v + 0.43, .24, .061, .066, 0xefeee7, { solid: false });
}
function refrigeratedCase(F, u, y, v, w, variant) {
  const { B, S } = F;
  B(u, y, v, w, 2.05, 1.4, 0x404b46, { skip: ['top', 'bottom', 'n', 's', 'e', 'w'] });
  B(u, y, v, w, .28, 1.4, 0x404b46);
  B(u, y + .28, v - .61, w, 1.77, .1, 0x6e7872, { solid: false });
  for (const du of [-w / 2 + .05, w / 2 - .05]) B(u + du, y + .28, v, .09, 1.77, 1.4, 0x788780);
  B(u, y + 1.92, v, w, .13, 1.4, 0x46534e, { solid: false });
  B(u, y + 1.91, v + .54, w - .17, .025, .1, { tex: 'emit', color: 0xffffec }, { solid: false });
  for (const [j, yy] of [.32, .73, 1.14, 1.55].entries()) {
    B(u, y + yy, v + .05, w - .16, .04, 1.2, { color: 0xa2b1ad, gloss: .5 }, { solid: false });
    B(u, y + yy + .04, v + .63, w - .15, .06, .025, 'glass', { solid: false });
    const n = Math.floor((w - .25) / .24);
    for (let k = 0; k < n; k++) for (const dv of [.40, .05, -.3]) {
      const uu = u - (n - 1) * .24 / 2 + k * .24, c = (variant + j + k) % 4;
      B(uu, y + yy + .045, v + dv, .205, .28, .22, [0xac3e31, 0xdbb94a, 0x5c824c, 0xce7d43][c], { solid: false });
      panel(F, uu, y + yy + .18, v + dv + .115, .195, .25, 'newcore-food-pack-' + c);
    }
    for (let du = -w / 2 + .45; du < w / 2 - .2; du += .8) panel(F, u + du, y + yy - .035, v + .66, .3, .075, 'newcore-shelf-label');
  }
  S(['신선식품', '냉장식품', '간편식'][variant % 3], u, y + 1.99, v + .715, Math.min(w - .25, 2), .15, null, { rotY: F.angle });
}
function marketStall(F, u, y, v, i) {
  const { B, S, cyl } = F, wood = i === 2 || i === 4, w = 5.8;
  B(u, y, v, w, 1.12, 1.4, wood ? 'newcore-ash' : 0xb8322c);
  B(u, y + 1.12, v, w + .08, .08, 1.48, { color: 0xc4c4b8, gloss: .5 }, { solid: false });
  S(['즉석조리', '맛있는 반찬', '신선식품', '오늘의 요리', '간편한 한 끼'][i], u, y + .65, v - .715, 4.5, .36, null);
  if (i === 2) {
    // Operator photograph shows loose, irregular apples beneath suspended
    // red-header cards. Interpret it on the existing fresh-produce counter.
    const stock = [[], []], reds = [0xbf382e, 0xcf5540, 0xda713a, 0xf09556, 0xad4d30, 0xdd9d60];
    for (let bay = 0; bay < 3; bay++) {
      const uu = u + (bay - 1) * 1.78;
      B(uu, y + 1.198, v, 1.67, .038, 1.04, 0x2c332c, { solid: false });
      for (const dv of [-.51,.51]) B(uu, y + 1.23, v + dv, 1.67, .068, .035, 0x4f5549, { solid: false });
      for (const du of [-.82,.82]) B(uu + du, y + 1.23, v, .035, .068, 1.04, 0x4f5549, { solid: false });
      for (let row = 0; row < 4; row++) for (let col = 0; col < 7; col++) {
        const n = bay * 29 + row * 7 + col, size = (n * 11 % 7) < 3 ? 0 : 1;
        const au = uu + (col - 3) * .212 + ((n * 17 % 9) - 4) * .007,
              av = v + (row - 1.5) * .194 + ((n * 13 % 7) - 3) * .008;
        const [x,z] = F.P(au,av), ay = y + 1.305 + (size ? .012 : 0) + (row % 2) * .009;
        stock[size].push([x,ay,z,reds[(n * 7 + row) % reds.length]]);
        if (n % 4 === 0) B(au, ay + (size ? .080 : .067), av, .017, .026, .017, 0x65432d, { solid: false });
      }
      const h = y + 2.23;
      for(const du of [-.24,.24]) F.cyl(uu + du,h + .17,v + .36,.008,.96,0x6f7069,6);
      B(uu,h - .18,v + .36,.64,.40,.033,0xf7f2e7,{solid:false});
      S('산지 직송',uu,h + .145,v + .336,.61,.110,'#ad332e',{fg:'#fff3e1',padding:.03,pxPerM:225});
      S('못난이 왕사과',uu,h - .035,v + .334,.61,.18,null,{fg:'#3d2823',padding:.03,pxPerM:225});
    }
    for(const [j,parts] of stock.entries()) F.K.stockEllipsoids('킴스클럽 · 못난이 왕사과',
      j ? {rx:.097,ry:.094,rz:.095,seg:8,rings:5} : {rx:.084,ry:.078,rz:.089,seg:8,rings:5},parts);
  } else for (let k = 0; k < 9; k++) {
    const uu = u - 2.35 + k * .58;
    B(uu, y + 1.205, v, .52, .045, .9, 0x303a34, { solid: false });
    for (const dv of [-.24, 0, .24]) for (const du of [-.12, .12]) B(uu + du, y + 1.25, v + dv, .2, .08, .18, [0x9b4a2d, 0x72914a, 0xd4ad55, 0xc5aa7b][(i + k) % 4], { solid: false });
    panel(F, uu, y + 1.12, v - .755, .4, .095, 'newcore-shelf-label', Math.PI);
  }
  if (i !== 2) {
    B(u, y + 1.23, v - .66, w - .16, .37, .028, 'glass', { solid: false });
    for (const du of [-2.7, 2.7]) B(u + du, y + 1.2, v - .62, .035, .43, .035, 0x929f99, { solid: false });
  }
  if (i % 2 === 1 || i === 4) {
    for (const du of [-2.74, 2.74]) B(u + du, y + 1.2, v + .45, .07, 1.55, .07, C.black, { solid: false });
    B(u, y + 2.55, v + .42, w, .48, .3, wood ? 0x755b3d : 0x8f2f28, { solid: false });
    S(['반찬 · 즉석조리', '따뜻한 요리', '신선식품'][Math.floor(i / 2)], u, y + 2.78, v + .245, 5.1, .34, null);
    B(u, y + 2.51, v + .26, w - .2, .035, .18, { tex: 'emit', color: 0xffedc3 }, { solid: false });
    for (const du of [-1.8, 0, 1.8]) cyl(u + du, y + 2.34, v, .1, .14, { tex: 'emit', color: 0xffedc3 }, 12);
  }
  const firstRackU = -F.L / 2 + 5, staffU = firstRackU + (Math.round((u - firstRackU - 2.9) / 5.8) + .5) * 5.8;
  F.person(staffU, y, v + 1.5, { rotY: F.angle + Math.PI, shirt: 0x832e31, pants: 0x33393a });
}
function marketReflections(F, y, spots) {
  // _800 has soft elongated floor highlights under the aisle spots. One
  // transparent mesh avoids the kit's 0.3 alpha-test cutoff and adds no floors.
  const T = F.K.THREE, size = 32, rgba = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const a = i / (size - 1) * 2 - 1, b = j / (size - 1) * 2 - 1, q = (j * size + i) * 4;
    rgba[q] = rgba[q + 1] = rgba[q + 2] = 255;
    rgba[q + 3] = Math.round(255 * Math.exp(-2.7 * (a * a + b * b)) * (1 - a * a) * (1 - b * b));
  }
  const tex = new T.DataTexture(rgba, size, size); tex.needsUpdate = true;
  tex.minFilter = tex.magFilter = T.LinearFilter;
  const pos = [], uv = [], idx = [];
  spots.forEach(([u, v], i) => {
    for (const [du, dv] of [[-.75, -.15], [-.75, .15], [.75, .15], [.75, -.15]]) {
      const [x, z] = F.P(u + du, v + dv); pos.push(x, y + .018, z);
    }
    uv.push(0, 0, 0, 1, 1, 1, 1, 0);
    const n = i * 4; idx.push(n, n + 1, n + 2, n, n + 2, n + 3);
  });
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geometry.setIndex(idx);
  const material = new T.MeshBasicMaterial({ map: tex, color: 0xd0d0cc, transparent: true, opacity: .3, depthWrite: false });
  const mesh = new T.Mesh(geometry, material); mesh.name = 'newcore-market-floor-reflections';
  F.K.addMesh(mesh);
}
function market(F, ci) {
  const { K, L, W, B, S } = F, y = K.LEVELS.B1;
  // qZYgbakp2UA_800 shows an open food hall, not a narrow rack maze.
  // Keep all thirty gondolas and the six back deli counters. The _800
  // frame's continuous cases and red stalls border a 7m clear v18 spine.
  // A second open aisle (v=28..32) serves the low deli counters; dimensions
  // and world orientation are inferred inside the official 2관 B1 footprint.
  const rackRows = [[6, 4.8], [13, 10.4], [24, 25.2]], deliV = W - 9;
  for (const u of [-L / 2 + 11, -2, L / 2 - 10]) {
    B(u, y, 28.2, 0.65, 3.65, 0.65, 0xe9e8df);
  }
  for (const u of [-20, -12, -4, 4, 12, 20, 28]) B(u, y, 14, 1, 3.65, 1, 0xeeeDE7);
  // _800: grey polished floor, white square columns, dark exposed services.
  // Preserve the real-kit stair void in the lower visual ceiling as well.
  K.hpoly(0xb8b8b3, F.p, y + 3.65, false, [ci.hole,ci.transfers[0].hole]);
  registerDeli(F,y,deliV,ci.transfers[0]);
  shopContact(F, '델리 바이 애슐리', 'B1', 5, y, deliV - 1);
  const unseen=['top','bottom','n','s','e','w'];
  for(let i=0;i<deliDishes.length;i++){
    B(i*5,y,deliV,2.90,.86,1.265,C.wood,{skip:unseen});
    B(i*5,y+.86,deliV+.38,2.86,.234,.45,C.wood,{skip:unseen});
  }
  B(-6,y,W-.60,8.41,1.73,.91,C.wood,{skip:unseen});
  const [deliX,deliZ]=F.P(3.6,deliV-2.84);
  K.spawn({name:'킴스클럽 지하 델리 · 포장 매대',x:deliX,y,z:deliZ,yaw:F.angle+Math.PI});
  K.detail({ name: '2관 킴스클럽 델리', floor: 'B1', poly: F.p, y0: y, y1: 0 }, () => {
    for (let u = -L / 2 + 5; u < L / 2 - 4; u += 5.8) for (const [row, v] of rackRows) {
      // Retain the old collision footprint, but expose stock between shelves.
      // An opaque full-height cube would bury the bottles and bag fronts.
      B(u, y, v, 1.15, 1.45, 4.7, 0x303434, { skip: ['top', 'bottom', 'n', 's', 'e', 'w'] });
      B(u, y, v, 1.15, 0.18, 4.7, 0x303434, { solid: false });
      B(u, y + 0.18, v, 0.08, 1.27, 4.7, 0x303434, { solid: false });
      for (const dv of [-2.34, 2.34]) B(u, y, v + dv, 0.1, 1.72, 0.06, 0x505757, { solid: false });
      for (let tier = 0; tier < 4; tier++) {
        const yy = .2 + tier * .38;
        B(u, y + yy, v, 1.35, 0.04, 4.8, 0x646b6b, { solid: false });
        for (const side of [-1, 1]) B(u + side * .68, y + yy, v, .035, .045, 4.8, { color: 0xb5bcbd, gloss: .7 }, { solid: false });
        for (const side of [-1, 1]) B(u + side * .69, y + yy - .01, v, .025, .035, 4.76, 0xf0f1e9, { solid: false });
        marketStock(F, u, y + yy + 0.05, v, row, tier);
      }
      // Existing rack ends gain low stocked faces, within the rack footprint.
      if (row === 13 || row === 24) for (const side of [-1, 1]) {
        const vv = v + side * 2.27;
        for (const yy of [.3, .68, 1.06]) for (const du of [-.38, 0, .38]) {
          B(u + du, y + yy, vv, .25, .26, .13, row === 13 ? 0xdfc88f : 0xefe2c6, { solid: false });
          panel(F, u + du, y + yy + .13, vv + side * .07, .22, .22, row === 13 ? 'newcore-condiment-label' : 'newcore-dry-grocery', side > 0 ? 0 : Math.PI);
        }
      }
    }
    // Gaps at u=-8,5,18 connect both stock rows and the rear v30 aisle.
    for (const [lo, hi] of [[-29, -10], [-6, 3], [7, 16], [20, 29]]) {
      const n = Math.ceil((hi - lo) / 3.4), w = (hi - lo) / n;
      for (let i = 0; i < n; i++) refrigeratedCase(F, lo + (i + .5) * w, y, 13.8, w - .05, i);
    }
    for (const [i, u] of [-24, -16, 0, 12, 24].entries()) marketStall(F, u, y, 22.2, i);
    for (const u of [-12, 4, 20]) {
      B(u, y + 1.15, 14.52, .72, 1.05, .035, 0x272b27, { solid: false });
      panel(F, u, y + 1.7, 14.545, .62, .87, 'newcore-food-pack-0');
      S('킴스클럽', u, y + 2.31, 14.55, .85, .2, null, { rotY: F.angle });
    }
    // R19 NC-L2: use the existing left-centre column, not a new obstacle in
    // the 7m aisle. Its camera-facing poster sits above the 2.05m cases.
    B(11.48, y + 2.15, 14, .035, 1.24, .64, 0x202320, { solid: false });
    panel(F, 11.455, y + 2.77, 14, .6, 1.2, 'newcore-market-column-poster', -Math.PI / 2);
    // Three lit stall panels close the view, above the retained 5.6m link.
    // Category wording is supported; the frame does not resolve tenant names.
    const end = localFrame(K, { ...F, angle: F.angle - Math.PI / 2, P: (u, v) => F.P(30 - v, 18 + u) });
    for (const [i, u] of [-2.65, 0, 2.65].entries()) {
      end.B(u, y + 2.46, 0, 2.58, .88, .22, 0x3d3830, { solid: false });
      end.B(u, y + 2.5, .12, 2.5, .8, .025, { tex: 'emit', color: [0xffe8b9, 0xffefd0, 0xffdfac][i] }, { solid: false });
      end.S(['즉석조리', ['신선식품', '킴스클럽'], '델리'][i], u, y + 2.9, .15, 2.2, i === 1 ? .62 : .46, null, { fg: '#543b29', rotY: end.angle });
    }

    shoppingCart(F, L / 2 - 3, y, deliV + 1.6);
    // A few occupied carts, inferred activity rather than an invented cart bay.
    for (const [u, v] of [[-15.5, 19.5], [11.8, 19.5], [15, 31.1]]) shoppingCart(F, u, y, v);
    // NEW-1: the old handle was only .67m ahead, below camera07's frame.
    // Move the retained cart forward .55m: handle 1.22m ahead, h=1.01m.
    const forwardCart = localFrame(K, { ...F, angle: F.angle - Math.PI / 2, P: (u, v) => F.P(-10.35 - v, 18.55 + u) });
    shoppingCart(forwardCart, 0, y, 0, true);
    marketPeople(F, y);
    for (const [i, u, v] of [[0, -2, 17.1], [1, -.9, 19], [2, 1.2, 18.9], [3, 8.8, 20.2], [4, 10, 16], [5, 19, 19.8], [6, 22, 17], [7, 26, 20]]) {
      F.person(u, y, v, { h: 1.6 + i % 3 * .04, rotY: F.angle + i * .8, shirt: [0x36484d, 0xb1a48d, 0x6a6657, 0x812f32][i % 4], pants: 0x34393d });
    }
    for (const [u, v, text] of [[-13, 18, ['킴스클럽', '식품']], [8, 30, ['신선식품', '델리']]]) {
      B(u, y + 2.7, v, 3.1, .52, .06, 0x303532, { solid: false });
      S(text, u, y + 2.96, v - .05, 2.9, .45, null, { twoSided: true });
      for (const du of [-1.3, 1.3]) B(u + du, y + 3.22, v, .025, .32, .025, 0x707873, { solid: false });
    }
    for (let u = -L / 2 + 2; u < L / 2 - 1; u += 3) {
      const end = u > ci.a - 0.3 && u < ci.b + 3.1 ? ci.v0 - 1.5 : W - 0.5;
      B(u, y + 3.4, (end + 0.5) / 2, 0.18, 0.25, end - 0.5, 0x1c1c1c, { solid: false });
    }
    for (let v = 1; v < 30; v += 3) B(0, y + 3.38, v, L - 1, .20, .16, 0x1c1c1c, { solid: false });
    for (const v of [34, 37, 40, 43]) B((ci.b + 3.2 + L / 2) / 2, y + 3.38, v, L / 2 - ci.b - 3.2, .20, .16, 0x1c1c1c, { solid: false });
    for (const v of [10, 31]) {
      B(0, y + 3.19, v, L - 1, 0.31, 0.65, { color: 0x9ba4a8, gloss: .3 }, { solid: false });
      for (let u = -L / 2 + 2; u < L / 2 - 1; u += 3.2) B(u, y + 3.17, v, 0.035, 0.35, 0.69, 0x969c98, { solid: false });
    }
    // Silver round branch with an elbow, visible on _800's left-hand ceiling.
    const pipe = (a, b, r = .21) => {
      const pts = [a, b].map(([u, yy, v]) => { const [x, z] = F.P(u, v); return [x, y + yy, z]; });
      for (let j = 0; j < 10; j++) {
        const aa = j * Math.PI / 5, bb = (j + 1) * Math.PI / 5;
        const dx = pts[1][0] - pts[0][0], dz = pts[1][2] - pts[0][2], len = Math.hypot(dx, dz), nx = -dz / len, nz = dx / len;
        const p = (t, ang) => [pts[t][0] + nx * r * Math.cos(ang), pts[t][1] + r * Math.sin(ang), pts[t][2] + nz * r * Math.cos(ang)];
        K.quad({ color: 0xa5acaf, gloss: .3 }, [p(0, aa), p(1, aa), p(1, bb), p(0, bb)], [nx * Math.cos((aa + bb) / 2), Math.sin((aa + bb) / 2), nz * Math.cos((aa + bb) / 2)]);
      }
    };
    pipe([-17, 3.05, 10], [-17, 3.05, 16.7]); pipe([-17, 3.05, 16.7], [-16.5, 3.05, 17.4]); pipe([-16.5, 3.05, 17.4], [-15.7, 3.05, 17.8]); pipe([-15.7, 3.05, 17.8], [-8, 3.05, 17.8]);
    // One additional round silver run, parallel to the existing u-axis branch.
    pipe([-17, 3.05, 16.1], [29, 3.05, 16.1], .25);
    const floorSpots = [];
    for (let u = -L / 2 + 4; u < L / 2 - 3; u += 3) for (const v of [7, 14, 18, 24, 28, 32]) {
      B(u, y + 3.36, v, 2.2, 0.07, 0.12, 0x252c2c, { solid: false });
      B(u, y + 3.34, v, 2.05, 0.02, 0.07, 0x1c1c1c, { solid: false });
      for (const du of [-0.7, 0.7]) {
        const aisle = v === 14 || v === 18 || v === 24;
        F.cyl(u + du, y + 3.12, v, aisle ? .15 : .10, 0.22, 0x252a29, 12);
        F.cyl(u + du, y + 3.10, v, aisle ? .14 : .09, 0.025, { tex: 'emit', color: aisle ? 0xffffff : 0xfffff5 }, 12);
        if (v === 18) floorSpots.push([u + du, v]);
      }
    }
    marketReflections(F, y, floorSpots);
  });
}
function marketPeople(F, y) {
  let i = 0;
  const shopper = (u, v, rot, staff = false) => {
    F.person(u, y, v, { h: 1.58 + i % 5 * .045, rotY: rot,
      shirt: staff ? 0x832e31 : [0xe3d9c7, 0x353b46, 0x7b8a72, 0xa37c68, 0x536d82, 0xd5c9a9][i % 6],
      pants: i++ % 3 ? 0x343b45 : 0x6c655b });
  };
  // Three shoppers per 10m, clustered off the v18 through-route.
  for (const u of [-25, -15, -5, 5, 15, 25]) for (const [du, v, r] of [[-1, 17, -.4], [0, 19.2, 1.6], [1, 20, 3.3]]) shopper(u + du, v, F.angle + r);
  for (const u of [-22, -10, 2, 14, 26]) for (const [du, v, r] of [[-.9, 29.2, 1.9], [0, 31, -.5], [1.2, 32.2, 3.1]]) shopper(u + du, v, F.angle + r);
  for (const u of [0, 10, 20]) {
    shopper(u - .4, 33.4, F.angle); shopper(u + .4, 32.5, F.angle + .1);
    shopper(u, 37, F.angle + Math.PI, true);
  }
  for (let u = -F.L / 2 + 7.9; u < F.L / 2 - 4; u += 5.8) for (const v of [5.4, 12, 25.2]) shopper(u, v, F.angle + (i % 2 ? 1 : -1) * Math.PI / 2);
}

// 1/2관 are parts of the same newcore area, not a cross-module junction.
// Blog route text and photo08 support this connection; its width, length
// and wall openings are estimates constrained by the OSM building outlines.
function basementLink(one, two) {
  const K = one.K, y = K.LEVELS.B1, half = 2.8;
  const a0 = two.P(two.L / 2 - 0.6, 18 - half), a1 = two.P(two.L / 2 - 0.6, 18 + half);
  const b0 = one.P(-one.L / 2 + 0.6, 14.7 - half), b1 = one.P(-one.L / 2 + 0.6, 14.7 + half);
  const poly = [a0, b0, b1, a1];
  K.slab(poly, y, { mat: 'newcore-pavers', thick: floorSamples['newcore-pavers'].thickness });
  K.slab(poly, y + 3.35, { mat: 'concrete', under: C.black, thick: 0.2, walk: false });
  for (const [a, b] of [[a0, b0], [a1, b1]]) K.wall(...a, ...b, y, y + 3.35, { mat: 0xe1d8c7, thick: 0.18 });
  K.zone({ name: '뉴코아아울렛', floor: 'B1', sub: '1관 푸드스트리트 · 2관 킴스클럽 연결통로', poly, y0: y, y1: y + 3.35 });
  const a = two.P(two.L / 2, 18), b = one.P(-one.L / 2, 14.7);
  const rotY = Math.atan2(a[0] - b[0], a[1] - b[1]);
  for (const t of [0.2, 0.5, 0.8]) {
    const x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t;
    K.box({ x, y: y + 3.08, z, w: 2.4, h: 0.08, d: 0.5, rotY, mat: { tex: 'emit', color: 0xffedce }, solid: false });
    if (t === 0.5) {
      K.sign(['1관  킴스 푸드 스트리트', '식당가  ↑'], { x, y: y + 2.45, z, w: 3.8, h: 0.65, rotY, bg: '#353b37', fg: '#f4efdf' });
      K.sign(['2관  킴스클럽', '신선식품 · 델리  ↑'], { x, y: y + 2.45, z, w: 3.8, h: 0.65, rotY: rotY + Math.PI, bg: '#353b37', fg: '#f4efdf' });
    }
  }
}

// Photo07 is a stair view, not the B1 lift lobby. Keep the existing connected
// switchback and dress its lower flight; the landing remains clear for turning.
function stairLanding(F, ci) {
  const { K, B, S, P, Q, wall } = F, { a, b, v0 } = ci, y = K.LEVELS.B1;
  wall(a - 0.1, v0 + 1.34, b + 0.1, v0 + 1.34, y, 0, { mat: 'newcore-plaster', thick: 0.12 });
  K.detail({ name: '1관 지하계단 안내', floor: 'B1', poly: Q(a - 1, v0 - 2, b + 3, v0 + 2), y0: y, y1: 0 }, () => {
    // Eighteen risers match the kit's existing three-metre flight. These are
    // visual nosings only, so the original ramp remains the walking surface.
    for (let j = 0; j < 18; j++) {
      const u = a + (b - a) * j / 18, yy = y + (j + 1) / 6;
      B(u + 0.035, yy + 0.006, v0, 0.07, 0.015, 2.32, 0x252829, { solid: false });
      B(u + 0.035, yy + 0.022, v0, 0.025, 0.005, 2.32, 0x8f9490, { solid: false });
    }
    const su = b - 2.25, sv = v0 + 1.265;
    S('1관  B1  ↘', su, -0.92, sv, 2.5, 0.5, '#202322');
    S(['1관 지하1층', '가는곳'], su, -1.58, sv, 2.5, 0.65, null, { fg: '#202322' });
    S("KIM'S FOOD STREET", su, -2.21, sv, 3.1, 0.34, null, { fg: '#202322' });
    S('킴스 푸드 스트리트', su, -2.54, sv, 2.75, 0.28, null, { fg: '#202322' });
    S("KIM'S CLUB", su, -3.0, sv, 3.0, 0.49, null, { fg: '#202322' });
    S('킴스클럽', su, -3.39, sv, 2.9, 0.23, null, { fg: '#202322' });
    // The reference has a daylight opening and framed food advertisements.
    // A shallow glazed light well suggests this without inventing an exterior
    // tunnel or cutting another hole through the established building shell.
    B(a + 0.1, -3.8, v0 + 1.25, 1.65, 2.5, 0.1, C.metal, { solid: false });
    B(a + 0.1, -3.7, v0 + 1.18, 1.46, 2.28, 0.035, { tex: 'emit', color: 0xdde3d6 }, { solid: false });
    B(a + 0.1, -3.7, v0 + 1.14, 0.055, 2.28, 0.06, C.metal, { solid: false });
    B(a + 0.1, -2.6, v0 + 1.14, 1.46, 0.055, 0.06, C.metal, { solid: false });
    for (const [j, label] of ['RIMINI', '봉혜자', '솥내음'].entries()) {
      const u = a + j * 0.78;
      B(u, -4.94, sv, 0.65, 0.9, 0.075, C.black, { solid: false });
      B(u, -4.87, sv - 0.05, 0.55, 0.72, 0.018, { tex: 'newcore-food-art', scale: [0.55, 0.72] }, { solid: false });
      S(label, u, -4.16, sv - 0.07, 0.55, 0.13, '#ebe5d5', { fg: '#272c29' });
    }
  });
}

function kimsHall(F, ci) {
  const { K, L, W, B, S, Q, wall, person, cyl } = F;
  const names = ['CHAI797 Plus', 'café MAMAS', 'STARBUCKS', '밀도', '백미당'], span = (L - 8) / names.length;
  names.forEach((name, i) => {
    const u = -L / 2 + 4 + (i + 0.5) * span;
    for (const du of [-span / 2, span / 2]) wall(u + du, 1.2, u + du, 10.3, 0, 4.2, { mat: 0xc7b99f, thick: 0.14 });
    wall(u - span / 2, 10.3, u + span / 2, 10.3, 0, 3.7, { mat: 'glass', thick: 0.08, openings: [{ at: span / 2, w: 2.2, y0: 0, y1: 2.8 }] });
    registerNewcoreSamples(F,name,'1F',0,u,3.04,.95);
    K.zone({ name, floor: '1F', sub: '뉴코아 3관', poly: Q(u - span / 2, 1, u + span / 2, 10.3), y0: 0, y1: 5.8, priority: 2 });
  });
  K.hpoly(C.black, F.p, 5.6, false, [ci.hole]);
  K.detail({ name: '3관 식당가', floor: '1F', poly: F.p, y0: 0, y1: 5.8 }, () => {
    K.hpoly({ tex: 'newcore-polished-stone', gloss: 0.5 }, F.p, 0.012, true, [ci.hole]);
    names.forEach((name, i) => {
      const u = -L / 2 + 4 + (i + 0.5) * span;
      B(u, 3.1, 10.4, span - 0.1, 0.82, 0.2, 0x202523, { solid: false });
      S(name, u, 3.51, 10.55, span - 0.7, i === 0 ? 0.66 : 0.54, null, { rotY: F.angle });
      B(u, 3.93, 10.51, span - 0.35, 0.045, 0.04, { tex: 'emit', color: 0xffe4a8 }, { solid: false });
      for (const du of [-span / 2 + 0.1, span / 2 - 0.1, -1.16, 1.16]) B(u + du, 0, 10.45, 0.085, 3.1, 0.13, C.black);
      B(u, 0, 2.8, span - 1.6, 0.95, 1.2, i === 0 ? 0x5c4f40 : C.wood);
      for (const du of [-span * 0.24, span * 0.24]) table(F, u + du, 0, 6.6, i % 2 === 0);
      S(['차림표', name, '식사 · 음료'], u + 1.9, 1.25, 11.1, 0.8, 1.1, '#d7d0b4', { rotY: F.angle, fg: '#343a32' });
      if (i === 0) {
        // Marble plinths and china shelving behind the photographed black glass.
        for (const du of [-span * 0.3, span * 0.3]) {
          B(u + du, 0, 9.7, 2.15, 0.85, 0.65, { tex: 'marble', color: 0xe0d4bc, gloss: 0.5 });
          for (let yy = 0.95; yy < 2.65; yy += 0.52) {
            B(u + du, yy, 9.7, 2.15, 0.05, 0.55, C.black, { solid: false });
            for (const dd of [-0.65, 0, 0.65]) cyl(u + du + dd, yy + 0.06, 9.7, 0.12, 0.21, 0xd7d6bf);
          }
        }
        for (const du of [-0.97, 0.97]) B(u + du, 1, 10.52, 0.04, 0.52, 0.06, 0xd8ddd7, { solid: false });
        B(u, 0.023, 10, 2.05, 0.015, 1.1, 0x3a3b35, { solid: false });
        B(u, 0.025, 10.57, 2.05, 0.015, 0.08, 0xd6b744, { solid: false });
        for (const du of [2.65, 3.65]) {
          B(u + du, 0, 11.2, 0.7, 0.06, 0.65, C.black, { solid: false });
          B(u + du, 0.06, 11.2, 0.055, 1.15, 0.07, C.black, { solid: false });
          B(u + du, 0.92, 11.2, 0.65, 0.88, 0.07, C.black, { solid: false });
          B(u + du, 0.98, 11.245, 0.56, 0.74, 0.02, { tex: 'newcore-menu-grid', scale: [0.56, 0.74] }, { solid: false });
          S('CHAI797 Plus', u + du, 1.65, 11.27, 0.53, 0.12, '#eee2cf', { rotY: F.angle, fg: '#413c35' });
        }
        S(['영업 안내', '차이797 플러스'], u - 1.7, 1.8, 10.58, 0.75, 0.48, null, { rotY: F.angle });
      }
    });
    for (let u = -L / 2 + 2; u < L / 2 - 1; u += 4) {
      // Stop the beam (and its lamp) short of the stair well, as in 2관.
      const end = u > ci.a - 0.3 && u < ci.b + 3.1 ? ci.v0 - 1.5 : W - 0.25;
      B(u, 5.1, (end + 0.25) / 2, 0.14, 0.22, end - 0.25, C.metal, { solid: false });
      for (const v of [5, 13.6, 21]) if (v <= end) cyl(u, 4.8, v, 0.12, 0.2, { tex: 'emit', color: 0xffecc8 });
    }
    // Long runs along the hall start past the stair well, so nothing crosses the flights.
    const run = (v, y, h, d, mat) => {
      const u0 = v > ci.v0 - 1.6 && v < ci.v1 + 1.6 ? ci.b + 3.1 : -L / 2 + 0.5, u1 = L / 2 - 0.5;
      B((u0 + u1) / 2, y, v, u1 - u0, h, d, mat, { solid: false });
    };
    const inWell = u => u > ci.a - 0.5 && u < ci.b + 3.2;
    run(13.8, 4.95, 0.26, 0.45, 0x5a6060);
    // Dense wire-mesh trays and lower spot tracks distinguish the indoor arcade.
    for (let u = -L / 2 + 2; u < L / 2 - 1; u += 0.5) if (!inWell(u)) B(u, 4.65, 13.1, 0.022, 0.025, 4.6, 0x424741, { solid: false });
    for (let v = 10.9; v < 15.4; v += 0.4) run(v, 4.65, 0.025, 0.025, 0x424741);
    for (let u = -L / 2 + 3; u < L / 2 - 2; u += 2.4) {
      if (inWell(u) && 11.8 > ci.v0 - 1.6) continue;
      B(u, 4.28, 11.8, 0.045, 0.38, 0.045, C.black, { solid: false });
      cyl(u, 4.12, 11.8, 0.12, 0.24, C.black);
      cyl(u, 4.10, 11.8, 0.095, 0.03, { tex: 'emit', color: 0xfff0d2 });
    }
    for (const v of [8, 14.8]) run(v, 5.25, 0.14, 0.14, 0x262b2a);
    S(['↑  2관', '여성전용 주차타워'], -8, 3.15, 13.65, 3.5, 0.5, '#dde7e5', { rotY: F.angle + Math.PI / 2, fg: '#253f4b', twoSided: true });
    // Official 3관 1F is dining. The exterior KIM'S CLUB awning is real,
    // but it does not substantiate the former invented produce islands here.
    S(['3관 식당가', '차이797 · 카페 마마스 · 스타벅스', '밀도 · 백미당 · 버거킹'], 7, 3.1, W - 1, 10, 1, '#2e3c33');
    person(3, 0, 13.5, { shirt: 0x405b61 }); person(14, 0, 23.2, { shirt: 0x8b7265 });
    for (const [u, v, shirt] of [[-7, 14.1, 0x424b58], [-4, 12.9, 0xb9ad93], [2, 14.7, 0x787056], [9, 13.6, 0x564b4b]]) person(u, 0, v, { shirt });
  });
}
// The operator publishes the upper-floor diagrams without north arrows.
// The two rows preserve selected left-to-right tenant groupings. The existing
// stairs and lift set the usable width of the return aisle on the rear side.
const upperBays = {
  1: {
    '2F': [['우리은행|lounge', '이헌영', '모라도', '애니바디'], ['파올라', '이상봉', '마담포라']],
    '3F': [['캘리클럽|kids', '뉴발란스 키즈', '베네통 키즈', '해피랜드 하우스|kids'], ['신디키즈', '탑텐키즈', '스파오 키즈']],
    '4F': [['침구류|lounge', '키즈|kids', '홈데코|homeware', '주방용품|homeware'], ['수납|homeware', '가전|homeware', '갤러리 가구|lounge']],
    '5F': [['문화센터|lounge', '애슐리퀸즈|dining', '옥소반|dining'], ['LOUNGE·E|lounge', '유천냉면|dining']],
  },
  2: {
    '2F': [['잇미샤', 'JJ지고트', '베네통'], ['보브', '시슬리', '톰보이']],
    '3F': [['요하넥스', '모조에스핀', '미샤'], ['보티첼리', '오브제', '앤클라인']],
    '4F': [['뉴발란스', '스케쳐스', '게스진'], ['아디다스', 'NBA', '지오다노']],
    '5F': [['볼빅|golf', '루이까스텔|golf', '파크랜드'], [['아디다스골프|golf','AK 골프|golf'], '로가디스', '닥스/마에스트로']],
  },
};

function fixture(F, kind, u, y, v, reversed) {
  const model = upperFixtures[kind], dir = reversed ? -1 : 1;
  const points = model.mm.map(([dx, dy, dz]) => {
    const [x, z] = F.P(u + dir * dx / 1000, v + dir * dz / 1000);
    return [x, y + dy / 1000, z];
  });
  const a = new F.K.THREE.Vector3(), b = a.clone(), c = a.clone();
  for (const [material, first, second, third, fourth = third] of model.faces) {
    const p = [points[first], points[second], points[third], points[fourth]];
    a.fromArray(p[0]); b.fromArray(p[1]).sub(a); c.fromArray(p[2]).sub(a);
    F.K.quad(model.colors[material], p, b.cross(c).normalize().toArray());
  }
  // The open frame and thin furniture meshes share one collision footprint.
  const size = { buffet:[3.67,1], dining: [1.83, 1.8], lounge: [1.93, 1.25], golf: [2.25, 1.05],
    rail: [2.34, .72], homeware: [2.25, .78], kids: [2.1, 1], folds: [2.44, 1.13],
    forms: [1.90, .86], junior: [2.10, .81], trainers: [2.12, .88], stockrail: [2.81, 1.08] }[kind];
  F.B(u, y, v, size[0], kind === 'kids' ? .53 : .74, size[1], C.wood,
    { skip: ['top', 'bottom', 'n', 's', 'e', 'w'] });
}

function backWallDisplay(F, kind, u, y, v, width, inward) {
  const { B } = F, solid = { solid: false };
  const finish = kind === 'golf' ? 0x415044 : 0x896e53;
  B(u, y, v + inward * .46, width, .42, .8, finish);
  if (kind === 'dining' || kind === 'lounge') {
    // Timber banquette, horizontal welt, brass sconces and pendant shades.
    B(u, y + .43, v + inward * .48, width - .12, .15, .70, 0x8e7165, solid);
    B(u, y + .52, v + inward * .17, width - .12, .65, .18, 0x91766a, solid);
    for (let x = -.44 * width; x <= .44 * width; x += .44) {
      B(u + x, y + 1.18, v + inward * .08, .065, 1.30, .13, 0xb99973, solid);
    }
    for (const x of [-.26 * width, .26 * width]) {
      F.cyl(u + x, y + 2.98, v + inward * 1.1, .018, .71, 0x4a433d, 6);
      F.cyl(u + x, y + 2.79, v + inward * 1.1, .27, .21, 0xa98855, 12);
      F.cyl(u + x, y + 2.78, v + inward * 1.1, .23, .025, {tex:'emit', color:0xffe2a4}, 12);
    }
    return;
  }
  const palette = kind === 'kids' ? [0xcea392,0x9db3a5,0xc2b177] :
    kind === 'golf' ? [0x404f47,0xe2ded0,0x9c856c] : [0x625b57,0xeee3ca,0x819393];
  // Shallow wall cases keep the floor displays visible from the public aisle.
  const columns = Math.max(3, Math.floor(width / 1.45));
  for (let col = 0; col < columns; col++) {
    const x = u + ((col + .5) / columns - .5) * width;
    for (let row = 0; row < 3; row++) {
      const h = y + .78 + row * .55;
      B(x, h, v + inward * .34, width / columns - .09, .055, .53, 0xb19776, solid);
      if (kind === 'homeware') {
        F.cyl(x, h + .055, v + inward * .38, .17, .23, palette[(col + row) % 3], 8);
      } else {
        for (let stack=0; stack<3; stack++) B(x, h + .055 + stack * .064, v + inward * .39,
          .52 - stack * .022, .058, .32, palette[(col + row + (stack === 2 ? 1 : 0)) % 3], solid);
      }
    }
  }
}

// A camera can see a backed display from its own bay, or through its open
// frontage. Use its full visible width so turning around the edge never pops it.
function upperBayView(F,u,front,depth,width,inset,displayV,halfDisplay,offset=0){
  const [ox,oz]=F.P(u,front);
  const ux=Math.cos(F.angle),uz=-Math.sin(F.angle);
  const target=(displayV-front)*inset;
  return (x,_y,z)=>{
    const dx=x-ox,dz=z-oz;
    const across=dx*ux+dz*uz,along=(-dx*uz+dz*ux)*inset;
    if(along < -depth-.15)return false;
    if(along<=0)return Math.abs(across)<width/2;
    const ratio=along/(along-target);
    return Math.abs(across*(1-ratio)+offset*ratio)-halfDisplay*ratio<width/2-.15;
  };
}

function upperSalesFloor(F, num, floor, top) {
  const { B, S, L, W } = F, y = floor.y, rows = upperBays[num][floor.label];
  const finishes = {
    dining: [0x76604b, 0xd9c7a8], lounge: [0x58635b, 0xcac3aa], homeware: [0x86765c, 0xe3dbcb],
    kids: [0x668e89, 0xefdbbd], golf: [0x506650, 0xb7c4ae], rail: [0x6c6060, 0xe0d0c6],
  };
  const bays = [];
  rows.forEach((row, side) => {
    // Preserve the complete approach to both rear core landings and the elevator.
    const start = side ? -L / 2 + 21 : -L / 2 + 1.4, end = L / 2 - 1.4;
    const width = (end - start) / row.length;
    const inset = side ? -1 : 1, front = W * .5 - inset * 3.25, depth = W * .26;
    // Back-of-house fills the band between the bay backs and the outer wall,
    // so no blank service strip opens behind the shops.
    const rear = front - inset * (depth + .08), edge = side ? W - .1 : .1;
    const u0 = side ? start + .6 : -L / 2 + .1, u1 = L / 2 - .1;
    const band = Math.abs(edge - rear), mid = (rear + edge) / 2;
    B((u0 + u1) / 2, y, mid, u1 - u0, top - y - .1, band, 0xe9e5db);
    // The box only collides at its faces. A full-width wall inside it makes the fill solid throughout.
    F.wall(u0 + band / 2, mid, u1 - band / 2, mid, y, top - .2, { mat: 0xe9e5db, thick: band - .1 });
    const slots=row.flatMap((entry,i)=>{
      const names=Array.isArray(entry)?entry:[entry],span=width/names.length;
      return names.map((raw,j)=>({i,raw,span,u:start+width*i+span*(j+.5)}));
    });
    for (const {i,raw,span,u} of slots) {
      const [label,kind='rail']=raw.split('|');
      const adidasGolf=label==='아디다스골프',akGolf=label==='AK 골프';
      const clothingFinishes = [[0x665758, 0xe4d8cd], [0x48575c, 0xd9e1dc], [0x836347, 0xe7d8b8]];
      const kidsRoom = num === 1 && floor.label === '4F' && label === '키즈';
      const provence = num === 1 && floor.label === '4F' && label === '주방용품';
      const picnic = num === 1 && floor.label === '4F' && label === '홈데코';
      const yucheon = num === 1 && floor.label === '5F' && label === '유천냉면';
      const ashley = num === 1 && floor.label === '5F' && label === '애슐리퀸즈';
      const hotpot = num === 1 && floor.label === '5F' && label === '옥소반';
      const [accent, wall] = (adidasGolf||akGolf) ? [0x252626,0xd5d3cc] : hotpot ? [0x9e4831, 0xc3b5a2] :
        kind === 'rail' ? clothingFinishes[(i + side + num) % 3] : finishes[kind];
      // In the open Modern House department the customer buys at the photographed display.
      // Clothing and restaurant points stay inside their own frontage, across from the central aisle.
      if (provence) shopContact(F, '모던하우스 주방용품', floor.label, u + (span - 1.35) * .27, y, front - inset * (depth * .70 - 1.35));
      else if (picnic || kidsRoom) shopContact(F, '모던하우스 ' + label, floor.label, u, y, front - inset * (depth * .36 - 1.4));
      else if (num === 1 && floor.label === '4F') shopContact(F, '모던하우스 ' + label, floor.label, u, y, front - inset * .75);
      else if (kind === 'rail' || kind === 'golf' || kind === 'dining' || kind === 'kids') {
        shopContact(F, label, floor.label, u, y, front - inset * .75);
      }
      const back = front - inset * depth;
      const bayWidth = span - 1.35;
      B(u, y + .015, front - inset * depth / 2, bayWidth, .018, depth, side ? 0xd8d1c3 : 0xe9dece, { solid:false });
      B(u, y, back, bayWidth, 3.58, .16, wall);
      // Solid side piers fill the 1.35 m between neighbouring bays, so no blank slot opens between shops.
      const pier = (span - bayWidth) / 2;
      B(u - bayWidth / 2 - pier / 2 + .075, y, front - inset * depth / 2, pier + .15, 3.58, depth, wall);
      B(u + bayWidth / 2 + pier / 2, y, front - inset * depth / 2, pier, 3.58, depth, wall);
      for (const sign of [-1, 1]) B(u + sign * (bayWidth / 2 - .25), y, front, .31, 3.12, .32, accent);
      if(yucheon){
        // Retain the department fascia either side of the photographed open restaurant portal.
        const wing=(bayWidth-8.05)/2;
        for(const direction of [-1,1])B(u+direction*(4.025+wing/2),y+2.99,front,wing,.58,.41,accent);
        yucheonDining(F,u,y+.034,front,upperBayView(F,u,front,depth,bayWidth,inset,front+3,4.05));
      }else if(ashley){
        const wing=(bayWidth-6.41)/2;
        for(const dir of [-1,1])B(u+dir*(3.205+wing/2),y+2.99,front,wing,.58,.41,accent);
        ashleyEntrance(F,u,y+.034,front,upperBayView(F,u,front,depth,bayWidth,inset,front-.25,3.22));
      }else if(hotpot){
        const wing=(bayWidth-7.8)/2;
        for(const direction of [-1,1])B(u+direction*(3.9+wing/2),y+2.99,front,wing,.58,.41,accent);
        oksobanReception(F,u,y+.034,front,depth,bayWidth);
      }else B(u, y + 2.99, front, bayWidth, .58, .41, accent);
      if (kidsRoom) {
        // This photographed bedding department shares the open Modern House sales floor.
        const items=[['arches',0,back+inset*.64,3.52],['pillows',0,front-inset*depth*.36,1.72],
          ['gifts',-2.8,front-inset*depth*.59,1.24]];
        for(const [key,off,position,half] of items) {
          registerKidsFixture(F,key,u+off,y+.034,position,upperBayView(F,u,front,depth,bayWidth,inset,position,half,off));
        }
      }
      if (picnic) {
        const displayV=front-inset*depth*.36;
        registerPicnicRack(F,u,y+.034,displayV,upperBayView(F,u,front,depth,bayWidth,inset,displayV,1.26));
      }
      if (provence) {
        const displayV=front-inset*depth*.36;
        registerProvence(F,u,y+.034,displayV,upperBayView(F,u,front,depth,bayWidth,inset,displayV,1.83));
        const sideOffset=bayWidth*.27,shelfV=front-inset*depth*.70;
        registerCatTable(F,u+sideOffset,y+.034,shelfV,upperBayView(F,u,front,depth,bayWidth,inset,shelfV,1.125,sideOffset));
      }
      if(num===1&&floor.label==='5F'&&label==='애슐리퀸즈')registerAshleyDessert(F,u,y+.034,front,depth,bayWidth,
        (v,half,offset)=>upperBayView(F,u,front,depth,bayWidth,inset,v,half,offset));
      if (hotpot) registerOksobanTable(F, u, y + .034, front - inset * depth * .36);
      if(akGolf)akGolfSalesFloor(F,u,y+.034,front,depth,bayWidth,
        upperBayView(F,u,front,depth,bayWidth,inset,front+4.6,2.72));
      if(adidasGolf) registerGolf(F,u,y+.034,front,depth,bayWidth,
        (position,half,offset)=>upperBayView(F,u,front,depth,bayWidth,inset,position,half,offset));
      bays.push({u, front, back, depth, inset, bayWidth, kind, label, side, i, hotpot, ashley, provence, picnic, kidsRoom, adidasGolf, akGolf});
    }
  });
  for (const off of [-1,1]) B(0, y + .017, W / 2 + off * 2.76, L - 3, .012, .085, 0xac987a, {solid:false});
  return () => {
    for (const {u, front, back, depth, inset, bayWidth, kind, label, side, i, hotpot, ashley, provence, picnic, kidsRoom, adidasGolf, akGolf} of bays) {
      if(num===1&&floor.label==='5F'&&label==='유천냉면')continue;
      if(akGolf){
        S(label,u,y+3.28,front+inset*.22,Math.min(7,bayWidth-.8),.43,null,{rotY:F.angle+Math.PI,fg:'#fff9ef'});
        continue;
      }
      if(!hotpot&&!ashley)B(u, y + 2.96, front + inset * .18, bayWidth - .45, .035, .10, { tex:'emit', color:0xffefd1 }, {solid:false});
      if(adidasGolf){
        for(const d of [2.10,5.74,8.73]) B(u,y+3.48,front+d,2.65,.052,.095,{tex:'emit',color:0xfff4df},{solid:false});
        continue;
      }
      if(!hotpot&&!ashley)S(label, u, y + 3.28, front + inset * .22, Math.min(7, bayWidth - .8), .43, null,
        {rotY: F.angle + (side ? Math.PI : 0), fg:'#fff9ef'});
      // Light-washed backboards and a suspended rail give long stores readable depth.
      for (const t of [-.32, 0, .32]) {
        if(!ashley)B(u + t * bayWidth, y + .45, back + inset * .11, bayWidth * .28, 2.48, .085, i % 2 ? 0xefe9da : 0xd9ccbb, {solid:false});
        B(u + t * bayWidth, y + 3.42, front - inset * depth * .49, 1.25, .055, .21, {tex:'emit', color:0xffedcf}, {solid:false});
      }
      if(kidsRoom)continue;
      const apparel = kind === 'rail' || kind === 'golf';
      const childrenswear = num === 1 && floor.label === '3F';
      const sportswear = num === 2 && floor.label === '4F';
      const frontDisplay = childrenswear ? 'junior' : sportswear ? 'trainers' : 'forms';
      for (const dx of [-.27, .27]) {
        const center = u + dx * bayWidth;
        if (apparel && (i % 2 ? dx > 0 : dx < 0)) {
          // One wall mixes hanging stock with a framed fitting mirror.
          fixture(F, 'rail', center - 1.02, y + .034, back + inset * .7, side);
          B(center + 1.16, y + .25, back + inset * .24, 1.35, 2.38, .13, 0x695a46, {solid:false});
          B(center + 1.16, y + .34, back + inset * .32, 1.18, 2.19, .035, 0xb5c3be, {solid:false});
        } else if(!ashley){
          backWallDisplay(F, kind, center, y + .034, back + inset * .16, bayWidth * .40, inset);
        }
      }
      if (apparel) {
        // Stock islands flank a clear line from the threshold to the back wall.
        // The operator's guides identify the sales category. This furniture layout is approximate.
        const handed = i % 2 ? -1 : 1;
        const stock = kind === 'golf' ? 'golf' : 'rail';
        const sideWall = u - bayWidth / 2, wallCenter = front - inset * depth * .52;
        const wallFinish = childrenswear ? 0xafbfaf : sportswear ? 0x495b63 : i % 2 ? 0x896f59 : 0x667472;
        const trim = {solid:false};
        // A display wall follows the side partition and leaves the centre aisle open.
        B(sideWall + .13, y + .2, wallCenter, .11, 2.55, depth * .66, wallFinish, trim);
        for (let k = -3; k <= 3; k++) {
          B(sideWall + .21, y + .23, wallCenter + k * depth * .092, .08, 2.48, .045, 0xb5a88c, trim);
        }
        for (const h of [.77, 1.43]) {
          B(sideWall + .28, y + h, wallCenter, .42, .055, depth * .58, 0xc5ae8e, trim);
          for (let k = -2; k <= 2; k++) {
            const v = wallCenter + k * depth * .112;
            for (let layer = 0; layer < 3; layer++) B(sideWall + .30, y + h + .055 + layer * .062, v,
              .32, .057, .45 - layer * .018, [0xe6d9bf, 0x606e75, 0x9c7860][(k + i + 2) % 3], trim);
          }
        }
        S(label, u, y + 2.48, back + inset * .22, Math.min(4.2, bayWidth * .37), .46, null,
          {rotY:F.angle + (side ? Math.PI : 0), fg:'#3c4544'});
        fixture(F, frontDisplay, u - handed * bayWidth * .28, y + .034, front - inset * depth * .24, side);
        fixture(F, stock, u + handed * bayWidth * .24, y + .034, front - inset * depth * .32, !side);
        fixture(F, 'folds', u - handed * bayWidth * .22, y + .034, front - inset * depth * .64, side);
        fixture(F, 'stockrail', u + handed * bayWidth * .27, y + .034, front - inset * depth * .72, !side);
        fixture(F, 'stockrail', u - handed * bayWidth * .39, y + .034, front - inset * depth * .48, side);
        continue;
      }
      if (kind === 'kids') fixture(F, 'junior', u - bayWidth * .25, y + .034, front - inset * depth * .68, side);
      if (kind === 'dining') {
        fixture(F, kind, u - bayWidth * .28, y + .034, front - inset * depth * .46, side);
        F.person(u - bayWidth * .28 - 1.65, y + .034, front - inset * depth * .46, {shirt:0xd9c4a6});
      }
      if (!ashley && !hotpot && !provence && !picnic) fixture(F, kind, u, y + .034, front - inset * depth * .36, !side);
      if (kind === 'dining' || (kind === 'homeware' && !provence)) {
        fixture(F, kind, u + bayWidth * .27, y + .034, front - inset * depth * .70, side);
      }
    }
  };
}

function parkingBlock(F) {
  const { K, L, W, B, S, P } = F;
  // OSM tags confirm parking, but deck count/height is an aerial estimate.
  const floors = [0, 3.2, 6.4, 9.6].map((y, i) => ({ label: (i + 1) + 'F', y, name: '주차장' }));
  core(F, floors, '뉴코아 주차동', 12.8, 0, { floor: 'parking', under: 'concrete' });
  for (const f of floors) {
    const [x, z] = P(0, 0);
    K.polyWalls(F.p, f.y + 0.15, f.y + 1, { mat: 0xdedbd1, thick: 0.18, openings: f.y === 0 ? [{ x, z, w: 8, y0: 0, y1: 2.7 }] : [] });
    for (let u = -L / 2 + 1; u < L / 2; u += 5.7) for (const v of [0.5, W - 0.5]) B(u, f.y, v, 0.55, 3.2, 0.55, 'newcore-limestone');
    for (let v = 3; v < W - 2; v += 2.6) B(L / 2 - 3.6, f.y + 0.02, v, 5, 0.015, 0.1, 0xf4f0da, { solid: false });
    S(f.label + ' 주차장', 0, f.y + 2.6, -0.05, 6, 0.6, '#3d5661');
  }
  S('P  뉴코아 주차장', 0, 12, -0.18, 10, 1.1, '#365c7f');
  K.detail({ name: '주차동 차량', floor: '1F', poly: F.p, y0: 0, y1: 12.8 }, () => {
    for (const f of floors) for (const v of [8, 16, 24]) {
      const [x, z] = P(L / 2 - 4.2, v); K.vehicle({ x, y: f.y, z, rotY: F.angle + Math.PI / 2, color: v % 3 ? 0xd8d8ce : 0x46505d });
    }
  });
}
function streetObjects(K, F) {
  // Roadview03 locates the shelter by the south corner tower, on the kerb
  // side. The OSM stop point was previously mistaken for its physical centre.
  // Keep the entire shelter, bench and boards together when relocating it.
  const { angle } = F, [x, z] = F.P(31.5, -7.4), c = Math.cos(angle), s = Math.sin(angle);
  const B = (u, y, v, w, h, d, mat, extra = {}) => K.box({ x: x + c * u + s * v, y, z: z - s * u + c * v, w, h, d, rotY: angle, mat, ...extra });
  B(0, 2.68, 0, 7.4, 0.18, 2, C.black, { solid: false }); B(0, 0.1, 0.85, 7.1, 2.45, 0.06, 'glass');
  for (const u of [-3.5, 0, 3.5]) B(u, 0, 0.85, 0.08, 2.68, 0.1, C.black);
  B(0, 0.43, 0.45, 4.2, 0.08, 0.5, 0x8a8069); B(-3.35, 0.1, 0, 0.22, 2.45, 1.55, C.black);
  K.sign(['뉴코아아울렛', '버스 정류장'], { x: x - c * 3.5 - s * 0.8, y: 2.1, z: z + s * 3.5 - c * 0.8, w: 1.05, h: 0.65, rotY: angle + Math.PI, bg: '#2d688a', fg: '#ffffff' });
  K.sign(['노선 안내', '도착 정보'], { x: x - c * 3.35 - s * 0.82, y: 1.18, z: z + s * 3.35 - c * 0.82, w: 0.9, h: 0.86, rotY: angle + Math.PI, bg: '#dddccf', fg: '#303e43' });
  K.detail({ name: '2관 정류장 대기·보행', floor: '1F', poly: F.Q(24, -10, 38, -3), y0: 0, y1: 3 }, () => {
    for (const [u, v, sit, shirt, rot] of [
      [1, .45, true, 0x717b69, angle + Math.PI], [-2, -2, false, 0x373f42, angle + Math.PI],
      [-.2, .45, true, 0xb4a292, angle + Math.PI], [-1.3, .45, true, 0x343a42, angle + Math.PI],
      [2.7, -1, false, 0x292d35, angle - .5], [-4.5, -.6, false, 0xd1c9ba, angle + 1.1],
      [3.6, 2.8, false, 0x454c56, angle + Math.PI / 2],
    ]) K.person(x + c * u + s * v, 0, z - s * u + c * v, { sit, shirt, pants: 0x33373d, rotY: rot, h: 1.64 + Math.abs(u) % .17 });
  });
  // Roadview01: one bicycle locked beside the railing, with a kerb drain.
  parkedBicycle(F, 15.2, -9.08);
  F.B(13.6, .035, -9.1, .82, .025, .38, 0x363d3b, { solid: false });
  for (let u = 13.24; u < 14; u += .09) F.B(u, .062, -9.1, .025, .008, .35, 0x838a83, { solid: false });
  const bx = 206.06, bz = -569.92;
  K.sign(['따릉이 2523', '뉴코아 킴스클럽 앞'], { x: bx, y: 2.1, z: bz, w: 2.3, h: 0.75, rotY: angle + Math.PI, bg: '#31866e', fg: '#ffffff', twoSided: true });
  K.cyl({ x: bx, y: 0, z: bz, r: 0.05, h: 1.75, mat: C.metal, seg: 8 });
  for (let i = 0; i < 8; i++) {
    const xx = bx + c * (i - 3.5) * 0.9, zz = bz - s * (i - 3.5) * 0.9;
    K.box({ x: xx, y: 0, z: zz, w: 0.12, h: 0.65, d: 0.12, mat: 0x97b7a5 });
    const p = (t, y) => [xx + s * t, y, zz + c * t], normal = [c, 0, -s];
    for (const t of [-0.58, 0.58]) for (let j = 0; j < 16; j++) {
      const a = j * Math.PI / 8, b = (j + 1) * Math.PI / 8, r = 0.32;
      K.quad(C.black, [p(t + Math.cos(a) * r, 0.35 + Math.sin(a) * r), p(t + Math.cos(b) * r, 0.35 + Math.sin(b) * r), p(t + Math.cos(b) * (r - 0.045), 0.35 + Math.sin(b) * (r - 0.045)), p(t + Math.cos(a) * (r - 0.045), 0.35 + Math.sin(a) * (r - 0.045))], normal);
    }
    const edge = (a, b) => K.quad(0x75b692, [p(a[0], a[1]), p(b[0], b[1]), p(b[0], b[1] + 0.045), p(a[0], a[1] + 0.045)], normal);
    for (const [a, b] of [[[-0.58, 0.35], [0, 0.32]], [[0, 0.32], [-0.2, 0.85]], [[-0.2, 0.85], [-0.58, 0.35]], [[-0.2, 0.85], [0.42, 0.88]], [[0.42, 0.88], [0, 0.32]], [[0.42, 0.88], [0.58, 0.35]]]) edge(a, b);
    const sp = p(-0.2, 0.85), hp = p(0.42, 1);
    K.box({ x: sp[0], y: sp[1], z: sp[2], w: 0.26, h: 0.05, d: 0.18, mat: C.black, solid: false });
    K.box({ x: hp[0], y: hp[1], z: hp[2], w: 0.45, h: 0.04, d: 0.05, rotY: angle, mat: C.metal, solid: false });
  }
}
function parkedBicycle(F, u, v) {
  const normal = [Math.sin(F.angle + Math.PI), 0, Math.cos(F.angle + Math.PI)];
  const p = (t, y) => { const [x, z] = F.P(u + t, v); return [x, y, z]; };
  const face = (mat, q) => { F.K.quad(mat, q, normal); F.K.quad(mat, [...q].reverse(), normal.map(n => -n)); };
  for (const t of [-.59, .59]) for (let j = 0; j < 20; j++) {
    const a = j * Math.PI / 10, b = (j + 1) * Math.PI / 10;
    face(0x202625, [p(t + Math.cos(a) * .32, .35 + Math.sin(a) * .32), p(t + Math.cos(b) * .32, .35 + Math.sin(b) * .32), p(t + Math.cos(b) * .28, .35 + Math.sin(b) * .28), p(t + Math.cos(a) * .28, .35 + Math.sin(a) * .28)]);
    if (j % 2 === 0) face(0x8e9792, [p(t, .35), p(t + .012, .35), p(t + Math.cos(a) * .28, .35 + Math.sin(a) * .28), p(t + Math.cos(a) * .28 - .012, .35 + Math.sin(a) * .28)]);
  }
  for (const [a, b] of [[[-.59, .35], [0, .34]], [[0, .34], [-.16, .83]], [[-.16, .83], [-.59, .35]], [[-.16, .83], [.4, .88]], [[.4, .88], [0, .34]], [[.4, .88], [.59, .35]]]) face(0x5f6f67, [p(...a), p(...b), p(b[0], b[1] + .035), p(a[0], a[1] + .035)]);
  F.B(u - .16, .86, v, .26, .05, .17, C.black, { solid: false });
  F.B(u + .4, .9, v, .035, .14, .035, C.metal, { solid: false });
  F.B(u + .4, 1.03, v, .06, .035, .43, C.metal, { solid: false });
  F.B(u + .2, .65, v + .18, .035, .035, .5, C.black, { solid: false });
}

export function build(K) {
  textures(K);
  const one = frame(K, 413372929), two = frame(K, 413372930), park = frame(K, 413372931), three = frame(K, 443718139);
  const labels1 = ['킴스 푸드 스트리트 · 킴스클럽', '아웃도어 · 화장품 · 우리은행', '여성 · 마담 · 란제리', '아동 · 유아휴게실', '모던하우스', '전문식당가 · 문화센터 · VIP라운지'];
  const labels2 = ['킴스클럽 · 델리', '수입명품 · 패션잡화', '컨템포러리 · 영캐주얼', '여성', '스포츠 · 캐주얼', '남성 · 골프'];
  const ys = [K.LEVELS.B1, 0, 5, 9.8, 14.2, 18.6], roof = 23;
  for (const [F, num, labels] of [[one, 1, labels1], [two, 2, labels2]]) {
    const floors = ys.map((y, i) => ({ label: i ? i + 'F' : 'B1', y, name: labels[i] }));
    const ci = core(F, floors, '뉴코아아울렛 ' + num + '관', roof, num);
    streetFront(F, num, roof);
    const [bx, bz] = F.P(num === 1 ? -F.L / 2 : F.L / 2, num === 1 ? 14.7 : 18);
    K.polyWalls(F.p, K.LEVELS.B1, 0, { mat: 0xc8c3b9, inner: 0xe1d8c7, thick: 0.25,
      openings: [{ x: bx, z: bz, w: 5.6, y0: K.LEVELS.B1, y1: K.LEVELS.B1 + 3.35 }] });
    retail(F, num);
    if (num === 1) {
      foodRoom(F, ci); southEnd(F, roof);
      // All existing street doors feed this clear 1F aisle and the adjacent
      // stair/lift lobby. No direct Gotomall or subway tunnel is inferred.
      for (const u of [-20, 8, 33]) F.S(['←  계단 · 엘리베이터', 'B1  킴스 푸드 스트리트'], u, 3.1, 15.3, 4.5, 0.7, '#353b37', { rotY: F.angle });
      F.S(['B1  킴스 푸드 스트리트', '계단 · 엘리베이터'], ci.b + 4, 2.8, F.W - 5.8, 4.1, 0.8, '#353b37');
    } else market(F, ci);
    // Public upper sales floors are furnished when the player approaches.
    for (let i = 2; i < floors.length; i++) {
      const floor = floors[i];
      const [x, z] = F.P(0, F.W / 2 - 1.7);
      K.spawn({name: num + '관 ' + floor.label + ' · ' + floor.name, x, z, y: floor.y, yaw: F.angle + Math.PI / 2});
      const furnish = upperSalesFloor(F, num, floor, floors[i + 1]?.y ?? roof);
      K.detail({ name: num + '관 ' + floors[i].label, floor: floors[i].label, poly: F.p, y0: floors[i].y, y1: floors[i].y + 4.5 }, () => {
        furnish();
        for (let u = -F.L / 2 + 5; u < F.L / 2 - 3; u += 8) for (const v of [7, F.W / 2]) F.B(u, floors[i].y + 3.8, v, 2.4, 0.07, 0.45, { tex: 'emit', color: 0xffedc5 }, { solid: false });
        // Photo08's 5F guide confirms Ashley; PizzaMall is B1 (also official).
        if (num === 1 && floors[i].label === '5F') F.S(['5F 전문식당가', '애슐리 퀸즈'], ci.b + 10, floors[i].y + 2.3, F.W - 6, 4.1, 0.9, '#353b37');
      });
    }
  }
  basementLink(one, two);
  parkingBlock(park);
  const tc = core(three, [{ label: '1F', y: 0, name: '식당가 · 카페' }, { label: '옥상', y: 10.8, name: '옥상 주차장' }], '뉴코아 3관', 10.8, 3);
  streetFront(three, 3, 10.8); kimsHall(three, tc);
  K.polyWalls(three.p, 10.8, 11.65, { mat: C.cream, thick: 0.2 });
  for (let u = -3; u < three.L / 2 - 3; u += 2.6) three.B(u, 10.82, 20, 0.1, 0.015, 5, 0xf4f1db, { solid: false });
  streetObjects(K, two);
  const spawn = (F, name, u, y, v, yaw = F.angle + Math.PI) => { const [x, z] = F.P(u, v); K.spawn({ name, x, y, z, yaw }); };
  spawn(one, '뉴코아 1관 정문', 12, 0, -5.8);
  spawn(one, '뉴코아 1관 화장품·아웃도어', 4, 0, 16.5, one.angle);
  spawn(one, '킴스 푸드 스트리트', -20, K.LEVELS.B1, 15, one.angle - Math.PI / 2);
  spawn(one, '솥내음 앞', 12, K.LEVELS.B1, 22, one.angle);
  spawn(two, '뉴코아 2관 DESIGNERS', -10, 0, -7);
  spawn(two, '뉴코아 2관 킴스클럽', -8, K.LEVELS.B1, 17.8, two.angle - Math.PI / 2);
  spawn(three, '뉴코아 3관 식당가', 2, 0, -5.8);
  spawn(three, '차이797 앞 복도', -20.41, 0, 13.6, three.angle + Math.PI);
  K.spawn({ name: '뉴코아 로드뷰 정면', x: 257, y: 0.15, z: -474, yaw: 113 * Math.PI / 180 });
  K.spawn({ name: '잠원로 신반포자이 방향', x: 257, y: 0.15, z: -474, yaw: 293 * Math.PI / 180 });
  K.spawn({ name: '뉴코아 킴스클럽 앞 따릉이', x: 209.8, y: 0, z: -570, yaw: 113 * Math.PI / 180 });
}

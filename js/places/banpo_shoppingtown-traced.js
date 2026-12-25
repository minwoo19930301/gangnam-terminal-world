// 반포쇼핑타운: interiors traced from the 2025–26 visitor photographs
// (refs/interior/bp_inside, listed in data/research/banpo_shoppingtown.json):
// the B1 restaurants and bars, 짱솔학원's entrance and a plain classroom.
// These two functions are carried over from the earlier model, where the
// review judged them good; the rooms around them are new. They draw in block
// coordinates through the small adapter at the bottom of this file.
//
// What the photos fix is each room's palette, fittings and signs. Table counts,
// exact positions and every unphotographed restaurant are estimates.
import { loadArchitecture, placeArchitecture } from '../../assets/models/interior-architecture/model.js';

const damunCooler = await loadArchitecture('../neighborhood-shops/damun-cooler.glb');
const PI = Math.PI;

export function tracedRestaurant(K, C) {
  const { n, y, ceiling, a, q, va, vb, side, name, serial, angle, P, box, sign, person, seat } = C;
  const mid = (a + q) / 2, width = q - a;
  const front = C.atCorridor ?? (side > 0 ? va : vb), depth = side > 0 ? vb - front : front - va, V = d => front + side * d;
  const outRot = angle + (side > 0 ? Math.PI : 0);
  const B = (u, yy, d, w, h, thick, mat, extra = {}) => box(u, yy, V(d), w, h, thick, mat, extra);
  const S = (txt, u, yy, d, w, h, bg, extra = {}) => sign(txt, u, yy, V(d), w, h, bg, { rotY: outRot, ...extra });
  const cyl = (u, yy, d, r, h, mat, seg = 12) => {
    const [x, z] = P(u, V(d)); K.cyl({ x, y: yy, z, r, h, mat, seg, solid: false });
  };
  const damun = /담은/.test(name), fish = /동해/.test(name), galbi = /반포갈비/.test(name);
  const beef = /우고집/.test(name), ilbon = /일번지/.test(name), arisu = /아리수/.test(name);
  const heart = /하트타임/.test(name), hof = /숙이네|하얀집|하림|5092|치킨/.test(name);
  const kimbap = /충무/.test(name), umaru = /우마루|友마루/.test(name);
  const darkBar = /주점|호프|포차|유메|범주당|하시무|싼타페|블루/.test(name) || serial % 7 === 6;
  const wood = { tex: 'wood', color: damun ? 0x956843 : arisu ? 0x715039 : 0x9f744d };
  const round = beef || hof || heart, seatColor = hof ? 0xa62f32 : ilbon ? 0xc78d3e : 0x453e37;
  // Photo22/06/32: stone floors are distinct from the timber-floored bars.
  // Finish overlays do not change the existing walkable slab or room boundary.
  if (beef || fish || hof || ilbon) {
    K.texture('banpo-restaurant-stone', 256, 256, (g, w, h) => {
      g.fillStyle = '#b8b6af'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 650; i++) {
        const x = (i * 73 + i * i * 3) % w, z = (i * 47 + i * i * 7) % h;
        g.fillStyle = i % 3 ? 'rgba(248,246,235,0.13)' : 'rgba(78,81,77,0.10)';
        g.fillRect(x, z, 2 + i % 9, 1 + i % 5);
      }
      g.strokeStyle = '#999b94'; g.lineWidth = 1;
      g.strokeRect(0.5, 0.5, w - 1, h - 1);
    }, [0.6, 0.6]);
    B(mid, y + 0.014, depth / 2, width - 0.12, 0.008, depth - 0.14,
      { tex: 'banpo-restaurant-stone', color: beef ? 0xb3b6b3 : hof ? 0xe5d7bb : 0xd3cec0 }, { solid: false });
  }
  if (beef || arisu) {
    // Black exposed soffit in 우고집; charcoal tray ceiling in 아리수.
    B(mid, ceiling - 0.038, depth / 2, width - 0.08, 0.022, depth - 0.08, beef ? 0x202321 : 0x625f59, { solid: false });
    for (let d = 0.8; d < depth - 0.2; d += 1.55) {
      B(mid, ceiling - 0.16, d, width - 0.1, 0.12, 0.10, beef ? 0x282b29 : 0x8b8982, { solid: false });
      B(mid, ceiling - 0.19, d + 0.19, width - 0.4, 0.025, 0.025, 0x343a37, { solid: false });
      for (const u of [a + 0.55, q - 0.55]) {
        B(u, ceiling - 0.28, d + 0.19, 0.065, 0.10, 0.065, 0x222a26, { solid: false });
        cyl(u, ceiling - 0.30, d + 0.19, 0.052, 0.025, { tex: 'emit', color: 0xffe4b8 }, 10);
      }
    }
    B(mid, ceiling - 0.14, Math.max(1.4, depth * 0.58), 0.78, 0.13, 0.78, 0xc9c9bc, { solid: false });
    for (let k = 0; k < 9; k++) B(mid - 0.28 + k * 0.07, ceiling - 0.15, Math.max(1.4, depth * 0.58), 0.02, 0.015, 0.54, 0x5f6560, { solid: false });
  }
  // Rear wall treatments and low timber wainscot reproduce the room's palette.
  B(mid, y + 0.05, depth - 0.06, width - 0.12, 2.3, 0.055,
    beef ? 0x77766e : damun ? 0xa9ada4 : galbi || hof ? wood : 0xe9e4d8, { solid: false });
  B(mid, y + 0.04, depth - 0.10, width - 0.15, damun ? 0.9 : 0.72, 0.04,
    beef ? { tex: 'darkstone', color: 0x8a8c87 } : wood, { solid: false });
  for (const u of [a + 0.05, q - 0.05]) {
    B(u, y + 0.05, depth / 2, 0.05, beef ? 0.91 : 0.76, depth - 0.1,
      beef ? { tex: 'darkstone', color: 0x9ca09b } : wood, { solid: false });
    if (beef || damun) B(u, y + (beef ? 0.97 : 0.83), depth / 2, 0.055, ceiling - y - 1.02, depth - 0.1,
      { tex: 'concrete', color: beef ? 0x93958c : 0xc0c5ba }, { solid: false });
  }
  if (heart) {
    // Two visitor photos show blue ceiling rectangles, warm hanging bulbs, and
    // densely marked walls. Recreate the material, not anyone's handwriting.
    K.texture('hearttime-visitor-wall', 384, 192, (g,w,h) => {
      g.fillStyle = '#a69b88'; g.fillRect(0,0,w,h);
      for (let i=0;i<510;i++) {
        g.fillStyle = i % 3 ? '#aea28d' : '#908674';
        g.fillRect(i*59%w,i*79%h,1+i%4,1+i%3);
      }
      for (let i=0;i<120;i++) {
        const x=13+(i*117+i*i*3)%(w-48), z=8+(i*43+i*i)%(h-22);
        const ink=['#403c3a','#5b4245','#504b67','#686055','#765f50'];
        g.strokeStyle=ink[i%ink.length]; g.lineWidth=.6+(i%4)*.27;
        g.beginPath(); g.moveTo(x,z);
        for(let j=1;j<7;j++)g.lineTo(x+j*(1.25+i%4*.38),z+Math.sin(j*3.25+i)*3.8+j*(i%3-1)*.27);
        g.stroke();
        if(i%9===0){
          g.beginPath();g.arc(x+2,z+2,3+i%4,0,Math.PI*2);g.stroke();
        }
      }
    },[2.4,1.14]);
    // Texture extends only between existing jamb, side wall and service counter.
    const noteMat={tex:'hearttime-visitor-wall',color:0xe3d8c4};
    const top=Math.min(1.37,ceiling-y-.94);
    B(mid,y+.92,depth-.102,width-.22,top,.022,noteMat,{solid:false});
    for(const u of [a+.09,q-.09])B(u,y+.78,depth*.53,.021,top,depth*.76,noteMat,{solid:false});
    const ceilingY=ceiling-.145,lit={tex:'emit',color:0x4276fa};
    for(const d of [depth*.31,depth*.68]){
      const run=Math.min(1.24,depth*.24), span=Math.min(1.62,width-.6);
      B(mid,ceilingY+.023,d,span+.09,.043,run+.09,0x272d3e,{solid:false});
      for(const du of [-span/2,span/2])B(mid+du,ceilingY,d,.021,.022,run,lit,{solid:false});
      for(const dv of [-run/2,run/2])B(mid,ceilingY,d+dv,span,.022,.021,lit,{solid:false});
    }
    // One sagging strand over the existing seating; no low obstacles or lights.
    const cord=0x302628, n=11, start=depth*.14, stop=depth*.84, u=mid-Math.min(.91,width*.2);
    const height=t=>ceiling-.105-.16*Math.sin(Math.PI*t);
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,d=start+(stop-start)*t, gap=(stop-start)/n;
      const yy=height(t), slope=Math.atan2(height((i+1)/n)-height(i/n),gap);
      B(u,yy,d,.014,.014,gap+.015,cord,{solid:false,rotX:-slope*side});
      B(u,yy-.046,d,.022,.046,.022,cord,{solid:false});
      cyl(u,yy-.075,d,.023,.031,{tex:'emit',color:0xffb762},7);
    }
  }
  // Kitchen occupies the back edge, leaving both the central door and aisle open.
  const counterW = Math.min(width - 1.5, 3.5), cu = mid - 0.25, cd = depth - 0.48;
  B(cu, y, cd, counterW, 0.87, 0.66, galbi ? 0x35434a : fish ? 0xc6aa80 : wood);
  B(cu, y + 0.87, cd, counterW + 0.08, 0.065, 0.73, beef || fish ? 0xb9bfbc : 0xd7cdb7);
  B(cu + counterW * 0.31, y + 0.94, cd - 0.1, 0.43, 0.28, 0.09, 0x252d32, { solid: false });
  B(cu + counterW * 0.31, y + 0.94, cd - 0.1, 0.12, 0.09, 0.26, 0x30363a, { solid: false });
  for (const yy of [1.25, 1.70]) {
    B(cu - 0.35, y + yy, depth - 0.22, Math.min(counterW - 0.3, 2.5), 0.045, 0.32, 0xc5c4b6, { solid: false });
    for (let j = 0; j < 8; j++) {
      const u = cu - 1.15 + j * 0.23;
      if (u < a + 0.25 || u > q - 0.25) continue;
      if (j % 3 === 0) {
        cyl(u, y + yy + 0.05, depth - 0.23, 0.055, 0.19, 0x427b4d, 8);
        cyl(u, y + yy + 0.24, depth - 0.23, 0.024, 0.065, 0x427b4d, 8);
      } else {
        for (let k = 0; k < 3; k++) cyl(u, y + yy + 0.06 + k * 0.025, depth - 0.23, 0.085, 0.023, 0xe8e7dd, 10);
      }
    }
  }
  cyl(cu - counterW * 0.33, y + 0.94, cd, 0.20, 0.25, 0xc9ceca);
  cyl(cu - counterW * 0.33, y + 1.19, cd, 0.21, 0.035, 0x9caaa6);
  const fu = q - 0.47;
  if (damun) {
    // Preserve the cabinet's existing collision envelope, with an open display front.
    B(fu,y,depth-.45,.72,1.95,.67,0xb9c4c4,{skip:['top','bottom','n','s','e','w']});
    const [x,z]=P(fu,V(depth-.45));
    placeArchitecture(K,damunCooler,'담은 전통주 냉장 진열장',[[x,y,z,outRot]]);
  } else {
    B(fu, y, depth - 0.45, 0.72, 1.95, 0.67, beef ? 0xd8d7d0 : 0xb9c4c4);
    B(fu, y + 0.25, depth - 0.80, 0.59, 1.38, 0.025, 0x557a7d, { solid: false });
    for (let row = 0; row < 4; row++) {
      B(fu, y + 0.31 + row * 0.31, depth - 0.83, 0.55, 0.025, 0.025, 0xd5dcd5, { solid: false });
      for (let j = 0; j < 4; j++) B(fu - 0.21 + j * 0.14, y + 0.36 + row * 0.31, depth - 0.85, 0.07, 0.19, 0.025, [0x3c6949, 0xa9a665, 0xb8d0c6][(j + row) % 3], { solid: false });
    }
    B(fu + 0.23, y + 0.76, depth - 0.87, 0.028, 0.56, 0.04, 0xd5d9d3, { solid: false });
  }
  // Two table rows on either side of a >=1m centre aisle; depth determines
  // capacity rather than forcing the same oversized dining set into every bay.
  const cols = width >= 4.6 ? [a + 1.08, q - 1.08] : [a + 1.0];
  const rows = depth >= 6.8 ? [1.08, 2.95, 4.82] : depth >= 4.9 ? [1.14, 3.05] : [Math.min(1.55, depth * 0.43)];
  let ti = 0;
  const stool = (u, d, red, back = false) => {
    cyl(u, y + 0.04, d, 0.22, 0.41, beef ? 0x292d2c : 0x858985);
    cyl(u, y + 0.45, d, 0.235, 0.065, red ? 0xb6383a : beef ? 0x9c8465 : 0x835736);
    if (back) B(u, y + 0.53, d + 0.16, 0.40, 0.35, 0.055, 0x292d2b, { solid: false });
    if (beef) {
      for (let k = 0; k < 12; k++) {
        const t = k * Math.PI / 6;
        B(u + Math.cos(t) * 0.218, y + 0.06, d + Math.sin(t) * 0.218, 0.018, 0.37, 0.018, 0x171d1b, { solid: false });
      }
      B(u, y + 0.80, d + 0.128, 0.14, 0.035, 0.025, 0x9f9d8d, { solid: false });
    }
  };
  for (const u of cols) for (const d of rows) {
    if (d + 0.85 > depth - 1.0) continue;
    if (round) {
      cyl(u, y + 0.03, d, 0.27, 0.70, 0x353b3b);
      cyl(u, y + 0.73, d, 0.58, 0.065, beef ? 0xc5cbca : 0xb98742, 20);
      B(u, y + 0.5, d, 0.82, 0.3, 0.82, 0x353b3b, { solid: true, skip: ['n','s','e','w','top','bottom'] });
      stool(u, d - 0.74, hof, beef); stool(u, d + 0.74, hof, beef);
      stool(u + (u < mid ? -0.72 : 0.72), d, hof, beef);
    } else {
      B(u, y + 0.72, d, 1.16, 0.08, 0.75, wood);
      for (const du of [-0.45, 0.45]) for (const dv of [-0.24, 0.24]) B(u + du, y, d + dv, 0.045, 0.72, 0.045, 0x353b38, { solid: false });
      for (const dd of [-0.62, 0.62]) for (const du of [-0.28, 0.28]) {
        seat(u + du, y, V(d + dd), seatColor, side * Math.sign(dd));
        if (ilbon || fish) B(u + du, y + 0.58, d + dd + Math.sign(dd) * 0.18, 0.42, 0.25, 0.06, ilbon ? 0xc89446 : wood, { solid: false });
      }
    }
    if (beef || galbi || ilbon) {
      cyl(u, y + 0.805, d, 0.23, 0.024, 0x333939, 16);
      for (let j = -3; j <= 3; j++) B(u + j * 0.055, y + 0.83, d, 0.012, 0.008, 0.36, 0x9fa8a4, { solid: false });
    } else cyl(u, y + 0.805, d, 0.17, 0.035, 0xe9e1ca);
    for (const du of [-0.36, 0.36]) {
      cyl(u + du, y + 0.805, d + 0.20, 0.075, 0.07, damun ? 0xc7ccb8 : 0xe3e2d7);
      cyl(u + du, y + 0.805, d - 0.20, 0.043, 0.12, 0xd7dcce, 8);
      B(u + du + 0.075, y + 0.806, d + 0.03, 0.018, 0.009, 0.21, 0xbdb8a9, { solid: false });
    }
    cyl(u + 0.37, y + 0.805, d - 0.06, 0.04, 0.19, 0x3c7145, 8);
    if ((ti++ + serial) % 3 === 0) person(u, y, V(d + 0.67), { sit: true, rotY: angle + (side > 0 ? 0 : Math.PI), shirt: [0x526371, 0xb3a89a, 0x635b57][serial % 3] });
  }
  // Ordinary dining menus remain compact; the photo-specific rooms get their
  // observed sign, fittings and lighting rather than a single generic template.
  const menu = damun ? ['DAMUN', '담은  ·  팔도막걸리와 전통주'] : fish ? ['동해횟집', '회 · 매운탕'] : beef ? ['소고기구이전문점', '우고집'] : galbi ? ['반포갈비', '갈비 · 식사'] : ilbon ? ['일번지육개장', '육개장 · 낙곱전골'] : arisu ? ['아리수 포차', '안주 · 식사'] : hof ? ['치킨 · 호프 · 닭발', '골뱅이 · 안주'] : [name, '식사 · 안주'];
  if (!arisu) S(menu, damun ? a + 0.55 : mid, y + (damun ? 1.1 : 2.0), depth - 0.13,
    damun ? 0.85 : Math.min(2.65, width - 1.2), damun ? 0.25 : 0.50,
    beef ? '#222725' : damun ? '#9a673c' : '#eee5d0', { fg: beef ? '#f5eedb' : '#342b23' });
  if (damun) {
    // Wide backlit timber plaque and small framed bottle illustrations (09).
    B(mid, y + 1.62, depth - 0.12, 2.85, 0.78, 0.06, { tex: 'emit', color: 0xf1dba8 }, { solid: false });
    B(mid, y + 1.66, depth - 0.17, 2.75, 0.69, 0.07, wood, { solid: false });
    S('DAMUN', mid, y + 2.01, depth - 0.23, 2.30, 0.50, null, { fg: '#201f1c' });
    for (const u of [a + 0.55, q - 0.55]) {
      S('우리 술', u, y + 1.9, depth - 0.13, 0.40, 0.49, '#eee9da', { fg: '#82876e' });
      B(u, y + 1.18, depth - 0.2, 0.34, 0.31, 0.15, { tex: 'emit', color: 0xffd68a }, { solid: false });
    }
    // 09 is a side-wall dining view: a second timber plaque, framed pottery
    // prints and lit timber dado belong beside the tables, not just at the bar.
    const wallD = Math.min(depth - 1.0, Math.max(1.7, depth * 0.47));
    B(q - 0.085, y + 1.35, wallD, 0.035, 0.87, Math.min(2.8, depth - 1.8), { tex: 'emit', color: 0xf8e6b9 }, { solid: false });
    B(q - 0.12, y + 1.40, wallD, 0.05, 0.77, Math.min(2.68, depth - 1.92), wood, { solid: false });
    S('DAMUN', q - 0.17, y + 1.80, wallD, Math.min(2.0, depth - 2.1), 0.49, null, { rotY: angle - Math.PI / 2, fg: '#27251f', offset: 0.01 });
    B(q - 0.1, y + 0.84, depth / 2, 0.025, 0.045, depth - 0.25, { tex: 'emit', color: 0xffe0a0 }, { solid: false });
    for (let j = 0; j < 3; j++) {
      const d = 0.45 + j * 0.38;
      B(q - 0.12, y + 1.43 + j % 2 * 0.1, d, 0.035, 0.43, 0.30, 0xf1efdc, { solid: false });
      S('우리 술', q - 0.15, y + 1.63 + j % 2 * 0.1, d, 0.24, 0.30, '#eeead7', { rotY: angle - Math.PI / 2, fg: '#758b85', offset: 0.01 });
    }
  }
  if (beef || galbi || fish || darkBar) {
    const ductCol = galbi || fish ? 0xaab4b2 : 0x303433;
    for (const u of [a + 0.65, q - 0.65]) {
      B(u, ceiling - 0.31, fish ? depth - 0.65 : depth / 2, 0.24, 0.22, fish ? 0.9 : depth - 0.3, ductCol, { solid: false });
      for (let d = 0.5; d < depth - 0.2; d += 0.42) B(u, ceiling - 0.32, fish ? depth - 1.1 + d / depth * 0.9 : d, 0.26, 0.24, 0.025, 0x7c8583, { solid: false });
    }
    B(mid, ceiling - 0.34, fish ? depth - 0.75 : 0.64, width - 0.3, 0.23, 0.23, ductCol, { solid: false });
    if (galbi) {
      for (let u = a + 0.3; u < q; u += 0.48) B(u, ceiling - 0.06, depth / 2, 0.44, 0.04, depth - 0.15, wood, { solid: false });
      for (const u of [a + 0.16, q - 0.16]) for (const d of [0.27, depth - 0.25]) {
        B(u, y, d, 0.21, ceiling - y, 0.21, wood, { solid: false });
        B(u, ceiling - 0.34, d, 0.40, 0.29, 0.42, wood, { solid: false });
      }
      // Metal collars and vertical extraction drops read round at eye height.
      for (const u of cols) for (const d of rows) {
        if (d + 0.85 > depth - 1.0) continue;
        cyl(u, y + 1.52, d, 0.065, ceiling - y - 1.65, 0xc2c7c0, 12);
        cyl(u, y + 1.46, d, 0.11, 0.08, 0x9fa9a5, 12);
        for (const yy of [1.63, 1.86, 2.10]) cyl(u, y + yy, d, 0.071, 0.025, 0x727d79, 12);
      }
      B(a + 0.63, y, 0.40, 0.72, 0.98, 0.46, 0x42525d, { solid: false });
      S(['반포갈비', '갈비 · 식사'], a + 0.63, y + 0.58, 0.14, 0.57, 0.47, '#3c596b', { fg: '#e5f3ec', offset: 0.01 });
    }
  }
  if (ilbon || arisu) {
    const glow = ilbon ? 0x344bff : 0xee424e;
    for (const d of [1.2, Math.max(2.5, depth - 1.45)]) {
      B(mid, ceiling - 0.035, d, width - 0.55, 0.025, 1.25, { tex: 'emit', color: glow }, { solid: false });
      B(mid, ceiling - 0.07, d, width - 0.83, 0.04, 0.95, 0xd9d6cc, { solid: false });
      for (const u of [a + 0.22, q - 0.22]) B(u, ceiling - 0.22, d, 0.25, 0.22, 1.5, 0xe1ddd2, { solid: false });
    }
  }
  if (arisu) {
    for (const u of cols) for (const d of [2.16]) {
      B(u, y, d, 1.60, 1.15, 0.08, wood);
      B(u, y + 0.90, d, 1.62, 0.27, 0.10, 0x39312c, { solid: false });
      B(u + 0.42, y + 0.76, d - 0.12, 0.35, 0.035, 0.22, wood, { solid: false });
      B(u + 0.42, y + 0.79, d - 0.10, 0.29, 0.22, 0.035, 0x242b2c, { solid: false });
      S('주문', u + 0.42, y + 0.90, d - 0.13, 0.24, 0.17, '#286da2', { fg: '#edf3ef', offset: 0.01 });
    }
    B(mid, y + 1.79, depth - 0.13, 1.12, 0.66, 0.075, 0x222b28, { solid: false });
    S(['스포츠', '생중계'], mid, y + 2.12, depth - 0.20, 1.02, 0.56, '#32649a', { fg: '#e8ede4', offset: 0.01 });
    for (let u = a + 0.6; u < q - 0.35; u += 1.2) for (let k = 0; k < 3; k++) {
      B(u, y + 1.42 + k * 0.11, depth - 0.18, 0.42, 0.025, 0.03, 0x785138, { solid: false });
      B(u - 0.13 + k * 0.13, y + 1.4, depth - 0.18, 0.025, 0.35, 0.03, 0x785138, { solid: false });
    }
    for (const u of cols) for (const d of rows) {
      if (d + 0.85 > depth - 1.0) continue;
      // Parquet-style inlay on the photographed brown tables.
      for (let j = 0; j < 5; j++) B(u - 0.44 + j * 0.22, y + 0.803, d, 0.18, 0.012, 0.66, { tex: 'wood', color: j % 2 ? 0x9d7c59 : 0x74563e }, { solid: false });
    }
  }
  if (fish) {
    // Navy split noren at the service opening; pale wood base cabinets (06).
    for (let j = 0; j < 4; j++) B(a + 0.40 + j * 0.42, y + 1.65, depth - 0.3, 0.39, 0.58, 0.035, 0x284e77, { solid: false });
    S('鮮', a + 1.03, y + 1.97, depth - 0.34, 0.58, 0.43, null, { fg: '#e35e49' });
    for (const u of [a + 0.16, a + 2.0]) B(u, y, depth - 0.35, 0.13, 2.28, 0.13, wood, { solid: false });
    B(a + 1.08, y + 2.23, depth - 0.35, 2.0, 0.14, 0.14, wood, { solid: false });
    B(a + 0.53, y, depth - 1.32, 0.88, 0.72, 0.54, { tex: 'wood', color: 0xc8b58b }, { solid: false });
    cyl(a + 0.53, y + 0.75, depth - 1.32, 0.19, 0.23, 0xe5e5db, 12);
    B(a + 0.53, y + 0.81, depth - 1.61, 0.18, 0.11, 0.025, 0x535f5c, { solid: false });
  }
  // Downlights, pendants and ceiling pipes sit above the walking head envelope.
  for (const u of cols) for (const d of rows) {
    B(u, ceiling - 0.09, d, ilbon || arisu ? 0.19 : 0.55, 0.035, ilbon || arisu ? 0.19 : 0.14, { tex: 'emit', color: galbi || damun || hof ? 0xffd08c : 0xfff4df }, { solid: false });
    if (damun || hof) {
      B(u, ceiling - 0.32, d, 0.018, 0.28, 0.018, 0x393b34, { solid: false });
      cyl(u, ceiling - 0.41, d, 0.07, 0.10, { tex: 'emit', color: 0xffce7e }, 8);
    }
  }
  if (beef || hof) {
    S(beef ? ['소고기구이', '우고집'] : ['치킨 · 호프 · 골뱅이', '치킨 · 호프 · 닭발'], a + 0.8, y + 1.6, depth - 0.18, 1.2, 0.55, '#282d29');
    B(q - 0.7, y + 1.95, depth - 0.19, 0.29, 0.29, 0.08, 0xdbddd2, { solid: false });
    for (const du of [-0.10, 0, 0.10]) B(q - 0.7 + du, y + 1.98, depth - 0.24, 0.015, 0.23, 0.025, 0x929b90, { solid: false });
  }
  if (beef) {
    // 22: projector screen, meat-menu posters, wall-lit name and floor AC.
    B(a + 0.085, y + 1.25, Math.min(1.25, depth / 3), 0.035, 0.97, 1.43, 0x343c37, { solid: false });
    B(a + 0.11, y + 1.30, Math.min(1.25, depth / 3), 0.025, 0.86, 1.32, 0xb1b8bd, { solid: false });
    for (let j = 0; j < 3; j++) S(['우고집', j ? '소고기구이' : '차돌박이'], a + 0.13, y + 1.70, 2.35 + j * 0.62, 0.48, 0.72, '#3b352e', { rotY: angle + Math.PI / 2, fg: '#f6e4bf', offset: 0.01 });
    B(q - 0.10, y + 1.28, Math.min(depth - 0.9, 2.7), 0.04, 0.79, 1.55, { tex: 'emit', color: 0xffe5ad }, { solid: false });
    S(['소고기구이전문점', '우고집'], q - 0.15, y + 1.67, Math.min(depth - 0.9, 2.7), 1.45, 0.67, '#232824', { rotY: angle - Math.PI / 2, fg: '#f6efda', offset: 0.01 });
    B(a + 0.33, y, depth - 0.45, 0.48, 1.87, 0.31, 0xe1e0d5, { solid: false });
    for (let j = 0; j < 11; j++) B(a + 0.33, y + 0.45 + j * 0.095, depth - 0.62, 0.39, 0.013, 0.025, 0xa7aca2, { solid: false });
  }
  if (hof) {
    // 32: the wall bench and timber menu strip are retained alongside stools.
    B(a + 0.23, y + 0.11, depth / 2, 0.34, 0.36, depth - 1.1, 0x823d35, { solid: false });
    B(a + 0.10, y + 0.48, depth / 2, 0.12, 0.43, depth - 1.1, 0x9c4c41, { solid: false });
    B(a + 0.09, y + 1.13, depth / 2, 0.04, 1.15, depth - 0.3, wood, { solid: false });
    S('치킨 · 호프 · 골뱅이', a + 0.14, y + 1.22, depth / 2, Math.min(depth - 0.5, 3.2), 0.18, '#2a2722', { rotY: angle + Math.PI / 2, fg: '#f5e0ac', offset: 0.01 });
    for (let k = 0; k < 8; k++) {
      const t = k * Math.PI / 4;
      B(a + 0.18, y + 1.93 + Math.sin(t) * 0.14, depth * 0.7 + Math.cos(t) * 0.14, 0.04, 0.035, 0.035, 0xd5d5c8, { solid: false });
    }
    B(a + 0.20, y + 1.81, depth * 0.7, 0.04, 0.24, 0.025, 0xb9c2b6, { solid: false });
  }
  // Shopfront panels never cover the open centre doorway. All loose furniture
  // stays in the edge strip, at most 0.45m into the 3.3m shared corridor.
  const panelW = Math.max(0.45, (width - 1.55) / 2), panelUs = [a + panelW / 2, q - panelW / 2];
  if (beef) for (const u0 of panelUs) for (let u = u0 - panelW / 2; u < u0 + panelW / 2; u += 0.085) B(u, y + 0.05, -0.04, 0.045, 2.25, 0.08, 0x3b302b, { solid: false });
  if (beef) {
    const pu = q - panelW / 2;
    B(pu, y + 1.15, -0.10, Math.min(0.90, panelW - 0.1), 0.89, 0.045, { tex: 'emit', color: 0xffe5ad }, { solid: false });
    S(['소고기구이전문점', '우고집'], pu, y + 1.60, -0.14, Math.min(0.84, panelW - 0.16), 0.80, '#222623', { fg: '#f4e6c7', offset: 0.01 });
  }
  if (arisu) for (const u of panelUs) {
    B(u, y, -0.045, panelW, 0.65, 0.055, 0x9c452b, { solid: false });
    for (let du = -panelW / 2; du < panelW / 2; du += 0.055) B(u + du, y + 0.02, -0.085, 0.012, 0.60, 0.015, 0xc0633b, { solid: false });
    B(u, y + 0.69, -0.035, panelW - 0.08, 1.35, 0.03, 0x7baca9, { solid: false });
    B(u, y + 0.69, -0.065, panelW - 0.08, 1.35, 0.018, { tex: 'glass', color: 0x9cc5ba }, { solid: false });
    B(u, y + 1.25, -0.07, panelW, 0.055, 0.055, 0x604931, { solid: false });
    for (const du of [-panelW / 2, 0, panelW / 2]) B(u + du, y + 0.66, -0.095, 0.055, 1.42, 0.045, 0x5b4936, { solid: false });
  }
  if (arisu) S(['아리수', '포', '차'], a + panelW / 2, y + 1.26, -0.16, Math.min(0.70, panelW - 0.12), 1.68, '#cec4a8', { fg: '#8e2b24', offset: 0.01 });
  if (damun || heart) for (const u of panelUs) B(u, y + 0.02, -0.03, panelW, 2.20, 0.04, heart ? 'bst-brick' : 'bst-white-brick', { solid: false });
  if (heart) {
    // March 2026 entrance photo: metal letters on a charcoal-blue header.
    // Plain typographic lettering, not the copied trade dress or source image.
    const headerW=Math.min(width-.28,2.94), headerY=Math.min(ceiling-.20,y+2.43);
    B(mid,headerY-.16,-.116,headerW,.32,.056,0x283748,{solid:false});
    S('하트타임',mid,headerY,-.155,headerW-.16,.25,null,{fg:'#ead6a2',offset:.012,pxPerM:170});
    for (const u of panelUs) {
      const ww = Math.max(0.25, panelW - 0.38);
      B(u, y + 0.80, -0.065, ww, 1.10, 0.04, 0x303b35, { solid: false });
      B(u, y + 0.86, -0.09, ww - 0.11, 0.98, 0.02, { tex: 'glass', color: 0x658579 }, { solid: false });
      for (const du of [-ww / 2, 0, ww / 2]) B(u + du, y + 0.78, -0.11, 0.055, 1.16, 0.05, 0x303532, { solid: false });
      S('하트타임', u, y + 1.30, -0.14, Math.max(0.25, ww - 0.2), 0.23, null, { fg: '#d5cfb2', offset: 0.01 });
    }
    B(mid, y + 2.20, -0.1, width, 0.035, 0.055, 0x3c3b32, { solid: false });
    for (let u = a + 0.15; u < q; u += 0.32) {
      B(u, y + 2.13, -0.14, 0.018, 0.09, 0.018, 0x363e32, { solid: false });
      cyl(u, y + 2.08, -0.14, 0.027, 0.055, { tex: 'emit', color: 0xffbf63 }, 7);
    }
    S(['호프 · 소주', '커피 · 식사'], q - panelW / 2, y + 1.86, -0.16, Math.min(1.4, panelW - 0.12), 0.46, '#e6cf20', { fg: '#7e2020', offset: 0.01 });
  }
  if (kimbap || fish || hof || umaru) {
    B(mid, y + 2.12, -0.055, width - 0.04, 0.27, 0.16, { tex: 'wood', color: fish ? 0x755032 : 0x9a6a3c }, { solid: false });
    for (const u of [mid - 0.80, mid + 0.80]) B(u, y + 0.02, -0.055, 0.11, 2.18, 0.14, wood, { solid: false });
    if (kimbap) for (let u = a + 0.17; u < q; u += 0.30) {
      B(u, y + 1.90, -0.065, 0.20, 0.28, 0.025, { tex: 'glass', color: 0xd7ceae }, { solid: false });
      B(u + 0.12, y + 1.88, -0.09, 0.045, 0.31, 0.035, 0x806039, { solid: false });
    }
  }
  if (damun) {
    B(mid, y + 2.18, -0.04, width - 0.05, 0.24, 0.24, wood, { solid: false });
    S(['너는 지금', '막걸리가', '땡긴다.', '담 은'], q - panelW / 2, y + 1.25, -0.08, Math.min(0.8, panelW - 0.1), 1.1, '#b68c53', { fg: '#3c3a2d' });
    for (let j = 0; j < 4; j++) S(j % 2 ? '우리 술' : '담은', a + 0.38 + (j % 2) * 0.5, y + 0.97 + Math.floor(j / 2) * 0.55, -0.09, 0.40, 0.45, '#e7e3d7', { fg: '#484b40', box: 0.025, boxMat: 0x343b37 });
  }
  if (fish) {
    B(a + 0.50, y + 0.08, 0.24, 0.85, 0.60, 0.68, 0x9fac9f);
    B(a + 0.50, y + 0.68, 0.24, 0.85, 0.47, 0.68, { tex: 'glass', color: 0x91c0b1 }, { solid: false });
    B(a + 0.50, y + 1.12, 0.24, 0.90, 0.07, 0.72, 0xc5d0bd, { solid: false });
    S(['대방어 개시', '연어 · 광어'], a + 0.48, y + 1.65, -0.1, 0.52, 0.7, '#f3f1e4', { fg: '#b5486b' });
  }
  if (darkBar) {
    B(mid, y + 2.20, -0.045, width, 0.07, 0.08, { tex: 'emit', color: 0xe6b66f }, { solid: false });
    B(a + 0.04, y + 0.02, -0.06, 0.04, 2.27, 0.04, { tex: 'emit', color: 0x63dcca }, { solid: false });
  }
  if (/노래/.test(name)) {
    for (const u of panelUs) {
      B(u, y + 0.55, -0.08, panelW, 0.48, 0.045, 0xb8382d, { solid: false });
      B(u, y + 1.03, -0.08, panelW, 0.72, 0.045, 0xefcc29, { solid: false });
      B(u, y + 0.03, -0.08, panelW, 0.5, 0.045, 0x393c3c, { solid: false });
    }
    S('노래연습장', mid, y + 2.14, -0.10, width - 0.1, 0.4, '#efcf36', { fg: '#252625' });
  }
  const projectingText = damun ? ['DAMUN  담은', '팔도막걸리와 전통주'] : heart ? ['하트타임', '호프  소주', '커피 · 식사'] : arisu ? ['아리수', '포차'] : kimbap ? ['충무할매김밥', '지하 13호'] : hof && /숙이네/.test(name) ? ['숙이네', '골뱅이·호프·닭발'] : [name];
  const signBg = damun ? '#2d438f' : beef ? '#252521' : arisu || heart || kimbap || hof ? '#f1d14f' : '#eee6ce';
  const su = a + 0.56;
  B(su, y + 2.0, -0.26, 0.68, 0.39, 0.11, damun ? 0x354f91 : beef ? 0x34352e : 0xd3b764, { solid: false, rotY: angle + Math.PI / 2 });
  S(projectingText, su, y + 2.19, -0.26, 0.68, 0.39, signBg, { rotY: angle + Math.PI / 2, fg: damun || beef ? '#f5ead5' : '#9b292c', twoSided: true, offset: 0.065 });
  // Blue/green beer crates have open tops, side ribs, bottle necks and labels.
  if (!kimbap && !fish) {
    const crateU = q - 0.35;
    for (let row = 0; row < (beef || darkBar ? 4 : 3); row++) {
      const by = y + row * 0.27, col = [0x205e9f, 0x284a91, 0x236351, 0xc29a2f][row % 4];
      B(crateU, by, -0.21, 0.55, 0.035, 0.40, col, { solid: false });
      for (const dd of [-0.19, 0.19]) B(crateU, by + 0.035, -0.21 + dd, 0.55, 0.21, 0.025, col, { solid: false });
      for (const du of [-0.26, 0.26]) B(crateU + du, by + 0.035, -0.21, 0.025, 0.21, 0.4, col, { solid: false });
      for (let j = 0; j < 4; j++) B(crateU - 0.21 + j * 0.14, by + 0.035, -0.42, 0.025, 0.21, 0.025, 0x193c54, { solid: false });
      S(row % 2 ? '카스' : '테라', crateU, by + 0.14, -0.43, 0.40, 0.14, null, { fg: '#e4e6db', offset: 0.01 });
      if (row === 2) for (const du of [-0.14, 0.07, 0.20]) cyl(crateU + du, by + 0.05, -0.20, 0.034, 0.23, 0x345d39, 7);
    }
    if (darkBar || beef) for (let u = a + 0.28; u < mid - 0.93; u += 0.49) stool(u, -0.23, false);
  }
  if (umaru) {
    B(a + 0.50, y, -0.16, 0.75, 0.92, 0.35, wood);
    cyl(q - 0.4, y, 0.35, 0.19, 0.35, 0x846b50);
    for (let j = 0; j < 7; j++) B(q - 0.4 + Math.sin(j * 1.9) * 0.21, y + 0.45 + j * 0.14, 0.35, 0.35, 0.075, 0.18, 0x3c6d41, { solid: false, rotY: angle + j * 0.7 });
  }
}

export function tracedAcademy(K, C) {
  const { n, f, y, ceiling, a, q, va, vb, side, name, kind, angle, P, rect, box, sign, person } = C;
  const width = q - a, mid = (a + q) / 2, front = C.atCorridor ?? (side > 0 ? va : vb);
  const depth = side > 0 ? vb - front : front - va, V = d => front + side * d;
  const frontRot = side > 0 ? angle + PI : angle;
  const B = (u, h, d, w, hh, dd, mat, extra = {}) => box(u, y + h, V(d), w, hh, dd, mat, extra);
  const S = (text, u, h, d, w, hh, bg, extra = {}) => sign(text, u, y + h, V(d), w, hh, bg, { rotY: frontRot, ...extra });
  const panel = (mat, u, h, d, w, hh, rot = frontRot) => {
    const [x, z] = P(u, V(d)), tx = Math.cos(rot) * w / 2, tz = -Math.sin(rot) * w / 2;
    K.quad(mat, [[x - tx, y + h, z - tz], [x + tx, y + h, z + tz], [x + tx, y + h + hh, z + tz], [x - tx, y + h + hh, z - tz]], [Math.sin(rot), 0, Math.cos(rot)]);
  };
  const cylinder = (u, h, d, r, hh, mat, seg = 10) => {
    const p = P(u, V(d)); K.cyl({ x: p[0], y: y + h, z: p[1], r, h: hh, mat, seg, solid: false });
  };
  const trim = (col = 0xc9b49a) => {
    B(mid, 0.03, depth - 0.045, width - 0.05, 0.95, 0.035, 0xb8b5b0, { solid: false });
    B(mid, 0.98, depth - 0.065, width - 0.05, 0.065, 0.06, col, { solid: false });
    for (const u of [a + 0.035, q - 0.035]) {
      B(u, 0.03, depth / 2, 0.035, 0.95, depth, 0xb8b5b0, { solid: false });
      B(u, 0.98, depth / 2, 0.06, 0.065, depth, col, { solid: false });
      B(u, 0.02, depth / 2, 0.055, 0.08, depth, col, { solid: false });
    }
  };
  const light = (u, d) => {
    B(u, ceiling - y - 0.08, d, 1.05, 0.055, 0.30, 0xe2e2df, { solid: false });
    for (const off of [-0.095, 0.095]) B(u, ceiling - y - 0.10, d + off, 0.97, 0.025, 0.055, { tex: 'emit', color: 0xf5fff9 }, { solid: false });
  };
  const chair = (u, d, color = 0xdc9a43) => {
    B(u, 0.43, d, 0.42, 0.065, 0.42, 0x353b3f);
    B(u, 0.55, d - 0.18, 0.42, 0.35, 0.05, color, { solid: false });
    B(u, 0.82, d - 0.215, 0.16, 0.035, 0.012, 0x454e52, { solid: false });
    for (const du of [-0.18, 0.18]) for (const dd of [-0.16, 0.16]) B(u + du, 0.02, d + dd, 0.028, 0.44, 0.028, 0xa6a8a5, { solid: false });
    for (const du of [-0.22, 0.22]) B(u + du, 0.40, d - 0.18, 0.025, 0.49, 0.025, 0x4f585a, { solid: false });
  };
  const plant = (u, d) => {
    cylinder(u, 0, d, 0.23, 0.45, 0x333c38);
    B(u, 0.45, d, 0.035, 1.1, 0.035, 0x5d6041, { solid: false });
    for (let j = 0; j < 8; j++) {
      const t = j * 2.4, du = Math.sin(t) * 0.20, dd = Math.cos(t) * 0.20;
      B(u + du, 0.58 + j * 0.11, d + dd, 0.28, 0.07, 0.15, [0x2b553b, 0x44654a, 0x5e7755][j % 3], { solid: false, rotY: angle + t });
    }
  };

  if (/^[장짱]솔학원$/.test(name) && f >= 2) {
    // Photo03: decals are printed on the white open leaves, with five small
    // numbered lines, not oversized text floating across the glazed portal.
    for (const right of [false, true]) K.texture(`banpo-zzangsol-${right ? 'care' : 'study'}`, 768, 896, (g, w, h) => {
      g.fillStyle = '#f6f6f1'; g.fillRect(0, 0, w, h);
      g.beginPath(); g.roundRect(24, 44, w - 48, h - 80, 80); g.fillStyle = '#bcdfdc'; g.fill();
      g.lineWidth = 10; g.strokeStyle = '#352d31'; g.stroke();
      const chars = right ? '짱솔은 학생을' : '짱솔학원';
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 67px sans-serif';
      Array.from(chars).forEach((ch, i) => { const xx = w / 2 + (i - (chars.length - 1) / 2) * (right ? 55 : 92); g.lineWidth = 8; g.strokeText(ch, xx, 126); g.fillStyle = ['#e4a52b', '#8abb35', '#258cc5'][i % 3]; g.fillText(ch, xx, 126); });
      if (right) { g.font = 'bold 63px sans-serif'; g.fillStyle = '#e0b940'; g.strokeText('사랑합니다', w / 2, 207); g.fillText('사랑합니다', w / 2, 207); }
      g.fillStyle = '#f9faf4'; g.strokeStyle = '#51484a'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(608, 226); g.lineTo(594, 196); g.lineTo(611, 166); g.lineTo(615, 124); g.quadraticCurveTo(640, 96, 658, 130); g.lineTo(652, 170); g.lineTo(680, 196); g.quadraticCurveTo(691, 246, 655, 250); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#263d3a'; g.textAlign = 'left'; g.font = '29px sans-serif';
      if (!right) {
        const lines = [['학생의 수준과 성향에 맞춘', '섬세한 1:1 커리큘럼'], ['기본, 응용, 심화까지', '탄탄한 교과 수학학습'], ['학습 구멍 ZERO', '단계별 학습 점검 테스트'], ['공부 습관까지 ALL-CARE', '철저한 관리 시스템'], ['초등부터 중등, 고등까지', '꾸준한 실력 향상']];
        lines.forEach((rows, i) => { const yy = 304 + i * 103; g.font = '42px sans-serif'; g.fillText(String(i + 1), 68, yy + 20); g.font = '29px sans-serif'; rows.forEach((text, j) => g.fillText(text, 124, yy + j * 35)); if (i < 4) { g.strokeStyle = '#71948e'; g.lineWidth = 1; g.beginPath(); g.moveTo(117, yy + 64); g.lineTo(690, yy + 64); g.stroke(); } });
      } else {
        ['짱솔학원의 모든 선생님과 직원들은', '학생이 문구를 가슴에 새기고 있습니다.', '', '학생을 내 자녀처럼 아끼는 마음으로', '따뜻한 생각의 깊이를 느낄 수 있도록', '늘 세심한 노력을 기울이고 있습니다.'].forEach((text, i) => g.fillText(text, 63, 352 + i * 61));
      }
    }, [1, 1]);
    K.hpoly({ tex: 'bst-terrazzo', color: 0xf3f2e9, gloss: 0.3 }, rect(a, front - 0.32, q, V(1.42)), y + 0.015);
    for (const u of [a + 0.025, q - 0.025]) B(u, 0, depth / 2, 0.035, ceiling - y, depth, 0xf4f4ed, { solid: false });
    B(mid, 0, depth - 0.03, width - 0.05, ceiling - y, 0.035, 0xf4f4ed, { solid: false });
    // 03: open white entry leaves, cyan notices and a second glazed portal.
    // Door furniture stays alongside the existing 1.45m opening, never across it.
    B(mid, 0.01, 0.65, 1.42, 0.012, 0.85, 0x191d1c, { solid: false });
    for (const sg of [-1, 1]) {
      // Photo03 has broad white swung-open leaves, not a bare doorway.
      B(mid + sg * 1.10, 0.03, 0.51, 0.065, 2.19, 1.03, 0xf0f0ea, { solid: false });
      B(mid + sg * 1.10, 2.20, 0.14, 0.10, 0.09, 0.31, 0x8f9892, { solid: false });
      B(mid + sg * 1.06, 0.91, 0.88, 0.07, 0.08, 0.08, 0x9caaa6, { solid: false });
      B(mid + sg * 0.82, 0, 0.15, 0.08, 2.28, 0.45, 0xf4f3ef, { solid: false });
      B(mid + sg * 0.87, 1.05, 0.23, 0.035, 0.40, 0.035, 0x949b99, { solid: false });
      panel(`banpo-zzangsol-${sg > 0 ? 'study' : 'care'}`, mid + sg * 1.58, 0.82, -0.09, 1.12, 1.31);
      B(mid + sg * 1.17, 0.05, 1.25, 0.64, 2.05, 0.035, { tex: 'glass', color: 0xb7ded7 }, { solid: false });
      B(mid + sg * 0.82, 0.05, 1.25, 0.035, 2.15, 0.05, 0xb6bdb9, { solid: false });
    }
    B(mid, 2.19, 1.25, 2.95, 0.055, 0.07, 0xb6bdb9, { solid: false });
    S('짱솔학원', mid, 1.6, 1.25, 1.32, 0.4, '#b8dcda', { fg: '#227d78' });
    plant(q - 0.55, 1.55);
    plant(q - 0.38, -0.14);
    // 04: shallow horizontal student trays, coloured sides, two wall displays.
    const mailW = Math.min(width - 0.8, 5.6), mailU = mid, cols = 10, rows = 14;
    B(mailU, 0.12, depth - 0.3, mailW, 1.39, 0.42, 0xb9bab4);
    B(mailU, 0.25, depth - 0.53, mailW - 0.08, 1.19, 0.02, 0x4d5454, { solid: false });
    for (let c = 0; c <= cols; c++) B(mailU - mailW / 2 + c * mailW / cols, 0.23, depth - 0.5, 0.032, 1.23, 0.32, [0xd5d6d4, 0xaebcc9, 0xe27d36, 0x92ae6f, 0xddc358][Math.floor(c / 2) % 5], { solid: false });
    for (let r = 0; r <= rows; r++) B(mailU, 0.24 + r * 0.085, depth - 0.5, mailW, 0.013, 0.34, 0xc4c7c3, { solid: false });
    for (let c = 0; c < cols; c++) {
      S(String(c + 1), mailU - mailW / 2 + (c + 0.5) * mailW / cols, 1.54, depth - 0.55, 0.19, 0.12, '#e7d45d', { fg: '#515242' });
      for (let r = 0; r < rows; r++) if ((c + r) % 3 !== 0) B(mailU - mailW / 2 + (c + 0.5) * mailW / cols, 0.26 + r * 0.085, depth - 0.52, mailW / cols - 0.07, 0.025, 0.23, [0xd6d1bd, 0xc6d4d4, 0xe4d8bf][r % 3], { solid: false });
    }
    K.texture('banpo-academy-attendance', 768, 448, (g, w, h) => {
      g.fillStyle = '#ede5e5'; g.fillRect(0, 0, w, h); g.textAlign = 'center';
      for (let c = 0; c < 2; c++) { const xx = 35 + c * 371; g.fillStyle = c ? '#cf7c6e' : '#5689bd'; g.fillRect(xx, 25, 325, 52); g.fillStyle = '#fff8ef'; g.font = 'bold 28px sans-serif'; g.fillText(c ? '하원 안내' : '등원 안내', xx + 162, 60);
        for (let r = 0; r < 6; r++) { g.fillStyle = r % 2 ? '#bd8248' : '#d39f5e'; g.fillRect(xx, 88 + r * 52, 325, 45); g.fillStyle = '#f9f5ec'; g.font = '24px sans-serif'; g.fillText(`${c ? '21' : '18'}:${String(58 - r * 3).padStart(2, '0')}    확인`, xx + 155, 119 + r * 52); g.fillStyle = '#b0d37c'; g.fillText('✓', xx + 288, 119 + r * 52); }
      }
    }, [1, 1]);
    K.texture('banpo-academy-cctv', 640, 400, (g, w, h) => {
      g.fillStyle = '#879598'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#c0c8c5'; g.beginPath(); g.moveTo(0, 0); g.lineTo(500, 0); g.lineTo(460, 245); g.lineTo(130, 255); g.closePath(); g.fill();
      g.fillStyle = '#5a6c72'; g.fillRect(60, 58, 100, 155); g.fillRect(215, 45, 80, 165); g.fillStyle = '#465a60'; g.fillRect(382, 35, 90, 150);
      g.fillStyle = '#78847e'; g.beginPath(); g.moveTo(0, h); g.lineTo(130, 255); g.lineTo(460, 245); g.lineTo(w, h); g.fill();
      g.strokeStyle = '#929c92'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(i * 100, h); g.lineTo(280, 243); g.stroke(); }
      g.fillStyle = '#303c3c'; g.fillRect(410, 268, 32, 70); g.beginPath(); g.arc(426, 255, 18, 0, Math.PI * 2); g.fill(); g.font = '17px monospace'; g.fillStyle = '#eff4ef'; g.fillText('복도 01', 18, 26);
    }, [1, 1]);
    for (const sg of [-1, 1]) {
      const tu = mid + sg * Math.min(1.12, width / 4);
      const tw = sg > 0 ? 1.82 : 1.56, th = sg > 0 ? 1.06 : 0.89;
      B(tu, 1.65, depth - 0.14, tw, th, 0.08, 0x181d21, { solid: false });
      panel(sg > 0 ? 'banpo-academy-attendance' : 'banpo-academy-cctv', tu, 1.68, depth - 0.19, tw - 0.065, th - 0.065);
      B(tu + 0.3, 1.54, depth - 0.10, 0.025, 0.20, 0.025, 0x252d30, { solid: false });
    }
    B(a + 0.75, 0, depth / 2, 1.1, 0.88, 0.62, 0xe7e6dc);
    B(a + 0.75, 0.88, depth / 2, 1.15, 0.06, 0.68, 0xf7f4e9, { solid: false });
    person(a + 0.72, y, V(depth / 2 + 0.7), { shirt: 0x222b30 });
    person(q - 1.1, y, V(depth - 1.05), { shirt: 0x24292a, rotY: frontRot });
    person(mid - 0.65, y, V(depth - 0.95), { shirt: 0xccc4b1, pants: 0x8e8f88, rotY: frontRot });
    person(mid + 1.0, y, V(depth - 1.75), { shirt: 0x4a4e53, rotY: frontRot + 0.35 });
    B(mid + 1.0, 0.78, depth - 1.92, 0.35, 0.52, 0.16, 0xd9d2bc, { solid: false });
    for (const u of [mid - 1.25, mid + 1.25]) light(u, depth / 2);
    return true;
  }

  if (kind === 'classroom') {
    // 25–27: beige frame, aqua stone strip, blank green board and orange chairs.
    K.hpoly({ tex: 'wood', color: 0xc5a477, scale: [2.0, 2.0] }, rect(a, va, q, vb), y + 0.008);
    trim();
    for (const sg of [-1, 1]) {
      B(mid + sg * 1.03, 0, 0.015, 0.22, 2.35, 0.12, { tex: 'wood', color: 0xd9c4ac }, { solid: false });
      const span = Math.max(0, width / 2 - 1.04), pu = mid + sg * (1.04 + span / 2);
      if (span > 0.1) {
        B(pu, 0.96, -0.075, span, 1.66, 0.04, 0xecebe3, { solid: false });
        B(pu, 0.94, -0.105, span, 0.065, 0.055, { tex: 'wood', color: 0xcbb99d }, { solid: false });
        B(pu, 0.02, -0.08, span, 0.91, 0.035, 0xa8b7a1, { solid: false });
        for (let row = 0; row < 7; row++) for (let col = 0; col < Math.ceil(span / 0.27); col++) {
          const uu = mid + sg * (1.05 + col * 0.27 + 0.12);
          if (Math.abs(uu - mid) < width / 2 - 0.1) B(uu, 0.08 + row * 0.11, -0.11, 0.23, 0.085, 0.025, [0x89bcb8, 0xc2bd8a, 0x6f9290, 0xcbd6c5][(col + row * 3) % 4], { solid: false });
        }
        if (span > 0.65) {
          B(pu, 1.18, -0.12, Math.min(span - 0.12, 1.25), 1.02, 0.045, { tex: 'wood', color: 0xbca27e }, { solid: false });
          for (let j = 0; j < 3; j++) S(['학습 안내', ['개념 정리', '문제 풀이', '수업 시간'][j]], pu + (j - 1) * Math.min(0.31, span / 4), 1.69, -0.16, Math.min(0.27, span / 4), 0.68, j === 1 ? '#cddce1' : '#f2eee4', { fg: '#364b5b', offset: 0.015 });
        }
      }
      B(mid + sg * 1.0, 0.15, 0.19, 0.22, 1.95, 0.035, { tex: 'glass', color: 0xaad2d2 }, { solid: false });
      // Frosted double leaves are open inward beside the passage. Full-width
      // closed glass would hide the classroom and create an unusable doorway.
      B(mid + sg * 0.98, 0.03, 0.57, 0.035, 2.16, 1.02, { tex: 'glass', color: 0xc3dedb }, { solid: false });
      B(mid + sg * 0.974, 0.12, 0.57, 0.042, 1.39, 0.98, 0xb4cfca, { solid: false });
      for (const dd of [0.07, 1.07]) B(mid + sg * 0.98, 0.03, dd, 0.045, 2.19, 0.035, 0x9da8a5, { solid: false });
      for (const hh of [0.035, 2.18]) B(mid + sg * 0.98, hh, 0.57, 0.045, 0.035, 1.04, 0x9da8a5, { solid: false });
      B(mid + sg * 0.94, 0.87, 0.89, 0.035, 0.75, 0.035, 0x96572c, { solid: false });
      S(name === '표준수학' ? '표준수학' : '강의실', mid + sg * 0.947, 1.43, 0.57, 0.71, 0.20, null, { fg: '#55a6ad', rotY: angle - sg * PI / 2, twoSided: true, offset: 0.015 });
    }
    B(mid, 2.32, 0.01, 2.28, 0.29, 0.12, { tex: 'wood', color: 0xd9c4ac }, { solid: false });
    S(name === '표준수학' ? ['표준수학', '수업 안내'] : ['강의실', '학습 안내'], mid + 1.55, 1.53, -0.05, 0.83, 0.7, '#e8eee6', { fg: '#489d9d' });
    // The far wall is glazed from 1.0 to 2.5 m, so the board hangs on the side partition.
    const boardW = Math.min(3.8, depth - 1.3), boardD = depth / 2 + 0.05;
    B(q - 0.045, 1.04, boardD, 0.09, 1.43, boardW + 0.12, 0xc4b197, { solid: false });
    B(q - 0.11, 1.10, boardD, 0.025, 1.30, boardW, 0x254e49, { solid: false });
    B(q - 0.14, 1.04, boardD, 0.18, 0.045, boardW + 0.12, 0xcbbda6, { solid: false });
    for (let k = 0; k < 4; k++) B(q - 0.16, 1.09, boardD - 0.69 + k * 0.46, 0.07, 0.045, 0.15, 0xdadbd7, { solid: false });
    const acU = q - 0.78;
    B(acU, 2.38, depth - 0.24, 1.18, 0.35, 0.29, 0xeaeae3, { solid: false });
    for (let k = 0; k < 3; k++) B(acU, 2.41 + k * 0.035, depth - 0.405, 1.04, 0.014, 0.018, 0xb6bcb7, { solid: false });
    B(acU + 0.48, 1.07, depth - 0.12, 0.018, 1.3, 0.025, 0xd9d9d1, { solid: false });
    B(acU + 0.48, 1.02, depth - 0.15, 0.11, 0.13, 0.025, 0xeae9e2, { solid: false });
    // Photos26/27: pale timber cornice and plain white ceiling, wall clock.
    for (const u of [a + 0.04, q - 0.04]) B(u, ceiling - y - 0.15, depth / 2, 0.06, 0.12, depth, 0xc9b79e, { solid: false });
    B(mid, ceiling - y - 0.15, depth - 0.05, width - 0.06, 0.12, 0.06, 0xc9b79e, { solid: false });
    // On the side partition: the far wall is glazed from 1.0 to 2.5 m, so a clock there hangs on glass.
    S('◷', a - 0.09, 2.2, depth - 0.9, 0.31, 0.31, '#f5f4ee', { fg: '#74817e', offset: 0.02, rotY: angle + PI / 2 });
    // Paired desks separated by a central walking aisle from the doorway.
    const cols = width >= 4.6 ? 2 : 1, rows = depth >= 5.7 ? 4 : depth >= 4.4 ? 3 : 2;
    const colOffset = Math.min(1.65, width / 2 - 0.9), rowStep = Math.min(1.1, (depth - 2.0) / Math.max(1, rows - 1));
    for (let row = 0; row < rows; row++) for (let col = 0; col < cols; col++) {
      const u = cols === 1 ? mid - 0.45 : mid + (col ? 1 : -1) * colOffset, d = 1.32 + row * rowStep;
      B(u, 0.70, d, 1.35, 0.055, 0.55, 0xd9ad6b, { solid: true });
      B(u, 0.67, d, 1.39, 0.025, 0.59, 0x454b4d, { solid: false });
      for (const du of [-0.57, 0.57]) {
        B(u + du, 0.03, d, 0.035, 0.65, 0.035, 0xafb5b2, { solid: false });
        B(u + du, 0.03, d, 0.05, 0.035, 0.48, 0xafb5b2, { solid: false });
        B(u + du, 0.36, d + 0.13, 0.035, 0.04, 0.25, 0x69706e, { solid: false });
      }
      for (const du of [-0.34, 0.34]) chair(u + du, d - 0.52);
      B(u - 0.28, 0.75, d, 0.25, 0.012, 0.30, 0xf2f0e4, { solid: false });
      B(u + 0.31, 0.75, d, 0.23, 0.022, 0.29, [0x8cabb7, 0xb1c6ad, 0xd6c19d][row % 3], { solid: false });
      if (row === 1 && col === 0) for (const du of [-0.34, 0.34]) person(u + du, y, V(d - 0.52), { sit: true, rotY: side > 0 ? angle + PI : angle, shirt: du > 0 ? 0xc3c7c5 : 0x2d3546 });
    }
    for (const u of [mid - Math.min(1.4, width / 4), mid + Math.min(1.4, width / 4)]) for (const d of [1.5, depth - 1.1]) light(u, d);
    cylinder(a + 0.25, 0, depth - 0.4, 0.11, 0.41, 0xbb3430);
    B(a + 0.25, 0.41, depth - 0.4, 0.07, 0.07, 0.07, 0x4d5551, { solid: false });
    return true;
  }
  return false;
}

// Adapter: a room of the new model to the block-coordinate context above.
export function tracedContext(R) {
  const { B, FL } = R, { K, P, rect, angle } = B, y = FL.y;
  const box = (u, yy, v, w, h, d, mat, extra = {}) => { const [x, z] = P(u, v); return K.box({ x, y: yy, z, w, h, d, rotY: angle, mat, ...extra }); };
  const sign = (text, u, yy, v, w, h, bg = '#294744', extra = {}) => { const [x, z] = P(u, v); K.sign(text, { x, y: yy, z, w, h, rotY: angle, bg, fg: '#fff9ed', offset: 0.10, ...extra }); };
  const person = (u, yy, v, extra = {}) => { const [x, z] = P(u, v); K.person(x, yy, z, { rotY: angle, ...extra }); };
  const seat = (u, yy, v, col = 0x584639, face = 1) => {
    box(u, yy + 0.43, v, 0.45, 0.10, 0.46, col);
    box(u, yy + 0.53, v + face * 0.2, 0.45, 0.40, 0.07, col, { solid: false });
    for (const du of [-0.16, 0.16]) box(u + du, yy, v, 0.045, 0.43, 0.36, 0x4b5050, { solid: false, skip: ['n', 's'] });
  };
  const minV = Math.min(R.vc, R.vEnd), maxV = Math.max(R.vc, R.vEnd);
  return { n: R.n, f: R.f, y, ceiling: FL.ceiling, a: R.a + 0.15, q: R.q - 0.15, va: minV + 0.1, vb: maxV - 0.1, side: R.side, name: R.name, kind: R.kind,
    serial: R.serial, angle, P, rect, box, sign, person, seat, atCorridor: R.vc };
}

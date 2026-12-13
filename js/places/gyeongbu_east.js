import { drawFurniture } from '../../assets/models/riverside-furniture/draw.js';
import { gardenParkedCar } from './_gardenArrival.js';
import { eastGardenLevel as gardenLevel, eastParkingSecond as secondDeck, eastParkingThird as thirdDeck, gardenPoint, gardenSurface } from './_gardenGrade.js';
// OSM 414891734 / authoritative pub pin (372, 8). The brick south front remains
// independent; the June 2026 roadview establishes a continuous deck on its north side.
export const meta = {
  id: 'gyeongbu_east', name: '경부선 동측 주차빌딩 · 데블스도어',
  claims: [414891734], claimRoads: [], claimAreas: [],
  // The open frame bays are not public portals. Access at terminal grade is
  // through the marked north aisle or the supervised east corner opening.
  streetEntrances: [
    {x:379.36,z:-11.21,y:0,w:3.6,nx:-.445,nz:-.896,other:null},
    {x:427.19,z:-31.50,y:0,w:4.3,nx:.896,nz:-.445,other:null},
  ],
  additionalEntrances: [{"x":373.17,"z":14.53,"y":gardenLevel,"w":2.7,"nx":0.445,"nz":0.896,"other":null,"authoredDoor":true},{"x":349.92,"z":26.18,"y":gardenLevel,"w":3,"nx":0.445,"nz":0.896,"other":null},{"x":353.73,"z":15.92,"y":gardenLevel,"w":1.2,"nx":-0.896,"nz":0.445,"other":null}],
  sources: ['data/osm.json', 'refs/roadview/manifest.json',
    'refs/roadview/gbeast_01_parking_deck.jpg', 'refs/roadview/gbeast_02_bus_yard_road.jpg',
    'refs/roadview/gbeast_03_bus_yard_hedge.jpg', 'refs/interior/famille_back/notes.json',
    'refs/interior/streets_islands/notes.json', '.codex-jobs/evidence/audit_gyeongbu_east.json',
    'refs/interior/audit_gyeongbu_east/03_reception_snfl_131716.jpg',
    'refs/interior/audit_gyeongbu_east/06_dd_drtitan_01.jpg', 'data/research/gyeongbu_east.json'],
};

// Restaurant drawings use the pub threshold as their local zero. Parking
// drawings below them retain the terminal's street datum.
function gardenKit(base) {
  const y = gardenLevel;
  const kit = Object.create(base);
  for (const name of ['box','cyl','dome','sign','floorText','spawn']) {
    if (name === 'sign' || name === 'floorText') {
      kit[name] = (text,o) => base[name](text,{...o,y:o.y+y});
    } else {
      kit[name] = o => base[name]({...o,y:o.y+y});
    }
  }
  kit.slab = (poly,h,o) => base.slab(poly,h+y,o);
  kit.wall = (x,z,X,Z,lo,hi,o={}) => base.wall(x,z,X,Z,lo+y,hi+y,{...o,
    openings:o.openings?.map(g=>({...g,y0:g.y0+y,y1:g.y1+y}))});
  kit.stairs = (x,z,X,Z,o) => base.stairs(x,z,X,Z,{...o,ya:o.ya+y,yb:o.yb+y});
  kit.elevator = o => base.elevator({...o,floors:o.floors.map(f=>({...f,y:f.y+y}))});
  kit.person = (x,h,z,o) => base.person(x,h+y,z,o);
  kit.tree = (x,z,o) => base.tree(x,z,{...o,y:(o.y||0)+y});
  for (const name of ['quad','triangle'])
    kit[name] = (mat,points,...rest) => base[name](mat,points.map(([x,h,z])=>[x,h+y,z]),...rest);
  kit.hpoly = (mat,poly,h,...rest) => base.hpoly(mat,poly,h+y,...rest);
  kit.addMesh = group => { group.position.y += y; return base.addMesh(group); };
  const level = o => ({...o,y0:o.y0+y,y1:o.y1+y,floor:o.floor==='2F'?'5F':'4F'});
  kit.zone = o => base.zone(level(o));
  kit.detail = (o,fn) => base.detail(level(o),detail=>fn(gardenKit(detail)));
  kit.phys = Object.create(base.phys);
  kit.phys.addCeiling = (poly,h,o) => base.phys.addCeiling(poly,h+y,o);
  return kit;
}

export function build(K) {
  const PI = Math.PI, L = Math.hypot(93.92, 46.63);
  const U = [93.92 / L, -46.63 / L], V = [-U[1], U[0]], ROT = Math.atan2(V[0], V[1]);
  const W = (u, v) => [333.85 + U[0] * u + V[0] * v, 16.3 + U[1] * u + V[1] * v];
  const rect = (u0, v0, u1, v1) => [W(u0, v0), W(u1, v0), W(u1, v1), W(u0, v1)];
  const box = (u, v, y, w, d, h, mat, o = {}) => { const [x, z] = W(u, v); K.box({ x, z, y, w, d, h, rotY: ROT, mat, ...o }); };
  const slab = (u0, v0, u1, v1, y, o = {}) => K.slab(rect(u0, v0, u1, v1), y, { mat: 'concrete', thick: .26, ...o });
  const wall = (u0, v0, u1, v1, y0, y1, o = {}) => K.wall(...W(u0, v0), ...W(u1, v1), y0, y1, o);
  const sign = (text, u, v, y, w, h, face = 0, o = {}) => { const [x, z] = W(u, v); K.sign(text, { x, z, y, w, h, rotY: ROT + face, bg: '#25303a', fg: '#f3efdd', pxPerM: 100, ...o }); };
  const cylinder = (u, v, y, r, h, mat, o = {}) => { const [x, z] = W(u, v); K.cyl({ x, z, y, r, h, mat, seg: 12, ...o }); };
  const ramp = (u0, v0, u1, v1, ya, yb, w, stairs = false) => K[stairs ? 'stairs' : 'ramp'](...W(u0, v0), ...W(u1, v1), { ya, yb, w, mat: 'concrete', railMat: 0x65737a });
  const zone = (name, floor, sub, u0, v0, u1, v1, y0, y1, priority = 3) => K.zone({ name, floor, sub, poly: rect(u0, v0, u1, v1), y0, y1, priority });
  const spawn = (name, u, v, y, du = 0, dv = -1) => { const [x, z] = W(u, v); K.spawn({ name, x, y, z, yaw: Math.atan2(-du * U[0] - dv * V[0], -du * U[1] - dv * V[1]) }); };
  const floorText = (text, u, v, y, w, h, angle = 0, fg = '#ede8d9') => { const [x, z] = W(u, v); K.floorText(text, { x, z, y, w, h, rotY: ROT + angle, fg }); };
  const white = 0xdcded7, steel = 0x30383c, orange = 0xcd763b, copper = 0xa9693d;
  const brick = { tex: 'ge-brick', color: 0xffffff };
  const footprint = K.osmBuilding(414891734)[0].poly;

  // Diagonal members are real six-faced prisms, merged by the kit, without broad
  // collision boxes that would obstruct the arcade below the steel trusses.
  function beam(a, b, width, mat, depth = width) {
    const P = p => { const [x, z] = W(p[0], p[2]); return new K.THREE.Vector3(x, p[1], z); };
    const A = P(a), B = P(b), D = B.clone().sub(A).normalize();
    const ref = Math.abs(D.y) > .95 ? new K.THREE.Vector3(1, 0, 0) : new K.THREE.Vector3(0, 1, 0);
    const X = new K.THREE.Vector3().crossVectors(D, ref).normalize(), Y = new K.THREE.Vector3().crossVectors(D, X).normalize();
    const corners = p => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([s, t]) => p.clone().addScaledVector(X, s * width / 2).addScaledVector(Y, t * depth / 2).toArray());
    const aa = corners(A), bb = corners(B);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; const n = [Y.clone().negate(), X, Y, X.clone().negate()][i]; K.quad(mat, [aa[i], bb[i], bb[j], aa[j]], n.toArray()); }
    K.quad(mat, [aa[3], aa[2], aa[1], aa[0]], D.clone().negate().toArray()); K.quad(mat, bb, D.toArray());
  }
  function railing(u0, v0, u1, v1, y, h = 1.05, mat = 0x89969c) {
    wall(u0, v0, u1, v1, y, y + h, { mat, thick: .045, solid: true, openings: [{ at: Math.hypot(u1 - u0, v1 - v0) / 2, w: 1000, y0: y, y1: y + h - .06 }] });
    const n = Math.ceil(Math.hypot(u1 - u0, v1 - v0) / 2.4);
    for (let i = 0; i <= n; i++) { const t = i / n; cylinder(u0 + (u1 - u0) * t, v0 + (v1 - v0) * t, y, .035, h, mat, { solid: false, seg: 6 }); }
    for (const dy of [.28, .56, .81]) beam([u0, y + dy, v0], [u1, y + dy, v1], .035, mat);
  }
  function detail(name, floor, y0, y1, poly, fn) {
    K.detail({ name, floor, y0, y1, poly }, dk => { const saved = K; K = dk; try { fn(); } finally { K = saved; } });
  }
  K.texture('ge-brick', 256, 256, (g, w, h) => {
    const r = K.rand(818); g.fillStyle = '#b4a28a'; g.fillRect(0, 0, w, h);
    const colors = ['#96634a', '#9c644b', '#b17e59', '#775845', '#ae8063', '#bd9675'];
    const dx=w/6, dy=h/16;
    for (let row = 0; row < 16; row++) for (let col = 0; col < 6; col++) {
      const x = (col + (row%2)*.5)*dx, y = row*dy;
      const tone=colors[Math.floor(r()*colors.length)];
      for(let a=x;a+dx>0;a-=w) {
        g.fillStyle='#6b5847'; g.fillRect(a+.7,y+.5,dx-1.4,dy-1.3);
        g.fillStyle=tone; g.fillRect(a+1,y+1.4,dx-2,dy-3);
        g.fillStyle='#f7dfbd40'; g.fillRect(a+1,y+1.4,dx-2,1);
      }
    }
    for(let i=0;i<2400;i++){
      g.fillStyle=i%2?'#37281e28':'#ffe5cb1f';
      g.fillRect(r()*w,r()*h,.6+r()*3,.6+r());
    }
  }, [1.5, 1.2]);
  let doorCanvas;
  K.texture('ge-rusted-steel', 512, 1024, (g, w, h) => {
    doorCanvas = g.canvas;
    const r = K.rand(414891734); g.fillStyle = '#3b5265'; g.fillRect(0, 0, w, h);
    // Soft overlapping stains and fine vertical runs, rather than pixel blocks.
    for (let i = 0; i < 126; i++) {
      const x = r() * w, y = r() * h, radius = 18 + r() * 102;
      const stain = g.createRadialGradient(x, y, 1, x, y, radius);
      stain.addColorStop(0, ['#a5754b99', '#91624779', '#b5966e79', '#29435398'][i % 4]);
      stain.addColorStop(1, '#b8784300'); g.fillStyle = stain;
      g.save(); g.translate(x, y); g.scale(.84, 1.35); g.translate(-x, -y); g.fillRect(x - radius, y - radius, radius * 2, radius * 2); g.restore();
    }
    for (let i = 0; i < 3000; i++) { g.fillStyle = i % 2 ? '#d5ad7740' : '#273d4930'; g.fillRect(r() * w, r() * h, .7, 1 + r() * 15); }
    g.fillStyle='#243b50a0';g.fillRect(0,0,w,h);
    g.strokeStyle = '#263b49'; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
    for (let y = 10; y < h; y += 60) { g.fillStyle = '#c3af89'; g.fillRect(6, y, 3, 3); g.fillRect(w - 9, y, 3, 3); }
  }, [3.6, 3]);
  K.texture('ge-pavers', 256, 256, (g, w, h) => {
    const r = K.rand(902); g.fillStyle = '#777570'; g.fillRect(0, 0, w, h);
    for (let row = 0; row < 4; row++) for (let col = -1; col < 4; col++) {
      g.fillStyle = ['#797976', '#85837e', '#706f6c', '#8b8880'][(row + col + 4) % 4];
      g.fillRect(col * 85 + (row % 2) * 42 + 1, row * 64 + 1, 83, 62);
    }
    for (let i = 0; i < 2200; i++) { g.fillStyle = i % 2 ? '#ffffff12' : '#00000014'; g.fillRect(r() * w, r() * h, 1, 1); }
  }, [1.8, 2.4]);
  K.texture('ge-ribbed-cladding', 128, 128, (g, w, h) => {
    g.fillStyle = '#aab9c8'; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) { g.fillStyle = '#91a4b8'; g.fillRect(x, 0, 1, h); g.fillStyle = '#c0ccd5'; g.fillRect(x + 1, 0, 1, h); }
    for (let y = 0; y < h; y += 32) { g.fillStyle = '#879db2'; g.fillRect(0, y, w, 1); }
  }, [2.5, 2.2]);
  K.texture('ge-privet', 128, 128, (g, w, h) => {
    const r = K.rand(3434); g.fillStyle = '#4d7a2e'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) { g.fillStyle = ['#4d7a2e', '#7fae45', '#416b2b', '#91b953'][i % 4]; g.beginPath(); g.ellipse(r() * w, r() * h, 2, 4, r() * PI, 0, PI * 2); g.fill(); }
  }, [.9, .9]);

  // Retain the hall footprint and south open-air apron. The roadview north bay
  // occupies v -4.5..1.3, ahead of the hall's north wall at v=1.5.
  K.slab(footprint, 0, { mat: 'concrete', thick: .22, holes: [rect(18, 1.5, 63, 15.9)] });
  // Round 17 ge-L01: the roadview supersedes the former north-side roof gap.
  // No new slab crosses the hall interior or its photographed south parking lot.
  const stair1 = rect(2.8, .8, 14.2, 3.6), stair2 = rect(2.8, 4, 14.2, 6.8);
  const ramp1 = rect(68.5, .65, 99.5, 5.75), ramp2 = rect(68.5, 6.35, 99.5, 11.45);
  const deckParts = [rect(0, 0, 16.8, 17.18), rect(64.4, 0, 104.86, 17.18)];
  for (let i = 0; i < deckParts.length; i++) {
    // The outside stair meets the south edge of the first parking deck. A
    // notch, instead of a hole extending past the edge, also works in earcut.
    const deck = i === 0 ? [[0,0],[16.8,0],[16.8,17.18],[14.03,17.18],
      [14.03,13.50],[10.17,13.50],[10.17,17.18],[0,17.18]].map(p=>W(...p)) : deckParts[i];
    K.slab(deck, secondDeck, { mat: 'concrete', under: 0x5b5d5c, thick: .3, holes: i === 0 ? [stair1] : i === 1 ? [ramp1] : [] });
    K.slab(deck, thirdDeck, { mat: 'concrete', under: 0x5b5d5c, thick: .3, holes: i === 0 ? [stair2] : i === 1 ? [ramp2] : [] });
    K.slab(deckParts[i], gardenLevel-.28, { mat: { tex: 'roofgravel', color: 0xe5e3dc }, under: 0x777a78, thick: .26, walk: false });
  }
  for (const y of [secondDeck, thirdDeck, gardenLevel-.28]) slab(0, -4.5, 104.86, 1.3, y, {
    mat: y === gardenLevel-.28 ? { tex: 'roofgravel', color: 0xe5e3dc } : 'concrete',
    under: y === gardenLevel-.28 ? 0x777a78 : 0x5b5d5c, thick: .3, walk: y !== gardenLevel-.28,
    // The narrow overlap joins the existing wing slabs but stays out of their
    // ramp/stair voids, preserving the original headroom and landings.
    holes: y === secondDeck ? [rect(2.8, .8, 14.2, 1.3), rect(68.5, .65, 99.5, 1.3)] : [],
  });
  const parkingKit = K, diningKit = gardenKit(K);
  // Beneath the raised dining hall, complete the three parking decks
  // between the existing wings and the north parking aisle.
  for(const level of [0,secondDeck,thirdDeck]){
    slab(16.8,1.3,64.4,16.8,level,{mat:'concrete',thick:.22});
    for(let u=20;u<64;u+=8) box(u,14.4,level,.5,.5,Math.min(3.6,gardenLevel-level),0xc9c8c2);
  }
  // Parking soffit under the dining hall floor, level with the wing roofs'
  // undersides, so the top deck does not show the hall slabs' white ceiling.
  slab(16.8,1.3,64.4,16.8,gardenLevel-.5,{mat:'concrete',under:0x777a78,thick:.04,walk:false,ceil:false,edge:false});
  wall(16.8,16.8,64.4,16.8,0,gardenLevel,{mat:'concrete'});
  K = diningKit;
  // An internal mezzanine, with a proper lounge depth, replaces the thin
  // parking-linked gallery. Its stair opening is inside the hall envelope.
  slab(18.3, 1.8, 39.8, 9.2, 3.8, { mat: { tex: 'wood', gloss: .3 } });
  slab(18.3, 9.2, 31.2, 12.2, 3.8, { mat: 'wood', holes: [rect(19.5, 9.45, 29.65, 11.35)] });
  K.stairs(...W(19.9, 10.4), ...W(29.5, 10.4), { ya: 0, yb: 3.8, w: 1.65, mat: { tex: 'wood', color: 0x514331 }, rails: true });
  slab(29.45, 9.45, 31.2, 11.35, 3.8, { mat: 'wood' });
  railing(18.4, 12.2, 31.2, 12.2, 3.8, 1.1, steel);
  railing(31.2, 9.2, 31.2, 12.2, 3.8, 1.1, steel);
  railing(31.2, 9.2, 39.8, 9.2, 3.8, 1.1, steel);
  railing(39.8, 1.8, 39.8, 9.2, 3.8, 1.1, steel);
  railing(19.5, 9.45, 29.5, 9.45, 3.8, 1.1, steel);
  railing(19.5, 11.35, 29.5, 11.35, 3.8, 1.1, steel);
  wall(27, 1.8, 27, 5.25, 3.8, 6.5, { mat: 'glass', thick: .05, openings: [{ at: 1.6, w: 1.45, y0: 3.8, y1: 6.2 }] });
  wall(18.3, 5.25, 27, 5.25, 3.8, 6.5, { mat: 'glass', thick: .05 });
  // A separate accessible lift is a modeling accommodation, not a surveyed fixture.
  const [lx, lz] = W(38.3, 7.35);
  K.elevator({ name: '데블스도어 라운지 승강기', x: lx, z: lz, rotY: ROT - PI / 2, w: 1.8, d: 1.8,
    floors: [{ label: '4F', y: 0, name: '홀' }, { label: '5F', y: 3.8, name: '라운지 · 프라이빗룸' }] });
  K = parkingKit;
  ramp(3, 2.2, 14, 2.2, 0, secondDeck, 2.4, true);
  ramp(14, 5.4, 3, 5.4, secondDeck, thirdDeck, 2.4, true);
  slab(13.9, .8, 16, 6.8, secondDeck);
  slab(.4, 4, 3.1, 6.8, thirdDeck);
  railing(3, .8, 14, .8, secondDeck); railing(3, 3.6, 13.8, 3.6, secondDeck);
  railing(3, 4, 13.8, 4, thirdDeck); railing(3, 6.8, 14, 6.8, thirdDeck);
  // Guard the open end of each stair void (the flights enter from the other end).
  railing(2.8, .8, 2.8, 3.6, secondDeck); railing(14.2, 4, 14.2, 6.8, thirdDeck);
  ramp(69, 3.2, 99, 3.2, 0, secondDeck, 4.8);
  ramp(99, 8.9, 69, 8.9, secondDeck, thirdDeck, 4.8);
  slab(98.9, .65, 99.7, 5.75, secondDeck); // overlap the ramp and the deck beyond its void
  slab(68.3, 6.35, 69.1, 11.45, thirdDeck);
  for (const [y, v] of [[secondDeck, .65], [secondDeck, 5.75], [thirdDeck, 6.35], [thirdDeck, 11.45]]) railing(69, v, 99, v, y);
  // Likewise the far end of each vehicle-ramp void.
  railing(68.5, .65, 68.5, 5.75, secondDeck); railing(99.5, 6.35, 99.5, 11.45, thirdDeck);
  const [ex, ez] = W(15.8, 14.5);
  K.elevator({ name: '동측 주차빌딩 승강기', x: ex, z: ez, rotY: ROT, w: 2.15, d: 2.15, mat: 'glass',
    floors: [{ label: '1F', y: 0, name: '주차장' }, { label: '2F', y: secondDeck, name: '주차장' }, { label: '3F', y: thirdDeck, name: '주차장' }] });
  for (const u of [14.55, 17.05]) for (const v of [13.25, 15.75]) box(u, v, 0, .13, .13, gardenLevel+.3, steel, { solid: false });
  for (const y of [2.45, secondDeck+2.45, thirdDeck+2.45]) { box(15.8, 13.25, y, 2.6, .13, .12, steel, { solid: false }); sign('주차장 ↑', 15.8, 15.85, y, 1.7, .55, 0, { bg: '#22577b' }); }
  // Transparent stair enclosure alongside the working elevator. Zig-zag
  // flights are visible through the glass, rather than a solid thin shaft.
  for (const y of [0, secondDeck, thirdDeck]) slab(10.1, 13.1, 14.55, 18.8, y, { mat: 'concrete', holes: y ? [rect(10.25, 13.6, 13.33, 17.6)] : [] });
  for (const y of [0, secondDeck]) {
    K.stairs(...W(10.9, 17.5), ...W(10.9, 13.8), { ya: y, yb: y + secondDeck/2, w: 1.15, mat: 'concrete' });
    slab(10.3, 13.05, 13.35, 13.85, y + secondDeck/2);
    railing(11.45, 13.83, 12.2, 13.83, y + secondDeck/2); // well between the two flights
    railing(13.35, 13.05, 13.35, 13.85, y + secondDeck/2); // landing edge above the lift passage
    K.stairs(...W(12.75, 13.8), ...W(12.75, 17.5), { ya: y + secondDeck/2, yb: y + secondDeck, w: 1.15, mat: 'concrete' });
    slab(10.3, 17.45, 14.55, 18.8, y + secondDeck);
  }
  // The side glass stays walk-through beside the decks (that is the way in on
  // 2F/3F); past the deck edge, where the landings overhang, it is a real wall.
  for (const u of [10.05, 14.55]) {
    wall(u, 13, u, 17.18, 0, gardenLevel+.2, { mat: 'glass', thick: .04, solid: false,
      // doorway in the pane between the lift lobby and the stair-side passage
      openings: u > 14 ? [secondDeck, thirdDeck].map(y => ({ at: 3.15, w: 1, y0: y, y1: y + 2.3 })) : [] });
    wall(u, 17.18, u, 18.8, 0, secondDeck, { mat: 'glass', thick: .04, solid: false });
    wall(u, 17.18, u, 18.8, secondDeck, gardenLevel+.2, { mat: 'glass', thick: .04 });
  }
  // Balustrades around the stair well on both upper decks. The second flight
  // sits 0.45 m west of the enclosure side, so a 1.2 m passage runs between
  // its balustrade and the lift from the deck to the lift door and the landing.
  for (const y of [secondDeck, thirdDeck]) {
    railing(10.25, 13.6, 13.35, 13.6, y); railing(10.25, 13.6, 10.25, 17.5, y); railing(13.35, 13.6, 13.35, 17.45, y);
    railing(y === thirdDeck ? 10.25 : 11.45, 17.5, 12.18, 17.5, y);
  }
  wall(10.05, 18.8, 14.55, 18.8, 0, gardenLevel+.2, { mat: 'glass', thick: .04, openings: [{ at: 2.2, w: 2.1, y0: 0, y1: 2.8 }] });
  for (const u of [10.05, 12.3, 14.55]) for (const v of [13, 18.8]) box(u, v, 0, .11, .11, gardenLevel+.25, white, { solid: false });
  for (const y of [1.2, secondDeck, thirdDeck, gardenLevel+.2]) {
    box(12.3, 18.8, y, 4.5, .1, .12, white, { solid: false });
    box(12.3, 15.7, y + .16, 1.2, .12, .05, { tex: 'emit', color: 0xe7efea }, { solid: false });
  }
  for (const u of [10.5, 14.1]) box(u, 18.9, 0, .8, .18, 1.2, white);
  sign('P ↑', 12.3, 18.94, 2.6, 1.3, .85, 0, { bg: '#245a91', fg: '#ffffff' });

  // ge-L01/D01: continuous north frontage in front of the brick hall. Upper
  // glazing is tinted blue, with a ribbed pale-blue band and a white cornice.
  const deckWhite = 0xe9e9e4;
  K.material('ge-blue-deck-glass', new K.THREE.MeshLambertMaterial({ color: 0x5f86ad,
    transparent: true, opacity: .82, depthWrite: false, side: K.THREE.DoubleSide }));
  for (const [v, spans] of [[-4.4, [[.15, 96]]], [16.85, [[.15, 10.05], [14.55, 16.8]]]]) {
    for (const [a, b] of spans) {
      const count = Math.ceil((b - a) / 6.8), pitch = (b - a) / count;
      for (let i = 0; i <= count; i++) {
        const u = a + i * pitch;
        if(v<0 && Math.abs(u-53)<2.1) continue;
        box(u, v, 0, .3, .4, gardenLevel-.53, deckWhite);
        // Orange columns are recessed behind the pale front struts.
        box(u, v + .42, 0, .36, .38, 2.65, orange, { solid: false });
        box(u, v + .42, secondDeck, .36, .38, 2.65, 0x32617c, { solid: false });
        if (i < count) for (const y of [0, secondDeck]) {
          beam([u, y + .1, v], [u + pitch / 2, y + secondDeck-.3, v], .24, deckWhite, .32);
          beam([u + pitch, y + .1, v], [u + pitch / 2, y + secondDeck-.3, v], .24, deckWhite, .32);
        }
      }
      for (const y of [secondDeck-.3,thirdDeck-.3]) box((a + b) / 2, v, y, b - a, .48, .3, deckWhite, { solid: false });
      railing(a, v, b, v, secondDeck, 1.05, 0xb6bdbb);
      wall(a, v, b, v, thirdDeck, thirdDeck+1.8, { mat: 'ge-blue-deck-glass', thick: .04 });
      wall(a, v, b, v, thirdDeck+1.8, gardenLevel-.53, { mat: 'ge-ribbed-cladding', thick: .12 });
      box((a + b) / 2, v, gardenLevel-.53, b - a, .55, .25, deckWhite, { solid: false });
      for (let u = a + 1.2; u < b; u += 1.2) box(u, v - .03, thirdDeck, .065, .12, 1.8, deckWhite, { solid: false });
      for (const y of [thirdDeck+.1, thirdDeck+.45, thirdDeck+1.75]) box((a + b) / 2, v - .04, y, b - a, .13, .06, deckWhite, { solid: false });
    }
  }
  // End walls seal the new strip; internal former end walls remain behind the
  // north face, so upper parking remains a continuous walkable gallery.
  for (const [u, v0] of [[.18, -4.4], [16.8, 1.3], [64.4, 1.3]]) {
    // The rear parking ramps arrive at the west end on 2F and 3F (v -4.4..14): keep that mouth open.
    const g0 = u === .18 ? 14 : v0;
    railing(u, g0, u, 16.8, secondDeck);
    wall(u, g0, u, 16.8, thirdDeck, thirdDeck+1.8, { mat: 'ge-blue-deck-glass', thick: .04 });
    wall(u, v0, u, 16.8, thirdDeck+1.8, gardenLevel-.53, { mat: 'ge-ribbed-cladding', thick: .15 });
    box(u, (v0 + 16.8) / 2, gardenLevel-.53, .5, 16.8 - v0, .25, deckWhite, { solid: false });
  }
  // The January 2026 turn from Sapyeong-daero into the low bus aisle shows
  // a tiled retaining face, a glazed corner above the P sign, and a projecting
  // silver roof. The trussed garage elevation runs along the north aisle only.
  K.texture('ge-stone-panel',256,128,(g,w,h)=>{
    g.fillStyle='#aaa6a3';g.fillRect(0,0,w,h);
    const rng=K.rand(4148917);
    for(let n=0;n<1500;n++){
      g.fillStyle=n%2?'#c7c3bf':'#9a9693';
      g.fillRect(rng()*w,rng()*h,1,1);
    }
    const shade=g.createLinearGradient(0,0,0,h);
    shade.addColorStop(0,'#443f3930');shade.addColorStop(.06,'#443f3900');shade.addColorStop(1,'#ddd9d534');
    g.fillStyle=shade;g.fillRect(0,0,w,h);
    g.fillStyle='#73716e';g.fillRect(0,0,w,2);g.fillRect(0,0,2,h);
    g.fillStyle='#d2ceca';g.fillRect(2,2,w-2,1);g.fillRect(2,2,1,h-2);
  },[1.6,.8]);
  K.texture('ge-arcade-glass',256,256,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    for(const [t,c] of [[0,'#27383b'],[.29,'#51686d'],[.51,'#718488'],[.62,'#435558'],[1,'#233336']]) sky.addColorStop(t,c);
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    for(let i=0;i<8;i++){
      g.fillStyle=i%3?'#b8c8b712':'#071c2626';
      g.fillRect(i*32,108+(i%3)*14,31,158);
    }
    g.fillStyle='#c5d5d31c';g.fillRect(8,0,19,h);g.fillRect(34,0,4,h);
  },[1.22,2.64]);
  const stone='ge-stone-panel', glassBlue=0x3c666e, mullion=0x939fa1;
  wall(64.35,17.2,104.86,17.2,-.1,gardenLevel,{mat:stone,thick:.22});
  // The hall's south wall (v=16.8) and this wing wall (v=17.2) are offset; close the corner between them.
  wall(64.4,16.8,64.4,17.2,-.1,gardenLevel,{mat:stone,thick:.1});
  wall(104.86,-4.5,104.86,17.2,-.1,thirdDeck,{mat:stone,thick:.26,
    openings:[{at:3.2,w:4.3,y0:-.1,y1:secondDeck-.3}]}); // head at the 2F slab soffit, so 2F sees no slot
  wall(104.86,4.7,104.86,17.2,thirdDeck,gardenLevel,{mat:stone,thick:.26});
  // The concrete end face of the garden bank continues this wall line south
  // of the corner; give its first bay collision so the bank top is guarded.
  wall(104.86,17.2,104.86,21.5,-.1,secondDeck+1.1,{mat:'concrete',thick:.12});
  wall(96,-4.5,104.86,-4.5,-.1,thirdDeck,{mat:stone,thick:.22});
  sign(['P   →','반포천 공영주차장'],101.6,-4.64,4.55,4.7,1.65,PI,
    {bg:'#284b71',fg:'#ffffff'});

  // The tall blue direction panel is visible before the two roads divide.
  sign('P →',105.02,3.15,5.55,2.4,2.45,PI/2,{bg:'#2c5683',fg:'#ffffff'});
  sign('반포천 공영주차장',105.025,3.15,3.95,2.4,.65,PI/2,{bg:'#3b4145',fg:'#ffffff'});

  // Tinted curtain wall returns around the end. Opaque backing keeps the
  // sloping city-side grade from showing through the pavilion into the garage.
  box(100.45,.12,thirdDeck-.05,8.78,9.14,5.22,glassBlue);
  for(let u=96.08;u<104.9;u+=1.46){
    box(u,-4.49,thirdDeck-.02,.06,.09,5.17,mullion,{solid:false});
  }
  for(let v=-4.46;v<4.8;v+=1.5){
    box(104.88,v,thirdDeck-.02,.09,.06,5.17,mullion,{solid:false});
  }
  for(const y of [thirdDeck+.05,thirdDeck+1.53,thirdDeck+2.99,thirdDeck+4.46,thirdDeck+5.05]){
    box(100.45,-4.50,y,8.88,.09,.055,mullion,{solid:false});
    box(104.90,.12,y,.09,9.18,.055,mullion,{solid:false});
  }
  box(100.35,.1,thirdDeck+5.15,11.75,11.65,.18,0x697479,{solid:false});
  box(100.35,.1,thirdDeck+5.33,11.95,11.8,.28,0xc3c8c7,{solid:false});
  // The garden-side service shops occupy the top of the solid plinth.
  // Their long low canopy follows the existing restaurant walkway.
  slab(64.4,5,104.78,17.05,gardenLevel,{mat:'darkstone'});
  wall(64.4,5,104.78,5,gardenLevel,gardenLevel+3.35,{mat:stone});
  wall(64.4,5,64.4,16.7,gardenLevel,gardenLevel+3.35,{mat:stone});
  wall(104.78,5,104.78,16.7,gardenLevel,gardenLevel+3.35,{mat:stone});
  for(let u=65.1;u<104.7;u+=4.3){
    box(u,16.63,gardenLevel,.54,.49,3.05,stone);
    if(u+4.3<104.7) {
      const mid=u+2.15;
      box(mid,16.31,gardenLevel+.18,3.66,.14,2.64,'ge-arcade-glass');
      for(const dx of [-.61,.61]) box(mid+dx,16.40,gardenLevel+.18,.055,.075,2.64,steel,{solid:false});
      for(const h of [.16,2.21,2.82]) box(mid,16.40,gardenLevel+h,3.66,.075,.065,steel,{solid:false});
      box(mid,16.42,gardenLevel+.07,3.72,.27,.095,stone,{solid:false});
    }
  }
  slab(63.94,4.65,105.22,17.55,gardenLevel+3.48,{mat:0x8c8c84,under:0x8b877d,thick:.29,walk:false});
  zone('경부선 동측 주차빌딩','4F','정원 쪽 상점 · 회랑',64.4,5,104.78,17.55,gardenLevel,gardenLevel+3.47,2);
  box(84.55,17.56,gardenLevel+3.22,41.28,.14,.28,0xc1bba9,{solid:false});

  // Clear access in the south arcade and west/east ends; no continuous ground-level fence.
  sign('데블스도어 센트럴시티', 28, 13.5, gardenLevel+7.65, 5.2, .42, 0, { bg: null, fg: '#e1c496' });
  sign(['출구 ←', '잠원 · 논현 · 신사'], 102.8, 12.5, 2.45, 2.8, 1.1, -PI / 2, { bg: '#222a2c', fg: '#f2ca45' });
  for (const y of [0, secondDeck, thirdDeck]) {
    for (const [a, b, c = 18.8] of [[0, 17.1], [17.1, 64.4, 16.8], [64.4, 104.8]]) zone('경부선 동측 주차빌딩', y === 0 ? '1F' : y === secondDeck ? '2F' : '3F', '주차장 · 계단 · 승강기', a, 0, b, c, y, (y===0?secondDeck:y===secondDeck?thirdDeck:gardenLevel)-.01, 1);
    zone('경부선 동측 주차빌딩', y === 0 ? '1F' : y === secondDeck ? '2F' : '3F', '북측 데크 · 연결 통로', 0, -4.5, 104.86, 1.3, y, (y===0?secondDeck:y===secondDeck?thirdDeck:gardenLevel)-.01, 1);
    sign(y === 0 ? '1층 주차장' : y === secondDeck ? '2층 주차장' : '3층 주차장', 66, 13.2, y + 2.3, 2.3, .5, 0);
  }
  // The garden lot and its bank lie above the ground south of this wing. A
  // retaining wall closes the light well in front of the stair tower door.
  wall(.15,20.3,18,20.3,0,gardenLevel-.3,{mat:stone,thick:.22});
  for (const u of [.15,18]) wall(u,16.85,u,20.3,0,gardenLevel-.3,{mat:stone,thick:.22});

  K = diningKit;
  // The neighbouring BP4-8 storefront shares the arcade and its walkable sill.
  slab(-2,0,18,19,0,{mat:'darkstone'});
  wall(-2,0,18,0,0,4.2,{mat:'wood'});
  wall(-2,0,-2,16,0,4.2,{mat:'wood'});
  wall(18,0,18,1.5,0,4.2,{mat:'wood'}); // closes the corner up to the brick hall
  slab(-2,0,18,16,4.2,{mat:'darkstone',walk:false});
  wall(-2,16,18,16,0,4.2,{mat:'glass',openings:[{at:12,w:3,y0:0,y1:3.2}]});
  box(8,16.08,3.15,20,.28,1.05,0x42352c);
  sign('THE VIKING · 더 바이킹',8,16.26,3.65,7,.63,0,{bg:null,fg:'#f5dfb6'});
  for(const u of [-1.8,2.1,6,8.4,11.6,14.3,17.8]){
    box(u,16.13,0,.17,.24,3.16,0x302f30);
  }
  box(10,16.65,3.05,4.3,1.6,.17,0x413a36);
  for(const u of [1.8,5.6,14.4]){
    box(u,11.6,.73,1.6,.85,.1,0x87674d);
    box(u,11.6,0,.26,.36,.73,0x413a36);
  }
  box(1.5,5.3,0,4.6,1.3,.98,0x45423d);
  box(1.5,5.3,.98,4.7,1.4,.12,0xd8d5ce);
  box(1.5,5.75,1.1,4.5,.06,.48,'glass');
  zone('더 바이킹','4F','파미에가든 BP4-8',-2,0,18,16,0,4.2,5);
  // Freestanding brick hall at the authoritative pub pin. All windows are cut out of the wall, including their
  // curved heads, so the hall is visible through the arcade and the glazing.
  slab(18, 1.5, 63, 15.9, 0, { mat: { tex: 'wood', color: 0x5a4030, gloss: .38 }, holes: [rect(31.9, 10.2, 40.2, 15.7)] });
  // Round 19 NEW-1: only the parking-facing side is dark. The inner brick
  // wall and its through-door remain intact for the photographed restaurant.
  wall(18, 1.5, 63, 1.5, 0, 7.6, { mat: brick, mat2: 0x3a3f44, thick: .25 });
  // R4 C016-1: the old through-door led onto the walk:false roof gravel (3 m drop); keep a shut leaf instead.
  wall(51.5, 1.66, 54.5, 1.66, 0, 3.1, { mat: 0x3a3f44, thick: .06 });
  wall(18, 1.5, 63, 1.5, 7.6, 8.65, { mat: brick, thick: .25 });
  const endOps = [{ at: 7, w: 5, y0: 0, y1: 3.4 }];
  for (const u of [18, 63]) wall(u, 1.5, u, 15.9, 0, 8.65, { mat: brick, thick: .25, openings: u === 18 ? endOps : [{ at: 7, w: 2.5, y0: 0, y1: 2.8 }] });
  // The east door opens onto a side passage between the hall and the garden
  // shops, which runs south to the arcade.
  slab(63, 5, 64.4, 17.05, 0, { mat: 'darkstone' });
  wall(63, 5, 64.4, 5, 0, 3.35, { mat: stone });
  const windowUs = [21.4, 25.4, 29.4, 41.2, 45.2, 49.2, 57, 61];
  const openings = windowUs.map(u => ({ at: u - 18, w: 2.15, y0: .65, y1: 4.725 }));
  openings.push({ at: 36 - 18, w: 4.8, y0: 0, y1: 4.8 }, { at: 35, w: 3, y0: 0, y1: 3.1 });
  wall(18, 15.9, 63, 15.9, 0, 6.35, { mat: brick, thick: .28, openings });
  function archWindow(u, v, sill, width, spring, glazing = true) {
    const r = width / 2, top = spring + r;
    if (glazing) box(u, v, sill, width, .035, top - sill, { tex: 'glass', color: 0x9bb6b9 }, { solid: false });
    // Bricks fill just the upper corners of each rectangular wall opening.
    for (let i = 0; i < 12; i++) {
      const a = PI * i / 12, b = PI * (i + 1) / 12;
      const ua = u + Math.cos(a) * r, ub = u + Math.cos(b) * r, ya = spring + Math.sin(a) * r, yb = spring + Math.sin(b) * r;
      const A = W(ua, v), B = W(ub, v);
      K.quad(brick, [[A[0], ya, A[1]], [B[0], yb, B[1]], [B[0], top, B[1]], [A[0], top, A[1]]], [V[0], 0, V[1]]);
      K.quad(brick, [[B[0], yb, B[1]], [A[0], ya, A[1]], [A[0], top, A[1]], [B[0], top, B[1]]], [-V[0], 0, -V[1]]);
    }
    const [x,z] = W(u,v);
    drawFurniture(K,'arch',x,sill,z,ROT);
  }
  for (const u of windowUs) {
    archWindow(u, 15.91, .65, 2.15, 3.65);
    box(u, 15.4, 3.45, 1.85, .06, .15, { tex: 'emit', color: 0xffcf80 }, { solid: false });
  }
  sign('출입구', 53, 16.08, 3.28, 1.3, .3, 0, { bg: '#303a37', fg: '#e4d7b4' });
  // The actual frame is set behind a deep concrete lintel. Model the
  // surfaces someone sees walking past the threshold, not a second sign
  // laid over the brick. Keep the original collision opening and level sill.
  const portal = 15.58, doorCladding = 'ge-rusted-steel';
  const renderOnly = { solid: false }, soffit = 0x575852;
  box(36, portal, 3.30, 4.76, .10, 1.50, doorCladding, renderOnly);
  for (const side of [-1,1]) {
    box(36+side*1.88, portal, 0, 1.06, .10, 3.30, doorCladding);
    box(36+side*1.37, portal+.07, .012, .06, .13, 3.29, 0x262f32, renderOnly);
    box(36+side*1.37, portal+.072, 3.33, .045, .055, 1.46, 0x354047, renderOnly);
    box(36+side*1.87, portal+.072, 3.25, .96, .047, .043, 0x354047, renderOnly);
    box(36+side*2.37, 15.79, 0, .09, .52, 4.80, brick, renderOnly);
  }
  box(36, portal+.062, 3.28, 4.79, .11, .075, 0x404548, renderOnly);
  box(36, 15.79, 4.77, 4.78, .52, .045, soffit, renderOnly);
  box(36, 15.89, .004, 2.70, .80, .014, 0x474943, renderOnly);
  // Red pin spots sit in the recessed concrete lintel, not on the brick.
  for (const u of [35.07,36.93]) {
    cylinder(u,15.87,4.746,.074,.044,0x343333,renderOnly);
    cylinder(u,15.87,4.731,.045,.016,{tex:'emit',color:0xf84945},renderOnly);
  }
  const doorMap = doorCanvas ? new K.THREE.CanvasTexture(doorCanvas) : null;
  if (doorMap) doorMap.colorSpace = K.THREE.SRGBColorSpace;
  const doorMat = new K.THREE.MeshStandardMaterial({ color: doorMap ? 0xffffff : 0x61717a, map: doorMap, roughness: .72, metalness: .38, side: K.THREE.DoubleSide });
  const slotMat = new K.THREE.MeshStandardMaterial({ color: 0x242a2b, transparent: true, opacity: .32, roughness: .14, side: K.THREE.DoubleSide });
  const handleMat = new K.THREE.MeshStandardMaterial({ color: 0x232929, roughness: .52, metalness: .60 });
  const gasketMat = new K.THREE.MeshStandardMaterial({color:0x181d20,roughness:.9,side:K.THREE.DoubleSide});
  function roundedPath(Path, x, y, w, h, r) {
    const p = new Path(); p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r); p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h); p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r); p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y); return p;
  }
  for (const side of [-1, 1]) {
    const group = new K.THREE.Group(), [x, z] = W(36 + side * 1.35, portal + .015), leafX = side < 0 ? 0 : -1.35;
    group.position.set(x, 0, z); group.rotation.y = ROT;
    const shape = roundedPath(K.THREE.Shape, leafX, .04, 1.35, 3.24, .09);
    const cuts = [[side<0 ? .47 : .18,.70,.17],[side<0 ? .12 : 1.18,.088,.018]];
    for(const [u,w,r] of cuts)shape.holes.push(roundedPath(K.THREE.Path,leafX+u,.28,w,2.72,r));
    const leaf = new K.THREE.Mesh(new K.THREE.ExtrudeGeometry(shape, { depth: .08, bevelEnabled: false, curveSegments: 8 }), doorMat);
    const uv = leaf.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, ((uv.getX(i) - leafX) / 1.35)*.85+(side>0 ? .13 : .02), uv.getY(i) / 3.3);
    group.add(leaf);
    for(const [u,w,r] of cuts){
      const frame=roundedPath(K.THREE.Shape,leafX+u,.28,w,2.72,r);
      frame.holes.push(roundedPath(K.THREE.Path,leafX+u+.009,.289,w-.018,2.702,Math.max(.009,r-.009)));
      const edge=new K.THREE.Mesh(new K.THREE.ShapeGeometry(frame,8),gasketMat);edge.position.z=.068;group.add(edge);
      const glass=new K.THREE.Mesh(new K.THREE.ShapeGeometry(roundedPath(K.THREE.Shape,leafX+u,.28,w,2.72,r),8),slotMat);
      glass.position.z=.043;group.add(glass);
    }
    // The long dark pull stands away from the hinged plate on square brackets.
    const grip=side<0?1.253:-1.253;
    const block=(w,h,d,x,y,z)=>{
      const mesh=new K.THREE.Mesh(new K.THREE.BoxGeometry(w,h,d),handleMat);
      mesh.position.set(x,y,z);group.add(mesh);
    };
    block(.032,1.43,.049,grip,1.54,.172);
    for(const y of [.86,2.22]){
      block(.08,.09,.025,grip,y,.091);
      block(.033,.05,.12,grip,y,.135);
    }
    K.addMesh(group);
    K.onFrame((dt, t, player) => { const du = player.x - x, dv = player.z - z; const target = ROT + (du * du + dv * dv < 7.3 ? side * 1.35 : 0); group.rotation.y += (target - group.rotation.y) * Math.min(1, dt * 6); });
  }
  // Render original typeset lettering on one face; painted depth and shadow
  // read as relief without two near-coplanar, competing sign-atlas quads.
  const brandW=2.40,brandH=.67;
  K.texture('ge-portal-wordmark',768,214,(g,w,h)=>{
    g.clearRect(0,0,w,h);g.textAlign='center';
    g.font='bold 112px Georgia, serif';g.fillStyle='#242122';
    for(let i=10;i>0;i-=2)g.fillText("DEVIL’S DOOR",w*.5+i,h*.54+i,w*.95);
    g.fillStyle='#c5b59d';g.fillText("DEVIL’S DOOR",w*.5,h*.54,w*.95);
    g.font='bold 31px sans-serif';g.fillStyle='#39322d';g.fillText('B R E W E R Y',w*.5+3,h*.78+4);
    g.fillStyle='#bfaf93';g.fillText('B R E W E R Y',w*.5,h*.78);
  },[brandW,brandH],{transparent:true});
  const ba=W(36-brandW/2,portal+.104),bb=W(36+brandW/2,portal+.104);
  K.quad('ge-portal-wordmark',[[ba[0],3.60,ba[1]],[bb[0],3.60,bb[1]],[bb[0],3.60+brandH,bb[1]],[ba[0],3.60+brandH,ba[1]]],
    [V[0],0,V[1]],[[0,0],[1,0],[1,1],[0,1]]);
  sign(['영업시간 안내', '문 앞 안내문을 확인해 주세요'], 38.08, 16.0, 1.65, .42, .35, 0, { bg: '#e9e3d7', fg: '#382c26' });
  box(36, 16.04, 4.81, 5.4, .90, .36, 0x8c8980, renderOnly);
  cylinder(33.05, 16.1, 0, .29, 6.3, { tex: 'metal', color: 0x778184 });
  box(32.75, 16.02, .5, .045, .06, 3.7, { tex: 'emit', color: 0xa62b26 }, { solid: false });
  box(39.6, 16.02, 4.83, 2, .65, 1, 0x999990, { solid: false });
  box(39.6, 16.37, 4.98, 1.55, .05, .62, 0x2f3534, { solid: false });
  for (let y = 5.03; y < 5.55; y += .08) box(39.6, 16.42, y, 1.5, .06, .025, 0x89918a, { solid: false });
  box(38.35, 16.08, 3.15, .19, .38, .17, 0x636965, { solid: false });
  cylinder(38.35, 16.25, 3.12, .08, .08, 0x212826, { solid: false });
  sign(['데블스도어', '수제맥주', '식사 메뉴'], 39.15, 16.1, 1.9, .45, .7, 0, { bg: '#573b30', fg: '#d4ba8e', box: .04 });

  // Brick arcade, dark standing-seam eave and warm wall lamps.
  slab(18, 15.9, 63, 18.9, 0, { mat: { tex: 'ge-pavers', gloss: .42 }, thick: .12 });
  box(40.5, 17.05, 5.85, 45, 3.4, .18, 0x353b38, { solid: false });
  for (const u of [19.1, 23.4, 27.4, 31.4, 39.2, 43.2, 47.2, 55, 59, 62.6]) {
    box(u, 16.13, 0, .66, .72, 5.85, brick);
    beam([u, 3.3, 16.55], [u, 3.3, 16.88], .045, steel);
    cylinder(u, 16.88, 3.16, .2, .07, 0x343b35, { solid: false });
    cylinder(u, 16.88, 3.14, .16, .025, { tex: 'emit', color: 0xffce7e }, { solid: false });
  }
  for (const [a, b] of [[19, 31], [40, 50], [55, 63]]) {
    box((a + b) / 2, 19.25, 0, b - a, .65, .62, { tex: 'darkstone', color: 0xb2a18a, gloss: .35 });
    box((a + b) / 2, 19.25, .62, b - a - .15, .6, .75, 'ge-privet');
  }
  // The graded outside lot and all stall paint are built with the arrival
  // road. A second horizontal surface here would hang above the parked cars.
  // OSM footway 1067157385 meets this module at (339.44,32.31).
  // Keep the walking strip between the parking fronts and the building.
  // The notched pavement stays outboard of the existing open stair bay.
  const approach=[
    [339.44,32.31],[343,33.25],W(3,18.7),W(18,18.75),
    W(18,16.98),W(14.05,16.98),W(14.05,17.48),
    W(10.15,17.48),W(10.15,16.98),W(0,16.98)
  ];
  K.slab(approach,0,{mat:'ge-pavers',thick:.08});
  sign(['← 파미에스테이션 · 스타벅스', '고속터미널역 3번 출구 방면'], 3.5, 19.4, 1.8, 3.6, .7, 0, { bg: '#253b35', fg: '#eeeadd' });
  for (const u of [8, 16, 35.8]) floorText(u === 35.8 ? '데블스도어 ↑' : '← 파미에스테이션', u, 18.15, .025, 2.3, .5, 0, '#ece9d9');
  // The crossing reaches the entrance from the parking aisle below it.
  for (const v of [20.3,21.1,21.9,22.7,23.5,24.3]) {
    const corners=rect(34.9,v-.16,37.1,v+.16);
    parkingKit.quad(white,corners.map(([x,z])=>{
      const dx=x-71.26,dz=z-143.25;
      return [x,gardenSurface(.89563*dx-.4448*dz,.4448*dx+.89563*dz)+.07,z];
    }),[0,1,0]);
  }

  // Retained photographed glass-and-wood side door; no external 2F stair.
  slab(14, 6, 18, 11.4, 0, { mat: { tex: 'wood', color: 0x795c40 } });
  wall(17.98, 6, 17.98, 11, 0, 3.4, { mat: 'glass', thick: .04, openings: [{ at: 2.5, w: 1.2, y0: 0, y1: 3.1 }] });
  for (let v = 6; v <= 11; v += .625) if (Math.abs(v - 8.5) > .6) box(17.9, v, 0, .1, .055, 3.35, steel, { solid: false });
  for (const y of [.12, .8, 1.5, 2.2, 2.9, 3.35]) for (const [a, b] of [[6, 7.9], [9.1, 11]]) box(17.9, (a + b) / 2, y, .1, b - a, .055, steel, { solid: false });
  // Wooden leaf folded into the vestibule so the route remains genuinely open.
  box(18.45, 7.92, 0, 1.05, .1, 1.05, { tex: 'wood', color: 0xa56e42 });
  box(18.45, 7.92, 1.05, 1.05, .06, 2.02, 'glass', { solid: false });
  for (const u of [17.96, 18.94]) box(u, 7.92, 1.05, .065, .12, 2.05, { tex: 'wood', color: 0xa56e42 }, { solid: false });
  for (const y of [1.05, 1.72, 2.4, 3.1]) box(18.45, 7.92, y, 1.05, .12, .065, { tex: 'wood', color: 0xa56e42 }, { solid: false });
  box(17.8, 8.5, 3.4, .35, 5.5, .35, steel, { solid: false });
  sign('DEVIL’S DOOR', 17.65, 11.45, 2.6, .65, .5, -PI / 2, { bg: null, fg: '#4768f5' });
  sign('데블스도어', 19.2, 10.6, 2.3, .55, .55, -PI / 2, { bg: '#b32632', fg: '#f8d9bc' });
  sign('2층 라운지 →', 20, 11.7, 2.1, 1.6, .4, 0);
  box(19.2, 12.3, 0, .5, .7, .08, steel);
  sign(['DEVIL’S DOOR', '데블스도어 센트럴점', '2층 프라이빗 대관', '예약 02-6282-4466'], 19.2, 12.3, .95, .72, 1.75, 0, { bg: '#202c2e', fg: '#d8cba9', box: .04 });
  sign(['DEVIL’S DOOR', '수제맥주 · 버거 · 피자'], 17.7, 13.95, 2.15, 1.6, 1.65, -PI / 2, { bg: '#293b45', fg: '#d9b887', box: .06 });

  // A low green metal eave and gridded clerestory lead to the taller glazed
  // barrel at the east end; the parking fascia no longer conceals this roof.
  const roofPoint = (u, y, v) => { const [x, z] = W(u, v); return [x, y, z]; };
  for (const [v0, v1] of [[.95, 4], [16.9, 13.4]]) {
    K.quad({ tex: 'metal', color: 0x526b61 }, [roofPoint(18, 6.25, v0), roofPoint(49.5, 6.25, v0), roofPoint(49.5, 7.35, v1), roofPoint(18, 7.35, v1)], [0, 1, 0]);
    for (let u = 18; u <= 49.5; u += .7) beam([u, 6.28, v0], [u, 7.38, v1], .035, 0x7a8a7a);
    wall(18, v1, 49.5, v1, 7.35, 8.65, { mat: 'glass', thick: .04, solid: false });
    for (let u = 18; u <= 49.5; u += .5) box(u, v1, 7.35, .045, .08, 1.3, steel, { solid: false });
    for (const y of [7.35, 7.98, 8.65]) box(33.75, v1, y, 31.5, .1, .08, steel, { solid: false });
    beam([18, 6.24, v0], [49.5, 6.24, v0], .26, 0xbebdae);
    K.quad({ tex: 'glass', color: 0x96bac2 }, [roofPoint(18, 8.65, v1), roofPoint(49.5, 8.65, v1), roofPoint(49.5, 10.35, 8.7), roofPoint(18, 10.35, 8.7)], [0, 1, 0]);
    for (let u = 18; u <= 49.5; u += 1.1) beam([u, 8.65, v1], [u, 10.35, 8.7], .055, 0x93a398);
    beam([18, 10.35, 8.7], [49.5, 10.35, 8.7], .14, 0x93a398);
  }
  const roofV = 8.7, roofR = 7.25, roofBase = 8.65, rise = 3.3;
  for (let j = 0; j < 18; j++) {
    const a = PI * j / 18, b = PI * (j + 1) / 18;
    const va = roofV + roofR * Math.cos(a), vb = roofV + roofR * Math.cos(b);
    const ya = roofBase + rise * Math.sin(a), yb = roofBase + rise * Math.sin(b);
    K.quad({ tex: 'glass', color: 0x8ebfc7 }, [roofPoint(49.5, ya, va), roofPoint(63, ya, va), roofPoint(63, yb, vb), roofPoint(49.5, yb, vb)], [0, 1, 0]);
    beam([49.5, ya, va], [63, ya, va], .055, 0x8bacae);
    for (let u = 49.5; u <= 63; u += 1.5) beam([u, ya, va], [u, yb, vb], .08, white);
    for (const u of [49.5, 63]) {
      K.quad('glass', [roofPoint(u, roofBase, va), roofPoint(u, roofBase, vb), roofPoint(u, yb, vb), roofPoint(u, ya, va)], [U[0], 0, U[1]]);
      beam([u, ya, va], [u, yb, vb], .22, 0xc7c8b8);
    }
  }
  for (const v of [1.45, 15.95]) {
    wall(49.5, v, 63, v, 6.35, 8.65, { mat: 'glass', thick: .04, solid: false });
    beam([49.5, 8.65, v], [63, 8.65, v], .3, 0xc7c8b8);
    for (const u of [49.5, 54, 58.5, 63]) {
      beam([u, 6.4, v], [u, 8.65, v], .16, steel);
      beam([u, 6.4, v], [Math.min(63, u + 2.3), 8.65, v], .12, white);
    }
  }
  for (let u = 20; u <= 62; u += 6) {
    cylinder(u, 4.7, 0, .22, 8.6, steel);
    beam([u, 7.5, 1.7], [u, 9.7, 8.7], .22, { tex: 'wood', color: 0xa98860 });
    beam([u, 9.7, 8.7], [u, 7.5, 15.7], .22, { tex: 'wood', color: 0xa98860 });
    beam([u, 6.8, 4.7], [u, 9.0, 9.8], .18, { tex: 'wood', color: 0x9d7752 });
    beam([u, 8.1, 4.7], [u, 8.1, 13.6], .16, { tex: 'wood', color: 0xa98860 });
  }
  zone('데블스도어 센트럴시티', '1F', '리셉션 · 브루어리 · 오픈주방 · 화장실', 18, 1.5, 63, 15.9, 0, 11.95, 4);
  zone('데블스도어 센트럴시티', '2F', '라운지 · 바 · 프라이빗룸', 18.3, 1.8, 39.8, 9.2, 3.8, 7.4, 6);
  zone('데블스도어 센트럴시티', '2F', '홀 내부 계단 · 라운지', 18.3, 9.2, 31.2, 12.2, 3.8, 7.4, 6);

  // Photo 03: reception is encountered immediately inside the steel entrance.
  // A left-hand opening leads into the dining hall; the right wall is gridded glass.
  wall(31.8, 10.1, 40.3, 10.1, 0, 3.35, { mat: brick, thick: .14, openings: [{ at: 1.4, w: 2.1, y0: 0, y1: 2.8 }] });
  wall(40.3, 10.1, 40.3, 15.65, 0, 3.35, { mat: 'glass', thick: .05 });
  wall(31.8, 10.1, 31.8, 15.65, 0, 3.35, { mat: brick, thick: .14, openings: [{ at: 3.1, w: 1.05, y0: 0, y1: 2.6 }] });
  slab(31.9, 10.2, 40.2, 15.7, 0, { mat: { tex: 'tile', color: 0x9c9e94, gloss: .3 }, thick: .04 });
  // Facilities exist in the evidence; their side-of-hall arrangement is inferred.
  for (const [a, b, label] of [[55, 57.5, '남자 화장실'], [57.5, 60, '여자 화장실'], [60, 62.7, '흡연실']]) {
    const glass = a === 60;
    wall(a, 10.7, b, 10.7, 0, 2.85, { mat: glass ? 'glass' : brick, thick: .12, openings: [{ at: (b - a) / 2, w: 1.1, y0: 0, y1: 2.4 }] });
    wall(a, 10.7, a, 13.2, 0, 2.85, { mat: glass ? 'glass' : brick, thick: .12 });
    wall(a, 13.2, b, 13.2, 0, 2.85, { mat: glass ? 'glass' : brick, thick: .12 });
    slab(a, 10.7, b, 13.2, 2.85, { mat: 'ceiling', walk: false, thick: .1 });
    sign(label, (a + b) / 2, 10.61, 2.57, 1.55, .29, PI, { bg: '#343b37', fg: '#f3ebdb' });
    box((a + b) / 2 + .6, 11.25, 0, .08, 1, 2.35, glass ? 'glass' : 'wood', { solid: false });
  }
  wall(62.7, 10.7, 62.7, 13.2, 0, 2.85, { mat: 'glass', thick: .05 });
  // Keep the existing north–south u53 through-route and v9.3 main aisle clear.


  // The visible roof is made of raw quads; register its covered footprint for
  // area loading as well. This is not an extra rendered flat ceiling.
  K.phys.addCeiling(rect(18, 1.5, 63, 15.9), 8.65);
  zone('데블스도어 센트럴시티', '1F', '측면 출입구', 17.1, 6, 18, 11.4, 0, 3.4, 4);
  K = parkingKit;
  zone('동측 주차 안내사무실', '1F', '정산 부스', 99.8, 20.4, 102.2, 22.6, 0, 3.4, 2);

  K = diningKit;
  detail('데블스도어 홀 · 양조시설과 테이블', '1F', 0, 8.6, rect(18, 1.5, 63, 15.9), () => {
    // Rounded metal counter, tanks underneath, paper notices and warm pendants.
    box(37, 12.65, .72, 4.6, .8, .24, { tex: 'metal', color: 0x343c3d });
    for (const u of [34.8, 38.2, 39.2]) cylinder(u, 12.65, 0, .075, .96, steel, { solid: false });
    box(37, 12.65, .96, 4.8, .94, .16, { tex: 'metal', color: 0xb2beb9, gloss: .7 });
    beam([34.6, 1.02, 13.12], [39.4, 1.02, 13.12], .14, { tex: 'metal', color: 0xaab7b4, gloss: .7 });
    for (const u of [35.4, 36.4, 37.4]) cylinder(u, 12.65, .1, .3, .75, { tex: 'metal', color: 0xa6afaa }, { seg: 20, solid: false });
    const notices = ['메뉴 안내', '자리 안내', '음식 주문', '이용 안내', '주차 등록'];
    notices.forEach((t, i) => {
      const u = 34.95 + i * .66;
      box(u, 12.8, 1.12, .5, .09, .65, steel, { solid: false });
      sign(t, u, 12.86, 1.46, .44, .54, 0, { bg: '#e4dfcc', fg: '#493c32' });
    });
    box(39.75, 14.65, 0, .48, .42, .11, steel);
    box(39.75, 14.65, .11, .14, .14, 1.1, steel);
    sign(['대기 등록', '인원 선택'], 39.75, 14.7, 1.35, .48, .6, 0, { bg: '#f0eee2', fg: '#25322e', box: .08 });
    sign('리셉션 · 결제', 37, 13.14, .65, 2.1, .27, 0, { bg: null, fg: '#d9e2d8' });
    box(38.95, 12.7, 1.13, .48, .35, .16, steel, { solid: false });
    sign('결제', 38.95, 12.86, 1.42, .44, .32, 0, { bg: '#e8eee5', fg: '#313c37', box: .06 });
    for (let v = 10.15; v < 15.7; v += .68) box(40.25, v, 0, .08, .065, 3.35, steel, { solid: false });
    for (const y of [.8, 1.6, 2.4, 3.32]) box(40.25, 12.9, y, .08, 5.55, .065, steel, { solid: false });
    box(31.8, 13.2, 0, .08, 1.05, .8, { tex: 'wood', color: 0x754836 });
    box(31.8, 13.2, .8, .04, 1.05, 1.8, 'glass', { solid: false });
    for (const v of [12.67, 13.73]) box(31.8, v, .8, .1, .07, 1.8, 'wood', { solid: false });
    for (const y of [.8, 1.5, 2.6]) box(31.8, 13.2, y, .1, 1.05, .07, 'wood', { solid: false });
    sign('사무실', 31.91, 13.2, 1.65, .66, .22, PI / 2, { bg: '#663f2e', fg: '#e2cbb2' });
    for (const [u, v, h] of [[34.7, 12.5, 2.7], [35.5, 12.3, 2.9], [36.3, 12.7, 2.65], [37.1, 12.2, 2.85], [38, 12.5, 2.7], [38.8, 12.3, 2.9]]) {
      beam([u, 3.3, v], [u, h, v], .016, steel);
      cylinder(u, v, h - .16, .048, .16, { tex: 'emit', color: 0xffd5a0 }, { solid: false, seg: 10 });
    }
    // Existing long service counter is the open kitchen's customer-facing edge.
    for (const u of [32.5, 34.6, 36.7, 38.6]) {
      box(u, 2.25, 0, 1.65, 1, .9, { tex: 'metal', color: 0xa1aaa3 });
      box(u, 2.25, .9, 1.75, 1.1, .08, { tex: 'metal', color: 0xc2c9bf, gloss: .5 });
      if (u < 36) for (const du of [-.42, .42]) cylinder(u + du, 2.25, .99, .22, .05, steel, { solid: false, seg: 16 });
      else box(u, 2.25, .99, 1.2, .65, .04, 0x4a5553, { solid: false });
    }
    box(34.6, 2.3, 2.65, 5.9, 1.3, .42, { tex: 'metal', color: 0x8b9693 }, { solid: false });
    for (const u of [33, 36]) beam([u, 3, 2.3], [u, 3.5, 2.3], .35, { tex: 'metal', color: 0x77817c });
    sign('오픈주방', 35.1, 4.27, 2.5, 2.2, .32, 0, { bg: null, fg: '#d8ccb8' });
    const chef = W(36, 3.6); K.person(chef[0], 0, chef[1], { shirt: 0xe8e1d1, pants: 0x292d2d, rotY: ROT });
    for (const u of [56.25, 58.75]) {
      box(u, 12.7, 0, .62, .58, .43, 0xd4d7cf);
      box(u, 12.95, .43, .6, .15, .58, 0xe2e4dd);
      box(u - .65, 11.9, .8, .55, .55, .12, 0xd3d9d5);
    }
    for (const u of [60, 61.35, 62.7]) box(u, 13.2, 0, .055, .055, 2.85, steel, { solid: false });
    for (const y of [0, 2.8]) box(61.35, 13.2, y, 2.7, .06, .05, steel, { solid: false });
    cylinder(61.4, 12.3, 0, .16, .75, { tex: 'metal', color: 0x757e79 }, { seg: 16 });
    box(61.4, 13.1, 2.25, .65, .12, .35, 0x747e78, { solid: false });

    // The photos show copper brew kettles AND silver fermentation vessels.
    // Keep both finishes, the overhead pipework and a framed glass separation.
    wall(40.2, 4.1, 61.8, 4.1, 0, 3.45, { mat: 'glass', thick: .04, openings: [{ at: 12.8, w: 3, y0: 0, y1: 3.1 }] });
    for (const u of [40.2, 43.8, 47.4, 50.9, 55, 58.4, 61.8]) box(u, 4.1, 0, .06, .08, 3.45, steel, { solid: false });
    for (const [a, b] of [[40.2, 51.5], [54.5, 61.8]]) for (const y of [1.35, 2.6, 3.4]) beam([a, y, 4.1], [b, y, 4.1], .045, steel);
    for (let u = 42; u < 61; u += 3.65) {
      if (Math.abs(u - 53) < 2.5) continue; // mapped 2.5 m north–south passage
      const kettle = u < 47, tankColor = kettle ? 0xb8753d : 0xc5ceca;
      cylinder(u, 2.9, .55, .85, 2.4, { tex: 'metal', color: tankColor }, { seg: 24 });
      const [x, z] = W(u, 2.9);
      K.dome({ x, z, y: 2.95, rx: .85, rz: .85, ry: .4, mat: { tex: 'metal', color: kettle ? 0xce8d4c : 0xd7d8cf }, seg: 24, rings: 6 });
      for (const du of [-.57, .57]) box(u + du, 2.9, 0, .12, .6, .65, steel);
      for (const y of [.75, 2.7]) cylinder(u, 2.9, y, .87, .06, kettle ? 0x765336 : 0x66797b, { solid: false, seg: 24 });
      beam([u, 3.25, 2.9], [u, 3.6, 2.9], .11, copper);
      if (kettle) {
        beam([u, 3.5, 2.9], [u, 3.5, 4.55], .22, copper);
        beam([u, 3.5, 4.55], [u, 6.45, 4.55], .22, copper);
        beam([u, 6.45, 4.55], [u + .35, 6.8, 4.55], .22, copper);
        beam([u + .35, 6.8, 4.55], [u + 1.8, 6.8, 4.55], .22, copper);
      }
      beam([u, .65, 2.9], [u, .65, 3.8], .09, copper);
      box(u, 3.85, .58, .18, .08, .18, 0x963b2c, { solid: false });
    }
    beam([40.5, 3.6, 2.9], [62, 3.6, 2.9], .12, copper);
    for (const y of [5.8, 6.1]) beam([19, y, 1.9], [62, y, 1.9], .085, copper);
    // Service bar, backbar bottles, taps, glassware and a small parking-validation sign.
    box(25.2, 3.25, 0, 10, 1.25, 1.05, brick);
    box(25.2, 3.25, 1.05, 10.25, 1.45, .12, { tex: 'wood', color: 0x78512f });
    for (const y of [.7, 1.6, 2.5]) box(25.5, 1.9, y, 10, .5, .09, 'wood');
    for (let i = 0; i < 33; i++) cylinder(20.9 + (i % 11) * .85, 1.9, .8 + Math.floor(i / 11) * .9, .06, .24, [0x2b5140, 0x85572d, 0xd2b46b][i % 3], { solid: false, seg: 6 });
    for (const u of [24, 24.5, 25, 25.5, 26]) { beam([u, 1.2, 3.1], [u, 1.72, 3.1], .055, copper); beam([u, 1.7, 3.1], [u, 1.7, 3.4], .055, copper); }
    sign('데블스도어', 25.2, 4.02, .65, 3.6, .45, 0, { bg: null, fg: '#c6ab75' });
    // A long zinc-topped service counter faces the tables, with a break at the
    // mapped u53 passage. The return and original backbar make the visible L.
    for (const [a, b] of [[31.1, 50.8], [55, 61.4]]) {
      box((a + b) / 2, 4.75, 0, b - a, .75, 1.02, { tex: 'wood', color: 0x4c3627 });
      box((a + b) / 2, 4.75, 1.02, b - a + .1, .88, .12, { tex: 'metal', color: 0x858b85 });
      for (let u = a + .5; u < b - .4; u += 1.5) {
        beam([u - .5, .12, 5.14], [u + .5, .9, 5.14], .055, steel);
        beam([u + .5, .12, 5.14], [u - .5, .9, 5.14], .055, steel);
      }
    }
    box(30.3, 4.1, 0, .9, 2, 1.02, { tex: 'wood', color: 0x4c3627 });
    box(30.3, 4.1, 1.02, 1.02, 2.12, .12, { tex: 'metal', color: 0x858b85 });
    // Beverage dispenser, stacked tumblers, and a framed historical fee notice.
    box(59.6, 4.85, 1.15, .42, .4, .05, steel, { solid: false });
    cylinder(59.6, 4.85, 1.3, .23, .48, { tex: 'glass', color: 0xf0e9c7 }, { solid: false, seg: 20 });
    cylinder(59.6, 4.85, 1.78, .24, .045, steel, { solid: false, seg: 20 });
    for (const du of [-.17, .17]) box(59.6 + du, 4.85, 1.2, .025, .34, .16, steel, { solid: false });
    beam([59.6, 1.4, 5.03], [59.6, 1.4, 5.17], .025, copper);
    for (let i = 0; i < 18; i++) cylinder(58.15 + (i % 6) * .16, 4.65 + Math.floor(i / 6) * .16, 1.15, .06, .21 + .04 * (i % 3), 'glass', { solid: false, seg: 10 });
    K.texture('ge-fee-notice-2026', 768, 1024, (g, w, h) => {
      g.fillStyle = '#282a29'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ddc8a4'; g.fillRect(27, 28, w - 54, h - 56);
      g.strokeStyle = '#655446'; g.lineWidth = 3; g.strokeRect(42, 44, w - 84, h - 88);
      g.textAlign = 'center'; g.fillStyle = '#514337'; g.font = 'bold 48px sans-serif'; g.fillText('주차요금 정산 안내', w / 2, 115);
      g.textAlign = 'left'; g.font = 'bold 29px sans-serif'; g.fillText('▣ 기본요금', 65, 169);
      const row = (y, cols, widths, size = 26) => {
        let x = 64; g.font = `${size}px sans-serif`; g.textAlign = 'center';
        cols.forEach((s, i) => { g.fillStyle = '#65564d'; g.fillRect(x, y, widths[i], 53); g.strokeStyle = '#d7c4a5'; g.lineWidth = 1; g.strokeRect(x, y, widths[i], 53); g.fillStyle = '#f1e9d7'; g.fillText(s, x + widths[i] / 2, y + 36); x += widths[i]; });
      };
      row(190, ['구역', '기본요금'], [320, 320]);
      row(243, ['본관주차장', '15분당 1,500원'], [320, 320]);
      row(296, ['파미에주차장', '5분당 550원'], [320, 320]);
      g.textAlign = 'left'; g.fillStyle = '#514337'; g.font = 'bold 29px sans-serif'; g.fillText('▣ 기본요금', 65, 397);
      row(418, ['구분', '본관주차장', '파미에주차장'], [160, 240, 240], 24);
      for (let i = 1; i <= 3; i++) row(418 + 53 * i, [`${i}시간`, `${i * 5}만원 이상`, `${i * 5}만원 이상`], [160, 240, 240], 24);
      row(630, ['영화관', '3시간 3천원 할인권', '무료 불가'], [160, 240, 240], 21);
      g.fillStyle = '#514337'; g.textAlign = 'left'; g.font = '23px sans-serif';
      ['- 백화점 합산 가능', '- 주차등록 미인증시 출차 정산소에 영수증 제시', '- 무인정산소 경우 인터폰 사용', '- 주차 문의 : 02-6282-0555'].forEach((s, i) => g.fillText(s, 66, 750 + i * 40));
    }, [.34, .46], { facade: true });
    box(28.5, 3.7, 1.17, .39, .09, .52, steel, { solid: false });
    const feeCorners = [[28.33, 1.2, 3.75], [28.67, 1.2, 3.75], [28.67, 1.66, 3.75], [28.33, 1.66, 3.75]].map(([u, y, v]) => { const [x, z] = W(u, v); return [x, y, z]; });
    K.quad('ge-fee-notice-2026', feeCorners, [V[0], 0, V[1]]);
    function stool(u, v) {
      cylinder(u, v, .73, .22, .09, 'wood', { seg: 12 });
      for (const du of [-.14, .14]) for (const dv of [-.14, .14]) box(u + du, v + dv, 0, .035, .035, .73, steel, { solid: false });
      for (const dv of [-.15, .15]) beam([u - .16, .26, v + dv], [u + .16, .26, v + dv], .025, steel);
    }
    function table(u, v, w = 3.3) {
      // Across the hall, as in the photos; the previous lengthwise orientation
      // made every table collapse into one thin line in the comparison views.
      box(u, v, 1.02, 1.05, w, .12, { tex: 'wood', color: 0x785032 });
      for (const dv of [-w / 2 + .3, w / 2 - .3]) { box(u, v + dv, 0, .8, .085, 1.02, steel); beam([u - .4, .15, v + dv], [u + .4, .9, v + dv], .045, steel); }
      for (const dv of [-1.2, -.4, .4, 1.2]) for (const du of [-.87, .87]) stool(u + du, v + dv);
      for (const dv of [-.9, .9]) { box(u, v + dv, 1.15, .16, .22, .12, 0xc7b392, { solid: false }); cylinder(u + .22, v + dv, 1.15, .055, .18, 'glass', { solid: false, seg: 8 }); }
    }
    // Eight communal tables remain downstairs and two move to the lounge;
    // all eighty stools are kept. The main aisle at v9.3 and u53 stay open.
    for (const u of [23.6, 30.2, 42.5, 48.7, 57.5]) table(u, 7);
    for (const u of [42.5, 48.7]) table(u, 11.3);
    table(60.7, 7); // moved from the new toilet/smoking-room footprint
    for (const u of [21.4, 25.4, 29.4, 41.2, 45.2, 49.2, 57, 61]) {
      box(u, 15, 0, 2.5, .7, .42, { tex: 'wood', color: 0x5b4132 });
      box(u, 15, .42, 2.5, .75, .16, 0x675042);
      box(u, 15.35, .5, 2.5, .18, .65, 0x5a473c);
      box(u, 14.1, .68, 1.35, .75, .09, 'wood'); box(u, 14.1, 0, .12, .12, .68, steel);
    }
    // 176 individual bulbs on sagging cables, plus dark ventilation ducts.
    for (const v of [5.5, 8.5, 11.5, 14.5]) {
      const cableY = u => 7.18 - .36 * Math.sin(PI * ((u - 19) % 8.8) / 8.8);
      for (let i = 0; i < 44; i++) { const u = 19 + i, y = cableY(u); cylinder(u, v, y - .12, .052, .1, { tex: 'emit', color: 0xffcd80 }, { solid: false, seg: 8 }); beam([u, y, v], [u, y - .12, v], .012, steel); }
      for (let u = 19; u < 62; u += .5) beam([u, cableY(u), v], [u + .5, cableY(u + .5), v], .013, steel);
    }
    for (const v of [5, 12.8]) { beam([19, 8.05, v], [62, 8.05, v], .46, { tex: 'metal', color: 0x414b50 }); for (let u = 21; u < 62; u += 4) beam([u, 8.05, v], [u, 7.7, v + .5], .22, steel); }
    for (const u of [25, 33, 41, 49, 59]) for (const v of [5, 14.6]) sign(['쓱데이', '쓱토버페스트', "DEVIL'S DOOR"], u, v, 5.6, .8, 1.85, PI / 2, { bg: '#b52f40', fg: '#fff1d6', twoSided: true });
    sign(['쓱데이 · 쓱토버페스트', "DEVIL'S DOOR"], 18.3, 8.8, 5.0, 5.2, .95, PI / 2, { bg: '#c74150', fg: '#fff0da', twoSided: true });
    for (const u of [23.4, 43.2, 59]) {
      beam([u, 3.55, 15.55], [u, 3.55, 15.12], .045, steel);
      box(u, 15.12, 2.95, .3, .28, .48, { tex: 'emit', color: 0xffcf87 }, { solid: false });
      for (const du of [-.17, .17]) for (const dv of [-.16, .16]) box(u + du, 15.12 + dv, 2.91, .035, .035, .55, steel, { solid: false });
      for (const y of [2.91, 3.46]) box(u, 15.12, y, .4, .36, .05, steel, { solid: false });
    }
    const diners = [[22.73, 6.6], [24.47, 7.4], [29.33, 6.6], [31.07, 7.4], [41.63, 6.6], [43.37, 7.4], [47.83, 11.7], [49.57, 10.9], [56.63, 6.6], [58.37, 7.4], [25.4, 15], [45.2, 15], [57, 15]];
    diners.forEach(([u, v], i) => { const [x, z] = W(u, v); K.person(x, 0, z, { sit: true, shirt: [0x7c4540, 0x384a55, 0xc4b493, 0x55584b][i % 4], pants: 0x292f36, rotY: ROT + (i % 2 ? PI / 2 : -PI / 2) }); });
    for (const [u, v] of [[39, 13.2], [60.8, 9.2]]) { const [x, z] = W(u, v); K.person(x, 0, z, { shirt: 0x44494b, rotY: ROT + PI / 2 }); }
    const [x, z] = W(26, 2.55); K.person(x, 0, z, { shirt: 0x333e46, rotY: ROT });
    // Menu stand is off the door approach, not in its opening.
    box(32, 16.6, 0, .75, .55, .1, steel); box(32, 16.6, .1, .07, .07, 1.45, steel);
    sign(['데블스도어', '수제맥주 · 식사', '피자 · 버거'], 32, 16.62, 1.3, .72, 1.5, 0, { bg: '#25323b', fg: '#eee5cf' });
  });
  detail('데블스도어 2층 라운지 · 바 · 프라이빗룸', '2F', 3.8, 7.5, rect(18.3, 1.8, 39.8, 12.2), () => {
    // Six original gallery tables are retained, now grouped into rooms/lounges.
    for (const [u, v] of [[21, 3.25], [25, 3.25], [31, 3.25], [36, 3.25], [33.3, 7], [33.3, 5.2]]) {
      box(u, v, 4.53, 3.5, .9, .1, { tex: 'wood', gloss: .3 });
      for (const du of [-1.25, 1.25]) box(u + du, v, 3.8, .07, .6, .73, steel);
      for (const du of [-1, 0, 1]) { box(u + du, v - .75, 4.2, .45, .4, .09, 'wood'); box(u + du, v - .95, 4.29, .45, .07, .55, steel, { solid: false }); }
    }
    // Two communal tables displaced by the indoor stair are moved upstairs.
    for (const u of [21.6, 27.5]) {
      box(u, 7.2, 4.82, 1.05, 3.3, .12, { tex: 'wood', color: 0x785032, gloss: .3 });
      for (const dv of [-1.35, 1.35]) { box(u, 7.2 + dv, 3.8, .8, .085, 1.02, steel); beam([u - .4, 3.95, 7.2 + dv], [u + .4, 4.7, 7.2 + dv], .045, steel); }
      for (const dv of [-1.2, -.4, .4, 1.2]) for (const du of [-.87, .87]) {
        cylinder(u + du, 7.2 + dv, 4.53, .22, .09, 'wood');
        for (const a of [-.14, .14]) for (const b of [-.14, .14]) box(u + du + a, 7.2 + dv + b, 3.8, .035, .035, .73, steel, { solid: false });
        for (const b of [-.15, .15]) beam([u + du - .16, 4.06, 7.2 + dv + b], [u + du + .16, 4.06, 7.2 + dv + b], .025, steel);
      }
    }
    for (const u of [21.6, 27.5]) for (const dv of [-.9, .9]) { box(u, 7.2 + dv, 4.95, .16, .22, .12, 0xc7b392, { solid: false }); cylinder(u + .22, 7.2 + dv, 4.95, .055, .18, 'glass', { solid: false, seg: 8 }); }
    box(29.25, 2.35, 3.8, 1.05, .65, 1.05, { tex: 'wood', color: 0x594330 });
    box(29.25, 2.35, 4.85, 1.2, .8, .1, { tex: 'metal', gloss: .5 });
    for (const u of [28.9, 29.2, 29.5]) cylinder(u, 2.35, 4.95, .06, .26, 0x41634d, { solid: false, seg: 8 });
    sign('프라이빗룸', 22.6, 1.68, 5.6, 3.4, .5, 0, { bg: null, fg: '#dec69f' });
    sign('라운지 · 바', 34, 1.68, 5.6, 2.6, .5, 0, { bg: null, fg: '#dec69f' });
  });

  K = parkingKit;
  // Parking furniture is lazy, while all decks, ramps and guardrails already exist.
  // Rounded wheel profiles and sloping cabin glass replace the kit's cuboid car
  // silhouette locally; the chassis remains solid in the same parking stalls.
  function parkingCar(u, v, y, parallel, i, grade=0) {
    const [x,z]=W(u,v);
    const color=[0xd2d5d4,0x28323c,0xf0eee6,0x666c72,0x715850][i%5];
    gardenParkedCar(K,x,z,y,ROT+(parallel?PI/2:0),color,'gyeongbu_east',grade);
  }
  // Nose-in surface spaces face the garden. Pitch each parked car to the
  // actual finished slope between its two axle positions.
  // Only the stalls beside this building: further west the lot belongs to streets and is not
  // drawn from below, so cars there appeared to float when seen from the ground-level strip.
  for(const [i,s] of [306.5,334.3,349.9,355.1].entries()){
    // This stall is a documented game approximation. Keep it vacant so
    // the bumper cannot occupy the mapped jog around the stair bay.
    if(s===306.5)continue;
    const v=23.2,[x,z]=gardenPoint(s,v),dx=x-333.85,dz=z-16.3;
    const lo=gardenSurface(s,v-1.47),hi=gardenSurface(s,v+1.47);
    parkingCar(dx*U[0]+dz*U[1],dx*V[0]+dz*V[1],(hi+lo)/2+.07,false,i+3,(hi-lo)/2.94);
  }
  function parkingBollard(u, v, red = true) {
    cylinder(u, v, 0, .13, .06, 0x494b48, { seg: 12 });
    cylinder(u, v, .06, .065, .82, red ? 0xda653d : 0x323b40, { seg: 10 });
    for (const y of [.45,.7]) cylinder(u, v, y, .068, .09, 0xe7e5d9, { solid: false, seg: 10 });
  }
  for (const y of [0, secondDeck]) detail('북측 개방 주차층 · 차량과 조명', y === 0 ? '1F' : '2F', y, y + secondDeck-.1, rect(16.8, -4.5, 64.4, 1.3), () => {
    // Four parallel cars leave over 3 m between their sides and the front
    // struts. The hall's u53 passage stays clear on both levels.
    for (const [i, u] of [24, 34, 44, 59].entries()) parkingCar(u, -.05, y, true, i);
    // Mount the lights just below the concrete slab soffit.
    for (const v of [-2.8, -.65]) box(40.6, v, y + secondDeck-.34, 47.6, .065, .025, { tex: 'emit', color: 0xe4e9e2 }, { solid: false });
  });
  for (const [floor, y] of [['1F', 0], ['2F', secondDeck], ['3F', thirdDeck]]) detail(`${floor} 주차 구획 · 차량 · 안내`, floor, y, Math.min(y+secondDeck-.1,gardenLevel-.01), footprint, () => {
    const stalls = [];
    for (const u of [4.5, 7.3, 10.1]) stalls.push([u, 10]);
    if (y === 0) for (const u of [72, 77.6, 83.2, 88.8, 94.4]) stalls.push([u, 9.7]);
    if (y === secondDeck) for (const u of [72, 77.6, 83.2, 88.8, 94.4]) stalls.push([u, 14.1]);
    if (y === thirdDeck) for (const u of [72, 77.6, 83.2, 88.8, 94.4]) stalls.push([u, 3.15]);
    let i = 0;
    for (const [u, v] of stalls) {
      const isParallel = u > 60 && y === secondDeck;
      const w = isParallel ? 5.3 : 2.5, d = isParallel ? 2.4 : 5.05;
      for (const du of [-w / 2, w / 2]) box(u + du, v, y + .018, .08, d, .009, 0xeee9d8, { solid: false });
      box(u, v - d / 2, y + .018, w, .08, .009, 0xeee9d8, { solid: false });
      box(u, v - d / 2 + .4, y, w * .6, .14, .1, 0x333938, { solid: false });
      parkingCar(u, v, y, isParallel, i++);
    }
    const ceiling = Math.min(y+secondDeck-.32,gardenLevel-.56);
    for (const u of [5,10,71,77,83,89,95,102]) for (const v of [12.5,15.9]) {
      box(u, v, ceiling - .25, 1.5, .17, .07, 0x6d7474, { solid: false });
      for (const dv of [-.05,.05]) box(u, v+dv, ceiling - .28, 1.35, .035, .025, { tex: 'emit', color: 0xeaf0e3 }, { solid: false });
      for (const du of [-.55,.55]) beam([u+du,ceiling-.18,v], [u+du,ceiling,v], .015, steel);
    }
    for (const v of [12.1,12.7]) beam([68,ceiling-.13,v],[103,ceiling-.13,v],.055,0x737c7e);
    for (let u=68;u<103;u+=.65) beam([u,ceiling-.13,12.1],[u,ceiling-.13,12.7],.035,0x737c7e);
    floorText('천천히', 65.3, 14.6, y + .025, 2, .85);
    floorText('↑', 101.7, 8.7, y + .025, 1.3, 2.5);
    if (y === 0) {
      // The photo shows a real glazed booth beside the exit, not in the lane.
      box(101,10.8,0,1.85,1.7,.14,0x5e6463);
      box(101,10.8,.14,1.75,1.6,.8,0xe1d5b8);
      box(101,10.8,.94,1.73,1.58,1.3,{tex:'glass',color:0x667d85},{solid:false});
      for (const du of [-.9,.9]) for (const dv of [-.85,.85]) box(101+du,10.8+dv,.12,.12,.12,2.55,0x717875);
      box(101,10.8,2.45,2.05,1.92,.18,0x777d7b,{solid:false});
      sign(['공영주차장','안내사무실'],101,11.68,2.22,1.55,.42,0,{bg:'#e7dfc7',fg:'#272a27'});
      sign(['반포천 공영주차장','주차 이용 안내'],101,11.68,.54,1.45,.5,0,{bg:'#e4e1d6',fg:'#383e3d'});
      sign('안내',101,11.7,1.05,.34,.17,0,{bg:'#eae8df',fg:'#3d4545'});
      for(const u of [102.2,102.8]) {
        box(u,12.4,0,.4,.4,.05,0x8e3a30,{solid:false});
        for(let j=0;j<10;j++) {
          const a=PI*2*j/10,b=PI*2*(j+1)/10;
          const conePoint=(r,y,t)=>{const [x,z]=W(u+r*Math.cos(t),12.4+r*Math.sin(t));return[x,y,z];};
          for(const [lo,hi,r0,r1,mat] of [[.05,.4,.19,.115,0xd85538],[.4,.53,.115,.09,0xeee7d2],[.53,.8,.09,.035,0xd85538]])
            K.quad(mat,[conePoint(r0,lo,a),conePoint(r0,lo,b),conePoint(r1,hi,b),conePoint(r1,hi,a)],[Math.cos(a),.2,Math.sin(a)]);
        }
      }
      // Payment reader beside the street-level entrance at the north end
      // of the stone return wall. Keep the driveway itself clear.
      box(103.45,1.2,0,.42,.39,1.18,0x526067);
      box(103.45,1.2,1.18,.46,.43,.10,0x353d40,{solid:false});
      sign('출구',103.7,1.2,.93,.31,.21,PI/2,{bg:'#232d30',fg:'#f3ebcc'});
      for(const edge of [-3.58,1.02]) parkingBollard(105.2,edge);
    }
  });

  // Roadview-specific curb equipment, with gaps at the mapped access u53.
  slab(34, -13.25, 55, -11.75, 0, { mat: 'ge-pavers', thick: .12 });
  for (const u of [41.8, 44, 46.2]) {
    for (const du of [-.5, .5]) {
      cylinder(u + du, -13, 0, .045, .66, 0xbac2bd, { seg: 10 });
      cylinder(u + du, -13, .12, .047, .15, 0xd6af36, { solid: false, seg: 10 });
    }
    beam([u - .42, .75, -13], [u + .42, .75, -13], .09, 0xbac2bd);
    for (const side of [-1, 1]) for (let j = 0; j < 4; j++) {
      const a = j * PI / 8, b = (j + 1) * PI / 8;
      beam([u + side * (.42 + .08 * Math.cos(a)), .67 + .08 * Math.sin(a), -13],
        [u + side * (.42 + .08 * Math.cos(b)), .67 + .08 * Math.sin(b), -13], .09, 0xbac2bd);
    }
  }
  for (const [a, b] of [[.5, 50.8], [55.2, 104.2]]) {
    for (let u = a; u <= b; u += 2.4) cylinder(u, -4.9, 0, .035, .9, 0x9da7a6, { seg: 8 });
    for (const y of [.42, .86]) beam([a, y, -4.9], [b, y, -4.9], .045, 0x9da7a6);
  }
  // The close coach row is separate from gyeongbu's distant parking stock.
  buildYardEdge(K);
  K.spawn({name:'동측 주차빌딩 로드뷰',x:364.9,y:0,z:-20.1,yaw:204*PI/180});
  spawn('데블스도어 정문', 36, 18.3, gardenLevel);
  spawn('데블스도어 홀', 36, 9.3, gardenLevel, 1, 0);
  spawn('데블스도어 2층 라운지', 30.4, 11.55, gardenLevel+3.8, 0, -1);
  spawn('주차빌딩 2층', 65.3, 14.7, secondDeck, 1, 0);
  spawn('주차빌딩 3층', 65.5, 14.7, thirdDeck, 1, 0);
  spawn('주차빌딩 계단', 2, 8, 0, 0, -1);
}

function buildYardEdge(K) {
  // Preserve the surveyed lot-edge alignment. The first coach row is only
  // 3.1 m behind the back of the hedge; the old distant stock stays in gyeongbu.
  const a = [349.86, -16.63], b = [425.07, -53.16], PI = Math.PI;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len;
  const nx = -uz, nz = ux, rot = Math.atan2(nx, nz), P = (t, off) => [a[0] + ux * t + nx * off, a[1] + uz * t + nz * off];
  // NEW-2: the roadview continues beyond the OSM lot corner. Extend on the
  // same tangent; the existing main-module bridge is ~45 m north of this end.
  const edgeStart = -40, edgeEnd = len - 3;
  const poly = (t0, o0, t1, o1) => [P(t0, o0), P(t1, o0), P(t1, o1), P(t0, o1)];
  const areas = K.osm.areas.filter(v => [1173093432, 1173093434].includes(v.id));
  const reserved = (x, z) => areas.some(v => K.pointInPoly(x, z, v.poly));
  const bp = (D, t, off, y, w, d, h, mat, solid = false) => { const [x,z] = P(t, off); D.box({x,z,y,w,d,h,rotY:rot,mat,solid}); };
  for (let t = edgeStart; t < edgeEnd; t += 1.6) {
    const [x,z] = P(t,.9); if (reserved(x,z)) continue;
    bp(K,t,.9,0,1.6,1.1,.16,0x8c9185,true);
    // Collision follows only the lower body; the irregular leaf cap is detail.
    bp(K,t,.9,.16,1.62,.94,1.02,'ge-privet',true);
    const [fx,fz]=P(t,.28);K.cyl({x:fx,z:fz,y:0,r:.025,h:1.3,mat:0x777d72,seg:6,solid:false});
  }
  for (const y of [.45,.95,1.25]) {const p=P(edgeStart,.28),q=P(edgeEnd,.28);K.wall(...p,...q,y,y+.025,{mat:0x7d8777,thick:.025,solid:false});}
  // ge-T02/T03: pink paint lies in the asphalt about 3.5 m off the hedge,
  // separate from the nearer bollard pavers and their single yellow edge.
  for (const off of [1.65,1.92]) K.hpoly(0xd7b741,poly(edgeStart,off,edgeEnd,off+.1),.036);
  K.hpoly(0xb9717d,poly(edgeStart,4.9,edgeEnd,5.6),.035);
  K.hpoly(0xd5b847,poly(edgeStart,8.94,edgeEnd,9.06),.037);
  K.texture('ge-airy-leaves',128,128,(g,w,h)=>{
    const r=K.rand(1717);g.clearRect(0,0,w,h);
    for(let i=0;i<170;i++){
      g.fillStyle=['#8cc04acc','#7fae45e0','#6e9d3ccc','#a1c75cbb'][i%4];
      g.beginPath();g.ellipse(r()*w,r()*h,2+r()*3,1.5+r()*2,r()*PI,0,PI*2);g.fill();
    }
  },[1.2,1.2],{transparent:true,doubleSide:true});
  // Slender trunks are structural; all branch/leaf work is in the lazy group.
  for(let t=-40;t<edgeEnd;t+=5){
    const [x,z]=P(t,.85);if(reserved(x,z))continue;
    K.cyl({x,z,y:.16,r:.12,h:12.6+Math.sin(t)*.55,mat:0x7c8172,seg:9});
  }
  K.detail({name:'차고지 경계 · 가로수와 근접 버스열',floor:'1F',y0:0,y1:15,poly:poly(-50,-10,len+8,13.2)},D=>{
    const xyz=(t,off,y)=>{const[x,z]=P(t,off);return[x,y,z];};
    const tube=(a,b,r,mat)=>{
      const A=new D.THREE.Vector3(...a),B=new D.THREE.Vector3(...b),dir=B.clone().sub(A).normalize();
      const ref=Math.abs(dir.y)>.95?new D.THREE.Vector3(1,0,0):new D.THREE.Vector3(0,1,0);
      const X=new D.THREE.Vector3().crossVectors(dir,ref).normalize(),Y=new D.THREE.Vector3().crossVectors(dir,X).normalize();
      const at=(p,q)=>p.clone().addScaledVector(X,Math.cos(q)*r).addScaledVector(Y,Math.sin(q)*r).toArray();
      for(let i=0;i<6;i++){const q=i*PI/3,q1=(i+1)*PI/3,n=X.clone().multiplyScalar(Math.cos((q+q1)/2)).addScaledVector(Y,Math.sin((q+q1)/2));D.quad(mat,[at(A,q),at(B,q),at(B,q1),at(A,q1)],n.toArray());}
    };
    // Rotated ellipsoids use the hedge tangent, not world x/z. This lets the
    // 1.08 m long caps overlap at 1.6 m pitch without overhanging the kerb.
    const leafCap=(t,off,y,along,across,rise,mat)=>{
      const rings=4,seg=12;
      const point=(a,b)=>xyz(t+Math.cos(a)*Math.cos(b)*along,off+Math.cos(a)*Math.sin(b)*across,y+Math.sin(a)*rise);
      for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){
        const a0=-PI/2+j*PI/rings,a1=-PI/2+(j+1)*PI/rings,b0=i*PI*2/seg,b1=(i+1)*PI*2/seg;
        const am=(a0+a1)/2,bm=(b0+b1)/2,nt=Math.cos(am)*Math.cos(bm)/along,no=Math.cos(am)*Math.sin(bm)/across,ny=Math.sin(am)/rise;
        const n=new D.THREE.Vector3(ux*nt+nx*no,ny,uz*nt+nz*no).normalize();
        D.quad(mat,[point(a0,b0),point(a0,b1),point(a1,b1),point(a1,b0)],n.toArray(),[[i/seg,j/rings],[(i+1)/seg,j/rings],[(i+1)/seg,(j+1)/rings],[i/seg,(j+1)/rings]]);
      }
    };
    for(let t=edgeStart;t<edgeEnd;t+=1.6){
      const[x,z]=P(t,.9);if(reserved(x,z))continue;
      leafCap(t+.08*Math.sin(t),.9,1.2+.035*Math.sin(t*1.7),1.08,.58,.2,'ge-privet');
      for(const [dt,off] of [[-.45,.68],[.4,1.08]]){
        leafCap(t+dt,off,1.2+.04*Math.sin(t),.72,.38,.13,t%3<1.5?0x4d7a2e:0x7fae45);
      }
    }
    for(let t=-40;t<edgeEnd;t+=5){
      const[x,z]=P(t,.85);if(reserved(x,z))continue;
      const h=13.8+Math.sin(t)*.55;
      for(let k=0;k<12;k++){
        const y=4.6+k*.72,angle=k*2.4+t,spread=(k<7?1.3:1.05)*(1+.24*Math.sin(k));
        const dt=Math.cos(angle)*spread,off=.85+Math.sin(angle)*spread;
        tube(xyz(t,.85,y-.8),xyz(t+dt,off,y+.55),.026+(11-k)*.003,0x7c8172);
        const[cx,cz]=P(t+dt,off);D.dome({x:cx,z:cz,y:y+.55,rx:1.15,rz:1.05,ry:1.5,mat:'ge-airy-leaves',hemi:false,seg:10,rings:5});
      }
      D.dome({x,z,y:h-1.2,rx:.85,rz:.8,ry:1.35,mat:'ge-airy-leaves',hemi:false,seg:10,rings:5});
    }
    function coach(t,off){
      const [x,z]=P(t,off), color=0xf2f2ee;
      D.parkedModel({x,z,rotY:Math.atan2(ux,uz),kind:'bus',color,size:[2.5,3.45,12]},()=>drawCoach(t,off,color));
    }
    function drawCoach(t,off,body){
      const p=(u,h,v)=>xyz(t+u,off+v,h), window=0x23303a;
      const shape=[[-6,-.92],[-5.65,-1.25],[5.65,-1.25],[6,-.92],[6,.92],[5.65,1.25],[-5.65,1.25],[-6,.92]].map(([u,v])=>P(t+u,off+v));
      D.prism(shape,.44,3.45,{mat:body,solid:true});
      bp(D,t-.9,off,3.45,2.3,1.7,.16,0xd8deda);
      for(const side of [-1,1]){
        const n=[side*nx,0,side*nz],v=side*1.258;
        const panel=(mat,u0,y0,u1,y1,d=.0)=>D.quad(mat,[p(u0,y0,v+side*d),p(u1,y0,v+side*d),p(u1,y1,v+side*d),p(u0,y1,v+side*d)],n);
        panel(window,-5.6,1.72,5.6,3.14);
        panel(0x2a5fb0,-5.65,3.14,5.65,3.34,.004);
        // Pale folded curtains are visible above the hedge, behind thin dividers.
        for(let u=-5.3;u<5.1;u+=1.34){
          panel(0x939e99,u,1.82,u+.99,2.86,.008);
          for(let j=0;j<7;j++)panel(j%2?0x738581:0xb3beb4,u+j*.14,1.83,u+j*.14+.045,2.85,.01);
          panel(0x273e44,u+1.05,1.73,u+1.095,3.13,.012);
        }
        panel(0x2a5fb0,-5.65,.55,5.65,.8,.015);
        D.quad(0xd23a2f,[p(-5.6,1.55,v+side*.017),p(-2.3,1.55,v+side*.017),p(.15,.81,v+side*.017),p(-1.3,.81,v+side*.017)],n);
        D.quad(0x2a5fb0,[p(-2.2,1.55,v+side*.018),p(-.6,1.55,v+side*.018),p(2.1,.81,v+side*.018),p(.4,.81,v+side*.018)],n);
        for(const u of [-3.8,3.8]){
          for(let k=0;k<14;k++){
            const q=k*PI/7,q1=(k+1)*PI/7;
            const w=(r,a)=>p(u+r*Math.cos(a),.55+r*Math.sin(a),side*1.285);
            D.quad(0x1b2122,[p(u,.55,side*1.285),w(.55,q),w(.55,q1),p(u,.55,side*1.285)],n);
            D.quad(0x929d9c,[p(u,.55,side*1.29),p(u+.29*Math.cos(q),.55+.29*Math.sin(q),side*1.29),p(u+.29*Math.cos(q1),.55+.29*Math.sin(q1),side*1.29),p(u,.55,side*1.29)],n);
          }
        }
        for(let u=-2.8;u<4;u+=1.8){panel(0xa9b4b0,u,.88,u+.025,1.62,.02);panel(0x46514e,u+.7,1.43,u+1.05,1.48,.025);}
      }
      for(const end of [-1,1]){
        const n=[end*ux,0,end*uz],u=end*6.015;
        D.quad(window,[p(u,1.32,-.9),p(u,1.32,.9),p(u,3.12,.9),p(u,3.12,-.9)],n);
        for(const side of [-1,1])bp(D,t+end*6.02,off+side*.72,.7,.035,.32,.18,end===1?0xf0edc8:0xb62c27);
      }
    }
    // Retain the eight original coaches per row and add three to the WSW end.
    // Exact count and fleet allocation remain approximate.
    for(let i=-3;i<8;i++){coach(-6+i*12.4,-4);coach(-3+i*12.4,-8);}
  });
  K.spawn({name:'버스 차고지 생울타리 · 남서',x:364.9,y:0,z:-20.1,yaw:80*PI/180});
  K.spawn({name:'버스 차고지 생울타리 · 북동',x:364.9,y:0,z:-20.1,yaw:334*PI/180});
  // Exterior scenery extends beyond the lot corner; gameplay/area bounds stay
  // at the existing surveyed lot so no shared metadata handoff is required.
  K.zone({name:'경부선 동측 차고지 경계',floor:'1F',sub:'생울타리 · 가로수 · 보행로',poly:poly(0,0,len,13.2),y0:0,y1:5,priority:2});
}

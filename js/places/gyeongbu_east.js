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
  const white = 0xdcded7, steel = 0x30383c, copper = 0xa9693d;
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
  // The public garage and restaurant share a frame, not a finish. Small
  // repeated marks are baked once at build time, with real beams and reveals.
  const skin = (u,v,y,w,d,h,mat) => box(u,v,y,w,d,h,mat,{solid:false});
  const disc = (u,v,y,r,h,mat,seg=10) => cylinder(u,v,y,r,h,mat,{solid:false,seg});
  const point = (u,y,v) => { const [x,z] = W(u,v); return [x,y,z]; };
  const uv = [[0,0],[1,0],[1,1],[0,1]];
  const panel = (u0,v0,u1,v1,y0,y1,mat,face=1) => {
    const d=Math.hypot(u1-u0,v1-v0), a=(u1-u0)/d, b=(v1-v0)/d;
    K.quad(mat,[point(u0,y0,v0),point(u1,y0,v1),point(u1,y1,v1),point(u0,y1,v0)],
      [face*(a*V[0]-b*U[0]),0,face*(a*V[1]-b*U[1])],uv);
  };
  const patch = (u,v,y,w,d,mat) => K.quad(mat,rect(u-w/2,v-d/2,u+w/2,v+d/2).map(([x,z])=>[x,y,z]),[0,1,0],uv);
  const fleck=(g,w,h,r,n,light,dark,len=2)=>{
    for(let i=0;i<n;i++){
      g.fillStyle=i%2?light:dark;
      g.fillRect(w*r(),h*r(),.3+r()*len,.4+r()*1.2);
    }
  };
  K.texture('ge-brick',512,512,(g,w,h)=>{
    const r=K.rand(818),bw=w/7,bh=h/20;
    g.fillStyle='#918175';g.fillRect(0,0,w,h);
    const tones=['#9a6351','#ae7b59','#91583c','#9e6b55','#75473c','#ad8163','#aa724f','#805e52'];
    for(let j=0;j<20;j++)for(let i=0;i<7;i++){
      const tone=tones[Math.floor(r()*tones.length)],y=j*bh;
      for(let x=(i+(j%2)*.5)*bw;x>-bw;x-=w){
        g.fillStyle='#635143';g.fillRect(x+.5,y+.5,bw-1,bh-1);
        g.fillStyle=tone;g.fillRect(x+1,y+1.8,bw-2,bh-3.2);
        g.fillStyle='#f4d3b155';g.fillRect(x+1,y+1.8,bw-2,1.1);
        g.fillStyle='#34271d60';g.fillRect(x+1,y+bh-3,bw-2,1.5);
        for(let n=0;n<16;n++){
          g.fillStyle=n%2?'#f9e1c01c':'#472b222e';
          g.fillRect(x+1+r()*(bw-10),y+2+r()*(bh-6),3+r()*6,1+r()*3);
        }
      }
    }
    fleck(g,w,h,r,26000,'#fff6df24','#39241833');
  },[1.6,1.5]);
  K.texture('ge-epoxy',512,512,(g,w,h)=>{
    const r=K.rand(6358);
    g.fillStyle='#777e79';g.fillRect(0,0,w,h);
    for(let i=0;i<150;i++) {
      const x=w*r(),y=h*r(),size=12+73*r(),grad=g.createRadialGradient(x,y,0,x,y,size);
      grad.addColorStop(0,i%2?'#c9c8b524':'#26262019');grad.addColorStop(1,'#89878400');
      g.fillStyle=grad;g.fillRect(x-size,y-size,size*2,size*2);
    }
    g.strokeStyle='#252d2733';g.lineWidth=1.1;g.strokeRect(.4,.4,w-.8,h-.8);
    fleck(g,w,h,r,26000,'#fcffe517','#161c221f');
    for(let i=0;i<60;i++){
      g.strokeStyle=i%2?'#2524220d':'#fffff810';g.lineWidth=1+3*r();
      const x=r()*w,y=r()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+r()*25,y+r()*10);g.stroke();
    }
  },[3.25,3.25]);
  K.texture('ge-deck-pan',256,256,(g,w,h)=>{
    g.fillStyle='#666b6c';g.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=32){
      g.fillStyle='#51555b';g.fillRect(i,0,7,h);
      g.fillStyle='#878984';g.fillRect(i+6,0,2,h);
      g.fillStyle='#393f43';g.fillRect(i+8,0,1,h);
    }
    g.fillStyle='#454747';g.fillRect(0,0,w,3);
    for(let i=3;i<w;i+=32){g.fillStyle='#222629';g.fillRect(i,7,3,3);}
    fleck(g,w,h,K.rand(145),4200,'#ffffff11','#1214161c');
  },[1.45,2.9]);
  K.texture('ge-oak',512,512,(g,w,h)=>{
    const r=K.rand(442);g.fillStyle='#291912';g.fillRect(0,0,w,h);
    for(let row=0;row<16;row++){
      const off=r()*256,y=row*32;
      for(let j=0;j<2;j++){
        const colour=['#885433','#6f432b','#976343','#815334','#6d4126','#77482e'][Math.floor(6*r())];
        for(let x=j*256+off;x>-256;x-=w){
          g.fillStyle=colour;g.fillRect(x+.6,y+.8,255,30.9);
          for(let i=0;i<76;i++){
            const t=y+1+r()*30,l=x+r()*144;
            g.fillStyle=i%2?'#f2cd9d21':'#30150938';g.fillRect(l,t,r()*105,.4+r()*.55);
          }
          for(const a of [x+4,x+252])for(const b of [y+6,y+27]){g.fillStyle='#291912ae';g.fillRect(a,b,1.8,1.8);}
        }
      }
    }
    fleck(g,w,h,r,12800,'#ffedcb16','#0000001c',4);
  },[3.3,2.45]);
  // One smooth profile per lamp/occluder, projected at its actual support
  // height. No point lights, orphaned light meshes or frame-by-frame draws.
  function pool(key,color,opacity) {
    const tex=K.T.custom(key+'-mask',128,128,(g,w,h)=>{
      const grad=g.createRadialGradient(64,64,0,64,64,64);
      for(const [t,a] of [[0,1],[.27,.82],[.6,.36],[1,0]]) grad.addColorStop(t,'rgba(255,255,255,'+a+')');
      g.fillStyle=grad;g.fillRect(0,0,w,h);
    },[1,1]).tex;
    const mat=new K.THREE.MeshBasicMaterial({map:tex,color,transparent:true,opacity,depthWrite:false,side:K.THREE.DoubleSide});
    K.material(key,mat);
    return mat;
  }
  pool('ge-contact',0x150f0a,.48);
  const amber=pool('ge-warm',0xffc779,.29);
  const cool=pool('ge-milk',0xc7e5ec,.16);
  const hazard=pool('ge-red',0xf42d19,.4);
  const glassMat = (key,color,opacity)=>{
    const m=new K.THREE.MeshPhongMaterial({color,opacity,transparent:true,depthWrite:false,side:K.THREE.DoubleSide,
      emissive:0x2b4551,specular:0xd3e3e6,shininess:90});
    K.material(key,m);return m;
  };
  glassMat('ge-glass',0xb5cfcc,.13);
  const deckGlass=glassMat('ge-blue-deck-glass',0x36566b,.5);
  const skylight=glassMat('ge-glass-roof',0x566469,.62);
  const changeSun=alt=>{
    const n=K.THREE.MathUtils.smoothstep(-alt,-1,8);
    amber.opacity=.27+.18*n;cool.opacity=.145+.16*n;hazard.opacity=.34+.3*n;
    deckGlass.emissive.setRGB(.014+.078*n,.039+.103*n,.065+.092*n);
    skylight.emissive.setRGB(.012+.063*n,.015+.016*n,.017+.011*n);
  };
  changeSun(45);
  if(K.onSolarAltitude) K.onSolarAltitude(changeSun);
  else K.onNight?.(dark=>changeSun(dark?-20:45));
  const glow=color=>({tex:'emit',color});
  const lamp=glow(0xffd28a), tube=glow(0xe4efee), graphite=0x252b2f;
  const deckFloor={tex:'ge-epoxy',gloss:.3}, boards={tex:'ge-oak',gloss:.5};
  const concrete=0x9b9c96, painted=0xe5e6de, spruce=0x314239;
  const liftStone={tex:'metal',color:0x747777,gloss:.3};
  const walnut=0x3b2e27,bronze=0xa17d51,linen=0xeae1c9;
  let doorCanvas;
  K.texture('ge-rusted-steel', 512, 1024, (g, w, h) => {
    doorCanvas = g.canvas;
    const r = K.rand(414891734); g.fillStyle = '#40596f'; g.fillRect(0, 0, w, h);
    // Soft overlapping stains and fine vertical runs, rather than pixel blocks.
    for (let i = 0; i < 126; i++) {
      const x = r() * w, y = r() * h, radius = 18 + r() * 102;
      const stain = g.createRadialGradient(x, y, 1, x, y, radius);
      stain.addColorStop(0, ['#aa7648b3', '#986842a6', '#cf945da3', '#29435398'][i % 4]);
      stain.addColorStop(1, '#b8784300'); g.fillStyle = stain;
      g.save(); g.translate(x, y); g.scale(.84, 1.35); g.translate(-x, -y); g.fillRect(x - radius, y - radius, radius * 2, radius * 2); g.restore();
    }
    for (let i = 0; i < 3000; i++) { g.fillStyle = i % 2 ? '#d5ad7740' : '#273d4930'; g.fillRect(r() * w, r() * h, .7, 1 + r() * 15); }
    g.fillStyle='#243b5039';g.fillRect(0,0,w,h);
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

  // One deck per storey. The north connector used to overlap the two
  // wings; a single outline keeps the ramp and stair soffits continuous.
  const parkingKit=K, diningKit=gardenKit(K);
  const parkingLevels=[0,secondDeck,thirdDeck], ink=[0xb66535,0x306480,0x337267];
  const parkingPlan=[[0,-4.5],[104.86,-4.5],[104.86,17.18],[64.4,17.18],
    [64.4,16.8],[16.8,16.8],[16.8,17.18],[14.55,17.18],[14.55,12.72],[10.05,12.72],
    [10.05,17.18],[0,17.18]].map(p=>W(...p));
  const stair1=rect(2.8,.8,14.2,3.6),stair2=rect(2.8,4,14.2,6.8);
  const ramp1=rect(68.5,.65,99.5,5.75),ramp2=rect(68.5,6.35,99.5,11.45);
  for(const [i,y] of parkingLevels.entries()){
    K.slab(parkingPlan,y,{mat:deckFloor,uvRot:ROT,under:i?'ge-deck-pan':false,
      thick:i ? .3 : .2,holes:[[],[stair1,ramp1],[stair2,ramp2]][i]});
  }
  const gardenStair=rect(68.95,12.32,77.75,14.58);
  // The eastern stair head opens at the upper pedestrian gallery. It sits
  // south of the car ramps and never cuts into the public garden road.
  slab(0,-4.5,104.86,17.18,gardenLevel-.28,{mat:{tex:'roofgravel',color:0xe5e3dc},
    under:'ge-deck-pan',thick:.24,walk:false,holes:[gardenStair]});
  wall(16.8,16.8,64.4,16.8,0,gardenLevel,{mat:0x999f9c,thick:.24});
  K.stairs(...W(69.15,13.45),...W(77.5,13.45),{ya:thirdDeck,yb:gardenLevel,w:1.96,
    mat:0xaeb0ac,railMat:steel,rails:true});
  for(const v of [12.32,14.58]){
    beam([69,thirdDeck-.09,v],[77.6,gardenLevel-.09,v],.16,graphite,.29);
    beam([69.2,thirdDeck+.91,v],[77.5,gardenLevel+.91,v],.05,steel);
    railing(68.95,v,77.7,v,gardenLevel,1.13,steel);
  }
  railing(68.95,12.32,68.95,14.58,gardenLevel,1.13,steel);
  skin(69.05,13.45,gardenLevel-.43,.25,2.24,.27,steel);
  sign('정원 · 식당가  ↑',68.91,13.45,gardenLevel-.31,2.1,.34,-PI/2,{bg:'#2c5d50',pxPerM:160});
  for(const u of [68.47,78.25])for(let i=0;i<7;i++){
    skin(u,12.65+i*.26,u>69?gardenLevel+.016:thirdDeck+.016,.33,.19,.012,0xd6a640);
  }
  zone('동측 정원 연결 계단','3F','파미에가든 방면',68.9,12.3,77.75,14.6,thirdDeck,gardenLevel-.08,5);
  // A deck can cull distant fixtures only when their whole projection
  // lands inside its real slab and outside both ramp and stair voids.
  K.occludingSlab({poly:parkingPlan,holes:[stair1,ramp1],y:secondDeck,eyeMin:.1,eyeMax:thirdDeck-.04});
  K.occludingSlab({poly:parkingPlan,holes:[stair2,ramp2],y:thirdDeck,eyeMin:secondDeck+.04,eyeMax:gardenLevel-.26});
  K.occludingSlab({poly:rect(0,-4.5,104.86,17.18),holes:[gardenStair],
    y:gardenLevel-.28,eyeMin:thirdDeck+.05,eyeMax:gardenLevel+7.48});
  K.occludingWall({a:W(16.98,16.8),b:W(64.2,16.8),y0:.04,y1:gardenLevel-.29,
    eyePoly:rect(16.9,-4.29,64.3,16.62),eyeMin:.18,eyeMax:gardenLevel-.53});
  K.occludingWall({a:W(18.3,1.5),b:W(62.87,1.5),y0:gardenLevel+.025,y1:gardenLevel+6.29,
    eyePoly:rect(18.18,1.71,62.72,15.6),eyeMin:gardenLevel+.24,eyeMax:gardenLevel+7.2});
  K = diningKit;
  // An internal mezzanine, with a proper lounge depth, replaces the thin
  // parking-linked gallery. Its stair opening is inside the hall envelope.
  slab(18.3, 1.8, 39.8, 9.2, 3.8, { mat: boards, under: 0x3b3029, uvRot: ROT });
  slab(18.3, 9.2, 31.2, 12.2, 3.8, { mat: boards, under: 0x3b3029, uvRot: ROT, holes: [rect(19.5, 9.61, 29.65, 11.51)] });
  K.stairs(...W(19.9, 10.56), ...W(29.5, 10.56), { ya: 0, yb: 3.8, w: 1.65, mat: { tex: 'wood', color: 0x514331 }, rails: true, railMat: 0x45362e });
  slab(29.45, 9.61, 31.2, 11.51, 3.8, { mat: boards, under: 0x3b3029, uvRot: ROT });
  railing(18.4, 12.2, 31.2, 12.2, 3.8, 1.1, steel);
  railing(31.2, 9.2, 31.2, 12.2, 3.8, 1.1, steel);
  railing(31.2, 9.2, 39.8, 9.2, 3.8, 1.1, steel);
  railing(39.8, 1.8, 39.8, 9.2, 3.8, 1.1, steel);
  railing(19.5, 9.61, 29.5, 9.61, 3.8, 1.1, steel);
  railing(19.5, 11.51, 29.5, 11.51, 3.8, 1.1, steel);
  wall(27, 1.8, 27, 5.25, 3.8, 6.5, { mat: 'ge-glass', thick: .05, openings: [{ at: 1.6, w: 1.45, y0: 3.8, y1: 6.2 }] });
  wall(18.3, 5.25, 27, 5.25, 3.8, 6.5, { mat: 'ge-glass', thick: .05 });
  // A separate accessible lift is a modeling accommodation, not a surveyed fixture.
  const [lx, lz] = W(38.3, 7.35);
  K.elevator({ name: '데블스도어 라운지 승강기', x: lx, z: lz, rotY: ROT - PI / 2, w: 1.8, d: 1.8, mat: steel, doorMat: liftStone, topH: 2.85,
    floors: [{ label: '4F', y: 0, name: '홀' }, { label: '5F', y: 3.8, name: '라운지 · 프라이빗룸' }] });
  for(const y of [0,3.8]){
    skin(38.3,7.35,y+2.53,1.715,1.704,.1,liftStone);
    skin(38.3,7.35,y+2.509,1.278,1.021,.036,lamp);
    skin(39.094,7.35,y+.075,.048,1.566,2.413,liftStone);
    skin(39.05,7.35,y+1.107,.044,1.449,1.14,'ge-blue-deck-glass');
    skin(38.963,7.35,y+.98,.063,1.381,.058,bronze);
    for(const v of [6.59,8.11]) {
      skin(38.3,v,y+.097,1.65,.105,.75,walnut);
      skin(38.3,v,y+.98,1.53,.08,.058,bronze);
    }
    sign(y?'라운지':'홀',39.005,7.35,y+1.719,.877,.261,-PI/2,{bg:'#3e3830',fg:'#f9d69a',pxPerM:182});
  }
  K = parkingKit;
  ramp(3, 2.2, 14, 2.2, 0, secondDeck, 2.4, true);
  ramp(14, 5.4, 3, 5.4, secondDeck, thirdDeck, 2.4, true);
  slab(13.9, .8, 16, 6.8, secondDeck,{mat:deckFloor,under:'ge-deck-pan'});
  slab(.4, 4, 3.1, 6.8, thirdDeck,{mat:deckFloor,under:'ge-deck-pan'});
  railing(3, .8, 14, .8, secondDeck); railing(3, 3.6, 13.8, 3.6, secondDeck);
  railing(3, 4, 13.8, 4, thirdDeck); railing(3, 6.8, 14, 6.8, thirdDeck);
  // Guard the open end of each stair void (the flights enter from the other end).
  railing(2.8, .8, 2.8, 3.6, secondDeck); railing(14.2, 4, 14.2, 6.8, thirdDeck);
  ramp(69, 3.2, 99, 3.2, 0, secondDeck, 4.8);
  ramp(99, 8.9, 69, 8.9, secondDeck, thirdDeck, 4.8);
  slab(98.9, .65, 99.7, 5.75, secondDeck); // overlap the ramp and the deck beyond its void
  slab(68.3, 6.35, 69.1, 11.45, thirdDeck,{mat:deckFloor,under:'ge-deck-pan'});
  for (const [y, v] of [[secondDeck, .65], [secondDeck, 5.75], [thirdDeck, 6.35], [thirdDeck, 11.45]]) railing(69, v, 99, v, y);
  // Likewise the far end of each vehicle-ramp void.
  railing(68.5, .65, 68.5, 5.75, secondDeck); railing(99.5, 6.35, 99.5, 11.45, thirdDeck);
  const [ex,ez]=W(15.8,14.5);
  const allLevels=[...parkingLevels,gardenLevel];
  K.elevator({name:'동측 주차빌딩 승강기',x:ex,z:ez,rotY:ROT,w:2.15,d:2.15,
    mat:'ge-glass',doorMat:liftStone,topH:3.26,
    floors:allLevels.map((y,i)=>({label:(i+1)+'F',y,name:i===3?'파미에가든 · 식당가':'주차장'}))});
  for(const u of [14.62,16.98])for(const v of [13.32,15.7])
    skin(u,v,0,.15,.16,gardenLevel+3.32,steel);
  for(const [i,y] of allLevels.entries()) {
    skin(15.8,13.32,y+2.52,2.4,.18,.23,steel);
    for(const u of [14.62,16.98])skin(u,14.5,y+2.53,.16,2.3,.19,steel);
    skin(15.8,15.7,y+2.63,2.4,.14,.19,steel);
    skin(15.8,15.8,y+2.724,2.1,.04,.036,tube);
    patch(15.8,16.09,y+.012,1.91,1.06,'ge-milk');
  }
  // Car linings are drawn just inside the existing lift walls at each
  // selectable floor. The real kit supplies the doorway and call panel.
  for(const [i,y] of allLevels.entries()) {
    skin(15.8,14.5,y+2.531,2.01,2.005,.087,steel);
    skin(15.8,14.5,y+2.504,1.55,1.47,.031,tube);
    for(const v of [14,14.52,15.04])skin(15.8,v,y+2.496,1.76,.046,.04,steel);
    skin(15.8,13.517,y+.07,1.898,.066,2.406,liftStone);
    skin(15.8,13.561,y+1.054,1.72,.043,1.118,'ge-blue-deck-glass');
    skin(15.8,13.64,y+.96,1.806,.067,.059,bronze);
    for(const u of [14.866,16.734]){
      skin(u,14.485,y+.98,.067,1.68,.067,bronze);
      skin(u,14.448,y+.08,.081,1.88,.21,steel);
    }
    sign((i+1)+'층',15.8,13.593,y+1.62,.678,.368,0,{bg:'#354043',fg:'#efdfbc',pxPerM:170});
  }
  // Two switchback flights inside the stair tower. The landings need
  // a full-height slot in both the main deck and the tower floor above.
  for(const y of parkingLevels){
    slab(10.05,12.72,14.55,18.8,y,{mat:deckFloor,uvRot:ROT,under:'ge-deck-pan',thick:.3,
      holes:y?[rect(10.236,12.95,13.346,17.47)]:[]});
  }
  for(const y of [0,secondDeck]) {
    const mid=y+secondDeck/2;
    K.stairs(...W(10.9,17.5),...W(10.9,13.8),{ya:y,yb:mid,w:1.15,mat:0x9a9d99,railMat:steel});
    slab(10.274,12.964,13.35,13.85,mid,{mat:deckFloor,uvRot:ROT,under:0x636968,thick:.162});
    railing(10.28,12.976,13.35,12.976,mid,1.01,steel);
    railing(11.475,13.85,12.185,13.85,mid,1.01,steel);
    railing(13.35,12.98,13.35,13.85,mid,1.01,steel);
    K.stairs(...W(12.75,13.8),...W(12.75,17.5),{ya:mid,yb:y+secondDeck,w:1.15,mat:0x9a9d99,railMat:steel});
    skin(11.809,13.005,mid-.143,3.2,.123,.142,steel);
    skin(11.809,13.082,mid-.11,2.3,.051,.052,tube);
    for(const u of [10.214,13.419]){
      skin(u,13.42,mid,.087,.073,1.324,steel);
      skin(u,13.42,mid+1.32,.112,.363,.103,tube);
    }
  }
  for(const u of [10.05,14.55]){
    const levels=u<11?[0]:parkingLevels;
    wall(u,12.72,u,18.8,0,gardenLevel-.28,{mat:'ge-glass',thick:.04,
      openings:levels.map(y=>({at:3.51,w:1.495,y0:y,y1:y+2.337}))});
    for(const y of levels) {
      for(const v of [15.487,16.97])skin(u,v,y,.09,.086,2.339,steel);
      skin(u,16.23,y+2.337,.11,1.572,.093,steel);
    }
  }
  for(const y of [secondDeck,thirdDeck]){
    railing(10.237,12.95,13.353,12.95,y);
    railing(10.237,12.95,10.237,17.5,y);
    railing(13.353,12.95,13.353,17.45,y);
    railing(y===thirdDeck?10.236:11.464,17.5,12.177,17.5,y);
  }
  wall(10.05,18.8,14.55,18.8,0,gardenLevel-.28,{mat:'ge-glass',thick:.04,
    openings:[{at:2.2,w:2.1,y0:0,y1:2.45}]});
  for(const u of [10.05,11.19,13.34,14.55]){
    skin(u,18.8,0,.1,.13,gardenLevel-.21,steel);
    skin(u,18.872,0,.06,.025,gardenLevel-.21,painted);
  }
  for(const [i,y] of parkingLevels.entries()){
    skin(12.3,18.8,y+2.62,4.52,.18,.26,steel);
    skin(12.3,18.9,y+2.62,4.52,.04,.052,painted);
    for(const u of [10.05,14.55])for(const v of [13.3,14.9,17.46])
      skin(u,v,y,.09,.09,Math.min(secondDeck,gardenLevel-.25-y),steel);
    if(i) {
      skin(12.3,18.8,y-.26,4.5,.2,.28,painted);
      skin(12.3,18.8,y+.99,4.5,.08,.046,steel);
    }
    skin(12.3,17.95,y+2.38,1.68,.15,.065,graphite);
    skin(12.3,17.95,y+2.36,1.6,.12,.024,tube);
    sign((i+1)+'층  주차장',11.1,18.68,y+1.75,1.25,.43,PI,{bg:['#ad5c2e','#285780','#327063'][i]});
  }
  slab(9.94,17.23,14.68,19.04,gardenLevel-.24,{mat:0x474c50,under:'ge-deck-pan',walk:false,thick:.26});
  skin(12.3,19.04,2.5,2.5,.37,.41,graphite);
  sign('P   주차장 · 승강기',12.3,19.235,2.7,2.35,.32,0,{bg:'#215783',fg:'#fffcef',pxPerM:150});

  // Truss grid seen across the bus depot. The centre bay is a short
  // transfer girder on two feet, above a full-width clear pedestrian gate.
  const front=-4.4;
  function colonnade(v,us,side){
    const out=d=>v+side*d;
    const a=us[0],b=us[us.length-1],span=b-a,mid=(a+b)/2;
    for(const u of us){
      box(u,v,0,.29,.41,gardenLevel-.42,0xb9c1c5);
      for(const delta of [-.195,.195])skin(u,out(delta),0,.39,.065,gardenLevel-.4,painted);
      for(const [i,y] of parkingLevels.entries()){
        if(i===2)continue;
        skin(u,out(-.41),y,.375,.41,2.9,ink[i]);
        skin(u,out(-.425),y,.42,.45,.24,graphite);
        for(const h of [.23,.48])skin(u,out(-.424),y+h,.4,.43,.09,0xe7d487);
        skin(u,v,y,.52,.65,.12,concrete);
        skin(u,out(.238),y+2.43,.48,.032,.51,0xc5c9c6);
        for(const off of [-.18,.18])for(const h of [2.51,2.88])
          skin(u+off,out(.265),y+h,.038,.03,.038,steel);
      }
    }
    for(let j=0;j<us.length-1;j++){
      const left=us[j],right=us[j+1],c=(left+right)*.5;
      const gate=side<0&&left<53&&right>53;
      for(const y of [0,secondDeck]){
        if(gate&&y===0)continue;
        for(const x of [left,right]){
          const p=[x,y+.16,v],q=[c,y+secondDeck-.36,v];
          beam(p,q,.265,0x99a4a7,.215);
          for(const f of [-1,1])beam([x,y+.16,v+f*.14],[c,y+secondDeck-.36,v+f*.14],.046,painted,.29);
        }
        skin(c,out(.17),y+secondDeck-.59,.66,.05,.35,0xd6d8d1);
      }
      if(gate){
        skin(c,out(.09),2.28,right-left,.66,.58,0x253d48);
        skin(c,out(.438),2.31,right-left,.05,.055,0xe8d082);
        sign('주차장   ·   계단  /  승강기   ↗',53,out(.44),2.59,4.2,.39,PI,
          {bg:null,fg:'#f9f6ec',pxPerM:164});
        for(const u of [left+.27,right-.27]){
          skin(u,v,0,.2,.54,2.3,steel);
          for(const h of [.36,.7,1.04])skin(u,v,h,.215,.55,.12,0xf3c450);
        }
      }
      const glazingN=Math.round((right-left)/1.14);
      for(let i=1;i<glazingN;i++){
        const u=left+(right-left)*i/glazingN;
        skin(u,v,thirdDeck,.064,.195,1.92,0xa7b5bc);
        skin(u,out(.105),thirdDeck,.042,.03,1.89,painted);
      }
    }
    for(const y of [secondDeck,thirdDeck]){
      skin(mid,v,y-.31,span,.53,.28,0xacb7b9);
      for(const h of [-.34,-.065])skin(mid,v,y+h,span,.62,.055,painted);
      skin(mid,out(.271),y-.245,span,.02,.05,0x526371);
    }
    railing(a,out(-.18),b,out(-.18),secondDeck,1.08,0x848f93);
    wall(a,v,b,v,thirdDeck,thirdDeck+1.87,{mat:'ge-blue-deck-glass',thick:.035});
    wall(a,v,b,v,thirdDeck+1.87,gardenLevel-.44,{mat:'ge-ribbed-cladding',thick:.14});
    for(const [h,d,w] of [[.01,.29,.14],[.49,.19,.06],[1.78,.24,.11],[1.95,.27,.055],[2.34,.32,.055]]){
      skin(mid,v,thirdDeck+h,span,d,w,painted);
    }
    skin(mid,v,gardenLevel-.58,span,.8,.22,0x434e58);
    skin(mid,v,gardenLevel-.38,span,.9,.19,painted);
    skin(mid,v,gardenLevel-.22,span,.93,.064,0x939b9a);
  }
  const northGrid=[.15,6.47,12.8,19.12,25.45,31.77,38.1,44.42,50.75,55.25,62.04,68.84,75.63,82.42,89.21,96];
  colonnade(front,northGrid,-1);
  colonnade(16.85,[.15,5.1,10.05],1);
  // Open ends between the three parking halls. The west bridge is part of
  // the adjoining rear parking module, whose ramps must have clear landings.
  railing(.18,14,.18,16.8,secondDeck);
  wall(.18,14,.18,16.8,thirdDeck,thirdDeck+1.8,{mat:'ge-blue-deck-glass',thick:.04});
  wall(.18,-4.4,.18,16.8,thirdDeck+1.8,gardenLevel-.53,{mat:'ge-ribbed-cladding',thick:.15});
  for(const u of [.18,16.8,64.4]){
    skin(u,6.19,gardenLevel-.49,.5,21.26,.25,painted);
    for(const [i,y] of parkingLevels.entries()){
      const top=i===2?gardenLevel-.52:y+2.85;
      skin(u,5.63,top-.17,.3,19.8,.18,0x4a545b);
      skin(u,5.63,top-.23,.43,19.8,.07,0x9a9fa1);
    }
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
  const stone='ge-stone-panel', mullion=0x939fa1;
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

  // Sapyeong-daero corner. Recessed glass behind the first row of
  // mullions, with an opaque plant room towards the rising road.
  const over=gardenLevel, fascia=thirdDeck+5.16;
  box(100.25,.27,thirdDeck,8.32,8.64,5.16,0x203039);
  wall(96,-4.45,104.86,-4.45,thirdDeck,fascia,{mat:'ge-blue-deck-glass',thick:.045});
  wall(104.86,-4.45,104.86,4.74,thirdDeck,fascia,{mat:'ge-blue-deck-glass',thick:.045});
  for(let i=0;i<=6;i++){
    const u=96+8.86*i/6,v=-4.45+9.19*i/6;
    skin(u,-4.49,thirdDeck,.065,.19,5.17,mullion);
    skin(104.9,v,thirdDeck,.2,.065,5.17,mullion);
    skin(u,-4.22,thirdDeck,.15,.18,5.17,steel);
    skin(104.63,v,thirdDeck,.19,.15,5.17,steel);
    for(const y of [thirdDeck+1.39,thirdDeck+4.34]){
      skin(u,-4.21,y,1.13,.045,.095,tube);
      skin(104.66,v,y,.045,1.1,.095,tube);
    }
  }
  for(const h of [0,1.52,2.96,4.45,5.05]){
    skin(100.45,-4.5,thirdDeck+h,8.95,.14,.075,mullion);
    skin(104.9,.12,thirdDeck+h,.15,9.29,.075,mullion);
  }
  for(const [h,w,d,c] of [[0,11.75,.15,0x48575a],[.15,11.95,.28,0xc3c8c7],[.43,12,.057,steel]]){
    skin(100.35,.1,fascia+h,w,w-.15,d,c);
  }
  for(let u=95;u<106;u+=.46)skin(u,.1,fascia-.048,.05,11.6,.051,mullion);
  skin(105.05,-1.25,2.84,.72,4.91,.21,steel);
  skin(105.15,-1.25,2.8,.12,4.32,.04,tube);
  for(const v of [-3.52,.97])skin(105,v,0,.15,.19,2.85,0xa4aea9);
  sign('출구   천천히',105.43,-1.25,2.94,2.96,.22,PI/2,{bg:'#29465b',pxPerM:150});
  patch(104,-1.25,.013,3.81,4.15,'ge-milk');

  // The former sealed slab is a through gallery. Its shopfronts are
  // estimates; the fixtures are unbranded, not claims of actual tenancies.
  const galleryFloor={tex:'ge-pavers',color:0xafa498,gloss:.3};
  slab(64.4,5,104.78,17.16,over,{mat:galleryFloor,uvRot:ROT,under:0x464443,holes:[gardenStair]});
  wall(64.4,5,104.78,5,over,over+3.35,{mat:stone});
  wall(64.4,5,64.4,16.7,over,over+3.35,{mat:stone,
    openings:[{at:10.3,w:2.05,y0:over,y1:over+2.68}]});
  wall(104.78,5,104.78,16.7,over,over+3.35,{mat:stone});
  slab(63.94,4.65,105.22,17.89,over+3.48,{mat:0x8c8c84,under:0x60574e,thick:.29,walk:false});
  for(const [y,v,h,mat] of [[3.05,17.85,.13,0x636968],[3.18,17.94,.29,stone],[3.47,17.94,.07,0xb9b7af]])
    skin(84.58,v,over+y,41.28,.18,h,mat);
  for(const u of [68.95,77.75])skin(u,13.45,over-.28,.055,2.28,.28,steel);
  for(const v of [12.32,14.58])skin(73.35,v,over-.28,8.81,.055,.28,steel);
  const galleryPitch=40.38/9;
  for(let j=0;j<=9;j++){
    const u=64.4+j*galleryPitch,mid=u+galleryPitch/2;
    box(u,16.61,over,.39,.58,3.19,stone);
    skin(u,16.63,over,.45,.61,.22,0x595b55);
    skin(u,16.63,over+2.91,.46,.61,.28,0xaca9a2);
    if(j===9)break;
    const gate=j===0||j===4||j===8,opening={at:galleryPitch*.5,w:2.07,y0:over,y1:over+2.53};
    wall(u,16.41,u+galleryPitch,16.41,over,over+3.12,{mat:'ge-blue-deck-glass',thick:.04,openings:gate?[opening]:[]});
    for(const dx of [-2.09,-1.04,0,1.04,2.09])
      if(!gate||dx!==0)skin(mid+dx,16.43,over,.056,.145,3.13,graphite);
    for(const dy of [2.53,2.98])skin(mid,16.43,over+dy,galleryPitch,.145,.1,graphite);
    if(gate){
      sign(j===8?'정원 회랑':j===0?'주차장  ↓':'←  주차장 · 계단',mid,16.575,over+2.78,2.1,.31,0,
        {bg:'#294039',fg:'#f9e5b5',pxPerM:160});
      for(const s of [-1,1]){
        skin(mid+s*1.54,16.52,over,.95,.05,2.48,'ge-glass');
        skin(mid+s*1.1,16.56,over+.8,.045,.083,.54,mullion);
      }
      skin(mid,16.5,over+.01,2.08,.21,.017,mullion);
    }else{
      skin(mid,16.45,over+.015,4.12,.2,.135,graphite);
      skin(mid,16.43,over+1.02,4.12,.079,.029,0x9f9f90);
    }
    skin(mid,17.33,over+3.07,3.96,.12,.11,graphite);
    skin(mid,17.33,over+3.04,3.75,.047,.034,lamp);
    skin(mid,15.31,over+3.08,3.44,.12,.12,graphite);
    skin(mid,15.31,over+3.06,3.38,.08,.035,lamp);
    patch(mid,15.57,over+.012,4.8,2.8,'ge-warm');
    skin(u,10.52,over+2.92,.14,12,.27,0x514d46);
  }
  for(let j=0;j<5;j++){
    const a=64.4+j*8.076,b=a+8.076,c=(a+b)*.5;
    if(j)wall(a,5.1,a,10.45,over,over+3.19,{mat:0xc0b9ab,thick:.16});
    wall(a,10.51,b,10.51,over,over+2.65,{mat:'ge-glass',thick:.05,
      openings:[{at:4.04,w:1.95,y0:over,y1:over+2.5}]});
    skin(c,10.51,over+2.65,8.08,.22,.53,0x393e38);
    skin(c,10.67,over+2.66,7.92,.035,.045,lamp);
    for(const dx of [-4,-2.5,-1,1,2.5,4])skin(c+dx,10.52,over,.075,.125,2.65,steel);
    for(const s of [-1,1]) {
      skin(c+s*2.52,10.52,over+.91,2.95,.097,.027,0xb7aa95);
      box(c+s*2.56,8.55,over,2.17,.85,.64,boards);
      skin(c+s*2.56,8.55,over+.64,2.25,.91,.063,0xbdafa0);
      skin(c+s*2.56,8.55,over+2.83,2.18,.23,.084,lamp);
    }
    box(c,5.42,over,6.7,.52,.8,0x494235);
    for(const y of [.8,1.36,1.92,2.48]){
      skin(c,5.43,over+y,6.8,.54,.085,boards);
      skin(c,5.65,over+y-.02,6.62,.08,.025,lamp);
    }
    skin(c,5.19,over+.88,6.67,.065,1.68,0xa59784);
  }
  zone('경부선 동측 주차빌딩','4F','정원 쪽 상점 · 연결 회랑',64.4,5,104.78,17.55,over,over+3.47,3);
  detail('정원 회랑 · 진열대','4F',over,over+3.22,rect(64.4,5,104.78,17.55),()=>{
    const rng=K.rand(5663),stock=[0x4c5557,0xb08353,0xa49572,0x5c504b,0xddcab1,0x595039,0xb68d7b];
    for(let j=0;j<5;j++){
      const c=68.438+j*8.076;
      for(let n=0;n<17;n++)for(let l=0;l<3;l++) {
        const u=c-3+n*.376,h=.22+rng()*.2;
        if(rng()<.24)continue;
        skin(u,5.46,over+.886+l*.56,.264,.241,h,stock[(n+l*3+j)%7]);
        if(n%3===0)skin(u,5.582,over+1+l*.56,.19,.01,.064,0xe3dacd);
      }
      for(const sign of [-1,1])for(let n=0;n<5;n++){
        const u=c+sign*(1.84+.365*n);
        for(let l=0;l<(n%3)+1;l++)skin(u,8.53,over+.706+.083*l,.29,.43,.08,stock[(n+l+j)%7]);
      }
    }
  });
  sign('주차장  ↓',77.87,13.45,over+2.43,1.95,.34,PI/2,{bg:'#2c5348',box:.08});
  sign('데블스도어  ←',64.58,15.32,over+2.84,2.04,.26,PI/2,{bg:'#2c5348'});
  // Continuous cantilever over the plinth. The streets module supplies
  // the garden beyond; the sill and walk strip must also stand alone.
  slab(63,17.05,104.78,18.97,over+.056,{mat:galleryFloor,uvRot:ROT,under:0x6a726e,thick:.22});
  skin(83.91,18.97,over-.23,41.82,.12,.24,stone);
  for(let j=0;j<=9;j++){
    const u=64.4+j*galleryPitch;
    beam([u,over-1.04,17.2],[u,over-.23,18.75],.16,0x6b7170,.18);
    skin(u,18.8,over+.065,.66,.063,.013,0xe8d79e);
  }
  for(const v of [12.73,14.18])skin(77.87,v,over+2.58,.03,.03,.62,graphite);
  sign(['출구 ←', '잠원 · 논현 · 신사'], 102.8, 12.5, 2.45, 2.8, 1.1, -PI / 2, { bg: '#222a2c', fg: '#f2ca45' });
  for (const y of [0, secondDeck, thirdDeck]) {
    for (const [a, b, c = 18.8] of [[0, 17.1], [17.1, 64.4, 16.8], [64.4, 104.8]]) zone('경부선 동측 주차빌딩', y === 0 ? '1F' : y === secondDeck ? '2F' : '3F', '주차장 · 계단 · 승강기', a, 0, b, c, y, (y===0?secondDeck:y===secondDeck?thirdDeck:gardenLevel)-.01, 1);
    zone('경부선 동측 주차빌딩', y === 0 ? '1F' : y === secondDeck ? '2F' : '3F', '북측 데크 · 연결 통로', 0, -4.5, 104.86, 1.3, y, (y===0?secondDeck:y===secondDeck?thirdDeck:gardenLevel)-.01, 1);
  }
  // The garden lot and its bank lie above the ground south of this wing. A
  // retaining wall closes the light well in front of the stair tower door.
  wall(.15,20.3,18,20.3,0,gardenLevel-.3,{mat:stone,thick:.22});
  for (const u of [.15,18]) wall(u,16.85,u,20.3,0,gardenLevel-.3,{mat:stone,thick:.22});

  K = diningKit;
  // Profiled metal and ceramic parts share the kit's normal batched
  // geometry. Rings are [height, radius, finish of band above, tint].
  function turned(u,v,y,rings,n=14,polished=false) {
    const tint=[.66,.73,.87,1.17,1.43,.89,.63,.52,.71,.93,1.34,1.22,.78,.68,.62,.81];
    for(let k=0;k<rings.length-1;k++){
      const [h,r,mat]=rings[k],[H,R]=rings[k+1],rise=H-h;
      for(let i=0;i<n;i++){
        const a=i*2*PI/n,b=(i+1)*2*PI/n,theta=.5*(a+b);
        const corner=(s,h,a)=>point(u+s*Math.cos(a),y+h,v+s*Math.sin(a));
        const normal=[rise*Math.cos(theta-ROT),r-R,rise*Math.sin(theta-ROT)];
        const length=Math.hypot(...normal)||1;
        const finish=polished&&typeof mat==='number'?
          new K.THREE.Color(mat).multiplyScalar(tint[Math.floor(i*16/n)]).getHex():mat;
        if(r===0||R===0){
          const points=r===0?[corner(r,h,a),corner(R,H,b),corner(R,H,a)]:
            [corner(r,h,a),corner(r,h,b),corner(R,H,a)];
          K.triangle(finish,points,normal.map(c=>c/length),uv);
        }else{
          K.quad(finish,[corner(r,h,a),corner(r,h,b),corner(R,H,b),corner(R,H,a)],normal.map(c=>c/length),uv);
        }
      }
    }
  }
  const chalk=0xc8bba3,laurel=0x30483e;
  // HED Urban Studio's BP4-8 renewal: a high exposed central structure,
  // dark low private dining, black grill tables and cream window piers.
  K.texture('ge-granite',256,256,(g,w,h)=>{
    g.fillStyle='#292c2d';g.fillRect(0,0,w,h);
    fleck(g,w,h,K.rand(488),5100,'#c0bdaa53','#15171680',1.6);
  },[1.5,1.5]);
  const grillTop={tex:'ge-granite',gloss:.5};
  slab(-2,0,18,16,0,{mat:boards,under:0x444444,uvRot:ROT});
  slab(-2,16,18,18.9,.056,{mat:galleryFloor,under:0x444444,uvRot:ROT});
  for(const u of [-2,18]){
    if(u<0)wall(u,0,u,16,0,5.9,{mat:walnut});
    else wall(u,0,u,1.5,0,5.9,{mat:walnut});
  }
  wall(-2,0,18,0,0,5.9,{mat:walnut,mat2:graphite});
  wall(-2,16,18,16,0,5.9,{mat:'ge-glass',thick:.045,openings:[
    {at:12,w:3,y0:0,y1:3.35},{at:17.8,w:2.56,y0:0,y1:3}]});
  for(const u of [-1.85,1.8,5.47,8.28,11.72,14.32,17.64]){
    box(u,15.99,0,.44,.49,4.51,chalk);
    skin(u,15.97,0,.54,.57,.28,0x74654e);
    for(const y of [3.94,4.32])skin(u,16,y,.57,.57,.085,linen);
    if(u>14||u<0)continue;
    skin(u,15.715,2.32,.15,.091,.42,bronze);
    for(const s of [-1,1]){
      beam([u,2.47,15.7],[u+s*.108,2.47,15.57],.031,bronze);
      turned(u+s*.108,15.57,2.47,[[0,.09,lamp],[.19,.06,linen],[.19,0]],8);
    }
    panel(u-.72,15.692,u+.72,15.692,1.76,3.37,'ge-warm',-1);
  }
  for(const [u0,u1] of [[-1.62,1.56],[2.02,5.24],[5.7,8.07],[11.94,14.1],[17.11,17.42]]){
    const u=(u0+u1)*.5,w=u1-u0;
    skin(u,15.96,.04,w,.29,.72,walnut);
    skin(u,15.95,.75,w,.36,.09,bronze);
    for(const y of [.83,3.43,4.13])skin(u,15.99,y,w,.16,.082,steel);
    for(const x of [u0,u1])skin(x,15.99,.75,.076,.17,3.45,steel);
  }
  skin(8,15.97,4.14,20.14,.54,1.77,0x373330);
  for(const y of [4.14,4.31,5.57,5.71])skin(8,16.28,y,20.24,.13,.071,bronze);
  for(let u=-1.85;u<18;u+=1.1)skin(u,16.251,4.38,.03,.03,1.19,0x191919);
  // Raised lettering remains clear of the projecting awning from the
  // near-side parking aisle. Both portals have distinct signed lintels.
  skin(10,16.94,3.57,4.95,2.21,.19,graphite);
  skin(10,18.06,3.58,4.96,.15,.51,walnut);
  skin(10,18.14,3.59,4.96,.025,.052,bronze);
  sign('THE VIKING',10,18.16,3.88,3.93,.36,0,{bg:null,fg:'#ffeece',pxPerM:165});
  sign('더 바이킹',10,16.22,3.45,2.68,.32,0,{bg:'#2b2927',fg:'#f6e4be',pxPerM:185});
  for(const u of [7.9,12.1]){
    beam([u,5.23,16.3],[u,3.74,17.94],.045,bronze);
    skin(u,17.19,3.54,.074,1.51,.04,lamp);
  }
  for(const s of [-1,1]){
    skin(10+s*1.43,16.04,0,.12,.18,3.56,graphite);
    skin(10+s*1.43,15.29,0,.064,1.45,3.17,'ge-glass');
    for(const y of [.14,1.04,3.15])skin(10+s*1.43,15.29,y,.12,1.45,.069,bronze);
    skin(10+s*1.43,14.59,0,.093,.12,3.17,graphite);
  }
  skin(15.84,16.1,2.76,2.73,.61,.5,graphite);
  sign('주차장 · 승강기',15.84,16.435,3,2.4,.34,0,{bg:null,fg:'#ffebc3',pxPerM:180});
  skin(15.84,16.38,2.743,2.22,.065,.045,tube);
  skin(15.79,14.45,3.17,2.57,2.64,.22,steel);
  skin(15.79,13.16,0,2.56,.16,3.27,walnut);
  for(const u of [14.5,17.08])skin(u,14.45,0,.155,2.61,3.27,walnut);
  sign('더 바이킹',15.8,13.045,1.97,2.2,.28,PI,{bg:null,fg:'#ebd098'});
  slab(-2,0,18,5.01,3.28,{mat:0x222122,under:0x332a24,walk:false,thick:.21});
  slab(-2,0,18,6.45,5.95,{mat:0x555654,under:'ge-deck-pan',walk:false,thick:.24});
  slab(-2,10.6,18,16.25,5.95,{mat:0x555654,under:0x47433e,walk:false,thick:.24});
  K.phys.addCeiling(rect(-2,6.45,18,10.6),6.16);
  for(const v of [6.45,10.6]){
    K.quad('ge-glass-roof',[point(-2,5.95,v),point(18,5.95,v),point(18,6.97,8.53),
      point(-2,6.97,8.53)],[0,1,0],uv);
    for(let u=-2;u<=18;u+=1)beam([u,5.95,v],[u,6.97,8.53],.069,steel);
    for(const u of [-2,18]){
      K.triangle('ge-glass-roof',[point(u,5.95,v),point(u,5.95,8.53),point(u,6.97,8.53)],
        [U[0],0,U[1]],uv);
    }
    for(const y of [4.79,5.58])skin(8,v,y,20,.15,.125,graphite);
    for(let i=0;i<20;i++)beam([i-2,4.84+(i%2)*.77,v],[i-1,5.61-(i%2)*.77,v],.075,steel);
  }
  for(const u of [-1.72,2.2,6.12,10.04,13.96,17.74]){
    skin(u,10.25,5.33,.18,11.47,.21,graphite);
    for(const v of [5.05,11.2]){
      if(u!==10.04&&u!==17.74) {
        cylinder(u,v,0,.147,5.37,graphite);
        disc(u,v,0,.194,.24,0x42433f);
        disc(u,v,4.93,.194,.13,0x42433f);
        for(const s of [-1,1])beam([u,4.29,v],[u+s*.87,5.32,v],.11,steel);
      }
    }
  }
  for(const v of [5.05,11.2,14.2]){
    skin(8,v,5.19,19.98,.23,.23,steel);
    for(let u=-1;u<18;u+=1.7){
      skin(u,v,5.08,.14,.16,.15,graphite);skin(u,v,5.068,.115,.127,.015,lamp);
    }
  }
  for(let i=0;i<10;i++){
    const u=-1+2*i;
    for(const a of [-.89,.89])skin(u+a,.17,.29,.034,.053,2.51,0x6c5942);
    for(const y of [.28,2.79])skin(u,.17,y,1.82,.053,.034,0x6c5942);
    disc(u,.31,1.82,.091,.21,lamp);
    skin(u,.245,1.67,.055,.15,.17,bronze);
    panel(u-1,.215,u+1,.215,1.06,2.87,'ge-warm');
  }
  skin(8,.35,2.93,19.92,.13,.053,lamp);
  {
    function grillTable(u,v,light=false){
      patch(u,v,.012,3.21,2.62,'ge-contact');
      box(u,v,0,.73,.5,.69,walnut);
      box(u,v,.69,2.23,.98,.081,grillTop);
      disc(u,v,.771,.268,.027,bronze,18);
      disc(u,v,.793,.234,.011,graphite,18);
      for(let i=-4;i<=4;i++)skin(u+i*.045,v,.806,.012,Math.sqrt(.0484-i*i*.002025)*2,.008,0x787973);
      for(const s of [-1,1])for(const t of [-1,1]){
        const x=u+s*.61,z=v+t*.82;
        box(x,z,.393,.5,.43,.1,light?0xa07555:laurel);
        for(const du of [-.2,.2])for(const dv of [-.16,.16])
          skin(x+du,z+dv,0,.048,.048,.421,0x654126);
        for(const off of [-.17,.17])skin(x+off,z+.21*t,.48,.061,.062,.29,0x654126);
        skin(x,z+.23*t,.63,.511,.08,.19,light?0xbf9676:laurel);
        skin(x,z+.23*t,.824,.523,.083,.026,0x97683c);
        disc(x,v+.263*t,.778,.126,.019,linen);
        for(const du of [.195,.224])skin(x+du,v+.27*t,.785,.013,.246,.01,bronze);
      }
    }
    detail('더 바이킹 · 후면 다이닝','1F',0,3.29,rect(-2,0,18,5.12),()=>{
      for(const u of [.08,3.82,7.68,11.53,15.5])grillTable(u,2.45);
    });
    for(const u of [.08,3.82,7.38])grillTable(u,13.39,true);
    for(const u of [2.2,6.12,13.96]) {
      skin(u,2.45,.04,.48,4.31,2.84,walnut);
      skin(u,2.47,2.9,.51,4.42,.092,bronze);
    }
    // Chilled seafood island — ice tray, arch canopy, black lamps and
    // the blue-lit tank face documented by the design studio.
    for(const [c,z,size] of [[3.53,8.18,8.4],[13.88,7.14,4.72]]) {
      box(c,z,0,size,1.77,.98,0x888279);
      skin(c,z,.96,size+.14,1.88,.125,0xd8d6c7);
      skin(c,z,1.09,size-.11,1.65,.065,tube);
      skin(c,z+.93,1.15,size+.04,.024,.52,'ge-glass');
      for(const s of [-1,1]){
        skin(c+s*size*.497,z,.98,.083,1.9,.718,'ge-glass');
        for(const t of [-1,1])skin(c+s*size*.49,z+t*.89,0,.078,.078,2.86,graphite);
      }
      for(const t of [-1,1])skin(c,z+t*.89,2.81,size,.08,.08,graphite);
      for(let j=0;j<=2;j++){
        const u=c+(j-1)*size*.49;
        for(let m=0;m<8;m++){
          const a=PI*m/8,b=a+PI/8;
          beam([u,2.86+.45*Math.sin(a),z+.89*Math.cos(a)],[u,2.86+.45*Math.sin(b),z+.89*Math.cos(b)],.057,graphite);
        }
      }
      for(let j=0;j<size-.3;j+=1.07){
        const u=c-size*.5+.58+j;
        turned(u,z,2.14,[[0,.245,steel],[.17,.103,steel],[.29,.07]],10);
        disc(u,z,2.13,.219,.018,lamp);
        skin(u,z,2.4,.028,.028,.834,steel);
      }
      skin(c,z,3.21,size,.1,.074,graphite);
      detail('더 바이킹 · 해산물 진열','1F',0,3.2,rect(c-size/2,z-1,c+size/2,z+1),()=>{
      for(let j=0;j<size-.8;j+=.91){
        const u=c-size*.5+.49+j;
        for(const t of [-1,1]){
          const v=z+t*.355;
          skin(u,v,1.154,.835,.624,.035,0xb7c8c6);
          const red=(Math.floor(j*1.2)+t)%3!==0;
          const shell=red?0xbd5033:0x8d7661;
          disc(u,v,1.19,.127,.083,shell,8);
          for(const s of [-1,1]){
            for(const sv of [-1,0,1]){
              beam([u+.08*s,1.225,v+sv*.06],[u+s*.22,1.278,v+sv*.12],.036,shell);
              beam([u+.22*s,1.278,v+sv*.12],[u+s*.32,1.195,v+sv*.19],.029,shell);
            }
            disc(u+s*.204,v+.198,1.21,.061,.04,red?0xe28054:linen,6);
          }
        }
      }
      });
      skin(c,z+.902,.16,size-.22,.04,.564,0x1a3941);
      skin(c,z+.934,.733,size-.27,.04,.047,glow(0x67b4fa));
      for(let n=0;n<size-.15;n+=.8)skin(c-size*.49+n,z+.939,.132,.041,.041,.66,graphite);
    }
    box(12.79,12.71,0,1.69,.72,1.04,walnut);
    skin(12.79,12.71,1.04,1.79,.79,.071,grillTop);
    skin(12.79,13.092,.83,1.69,.04,.028,lamp);
    sign('더 바이킹',12.79,13.107,.58,1.38,.231,0,{bg:null,fg:'#ead4ab'});
    for(const u of [11.87,13.71]){
      skin(u,12.7,0,.064,.06,1.73,bronze);
      disc(u,12.7,1.73,.145,.21,lamp);
    }
    detail('더 바이킹 · 오픈 주방','1F',0,3.2,rect(-1,5.1,8,9.8),()=>{
      const [x,z]=W(5.3,6.77);
      K.person(x,0,z,{shirt:0xeae9e1,pants:0x41382d,rotY:ROT});
    });
  }
  zone('더 바이킹','4F','파미에가든 BP4-8',-2,0,18,16,0,4.2,5);
  // Freestanding brick hall at the authoritative pub pin. All windows are cut out of the wall, including their
  // curved heads, so the hall is visible through the arcade and the glazing.
  slab(18, 1.5, 63, 15.9, 0, { mat: boards, uvRot: ROT, under: 0x40403f, holes: [rect(31.9, 10.2, 40.2, 15.7)] });
  // A charcoal back faces the bus yard. Its service door stays closed.
  wall(18, 1.5, 63, 1.5, 0, 6.35, { mat: brick, mat2: 0x3a3f44, thick: .25 });
  // R4 C016-1: the old through-door led onto the walk:false roof gravel (3 m drop); keep a shut leaf instead.
  wall(51.5, 1.66, 54.5, 1.66, 0, 3.1, { mat: 0x3a3f44, thick: .06 });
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
  // Half-round fanlights are actual holes to the dining hall. Keystone
  // positions follow each opening, so the brick arch reads from both sides.
  function archWindow(u) {
    const radius=1.075,spring=3.65,top=spring+radius,n=18;
    const arc=(a,r,v)=>point(u+r*Math.cos(a),spring+r*Math.sin(a),v);
    const frontNormal=[V[0],0,V[1]],inside=[-V[0],0,-V[1]];
    skin(u,15.91,.65,2.14,.027,3.02,'ge-glass');
    for(let j=0;j<n;j++){
      const a=PI*j/n,b=PI*(j+1)/n,mid=.5*(a+b);
      const p=(angle,level,v)=>point(u+radius*Math.cos(angle),level,v);
      for(const [v,normal] of [[16.04,frontNormal],[15.76,inside]]){
        K.quad(0x754939,[arc(a,radius,v),arc(b,radius,v),p(b,top,v),p(a,top,v)],normal,uv);
      }
      K.quad(0x503930,[arc(a,radius,15.76),arc(a,radius,16.04),arc(b,radius,16.04),arc(b,radius,15.76)],
        [-U[0]*Math.cos(mid),-Math.sin(mid),-U[1]*Math.cos(mid)],uv);
      // Each radial course has a recessed mortar gap and projecting return.
      const q=.003,tile=[0xa96e4e,0x89533d,0x8b5241,0x855440,0xa16048][j%5];
      const R=radius+(.17+(j===8||j===9 ? .06 : 0));
      for(const [v,normal] of [[16.114,frontNormal],[15.69,inside]]) {
        K.quad(tile,[arc(a+q,radius,v),arc(b-q,radius,v),arc(b-q,R,v),arc(a+q,R,v)],normal,uv);
        const s=v>16?16.035:15.765;
        K.quad(0x664132,[arc(a,radius,s),arc(b,radius,s),arc(b,radius,v),arc(a,radius,v)],
          [-U[0]*Math.cos(mid),-Math.sin(mid),-U[1]*Math.cos(mid)],uv);
        K.quad(0xb77953,[arc(a,R,s),arc(b,R,s),arc(b,R,v),arc(a,R,v)],
          [U[0]*Math.cos(mid),Math.sin(mid),U[1]*Math.cos(mid)],uv);
      }
      K.triangle('ge-glass',[point(u,spring,15.91),arc(a,radius,15.91),arc(b,radius,15.91)],frontNormal,uv);
      beam([u+(radius-.039)*Math.cos(a),spring+(radius-.039)*Math.sin(a),15.91],
        [u+(radius-.039)*Math.cos(b),spring+(radius-.039)*Math.sin(b),15.91],.15,graphite,.081);
    }
    for(const du of [-1.04,1.04,0]){
      skin(u+du,15.91,.65,.079,.154,3.04,graphite);
      if(du)skin(u+du*1.11,15.91,.69,.164,.406,2.96,{tex:'ge-brick',color:0xc7aca1});
    }
    for(const y of [.65,1.43,2.98,3.61])skin(u,15.91,y,2.15,.153,.066,graphite);
    for(let k=1;k<6;k++){
      const theta=k*PI/6;
      beam([u,spring,15.91],[u+1.02*Math.cos(theta),spring+1.02*Math.sin(theta),15.91],.073,0x333936,.053);
    }
    skin(u,15.9,.54,2.61,.58,.11,0x88705d);
    skin(u,15.9,.641,2.64,.59,.045,0xbf9a79);
    for(const s of [-1,1])skin(u+s*1.15,15.9,3.56,.26,.55,.087,0xb18165);
  }
  for(const u of windowUs)archWindow(u);
  // The public crossing at u=53 retains two folded leaves and a clear
  // centre. Unlike the shut north service door it opens onto a full slab.
  for(const s of [-1,1]){
    const u=53+1.44*s;
    skin(u,15.9,0,.112,.36,3.1,graphite);
    skin(u,15.21,0,.047,1.32,2.84,'ge-glass');
    for(const y of [.08,1,2.8])skin(u,15.22,y,.097,1.33,.068,steel);
    skin(u,14.58,0,.092,.093,2.86,steel);
    skin(u-s*.062,14.71,1.01,.062,.062,.47,bronze);
  }
  skin(53,15.94,2.9,3.08,.38,.25,steel);
  sign('출입구',53,16.15,3.04,1.27,.24,0,{bg:'#303a37',fg:'#f6e6bd',pxPerM:165});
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
    group.name=side<0?'데블스도어 입구 왼쪽 문':'데블스도어 입구 오른쪽 문';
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
    K.onFrame((dt, t, player) => { const du = player.x - x, dv = player.z - z; const target = ROT + (Math.abs(player.y-gardenLevel)<2.3 && du * du + dv * dv < 8.1 ? side * 1.35 : 0); group.rotation.y += (target - group.rotation.y) * Math.min(1, dt * 6); });
  }
  // Render original typeset lettering on one face; painted depth and shadow
  // read as relief without two near-coplanar, competing sign-atlas quads.
  const brandW=2.48,brandH=.93;
  K.texture('ge-portal-wordmark',768,214,(g,w,h)=>{
    g.clearRect(0,0,w,h);g.textAlign='center';
    g.font='bold 139px Georgia, serif';g.fillStyle='#242122';
    for(let i=10;i>0;i-=2)g.fillText("DEVIL’S DOOR",w*.5+i,h*.54+i,w*.95);
    g.fillStyle='#c5b59d';g.fillText("DEVIL’S DOOR",w*.5,h*.54,w*.95);
    g.font='bold 31px sans-serif';g.fillStyle='#39322d';g.fillText('B R E W E R Y',w*.5+3,h*.78+4);
    g.fillStyle='#bfaf93';g.fillText('B R E W E R Y',w*.5,h*.78);
  },[brandW,brandH],{transparent:true});
  const wordMap=K.T.custom('ge-portal-wordmark').tex;
  const letters=new K.THREE.MeshLambertMaterial({map:wordMap,transparent:true,alphaTest:.18,
    emissiveMap:wordMap,emissive:0xffdeae,emissiveIntensity:.12});
  K.material('ge-entry-light',letters);
  K.onSolarAltitude?.(alt=>{letters.emissiveIntensity=.12+.71*K.THREE.MathUtils.smoothstep(-alt,-.5,8);});
  const [lampX,lampZ]=W(36,16.85);
  parkingKit.streetLight?.(lampX,gardenLevel+4.61,lampZ,.19);
  const ba=W(36-brandW/2,portal+.104),bb=W(36+brandW/2,portal+.104);
  K.quad('ge-entry-light',[[ba[0],3.60,ba[1]],[bb[0],3.60,bb[1]],[bb[0],3.60+brandH,bb[1]],[ba[0],3.60+brandH,ba[1]]],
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

  // Cantilevered standing-seam eave with steel outriggers, timber
  // soffit, gutter and downpipes. Pilasters contain the wall lamps.
  slab(18,15.9,63,18.9,.056,{mat:galleryFloor,thick:.12,uvRot:ROT,under:0x716a60});
  const piers=[19.1,23.4,27.4,31.4,39.2,43.2,47.2,51.04,55,59,62.6];
  skin(40.5,17.36,5.86,45.14,2.99,.17,spruce);
  for(let i=0;i<10;i++)skin(40.5,16.06+i*.291,5.823,45.1,.265,.048,0x554639);
  for(let i=0;i<80;i++)skin(18.08+i*.568,17.42,6.02,.052,2.99,.063,steel);
  skin(40.5,18.91,5.71,45.27,.22,.36,0x303b36);
  skin(40.5,19.03,5.92,45.27,.045,.064,0x728274);
  skin(40.5,18.93,5.63,45.27,.19,.086,0x485149);
  skin(40.5,18.78,5.72,45.13,.082,.116,graphite);
  for(const [i,u] of piers.entries()){
    box(u,16.1,0,.66,.72,5.84,brick);
    skin(u,16.1,.035,.81,.82,.29,0x756357);
    for(const y of [.31,5.26,5.48])skin(u,16.1,y,.76,.82,.117,0x9a694e);
    skin(u,17.58,5.52,.157,2.62,.22,steel);
    skin(u,17.58,5.49,.26,2.64,.053,0x4f5651);
    beam([u,4.59,16.43],[u,5.58,18.32],.12,0x343b36,.151);
    skin(u,16.51,4.4,.31,.1,.54,0x4f514e);
    skin(u,16.5,3.16,.174,.085,.37,graphite);
    beam([u,3.38,16.49],[u,3.59,16.85],.048,graphite);
    beam([u,3.59,16.85],[u,3.42,17.13],.052,graphite);
    turned(u,17.13,3,[[.11,.044,lamp],[.18,.1,lamp],[.22,.225,0xa48050],
      [.245,.26,graphite],[.41,.081,graphite],[.475,.073]],14);
    panel(u-.91,16.52,u+.91,16.52,1.03,3.43,'ge-warm');
    patch(u,17.14,.072,2.35,2.76,'ge-warm');
    if(i%2===0)parkingKit.streetLight?.(W(u,17.13)[0],gardenLevel+3.12,W(u,17.13)[1],.31);
    if(i%3===0){
      disc(u+.42,16.31,.11,.065,5.5,0x49524a);
      for(const y of [.36,2.35,4.41])disc(u+.42,16.31,y,.085,.052,0x313632);
    }
  }
  for(const s of [-1,1]){
    const u=36+s*.93;
    panel(u-.84,15.706,u+.84,15.706,3.84,4.752,'ge-red');
    disc(u,15.866,4.717,.048,.018,glow(0xfb5f49));
    skin(36+s*2.55,16.12,4.17,.39,.81,.71,0x958f82);
  }
  for(let i=0;i<14;i++){
    const u=33.75+i*.35;
    skin(u,15.68,4.668,.025,.042,.049,0xaa9e7b);
    skin(u,15.68,3.39,.021,.037,.046,0xab9871);
  }
  // Planters remain clear of the existing crossing and boarding aisle.
  const hedgeRng=K.rand(4835);
  for(const [a,b] of [[19,31],[40,41.34],[43.97,50],[55,56.97],[59.55,62.19]]){
    const c=(a+b)/2;
    box(c,19.25,0,b-a,.65,.52,0x49423b);
    for(const y of [.05,.46])skin(c,19.25,y,b-a+.021,.673,.071,0x756454);
    for(let u=a+.14;u<b;u+=1.88)skin(u,19.25,.055,.035,.67,.43,0x241f1a);
    skin(c,19.25,.521,b-a-.15,.542,.32,{tex:'ge-privet',color:0x849177});
    for(let u=a+.36;u<b-.21;u+=.48){
      const v=19.24+.12*(hedgeRng()-.5),h=.24+.26*hedgeRng(),[x,z]=W(u,v);
      K.dome({x,z,y:.77,rx:.376,rz:.295,ry:h,mat:{tex:'ge-privet',color:hedgeRng()>.5?0x92a27f:0x778c65},seg:7,rings:3});
    }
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
  K.slab(approach,.056,{mat:'ge-pavers',thick:.08});
  sign(['← 파미에스테이션 · 스타벅스', '고속터미널역 3번 출구 방면'], 3.5, 19.4, 1.8, 3.6, .7, 0, { bg: '#253b35', fg: '#eeeadd' });
  for (const u of [8, 16, 35.8]) floorText(u === 35.8 ? '데블스도어 ↑' : '← 파미에스테이션', u, 18.15, .077, 2.3, .5, 0, '#ece9d9');
  // The crossing reaches the entrance from the parking aisle below it.
  for (const v of [20.3,21.1,21.9,22.7,23.5,24.3]) {
    const corners=rect(34.9,v-.16,37.1,v+.16);
    parkingKit.quad(white,corners.map(([x,z])=>{
      const dx=x-71.26,dz=z-143.25;
      return [x,gardenSurface(.89563*dx-.4448*dz,.4448*dx+.89563*dz)+.07,z];
    }),[0,1,0]);
  }

  // Retained photographed glass-and-wood side door; no external 2F stair.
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

  // Upper silhouette: standing-seam apron, monitor glass and the
  // taller barrel to the east. The clerestory is glazed on both sides.
  for(const [v0,v1] of [[1.16,4.02],[16.29,13.38]]){
    const normal=v0<8?-1:1;
    const roof=[point(18,6.29,v0),point(49.5,6.29,v0),point(49.5,7.36,v1),point(18,7.36,v1)];
    K.quad(0x44584f,roof,[0,1,0]);
    K.quad(0x3e4243,roof,[0,-1,0]);
    for(let i=0;i<=45;i++){
      const u=18+i*.7;
      beam([u,6.32,v0],[u,7.39,v1],.047,0x758378);
    }
    skin(33.75,v0,6.17,31.62,.2,.19,0x313c37);
    wall(18,v1,49.5,v1,7.35,8.65,{mat:'ge-blue-deck-glass',thick:.04,solid:false});
    for(let i=0;i<=42;i++)skin(18+.75*i,v1,7.35,.062,.13,1.32,steel);
    for(const y of [7.35,7.93,8.56])skin(33.75,v1,y,31.5,.21,.09,graphite);
    const cap=[point(18,8.65,v1),point(49.5,8.65,v1),point(49.5,10.35,8.7),point(18,10.35,8.7)];
    K.quad('ge-glass-roof',cap,[V[0]*.34*normal,.94,V[1]*.34*normal],uv);
    for(let i=0;i<=30;i++){
      const u=18+i*1.05;
      beam([u,8.65,v1],[u,10.35,8.7],.075,0x76837e);
    }
    for(const t of [.33,.66])skin(33.75,v1+(8.7-v1)*t,8.65+t*1.7,31.5,.064,.066,0x707e77);
    K.triangle('ge-glass-roof',[point(18,8.65,v1),point(18,8.65,8.7),point(18,10.35,8.7)],
      [-U[0],0,-U[1]],uv);
    beam([18,8.65,v1],[18,10.35,8.7],.16,steel);
  }
  skin(33.75,8.7,10.32,31.75,.24,.13,steel);
  for(const v of [1.5,15.9]){
    wall(49.5,v,63,v,6.35,8.65,{mat:'ge-blue-deck-glass',thick:.049,solid:false});
    for(let j=0;j<=9;j++)skin(49.5+1.5*j,v,6.34,.115,.16,2.37,steel);
    for(const y of [6.33,7.43,8.5])skin(56.25,v,y,13.58,.25,.16,steel);
  }
  // Continuous radiused edge members, a real end fan and a sealed
  // return against the lower ridge; no flat sky opening over the end wall.
  const curve=a=>[8.65+3.3*Math.sin(a),8.7+7.2*Math.cos(a)];
  for(let j=0;j<18;j++){
    const a=PI*j/18,b=PI*(j+1)/18,[ya,va]=curve(a),[yb,vb]=curve(b);
    const theta=.5*(a+b),d=Math.cos(theta),h=Math.sin(theta);
    K.quad('ge-glass-roof',[point(49.5,ya,va),point(63,ya,va),point(63,yb,vb),point(49.5,yb,vb)],[d*V[0],h,d*V[1]],uv);
    beam([49.5,ya,va],[63,ya,va],.071,0x9ea69e);
    for(let i=0;i<=9;i++){
      const u=49.5+1.5*i;
      beam([u,ya,va],[u,yb,vb],i%3===0 ? .157 : .083,0xacc3bf);
    }
    for(const u of [49.5,63]){
      const base=v=>u===63?8.65:8.65+1.7*Math.max(0,1-Math.abs(v-8.7)/4.68);
      K.quad('ge-glass-roof',[point(u,base(va),va),point(u,base(vb),vb),point(u,yb,vb),point(u,ya,va)],
        [U[0],0,U[1]],uv);
      if(j%2===1)beam([u,base(va),va],[u,ya,va],.083,steel);
    }
  }
  for(const u of [49.5,63])skin(u,8.7,8.54,.24,14.65,.18,graphite);

  // The brewery's main timber transfer truss is longitudinal, with paired
  // iron plates and Y braces as in the operator's photograph.
  const trussTimber={tex:'ge-oak',color:0xf6e3c8};
  for(const v of [4.85,13.12]){
    const lift=v<7?1.12:0;
    const timber=v>10?trussTimber:0x935c37;
    for(const y of [5.18,6.18])skin(40.5,v,y+lift,44.96,.25,.218,timber);
    for(let j=0;j<=30;j++){
      const u=18.12+j*1.49;
      skin(u,v,5.32+lift,.167,.24,.88,0x905738);
      if(j!==30){
        const h=j%2?6.26:5.31;
        beam([u,h+lift,v],[u+1.49,11.57-h+lift,v],.179,0x985e38,.135);
      }
      for(const y of [5.19,6.18]){
        skin(u,v,y+lift,.27,.288,.206,graphite);
        for(const s of [-1,1])skin(u+s*.078,v,y+lift+.085,.034,.311,.037,0x9c9387);
      }
    }
    const supports=v>10?[19.18,23.4,27.4,31.4,43.2,47.2,55,59,62.52]:
      [23.4,27.4,39.66,40.64,49.21,55,60.65];
    for(const u of supports){
      const start=v>10?0:(u<40?3.8:0);
      const colV=v>10&&u>=55?13.37:v;
      cylinder(u,colV,start,.149,5.31+lift-start,graphite);
      disc(u,colV,start,.23,.185,0x383a39);
      disc(u,colV,4.03+lift*1.57,.194,.172,0x363635);
      for(const s of [-1,1]){
        if(u+s*1.11<18||u+s*1.11>63)continue;
        beam([u,4.12+lift*1.57,colV],[u+s*1.11,5.24+lift,v],.16,steel,.22);
      }
    }
    for(let i=0;i<9;i++){
      const u=20.5+i*5;
      beam([u,6.18+lift,v],[u,7.98,v<8?6.18:11.28],.163,graphite);
      beam([u,6.18+lift,v],[u,6.28,v<8?1.58:15.78],.154,steel);
    }
  }
  for(const v of [5.77,11.6]){
    skin(40.5,v,7.12,44.74,.59,.55,0x444b4e);
    for(let j=0;j<29;j++)skin(18.43+j*1.56,v,7.093,.063,.647,.61,0x343b3e);
    for(const off of [-.48,.48])skin(40.5,v+off,7.01,44.9,.067,.076,0x3a3935);
  }
  for(let i=0;i<=10;i++){
    const u=18.2+4.46*i;
    skin(u,8.7,7.79,.235,9.5,.251,steel);
    for(const v of [4.02,13.38]){
      beam([u,7.8,v],[u,9.76,8.7],.184,0x454a4c);
      beam([u,7.8,v],[u,7.24,v<8?1.72:15.66],.12,0x303339);
    }
    skin(u,8.7,7.78,.081,.082,1.96,steel);
  }
  // A narrow, back-lit ribbed lantern hangs below the weather glazing.
  // This is the red spine visible from the bar, not red-tinted windows.
  const lantern=new K.THREE.MeshLambertMaterial({color:0x572427,emissive:0x902023,
    emissiveIntensity:.42,side:K.THREE.DoubleSide});
  K.material('ge-ruby-rib',lantern);
  K.onSolarAltitude?.(alt=>{lantern.emissiveIntensity=.39+.47*K.THREE.MathUtils.smoothstep(-alt,-.5,8);});
  for(let j=0;j<8;j++){
    const a=PI*j/8,b=PI*(j+1)/8;
    const va=8.7+1.6*Math.cos(a),vb=8.7+1.6*Math.cos(b);
    const ya=8.06+.94*Math.sin(a),yb=8.06+.94*Math.sin(b);
    K.quad('ge-ruby-rib',[point(18.32,ya,va),point(62.7,ya,va),point(62.7,yb,vb),point(18.32,yb,vb)],
      [0,-1,0],uv);
    skin(40.5,va,ya-.07,44.48,.084,.088,graphite);
    for(let i=0;i<21;i++){
      const u=18.36+i*2.21;
      beam([u,ya-.08,va],[u,yb-.08,vb],.116,graphite);
    }
  }
  for(const v of [7.06,10.34]){
    skin(40.5,v,7.82,44.68,.261,.23,0x2a3032);
    skin(40.5,v,7.97,44.48,.095,.067,glow(0xed5a47));
  }
  zone('데블스도어 센트럴시티', '1F', '리셉션 · 브루어리 · 오픈주방 · 화장실', 18, 1.5, 63, 15.9, 0, 11.95, 4);
  zone('데블스도어 센트럴시티', '2F', '라운지 · 바 · 프라이빗룸', 18.3, 1.8, 39.8, 9.2, 3.8, 7.4, 6);
  zone('데블스도어 센트럴시티', '2F', '홀 내부 계단 · 라운지', 18.3, 9.2, 31.2, 12.2, 3.8, 7.4, 6);

  // Photo 03: reception is encountered immediately inside the steel entrance.
  // A left-hand opening leads into the dining hall; the right wall is gridded glass.
  wall(31.8, 10.1, 40.3, 10.1, 0, 3.35, { mat: brick, thick: .14, openings: [{ at: 1.4, w: 2.1, y0: 0, y1: 2.8 }] });
  wall(40.3, 10.1, 40.3, 15.65, 0, 3.35, { mat: 'ge-glass', thick: .05 });
  wall(31.8, 10.1, 31.8, 15.65, 0, 3.35, { mat: brick, thick: .14, openings: [{ at: 3.1, w: 1.05, y0: 0, y1: 2.6 }] });
  K.texture('ge-hex',512,512,(g,w,h)=>{
    const r=K.rand(126),dx=w/10,dy=h/12;
    g.fillStyle='#645b54';g.fillRect(0,0,w,h);
    for(let j=-1;j<13;j++)for(let i=-1;i<11;i++){
      const x=(i+(j%2)*.5)*dx,y=j*dy;
      const shape=scale=>{
        g.beginPath();for(let n=0;n<6;n++){
          const a=n*PI/3;
          g.lineTo(x+dx*.572*scale*Math.sin(a),y+dy*.666*scale*Math.cos(a));
        }
        g.closePath();
      };
      shape(.963);
      g.fillStyle=['#b8b19e','#b2a792','#c7bda3','#978d7e','#b59e85','#a69886'][Math.floor(r()*6)];
      g.fill();g.strokeStyle='#e2d8b877';g.lineWidth=.84;g.stroke();
      if(r()<.22)for(const k of [.74,.41]){
        shape(k);g.strokeStyle='#71675768';g.stroke();
      }
    }
    fleck(g,w,h,r,14500,'#28242024','#fffcea30');
  },[1.96,2.03]);
  slab(31.9,10.2,40.2,15.7,0,{mat:{tex:'ge-hex',gloss:.3},uvRot:ROT,thick:.071});
  slab(31.81,10.04,40.32,15.72,3.45,{mat:0x383631,under:'ge-deck-pan',thick:.096,walk:false});
  for(const u of [31.95,34.17,36.17,38.17,40.16]){
    skin(u,12.86,3.146,.16,5.63,.219,0x464849);
    skin(u,12.86,3.125,.22,5.63,.044,0x6d6c65);
  }
  for(const v of [10.44,12.83,15.55])skin(36.05,v,3.026,8.3,.12,.106,steel);
  skin(36,15.34,3.025,.72,.081,.246,0x335844);
  sign('← 출구',36,15.28,3.15,.643,.206,PI,{bg:'#3a896d',fg:'#ffffff',pxPerM:190});
  for(const u of [32.17,34.23]){
    skin(u,10.12,0,.107,.29,2.88,graphite);
    skin(u,10.1,2.8,.175,.33,.12,bronze);
  }
  skin(33.2,10.09,2.83,2.32,.31,.244,graphite);
  sign('홀  ·  라운지  ↑',33.2,10.265,2.953,2.05,.198,0,{bg:null,fg:'#f2d394',pxPerM:178});
  // Short glazed vestibule to the eastern garden passage.
  for(const v of [7.28,9.72])skin(63,v,0,.31,.107,2.83,graphite);
  skin(63,8.5,2.68,.32,2.58,.22,graphite);
  sign('정원 쪽 출구',62.805,8.5,2.795,1.62,.205,-PI/2,{bg:null,fg:'#f6deae',pxPerM:150});
  for(const v of [6.84,10.2,13.6]) {
    skin(63.69,v,3.05,1.4,.2,.12,steel);
    skin(63.69,v,3.018,1.2,.09,.035,lamp);
    patch(63.69,v,.015,1.41,3.53,'ge-warm');
  }
  skin(63.69,10.75,3.19,1.42,11.5,.15,0x574f45);
  // Framed hatch on the north back wall. It does not lead onto the roof.
  for(const u of [51.55,53,54.45])skin(u,1.7,0,.082,.115,3.12,steel);
  skin(53,1.7,3.09,3.01,.15,.09,steel);
  for(const u of [52.19,53.81]){
    skin(u,1.747,1.34,.89,.051,.64,'ge-blue-deck-glass');
    skin(u,1.774,1.1,1.11,.079,.076,bronze);
  }
  sign('관계자 외 출입 제한',53,1.82,2.39,1.87,.274,0,{bg:'#262929',fg:'#e6ddd2',pxPerM:160});
  // Facilities exist in the evidence; their side-of-hall arrangement is inferred.
  for (const [a, b, label] of [[55, 57.5, '남자 화장실'], [57.5, 60, '여자 화장실'], [60, 62.7, '흡연실']]) {
    const glass = a === 60;
    wall(a, 10.7, b, 10.7, 0, 2.85, { mat: glass ? 'glass' : brick, thick: .12, openings: [{ at: (b - a) / 2, w: 1.1, y0: 0, y1: 2.4 }] });
    wall(a, 10.7, a, 13.2, 0, 2.85, { mat: glass ? 'glass' : brick, thick: .12 });
    wall(a, 13.2, b, 13.2, 0, 2.85, { mat: glass ? 'glass' : brick, thick: .12 });
    slab(a, 10.7, b, 13.2, 2.85, { mat: 0x4f4945, under: 0x494a46, walk: false, thick: .1 });
    sign(label, (a + b) / 2, 10.50, 2.603, 1.55, .29, PI, { bg: '#343b37', fg: '#f3ebdb' });
    box((a + b) / 2 + .6, 11.25, 0, .08, 1, 2.35, glass ? 'glass' : 'wood', { solid: false });
  }
  wall(62.7, 10.7, 62.7, 13.2, 0, 2.85, { mat: 'glass', thick: .05 });
  // Keep the existing north–south u53 through-route and v9.3 main aisle clear.
  const shelfTex=K.T.custom('ge-cellar-map',512,512,(g,w,h)=>{
    const r=K.rand(9073);
    for(let row=0;row<4;row++){
      const top=128*row;
      const grad=g.createLinearGradient(0,top,0,top+128);
      for(const [t,c] of [[0,'#fff8d4'],[.19,'#ffc865'],[.55,'#e69843'],[1,'#602e16']])grad.addColorStop(t,c);
      g.fillStyle=grad;g.fillRect(0,top,w,128);
      for(let j=0;j<20;j++){
        const x=j*25.6+3,y=top+120,H=r()*24+46;
        g.fillStyle=['#61350e','#4c230b','#42331c','#8e431b'][Math.floor(4*r())];
        g.fillRect(x,y-H,19,H);
        g.fillRect(x+6,y-H-23,7,23);g.fillRect(x+3,y-H-5,13,5);
        g.fillStyle='#ffee984a';g.fillRect(x+2,y-H+1,2,H-6);
        g.fillStyle=j%2?'#bd8a47':'#e4bf78';g.fillRect(x+1,y-H*.74,17,H*.41);
        g.fillStyle='#633813';g.fillRect(x+5,y-H*.59,9,3);
      }
      g.fillStyle='#332319';g.fillRect(0,top+120,w,8);
    }
  },[1,1]).tex;
  K.material('ge-cellar',new K.THREE.MeshLambertMaterial({map:shelfTex,emissiveMap:shelfTex,
    emissive:0xffc490,emissiveIntensity:.36}));
  // Back-to-back banquette and bar cabinets hide the lift mechanism from
  // the hall while leaving its two original west landings unobstructed.
  for(const y of [0,3.8]){
    const h=y?2.78:3.5;
    panel(39.307,8.253,39.307,6.447,y+.24,y+h,'ge-cellar');
    panel(37.39,8.38,39.31,8.38,y+.24,y+h,'ge-cellar');
    for(const u of [37.34,38.3,39.32])skin(u,8.4,y,.11,.14,h+.05,walnut);
    for(const v of [6.394,7.35,8.306])skin(39.34,v,y,.125,.117,h+.05,walnut);
    for(let i=0;i<5;i++){
      const z=y+.2+i*(h-.21)/4;
      skin(38.35,8.41,z,2.01,.14,.064,walnut);
      skin(39.35,7.35,z,.16,2.1,.064,walnut);
    }
    skin(38.34,8.38,y,2.01,.207,.255,0x382924);
    skin(39.35,7.35,y,.207,2.1,.255,0x382924);
  }
  skin(38.3,7.35,6.611,2.26,2.4,.14,steel);
  for(const u of [20.15,25.55,31.44,36.25]){
    skin(u,5.46,3.328,.13,7.21,.222,graphite);
    skin(u,5.46,3.299,.215,7.21,.043,steel);
    for(const v of [3.65,6.58])skin(u,v,3.266,.132,.726,.045,lamp);
  }
  for(const v of [3.13,6.45,8.93])skin(29.07,v,3.421,21.43,.24,.141,0x443428);
  for(const [u,v,w] of [[24.76,12.22,12.8],[35.47,9.2,8.7]]){
    skin(u,v,3.54,w,.16,.42,walnut);
    skin(u,v,3.91,w,.19,.093,bronze);
    skin(u,v,3.51,w,.091,.033,lamp);
    skin(u,v,4.861,w,.119,.06,0x966b3c);
    for(let j=0;j<=w;j+=.35)skin(u-w/2+j,v,3.964,.026,.025,.914,steel);
  }
  for(const s of [-1,1]){
    const v=10.56+s*.916;
    beam([19.94,.04,v],[29.6,3.792,v],.135,graphite,.22);
    beam([19.91,.97,v],[29.52,4.775,v],.094,0x8c613b,.085);
    for(let i=0;i<=18;i++){
      const h=3.8*i/18;
      skin(19.91+9.59*i/18,v,h,.042,.047,.965,graphite);
    }
  }

  function seat(u,v,y,side,tall=true){
    const h=tall ? .681 : .414;
    box(u,v,y+h,.431,.434,.063,0x976337,{walkTop:false});
    for(const du of [-1,1])for(const dv of [-1,1]){
      beam([u+du*.212,y,v+dv*.211],[u+du*.173,y+h,v+dv*.16],.027,graphite);
    }
    for(const s of [-1,1]){
      beam([u-.187,y+.231,v+s*.187],[u+.187,y+.231,v+s*.187],.024,graphite);
      beam([u-side*.174,y+h,v+s*.171],[u-side*.236,y+h+.337,v+s*.209],.029,steel);
      beam([u-side*.236,y+h+.337,v+s*.209],[u-side*.258,y+h+.41,v+s*.123],.03,steel);
    }
    skin(u-side*.26,v,y+h+.397,.033,.268,.04,graphite);
    skin(u-side*.229,v,y+h+.192,.036,.38,.113,0x514232);
    if(tall)skin(u+side*.196,v,y+.215,.033,.401,.043,0x6c634d);
  }
  function service(u,v,y) {
    skin(u,v,y,.139,.214,.152,0xac916b);
    skin(u,v,y+.152,.112,.099,.049,linen);
    disc(u,v+.176,y,.047,.177,0x464337,7);
    disc(u,v+.176,y+.174,.049,.035,bronze,7);
    disc(u,v-.173,y,.04,.116,0xc9bb9c,7);
  }
  function pint(u,v,y,i) {
    const beer=[0xd89b44,0xa5652e,0x573525][i%3];
    turned(u,v,y,[[0,.042,beer],[.139,.055,linen],[.16,.056,linen],[.16,0]],8);
  }
  function communal(u,v,y,len=3.09) {
    patch(u,v,y+.012,3.1,len+1.4,'ge-contact');
    box(u,v,y+.967,1.044,len,.109,boards);
    for(const s of [-1,1]){
      const z=v+s*(len*.5-.251);
      for(const du of [-.4,.4])skin(u+du,z,y,.073,.077,1.005,steel);
      skin(u,z,y+.146,.83,.065,.056,graphite);
      skin(u+s*.398,v,y+.876,.072,len-.12,.116,steel);
    }
    for(let i=0;i<4;i++){
      const z=v+len*(i-1.5)/4;
      for(const s of [-1,1])seat(u+s*.858,z,y,-s);
      if(i%2===0)service(u,z,y+1.082);
      else {
        pint(u+.25,z,y+1.082,i);
        disc(u-.211,z,y+1.084,.129,.02,0xd7cbb2,12);
        disc(u-.211,z,y+1.105,.092,.016,0x995739,8);
      }
    }
  }
  // The visible roof is made of raw quads; register its covered footprint for
  // area loading as well. This is not an extra rendered flat ceiling.
  K.phys.addCeiling(rect(18, 1.5, 63, 15.9), 8.65);
  zone('데블스도어 센트럴시티', '1F', '측면 출입구', 17.1, 6, 18, 11.4, 0, 3.4, 4);
  K = parkingKit;
  zone('동측 주차 안내사무실', '1F', '정산 부스', 99.8, 9.8, 102.2, 11.75, 0, 2.9, 2);

  K = diningKit;
  {
    // Dark zinc host station with keg bases, sliding paper menus, lit
    // counter lip and low pendants from the actual ceiling grid.
    box(37,12.63,.729,4.58,.8,.36,graphite);
    skin(37,12.66,1.08,4.79,.933,.083,liftStone);
    skin(37,13.123,.973,4.69,.069,.117,steel);
    skin(37,13.109,.92,4.55,.022,.041,lamp);
    patch(37,12.98,.02,5.85,2.37,'ge-contact');
    for(const u of [34.78,38.2,39.25])disc(u,12.66,0,.073,1.093,steel);
    for(const u of [35.38,36.36,37.34])turned(u,12.73,.02,
      [[0,.294,steel],[.089,.301,0x777f81],[.165,.323,0x717878],[.291,.323,0x939893],
        [.33,.34,0x717878],[.55,.32,0x9ca4a7],[.596,.337,0x62686a],[.687,.28,steel],[.753,.174]],14,true);
    for(const [i,lines] of [['메뉴 안내','수제맥주 · 피자'],['자리 안내','홀 · 라운지'],
      ['음식 주문','버거 · 스테이크'],['이용 안내','단체 예약'],['주차 등록','차량 번호 확인']].entries()){
      const u=34.97+i*.671;
      skin(u,12.81,1.16,.543,.086,.41,graphite);
      sign(lines,u,12.86,1.366,.495,.375,0,{bg:'#ebe3cf',fg:'#352a23',pxPerM:274});
      skin(u,12.81,1.155,.558,.161,.027,bronze);
    }
    box(39.72,14.47,0,.491,.444,.105,graphite);
    box(39.72,14.47,.105,.124,.139,1.168,steel);
    sign(['대기 등록','인원 선택'],39.72,14.57,1.344,.508,.613,0,{bg:'#f2efdf',fg:'#25342f',box:.091,pxPerM:204});
    sign('리셉션 · 결제',37,13.19,.794,1.42,.22,0,{bg:null,fg:'#e6cb99',pxPerM:227});
    skin(38.84,12.71,1.16,.514,.367,.124,graphite);
    skin(38.84,12.73,1.27,.428,.067,.269,graphite);
    sign('결제',38.84,12.778,1.412,.394,.219,0,{bg:'#65827b',fg:'#fffbef',pxPerM:207});
    for(let i=0;i<9;i++)skin(40.277,10.145+i*.684,0,.079,.055,3.351,graphite);
    for(const y of [.125,.815,1.499,2.183,2.867,3.3])skin(40.277,12.9,y,.083,5.55,.059,graphite);
    box(31.8,13.2,0,.115,1.06,.834,walnut);
    box(31.8,13.2,.834,.05,1.06,1.775,'ge-glass');
    for(const v of [12.671,13.73])skin(31.8,v,.84,.14,.076,1.803,walnut);
    for(const y of [.842,1.52,2.59])skin(31.8,13.2,y,.142,1.069,.075,walnut);
    sign('사무실',31.912,13.2,1.72,.533,.176,PI/2,{bg:'#483730',fg:'#ead9b7',pxPerM:195});
    skin(31.899,13.53,1.17,.116,.063,.199,bronze);
    for(const [i,u] of [34.76,35.48,36.22,36.96,37.67,38.39,39.11].entries()){
      const h=[2.23,2.42,2.29,2.34,2.21,2.42,2.31][i];
      skin(u,12.83,h+.116,.012,.012,3.11-h,graphite);
      disc(u,12.83,h+.101,.046,.106,0x26211c);
      turned(u,12.83,h,[[0,.011,lamp],[.036,.051,lamp],[.102,.029]],8);
      if(i%2===0){
        panel(u-.771,10.196,u+.771,10.196,.81,2.96,'ge-warm');
        patch(u,13.36,.02,2.53,3.81,'ge-warm');
      }
    }
    for(const u of [38.51,39.31]){
      disc(u,14.82,0,.121,.073,graphite);
      disc(u,14.82,.068,.022,.819,liftStone);
      disc(u,14.82,.878,.043,.141,graphite);
    }
    skin(38.91,14.82,.918,.8,.018,.052,0x4b322c);
    for(const u of [56.25,58.75,61.35]){
      skin(u,10.575,2.461,1.744,.107,.296,steel);
      skin(u,10.51,2.438,1.58,.06,.03,tube);
      for(const s of [-1,1])skin(u+s*.57,10.637,0,.079,.179,2.445,graphite);
      skin(u,11.713,2.712,.928,.166,.056,tube);
      if(u<60){
        skin(u-.897,11.9,1.07,.026,.756,.85,'ge-blue-deck-glass');
        skin(u-.78,11.87,.917,.046,.043,.125,mullion);
        skin(u-.732,11.87,1.027,.11,.055,.031,mullion);
        disc(u,12.599,.437,.228,.022,linen,12);
      }
    }
  }
  detail('데블스도어 · 주방과 편의시설', '1F', 0, 3.52, rect(31, 1.5, 62.75, 13.1), () => {
    // Existing long service counter is the open kitchen's customer-facing edge.
    for (const u of [32.5, 34.6, 36.7, 38.6]) {
      box(u, 2.25, 0, 1.65, 1, .9, { tex: 'metal', color: 0xa1aaa3 });
      box(u, 2.25, .9, 1.75, 1.1, .08, { tex: 'metal', color: 0xc2c9bf, gloss: .5 });
      if (u < 36) for (const du of [-.42, .42]) cylinder(u + du, 2.25, .99, .22, .05, steel, { solid: false, seg: 16 });
      else box(u, 2.25, .99, 1.2, .65, .04, 0x4a5553, { solid: false });
    }
    box(34.6, 2.3, 2.65, 5.9, 1.3, .42, { tex: 'metal', color: 0x8b9693 }, { solid: false });
    for (const u of [33, 36]) beam([u, 3, 2.3], [u, 3.5, 2.3], .35, { tex: 'metal', color: 0x77817c });
    // Separate kitchen extraction and prep area behind the interrupted bar.
    skin(35.21,1.69,1.12,7.74,.104,1.04,liftStone);
    for(const y of [1.253,1.985,2.166])skin(35.21,1.792,y,7.78,.13,.071,steel);
    for(let i=0;i<17;i++){
      const u=31.63+i*.437;
      skin(u,1.93,2.203,.291,.395,.072,0x484841);
      if(i%4!==0)disc(u,1.91,2.281,.105,.127+i%3*.047,[0x51493a,0x9c6445,0x897d58][i%3],8);
    }
    for(const u of [32.34,33.02,34.67,35.37]){
      turned(u,2.269,1.042,[[0,.122,0x424d50],[.093,.17,0x7c8782],[.149,.163,0x4e5a5b],[.181,.041]],12,true);
      skin(u+.217,2.269,1.133,.196,.036,.047,graphite);
    }
    for(let j=0;j<17;j++)skin(31.96+j*.33,2.903,2.697,.247,.132,.263,0x545c5b);
    skin(34.6,2.918,2.644,5.79,.106,.049,tube);
    skin(35.11,4.192,2.309,2.77,.146,.43,graphite);
    for(const u of [34.13,36.09])skin(u,4.2,2.708,.038,.043,.782,steel);
    sign('오픈주방',35.11,4.282,2.538,2.21,.273,0,{bg:null,fg:'#f2d7a5',pxPerM:160});
    for(const u of [32.19,33.87,36.8,38.56]){
      for(let i=0;i<5;i++)disc(u,4.728,1.167+i*.028,.142,.024,linen,10);
      skin(u,4.329,1.162,.439,.073,.281,steel);
      skin(u,4.379,1.198,.399,.019,.199,0xc8c8b4);
    }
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

  });
  {
    // Two copper kettles and three stainless fermenters. The mirrored
    // bands follow the vessel profile, with a neck, sight tube, manway,
    // offset valve line and return header visible through the steel screen.
    wall(40.2,4.09,61.83,4.09,0,4.26,{mat:'ge-glass',thick:.028,
      openings:[{at:12.8,w:3,y0:0,y1:3.14}]});
    for(const [a,b] of [[40.2,51.5],[54.5,61.83]]){
      const n=Math.round((b-a)/1.74);
      for(let k=0;k<=n;k++)skin(a+(b-a)*k/n,4.08,0,.067,.14,4.35,graphite);
      for(const y of [.24,1.82,3.36,4.19])skin((a+b)/2,4.08,y,b-a,.151,.076,graphite);
      skin((a+b)/2,3.88,4.13,b-a,.116,.064,tube);
    }
    skin(53,4.08,3.13,3,.15,1.12,'ge-glass');
    skin(53,4.08,3.13,3,.14,.077,steel);
    for(const u of [42.13,45.64,49.16,56.46,59.96]){
      const copperPot=u<47,tone=copperPot?0xb76841:0x94a5a5,
        seal=copperPot?0xdca467:0xc3d2d0,trim=copperPot?0x734836:0x5b6b70;
      const v=2.88;
      patch(u,v,.014,2.63,2.38,'ge-contact');
      box(u,v,.46,1.21,1.15,1.54,trim);
      const kettle=[[.43,.33,trim],[.55,.63,tone],[.7,.851,seal],[.78,.887,tone],
        [.848,.886,trim],[.884,.878,tone],[2.39,.878,seal],[2.435,.904,seal],
        [2.5,.904,trim],[2.543,.875,tone],[2.64,.84,tone],[2.76,.73,tone],
        [2.85,.53,seal],[2.886,.51,tone],[2.951,.26,seal],[3.003,.194,trim],
        [3.1,.18,trim],[3.158,.149]];
      const tank=[[.31,.168,tone],[.69,.745,seal],[.755,.793,tone],[2.58,.793,trim],
        [2.61,.817,seal],[2.677,.817,tone],[3.09,.793,seal],[3.162,.781,tone],
        [3.31,.56,seal],[3.4,.22,trim],[3.44,.145]];
      turned(u,v,0,copperPot?kettle:tank,32,true);
      const y=copperPot?3.12:3.4;
      disc(u,v,y,.131,4.14-y,trim,18);
      for(const z of [y+.087,3.82,4.064])disc(u,v,z,.166,.051,seal,16);
      for(const du of [-.49,.49])for(const dv of [-.41,.41]){
        disc(u+du,v+dv,0,.082,.72,trim);disc(u+du,v+dv,.034,.125,.05,seal);
      }
      for(const [dx,h,c] of [[-.686,.34,trim],[.714,1.01,seal]]){
        disc(u+dx,v+.762,h,.029,2.27-h,c);
        for(const a of [h,2.12])skin(u+dx,v+.539,a,.067,.499,.06,seal);
        skin(u+dx,v+.787,h+.241,.243,.093,.071,0x8c3025);
      }
      // Circular inspection port facing the bartender.
      const z=v+(copperPot ? .89 : .801);
      for(let i=0;i<16;i++){
        const a=i*PI/8,b=a+PI/8;
        beam([u+.195*Math.cos(a),1.704+.195*Math.sin(a),z],
          [u+.195*Math.cos(b),1.704+.195*Math.sin(b),z],.057,seal,.044);
        K.triangle(0x433c34,[point(u,1.704,z+.01),point(u+.18*Math.cos(a),1.704+.18*Math.sin(a),z+.01),
          point(u+.18*Math.cos(b),1.704+.18*Math.sin(b),z+.01)],[V[0],0,V[1]],uv);
      }
      skin(u,3.04,4.028,.61,.24,.055,tube);
      panel(u-1.25,1.655,u+1.25,1.655,.56,4.4,'ge-warm');
    }
    for(const [v,h,d,c] of [[2.88,4.15,.233,0x666664],[2.48,3.72,.088,0x898d88],[2.25,3.86,.101,0x636a68]]){
      skin(51.1,v,h,21.63,d,d,c);
      for(let j=0;j<9;j++)skin(40.42+2.67*j,v,h-.018,.084,d+.052,d+.041,0xacada4);
    }
    for(const u of [40.3,43.72,47.18,50.69,55.13,58.24,61.81]){
      skin(u,4.77,4.454,.133,5.49,.154,graphite);
      skin(u,4.77,4.612,.172,5.49,.083,0x815431);
      skin(u,6.22,4.71,.046,.051,2.58,steel);
      skin(u,5.28,4.35,.278,.198,.093,lamp);
    }
    skin(51,5.28,4.482,22.13,.23,.145,0x80573c);
    // Long zinc counter, brass edging, chevron inlays and a continuous
    // warm wash below the top. Leave the cross-aisle at u=53 clear.
    for(const [a,b] of [[20.04,29.96],[31.12,50.79],[55,61.38]]){
      const c=(a+b)/2,w=b-a,low=a<21,v=low?3.25:4.75,d=low?1.25:.75,f=v+d/2;
      box(c,v,0,w,d,1.025,0x523723);
      skin(c,v,1.026,w+.11,d+.132,.095,liftStone);
      skin(c,v,1.12,w+.117,d+.156,.038,0xac9a77);
      skin(c,f+.039,.923,w,.074,.073,graphite);
      skin(c,f+.08,.904,w,.036,.029,lamp);
      skin(c,f+.022,.064,w,.096,.088,steel);
      skin(c,f+.179,.196,w,.045,.05,bronze);
      const drawers=Math.round(w/.92);
      for(let i=0;i<drawers;i++){
        const x=a+(i+.5)*w/drawers,q=w/drawers*.5-.04;
        skin(x,f+.025,.148,q*2,.074,.738,i%2?0x68472e:0x765135);
        for(const s of [-1,1]){
          beam([x,.325,f+.079],[x+s*q,.834,f+.079],.032,0x976d45,.063);
          beam([x,.166,f+.078],[x+s*q,.668,f+.078],.035,0x9c714a,.053);
        }
        skin(x-q,f+.034,.184,.029,.34,.052,steel);
        if(i%2===0)panel(x-.99,f+.119,x+.99,f+.119,.14,1.167,'ge-warm');
      }
    }
    box(30.41,4.06,0,.92,2.08,1.02,walnut);
    skin(30.41,4.06,1.02,1.02,2.17,.136,liftStone);
  }
  detail('데블스도어 · 주류와 탭', '1F', 0, 3.6, rect(19.8, 1.5, 61.4, 5.34), () => {
    for(const c of [22.94,27.53]){
      panel(c-2.22,1.71,c+2.22,1.71,.18,3.28,'ge-cellar');
      for(const y of [.87,1.65,2.42,3.2]){
        skin(c,1.89,y,4.53,.431,.059,walnut);
        skin(c,1.98,y-.067,4.46,.068,.043,lamp);
      }
      for(const dx of [-2.26,0,2.26])skin(c+dx,1.93,.17,.075,.46,3.15,graphite);
    }
    function bottle(u,v,y,i){
      const color=[0x365444,0x854323,0x482b23,0x775531,0x403931][i%5];
      disc(u,v,y,.046,.172,color,7);
      disc(u,v,y+.045,.048,.078,i%3===1?0xcdac67:0xe3d6aa,7);
      disc(u,v,y+.171,.022,.096,color,6);
      disc(u,v,y+.267,.024,.017,bronze,6);
    }
    for(let i=0;i<19;i++)bottle(21.4+i*.391,1.986,1.713,i);
    for(let i=0;i<22;i++)bottle(41.17+i*.19,4.592,1.16,i);
    for(const [c,v] of [[25.36,3.35],[47.43,4.81]]){
      for(const s of [-1,1])turned(c+.95*s,v,1.16,[[0,.15,bronze],[.051,.13,copper],[.648,.104,bronze],[.73,.086,copper],[.784,0]],12,true);
      skin(c,v,1.705,1.91,.148,.154,copper);
      skin(c,v,1.807,1.894,.162,.04,bronze);
      for(let j=0;j<7;j++){
        const u=c+(j-3)*.236;
        skin(u,v+.118,1.686,.061,.217,.057,bronze);
        beam([u,1.72,v+.214],[u,1.624,v+.262],.038,bronze);
        disc(u,v+.129,1.734,.027,.087,bronze,7);
        disc(u,v+.129,1.821,.038,.133,j%3===0?linen:graphite,7);
      }
    }
    sign('데블스도어',25.2,4.02,.59,2.2,.27,0,{bg:null,fg:'#f7ce90',pxPerM:175});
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
  });
  const communalRows=[[23.6,6.98],[30.2,6.98],[42.5,6.98],[48.7,6.98],[57.5,6.95],[60.7,6.5,2.45],
      [42.5,11.82],[48.7,11.82]];
  detail('데블스도어 홀 · 테이블과 손님', '1F', 0, 8.6, rect(18, 5.3, 63, 15.9), () => {
    for(const [u,v,len] of communalRows)communal(u,v,0,len);
  });
  {
    for(const u of windowUs) {
      patch(u,14.64,.012,3.8,2.44,'ge-contact');
      box(u,15.018,0,2.62,.73,.387,walnut);
      skin(u,15.34,.404,2.62,.14,.712,0x48332b);
      for(const du of [-.863,0,.863]){
        skin(u+du,14.989,.385,.838,.725,.137,0x684b3b);
        skin(u+du,15.233,.56,.839,.185,.527,0x735445);
        for(const s of [-1,1])skin(u+du+s*.24,15.13,.783,.023,.018,.025,walnut);
      }
      box(u,14.102,.691,1.511,.762,.066,boards);
      disc(u,14.102,0,.253,.044,graphite);
      cylinder(u,14.102,.042,.056,.655,steel);
      service(u-.41,14.1,.764);pint(u+.395,14.13,.764,1);
      // Kitchen, booth and corridor lamps hang from structural members.
      skin(u,14.16,2.47,.021,.022,3.725,graphite);
      turned(u,14.16,2.166,[[.02,.19,graphite],[.082,.195,steel],[.234,.1,copper],[.295,.065]],12);
      disc(u,14.16,2.174,.171,.027,lamp);
      patch(u,14.1,.759,1.47,.739,'ge-warm');
      panel(u-1.53,15.67,u+1.53,15.67,.061,3.109,'ge-warm',-1);
    }
  }
  detail('데블스도어 · 천장과 테이블 좌석', '1F', 0, 8.6, rect(18, 1.5, 63, 15.9), () => {
    // Suspended black domes, small filament globes and inclined ducts.
    for(const [u,v] of communalRows){
      const top=u<31.3?3.49:7.27;
      for(const s of [-1,1]){
        const z=v+s*.74;
        skin(u,z,2.26,.017,.017,top-2.26,graphite);
        turned(u,z,2.066,[[0,.17,copper],[.021,.17,graphite],[.125,.126,graphite],[.195,.045]],12);
        disc(u,z,2.067,.158,.023,lamp);
        patch(u,z,1.082,.99,1.45,'ge-warm');
      }
      if(u>32)skin(u,v,7.21,.075,3.48,.087,steel);
    }
    for(const v of [5.46,8.12,11.96,14.18]){
      const yAt=u=>(v>14?5.09:6.94)-.345*Math.sin(PI*((u-18.5)%8.8)/8.8);
      for(let i=0;i<44;i++){
        const u=18.5+i,y=yAt(u);
        if(v===8.12&&u>=37&&u<=39.5)continue;
        beam([u,y,v],[u+1,yAt(u+1),v],.019,steel);
        disc(u,v,y-.091,.028,.1,graphite,6);
        disc(u,v,y-.168,.045,.079,i%5===0?glow(0xffb256):lamp,7);
      }
    }
    for(const u of [23.4,31.4,43.2,47.2,55,59]){
      skin(u,15.51,3.35,.052,.44,.053,graphite);
      disc(u,15.31,3.04,.115,.312,lamp,8);
      for(const y of [2.978,3.35])disc(u,15.31,y,.148,.063,graphite);
      panel(u-.804,15.709,u+.804,15.709,2.196,3.835,'ge-warm',-1);
    }
    // Keep the historical promotion on the far brick wall. The actual
    // truss, skylight, bar and open aisle remain clear in the long view.
    sign(['쓱데이 · 쓱토버페스트','데블스도어'],18.24,8.8,5.056,4.94,.987,PI/2,
      {bg:'#932f37',fg:'#ecdfc7',pxPerM:152});
    for(const i of [0,1,2,3,4,6,7]){
      const [u,v]=communalRows[i],s=i%2===0?1:-1;
      const [x,z]=W(u+s*.858,v-.386);
      K.person(x,.272,z,{sit:true,h:1.7,shirt:[0x74413a,0x33485b,0xbba58c,0x414540][i%4],
        pants:0x2a2b30,rotY:ROT-s*PI/2});
      if(i===0||i===2||i===7) {
        const [a,b]=W(u-s*.858,v+.386);
        K.person(a,.272,b,{sit:true,h:1.69,shirt:0x605344,pants:0x26282b,rotY:ROT+s*PI/2});
      }
    }
    for(const u of [25.4,45.2,57]){
      const [x,z]=W(u,14.94);
      K.person(x,.052,z,{sit:true,h:1.71,shirt:u===57?0x7a6f61:0x4d4c4a,pants:0x292c30,rotY:ROT+PI});
    }
    for(const [u,v] of [[39,11.67],[60.15,9.79],[26,2.38]]){
      const [x,z]=W(u,v);K.person(x,0,z,{shirt:0x414447,rotY:ROT,browse:false});
    }
    // Menu stand is off the door approach, not in its opening.
    box(32, 16.6, 0, .75, .55, .1, steel); box(32, 16.6, .1, .07, .07, 1.45, steel);
    sign(['데블스도어', '수제맥주 · 식사', '피자 · 버거'], 32, 16.62, 1.3, .72, 1.5, 0, { bg: '#25323b', fg: '#eee5cf' });
  });
  detail('데블스도어 2층 라운지 · 바 · 프라이빗룸', '2F', 3.8, 7.5, rect(18.3, 1.8, 39.8, 12.2), () => {
    // Lounge path runs along v=4.73 and up the clear u=30.45 landing.
    // The private room has an operable-width doorway at its east end.
    const h=3.8;
    for(const [a,b] of [[18.39,27],[27,39.53]]){
      const c=(a+b)/2;
      skin(c,1.83,4.035,b-a,.08,2.45,walnut);
      for(let u=a;u<b;u+=1.09)skin(u,1.91,4.075,.067,.092,2.39,0x705134);
      for(const y of [4.043,6.317])skin(c,1.923,y,b-a,.09,.083,bronze);
      skin(c,1.945,6.39,b-a,.07,.041,lamp);
    }
    for(let j=0;j<=7;j++)skin(18.34+j*1.228,5.25,h,.058,.087,2.74,steel);
    for(const y of [3.89,4.81,6.373])skin(22.65,5.25,y,8.7,.096,.067,steel);
    for(const v of [1.88,2.68,4.12,5.25])skin(27,v,h,.105,.062,2.704,steel);
    skin(27,3.51,6.22,.117,3.54,.119,steel);
    function loungeSet(u,v,w){
      patch(u,v,h+.022,w+1.52,2.71,'ge-contact');
      box(u,v,h+.687,w,.829,.102,boards);
      for(const s of [-1,1]) {
        skin(u+s*(w/2-.24),v,h,.076,.651,.696,graphite);
        for(const dx of [-.34,.34]){
          const x=u+dx*w;
          for(const a of [-1,1])for(const b of [-1,1])
            skin(x+a*.199,v+s*.714+b*.171,h,.046,.046,.423,walnut);
          box(x,v+s*.714,h+.405,.483,.429,.103,0x685444,{walkTop:false});
          skin(x,v+s*.938,h+.544,.455,.068,.259,laurel);
          skin(x,v+s*.938,h+.805,.48,.074,.047,0x734628);
          for(const a of [-1,1])skin(x+a*.199,v+s*.916,h+.434,.046,.046,.39,walnut);
        }
        pint(u+s*.43,v,h+.797,1);
      }
      service(u,v,h+.797);
      skin(u,v,5.93,.024,.026,1.532,steel);
      disc(u,v,5.701,.182,.252,0x6b4c31,12);
      disc(u,v,5.687,.15,.022,lamp,12);
      patch(u,v,h+.803,w*.88,.82,'ge-warm');
    }
    for(const u of [20.88,24.64,32.61,36.91])loungeSet(u,3.039,2.476);
    for(const u of [32.48,35.29])loungeSet(u,6.928,1.905);
    for(const u of [21.6,27.42])communal(u,7.18,h,3.09);
    box(29.13,2.48,h,1.75,.777,1.067,walnut);
    skin(29.13,2.48,4.86,1.891,.846,.1,liftStone);
    for(let j=0;j<6;j++)disc(28.6+j*.214,2.438,4.96,.047,.284,j%2?0x374e40:0x5d4635,8);
    sign('프라이빗룸',22.6,2.031,5.657,2.74,.399,0,{bg:'#372c26',fg:'#f0d7a6',pxPerM:161});
    sign('라운지 · 바',34.24,2.031,5.657,2.64,.399,0,{bg:'#372c26',fg:'#f0d7a6',pxPerM:161});
    for(const [u,v] of [[21.6,7.18],[27.43,7.18]]){
      const [x,z]=W(u+.862,v+.386);
      K.person(x,h+.272,z,{sit:true,h:1.73,shirt:u<22?0x6a5865:0x475468,pants:0x24282b,rotY:ROT-PI/2});
    }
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
    const v=24.17,[x,z]=gardenPoint(s,v),dx=x-333.85,dz=z-16.3;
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
    floorText('천천히', 65.3, 14.6, y + .025, 2, .85);
    floorText('↑', 101.7, 8.7, y + .025, 1.3, 2.5);
    if (y === 0) {
      // The photo shows a real glazed booth beside the exit, not in the lane.
      // Corner office with a real side service window, work bench,
      // striped curb, aluminium transoms and recessed lighted fascia.
      box(101,10.8,0,1.97,1.78,.12,0x4e5554);
      box(101,10.8,.117,1.776,1.615,.788,0xbbaf9c);
      for(const dv of [-.818,.818])skin(101,10.8+dv,.922,1.806,.028,1.4,'ge-glass');
      for(const s of [-1,1]){
        skin(101+s*.891,10.8,.922,.026,1.61,1.41,'ge-blue-deck-glass');
        for(const v of [9.954,10.81,11.645])skin(101+s*.9,v,.108,.073,.083,2.292,0x565f60);
        skin(101+s*.481,11.635,.915,.047,.06,1.41,mullion);
      }
      for(const y of [.951,1.962,2.307])skin(101,10.8,y,1.933,1.733,.045,0x6b7777);
      skin(101,10.8,2.337,2.179,1.969,.217,spruce);
      skin(101,10.8,2.563,2.224,1.994,.05,0x768878);
      skin(101,11.31,.932,1.741,.647,.079,liftStone);
      skin(101.24,11.26,1.057,.48,.147,.289,0x262e32);
      skin(101.24,11.187,1.089,.432,.019,.227,glow(0x86a9b5));
      skin(101,11.695,1.968,1.73,.12,.391,0x364640);
      skin(101,11.714,1.936,1.614,.064,.044,tube);
      sign('주차 안내사무실',101,11.779,2.148,1.63,.305,0,{bg:null,fg:'#efe8d3',pxPerM:205});
      sign('반포천 공영주차장',101,11.633,.537,1.544,.339,0,{bg:'#e1ded4',fg:'#263431',pxPerM:178});
      patch(101,12.05,.016,2.5,1.64,'ge-milk');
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
  // Beneath the restaurant the structure changes from edge trusses to
  // two rows of short piers. Separate light, service and travel bands keep
  // the aisle open along the full length of each floor.
  const pierGrid=[20,28,36,44,52,60];
  const stripes=[0xc47742,0x486b86,0x448174];
  const signInk=['#af5a29','#235a7f','#2c6a5c'];
  function parkingArrow(u,v,y,angle) {
    const p=(x,z)=>point(u+Math.cos(angle)*x-Math.sin(angle)*z,y+.024,v+Math.sin(angle)*x+Math.cos(angle)*z);
    K.quad(0xe3e0cf,[p(-1.36,-.12),p(.27,-.12),p(.27,.12),p(-1.36,.12)],[0,1,0]);
    K.triangle(0xe3e0cf,[p(.25,-.58),p(1.46,0),p(.25,.58)],[0,1,0],uv);
  }
  function tubeUnit(u,v,ceiling,length) {
    skin(u,v,ceiling-.133,length,.21,.124,0x464c4b);
    for(const dv of [-.052,.052])skin(u,v+dv,ceiling-.168,length-.07,.063,.036,tube);
    for(const s of [-1,1])skin(u+s*length*.38,v,ceiling-.084,.035,.081,.09,steel);
  }
  for(const [i,y] of parkingLevels.entries()) {
    const floor=(i+1)+'층',top=i===2?gardenLevel-.52:y+secondDeck-.3;
    const band=stripes[i],bg=signInk[i];
    for(const u of pierGrid)for(const v of [2.5,14.4]){
      if(u===52)continue;
      box(u,v,y,.53,.53,top-y,concrete);
      skin(u,v,top-.34,.73,.73,.34,0x858982);
      skin(u,v,y,.64,.64,.25,graphite);
      skin(u,v,y+.26,.565,.565,.92,band);
      skin(u,v,y+1.18,.567,.567,.047,painted);
      skin(u,v,y+1.227,.565,.565,.4,band);
      for(const s of [-1,1]){
        skin(u+s*.26,v,y+.26,.068,.573,.74,steel);
        for(const h of [.41,.71])skin(u+s*.26,v,y+h,.074,.58,.127,0xe9c151);
      }
      patch(u,v,y+.011,2.14,2.14,'ge-contact');
      sign(floor,u,v+(v>5?-.292:.292),y+1.4,.42,.3,v>5?PI:0,{bg:null,fg:'#fffef3',pxPerM:180});
    }
    for(const u of pierGrid) {
      skin(u,6.5,top-.196,.26,20.5,.195,0x606869);
      skin(u,6.5,top-.224,.39,20.5,.053,0x969b99);
    }
    for(const [v,d] of [[2.5,.27],[14.4,.27],[-2.12,.17]]){
      const width=v<0?95.6:48,center=v<0?48:40;
      skin(center,v,top-.26,width,d,.22,0x4d5559);
      skin(center,v,top-.295,width,d+.17,.048,0x939b97);
    }
    for(const [v,w,c] of [[6.48,.075,0x8d4437],[6.7,.054,0xa4a49f],[10.38,.125,0x767e7c],[10.62,.082,0x4d6066]]) {
      skin(40.2,v,top-.28,47.7,w,w,c);
    }
    for(const v of [16.65,17.04]) {
      const a=v<17?16.8:64.4,b=v<17?64.4:104.7;
      skin((a+b)*.5,v,y+.01,b-a,.093,.26,0x444b49);
      skin((a+b)*.5,v,y+.6,b-a,.095,.32,band);
      skin((a+b)*.5,v,y+1.04,b-a,.094,.055,painted);
      skin((a+b)*.5,v,top-.37,b-a,.2,.34,0x626967);
      for(let u=a+2;u<b;u+=5.2)skin(u,v-.055,y+.05,.041,.02,top-y-.3,0x4c5858);
    }
    for(let u=20.1;u<63;u+=5.6) {
      skin(u,6.59,top-.32,.055,.62,.058,steel);
      skin(u,10.51,top-.32,.055,.65,.058,steel);
    }
    for(const v of [-1.17,-1.48])skin(48.15,v,top-.159,95.6,.065,.067,v< -1.3?0x9d5444:0x838d88);
    // Gap in the top-storey joists and fittings exactly matches the stair.
    for(const u of [4,10,16,23,30,37,44,51,58,65,72,79,86,93]){
      tubeUnit(u,-2.88,top,1.64);
      if(u>=22&&u<63)for(const v of [4.36,8.4,12.4])tubeUnit(u,v,top,1.68);
      if(u<11)tubeUnit(u,10.46,top,1.55);
      if(u>=65)tubeUnit(u,15.83,top,1.6);
      for(const v of u>=22&&u<63?[-2.78,4.36,8.4,12.4]:[-2.78]){
        patch(u,v,y+.013,5.56,3.63,'ge-milk');
      }
    }
    for(const u of [71.2,78.2,85.2,92.2,100.2]){
      if(!(i===2&&u<79))tubeUnit(u,12.06,top,1.57);
      if(i===2)for(const v of [3.5,8.4])tubeUnit(u,v,top,1.54);
      patch(u,15.79,y+.013,5.17,2.5,'ge-milk');
    }
    for(const u of [22,30,38,46,54,62]){
      parkingArrow(u,8.7,y,i===1?PI:0);
      skin(u,16.53,y+1.17,1.26,.19,.83,band);
      sign(floor,u,16.41,y+1.59,1.16,.72,PI,{bg,fg:'#fcf9ed',pxPerM:138});
    }
    // Painted walking route turns toward the garage lifts, leaving the
    // through road and the two ramp mouths open.
    for(const v of [4.82,6.06])patch(41,v,y+.017,47.4,.068,0xe5c674);
    patch(41,5.44,y+.014,47.4,1.16,0x526862);
    for(const u of [19.9,32,46,60.3]) floorText('←  승강기',u,5.43,y+.028,2.57,.58,0,'#efe6b9');
    for(let u=17.6;u<64.1;u+=2.62)skin(u,13.85,y+.02,.07,5.12,.007,0xdddcd2);
    skin(40.4,16.41,y+.02,45.7,.068,.007,0xdddcd2);
    for(let u=18.91;u<64.1;u+=2.62){
      skin(u,15.9,y,1.26,.145,.118,graphite);
      for(const s of [-1,1])skin(u+s*.4,15.89,y+.034,.18,.163,.091,0xf1c046);
    }
    if(i===0){
      for(let v=-4.02;v<4.8;v+=.71)patch(53,v,.021,2.17,.286,0xe5e7dc);
      patch(53,5.42,.024,2.1,1.1,0x526862);
      for(const v of [-4.2,4.8])skin(53,v,.014,2.19,.074,.013,0xdac269);
    }
    for(const u of [25.4,47.8,62.3]){
      const z=7.66;
      skin(u,z,top-.47,.11,3.45,.43,steel);
      for(const s of [-1,1]){
        sign(s===1?'승강기 · 계단  ↑':i===2?'정원 계단  ↑':'주차장  ↑',u+s*.068,z,top-.248,3.3,.37,s*PI/2,{bg,pxPerM:140});
      }
    }
    for(const [u,v] of [[20,2.93],[36,14],[60,14]]){
      skin(u,v,y,.39,.24,.17,0x621e1a);
      disc(u,v,y+.17,.104,.41,0xad372f);
      disc(u,v,y+.59,.05,.08,graphite);
      skin(u,v,y+.68,.22,.047,.054,0x982927);
    }
    for(const v of [-2.9,-2.06])skin(49,v,y+.018,94.5,.055,.012,0xc1bba5);
    for(const side of [1,-1])skin(100.95,-1.25+side*1.9,y+.018,6.82,.088,.014,0xf0bb4e);
    if(i===0){
      for(const v of [-2.2,-.46])skin(100.42,v,y+.018,.11,1.26,.016,0xf0bb4e);
      parkingArrow(98.4,-1.3,y,0);
    }
    // Additional parked bodies are deliberately sparse near the central
    // crossing. No vehicle intrudes on the turn to the access ramp.
    detail(floor+' 후면 주차면',i+1+'F',y,top,rect(16.8,11.25,64.3,16.74),()=>{
      const spaces=[[2,5,7,11,15],[1,4,8,12,16],[2,6,10,14,16]][i];
      spaces.forEach((j,n)=>{
        const u=18.91+2.62*j;
        parkingCar(u,13.9,y,false,j+i+n);
        patch(u,13.9,y+.017,2.55,5.17,'ge-contact');
      });
    });
  }
  for(const [v,a,b,ya,yb] of [[3.2,69,99,0,secondDeck],[8.9,99,69,secondDeck,thirdDeck]]) {
    for(const s of [-1,1]){
      const edge=v+2.14*s;
      beam([a,ya+.025,edge],[b,yb+.025,edge],.107,0xe0b552,.018);
      beam([a,ya+.19,edge+s*.22],[b,yb+.19,edge+s*.22],.123,0x535b5c,.27);
    }
    for(let i=1;i<10;i++) {
      const x=a+(b-a)*i/10,h=ya+(yb-ya)*i/10;
      beam([x,h+.018,v-1.9],[x,h+.018,v+1.9],.087,0x545957,.011);
    }
  }
  for(const [i,y] of parkingLevels.entries()){
    for(const [u,v,h] of [[13.68,3.85,2.1],[2.51,6.35,2.1]]){
      const east=u>10;
      if(i===0&&east||i===2&&!east)continue;
      for(const side of [-1,1])skin(u,v+side*.61,y+h+.16,.018,.018,.273,graphite);
      sign((i+1)+'층  주차장',u,v,y+h,1.76,.41,east?-PI/2:PI/2,
        {bg:signInk[i],box:.09,pxPerM:160});
    }
  }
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
  spawn('데블스도어 홀', 53.18, 9.27, gardenLevel, -1, -.064);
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
    bp(K,t,.9,.16,1.62,.94,1.02,{tex:'ge-privet',color:0xb4ba99},true);
    const [fx,fz]=P(t,.28);K.cyl({x:fx,z:fz,y:0,r:.025,h:1.3,mat:0x777d72,seg:6,solid:false});
  }
  for (const y of [.45,.95,1.25]) {const p=P(edgeStart,.28),q=P(edgeEnd,.28);K.wall(...p,...q,y,y+.025,{mat:0x7d8777,thick:.025,solid:false});}
  // High mast and post lamps along the hedge give the coach yard a
  // readable kerb at night without lighting up all parking storeys.
  for(let t=edgeStart+4;t<edgeEnd;t+=20){
    const [x,z]=P(t,1.22);
    if(reserved(x,z))continue;
    K.cyl({x,z,y:0,r:.108,h:5.92,seg:8,mat:0x434b4c,solid:false});
    bp(K,t,1.75,5.82,.11,1.09,.106,0x424a4b);
    bp(K,t,2.39,5.72,.32,.87,.16,0x374249);
    bp(K,t,2.41,5.677,.263,.71,.052,{tex:'emit',color:0xe3e5d3});
    const [lx,lz]=P(t,2.41);
    K.streetLight?.(lx,5.665,lz,.52);
    bp(K,t,1.382,1.55,.207,.034,.553,0xdeb542);
    for(const h of [1.55,1.82])bp(K,t,1.404,h,.212,.043,.12,0x202628);
  }
  for(let t=edgeStart+.14;t<edgeEnd;t+=5.07){
    bp(K,t,1.472,.052,.022,.031,.093,0x545956);
    bp(K,t,1.46,.143,1.07,.074,.033,0xb3b3a5);
    for(const s of [-1,1])bp(K,t+s*1.24,1.473,.042,.177,.034,.077,0xeac459);
  }
  // ge-T02/T03: pink paint lies in the asphalt about 3.5 m off the hedge,
  // separate from the nearer bollard pavers and their single yellow edge.
  for (const off of [1.65,1.92]) K.hpoly(0xd7b741,poly(edgeStart,off,edgeEnd,off+.1),.036);
  K.hpoly(0xb9717d,poly(edgeStart,4.9,edgeEnd,5.6),.035);
  K.hpoly(0xd5b847,poly(edgeStart,8.94,edgeEnd,9.06),.037);
  K.texture('ge-airy-leaves',128,128,(g,w,h)=>{
    const r=K.rand(1717);g.clearRect(0,0,w,h);
    for(let i=0;i<281;i++){
      g.fillStyle=['#679044e0','#608341f5','#57843cce','#99af66d5'][i%4];
      g.beginPath();g.ellipse(r()*w,r()*h,2+r()*3,1.5+r()*2,r()*PI,0,PI*2);g.fill();
    }
  },[1.2,1.2],{transparent:true,doubleSide:true});
  // Slender trunks are structural; all branch/leaf work is in the lazy group.
  for(let t=-40;t<edgeEnd;t+=5){
    const [x,z]=P(t,.85);if(reserved(x,z))continue;
    K.cyl({x,z,y:.16,r:.12,h:12.6+Math.sin(t)*.55,mat:0x6d6454,seg:9});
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
      leafCap(t+.08*Math.sin(t),.9,1.2+.035*Math.sin(t*1.7),1.08,.58,.2,{tex:'ge-privet',color:0xb9c495});
      for(const [dt,off] of [[-.45,.68],[.4,1.08]]){
        leafCap(t+dt,off,1.2+.04*Math.sin(t),.72,.38,.13,t%3<1.5?0x395928:0x5e863b);
      }
    }
    // Differently sized branch forks avoid a row of identical ellipsoids.
    // The original surveyed five-metre spacing and coach clearances stay.
    const rand=K.rand(120621);
    for(let t=-40;t<edgeEnd;t+=5){
      const [x,z]=P(t,.85);
      if(reserved(x,z))continue;
      const top=12.45+.55*Math.sin(t),offset=.16*Math.cos(t*.91);
      for(let k=0;k<11;k++){
        const y=3.62+(top-4.22)*k/11,angle=2.4*k+t*.73;
        const reach=(1.45-.6*k/11)*(.8+.45*rand()),dt=Math.cos(angle)*reach,dv=Math.sin(angle)*reach;
        const fork=xyz(t+.48*dt,.85+.55*dv,y+.536);
        const end=xyz(t+dt,.85+dv,y+1.31);
        tube(xyz(t,.85,y),fork,.061-.0023*k,0x655b46);
        tube(fork,end,.039-.0017*k,0x6d6451);
        const canopy=(tx,v,h,rx,rz,ry,mat)=>{
          const [px,pz]=P(tx,v);
          D.dome({x:px,z:pz,y:h,rx,rz,ry,mat,hemi:false,seg:8,rings:4});
        };
        canopy(t+dt,.85+dv,y+1.322,.76+rand()*.62,.78+.44*rand(),.84+rand()*.82,
          {tex:'ge-airy-leaves',color:[0x9db484,0xe1dbab,0xc8dfb6,0x82976f][k%4]});
        if(k%3===0) {
          const tx=t+.93*dt-.44*dv,v=.85+.94*dv+.44*dt;
          tube(fork,xyz(tx,v,y+1.1),.022,0x74654d);
          canopy(tx,v,y+.99,.77,.64,.83,{tex:'ge-airy-leaves',color:0x6e9161});
        }
      }
      D.dome({x:x+offset,z,y:top,rx:1.08,rz:.879,ry:1.276,mat:'ge-airy-leaves',hemi:false,seg:8,rings:5});
      const corners=poly(t-2.38,-.602,t+2.38,4.5);
      D.quad('ge-contact',corners.map(([cx,cz])=>[cx,.032,cz]),[0,1,0]);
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

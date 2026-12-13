import { pavers } from './street-materials.js';
// Shared surface textures + text-sign atlas. Headless geometry tests supply their own canvas.
// BEGIN Blender suspended ceiling swatch
// Rebuild with assets/models/shared-ceiling/export.py. Units are pixels in a 256px tile.
const ceilingScale = [2.4, 2.4];
const ceilingBaseColor = "#e9e7e2";
const ceilingSpans = [
  ["#8d9190", [67,67,122,1,71,71,114,1,71,120,114,1,67,68,1,56,188,68,1,56,67,124,122,1,196,132,56,2,201,137,46,4,209,145,30,3,216,152,16,2,216,154,2,12,230,154,2,12,216,166,16,2,209,148,3,24,236,148,3,24,209,172,30,3,201,141,4,38,243,141,4,38,201,179,46,4,196,134,2,52,250,134,2,52,196,186,56,2]],
  ["#b3b4b0", [249,135,1,1,248,136,2,1,242,142,1,1,241,143,2,1,240,144,3,1,235,149,1,1,234,150,2,1,233,151,3,1,232,152,4,17,233,169,3,1,234,170,2,1,235,171,1,1,239,145,4,31,240,176,3,1,241,177,2,1,242,178,1,1,247,137,3,47,248,184,2,1,249,185,1,1]],
  ["#b8b9b6", [198,134,52,1,199,135,50,1,200,136,48,1,205,141,38,1,206,142,36,1,207,143,34,1,208,144,32,1,212,148,24,1,213,149,22,1,214,150,20,1,215,151,18,1]],
  ["#b9b7b1", [0,0,256,1,0,1,1,62,63,1,2,62,127,1,2,62,191,1,2,62,255,1,1,62,0,63,256,2,0,65,1,62,63,65,2,62,191,65,2,62,255,65,1,62,0,127,256,2,0,129,1,62,63,129,2,62,127,129,2,62,191,129,2,62,255,129,1,62,0,191,256,2,0,193,1,62,63,193,2,62,127,193,2,62,191,193,2,62,255,193,1,62,0,255,256,1]],
  ["#cdcbc4", [72,91,112,1]],
  ["#cecec6", [71,72,1,2,71,74,2,1,71,75,3,1,71,92,3,1,71,93,2,1,71,94,1,1,71,97,1,1,71,98,2,1,71,99,3,1,71,116,3,1,71,117,2,1,71,118,1,2]],
  ["#d4d3cc", [187,69,1,1,186,70,2,1,185,71,3,5,186,76,2,16,185,92,3,8,186,100,2,16,185,116,3,5,186,121,2,1,187,122,1,1]],
  ["#d6d7d3", [216,168,16,1,215,169,18,1,214,170,20,1,213,171,22,1,209,175,30,1,208,176,32,1,207,177,34,1,206,178,36,1,201,183,46,1,200,184,48,1,199,185,50,1]],
  ["#d9d8d1", [74,92,108,1,73,93,110,1,72,94,112,1,74,116,108,1,73,117,110,1,72,118,112,2]],
  ["#dad8d1", [65,65,126,2,70,76,2,16,184,76,2,16,71,95,114,2,70,100,2,16,184,100,2,16,65,67,2,58,189,67,2,58,65,125,126,2,193,129,62,3,218,154,12,12,193,132,3,56,252,132,3,56,193,188,62,3]],
  ["#dad9d1", [68,68,120,1,69,69,118,1,70,70,116,1]],
  ["#dbdcd8", [198,135,1,1,198,136,2,1,205,142,1,1,205,143,2,1,205,144,3,1,212,149,1,1,212,150,2,1,212,151,3,1,212,152,4,17,212,169,3,1,212,170,2,1,212,171,1,1,205,145,4,31,205,176,3,1,205,177,2,1,205,178,1,1,198,137,3,47,198,184,2,1,198,185,1,1]],
  ["#e7e5df", [129,193,62,62]],
  ["#e9e8df", [72,90,112,1,72,115,112,1]],
  ["#ebe9e4", [129,1,62,62,1,193,62,62]],
  ["#ebeae2", [72,72,112,2,73,74,110,1,74,75,108,1,72,97,112,1,73,98,110,1,74,99,108,1,70,121,116,1,69,122,118,1,68,123,120,1]],
  ["#efeee5", [68,69,1,1,68,70,2,1,68,71,3,5,68,76,2,16,68,92,3,8,68,100,2,16,68,116,3,5,68,121,2,1,68,122,1,1]],
  ["#efeee6", [184,72,1,2,183,74,2,1,182,75,3,1,182,92,3,1,183,93,2,1,184,94,1,1,184,97,1,1,183,98,2,1,182,99,3,1,182,116,3,1,183,117,2,1,184,118,1,2]],
  ["#f2f1e8", [72,89,112,1,72,114,112,1]],
  ["#f7f5ec", [72,88,112,1,72,112,112,2]],
  ["#f9f7ee", [72,86,112,2,72,110,112,2]],
  ["#fbf9f0", [72,84,112,2,72,100,112,1,72,108,112,2]],
  ["#fcfaf2", [72,82,112,2,72,106,112,2]],
  ["#fefcf3", [72,80,112,2,72,104,112,2]],
  ["#fffdf4", [72,78,112,2,72,103,112,1]],
  ["#fffff6", [72,77,112,1,72,102,112,1]],
  ["#fffff7", [72,76,112,1,72,101,112,1]],
];
// END Blender suspended ceiling swatch
export const FONT = '"Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif';

export function makeCanvas(w, h) {
  const c = (globalThis.document ? document.createElement('canvas') : globalThis.__makeCanvas(w, h));
  c.width = w; c.height = h;
  return c;
}

function tex(THREE, canvas, { repeat = true, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ---- procedural surface textures. Each returns {canvas, scale:[metersU, metersV]} ----
const R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(12345);

const PAINTERS = {
  asphalt(g, w, h) {
    g.fillStyle = '#3b3c3f'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { const v = 45 + R() * 30 | 0; g.fillStyle = `rgb(${v},${v},${v + 2})`; g.fillRect(R() * w, R() * h, 1.5, 1.5); }
    return [6, 6];
  },
  sidewalk(g, w, h) {
    return pavers(g, w, h, 'rose', R);
  },
  tile(g, w, h) { // light porcelain floor tile 60cm
    g.fillStyle = '#d9d6cf'; g.fillRect(0, 0, w, h);
    const n = 4, s = w / n;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const v = 222 + R() * 14 | 0; g.fillStyle = `rgb(${v},${v - 2},${v - 6})`; g.fillRect(x * s + 1, y * s + 1, s - 2, s - 2); }
    return [2.4, 2.4];
  },
  marble(g, w, h) {
    g.fillStyle = '#ece8e1'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(150,140,130,0.25)';
    for (let i = 0; i < 18; i++) { g.lineWidth = R() * 2; g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - 0.5) * 80; y += R() * 50; g.lineTo(x, y); } g.stroke(); }
    g.strokeStyle = 'rgba(120,110,100,0.35)'; g.lineWidth = 2; g.strokeRect(0, 0, w, h);
    return [1.2, 1.2];
  },
  darkstone(g, w, h) {
    g.fillStyle = '#4a4744'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2000; i++) { const v = 60 + R() * 30 | 0; g.fillStyle = `rgb(${v},${v - 2},${v - 4})`; g.fillRect(R() * w, R() * h, 2, 2); }
    g.strokeStyle = '#2e2c2a'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
    return [1.2, 1.2];
  },
  wood(g, w, h) {
    for (let x = 0; x < w; x += 16) { const v = 150 + R() * 40 | 0; g.fillStyle = `rgb(${v},${v * 0.72 | 0},${v * 0.45 | 0})`; g.fillRect(x, 0, 16, h); g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(x, 0, 1, h); }
    return [1.6, 1.6];
  },
  carpet(g, w, h) {
    g.fillStyle = '#7a5a4a'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(210,180,120,0.35)'; g.lineWidth = 3;
    for (let i = 0; i < w; i += 32) { g.beginPath(); g.arc(i + 16, i % 64 ? 16 : 48, 12, 0, 7); g.stroke(); }
    for (let i = 0; i < 3000; i++) { g.fillStyle = `rgba(${R() * 80 | 0},20,20,0.15)`; g.fillRect(R() * w, R() * h, 2, 2); }
    return [1.5, 1.5];
  },
  concrete(g, w, h) {
    g.fillStyle = '#a9a7a2'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 3000; i++) { const v = 150 + R() * 40 | 0; g.fillStyle = `rgba(${v},${v},${v - 4},0.5)`; g.fillRect(R() * w, R() * h, 2, 2); }
    return [4, 4];
  },
  grass(g, w, h) {
    g.fillStyle = '#5f8f43'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 6000; i++) { g.fillStyle = `rgb(${70 + R() * 40 | 0},${110 + R() * 50 | 0},${40 + R() * 30 | 0})`; g.fillRect(R() * w, R() * h, 1.5, 3); }
    return [5, 5];
  },
  water(g, w, h) {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#3d6f94'); gr.addColorStop(1, '#4f83a8');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.12)';
    for (let i = 0; i < 60; i++) { const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y - 4, x + 40, y); g.stroke(); }
    return [20, 20];
  },
  parking(g, w, h) { // painted epoxy parking floor
    g.fillStyle = '#6f8a7a'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(R() * w, R() * h, 2, 2); }
    return [6, 6];
  },
  ceiling(g, w, h) {
    g.fillStyle = ceilingBaseColor;
    g.fillRect(0, 0, w, h);
    const sx = w / 256, sy = h / 256;
    for (const [color, spans] of ceilingSpans) {
      g.fillStyle = color;
      for (let i = 0; i < spans.length; i += 4) {
        g.fillRect(spans[i] * sx, spans[i + 1] * sy, spans[i + 2] * sx, spans[i + 3] * sy);
      }
    }
    return [...ceilingScale];
  },
  metal(g, w, h) {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#9aa0a6'); gr.addColorStop(0.5, '#c8ccd0'); gr.addColorStop(1, '#8e949a');
    g.fillStyle = gr; g.fillRect(0, 0, w, h); return [1, 1];
  },
  brick(g, w, h) {
    masonry(g,w,h,'#91887a',8,13,['#ad7653','#916448','#b47955','#a3735a','#ae7c5f'],true);
    return [2, 1];
  },
  roofgravel(g, w, h) {
    g.fillStyle = '#8b8a86'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4000; i++) { const v = 110 + R() * 60 | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(R() * w, R() * h, 2, 2); }
    return [6, 6];
  },
};

// The courses and edge highlights wrap across the tile. Texture variation
// is local so loading a distant district first cannot change another finish.
function masonry(g,w,h,joint,cols,rows,tones,stagger=false) {
  const dx=w/cols, dy=h/rows, gap=stagger?1.7:1;
  g.fillStyle=joint; g.fillRect(0,0,w,h);
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++) {
    const seed=(i*37+j*19+i*j*23)%101;
    const x=(i+(stagger && j%2 ? .5 : 0))*dx, y=j*dy;
    for(let a=x;a+dx>0;a-=w){
      g.fillStyle=tones[seed%tones.length]; g.fillRect(a+gap/2,y+gap/2,dx-gap,dy-gap);
      g.fillStyle='#ffffff32'; g.fillRect(a+gap/2,y+gap/2,dx-gap,1);
      g.fillStyle='#31262021'; g.fillRect(a+gap/2,y+dy-gap/2-1,dx-gap,1);
    }
  }
  let state=127;
  const rand=()=> (state=state*16807%2147483647)/2147483647;
  for(let i=0;i<1200;i++) {
    g.fillStyle=i%2?'#fff9ee12':'#362c230e';
    g.fillRect(rand()*w,rand()*h,rand()*2+.4,rand()*1.6+.3);
  }
}

function shadeBand(g,x,y,w,h,stops) {
  const fill=g.createLinearGradient(0,y,0,y+h);
  for(const [stop,tone] of stops) fill.addColorStop(stop,tone);
  g.fillStyle=fill; g.fillRect(x,y,w,h);
}

// Recessed frames, sky reflected in the upper glass, shaded interiors below.
// Each bay is one repeating tile, with all panes sharing the same horizon.
function glazing(g,x,y,w,h,count,frame,glass,transom=0) {
  const pane=w/count, bw=3;
  g.fillStyle='#343841'; g.fillRect(x-bw,y-bw,w+2*bw,h+2*bw);
  for(let i=0;i<count;i++){
    const left=x+i*pane;
    shadeBand(g,left,y,pane,h,[[0,'#334752'],[.11,glass[0]],[.55,glass[1]],[1,glass[2]]]);
    g.fillStyle=['#c3d9e311','#16232f17','#eadbc916','#1823281c'][i%4];
    g.fillRect(left,y,pane,h);
    // Muted neighbouring blocks and one continuous reflected horizon.
    // The tile repeats on both axes, so distant shapes stay low contrast.
    for(let j=0;j<3;j++){
      const l=left+j*pane/3, top=y+h*(.53+.045*((i*2+j*3)%5));
      g.fillStyle=['#17263547','#0d223455','#36485351'][j]; g.fillRect(l,top,pane/3,y+h-top);
      g.fillStyle='#acc2ce2e';
      for(let a=top+3;a<y+h-2;a+=9) g.fillRect(l+1,a,pane/3-2,1.8);
    }
    const drop=h*(.085+.062*(i%3));
    g.fillStyle='#e6ebee46'; g.fillRect(left+2,y+2,pane-4,drop);
    g.fillStyle='#1d293741';
    for(let j=4;j<drop;j+=4) g.fillRect(left+2,y+j,pane-4,1);
    g.fillRect(left+2,y+drop,pane-4,2);
    g.fillStyle='#1f2c3842'; g.fillRect(left+1,y,pane*.07,h);
    g.fillStyle='#d6e5e91a'; g.fillRect(left+pane*.79,y,pane*.16,h);
    g.fillStyle='#ffffff33'; g.fillRect(left+pane*.79,y,1,h);
    shadeBand(g,left,y,pane,h*.2,[[0,'#091a29cd'],[1,'#0c182400']]);
    shadeBand(g,left,y+h*.81,pane,h*.19,[[0,'#0c182400'],[1,'#0d1c2b94']]);
  }
  for(let i=0;i<=count;i++){
    const left=x+i*pane;
    g.fillStyle='#273844'; g.fillRect(left-2.4,y,5,h);
    g.fillStyle=frame; g.fillRect(left-1.6,y,3,h);
    g.fillStyle='#ffffff76'; g.fillRect(left-1.6,y,.8,h);
  }
  for(const t of transom ? [0,transom,1] : [0,1]){
    g.fillStyle='#26353f'; g.fillRect(x,y+h*t-2,w,5);
    g.fillStyle=frame; g.fillRect(x,y+h*t-1.5,w,2.4);
  }
  g.fillStyle='#ffffff59'; g.fillRect(x-3,y+h+2,w+6,1.5);
  g.fillStyle='#44505b'; g.fillRect(x-4,y+h+4,w+8,2);
  shadeBand(g,x-3,y+h+6,w+6,11,[[0,'#151f306e'],[1,'#151f3000']]);
}

// One tile per bay and storey. Keep the apartment glass aligned to the
// window-lighting mask in apartment-windows.js.
const FACADES = {
  apt(g,w,h) {
    masonry(g,w,h,'#bebeba',2,1,['#e8e6df','#efeee8']);
    glazing(g,.06*w,.22*h,.88*w,.58*h,4,'#d3d6d2',['#758e9f','#9fb1bc','#465968'],.72);
    shadeBand(g,0,0,w,22,[[0,'#83899063'],[1,'#94979300']]);
    g.fillStyle='#d6d3ca'; g.fillRect(0,h*.85,w,6);
    g.fillStyle='#ffffffe0'; g.fillRect(0,h*.85,w,1);
    return [6,1];
  },
  office(g,w,h) {
    shadeBand(g,0,0,w,h,[[0,'#455563'],[.12,'#72889a'],[.82,'#567084'],[1,'#394c60']]);
    glazing(g,6,28,w-12,h-77,2,'#788997',['#92acbf','#acc4d4','#506f86']);
    shadeBand(g,0,h-41,w,41,[[0,'#20334466'],[.82,'#1b2e406e'],[1,'#0e1b2ec9']]);
    g.fillStyle='#99adbb'; g.fillRect(0,h-4,w,2);
    for(const x of [0,w/2,w]) {
      g.fillStyle='#3c505f'; g.fillRect(x-3,0,6,h);
      g.fillStyle='#99aebc'; g.fillRect(x-2,0,1,h);
    }
    return [3,1];
  },
  shop(g,w,h) {
    masonry(g,w,h,'#897d70',4,6,['#c6bbaa','#d4c8b7','#cdc1ae']);
    glazing(g,21,46,w-42,h-107,3,'#484f54',['#70828b','#8fa6b5','#344657'],.3);
    return [4,1];
  },
  oldshop(g,w,h) {
    masonry(g,w,h,'#897462',14,24,['#a38a74','#a58f78','#ab937b','#a89079']);
    glazing(g,28,59,w-56,h-121,2,'#dadad4',['#596972','#7a8e98','#344454'],.45);
    return [3.6,1];
  },
  hotel(g,w,h) {
    masonry(g,w,h,'#424d57',2,3,['#64727e','#6e7e88']);
    glazing(g,18,21,w-36,h-42,2,'#687783',['#96b1c1','#a9bdc4','#586876'],.77);
    return [3.6,1];
  },
  blank(g,w,h) {
    masonry(g,w,h,'#8e877f',2,4,['#d6d0c6','#d9d3c8','#d3ccc3']);
    return [3,1];
  },
  school(g,w,h) {
    masonry(g,w,h,'#9c8871',15,38,['#c6ae93','#c8b9a2','#c6b49d'],true);
    glazing(g,19,61,w-38,h-120,3,'#d8d8d0',['#668396','#95a9b4','#364d5c'],.33);
    return [3.6,1];
  },
};

export function createTextures(THREE, { maxAniso = 8, asphalt = null, low = false } = {}) {
  const cache = new Map();
  function surface(name) {
    if (cache.has(name)) return cache.get(name);
    const p = PAINTERS[name] || FACADES[name];
    if (!p) throw new Error('unknown texture ' + name);
    const c = makeCanvas(256, 256); const g = c.getContext('2d');
    // Run the painter either way so later procedural materials keep the same random seed.
    let scale = p(g, 256, 256);
    if (name === 'asphalt' && asphalt) {
      const size = low ? 512 : 1024;
      c.width = c.height = size;
      g.drawImage(asphalt, 0, 0, size, size);
      g.fillStyle = 'rgba(14,17,22,.20)';
      g.fillRect(0, 0, size, size);
      scale = [3.65, 3.65];
    }
    const t = tex(THREE, c); t.anisotropy = maxAniso;
    const r = { tex: t, scale, facade: !!FACADES[name] };
    cache.set(name, r); return r;
  }
  function custom(key, w, h, draw, scale = [1, 1], opts = {}) {
    if (cache.has(key)) return cache.get(key);
    function paint() {
      const c = makeCanvas(w, h); draw(c.getContext('2d'), w, h);
      return tex(THREE, c, opts);
    }
    const record = {scale, facade: !!opts.facade};
    if (opts.lazy) {
      // A floor can define finishes used only by distant shops. UVs need the scale,
      // while the canvas is first needed by a visible material or texture array.
      Object.defineProperty(record, 'tex', {configurable: true, enumerable: true, get() {
        const value = paint();
        Object.defineProperty(record, 'tex', {value, enumerable: true});
        return value;
      }});
    } else record.tex = paint();
    cache.set(key, record);
    return record;
  }
  return { surface, custom, names: [...Object.keys(PAINTERS), ...Object.keys(FACADES)], facades: Object.keys(FACADES) };
}

// ---- text atlas: shelf packer on 2048^2 pages ----
export function createSignAtlas(THREE, { size = 2048, quality = 0.72 } = {}) {
  const SIZE = size, GAP = 4;
  // Global resolution policy. Signs are drawn at pxPerM * QUALITY, and one text line never gets more
  // than LINE_PX pixels of height (big rooftop letters do not need 300 px). Identical signs (same text
  // and look, different position) share one atlas slot.
  const QUALITY = quality, LINE_PX = 72;
  const pages = [];
  const cache = new Map();
  function newPage() {
    const c = makeCanvas(SIZE, SIZE); const g = c.getContext('2d');
    g.clearRect(0, 0, SIZE, SIZE); // transparent: bg:null signs are letters only (material uses alphaTest)
    const t = tex(THREE, c, { repeat: false }); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter;
    const p = { c, g, t, shelves: [], nextY: 0, index: pages.length, dirty: true };
    pages.push(p); return p;
  }
  // shelf best-fit over all pages: put the rect on the shelf whose height wastes least, else open a shelf
  function alloc(w, h) {
    let best = null, bw = Infinity;
    for (const p of pages) for (const sh of p.shelves) {
      if (sh.h < h || sh.h > h * 1.5 + 6 || sh.x + w > SIZE) continue;
      const waste = (sh.h - h) * w; if (waste < bw) { bw = waste; best = { p, sh }; }
    }
    if (!best) {
      let p = pages.find(q => q.nextY + h <= SIZE) || newPage();
      const sh = { y: p.nextY, h, x: 0 }; p.shelves.push(sh); p.nextY += h + GAP; best = { p, sh };
    }
    const { p, sh } = best; const r = { page: p, x: sh.x, y: sh.y, w, h };
    sh.x += w + GAP; p.dirty = true;
    return r;
  }
  // draw text block; returns uv rect + page. The rect is reserved immediately; the pixels are painted by paint(),
  // either right away or later (start() → deferred; flush() paints nearest-first within a time budget) so the
  // world can appear before ~7000 signs are rasterised.
  let deferred = false, sortedX = Infinity, sortedZ = Infinity, newJobs = false; const queue = [];
  function draw(lines, o = {}) {
    lines = [].concat(lines).map(String);
    const { w = 2, h = 0.5, bg = '#222', fg = '#fff', bold = true, align = 'center', pxPerM = 96, border = null, italic = false, font = FONT, sub = null, subFg = null, icon = null, padding = 0.08 } = o;
    const key = JSON.stringify([lines, w, h, bg, fg, bold, align, pxPerM, border, italic, font, sub, subFg, icon, padding]);
    const hit = cache.get(key); if (hit) return hit;
    const n = lines.length + (sub ? 0.6 : 0);
    let pw = w * pxPerM * QUALITY, ph = h * pxPerM * QUALITY;
    // one scale for both axes keeps the letters' aspect (clamping each axis separately squashed wide signs)
    const s = Math.min(1, (LINE_PX * n * 1.25 + 8) / ph, 1024 / pw, 512 / ph);
    pw = Math.max(16, Math.round(pw * s)); ph = Math.max(8, Math.round(ph * s));
    const r = alloc(pw, ph);
    const job = { r, pw, ph, lines, n, bg, fg, bold, align, border, italic, font, sub, subFg, padding, x: o.x ?? 0, z: o.z ?? 0 };
    if (deferred) { queue.push(job); newJobs = true; } else paint(job);
    // half-texel inset so mipmaps/filtering do not pull in the neighbour's pixels
    const u0 = (r.x + 0.5) / SIZE, u1 = (r.x + pw - 0.5) / SIZE, v0 = 1 - (r.y + ph - 0.5) / SIZE, v1 = 1 - (r.y + 0.5) / SIZE;
    const out = { page: r.page, uv: [u0, v0, u1, v1] };
    cache.set(key, out); return out;
  }
  function paint({ r, pw, ph, lines, n, bg, fg, bold, align, border, italic, font, sub, subFg, padding }) {
    const g = r.page.g;
    g.save(); g.beginPath(); g.rect(r.x, r.y, pw, ph); g.clip();
    if (bg) { g.fillStyle = bg; g.fillRect(r.x, r.y, pw, ph); }
    if (border) { g.strokeStyle = border; g.lineWidth = Math.max(2, ph * 0.04); g.strokeRect(r.x + 1, r.y + 1, pw - 2, ph - 2); }
    const pad = Math.round(Math.min(pw, ph) * padding);
    let fs = (ph - pad * 2) / n * 0.82;
    const wt = bold ? '700' : '400';
    g.font = `${italic ? 'italic ' : ''}${wt} ${fs}px ${font}`;
    const maxW = Math.max(...lines.map(l => g.measureText(l).width), 1);
    if (maxW > pw - pad * 2) { fs *= (pw - pad * 2) / maxW; g.font = `${italic ? 'italic ' : ''}${wt} ${fs}px ${font}`; }
    g.fillStyle = fg; g.textBaseline = 'middle'; g.textAlign = align;
    const ax = align === 'left' ? r.x + pad : align === 'right' ? r.x + pw - pad : r.x + pw / 2;
    const lh = (ph - pad * 2) / n;
    lines.forEach((l, i) => g.fillText(l, ax, r.y + pad + lh * (i + 0.5)));
    if (sub) { g.font = `400 ${fs * 0.5}px ${font}`; g.fillStyle = subFg || fg; g.fillText(sub, ax, r.y + pad + lh * (lines.length + 0.3)); }
    g.restore();
  }
  function start() { deferred = true; }
  function flush(ms, x = 0, z = 0, limit = Infinity) {
    if (!queue.length) return [];
    if (newJobs || Math.abs(x-sortedX) + Math.abs(z-sortedZ) > 8) {
      for (const j of queue) j.distance = (j.x - x) ** 2 + (j.z - z) ** 2;
      queue.sort((a,b) => b.distance-a.distance);
      sortedX = x; sortedZ = z; newJobs = false;
    }
    const t0 = performance.now(), done = [];
    while (queue.length && done.length < limit && performance.now() - t0 < ms) { const j = queue.pop(); paint(j); done.push(j); }
    return done; // painted jobs (rect + page) so the caller can upload just those rectangles
  }
  function flushAll() { while (queue.length) paint(queue.pop()); }
  // every character still to be painted, so the page can fetch exactly the web-font subsets it needs first
  function chars() { const set = new Set(); for (const j of queue) for (const t of [...j.lines, j.sub || '']) for (const ch of t) set.add(ch); return [...set].join(''); }
  return { pages, draw, SIZE, start, flush, flushAll, chars, pending: () => queue.length };
}

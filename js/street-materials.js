// Surface detail in metres. Keep the stone, rubber and metal patterns
// independent of the random stream that decides where vehicles are parked.
function noise(seed) {
  return () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
}

function aggregate(g, w, h, seed) {
  const image = g.getImageData?.(0,0,w,h);
  if (!image || image.data.length < 4*w*h) return;
  const rnd = noise(seed), px = image.data;
  for (let k=0; k<px.length; k+=4) {
    const p = rnd(), shade = (rnd()-.5)*25 + (p<.04 ? -36 : p>.96 ? 28 : 0);
    px[k] += shade;
    px[k+1] += shade;
    px[k+2] += shade;
  }
  g.putImageData(image,0,0);
}

// Unpolished granite, with 60 × 30 cm courses on the main walk and the
// original 30 cm rose insets at the terminal. Use exact integer repeats
// across both edges, including half a stone at each end of odd courses.
export function pavers(g, w, h, style = 'grey', rnd = noise(381)) {
  const rose = style === 'rose', cream = style === 'cream';
  const cols = rose ? 8 : 4, rows = 8, step = w / cols, rise = h / rows;
  // The sidewalk shares its RNG with the other architectural finishes.
  // Always consume one sample per original square, then switch to local noise.
  const tone = Float32Array.from({length:64}, () => rnd() - .5);
  // At 256 px the mortar is narrower than a texel. Average it over
  // the adjacent pixels so the line remains continuous at that size.
  const feather = Math.max(0, 1200/w - 2.7);
  const image = g.createImageData?.(w, h);
  if (!image) return [2.4, 2.4]; // The geometry tests have no raster canvas.
  const pixels = image.data, rand = noise(cream ? 9723 : rose ? 4119 : 7735);
  const speckle = Float32Array.from({length:64*64}, () => rand() - .5);
  // A periodic grain field at two scales. The coarse patches span a joint
  // while the finer flecks change at the cut face of each new slab.
  function fleck(x, y) {
    const col = x | 0, row = y | 0, u = x-col, v = y-row;
    const a = col & 63, b = (col+1) & 63, r = (row & 63)*64, s = ((row+1) & 63)*64;
    return (speckle[r+a]*(1-u) + speckle[r+b]*u)*(1-v)
         + (speckle[s+a]*(1-u) + speckle[s+b]*u)*v;
  }
  for (let y=0, k=0; y<h; y++) {
    const j = y/rise | 0, dy = (y+.5) % rise;
    const shift = (!rose && j%2) ? step/2 : 0;
    for (let x=0; x<w; x++,k+=4) {
      const i = ((x+shift)/step | 0) % cols, dx = (x+.5+shift) % step;
      const n = i+cols*j, warm = tone[(n+32)%64], base = tone[n];
      const red = rose && (i+j)%4 === 0;
      const crystal = fleck(x*256/w + n*7, y*256/h + n*3);
      const dust = fleck(x*64/w, y*64/h);
      const pore = rand()-.5, chip = rand();
      // Distances in millimetres. Blunt a few corners and nick the
      // chamfer, keeping the open joint much narrower than the bevel.
      const ex = Math.min(dx,step-dx)*2400/w, ey = Math.min(dy,rise-dy)*2400/h;
      const edge = Math.min(ex,ey,(ex+ey-5)*.71) + 2.4*crystal + 2*dust
          - (chip < .035 ? chip*155 : 0);
      let v = (cream ? 179 : 158) + 31*base + 15*dust + 23*crystal + 28*pore;
      if (chip < .035) v -= 32;
      if (chip > .95) v += 24;
      if (edge < 11) {
        const facing = ex<ey ? dx<step/2 : dy<rise/2;
        v += (facing ? 37 : -31)*(11-edge)/8;
      } else {
        // Foot traffic wears the centres paler than the dirt along the seams.
        v += Math.min(1, (edge-11)/28) * (6 + 6*dust);
      }
      const mortar = 79 + 52*pore + 31*crystal + 22*dust;
      if (edge < 2.7) v = mortar;
      else if (edge < 2.7 + 2*feather) v += (mortar-v)*(1-(edge-2.7)/(2*feather));
      const tint = red && edge>2.7 ? Math.min(1,edge/6) : 0;
      pixels[k] = v + 4*warm;
      pixels[k+1] = v - 3 - 31*tint;
      pixels[k+2] = v - (cream ? 14 : 9) - 5*warm - 26*tint;
      pixels[k+3] = 255;
    }
  }
  g.putImageData(image, 0, 0);
  return [2.4,2.4];
}

function tactile(g,w,h) {
  g.fillStyle='#927028';g.fillRect(0,0,w,h);
  g.fillStyle='#e3b63e';g.fillRect(1,1,w-2,h-2);
  for(let x=16;x<w;x+=32) for(let y=16;y<h;y+=32) {
    for(const [d,r,tint] of [[2,9,'#a57327'],[-1,8,'#fff2a5'],[0,7,'#f5cd53']]) {
      g.fillStyle=tint;g.beginPath();g.arc(x+d,y+d,r,0,Math.PI*2);g.fill();
    }
  }
  aggregate(g,w,h,861);
}

function grate(g,w,h) {
  g.fillStyle='#292b29';g.fillRect(0,0,w,h);
  g.fillStyle='#656663';g.fillRect(3,3,w-6,h-6);
  g.fillStyle='#333636';g.fillRect(9,9,w-18,h-18);
  g.fillStyle='#555957';g.fillRect(12,12,w-24,h-24);
  for(let x=17;x<w-16;x+=14) for(let y=17;y<h-16;y+=49) {
    g.fillStyle='#858783';g.fillRect(x+2,y+2,9,45);
    g.fillStyle='#191c1c';g.fillRect(x,y,9,45);
  }
  aggregate(g,w,h,1299);
}

// One 1 m granite kerb joint. Canvas top maps to the pavement edge,
// bottom to the rebated road face. The dark foot sits above the asphalt.
function granite(g,w,h) {
  g.fillStyle='#b9b7ae';g.fillRect(0,0,w,h);
  g.fillStyle='#898983';g.fillRect(0,91,w,37);
  g.fillStyle='#d5d1c5';g.fillRect(0,86,w,5);
  g.fillStyle='#989992';g.fillRect(0,0,w,4);
  g.fillStyle='#64645e';g.fillRect(0,118,w,10);
  g.fillStyle='#41433f';g.fillRect(0,124,w,4);
  g.fillStyle='#7d7b73';g.fillRect(0,0,5,h);
  g.fillStyle='#464742';g.fillRect(0,0,2,h);
  g.fillStyle='rgba(255,250,225,.4)';g.fillRect(5,0,2,h);
  aggregate(g,w,h,35);
}

// Faded thermoplastic lines retain the original lane colours. Larger
// chips carry through the mip levels while the fine grit is visible on foot.
function paint(g,w,h) {
  g.fillStyle='#faf8f2';g.fillRect(0,0,w,h);
  const rnd=noise(207);
  // Clusters of worn paint break up along short tyre scuffs. Wrap
  // the clusters at both edges of the shared, world-aligned pattern.
  for(let i=0;i<430;i++){
    const x=rnd()*w,y=rnd()*h,r=.8+5.5*rnd()**3;
    const dx=1.1+rnd(), dy=rnd()-.5;
    g.fillStyle=rnd()<.54?'#76736b':'#c5c2b8';
    g.beginPath();
    for(let j=0;j<12;j++){
      const t=(rnd()-.5)*r;
      const cx=(w+x+t*dx)%w, cy=(h+y+t*dy+(rnd()-.5)*r)%h;
      const radius=.5+.35*r*rnd();
      g.moveTo(cx+radius,cy);
      g.arc(cx,cy,radius,0,2*Math.PI);
    }
    g.fill();
  }
  aggregate(g,w,h,346);
}

const paintSize=1.9;
export function registerRoadPaint(K) {
  K.texture('streets-paint',256,256,paint,[paintSize,paintSize]);
}

// Keep the same texel density on 15 cm lane lines, 4 m crossings and arrows.
export function paintQuad(K,color,corners) {
  K.quad({tex:'streets-paint',color},corners,[0,1,0],corners.map(([x,,z])=>[x/paintSize,z/paintSize]));
}

function castIron(g,w,h) {
  const mid=w/2;
  const disc=(x,y,r,colour)=>{
    g.fillStyle=colour;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();
  };
  for(const [r,colour] of [[128,'#343638'],[123,'#797977'],[118,'#474743'],[112,'#242525'],
      [108,'#8a8984'],[104,'#4a4943'],[98,'#6b6861'],[94,'#353533']]) disc(mid,mid,r,colour);
  for(let j=-8;j<=8;j++) for(let i=-8;i<=8;i++){
    const x=mid+i*11,y=mid+j*11;
    if(i*i+j*j>63) continue;
    const [a,b]=(i+j)%2 ? [4,9] : [9,4];
    g.fillStyle='#928f84';g.fillRect(x-a/2,y-b/2,a,b);
    g.fillStyle='#5c5b55';g.fillRect(x-a/2,y-b/2+1.6,a,b);
  }
  disc(mid,mid,38,'#333532');disc(mid,mid,35,'#8b8a86');disc(mid,mid,32,'#51524d');
  for(const d of [-1,1]){
    disc(mid+83*d,mid,10,'#74756e');disc(mid+83*d,mid,7,'#242524');
  }
  for(let j=-1;j<=1;j++) for(let i=-19;i<19;i++){
    g.fillStyle='#b3aea2';g.fillRect(mid+i,mid+j*9+3*Math.sin(i/6),1,3);
  }
  aggregate(g,w,h,535);
}

export function roadCover(K,q,y) {
  // A disk of radial quads avoids transparent sorting over the asphalt.
  const point = i => [Math.sin(i*Math.PI/12),Math.cos(i*Math.PI/12)];
  for(let i=0;i<12;i++){
    const ring=[[0,0],point(i*2),point(i*2+1),point(i*2+2)];
    K.quad('streets-iron',ring.map(([u,v])=>[q.x+.42*u,y,q.z+.42*v]),
      [0,1,0],ring.map(([u,v])=>[.5+.5*u,.5+.5*v]));
  }
}

export function registerStreetMaterials(K) {
  registerRoadPaint(K);
  K.texture('streets-iron',256,256,castIron,[.84,.84]);
  K.texture('streets-pavers',512,512,pavers,[2.4,2.4]);
  K.texture('streets-arch-pavers',512,512,(g,w,h)=>pavers(g,w,h,'cream'),[2.4,2.4]);
  K.texture('streets-tactile',128,128,tactile,[.4,.4]);
  K.texture('streets-grate',128,128,grate,[.6,.6]);
  K.texture('streets-granite',256,128,granite,[1,.4]);
}

export function kerbDetail(K,a,b,side,road,walk) {
  const dx=b.x-a.x, dz=b.z-a.z, length=Math.hypot(dx,dz);
  if(length<.1) return;
  const nx=side*dz/length, nz=-side*dx/length;
  const point=(p,t,y)=>[p.x+t*nx,y,p.z+t*nz];
  // Leave the untextured back inside the paving. Trim the 20 cm
  // overlaps used by the structural walls so the end joints stay crisp.
  const u=Math.min(.1,length*.08)/length;
  const from={x:a.x+u*dx,z:a.z+u*dz}, to={x:b.x-u*dx,z:b.z-u*dz};
  const repeats=Math.max(1,Math.round(length*(1-2*u)));
  function strip(t0,y0,t1,y1,n,v0,v1) {
    K.quad('streets-granite',[point(from,t0,y0),point(to,t0,y0),
      point(to,t1,y1),point(from,t1,y1)],n,[[0,v0],[repeats,v0],[repeats,v1],[0,v1]]);
  }
  strip(-.14,walk+.005,.145,walk+.005,[0,1,0],.998,.29);
  strip(.145,walk+.005,.145,road+.001,[nx,0,nz],.29,.002);
}

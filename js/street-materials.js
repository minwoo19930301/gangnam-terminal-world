// Surface detail in metres. Keep the stone, rubber and metal patterns
// independent of the random stream that decides where vehicles are parked.
function noise(seed) {
  return () => (seed = Math.imul(seed, 16807) >>> 0) / 4294967296;
}

function aggregate(g, w, h, seed) {
  const rnd = noise(seed);
  for (const tint of ['rgba(49,40,30,.21)', 'rgba(255,253,244,.35)']) {
    g.fillStyle = tint;
    for (let i = 0; i < w*h/18; i++) {
      const s = .65 + rnd()**3 * 2;
      g.fillRect(rnd()*w, rnd()*h, s, .8*s);
    }
  }
}

export function pavers(g, w, h, style = 'grey', rnd = noise(381)) {
  const s = w/8, cream = style === 'cream';
  g.fillStyle = '#696861';
  g.fillRect(0,0,w,h);
  for (let j=0;j<8;j++) for (let i=0;i<8;i++) {
    const x = s*i, y = s*j;
    const val = Math.floor((cream ? 171 : 149) + rnd()*26);
    const red = style === 'rose' && (i+j)%4 === 0;
    const gap = s*.018;
    g.fillStyle = red ? `rgb(${val},${val-27},${val-30})` : `rgb(${val},${val-3},${val-10})`;
    g.fillRect(x+gap, y+gap, s-2*gap, s-2*gap);
    g.fillStyle = 'rgba(255,252,236,.50)';
    g.fillRect(x+gap,y+gap,s-2*gap,2*gap);
    g.fillRect(x+gap,y+gap,1.6*gap,s-2*gap);
    g.fillStyle = 'rgba(61,49,40,.26)';
    g.fillRect(x+gap,y+s-3*gap,s-2*gap,2*gap);
    g.fillRect(x+s-3*gap,y+gap,2*gap,s-4*gap);
  }
  aggregate(g,w,h,77);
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
  g.fillStyle='#f7f6f1';g.fillRect(0,0,w,h);
  const rnd=noise(207);
  g.fillStyle='#847f76';
  for(let i=0;i<420;i++){
    const x=rnd()*w,y=rnd()*h;
    g.fillRect(x,y,1+4*rnd(),1+2*rnd());
    g.fillRect(x+3,y-1,2,1);
  }
  aggregate(g,w,h,346);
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
  K.texture('streets-paint',256,256,paint,[1.9,1.9]);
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

import {reserveFront,lantern,reserveCafe} from './_familleReserve.js';
import {crossingGallery,waitingGallery} from './_familleMezzanine.js';
import {placeDomeLining} from '../../assets/models/famille-dome/model.js';
import {placeReserveTimber} from '../../assets/models/famille-reserve-timber/model.js';
import { galleryLights, portraitDisplay } from '../../assets/models/famille-atrium/model.js';

// The roof and upper café follow the OSM drum. The clock and suspended birds
// follow the indoor concourse where the escalators meet.
const TAU = 2 * Math.PI;
const ribs = 16, eave = 13.1;
const roofRings = roofY => [[18.5,eave],[17.96,eave+.26],[12.1,16.22],[11.93,16.6],[4.65,roofY-2.45]];

function glazedRoof(K, layout) {
  const {cx,cz,roofY,round,entryTubeWorld:beam}=layout;
  const rings = roofRings(roofY);
  const polar = (i, [r, h]) => [cx + r * Math.cos(i * TAU / ribs), h, cz + r * Math.sin(i * TAU / ribs)];
  const polygon = r => Array.from({ length: ribs }, (_, i) => {
    const [x, , z] = polar(i, [r, 0]);
    return [x, z];
  });
  const frame = 0x345e54;
  const exteriorMullion = { color: 0x9bada1, gloss: .48 };
  const exteriorCap = 0x243832;
  const timber = { tex: 'wood', color: 0x936f4a };
  const greenGlass = K.material('familleVerdigrisGlazing', new K.THREE.MeshLambertMaterial({
    color: 0x84b6a0, transparent: true, opacity: .57, depthWrite: false, side: K.THREE.DoubleSide
  }));
  // Each facet forms a plane. Use the same first three vertices for the
  // physical ceiling, keeping the light well open to the lantern above.
  const pitchedCeiling=points=>K.phys.addCeiling(points.map(([x,,z])=>[x,z]),points[0][1],
    {heights:points.slice(0,3).map(p=>p[1])});
  const soffit=polygon(17.95);
  K.prism(polygon(18.51), eave - .23, eave, { holes: [soffit], mat: frame, solid: false });
  // The curtain wall has 19 faces, while the roof has 16. A fitted
  // underside closes the overhang all the way back to the window heads.
  K.prism(soffit,eave-.11,eave,{holes:[round],mat:0x476052,bottom:timber,solid:false});
  const light={tex:'emit',color:0xffe1b7};
  for(let i=0;i<round.length;i++){
    const a=round[i],b=round[(i+1)%round.length];
    K.wall(...a,...b,eave-.12,eave,{mat:frame,thick:.157,solid:false});
    const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
    K.cyl({x:cx+(x-cx)*1.041,z:cz+(z-cz)*1.041,y:eave-.13,r:.094,h:.024,seg:10,mat:light,solid:false});
  }
  // The two projecting shadow lines are folded flashings, not just dark
  // glazing. Keep them on the outer skin so the timber soffit is unchanged.
  for (const [radius,y] of [rings[1], rings[3]]) {
    const lip=polygon(radius+.28), inner=polygon(radius-.16);
    K.prism(lip,y-.105,y+.075,{holes:[inner],mat:exteriorCap,top:0x4d665c,bottom:0x1b2c25,solid:false});
  }
  for (let i = 0; i < ribs; i++) {
    const azimuth = (i + .5) * TAU / ribs;
    for (let j = 0; j < rings.length - 1; j++) {
      const lower = rings[j], upper = rings[j + 1];
      const a = polar(i, lower), b = polar(i + 1, lower), c = polar(i + 1, upper), d = polar(i, upper);
      const height = upper[1] - lower[1], run = lower[0] - upper[0], scale = Math.hypot(run, height);
      const normal = [Math.cos(azimuth) * height / scale, run / scale, Math.sin(azimuth) * height / scale];
      const glazed = j === 1 || j === 3;
      const finish = j === 1 ? greenGlass : { tex: 'glass', color: 0xa2cbbe };
      pitchedCeiling([a,b,c,d]);
      K.quad(glazed ? finish : 0x547f70, [a, b, c, d], normal);
      if (!glazed) {
        K.quad(0xb6beae,[a,b,c,d],normal.map(n=>-n));
        beam(a,d,.095,frame);
        continue;
      }
      beam(a, d, .14, frame);
      beam(a, b, .12, frame);
      const mix=(p,q,t)=>p.map((v,k)=>v+(q[k]-v)*t);
      const outer=p=>p.map((v,k)=>v+normal[k]*.041);
      // Every structural facet reads as two narrow panes. In daylight the
      // outer metal catches a pale highlight; at night it still divides
      // the lit roof. Omit physical walls for these glazing profiles.
      beam(outer(mix(a,b,.5)),outer(mix(d,c,.5)),.066,exteriorMullion);
      for (const frac of j === 1 ? [.20,.40,.60,.80] : [.25,.50,.75]) {
        const band = [lower[0] - run * frac, lower[1] + height * frac];
        beam(outer(polar(i, band)), outer(polar(i + 1, band)), .062, frame);
      }
    }
    pitchedCeiling([polar(i,[4.65,roofY-.624]),polar(i+1,[4.65,roofY-.624]),[cx,roofY,cz]]);
  }
  lantern(K,layout,rings);
  K.polyWalls(polygon(4.65), roofY - 2.45, roofY - .60, { mat: { tex: 'glass', color: 0x7aa897 }, thick: .04, solid: false });
  for (const y of [roofY - 2.45, roofY - .66]) {
    K.prism(polygon(4.72), y, y + .10, { holes: [polygon(4.49)], mat: frame, solid: false });
  }
}

function clockFace(K) {
  const currentTime=()=>(Math.floor(Date.now()/60000)+540)%720;
  let minute=currentTime();
  function paint(g,w=384,h=1280) {
    const x = w / 2;
    g.fillStyle = '#215d55';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#447c70';
    g.fillRect(13, 0, w - 26, h);
    const circle = (cx, cy, r, fill, stroke, line) => {
      g.beginPath(); g.arc(cx, cy, r, 0, TAU);
      g.fillStyle = fill; g.fill();
      g.strokeStyle = stroke; g.lineWidth = line; g.stroke();
    };
    const segment = (x1, y1, x2, y2, color, line) => {
      g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2);
      g.strokeStyle = color; g.lineWidth = line; g.stroke();
    };
    for (const cy of [228, 800]) {
      const isClock = cy === 228;
      circle(x, cy, 130, '#344a44', '#b39766', 5);
      circle(x, cy, 120, isClock ? '#f9f3de' : '#52899a', '#323f44', 8);
      for (let tick = 0; tick < 60; tick++) {
        const a = tick * TAU / 60 - Math.PI / 2;
        const r = tick % 5 === 0 ? 102 : 110;
        segment(x + r * Math.cos(a), cy + r * Math.sin(a), x + 114 * Math.cos(a), cy + 114 * Math.sin(a), isClock ? '#343a3c' : '#dfc48c', tick % 5 === 0 ? 3 : 1);
      }
      if (isClock) {
        const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
        g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 22px Georgia, serif'; g.fillStyle = '#303439';
        numerals.forEach((n, i) => {
          const a = i * TAU / 12 - Math.PI / 2;
          g.fillText(n, x + 88 * Math.cos(a), cy + 88 * Math.sin(a));
        });
        for(const [a,r,l] of [[minute*Math.PI/360,62,7],[minute*Math.PI/30,98,5]])
          segment(x,cy,x+r*Math.sin(a),cy-r*Math.cos(a),'#22262c',l);
      } else {
        for (const r of [66, 85]) {
          g.strokeStyle = '#c5ac77'; g.lineWidth = 3;
          g.beginPath(); g.arc(x, cy, r, 0, TAU); g.stroke();
        }
        segment(x - 77, cy + 80, x + 85, cy - 83, '#e3c58a', 6);
      }
      circle(x, cy, 8, '#d5b575', '#3e4843', 2);
    }
    for (const y of [408, 485, 1004, 1183]) {
      segment(18, y, w - 18, y, '#233f3a', 9);
      segment(18, y + 5, w - 18, y + 5, '#b0a079', 2);
      for (let i = 0; i < 7; i++) {
        const xx = x + (i - 3) * 25;
        circle(xx, y - 16 - (3 - Math.abs(i)) * 4, 6, '#486c59', '#bea87d', 2);
      }
    }
    for (const xx of [9, 23, w - 23, w - 9]) segment(xx, 0, xx, h, '#d0c7a1', 4);
  }
  const key=K.texture('familleMemorialClock',384,1280,paint,[1,1]);
  const map=K.T.surface(key).tex;
  K.onFrame(()=>{
    const now=currentTime();
    if(now===minute)return;
    minute=now;
    paint(map.image.getContext('2d'));
    map.needsUpdate=true;
  });
  return key;
}

function hangingBirds(K, { cx, cz, roofY, memorial, entryTubeWorld: beam }) {
  // Tethers meet the panels of the existing roof. The flock hangs toward the
  // arcade end of the light well while the lantern remains above the pavilion.
  const section=[[0,roofY],[4.65,roofY-.60],...roofRings(roofY).reverse()];
  function ceiling(x,z) {
    const angle=Math.atan2(z-cz,x-cx), rib=TAU/ribs;
    const delta=angle-rib*(Math.floor(angle/rib)+.5);
    const r=Math.hypot(x-cx,z-cz)*Math.cos(delta)/Math.cos(rib/2);
    for(let i=1;i<section.length;i++) {
      const [r0,h0]=section[i-1],[r1,h1]=section[i];
      if(r<=r1)return h0+(h1-h0)*(r-r0)/(r1-r0);
    }
    return eave;
  }
  const random = K.rand(1431);
  for (let i = 0; i < 58; i++) {
    const u = i / 57, a = u * TAU * 2.25 + random() * .75;
    const r = 1.1 + 2.30 * u + (random() - .5) * .90;
    const x = memorial.x+Math.cos(a)*r, z = memorial.birdsZ+Math.sin(a)*r*.60;
    const top=ceiling(x,z)-.12;
    const y=4.55+u*Math.min(12.35,top-5.7)+random()*.38;
    const heading = a + Math.PI / 2 + (random() - .5) * 1.18;
    const scale = .73 + random() * .48, bank = (random() - .5) * .62;
    const point = (along, across, lift) => [
      x + scale * (along * Math.cos(heading) - across * Math.sin(heading)),
      y + scale * (lift + across * bank),
      z + scale * (along * Math.sin(heading) + across * Math.cos(heading))
    ];
    const pearl = i % 3 === 1 ? { color: 0xb6c2c4, gloss: .7 } : 0xf4f1e7;
    const reverse = i % 3 === 1 ? 0x657577 : 0xdcdcd4;
    for (const side of [-1, 1]) {
      // A long, swept primary feather folds back from the rounded elbow.
      // The two surfaces meet along the ridge even when the wing is banked.
      const sections = [[.035,.06,-.17,.005],[.21,.17,-.125,.095],[.36,.16,-.045,.135],
        [.47,.055,-.115,.125],[.64,-.17,-.175,.17+.105*Math.sin(i)]];
      for (let j = 1; j < sections.length; j++) {
        const panel = ([width, lead, trail, lift]) => [point(lead, side * width, lift), point(trail, side * width, lift - .024)];
        const [a,b] = panel(sections[j-1]), [c,d] = panel(sections[j]);
        const wing = [a,c,d,b];
        K.quad(pearl, wing, [0, 1, 0]);
        K.quad(reverse, [b,d,c,a], [0, -1, 0]);
      }
      const spine = [[-.30,.01,.005],[-.14,.064,.022],[.08,.09,.048],[.22,.056,.064],[.31,.035,.061],[.37,.002,.048]];
      for (let j=1;j<spine.length;j++) {
        const [back,w0,h0]=spine[j-1], [front,w1,h1]=spine[j];
        K.quad(pearl, [point(back,0,h0+.04),point(front,0,h1+.04),
          point(front,w1*side,h1),point(back,w0*side,h0)], [0,.85,side*.5]);
        K.quad(reverse, [point(back,w0*side,h0),point(front,w1*side,h1),
          point(front,0,h1-.05),point(back,0,h0-.05)], [0,-.85,side*.5]);
      }
    }
    beam(point(0, 0, .05), [x,top,z], .008, 0x929897);
  }
}

function coffeeForest(K) {
  // Muted layers of coffee branches woven into the tall panels behind the seats.
  return K.texture('familleCoffeeForest', 768, 256, (g,w,h) => {
    g.fillStyle='#cec4a5'; g.fillRect(0,0,w,h);
    const random=K.rand(925);
    for (let row=0;row<3;row++) {
      g.strokeStyle=['#a5aa89','#89957c','#637b68'][row];
      g.fillStyle=['#afb294','#8d9b7d','#758972'][row];
      for(let k=0;k<8;k++){
        const x=k*w/7+random()*29, lean=(random()-.5)*87;
        const tip=h*(.04+.14*row+random()*.18);
        g.lineWidth=1.6+.55*row;
        g.beginPath(); g.moveTo(x,h); g.quadraticCurveTo(x+lean*.16,(h+tip)*.51,x+lean,tip); g.stroke();
        for(let j=1;j<9;j++) {
          const t=j/9, side=j%2?1:-1;
          const px=x+lean*t*t, py=h+(tip-h)*t;
          const ex=px+side*(14+random()*31), ey=py-(8+random()*20);
          g.beginPath(); g.moveTo(px,py); g.quadraticCurveTo((px+ex)/2,ey,ex,ey);
          g.quadraticCurveTo((px+ex)/2,py+1,px,py); g.fill();
        }
      }
    }
    g.fillStyle='rgba(235,224,194,.16)';
    for(let x=0;x<w;x+=4)g.fillRect(x,0,1,h);
  },[1,1]);
}

function memorialGallery(K, {memorial, y1, y2, y3, entryTubeWorld: beam,finish}) {
  const {x: cx, wallZ, galleryWidth} = memorial;
  const box = (x,y,z,w,h,d,mat) => K.box({x:cx+x,y,z:wallZ+z,w,h,d,mat,solid:false});
  const line = (a,b,width,mat) => beam([cx+a[0],a[1],wallZ+a[2]], [cx+b[0],b[1],wallZ+b[2]],width,mat);
  const brass = 0xad9671, cream = 0xdfd4bc;
  const walnut = {tex:'wood',color:0xaf8260};
  const half = 1.18, bottom = .72, spring = y3-1.97, crown = spring+half;
  const glaze = clockFace(K);
  // Both approaches see the enamel dial. With the opposite winding, texture
  // coordinates must also reverse so Roman numerals read correctly on each face.
  for (const side of [-1,1]) {
    const zFace = wallZ+side*.15;
    const point = (x,y) => [cx+x,y,zFace];
    const dial = pts => K.quad(glaze,pts,[0,0,side],
      pts.map(([x,y])=>[.5+side*(x-cx)/(2*half),(y-bottom)/(crown-bottom)]));
    const arch = (r,i) => point(r*Math.cos(i*Math.PI/20),spring+r*Math.sin(i*Math.PI/20));
    dial([point(-half,bottom),point(half,bottom),point(half,spring),point(-half,spring)]);
    for(let i=0;i<20;i++) {
      const a=arch(half,i), b=arch(half,i+1), center=point(0,spring);
      dial([a,b,center,center]);
      const outerA=arch(half+.32,i), outerB=arch(half+.32,i+1);
      K.quad(i%4===0?0xcabd9f:cream,[a,b,outerB,outerA],[0,0,side]);
      if(side<0) K.quad(cream,[outerA,outerB,[outerB[0],outerB[1],zFace+.30],[outerA[0],outerA[1],zFace+.30]],
        [Math.cos((i+.5)*Math.PI/20),Math.sin((i+.5)*Math.PI/20),0]);
      beam(a,b,.045,brass);
    }
    for (const sign of [-1,1]) {
      for(let y=1.82;y<spring;y+=.72) box(sign*1.36,y,side*.178,.35,.022,.02,0xafaa93);
    }
  }
  for(const sign of [-1,1]) {
    box(sign*1.36,bottom-.10,0,.36,spring-bottom+.12,.32,cream);
    box(sign*1.36,.36,0,.50,.38,.49,0xc2b196);
  }
  // Retain the clock and screen at balcony height on a stone plinth.
  box(0,y1,0,3.17,.35-y1,.55,'ccStone');
  box(0,.35,0,3.17,.21,.55,cream);

  crossingGallery(K,{x:cx,z:wallZ,width:galleryWidth,y2,y3,beam,finish});
  // The photographed portrait face overlooks the open court; keep the clock on its reverse.
  portraitDisplay(K,cx,.88,wallZ-.41);
  const lights=[];
  for(const side of [-1,1]) {
    lights.push([cx+side*2.65,y2,wallZ+2.25,0], [cx+side*3.5,y2,wallZ+2.20,.26*side]);
    lights.push([cx+side*3.45,y1,wallZ-3.2,-.2*side]);
  }
  galleryLights(K,lights);
  const panels=6;
  for(let i=0;i<panels;i++){
    const w=galleryWidth/panels, x=-galleryWidth/2+(i+.5)*w;
    // The cornice belongs to the brick bays below, within the triple-height
    // opening. Leave a clear view through to the original 3F café rail.
    box(x,y3-1,3.1,w-.02,.87,.14,walnut);
    for(const side of [-1,1])line([x-w*.45,y3-.57-side*.37,3.02],[x+w*.45,y3-.57+side*.37,3.02],.042,0x73523b);
  }
  box(0,y2-.32,.18,galleryWidth,.16,.18,cream);
  box(0,y2-.18,.09,galleryWidth,.045,.035,{tex:'emit',color:0xffdcaa});
}

function furnishStarbucks(K,layout) {
  placeReserveTimber(K,layout.cx,layout.cz,layout.y3);
  reserveCafe(K,layout,coffeeForest(K));
}

export function buildAtriumArt(K, layout) {
  glazedRoof(K, layout);
  placeDomeLining(K,layout.cx,layout.cz);
  reserveFront(K,layout);
  const {x,wallZ} = layout.memorial;
  K.phys.addWall(x-1.58,wallZ,x+1.58,wallZ,layout.y1,layout.y2-.12,.275,'centralcity');
  for(const side of [-1,1]){
    K.phys.addWall(x+side*1.56,wallZ+3.12,x+side*3.813,wallZ+3.12,layout.y2,layout.y3-.46,.183,'centralcity');
  }
  K.detail({name:'원형관 · 창가 회랑',floor:'2F',poly:layout.round,y0:layout.y2,y1:layout.y3},
    ()=>waitingGallery(K,layout));
  K.detail({name:'메모리얼 광장 시계와 전광판',floor:'1F',
    rect:[x-4.1,wallZ-3.7,x+4.1,wallZ+3.5],y0:layout.y1,y1:layout.y3},()=>memorialGallery(K,layout));
  K.detail({name:'메모리얼 광장 새 조형물',floor:'2F',
    rect:[x-4.3,layout.memorial.birdsZ-3,x+4.3,layout.memorial.birdsZ+3],
    y0:4.2,y1:layout.roofY},()=>hangingBirds(K,layout));
  K.detail({name:'스타벅스 파미에파크R',floor:'3F',poly:layout.cafeDeck,
    y0:layout.y3,y1:layout.roofY},()=>furnishStarbucks(K,layout));
}

import {terminalRotation as R,terminalPoint as P} from './sweet-park-plan.js';
import {bayFrame, bronze, gold, brushed, walnut, blackened, contact, finishes, galleryGlazing, leafSpray} from './_familleCraft.js';

// South basement. Coordinates s,t match the terminal grid, with increasing s
// toward the station. Leave both station jambs, signs and aprons to station.js.
const pi=Math.PI,side=[-1,1],N=R+pi,E=R+pi/2,W=R-pi/2,S=R;
const ceiling=3.82;
const dark={color:0x373834,gloss:.32},pale=0xe6dfcf,cream=0xf4f1e7;
const light={tex:'emit',color:0xffefcc},white={tex:'emit',color:0xfff9e9};
const enamel={color:0x38514b,gloss:.36},bronzed={color:0x9e8864,gloss:.49};
const brass={color:0xbd9d68,gloss:.51},iron={color:0x514b44,gloss:.44};
const floorBand={tex:'darkstone',color:0x514943,gloss:.26};
const rect=(s,t,end,last)=>[P(s,t),P(end,t),P(end,last),P(s,last)];
const rand=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);

export function prepareSouthHall(K){
  const random=rand(7743);
  const aggregate=(g,w,h,grain)=>{
    for(let i=0;i<grain;i++){
      const r=random()**4;
      g.fillStyle=i%2?'rgba(255,255,250,.31)':'rgba(72,60,45,.12)';
      g.fillRect(random()*w,random()*h,random()+1+3*r,.55+random()+r);
    }
  };
  const stone=K.texture('famLinkTravertine',768,512,(g,w,h)=>{
    const colours=['#d1bfaa','#d7c8b5','#d9ccbb','#cfbfaa'];
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){
      const x=384*i,y=256*j;
      g.fillStyle=colours[2*i+j];g.fillRect(x,y,384,256);
      for(let k=0;k<168;k++){
        const sx=x+random()*288,sy=y+random()*243;
        g.strokeStyle=k%2?'rgba(87,64,41,.072)':'rgba(255,241,214,.271)';
        g.beginPath();g.moveTo(sx,sy);
        g.bezierCurveTo(sx+40,sy-3,sx+31,sy+6,sx+90,sy+1.91);
        g.lineWidth=.51+random()**3*3.1;g.stroke();
      }
    }
    aggregate(g,w,h,18084);
    for(const i of [0,1]){
      g.fillStyle='#8f8270';g.fillRect(i*384,0,1.86,h);g.fillRect(0,i*256,w,1.33);
      g.fillStyle='#fcf7e9';g.fillRect(i*384+2,0,1.06,h);g.fillRect(0,i*256+1.6,w,1.25);
    }
  },[2.7,1.8]);
  const floor=K.texture('famLinkGranite',768,768,(g,w,h)=>{
    for(let x=0;x<w;x+=256)for(let y=0;y<h;y+=256){
      const col=201+Math.floor(12*random());
      g.fillStyle='rgb('+col+','+(col-7)+','+(col-18)+')';g.fillRect(x,y,256,256);
      for(let j=0;j<60;j++){
        const u=x+random()*199,v=y+random()*240;
        g.beginPath();g.moveTo(u,v);
        g.bezierCurveTo(u+22,v+2,u+37,v-4,u+61,v-9);
        g.strokeStyle=j%2?'rgba(255,255,246,.25)':'rgba(84,76,65,.081)';
        g.lineWidth=1+random()**3*3;g.stroke();
      }
    }
    aggregate(g,w,h,58964);
    for(let i=0;i<3;i++){
      g.fillStyle='#99927e';g.fillRect(i*256,0,1.2,h);g.fillRect(0,i*256,w,1.2);
      g.fillStyle='#f9f2dc';g.fillRect(i*256+1.2,0,1.1,h);g.fillRect(0,i*256+1.2,w,1.1);
    }
  },[2.7,2.7]);
  const quiet=K.texture('famLinkAcoustic',256,256,(g,w,h)=>{
    g.fillStyle='#efede5';g.fillRect(0,0,w,h);
    for(let i=0;i<256;i+=8)for(let j=0;j<256;j+=8){
      g.fillStyle='#aea798';g.fillRect(i+3,j+3,1.65,1.65);
    }
    for(const i of [0,128]){
      g.fillStyle='#b8b4a9';g.fillRect(i,0,1.55,h);g.fillRect(0,i,w,1.55);
      g.fillStyle='#fffefa';g.fillRect(i+1.55,0,.89,h);
    }
  },[1.25,1.25]);
  const wire=K.texture('famLinkVent',128,128,(g,w,h)=>{
    g.fillStyle='#544e49';g.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=12){
      g.fillStyle='#8e8278';g.fillRect(i,0,3,h);g.fillStyle='#b0a294';g.fillRect(i+3,0,2,h);
    }
  },[.44,.46]);
  return {quiet,wire,stone,floor:{tex:floor,gloss:.34},glass:galleryGlazing(K),...finishes(K)};
}

// Helpers keep all heights relative to the B1 finished stone, including
// detail work near the station boundary and the lift cut through the roof.
export function lowerKit(K,Y,mat){
  const frame=(s,t,rotation=S,b=0)=>bayFrame(K,...P(s,t),Y+b,rotation);
  const xyz=(s,t,h)=>{const [x,z]=P(s,t);return [x,Y+h,z];};
  const box=(s,t,h,ds,dt,height,material,solid=false)=>{
    const [x,z]=P(s,t);
    return K.box({x,y:Y+h,z,w:dt,d:ds,h:height,mat:material,rotY:R,solid});
  };
  const strip=(s,t,width,length,h,m)=>box(s,t,h,width,length,.011,m);
  function detail(name,bounds,draw,visualOnly=false){
    K.detail({name,floor:'B1',y0:Y,y1:Y+4.02,poly:rect(...bounds),visualOnly},draw);
  }
  // Recessed straight battens. The centre diffuser and dark shadow gap
  // belong to one module and follow the corridor orientation.
  function beam(a,b,d,m){
    const axis=b.map((x,i)=>x-a[i]),len=Math.hypot(...axis);
    const [x,y,z]=axis.map(q=>q/len);
    const h=Math.hypot(x,z);
    const p=h>.01?[z/h,0,-x/h]:[1,0,0],q=[y*p[2],z*p[0]-x*p[2],-y*p[0]];
    const point=(v,u,w)=>v.map((x,i)=>x+d*(u*p[i]+w*q[i])/2);
    for(const s of side){
      K.quad(m,[point(a,s,-1),point(b,s,-1),point(b,s,1),point(a,s,1)],p.map(x=>x*s));
      K.quad(m,[point(a,-1,s),point(b,-1,s),point(b,1,s),point(a,1,s)],q.map(x=>x*s));
    }
  }
  const visitor=(s,t,rotation,shirt,sit=false,outfit)=>{
    const [x,z]=P(s,t);
    K.person(x,Y+.018,z,{rotY:rotation,shirt,pants:0x303336,sit,outfit});
  };
  return {K,Y,frame,xyz,box,strip,detail,beam,visitor,...mat};
}

// An actual portal through the plan edge. The darker inlay is aligned to
// the continuous in-game parquet on the public side of the dessert counter.
export function linkPastryPassage(K,Y){
  const center=90.39818,t=21.03268;
  const q=bayFrame(K,...P(center,t),Y,W);
  const {limestone}=finishes(K);
  for(const side of [-1,1]){
    q.box(2.578*side,0,.028,.327,.658,3.643,limestone);
    q.box(2.577*side,0,.021,.356,.69,.197,bronze);
    q.box(2.577*side,0,2.77,.38,.711,.116,gold);
    q.box(2.414*side,0,.217,.033,.707,2.557,bronzed);
    for(const face of [-1,1]){
      q.box(2.582*side,face*.336,.464,.14,.07,2.096,bronze);
      q.box(2.582*side,face*.381,.576,.084,.063,1.878,light);
    }
  }
  q.box(0,0,2.856,5.421,.682,.778,limestone);
  q.box(0,0,2.824,5.428,.697,.084,brass);
  for(const r of [W,E]){
    const f=bayFrame(K,...P(center,t),Y,r);
    f.box(0,.368,2.936,5.382,.096,.576,enamel);
    f.box(0,.417,3.468,5.286,.029,.018,gold);
    f.sign(r===W?'스위트파크   ↑':'센트럴시티  ·  지하철 7호선  ↑',0,.433,3.196,4.534,.269,
      '#f9efd8',{bold:false,pxPerM:141});
  }
  // Side returns connect this door to the existing 5m opening in the long
  // link wall, ending before the vaulted ceiling on the retail side.
  for(const s of [87.89,92.91]){
    K.wall(...P(s,16.68),...P(s,t),Y,Y+3.686,{thick:.138,mat:limestone});
    const f=bayFrame(K,...P(s,18.841),Y,s<center?S:N);
    f.box(0,.084,.032,4.21,.06,.182,bronze);
    f.box(0,.087,2.865,4.202,.089,.064,brass);
    for(const u of [-1.476,0,1.476]){
      f.box(u,.105,1.462,.146,.176,.82,bronze);
      f.box(u,.204,1.491,.101,.077,.726,light);
    }
  }
  // The section of the arcade ceiling here has enough headroom for
  // two spring mouldings. Keep their vertical surfaces above 2.8 metres.
  K.slab(rect(87.839,16.641,92.976,t),Y+3.731,{walk:false,thick:.087,under:0xeee5d8,mat:0xe7d6bc});
  for(const s of [-1,1])q.box(s*1.947,.052,2.819,.11,.38,.024,light);
}

// Main B1 hall uses a flush, separately laid granite slab. The 1F lift car
// remains in its own through cut-out. Only the ceiling soffit is nonwalkable.
export function buildSouthHall(K,{Y,outline,holes,mat,clip,localT}){
  const k=lowerKit(K,Y,mat);
  K.slab(outline,Y,{mat:mat.floor,uvRot:R,under:false,ceil:false,holes,edge:false});
  const publicCeiling=clip(outline,q=>-23.2-localT(q));
  const loadingCeiling=clip(outline,q=>localT(q)+23.2);
  K.slab(publicCeiling,Y+ceiling+.105,{mat:0x685849,under:mat.quiet,uvRot:R,thick:.105,walk:false,holes});
  K.slab(loadingCeiling,Y+ceiling+.105,{mat:0x685849,under:mat.quiet,uvRot:R,thick:.105,walk:false});
  stationHall(k);
  liftReturn(k);
  crossAisle(k);
  waitingCourt(k);
}

// Symmetric valance and diffuser beneath the acoustic deck. The paired
// upstands and the timber half-ribs cast their own geometric shadow lines.
export function lantern(k,s,t,ds,dt,depth=.19){
  const f=k.frame(s,t),h=ceiling-depth;
  f.box(0,0,h+.131,dt+.21,ds+.21,.057,iron);
  f.box(0,0,h+.11,dt,ds,.063,white);
  for(const n of side){
    f.box(n*(dt/2+.047),0,h,.106,ds+.18,.178,bronzed);
    f.box(0,n*(ds/2+.047),h,dt+.21,.106,.179,bronzed);
    f.box(n*(dt/2-.015),0,h+.02,.039,ds,.031,light);
  }
  const rows=Math.ceil(ds/1.53),cols=Math.ceil(dt/1.53);
  for(let n=1;n<rows;n++)f.box(0,-ds*.5+n*ds/rows,h+.033,dt,.043,.083,iron);
  for(let n=1;n<cols;n++)f.box(-dt*.5+n*dt/cols,0,h+.035,.043,ds,.08,bronzed);
}

function pier(k,s,t){
  const f=k.frame(s,t),{K,stone}=k;
  f.box(0,0,0,.826,.836,ceiling,stone,true);
  f.box(0,0,.021,.882,.889,.167,bronze);
  f.box(0,0,.188,.902,.906,.048,brass);
  f.box(0,0,3.321,1.128,1.125,.162,cream);
  f.box(0,0,3.482,1.257,1.256,.064,bronzed);
  f.box(0,0,3.546,1.317,1.317,.052,light);
  f.box(0,0,3.597,1.548,1.548,.216,pale);
  k.detail('남측 연결통로 · 모서리 등과 석재 주두',[s-.8,t-.8,s+.8,t+.8],()=>{
    contact(K,f,0,0,2.11,2.13,.025);
    for(const n of side)for(const m of side){
      f.box(.387*n,.39*m,.226,.089,.096,3.096,bronzed);
      f.box(.381*n,.442*m,.3,.027,.033,2.873,brass);
    }
    for(const a of [S,N]){
      const q=k.frame(s,t,a);
      q.box(0,.439,1.148,.183,.067,1.629,iron);
      q.box(0,.492,1.211,.111,.09,1.504,light);
      for(const y of [1.187,2.693])q.box(0,.497,y,.183,.123,.046,brass);
    }
    for(const y of [1.021,2.897])f.box(0,0,y,.843,.842,.015,bronze);
  },true);
}

// Hang both faces on the same backbox. The two directions cannot flicker
// through each other and the support rods end at the ceiling modules.
export function blade(k,s,t,rotation,width,front,back,colour=enamel,bottom=2.476){
  const f=k.frame(s,t,rotation);
  f.box(0,0,bottom,width,.151,.505,dark);
  for(const n of side){
    f.box(0,n*.079,bottom+.045,width-.065,.026,.419,colour);
    f.box(0,n*.092,bottom+.012,width-.026,.013,.018,brass);
    f.box(n*width*.38,0,bottom+.503,.032,.032,ceiling-bottom-.503,iron);
    f.box(n*width*.38,0,ceiling-.046,.102,.092,.046,bronzed);
  }
  const marks=(p,copy)=>{
    p.sign(copy,0,.099,bottom+.263,width-.297,.282,'#fff6df',{pxPerM:159,bold:false});
  };
  marks(f,front);marks(k.frame(s,t,rotation+pi),back);
}

function stationHall(k){
  const {K,box,frame,strip,stone}=k;
  // Main transverse concourse. All four passenger lines (the two 8m
  // mouths, the lift approach and t=18.6 corridor) remain unobstructed.
  for(const s of [170.36,183.86])for(const t of [.66,10.947,21.1,31.127])pier(k,s,t);
  for(const s of [170.36,183.86]){
    box(s,16.82,3.572,.582,40.213,.251,pale);
    for(const n of side){
      box(s+n*.302,16.82,3.59,.072,40.221,.138,bronzed);
      box(s+n*.348,16.82,3.621,.043,40.223,.042,light);
    }
  }
  for(const t of [.66,10.947,21.1,31.127]){
    box(177.11,t,3.612,12.793,.433,.208,pale);
    for(const n of side)box(177.11,t+n*.201,3.58,12.64,.041,.045,bronzed);
  }
  for(const t of [5.803,25.84]){
    for(const n of side){
      strip(179.06,t+n*3.675,19.22,.195,.009,floorBand);
      strip(179.06,t+n*3.462,19.22,.028,.009,bronzed);
    }
    for(const s of [186.17,180.29,173.862])
      lantern(k,s,t,s===186.17?2.91:4.56,4.386,s===186.17?.235:.258);
    // Pick up only after the station's transverse weather strip (s=188.9).
    const west=t<10;
    blade(k,182.721,t,S,6.529,
      west?'←  파미에스테이션 승강기      신세계백화점  →':'←  신세계백화점   ·   호남선 터미널',
      '↑   고속터미널역    3 · 7 · 9호선');
  }
  for(const s of [170.36,183.86]){
    strip(s,15.917,.17,41.119,.021,floorBand);
    strip(s-.166,15.917,.031,41.119,.022,bronzed);
  }
  for(const t of [12.688,18.851,34.072]){
    for(const s of [173.49,177.09,180.689])lantern(k,s,t,2.227,1.398,.234);
  }
  // The station owns the first 40 cm on either side of the seam. Space
  // the returns and all freestanding furniture behind that joint.
  for(const [s,t,span] of [[188.782,15.813,11.331],[188.782,-1.04,4.963],[188.782,33.703,6.94]]){
    const f=frame(s,t,N);
    f.box(0,0,0,span,.214,3.777,stone);
    f.box(0,.138,.014,span,.1,.19,bronze);
    f.box(0,.148,3.32,span,.176,.061,bronzed);
    f.box(0,.137,3.386,span,.188,.057,light);
    f.box(0,.136,3.451,span,.197,.372,k.wire);
  }
}

function liftReturn(k){
  const f=k.frame(160,-6),{stone,box}=k;
  // Steel call panel and active elevator hardware stay on the existing
  // lift. The stone portal clears both the call side and the 1.2m opening.
  for(const n of side){
    f.box(n*1.052,1.209,0,.245,.288,3.645,stone);
    f.box(n*1.042,1.361,.22,.181,.039,2.576,bronzed);
    f.box(n*1.034,1.394,.29,.059,.028,2.287,white);
    f.box(n*1.184,-.043,.04,.157,2.546,3.735,stone);
    f.box(n*1.194,-.043,.01,.197,2.595,.165,bronze);
  }
  f.box(0,1.159,2.685,2.494,.532,1.135,stone);
  f.box(0,1.425,2.773,2.315,.149,.496,enamel);
  f.sign('파미에스테이션',0,1.508,3.024,2.07,.19);
  f.box(0,1.484,3.357,2.528,.153,.041,light);
  f.box(0,1.415,3.451,2.456,.142,.346,k.wire);
  f.box(0,-1.184,.011,2.426,.132,3.801,stone);
  lantern(k,163.948,-6,3.838,3.679,.226);
  for(const s of [168.497,173.948,180.014,185.171]){
    lantern(k,s,-6.143,2.577,3.14);
    if(s<=169)lantern(k,s,-12.77,2.613,2.925);
  }
  for(const t of [-8.784,-3.234])box(170.142,t,.007,18.046,.106,.021,bronzed);
  blade(k,167.826,-6,S,4.496,'↑  승강기    파미에스테이션','고속터미널역   ↑');
}

function crossAisle(k){
  const {box}=k;
  for(const s of [153.9,159.52,165.138]){
    for(const t of [5.799,18.61,25.856,32.755])lantern(k,s,t,3.868,t===5.799?4.73:3.804,.226);
  }
  for(const n of side){
    box(160.08,18.61+n*3.087,3.664,18.183,.37,.152,dark);
    box(160.08,18.61+n*2.945,3.64,18.183,.079,.041,light);
    box(160.11,18.61+n*3.128,.003,18.11,.176,.018,floorBand);
    box(160.118,18.61+n*2.982,.003,18.111,.039,.018,gold);
  }
  blade(k,167.147,18.63,S,5.796,'↑   스위트파크   ·   호남선 터미널','↑   지하철 7호선   ·   파미에스테이션');
}

// South public hall. One tactile decision line joins the two station mouths
// to the elevator and the through passage. The last strip stops short of
// the station-owned threshold and its original transverse guides.
function guideNetwork(k){
  const {K,box,frame}=k;
  const rib=K.texture('famLinkRib',128,128,(g,w,h)=>{
    g.fillStyle='#d7af46';g.fillRect(0,0,w,h);
    for(let i=8;i<w;i+=32){
      g.fillStyle='#ae8b37';g.fillRect(i,0,11,h);
      g.fillStyle='#ecc15d';g.fillRect(i,0,9,h-5);
      g.fillStyle='#f9d984';g.fillRect(i+1,0,3,h-4);
    }
    g.fillStyle='#b39141';g.fillRect(0,h-1,w,1);
  },[.31,.31]);
  const studs=K.texture('famLinkStuds',192,192,(g,w,h)=>{
    g.fillStyle='#dab04c';g.fillRect(0,0,w,h);
    for(let i=12;i<w;i+=24)for(let j=12;j<h;j+=24){
      for(const [d,r,c] of [[2,7,'#a47b2f'],[0,6,'#f1c964'],[-1,4,'#fbe08e']]){
        g.beginPath();g.arc(i+d,j+d,r,0,2*pi);g.fillStyle=c;g.fill();
      }
    }
  },[.62,.62]);
  const jog=179.362;
  const run=(s,t,len,rot)=>{
    const f=frame(s,t,rot),p=(x,y)=>f.xyz(x,y,.035);
    K.quad(rib,[p(-.306,0),p(.306,0),p(.306,len),p(-.306,len)],[0,1,0],
      [[0,0],[2,0],[2,len/.31],[0,len/.31]]);
  };
  const node=(s,t)=>{
    const f=frame(s,t),p=(u,v)=>f.xyz(u,v,.037);
    K.quad(studs,[p(-.345,-.345),p(.345,-.345),p(.345,.345),p(-.345,.345)],[0,1,0]);
  };
  for(const t of [5.8,25.84])run(188.741,t,188.741-jog-.32,N);
  run(jog-.318,18.6,jog-.318-151,N);
  run(jog-.318,-6,jog-.318-162.272,N);
  for(const [t,u] of [[-6,5.8],[5.8,18.6],[18.6,25.84]])run(jog,t+.313,u-t-.626,E);
  for(const t of [-6,5.8,18.6,25.84])node(jog,t);
  node(162.036,-6);
  box(164.312,-7.839,.001,2.456,.071,.013,brass);
}

// Raised display panel built from a plan of the actual in-game pedestrian
// network. Braille dots below are tactile relief only, not encoded text.
function localMap(K){
  const name=K.texture('famLinkWayMap',1024,512,(g,w,h)=>{
    g.fillStyle='#eeeade';g.fillRect(0,0,w,h);
    g.fillStyle='#e5e1d4';
    for(let i=24;i<w;i+=44)g.fillRect(i,0,.92,h);
    for(let i=18;i<h;i+=44)g.fillRect(0,i,w,.92);
    const label=(s,x,y,size,c)=>{
      g.fillStyle=c;g.font='600 '+size+'px "Apple SD Gothic Neo", "Noto Sans KR", sans-serif';
      g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y);
    };
    const path=(colour,width,points)=>{
      g.strokeStyle=colour;g.lineWidth=width;g.beginPath();
      for(const [i,[x,y]] of points.entries())if(i)g.lineTo(x,y);else g.moveTo(x,y);
      g.stroke();
    };
    const tag=(text,x,y,wide,col)=>{
      g.fillStyle=col;g.fillRect(x-wide/2,y-26,wide,52);
      label(text,x,y,27,'#fff6dd');
    };
    const line='#947344',green='#274e48';
    g.fillStyle='#dfd8c4';g.fillRect(36,23,522,289);
    g.fillStyle='#dfd8c4';g.fillRect(564,23,421,290);
    path('#fbf7ed',54,[[155,422],[155,303],[467,303],[467,235],[600,235],[600,149],[861,149]]);
    path(line,10,[[155,422],[155,303],[467,303],[467,235],[600,235],[600,149],[861,149]]);
    path(line,10,[[467,299],[467,389],[864,389]]);
    path(line,10,[[185,303],[185,169]]);
    path(line,10,[[597,151],[597,247],[801,247]]);
    path('#bdac8d',7,[[280,303],[280,243],[416,243]]);
    path('#bdac8d',7,[[727,149],[727,83]]);
    tag('파미에스테이션',194,130,244,'#72593f');
    tag('승강기',185,185,143,'#854a31');
    tag('메가박스',727,73,209,'#5c5245');
    tag('스위트파크',792,151,231,green);
    tag('호남선 터미널',825,247,258,green);
    tag('신세계백화점',397,243,224,green);
    g.fillStyle='#6a752d';g.fillRect(38,416,947,68);
    label('고속터미널역      3  ·  7  ·  9호선',519,451,30,'#fffceb');
    for(const p of [155,864]){
      g.beginPath();g.arc(p,411,12,0,2*pi);g.fillStyle='#a57839';g.fill();
    }
    label('지하 1층',452,80,31,green);
    label('연결 통로',609,332,23,'#604330');
    label('파미에스테이션 방면',187,374,20,green);
    label('센트럴시티 방면',843,365,20,green);
  },[2.3,1.15]);
  return name;
}

export function mapCase(k,f,width=3.115){
  const {K,limestone,reeds}=k;
  f.box(0,0,.014,width,.345,2.781,reeds,true);
  f.box(0,.195,.117,width-.113,.157,2.558,bronze);
  f.box(0,.287,.265,width-.254,.089,2.346,limestone);
  f.box(0,.37,1.988,width-.32,.066,.439,dark);
  f.sign('지하 1층   연결 안내',0,.407,2.203,width-.636,.177);
  // Keep the diagram below its heading, including on a wider freestanding panel.
  const opening=Math.min(width-.481,2.426);
  f.box(0,.36,.662,opening+.074,.093,opening*.5+.081,bronze);
  f.face(localMap(K),0,.418,.706,opening,opening*.5);
  f.box(0,.376,.497,width-.35,.31,.108,brass);
  f.box(0,.397,2.513,width-.31,.323,.106,blackened);
  f.box(0,.484,2.487,width-.37,.134,.042,light);
  for(const n of side){
    f.box(n*(width/2-.12),.347,.13,.044,.046,2.538,brass);
    f.box(n*(width/2-.174),.326,.137,.035,.06,2.521,light);
  }
  f.box(0,.151,.014,width+.053,.642,.169,bronze);
  contact(K,f,0,.386,width*1.36,1.72,.029);
}

function storage(k,f,span,accent=0x74817c){
  const {K}=k;
  const count=Math.floor(span/.474),pitch=(span-.294)/count;
  f.box(0,0,.016,span,.886,2.376,dark,true);
  f.box(0,.141,2.349,span+.079,.686,.255,accent);
  f.box(0,.362,2.307,span+.085,.276,.055,light);
  f.sign('물품보관함',0,.488,2.471,1.686,.167,'#fff8e1');
  f.box(0,.375,.013,span+.062,.24,.138,bronze);
  for(let i=0;i<count;i++){
    const x=pitch*(i+.5-count/2),central=i===Math.floor(count/2);
    const heights=central?[.164,.993,1.864,2.292]:i%3===1?[.164,1.021,1.877,2.292]:[.164,.714,1.26,1.797,2.292];
    for(let j=1;j<heights.length;j++){
      const y=heights[j-1],h=heights[j]-y;
      const colour=central?0x474638:[0xd9d4c5,0xd1cabb,0xc8c0ae][(i+j)%3];
      f.box(x,.464,y,pitch-.009,.073,h-.014,colour);
      if(central&&j===2){
        f.box(x,.538,y+.125,.316,.086,.572,0x1c2424);
        f.box(x,.587,y+.33,.263,.021,.324,{tex:'emit',color:0x9dc9c6});
        f.box(x,.602,y+.267,.201,.052,.049,brushed);
        f.box(x,.623,y+.287,.173,.087,.014,dark);
      }else{
        f.box(x+pitch*.297,.529,y+h*.494,.069,.078,.125,bronzed);
        f.box(x+pitch*.297,.591,y+h*.487,.041,.046,.083,iron);
        f.box(x-pitch*.283,.508,y+h-.101,.113,.023,.073,accent);
      }
    }
  }
  contact(K,f,0,.422,span+.978,1.22,.032);
}

export function seatBank(k,s,t,rot,upholstery,occupied=0){
  const f=k.frame(s,t,rot),length=3.312;
  const {K}=k;
  contact(K,f,0,.042,4.51,1.674,.027);
  f.box(0,0,.212,length-.284,.276,.159,iron);
  f.box(0,.037,.371,length-.123,.543,.059,walnut,true);
  for(const n of side){
    f.box(1.196*n,0,.031,.144,.688,.048,bronze);
    f.box(1.196*n,0,.076,.091,.247,.218,bronze);
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*.643;
    f.box(x,.039,.36,.619,.596,.071,walnut);
    f.box(x,.077,.431,.613,.502,.085,upholstery);
    f.box(x,-.197,.428,.608,.098,.443,upholstery);
    f.box(x,-.244,.398,.62,.068,.481,walnut);
    f.box(x,-.246,.877,.639,.086,.048,bronze);
    if(i===0||i===4){
      const a=i===0?-.307:.307;
      for(const z of [-.166,.237])f.box(x+a,z,.364,.052,.06,.276,bronze);
      f.box(x+a,.054,.61,.053,.53,.062,walnut);
    }
    if(occupied&(1<<i)){
      const p=f.at(x,.039);
      K.person(p.x,k.Y+.026,p.z,{rotY:rot,shirt:[0x884838,0x343947,0x877e67,0x636e66,0x596679][i],
        pants:0x393937,sit:true,outfit:['knit','shirt','blouse','cardigan','suit'][i]});
    }
  }
}

export function suitcase(k,s,t,rot,paint=0x75705d){
  const f=k.frame(s,t,rot);
  contact(k.K,f,0,.039,.741,.536,.031);
  for(const m of side){
    for(const n of side)f.disk(m*.144,n*.094,.026,.034,.053,iron,8);
    f.box(m*.061,-.081,.62,.021,.022,.312,brushed);
  }
  f.box(0,-.081,.918,.172,.051,.042,dark);
  f.box(0,0,.077,.391,.24,.587,paint);
  for(const n of side){
    f.box(0,.117*n,.087,.237,.044,.552,paint);
    f.box(.162*n,.114,.096,.058,.042,.533,paint);
    for(const y of [.105,.613])f.box(0,.119*n,y,.376,.033,.036,bronze);
  }
  for(let i=-3;i<=3;i++)f.box(i*.047,.139,.152,.016,.023,.441,paint);
  f.box(0,.008,.668,.171,.063,.032,dark);
}

export function bonsai(k,s,t,scale=.92){
  const f=k.frame(s,t);
  contact(k.K,f,0,0,1.48,1.33,.026);
  f.disk(0,0,.015,.297*scale,.141,bronze,12,true);
  f.disk(0,0,.134,.336*scale,.381,0x9a8771);
  f.disk(0,0,.518,.369*scale,.054,bronzed);
  f.disk(0,0,.572,.332*scale,.044,0x4c3e29);
  f.disk(0,0,.6,.041,.378,0x6b5039,9);
  leafSpray(k.K,f,k.beam,0,0,.899,1.216*scale);
  leafSpray(k.K,f,k.beam,.029,-.019,.761,.939*scale);
}

// Street elevation in shallow relief, made from the arcades and pavilion
// elsewhere in this scene. Four panels share the artwork, each with its
// own projecting brass rim and ceramic background.
function elevationPlate(K,kind){
  const rail=kind===0;
  const key='famLinkIllustration'+kind;
  return K.texture(key,1024,384,(g,w,h)=>{
    const ink=rail?'#e9d393':'#efcca0';
    const bg=rail?'#263c3d':'#713729';
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,bg);grad.addColorStop(1,rail?'#46605c':'#8d5442');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    g.strokeStyle=ink;g.lineWidth=1.9;
    const line=(a,b,c,d)=>{g.beginPath();g.moveTo(a,b);g.lineTo(c,d);g.stroke();};
    const half=(x,y,rx,ry)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,pi,2*pi);g.stroke();};
    const window=(x,y,width,top,bottom)=>{
      const r=width/2;
      for(const d of [0,5,9])half(x,y,r+d,top+d);
      line(x-r-9,y,x-r-9,bottom);line(x+r+9,y,x+r+9,bottom);
      line(x-r,y,x+r,y);
      for(let j=1;j<6;j++)line(x,y,x+r*Math.cos(j*pi/6),y-top*Math.sin(j*pi/6));
      for(const n of [-1,0,1])line(x+r*.813*n,y,x+r*.813*n,bottom);
      g.strokeRect(x-r-14,bottom-8,2*r+28,8);
    };
    for(let i=0;i<3;i++){line(19,321+i*5,w-19,321+i*5);line(19,182+i*4,w-19,182+i*4);}
    if(rail){
      for(let i=0;i<7;i++){
        const x=86+i*142;
        window(x,100,91,45,177);window(x,236,107,39,316);
        for(const y of [123,145,213,298])line(x-46,y,x+46,y);
        for(let j=0;j<7;j++)g.strokeRect(x-57+j*18,40,8,8);
      }
      line(8,33,w-8,33);line(8,49,w-8,49);
    }else{
      for(const x of [81,222,802,943]){
        window(x,147,105,49,177);
        window(x,247,107,45,316);
      }
      g.fillStyle=bg;g.fillRect(291,42,442,277);
      for(const r of [68,129,174,203,209])half(512,198,r,155);
      for(const d of [0,5,12])line(291,191+d,733,191+d);
      line(512,33,512,191);
      for(const m of [0,1,2,3])window(353+m*106,238,73,27,319);
      for(const y of [93,133,162]){const q=201*Math.sqrt(1-((y-198)/155)**2);line(512-q,y,512+q,y);}
    }
    for(const x of [12,w-12])line(x,19,x,h-19);
    for(const y of [16,h-17])line(12,y,w-12,y);
  });
}

export function reliefPanel(k,f,w,n){
  const art=elevationPlate(k.K,n);
  const title=n?'파미에스테이션':'센트럴시티';
  f.box(0,0,.067,w,.35,3.658,k.reeds,true);
  f.box(0,.176,.257,w-.133,.199,3.086,pale);
  f.box(0,.304,.74,w-.309,.092,2.237,bronze);
  f.box(0,.368,.821,w-.498,.098,2.05,iron);
  f.face(art,0,.424,.872,w-.568,1.979);
  f.box(0,.438,.469,w-.196,.183,.108,brass);
  f.box(0,.37,.576,w-.447,.207,.057,light);
  f.box(0,.439,2.961,w-.166,.219,.083,brass);
  f.box(0,.522,2.934,w-.34,.081,.037,light);
  f.box(0,.452,1.727,w*.51,.056,.644,dark);
  f.box(0,.484,1.785,w*.487,.027,.529,n?0x693a31:0x1f3a35);
  f.sign(title,0,.509,2.049,w*.425,.301,'#faf0d7',{bold:false,pxPerM:196});
  for(const m of side){
    f.box(m*w*.487,.363,.088,.106,.148,3.408,bronzed);
    f.box(m*w*.487,.449,.264,.053,.067,3.049,light);
  }
  f.box(0,.151,.01,w+.022,.687,.227,bronze);
  f.box(0,.128,3.327,w+.112,.768,.246,cream);
  f.box(0,.125,3.529,w+.19,.894,.09,bronzed);
  contact(k.K,f,0,.457,w*1.325,1.638,.036);
}

function waitingCourt(k){
  const {K,frame,box,detail,visitor}=k;
  guideNetwork(k);
  // Begin and end both aisle linings on the exact wall ends. The station
  // doors and 5.8/25.84 approach bands remain clear over the full width.
  for(const n of side){
    const t=18.6+n*4;
    box(168.876,t,0,.521,.557,3.721,k.stone);
    box(168.924,t,.026,.573,.611,.216,bronze);
    box(168.935,t,3.282,.598,.681,.139,bronzed);
    box(169.161,t,.866,.057,.161,1.936,light);
    for(const m of side){
      const v=t+m*.118;
      box(160.076,v,.009,17.537,.093,.188,bronze);
      box(160.076,v,3.263,17.537,.125,.331,k.wire);
      box(160.105,v,3.192,17.537,.212,.063,bronzed);
      box(160.138,v+m*.101,3.145,17.537,.061,.054,light);
    }
  }
  detail('지하 1층 · 역에서 들어오는 동측 대기 공간',[151.01,22.7,173.517,37.74],()=>{
    const a=frame(151.626,27.664,S);
    reliefPanel(k,a,7.192,0);
    mapCase(k,frame(159.42,22.965,E));
    storage(k,frame(165.264,23.166,E),4.287,0x506660);
    seatBank(k,165.946,31.684,W,0x556961,18);
    seatBank(k,157.438,31.666,W,0x8c6047,5);
    suitcase(k,157.962,30.871,W,0x6c767c);
    bonsai(k,160.398,31.627);
    bonsai(k,163.36,31.667);
    visitor(166.152,24.243,W-.2,0x5b4145,false,'blouse');
    visitor(159.421,24.57,W+.2,0x5e676e,false,'suit');
    visitor(156.701,25.589,N-.3,0x5a624f,false,'knit');
  });
  detail('지하 1층 · 승강기와 만나는 대기 공간',[151.01,-8.9,170.183,14.314],()=>{
    reliefPanel(k,frame(151.638,5.829,S),6.94,1);
    storage(k,frame(154.341,14.009,W),5.117,0x815646);
    mapCase(k,frame(163.522,14.236,W));
    seatBank(k,155.827,1.177,E,0x657472,20);
    seatBank(k,160.642,1.177,E,0x705344,1);
    suitcase(k,161.141,1.988,E,0x965d47);
    bonsai(k,158.157,1.09,.965);bonsai(k,164.174,1.146);
    visitor(163.184,12.731,E-.16,0x334b48,false,'shirt');
    visitor(166.125,-4.486,S+.2,0x916b40,false,'cardigan');
    visitor(162.126,-7.131,N+.34,0x464947,false,'suit');
  });
  detail('남측 통로 · 역 입구 양측 좌석과 층별 안내',[171.016,-2.419,188.675,35.622],()=>{
    mapCase(k,frame(185.11,15.833,N),3.222);
    const back=frame(185.111,15.833,S);
    back.box(0,.281,.368,3.062,.116,2.095,k.stone);
    back.box(0,.364,1.029,2.872,.066,.989,enamel);
    back.sign('센트럴시티',0,.412,1.671,2.498,.348);
    back.sign('지하 1층',0,.412,1.252,1.222,.196);
    back.box(0,.352,2.483,3.149,.14,.044,light);
    for(const [i,t] of [12.51,19.052].entries()){
      seatBank(k,185.043,t,N,i?0x5f6b64:0x77604d,i?8:3);
      suitcase(k,184.23,t-.531,N,0x825331);
      bonsai(k,185.14,t+(i?1.985:-1.985),.85);
    }
    for(const [s,t,r,clothes,style] of [
      [184.125,1.611,R-.35,0xb48776,'knit'],[182.37,9.521,N+.17,0x445461,'suit'],
      [177.44,29.12,W+.21,0x595953,'blouse'],[174.275,21.139,E+.641,0xb2a18a,'shirt'],
      [176.753,8.852,S+.301,0x765039,'cardigan'],[183.674,16.477,S-.24,0x41483e,'knit']
    ])visitor(s,t,r,clothes,false,style);
    suitcase(k,174.823,21.366,E,0x745a49);
    seatBank(k,173.294,13.622,W,0x8e644f,17);
    seatBank(k,173.294,14.444,E,0x8e644f,2);
    bonsai(k,176.068,14.039,1.051);
    suitcase(k,172.984,12.843,W,0x795145);
  });
  detail('남측 연결통로 · 동쪽 막다른 벽을 따라',[151.8,34.763,188.533,37.59],()=>{
    // The east wall has a small taper. The centre of each frame is
    // measured from the inside of that wall rather than from a line of piers.
    for(const [m,s]of [155.6,163.437,171.233,179.127,186.009].entries()){
      const f=frame(s,37.104,W);
      if(m%2===1)reliefPanel(k,f,6.895,m===1?1:0);
      else {
        storage(k,frame(s,36.943,W),m===4?4.86:5.44,m?0x606f66:0x85503c);
        for(const n of side)bonsai(k,s+n*(m===4?2.783:3.061),36.45,.846);
      }
    }
  });
}

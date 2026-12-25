import {bayFrame,bronze,gold,blackened,opal,walnut,brushed,annulus,contact} from './_familleCraft.js';

// Direct visual route from the J7 cladding seam to the B1 public lift and
// the ascending belt. The curved wall also serves as a directory for the
// floors above it. No additional stores or exits are inferred below grade.
const leaf={color:0x1f4139,gloss:.25};
const trim={color:0x887962,gloss:.37};

function guide(K,y){
  const ribs=K.texture('famGuidance',128,128,(g,w,h)=>{
    g.fillStyle='#e7be3c';g.fillRect(0,0,w,h);
    for(let i=8;i<w;i+=24){
      g.fillStyle='#b58e24';g.fillRect(i,0,5,h);g.fillStyle='#f4d466';g.fillRect(i+5,0,5,h);
    }
  },[.6,.6]);
  const pad=K.texture('famWarningPad',128,128,(g,w,h)=>{
    g.fillStyle='#e2bc46';g.fillRect(0,0,w,h);
    for(let i=12;i<w;i+=25)for(let j=12;j<h;j+=25){
      for(const [d,r,fill] of [[1,5,'#ad8120'],[0,4,'#f6d66c']]){
        g.fillStyle=fill;g.beginPath();g.arc(i+d,j+d,r,0,Math.PI*2);g.fill();
      }
    }
  },[.6,.6]);
  function run(ax,az,bx,bz){
    const rotY=Math.atan2(bx-ax,bz-az),d=Math.hypot(bx-ax,bz-az);
    K.box({x:(ax+bx)/2,z:(az+bz)/2,w:.598,d,y:y+.022,h:.028,rotY,mat:ribs,solid:false});
  }
  run(-45,203.32,-45,211.7);run(-45.3,212,-56.5,212);
  run(-56.8,212.3,-56.8,216.1);run(-56.8,216.7,-56.8,223.7);
  run(-57.1,216.4,-58.05,216.4);run(-56.5,224,-55.38,224);
  for(const [x,z,d] of [[-45,212,.6],[-56.8,212,.6],[-56.8,216.4,.6],
      [-58.35,216.4,.6],[-56.8,224,.6],[-55.08,224,1.1],[-55.08,225.6,1.1]])
    K.box({x,z,w:.6,d,y:y+.025,h:.028,mat:pad,solid:false});
}

function printSeries(K) {
  // Two-tone serigraphs of the three landmarks of this building. These are
  // newly drawn wayfinding illustrations, shared by all of the art niches.
  const views=['포비','파미에스테이션','스타벅스 파미에파크R'];
  return views.map((name,i)=>K.texture('famTransferPlate'+i,512,320,(g,w,h)=>{
    g.fillStyle=['#a45030','#2a4c52','#1d453b'][i];g.fillRect(0,0,w,h);
    g.fillStyle='#efc387';g.font='bold 36px sans-serif';g.fillText((i+1)+'F',26,51);
    g.font='bold 21px sans-serif';g.fillStyle='#fff4da';g.fillText(name,28,83);
    g.strokeStyle='#ffce84';g.lineWidth=2;
    g.beginPath();g.moveTo(28,102);g.lineTo(155,102);g.stroke();
    if(i===2){
      for(let j=0;j<17;j++){
        const a=j/16;
        g.strokeStyle=j%2?'#9aaf89':'#e4ca93';g.lineWidth=2;
        g.beginPath();g.moveTo(297+42*a,87);g.lineTo(87+462*a,240);g.lineTo(87+462*a,h);g.stroke();
      }
      g.strokeStyle='#f2dca9';g.strokeRect(294,70,49,17);
      for(const y of [166,185,225,240,249]){
        const dx=(y-70)*1.4;
        g.strokeRect(318-dx,y,dx*2,3);
      }
    }else{
      for(let j=0;j<4;j++){
        const x=58+130*j,cy=225-(i===1&&j===2?90:0);
        for(let j=0;j<4;j++){
          const r=48-j*5;
          g.strokeStyle=['#f4cb8a','#edb16e','#ffa980','#fae4b9'][j];
          g.beginPath();g.moveTo(x-r,321);g.lineTo(x-r,cy);
          g.arc(x,cy,r,Math.PI,Math.PI*2);g.lineTo(x+r,321);g.stroke();
        }
      }
      if(i===1){
        g.fillStyle='#fdebca';g.beginPath();g.arc(318,138,26,0,Math.PI*2);g.fill();
        g.strokeStyle='#29372e';g.lineWidth=4;g.beginPath();g.moveTo(318,117);g.lineTo(318,138);g.lineTo(329,147);g.stroke();
      }
    }
  },[3.2,2]));
}

function wallArcade(K,round,y,finish) {
  const ns=K.orient(round),prints=printSeries(K);
  let card=0;
  for(let i=0;i<round.length;i++){
    // The opening and skew wall returns belong to the two ends of J7.
    if(i>=7&&i<=9)continue;
    const a=round[i],b=round[(i+1)%round.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const [nx,nz]=ns[i],x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
    const {box,face,disk,at}=bayFrame(K,x,z,y,Math.atan2(-nx,-nz));
    const span=L-.17;
    box(0,.318,0,span,.13,.24,blackened);
    box(0,.358,.24,span,.065,.035,gold);
    box(0,.313,.275,span,.07,2.96,finish.limestone);
    box(0,.36,3.26,span,.108,.56,finish.reeds);
    box(0,.43,3.215,span,.14,.061,bronze);
    box(0,.486,3.209,span,.024,.018,opal);
    box(0,.65,3.79,span,1.08,.55,finish.limestone);
    box(0,.994,3.777,span,.103,.022,opal);
    // One engaged pier per corner, recessed vertical seam for the timber.
    const u=span/2-.04;
    box(u,.388,0,.28,.31,3.83,finish.reeds);
    box(u,.42,0,.318,.343,.27,bronze);box(u,.405,3.55,.34,.378,.09,gold);
    if([1,3,5,10,12,15,17].includes(i)){
      // Prints read from the aisle across the hall.
      box(0,.376,.62,3.54,.133,2.24,bronze);
      box(0,.449,.695,3.34,.027,2.09,opal);
      face(prints[card++%3],0,.474,.74,3.21,2);
      for(const side of [-1,1])box(1.692*side,.46,.685,.022,.048,2.12,gold);
    }else if([0,2,4,6,11,13,18].includes(i)){
      contact(K,bayFrame(K,x,z,y,Math.atan2(-nx,-nz)),0,.762,4.543,1.539);
      // Low reading bays are usable from the open concourse. Keep the lift
      // door, northern throat and both comb approaches completely clear.
      box(0,.751,.083,3.17,.57,.362,walnut,true);
      box(0,.78,.44,3.27,.59,.067,bronze);
      for(let n=-1;n<=1;n++)box(n*1.054,.797,.488,1.034,.517,.088,0x78513d);
      box(0,.524,.517,3.18,.132,.535,0x855b42);
      for(const side of [-1,1]){
        box(side*1.61,.717,.51,.04,.51,.22,bronze);
        box(side*1.63,.41,1.55,.075,.15,.69,bronze);
        box(side*1.63,.494,1.587,.059,.048,.61,opal);
      }
      if(i===2||i===11||i===4){
        const p=at(.99,.854);
        K.person(p.x,y+.077,p.z,{sit:true,rotY:p.rotY,shirt:i===4?0x272934:0x685443});
      }
      disk(0,.8,3.76,.088,.027,opal);
    }
  }
}


function transferHall(K,y,finish){
  const {box}=bayFrame(K,0,0,y);
  // Shoulder screens close the narrow wedges behind the station's straight
  // panels, where the survey polygon curves back over the passage.
  for(const side of [-1,1]){
    const x=-45+side*4;
    box(x,201.12,0,.24,4.62,3.04,finish.limestone,true);
    box(x,203.48,0,.4,.29,3.43,finish.reeds);
    box(x,203.48,0,.44,.33,.243,bronze);
    box(x,203.633,.446,.062,.034,2.42,opal);
  }
  box(-45,203.46,2.89,8.44,.28,.54,leaf);
  box(-45,203.533,2.88,8.46,.274,.036,bronze);
  // This trim faces the interior. A second hanging station sign here would
  // overlap the shared J7 directory from the escalator user's line of sight.
  box(-45,203.58,3.43,8.51,.39,.91,finish.reeds);
  box(-45,203.745,3.442,8.43,.09,.03,opal);

  // A pair of supported ceiling beams opens into a circular recessed
  // ceiling over the point where the tactile route turns west.
  for(const [x,z] of [[-50.95,206.62],[-39.05,206.62],[-50.95,217.38],[-39.05,217.38]]){
    const {disk}=bayFrame(K,x,z,y);
    contact(K,bayFrame(K,x,z,y),0,0,1.987,1.94);
    disk(0,0,0,.508,3.61,finish.limestone,20,true);
    disk(0,0,0,.566,.164,blackened,20);
    disk(0,0,.167,.53,.042,gold,20);
    disk(0,0,2.94,.55,.051,gold,20);
    disk(0,0,3,.54,.47,finish.reeds,20);
    disk(0,0,3.465,.66,.096,bronze,20);
    disk(0,0,3.562,.626,.116,opal,20);
    disk(0,0,3.679,.79,.15,bronze,20);
    disk(0,0,3.82,.84,.52,finish.limestone,20);
  }
  for(const x of [-50.95,-39.05]){
    box(x,212,3.9,.69,17.77,.437,finish.limestone);
    for(const dx of [-.264,.264])box(x+dx,212,3.875,.07,17.66,.043,opal);
    box(x,212,3.89,.29,17.66,.033,finish.reeds);
  }
  const {disk}=bayFrame(K,-45,212,y);
  // Inlaid compass ring beneath the lit cassette. The joint is flush, so
  // no extra step or doubled walkable plane competes with the real floor.
  annulus(K,-45,212,y+.012,4.27,4.51,trim,true,56);
  annulus(K,-45,212,y+.012,4.56,4.61,bronze,true,56);
  annulus(K,-45,212,y+.012,4.72,4.83,trim,true,56);
  for(let i=0;i<16;i++){
    const f=bayFrame(K,-45,212,y,i*Math.PI/8);
    f.box(0,4.535,.013,.093,.569,.003,bronze);
  }
  for(const [r,h,t,mat] of [[4.87,3.8,.536,finish.reeds],[4.806,3.794,.048,gold],
    [4.656,3.803,.037,opal],[4.54,3.822,.041,trim],[4.40,3.839,.017,finish.limestone]]){
    if(r>4.8) disk(0,0,h,r,t,mat,48);
    else if(r>4.4) annulus(K,-45,212,y+3.776,r-.084,r,mat,false,48);
    else disk(0,0,3.781,r,.09,mat,48);
  }
  annulus(K,-45,212,y+3.774,4.22,4.39,opal,false,48);
  annulus(K,-45,212,y+3.771,2.08,2.14,bronze,false,48);
  disk(0,0,3.765,1.47,.085,bronze,32);
  disk(0,0,3.697,1.32,.147,opal,32);
  disk(0,0,3.68,.27,.066,gold,24);
  for(let i=0;i<18;i++){
    const f=bayFrame(K,-45,212,y,i*Math.PI/9);
    f.box(0,2.82,3.745,.048,2.775,.049,bronze);
    f.disk(0,3.93,3.726,.101,.055,blackened,8);f.disk(0,3.93,3.71,.078,.016,opal,8);
  }
  const lane=(x,z,d,rot=0)=>{
    const f=bayFrame(K,x,z,y,rot);
    f.box(0,0,3.91,.62,d,.414,finish.reeds);
    for(const side of [-1,1]){
      f.box(side*.29,0,3.855,.075,d+.015,.118,bronze);
      f.box(side*.205,0,3.881,.072,d-.075,.04,opal);
    }
  };
  for(const s of [-1,1]){
    lane(-45+s*2.04,205.22,3.45);
    lane(-55.72,212+s*1.84,8.58,Math.PI/2);
    lane(-56.81+s*1.52,217.34,6.87);
    lane(-35.58+s*1.42,214.8,15.67);
    lane(-46.77+s*3.97,220.45,5.04);
  }
  // The direction is to the viewer’s right when looking south from J7.
  function blade(x,z,rot,w,h,heading,reverse){
    const f=bayFrame(K,x,z,y,rot);
    for(const u of [1,-1])f.box(u*w*.414,0,h+.237,.034,.047,4.319-h-.237,bronze);
    f.box(0,0,h-.264,w,.178,.513,leaf);
    f.box(0,0,h-.278,w+.028,.191,.028,gold);
    f.box(0,0,h+.241,w+.028,.191,.023,bronze);
    for(const [r,title] of [[0,heading],[Math.PI,reverse]])if(title)
      bayFrame(K,x,z,y,rot+r).sign(title,0,.093,h,w-.24,.351);
  }
  blade(-45,211.87,Math.PI,5.23,2.915,'1F  에스컬레이터 · 승강기  →','B1    파미에스테이션 원형관');
  blade(-56.8,211.98,Math.PI/2,3.35,2.91,'←  1F  올라가는 곳','지하철 7호선  ↑');
  blade(-55.45,224.8,-Math.PI/2,2.94,2.837,'1F  파미에스테이션','지하철 7호선  →');
  // Chamfered underbelly and brushed-steel reveal, over the blocking
  // wedge. Follow its actual incline rather than a static advertising box.
  const rise=4.64/10.4,foot=-54.4+.9/rise,head=foot+2.37/rise;
  for(const [z,n] of [[223.441,-1],[226.159,1]]){
    for(let i=0;i<7;i++){
      const a=foot+(head-foot)*i/7,b=a+(head-foot)/7-.015;
      const quad=(xa,xb,ha,hb,mat)=>{
        K.quad(mat,[[xa,y,z],[xb,y,z],[xb,y+hb,z],[xa,y+ha,z]],[0,0,n],
          [[0,0],[1,0],[1,hb],[0,ha]]);
      };
      quad(a,b,(a-foot)*rise,(b-foot)*rise,finish.reeds);
    }
    const f=bayFrame(K,head-1.465,z+n*.026,y,n>0?0:Math.PI);
    f.box(0,0,.272,2.65,.045,.457,bronze);
    f.sign('1F  포비 · 중앙광장',0,.03,.503,2.338,.222);
  }
  // Narrow paired comb trim and tactile warning. Do not add a ceiling
  // beneath the inclined portions of the escalator void.
  for(const z of [224,225.6]){
    box(-54.598,z,.008,.433,1.196,.019,brushed);
    for(let i=0;i<6;i++)box(-54.477-i*.055,z,.027,.009,1.15,.005,blackened);
    for(const side of [-1,1]) box(-54.592,z+side*.569,.033,.339,.026,.009,z===224?0x489668:0xc33c27);
  }
  for(const [x,z,r] of [[-48.96,209.7,1.08],[-55.46,219.7,-1.61],[-37.74,217,-1.94],
     [-46.72,215.11,.11],[-57.48,215.59,-1.47],[-50.68,221.3,1.84]])
    K.person(x,y,z,{rotY:r});
  for(const [x,z] of [[-45,211.78],[-56.62,212.43],[-55.39,223.34],[-36.62,216.59]])
    K.streetLight?.(x,y+3.57,z,.45);
}

export function liftCladding(K,lift,ys,finish) {
  for(let i=0;i<ys.length;i++){
    const base=ys[i],h=(ys[i+1]??(base+2.94))-base-.3;
    const {box,sign}=bayFrame(K,lift.x,lift.z,base,Math.PI/2);
    // Open central 1.2 m retained, control plate and floor indicator belong
    // to K.elevator. Wrap only the rear, jambs and the upper blind spandrel.
    box(0,-1.097,0,2.19,.067,h,finish.limestone);
    for(const s of [-1,1]){
      box(1.099*s,0,0,.067,2.25,h,finish.reeds);
      box(1.063*s,1.13,0,.158,.168,h,bronze);
      box(1.084*s,1.218,.19,.021,.017,2.332,opal);
      box(1.097*s,0,.15,.118,2.48,.073,gold);
      box(1.094*s,0,h-.137,.114,2.425,.068,bronze);
    }
    box(0,1.11,2.607,2.218,.148,h-2.607,leaf);
    box(0,1.19,2.577,2.244,.167,.033,gold);
    if(h>3.31){
      sign('엘리베이터',0,1.204,2.956,1.76,.229);
      box(0,1.127,3.24,2.246,.155,h-3.24,finish.limestone);
    }
  }
}

export function buildTransfer(K,{round,y,finish}){
  guide(K,y);
  wallArcade(K,round,y,finish);
  transferHall(K,y,finish);
}


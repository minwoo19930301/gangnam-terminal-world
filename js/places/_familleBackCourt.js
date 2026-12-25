import {bayFrame,bronze,gold,brushed,walnut,opal,contact,finishes,galleryGlazing} from './_familleCraft.js';
import {aisleCard,dishWindow} from './_familleRearTables.js';
import {crossing} from './_familleSubway.js';

const pi=Math.PI,side=[-1,1],cream=0xefe6d4;
const iron={color:0x352f29,gloss:.34},black={color:0x262925,gloss:.27};
const tan=0xdbc5a6,white={tex:'emit',color:0xfffaec},light={tex:'emit',color:0xffedc9};
const trim={color:0xa18458,gloss:.51},band={tex:'darkstone',color:0x685b49,gloss:.224};
const green=0x29463c,plaster=0xf4eee1;
const metal={color:0x706655,gloss:.449};
const wallBrick='famille-buff';

// Local +u heads into the Honam wing. The rear street has the left-handed
// plan used by famille.js. Furniture and lights share a right-handed frame.
export function backCourtKit(K,ctx){
  const {P,R,rect}=ctx;
  const N=R+pi,S=R,E=R+pi/2,W=R-pi/2;
  const frame=(u,v,rot=S,h=0)=>bayFrame(K,...P(u,v),h,rot);
  const detail=(name,lo,a,hi,b,draw,visualOnly=false)=>{
    K.detail({name,floor:'1F',y0:0,y1:3.851,poly:rect(lo,a,hi,b),visualOnly},draw);
  };
  const client=(u,v,rot,shirt,outfit,sit=false)=>{
    const [x,z]=P(u,v);
    K.person(x,.019,z,{rotY:rot,shirt,pants:0x373636,outfit,sit});
  };
  return {...ctx,K,N,S,E,W,frame,detail,client,glass:galleryGlazing(K),...finishes(K)};
}

// Fitted only to the three public paths. Each bay has a continuous vaulted
// reveal, a return to the roof, centre diffusers, metal mullions and vents.
// No solid ceiling slab or transparent sheet is repeated by this trim.
function corridorRoof(k,f,length,width){
  const {K,rod}=k;
  const n=Math.ceil(length/4.822),step=length/n,r=width/2-.076;
  const t=f.at(0).rotY;
  const count=12;
  const crown=a=>3.296+.372*Math.sin(a);
  const point=(a,h,v)=>f.xyz(-r*Math.cos(a),v,crown(a)+h);
  const strip=(i,v,end,d,material)=>{
    const a=pi*i/count,b=pi*(i+1)/count;
    const span=r*(Math.cos(a)-Math.cos(b)),dy=crown(b)-crown(a);
    const len=Math.hypot(span,dy);
    const N=[dy*Math.cos(t)/len,-span/len,-dy*Math.sin(t)/len];
    K.quad(material,[point(a,d,v),point(b,d,v),point(b,d,end),point(a,d,end)],N);
  };
  for(let i=0;i<count;i++){
    const idx=Math.min(i,count-1-i);
    strip(i,-length/2,length/2,0,idx>3?white:idx===1?light:plaster);
  }
  for(const m of side){
    f.box(m*(r+.022),0,3.198,.139,length,.519,tan);
    f.box(m*(r-.009),0,3.195,.199,length,.066,bronze);
    f.box(m*(r-.032),0,3.246,.204,length,.057,cream);
    f.box(m*(r-.118),0,3.266,.056,length,.042,opal);
  }
  for(const i of [2,4,6,8,10]){
    const a=pi*i/count;
    f.box(-r*Math.cos(a),0,crown(a)-.024,.032,length,.029,i===6?iron:trim);
  }
  for(let j=0;j<=n*3;j++){
    const v=-length/2+j*step/3;
    if(j%3){
      for(let i=4;i<8;i++){
        rod(point(pi*i/count,-.018,v),point(pi*(i+1)/count,-.018,v),.026,metal);
      }
      continue;
    }
    for(let i=0;i<count;i++){
      strip(i,v-.067,v+.067,-.053,cream);
      for(const m of side){
        const z=v+m*.067,ja=pi*i/count,jb=pi*(i+1)/count;
        K.quad(tan,[point(ja,0,z),point(jb,0,z),point(jb,-.053,z),point(ja,-.053,z)],
          [Math.sin(t)*m,0,Math.cos(t)*m]);
      }
    }
  }
}

// Slatted screens and the carved light boxes take cues from the sign
// grid in the hall photograph. Each screen is anchored to a solid wall.
function tenantWall(k,f,rows,w){
  const total=rows[0].length;
  const pitch=(w-.32)/total,high=Math.min(.486,pitch*.684);
  const h=high*rows.length;
  f.box(0,0,.586,w,.139,h+.784,bronze);
  f.box(0,.073,.63,w-.066,.079,h+.699,wallBrick);
  f.box(0,.142,.594,w+.11,.198,.086,cream);
  f.box(0,.154,1.035+h,w-.088,.082,.234,iron);
  f.sign('파미에스테이션   |   1층',0,.202,1.153+h,w-.329,.147,'#f7f1e4');
  f.box(0,.144,1.326+h,w+.149,.206,.066,trim);
  f.box(0,.242,1.294+h,w-.126,.071,.039,light);
  for(let j=0;j<rows.length;j++)for(let i=0;i<total;i++){
    const x=(i-(total-1)/2)*pitch,y=.817+(rows.length-1-j)*high;
    const [name,brand]=rows[j][i];
    f.box(x,.131,y-.056,pitch-.052,.106,high-.056,black);
    f.box(x,.201,y-.043,pitch-.079,.064,high-.084,cream);
    f.box(x,.242,y-.018,pitch-.138,.028,.024,brand);
    const fg=['#52402f','#475449','#805343','#593b39'][(i+j*2)%4];
    f.sign(name,x,.246,y+high*.355,pitch-.125,Math.min(high*.27,.122),fg,{pxPerM:362,bold:false});
  }
}

function directory(k,u,v,rot,width){
  tenantWall(k,k.frame(u,v,rot),[
    [['자주',0x563e36],['아그라',0x88503a],['이마트24',0xe5ae3b],['M플라워샵',0x7d5440]],
    [['갓덴스시',0xa2372c],['달가마',0xa2674a],['와필레',0x59b0b9],['오장동 함흥냉면',0x80282c]],
    [['크리스피프레시',0x67854e],['청담미역',0x456a63],['마르르',0x912f28],['한우리',0x58352d]]
  ],width);
}

function wallLight(k,f,x,h=2.32){
  const {rod}=k;
  f.box(x,.031,h-.289,.162,.151,.473,iron);
  f.box(x,.113,h-.231,.118,.084,.321,gold);
  const p=a=>f.xyz(x,.272+.212*Math.cos(a),h+.098+.224*Math.sin(a));
  for(let i=0;i<8;i++)rod(p(i*pi/8),p((i+1)*pi/8),.025,iron);
  const v=.484;
  f.disk(x,v,h-.083,.029,.209,black);
  f.disk(x,v,h-.139,.108,.066,bronze,12);
  f.disk(x,v,h-.163,.16,.046,iron,12);
  f.disk(x,v,h-.388,.11,.239,opal,12);
  f.disk(x,v,h-.415,.135,.043,iron,12);
  for(const n of side)for(const m of side)f.box(x+n*.08,v+m*.079,h-.389,.016,.018,.236,iron);
}

function directional(k,u,v,rot,w,front,back,base=2.744,colour=green){
  const f=k.frame(u,v,rot),h=.411;
  f.box(0,0,base,w,.141,h,iron);
  for(const m of side){
    f.box(0,m*.073,base+.035,w-.054,.026,h-.065,colour);
    f.box(0,m*.092,base+.026,w-.02,.021,.019,gold);
    f.box(m*w*.378,0,base+h,.029,.035,3.689-base-h,black);
    f.box(m*w*.378,0,base+h-.022,.141,.101,.062,bronze);
  }
  f.sign(front,0,.101,base+.208,w-.147,.206,'#fff7e8',{pxPerM:198});
  k.frame(u,v,rot+pi).sign(back,0,.101,base+.208,w-.147,.206,'#fff7e8',{pxPerM:198});
}

function marker(k,f,w,text,base=2.196,colour=green){
  f.box(0,.055,base,w,.158,.521,bronze);
  f.box(0,.148,base+.023,w-.062,.091,.482,colour);
  f.box(0,.176,base+.025,w-.052,.078,.021,trim);
  f.box(0,.087,base+.523,w+.13,.233,.051,gold);
  f.box(0,.203,base+.494,w-.077,.054,.032,light);
  f.sign(text,0,.203,base+.264,w-.243,.22,'#fff5da');
}

function seat(k,f,w,shade,seated=false){
  const {K}=k;
  const seats=Math.floor(w/.553),pitch=w/seats;
  contact(K,f,0,.077,w*1.443,1.506,.023);
  f.box(0,0,.109,w-.186,.301,.264,bronze,true);
  f.box(0,.052,.338,w,.541,.094,walnut);
  f.box(0,-.164,.421,w,.137,.536,walnut,true);
  f.box(0,-.154,.941,w+.024,.191,.038,trim);
  for(const m of side){
    f.box(m*(w/2-.043),0,.096,.073,.601,.47,bronze);
    f.box(m*(w/2-.043),.029,.556,.087,.617,.049,trim);
  }
  for(let j=0;j<seats;j++){
    const x=pitch*(j-(seats-1)/2);
    f.box(x,.014,.427,pitch-.034,.562,.082,shade);
    f.box(x,-.069,.504,pitch-.034,.106,.421,shade);
  }
  if(seated){
    const p=f.at(-pitch*.5,.115);
    K.person(p.x,.022,p.z,{rotY:p.rotY,shirt:0x626457,pants:0x37403a,sit:true,outfit:'cardigan'});
  }
}

function doorway(k,u,v,rot,w,front,back,exterior=false){
  const f=k.frame(u,v,rot);
  const high=exterior?2.804:2.848;
  for(const n of side){
    const x=n*(w/2+.042);
    f.box(x,0,.006,.142,.279,high+.18,k.limestone);
    f.box(x,0,.004,.184,.362,.22,bronze);
    f.box(x,0,.233,.157,.337,.041,gold);
    f.box(x,.119,.276,.092,.154,high-.303,iron);
    f.box(x,.207,.379,.046,.041,high-.612,opal);
    if(exterior)f.box(x,-.135,.267,.093,.146,high-.404,iron);
    for(const y of [high-.117,high+.428]){
      f.box(x,0,y,.194,.386,.093,trim);
      f.box(x,0,y+.09,.201,.411,.033,gold);
    }
    f.box(x,0,high+.502,.226,.457,3.674-high-.506,k.limestone);
  }
  f.box(0,0,high,w+.098,.313,.556,iron);
  f.box(0,0,high-.024,w+.208,.392,.049,bronze);
  f.box(0,0,high-.043,w-.173,.116,.028,white);
  f.box(0,0,high+.504,w+.222,.384,.066,trim);
  f.box(0,0,high+.568,w+.225,.406,.035,gold);
  f.box(0,0,high+.599,w+.182,.242,3.69-high-.596,k.reeds);
  for(const [face,msg] of [[f,front],[k.frame(u,v,rot+pi),back]]){
    face.box(0,.153,high+.068,w-.083,.075,.393,exterior?0x353c37:green);
    face.box(0,.201,high+.071,w-.102,.039,.016,gold);
    face.sign(msg,0,.205,high+.259,w-.293,.204,'#fff4d5',{pxPerM:166});
  }
}

function screen(k,u,v,rot,w,brand){
  const f=k.frame(u,v,rot);
  f.box(0,0,.153,w,.175,2.755,k.reeds);
  f.box(0,.114,.219,w-.115,.157,2.636,bronze);
  f.box(0,.226,.269,w-.208,.157,2.527,k.limestone);
  for(const m of side){
    f.box(m*(w/2-.104),.168,.144,.082,.351,2.813,trim);
    f.box(m*(w/2-.102),.339,.327,.047,.067,2.473,opal);
  }
  f.box(0,.226,.131,w+.083,.411,.094,bronze);
  f.box(0,.179,2.936,w+.031,.385,.101,trim);
  f.box(0,.356,2.874,w-.14,.114,.074,opal);
  for(let i=-2;i<=2;i++){
    const x=i*.356;
    f.box(x,.329,.639,.284,.057,1.736,cream);
    f.box(x,.389,.746,.092,.07,1.366,i%2?bronze:trim);
    f.box(x,.403,.79,.054,.081,1.216,i%2?opal:cream);
  }
  f.box(0,.448,1.28,w-.398,.127,.467,green);
  f.sign(brand,0,.524,1.507,w-.518,.216);
  contact(k.K,f,0,0,w*1.43,1.591,.024);
}

function northTurn(k){
  const {N,S,E,W,B,frame,detail,client}=k;
  corridorRoof(k,frame(-2.5,1.947,W),12.972,2.79);
  corridorRoof(k,frame(-2.711,11.687,S),16.574,3.199);
  doorway(k,-8.947,1.946,W,2.699,'나가는 곳   ↑','파미에스테이션',true);
  doorway(k,-8.946,21.856,W,2.699,'나가는 곳   ↑','파미에스테이션',true);
  directional(k,-2.703,6.899,N,2.966,'↑  편의점   ·   지하철 7호선','나가는 곳   ↑',2.588);
  directional(k,-2.691,14.031,N,2.948,'↑  꽃집    하우스 오브 신세계  ↗','↑  화장실   ·   나가는 곳',2.686);
  for(const m of side){
    B(-2.461,1.945+m*1.191,.013,12.728,.095,.016,band);
    B(-2.696+m*1.317,11.641,.013,.082,16.631,.016,band);
    B(-2.696+m*1.248,11.643,.013,.023,16.633,.016,gold);
  }
  // The two short banks of glazing sit on the real retaining wall.
  for(const u of [-8.924,-5.74,-2.493,.75,3.938]){
    B(u,.594,.038,.226,.277,3.594,iron);
    B(u,.747,.149,.094,.062,3.302,trim);
  }
  for(const y of [.057,1.235,1.401]){
    B(-2.5,.658,y,12.952,.186,.088,bronze);
  }
  B(-2.5,.719,1.443,12.994,.237,.087,k.limestone);
  B(-2.5,.786,1.369,12.851,.078,.053,opal);
  detail('파미에 후면 · 약도와 소형 현판',-8.61,.764,3.32,17.676,()=>{
    directory(k,-6.525,3.182,N,3.738);
    for(const [lo,hi] of [[-.87,3.46],[-8.41,-4.68]]){
      const f=frame((lo+hi)/2,3.185,N),w=hi-lo;
      f.box(0,.077,.045,w,.115,.154,bronze);
      f.box(0,.084,2.891,w,.137,.059,gold);
      f.box(0,.034,3.01,w,.271,.237,k.reeds);
    }
    screen(k,1.199,3.104,N,2.47,'파미에스테이션');
    const f=frame(-1.134,10.378,E);
    // Black timber clerestory and buff brick return on the back of Agra.
    for(const h of [.032,2.942])f.box(0,.068,h,13.921,.161,.113,bronze);
    f.box(0,.055,3.086,13.959,.123,.207,k.reeds);
    f.box(0,.121,3.083,13.908,.041,.035,light);
    for(const x of [-6.646,-3.288,.023,3.413,6.733]){
      f.box(x,.082,0,.221,.194,3.146,wallBrick);
      f.box(x,.112,.039,.274,.239,.193,tan);
      f.box(x,.122,2.758,.289,.288,.121,cream);
      f.box(x,.121,2.858,.347,.299,.074,gold);
      wallLight(k,f,x);
    }
    for(const [i,j]of [5.286,8.732,12.08,15.322].entries()){
      const q=frame(-1.167,j,E);
      aisleCard(k,q,i);
    }
    client(-3.844,13.543,E+.275,0x543e3e,'suit');
    client(-1.702,8.875,S+.172,0x9d8464,'blouse');
  });
}

function arcadeFloor(k){
  const {B,frame,N,E,S,W}=k;
  corridorRoof(k,frame(29.024,21.851,W),75.99,3.494);
  // The bridge and the two short shop crossings run perpendicular to
  // the return street. A different rhythm marks the direct station path.
  for(const [u,v,w,d] of [[51.2,15.73,4.961,8.31],[64.22,15.734,5.341,8.305],
    [34.021,13.073,2.71,2.941],[23.304,13.071,2.535,2.934]]){
    corridorRoof(k,frame(u,v,S),d,w);
    for(const m of side){
      B(u+(w/2-.169)*m,v,.012,.054,d,.016,band);
      B(u+(w/2-.23)*m,v,.012,.015,d,.016,gold);
    }
  }
  for(const v of [20.334,23.312]){
    const d=v<21?1:-1;
    B(29.012,v,.012,75.978,.067,.015,band);
    B(29.012,v+d*.071,.014,75.978,.031,.017,trim);
  }
  for(const u of [-4.42,4.295,9.842,14.33,21.649,23.761,31.4,38.82,46.372,53.71,61.463]){
    B(u,21.84,.01,.127,2.951,.013,band);
    for(const m of side)B(u+m*.097,21.855,.014,.028,2.878,.014,gold);
  }
  for(const [u,w]of[[7,4.65],[17.9,6.5]]){
    doorway(k,u,19.869,N,w,u===7?'이마트24   ·   센트럴연세치과   ·   화장실':'←  편의점 · 화장실       지하철 7호선   →','↑   하우스 오브 신세계');
  }
  doorway(k,22,16.7,E,3.299,'지하철 7호선   ↓','파미에스테이션');
  directional(k,2.218,18.893,W,1.866,'편의점  ·  화장실','하우스 오브 신세계',2.761);
  for(let i=0;i<4;i++){
    const w=4.31,u=22.24+w*(i+.5);
    B(u,17.206,3.355,w,4.719,.314,cream);
    for(const v of [15.482,17.288,19.06]){
      B(u,v,3.289,w-.143,.667,.074,iron);
      B(u,v,3.278,w-.181,.618,.061,white);
      for(let j=.96;j<w-.13;j+=.974)B(u-w/2+j,v,3.245,.037,.634,.073,bronze);
    }
  }
}

function bridgeFinish(k){
  const {frame,detail,client,N,S,B}=k;
  const bridge=(crossing[0]+crossing[1])*.5;
  for(const [u,title,back] of [
    [23.3,'↑  7호선 · 하우스 오브 신세계','←  꽃집  ·  편의점'],
    [bridge,'↑  갓덴스시  ·  달가마','←  크리스피프레시   마르르  →'],
    [51.2,'↑  와라쿠샤샤 · 오장동 함흥냉면','←  미앤미의원    한우리  →'],
    [64.2,'호남선 터미널   ↑','←  식당가  ·  편의점  ·  7호선'],
  ])directional(k,u,19.77,S,2.624,title,back,2.732,u===23.3?0x596336:green);
  directional(k,23.323,14.481,N,2.415,'7호선 타는 곳  ↗','↑  식당가',2.752,0x626c30);
  doorway(k,bridge,14.6,N,crossing[1]-crossing[0],'↑  청담미역 · 마르르','↑  파미에스테이션');
  for(const u of [23.335,34.024]){
    const w=u<24?2.356:2.679;
    const f=frame(u,11.703,N);
    f.box(0,0,3.131,w,.287,.488,iron);
    f.box(0,.128,3.148,w-.041,.132,.444,k.reeds);
    f.box(0,.187,3.123,w+.021,.166,.066,trim);
    f.box(0,.197,3.098,w-.241,.111,.033,light);
    const inner=frame(u,11.629,S);
    inner.box(0,.249,3.166,w-.039,.133,.414,green);
    inner.sign('파미에스테이션',0,.329,3.39,w-.163,.174);
    for(const m of side){
      f.box(w*.5*m,0,3.074,.138,.414,.645,cream);
      f.box(w*.5*m,.183,3.172,.183,.117,.072,trim);
    }
  }
  detail('파미에 후면 · 지하 연결 다리 옆 벽',22.491,11.5,39.705,19.955,()=>{
    // Draw a deep spandrel and slotted fanlight above the stair head,
    // washing the once unbroken wall behind the landing.
    const f=frame(39.412,16.896,k.E);
    f.box(0,0,1.254,4.559,.173,1.769,k.reeds);
    f.box(0,.107,1.382,4.411,.096,1.533,bronze);
    f.box(0,.181,1.432,4.315,.083,1.421,iron);
    for(let j=-8;j<=8;j++){
      const x=j*.249;
      f.box(x,.207,1.527,.209,.052,1.231,j%3===0?0x6b6557:0x514b43);
      f.box(x+.094,.258,1.531,.037,.088,1.222,brushed);
    }
    for(const h of [1.425,2.847])f.box(0,.239,h,4.45,.157,.085,gold);
    f.box(0,.247,2.932,4.537,.241,.085,light);
    f.box(0,.267,1.823,3.163,.173,.72,green);
    f.sign('고속터미널역  ·  7호선',0,.377,2.194,2.934,.252);
    // Entrance bay between the stair and the public counter.
    const g=frame(37.481,14.818,S);
    marker(k,g,3.716,'파미에스테이션   1층',1.884,0x49372d);
    for(const x of [-1.883,1.883])wallLight(k,g,x,2.742);
    const screen=frame(28.606,14.714,S);
    screen.box(0,0,1.283,7.592,.078,1.675,bronze);
    screen.box(0,.048,1.33,7.474,.082,1.565,iron);
    for(const j of [-1,0,1]){
      const x=j*2.463;
      screen.box(x,.093,1.388,2.333,.067,1.467,k.reeds);
      for(let t=-6;t<=6;t++)screen.box(x+t*.173,.131,1.462,.076,.047,1.313,metal);
      for(const h of [1.498,2.623])screen.box(x,.155,h,2.27,.052,.051,brushed);
    }
    screen.box(0,.099,2.934,7.518,.18,.087,trim);
    screen.box(0,.145,2.892,7.433,.08,.046,light);
    const side=frame(28.606,14.414,N);
    side.box(0,.077,.489,7.677,.137,2.551,k.reeds);
    side.box(0,.167,.674,7.462,.115,2.192,bronze);
    side.box(0,.263,1.085,7.212,.116,1.624,cream);
    for(const [j,label] of ['호남선 터미널','파미에스테이션','하우스 오브 신세계'].entries()){
      const x=2.352*(j-1);
      side.box(x,.344,1.324,2.196,.087,1.024,j===1?green:0x7b533e);
      side.box(x,.423,1.451,1.882,.042,.033,trim);
      side.sign(label,x,.403,1.911,1.928,.208);
    }
    for(const h of [1.035,2.691])side.box(0,.34,h,7.26,.135,.06,gold);
    side.box(0,.279,2.891,7.759,.207,.071,light);
    for(const u of [26.475,30.447]){
      seat(k,frame(u,14.018,N),3.391,0x556957,u>28);
      for(const a of [-1,0,1]){
        const q=frame(u+a,13.185,N);
        q.disk(0,0,.011,.231,.055,iron,16);
        q.disk(0,0,.059,.054,.617,bronze,12,true);
        q.disk(0,0,.655,.357,.069,walnut,18);
        q.disk(0,0,.706,.369,.044,trim,18);
        q.disk(0,0,.748,.358,.035,k.limestone,18);
        if((a===0&&u>28)||(a===1&&u<28)){
          q.disk(0,0,.785,.091,.034,cream);
          q.disk(0,0,.816,.072,.146,0x765345,14);
          q.disk(0,0,.96,.083,.032,white,14);
        }
        q.disk(0,0,2.592,.13,.044,black);
        q.disk(0,0,2.595,.052,.906,bronze,10);
        q.disk(0,0,2.521,.176,.085,iron,16);
        q.disk(0,0,2.48,.146,.043,light,16);
      }
      B(u,12.993,3.47,3.537,.972,.173,bronze);
      for(let j=0;j<8;j++)B(u,12.592+.115*j,3.396,3.45,.077,.083,k.reeds);
    }
    client(22.9,13.338,k.W+.46,0x775448,'knit');
  });
}

// A low stone and bronze panel around the existing end walls. The
// shallow oval pattern borrows its spacing from the rail at the bridge.
function lowerFrame(k,f,width,style){
  f.box(0,.029,.078,width,.184,.159,bronze);
  f.box(0,.062,.219,width-.052,.161,1.136,k.reeds);
  f.box(0,.098,1.334,width,.203,.064,gold);
  f.box(0,.123,1.4,width+.054,.238,.049,k.limestone);
  f.box(0,.189,1.296,width-.134,.076,.048,opal);
  const n=9,step=(width-.23)/n;
  for(let i=0;i<n;i++){
    const x=(i-4)*step;
    f.box(x,.132,.378,step-.036,.081,.782,style?0x5b6754:0x544338);
    const point=a=>f.xyz(x+.176*Math.sin(a),.184,.769+.315*Math.cos(a));
    for(let j=0;j<16;j++)k.rod(point(j*pi/8),point((j+1)*pi/8),.022,trim);
    f.box(x,.172,.687,.059,.053,.165,cream);
    f.box(x,.204,.738,.152,.036,.058,tan);
  }
}

function returnStreet(k){
  const {frame,detail,N,S,W,E,client}=k;
  detail('파미에 후면 · 동쪽 벽돌 회랑',-8.892,20.114,17.489,23.694,()=>{
    lowerFrame(k,frame(-1.623,23.518,N),4.003,true);
    marker(k,frame(-1.532,23.518,N),4.927,'←  나가는 곳    |    하우스 오브 신세계  →');
    for(const [u,w] of [[1.373,2.727],[7.157,3.023],[14.653,3.268]])
      seat(k,frame(u,23.363,N),w,0x4a675a,u===7.157);
    directory(k,10.889,23.461,N,3.738);
    screen(k,-6.429,23.519,N,3.349,'파미에스테이션');
    for(const u of [-3.991,3.637,8.789,13.042,16.997]){
      const f=frame(u,23.496,N);
      f.box(0,.014,.011,.342,.207,3.361,wallBrick);
      f.box(0,.079,.055,.382,.277,.239,cream);
      f.box(0,.111,2.891,.443,.331,.14,tan);
      f.box(0,.13,3.014,.497,.343,.092,gold);
      wallLight(k,f,0,2.573);
    }
    client(15.12,22.911,E-.19,0xa06e51,'shirt');
    client(-4.302,20.69,S-.344,0x3f4e4d,'blouse');
    client(11.697,22.742,S+.614,0x51586e,'suit');
    client(6.211,20.716,W-.344,0x76534b,'knit');
    // Short return fitted between both hall doorways.
    const p=frame(11.868,20.163,S);
    p.box(0,.061,.091,4.428,.131,.163,bronze);
    p.box(0,.063,2.764,4.613,.144,.094,gold);
    p.box(0,.141,2.692,4.444,.095,.071,light);
    for(const m of side)wallLight(k,p,m*1.982,2.346);
    tenantWall(k,p,[
      [['포비',0x8a6546],['M플라워샵',0x855a59],['아그라',0x96553f]],
      [['미앤미의원',0x513949],['센트럴연세치과',0x3d625f],['이마트24',0xcea149]]
    ],3.142);
  });
  detail('파미에 후면 · 서쪽 회랑과 식당 연결부',46.256,20.166,66.65,23.671,()=>{
    for(const [u,label]of[[51.188,'←  지하철 7호선  ·  이마트24  ·  화장실'],
      [64.167,'←  한우리  ·  마르르  ·  청담미역  ·  크리스피프레시']])
    {
      const f=frame(u,23.499,N);
      lowerFrame(k,f,4.675,u<60);
      marker(k,f,4.855,label,2.284);
    }
    for(const [u,w]of[[47.729,2.441],[54.826,2.487],[60.661,2.413]])
      seat(k,frame(u,23.352,N),w,0x72624c,u===60.661);
    const f=frame(57.705,23.452,N);
    f.box(0,.043,.526,2.243,.177,2.343,iron);
    f.box(0,.142,.59,2.104,.103,2.212,trim);
    f.box(0,.204,.629,2.008,.077,2.143,cream);
    f.face('famille-ebt-menu',0,.256,1.013,1.903,1.298);
    f.box(0,.259,.719,1.911,.06,.239,0x773c2f);
    f.sign('이비티 피자   2층',0,.313,.833,1.754,.138);
    f.box(0,.161,2.829,2.354,.254,.071,bronze);
    f.box(0,.301,2.76,2.193,.079,.069,opal);
    for(const u of [46.443,48.489,53.922,56.365,59.133,61.49,66.786]){
      const p=frame(u,23.51,N);
      p.box(0,.001,.073,.293,.171,3.143,wallBrick);
      p.box(0,.062,.073,.333,.239,.217,cream);
      p.box(0,.081,2.954,.381,.241,.179,trim);
      wallLight(k,p,0,2.161);
    }
    client(48.623,20.658,N+.082,0x557385,'suit');
    client(62.029,20.774,W+.311,0x787f75,'cardigan');
  });
  detail('파미에 후면 · 한우리 양옆 회랑',48.563,11.528,66.927,23.539,()=>{
    for(const [u,rot]of[[48.724,W],[53.69,E],[61.456,W],[66.871,E]]){
      const f=frame(u,15.716,rot);
      f.box(0,.014,.022,8.071,.153,.188,bronze);
      f.box(0,.013,3.098,8.072,.174,.126,k.limestone);
      for(const p of [-3.21,3.223])wallLight(k,f,p,2.396);
    }
    dishWindow(k,frame(48.721,15.826,W),3.653,'오장동 함흥냉면',6);
    directory(k,53.641,15.784,E,4.513);
    dishWindow(k,frame(61.47,15.815,W),3.634,'한우리',4);
    directory(k,66.83,15.843,E,4.534);
    client(49.569,14.08,E-.399,0x6a625a,'shirt');
    client(66.037,16.644,W+.316,0x806156,'cardigan');
    // Frame both ends against the lateral brick wall. Keep interior
    // threshold sight lines open to the entire width of the shopfront.
    marker(k,frame(66.845,21.841,E),2.917,'파미에스테이션   1층',1.258);
  });
}

export function finishBackCourt(k){
  northTurn(k);
  arcadeFloor(k);
  bridgeFinish(k);
  returnStreet(k);
}

import {
  bayFrame, brickArch, bronze, gold, blackened, brushed, walnut, opal,
  contact, finishes, galleryGlazing, leafSpray
} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';

const sides=[-1,1],cream=0xece3d3;
const iron={color:0x242621,gloss:.33},trim={color:0xaf8e52,gloss:.51};
const stone={tex:'darkstone',color:0x36322d,gloss:.43};
const ink=0x242724;

// Architectural opening in the terminal perimeter (JF2). This is the only
// fragment of the east gallery in Central City's wall coordinate system.
export function galleryJunction(K,a,b,opening,thick,base,ceiling){
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
  const dist=(opening[0]-a[0])*dx+(opening[1]-a[1])*dz;
  const x=a[0]+dist*dx-dz*thick*.5,z=a[1]+dist*dz+dx*thick*.5;
  const f=bayFrame(K,x,z,base,Math.atan2(dz,-dx));
  const top=ceiling-base;
  brickArch(K,f,{span:5.8,spring:3.61,crown:5.495,top:top-.103,depth:.71,
    pier:.484,rim:.237,brick:'ccFamBuffBrick',ashlar:true,solid:false});
  for(const side of sides){
    const p=side*3.15;
    f.box(p,0,0,.563,.871,.401,cream);
    f.box(p,0,.383,.59,.896,.066,0xd9c7ab);
    f.box(p,0,3.417,.58,.854,.17,0xe3d3b8);
    f.box(p,0,3.534,.62,.89,.088,cream);
    for(const face of sides){
      f.box(p,.365*face,1.429,.207,.153,1.161,iron);
      f.box(p,.459*face,1.579,.132,.148,.841,opal);
      f.box(p,.502*face,1.539,.197,.168,.071,trim);
      f.box(p,.502*face,2.379,.197,.168,.072,trim);
      for(const sign of sides)f.box(p+sign*.073,.546*face,1.611,.017,.04,.777,trim);
    }
  }
  for(const face of sides){
    f.box(0,face*.379,5.811,6.794,.101,.072,cream);
    f.box(0,face*.349,5.734,6.756,.064,.033,0xd7bc88);
  }
}

// JF1. Retain the four-metre stair sight line between the folded leaves.
// The grille belongs to the reveal, not to the glazed or lift equipment
// inside the House lobby. Silver lettering sits below the first cornice.
export function houseFront(K,{P,R,rect,B,rod}){
  const f=bayFrame(K,...P(10.15,0),0,R),{box,face,sign}=f;
  const glass=galleryGlazing(K),{reeds,limestone}=finishes(K);
  for(const s of sides){
    const mid=3.046*s;
    box(mid,-.069,0,2,.057,4.235,glass,true);
    box(mid,.041,0,2.022,.307,.232,stone);
    box(mid,.074,.209,2.05,.341,.044,bronze);
    box(mid,.031,3.489,2.09,.251,.724,ink);
    for(const x of [2.057,4.022]){
      box(s*x,.059,0,.132,.368,4.338,bronze);
      box(s*x,.248,.168,.066,.025,3.936,gold);
    }
    // The push bars and pivots sit entirely outboard of the clear passage.
    box(s*2.112,-.384,0,.086,.879,3.542,ink);
    box(s*2.056,-.434,.207,.035,.664,3.251,glass);
    box(s*2.001,-.585,.55,.036,.048,1.231,gold);
    for(const y of [.618,1.718])box(s*2.044,-.589,y,.103,.045,.027,trim);
  }
  box(0,.043,4.167,8.335,.476,.216,bronze);
  box(0,.19,4.35,8.45,.552,.096,gold);
  box(0,.024,3.49,4.064,.224,.687,ink);
  box(0,.143,3.477,8.078,.267,.045,trim);
  sign('하우스 오브 신세계',0,.171,3.839,3.38,.265,'#ece4d6',{bold:false,pxPerM:204});
  // Behind the fascia the upper brick moulding is visible from the stairs.
  box(0,-.208,3.484,4.039,.089,.777,blackened);
  const back=bayFrame(K,...P(10.15,-.259),0,R+Math.PI);
  back.sign('파미에스테이션',0,.017,3.834,2.59,.27,'#f9f0d6');
  // A shallow threshold laid into the hall tile. Keep the collision surface
  // below it perfectly level all the way to the wine stair.
  box(0,.736,.007,4.132,1.485,.012,stone);
  box(0,1.489,.017,4.142,.027,.009,trim);
  // This upper cartouche spans both piers; the edges return into the masonry.
  box(0,.126,4.468,8.148,.091,1.19,stone);
  box(0,.183,4.56,7.97,.058,.996,0x292b2a);
  sign('HOUSE OF SHINSEGAE',0,.237,5.065,6.347,.492,'#e2e2dc',
    {bold:false,pxPerM:197,font:'Georgia, serif'});
  for(const y of [4.526,5.548])box(0,.215,y,8.11,.026,.024,brushed);
  const q=bayFrame(K,...P(18.3,0),0,R);
  // #266 and #275 show a dark brass shop with a blue medallion between
  // this opening and Wafille. The tenant remains deliberately unlabelled.
  q.box(0,-.004,0,6.1,.186,3.94,ink,true);
  q.box(0,.186,0,6.127,.237,.361,stone);
  q.box(0,.216,3.357,6.1,.199,.465,blackened);
  for(const s of sides)q.box(s*2.948,.167,.161,.203,.368,3.739,reeds);
  K.detail({name:'하우스 오브 신세계 · 황동문과 격자 점포',floor:'1F',
    y0:0,y1:5.7,poly:rect(5.76,-1.19,21.46,1.66),visualOnly:true},()=>{
    for(const s of sides){
      const mid=3.046*s;
      for(let i=-3;i<=3;i++)box(mid+.278*i,.167,.23,.033,.057,3.25,trim);
      for(let i=0;i<9;i++){
        const y=.36+i*.364;
        box(mid,.171,y,1.897,.079,.031,gold);
        box(mid,.221,y,.076,.018,.074,bronze);
      }
      // Cased opal lights can also be seen obliquely through the open door.
      box(mid,.302,1.729,.326,.187,.863,iron);
      box(mid,.417,1.815,.188,.154,.717,opal);
      for(const y of [1.784,2.454])box(mid,.402,y,.319,.258,.084,gold);
      box(mid,.493,1.808,.025,.042,.682,bronze);
      box(s*4.102,.134,0,.144,.46,4.329,limestone);
      for(let i=0;i<4;i++)box(s*4.092,.399,.95*i+.36,.144,.027,.023,brushed);
    }
    for(let i=-1;i<=1;i++){
      const p=i*1.834;
      q.box(p,.142,.365,1.72,.081,2.956,i?0x202726:0x1c2226);
      for(const s of sides)q.box(p+s*.873,.19,.34,.055,.121,3.042,bronze);
      for(let col=-2;col<=2;col++)q.box(p+col*.295,.271,.352,.023,.043,3.045,trim);
      for(let row=0;row<9;row++)q.box(p,.274,.434+row*.358,1.78,.062,.024,gold);
      q.face(glass,p,.319,.37,1.78,2.971);
      q.box(p,.26,.353,1.81,.163,.039,gold);
      q.box(p,.248,3.328,1.81,.157,.041,opal);
    }
    const node=(a,r,v)=>q.xyz(r*Math.cos(a),v,2.36+r*Math.sin(a));
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10,b=a+Math.PI/10;
      rod(node(a,.288,.352),node(b,.288,.352),.041,gold);
      K.quad({tex:'emit',color:0x42678a},[node(a,.278,.358),node(b,.278,.358),node(0,0,.358),node(0,0,.358)],
        [Math.sin(R),0,Math.cos(R)]);
    }
  });
}

function tree(K,f,rod,seed,scale=1){
  const {disk,xyz}=f;
  const white={color:0xeae5dc,gloss:.28};
  contact(K,f,0,0,1.94,1.68);
  disk(0,0,0,.384,.043,bronze,16,true);
  vessel(K,f,0,0,.04,.506,.512,[[.77,0],[.84,.047],[.989,.9],[1,.96],[.984,1],[.905,1],[.893,.863]],white,18);
  disk(0,0,.461,.452,.018,0x4e4331,18);
  for(let j=0;j<18;j++){
    const a=2.399*j;
    disk(Math.sin(a)*.339,Math.cos(a)*.339,.474,.026+j%3*.011,.014+j%5*.009,
      [0x817a61,0x4e5535,0x999175][j%3],6);
  }
  const base=xyz(0,0,.453);
  for(let j=0;j<4;j++){
    const a=2.399*j+.41*seed;
    const x=.324*scale*Math.sin(a),z=.311*scale*Math.cos(a),y=1.32+scale*(.39+j*.221);
    const fork=xyz(x*.462,z*.413,y*.705);
    rod(base,fork,.082-j*.012,0x624830);
    rod(fork,xyz(x,z,y),.046,0x735236);
    leafSpray(K,f,rod,x,z,y-.088,scale*(.929+.11*Math.cos(j)));
    if(j===2){
      const p=xyz(-x*.988,z*.783,y-.298);
      rod(fork,p,.034,0x654632);
      leafSpray(K,f,rod,-x*.988,z*.783,y-.314,scale*.944);
    }
  }
}

function lamp(K,f,rod,scale=1){
  const {disk,xyz}=f;
  contact(K,f,0,0,.646,.58);
  for(const [y,h,r,mat] of [[0,.063,.183,iron],[.063,.05,.144,iron],[.113,.044,.103,trim],
    [.157,.376,.09,iron],[.533,.066,.115,iron],[.599,.027,.104,trim],[.626,1.752,.048,iron],
    [2.378,.074,.079,trim],[2.452,.092,.119,iron],[2.544,.056,.146,iron]])disk(0,0,y*scale,r,h*scale,mat,14,y===0);
  const p=f.at(0,0);
  K.dome({x:p.x,y:2.788*scale,z:p.z,rx:.227,ry:.238*scale,rz:.227,hemi:false,
    mat:{tex:'emit',color:0xffe9b5},seg:14,rings:8});
  for(let i=0;i<18;i++){
    const point=j=>xyz(.297*Math.sin(j*Math.PI/9),0,(2.786+.333*Math.cos(j*Math.PI/9))*scale);
    rod(point(i),point(i+1),.035,iron);
  }
  for(const [r,h,y] of [[.163,.045,2.989],[.106,.067,3.034],[.062,.083,3.101],[.023,.067,3.184]])
    disk(0,0,y*scale,r,h*scale,iron);
}

function directory(K,P,R){
  const center=P(15.135,9.66);
  const f=bayFrame(K,...center,0,R);
  contact(K,f,0,0,1.64,.85);
  f.box(0,0,0,.93,.492,.083,stone,true);
  f.box(0,0,.083,.778,.214,2.304,ink,true);
  f.box(0,0,2.385,.793,.242,.043,bronze);
  for(const sign of sides){
    f.box(sign*.382,0,.082,.029,.219,2.315,trim);
    const q=bayFrame(K,...center,0,R+(sign>0?0:Math.PI));
    q.box(0,.124,2.03,.735,.036,.251,0x343e3a);
    q.sign('2F   식당가',0,.157,2.156,.633,.121);
    for(const [i,title] of ['차알 · 무월식탁','소이연남 · 케르반','이비티 피자','빈브라더스 · 하프커피'].entries()){
      const y=1.889-i*.221;
      q.sign(title,0,.127,y,.659,.093,'#f3ecd8',{pxPerM:315,bold:false});
      q.box(0,.115,y-.096,.647,.018,.006,bronze);
    }
    q.sign('1F   파미에스테이션',0,.135,.872,.692,.096,'#e8cb91',{pxPerM:242});
    q.sign(sign>0?'↑  하우스 오브 신세계':'하우스 오브 신세계  ↓',0,.135,.68,.644,.084,'#f4efdf',{pxPerM:280});
    q.box(0,.139,.176,.657,.02,.015,opal);
  }
}

// Photo route D6. Keep trunks, the cast lamp foot and the planter mutually
// clear. Seats and planters follow the same positions as the dining meshes.
export function hallFurniture(K,{P,R,rect,rod}){
  const group=(name,zone,draw)=>K.detail({name,floor:'1F',y0:0,y1:3.415,poly:zone},draw);
  group('벽돌 홀 · 주철등과 수목',rect(4,1,21.8,19.6),()=>{
    for(const [i,[u,v]] of [[6.94,3.28],[15.35,1.86],[5.56,10.612],[5.63,17.347],[20.642,10.306]].entries()){
      const f=bayFrame(K,...P(u,v),0,R);
      tree(K,f,rod,i,i===2?.825:.944);
    }
    for(const [u,v] of [[6.13,3.26],[14.536,1.86],[19.32,5.34],[6.44,17.45]]){
      const f=bayFrame(K,...P(u,v),0,R);
      lamp(K,f,rod,.964);
    }
    directory(K,P,R);
  });
  for(const [i,u] of [41.8,54.8].entries()){
    group('식당가 · 수목 '+(i+1),rect(u-1,8.5,u+1,10.5),()=>{
      const f=bayFrame(K,...P(u,9.55),0,R);
      tree(K,f,rod,i+11,.89);
    });
  }
}

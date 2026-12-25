// Join the pink G2 cue, the dark public court and the hall. There is no
// change to the G2/G4 thresholds, existing oval, stairs or street opening.
import {openWell,stairFixings} from './onebailey-wells.js';
import {passageSections} from '../../assets/models/onebailey/passage.js';
import {plan} from './onebailey-plan.js';
import {planting} from './onebailey-planting.js';

const pi=Math.PI,black=0x262d2f,steel=0x656e70,brass=0xaca17e,light=0xced4d2;
const warmLight={tex:'emit',color:0xfff4e0},glow={tex:'emit',color:0xfff2de},cool={tex:'emit',color:0xf2f9ff};
function lamp(K,x,y,z){
  K.cyl({x,y:y-.044,z,r:.112,h:.052,seg:8,mat:0x272c2e,solid:false});
  K.cyl({x,y:y-.049,z,r:.078,h:.006,seg:8,mat:cool,solid:false});
}
function run(K,F,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),sx=dx/l,sz=dz/l,rot=Math.atan2(sx,sz);
  const at=(s,v=0)=>[a[0]+s*sx+v*sz,a[1]+s*sz-v*sx];
  const box=(s,v,h,w,d,H,mat)=>{
    const [x,z]=at(s,v);
    K.box({x,y:F+h,z,w,d,h:H,rotY:rot,mat,solid:false});
  };
  const strip=(s0,s1,v,w,h,mat)=>{
    K.hpoly(mat,[at(s0,v-w/2),at(s1,v-w/2),at(s1,v+w/2),at(s0,v+w/2)],F+h,true,null,rot);
  };
  const label=(text,s,v,h,w,d,side,style={})=>{
    const [x,z]=at(s,v);
    K.sign(text,{x,z,y:F+h,w,h:d,rotY:rot+side,fg:'#f2f3e9',bg:null,pxPerM:150,...style});
  };
  return {l,rot,at,box,strip,label};
}

// The short mall branch uses the same mitered panel lines as the original
// G2 approach. Its ceiling is 40 cm lower than the public passage. Keep all
// fittings within the trim allowance and leave the tapered corner open.
function shopEntrance(K,F){
  const a=[-365.10823,-13.72263],b=[a[0]-12*.93648,a[1]+12*.35072];
  const lane=[a,b,plan(1384,387),plan(1315,371)];
  const sections=passageSections(lane,[2.66,3.2,4.4,5]);
  const bronze=0x765e46,buff=0xd7c5ae,ink=0x4b4540;
  K.detail({name:'고투몰 G2 · 스퀘어 입구 마감',floor:'B1',rect:[-382,-16,-364,-7],y0:F,y1:F+3.4},()=>{
    for(const [n,poly]of sections.slice(0,2).entries()){
      const [a,b]=lane.slice(n,n+2);
      const {l,at}=run(K,F,a,b);
      K.hpoly('ob-hall-stone',poly,F+.004,true);
      for(const [i,j]of [[0,1],[3,2]]){
        const {l:m,rot,box:B,strip}=run(K,F,poly[i],poly[j]);
        const [mx,mz]=at(l/2);
        const dx=mx-poly[i][0],dz=mz-poly[i][1];
        const sign=dx*Math.cos(rot)-dz*Math.sin(rot)>0?1:-1;
        B(m/2,sign*.059,.009,.074,m,.112,ink);
        B(m/2,sign*.065,.131,.031,m,2.929,buff);
        B(m/2,sign*.086,.144,.018,m,.018,bronze);
        B(m/2,sign*.062,3.083,.104,m,.309,bronze);
        B(m/2,sign*.109,3.097,.064,m,.035,warmLight);
        const count=Math.round(m/1.237);
        for(let k=1;k<count;k++){
          const t=k*m/count;
          B(t,sign*.093,.128,.023,.025,2.947,bronze);
          if(!n&&k%4===2){
            B(t,sign*.104,.513,.074,.164,2.091,bronze);
            B(t,sign*.145,.544,.037,.071,2.047,warmLight);
          }
        }
        strip(.084,m-.084,sign*.157,.075,.01,ink);
      }
    }
    const {box:B,label}=run(K,F,a,b);
    // Back the existing board at 7.20 m and attach its two hangers.
    B(7.249,0,2.461,2.359,.082,.48,0x303a3e);
    for(const v of [-.82,.82])B(7.26,v,2.931,.036,.027,.472,steel);
    label('고투몰   ·   지하철  ↑',7.298,0,2.704,2.291,.402,0,{bg:'#384447'});
    for(const t of [2.2,6.2,10.2]){
      B(t,0,3.378,.307,1.965,.029,ink);
      for(const v of [-.131,.131])B(t,v,3.314,.039,1.893,.072,bronze);
    }
    // The two side rails turn on the actual skew of the second bay.
    const bend=run(K,F,b,lane[2]);
    for(const v of [-.714,.714]){
      bend.box(bend.l*.507,v,3.251,.122,bend.l*.674,.151,steel);
      bend.box(bend.l*.507,v,3.232,.091,bend.l*.636,.023,glow);
    }
  });
}

// Travellers pause in groups beside the route map or walk single file.
// Both sight lines, the tactile strip and both turns stay clear.
function guideBay(K,F,a,b,d,H){
  const {box:B,label,rot,at}=run(K,F,a,b);
  const t=26.204;
  for(const v of [-2.51,2.51])B(t,v,H-.41,.046,.046,.418,steel);
  B(t,0,H-.933,6.311,.129,.549,black);
  B(t,0,H-.949,6.338,.152,.029,brass);
  label('고터·세빛 관광안내센터  ·  반포한강공원  ↗',t-.074,0,H-.665,6.211,.414,pi,{bg:'#214a45'});
  label('고투몰 G2  ·  지하철 3·7·9호선  ↑',t+.074,0,H-.665,6.211,.414,0,{bg:'#35454d'});
  const r=39.207;
  // Mounted clear of the wall lights and clipped to the straight portion
  // of the north wall. The route colour carries into the gallery elbow.
  B(r,5.278,.608,.219,5.846,2.124,black);
  B(r,5.164,.655,.033,5.722,2.017,light);
  B(r,5.132,1.44,.043,4.96,.048,0x4d8a74);
  label('원베일리 공공보행통로',r,5.124,2.292,3.623,.223,-pi/2,{fg:'#203937'});
  for(const [i,title]of ['고투몰 G2','현위치','서울의 24시간','관광안내센터','반포한강공원'].entries()){
    const s=r+(i-2)*1.196;
    B(s,5.096,1.349,.043,.217,.216,i===1?0xb44f53:0x3b6055);
    label(title,s,5.117,i%2?1.793:1.032,1.026,.135,-pi/2,{fg:i===1?'#a3484b':'#273e38'});
  }
  const travellers=[
    [15.45,-1.894,.294,0xa8785c],[16.038,-2.537,-2.162,0x394652],
    [28.84,2.423,3.228,0x88766e],[38.391,4.078,1.218,0x5c606b],[39.218,4.249,1.814,0xbb9862],
    [47.896,-2.705,3.255,0x4f755f],[d-9.678,1.722,-.374,0x876365],
  ];
  for(const [s,v,r,shirt]of travellers){
    const [x,z]=at(s,v);
    K.person(x,F,z,{rotY:rot+r,shirt,pants:0x424349,browse:v>4});
  }
}

export function linkDetail(K,{F,C,a,b,w,sides,ratio=1,kind}){
  const {l,at,box,strip,label}=run(K,F,a,b),d=l*ratio,wide=w>=8;
  strip(0,d,0,.346,.013,'ob-tactile');
  const H=C-F;
  // Real sidewalls are mitered to the adjacent section at each change of
  // direction. Mount the reveals on those same edges, including the G2 elbow.
  for(const [i,j] of [[0,1],[3,2]]){
    const {l,box:B,rot}=run(K,F,sides[i],sides[j]);
    // Mitered sections and straight strips have opposite winding.
    const dx=a[0]+b[0]-sides[i][0]-sides[j][0],dz=a[1]+b[1]-sides[i][1]-sides[j][1];
    const dir=dx*Math.cos(rot)-dz*Math.sin(rot)>0?1:-1;
    const n=Math.ceil(l/2.748);
    B(l/2,dir*.102,.007,.044,l,.143,0x626e72);
    B(l/2,dir*.108,.156,.041,l,.022,brass);
    B(l/2,dir*.081,H-.342,.076,l,.342,0x72797a);
    B(l/2,dir*.119,H-.358,.081,l,.017,0xb8c5bd);
    B(l/2,dir*.183,H-.128,.185,l,.123,0x383f42);
    for(let u=0;u<n;u++){
      const s=l/n*(u+.5);
      B(s,dir*.114,.176,.063,.033,H-.488,0x929d9b);
      if(wide&&u%3===1){
        B(s,dir*.161,1.122,.054,.184,1.47,0x626561);
        B(s,dir*.196,1.174,.016,.059,1.376,glow);
      }
    }
    if(wide){
      B(l/2,dir*.254,H-.143,.073,l,.038,cool);
      B(l/2,dir*.371,.008,.112,l,.013,0x716f60);
    }
  }
  const n=Math.max(1,Math.round(d/(wide?5.093:3.411)));
  for(let i=0;i<n;i++){
    const t=(i+.5)*d/n;
    if(kind==='elbow'&&t<11)continue;
    if(kind==='elbow'&&t>d-1.68)continue;
    if(wide){
      for(const v of [-2.362,2.362]){
        box(t,v,H-.169,.279,3.089,.17,steel);
        box(t,v,H-.189,.129,2.781,.021,glow);
        for(const u of [-.876,.876]){
          box(t+u,v,H-.218,.182,.032,.039,black);
          const [x,z]=at(t+u,v*.533);
          lamp(K,x,C,z);
        }
      }
      box(t,0,H-.069,.036,d/n,.059,0x778386);
      box(t,0,H-.042,w-.196,.029,.046,0x21282a);
      box(t,w*.369,H-.067,.453,1.12,.054,'ob-hall-metal');
    }else{
      for(const v of [-w*.284,w*.284]){
        const [x,z]=at(t,v);
        lamp(K,x,C,z);
      }
      if(d>=4.5)box(t,0,H-.003,w-.262,.033,.004,0x131b1b);
    }
  }
  if(kind==='elbow'){
    // Stand faces across the last straight, clear of both turn approaches.
    const t=d-5.436;
    box(t,0,H-.889,4.949,.128,.453,black);
    for(const v of [-1.89,1.89])box(t,v,H-.436,.036,.034,.451,steel);
    label('한강공원  ·  공공보행통로  ↗',t-.071,0,H-.661,4.814,.371,pi,{bg:'#1a494a'});
    label('고투몰 G2  ↑',t+.071,0,H-.661,4.811,.37,0,{bg:'#243947'});
    for(const v of [-3.631,3.631])strip(8.6,d-1.41,v,.058,.008,0x918571);
    guideBay(K,F,a,b,d,H);
  }else if(kind==='park'){
    const t=d*.547;
    box(t,0,H-.931,3.932,.126,.408,0x2b393f);
    for(const v of [-1.412,1.412])box(t,v,H-.536,.024,.024,.536,steel);
    label('반포한강공원  ↑',t-.072,0,H-.727,3.814,.322,pi,{bg:'#1f5752'});
    label('고투몰  ·  지하철  ↑',t+.072,0,H-.727,3.821,.322,0,{bg:'#294359'});
  }
}

function columnWrap(K){
  // White stone carries the coloured circles and slashes on the two
  // square columns in the public court. Draw each face from scratch.
  K.texture('ob-column-print',392,548,(g,w,h)=>{
    const ink=['#169d8c','#bf1d37','#20396a','#e2b533','#bd5367','#7bb8b5'];
    g.fillStyle='#f0eee1';g.fillRect(0,0,w,h);
    for(let i=0;i<4;i++){
      g.save();
      g.beginPath();g.rect(i*98,0,98,h);g.clip();g.translate(i*98,0);
      for(let j=0;j<7;j++){
        g.fillStyle=ink[(j*3+i+Math.floor(j*.67))%ink.length];
        if((i+j)%3===1){
          g.beginPath();
          g.moveTo(-6,j*80+3);g.lineTo(102,j*80+42);g.lineTo(102,j*80+76);
          g.lineTo(-6,j*80+49);g.closePath();g.fill();
        }else{
          g.beginPath();g.arc(j%2?19:85,j*80+40,39.2,0,2*pi);g.fill();
        }
      }
      g.restore();
    }
  },[2.8,3.8]);
}
export function buildGates(K,{F,C,plaza,stairPoint,skylight,lift,blackCol,sd,M}){
  shopEntrance(K,F);
  const h=C-F;
  const B=(x,z,y,w,d,H,mat,r=0)=>K.box({x,z,y,w,d,h:H,mat,rotY:r,solid:false});
  const S=(text,x,z,y,w,height,r=0,opts={})=>K.sign(text,{x,z,y,w,h:height,rotY:r,fg:'#f4f2e6',bg:null,pxPerM:160,...opts});
  const axis=Math.atan2(sd[0],sd[1]),q=stairPoint;
  const T=(s,v,y,w,d,H,mat)=>B(...q(s,v),y,w,d,H,mat,axis);
  const [lx,lz]=lift;
  // Original street entrance plaque is now mounted on the rear retaining
  // wall beside the opening. The Goto Mall stair canopy stays untouched.
  const backSign=['원베일리 공공보행통로','고터·세빛 관광안내센터  ·  한강공원'];
  T(13.253,-.617,.132,6.491,.191,.912,0x31464b);
  S(backSign,...q(13.148,-.617),.576,6.235,.724,axis+pi);
  for(const sign of [-1,1]){
    T(13.243,sign*3.344-.617,.101,.082,.194,.952,brass);
    T(13.213,sign*5.677,.21,.076,.105,.688,glow);
  }
  for(const [base,label]of [[0,'원베일리 공공보행통로'],[F,'원베일리  ·  지상']]){
    const floor=base===0?'1F':'B1';
    K.detail({name:'원베일리 승강장 · '+floor,floor,rect:[lx-2.5,lz-2.4,lx+2.5,lz+3.9],y0:base,y1:base+3.68},()=>{
      const hall=base+2.914;
      for(const sign of [-1,1]){
        B(lx+1.34*sign,lz,base+.026,.077,2.738,3.086,0x455051);
        for(let i=0;i<9;i++)B(lx+1.389*sign,lz-1.16+.29*i,base+.153,.049,.046,2.818,0x7a8583);
        B(lx+sign*1.24,lz+1.348,base+.019,.124,.123,2.976,steel);
        B(lx+sign*.631,lz+1.347,base+.022,.052,.049,2.394,0x364243);
        B(lx+sign*.63,lz+1.363,base+.076,.012,.041,2.301,0xc7bd9f);
        B(lx+sign*1.118,lz+1.342,base+.514,.023,.074,1.511,warmLight);
      }
      B(lx,lz-1.35,base+.023,2.702,.071,3.058,0x69716f);
      B(lx,lz+.019,hall+.119,2.982,3.396,.181,black);
      B(lx,lz+.379,hall-.034,3.042,3.772,.151,0x454e51);
      B(lx,lz+2.159,hall-.069,2.896,.118,.041,glow);
      B(lx,lz+1.361,base+2.699,2.717,.077,.277,black);
      S(label,lx,lz+1.415,base+2.828,2.401,.203);
      B(lx,lz-.981,base+.071,2.366,.031,2.378,0xacb6b7);
      B(lx,lz-.948,base+1.022,2.181,.044,.06,steel);
      B(lx,lz+.117,base+2.613,2.309,2.146,.051,0xe6e4de);
      B(lx,lz+.081,base+2.587,1.921,.417,.035,cool);
      for(let n=0;n<6;n++)B(lx,lz+1.123+n*.063,base+.006,1.209,.012,.009,0x6a716f);
      // Inside the car, side returns retain the full 1.2 m clear doorway.
      for(const i of [-1,1]){
        B(lx+i*.884,lz+1.149,base+.021,.524,.063,2.498,0x4a5557);
        for(let j=0;j<3;j++)B(lx+i*(.703+.166*j),lz+1.109,base+.054,.151,.037,2.404,0x8a9290);
        B(lx+i*.633,lz+1.134,base+.016,.044,.099,2.394,black);
        B(lx+i*.631,lz+1.076,base+.128,.019,.028,2.221,glow);
        B(lx+i*1.137,lz+.038,base+.897,.066,2.032,.046,0x8e9087);
        for(const v of [-.54,.79])B(lx+i*1.143,lz+v,base+.813,.077,.051,.091,0x585e5e);
      }
      B(lx-.829,lz+1.064,base+.858,.206,.044,.751,black);
      for(let i=0;i<2;i++)B(lx-.829,lz+1.034,base+.991+i*.193,.086,.035,.077,
        (i===0)===(base<0)?glow:steel);
      S(floor,lx-.829,lz+1.036,base+1.451,.173,.083,pi,{fg:'#fff3b9'});
      if(base<0){
        // The cabin faces the end wall. Both routes start on the left
        // around its outer return, as verified by the B1 traversal.
        B(lx,lz+3.852,base+.129,5.638,.078,2.901,0x525f61);
        B(lx,lz+3.798,base+2.743,5.442,.097,.067,glow);
        S('B1   원베일리 공공보행통로',lx,lz+3.792,base+2.311,3.378,.291,pi);
        S('←  고투몰 G2   ·   한강공원',lx,lz+3.793,base+1.711,3.184,.327,pi,{bg:'#185a54'});
        B(lx,lz+3.756,base+1.192,4.733,.053,.039,brass);
        S('관광안내센터  ·  공공라운지',lx,lz+3.793,base+.851,2.942,.185,pi);
      }else{
        for(const side of [-1,1]){
          S('B1  ↓',lx+side*1.424,lz,1.582,1.242,.351,side*pi/2,{bg:'#3a4649'});
        }
        S('G2  ·  원베일리',lx,lz-1.399,2.398,2.094,.315,pi);
      }
    });
  }
  K.detail({name:'공개공지 천장 · 안내벽',floor:'B1',poly:plaza,y0:F,y1:C},()=>{
    columnWrap(K);
    for(const x of [-341,-314]){
      const z=-68;
      for(let i=0;i<4;i++){
        const a=i*pi/2,nx=Math.sin(a),nz=Math.cos(a);
        const p=(sign,y)=>[x+nx*.3573+nz*.351*sign,y,z+nz*.3573-nx*.351*sign];
        K.quad('ob-column-print',[p(-1,F+.193),p(1,F+.193),p(1,C-.062),p(-1,C-.062)],
          [nx,0,nz],[[i*.25,0],[(i+1)*.25,0],[(i+1)*.25,1],[i*.25,1]]);
      }
      B(x,z,F,.782,.782,.183,steel);B(x,z,F+.178,.758,.758,.026,brass);
      B(x,z,C-.077,.794,.794,.079,0x202729);
    }
    const [cx,cz]=blackCol;
    B(cx,cz,F+.078,.829,.829,.097,steel);
    for(const a of [0,pi/2,pi,pi*1.5]){
      const n=Math.sin(a),c=Math.cos(a);
      B(cx+n*.417,cz+c*.417,F+2.17,.824,.039,.798,0x333f42,a);
      S('B1',cx+n*.446,cz+c*.446,F+2.653,.597,.296,a);
      S('원베일리',cx+n*.45,cz+c*.45,F+2.353,.647,.139,a);
    }
    for(let i=0;i<10;i++)for(let j=0;j<7;j++){
      const x=-342.8+i*3.413,z=-70.59+j*3.432;
      const d=((x+331.16)/6.334)**2+((z+50.069)/5.774)**2;
      if(d<1.08||z>-55&&x>-321.6||x>-325.3&&x<-321.6&&z>-51.774)continue;
      lamp(K,x,C,z);
      if(i%3===1&&j%2===0)lamp(K,x+.329,C,z);
    }
    for(const [ax,az,bx,bz,side] of [[-345,-72,-310,-72,-1],[-310,-72,-310,-60.924,-1],[-345,-72,-345,-64.036,1],
      [-345,-51.31,-345,-43,1],[-345,-43,-328.946,-43,1],[-322.702,-51.95,-310,-56.61,1]]){
      const {l,box,strip}=run(K,F,[ax,az],[bx,bz]),n=Math.max(1,Math.round(l/2.686));
      box(l/2,.117*side,.021,.051,l,.136,steel);
      box(l/2,.121*side,.162,.042,l,.024,brass);
      box(l/2,.116*side,h-.157,.053,l,.162,0x585f60);
      box(l/2,.159*side,h-.14,.068,l,.046,0xdcddcc);
      for(let j=0;j<n;j++)box((j+.5)*l/n,.114*side,.187,.038,.017,h-.33,0x98a09f);
      strip(.11,l-.11,.316*side,.047,.009,0x725f4b);
    }
    for(const x of [-335.42,-327.96,-320.5]){
      B(x,-71.817,F+.472,5.602,.162,2.371,0x586466);
      B(x,-71.727,F+.513,5.468,.038,2.289,0xeee8dc);
      B(x,-71.671,F+2.732,5.417,.074,.039,warmLight);
    }
    // A schematic diagram, kept in walking order. It is intentionally not
    // labelled with measured distances or asserting a surveyed orientation.
    S('공공보행통로  이용 안내',-335.42,-71.675,F+2.392,3.479,.291,0,{fg:'#27393a'});
    S('공개공지  ·  지하 1층',-335.42,-71.675,F+2.117,2.182,.128,0,{fg:'#65837d'});
    S('자전거는 내려서 이동해 주세요',-335.42,-71.675,F+1.539,3.799,.259,0,{fg:'#363f3f'});
    S('B1     원베일리 스퀘어     ·     공공개방시설',-335.42,-71.675,F+1.068,4.408,.214,0,{fg:'#565b57'});
    S('고투몰  G2  ↔  반포한강공원',-327.96,-71.675,F+2.444,4.081,.274,0,{fg:'#364546'});
    B(-327.96,-71.674,F+1.658,4.401,.018,.038,0x46786c);
    for(const [j,name]of ['한강공원','피카소 벽화길','관광안내센터','서울의 24시간','고투몰 G2'].entries()){
      const x=-330.157+j*1.097;
      B(x,-71.655,F+1.573,.168,.033,.183,j===4?0xb3546c:0x386458);
      S(name,x,-71.586,F+(j%2?1.174:1.975),1.184,.134,0,{fg:'#3e5654'});
    }
    S('공개공지     B1',-320.5,-71.673,F+2.272,3.107,.314,0,{fg:'#323d3e'});
    S('←   한강공원  ·  고터세빛 관광안내센터',-320.5,-71.673,F+1.77,4.156,.217,0,{fg:'#2c6261'});
    S('고투몰  ·  지하철    →',-320.5,-71.673,F+1.193,4.112,.269,0,{fg:'#ae4e67'});
    for(const x of [-338.862,-332.153,-324.517,-317.064]){
      B(x,-71.787,F+.252,.245,.168,3.099,0x69736f);
      B(x,-71.692,F+.617,.066,.048,2.47,cool);
    }
    // Extend the bar inlay toward the connector without crossing the stair.
    for(const [a,b]of [[[-310.792,-58.735],[-318.307,-60.926]],[[-318.307,-60.926],[-337.27,-60.926]],[[-337.27,-60.926],[-341,-60]]]){
      const s=run(K,F,a,b);s.strip(.009,s.l-.006,0,.349,.016,'ob-tactile');
    }
    for(const [x,z,r,shirt]of [[-315.5,-66,-1.16,0x656b7d],[-320.52,-69.326,3.05,0xb79970],[-334.336,-68.865,3.389,0x66674c],
      [-335.171,-68.217,.883,0x985850],[-339.228,-54.773,1.742,0x879381],[-323.899,-63.752,-2.619,0x466181]]){
      K.person(x,F,z,{rotY:r,shirt,pants:0x343a42,browse:true});
    }
  });
  openWell(K,{name:'오벌 채광정 · 계단 마감',floor:'B1',poly:plaza,y0:F,y1:1.315},()=>{
    stairFixings(K,stairPoint(0,0),stairPoint(9.5,0),F,0,7.6);
    for(let i=0;i<48;i++){
      const a=skylight[i],b=skylight[(i+1)%48],{box,l}=run(K,F,a,b);
      for(const [h,w,t,m]of [[C-F-.09,.329,.034,0x687174],[C-F-.122,.236,.031,cool],
        [C-F+.073,.337,.037,light],[5.876,.343,.157,0xb6bbba]]){
        box(l*.5,0,h,w,l+.021,t,m);
      }
      if(i%3===0)box(0,0,C-F+.118,.334,.045,1.978,0x9da8a7);
      if(i>=8&&i<40){
        box(l*.5,0,6.007,.123,l+.021,.12,steel);
        box(l*.5,0,7.079,.087,l+.017,.071,0x576062);
        if(!(i%2))box(0,0,6.089,.062,.054,1.024,steel);
      }
    }
    for(const v of [-4.2,-7.4]){
      T(5.119,v,F+.039,.104,8.341,.083,0x485b5a);
      T(9.237,v,F,.1,.102,3.659,steel);
    }
    for(let i=0;i<=5;i++)T(1+i*1.65,-5.802,F+3.569,3.234,.052,.083,steel);
    for(const s of [-.521,10.042]){
      const y=s>0?0:F;
      for(let i=-9;i<=9;i++){
        const v=i*.369;
        T(s,v,y+.012,.348,.336,.014,'ob-tactile');
        for(let j=-1;j<=1;j++)T(s+.078*j,v,y+.026,.301,.026,.006,0xe7c761);
      }
    }
    const g=planting(K,231273);
    for(let i=0;i<35;i++){
      const s=9.5*(i+.5)/35,y=F+(i+1)*6/35;
      T(s,3.841,F,.083,9.5/35,y-F+.052,'ob-court-joints');
      T(s,3.861,y+.05,.137,9.5/35,.039,steel);
      if(i%4===1)T(s,3.898,y-.139,.027,.174,.053,warmLight);
    }
    // Cut the planting off before the lift approach. Trees behind this sill
    // belong to the original 1F place. These are low ground-cover leaves.
    for(let i=0;i<32;i++){
      const v=-7.125+i*.347,p=q(14.046,v);
      g.grass(p[0],.012,p[1],.251+g.rnd()*.225,9);
    }
  });
  // Mural hall approach at the final bend, before the first 24 h panel.
  const bend=[M(-21.036,-6.094),M(-2.37,-6.094),M(-1.69,-1.332),M(.124,0)];
  K.detail({name:'선큰광장 합류부',floor:'B1',poly:[M(-25,-11),M(-24,7),M(3,7),M(3,-11)],y0:F,y1:C},()=>{
    for(let i=1;i<bend.length;i++){
      const s=run(K,F,bend[i-1],bend[i]);
      s.strip(.023,s.l-.023,0,.346,.016,'ob-tactile');
    }
    for(const [s,v]of [[-10,-5],[-10,5],[0,-5],[0,5]]){
      const [x,z]=M(s,v);
      B(x,z,F+.021,.736,.736,.161,steel,Math.atan2(-130,-335));
      B(x,z,C-.249,.766,.766,.24,bronzeTop,Math.atan2(-130,-335));
    }
  });
}
const bronzeTop=0x565a57;

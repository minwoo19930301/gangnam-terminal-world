// Two entrance levels are already connected to the rest of the complex.
// Keep the signed lower hall and the elevated valet route on their own planes.
import {finish} from './jwmarriott-trim.js';
import {diningFurniture} from './jwmarriott-seating.js';

const pi=Math.PI;
const gold={tex:'metal',color:0xcba464},brass={tex:'metal',color:0x8a6948};
const dark=0x372921,light=0xe9dfce,walnut='jwWalnut',black=0x241e1b;
const glow={tex:'emit',color:0xffdfa6};
const slate='jwDarkMarble';

export function hall(K,A){
  const f=finish(K,A),seats=diningFurniture(K,A);
  const {box,round,rod,profile,patch,vertex,place,sign}=f;
  // A new grayscale landscape for the information desk. The real concierge
  // photograph has a broad framed monochrome work above a pale counter.
  for(let type=0;type<3;type++)K.texture('jwRiverPanel'+type,512,256,(g,w,h)=>{
    const noise=K.rand(2748+type),sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#cfcfc6');sky.addColorStop(.26,'#e8e7de');sky.addColorStop(1,'#737678');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    for(let row=0;row<6;row++){
      const mid=31+17*row;
      const fade=g.createLinearGradient(0,mid,0,h);
      fade.addColorStop(0,['#a9a69f','#777877','#666964','#484949','#36383b','#212427'][row]);
      fade.addColorStop(1,'#212029');g.fillStyle=fade;
      g.beginPath();g.moveTo(0,h);
      for(let x=0;x<=w;x+=2){
        const z=mid+Math.sin((.018-.003*type)*x+.71*row+type)*17+Math.cos(.013*x-row+type)*(12+11*type)+noise()*3;
        g.lineTo(x,z);
      }
      g.lineTo(w,h);g.closePath();g.fill();
    }
    if(type===2){
      g.fillStyle='#eac68c';g.beginPath();g.arc(394,36,14,0,pi*2);g.fill();
    }
    const light=g.createLinearGradient(0,87,0,h);
    light.addColorStop(0,'#a4a5a2');light.addColorStop(.32,'#e2dfda');light.addColorStop(1,'#797a7e');
    g.fillStyle=light;
    const river=(t,d)=>[239+Math.sin(t*6.83)*(29+68*t)+d*(1.86+t*t*48),79+t*183];
    g.beginPath();
    for(let k=0;k<=110;k++)g.lineTo(...river(k/110,1));
    for(let k=110;k>=0;k--)g.lineTo(...river(k/110,-1));
    if(type===0)g.fill();
    else {
      for(let k=0;k<169;k++){
        const depth=k/169;
        g.fillStyle=k%3===0?'rgba(232,214,183,.31)':'rgba(184,192,186,.18)';
        g.fillRect(330*type-227+noise()*51-140*depth,175+depth*89,depth*230,.751);
      }
    }
    for(let k=0;k<4620;k++){
      g.fillStyle=noise()<.5?'rgba(253,248,233,.13)':'rgba(16,17,21,.17)';
      g.fillRect(noise()*w,noise()*h,1+noise()*3,.72+noise());
    }
  },[1,1],{lazy:true});
  function landscape(x,z,r,h,w,d,type=0){
    const at=place(x,z,r);
    for(const [offset,inset,color]of [[0,0,dark],[.031,.077,brass],[.058,.131,black]]){
      box(...at(0,offset),h+inset/2,w-inset,.062,d-inset,color,r);
    }
    const p=(s,t)=>{const [a,b]=at((w-.189)*s/2,.095);return vertex(a,h+.092+t*(d-.188),b);};
    patch('jwRiverPanel'+type,[p(-1,0),p(1,0),p(1,1),p(-1,1)],Math.sin(r),0,Math.cos(r));
    box(...at(0,.124),h+d+.066,w+.103,.318,.063,dark,r);
    box(...at(0,.237),h+d+.049,w-.193,.037,.022,glow,r);
  }
  function lamp(x,z,b,h=.52){
    round(x,z,b,.128,.038,brass);
    round(x,z,b+.029,.017,h-.224,gold,8);
    profile(x,z,b+h-.203,[[0,.293,.293],[.168,.235,.235],[.207,.203,.203]],0xe8cc9d,{rounded:false});
    round(x,z,b+h-.21,.144,.009,glow);
    round(x,z,b+h-.013,.112,.026,gold);
    round(x,z,b+h+.019,.018,.031,brass);
  }
  function caseAt(x,z,r,tint,h=.659){
    const at=place(x,z,r),part=(u,v,b,w,d,h,c)=>box(...at(u,v),b,w,d,h,c,r);
    const top=h+.093;
    for(const u of [-.137,.137])for(const v of [-.078,.078]){
      round(...at(u,v),.013,.029,.071,black,6);
      round(...at(u,v),.076,.021,.026,brass,6);
    }
    profile(x,z,.088,[[0,.279,.165],[.037,.383,.228],[h-.038,.381,.234],[h,.302,.183]],tint,{r});
    for(const s of [-1,1]){
      for(let i=-3;i<=3;i++)part(i*.041,s*.113,.172,.014,.008,h-.167,0x302620);
      part(s*.065,-.073,top-.026,.012,.013,.273,brass);
    }
    part(0,-.073,top+.243,.162,.037,.032,black);
    part(.121,.121,top-.177,.052,.013,.121,0xd8c2a3);
    part(.114,.126,top-.111,.041,.011,.013,dark);
    part(.077,-.075,top-.054,.131,.042,.039,black);
    seats.shade(x,z,.429,.293,r);
  }
  function desk(x,z,concierge){
    seats.shade(x,z,2.223,.856);
    const h=1.009;
    f.solidBox(x,z,.047,3.465,.907,.907,concierge?0xded6c8:walnut);
    box(x,z-.026,.012,3.221,.873,.121,dark);
    box(x,z-.466,.171,3.231,.021,.022,gold);
    box(x,z-.459,.129,3.268,.048,.025,glow);
    box(x,z-.094,h-.073,3.743,.914,.078,concierge?0xe4dac7:slate);
    box(x,z-.611,.733,3.921,.313,.056,walnut);
    for(const s of [-1,1]){
      box(x+s*1.601,z,.055,.205,.974,.969,concierge?0xd1c4ad:0x56402e);
      box(x+s*1.603,z-.495,.14,.024,.016,.741,brass);
    }
    box(x,z-.495,.361,1.418,.036,.299,dark);
    sign(concierge?'컨시어지  ·  CONCIERGE':'벨 데스크  ·  BELL SERVICE',x,z-.519,.508,1.225,.159,'N',null,'#efd5a0');
    box(x+.316,z+.081,h,.229,.151,.033,black);
    box(x+.316,z+.082,h+.032,.041,.05,.169,brass);
    box(x+.315,z+.092,h+.128,.471,.057,.291,black);
    box(x+.315,z+.124,h+.139,.443,.013,.265,0x526872);
    box(x-.49,z-.151,h,.412,.284,.011,0x834a38,.128);
    box(x-.46,z-.151,h+.014,.326,.243,.006,0xe3dccf,.128);
    box(x-.378,z-.162,h+.021,.011,.178,.011,brass,.237);
    lamp(x+1.212,z+.014,h);
    round(x-1.204,z-.031,h,.084,.024,brass);
    round(x-1.204,z-.031,h+.024,.059,.055,gold);
    round(x-1.204,z-.031,h+.078,.017,.017,brass);
  }
  function lintel(x,z,r,w,height=2.964){
    const at=place(x,z,r);
    box(x,z,height,w,.332,.119,walnut,r);
    for(let i=0;i<3;i++)box(...at(0,.103+i*.077),height+.094*i,w,.053,.064,i===1?glow:brass,r);
    for(const s of [-1,1])box(...at(s*(w*.5-.058),.036),.014,.122,.337,height,walnut,r);
  }
  function consoleTable(x,z,r){
    seats.shade(x,z,.669,.472,r);
    round(x,z,.025,.268,.036,dark);
    round(x,z,.047,.061,.484,brass);
    round(x,z,.493,.368,.062,slate,22);
    round(x,z,.554,.37,.014,gold,22);
    lamp(x,z,.571,.407);
  }
  return {...seats,...f,lamp,caseAt,landscape,desk,lintel,consoleTable};
}

// Transition from the lower lift lobby into the open Central City approach.
// The photographed entrance provides the bronze / walnut palette. The two
// freestanding waiting bays are inferred and stay south of the public hall,
// outside the House of Shinsegae stack, clear on both sides and in the middle.
// The north approach faces directly into Central City. Keep the floor,
// illuminated screen walls, stair backing and lift sign in the shared
// shell. Sculptures, armchairs and passengers stream on the hotel page.
export function approachShell(K,A){
  const {box,solidBox,round,sign,place,landscape,sofa}=hall(K,A);
  const axis=-14.614,m=0x765340;
  box(axis,16.221,.016,4.274,16.151,.005,{tex:'jwTravertine',gloss:.29});
  for(let i=0;i<10;i++)box(axis,8.239+i*1.647,.024,3.596,.016,.005,0xa68364);
  for(const s of [-1,1]){
    const x=axis+s*7.917,r=-s*pi/2,z=15.176;
    // The lift floor inlay emerges into a brighter, taller section.
    for(const [p,w,c]of [[1.829,.057,dark],[1.897,.024,brass],[4.637,.041,dark]]){
      box(axis+s*p,16.179,.023,w,16.052,.006,c);
    }
    box(axis+s*6.542,16.131,5.227,7.341,15.921,.165,0x7c5840);
    box(axis+s*6.541,16.13,5.18,6.927,15.409,.109,walnut);
    box(axis+s*2.87,16.131,4.981,.248,15.928,.391,brass);
    box(axis+s*2.719,16.112,5.008,.067,15.759,.058,glow);
    for(let j=0;j<22;j++){
      const a=x-s*1.419;
      box(a,8.634+j*.708,5.062,6.868,.053,.134,m);
    }
    for(let i=0;i<6;i++){
      for(const u of [axis+s*1.689,x-2.173*s]){
        const h=Math.abs(u-axis)<3?5.292:5.054;
        round(u,9.619+2.558*i,h-.061,.118,.072,black,9);
        round(u,9.619+2.558*i,h-.081,.069,.033,glow,9);
      }
    }
    const at=place(x,z,r);
    // Warm lit fins wrap the ends of an independent, two-sided screen.
    solidBox(x,z,.025,.257,8.449,5.163,walnut);
    for(const k of [-1,1]){
      const wall=(a,b,h,w,d,t,mat)=>box(...at(k*a,b),h,w,d,t,mat,r);
      wall(3.174,0,.051,2.146,.495,4.274,dark);
      wall(3.174,.204,.174,2.058,.136,3.991,glow);
      wall(3.174,-.21,.171,2.033,.116,3.986,m);
      for(let i=0;i<12;i++){
        const u=2.222+.17*i;
        wall(u,.354,.044,.098,.244,i%4===1?4.292:4.117,i%3===0?brass:walnut);
        wall(u,-.317,.109,.081,.154,4.093,i%3===0?brass:dark);
      }
      wall(2.191,0,4.107,4.421,.932,.241,dark);
      wall(2.113,.39,4.068,4.223,.073,.071,glow);
      wall(2.207,0,.023,4.413,1.012,.106,slate);
    }
    landscape(...at(0,-.247),r+pi,1.012,3.581,2.163,s>0?0:1);
    if(s<0)landscape(...at(0,.238),r,1.161,3.87,2.213,2);
    box(...at(0,1.961),.019,6.442,3.185,.012,{tex:'jwLoungeRug',color:s>0?0xc6afa0:0xdcc8b0},r);
    sofa(...at(0,1.131),r,3.348,s>0?0xa48365:0x815942);
  }
  box(axis,16.138,5.292,5.742,15.876,.197,light);
  for(const s of [-1,1]){
    round(axis+1.417*s,22.97,3.393,.014,1.914,brass,5);
    box(axis+1.683*s,22.981,2.967,.036,.134,.425,gold);
  }
  box(axis,22.97,2.916,3.488,.101,.564,dark);
  sign('엘리베이터  ↑    현관 홀 · 벨 데스크',axis,22.907,3.186,3.23,.319,'N',null);
  sign('센트럴시티  ↑    CENTRAL CITY',axis,23.034,3.181,3.186,.314,'S',null);
  // The blank reverse of the service stair faces arriving guests.
  // Keep the exit on its west side clear. All trims face north.
  const pier=-8.668;
  box(pier,24.039,.034,6.966,.101,5.537,walnut);
  box(pier,23.951,.082,6.915,.087,.222,slate);
  box(pier,23.937,3.572,7.003,.136,.197,dark);
  box(pier,23.879,3.507,6.842,.089,.071,glow);
  box(pier,23.927,1.232,4.191,.106,1.536,0x49352a);
  sign('JW MARRIOTT',pier,23.852,2.204,3.642,.52,'N',null,'#f4dcba',{font:'Georgia, serif'});
  sign('S   E   O   U   L',pier,23.848,1.669,1.494,.179,'N',null,'#e9d8b5',{font:'Georgia, serif'});
  for(const k of [-1,1]){
    for(let j=0;j<9;j++)box(pier+k*(2.19+.151*j),23.941,.242,.069,.194,3.343,j%4===0?brass:0x966f4e);
    box(pier+k*2.137,23.941,.263,.031,.114,3.284,brass);
  }
  for(let i=0;i<21;i++){
    const x=pier-3.274+.327*i;
    box(x,23.944,3.831,.239,.172,1.637,[0x725343,dark,0x643b27][i%3]);
  }
}

function northApproach(f){
  const {box,solidBox,person,visitor,barrel,shade,caseAt,profile,place,rod,lamp,round}=f;
  const axis=-14.614;
  for(const s of [-1,1]){
    const x=axis+s*7.917,r=-s*pi/2,z=15.176;
    const at=place(x,z,r);
    if(s>0){
      // Arc of patinated copper rods, seen from the opposite bench.
      box(...at(0,.173),1.048,3.982,.077,2.722,black,r);
      for(let i=-24;i<=24;i++){
        const a=i*.073,b=.296+.039*Math.cos(i*.679),length=2.007-.00189*i*i;
        const top=3.342-.22*Math.sin(i*.132);
        const [p,q]=at(a,b),[u,v]=at(a+.05*Math.cos(i*.212),b+.063);
        rod([p,top,q],[u,top-length,v],.026,i%5?brass:gold,7);
        round(u,v,top-length-.042,.038,.09,gold,7);
      }
    }
    for(const k of [-1,1]){
      barrel(...at(k*2.469,2.541),r-k*1.947,0x90715b,{size:1.173});
      const [a,b]=at(k*2.463,1.3);
      shade(a,b,.686,.674,0,.039);
      round(a,b,.052,.239,.446,dark,11,true);
      round(a,b,.493,.329,.059,slate,14);
      lamp(a,b,.559,.727);
    }
    const [a,b]=at(.046,2.607);
    shade(a,b,1.832,.927,r,.041);
    solidBox(a,b,.086,1.716,.832,.27,dark,r);
    profile(a,b,.35,[[0,1.789,.843],[.041,1.832,.901],[.069,1.809,.887]],'jwHoney',{r,n:14});
    profile(a,b,.419,[[0,.156,.159],[.058,.243,.249],[.187,.207,.212],[.233,.106,.114]],0x8d8f79,{n:12,rounded:false});
    for(let j=0;j<3;j++)box(...at(-.426,2.593),.427+.022*j,.339,.238,.019,j===1?0x9d8372:light,r+.11*j);
    visitor(...at(.496*s,1.177),r+.091*s,s>0?'shirt':'knit',s>0?1.789:1.639,s>0?0x59615e:0x865953);
    if(s>0){
      person(...at(2.901,1.067),r-.464,0x806e63,'cardigan',1.659);
      caseAt(...at(3.339,1.061),r+.081,0x52413b,.59);
    }else visitor(...at(-2.433,2.513),r+1.917,'suit',1.752,0x373847);
  }
  person(axis-1.791,14.462,2.326,0x60686c,'knit',1.78);
  person(axis-1.151,13.736,-.691,0x504640,'cardigan',1.663);
}

export function lowerHall(K,A){
  const fittings=hall(K,A);
  northApproach(fittings);
  const {box,profile,landscape,caseAt,desk,person,sofa,visitor,barrel,shade,lintel,consoleTable}=fittings;
  // Lift and low corridor. Restore the floor finish omitted by the historic
  // ground-floor opening. Keep both shafts and their original facing clear.
  box(-14.614,31.954,.017,4.216,15.301,.005,{tex:'jwTravertine',gloss:.29});
  for(const x of [-16.447,-12.791]){
    box(x,31.815,.022,.038,14.816,.01,0x5b4636);
    box(x+.063,31.815,.022,.021,14.814,.01,brass);
    box(x,31.914,3.272,.059,14.726,.033,dark);
    box(x+.051,31.914,3.258,.036,14.726,.021,glow);
  }
  for(const v of [26.138,29.272,31.957,34.817,37.268]){
    box(-14.664,v,.023,3.524,.012,.008,0x9f8872);
    for(const x of [-15.788,-13.363]){
      box(x,v,3.284,.183,.229,.135,dark);
      box(x,v,3.278,.1,.164,.021,glow);
    }
  }
  for(const v of [32,34.9])for(const s of [-1,1]){
    box(-12.539,v+s*.747,.137,.048,.042,2.493,brass);
    box(-12.562,v+s*.752,.218,.025,.017,2.186,glow);
  }
  person(-13.419,35.982,1.992,0x5e3a3e,'cardigan',1.662);
  caseAt(-13.802,36.295,.524,0x60494b);

  // Concierge and bell service flank the two authored trolleys. The timber
  // screen is freestanding in front of the glazing, not a new exterior wall.
  for(const [x,front]of [[-5.19,true],[-10.89,false]]){
    box(x,59.973,.021,5.365,.109,4.117,walnut);
    lintel(x,59.83,pi,5.196,3.527);
    box(x,58.601,3.493,5.308,2.78,.171,0x48352b);
    if(front)landscape(x,59.792,pi,1.031,4.232,2.054);
    else{
      for(let j=-9;j<=9;j++)box(x+.223*j,59.799,.164,.153,.092,3.146,j%3?0x724830:0x976744);
      box(x,59.693,2.177,3.789,.075,.738,0x332824);
      A.SG('JW MARRIOTT',{u:x,v:59.624,y:2.526,w:2.719,h:.339,f:'N',bg:null,fg:'#edcf98',
        font:'Georgia, serif',bold:false,pxPerM:220});
    }
    desk(x,57.7,front);
    person(x+.146,58.574,pi+.127,front?0x2e333b:0x372e2b,'suit',front?1.701:1.772);
    for(const s of [-1,1]){
      box(x+s*1.267,57.653,3.411,.18,.172,.089,dark);
      box(x+s*1.267,57.653,3.399,.118,.125,.035,glow);
    }
  }
  person(-10.626,56.426,-.077,0x594142,'coat',1.78);
  person(-11.326,56.135,.315,0xad8971,'cardigan',1.608);
  caseAt(-11.807,56.039,.01,0x393f46);
  caseAt(-10.262,56.42,-.19,0x934321,.532);
  person(-6.402,54.251,-1.546,0x342e3a,'suit',1.674);
  person(-3.982,56.474,-.68,0x607061,'shirt',1.718);
  // Two seating groups on the opaque side of the southern wall with an
  // outward view of the pendant. The path around the existing column bases
  // and the bronze screens is untouched.
  for(const [i,x]of [-28.047,-18.675].entries()){
    box(x,60.258,.04,8.789,.168,5.158,walnut);
    for(const s of [-1,1]){
      box(x+s*4.261,60.134,.022,.164,.194,4.849,brass);
      box(x+s*3.457,60.117,.178,.097,.108,3.278,0xb98860);
      box(x+s*3.457,60.039,1.619,.093,.146,.765,glow);
    }
    landscape(x,60.099,pi,1.279,4.963,2.164,i+1);
    sofa(x,59.426,pi,4.878,i?0xa3765f:0x906454);
    for(const s of [-1,1]){
      barrel(x+1.148*s,57.245,-s*.311,0xad9075,{size:1.072});
      consoleTable(x+s*1.164,58.263,0);
    }
    visitor(x+.646,59.376,pi-.193,i?'shirt':'knit',1.674,i?0x953d3e:0x60716f);
    visitor(x-1.148,57.245,.393,i?'cardigan':'suit',1.693,i?0x414051:0x6d4c3e);
    if(i)caseAt(x+1.337,59.158,.965,0x493930);
  }
  for(const z of [44.7,52.3]){
    const x=-26.758;
    shade(x,z,.566,1.298,0,.06);
    box(x,z,.029,.55,2.119,.229,dark);
    profile(x,z,.218,[[0,.532,2.203],[.059,.603,2.356],[.194,.603,2.379],[.228,.576,2.341]],0x9a765e);
    visitor(x,z+.334,1.49,z>50?'cardigan':'knit',1.67,z>50?0x555767:0x974142);
  }
  barrel(-16.586,52.827,-2.099,0x896651);
  visitor(-16.586,52.827,-2.099,'suit',1.691,0x363335);
  caseAt(-16.179,52.425,.937,0x8d6b44);
}

export function valetLounge(K,A,{counter:x,v,west}){
  const {box,round,rod,profile,person,visitor,barrel,sofa,shade,landscape,sign,caseAt}=hall(K,A);
  const z=v+3.4;
  // A shallow back bar with separate espresso machine, grinder, pastry
  // labels and china. The glazed pastry case and coffee counter remain.
  box(x,v+1.189,.029,4.308,.775,1.119,walnut);
  box(x,v+1.212,1.139,4.426,.894,.062,slate);
  for(const h of [1.737,2.207]){
    box(x,v+.932,h,4.31,.406,.048,0x94664b);
    box(x,v+1.082,h-.037,4.129,.062,.04,glow);
    for(let i=0;i<16;i++){
      const a=x-1.891+.252*i;
      round(a,v+.991,h+.051,.077,.242,i%3?0x633f31:0x3b3934,9);
      round(a,v+.991,h+.106,.079,.128,i%5?0xc09870:0xe2d4bb,9);
      round(a,v+.991,h+.308,.081,.03,gold,9);
    }
  }
  for(let i=0;i<2;i++){
    const a=x-1.663+i*1.633;
    box(a,v+1.273,1.201,.516,.463,.137,black);
    box(a,v+1.081,1.263,.469,.222,.351,brass);
    box(a,v+1.249,1.512,.549,.444,.133,slate);
    for(const s of [-1,1]){
      round(a+s*.111,v+1.392,1.421,.035,.107,brass,8);
      round(a+s*.111,v+1.406,1.347,.054,.068,light,10);
    }
  }
  sign(['에스프레소  ·  카페 라떼','COFFEE   /   TEA   /   PASTRY'],x+1.253,v+1.322,1.628,1.13,.527,'S','#201b19','#e8cc9c');
  for(let i=0;i<5;i++){
    const a=x-1.68+.3*i;
    round(a,z+.035,1.228,.097,.031,i%2?0xf3e2c4:0xc0956d);
    round(a,z+.035,1.463,.086,.043,0xe3d1b2);
    round(a,z+.036,1.504,.043,.043,i%2?0x783326:0xaa483f);
    box(a,z+.288,1.127,.152,.017,.078,0xf4e8cd);
  }
  for(const b of [.02,.229,.42,.611,.798]){
    box(x+.704+b*.511,z+.221,1.389,.039,.019,.042,b>.7?glow:brass);
  }
  box(x+.602,z+.223,1.186,.584,.021,.148,0x544a3e);
  for(let i=0;i<23;i++)box(x+2.085-i*.189,z+.513,.154,.022,.035,.669,0x885338);
  box(x,z+.528,.073,4.262,.024,.052,brass);
  shade(x,z,2.312,1.123);
  // A projecting side wall and recessed panels behind the long banquette.
  for(const zz of [v+6.337,v+8.513]){
    box(west+.041,zz,.089,.115,2.041,3.209,0x453129);
    box(west+.129,zz,.192,.063,1.748,2.873,0x684b37);
    for(const dz of [-.811,.811])box(west+.179,zz+dz,.211,.052,.027,2.808,gold);
    for(const dy of [.23,3.005])box(west+.182,zz,dy,.042,1.634,.031,gold);
    box(west+.192,zz,2.274,.141,.313,.542,glow);
  }
  sofa(west+.609,v+7.44,pi/2,4.324,0x986349);
  for(const [i,zz]of [v+6.349,v+8.494].entries()){
    const a=west+1.596;
    shade(a,zz,.973,.751);
    round(a,zz,.046,.306,.049,dark);
    round(a,zz,.091,.065,.473,brass);
    round(a,zz,.559,.473,.047,slate,18,true);
    round(a,zz,.604,.461,.018,gold,18);
    for(const d of [-1,1]){
      round(a+.248*d,zz,.622,.095,.019,light,12);
      round(a+.248*d,zz,.641,.057,.093,light,12);
      round(a+.248*d,zz,.727,.055,.01,0x71452f,12);
    }
    box(a,zz+.112,.629,.137,.131,.007,0xe8ddc6,.389);
    round(a,zz+.218,.628,.047,.15,brass);
    barrel(west+2.526,zz,-1.584,0xae8569);
    visitor(west+.703,zz,1.476,i?'knit':'cardigan',i?1.66:1.735,i?0x704246:0x677066);
    if(i)visitor(west+2.514,zz,-1.451,'suit',1.723,0x485460);
  }
  person(x+.942,z+1.117,-2.958,0x835246,'coat',1.713);
  caseAt(x+1.412,z+1.251,.332,0x553c32);
  person(x-1.302,z+1.202,pi-.069,0x75747c,'shirt',1.682);
  person(4.262,70.922,-1.244,0x4a4038,'suit',1.704);
  caseAt(4.553,71.341,.588,0x99624c);
}

export function retailLink(K,A){
  const {box,round,person,sign,landscape}=hall(K,A);
  // Reuse the authored retail ad panels and jewellery cases. All new
  // surfaces sit off the circulation centre lines, including the escalator
  // recess where the usable width is reduced to 1.93 m.
  const wall=(a,b,c,d,angle)=>{
    const length=Math.hypot(c-a,d-b),x=(a+c)*.5,z=(b+d)*.5;
    const dx=Math.sin(angle),dz=Math.cos(angle);
    const piece=(depth,y,w,h,c)=>box(x+depth*dx,z+depth*dz,y,length,w,h,c,angle);
    piece(.117,.009,.075,.122,0x6c4937);
    piece(.129,.144,.024,.015,gold);
    piece(.145,3.147,.155,.172,walnut);
    piece(.234,3.124,.031,.032,glow);
    piece(.526,.006,.042,.006,0x755239);
    piece(.576,.006,.027,.007,0xc7b090);
    piece(.544,3.353,.027,.056,brass);
    const count=Math.floor(length/2.43);
    for(let j=1;j<count;j++){
      const u=a+(c-a)*j/count+dx*.106,v=b+(d-b)*j/count+dz*.106;
      box(u,v,.165,.011,.013,2.966,0x9f785c,angle);
    }
  };
  wall(-.692,56.5,24.238,56.5,0);
  wall(3.736,60.45,26.896,60.45,pi);
  wall(27.05,29.303,27.05,60.237,-pi/2);
  wall(24.25,42.063,24.25,56.395,pi/2);
  wall(25.12,31.117,25.12,41.326,pi/2);
  // Direction signs face the approach to each turn, never the back of
  // the opaque return. Two original fittings remain in every long view.
  landscape(1.417,56.635,0,.831,3.061,1.414,2);
  sign('신세계백화점 2층   →',1.414,56.782,2.71,2.363,.311,'S','#382b25','#fce5bc');
  sign(['←  신세계백화점','DEPARTMENT STORE'],26.821,58.536,1.968,2.058,.505,'W','#352920','#f7ddb5');
  sign(['JW MARRIOTT','정문  ·  연회장    ←'],-.701,58.536,1.981,2.105,.504,'E','#332720','#ecd3a6');
  for(const u of [6.55,14.07]){
    for(const s of [-1,1])box(u+s*.618,56.681,.042,.036,.094,3.031,brass);
    box(u,56.691,2.886,1.226,.088,.051,walnut);
    box(u,56.682,.133,1.233,.123,.116,walnut);
  }
  for(const u of [9.02,15.17,21.33]){
    for(const s of [-1,1])box(u+s*.701,60.314,.099,.028,.073,2.334,brass);
    box(u,60.304,1.923,1.479,.161,.123,walnut);
    box(u,60.195,1.906,1.371,.035,.036,glow);
  }
  for(const a of [5.274,11.093,16.893,22.714]){
    box(a,58.462,.01,.047,2.663,.009,0x9b8063);
    for(const s of [-1,1])round(a,58.468+s*1.109,3.276,.058,.104,glow,8);
  }
  person(15.423,59.597,-.152,0x783f42,'cardigan',1.619);
  person(6.409,57.487,pi-.065,0x3e404c,'suit',1.749);
  person(26.446,50.53,-.079,0x645f57,'shirt',1.681);
}

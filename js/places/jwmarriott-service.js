// Support floors are not covered by the hotel's visitor photos. Retain
// the plan and the public wayfinding, infer the loose equipment. The
// fitted partitions are supplied by the caller. All furniture uses metres.
import {finish} from './jwmarriott-trim.js';
import {diningFurniture} from './jwmarriott-seating.js';

const pi=Math.PI;
const steel={tex:'metal',color:0xa8aba9},frame=0x595654,greige=0xa6947f,shadow=0x2c2c2e;
const trim={tex:'metal',color:0xc3c2bf},honey='jwHoney',walnut='jwWalnut';
const white=0xedeae2,green=0x52685e,coal=0x36383d,linens=[0xefeddf,0xcac1b2,0xbbc7cb,0xd0aca4];
const cream={tex:'emit',color:0xfff5df},cool={tex:'emit',color:0xe7f0f5};
const shirts=[0x30353d,0xc5bfad,0xa08a7d,0xe7e2db,0x5c6674,0x644943,0xb3aaa6];

export function service(K,A){
  const f=finish(K,A),seats=diningFurniture(K,A);
  const {box,solidBox,profile,place,round,rod}=f,{shade,visitor}=seats;
  // Face the desk's keyboard toward positive local z. Clamp the CPU and
  // loose cabling to the left rail, off the floor and away from the knees.
  function desk(x,z,r,index,occupied=true){
    const at=place(x,z,r),p=(a,d,b,w,l,h,c)=>box(...at(a,d),b,w,l,h,c,r);
    const deskTop=index%2?0xdac6a9:0xe7ded0;
    shade(x,z,.987,.593,r);
    solidBox(x,z,.694,1.64,.782,.059,deskTop,r);
    p(0,-.321,.346,1.507,.054,.357,0xb9b6ad);
    for(const s of [-1,1])p(.738*s,0,.021,.058,.731,.673,0x8e918f);
    p(-.506,-.023,.109,.345,.615,.564,0xafb1b0);
    for(let j=0;j<3;j++){
      p(-.506,.293,.129+j*.175,.311,.023,.164,0xece9df);
      p(-.506,.312,.237+j*.175,.111,.027,.024,frame);
    }
    p(.081,-.117,.754,.291,.191,.017,coal);
    p(.081,-.127,.769,.046,.043,.203,frame);
    p(.081,-.106,.864,.577,.038,.348,coal);
    p(.081,-.083,.885,.545,.013,.302,occupied?0x698089:0x2b3337);
    if(occupied){
      p(.058,-.074,.921,.291,.009,.213,0xc7cecc);
      for(let j=0;j<6;j++)p(.024,-.063,.942+j*.031,.154+.057*(j%3),.007,.013,0x62777b);
    }
    p(.074,.175,.754,.406,.141,.026,frame);
    for(let j=0;j<4;j++)p(.067,.139+j*.026,.779,.381,.013,.007,0x938a7e);
    p(.401,.166,.757,.088,.126,.036,coal);
    for(let j=0;j<6;j++)p(-.543+j*.013,.136-j*.012,.754+j*.009,.244,.32,.009,j%2?white:greige);
    round(...at(.641,-.18),.755,.052,.118,index%2?greige:green,9);
    round(...at(.641,-.18),.874,.043,.003,0x4e3728,9);
    const [u,v]=at(.081,.765);
    seats.barrel(u,v,r+pi,occupied?0x565b5e:0x796951,{size:.864,back:.884});
    if(occupied)visitor(u,v,r+pi+(index%2?.09:-.069),index%2?'shirt':'suit',1.645+index%4*.027,shirts[index%7]);
  }
  function doorBay(x,z,s,name){
    const face=s>0?'E':'W';
    for(const k of [-1,1]){
      box(x+s*.083,z+k*.798,.014,.164,.119,2.439,frame);
      box(x+s*.168,z+k*.799,.31,.024,.098,.571,steel);
    }
    box(x+s*.104,z,2.412,.142,1.702,.093,0x50514e);
    box(x+s*.192,z,2.429,.038,1.566,.019,cool);
    box(x+s*.159,z+1.242,1.241,.057,.505,.598,green);
    f.sign(name,x+s*.197,z+1.242,1.553,.452,.469,face,null,'#f1f0e1');
  }
  function bumper(x,z0,z1){
    box(x,(z0+z1)/2,.019,.092,z1-z0,.144,0x6f736e);
    box(x,(z0+z1)/2,.699,.095,z1-z0,.087,0x707674);
    box(x,(z0+z1)/2,.783,.109,z1-z0,.021,steel);
  }
  // A horizontal disk rodded to a y-z or x-y plane. Fill the face and
  // retain a hard edge on the rolled steel rim.
  function wheel(x,z,h,r,depth,colour,face,axis='x',segments=12){
    const vertex=(angle,t)=>f.vertex(x+(axis==='x'?t:r*Math.cos(angle)),h+r*Math.sin(angle),
      z+(axis==='x'?r*Math.cos(angle):t));
    for(let i=0;i<segments;i++){
      const a=i*2*pi/segments,b=(i+1)*2*pi/segments,m=(a+b)*.5;
      const edge=t=>[vertex(a,t),vertex(b,t)];
      const c=Math.cos(m);
      f.patch(colour,[...edge(depth),...edge(-depth).reverse()],axis==='x'?0:c,Math.sin(m),axis==='x'?c:0);
      for(const s of [-1,1]){
        const centre=f.vertex(x+(axis==='x'?depth*s:0),h,z+(axis==='x'?0:depth*s));
        f.patch(face,[...edge(depth*s),centre,centre],axis==='x'?s:0,0,axis==='x'?0:s);
      }
    }
  }
  function cart(x,z,i){
    const top=i%3?0xbaac92:0x708493;
    shade(x,z,.714,.814);
    for(const a of [-1,1])for(const d of [-1,1]){
      const u=x+.346*a,v=z+.412*d;
      wheel(u,v,.097,.084,.028,frame,shadow,'x',7);
      box(u,v,.117,.044,.054,.141,steel);
    }
    solidBox(x,z,.196,.846,1.077,.079,steel);
    profile(x,z,.264,[[0,.761,1],[.687,.837,1.093],[.742,.906,1.148,0,0,steel]],top);
    box(x,z-.592,.831,.59,.031,.113,white);
    for(const s of [-1,1])round(x+s*.381,z+.56,.223,.018,.879,steel,6);
    rod([x-.381,1.101,z+.56],[x+.381,1.101,z+.56],.018,steel);
    for(let j=0;j<3;j++){
      profile(x+.012*j,z+.34*(j-1),.993,[[0,.697,.338],[.079+j*.024,.648,.331],[.126+j*.024,.596,.289]],
        linens[(j+i)%4],{n:8});
    }
  }
  function lockers(x,z,number,r,colour,skipBench=false){
    const at=place(x,z,r),w=number*.518;
    solidBox(x,z,.096,w,.546,1.867,frame,r);
    box(x,z,.035,w-.09,.519,.109,shadow,r);
    box(x,z,1.951,w+.033,.627,.033,steel,r);
    for(let j=0;j<number;j++){
      const a=(j+.5)*.518-w/2;
      box(...at(a,.287),.138,.497,.042,1.784,j%5?colour:0x859696,r);
      box(...at(a-.16,.318),1.048,.064,.041,.157,coal,r);
      box(...at(a-.157,.346),1.067,.033,.023,.084,trim,r);
      box(...at(a,.314),1.684,.203,.03,.059,0xcfcbbf,r);
      for(let k=0;k<3;k++)box(...at(a,.314),.284+k*.028,.193,.017,.011,0x3b4849,r);
    }
    if(skipBench)return;
    for(let i=0;i<2;i++){
      const a=(i-.5)*w*.436;
      solidBox(...at(a,1.309),.356,w*.389,.409,.083,0xa07752,r);
      for(const side of [-1,1])box(...at(a+side*w*.16,1.309),.021,.055,.333,.366,steel,r);
      for(let j=-1;j<=1;j++)box(...at(a,1.309+j*.119),.428,w*.392,.098,.028,0xc49364,r);
    }
  }
  return {...seats,...f,desk,bumper,doorBay,wheel,cart,lockers};
}

function stockroom(f){
  const {box,round,rod,solidBox,wheel,shade,person,sign}=f;
  for(const [i,x]of [6.434,8.718,11.042,13.332,15.549].entries())for(const z of [2.391,4.433,6.524]){
    shade(x,z,.616,.624);
    // Nest the chair frames slightly inside one another and fan their
    // backs, rather than stacking six rigid boxes on end.
    for(let j=0;j<6;j++){
      const h=.429+j*.119,a=x+.028*j,v=z+j*.036;
      const part=j?box:solidBox;
      part(a,v,h,.498,.438,.063,i%2?0x58453e:0x80594b);
      box(a,v-.213,h+.397,.412,.049,.028,greige);
      box(a,v-.214,h+.119,.391,.039,.307,i%2?0x766354:0xaf8e72);
      for(const s of [-1,1]){
        rod([a+s*.203,h,v-.183],[a+s*.186,h+.423,v-.214],.017,steel,5);
        for(const k of [-1,1])rod([a+s*.222,h-.4,v+k*.229],[a+s*.19,h,v+k*.164],.018,trim,5);
      }
    }
  }
  for(let i=0;i<4;i++){
    const x=7.266+i*2.718;
    solidBox(x,12.08,.146,1.765,.698,.093,frame);
    for(const k of [-1,1])for(const side of [-1,1]){
      wheel(x+k*.729,12.08+side*.236,.101,.088,.031,shadow,steel,'x',7);
      round(x+k*.531,12.08+side*.301,.183,.021,.899,steel,6);
    }
    for(let j=0;j<4;j++){
      const z=11.854+j*.141;
      wheel(x,z,1.056,.823,.041,0x675040,j%2?0xa88b6c:0xb69779,'z',20);
      box(x,z+.046,1.066,.463,.022,.126,frame);
    }
    rod([x-.517,1.062,12.374],[x+.517,1.062,12.374],.021,steel);
  }
  solidBox(11.72,14.4,.729,6.267,.927,.063,0xc2a180);
  for(const x of [8.709,14.732])box(x,14.401,.022,.112,.836,.725,frame);
  for(let k=0;k<6;k++)box(9.57+k*.466,14.379,.797,.417,.492,.37,0x9b815f);
  person(16.66,12.797,-2.021,0x494d55,'shirt',1.755);
  sign('연회 창고',11.434,15.087,2.561,1.688,.349,'N');
}
function linen(f){
  const {solidBox,box,cart,profile,person}=f;
  for(const [i,x]of [24.018,27.871,32.174].entries())for(const z of [4.414,12.72]){
    const length=z<8?6.719:3.267,n=z<8?8:4;
    for(let j=0;j<5;j++){
      const b=.133+j*.492;
      (j?box:solidBox)(x,z,b,.833,length,.045,steel);
      for(let k=0;k<n&&j<4;k++){
        if((i+j*3+k*7)%11===2)continue;
        const v=z+((k+.5)/n-.5)*length;
        const h=.204+.049*((j+2*k+i)%4);
        profile(x-.013,v,b+.048,[[0,.639,.697],[h,.687,.649],[h+.017,.622,.591]],linens[(j+(k%2))%4],{n:8});
        for(let t=1;t<4;t++)box(x-.356,v,b+.034+t*h*.246,.015,.576,.007,0xb9ae9d);
      }
    }
    for(const t of [-.5,0,.5])for(const s of [-1,1])box(x+.386*s,z+length*t,.026,.041,.059,2.212,steel);
  }
  for(const [i,z]of [4.336,6.871,12.223].entries())cart(22.506,z,i);
  person(25.271,5.258,1.304,0xd4c4ac,'shirt',1.67);
}
function laundry(f){
  const {solidBox,box,cart,wheel,person,round}=f;
  for(let i=0;i<8;i++)cart(23.192+(i%4)*2.234,29.966+Math.floor(i/4)*2.062,i);
  for(let i=0;i<4;i++){
    const x=32.018,z=30.919+i*2.315;
    solidBox(x,z,.038,1.59,1.771,1.853,steel);
    box(x-.8,z,.173,.099,1.678,1.607,0xbabbba);
    box(x-.868,z,1.406,.089,1.601,.309,coal);
    box(x-.919,z+.129,1.463,.037,.601,.182,0x6c8588);
    for(let j=0;j<5;j++)box(x-.917,z-.657+j*.112,1.508,.033,.066,.077,j%3?white:green);
    wheel(x-.889,z,.801,.548,.048,trim,0x717779,'x',20);
    wheel(x-.948,z,.801,.494,.027,coal,0x293439,'x',20);
    wheel(x-.978,z,.801,.411,.009,0x273235,0x394746,'x',18);
    wheel(x-1.013,z+.107,.861,.266,.01,0x435153,0x4d5d62,'x',12);
    box(x-1.007,z+.485,.683,.083,.097,.238,trim);
  }
  for(let i=0;i<3;i++)cart(22.919+2.603*i,38.31,i%2);
  person(29.662,35.683,1.723,0xaba79d,'shirt',1.649);
  for(const x of [23.34,26.229,29.158]){
    solidBox(x,39.65,.084,2.789,.677,.769,steel);
    for(let j=0;j<6;j++)round(x-.928+j*.381,39.656,.859,.102,.285,linens[(j+2)%4],9);
  }
}
function canteen(f){
  const {box,solidBox,round,profile,barrel,visitor,person,sign}=f;
  solidBox(6.151,55.38,.056,1.08,7.633,.891,0xaca9a3);
  box(6.151,55.38,.934,1.19,7.686,.066,steel);
  box(6.309,55.38,1.452,.676,7.521,.047,trim);
  box(6.372,55.38,1.432,.279,7.492,.033,cream);
  for(const z of [51.759,54.023,56.31,58.964])round(6.044,z,.998,.021,.468,steel,6);
  for(let i=0;i<8;i++){
    const z=52.248+i*.877;
    box(6.253,z,1,.639,.766,.042,shadow);
    box(6.251,z,1.029,.587,.714,.021,steel);
    for(let j=0;j<16;j++){
      const x=6.051+.137*(j%4),v=z-.235+.154*Math.floor(j/4);
      round(x,v,1.049,.075,.041+(i+j)%3*.023,[0xcb8142,0x7c894e,0xcdad79,0xa64c27][i%4],6);
    }
  }
  sign('직원 식당',5.023,55.339,2.297,1.914,.389,'E');
  person(5.249,54.096,1.564,0xece7db,'shirt',1.733);
  person(7.472,53.391,-1.475,0x4c4843,'shirt',1.684);
  for(const [i,x]of [9.245,11.866,15.826,18.393].entries())for(const [j,z]of [52.062,55.248,58.482].entries()){
    solidBox(x,z,.694,1.59,.783,.064,0xe3d0b7);
    for(const s of [-1,1])box(x+s*.632,z,.013,.076,.719,.698,steel);
    for(const s of [-1,1])for(const k of [-1,1]){
      const u=x+k*.409,v=z+s*.778,r=s>0?pi:0,t=i*17+j*7+k*3+s+17;
      barrel(u,v,r,i%2?0x877764:0x6d7474,{size:.824,back:.795});
      if(t%7>1)continue;
      visitor(u,v,r,'shirt',1.628+.024*(t%6),shirts[t%7?i+2:j]);
      box(u,z+s*.187,.759,.583,.364,.036,steel);
      round(u+.117,z+s*.154,.794,.102,.056,white,10);
      round(u+.117,z+s*.154,.851,.082,.008,0xcf9b66);
      for(let l=-1;l<=1;l++)round(u-.103,z+s*.174+l*.097,.796,.041,.023,l?0xa74f32:green,7);
    }
  }
}
export function backstage(K,A){
  const f=service(K,A);
  const {box,solidBox,round,sign,person,desk,doorBay,bumper,lockers}=f;
  // Protect the full width of the 3 m circulation spine and both cross-aisles.
  for(const [x,z,s,t]of [[18,10,1,'창고'],[21,10,-1,'린넨'],[18,23.2,1,'연회'],[21,20.2,-1,'탈의'],[21,34.2,-1,'세탁']])
    doorBay(x,z,s,t);
  for(const [x,ranges]of [[18.114,[[.3,9.11],[10.881,15.133],[18.3,22.311],[24.103,28.134]]],
    [20.883,[[.25,9.102],[10.894,15.12],[18.302,19.291],[21.082,33.292],[35.107,50.124]]]])
    for(const [a,b]of ranges)bumper(x,a,b);
  box(19.5,25.103,3.211,2.849,49.849,.091,0xdddcd3);
  for(let j=0;j<15;j++){
    const z=1.766+j*3.334;
    box(19.5,z,3.144,.477,1.511,.091,0x817f77);
    box(19.5,z,3.129,.381,1.399,.031,cool);
    for(const s of [-1,1])box(19.5+s*1.183,z,.013,.052,3.332,.009,green);
  }
  for(const z of [13.737,26.819,36.672,47.961]){
    box(19.5,z,2.526,1.821,.067,.337,0x435850);
    for(const s of [-1,1])round(19.5+s*.633,z,2.839,.014,.383,steel,6);
    sign(z>26?'린넨실   ↑   연회 창고':'린넨실   ·   연회 창고',19.5,z+.043,2.699,1.716,.281,'S',null);
    sign('직원 식당   ↑',19.5,z-.043,2.699,1.548,.251,'N',null);
  }
  for(const [x,z,d,w]of [[11.438,7.614,14.977,13],[27.057,7.614,14.977,11.92],[11.459,21.17,5.668,13],
    [26.994,22.83,8.995,11.876],[27.042,34.161,11.798,11.861],[12.513,55.297,9.917,14.978]]){
    box(x,z,3.461,w,d,.166,0xe8e6df);
    for(let u=x-w*.361;u<x+w*.44;u+=w*.243)for(let v=z-d*.336;v<z+d*.433;v+=3.468){
      box(u,v,3.396,1.438,.362,.083,0x83827e);
      box(u,v,3.379,1.322,.274,.027,x<16&&z>48?cream:cool);
    }
  }
  stockroom(f);
  linen(f);
  for(const [j,z]of [19.889,22.157].entries())for(const [i,x]of [7.491,11.162,14.516].entries())
    desk(x,z,0,j*3+i,(i+j)%3!==1);
  for(const z of [21.354,24.182,27.033])lockers(27.402,z,18,pi,0x73868b,z<22);
  person(30.164,20.248,-.238,0x3d4850,'shirt',1.68);
  laundry(f);
  canteen(f);
  person(20.323,16.706,-1.257,0x263d4b,'shirt',1.718);
  person(25.814,17.442,2.557,0x5a5452,'shirt',1.664);
  person(20.194,36.48,2.597,0x637572,'shirt',1.647);
}

// Only shops associated with a reported unit receive a staffed interior.
// Room sizes follow the sales plan. Furniture arrangements are estimates.
import {doorDrum,garment,originalPrint,sideDesign,tray} from './onebailey-fitting.js';
import {plant,coffee,pos,priceTab,bottle,loaf,lunch,pendant,seat,lowShelf} from './onebailey-merch.js';

const white=0xf6f4ed,cream=0xe9dfcb,ink=0x232827,slate=0x494b45,brass=0xb8945a;
const silver={tex:'metal',color:0x999e9c,gloss:.5},oak={tex:'wood',color:0xbb9369};
const wood={tex:'wood',color:0x78513a},warm={tex:'emit',color:0xfff3de},mirror={color:0x9eafb3,gloss:.54};
const colours=[0x8e6b57,0xb7aa8b,0x526b66,0x8c5d55,0x527183,0xe0d8c2];
const pi=Math.PI;

export function displayWindow(F){
  const {w,d,i,B,T,accent,tone}=F;
  const span=w-.409,t=Math.min(d-.34,1.462);
  B(0,.696,.016,span,1.033,.261,tone);
  B(0,.696,.277,span+.081,1.096,.071,accent);
  B(0,t,.339,w-.214,.131,2.101,F.lining);
  B(0,.812,2.352,span+.072,1.203,.159,tone);
  B(0,.529,2.331,span-.097,.113,.027,warm);
  B(0,.224,.059,span,.114,.037,ink);
  if(i%7===2){
    // Closed roller grille in a few units. No labels indicating vacancy.
    B(0,.216,.348,w-.17,.051,2.029,steel);
    for(let j=0;j<17;j++)B(0,.177,.396+j*.117,w-.236,.046,.026,silver);
    B(0,.164,.348,w-.142,.087,.079,ink);
    return;
  }
  const n=Math.max(1,Math.floor(span/1.317));
  for(let j=0;j<n;j++){
    const a=(j+.5)*span/n-span*.5,width=span/n-.067;
    const c=colours[(i+j)%6],h=(i%3)*.093;
    B(a,.831,.346,width*.782,.523,.181+h,i%3?oak:ink);
    const base=.527+h;
    if(i%3===0){
      // Display plinths in the unverified bays carry unbranded ceramics.
      for(let k=-1;k<=1;k++){
        const x=a+k*width*.207,r=.118-.027*Math.abs(k);
        T(x,.786,base,r,.211+(k+1)*.071,k?c:white,9);
        T(x,.786,base+.207+(k+1)*.071,r*.76,.108,k?c:white,9);
        T(x,.786,base+.307+(k+1)*.071,r*.83,.022,k?c:white,9);
      }
    }else if(i%3===1){
      for(let k=0;k<3;k++){
        B(a+.083*Math.sin(k),.784,base+k*.104,width*.511,.329,.099,colours[(i+k)%6]);
        B(a,.61,base+.036+k*.104,.111,.018,.066,cream);
      }
      B(a,t-.107,1.154,width*.726,.062,.957,wood);
      B(a,t-.159,1.184,width*.68,.064,.891,white);
      B(a,t-.203,1.266,width*.519,.041,.682,c);
    }else{
      plant(F,a,.829,base,.929);
      for(let k=0;k<6;k++)B(a+(k-2.5)*width*.147,t-.066,.758,.034,.061,1.337,accent);
    }
  }
}

const steel=0x808683;
function registerDesk(F,u,v,width,sign,depth=.808){
  const {B,S,tone,accent}=F;
  B(u,v,.019,width-.14,depth-.081,.131,ink);
  B(u,v,.124,width,depth,.788,tone,true);
  B(u,v,.899,width+.053,depth+.084,.078,cream);
  B(u,v-depth*.502,.806,width-.073,.032,.048,accent);
  B(u,v-depth*.5,.164,width,.033,.051,accent);
  const n=Math.round(width/.211);
  for(let j=0;j<n;j++)B(u+(j+.5)*width/n-width*.5,v-depth*.5-.021,.199,.036,.028,.604,accent);
  if(sign){
    const w=Math.min(width-.133,2.096);
    B(u,v-depth*.5-.061,.313,w,.086,.39,ink);
    S(sign,u,v-depth*.5-.116,.517,w-.213,.216);
  }
}
function menu(F,v,u,width,label,a=0){
  const {S,B}=F;
  B(u,v,1.394,width,.085,1.131,ink);
  const category={coffee:['커피','차','음료'],cafe:['커피','차','음료'],pizza:['피자','사이드','음료'],rice:['쌀밥','덮밥','식사'],
    rolls:['김밥','면','식사'],salad:['샐러드','샌드위치','수프','보울','드레싱','음료','빵'],
    korean:['식사','면'],dining:['식사','일품']};
  S(category[F.b.type]?.[a]??label,u,v-.059,2.324,width-.142,.198,'#f6dfaf');
  for(let j=0;j<5;j++){
    const y=1.527+.139*j;
    B(u-width*.153,v-.051,y,width*(.336+.093*Math.cos(j+a)),.029,.033,j%2?white:cream);
    B(u+width*.304,v-.048,y,width*.166,.028,.044,cream);
  }
}
function customer(F,u,v,angle,i=0){
  F.person(u,v,angle,{shirt:colours[i%6],h:1.578+.041*(i%6),browse:true,outfit:i%2?'knit':'jacket'});
}
function staff(F,u,v,i=0){
  F.person(u,v,.076*Math.sin(i),{shirt:i%2?0xddd3b8:0xe8e3da,pants:0x373e42,h:1.618+.026*(i%5),outfit:'shirt'});
}

// Keep all three imported displays and their glass panels unchanged.
// Lighting, wrapping, floor kerbs and queuing space sit outside the GLBs.
export function originalShop(F){
  const {B,T,S,w,d,b,person}=F;
  const coffeeBar=b.id==='B101',baked=b.id==='B110',face=b.id==='B150'?1:-1;
  const accent=coffeeBar?0xe8b938:baked?0xb98a59:0x795643;
  const tone=coffeeBar?0x284574:baked?0x866340:0x875d4a;
  const post=w*.5-.164;
  for(const s of [-1,1]){
    B(s*post,.065,.047,.127,.105,2.576,tone);
    B(s*(post-.067),.042,.072,.031,.079,2.481,accent);
    B(s*(post+.016),d*.5,.144,.074,d-.073,.148,tone);
    B(s*post,d*.5,2.926,.213,d-.068,.155,tone);
    B(s*post,d*.5,2.913,.097,d-.119,.022,warm);
    for(let j=0;j<3;j++){
      const z=(j+.644)*d/3.569;
      B(s*(w*.5-.113),z,1.299,.076,.481,.948,accent);
      B(s*(w*.5-.159),z,1.347,.046,.417,.811,cream);
      B(s*(w*.5-.187),z,1.483,.025,.344,.592,tone);
      originalPrint(F,s,s*(w*.5-.207),z,j);
    }
  }
  B(0,-.071,2.518,w-.113,.053,.041,tone);
  B(0,-.053,3.116,w-.077,.119,.044,accent);
  B(0,.191,.009,w-.331,.048,.013,brass);
  for(const u of [-.276,.276])pendant(F,w*u,1.283,2.269,tone);
  if(coffeeBar){
    const a=-w*.423;
    for(let j=0;j<5;j++){
      const v=.713+.201*j;
      T(a,v,.97,.066,.116+.026*j,white,10);
      for(let k=0;k<3;k++)T(a,v,1.059+.026*j+k*.015,.071,.009,accent,9);
    }
    B(a+.128,1.146,.97,.103,.592,.069,wood);
    S('픽업',a, .505,.728,.38,.159,'#26344f','#f9d44d');
  }else{
    const x=w*.423*face;
    for(const z of [1.112,baked?2.356:2.021]){
      const y=baked?.991:.873;
      priceTab(F,x,z-.313,y);
      B(x-.031,z-.411,y-.069,.327,.052,.043,brass);
    }
  }
  if(baked){
    // Separate rear wrapping station behind the existing main display.
    registerDesk(F,0,d-.768,w-.51,'포장');
    for(let j=0;j<4;j++){
      B(-.945+.578*j,d-.731,.981,.469,.411,.257,j%2?cream:oak);
      B(-.945+.578*j,d-.731,1.216,.49,.426,.056,leather);
    }
    staff(F,.457,d-2.027,3);
    customer(F,w*.347,2.113,-2.78,4);
  }
  if(coffeeBar)person(w*.313,1.743,pi+.519,{shirt:0x9b8170,h:1.647,outfit:'knit'});
}

const leather=0x795743;
function beauty(F){
  const {B,T,D,w,d,b,tone,accent,S}=F;
  const nail=b.type==='nail';
  registerDesk(F,0,d-1.504,w-.682,b.title);
  pos(F,-.317,d-1.567,.98);
  B(0,d-.176,1.413,w-.404,.078,1.154,wood);
  S(b.title,0,d-.235,2.097,w-.617,.341);
  staff(F,.23,d-.651,2);
  for(const side of [-1,1]){
    const u=side*(w*.5-.173);
    const count=nail?3:2;
    for(let j=0;j<count;j++){
      const v=1.397+j*(nail?1.791:2.609);
      B(u,v,.098,.123,1.316,2.461,tone);
      B(u-side*.083,v,.941,.074,1.246,1.551,mirror);
      B(u-side*.22,v,.768,.527,1.229,.107,oak,true);
      B(u-side*.129,v,2.429,.117,1.264,.063,white);
      for(const s of [-1,1])B(u-side*.137,v+s*.582,1.028,.074,.067,1.398,warm);
      const a=u-side*.691;
      T(a,v,.008,.219,.067,steel,10);
      T(a,v,.068,.064,.336,silver,9);
      B(a,v,.379,.441,.468,.109,nail?cream:leather,true);
      B(a-side*.207,v,.44,.095,.477,.339,accent);
      for(let k=-2;k<=2;k++){
        const p=u-side*.192,z=v+k*.166,h=.071+Math.abs(k)*.027;
        T(p,z,.877,.046,h,colours[(k+j+4)%6],8);
        T(p,z,.873+h,.031,.062,nail?cream:ink,7);
      }
      if(nail)D(u-side*.297,v-.281,.882,.142,.111,.104,cream,9);
      if(j===1&&side===-1)F.person(a,v,side*pi/2,{sit:true,h:nail?1.654:1.692,shirt:0x807a7a,outfit:'knit'});
    }
  }
}

function hair(F){
  const {B,T,person,w,d,tone,accent}=F;
  const half=w/2;
  registerDesk(F,0,3.678,3.681,'JUNO HAIR');
  pos(F,-.801,3.571,.983);
  plant(F,1.277,3.586,.982,.627);
  staff(F,.413,4.427,2);
  customer(F,-.186,2.631,pi-.294,5);
  for(const side of [-1,1]){
    const u=(half-1.136)*side;
    B(u,d-.637,.013,1.976,.491,2.685,oak,true);
    lowShelf(F,u,d-.93,.519,1.791,5,'beauty');
    for(let j=0;j<4;j++){
      const x=side*(3.127+j*1.588),z=5.208;
      B(x,z,.013,1.543,.346,2.72,tone,true);
      for(const s of [-1,1]){
        B(x,z+s*.224,.711,1.284,.084,1.926,brass);
        B(x,z+s*.274,.782,1.202,.026,1.77,mirror);
        for(const k of [-1,1])B(x+k*.588,z+s*.302,.891,.029,.044,1.619,warm);
        B(x,z+s*.379,.812,1.3,.527,.081,accent);
        T(x+.427,z+s*.513,.888,.051,.193,ink,8);
        T(x+.427,z+s*.513,1.077,.021,.056,silver,6);
        const v=z+s*1.086;
        T(x,v,.009,.277,.044,silver,10);
        T(x,v,.041,.076,.38,steel,8);
        B(x,v,.405,.598,.571,.091,ink,true);
        B(x,v+s*.253,.479,.562,.092,.476,ink);
        for(const k of [-1,1])B(x+k*.283,v,.462,.069,.429,.272,tone);
        if((j===2&&s<0||j===0&&s>0)&&side===1){
          person(x,v,s<0?pi:0,{sit:true,shirt:colours[j+2],h:1.681});
          person(x+.171,v+s*.626,s<0?pi:0,{outfit:'suit',shirt:0x393a3e,h:1.715});
        }
      }
      seat(F,x,1.019,-1,leather);
      pendant(F,x,2.416,2.277,tone);
    }
    plant(F,side*2.387,1.747,.011,1.357);
  }
}

function laundry(F){
  const {B,T,S,w,d,accent}=F;
  const short=d<5,z=d-(short?1.413:1.916);
  registerDesk(F,0,z,w-.953,'세탁 · 수선',short?.584:.798);
  pos(F,-.317,z,.981);
  staff(F,.347,d-(short?.847:.975),1);
  const n=Math.max(3,Math.floor((w-.698)/.171));
  for(let j=0;j<n;j++){
    const u=(j+.5)*(w-.714)/n-(w-.714)*.5;
    const h=.913+.188*Math.sin(j*1.71);
    garment(F,u,d-.377,h,Math.floor(j*.561));
  }
  B(0,d-.377,2.391,w-.226,.061,.067,silver);
  for(const k of [-1,1])B(k*(w*.5-.196),d-.377,.079,.061,.084,2.378,steel);
  S('의류 관리',0,d-.177,2.722,w*.531,.214,'#334c58');
  if(short)return;
  const x=w*.5-.413;
  for(let j=0;j<5;j++){
    const v=1.347+j*.883;
    B(x,v,.028,.559,.823,1.819,accent,true);
    for(let k=0;k<2;k++){
      const h=.467+k*.871;
      B(x-.302,v,h-.334,.064,.701,.714,cream);
      doorDrum(F,x-.341,v,h,j*2+k);
    }
  }
}

function takeaway(F){
  const {B,T,S,w,d,b,i,tone,accent}=F;
  const type=b.type,cafe=type==='cafe',pizza=type==='pizza';
  const compact=d<5,z=compact?d-1.589:d-2.331,width=w-.613;
  registerDesk(F,0,z,width,b.title,compact?.626:.807);
  pos(F,-width*.299,z,.98);
  staff(F,0,d-(compact?.776:1.386),i);
  const n=Math.max(1,Math.floor(width/1.166));
  for(let j=0;j<n;j++)menu(F,d-.231,((j+.5)/n-.5)*width,width/n-.077,b.title,j);
  if(cafe){
    B(.624,z,.981,.887,.487,.423,silver);
    B(.624,z-.223,1.079,.756,.044,.244,ink);
    for(let j=-1;j<=1;j++)coffee(F,.601+j*.197,z-.214,1.126,j);
  }else{
    for(let j=0;j<Math.max(1,Math.floor(width/1.188));j++){
      const a=(j+.5)*.631-width*.173;
      lunch(F,a,z,.979,type,i+j);
    }
  }
  if(compact)return;
  const h=d-1.189;
  B(0,d-.329,.011,w-.417,.517,.861,steel,true);
  B(0,d-.327,.864,w-.337,.586,.089,cream);
  for(const side of [-1,1]){
    T(side*.29,d-.336,.951,.167,.168,silver,10);
    T(side*.29,d-.336,1.118,.18,.031,ink,10);
    B(side*(w/2-.311),h,2.481,.216,1.833,.134,tone);
  }
  if(pizza){
    B(1.629,d-.883,1.283,1.29,.977,1.436,silver);
    B(1.629,d-1.382,1.515,1.021,.046,.393,ink);
    B(1.629,d-1.413,1.587,.931,.036,.227,0xaa5b34);
    B(1.629,d-.782,.953,1.192,.737,.343,tone);
  }
  if(type==='korean'){
    const x=-w*.5+.739;
    for(let j=0;j<3;j++){
      const v=1.542+j*2.771;
      B(x,v,.717,1.019,.741,.079,wood,true);
      T(x,v,.021,.133,.707,ink,8);
      for(const s of [-1,1])seat(F,x,v+s*.644,s,tone);
      lunch(F,x,v,.798,'rice',j);
      pendant(F,x,v,2.047,brass);
    }
    F.person(x,4.958,0,{sit:true,h:1.724,shirt:0x425665});
    return;
  }
  if(cafe||pizza||w>4.14){
    const x=-w*.5+.837;
    for(const v of [1.521,4.042]){
      B(x,v,.716,1.016,.636,.078,oak,true);
      T(x,v,.018,.081,.705,ink,8);
      T(x,v,.014,.291,.026,ink,9);
      for(const s of [-1,1])seat(F,x,v+s*.615,s,cafe?accent:leather);
      if(cafe)coffee(F,x,v,.797,1);else lunch(F,x,v,.798,type,i);
      pendant(F,x,v,2.18,tone);
    }
    F.person(x,2.136,0,{sit:true,h:1.658,shirt:colours[i%6]});
    customer(F,w*.155,z-.963,-pi+.347,i);
  }else{
    const x=w*.5-.276;
    B(x,2.702,.827,.391,3.764,.072,oak,true);
    for(let j=0;j<4;j++){
      const v=1.432+j*.816;
      T(x-.461,v,.009,.081,.508,ink,7);
      T(x-.461,v,.507,.216,.086,leather,10);
      B(x-.461,v,.19,.341,.33,.309,ink,true);
      T(x-.031,v,.901,.057,.137,silver,7);
    }
    customer(F,-.103,z-.942,-pi+.191,i);
  }
}
function grocery(F){
  const {B,S,w,d,b,i,tone,person}=F;
  const bakery=b.type==='bakery',wine=b.type==='wine',compact=d<5;
  const width=w-.55,z=compact?d-1.731:d-2.462;
  registerDesk(F,0,z,width,b.title,.64);
  pos(F,-width*.337,z,.979);
  staff(F,-width*.136,z+.689,i);
  const style=bakery?'baked':wine?'wine':'dry';
  const depth=compact?.414:.711;
  B(0,d-depth,.017,width,.421,.545,wood,true);
  lowShelf(F,0,d-depth,.546,width,compact?5:6,style);
  S(b.title,0,d-.144,2.714,width*.627,.287,'#503d2d');
  const n=Math.floor((width-.737)/.37);
  for(let j=0;j<n;j++){
    const x=(j+.5)*.37-width*.5+.721;
    if(bakery)loaf(F,x,z,.982,j);else if(wine)bottle(F,x,z,.981,j,true);
    else{
      B(x,z,.981,.306,.226,.099,cream);
      B(x,z,1.076,.309,.229,.044,colours[(j+4)%6]);
      B(x,z-.117,1.013,.126,.021,.049,white);
    }
    if(j%2)priceTab(F,x,z-.22,.98);
  }
  if(bakery){
    B(width*.112,z-.278,.983,width*.761,.031,.409,'glass');
    B(width*.112,z,1.382,width*.761,.551,.032,'glass');
    for(const x of [-width*.27,width*.49])B(x,z-.269,.98,.039,.057,.446,brass);
    person(width*.274,z-.839,pi+.24,{h:1.641,shirt:0x846363,browse:true});
  }
  if(compact)return;
  for(const s of [-1,1]){
    const x=s*(w*.5-.561);
    for(let j=0;j<4;j++){
      const z=1.648+1.793*j;
      B(x,z,.034,.733,1.692,.746,tone,true);
      B(x,z,.772,.822,1.778,.071,silver);
      B(x+s*.361,z,.831,.054,1.771,.352,'glass');
      for(let k=0;k<5;k++){
        const v=z+(k-2)*.316;
        for(const t of [-1,1]){
          tray(F,x+t*.163,v,.844,k+j+t+4);
        }
      }
    }
  }
  customer(F,-w*.5+1.377,3.984,-pi/2,2);
}

function restaurant(F){
  const {B,T,w,d,i,person}=F;
  registerDesk(F,0,d-2.133,3.994,'서래향');
  staff(F,.202,d-1.248,i);
  pos(F,.718,d-2.119,.98);
  B(0,d-.23,.093,w-.418,.143,2.93,wood);
  for(const side of [-1,1]){
    lowShelf(F,side*3.198,d-.467,.152,3.475,6,'dry');
    menu(F,d-.514,side*.834,1.309,'서래향',2);
    for(const a of [2.049,4.733])for(const v of [1.764,4.618,7.442]){
      const u=a*side;
      B(u,v,.711,1.298,.806,.078,wood,true);
      T(u,v,.016,.173,.724,slate,8);
      T(u,v,.007,.41,.033,ink,10);
      for(const k of [-1,1])for(const m of [-1,1])seat(F,u+m*.337,v+k*.742,k,0x6c493a);
      pendant(F,u,v,2.211,0x8e4c38);
      const j=Math.floor(u*7+v*5+71);
      if(j%3){
        for(const s of [-1,1]){
          person(u-.337*s,v+s*.742,s===1?0:pi,{sit:true,h:1.577+.024*(j%7),shirt:colours[(j+s+6)%6]});
          lunch(F,u-.337*s,v+s*.191,.791,'dining',j);
        }
      }
      T(u,v,.791,.082,.142,cream,10);
      T(u,v,.932,.064,.041,brass,8);
    }
    B(side*4.562,9.011,.038,2.221,.189,2.432,wood,true);
    for(let k=-5;k<=5;k++)B(side*4.562+k*.173,8.883,.111,.054,.069,2.314,brass);
    plant(F,side*3.02,9.239,.018,1.521);
  }
}

function office(F){
  const {B,T,S,w,d}=F;
  const z=1.94;
  registerDesk(F,0,z,w-1.121,'부동산 상담',.702);
  pos(F,-.471,z+.036,.978);
  staff(F,.073,z+.636,2);
  plant(F,.773,z-.027,.981,.413);
  seat(F,.591,1.131,-1);
  B(0,d-.178,.128,w-.282,.126,2.717,wood);
  B(0,d-.27,1.057,w-.433,.049,1.571,cream);
  // A diagrammatic district board. Keep residential details and listing
  // data off the map and away from the public pavement.
  for(let j=0;j<8;j++)for(let t=0;t<3;t++){
    const x=(j-3.5)*.308,v=1.151+t*.341;
    B(x,d-.312,v,.294,.059,.277,(t+j)%2?0xb1baa6:0xc8b095);
    B(x,d-.353,v+.051,.117,.031,.123,0x81998d);
  }
  S('원베일리',0,d-.358,2.361,1.788,.239,'#3c5146');
}

export function fitShop(F){
  sideDesign(F);
  switch(F.b.type){
    case 'office':office(F);break;
    case 'nail':case 'beauty':beauty(F);break;
    case 'salon':hair(F);break;
    case 'laundry':laundry(F);break;
    case 'wine':case 'deli':case 'bakery':grocery(F);break;
    case 'dining':restaurant(F);break;
    default:takeaway(F);
  }
}

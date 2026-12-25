// NewCore Gangnam B1. The different hall axes, shop orientations and slab
// openings are taken from the enclosing place. The photos establish finishes
// and relationships. Internal lengths and the small fittings are estimates.
import { contact, counterSign, lightingTrack } from './newcore-shopfit.js';
import { china, cup, diningTable, hanging, machine, register } from './newcore-cafes.js';

const clear = { solid: false };
const iron = 0x282827, warm = { tex:'emit', color:0xffe7b9 }, steel = { color:0x929895, gloss:.49 };
const oak = 'newcore-ash', walnut = {tex:'wood',color:0x7b543e}, brass = 0xc49960, bone=0xeee5d4;
const serif='Georgia, Times New Roman, serif';

// Shop panels match the names and two selections offered by the in-game
// sales register. Coloured fittings and exact typography are interpretive.
const bays=[
  [0x762e22, 0xd9a270, 0x794c35, '철판 닭갈비','막국수'],
  [0x333630, 0xc59263, 0x574538, '낙지볶음 정식','제주불백 정식'],
  [0xe4d6be, 0x55392c, 0xad8355, '문어솥밥','정갈한 한 끼'],
  [0x543332, 0xecc49b, 0x8f503a, '돈까스','생선까스'],
  [0x2f5245, 0xf6ca72, 0xb18551, '사골 소고기 쌀국수','파인애플 볶음밥'],
  [0x363e34, 0xddc9ab, 0x785039, '우렁 된장','오징어 미나리전'],
  [0x9a4129, 0xf5e2b5, 0x7c492f, '치즈 퐁듀 피자','페퍼로니 피자'],
  [0x472828, 0xe0b078, 0x9b3731, '짜장면','옛날볶음밥'],
  [0x405147, 0xcaa871, 0x896545, '마르게리타 피자','빠네 크림 파스타'],
  [0x862e29, 0xd4ab7d, 0x7e5944, '떡볶이','즉석 뷔페'],
];
const blackboard = 0x262827;

export function foodMaterials(K) {
  // Dark penny tiles with cream rosettes beside the shared tables. Tile
  // colours, dimensions and wear vary slightly within one seamless repeat.
  K.texture('nc-cafe-mosaic',384,336,(g,w,h)=>{
    g.fillStyle='#817368'; g.fillRect(0,0,w,h);
    const r=K.rand(3031),stone=['#74685e','#776b61','#71685f','#6e665e'];
    for(let j=-1;j<=24;j++)for(let i=-1;i<=24;i++){
      const x=16*i+(j&1)*8,b=14*j;
      const dx=((x+96)%192)-96,dz=((b+84)%168)-84,d=dx*dx+dz*dz;
      const dark=d<30 || (Math.abs(dx)===96 && Math.abs(dz)===84);
      g.fillStyle=dark?'#322e2b':d<340?'#eee5d6':stone[Math.floor(r()*4)];
      g.beginPath();
      for(let k=0;k<6;k++){
        const a=k*Math.PI/3;
        g.lineTo(x+Math.sin(a)*8.565,b+Math.cos(a)*8.565);
      }
      g.closePath();g.fill();
    }
  },[1.369,1.198]);
  // Black and cream check edge on the perpendicular hanging signs. Use
  // local lettering, including the smaller upper legend, without external art.
  K.texture('nc-food-blade',768,256,(g,w,h)=>{
    g.fillStyle='#282727';g.fillRect(0,0,w,h);
    g.fillStyle='#f0e7d8';
    for(let i=0;i<24;i++)for(let j=0;j<8;j++){
      if(i&&j&&i<23&&j<7)continue;
      const x=i*32,y=j*32;
      g.beginPath();g.moveTo(x+16,y);g.lineTo(x+32,y+16);g.lineTo(x+16,y+32);g.lineTo(x,y+16);
      g.closePath();g.fill();
    }
    g.strokeStyle='#f0e7d8';g.lineWidth=2;g.strokeRect(37,37,w-74,h-74);
    g.textAlign='center';
    g.font='italic 31px serif';g.fillText('Select Dining',w/2,83);
    g.font='bold 62px serif';g.fillText("KIM’S FOOD STREET",w/2,148,640);
    g.font='bold 23px sans-serif';g.fillText('킴스 푸드 스트리트',w/2,192);
  },[1,1]);
}

function blade(F,u,y,v,panel) {
  const {B}=F;
  B(u,y+2.209,v,.087,.677,2.002,iron,clear);
  for(const s of [-1,1]){
    B(u,y+2.871,v+s*.78,.023,.466,.023,iron,clear);
    panel(F,u+s*.046,y+2.547,v,1.975,.653,'nc-food-blade',s*Math.PI/2);
  }
}
function cassette(F,u,y,v) {
  const {B}=F;
  B(u,y+3.058,v,.897,.293,.897,0x494742,clear);
  B(u,y+3.021,v,.926,.064,.926,0x595753,clear);
  B(u,y+3.013,v,.614,.018,.614,0x262527,clear);
  for(let k=-3;k<=3;k++)B(u,y+3.006,v+.075*k,.602,.012,.022,0x656259,clear);
  for(const d of [-1,1]){
    B(u+d*.39,y+3.004,v,.049,.02,.637,0x292927,clear);
    B(u,y+3.004,v+d*.39,.637,.02,.049,0x272626,clear);
  }
}
function alcove(F,u,y,v,depth,tint,grain) {
  const {B}=F;
  const back=v-depth*.5;
  for(const k of [-1,1]){
    const a=u+k*5.403;
    B(a,y+.011,back,.061,.968,depth,grain,clear);
    B(a-k*.019,y+.957,back,.095,.048,depth,tint,clear);
    B(a-k*.012,y+.004,back,.093,.078,depth,iron,clear);
    for(let j=.377;j<depth;j+=.857)
      B(a-k*.035,y+.059,v-j,.023,.865,.028,tint,clear);
    for(let j=.767;j<depth-1;j+=2.036) {
      const b=v-j;
      B(a,y+1.192,b,.061,.847,.661,iron,clear);
      B(a-k*.041,y+1.231,b,.023,.77,.579,bone,clear);
      for(let p=0;p<4;p++) B(a-k*.058,y+1.319+p*.115,b,.014,.054,.413-.059*p,p?tint:grain,clear);
    }
  }
}

function barCabinet(F,u,y,v,w,index,panel) {
  const {B,cyl}=F, [tone,trim,wood,d1,d2]=bays[index],backV=v-.944;
  // The screen, register, dishes and sill share the counter's local frame.
  // Leave room for the existing item-specific pizza and cutlet meshes.
  B(u,y+.088,v+.588,w-.14,.77,.079,wood,clear);
  B(u,y+.03,v+.61,w-.11,.091,.052,iron,clear);
  B(u,y+.838,v+.604,w+.087,.065,.091,trim,clear);
  for(let t=-w*.5+.214;t<w*.5-.136;t+=.231) B(u+t,y+.121,v+.638,.029,.695,.042,tone,clear);
  B(u,y+.883,v+.618,w-.114,.025,.027,warm,clear);
  for(const dir of [-1,1]){
    const a=u+dir*w*.236;
    B(a,y+1.102,backV,w*.423,1.196,.137,tone,clear);
    B(a,y+1.182,backV+.079,w*.392,1.024,.033,blackboard,clear);
    B(a,y+1.224,backV+.106,w*.367,.023,.021,trim,clear);
    panel(F,a+.851,y+1.722,backV+.119,.869,.71,'newcore-food-art');
    counterSign(F,[dir>0?d2:d1,'차림표'],a-.529,y+1.731,backV+.118,w*.212,.563);
    B(a,y+2.323,backV,w*.428,.113,.413,wood,clear);
    B(a,y+2.301,backV+.17,w*.386,.027,.033,warm,clear);
  }
  register(F,u-2.998,y+1.01,v+.248);
  for(const dir of [-1,1]){
    const a=u+dir*1.737;
    B(a,y+1.01,v+.112,1.255,.071,.588,steel,clear);
    B(a,y+1.08,v+.112,1.168,.011,.524,blackboard,clear);
    for(const step of [-1,1]){
      const x=a+step*.284;
      cyl(x,y+1.092,v+.15,.178,.021,iron,10);
      china(F,x,y+1.113,v+.15,index+step+3);
      if(step===-1){
        cyl(x,y+1.283,v-.193,.143,.048,steel,10);
        cyl(x,y+1.331,v-.193,.041,.033,iron,9);
        B(x,y+1.082,v-.247,.062,.208,.048,steel,clear);
      }
    }
    for(const d of [-.592,.591])B(a+d,y+1.081,v-.095,.022,.477,.032,brass,clear);
    B(a,y+1.538,v+.02,1.275,.062,.377,steel,clear);
    B(a,y+1.522,v+.122,1.128,.019,.048,warm,clear);
  }
  for(let j=0;j<5;j++)cyl(u+3.68,y+1.01+j*.036,v+.138,.1,.046,bone,12);
  for(const du of [3.251,-3.619]){
    cyl(u+du,y+1.01,v+.164,.059,.173,trim,8);
    cyl(u+du,y+1.183,v+.164,.048,.03,iron,8);
  }
  contact(F,u,y+.015,v+.473,w+.388,.878);
}

export function foodBay(F,u,y,name,index,{panel,planter,menuStand},front=11.3,counter=3.3) {
  const {B,cyl,person,K,Q}=F;
  const [tone,trim,wood,dish,special]=bays[index];
  const dark=index===1,pho=index===4,sot=index===2,open=index===6||index===9;
  const width=open?9.776:10.81,w=index<6?9.4:8.6;
  const h=front-counter+1.12;
  const fascia=pho?oak:tone;
  K.hpoly({tex:'newcore-sales-porcelain',color:[0xdbcdc0,0xb6a291,0xe3d6c2,0xd1c5b5][index%4]},
    Q(u-width*.5,counter-1.074,u+width*.5,front),y+.014,true);
  B(u,y+2.328,front,width,.708,.41,fascia,clear);
  B(u,y+3.026,front,width+.008,.121,.477,iron,clear);
  B(u,y+2.292,front,width+.041,.054,.462,wood,clear);
  B(u,y+2.278,front-.083,width-.428,.021,.027,warm,clear);
  for(const s of [-1,1]){
    const a=u+s*(width*.5-.181);
    B(a,y+.017,front,.291,2.298,.382,wood,clear);
    B(a,y+.018,front,.328,.132,.407,iron,clear);
    B(a,y+2.103,front,.34,.222,.426,trim,clear);
    for(const k of [-1,1])B(a+k*.095,y+.224,front+.201,.018,1.792,.022,trim,clear);
    B(a,y+3.021,front,.093,.329,.072,iron,clear);
    if(open) {
      B(a,y+.009,counter-.965,.147,2.645,.184,wood,clear);
      B(a,y+2.589,(counter-.965+front)*.5,.111,.17,h,iron,clear);
    }
  }
  if(open){
    B(u,y+.014,counter-.976,width-.244,2.67,.128,wood);
    for(let i=0;i<22;i++)
      B(u+(i-10.5)*.426,y+.164,counter-.885,.021,2.335,.024,tone,clear);
  } else alcove(F,u,y,front,h,wood,index%2?walnut:oak);
  if(pho){
    B(u,y+2.399,front+.216,4.357,.548,.071,0x28483c,clear);
    counterSign(F,name,u,y+2.655,front+.269,2.856,.356,{font:serif});
    for(let j=0;j<3;j++)panel(F,u+2.78+j*.635,y+2.649,front+.233,.598,.411,'newcore-menu-grid');
  } else {
    const fg=sot?'#543928':'#fff4db';
    counterSign(F,sot?[name,special]:name,u,y+2.669,front+.237,
       index===1?5.37:4.138,sot?.548:.412,{fg,font:serif});
    for(const s of [-1,1]){
      for(const dh of [-.031,.031])
        B(u+s*3.858,y+2.665+dh,front+.222,1.542,.018,.016,trim,clear);
    }
  }
  if(sot||dark||index===3){
    const a=u+.14-width*.5;
    B(a,y+2.412,front+.718,.126,.501,.952,tone,clear);
    B(a,y+2.893,front+.707,.149,.044,.981,trim,clear);
    for(const s of [-1,1]){
      F.S([name, s>0?dish:special],a+s*.077,y+2.669,front+.714,.846,.384,null,
        {fg:sot?'#563628':'#fff4db',rotY:F.angle+s*Math.PI/2});
    }
  }

  B(u,y+.013,counter,w,.917,1.2,wood);
  B(u,y+.93,counter,w+.2,.08,1.343,pho?steel:'nc-travertine',clear);
  barCabinet(F,u,y,counter,w,index,panel);
  lightingTrack(F,u,y+3.144,counter+1.427,w,5,iron,warm);
  for(let j=-1;j<=1;j++)B(u+j*w*.48,y+3.161,counter+1.427,.015,.177,.014,iron,clear);
  if(pho){
    B(u,y,9.8,8.3,1.02,.8,0x9aa6a4);
    B(u,y+1.02,9.8,8.5,.08,1.1,steel,clear);
    for(let k=0;k<7;k++){
      const a=u-3.2+k*1.07,v=11.1;
      cyl(a,y+.008,v,.242,.032,iron);
      cyl(a,y+.039,v,.055,.625,steel);
      cyl(a,y+.655,v,.241,.068,iron,12);
      B(a,y+.689,v+.173,.361,.238,.055,iron,clear);
      B(a,y+.915,v+.154,.371,.019,.078,0x494744,clear);
      if(k%2===1){
        china(F,a+.071,y+1.101,10.063,k);
        cup(F,a-.161,y+1.101,10.03);
      }
      B(a+.097,y+1.102,9.627,.191,.159,.148,0x554538,clear);
      for(const offset of [-.126,.124])cyl(a+.101+offset,y+1.101,9.726,.033,.155,offset<0?0xaa4126:0x826435,8);
      hanging(F,a,y+2.117,9.823,iron,y+3.316,.124);
      contact(F,a,y+.017,v,.783,.614);
    }
    for(const s of [-1,1])person(u+s*2.168,y+.013,9.047,{rotY:F.angle-s*.207,shirt:tone,pants:iron,h:1.704+s*.054});
  } else {
    const tableV=open?7.4:7.6;
    const seats=index<6?[-3.4,0,3.4]:[-2.4,1.2];
    for(const [j,d] of seats.entries()){
      const a=u+d*(open?-1:1);
      const seated=index<6?(index+Math.round(d))%2===0:index%2===0;
      diningTable(F,a,y,tableV,seated);
      if(index%2===1||j===0||sot)hanging(F,a,y+2.168,tableV,open?iron:tone,y+3.33,j===0?.21:.172);
    }
    if(index<6||index===7||index===8)planter(F,u-2.3,y,front-.50,5.7);
    if(sot||index===7||index===3){
      for(const a of [u-4.959,u+.234]){
        B(a,y+.91,front-.64,.073,1.399,.091,wood,clear);
        for(const z of [1.25,1.534,1.841,2.161])
          B(a,y+z,front-.64,.775,.026,.038,wood,clear);
      }
    }
  }
  if(!open){
    menuStand(F,u+3.864,y,front+.486,name);
    const a=u+width*.5-.525;
    B(a,y+.317,front+.123,.628,1.687,.262,tone,clear);
    panel(F,a,y+1.272,front+.266,.561,.929,sot?'newcore-food-poster':'newcore-food-art');
    counterSign(F,dish,a,y+.657,front+.278,.568,.121);
    B(a,y+.019,front+.119,.681,.311,.278,iron,clear);
    B(a,y+1.814,front+.264,.572,.021,.027,warm,clear);
  }
  const hand=index%2?-1:1;
  person(u+hand*2.869,y+.012,counter+1.32,{rotY:F.angle+Math.PI-hand*.272,
    h:1.627+(index%5)*.036,outfit:['shirt','blouse','suit','cardigan'][index%4],browse:true});
}

export function commonDining(F,ci,y,panel) {
  const {K,L,B,Q}=F;
  K.hpoly('nc-cafe-mosaic',Q(-L*.5+1.487,17.529,L*.5-1.778,20.898),y+.014,true);
  for(const u of [-34,-20,-6,8,26,39])blade(F,u,y,14.57,panel);
  for(let u=-L*.5+4;u<L*.5-1;u+=6.715){
    cassette(F,u,y,13.017);
    B(u,y+2.943,13.58,5.992,.041,.061,iron,clear);
    for(let i=0;i<6;i++){
      const a=u+(i-2.5)*1.097;
      F.cyl(a,y+2.788,13.58,.069,.165,iron,8);
      F.cyl(a,y+2.774,13.58,.066,.019,warm,8);
    }
    for(const dx of [-2.373,2.373])B(u+dx,y+2.942,13.58,.019,.393,.024,iron,clear);
  }
  for(let u=-32;u<L*.5-4;u+=16){
    B(u,y+.024,21.5,.697,.104,.697,iron,clear);
    B(u,y+.138,21.5,.685,1.004,.685,walnut,clear);
    B(u,y+1.125,21.5,.708,.043,.707,brass,clear);
    B(u,y+2.834,21.5,.734,.283,.718,iron,clear);
    for(const s of [-1,1]){
      const d=s*Math.PI/2;
      panel(F,u+s*.337,y+1.884,21.5,.529,.829,'newcore-menu-grid',d);
    }
  }
  const west=-L*.5+1;
  B(west-.096,y+1.309,8.5,.137,1.445,5.24,0x273731,clear);
  for(const v of [6.126,10.896])B(west-.098,y, v,.072,3.32,.072,0x655244,clear);
  const a=-L*.5+7;
  B(a,y+.041,12.1,2.712,.088,.267,iron,clear);
  panel(F,a,y+1.249,12.007,2.44,1.531,'newcore-food-map',Math.PI);
  B(a,y+2.473,12.1,2.749,.13,.222,walnut,clear);
  for(const s of [-1,1])B(a+s*1.279,y+.117,12.179,.052,2.367,.054,walnut,clear);
  // The turn into the rear passage remains open above the central transfer.
  B(11.5,y+2.167,16.8,.121,.71,2.839,0x353b37,clear);
  for(const d of [-1,1])B(11.5,y+2.844,16.8+d*1.155,.026,.49,.026,iron,clear);
  B(ci.b+4,y+1.366,F.W-1.301,3.604,1.268,.166,bone,clear);
  for(const d of [-1,1])B(ci.b+4+d*1.623,y+2.598,F.W-1.301,.051,.738,.052,iron,clear);
}

// Portions of a decorative rail left clear of the stair and transfer voids.
// Fixed-axis q is perpendicular to the runner. A crossing is split at both
// jambs, not extended over the passenger on the sloping belt.
export function runner(F,ci,y,q,along,lo,hi,w,h,material) {
  const bank=ci.transfers[0];
  const voids=[
    [ci.a-.2,ci.v0-1.4,ci.b+3,ci.v1+1.4],
    [bank.u-bank.run*.5,bank.v-1.52,bank.u+bank.run*.5,bank.v+1.52]
  ];
  const spans=[];
  for(const box of voids){
    const [x0,z0,x1,z1]=along?box:[box[1],box[0],box[3],box[2]];
    if(z0>=q+w*.5||z1<=q-w*.5)continue;
    spans.push([x0-.042,x1+.042]);
  }
  const fill=(a,b)=>{
    if(b<a+.018)return;
    const c=(a+b)*.5,d=b-a;
    F.B(along?c:q,y,along?q:c,along?d:w,h,along?w:d,material,clear);
  };
  let a=lo;
  for(const [s,e]of spans.sort((a,b)=>a[0]-b[0])){
    if(e<a||s>=hi)continue;
    fill(a,Math.min(s,hi));a=Math.max(a,e);
  }
  fill(a,hi);
}

export function marketCoffee(F,y,panel) {
  // Hall 2 B1 by the food-street passage is separate from the full-size
  // street café in hall 3. Keep the gap after the last gondola open.
  const {B,person,cyl}=F;
  const u=29.487,v=9.21,green=0x205142;
  const w=4.317;
  B(u,y+.011,v,w,.937,.994,walnut);
  B(u,y+.949,v,w+.103,.077,1.133,'nc-travertine',clear);
  B(u,y+.08,v+.513,w,.781,.032,green,clear);
  for(let j=-10;j<=10;j++)
    B(u+j*.191,y+.102,v+.543,.034,.742,.036,0x39574e,clear);
  B(u,y+.869,v+.507,w-.055,.029,.026,warm,clear);
  contact(F,u,y+.021,v+.313,w+.78,.975);
  B(u,y,6.756,4.468,3.024,.216,walnut);
  B(u,y+.769,7.16,4.362,.076,.704,oak,clear);
  B(u,y+.105,7.132,4.301,.682,.66,green);
  for(const s of [-1,1]){
    const a=u+s*2.173;
    B(a,y+2.707,8.537,.087,.169,3.682,walnut,clear);
    B(a,y+2.674,9.798,.022,.979,.022,iron,clear);
    B(a,y+.013,6.761,.128,3.449,.253,oak,clear);
    for(let k=0;k<5;k++){
      const b=u+s*(.408+k*.327);
      const shade=[0xebe6d5,0x5b3e35,0x927155,0x39574e][k%4];
      B(b,y+.847,7.237,.205,.311,.127,shade,clear);
      B(b,y+1.148,7.243,.182,.043,.079,shade,clear);
      B(b,y+.902,7.309,.156,.088,.021,bone,clear);
    }
  }
  B(u,y+2.294,9.764,w+.161,.692,.194,green,clear);
  B(u,y+2.255,9.729,w+.229,.056,.254,walnut,clear);
  B(u,y+2.237,9.744,w-.111,.026,.061,warm,clear);
  counterSign(F,'STARBUCKS',u,y+2.636,9.876,3.107,.373);
  for(const [j,drink]of ['카페 아메리카노','자몽 허니 블랙 티','커피'].entries()){
    const a=u+(j-1)*1.28;
    B(a,y+1.481,6.969,1.2,.751,.17,0x2b342d,clear);
    counterSign(F,drink,a,y+2.054,7.068,1.026,.142);
    for(const s of [-1,1])for(let k=0;k<4;k++)
      B(a+s*.273,y+1.622+k*.079,7.062,.417-.043*(k%3),.019,.017,k%3?0xbeb9a5:0x858c74,clear);
  }
  machine(F,u-1.286,y+1.027,v);
  register(F,u+.317,y+1.027,v+.189);
  for(let j=0;j<5;j++) {
    const a=u+1.408+(j%3)*.164,b=v+Math.floor(j/3)*.173;
    cyl(a,y+1.028,b,.047,.137,bone,10);cyl(a,y+1.072,b,.05,.046,green,10);
    cyl(a,y+1.169,b,.053,.018,iron,10);
  }
  for(let i=0;i<3;i++)hanging(F,u+(i-1)*1.028,y+2.145,8.537,iron,y+3.6,.151);
  person(u+.311,y,8.186,{shirt:green,pants:iron,rotY:F.angle-.108,h:1.685});
  person(u+.057,y,10.344,{rotY:F.angle+Math.PI+.178,h:1.654,browse:true});
  panel(F,u-2.255,y+1.585,6.782,.216,1.28,'newcore-food-pack-3',-Math.PI*.5);
}

export function deliSigns(F,y,v,kinds) {
  const {B,S}=F;
  const labels={maki:'김밥',fried:'튀김',sushi:'초밥',salad:'샐러드'};
  for(const [i,kind]of kinds.entries()){
    const u=i*5,k=labels[kind];
    for(const s of [-1,1]){
      B(u+s*.677,y+2.926,v,.017,.711,.017,iron,clear);
      B(u+s*.762,y+1.935,v+.03,.022,.212,.024,steel,clear);
      B(u+s*.763,y+1.087,v+.04,.019,.858,.019,steel,clear);
    }
    B(u,y+2.203,v,1.943,.759,.093,iron,clear);
    B(u,y+2.309,v,1.958,.019,.104,brass,clear);
    for(const s of [-1,1]){
      const rotY=F.angle+(s<0?Math.PI:0);
      S('DELI  by  ASHLEY',u,y+2.761,v+s*.058,1.619,.247,null,{rotY,font:serif});
      S(k,u,y+2.466,v+s*.058,1.428,.197,null,{rotY,fg:'#fcdfad'});
    }
    B(u,y+2.156,v,2.072,.068,.32,steel,clear);
    B(u,y+2.141,v,1.984,.026,.247,warm,clear);
    contact(F,u,y+.015,v,3.872,1.913);
  }
  // Repeating white-tile posts and an illuminated service rail facing the
  // deli. Only two outer positions reach the ground. The cart lane between
  // has a clear suspended face beyond the slot and below the ceiling.
  for(const x of [1.074,10.9,21.35,28.387]){
    B(x,y+.021,43.552,.597,3.572,.59,0xe8e4da,clear);
    B(x,y+.042,43.552,.644,.186,.634,steel,clear);
    for(let j=0;j<17;j++)
      B(x,y+.264+.188*j,43.254,.611,.008,.018,0xd4cfbf,clear);
  }
  for(const [j,[a,b,k]] of [[1.074,10.9,'델리 바이 애슐리'],[10.9,21.35,'즉석조리'],[21.35,28.387,'신선식품']].entries()){
    const u=(a+b)*.5,w=b-a-.685;
    B(u,y+.075,43.719,w,2.994,.193,oak,clear);
    B(u,y+2.091,43.415,w,.823,.208,j===1?0x434542:0x977459,clear);
    B(u,y+2.055,43.349,w,.052,.194,warm,clear);
    S(k,u,y+2.487,43.297,w*.609,.386);
    for(let i=0;i<5;i++){
      const x=a+.342+w*(i+.5)/5;
      B(x,y+.454,43.545,w*.171,1.391,.167,steel,clear);
      B(x,y+.513,43.451,w*.158,1.282,.044,0x454641,clear);
      for(let p=0;p<4;p++){
        B(x,y+.581+.309*p,43.403,w*.155,.031,.094,bone,clear);
        for(let k=0;k<4;k++)
          B(x+(k-1.5)*w*.036,y+.618+.309*p,43.371,w*.032,.165,.112,
            [0x8b694e,0xcfb782,0x965544,0x769367][(k+p+i)%4],clear);
      }
    }
  }
}

// A 27 m skew passage follows the same four wall endpoints as the slab.
// Interpolating each wall separately prevents protrusion into either hall.
export function linkFit(K,y,poly) {
  const [a,b,c,d]=poly;
  const point=(u,v)=>[
    (1-v)*(a[0]*(1-u)+d[0]*u)+v*(b[0]*(1-u)+c[0]*u),
    (1-v)*(a[1]*(1-u)+d[1]*u)+v*(b[1]*(1-u)+c[1]*u),
  ];
  const line=(u,v,x,z,h,height,w,mat)=>{
    const p=point(u,v),q=point(x,z),dx=q[0]-p[0],dz=q[1]-p[1];
    K.box({x:(p[0]+q[0])*.5,y:y+h,z:(p[1]+q[1])*.5,h:height,d:w,w:Math.hypot(dx,dz),
      mat,rotY:Math.atan2(-dz,dx),solid:false});
  };
  for(const s of [-1,1]){
    const side=.5+s*.479;
    line(side,.017,side,.983,.01,.124,.078,iron);
    line(side,.017,side,.983,.126,.782,.077,walnut);
    line(side,.017,side,.983,.912,.048,.101,brass);
    line(side,.017,side,.983,2.776,.239,.139,iron);
    line(.5+s*.417,.041,.5+s*.417,.959,2.997,.039,.079,warm);
    line(.5+s*.412,.026,.5+s*.412,.974,.011,.009,.07,0xb39162);
    for(let j=0;j<12;j++){
      const v=.049+.082*j;
      line(side,v,side,v+.004,.069,2.934,.12,oak);
      if(j%3===1){
        const q=.5+s*.463;
        line(q,v+.008,q,v+.079,1.121,1.182,.118,0x3a3934);
        line(q,v+.011,q,v+.076,1.181,1.061,.141,0xcabb94);
        const [x,z]=point(q-s*.018,v+.0435),u=point(q,v+.006),t=point(q,v+.078);
        const rotY=Math.atan2(s*(t[1]-u[1]),-s*(t[0]-u[0]));
        const text=s>0?['KIM’S FOOD STREET','1관  식당가']:['KIM’S CLUB','2관  신선식품'];
        K.sign(text,{x,y:y+1.702,z,rotY,w:1.561,h:.481,fg:'#323831'});
      }
    }
  }
  for(let i=0;i<12;i++){
    const t=.053+i*.081;
    line(.032,t,.968,t,3.032,.093,.233,0x43413c);
    line(.124,t,.876,t,3.016,.027,.095,i%2===0?warm:brass);
  }
}

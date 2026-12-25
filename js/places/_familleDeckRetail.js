// Operator plan f3-5 and f3-7 flank the cafe. The two service rooms
// retain different thresholds, shelving layouts and individual fascias.
import {gardenWindow,deckPlant,downlight} from './_familleDeck.js';
import {brushed,blackened,bronze,contact,opal} from './_familleCraft.js';
import {drinks,packaging} from './_familleRearRooms.js';
import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
import {relief} from '../banpo_relief.js';

const pi=Math.PI,both=[-1,1];
const cold={tex:'emit',color:0xf8fbec},chalk={tex:'concrete',color:0xf1efe4};
const navy=0x282c30,amber=0xf4ba2d,green=0x375942,mint=0xc7dacc;
const enamel={color:0xe9ebdd,gloss:.355},oak={tex:'wood',color:0xbf9963};
const cut={tex:'darkstone',color:0x7a736a};
const emart=[45.162,1.093,50.769,6.871];
const pharm=[59.105,.831,65.877,7.083];

function shell(k,bounds,h,body,mat,accent,isPharm){
  const [a,b,c,d]=bounds,x=(a+c)*.5,w=c-a,centre=(b+d)*.5,depth=d-b;
  const f=k.frame(x,d),side=isPharm?'천사약국':'이마트24 메리어트점';
  const p=k.rect(...bounds);
  k.K.hpoly(body,p,k.Y+.018,true,undefined,k.R);
  k.K.slab(p,k.Y+h+.179,{under:chalk,mat:cut,thick:.178});
  f.box(0,-depth,0,w,.18,h,chalk,true);
  for(const m of both){
    const u=m*(w*.5-.059);
    f.box(u,centre-d,0,.129,depth,h+.092,chalk,true);
    f.box(u,.004,0,.214,.311,h+.176,mat);
    f.box(u,.077,0,.259,.426,.314,cut);
    f.box(u,-depth*.5,h+.13,.186,depth,.172,brushed);
    const n=.968,y=m*n;
    const j=(w*.5-.148);
    gardenWindow(k,f,Math.min(y,m*j),Math.max(y,m*j),0,.157,2.578,2,mat);
    const mid=(y+j*m)/2,span=j-n;
    f.box(mid,.056,.017,span,.236,.167,cut,true);
    f.box(mid,.037,.985,span,.038,.123,accent);
    f.box(mid,.024,1.163,span,.048,.036,mat);
    f.box(y,0,.006,.101,.203,2.485,mat,true);
    f.box(y+m*.493,.113,.011,.893,.034,2.461,k.glass);
    for(const dx of [.078,.891])f.box(y+m*dx,.126,0,.056,.074,2.455,brushed);
    f.box(y+m*.164,.213,.68,.029,.044,.924,mat);
    f.box(y+m*.164,.237,.814,.046,.052,.491,brushed);
  }
  f.box(0,.071,2.442,w+.035,.423,h-2.405,mat);
  f.box(0,.249,2.407,w+.174,.411,.103,brushed);
  f.box(0,.371,2.386,w-.164,.06,.037,cold);
  f.box(0,.282,2.517,w+.067,.048,.052,accent);
  f.box(0,.283,h-.082,w+.072,.053,.045,accent);
  f.box(0,.072,h+.039,w+.16,.493,.144,cut);
  f.box(0,.121,h+.162,w+.226,.548,.071,brushed);
  f.box(0,-.096,.027,1.86,.763,.018,blackened);
  for(const m of both)for(const dx of [1.332,1.611]){
    f.box(dx*m,-depth*.515,h-.084,.051,depth-.61,.067,brushed);
  }
  for(let j=0;j<5;j++){
    const z=-.625-j*(depth-1.36)*.25;
    if(isPharm){
      for(const u of [-1.971,0,1.977])downlight(f,u,z,h,.101);
    }else{
      f.box(0,z,h-.074,w-.883,.343,.071,brushed);
      for(const m of both)f.box(0,z+m*.087,h-.098,w-1.023,.081,.03,cold);
    }
  }
  k.K.zone({name:side,sub:'파미에가든',floor:'4F',poly:p,
    y0:k.Y-.063,y1:k.Y+h,priority:60,shop:!isPharm});
  return f;
}

function fridge(k,x,z){
  const f=k.frame(x,z);
  f.box(0,-.126,.017,1.072,.328,2.36,navy,true);
  f.box(0,.049,.014,1.068,.563,.246,navy,true);
  f.box(0,.021,2.067,1.078,.522,.303,brushed);
  f.box(0,.289,2.164,1.048,.021,.142,navy);
  f.box(0,.306,2.255,1.011,.021,.039,amber);
  f.face(k.glass,0,.273,.258,1.052,1.827);
  f.box(.413,.321,.866,.031,.073,.832,brushed);
  for(const m of both){
    f.box(m*.514,.032,.239,.057,.499,1.873,brushed);
    f.box(m*.491,.218,.262,.031,.042,1.749,cold);
    for(const h of [.937,1.576])f.box(.412,.303,h,.051,.107,.041,navy);
  }
  for(let i=0;i<5;i++){
    const z=.258+i*.362;
    f.box(0,.012,z,1.064,.391,.069,enamel);
    f.box(0,.211,z+.011,1.03,.033,.042,brushed);
  }
}

function coffeeCorner(k){
  const {K,R}=k,f=k.frame(48.794,3.948);
  contact(K,f,0,0,2.752,1.336,.022);
  f.box(0,0,.017,1.897,.687,.896,navy,true);
  f.box(0,0,.887,1.984,.755,.094,enamel);
  f.box(0,.346,.107,1.863,.043,.736,0x434749);
  f.box(0,.373,.667,1.849,.023,.077,amber);
  f.sign('계산대',0,.389,.427,1.126,.21);
  f.box(.703,-.011,.983,.424,.53,.736,inkMould);
  f.box(.703,.257,1.158,.305,.087,.316,navy);
  f.box(.703,.311,1.407,.347,.054,.178,brushed);
  f.box(.703,.292,1.603,.368,.045,.074,amber);
  f.disk(.703,0,1.692,.165,.213,0x5b3b2b,12);
  f.disk(.703,0,1.899,.176,.048,inkMould);
  f.disk(.703,.308,.981,.062,.17,0xf2eee2,11);
  f.box(.129,0,.999,.238,.242,.028,brushed);
  f.box(.129,0,1.011,.063,.049,.186,navy);
  f.box(.129,.049,1.12,.376,.067,.255,navy);
  f.box(.129,.087,1.144,.341,.019,.212,0x8bacb6);
  f.sign('결제',.129,.104,1.239,.285,.119,'#384242',{pxPerM:291,bold:false});
  const [x,z]=k.P(48.794,3.134);
  k.person(48.794,3.134,0,-.12,0x464947,'shirt',false);
  K.interact({x,y:k.Y,z,r:1.657,shop:'이마트24 메리어트점',floor:'4F',label:'이마트24 메리어트점 계산대'});
  for(const [offset,label,shape] of [[-.688,'이프레쏘 핫 아메리카노','americano'],[-.394,'이프레쏘 아이스 아메리카노','icedcoffee']]){
    const {x:px,z:pz}=f.at(offset,.105);
    displayGoods(K,{name:'이마트24 메리어트점 · '+label,shape,angle:R,ground:relief(px,pz),
      floor:'4F',floorY:k.Y,positions:[[px,k.Y+.985,pz]]});
  }
}
const inkMould={color:0x333536,gloss:.281};

function market(k){
  const f=shell(k,emart,3.391,{tex:'tile',color:0xbebeb4,scale:[.71,.71]},navy,amber,false);
  f.sign('emart',-.311,.311,2.931,2.173,.537,'#f8f6ea');
  f.sign('24',.731,.313,2.934,.854,.547,'#ffc431');
  f.sign('메리어트점',2.018,.312,2.809,.83,.149);
  coffeeCorner(k);
  // A narrow cup and lid station between the counter and the window.
  const bar=k.frame(50.249,5.47,0,k.R-pi/2);
  bar.box(0,-.104,.017,1.987,.487,.904,oak,true);
  bar.box(0,-.16,.928,2.037,.396,1.51,navy);
  bar.box(0,.009,.899,2.124,.66,.091,cut);
  for(let i=-7;i<=7;i++)bar.box(i*.132,.042,.994,.092,.031,1.422,oak);
  bar.box(0,.092,1.687,1.589,.043,.419,navy);
  bar.sign('이프레쏘',0,.124,1.904,1.36,.236);
  bar.box(0,.008,2.408,2.134,.689,.062,brushed);
  bar.box(0,.262,2.376,1.94,.052,.036,cold);
  for(let i=-4;i<=4;i++){
    const u=.187*i;
    if(i<2){
      for(let j=0;j<8+(i+3)%3;j++){
        bar.disk(u,.161,1+j*.031,.058,.073,0xd0ae77,10);
        bar.disk(u,.161,1.067+j*.031,.062,.019,enamel,10);
      }
    }else{
      bar.box(u,.163,.993,.144,.142,.184,navy);
      for(let j=0;j<5;j++)bar.box(u-.044+j*.021,.142+(j%2)*.04,1.159,.015,.011,.148+.033*((i+j)%3),enamel);
    }
  }
  const shelves=k.frame(45.576,4.129,0,k.R+pi/2);
  shelves.box(0,-.116,.018,3.58,.239,2.072,blackened,true);
  shelves.box(0,.071,.017,3.573,.377,.222,blackened,true);
  shelves.box(0,0,1.998,3.619,.366,.253,amber);
  shelves.sign('간편식  ·  음료',0,.204,2.12,2.539,.19,'#252a26');
  for(let i=0;i<5;i++){
    const h=.257+.362*i;
    shelves.box(0,.03,h,3.58,.34,.07,enamel);
    shelves.box(0,.199,h,3.589,.063,.052,brushed);
    shelves.box(0,.166,h-.021,3.55,.044,.029,cold);
    for(let j=0;j<7;j++)shelves.box((j-3)*.521,.238,h+.009,.22,.019,.042,0xf0dfbb);
  }
  for(let i=0;i<4;i++)fridge(k,46.349+i*1.109,1.641);
  k.detail('이마트24 메리어트점 · 저온 음료와 간편식',emart,()=>{
    const labels=packaging(k.K);
    for(let i=0;i<4;i++)drinks(k,k.frame(46.349+i*1.109,1.641),labels,true,i);
    drinks(k,shelves,labels,false,2);
  },true);
  k.person(46.378,5.311,0,-pi*.467,0x496472,'blouse',false);
}


// Display goods remain generic. The directory only confirms a pharmacy.
// No claim about stocked medicines, specific treatment or its price.
function pharmacyDisplay(k,f,w,rows,count){
  const band=[0x5c9c90,0x5b75a6,0xc7aa47,0xae6651,0x528fa2,0x769e63];
  f.box(0,-.124,.021,w,.241,2.406,oak,true);
  f.box(0,.021,.03,w,.397,.437,enamel,true);
  f.box(0,0,2.268,w+.067,.481,.16,green);
  for(const m of both)f.box(m*(w-.038)/2,.02,.119,.053,.419,2.228,oak);
  for(let n=0;n<=rows;n++){
    const h=.441+1.789*n/rows;
    f.box(0,.026,h,w,.416,.061,enamel);
    f.box(0,.24,h,.996*w,.035,.052,brushed);
    if(n>0)f.box(0,.198,h-.024,.99*w,.061,.03,cold);
    if(n===rows)continue;
    const span=(w-.116)/count;
    for(let j=0;j<count;j++){
      if((n+j*3)%29===22)continue;
      const x=(j-(count-1)*.5)*span,a=.121+.047*((n+Math.floor(j/3))%3);
      const colour=band[(2*n+Math.floor(j/4))%band.length];
      f.box(x,.107,h+.063,span-.016,.156,a,0xeae9da);
      f.box(x,.189,h+.061+a*.291,span-.016,.011,.041,colour);
      f.box(x,.19,h+.046+a,span*.61,.012,.012,colour);
      if(j%4===0)f.box(x,.271,h+.012,span+.026,.028,.042,0xf2e2bb);
    }
  }
}

function pharmacy(k){
  const {frame,R,K}=k;
  const f=shell(k,pharm,3.686,k.limestone,enamel,green,true);
  f.box(0,.313,2.622,6.223,.104,.868,green);
  f.sign('천사약국',0,.389,3.052,3.254,.566,'#fcfbef');
  for(const m of both){
    const x=m*2.511;
    f.box(x,.387,2.732,.691,.045,.689,0xf5f2dc);
    f.sign('약',x,.424,3.083,.536,.561,'#af483b');
  }
  const cross=k.frame(59.462,7.574,0,R+pi/2);
  cross.box(0,0,3.107,1.123,.114,.093,blackened);
  cross.box(-.211,0,2.286,.746,.169,.731,brushed);
  for(const m of both){
    const label=k.frame(59.462+m*.09,7.785,0,R+m*pi/2);
    label.box(0,0,2.322,.657,.047,.659,green);
    label.sign('약',0,.029,2.654,.474,.508);
  }
  const desk=frame(62.339,3.991);
  contact(K,desk,0,0,5.661,1.281,.027);
  desk.box(0,0,.012,4.244,.632,.951,enamel,true);
  desk.box(0,.02,.948,4.379,.756,.071,k.limestone);
  desk.box(0,.324,.101,4.096,.024,.751,{tex:k.reeds,color:0xddd8d1});
  desk.box(0,.355,.842,4.167,.046,.057,bronze);
  desk.box(0,.386,.468,4.107,.039,.239,green);
  desk.sign('접수     ·     수납',0,.425,.589,2.044,.205);
  desk.box(0,-.056,1.028,.033,.604,.371,k.glass);
  for(const m of both){
    const s=m*1.362;
    desk.box(s,0,1.023,.276,.214,.032,blackened);
    desk.box(s,.049,1.055,.072,.077,.204,brushed);
    desk.box(s,.121,1.189,.487,.103,.299,blackened);
    desk.box(s,.183,1.228,.416,.021,.217,0xc0cfc5);
    desk.box(s+.376*m,.114,1.02,.174,.253,.121,green);
    desk.box(s+.376*m,.114,1.13,.136,.187,.034,enamel);
  }
  for(const x of [-.659,.651])for(const sign of [-1,1]){
    desk.box(x,.178,1.022,.221,.172,.043,0xd0b88f);
    desk.box(x+.114*sign,.178,1.059,.022,.172,.036,oak);
  }
  k.person(61.797,3.08,0,.18,0xe5ebe5,'shirt',false);
  k.person(62.894,2.002,0,pi-.619,0xd0e1de,'blouse',false);
  k.person(61.044,4.935,0,pi-.133,0x536b82,'suit',false);
  const waiting=frame(65.278,5.408,0,R-pi/2);
  waiting.box(0,0,.041,2.316,.433,.349,oak,true);
  for(const x of [-.739,0,.739]){
    waiting.box(x,0,.382,.689,.514,.091,mint);
    waiting.box(x,-.234,.437,.689,.083,.509,green);
    for(const m of both)waiting.box(x+m*.318,.029,.479,.043,.317,.152,oak);
  }
  k.person(65.25,6.142,0,-pi/2+.11,0x8d6851,'cardigan');
  deckPlant(k,f,-2.761,-.703,.022,.239,mint);
  // Keep above the seated visitors' heads, with a restrained backlit pattern.
  waiting.box(0,-.349,1.678,2.588,.079,.858,oak);
  waiting.box(0,-.297,1.726,2.491,.045,.752,mint);
  for(let i=0;i<9;i++){
    const x=(i-4)*.262;
    waiting.box(x,-.257,2.043,.159,.044,.055,i%2?green:enamel);
    waiting.box(x,-.251,1.987,.055,.045,.159,i%2?green:enamel);
  }
  waiting.box(0,-.276,2.514,2.621,.261,.067,oak);
  waiting.box(0,-.233,2.482,2.431,.048,.043,opal);
  k.detail('천사약국 · 벽면 선반과 접수대',pharm,()=>{
    for(const x of [60.449,62.502,64.562])pharmacyDisplay(k,frame(x,1.194),1.931,6,11);
    pharmacyDisplay(k,frame(59.478,3.509,0,R+pi/2),3.437,6,19);
    pharmacyDisplay(k,frame(65.509,2.592,0,R-pi/2),2.338,5,13);
    for(const [s,label] of [[61.312,'접수'],[63.324,'수납']]){
      const b=frame(s,4.034);
      b.box(0,0,2.037,1.459,.122,.351,green);
      b.sign(label,0,.076,2.232,1.098,.228);
      b.box(0,.024,2.012,1.509,.183,.036,opal);
      for(const m of both)b.box(m*.553,0,2.366,.026,.033,1.311,brushed);
    }
  });
}

export function deckRetail(k){
  market(k);
  pharmacy(k);
  // The thresholds of the cafe remain clear. Return each wall
  // to its neighbor with a narrow flashing over the expansion joint.
  for(const [s,a,b] of [[50.833,1.112,6.783],[59.028,.896,7.054],[65.963,2.844,5.66]]){
    const f=k.frame(s,(a+b)*.5);
    f.box(0,0,.013,.128,b-a,3.491,0x555950,true);
    f.box(0,0,3.472,.149,b-a,.058,brushed);
  }
}


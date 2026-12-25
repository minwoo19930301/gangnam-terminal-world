// Marquis reception, changing rooms and treatment suites. The dark stone
// desk, grooved timber, broad linear pendant and brown leather seating are
// based on Marriott's published reception photograph. The partition plan
// and private-room furniture are interpretations within the existing shell.
import {bays} from './jwmarriott-lounge.js';
import {bathrooms} from './jwmarriott-bedrooms.js';

const pi=Math.PI,white=0xf0eae1,cream=0xe0c9aa,slate=0x353136,coal=0x292627;
const wax=0xece2ca,walnut='jwWalnut',stone='jwHoney',ink=0x292c30;
const bronze={tex:'metal',color:0x9a7453},steel={tex:'metal',color:0x94928e};
const soft={tex:'emit',color:0xfbd9ab},glow={tex:'emit',color:0xffefcf};
const staff=0x373438,leather=0x95634b;

export function surfaces(K){
  // Warm basalt and satin limestone tiles in five staggered shades.
  K.texture('jwBasalt',384,384,(g,w,h)=>{
    const rand=K.rand(1927);
    g.fillStyle='#574941';g.fillRect(0,0,w,h);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=i*w*.25,z=j*h*.25;
      const t=g.createLinearGradient(x,z,x+w*.29,z+h*.23);
      const pal=['#554a43','#433c38','#4f4541','#524a45','#423b36'];
      t.addColorStop(0,pal[Math.floor(rand()*5)]);
      t.addColorStop(1,pal[Math.floor(rand()*5)]);
      g.fillStyle=t;g.fillRect(x+1,z+1,w*.25-1,h*.25-1);
    }
    for(let k=0;k<23000;k++){
      g.fillStyle=k%2?'rgba(232,217,190,.046)':'rgba(32,23,19,.065)';
      g.fillRect(w*rand(),h*rand(),.49+rand()*3.42,.62+rand());
    }
  },[3.647,3.647],{lazy:true});
}

function spa(K,A){
  surfaces(K);
  const f=bays(K,A);
  const {box,solidBox,round,rod,profile,vertex,patch,place}=f;
  function cove(x,z,w,d,h,base=0xdacbb5,c=cream){
    box(x,z,h+.099,w,d,.081,base);
    for(const k of [-1,1]){
      box(x+k*(w/2-.182),z,h-.166,.357,d,.235,c);
      box(x+k*(w/2-.392),z,h-.043,.118,d,.048,soft);
      box(x,z+k*(d/2-.188),h-.167,w-.713,.382,.234,c);
      box(x,z+k*(d/2-.39),h-.044,w-.688,.109,.053,soft);
    }
  }
  function handTowel(x,z,b,r=0,n=1){
    const at=place(x,z,r);
    for(let i=0;i<n;i++){
      const t=b+.069*i,w=.391-.017*i;
      profile(x,z,t,[[0,w,.213],[.019,w+.023,.248],[.059,w+.027,.233],[.077,w-.019,.202]],
        i%2?0xe9e0d2:white,{n:8,r});
      box(...at(.009,.12),t+.031,w-.026,.008,.011,0xc1ab8e,r);
    }
  }
  function toiletries(x,z,b,r){
    const at=place(x,z,r);
    box(x,z,b,.399,.217,.031,0x614c40,r);
    for(let i=-1;i<=1;i++){
      const [u,v]=at(.119*i,.014*i),h=b+.043;
      round(u,v,h,.041,.123,i===0?0xb88943:0x5f4225,8);
      round(u,v,h+.031,.042,.063,i===0?0xf0e0bd:0xded2c1,8);
      round(u,v,h+.122,.026,.042,ink,8);
      box(...at(.119*i+.018,.014*i),h+.159,.078,.013,.018,ink,r);
    }
  }
  function reed(x,z,b,size=1){
    profile(x,z,b,[[0,.329,.329],[.161,.393,.393],[.662,.436,.436],[.686,.409,.409]],
      0x554136,{rounded:false,n:10});
    round(x,z,b+.684,.198,.022,0x3d3029,10);
    for(let i=0;i<19;i++){
      const t=i*2.399,dx=Math.cos(t),dz=Math.sin(t),v=.194+Math.abs(Math.sin(t*7))*.207;
      const h=b+.823+size*(.278+.714*Math.abs(Math.sin(i*2.1)));
      const p=(r,y,w=0)=>vertex(x+dx*r+w*dz,y,z+dz*r-w*dx);
      const top=p(v,h),ridge=p(v*.782,h+.016),root=p(.096,b+.691);
      for(const k of [-1,1])patch(k>0?0x65744d:0x47533d,[root,p(.178,h-.126,.047*k),top,ridge],
        dx+k*.4*dz,.528,dz-k*.41*dx);
    }
  }
  return {...f,cove,handTowel,toiletries,reed};
}

export function reception(K,A){
  const {box,solidBox,round,rod,person,barrel,sofa,guest,flower,lamp,caseAt,sign,shade,landscape,reed,lights,cove}=spa(K,A);
  box(1.38,26.018,.015,14.642,23.887,.014,{tex:'jwBasalt',gloss:.55});
  box(12.877,19.049,.015,8.246,10.102,.014,'jwBasalt');
  box(16.451,31.048,.015,1.037,13.68,.014,'jwBasalt');
  lights(-5.91,8.779,14.034,37.981,3.831,5,7,0xe4d8c5);
  lights(8.797,16.971,14.072,24.153,3.831,2,3,0xd7cbc0);
  cove(-3.442,27.785,4.928,11.379,3.197,0x594334,0x573f31);
  // Slat screen behind the desk. Keep both changing-room doors in view.
  const top=3.122;
  for(let i=0;i<12;i++){
    const z=22.461+i*.967;
    box(-5.877,z,.021,.083,.966,top,0x493a32);
    box(-5.801,z,.087,.067,.885,top-.118,i%3===0?0x3a302c:walnut);
    if(i%3===0)box(-5.741,z-.446,.091,.065,.038,top-.165,bronze);
  }
  for(const k of [-1,1]){
    const z=27.788+k*4.121;
    solidBox(-3.478,z,.023,1.355,.737,3.147,0x403b38);
    for(let i=0;i<4;i++)box(-2.773,z,.037+i*.762,.07,.677,.741,(k*i)%2?0x514d47:0x413d3a);
    box(-4.153,z-k*.412,.056,2.071,.146,3.051,0x584739);
    box(-3.614,z-k*.512,2.744,2.41,.039,.044,soft);
    const a=k>0?35.5:17.5;
    for(const s of [-1,1]){
      box(-5.843,a+s*.961,.045,.181,.106,2.544,walnut);
      box(-5.734,a+s*.969,.05,.021,.039,2.511,bronze);
    }
    box(-5.848,a,2.506,.199,2.023,.571,0x493931);
    sign(k>0?'여성 라커 · 사우나':'남성 라커 · 사우나',-5.724,a,2.777,1.877,.332,'E',null);
    box(-5.719,a,3.034,.053,2.022,.042,soft);
  }
  // Recessed toe-light and a narrow suspended bar below the timber soffit.
  solidBox(-3.292,27.831,.175,.918,7.108,1.027,{tex:'jwBasalt',color:0xc5c0ba});
  box(-3.328,27.832,.044,.707,7.023,.148,0x4e382c);
  box(-2.971,27.833,.041,.078,6.911,.039,soft);
  box(-3.292,27.833,1.183,.987,7.16,.046,slate);
  box(-3.301,27.839,2.648,.074,7.171,.078,bronze);
  box(-3.301,27.839,2.627,.077,7.138,.035,glow);
  for(const k of [-1,1]){
    const z=27.826+k*1.623;
    rod([-3.301,2.684,27.828+k*2.946],[-3.301,3.33,27.828+k*2.946],.0077,slate);
    person(-4.332,z,pi/2,k>0?staff:slate,'suit',k>0?1.684:1.766);
    box(-3.611,z,1.226,.192,.387,.026,ink);
    box(-3.626,z,1.243,.031,.041,.131,ink);
    box(-3.646,z,1.329,.039,.532,.314,ink);
    box(-3.666,z,1.354,.021,.484,.272,0x414c55);
    box(-3.099,z+.33,1.225,.28,.244,.021,bronze);
    box(-3.091,z+.337,1.246,.227,.183,.009,white);
  }
  sign('RECEPTION',-2.825,30.492,1.027,.902,.124,'E',null,'#b9aca2');
  sign('마르퀴스 스파 & 피트니스 클럽',-5.726,27.917,2.219,4.284,.353,'E',null);
  flower(-3.268,24.924,1.229,.881,2);
  person(-2.041,29.557,-1.726,0x765649,'cardigan',1.659);
  caseAt(-1.718,30.028,-1.292,0x704639,.62);
  person(-1.846,26.228,-1.48,0x4f565c,'knit',1.803);
  // Leave the long path from the lift at z=32 and the desk queue open.
  box(5.167,27.724,.031,5.052,5.486,.009,'jwLoungeRug');
  sofa(7.119,27.693,-pi/2,3.309,leather);
  for(const k of [-1,1])barrel(4.318,27.732+k*1.425,k>0?pi-.342:.217,0x976952,{size:1.201});
  guest(7.021,27.995,-pi/2,2);
  guest(4.304,26.344,.142,1);
  shade(5.147,27.686,1.627,1.396,0,.043);
  solidBox(5.117,27.689,.192,1.524,1.22,.178,0x3d2c25);
  box(5.122,27.681,.354,1.541,1.237,.049,slate);
  flower(5.132,27.71,.405,.651);
  for(let i=0;i<4;i++)box(4.682,27.957,.41+.012*i,.348,.254,.013,i%2?cream:0x988678,.021*i);
  landscape(8.674,27.754,-pi/2,.966,4.014,1.958,1);
  for(const z of [24.647,30.712])reed(7.486,z,.038,1.193);
  sofa(1.47,36.956,pi,3.184,0xa08572);
  guest(1.617,36.888,pi-.103,4);
  round(3.593,36.887,.034,.35,.431,slate,12);
  lamp(3.593,36.888,.47,.752);
  // A second, smaller waiting area along the west bank leaves the
  // straight queue, locker approach and north-south axis unobstructed.
  box(-3.326,20.644,.031,4.541,3.372,.008,'jwLoungeRug');
  sofa(-5.153,20.671,pi/2,2.748,0xa18368);
  guest(-5.077,20.158,pi/2+.214,3);
  landscape(-5.841,20.693,pi/2,.923,2.596,1.348,1);
  round(-3.591,20.664,.055,.302,.371,walnut,14);
  round(-3.591,20.664,.424,.558,.064,stone,16);
  flower(-3.69,20.707,.489,.551);
  barrel(-2.02,21.325,-1.943,0x8a6652,{size:1.144});
  barrel(-2.073,19.857,-1.026,0x988065,{size:1.147});
  person(3.808,19.561,2.422,0x8e8d89,'cardigan',1.62);
  person(4.381,18.838,-.736,staff,'suit',1.789);
  reed(-5.149,15.342,.04,1.322);
  for(const s of [-1,1]){
    box(3.397+s*1.949,14.21,3.087,.013,.013,.746,bronze);
    box(3.376+s*1.864,14.179,2.584,.041,.114,.461,bronze);
  }
  box(3.377,14.193,2.526,4.023,.082,.631,slate);
  sign('트리트먼트   1 – 5   ←        6 – 9   ·   커플   →',3.377,14.245,2.833,3.832,.346,'S',null);
  sign('엘리베이터  ↑       라커  →       리셉션  ↗',3.379,14.141,2.833,3.831,.346,'N',null);
  sofa(12.36,15.161,0,3.447,0x97725e);
  reed(14.674,15.333,.051,1.156);
  // Ceiling-mounted directional markers face the actual corridor.
  box(12.714,19.466,2.726,3.184,.087,.606,slate);
  for(const k of [-1,1])round(12.714+k*1.238,19.466,3.283,.013,.547,bronze,7);
  sign(['수영장 B3 · 피트니스 B4','엘리베이터 · 계단 ↓'],12.714,19.411,3.025,3.054,.493,'N',null);
  sign(['마르퀴스 스파 →','스파 레스토랑 ←'],12.715,19.52,3.024,3.024,.491,'S',null);
}

export function changing(K,A,start){
  const f=spa(K,A);
  const {box,solidBox,round,person,visitor,rod,profile,shade,sign,lights,handTowel,toiletries}=f;
  const {shower}=bathrooms(K,A,f);
  const first=start===14;
  lights(-28.869,-6.116,start+.131,start+11.878,3.124,9,4,0xe1d5c5);
  lights(-33.024,-29.081,start+.123,start+11.87,2.648,2,4,0xb5a998);
  for(let j=0;j<2;j++){
    const z=start+3.529+j*4.016;
    for(let bank=0;bank<3;bank++){
      const x=-25.083+bank*5.611;
      const color=first?0x694c39:0x9a7051;
      solidBox(x,z,.142,4.783,1.081,1.976,0x4d3b32);
      box(x,z,.043,4.673,.954,.114,slate);
      box(x,z,2.098,4.812,1.138,.089,walnut);
      for(let k=0;k<9;k++){
        const a=x+(k-4)*.529;
        for(const d of [-1,1]){
          box(a,z+d*.566,.173,.514,.055,1.893,k%4?color:walnut);
          box(a,z+d*.593,.248,.419,.023,1.717,k%4?walnut:color);
          box(a-d*.153,z+d*.619,1.121,.102,.043,.153,0x32302c);
          box(a-d*.153,z+d*.646,1.183,.072,.015,.058,bronze);
          box(a,z+d*.611,1.737,.161,.011,.051,0xdcc29a);
          for(const s of [0,1])box(a,z+d*.613,.283+s*.03,.227,.014,.012,0x352e2a);
        }
      }
      if(j===0){
        // Short upholstered benches, with transverse passages rather
        // than a continuous beam obstructing travel between the banks.
        const v=z+2.012;
        solidBox(x,v,.331,3.332,.493,.114,0x5c3a2b);
        for(const s of [-1,1]){
          box(x+s*1.323,v,.012,.136,.376,.348,walnut);
          box(x+s*.834,v,.441,1.662,.472,.068,0xa98160);
          box(x+s*.834,v-.239,.463,1.626,.017,.012,cream);
        }
        if((bank===0)===first)handTowel(x+1.189,v,.509,.082,2);
      }
      for(const d of [-1,1]){
        const u=x+(bank-1)*.012;
        box(u,z+d*1.029,3.037,4.886,.106,.089,slate);
        box(u,z+d*1.029,3.021,4.746,.054,.034,glow);
      }
    }
  }
  // Individual powder stations. Every gap in front of the two shower
  // doorways is kept clear and the stools sit under their own counters.
  const end=start+11.445;
  solidBox(-19.739,end,.637,16.634,.76,.142,walnut);
  box(-19.739,end,.763,16.725,.829,.071,stone);
  for(let i=0;i<8;i++){
    const x=-26.984+i*2.068;
    box(x,end+.361,.846,2.047,.085,1.836,0x513d31);
    box(x,end+.293,1.039,1.773,.069,1.432,0xaaa9a0);
    box(x,end+.248,1.117,1.591,.023,1.236,0xbfc0b5);
    for(const s of [-1,1]){
      box(x+.817*s,end+.237,1.109,.048,.039,1.273,glow);
      box(x+.933*s,end+.191,.845,.049,.342,1.79,walnut);
      box(x+.896*s,end,.071,.048,.698,.592,walnut);
    }
    const v=end-.722;
    round(x,v,.042,.211,.034,slate,12);
    round(x,v,.073,.046,.373,bronze,8);
    profile(x,v,.427,[[0,.348,.348],[.046,.487,.487],[.113,.431,.431]],leather,{rounded:false});
    toiletries(x+.473,end,.839,pi);
    handTowel(x-.462,end,.838,pi+.018,1+i%2);
    if(i%2===0){
      rod([x-.572,.916,end+.149],[x-.578,1.148,end+.141],.031,ink);
      rod([x-.552,1.161,end+.141],[x-.727,1.191,end+.133],.048,slate);
    }
  }
  const b=start+9.227;
  solidBox(-31.615,b,.101,2.306,3.663,.341,walnut);
  solidBox(-32.376,b,.443,.814,3.661,.396,walnut);
  box(-32.928,b,.047,.235,4.944,2.539,0x805438);
  for(let j=0;j<13;j++){
    const z=b+(j-6)*.274;
    box(-31.299,z,.447,1.613,.257,.059,0xb48256);
    box(-32.38,z,.832,.856,.257,.062,0xb78154);
  }
  for(let j=0;j<11;j++)box(-32.811,b,.936+j*.131,.057,4.812,.113,0xae794f);
  for(let j=0;j<3;j++)shower(-32.049,start+1.373+j*1.807,1.762,1.813,pi/2);
  box(-31.027,start+6.533,.021,3.622,.114,2.588,{tex:'glass',color:0xd3dfda});
  box(-31.034,start+6.543,2.584,3.631,.163,.117,0x51483d);
  rod([-29.212,.041,start+6.536],[-29.212,2.635,start+6.536],.028,steel);
  person(-10.52,start+3.847,-1.721,first?0x796557:0xbbaa9b,'shirt',first?1.784:1.643);
  person(-23.262,start+6.647,2.974,first?0x575965:0x917359,'knit',first?1.747:1.679);
  visitor(-13.317,start+5.436,first?-.128:2.841,'shirt',1.701,0xc2b8aa);
  visitor(-20.762,start+10.739,.074,'shirt',1.722,0x665958);
  const v=start+(first?3.5:9.5);
  sign('마르퀴스 클럽',-6.121,v,2.786,2.143,.292,'W',null,'#725e49');
  shade(-9.138,start+6.983,.413,.441,0,.021);
}

export function treatmentEntry(K,A){
  const {box,round,reed,lights,landscape,person}=spa(K,A);
  box(-.041,11.041,.015,65.929,5.887,.013,'jwBasalt');
  lights(-33.021,32.978,8.137,13.989,3.348,22,2,0xddcbb3);
  for(const s of [-1,1]){
    box(.012,11.04+s*2.591,3.109,65.697,.558,.257,walnut);
    box(.021,11.041+s*2.302,3.218,65.58,.112,.112,soft);
    box(.013,11.053+s*2.193,.031,65.631,.052,.009,bronze);
    box(.019,11.048+s*2.112,.031,65.622,.023,.011,0xc4b197);
    const x=32.912*s;
    box(x,11.064,.043,.151,5.72,3.187,walnut);
    landscape(32.803*s,11.092,-s*pi/2,.831,3.119,1.713,s+1);
  }
  for(let i=0;i<10;i++){
    const x=-27+6*i;
    for(const k of [-1,1]){
      box(x+k*.656,8.112,.033,.081,.238,2.594,walnut);
      box(x+k*.695,8.192,.043,.058,.123,2.558,bronze);
      box(x+k*1.72,8.124,.034,1.861,.036,2.86,0xb7a086);
      box(x+k*1.717,8.161,.238,1.702,.031,2.539,0xc6b599);
    }
    box(x,8.146,2.601,1.469,.127,.135,walnut);
    box(x+1.644,8.228,1.538,.291,.156,.607,0x584530);
    box(x+1.643,8.308,1.595,.157,.058,.469,glow);
    if(i%3===0)reed(x-2.149,8.803,.032,1.097);
  }
  person(-12.773,10.157,2.486,0xe7dbce,'shirt',1.648);
  person(14.326,11.936,-1.163,0x7b6855,'knit',1.769);
  person(24.468,9.341,2.839,0xf0ebdf,'shirt',1.692);
}

export function care(K,A,c,i){
  const f=spa(K,A);
  const {box,solidBox,profile,round,shade,rod,handTowel,toiletries,landscape,lamp,cove,person,reed}=f;
  const {shower,tub,vanity}=bathrooms(K,A,f);
  const two=i===9;
  function table(x,z){
    shade(x,z,.974,2.126,0,.025);
    solidBox(x,z,.219,.726,1.843,.448,0x593e2e);
    for(const s of [-1,1]){
      box(x+s*.337,z,.034,.072,1.917,.532,walnut);
      for(let j=-1;j<=1;j++)box(x+s*.364,z+j*.587,.303,.029,.546,.287,0x81644f);
      box(x+s*.384,z+.486,.399,.032,.706,.033,bronze);
    }
    // Soft upper layers, fitted corners, folded throw, face cradle and
    // rolled towel. The tinted silk drapes over each side of the bed.
    profile(x,z,.648,[[0,.783,1.923],[.061,.917,2.077],[.121,.921,2.08],[.181,.821,2.02]],
      0xede4d6,{n:16});
    profile(x,z-.197,.787,[[0,.927,1.596],[.029,.933,1.666],[.083,.846,1.585]],white,{n:16});
    profile(x,z+.578,.811,[[0,.931,.681],[.046,.931,.693],[.074,.861,.689]],i%2?0xb59872:0xd2bb97);
    for(const k of [-1,1]){
      box(x+k*.461,z+.559,.497,.037,.677,.342,i%2?0x9f7a54:0xb09b80);
      box(x+k*.482,z+.557,.512,.016,.643,.036,cream);
      box(x+k*.482,z+.558,.571,.016,.643,.011,cream);
    }
    profile(x,z-.733,.859,[[0,.599,.313],[.042,.666,.354],[.093,.593,.326],[.106,.36,.236]],
      0xf5f1ea,{n:14});
    profile(x,z-.722,.966,[[0,.194,.151],[.004,.154,.119]],0xb49e89,{rounded:false,n:10});
    handTowel(x,z+.602,.896,.039,2);
  }
  if(two){
    // Stacked towels and the bath wall are visible through the glass.
    box(c-2.773,-3.228,2.101,.068,3.022,.633,walnut);
    for(let j=0;j<7;j++){
      const h=2.168+j*.069;
      box(c-2.709,-3.227,h,.049,2.863,.033,0x996c49);
    }
    rod([c-2.672,1.227,-2.168],[c-2.672,1.227,-4.292],.024,steel);
    for(let j=0;j<3;j++){
      const z=-2.591-j*.631;
      box(c-2.653,z,.642,.067,.508,.618,j===2?0xd6c7ad:white);
      box(c-2.613,z,.723,.014,.502,.041,cream);
    }
    table(c-1.148,3.653);table(c+1.148,3.653);
    tub(c-1.242,-3.164,2.696,1.481,pi/2);
    vanity(c+.823,-5.479,3.232,0,true);
    shower(c+2.027,-2.762,1.488,1.471,-pi/2);
  }else{
    table(c,3.667);
    shower(c-1.971,-3.297,1.969,1.748,pi/2);
    vanity(c-.011,-5.469,3.503,0);
    if(i%3===1)person(c+1.061,4.76,-1.864,0xece3d6,'shirt',1.647+.011*i);
  }
  cove(c,4.027,5.801,7.861,2.918,0x9e7959,0xcbb496);
  cove(c,-3.028,5.789,5.801,2.887,0xe6d9c9,0xbda88c);
  box(c,4.062,2.997,4.763,6.728,.063,0xe1d1bc);
  box(c+.083,-2.876,.016,5.675,5.641,.007,stone);
  for(let j=0;j<7;j++){
    const x=c-2.563+j*.559;
    box(x,.097,.033,.547,.082,2.837,j%3?walnut:0x674738);
    box(x,.151,.074,.039,.056,2.626,0x473128);
  }
  landscape(c-.739,.244,0,.923,2.361,1.208,i%3);
  for(const x of [c-2.119,c+.747]){
    box(x,.228,1.206,.167,.171,.738,bronze);
    box(x,.299,1.243,.094,.088,.636,soft);
  }
  // Short console on the back wall rather than cardboard blocks on the floor.
  solidBox(c-.657,.467,.194,3.338,.515,.671,walnut);
  box(c-.657,.471,.835,3.366,.545,.048,stone);
  for(let j=0;j<4;j++){
    const x=c+.166+j*.161;
    round(x,.494,.891,.066,.071+.039*(j%2),wax,7);
    round(x,.498,.964+.039*(j%2),.017,.036,glow,6);
  }
  handTowel(c-1.591,.576,.886,.041,2);
  solidBox(c+2.437,3.737,.075,.687,1.195,.721,walnut);
  box(c+2.437,3.737,.759,.712,1.214,.092,stone);
  toiletries(c+2.412,3.937,.853,pi/2);
  handTowel(c+2.373,3.516,.859,pi/2,3);
  round(c-2.476,6.541,.032,.199,.062,slate,10);
  round(c-2.476,6.541,.092,.149,.648,walnut,9);
  round(c-2.476,6.541,.714,.354,.061,0x945e37,14);
  lamp(c-2.476,6.542,.786,.662);
  reed(c-2.417,1.369,.035,1.024);
  for(const s of [-1,1]){
    // Align the panel joints above the skirting. Keep the bed,
    // counter and bathroom door clear of the two wall sconces.
    box(c+s*2.824,4.056,.031,.067,7.685,.114,walnut);
    box(c+s*2.861,4.011,.132,.082,7.721,.842,walnut);
    box(c+s*2.791,4.019,.939,.103,7.743,.052,bronze);
    box(c+s*2.837,4.041,.996,.092,7.705,1.912,0xccb69a);
    for(let j=0;j<6;j++){
      const z=.867+j*1.264;
      box(c+s*2.814,z,.223,.052,1.173,.681,0x775541);
      box(c+s*2.779,z,1.014,.042,1.187,1.847,j%2?0xc0ac91:0xcbb396);
      if(j!==1&&j!==4)continue;
      box(c+s*2.713,z,1.335,.119,.416,.977,walnut);
      box(c+s*2.627,z,1.466,.089,.297,.708,bronze);
      box(c+s*2.559,z,1.491,.068,.216,.682,soft);
      for(let i=0;i<3;i++)box(c+s*2.51,z,1.522+.298*i,.034,.249,.023,bronze);
    }
    box(c+s*2.827,-3.021,.026,.079,5.644,.205,stone);
    box(c+s*2.824,-3.024,1.23,.071,5.633,.064,bronze);
    box(c+s*2.821,-3.024,1.323,.061,5.636,.643,stone);
    box(c+s*2.784,-3.022,1.971,.032,5.631,.083,soft);
    box(c+s*.664,7.916,.023,.11,.112,2.569,walnut);
  }
}

export function diningRoom(K,A){
  const {box,solidBox,round,person,barrel,guest,flower,reed,lights,landscape,shade,sign}=spa(K,A);
  lights(17.127,33.045,14.137,37.929,3.452,5,7,0xd9cbb6);
  for(let i=0;i<6;i++){
    const z=16.27+i*3.857;
    box(32.937,z,.037,.133,3.794,3.429,0x6e5242);
    box(32.861,z,.171,.069,3.729,3.078,0x8e7159);
    if(i%2===0)landscape(32.791,z,-pi/2,.993,2.857,1.594,i%3);
    for(const s of [-1,1]){
      box(32.757,z+1.713*s,.053,.19,.086,3.318,walnut);
      box(32.653,z+1.713*s,.226,.036,.031,2.969,soft);
    }
  }
  function meal(x,z,p){
    box(x,z,.801,.499,.314,.032,0x624334);
    for(let i=0;i<4;i++){
      const a=x+.219*(i%2)-.113,v=z+.142*Math.floor(i/2)-.073;
      round(a,v,.837,.081,.047,white,9);
      round(a,v,.879,.067,.01,[0xdecdac,0xaa622d,0x83914e,0xc1844b][(i+p)%4],8);
    }
    for(let i=0;i<2;i++)box(x+.22+.015*i,z,.837,.007,.269,.01,steel);
    round(x-.172,z+.211,.803,.051,.105,white,9);
  }
  for(let k=0;k<3;k++){
    for(let j=0;j<5;j++){
      const x=20.21+k*4.311,z=[17.816,20.527,25.694,29.34,34.361][j];
      const ix=k*5+j;
      shade(x,z,1.609,2.032);
      solidBox(x,z,.709,1.571,1.011,.088,ix%2?0x8d694d:walnut);
      box(x,z,.064,.553,.477,.683,0x443934);
      box(x,z,.034,1.037,.716,.051,bronze);
      for(const s of [-1,1])for(const t of [-1,1]){
        const r=t>0?pi:0,a=x+s*.396,b=z+t*.942;
        barrel(a,b,r,(ix+k)%3?0xbba184:0x887367,{size:.903,back:.961});
        if(ix%4===1||(ix%3===0&&s*t===1)){
          guest(a,b,r+.064*(s-t),ix+(s+t+4)/2);
          meal(a,z+.263*t,ix);
        }else{
          round(a,z+.271*t,.805,.101,.026,white,9);
          box(a+.156,z+.277*t,.806,.049,.211,.017,cream);
        }
      }
      if(ix%5===1)flower(x,z,.809,.382,ix);
      else round(x,z,.811,.071,.118,0xb68854,8);
      if(ix%2===0){
        round(x,z,2.146,.011,1.313,bronze,6);
        round(x,z,1.862,.307,.307,0xa27754,12);
        round(x,z,1.857,.281,.019,glow,12);
      }
    }
  }
  for(let i=0;i<4;i++){
    const x=21.761+i*2.241;
    solidBox(x,15.168,.133,2.201,.881,.824,walnut);
    box(x,15.171,.918,2.229,.948,.079,slate);
    for(let j=0;j<4;j++){
      round(x+.49*(j-1.5),15.197,.999,.186,.202,j%2?cream:steel,12);
      round(x+.49*(j-1.5),15.215,1.183,.143,.04,0x596741,11);
    }
  }
  person(25.593,16.046,pi-.113,0xebe3d7,'shirt',1.722);
  person(30.879,23.618,-1.268,staff,'suit',1.663);
  person(19.177,31.142,.827,0x5d4d43,'cardigan',1.776);
  for(const z of [15.956,23.255,32.285,36.765])reed(31.836,z,.036,1.169);
}

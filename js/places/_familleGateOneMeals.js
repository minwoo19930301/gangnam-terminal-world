// Two independent rooms off the Gate 1 route. Hoho opens under
// a white shopfront and a ceiling of radial-cut ash strips. At
// Jinjung the service counter is behind a row of amber glass lights.
import {bronze,gold,brushed,blackened,walnut,opal,contact,leafSpray} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';
import {fixtureLight,brothPot} from './_familleRearTables.js';
import {fittedCounter,bottleRow,tuckedChair,roundSeal,sides,iron,chalk} from './_famillePlazaFittings.js';

const pi=Math.PI, ash={tex:'wood',color:0xe1bd8d,scale:[2.05,.93]};
const milk={tex:'emit',color:0xfff3d6}, powder=0xfff4dd;
const darkSteel={color:0x4b4c49,gloss:.41};
const yellow={color:0xf2ce64,gloss:.31};
const jade={color:0x668475,gloss:.44}, vermilion=0xab3e31;
const bowl=[[.433,0],[.493,.16],[.671,.31],[.873,.617],[1,1],[.931,1],[.844,.658],[.384,.391],[0,.39]];

function service(k,f,x,z,h,day,rice=false){
  // Mineral-glazed bowls with chopsticks and a turned teacup.
  const {box,disk}=f;
  const ceramic=day?chalk:jade;
  const B=.124;
  if(!rice){
    vessel(k.K,f,x,z,h,B,.08,bowl,ceramic,12);
    disk(x,z,h+.059,.106,.012,day?0xf2e6c8:0x803f25,12);
    disk(x-.031,z-.021,h+.071,.036,.011,day?0xe08d53:0xffecbd,9);
    disk(x-.031,z-.021,h+.08,.019,.007,day?0xebba91:0xe2902c,8);
    for(const m of sides){
      box(x+m*.063,z+.021,h+.069,.032,.055,.021,day?0xdc7450:0x86a145);
      box(x+m*.043,z+.044,h+.072,.024,.028,.01,0x617843);
    }
  }
  disk(x+.238,z-.023,h,.041,.093,ceramic,10);
  disk(x+.238,z-.023,h+.093,.034,.002,0x876144,10);
  box(x,z+.154,h,.185,.031,.016,jade);
  for(const m of sides)box(x,z+.154+m*.008,h+.019,.259,.009,.009,day?bronze:vermilion);
}

function twoTop(k,x,z,day,guests=[],turn=0){
  const f=k.orient(x,z,turn),{box}=f;
  const wood=day?ash:k.timber;
  contact(k.K,f,0,0,1.134,.998,.034);
  for(const a of sides){
    box(a*.36,0,.079,.06,.583,.084,k.smoked);
    for(const b of sides)box(a*.359,b*.248,.054,.058,.059,.678,wood);
  }
  box(0,0,.636,.815,.633,.094,wood);
  box(0,0,.724,.951,.697,.044,wood,true);
  const c=Math.cos(turn),s=Math.sin(turn);
  for(let i=0;i<2;i++){
    const m=i?1:-1;
    // Chairs face one another across the short dimension of the table.
    const yaw=turn+(i?pi:0);
    const x0=x+m*s*.568,z0=z+m*c*.568;
    tuckedChair(k,x0,z0,yaw,day?0xd6b586:0x894137,guests[i]);
    if(guests[i]||(!i&&Math.abs(z)<2.4))service(k,k.orient(x-m*c*.061+m*s*.128,z+m*c*.128+m*s*.061,yaw),0,0,.77,day);
  }
  box(.373,0,.771,.078,.121,.098,day?k.reeds:bronze);
  box(.373,0,.869,.064,.111,.025,powder);
}

function globes(k,f,points,top){
  for(const [x,z,h,r]of points){
    const profile=[];
    for(let i=0;i<=9;i++){
      const a=i*pi/9;
      profile.push([Math.sin(a),(1-Math.cos(a))*.5]);
    }
    f.disk(x,z,top-.071,.065,.082,brushed,10);
    f.disk(x,z,h+r-.021,.007,top-h-r-.044,bronze,6);
    f.disk(x,z,h+r-.026,.038,.071,brushed,9);
    vessel(k.K,f,x,z,h-r,r,2*r,profile,milk,14);
  }
}

function receptionTree(k,x,z){
  const {f,rod,K}=k;
  contact(K,f,x,z,.963,.844,.038);
  vessel(K,f,x,z,.027,.311,.517,[[.819,0],[.906,.02],[1,.904],[1,1],[.896,1]],chalk,14);
  f.disk(x,z,.496,.279,.046,0x675039,12);
  f.disk(x,z,.042,.266,.4,chalk,12,true);
  rod(f.xyz(x,z,.531),f.xyz(x-.07,z-.08,1.138),.073,walnut);
  for(const [dx,dz,dy,size] of [[.221,-.26,1.491,.65],[-.211,-.104,1.616,.742],[.045,.044,1.891,.783]]){
    rod(f.xyz(x-.07,z-.08,1.125),f.xyz(x+dx,z+dz,dy),.037,walnut);
    leafSpray(K,f,rod,x+dx,z+dz,dy,size);
  }
}

function smile(k,x,z,y,w,h){
  const {f,rod}=k;
  f.box(x,z,y-.5*h,w,.057,h,yellow);
  f.box(x,z+.032,y-.5*h+.034,w-.055,.009,h-.068,{tex:'emit',color:0xfee5a1});
  f.sign('hoho',x,z+.049,y+h*.11,w*.63,h*.317,'#3f342b',{bold:false,pxPerM:185});
  const p=i=>{
    const a=pi*(.194+.612*i/14);
    return f.xyz(x+w*.249*Math.cos(a),z+.058,y-h*.076-h*.266*Math.sin(a));
  };
  for(let i=0;i<14;i++)rod(p(i),p(i+1),.014,0x443530);
}

export function hoho(k){
  const {f,detail,sale,staff,D,W,H}=k;
  const {box,disk,sign}=f;
  box(0,.012,2.719,W-.12,.211,1.127,0xc2c0bd);
  box(0,.091,2.744,W-.201,.123,.875,0xb7b7bc);
  box(0,.132,2.695,W-.226,.059,.049,milk);
  sign('호호식당',-.196,.164,3.18,1.625,.413,'#fffaf3',{pxPerM:154});
  sign('일본가정식',1.35,.164,3.164,.843,.176,'#fffdf9',{pxPerM:206});
  box(1.22,-.142,1.671,.055,.141,.945,brushed);
  smile(k,1.256,-.057,1.829,.397,.473);
  detail('참나무 천장과 유백색 구등',()=>{
    for(let i=0;i<24;i++){
      const x=-2.214+i*.193;
      box(x,-D*.425,H-.216,.089,D*.817,.219,i%3===0?ash:k.timber);
    }
    for(const m of sides){
      const x=m*(W/2-.196);
      box(x,-3.721,2.612,.103,6.46,.674,0xf0e5d1);
      box(x-m*.031,-3.721,2.569,.143,6.49,.082,powder);
      box(x-m*.086,-3.721,2.554,.044,6.32,.024,opal);
      for(let i=0;i<5;i++){
        disk(m*1.068,-.813-i*1.311,H-.208,.057,.117,brushed,9);
        disk(m*1.068,-.813-i*1.311,H-.226,.043,.021,opal,9);
      }
    }
    globes(k,f,[[1.508,-2.22,2.117,.242],[1.658,-4.207,2.219,.186],[1.47,-5.993,2.154,.237],
      [-1.617,-4.276,2.261,.228],[-1.536,-5.979,2.134,.177],[-1.596,-1.124,2.276,.201]],H-.174);
  });
  detail('안내대와 유리 메뉴판',()=>{
    receptionTree(k,1.712,-.732);
    fittedCounter(k,{x:-1.671,z:-1.517,w:1.308,top:k.limestone,front:k.reeds,trim:brushed,terminal:-1});
    box(-2.119,-.611,.128,.024,.062,1.099,bronze);
    box(-2.119,-.611,.051,.407,.281,.068,darkSteel);
    box(-2.119,-.611,1.091,.428,.056,.579,bronze);
    box(-2.119,-.578,1.124,.394,.028,.511,chalk);
    sign('MENU',-2.119,-.557,1.565,.286,.083,'#694c36',{pxPerM:245});
    for(let i=0;i<5;i++){
      box(-2.23,-.558,1.188+i*.063,.091,.017,.036,i%2?0xd78c58:0xa6ac74);
      box(-2.059,-.558,1.203+i*.063,.157,.015,.012,0x9b815d);
    }
    for(let i=0;i<3;i++){
      const z=-.77-i*.737;
      box(-2.333,z,.051,.048,.634,1.005,ash);
    }
    for(const y of [1.213,1.657]){
      box(-2.296,-1.992,y,.152,1.533,.048,ash);
      for(let i=0;i<6;i++)disk(-2.246,-2.564+i*.214,y+.049,.042,.079,i%3?chalk:jade,10);
    }
  });
  staff(-1.651,-2.266,0xe2dcd3,.267);
  sale(-1.289,-.801,[['로스가츠정식','cutlet',-1.573,-1.593,.973],['사케동','salmonrice',-1.237,-1.394,.973]]);
  detail('창가 이인석과 배식구',()=>{
    for(const [x,z,shirts] of [[1.654,-2.151,[0xcaafa2]], [1.682,-4.04,[0x4b6069,0x8d7c64]],
      [1.658,-5.831,[]],[-1.703,-3.705,[]],[-1.706,-5.632,[0xac9480]]])twoTop(k,x,z,true,shirts);
    const u=-.136,v=-6.959;
    box(u,v,.032,4.35,.371,1.016,ash,true);
    box(u,v,1.032,4.467,.53,.077,powder);
    box(u,v,2.109,4.357,.227,1.556,powder);
    for(const x of [-2.239,-.957,1.979])box(x,v,.841,.083,.207,1.292,k.timber);
    box(u,v+.025,2.065,4.372,.261,.071,ash);
    box(u,v+.159,2.029,4.131,.041,.037,opal);
    bottleRow(k,f,-1.674,v,1.11,6);
    for(const x of [-.113,.242,.677])for(let i=0;i<4;i++)disk(x,v,1.111+i*.024,.116,.023,chalk,13);
    { const z=-7.994;
      box(0,z,.181,4.55,.315,1.103,brushed);
      box(0,z,1.538,4.55,.371,.067,brushed);
    }
  });
  staff(1.326,-7.467,0xd9d9d3,-.159);
}


function mottled(K){
  const key=K.texture('fam-amber-screen',256,192,(g,w,h)=>{
    let seed=20261225;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const c=g.createLinearGradient(0,0,0,h);
    c.addColorStop(0,'#b07537');c.addColorStop(.42,'#edd594');c.addColorStop(1,'#c67b39');
    g.fillStyle=c;g.fillRect(0,0,w,h);
    for(let i=0;i<6900;i++){
      const x=rnd()*w,y=rnd()*h;
      g.beginPath();g.arc(x,y,.46+rnd()*2,0,pi*1.32);
      g.fillStyle=i%2?'rgba(91,39,14,.16)':'rgba(255,255,207,.25)';g.fill();
    }
  },[.542,.341]);
  return {tex:key,gloss:.39,scale:[.542,.341]};
}

function teaWall(k,f,w,h){
  const {box}=f;
  const glass=mottled(k.K);
  box(0,0,.142,w,.056,h-.142,glass);
  for(const y of [.165,h*.49,h-.026])box(0,.019,y,w+.078,.094,.071,k.red);
  const n=Math.ceil(w/.627);
  for(let i=0;i<=n;i++)box((i/n-.5)*w,.014,.137,.064,.094,h-.106,k.red);
  box(0,.033,h+.045,w+.108,.178,.061,k.smoked);
  box(0,.059,h+.087,w-.08,.076,.017,gold);
}

function cooktop(k){
  const {f,red}=k;
  const {box,disk}=f;
  const a=-5.013;
  box(.08,a,.044,7.983,.611,.83,darkSteel,true);
  box(.08,a,.858,8.013,.627,.087,brushed,true);
  for(let j=0;j<5;j++){
    const x=-2.411+j*1.158;
    box(x,a+.312,.144,1.107,.034,.597,brushed);
    box(x,a+.355,.621,.531,.046,.032,darkSteel);
  }
  for(const x of [-2.698,-2.144,1.176])brothPot(k,f,x,a,.951,4,1.081);
  for(let i=0;i<6;i++){
    const x=1.882+i*.301;
    for(let j=0;j<3;j++)vessel(k.K,f,x,a,.956+.031*j,.116,.096,bowl,chalk,12);
  }
  box(0,a+.063,2.031,6.361,.712,.464,brushed);
  box(0,a+.391,2.039,6.415,.11,.061,iron);
  box(0,a+.428,2.225,5.732,.04,.033,opal);
  for(let j=0;j<4;j++)box(-2.239+j*1.487,a+.039,2.484,.248,.37,.995,darkSteel);
  for(const x of [-3.486,3.627]){
    for(const m of sides)box(x+m*.482,a,1.018,.061,.53,2.261,red);
    for(let i=0;i<4;i++){
      box(x,a,1.411+i*.449,1.018,.493,.059,k.timber);
      bottleRow(k,f,x,a+.011,1.479+i*.449,6,.125,1+(i%2));
    }
  }
}

export function jinjung(k){
  const {f,detail,orient,staff,sale,W,H,red}=k;
  const {box,sign,disk}=f;
  box(0,.022,2.671,W-.14,.152,.952,0xffedcf);
  for(const y of [2.657,3.517])box(0,.051,y,W-.047,.224,.088,red);
  for(const m of sides){
    box(m*(W*.5-.175),.052,.013,.213,.222,3.648,red);
    box(m*(W*.5-.175),.065,.036,.276,.244,.278,k.smoked);
    box(m*2.571,.086,3.001,1.617,.076,.057,red);
    box(m*2.571,.086,3.163,1.617,.076,.016,red);
  }
  sign('진중우육면관',.175,.114,3.103,2.273,.43,'#3a251e',{pxPerM:205});
  roundSeal(k,f,-1.393,.128,3.111,.286,red,vermilion);
  sign('眞',-1.393,.152,3.102,.333,.333,'#fff3ca',{font:'serif',pxPerM:238});
  detail('쪽유리와 토렴대',()=>{
    for(const m of sides){
      const q=orient(m*2.572,-.293);
      teaWall(k,q,2.792,1.061);
      const end=orient(m*4.016,-1.924,-pi*.5*m);
      teaWall(k,end,2.94,1.357);
      for(let i=0;i<7;i++)box(m*(1.692+i*.311),-1.957,H-.177,.072,3.597,.202,k.smoked);
      for(const x of [1.378,3.734])box(m*x,-2.567,H-.241,.12,4.993,.157,red);
    }
    cooktop(k);
    fittedCounter(k,{x:.113,z:-3.602,w:5.51,top:k.timber,front:k.smoked,trim:gold,terminal:1});
    for(let j=0;j<7;j++){
      const x=-2.14+j*.755;
      box(x,-3.272,.153,.665,.04,.676,red);
      box(x,-3.243,.222,.546,.029,.535,k.reeds);
      for(const h of [.267,.696])box(x,-3.215,h,.437,.03,.039,k.smoked);
    }
    for(let j=0;j<3;j++){
      disk(-2.189+j*.338,-3.633,.978,.112,.035,chalk,13);
      disk(-2.189+j*.338,-3.633,1.013,.089,.021,[0x7d4121,0x673132,0x916333][j],12);
    }
    bottleRow(k,f,1.473,-3.685,.973,6,.141);
    for(const x of [-2.02,-.821,.414,1.632,2.631])fixtureLight(k,f,x,-3.22,2.187,.169,vermilion,1,H-.011);
    for(const x of [-2.749,2.675])for(const z of [-1.024,-2.535])fixtureLight(k,f,x,z,2.054,.247,powder,2,H-.127);
  });
  detail('식탁과 원목 벽면',()=>{
    for(const m of sides){
      const x=m*2.552;
      for(const [i,z] of [-1.041,-2.571].entries()){
        const guests=m<0?(i===0?[0xac6e4d,0x514740]:[0xb6ad9d]):(i===0?[]:[0x737769]);
        twoTop(k,x,z,false,guests,pi/2);
      }
      box(m*3.511,-3.824,.055,.826,.647,1.061,k.timber,true);
      box(m*3.511,-3.824,1.079,.867,.698,.058,k.limestone);
      for(const x of [-.231,.142])for(let i=0;i<4;i++)disk(m*3.511+x,-3.702,1.143+i*.054,.096,.083,chalk,12);
    }
  });
  staff(-.951,-4.338,0xe5dccc,.213);
  staff(1.638,-4.334,0x383532,-.32);
  sale(.153,-2.821,[['한우 우육면','noodles',-.356,-3.473,.974],['한우 통가지 덮밥','rice',.218,-3.513,.974]]);
}


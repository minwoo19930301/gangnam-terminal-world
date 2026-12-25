// Counter architecture and case fittings are specific to each outlet.
// The pastry and drink samples corresponding to the playable shop
// catalogue are registered separately, on measured shelf heights.
import {bronze,gold,blackened,brushed,walnut,opal,cafeCup,contact} from './_familleCraft.js';
import {fixtureLight} from './_familleRearTables.js';
import {vessel} from './_familleShowcase.js';
import {fittedCounter,iron,chalk,sides,tuckedChair,bottleRow} from './_famillePlazaFittings.js';

const pi=Math.PI;
const terracotta=0xc9885b, ivory=0xf4eadd, raspberry=0xb13d3b;
const darkBread=0x764337,linen=0xf9f5eb;
const nickel={color:0x999f9d,gloss:.5};
const coal={color:0x2d2c2c,gloss:.55};
const pale={tex:'emit',color:0xf8fbff};
const beamWhite={tex:'emit',color:0xfff6dc};
const keyMetal={color:0xb99d57,gloss:.56};
const porcelain={color:0xf9f5ea,gloss:.46};
const keyPanel={tex:'tile',color:0xfff9ed,scale:[1.417,1.253],gloss:.2};
const jar=[[.746,0],[.861,.014],[1,.242],[1,.903],[.931,1],[.872,1]];

function espresso(k,u,v,y,lights=true){
  const {f}=k;
  const {box,disk}=f;
  const metal=lights?brushed:nickel;
  box(u,v,y,.829,.431,.063,coal);
  box(u,v-.132,y+.056,.754,.132,.296,metal);
  box(u,v,y+.324,.868,.433,.138,metal);
  box(u,v+.213,y+.337,.821,.033,.097,blackened);
  box(u,v+.222,y+.446,.841,.034,.017,lights?gold:bronze);
  box(u,v-.006,y+.471,.823,.311,.015,coal);
  for(let i=-1;i<=1;i++){
    const x=u+i*.235;
    disk(x,v+.098,y+.266,.062,.063,nickel,12);
    disk(x,v+.108,y+.229,.016,.049,bronze,8);
    box(x,v+.267,y+.27,.024,.286,.028,coal);
    for(let j=-2;j<=2;j++)box(x+j*.033,v+.234,y+.364,.017,.011,.029,j===1?0x779389:pale);
    cafeCup(f,x,v+.066,y+.066);
    for(let j=0;j<3;j++)disk(x,v-.011,y+.482+j*.054,.055,.061,porcelain,11);
  }
  for(const m of sides){
    box(u+m*.394,v,y+.059,.047,.37,.307,lights?chalk:coal);
    box(u+m*.331,v+.071,y+.197,.022,.032,.132,brushed);
  }
  const x=u-.658;
  disk(x,v,y,.142,.053,coal,11);
  disk(x,v,y+.052,.088,.293,metal,12);
  box(x,v+.118,y+.186,.078,.121,.054,blackened);
  vessel(k.K,f,x,v,y+.344,.136,.204,[[.536,0],[.766,.29],[1,.583],[1,1]],0x694732,12);
  disk(x,v,y+.545,.142,.032,iron,12);
}

function serviceCabinet(k,u,v,w,h=1){
  const {box,disk}=k.f;
  const n=Math.ceil(w/.647);
  box(u,v,.076,w,.357,h-.11,nickel,true);
  box(u,v,h-.055,w+.041,.424,.063,k.limestone);
  for(let i=0;i<n;i++){
    const x=u+w*((i+.5)/n-.5);
    box(x,v+.181,.133,w/n-.017,.028,h-.211,i%3===1?nickel:ivory);
    box(x,v+.201,h-.266,w/n*.5,.04,.022,nickel);
  }
  for(let i=0;i<6;i++){
    const x=u+w*.195+.194*i;
    if(x>u+w*.46)break;
    disk(x,v+.001,h+.009,.062,.192,i%2?0x925f44:0xd1b570,10);
    disk(x,v+.001,h+.198,.066,.03,brushed,10);
    box(x,v+.06,h+.065,.063,.006,.068,chalk);
  }
}

function keyRelief(k,x,z,h){
  const {f,rod}=k;
  const xy=a=>f.xyz(x+.177+.092*Math.cos(a),z,h+.119*Math.sin(a));
  for(let i=0;i<20;i++)rod(xy(i*pi*.1),xy((i+1)*pi*.1),.028,keyMetal);
  f.box(x-.112,z,h-.013,.419,.037,.029,keyMetal);
  for(let i=0;i<3;i++)f.box(x-.309+i*.049,z,h-.083+(i%2)*.035,.033,.037,.081-(i%2)*.036,keyMetal);
}

export function keyCoffee(k){
  const {f,detail,sale,staff,W,H}=k;
  const {box,sign}=f;
  const wall=-2.084;
  box(wall,.021,.041,2.537,.139,3.546,keyPanel);
  box(0,.034,2.703,W-.239,.072,.908,keyPanel);
  for(const m of sides)box(m*1.957,.064,3.056,.032,.087,.94,keyMetal);
  box(0,.064,3.618,W-.251,.151,.052,brushed);
  keyRelief(k,wall,.129,2.269);
  sign('K E Y C O F F E E',wall,.115,1.846,1.86,.259,'#9c7c35',{pxPerM:158});
  sign('KEY COFFEE COMPANY',.522,.083,3.149,3.164,.324,'#866832',{pxPerM:158});
  detail('원두 바와 추출대',()=>{
    fittedCounter(k,{x:-.813,z:-1.536,w:4.502,top:k.limestone,front:k.reeds,trim:gold,terminal:-1});
    espresso(k,-1.409,-1.562,.972);
    serviceCabinet(k,-.461,-2.722,5.823);
    const a=1.097;
    box(a,-2.774,1.544,2.31,.287,.05,keyMetal);
    box(a,-2.777,1.533,2.188,.1,.017,opal);
    for(let i=0;i<7;i++){
      const x=a+(i-3)*.295;
      box(x,-2.763,1.598,.211,.161,.298,i%2?0xe8d6ba:0xb48b5e);
      box(x,-2.668,1.681,.124,.036,.126,ivory);
      box(x,-2.757,1.897,.179,.057,.042,bronze);
    }
    for(const x of [-.182,.513,1.188])fixtureLight(k,f,x,-1.331,2.133,.148,keyMetal,3,H-.039);
    box(-1.523,-2.877,2.201,2.547,.065,.827,k.smoked);
    sign('COFFEE',-1.516,-2.833,2.798,1.083,.147,'#fff6ea',{pxPerM:176});
    sign('시나몬 라떼     연유 라떼',-1.518,-2.832,2.548,1.933,.146,'#faf1df',{pxPerM:179});
    // The perch faces the side window, away from both cashier and aisle.
    box(3.028,-1.544,.918,.421,2.17,.079,k.timber,true);
    for(const z of [-2.335,-.744])box(3.028,z,.027,.069,.126,.893,bronze);
    for(const [z,shirt] of [[-.965,0xb19d89],[-2.037,0]]){
      tuckedChair(k,2.461,z,pi*.5,0x815442,shirt);
      cafeCup(f,3.017,z,1);
    }
    for(let i=0;i<4;i++)cafeCup(f,.955,-1.611,.972+i*.051,true);
  });
  staff(-1.667,-2.226,0x3c3b3a,-.167);
  sale(.219,-.798,[['시나몬 라떼','coffee',-.448,-1.448,.973],['연유 라떼','coffee',.057,-1.384,.973]]);
}

function pastry(k,x,z,y,id){
  const {f,K}=k;
  const mat=[terracotta,darkBread,ivory,raspberry,0xbba57e][id%5];
  f.disk(x,z,y,.132,.012,0xd5c298,14);
  f.disk(x,z,y+.012,.108,.078,mat,15);
  f.disk(x,z,y+.051,.111,.017,ivory,15);
  f.disk(x,z,y+.089,.111,.029,porcelain,15);
  const dollop=[[.86,0],[1,.266],[.88,.616],[.33,.885],[0,1]];
  for(let i=0;i<5;i++){
    const a=i*pi*.4;
    vessel(K,f,x+Math.cos(a)*.083,z+Math.sin(a)*.083,y+.119,.024,.034,dollop,ivory,7);
  }
  f.disk(x,z,y+.122,.043,.027,id%2?darkBread:raspberry,9);
  f.box(x-.013,z-.012,y+.151,.025,.033,.018,0x62724f);
}

function cakeCase(k,x,z,w){
  const {f}=k;
  const {box,sign}=f;
  box(x,z,.051,w,.73,.694,0xd4bda1,true);
  box(x,z,.125,w+.013,.748,.539,ivory);
  box(x,z,.719,w+.019,.813,.055,brushed);
  sign('CREAMLABEL',x,z+.388,.434,w*.668,.157,'#663a24',{pxPerM:171,font:'Georgia,serif',italic:true});
  for(const side of sides){
    const xx=x+side*(w/2-.029);
    box(xx,z,.751,.031,.736,.933,k.glass);
    for(const zz of [z-.353,z+.352])box(xx,zz,.718,.048,.042,.994,brushed);
  }
  box(x,z+.356,.772,w-.066,.017,.898,k.glass);
  for(const [i,h] of [.774,1.065,1.369].entries()){
    box(x,z,h,w-.062,.711,.026,porcelain);
    box(x,z+.378,h-.011,w-.013,.036,.046,brushed);
    box(x,z+.297,h+.242,w-.109,.051,.027,pale);
    for(let j=-2;j<=2;j++){
      if(i!==1)pastry(k,x+j*.332,z+h*.035,h+.032,i+j+4);
      box(x+j*.332,z+.304,h+.031,.11,.061,.053,ivory);
      box(x+j*.332,z+.342,h+.062,.072,.014,.009,0x8d6a4d);
    }
  }
  box(x,z,1.642,w+.03,.826,.066,brushed);
  for(let i=0;i<8;i++)box(x+(i-3.5)*.197,z,1.708,.148,.143,.143,i%3?0xf6e6d1:0xcf8d76);
}


function board(k,x,z,y,title,items,col=blackened){
  const f=k.f,{box,sign}=f;
  box(x,z,.029,.438,.374,.054,col);
  box(x,z,.082,.041,.035,y-.067,col);
  box(x,z,y-.276,.537,.064,.645,col);
  box(x,z+.034,y-.245,.484,.023,.585,linen);
  sign(title,x,z+.051,y+.237,.386,.074,'#3e332e',{pxPerM:225});
  items.forEach(([label,colour],i)=>{
    box(x,z+.053,y+.128-.197*i,.29,.02,.061,colour);
    sign(label,x,z+.055,y+.025-.197*i,.418,.063,'#3e352c',{pxPerM:223});
  });
}

export function creamLabel(k){
  const {f,detail,staff,sale,W}=k;
  const {box,disk,sign}=f;
  const x=1.461,z=-.809,w=1.854;
  box(0,.006,3.014,W-.174,.271,.572,0x362b25);
  box(0,.033,3.565,W-.087,.205,.298,0xa18c76);
  for(const m of sides){
    box(m*2.447,.022,.073,.194,.251,2.977,0xe8d9c2);
    box(m*2.446,.057,2.761,.196,.186,.025,gold);
  }
  sign('CREAMLABEL',0,.159,3.276,3.166,.427,'#fff9f4',{italic:true,font:'Georgia,serif',pxPerM:168});
  detail('삼단 쇼케이스와 시트 작업대',()=>{
    cakeCase(k,x,z,w);
    box(.217,-1.013,.041,.627,.878,.979,0xfff9e7,true);
    box(.204,-1.013,.991,.706,.992,.063,k.limestone,true);
    box(.263,-1.178,1.054,.397,.103,.261,brushed);
    box(.263,-1.123,1.095,.346,.016,.185,0x60574e);
    board(k,-1.597,-.368,1.069,'CREAMLABEL',[['딸기 생크림',raspberry],['무화과 생크림',0xd59578]]);
    serviceCabinet(k,.257,-3.457,4.002);
    for(let i=0;i<2;i++){
      const y=1.638+i*.488;
      box(.176,-3.504,y,4.066,.278,.049,ivory);
      box(.176,-3.391,y-.028,3.796,.043,.028,pale);
      for(let j=0;j<6;j++){
        const a=1.853-j*.231;
        box(a,-3.476,y+.056,.207,.183,.223,j<3?0xcf6852:0xffeed2);
        box(a,-3.378,y+.14,.093,.026,.049,linen);
      }
    }
    box(-.589,-3.424,1.012,.466,.292,.441,nickel);
    for(let i=0;i<3;i++)disk(.413+i*.271,-3.398,1.018,.117,.101,chalk,12);
    box(2.386,-2.366,.945,.284,1.803,.052,ivory);
    box(2.466,-2.319,2.146,.073,1.97,.563,porcelain);
    const mirror=k.orient(2.409,-2.337,-pi/2);
    mirror.sign('CREAMLABEL',0,.009,2.419,1.574,.209,'#735247',{italic:true,pxPerM:194});
    for(let i=0;i<6;i++)box(2.319,-1.667-i*.235,1.005,.192,.168,.207,i%2?porcelain:0xd09a7c);
    for(const [i,x]of [.31,.974,1.704].entries())fixtureLight(k,f,x,-1.286,2.396,.107,i===0?gold:porcelain,3,3.702);
  });
  detail('벽쪽 이인석',()=>{
    const u=-1.803,v=-1.906;
    contact(k.K,f,u,v,1.277,1.347,.04);
    disk(u,v,.046,.247,.038,bronze,12);
    disk(u,v,.076,.049,.671,bronze,9);
    disk(u,v,.732,.394,.056,k.limestone,18,true);
    tuckedChair(k,u,v-.64,0,0xc29569,0x8a6351);
    tuckedChair(k,u,v+.64,pi,0xc69b6e);
    cafeCup(f,u-.124,v+.087,.793);
    pastry(k,u+.103,v-.068,.796,4);
    box(-2.421,-2.497,.128,.224,1.259,2.668,0x403634);
    for(let i=0;i<5;i++)box(-2.29,-2.488,.457+.331*i,.057,.963,.037,ivory);
  });
  staff(.865,-1.924,0x494543,.091);
  staff(-.358,-2.708,0x313130,pi-.274);
  sale(-.624,-.741,[['딸기 생크림 케이크','cake',x-.678,z,1.096],
    ['무화과 생크림 케이크','figcake',x-.336,z,1.096],['딸기 생크림 케이크','cake',x,z,1.096],
    ['무화과 생크림 케이크','figcake',x+.336,z,1.096],['딸기 생크림 케이크','cake',x+.678,z,1.096]]);
}

export function doubleHappiness(k){
  const {f,detail,staff,sale,W,H}=k;
  const {box,sign,disk}=f;
  box(0,.014,2.898,W-.17,.267,.668,coal);
  box(0,.019,3.551,W-.211,.194,.333,0x383738);
  box(0,.048,3.513,W-.513,.212,.033,{tex:'emit',color:0xa4beff});
  box(0,.152,2.898,W-.282,.042,.036,nickel);
  const title='Café Double Happiness';
  sign(title,0,.159,3.22,5.749,.482,'#fffaff',{pxPerM:126,bold:false});
  const flag=k.orient(-3.949,.369,-pi/2);
  flag.box(0,0,2.772,.474,.077,.47,coal);
  flag.sign('囍',0,0,3.021,.341,.317,'#fff7e0',{twoSided:true,offset:.049,pxPerM:173});
  flag.box(0,0,3.364,.791,.037,.034,iron);
  for(const x of [-.158,.158])flag.box(x,0,3.214,.024,.036,.167,iron);
  detail('반죽대와 유리 냉장 진열',()=>{
    fittedCounter(k,{x:.382,z:-2.41,w:5.498,top:k.limestone,front:0xeee3cf,trim:brushed,terminal:1});
    espresso(k,1.748,-2.429,.973,false);
    serviceCabinet(k,-.109,-3.648,6.374);
    const x=-1.643;
    for(const y of [.978,1.278,1.559]){
      box(x,-2.414,y,1.225,.609,.041,porcelain);
      if(y>1.29)continue;
      for(let i=0;i<3;i++)pastry(k,x+(i-1)*.34,-2.441,y+.046,i+1);
    }
    for(const m of sides){
      box(x+m*.62,-2.409,1.012,.044,.614,.557,k.glass);
      for(const z of [-2.134,-2.706])box(x+m*.62,z,.972,.028,.036,.616,bronze);
    }
    box(x,-2.116,1.01,1.187,.019,.568,k.glass);
    board(k,-1.517,-.554,1.17,'DESSERT',[['녹차빙수',0x768657],['아이스크림 와플',0xd79856]]);
    box(-.059,-3.779,2.002,4.583,.092,.892,coal);
    box(-.059,-3.734,2.032,4.515,.072,.811,ivory);
    sign('Café Double Happiness',-.07,-3.684,2.569,3.594,.259,'#544739',{pxPerM:141});
    bottleRow(k,f,-1.892,-3.619,1.011,8,.139,1);
    for(const m of sides)for(let j=0;j<6;j++){
      const x=m*(2.677+.189*(j%3));
      const y=1.348+Math.floor(j/3)*.529;
      box(x,-3.64,y,.203,.284,.036,k.smoked);
      vessel(k.K,f,x,-3.601,y+.039,.081,.178,jar,chalk,11);
      disk(x,-3.601,y+.219,.075,.026,coal,9);
    }
    for(const x of [-1.845,-.729,.398,1.512,2.621])fixtureLight(k,f,x,-2.406,2.181,.148,iron,2,H-.033);
    box(-3.867,-1.973,.816,.434,2.286,.076,k.timber,true);
    for(const z of [-1.2,-1.912,-2.7]){
      tuckedChair(k,-3.298,z,-pi*.5,0x4d4742,z===-1.912?0xc3bda7:0);
      cafeCup(f,-3.799,z,.898,z< -2);
    }
    box(3.947,-1.812,.072,.328,2.436,.917,0xcebdab,true);
    box(3.947,-1.812,.964,.398,2.457,.089,k.limestone,true);
    for(let i=0;i<5;i++){
      const z=-.786-i*.525;
      box(3.964,z,1.053,.227,.331,.21,i%2?0x50443c:ivory);
      box(3.846,z,1.132,.012,.189,.057,bronze);
    }
  });
  staff(-.179,-3.119,0x514d45,.072);
  staff(2.342,-3.118,0x393537,-.356);
  sale(.307,-1.618,[['녹차빙수','matchabingsu',-.448,-2.343,.974],['아이스크림 와플','waffle',.177,-2.371,.974]]);
}


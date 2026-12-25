import {bronze,gold,brushed,walnut,blackened,opal,cafeCup,bagel,contact,leafSpray} from './_familleCraft.js';
import {fixtureLight} from './_familleRearTables.js';
import {vessel} from './_familleShowcase.js';
import {pi,sides,iron,cafeDark,chalk,cool,roundSeal,fittedCounter,cupboard,tuckedChair} from './_famillePlazaFittings.js';

const mustard=0xe7ae2c,night=0x36373b,scarlet=0xa73133;
const carton=[0xb6503e,0xce902b,0x587774,0xa8ae6d,0x69809f,0xb36d76,0xf2ddc4];

function sleeveAtlas(K){
  return K.texture('famPlazaSleeves',896,256,(g,w,h)=>{
    for(let j=0;j<7;j++){
      const x=j*128;
      const fill=(u,v,b,d,r)=>{g.fillStyle=r;g.fillRect(x+u,v,b,d);};
      const disc=(u,v,b,d,r)=>{g.fillStyle=r;g.beginPath();g.ellipse(x+u,v,b,d,0,0,pi*2);g.fill();};
      const base='#'+carton[j].toString(16),ink=j%3===1?'#663a23':'#fbedd7';
      fill(0,0,128,256,base);
      fill(0,218,128,21,'rgba(239,223,178,.31)');
      for(let i=0;i<6;i++){
        fill(0,i*2,128,1,'rgba(70,48,17,.18)');
        fill(0,254-i*2,128,1,'rgba(70,48,17,.18)');
      }
      disc(65,136,52,63,ink);
      disc(65,135,45,53,'#dccd98');
      for(let i=0;i<7;i++){
        const a=i*2.399;
        disc(66+24*Math.cos(a),135+29*Math.sin(a),15,18,base);
        disc(64+24*Math.cos(a),132+29*Math.sin(a),12,14,i%2?'#e89f51':'#eabd6b');
      }
      disc(64,57,39,19,ink);
      fill(42,54,19,8,base);fill(66,54,22,8,base);
      fill(22,199,74,4,ink);fill(22,207,58,4,ink);
      fill(6,12,8,232,'rgba(255,254,225,.19)');
      fill(113,12,11,232,'rgba(46,34,24,.16)');
    }
  });
}

function sachet(k,f,key,x,z,y,j){
  const a=f.at(0).rotY;
  const p=(b,d,h)=>f.xyz(x+b,z+d,y+h);
  const u=j/7+.002,v=(j+1)/7-.002;
  const uv=[[u,.01],[v,.01],[v,.99],[u,.99]];
  k.K.quad(key,[p(-.078,.043,.009),p(.078,.043,.009),p(.086,0,.245),p(-.086,0,.245)],
    [Math.sin(a),.17,Math.cos(a)],uv);
  f.box(x,z-.027,y+.017,.144,.06,.219,carton[j]);
}
function gondola(k,x,left){
  const {K,orient}=k;
  const z=-2.062;
  const key=sleeveAtlas(K);
  const b=orient(x,z,pi/2);
  b.box(0,0,.026,2.551,.682,.154,night,true);
  b.box(0,0,.178,2.523,.109,1.247,0xeee8d9,true);
  for(const m of sides){
    const f=orient(x,z,m*pi/2);
    for(let i=0;i<4;i++){
      const h=.177+.313*i;
      f.box(0,.181,h,2.523,.323,.035,chalk);
      f.box(0,.325,h,2.549,.039,.052,brushed);
      for(let a=0;a<4;a++){
        const x=(a-1.5)*.607,j=(i+2*a+(m===1?0:2)+(left?0:3))%7;
        for(let q=-1;q<=1;q++){
          if((i+a)%5===1&&q===-1)continue;
          sachet(k,f,key,x+q*.181,.194,h+.033,j);
        }
        f.box(x,.353,h,.131,.014,.056,((i+a)%7===0)?mustard:chalk);
        f.box(x-.021,.363,h+.017,.071,.011,.021,night);
      }
    }
    for(const q of sides)f.box(1.237*q,.148,.147,.042,.298,1.149,brushed);
  }
  b.box(0,0,1.404,2.531,.067,.029,mustard);
  const end=orient(x,z+1.251);
  end.box(0,0,.041,.703,.078,1.291,night,true);
  for(let j=0;j<4;j++){
    const y=.127+j*.301;
    end.box(0,.114,y,.644,.223,.029,brushed);
    for(let n=0;n<3;n++)sachet(k,end,key,(n-1)*.192,.146,y+.03,(j+n)%7);
    end.box(0,.232,y,.624,.031,.036,mustard);
  }
}

function drinks(k,f){
  const {box,disk}=f;
  box(0,-.074,.036,4.41,.492,2.248,night,true);
  box(0,.192,.146,4.247,.101,1.966,0xdcded9);
  box(0,.272,2.086,4.407,.216,.22,night);
  box(0,.305,2.048,4.277,.108,.041,cool);
  box(0,.308,.122,4.291,.139,.124,blackened);
  for(let col=0;col<5;col++){
    const x=(col-2)*.849;
    box(x,.422,.214,.783,.022,1.817,k.glass);
    box(x+.4,.401,.182,.05,.069,1.9,brushed);
    box(x-.366,.313,.214,.028,.038,1.791,cool);
    box(x+.301,.469,.632,.041,.055,.847,night);
    for(const h of [.714,1.395])box(x+.301,.435,h,.041,.095,.036,night);
    for(let i=0;i<5;i++){
      const h=.227+i*.367;
      box(x,.268,h,.794,.275,.033,brushed);
      box(x,.389,h,.793,.036,.053,0xf1eddc);
      for(let j=0;j<5;j++){
        const u=x+(j-2)*.133,c=carton[(col+i+(j>2?1:0))%7];
        if(i===3||i===4){
          disk(u,.312,h+.044,.052,.22,c,8);
          disk(u,.312,h+.259,.05,.011,brushed,8);
          disk(u,.312,h+.121,.053,.052,chalk,8);
        }else{
          box(u,.311,h+.042,.104,.097,.211,c);
          box(u,.311,h+.252,.069,.064,.042,c);
          box(u,.311,h+.291,.051,.051,.033,i===2?mustard:night);
          box(u,.362,h+.113,.088,.011,.081,chalk);
        }
      }
      for(const s of sides)box(x+.179*s,.413,h+.011,.117,.012,.032,mustard);
    }
  }
}

export function grocery(k){
  const {K,D,W,H,f,middle,staff,sale,orient}=k;
  const {box,sign}=f;
  sale(.012,-3.328,[['이프레쏘 핫 아메리카노','americano',-.663,-4.32],['이프레쏘 아이스 아메리카노','icedcoffee',-.386,-4.324],
    ['고추장제육삼각김밥','onigiri',.043,-4.159],['뉴전주비빔참치마요삼각김밥','onigiri',.305,-4.183]]);
  box(0,.063,2.598,W-.074,.138,.858,night);
  box(0,.123,2.598,W-.113,.083,.091,mustard);
  sign('emart',-.341,.143,3.034,1.874,.539,'#fffdf4');
  sign('24',.812,.144,3.034,.733,.539,'#f7bf37');
  for(const m of sides){
    box(m*(W/2-.165),.024,.022,.308,.221,2.709,brushed);
    box(m*(W/2-.165),.146,.654,.308,.029,.237,mustard);
    box(m*1.149,.019,.027,.101,.168,2.564,night);
  }
  k.detail('냉장고와 진열대',()=>{
    for(const m of sides){
      gondola(k,m*1.631,m>0);
      drinks(k,orient(m*(W/2-.469),-D/2,-m*pi/2));
      for(const h of [.722,.947])box(m*2.321,.026,h,2.225,.018,.057,h>.8?night:mustard);
      for(let i=0;i<4;i++){
        const z=-1.053-i*1.32;
        box(m*1.681,z,H-.096,3.068,.274,.098,brushed);
        box(m*1.681,z,H-.109,2.983,.213,.018,cool);
      }
    }
    fittedCounter(k,{x:.012,z:-4.317,w:2.954,front:0xf3f1e5,top:0xe7e3db,terminal:1,trim:mustard});
    staff(.615,-4.998,0x484848,.019);
    staff(-2.362,-3.375,0xa38a75,-pi/2);
    box(0,-D+.306,.036,4.832,.309,1.038,0xebebe3,true);
    box(0,-D+.301,1.036,4.954,.427,.067,night);
    box(0,-D+.208,1.099,4.84,.086,1.468,brushed);
    for(let i=0;i<3;i++){
      const z=-D+.339,x=1.491*(i-1);
      box(x,z,1.635,1.394,.086,.826,night);
      box(x,z+.05,1.693,1.282,.017,.716,i===1?0xe0bd70:0xf3e5c6);
      const text=['이프레쏘','아메리카노','삼각김밥'][i];
      sign(text,x,z+.068,2.219,1.122,.171,'#2f3134');
      if(i===2){
        for(const m of sides){
          box(x+.228*m,z+.079,1.808,.331,.049,.224,night);
          box(x+.228*m,z+.108,1.879,.128,.023,.073,m===1?mustard:0x64a37f);
        }
      }else for(const m of sides){
        box(x+.211*m,z+.093,1.791,.235,.061,.259,m===1?night:chalk);
        box(x+.211*m,z+.096,2.013,.248,.071,.051,mustard);
      }
    }
    box(-1.796,-D+.441,1.116,.673,.432,.451,night);
    box(-1.796,-D+.674,1.148,.536,.041,.231,0x4f5150);
    for(const x of [-1.858,-1.694])cafeCup(f,x,-D+.694,1.126,true);
  });
}


function coffeeMachine(k,f){
  const {box,disk}=f;
  box(0,0,.033,.998,.513,.107,brushed);
  box(0,-.154,.133,1.032,.217,.417,scarlet);
  for(const m of sides)box(m*.47,.054,.116,.103,.463,.43,scarlet);
  box(0,.051,.423,1.084,.401,.151,brushed);
  box(0,.095,.536,1.102,.312,.053,scarlet);
  for(let i=-1;i<=1;i++){
    const x=i*.27;
    disk(x,.173,.361,.074,.077,iron,10);
    disk(x,.173,.327,.052,.04,brushed,10);
    box(x+.058,.26,.359,.044,.242,.031,iron);
    for(let j=0;j<3;j++)box(x-.091+.093*j,.258,.463,.042,.024,.043,j===1?0x809f85:iron);
    cafeCup(f,x,.154,.141);
    disk(x,0,.582,.061,.083,chalk,10);
  }
  for(const m of sides){
    const x=.713*m;
    box(x,.005,.036,.235,.291,.071,iron);
    disk(x,.005,.107,.089,.293,brushed,10);
    disk(x,.005,.395,.111,.109,iron,10);
    vessel(k.K,f,x,.005,.505,.124,.201,[[.444,0],[1,.474],[1,1]],0x4c3929,12);
    disk(x,.005,.701,.132,.033,iron,12);
    box(x,.13,.279,.078,.154,.081,brushed);
  }
}

function dessertCase(k,x,z){
  const {K,f,glass}=k;
  const {box}=f;
  box(x,z,.036,1.139,.681,.533,cafeDark,true);
  box(x,z,.572,1.167,.709,.071,brushed);
  box(x,z+.337,.622,1.11,.03,.661,glass);
  box(x,z,1.268,1.15,.691,.034,glass);
  for(const m of sides){
    box(x+m*.549,z,.603,.023,.678,.667,glass);
    box(x+.559*m,z+.329,.609,.033,.039,.692,iron);
    box(x+.559*m,z-.317,.609,.033,.039,.692,iron);
  }
  for(let j=0;j<3;j++){
    const h=.644+j*.211;
    box(x,z,h,1.036,.563,.021,brushed);
    box(x,z+.29,h,1.079,.035,.033,opal);
    for(let i=0;i<4;i++){
      const u=x+(i-1.5)*.237;
      f.disk(u,z+.029,h+.024,.103,.021,chalk,12);
      if(j===0)bagel(K,f,u,z+.021,h+.052,.091);
      else if(j===1){
        f.disk(u,z+.031,h+.047,.073,.074,0x86533a,10);
        f.disk(u,z+.033,h+.117,.078,.037,0xdab87e,10);
      }else{
        box(u,z+.031,h+.048,.122,.128,.089,0xe3cc88);
        box(u,z+.032,h+.121,.124,.132,.037,chalk);
        f.disk(u,z+.036,h+.157,.021,.026,0xc74d44,8);
      }
      box(u,z+.251,h+.021,.107,.022,.041,0xe6d4b6);
    }
  }
}

function cafeBench(k,m){
  const {K,W,f}=k;
  const x=m*(W/2-.447),u=m*(W/2-1.036);
  const covers=m>0?0x704037:0x605348;
  f.box(x,-1.924,.072,.467,2.656,.313,cafeDark,true);
  f.box(x,-1.924,.379,.497,2.709,.111,covers,true);
  f.box(x+.195*m,-1.924,.46,.128,2.691,.571,covers);
  const side=k.orient(m*(W/2-.165),-1.924,-m*pi/2);
  for(let j=-2;j<=2;j++){
    side.box(.478*j,.043,1.342,.425,.067,.863,walnut);
    side.box(.478*j,.091,1.377,.379,.027,.797,0xe4d5bf);
    side.box(.478*j,.108,1.464,.301,.011,.594,[0xa75737,0x83583d,0x55635e,0x815146,0xc19459][j+2]);
    roundSeal(k,side,.478*j,.147,1.768,.114,j%2?walnut:scarlet,chalk);
  }
  for(let j=0;j<2;j++){
    const z=-1.261-j*1.23;
    contact(K,f,u,z,1.07,.967,.035);
    f.disk(u,z,.034,.226,.048,iron,12);
    f.disk(u,z,.076,.056,.618,bronze,10);
    f.disk(u,z,.686,.346,.071,walnut,16,true);
    f.disk(u,z,.757,.337,.013,k.limestone,16);
    cafeCup(f,u,z+.091,.772,j===1);
    if(j===0)k.staff(x,z,m<0?0x515565:0xb3a58a,-m*pi/2,{sit:true});
    else{
      f.disk(u,z-.117,.771,.096,.011,chalk,12);
      bagel(K,f,u,z-.142,.812,.069);
    }
    fixtureLight(k,f,u,z,2.191,.224,scarlet,0,k.H-.12);
  }
}

export function bassett(k){
  const {K,W,D,H,f,orient,staff,sale}=k;
  const {box,sign}=f;
  sale(.035,-3.041,[['카페라떼','coffee',-.373,-4.114],['상하목장 밀크 아이스크림','milksoftserve',-.116,-4.139]]);
  box(0,.055,2.613,W-.042,.182,.86,night);
  box(0,.151,2.636,W-.099,.052,.082,scarlet);
  sign('Paul Bassett',.21,.162,3.069,2.94,.551,'#fcf4e8',{font:'Georgia'});
  for(const m of sides){
    box(m*(W/2-.118),.033,.031,.237,.197,2.604,blackened);
    box(m*(W/2-.118),.132,.039,.147,.024,2.509,brushed);
  }
  k.detail('로스터리 바와 디저트 진열장',()=>{
    roundSeal(k,f,-1.29,.194,3.05,.262,scarlet,scarlet);
    sign('P',-1.29,.224,3.052,.327,.309,'#fff3ec',{font:'Georgia'});
    const z=-4.186;
    fittedCounter(k,{x:.517,z,w:3.401,top:k.limestone,front:k.reeds,trim:iron,terminal:-1});
    dessertCase(k,-1.798,z);
    staff(.637,-4.908,0x38383b,-.158);
    staff(-1.517,-4.926,0xa67d6d,-.083);
    coffeeMachine(k,orient(1.155,z,0,.946));
    const b=orient(-.012,-D+.357);
    b.box(0,0,.052,4.676,.434,.98,cafeDark,true);
    b.box(0,.01,1.025,4.711,.509,.061,brushed);
    b.box(0,-.17,1.088,4.733,.087,2.206,'ccWhiteBrick');
    for(const [i,line] of ['ESPRESSO','LATTE','ICE CREAM'].entries()){
      const x=(i-1)*1.319;
      b.box(x,-.054,1.809,1.296,.087,.703,blackened);
      b.sign(line,x,.012,2.311,1.214,.15,'#efe5cf');
      b.sign(['에스프레소','카페라떼','밀크 아이스크림'][i],x,.013,2.051,1.171,.176,'#ffecb5');
      b.box(x,.028,2.168,1.021,.018,.014,scarlet);
    }
    for(let i=-2;i<=2;i++){
      for(let j=0;j<3;j++)b.disk(i*.177,.028,1.093+j*.097,.062,.09,j===2?0xe0b394:chalk,12);
    }
    for(const x of [-1.554,1.483]){
      b.box(x,.084,1.091,.751,.388,.49,iron);
      b.box(x,.291,1.327,.639,.047,.164,brushed);
      b.box(x,.309,1.12,.647,.168,.034,brushed);
      for(const n of [-1,0,1])b.disk(x+.162*n,.337,1.26,.025,.083,blackened,8);
    }
    for(const m of sides)cafeBench(k,m);
    for(const x of [-1.652,.191,1.902]){
      box(x,-D/2,H-.136,.072,D-.353,.133,iron);
      for(const z of [-1.202,-2.699,-4.552]){
        f.disk(x,z,H-.33,.09,.201,iron,12);
        f.disk(x,z,H-.34,.079,.013,opal,12);
      }
    }
    for(const x of [-.972,.028,1.017])fixtureLight(k,f,x,z+.342,2.195,.145,iron,1,H);
  });
}


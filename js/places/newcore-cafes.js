// Hall 3 dining, hall 2 café and the shared food-street tables. Food props
// in these functions are part of the scene, separate from purchase contacts.
import { contact, counterSign, lightingTrack, planterSeat, registerShelfSamples, rolls } from './newcore-shopfit.js';
const clear={solid:false},topOnly={solid:false,skip:['bottom']};
const charcoal=0x242727,smoke=0x4f5052,cream=0xf3eee6,brass=0xbf9460;
const oak='newcore-ash',darkWood={tex:'wood',color:0x795235},travertine='nc-travertine';
const warm={tex:'emit',color:0xffe1aa},white={tex:'emit',color:0xffefd7};
const foodTones=[0xa64429,0xcb8a49,0xd6bb6d,0x869958,0x8e5e37,0x8c9d4c,0xa4673e];
const porcelain=[0xf6ede2,0xdee3d7,0xe4ddd7,0x4d5c5b,0xf4efde];
const branches=[
  [0x254843,0xd9c8b0,0x594234,'CHAI797 Plus','차이797','중화요리'],
  [0x484c3d,0xb39672,0x644432,'café MAMAS','카페 마마스','리코타 치즈 샐러드'],
  [0x254a37,0x99734b,0x594436,'STARBUCKS','스타벅스','커피'],
  [0x8c7255,0xe5d7bf,0xc09667,'밀도','밀도','식빵'],
  [0x594b42,0xede5d6,0x917358,'백미당','백미당','우유 아이스크림'],
];
const serif='Georgia, Times New Roman, serif';

function flank(F,points,normal,tint) {
  const sin=Math.sin(F.angle),cos=Math.cos(F.angle);
  const [a,y,b]=normal,l=Math.hypot(a,b,y);
  F.K.quad(tint,points.map(([x,h,z])=>{
    const [u,v]=F.P(x,z);
    return [u,h,v];
  }),[(cos*a+sin*b)/l,y/l,(cos*b-sin*a)/l]);
}

export function china(F,u,y,v,index=0) {
  const {B,cyl}=F,t=porcelain[index%porcelain.length];
  cyl(u,y,v,.096,.009,t,12);
  cyl(u,y+.008,v,.124,.016,t,14);
  cyl(u,y+.019,v,.138,.013,t,14);
  cyl(u,y+.031,v,.106,.007,0xc89156,12);
  for(let i=0;i<7;i++) {
    const a=i*2.359,r=.024+i*.009;
    B(u+Math.sin(a)*r,y+.038,v+Math.cos(a)*r,.047,.04-i*.003,.052,
       foodTones[(i+index)%foodTones.length],{...topOnly,rotY:F.angle+a});
  }
}
export function cup(F,u,y,v,dark=false) {
  const {B,cyl}=F;
  cyl(u,y,v,.071,.009,cream,9);
  cyl(u,y+.009,v,.044,.063,dark?0x485148:cream,10);
  cyl(u,y+.071,v,.046,.009,cream,10);
  cyl(u,y+.077,v,.035,.005,0x523524,10);
  B(u+.052,y+.049,v,.024,.021,.019,cream,clear);
  B(u+.064,y+.031,v,.014,.037,.018,cream,clear);
  B(u+.052,y+.027,v,.025,.009,.018,cream,clear);
}

function curvedChair(F,u,y,v,side,tone,frame,padded) {
  const {B}=F;
  B(u,y+.418,v,.451,.047,.434,frame);
  B(u,y+.455,v,.444,.038,.418,padded?{tex:'nc-woven',color:tone}:tone,clear);
  for(const k of [-1,1])for(const t of [-1,1]) {
    B(u+k*.181,y+.003,v+t*.159,.034,.424,.034,frame,clear);
    B(u+k*.18,y+.002,v+t*.159,.04,.027,.041,0x383636,clear);
  }
  for(const k of [-1,1])B(u+k*.184,y+.368,v+side*.159,.034,.424,.04,frame,clear);
  const leaf=(i,h,r)=>[u+.259*Math.sin(i*.259),y+h,v+side*(.034+r*Math.cos(i*.259))];
  for(let i=-4;i<4;i++){
    const a=(i+.5)*.259;
    for(const k of [-1,1]){
      const r=.204+k*.016;
      flank(F,[leaf(i,.607,r),leaf(i+1,.607,r),leaf(i+1,.845,r+.021),leaf(i,.845,r+.021)],
        [k*Math.sin(a),-.093*k,k*side*Math.cos(a)],padded?tone:frame);
    }
    flank(F,[leaf(i,.845,.209),leaf(i+1,.845,.209),leaf(i+1,.845,.241),leaf(i,.845,.241)],[0,1,0],frame);
  }
  for(const k of [-4,4])
    flank(F,[leaf(k,.608,.188),leaf(k,.608,.22),leaf(k,.845,.241),leaf(k,.845,.209)],[k,0,0],frame);
}

export function diningTable(F,u,y,v,occupied=false,branch=-1) {
  const {B,person}=F,hash=Math.abs(Math.round(u*19+v*29));
  const hero=branch>=0,frame=hero?branches[branch][2]:0xb18b61;
  const tone=hero?branches[branch][0]:[0xbfa577,0x9e7c5b,0x686f58,0xb2936e][hash%4];
  const table=branch===0?{tex:'marble',color:0xe4dccf,gloss:.3}:branch===2?darkWood:oak;
  B(u,y+.725,v,1.361,.069,.801,table);
  B(u,y+.684,v,1.272,.046,.716,frame,clear);
  for(const dx of [-.507,.507])for(const dz of [-.262,.262])
    B(u+dx,y,v+dz,.051,.698,.05,frame,clear);
  contact(F,u,y+.023,v,1.96,2.308);
  let served=0;
  for(const [id,[du,k]]of [[-.36,1],[.36,-1],[-.36,-1],[.36,1]].entries()){
    const a=u+du,b=v+k*.671;
    curvedChair(F,a,y,b,k,tone,frame,hero||hash%3===0);
    if(!occupied||id>=2+Number(hash%3===1))continue;
    served++;
    const t=hash+id*11,style=['knit','cardigan','suit','shirt','stripe'][t%5];
    person(a,y+.01,b,{rotY:F.angle+(k>0?Math.PI:0)+Math.sin(t)*.183,
      h:1.579+(t%19)*.011,sit:true,outfit:style});
    const h=y+.795,c=v+k*.183;
    B(a,h,c,.526,.011,.288,id===1?0x726553:0x57483e,clear);
    china(F,a-.06,h+.011,c,t);
    cup(F,a+.153,h+.011,v+k*.109,id===1);
    for(let j=0;j<2;j++)B(a+.15+j*.016,h+.012,v+k*.246,.007,.006,.166,0xceb48f,clear);
  }
  if(!served||hash%4===0){
    B(u+.171,y+.797,v,.243,.009,.274,0xe6ddc4,clear);
    for(let i=0;i<4;i++)B(u+.17,y+.803,v-.093+i*.061,.164,.008,.025,i%2?0xc49a6b:0x74473a,clear);
  }
  B(u-.009,y+.795,v,.093,.101,.129,0x78635a,clear);
  B(u-.009,y+.891,v,.052,.037,.106,0xf6f1e1,clear);
}

export function hanging(F,u,y,v,tone,ceiling,r=.161) {
  const {K,P,cyl}=F,[x,z]=P(u,v);
  cyl(u,y+.125,v,.009,ceiling-y-.125,charcoal,6);
  cyl(u,y+.107,v,.055,.083,brass,8);
  K.dome({x,y,z,rx:r,ry:.149,rz:r,mat:tone,seg:12,rings:4});
  cyl(u,y-.009,v,r*.9,.018,warm,12);
}
export function machine(F,u,y,v,mode=0) {
  const {B,cyl}=F;
  B(u,y,v,.705,.062,.479,charcoal,clear);
  B(u,y+.053,v-.15,.694,.317,.184,smoke,clear);
  B(u,y+.291,v,.774,.167,.443,mode%2?cream:smoke,clear);
  B(u,y+.301,v+.224,.695,.139,.026,charcoal,clear);
  for(const s of [-1,1]){
    const a=u+s*.182;
    B(a,y+.189,v+.066,.091,.117,.107,0x7a7977,clear);
    B(a,y+.199,v+.153,.043,.046,.187,0x393d3c,clear);
    B(a,y+.364,v+.243,.162,.033,.014,0x91afa2,clear);
    cup(F,a,y+.062,v+.126,true);
    if(!mode){
      cyl(a,y+.448,v-.064,.114,.166,0x473633,10);
      cyl(a,y+.614,v-.064,.126,.022,charcoal,10);
    }
  }
}
export function register(F,u,y,v) {
  F.B(u,y,v,.296,.032,.224,smoke,clear);
  F.B(u,y+.021,v,.039,.15,.077,smoke,clear);
  F.B(u,y+.149,v,.361,.223,.059,charcoal,clear);
  F.B(u,y+.163,v+.037,.329,.187,.011,0x4e605c,clear);
  F.B(u,y+.183,v+.047,.266,.023,.013,0xa5c7bd,clear);
  F.B(u+.276,y,v+.11,.134,.061,.137,smoke,clear);
}
function grillwork(F,u,y,v,width) {
  const {B}=F;
  const count=Math.floor(width/.358),d=width/count;
  for(const h of [y,y+.202])B(u,h,v,width,.027,.032,0xa58151,clear);
  for(let i=0;i<count;i++){
    const x=u+(i+.5-count*.5)*d;
    B(x-.154,y+.03,v,.023,.17,.031,0xbba071,clear);
    B(x+.085,y+.03,v,.022,.109,.033,0xbba071,clear);
    B(x+.012,y+.132,v,.164,.021,.034,0xbba071,clear);
    B(x-.065,y+.081,v,.024,.063,.032,0xbba071,clear);
  }
}
function wallShelves(F,u,v,h,index) {
  const {B,cyl}=F,[tone,metal]=branches[index];
  B(u,.024,v,3.514,h,.267,tone,clear);
  B(u,.053,v+.169,3.277,.734,.287,metal,clear);
  // The inner face is seen when customers turn from the order counter.
  B(u,.133,v-.155,3.322,2.417,.064,index===2?darkWood:metal,clear);
  B(u,.233,v-.199,3.109,2.235,.076,tone,clear);
  const title=['','간편 식사','원두와 차','식빵','유제품'][index];
  F.S(title,u,2.237,v-.254,1.532,.197);
  for(const k of [-1,1]){
    const a=u+k*.947;
    B(a,.619,v-.263,.778,1.311,.118,cream,clear);
    B(a,.667,v-.334,.686,1.163,.046,{tex:'nc-special-'+index,scale:[.686,1.163]},clear);
  }
  for(const y of [.571,1.051,1.55]){
    B(u,y,v-.316,.957,.058,.238,metal,clear);
    for(const j of [-1,0,1]){
      const x=u+j*.272;
      if(index===2){
        B(x,y+.061,v-.312,.196,.275,.123,j===1?0xc09663:cream,clear);
        B(x,y+.319,v-.322,.182,.049,.086,smoke,clear);
        B(x,y+.151,v-.381,.149,.067,.029,j===1?darkWood:tone,clear);
      }else if(index===3)rolls(F,x,y+.058,v-.314,1,1,3+j);
      else{
        cyl(x,y+.059,v-.319,.079,.223,cream,9);
        cyl(x,y+.277,v-.319,.084,.039,j===1?metal:tone,9);
        B(x,y+.149,v-.396,.099,.053,.014,tone,clear);
      }
    }
  }
  B(u,2.461,v-.323,3.057,.047,.308,metal,clear);
  B(u,2.442,v-.382,2.983,.019,.073,warm,clear);
  for(let i=0;i<3;i++){
    const y=.829+i*.612;
    B(u,y,v+.283,3.331,.051,.412,metal,clear);
    B(u,y+.507,v+.25,3.267,.025,.263,warm,clear);
    for(let j=-3;j<=3;j++){
      const a=u+j*.453;
      if(index===3)rolls(F,a,y+.049,v+.279,2,2,j+3);
      else if(index===0){
        cyl(a,y+.065,v+.287,.092,.084,cream,10);
        cyl(a,y+.129,v+.287,.123,.034,cream,10);
        cyl(a,y+.158,v+.287,.117,.026,0xb4b0a7,10);
      } else {
        const h=.172+.059*Math.cos(i*3+j);
        cyl(a,y+.054,v+.304,.083,h,porcelain[(j+i+4)%5],9);
        cyl(a,y+.047+h,v+.304,.09,.036,brass,9);
        B(a,y+.088,v+.383,.077,.051,.013,0xdad1bf,clear);
      }
    }
  }
}


// Branch-specific menu artwork for the small display cases and boards.
// A single drawing per ingredient group serves the wall and the counter.
export function cafeMaterials(K){
  const drinks=['#7d4926','#d39655','#bf7451','#47734e','#f0dba5'];
  for(const [index,[,, ,name,,menu]] of branches.entries()){
    K.texture('nc-special-'+index,320,440,(g,w,h)=>{
      const r=K.rand(662+index);
      const disk=(x,y,a,b,t)=>{
        g.fillStyle=t;g.beginPath();g.ellipse(x,y,a,b,0,0,2*Math.PI);g.fill();
      };
      g.fillStyle=['#302e2b','#eae4cd','#efe9da','#ae7750','#f3efe3'][index];
      g.fillRect(0,0,w,h);
      g.textAlign='center';
      const fg=index===0||index===3?'#fff6df':'#2e3b30';
      g.fillStyle=fg;g.font='bold 26px serif';g.fillText(name,160,61,257);
      g.strokeStyle=fg;g.lineWidth=1.5;g.strokeRect(13,13,294,414);
      disk(159,302,111,22,'rgba(45,28,15,.13)');
      if(index===2||index===4) {
        for(let j=0;j<3;j++){
          const x=82+j*78,a=j===1?124:158,b=310;
          const tea=index===2?drinks[j]:'#f1e0c9';
          g.beginPath();g.moveTo(x-37,a);g.lineTo(x+37,a);g.lineTo(x+29,b);g.lineTo(x-29,b);
          g.closePath();g.fillStyle=tea;g.fill();
          disk(x,b,29,8,tea);disk(x,a,37,9,'#fcf7e5');disk(x,a,33,7,index===2?drinks[j]:'#fbf1df');
          g.fillStyle='rgba(240,240,236,.32)';g.fillRect(x-24,a+8,8,b-a-22);
          if(index===4){
            for(let k=0;k<6;k++){
              const shade=['#f9eed7','#fbfaf1','#f7e7d2'][k%3];
              disk(x+Math.cos(k*3)*5,a-k*11,35-k*4.6,12,shade);
            }
            disk(x,b-41,16,18,'#624632');
          }else{
            disk(x,b-64,18,19,'#1d4f3b');
            disk(x,b-64,10,11,'#d2dbc8');
            for(let k=0;k<5;k++)disk(x+r()*49-23,a+r()*13-7,5,3,'rgba(240,221,179,.4)');
          }
        }
      } else if(index===3) {
        for(let j=0;j<4;j++){
          const x=38+j*46,y=157+Math.abs(j-2)*14;
          g.fillStyle='#815437';g.fillRect(x,y,86,286-y);disk(x+43,y,43,26,'#814f30');
          g.fillStyle='#f7e2b2';g.fillRect(x+6,y+1,72,279-y);disk(x+42,y+2,36,22,'#f7e2b2');
          for(let k=0;k<46;k++)disk(x+10+r()*63,y+r()*(274-y),1+r()*2,2,'#dfbd8a');
        }
      } else {
        disk(160,223,132,99,'#f5ecdd');disk(160,223,118,88,index?'#796443':'#944f30');
        for(let i=0;i<112;i++){
          const a=2.4*i,d=Math.sqrt((i+1)/112),x=160+Math.cos(a)*d*103,y=223+Math.sin(a)*d*73;
          const greens=['#567232','#8eab59','#accc75','#b35f35','#dfbb6d'];
          const red=['#893427','#b45624','#c76c39','#695d2f','#dda84f'];
          disk(x,y,7+r()*11,5+r()*8,(index?greens:red)[i%5]);
          if(index===1&&i%13===0)disk(x,y,12,11,'#eae1ca');
        }
      }
      g.fillStyle=fg;g.font='bold 27px sans-serif';g.fillText(menu,160,384,264);
    },[1,1]);
  }
}

function drinksCase(F,u,v,i){
  const {B,cyl}=F;
  const [tone,metal,wood,name,shop,menu]=branches[i];
  B(u,.016,v,3.297,.775,.749,i===2?darkWood:oak);
  B(u,.732,v,3.391,.091,.849,wood,clear);
  B(u,.067,v-.378,3.246,.065,.04,tone,clear);
  for(let j=-11;j<=11;j++)B(u+j*.137,.149,v-.38,.036,.557,.026,metal,clear);
  for(const d of [-1,1])B(u+d*1.601,.796,v,.086,1.212,.712,tone,clear);
  B(u,.812,v-.343,3.173,1.116,.031,'glass',clear);
  for(let k=0;k<3;k++){
    const y=.834+.376*k;
    B(u,y,v,3.212,.047,.664,cream,clear);
    B(u,y+.311,v-.242,3.194,.029,.048,white,clear);
    B(u,y+.296,v-.358,3.19,.053,.039,tone,clear);
    if(i===3||i===1||k===0)rolls(F,u,y+.051,v,11,2,k);
    else for(let j=0;j<11;j++){
      const a=u+(j-5)*.264;
      const shade=[0xa36d38,0xa37140,0xe1b677,0x79926b,0xf5e5ba][(j+k)%5];
      cyl(a,y+.048,v,.079,.183,i===4?cream:shade,9);
      cyl(a,y+.231,v,.082,.032,i===4?shade:cream,9);
      B(a,y+.104,v-.079,.083,.063,.011,i===4?wood:tone,clear);
    }
  }
  B(u,1.936,v,3.306,.117,.773,tone,clear);
  F.S(name,u,1.983,v-.407,1.073,.082,null,{font:serif});
  B(u,2.057,v+.284,3.281,.267,.182,wood,clear);
  B(u,2.357,v,3.287,.04,.627,wood,clear);
  B(u,2.315,v-.166,3.241,.046,.181,white,clear);
  F.S(menu,u,2.193,v+.173,1.845,.144);
  if(i===3)rolls(F,u,2.398,v,10,2,4);
  else for(let j=-5;j<=5;j++){
    const a=u+j*.288;
    B(a,2.398,v,.184,.228,.134,i===2?darkWood:cream,clear);
    B(a,2.617,v,.152,.039,.08,wood,clear);
    B(a,2.441,v-.077,.143,.087,.017,i===2?brass:tone,clear);
  }
  contact(F,u,.022,v,4.032,1.242);
}

function rearMenu(F,u,i,h) {
  const {B}=F;
  const [tone,bevel,wood,name,shop,menu]=branches[i];
  const star=i===2,bakery=i===3,ice=i===4,chai=i===0;
  const width=star?5.938:chai?4.479:ice?4.726:5.324;
  for(const side of [-1,1])
    B(u+side*width*.421,3.19,2.383,.031,h-3.189,.032,charcoal,clear);
  if(star){
    B(u,2.117,2.392,width,1.251,.113,charcoal,clear);
    B(u,2.071,2.403,width+.157,.071,.196,oak,clear);
    for(let j=0;j<7;j++){
      const a=u+(j-3)*.807;
      B(a,2.212,2.471,.758,1.06,.049,white,clear);
      if(j<3)B(a,2.238,2.499,.719,.992,.024,{tex:'nc-special-2',scale:[.719,.992]},clear);
      else{
        for(let k=0;k<10;k++){
          B(a-.084,2.328+k*.085,2.504,.456-.028*(k%3),.017,.018,k%3?tone:wood,clear);
          B(a+.222,2.328+k*.085,2.504,.091,.021,.018,tone,clear);
        }
        counterSign(F,['COFFEE','ESPRESSO','TEA','COLD BREW'][j-3],a,3.166,2.513,.634,.109,{fg:'#1e392c'});
      }
    }
  }else if(bakery){
    B(u,2.366,2.377,width,.921,.141,oak,clear);
    B(u,2.332,2.377,width+.128,.059,.204,wood,clear);
    for(let k=0;k<7;k++){
      const x=u+(k-3)*.706;
      B(x,2.454,2.483,.598,.743,.093,darkWood,clear);
      B(x,2.481,2.537,.561,.695,.037,{tex:'nc-special-3',scale:[.561,.694]},clear);
    }
  }else{
    B(u,2.456,2.387,width,.804,.067,tone,clear);
    for(const s of [-1,1]){
      const x=u+s*(width*.5-.524);
      B(x,2.516,2.443,.624,.709,.027,bevel,clear);
      B(x,2.542,2.471,.561,.651,.026,{tex:'nc-special-'+i,scale:[.561,.651]},clear);
    }
    counterSign(F,shop,u,3.037,2.463,2.109,.261,{font:serif});
    counterSign(F,menu,u,2.681,2.463,2.47,.167,{fg:'#e6dbca'});
    if(chai)for(const s of [-1,1])hanging(F,u+s*3.106,2.476,2.396,0xb8442a,h,.273);
  }
  if(star||bakery){
    for(let j=0;j<5;j++){
      const v=1.648+j*1.751;
      B(u,h-.018,v,9.741,.032,.021,wood,clear);
      for(let k=-2;k<=2;k++){
        const a=u+k*1.663;
        F.cyl(a,h-.035,v+.436,.163,.044,0x221f1a,10);
        F.cyl(a,h-.044,v+.436,.087,.017,warm,10);
      }
    }
  }
}

export function diningShop(F,u,span,i) {
  const {B,angle,cyl}=F;
  const [tone,bevel,wood,name,shop,menu]=branches[i];
  const ceiling=i===2?4.175:4.289;
  // The same sample positions remain 95 cm over the finished floor at v=3.04.
  const width=5.361;
  B(u,.017,2.8,width,.868,.853,i===4?travertine:bevel);
  B(u,.865,2.8,width+.11,.085,1.022,i===0?darkWood:travertine,clear);
  B(u,.031,2.8,width-.133,.099,.878,tone,clear);
  for(let j=-13;j<=13;j++)
    B(u+j*.194,.143,3.241,.037,.713,.043,wood,clear);
  B(u,.316,3.273,1.635,.356,.048,tone,clear);
  counterSign(F,name,u,.491,3.339,1.49,.173,{font:serif});
  register(F,u-1.62,.951,2.73);
  if(i===3)rolls(F,u+1.511,.953,2.791,5,3,2);
  else machine(F,u+1.756,.952,2.738,i===0?1:0);
  F.person(u+.976,.021,1.907,{h:1.604+(i%3)*.051,rotY:angle-.162,
    outfit:i%2?'shirt':'cardigan',shirt:tone,pants:0x343536});
  contact(F,u,.025,2.811,width+1.071,1.81);
  for(const k of [-1,1]) {
    const x=u+k*(span*.5-.183);
    B(x,.032,5.511,.125,ceiling-.011,8.239,i===4||i===1?travertine:tone,clear);
    B(x-k*.068,.052,5.512,.073,.139,8.241,wood,clear);
    B(x-k*.073,1.013,5.489,.078,.094,8.198,bevel,clear);
    B(x-k*.061,3.681,5.45,.113,.117,8.051,wood,clear);
    B(x-k*.098,3.647,5.453,.067,.037,7.994,warm,clear);
    for(let j=0;j<4;j++) {
      const d=3.229+j*1.823;
      if(j%2===1 && i!==4){
        B(x-k*.132,1.299,d,.208,1.743,1.296,wood,clear);
        for(let n=0;n<3;n++){
          const h=1.437+n*.506;
          B(x-k*.253,h,d,.254,.047,1.226,bevel,clear);
          for(let q=-1;q<=1;q++){
            const a=x-k*.287,b=d+q*.366;
            if(i===3)rolls(F,a,h+.052,b,1,1,j);
            else if(i===1)cup(F,a,h+.052,b,true);
            else{
              const tint=i===0?cream:n===1?tone:brass;
              cyl(a,h+.048,b,.071,i===2?.239:.129,tint,10);
              cyl(a,h+(i===2?.287:.177),b,.073,.031,i===2?brass:cream,10);
            }
          }
        }
        continue;
      }
      B(x-k*.082,1.502,d,.044,1.394,1.119,wood,clear);
      B(x-k*.118,1.56,d,.038,1.273,1.014,0xe3d3b3,clear);
      B(x-k*.147,1.683,d,.02,.941,.799,{tex:'nc-special-'+i,scale:[.799,.941]},clear);
    }
    for(const j of [0,1]){
      const a=u+k*(span*.5-.256-j*1.116);
      B(a,.037,10.4,.046,3.105,.127,tone,clear);
      B(a,.051,10.53,.028,3.113,.124,brass,clear);
    }
    B(u+k*span*.303,.018,10.454,span*.368,.128,.148,tone,clear);
    B(u+k*span*.303,2.658,10.454,span*.369,.041,.136,tone,clear);
    B(u+k*1.202,.059,10.503,.091,3.083,.181,wood,clear);
    B(u+k*1.211,.818,10.617,.043,.643,.053,brass,clear);
    if(i===0)grillwork(F,u+k*3.031,2.862,10.464,3.536);
    else B(u+k*3.064,2.911,10.397,3.645,.131,.129,bevel,clear);
    // Leave the central door and all existing menu stands accessible.
    const a=u+k*span*.239;
    diningTable(F,a,0,6.613,i%2===0||k===1,i);
    hanging(F,a,2.378,6.62,tone,ceiling,.249);
  }
  B(u,ceiling,5.591,span-.212,.093,9.549,i===2?darkWood:i===1||i===3?oak:0xe5dccb,clear);
  lightingTrack(F,u,ceiling-.205,2.996,span-.726,6,charcoal,warm);
  lightingTrack(F,u,ceiling-.174,8.563,span-.578,5,charcoal,warm);
  B(u,3.093,10.385,span-.083,.893,.273,i===0?charcoal:tone,clear);
  B(u,3.925,10.53,span-.164,.046,.044,warm,clear);
  B(u,3.106,10.522,span-.172,.053,.084,bevel,clear);
  B(u,3.983,10.351,span-.084,1.57,.274,charcoal,clear);
  for(let t=0;t<4;t++)B(u,4.132+t*.308,10.494,span-.121,.098,.047,0x424747,clear);
  counterSign(F,name,u,3.537,10.552,Math.min(5.14,Math.max(1.772,name.length*.395)),.544,{font:serif,fg:'#fff0d8'});
  rearMenu(F,u,i,ceiling);
  if(i>0) {
    wallShelves(F,u+span*.291,9.682,2.638,i);
    drinksCase(F,u-span*.302,9.673,i);
    // The display is behind glass. A lit frame replaces the unmounted sign.
    const a=u+1.969;
    B(a,.04,10.981,.609,.037,.444,charcoal,clear);
    B(a,.072,10.979,.036,1.117,.036,charcoal,clear);
    B(a,.799,10.987,.667,.912,.094,tone,clear);
    B(a,.908,11.051,.591,.631,.027,{tex:'nc-special-'+i,scale:[.591,.631]},clear);
    counterSign(F,menu,a,1.619,11.076,.554,.09);
    B(u-.129,.026,10.101,1.826,.018,.976,tone,clear);
    B(u-.129,.047,10.513,1.81,.009,.035,brass,clear);
  } else {
    for(let j=0;j<5;j++) {
      const a=u-4.173+j*.421;
      B(a,.037,11.117,.042,.422,.047,charcoal,clear);
      B(a,.851,11.029,.046,.296,.057,wood,clear);
    }
    B(u-3.336,.428,11.043,1.912,.107,.45,0xb59e89,clear);
    B(u-3.336,.522,10.873,1.868,.386,.069,bevel,clear);
    for(let j=0;j<5;j++)cyl(u-3.938+j*.309,3.954,3.978,.07,.339,brass,8);
  }
}

function cafeBar(F,u,v,name,menu,tone) {
  const {B,cyl,person}=F,shop=name==='Paul Bassett',oven=name==='핏제리아오';
  // Category labels, without claims about the branch's live menu or prices.
  const labels=shop?['ESPRESSO','LATTE','COFFEE','TEA','DESSERT','ICE CREAM']:
    oven?['PIZZA','PASTA','SALAD','SIDES','DESSERT','DRINKS']:
    ['BURGER','CHICKEN','SET','SIDES','DESSERT','DRINKS'];
  B(u,.027,v,6.73,.872,.791,shop?darkWood:0xc4b193);
  B(u,.876,v,6.971,.097,.993,travertine,clear);
  B(u,.116,v-.416,6.65,.056,.05,tone,clear);
  B(u,.283,v-.453,1.689,.317,.038,tone,clear);
  for(let j=-3;j<=3;j++)
    B(u+j*.907,.156,v-.431,.041,.676,.043,brass,clear);
  F.S('주문 · 픽업',u,.443,v-.495,1.176,.155);
  for(const shift of [-2.107,1.813]){
    machine(F,u+shift,.976,v+.022,1);
    register(F,u+shift+.602,.977,v+.059);
    for(const k of [-.594,-.817]){
      cyl(u+shift+k,.978,v,.073,.25,cream,10);
      cyl(u+shift+k,1.216,v,.091,.021,charcoal,10);
    }
  }
  B(u,3.122,v-.198,8.993,.68,.362,tone,clear);
  B(u,3.112,v-.401,8.942,.046,.035,warm,clear);
  F.S(name,u,3.448,v-.413,Math.min(4.218,Math.max(2.676,name.length*.334)),.428,null,{font:serif,padding:.018});
  for(const sign of [-1,1]){
    const x=u+sign*4.366;
    B(x,.017,v+1.32,.32,3.804,3.251,shop?0x3a3331:0xa16e4d);
    B(x,.127,v-.332,.185,2.761,.062,brass,clear);
    B(x,3.742,v,.041,1.658,.044,charcoal,clear);
    for(const d of [0,1,2]){
      const a=u+sign*(.596+d*1.294);
      B(a,2.108,v+2.491,1.142,.732,.12,tone,clear);
      const menuId=sign>0?2-d:3+d;
      const m=shop?0x373331:oven?0xecd2a1:menuId%2?0xf2dcb7:0xffefd2;
      B(a,2.163,v+2.41,1.052,.619,.062,m,clear);
      F.S(labels[menuId],a,2.621,v+2.367,.834,.118,null,{font:serif,fg:shop?'#fff2d8':'#793224'});
      B(a,2.499,v+2.363,.831,.014,.021,shop?brass:tone,clear);
      for(let i=0;i<3;i++){
        B(a+.129,2.414-i*.079,v+2.367,.47-.058*((i+menuId)%3),.019,.021,shop?cream:tone,clear);
        B(a-.299,2.414-i*.079,v+2.367,.127,.019,.021,shop?cream:tone,clear);
      }
    }
  }
  B(u,3.813,v+1.232,9.012,.106,3.742,oak,clear);
  B(u,.021,v+2.775,8.884,3.821,.198,shop?0x6b5342:0x834536);
  B(u,.028,v+2.382,8.691,.952,.694,smoke);
  B(u,.974,v+2.366,8.756,.059,.821,travertine,clear);
  const k=u-2.893;
  if(shop){
    machine(F,k,1.037,v+2.301);
    for(let j=0;j<3;j++)cup(F,k+.537+j*.177,1.037,v+2.254,true);
  }else{
    B(k,1.037,v+2.338,1.784,.095,.586,smoke,clear);
    for(let j=0;j<2;j++){
      B(k,1.311+j*.269,v+2.342,1.763,.051,.591,smoke,clear);
      B(k,1.291+j*.269,v+2.119,1.419,.023,.042,warm,clear);
      for(let t=-2;t<=2;t++){
        const a=k+t*.304,h=1.132+j*.236;
        B(a,h,v+2.256,.272,.083,.368,(t+j)%2?0xf3d39e:cream,clear);
        B(a,h+.077,v+2.256,.087,.014,.369,tone,clear);
      }
    }
    for(const side of [-1,1])B(k+side*.828,1.087,v+2.365,.053,.539,.525,smoke,clear);
  }
  if(!oven){
    B(u+2.941,1.037,v+2.315,1.193,.697,.583,smoke,clear);
    B(u+2.941,1.164,v+2.018,1.068,.332,.021,charcoal,clear);
    for(let i=0;i<4;i++){
      const a=u+2.557+i*.253;
      B(a,1.542,v+2.011,.213,.136,.039,[cream,tone,brass,0x658684][i],clear);
      cyl(a,1.414,v+1.981,.03,.092,cream,8);
    }
  }
  for(let j=0;j<4;j++)hanging(F,u-2.739+j*1.814,2.41,v-.359,tone,3.13,.174);
  lightingTrack(F,u,3.604,v+1.367,7.3,5,charcoal,warm);
  F.S(menu,u,1.479,v+2.586,2.273,.311);
  person(u+1.029,.018,v+1.026,{rotY:F.angle+Math.PI+.161,h:1.637,outfit:'shirt',shirt:tone,pants:charcoal});
  person(u-2.173,.017,v+1.369,{rotY:F.angle+Math.PI-.216,h:1.739,outfit:'shirt',shirt:cream,pants:charcoal});
  person(u-.793,.017,v-1.315,{rotY:F.angle-.213,h:1.697,browse:true});
  contact(F,u,.022,v,7.553,1.918);
}

export function paulBassett(F) {
  const {K,Q}=F,u=-19.647,v=25.8;
  K.detail({name:'2관 폴바셋',floor:'1F',poly:Q(u-6.181,v-5.728,u+5.583,v+3.229),y0:0,y1:4.682},()=>{
    cafeBar(F,u,v,'Paul Bassett','에스프레소 · 라테',0x282221);
    for(const x of [-3.267,2.936])diningTable(F,u+x,0,v-3.966,x<0,1);
  });
}

function italianCounter(F,u,v) {
  const {B,cyl,K,P}=F;
  cafeBar(F,u,v,'핏제리아오','화덕 피자 · 파스타',0x6e3929);
  const a=u+2.639,b=v+1.989,[x,z]=P(a,b);
  cyl(a,1.042,b,.713,.164,0x453736,18);
  K.dome({x,y:1.186,z,rx:.716,ry:.711,rz:.704,mat:0xa25a3b,seg:18,rings:7});
  B(a,1.191,b-.636,.731,.351,.173,0x2d201d,clear);
  B(a,1.249,b-.729,.64,.232,.018,{tex:'emit',color:0xe28748},clear);
  B(a,1.16,b-.724,.886,.063,.311,0x746965,clear);
  cyl(a,1.862,b,.129,1.941,smoke,10);
  for(let i=0;i<5;i++) {
    const x=u-.922+.179*i;
    cyl(x,.973,v,.063,.213,0x596343,8);
    cyl(x,1.186,v,.031,.057,0x455040,8);
    cyl(x,1.243,v,.033,.019,0x92684c,8);
  }
}

function pharmacy(F,u,v,i) {
  const {B,S}=F,tone=[0x2f695d,0x5c5047,0x454b58][i];
  const label=['약국','안경','휴대전화'][i];
  B(u,.031,v+3.18,4.615,3.253,.229,tone);
  B(u,.013,v+1.463,4.721,.024,3.966,travertine,clear);
  B(u,3.138,v+1.453,4.693,.242,3.739,cream,clear);
  B(u,2.864,v-.422,4.741,.648,.243,tone,clear);
  B(u,2.851,v-.453,4.716,.034,.229,white,clear);
  S(label,u,3.194,v-.579,2.064,.364);
  for(const k of [-1,1]){
    const x=u+k*2.264;
    B(x,0,v+1.481,.194,2.956,3.565,cream);
    B(x,0,v-.36,.132,2.918,.094,smoke,clear);
    for(let j=0;j<4;j++){
      B(u+k*.989, .581+j*.506,v+2.756,1.991,.044,.492,cream,clear);
      for(let n=0;n<6;n++){
        const a=u+k*(.183+n*.285),h=.632+j*.504;
        const tint=[0xd7d9cb,0xb7cbca,0xe9cb98,0xbbc0aa][(j+n)%4];
        B(a,h,v+2.742,.192,.207,.136,i===1?smoke:tint,clear);
        B(a,h+.068,v+2.651,.142,.053,.064,i===2?0x363c46:cream,clear);
      }
    }
  }
  B(u-.428,0,v+.318,2.953,.909,.832,travertine);
  B(u-.424,.881,v+.316,3.059,.085,.902,0x7b7569,clear);
  B(u-.418,.271,v-.162,2.901,.034,.031,tone,clear);
  register(F,u+.119,.966,v+.385);
  lightingTrack(F,u,2.921,v+1.693,3.654,4,smoke,white);
  F.person(u-.457,.031,v+1.284,{h:1.672,rotY:F.angle+Math.PI+.106,
    outfit:'shirt',shirt:i?tone:0xeae7e2,pants:0x434a4b});
}

export function hallThreeWing(F) {
  const {K,Q,angle,B,person}=F;
  const burger=[2.25,18.463],pizza=[-18.952,16.754];
  const rows=[['버거킹',...burger],['핏제리아오',...pizza]];
  for(const [name,u,v] of rows) {
    K.zone({name,floor:'1F',sub:'뉴코아 3관',poly:Q(u-4.471,v-1.844,u+4.47,v+2.847),y0:0,y1:4.3,priority:2});
  }
  registerShelfSamples(F,'핏제리아오','pizza',[[-18.961,.976,16.596],[-18.323,.976,16.591]],.24,Math.PI);
  registerShelfSamples(F,'카페 마마스','salad',[[-12.699,.807,6.443]],.18);
  registerShelfSamples(F,'밀도','breadloaf',[[9.86,.959,2.86],[9.54,.959,2.86]],.16);
  K.detail({name:'3관 화덕과 버거 매장',floor:'1F',poly:Q(-26,14.516,17.271,28.949),y0:0,y1:4.51},()=>{
    italianCounter(F,...pizza);
    cafeBar(F,...burger,'BURGER KING','버거 · 음료',0x8a3d2b);
    for(const dx of [-1.091,1.181]){
      const x=burger[0]+dx;
      for(const k of [-1,1]){
        const a=x+.185*k;
        F.cyl(a,.973,18.437,.078,.117,cream,9);
        F.cyl(a,1.093,18.437,.081,.015,0xab5b3e,9);
        F.cyl(a,1.098,18.437,.006,.114,charcoal,7);
      }
    }
    for(let i=0;i<3;i++){
      const x=10.324+i*2.169;
      diningTable(F,x,0,18.921,i!==1,1);
      hanging(F,x,2.668,18.921,0x49534b,5.39,.231);
    }
    planterSeat(F,-6.291,0,18.246,0x836351,2);
    planterSeat(F,21.459,0,16.107,0x866959,1);
    B(2.073,3.64,16.104,11.059,.179,.285,smoke,clear);
    B(2.073,3.617,16.115,11.013,.043,.22,white,clear);
    person(-15.907,.013,15.47,{rotY:angle-.571,h:1.656,browse:true});
    person(5.121,.013,16.424,{rotY:angle-.415,h:1.671,browse:true});
  });
  K.detail({name:'3관 생활 편의시설',floor:'1F',poly:Q(7.8,22.171,25.15,30.154),y0:0,y1:3.918},()=>{
    for(let i=0;i<3;i++)pharmacy(F,10.69+i*5.221,26.188,i);
    for(let i=0;i<3;i++)lightingTrack(F,10.69+i*5.221,4.361,24.488,4.852,3,smoke,white);
    person(10.581,.021,24.918,{rotY:angle-.171,h:1.614,browse:true});
    person(21.146,.021,25.005,{rotY:angle+.139,h:1.762,browse:true});
  });
}

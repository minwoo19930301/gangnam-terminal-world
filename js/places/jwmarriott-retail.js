// Short upper passage on the hotel's 1F, reached from the department store
// 2F and the House lift. The published plan lists the occupants in a box,
// not surveyed storefront lines. Keep the shopping zones and seasonal dates.
import {finish} from './jwmarriott-trim.js';
import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
import {relief} from '../banpo_relief.js';

const brass={tex:'metal',color:0xac8754},gold={tex:'metal',color:0xd5b478};
const amber={tex:'emit',color:0xffebc8},walnut='jwWalnut';
const leather=[0x926044,0x583930,0xb17a50,0x312d31,0x7a4936];
const wool=[0xbab09d,0xe2cfb1,0x615953,0x8f6353,0xc6bbb2];

// Close stock is instanced by shelf and finish only after the camera comes
// within range of the shelf. The permanent displays retain their own silhouettes.
export function boutiqueStock(K,{P,R,y},shop,x){
  if(shop.goods==='event')return;
  const stock=(type,heights,columns,z,size,h,product)=>{
    const positions=[];
    for(const dy of heights)for(const dx of columns){
      const [a,b]=P(x+dx,z);
      positions.push([a,y+dy,b]);
    }
    displayGoods(K,{name:shop.name+' · '+product,shape:type,angle:R+Math.PI,positions,
      floor:'1F',floorY:y,ground:relief(positions[0][0],positions[0][2]),height:h,
      scale:[size,size,size]});
  };
  if(shop.goods==='knitwear'){
    stock('coat',[.664],[-1.65,-.555,.555,1.65],13.188,1.038,1.145,'코트 레일');
    stock('knitwear',[2.063],[-1.65,-.555,.555,1.65],13.243,1.18,.37,'니트 선반');
  }else if(shop.goods==='shoes'){
    stock('loafer',[.8,1.89],[-1.805,-.902,0,.902,1.805],13.323,1.067,.106,'로퍼');
    stock('ankleboot',[1.345],[-1.805,-.902,0,.902,1.805],13.372,1.054,.242,'앵클부츠');
  }else{
    stock('handbag',[1.345,2.435],[-1.805,-.902,0,.902,1.805],13.317,1.083,.321,'가방');
  }
}

export function boutique(K,A,shop,x){
  const {box,round,rod,profile,place,person,solidBox,sign}=finish(K,A);
  const bags=shop.goods==='bags',shoes=shop.goods==='shoes',garments=shop.goods==='knitwear';
  const trim=bags?0xb37b52:shoes?0x8c584c:0x958373;
  const wall=bags?0xb57d54:shoes?0xb47775:0xb19d84;
  const panel=bags?0xead7ac:shoes?0xf2dacb:0xe7dfce;
  const shadow=bags?0x714834:shoes?0x823d44:0x6f604e;
  // Individually stepped portal and a lined soffit, clear of the front glass.
  for(const s of [-1,1]){
    const a=x+2.78*s;
    box(a,10.643,0,.087,6.193,3.309,wall);
    box(a-s*.036,10.648,.218,.089,5.929,2.662,panel);
    for(let j=0;j<4;j++)box(a-s*.094,8.128+j*1.681,.09,.025,.036,2.896,brass);
    box(a-s*.077,10.641,.096,.111,5.967,.068,trim);
    box(a-s*.081,10.643,2.897,.156,6.019,.046,amber);
    box(x+1.844*s,7.455,.004,.067,.234,2.69,trim);
    box(x+1.828*s,7.319,.013,.026,.063,2.698,gold);
    box(x+2.809*s,7.402,.006,.064,.168,3.332,brass);
    box(x+2.285*s,7.764,.02,.768,.358,.558,shadow);
    box(x+2.285*s,7.764,.578,.801,.367,.044,panel);
    box(x+2.285*s,7.764,.618,.759,.369,.024,gold);
  }
  for(const h of [2.716,3.264])box(x,7.326,h,5.663,.078,.036,brass);
  box(x,10.649,3.229,5.404,6.054,.081,panel);
  box(x,10.645,3.119,4.684,5.511,.191,shop.inner);
  for(const s of [-1,1]){
    box(x+s*2.414,10.643,3.215,.071,5.6,.065,amber);
    box(x,10.643+s*2.813,3.215,4.888,.058,.065,amber);
  }
  for(let i=-1;i<=1;i++)for(const z of [8.449,10.608,12.747]){
    round(x+1.729*i,z,3.092,.074,.045,shadow,9);
    round(x+1.729*i,z,3.087,.042,.019,amber,9);
  }
  if(shop.goods==='event'){
    // After the pop-up lease the counters and lit recesses are reusable,
    // without any remaining brand name or live assortment.
    for(const a of [-1.171,1.171])solidBox(x+a,12.231,.031,1.227,.632,.712,panel);
    return;
  }

  function bag(a,z,b,i){
    const colour=leather[i%leather.length];
    profile(a,z,b,[[0,.248,.111],[.018,.304,.132],[.141,.296,.118],[.212,.261,.086]],colour);
    box(a,z-.055,b+.049,.246,.01,.103,colour);
    box(a,z-.06,b+.148,.271,.014,.018,shadow);
    box(a,z-.069,b+.137,.026,.012,.029,gold);
    for(const d of [-.029,.029]){
      for(let k=0;k<8;k++){
        const pt=t=>[a+.075*Math.cos(t),b+.184+.103*Math.sin(t),z+d];
        rod(pt(k*Math.PI/8),pt((k+1)*Math.PI/8),.007,colour);
      }
      for(const s of [-1,1])round(a+s*.074,z+d,b+.191,.011,.019,gold,6);
    }
  }
  function pump(a,z,b,colour,r){
    // Narrow arch, heel, topline and a hollow square buckle over the toe.
    const at=place(a,z,r);
    const piece=(u,v,h,w,d,t,c)=>box(...at(u,v),b+h,w,d,t,c,r);
    const sections=[[-.121,.075,.017],[-.067,.048,.029],[-.009,.019,.039],[.06,.008,.046],[.11,.012,.044],[.135,.019,.026]];
    const point=([u,h,w],s,lift)=>{const [x,z]=at(u,w*s);return [x,b+h+lift,z];};
    for(let k=1;k<sections.length;k++){
      const left=sections[k-1],right=sections[k];
      for(const s of [-1,1])rod(point(left,s,0),point(right,s,0),.006,0x322524,5);
      const [dx,dz]=at((left[0]+right[0])*.5,0);
      profile(dx,dz,b+(left[1]+right[1])*.5,[[0,.062,left[2]+right[2]],
        [.011,.067,left[2]+right[2]+.006],[.027,.052,left[2]+right[2]-.006]],colour,{r,n:8});
    }
    piece(-.101,0,.001,.038,.032,.067,shadow);
    piece(-.101,0,.006,.037,.034,.009,gold);
    piece(.081,0,.031,.079,.076,.015,colour);
    for(const s of [-1,1]){
      piece(.085+.016*s,0,.054,.005,.046,.006,gold);
      piece(.085,.022*s,.054,.035,.005,.006,gold);
    }
  }
  function folded(a,z,b,i){
    for(let j=0;j<3;j++){
      const c=wool[(i+j)%wool.length];
      profile(a,z,b+j*.069,[[0,.379,.263],[.014,.393,.271],[.056,.39,.271],[.068,.354,.269]],c);
      box(a,z-.137,b+j*.069+.028,.244,.006,.018,0xdcccaf);
    }
  }
  // Main cabinet. Product bases and the GLB instances share heights, even
  // though hotel 1F occupies the store mezzanine's y=7 m plane here.
  box(x,13.634,.007,5.345,.174,2.956,shadow);
  for(let i=-2;i<=2;i++){
    box(x+i*.902,13.522,.235,.877,.072,2.504,panel);
    if(!garments)box(x+(i-.5)*.902,13.365,.382,.028,.443,2.302,brass);
  }
  if(garments){
    box(x,13.21,1.819,4.631,.048,.045,brass);
    for(const a of [-1.65,-.555,.555,1.65])round(x+a,13.188,1.682,.01,.173,brass,6);
    for(const s of [-1,1])box(x+s*2.279,13.197,.395,.042,.066,1.558,trim);
    // Neutral pieces between the close-up GLBs keep the visible rail
    // populated across the 6.5 m changeover without covering a hanger.
    for(let j=-1;j<=1;j++){
      const a=x+j*1.101,colour=wool[2+j];
      profile(a,13.201,.867,[[0,.371,.122],[.151,.353,.138],[.713,.327,.161],[.739,.298,.18],
        [.817,.201,.115],[.852,.106,.097]],colour);
      for(const s of [-1,1]){
        rod([a+s*.135,1.609,13.203],[a+s*.174,1.097,13.184],.034,colour,8);
        rod([a+s*.131,1.661,13.206],[a,1.753,13.225],.009,brass);
      }
      round(a,13.208,1.743,.011,.088,brass);
      folded(a,13.278,2.064,2+j);
    }
    for(const h of [.441,2.063,2.69])box(x,13.322,h-.05,4.751,.57,.05,trim);
  }else{
    for(const h of [.8,1.345,1.89,2.435]){
      box(x,13.379,h-.057,4.637,.468,.057,trim);
      box(x,13.172,h-.065,4.592,.024,.027,amber);
      if(bags&&(h===.8||h===1.89))for(let i=-2;i<=2;i++)bag(x+i*.902,13.319,h,i+3+(h>.96?1:0));
      if(shoes&&h<2.435)for(const i of [-1.5,-.5,.5,1.5])
        pump(x+i*.902,13.298,h,i<0?0x842b46:0x282326,.374*Math.sin(i+h));
      if(shoes&&h===2.435)for(let i=-2;i<=2;i++)pump(x+i*.902,13.339,h,i%2?0xa14558:0x46353b,.11*i);
    }
  }
  solidBox(x,13.348,.031,4.652,.651,.393,wall);
  for(const s of [-1,1]){
    const a=x+s*2.163,z=10.324+s*.261;
    solidBox(a,z,.023,.797,2.875,.745,wall);
    box(a,z,.766,.837,2.951,.054,panel);
    box(a,z,.733,.846,2.966,.033,brass);
    for(const dh of [.927,1.554]){
      box(x+s*2.524,z,dh,.358,3.059,.047,trim);
      box(x+s*2.415,z,dh-.038,.065,2.979,.048,amber);
      for(let i=-1;i<=1;i++){
        const b=dh+.049,t=z+i*.899;
        if(garments)folded(x+s*2.494,t,b,4+i+s);
        if(shoes)pump(x+s*2.507,t,b,[0x6c222d,0xcfaba5,0x2c2123][i+1],.35*s);
        if(bags)bag(x+s*2.481,t,b,3+i+s);
      }
    }
    for(const i of [-1,1]){
      const t=z+i*.689,g=4+i+s;
      if(shoes)pump(a,t,.822,i>0?0xaf3047:0x32212b,.63*s);
      if(bags)bag(a,t,.822,g);
      if(garments)folded(a,t,.822,g);
    }
    const a0=x+s*2.285;
    if(bags)bag(a0,7.729,.648,s+3);
    if(shoes)pump(a0,7.735,.647,s<0?0x9f353d:0x422f30,-.179);
    if(garments)folded(a0,7.796,.647,s+4);
  }
  // Clear straight-in approach, with a low upholstered bench off axis.
  solidBox(x-.738,11.718,.029,.953,.579,.351,shadow);
  profile(x-.738,11.718,.327,[[0,.921,.521],[.035,1.121,.603],[.12,1.108,.595],[.147,1.035,.553]],
    shoes?0xb45c68:bags?0xb78a65:0xa4907f);
  const brand=shoes?'Roger Vivier':shop.label;
  sign(brand,x,13.426,2.831,2.167,.26,'N',null,shoes?'#f5dfd1':'#ffedcc',{font:'Georgia, serif'});
  const host=bags?[1.157,11.133,1.267]:shoes?[1.284,9.72,1.66]:[-1.138,10.69,-1.25];
  person(x+host[0],host[1],host[2],0x363034,'suit',bags?1.756:1.686);
  if(shoes||garments)person(x-1.021,9.623,-1.59,shoes?0x91494e:0x576674,shoes?'cardigan':'coat',1.691);
}

export function boutiqueHall(K,A){
  const {box,person,sign}=finish(K,A);
  for(const z of [3.624,4.202,6.493,7.156]){
    box(12.341,z,.009,17.242,.051,.013,0x987558);
    box(12.341,z,3.279,17.242,.049,.081,brass);
    box(12.341,z+.071,3.298,17.242,.043,.039,amber);
  }
  for(const u of [3.875,9.42,15.158,20.832])box(u,5.406,.016,.025,3.539,.015,0x704933);
  box(3.807,5.442,0,.129,3.787,3.346,walnut);
  for(let i=-7;i<=7;i++)box(3.923,5.426+i*.216,.005,.107,.076,3.156,0xbc8753);
  sign('JW MARRIOTT',4.015,5.404,1.813,2.376,.427,'E','#302723','#ffe0ae',{font:'Georgia, serif'});
  person(9.656,6.392,2.571,0x8d6454,'shirt',1.647,{browse:true});
}

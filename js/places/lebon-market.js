// 르본시티 강남꽃도매상가. Fresh flower buckets and materials below,
// mixed artificial arrangements and vases above. Preserve the forty
// game contact points and the original floor-specific retail tray heights.
import {flora} from './lebon-flora.js';
const trim={solid:false};
const board={tex:'wood',color:0xb3946b},rail=0x3b423e,pale=0xd2cebc;
const green=0x285c4e,steel=0x969991,edge=0x746858,ivory=0xf0ecdf;
const brass={color:0xc3a063,gloss:.52},crate=0x78816b;
const lamp={tex:'emit',color:0xffe5bd},strip={tex:'emit',color:0xe6eee0};
const tones=[0x507c63,0x9e7563,0xa3666f,0x828988,0xb3a27c,0x475d73];
const cos=Math.cos,sin=Math.sin,pi=Math.PI;

function frame(L,fi,name,make){
  const {K,P,R,box,cyl,beam,sign}=L,f=L.floors[fi],y=f.y;
  const B=(u,v,h,w,d,t,m)=>box(u,v,h+y,w,d,t,m,trim);
  const solid=(u,v,h,w,d,t,m)=>box(u,v,h+y,w,d,t,m);
  const T=(u,v,h,r,t,m,n=9)=>cyl(u,v,h+y,r,t,m,{seg:n,solid:false});
  const S=(name,u,v,h,w,t,face='N',opts={})=>sign(name,u,v,h+y,w,t,face,{padding:.047,...opts});
  const rod=(a,b,d,m)=>beam([a[0],a[1],a[2]+y],[b[0],b[1],b[2]+y],d,m);
  const visitor=(u,v,r,options={},lift=.012)=>{
    const [x,z]=P(u,v);
    K.person(x,y+lift,z,{rotY:R+r,...options});
  };
  return {L,y,B,solid,T,S,rod,visitor,fi,f,stock:make(name)};
}

function bracket(F,u,v,i,label){
  const {fi,B,S,T,rod}=F,soft=fi>=5;
  const c=fi===5&&i===0?0x284f8b:
    [[0x315c4b,0x477362,0x39564c,0x4e604d],[0x385a57,0x49695c,0x586c76,0x856453],
    [0x5d504b,0x6b5946,0x884e57,0x794f46],[0x655d56,0x605457,0x5b7076,0x675548]][fi-3][i%4];
  const h=3.438,z=v-2.31;
  // No floating signs. Hang the shallow, open stall frame from overhead
  // tracks. Profiles have equal clearance over the front purchase tray.
  for(const s of [-1,1]){
    const a=u+s*3.154;
    B(a,v,h-.093,.083,4.548,.109,rail);
    for(const d of [-2.153,2.124]){
      B(a,v+d,.067,.067,.064,h-.063,rail);
      B(a,v+d,.116,.109,.117,.254,edge);
      B(a,v+d,h-.362,.094,.095,.139,steel);
      B(a,v+d,h,.029,.028,.921,steel);
    }
    B(a,z+.119,.931,.144,.144,.043,steel);
    for(const d of [-2.221,2.203])rod([a,v+d,2.902],[a-s*.461,v+d,3.394],.043,rail);
  }
  for(const d of [-2.199,.043,2.202])B(u,v+d,h-.081,6.47,.114,.114,rail);
  const span=i%2?4.981:5.437;
  if((fi+i)%3===0){
    // Short scalloped valance under the stall sign.
    const w=span/17;
    for(let k=0;k<17;k++){
      B(u+(k-8)*w,z,2.462,w,.119,.129,k%2?c:pale);
      B(u+(k-8)*w,z,2.436,w*.824,.122,.029,k%2?c:pale);
    }
  }else if((fi+i)%3===1){
    for(const side of [-1,1]){
      const a=u+side*(span*.5+.222);
      B(a,z,2.716,.381,.148,.391,pale);
      F.S(String(i+1).padStart(2,'0'),a,z-.092,2.915,.276,.215,'N',{fg:'#334541'});
      B(a,z,3.107,.037,.041,.274,rail);
    }
  }
  B(u,z,2.593,span,.168,.552,c);
  B(u,z-.074,2.569,span+.052,.077,.032,soft?brass:ivory);
  B(u,z-.074,3.134,span+.052,.077,.026,ivory);
  for(const s of [-1,1])B(u+s*span*.442,z,3.117,.041,.051,.278,steel);
  S(label,u,z-.096,2.878,span-.149,.461,'N',{fg:'#f1efe4',bold:true});
  for(const s of [-1,1]){
    const x=u+s*1.709;
    B(x,v+.059,h-.154,.128,3.991,.091,steel);
    B(x,v+.059,h-.19,.097,3.772,.037,strip);
    for(const j of [-1,1]){
      T(x,v+j*1.147,2.886,.022,.402,rail,6);
      T(x,v+j*1.147,2.808,.102,.099,ivory,8);
      T(x,v+j*1.147,2.761,.072,.067,lamp,8);
    }
  }
  // Standardised one-metre modules let stalls open on the side aisles.
  for(const s of [-1,1]){
    B(u+s*3.173,v+.296,2.868,.083,2.391,.314,c);
    for(const d of [-.602,1.212])B(u+s*3.173,v+d,3.143,.031,.031,.258,steel);
    S(soft?fi===5?'조화 · 화환':'화병 · 조화':'생화 · 소재',u+s*3.236,v+.296,3.019,
      2.176,.234,s<0?'W':'E',{fg:'#f8ecda'});
  }
}

function commonStock(F,u,v,n){
  const {B,fi,stock,y,T}=F;
  const artificial=fi>=5,decor=fi===6;
  // Recess the goods shelf into the front ledge. The sold flowers and
  // homewares retain their existing world placements, just above y + .70.
  B(u,v,.014,6.487,4.592,.156,artificial?edge:0x6d7568);
  B(u,v,.162,6.454,4.547,.118,artificial?board:crate);
  for(let k=0;k<6;k++)B(u-2.711+k*1.083,v-2.293,.054,.987,.046,.07,rail);
  B(u-.33,v-1.632,.281,2.173,.627,.371,board);
  B(u-.33,v-1.632,.649,2.221,.687,.051,steel);
  B(u-.33,v-1.963,.377,2.117,.035,.056,ivory);
  B(u-.33,v-1.966,.592,2.12,.031,.022,brass);
  // Cut flowers in the existing sales GLB are single stems. Hold each
  // stem in a glazed florist tube at its original shelf point. Baskets
  // and vases already have bases and only need a felt display pad.
  const single=fi===3&&n<=2||fi===4&&(n===1||n===2);
  const samples=[-1.08,-.58,-.08,.42];
  for(const [j,t]of samples.entries()){
    const x=u+t,z=v-1.67;
    if(single){
      T(x,z,.699,.083,.018,pale,10);
      T(x,z,.717,.054,.122,fi===3?0x72857a:0x7c9394,10);
      T(x,z,.834,.063,.023,ivory,10);
      T(x,z,.853,.044,.005,0x395651,10);
    }else{
      T(x,z,.697,.167,.008,j%2?0xb5a684:0x857864,12);
    }
    B(x,v-1.926,.694,.169,.032,.083,ivory);
    B(x,v-1.945,.742,.122,.009,.013,n%2?green:edge);
    B(x,v-1.945,.719,.074,.009,.009,edge);
  }
  const finish=fi===3?[0xc49768,0x6d5243,0x748166][n%3]:fi===4?[0x675a48,0xb4a26c][n%2]:fi===5?0xa87355:0x767975;
  for(let j=0;j<10;j++)B(u-1.293+j*.214,v-1.959,.286,.201,.04,.295,finish);
  for(const side of [-1,1])B(u-.33+side*.907,v-1.994,.507,.163,.032,.028,brass);
  B(u-.33,v-2.008,.374,.816,.042,.176,rail);
  F.S(single?'절화 · 소재':decor?'화기 · 소품':artificial?'조화 · 장식':'생화 · 바구니',
    u-.33,v-2.043,.462,.739,.117,'N',{fg:'#f7e7bf'});
  B(u+.961,v-1.593,.285,.333,.512,.611,edge);
  B(u+.961,v-1.637,.888,.337,.451,.061,pale);
  B(u+.961,v-1.629,.947,.269,.133,.101,rail);
  B(u+.961,v-1.682,1.032,.191,.071,.047,0xc4ccbc);
  // Back tiers are deeper on the flower levels. Keep a true scale gallery
  // of vases on the upper levels and keep the front counter unobstructed.
  B(u,v+1.727,.282,6.117,.782,.615,artificial?board:0x7f8e79);
  B(u,v+1.728,.897,6.183,.812,.049,steel);
  for(const s of [-1,1]){
    const x=u+s*2.204;
    B(x,v-.214,.282,1.733,2.613,.247,artificial?pale:crate);
    B(x,v-.212,.528,1.76,2.662,.041,steel);
    B(x,v-.213,.345,1.754,2.63,.057,rail);
  }
  const palette=fi===3?[0,1,2,3]:fi===4?[0,7,2,5]:fi===5?[4,2,0,3]:[7,6,2,5];
  const selection=fi===3?[0,1,2,3]:fi===4?[5,0,5,4]:fi===5?[1,3,4,0]:[2,5,4,3];
  const positions=[];
  for(const s of [-1,1])for(let j=0;j<4;j++){
    const z=v-1.758+j*.782+.07*sin(j+n*1.732+s);
    for(const k of [1.697,2.617])positions.push([u+s*k,z,j===0?.279:.571,.862+(k>2?.184:0)+.139*cos(j*3.167+n*4.219+s),j]);
  }
  if(!decor||![0,4,9].includes(n))for(let j=0;j<6;j++)positions.push([u-2.614+1.053*j,v+1.689,.946,1.136+.153*cos(n+j),j+2]);
  for(const [i,[a,z,h,scale,j]]of positions.entries()){
    const k=(j+n+(i%2))%4,base=i%2===0,kind=selection[k],color=palette[(k+fi+n)%4];
    const holder=fi===3?(base?1:3):fi===4?(base?3:2):base?2:5;
    if(decor){
      stock.vessel(a,z,y+h,scale*1.087,base?n%3:4,false);
      if(i%3===0)continue;
    }else stock.bucket(a,z,y+h,scale,holder);
    const start=y+h+scale*(decor?.549:.271);
    if(!artificial&&(j===0||j===1&&base))stock.paper(a,z,start,.943*scale,(n+fi)%3);
    stock.bouquet(a,z,start,scale*(j>2?1.43:1.177),kind,color,2.396*i);
  }
  // A low wrapping bench visible from behind the tray, with kraft-paper
  // rolls, tape rack and a pair of folded papers.
  B(u,v+.411,.289,2.346,.746,.625,board);
  B(u,v+.411,.913,2.419,.813,.042,pale);
  for(let t=0;t<4;t++){
    B(u-.548,v+.451,.954+t*.012,.819,.528,.017,t%2?ivory:0xbd9873);
    T(u+.39+.184*t,v+.531,.957,.069,.211+.139*(t%3),t%2?0xdaae81:0xcbc1af,9);
  }
  if(artificial){
    for(let j=0;j<3;j++)stock.vine(u-2.721+j*2.549,v+.118,y+3.392,.797+(j%2)*.156,j===1?3:2);
  }else if(n%2){
    for(const s of [-1,1])stock.vine(u+s*2.737,v+1.563,y+3.375,.736,5);
  }
  // Cashier stands to one side of the tray within the counter footprint.
  // The fifth rear stall wraps round the original column at (13.9,32.1).
  const clerk=(u===13.5&&v===33)?-.611:.616;
  F.visitor(u+clerk,v-1.005,pi+.243*cos(n*2.763),{
    outfit:n%3?'shirt':'cardigan',shirt:tones[(fi+n)%6],pants:n%2?0x454945:0x434044,
    h:1.598+(n*17+fi)%8*.022,
  },.293);
}

function wreath(F,u,z,h,n){
  const {B,T,rod,y,stock}=F;
  for(const s of [-1,1]){
    rod([u+s*.467,z,.315],[u+s*.038,z,2.637],.051,edge);
    rod([u+s*.042,z,2.399],[u+s*.476,z+.312,.287],.043,edge);
    B(u+s*.508,z-.197,1.052,.153,.035,1.474,s<0?ivory:pale);
  }
  // Small flower heads sit on a real circular framework. No memorial text
  // or local prices are invented for the ribbons.
  for(let i=0;i<12;i++){
    const a=i*pi/6,b=a+pi/6;
    rod([u+.491*cos(a),z,h+.491*sin(a)],[u+.491*cos(b),z,h+.491*sin(b)],.109,0x426248);
    stock.bouquet(u+.491*cos(a),z-.073,y+h+.491*sin(a)-.265,.531,i%2?1:3,i%2?4:0,i*2.44);
  }
  T(u,z,2.499,.067,.13,brass,9);
}

function ribbon(F,u,v,i){
  const {B,T}=F;
  B(u,v,.017,1.472,.681,1.781,board);
  for(let k=0;k<4;k++){
    const h=.222+.441*k;
    B(u,v-.36,h,1.519,.403,.041,pale);
    B(u,v-.273,h+.007,1.447,.063,.386,edge);
    for(let j=0;j<4;j++){
      const x=u-.537+j*.358;
      T(x,v-.49,h+.046,.142,.246,tones[(i+j+3*k)%6],10);
      T(x,v-.49,h+.046,.147,.029,ivory,10);
      T(x,v-.49,h+.284,.147,.025,ivory,10);
      T(x,v-.49,h+.309,.042,.017,edge,8);
    }
  }
}
function vaseRack(F,u,v){
  const {B,stock,y}=F;
  for(const s of [-1,0,1])B(u+s*2.84,v,.273,.069,.61,2.392,rail);
  for(let j=0;j<4;j++){
    const h=.955+j*.605;
    B(u,v,h,5.821,.586,.064,rail);
    B(u,v-.252,h-.028,5.611,.051,.028,lamp);
    for(let k=0;k<10;k++){
      const x=u-2.474+k*.549,style=(k+j*7)%3;
      stock.vessel(x,v-.045,y+h+.064,.778+.157*cos(k*2.438),style,k%4!==0);
    }
  }
}

function finishBooth(F,u,v,i,name){
  const {K,rect}=F.L;
  const base=rect(u-3.25,v-2.3,u+3.25,v+2.3);
  K.phys.addPolyWalls(base,F.y,F.y+1.1,.02,'lebon');
  K.phys.addSurface(base,F.y+.28,{tag:'lebon'});
  bracket(F,u,v,i,name);
  commonStock(F,u,v,i);
  if(F.fi===5&&i%3===0)wreath(F,u,v+.943,1.976,i);
  if(F.fi===6&&(i===0||i===4||i===9))vaseRack(F,u,v+1.716);
  const s=(i*7+F.fi)%3===0?1:-1;
  F.visitor(u+s*1.977,v-3.065,.128*s,{browse:true,h:1.602+(i%7)*.023});
  if((F.fi+i)%3===0)F.visitor(u+3.886,v+.613,-1.663,{browse:true});
  F.stock.flush();
}

function marketIsland(F,a,z,j){
  const {solid,B,T,S,stock,fi,y}=F;
  const display=fi===6,high=fi===4,c=fi>=5?0x71645a:0x5c725f;
  solid(a,z,.016,1.259,4.595,.627,c);
  B(a,z,.591,1.353,4.637,.146,display?board:steel);
  B(a,z,.041,1.337,4.647,.111,rail);
  for(const s of [-1,1]){
    B(a+s*.583,z,.063,.051,4.62,.657,edge);
    B(a+s*.655,z,.491,.053,4.646,.069,pale);
    for(const d of [-2.127,2.127]){
      T(a+s*.428,z+d,.734,.031,1.906,rail,7);
      T(a+s*.428,z+d,2.621,.052,.068,brass,8);
    }
  }
  B(a,z,2.604,1.169,4.574,.077,rail);
  B(a,z,2.571,.107,4.328,.041,strip);
  for(let k=0;k<8;k++){
    const v=z+(k-3.5)*.517,side=(k%2)*2-1;
    if(display){
      stock.vessel(a+side*.227,v,y+.739,.956+(k%2)*.185,(j+k)%3,k%3===0);
      stock.vessel(a-side*.282,v,y+.743,.787,(j+k+2)%3);
      if(k%2)stock.bouquet(a-side*.282,v,y+1.133,.703,3,j%2?2:0,k);
    }else{
      stock.bucket(a+side*.267,v,y+.742,1.139,high?5:3);
      stock.bucket(a-side*.284,v,y+.742,.956,high?3:2);
      stock.bouquet(a+side*.267,v,y+1.043,high?1.583:1.191,high?5:j%2?0:1,(j+fi)%4,k*2.399);
      stock.bouquet(a-side*.284,v,y+.99,1.06,j%2?2:5,j%3?2:1,k);
    }
  }
  const label=display?'화기':fi===5?'조화':high?'소재':'생화';
  for(const d of [-2.178,2.178]){
    B(a,z+d,2.199,1.014,.052,.349,0x2c554a);
    S(label,a,z+d+Math.sign(d)*.039,2.367,.889,.278,d<0?'N':'S',{fg:'#ffffe5'});
  }
  F.visitor(a+(a<22?1.251:-1.249),z+.762,(a<22?-1.641:1.507),{browse:true});
  stock.flush();
}

function aisle(F){
  const {L,B,T,S,fi,y,visitor,stock}=F;
  const {K,U,rect}=L;
  const c=fi>=5?0x8b6a5d:0x526f65;
  const finish='lb-ceiling-grid';
  // Preserve the real stair void. Drop panels use the low soffit seen in
  // the historical market pictures. Panel strips run along the customer aisles.
  for(const [u,v,w,d]of [[23.214,14,45.872,17.589],[17.274,30.511,33.938,14.999]]){
    B(u,v,3.841,w,d,.109,finish);
  }
  for(const x of [8.826,U,35.841]){
    const cap=x>34?21.337:37.12;
    const z=(cap+4.79)*.5,len=cap-4.79;
    for(const s of [-1,1]){
      B(x+s*.869,z,.005,.131,len,.012,c);
      B(x+s*.79,z,.008,.031,len,.013,brass);
      B(x+s*.777,z,3.761,.068,len,.071,steel);
    }
    for(let v=6.421;v<cap;v+=3.106){
      B(x,v,3.771,1.42,.414,.071,steel);
      B(x,v,3.738,1.278,.295,.047,strip);
    }
  }
  for(const v of [15.317,26.551,35.774]){
    const x0=v<23?37.265:30.35;
    for(let x=2.68;x<x0;x+=4.637){
      B(x,v,3.774,.672,.611,.083,pale);
      for(let j=-3;j<=3;j++)B(x,v+j*.074,3.763,.597,.042,.017,edge);
    }
    B(x0*.5,v,3.659,x0-.477,.164,.143,steel);
  }
  // Mixed receipts and wayfinding. Numbers indicate the floor, not
  // invented prices. Keep the exposed directory visible at the entrance.
  for(const s of [-1,1])B(U+s*2.515,7,3.302,.036,.036,.531,rail);
  B(U,7,2.514,5.866,.144,.807,green);
  B(U,7,2.485,5.913,.173,.034,brass);
  S(['강남꽃도매상가',F.f.name.split(' · ').slice(1).join(' · ')],U,6.913,2.898,5.532,.684,'N',{fg:'#f1f0df'});
  S(F.f.label+'    ← 계단     승강기 →',U,7.084,2.899,5.436,.399,'S',{fg:'#fff7e9'});
  if(fi<=4){
    B(18,3.569,.053,3.637,.259,2.586,pale);
    S(['생화시장 주차 안내','영수증 지참 · 주차 확인'],18,3.726,1.935,3.13,.762,'S',{bg:'#f1eee2',fg:'#2b4d3c'});
    B(18,3.716,.341,3.245,.038,.988,crate);
  }
  for(const x of [16.079,21.571,26.679,32.803,37.09,42.212]){
    const c=fi>=5?board:crate;
    F.solid(x,1.849,.012,3.676,.812,.781,c);
    B(x,1.859,.786,3.802,.948,.063,pale);
    for(const side of [-1,1])B(x+side*1.775,1.773,.824,.071,.497,1.991,rail);
    B(x,1.775,2.768,3.658,.633,.076,rail);
    T(x,1.781,3.339,.027,.496,steel,8);
    B(x,1.775,3.236,3.131,.287,.136,green);
    for(let i=0;i<6;i++){
      const u=x-.997+i*.433;
      T(u,1.833,.852,.149,.377+.212*(i%3),fi>=5?tones[i%6]:0xac9871);
      T(u,1.833,1.217+.212*(i%3),.154,.029,ivory,10);
    }
  }
  visitor(21.492,5.891,.731,{h:1.599,shirt:0x657460,outfit:'cardigan'});
  visitor(25.207,17.046,-1.672,{browse:true});
  visitor(10.807,26.018,-.431,{browse:true,h:1.692});
  if(fi>=5){
    for(let k=0;k<6;k++)ribbon(F,2.063+k*1.783,37.236,k);
  }else{
    for(let i=0;i<6;i++){
      const u=1.974+i*1.878;
      F.solid(u,37.051,.014,1.492,.831,1.397,i%2?0x667f68:0x93724c);
      for(let n=0;n<4;n++){
        const h=.157+.357*n;
        B(u,36.639,h,1.442,.061,.066,edge);
        B(u,36.58,h+.136,.319,.032,.082,pale);
      }
      for(let t=-1;t<=1;t++){
        stock.bucket(u+t*.461,37.051,y+1.412,.879,5);
        stock.bouquet(u+t*.461,37.051,y+1.635,1.024,5,1,i*.173+t);
      }
    }
  }
  stock.flush();
}


export function flowerFloors(L,bays,shopName){
  const make=flora(L),{K,floors,rect}=L;
  for(let fi=3;fi<=6;fi++){
    const {label,y}=floors[fi];
    function group(name,poly,render){
      K.detail({floor:label,y0:y,y1:floors[fi+1].y,poly,name,visibleFrom:L.displaySight(fi,poly)},()=>{
        render(frame(L,fi,name,make));
      });
    }
    group(label+' · 천장과 통로',L.footprint,aisle);
    bays.forEach(([u,v],i)=>{
      const title=shopName(label,i);
      group(label+' · '+title,rect(u-3.36,v-3.408,u+4.213,v+2.456),F=>finishBooth(F,u,v,i,title));
    });
    for(const [i,z]of [10.607,22.371,32.94].entries())for(const a of [19.28,25.791]){
      group(label+' · 중앙 소매대',rect(a-1.677,z-2.427,a+1.701,z+2.43),F=>marketIsland(F,a,z,i));
    }
  }
}

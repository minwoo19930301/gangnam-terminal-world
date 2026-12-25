// Individual departments behind the upper-floor openings. A positive local
// z points out to the aisle. The backed display models registered in the
// enclosing place keep their measured size and front-facing visibility.
import { contact, counterSign, handbag, registerShelfSamples, shoe, topRail } from './newcore-shopfit.js';
import { cup, diningTable, hanging, register } from './newcore-cafes.js';
import { upperFinish } from './newcore-upstairs.js';

const trim={solid:false},decor={solid:false,skip:['bottom']};
const dark=0x282928,brass=0xb08a54,steel=0x7f8585,paper=0xece7da;
const bleached='nc-travertine',oak='newcore-ash',wood={tex:'wood',color:0x825536};
const warm={tex:'emit',color:0xffe9c3},white={tex:'emit',color:0xfff7df};
const colours=[
 [0x965959,0xcdaf8c,0xe4d0b1,0x707873,0x5e5753,0x3d4142,0xc98e7d],
 [0x373e43,0x636660,0xb9ab92,0x763831,0x4c5668,0xe4e3d4,0x56483d],
 [0x7a9989,0xe0be88,0x9b9ba4,0xb86948,0x506783,0xce9d92,0xdad8c7],
 [0xaaa9a2,0x25282d,0xcfab29,0xc95138,0x365384,0x557952,0xedeade],
];
const woven=color=>({tex:'nc-woven',color});
const serif='Georgia, Times New Roman, serif';
const reflected=0xaab2ae;

function wedge(F,tint,p,n) {
  const a=Math.cos(F.angle),s=Math.sin(F.angle),[x,y,z]=n,l=Math.hypot(...n);
  F.K.quad(tint,p.map(([x,y,z])=>{const [u,v]=F.P(x,z);return[u,y,v];}),
    [(a*x+s*z)/l,y/l,(a*z-s*x)/l]);
}
function half(F,u,y,v,rx,ry,rz,mat,res=10) {
  const [x,z]=F.P(u,v);
  F.K.dome({x,y,z,rx,ry,rz,mat,seg:res,rings:4});
}

function plainDesk(F,u,y,v,w,tone,wooden=true) {
  const {B}=F;
  B(u,y,v,w,.89,.761,wooden?oak:tone);
  B(u,y+.03,v+.038,w+.032,.062,.762,dark,trim);
  B(u,y+.856,v,w+.13,.079,.859,wooden?bleached:paper,trim);
  B(u,y+.826,v+.374,w-.183,.036,.046,warm,trim);
  for(let x=-w*.5+.153;x<w*.5-.055;x+=.15)B(u+x,y+.133,v+.392,.031,.635,.038,wooden?wood:tone,trim);
  contact(F,u,y+.017,v,w+.883,1.37);
}

function cap(F,u,y,v,tint,stitch){
  half(F,u,y+.027,v,.113,.119,.113,tint,11);
  F.cyl(u,y+.016,v,.11,.029,tint,11);
  F.cyl(u,y+.144,v,.013,.009,stitch,7);
  F.B(u,y+.017,v+.101,.163,.017,.119,tint,trim);
  F.B(u,y+.009,v+.149,.138,.011,.031,stitch,trim);
  F.B(u,y+.066,v+.102,.061,.034,.011,stitch,trim);
}

function hangingOutfit(F,u,y,v,tint,h,suit,sport,scale) {
  const {B}=F,drop=h*scale,soft=woven(tint);
  const x=a=>u+scale*a,b=t=>y+t*drop;
  B(u,y+drop+.034,v,.012,.132,.019,brass,trim);
  B(u,y+drop-.041,v,.435*scale,.035,.066,wood,trim);
  for(const s of [-1,1]){
    const point=(a,h,t)=>[x(s*a),b(h),v+t*scale];
    const split=suit?.041:0;
    const width=suit?.245:sport?.231:.286;
    const colour=suit?soft:tint;
    wedge(F,soft,[point(split,0,.065),point(width,0,.064),point(.201,.541,.072),point(split,.541,.104)],[0,.013,1]);
    wedge(F,soft,[point(split,.541,.104),point(.201,.541,.072),point(.216,.913,.032),point(.076,1,.036)],[0,.094,1]);
    wedge(F,soft,[point(.183,.617,.034),point(.317,sport?.647:.181,.02),point(.268,.857,.019),point(.176,.959,.014)],
      [s*.208,.106,1]);
    wedge(F,colour,[point(.206,sport?.702:.161,.031),point(.291,sport?.657:.132,.033),point(.321,sport?.677:.229,.025),point(.217,.913,.033)],
      [s*.117,.13,1]);
    if(suit){
      wedge(F,0xeee6d9,[point(0,.439,.103),point(.142,.783,.111),point(.074,1,.062),point(0,.962,.068)],[0,.089,1]);
      wedge(F,0x4b4541,[point(.022,.522,.115),point(.117,.813,.12),point(.071,.962,.104),point(0,.877,.101)],[0,.03,1]);
    }
    if(sport)for(let k=0;k<2;k++)
      B(x(s*.224),b(.843+k*.033),v+.046,.103*scale,.019,.012,paper,trim);
  }
  B(u,b(.028),v-.011,.371*scale,drop*.896,.054,soft,trim);
  B(x(.132),b(.661),v+.109,.063,.082,.012,paper,trim);
  B(x(.132),b(.687),v+.117,.043,.014,.007,0x564b3c,trim);
  if(suit)for(let i=0;i<3;i++)B(x(.034),b(.239+i*.088),v+.115,.018,.018,.018,brass,trim);
}

function garmentWall(F,u,y,v,span,colours,seed,suit,sport,scale) {
  const {B}=F;
  B(u,y+.127,v,span,2.749,.085,suit?0x827568:0xcdbca8,trim);
  B(u,y+.161,v+.176,span-.024,.172,.419,oak,trim);
  B(u,y+2.464,v+.199,span,.081,.443,dark,trim);
  B(u,y+2.449,v+.296,span-.155,.023,.073,warm,trim);
  B(u,y+2.182,v+.217,span-.193,.027,.04,brass,trim);
  for(const s of [-1,1])B(u+s*(span*.5-.093),y+.291,v+.209,.038,2.157,.052,brass,trim);
  const n=Math.min(9,Math.floor((span-.251)/(.687*scale)));
  for(let i=0;i<n;i++){
    const a=u+(i-(n-1)*.5)*(span-.297)/n;
    const hue=colours[(seed+i)%colours.length],h=sport?.81:suit?1.134:1.061;
    hangingOutfit(F,a,y+2.056-h*scale,v+.218,hue,h,suit,sport,scale);
    if(i%2===1) {
      for(let j=0;j<2;j++)B(a,y+.335+j*.102,v+.237,.469-j*.018,.096,.302,woven(j?hue:paper),decor);
    }else if(sport)cap(F,a,y+.334,v+.243,hue,paper);
    else handbag(F,a,y+.337,v+.24,hue,.793);
  }
}

export function featuredGoods(F,b,hall,floor) {
  const {depth:d,kind,label}=b;
  if(kind!=='rail'&&kind!=='golf'||b.akGolf||b.adidasGolf)return;
  const code=''+hall+floor.label[0],sport=code==='24'||kind==='golf',junior=code==='13';
  const v=-d+.56,u=0;
  const selection=sport?'hat':junior?'backpack':'handbag';
  registerShelfSamples(F,label,selection,[-.463,0,.463].map(a=>[u+a,floor.y+1.157,v]),.413,0,floor.label,floor.y);
}

// Main street view through the opening. The two sides differ in depth,
// colour and direction of stock. The clear central path connects the
// threshold to the real merchandise table in the back.
function stockFloor(F,b,y,code,finish,hues,seed,fixture) {
  const {B,cyl}=F,{bayWidth:w,depth:d,kind,label,i,side}=b,[tone,surface,edge]=finish;
  const sport=code==='24',golf=kind==='golf',child=code==='13',tailor=code==='25'&&!golf;
  const stripe=code==='22'||code==='12';
  const left=side===1?(i%2?-1:1):(i%2?1:-1);
  const back=-d+.189;
  const choice=((+code[1]*2+i+side*3)%5);
  const colourSet=new Map([0x364758,0x758b7b,0xd1c5ad,0xd4a29f,0xb16d52,0x4a789b,0xe9e0cb]
    .map((c,n)=>[c,hues[(n+seed)%hues.length]]));
  function put(kind,u,v,turn=0) {
    fixture(F,kind,u,y,v,turn>=2,colourSet,(turn&1)===1);
    const [a,h]=({rail:[2.49,1.08],forms:[2.271,1.314],trainers:[2.451,1.367],junior:[2.584,1.192],
      golf:[2.36,1.289],folds:[2.716,1.461],stockrail:[3.172,1.51]})[kind];
    if(turn%2)contact(F,u,y+.013,v,h,a);
    else contact(F,u,y+.013,v,a,h);
  }
  // A tall, inset display panel and full-length fitting mirror.
  const bay=w*.251*left,mirror=bay+left*1.659;
  B(bay,y+.027,back,w*.338,2.823,.105,edge,trim);
  B(bay,y+.291,back+.077,w*.329,2.237,.117,stripe?surface:oak,trim);
  B(bay,y+2.592,back+.246,w*.342,.085,.487,tone,trim);
  B(bay,y+2.58,back+.368,w*.325,.027,.054,warm,trim);
  B(mirror,y+.072,back+.203,1.02,2.453,.115,dark,trim);
  B(mirror,y+.097,back+.282,.945,2.386,.048,reflected,trim);
  for(const k of [-1,1]){
    B(mirror+k*.481,y+.142,back+.329,.022,2.312,.032,white,trim);
    B(mirror+k*.431,y+.148,back+.309,.027,2.165,.023,0xe2e0d0,trim);
  }
  const rail=bay-left*.697;
  put('rail',rail,back+.672,0);
  B(rail,y+.013,back+.662,2.433,.086,1.02,tone,trim);
  for(let j=-3;j<=3;j++){
    B(rail+j*.327,y+1.962,back+.168,.219,.529,.034,hues[(seed+j+4)%7],trim);
    B(rail+j*.327,y+1.973,back+.195,.152,.06,.026,paper,trim);
  }
  // Rear wall changes with the merchandise. A suit shop presents
  // coordinated shirt and tie sets. A sports display has cap cubbies.
  const rear=-bay,span=Math.min(5.813,w*.376);
  B(rear,y+.016,back,span,2.727,.098,tone,trim);
  B(rear,y+.149,back+.076,span-.267,2.201,.096,tailor?wood:surface,trim);
  for(let k=-2;k<=2;k++){
    const a=rear+k*span*.189,shade=hues[(seed+k+3)%7];
    B(a,y+.041,back+.294,span*.181,.513,.557,edge,trim);
    if(sport||golf||child) {
      for(const h of [.582,1.149,1.711]){
        B(a,y+h,back+.297,span*.179,.047,.501,oak,trim);
        if(sport&&h!==1.149)shoe(F,a,y+h+.048,back+.307,seed+k+3,h===.582);
        else if(golf||sport)cap(F,a,y+h+.047,back+.309,h===1.149?tone:shade,paper);
        else handbag(F,a,y+h+.054,back+.329,shade,.784);
      }
    }else{
      B(a,y+2.136,back+.268,.019,.246,.06,brass,trim);
      hangingOutfit(F,a,y+.762,back+.268,shade,1.274,tailor||code==='23',false,1.012);
      B(a,y+.565,back+.292,.479,.078,.379,woven(shade),trim);
    }
  }
  B(rear,y+2.339,back+.177,span+.047,.407,.246,tone,trim);
  const category=tailor?'셔츠 · 넥타이':golf?'골프용품':sport?'운동화':child?'아동 잡화':'신상품';
  counterSign(F,category,rear,y+2.55,back+.311,1.629,.188);
  counterSign(F,label,0,y+2.332,back+.072,Math.min(2.172,label.length*.433),.275,{fg:'#3c3937'});
  // Low tables and full-height clothes alternate along the left-hand wall.
  const edgeU=-w*.5+.175,v=-d*.526;
  B(edgeU,y+.064,v,.144,2.611,d*.638,tailor?wood:stripe?edge:tone,trim);
  for(const k of [-3,-2,-1,0,1,2,3])B(edgeU+.101,y+.186,v+k*d*.103,.04,2.431,.056,edge,trim);
  for(const [j,h]of (child?[.36,.842,1.323]:sport?[.43,1.001,1.589]:[.795,1.558]).entries()){
    B(edgeU+.183,y+h,v,.439,.044,d*.599,oak,trim);
    for(let k=-2;k<=2;k++){
      const at=v+k*d*.111;
      const tint=hues[(k+seed+3*j+3)%7];
      for(let n=0;n<(child?2:3);n++){
        B(edgeU+.19,y+h+.046+n*.063,at,.353,.061,.481-.04*n,woven(n===1?paper:tint),trim);
        B(edgeU+.378,y+h+.061+n*.063,at+.11,.019,.022,.041,paper,trim);
      }
    }
    B(edgeU+.329,y+h-.019,v,.06,.019,d*.568,warm,trim);
  }
  // Furniture orientation is inferred. Leave the centre walkable.
  const secondary=child?'junior':golf?'golf':sport?'trainers':'forms';
  const narrow=w<15,sign=b.inset*(i%2?-1:1);
  const frontU=-sign*w*(choice===2?.217:choice===4?.301:.264);
  const mugU=sign*w*(choice===3?.196:.235);
  if(sport){
    put(i===2?'forms':'trainers',frontU,-d*.231);
    put(i===0?'trainers':'stockrail',mugU,-d*.349,choice%2?1:0);
  }else if(tailor){
    put('forms',frontU,-d*.19);
    put('stockrail',mugU,-d*.341,1);
  }else if(golf){
    put('golf',frontU,-d*.239);
    put(i?'folds':'rail',mugU,-d*.289);
  }else{
    put(choice===2?'folds':secondary,frontU,-d*(choice===4?.283:.214));
    put(choice===3?'forms':'rail',mugU,-d*.34,(choice===1||choice===2)?1:0);
  }
  put(choice%2===0?'folds':'stockrail', -sign*w*.225,-d*.642,narrow?0:choice===4?1:0);
  put(sport?'rail':tailor?'folds':golf?'golf':'stockrail', sign*w*.273,-d*.668,2);
  if(!narrow&&(choice!==1||child))put('stockrail',-sign*w*.391,-d*.456,1);
  // Open side windows, with merchandise visible beneath a warm canopy.
  const wing=-sign*w*.366;
  const row=-d*.072;
  B(wing,y+2.551,row,w*.192,.072,.598,tone,trim);
  for(const s of [-1,1])B(wing+s*w*.082,y+2.562,row,.029,.887,.027,brass,trim);
  for(let j=-1;j<=1;j++)cyl(wing+j*w*.069,y+2.519,row,.061,.042,warm,8);
  if(!narrow){
    const label=child?'키즈':sport?'스포츠':golf?'골프 의류':tailor?'정장':'추천 상품';
    B(wing,y+2.079,row,w*.119,.382,.081,tone,trim);
    counterSign(F,label,wing,y+2.267,row+.053,1.344,.17);
    for(const k of [-1,1])B(wing+k*w*.049,y+2.434,row,.021,.131,.015,brass,trim);
  }
}

export function fashion(F,b,hall,floor,fixture) {
  const {B,person}=F,{bayWidth:w,depth:d,kind,side,i}=b,y=floor.y+.034;
  const [tone,,edge]=upperFinish(hall,floor.label,side,i),code=''+hall+floor.label[0];
  const sport=code==='24'||kind==='golf',junior=code==='13',formal=code==='25'||code==='12'||code==='23';
  const hues=colours[sport?3:junior?2:formal?1:0],seed=(i*3+side+Number(code))%7;
  stockFloor(F,b,y,code,upperFinish(hall,floor.label,side,i),hues,seed,fixture);
  // A low feature table aligns its varnished top with the merchandise
  // instances above it. Keep signs clear of both the clothes and the shelf.
  B(0,y+.103,-d+.553,1.639,.926,.624,tone);
  B(0,y+1.026,-d+.553,1.735,.097,.718,bleached,trim);
  B(0,y+.089,-d+.551,1.682,.113,.646,edge,trim);
  B(0,y+1.792,-d+.174,2.589,.998,.071,0xece6da,trim);
  for(let n=-1;n<=1;n++)B(n*.484,y+.299,-d+.872,.041,.537,.029,edge,trim);
  // An open change-room side, immediately inside the right pier.
  const sideWall=F.angle-Math.PI*.5;
  // Adapt the available side wall to the stock category rather than
  // repeating the same front-on rack at every storefront.
  const wall=Object.create(F);
  wall.angle=sideWall;
  wall.P=(u,v)=>F.P(w*.5-.151-v,-d*.424+u);
  wall.B=(u,h,v,w,t,d,m,e)=>F.B(b.bayWidth*.5-.151-v,h,-b.depth*.424+u,d,t,w,m,e);
  wall.cyl=(u,h,v,r,t,m,n)=>F.cyl(w*.5-.151-v,h,-d*.424+u,r,t,m,n);
  garmentWall(wall,0,y,0,d*.567,hues,seed,formal,sport,junior?.779:.939);
  // A lit fitting recess tangential to the stock shelves.
  const end=w*.5-.24;
  B(end,y+.186,-d*.819,.121,2.619,d*.196,tone,trim);
  B(end-.081,y+.235,-d*.819,.047,2.449,d*.178,reflected,trim);
  for(const s of [-1,1])B(end-.129,y+.277,-d*(.819+.092*s),.032,2.354,.041,warm,trim);
  const handset=i%2?-1:1,order=b.inset*handset;
  // An independent low goods island on the unoccupied front corner.
  const a=order*w*(w<15?.384:.411),v=-d*.141;
  const stool=Math.min(1.404,w*.091);
  B(a,y+.015,v,stool,.808,.646,oak);
  B(a,y+.761,v,stool+.04,.079,.694,edge,trim);
  B(a,y+.062,v+.337,stool-.101,.043,.019,tone,trim);
  for(let j=-1;j<=1;j++){
    const u=a+stool*.292*j;
    const c=hues[(seed+j+2)%7];
    if(sport)cap(F,u,y+.843,v,c,j===1?edge:paper);
    else if(junior)shoe(F,u,y+.843,v,seed+j+2,false);
    else handbag(F,u,y+.843,v,c,.84);
  }
  B(a,y+.788,v-.227,.018,.513,.022,dark,trim);
  B(a,y+1.277,v-.221,.452,.237,.027,tone,trim);
  counterSign(F,junior?'아동':sport?'스포츠':'액세서리',a,y+1.398,v-.196,.403,.118);
  contact(F,a,y+.014,v,stool+.71,1.228);
  // Customers occupy the central gap between the asymmetric islands.
  const q=w*.082*(i%2?1:-1),p=-d*(.493+side*.085);
  person(q,y,p,{rotY:F.angle+(i%2?1.072:-1.951),h:1.619+seed*.015,browse:true});
  if(i===1||side===1&&i===2)person(-q,y,-d*.121,{rotY:F.angle+(i%2?-1.036:1.356),
    h:1.697,outfit:formal?'suit':'knit'});
}

// Two levels of folded bedding use an elliptical cross-section. The welt,
// end seams and fabric label are separate from the underlying cover.
function folded(F,u,y,v,width,height,depth,color,label=false){
  const {B}=F;
  const p=(q,k)=>{
    const a=q*Math.PI/5;
    const sx=Math.cos(a),sy=Math.sin(a);
    const f=x=>Math.sign(x)*Math.abs(x)**.54;
    return [u+width*.5*f(sx),y+height*(.5+.5*f(sy)),v+k*depth*.5];
  };
  for(let i=0;i<10;i++){
    const a=(i+.5)*Math.PI/5;
    wedge(F,woven(color),[p(i,-1),p(i+1,-1),p(i+1,1),p(i,1)],[Math.cos(a),Math.sin(a),0]);
    for(const k of [-1,1]){
      const z=v+k*depth*.5,c=[u,y+height*.5,z];
      wedge(F,woven(color),[c,p(i,k),p(i+1,k),c],[0,0,k]);
    }
  }
  B(u,y+height*.488,v+depth*.5+.009,width*.9,.009,.013,paper,trim);
  if(label) {
    B(u+.103*width,y+.011,v+depth*.5+.021,.097,height*.832,.018,0xf6ecdc,trim);
    B(u+.103*width,y+height*.502,v+depth*.5+.037,.079,.014,.017,dark,trim);
  }
}

function bed(F,u,y,v,color,mini=false) {
  const {B}=F,w=mini?1.174:1.894;
  B(u,y+.034,v,w+.179,.286,2.246,oak);
  B(u,y+.307,v-1.097,w+.168,.823,.114,oak);
  B(u,y+.512,v-1.003,w-.096,.51,.102,woven(color),trim);
  folded(F,u,y+.313,v,w,.178,2.063,paper);
  folded(F,u,y+.491,v+.351,w+.091,.196,1.33,color);
  for(const k of [-1,1])folded(F,u+k*w*.229,y+.496,v-.663,w*.437,.216,.444,paper,true);
  B(u,y+.681,v+.31,w*.939,.014,.314,woven(0xa1957d),trim);
  B(u,y+.604,v+.779,.308,.139,.242,paper,trim);
  contact(F,u,y+.013,v,w+.998,2.952);
}
function domeLamp(F,u,y,v,tone) {
  F.cyl(u,y,v,.119,.039,tone,10);
  F.cyl(u,y+.037,v,.021,.333,brass,7);
  F.cyl(u,y+.328,v,.174,.162,paper,11);
  F.cyl(u,y+.319,v,.126,.017,warm,11);
  half(F,u,y+.476,v,.174,.03,.174,tone);
}
function bedWing(F,u,y,v,index){
  const {B,cyl}=F;
  bed(F,u,y,v,index?0x7a8b85:0xb9a282);
  for(const k of [-1,1]){
    const a=u+k*1.476;
    B(a,y+.091,v-.659,.678,.562,.614,oak);
    B(a,y+.643,v-.644,.717,.053,.677,bleached,trim);
    for(const s of [-1,1])B(a,y+.435+s*.131,v-.339,.37,.025,.031,brass,trim);
    if(k===1)domeLamp(F,a,y+.698,v-.646,paper);
    else{
      B(a,y+.697,v-.622,.311,.045,.237,0x425149,trim);
      B(a+.032,y+.742,v-.607,.257,.032,.206,paper,trim);
    }
  }
  for(let i=0;i<5;i++){
    const a=u+(i-2)*.84,z=v-2.554;
    B(a,y+.022,z,.829,2.684,.172,oak);
    B(a,y+.147,z+.226,.785,2.399,.386,0xc2af92,trim);
    for(let r=0;r<4;r++){
      const b=y+.199+r*.574;
      B(a,b,z+.339,.847,.039,.575,paper,trim);
      for(let j=0;j<2;j++)
        folded(F,a,b+.039+j*.208,z+.434,.691,.212,.383,colours[2][(i+r+j+index)%7],j===0);
    }
  }
}
function shelfStack(F,u,y,v,w,kind,hue) {
  const {B,cyl}=F;
  B(u,y+.046,v,w,.219,.768,wood);
  B(u,y+.211,v,w-.273,1.987,.099,oak,trim);
  for(const s of [-1,1])B(u+s*(w*.5-.081),y+.106,v,.081,2.143,.751,0x4e4b41,trim);
  for(let j=0;j<4;j++) {
    const h=y+.283+j*.481;
    B(u,h,v,w-.097,.048,.769,j===3?wood:oak,trim);
    B(u,h-.018,v+.238,w-.377,.027,.058,warm,trim);
    for(let i=0;i<4;i++){
      const x=u+(i-1.5)*(w-.034)/4,a=h+.048;
      const tint=colours[2][(i+j+hue)%7];
      if(kind==='수납'){
        B(x,a,v+.187,w*.204,.268,.272,woven(tint),trim);
        B(x,a+.262,v+.187,w*.21,.036,.279,paper,trim);
        B(x,a+.113,v+.323,.087,.039,.015,wood,trim);
      }else if(kind==='가전'){
        B(x,a,v+.177,.257,.231,.243,i%2?0xb7c4bf:0xd4c4a9,trim);
        B(x,a+.117,v+.312,.169,.066,.022,0x4a5053,trim);
        cyl(x,a+.231,v+.171,.139,.028,steel,10);
        cyl(x,a+.26,v+.174,.054,.022,dark,8);
      }else if(kind==='키즈'||kind==='침구류'){
        for(let r=0;r<2;r++)folded(F,x,a+r*.149,v+.207,w*.216,.139,.292,r?tint:paper,true);
      }else if(kind==='주방용품') {
        if((i+j)%3===1){
          for(let n=0;n<4;n++)cyl(x,a+n*.038,v+.193,.129,.049,n===3?tint:paper,11);
        }else{
          cyl(x,a,v+.196,.129,.132,tint,10);
          cyl(x,a+.133,v+.196,.137,.031,steel,10);
          cyl(x,a+.166,v+.196,.036,.046,dark,7);
          for(const k of [-1,1])B(x+k*.146,a+.1,v+.197,.055,.022,.048,dark,trim);
        }
      }else{
        cyl(x,a,v+.227,.113,.112,paper,11);
        half(F,x,a+.093,v+.227,.113,.112,.113,tint);
        cyl(x,a+.159,v+.227,.051,.1,tint,9);
        cyl(x,a+.25,v+.227,.064,.023,tint,9);
      }
      B(x,h-.041,v+.392,.173,.083,.017,paper,trim);
      B(x,h-.013,v+.403,.088,.015,.009,ironLabel,trim);
    }
  }
  B(u,y+2.177,v,w+.035,.119,.829,wood,trim);
  contact(F,u,y+.014,v,w+.749,1.445);
}
const ironLabel=0x524e4a;
function sofa(F,u,y,v,tint,w=2.177) {
  const {B}=F;
  B(u,y+.163,v,w,.281,.917,woven(tint));
  B(u,y+.414,v-.367,w,.49,.231,woven(tint),trim);
  for(const k of [-1,1]){
    B(u+k*(w*.5-.092),y+.278,v,.211,.414,.876,woven(tint),trim);
    folded(F,u+k*w*.206,y+.408,v+.118,w*.402,.139,.623,tint);
    folded(F,u+k*w*.214,y+.578,v-.101,w*.367,.27,.192,paper);
    for(const j of [-1,1])B(u+k*(w*.5-.177),y+.021,v+j*.348,.079,.157,.086,wood,trim);
  }
  contact(F,u,y+.021,v,w+.919,1.623);
}

// Products displayed on the furniture, including ceramic planters with
// folded leaves and paper prints behind a mat and stained timber frame.
function fern(F,u,y,v,h,light=false) {
  const {cyl}=F;
  const soil=0x5d4435,ceramic=light?0xe4d9be:0x48524e;
  const pot=h*.306;
  cyl(u,y,v,h*.121,pot,ceramic,12);
  cyl(u,y+pot*.936,v,h*.134,h*.036,ceramic,12);
  cyl(u,y+pot+h*.011,v,h*.116,h*.016,soil,12);
  cyl(u,y+pot,v,h*.019,h*.307,0x72694a,7);
  for(let j=0;j<16;j++){
    const a=j*2.399,ratio=j/15,vis=1-ratio*.61;
    const radius=(.264-.116*ratio)*h;
    const x=Math.cos(a),z=Math.sin(a),width=.072*h*vis;
    const pt=(d,l,w)=>[u+x*d*radius-z*w*width,y+h*(.362+ratio*.284+l),v+z*d*radius+x*w*width];
    const base=pt(.014,0,0),tip=pt(1,.057+ratio*.271,0);
    const ridge=pt(.514,.191+ratio*.084,0);
    for(const s of [-1,1]){
      const edge=pt(.461,.125+ratio*.106,s);
      const tone=[0x456449,0x829357,0x5e793f,0x355344][(j+(s===1?1:0))%4];
      const n=[x*.38-z*s,.69,z*.38+x*s],a=[base,edge,tip,ridge];
      wedge(F,tone,a,n);wedge(F,0x496442,a,[ -n[0],-n[1],-n[2]]);
    }
  }
}
function print(F,u,y,v,width,index) {
  const h=width*1.43,w=width*.799,t=h*.833;
  F.B(u,y,v,width,h,.079,0x533e31,trim);
  F.B(u,y+.047,v+.05,width-.088,h-.088,.051,0xefe6d8,trim);
  const a=(index+.024)*.25,b=a+.238,t0=y+h*.5;
  const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,q])=>{
    const [px,pz]=F.P(u+x*w*.5,v+.076);
    return [px,t0+q*t*.5,pz];
  });
  F.K.quad('nc-print-sets',points,[Math.sin(F.angle),0,Math.cos(F.angle)],
    [[a,.013],[b,.013],[b,.987],[a,.987]]);
}
function notebook(F,u,y,v,color) {
  F.B(u,y,v,.292,.027,.389,color,trim);
  F.B(u+.008,y+.026,v,.272,.017,.378,paper,trim);
  F.B(u-.121,y+.039,v,.018,.014,.313,brass,trim);
  for(let i=0;i<5;i++)F.B(u+.012,y+.043,v-.117+i*.031,.183,.003,.006,steel,trim);
}
function homeWall(F,b,y) {
  const {B,cyl}=F,{depth:d,bayWidth:w,label,side,i}=b;
  const v=-d+.277,bedroom=label==='침구류',gallery=label==='갤러리 가구';
  const colour=colours[2][i+side];
  // Existing beds and picnic items have a dedicated wall already.
  if(b.kidsRoom||b.provence||b.picnic)return;
  B(0,y+.022,v,6.421,2.913,.13,bedroom?0xab9f8b:oak,trim);
  B(0,y+2.673,v+.196,6.507,.143,.473,wood,trim);
  B(0,y+2.654,v+.344,6.379,.031,.066,warm,trim);
  B(0,y+.242,v+.187,6.438,.373,.332,wood,trim);
  for(let j=-2;j<=2;j++){
    const u=j*1.189;
    if(bedroom&&Math.abs(j)<2){
      B(u,y+.607,v+.155,1.162,1.879,.093,woven(colours[2][j+3]),trim);
      for(const s of [-1,1])B(u+s*.481,y+.732,v+.206,.008,1.594,.013,paper,trim);
      B(u,y+.997,v+.218,1.138,.062,.025,paper,trim);
      B(u,y+1.077,v+.218,1.138,.022,.024,paper,trim);
    }else if(gallery||bedroom)print(F,u,y+.871,v+.111,.956,(j+2)%4);
    else{
      for(let r=0;r<3;r++){
        const h=y+.733+r*.582;
        B(u,h,v+.247,1.17,.048,.393,bleached,trim);
        if(r===1&&j%2===0)fern(F,u,h+.057,v+.261,.476,true);
        else for(let k=-1;k<=1;k++){
          const tint=colours[2][(j+k+7+r)%7];
          B(u+k*.307,h+.057,v+.25,.277,.253,.232,tint,trim);
          B(u+k*.307,h+.131,v+.375,.177,.071,.023,paper,trim);
          B(u+k*.307,h+.299,v+.25,.279,.031,.231,brass,trim);
        }
      }
    }
  }
  if(!gallery)return;
  // A console, books and one live plant under the grouped pictures.
  B(0,y+.046,v+.569,3.256,.594,.533,wood);
  B(0,y+.61,v+.569,3.329,.076,.561,bleached,trim);
  for(let k=-1;k<=1;k++){
    B(k*1.073,y+.13,v+.851,1.043,.403,.031,oak,trim);
    B(k*1.073,y+.321,v+.881,.216,.032,.037,brass,trim);
    B(-.311,y+.693+(k+1)*.0769,v+.562,.562,.073,.31,colours[2][k+1],trim);
  }
  fern(F,1.247,y+.686,v+.569,.814,true);
  for(const s of [-1,1]){
    const u=w*.263*s;
    F.K.hpoly({tex:'nc-woven',color:s<0?0xb19f91:0x968577},F.Q(u-2.113,-d*.621-.387,u+2.113,-d*.621+2.115),y+.011,true);
    for(let j=-1;j<=1;j++)print(F,u+j*1.382,y+.743,v-.019,1.127,(j+i+side+3)%4);
    fern(F,u+s*1.946,y+.011,-d*.776,1.947,s===1);
    notebook(F,u-.279,y+.483,-d*.621+1.523,colour);
  }
  cyl(-1.176,y+.687,v+.563,.084,.227,brass,12);
}


function modernHouse(F,b,y) {
  homeWall(F,b,y);
  const {B,person}=F,{bayWidth:w,label,depth:d,i,side}=b;
  const shade=colours[2][i+side];
  if(label==='침구류'){
    for(const k of [-1,1])bedWing(F,k*w*.263,y,-d*.601,k>0?1:0);
    shelfStack(F,-w*.354,y,-1.272,3.207,label,i+1);
    shelfStack(F,w*.354,y,-1.272,3.207,label,i+2);
    B(0,y+.041,-d*.396,2.726,.513,1.282,wood);
    for(let n=-1;n<=1;n++)for(let t=0;t<2;t++)
      folded(F,n*.825,y+.556+t*.177,-d*.396,.793,.186,.918,colours[2][n+t+3],true);
  }else if(label==='갤러리 가구'){
    for(const side of [-1,1]) {
      const x=side*w*.263,z=-d*.621;
      sofa(F,x,y,z,side>0?0xb4977e:0x647673,3.393);
      B(x,y+.379,z+1.491,1.566,.092,.716,oak);
      for(const k of [-1,1])for(const j of [-1,1])B(x+k*.689,y,z+1.491+j*.276,.04,.396,.051,wood,trim);
      B(x+.207,y+.472,z+1.494,.284,.029,.311,shade,trim);
      for(const k of [-1,1]){
        const a=x+k*2.196;
        B(a,y+.011,z,.61,.611,.621,oak);
        domeLamp(F,a,y+.624,z,shade);
      }
    }
  }else{
    // Widths chosen to stay outside the existing cat ceramics, Provence
    // service, children's bedding and picnic blankets.
    for(const s of [-1,1]){
      const a=w*.294*s;
      shelfStack(F,a,y,-d*.262,3.162,label,i+(s>0?1:0));
      if(b.kidsRoom){
        bed(F,a,y,-d*.654,s>0?0xacb8aa:0xdbb594,true);
      }else if(!b.provence||s<0){
        if(s<0||b.picnic)shelfStack(F,a,y,-d*.63,3.056,label,i+3);
      }
    }
  }
  for(const s of [-1,1]){
    const a=w*.383*s;
    hanging(F,a,y+2.481,-d*.424,0xa88b5b,y+3.552,.228);
    if(label==='홈데코'||label==='갤러리 가구'){
      const z=-d*.144;
      B(a,y+.014,z,1.192,.847,.868,bleached);
      domeLamp(F,a,y+.864,z,shade);
    }
  }
  person(w*.132,y+.004,-d*.432,{rotY:F.angle+1.287,h:1.688,browse:true});
  person(-w*.142,y+.006,-d*.341,{rotY:F.angle-1.314,h:1.615,browse:true});
}

function caliClub(F,b,y){
  const {B,cyl,person,K,Q}=F,{bayWidth:w,depth:d}=b;
  const navy=0x171733,sky={tex:'emit',color:0x74ceff},pink={tex:'emit',color:0xe774df},blue=0x303c81;
  // No new enterable storey is implied by the climbing and jumping area.
  // It is behind a waist-high ledge and a net, visible from reception.
  K.hpoly({tex:'nc-woven',color:0x3e3567},Q(-w*.481,-d+.109,w*.481,-.079),y+.009,true);
  B(0,y+.012,-d+.192,w-.791,3.451,.231,navy,trim);
  B(0,y+.023,-d+1.387,w-.454,.164,2.428,blue);
  for(let n=0;n<3;n++){
    const u=-6.739+2.238*n;
    B(u,y+.224,-d+.491,1.829,2.571,.344,0x242445);
    for(let j=0;j<9;j++)B(u,y+.428+.221*j,-d+.685,1.234-.073*(j%3),.086,.063,
      (n+j)%4===0?sky:0x964968,trim);
    B(u,y+.253,-d+1.626,1.923,.121,1.772,woven(n%2?0x9b4d87:0x5289c0),trim);
    for(const s of [-1,1])B(u+s*.893,y+.361,-d+1.679,.05,.029,1.461,white,trim);
  }
  const hoop=w*.244,back=-d+.621;
  B(hoop,y+.132,back-.121,4.373,2.963,.141,0x202039);
  counterSign(F,'슈팅존',hoop,y+2.748,back+.004,1.438,.286,{fg:'#ffadf2'});
  for(let j=-4;j<=4;j++)for(let k=0;k<5;k++){
    const tint=(j+k+4)%3===1?pink:sky;
    const a=hoop+j*.367,h=y+.624+k*.379;
    B(a,h,back,.236,.251,.091,0x613076,trim);
    B(a,h+.023,back+.057,.193,.194,.044,tint,trim);
  }
  for(const n of [-1,1]){
    const u=n*w*.339;
    B(u,y+.025,-4.494,3.93,.846,.183,0x453360);
    B(u,y+.807,-4.494,3.941,.108,.219,blue,trim);
    B(u,y+.906,-4.494,3.833,1.936,.029,'nc-net',trim);
    for(const s of [-1,1]){
      cyl(u+s*1.909,y+.081,-4.494,.074,2.89,blue,8);
      B(u+s*1.927,y+1.363,-4.445,.043,.717,.055,pink,trim);
    }
    B(u,y+2.848,-4.494,3.906,.094,.091,sky,trim);
  }
  const desk=-2.783;
  // Recessed boot cubbies with wristband trays, flanking the entrance.
  for(const s of [-1,1]){
    const a=s*4.273;
    B(a,y+.053,-3.454,1.223,1.142,.627,0x312c4c);
    B(a,y+.135,-3.122,1.057,.981,.059,0x514879,trim);
    for(const k of [-1,0,1]){
      B(a+k*.346,y+.229,-3.079,.035,.875,.086,0x251f4d,trim);
      for(const j of [0,1,2]){
        const h=y+.328+j*.289;
        B(a+k*.344,h,-3.064,.294,.206,.022,k===0?0x8d4f8c:0x394b82,trim);
        B(a+k*.344,h+.119,-3.044,.067,.026,.023,j===0?sky:pink,trim);
      }
    }
    B(a,y+1.189,-3.456,1.277,.053,.673,sky,trim);
    for(let k=-2;k<=2;k++)cyl(a+k*.156,y+1.248,-3.467,.053,.092,k%2?pink:sky,8);
    for(let k=0;k<5;k++){
      B(a-s*.463,y+.012,-1.05-k*.333,.453,.012,.055,k%2?pink:sky,trim);
    }
    const x=s*2.695;
    B(x,y+.038,desk-.267,.113,2.755,.187,blue,trim);
    B(x,y+.245,desk-.16,.049,2.405,.046,s<0?sky:pink,trim);
    B(x+s*.336,y+.857,desk-.245,.773,.226,.097,blue,trim);
  }
  contact(F,0,y+.013,desk,5.223,1.79);
  plainDesk(F,0,y,desk,4.278,blue,false);
  for(let j=-2;j<=2;j++)B(j*.919,y+.142,desk+.419,.036,.573,.044,sky,trim);
  for(const s of [-1,1])register(F,s*1.272,y+.938,desk+.123);
  for(let n=-2;n<=2;n++){
    const x=n*1.111,v=desk+.189,h=y+2.348+Math.sin(n*1.642)*.171;
    const tint=n%2?pink:sky;
    for(const k of [-1,1]){
      B(x+k*.369,h-.397,v,.038,.797,.056,tint,trim);
      B(x,h+k*.389,v,.783,.035,.057,tint,trim);
    }
    B(x,h+.386,v,.025,y+3.579-h-.386,.025,0x414868,trim);
  }
  B(0,y+.198,desk+.438,1.618,.412,.062,0x292440,trim);
  counterSign(F,'접수',0,y+.421,desk+.481,.768,.224,{fg:'#c6faff'});
  counterSign(F,'CALI CLUB',0,y+1.552,-d+.355,2.549,.352,{fg:'#ff9cda'});
  person(.893,y+.015,desk-1.082,{rotY:F.angle-.171,h:1.726,shirt:0x3d4288,pants:dark});
  person(-1.132,y+.019,desk+.964,{rotY:F.angle+Math.PI+.212,h:1.657,browse:true});
  for(const s of [-1,1])sofa(F,s*w*.334,y,-1.797,0x5a637a,2.733);
}

function nursery(F,b,y) {
  const {B,cyl,person}=F,{depth:d,bayWidth:w}=b;
  for(const s of [-1,1]){
    const x=s*w*.263;
    shelfStack(F,x,y,-d*.697,3.641,'키즈',s+1);
    const a=x+s*.851,v=-d*.391;
    B(a,y+.276,v,1.584,.131,.934,oak);
    folded(F,a,y+.406,v,1.37,.123,.824,s<0?0xe3cfa2:0xb8c5ac);
    for(const k of [-1,1]) {
      const u=a+.714*k;
      B(u,y+.127,v,.124,.759,.937,oak,trim);
      B(a,y+.828,v+k*.406,1.499,.067,.068,wood,trim);
      for(let j=-5;j<=5;j++)B(a+j*.126,y+.332,v+k*.412,.035,.52,.041,oak,trim);
      for(const q of [-1,1])cyl(u,y+.021,v+.366*q,.048,.126,steel,8);
    }
    const h=y+2.657;
    B(a,h,v,.527,.064,.477,oak,trim);
    for(let k=0;k<4;k++){
      const u=a+Math.sin(k*1.571)*.201,z=v+Math.cos(k*1.571)*.201;
      cyl(u,h-.394,z,.005,.428,paper,6);
      half(F,u,h-.411,z,.062,.094,.062,colours[2][k],8);
    }
    cyl(a,h+.06,v,.012,.866,wood,6);
    B(x,y+.148,-d+.563,4.548,2.638,.34,0x996c51,trim);
    B(x,y+.163,-d+.741,4.242,2.367,.047,paper,trim);
  }
  plainDesk(F,0,y,-d*.708,3.011,0x93725b);
  register(F,.673,y+.942,-d*.616);
  topRail(F,0,y,-d*.292,14,2,brass);
  for(const s of [-1,1]){
    const a=s*w*.291,v=-d*.389;
    contact(F,a,y+.016,v,2.493,1.438);
    print(F,s*1.772,y+1.003,-d+.233,1.144,s>0?2:1);
    const r=s*w*.397;
    F.B(r,y+.054,v,.734,.556,.761,oak);
    F.B(r,y+.601,v,.801,.078,.797,paper,trim);
    for(let i=0;i<4;i++){
      F.B(r,y+.681+i*.077,v,.549-.024*i,.079,.59,woven(colours[2][i+1]),trim);
      F.B(r+.093,y+.698+i*.077,v+.313,.093,.036,.022,paper,trim);
    }
    for(let j=-1;j<=1;j++)print(F,s*w*.291+j*1.042,y+.673,-d+.769,.891,(j+2+(s>0?1:0))%4);
    hanging(F,r,y+1.852,v,0xd8b793,y+3.567,.283);
  }
  contact(F,0,y+.021,-d*.292,3.201,1.071);
  fern(F,-1.039,y+.96,-d*.662,.646,true);
  person(-1.968,y,-d*.293,{rotY:F.angle+.894,h:1.622,browse:true});
}
function customerDesk(F,b,y,bank) {
  const {B,cyl,person}=F,{depth:d,bayWidth:w,label}=b;
  const surface=bank?0x3378a4:0x50635e,accent=bank?0x82b4ce:0xc3a675;
  const caption=bank?'우리은행':'문화센터',counter=-d*.694;
  B(0,y+.034,-d+.22,w-.52,3.441,.213,paper,trim);
  B(0,y+.123,-d+.362,w-.723,2.961,.093,bank?0xf0f2f2:oak,trim);
  B(0,y+.479,-d+.421,9.74,2.277,.079,surface,trim);
  counterSign(F,caption,0,y+2.22,-d+.487,3.117,.427);
  for(let i=-2;i<=2;i++){
    const a=i*2.311;
    plainDesk(F,a,y,counter,2.287,surface,!bank);
    register(F,a+.031,y+.942,counter-.064);
    notebook(F,a+.716,y+.944,counter+.137,bank?0x305782:0xa06b5a);
    if(i===-1||i===2)fern(F,a-.689,y+.96,counter+.046,.476,true);
    const customer=counter+.874;
    if(bank&&i!==1){
      cyl(a,y+.046,customer,.033,.351,steel,8);
      cyl(a,y+.031,customer,.211,.066,steel,10);
      B(a,y+.381,customer,.557,.117,.466,woven(0x516476));
      B(a,y+.437,customer+.178,.557,.438,.078,woven(0x456071),trim);
      for(const k of [-1,1])B(a+k*.203,y+.431,customer+.223,.026,.355,.027,steel,trim);
      if(i===-2)person(a,y+.037,customer,{sit:true,h:1.676,rotY:F.angle+Math.PI,shirt:0x89654e});
    }
    if(bank){
      B(a,y+.938,counter+.308,2.289,.711,.021,'glass',trim);
      B(a,y+1.647,counter+.317,2.297,.053,.031,steel,trim);
      B(a,y+1.194,counter+.332,.258,.084,.016,surface,trim);
      B(a,y+.097,counter+.411,2.033,.105,.022,accent,trim);
      B(a,y+.853,counter+.416,2.326,.047,.036,accent,trim);
      B(a,y+.951,counter+.316,.042,.114,.029,steel,trim);
      B(a-1.098,y+.929,counter,.054,1.182,.772,accent,trim);
    }
    B(a,y+2.364,counter,.591,.414,.135,surface,trim);
    B(a,y+2.757,counter,.033,.825,.029,steel,trim);
    counterSign(F,bank?String(i+3):['강좌','회원','접수','상담','안내'][i+2],a,y+2.563,counter+.091,.511,.213);
    if(i!==-1) person(a,y,counter-.962,{rotY:F.angle,h:1.597+(i+2)*.042,shirt:bank?0x425873:0x48635d,outfit:'suit'});
  }
  contact(F,0,y+.019,counter,12.744,1.813);
  for(const s of [-1,1]){
    const a=s*w*.224,z=-d*.315;
    const p=s*w*.323;
    B(p,y+.025,-d+.827,1.253,.691,.913,oak);
    fern(F,p,y+.716,-d+.827,1.863,true);
    print(F,p,y+1.136,-d+.404,1.17,s<0?1:3);
    if(bank){
      const x=a-s*1.412;
      B(x,y+.018,z,1.316,.903,.789,0xdbdcda);
      B(x,y+.882,z,1.365,.106,.819,surface,trim);
      B(x,y+1.014,z-.303,1.114,.417,.095,accent,trim);
      B(x,y+1.224,z-.263,.821,.139,.044,surface,trim);
      counterSign(F,'서류 작성',x,y+1.289,z-.226,.689,.084);
      notebook(F,x-.292,y+.989,z+.044,0xc3a975);
      notebook(F,x+.176,y+.989,z+.044,accent);
    }
    if(bank){
      for(const k of [-1,1]){
        const v=z+k*.783;
        for(let j=-1;j<=1;j++){
          const x=a+j*.688;
          B(x,y+.388,v,.621,.077,.441,woven(0x708796));
          B(x,y+.417,v+.195,.606,.429,.061,woven(0x708796),trim);
          B(x,y+.831,v+.191,.585,.067,.083,woven(0x55728c),trim);
          for(const n of [-1,1]){
            B(x+n*.241,y+.407,v+.242,.027,.402,.031,steel,trim);
            B(x+n*.302,y+.444,v-.107,.027,.159,.037,steel,trim);
            B(x+n*.302,y+.593,v+.018,.046,.043,.338,0x363f43,trim);
          }
          for(const d of [-1,1])B(x+d*.237,y+.01,v,.044,.414,.055,steel,trim);
        }
        if(k===1)person(a+s*.688,y+.012,v,{sit:true,h:1.677,rotY:F.angle+Math.PI});
      }
      contact(F,a,y+.013,z,2.489,2.516);
      B(a+s*2.809,y+.014,z,.748,1.121,.649,surface);
      B(a+s*2.809,y+.937,z+.332,.487,.108,.037,0x283234,trim);
      B(a+s*2.809,y+.968,z+.353,.211,.044,.023,paper,trim);
      B(a+s*2.809,y+1.108,z,.719,.484,.271,steel,trim);
      B(a+s*2.809,y+1.177,z+.144,.586,.345,.029,paper,trim);
      counterSign(F,'번호표',a+s*2.809,y+1.341,z+.171,.413,.146,{fg:'#2c414c'});
    }else{
      B(a,y+.681,z,3.459,.092,.813,oak);
      for(const k of [-1,1])for(const d of [-1,1])B(a+k*1.491,y+.011,z+d*.261,.051,.719,.053,dark,trim);
      for(let j=-2;j<=2;j++){
        const x=a+j*.635;
        for(const k of [-1,1]){
          cyl(x,y+.032,z+k*.746,.049,.376,steel,8);
          cyl(x,y+.412,z+k*.746,.236,.081,oak,10);
        }
        B(x,y+.773,z-.076,.264,.026,.349,colours[2][j+2],trim);
        B(x,y+.792,z-.07,.217,.017,.297,paper,trim);
      }
    }
    const x=s*w*.413;
    B(x,y+.034,-d*.617,2.106,2.237,.292,wood);
    for(let r=0;r<4;r++){
      const h=y+.369+r*.429;
      B(x,h,-d*.617+.251,1.942,.044,.241,accent,trim);
      for(let j=-3;j<=3;j++){
        const z=-d*.617+.244,u=x+.254*j;
        B(u,h+.046,z,.189,.334,.049,paper,trim);
        B(u,h+.212,z+.031,.167,.137,.022,colours[2][j+3],trim);
      }
    }
  }
  person(2.366,y,counter+.944,{h:1.639,rotY:F.angle+Math.PI,browse:true});
}

function lounge(F,b,y){
  const {B,person,K,Q}=F,{depth:d,bayWidth:w}=b;
  K.hpoly('nc-carpet',Q(-w*.483,-d+.131,w*.483,-.242),y+.007,true);
  B(0,y+.025,-d+.318,w-.451,3.462,.428,wood,trim);
  B(0,y+.515,-d+.574,10.495,2.282,.173,0x43534d,trim);
  counterSign(F,'LOUNGE · E',0,y+2.04,-d+.683,4.414,.457,{font:serif,fg:'#f5d4a3'});
  for(let i=-2;i<=2;i++)hanging(F,i*1.644,y+2.546,-d*.761,0x63645b,y+3.572,.192);
  plainDesk(F,0,y,-d*.668,6.24,0x315648);
  register(F,1.644,y+.938,-d*.686);
  notebook(F,.133,y+.941,-d*.651,0x745146);
  fern(F,-2.162,y+.934,-d*.674,.938,true);
  contact(F,0,y+.013,-d*.668,7.067,1.973);
  person(-.647,y+.015,-d*.529,{h:1.684,rotY:F.angle+Math.PI-.075,shirt:0x8c7b68,browse:true});
  person(.671,y,-d*.797,{h:1.689,rotY:F.angle,outfit:'suit',shirt:0x435652});
  for(const s of [-1,1]){
    const a=s*w*.249;
    const x=s*4.446;
    fern(F,x,y+.018,-d*.693,2.05,true);
    const v=-d*.393;
    B(x,y+.017,v,.868,.889,.766,wood);
    B(x,y+.892,v,.887,.075,.798,bleached,trim);
    domeLamp(F,x,y+.967,v,0xd5bc93);
    contact(F,x,y+.018,v,1.468,1.487);
    for(let j=0;j<2;j++){
      const u=a+j*s*4.623;
      sofa(F,u,y,-4.656,j?0x857872:0x456356,3.18);
      contact(F,u,y+.012,-4.656,3.703,1.76);
      if(j===1)person(u+s*.485,y+.015,-4.558,{h:1.71,sit:true,rotY:F.angle+s*.136});
      B(u,y+.404,-3.103,1.606,.093,.736,bleached);
      B(u,y+.011,-3.103,.249,.407,.251,brass,trim);
      cup(F,u+.377,y+.499,-3.123,true);
      B(u-.32,y+.497,-3.104,.277,.031,.379,paper,trim);
      hanging(F,u,y+2.235,-3.474,0xa69571,y+3.572,.192);
    }
    for(let j=0;j<13;j++)B(s*(4.307+j*.731),y+.08,-d+.729,.057,3.44,.164,brass,trim);
    B(a,y+.052,-1.326,4.835,.381,.793,wood);
    for(let j=0;j<5;j++)folded(F,a+(j-2)*.931,y+.426,-1.326,.921,.169,.788,0xa78c75);
    person(a,y+.117,-1.326,{h:1.627,sit:true,rotY:F.angle+Math.PI});
  }
}

// Complete the side rooms around the measured restaurant fronts. Leave the
// central 8.16 m of Yucheon and 9.44 m of the hotpot counter untouched. At
// Ashley the salad island occupies x=-6.4, d=3.1. The old generic dining
// table clipped that island and the customer stood inside a chair.
function restaurant(F,b,y){
  const {B,cyl,person}=F,{bayWidth:w,depth:d,ashley,hotpot,yucheon}=b;
  const paint=yucheon?0x385754:hotpot?0x3a3330:0x394b44;
  const veneer={tex:'wood',color:yucheon?0x846652:hotpot?0x714532:0x9c7b54};
  const cap=yucheon?0xbfb19b:hotpot?0x9a704e:brass;
  const padded=yucheon?0x756658:hotpot?0x765349:0x687665;
  const ceiling=y+(ashley?3.355:3.517);
  for(const side of [-1,1]){
    const inner=yucheon?4.027:ashley?3.292:3.934;
    const length=w*.5-inner-.102,center=(inner+length*.5)*side;
    const edge=w*.5*side;
    // Room perimeter. All external counters, tiling and original artwork
    // remain handled by their existing GLB visibility callbacks.
    if(!ashley){
      B(center,ceiling,-d*.5,length,.114,d-.091,yucheon?0xe9e0d3:0xc8b8a2,trim);
      for(const row of [-1,0,1]){
        const z=-d*(.47+row*.302);
        B(center,ceiling-.069,z,length-.041,.081,.124,paint,trim);
        B(center,ceiling-.081,z,length-.118,.022,.081,warm,trim);
      }
      B(center,y+.039,-d+.072,length,3.481,.146,yucheon?0xe6dac4:0x55443b,trim);
      B(center,y+.044,-d+.163,length,1.251,.119,veneer,trim);
      B(center,y+1.286,-d+.19,length,.051,.093,cap,trim);
      for(let k=-1;k<=1;k++){
        const a=center+k*length*.281;
        print(F,a,y+1.489,-d+.171,1.209,(k+3+(side>0?1:0))%4);
      }
    }
    B(edge-side*.136,y+.041,-d*.51,.138,3.342,d-.244,veneer,trim);
    B(edge-side*.223,y+1.111,-d*.51,.079,.041,d-.366,cap,trim);
    B(edge-side*.212,y+2.779,-d*.51,.094,.074,d-.366,cap,trim);
    for(let j=0;j<8;j++){
      const z=-.714-j*.971;
      B(edge-side*.232,y+1.108,z,.089,1.731,.058,cap,trim);
      if(j%2===0){
        B(edge-side*.341,y+1.929,z,.263,.037,.216,paint,trim);
        cyl(edge-side*.384,y+1.939,z,.112,.371,warm,9);
        for(const h of [1.911,2.317])cyl(edge-side*.384,y+h,z,.137,.037,cap,9);
      }
    }
    // Low timber screens separate the shopping corridor from the booths.
    const width=length*.616,u=side*(inner+.75+width*.5);
    B(u,y+.018,-.352,width,.168,.48,veneer);
    B(u,y+.196,-.352,width+.079,.569,.419,paint,trim);
    B(u,y+.757,-.352,width+.095,.059,.438,cap,trim);
    for(const k of [-1,1]){
      const x=u+k*(width*.5-.584);
      for(let i=-3;i<=3;i++)B(x+i*.141,y+.815,-.34,.057,2.251,.111,veneer,trim);
    }
    B(u,y+.839,-.352,width-2.199,.786,.086,'glass',trim);
    B(u,y+1.621,-.352,width-2.007,.049,.126,cap,trim);
    B(u,y+.854,-.296,2.425,.379,.092,paint,trim);
    counterSign(F,b.label,u,y+1.052,-.237,2.061,.219,{fg:'#eee6ca',font:serif});
    for(const k of [-1,1])for(let i=0;i<3;i++)fern(F,u+k*(1.384+i*.401),y+.817,-.214,.278+(i%2)*.079,true);
    // Accommodate the rear Ashley brand wall and dessert prep. Elsewhere
    // each banquette has upholstered back pads and an inset toe kick.
    if(!ashley){
      const n=Math.floor(length/1.49),unit=(length-1.142)/n;
      B(center,y+.058,-d+.541,length-1.123,.398,.556,veneer);
      for(let k=0;k<n;k++){
        const a=center+(k-(n-1)*.5)*unit;
        folded(F,a,y+.429,-d+.574,unit-.023,.073,.674,padded);
        B(a,y+.508,-d+.287,unit-.035,.562,.099,woven(padded),trim);
        B(a,y+1.059,-d+.287,unit-.028,.034,.112,cap,trim);
        if(k%2===0)hanging(F,a,y+2.234,-d+1.148,cap,ceiling,.173);
      }
    }
  }
  if(hotpot){
    B(0,ceiling,-d*.5,7.947,.105,d-.097,0xc5b9a5,trim);
    B(0,y+.042,-d+.063,8.012,3.387,.146,veneer,trim);
    B(0,y+.593,-d+.157,5.126,2.347,.118,paint,trim);
    counterSign(F,'옥소반',0,y+1.966,-d+.232,2.833,.788,{fg:'#fff2d4',font:serif});
    for(const s of [-1,1])for(let k=0;k<9;k++)B(s*(1.813+k*.21),y+.152,-d+.239,.081,2.992,.073,cap,trim);
  }
  const seats=ashley?[[-11.246,2.937],[-11.246,6.101],[-7.874,6.248],[5.263,6.128],[8.724,3.007],[8.724,6.083],[11.721,3.082],[11.721,6.13]]:
    [-1,1].flatMap(s=>[6.12,9.273,12.192,...(yucheon?[14.637]:[])].flatMap(x=>[[x*s,2.775],[x*s,5.907]]));
  for(const [i,[u,distance]]of seats.entries()){
    const table=y+(ashley?.019:0);
    diningTable(F,u,table,-distance,(i+(hotpot?1:2))%3===0,ashley?1:yucheon?4:2);
    if(i%2===0||ashley)hanging(F,u,y+2.109,-distance,paint,ceiling,.221);
  }
  person(ashley?-9.702:5.303,y+.017,ashley?-4.011:-4.071,
    {outfit:'shirt',shirt:0xede6d4,pants:0x33332d,h:1.681,rotY:F.angle+(yucheon?.636:-.491)});
}

// Return true when a complete fitted room takes the place of the generic
// furniture. Existing imported beds, picnic, cookware and tableware stay
// registered in the main module with their original visibility callbacks.
export function specialty(F,b,hall,floor) {
  if(hall!==1)return false;
  const y=floor.y+.034;
  if(b.ashley||b.yucheon||b.hotpot){restaurant(F,b,y);return true;}
  if(b.label==='우리은행'){customerDesk(F,b,y,true);return true;}
  if(b.label==='문화센터'){customerDesk(F,b,y,false);return true;}
  if(b.label==='LOUNGE·E'){lounge(F,b,y);return true;}
  if(b.label==='캘리클럽'){caliClub(F,b,y);return true;}
  if(b.label==='해피랜드 하우스'){nursery(F,b,y);return true;}
  if(floor.label==='4F'){modernHouse(F,b,y);return true;}
  return false;
}

// Independent fittings for the small B1 rooms, in storefront coordinates.
// The illustrations are shop-category studies, with no menu or price claims.
const ink=0x293335,cream=0xede6d8,brass=0xa58b63,chrome={tex:'metal',color:0x9ea39e,gloss:.58};
const linen=[0x637b82,0xc4b296,0x77524b,0x897666,0x485a68,0xb8aaa0,0x455762];
const pi=Math.PI;
function art(g,kind,index){
  const colours=['#275b55','#8b4130','#bd7c4d','#55635a','#3b5362','#85545b','#33415b'];
  const a=colours[index%7],b=colours[(index+3)%7];
  const rect=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  const disc=(x,y,w,h,col,t=0)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,t,0,2*pi);g.fill();};
  const polygon=(rows,col)=>{
    g.fillStyle=col;g.beginPath();
    for(const [x,y]of rows)g.lineTo(x,y);
    g.closePath();g.fill();
  };
  rect(0,0,256,320,'#ecdfc6');
  rect(0,0,256,51,a);rect(0,264,256,56,b);
  disc(128,162,96,96,'#c7b594');
  disc(128,160,95,95,'#f9f5e9');
  const tea=['cafe','coffee'],grain=['rice','rolls','korean','dining','deli'];
  if(tea.includes(kind)){
    if(index%2){
      disc(170,140,35,39,a);disc(170,140,25,29,'#efe4c9');
      rect(74,114,97,71,a);disc(122,178,48,18,a);
      disc(122,115,49,15,'#e3bf7d');disc(122,115,42,13,'#3d3022');
      disc(119,112,21,7,'#f7ecdd');
      disc(127,112,12,6,'#715142');
    }else{
      rect(88,99,83,113,'#be8459');rect(84,99,90,13,'#413533');
      rect(89,128,81,58,a);
      disc(130,157,20,20,'#e1ad46');
      rect(115,153,32,8,'#faf4dc');
    }
    for(let i=0;i<4;i++){
      const x=66+i*31,y=202+16*Math.sin(i);
      disc(x,y,12,8,'#4c3323',-.337);disc(x,y,2,9,'#99714d',.774);
    }
  }else if(kind==='pizza'){
    disc(128,158,77,77,'#ab6639');disc(128,158,68,68,'#af3e21');disc(128,158,65,65,'#edd397');
    for(let i=0;i<8;i++){
      const theta=i*.785,x=128+41*Math.cos(theta),y=158+41*Math.sin(theta);
      disc(x,y,14,14,'#b3362b');disc(x+3,y-15,6,12,'#38603c',theta);
    }
    for(let j=0;j<4;j++){
      const x=68*Math.cos(j*pi/4),y=68*Math.sin(j*pi/4);
      polygon([[128-x,158-y],[131+x,155+y],[128+x,158+y]],'#9a653b');
    }
  }else if(kind==='rolls'){
    for(let j=0;j<5;j++){
      const theta=(j-2)*.927,x=128+49*Math.sin(theta),y=161+48*Math.cos(theta);
      disc(x,y,30,30,'#2c352c');disc(x,y,24,24,'#faf0cc');
      rect(x-10,y-16,12,23,'#d79739');rect(x+2,y-11,14,16,'#487047');rect(x-6,y+1,18,12,'#75382c');
    }
    disc(128,122,20,18,'#b5442a');
  }else if(grain.includes(kind)){
    disc(124,160,75,72,'#574734');disc(124,160,70,65,'#e9dec3');
    for(let i=0;i<5;i++){
      const t=i*pi*.4;disc(124+35*Math.cos(t),160+34*Math.sin(t),18,27,['#a94a33','#994e2c','#de8c43','#4d7550','#b78e63'][i],t);
    }
    disc(125,159,22,21,'#f8eed6');disc(125,158,11,11,'#ebb845');
  }else if(kind==='bakery'){
    for(let i=0;i<5;i++){
      const d=Math.abs(i-2),x=127+(i-2)*25;
      disc(x,143+14*d,21,39-4*d,'#bc7333',.388*(i-2));
      disc(x-3,139+14*d,14,27-5*d,'#eda951',.388*(i-2));
    }
  }else{
    for(let i=0;i<4;i++){
      const x=78+29*i;
      rect(x,94+i*8,16,123-i*8,i%2?a:b);
      disc(x+8,94+i*8,8,16,'#ae795c',i*.27);
    }
  }
  rect(45,19,166,9,'#eee0bd');rect(77,36,102,4,'#eee0bd');
  rect(59,279,139,6,'#eee4c6');rect(95,294,66,5,'#eee4c6');
}
function wallImage(F,side,u,v,h,w,height,kind,index){
  const {P,base,angle,K}=F;
  const key='ob-still-'+kind+'-'+(index%4);
  K.texture(key,256,320,g=>art(g,kind,index%4),[w,height]);
  const c=Math.cos(angle),s=Math.sin(angle);
  const p=(a,y)=>{const [x,z]=P(u,v+a*side);return [x,base+y,z];};
  K.quad(key,[p(w/2,h),p(-w/2,h),p(-w/2,h+height),p(w/2,h+height)],
    [-side*c,0,side*s],[[0,0],[1,0],[1,1],[0,1]]);
}
export function poster(F,side,u,v,h,w,height,kind,index){
  const {B}=F;
  B(u,v,h,.079,w+.138,height+.139,F.tone);
  B(u-side*.048,v,h+.041,.019,w+.075,height+.069,cream);
  wallImage(F,side,u-side*.061,v,h+.074,w,height,kind,index);
}
export function originalPrint(F,side,u,v,j){
  wallImage(F,side,u,v,1.481,.347,.596,F.b.id==='B101'?'coffee':'bakery',j);
}
export function sideDesign(F){
  const {b,w,d,B,i,S}=F,type=b.type;
  if(d<5||type==='beauty'||type==='nail')return;
  const long=d>9,wide=w>7;
  for(const side of [-1,1]){
    const x=side*(w*.5-.13);
    if(type==='laundry'&&side===1)continue;
    if(type==='salon'){
      for(let j=0;j<3;j++)poster(F,side,x,1.644+j*1.899,1.089,.747,1.174,'styling',j);
      continue;
    }
    const h=type==='deli'?1.322:1.163;
    const space=long?d-3.153:d-2.619;
    const n=long?4:3;
    B(x,space*.5+.267,.213,.071,space,.598,side===-1?F.accent:F.lining);
    B(x-side*.037,space*.5+.267,.794,.066,space,.076,F.tone);
    if(type==='laundry'){
      S('세탁  ·  드라이클리닝  ·  수선',x-side*.051,3.16,2.438,3.94,.267,'#344f56',null,pi*.5);
    }
    for(let j=0;j<n;j++){
      const v=.47+(j+.488)*space/n;
      const u=x-side*.04,w=wide?1.167:.704,height=type==='laundry'?.813:wide?.94:.918;
      poster(F,side,u,v,h,w,height,type,(i+j+side+12)%4);
      B(u-side*.091,v,h+height+.218,.162,w*.712,.081,F.tone);
      B(u-side*.126,v,h+height+.208,.078,w*.65,.013,{tex:'emit',color:0xffefcf});
    }
  }
}

export function doorDrum(F,u,v,h,seed){
  const {K,P,angle,base,B,S}=F;
  const c=Math.cos(angle),s=Math.sin(angle);
  const n=[-c,0,s],city=seed%2?0x53646d:0x394e59;
  function q(t,r,d){
    const [x,z]=P(u-d,v+r*Math.cos(t));
    return [x,base+h+r*Math.sin(t),z];
  }
  function rim(r1,r2,z1,z2,m){
    for(let j=0;j<14;j++){
      const a=j*2*pi/14,b=(j+1)*2*pi/14;
      K.quad(m,[q(a,r1,z1),q(b,r1,z1),q(b,r2,z2),q(a,r2,z2)],n);
    }
  }
  rim(.256,.244,0,.021,ink);
  rim(.244,.211,.021,.049,chrome);
  rim(.211,.178,.049,.041,0x454f50);
  rim(.179,.144,.041,.033,0x243642);
  rim(.145,.001,.033,.031,city);
  for(let j=0;j<5;j++){
    const a=(j+1)*pi/16,b=(j+2)*pi/16;
    K.quad(0x93a4a3,[q(a,.101,.035),q(b,.101,.035),q(b,.124,.035),q(a,.124,.035)],n);
  }
  B(u-.028,v+.229,h-.074,.071,.075,.152,ink);
  B(u-.034,v-.056,h+.254,.041,.535,.055,0x506164);
  S(String(seed+1).padStart(2,'0'),u-.067,v-.041,h+.283,.089,.042,'#c4f2dc',null,-pi/2);
}

export function garment(F,u,v,h,m){
  const {P,K,base,B,T,angle}=F;
  const c=Math.cos(angle),s=Math.sin(angle),dye=linen[m%linen.length];
  const p=(x,y,z)=>{const [a,b]=P(u+x,v+z);return [a,y+base,b];};
  const radii=[[h,.074,.187],[h+.074,.056,.174],[1.744,.067,.167],
               [2.021,.076,.209],[2.163,.067,.197],[2.256,.039,.06]];
  for(let i=1;i<radii.length;i++){
    const [lo,x0,y0]=radii[i-1],[hi,x1,y1]=radii[i];
    for(let j=0;j<6;j++){
      const at=(a,x,y,h)=>p(Math.cos(a)*x,h,Math.sin(a)*y);
      const a=pi*j/3,b=a+pi/3,t=a+pi/6;
      const nx=Math.cos(t)*c-Math.sin(t)*s,nz=-Math.cos(t)*s-Math.sin(t)*c;
      K.quad(dye,[at(a,x0,y0,lo),at(b,x0,y0,lo),at(b,x1,y1,hi),at(a,x1,y1,hi)],[nx,.064,nz]);
    }
  }
  T(u,v,2.164,.058,.132,cream,7);
  T(u,v,2.233,.011,.164,brass,6);
  B(u,v-.191,1.925,.069,.026,.123,cream);
  B(u,v-.209,1.97,.043,.009,.018,ink);
  B(u,v-.184,h+.219,.057,.031,.361,dye);
  B(u,v-.183,h+.169,.069,.039,.053,0xb5b29d);
}

export function tray(F,u,v,h,n){
  const {B,D}=F;
  B(u,v,h,.269,.266,.087,0xe8deca);
  B(u,v,h+.084,.279,.272,.015,0xa89b84);
  B(u,v,h+.095,.245,.238,.01,0x725644);
  for(let j=0;j<3;j++){
    const x=u+(j===2?0:j===1?.053:-.053),t=v+(j===2?-.052:.035);
    D(x,t,h+.105,.048,.036,.051,[0x6e9249,0x8e5638,0xcf833f,0x7b9b53,0xb84d31][(n+j)%5],5);
  }
  B(u,v,h+.142,.277,.269,.009,'glass');
  B(u,v+.053,h+.155,.109,.063,.006,cream);
}

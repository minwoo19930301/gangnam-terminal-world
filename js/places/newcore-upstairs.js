// Public passages and storefronts in the two upper shopping halls. All
// measurements are in the local OSM building axes. Each shop is also
// handed a frame whose positive v is toward the public aisle.
import { counterSign, lightingTrack, planterSeat } from './newcore-shopfit.js';

const clear={solid:false};
const steel=0x888c8c,iron=0x292a2a,warm={tex:'emit',color:0xffe9bf};
const bright={tex:'emit',color:0xfff9ee},brass=0xb39468;
const oak='newcore-ash',walnut={tex:'wood',color:0x805534};
const plaster='newcore-plaster',pale='nc-travertine',cream=0xede9dd;
const serif='Georgia, Times New Roman, serif';

const ranges={
  '12':[[0x27689c,0xebe9e3,0x87a5a9],[0x4d3636,0xe1d3c7,0xba8166],[0x4b504c,0xe4dac9,0x9a7b51],[0x9b726e,0xf3e4db,0xc99294],
        [0x7d644d,0xefe7dc,0xc29162],[0x2c2523,0xeadfd1,0x8c5b49],[0x4b3c47,0xeddcd5,0x9b766c]],
  '13':[[0x1b1b37,0x282c4b,0x4a83b1],[0x3c4246,0xeeeae0,0x9d4139],[0x376749,0xd7d7bd,0xc8b158],[0x9c6659,0xf1e1cb,0xcc9777],
        [0x5c6186,0xdbdfdf,0xa397ab],[0xa54e44,0xf1dfca,0xd9a558],[0x844434,0xe9e0d4,0x9a7a5a]],
  '14':[[0x58473e,0xd3bfa1,0xbc9e78],[0x6b5549,0xebdebe,0xcca073],[0x58473e,0xe4d4c3,0xb89976],[0x453a32,0xf3e9d9,0xa99066],
        [0x50423a,0xd6c19f,0xa98361],[0x52443b,0xe4dacc,0xb39374],[0x564636,0xcebb9c,0xa48669]],
  '15':[[0x476464,0xe4d8c3,0x907955],[0x62513b,0xe1d1af,0xce9864],[0x9e4831,0xc3b5a2,0xc38664],
        [0x395048,0xded2be,0xb3966e],[0x72533d,0xdcccae,0xa17958]],
  '22':[[0x9c725e,0xefe2d8,0xe2ba9e],[0x4f3830,0xe6d1bd,0xa87d61],[0x286247,0xeee8d6,0x8ab087],
        [0x292927,0xe4ded6,0xb8a283],[0x4c3935,0xefe3d0,0xb28c73],[0x202c33,0xd7dbdb,0x959499]],
  '23':[[0x554740,0xeadcc6,0xb39063],[0x906965,0xecdcca,0xbb9b72],[0x473932,0xf2e8de,0xb5986b],
        [0x392c2f,0xd2c0bc,0x8f6d57],[0x4b5756,0xe5ded1,0x87928a],[0x86664c,0xe3d3bd,0xb4986d]],
  '24':[[0x3b4146,0xc2c7c9,0xa0453f],[0x283f56,0xe8e8df,0x5080b8],[0x623c37,0xe6d9c2,0xb09374],
        [0x242829,0xdadbd9,0xffffff],[0x223953,0xe2d8c5,0xae4741],[0x484a49,0xe3ddce,0xbfa074]],
  '25':[[0x3a4851,0xe3e3db,0xb8a84f],[0x43554a,0xe7dbc0,0x9b9966],[0x435058,0xe1dad0,0x7e8a8b],
        [0x242525,0xd5d3cc,0x9c9e9b],[0x364047,0xd1ceca,0x778989],[0x584939,0xe8dfcc,0xbb9364]]
};

export function upperFinish(hall,floor,side,i){
  const code=''+hall+floor[0],palette=ranges[code];
  return palette[i+(side?code==='15'?3:Math.ceil(palette.length/2):0)];
}
export function upperMaterials(K){
  // Small framed paper prints displayed with the home furnishings.
  // Four original designs share this atlas, inset to protect the edges.
  K.texture('nc-print-sets',512,192,(g,w,h)=>{
    const r=K.rand(44625);
    for(let i=0;i<4;i++){
      const ink=[['#ae5e36','#404f48','#8d9578'],['#d59657','#283e43','#698b8a'],
        ['#b06457','#755040','#a48d72'],['#76979a','#344546','#638681']][i];
      const left=i*128;
      g.fillStyle=i%2?'#e3dbca':'#f4e6cf';g.fillRect(left,0,128,h);
      g.beginPath();g.fillStyle=ink[0];g.arc(left+(i%2?37:85),50+i*8,22+i*3,0,Math.PI*2);g.fill();
      for(let j=0;j<3;j++){
        g.fillStyle=ink[j%2?1:2];
        const baseline=91+j*28;
        g.beginPath();g.moveTo(left,h);g.lineTo(left,baseline);
        for(let x=0;x<=128;x+=2){
          const y=baseline+17*Math.sin(i+j*1.417+x*.049)+6*Math.sin(.103*x+j*.742)+r()*1.46;
          g.lineTo(left+x,y);
        }
        g.lineTo(left+128,h);g.closePath();g.fill();
      }
      for(let j=0;j<580;j++){
        g.fillStyle=j%2?'rgba(22,19,11,.12)':'rgba(251,249,235,.24)';
        g.fillRect(left+1+r()*125,r()*h,1.051,1.079);
      }
    }
  },[1,1]);
  K.texture('nc-net',96,96,(g,w,h)=>{
    g.clearRect(0,0,w,h);
    g.strokeStyle='#595969';g.lineWidth=2.3;
    g.beginPath();
    for(let i=0;i<w;i+=8){
      g.moveTo(i+.5,0);g.lineTo(i+.5,h);
      g.moveTo(0,i+.5);g.lineTo(w,i+.5);
    }
    g.stroke();
  },[.417,.417],{transparent:true,doubleSide:true});
  K.texture('nc-carpet',192,192,(g,w,h)=>{
    const r=K.rand(633);
    g.fillStyle='#ebdfcb';g.fillRect(0,0,w,h);
    for(let i=0;i<h;i+=2){
      g.fillStyle='rgba(104,81,65,.133)';
      for(let j=i%4;j<w;j+=4)g.fillRect(j,i,.941+r()*2.422,.8+r()*1.2);
    }
    g.strokeStyle='rgba(249,246,233,.677)';
    g.lineWidth=3;
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++) {
      const x=i*96,y=j*96;
      g.beginPath();g.moveTo(x+48,y);
      for(const [a,b,c,d]of [[64,32,96,48],[64,64,48,96],[32,64,0,48],[32,32,48,0]])
        g.quadraticCurveTo(x+a,y+b,x+c,y+d);
      g.stroke();
    }
  },[1.373,1.373]);
}
function pinstripe(F,u,y,v,band,trim) {
  F.B(u,y+.142,v,.271,3.327,.413,band,clear);
  for(const s of [-1,1]) F.B(u+s*.084,y+.229,v+.218,.021,2.565,.037,trim,clear);
  F.B(u,y+.012,v,.307,.174,.438,iron,clear);
  F.B(u,y+2.834,v,.311,.065,.452,trim,clear);
}

export function upperRoom(F,b,hall,floor) {
  const {B,cyl,K,Q}=F;
  const {bayWidth:w,depth:d,side,i,label,kind}=b;
  const [tone,wall,edge]=upperFinish(hall,floor.label,side,i);
  const y=floor.y+.034,code=''+hall+floor.label[0],height=y+3.584;
  const special=b.yucheon||b.ashley||b.hotpot,hero=special||b.akGolf||b.adidasGolf;
  const sport=code==='24',kids=code==='13',modern=code==='14',club=label==='캘리클럽';
  if(!hero) {
    const back=club?0x171831:sport?0x313438:modern?(i%2?0x5a5148:0x47433b):i%2?oak:0xe0d9ce;
    B(0,height,-d*.5,w,.089,d+.056,back,clear);
    B(0,height-.052,-.281,w+.124,.117,.684,edge,clear);
    B(0,y+2.917,.065,w+.057,.065,.469,tone,clear);
    B(0,y+2.907,.235,w-.336,.021,.044,warm,clear);
    const beam=club?{tex:'emit',color:0x7bacff}:sport||kids?bright:warm;
    const rows=Math.max(2,Math.round(d/3.4));
    for(let k=0;k<rows;k++){
      const a=-(k+.503)*d/rows;
      if(modern||sport){
        for(let j=0;j<4;j++)B(0,height-.073,a+(j-1)*.194,w-.027,.092,.043,0x77726a,clear);
      }
      lightingTrack(F,0,height-.149,a,w-.773,Math.max(3,Math.round(w/2.143)),club?0x405b93:iron,beam);
      for(const s of [-1,1])B(w*s*.362,height-.11,a,.034,.16,.037,iron,clear);
    }
    for(const k of [-1,1]){
      B(k*w*.307,y+.034,-d+.113,w*.329,2.878,.064,modern?walnut:wall,clear);
      B(k*w*.307,y+2.843,-d+.221,w*.326,.032,.183,beam,clear);
    }
  }
  if(!special&&!b.adidasGolf){
    const fg=club?'#9ddffa':label==='우리은행'?'#ffffff':'#fff9ef';
    const caption=modern&&label==='침구류'?'MODERN HOUSE    침구류':label;
    const textWidth=Math.min(w-.589,Math.max(1.932,caption.length*(modern?.387:.509)));
    B(0,y+3.014,.202,textWidth+.959,.428,.044,tone,clear);
    counterSign(F,caption,0,y+3.247,.235,textWidth,.356,{font:modern||sport?'Arial, sans-serif':serif,fg,padding:.027});
  }
  for(const s of [-1,1]){
    const a=s*(w*.5-.253);
    pinstripe(F,a,y,.024,hero?tone:modern?walnut:tone,edge);
    if(w>10.13){
      const span=w*.192;
      B(a-s*(span*.5+.259),y+3.235,.231,span,.022,.028,edge,clear);
    }
    if(!hero&&w>12.7) {
      const z=-.732;
      // Short return reveals soften the broad 1.35 m bay divisions. All
      // run along the existing piers, leaving the front and centre open.
      B(s*(w*.5-.111),y+.023,-d*.5,.052,2.953,d-.044,club?0x231e38:modern?0xb3936f:wall,clear);
      B(a,y+.082,z,.222,2.821,1.081,tone,clear);
      B(a-s*.122,y+.336,z,.046,2.054,.772,edge,clear);
      for(let n=0;n<4;n++)B(a-s*.158,y+.643+.335*n,z,.046,.081,.693-.087*n,wall,clear);
      B(a-s*.072,y+2.788,-d*.496,.29,.064,d-.877,edge,clear);
      B(a-s*.202,y+2.776,-d*.487,.031,.019,d-.992,warm,clear);
    }
  }
  B(0,y+.002,.023,w-.387,.011,.093,edge,clear);
  if(modern)K.hpoly('nc-carpet',Q(-w*.473,-d+.15,w*.473,-.207),y+.004,true);
  if(hero)return;
  if(kids&&!club)for(const s of [-1,1]){
    for(let k=0;k<5;k++){
      const a=s*(w*.5-.866-.37*k);
      cyl(a,y+2.859,.195,.117,.121+Math.abs(k-2)*.029,k%2?tone:edge,10);
    }
  }
}
function placard(F,x,y,v,title,note,shade) {
  const {B,S}=F;
  B(x,y+2.729,v,.171,.644,2.516,shade,clear);
  B(x,y+2.707,v,.186,.037,2.472,brass,clear);
  for(const k of [-1,1]){
    B(x,y+3.36,v+k*1.018,.026,.317,.033,iron,clear);
    S([title,note],x+.099*k,y+3.047,v,2.287,.518,null,{rotY:F.angle+k*Math.PI/2});
  }
}

export function upperPassage(F,num,floor,top,ci,bays) {
  const {B,L,W,K,Q,person}=F,y=floor.y,v=W*.5,wing=L*.5,code=''+num+floor.label[0];
  const bank=ci.transfers.at(-1),a=bank.u-bank.run*.5,b=bank.u+bank.run*.5;
  const [tone,wall,edge]=ranges[code][0];
  const schemes={
    '12':['은행 · 여성 의류','상담 · 여성 패션'],'13':['유아 · 아동','캘리클럽 · 아동복'],
    '14':['모던하우스','침구 · 주방 · 수납'],'15':['문화센터','전문식당가 · 라운지'],
    '22':['컨템포러리','영캐주얼'],'23':['여성 의류','여성 패션'],
    '24':['스포츠','캐주얼'],'25':['남성 패션','골프']
  };
  const [label,info]=schemes[code];
  const sport=code==='24',home=code==='14',young=code==='13';
  const dark=sport||home,oakline=home||code==='15';
  const frame=dark?iron:oakline?walnut:cream;
  const accent=young?0xa97058:home?brass:sport?steel:edge;
  const cove=dark?0x454743:0xdcd3c4;
  const light=sport?bright:warm;
  // The main ceiling is kept 2.43 m away from the two parallel escalators,
  // including the upper flight below the last pair of guards. Do not bridge
  // the void with mouldings, a luminous panel or a suspended sign.
  for(const [x0,x1]of [[-wing+.283,a-.287],[b+.28,wing-.281]]){
    const span=x1-x0,x=(x0+x1)*.5;
    B(x,y+3.699,v,span,.286,5.863,cove,clear);
    B(x,y+3.673,v,span-.018,.042,1.153,oakline?oak:plaster,clear);
    for(const s of [-1,1]){
      B(x,y+3.564,v+2.85*s,span,.208,.382,frame,clear);
      B(x,y+3.586,v+2.627*s,span,.055,.065,light,clear);
      B(x,y+3.633,v+s*.605,span,.088,.069,accent,clear);
      B(x,y+3.616,v+s*.674,span,.046,.03,light,clear);
      lightingTrack(F,x,y+3.62,v+s*1.977,span-.369,Math.round(span/2.649),dark?steel:iron,light);
    }
    const n=Math.ceil(span/2.537);
    for(let k=0;k<n;k++){
      const u=x0+span*(k+.5)/n;
      B(u,y+3.536,v,.065,.145,1.138,accent,clear);
      if(k%3===1){
        F.cyl(u,y+3.477,v,.204,.082,iron,12);
        F.cyl(u,y+3.462,v,.164,.021,light,12);
      }
    }
  }
  B(bank.u,y+3.651,v-1.981,bank.run+.582,.25,2.137,cove,clear);
  lightingTrack(F,bank.u,y+3.581,v-1.956,bank.run+.487,6,iron,light);
  for(const s of [-1,1]){
    B(0,y+.024,v+s*2.716,L-2.975,.012,.181,accent,clear);
    B(0,y+.036,v+s*2.661,L-2.975,.006,.02,cream,clear);
    B(0,y+.034,v+s*2.829,L-3.152,.009,.031,iron,clear);
  }
  for(const x of [-wing+10.361,a-4.013,b+(wing-b)*.534]){
    placard(F,x,y,v,num+'관  '+floor.label+'    '+label,info,dark?iron:0x42423b);
  }
  const returnStart=-wing+21.012,front=v+3.25;
  const x=returnStart-.119;
  B(x,y+.043,front+3.945,.281,3.619,7.89,wall,clear);
  for(const s of [-1,1])B(x-.174,y+.105,front+4+s*1.614,.051,2.677,.102,brass,clear);
  B(x-.134,y+.614,front+4,.08,2.123,3.184,tone,clear);
  F.S([floor.label,label,info],x-.204,y+1.665,front+4,2.913,1.676,null,{rotY:F.angle-Math.PI*.5});
  for(const a of [front+1.48,front+6.185]){
    B(x-.163,y+.065,a,.067,2.896,.038,steel,clear);
    B(x-.217,y+2.786,a,.114,.098,.031,light,clear);
  }
  // A waiting bench outside the line of the stair approach, beside each
  // floor's public landing. Keep a metre clear on the elevator axis.
  const loungeU=-wing+15.96,loungeV=v+3.822;
  planterSeat(F,loungeU,y,loungeV,accent,Number(floor.label[0])%3);
  B(loungeU,y+3.38,loungeV,4.871,.137,1.284,oakline?oak:plaster,clear);
  for(const s of [-1,1]){
    B(loungeU+s*1.785,y+3.497,loungeV,.031,top-y-3.751,.032,iron,clear);
    B(loungeU+s*.923,y+3.351,loungeV,1.412,.038,.171,light,clear);
  }
  if(code==='15'){
    B(ci.b+4.613,y+2.351,W-6,.127,.613,3.817,0x4a4837,clear);
    for(const s of [-1,1]) {
      B(ci.b+4.613,y+2.927,W-6+s*1.5,.036,1.214,.036,iron,clear);
      F.S(['전문 식당가','애슐리퀸즈 · 옥소반 · 유천냉면'],ci.b+4.613+s*.078,y+2.641,W-6,3.327,.488,null,
        {rotY:F.angle+s*Math.PI*.5});
    }
  }
  // Hold the 3.5-metre entry into the front aisle, plus the outward
  // landings at both ends. Other figures look into shops or face a companion.
  for(const [i,bay]of bays.entries()){
    const offset=bay.u+bay.bayWidth*(i%2?.196:-.173);
    const c=bay.front+bay.inset*(i%2?1.173:1.392);
    if(Math.abs(c-bank.v)<2.12&&Math.abs(offset-bank.u)<bank.run*.5+1.121)continue;
    person(offset,y+.024,c,{rotY:F.angle+(bay.side?.07:3.096)+Math.sin(31*i)*.582,
       h:1.58+((i+num+Number(floor.label[0]))%7)*.035,browse:i%3!==1});
    if(i%3===1) person(offset+.712,y+.025,c+.133*bay.inset,{rotY:F.angle-1.541,
      h:1.661,outfit:young?'stripe':'cardigan'});
  }
}

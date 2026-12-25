// Shop furniture specific to the two NewCore sales wings. Coordinates are
// horizontal offsets in their OSM frames. Keep the support faces in metres.
import { displayGoods } from '../../assets/models/shopping-goods/counter.js';
import { relief } from '../banpo_relief.js';

const clear={solid:false};
const solidTop={solid:false,skip:['bottom']};
const panel={solid:false,skip:['n','top','bottom']};
const brass=0xaf8b60, brassEdge=0xd2b085, iron=0x272724, bone=0xede6db;
const light={tex:'emit',color:0xffe3bd};
const warm={tex:'emit',color:0xfff5de};
const oak='newcore-ash', slate=0x56565a;
const walnut={tex:'wood',color:0x976748};
const serif='Georgia, Times New Roman, serif';
const levels=[0x34434a,0x734537,0x776865,0x917c65,0x2f3034,0xb4a791,0x8f5258];
const clean=[0xeceddb,0xabcabd,0xd6b9ba,0x99bfce,0xcdaa81,0xdbd7c8,0x74736f];
const grain=[0x913d29,0xb96a3b,0xbe824e,0xa75935,0xd19d6a,0xb36528];
const seal=0x423c39;

export function retailMaterials(K) {
  // Contact shadows share a tiny texture with feathered edges and no depth
  // writes. Fractions of the nominal surface heights keep the print clear.
  const T=K.THREE,w=48,bytes=new Uint8Array(w*w*4);
  for(let j=0;j<w;j++)for(let i=0;i<w;i++){
    const k=4*(i+w*j);
    bytes[k]=bytes[k+1]=bytes[k+2]=255;
    bytes[k+3]=Math.floor(140*Math.pow(Math.max(0,1-(i/(w-1)*2-1)**6-(j/(w-1)*2-1)**6),2));
  }
  const map=new T.DataTexture(bytes,w,w,T.RGBAFormat);
  map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
  K.material('nc-furniture-occlusion',new T.MeshBasicMaterial({color:0x382519,map,depthWrite:false,transparent:true}));
  K.texture('nc-travertine',384,256,(g,w,h)=>{
    const r=K.rand(338);
    g.fillStyle='#e6dece';g.fillRect(0,0,w,h);
    for(let i=0;i<310;i++){
      const y=r()*h,dy=r()*4;
      g.strokeStyle=i%4?'rgba(109,89,68,.053)':'rgba(253,251,233,.128)';
      g.lineWidth=.26+r()*1.66;
      g.beginPath();g.moveTo(0,y);
      g.bezierCurveTo(w*.232,y+dy,w*.761,y-dy,w,y);g.stroke();
    }
    for(let i=0;i<900;i++){
      g.fillStyle=i%3?'rgba(241,240,231,.129)':'rgba(105,92,77,.097)';
      g.fillRect(r()*w,r()*h,.3+r()*7,.6+r()*2);
    }
    g.fillStyle='rgba(124,110,99,.29)';g.fillRect(0,0,w,1.4);g.fillRect(0,0,1.21,h);
  },[1.095,.71]);
  K.texture('nc-woven',128,128,(g,w,h)=>{
    const r=K.rand(2031);
    g.fillStyle='#ecebe6';g.fillRect(0,0,w,h);
    for(let i=0;i<w;i+=2){
      g.fillStyle='rgba(58,45,39,'+(.022+r()*.077)+')';g.fillRect(0,i,w,1);
      g.fillStyle='rgba(80,66,57,'+(.021+r()*.067)+')';g.fillRect(i,0,1,h);
    }
    for(let j=0;j<270;j++){
      g.fillStyle=j%3?'rgba(255,249,237,.14)':'rgba(70,61,51,.085)';
      g.fillRect(r()*w,r()*h,1.23,3.17);
    }
  },[.22,.22]);
  K.texture('nc-care-collection',256,128,(g,w,h)=>{
    g.fillStyle='#f3f0e9';g.fillRect(0,0,w,h);
    for(let i=0;i<7;i++) {
      g.fillStyle=['#d09494','#a4b5c8','#d2b783','#7aada5'][i%4];
      g.fillRect(8+i*36,11,24,88);
      g.fillStyle='#40413e';g.fillRect(8+i*36,104,21,3);g.fillRect(8+i*36,110,16,2);
    }
  },[.959,.48]);
}
export function contact(F,u,y,v,w,d) {
  const p=F.Q(u-w/2,v-d/2,u+w/2,v+d/2);
  F.K.quad('nc-furniture-occlusion',p.map(([x,z])=>[x,y,z]),[0,1,0]);
}
export function counterSign(F,text,u,y,v,w,h,options={}) {
  const {bg=null,back=false,...rest}=options;
  F.S(text,u,y,v,w,h,bg,{rotY:F.angle+(back?Math.PI:0),padding:.044,...rest});
}
function point(F,x,y,z) {
  const [u,v]=F.P(x,z);return [u,y,v];
}
function face(F,t,p,n) {
  const c=Math.cos(F.angle),s=Math.sin(F.angle);
  const [a,b,d]=n,k=Math.hypot(a,b,d)||1;
  F.K.quad(t,p.map(v=>point(F,...v)),[(a*c+d*s)/k,b/k,(d*c-a*s)/k]);
}

export function registerShelfSamples(F,shop,shape,items,size=.36,angle=0,floor='1F',floorY=0) {
  const positions=items.map(([a,h,b])=>point(F,a,h,b));
  // The same floor and shared geometry handle the entire close-up rack. The
  // product loader expects a single ground datum and applies it only once.
  const x=positions.reduce((a,p)=>a+p[0],0)/positions.length;
  const z=positions.reduce((a,p)=>a+p[2],0)/positions.length;
  displayGoods(F.K,{name:shop+' · '+shape+' 진열',shape,positions,angle:F.angle+angle,
    floor,floorY,ground:relief(x,z),height:size,bothSides:true});
}

export function lightingTrack(F,u,y,v,width,n,tone=iron,beam=warm) {
  const {B,cyl}=F;
  B(u,y,v,width,.052,.051,tone,clear);
  for(let i=0;i<n;i++) {
    const x=u+width*((i+.5)/n-.5);
    B(x,y-.082,v,.037,.099,.038,tone,clear);
    cyl(x,y-.213,v,.079,.137,tone,8);
    cyl(x,y-.222,v,.066,.018,beam,8);
  }
}

export function handbag(F,u,y,v,color,scale=1,dir=1) {
  const B=(du,h,d,w,t,b,tint)=>F.B(u+du*scale,y+h*scale,v+d*scale*dir,w*scale,t*scale,b*scale,tint,clear);
  const point=(x,h,z)=>[u+scale*x,y+h*scale,v+z*scale*dir];
  // Flared body, contrasting gussets, doubled arched straps and a clasp.
  const rim=[[-.135,-.047],[-.12,-.062],[.12,-.062],[.135,-.047],[.135,.047],[.12,.062],[-.12,.062],[-.135,.047]];
  for(let i=0;i<8;i++){
    const [a,b]=rim[i],[x,z]=rim[(i+1)%8];
    face(F,i%4===1?color:0x4f3d33,
      [point(a,.01,b),point(x,.01,z),point(x*.904,.184,z*.8),point(a*.904,.184,b*.8)],
      [(z-b),.04,dir*(a-x)]);
  }
  B(0,.17,0,.247,.019,.104,color);
  B(0,.159,.054,.037,.029,.008,brassEdge);
  for(const sign of [-1,1]){
    for(const dx of [-.077,.077])B(dx,.138,.063*sign,.021,.054,.008,0x392e29);
    for(let i=0;i<8;i++) {
      const p=(k,s)=>point(.077*s*Math.cos(k*Math.PI/8),.169+.119*s*Math.sin(k*Math.PI/8),.057*sign);
      face(F,0x46372f,[p(i,1),p(i+1,1),p(i+1,.893),p(i,.893)],[0,0,sign*dir]);
    }
  }
}
export function topRail(F,u,y,v,n,seed=2,tone=iron) {
  const {B}=F,len=.17*n+.142;
  B(u,y,v,len,.095,.637,0x615a52);
  B(u,y+.083,v,len+.084,.036,.692,bone,clear);
  for(const k of [-1,1])B(u+k*(len/2-.032),y+.116,v,.038,1.603,.043,tone,clear);
  B(u,y+1.697,v,len+.042,.034,.048,tone,clear);
  for(let i=0;i<n;i++) {
    const x=u+(.5+i-n*.5)*.17,phase=seed+i*4.632;
    const kids=seed===2&&tone===brass,palette=kids?clean:levels;
    const a=palette[(seed+Math.floor(i*.4)*2)%palette.length],mat={tex:'nc-woven',color:a};
    const accent=kids?[0xa57268,0x4b7972,0x9b784e,0x526a87][i%4]:a;
    const trim={tex:'nc-woven',color:accent};
    const sleeveCloth=kids&&i%3===0?trim:{tex:'nc-woven',color:((a&0xfefefe)>>1)+((a&0xfcfcfc)>>2)+((a&0xf8f8f8)>>3)};
    const drop=(kids?.764:.477)+.11*(Math.cos(phase)+1),size=(kids?.846:.93)+.068*Math.sin(phase*2.331);
    const shirt=(seed+i)%5===0;
    // Shirts hang broadside along the bar. Join a collar to the shoulder
    // seam, gathered waist and draped hem. Each sleeve has its own cuff
    // and changes direction at the elbow. Variations fit the same bay.
    const ring=(h,rx,rz,dx=0,dz=0,bias=0,points=8)=>{
      const row=[];
      for(let k=0;k<points;k++) {
        const t=(k+.5)*Math.PI*2/points,c=Math.cos(t),s=Math.sin(t);
        row.push([x+dx+rx*c+bias*Math.sin(phase+s*5),y+h+bias*Math.cos(phase+c*4+s),v+size*(dz+rz*s)]);
      }
      return row;
    };
    const join=(tint,...rows)=>{
      const m=rows[0].length;
      for(let j=1;j<rows.length;j++)for(let k=0;k<m;k++){
        const a=rows[j-1][k],b=rows[j-1][(k+1)%m],c=rows[j][(k+1)%m],d=rows[j][k];
        const du=b[0]-a[0],dh=b[1]-a[1],dv=b[2]-a[2],dx=d[0]-a[0],dy=d[1]-a[1],dz=d[2]-a[2];
        face(F,tint,[a,b,c,d],[dh*dz-dv*dy,dv*dx-du*dz,du*dy-dh*dx]);
      }
    };
    const tilt=Math.sin(phase)*.013;
    const collar=ring(1.565,.052,.095),neck=ring(1.543,.052,.104),hem=ring(drop,.06,.242,tilt,0,.012);
    B(x,y+1.541,v-.019,.009,.208,.014,brass,clear);
    B(x,y+1.693,v+.016,.008,.057,.012,brass,clear);
    B(x,y+1.746,v-.002,.009,.009,.046,brass,clear);
    join(trim,collar,neck);
    join(mat,neck,ring(1.482,.059,.233),ring(1.294,.067,.222),ring(1.147,.047,.19,tilt*.5,0,.005),hem);
    join(mat,hem,ring(drop-.017,.055,.232,tilt,0,.008));
    join(trim,collar,ring(1.567,.043,.08));
    face(F,0x373433,[[x-.041,y+1.557,v-.069],[x+.041,y+1.557,v-.069],[x+.041,y+1.557,v+.069],[x-.041,y+1.557,v+.069]],[0,1,0]);
    for(const side of [-1,1]){
      const sleeve=(h,w,d,k,p)=>ring(h,w,d,k,side*p,.002,6);
      const h=shirt?1.147:drop+.171+.068*Math.sin(phase+side),turn=.032*Math.sin(phase+side*1.31);
      const cuff=sleeve(h,.041,.049,turn,.24);
      const shoulder=sleeve(1.482,.054,.062,0,.189);
      join(sleeveCloth,sleeve(1.528,.026,.03,0,.132),shoulder);
      const band=sleeve(1.461,.057,.071,0,.197);
      join(kids||i%4===1?bone:sleeveCloth,shoulder,band);
      join(sleeveCloth,band,sleeve(1.424,.058,.076,0,.204),
        sleeve((h+1.423)*.5,.055,.063,-turn*.34,.231),cuff);
      join(shirt?bone:trim,cuff,sleeve(h-.049,.039,.042,turn,.238));
    }
    if(kids||i%4===2){
      for(const side of [-1,1]){
        const p=(dx,t,dz)=>[x+dx,y+t,v+dz*side*size];
        face(F,trim,[p(.039,1.563,.012),p(.031,1.553,.099),p(.064,1.453,.157),p(.067,1.507,.032)],[1,.72,side*.29]);
      }
      for(let k=0;k<3;k++)B(x+.062,y+1.381-.068*k,v,.012,.015,.018,bone,clear);
    }
    if(i%4===2){
      const v0=v+.288*size;
      B(x,y+1.343,v0-.021,.007,.009,.048,seal,clear);
      B(x,y+1.242,v0,.005,.107,.005,seal,clear);
      B(x,y+1.163,v0+.004,.046,.081,.007,bone,clear);
      B(x,y+1.181,v0+.009,.034,.009,.004,iron,clear);
    }
  }
}
export function cosmeticRack(F,u,y,v,n,seed,label) {
  const {B,cyl}=F;
  const span=n*.247+.16;
  B(u,y,v,span,.178,.884,0xe4dfcc);
  B(u,y+.174,v,span-.036,1.344,.102,0xd7d0be);
  B(u,y+1.488,v,span+.013,.177,.732,seed%2?0x546353:0x474947,clear);
  for(const side of [-1,1]){
    counterSign(F,label,u,y+1.57,v+.385*side,Math.min(1.443,span-.108),.117,{back:side<0});
    for(let tier=0;tier<4;tier++){
      const h=y+.191+tier*.318;
      B(u,h,v+side*.246,span,.046,.438,0xf2efe9,clear);
      B(u,h+.006,v+side*.468,span,.045,.017,0xc5c2ae,clear);
      B(u,h+.053,v+side*.449,span,.012,.024,warm,clear);
      for(let j=0;j<n;j++){
        const x=u+(j+.5-n/2)*.247;
        const shade=clean[(seed+tier+Math.trunc(j*.52))%clean.length];
        const z=v+side*.318,r=h+.047;
        B(x,r,v+side*.159,.142,.208,.103,shade,solidTop);
        if((seed+j+tier)%3){
          cyl(x,r,z,.055,.144,shade,7);
          cyl(x,r+.137,z,.04,.042,bone,7);
          if((seed+tier)%2)B(x,r+.179,z,.074,.018,.031,iron,clear);
        }else{
          B(x,r,z,.119,.15,.073,shade,solidTop);
          B(x,r+.149,z,.123,.027,.076,bone,clear);
        }
        B(x,r+.059,z+side*.052,.063,.034,.006,0xf2f0df,panel);
        B(x,r+.072,z+side*.056,.044,.006,.004,0x756455,panel);
      }
    }
  }
  for(const side of [-1,1]){
    B(u+side*(span/2+.021),y+.133,v,.039,1.409,.906,0xf3f0e0,clear);
    B(u+side*(span/2+.048),y+.707,v,.018,.488,.869,'nc-care-collection',clear);
  }
  contact(F,u,y+.017,v,span+.538,1.411);
}
export function rolls(F,u,y,v,cols=5,rows=3,seed=0) {
  const {B,K,P}=F,w=cols*.161+.084,d=rows*.142+.051;
  B(u,y,v,w,.036,d,0x805439,clear);
  B(u,y+.03,v,w-.049,.009,d-.028,bone,clear);
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++) {
    const a=u+(i+.5-cols*.5)*.161,b=v+(j+.5-rows*.5)*.142;
    const [x,z]=P(a,b);
    const r=.057+.004*((i+j+seed)%3);
    K.dome({x,y:y+.043,z,rx:r*1.24,ry:r*.789,rz:r,mat:grain[(i*3+j+seed)%grain.length],seg:8,rings:3});
    B(a,y+.042+r*.716,b,.036,.005,.015,0xe4c499,clear);
  }
}

const palette={
  'ABC-MART':       [0x302f2c,0xdcc165,0xeeb737,'#ffde43'],
  '아웃도어':        [0x413d36,0xb79f81,0x9b6f42,'#f6ebcc'],
  'OLIVE YOUNG':    [0x28362f,0xc6cdbc,0x8ba436,'#b6dc58'],
  'DESIGNERS':      [0x222224,0x9d8770,0xc0a68c,'#f0e7d6'],
  'luxury gallery': [0x463831,0xc6ad8d,0xc09b6d,'#f8e1bd'],
  'Black&White':    [0x262729,0xcfc6ba,0x858584,'#f3f0e9'],
  'FRANGERIE':      [0x504236,0xc4a688,0x8f6942,'#fff3de'],
  '하나은행':         [0x2d6457,0xeae9e3,0x429985,'#e5faf6'],
};
function front(F,name,u,span,wide,showcase) {
  const {B}=F,[tone,wall,metal,fg]=palette[name];
  const hero=name==='OLIVE YOUNG'||name==='ABC-MART'||name==='Black&White';
  const width=span-.127;
  B(u,3.344,12.336,width,1.378,.755,'nc-travertine',clear);
  B(u,2.638,12.273,width,.767,.834,tone,clear);
  B(u,2.564,12.357,width,.086,.806,metal,clear);
  B(u,2.593,12.741,width,.021,.027,light,clear);
  B(u,3.361,12.695,width,.037,.06,metal,clear);
  const size=Math.min(span*.682,Math.max(2.89,name.length*.417));
  counterSign(F,name,u,3.006,12.743,size,.464,{font:hero?'Arial, sans-serif':serif,fg,padding:.012});
  for(const side of [-1,1]){
    const a=u+side*(span/2-.261);
    B(a,.037,12.206,.376,2.516,.678,wall,clear);
    B(a,.016,12.235,.411,.163,.741,tone,clear);
    B(a-side*.143,.198,12.578,.039,2.343,.058,metal,clear);
    B(a+side*.137,.198,12.578,.044,2.343,.058,metal,clear);
    if(wide){
      const x=u+side*(span*.212);
      B(x,.032,12.193,.276,2.564,.386,tone);
      B(x,.121,12.398,.211,2.306,.034,metal,clear);
      B(x,.187,12.421,.017,2.239,.017,light,clear);
    }
  }
  if(showcase&&(name==='DESIGNERS'||name==='luxury gallery'))showcase(F,u,span);
  B(u,4.386,6.45,width, .333,11.573,wide?'newcore-plaster':name==='FRANGERIE'?oak:0xe0d5c5,clear);
  for(const z of [2.62,5.787,8.958,11.018])lightingTrack(F,u,4.181,z,width-1.336,Math.round(span/2.64),tone,warm);
  for(const side of [-1,1]) {
    const x=u+side*(width*.5-.307);
    B(x,3.58,6.826,.544,.809,11.246,wall,clear);
    B(x-side*.229,3.468,6.826,.061,.112,11.263,warm,clear);
  }
  B(u,.009,6.609,width,.008,11.716,wide?'newcore-polished-stone':'nc-travertine',clear);
  B(u,.019,12.435,width,.012,.136,metal,clear);
  B(u,.019,12.567,width,.012,.026,iron,clear);
}

function checkout(F,name,u,seed) {
  const {B,person}=F,[tone,wall,metal]=palette[name];
  const v=11.5,w=name==='하나은행'?4.27:5;
  const stone=name==='OLIVE YOUNG'||name==='하나은행';
  const front=stone?0xf1ece5:name==='Black&White'?tone:name==='FRANGERIE'?oak:walnut;
  B(u,0,v,w-.063,.853,.717,front);
  B(u,.025,v,w-.054,.096,.767,0x43403c,clear);
  B(u,.847,v,w+.031,.073,.816,stone?0xf2f0e7:'nc-travertine',clear);
  B(u,.831,v+.373,w,.023,.024,metal,clear);
  if(stone)B(u,.128,v+.363,w-.263,.662,.021,wall,clear);
  else for(let i=0;i<31;i++) B(u+(i-15)*.15,.137,v+.378,.039,.676,.039,metal,panel);
  B(u,.288,v+.408,1.207,.336,.057,tone,clear);
  counterSign(F,name==='하나은행'?'안내':'계산대',u,.452,v+.451,.686,.143);
  for(const x of [u-1.18,u+1.828]){
    B(x,.92,v,.211,.036,.19,slate,clear);
    B(x,.953,v-.033,.065,.159,.071,iron,clear);
    B(x,1.052,v-.035,.383,.221,.053,iron,clear);
    B(x,1.067,v-.005,.344,.186,.013,0x435658,clear);
    B(x,1.093,v+.005,.299,.026,.011,0x8bb2a5,clear);
    B(x-.138,.924,v+.214,.114,.048,.153,0x30383a,clear);
    B(x-.138,.972,v+.214,.081,.004,.082,0x8eaea4,clear);
    B(x+.309,.93,v-.173,.153,.088,.134,0xe1e0d5,clear);
  }
  person(u-1.169,.016,v-.866,{h:1.62+.033*(seed%5),rotY:F.angle+.077,
    shirt:stone?0xe8e7df:tone,pants:0x343333,outfit:stone?'shirt':seed%2?'suit':'cardigan'});
  contact(F,u,.021,v,w+.912,1.361);
}
function brandPanel(F,u,v,text,width,tone,h=2.48) {
  const {B}=F;
  B(u,.025,v,width,h,.237,tone);
  B(u,h+.018,v+.044,width+.036,.092,.339,0x332c27,clear);
  B(u,h-.431,v+.133,width-.071,.016,.04,light,clear);
  counterSign(F,text,u,h-.172,v+.149,Math.min(width-.217,Math.max(1.115,text.length*.164)),.25,{padding:.028});
}
function footRack(F,u,v,width,label,seed) {
  const {B}=F;
  brandPanel(F,u,v,label,width,seed%2?iron:0x434445);
  for(const side of [-1,1])B(u+side*(width*.5-.063),.044,v+.219,.087,2.005,.276,0x92887c,clear);
  for(let i=0;i<5;i++){
    const y=.164+.388*i;
    B(u,y,v+.249,width-.104,.049,.396,0xebe7dc,clear);
    B(u,y-.026,v+.376,width-.237,.02,.039,warm,clear);
    if(i===2)continue; // close-up products share this shelf
    const n=Math.floor(width/.454);
    for(let j=0;j<n;j++){
      const x=u+(j+.5-n*.5)*.421;
      shoe(F,x,y+.049,v+.277,(seed+i*5+j)%7,j%3===0);
    }
  }
  contact(F,u,.022,v+.129,width+.482,.96);
}
export function shoe(F,u,y,v,k,dark) {
  const color=levels[k%levels.length];
  const top=dark?.126:.099;
  const base=[[.132,.026],[.095,.057],[.049,.062],[-.042,top],[-.109,top-.006],[-.127,.032]];
  for(let i=0;i<base.length-1;i++){
    const [a,b]=base[i],[c,d]=base[i+1];
    for(const side of [-1,1]) {
      const z=v+side*.05;
      face(F,color,[[u+a,y+.02,z],[u+a,y+b,z],[u+c,y+d,z],[u+c,y+.02,z]],[0,0,side]);
    }
    face(F,color,[[u+a,y+b,v-.05],[u+a,y+b,v+.05],[u+c,y+d,v+.05],[u+c,y+d,v-.05]],[d-b,a-c,0]);
  }
  F.B(u,y,v,.265,.027,.109,dark?0x43382e:0xe6dfd5,clear);
  F.B(u-.087,y+top-.006,v,.036,.008,.074,iron,clear);
  F.B(u-.03,y+top-.011,v,.023,.008,.113,0xe2dccc,clear);
}
function rackWall(F,u,v,label,seed) {
  const {B}=F;
  brandPanel(F,u,v,label,3.822,seed%2?0x665449:0x363939,2.861);
  for(const side of [-1,1]){
    const x=u+side*1.689;
    B(x,.081,v+.394,.082,2.25,.091,iron,clear);
    B(x,.087,v+.269,.051,2.26,.209,0x92745b,clear);
    B(x,2.271,v+.31,.091,.081,.32,0x8d806f,clear);
  }
  B(u,.032,v+.291,3.725,.146,.541,oak);
  B(u,2.247,v+.317,3.787,.061,.466,oak,clear);
  B(u,2.163,v+.354,3.546,.044,.05,iron,clear);
  B(u,2.214,v+.461,3.616,.024,.061,warm,clear);
  for(const i of [-1,0,1]){
    const x=u+i*1.071;
    B(x,2.102,v+.338,.027,.088,.029,0xc7a56d,clear);
    B(x,2.058,v+.344,.436,.043,.056,0x927359,clear);
    const tint={tex:'nc-woven',color:levels[(i+seed+1)%levels.length]};
    for(let j=0;j<3;j++)B(x,.172+j*.058,v+.248,.453,.057,.322,tint,solidTop);
  }
  contact(F,u,.021,v+.217,4.228,1.014);
}

function leatherWall(F,u,v,width,seed) {
  const {B}=F;
  B(u,.032,v,width,3.351,.386,seal);
  B(u,.426,v+.201,width-.494,2.369,.02,0xb0967e,clear);
  B(u,.027,v+.123,width-.418,.431,.563,walnut);
  for(let i=0;i<Math.floor(width/.233);i++)
    B(u+(i+.5-Math.floor(width/.233)*.5)*.231,2.786,v+.356,.133,.598,.297,0xb59b7e,panel);
  for(const side of [-1,1])for(let i=0;i<2;i++)
    B(u+side*(width/2-.063-i*.131),.121,v+.304,.113,2.681,.261,i?brass:0x9c836a,panel);
  for(let tier=0;tier<3;tier++) {
    const h=.459+tier*.771,n=Math.floor((width-.461)/.788);
    B(u,h,v+.348,width-.468,.066,.531,'nc-travertine',clear);
    B(u,h+.044,v+.598,width-.465,.025,.036,brassEdge,clear);
    B(u,h+.621,v+.362,width-.509,.051,.372,light,clear);
    for(let i=0;i<n;i++) {
      const x=u+(i+.5-n/2)*.778;
      if((i+tier+seed)%3===2) {
        for(let j=0;j<3;j++)B(x,h+.068+j*.04,v+.437,.242,.036,.115,levels[(i+tier+seed)%7],solidTop);
      } else handbag(F,x,h+.067,v+.442,levels[(i+tier*2+seed)%7],.942+Math.sin(i)*.13);
      B(x+.16,h+.077,v+.562,.087,.063,.018,0xded8cb,clear);
    }
  }
  contact(F,u,.022,v+.18,width+.818,1.414);
}

function caseCounter(F,u,v,width,tone,h=.917) {
  const {B}=F;
  B(u,.019,v,width,.113,.819,iron);
  B(u,.125,v,width+.024,h-.125,.851,tone);
  B(u,h,v,width+.077,.038,.922,'nc-travertine',clear);
  for(const sign of [-1,1])
    for(const side of [-1,1])
      B(u+sign*(width/2-.017),h+.02,v+side*.413,.026,.338,.026,brass,clear);
  for(const side of [-1,1]) {
    B(u,h+.353,v+side*.413,width,.03,.046,brassEdge,clear);
    B(u,h+.046,v+side*.424,width,.303,.012,{tex:'glass',color:0xc6cdcc},clear);
  }
  B(u,h+.366,v,width,.014,.838,{tex:'glass',color:0xd5d9d5},clear);
  contact(F,u,.021,v,width+.561,1.493);
}

function branchBank(F,u) {
  const {B}=F,v=4.37;
  for(const side of [-1,1]) {
    const x=u+side*3.507;
    B(x,.037,v,1.328,2.174,.779,0xd3d6d0);
    B(x,1.832,v+.48,1.38,.363,.108,0x136557,clear);
    counterSign(F,'자동화 기기',x,2.011,v+.555,.808,.131);
    B(x,.81,v+.419,.961,.926,.057,0x363e3d,clear);
    B(x-.088,1.134,v+.45,.614,.479,.033,0x669899,clear);
    B(x-.092,1.161,v+.479,.549,.142,.014,0xc4d9ce,clear);
    B(x,.851,v+.551,1.176,.038,.581,0x505a5b,clear);
    B(x-.193,.894,v+.698,.281,.019,.173,iron,clear);
    B(x-.089,1.359,v+.47,.586,.187,.018,0xbad8d1,clear);
    for(let row=0;row<2;row++)for(let col=0;col<3;col++){
      B(x-.282+.194*col,1.374+.079*row,v+.49,.171,.062,.022,0x66918a,clear);
    }
    B(x,.39,v+.418,.662,.206,.113,0x404743,clear);
    B(x,.454,v+.482,.579,.082,.071,0x202425,clear);
    B(x,.487,v+.527,.482,.021,.011,0x988a72,clear);
    for(let row=0;row<4;row++)for(let col=0;col<3;col++)
      B(x-.245+.046*col,.914,v+.646+.034*row,.042,.012,.031,slate,clear);
    B(x+.276,.911,v+.56,.242,.076,.067,0x222925,clear);
    B(x+.254,.951,v+.599,.119,.021,.019,0xcadaab,clear);
    B(x+.319,1.449,v+.462,.151,.097,.026,0xe0e8d4,clear);
    B(x+.319,1.468,v+.479,.093,.016,.017,0x6e9685,clear);
    B(x+.364,1.244,v+.471,.171,.022,.076,0x212f2a,clear);
    for(const k of [-1,1])B(x+k*.608,.889,v+.569,.057,.952,.536,bone,clear);
  }
  brandPanel(F,u-1.397,3.105,'하나은행',3.623,0x307563,2.881);
  const centre=u-1.397,teal=0x256356,wovenBank={tex:'nc-woven',color:0x639189};
  // Teller partition with a low writing surface, forms and ticket terminal.
  B(centre,.893,3.253,2.957,1.239,.081,'nc-travertine',clear);
  B(centre,.037,3.557,2.596,.923,.574,oak);
  B(centre,.946,3.572,2.743,.076,.676,0xe0e1d7,clear);
  for(const k of [-1,1]){
    const x=centre+k*.595;
    B(x,1.022,3.666,.314,.032,.437,k>0?teal:0xd1b689,clear);
    B(x,1.051,3.677,.283,.009,.399,bone,clear);
    for(let i=-2;i<=2;i++)B(x,1.059,3.672+.058*i,.211,.004,.009,slate,clear);
    B(x,1.484,3.337,.836,.449,.061,teal,clear);
    counterSign(F,k>0?'이용 안내':'서류 작성',x,1.706,3.377,.637,.129);
    for(let j=-2;j<=2;j++){
      B(x+j*.174,1.072,3.338,.151,.292,.059,j%2?0xa1cec0:0xe7bd9c,clear);
      B(x+j*.174,1.271,3.379,.083,.029,.022,bone,clear);
    }
    B(x,1.072,3.423,.991,.092,.076,slate,clear);
  }
  // The window through to the open entrance remains to the right.
  const ticket=u+2.648;
  B(ticket,.022,7.717,.618,1.123,.486,teal);
  B(ticket,1.108,7.755,.686,.617,.227,slate,clear);
  B(ticket,1.148,7.887,.596,.529,.052,0xe3ebe5,clear);
  counterSign(F,'번호표',ticket,1.453,7.923,.411,.146,{fg:'#245b55'});
  B(ticket,.882,7.967,.344,.094,.043,iron,clear);
  B(ticket,.941,7.996,.167,.022,.08,bone,clear);
  for(const side of [-1,1]){
    const base=u+side*3.857,v=7.98;
    for(const k of [-1,0,1]){
      const z=v+k*.718;
      B(base,.419,z,.513,.078,.634,wovenBank);
      B(base+side*.207,.436,z,.071,.454,.588,wovenBank,clear);
      B(base+side*.201,.874,z,.093,.074,.547,0x417b70,clear);
      for(const foot of [-1,1]){
        B(base,.015,z+foot*.238,.051,.439,.061,slate,clear);
        B(base,.014,z+foot*.238,.418,.036,.055,slate,clear);
      }
    }
    F.person(base-side*.026,.019,v+side*.699,{sit:true,h:side<0?1.663:1.728,
      rotY:F.angle-side*Math.PI*.5,shirt:side<0?0x976a53:0x363c45});
    contact(F,base,.021,v,.917,2.607);
  }
  contact(F,centre,.015,3.552,3.17,1.238);
  F.person(u-3.412,.017,5.669,{rotY:F.angle+Math.PI-.127,browse:true,h:1.687,outfit:'knit'});
}

function wingSamples(F,name,u) {
  if(name==='ABC-MART') {
    for(const [i,shape] of ['ankleboot','shoe','loafer'].entries()){
      const x=u+[-5.567,2.816,10.64][i];
      registerShelfSamples(F,name,shape,Array.from({length:7},(_,j)=>[x+.44*(j-3),.991,4.793]));
    }
  } else if(name==='아웃도어'){
    for(const x of [-8.238,.417,8.617])
      registerShelfSamples(F,name,'coat',[-1.071,0,1.071].map(d=>[u+x+d,.966,4.276]),1.11);
    registerShelfSamples(F,name,'backpack',[-1.2,-.4,.4,1.2].map(d=>[u-8.332+d,.781,9.507]),.422);
  } else if(name==='OLIVE YOUNG') {
    registerShelfSamples(F,name,'birchsunscreen',[-.299,-.074,.13,.304].map(d=>[u+5.333+d,1.024,9.737]));
  } else if(name==='FRANGERIE') {
    registerShelfSamples(F,name,'breadloaf',[-.524,-.246,.055,.362,.628].map(d=>[u+2.766+d,.933,7.792]));
  } else if(name==='DESIGNERS') {
    registerShelfSamples(F,name,'handbag',[-.868,0,.868].map(d=>[u+2.537+d,.956,8.148]));
  } else if(name==='luxury gallery') {
    registerShelfSamples(F,name,'handbag',[-.53,.53].map(d=>[u-2.857+d,.957,8.122]));
  }
}
function stacked(F,u,v,width,n) {
  const {B}=F;
  B(u,.044,v,width,.721,1.041,walnut);
  B(u,.731,v,width+.081,.048,1.122,'nc-travertine',clear);
  B(u,.154,v+.526,width-.06,.029,.023,brass,clear);
  for(let i=0;i<n;i++){
    const x=u+(i+.5-n*.5)*(width-.391)/n;
    for(let j=0;j<(i%3)+2;j++)
      B(x,.778+.054*j,v-.172,.419,.058,.322,{tex:'nc-woven',color:levels[(i+j)%7]},solidTop);
    B(x+.103,.779,v+.378,.136,.085,.031,0xe3d8c5,clear);
    B(x+.103,.839,v+.402,.093,.011,.021,seal,clear);
  }
  contact(F,u,.023,v,width+.576,1.776);
}
function tasterTable(F,u,v) {
  const {B,cyl}=F;
  B(u,.068,v,2.82,.824,1.078,0xded6c6);
  B(u,.892,v,2.976,.052,1.173,0xf5efe5,clear);
  B(u,.938,v-.327,2.609,.726,.087,0x9caa86,clear);
  B(u,.953,v,2.37,.069,.476,0xf7f5f0,clear);
  B(u,1.121,v-.271,1.293,.478,.071,'nc-care-collection',clear);
  for(const side of [-1,1]){
    const x=u+side*.851;
    for(let i=0;i<3;i++){
      cyl(x+(i-1)*.157,1.022,v+.004,.055,.18,clean[i],8);
      cyl(x+(i-1)*.157,1.202,v+.004,.034,.037,bone,8);
    }
    B(x,.958,v+.418,.493,.12,.019,0xa4b99b,clear);
    counterSign(F,side===1?'로션':'토너',x,1.014,v+.43,.28,.079);
  }
  B(u,.941,v+.423,.77,.14,.022,0x546657,clear);
  counterSign(F,'선 케어',u,1.013,v+.437,.476,.091);
  contact(F,u,.022,v,3.493,1.652);
}
function bakery(F,u) {
  const {B,cyl}=F;
  for(const side of [-1,1]){
    const x=u+(side>0?2.766:-2.604);
    caseCounter(F,x,7.813,2.449,oak,.894);
    if(side<0)for(let i=0;i<3;i++)rolls(F,x+(i-1)*.74,.932,7.784,4,4,2*i);
    for(let i=0;i<3;i++){
      const a=x+(i-1)*.722;
      B(a,.942,8.206,.203,.11,.029,bone,clear);
      counterSign(F,side<0?'소보로빵':'식빵',a,.994,8.225,.141,.048,{fg:'#39302a'});
    }
    const k=side>0?2.683:-1.821;
    brandPanel(F,u+k,3.066,side>0?'오늘의 빵':'FRANGERIE',2.717,0x695448,2.852);
    for(let j=0;j<3;j++){
      const y=.548+.511*j;
      B(u+k,y,3.43,2.654,.043,.533,0xa27e53,clear);
      B(u+k,y+.417,3.421,2.603,.027,.294,light,clear);
      for(const off of [-.899,0,.899])rolls(F,u+k+off,y+.044,3.464,5,3,j);
    }
    for(const du of [-.72,0,.72]){
      cyl(x+du,2.499,7.756,.013,1.884,iron,7);
      cyl(x+du,2.451,7.756,.071,.086,brass,9);
      cyl(x+du,2.295,7.756,.185,.181,0xdcc5a0,12);
      cyl(x+du,2.289,7.756,.157,.007,light,12);
    }
  }
  F.person(u+.458,.018,8.071,{rotY:F.angle+1.736,browse:true,h:1.682});
  F.person(u-1.262,.018,5.751,{rotY:F.angle+Math.PI,browse:true,h:1.739});
}


function lining(F,u,span,shop,seed) {
  const {B,cyl}=F, [tone,wall,edge]=palette[shop];
  const bank=shop==='하나은행',bakery=shop==='FRANGERIE',care=shop==='OLIVE YOUNG';
  const shoeWall=shop==='ABC-MART',bags=shop==='DESIGNERS'||shop==='luxury gallery';
  const labels=bank?['상담','금융 서비스','안내']:care?['스킨케어','선 케어','메이크업']:
    bakery?['오늘의 빵','FRANGERIE','사과빵']:shoeWall?['부츠','스니커즈','로퍼']:
    bags?['가죽 소품','가방','액세서리']:['신상품','운동복','의류'];
  for(const k of [-1,1]){
    // The beauty department has an open end entrance at positive u.
    if(k===1&&care)continue;
    const a=u+k*(span*.5-.107);
    const x=v=>a-k*v,rot=F.angle-k*Math.PI*.5;
    B(a,.031,6.553,.067,3.517,10.959,shop==='DESIGNERS'?0x4f4641:bank?0xeee9df:wall,clear);
    B(x(.043),.064,6.553,.083,.113,10.946,tone,clear);
    B(x(.055),3.172,6.553,.134,.172,10.927,edge,clear);
    B(x(.096),3.144,6.553,.044,.033,10.771,warm,clear);
    for(const [j,v] of [3.186,6.572,9.876].entries()){
      const color=j===1?edge:bank?0xb4cbbf:0xe2dacc;
      B(x(.053),.276,v,.086,2.703,2.795,shop==='luxury gallery'?walnut:color,clear);
      B(x(.105),2.47,v,.096,.397,2.698,tone,clear);
      F.S(labels[j],x(.164),2.669,v,1.897,.188,null,{rotY:rot,font:serif});
      for(const s of [-1,1])B(x(.097),.213,v+s*1.397,.083,2.861,.046,edge,clear);
      if(bank){
        if(j===0){
          B(x(.113),.194,v,.061,2.215,2.284,'nc-travertine',clear);
          for(let n=-6;n<=6;n++)B(x(.158),.224,v+n*.161,.056,2.118,.041,oak,clear);
          B(x(.191),1.116,v,.079,.583,1.887,tone,clear);
          F.S(k<0?'예금 · 입출금':'외환 · 환전',x(.242),1.423,v,1.354,.19,null,{rotY:rot});
        }else if(j===1){
          B(x(.136),.183,v,.178,2.207,2.516,0xdce3de,clear);
          for(const n of [-1,0,1]){
            const z=v+n*.751;
            B(x(.243),.623,z,.093,1.255,.709,n?oak:tone,clear);
            B(x(.311),.673,z,.044,1.156,.611,'nc-travertine',clear);
            for(let q=0;q<3;q++)B(x(.35),.92+q*.247,z,.038,.068,.341,q%2?edge:tone,clear);
          }
        }else{
          B(x(.166),.215,v,.236,2.118,2.411,oak,clear);
          for(let r=0;r<3;r++){
            const y=.538+r*.491;
            B(x(.319),y,v,.19,.044,2.181,slate,clear);
            for(let n=-4;n<=4;n++){
              const z=v+.233*n;
              B(x(.334),y+.045,z,.062,.357,.174,bone,clear);
              B(x(.382),y+.225,z,.037,.142,.148,(n+r)%2?tone:edge,clear);
              B(x(.389),y+.091,z,.033,.021,.117,slate,clear);
            }
          }
        }
        continue;
      }
      for(let r=0;r<3;r++){
        const y=.496+r*.625;
        B(x(.185),y,v,.31,.055,2.489,bags?bone:oak,clear);
        B(x(.287),y+.497,v,.047,.026,2.367,warm,clear);
        if(bakery){
          for(const z of [-.841,-.41,0,.41,.841])rolls(F,x(.213),y+.056,v+z,1,2,r+3);
          continue;
        }
        if(care){
          for(let n=-6;n<=6;n++){
            const c=clean[(r+j+Math.floor((n+6)*.5))%clean.length];
            cyl(x(.24),y+.056,v+.177*n,.066,.224,c,8);
            cyl(x(.24),y+.28,v+.177*n,.051,.044,bone,8);
          }
        }else if(shoeWall){
          for(let n=-2;n<=2;n++){
            const t=v+n*.432,b=y+.056;
            B(x(.193),b,t,.142,.026,.279,bone,clear);
            B(x(.193),b+.024,t-.009,.117,.072,.238,levels[(n+3+j+r)%7],clear);
            B(x(.193),b+.097,t+.053,.134,.037,.127,iron,clear);
            B(x(.193),b+.099,t-.046,.11,.015,.053,bone,clear);
          }
        }else if(bags){
          for(let n=-2;n<=2;n++){
            const c=levels[(n+3+j+r+seed)%7],b=y+.057,t=v+n*.468;
            B(x(.196),b,t,.164,.236,.316,c,clear);
            B(x(.263),b+.169,t,.059,.033,.23,brass,clear);
            for(const s of [-1,1])B(x(.183),b+.219,t+s*.086,.021,.118,.027,c,clear);
            B(x(.183),b+.322,t,.022,.025,.183,c,clear);
          }
        }else{
          for(let n=0;n<4;n++)for(let l=0;l<3;l++)
            B(x(.204),y+.055+l*.081,v+(n-1.5)*.569,.229,.078,.437-.021*l,
              {tex:'nc-woven',color:levels[(seed+n+r+j+(l===2?1:0))%7]},solidTop);
        }
      }
    }
  }
}

function rearAisle(F,wide) {
  const {B,W,person}=F,v=W-.341;
  const cols=wide?[-18.449,-9.987,8.114,15.968,24.144,32.461,40.042]:[-5.107,6.472,15.857,26.662];
  for(const [i,x]of cols.entries()){
    const wall=i%3===1?0x69615b:i%3===2?0x47615c:0x594535;
    B(x,.046,v,6.879,3.617,.129,wall,clear);
    B(x,.098,v-.119,6.869,.157,.144,iron,clear);
    B(x,2.735,v-.084,6.895,.644,.213,0x43423d,clear);
    B(x,2.698,v-.135,6.827,.046,.102,light,clear);
    const caption=wide?['안경','아웃도어','여행용품','등산용품','스포츠','스포츠화','신발'][i]:
      ['고객 안내','픽업','생활용품','화장품'];
    F.S(caption,x,3.048,v-.211,2.473,.287);
    for(let j=-1;j<=1;j++){
      const a=x+j*2.194;
      B(a,.306,v-.073,2.061,2.288,.067,i%3?oak:'nc-travertine',clear);
      for(let n=0;n<3;n++){
        const y=.492+.651*n;
        B(a,y,v-.229,1.948,.057,.308,0x726355,clear);
        for(let p=0;p<4;p++){
          const b=a+(p-1.5)*.452;
          if(i===0&&wide){
            for(const s of [-1,1])B(b+s*.046,y+.13,v-.267,.079,.052,.035,slate,clear);
            B(b,y+.108,v-.241,.193,.024,.062,iron,clear);
            B(b,y+.047,v-.229,.033,.065,.024,brass,clear);
          } else if(i>4)shoe(F,b,y+.058,v-.267,p+n,n===1);
          else if(i%2)handbag(F,b,y+.057,v-.241,levels[(i+p+n)%7],.897,-1);
          else for(let l=0;l<3;l++)
            B(b,y+.058+l*.073,v-.24,.382-l*.014,.069,.22,{tex:'nc-woven',color:levels[(i+p+n)%7]},solidTop);
        }
      }
    }
    if((wide||x>23)&&i%2===0)person(x+.788,.013,v-1.162,{h:1.642+i*.013,rotY:F.angle-.144,browse:true});
  }
  for(const side of [-1,1]){
    const d=wide?7.113:6.424;
    B(side*d*.5,4.074,v-.028,d-.318,.288,.206,0xb1a58e,clear);
  }
  // The previously blank return doorway has slim marker bars that leave
  // the actual physics opening and the full width of both side aisles clear.
  for(const s of [-1,1]){
    B(s*1.901,.115,v,.172,3.357,.267,0x525555,clear);
    B(s*1.901,.811,v-.147,.062,1.377,.045,brass,clear);
  }
  B(0,3.381,v,3.921,.511,.238,0x465752,clear);
  F.S('출구',0,3.632,v-.139,1.037,.279);
}

function wing(F,name,u,span,wide,showcase,i) {
  const {B,person,angle}=F;
  const customer=(x,z,turn,h)=>person(u+x,.017,z,{h,browse:true,rotY:angle+turn});
  front(F,name,u,span,wide,showcase);
  lining(F,u,span,name,i);
  checkout(F,name,u,i);
  switch(name) {
    case 'ABC-MART': {
      for(const [j,off]of [-5.567,2.816,10.64].entries()){
        footRack(F,u+off,4.516,3.229,['부츠','스니커즈','로퍼'][j],j);
        const x=u+off-.092;
        B(x,0,8.341,3.614,.51,1.094,iron);
        B(x,.469,8.341,3.615,.043,1.128,0xf6c94c,clear);
        B(x,.507,8.19,3.426,.309,.661,0xe9e6dc,clear);
        B(x,.817,8.063,3.123,.268,.369,0xf2eee5,clear);
        for(let k=0;k<7;k++){
          const a=x+(k-3)*.436;
          shoe(F,a,1.084,8.119,j+k,k%2);
          shoe(F,a,.812,8.423,3+j+k,(k+1)%3===0);
          shoe(F,a,.51,8.712,j+k+3,false);
        }
        contact(F,x,.023,8.331,4.45,1.62);
      }
      customer(-5.41,5.864,3.077,1.636);
      customer(2.311,6.179,3.371,1.764);
      customer(11.262,10.138,3.565,1.69);
      break;
    }
    case '아웃도어': {
      for(const [j,x] of [-8.238,.417,8.617].entries())
        rackWall(F,u+x,3.921,['K2','컬럼비아','네파'][j],j);
      stacked(F,u-8.332,9.336,3.684,5);
      for(const x of [-9.316,-.142,8.171])topRail(F,u+x,0,6.921,16,Math.floor(10+x));
      stacked(F,u+8.28,9.318,3.246,4);
      customer(6.323,5.617,2.303,1.736);
      customer(-5.781,6.647,4.513,1.622);
      customer(9.251,10.617,3.301,1.582);
      break;
    }
    case 'OLIVE YOUNG': {
      for(const [i,x] of [-10.226,-2.781,5.091,11.637].entries()) {
        cosmeticRack(F,u+x,.021,4.918,8,i, ['스킨케어','선 케어','클렌징','바디 케어'][i]);
        if(i!==2)cosmeticRack(F,u+x,.021,8.273,7,i+1,['메이크업','마스크팩','','헤어 케어'][i]);
      }
      tasterTable(F,u+5.333,9.734);
      customer(-9.77,6.119,3.411,1.612);
      customer(-2.302,7.019,-.331,1.751);
      customer(5.711,10.985,3.262,1.59);
      customer(10.628,6.458,.461,1.671);
      break;
    }
    case 'DESIGNERS':
    case 'luxury gallery': {
      const half=name==='DESIGNERS',x=u+(half?2.537:-2.857);
      leatherWall(F,u+(half?2.11:-.604),4.177,half?5.846:5.941,i);
      caseCounter(F,x,half?8.148:8.122,half?3.006:2.636,0xc4b9a7);
      const a=u+(half?-3.41:2.217);
      stacked(F,a,7.832,2.385,3);
      handbag(F,a-.301,.792,8.147,0x663e28,.84);
      handbag(F,a+.434,.792,8.147,0x4c5552,.931);
      customer(half?2.108:-2.709,6.134,3.19,1.629);
      customer(half?-3.876:2.604,9.156,3.241,1.724);
      break;
    }
    case 'Black&White': {
      for(const side of [-1,1]) {
        topRail(F,u+side*2.861,.017,6.934,14,side+3);
        stacked(F,u+side*3.557,9.138,2.372,3);
        brandPanel(F,u+side*2.734,3.157,side<0?'골프웨어':'Black&White',3.606,iron,2.766);
        topRail(F,u+side*2.618,.017,3.635,12,side+4,0x97856b);
      }
      customer(-3.427,5.47,.245,1.748);
      break;
    }
    case 'FRANGERIE': bakery(F,u);break;
    case '하나은행': branchBank(F,u);break;
  }
}

// Register all fixed contacts before the details. The products that had
// permanent interaction points remain at the tops of the 92 cm counters.
export function firstFloorShops(F,number,names,showcase) {
  const {K,L,Q}=F,span=(L-8)/names.length;
  names.forEach((name,i)=>{
    const u=-L/2+4+(i+.5)*span;
    wingSamples(F,name,u);
    const poly=Q(u-span/2+.095,1.04,u+span/2-.095,12.607);
    K.zone({name,floor:'1F',sub:'뉴코아 '+number+'관',poly,y0:0,y1:4.66,priority:2});
    K.detail({name:number+'관 1층 '+name,floor:'1F',poly,y0:0,y1:4.73},()=>wing(F,name,u,span,number===1,showcase,i));
  });
}

export function planterSeat(F,u,y,v,hue,occupied=0) {
  const {B,cyl,person}=F;
  B(u,y,v,2.761,.126,.612,0x5c5852);
  B(u,y+.109,v,2.806,.27,.604,walnut);
  for(let i=-2;i<=2;i++)B(u,y+.371,v+i*.107,2.891,.073,.089,oak,clear);
  B(u,y+.103,v+.419,2.896,.609,.158,0x987555,clear);
  B(u,y+.516,v+.326,2.86,.232,.056,hue,clear);
  B(u,y+.752,v+.414,2.927,.051,.209,'nc-travertine',clear);
  const x=u+1.958;
  B(x,y+.014,v,.837,.614,.83,'nc-travertine');
  B(x,y+.614,v,.774,.031,.764,0x68503c,clear);
  for(let i=0;i<29;i++){
    const a=i*2.39,r=.106+.205*(i%11)/11,t=.271+Math.abs(Math.cos(1.68*i))*.462;
    const m=x+Math.sin(a)*r,n=v+Math.cos(a)*r;
    const p=(h,q,du)=>[m+Math.sin(a)*q+Math.cos(a)*du,y+.625+t*h,n+Math.cos(a)*q-Math.sin(a)*du];
    face(F,[0x445a42,0x758552,0x63804f,0x586638][i%4],
      [p(.01,0,0),p(.58,.092,.086),p(1,.188,0),p(.58,.092,-.086)],[Math.sin(a),.47,Math.cos(a)]);
    face(F,[0x475743,0x596942,0x638058][i%3],
      [p(.01,0,0),p(.58,.092,.086),p(1,.188,0),p(.58,.092,-.086)],[-Math.sin(a),.08,-Math.cos(a)]);
  }
  contact(F,u+.364,y+.021,v+.018,4.733,1.473);
  for(let i=0;i<occupied;i++) {
    const a=u+(i===0?-.813:.52);
    person(a,y+.013,v-.053,{rotY:F.angle+Math.PI+(i?.175:-.091),sit:true,h:i?1.714:1.625});
  }
  if(occupied===1){
    cyl(u+.451,y+.444,v-.021,.042,.129,bone,8);
    cyl(u+.451,y+.569,v-.021,.052,.012,iron,8);
  }
}

function directory(F,u,v,number) {
  const {B,S}=F;
  const first=number===1,letters=first?'B1  킴스 푸드 스트리트':'B1  킴스클럽 · 델리';
  const x=-F.L*.5+19.4;
  for(const side of [-1,1]){
    B(u,3.271,v+side*1.685,.021,1.446,.031,iron,clear);
    B(u,2.873,v+side*1.721,.16,.681,.081,brass,clear);
  }
  B(u,2.88,v,.133,.674,3.447,0x323635,clear);
  B(u,2.881,v,.153,.03,3.345,light,clear);
  for(const k of [-1,1]){
    const note=(u-x)*k>0?'↑  엘리베이터':'↓  엘리베이터';
    S([letters,note],u+.086*k,3.197,v,3.081,.511,null,{rotY:F.angle+k*Math.PI/2,fg:'#f5ebd5'});
  }
}

function pillar(F,u,v,number) {
  const {B,S}=F;
  B(u,.017,v,.697,.226,.699,0x524e48,clear);
  B(u,.233,v,.676,3.911,.675,stoneMat(number),clear);
  for(const sign of [-1,1]) {
    B(u+.332*sign,.224,v+.342,.038,3.951,.043,brass,clear);
    B(u+.332*sign,.224,v-.342,.038,3.951,.043,brass,clear);
    B(u,1.001,v+.342*sign,.508,1.301,.049,0x3b403b,clear);
    B(u,1.337,v+.38*sign,.374,.029,.038,brass,clear);
    counterSign(F,'1F',u,1.775,v+.386*sign,.358,.254,{back:sign<0,font:serif});
    counterSign(F,number+'관',u,1.174,v+.386*sign,.309,.108,{back:sign<0});
  }
  B(u,3.902,v,.798,.105,.795,brass,clear);
  B(u,4.007,v,.877,.069,.874,warm,clear);
  B(u,4.076,v,1.238,.63,1.237,'nc-travertine',clear);
  contact(F,u,.014,v,1.388,1.366);
}
const stoneMat=n=>n===1?'nc-travertine':'newcore-limestone';

// The operator shows a second row of island displays behind both ground
// floor passages. Retain the service core, power lanes and clear rear exit.
function indoorStall(F,u,v,item,seed) {
  const {B,S}=F,[name,kind]=item;
  const rear=v+2.357;
  const tone=kind==='wear'?0x32403b:kind==='frames'?0x634e42:0x3e3e42;
  B(u,.012,v,6.606,.011,5.361,'nc-travertine',clear);
  B(u,3.064,v,6.762,.18,5.451,0xe5decd,clear);
  B(u,2.966,v-2.631,6.789,.413,.271,tone,clear);
  B(u,2.934,v-2.613,6.799,.041,.246,light,clear);
  for(const n of [-1,1]) {
    B(u+n*3.242,0,rear,.22,3.166,.216,tone);
    B(u+n*3.242,0,v-2.573,.22,3.074,.226,brass);
    B(u+n*3.106,.066,v-2.589,.043,2.796,.062,bone,clear);
  }
  S(name,u,3.189,v-2.812,Math.min(4.63,Math.max(1.66,name.length*.256)),.272,null,{fg:'#efe7dc',padding:.021});
  if(kind==='shoes')B(u,.021,rear,5.707,2.865,.224,tone);
  B(u,.163,rear+.132,5.709,.157,.149,iron,clear);
  B(u,1.293,rear+.153,2.701,.443,.105,0x332d2a,clear);
  counterSign(F,name,u,1.511,rear+.222,2.149,.245);
  B(u,2.753,rear+.137,5.683,.073,.076,light,clear);
  for(const s of [-1,1]){
    B(u+s*2.079,.429,rear+.137,1.003,2.022,.121,oak,clear);
    for(let j=0;j<3;j++){
      const y=.611+j*.568,a=u+s*2.079;
      B(a,y,rear+.253,.945,.046,.283,bone,clear);
      if(kind==='shoes'){
        for(const d of [-.213,.198])shoe(F,a+d,y+.046,rear+.303,seed+j,j%2);
      }else if(kind==='leather')handbag(F,a,y+.046,rear+.267,levels[(seed+j)%7],1.09);
      else if(kind==='wear'){
        for(let k=0;k<4;k++)B(a,y+.046+k*.064,rear+.237,.606-.027*k,.057,.233,
             {tex:'nc-woven',color:levels[(seed+j+k)%7]},solidTop);
      }else for(const z of [-.263,0,.263]){
        for(const d of [-1,1])B(a+z+d*.051,y+.117,rear+.294,.093,.047,.022,iron,clear);
        B(a+z,y+.124,rear+.264,.19,.023,.078,brass,clear);
      }
    }
  }
  lightingTrack(F,u,2.917,v-1.838,5.816,4,tone,warm);
  lightingTrack(F,u,2.917,v+1.04,5.739,4,tone,warm);
  if(kind==='shoes'){
    footRack(F,u,rear-1.186,4.428,name,1);
    stacked(F,u-1.477,v-1.111,2.027,3);
  } else if(kind==='frames'){
    caseCounter(F,u+.461,v-1.279,4.273,walnut,.839);
    B(u,.043,rear,5.986,2.857,.213,tone);
    B(u,1.226,rear-.136,5.881,1.441,.111,0xb9a58a,clear);
    for(let j=0;j<4;j++) {
      const y=1.338+j*.326;
      B(u,y,rear-.26,5.79,.043,.247,bone,clear);
      for(let i=-5;i<=5;i++){
        const x=u+i*.486;
        B(x,y+.073,rear-.289,.238,.019,.027,iron,clear);
        for(const k of [-1,1])B(x+.064*k,y+.052,rear-.314,.087,.053,.013,(i+j)%2?iron:0x7a7166,clear);
      }
    }
    for(let i=-5;i<6;i++)B(u+.461+i*.361,.896,v-1.279,.237,.038,.181,levels[(i+7)%7],solidTop);
  } else if(kind==='leather'){
    B(u,.039,rear,5.786,2.882,.217,tone);
    for(let i=0;i<3;i++){
      const y=.393+i*.806;
      B(u,y,rear-.256,5.821,.079,.53,oak,clear);
      for(let j=-3;j<=3;j++)handbag(F,u+j*.748,y+.079,rear-.318,levels[(i+j+5)%7],1.063,-1);
    }
    caseCounter(F,u+1.375,v-1.142,2.319,0xc9b791,.851);
    for(let j=-2;j<3;j++)B(u+1.375+j*.406,.914,v-1.152,.27,.083,.144,levels[j+3],clear);
  } else {
    B(u,.024,rear,5.778,2.912,.216,tone);
    topRail(F,u-1.339,.024,rear-.414,14,seed);
    topRail(F,u+1.312,.024,rear-.414,13,seed+3);
    stacked(F,u+.709,v-.921,3.12,5);
    topRail(F,u-1.666,.024,v-.947,7,seed+2);
  }
  F.person(u-.617,.023,v+.484,{h:1.612+.035*(seed%4),rotY:F.angle+.24,browse:true});
  F.person(u+1.128,.024,v-2.201,{h:1.691,rotY:F.angle-.228,browse:seed%3!==0});
}

export function firstFloorPassage(F,number) {
  const {K,L,W,Q,B,angle,person}=F;
  const wide=number===1,l=L/2;
  const market=wide?
    [[-18.51,25.61,'명랑안경','frames'],[-8.633,25.61,'레드페이스','wear'],[8.449,25.61,'웨스트우드','wear'],
     [18.867,25.61,'디스커버리','wear'],[32.641,25.61,'스포츠화','shoes']]:
    [[-19.647,25.795,'폴바셋','coffee'],[-9.572,25.795,'미소페','shoes'],[5.796,29.073,'헤지스','wear'],[16.711,29.073,'닥스','leather'],
     [25.897,29.073,'소다','shoes']];
  K.detail({name:number+'관 1층 주통로',floor:'1F',poly:Q(-l,11.977,l,W),y0:0,y1:4.8},()=>{
    for(let u=-l+15;u<l-5;u+=14)pillar(F,u,18.5,number);
    // Leave the complete upper and lower flights of the hall 1 escalator
    // clear, including their balustrades and the slab cut at the foot.
    const course=(y,v,h,d,mat)=>{
      const bank=L*.19+1.35;
      const pieces=wide&&v+d*.5>W/2-.84?
        [[-l+.52,bank-5.453],[bank+5.453,l-.52]]:[[-l+.52,l-.52]];
      for(const [a,b] of pieces)B((a+b)/2,y,v,b-a,h,d,mat,clear);
    };
    for(const v of [13.11,16.547]){
      course(.011,v,.012,.17,0x96826c);
      course(.023,v-.036,.003,.019,0xd8c79f);
    }
    course(4.263,14.674,.383,3.728,'newcore-plaster');
    for(const v of [12.755,16.625]){
      course(4.138,v,.326,.238,bone);
      course(4.123,v,.029,.154,warm);
    }
    for(let i=0;i<4;i++) {
      const w=(L-1.182)*.25;
      lightingTrack(F,-l+.591+(i+.5)*w,4.184,14.671,w-.119,Math.ceil(w/2.38),0x918876,warm);
    }
    for(const x of (wide?[-30.37,-5.189,30.887]:[-22.311,-7.921,21.337]))directory(F,x,14.682,number);
    for(const [i,x]of (wide?[-24.383,-11.33,3.916,32.447]:[-25.815,-11.703,17.218]).entries()){
      planterSeat(F,x,0,18.697,0x6a715e,i%3);
    }
    for(const x of (wide?[-26.77,-19.715,-7.748,5.816,11.752,29.419,36.423]:[-27.831,-13.712,-5.214,11.818,14.68,23.492])) {
      person(x,.007,16.049+Math.cos(x*.614)*.415,{rotY:angle+Math.PI+Math.sin(x*.27)*1.076,browse:true});
    }
    rearAisle(F,wide);
    const rear=wide?30.381:35.712;
    for(let x=-l+23;x<l-4;x+=9.746) {
      lightingTrack(F,x,4.412,rear,8.478,4,slate,light);
      if(!wide)lightingTrack(F,x,4.391,24.86,8.394,5,slate,light);
    }
    if(!wide)for(const x of [-6.26,5.62,16.371,25.652]){
      if(x>0)caseCounter(F,x,34.846,4.226,oak);
      else topRail(F,x,.01,34.871,17,4);
      if(x>0)for(let i=-3;i<=3;i++)handbag(F,x+i*.49,.96,34.821,levels[i+3],.911);
    }
  });
  for(const [i,[x,v,caption,kind]]of market.entries()){
    if(kind==='coffee')continue;
    const poly=Q(x-3.533,v-2.922,x+3.533,v+2.85);
    K.detail({name:number+'관 1층 '+caption,floor:'1F',poly,y0:0,y1:3.476},()=>indoorStall(F,x,v,[caption,kind],i));
    if(kind==='shoes')registerShelfSamples(F,caption,'loafer',Array.from({length:9},(_,j)=>[x+(j-4)*.45,.991,v+1.448]));
  }
}

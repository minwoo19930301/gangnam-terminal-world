// Small pieces are constructed in the shop's local frame and batched by K.
// Products are original colour and shape studies. No external menu images.
const cream=0xeee6d7,ink=0x262b29,silver={tex:'metal',color:0x9d9b95,gloss:.52};
const oak={tex:'wood',color:0xc09469},leather=0x705645,lit={tex:'emit',color:0xfff3db};
const leaf=[0x487047,0x899d55,0x425e35,0x637c45,0x789458];
const thread=[0x428183,0x864947,0x8e6858,0xc29258,0x57737d,0xc3ac8b];
const paper=0xf9f6eb;

export function plant(F,u,v,h,scale=1){
  const {T,K,P,angle,base}=F;
  const C=Math.cos(angle),S=Math.sin(angle);
  T(u,v,h,.174*scale,.287*scale,cream,12);
  T(u,v,h+.269*scale,.196*scale,.033*scale,0xbba587,14);
  T(u,v,h+.296*scale,.168*scale,.009*scale,0x59412a,12);
  T(u,v,h+.297*scale,.013*scale,.427*scale,0x71613c,6);
  const point=(a,z,y)=>{const [x,b]=P(u+a*scale,v+z*scale);return[x,base+h+y*scale,b];};
  for(let j=0;j<19;j++){
    const a=2.3999*j+u,c=Math.cos(a),s=Math.sin(a),r=.281-.006*j;
    const y=.329+.018*j,top=.267+.107*Math.sin(j*6.92);
    const center=point(0,0,y),mid=point(c*r*.624,s*r*.624,y+top*.793);
    const end=point(c*r,s*r,y+top*(.747+j*.032));
    for(const k of [-1,1]){
      const edge=point(c*r*.49+s*k*.051,s*r*.49-c*k*.051,y+top*.581);
      const n=[.53*(c*C-s*S),.848,-.53*(s*C+c*S)],p=[center,mid,end,edge];
      K.quad(leaf[(j+k+5)%5],p,n);
      K.quad(leaf[(j+3)%5],p,n.map(x=>-x));
    }
  }
}

export function coffee(F,u,v,h,i){
  const {T,B}=F;
  const c=i%3?cream:ink;
  T(u,v,h,.066,.011,cream,10);
  T(u,v,h+.011,.042,.069,c,11);
  T(u,v,h+.077,.045,.014,c,11);
  T(u,v,h+.088,.035,.006,0x724634,10);
  B(u+.052,v,h+.059,.031,.022,.017,c);
  B(u+.061,v,h+.032,.017,.022,.037,c);
  B(u+.052,v,h+.022,.031,.022,.014,c);
}

export function pos(F,u,v,h){
  const {B,T}=F;
  B(u,v,h,.269,.185,.019,ink);
  T(u,v,h+.017,.023,.157,silver,7);
  B(u,v,h+.129,.384,.071,.235,ink);
  B(u,v-.039,h+.154,.342,.019,.182,0x5f726e);
  for(let k=0;k<4;k++)B(u-.023,v-.052,h+.174+.041*k,.221-.023*k,.008,.014,k%2?cream:0xa4ba96);
  B(u+.282,v-.032,h,.142,.156,.09,slate);
  B(u+.282,v-.032,h+.088,.113,.117,.023,0x77928e);
  B(u+.282,v+.053,h+.058,.082,.012,.083,cream);
}

const slate=0x515453;
export function priceTab(F,u,v,h){
  F.B(u,v,h,.116,.047,.064,cream);
  F.B(u,v-.029,h+.039,.073,.008,.014,slate);
}

export function bottle(F,u,v,h,i=0,large=false){
  const {T,B}=F,r=large?.048:.035;
  const c=[0x3a4b35,0x542f2f,0x63583c,0x415241,0x332f32][i%5];
  const label=[0xe8dacf,0xb18656,0xd6bbaa,0x343735,0xe5ddd2][i%5];
  const height=large?.209:.163;
  T(u,v,h,r,height,c,8);
  T(u,v,h+height-.004,r*.812,.022,c,8);
  T(u,v,h+height+.014,r*.523,.088,c,7);
  T(u,v,h+height+.097,r*.617,.02,i%2?0x775148:0xaa8a54,7);
  T(u,v,h+.037,r+.002,height*.49,label,8);
  B(u,v-r-.002,h+.059,r*1.37,.009,.011,i%3?0x714838:cream);
}

export function loaf(F,u,v,h,n){
  const {B,T,D}=F,c=[0xb26e3e,0xc2915d,0xdbab65,0x976141][n%4];
  if(n%3===0){
    B(u,v,h,.133,.163,.115,c);
    for(const t of [-1,0,1])D(u,v+t*.056,h+.106,.082,.051,.051,c,8);
  }else if(n%3===1){
    for(let i=0;i<5;i++){
      const a=(i-2)*.429,r=.051-.007*Math.abs(i-2);
      D(u+Math.sin(a)*.122,v+.093*Math.cos(a)-.044,h+r*.37,r*1.226,r,r,c,7,true);
    }
  }else{
    T(u,v,h,.076,.029,c,9);
    D(u,v,h+.026,.079,.048,.074,c,8);
    for(const t of [-1,0,1])B(u+t*.032,v,h+.062-.007*Math.abs(t),.007,.067,.017,cream);
  }
}

export function lunch(F,u,v,h,type,seed){
  const {T,B,D}=F;
  B(u,v,h,.471,.326,.018,oak);
  const y=h+.018;
  T(u-.057,v,y,.129,.021,cream,11);
  if(type==='rolls'){
    for(let i=0;i<7;i++){
      const dx=(i%4-1.5)*.049,dt=i<4?-.037:.036,x=u+dx-.049,z=v+dt;
      T(x,z,y+.022,.026,.043,0x314231,8);
      T(x,z,y+.063,.021,.007,cream,8);
      T(x,z,y+.068,.009,.004,i%2?0xbe6b34:0xd7b044,6);
    }
  }else if(type==='pizza'){
    T(u-.059,v,y+.022,.134,.029,0xb97848,14);
    T(u-.059,v,y+.046,.12,.008,0xebcb7d,14);
    for(let n=0;n<7;n++)T(u-.061+Math.sin(n*2.391)*(.032+.009*n),v+.082*Math.cos(n*2.391),y+.053,.024,.009,0xa9442c,7);
  }else{
    const hot=type==='dining'||type==='rice';
    T(u-.05,v,y+.019,.104,.071,cream,12);
    T(u-.05,v,y+.077,.123,.021,cream,12);
    T(u-.05,v,y+.096,.116,.009,hot?0xb97f4a:0x819147,12);
    for(let i=0;i<10;i++){
      const angle=i*2.41+seed*.87,c=hot?[0x644438,0xc75936,cream,0x93a65b]:[0x4c7634,0xbe492e,0x849d4d,0xc1bc73];
      D(u-.05+Math.cos(angle)*(.021+.007*i),v+.082*Math.sin(angle),y+.094,.029,.023,.028,c[i%4],6);
    }
  }
  for(const side of [-1,1])B(u+.163+side*.009,v+.038,y,.006,.218,.009,silver);
  T(u+.117,v-.098,y,.043,.014,cream,8);
  T(u+.117,v-.098,y+.013,.035,.021,0x8c5539,8);
}

export function pendant(F,u,v,h,shade=leather){
  const {T,D}=F;
  T(u,v,h+.092,.011,3.313-h,ink,7);
  T(u,v,h+.096,.046,.071,silver,8);
  D(u,v,h,.177,.138,.177,shade,12);
  T(u,v,h-.007,.164,.021,lit,12);
}

export function seat(F,u,v,side,tone=leather){
  const {B}=F;
  B(u,v,.408,.482,.464,.071,tone,true);
  for(const m of [-1,1]){
    for(const n of [-1,1])B(u+m*.199,v+n*.189,.009,.037,.037,.427,ink);
    B(u+m*.192,v+side*.188,.393,.031,.044,.396,ink);
  }
  B(u,v+side*.197,.661,.473,.069,.257,tone);
  B(u,v+side*.197,.906,.467,.074,.024,oak);
}

export function lowShelf(F,u,v,h,w,n,type='dry'){
  const {B,T}=F;
  const count=Math.max(2,Math.floor(w/.301));
  B(u,v+.136,h+.039,w,.096,n*.378+.06,F.lining);
  for(let j=0;j<n;j++){
    const rise=h+j*.378;
    B(u,v,rise,w,.354,.043,oak);
    B(u,v-.178,rise+.017,w,.019,.019,F.accent);
    for(let i=0;i<count;i++){
      const x=u+(i+.5-count*.5)*w/count,tone=thread[(j*2+i)%thread.length];
      if(type==='wine')bottle(F,x,v,rise+.045,j+i,true);
      else if(type==='baked')loaf(F,x,v-.017,rise+.044,j+i);
      else if(type==='beauty'){
        T(x,v-.047,rise+.044,.059,.122+.047*(i%3),tone,7);
        T(x,v-.047,rise+.16+.047*(i%3),.041,.042,cream,7);
      }else{
        const h=.118+.031*((i+3*j)%5);
        B(x,v-.031,rise+.043,.221,.215,h,tone);
        B(x,v-.144,rise+.077,.137,.017,.062,cream);
        B(x,v-.157,rise+.093,.094,.013,.017,ink);
      }
      if((i+j)%3===0)priceTab(F,x,v-.136,rise+.041);
    }
  }
}

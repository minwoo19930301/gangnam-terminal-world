import {officeSofa,readingTable} from './lebon-upholstery.js';
// Directory source: historical floor-board transcriptions in research.
// The left/centre/right room order is estimated. No tenant names are
// assigned to the unspecified eighth-floor offices.
const trim={solid:false},oak={tex:'wood',color:0xb99372},ash={tex:'wood',color:0x7f5c45};
const frame=0x575550,ink=0x242c2e,steel=0x9c9c95,gold=0xb19c6a,blue=0x415d69;
const white=0xf6f3ec,plaster=0xe9e6de,beige=0xc7bba0,slate=0x626760;
const light={tex:'emit',color:0xfff2d5},cool={tex:'emit',color:0xe7f4f8},brushed={tex:'metal',color:0xb6bab9};
const palette=[0x535e58,0x946860,0xb59167,0x737f8a,0x455260,0xeee3cb];
const pi=Math.PI;

// All calls use the local floor as zero. The elbow in the stair wall and
// the two existing 2-metre doors stay clear on both levels.
function local(L,fi){
  const {K,P,R,beam,box,cyl,sign}=L,y=L.floors[fi].y;
  const B=(u,v,h,w,d,t,c)=>box(u,v,y+h,w,d,t,c,trim);
  const T=(u,v,h,r,t,c,n=9)=>cyl(u,v,y+h,r,t,c,{...trim,seg:n});
  const solid=(u,v,h,w,d,t,c)=>box(u,v,y+h,w,d,t,c);
  const rod=(a,b,w,c)=>beam([a[0],a[1],a[2]+y],[b[0],b[1],b[2]+y],w,c);
  const S=(text,u,v,h,w,t,face='N',opts={})=>sign(text,u,v,h+y,w,t,face,{padding:.039,...opts});
  const person=(u,v,r,o={})=>{
    const [x,z]=P(u,v);
    K.person(x,y+.014,z,{rotY:R+r,...o});
  };
  return {L,y,B,T,S,rod,solid,person,fi};
}

function ceiling(F,x,v,w,d,tint=false){
  const {B}=F;
  B(x,v,3.651,w,d,.113,'lb-ceiling-grid');
  const rows=Math.max(1,Math.floor(d/3.91)),cols=Math.max(1,Math.floor(w/4.31));
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const a=x-w*.5+(i+.5)*w/cols,b=v-d*.5+(j+.5)*d/rows;
    B(a,b,3.604,1.663,.628,.067,steel);
    B(a,b,3.597,1.518,.519,.029,tint?light:cool);
    if((i+j)%3===2){
      B(a+.44,b+1.117,3.592,.553,.505,.072,plaster);
      for(let k=0;k<5;k++)B(a+.44,b+.974+k*.074,3.583,.364,.033,.015,steel);
    }
  }
}
function glazing(F,u0,u1,v,door,name,c){
  const {B,solid,S,fi}=F;
  const span=1.289;
  for(const [a,b]of [[u0,door-span],[door+span,u1]]){
    const w=b-a,x=(a+b)/2;
    solid(x,v,.024,w,.136,.84,c);
    B(x,v,.036,w,.176,.147,frame);
    solid(x,v,.866,w,.057,1.783,'glass');
    solid(x,v,2.649,w,.151,1.197,plaster);
    B(x,v,.83,w,.169,.081,steel);
    B(x,v,1.422,w,.068,.159,0xb5bdb7);
    const n=Math.max(1,Math.round(w/1.741));
    for(let i=0;i<=n;i++)B(a+i*w/n,v,.838,.052,.109,1.827,c);
  }
  for(const s of [-1,1])B(door+s*span,v,.039,.095,.182,2.806,c);
  B(door,v,2.583,2.756,.18,.121,c);
  solid(door,v,2.701,2.712,.128,1.079,plaster);
  const bar=fi===7?4.906:3.827;
  B(door,v-.125,2.763,bar,.144,.669,c);
  B(door,v-.199,2.733,bar+.129,.063,.049,gold);
  S(name,door,v-.217,3.097,bar-.182,.435,'N',{fg:'#f8eed9'});
  B(door,v-.263,3.442,bar,.173,.076,c);
  B(door,v-.286,3.431,bar-.071,.061,.029,light);
  B(door,v,.011,2.534,.396,.016,steel);
  for(const s of [-1,1])B(door+s*.984,v+.09,2.691,.047,.061,.281,frame);
}

function cabinet(F,u,v,width,tall=false,open=false){
  const {B,solid,T}=F;
  const h=tall?1.926:.871;
  solid(u,v,.023,width,.655,h,ash);
  B(u,v,h+.021,width+.089,.722,.073,oak);
  const count=Math.ceil(width/.75);
  for(let i=0;i<count;i++){
    const w=width/count,x=u-w*(count-1)*.5+i*w;
    if(open){
      B(x,v-.333,.168,w-.019,h>1?.059:.021,h-.174,frame);
      for(let j=0;j<4;j++){
        const t=.146+h*.231*j;
        B(x,v-.418,t,w,.214,.053,oak);
        for(let k=0;k<4;k++){
          const a=x+(k-1.5)*w*.188,m=(k+j*3+i)%palette.length;
          B(a,v-.449,t+.049,w*.175,.129,.263+.046*(m%3),palette[m]);
          B(a,v-.519,t+.092,w*.157,.016,.029,white);
        }
      }
    }else{
      B(x,v-.362,.123,w-.022,.069,h-.159,tall?plaster:oak);
      B(x,v-.411,h*.763,w*.431,.038,.027,gold);
      if(!tall)B(x,v-.396,h*.626,w-.066,.019,.016,edgeBrown);
    }
  }
}
const edgeBrown=0x785540;

function seat(F,u,v,c,front=1){
  const {B,T}=F;
  B(u,v,.389,.523,.493,.097,c);
  B(u,v-front*.219,.506,.495,.082,.447,c);
  T(u,v,.113,.045,.317,ink);
  for(const s of [-1,1]){
    B(u+s*.238,v,.443,.037,.05,.235,frame);
    B(u+s*.238,v,.661,.052,.261,.041,frame);
    B(u,v+s*.186,.068,.511,.071,.053,frame);
    for(const d of [-1,1])B(u+s*.219,v+d*.182,.014,.069,.051,.063,ink);
  }
  B(u,v,.088,.061,.421,.049,ink);
}

function screen(F,u,v,h,front=1){
  const {B}=F,face=front>0?1:-1;
  B(u,v,h,.368,.213,.036,ink);
  B(u,v,h+.019,.061,.081,.189,steel);
  B(u,v,h+.162,.678,.061,.409,ink);
  B(u,v+face*.037,h+.18,.628,.012,.357,0x7d979f);
  for(let j=0;j<4;j++)B(u+.044,v+face*.053,h+.443-.064*j,.391-.055*((j+2)%3),.018,.024,j%2?0xcbd1bf:0xb1c5cd);
  B(u-.021,v+face*.233,h,.417,.139,.024,ink);
  B(u+.311,v+face*.203,h,.071,.09,.034,frame);
}

// Finish both faces of the two transverse partitions. The doors at
// v=16..18 stay clear. A cork notice rail, pencilled scheduling grid and
// clip-on diffuser distinguish the work rooms from the front glazing.
function partition(F,x,sign,tint,short=false){
  const {B}=F;
  const wall=(v,h,d,t,off,w,c)=>B(x+sign*off,v,h,w,d,t,c);
  for(const [v,d]of [[12.963,5.746],[short?20.423:24.979,short?4.411:13.642]]){
    wall(v,.031,d,.19,.115,.103,tint);
    wall(v,3.152,d,.127,.119,.097,oak);
    wall(v,3.147,d-.115,.028,.169,.031,light);
  }
  for(const v of [15.966,18.028])wall(v,.008,.088,2.786,.11,.144,ash);
  wall(17,2.761,2.163,.113,.12,.157,tint);
  wall(17,2.801,1.728,.019,.209,.039,brushed);
  wall(13.213,1.129,3.829,1.436,.144,.143,tint);
  wall(13.213,1.208,3.72,1.274,.227,.064,0xad8b6b);
  wall(13.213,1.125,3.874,.079,.189,.236,brushed);
  for(let k=0;k<7;k++){
    const z=11.691+k*.507,h=1.389+.032*(k%3);
    wall(z,h,.441,.881,.267,.019,k%3===0?0xe3ddca:white);
    wall(z,h+.728,.367,.086,.286,.022,k%2?tint:0xa08474);
    wall(z,h+.808,.049,.044,.303,.021,brushed);
    for(let j=0;j<5;j++)wall(z-.032,h+.172+j*.101,.206+.055*Math.cos(k+j),.018,.286,.018,0x88867f);
  }
  wall(13.213,2.568,3.856,.084,.193,.178,brushed);
  wall(13.213,2.557,3.581,.015,.273,.051,cool);
  if(short)return;
  wall(24.416,1.112,3.911,1.57,.184,.118,brushed);
  wall(24.416,1.161,3.809,1.468,.249,.021,plaster);
  for(let k=0;k<=7;k++){
    const z=22.701+k*.489;
    wall(z,1.232,.012,1.29,.265,.013,steel);
    if(k<7){
      wall(z+.231,2.357,.407,.119,.278,.014,palette[k%5]);
      for(let j=0;j<4;j++)if((j+k)%3!==0)wall(z+.204,1.329+.258*j,.296,.09,.278,.013,palette[(k+j+2)%5]);
    }
  }
  for(let k=0;k<5;k++)wall(24.416,1.247+k*.267,3.432,.014,.265,.011,steel);
  wall(24.416,1.111,3.945,.042,.254,.146,brushed);
}
function supplies(F,u,v){
  const {B,T}=F;
  B(u,v,1.076,.447,.291,.083,0x968263);
  for(let i=0;i<3;i++)B(u,v,1.154+.017*i,.414,.267,.018,i===1?blue:white);
  T(u-.347,v,1.074,.069,.137,brushed);
  for(let k=-1;k<=1;k++)T(u-.349+k*.036,v+.021*k,1.203,.009,.069+.052*(1+k),palette[2+k],6);
}

function clinic(F){
  const {B,T,S,person,solid}=F;
  partition(F,15,-1,0x5a6859);
  glazing(F,.473,14.941,10,7.497,'서초피브로한의원',0x5a6859);
  ceiling(F,7.666,21.041,14.283,21.776,true);
  const x=7.513,z=12.734;
  solid(x,z,.011,4.092,.866,.926,oak);
  B(x,z,.933,4.243,.947,.139,plaster);
  B(x,z-.419,.109,4.018,.068,.116,ash);
  for(let j=0;j<21;j++)B(x-1.909+j*.191,z-.449,.194,.029,.032,.709,0xcaa888);
  B(x,z-.474,.369,1.451,.036,.331,0xbda17f);
  S('접수',x,z-.511,.528,1.198,.213,'N',{fg:'#514333'});
  supplies(F,x-.953,z);
  screen(F,x+1.319,z,1.076,1);
  person(8.691,13.567,pi+.137,{outfit:'shirt',shirt:0xe7e0d0,pants:0x4e5146});
  B(x,14.862,.025,5.811,.164,3.494,ash);
  for(let j=0;j<8;j++)B(x-2.436+.696*j,14.757,.173,.621,.066,3.232,oak);
  B(x,14.717,1.812,4.499,.14,.991,0xe5d8bf);
  S('서초피브로한의원',x,14.62,2.314,3.895,.438,'N',{fg:'#554537'});
  for(const s of [-1,1]){
    const u=x+s*4.613;
    solid(u,14.663,0,2.786,.71,.394,0x725641);
    B(u,14.663,.384,2.847,.724,.091,0x887965);
    B(u,14.979,.436,2.806,.139,.576,0x887965);
    person(u-.101,14.618,pi+s*.154,{sit:true,h:s<0?1.647:1.723,outfit:'knit',shirt:s<0?0x53706d:0x835d52});
  }
  // A simple glazed consulting row behind a clear transverse aisle.
  for(const u of [3.245,7.551,11.865]){
    solid(u,26.4,0,1.272,3.197,.611,ash);
    B(u,26.402,.607,1.347,3.261,.184,ivory);
    B(u,27.494,.785,1.097,.634,.157,linen);
    for(const s of [-1,1])B(u+s*.631,26.387,.281,.083,2.226,.118,brushed);
    B(u,21.032,2.442,1.943,.132,.398,0x657264);
    S('상담실',u,20.938,2.653,1.628,.283,'N',{fg:'#ffffef'});
    for(const side of [-1,1]){
      B(u+side*.761,21.032,2.831,.039,.037,.84,frame);
      solid(u+side*1.497,21.032,.046,1.197,.091,2.753,'glass');
      B(u+side*1.499,21.032,1.161,1.216,.112,.129,0x96aba3);
      B(u+side*1.499,21.032,.024,1.224,.124,.117,ash);
    }
    cabinet(F,u,30.643,3.421);
  }
  for(const x of [5.433,9.746]){
    solid(x,25.933,.03,.112,9.916,2.832,plaster);
    B(x,25.938,2.838,.143,9.919,.109,ash);
  }
}
const linen=0xcac5ae,ivory=0xf1edda;

function culinary(F){
  const {B,T,S,solid,person}=F;
  glazing(F,15.074,30.914,10,23.131,'하선정요리학원',0x87543c);
  ceiling(F,23.003,21.099,15.781,21.94,true);
  partition(F,15,1,0x70574e);
  partition(F,31,-1,0x70574e);
  const deco=[0x647b42,0xac4531,0xe6b779,0x584936];
  function island(x,z,k){
    solid(x,z,.017,4.682,1.523,.843,oak);
    B(x,z,.857,4.805,1.592,.111,ivory);
    B(x,z,.013,4.637,1.496,.113,frame);
    B(x,z,2.678,2.014,1.033,.233,brushed);
    B(x,z,2.913,1.027,.58,.761,steel);
    B(x,z,2.652,1.401,.442,.043,ink);
    B(x,z,2.641,1.297,.144,.022,light);
    for(const s of [-1,1]){
      for(const t of [-1,1]){
        const a=x+s*1.122,b=z+t*.499;
        B(a,b,.967,.941,.49,.048,0x363938);
        T(a,b,1.011,.182,.031,frame,14);
        if((t+s+k)%3){
          T(a,b,1.042,.162,.158,brushed,14);
          T(a,b,1.194,.167,.029,inox,14);
          T(a,b,1.219,.15,.019,0x666b68,12);
          B(a+s*.203,b,1.145,.116,.031,.038,ink);
          B(a,b,1.231,.088,.086,.041,ink);
        }
        B(x+s*1.718,b,.967,.49,.418,.038,ash);
        T(x+s*1.71,b,1.009,.141,.069,plaster,12);
        for(let j=0;j<4;j++){
          const u=x+s*1.706+.061*Math.cos(j*2.513);
          T(u,b+.064*Math.sin(j*2.513),1.076,.025+j*.003,.042,deco[(k+j)%4],6);
        }
      }
      B(x,z+s*.771,.167,4.541,.044,.639,0x986c51);
      for(let j=-2;j<=2;j++){
        B(x+j*.869,z+s*.804,.612,.336,.043,.022,brushed);
        B(x+.418+j*.869,z+s*.809,.174,.018,.017,.634,edgeBrown);
      }
    }
    for(let i=0;i<4;i++){
      const a=x-.266+i*.177;
      T(a,z-.061,.969,.064,.138,deco[i],8);
      T(a,z-.061,1.104,.062,.039,plaster,8);
    }
  }
  for(const x of [19.066,27.037])for(const z of [13.569,22.662,26.844]){
    island(x,z,Math.round(x+z)%4);
  }
  cabinet(F,23.177,30.798,12.827);
  B(23.144,30.893,1.244,7.153,.282,1.74,ink);
  S('하선정요리학원',23.144,30.728,2.22,6.674,.487,'N',{fg:'#f6e3bd'});
  for(let j=0;j<4;j++){
    const x=j%2?18.164:27.337,z=12.268+j%3*9.311;
    if(j===2)continue;
    person(x,z,.251*j,{outfit:'shirt',h:1.621+.031*j,shirt:j===1?0xd0c7ae:0xeeeae4,pants:0x494238});
  }
  person(26.033,28.621,pi+.021,{outfit:'suit',shirt:0x547064,pants:0x293531});
}
const inox=0xbcc0b9;

function roomOffice(F,section){
  const {B,T,person,solid,S,fi}=F;
  const x=section===0?7.714:section===1?23.283:38.124,z=13.376;
  const a=[.431,15.063,31.07][section],b=[14.951,30.914,45.893][section];
  const name=fi===7?'(주)항진 T&D':['사무실','업무 공간','회의실'][section];
  const color=[0x66544d,0x475362,0x485b5c][section];
  glazing(F,a,b,10,x,name,color);
  if(section!==0)partition(F,section===1?15:31,1,color,section===2);
  if(section!==2)partition(F,section===0?15:31,-1,color);
  const max=section===2?22.745:31.975;
  ceiling(F,(a+b)*.5,(10.13+max)*.5,b-a,max-10.131);
  if(section===2){
    // A single long table and eight seats provide a view through the
    // hall-side glazing. Pedestrians use the wide crossing to its south.
    solid(x,z,.048,5.918,1.202,.689,ash);
    B(x,z,.737,6.209,1.561,.128,oak);
    B(x,z,.865,3.433,.172,.029,brushed);
    for(let j=0;j<4;j++)for(const s of [-1,1]){
      const u=x+(j-1.5)*1.301;
      seat(F,u,z+s*1.181,0x544b44,-s);
      B(u,z+s*.484,.868,.496,.332,.012,j%3?ivory:frame);
      T(u+.384,z+s*.414,.866,.062,.144,j%2?blue:white,10);
      T(u+.384,z+s*.414,1.008,.054,.006,0x694d35,10);
    }
    person(x+.644,z+1.18,pi-.176,{sit:true,h:1.714,outfit:'suit',shirt:0x474952});
    person(x-1.975,z-1.18,.114,{sit:true,h:1.658,outfit:'shirt',shirt:0xacada6});
    solid(39.17,21.849,.041,9.051,.199,3.266,oak);
    B(39.16,21.673,.902,4.816,.152,2.061,ink);
    S(name,39.172,21.531,1.933,4.351,1.709,'N',{fg:'#eff1f0',bg:'#375158'});
    cabinet(F,39.151,21.248,6.079);
    return;
  }
  for(const side of [-1,1]){
    const u=x+(section===0?3.621:4.017)*side;
    for(const v of [13.62,21.946,26.739]){
      solid(u,v,.019,4.453,1.435,.674,0xd7d4c8);
      B(u,v,.699,4.709,1.662,.071,oak);
      B(u,v,.777,4.546,.091,.585,section===0?0x8e8175:0x717f88);
      B(u,v,1.337,4.569,.094,.04,steel);
      for(const s of [-1,1]){
        B(u+s*2.21,v,.766,.058,1.737,.519,steel);
        B(u,v+s*.417,.767,.067,.773,.423,slate);
        for(const t of [-1,1]){
          const a=u+1.176*t,b=v+s*.298;
          screen(F,a,b,.773,s);
          seat(F,a,v+s*1.203,0x565d60,-s);
          B(a+.601,b,.777,.256,.298,.047,white);
          B(a+.601,b,.824,.248,.293,.013,blue);
        }
      }
    }
    const n=side>0?3:1;
    person(u+1.172,14.813,pi+side*.117,{sit:true,h:1.662+side*.033+section*.022,outfit:'shirt',shirt:palette[n]});
    person(u-1.161,20.744,.079*side,{sit:true,h:1.708-side*.028-section*.018,outfit:'suit',shirt:palette[5-n]});
    person(u-.09,24.212,1.27*side,{h:1.705,shirt:palette[section+n],outfit:'shirt'});
  }
  cabinet(F,x,31.022,10.393,true,true);
  B(x,30.824,2.312,4.912,.161,.527,color);
  S(name,x,30.702,2.567,4.391,.307,'N',{fg:'#f2f3ee'});
}

function serviceStrip(F){
  const {S,T,B,fi,person,solid}=F;
  ceiling(F,17.339,35.089,33.586,5.989,fi===7);
  // Separate break area on the rear return, without claiming a food tenant.
  cabinet(F,10.129,37.259,12.587);
  const x=8.638,z=37.034;
  B(x,z,.976,.753,.441,.094,ink);
  B(x,z+.067,1.032,.739,.203,.391,steel);
  B(x,z,1.356,.777,.431,.142,ink);
  for(const s of [-1,1]){
    T(x+s*.201,z-.073,1.063,.079,.132,s<0?ivory:blue);
    T(x+s*.201,z-.073,1.19,.064,.018,0x583c25);
    B(x+s*.201,z-.026,1.292,.031,.093,.073,brushed);
  }
  for(let j=0;j<3;j++){
    const a=19.633+4.179*j;
    officeSofa(F,a,j);
    solid(a,35.671,.057,1.758,.579,.336,ash);
    B(a,35.672,.384,1.921,.669,.081,oak);
    readingTable(F,a,j);
  }
  person(19.142,37.061,pi+.125,{sit:true,h:fi===7?1.687:1.634,outfit:'knit',shirt:fi===7?0x776b5a:0x9a8062});
  person(27.901,37.015,pi-.228,{sit:true,h:fi===7?1.731:1.716,outfit:'shirt',shirt:0xb3b7b6});
  person(13.066,36.171,-.213,{browse:true});
}

export function officeFloors(L){
  const {K,rect,floors}=L;
  for(const fi of [7,8]){
    const f=floors[fi],y=f.y,y1=fi===7?33.4:38;
    const F=local(L,fi);
    const groups=[
      [[.351,9.684,14.973,31.981],fi===7?'서초피브로한의원':'서측 업무 공간',fi===7?clinic:a=>roomOffice(a,0)],
      [[15.057,9.684,30.957,31.98],fi===7?'하선정요리학원':'중앙 업무 공간',fi===7?culinary:a=>roomOffice(a,1)],
      [[31.081,9.684,45.971,22.898],fi===7?'항진 T&D':'회의실',a=>roomOffice(a,2)],
      [[.412,32.067,34.294,38.103],'휴게실',serviceStrip],
    ];
    for(const [coordinates,label,build]of groups){
      const poly=rect(...coordinates);
      K.detail({name:f.label+' · '+label,floor:f.label,poly,y0:y,y1,visibleFrom:L.displaySight(fi,poly)},()=>build(F));
    }
  }
}

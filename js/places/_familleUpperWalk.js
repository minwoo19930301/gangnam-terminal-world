// 2F from the escalator landing to FP203 and the garden. Preserve the
// bar model and the 3.04 m corridor agreed with the hotel retaining walls.
import {bayFrame,bronze,gold,brushed,blackened,opal,walnut,leafSpray,contact,cafeCup} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';

const side=[-1,1],ink={color:0x292824,gloss:.341},green=0x315448;
const silver={color:0xb6b8b0,gloss:.478},steel={color:0x6e6b65,gloss:.444};
const trim={tex:'wood',color:0x70442c,scale:[1.7,1.45]},oak={tex:'wood',color:0xb38d63,scale:[1.213,1.728]};
const white={tex:'emit',color:0xfff8ea},crystal={tex:'emit',color:0xffe3b3};
const canvas=0xe8dfd0,jade=0x496455,linen=0xeee7d6;
const pot=[[.742,0],[.712,.17],[.943,.51],[1,.974],[.922,1],[.848,.978],[.812,.931]];

function ceilingSlot(k,u,v,wide){
  const f=k.frame(u,v);
  f.box(0,0,3.108,.151,wide,.126,trim);
  f.box(0,0,3.076,.181,wide,.054,bronze);
  f.box(0,0,3.038,.226,wide,.048,blackened);
  f.box(0,0,3.018,.163,wide-.164,.026,brushed);
  f.box(0,0,3.011,.121,wide-.419,.016,white);
  for(const m of side){
    const edge=m*(wide*.5-.526);
    f.box(0,edge,2.952,.283,.118,.168,ink);
    f.box(0,edge,2.909,.21,.082,.05,gold);
  }
}

function archedLamp(k,u,v,angle){
  const f=k.frame(u,v,angle);
  const shade={color:0x3c4142,gloss:.227};
  f.box(0,0,.017,.197,.135,3.126,bronze);
  f.box(0,.034,.083,.135,.139,2.896,trim);
  f.box(0,.108,.311,.038,.026,2.381,gold);
  f.box(0,.063,.036,.218,.237,.235,shade);
  f.box(0,.087,.247,.211,.198,.074,brushed);
  f.box(0,.038,2.842,.277,.2,.231,brushed);
  f.box(0,.044,2.968,.318,.233,.073,bronze);
  for(const h of [1.712,2.23]){
    f.box(0,.122,h,.175,.216,.061,ink);
    f.disk(0,.193,h-.023,.108,.082,gold,10);
  }
  f.disk(0,.193,1.767,.088,.457,opal,12);
  for(const m of side)f.box(m*.076,.241,1.707,.013,.016,.571,bronze);
}

function readingBench(k,u,v,j){
  const f=k.frame(u,v);
  contact(k.K,f,0,.371,3.806,1.301);
  f.box(0,.366,.058,2.461,.526,.384,trim,true);
  f.box(0,.414,.431,2.587,.584,.076,0x688177);
  f.box(0,.137,.478,2.607,.143,.512,jade);
  f.box(0,.109,.901,2.706,.211,.084,walnut);
  f.box(0,.628,.107,2.54,.087,.049,bronze);
  f.box(0,.638,.389,2.654,.086,.051,brushed);
  f.box(0,.632,.348,2.539,.031,.027,crystal);
  for(let i=-4;i<=4;i++){
    f.box(i*.276,.211,.545,.022,.02,.341,0x42584e);
    f.box(i*.276,.183,.821,.035,.061,.046,0x627c71);
  }
  for(const m of side){
    f.box(1.281*m,.357,.042,.104,.551,.474,walnut);
    f.box(1.28*m,.324,.488,.108,.57,.056,bronze);
    f.box(1.28*m,.17,.545,.048,.065,.322,brushed);
  }
  if(j!==1){
    const x=u+(j===0?.581:-.438);
    k.client(x,v+.463,k.S-.077,[0x72483c,0x73544c,0x4c6352,0x907465][j],'knit',true,1.692);
    if(j===2)k.client(x+.865,v+.453,k.S+.164,0x566474,'suit',true,1.74);
  }
}

function seatEndPlanter(k,u){
  const f=k.frame(u,20.914);
  f.box(0,.125,.029,.391,.414,.671,0x3d4e49,true);
  f.box(0,.231,.09,.416,.313,.571,k.reeds);
  f.box(0,.167,.631,.493,.534,.067,bronze);
  f.box(0,.173,.683,.418,.433,.034,0x3f3224);
  leafSpray(k.K,f,k.rod,0,.161,.708,.663);
}

// Plates around the resting bays are ornamental studies of the canopy,
// entirely drawn here. They carry no shop or event claims.
function canopyInlay(k,frame,j,size=1){
  const f=frame;
  f.box(0,.031,1.23,2.35*size,.059,1.41,bronze);
  f.box(0,.076,1.272,2.264*size,.066,1.322,linen);
  const bg=[0x3d5c54,0x364450,0x713d2e,0x775831][j%4];
  f.box(0,.124,1.361,2.057*size,.054,1.143,bg);
  const x=-.094*(j-1),p=(a,r)=>f.xyz(x+Math.cos(a)*r*.923*size,.156,1.702+Math.sin(a)*r*.732);
  for(const r of [.222,.661,.89,1]){
    for(let i=0;i<13;i++){
      k.rod(p(i*Math.PI/13,r),p((i+1)*Math.PI/13,r),.012,r===1?linen:brushed);
    }
  }
  for(let i=0;i<14;i++){
    const a=i*Math.PI/13;
    k.rod(p(a,.223),p(a,.99),.015,gold);
    if(i<13){
      k.rod(p(a,.894),p(a+Math.PI/13,.663),.009,brushed);
      k.rod(p(a,.663),p(a+Math.PI/13,.223),.009,brushed);
    }
  }
  for(let i=-4;i<=4;i++)f.box(i*.187*size+x,.151,1.496,.014,.021,.204,brassLine);
  for(const h of [1.495,1.693])f.box(x,.156,h,1.8*size,.022,.012,gold);
  f.box(0,.101,2.694,2.409*size,.352,.076,timberLine);
  f.box(0,.218,2.652,2.144*size,.075,.043,opal);
}
const brassLine={color:0xc7ae7b,gloss:.441},timberLine={tex:'wood',color:0x4d372b};

function sideLight(k,u,v,angle,design){
  const f=k.frame(u,v,angle);
  const tint=[0xc7916b,0xaaba9b,0x779182,0xcbac78][design%4];
  const rod=k.rod;
  // A small ledge carries pottery behind an etched transom. Brass edge
  // rails project only 26.5 cm into the 3.04 m gallery.
  f.box(0,0,.023,2.603,.164,2.689,walnut);
  f.box(0,.086,.379,2.49,.139,2.269,linen);
  f.box(0,.114,.451,2.399,.113,2.114,tint);
  f.box(0,.077,.065,2.688,.228,.201,blackened);
  f.box(0,.093,.25,2.659,.258,.052,bronze);
  f.box(0,.172,.713,2.586,.321,.129,k.limestone);
  for(const m of side){
    f.box(m*1.193,.173,.447,.044,.157,2.158,bronze);
    f.box(m*1.101,.168,.449,.019,.135,2.145,brassLine);
    f.box(m*.44,.15,.447,.051,.112,2.096,blackened);
  }
  for (const x of [-.829,.829]){
    for(let h=0;h<8;h++){
      const z=.26,y=1.086+h*.172;
      rod(f.xyz(x-.213,z,y),f.xyz(x+.217,z,y+.176),.012,brassLine);
      rod(f.xyz(x+.214,z,y),f.xyz(x-.212,z,y+.176),.012,brassLine);
    }
  }
  const outline=[[.594,0],[.73,.12],[1,.451],[.93,.647],[.39,.803],[.213,1]];
  vessel(k.K,f,0,.206,.833,.119,.371,outline,0xeee7ce,10);
  leafSpray(k.K,f,rod,0,.197,1.204,.693);
  f.box(0,.134,2.641,2.695,.242,.076,bronze);
  f.box(0,.202,2.584,2.503,.141,.062,opal);
  f.box(0,.081,2.702,2.691,.192,.229,k.reeds);
  f.box(0,.345,.791,2.461,.012,1.786,k.glass);
}


function hangingSign(k,u,labels){
  const f=k.frame(u,22.197,k.E),g=k.frame(u,22.197,k.W);
  f.box(0,0,2.304,2.72,.126,.551,ink);
  f.box(0,0,2.325,2.663,.141,.503,green);
  for(const h of [2.296,2.849])f.box(0,0,h,2.763,.155,.025,gold);
  for(const m of side){
    f.box(m*.989,0,2.871,.028,.031,.353,bronze);
    f.box(m*.99,0,3.105,.151,.129,.091,blackened);
  }
  f.sign(labels,0,.078,2.583,2.521,.444,'#fff2d9',{pxPerM:212});
  g.sign('↑  이비티 피자   ·   2층 식당가',0,.078,2.583,2.538,.236,'#fff6e7',{pxPerM:227});
}

// Three different panel rhythms keep the terminal side, open bar and
// garden side recognisable from either direction.
export function coffeeStreet(k){
  const edges=[14.512,17.126,19.757,22.447,26.208,29.997,33.782,37.547,40.428,43.311,46.186,49.039,51.945];
  const north=20.776,south=23.631;
  for(const [j,a,b]of [[0,0,3],[1,3,7],[2,7,12]]){
    const u0=edges[a],u1=edges[b],width=u1-u0;
    k.detail(['빈브라더스 앞 회랑','카페 맞은편 가죽 긴의자','정원 연결 중간 회랑'][j],u0,20.62,u1,23.747,()=>{
      const f=k.frame((u0+u1)*.5,22.196);
      f.box(0,0,3.15,width,1.383,.056,linen);
      for(const m of side){
        f.box(0,m*.827,3.071,width,.206,.142,k.reeds);
        f.box(0,m*.742,3.027,width,.073,.052,gold);
        f.box(0,m*1.178,3.134,width,.454,.059,canvas);
        f.box(0,m*1.33,3.019,width,.193,.168,bronze);
        f.box(0,m*1.28,2.993,width,.082,.031,opal);
        f.box(0,m*.938,.004,width,.082,.01,trim);
        f.box(0,m*.865,.009,width,.026,.009,brushed);
        if(j===1&&m===1)continue;
        f.box(0,m*1.355,.021,width,.228,.148,0x4d453e);
        f.box(0,m*1.311,.153,width,.158,.052,brushed);
      }
      for(let i=a;i<b;i++){
        const u=edges[i],mid=(u+edges[i+1])*.5;
        ceilingSlot(k,u,22.195,2.904);
        archedLamp(k,u,north,k.S);
        if(i<4||i>=7)archedLamp(k,u,south,k.N);
        const q=k.frame(mid,22.21);
        for(const m of side){
          q.disk(m*.354,0,3.054,.129,.137,bronze,12);
          q.disk(m*.354,0,3.041,.103,.031,white,12);
          q.disk(m*.354,0,3.022,.068,.021,opal,12);
        }
        for(let z=-3;z<=3;z++)q.box(0,.049*z,3.132,.741,.018,.031,0x514b46);
        if(j===1){
          readingBench(k,mid,north+.002,i-a);
          canopyInlay(k,k.frame(mid,north,k.S),i-a,1.162);
          if(i!==a)seatEndPlanter(k,u);
        }else{
          const rot=i%2?k.N:k.S,v=i%2?south:north;
          sideLight(k,mid,v,rot,i);
          const g=k.frame(mid,i%2?north:south,i%2?k.S:k.N);
          g.box(0,.027,.18,2.268,.089,.652,k.reeds);
          g.box(0,.09,.703,2.305,.124,.112,oak);
          g.box(0,.129,.793,2.332,.129,.064,gold);
          canopyInlay(k,g,(i+j)%4,.977);
        }
      }
      if(j===0)hangingSign(k,15.262,['↑  빈브라더스','신세계아카데미  ·  서초구 육아나눔터']);
      if(j===2){
        ceilingSlot(k,u1,22.195,2.898);
        archedLamp(k,u1,north,k.S);archedLamp(k,u1,south,k.N);
        hangingSign(k,49.489,['↑  신세계아카데미','서초구 육아나눔터']);
      }
    });
  }
}

function tastingPack(f,x,z,y,tone){
  f.box(x,z,y,.122,.058,.183,0x5d4434);
  f.box(x,z,y+.019,.119,.084,.154,tone);
  f.box(x,z,y+.171,.119,.05,.033,0x3d3530);
  f.box(x,z+.043,y+.044,.08,.014,.079,0xe1d8c2);
  for(let i=0;i<3;i++)f.box(x,z+.052,y+.065+.012*i,.056,.006,.006,ink);
}

function beanStock(k,f){
  for(const [i,x]of [5.938,4.184,1.928].entries()){
    const w=i===0?1.68:1.35;
    f.box(x,-2.835,1.338,w,.086,.959,0x3e3933);
    f.box(x,-2.787,1.389,w-.086,.034,.863,k.reeds);
    for(const h of [1.457,1.852]){
      f.box(x,-2.702,h,w+.038,.304,.042,trim);
      f.box(x,-2.568,h+.018,w+.044,.024,.034,bronze);
      f.box(x,-2.678,h-.022,w-.083,.044,.029,opal);
      const count=i===0?8:6;
      for(let j=0;j<count;j++){
        const u=x+(j-(count-1)*.5)*.198;
        if(i===0||j%3===2){
          tastingPack(f,u,-2.69,h+.044,[0x344141,0xb68263,0x806554,0x252c28][(j+i)%4]);
        }else for(let l=0;l<3;l++){
          f.disk(u,-2.673,h+.046+.038*l,.047,.051,i===1?linen:0x6f8582,8);
          f.box(u+.048,-2.672,h+.061+.038*l,.039,.018,.027,0xe1d5bc);
        }
      }
    }
    f.box(x,-2.687,2.258,w+.114,.416,.06,blackened);
    f.box(x,-2.546,2.231,w-.04,.082,.031,white);
  }
  const b=k.frame(35.638,26.377,k.N);
  b.sign('BLACK SUIT',0,.153,1.209,.678,.087,'#353126',{pxPerM:482});
  // The espresso machine, cake case, stools and cups are in the original
  // sculpt. A few additions attach to unused space and the plaster return.
  const card=k.frame(34.451,25.11,k.N);
  card.box(0,0,1.042,.182,.156,.024,walnut);
  card.box(0,0,1.063,.176,.024,.246,bronze);
  card.sign('Bb',0,.018,1.191,.103,.101,'#fff3df',{pxPerM:607});
}

function benchPoster(k,f,x,shade){
  const q=f.at(x,-2.853);
  const b=bayFrame(k.K,q.x,q.z,5,k.N);
  b.box(0,0,1.348,1.61,.044,1.038,0xf3efe2);
  b.box(0,.034,1.386,1.536,.025,.96,0xe5dbc8);
  b.box(0,.056,1.425,1.442,.019,.893,shade);
  for(const m of side){
    b.box(.785*m,.021,1.316,.016,.059,1.11,steel);
    b.box(0,.023,1.878+.545*m,1.601,.051,.023,steel);
  }
  b.sign('Bb',0,.07,1.916,.725,.497,'#f3eedf',{pxPerM:243,bold:false});
  b.sign('B E A N     B R O T H E R S',0,.069,1.581,1.046,.089,'#f5f1e7',{pxPerM:398});
  b.box(0,.083,2.527,1.671,.116,.033,brushed);
  b.box(0,.121,2.509,1.523,.035,.021,white);
}

export function coffeeRoom(k){
  const {K,P,frame,S,N,client,detail}=k;
  const [x,z]=P(33.027,25.706);
  // Leave the counter usable from the aisle without walking behind it.
  K.interact({x,y:5,z,r:1.738,shop:'빈브라더스',floor:'2F',label:'빈브라더스 직원에게 원두 문의'});
  detail('빈브라더스 · 조명과 원두 진열',22.45,23.65,37.516,26.733,()=>{
    const f=frame(30,23.72,N);
    f.box(0,.013,2.756,14.946,.192,.043,0x333431);
    f.box(0,.011,2.729,14.806,.137,.036,bronze);
    f.box(0,.018,2.719,14.592,.053,.019,white);
    f.box(0,-2.803,3.084,14.814,.107,.037,opal);
    f.box(0,-2.887,3.139,14.769,.13,.105,k.limestone);
    for(let i=0;i<13;i++){
      const x1=(i-6)*1.142;
      f.box(x1,-.953,3.228,.046,1.342,.099,ink);
      f.disk(x1,-.747,3.171,.077,.119,ink,10);
      f.disk(x1,-.747,3.159,.051,.016,white,9);
    }
    for(const x1 of [-6.613,-5.156,-3.758,-2.429,-1.017,.291,1.641,3.547,5.554]){
      f.box(x1,-.69,.032,.033,1.206,.006,brushed);
    }
    for(const [j,x1]of [[0,-2.49],[1,-3.98],[2,-5.47]]){
      contact(K,f,x1,-1.529,1.336,1.382,.031);
      client(30+x1,26.174,N,[0x857153,0x856258,0x59716e][j],'knit',true);
      if(j===1){
        client(30+x1,24.866,S,0x5b5b55,'shirt',true);
        cafeCup(f,x1-.048,-1.831,.741);
      }
    }
    // Body centre at the left stool, 24 cm above a dining chair.
    const p=f.at(5.922,-1.44);
    K.person(p.x,5.253,p.z,{sit:true,rotY:S,shirt:0x65746d,outfit:'suit',pants:0x373e42});
    cafeCup(f,5.83,-2.049,1.027,true);
    client(33.118,26.438,N-.061,0x272927,'shirt');
    client(31.834,26.384,N+.044,0x363731,'shirt');
    beanStock(k,frame(30,23.72,N,5.395));
    for(const [x1,hue]of [[-2.861,0xb97749],[-5.51,0x456357]])benchPoster(k,f,x1,hue);
    for(const m of side){
      const u=m===1?6.949:-7.144;
      const q=frame(30+u,24.72);
      contact(K,q,0,0,.872,.91);
      vessel(K,q,0,0,.021,.211,.551,pot,0xbdb2a4,14);
      q.disk(0,0,.529,.194,.046,0x382921,12);
      leafSpray(K,q,k.rod,0,0,.554,.923);
    }
  },{visualOnly:true});
}


export function gardenBridge(k,start,end,poly){
  const {K}=k;
  const point=(s,t)=>{
    const pair=start.map(([x,z],j)=>[x+(end[j][0]-x)*t,z+(end[j][1]-z)*t]);
    return [pair[0][0]*(1-s)+pair[1][0]*s,pair[0][1]*(1-s)+pair[1][1]*s];
  };
  const q=(s,t,y)=>{const [x,z]=point(s,t);return [x,5+y,z];};
  const beam=(s,t,h,u,v,y,d,m)=>k.rod(q(s,t,h),q(u,v,y),d,m);
  const cross=(a,b,t,h,w,m)=>K.wall(...point(a,t),...point(b,t),5+h,5+h+w,{thick:w,mat:m,solid:false});
  for(const m of [0,1]){
    const toward=m===0?1:-1;
    K.wall(...start[m],...end[m],5,5.641,{mat:'famille-buff',thick:.193});
    K.wall(...start[m],...end[m],5.641,8.23,{mat:k.glass,thick:.022});
    for(const [s,h,d,finish]of [[.02,.041,.167,ink],[.013,.534,.114,k.limestone],
      [.01,.646,.079,bronze],[.043,1.032,.055,brassLine],[0,2.649,.084,trim],
      [.011,2.744,.056,gold],[.034,2.987,.131,bronze],[.082,3.091,.055,opal]]){
      beam(m+s*toward,0,h,m+s*toward,1,h,d,finish);
    }
  }
  K.detail({name:'파미에 정원 · 모서리창과 금속 프레임',floor:'2F',poly,y0:5,y1:8.43,visualOnly:true},()=>{
    // All members follow the taper and the slight change in bearing.
    // No axis-aligned box straddles the inclined garden clearance.
    const N=8;
    for(let i=0;i<=N;i++){
      const t=i/N;
      cross(.016,.984,t,3.02,.176,ink);
      cross(.036,.964,t,2.979,.043,brassLine);
      for(const m of [0,1]){
        const toward=m===0?1:-1;
        const [x,z]=point(m,t);
        const angle=Math.atan2(end[m][0]-start[m][0],end[m][1]-start[m][1]);
        const post=bayFrame(K,x,z,5,angle);
        post.box(0,0,.013,.146,.139,3.129,trim);
        post.box(toward*.051,0,.517,.073,.076,2.445,brassLine);
        post.box(0,0,.036,.246,.216,.248,blackened);
        post.box(0,0,.269,.237,.197,.049,gold);
        post.box(0,0,2.798,.255,.217,.231,brushed);
        if(i%2){
          const center=point(m+.062*toward,t);
          K.cyl({x:center[0],z:center[1],y:6.781,r:.078,h:.424,mat:white,seg:12,solid:false});
          for(const h of [6.733,7.197])K.cyl({x:center[0],z:center[1],y:h,r:.092,h:.064,mat:bronze,seg:12,solid:false});
        }
      }
      for(const m of [0,1]){
        const s=m?.879:.121;
        beam(s,t,3.043,m,t,2.643,.071,bronze);
      }
      if(i===N)continue;
      const a=t+.004,b=t+1/N-.004,mid=(a+b)*.5;
      const underside=(w0,w1,h,m)=>K.quad(m,[q(w0,a,h),q(w1,a,h),q(w1,b,h),q(w0,b,h)],[0,-1,0]);
      underside(.116,.884,3.151,canvas);
      underside(.27,.73,3.107,k.reeds);
      for(const s of [.259,.74])beam(s,a,3.096,s,b,3.096,.064,bronze);
      const [x,z]=point(.5,mid);
      for(const [h,r,depth,finish]of [[3.014,.324,.116,trim],[2.976,.267,.041,gold],[2.958,.207,.033,white]]){
        K.cyl({x,z,y:5+h,r,h:depth,mat:finish,seg:16,solid:false});
      }
      for(const m of [0,1]){
        const border=m===0?.181:.819;
        beam(border,a,.017,border,b,.017,.022,gold);
        beam(m,a,2.653,m,b,3.021,.039,steel);
        beam(m,b,2.653,m,a,3.021,.039,steel);
      }
      cross(.063,.937,t,.004,.012,bronze);
    }
  });
}


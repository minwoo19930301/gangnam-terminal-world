import {terminalPoint as P,terminalRotation as R} from './sweet-park-plan.js';
import {lowerKit,lantern,blade,seatBank,bonsai,mapCase,suitcase} from './_familleSouthHall.js';
import {bronze,gold,brushed,walnut,blackened,opal,contact,bagel,cafeCup,leafSpray} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';

const pi=Math.PI,N=R+pi,E=R+pi/2,W=R-pi/2,S=R,side=[-1,1];
const dark={tex:'darkstone',color:0x453f3b,gloss:.47};
const white=0xeae2d5,card=0xf7eacf,black=0x2e302e;
const teak={tex:'wood',color:0x714d36,scale:[1.28,1.28]};
const strip={tex:'emit',color:0xfff2d7},cream={color:0xe5d9c1,gloss:.29};
const rect=(a,b,c,d)=>[P(a,b),P(c,b),P(c,d),P(a,d)];
const glassColour=0x394c49;

// Along the 8m public link the wall is built in sections. Recesses are cut
// into both walls so the columns, seats and cases leave the throughway clear.
// The active 1F slot is over the Honam arrival, not this tall corner.
// Terminate the public stone at the retained Sweet Park return (t=21.033).
export function southPassage(K,{Y,mat}){
  const k=lowerKit(K,Y,mat);
  const {box,frame,stone}=k;
  const wall=(a,b,c,d,from=0,to=4.21,finish=stone,solid=true)=>{
    K.wall(...P(a,b),...P(c,d),Y+from,Y+to,{thick:.181,mat:finish,solid});
  };
  const roof=(a,b,c,d)=>{
    const poly=rect(a,b,c,d);
    K.hpoly(k.quiet,poly,Y+3.82,false,null,R);
    K.phys.addCeiling(poly,Y+3.82,{});
  };
  for(const [a,b,c,d]of [
    [63.3,14.6,69.6,22.6],[69.6,8.6,74.05,22.6],[74.05,8.6,78.4,21.03268],
    [78.4,8.6,138.4,16.6],[138.4,8.6,146.4,22.6],[146.4,14.6,151,22.6]
  ])roof(a,b,c,d);
  for(const piece of [
    [63.3,22.6,69.6,22.6],[63.3,14.6,69.6,14.6],[69.6,8.6,78.4,8.6],[138.4,8.6,146.4,8.6],
    [146.4,14.6,169,14.6],[146.4,22.6,169,22.6],[69.6,8.6,69.6,14.6],[138.4,16.6,138.4,22.6],
    [146.4,8.6,146.4,14.6],[78.4,16.6,78.4,21.03268],[69.6,22.6,74.05,22.6]
  ])wall(...piece);
  const exhibits=[
    [82.92,'vase',E],[92.29,'seat',E],[101.36,'coffee',E],[111.441,'garden',E],
    [121.88,'seat',E],[133.413,'book',E],
    [99.324,'seat',W],[109.068,'pastry',W],[119.562,'garden',W],[132.17,'seat',W]
  ];
  for(const rotation of [E,W]){
    const t=rotation===E?8.6:16.6,sign=rotation===E?-1:1;
    const slots=exhibits.filter(row=>row[2]===rotation);
    if(rotation===W)slots.unshift([90.4,'exit',W]);
    let next=78.4;
    for(const [s,kind]of slots){
      const exit=kind==='exit',half=exit?2.5:kind==='seat'?2.351:2.595;
      const a=s-half,b=s+half,back=t+sign*1.084;
      wall(next,t,a,t);
      wall(a,t,b,t,exit?3.71:3.204,4.21,stone,false);
      if(!exit){
        wall(a,back,b,back,0,3.411,k.reeds);
        wall(a,t,a,back,0,3.283,teak);
        wall(b,t,b,back,0,3.283,teak);
        const f=frame(s,t,rotation);
        f.box(0,-.392,3.142,half*2+.069,1.601,.176,teak);
        f.box(0,.118,3.118,half*2+.056,.283,.033,gold);
        f.box(0,-.194,3.081,half*2-.138,.071,.061,opal);
        for(const m of side){
          f.box(m*(half-.045),.048,0,.241,.25,3.327,dark);
          f.box(m*(half-.082),.186,.229,.065,.046,2.856,gold);
        }
        if(kind==='seat'){
          k.detail('스위트파크 연결통로 · 대기석',[a-1,t-1.231,b+1,t+1.231],()=>{
            seatBank(k,s,t+sign*.409,rotation,sign<0?0x745440:0x526352,s<110?17:4);
            for(const n of side)bonsai(k,s+n*1.842,t+sign*.494,.738);
            const q=k.frame(s,t,rotation);
            for(const m of side)q.box(m*1.901,-.721,.334,.046,.055,2.765,bronze);
            q.box(0,-.877,1.352,3.294,.066,.657,dark);
            q.box(0,-.832,1.39,3.179,.049,.582,glassColour);
            const turn=rotation===E;
            q.sign(turn?'←  고속터미널역    신세계백화점  →':'←  신세계백화점    고속터미널역  →',
              0,-.791,1.695,2.977,.172,'#fff1d3');
          });
        }else displayWindow(k,s,t,rotation,kind);
      }
      next=b;
    }
    wall(next,t,138.4,t);
    // Deep box gutter and cove above both wall lines.
    const f=frame(108.4,t,rotation);
    f.box(0,.156,3.288,60.072,.474,.447,white);
    f.box(0,.349,3.217,60.143,.196,.097,bronze);
    f.box(0,.444,3.384,60.11,.241,.049,strip);
    f.box(0,.257,3.583,60.116,.344,.196,k.wire);
  }
  // Repeated bays terminate at each transverse opening.
  for(let i=0;i<10;i++){
    const s=81.4+i*6;
    lantern(k,s,12.6,4.46,2.87,.248);
    for(const m of side){
      box(s,12.6+m*2.876,3.547,5.62,.349,.24,bronze);
      box(s,12.6+m*2.876,3.526,5.33,.204,.029,strip);
      box(s,12.6+m*2.409,3.716,5.927,.042,.091,dark);
      box(s,12.6+m*3.36,.002,5.993,.189,.012,dark);
      box(s,12.6+m*3.201,.002,5.993,.031,.012,gold);
    }
    box(s-2.989,12.6,3.441,.302,7.868,.373,white);
    box(s-2.989,12.6,3.391,.172,7.657,.061,bronze);
    if(i%2===0)box(s-2.989,12.6,.016,.124,6.543,.011,dark);
  }
  for(const [s,t,ds,dt]of [
    [66.736,18.6,4.681,4.162],[71.945,18.6,2.885,3.959],[74.054,12.639,5.771,4.14],
    [142.384,12.652,5.375,4.133],[142.372,18.675,4.874,3.964],[148.658,18.626,2.871,3.717]
  ])lantern(k,s,t,ds,dt,.289);
  for(const [s,t,rot,span,copy]of [
    [146.244,11.589,N,4.704,'←   지하철 7호선   ·   파미에스테이션'],
    [138.556,19.468,S,4.813,'←   신세계백화점   ·   호남선 터미널'],
    [69.748,11.731,S,4.658,'신세계백화점   ·   호남선 터미널   →'],
    [78.255,18.839,N,3.828,'지하철 7호선   ·   파미에스테이션   →']
  ]){
    const f=frame(s,t,rot);
    f.box(0,.038,0,span+.463,.227,3.857,k.reeds);
    f.box(0,.183,.016,span+.507,.174,.224,bronze);
    f.box(0,.174,2.83,span+.497,.336,.126,black);
    f.box(0,.225,2.781,span+.423,.177,.054,opal);
    f.box(0,.169,1.398,span+.035,.14,1.051,bronze);
    f.box(0,.252,1.447,span-.067,.097,.952,glassColour);
    f.sign(copy,0,.319,1.934,span-.339,.292);
    for(const m of side)f.box(m*(span*.5+.12),.183,.334,.094,.105,2.477,gold);
  }
  for(const [s,t,front,back] of [
    [66.93,18.62,'↑   신세계백화점','지하철 7호선   →'],
    [82.49,12.6,'신세계백화점  ·  호남선 터미널  →','↑   지하철 7호선'],
    [131.29,12.6,'↑   스위트파크    신세계백화점','←  지하철 7호선'],
    [149.25,18.62,'←   스위트파크  ·  호남선 터미널','↑   지하철 7호선']
  ])blade(k,s,t,S,4.613,front,back);
  const stamp=frame(90.4,16.59,W);
  stamp.box(0,0,3.378,5.095,.326,.444,dark);
  stamp.box(0,.172,3.408,4.97,.034,.048,gold);
  for(const j of side)stamp.box(j*2.526,.012,.011,.304,.477,3.433,dark);
  mapCase(k,frame(76.241,20.71,W),3.02);
  lantern(k,76.193,18.309,2.247,2.715,.267);
  for(const x of [74.292,78.08]){
    const f=frame(x,20.736,W);
    f.box(0,.014,0,.327,.314,3.788,k.reeds);
    f.box(0,.205,.27,.115,.094,2.694,bronze);
    f.box(0,.243,.318,.064,.041,2.527,opal);
  }
  const sideframe=frame(74.053,21.764,N);
  sideframe.box(0,.069,0,1.61,.184,3.788,k.reeds);
  sideframe.box(0,.189,1.465,.931,.06,.592,bronze);
  sideframe.sign('안내도  →',0,.229,1.762,.804,.202);
  passageTactile(k);
  serviceDoors(k);
  corridorTrim(k);
}

const cupProfile=[[.381,0],[.489,.122],[.756,.319],[.917,.588],[1,1],[.895,1],[.62,.501],[0,.354]];
const vaseProfile=[[.601,0],[.69,.083],[1,.343],[.872,.705],[.348,.829],[.424,1],[.29,1]];

function displayWindow(k,s,t,rotation,kind){
  const f=k.frame(s,t,rotation),{K}=k;
  const rear=rotation===W?t+1.16:t-1.16;
  const tint=kind==='pastry'?0x6e392f:kind==='book'?0x343540:glassColour;
  f.box(0,-.411,.034,5.016,1.128,.512,dark,true);
  f.box(0,-.416,.542,5.083,1.132,.097,cream);
  f.box(0,-.417,2.847,5.005,1.111,.309,black);
  f.face(k.glass,0,.102,.642,4.892,2.209);
  f.box(0,.131,.622,4.956,.108,.042,gold);
  f.box(0,.125,2.791,4.948,.089,.078,bronze);
  f.box(0,.111,2.897,4.879,.067,.168,tint);
  const museum={vase:'항아리와 찻잔',coffee:'베이글과 커피',garden:'작은 나무',book:'여행의 기록',pastry:'딸기 케이크'};
  f.sign(museum[kind],0,.175,2.982,3.848,.142,'#ffedcd',{pxPerM:155});
  k.detail('남측 연결통로 · '+museum[kind],[s-2.74,Math.min(t,rear)-.39,s+2.74,Math.max(t,rear)+.39],()=>{
    f.box(0,-.908,.64,4.997,.101,2.289,tint);
    f.box(0,-.209,2.796,4.937,.106,.056,strip);
    f.box(0,-.161,.652,4.911,.066,.033,opal);
    for(let j=-2;j<=2;j++){
      const x=.914*j;
      f.box(x,-.832,.728,.849,.05,1.843,bronze);
      f.box(x,-.796,.773,.788,.033,1.761,tint);
      f.disk(x,-.337,2.676,.116,.156,bronze,10);
      f.disk(x,-.337,2.661,.102,.017,strip,10);
      if(kind==='garden'){
        const size=.79+Math.sin(j*.81+s)*.214;
        f.disk(x,-.407,.64,.247,.139,bronze,12);
        f.disk(x,-.407,.776,.28,.415,cream,12);
        f.disk(x,-.407,1.182,.281,.027,0x786240,12);
        k.beam(f.xyz(x,-.418,1.19),f.xyz(x,-.421,1.52),.057,teak);
        leafSpray(K,f,k.beam,x,-.411,1.391,size*.841);
        continue;
      }
      const height=1.241+Math.cos(j*1.157+s)*.287;
      f.box(x,-.411,.632,.799,.57,height-.636,teak);
      f.box(x,-.393,height,.856,.612,.059,gold);
      const y=height+.058;
      if(kind==='vase'){
        if(j%2===0)vessel(K,f,x,-.418,y,.237,.624,vaseProfile,j?0xcbd4be:0xf2d9bd);
        else for(let i=0;i<4;i++)vessel(K,f,x,-.367,y+.064*i,.201,.183,cupProfile,i%2?gold:cream,12);
      }else if(kind==='coffee'){
        if(j%2===0){
          f.disk(x,-.397,y,.242,.024,cream);
          for(let i=0;i<3;i++)bagel(K,f,x+.028*Math.cos(i),-.394,y+.024+.062*i,.179);
        }else{
          for(const n of side)cafeCup(f,x+n*.132,-.378,y,n>0);
          f.box(x,-.561,y,.085,.096,.418,bronze);
          f.box(x,-.562,y+.333,.42,.12,.243,cream);
          f.sign('커피',x,-.482,y+.455,.349,.097,'#663623',{pxPerM:331});
        }
      }else if(kind==='pastry'){
        f.disk(x,-.352,y,.224,.027,cream);
        for(let i=0;i<3;i++){
          f.disk(x,-.352,y+.027+i*.102,.183,.081,j%2?0x884328:0xc4864a);
          f.disk(x,-.352,y+.108+i*.102,.184,.021,card);
        }
        for(let i=-1;i<2;i++)f.disk(x+i*.092,-.361,y+.336,.046,.058,i?0xa33229:0xf5d6ad);
      }else{
        for(let i=-2;i<=2;i++){
          const h=.339+Math.sin(i*2+j)**2*.138;
          f.box(x+i*.119,-.385,y,.114,.291,h,[0x844333,0xbe985f,0x474e42,0xedddc2,0x945739][i+2]);
          for(const d of [.039,h-.064])f.box(x+i*.119,-.231,y+d,.105,.018,.011,gold);
        }
      }
    }
    for(const n of side)f.box(n*1.357,.138,.69,.042,.037,2.118,bronze);
    contact(K,f,0,.112,5.72,1.08,.027);
  },true);
}

function passageTactile(k){
  const {K,frame}=k;
  const line=(s,t,rot,len)=>{
    const f=frame(s,t,rot),p=(x,y)=>f.xyz(x,y,.034);
    K.quad('famLinkRib',[p(-.306,.324),p(.306,.324),p(.306,len-.324),p(-.306,len-.324)],[0,1,0],
      [[0,0],[2,0],[2,(len-.648)/.31],[0,(len-.648)/.31]]);
  };
  for(const [s,t]of [[142.4,18.6],[142.4,12.6],[90.4,12.6],[73.35,12.6],[73.35,18.6]]){
    const f=frame(s,t),p=(x,z)=>f.xyz(x,z,.036);
    K.quad('famLinkStuds',[p(-.343,-.343),p(.343,-.343),p(.343,.343),p(-.343,.343)],[0,1,0]);
  }
  line(151.324,18.6,N,8.924);
  line(142.4,18.6,W,6);line(142.4,12.6,N,52);
  line(90.4,12.6,N,17.05);line(90.4,12.6,E,3.87);
  line(73.35,12.6,E,6);line(73.35,18.6,N,10.441);
}

function serviceDoors(k){
  const {frame,detail,visitor}=k;
  for(const [i,[s,t,r]] of [[106.45,8.61,E],[128.042,8.61,E],[115.23,16.58,W],[143.318,22.5,W]].entries()){
    const f=frame(s,t,r);
    f.box(0,.144,0,1.885,.249,2.811,bronze);
    f.box(0,.264,.053,1.776,.044,2.697,k.reeds);
    for(const n of side){
      f.box(n*.42,.299,.072,.829,.052,2.424,teak);
      f.box(n*.117,.36,.793,.034,.091,.611,gold);
      f.box(n*.419,.327,.214,.551,.028,.266,k.wire);
    }
    f.box(0,.351,2.497,1.732,.128,.037,strip);
    f.box(0,.351,2.126,1.149,.069,.243,dark);
    f.sign('관계자 외 출입금지',0,.396,2.248,1.015,.112,'#efe7cf',{pxPerM:219});
  }
  for(const [i,[s,t,r]] of [[76.86,8.606,E],[96.57,8.61,E],[126.206,16.59,W],[156.481,14.61,E]].entries()){
    const f=frame(s,t,r);
    f.box(0,.207,.025,.839,.345,1.543,brushed);
    f.box(0,.395,.128,.747,.047,1.394,dark);
    f.box(0,.417,.161,.68,.039,1.304,0xa44536);
    f.sign('소화전',0,.463,.921,.556,.146);
    f.box(.215,.499,.692,.057,.046,.219,brushed);
    f.box(0,.388,1.454,.205,.106,.139,bronze);
    f.box(0,.447,1.492,.09,.068,.073,{tex:'emit',color:0xe13723});
    f.box(0,.42,.208,.469,.057,.132,k.wire);
  }
  detail('지하 통로 · 안내도와 벤치',[146.72,14.61,168.66,22.44],()=>{
    seatBank(k,150.078,21.888,W,0x49675b,2);
    seatBank(k,164.271,15.318,E,0x80624c,8);
    suitcase(k,149.657,21.037,W);
    mapCase(k,frame(158.482,22.229,W));
    bonsai(k,152.56,21.897);bonsai(k,166.647,15.329);
    visitor(158.164,20.638,E-.18,0xa58663,false,'blouse');
  });
  for(const [i,[s,t,r]]of [[80.87,10.22,W],[89.22,15.151,E],[102.482,9.787,W],[118.448,14.99,E],
    [130.701,10.025,S-.095],[140.481,14.9,N+.19],[157.046,19.775,S+.11]].entries()){
    const shirt=[0x283a41,0x9c624b,0x70644c,0x40362c][i%4];
    visitor(s,t,r,shirt,false,['suit','blouse','cardigan','knit'][i%4]);
  }
}

function corridorTrim(k){
  const {K,frame}=k;
  K.texture('famCoveDiffuse',64,128,(g,w,h)=>{
    const shade=g.createLinearGradient(0,0,0,h);
    for(const [v,a] of [[0,.47],[.14,.145],[.61,0],[.873,.015],[1,.144]])
      shade.addColorStop(v,'rgba(65,37,20,'+a+')');
    g.fillStyle=shade;g.fillRect(0,0,w,h);
  });
  K.material('famCoveShade',new K.THREE.MeshBasicMaterial({
    map:K.T.surface('famCoveDiffuse').tex,opacity:.726,depthWrite:false,transparent:true
  }));
  // Recessed shadows and return strips fitted to each uninterrupted wall.
  for(const [s,t,rot,width]of [
    [65.978,14.6,E,5.208],[65.991,22.6,W,5.204],[73.994,8.6,E,8.534],
    [87.429,8.6,E,3.241],[96.451,8.6,E,3.732],[106.062,8.6,E,4.051],
    [116.737,8.6,E,4.371],[127.227,8.6,E,5.218],[83.278,16.6,W,8.729],
    [95.118,16.6,W,3.37],[104.124,16.6,W,4.578],[114.085,16.6,W,4.536],
    [125.162,16.6,W,6.049],[136.329,16.6,W,3.113],
    [142.421,8.6,E,7.585],[142.419,22.6,W,7.458],
    [157.537,14.6,E,21.462],[157.542,22.6,W,21.478]
  ]){
    const q=frame(s,t,rot);
    q.face('famCoveShade',0,.099,.149,width,3.199);
    q.box(0,.088,.021,width,.106,.194,dark);
    q.box(0,.129,.201,width,.065,.029,brushed);
    q.box(0,.144,2.887,width,.142,.055,bronze);
    q.box(0,.168,2.869,width-.038,.077,.041,opal);
    for(let i=1;i<Math.floor(width/1.521);i++){
      const x=width*(i/Math.floor(width/1.521)-.5);
      q.box(x,.11,.236,.021,.024,2.619,bronze);
    }
  }
}

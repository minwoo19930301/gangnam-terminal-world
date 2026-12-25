
// The return gallery runs beside an open double-height void. Keep its
// two crosswalks, three light wells and the turn into the classrooms clear.
import {terminalPoint as P,terminalRotation as R} from './sweet-park-plan.js';
import {bayFrame,bronze,blackened,brushed,walnut,gold,opal,leafSpray,
  brickArch,contact} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';

const pi=Math.PI,N=R+pi,S=R,E=R+pi/2,W=R-pi/2,both=[-1,1];
const brown={tex:'wood',color:0x6a462c,scale:[1.2,1.2]};
const ash={tex:'wood',color:0xb49267,scale:[1.58,1.58]};
const pewter={color:0x35443e,gloss:.326},umber={color:0x594b3b,gloss:.261};
const white=0xf5e9d3,stone=0xdcd0bd,brick='ccFamBuffBrick';
const brass={color:0xba9758,gloss:.451},iron={color:0x2e3734,gloss:.382};
const ivory={tex:'emit',color:0xfff5dc},orange={tex:'emit',color:0xffdfa6};

function glazedCeiling(k,f,length,width,bays,tone=ash){
  const pitch=length/bays,hw=width/2;
  f.box(0,0,3.547,length,width,.091,white);
  for(const side of both){
    const rim=hw*side;
    f.box(0,rim-.139*side,3.291,length,.284,.292,tone);
    f.box(0,rim-.169*side,3.271,length,.167,.051,umber);
    f.box(0,rim-.285*side,3.288,length,.061,.125,brass);
    f.box(0,rim-.329*side,3.384,length,.064,.087,opal);
    f.box(0,rim-.384*side,3.317,length,.066,.234,iron);
    f.box(0,rim-.152*side,3.251,length,.049,.033,ivory);
  }
  for(let i=0;i<bays;i++){
    const x=pitch*(i+.5-bays/2);
    f.box(x,0,3.499,pitch-.013,width-.726,.063,stone);
    f.box(x,0,3.471,pitch-.183,width-.965,.051,i%2?tone:ash);
    f.box(x,0,3.459,pitch-.217,width-1.021,.041,i%3?white:stone);
    const b=x-pitch/2+.052;
    f.box(b,0,3.301,.109,width-.708,.245,iron);
    f.box(b,0,3.269,.174,width-.666,.053,tone);
    f.box(b,0,3.239,.066,width-.632,.046,brass);
    for(const side of both){
      const z=side*(hw-.557);
      f.box(b,z,3.106,.231,.301,.231,tone);
      f.box(b,z,3.093,.176,.256,.043,pewter);
      f.disk(x,z,3.422,.084,.069,bronze,10);
      f.disk(x,z,3.413,.062,.019,ivory,10);
    }
    if(i%2===0){
      const y=2.89+(i%3)*.069;
      f.disk(x,0,3.393,.109,.067,bronze,11);
      f.disk(x,0,y+.098,.017,3.363-y,darkSteel,7);
      f.disk(x,0,y+.137,.093,.074,iron,11);
      vessel(k.K,f,x,0,y-.128,.16,.275,[[.347,0],[.698,.131],[1,.459],[.966,.666],[.421,1]],orange,12);
      f.disk(x,0,y,.177,.027,brass,13);
      f.disk(x,0,y-.142,.051,.036,iron,10);
    }
  }
}
const darkSteel={color:0x232b28,gloss:.232};

function direction(k,s,t,a,text,length){
  const f=k.frame(s,t,a);
  f.box(0,0,2.39,length,.129,.478,brass);
  f.box(0,0,2.432,length-.063,.154,.391,pewter);
  f.box(0,0,2.403,length-.239,.131,.049,bronze);
  for(const m of both){
    f.box(m*(length*.5-.238),0,2.857,.043,.044,.534,darkSteel);
    f.box(m*(length*.5-.238),0,2.847,.076,.067,.114,brass);
    f.disk(m*(length*.5-.238),0,3.337,.064,.113,bronze,9);
  }
  const back=k.frame(s,t,a+pi);
  for(const [j,plate] of [f,back].entries())plate.sign(text[j],0,.081,2.635,length-.194,.224,'#faf1d9',{pxPerM:188});
}

function aisle(k){
  const width=2.816;
  for(const [t0,t1]of [[-15.933,-3.274],[-3.274,10.131],[10.131,23.443]]){
    const length=t1-t0,t=(t0+t1)/2,s=186.334;
    k.detail('파미에스테이션 · 식당가 보행 경로 '+Math.round(t0),[184.884,t0,187.844,t1],()=>{
      const f=k.frame(s,t,S);
      glazedCeiling(k,f,length,width,5);
      for(const m of both){
        const z=m*1.188;
        f.box(0,z,.019,length,.119,.011,k.ceramic);
        f.box(0,z-.104*m,.026,length,.039,.009,brass);
        f.box(0,z+.101*m,.013,length,.063,.019,brown);
      }
    },true);
  }
  // Stagger these plates with pendants, never in the glazed shop lintels.
  direction(k,186.334,-12.823,E,['카츠8  ·  무월식탁   ↑','하프커피  ·  정원   ↑'],2.493);
  direction(k,186.334,12.435,E,['아웃백  ·  카츠8   ↑','담꽃  ·  스타벅스   ↑'],2.447);
  direction(k,193.67,23.629,S,['하프커피   ↑','신세계아카데미    ↑'],1.944);
  k.detail('파미에스테이션 · 중층 건널목 동측',[187.829,21.838,202.516,24.647],()=>{
    // Leave the existing illuminated canopy along the nave untouched.
    glazedCeiling(k,k.frame(197.011,23.272,W),10.968,2.576,5,brown);
    for(const [s0,s1] of [[187.884,195.766],[195.766,202.467]]){
      const s=(s0+s1)/2,ds=s1-s0;
      k.box(s,22.316,.024,ds,.126,.009,k.ceramic);
      k.box(s,22.437,.026,ds,.052,.009,bronze);
      if(s>196)k.box(s,24.376,.023,ds,.117,.014,k.ceramic);
    }
    // A turn in the border follows the classroom instead of crossing it.
    k.box(191.762,26.236,.028,7.873,.126,.012,k.ceramic);
    k.box(195.614,25.303,.024,.116,1.752,.014,k.ceramic);
  },true);
}

function tealights(k){
  // Back of FP204 is a window not a cabinet. The pastry display is visible
  // between sashes. Return the ceramic dado and an unglazed leaf motif only
  // along the solid end facing the bridge.
  const screen=k.frame(181.279,19.925,N);
  screen.box(0,.012,.021,6.709,.096,.873,k.reeds);
  screen.box(0,.049,.851,6.726,.094,.101,brown);
  screen.box(0,.021,.009,6.734,.13,.119,bronze);
  screen.box(0,.026,2.851,6.771,.127,.526,ash);
  screen.box(0,.113,2.877,6.687,.068,.079,brass);
  screen.box(0,.077,3.198,6.746,.164,.146,brown);
  screen.box(.842,.081,1.016,4.931,.146,.066,brass);
  for(const x of [-1.602,0,1.68,3.28])screen.box(x,0,1.032,.049,.112,1.847,bronze);
  const side=k.frame(183.064,23.372,E);
  side.box(0,0,.023,3.402,.068,3.339,brick);
  side.box(0,.063,.064,3.416,.101,.724,brown);
  side.box(0,.043,.728,3.417,.163,.132,beadWood);
  side.box(0,.069,2.919,3.437,.117,.298,k.reeds);
  side.box(0,.144,2.911,3.383,.112,.046,opal);
  side.box(0,.037,1.044,2.593,.087,1.617,bronze);
  side.box(0,.096,1.102,2.499,.079,1.507,stone);
  side.box(0,.129,1.177,2.411,.054,1.362,pewter);
  side.sign('담꽃',0,.16,1.76,.74,.311,'#eee2c3',{font:'serif',pxPerM:210});
  side.sign('C C O T',0,.161,1.472,.682,.087,'#e5cf9d',{pxPerM:196});
  for(const n of both){
    const x=n*1.528;
    side.box(x,.082,.038,.162,.136,2.847,umber);
    side.box(x,.166,1.089,.099,.088,1.374,ivory);
    for(const y of [1.021,1.598,2.394])side.box(x,.177,y,.146,.103,.093,brass);
  }
  k.detail('담꽃 · 측면 국화 문양',[181.27,23.306,184.872,23.679],()=>{
    for(let j=0;j<22;j++){
      const a=j*2*pi/22;
      const petal=(b,v)=>side.xyz(Math.sin(b)*v,.171,2.204+Math.cos(b)*v);
      k.beam(petal(a-.146,.09),petal(a,.244),.021,brass);
      k.beam(petal(a,.244),petal(a+.146,.09),.012,brass);
    }
  },true);
}
const beadWood={tex:'wood',color:0x8c6845,scale:[1.531,1.531]};


function lantern(k,f,x,z){
  const shell=(r,h)=>f.disk(x,z,h,r,.05,bronze,11);
  shell(.127,3.35);
  f.disk(x,z,2.744,.021,.633,pewter,8);
  for(const h of [2.379,2.747])shell(.157,h);
  f.disk(x,z,2.411,.126,.359,ivory,12);
  for(let j=0;j<6;j++){
    const a=j*pi/3;
    f.box(x+.131*Math.cos(a),z+.131*Math.sin(a),2.408,.021,.021,.367,bronze);
  }
}

function court(k){
  // The long aisle along the café turns into the wide landing. Let daylight
  // in from its two windows and leave a standing lane on every side.
  k.detail('파미에스테이션 · 건널목과 창 사이',[179.86,23.528,187.805,33.973],()=>{
    const s=183.907,t=30.17;
    const f=k.frame(s,t,S);
    f.box(0,0,.016,6.479,5.297,.011,k.limestone);
    for(const m of both){
      f.box(m*3.061,0,.022,.17,4.907,.011,k.ceramic);
      f.box(0,m*2.375,.022,6.112,.175,.011,k.ceramic);
      f.box(0,m*2.252,.029,5.903,.029,.009,bronze);
      f.box(m*2.95,0,.029,.034,4.539,.009,bronze);
    }
    contact(k.K,f,0,0,5.422,3.816,.048);
    f.box(0,0,.036,3.803,1.743,.311,brown,true);
    f.box(0,0,.309,3.884,1.863,.089,ash);
    f.box(0,0,.397,3.816,.623,.307,pewter);
    f.box(0,0,.689,3.919,.679,.058,brass);
    f.box(0,0,.724,3.646,.492,.046,0x493024);
    const pad=k.material(0x597065),chair=k.material(0x85513b);
    for(const m of both){
      f.box(0,.871*m,.071,3.648,.061,.046,opal);
      f.box(0,.318*m,.442,3.839,.116,.317,chair);
      f.box(0,.323*m,.741,3.861,.128,.037,brown);
      for(let j=-2;j<=2;j++){
        f.box(j*.756,.641*m,.393,.727,.541,.087,pad);
        f.box(j*.756,.809*m,.421,.731,.194,.036,bronze);
      }
      f.box(1.933*m,0,.082,.083,1.808,.457,bronze);
      f.box(1.933*m,0,.517,.095,1.819,.072,brown);
      f.box(1.941*m,0,.064,.108,.739,.622,k.reeds);
    }
    for(let i=-2;i<=2;i++)leafSpray(k.K,f,k.beam,i*.714,0,.758,.722+.226*Math.cos(i*2.78));
    k.visitor(s+.626,t-.762,S+.108,0x535d6a,true,'shirt');
    k.visitor(s+.638,t+.681,S-.187,0x947249,true,'cardigan');
    k.visitor(s-.642,t+1.492,N-.241,0x50594e,true,'knit');
    const a=k.frame(183.884,28.751,S);
    a.box(0,0,3.551,10.459,7.73,.103,white);
    for(const m of both){
      a.box(0,m*3.657,3.332,10.494,.197,.259,brown);
      a.box(0,m*3.546,3.321,10.455,.057,.083,bronze);
      a.box(0,m*3.588,3.306,10.453,.048,.037,opal);
    }
    for(let i=-2;i<=2;i++){
      const x=i*2.306;
      a.box(x,0,3.379,.168,7.511,.193,pewter);
      a.box(x,0,3.316,.21,7.472,.079,brown);
      for(const m of both){
        k.beam(a.xyz(x,m*3.692,2.879),a.xyz(x,m*2.927,3.344),.072,brass);
        a.box(x,m*3.647,2.846,.129,.124,.61,pewter);
      }
      if(i!==2)for(const m of both){
        const l=x+1.153;
        a.box(l,m*1.813,3.464,2.126,3.562,.094,i%2?0xeee2d1:0xe0d2b9);
        a.box(l,m*1.813,3.451,1.933,3.331,.067,i%2?white:0xf3e8d2);
        a.box(l,m*1.813,3.439,1.572,3.066,.042,ivory);
        a.box(l,m*1.813,3.411,1.693,.029,.077,bronze);
        a.box(l,m*1.813,3.411,.038,3.08,.089,bronze);
      }
    }
    for(const x of [-3.418,-1.121,1.164,3.442])lantern(k,a,x,x<0?-.081:.079);
    for(const x of [-3.427,1.164])lantern(k,a,x,2.96);
  });
  k.detail('하프커피 · 유리창 앞',[179.82,-1.96,181.21,23.45],()=>{
    glazedCeiling(k,k.frame(180.517,12.07,S),22.701,1.334,9);
    glazedCeiling(k,k.frame(180.485,-.625,S),2.671,1.332,1);
  },true);
}

// The windows of the 1F cross-gallery also puncture the landing above.
// Its face runs diagonally on the OSM line. Use distance along the wall
// rather than a terminal-grid rectangle that would block the openings.
function perimeter(k){
  const near=[184.68,37.91],far=[202.612,36.818];
  const back=s=>s<near[0]?near[1]+(near[0]-s)*.00523:
    near[1]+(far[1]-near[1])*((s-near[0])/(far[0]-near[0]));
  const frame=(s,v=.153)=>k.frame(s,back(s)-v,W-(s<near[0]?.00523:.06083));
  // Positive local x runs along +s, +z projects toward the terrace.
  for(const [j,[a,b]]of [[168.696,177.586],[177.605,184.619],[184.804,188.777],
      [190.389,192.446],[193.914,196.246],[199.899,202.487]].entries()){
    const s=(a+b)*.5,width=(b-a)*(j<2?1:1.00181);
    const f=frame(s);
    f.box(0,0,.032,width,.106,3.458,brick);
    f.box(0,.052,.031,width,.116,.137,iron);
    f.box(0,.077,.193,width,.069,.647,k.reeds);
    f.box(0,.076,.838,width,.153,.088,ash);
    f.box(0,.073,3.104,width,.172,.241,brown);
    f.box(0,.137,3.086,width-.108,.088,.031,ivory);
    const count=Math.max(1,Math.round(width/2.32));
    for(let i=0;i<count;i++){
      const x=(i+.5-count/2)*width/count;
      f.box(x,.082,.869,.114,.084,2.414,pewter);
      f.box(x,.132,1.057,.067,.043,1.661,brass);
      f.box(x,.158,1.369,.107,.072,1.022,ivory);
      for(const y of [1.282,1.824,2.364])f.box(x,.159,y,.171,.087,.088,brown);
      for(const m of both)f.box(x+m*.074,.165,1.306,.024,.087,1.064,pewter);
    }
  }
  // Keep sill, line of sight and classroom door turns clear.
  for(const [s,w,y,h]of [[189.581,1.19,.25,1.2],[193.18,1.19,.25,1.2],[198.09,3.282,1.053,1.483]]){
    const f=frame(s);
    for(const m of both){
      f.box(m*(w/2+.072),.067,.048,.137,.099,3.214,ash);
      f.box(m*w/2,.098,y,.059,.122,h,bronze);
    }
    for(const yy of [y,y+h]){
      f.box(0,.079,yy-.051,w+.149,.147,.102,bronze);
      f.box(0,.136,yy-.018,w+.244,.118,.048,brass);
    }
    if(s<196){
      f.box(0,.061,y+h+.094,w+.101,.108,1.617,brick);
      f.box(0,.104,1.575,w,.121,.781,k.reeds);
      f.box(0,.101,2.402,w,.132,.087,bronze);
      f.box(0,.129,2.556,w-.033,.042,.341,k.ceramic);
    }else{
      f.box(0,.072,.104,w,.124,y-.106,k.reeds);
      for(const m of both)f.box(m*.623,.129,y,.042,.071,h,bronze);
    }
  }
  // Timber walkway canopy stops either side of the original roof lights.
  for(const [a,b,t,w]of [[168.637,179.877,35.743,3.425],[179.902,188.991,35.747,3.402],
    [189.011,195.848,35.508,2.79],[195.872,202.532,35.39,2.656]]){
    k.detail('파미에스테이션 · 정원측 외곽 산책로 '+Math.round(a),[a,33.996,b,37.881],()=>{
      const s=.5*(a+b),len=b-a;
      glazedCeiling(k,k.frame(s,t,W),len,w,Math.round(len/2.78),brown);
      k.box(s,t,.008,len,w-.322,.017,k.limestone);
      for(const m of both)k.box(s,t+(w/2-.236)*m,.021,len,.073,.016,brass);
    },true);
  }
  direction(k,182.816,35.708,E,['하프커피   ↑','스타벅스   →'],2.59);
  // The solid back of the classroom faces the 2F void.
  const q=k.frame(195.757,29.323,N);
  q.box(0,0,.019,9.101,.078,3.535,brick);
  q.box(0,.021,.027,9.119,.129,.136,darkSteel);
  q.box(0,.057,.171,9.129,.088,.771,k.reeds);
  q.box(0,.083,.919,9.146,.127,.098,brass);
  q.box(0,.077,3.231,9.118,.131,.132,brown);
  for(const x of [-3.386,-1.146,1.147,3.398]){
    q.box(x,.063,1.301,1.839,.133,1.448,pewter);
    q.box(x,.114,1.344,1.745,.161,1.371,brass);
    q.box(x,.201,1.39,1.664,.057,1.283,k.ceramic);
    q.box(x,.123,2.814,1.449,.094,.048,opal);
  }
  for(let i=0;i<9;i++)q.box((i-4)*1.104,.133,.183,.047,.061,.753,bronze);
}

export function gardenWalkway(k){
  aisle(k);
  tealights(k);
  court(k);
  perimeter(k);
}


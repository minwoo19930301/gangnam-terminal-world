// The western arcade is under a working roof car park. Its luminous
// glass vault is suspended below the deck, not a hole through the road.
// Each storey bears on a separate frame: shop wall, fascia and pier at
// ground level, a spandrel at the edge of the slab, then the high arcade.
import {bayFrame,bronze,gold,brushed,blackened,walnut,opal,contact} from './_familleCraft.js';
import {familleY as groundY} from './famille_grade.js';

const pi=Math.PI,sides=[-1,1];
const ivory=0xe6d9bd,pale=0xf4e6cc,ash=0xc4ae8b;
const green={color:0x314744,gloss:.34},iron={color:0x323a39,gloss:.39};
const roofGlass={tex:'emit',color:0xfff5db},winter={tex:'emit',color:0xeaf2ea};
const brick='ccFamBuffBrick';
const columnLine=[
  [187.47,[-90.184,-83.644,-78.174,-72.263,-58.883,-51.638,-46.619,-29.154,
    -23.384,-17.547,-12.826,-7.346,-.524,7.423,16.438,25.87]],
  [191.576,[-90.194,-84.719,-76.826,-70.934,-57.758,-50.967,-47.376,
    -41.641,-35.817,-31.337,-25.957,-19.394,-13.941,-6.639,-.488,6.896,13.464,18.656,31.632]]
];

function columns(k){
  const {frame,detail}=k;
  for(const [s,list] of columnLine){
    const m=s<190?1:-1;
    for(const t of list){
      const f=frame(s,t,m),{box}=f;
      box(0,0,.026,.492,.444,5.432,brick,true);
      box(0,0,5.432,.586,.584,.294,ivory);
      box(0,.042,5.719,.817,.758,.303,pale);
      detail('회랑 석주',s-.774,t-.753,s+.774,t+.753,groundY,4.77,()=>{
        box(0,0,.029,.608,.532,.082,iron);
        box(0,0,.11,.583,.513,.412,ash);
        box(0,0,.493,.61,.554,.058,bronze);
        box(0,0,.553,.558,.487,.091,ivory);
        for(const y of [3.09,5.276])box(0,0,y,.54,.479,.057,ash);
        box(0,0,5.357,.563,.514,.079,bronze);
        box(0,0,5.699,.683,.63,.077,ash);
        box(0,.036,5.819,.804,.839,.069,bronze);
        for(const j of [-1,0,1])box(j*.182,.329,5.512,.071,.132,.215,pale);
        const cap=frame(s,t,m,groundY+2.281);
        cap.box(0,.245,.161,.237,.069,.537,iron);
        cap.box(0,.311,.378,.171,.159,.065,bronze);
        cap.box(0,.401,.223,.151,.14,.396,opal);
        for(const i of sides){
          cap.box(i*.081,.477,.211,.017,.022,.419,iron);
          cap.box(0,.415,.413+i*.201,.234,.21,.032,blackened);
        }
      });
    }
  }
}

// A face made of individually tapered voussoirs. The offset edge follows
// the same ellipse in both elevations and returns through the reveal.
function upperArch(k,s,t,m,length){
  const f=k.frame(s,t,m,4.376);
  const {box,xyz}=f;
  const span=length-.374,r=span*.5;
  const spring=1.713,cap=1.592,top=4.011,depth=.134;
  const face=a=>[Math.sin(f.at(0).rotY)*a,0,Math.cos(f.at(0).rotY)*a];
  const p=(u,b,z)=>xyz((r+b)*Math.cos(u),z,spring+(cap+b)*Math.sin(u));
  const shades=[0xf2e2c2,0xe2cda7,0xdac49e,0xead7b2,0xdac5a1,0xe8d7b9];
  const segments=23;
  for(let i=0;i<segments;i++){
    const a=i*pi/segments,b=(i+1)*pi/segments;
    const colour=shades[(i*7+Math.floor(i/3))%6];
    for(const j of sides){
      const d=j*depth,trim=d+.013*j;
      const u=r*Math.cos(a),v=r*Math.cos(b);
      k.K.quad(brick,[p(a,0,d),p(b,0,d),xyz(v,d,top),xyz(u,d,top)],face(j),
        [[u*.52,spring+cap*Math.sin(a)],[v*.52,spring+cap*Math.sin(b)],[v*.52,top],[u*.52,top]]);
      const l=a+.0025,h=b-.0025;
      const rim=i===11?.351:.243;
      k.K.quad(i===11?pale:colour,[p(l,0,trim),p(h,0,trim),p(h,rim,trim),p(l,rim,trim)],face(j));
      k.K.quad(bronze,[p(a,.256,trim),p(b,.256,trim),p(b,.286,trim),p(a,.286,trim)],face(j));
    }
    const mid=(a+b)/2,n=face(1),dx=-cap*Math.cos(mid),dy=-r*Math.sin(mid),len=Math.hypot(dx,dy);
    k.K.quad(colour,[p(a,0,-depth-.013),p(b,0,-depth-.013),p(b,0,depth+.013),p(a,0,depth+.013)],
      [n[2]*dx/len,dy/len,-n[0]*dx/len]);
  }
  for(const j of sides){
    const u=j*(r+.094);
    box(u,0,.114,.19,.268,top-.114,brick);
    box(u,0,1.599,.198,.337,.098,ivory);
    box(u,0,1.692,.214,.352,.042,bronze);
    box(u,0,.217,.223,.312,.224,ash);
  }
  box(0,0,top-.131,length,.314,.156,pale);
  box(0,0,top-.179,length,.291,.059,bronze);
}

function bridgeEdge(k,s,a,b,m){
  const width=b-a,t=(a+b)/2;
  const {box}=k.frame(s,t,m,4.052);
  // The balcony rail is already continuous at S187.80 and S191.10.
  // Keep this lip on the opening side and below its top rail.
  box(0,-.219,.329,width,.784,.373,ivory);
  box(0,-.334,.191,width,.462,.16,ash);
  box(0,-.12,.583,width,.566,.304,pale);
  box(0,.031,.841,width,.288,.114,bronze);
  box(0,.046,.899,width,.218,.124,ivory);
  box(0,.148,.368,width,.118,.042,bronze);
  box(0,.085,.269,width,.048,.066,opal);
  const n=Math.max(2,Math.round(width/1.2));
  for(let i=0;i<n;i++){
    const x=width*((i+.5)/n-.5);
    box(x,.142,.445,.196,.079,.259,ash);
    box(x,.164,.475,.111,.062,.194,pale);
    box(x,-.163,.117,.115,.677,.085,bronze);
  }
}

function vault(k,left,right,t,length,ribs){
  const {K}=k;
  const width=right-left,centre=(left+right)/2;
  const f=k.frame(centre,t,1,0),{box}=f;
  const radius=width*.5-.031;
  const arch=(a,v,drop=0)=>f.xyz(v,radius*Math.sin(a),7.878+.573*Math.cos(a)-drop);
  const count=12,step=length/ribs;
  const dir=f.at(0).rotY;
  for(let i=0;i<count;i++){
    const a=pi*(i/count-.5),b=a+pi/count;
    const x=(a+b)/2,dx=.573*Math.sin(x),dy=-radius*Math.cos(x),l=Math.hypot(dx,dy);
    const normal=[Math.sin(dir)*dx/l,dy/l,Math.cos(dir)*dx/l];
    for(let j=0;j<ribs;j++){
      const u=j*step-length*.5,v=u+step;
      K.quad((i+j)%5===0?winter:roofGlass,[arch(a,u),arch(a,v),arch(b,v),arch(b,u)],normal);
      const p=(v,d)=>arch(v,u+.04,d);
      K.quad(iron,[p(a,.104),p(b,.104),arch(b,u-.04,.104),arch(a,u-.04,.104)],normal);
      if(j===0&&i<6){
        // Turn a slim metal rib down over both glass edges.
        const x=radius*Math.sin(a);
        for(const m of sides)box(0,m*x,7.761+.573*Math.cos(a),length,.046,.128,bronze);
      }
    }
  }
  box(0,0,8.258,length,.144,.203,iron);
  box(0,0,8.247,length,.083,.031,bronze);
  for(const m of sides)box(0,m*(radius-.049),7.776,length,.174,.194,bronze);
  for(const x of [-length*.5+.076,length*.5-.076]){
    box(x,0,7.669,.121,width,.161,iron);
    box(x,0,7.641,.078,width-.143,.035,gold);
    for(const m of sides){
      const z=(radius-.233)*m;
      box(x,z,7.401,.207,.29,.31,bronze);
      k.rod(f.xyz(x,z,7.245),f.xyz(x,z*.41,7.683),.061,iron);
    }
  }
}

function upper(k,a,b,n,north=187.8,south=191.1,omitSouth=false){
  const L=(b-a)/n;
  for(let i=0;i<n;i++){
    const x=a+i*L,y=a+(i+1)*L,t=(x+y)/2;
    const lo=north+.321,hi=south-.321;
    k.detail('파미에 실내 거리 · 아치와 채광창',north-.322,x,south+.322,y,4.072,8.522,()=>{
      bridgeEdge(k,lo,x,y,1);
      upperArch(k,lo,t,1,L);
      if(!omitSouth){
        bridgeEdge(k,hi,x,y,-1);
        upperArch(k,hi,t,-1,L);
      }
      vault(k,lo,hi,t,L,Math.ceil(L/1.314));
    });
  }
}


function stationClock(k,s,t,m){
  const f=k.frame(s,t,m),{box}=f;
  const height=4.199;
  box(0,.279,3.632,.186,.094,1.203,iron);
  for(const h of [height-.37,height+.361]){
    box(0,.698,h,.143,.861,.121,iron);
    box(0,.323,h,.19,.19,.183,bronze);
    box(0,1.07,h,.164,.137,.134,gold);
  }
  k.rod(f.xyz(0,.305,height-.502),f.xyz(0,.936,height-.371),.051,iron);
  box(0,1.097,height-.386,.157,.765,.773,iron);
  box(0,1.097,height+.387,.249,.829,.044,gold);
  box(0,1.097,height-.428,.249,.829,.047,bronze);
  for(const side of sides){
    const p=f.at(side*.088,1.097);
    const dial=bayFrame(k.K,p.x,p.z,groundY+height,p.rotY+side*pi/2);
    dial.box(0,0,-.349,.694,.039,.698,gold);
    dial.face(k.clockFace,0,.024,-.327,.653,.654);
  }
}

function brassBench(k,s,t,shirt){
  const f=k.frame(s,t,1),{box}=f;
  contact(k.K,f,0,0,2.444,.923,.031);
  for(const x of [-.695,.695]){
    box(x,0,.036,.127,.386,.352,green,true);
    box(x,0,.031,.198,.457,.059,blackened);
    box(x,0,.331,.137,.499,.053,bronze);
  }
  box(0,0,.327,1.604,.269,.091,blackened);
  // The tread solver can climb a bare seat. Return a raised back on
  // the side behind the seated person and tie both arms to it.
  const m=t<0?1:-1;
  for(const x of [-.916,.916])box(x,m*.192,.423,.05,.036,.403,green);
  for(const h of [.576,.671,.766])box(0,m*.191,h,1.889,.049,.073,walnut,h===.576);
  for(const x of [-.939,.939])box(x,m*.042,.481,.044,.336,.154,green,true);

  for(let j=-2;j<=2;j++)box(0,.099*j,.409,1.986,.087,.064,walnut,true);
  for(const x of [-.925,.925]){
    box(x,0,.474,.049,.04,.19,iron);
    box(x,0,.651,.069,.333,.041,bronze);
  }
  if(shirt){
    const p=f.at(.299,.013),a=p.rotY+(t<0?pi:0);
    k.K.person(p.x,groundY+.028,p.z,{sit:true,rotY:a,shirt,pants:0x434040});
    box(-.432,-.011,.476,.288,.169,.291,0x936036);
    for(const x of [-.488,-.392])box(x,0,.752,.016,.027,.096,cafeGrip);
    box(-.44,0,.847,.106,.019,.023,cafeGrip);
  }
}
const cafeGrip=0x634537;

// Each two-sided projection above belongs to a supporting pier rather than
// to an upper-shop name. Keep the bridge and map approaches lamp-free.
export function stationBays(K,{P,R,RECT,rod,clockFace}){
  const frame=(s,t,m=1,y=groundY)=>bayFrame(K,...P(s,t),y,R+(m<0?pi:0));
  const detail=(name,a,b,c,d,y0,y1,draw)=>
    K.detail({name,floor:'1F',poly:RECT(a,b,c,d),y0,y1},draw);
  const k={frame,detail,rod,clockFace,K};
  columns(k);
  upper(k,-92,-68,4);
  upper(k,-68,-59.8,1,184.8,191.8,true);
  upper(k,-59.8,-40.74,3);
  upper(k,-40.74,-29.84,2,188.978,191.1);
  upper(k,-29.84,-15.87,2);
  // The closed backing of the balcony step masks the ends of the vault.
  for(const t of [-40.74,-29.84]){
    detail('2층 창가 좌석 옆 · 캔틸레버 끝막이',187.392,t-.139,189.572,t+.139,4.206,8.537,()=>{
      const f=frame(188.707,t,1,0);
      f.box(0,0,4.299,.162,1.746,.383,ivory);
      f.box(0,0,4.402,.187,1.738,.065,bronze);
      f.box(0,.039,4.671,.164,1.645,.241,ash);
      f.box(0,.052,4.889,.139,1.601,.093,gold);
      f.box(0,.016,7.738,.126,1.319,.621,brick);
      f.box(0,.026,7.663,.164,1.391,.112,bronze);
      f.box(0,.029,7.654,.076,1.117,.027,opal);
    });
  }
  detail('2층 창가 좌석 옆 · 보행로',187.464,-40.712,188.932,-29.867,4.997,8.504,()=>{
    const f=frame(188.194,-35.29,1,5);
    f.box(0,0,.003,10.861,1.436,.014,{tex:'ccBeigeTile',scale:[1.094,1.094],gloss:.151});
    for(const m of sides)f.box(0,m*.635,.018,10.787,.069,.008,bronze);
    f.box(0,0,3.323,10.715,1.54,.151,ivory);
    for(const m of sides)f.box(0,m*.631,3.251,10.717,.061,.081,bronze);
    for(let j=-4;j<=4;j++){
      f.box(j*1.14,0,3.145,.058,1.251,.19,bronze);
      f.box(j*1.14,0,3.141,.031,.834,.027,opal);
    }
  });
  upper(k,-13.14,22.1,6);
  upper(k,26.5,34,1);
  for(const [a,b] of [[-15.87,-13.14],[22.1,26.5]]){
    detail('보행교 위 · 광창',187.73,a,191.17,b,7.126,8.514,()=>{
      vault(k,188.121,190.779,(a+b)*.5,b-a,Math.ceil((b-a)/1.26));
    });
  }
  for(const [s,t,m] of [[187.47,-78.174,1],[191.576,-41.641,-1],[187.47,-17.547,1],[191.576,13.464,-1]]){
    detail('파미에 실내 거리 · 역 시계',s-1.7,t-.647,s+1.7,t+.647,2.123,3.468,()=>stationClock(k,s,t,m));
  }
  for(const [t,shirt] of [[-78,0x6f594a],[-45,0],[-12,0x57636e],[16,0xa37957]]){
    detail('파미에 벤치',188,t-1.208,191,t+1.208,groundY,.512,()=>brassBench(k,189.45,t,shirt));
  }
}


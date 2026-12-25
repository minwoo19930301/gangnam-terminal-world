import {
  bayFrame,bronze,gold,brushed,blackened,opal,walnut,contact,
  finishes,galleryGlazing,leafSpray,brickArch
} from './_familleCraft.js';
import {plateStudy} from './_familleRearTables.js';
import {vessel} from './_familleShowcase.js';

const sides=[-1,1],pi=Math.PI;
const ink={color:0x282825,gloss:.412},dark={tex:'wood',color:0x53382c,scale:[.98,1.72]};
const steel={color:0x72706b,gloss:.554},alloy={color:0xb8ac89,gloss:.58};
const oak={tex:'wood',color:0x996443,scale:[1.46,1.8]},warm=0xd2b896;
const cream=0xefe2ce,ivory=0xf6efe2,blank=0xece8dc,iron=0x342d2a;
const cool={tex:'emit',color:0xf8f5e9},chamfer={color:0xd9c59d,gloss:.371};
const steelRoof={tex:'concrete',color:0xa8aa9e,scale:[1.68,1.68]};
const riser={tex:'concrete',color:0x9b9a91,scale:[1.25,1.25]};
const guide={tex:'emit',color:0xffdbc2},enamel=0x344b3f;
const brick='famille-buff';

export function upperGalleryKit(K,{P,rect,R,beam}){
  const N=R+pi,S=R,E=R+pi/2,W=R-pi/2;
  const frame=(u,v,rot=S,base=5)=>bayFrame(K,...P(u,v),base,rot);
  const detail=(name,u0,v0,u1,v1,draw,{y0=5,y1=9.68,visualOnly=false}={})=>{
    K.detail({name,poly:rect(u0,v0,u1,v1),floor:'2F',y0,y1,visualOnly},draw);
  };
  const client=(u,v,rot,shirt,outfit,sit=false,h)=>{
    const [x,z]=P(u,v);
    K.person(x,5.028,z,{rotY:rot,shirt,pants:0x373634,outfit,sit,h});
  };
  return {K,P,rect,R,frame,detail,client,N,S,W,E,
    rod:(a,b,w,m)=>beam(K,a,b,w,m),glass:galleryGlazing(K),...finishes(K)};
}

function granite(K){
  const stone=K.texture('famGraniteD2',384,384,(g,w,h)=>{
    const rnd=K.rand(2465);
    g.fillStyle='#c5c0b3';g.fillRect(0,0,w,h);
    for(let i=0;i<16636;i++){
      const s=rnd()**2;
      g.fillStyle=i%2?'rgba(42,40,33,.176)':'rgba(255,253,239,.501)';
      g.fillRect(w*rnd(),h*rnd(),.8+2*s,.7+1.8*s);
    }
    g.fillStyle='#8f887d';
    for(const x of [0,w/2])g.fillRect(x,0,1.6,h);
    for(const y of [0,h/2])g.fillRect(0,y,w,1.6);
    g.fillStyle='#f5ecdf';
    for(const x of [2,w/2+2])g.fillRect(x,0,1,h);
    for(const y of [2,h/2+2])g.fillRect(0,y,w,1);
  },[1.26,1.26]);
  return {tex:stone,gloss:.185};
}

// Door by the car park, next to the public flight. The 29 risers join
// two stable points in the street survey, not an extension of the deck.
function entranceFlight(k){
  const {K,rod}=k;
  const head=[70.3,147],toe=[59.5,141.8];
  const dx=toe[0]-head[0],dz=toe[1]-head[1],L=Math.hypot(dx,dz),A=Math.atan2(dx,dz);
  const stair=bayFrame(K,...head,5,A);
  const stone=granite(K),w=2.5;
  K.stairs(...head,...toe,{ya:5,yb:0,w,mat:stone,sideMat:riser,nosing:steel,rails:false});
  K.slab([[57.4,140.1],[60.3,138.8],[63.1,142.5],[59.3,144.1]],0,{mat:stone,thick:.18});
  const p=(d,x,h)=>stair.xyz(x,d,h-5*d/L);
  const band=(x0,x1,h,a,b)=>[p(a,x0,h),p(a,x1,h),p(b,x1,h),p(b,x0,h)];
  const m=Math.hypot(5,L),up=[dx/L*5/m,L/m,dz/L*5/m],down=up.map(q=>-q);
  const sheet=band(-1.49,1.49,3.106,0,L);
  K.phys.addCeiling(sheet.map(([x,,z])=>[x,z]),8.106,{heights:[8.106,8.106,3.106,3.106]});
  // 3.1 m clearance under a pitched metal canopy. The two panels either
  // side of the ridge are separated by real ribs and deep eaves.
  for(let i=0;i<8;i++){
    const a=L*i/8,b=L*(i+1)/8;
    for(const m of sides){
      K.quad(steelRoof,band(m*.029,1.473*m,3.206,a,b),up);
      K.quad(cream,band(m*.029,1.473*m,3.109,a,b),down);
    }
    for(const x of [-1.014,-.51,0,.51,1.014])rod(p(a,x,3.206),p(b,x,3.206),.061,steel);
    rod(p(a,-1.489,3.132),p(a,1.489,3.132),.153,blackened);
    rod(p(a,-1.461,3.051),p(a,1.461,3.051),.046,alloy);
    if(i%2===0){
      const center=(a+b)/2;
      rod(p(center,-.956,3.055),p(center,.956,3.055),.136,ink);
      rod(p(center,-.897,2.988),p(center,.897,2.988),.098,cool);
    }
  }
  rod(p(L,-1.492,3.132),p(L,1.492,3.132),.159,ink);
  rod(p(0,0,3.138),p(L,0,3.138),.134,steel);
  for(const m of sides){
    for(const [x,y,w,mat] of [[1.447,3.142,.207,ink],[1.46,3.065,.092,alloy],[1.373,2.972,.111,bronze],
      [1.087,3.056,.081,brushed],[1.016,3.063,.033,opal]]){
      rod(p(0,x*m,y),p(L,x*m,y),w,mat);
    }
    const n=[m*Math.cos(A),0,-m*Math.sin(A)];
    const r=m*1.242;
    // Follow the physical stair profile with short rail walls. The
    // ground below is clear wherever the street has enough headroom.
    const count=14;
    for(let i=0;i<count;i++){
      const a=i*L/count,b=(i+1)*L/count;
      const [x,ya,z]=p(a,r,0),[u,yb,v]=p(b,r,0);
      K.phys.addWall(x,z,u,v,yb-1.3,ya+1.02,.055,'famille');
      const face=(h0,h1)=>[p(a,r,h0),p(b,r,h0),p(b,r,h1),p(a,r,h1)];
      for(const sign of sides)K.quad(bronze,face(.049,.247),n.map(c=>sign*c));
      K.quad(k.glass,face(.249,.928),n);
      rod(p(a,r,.177),p(a,r,1.059),.053,bronze);
      rod(p(a,r,.147),p(a,r,.278),.092,brushed);
      rod(p(a,r,.873),p(a,m*1.137,.923),.032,alloy);
    }
    for(const [x,h,th,mat] of [[1.242,1.062,.072,bronze],[1.242,.948,.038,brushed],
      [1.142,.927,.059,gold],[1.246,.29,.044,gold],[1.192,.233,.031,opal]]){
      rod(p(0,m*x,h),p(L,m*x,h),th,mat);
    }
    rod(p(L,r,.038),p(L,r,1.083),.067,bronze);
    for(const t of [.076,.373,.676,.937]){
      const d=L*t,x=m*1.38;
      rod(p(d,x,-.11),p(d,x,3.092),.115,ink);
      rod(p(d,x,-.044),p(d,x,.424),.152,steel);
      rod(p(d,x,.38),p(d,x,.457),.172,alloy);
      rod(p(d,x,2.521),p(d,m*.867,3.01),.076,steel);
      rod(p(d-.453,x,3.009),p(d,x,2.516),.085,steel);
      rod(p(d+.456,x,3.004),p(d,x,2.544),.085,steel);
    }
  }
  const entry=bayFrame(K,...toe,0,A);
  entry.box(0,0,2.581,2.631,.149,.432,ink);
  entry.box(0,.08,2.623,2.52,.057,.351,bronze);
  entry.box(0,.109,2.597,2.553,.051,.024,gold);
  entry.sign('파미에스테이션   2층',0,.124,2.8,2.242,.202);
  entry.box(0,.012,2.548,2.366,.094,.041,cool);
  entry.box(0,.29,.006,2.393,.378,.022,'famille-stair-dots');
  stair.box(0,-.352,.014,2.42,.371,.028,'famille-stair-dots');
}


// A carpeted vestibule behind the first flight. The original rectangular
// slab cut across the upper right corner of the diagonal stair. Derive the
// opening directly from the ramp width, then continue to the doorway.
function entranceFloor(k){
  const {K,P}=k;
  const carpet=K.texture('famD2WovenCarpet',384,384,(g,w,h)=>{
    const rnd=K.rand(2406);
    g.fillStyle='#5e5149';g.fillRect(0,0,w,h);
    for(let i=-1;i<19;i++)for(let j=-1;j<18;j++){
      const x=24*i+12*(j%2),y=24*j;
      g.strokeStyle=i%3===0?'#685b51':'#625349';g.lineWidth=1.9;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+12,y+11);g.lineTo(x+24,y);g.stroke();
    }
    for(let i=0;i<39000;i++){
      g.fillStyle=i%2?'rgba(36,23,18,.21)':'rgba(255,234,198,.13)';
      g.fillRect(w*rnd(),h*rnd(),.62+rnd(),.52+rnd()*2.27);
    }
  },[1.832,1.832]);
  const V=17.9;
  // Two millimetres of tolerance across the first tread retain
  // continuous support even at the high corner by the bronze return.
  const rim=[-36.5184,18.5598],far=[-38.343,16.8507];
  const j=contactU(rim,V);
  const poly=[[-41,17.71],[-38.929,17.71],[-38.929,far[1]],far,rim,[j,V],
    [-28.1,V],[-28.1,21.1],[-41,21.1]];
  K.slab(poly.map(pt=>P(...pt)),5,{mat:carpet,thick:.214,edgeMat:bronze,under:'ceiling'});
  // Continue the landing's marble sill and wood cladding up to the cut.
  const n=k.frame(-37.4321,17.7068,k.S);
  const a=P(...far),b=P(...rim),x=(a[0]+b[0])*.5,z=(a[1]+b[1])*.5;
  const slab=bayFrame(K,x,z,5,Math.atan2(a[1]-b[1],b[0]-a[0]));
  slab.box(0,.014,.006,2.499,.079,.025,alloy);
  n.box(-.101,.784,.005,1.417,.053,.014,alloy);
  const end=bayFrame(K,70.3,147,5,Math.atan2(-10.8,-5.2));
  end.box(0,-.631,.011,2.511,.027,.021,bronze);
  end.box(0,-.693,.012,2.527,.041,.018,gold);
  return {edge:j};
}

function contactU(rim,v){
  // In the retail frame an x-parallel cut is the tangent to the first
  // step. The other edge must follow the handrail toward the lower end.
  return rim[0]+(rim[1]-v)*.9364;
}

function welcomePanel(k){
  const {frame,S}=k;
  const outer=frame(-39.253,17.827,S);
  outer.box(0,0,0,1.209,.192,2.616,blackened);
  outer.box(0,.058,.053,1.167,.213,2.498,bronze);
  outer.box(0,.164,.095,1.091,.057,2.423,0x2b2723);
  outer.box(0,.193,.178,.992,.057,2.27,0x383431);
  for(const m of sides){
    outer.box(m*.486,.231,.204,.022,.019,2.213,gold);
    outer.box(m*.579,.136,.224,.041,.031,2.214,alloy);
  }
  for(const h of [.197,2.411])outer.box(0,.221,h,.985,.037,.018,gold);
  for(const h of [.582,1.942])outer.box(0,.236,h,.368,.023,.018,chamfer);
  outer.sign('FAMILLE STATION',0,.243,1.411,.914,.098,'#e4c785',{pxPerM:411});
  outer.sign('EPICURES',0,.243,1.252,.763,.095,'#e4c785',{pxPerM:383});
  outer.box(0,.082,2.578,1.223,.354,.066,bronze);
  outer.box(0,.142,2.546,1.121,.101,.029,guide);
  // The ornaments use the same handedness on the car park and stair sides.
  for(const [u,r] of [[-39.891,k.E],[-38.654,k.W]]){
    const f=frame(u,17.523,r);
    f.box(0,.018,.026,.711,.083,2.589,ink);
    f.box(0,.074,.136,.649,.075,2.402,k.reeds);
    f.box(0,.098,.973,.638,.081,.846,iron);
    f.sign('2층',0,.166,1.403,.554,.281);
  }
  const q=frame(-37.942,16.287,S);
  for(let j=0;j<13;j++){
    const x=-2.293+.351*j;
    q.box(x,0,3.012,.068,3.166,.141,brushed);
  }
  for(const x of [-1.142,.464]){
    q.box(x,0,2.945,1.122,1.148,.104,blackened);
    q.box(x,0,2.916,1.041,1.066,.059,cool);
    for(const m of sides)q.box(x+m*.373,0,2.905,.017,1.065,.04,alloy);
  }
}

function entranceLift(k){
  const {K,N,frame}=k;
  const stone=granite(K);
  const ex=69.4,ez=152.5;
  const shaft=bayFrame(K,ex,ez,0,N);
  const outline=(w,t,b)=>{
    const plan=[[-w/2,t],[w/2,t],[w/2,b],[-w/2,b]];
    return plan.map(([u,v])=>{const p=shaft.at(u,v);return [p.x,p.z];});
  };
  // The engine supplies the inset cabin floor and moving interface.
  // Landing slabs stop at its sill and at the public carpet edge.
  K.slab(outline(4.089,1.044,3.924),0,{mat:stone,thick:.18});
  // A floor jump inside the car must not unload the page. The two
  // cabins share the indoor cluster; the ground porch ends at the canopy.
  for(const [y,floor] of [[0,'1F'],[5,'2F']])K.zone({
    name:'파미에 동관 승강기',floor,poly:outline(2.222,-1.061,1.217),
    y0:y-.109,y1:y+2.714,priority:23,streetAccess:false
  });
  K.zone({name:'파미에스테이션',sub:'동관 승강기',floor:'1F',
    poly:outline(3.798,1.038,3.87),y0:-.087,y1:2.725,priority:19,streetAccess:false});
  K.slab(outline(2.514,1.043,1.422),5,{mat:stone,thick:.17,edgeMat:ink});
  K.elevator({name:'파미에 동관 승강기',x:ex,z:ez,rotY:N,w:2.2,d:2.1,
    mat:brushed,doorMat:steel,topH:2.793,floors:[
      {label:'1F',y:0,name:'지상 출입구'},
      {label:'2F',y:5,name:'식당가 · 주차장'}]});
  K.slab(outline(2.623,-1.273,1.453),7.844,{mat:steelRoof,edgeMat:alloy,under:ivory,thick:.15,walk:false});
  for(const m of sides){
    shaft.box(1.194*m,.036,.008,.132,2.367,7.691,k.limestone);
    for(const d of [-1.237,1.223]){
      shaft.box(m*1.197,d,.014,.163,.176,7.801,bronze);
      shaft.box(m*1.246,d,.132,.131,.052,7.563,brushed);
    }
    shaft.box(m*1.22,.093,.039,.228,2.444,.238,steel);
    shaft.box(m*1.217,.093,4.724,.221,2.436,.142,rimLift);
  }
  shaft.box(0,-1.172,.06,2.319,.099,7.631,k.reeds);
  shaft.box(0,1.117,2.788,2.292,.139,2.114,k.limestone);
  for(const y of [3.035,4.743])shaft.box(0,1.224,y,2.461,.095,.064,bronze);
  for(const y of [0,5]){
    const q=bayFrame(K,ex,ez,y,N);
    // Cabin trim is inside the shared shaft footprint and leaves the
    // engine's button, direction indicator and open landing untouched.
    q.box(0,-.929,.047,2.049,.074,2.592,steel);
    q.box(0,-.866,.478,1.922,.063,1.786,k.limestone);
    q.box(0,-.798,.531,1.796,.095,1.644,0x998d7f);
    q.box(0,-.746,.579,1.693,.036,1.553,0xe0d6c5);
    q.sign('파미에스테이션',0,-.707,1.584,1.461,.177,'#514236');
    q.box(0,-.779,.827,1.912,.115,.064,bronze);
    q.box(0,-.699,.841,1.802,.075,.037,alloy);
    for(const m of sides){
      q.box(m*.974,0,.074,.079,1.865,2.432,steel);
      q.box(m*.951,0,.184,.084,1.791,2.199,0xbeb8a9);
      q.box(m*.898,0,.841,.089,1.643,.05,alloy);
      q.box(m*.872,0,2.392,.063,1.756,.092,cool);
      q.box(m*1.106,1.278,.053,.193,.405,2.542,steel);
      q.box(m*1.059,1.44,.106,.045,.112,2.428,alloy);
      q.box(m*1.178,1.453,.181,.075,.048,2.276,bronze);
      q.box(m*1.11,1.511,.017,.208,.056,.185,blackened);
    }
    q.box(0,0,2.538,2.089,2.036,.138,blackened);
    q.box(0,0,2.501,1.684,1.728,.084,cool);
    for(let i=-1;i<=1;i++)q.box(i*.431,0,2.473,.051,1.776,.063,alloy);
    q.box(0,1.303,2.519,2.373,.381,.107,bronze);
    q.box(0,1.446,2.475,2.112,.14,.051,cool);
    q.box(0,1.276,.003,1.587,.349,.025,brushed);
    for(const d of [1.145,1.233,1.322])q.box(0,d,.018,1.531,.026,.013,steel);
  }
  shaft.box(0,2.325,2.761,3.807,3.022,.164,steel);
  shaft.box(0,2.307,2.713,3.577,2.995,.053,k.reeds);
  shaft.box(0,3.681,2.616,3.816,.245,.368,ink);
  shaft.sign('파미에스테이션    승강기   ↑',0,3.824,2.791,3.387,.218);
  shaft.box(0,3.541,2.59,3.571,.084,.072,cool);
  shaft.box(0,3.239,.006,2.049,.389,.017,'famille-stair-dots');
  for(const m of sides){
    shaft.box(m*1.736,3.526,.021,.114,.133,2.722,bronze,true);
    shaft.box(m*1.742,2.419,.019,.119,2.173,.342,k.limestone,true);
    shaft.box(m*1.738,2.382,.346,.044,2.197,2.376,k.glass,true);
    shaft.box(m*1.478,1.269,.012,.609,.105,2.697,brushed,true);
    for(const d of [1.34,2.434])shaft.box(m*1.737,d,.012,.115,.087,2.69,steel);
    for(const h of [.312,1.062,2.344])shaft.box(m*1.739,2.431,h,.117,2.181,.066,brushed);
    shaft.box(m*1.439,2.494,2.671,.094,1.922,.062,cool);
    shaft.box(m*1.738,3.533,.064,.177,.183,.32,brushed);
    for(const h of [.506,1.012,1.516,1.993,2.422])shaft.box(m*1.741,3.604,h,.129,.047,.083,alloy);
  }
  const hall=frame(-34.602,20.934,N);
  hall.box(0,0,2.435,2.422,.156,.174,ink);
  hall.sign('승강기   ·   1층 지상 출입구',0,.089,2.526,2.229,.115);
  hall.box(0,.416,.011,1.202,.305,.022,'famille-stair-dots');
}
const rimLift={color:0x856744,gloss:.533};


// Menu cases stop at each return, before the elevator or stair reveal.
// Shape and sill heights come from the upper walk photographs. The
// rotation of the food selection is a reconstruction, not a schedule.
function menuCase(k,f,{dish,restaurant,detail,tint}){
  f.box(0,.015,.609,1.172,.124,1.669,blackened);
  f.box(0,.085,.669,1.105,.086,1.556,bronze);
  f.box(0,.149,.728,1.019,.083,1.438,cream);
  f.box(0,.201,.754,.955,.061,1.389,tint);
  f.box(0,.227,.987,.842,.057,.846,chamfer);
  plateStudy(k,f,dish,0,.271,1.416,.798);
  f.sign(restaurant,0,.248,2.004,.868,.114,'#fff4e2',{pxPerM:371});
  f.sign(detail,0,.253,.878,.836,.112,'#ffefd7',{pxPerM:347});
  for(const n of sides){
    f.box(n*.559,.121,.613,.027,.093,1.647,alloy);
    f.box(n*.519,.151,.724,.021,.13,1.443,opal);
  }
  f.box(0,.286,.719,1.021,.013,1.453,k.glass);
  f.box(0,.196,.626,1.181,.258,.084,bronze);
  f.box(0,.237,2.214,1.136,.214,.071,bronze);
  f.box(0,.289,2.186,1.057,.094,.032,guide);
}

function pictureWall(k,u0,u1,v,rot,list){
  const w=u1-u0,pitch=w/list.length;
  const f=k.frame((u0+u1)*.5,v,rot);
  f.box(0,0,.035,w,.073,2.532,k.limestone);
  f.box(0,.039,.068,w,.097,.423,k.reeds);
  f.box(0,.067,.391,w,.089,.099,bronze);
  f.box(0,.099,.466,w,.076,.039,gold);
  f.box(0,.042,2.399,w,.152,.118,dark);
  f.box(0,.083,2.372,w,.061,.043,opal);
  for(let i=0;i<=list.length;i++){
    const x=-w/2+pitch*i;
    f.box(x,.038,.014,.146,.13,2.576,walnut);
    f.box(x,.104,.158,.036,.036,2.219,alloy);
    f.box(x,.111,.021,.173,.101,.207,steel);
    if(i===list.length)break;
    const [dish,restaurant,detail,tint]=list[i];
    const pos=rot===k.N?u0+pitch*(i+.5):u1-pitch*(i+.5);
    menuCase(k,k.frame(pos,v,rot),{dish,restaurant,detail,tint});
  }
}

function welcomeLintel(k){
  const N=k.frame(-28.101,19.5,k.E);
  N.box(0,0,2.403,3.167,.193,.261,ink);
  N.box(0,.124,2.427,2.993,.141,.197,blackened);
  N.box(0,.099,2.365,3.012,.167,.079,bronze);
  N.box(0,.136,2.341,2.711,.101,.038,opal);
  N.sign('파미에스테이션    2층 식당가',0,.204,2.526,2.409,.149);
  const back=k.frame(-28.101,19.5,k.W);
  back.box(0,.102,2.562,3.161,.167,.172,bronze);
  back.box(0,.091,2.733,3.174,.144,.604,k.reeds);
  back.box(0,.134,2.825,3.069,.162,.414,ink);
  back.sign('주차장  ·  지상 출입구   ↑',0,.233,3.031,2.892,.179);
  back.box(0,.167,3.208,3.066,.119,.047,gold);
  for(const m of sides){
    N.box(m*1.342,.069,.011,.097,.29,2.449,ink);
    N.box(m*1.478,.072,.039,.167,.233,2.443,k.reeds);
    N.box(m*1.366,.172,.039,.074,.044,2.351,alloy);
    N.box(m*1.39,.08,.024,.205,.367,.151,brushed);
    for(let j=0;j<2;j++){
      const x=m*(1.331+j*.127);
      N.box(x,.564,.125,.031,1.071,2.201,k.glass);
      for(const d of [.139,2.28])N.box(x,.568,d,.052,1.077,.064,ink);
      N.box(x,1.089,.067,.052,.064,2.314,ink);
      N.box(x,1.116,.903,.051,.072,.526,brushed);
    }
  }
  N.box(0,.056,.012,2.574,.233,.018,steel);
  N.box(0,-.176,.009,2.59,.316,.019,k.limestone);
  for(const m of sides)N.box(0,m*.099,.026,2.625,.021,.012,bronze);
}

// Narrow beam pockets leave 2.42 m clear past the doors and 2.54 m in
// the central path. A recessed linear wash separates wood and stone.
function lobbyCeiling(k){
  const f=k.frame(-34.559,19.503,k.W);
  f.box(0,0,2.585,3.164,12.729,.053,dark);
  for(const m of sides){
    f.box(m*1.437,0,2.494,.221,12.781,.123,bronze);
    f.box(m*1.289,0,2.512,.107,12.719,.072,guide);
    f.box(m*1.166,0,2.506,.08,12.756,.092,dark);
    f.box(m*.744,0,2.54,.059,12.721,.062,alloy);
  }
  for(let j=0;j<8;j++){
    const z=(j-3.5)*1.54;
    f.box(0,z-.771,2.533,2.312,.123,.071,dark);
    f.box(0,z-.766,2.506,2.311,.039,.042,bronze);
    f.box(0,z,2.551,1.364,1.422,.042,k.reeds);
    for(const m of sides){
      f.disk(m*.887,z,2.479,.124,.113,bronze,16);
      f.disk(m*.887,z,2.462,.086,.041,opal,14);
    }
    const tint=j%2?steel:bronze;
    f.box(0,z,2.521,.582,.162,.034,tint);
    for(const x of [-.068,0,.068])f.box(0,z+x,2.504,.572,.04,.031,ink);
  }
  for(const d of [-1.066,.867]){
    f.box(d,.484,.009,.078,11.809,.012,dark);
    f.box(d+.053,.484,.01,.019,11.809,.016,alloy);
  }
}

export function entranceGallery(k){
  const {frame,N,S,detail}=k;
  const {edge}=entranceFloor(k);
  entranceFlight(k);
  entranceLift(k);
  detail('파미에 동관 2층 · 주차장과 계단이 만나는 전실',-41,14.123,-27.692,21.15,()=>{
    welcomePanel(k);
    welcomeLintel(k);
    lobbyCeiling(k);
    pictureWall(k,edge+.351,-28.412,17.996,S,[
      [0,'크리스피프레시','연어 포케',0x3f5841],[2,'청담미역','가자미 미역국',0x254145],
      [3,'마르르','마라탕',0x7f2623],[4,'한우리','등심 샤브샤브',0x4c3227]
    ]);
    pictureWall(k,-40.617,-35.979,20.996,N,[
      [6,'오장동 함흥냉면','회냉면',0x582b23],[5,'한우리','로스편채',0x4e362b]
    ]);
    pictureWall(k,-33.158,-28.411,20.996,N,[
      [1,'크리스피프레시','샐러드',0x49593c],[7,'크리스피프레시','슈퍼볼',0x445943]
    ]);
    const strip=frame(-36.032,18.004,S);
    strip.box(0,0,.061,.74,.141,2.475,bronze);
    strip.box(0,.102,.189,.643,.119,2.214,k.reeds);
    strip.box(0,.166,1.101,.632,.062,.821,ink);
    strip.sign('계단',0,.219,1.682,.535,.173);
    strip.sign('↗  1층',0,.219,1.413,.534,.128);
  });
  return edge;
}

// The iron guard has one complete arch per bay. Terminate the tubes at
// each entrance instead of letting the final arc overhang the jamb.
export function galleryGuard(k,f,width){
  const count=Math.ceil(width/.774),pitch=width/count,left=-width/2;
  const {rod}=k;
  for(const [h,w,d,t,m] of [[.011,width,.096,.047,ink],[.186,width,.058,.052,blackened],
    [.987,width,.06,.057,ink],[1.044,width+.009,.064,.018,gold],[1.062,width+.016,.079,.047,dark]]){
    f.box(0,0,h,w,d,t,m);
  }
  for(let j=0;j<=count;j++){
    const x=left+pitch*j;
    const post=j%3===0||j===count;
    f.box(x,0,.037,post?.055:.033,.045,.972,ink);
    if(post){
      f.box(x,0,.032,.118,.133,.093,bronze);
      f.box(x,0,.126,.079,.089,.053,brushed);
      f.box(x,0,.923,.08,.071,.046,alloy);
    }
    if(j===count)continue;
    const mid=x+.5*pitch,r=(pitch-.088)*.5;
    const pt=t=>f.xyz(mid+r*Math.cos(t),0,.657+.31*Math.sin(t));
    for(let a=0;a<9;a++)rod(pt(pi*a/9),pt(pi*(a+1)/9),.023,blackened);
    for(const m of sides)f.box(mid+m*r,.002,.198,.023,.023,.465,ink);
  }
}

// The fanlight is cut through the actual masonry. A set of radial bronze
// ribs supports separate pieces of clear glazing behind the stone arch.
export function upperFanlight(k){
  const {K,frame,detail,rod,E}=k;
  const f=frame(8.55,16.15,E),g=frame(6.374,13,k.S);
  f.box(0,0,0,5.805,.268,.827,brick,true);
  f.box(0,0,.788,5.913,.389,.063,k.limestone);
  brickArch(K,f,{span:5.8,spring:.852,crown:3.667,top:4.431,depth:.236,rim:.216,
    pier:.253,brick,ashlar:true});
  f.box(0,-.003,.812,5.79,.032,.321,k.glass,true);
  detail('2층 아치창의 방사형 청동 살과 난간',4.13,12.87,9.987,19.38,()=>{
    const pt=(t,r=1,z=0)=>f.xyz(2.892*Math.cos(t)*r,z,.858+2.8*Math.sin(t)*r);
    const normal=[Math.sin(E),0,Math.cos(E)];
    for(let i=0;i<32;i++){
      const a=pi*i/32,b=pi*(i+1)/32;
      // Leave the central glass untinted. A single layer keeps a clear
      // view of the escalator trusses below even at an oblique angle.
      K.quad(k.glass,[pt(0,0),pt(a),pt(b),pt(0,0)],normal);
      for(const [r,z,w,m]of [[1,.014,.079,ink],[.973,.027,.031,gold],
        [.69,.011,.041,blackened],[.247,.017,.081,ink],[.218,.029,.027,gold]]){
        rod(pt(a,r,z),pt(b,r,z),w,m);
      }
      if(i%4===0)rod(pt(a,.237),pt(a,.99),.048,ink);
    }
    for(const h of [.119,.164])f.box(0,0,h,5.807,.304,.039,bronze);
    f.box(0,.19,.035,5.806,.159,.096,cream);
    f.box(0,.226,.791,5.975,.152,.078,alloy);
    f.box(0,.271,.852,5.956,.22,.057,k.limestone);
    for(let i=-2;i<=2;i++){
      f.box(1.338*i,.199,.845,.041,.046,.306,brushed);
      f.box(1.338*i,.196,.917,.084,.148,.034,gold);
    }
    f.box(0,.181,1.121,5.747,.071,.052,dark);
    for(const d of [.045,.787,.961])g.box(0,.043,d,4.365,.159,.072,d<.5?bronze:cream);
    g.box(0,0,1.03,4.371,.244,.057,alloy);
    const j=frame(4.2,12.386,k.W);
    j.box(0,0,1.03,1.208,.242,.061,alloy);
    for(const [a,b]of[[8.566,9.896],[13.445,14.354]])galleryGuard(k,frame((a+b)/2,19.264),b-a);
  },{visualOnly:true});
}

const signsPrepared=new WeakSet();
// The script photographed on the brickwork is redrawn locally, including
// the warm centreline of the tubing and pink light falling on the brick.
function epicures(k,f){
  const {K}=k;
  if(!signsPrepared.has(K.T)){
    signsPrepared.add(K.T);
    K.texture('famEpicureTubeMask',1024,192,(g,w,h)=>{
      const title='Here To Delight You!';
      g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
      g.font='italic 92px "Snell Roundhand", "URW Chancery L", Georgia, serif';
      for(const [n,col,s] of [[12,'#e841a1',44],[8,'#ff69ae',23],[5,'#ff92c8',12],[.91,'#ffe6f3',6]]){
        g.lineWidth=n;g.strokeStyle=col;
        g.shadowBlur=s;g.shadowColor='#ff2987';
        g.strokeText(title,w/2,h/2,.923*w);
      }
      g.fillStyle='#ffedfb';g.fillText(title,w/2,h/2,.923*w);
    });
    K.material('famEpicures',new K.THREE.MeshBasicMaterial({
      map:K.T.surface('famEpicureTubeMask').tex,transparent:true,depthWrite:false
    }));
  }
  for(let j=-3;j<=3;j++){
    f.box(.403*j,.036,2.163,.033,.086,.056,bronze);
  }
  f.face('famEpicures',0,.091,1.889,3.29,.619);
  f.box(0,.029,.768,2.316,.079,.989,blackened);
  f.box(0,.097,.801,2.261,.064,.923,gold);
  f.box(0,.136,.836,2.184,.078,.852,0x4b2937);
  f.box(0,.185,.836,2.112,.018,.847,0x38212a);
  for(const m of sides){
    f.box(m*1.015,.197,.882,.009,.01,.761,alloy);
    f.box(0,.197,1.261+m*.38,2.039,.01,.012,alloy);
    for(const n of sides)f.box(m*1.009,.199,1.264+n*.375,.048,.017,.043,gold);
  }
  f.sign('FAMILLE STATION',0,.21,1.353,1.735,.203,'#efd99a',{pxPerM:328});
  f.sign('E P I C U R E S',0,.21,1.135,1.081,.173,'#ffdfa5',{pxPerM:376,bold:false});
  f.box(0,.049,.751,2.414,.277,.055,dark);
  f.box(0,.108,.789,2.381,.173,.019,gold);
}

function extinguisher(k,f){
  const red={color:0xb4271f,gloss:.46};
  f.box(0,.129,.019,.353,.339,.051,red);
  f.box(0,.107,.069,.337,.264,.045,ink);
  vessel(k.K,f,.014,.171,.095,.104,.458,
    [[.84,0],[1,.04],[1,.84],[.95,.905],[.73,.956],[.33,.997],[0,1]],red);
  f.disk(.014,.171,.536,.037,.104,bronze);
  f.box(.054,.18,.611,.152,.041,.034,red);
  f.box(.054,.18,.656,.199,.038,.025,blackened);
  k.rod(f.xyz(.029,.168,.594),f.xyz(-.132,.191,.544),.024,iron);
  k.rod(f.xyz(-.132,.191,.544),f.xyz(-.116,.251,.192),.027,iron);
  f.sign('소화기',0,.147,.349,.131,.107,'#fff7e1',{pxPerM:527});
  f.box(0,.038,1.129,.187,.069,.453,brushed);
  f.sign(['소','화','기'],0,.08,1.362,.146,.416,'#fff5dd',{bg:'#b23c2b',pxPerM:376});
}


function plaqueWall(k){
  const {K,frame,N}=k;
  const f=frame(-17.089,20.948,N);
  const names=['KEY COFFEE COMPANY','FOURB ROASTERY BAGEL','hoho','한우리','CREAM LABEL',
    '天津包子','오장동 함흥냉면','와라쿠 샤샤','crispy fresh','Buddha’s Belly',
    'FAMILLE STATION','갓덴스시','CENTRAL YONSEI','Mi&Mi','JAJU'];
  // These are the fifteen upraised plaques at photo 249, not an inferred
  // shop location. Preserve the sequence at the short return by the seat.
  f.box(0,0,.745,4.378,.178,1.764,0x69422c);
  f.box(0,.074,.782,4.263,.069,1.691,k.reeds);
  for(const m of sides){
    f.box(m*2.166,.078,.723,.048,.122,1.8,gold);
    f.box(0,.101,1.642+m*.879,4.39,.158,.035,alloy);
  }
  for(const [i,n] of names.entries()){
    const x=(i%5-2)*.837,h=2.165-Math.floor(i/5)*.54;
    f.box(x,.134,h-.235,.755,.084,.469,bronze);
    f.box(x,.181,h-.217,.718,.041,.434,alloy);
    f.box(x,.206,h-.199,.686,.014,.398,i%3?0xe6c285:0xf3d5a0);
    f.sign(n,x,.217,h,.638,n.length>13?.225:.179,'#403122',{pxPerM:509,bold:false});
    for(const a of sides)for(const b of sides)f.box(x+a*.31,.219,h+b*.176,.016,.016,.016,bronze);
  }
  f.box(0,.221,2.576,4.516,.56,.117,dark);
  f.box(0,.379,2.544,4.389,.118,.054,opal);
  f.box(0,.467,2.529,4.529,.09,.06,bronze);
  // Slatted walnut seat with two supports inside the cutout.
  contact(K,f,0,.382,4.781,1.276);
  f.box(0,.433,.055,3.954,.327,.354,iron,true);
  for(let i=0;i<7;i++)f.box(0,.19+i*.075,.433,4.124,.068,.049,walnut);
  f.box(0,.449,.409,4.085,.471,.025,ink);
  for(const x of [-1.703,-.636,.636,1.703]){
    f.box(x,.393,.084,.071,.564,.35,bronze);
    f.box(x,.372,.008,.122,.617,.066,blackened);
    f.box(x,.393,.065,.087,.563,.043,gold);
  }
  k.client(-18.46,20.508,N+.11,0x647468,'knit',true);
  k.client(-15.581,20.511,N-.146,0xa87554,'blouse',true);
}

function arrivalDirectory(k){
  const f=k.frame(-25.655,18.142);
  const p=k.frame(-25.655,18.142,k.N);
  contact(k.K,f,0,.015,1.25,.733);
  f.box(0,0,.012,.851,.382,.099,blackened,true);
  f.box(0,0,.089,.748,.156,2.122,ink,true);
  for(const m of sides)f.box(.364*m,0,.133,.035,.174,2.082,bronze);
  f.box(0,.084,.215,.669,.019,1.932,0x31443c);
  f.box(0,.113,2.109,.63,.053,.035,opal);
  f.sign('2F',-.198,.125,1.872,.199,.195,'#ffeac6');
  f.sign('파미에스테이션',.089,.125,1.858,.311,.098,'#e6ce9a',{pxPerM:584});
  for(const [i,label]of ['차알','소이연남','케르반','이비티 피자','빈브라더스'].entries()){
    const h=1.617-i*.243;
    f.box(0,.111,h+.104,.582,.017,.01,alloy);
    f.sign(label,-.029,.127,h,.418,.096,'#fff4d8',{pxPerM:518});
    f.sign('←',.235,.127,h,.078,.077,'#ffe19e',{pxPerM:587});
  }
  p.sign('파미에스테이션',0,.082,1.536,.584,.125,'#f8e8cf',{pxPerM:388});
  p.sign('주차장   ←',0,.082,1.291,.566,.135,'#fff4df',{pxPerM:369});
}

function arcadeSoffit(k){
  const h=k.frame(-21.089,19.465,k.N);
  for(const m of sides){
    h.box(0,m*1.367,3.162,13.828,.284,.201,ink);
    h.box(0,m*1.367,3.126,13.707,.146,.04,bronze);
    h.box(0,m*1.367,3.113,13.581,.058,.026,m<0?opal:cool);
  }
  for(let j=0;j<55;j++){
    h.box(-6.854+j*.253,0,3.27,.052,2.679,.172,j%3?0x332e2d:0x49392e);
  }
  for(const x of [-6.45,-3.952,-1.468,1.037,3.541,6.053]){
    h.box(x,0,3.113,.148,2.948,.168,ink);
    h.box(x,0,3.058,.121,2.916,.063,bronze);
    for(const m of sides){
      h.disk(x,m*.821,2.895,.126,.169,blackened);
      h.disk(x,m*.821,2.844,.134,.067,bronze);
      h.disk(x,m*.821,2.835,.091,.017,cool);
    }
  }
  for(let j=0;j<5;j++){
    const x=-5.193+2.491*j;
    h.box(x,0,3.145,1.625,.239,.188,blackened);
    h.box(x,0,3.123,1.573,.208,.043,brushed);
    h.box(x,0,3.113,1.49,.137,.018,cool);
  }
  for(const m of sides){
    h.box(0,1.441*m,.014,13.952,.043,.011,bronze);
    h.box(0,1.363*m,.012,13.952,.094,.011,dark);
  }
}

export function arrivalArcade(k){
  const {K,frame,detail,client,N,S,E,P}=k;
  // Taller support feet are the only walk blockers. Visible rails and
  // plaque faces share the same coordinates as their contact surfaces.
  detail('파미에스테이션 · 식당가 진입부',-28.11,17.808,-13.873,21.112,()=>{
    arcadeSoffit(k);
    const f=frame(-21.142,20.976,N);
    f.box(0,.031,.027,13.707,.149,.137,blackened);
    f.box(0,.017,.133,13.747,.149,.051,gold);
    for(const u of [-27.73,-22.851,-19.591,-14.722]){
      const b=frame(u,20.932,N);
      b.box(0,.051,.133,.257,.134,3.071,0x99532f);
      b.box(0,.107,.187,.187,.079,2.956,brick);
      b.box(0,.092,.102,.276,.198,.133,bronze);
      b.box(0,.077,2.896,.291,.173,.189,cream);
    }
    epicures(k,frame(-25.064,21.006,N));
    extinguisher(k,frame(-27.121,20.95,N));
    plaqueWall(k);
    arcadeRelief(k);
    arrivalDirectory(k);
    const a=frame(-14.031,20.548,E);
    a.box(0,.016,.032,1.086,.085,2.818,bronze);
    a.box(0,.052,.102,.952,.082,2.611,k.reeds);
    a.box(0,.095,.414,.884,.057,2.071,0x334339);
    a.sign('2F',0,.141,2.157,.616,.27,'#eed4a4');
    a.sign(['케르반','이비티 피자','빈브라더스'],0,.145,1.457,.727,.742,'#f8efdd',{pxPerM:376});
    a.sign('↗',0,.139,.755,.415,.307,'#ebc071');
    a.box(0,.181,2.498,.923,.236,.061,bronze);
    a.box(0,.218,2.468,.816,.069,.036,opal);
    for(const [a,b] of [[-26.982,-24.097],[-22.715,-14.472],[-13.117,-9.103],[-7.681,-5.539]]){
      galleryGuard(k,frame((a+b)/2,17.901),b-a);
    }
  });
  const [x,z]=P(-21.63,16.683);
  K.interact({x,y:5,z,r:1.775,shop:'차알',floor:'2F',label:'차알 직원에게 메뉴 문의'});
  detail('차알 · 안내대와 식사 손님',-26.82,11.91,-14.603,17.786,()=>{
    client(-21.63,16.683,S,0x362525,'shirt');
    for(const [i,[x,d]] of [[-4.47,2.42],[-4.47,4.37],[.02,4.36],[1.41,2.44],[3.99,2.44],[3.99,4.44]].entries()){
      const u=-20.74+x,v=17.84-d;
      client(u-.374,v-.626,S+.103,[0x80604b,0x58514c,0x624539,0x638479,0x444440,0x523f44][i],i%2?'shirt':'cardigan',true);
      if(i!==1)client(u+.394,v+.652,N-.056,i%2?0x664c42:0xb29b74,i%2?'blouse':'stripe',true);
      if(i===2||i===5)client(u+.384,v-.626,S-.129,0x5f6575,'suit',true);
    }
  },{visualOnly:true});
}

// Shallow route relief on the return wall opposite the Char reception
// desk. Directions refer only to the traversable in-game hallway.
function arcadeRelief(k){
  const f=k.frame(-21.209,20.989,k.N);
  f.box(0,.014,.775,2.571,.082,1.436,blackened);
  f.box(0,.058,.802,2.517,.047,1.391,gold);
  f.box(0,.089,.832,2.427,.074,1.326,0x344841);
  f.box(0,.134,1.762,2.17,.015,.013,alloy);
  f.sign('2F',-.861,.137,1.956,.38,.226,'#f7d398',{pxPerM:368});
  f.sign('파미에스테이션',.409,.137,1.961,1.226,.164,'#f9edda',{pxPerM:335});
  f.sign('←  주차장',-.676,.14,1.039,.738,.117,'#fff2e0',{pxPerM:312});
  f.sign('에스컬레이터  →',.518,.14,1.039,.899,.122,'#fff2e0',{pxPerM:334});
  f.box(0,.14,1.322,2.123,.019,.034,gold);
  for(const [x,label]of [[-.792,'차알'],[-.252,'소이연남'],[.267,'케르반'],[.794,'이비티 피자']]){
    f.box(x,.156,1.254,.069,.035,.169,alloy);
    f.box(x,.169,1.258,.026,.025,.156,bronze);
    f.sign(label,x,.147,1.575,.476,.099,'#f9eacf',{pxPerM:428});
  }
  f.box(0,.093,2.251,2.642,.259,.068,bronze);
  f.box(0,.152,2.224,2.457,.127,.043,opal);
}


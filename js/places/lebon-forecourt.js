// Ground-floor thresholds. Geometry outside the surveyed envelope follows
// the photo-relative side passage and the existing street-side gate position.
// Unchanged supports and clear door widths keep both arrival routes open.
const trim={solid:false},iron=0x333936,alloy={color:0xb2b0a5,gloss:.43},brass=0x9a774d;
const ash=0x57544e,edge=0x747065,cream=0xd5c9b3;
const light={tex:'emit',color:0xffedc9},blue={tex:'emit',color:0xb0cde0};
const PI=Math.PI;

export function flightFinish(L,u0,u1,v,lo,hi,count){
  const {box,beam}=L;
  const run=(u1-u0)/count,rise=(hi-lo)/count;
  for(let j=0;j<count;j++){
    const u=u0+(j+.074)*run,h=lo+(j+1)*rise;
    box(u,v,h+.005,.042,2.324,.009,ash,trim);
    box(u+run*.13,v,h+.006,.013,2.323,.008,alloy,trim);
    if(j%2===0)for(const side of [-1,1]){
      const z=v+side*1.201;
      box(u0+j*run,z,h-.033,.066,.066,.794,iron,trim);
      const x=u0+(j+1)*run;
      beam([x,z,h+.089],[x,z,h+.864],.024,iron);
      for(const d of [-1,1]){
        beam([x,z,h+.25],[x+d*run*.568,z,h+.429+d*rise*.571],.031,ash);
        beam([x+d*run*.568,z,h+.429+d*rise*.571],[x,z,h+.608],.031,ash);
      }
    }
  }
  for(const side of [-1,1]){
    const z=v+side*1.201;
    beam([u0,z,lo+.982],[u1,z,hi+.982],.071,iron);
    beam([u0,z,lo+.177],[u1,z,hi+.177],.046,iron);
    beam([u0,z,lo+.838],[u1,z,hi+.838],.047,iron);
    beam([u0,z,lo-.138],[u1,z,hi-.138],.079,edge);
    for(const [x,h]of [[u0,lo],[u1,hi]])box(x,z,h,.071,.071,.981,ash,trim);
  }
}

export function thresholdTrim(L){
  const {box,cyl,U,sign,W}=L;
  // Entry under the balcony, with a recessed panel ceiling and cold silver
  // slide guides. Neither side of the centre-line uses a decorative collider.
  for(let j=-3;j<=3;j++){
    const x=U+j*1.427;
    box(x,-1.997,5.146,1.414,3.951,.072,cream,trim);
    box(x,-3.777,5.112,1.411,.063,.05,edge,trim);
    for(const v of [-1.171,-3.189]){
      cyl(x,v,5.091,.116,.051,iron,{...trim,seg:9});
      cyl(x,v,5.087,.089,.024,light,{...trim,seg:9});
    }
  }
  box(U,-.449,.031,3.619,.679,.019,edge,trim);
  for(let j=0;j<6;j++)box(U,-.741+j*.111,.049,3.61,.024,.009,alloy,trim);
  box(U,-1.481,.033,4.161,1.212,.014,0x5a4a3d,trim);
  for(let j=0;j<15;j++)box(U,-2.013+j*.077,.046,3.926,.018,.009,0x796450,trim);
  box(U,-.093,3.385,6.698,.346,.096,alloy,trim);
  box(U,-.266,3.144,5.687,.054,.021,light,trim);
  box(U,-.284,3.207,.372,.168,.151,iron,trim);
  box(U,-.382,3.246,.128,.052,.064,blue,trim);
  for(const s of [-1,1]){
    const x=U+s*3.611;
    box(x,-.061,.041,.453,.381,3.512,'lebon-stone',trim);
    box(x,-.119,.046,.537,.419,.291,ash,trim);
    box(x,-.093,3.459,.631,.562,.13,brass,trim);
    box(x,-.272,1.061,.259,.081,.486,brass,trim);
    box(x,-.316,1.179,.199,.023,.312,ash,trim);
    const a=x+s*.496;
    box(a,-.081,.318,.663,.323,2.373,iron,trim);
    box(a,-.253,.423,.611,.046,2.156,cream,trim);
    sign(['강남','귀금속','타운','1F'],a,-.309,1.515,.544,1.775,'N',{fg:'#745132'});
  }

  // East-side door. Keep the original 4.4-metre opening under the sign.
  const run=17.8;
  for(const s of [-1,1]){
    const v=run+s*2.333;
    box(W+.077,v,.014,.502,.215,3.469,iron,trim);
    box(W+.321,v,.029,.063,.109,3.331,alloy,trim);
    box(W-.099,v,.058,.246,.156,.391,brass,trim);
  }
  box(W+.656,run,3.131,1.514,5.451,.118,iron,trim);
  box(W+1.373,run,3.111,.086,5.419,.123,brass,trim);
  box(W+.814,run,3.092,.06,4.695,.041,light,trim);
  box(W+.087,run,3.224,.146,4.908,.947,ash,trim);
  box(W+.691,run,.017,1.317,4.181,.016,0x635446,trim);
  for(let j=0;j<16;j++)box(W+.07+j*.077,run,.031,.022,4.131,.009,0x756553,trim);
  for(const dv of [-2.394,2.394]){
    box(W+.353,run+dv,.037,.252,.083,.346,ash,trim);
    box(W+.331,run+dv,.381,.118,.064,.231,alloy,trim);
  }
}

// The gate is a small glazed attendant booth, sealed sliding sash and
// freestanding advertisement. Railing and roof are outside the driveway.
export function gateHouse(L){
  const {box,sign,beam,cyl}=L;
  const u=-3.6,v=-10.7;
  box(u,v,0,5.8,3.4,3.2,0x262d30);
  box(u,v,3.198,6.201,3.765,.208,cream,trim);
  box(u,v,3.411,6.323,3.844,.061,edge,trim);
  for(const side of [-1,1]){
    box(u+side*2.791,v-1.711,.02,.123,.161,3.198,edge,trim);
    box(u+side*2.661,v-1.792,.612,.089,.053,2.199,alloy,trim);
    box(u+side*2.581,v-1.825,3.447,.113,.13,1.189,edge,trim);
    box(u+side*2.881,v+.126,.969,.079,2.583,1.576,'glass',trim);
  }
  for(let j=0;j<13;j++)box(u-2.454+.409*j,v-1.731,.024,.034,.032,1.568,edge,trim);
  box(u,v-1.751,3.531,7.057,.183,1.219,0xd0ccc2,trim);
  sign('TODAI 토다이',u,v-1.91,4.14,6.717,1.057,'N',{fg:'#294980'});
  sign(['K-POP 롤러스케이트장','K-뷰티 카페 · 오픈 예정'],u,v-1.835,2.317,5.042,1.061,'N',{bg:'#e9d9a9',fg:'#383c3c'});
  box(u,v-1.891,1.661,5.159,.094,.066,brass,trim);
  box(u,v-1.884,2.889,5.163,.062,.038,light,trim);
  const x=-8.3;
  box(x,v,0,2.1,2,2.6,0xabae9c);
  box(x,v,2.57,2.396,2.321,.179,ash,trim);
  box(x,v,2.746,2.449,2.382,.051,alloy,trim);
  for(const s of [-1,1]){
    box(x,v+s*1.048,1.093,1.791,.055,1.19,'glass',trim);
    box(x+s*1.07,v,1.116,.055,1.639,1.199,'glass',trim);
    box(x+s*.919,v-1.066,.023,.069,.105,2.546,edge,trim);
  }
  box(x,v-1.108,1.056,2.019,.183,.074,edge,trim);
  box(x+.338,v-1.086,1.112,.064,.043,1.261,edge,trim);
  box(x,v-1.089,2.346,1.967,.08,.033,light,trim);
  for(let i=0;i<4;i++)box(x-.593+i*.375,v-1.012,.491,.191,.026,.036,ash,trim);
  box(-10.2,-11.5,0,.55,.55,1.1,0xdeb134);
  box(-10.2,-11.5,1.098,.574,.574,.17,iron,trim);
  box(-10.2,-11.774,.497,.294,.062,.445,ash,trim);
  box(-10.2,-11.807,.793,.171,.014,.089,blue,trim);
  box(-12,-11.5,.95,3.1,.12,.14,0xf5f2df,trim);
  for(let i=0;i<5;i++)box(-10.9-i*.55,-11.5,.95,.2,.133,.15,0xa93632,trim);
  beam([-10.388,-11.5,.82],[-10.638,-11.5,1.052],.065,iron);
  cyl(-10.197,-11.5,1.269,.099,.146,0xec6f34,{...trim,seg:8});
}

// Covered east return. All supports stay on the outer brick planter, leaving
// the same 2.725 m slab between the planter and the shop wall.
export function coveredGarden(L){
  const {K,W,box,cyl,slab,beam,at,C,S}=L;
  // Scored pavers and side channels continue up to both ends of the
  // existing slab. Nothing projects into the public rear doorway.
  K.texture('lb-garden-pavers',384,384,(g,w,h)=>{
    const rnd=K.rand(491);
    g.fillStyle='#8a675d';g.fillRect(0,0,w,h);
    const colors=['#a17866','#966d61','#94695a','#a67564','#976f60'];
    for(let j=0;j<6;j++)for(let i=-1;i<=2;i++){
      g.fillStyle=colors[Math.floor(rnd()*5)];
      g.fillRect((i+(j%2)*.5)*w/3+1,j*h/6+1,w/3-2,h/6-2);
    }
    for(let k=0;k<4500;k++){
      g.fillStyle=rnd()<.5?'rgba(255,232,201,.097)':'rgba(56,34,24,.095)';
      g.fillRect(rnd()*w,rnd()*h,1.3,1.1);
    }
  },[2.5,2.5]);
  slab(W,1.5,W+3.5,14.5,0,{mat:'lb-garden-pavers',thick:.08});
  for(const u of [W+.211,W+2.564]){
    box(u,8,.003,.119,12.906,.009,ash,trim);
    for(const k of [-1,0,1])box(u+k*.043,8,.012,.014,12.918,.013,alloy,trim);
  }
  box(W+3.05,8,0,.65,12,.7,'brick');
  box(W+3.05,8,.697,.694,12.074,.082,cream,trim);
  const crown=u=>3.1+.48*Math.sin((u-W)*PI/3.5);
  for(let j=0;j<12;j++){
    const a=W+j*3.5/12,b=W+(j+1)*3.5/12;
    const dx=(crown(a)-crown(b))/.291667;
    K.quad('glass',[at(a,1.5,crown(a)),at(b,1.5,crown(b)),
      at(b,14.5,crown(b)),at(a,14.5,crown(a))],[dx*C,1,-dx*S]);
    for(const v of [1.5,4.75,8,11.25,14.5])beam([a,v,crown(a)],[b,v,crown(b)],.073,iron);
    if(j%3===0)box(a,8,crown(a)-.054,.052,13.071,.069,iron,trim);
  }
  for(const v of [1.514,4.75,8,11.25,14.487]){
    // The masonry starts half a metre behind the glazed brow. Anchor
    // both end posts to the stone cap and cantilever the end ribs.
    const post=Math.max(2.124,Math.min(13.876,v));
    box(W+3.212,post,.772,.191,.168,.042,iron,trim);
    box(W+3.212,post,.806,.089,.084,2.429,iron,trim);
    for(const d of [-1,1])cyl(W+3.212+d*.071,post,.814,.012,.021,alloy,{...trim,seg:6});
    beam([W+3.212,post,2.658],[W+2.598,v,3.42],.067,iron);
    if(post!==v)beam([W+3.212,post,3.209],[W+3.212,v,3.218],.072,iron);
    box(W+.037,v,2.693,.142,.144,.416,iron,trim);
    beam([W+.062,v,2.758],[W+.583,v,3.323],.056,iron);
    box(W+1.71,v,3.474,.939,.109,.054,alloy,trim);
    box(W+1.71,v,3.461,.902,.083,.016,light,trim);
  }
  for(const x of [W+.034,W+3.369]){
    box(x,8,3.036,.116,13.12,.106,ash,trim);
    box(x,8,3.113,.134,13.173,.042,alloy,trim);
  }
  const leaves=[0x40613a,0x647b3f,0x395637,0x7e8c51,0x587843,0x789356];
  for(let j=0;j<9;j++){
    const x=W+(j===4?2.931:3.013),z=2.378+j*1.352,h=1.934+.458*Math.cos(j*2.613);
    const tint=[0xddded0,0x72786e,0xbcb49f,0x775a45][j%4];
    cyl(x,z,.781,.239,.491,tint,{seg:12});
    for(const [d,r,m]of [[.78,.284,ash],[.827,.26,tint],[1.241,.281,tint],[1.264,.238,0x574434]])
      cyl(x,z,d,r,.049,m,{...trim,seg:13});
    beam([x,z,1.315],[x,z,h+.299],.036,0x725039);
    for(let k=0;k<36;k++){
      const a=k*2.398+j*1.635,dx=Math.cos(a),dz=Math.sin(a),b=h+k*.014-.183;
      const r=.173+.166*Math.cos(k*.212)+.159;
      const xx=x+dx*r*.541,zz=z+dz*r*.541;
      beam([x,z,Math.max(1.315,b-.197)],[xx,zz,b],.012,0x617343);
      const leaf=(t,n,e)=>at(xx+r*dx*t-.092*dz*n,zz+r*dz*t+.092*dx*n,b+e);
      const base=leaf(0,0,0),tip=leaf(.819,0,.099+.104*Math.cos(k)),mid=leaf(.422,0,.179);
      for(const side of [-1,1]){
        const normal=[-.187*dx*C-.146*dz*S,.975,.187*dx*S-.146*dz*C];
        const points=[base,mid,tip,leaf(.399,side,.106)];
        K.quad(leaves[(j*4+k+(side>0?1:0))%6],points,normal);
        K.quad(leaves[(j+3+k)%6],points,normal.map(n=>-n));
      }
    }
  }
  // An actual bracket for the small existing rear-entry direction board.
  for(const s of [-1,1]){
    box(W+2.075,19.907+s*.922,.015,.069,.08,2.184,edge,trim);
    box(W+2.111,19.907+s*.922,.016,.66,.168,.038,ash,trim);
  }
}

export function displayMounts(L,x,z,rot){
  const {K}=L;
  const c=Math.cos(rot),s=Math.sin(rot);
  const piece=(u,v,y,w,d,h,mat)=>K.box({
    x:x+c*u+s*v,z:z-s*u+c*v,y,w,d,h,rotY:rot,mat,solid:false,
  });
  for(const a of [-4.787,-2.619,0,2.619,4.787]){
    piece(a,-.273,38.018,.672,1.196,.17,ash);
    piece(a,-.256,38.163,.179,.238,7.567,iron);
    piece(a,-.638,38.206,.129,.149,7.649,edge);
    for(const h of [38.547,40.041,41.509,42.976,44.447,45.759])
      piece(a,-.376,h,.116,.591,.11,edge);
  }
  for(const k of [-1,1]){
    piece(k*5.736,-.121,38.941,.171,.766,7.159,iron);
    piece(k*5.609,.232,39.174,.13,.054,6.617,edge);
  }
  for(const h of [38.923,45.969])piece(0,-.121,h,11.632,.767,.166,iron);
  for(let i=0;i<8;i++)piece(0,-.484,39.22+i*.923,11.495,.101,.057,iron);
  piece(0,-.814,38.452,11.598,.885,.114,ash);
  for(const h of [38.744,39.223,39.577])piece(0,-1.202,h,11.612,.035,.037,iron);
  for(let i=-5;i<=5;i++)piece(i*1.121,-1.202,38.487,.047,.045,1.139,iron);
}

// The photographed pavement sign has an arched white cap and lettering in
// two colours. Both faces share one board outside the side-door route.
export function eastNotice(L){
  const {K,S,C,W,at,box,sign}=L;
  const u=W+2.108,v=19.924;
  box(u,v,.256,.106,1.889,1.637,cream,trim);
  function panel(face,s,x){
    const n=[s*C,0,-s*S];
    const card=0xeee9d8;
    const z=i=>v-.947+i*1.894/20,h=z=>1.893+.471*Math.sqrt(Math.max(0,1-((z-v)/.947)**2));
    for(let i=0;i<20;i++){
      const a=z(i),b=z(i+1);
      K.quad(card,[at(x,a,.292),at(x,b,.292),at(x,b,h(b)),at(x,a,h(a))],n);
      if(s===1)K.quad(cream,[at(x,a,h(a)),at(x-.124,a,h(a)),at(x-.124,b,h(b)),at(x,b,h(b))],[0,1,0]);
    }
    const text=(t,h,w,d,fg)=>sign(t,x+s*.017,v,h,w,d,face,{fg,bold:true,padding:.018});
    text('강남',2.039,.747,.31,'#284d7a');
    text('귀금속',1.659,1.479,.479,'#a43635');
    text('타운',1.252,.93,.327,'#284d7a');
    text('후문 입구',.902,1.531,.288,'#313738');
    text(s===1?'←':'→',.543,1.339,.379,'#b63828');
  }
  panel('E',1,u+.062);panel('W',-1,u-.062);
}

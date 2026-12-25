// Jamwon-ro, NewCore. Local (u,y,v) with -v toward the pavement. The two short
// gables are seen from the customer car park. The street arcade is much longer.
// Survey photos, confirmed tenants and estimated dimensions are in newcore.json.
const pale = 0xe6ded1, cut = 0xcac1b0, edge = 0xa1998b, granite = 0x706d66;
const iron = 0x2c3031, steel = 0x58595a, brass = 0xb19776;
const sideLight = {tex:'nc-shop-glazing',gloss:.2};
const lip = 'newcore-limestone';
const clear = {solid:false}, mould = {solid:false,skip:['s']};
const rust = {solid:false,skip:['s','top','bottom']};
const serif = 'Georgia, Times New Roman, serif';
const uv = [[0,0],[1,0],[1,1],[0,1]];
function shade(g,w,h,from,to) {
  const grad=g.createLinearGradient(0,0,0,h);
  grad.addColorStop(0,from);
  grad.addColorStop(1,to);
  g.fillStyle=grad;
  g.fillRect(0,0,w,h);
}
function grain(g,w,h,random,n,size) {
  for(let i=0;i<n;i++) {
    g.fillStyle=i%2?'rgba(244,239,220,.078)':'rgba(39,34,34,.073)';
    g.fillRect(random()*w,random()*h,(.4+random())*size,(.6+random())*size);
  }
}

function lampPools(K) {
  const T=K.THREE,n=48,data=new Uint8Array(4*n*n);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=4*(j*n+i),x=2*i/(n-1)-1,y=2*j/(n-1)-1;
    data[k]=data[k+1]=data[k+2]=255;
    data[k+3]=Math.round(246*Math.max(0,1-x*x-y*y)**2);
  }
  const map=new T.DataTexture(data,n,n,T.RGBAFormat);
  map.minFilter=map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  const spots=new T.MeshBasicMaterial({map,color:0xffc783,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});
  K.material('nc-lamp-pool',spots);
  K.onSolarAltitude?.(alt=>{
    const level=1-T.MathUtils.smoothstep(alt,-5,4);
    spots.opacity=level*.217;
    spots.visible=level>.018;
  });
}
export function registerArcadeMaterials(K) {
  lampPools(K);
  // Sidelights are opaque in the daylight kit. A narrow reflected street and
  // warm highlights in their lower halves leave the actual passage entirely open.
  K.texture('nc-shop-glazing',256,512,(g,w,h)=>{
    const rand=K.rand(24217);
    shade(g,w,h,'#222826','#505957');
    for(let i=0;i<36;i++) {
      const a=rand()*.11;
      g.fillStyle='rgba(156,196,190,'+a+')';
      g.fillRect(rand()*w,0,5+rand()*34,h);
    }
    for(let i=0;i<11;i++) {
      const x=rand()*w, y=143+rand()*126;
      g.fillStyle=i%3?'rgba(42,45,43,.42)':'rgba(79,83,81,.34)';
      g.fillRect(x,y,12+rand()*56,h-y);
    }
    for(let i=0;i<4;i++) {
      const y=94+i*13;
      g.fillStyle='rgba(247,206,140,'+(.43-.1*i)+')';
      g.fillRect(11,y,w*.73-i*19,3-i*.36);
      g.fillStyle='rgba(244,228,188,.25)';
      g.fillRect(w*.88,y,16,4);
    }
    for(let j=0;j<5;j++) {
      g.fillStyle='rgba(215,196,159,'+(.04+j*.012)+')';
      g.fillRect(0,384+j*13,w,5+j);
    }
    grain(g,w,h,rand,2700,1.1);
  },[1.27,2.63]);
  // The same fabric in three cuts. Map one complete cloth onto a seamed,
  // slightly cambered panel. Letters and star trim occur at hall 1 only.
  for(const [style,top,bottom] of [['charcoal','#27292d','#343638'],['navy','#203753','#364d6a'],['entrance','#24262b','#34363a']]) {
    K.texture('nc-canvas-'+style,style==='entrance'?1024:384,style==='entrance'?512:192,(g,w,h)=>{
      shade(g,w,h,top,bottom);
      const rand=K.rand(6448);
      for(let i=0;i<8;i++) {
        g.fillStyle=i%3?'rgba(245,240,215,.022)':'rgba(5,6,13,.066)';
        g.fillRect(i*w/8,0,w/8,h);
        if(!i)continue;
        g.fillStyle='rgba(15,18,21,.46)';
        g.fillRect(i*w/8,0,1,h);
        g.fillStyle='rgba(206,204,199,.14)';
        g.fillRect(i*w/8+1,0,.8,h);
      }
      if(style==='entrance') {
        g.fillStyle='#b7ac95';
        for(let i=0;i<=55;i++)for(const y of [7,h-7]) {
          g.beginPath();
          g.arc(8+(w-16)*i/55,y,2.7,0,2*Math.PI);
          g.fill();
        }
        for(const x of [7,w-7])for(let i=1;i<29;i++) {
          const y=h*i/29;
          g.beginPath();
          g.arc(x,y,2.7,0,2*Math.PI);
          g.fill();
        }
        g.textBaseline='middle';
        g.textAlign='center';
        for(const [word,y,n] of [['NEWCORE',.466,65],['OUTLET',.565,41]]) {
          g.font=n+'px '+serif;
          g.fillStyle='#111316';
          g.fillText(word,w*.504,h*y+6);
          g.fillStyle='#ebe4d9';
          g.fillText(word,w*.5,h*y);
        }
      }
      grain(g,w,h,rand,Math.round(w*h*.088),1.23);
    },[6.7,3.4]);
  }
  K.texture('nc-pale-panel',256,256,(g,w,h)=>{
    const rand=K.rand(9511);
    shade(g,w,h,'#ede9e0','#e8e5df');
    g.fillStyle='rgba(124,112,97,.41)';
    g.fillRect(0,0,w,1.2);g.fillRect(0,0,1.2,h);
    for(let i=0;i<13;i++) {
      const x=rand()*w,run=8+rand()*68;
      const d=g.createLinearGradient(0,0,0,run);
      d.addColorStop(0,'rgba(100,94,84,.11)');
      d.addColorStop(1,'rgba(100,94,84,0)');
      g.fillStyle=d;
      g.fillRect(x,0,rand()*3.2,run);
    }
    grain(g,w,h,rand,4600,1.2);
  },[1.44,1.14]);
}

function painter(F) {
  const {K,angle,P}=F,c=Math.cos(angle),s=Math.sin(angle);
  const point=([u,y,v])=>{
    const [x,z]=P(u,v);
    return [x,y,z];
  };
  // The kit checks winding and applies grade only once. Normals here are local.
  return (tone,points,[a=0,b=0,d=-1]=[],map=uv)=>{
    const l=Math.hypot(a,b,d)||1;
    K.quad(tone,points.map(point),[(a*c+d*s)/l,b/l,(d*c-a*s)/l],map);
  };
}

// A true return on the stone lip shows at an oblique approach. Slab joints
// and the shadow line stay on the smaller radius, leaving the spandrel intact.
function arcadeHead(F,draw,u,r,spring,style,glazedArch) {
  const {B}=F;
  const glass=style==='glass', hero=style==='one'||style==='cafe';
  const tone=glass?{color:0x95aaa0,gloss:.2}:style==='cafe'?0xa4a6a6:style==='one'?0x75797c:0x777880;
  const bottom=3.32;
  B(u,bottom,-.114,r*2+1.16,10.1-bottom,.137,'newcore-blue-tile',rust);
  B(u,bottom,-.221,r*2,spring-bottom+.004,.063,tone,rust);
  const place=(q,a,v)=>[u+q*Math.cos(a),spring+q*Math.sin(a),v];
  const count=32;
  const offsets=hero?
    [[0,-.332],[.135,-.374],[.182,-.447],[.398,-.494],[.53,-.373]]:
    [[-.16,-.274],[-.123,-.325],[-.072,-.326],[-.034,-.302],[.011,-.329],
     [.108,-.456],[.154,-.449],[.192,-.538],[.403,-.532],[.485,-.392],[.524,-.38]];
  const stones=hero?[cut,edge,pale,cut]:[steel,0xb5b4b0,0x545655,0xb9b7b0,0x9f9a8d,pale,edge,pale,cut,lip];
  for(let i=0;i<count;i++) {
    const a=i*Math.PI/count,b=(i+1)*Math.PI/count;
    const m=(a+b)*.5;
    const center=[u,spring,-.25];
    draw(tone,[center,place(r,a,-.25),place(r,b,-.25),center]);
    if(glass)continue;
    for(let j=1;j<offsets.length;j++) {
      const [q,v]=offsets[j-1],[t,z]=offsets[j];
      draw(stones[j-1],[place(r+q,a,v),place(r+t,a,z),place(r+t,b,z),place(r+q,b,v)],
        [(z-v)*Math.cos(m),(z-v)*Math.sin(m),q-t]);
    }
    if(!hero&&i>0&&i%2===0)
      draw(edge,[place(r+.15,a,-.544),place(r+.42,a,-.543),place(r+.42,a+.003,-.543),place(r+.15,a+.003,-.544)]);
  }
  if(glass) {
    glazedArch(F,u,r,spring);
    for(const du of [-r*.5,0,r*.5]) {
      const top=spring+Math.sqrt(r*r-du*du);
      B(u+du,3.39,-.30,.059,top-3.39,.068,0x515b5c,mould);
    }
    for(let y=4.45;y<spring+r-.35;y+=2.15) {
      const half=y<=spring?r:Math.sqrt(Math.max(0,r*r-(y-spring)**2));
      B(u,y,-.31,half*2,.042,.058,0x576361,mould);
    }
  } else if(style!=='one') {
    const crown=spring+r;
    const rings=[[crown-.34,.19,-.581],[crown-.25,.219,-.614],[crown+.05,.342,-.766],[crown+.26,.39,-.85],[crown+.37,.392,-.856]];
    for(let j=1;j<rings.length;j++) {
      const [y,w,d]=rings[j-1],[t,m,z]=rings[j];
      draw(j===2?0xbeb3a3:cut,[[u-w,y,d],[u+w,y,d],[u+m,t,z],[u-m,t,z]],[0,z-d,y-t]);
      for(const k of [-1,1])
        draw(0xb2a593,[[u+k*w,y,d],[u+k*m,t,z],[u+k*m,t,-.30],[u+k*w,y,-.30]],[k,y===t?0:(w-m)/(t-y),0]);
    }
    for(const [h,w,m] of [[.35,.81,edge],[.407,.89,pale],[.496,.93,cut]])
      B(u,crown+h,-.68,w,.074,.524,m,mould);
  }
}

function pier(F,u,spring) {
  const {B}=F;
  B(u,0,-.254,1.28,spring,.744,lip);
  // The plinth and capital project on the visible faces only. One pier is
  // shared by adjacent openings, avoiding the doubled column of the old bays.
  B(u,0,-.38,1.56,.41,.982,cut);
  for(const [rise,width,height,front,tone] of [
    [.018,1.61,.133,-.903,granite],[.15,1.558,.147,-.89,cut],[.296,1.5,.412,-.82,pale],
    [.708,1.459,.069,-.788,edge],[.777,1.386,.103,-.727,pale],
    [spring-.41,1.32,.063,-.672,edge],[spring-.347,1.399,.122,-.749,pale],
    [spring-.225,1.443,.077,-.771,cut],[spring-.148,1.582,.098,-.841,pale],
    [spring-.05,1.579,.05,-.848,edge],[spring,1.713,.093,-.925,pale],
  ])B(u,rise,front/2,width,height,-front,tone,mould);
  B(u,1.081,-.654,.771,spring-1.721,.061,cut,rust);
  B(u,1.119,-.693,.682,spring-1.796,.025,0xded4c6,rust);
}
function pierDetail(F,u,spring) {
  const {B}=F;
  for(const side of [-1,1]) {
    B(u+side*.446,1.002,-.657,.063,spring-1.588,.11,pale,mould);
    B(u+side*.379,1.057,-.704,.029,spring-1.697,.033,0xada394,mould);
  }
  for(const y of [1,spring-.629]) {
    B(u,y,-.683,.951,.063,.109,pale,mould);
    B(u,y+.061,-.666,.83,.026,.096,cut,mould);
  }
  for(let i=1;i<4;i++)B(u,1.139+i*(spring-1.804)/4,-.708,.681,.011,.009,0xbfb5a7,rust);
  // Small wall-washer, two apertures and a dark shadow below the folded housing.
  B(u,3.389,-.798,.267,.083,.205,iron,mould);
  B(u,3.471,-.804,.299,.026,.219,steel,mould);
  B(u,3.393,-.884,.189,.013,.049,0xffeab7,clear);
  B(u,3.277,-.738,.114,.123,.101,edge,mould);
  const pool=painter(F);
  pool('nc-lamp-pool',[[u-.531,1.568,-.749],[u+.531,1.568,-.749],[u+.18,3.417,-.749],[u-.18,3.417,-.749]]);
  pool('nc-lamp-pool',[[u-.218,3.428,-.748],[u+.218,3.428,-.748],[u+.511,spring-.618,-.748],[u-.511,spring-.618,-.748]]);
}
function stars(draw,u,side,r,low,high) {
  const slope=1.69/(high-low);
  const v=(y,off)=>-2.041+(y-low)*slope-off;
  for(const [dx,t,size,hole] of [[.742,.49,.637,.67],[.619,.174,.365,.01],[.895,.74,.218,.01],[.562,.671,.199,.01]]) {
    const x=u+side*r*dx,y=low+t*(high-low);
    const point=(k,q,off)=>{
      const a=Math.PI*k/5+.15*side;
      const n=q*size*(k%2?.411:1),b=y+n*Math.cos(a);
      return [x+n*Math.sin(a),b,v(b,off)];
    };
    for(let k=0;k<10;k++) {
      draw(k%4===0?0xe4d4ac:0xdbcea8,[point(k,1,.118),point(k+1,1,.118),point(k+1,hole,.118),point(k,hole,.118)],[0,slope,-1]);
      const a=(k+.5)*Math.PI/5;
      draw(brass,[point(k,1,.118),point(k+1,1,.118),point(k+1,1,.031),point(k,1,.031)],[Math.sin(a),Math.cos(a),0]);
    }
  }
}
function cloth(F,draw,{u,span,label,style,cloth='charcoal',starSide=0}) {
  const {B,S}=F;
  const low=2.955,high=style==='glass'?4.311:style==='cafe'?6.029:5.979;
  const r=(span-1.643)*.5;
  const main=cloth==='entrance',navy=cloth==='navy',dark=navy?0x203958:0x23272b;
  const awning='nc-canvas-'+cloth;
  const p=(t,j,k)=>[u+r*(1-2*t),j?high:low,(j?-.351:-2.041)-.029*k+(style==='one'?.046:0)];
  const slope=1.69/(high-low);
  for(let i=0;i<16;i++) {
    const a=i/16,b=(i+1)/16,k=i%2;
    draw(awning,[p(a,0,k),p(b,0,1-k),p(b,1,1-k),p(a,1,k)],[0,slope,-1],[[a,0],[b,0],[b,1],[a,1]]);
  }
  for(const side of [-1,1]) {
    const x=u+side*r;
    draw(dark,[[x,low,-2.04],[x,low,-.329],[x,high,-.348],[x,high,-.348]],[side,0,0]);
  }
  B(u,low-.25,-2.042,2*r,.251,.103,dark,mould);
  B(u,low-.259,-2.089,2*r+.015,.027,.039,main?0xbcb5a1:steel,clear);
  if(starSide){
    stars(draw,u,starSide,r,low,high);
    // The tiny perimeter lamps remain legible even after the canvases darken.
    const bulb=(x,y)=>{
      const p=(dx,dy)=>[x+dx,y+dy,-2.092+(y+dy-low)*slope],w=.022;
      draw({tex:'emit',color:0xffdda1},[p(-w,-w),p(w,-w),p(w,w),p(-w,w)],[0,slope,-1]);
    };
    for(let i=0;i<=48;i++)for(const y of [low+.024,high-.039])bulb(u+(i/24-1)*(r-.037),y);
    for(let i=1;i<18;i++)for(const x of [u-r+.044,u+r-.044])bulb(x,low+(high-low)*i/18);
  }
  if(style!=='one'&&style!=='cafe'&&label&&!main)
    S(label,u,low-.121,-2.108,Math.min(r*1.53,Math.max(.94,label.length*.179)),.213,null,
      {fg:'#eee8dc',font:label==='Paul Bassett'?'cursive':serif,padding:.015});
}

// Glass leaves sit to either side of a clear 2.7 m gap. The handle returns
// meet a metal reveal. Close-ups show the lower rail and anti-collision stripe.
function doors(F,{u,span,style,label,doorW=4.4,poster}) {
  const {B,S}=F,special=style==='one'||style==='cafe';
  const r=span/2-.779,sideWidth=r-doorW/2;
  const frame=label==='OLIVE YOUNG'?0x23352d:iron;
  B(u,2.69,-.006,r*2,.673,.179,frame,mould);
  B(u,2.615,.018,doorW+.13,.164,.273,0x363937,mould);
  for(const side of [-1,1]) {
    const x=u+side*(doorW/2-.42);
    B(x,.011,.12,.78,2.651,.091,sideLight);
    B(u+side*(doorW/2-.04),0,.1,.075,2.85,.12,frame);
    B(u+side*(doorW/2-.788),0,.034,.044,2.674,.095,steel,clear);
    for(const y of [.04,.917,2.371]) B(x,y,.025,.791,y===.917?.027:.088,.054,y===.917?0xe2dacb:frame,clear);
    if(!special&&sideWidth>.012) {
      const a=u+side*(doorW/2+sideWidth*.5);
      B(a,.028,-.041,sideWidth+.032,2.678,.119,sideLight,mould);
      B(a,.021,-.126,sideWidth+.054,.157,.11,frame,mould);
      B(a,2.317,-.123,sideWidth+.026,.043,.062,frame,mould);
      B(a+side*(sideWidth/2-.052),.024,-.127,.089,2.673,.081,frame,mould);
      if(!poster)B(a,.053,-.119,.033,2.641,.04,frame,mould);
    }
  }
  if(!special&&label==='OLIVE YOUNG')
    S(label,u,2.5,-.147,Math.min(3.35,Math.max(1.38,(label?.length||6)*.178)),.216,
      '#23352d',
      {fg:'#f4f0e7',font:serif,padding:.012});
  B(u,.013,.03,doorW+.04,.021,.327,0x777970,clear);
}

function underAwning(F,{u,span,label,style,doorW=4.4}) {
  const {B,cyl}=F,r=span*.5-.82;
  const wood=style==='glass'||label==='OLIVE YOUNG';
  B(u,2.799,-1.063,r*2,.104,1.879,wood?0x644c36:0x373a3b,clear);
  for(let i=0;i<9;i++)B(u,2.788,-.295-.19*i,r*2,.013,.028,wood?0x362f27:0x242525,clear);
  for(let i=-2;i<=2;i++) {
    const x=u+r*.376*i;
    cyl(x,2.773,-1.42,.085,.029,0x181c1f,10);
    cyl(x,2.767,-1.42,.063,.014,{tex:'emit',color:0xffeac6},10);
  }
  for(const k of [-1,1]) {
    const x=u+k*(doorW/2-.697);
    for(const y of [.89,1.451])B(x,y,-.023,.038,.031,.189,steel,clear);
    cyl(x,.865,-.112,.019,.641,0xb2b0a9,8);
    B(x,1.081,-.129,.042,.212,.018,brass,clear);
    const a=u+k*(doorW/2-.324);
    B(a,1.428,.032,.194,.207,.021,0xc2cbc7,clear);
    B(a,1.462,.019,.165,.041,.015,0x776045,clear);
    B(a,1.518,.017,.134,.014,.015,steel,clear);
  }
  for(let i=0;i<4;i++)B(u,.031,-.106+.068*i,doorW-.19,.004,.015,0x34393b,clear);
  for(const side of [-1,1]){
    B(u+side*(doorW/2-.848),.262,.094,.014,2.291,.056,0xadada8,clear);
    B(u+side*(doorW/2-.871),.399,.109,.018,2.109,.018,{tex:'emit',color:0xd9cbb4},clear);
  }
  const pool=painter(F);
  for(const dx of [-r*.51,r*.51]){
    const a=u+dx,w=r*.789;
    pool('nc-lamp-pool',[[a-w,.043,-3.64],[a+w,.043,-3.64],[a+w,.043,.27],[a-w,.043,.27]],[0,1,0]);
  }
  B(u,.017,.752,doorW-.54,.013,.993,0x363940,clear);
  B(u,.031,.752,doorW-.721,.007,.028,edge,clear);
}

export function buildArcade(F,number,openings,glazedArch) {
  const {K,Q,P,angle}=F,draw=painter(F);
  const piers=[],start=openings[0].u-openings[0].span*.5,last=openings.at(-1);
  for(const bay of openings) {
    const {u,span,style}=bay,r=span*.5-.655,spring=9.65-r;
    arcadeHead(F,draw,u,r,spring,style,glazedArch);
    cloth(F,draw,bay);
    doors(F,bay);
    if(!piers.length)piers.push([u-span/2,spring]);
    piers.push([u+span/2,spring]);
  }
  for(const p of piers)pier(F,...p);
  const [x0,z0]=P(0,0),s=Math.sin(angle),c=Math.cos(angle);
  K.detail({name:number+'관 차양 밑·출입문',floor:'1F',y0:0,y1:6.7,
    poly:Q(start-.94,-2.4,last.u+last.span/2+.94,1.3),visibleFrom:(x,y,z)=>(x-x0)*s+(z-z0)*c<9.5},()=>{
    for(const p of piers)pierDetail(F,...p);
    for(const door of openings)underAwning(F,door);
  });
}

// The continuous courses run across the hall. Keep these in the outer shell so
// that the cornice and lift remain visible from the other side of Jamwon-ro.
export function crown(F,u,w,roof,{stripe=false,flat=false,short=false}={}) {
  const {B}=F,above=roof>13;
  for(const [y,h,d,tone] of [
    [10.017,.084,.372,edge],[10.101,.127,.547,pale],[10.228,.066,.463,cut],
    [10.294,.19,.382,lip],[10.484,.06,.48,edge],[10.544,.13,.611,pale],
    [10.674,.093,.718,cut],[10.767,.073,.805,pale]
  ])B(u,y,-.5*d,w+.044,h,d,tone,mould);
  if(!above) {
    B(u,10.841,-.152,w,.66,.311,lip,mould);
    const n=Math.floor(w/3),span=w/n;
    for(let i=0;i<n;i++) {
      const x=u+(i-(n-1)*.5)*span;
      B(x,10.976,-.337,span-.405,.388,.052,0x2e3537,rust);
      for(const rise of [11.083,11.215,11.331])B(x,rise,-.384,span-.42,.03,.072,0x6e7273,mould);
    }
    B(u,11.487,-.196,w+.083,.163,.688,cut,mould);
    B(u,11.65,-.261,w+.25,.147,.91,pale,mould);
    return;
  }
  const h=roof-11.45;
  B(u,10.768,-.113,w-.022,h+.092,.162,'nc-pale-panel',rust);
  const n=short?4:Math.round(w/(stripe?5.55:7.15));
  const width=(w-1.23)/n;
  for(let i=0;i<n;i++) {
    const x=u+(i-(n-1)*.5)*width;
    if(stripe) {
      B(x,10.804,-.207,width*.502,h,.044,{tex:'nc-pale-panel',color:0x696972},rust);
      for(const side of [-1,1])B(x+side*width*.251,10.821,-.234,.029,h-.026,.016,0x494950,rust);
    } else if(!flat) {
      B(x,10.854,-.259,.45,h-.185,.285,lip,mould);
      for(const side of [-1,1])B(x+side*.23,10.846,-.395,.073,h-.194,.076,pale,mould);
    }
  }
  for(const [rise,t,w0] of [[-.782,.082,.304],[-.70,.101,.461],[-.599,.126,.53],[-.473,.149,.445],[-.324,.091,.597],[-.233,.176,.785],[-.057,.091,.903]]) {
    B(u,roof+rise,-.5*w0,w+.172,t,w0,w0===.461?edge:w0>.55?pale:lip,mould);
  }
}

export function nameplate(F,u,y,v,w,h,word='NEWCORE') {
  // Narrow offset dark return and a warm highlight on the raised letter faces.
  const options={font:serif,bold:true,padding:.01};
  F.S(word,u+.048,y-.066,v,w,h,null,{...options,fg:'#26272d'});
  F.S(word,u+.025,y-.027,v-.059,w,h,null,{...options,fg:'#958777'});
  F.S(word,u,y,v-.094,w,h,null,{...options,fg:'#e3d7bd'});
}
export function numberplate(F,u,no,y=7.94) {
  nameplate(F,u,y,-.381,.882,1.369,String(no));
  F.B(u,y-.936,-.402,1.286,.081,.226,brass,mould);
  F.B(u,y-.864,-.428,1.404,.036,.214,pale,mould);
  F.S('뉴코아'+no+'관',u,y-1.193,-.395,1.536,.286,null,{padding:.024,fg:'#ede0c6'});
}

function glazedShaft(F,x,w,h) {
  const {B}=F;
  B(x,.236,-.354,w,.833,.525,0x43494e,mould);
  B(x,.84,-.347,w,h-.84,.45,0x395656,mould);
  B(x,.877,-.594,w-.117,h-.918,.06,{tex:'glass',color:0x5b797b},rust);
  for(const ratio of [-.47,-.138,.151,.473])
    B(x+w*ratio,.836,-.652,.079,h-.803,.088,0x293738,mould);
  const n=Math.max(4,Math.round(h/2.15));
  for(let i=0;i<=n;i++)B(x,.774+i*(h-.746)/n,-.657,w+.061,.083,.093,0x343e40,mould);
  for(const y of [1.12,5,9.8,14.2,18.6,23])if(y<h-.8)
    B(x,y,-.639,w-.113,.351,.043,0x405154,rust);
  B(x,h+.024,-.352,w+.252,.105,.802,0x454b4e,mould);
}

export function liftTower(F,end,n,roof) {
  const {L,B,S}=F;
  const direction=n===3?-1:1;
  const w=n===2?6.93:4.533,u=direction*(L*.5-w*.5+(n===2?2.281:.035)),h=roof+(n===3?4:3.42);
  // The inner side returns to the gable. Nothing at the corner extends across
  // the next street opening.
  B(u,0,.836,w,h,1.932,'nc-pale-panel',clear);
  B(u,.04,-.164,w+.08,.524,.391,cut,mould);
  B(u,h-.193,.468,w+.124,.193,2.475,pale,clear);
  B(u-direction*(w*.5+.02),.485,-.178,.082,h-.562,.26,edge,mould);
  if(n===3) {
    for(const side of [-1,1])glazedShaft(F,u+side*.846,.936,h-3.515);
    nameplate(F,u,h-1.926,-.301,1.63,1.74,'P');
    S('P',u,h-1.926,-.41,1.63,1.74,null,{fg:'#31587e',font:serif,bold:true,padding:.01});
    B(u,h,-.027,w-.24,.174,1.147,steel,clear);
    for(let i=-2;i<=2;i++) {
      F.cyl(u+i*.606,h+.172,.126,.133,.699+(i%2?.24:0),0xc0c1be,8);
      F.cyl(u+i*.606,h+.832+(i%2?.24:0),.126,.167,.064,steel,8);
    }
    return;
  }
  if(n===2) {
    glazedShaft(F,u+1.85,1.46,h-3.147);
    B(u-2.364,.48,-.186,.989,h-2.311,.219,0x292d2d,mould);
    B(u,h-1.824,-.22,w+.123,1.824,.437,0x2c3034,mould);
    S('NEWCORE',u,h-.906,-.471,w-.4,.958,null,{font:serif,fg:'#efece8',padding:.013});
  } else {
    glazedShaft(F,u+.448,2.906,h-2.167);
    S('NEWCORE',u,h-1.068,-.232,3.945,.712,null,{fg:'#56585a',font:serif,padding:.021});
  }
  const x=-F.W*.5+1.973;
  end.B(x,.005,-.071,3.86,h-1.928,.227,'nc-pale-panel',mould);
  glazedShaft(end,x-.176,2.751,h-2.206);
  end.B(x,h-2.118,-.237,3.913,.13,.72,pale,mould);
}

// Service walls and egress. The existing OSM polygon, windows, portal centres,
// pedestrian links and garage-side clearances govern all of these returns.
// The positioning and louvre spacing away from the photographed sides are estimates.
export function serviceFront(F,w,roof,openings,number) {
  const {B,S}=F;
  for(const [y,h,d,t] of [[3.829,.154,.272,pale],[4.005,.07,.239,edge]]) {
    B(0,y,-d/2,w-.056,h,d,t,mould);
  }
  const bays=Math.max(2,Math.round(w/7.4));
  const pitch=(w-.65)/bays;
  for(let i=0;i<=bays;i++) {
    const u=(i-bays*.5)*pitch;
    if(!openings.some(([x,d])=>Math.abs(x-u)<d*.5+.41))B(u,.391,-.136,.406,4.093,.311,lip,mould);
    B(u,4.481,-.133,.421,roof-4.92,.319,'nc-pale-panel',mould);
  }
  for(const y of [5,9.8,14.2,18.6]) {
    if(y+.45>=roof)continue;
    B(0,y-.165,-.146,w-.097,.269,.315,0xc5beb0,mould);
    B(0,y+.104,-.159,w-.044,.076,.397,pale,mould);
    for(let i=0;i<bays;i++) {
      const x=(i+.5-bays*.5)*pitch;
      if(y+2.62>=roof)continue;
      if((i+number)%4===2) {
        B(x,y+.85,-.118,pitch*.641,1.668,.224,0x353f44,mould);
        for(let n=0;n<9;n++)B(x,y+.92+.177*n,-.262,pitch*.653,.101,.095,0x697072,mould);
      } else {
        B(x,y+1.031,-.126,pitch*.721,1.406,.172,0x526066,mould);
        B(x,y+1.112,-.22,pitch*.706,1.28,.037,{tex:'glass',color:0x8b9695},rust);
        for(const k of [-1,0,1])B(x+pitch*.176*k,y+1.073,-.25,.082,1.375,.082,0x4b5355,mould);
        B(x,y+.966,-.211,pitch*.74,.067,.32,edge,mould);
      }
    }
  }
  for(const [u,span] of openings) {
    doors(F,{u,span:span+1.69,doorW:Math.min(4.4,span-.05),label:'뉴코아 '+number+'관'});
    B(u,3.283,-.178,span+.292,.348,.371,steel,clear);
    B(u,3.139,-.701,span+.486,.177,1.414,0x485153,clear);
    B(u,3.131,-1.388,span+.523,.071,.134,0x91958c,clear);
    for(const side of [-1,1]) {
      B(u+side*(span*.5+.149),0,-.135,.239,3.212,.335,0x63615e,clear);
      F.cyl(u+side*(span*.5-.349),3.106,-.898,.119,.041,{tex:'emit',color:0xffe0ae},10);
    }
    S(number+'관',u,3.214,-1.441,1.21,.151,null,{padding:.013});
  }
  for(const [u,width] of gaps(w,openings)) {
    B(u,.008,-.181,width,.322,.115,granite,mould);
    B(u,.33,-.18,width,.143,.134,cut,mould);
  }
  B(0,roof-.423,-.175,w,.354,.44,lip,mould);
  B(0,roof-.069,-.224,w+.19,.125,.535,pale,mould);
}
function gaps(w,openings) {
  let x=-w/2;
  const bays=[];
  for(const [u,width] of openings) {
    const x1=u-width*.5;
    if(x1>x)bays.push([(x+x1)*.5,x1-x]);
    x=u+width*.5;
  }
  if(x<w/2)bays.push([(x+w/2)*.5,w/2-x]);
  return bays;
}

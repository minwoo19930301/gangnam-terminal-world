// 르본시티 · 신반포로
// 2020 entrance closeup, 2025 billboard and 2026 road records are from
// different years. Use the recent tenants and the earlier masonry detail.
// Distances follow the game shell in lebon.js. No surveyed bay plan exists.
const loose={solid:false},limestone=0xe0ccb1,lip=0xd0b998,reveal=0x806d58;
const stone='lebon-stone',sash=0x9c9f98,iron=0x323537,bronze=0x705845;
const alloy={color:0xbcbfbb,gloss:.48},glass='glass',lamp={tex:'emit',color:0xffe3bc};
const PI=Math.PI;

// Distinct cut blocks keep the horizontal courses legible in oblique light.
// Bake grains and mortar into one surface instead of extruding every joint.
export function stoneFinish({K}){
  K.texture(stone,512,512,(ctx,w,h)=>{
    const rnd=K.rand(4132802);
    ctx.fillStyle='#897561';
    ctx.fillRect(0,0,w,h);
    for(let j=0;j<8;j++){
      for(let i=0;i<3;i++){
        const a=i*512/3,b=64*j;
        const tone=Math.floor(203+rnd()*11);
        const shade=ctx.createLinearGradient(a,b,a+168,b+58);
        const red=tone,green=tone-22,blue=tone-48;
        shade.addColorStop(0,'rgb('+[red,green,blue]+')');
        shade.addColorStop(1,'rgb('+[red-6,green-6,blue-4]+')');
        ctx.fillStyle=shade;ctx.fillRect(a+.81,b+1,169.33,62.4);
        ctx.fillStyle='rgba(254,247,219,.47)';ctx.fillRect(a+.95,b+1.1,169.1,1.05);
        ctx.fillStyle='rgba(82,61,37,.18)';ctx.fillRect(a+1.1,b+62.4,169.1,.93);
        for(let k=0;k<33;k++){
          const x=a+rnd()*152,y=b+2+rnd()*58;
          ctx.fillStyle=k%2?'rgba(80,59,38,.047)':'rgba(255,242,221,.072)';
          ctx.fillRect(x,y,rnd()*18+.3,rnd()*2.3+.7);
        }
      }
    }
    for(let i=0;i<8400;i++){
      ctx.fillStyle=i%3?'rgba(85,64,42,.065)':'rgba(255,241,208,.14)';
      ctx.fillRect(rnd()*w,rnd()*h,.5+rnd()*2.1,.45+rnd());
    }
  },[4.35,4.55]);
  K.texture('lb-teal-brow',256,64,(g,w,h)=>{
    g.fillStyle='#5dbcd5';g.fillRect(0,0,w,h);
    g.fillStyle='#252937';
    for(const x of [14,36,143,166]){
      g.beginPath();g.moveTo(x,0);g.lineTo(x+12,0);
      g.lineTo(x+40,h);g.lineTo(x+28,h);g.fill();
    }
    g.fillStyle='#99cde0';g.fillRect(0,0,w,3);
  },[3.67,.46]);
  // Tint only the inset light behind the real, clear window opening.
  K.material('lebon-sash',new K.THREE.MeshLambertMaterial({
    color:0x446663,vertexColors:true,transparent:true,opacity:.41,
    depthWrite:false,side:K.THREE.DoubleSide,
  }));
}

export function shopFrontWindows(L,fi,opening){
  const {K,box,W,U,S,C,at}=L;
  const y=L.floors[fi].y+1.38,span=W-15.6;
  // The photographs show a shorter, narrow light at either side. Keep the
  // existing 12-bay estimate and the lower level's centre line.
  function bay(u,w,slot,index){
    const h=slot?1.51:1.692,a=u-w/2,b=u+w/2;
    opening(u,0,w,y,y+h);
    const pane=(x0,x1,y0,y1,d,t)=>K.quad(t,[at(x0,d,y0),at(x1,d,y0),
      at(x1,d,y1),at(x0,d,y1)],[-S,0,-C]);
    pane(a,b,y,y+h,.102,{tex:glass,color:fi<7?0x90a7a0:0x808888});
    pane(a,b,y+.481,y+h-.1,.058,'lebon-sash');
    for(const x of [a+.029,b-.029])box(x,.042,y,.064,.173,h,lip,loose);
    box(u,.021,y+h-.095,w,.189,.101,reveal,loose);
    box(u,-.167,y+h+.007,w+.083,.157,.077,lip,loose);
    box(u,-.152,y-.103,w+.21,.343,.107,limestone,loose);
    box(u,-.191,y-.136,w+.132,.181,.038,reveal,loose);
    box(u,.021,y+.384,w,.119,.067,sash,loose);
    if(!slot){
      box(u,.028,y,.072,.135,.389,alloy,loose);
      if((index*13+fi*9)%5===2){
        // A slightly opened transom and a narrow lower latch.
        const x=a+w*.25;
        const l=x-w*.239,r=x+w*.239;
        K.quad(glass,[at(l,-.113,y+.031),at(r,-.113,y+.031),
          at(r,-.012,y+.336),at(l,-.012,y+.336)],[-.944*S,.314,-.944*C]);
        box(x,-.012,y+.329,w*.49,.054,.041,iron,loose);
      }
    }
  }
  for(const x of [5.47,W-5.47])bay(x,.902,true,0);
  for(let i=0;i<12;i++)bay(7.8+span*(i+.5)/12,span/12-.384,false,i);
  box(U,-.166,y-.119,span+.25,.237,.078,lip,loose);
  // A deeper cornice sits below the top row, not at every floor.
  if(fi===8)for(const [h,d,thick,t]of [
    [-.652,.331,.07,reveal],[-.58,.447,.173,lip],[-.407,.6,.114,limestone],
    [-.293,.683,.067,bronze],[-.226,.744,.089,limestone]]){
    box(U,-d*.5,y+h,W-13.525,d,thick,t,loose);
  }
}

export function returnWindow(L,edge,u,v,y,w,h,fi,index){
  const {box}=L;
  const front=edge==='N'||edge==='S',dir=edge==='N'||edge==='W'?-1:1;
  const piece=(a,off,b,l,d,t,m)=>front?
    box(u+a,v+dir*off,y+b,l,d,t,m,loose):
    box(u+dir*off,v+a,y+b,d,l,t,m,loose);
  piece(0,.028,0,w,.041,h,glass);
  piece(0,.065,0,.063,.123,h,sash);
  piece(0,.074,.433,w,.096,.061,alloy);
  for(const s of [-1,1])piece(s*w*.49,.075,.025,.072,.166,h-.027,lip);
  piece(0,.104,-.112,w+.28,.364,.113,limestone);
  piece(0,.157,-.151,w+.166,.164,.041,reveal);
  piece(0,.081,h,w+.164,.232,.105,lip);
  if(edge==='N'&&fi===1){
    // The sidewalk looks under two open flights into the rear window lights.
    piece(0,.211,h-.096,w+.19,.27,.081,iron);
    piece(0,.341,h-.115,w+.05,.028,.03,lamp);
    piece(0,.215,.01,w+.097,.168,.049,bronze);
  }else if(fi>2&&fi<7&&(index+fi)%3===1){
    for(const side of [-1,1])piece(side*w*.246,.093,h-.113,w*.45,.031,.092,0x989d8c);
  }
}

// A shallow extruded sign with its own cast edge reads as channel letters.
// The text on top is atlas-backed and is built from the original tenant list.
function channel(L,text,u,v,y,w,h,fg='#e9e8dd',shadow='#4f4942',extra={}){
  L.sign(text,u-.038,v+.079,y-.071,w,h,'N',{fg:shadow,bold:true,padding:.026,...extra});
  L.sign(text,u,v,y,w,h,'N',{fg,bold:true,padding:.026,...extra});
}

export function stonePiers(L){
  const {W,D,U,box,beam,sign}=L;
  for(const side of [-1,1]){
    const u=side<0?2.35:W-2.35;
    box(u,-.164,10.34,4.7,.532,27.87,stone,loose);
    // Two-stage pilasters flank the projecting letters.
    for(const s of [-1,1]){
      box(u+s*1.372,-.466,11.167,.139,.191,22.963,limestone,loose);
      box(u+s*1.483,-.443,11.091,.072,.106,23.103,reveal,loose);
      for(const y of [11.081,11.332,33.893,34.091])
        box(u+s*1.373,-.535,y,.282,.248,.14,y===11.081||y===34.091?limestone:lip,loose);
    }
    const center=34.144,arc=(r,a)=>[u+r*Math.cos(a),-.478,center+.88*Math.sin(a)];
    for(let i=0;i<18;i++){
      const a=PI*i/18,b=a+PI/18;
      beam(arc(1.381,a),arc(1.381,b),.151,lip);
      beam(arc(1.517,a),arc(1.517,b),.061,reveal);
    }
    box(u,-.561,34.884,.321,.222,.327,limestone,loose);
    box(u,-.58,35.152,.412,.239,.119,lip,loose);
    for(const [y,d,h,col]of [[10.941,.717,.109,bronze],[11.061,.799,.107,limestone],
      [35.422,.631,.126,reveal],[35.555,.773,.151,limestone],[37.469,.674,.213,lip],
      [37.682,.834,.087,reveal],[37.769,1.018,.247,limestone],[38.023,1.156,.119,lip],
      [38.147,1.366,.134,limestone]]){
      box(u,-.188,y,4.819+(d-.631)*.841,d,h,col,loose);
    }
    const text=side<0?'강남귀금속타운도매':'강남꽃도매상가';
    [...text].forEach((t,i)=>{
      const red=side<0?i>=2&&i<=4||i>6:i===2;
      const color=red?'#a03743':side<0?'#283d63':'#2c5888';
      const y=33.007-i*20.969/(text.length-1);
      for(const s of [-1,1])box(u,-.51,y+s*.497,1.479,.117,.049,bronze,loose);
      channel(L,t,u,-.813,y,1.963,1.91,color,'#55433a');
    });
    // Thin return at the corner gives the old stone bands a real end.
    for(const y of [10.316,35.524,37.747]){
      box(u+side*2.395,D/2,y,.464,D+.48,.181,lip,loose);
      box(u+side*2.426,D/2,y-.074,.294,D+.44,.066,reveal,loose);
    }
  }
  for(const [y,h,d,m]of [[35.469,.099,.431,reveal],[35.569,.209,.573,lip],
    [37.607,.117,.617,reveal],[37.725,.168,.719,limestone],[37.895,.105,.894,lip]]){
    box(U,-.168,y,W-8.681,d,h,m,loose);
  }
  sign(['강','남','꽃','도','매','상','가'],W+.259,3.4,23,2.6,22,'E',{fg:'#306451',bg:'#cfbb98'});
}

function ionicColumn(L,u){
  const {K,box,cyl,beam,at,S,C}=L;
  const v=-3.1;
  box(u,v,0,1.65,1.65,.35,0x493b33);
  box(u,v,.284,1.691,1.691,.096,0x635647,loose);
  cyl(u,v,.35,.65,.33,limestone,{seg:20});
  // One collision cylinder under the fluting, including over the landing.
  cyl(u,v,.68,.449,8.45,limestone,{seg:24});
  for(const [h,r,t,m]of [[.381,.734,.062,lip],[.444,.711,.07,limestone],[.564,.679,.067,lip],
    [.642,.619,.051,reveal],[.695,.63,.062,limestone],[.758,.578,.063,lip],
    [.819,.544,.055,limestone],[8.694,.509,.061,lip],[8.752,.565,.075,limestone],
    [8.833,.539,.042,reveal],[8.881,.575,.089,limestone],[8.976,.637,.059,lip],
    [9.033,.701,.083,limestone],[9.114,.756,.162,lip],[9.276,.797,.093,limestone]]){
    cyl(u,v,h,r,t,m,{...loose,seg:32});
  }
  // Concave channels with a short run-out at the bottom and beneath the
  // necklace. Model each small face so it catches light at a different angle.
  const q=(theta,h,shrink=0)=>{
    const r=.543-(h-.847)*.0052-shrink;
    return at(u+Math.cos(theta)*r,v+Math.sin(theta)*r,h);
  };
  const cut=[0,.022,.047,.022,0,0],heights=[.841,.992,8.544,8.701];
  for(let k=0;k<20;k++){
    for(let t=0;t<5;t++){
      const a=(k+t*.2)*PI/10,b=a+PI/50;
      const ang=(a+b)/2+(cut[t+1]-cut[t])*16.5;
      const side=[C*Math.cos(ang)+S*Math.sin(ang),0,-S*Math.cos(ang)+C*Math.sin(ang)];
      for(let l=0;l<3;l++){
        const h=heights[l],j=heights[l+1],f=l?1:0,g=l===2?0:1;
        K.quad(t===4?0xe7d7be:limestone,[q(a,h,cut[t]*f),q(b,h,cut[t+1]*f),
          q(b,j,cut[t+1]*g),q(a,j,cut[t]*g)],side);
      }
    }
  }
  for(const side of [-1,1]){
    const x=u+side*.55;
    // Front and return half-scrolls. A recessed spiral continues to a boss.
    box(x,v,8.995,.431,1.087,.419,lip,loose);
    for(const dir of [-1,1]){
      const z=v+dir*.579;
      const spiral=t=>{
        const a=PI*(.41+3.72*t),r=.287-.245*t;
        return [x+side*r*Math.cos(a),z+dir*t*.047,9.175+r*Math.sin(a)];
      };
      for(let p=0;p<37;p++)beam(spiral(p/37),spiral((p+1)/37),.067,limestone);
      beam([x,z,9.179],[x,z+dir*.063,9.179],.083,limestone);
    }
  }
  for(let k=-3;k<=3;k++){
    const x=u+k*.089;
    beam([x,v-.664,9.265],[x+k*.011,v-.639,8.99],.031,limestone);
  }
  box(u,v,9.365,1.642,1.624,.115,lip,loose);
  box(u,v,9.487,1.697,1.681,.223,limestone,loose);
}

function clinicBrackets(L){
  const {U,W,box,beam,sign}=L;
  const trim='lb-teal-brow';
  for(const [x,w,d,y]of [[7.91,15.591,-1.036,9.843],[W-7.91,15.591,-1.036,9.843],[U,16.733,-4.779,10.578]]){
    box(x,d+.321,y-.069,w,.745,.066,bronze,loose);
    box(x,d+.079,y,w,.117,.448,trim,loose);
    box(x,d+.075,y+.449,w,.162,.061,alloy,loose);
    for(let t=-4;t<5;t++)beam([x+t*1.697,d+.61,y-.411],[x+t*1.697,d+.03,y-.098],.044,iron);
  }
  // The 2020 close-up shows open posts on the fascia with sky between
  // individual letters. Avoid a single solid rectangle behind the lettering.
  for(let k=-7;k<=7;k++){
    const x=U+k*1.076;
    box(x,-4.481,10.82,.042,.045,1.619,bronze,loose);
    beam([x,-3.447,10.642],[x,-4.461,12.263],.037,bronze);
  }
  for(const h of [11.283,11.693,12.137])box(U,-4.492,h,15.424,.064,.048,alloy,loose);
  const title='헬릭스동물메디컬센터';
  [...title].forEach((letter,i)=>channel(L,letter,U+4.934-1.321*i,-4.784,11.719,
    1.319,1.412,'#e7edf1','#666a6d'));
  // Four looped petals observed on the sign, blue raised metal on the left.
  for(let j=0;j<4;j++){
    const a=PI*(j*.5+.25),clr=[0x3d7da7,0x2d557f,0x21597c,0x4289a6][j];
    const p=t=>{
      const dx=.328+.257*Math.cos(t),dy=.173*Math.sin(t);
      return [U+6.431+Math.cos(a)*dx-Math.sin(a)*dy,-4.813,11.813+Math.sin(a)*dx+Math.cos(a)*dy];
    };
    for(let i=0;i<14;i++)beam(p(i*PI/7),p((i+1)*PI/7),.108,clr);
  }
  sign('24시 동물응급센터',39.8,-.255,9.144,11.8,.821,'N',{bg:'#aa2440',fg:'#fffafa'});
}

export function entranceOrder(L){
  const {box,U,beam,cyl}=L;
  for(const u of [17.2,29.1])ionicColumn(L,u);
  box(U,-2.148,9.714,15.61,4.805,.681,stone,loose);
  box(U,-2.181,10.401,16.343,5.002,.237,limestone,loose);
  for(const [v,y,width,depth,h,col]of [[-4.527,9.585,15.482,.17,.162,limestone],
    [-4.596,9.747,15.695,.173,.064,lip],[-4.592,10.301,15.927,.244,.08,reveal],
    [-4.683,10.415,16.197,.265,.11,limestone]]){
    box(U,v,y,width,depth,h,col,loose);
  }
  for(let i=-35;i<36;i++)box(U+i*.222,-4.654,10.354,.097,.149,.117,lip,loose);
  // Original silver leaf and enamel letters between the capitals.
  [...'르본시티'].forEach((t,i)=>channel(L,t,U+1.012-i*.887,-4.792,
    10.043,.857,.557,'#e5e0d6','#514941'));
  const point=(t,k)=>{
    const x=U+1.877+t*1.127,bend=Math.sin(PI*t);
    return [x,-4.786,10.301-.477*t+bend*k];
  };
  for(const k of [-.17,.009,.19]){
    for(let j=0;j<12;j++)beam(point(j/12,k),point((j+1)/12,k),.041,alloy);
  }
  for(let j=-3;j<=3;j++){
    const x=U+j*1.582;
    cyl(x,-2.164,9.669,.111,.054,bronze,{...loose,seg:8});
    cyl(x,-2.164,9.663,.089,.012,lamp,{...loose,seg:8});
  }
  clinicBrackets(L);
}

export function bowWindows(L){
  const {K,U,box,beam,wall,sign,at,S,C}=L;
  const curve=u=>-3.55-.65*Math.sin((u-U+5.25)*PI/10.5);
  const rail=u=>curve(u)-.181;
  function scroll(x,y,r,start){
    const q=t=>{
      const theta=start+5.71*t,rad=r*(1-t*.86),u=x+Math.cos(theta)*rad;
      return [u,rail(u),y+Math.sin(theta)*rad];
    };
    for(let j=0;j<14;j++)beam(q(j/14),q((j+1)/14),.025,iron);
  }
  for(let j=0;j<12;j++){
    const a=U-5.25+j*.875,b=a+.875;
    wall(a,curve(a),b,curve(b),5.5,9.66,{mat:'glass',thick:.042});
    K.quad('lebon-sash',[at(a,curve(a)-.043,6.691),at(b,curve(b)-.043,6.691),
      at(b,curve(b)-.043,9.632),at(a,curve(a)-.043,9.632)],[-S,0,-C]);
    beam([a,curve(a)-.054,5.512],[a,curve(a)-.054,9.652],.056,iron);
    wall(a,curve(a)-.15,b,curve(b)-.15,4.004,5.5,{mat:0x9a9995,thick:.129,solid:false});
    wall(a,curve(a)-.15,b,curve(b)-.15,3.667,4.004,{mat:iron,thick:.129,solid:false});
    K.quad(iron,[at(a,curve(a)-.189,3.683),at(b,curve(b)-.189,3.683),
      at(b,-4.468,3.683),at(a,-4.468,3.683)],[0,-1,0]);
    // Banded silver fascia at the lower end of the wall, backed LED strip
    // and two-height wrought-iron railing.
    for(const [h,d,w,m]of [[3.671,.151,.077,iron],[4.026,.193,.087,bronze],
      [5.454,.188,.078,alloy],[5.581,.215,.088,bronze],[5.751,.181,.04,iron],
      [6.457,.181,.039,iron],[6.678,.181,.071,iron],[9.359,.153,.043,bronze]]){
      beam([a,curve(a)-d,h],[b,curve(b)-d,h],w,m);
    }
    beam([a,rail(a),5.579],[a,rail(a),6.692],.044,iron);
    scroll((a+b)/2,6.32,.286,PI);
    scroll((a+b)/2,5.944,.229,0);
  }
  for(const side of [-1,1]){
    const u=U+side*5.255;
    box(u,-3.547,5.5,.135,.128,4.164,iron,loose);
    box(u,-4.091,3.676,.066,.766,.401,iron,loose);
    // Short return behind the column. Keep the doorway and landing open.
    box(u,-3.048,6.617,.078,1.017,.066,iron,loose);
  }
  channel(L,'강남귀금속타운',U,-4.559,4.817,10.079,1.069,'#f6f5ec','#525451');
  box(U,-4.443,3.666,10.512,.101,.429,iron,loose);
  sign('순금 · 예물 · 보석 · 시계수리',U,-4.524,3.873,9.602,.304,'N',{fg:'#ffad55'});
}

// The slab is recessed behind the two full-height shafts. A straight
// rectangular slab used to slice across both columns at the upper landing.
export function clinicLanding(L){
  const {P,K,U,polish,wall,box}=L;
  const boundary=[[16,.4],[16,-3.409],[16.536,-3.409],[16.536,-2.561],[17.849,-2.561]];
  for(let j=0;j<=12;j++){
    boundary.push([U-5.25+j*.875,-3.606-.65*Math.sin(j*PI/12)]);
  }
  boundary.push([28.452,-2.561],[29.768,-2.561],[29.768,-3.409],[30.3,-3.409],[30.3,.4]);
  K.slab(boundary.map(a=>P(...a)),5.5,{mat:polish,edgeMat:0x897866,under:0xb9ae99,thick:.28});
  // Guards close the gap between a round column and the end of a handrail.
  for(const side of [-1,1]){
    const a=side<0?16:30.3,b=side<0?16.613:29.694;
    wall(a,-3.4,b,-3.4,5.5,6.488,{mat:iron,thick:.053});
    wall(b,-3.4,b,-2.718,5.5,6.468,{mat:iron,thick:.051});
    box((a+b)*.5,-3.399,6.461,.678,.073,.06,iron,loose);
    box(b,-3.061,6.461,.063,.711,.06,iron,loose);
  }
}

// Elevator landings, split flights, mechanical corridor and the closed
// restaurant frontage. The operation and clear width of both lifts belong
// to K.elevator, so none of the finish geometry obstructs the shaft doors.
const trim={solid:false},metal={tex:'metal',color:0xb1b7b2,gloss:.4},brass=0xbca36e;
const iron=0x454641,coal=0x272d2e,edge=0x858078,warm={tex:'emit',color:0xffeecd};
const white=0xf2f0e8,milk={tex:'emit',color:0xf7fbfc},exit=0x256349;
const floorColors=[0x565b5c,0x744938,0x407d84,0x315f4c,0x65784e,0x965f68,0x6a6654,0x816448,0x5e6b76];
const clearText=['기전실','강남귀금속타운','헬릭스동물메디컬센터','강남꽃도매상가','강남꽃도매상가',
  '강남꽃도매상가','강남꽃도매상가','한의원 · 학원','사무실'];

function downlight(L,u,v,h,span=.092){
  L.cyl(u,v,h,span,.052,iron,{...trim,seg:9});
  L.cyl(u,v,h-.009,span*.812,.018,warm,{...trim,seg:9});
}

export function publicFixtures(L){
  const {K,box}=L;
  K.texture('lb-ceiling-grid',256,256,(ctx,w,h)=>{
    ctx.fillStyle='#cecbc1';ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#e9e7e0';ctx.fillRect(1,1,254,254);
    const r=K.rand(66148);
    for(let k=0;k<300;k++){
      ctx.fillStyle='rgba(69,68,66,.067)';
      ctx.fillRect(4+r()*247,5+r()*246,1.4,1.7);
    }
  },[.604,.604]);
  K.texture('lb-mute-stone',256,256,(ctx,w,h)=>{
    ctx.fillStyle='#c3bfb3';ctx.fillRect(0,0,w,h);
    const r=K.rand(17521);
    for(let j=0;j<3500;j++){
      ctx.fillStyle=j%3?'rgba(65,54,50,.11)':'rgba(243,240,224,.29)';
      ctx.fillRect(r()*w,r()*h,.45+r()*2,.37+r()*2);
    }
    ctx.strokeStyle='#888579';ctx.lineWidth=1.5;ctx.strokeRect(0,0,w,h);
  },[.634,.634]);
  // Retain the ground-floor pier; the other eight floors fill the matching
  // gap. There is no public passage between the two lift cars.
  for(const f of L.floors){
    const y=f.y;
    box(9.15,4.15,y,1.301,.401,3.149,'lebon-stone');
  }
}

function liftColumns(L,fi,f,y,top){
  const {box,sign}=L;
  const wall=fi===1?'lebon-stone':'lb-mute-stone',tone=floorColors[fi];
  const back=4.439;
  for(const u of [7,11.3]){
    box(u,back-.042,y+2.622,2.541,.143,top-y-3.078,wall,trim);
    box(u,back-.016,y+2.616,2.523,.191,.056,edge,trim);
    for(const side of [-1,1]){
      const x=u+side*1.092;
      box(x,back-.047,y+.025,.348,.119,2.576,wall,trim);
      box(x,back+.03,y+.042,.345,.051,.154,iron,trim);
      for(let k=0;k<2;k++)box(x+(k-.5)*.302,back+.026,y+.221,.017,.034,2.379,metal,trim);
    }
    // Narrow inlaid metal sill and landing marker in front of the existing
    // two 1.2 m jambs. Preserve the kit's floor indicator and call plate.
    box(u,4.421,y+.009,1.337,.193,.012,metal,trim);
    for(const t of [4.385,4.43,4.478])box(u,t,y+.021,1.284,.014,.009,iron,trim);
    box(u,4.927,y+.006,1.164,.294,.01,0xd9b040,trim);
    for(let j=0;j<8;j++)box(u-.491+j*.141,4.924,y+.015,.063,.174,.009,0xf1cc5d,trim);
    box(u,4.944,y+2.831,2.484,1.106,.122,white,trim);
    box(u,5.497,y+2.807,2.479,.064,.081,tone,trim);
    box(u,5.081,y+2.813,2.275,.094,.031,milk,trim);
    const x=u-.971;
    sign(f.label,x,4.529,y+1.641,.314,.238,'S',{fg:'#625543',padding:.02});
    box(x,4.514,y+1.441,.247,.021,.014,brass,trim);
  }

  // Different photographs document the panel here and a second directory
  // by the ground floor entrance. Anchor the latter clear of all counters.
  const x=9.15;
  box(x,4.381,y+.109,1.288,.099,.492,iron,trim);
  box(x,4.44,y+.421,1.296,.184,2.371,brass,trim);
  box(x,4.521,y+.471,1.238,.076,2.257,iron,trim);
  sign('르본시티',x,4.587,y+2.543,1.024,.238,'S',{fg:'#efddb6'});
  const lines=['8층   사무실','7층   학원 · 한의원 · 사무실','6층   조화 · 보존화','5층   조화 · 생화 · 화환',
    '4층   생화 · 소재 · 바구니','3층   생화 · 소재 · 바구니','2층   헬릭스동물메디컬센터',
    '1층   강남귀금속타운','B1    토다이 영업 종료'];
  // A complete atlas sign keeps the same baseline across all floors.
  sign(lines,x,4.577,y+1.475,1.136,1.773,'S',{fg:'#2a4053',bg:'#ece7d9',padding:.027});
  sign('REBORN CITY',x,4.61,y+.524,.82,.085,'S',{fg:'#d2c8b2',padding:.01});
  for(const s of [-1,1])box(x+s*.627,4.558,y+.393,.031,.031,2.415,brass,trim);
  box(x,4.519,y+2.893,1.749,.261,.158,tone,trim);
  box(x,4.591,y+2.854,1.329,.071,.04,warm,trim);
  sign(clearText[fi],x,4.675,y+2.971,1.614,.143,'S',{fg:'#fffff5',padding:.016});

  // Casings inside, where a through-walk can see the back of the car.
  for(const u of [7,11.3]){
    box(u,1.944,y+.126,2.257,.038,.268,metal,trim);
    box(u,1.946,y+.965,2.229,.027,.056,edge,trim);
    box(u,1.984,y+.993,2.192,.054,.052,metal,trim);
    box(u,3.076,y+2.688,2.246,2.19,.076,white,trim);
    box(u,3.076,y+2.666,1.239,.654,.029,milk,trim);
    box(u,1.933,y+1.348,.987,.041,.738,metal,trim);
    sign([f.label,clearText[fi]],u,1.966,y+1.704,.882,.529,'S',{bg:'#303b3b',fg:'#e3d7b4'});
  }
}

function landing(L,f,top,fi){
  const {box,sign,beam}=L,y=f.y,tone=floorColors[fi];
  const z=24.1;
  for(const side of [-1,1]){
    box(34.561,z+side*1.02,y+.028,.251,.109,2.773,edge,trim);
    box(34.392,z+side*1.046,y+.037,.107,.207,2.733,tone,trim);
  }
  box(34.483,z,y+2.72,.293,2.301,.192,tone,trim);
  sign('계단   ↑',34.299,z,y+2.812,1.462,.179,'W',{fg:'#fffef5'});
  box(34.417,z,y+2.367,.109,.647,.294,exit,trim);
  sign('비상구',34.352,z,y+2.507,.523,.154,'W',{fg:'#fffffb'});
  box(44.921,z,y+.071,.063,1.532,2.49,tone,trim);
  sign([f.label,'르본시티'],44.876,z,y+1.509,1.276,1.073,'W',{fg:'#ffffee'});
  for(const u of [35.241,43.957])box(u,30.417,y+1.038,.079,10.836,.058,metal,trim);
  box(39.601,35.837,y+1.043,8.711,.081,.051,metal,trim);
  box(39.617,24.962,y+.836,2.19,.093,.139,tone,trim);
  if(fi+1<L.floors.length){
    const h=(top-y)*.5,mid=y+h;
    box(39.603,35.259,mid+.103,6.917,.061,.046,edge,trim);
    for(const [u,v,d,h0]of [[37.1,25,1,y],[42.1,33.5,-1,mid]]){
      const n=Math.round(h/.17);
      for(let j=0;j<n;j++){
        box(u,v+d*(8.5*j/n+.018),h0+h*(j+1)/n+.004,2.396,.036,.012,ashStep,trim);
      }
      for(const side of [-1,1]){
        const x=u+side*1.179;
        beam([x,v,h0+.918],[x,v+d*8.5,h0+h+.918],.054,metal);
      }
    }
    box(39.593,37.381,mid+.549,7.616,.067,.093,tone,trim);
    box(39.593,37.385,mid+1.402,3.979,.126,.609,iron,trim);
    sign(f.label+'    ↔    '+L.floors[fi+1].label,39.593,37.288,mid+1.688,2.769,.451,'N',{fg:'#fff4dc'});
    box(39.593,37.341,mid+2.111,3.963,.328,.093,edge,trim);
    box(39.593,37.258,mid+2.097,3.697,.068,.024,milk,trim);
  }
  for(const t of [35.891,38.362,41.093,43.482])downlight(L,t,23.993,top-.36);
}
const ashStep=0x6a665f;

export function coreTrim(L,fi){
  const f=L.floors[fi],y=f.y,top=L.floors[fi+1]?.y??38;
  liftColumns(L,fi,f,y,top);
  landing(L,f,top,fi);
  const {box,cyl,K,rect}=L,tone=floorColors[fi],wall=fi===1?{tex:'wood',color:0x97603c}:'lb-mute-stone';
  K.hpoly('lb-mute-stone',rect(5.546,4.31,12.661,6.142),y+.004,true);
  box(9.14,6.093,y+.006,7.246,.071,.012,tone,trim);
  for(const u of [13.9,32])for(const v of [6.8,19.3,32.1]){
    const h=fi===1?1.518:1.051;
    cyl(u,v,y+.012,.343,h,wall,{...trim,seg:16});
    for(const [dy,r,t,m]of [[.026,.367,.116,iron],[.149,.353,.032,metal],[h-.073,.351,.054,tone],
      [h-.019,.355,.039,metal],[top-y-.572,.371,.049,white],[top-y-.529,.433,.149,white]]){
      cyl(u,v,y+dy,r,t,m,{...trim,seg:16});
    }
  }
}

export function lowerLobby(L){
  const {box,sign,cyl,K,rect}=L;
  const y=L.floors[0].y;
  K.hpoly('lb-mute-stone',rect(.223,4.467,31.968,11.883),y+.004,true);
  for(const v of [6.194,9.345]){
    box(17.071,v,y+.006,28.628,.073,.013,iron,trim);
    box(17.071,v+.079,y+.006,28.628,.036,.013,brass,trim);
  }
  // Solid historic shutter. No active restaurant purchase or entrance.
  const x=17;
  for(const t of [-1,1]){
    box(x+t*6.324,11.778,y+.021,.429,.449,4.254,iron,trim);
    box(x+t*6.321,11.547,y+.137,.279,.04,3.832,edge,trim);
  }
  box(x,11.834,y+.017,12.416,.139,3.765,edge,trim);
  for(let i=0;i<25;i++){
    const h=y+.087+i*.136;
    box(x,11.731,h,12.22,.115,.112,0x80878a,trim);
    box(x,11.674,h+.069,12.223,.026,.027,0x939b99,trim);
  }
  box(x,11.591,y+3.432,13.272,.139,.908,coal,trim);
  sign('TODAI   토다이 반포점',x,11.49,y+3.879,7.872,.574,'N',{fg:'#bcbcb0'});
  box(x,11.574,y+1.12,2.53,.132,.896,0x313d43,trim);
  sign('영업 종료',x,11.486,y+1.556,2.279,.422,'N',{fg:'#eed7be'});
  for(const u of [3.053,6.991,26.192,29.857]){
    box(u,11.772,y+.036,3.267,.271,4.081,'lb-mute-stone',trim);
    box(u,11.629,y+.079,3.259,.038,.202,iron,trim);
    box(u,11.637,y+3.248,2.943,.14,.035,edge,trim);
    box(u,11.626,y+3.291,2.946,.068,.036,warm,trim);
  }
  // Plant intake behind the former dining room. Keep the 33.4 m passage
  // and stair approach, and leave the old service level accessible.
  for(const v of [17.18,23.014,29.156,34.703]){
    box(30.98,v,y+.012,.207,4.714,3.251,edge);
    box(31.115,v,y+.323,.14,4.473,2.48,iron,trim);
    for(let t=0;t<17;t++)box(31.201,v,y+.411+t*.138,.094,4.362,.07,metal,trim);
    for(const d of [-2.229,0,2.229])box(31.195,v+d,y+.24,.138,.079,2.678,edge,trim);
  }
  sign('기전실',31.312,32.954,y+1.694,1.412,.422,'E',{bg:'#dedbd0',fg:'#284041'});
  for(const v of [1.611,5.292,10.803,14.709,20.513,26.441,32.034,36.351]){
    const span=v>22?30.694:37.018;
    box(2.314+span*.5,v,y+4.733,span,.592,.331,edge,trim);
    box(2.314+span*.5,v,y+4.661,span,.557,.072,metal,trim);
    for(const u of [7.834,15.221,23.391,30.414])box(u,v,y+4.567,2.211,.223,.082,milk,trim);
  }
  for(const x of [3.127,9.483,15.851,22.326,27.497]){
    // Service units on anti-vibration pads, pipes up to the soffit.
    const z=32.496;
    box(x,z,y+.023,3.482,3.407,.208,edge);
    box(x,z,y+.229,3.305,3.266,2.893,metal);
    for(const side of [-1,1]){
      box(x+side*.734,z-1.642,y+.374,1.421,.111,2.582,edge,trim);
      for(let i=0;i<14;i++)box(x+side*.734,z-1.714,y+.496+i*.163,1.211,.066,.085,iron,trim);
      cyl(x+side*.734,z+.559,y+3.12,.139,2.501,metal,{...trim,seg:10});
    }
  }
}

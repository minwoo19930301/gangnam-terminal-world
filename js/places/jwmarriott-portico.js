// Forecourt details from the Seoul hotel's official arrival view, HAEAHN's
// frontal elevation and paired corridor/entrance photograph. The carriageway,
// granite strip and valet desk are owned by streets.js.
const amber={tex:'emit',color:0xffdb9c};
const warm={tex:'emit',color:0xfff1c9};
const brass={tex:'metal',color:0xc6ac81};
const bronze={tex:'metal',color:0x766049};
const dark={tex:'metal',color:0x3e3932};

function podium(g,w,h,openings){
  g.fillStyle='#afa39f';g.fillRect(0,0,w,h);
  const rows=13, cols=8;
  const width=w/cols,height=h/rows;
  const tones=['#a6abaa','#b4b4b3','#a6aaac','#b1b0b1','#b4b3b3','#9ea4a9','#a8abae'];
  for(let j=0;j<rows;j++){
    for(let i=0;i<cols;i++){
      const k=i+j*cols,x=width*i,y=height*j;
      g.fillStyle=j%3===0?['#ad948f','#b59893','#b09d96'][i%3]:tones[Math.floor(k*13.386)%tones.length];
      g.fillRect(x+.43,y+.38,width-.68,height-.69);
      g.fillStyle='#fee4d97e';g.fillRect(x,y,width,.7);
      g.fillStyle='#54494467';g.fillRect(x,y+height-1,width,1);
      g.fillStyle='#55484359';g.fillRect(x,y,.65,height);
    }
  }
  for(let i=0;i<4100;i++){
    const x=(i*237.771)%w,y=(i*68.601)%h;
    g.fillStyle=i%3?'#6a524a20':'#fff8ef42';
    g.fillRect(x,y,.65+i%4,.66+i%2*.22);
  }
  if(!openings)return;
  for(const x of [.25*w,.75*w]){
    const y=h*.288,a=w*.062,b=h*.288;
    g.fillStyle='#4c4644';g.fillRect(x-a-1,y-3,2*a+4,b+6);
    const glass=g.createLinearGradient(x-a,y,x-a,y+b);
    glass.addColorStop(0,'#132536');glass.addColorStop(.6,'#405867');glass.addColorStop(1,'#3c4a51');
    g.fillStyle=glass;g.fillRect(x-a,y,2*a,b);
    g.fillStyle='#1a2734';g.fillRect(x-a,y,a*.15,b);
    g.fillStyle='#bac1c285';g.fillRect(x-a*.77,y,a*.56,b);
    g.fillStyle='#d3c8c0';g.fillRect(x-a-2,y+b+1,2*a+5,2.3);
    g.fillStyle='#1c253d4a';g.fillRect(x-a-2,y+b+3,2*a+5,2.9);
  }
}

export function materials(K){
  K.texture('jwPodium',512,256,(g,w,h)=>podium(g,w,h,true),[8.4,1],{facade:true});
  K.texture('jwBands',512,256,(g,w,h)=>podium(g,w,h,false),[7.9,4.12]);
  K.texture('jwPortalBronze',256,256,(g,w,h)=>{
    const wash=g.createLinearGradient(0,0,w,0);
    for(const [z,t] of [[0,'#5f4636'],[.17,'#856653'],[.51,'#a08566'],[.82,'#82634f'],[1,'#5f4636']])
      wash.addColorStop(z,t);
    g.fillStyle=wash;g.fillRect(0,0,w,h);
    for(let i=0;i<1400;i++){
      g.fillStyle=i%3?'#ebe1d114':'#29160618';
      g.fillRect(i*19.738%w,i*127.767%h,.74,1+i%19);
    }
    g.fillStyle='#3e251c';g.fillRect(0,0,1.15,h);
    g.fillStyle='#dac290';g.fillRect(1.35,0,.95,h);
  },[.94,1.7]);
  K.texture('jwLintelWordmark',1024,128,(g,w,h)=>{
    g.fillStyle='#473932';g.fillRect(0,0,w,h);
    g.fillStyle='#fff7e3';g.font='500 113px Georgia,serif';g.textBaseline='middle';
    g.textAlign='center';g.fillText('JW MARRIOTT',w/2,h*.554,w*.965);
  });
  const T=K.THREE;
  const map=K.T.surface('jwLintelWordmark').tex;
  const mat=new T.MeshLambertMaterial({map,emissive:0xffedd3,emissiveMap:map,emissiveIntensity:.56});
  K.material('jwLintelWordmark',mat);
  K.onSolarAltitude?.(sun=>{mat.emissiveIntensity=1.24-.78*T.MathUtils.smoothstep(sun,-5,9)});
}

// Returns and cap stones stop within the existing volume over the kerb.
// Undercroft clearance stays at least 3.9 m in all three lanes.
export function portico(K,{P,B,CY,ROD,MAN,u,v,back,front,facade,deck,span,angle}){
  const set=(x,z,y,w,d,h,mat,r=0)=>B({u:x,v:z,y:deck+y,w,d,h,r,mat,solid:false});
  const round=(x,z,y,r,h,mat)=>CY(x,z,deck+y,r,h,mat,{seg:12,solid:false});
  const word=(x,z,y,w,h)=>{
    const [a,b]=P(x-w/2,z),[c,d]=P(x+w/2,z);
    K.quad('jwLintelWordmark',[[a,deck+y,b],[c,deck+y,d],[c,deck+y+h,d],[a,deck+y+h,b]],
      [Math.sin(angle),0,Math.cos(angle)]);
  };
  const plated={tex:'jwPortalBronze',gloss:.24};
  const shadow=0x262420;
  for(const s of [-1,1]){
    // Stepped rose and warm grey courses flank the central bowed glazing.
    const centre=u+s*9.273;
    const z=facade+.322;
    const wingDepth=facade-v-.011;
    set(centre,z-.205,5.02,6.50,.338,13.72,'jwBands');
    set(u+s*12.524,(v+z)/2,5.021,.168,wingDepth+.34,13.72,'jwBands');
    set(centre,(v+z)/2,4.966,6.476,wingDepth+.34,.103,0x5c524a);
    for(const y of [5.109,8.096,11.14,14.175,17.207]){
      set(centre,z+.026,y,6.568,.13,.085,0x92817b);
      set(centre,z+.064,y+.078,6.566,.059,.035,0xd6c8b8);
    }
    for(let row=0;row<3;row++)for(let k=0;k<4;k++){
      const x=centre+(k-1.5)*1.06,y=7.06+row*4.112;
      set(x,z+.044,y,.651,.153,.772,0x493c38);
      set(x,z+.13,y+.036,.573,.041,.69,0x30414e);
      set(x-.133,z+.152,y+.041,.17,.006,.675,0x4b6473);
      set(x,z+.144,y-.032,.727,.174,.052,0xcabcb0);
      set(x-.261,z+.15,y+.03,.027,.019,.697,0x242525);
    }
    // Return the west skin and eastern stair-side stone to the roof coping.
    set(centre,(z+v)/2,18.708,6.616,wingDepth+.49,.184,0x988a7d);
    set(centre,z+.075,18.434,6.557,.257,.273,0xc7b7ad);
    set(u+s*6.045,z+.033,5.104,.092,.136,13.618,dark);
    set(u+s*6.02,z-.26,5.127,.139,.49,13.57,0x574e4c);
    // Backlit side piers and narrow vertical sconces under the awning.
    for(let i=0;i<4;i++){
      const x=u+s*(4.464+i*1.479);
      set(x,facade+.081,.037,.102,.179,3.81,dark);
      set(x,facade+.155,.141,.044,.051,3.48,brass);
      if(i===1)continue;
      set(x-.056*s,facade+.141,1.25,.023,.063,1.514,amber);
      for(const y of [1.212,2.762])set(x-.043*s,facade+.152,y,.084,.064,.041,bronze);
    }
    for(const x of [u+s*2.538,u+s*2.916]){
      set(x,facade+.189,.07,.03,.091,3.21,brass);
      set(x-.034*s,facade+.193,.085,.021,.014,3.184,dark);
    }
    const post=u+s*2.698;
    set(post,facade+.182,.026,.533,.023,3.111,plated);
    set(post,facade+.221,.071,.558,.133,.149,bronze);
    set(post,facade+.276,.229,.552,.023,.017,brass);
    set(post+.018*s,facade+.206,1.209,.222,.025,.227,dark);
    set(post+.018*s,facade+.225,1.229,.179,.013,.184,brass);
    for(const y of [1.278,1.316,1.354])
      set(post+.018*s,facade+.234,y,.13,.023,.006,shadow);
    set(u+s*1.934,facade+.088,.037,1.012,.142,.123,bronze);
    set(u+s*1.941,facade+.069,1.137,.924,.036,.047,brass);
    set(u+s*1.466,facade+.024,.058,.041,.153,3.044,dark);
    for(const y of [.194,3.607]){
      set(u+s*6.709,facade+.063,y,7.414,.173,.073,bronze);
      set(u+s*6.709,facade+.153,y+.062,7.414,.036,.013,brass);
    }
  }
  // A projecting bronze threshold, recessed door track and continuous
  // illuminated letters. Keep the centre empty all the way to the artwork.
  set(u,facade+.189,3.108,5.932,.116,.129,bronze);
  set(u,facade+.256,3.233,5.953,.015,.014,brass);
  set(u,facade+.194,3.865,5.933,.129,.034,brass);
  set(u,facade+.211,3.907,5.912,.079,.038,dark);
  word(u,facade+.233,3.296,3.482,.435);
  set(u,facade+.224,3.123,3.137,.067,.015,amber);
  set(u,facade+.243,.069,2.893,.236,.018,brass);
  for(const q of [-1,0,1]){
    const mid=u+q*span;
    // Infill between the deep ribs of the barrel vaults and the glass strips.
    for(let j=1;j<12;j++){
      if(j%3===0)continue;
      const a=j*Math.PI/12;
      const x=mid-span*.5*Math.cos(a),y=deck+4.35+2.15*Math.sin(a);
      ROD([x,y-.037,back],[x,y-.037,front],.024,dark,5);
    }
    for(let i=0;i<18;i++){
      const t=i*Math.PI/18,t1=(i+1)*Math.PI/18;
      const arc=k=>[mid-span*.5*Math.cos(k),deck+4.28+2.15*Math.sin(k),front+.176];
      ROD(arc(t),arc(t1),.032,brass,5);
    }
  }
  for(const edge of [-1.5,-.5,.5,1.5]){
    const x=u+span*edge;
    set(x,(front+back)/2,4.256,.288,front-back+.286,.122,bronze);
    set(x,(front+back)/2,4.341,.29,front-back+.306,.087,dark);
    for(const z of [front,back]){
      round(x,z,.006,.224,.295,dark);
      round(x,z,.257,.234,.061,brass);
      round(x,z,.34,.184,.484,plated);
      round(x,z,.811,.197,.035,brass);
      round(x,z,4.027,.21,.162,bronze);
      round(x,z,4.165,.246,.171,brass);
      for(let j=0;j<4;j++){
        const t=j*Math.PI*.5;
        round(x+.18*Math.cos(t),z+.18*Math.sin(t),.844,.017,3.222,dark);
      }
    }
  }
  // A host stands under the canopy, facing the arrivals. The valet counter
  // and pedestrian stripe on the opposite side belong to the street module.
  MAN(u+2.963,facade+.858,deck+.054,{shirt:0x2b2928,pants:0x242426,outfit:'suit',h:1.731,rotY:angle-.601});
}

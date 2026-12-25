import {bayFrame,bronze,blackened,opal,gold,walnut,brickArch,planter,
  contact,cafeSetting} from './_familleCraft.js';

// The 2F rim looks onto the open well. Keep the north-east bay and the arc
// from the elevator through the landing free of furniture. The deep southern
// crescent is fitted as the waiting area, without inventing extra tenancies.
export function waitingGallery(K,{round,y2,y3,finish,entryTubeWorld:beam}){
  const ns=K.orient(round),height=y3-y2-.42;
  const leather={color:0x795544,gloss:.18};
  for(const index of [0,1,2,3,4,5,12,15,16,17,18]){
    const a=round[index],b=round[(index+1)%round.length],n=ns[index];
    const f=bayFrame(K,(a[0]+b[0])/2,(a[1]+b[1])/2,y2,Math.atan2(-n[0],-n[1]));
    const {box,disk}=f;
    if(index===12){
      // A narrow return skirts the re-entrant well over the FOURB counter.
      box(0,.29,.854,4.172,.213,.067,bronze);
      for(const u of [-1.918,1.918])box(u,.188,.122,.047,.074,.737,bronze);
      continue;
    }
    const wide=index===0||index===18||index===4;
    for(const u of [-2.143,2.143]){
      box(u,.497,.014,.255,.638,height,finish.reeds,true);
      for(const v of [.171,.814])box(u,v,.017,.308,.079,.183,bronze);
      box(u,.826,.933,.156,.104,1.739,bronze);
      box(u,.886,1.05,.083,.037,1.505,opal);
      box(u,.774,height-.37,.277,.209,.115,gold);
    }
    box(0,.445,height-.282,4.566,.766,.276,finish.reeds);
    box(0,.738,height-.313,4.387,.071,.033,opal);
    box(0,.524,height-.369,4.604,.683,.044,bronze);
    if(wide){
      // Backlit plan and miniature profiles of the adjacent floors.
      box(0,.408,.124,4.091,.381,3.728,finish.limestone,true);
      for(const side of [-1,1])box(1.69*side,.63,.419,.048,.097,3.101,gold);
      box(0,.623,.576,2.901,.101,2.655,walnut);
      box(0,.681,.621,2.79,.041,2.546,0x213830);
      f.sign('파미에스테이션',0,.707,2.785,2.141,.348);
      for(const [i,s] of ['B1   고속터미널역','1F    포비 · 중앙광장','2F    식당가 · 정원','3F    스타벅스'].entries()){
        const h=1.049+i*.399;
        box(0,.708,h-.189,2.364,.007,.011,bronze);
        f.sign(s,0,.714,h,2.137,.204,i===2?'#f6bf64':'#faf5e7');
      }
      for(const side of [-1,1])disk(side*1.053,.754,height-.418,.086,.054,opal);
    }else{
      contact(K,f,0,.962,5.097,1.818);
      box(0,.692,.04,3.824,.874,.394,finish.reeds,true);
      box(0,.553,.424,3.733,.158,.862,leather);
      box(0,.437,1.29,3.893,.463,.064,walnut);
      for(let j=-2;j<=2;j++){
        box(j*.729,.911,.437,.705,.537,.095,leather);
        box(j*.729,.66,.517,.69,.106,.661,0x865d43);
      }
      for(const u of [-1.89,1.89]){
        box(u,.826,.433,.085,.63,.291,walnut);
        box(u,.835,.673,.102,.64,.052,gold);
        disk(u,.451,1.357,.05,1.016,bronze);
        disk(u,.451,2.347,.117,.13,opal);
        disk(u,.451,2.471,.229,.077,bronze);
      }
      if(index%2===1){
        const p=f.at(-.687,.95);
        K.person(p.x,y2+.051,p.z,{sit:true,rotY:p.rotY,shirt:index===1?0x295548:0xb58b69});
      }
    }
  }
  for(const [x,z,r,o] of [[-52.32,225.419,.679,0x434e56],[-48.71,226.068,.106],
    [-44.604,225.94,-.358,0x6a4432],[-40.873,224.936,-.56],[-35.429,216,1.471,0x6a5c45],
    [-35.471,211,1.647]]){
    cafeSetting(K,{x,z,y:y2,rot:r,occupant:o,stain:walnut,cushion:0x485640});
  }
  for(const [x,z,size] of [[-54.36,223.145,1.36],[-37.52,221.374,1.25],
    [-36.51,208.859,1.36],[-58.169,214.202,1.07],[-57.84,218.53,1.14]]){
    planter(K,x,z,y2,beam,size,0x83694c);
  }
  // Slender square posts carry occupied floors at both lips of the void.
  for(const [x,z] of [[-53.16,220.915],[-38.33,220.91],[-38.31,205.34]]){
    const f=bayFrame(K,x,z,y2);
    contact(K,f,0,0,1.24,1.16);
    f.box(0,0,0,.412,.412,height,finish.limestone,true);
    f.box(0,0,.006,.472,.472,.218,bronze);
    f.box(0,0,.223,.456,.456,.025,gold);
    f.box(0,0,height-.364,.488,.488,.118,bronze);
    f.box(0,0,height-.247,.51,.51,.075,opal);
    f.box(0,0,height-.169,.587,.593,.253,finish.reeds);
    for(const dx of [-.182,.182])f.box(dx,0,.275,.038,.44,height-.69,finish.reeds);
  }
  for(const [x,z,r] of [[-55.914,216.38,-.58],[-48.306,222.164,.06],[-37.677,208.852,-1.28],
                       [-36.846,218.199,.724],[-44.428,222.317,3.21]]){
    K.person(x,y2,z,{rotY:r});
  }
}

export function crossingGallery(K,{x,z,width,y2,y3,beam,finish}){
  // Architectural brick reveals rather than printed storefronts. The arch
  // remains separated from each flight and the cross-aisle at the clock.
  const depth=3.12,bayWidth=(width-3.12)/2;
  for(const side of [-1,1]){
    const col=x+side*(1.56+bayWidth/2);
    const f=bayFrame(K,col,z+depth,y2);
    brickArch(K,f,{span:bayWidth-.53,pier:.264,spring:2.075,crown:2.805,top:3.868,depth:.333,rim:.157,solid:false});
    f.box(0,0,0,bayWidth-.49,.061,2.14,0x554433);
    const aperture=(bayWidth-.53)/2;
    for(const face of [-1,1]){
      const front=bayFrame(K,col,z+depth+face*.044,y2,face>0?0:Math.PI);
      const rim=i=>front.xyz(aperture*Math.cos(i*Math.PI/16),.07,2.075+.73*Math.sin(i*Math.PI/16));
      const centre=front.xyz(0,.065,2.075);
      for(let i=0;i<16;i++){
        K.quad(0x37463f,[rim(i),rim(i+1),centre,centre],[0,0,face]);
        beam(rim(i),rim(i+1),.071,blackened);
        if(i%4===0)beam(centre,rim(i),.03,bronze);
      }
      front.box(0,.057,.058,aperture*1.977,.051,2.019,blackened);
      front.box(0,.091,.339,aperture*1.782,.024,1.529,finish.limestone);
      front.box(0,.126,.526,aperture*1.443,.033,1.187,0x4b4130);
      const lines=side<0?['1F','포비','중앙광장']:['3F','스타벅스','파미에파크R'];
      front.sign(lines,0,.151,1.151,aperture*1.257,.904,'#f5ddb0');
      for(const dir of [-1,1])front.box(dir*aperture,.14,.015,.046,.074,2.108,blackened);
    }
    // Compact planter aligned with the solid front only, leaving the area
    // beyond the glass rail and at the next escalator's toe clear.
    f.box(0,-.27,.061,bayWidth*.694,.24,.334,finish.reeds);
    f.box(0,-.271,.391,bayWidth*.719,.268,.057,gold);
    for(let i=0;i<6;i++)f.disk(.25*(i-2.5),-.271,.452,.124,.145+(i%3)*.055,[0x4b6447,0x798754,0x556744][i%3],10);
    for(let i=0;i<9;i++)f.box(bayWidth*((i+.5)/9-.5),-1.04,y3-y2-.516,.086,2.199,.146,walnut);
    const armX=x+side*4.985;
    const arm=bayFrame(K,armX,z+depth-.316,y2,side>0?Math.PI:0);
    arm.box(1.346,0,3.426,3.066,.112,.119,blackened);
    arm.box(0,0,2.814,2.337,.132,.451,0x254037);
    arm.box(0,0,2.786,2.364,.149,.038,gold);
    for(const u of [-.85,.85])arm.box(u,0,3.257,.038,.041,.186,bronze);
    arm.sign(side>0?'3F  스타벅스  ↑':'1F  포비  ↑',0,.073,3.041,2.031,.272);
  }
}


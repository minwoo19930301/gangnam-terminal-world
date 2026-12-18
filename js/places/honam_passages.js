// The concourse fork follows the visitor's walk. Its dimensions are a fit to
// the existing slab, lift and dining rooms, not a surveyed floor plan.
export function honamPassages(K,{P,R,RECT,lbox,lwall,lcyl,lsign,lzone,entryTube,rail,hole,
  wineDoor,houseLevel,upper,lower,ceiling,top,lightBay}) {
  const bronze=0x594331,oak={tex:'wood',color:0x865235},dark={tex:'wood',color:0x46312a},
    gold=0xb9975e,stone={tex:'marble',color:0xe0d4bd},lamp={tex:'emit',color:0xffe7b8};
  const trim=(...args)=>lbox(...args,{solid:false});
  const text={bg:null,fg:'#ffebc8',pxPerM:145};
  const direction={bg:'#282727',fg:'#fff6de',pxPerM:124,box:.06,boxMat:0x34302e};
  const way=(s,t,y,w,face,words,back)=>{
    const axis=face==='N'||face==='S',h=(y>upper?top:ceiling)-y-.265;
    for(const u of [-.37*w,.37*w])trim(s+(axis ? .03 : u),t+(axis ? u : -.03),.025,.025,y+.265,h,bronze);
    lsign(words,s,t,y,w,.53,face,direction);
    if(back) lsign(back,s+(axis ? .061 : 0),t-(axis ? 0 : .061),y,w,.53,axis?'S':'W',{...direction,box:0});
  };

  // No numbered storefronts. The wine gallery and the level Gate 1 route
  // run side by side. Only the former rises to the House's existing datum.
  const wineT=32.1, left=27.12, right=37.08;
  lwall(151.6,left,172.2,left,0,ceiling,{mat:dark,thick:.23});
  lwall(151.6,right,172.2,right,0,ceiling,{mat:dark,thick:.23});
  lwall(151.6,right,151.6,38.15,0,ceiling,{mat:stone});
  lwall(172.15,right,172.15,38.15,0,ceiling,{mat:stone});
  lwall(151.6,left,151.6,right,0,ceiling,{mat:dark,thick:.36,
    openings:[{at:wineT-left,w:6.4,y0:0,y1:3.35}]});
  const start=153, end=166.4;
  const height=s=>houseLevel*Math.max(0,Math.min(1,(s-start)/(end-start)));
  const parquet={tex:'wood',color:0xa97d57};
  K.ramp(...P(start,wineT),...P(end,wineT),{ya:0,yb:houseLevel,w:right-left,mat:parquet,rails:false});
  K.slab(RECT(end,left,172.26,right),houseLevel,{mat:parquet,thick:houseLevel,under:false,ceil:false});
  K.hpoly(parquet,RECT(151.5,left,start,right),.008,true);
  lwall(172.17,left,172.17,right,houseLevel,ceiling,{mat:dark,thick:.12});
  const door=wineDoor(lbox,lsign,P,172.12,wineT,houseLevel,R,'HOUSE OF SHINSEGAE');
  lzone(151.5,left,172.22,right,{name:'하우스 오브 신세계 · 와인셀라 연결통로',floor:'1F',
    sub:'호남선 승차장 · 와인셀라',y0:-.1,y1:4.66,priority:19,shop:false});
  const [wx,wz]=P(145.5,29.8);
  K.spawn({name:'호남선 와인셀라 연결통로',aliases:['하우스 오브 신세계 와인셀라 입구'],floor:'1F',
    mapDestination:true,x:wx,y:0,z:wz,yaw:R+Math.PI+.27});
  lsign('HOUSE OF SHINSEGAE',151.395,wineT,3.95,5.36,.53,'N',{...text,font:'Georgia,serif'});
  lsign('W I N E   C E L L A R',151.394,wineT,3.52,2.3,.16,'N',text);
  way(150.85,26.35,3.04,3.72,'N','←  하우스 오브 신세계');
  K.detail({name:'와인셀라 · 오크 벽장과 황동 조명',floor:'1F',y0:0,y1:ceiling,poly:RECT(148,25.85,172.3,38)},()=>{
    for(const side of [-1,1]){
      const jamb=wineT+side*3.25;
      trim(151.52,jamb,.58,.086,0,3.4,gold);
      trim(151.38,jamb+side*.65,.14,.09,1.17,1.3,lamp);
      const edge=wineT+side*4.73;
      for(let i=0;i<6;i++){
        const s=153.5+i*3.1,base=height(s)+.32;
        trim(s,edge-side*.12,3.02,.44,0,base,oak);
        trim(s,edge-side*.14,3.02,.49,base+1.93,ceiling-base-1.94,oak);
        trim(s,edge-side*.016,3.04,.12,base,1.94,0x30221d);
        for(const ds of [-1.46,0,1.46])
          trim(s+ds,edge-side*.15,.075,.47,base,1.94,oak);
        // Alternating recessed bottle bays and softly backlit stone insets.
        if((i+(side>0?1:0))%2){
          trim(s,edge-side*.2,2.78,.14,base+.04,1.86,stone);
          for(const d of [-1,1])trim(s+d*.84,edge-side*.34,.105,.11,base+.55,.91,lamp);
          continue;
        }
        for(let row=0;row<4;row++){
          const y=base+.48*row;
          trim(s,edge-side*.19,2.92,.42,y,.043,gold);
          trim(s,edge-side*.32,2.86,.045,y+.447,.023,lamp);
          for(let j=0;j<14;j++){
            const x=s+(j-6.5)*.2, t=edge-side*.23;
            const glass=[0x253c33,0x3b2625,0x59532f][(Math.floor(j/4)+row+i)%3];
            const c=(dy,r,h,mat)=>lcyl(x,t,y+.043+dy,r,h,mat,{solid:false,seg:7});
            c(0,.055,.238,glass);c(.237,.038,.038,glass);c(.27,.021,.087,glass);
            c(.32,.023,.05,j%3===0?0x922f39:gold);
            trim(x,t-side*.054,.071,.012,y+.105,.112,j%5?0xeee0bd:0xd49869);
          }
        }
      }
      trim(161.82,wineT+side*3.35,20.4,.085,ceiling-.11,.06,lamp);
      for(const dy of [.16,.97])entryTube([start,edge-side*.65,dy],[end,edge-side*.65,houseLevel+dy],.034,gold);
      for(let j=0;j<7;j++){
        const s=start+(end-start)*j/6;
        trim(s,edge-side*.65,.036,.036,height(s),.98,gold);
      }
    }
    for(let s=152;s<172;s+=2.46){
      trim(s,wineT,.12,8.2,ceiling-.08,.075,bronze);
      for(const dt of [-1.65,1.65])lcyl(s,wineT+dt,ceiling-.12,.075,.055,lamp,{solid:false});
    }
    for(let s=152.5;s<170;s+=2.85){
      trim(s,26.96,.085,.085,0,ceiling,gold);
      trim(s+1.395,26.98,2.63,.04,.32,2.5,oak);
      trim(s+1.395,26.91,.095,.12,1.24,.89,lamp);
    }
    for(const y of [.24,2.92,3.23,4.12])trim(161.8,26.97,19.96,.055,y,.035,gold);
    lsign('W I N E    C E L L A R',160.9,26.91,3.67,4.3,.35,'W',text);
    lsign('호남선 터미널',151.84,wineT,3.79,3.1,.42,'S',text);
    for(const dt of [-1.45,1.45])trim(172,wineT+dt,.11,.13,houseLevel+1,.98,lamp);
  });

  // The shops below are visible through Gate 1, never over the arcade wall.
  lwall(172.14,-24.8,172.14,17.82,lower,ceiling,{mat:stone,mat2:'ccFamBuffBrick',thick:.2});
  lwall(162.54,17.1,170.8,17.1,0,ceiling,{mat:'ccFamBuffBrick'});
  lwall(162.54,10.22,162.54,17.1,0,ceiling,{mat:oak});
  lwall(158.56,16.91,162.54,16.91,0,ceiling,{mat:oak});
  trim(160.56,13.52,4.02,6.8,3.995,ceiling-4,oak);
  lzone(165,2,172,16.98,{name:'오락실',floor:'1F',sub:'호남선 · 파미에 1게이트 옆',y0:0,y1:4.6,priority:20,shop:false});
  const [ax,az]=P(158,6.7);
  K.spawn({name:'호남선 오락실',aliases:['오락실','아웃백 올라가는 길'],floor:'1F',
    mapDestination:true,x:ax,y:0,z:az,yaw:R+Math.PI});
  const charcoal=0x242634;
  lwall(165,1.92,172.14,1.92,0,ceiling,{mat:charcoal});
  lwall(165,1.92,165,17,0,ceiling,{mat:charcoal,openings:[{at:4.75,w:3.3,y0:0,y1:3.18},
    {at:1.85,w:2.08,y0:.34,y1:3.06},{at:7.84,w:2.33,y0:.34,y1:3.06}]});
  for(const t of [3.77,9.76])lwall(165,t-1.23,165,t+1.23,.34,3.06,{mat:'glass',thick:.028});
  // The coffee shop backs onto a short recess; carry its wall up to the arcade.
  lwall(162.55,10.22,165,10.22,0,ceiling,{mat:dark});
  trim(164.82,6.67,.26,9.56,3.21,.96,0x191e2c);
  lsign('ARCADE',164.67,6.67,3.75,3.4,.58,'N',{...text,fg:'#ffda92',bold:true});
  for(const t of [3.89,9.45])lsign('오락실',164.67,t,3.75,1.05,.32,'N',{...text,fg:'#c2f5ff'});
  K.hpoly(0x313448,RECT(165,2,172,17),.016,true);
  trim(168.5,9.5,7,15,3.49,.07,0x242433);
  // Stair rises away from the concourse. The elevator can still be reached
  // around the north side and Gate 2 around the south side.
  const mid=165.5, half=1.52, foot=-2.25, landing=-11.55;
  hole(['f2'],RECT(mid-half,landing,mid+half,foot));
  K.stairs(...P(mid,foot),...P(mid,landing),{w:half*2,ya:0,yb:upper,mat:stone,nosing:bronze,railMat:bronze});
  for(const side of [-1,1]){
    const s=mid+side*half;
    rail(s,foot,s,landing,upper);
    lwall(s,foot,s,landing,0,upper-.31,{mat:stone,thick:.09});
    entryTube([s-side*.095,foot,.91],[s-side*.095,landing,upper+.91],.055,bronze);
  }
  rail(mid-half,foot,mid+half,foot,upper);
  lwall(mid-half,landing,mid+half,landing,0,upper-.31,{mat:stone});
  K.coveredLightWell?.(RECT(mid-half,landing,mid+half,foot),0,8.6);
  lzone(163.9,-12,167.1,-1.76,{name:'아웃백스테이크하우스 연결 계단',floor:'1F',sub:'중2층 식당가 · 호남선 하차장',y0:0,y1:5.08,priority:18,shop:false});
  way(156.3,4.64,3.36,5.54,'N','오락실 ↑    아웃백 중2층 ↗');
  way(165.5,-1.85,3.24,3.88,'E','↑  중2층  아웃백 스테이크하우스');
  way(169.5,-1.85,3.24,3.75,'E','호남선 하차장  ↑');
  way(165.5,-12.12,7.48,3.6,'E','←  아웃백  ·  중층 식당가','호남선 대합실  ↓');
  way(179.6,-14.49,7.68,2.9,'N','아웃백  ↑','호남선 대합실  ↑');
  way(192.78,-14.49,7.47,3.2,'N','아웃백  →');
  way(187.1,-14.49,7.53,3.2,'N','아웃백  ↑','호남선 대합실  ↑');
  way(160,18.86,3.45,3.12,'N','파미에 1게이트  ↑','호남선 승차장 ↑');
  K.detail({name:'호남선 · 하차장 쪽 통로',floor:'1F',y0:0,y1:ceiling,poly:RECT(151,-24.6,172,18.3)},()=>{
    for(let i=0;i<4;i++)lightBay(153.2+i*3.16,5.77,2.72,5.4,ceiling,2,3);
    for(let i=0;i<3;i++)lightBay(154+i*3.16,-.26,2.72,3.4,ceiling,2,2);
    for(let i=0;i<6;i++)lightBay(169.69,-1.12-i*3.95,3.7,3.41,ceiling,3,3);
    for(let i=0;i<7;i++){
      const t=-22.6+i*3.58;
      trim(171.99,t,.15,3.45,.12,1.24,oak);
      trim(171.91,t,.14,3.5,1.36,.065,bronze);
      trim(171.99,t,.32,.34,0,ceiling,stone);
      trim(171.76,t,.18,.15,2.28,.54,lamp);
    }
    for(let s=159.4;s<169.6;s+=1.96){
      trim(s,17.22,.145,.2,0,ceiling,stone);
      trim(s+.72,17.25,.095,.12,1.16,.83,lamp);
    }
    for(const h of [.12,2.82,3.24])trim(164.23,17.21,11.06,.14,h,.055,bronze);
    for(let t=-22.6;t<17.4;t+=3.4){
      trim(172.31,t,.15,.23,lower,ceiling-lower,stone);
      trim(172.42,t,.12,.12,1.04,.59,lamp);
    }
    trim(172.26,-3.59,.065,40.6,lower+.06,.88,oak);
    trim(172.31,-3.59,.09,40.6,lower+.94,.053,bronze);
  });
  K.detail({name:'호남선 · 중층 식당가',floor:'1M',y0:upper,y1:top,poly:RECT(163,-27,193,-1)},()=>{
    for(let i=0;i<7;i++)lightBay(165.5+i*3.58,-14.52,2.94,2.56,top,2,2);
    for(let i=0;i<3;i++)lightBay(165.5,-3.8-3.2*i,2.54,2.64,top,2,2);
    // The upper end of the stair looks directly onto a tall brick return.
    for(let i=0;i<8;i++){
      const s=156.3+1.54*i;
      trim(s,-1.51,1.51,.06,upper+.06,.86,oak);
      trim(s,-1.55,1.53,.055,upper+.92,.042,gold);
      if(i%3===0)trim(s,-1.58,.09,.11,upper+1.63,.73,lamp);
    }
    // Wrap the blind backs of the nail and hair shops. The doors face
    // the railing on the far side, so only directions on this side.
    for(const t of [-10.85,-6.16]){
      trim(181.27,t,.07,4.44,upper,top-upper,oak);
      for(let i=-4;i<=4;i++)trim(181.212,t+i*.476,.06,.041,upper+.1,3.44,bronze);
      trim(181.16,t,.07,2.74,upper+1.04,1.16,dark);
      trim(181.115,t,.026,2.66,upper+2.15,.026,lamp);
      lsign(t < -9?'아웃백   ·   딤딤섬   →':'←   하프커피   ·   아카데미',181.10,t,upper+1.63,2.22,.28,'N',text);
    }
    trim(183.05,-12.98,3.55,.062,upper,top-upper,oak);
    for(let i=0;i<7;i++)trim(181.49+i*.516,-13.03,.053,.074,upper+.06,3.47,bronze);
    for(const h of [.26,1.19,3.18])trim(183.05,-13.045,3.55,.035,upper+h,.04,gold);
    for(let i=0;i<9;i++){
      const s=178.69+i*.86;
      trim(s,-16.01,.12,.09,upper,top-upper,oak);
      if(i%4===0)trim(s,-15.94,.15,.085,upper+1.58,.64,lamp);
    }
    trim(182.32,-16.01,7.85,.09,upper,.16,bronze);
    trim(182.32,-16.01,7.85,.095,upper+.99,.041,gold);
  });
  K.detail({name:'오락실 · 조이스틱과 경품 기계',floor:'1F',y0:0,y1:4.68,poly:RECT(164,1.9,172.3,17.1)},
    ()=>arcade(K,{P,trim,lbox,lcyl,lsign,entryTube}));
  return door;
}

function arcade(K,{P,trim,lbox,lcyl,lsign,entryTube}) {
  const ink=0x151725,shell=0x28314c;
  const neon=color=>({tex:'emit',color});
  const colors=[0xff6061,0x59e5ff,0xffbd39,0xac85ff,0x7bffbf];
  for(const [s,h] of [[164.67,3.23],[164.67,4.16],[166.6,3.41],[169.6,3.41],[171.52,3.41]])
    trim(s,6.65,.042,9.44,h,.04,neon(h===3.23?0x58ffff:0xff786a));
  for(const t of [2.52,4.93,8.39,10.91]){
    trim(164.88,t,.11,.1,.04,3.15,ink);
    trim(164.8,t,.05,.035,.15,2.94,neon(0x7ceeff));
  }
  const knob=(s,t,y,r,mat)=>{
    const [x,z]=P(s,t);
    K.dome({x,z,y,rx:r,ry:r,rz:r,mat,hemi:false,seg:7,rings:4});
  };
  const button=(s,t,y,r,h,mat)=>lcyl(s,t,y,r,h,mat,{seg:8,solid:false});
  for(let i=0;i<7;i++){
    const s=171.29,t=2.98+1.02*i,color=colors[i%5];
    lbox(s,t,.78,.94,.015,1.92,shell);
    trim(s-.395,t,.06,.8,.96,.76,ink);
    trim(s-.43,t,.018,.69,1.05,.54,neon(0x234966));
    // Original pixel skyline with a different score, ship and target per screen.
    for(let j=0;j<9;j++){
      const h=.04+((j+2)*(i+2)%5)*.028;
      trim(s-.446,t+(j-4)*.074,.018,.066,1.05,h,0x202637);
    }
    for(let j=0;j<4;j++)trim(s-.448,t-.23+j*.15,.016,.045,1.25+(i+j)%3*.082,.035,neon(colors[(j+i)%5]));
    trim(s-.448,t+(i-3)*.06,.018,.12,1.22,.026,neon(0xf4ec87));
    trim(s-.43,t,.22,.86,1.74,.21,neon(color));
    lsign(['ORBIT','DASH','RUSH'][i%3],s-.55,t,1.85,.64,.14,'N',{bg:null,fg:'#14162c',pxPerM:158});
    for(const d of [-.44,.44])trim(s-.424,t+d,.04,.023,.1,1.62,neon(color));
    trim(s-.52,t,.36,.83,.77,.14,ink);
    trim(s-.53,t,.36,.83,.89,.022,color);
    button(s-.55,t+.18,.91,.014,.098,0xb3afb8);
    knob(s-.55,t+.18,1.016,.047,0xf04747);
    for(let j=0;j<4;j++)button(s-.57+(j%2)*.075,t-.12-(j>>1)*.105,.91,.026,.02,colors[j]);
    trim(s-.4,t,.045,.23,.35,.28,ink);
    trim(s-.43,t,.02,.09,.55,.022,neon(0xff9949));
    button(s-1.1,t,.015,.175,.44,ink);
    button(s-1.1,t,.45,.22,.09,color);
  }
  for(let i=0;i<5;i++){
    const s=171.24,t=10.28+i*1.32,c=colors[i];
    lbox(s,t,1.06,1.24,.016,.81,0xccc8c0);
    trim(s,t,1.08,1.23,2.05,.24,c);
    trim(s,t,.99,1.12,2.02,.03,neon(0xfff7ec));
    trim(s+.49,t,.06,1.17,.81,1.25,shell);
    trim(s-.518,t,.016,1.01,.81,1.24,'glass');
    for(const dt of [-.56,.56]){
      trim(s,t+dt,1.04,.063,.82,1.27,ink);
      trim(s-.536,t+dt,.039,.035,.04,2.23,neon(c));
    }
    for(let j=0;j<14;j++)knob(s+(j%3-1)*.24,t-.42+.21*(j%5),.93+.024*(j%4),.122,colors[(i+j)%5]);
    const a=t+.25*Math.cos(i*2.14);
    trim(s,a,.025,.025,1.54,.51,ink);
    for(const side of [-1,1]){
      entryTube([s,a,1.58],[s,a+side*.13,1.45],.028,0xaca8ae);
      entryTube([s,a+side*.13,1.45],[s,a+side*.07,1.36],.025,0xaca8ae);
    }
    trim(s-.59,t,.29,.94,.73,.085,ink);
    button(s-.62,t-.26,.815,.046,.027,neon(c));
    trim(s-.55,t+.12,.045,.41,.12,.22,ink);
  }
}

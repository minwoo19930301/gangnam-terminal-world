// Jewellery concourse. The contact coordinates, GLB product rows and their
// detail ranges are retained in lebon.js. This is the furniture and the
// staff on either side of each case.
const loose={solid:false},ash=0x62625f,ivory=0xe9e3d4,bronze=0x987748;
const white=0xf5f0e5,black=0x242525,silver={color:0xc2beb5,gloss:.51};
const light={tex:'emit',color:0xffedc6};
const wood=[0x8e5431,0x986844,0x77432f,0x946447,0x734029,0xa97649];
const staff=[0x51555d,0x44414b,0xa07a59,0x665558,0x363335,0x4d5c6b,0xe7dacf];
const seated=new Set([0,5,12,15,17,23,30,34,38,48,57]);
const attended=new Set([0,1,4,5,7,8,9,12,14,15,16,17,19,21,22,23,24,27,29,30,32,34,35,36,38,41,43,45,48,49,52,54,56,57]);
const guest=[2,4,8,10,13,16,20,24,26,28,31,32,35,39,42,46,51,54,58];
const cloth=[0x82614f,0x4c616b,0x88585e,0xdfcdab,0x5c6155,0x676168];
export const boothWood=i=>({tex:'wood',color:wood[(i*17+Math.floor(i/7))%wood.length],gloss:.26});
export function chairDistance(i,side){
  return seated.has(i)&&(side>0)===(i%2===0)?1.038:.841;
}

function person(L,u,v,h,options){
  const [x,z]=L.P(u,v);
  L.K.person(x,h,z,options);
}

export function caseFinish(L,b,i,cu,cv,ns,vs,wide,trim){
  const {sign,F}=L,face=b.face,angle=F[face],m=boothWood(i);
  const point=(a,d)=>[cu+vs*a+ns*d,cv-ns*a+vs*d];
  // Every case is an actual solid cabinet. Joints separate drawer fronts,
  // plinth, glass shelf and the raised lightbox, without moving the display.
  trim(0,.391,.036,wide-.022,.047,.059,0x492f27);
  for(const y of [.273,.442,.61])trim(0,.394,y,wide-.057,.014,.009,0x67402e);
  for(let t=1;t<3;t++){
    const x=wide*(t/3-.5);
    trim(x,.395,.109,.013,.014,.588,0x724127);
    trim(x,.412,.522,.081,.026,.046,bronze);
  }
  trim(0,.407,.685,wide+.015,.042,.063,m);
  trim(0,.433,.708,wide-.022,.009,.011,silver);
  for(const side of [-1,1]){
    trim(side*(wide/2-.024),.005,.768,.052,.803,.035,bronze);
    trim(side*(wide/2-.018),.015,1.156,.036,.812,.019,silver);
    trim(side*(wide/2-.026),-.328,2.663,.041,.051,.336,bronze);
    trim(side*(wide/2-.045),-1.849,.175,.055,.132,2.449,m);
  }
  trim(0,-1.823,.307,wide-.109,.137,.674,m);
  trim(0,-1.794,.924,wide-.036,.171,.079,0x4b3123);
  trim(0,-1.864,2.191,wide+.031,.277,.103,bronze);
  trim(0,-1.774,2.174,wide-.036,.075,.017,light);
  trim(0,-1.974,.002,wide,.247,.256,0x462e26);
  trim(0,.255,2.622,wide+.118,.347,.361,white);
  trim(0,.402,2.612,wide+.139,.091,.033,bronze);
  trim(0,.412,2.968,wide+.122,.077,.041,i%3===2?black:bronze);
  for(const s of [-1,1])trim(s*(wide/2-.187),.266,3.005,.023,.023,.372,ash);
  // Beam tracks have a continuous route up to the ceiling. Pendants
  // come down to the tops of the original round case lights.
  trim(0,.265,3.347,wide+.118,.112,.084,ash);
  trim(0,.04,3.378,.068,.632,.055,ash);
  trim(0,0,3.152,.035,.035,.263,bronze);
  trim(0,.258,3.426,.036,.036,1.804,silver);
  const k=(i%2?1:-1)*(wide/2-.262);
  if(attended.has(i)){
    // Receipt printer, lidded packaging and small velvet tray at the end.
    trim(k,-.174,1.186,.319,.348,.06,black);
    trim(k,-.228,1.243,.285,.171,.157,ash);
    trim(k,-.213,1.391,.284,.174,.023,black);
    trim(k,-.203,1.412,.186,.095,.014,ivory);
    trim(k,-.099,1.262,.193,.042,.079,0xa4c7bc);
    trim(-k,-.144,1.179,.362,.236,.027,0x332c31);
    for(const z of [-.251,-.043])trim(-k,z,1.203,.366,.014,.019,0x9e3535);
    trim(-k,-.166,1.205,.127,.116,.049,i%2?0x726270:0x814239);
    trim(-k,-.166,1.254,.133,.12,.017,bronze);
  }else if(i%3){
    for(let j=0;j<2;j++){
      const a=k+j*(k>0?-.221:.221);
      trim(a,-.153,1.18,.193,.183,.057,i%2?0x404961:0xa47562);
      trim(a,-.153,1.237,.197,.186,.024,0xb9966c);
      trim(a,-.153,1.26,.022,.187,.008,ivory);
    }
  }
  if(b.num===21||i%9===0){
    trim(0,-1.626,1.907,wide+.081,.073,.535,black);
    const [x,z]=point(0,-1.559);
    sign('오늘의 금 시세',x,z,2.283,wide*.837,.186,face,{fg:'#f9b754'});
    sign('순금 · 상담 문의',x,z,2.062,wide*.717,.114,face,{fg:'#fc8784'});
  }
  if(attended.has(i)){
    const a=(i%2?-.188:.207)*Math.min(wide*.71,1.287);
    const [x,z]=point(a,-1.123);
    person(L,x,z,.012,{outfit:i%4?'suit':'shirt',h:1.581+(i*17%8)*.024,
      shirt:staff[(i*11)%staff.length],pants:i%3?0x383231:0x535b5e,rotY:angle+.174*Math.sin(i*3.456)});
  }
  if(seated.has(i)){
    const side=i%2?-1:1,z=chairDistance(i,side);
    const [x,v]=point(side*.43,z+.019);
    person(L,x,v,.389,{sit:true,outfit:i%3?'knit':'shirt',shirt:cloth[i%6],pants:0x3f454c,
      rotY:angle+Math.PI+side*.129,h:1.611+(i%6)*.023});
  }
  if(guest.includes(i)){
    const side=i%2?-1:1;
    const [x,z]=point(side*(wide*.321),1.739+.096*Math.cos(i*16));
    person(L,x,z,.012,{browse:true,h:1.61+((i*37)%11)*.018,rotY:angle+Math.PI+side*.186});
  }
}

// Layer the jacket over the pleated skirt. A shaped cuff wraps each
// sleeve and the crossed collar is stitched onto the front of the jacket.
function hanbok(L,v,tint,upper,offset){
  const {K,at,beam,box,cyl}=L;
  const center=.599,lining=0xeee6cc,ribbon=offset<1.3?0x814e44:0x76353f;
  const profile=[[.292,.348,.507],[.319,.352,.501],[.362,.347,.496],[.519,.303,.463],
    [.914,.191,.307],[1.173,.157,.218],[1.229,.165,.207],[1.299,.137,.199],
    [1.403,.136,.218],[1.476,.119,.197],[1.526,.092,.09]];
  const N=48;
  function point(j,k){
    const [h,a,b]=profile[j],angle=k*2*Math.PI/N;
    const weight=Math.max(0,1-j*.136),fold=Math.sin(k*1.8326+offset+j*.049);
    const r=1+.063*weight*fold;
    return [center+a*Math.cos(angle)*r,v+b*Math.sin(angle)*r,h+weight*.005*Math.sin(k)];
  }
  function surface(m,row){
    const [[x,y,z],[x1,y1,z1],[x2,y2,z2]]=row.map(a=>at(...a));
    const nx=(y1-y)*(z2-z)-(z1-z)*(y2-y),ny=(z1-z)*(x2-x)-(x1-x)*(z2-z),nz=(x1-x)*(y2-y)-(y1-y)*(x2-x);
    const length=Math.hypot(nx,ny,nz)||1;
    K.quad(m,row.map(a=>at(...a)),[nx/length,ny/length,nz/length]);
  }
  for(let k=0;k<N;k++)for(let j=0;j<profile.length-1;j++){
    const color=j===1?lining:j===5?ribbon:j>5?upper:tint;
    surface(color,[point(j,k),point(j+1,k),point(j+1,k+1),point(j,k+1)]);
  }
  // Display form with a carved wooden neck and an ivory cap.
  cyl(center,v,1.463,.078,.142,0xae916d,{...loose,seg:16});
  cyl(center,v,1.603,.083,.022,lining,{...loose,seg:16});
  for(const side of [-1,1]){
    const sleeve=(j,k)=>{
      const [off,h,a,b]=[[.121,1.386,.095,.092],[.259,1.331,.081,.101],[.352,1.161,.093,.113],
        [.422,1.011,.099,.119],[.439,.981,.104,.121],[.453,.947,.103,.12]][j];
      const t=2*Math.PI*k/12;
      return [center+.061+j*.009+a*Math.cos(t),v+side*(off+.78*b*Math.sin(t)),h+.69*b*Math.sin(t)];
    };
    for(let k=0;k<12;k++)for(let j=0;j<5;j++){
      const q=[sleeve(j,k),sleeve(j+1,k),sleeve(j+1,k+1),sleeve(j,k+1)];
      surface(j===3?ribbon:j===4?lining:upper,side>0?q.reverse():q);
    }
    beam([center+.061,v+side*.068,1.533],[center+.122,v+side*.059,1.442],.034,lining);
    beam([center+.122,v+side*.059,1.442],[center+.152,v-side*.076,1.294],.034,lining);
  }
  for(const s of [-1,1]){
    beam([center+.155,v-.058,1.322],[center+.214,v+s*.064,1.198],.049,ribbon);
    beam([center+.214,v+s*.064,1.223],[center+.224,v+.104*s,s>0?.949:1.002],.043,ribbon);
  }
  // A knot and small gold tassel are held by the jacket tie.
  box(center+.178,v-.062,1.293,.057,.048,.056,bronze,loose);
  beam([center+.218,v-.079,1.32],[center+.231,v-.087,1.098],.012,bronze);
  for(let i=-2;i<=2;i++)beam([center+.231,v-.087,1.098],[center+.241,v-.087+i*.017,.997],.011,bronze);
}

export function marketTrim(L){
  const {box,U,sign,beam}=L;
  // Lobby directory, distinct from the narrow one between the lift doors.
  // Mount it along the entrance return, clear of the first shop counter.
  const guideU=U+2.658,guideV=2.258;
  box(guideU,guideV,.01,.138,1.881,2.842,0x704931);
  box(guideU-.082,guideV,.206,.072,1.822,2.591,bronze,loose);
  box(guideU-.118,guideV,.47,.053,1.747,2.261,ivory,loose);
  box(guideU-.139,guideV,2.739,.146,1.79,.033,light,loose);
  sign('르본시티',guideU-.154,guideV,2.486,1.431,.331,'W',{fg:'#715731'});
  sign(['층별 안내','8층   사무실','7층   학원 · 한의원 · 사무실','6층   조화 · 프리저브드플라워',
    '5층   조화 · 생화 · 화환','4층   생화 · 소재 · 바구니','3층   생화 · 소재 · 바구니',
    '2층   헬릭스동물메디컬센터','1층   강남귀금속타운 · 공주방','B1    토다이 영업 종료'],
    guideU-.16,guideV,1.407,1.612,1.776,'W',{fg:'#2d4152',bg:'#e4e3d9',padding:.03});
  // The formalwear display now fits on the west return. The earlier
  // solid table intersected the existing pair of jewellery cases at v=34.
  const z=30.851;
  box(.557,z,0,1.008,4.124,.289,0x57372f);
  box(.193,z,.284,.093,4.124,2.834,0x473b36,loose);
  box(.594,z,2.489,1.078,4.178,.392,0x543a35,loose);
  box(.891,z,2.458,.291,4.079,.041,light,loose);
  box(.593,z,.284,1.037,4.113,2.211,'glass',loose);
  sign('공주방   ·   한복',1.151,z,2.684,3.436,.286,'E',{fg:'#f4d5a7'});
  hanbok(L,z-1.216,0x654459,0xcac0a6,1.287);
  hanbok(L,z,0x914340,0xe7d79f,1.867);
  hanbok(L,z+1.212,0x425f79,0xe2b5a6,2.459);
  for(const side of [-1,1]){
    box(1.04,z+side*2.021,.26,.066,.097,2.24,bronze,loose);
    box(1.042,z+side*.595,.264,.037,.032,2.225,bronze,loose);
  }
  // Set the service window in the gap beyond case 50 instead of behind
  // its rear panel. No new trading point or official unit number.
  const u=33.091;
  box(u,34.535,.017,2.256,.553,1.041,0x6f5644);
  box(u,34.534,1.059,2.311,.699,.095,ivory,loose);
  box(u,34.722,1.155,2.34,.041,1.38,'glass',loose);
  box(u,34.621,2.521,2.358,.277,.479,black,loose);
  sign('상가관리실',u,34.44,2.768,1.764,.271,'N',{fg:'#efdfc2'});
  for(const s of [-1,1]){
    box(u+s*1.122,34.624,.011,.066,.113,2.533,bronze,loose);
    box(u+s*1.133,36.138,.017,.071,2.955,2.943,ash);
  }
  box(u,36.144,2.981,2.382,3.153,.081,ivory,loose);
  box(u,35.671,2.932,1.454,.304,.056,light,loose);
  person(L,u+.273,35.44,.012,{outfit:'shirt',shirt:0xb0b9ba,pants:0x3f4a52,rotY:L.R+3.247});
  box(u-.499,34.443,1.158,.407,.289,.084,0x3b3735,loose);
  box(u-.5,34.528,1.249,.417,.081,.287,0x4c5353,loose);

  // Notice frame, ticket slot, files and a small visitor counter.
  box(u,34.145,.118,2.102,.043,.109,ash,loose);
  box(u,34.145,.932,2.076,.047,.061,bronze,loose);
  for(let k=-5;k<=5;k++)box(u+k*.189,34.153,.229,.027,.04,.688,0x926f53,loose);
  box(u+.513,34.137,.496,.92,.046,.273,0x483b34,loose);
  sign('안내 · 문의',u+.513,34.1,.636,.787,.14,'N',{fg:'#f5dfc7'});
  for(let k=0;k<3;k++){
    box(u+.486,34.486,1.158+k*.024,.399,.27,.023,k%2?0x8ea392:ivory,loose);
  }
  box(u+.791,34.467,1.166,.126,.173,.179,bronze,loose);
  for(let k=-1;k<=1;k++)box(u+.792+k*.043,34.469,1.33,.02,.024,.135-k*.031,ash,loose);
  box(u,37.323,.119,2.163,.286,2.553,0x7c6653,loose);
  for(let j=0;j<3;j++){
    const h=.705+j*.476;
    box(u,37.102,h,2.173,.471,.041,bronze,loose);
    for(let k=0;k<14;k++){
      const a=u-.942+k*.142;
      box(a,37.063,h+.038,.124,.319,.313+.046*Math.sin(j+k),staff[(j+k)%7],loose);
      box(a,36.898,h+.219,.081,.017,.053,ivory,loose);
    }
  }
  // Step the barrel into the two side aisles. The central inlay and cove
  // already trace the photographed main floor in lebon.js.
  for(const side of [-1,1]){
    const x=U+side*3.051;
    box(x,17,3.828,.179,31.996,.116,bronze,loose);
    box(x,17,3.964,.143,32.018,.086,white,loose);
    box(x,17,3.791,.133,31.998,.045,light,loose);
    for(let k=0;k<10;k++)box(x+side*.446,2.613+3.136*k,3.71,.068,.054,1.501,silver,loose);
    box(U+side*2.204,17.284,.004,.044,32.36,.012,bronze,loose);
  }
  const cream='lb-ceiling-grid';
  for(const [x,w,z,d]of [[10.001,19.572,19.16,37.912],[36.232,19.31,11.481,22.571],
    [30.52,7.718,30.417,14.79]]){
    box(x,z,5.023,w,d,.084,cream,loose);
  }
  for(const u of [7.892,16.221,30.637,39.567]){
    const end=u>34?22.492:35.349;
    box(u,(end+4)*.5,4.806,.178,end-4,.099,ash,loose);
    for(let v=5.467;v<end-.859;v+=3.581){
      box(u,v,4.782,.153,2.736,.029,light,loose);
      box(u+.659,v,5.018,.047,2.563,.039,silver,loose);
    }
    for(let v=9;v<end-.863;v+=7.162){
      box(u-.723,v,4.977,.528,.493,.071,silver,loose);
      for(let j=0;j<6;j++)box(u-.723,v-.183+j*.071,4.967,.427,.041,.018,ash,loose);
    }
  }
  // Wood-framed curl gate. Keep the photographed aisle opening.
  for(const s of [-1,1]){
    box(18+s*1.317,6.8,.081,.131,.142,2.794,0x654636,loose);
    box(18+s*1.313,6.8,.059,.173,.197,.172,bronze,loose);
    beam([18+s*.883,6.8,.406],[18+s*.883,6.8,2.68],.035,black);
    for(const h of [.411,1.026,2.005,2.634])beam([18+s*.899,6.8,h],[18+s*1.244,6.8,h],.039,black);
  }
  box(18,6.8,2.744,2.792,.18,.232,0x6c4b3b,loose);
  box(18,6.8,2.932,2.874,.195,.071,bronze,loose);
  // Structural supports for the main suspended aisle header.
  box(U,6.631,2.825,5.168,.099,.762,0xf5eedc,loose);
  box(U,6.621,2.795,5.214,.127,.059,bronze,loose);
  for(const s of [-1,1])box(U+s*1.988,6.637,3.564,.044,.046,.927,bronze,loose);
  sign('나가는 곳 ↑',U,.351,3.333,2.671,.362,'S',{bg:'#365142',fg:'#fff9e2'});
  sign('후문 →',45.815,17.8,2.831,2.274,.328,'W',{bg:'#365142',fg:'#fff9e2'});
}

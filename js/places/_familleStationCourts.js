// The numbered businesses on this side of an earlier projected floor
// plan already have working interiors in the east wing. Keep a single
// instance of each shop. The waiting areas here are an interpretation,
// without tenant names, storefront signs, prompts or map destinations.
import {bayFrame,bronze,gold,brushed,blackened,walnut,opal,contact,leafSpray,
  finishes,galleryGlazing,brickArch,cafeCup} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';

const pi=Math.PI,signs=[-1,1],stone=0xddd1b8,brick='ccFamBuffBrick',ash=0xb9a282;
const dark={color:0x383936,gloss:.34},green={color:0x35544e,gloss:.35};
const bark={tex:'wood',color:0x6c4732,scale:[1.62,1.16]},rust=0x97513c;
const planting=0x59513b,light={tex:'emit',color:0xfff4dc};
const profile=[[.718,0],[.818,.114],[.963,.682],[1,.864],[.944,1],[.856,1]];

function courtPlan(K,{R,P,RECT,rod}){
  const place=(s,t,y=0,a=0)=>bayFrame(K,...P(s,t),y,R+a);
  const detail=(name,bounds,fn)=>K.detail({poly:RECT(...bounds),name,floor:'1F',y0:0,y1:6.22},fn);
  const tile=(a,b,c,d,h=.018,mat=stone)=>{
    K.hpoly(mat,RECT(a,b,c,d),h,true,[],R);
  };
  const person=(f,x,z,shirt,turn=0,sit=true)=>{
    const p=f.at(x,z);
    K.person(p.x,.028,p.z,{sit,rotY:p.rotY+turn,shirt,pants:0x3d4149});
  };
  return {K,P,R,RECT,rod,place,detail,tile,person,glass:galleryGlazing(K),...finishes(K)};
}

function flowerPot(k,f,x,z,size=1,finish=stone,tall=false){
  const r=.352*size,h=.562*size;
  contact(k.K,f,x,z,r*3.192,r*3.416,.041);
  f.disk(x,z,.031,r*.829,h*.888,finish,14,true);
  vessel(k.K,f,x,z,.031,r,h,profile,finish,18);
  f.disk(x,z,h*.882,.997*r,.026,bronze,18);
  f.disk(x,z,h+.01,r*.902,.018,planting,16);
  if(tall){
    const point=f.xyz(x-.072,z+.047,h+size*1.254);
    k.rod(f.xyz(x,z,h),point,.079*size,bark);
    for(let j=0;j<4;j++){
      const end=[x+.381*Math.sin(2.4*j)*size,z+.28*Math.cos(2.4*j)*size,
        h+(1.117+.184*j)*size];
      k.rod(f.xyz(x,z,h+size*.846),f.xyz(...end),.034*size,bark);
      leafSpray(k.K,f,k.rod,...end,.881*size);
    }
  }else leafSpray(k.K,f,k.rod,x,z,h+.019,size);
}

function waiting(k,f,w,occupant=0){
  const {box}=f;
  contact(k.K,f,0,.063,w+.41,1.107,.033);
  for(const m of signs){
    const x=m*(w/2-.147);
    box(x,.047,.067,.075,.402,.339,dark);
    box(x,.047,.033,.146,.481,.061,bronze);
    box(x,-.117,.404,.042,.048,.272,dark);
    box(x,.014,.64,.056,.427,.051,bronze);
    k.rod(f.xyz(x,-.142,.341),f.xyz(x,-.264,.868),.049,green);
  }
  box(0,.031,.329,w-.116,.327,.096,green,true);
  for(let j=-2;j<=2;j++)box(0,.035+.106*j,.406,w,.096,.061,walnut,true);
  for(let j=0;j<4;j++)box(0,-.175-j*.019,.531+j*.094,w-.034,.062,.08,walnut);
  if(occupant){
    const x=w<1.4?0:.262;
    k.person(f,x,.034,occupant);
    if(w>1.56){
      box(-.329,.047,.471,.312,.156,.393,0xb78b52);
      box(-.329,.047,.474,.32,.159,.045,0xa27549);
      for(const x of [-.379,-.269])box(x,.051,.862,.021,.022,.078,bronze);
      box(-.324,.051,.93,.137,.022,.024,bronze);
    }
  }
}

function wallLantern(f,u,h=2.29){
  const {box}=f;
  box(u,.083,h-.103,.197,.097,.401,green);
  box(u,.203,h+.137,.062,.241,.074,bronze);
  box(u,.312,h-.201,.202,.19,.438,opal);
  for(const j of signs){
    box(u,.306,h+j*.223,.267,.262,.052,bronze);
    box(u+j*.107,.411,h-.213,.02,.024,.453,dark);
  }
}

// Coarse and narrow glazed leaves set back from the entrance to the
// upper stair. These are partitions, not a second outdoor doorway.
function screen(k,f,w,h,colour=green){
  const {box}=f;
  const n=Math.max(2,Math.round(w/.651)),dx=w/n;
  box(0,0,.056,w,.142,.509,brick,true);
  box(0,0,.488,w+.058,.181,.142,ash);
  box(0,0,.609,w,.07,h-.615,k.glass,true);
  box(0,0,h-.099,w+.073,.171,.148,colour);
  box(0,0,h-.164,w+.056,.123,.044,gold);
  for(let i=0;i<=n;i++)box(i*dx-w*.5,0,.576,i===0||i===n?.122:.046,.119,h-.582,colour);
  for(const y of [.687,1.818,h-.623])box(0,0,y,w,.117,.047,colour);
  for(const m of signs)wallLantern(f,m*(w/2-.291),h-.527);
}

function coffer(k,f,w,d,h,n,m){
  const {box}=f,dx=w/n,dz=d/m;
  box(0,0,h,w,d,.137,stone);
  for(const j of signs){
    box(0,j*(d/2-.071),h-.109,w,.174,.136,bronze);
    box(j*(w/2-.071),0,h-.109,.174,d,.136,bronze);
  }
  for(let i=1;i<n;i++)box(i*dx-w/2,0,h-.084,.058,d,.093,bronze);
  for(let j=1;j<m;j++)box(0,j*dz-d/2,h-.092,w,.066,.106,bronze);
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
    const x=(i+.5)*dx-w/2,z=(j+.5)*dz-d/2;
    box(x,z,h-.021,dx-.142,dz-.135,.031,(i+j)%4===1?0xe7d7bd:light);
    box(x,z,h-.091,dx-.143,.029,.055,ash);
    box(x,z,h-.077,.029,dz-.147,.047,ash);
  }
}

function circularRib(k,f,r,h,depth,w,paint,n=32){
  const p=(i,v,y)=>f.xyz(v*Math.cos(i*2*pi/n),v*Math.sin(i*2*pi/n),y);
  for(let i=0;i<n;i++){
    const a=(i+.5)*2*pi/n-f.at(0).rotY;
    for(const m of signs){
      const radius=r+m*w*.5,y=h+depth*(m+1)*.5;
      const side=[Math.cos(a)*m,0,Math.sin(a)*m];
      k.K.quad(paint,[p(i,radius,h),p(i+1,radius,h),p(i+1,radius,h+depth),p(i,radius,h+depth)],side);
      k.K.quad(paint,[p(i,r+w*.5,y),p(i+1,r+w*.5,y),p(i+1,r-w*.5,y),p(i,r-w*.5,y)],[0,m,0]);
    }
  }
}

function readingIsle(k,s,t){
  const f=k.place(s,t);
  f.disk(0,0,.026,3.782,.013,{tex:'wood',color:0xba9468,scale:[2.81,2.81]},40);
  for(const r of [3.568,3.722])circularRib(k,f,r,.04,.011,.041,bronze,40);
  f.disk(0,0,.049,.97,.093,bronze,20);
  f.disk(0,0,.128,.931,.498,k.reeds,20,true);
  f.disk(0,0,.612,.987,.091,k.limestone,20);
  f.disk(0,0,.691,.881,.027,planting,20);
  for(let i=0;i<12;i++){
    const a=i*pi/6;
    leafSpray(k.K,f,k.rod,.649*Math.cos(a),.649*Math.sin(a),.721,.471+.07*(i%2));
    if(i%3===0){
      const x=1.372*Math.sin(a),z=1.372*Math.cos(a);
      waiting(k,k.place(s+z,t+x,.018,a),1.56,[0x6a6a56,0,0x835953,0][i/3]);
    }
  }
  for(let j=0;j<5;j++){
    const a=j*2.399,u=.393*Math.sin(a),v=.352*Math.cos(a),y=1.513+.321*j;
    k.rod(f.xyz(0,0,.704),f.xyz(u,v,y),.071,bark);
    leafSpray(k.K,f,k.rod,u,v,y,.916);
  }
  const radii=[1.131,1.728,2.483,3.279];
  for(const [i,r] of radii.entries()){
    const y=5.474-i*.257;
    circularRib(k,f,r,y,.203,.132,dark);
    circularRib(k,f,r,y+.033,.045,.145,gold);
    circularRib(k,f,r,y-.023,.047,.101,opal);
  }
  for(let j=0;j<16;j++){
    const a=j*pi/8,x=Math.cos(a),z=Math.sin(a);
    k.rod(f.xyz(x*3.21,z*3.21,4.812),f.xyz(x*1.143,z*1.143,5.575),.052,bronze);
    if(j%2===0)k.rod(f.xyz(x*3.256,z*3.256,4.836),f.xyz(x*3.256,z*3.256,6.113),.029,bronze);
  }
}


function westernCourt(k){
  // An open seating island replaces the old deep store left of Gate 6.
  // Leave a clear line across the front of the western landing.
  const f=k.place(181.695,-78.51);
  readingIsle(k,181.695,-78.51);
  for(const s of [175.47,187.461]){
    const m=s<180?1:-1;
    const bay=k.place(s,-77.914,0,m<0?pi:0);
    screen(k,bay,6.834,3.37);
    if(m>0){
      for(const x of [-1.986,.266])waiting(k,k.place(s+.51,-77.914+x),1.934,x<0?0x9e7552:0);
      flowerPot(k,bay,2.564,.622,1.084,ash,true);
    }else{
      for(const x of [-2.041,.729])waiting(k,k.place(s-.518,-77.914-x,0,pi),1.983);
      flowerPot(k,bay,2.471,.536,.89,green);
    }
    bay.box(0,0,3.474,7.219,.476,.18,stone);
    bay.box(0,.04,3.632,7.272,.543,.076,bronze);
    for(let i=-1;i<=1;i++){
      const x=i*3.376;
      bay.box(x,0,3.709,.217,.312,2.427,brick);
      bay.box(x,.031,5.667,.317,.471,.421,ash);
      if(i!==0){
        bay.box(x,.01,.037,.237,.249,3.438,brick,true);
        bay.box(x,.01,.041,.266,.304,.376,dark);
      }
    }
  }
  for(const m of signs){
    const n=m<0?.969:1.152;
    for(const s of [177.147,186.062])flowerPot(k,k.place(s,-78.511+5.141*m),0,0,n,0x725741,true);
  }
  // Clocks and luminaires at the end are attached to heavy transverse
  // members. Nothing projects onto the upper parking surface.
  for(const m of signs){
    const u=m*4.504;
    f.box(u,0,5.547,.317,12.16,.579,0xe0cfb2);
    f.box(u,0,5.492,.398,11.939,.104,bronze);
    f.box(u,0,5.381,.162,11.74,.131,opal);
    for(let i=-2;i<=2;i++){
      const z=i*2.372;
      f.disk(u,z,5.081,.026,.331,blackened,10);
      f.disk(u,z,4.864,.36,.246,green,16);
      f.disk(u,z,4.836,.31,.043,opal,16);
    }
  }
}

function westernWing(k){
  // Two independently grazed wall bays leave a continuous east-west
  // route behind the Thai room. The outdoor stair between them stays open.
  for(const [t,m] of [[-68.518,1],[-49.618,-1]]){
    const q=k.place(197.718,t);
    const side=m===1?-1:1;
    const width=m===1?3.12:3.88;
    coffer(k,q,width+.644,10.114,4.432,3,7);
    const z0=m===1?-4.407:-4.514;
    brickArch(k.K,k.place(197.718+z0,t),{
      span:width-.33,spring:2.566,crown:3.971,top:4.319,depth:.436,
      rim:.174,pier:.248,brick:'ccFamBrick',ashlar:true
    });
    for(const a of signs){
      const x=a*(width/2+.013);
      q.box(x,0,4.271,.295,9.963,.341,brick);
      for(const z of [0,4.444]){
        q.box(x,z,.031,.237,.356,4.285,brick,true);
        q.box(x,z,.042,.282,.405,.307,dark);
        q.box(x,z,3.862,.292,.428,.412,ash);
        q.box(x,z,3.991,.311,.447,.073,bronze);
      }
    }
    const edge=k.place(199.949,t+side*width/2,0,-side*pi/2);
    screen(k,edge,3.998,2.935);
    const back=k.place(200.414,t+side*(width/2-.486),0,-side*pi/2);
    waiting(k,back,2.139,m===1?0x5e6665:0);
    flowerPot(k,edge,-1.532*side,.554,.717,0x685549);
    // Opposite side of the wide portal, planted edge instead of a door.
    const pot=k.place(195.604,t-side*(width/2-.47));
    flowerPot(k,pot,0,0,.801,green,true);
  }
  const f=k.place(197.193,-61.449);
  const back=k.place(197.097,-63.433);
  for(const m of signs){
    const bay=k.place(197.116,-63.381+m*1.239);
    bay.box(0,.02,.024,2.46,.193,3.462,brick,true);
    bay.box(0,.127,.079,2.454,.057,.191,green);
    bay.box(0,.134,3.164,2.448,.073,.182,ash);
    bay.box(0,.139,1.078,1.69,.049,1.795,bronze);
    bay.box(0,.173,1.129,1.586,.047,1.686,stone);
    for(let j=0;j<7;j++){
      const x=(j-3)*.189,h=.546+.648*Math.sin(j*1.813)**2;
      bay.box(x,.211,1.31,.138,.031,h,j%2?green:rust);
      bay.box(x,.207,1.372+h,.123,.026,.069,gold);
    }
    wallLantern(bay,-1.028);
    waiting(k,k.place(197.685,-63.381+m*1.234),1.802,m>0?0x415657:0);
  }
  back.box(0,.008,3.433,5.019,.312,2.596,brick);
  back.box(0,.085,3.419,5.244,.528,.136,stone);
  back.box(0,.145,3.362,5.266,.478,.062,bronze);
  for(const x of [-2.396,0,2.396])back.box(x,.162,3.534,.135,.107,2.475,ash);
  for(let i=0;i<3;i++)flowerPot(k,f,2.553+i*1.082,.39,.852+i*.117,ash,i===1);
  coffer(k,k.place(199.53,-61.59),8.427,4.453,5.389,5,3);
  coffer(k,k.place(198.88,-44.565),5.414,6.791,5.383,4,4);
  for(const m of signs){
    const g=k.place(198.834,-44.539+2.765*m,0,-m*pi/2);
    screen(k,g,5.417,3.186);
    waiting(k,k.place(198.834,-44.539+2.203*m,0,-m*pi/2),2.344);
    flowerPot(k,g,1.946,.521,.793,ash,true);
  }
}

function eastTower(k,s,t,dir){
  const f=k.place(s,t,0,dir),{box}=f;
  const width=3.701;
  box(0,0,.023,width,.317,.301,0x827562,true);
  box(0,0,.296,width,.153,3.31,brick,true);
  for(const m of signs){
    box(m*1.467,.025,.031,.412,.354,4.287,brick,true);
    box(m*1.467,.04,3.105,.513,.478,.155,stone);
    wallLantern(f,m*1.459,2.026);
  }
  box(0,.064,3.438,width+.357,.393,.123,stone);
  box(0,.052,3.568,width+.46,.429,.046,bronze);
  box(0,.086,.814,2.278,.157,2.319,green);
  for(let i=-4;i<=4;i++){
    const x=i*.227;
    box(x,.154,.962,.177,.056,2.015,k.reeds);
    box(x,.203,1.226,.189,.041,.179,ash);
    box(x,.27,1.017,.012,.042,1.876,bronze);
  }
  box(0,.173,.708,2.352,.234,.114,ash);
  box(0,.193,.691,2.308,.223,.033,bronze);
}

function eastWing(k){
  // Keep T-10 and T2 open across both rooms. The old south wall of the
  // generic office crossed the route to the two outside staircases.
  const f=k.place(195.629,-19.744),{box}=f;
  coffer(k,k.place(197.472,-19.755),11.984,10.172,5.519,7,6);
  for(const m of signs){
    const x=4.728*m;
    const front=k.place(196.046,-19.74+x,0,-m*pi/2);
    screen(k,front,5.848,3.286);
    for(let i=0;i<2;i++){
      const u=-1.317+i*2.563;
      waiting(k,k.place(196.046+m*u,-19.74+4.196*m,0,-m*pi/2),2.16,m===1&&i===0?0x7a573d:0);
    }
    for(const n of signs){
      box(x+.048*m,3.354*n+.409,.029,.462,.484,5.472,brick,true);
      box(x+.048*m,3.354*n+.409,.037,.512,.533,.296,dark);
      box(x+.048*m,3.354*n+.409,4.607,.683,.693,.459,ash);
      box(x+.048*m,3.354*n+.409,4.546,.619,.618,.083,bronze);
    }
    box(x,0,3.312,.369,7.164,.214,stone);
    box(x,0,3.473,.418,7.313,.081,bronze);
    flowerPot(k,f,3.241*m,-2.201,.966,green,true);
  }
  for(const n of [-1,1])eastTower(k,201.955,-19.563+n*2.029,pi);
  const a=k.place(195.41,-4.391);
  // A free-standing double bench under a narrow glazed trellis. There
  // is no label here and no wall between its ends and either exit.
  coffer(k,a,3.681,7.241,3.729,3,6);
  for(const m of signs){
    for(const u of signs){
      a.box(m*1.667,u*3.411,.026,.119,.119,3.684,green,true);
      a.box(m*1.667,u*3.411,.026,.164,.164,.359,bronze);
      a.box(m*1.667,u*3.411,3.281,.211,.201,.419,bronze);
    }
    a.box(0,3.411*m,3.377,3.455,.136,.163,dark);
    a.box(m*1.667,0,3.581,.141,6.819,.127,green);
    flowerPot(k,a,0,m*2.794,.943,ash,true);
    for(let i=0;i<2;i++)waiting(k,k.place(194.316+i*2.169,-4.391+m*.319,0,m*pi/2),1.938,
      m<0&&i===1?0x916343:0);
  }
}

function corner(k){
  // A through passage parallel to the Tianjin shopfront, with a short
  // plant screen set back from the tactile route at Gate 2.
  const f=k.place(181.269,-25.482,0,-pi/2);
  const {box}=f;
  coffer(k,f,10.87,2.783,4.833,7,2);
  for(const x of [-4.798,-2.396,0,2.396,4.798]){
    box(x,0,.025,.201,.193,4.777,brick,true);
    box(x,0,.045,.254,.239,.381,green);
    box(x,0,4.123,.333,.297,.439,ash);
    wallLantern(f,x,2.336);
  }
  for(let i=0;i<4;i++){
    const x=-3.597+i*2.396;
    box(x,0,.022,2.192,.359,.432,k.reeds,true);
    box(x,0,.441,2.232,.432,.093,k.limestone);
    box(x,0,.518,2.094,.312,.043,planting);
    for(let j=-2;j<=2;j++)leafSpray(k.K,f,k.rod,x+j*.409,0,.564,.539);
    box(x,0,1.473,2.204,.064,2.141,k.glass,true);
    box(x,0,1.401,2.204,.128,.103,bronze);
    box(x,0,3.539,2.204,.109,.071,bronze);
    for(const m of [-1,0,1])box(x+.606*m,0,1.478,.049,.086,2.116,green);
    if(i%2)waiting(k,k.place(181.269+x,-25.982,0,-pi/2),1.848,i===1?0x4f6157:0);
  }
  box(0,0,3.611,9.769,.279,.211,brick);
  box(0,0,3.766,9.89,.359,.107,stone);
  box(0,0,3.818,9.926,.42,.075,bronze);
}

export function stationCourts(K,o){
  const k=courtPlan(K,o);
  k.detail('파미에 서측 · 목재 쉼터',[174.41,-85.173,187.967,-71.191],()=>westernCourt(k));
  k.detail('파미에 서측 · 벽돌 아치 옆 통로',[191.259,-70.591,203.014,-41.52],()=>westernWing(k));
  k.detail('파미에 중앙 · 유리 칸막이와 벤치',[191.321,-25.66,202.516,-2.09],()=>eastWing(k));
  k.detail('파미에 2게이트 · 식물 벽',[175.623,-27.371,186.877,-23.981],()=>corner(k));
}


// Admission hall, gallery and mezzanine. Keep the opposite counter,
// kiosks and arcades in the branch's original Blender entrance.
import {point as lobby,angle as lobbyAngle} from '../../assets/models/megabox-central/layout.js';
import {point as p,angle,apron,mezzanine as M,counterEnd,counterStart,door,halls,height,stairBack} from './shinsegae-cinema-plan.js';

const pi=Math.PI,black=0x292625,wood=0x734831,brass=0xb28f56,ivory=0xfbe5b9;
const lamp={tex:'emit',color:0xffde9d};
const rear=u=>counterStart[1]+(u-counterStart[0])/(counterEnd[0]-counterStart[0])*(counterEnd[1]-counterStart[1]);
const deck=[[19.84,18.45],[23.174,18.45],[23.174,22.762],[25.31,22.762],counterEnd,[19.84,rear(19.84)]];
function frame(K,F,point,rot){
  function box(a,b,y,w,d,h,mat,turn=0){
    const [x,z]=point(a,b);
    K.box({x,z,y:F+y,w,h,d,rotY:rot+turn,mat,solid:false});
  }
  function plaque(text,a,b,y,w,h,turn=0,fg='#f1d8a5',bg=null){
    const [x,z]=point(a,b);
    K.sign(text,{x,z,y:F+y,w,h,rotY:rot+turn,fg,bg,offset:.005,pxPerM:208});
  }
  function post(a,b,y,r,h,mat,n=12){
    const [x,z]=point(a,b);
    K.cyl({x,z,y:F+y,r,h,mat,seg:n,solid:false});
  }
  return {box,plaque,post};
}

function stair(K,F){
  const poly=deck.map(([x,z])=>p(x,z));
  K.slab(poly,F+M,{thick:.145,mat:'ssg-cinema-oak',under:0x393531,edge:0x8a6740});
  K.zone({name:'메가박스 센트럴 · 라운지',sub:'더 부티크 · 중층',floor:'B1',poly,
    y0:F+M-.182,y1:F+height,priority:14});
  K.stairs(...p(24.02,18.8),...p(24.02,22.762),{w:1.584,ya:F+.017,yb:F+M,
    railMat:brass,mat:'ssg-cinema-oak',nosing:0x382d24});
  // Close the soffit and riser underside. A clear standing-height route
  // remains from the ticket lobby to the five rooms below the landing.
  for(const u of [23.226,24.814]){
    K.phys.addWall(...p(u,18.8),...p(u,22.762),F,F+M-.13,.036,'shinsegae');
  }
  // Continue the opaque timber up to the landing lip. The top is
  // just below the oak walking surface to avoid a coplanar edge.
  const rear=stairBack;
  K.wall(...p(rear.x,rear.z),...p(rear.end,rear.z),F,F+rear.top,{mat:wood,thick:.09});
  K.wall(...p(24.828,18.8),...p(25.26,18.8),F,F+1.098,{mat:black,thick:.067});
  // Full-height edge at the inclined side. A railing is required along
  // the entire top deck including the lounge seating facing the corridor.
  for(const i of [0,1,5]){
    K.phys.addWall(...poly[i],...poly[(i+1)%poly.length],F+M-.05,F+M+1.06,.041,'shinsegae');
  }
  K.phys.addWall(...p(24.811,22.762),...p(25.31,22.762),F+M-.05,F+M+1.06,.041,'shinsegae');
  // Counter and chairs occupy only the quiet side of the mezzanine.
  for(const [x,z,w,d]of [[20.53,20.225,.562,2.74],[20.931,24.977,1.52,2.104]]){
    K.phys.addPolyWalls([[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]].map(a=>p(...a)),
      F+M,F+M+1.03,.021,'shinsegae');
  }
}
function rail(K,F,a,b){
  const A=p(...a),B=p(...b),len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(len/.16);
  for(const [y,w,h,mat]of [[.02,.096,.058,black],[.88,.043,.049,brass],[.979,.083,.053,wood]]){
    K.wall(...A,...B,F+M+y,F+M+y+h,{thick:w,mat,solid:false});
  }
  const {box}=frame(K,F,p,angle);
  for(let j=0;j<=n;j++){
    const width=j%6===0?.037:.014;
    box(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n,M+.078,width,width,.909,j%6===0?brass:black);
  }
}
function loft(K,F){
  const {box,plaque,post}=frame(K,F,p,angle);
  for(const i of [0,1,5])rail(K,F,deck[i],deck[(i+1)%deck.length]);
  rail(K,F,[24.811,22.762],[25.31,22.762]);
  for(const x of [19.962,23.063]){
    for(const z of [18.564,22.608])box(x,z,.017,.123,.123,M-.117,0x5f4535);
  }
  // Narrow coffee service, fluted counter front and shelf lighting.
  box(20.53,20.225,M,.515,2.721,.843,wood);
  for(let j=0;j<26;j++)box(20.792,18.932+j*.103,M+.06,.035,.056,.775,0x976842);
  box(20.53,20.225,M+.843,.617,2.80,.056,0xb19d88);
  box(20.442,19.731,M+.9,.357,.707,.078,black);
  box(20.366,19.731,M+.976,.206,.68,.315,0x353432);
  box(20.479,19.731,M+1.242,.416,.71,.115,0x93724b);
  for(let n=0;n<3;n++){
    post(20.583,19.53+n*.205,M+1.151,.045,.1,black);
    post(20.583,19.53+n*.205,M+.98,.052,.078,ivory);
  }
  for(let n=0;n<9;n++){
    post(20.439+.116*(n%3),20.484+Math.floor(n/3)*.13,M+.903,.045,.091,0xe5d8c1);
    post(20.439+.116*(n%3),20.484+Math.floor(n/3)*.13,M+.992,.038,.004,0x96785a);
  }
  plaque('THE BOUTIQUE',20.827,20.251,M+.557,1.273,.151,pi/2);
  for(const z of [19.55,20.944]){
    post(20.582,z,M+1.731,.012,.36,brass);
    post(20.582,z,M+1.643,.118,.096,0x654331);
    post(20.582,z,M+1.618,.099,.025,lamp);
  }
  for(const side of [-1,1]){
    const z=24.975+.762*side;
    for(const a of [-1,1])for(const b of [-1,1])post(20.944+.231*a,z+b*.167,M,.026,.37,black);
    box(20.944,z,M+.355,.552,.509,.109,0x5b4640);
    box(20.944,z+side*.219,M+.462,.533,.076,.414,0x88613e);
    box(20.944,z+side*.159,M+.483,.488,.053,.331,0x75584d);
    for(const a of [-1,1])box(20.944+.251*a,z,M+.61,.054,.458,.044,0x8b6949);
    if(side===1){
      const [x,w]=p(20.944,z);
      K.person(x,F+M+.018,w,{sit:true,h:1.681,rotY:angle+pi+.093,outfit:'blouse'});
    }
  }
  post(20.944,24.975,M,.263,.031,black,18);
  post(20.944,24.975,M+.031,.052,.622,brass);
  post(20.944,24.975,M+.651,.339,.044,wood,24);
  post(20.944,24.975,M+.695,.332,.013,0xc1aa8e,24);
  post(20.862,25.13,M+.709,.089,.012,ivory);
  post(20.862,25.13,M+.72,.052,.075,ivory);
  post(20.862,25.13,M+.794,.043,.003,0x55301c);
  box(21.045,24.873,M+.709,.167,.217,.018,0x8c5c54,-.281);
  box(21.045,24.873,M+.727,.157,.208,.007,ivory,-.281);
  // Direction board reads from the admission side underneath the landing.
  box(24.236,22.815,1.099,1.826,.075,.936,wood);
  box(24.236,22.856,1.124,1.781,.021,.886,brass);
  box(24.236,22.876,1.142,1.744,.022,.847,black);
  plaque('←   상영관   101 – 105',24.236,22.894,1.495,1.521,.183);
  plaque('THE BOUTIQUE',24.236,22.894,1.799,1.111,.09);
  box(24.236,22.892,1.682,1.268,.011,.008,brass);
  for(const u of [23.468,25.004])for(const y of [1.202,1.921])
    box(u,22.896,y,.019,.013,.019,brass);
  box(24.333,18.757,2.468,1.673,.079,.291,black);
  for(const x of [23.764,24.874])post(x,18.757,2.749,.014,1.678,brass);
  plaque('↑   라운지     LOUNGE',24.332,18.711,2.616,1.488,.174,pi);
  // Brushed posts meet the tread centre and the generated upper rail.
  for(const x of [23.253,24.788])for(let i=0;i<=4;i++){
    const t=Math.round(13*i/4),fraction=(t+.5)/14;
    const z=18.8+fraction*3.962,foot=.017+(t+1)*(M-.017)/14;
    const top=.017+fraction*(M-.017)+.95;
    post(x,z,foot+.001,.049,.016,brass);
    post(x,z,foot+.017,.023,top-foot-.017,0x6b5f46);
    post(x,z,top-.054,.036,.044,brass);
  }
}
function corridor(K,F){
  const {box,plaque}=frame(K,F,p,angle);
  // Walnut fields and blue-black door leaves. Each room has unique
  // lettering derived from its chart, avoiding invented film listings.
  for(const h of halls){
    const {box,plaque}=frame(K,F,h.p,h.yaw);
    const [a,b]=h.aperture,span=h.w-b;
    box(b+span*.5,-.034,.021,span-.036,.066,4.364,wood);
    for(let i=0;i<Math.floor(span/.128);i++){
      const u=b+.083+i*.128;
      box(u,-.078,.026,.057,.027,4.328,i%3?0x91603d:0x815238);
    }
    for(const y of [.043,2.717,3.527]){
      box(b+span*.5,-.099,y,span-.08,.041,.057,brass);
    }
    for(const u of [a-.057,b+.057]){
      box(u,.007,.019,.111,.276,2.429,black);
      box(u,-.139,.024,.055,.022,2.423,brass);
    }
    box((a+b)/2,-.009,2.329,b-a+.22,.294,.112,black);
    box((a+b)/2,-.157,2.343,b-a+.216,.017,.045,brass);
    box(2.266,-.117,.657,.846,.071,1.476,0x282524);
    for(const y of [.672,2.086])box(2.266,-.158,y,.817,.017,.021,brass);
    plaque('BOUTIQUE',2.266,-.158,1.888,.629,.097,pi);
    plaque(String(h.number),2.266,-.158,1.487,.715,.397,pi);
    const total=h.layout.rows.reduce((n,row)=>n+row.seats.length,0);
    plaque(total+' 석',2.266,-.158,1.052,.387,.102,pi);
    for(let i=0;i<2;i++){
      const u=3.535+(span-2.343)*i;
      box(u,-.119,1.403,.189,.102,.546,black);
      box(u,-.195,1.435,.114,.057,.482,lamp);
      for(const offset of [-1,1]){
        box(u+.059*offset,-.216,1.412,.009,.026,.518,brass);
        box(u,-.199,1.662+offset*.246,.152,.067,.023,brass);
      }
    }
  }
  // Cornice, dado and vertical recesses on the opposite side of the
  // west passage. The corner remains unobstructed across both axes.
  for(const [u,z,len,turn]of [[.213,26.787,20.72,pi/2],[10.703,18.343,17.736,0]]){
    const distance=x=>[u+x*Math.cos(turn),z-x*Math.sin(turn)];
    for(const [y,h,mat]of [[.032,.139,black],[.264,1.067,0x483c33],[1.331,.042,brass],[3.604,.073,brass]]){
      box(u,z,y,len,.047,h,mat,turn);
    }
    for(let i=0;i<Math.floor(len/.781);i++){
      box(...distance(-len*.5+.431+.781*i),.255,.043,.078,1.057,0x846040,turn);
    }
  }
  for(const [u,z,len,turn]of [[.961,27.823,18.473,pi/2],[12.079,17.427,23.652,0]]){
    for(const side of [-1,1]){
      const a=u+.506*side*Math.sin(turn),b=z+.506*side*Math.cos(turn);
      box(a,b,3.653,len,.084,.791,black,turn);
      box(a,b,3.632,len,.048,.023,lamp,turn);
    }
    const n=Math.floor(len/.259);
    for(let i=0;i<n;i++){
      const x=-len*.5+.16+i*.259;
      box(u+x*Math.cos(turn),z-x*Math.sin(turn),3.829,.059,1.055,.106,0x624a38,turn);
    }
  }
  // Black glass notice, low walnut shoe shelves and a lit wall card
  // echo the self-entry return shown in a branch photograph.
  box(24.186,22.803,.079,1.811,.074,.838,black);
  for(let i=0;i<=4;i++){
    box(24.186,22.876,.115+i*.194,1.753,.137,.039,wood);
    box(24.186,22.946,.124+i*.194,1.753,.013,.023,brass);
  }
  for(const x of [23.344,23.757,24.18,24.616,25.013])box(x,22.868,.112,.036,.121,.776,black);
  box(20.882,18.367,2.393,1.942,.063,.304,black);
  for(const x of [20.191,21.546])box(x,18.367,2.69,.017,.027,1.724,brass);
  plaque('←  102 – 105    │    101  →',20.883,18.403,2.54,1.83,.201,0,'#f7e0ae');
  plaque('↑    102    103',.977,18.114,2.658,1.116,.196,pi,'#f7e0ae','#29241e');
  plaque('←   매표 로비     LOBBY',20.894,18.331,2.537,1.789,.211,pi);
  box(.975,18.155,2.498,1.146,.052,.298,black);
  for(const x of [.522,1.43])box(x,18.155,2.793,.015,.018,1.63,brass);
  for(const [x,z,turn]of [[.975,37.071,pi],[24.093,17.127,-pi/2]]){
    box(x,z,.027,1.205,.037,2.447,0x373534,turn);
    for(const u of [-.574,0,.574]){
      box(x+Math.cos(turn)*u,z-Math.sin(turn)*u,.033,.035,.065,2.441,0x252424,turn);
    }
    box(x,z,2.445,1.171,.057,.036,brass,turn);
    plaque('CENTRAL',x+Math.sin(turn)*.066,z+Math.cos(turn)*.066,1.717,.797,.161,turn);
    for(const u of [-.094,.094]){
      const a=x+Math.cos(turn)*u+.071*Math.sin(turn),b=z-Math.sin(turn)*u+.071*Math.cos(turn);
      box(a,b,.934,.024,.045,.279,brass,turn);
    }
  }
  for(const x of [6.372,13.824]){
    box(x,18.279,.974,1.173,.057,1.249,black);
    box(x,18.245,1.018,1.104,.022,1.153,brass);
    box(x,18.228,1.056,1.052,.032,1.084,ivory);
    plaque('관람 안내',x,18.204,1.904,.653,.166,pi,'#5d452c');
    plaque('상영 전 휴대전화를',x,18.204,1.621,.907,.098,pi,'#4d453d');
    plaque('진동으로 설정해 주세요',x,18.204,1.457,.922,.094,pi,'#4d453d');
    plaque('THE BOUTIQUE',x,18.204,1.207,.68,.07,pi,'#7e6144');
    box(x,18.206,2.212,1.187,.124,.037,brass);
    box(x,18.171,2.19,1.12,.042,.021,lamp);
  }
}
function returnDoor(K,F){
  const {box,plaque}=frame(K,F,lobby,lobbyAngle);
  const [a,b]=door,u=(a+b)/2;
  for(const x of [a-.042,b+.042])box(x,-4.917,.019,.078,.092,2.319,brass);
  box(u,-4.619,2.286,b-a+.153,.034,.331,black);
  plaque('↑   상영관 입장     101 – 105',u,-4.596,2.438,1.449,.13);
  for(const v of [-4.592,-5.071])box(u,v,2.283,b-a+.154,.019,.023,brass);
  for(const x of [a-.027,b+.051])box(x,-4.743,2.226,.047,.421,.093,black);
}

// Lowered ceiling in the admission vestibule is 2.2 m above the floor.
// A shallow tray, recessed strips and wall lights fit above the walk line.
function passage(K,F){
  const {box,plaque,post}=frame(K,F,p,angle);
  const g=frame(K,F,lobby,lobbyAngle);
  const end=M-.145;
  for(const x of [20.159,21.482,22.895]){
    box(x,22.218,end-.049,.103,7.324,.044,black);
    box(x,22.218,end-.057,.034,7.292,.011,lamp);
  }
  for(let i=0;i<45;i++){
    const z=18.521+i*.201;
    const right=Math.min(23.168,19.837+(rear(19.837)-z)/.909-.123);
    const left=19.907;
    if(right>left)box((left+right)*.5,z,end-.089,right-left,.034,.042,i%3?0x362d28:0x5b493c);
  }
  for(const x of [23.566,24.38]){
    post(x,23.344,end-.052,.118,.045,black,14);
    post(x,23.344,end-.056,.092,.008,lamp,14);
  }
  // The black wall on the 103 return has a walnut dado, recessed frames
  // and a series of short wall lamps. No framing crosses the door.
  box(19.685,22.958,.026,.071,9.157,.813,0x5b3f2d);
  for(const y of [.026,.768,2.092,2.316,4.19])box(19.752,22.962,y,.112,9.186,.058,brass);
  for(let i=0;i<11;i++){
    const z=18.814+i*.827;
    box(19.718,z,.089,.057,.753,.575,0x442f25);
    box(19.76,z,.126,.036,.693,.518,wood);
    if(i%4===1){
      box(19.767,z,1.011,.064,.178,.886,0x392e25);
      box(19.811,z,1.037,.042,.104,.817,brass);
      box(19.847,z,1.072,.033,.084,.754,lamp);
    }
  }
  brassFan(K,F,box);
  const z=21.438;
  box(19.751,z,.958,.119,1.436,.981,wood);
  box(19.818,z,.996,.023,1.373,.923,brass);
  box(19.836,z,1.021,.021,1.308,.877,black);
  plaque('상영관 자율입장 안내',19.855,z,1.704,1.116,.144,pi/2);
  plaque('영화명과 상영 시간을',19.855,z,1.473,.925,.09,pi/2,'#e8dfd0');
  plaque('한 번 더 확인해 주세요',19.855,z,1.318,.972,.088,pi/2,'#e8dfd0');
  plaque('THE BOUTIQUE',19.855,z,1.149,.682,.063,pi/2);
  // Close the stepped carriage in timber. The native stair still supplies
  // both tread surfaces and the continuous grip on either side.
  for(let i=0;i<14;i++){
    const z=18.8+(i+.5)*3.962/14,t=.017+(i+1)*(M-.017)/14;
    box(23.216,z,.023,.031,.282,t-.029,i%2?0x714930:0x795537);
    box(23.194,z,t-.064,.026,.279,.047,brass);
  }
  for(let i=0;i<9;i++)box(25.188,18.586+i*.656,.021,.098,.043,4.347,i%2?brass:wood);
  for(const z of [19.081,20.496,22.324]){
    box(25.111,z,2.511,.143,.116,.718,black);
    box(25.023,z,2.529,.047,.073,.658,lamp);
  }
  // The sloping wall behind the original ticket counter. The lower panel
  // below the mezzanine carries a second, reachable return direction.
  for(let j=0;j<38;j++){
    const x=-5.936+j*.244;
    g.box(x,-5.095,.02,.047,.061,2.131,j%4?wood:brass);
    if(x>-2.334)g.box(x,-5.095,M+.005,.051,.054,1.993,j%3?wood:brass);
  }
  g.box(2.473,-5.139,.93,1.261,.072,1.021,black);
  g.box(2.473,-5.186,.967,1.224,.021,.942,brass);
  g.box(2.473,-5.202,.996,1.185,.019,.879,0x38352f);
  g.plaque('매표 로비',2.473,-5.22,1.623,.773,.172,pi);
  g.plaque('←     LOBBY',2.473,-5.22,1.338,.797,.129,pi);
  g.plaque('B1',2.473,-5.22,1.112,.162,.107,pi);
  for(const x of [-.717,1.395,3.489]){
    g.box(x,-5.177,M+.357,.998,.115,1.452,brass);
    g.box(x,-5.243,M+.397,.923,.026,1.362,black);
    g.box(x,-5.267,M+.435,.855,.025,1.283,0x6f5841);
    for(let j=0;j<8;j++){
      const width=.791-j*.088;
      g.box(x,-5.292,M+.509+j*.107,width,.018,.033,j%2?brass:0xd2b785);
    }
    g.plaque('CENTRAL',x,-5.298,M+1.526,.709,.116,pi);
  }
  // Two upholstered places out of the principal traffic lane.
  for(const [z,tone]of [[25.172,0x715847],[26.248,0x6d5544]]){
    box(20.152,z,.033,.515,1.052,.312,wood);
    box(20.132,z,.343,.59,1.056,.122,tone);
    box(19.882,z,.46,.111,1.051,.439,tone);
    box(20.433,z,.363,.023,1.006,.022,brass);
  }
  const [x,w]=p(20.177,26.198);
  K.person(x,F+.023,w,{sit:true,rotY:angle+1.673,h:1.624,outfit:'knit'});
  // The upper cafe shelf sits over the counter, alongside the landing.
  box(19.931,20.071,M+.018,.068,2.726,1.791,0x45312a);
  for(let i=0;i<28;i++)box(19.971,18.78+i*.0956,M+.052,.013,.026,1.698,i%2?0x7c5340:0x855839);
  for(const z of [18.729,21.413]){
    box(20.043,z,M+.022,.317,.047,1.77,wood);
    box(20.204,z,M+.059,.017,.046,1.703,brass);
  }
  for(const y of [.16,.647,1.212,1.639]){
    box(20.038,20.071,M+y,.32,2.648,.063,wood);
    box(20.158,20.071,M+y-.029,.037,2.629,.031,y>.3?lamp:brass);
  }
  for(let j=0;j<16;j++){
    const x=j%2?20.047:20.113,z=18.926+Math.floor(j/2)*.314+.121*(j%2);
    const y=M+1.277,t=.142+j%3*.027;
    post(x,z,y,.05,t,j%3?0xc48946:0x765532);
    post(x,z,y+t,.044,.014,brass);
    post(x,z,y+t*.331,.051,.065,ivory);
    box(x+.052,z,y+t*.331+.023,.006,.026,.021,j%3?0xb6904d:0x453025);
  }
  // Pearl plates, a water urn and cups fill the clear part of the worktop.
  for(const z of [21.078,21.314])for(let j=0;j<5;j++){
    const x=20.626+.003*Math.sin(j);
    post(x,z,M+.902+j*.021,.105,.014,ivory,20);
    post(x,z,M+.916+j*.021,.092,.007,0xd8c4a3,20);
  }
  for(const [d,level,r,h,c]of [[0,.902,.106,.018,black],[0,.92,.058,.135,brass],
    [0,1.055,.117,.326,0x866247],[0,1.381,.126,.031,black],[.131,1.077,.016,.094,brass]])
    post(20.368+d,20.96,M+level,r,h,c,22);
  box(20.477,20.96,M+1.123,.058,.027,.027,brass);
  for(const z of [23.459,24.625,25.628,26.762])planter(K,F+M+.006,20.073,z,Math.round(z*574));
  planter(K,F+.023,20.014,24.167,126);
}
// Inferred decoration for the blank return between two sconces. Layer
// real folded metal ribs over a brushed inlay. No film stills are used.
function brassFan(K,F,box){
  const z=24.623;
  box(19.747,z,1.028,.082,2.206,.887,wood);
  box(19.791,z,1.045,.025,2.171,.852,brass);
  box(19.812,z,1.061,.019,2.139,.818,black);
  const inlay=K.texture('ssg-cinema-inlay',768,288,(g,w,h)=>{
    const rand=K.rand(452);
    const gradient=g.createLinearGradient(0,0,w,h*.486);
    for(const [offset,color] of [[0,'#493629'],[.224,'#9c7543'],[.459,'#4f392b'],[.72,'#956e41'],[1,'#4a3327']])
      gradient.addColorStop(offset,color);
    g.fillStyle=gradient;g.fillRect(0,0,w,h);
    g.save();g.translate(w/2,h);
    for(let i=0;i<7;i++){
      g.beginPath();g.arc(0,-8,.49*h+i*15,0,Math.PI*2);
      g.strokeStyle=i%2?'#e3b569':'#68462e';g.lineWidth=i%3?1.5:4;g.stroke();
    }
    for(let i=0;i<51;i++){
      g.rotate(Math.PI/51);
      g.beginPath();g.moveTo(0,17);g.lineTo(0,585);
      g.strokeStyle=i%2?'#d7aa63':'#64452c';g.lineWidth=i%5?1.5:4;g.stroke();
    }
    g.restore();
    for(let i=0;i<2471;i++){
      g.fillStyle=i%3?'rgba(36,16,5,.11)':'rgba(255,250,192,.12)';
      g.fillRect(rand()*w,rand()*h,rand()*45+2,.728);
    }
  });
  const vertex=(dz,y,x=19.825)=>{
    const [a,b]=p(x,z+dz);
    return [a,F+y,b];
  };
  const n=[Math.cos(angle),0,-Math.sin(angle)];
  K.quad(inlay,[vertex(1.031,1.083),vertex(-1.031,1.083),vertex(-1.031,1.854),vertex(1.031,1.854)],n);
  for(let j=-7;j<=7;j++){
    const a=j*.187,r=Math.min(.753/Math.cos(a),1.012/Math.abs(Math.sin(a)));
    const v=(radius,bias,x)=>vertex(radius*Math.sin(a+bias),1.083+radius*Math.cos(a+bias),x);
    const ridge=[v(.157,0,19.845),v(r,0,19.856)];
    for(const s of [-1,1]){
      const offset=s*.026;
      K.quad(s<0?0xc5995c:0x795333,[ridge[0],ridge[1],v(r,offset,19.827),v(.157,offset,19.827)],n);
    }
  }
  for(const dh of [1.073,1.859])box(19.839,z,dh,.055,2.084,.018,brass);
  for(const dz of [-1.049,1.049])box(19.839,z+dz,1.071,.055,.021,.811,brass);
}

function planter(K,y,u,v,seed){
  const rng=K.rand(seed);
  const [x,z]=p(u,v);
  const drum=(r,h,level,mat)=>K.cyl({x,y:y+level,z,r,h,mat,seg:14,solid:false});
  drum(.131,.062,0,0x775034);drum(.159,.233,.055,0x8b5d40);
  drum(.18,.045,.267,0xae7d54);drum(.163,.021,.299,0x382923);
  const greens=[0x42583b,0x577644,0x384d33,0x69854f];
  for(let i=0;i<22;i++){
    const a=i*2.389,len=.133+.169*rng(),tall=.14+.57*rng(),wide=.023+rng()*.047;
    const reach=Math.cos(a),depth=Math.sin(a);
    const pt=(k,rise,bend)=>[x+reach*len*k+depth*wide*bend,y+.311+tall*rise,z+depth*len*k-reach*wide*bend];
    const root=pt(0,0,0),mid=pt(.583,.743,0),tip=pt(1,.671+.369*rng(),0);
    const n=[reach,.251,depth],m=[-reach,-.251,-depth];
    for(const side of [-1,1]){
      const ab=pt(.457,.707,side);
      for(const tri of [[root,ab,mid],[mid,ab,tip]]){
        K.triangle(greens[(i+(side>0?2:1))%4],tri,n,[[0,0],[1,.5],[0,1]]);
        K.triangle(greens[i%4],tri,m,[[0,0],[1,.5],[0,1]]);
      }
    }
  }
}

export function concourse(K,F){
  stair(K,F);
  K.phys.addWall(...p(20.103,24.148),...p(20.103,26.731),F,F+.854,.308,'shinsegae');
  const poly=apron.map(a=>p(...a));
  K.detail({name:'메가박스 · 라운지와 입장로',floor:'B1',poly,y0:F,y1:F+height,
    sharedWith:'centralcity'},()=>K.withSharedShell('centralcity',()=>{
      loft(K,F);passage(K,F);corridor(K,F);returnDoor(K,F);
    }));
}

// The original sales drawing is 1450 px wide. Reuse the two OSM anchors
// and metres per pixel from the existing eastern arcade and revolving door.
// x grows along the shop row, y heads from the river toward Sinbanpo-ro.
// Unit boundaries were digitised on the 2023 drawing. It shows the planned
// divisions, not a guarantee about occupancy or current interior fit-out.
export const scale=.1122;
const span=Math.hypot(110.96,42.11);
const c=110.96/span,s=42.11/span;
export const rotation=Math.atan2(s,c);
export const plan=(x,y)=>[-522.44+scale*(c*(x-10)+s*(y-449)),
                           49.31+scale*(-s*(x-10)+c*(y-449))];
export const sheet=(x,z)=>[10+(c*(x+522.44)-s*(z-49.31))/scale,449+(s*(x+522.44)+c*(z-49.31))/scale];
export const rect=(x0,y0,x1,y1)=>[plan(x0,y0),plan(x1,y0),plan(x1,y1),plan(x0,y1)];
const plots=[];
function shop(id,a,b,front,back,title,type,turned=false){
  const w=(b-a)*scale,d=Math.abs(front-back)*scale;
  const m=(a+b)*.5,sign=back>front?-1:1;
  const angle=rotation+(turned?Math.PI/2:0)+(sign<0?Math.PI:0);
  const origin=turned?plan(front,m):plan(m,front);
  const U=Math.cos(angle),V=Math.sin(angle);
  const P=(u,v)=>[origin[0]+U*u-V*v,origin[1]-V*u-U*v];
  const poly=[P(-w/2,0),P(w/2,0),P(w/2,d),P(-w/2,d)];
  plots.push({id:'B'+id,a,b,front,back,w,d,m,angle,origin,P,poly,
    title,type,turned,original:type==='original'});
}
// Existing GLBs are the full base fittings in 101, 110 and 150. Documented
// larger tenants combine adjacent plots. The remaining units use their
// numbers and shallow displays, without made-up shop names or transactions.
shop('101',1019,1067,375,409,'빽다방','original');
shop('102',984,1019,375,449,'네일엔젤','nail');
shop('103',945,984,375,449,'에이프리시티','cafe');
shop('104',917,945,375,449);
shop('105',888,917,375,449,'원베일리 참좋은세탁소','laundry');
shop('106',858,888,375,449,'방배김밥','rolls');
shop('107',831,858,375,449,'레몬 2호점','beauty');
shop('108·109',773,831,375,449,'고피자','pizza');
shop('110',729,773,375,449,'본크라상','original');
shop('111',687,729,375,449);
shop('112–115',518,687,375,449,'준오헤어','salon');
shop('116',477,518,375,449,'몬안베띠','rice');
shop('117',436,477,375,449);
shop('118',391,436,375,449);
shop('119',350,391,375,449);
shop('120',320,350,350,319,'래미안원베일리 공인중개사사무소','office',true);
shop('121',388,435,350,194);
shop('122',435,477,350,282);
shop('123',477,519,350,282);
shop('124',519,560,350,282);
shop('125',560,603,350,282);
shop('126',603,659,350,282);
// Move 127's western edge to the retained 700 px return of the existing
// turn. This keeps the 1.46 m strip beside the original passage clear.
shop('127',700,718,350,297);
shop('128',746,773,350,297);
shop('129·130',773,858,350,318,'샐러링','salad');
shop('131',700,773,282,297);
shop('132',773,815,282,318);
shop('133',815,858,282,318,'슈퍼키친','deli');
shop('134',887,916,282,318);
shop('135·136',887,945,350,318,'도원베일리김밥','rolls');
shop('137',916,945,282,318);
shop('138·141',965,1028,282,318,'헤이즈밀베이커리','bakery');
shop('139',965,997,350,318);
shop('140',997,1028,350,318);
shop('142',997,1028,259,230);
shop('143',997,1028,202,230);
shop('144·145',202,259,965,997,'원베일리 그레이스 세탁','laundry',true);
shop('146',916,945,259,230);
shop('147',916,945,202,230);
shop('148',887,916,202,230);
shop('149',887,916,259,230);
shop('150',816,859,259,224,'베이크드뮬란','original');
shop('151',773,816,259,224,'레드바틀와인샵','wine');
shop('152',730,773,259,224);
shop('153',687,730,259,224);
shop('154',603,659,194,282);
shop('155',560,603,194,282);
shop('156',519,560,194,282);
shop('157',477,519,194,282);
shop('158',435,477,194,282);
shop('159',267,308,194,228);
shop('160A–162A',348,463,175,69,'더퍼스트 서래향','dining');
shop('162B',463,491,175,69);
shop('163',491,518,175,69,'김영희 아구찜·코다리냉면','korean');
shop('164A',518,547,175,69);
shop('164B',547,575,175,69);
shop('165',575,602,175,69);
shop('166A',602,632,175,69);
shop('166B',632,660,175,69);
shop('167',660,687,175,69);
shop('168',687,735,175,69,'도시곳간','deli');
shop('169',883,939,175,80);
shop('170',939,981,175,96);
shop('171',981,1017,175,69);
shop('172',1017,1052,175,69);
export const units=plots;

// Add only the previously absent white route on the plan. The old eastern
// floors, soffits, shop openings, revolving door and court stay intact.
export const passages=[
  [350,350,687,375], [350,318,388,350],
  [267,175,1028,194], [1028,175,1052,178], [350,194,388,228],
  [659,194,687,350], [858,194,887,258], [887,194,1028,202],
  [945,202,965,259], [945,282,965,350],
];

// These are the blank walls that sealed the previous three-store sample.
// Match only complete planar endpoints, elevation pair AND material. No
// engine-wide interception and no changes to stairs, shops or court walls.
const closedEdges=[
  [687,375,729,375],[773,375,1019,375],
  [687,350,858,350],[887,350,1028,350],[687,350,687,375],
  [700,282,858,282],[887,282,1028,282],
  [687,259,816,259],[887,259,1028,259],
  [858,282,858,350],[887,282,887,350],
  [1028,178,1028,259],[1028,282,1028,350],
  [700,282,700,350],[687,259,687,350],
  [1028,178,1052,178],[858,259,887,259],
];
export function withArcade(K,buildSquare){
  const floor=K.LEVELS.B1;
  const walls=closedEdges.map(([a,b,c,d])=>[...plan(a,b),...plan(c,d)]);
  const openKit=Object.create(K);
  openKit.wall=(x,z,xx,zz,y0,y1,o)=>{
    if(y0===floor&&y1===floor+3.4&&o?.mat===0xcac6bc&&o.thick===.12){
      const i=walls.findIndex(([a,b,c,d])=>Math.abs(x-a)+Math.abs(z-b)+Math.abs(xx-c)+Math.abs(zz-d)<.00001);
      if(i>=0){walls.splice(i,1);return;}
    }
    return K.wall(x,z,xx,zz,y0,y1,o);
  };
  buildSquare(openKit);
  if(walls.length)throw Error('원베일리 스퀘어 기존 복도 벽 경계 확인 필요 · '+walls.length);
}

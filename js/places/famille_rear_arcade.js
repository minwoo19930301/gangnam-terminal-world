import {rearDining} from './_familleRearDining.js';
import {buildRearRooms} from './_familleRearRooms.js';
import {crossing} from './_familleSubway.js';
import {backCourtKit,finishBackCourt} from './_familleBackCourt.js';
import {warakuShop} from '../../assets/models/waraku/room.js';
import {shopSign} from './famille_signs.js';
import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
import {relief} from '../banpo_relief.js';
import {familleY} from './famille_grade.js';

// The front of the station is on -v. Tie the restaurant street, the hall
// landings and the rear of Agra together without closing the stair well.
export function buildRearArcade(K,ctx){
  const {P,rect,B,wall,sign,R,tile}=ctx;
  const court=backCourtKit(K,ctx);
  const trim=0x393732,oak=0x815737,brass=0xc1a369,plaster=0xece1ce;
  function zone(name,poly,priority=17){
    K.zone({name,sub:'파미에스테이션',floor:'1F',poly,y0:0,y1:3.75,priority,streetAccess:false});
  }
  function floor(a,b,c,d,name='파미에스테이션'){
    const poly=rect(a,b,c,d);
    K.slab(poly,0,{mat:tile,thick:.14});
    zone(name,poly);
  }
  const ceiling=(a,b,c,d)=>K.slab(rect(a,b,c,d),3.87,{mat:plaster,under:0xeee9dc,thick:.17,walk:false});
  const board=(text,u,v,width,face='-v',bg='#294d42',y=3.04,h=.42)=>
    sign(text,u,v,y,width,h,face,{bg,fg:'#fff4db',pxPerM:126});
  function sale(name,u,v){
    const [x,z]=P(u,v);
    K.interact({x,z,y:0,shop:name,r:1.45,floor:'1F',label:name+' 직원에게 상품 문의'});
  }
  function sample(name,shape,u,v,y,angle=R+Math.PI){
    const [x,z]=P(u,v);
    displayGoods(K,{name,shape,angle,ground:relief(x,z),positions:[[x,y,z]]});
  }
  // One circuit from the JAJU vestibule, passing behind the escalators,
  // around the subway well and back out through a full gallery bay.
  zone('파미에스테이션',rect(-9,.52,4,3.37));
  floor(-9,3.37,-1,17.6);
  floor(-9,17.6,4,20);
  // The bend at the terminal end clears Central City's column at u=66.62.
  const end=67.05;
  floor(-9,20,end,23.72);
  floor(22,11.5,35.5,14.6);
  floor(22,14.6,24.6,20);
  floor(24.6,14.6,39.6,15.35);
  floor(24.6,18.05,39.6,20);
  floor(39.6,14.6,48.55,20);
  floor(48.55,11.5,53.85,20);
  floor(61.3,11.5,end,20);
  ceiling(-9,.52,-1,20);ceiling(-1,.52,4,3.8);ceiling(-1,17.6,4,20);
  ceiling(-9,20,end,23.72);
  ceiling(22,11.5,35.5,14.6);ceiling(22,14.6,53.85,20);ceiling(48.55,11.5,53.85,14.6);
  ceiling(61.3,11.5,end,20);
  // The outside pavement is above the retail floor. Seat the glazing on
  // a solid retaining wall just above the plaza tiles.
  const curb=-familleY+.13;
  wall(-9,.52,4,.52,0,curb,{mat:plaster,thick:.16});
  wall(-9,.52,4,.52,curb,3.74,{mat:court.glass,thick:.065});
  B(-2.5,.57,curb,13,.26,.07,trim);
  wall(-9,3.37,-4.4,3.37,0,3.74,{mat:plaster});
  wall(-1,3.37,4,3.37,0,3.74,{mat:plaster});
  wall(-9,3.37,-9,20,0,3.78);
  wall(-9,23.72,end,23.72,0,3.78,{openings:[
    {at:29,w:4.8,y0:0,y1:3.76},{at:44.1,w:22.2,y0:0,y1:3.76}]});
  wall(end,11.5,end,23.72,0,3.78);
  B(66.75,21.06,0,.6,.82,3.74,trim,true);
  for(const u of [53.85,61.3])wall(u,11.5,u,20,0,3.78);
  wall(48.55,11.5,48.55,20,0,3.78);
  // famille.js closes the two gallery storefronts, including the u=35.5 wall.
  // Two routes around the stairs. One leads directly to the platform
  // stairs, the other reaches the rear arcade over their deeper portion.
  wall(22,14.6,35.5,14.6,0,3.8,{openings:[
    {at:1.3,w:2.6,y0:0,y1:3.42},
    {at:(crossing[0]+crossing[1])/2-22,w:crossing[1]-crossing[0],y0:0,y1:3.42}]});
  for(let u=-9;u<4.1;u+=1.625)B(u,.56,curb,.065,.08,3.72-curb,trim);
  for(const y of [2.84,3.58])B(-2.5,.56,y,13,.09,.065,trim);
  // Eight risers from each recessed doorway to the street. The exterior
  // paving in streets.js terminates along the head of the north stair.
  const head=-11.56, sill=-9, half=1.35, stone={tex:'concrete',color:0xbebdb6};
  for(const v of [1.945,21.86]){
    K.groundHole(rect(head,v-half,sill,v+half));
    K.stairs(...P(sill,v),...P(head,v),{ya:0,yb:-familleY,w:2*half,
      mat:stone,nosing:0x625e56,railMat:'metal'});
    for(const side of [-1,1]){
      const edge=v+side*(half+.055);
      wall(head,edge,sill,edge,0,-familleY+.09,{mat:stone,thick:.11});
      B((head+sill)/2,edge,-familleY+.09,sill-head,.14,.06,trim);
    }
    B(sill+.36,v,.004,.30,2.4,.012,'famille-stair-dots');
  }
  wall(sill,20,sill,23.72,0,3.74,{mat:plaster,thick:.12,
    openings:[{at:1.86,w:2*half,y0:0,y1:2.83}]});
  finishBackCourt(court);
  // North branch. Each room keeps the map's original shopping point.
  // The glazed sides stop at measured-in-model doorway widths.
  for(const [lo,hi,name] of [[3.37,7.85,'화장실'],[7.85,12.65,'센트럴연세치과'],[12.65,20,'이마트24 파미에 1호점']]){
    wall(-9,hi,-4.4,hi,0,3.75,{mat:plaster});
    zone(name,rect(-9,lo,-4.4,hi),23);
  }
  const mart='이마트24 파미에 1호점';
  sale(mart,-5.95,16.325);
  sample(mart+' · 이프레쏘 핫 아메리카노','americano',-6.5,16.325,.998,R-Math.PI/2);
  floor(17.6,23.72,22.4,26.9);ceiling(17.6,23.72,22.4,26.9);
  for(const u of [17.6,22.4])wall(u,23.72,u,26.9,0,3.78,{mat:plaster});
  wall(17.6,26.9,22.4,26.9,0,3.78,{mat:oak});
  zone('M플라워샵',rect(17.6,23.72,22.4,26.9),23);
  sale('M플라워샵',20,24.82);
  sample('M플라워샵 · 프리저브드 플라워','bouquet',20,25.56,1);
  zone('미앤미의원',rect(39.6,14.6,48.55,20),21);
  wall(39.6,14.6,39.6,20,0,3.78,{mat:plaster});
  buildRearRooms(court);
  // New tenant frames stay behind the existing baked stone piers.
  const noodle='오장동 함흥냉면';
  for(const [u,text,bg] of [[25.2,'↖  지하철 7호선','#61712b'],[31.7,'청담미역  ·  크리스피프레시  ↗','#274c40'],
    [38.2,'와라쿠샤샤','#2a2928'],[44.7,noodle,'#572721'],[51.2,'↑  M플라워샵   ·   편의점   ·   화장실','#274c40'],
    [64.2,'↑  한우리  ·  마르르  ·  청담미역','#274c40']]){
    B(u,11.08,3.25,5.24,.15,.65,trim);
    if(text==='와라쿠샤샤'){
      // The cubby and wordmark now render on the actual shop. Use the
      // upper fascia for the louvred transom rather than a second sign.
      for(let j=-18;j<=18;j++)B(u+j*.133,10.986,3.329,.028,.083,.484,0x51473b);
      for(const h of [3.299,3.824])B(u,10.989,h,5.016,.092,.054,brass);
    }else if(text===noodle)shopSign(K,text,u,10.98,3.575,5.22,.64,'-v');
    else board(text,u,10.98,4.95,'-v',bg,3.57,.54);
  }
  // Blender authored the dining room looking down negative local Z. The
  // gallery now runs in the opposite direction. Rotate the assembly and
  // reverse its lateral coordinate together, so visibility tests, the
  // cabinet collider and the front table all remain in the same frame.
  // The public door is 9 cm off the centre of the model. Keep its
  // entrance in line with the existing service point and approach.
  const waraku=38.11;
  warakuShop(K,{P:(u,v)=>P(2*waraku-u,v),R:R+Math.PI},waraku,11.65);
  sale('와라쿠샤샤',38.14,12.3);
  for(const [a,b] of [[35.53,waraku-2.16],[waraku+2.16,40.88]])
    B((a+b)/2,11.61,0,b-a,.15,3.39,oak,true);
  B(waraku,11.7,2.86,4.38,.15,.51,trim);
  zone(noodle,rect(42,11.4,47.4,14.6),23);
  sale(noodle,44.7,12.69);
  sample(noodle+' · 회냉면','noodles',44.62,13.56,.995);
  // The kitchen fit-outs are loaded in room sections, on the same floor
  // as the physical entrances and the merchandise. Never cover these
  // aisles with a threshold collider or extend into the hotel approach.
  floor(24,23.72,46.2,29.35);
  ceiling(24,23.72,46.2,29.35);
  for(const u of [24,31.4,38.8,46.2])wall(u,23.72,u,29.35,0,3.76,{mat:plaster});
  for(const [u,name,dish,shape] of [
    [27.7,'크리스피프레시','연어 포케','salmonpoke'],
    [35.1,'청담미역','가자미 미역국','seaweedsoup'],
    [42.5,'마르르','마라탕','soup'],
  ]){
    zone(name,rect(u-3.7,23.72,u+3.7,29.35),23);
    wall(u-3.7,29.35,u+3.7,29.35,0,3.76,{mat:oak});
    sale(name,u,26.86);
    sample(name+' · '+dish,shape,u-.51,27.65,.995);
  }
  const beef='한우리',dining=rect(53.85,11.5,61.3,20);
  K.slab(dining,0,{mat:{tex:'wood',color:0x88674d},thick:.14});
  ceiling(53.85,11.5,61.3,20);
  zone(beef,dining,23);
  sale(beef,55.98,15.56);
  sample(beef+' · 등심 샤브샤브','hotpot',55.59,16.35,.995);
  sample(beef+' · 로스편채','beefroll',55.16,16.37,.995);
  rearDining(court);
}

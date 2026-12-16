import {warakuShop} from '../../assets/models/waraku/room.js';
import {shopSign} from './famille_signs.js';
import {crossing} from './_familleSubway.js';
import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
import {relief} from '../banpo_relief.js';
import {familleY} from './famille_grade.js';

// The front of the station is on -v. Tie the restaurant street, the hall
// landings and the rear of Agra together without closing the stair well.
export function buildRearArcade(K,{P,rect,B,wall,sign,cyl,dome,R,tile}){
  const trim=0x393732,oak=0x815737,brass=0xc1a369,plaster=0xece1ce;
  const lit={tex:'emit',color:0xffedcf},pane={tex:'glass',color:0xa4c5cb};
  function zone(name,poly,priority=17){
    K.zone({name,sub:'파미에스테이션',floor:'1F',poly,y0:0,y1:3.75,priority,streetAccess:false});
  }
  function floor(a,b,c,d,name='파미에스테이션'){
    const poly=rect(a,b,c,d);
    K.slab(poly,0,{mat:tile,thick:.14});
    zone(name,poly);
  }
  const ceiling=(a,b,c,d)=>K.slab(rect(a,b,c,d),3.87,{mat:plaster,under:'ceiling',thick:.17,walk:false});
  const board=(text,u,v,width,face='-v',bg='#294d42',y=3.04,h=.42)=>
    sign(text,u,v,y,width,h,face,{bg,fg:'#fff4db',pxPerM:126});
  function sale(name,u,v,sx,sv,angle){
    const [x,z]=P(u,v);
    K.interact({x,z,y:0,shop:name,r:1.45,floor:'1F',label:name+' 직원에게 상품 문의'});
    if(sx!=null){
      const [a,b]=P(sx,sv);
      K.person(a,0,b,{rotY:angle,shirt:0x45564e,pants:0x302d2a});
    }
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
  wall(-9,.52,4,.52,curb,3.74,{mat:pane,thick:.065});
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
  wall(35.5,11.5,35.5,14.6,0,3.84);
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
      for(const t of [.61,.98])cyl(sill+t*(head-sill),v+side*half,-familleY+.15,.03,.8+(1-t)*familleY,'metal');
    }
    B(sill+.36,v,.004,.30,2.4,.012,'famille-stair-dots');
    for(const s of [-1,1])B(-8.96,v+s*1.35,0,.13,.13,3.72,trim);
    B(-8.96,v,2.83,.18,3.12,.89,trim);
    board('나가는 곳  ↑',-8.83,v,1.95,'u','#2b423a',3.15);
    board('FAMILLE STATION',-9.09,v,2.54,'-u','#313935',3.15);
  }
  wall(sill,20,sill,23.72,0,3.74,{mat:plaster,thick:.12,
    openings:[{at:1.86,w:2*half,y0:0,y1:2.83}]});
  // Bronze portals and lighting repeat on both legs of the return.
  for(const [u,w,text] of [[7,4.65,'이마트24  ·  센트럴연세치과  ·  화장실'],[17.9,6.5,'←  편의점  ·  화장실   |   지하철 7호선  →']]){
    B(u,19.8,2.96,w,.23,.62,trim);
    board(text,u,19.66,w-.28,'-v','#29483e',3.25);
    board('↑  하우스 오브 신세계',u,20.15,3.42,'v','#3f3931',3.24);
    for(const s of [-1,1])B(u+s*(w/2-.05),19.89,0,.12,.32,3.1,brass);
  }
  B(22,16.7,3,.38,3.36,.48,trim);
  board('지하철 7호선  ↓',21.79,16.7,3.2,'-u','#64702b',3.22);
  board('편의점 · 화장실',4.16,18.84,1.94,'u');
  for(let u=-7.6;u<end;u+=3.05){
    B(u,21.87,3.62,.18,2.72,.07,lit);
    if(u<17.6||u>46.2)B(u,23.52,0,.095,.16,3.72,oak);
  }
  for(const v of [20.25,23.51]){
    B((end-9)/2,v,3.52,end+9,.14,.17,oak);
    B((end-9)/2,v,3.50,end+9,.075,.028,lit);
    B((end-9)/2,v,.012,end+9,.07,.009,brass);
  }
  for(const v of [5.12,8.27,11.42,14.57,17.72])B(-2.67,v,3.61,2.34,.18,.08,lit);
  for(const u of [51.2,64.2])for(const v of [12.17,15.32,18.47])B(u,v,3.61,3.5,.19,.08,lit);
  for(const u of [22.8,26.4,30,33.6,37.2,40.8,44.4,48])B(u,16.7,3.61,.21,2.28,.08,lit);
  for(const u of [-7,-4,-1,2])B(u,1.95,3.60,.16,2.07,.08,lit);
  for(const v of [18.95,21.94])B(.85,v,3.61,4.9,.13,.08,lit);
  // At each T-junction the far wall gives the next turn, visible before
  // the traveller clears the shopfront or the escalator.
  for(const [u,label,colour] of [[51.18,'←  지하철 7호선  ·  이마트24  ·  화장실','#2d5142'],
    [64.2,'←  한우리  ·  마르르  ·  청담미역  ·  크리스피프레시','#284f42'],
    [-1.5,'←  나가는 곳    |    하우스 오브 신세계  →','#35483c']]){
    B(u,23.49,2.15,4.9,.16,.71,trim);
    board(label,u,23.38,4.7,'-v',colour,2.5,.46);
  }
  for(const mid of [1.55,7.65,13.75,47.65,55,60.15]){
    B(mid,23.41,.12,2.45,.45,.33,oak);
    B(mid,23.33,.45,2.45,.48,.08,0x567364);
    B(mid,23.51,.53,2.45,.13,.48,0x567364);
  }
  // Recessed menu displays keep a continuous sight line down the arcade.
  for(const [u,name,dish,base] of [[4.55,'Agra','INDIAN CUISINE',0x334158],
    [10.65,'와필레','WAFFLE & COFFEE',0x65443b],[57.7,'이비티 피자','2F    E.B.T PIZZA',0x993429]]){
    B(u,23.49,.68,1.46,.16,2.16,trim);
    B(u,23.398,.74,1.34,.045,2.04,plaster);
    B(u,23.35,.8,1.24,.05,.4,base);
    sign(name,u,23.30,2.51,1.19,.26,'-v',{fg:'#34302c'});
    sign(dish,u,23.30,1.0,1.18,.18,'-v');
    if(name==='이비티 피자'){
      const corners=[[.54,1.25],[-.54,1.25],[-.54,2.33],[.54,2.33]];
      K.quad('famille-ebt-menu',corners.map(([du,h])=>{const[x,z]=P(u+du,23.32);return[x,h,z];}),[-Math.sin(R),0,-Math.cos(R)]);
    }else{
      B(u,23.34,1.28,1.08,.037,1.04,base);
      B(u,23.31,1.32,1,.026,.96,brass);
      B(u,23.29,1.35,.94,.025,.9,base);
      shopSign(K,name,u,23.26,1.8,.89,u===4.55?.37:.27,'-v');
    }
  }
  // Rear service shops. The split side lights leave real openings in the shop walls.
  for(const [lo,hi,name,bg] of [[3.37,7.85,'화장실','#4b5051'],[7.85,12.65,'센트럴연세치과','#23636b'],[12.65,20,'이마트24 파미에 1호점','#302d31']]){
    const mid=(lo+hi)/2,span=hi-lo,isStore=lo>12;
    wall(-9,hi,-4.4,hi,0,3.75,{mat:plaster});
    wall(-4.4,lo,-4.4,hi,0,3.75,{mat:pane,thick:.06,openings:[{at:span/2,w:2,y0:0,y1:2.8}]});
    B(-4.38,mid,2.75,.21,span,.95,isStore?trim:plaster);
    for(const d of [-span/2+.04,-1,1,span/2-.04]) B(-4.38,mid+d,0,.105,.075,2.78,trim);
    B(-6.72,mid,3.62,.18,span-1,.07,lit);
    if(lo>7)shopSign(K,isStore?'emart24':name,-4.25,mid,3.17,isStore?4.82:span-.04,.62,'u');
    else board(name,-4.23,mid,span-.36,'u',bg,3.14,.60);
    if(isStore){
      for(const y of [2.79,3.49]) B(-4.24,mid,y,.028,span,.065,0xf5b611);
      zone(name,rect(-9,lo,-4.4,hi),23);
      B(-6.66,mid+.28,0,.68,2.37,.92,0x4b4543,true);
      B(-6.66,mid+.28,.92,.76,2.45,.075,plaster);
      sale(name,-5.95,mid,-7.45,mid+.72,R-Math.PI/2);
      sample(name+' · 이프레쏘 핫 아메리카노','americano',-6.50,mid,.998,R-Math.PI/2);
    }else if(lo>7){
      zone(name,rect(-9,lo,-4.4,hi),23);
      B(-6.97,mid-.6,0,.88,2.56,.92,0xe4eee6,true);
      B(-6.97,mid-.6,.92,1,2.7,.08,0x49838a);
      board('CENTRAL  YONSEI  DENTAL',-8.82,mid,3.25,'u',bg,1.98,.47);
      for(const u of [-5.2,-5.93,-6.66]){
        B(u,12.06,.16,.65,.63,.31,0x5b858a,true);B(u,12.35,.4,.65,.1,.49,0x5b858a);
      }
    }else{
      zone(name,rect(-9,lo,-4.4,hi),23);
      wall(-6.46,4.63,-6.46,6.58,0,3.64,{mat:0xc8baa5});
      board('여  ←   WC   →  남',-6.31,mid,1.8,'u',bg,1.56,.42);
    }
  }
  // Keep the storefront in the line of sight from the foot of the escalators.
  // Its east jamb clears the sloping return of the hotel motor court.
  floor(17.6,23.72,22.4,26.9);ceiling(17.6,23.72,22.4,26.9);
  const shopWindow=(u0,u1,v,face,name)=>{
    const mid=(u0+u1)/2,w=u1-u0;
    wall(u0,v,u1,v,0,3.78,{mat:pane,thick:.06,openings:[{at:w/2,w:1.92,y0:0,y1:2.78}]});
    for(const u of [mid-.96,mid+.96,u0,u1])B(u,v,0,.07,.09,2.82,trim);
    B(mid,v,2.78,w,.19,.93,trim);
    shopSign(K,name,mid,v+(face==='v'?.12:-.12),3.22,Math.min(w-.04,6.3),.82,face);
  };
  for(const u of [17.6,22.4])wall(u,23.72,u,26.9,0,3.78,{mat:plaster});
  wall(17.6,26.9,22.4,26.9,0,3.78,{mat:oak});
  shopWindow(17.6,22.4,23.72,'-v','M플라워샵');
  zone('M플라워샵',rect(17.6,23.72,22.4,26.9),23);
  B(20,25.64,0,2.38,.52,.91,oak,true);
  B(20,25.64,.91,2.50,.62,.08,plaster);
  B(20,25.42,3.6,4.22,.14,.1,lit);
  sale('M플라워샵',20,24.82,20.72,26.28,R+Math.PI);
  sample('M플라워샵 · 프리저브드 플라워','bouquet',20,25.56,1);
  shopSign(K,'M플라워샵',20,26.76,2.02,2.68,.42,'-v');
  for(const u of [18.27,21.73])for(const v of [24.06,24.85,25.64]){
    cyl(u,v,0,.21,.44,0xbebaa9);
    dome(u,v,.59,.29,.31,.29,0x40553b);
    for(let j=0;j<6;j++)dome(u+.19*Math.sin(j),v+.19*Math.cos(j),.8,.1,.13,.1,[0xedb2b5,0xffdfb9,0xf3e3da][j%3]);
  }
  const clinic='미앤미의원';
  zone(clinic,rect(39.6,14.6,48.55,20),21);
  wall(39.6,14.6,39.6,20,0,3.78,{mat:plaster});
  shopWindow(39.6,48.55,20,'v',clinic);
  for(const u of [40.9,47.25])B(u,19.99,0,.07,.09,2.8,trim);
  B(44,16.95,0,3.35,.68,.94,plaster,true);
  B(44,16.95,.94,3.47,.78,.065,oak);
  B(44,17.15,3.6,6.2,.14,.1,lit);
  shopSign(K,clinic,44,14.79,1.93,2.6,.47);
  for(const u of [40.07,48.08]){
    B(u,17.5,.12,.66,3.57,.34,0xb3a398,true);
    B(u+(u<42?-.27:.27),17.5,.45,.1,3.57,.56,0xb3a398);
  }
  // New tenant frames stay behind the existing baked stone piers.
  const noodle='오장동 함흥냉면';
  for(const [u,text,bg] of [[25.2,'↖  지하철 7호선','#61712b'],[31.7,'청담미역  ·  크리스피프레시  ↗','#274c40'],
    [38.2,'와라쿠샤샤','#2a2928'],[44.7,noodle,'#572721'],[51.2,'↑  M플라워샵   ·   편의점   ·   화장실','#274c40'],
    [64.2,'↑  한우리  ·  마르르  ·  청담미역','#274c40']]){
    B(u,11.08,3.25,5.24,.15,.65,trim);
    if(text===noodle||text==='와라쿠샤샤')shopSign(K,text,u,10.98,3.575,5.22,.64,'-v');
    else board(text,u,10.98,4.95,'-v',bg,3.57,.54);
  }
  warakuShop(K,{P,R},38.2,11.65);
  sale('와라쿠샤샤',38.14,12.3);
  for(const side of [-1,1])B(38.2+side*2.42,11.61,0,.52,.15,3.39,oak,true);
  B(38.2,11.7,2.86,4.38,.15,.51,trim);
  zone(noodle,rect(42,11.4,47.4,14.6),23);
  B(44.7,13.62,0,4.13,.64,.92,oak,true);
  B(44.7,13.62,.92,4.28,.74,.07,plaster);
  for(const side of [-1,1]){
    const u=44.7+side*1.92;
    B(u,11.57,0,1.35,.1,.72,oak,true);
    B(u,11.57,.72,1.31,.075,2.52,pane,true);
    for(let j=-2;j<=2;j++) B(u+.32*j,11.52,.01,.04,.11,3.28,0x533424);
    for(const h of [.68,1.94,2.53,3.15])B(u,11.52,h,1.35,.12,.055,0x533424);
  }
  B(44.7,14.4,1.53,3.71,.1,1.06,0x452f25);
  board('회냉면    ·    물냉면    ·    비빔냉면',44.7,14.33,3.53,'-v','#492e22',2.05,.43);
  for(const u of [43.42,44.7,45.98]){
    cyl(u,12.9,2.56,.02,1.43,trim);dome(u,12.9,2.51,.21,.16,.21,lit);
  }
  sale(noodle,44.7,12.69,45.46,14.17,R+Math.PI);
  sample(noodle+' · 회냉면','noodles',44.62,13.56,.995);
  // Leave the approach to the subway and the cross-aisle clear.
  for(const u of [26.5,30.45]){
    B(u,14.14,.14,3.36,.63,.38,0x46594b,true);
    B(u,14.42,.48,3.36,.18,.63,0x46594b);
    for(const a of [-1,0,1]){
      cyl(u+a,13.4,0,.06,.68,trim);cyl(u+a,13.4,.68,.39,.06,oak);
    }
    B(u,12.73,3.39,3.36,.14,.08,lit);
  }
  const bridge=(crossing[0]+crossing[1])/2;
  for(const [u,title,back] of [
    [23.3,'↑  7호선  ·  하우스 오브 신세계','←  꽃집  ·  편의점'],
    [bridge,'↑  갓덴스시  ·  달가마','←  크리스피프레시   |   마르르  →'],
    [51.2,'↑  와라쿠샤샤  ·  오장동 함흥냉면','←  미앤미의원    |    한우리  →'],
    [64.2,'호남선 터미널  ↑','←  식당가  ·  편의점  ·  7호선'],
  ]){
    for(const side of [-1,1])B(u+side,19.85,3.46,.03,.03,.25,trim);
    B(u,19.85,2.93,2.62,.14,.53,trim);
    board(title,u,19.95,2.54,'v',u===23.3?'#64702b':'#294d42',3.19,.43);
    board(back,u,19.75,2.54,'-v','#294d42',3.19,.43);
  }
  board('7호선 타는 곳  ↗',23.3,14.455,2.37,'-v','#64702b',3.04,.38);
  B(23.3,14.55,2.8,2.49,.13,.48,trim);
  B(23.3,14.55,3.28,.038,.04,.21,trim);
  board('←  7호선  ·  편의점    |    호남선  →',end-.14,16.2,4.56,'-u','#294d42',2.58,.45);

  // Directory units 7, 9, 10, 11. The bay widths are estimated
  // between the florist and the retaining wall under the hotel approach.
  // Keep all the counters in the same frame as the point-of-sale queries.
  const wood={tex:'wood',color:0x92623c};
  function twoSeats(u,v,cloth,occupied,round=false){
    if(round){
      cyl(u,v,0,.08,.71,brass);
      cyl(u,v,.71,.43,.07,plaster);
      B(u,v,0,.36,.36,.71,trim,true);
    }else{
      B(u,v,.705,.87,.78,.07,wood,true);
      B(u,v,.775,.78,.67,.008,0xd9c8a7);
      for(const a of [-.32,.32])for(const b of [-.26,.26])B(u+a,v+b,0,.05,.055,.71,trim);
    }
    for(const side of [-1,1]){
      B(u,v+side*.58,.38,.46,.46,.09,cloth);
      B(u,v+side*.79,.46,.47,.065,.40,cloth);
      for(const edge of [-1,1])B(u+edge*.16,v+side*.58,0,.045,.39,.39,trim);
      cyl(u,v+side*.19,.786,.135,.025,plaster);
      cyl(u+.27,v+side*.22,.786,.045,.105,0xfbf7df);
    }
    if(occupied){
      const [x,z]=P(u,v+.57);
      K.person(x,0,z,{sit:true,rotY:R+Math.PI,shirt:cloth});
    }
  }
  function pendant(u,v,r=.19){
    cyl(u,v,2.57,.015,1.13,trim);
    cyl(u,v,2.51,r,.14,brass);
    dome(u,v,2.50,r-.02,.095,r-.02,lit);
  }
  function counter(u,v,w,accent){
    B(u,v,0,w,.74,.92,accent,true);
    B(u,v,.91,w+.12,.84,.08,plaster);
    B(u,v-.38,.81,w,.027,.032,lit);
    B(u+w*.34,v,1,.08,.1,.22,trim);
    B(u+w*.34,v,1.13,.29,.075,.19,trim);
    B(u+w*.34,v-.043,1.15,.24,.015,.13,0xabc9c7);
  }
  floor(24,23.72,46.2,29.35);
  ceiling(24,23.72,46.2,29.35);
  for(const u of [24,31.4,38.8,46.2])wall(u,23.72,u,29.35,0,3.76,{mat:plaster});
  for(const [u,name,colour,seat,dish,shape] of [
    [27.7,'크리스피프레시',0x32593b,0x7d965d,'연어 포케','salmonpoke'],
    [35.1,'청담미역',0x244045,0x436663,'가자미 미역국','seaweedsoup'],
    [42.5,'마르르',0x741c1b,0x9e4c42,'마라탕','soup'],
  ]){
    const a=u-3.7,b=u+3.7,poly=rect(a,23.72,b,29.35);
    const fresh=name==='크리스피프레시',soup=name==='청담미역';
    zone(name,poly,23);
    wall(a,29.35,b,29.35,0,3.76,{mat:wood});
    wall(a,23.72,b,23.72,0,2.85,{mat:pane,thick:.04,openings:[{at:3.7,w:2.3,y0:0,y1:2.85}]});
    B(u,23.72,2.84,7.4,.19,.90,trim);
    shopSign(K,name,u,23.605,3.24,7.34,.78,'-v');
    for(const side of [-1,1]){
      for(const d of [1.15,2.4,3.63])B(u+side*d,23.72,0,.084,.13,2.87,colour);
      B(u+side*2.43,23.70,0,2.52,.12,.48,colour);
      B(u+side*2.43,23.69,.48,2.52,.145,.046,brass);
      B(u+side*2.43,23.70,2.50,2.52,.12,.068,colour);
    }
    counter(u,27.72,fresh?4.52:3.21,colour);
    sale(name,u,26.86,u+.3,28.57,R+Math.PI);
    sample(name+' · '+dish,shape,u-.51,27.65,.995);
    K.detail({name:name+' · 식사 공간',floor:'1F',poly,y0:0,y1:3.76},()=>{
      B(u,29.16,.88,6.95,.11,2.05,fresh?0xd2d7b8:colour);
      B(u,29.05,2.85,6.96,.19,.05,lit);
      for(const side of [-1,1]){
        const x=u+side*2.47;
        twoSeats(x,25.5,seat,side===1,fresh);
        pendant(x,25.5,soup?.26:.18);
        for(const y of [1.24,1.68,2.12]){
          B(x,28.96,y,1.42,.32,.058,oak);
          for(let i=-2;i<=2;i++){
            if(soup)cyl(x+i*.25,28.88,y+.058,.095,.14,plaster);
            else if(fresh){
              cyl(x+i*.25,28.88,y+.058,.067,.21,i%2?0xd88f39:0x689447);
              cyl(x+i*.25,28.88,y+.268,.04,.045,plaster);
            }else dome(x+i*.25,28.88,y+.145,.103,.101,.095,i%2?0x38241c:brass);
          }
        }
      }
      if(soup)for(const du of [-.86,0,.86])pendant(u+du,27.53,.14);
      B(u,29.03,1.59,2.95,.075,.91,trim);
      board(dish,u,28.96,2.71,'-v','#31362d',2.04,.49);
      if(fresh){
        B(u-1.51,27.57,.99,1.35,.48,.36,pane);
        B(u-1.51,27.57,1.35,1.37,.49,.034,brass);
        for(let j=0;j<15;j++)dome(u-1.99+j%5*.24,27.45+.118*Math.floor(j/5),1.04,.114,.08,.073,
          [0x7b9847,0xe79438,0xd84f3d,0xa9c667,0xf1cd66][j%5]);
        for(const side of [-1,1])for(let i=0;i<7;i++){
          const x=u+side*(1.48+i*.31);
          B(x,23.98,.53,.3,.27,.18,wood);
          dome(x,23.98,.79,.17,.24,.16,i%2?0x657f37:0x74984a);
        }
      }else if(soup){
        for(const side of [-1,1])for(let j=0;j<9;j++)B(u+side*(2.57+j*.116),23.62,.53,.026,.065,1.99,oak);
      }else{
        for(const x of [u-1.64,u+1.64,u-.82,u+.82]){
          cyl(x,24.04,2.26,.155,.32,{tex:'emit',color:0xf04a2d});
          for(const y of [2.21,2.58])cyl(x,24.04,y,.12,.055,brass);
          cyl(x,24.04,2.63,.012,1.07,trim);
        }
        for(let i=-9;i<=9;i++)B(u+i*.16,27.34,.04,.068,.045,.72,wood);
      }
    });
  }

  // 한우리 spans the whole block, with a clear aisle between its entrances.
  const beef='한우리',dining=rect(53.85,11.5,61.3,20);
  K.slab(dining,0,{mat:{tex:'wood',color:0x88674d},thick:.14});
  ceiling(53.85,11.5,61.3,20);
  zone(beef,dining,23);
  for(const [v,side] of [[11.5,-1],[20,1]]){
    const face=side<0?'-v':'v',mid=57.7;
    wall(53.85,v,61.3,v,0,2.95,{mat:pane,thick:.045,openings:[{at:mid-53.85,w:2.38,y0:0,y1:2.95}]});
    B(57.575,v,2.88,7.45,.19,.86,0x302622);
    // The front face is slightly proud of the gallery's stone transom.
    if(side<0)B(mid,v-.29,2.9,5.24,.43,.8,0x35291e);
    shopSign(K,beef,mid,v+(side<0?-.52:.115),3.30,5.2,.74,face);
    for(const s of [-1,1]){
      const x=mid+s*2.39;
      for(const offset of [-1.17,1.17])B(x+offset,v,0,.112,.136,2.91,trim);
      for(const y of [.27,1.9,2.78])B(x,v,y,2.38,.12,.065,trim);
      for(let j=-6;j<=6;j++)B(x+j*.172,v,.29,.027,.084,2.52,0x412b22);
    }
  }
  counter(55.64,16.38,2.73,0x54332a);
  sale(beef,55.98,15.56,55.23,17.2,R+Math.PI);
  sample(beef+' · 등심 샤브샤브','hotpot',55.59,16.35,.995);
  sample(beef+' · 로스편채','beefroll',55.16,16.37,.995);
  K.detail({name:'한우리 · 샤브샤브 홀',floor:'1F',poly:dining,y0:0,y1:3.77},()=>{
    for(const [u,v] of [[55.4,13.39],[55.4,18.57],[59.87,13.34],[59.87,15.73],[59.87,18.18]]){
      twoSeats(u,v,0x695143,v===15.73);
      pendant(u,v,.26);
    }
    for(const u of [54.02,61.14])for(const y of [.28,1.08,2.64])B(u,15.72,y,.12,8.32,.08,trim);
    B(57.73,15.75,3.61,.22,6.83,.06,lit);
    for(const u of [54.85,56.22])pendant(u,16.18);
  });
  K.detail({name:'아그라 뒤편 · 편의점 진열대',floor:'1F',poly:rect(-9,12.65,-4.4,20),y0:0,y1:3.7},()=>{
    for(const v of [13,19.65]){
      B(-6.65,v,0,4.06,.49,.24,trim);
      for(let j=0;j<5;j++){
        B(-6.65,v,.24+j*.35,4.06,.51,.045,0xefe2c4);
        for(let i=0;i<14;i++) B(-8.48+i*.28,v,.29+j*.35,.23,.31,.17+(i%3)*.044,
          [0xa34638,0x426448,0xb88648,0x475e75,0xc7b18e,0xeee1af][(Math.floor(i/2)+j*2)%6]);
      }
    }
    B(-6.7,16.94,1,.1,.36,.33,trim);
    for(let v=14;v<19.1;v+=.98){
      B(-8.76,v,0,.33,.95,2.2,trim);B(-8.54,v,.23,.08,.85,1.77,0x9ebabc);
      for(let j=0;j<5;j++)B(-8.48,v,.52+j*.32,.035,.83,.04,plaster);
    }
  });
}

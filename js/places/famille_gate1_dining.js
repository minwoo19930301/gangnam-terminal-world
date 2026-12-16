import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
import {shopSign} from './famille_signs.js';

// Approaching House from Gate 1, the two dining fronts lead into Wafille.
// Keep the backs clear of JW's shared wall (v≈.3), with the gallery axis at 5.75.
export function buildGalleryRestaurants(K, {P, rect, B, wall, sign, cyl, R, ground}) {
  const back=.55, front=3.35;
  for (const [name, u, samples] of [
    ['갓덴스시', 38.2, [['참다랑어 중뱃살 초밥','tunanigiri'], ['가리비 초밥','scallopnigiri']]],
    ['달가마', 31.7, [['한우 떡갈비','steak'], ['멸치국물 수제비','soup']]],
  ]) {
    const sushi=name==='갓덴스시', lo=u-3.25, hi=u+3.25, door=u+(sushi ? .38 : -.56), doorWidth=1.75;
    const timber=sushi?0x795036:0x5d493a, plaster=sushi?0xddd1bd:0xf0e4ce;
    const poly=rect(lo,back,hi,front), counterV=back+1.16, counterU=u+(sushi?-.33:.38);
    K.slab(poly,.025,{mat:{tex:'tile',color:sushi?0xc2ad93:0xbeb3a0},thick:.035});
    K.slab(poly,3.88,{mat:plaster,under:0xe5d9c8,thick:.12,walk:false});
    wall(lo,back,hi,back,.025,3.85,{mat:plaster,thick:.10});
    wall(lo,back,lo,front,.025,3.85,{mat:plaster,thick:.08});
    if(sushi)wall(hi,back,hi,front,.025,3.85,{mat:plaster,thick:.08});
    wall(lo,front,hi,front,.025,2.95,{mat:'glass',thick:.035,
      openings:[{at:door-lo,w:doorWidth,y0:.025,y1:2.95}]});
    for(const x of [lo+.07,door-doorWidth/2,door+doorWidth/2,hi-.07])
      B(x,front,.025,.09,.12,2.93,timber);
    const fascia=sushi?0x161517:timber;
    B(u,front,2.95,6.5,.25,.82,fascia);
    shopSign(K,name,u,front+.134,3.36,6.48,.77);
    // A return sign is visible while walking from the terminal along the gallery.
    if(sushi){
      B(hi+.05,1.95,2.86,.08,2.8,.91,fascia);
      // The clock at v=1.15 projects across the left-hand end of this panel.
      shopSign(K,name,hi+.10,2.48,3.31,1.72,.43,'u');
    }
    B(counterU,counterV,.025,4.95,.65,.88,timber,true);
    B(counterU,counterV,.905,5.05,.73,.05,sushi?0x9a9c97:0x98866e);
    if(sushi){
      // Dark conveyor strip down the oak counter, with the plates facing the aisle.
      B(u,back+.20,1.44,6.08,.32,.06,timber);
      for(const du of [-.9,.77,1.17])
        for(let k=0;k<4;k++)cyl(u+du,back+.22,1.50+k*.028,.13,.021,0xe9e4d6);
      B(counterU,counterV+.12,.955,4.94,.36,.025,0x424742);
      for(let k=-3;k<=3;k++)cyl(counterU+k*.62,counterV+.12,.980,.16,.021,0xf4e8d8);
    } else {
      // The dining-room window looks onto the black cast-iron soup cauldrons.
      B(u-1.5,back+.33,.025,2.78,.62,.70,0xb3aaa0);
      B(u-1.5,back+.33,.725,2.84,.66,.035,0x94948d);
      for(const du of [-1.55,-.55]){
        cyl(u+du,back+.32,.74,.32,.27,0x3c3d39);
        cyl(u+du,back+.32,1.01,.36,.05,0x494943);
        cyl(u+du,back+.32,1.06,.07,.065,0x333532);
      }
    }
    for(const x of [lo+.8,u,hi-.8]){
      cyl(x,counterV,3.22,.22,.09,0x554a3a);
      cyl(x,counterV,3.20,.20,.025,{tex:'emit',color:0xffe7b6});
      cyl(x,counterV,3.31,.015,.43,0x4c4841);
    }
    K.detail({name:name+' · 메뉴와 창가',floor:'1F',poly,y0:0,y1:3.8},()=>{
      const oak={tex:'wood',color:sushi?0xb77641:0x61412e};
      const glow={tex:'emit',color:0xffe1ae};
      B(u,back+.09,1.53,6.34,.07,1.74,oak);
      B(u,back+.18,3.22,6.32,.15,.045,glow);
      for(let i=-3;i<=3;i++){
        B(u+i*.81,back+.15,2.15,.76,.05,.86,sushi?0xfff2d4:0x7c362a);
        B(u+i*.81,back+.17,2.23,.64,.05,.025,sushi?0x92271c:0xe8d3bb);
      }
      sign(sushi?'회전초밥':'한식',u,back+.21,2.62,.6,.19,'v',{fg:sushi?'#842819':'#f9ebd1'});
      B(counterU,counterV+.34,.06,4.96,.035,.78,oak);
      for(let i=0;i<28;i++)B(counterU-2.35+i*.174,counterV+.365,.075,.042,.035,.75,timber);
      B(counterU,counterV+.367,.83,4.94,.04,.027,glow);
      if(sushi){
        // Frame the menu on the return so diners can read it from the approach.
        B(hi+.05,1.95,.04,.04,2.79,2.82,oak);
        for(let i=0;i<18;i++)B(hi+.08,.67+i*.15,.04,.06,.052,2.82,timber);
        B(hi+.14,1.95,1.02,.08,1.48,1.09,0x2d2622);
        sign(['회전초밥',...samples.map(([label])=>label)],hi+.19,1.95,1.56,1.35,.85,'u',
          {bg:'#eee3c9',fg:'#5f261c',pxPerM:160});
        B(hi+.17,1.95,2.17,.12,1.45,.03,glow);
      }
    });
    const [sx,sz]=P(counterU+.53,counterV-.59);
    K.person(sx,.025,sz,{rotY:R,shirt:sushi?0xf8f3e4:0x514339,pants:0x383634});
    K.zone({name,floor:'1F',sub:'파미에스테이션 · 하우스 오브 신세계 방면',poly,y0:0,y1:3.77,priority:21});
    const [hx,hz]=P(door,counterV+.96);
    K.interact({shop:name,floor:'1F',x:hx,z:hz,y:.025,r:1.2,label:name+' 직원에게 메뉴 문의'});
    for(const [index,[label,shape]] of samples.entries()){
      const [x,z]=P(counterU+(sushi ? .62 : .48)*(index?1:-1),counterV+(sushi ? .12 : 0));
      displayGoods(K,{name:name+' · '+label,shape,angle:R,ground:ground(x,z),
        positions:[[x,sushi?1.002:.956,z]]});
    }
  }
}

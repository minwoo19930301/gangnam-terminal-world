import {displayGoods} from '../../assets/models/shopping-goods/counter.js';

// The operator's 1F SVG shows cell 31 against the Gate 1 stair and cell 30
// immediately along the same wall. Visitors describe Gatten on the left after
// descending, and Dalgama beyond it. The two shallow rooms fit the available
// terminal floor between the former drop-off shops and the arcade aisle.
// Plan: https://www.shinsegaecentral.com/famille
// Stair and entrance photographs: https://yujinss.tistory.com/v/45
export function buildGateOneRestaurants(K, {P, RECT, F, lbox, lwall, lsign, lperson, lcyl, ground}) {
  const back = 168.60, front = 172.42;
  for (const [name, lo, hi, samples] of [
    ['갓덴스시', 26.98, 31.04, [['참다랑어 중뱃살 초밥','tunanigiri'], ['가리비 초밥','scallopnigiri']]],
    ['달가마', 31.10, 36.86, [['한우 떡갈비','steak'], ['멸치국물 수제비','soup']]],
  ]) {
    const sushi = name === '갓덴스시', mid = (lo + hi) / 2, width = hi - lo;
    const timber = sushi ? 0xad7f52 : 0x5d493a, wall = sushi ? 0xddd1bd : 0xf0e4ce;
    const poly = RECT(back, lo, front, hi);
    const door = sushi ? mid - .38 : mid + .56, doorWidth = 1.65;
    const counterS = back + 1.24, counterT = mid + (sushi ? .33 : -.38);
    K.slab(poly, .025, {mat:{tex:'tile',color:sushi ? 0xc2ad93 : 0xbeb3a0}, thick:.035});
    K.slab(poly, 3.88, {mat:wall,under:0xe5d9c8,thick:.12,walk:false});
    lwall(back,lo,back,hi,.025,3.85,{mat:wall,thick:.10});
    lwall(back,lo,front,lo,.025,3.85,{mat:wall,thick:.06});
    lwall(back,hi,front,hi,.025,3.85,{mat:wall,thick:.06});
    lwall(front,lo,front,hi,.025,2.95,{mat:'glass',thick:.035,
      openings:[{at:door-lo,w:doorWidth,y0:.025,y1:2.95}]});
    for (const t of [lo+.07,door-doorWidth/2,door+doorWidth/2,hi-.07])
      lbox(front,t,.12,.09,.025,2.93,timber,{solid:false});
    lbox(front,mid,.25,width,2.95,.82,timber,{solid:false});
    lsign(name,front+.14,mid,3.36,Math.min(width-.30,3.0),.48,'S',
      {bg:null,fg:'#fff5e2',pxPerM:130});
    lbox(counterS,counterT,.65,width-1.55,.025,.88,timber);
    lbox(counterS,counterT,.73,width-1.45,.905,.05,sushi ? 0x9a9c97 : 0x98866e,{solid:false});
    if (sushi) {
      // Dark conveyor strip down the oak counter, with the plates facing the aisle.
      lbox(back+.20,mid,.32,width-.42,1.44,.06,timber,{solid:false});
      for (const dt of [-.9,.77,1.17]) {
        for(let k=0;k<4;k++) lcyl(back+.22,mid+dt,1.50+k*.028,.13,.021,0xe9e4d6,{solid:false});
      }
      lbox(counterS+.12,counterT,.36,width-1.56,.955,.025,0x424742,{solid:false});
      for (const dt of [-.62,0,.62]) lcyl(counterS+.12,counterT+dt,.980,.16,.021,0xf4e8d8,{solid:false});
    } else {
      // The dining-room window looks onto the black cast-iron soup cauldrons.
      lbox(back+.33,mid,.62,width-.48,.025,.70,0xb3aaa0,{solid:false});
      lbox(back+.33,mid,.66,width-.45,.725,.035,0x94948d,{solid:false});
      for (const dt of [-.50,.50]) {
        lcyl(back+.32,mid+dt,.74,.32,.27,0x3c3d39,{solid:false});
        lcyl(back+.32,mid+dt,1.01,.36,.05,0x494943,{solid:false});
        lcyl(back+.32,mid+dt,1.06,.07,.065,0x333532,{solid:false});
      }
    }
    for (const t of [lo+.62,hi-.62]) {
      lcyl(counterS,t,3.22,.22,.09,0x554a3a,{solid:false});
      lcyl(counterS,t,3.20,.20,.025,{tex:'emit',color:0xffe7b6},{solid:false});
      lcyl(counterS,t,3.31,.015,.43,0x4c4841,{solid:false});
    }
    const [hx,hz]=P(counterS+.96,door);
    lperson(counterS-.59,counterT-.53,.025,{rotY:F.S,shirt:sushi?0xf8f3e4:0x514339,pants:0x383634});
    K.zone({place:'famille',name,floor:'1F',sub:'파미에스테이션 1게이트',poly,y0:0,y1:3.77,priority:16});
    K.interact({place:'famille',shop:name,floor:'1F',x:hx,z:hz,y:.025,r:1.2,label:name+' 직원에게 메뉴 문의'});
    for (const [index,[label,shape]] of samples.entries()) {
      const [x,z]=P(counterS + (sushi ? .12 : 0), counterT + (sushi ? .62 : .48) * (index ? 1 : -1));
      displayGoods(K,{name:name+' · '+label,shape,angle:F.S,ground:ground(x,z),
        positions:[[x, sushi ? 1.002 : .956, z]]});
    }
  }
}

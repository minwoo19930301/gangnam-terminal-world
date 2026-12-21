// Face-out merchandise from operator photographs and the unit-identified shopping walk.
import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
import {relief} from '../banpo_relief.js';
import {gotoSurveyGoods} from '../shopping/goto-survey.js';
import {gotoVisitGoods} from '../shopping/goto-visit.js';
import {gotoUnitGoods} from '../shopping/goto-units.js';
import {withGotoStock} from '../shopping/goto-stock.js';

// Use the same unit evidence and ordering as the purchase counter. Shops with their own
// authored interiors keep those displays. An unnumbered or hypothetical bay has no match.
const assortments=new Map();
for(const shop of [...gotoUnitGoods.map(withGotoStock), ...gotoSurveyGoods, ...gotoVisitGoods]) {
  if(!shop.sourceNote || !shop.items.length) continue;
  for(const unit of shop.units) assortments.set(unit,shop);
}

// Width/height scales adapt compact product-view silhouettes to adult garments. Shoes,
// folding scarves, millinery and handbags already have their shelf dimensions in metres.
const hanging={
  jeans:    {height:.96, scale:[2.35,4.8,1.5], shoulder:.17},
  bra:      {height:.207, shoulder:.13},
  shirt:    {height:.60, scale:[1.35,2.10,1.4], shoulder:.19},
  knitwear: {height:.61, scale:[1.36,2.14,1.8], shoulder:.20},
  puffer:   {height:.66, scale:[1.48,2.31,2.35],shoulder:.22},
  jacket:   {height:.67, scale:[1.42,2.35,1.9], shoulder:.20},
  sleeveless:{height:.55,scale:[1.75,1.99,1.4], shoulder:.13},
  pajamas:  {height:.88, scale:[1.86,2.53,1.5], shoulder:.30, twin:true},
  bermudas: {height:.51, scale:[1.30,1.44,1.25],shoulder:.16},
  socks:    {height:.203,scale:[1.08,1.23,1], shoulder:.080},
  cardigan: {height:.62,scale:[1.42,2.17,1.7], shoulder:.20},
  stripedshirt:{height:.633, shoulder:.22},
  sweatshirt:{height:.633, shoulder:.22},
  hoodie:   {height:.768, shoulder:.22},
  trousers: {height:1.005, shoulder:.18},
  skirt:    {height:.849, shoulder:.15},
  dress:    {height:.965, shoulder:.18},
  coat:     {height:1.094, shoulder:.23},
  vest:     {height:.567, shoulder:.16},
  blouse:   {height:.630, shoulder:.21},
};

// Shelf space per sample in metres. Tiny pieces sit on a contrasting display pad.
// Large furnishings and curtains retain their dedicated room geometry.
const shelfSpace={
  shoe:.27, loafer:.26, ankleboot:.27, clog:.26, handbag:.28, backpack:.29, luggage:.32,
  hat:.20, scarf:.15, wallet:.14, hairclip:.17, earrings:.12, jewelry:.17,
  eyeglasses:.17, phonecase:.12, skincare:.14, plate:.24, bowl:.18, pot:.25,
  frame:.18, lamp:.30, vase:.17, basket:.25, textile:.22, pillow:.67,
  flowerbasket:.26, pottedorchid:.27, bouquet:.15, wreath:.35, toy:.24, cupandsaucer:.17,
  barsoap:.17, brassscourer:.13, piercingstuds:.11, birkinplant:.23, silkcalla:.12,
};
const riserShapes=new Set(['hairclip','earrings','jewelry','eyeglasses','wallet','phonecase','piercingstuds']);

export function gotoStockFor(unit,name) {
  if(!unit) return null;
  const [first,...neighbors]=unit.split(/[·,]/);
  const shop=assortments.get(first);
  if(!shop?.stores.includes(name) || !neighbors.every(n=>assortments.get(first.slice(0,2)+n)===shop)) return null;
  return shop.items.every(i=>hanging[i.shape] || shelfSpace[i.shape]) ? shop : null;
}

// Products register alongside other streaming detail at build time. The fixture builder
// itself runs in the mall's existing aisle batch, and never creates collision on the public path.
export function prepareGotoStock(K, {shop,width,depth,frontOnly=false,floorY,angle,point,box}) {
  const metal=0xaeb3af, dark=0x514b45, wood=0xc8aa84, cream=0xeee7da;
  const fixtures=[];
  const batches=new Map();
  function panel(a0,a1,d0,d1,y,h,mat) { fixtures.push([a0,a1,d0,d1,y,h,mat]); }
  // Shelves and rails stand on the shop floor: an invisible footprint keeps a visitor out of them.
  const footprints=[];
  function footprint(a0,a1,d0,d1,h) { footprints.push([a0,a1,d0,d1,0,h,0,true]); }
  function place(item,a,d,y) {
    const [x,z]=point(a,d);
    if(!batches.has(item)) batches.set(item,[]);
    batches.get(item).push([x,floorY+y,z]);
  }
  function hanger(a,d,top,shoulder) {
    // Two rising wooden shoulders and a metal hook sit behind the garment neck.
    for(const s of [-1,1]) {
      const x0=a+s*.012, x1=a+s*shoulder;
      const [ax,az]=point(x0,d+.01),[bx,bz]=point(x1,d+.01);
      const high=floorY+top+.071, low=floorY+top-.025;
      // A hanger needs a sloping arm; a horizontal board shows above the shoulders.
      hangingArms.push([[ax,high,az],[bx,low,bz],[bx,low-.020,bz],[ax,high-.020,az]]);
    }
    panel(a-.006,a+.006,d-.005,d+.015,top+.060,.104,metal);
  }
  const hangingArms=[];
  function rail(a,front,rear,top,size,item) {
    const half=size/2, barY=top+.153;
    footprint(a-half,a+half,front-.06,rear+.13,barY+.026);
    panel(a-.028,a+.028,rear-.028,rear+.028,.085,barY-.085,metal);
    panel(a-half,a+half,rear-.05,rear+.05,.049,.035,metal);
    for(const side of [-1,1]) {
      const x=a+side*(half-.035);
      panel(x-.026,x+.026,rear-.16,rear+.13,.018,.043,dark);
    }
    panel(a-.016,a+.016,front-.06,rear+.02,barY,.026,metal);
    const form=hanging[item.shape];
    for(let i=0;i<4;i++) {
      const d=front+i*(rear-front-.075)/3;
      place(item,a,d,top-form.height);
      if(form.twin) {
        for(const offset of [-.21,.22]) hanger(a+offset,d,top,.14);
        panel(a-.22,a+.22,d-.012,d+.012,barY,.018,metal);
      } else hanger(a,d,top,form.shoulder);
    }
  }
  function shelf(a,front,width,top,item) {
    const levels=item.shape==='shoe'||item.shape==='loafer'||item.shape==='hat' ? [top,top+.35] : [top];
    const d0=front,d1=front+.56,half=width*.5;
    panel(a-half,a+half,d0,d1,.02,top-.05,wood);
    footprint(a-half,a+half,d0,d1,levels[levels.length-1]);
    for (const y of levels) {
      if(y!==top) for(const side of [-1,1]) {
        const x=a+side*(half-.025);
        panel(x-.016,x+.016,d1-.09,d1-.035,top,y-top,metal);
      }
      panel(a-half,a+half,d0,d1,y-.032,.032,cream);
      const objectWidth=shelfSpace[item.shape];
      const n=Math.min(4,Math.max(1,Math.floor((width-.04)/(objectWidth+.055))));
      for(let j=0;j<n;j++) {
        const x=a+width*((j+.5)/n-.5), d=front+.27;
        let base=y+.001;
        if(riserShapes.has(item.shape)) {
          panel(x-objectWidth/2,x+objectWidth/2,d-.092,d+.092,base,.025,0x3f4a49);
          base+=.025;
        }
        place(item,x,d,base);
      }
    }
  }
  const margin=.105, gate=Math.min(1.0,width*.40), cabinet=(width-2*margin-gate)/2;
  const wallDepth=Math.min(depth-.21,3.65);
  for(const [i,a] of [margin+cabinet/2,width-margin-cabinet/2].entries()) {
    const item=shop.items[i%shop.items.length];
    const form=hanging[item.shape];
    if(form) {
      // Keep the customer opening clear even for the paired trouser/top display.
      const isSocks=item.shape==='socks';
      rail(a,.28,.98,isSocks?1.20:1.57,cabinet,item);
      if(isSocks) {
        for(const z of [.64,.90]) { hanger(a,.28,z,form.shoulder); place(item,a,.28,z-form.height); }
        panel(a-.011,a+.011,.30,.32,.59,.97,metal);
      }
      if(!frontOnly) rail(a,wallDepth-.57,wallDepth,i===0?1.88:2.00,cabinet,item);
    } else {
      shelf(a,.20,cabinet,.66,item);
      if(!frontOnly) shelf(a,wallDepth-.58,cabinet,1.00,item);
    }
  }
  for(const [item,positions] of batches) {
    const [x,,z]=positions[0],form=hanging[item.shape];
    displayGoods(K,{name:shop.stores[0]+' · '+item.name+' 진열',shape:item.shape,productName:item.name,positions,angle,
      ground:relief(x,z),floor:'B1',floorY,scale:form?.scale,height:form?.height ?? .32});
  }
  return () => {
    for(const p of fixtures) box(...p);
    for(const p of footprints) box(...p);
    const normal=[Math.sin(angle),0,Math.cos(angle)];
    for(const vertices of hangingArms) K.quad(wood,vertices,normal);
  };
}

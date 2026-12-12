// Samples on the public edge of the existing counters, in metres from their centres.
// Each item belongs to the branch's shopping catalog. Multiple copies share a mesh.
import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
import {relief} from '../banpo_relief.js';

const samples = {
  'OLIVE YOUNG': [['라운드랩 자작나무 수분 선크림 50ml', 'birchsunscreen', [[-.24, .04], [-.14, .04], [-.04, .04], [.06, .04], [.16, .04], [.26, .04]]]],
  FRANGERIE: [
    ['사과빵', 'applebun', [[-.59, .07], [-.43, .07], [-.27, .07], [-.50, -.07], [-.34, -.07]]],
    ['소보로빵', 'soborobun', [[.19, .07], [.36, .07], [.53, .07], [.28, -.07], [.45, -.07]]],
  ],
  'luxury gallery': [['코치 가방', 'handbag', [[-.42, 0], [.25, 0]]]],
  'café MAMAS': [['리코타 치즈 샐러드', 'salad', [[-.16, 0], [.17, 0]]]],
  STARBUCKS: [['카페 아메리카노', 'americano', [[-.13, 0], [0, -.09], [.13, 0]]]],
  '밀도': [['담백식빵', 'breadloaf', [[-.29, .04], [-.08, .04], [.13, .04], [.34, .04]]]],
  '백미당': [['우유 아이스크림', 'milksoftserve', [[-.16, 0], [0, 0], [.16, 0]]]],
  '한성돈까스': [['돈까스', 'cutlet', [[-.19, 0], [.18, 0]]]],
  RIMINI: [['마르게리타 피자', 'pizza', [[-.21, 0], [.20, 0]]]],
};

export function registerNewcoreSamples(F, name, floor, floorY, u, v, top) {
  const products = samples[name];
  if (!products) return;
  const [cx,cz] = F.P(u,v);
  // The public face is along the positive depth axis of all selected counters.
  // Blender samples stand on their lower origin; the card holder sits behind them.
  for (const [label, shape, offsets] of products) {
    const positions = offsets.map(([du,dv]) => {
      const [x,z] = F.P(u+du,v+dv);
      return [x,top+.002,z];
    });
    displayGoods(F.K,{name:name+' · '+label+' 진열',shape,positions,
      angle:F.angle,ground:relief(cx,cz),floor,floorY});
  }
  F.K.detail({name:name+' · 상품표',floor,poly:F.Q(u-.76,v-.32,u+.76,v+.18),
    y0:top,y1:top+.18,visualOnly:true}, () => {
    for (const [label,shape,offsets] of products) {
      const center=offsets.reduce((sum,[du])=>sum+du,0)/offsets.length;
      F.B(u+center,top+.001,v-.18,.26,.014,.057,0xa89980,{solid:false});
      F.S(label,u+center,top+.065,v-.18,.27,.10,'#eae7da',
        {rotY:F.angle,fg:'#393c39'});
      if(shape==='milksoftserve') {
        for(const [du,dv] of offsets) {
          F.cyl(u+du,top+.001,v+dv,.032,.009,0x929998);
          F.cyl(u+du,top+.009,v+dv,.014,.034,0xb9bdbc);
        }
      }
    }
  });
}

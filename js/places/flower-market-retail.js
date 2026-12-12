import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
import {relief} from '../banpo_relief.js';

// The viewer receives only the model visible on each counter. The purchase
// catalog, including the linked evidence, loads when shopping is used.
export const jewelleryTrays = {
  '아뜨리에주얼리':'ballpendant','홍보석':'ring','에스더':'watch','사라쥬얼리':'tennisbracelet',
  '쥬얼리예보':'fivestonering','코아주얼리':'silverbar','삼보사':'bracelet','러브스톤':'jewelry',
  '예성쥬얼리':'ring','순금 · 예물':'crownring','보석 · 귀금속':'jewelry','금 · 은 · 시계':'bracelet',
};
export const flowerTrays = {
  '삼중원예':'gerbera','벧엘원예':'gomphrena','에이스플라워':'peachhydrangea',
  '코벤트원예':'oxypetalum','청목소재':'eucalyptus','보라미화원':'flowerbasket',
  '생화 · 소재 · 바구니':'basket','조화 · 화병 · 리본':'vase',
};
export function placeMarketGoods(K,P,name,shape,floor,floorY,angle,shelf,scale=1){
  const positions=shelf.map(([u,v,y])=>{const [x,z]=P(u,v);return [x,y,z]});
  const [x,,z]=positions[0];
  displayGoods(K,{name:name+' · '+shape+' 진열',shape,positions,angle,ground:relief(x,z),
    floor,floorY,scale:[scale,scale,scale],height:.75});
}

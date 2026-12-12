import {flowerMarketGoods} from './flower-market.js';

// Product sources identify the particular counter. A custom order is a past
// example of the jeweller's work and a consignment listing describes its trade.
const blog = (author, post) => 'https://m.blog.naver.com/' + author + '/' + post;
const sale = (name, shape, source) => ({name, shape, source});
const booth = (name, sourceNote, ...items) => ({
  place:'lebon', floor:'1F', stores:[name], source:items[0].source, sourceNote, items,
});

const saraBracelet = blog('sarajew', '224502580124');
const septemberVisit = blog('hinsaram', '224400493565');
const florist = 'https://www.aceflower.kr/';

export const lebonEvidenceGoods = [
  ...flowerMarketGoods,
  booth('아뜨리에주얼리', '매장에서 소개한 제품',
    sale('24K 순금 한 돈 볼 펜던트 목걸이', 'ballpendant', blog('atelierjew', '224151807717'))),
  booth('홍보석', '2026.06 고객 주문·수령 기록',
    sale('순금 한 돈 반지', 'ring', blog('99jin_', '224304684642'))),
  booth('에스더', '매장에서 안내한 위탁판매 품목',
    sale('위탁 중고 손목시계', 'watch', blog('sm0102088', '223967832503'))),
  booth('사라쥬얼리', '매장 상품 소개와 고객 구매 기록',
    sale('14K 랩다이아몬드 테니스팔찌', 'tennisbracelet', saraBracelet),
    sale('한 돈 돌반지', 'ring', blog('edu_lesson', '224382777922'))),
  booth('쥬얼리예보', '매장 주문제작 사례',
    sale('총 2.53캐럿 랩다이아몬드 5스톤 반지', 'fivestonering', blog('clairein', '224466219067')),
    sale('총 7.89캐럿 랩다이아몬드 3프롱 테니스팔찌', 'tennisbracelet', blog('clairein', '223886240635'))),
  booth('코아주얼리', '2025.11 고객 구매 기록',
    sale('실버바', 'silverbar', blog('azeda30', '224094551878'))),

  // Signs and cases pictured together. The photo establishes the type of
  // merchandise, but not the materials, brand or model of an individual piece.
  {...booth('삼보사', '2026.09 매장 진열 사진 · 품목 예시',
    sale('팔찌', 'bracelet', septemberVisit)), example:true},
  {...booth('러브스톤', '2026.09 매장 진열 사진 · 품목 예시',
    sale('목걸이', 'jewelry', septemberVisit),
    sale('팔찌', 'bracelet', septemberVisit)), example:true},

  {place:'lebon', floor:'3F', stores:['에이스플라워'], source:florist, sourceNote:'매장 생화 도매 카탈로그',
    items:[
      sale('플라토인러브 장미', 'cutrose', florist + '141/?idx=1012'),
      sale('피치 염색 수국', 'peachhydrangea', florist + '1080865583/?idx=1470'),
      sale('블랙잭 미니 유칼립투스', 'eucalyptus', florist + '144/?idx=414'),
    ]},
];

// Named shop purchases and market-wide examples have different provenance.
const christmasVisit = 'https://latte77.tistory.com/98';
const marketGuide = 'https://english.visitkorea.or.kr/svc/whereToGo/locIntrdn/rgnContentsView.do?vcontsId=73754';
const flowerVisit = 'https://m.blog.naver.com/isy0621/223655584704';
const jewelleryVisit = 'https://m.blog.naver.com/hoho8100/224300663251';
const chainVisit = 'https://m.blog.naver.com/happyboksunga/224423934004';
const shop = (name,source,sourceNote,...products) => ({
  place:'gyeongbu', floor:'3F', stores:[name], source, sourceNote,
  items:products.map(([name,shape,source])=>({name,shape,...(source && {source})})),
});
const trade = (name, ...items) => ({...shop(name, marketGuide,'시장 안내에 나온 품목 · 개별 매대 상품 예시',...items),example:true});
const lebonTrade = (floor,name,source,sourceNote,...items) => ({
  ...shop(name, source, sourceNote, ...items),place:'lebon',floor:floor.length===1?floor[0]:undefined,floors:floor,example:true,
});

export const flowerMarketGoods = [
  shop('마티아',christmasVisit,'방문자가 매장에서 구입한 트리 종류',['눈꽃 크리스마스트리','frostfir']),
  shop('플라워마트',christmasVisit,'방문자가 확인한 매장 상품',['프렌치 스커트형 크리스마스트리','minifir']),
  shop('엠데코디자인','https://jobs.daangn.com/authors/crytnxoqbh12','매장 판매 안내에 나온 시즌 상품',['크리스마스트리','minifir']),
  shop('진흥조화',christmasVisit,'방문자가 촬영한 트리 장식 매대',['트리 장식 볼 세트','ornamentset']),
  shop('예림조화','https://m.blog.naver.com/e_kkom/224465259224','방문자가 기록한 매장 품목',['조화 꽃다발','bouquet']),
  shop('현대데코','https://hyundaideco.kr/','매장 판매 카테고리 · 색상과 형태는 예시',
    ['장식 리본 롤','velvetroll'],['바구니','basket'],['화병','vase']),
  shop('박테라리움','https://www.cosmopolitan.co.kr/article/75796','매장 취재에 소개된 품목',
    ['테라리움','terrarium'],['화분','terracotta']),
  shop('모어라브르','https://ohou.se/advices/5566','방문자의 매장 구매 기록',['미니 크리스마스트리','minifir'],
    ['화병','vase','https://deepbluecolor.tistory.com/41']),
  ...['신세계플라워','로사'].map(name=>({...shop(name,'https://www.kkotsai.com/','꽃시장 안내에 등재된 절화 매장 · 품종은 예시',
    ['절화 한 단','cutrose']),example:true})),
  trade('생화 판매대',['장미 절화','cutrose'],['거베라 절화','gerbera']),
  trade('절화 진열대',['절화 한 단','cutrose']),
  trade('절지 · 소재 진열대',['유칼립투스 절지','eucalyptus']),
  trade('관엽식물 판매대',['관엽식물 화분','birkinplant']),
  trade('조화 판매대',['조화 꽃다발','bouquet'],['칼라 조화','silkcalla']),
  trade('크리스마스 장식 판매대',['트리 장식 볼','ornamentset'],['미니 트리','minifir']),
  trade('바구니 판매대',['꽃바구니 용기','basket']),
  trade('화기 · 화병 판매대',['꽃병','vase'],['토분','terracotta']),
  lebonTrade(['3F','4F'],'생화 · 소재 · 바구니',flowerVisit,'꽃시장 방문 기록 · 매대별 상품 예시',
    ['거베라 절화','gerbera'],['유칼립투스 절지','eucalyptus'],['꽃바구니 용기','basket']),
  lebonTrade(['5F','6F'],'조화 · 화병 · 리본','https://m.blog.naver.com/leeyk0809/224305445845','꽃시장 층별 진열 품목 · 매대별 상품 예시',
    ['조화 꽃다발','bouquet'],['꽃병','vase'],['장식 리본 롤','velvetroll']),
  lebonTrade(['1F'],'순금 · 예물',jewelleryVisit,'귀금속타운 방문 구매 기록 · 개별 상호 미확인',
    ['왕관 반지','crownring'],['물고기 반지','fishring']),
  lebonTrade(['1F'],'보석 · 귀금속',chainVisit,'귀금속타운 방문 구매 기록 · 개별 상호 미확인',
    ['하트 다이아몬드 목걸이','jewelry'],['18K 체인 팔찌','bracelet']),
  lebonTrade(['1F'],'금 · 은 · 시계',chainVisit,'귀금속타운 방문 구매 기록 · 개별 상호 미확인',
    ['18K 체인 팔찌','bracelet'],['물고기 반지','fishring',jewelleryVisit]),
];

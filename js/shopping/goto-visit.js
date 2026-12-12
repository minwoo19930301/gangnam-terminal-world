// The visitor identified each shop by sign and unit and described these garment
// types. The Blender samples illustrate their cuts; the colours are illustrative.
const source = 'https://m.blog.naver.com/yadori27/224398814807';
const visit = (units, name, item, shape) => ({
  units, stores:[name], place:'gotomall', floor:'B1', source,
  sourceNote:'방문기에 기록된 품목 · 모형 색상은 예시',
  items:[{name:item, shape}],
});

function storefront(unit, store, article, ...products) {
  const source = 'https://m.blog.naver.com/' + article;
  return {units:[unit], stores:[store], place:'gotomall', floor:'B1', source,
    sourceNote:'해당 점포 방문·구매 기록 · 현재 재고 미확인',
    items:products.map(([name,shape,article]) => article ?
      {name,shape,source:'https://m.blog.naver.com/'+article} : {name,shape})};
}

export const gotoVisitGoods = [
  visit(['A-042'], '애크미', '슬리브리스 상의', 'sleeveless'),
  visit(['A-057','A-058'], '인스타일', '가디건', 'cardigan'),
  visit(['C-003'], '파자마시즌', '파자마', 'pajamas'),
  visit(['C-016'], '이쁘다', '버뮤다팬츠', 'bermudas'),
  visit(['D-021'], '스타일LJ', '인견 파자마 세트', 'pajamas'),
  storefront('A-044','삐삐','wjdghk1226/224273382187',
    ['기본 양말','socks'],['패션 양말','socks']),
  storefront('A-070','피어싱 프로','yesican0303/224431494607',
    ['서지컬 스틸 피어싱','piercingstuds'],['꽃 모양 피어싱','piercingstuds']),
  storefront('A-125','틸다블루','nonadri/222910284580',
    ['수입 세안비누','barsoap'],['황동 수세미','brassscourer','ppak0131/222968111775']),
  storefront('A-128','다원','daisy08/221690072984',
    ['면 60수 차렵이불','textile'],['베개 커버','pillow']),
  storefront('B-047','심미안 고속터미널','intoin_studio/224402766843',
    ['피어싱','piercingstuds'],['귀걸이','earrings']),
  storefront('C-105','마레J','designed_by_ahs/222246641894',['카라 조화 한 줄기','silkcalla']),
  storefront('C-122','천사화원','jby5650/222458384219',['버킨콩고 화분','birkinplant']),
  storefront('G-011','반에반','ssapt406/223816380383',['양산','umbrella']),
  storefront('T-008','다모아','cisfire/224235638845',
    ['잔치국수','noodles'],['비빔국수','bibimnoodles']),
  storefront('T-023','더독노블클럽','cisfire/224273486566',
    ['강아지 리드줄','petleash'],['사료를 넣는 장난감','petpuzzleball'],['반려견 간식','pettreatpouch']),
  storefront('T-044','페이브커피','lunashark88/224263884934',
    ['디카페인 아이스 아메리카노','icedcoffee'],['따뜻한 아메리카노','americano']),
];

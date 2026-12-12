// Gangnam B1 deli counters. The operator publishes the range in each shop's
// floor-guide entry; the three linked branch menus identify specific dishes.
const guide = 'https://www.shinsegae.com/store/floor.do?storeCd=SC00002';
const opening = 'https://www.shinsegaegroupnewsroom.com/premium-deli-section-opened-sinsegae-gangnam/';
const counter = (store, source, ...products) => ({
  stores:[store], place:'shinsegae', floors:['B1'], source,
  items:products.map(([name,shape]) => ({name,shape})),
});

export const marketGoods = [
  counter('교토 오니마루','https://www.diningcode.com/profile.php?rid=kqOMd9OXvpHR',
    ['미소 불고기 오니기리','onigiri'], ['참치마요 오니기리','onigiri']),
  counter('고디바크레페','https://www.diningcode.com/profile.php?rid=wBHPHjeJ6aWB',
    ['더블 초콜릿 버터 크레페','crepe']),
  counter('에그롤린','https://www.diningcode.com/profile.php?rid=boeITZVFNhWe',
    ['연어 후토마끼','gimbap']),
  counter('구오 X 여경래',opening,['성지엔빠오','dumplings']),
  counter('베키아에누보 가스트로',opening,['샌드위치','sandwich'],['샐러드','salad']),
  counter('베지스튜디오',guide,['채소밥','bibimbap'],['스무디','juice']),
  counter('야키토리코우키',guide,['야키토리 꼬치','yakitori']),
  counter('동경라멘학교',guide,['라멘','noodles']),
  counter('호일당',guide,['한식 만두','dumplings']),
  counter('방촌시장떡볶이',guide,['떡볶이','tteokbokki']),
  counter('위알 필라델피아',guide,['필리 샌드위치','sandwich']),
  counter('온유가',guide,['캘리포니아롤','gimbap']),
  counter('오크베리 아사이',guide,['아사이볼','bowl']),
  counter('타마노카',guide,['카스테라','cake']),
  counter('트웰브 원더바',guide,['스무디','juice']),
  counter('마음죽',guide,['죽','rice']),
  counter('에맥앤볼리오스',guide,['아이스크림','icecream']),
];

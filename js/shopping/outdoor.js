// Match the public retail floor of each named world zone. Some park buildings use
// the same place name for the convenience store and an upstairs rest area.
const shop = (place, floors, stores, source, ...products) => ({
  place, floors, stores, source, items: products.map(([name, shape, productSource]) => ({name, shape, source:productSource})),
});

export const outdoorGoods = [
  shop('hangang', ['1층'], ['CU 반포한강공원'],
    'https://note.com/kentaakiyoshi/n/n08d170c06bcc?hl=ko',
    ['직접 끓이는 신라면', 'noodles']),
  shop('hangang', ['가빛섬 3층'], ['비스타'],
    'https://www.diningcode.com/profile.php?rid=hXOmXvXyD2yj',
    ['고르곤졸라 피자', 'pizza']),

  shop('jamwon_hangang', ['1F', '1M'], ['스타벅스 서울웨이브아트센터점'],
    'https://www.diningcode.com/profile.php?rid=tmWrD451b4YT',
    ['카페 아메리카노', 'americano'], ['아이스 카페 아메리카노', 'icedcoffee']),
  // The branch visitor on this page cooked 안성탕면 at the downstairs convenience store.
  shop('jamwon_hangang', ['1F'], ['세븐일레븐 한강르네상스잠원1호점'],
    'https://www.diningcode.com/profile.php?rid=l74ATgI30FaJ',
    ['직접 끓이는 안성탕면', 'noodles']),

  // One Bailey Square B101, B110 and B150 have separate registered storefronts.
  shop('onebailey', ['B1'], ['빽다방 반포원베일리스퀘어점'],
    'https://paikdabang.com/menu/menu_coffee/',
    ['원조커피 (아이스)', 'icedlatte']),
  shop('onebailey', ['B1'], ['본크라상 원베일리점'],
    'https://www.diningcode.com/profile.php?rid=wXmEJ80C1erz',
    ['크라상', 'pastry'], ['쌀 우유식빵', 'breadloaf']),
  shop('onebailey', ['B1'], ['베이크드뮬란 원베일리점'],
    'https://www.daangn.com/kr/local-profile/베이크드뮬란-원베일리점-pfasqmqsyxtw/',
    ['깜빠뉴 샌드위치', 'sandwich'], ['호밀 무화과 깜빠뉴', 'breadloaf']),

  shop('banwon', ['1F'], ['한신치킨호프', '한신치킨호프 · 반원칼국수 (한 가게)', '한신치킨 야장'],
    'https://www.siksinhot.com/P/352682',
    ['후라이드치킨', 'friedchicken'], ['양념치킨', 'glazedchicken'],
    ['바지락칼국수','noodles','https://matzip.danohub.com/restaurant/hanshin-chicken-hof-seocho/']),
  shop('banwon', ['1F'], ['감미옥', '감미옥 야장'],
    'https://www.diningcode.com/profile.php?rid=9jid82sp7eP8',
    ['돼지갈비', 'ribs'], ['된장찌개', 'soup']),
];

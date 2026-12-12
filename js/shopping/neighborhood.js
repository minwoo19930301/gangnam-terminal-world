// Branch receipts, visitor photos and the tourist inventory identify the goods at these counters.
const flowerVisit = 'https://m.blog.naver.com/isy0621/223655584704';
const shop = (place, floor, name, source, ...goods) => ({
  place, floor, stores: [name], source,
  items: goods.map(([name, shape, source]) => ({name, shape, ...(source && {source})})),
});

export const neighborhoodGoods = [
  shop('lebon', '3F', '삼중원예', flowerVisit, ['거베라 절화', 'gerbera']),
  shop('lebon', '3F', '벧엘원예', flowerVisit, ['염색 천일홍', 'gomphrena']),
  shop('lebon', '4F', '코벤트원예', flowerVisit, ['옥시페탈룸 절화', 'oxypetalum']),
  shop('lebon', '4F', '청목소재', flowerVisit, ['유칼립투스 절지', 'eucalyptus']),
  shop('lebon', '5F', '보라미화원', 'https://m.blog.naver.com/leeyk0809/224305445845', ['생화 꽃바구니', 'flowerbasket']),

  shop('banpo_shoppingtown', 'B1', '5092 치킨&호프', 'https://www.diningcode.com/profile.php?rid=7kRYAfi0kSA3',
    ['후라이드치킨', 'friedchicken']),
  shop('banpo_shoppingtown', 'B1', '장터순대국', 'https://www.diningcode.com/profile.php?rid=RzxVGW83qcDs',
    ['사골순대국', 'soup'], ['뼈다귀 감자탕', 'hotpot']),
  shop('banpo_shoppingtown', 'B1', '그집', 'https://flowermansion.tistory.com/entry/반포고속터미널-조용하고-깔끔한-데이트-맛집-그집',
    ['조개 술찜', 'hotpot']),
  shop('banpo_shoppingtown', '1F', '리스본 안경', 'https://www.ktourmap.com/spotDetails.jsp?contentId=3305900',
    ['안경', 'eyeglasses']),

  // The branch is confirmed; the individual product is a publicly documented chain assortment.
  {...shop('banpo_shoppingtown', '1F', 'GS25', 'https://oncorner.co.kr/s/guz4tr7ms2d2',
    ['소프트치킨마요 삼각김밥', 'onigiri', 'https://www.yna.co.kr/view/AKR20260610033400030']), example: true},
  {...shop('centralcity', '1M', '바디프랜드', 'https://dayforyou.com/getDetail?scheduleSeq=24605',
    ['파밀레C 마사지소파', 'massagesofa', 'https://shop.bodyfriend.co.kr/bodyfriend/list?item=massage_sofa']), example: true},
];

// Brand and menu evidence for signs seen on the Gotomall walk. Scope these to B1:
// nearby terminal concessions sometimes use the same signs with different menus.
const menu = 'https://gotomall.kr/stores?feature=food&section=menus';
const sign = (stores, source, ...pairs) => ({
  stores, place:'gotomall', floor:'B1', source,
  items:pairs.map(([name,shape]) => ({name,shape})),
});

export const gotoSignedGoods = [
  sign(['슈퍼몬스터','슈퍼몬스터 반포고투몰점'],
    'https://gotomall.kr/stores/e412797f-0c46-440d-be80-eff80fe44624',
    ['떡볶이','tteokbokki'], ['수제 튀김','tempura']),
  sign(['쇼부','쇼부일본라멘전문점'], menu,
    ['소유라멘','noodles'], ['미소라멘','noodles'], ['사케동 연어덮밥','salmonrice']),
  sign(['인사동칼국수만두','인사동칼국수'], menu,
    ['뚝배기만두전골','hotpot'], ['인사동칼국수','noodles'], ['감자옹심이','soup']),
  sign(['반포메밀집'], menu,
    ['물막국수','soba'], ['비빔막국수','soba'], ['들기름막국수','soba']),
  sign(['TONYMOLY','토니모리'],
    'https://tonymoly.com/products/get-it-tint-waterful-butter.do?i_sProductcd=TM20260914000153390',
    ['겟잇 틴트 워터풀 버터 20호 모브가나슈','lipstick']),
  sign(['오렌즈','오렌즈고투몰점'], 'https://www.o-lens.com/product/20837',
    ['더블틴트 원데이 브라운','contacts']),
  sign(['더페이스샵'], 'https://www.glowpick.com/products/104533',
    ['잉크래스팅 파운데이션 슬림핏 투고','compact']),
  sign(['프랭크버거'], 'https://www.frankburger.co.kr/html/menu_1.html',
    ['프랭크버거','burger'], ['치즈버거','burger']),
  sign(['BYC'], 'https://www.byc.co.kr/goods/goods_list.php?cateCd=012011001',
    ['선염 체크 반팔잠옷세트 NSZ1003','shirt']),
];

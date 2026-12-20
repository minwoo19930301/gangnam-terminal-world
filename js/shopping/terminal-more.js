// The same names also occur in the department store. These rows describe only
// the terminal, House of Shinsegae and hotel storefronts on the given floor.
import {gyeongbuStock} from './gyeongbu-stock.js';

const store = (place, floor, name, source, ...items) => ({
  place, floor, stores: [name], source,
  items: items.map(([name, shape]) => ({ name, shape })),
});

// Official listing confirms the two floors. Shelf selections are illustrative.
const daiso = (floor, name, ...products) => ({
  place:'gyeongbu', floor, stores:[name], example:true,
  source:'https://www.daiso.co.kr/cs/shop?name_address=%EA%B0%95%EB%82%A8',
  sourceNote:'다이소 매장 안내 · 진열 상품 예시',
  items:products.map(([name,shape,price]) => ({name,shape,price})),
});
const water = ['생수 500ml','springwater',3];
const chips = ['소금 감자칩','potatochips',5];
const cookies = ['초코칩 쿠키','chipcookies',5];

const diningGuide = 'https://www.shinsegae.com/store/restaurant.do?storeCd=SC00002';
const opening = 'https://www.shinsegaegroupnewsroom.com/house-of-shinsegae/';
const foodHall = (name, source, ...items) => ({
  ...store('centralcity', 'B1', name, source, ...items), sourceNote:'메뉴별 게임용 진열 예시',
});
export const terminalMoreGoods = [
  foodHall('키쿠카와', opening, ['장어덮밥','eelrice']),
  foodHall('슈퍼스타','https://www.shinsegaegroupnewsroom.com/superstar-paulstar-opens-at-house-of-shinsegae-gangnam/',
    ['파마산 튀일 시저샐러드','salad'], ['치즈 칠 파스타','pasta']),
  foodHall('%아라비카', diningGuide, ['아메리카노','americano'], ['아이스 라떼','icedlatte']),
  foodHall('타치바나','https://www.diningcode.com/profile.php?rid=5oCIsyNlce9g',
    ['봉골레 쇼유라멘','noodles'], ['카라구치 쇼유라멘','noodles']),
  foodHall('키보 아츠아츠', diningGuide, ['돈카츠','cutlet']),
  foodHall('미도한우함박', diningGuide, ['한우 함박스테이크','steak']),
  foodHall('혼','https://www.diningcode.com/profile.php?rid=kPgE6G4fI6VG',
    ['한우 채끝등심 스키야키','hotpot'], ['한우 채끝등심 샤브샤브','hotpot']),
  foodHall('자주한상','https://www.diningcode.com/profile.php?rid=T8JBfdYxOJQ6',
    ['미역국 반상','seaweedsoup'], ['들기름 문어국수','noodles']),
  foodHall('김수사', opening, ['모둠 초밥','sushi']),
  foodHall('미가훠궈', diningGuide, ['훠궈','hotpot']),
  foodHall('아이스크림 소사이어티','https://www.diningcode.com/profile.php?rid=IbNFj6C6dn8G',
    ['젤라또 컵','gelatocup'], ['아이스크림 콘','icecream']),
  foodHall('치폴레','https://www.hankyung.com/article/2026102780947',
    ['치킨 타코','taco'], ['샐러드','salad']),
  daiso('B1', '다이소 완구', ['미니 자동차','toycar',8], ['장난감 기차','trainset',12]),
  daiso('B1', '다이소 홈웨어', ['홈웨어 잠옷','pajamas',10], ['양말','socks',4]),
  daiso('B1', '다이소 여행용품', ['여행용 우산','umbrella',8], ['여행용 지갑','wallet',6]),
  daiso('B1', '다이소 뷰티', ['집게핀','hairclip',4], ['립스틱','lipstick',7], ['쿠션 팩트','compact',8]),
  daiso('B1', '다이소 주방용품', ['양손 도마','cuttingboard',8], ['수저 세트','cutlery',6], ['유리잔','glass',4]),
  daiso('B1', '다이소 스낵 · 간식', chips, cookies, ['과일 젤리','gummybag',4],
    ['밀크 초콜릿','chocolate',5], water),
  daiso('1F', '다이소 강남고속버스터미널2호점', water, cookies, chips,
    ['여행용 우산','umbrella',8], ['밴드 수첩','book',5], ['클립 볼펜','pen',3]),
  // These guides identify the stores. No branch-specific product could be established.
  store('gyeongbu', '1F', '데일리햇', 'https://exterminal.co.kr/main_floor/main_floor.html'),
  store('shinsegae', 'B1', '고메시푸드', 'https://www.shinsegae.com/store/floor.do?storeCd=SC00002'),
  {...store('gyeongbu', 'B1', '에디슨', 'https://kawsc.or.kr/sub05/office_map.html',
    ['개인 도장', 'namestamp']), sourceNote:'경부선 지하 매장 간판과 한국인장협회 점포 안내'},
  {...store('jwmarriott', 'B2', '마르퀴스 스파 레스토랑',
    'https://cooknchefnews.com/amp/1065605719653100',
    ['쇠고기 미역국 반상','seaweedsoup'], ['황태 해장국 반상','soup']),
    sourceNote:'스파 레스토랑 반상 출시 당시 메뉴'},
  store('shinsegae', '8F', '상품권숍 · 고객서비스센터 (신한·삼성·BC카드)',
    'https://www.shinsegae.com/service/membership/certificate.do',
    ['신세계 지류상품권 1만원권 모형','ticket']),
  {...store('centralcity', '1F', '와인셀라',
    'https://www.shinsegaegroupnewsroom.com/shinsegae-department-store-chuseok-wine-collection/',
    ['도멘 르로아 끌로 드 부조 그랑 크뤼 1998', 'winebottle'],
    ['도멘 아르망 루쏘 샹베르땅 그랑 크뤼 2000', 'winebottle']), sourceNote:'2026년 추석 컬렉션 소개 상품 · 현 재고 미확인'},
  store('centralcity', '1M', '분더샵 메자닌',
    'https://deptmapp.shinsegae.com/magazine/view.do?magSeq=964&pSeq=2238',
    ['테일러 스테이션 맞춤 셔츠', 'shirt'], ['크루치아니 니트', 'knitwear']),
  store('centralcity', '1M', '자이푸르 러그',
    'https://www.shinsegaegroupnewsroom.com/luxury-art-interior-demand-gangnam/',
    ['핸드메이드 오더메이드 러그', 'wovenrug']),
  // These printed items are ordinary inventory in the game wallet.
  store('gyeongbu', '1F', '드림로또', 'https://lottologics.com/nearby-stores/고속터미널역',
    ['로또 6/45 용지 모형','ticket']),
  store('gyeongbu', '1F', '로또앤담배', 'https://lottodb.net/places/locality/서울/서초구/반포동/',
    ['로또 6/45 용지 모형','ticket']),
  store('gyeongbu', 'B1', '다모와토토', 'https://www.lottonews.kr/lotto/stores/seoul/seocho-gu/',
    ['연금복권 용지 모형','ticket']),
  ...gyeongbuStock,
  store('gyeongbu', 'B1', '신세계 팩토리 스토어',
    'https://www.shinsegae.com/factoryStore/shop.do?storeCd=FC00004',
    ['아디다스 슈즈', 'shoe']),
  store('gyeongbu', 'B1', '빽스',
    'https://bbags.co.kr/',
    ['리쥬웨빙토트 Small', 'handbag'], ['트리플버튼미니지갑', 'wallet']),
  store('gyeongbu', 'B1', '미대오빠',
    'https://www.diningcode.com/profile.php?rid=xdXzyLcMDUAT',
    ['드로잉세트 · 커피와 색연필 체험', 'ticket'], ['소이라떼', 'coffee']),
  store('gyeongbu', '1F', '스테이스튜디오',
    'https://www.editsales.com/house-brand-paletteon.html',
    ['팔레트온 Entire i C1 안경테', 'eyeglasses'], ['팔레트온 Heartless C1 안경테', 'eyeglasses']),
  store('gyeongbu', '1F', '티월드',
    'https://shop.tworld.co.kr/buyproc/prod-detail?categoryId=20010014&productGrpId=000007372&stepSeq=1',
    ['갤럭시 S26 256GB 코발트 바이올렛', 'smartphone']),
  store('gyeongbu', 'B1', '다이소 디즈니 · 계산하는 곳',
    'https://www.daiso.co.kr/brand/product/season/2',
    ['위니 더 푸 유리 머그잔', 'milkglass'], ['위니 더 푸 뉴본 머그컵', 'mug']),
  store('gyeongbu', 'B1', '다이소 홈·욕실·청소용품',
    'https://www.daiso.co.kr/brand/product/season/174',
    ['불가마 사우나 목욕 바구니', 'basket'], ['불가마 사우나 욕실 정리함', 'storagebin']),
  store('jwmarriott', '1F', '아뇨나',
    'https://m.businesspost.co.kr/news/articleView.html?num=363860',
    ['캐시미어 지블리노 스카프', 'scarf'], ['캐시미어 립스틱 져지 니트', 'knitwear']),
  store('jwmarriott', '2F', '타마유라 티 바',
    'https://tamayura.jwmarriottseoul.com/ko/our-menus',
    ['타마유라 수제 화과자와 맛차', 'tea']),
];

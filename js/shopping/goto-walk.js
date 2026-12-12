// November walk and blog photographs establish what was on display that day.
// Unit numbers in the older walk annotations sometimes differ from the operator directory.
const directory = id => 'https://gotomall.kr/stores/' + id;
const walkLog = 'https://github.com/minwoo19930301/gangnam-terminal-world/blob/4551946f7026f64b45947748f9cb9521cfff741b/data/research/gotomall.json';
const novemberVisit = 'https://blog.naver.com/s9917104/224463975835';
const walkDate = '2026.11.07 보행 사진 속 진열 품목';
const blogDate = '2026.11 방문 사진 속 진열 품목';

function display(stores, source, sourceNote, ...products) {
  return {
    stores, place: 'gotomall', floor: 'B1', source, sourceNote, example: true,
    items: products.map(([name, shape, productSource]) =>
      productSource ? {name, shape, source: productSource} : {name, shape}),
  };
}

export const gotoWalkGoods = [
  display(['주얼리 하우스'], 'https://www.localnaeil.com/News/View/641446/10',
    '2019년 매장 취재에 기록된 진열 품목',
    ['목걸이','jewelry'], ['팔찌','bracelet'], ['반지','ring']),
  // Photo 01: a cream quilted jacket on a mannequin directly below the Bazaar sign.
  // Photo 40: the pang pang clothing rack. The similarly named B/C-046 shop lists shoes.
  display(['Bazaar'], novemberVisit, blogDate, ['경량 패딩 재킷', 'puffer']),
  display(['pang pang'], 'https://blog.naver.com/gomshol/224462640329', blogDate,
    ['앞단을 묶는 긴팔 블라우스', 'shirt'], ['브이넥 니트 상의', 'knitwear']),
  display(['에이팔육', 'A86 에이팔육', 'A86'],
    directory('c3d82031-4206-44b8-a11b-b35bd8fcd6dd'), blogDate,
    ['브이넥 상의', 'shirt', 'https://blog.naver.com/hello_112233/224464584371']),
  // Photo 16: the printed price cards carry the Monologue name on the rack itself.
  display(['모놀로그', 'Monologue'], directory('8566f24e-510e-4502-be8e-d4eac7fc480f'), blogDate,
    ['터틀넥 니트', 'knitwear', novemberVisit], ['패딩 재킷', 'puffer', novemberVisit]),
  // IMG_0226–0230 film the south aisle in sequence, including the store nameplates.
  display(['비엔나'], directory('ed154a69-4458-4ccb-aa00-eba7a89eedc8'), walkDate,
    ['앵클부츠', 'ankleboot'], ['스니커즈', 'shoe']),
  display(['나무'], directory('27dab131-e178-4d77-a6ed-32c666140a26'), walkDate,
    ['체크 재킷', 'jacket'], ['긴팔 니트', 'knitwear']),
  // IMG_0228 reads 선경아트. The earlier write-up transcribed 경 as 정.
  display(['선경아트', '선경아트.(구)진흥조화', '선정아트'], directory('d02c9511-3fcb-4c9b-9884-0eeb7b934f00'),
    '매장 인터뷰와 2026.11 보행 사진 속 품목',
    ['조화 꽃다발', 'bouquet', 'https://www.seoul.co.kr/news/society/2023/02/14/20230214500171'],
    ['크리스마스트리 장식 볼 세트', 'ornamentset', walkLog + '#L2679']),
  display(['GREY 101'], directory('65840cc5-21bf-491d-a50e-b7eb66eeb522'), walkDate,
    ['행거에 걸린 여성 상의', 'shirt']),
  // The close-up sign reads both 마이 and mai. The orange counter clearly holds tableware.
  display(['마이', 'mai'], directory('8359f3d4-40e9-457f-a629-0b2aebf60e5c'), walkDate,
    ['밥공기', 'bowl'], ['도자기 접시', 'plate'], ['머그잔', 'mug']),
  // The 2025 photo has flowering moth orchids in pots under the sign. The operator
  // still lists the florist at B-122; the variety is based on that photograph.
  display(['숲으로'], directory('89e06a2a-7e8b-457b-849e-d18acb07242a'),
    '2025.03 방문 사진 속 진열 품목',
    ['호접란 화분', 'pottedorchid', 'https://blog.naver.com/through_101/223788931374']),
  // IMG_0234: the knit tops are at the rich sign on the D side. B-091 리치(Rich)
  // is a different accessories shop and is intentionally absent from the aliases.
  display(['리치', 'rich'], directory('33ff6ba6-fbe1-45f8-8ac6-da25bf23819a'), walkDate,
    ['긴팔 니트', 'knitwear']),
  display(['마요', 'MAYO'], directory('f75727e8-6679-4229-af1d-5aa9d2fac144'), walkDate,
    ['문에 거는 크리스마스 리스', 'wreath', walkLog + '#L5866']),
  display(['나무샘'], directory('dfda3cbe-37c1-4c23-8d8e-93d9dedacda6'), walkDate,
    ['등받이 원목 의자', 'chair']),
];

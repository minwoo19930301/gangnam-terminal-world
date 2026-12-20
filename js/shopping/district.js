// Unnamed Gotomall stalls are modelled by trade. Keep these examples separate
// from a named merchant's sourced signature range and identify them in the UI.
const gotoGuide = 'https://gotomall.kr/stores?view=all';
const stall = (store, ...pairs) => ({stores:[store], place:'gotomall', example:true,
  items:pairs.map(([name,shape]) => ({name,shape})), source:gotoGuide});

const jwDining = 'https://www.marriott.com/ko/hotels/seljw-jw-marriott-hotel-seoul/dining/';
const hotel = (stores, ...products) => ({place:'jwmarriott', stores, source:jwDining,
  items:products.map(([name,shape]) => ({name,shape}))});

export const districtGoods = [
  hotel(['플레이버즈','플레이버즈 다이닝'], ['뷔페 이용권','ticket']),
  hotel(['타마유라','타마유라 스시 바'], ['에도마에 스시','sushi']),
  hotel(['타마유라 데판야키'], ['데판야키 코스','steak']),
  hotel(['파티세리 · 티 바'], ['프렌치 페이스트리','pastry'], ['수제 초콜릿','chocolate']),
  hotel(['더 마고 그릴'], ['그릴 스테이크','steak'], ['와인','bottle']),
  hotel(['더 라운지','더 라운지 바'], ['딤섬','dumplings'], ['프리미엄 티','tea']),
  hotel(['모보 바','모보 바 테라스'], ['시그니처 칵테일','glass']),

  { stores:['에이스플라워'], place:'lebon', source:'https://www.aceflower.kr/',
    items:[{name:'수입 장미',shape:'cutrose'},{name:'수국',shape:'hydrangea'}] },
  { stores:['예성쥬얼리'], place:'lebon', source:'https://localview.co.kr/store/detail.asp?seq=104352883',
    items:[{name:'커플링',shape:'ring'}] },
  // These are market-level examples; the visitor documented a diamond set at the market.
  ...['아뜨리에주얼리','에덴쥬얼리','홍보석','그랑프리','승보주얼리','에스더','사라쥬얼리','영쥬얼리',
    '쥬얼리예보','삼보사','보다쥬얼리','러브스톤','삼정보석','윤보석','비비드','금보사','실비아쥬얼리',
    '코아주얼리','라보떼주얼리'].map(name => ({stores:[name], place:'lebon', example:true,
      source:'https://robotisart.tistory.com/entry/고속터미널-강남귀금속타운-결혼-예물-다이아반지-다이아목걸이-다이아귀걸이-다이아셋트-가격',
      items:[{name:'예물 반지',shape:'gemring'},{name:'예물 목걸이',shape:'jewelry'}]})),
  stall('여성의류',['니트 상의','knitwear'],['재킷','jacket']),
  stall('남성의류',['셔츠','shirt'],['재킷','jacket']),
  stall('아동복',['아동 티셔츠','shirt']),
  stall('액세서리',['목걸이','jewelry']),
  stall('가방·잡화',['핸드백','handbag'],['지갑','wallet']),
  stall('모자·스카프',['모자','hat'],['스카프','scarf']),
  stall('구두·신발',['신발','shoe']),
  stall('화장품',['립스틱','lipstick']),
  stall('양말·스타킹',['양말','socks']),
  stall('휴대폰 액세서리',['휴대폰 케이스','phonecase']),
  stall('침구·이불',['이불','textile'],['베개','pillow']),
  stall('침구',['이불','textile']),
  stall('커튼·쿠션',['커튼','curtain'],['쿠션','pillow']),
  stall('모자·양말',['모자','hat'],['양말','socks']),
  stall('분식',['떡볶이','tteokbokki'],['김밥','gimbap']),
  stall('김밥 · 분식',['김밥','gimbap']),
  stall('국수 · 만두',['국수','noodles'],['만두','dumplings']),
  stall('냉면',['냉면','noodles'],['만두','dumplings']),
  stall('비빔밥',['비빔밥','bibimbap']),
  stall('냉면 · 비빔밥',['냉면','noodles'],['비빔밥','bibimbap']),
  stall('도넛',['찹쌀도넛','donut']),
  stall('도넛 · 꽈배기',['도넛','donut']),
  stall('떡볶이 · 튀김',['떡볶이','tteokbokki'],['튀김','tempura']),
  stall('돈가스',['돈가스','cutlet'],['우동','noodles']),
  stall('카페',['커피','coffee']),
  stall('디저트 · 음료',['커피','coffee'],['케이크','cake']),
  stall('조화·꽃',['꽃다발','bouquet']),
  stall('인테리어 소품',['꽃병','vase']),
  stall('그림·액자',['액자','frame']),
  stall('그릇·주방용품',['접시','plate'],['머그잔','mug']),
];

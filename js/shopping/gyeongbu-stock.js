// Store and floor identities use the terminal operator's guide. The packaged lines
// are the manufacturer's range; exact shelf order and today's branch stock are unknown.
const emartItem = id => 'https://emart.ssg.com/item/itemView.ssg?itemId=' + id;
const item = (name, shape, source, price) => ({name, shape, source, price});
const grocery = (name, shape, id, price) => item('노브랜드 ' + name, shape, emartItem(id), price);
const snacks = [
  grocery('밀크초콜릿 90g','nbmilkwrap','1000532501707',5),
  grocery('감자칩 사워크림&어니언 160g','nbchipcan','1000414228583',5),
  grocery('자색고구마칩 160g','nbyamcan','1000414229865',5),
  grocery('초코칩쿠키 400g','nbcookies','1000544935791',8),
];
const pantry = [
  grocery('쌀밥 한 공기 즉석밥 210g','nbricetray','1000014210643',4),
  grocery('홈스타일 토마토 스파게티 소스 400g','nbtomato','1000018071327',7),
  grocery('미네랄워터 무라벨 500ml × 20병','nbwatercase','1000043901192',10),
];
const household = [
  grocery('미니 미용티슈 230매 × 6입','nbtissues','1000208976109',9),
  grocery('도톰한 물티슈 100매','nbwipes','1000051612209',4),
  grocery('주방세제 1L','nbdishsoap','1000018675888',7),
];

const noBrandNote = '이마트 공식 상품 · 터미널점 재고와 매대 배치는 추정';
const groceryCounter = (name, items) => ({
  place:'gyeongbu', floor:'B1', stores:[name], source:items[0].source, sourceNote:noBrandNote, items,
});
export const noBrandSections = [
  groceryCounter('노브랜드 · 과자',snacks),
  groceryCounter('노브랜드 · 간편식·생수',pantry),
  groceryCounter('노브랜드 · 생활용품',household),
];
const branchMenu = rid => 'https://www.diningcode.com/profile.php?rid=' + rid;
const dunkinMenu = 'https://app.passorder.co.kr/normal/6ebd658b-21f6-4176-801b-7a5582508a59';
export const quickMeals = [
  item('고추장제육삼각김밥','onigiri','https://emart24.co.kr/goods/ff?category_seq=41',6),
  item('뉴전주비빔참치마요삼각김밥','onigiri','https://emart24.co.kr/goods/ff?category_seq=41',6),
];
const convenience = {
  place:'gyeongbu', source:'https://emart24.co.kr/goods/ff?category_seq=41',
  sourceNote:'이마트24 공식 상품 · 지점별 재고 미확인',
  items:[
    ...quickMeals,
    item('이프레쏘 핫 아메리카노','americano','https://emart24.co.kr/press/971',6),
    item('이프레쏘 아이스 아메리카노','icedcoffee','https://emart24.co.kr/press/971',6),
  ],
};
const counter = (name, source, rows) => ({
  stores:[name], place:'gyeongbu', floor:'1F', source,
  sourceNote:'고속터미널점 메뉴 · 게임용 진열 모형',
  items:rows.map(([label,shape,price])=>item(label,shape,source,price)),
});

// Match the tenant signs and the products visible in the operator's floor
// photographs. Repeated, unnamed bays use only the floor's product categories.
function showroom(floor,store,photo,products,example=false) {
  return {place:'gyeongbu',floor,stores:[store],source:'https://exterminal.co.kr/images/'+photo,
    example,sourceNote:example?'운영사 층별 사진 · 개별 매대 상품 예시':'운영사 현장 사진에 보이는 진열 · 현재 재고 미확인',
    items:products.map(([name,shape])=>({name,shape}))};
}
const wholesaleStock = [
  showroom('2F','연희침구','n_floor02.jpg',[['꽃무늬 누비이불','textile'],['줄무늬 쿠션','pillow']]),
  showroom('2F','침구 · 홈패션 도매 매대','n_floor02.jpg',[['누비이불','textile'],['침구 쿠션','pillow']],true),
  showroom('4F','무지개장식','n_floor04-new-2.jpg',[['묶음 주름 커튼','curtain'],['무늬 속커튼','curtain']]),
  showroom('4F','커튼 · 원단 도매 매대','n_floor04-new-1.jpg',[['주름 커튼','curtain'],['홈패션 원단','textile']],true),
  showroom('6F','면사 · 울사와 아동 드레스','floor06.jpg',[
    ['면사 실타래','cottonskein'],['울사 실타래','woolskein'],['아동 드레스','dress']]),
  showroom('6F','아동복 · 의류 도매 매대','floor06.jpg',[['리본 아동 드레스','dress'],['아동 티셔츠','shirt']],true),
  showroom('7F','신사복 · 넥타이 도매 매대','floor07.jpg',[['정장 재킷','jacket'],['사선 줄무늬 넥타이','reppnecktie']],true),
  showroom('8F','여성복 · 의류 도매 매대','floor08.jpg',[['칼라 외투','coat'],['니트 카디건','cardigan'],['여성 바지','trousers']],true),
];
export const hallCounters = [
  {...convenience, stores:['이마트24(1호)','이마트24(4호)','이마트24 2호점'], floor:'1F'},
  {...convenience, stores:['이마트24 5호점'], floor:'B1'},
  counter('던킨',dunkinMenu,[
    ['페이머스 글레이즈드','donut',5],['스트로베리 필드','strawberrydonut',6],['바바리안필드','custarddonut',6],
  ]),
  counter('노브랜드 버거',branchMenu('foreDW0YWdB7'),[
    ['그릴드불고기','burger',10],['미트마니아','burger',12],['트리플 맥앤치즈 버거','burger',12],
    ['NBB 시그니처 세트 · 감자튀김(M)·N콜라 355ml','nbburgermeal',16],
  ]),
  counter('파스쿠찌',branchMenu('Ufu9LEMXXXpK'),[
    ['골드브루 아메리카노','icedcoffee',6],['골드브루 밀크티','tea',7],['골드브루 라떼','icedlatte',7],
  ]),
  counter('아메리칸트레일러',branchMenu('4CMfzknZ27Uk'),[
    ['오렌지주스','juice',7],['자몽주스','juice',7],['레몬에이드','juice',7],['모히토커피 라떼','icedlatte',8],
  ]),
];
export const gyeongbuStock = [
  groceryCounter('노브랜드',[...snacks,...pantry,...household]),
  ...noBrandSections,...hallCounters,...wholesaleStock,
];

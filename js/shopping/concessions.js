// The floor plan abbreviates these concessions to a brand name. Each source links
// to its representative product or collection. Prices are in-game coins.
const diorMen = {
  name: '디올 남성',
  // https://www.dior.com/fashion/stores/en_cy/south-korea/seoul/176-sinbanpo-ro-899192
  source: 'https://www.dior.com/ko_kr/fashion/discover/oblique-jacquard-card-holders-for-men',
  items: [{name: '새들 2단 카드 지갑 · 디올 오블리크', shape: 'wallet', price: 15}],
};

const louisVuittonShoes = {
  name: '루이비통 슈즈',
  // The Gangnam guide lists shop 9020000277 as 루이비통 슈즈, 백화점 4층.
  // https://www.shinsegae.com/store/floor.do?storeCd=SC00002
  source: 'https://kr.louisvuitton.com/kor-kr/products/lv-archlight-sneaker-nvprod810023v/1A43L9',
  items: [{name: 'LV 아치라이트 스니커즈', shape: 'shoe', price: 15}],
};

const celineMen = {
  name: '셀린느 남성',
  // https://stores.celine.com/ko_kr/seoul/176-sinbanpo-ro-seocho-gu-0001308
  source: 'https://www.celine.com/ko-kr/남성/의류/재킷-및-트라우저/테디-재킷---텍스처드-울-RV1X7896C.38NO.html',
  items: [{name: '테디 재킷 · 텍스처드 울', shape: 'jacket', price: 34}],
};

const concessions = new Map([
  ['4F:루이비통', louisVuittonShoes], ['4F:루이비통슈즈', louisVuittonShoes],
  ['6F:디올', diorMen], ['6F:디올남성', diorMen],
  ['6F:셀린느', celineMen], ['6F:셀린느남성', celineMen],
]);

export function findConcession(store, place, floor) {
  if (place !== 'shinsegae' || !store) return null;
  const name = store.normalize('NFKC').replace(/[\s()]/g, '');
  return concessions.get(floor + ':' + name) ?? null;
}

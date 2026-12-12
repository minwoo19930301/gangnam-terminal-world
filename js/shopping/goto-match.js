// These unnumbered, photographed signs are documented in data/research/gotomall.json.
// The directory key retrieves stock only. The scene does not establish a unit for these positions.
const photographedSigns = new Map([
  ['EDIYA COFFEE', ['중앙광장 상점', 'G-032', '이디야커피']],
  ['얌샘김밥', ['서편 푸드코트', 'G-020', '얌샘김밥 반포고투몰점']],
  ['쇼부', ['동편 푸드코트', 'T-019', '쇼부일본라멘전문점']],
  ['COMPOSE COFFEE', ['동편 푸드코트', 'T-014', '컴포즈 카페']],
  ['A86 에이팔육', ['', 'A-086', '에이팔육']],
  ['GREY 101', ['', 'C-115', 'GREY 101']],
  ['rich', ['', 'D-140', '리치']],
  ['MAYO', ['', 'T-039', '마요']],
  ['나무샘', ['', 'T-046', '나무샘']],
]);

const unitPlate = /^(?:(?:서편|동편) )?([A-DGT])-(\d{3}(?:-\d+)?(?:[·,]\d{3}(?:-\d+)?)*)$/;

function counter(merchant, floor, unit, approximate) {
  const name = merchant.name;
  const action = merchant.items.length ? '상품 보기' : '점포 안내';
  return {shop:name, merchant, zone:{name, place:'gotomall', floor, unit, approximate}, label:name + ' · ' + action};
}

export function matchGotoUnit(zone, byUnit, tradeSigns, norm) {
  const sub = zone.sub ?? '';
  const plate = unitPlate.exec(sub.split(' · ')[0]);
  if (!plate) {
    const sign = photographedSigns.get(zone.name);
    if (!sign || sign[0] !== sub) return null;
    const merchant = byUnit.get(sign[1]);
    if (!merchant?.stores.includes(sign[2])) return null;
    return counter(merchant, zone.floor, undefined, false);
  }

  const [, row, numbers] = plate;
  const units = numbers.split(/[·,]/).map(number => row + '-' + number);
  const merchant = byUnit.get(units[0]);
  if (!merchant || !units.every(unit => byUnit.get(unit) === merchant)) return null;
  const inferred = tradeSigns.has(zone.name) && sub === plate[0];
  if (inferred && !merchant.trades.some(trade => tradeSigns.get(zone.name).includes(trade))) return null;
  if (!inferred) {
    const clean = text => norm(text).replace(/[()]/g, '');
    const title = clean(zone.name);
    const matches = merchant.stores.some(name =>
      [name, ...name.split(/[()]/)].some(alias => alias && clean(alias) === title));
    if (!matches) return null;
  }
  return counter(merchant, zone.floor, row + '-' + numbers.replace(/,/g, '·'), inferred || sub.endsWith(' · 위치 추정'));
}

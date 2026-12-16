// Keep the original jacket, makeup and necklace keys for existing purchases.
const slots = {
  jacket: ['상의', 'jacket','shirt','knitwear','stripedshirt','sweatshirt','cardigan','puffer',
    'vest','coat','hoodie','dress','blouse','hanbok','pajamas','sleeveless'],
  bottom: ['하의', 'jeans','trousers','bermudas','skirt'],
  shoes: ['신발', 'shoe','ankleboot','clog','loafer'],
  necklace: ['목걸이', 'ballpendant','jewelry'],
  earrings: ['귀걸이', 'earrings','piercingstuds'],
  bracelet: ['팔찌', 'bracelet','tennisbracelet'],
  ring: ['반지', 'ring','crownring','fishring','fivestonering','gemring'],
  watch: ['시계', 'watch','runningwatch'],
  glasses: ['안경', 'eyeglasses'],
  hat: ['모자', 'hat'],
  hairclip: ['머리핀', 'hairclip'],
  scarf: ['스카프', 'scarf'],
  makeup: ['립', 'lipstick'],
  complexion: ['베이스', 'compact','skincare','birchsunscreen'],
};
export const slotLabels = Object.fromEntries(Object.entries(slots).map(([slot,[label]]) => [slot,label]));
const shapeSlot = new Map(Object.entries(slots).flatMap(([slot,[, ...shapes]]) => shapes.map(s => [s,slot])));
export const slotOf = item => shapeSlot.get(item?.shape) ?? null;
export const fullLength = shape => shape === 'dress' || shape === 'hanbok';
export const usesJacket = look => !!look.jacket && !['sleeveless','vest'].includes(look.jacketShape);
export const itemKey = line => JSON.stringify([line.merchant, line.place, line.floor, line.unit, line.name]);

export function wearLabel(item, equipped = false) {
  const slot = slotOf(item);
  if (!slot) return '';
  if (slot === 'makeup' || slot === 'complexion') return equipped ? '화장 지우기' : '화장하기';
  if (equipped) return '착용 해제';
  if (slot === 'shoes') return '신발 신기';
  return slotLabels[slot] + (slot === 'jacket' || slot === 'bottom' ? ' 입기' : ' 착용');
}

// Read explicit colours first. For products without a colour in their name,
// the store and product identify a stable swatch across tabs and sessions.
const metals = [0xf5ce85,0xe4e6ed,0xe6ac96];
const palette = {
  jacket: [0x374f70,0x89694d,0x385d52,0x83494c,0x393943,0x905e70],
  bottom: [0x49434b,0x887362,0x454b60,0x4a584b],
  jeans: [0x263b57,0x303339,0x6787a3],
  shoes: [0x403a38,0x78492b,0x526681,0x783142],
  glasses: [0x403632,0x765143,0x393947],
  scarf: [0x7c263f,0x384f70,0xcbac78],
  hairclip: [0x973c58,0x4c776f,0xc59645],
  hat: [0x353e54,0x873044,0xb7986d],
  makeup: [0xb33352,0xaf3840,0xc45755,0xa9335a],
  complexion: [0xd58b78,0xe29787,0xd18476],
};
const namedColours = [
  [/블랙|검정|검은|black/i,0x25252b], [/화이트|아이보리|흰색|white/i,0xede8db],
  [/네이비|남색|navy/i,0x283551], [/그레이|회색|gray|grey/i,0x747478],
  [/브라운|갈색|brown/i,0x71462e], [/베이지|beige/i,0xc1a281],
  [/핑크|분홍|pink/i,0xcf8596], [/레드|빨강|red\b/i,0xb03340],
  [/그린|초록|green/i,0x2b6554], [/블루|파랑|blue/i,0x415f94],
];
function swatch(item,slot) {
  const colors = palette[item.shape] ?? palette[slot] ?? metals;
  const name = item.name;
  if (colors === metals) {
    if (/실버|화이트|백금|스틸|플래티넘/.test(name)) return metals[1];
    if (/핑크|로즈/.test(name)) return metals[2];
    if (/골드|금|18K|14K/i.test(name)) return metals[0];
  } else if (slot === 'makeup') {
    if (/레드|루비/.test(name)) return 0xb12436;
    if (/모브|플럼/.test(name)) return 0x9c3e60;
    if (/코랄|피치/.test(name)) return 0xd96a59;
  } else if (slot !== 'complexion') {
    const match = namedColours.find(([pattern]) => pattern.test(name));
    if (match) return match[1];
  }
  let hash = 0;
  for (const ch of itemKey(item)) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return colors[hash % colors.length];
}

// A one-piece and separate bottoms share the same silhouette. Use the
// same rule for a temporary try-on and the transaction which saves it.
export function outfitWith(bag, item) {
  const slot = slotOf(item);
  if (!slot) return bag.equipped;
  const outfit = {...bag.equipped, [slot]:itemKey(item)};
  if (fullLength(item.shape)) delete outfit.bottom;
  if (slot === 'bottom' && outfit.jacket) {
    const current = bag.items.find(line => itemKey(line) === outfit.jacket);
    if (fullLength(current?.shape)) delete outfit.jacket;
  }
  return outfit;
}

export function appearance(bag, preview) {
  const out = { female:!!bag.female };
  const outfit = outfitWith(bag,preview);
  const equipped = new Map(bag.items.map(line => [itemKey(line),line]));
  for (const slot of Object.keys(slots)) {
    const item = slotOf(preview) === slot ? preview : equipped.get(outfit[slot]);
    out[slot] = !!item;
    out[slot+'Shape'] = item?.shape;
    if (slot === 'glasses' && /선글라스|sunglass/i.test(item?.merchant ?? '')) out.glassesShape = 'sunglasses';
    out[slot+'Color'] = item ? swatch(item,slot) : undefined;
  }
  return out;
}

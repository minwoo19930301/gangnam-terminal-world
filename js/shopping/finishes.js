// Match the sRGB colours and material names in shopping-goods/geometry.py.
// One swatch drives the rack's GLB, the individual preview and the skinned
// garment. The merchant, unit number and the player's gender never dye it.
const colours = {
  chalk:0xf4ebdb, cream:0xe9cf9f, wheat:0xd5a365, toast:0x9f6235, saffron:0xf1ba43,
  cocoa:0x55342e, espresso:0x34282a, wine:0x7c3944, rose:0xe2a6a2, pesto:0x42664d,
  olive:0xadb974, turquoise:0x6faba7, celadon:0x9db8aa, stone:0xb6ada4, ink:0x293138,
  navy:0x344660, denim:0x637d96, lavender:0xab95b3, pearl:0xe9e5db, gold:0xc69e60,
  steel:0xa4b2b4, brass:0xae8148, silver:0xc4cbce,
};

// [main material, contrasting detail]. Hardware, stitching and soles retain
// their own colours when the catalogue specifies a different colourway.
const materials = {
  jacket:['navy','denim'], coat:['toast','wheat'], puffer:['navy','steel'],
  shirt:['turquoise','celadon'], cardigan:['celadon','cream'], vest:['cocoa','wheat'],
  stripedshirt:['pearl','navy'], hoodie:['denim','cream'], dress:['wine','rose'],
  blouse:['pearl','chalk'], pajamas:['denim','chalk'], hanbok:['rose','chalk'],
  knitwear:['lavender','rose'], sweatshirt:['celadon','pesto'], sleeveless:['pearl','stone'],
  jeans:['denim','wheat'], trousers:['stone','pearl'], bermudas:['wheat','cream'], skirt:['olive','pesto'],
  shoe:['denim','chalk'], loafer:['cocoa','espresso'], ankleboot:['cocoa','espresso'], clog:['turquoise','ink'],
  hat:['navy','denim'], hairclip:['ink','navy'], scarf:['wine','wheat'], eyeglasses:['brass','cocoa'],
  lipstick:['wine'], watch:['steel'], runningwatch:['saffron'],
  ring:['gold'], crownring:['gold'], fishring:['gold'], gemring:['silver'], fivestonering:['silver'],
  earrings:['gold'], piercingstuds:['gold'], bracelet:['gold'], tennisbracelet:['silver'],
  ballpendant:['gold'], jewelry:['gold'],
};

const named = [
  [/블랙|검정|검은|black|인코텍스 슬림핏 트리코치노 팬츠|헤일로 퍼포먼스 후디/i,0x25252b],
  [/오프화이트|아이보리|ivory/i,colours.pearl], [/화이트|흰색|white/i,0xf7f7f5],
  [/네이비|남색|navy/i,colours.navy], [/차콜|charcoal/i,0x414349],
  [/그레이|회색|gray|grey/i,0x85858b], [/브라운|갈색|brown/i,0x71462e],
  [/베이지|beige/i,0xc1a281], [/크림|cream/i,0xefe2be], [/세이지|sage/i,0x93a18b],
  [/핑크|분홍|pink/i,0xcf8596], [/레드|빨강|red\b/i,0xb03340],
  [/카키|khaki/i,0x6e7351], [/그린|초록|green/i,0x2b6554],
  [/블루|파랑|blue/i,0x415f94], [/옐로|노랑|yellow/i,0xf1ba43],
  [/버건디|와인|burgundy/i,colours.wine], [/오렌지|주황|orange/i,0xe67d40],
  [/라벤더|lavender/i,colours.lavender], [/퍼플|보라|purple/i,0x79528a],
  [/민트|mint/i,0x99cbbc], [/(?:^| )틸(?: |$)|teal/i,0x287477],
];
function namedDye(shape, material, name) {
  if (shape === 'lipstick') {
    if (/레드|루비/.test(name)) return 0xb12436;
    if (/모브|플럼/.test(name)) return 0x9c3e60;
    if (/코랄|피치/.test(name)) return 0xd96a59;
    if (/핑크|로즈/.test(name)) return 0xc8607e;
    return 0xb33352;
  }
  if (['gold','silver','steel'].includes(material)) {
    if (/실버|화이트|백금|스틸|플래티넘/.test(name)) return 0xe4e6ed;
    if (/핑크|로즈/.test(name)) return 0xe6ac96;
    if (/골드|금|18K|14K/i.test(name)) return colours.gold;
  }
  return named.find(([pattern]) => pattern.test(name))?.[1];
}
export function finishOf({shape, name = ''}) {
  const pair = materials[shape];
  if (!pair) return null;
  const [material, detail] = pair;
  const original = colours[material];
  const color = namedDye(shape,material,name) ?? original;
  return {material, original, color, detail, trim:colours[detail]};
}

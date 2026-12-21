// Search by the garment in stock, without changing product names or saved bag keys.
// Plain substring matches for 치마 and 바지 also find 참치마요 and 바지락칼국수.
const terms = {
  skirt: ['하의', '치마', '스커트'],
  jeans: ['하의', '바지', '팬츠', '청바지', '데님팬츠'],
  trousers: ['하의', '바지', '팬츠', '긴바지'],
  bermudas: ['하의', '바지', '팬츠', '반바지', '버뮤다팬츠', '쇼츠'],
  hat: ['모자'],
  shirt: ['상의'], stripedshirt: ['상의'], sweatshirt: ['상의'], blouse: ['상의'],
  sleeveless: ['상의'], vest: ['상의'], cardigan: ['상의'], knitwear: ['상의'],
  puffer: ['상의', '패딩', '패딩재킷', '재킷', '자켓'], coat: ['상의'],
  jacket: ['상의', '자켓', '재킷'],
  hoodie: ['상의', '후드티', '후드티셔츠'],
};
const shapes = new Map();
for (const [shape, names] of Object.entries(terms)) {
  for (const name of names) {
    if (!shapes.has(name)) shapes.set(name, new Set());
    shapes.get(name).add(shape);
  }
}

export const garmentNames = item => terms[item.shape] ?? [];
export const garmentShapes = query => shapes.get(query);

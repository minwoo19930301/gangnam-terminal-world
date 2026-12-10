// How the people on the streets and in the shops look: Seoul in December. Pure data and a seeded choice (no three.js
// import), so tests/people-look.mjs can check the mix without a page.
// A look gives every role of a person's mesh (js/crowd.js, tools/bake_people.mjs) a colour, as sRGB hex:
//   skin   light to medium warm East Asian tones
//   hair   mostly black and dark brown, some dyed brown or ash; grey for a few older men
//   top    by the kind of top the mesh wears: long padded coats and wool coats, puffer jackets, hoodies, suits
//   legs   jeans or slacks; shoes   sneakers (white or black), dark shoes and boots
//   accent scarf, beanie or gloves; bag   backpack or shopping bag
// The same (model, seed) always gives the same look.

// 32-bit hash to [0, 1)
const H = (a, b) => { let n = (Math.imul(a + 0x9e37, 374761393) + Math.imul(b + 17, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
// weighted pick: [[value, weight], ...]
const W = (list, u) => { let t = 0; for (const [, w] of list) t += w; let x = u * t; for (const [v, w] of list) { if ((x -= w) < 0) return v; } return list[list.length - 1][0]; };

export const SKIN = [0xf2d6c2, 0xeccab2, 0xe8c3a6, 0xe3bb9c, 0xdcb292, 0xd6aa88, 0xcfa27f, 0xc79a77];
export const HAIR = {
  black: [0x0e0c0b, 0x15110f, 0x1b1613], dark: [0x251b15, 0x2e2219],
  dyed: [0x5a3d28, 0x6b4a30, 0x7a5638], ash: [0x5f5a55, 0x6e6863, 0x4b4541], grey: [0x8b8986, 0x9d9a96, 0x6f6d6a],
};
// tops: name, colour, weight (the kind of top comes from the mesh)
export const TOPS = {
  coat: [   // long coats: the padded long coat (롱패딩) is the black or navy one, the rest wool
    ['long padded coat', 0x121315, 9], ['long padded coat', 0x1a2131, 4], ['long padded coat', 0x2a2b2e, 3], ['long padded coat', 0xe6e2d8, 1.2],
    ['wool coat', 0x8f6c49, 2], ['wool coat', 0xb9a081, 1.5], ['wool coat', 0x5b5753, 1.5], ['wool coat', 0x3b2b22, 1], ['wool coat', 0x1c1c1f, 2], ['wool coat', 0x4b2a2c, 0.6],
  ],
  raincoat: [['long padded coat', 0x121315, 6], ['long padded coat', 0x1a2131, 2], ['wool coat', 0xb9a081, 1.5], ['trench coat', 0xa58e6a, 1.5], ['long padded coat', 0xe6e2d8, 1]],
  parka: [
    ['puffer jacket', 0x121315, 8], ['puffer jacket', 0x1b2232, 3], ['puffer jacket', 0x45473b, 2], ['puffer jacket', 0xe9e7e1, 2],
    ['puffer jacket', 0xc2b195, 1.5], ['puffer jacket', 0x5c5f63, 1.5], ['puffer jacket', 0x6a2a2c, 0.5],
  ],
  hoodie: [['hoodie', 0x86888c, 3], ['hoodie', 0x151517, 3], ['hoodie', 0x1d2638, 2], ['hoodie', 0xd8d2c4, 1.5], ['fleece', 0xe4ded0, 1]],
  bomber: [['short padded jacket', 0x131416, 5], ['short padded jacket', 0x3f4234, 2], ['short padded jacket', 0x1c2333, 2], ['short padded jacket', 0x5a4636, 1], ['short padded jacket', 0xd9d3c6, 1]],
  suit: [['suit', 0x25272c, 4], ['suit', 0x1d2433, 3], ['suit', 0x141416, 2]],
};
export const LEGS = {
  jeans: [['jeans', 0x2d3b57, 4], ['jeans', 0x3c4e6c, 2], ['black jeans', 0x18191c, 3], ['slacks', 0x25262a, 2]],
  slacks: [['slacks', 0x18191c, 4], ['slacks', 0x2b2c31, 3], ['slacks', 0x55565b, 1.5], ['jeans', 0x2d3b57, 2], ['slacks', 0x8e8270, 0.6]],
};
export const SHOES = [[0xe7e5e0, 3.5], [0x151516, 4], [0x3a2a1f, 1.5], [0x7d7c79, 1]];
export const ACCENT = [[0x8a8784, 3], [0xc7b79b, 2], [0x161618, 3], [0x5b2026, 1.2], [0x1d2638, 1.5], [0x9c7a55, 1]];
export const BAG = [[0x141416, 5], [0x1d2433, 1.5], [0x55575b, 1.5], [0xb8996b, 1.2], [0xe8e5df, 1], [0x6a4a33, 0.8]];

// model: an entry of people.json (fem, top, legs, hair, sameTopLegs, older); seed: any integer
export function lookFor(model, seed) {
  const u = (k) => H(seed >>> 0, k);
  const fem = !!model.fem, older = model.hair === 'balding';
  // skin: women a little lighter on average (and the light tones are the commonest in Seoul's streets)
  const sk = Math.min(SKIN.length - 1, Math.floor((fem ? u(1) * u(1) * 0.9 + 0.02 : u(1) * 0.85 + 0.1) * SKIN.length));
  let hairKind = 'black';
  const h = u(2);
  if (older) hairKind = h < 0.55 ? 'grey' : 'black';
  else if (fem) hairKind = h < 0.55 ? 'black' : h < 0.78 ? 'dark' : h < 0.93 ? 'dyed' : 'ash';
  else hairKind = h < 0.7 ? 'black' : h < 0.9 ? 'dark' : h < 0.96 ? 'dyed' : 'ash';
  const hairs = HAIR[hairKind], hair = hairs[Math.floor(u(3) * hairs.length)];
  const tops = TOPS[model.top] || TOPS.coat, top = W(tops.map((t) => [t, t[2]]), u(4));
  const legsList = LEGS[model.legs] || LEGS.slacks, legs = model.sameTopLegs ? [top[0], top[1]] : W(legsList.map((t) => [t, t[2]]), u(5));
  return {
    skin: SKIN[sk], hair, hairKind, top: top[1], topKind: top[0], legs: legs[1], legsKind: model.sameTopLegs ? 'matching' : legs[0],
    shoes: W(SHOES, u(6)), accent: W(ACCENT, u(7)), bag: W(BAG, u(8)),
  };
}

// heights (m) by sex: Korean adults, about 1.58-1.68 for women and 1.68-1.82 for men
export const heightFor = (model, seed) => (model.fem ? 1.58 : 1.68) + H(seed >>> 0, 9) * (model.fem ? 0.1 : 0.14);

// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/vehicles/specs.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Body proportions of the everyday car types (metres, the car faces local +z, origin on the ground at
// the centre of the footprint) and the Seoul paint mix. No three.js import: js/drive/specs.js reads the
// sizes from here through js/fleet.js, and node tests/drive.mjs runs without three.js.
//
// Changes for this repo:
//   - only the saloon, the hatchback and the SUV are carried over (no pickup, patrol car or supercar)
//   - two Seoul taxis on the saloon body: the orange (꽃담황토) company cab and the white private cab,
//     each with a lettered roof sign (갓등) and a yellow plate
//   - Korean plates (plateSize), and paint colours weighted like a Seoul street
// All designs are original: no real makes, badges or logos.

const SEDAN = {
  style: 'sedan', L: 4.8, W: 1.85, H: 1.45, wb: 2.85, fo: 0.93, wr: 0.335, tw: 0.235, yb: 0.17,
  noseH: 0.8, cowlZ: 1.0, cowlH: 0.95, beltRear: 0.985, wsTopZ: 0.27, peakZ: -0.2, roofEndZ: -1.0, rwBaseZ: -1.74, tailH: 0.955,
  crownHood: 0.075, crownDeck: 0.045, crownRoof: 0.05, tumble: 0.37, barrel: 0.035, tipF: 0.72, tipR: 0.76, noseR: 0.45, tailR: 0.4,
  noseRoll: 0.62, noseDrop: 0.7, noseBulge: 0.1, tailBulge: 0.05,
  bPillarZ: -0.03, sideGlassRear: -1.34, doors: 4, rim: 'alloy', spokes: 10, mass: 1550,
};

// sign: the roof lamp's lettering, a rectangle [u0, v0, u1, v1] of the car atlas (js/cars/materials.js)
export const SIGN_UV = { taxi: [0, 0.375, 0.25, 0.5], taxiPrivate: [0.25, 0.375, 0.5, 0.5] };

export const CAR_SPECS = {
  car: SEDAN,
  hatch: {
    style: 'hatch', L: 4.25, W: 1.8, H: 1.47, wb: 2.62, fo: 0.87, wr: 0.325, tw: 0.225, yb: 0.165,
    noseH: 0.79, cowlZ: 0.86, cowlH: 0.95, beltRear: 1.03, wsTopZ: 0.14, peakZ: -0.3, roofEndZ: -1.5, rwBaseZ: -1.99, tailH: 1.0,
    crownHood: 0.07, crownDeck: 0.02, crownRoof: 0.05, tumble: 0.36, barrel: 0.035, tipF: 0.72, tipR: 0.78, noseR: 0.44, tailR: 0.34,
    noseRoll: 0.58, noseDrop: 0.72, noseBulge: 0.09, tailBulge: 0.04,
    bPillarZ: -0.12, sideGlassRear: -1.52, doors: 4, rim: 'alloy', spokes: 5, mass: 1320,
  },
  suv: {
    style: 'suv', L: 4.78, W: 1.93, H: 1.72, wb: 2.8, fo: 0.9, wr: 0.385, tw: 0.26, yb: 0.235,
    noseH: 0.93, cowlZ: 0.98, cowlH: 1.115, beltRear: 1.17, wsTopZ: 0.3, peakZ: -0.4, roofEndZ: -1.86, rwBaseZ: -2.26, tailH: 1.14,
    crownHood: 0.065, crownDeck: 0.02, crownRoof: 0.05, tumble: 0.3, barrel: 0.03, tipF: 0.7, tipR: 0.8, noseR: 0.46, tailR: 0.3,
    noseRoll: 0.46, noseDrop: 0.8, noseBulge: 0.075, tailBulge: 0.035,
    bPillarZ: -0.05, sideGlassRear: -1.8, doors: 4, rim: 'alloy', spokes: 6, cladding: true, rails: true, mass: 1950,
  },
  taxi: { ...SEDAN, style: 'taxi', rim: 'steelcap', fixedColor: 0xdc8a3e, taxiPlate: true, sign: { uv: SIGN_UV.taxi, glow: [1, 0.78, 0.45] } },
  taxiPrivate: { ...SEDAN, style: 'taxi', rim: 'steelcap', fixedColor: 0xe9eae6, taxiPlate: true, sign: { uv: SIGN_UV.taxiPrivate, glow: [1, 0.86, 0.6] } },
};
for (const k in CAR_SPECS) CAR_SPECS[k] = { ...CAR_SPECS[k], type: k };
export const CAR_TYPES = Object.keys(CAR_SPECS);

// Korean plates: the long white plate of a private car (520 x 110 mm) and the two-line yellow plate of a
// taxi (335 x 170 mm). Width, height in metres.
export const plateSize = (s) => (s.taxiPlate ? [0.335, 0.17] : [0.52, 0.11]);

// The roof sign stands this far above the roof (base and lamp box, details.js addTaxiSign).
const SIGN_H = 0.2;

// Length over the bumpers, twice the farther end from the axles' midpoint (the bumpers bulge past the nominal L,
// and the body is not centred on its axles). Measured from the baked bodies; tests/car-bodies.mjs keeps it true.
// The drive physics puts its collision circles on this length (js/drive/specs.js), and the city cars' boxes too.
const LEN = { car: 5.15, hatch: 4.74, suv: 5.19, taxi: 5.15, taxiPrivate: 5.15 };
export const carLength = (type) => LEN[type] ?? LEN.car;

// [width, height, length] like js/fleet.js vehicleSize
export function carSize(type) {
  const s = CAR_SPECS[type] || CAR_SPECS.car;
  return [s.W, s.H + (s.sign ? SIGN_H : 0), carLength(type in LEN ? type : 'car')];
}
// [half track, half wheelbase]: the tyre contacts, with the axles' midpoint at the origin (js/fleet.js shifts the
// body so; the source car has its front axle s.fo from the nose, so the axles are not centred on the body)
export function carContacts(type) {
  const s = CAR_SPECS[type] || CAR_SPECS.car;
  return [s.W / 2 - s.tw / 2 - 0.03, s.wb / 2];
}
// How far the body's own centre sits ahead of the axles' midpoint (metres, along +z).
export const axleShift = (s) => -(s.L / 2 - s.fo - s.wb / 2);

// Seoul street paint: mostly white, black, grey and silver, a little dark blue, beige and red.
// hex is sRGB; weight is the share on the street.
export const SEOUL_PAINT = [
  { name: '흰색', hex: 0xe8e9e6, weight: 30 },
  { name: '진주 흰색', hex: 0xf1efe8, weight: 8 },
  { name: '검정', hex: 0x111317, weight: 18 },
  { name: '회색', hex: 0x5b6067, weight: 12 },
  { name: '진회색', hex: 0x33373d, weight: 8 },
  { name: '은색', hex: 0xa7acb1, weight: 12 },
  { name: '남색', hex: 0x1d2a44, weight: 5 },
  { name: '베이지', hex: 0xb9ad94, weight: 3 },
  { name: '빨강', hex: 0x8e1b1f, weight: 2 },
  { name: '청회색', hex: 0x4d5f70, weight: 2 },
];
const PAINT_TOTAL = SEOUL_PAINT.reduce((s, p) => s + p.weight, 0);
// u in [0, 1): a paint by weight
export function seoulPaint(u) {
  let t = u * PAINT_TOTAL;
  for (const p of SEOUL_PAINT) { if (t < p.weight) return p.hex; t -= p.weight; }
  return SEOUL_PAINT[0].hex;
}
// u in [0, 1): the body of an ordinary car on a Seoul street. Saloons, then SUVs, a few hatchbacks.
export const seoulBody = (u) => (u < 0.52 ? 'car' : u < 0.86 ? 'suv' : 'hatch');

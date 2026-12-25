// On the operator's 1F plan, increasing horizontal position is to a passenger's
// right from Gate 1 (decreasing terminal t). The corner units back onto the main gallery.
// Keep the approach across the first row and the aisle between 20 and 21 open.
// Rows use [guide number, tenant, s0, t0, s1, t1, front, use] in the terminal frame.
export const gateOneShops = [
  [25,'더블해피니스',177.6,25.5,181.6,34.1,'N','cafe'],
  // Hold s=187.24..191.74 for JF2. Recess the whole dining room, including the two jambs.
  [24,'진중우육면관',181.6,25.5,187.12,34.1,'S','food'],
  [23,'크림라벨',177.6,18.5,181.4,23.8,'N','cafe'],
  [22,'젤라띠젤라띠',181.4,18.5,188.7,23.8,'W','cafe'],
  [21,'호호식당',177.6,11.6,185.9,16.6,'N','food'],
  [20,'씨즈캔디',177.6,.18,185.48,7.4,'E','store'],
  [19,'키커피 컴퍼니',185.65,.18,188.7,7.4,'S','cafe'],
];

// Spring / autumn capsule looks. Authored garment surfaces get color by mesh part;
// no paint-color inference is used to decide whether a triangle is a shirt or trousers.
import { carryType } from './people-carry.js';
const CAPSULE = {
  shirt: [
    [0x405975, 0x353735, 0xe0dace, '인디고 셔츠', '검정 데님'],
    [0x526e8d, 0x8f8578, 0xd5cfc5, '소라색 셔츠', '베이지 치노'],
    [0x343f54, 0x5a5650, 0xd7d0c1, '남색 셔츠', '차콜 팬츠'],
    [0x8dabae, 0x333c49, 0xebe7d9, '청록 셔츠', '진청 데님'],
    [0xb8ada3, 0x534540, 0xefe8dc, '웜그레이 셔츠', '브라운 치노'],
  ],
  cardigan: [
    [0xc0aa93, 0x42516b, 0xc9b7a4, '베이지 카디건', '일자 데님'],
    [0x908a95, 0x555451, 0xb0a8af, '라벤더 카디건', '차콜 슬랙스'],
    [0x626d5d, 0x525c66, 0x859185, '올리브 카디건', '중청 데님'],
    [0x995e64, 0x393647, 0xbe8684, '로즈 카디건', '진청 데님'],
    [0x4d617d, 0x978b7b, 0x667e9b, '블루 카디건', '베이지 슬랙스'],
  ],
  knit: [
    [0xc2bcad, 0x404754, 0xc2bcad, '오트밀 니트', '일자 데님'],
    [0x555f66, 0x83796c, 0x555f66, '슬레이트 니트', '브라운 치노'],
    [0x7d6e68, 0x4a4f54, 0x7d6e68, '브라운 니트', '그레이 팬츠'],
    [0x794445, 0x3c4048, 0x794445, '와인색 니트', '차콜 팬츠'],
    [0x375555, 0x9b8f7a, 0x375555, '딥그린 니트', '베이지 치노'],
  ],
  blouse: [
    [0x796b56, 0x666875, 0xdad7c9, '베이지 스트라이프 블라우스', '그레이 스커트'],
    [0x859781, 0x4c586a, 0xebdfce, '세이지 스트라이프 블라우스', '네이비 스커트'],
    [0x546477, 0xb0a28d, 0xd8d4c7, '블루 스트라이프 블라우스', '베이지 스커트'],
    [0xab7871, 0x56454a, 0xf1e3d2, '코랄 스트라이프 블라우스', '브라운 스커트'],
    [0xbbafa1, 0x353641, 0xfaf4ed, '아이보리 스트라이프 블라우스', '차콜 스커트'],
  ],
  suit: [
    [0x313335, 0x313335, 0xf3f1eb, '차콜 수트 재킷', '차콜 정장 바지'],
    [0x303849, 0x303849, 0xf3f1eb, '네이비 수트 재킷', '네이비 정장 바지'],
    [0x575555, 0x575555, 0xf3f1eb, '스톤 수트 재킷', '스톤 정장 바지'],
    [0x61514b, 0x61514b, 0xeee1cb, '브라운 수트 재킷', '브라운 정장 바지'],
    [0x415675, 0x415675, 0xe6ecf2, '블루 수트 재킷', '블루 정장 바지'],
  ],
  stripe: [
    [0xcfc3ae, 0x43536e, 0xcfc3ae, '오트밀 스트라이프 긴팔', '중청 데님'],
    [0xaab2b3, 0x645d54, 0xaab2b3, '블루 스트라이프 긴팔', '브라운 치노'],
    [0x8c9a89, 0x474d56, 0x8c9a89, '세이지 스트라이프 긴팔', '차콜 팬츠'],
    [0xc18d7f, 0x4c5766, 0xc18d7f, '살구색 스트라이프 긴팔', '중청 데님'],
    [0xb7afb8, 0x54504a, 0xb7afb8, '라일락 스트라이프 긴팔', '그레이 팬츠'],
  ],
};
const PACK = [0x373b40, 0x655545, 0x2d3549, 0x465041, 0x24272b];
const PAPER = [0xefe3ca, 0xb88160, 0x394c51, 0xd5ac85, 0xc8b8a7];
/** Row-seeded capsule lookup. The palette texture can call this same function as the walkers. */
export function streetLook(model, row, original) {
  const { style } = model, options = CAPSULE[style];
  if (!options) return original;
  const [top, legs, accent, topKind, legsKind] = options[(row + Number(model.name.at(-1))) % options.length];
  return { ...original, top, legs, accent, topKind, legsKind, style,
    bag: (carryType(model) === 8 ? PACK : PAPER)[(row * 17 >>> 3) % 5],
    hair: original.hairKind === 'black' ? [0x292421, 0x221c1b][(row >>> 2) % 2] : original.hair,
    ...(style==='blouse' || style==='suit' ? { shoes: 0x292323 } : {}),
  };
}

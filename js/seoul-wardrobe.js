// Street-only capsule looks. Dress here by silhouette, not a random independent top and trousers.
// Coordinates and normals were fitted in Blender; see tools/blender_seoul_wardrobe.py.
const CAPSULE = {
  short: [
    [0x252729, 0x333d4d, '복스핏 숏패딩', '와이드 데님'],
    [0xd6cabc, 0x303237, '크림 숏패딩', '차콜 슬랙스'],
    [0x666c66, 0x202529, '회올리브 숏패딩', '검정 와이드 팬츠'],
    [0x7d7770, 0x3b465b, '토프 숏패딩', '스트레이트 데님'],
    [0x24272e, 0xaaa091, '먹색 숏패딩', '웜그레이 슬랙스'],
    [0x3a414b, 0x34353a, '슬레이트 숏패딩', '차콜 슬랙스'],
    [0x26272b, 0x43454f, '검정 숏패딩', '회색 와이드 팬츠'],
  ],
  quilt: [
    [0x25272a, 0x434650, '검정 롱패딩', '차콜 슬랙스'],
    [0x303946, 0x26292d, '네이비 롱패딩', '검정 데님'],
    [0x424344, 0x34414e, '차콜 롱패딩', '인디고 데님'],
    [0xd6cec0, 0x4f5258, '아이보리 롱패딩', '회색 와이드 팬츠'],
    [0x26272b, 0x292d31, '검정 롱패딩', '검정 슬랙스'],
  ],
  wool: [
    [0x4b4a48, 0x303339, '회색 롱코트', '차콜 슬랙스'],
    [0x887761, 0x282a2f, '카멜 울코트', '검정 슬랙스'],
    [0x343840, 0xa79e8f, '차콜 울코트', '웜그레이 슬랙스'],
    [0x51433b, 0x40516b, '브라운 롱코트', '스트레이트 데님'],
    [0x353843, 0x414248, '네이비 울코트', '차콜 슬랙스'],
  ],
  casual: [
    [0x82817a, 0x383d46, '오버핏 후디', '와이드 데님'],
    [0xa89d86, 0x393b40, '베이지 레이어드 재킷', '차콜 슬랙스'],
    [0x454754, 0x555853, '루즈핏 캐주얼', '회색 스트레이트 팬츠'],
    [0x3d4146, 0x485267, '차콜 캐주얼', '일자 데님'],
  ],
  office: [
    [0x30323a, 0x30323a, '차콜 출근복', '테일러드 슬랙스'],
    [0x343b4a, 0x343b4a, '네이비 출근복', '테일러드 슬랙스'],
  ],
};
const STYLES = {
  p56: 'wool', p58: 'wool', p10: 'short', p11: 'casual', p14: 'quilt', p16: 'wool',
  p22: 'short', p38: 'short', p40: 'wool', p41: 'wool', p43: 'short', p62: 'office',
  p66: 'casual', p67: 'short', p68: 'quilt', p69: 'wool', p74: 'short', p6: 'casual',
};
export const streetStyle = (name) => STYLES[name];
export const streetSewing = (style) => ({ short: 1, quilt: 2, wool: 3, casual: 4, office: 3 })[style] ?? 0;
export function streetLook(model, row, original) {
  const { name } = model;
  const style = STYLES[name], options = CAPSULE[style];
  if (!options) return original;
  const [top, legs, topKind, legsKind] = options[(row + Number(name.slice(1))) % options.length];
  // Some painted coats have a few leg-role islands on their surface. Tonal outfits prevent
  // mismatched triangles without changing their skinned materials or the source atlas.
  return { ...original, top, legs: model.sameTopLegs ? top : legs, topKind,
    legsKind: model.sameTopLegs ? '톤온톤 팬츠' : legsKind, style };
}

// SWD1: model count, then for each near/far mesh a little-endian vertex count followed by
// (dX, dY, dZ in mm; signed byte XYZ normal). Indices, roles, UVs and skin weights stay in people.bin.
export function decodeStreetMeshes(models, buffer) {
  if (!buffer || buffer.byteLength < 8) return null;
  const data = new DataView(buffer), result = [];
  if (data.getUint32(0) !== 0x53574431 || data.getUint32(4, true) !== models.length) return null;
  let cursor = 8;
  for (const m of models) {
    const pair = [];
    for (const g of [m, m.far]) {
      const size = 6 * g.vertexCount;
      if (cursor + 4 + size > buffer.byteLength || data.getUint32(cursor, true) !== g.vertexCount) return null;
      pair.push(new Int8Array(buffer, cursor + 4, size));
      cursor += size + 4;
    }
    result.push(pair);
  }
  return cursor === buffer.byteLength ? result : null;
}

export function streetMesh(base, data) {
  const pos = new Float32Array(base), normal = new Int8Array(base.length);
  for (let i = 0; i < pos.length; i += 3) {
    const k = i * 2;
    for (let c = 0; c < 3; c++) { pos[i + c] += data[k + c] / 1000; normal[i + c] = data[k + c + 3]; }
  }
  return { pos, normal };
}

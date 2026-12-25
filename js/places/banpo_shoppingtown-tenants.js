// 반포쇼핑타운: who is in which room.
//
// Named tenants come from data/research/banpo_shoppingtown.json (articles,
// directories, the 4동 and 5동 photo boards, official store pages). Their block
// and floor are sourced; their position along the corridor is an estimate.
// Every other room carries a trade (반찬, 세탁소, 내과의원, 기원 …), never an
// invented shop name.
//
// Lists run from the stair core outward. `end: true` places a tenant from the
// far end of its span instead. Spans: FW/FE = street side west/east of the
// core, BW/BE = rear side.
import { seeded } from './banpo_shoppingtown-tools.js';

const t = (name, kind, mods = 1, extra = {}) => ({ name, kind, mods, named: true, ...extra });

export const NAMED = {
  2: {
    B1: { FW: [t('서초전집', 'dining'), t('병천토종순대', 'dining')], FE: [t('미락', 'dining'), t('범주당', 'dining')], BW: [t('하시무', 'dining')] },
    '1F': { FW: [t('IBK기업은행', 'bank', 3)], FE: [t('LG전자 베스트샵', 'appliance', 5, { branch: '반포점' })] },
    '2F': { FW: [t('LG전자 서초서비스센터', 'service', 4)], FE: [t('쎄븐미용실', 'salon', 2)] },
  },
  3: {
    B1: { FW: [t('온유월식당', 'dining', 1, { no: '지하 20호' }), t('만끽치킨', 'dining')], FE: [t('배부장찌개', 'dining'), t('반포대교', 'dining')], BW: [t('명불허전 원조골뱅이', 'dining')] },
    '1F': { FW: [t('지니 헤어', 'salon'), t('네일스토리 잠원점', 'nail'), t('꽃보다 남자', 'salon', 1, { barber: true })], FE: [t('JEWELRY', 'jewelry', 1, { end: true })] },
    '2F': { FE: [t('생명의말씀사', 'bookshop', 3, { end: true, branch: '강남점' })] },
    '3F': { FW: [t('봄치과의원', 'dental', 3, { no: '310호' })] },
  },
  4: {
    B1: {
      FW: [t('반포갈비', 'dining'), t('반포교집', 'dining'), t('동해횟집', 'dining')],
      BW: [t('담은', 'dining'), t('4동 노래연습장', 'karaoke'), t('5092 치킨&호프', 'dining')],
      FE: [t('하얀집', 'dining'), t('정선 감자탕', 'dining', 1, { no: '지하 6~9호' })],
      BE: [t('충무할매김밥', 'dining', 1, { no: '지하 13호' }), t('하림', 'dining'), t('장터순대국', 'dining')],
    },
    '1F': { FW: [t('KT', 'telecom', 1)], FE: [t('KFC', 'fastfood', 2)] },
    '2F': { FW: [t('혜원미용실', 'salon', 1), t('표준수학', 'academy', 2), t('짱솔학원', 'academy', 2)], FE: [t('라시앤느헤어', 'salon', 2)] },
    '5F': { FW: [t('마루정신건강의학과', 'psych', 3, { no: '510호' })] },
  },
  5: {
    B1: {
      FW: [t('하트타임', 'dining'), t('서래곱창', 'dining'), t('일번지육개장', 'dining')],
      FE: [t('숙이네', 'dining'), t('우고집', 'dining'), t('터미널포차', 'dining')],
      BW: [null, t('블루', 'dining'), t('백채 김치찌개 반포점', 'dining')],
      BE: [t('주점', 'dining', 1, { named: false })],
    },
    '1F': {
      FE: [t('뉴스타공인중개사사무소', 'estate', 1, { no: '15호' }), t('GS25', 'convenience', 2)],
      // The 5동 door directory lists these agencies by short name only.
      BW: [t('한신 공인중개사', 'estate'), t('플러스 공인중개사', 'estate'), t('한울 공인중개사', 'estate')],
      BE: [t('영광 공인중개사', 'estate'), t('금성 공인중개사', 'estate'), t('충남 공인중개사', 'estate')],
    },
    '2F': { FW: [t('재임헤어', 'salon', 2), t('킴스 헤어', 'salon', 1)], FE: [t('헤라 스킨앤바디', 'skin', 2)] },
    '3F': { FW: [t('경희나은한의원', 'oriental', 3)] },
  },
  6: {
    B1: {
      FW: [t('유메', 'dining'), t('그집', 'dining'), t('아리수 포차', 'dining')],
      BW: [t('싼타페', 'dining'), t('기린부동산', 'estate'), t('미용실', 'salon', 1, { named: false })],
    },
    '1F': { FW: [t('최옥현헤어아뜨리에', 'salon', 2), t('이쌤헤어', 'salon', 1)], FE: [t('아름다운 선택', 'skin', 2)] },
    '2F': { FW: [t('우리 피부', 'skin', 2), t('안나민 반포점', 'brow', 1)], FE: [t('명동심 미용실', 'salon', 2), t('김은제헤어', 'salon', 1), t('눈썹쟁이', 'brow', 1)] },
    '3F': { FW: [t('반포좋은치과의원', 'dental', 3)] },
  },
  7: {
    B1: { FW: [t('우마루', 'dining')] },
    '1F': { FW: [t('르웰의원', 'aesthetic', 3)] },
    '2F': { FW: [t('송', 'salon', 1)] },
    '4F': { FW: [t('샤크에듀', 'academy', 3)] },
  },
  8: {
    '1F': { FW: [t('리스본 안경', 'optical', 2)] },
    '2F': { FW: [t('명품 피부', 'skin', 2)], FE: [t('모네', 'salon', 2)] },
    '4F': { FW: [t('에꼴드미용실', 'salon', 2)] },
    '5F': { FW: [t('반포대학나무학원', 'academy', 3, { no: '501~504호' })], BE: [t('네오스터디학원', 'study', 2, { no: '518 · 519호' })] },
  },
};

// Trades for rooms without a sourced tenant. [label, kind, modules].
const g = (name, kind, mods = 1, extra = {}) => ({ name, kind, mods, named: false, ...extra });
const POOL = {
  B1: [g('백반', 'dining'), g('칼국수', 'dining'), g('분식', 'dining'), g('호프', 'dining'), g('순대국', 'dining'), g('족발 · 보쌈', 'dining'), g('포차', 'dining'), g('생선구이', 'dining'), g('치킨 · 호프', 'dining'), g('주점', 'dining'),
    g('해장국', 'dining'), g('부대찌개', 'dining'), g('곱창', 'dining'), g('닭갈비', 'dining'), g('냉면', 'dining'), g('김밥', 'dining'), g('돈까스', 'dining'), g('실내포차', 'dining')],
  '1F:F': [g('반찬', 'banchan'), g('떡 · 한과', 'ricecake'), g('정육점', 'butcher'), g('세탁소', 'laundry'), g('옷수선', 'tailor'), g('이불 · 커튼', 'bedding'), g('약국', 'pharmacy', 2), g('꽃집', 'flower'), g('문구 · 팬시', 'stationery'), g('과일', 'fruit'), g('열쇠 · 도장', 'key'), g('분식', 'snack'), g('부동산', 'estate'), g('미용실', 'salon'), g('네일', 'nail'), g('안경', 'optical'), g('금 · 은 · 시계', 'jewelry')],
  '1F:B': [g('옷수선', 'tailor'), g('열쇠 · 도장', 'key'), g('세탁소', 'laundry'), g('부동산', 'estate'), g('복사 · 인쇄', 'print'), g('철물 · 전기', 'hardware'), g('김밥 · 분식', 'snack'), g('반찬', 'banchan'), g('구두 · 가방 수선', 'tailor'), g('떡 · 한과', 'ricecake'), g('과일', 'fruit'), g('문구 · 팬시', 'stationery'), g('정육점', 'butcher'), g('꽃집', 'flower'), g('한복 맞춤', 'tailor'), g('미용실', 'salon'), g('이불 · 커튼', 'bedding'), g('사진 · 현상', 'print')],
  '2F': [g('미용실', 'salon', 2), g('네일', 'nail'), g('피부관리', 'skin', 2), g('피아노 교습소', 'piano', 2), g('미술 교습소', 'art', 2), g('사무실', 'office'), g('의상실', 'tailor'), g('속눈썹 · 왁싱', 'brow'), g('복사 · 인쇄', 'print'), g('헤어살롱', 'salon'), g('세무회계', 'office', 2),
    g('보습 교습소', 'academy', 2), g('한복 맞춤', 'tailor'), g('공인중개사', 'estate'), g('여행사', 'office'), g('보험 대리점', 'office'), g('남성 커트', 'salon', 1, { barber: true }), g('반영구 · 눈썹', 'brow')],
  '3F': [g('내과의원', 'medical', 3), g('이비인후과의원', 'medical', 2), g('소아청소년과의원', 'medical', 3), g('치과의원', 'dental', 2), g('한의원', 'oriental', 2), g('약국', 'pharmacy'), g('세무회계', 'office', 2), g('법무사', 'office'), g('피부관리', 'skin', 2), g('사무실', 'office'), g('안과의원', 'eye', 3),
    g('정형외과의원', 'medical', 3), g('가정의학과의원', 'medical', 2), g('피부과의원', 'aesthetic', 2), g('변리사', 'office'), g('건축사 사무소', 'office', 2), g('노무사', 'office'), g('심리상담센터', 'psych', 2)],
  '4F': [g('수학 교습소', 'academy', 2), g('영어 교습소', 'academy', 2), g('국어 · 논술', 'academy', 2), g('독서실', 'study', 3), g('피아노 교습소', 'piano', 2), g('미술 교습소', 'art', 2), g('기원', 'baduk', 2), g('당구장', 'billiards', 3), g('사무실', 'office'), g('컴퓨터 교습소', 'academy', 2),
    g('서예 교습소', 'art', 2), g('과학 교습소', 'academy', 2), g('세무회계', 'office', 2), g('속셈 · 주산', 'academy'), g('번역 · 통역', 'office'), g('스터디카페', 'study', 2)],
  '5F': [g('사무실', 'office', 2), g('세무회계', 'office', 2), g('독서실', 'study', 3), g('건축사 사무소', 'office', 2), g('번역 · 통역', 'office'), g('당구장', 'billiards', 3), g('기원', 'baduk', 2), g('수학 교습소', 'academy', 2), g('법무사', 'office'), g('설계 사무소', 'office', 2),
    g('무역 사무소', 'office'), g('출판 · 편집', 'office', 2), g('보험 대리점', 'office'), g('영어 교습소', 'academy', 2), g('상가 번영회', 'office'), g('여행사', 'office')],
};
// Things the sourced research fixes for one block and floor without a shop name.
const FIXED = {
  '4:3F:FW': [g('안과의원', 'eye', 3)],   // the eye-clinic lettering over the 4동 door
};

// spans: { FW: n, FE: n, BW: n, BE: n } module counts. Returns per span a list
// of { i0, mods, ...tenant } running outward from the core.
export function programme(n, label, spans) {
  const rnd = seeded(n * 97 + label.charCodeAt(0) * 13 + label.charCodeAt(1) * 7);
  const named = NAMED[n]?.[label] || {};
  const count = new Map(), kinds = new Map(), bump = x => { count.set(x.name, (count.get(x.name) || 0) + 1); kinds.set(x.kind, (kinds.get(x.kind) || 0) + 1); };
  for (const x of [...Object.values(named).flat().filter(Boolean), ...['FW', 'FE', 'BW', 'BE'].flatMap(k => FIXED[`${n}:${label}:${k}`] || [])]) bump(x);
  const out = {};
  let cursor = Math.floor(rnd.next() * 50);
  for (const key of ['FW', 'FE', 'BW', 'BE']) {
    const total = spans[key] || 0, slots = new Array(total).fill(null), rooms = [];
    const put = (i0, tenant) => { const mods = Math.min(tenant.mods || 1, total - i0); for (let i = i0; i < i0 + mods; i++) slots[i] = tenant; rooms.push({ ...tenant, i0, mods }); };
    const list = [...(named[key] || []), ...(FIXED[`${n}:${label}:${key}`] || [])];
    let at = 0;
    for (const tenant of list.filter(x => !x || !x.end)) {
      if (at >= total) break;
      if (tenant) { put(at, tenant); at += Math.min(tenant.mods || 1, total - at); } else at += 1;
    }
    let tail = total;
    for (const tenant of list.filter(x => x && x.end)) {
      const mods = Math.min(tenant.mods || 1, tail); tail -= mods;
      if (tail < 0 || slots.slice(tail, tail + mods).some(Boolean)) break;
      put(tail, tenant);
    }
    // Fill the rest with the least-used trade that fits, never the same trade twice running.
    const pool = POOL[label === '1F' ? (key[0] === 'F' ? '1F:F' : '1F:B') : label === 'B1' ? 'B1' : label];
    for (let i = 0; i < total;) {
      if (slots[i]) { i++; continue; }
      let free = 0; while (i + free < total && !slots[i + free]) free++;
      const prev = i > 0 ? slots[i - 1] : null;
      let pick = null, best = Infinity;
      for (let k = 0; k < pool.length; k++) {
        const cand = pool[(cursor + k) % pool.length];
        if (cand.mods > free) continue;
        const score = (count.get(cand.name) || 0) * 20 + (kinds.get(cand.kind) || 0) * 3 + (prev && prev.kind === cand.kind ? 12 : 0) + k * 0.1 + (free >= 2 && cand.mods === 1 ? 1.5 : 0);
        if (score < best) { best = score; pick = cand; }
      }
      pick ||= { ...pool[cursor % pool.length], mods: free };
      cursor += 1 + Math.floor(rnd.next() * 4);
      bump(pick); put(i, pick); i += pick.mods;
    }
    out[key] = rooms.sort((p, q) => p.i0 - q.i0);
  }
  return out;
}

// Floor uses shown in the HUD and on the lift panel.
export const USES = ['식당가', '생활상가', '미용 · 교습소 · 사무실', '의원 · 사무실', '학원 · 사무실', '학원 · 업무시설'];

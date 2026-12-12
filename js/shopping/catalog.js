import { familleGoods } from './famille.js';
import { terminalGoods } from './terminal.js';
import { terminalMoreGoods } from './terminal-more.js';
import { retailGoods } from './retail.js';
import { newcoreGoods } from './newcore.js';
import { banpoGoods } from './banpo.js';
import { outdoorGoods } from './outdoor.js';
import { marketGoods } from './market.js';
import { districtGoods } from './district.js';
import { lebonEvidenceGoods } from './lebon-evidence.js';
import { branchEvidenceGoods } from './branch-evidence.js';
import { neighborhoodGoods } from './neighborhood.js';
import { gotoWalkGoods } from './goto-walk.js';
import { gotoSignedGoods } from './goto-signed.js';
import { departmentVerifiedGoods } from './department-verified.js';
import { departmentMoreGoods } from './department-more.js';
import { gotoVisitGoods } from './goto-visit.js';
import { gotoSurveyGoods } from './goto-survey.js';
import { gotoUnitGoods } from './goto-units.js';
import { withGotoStock } from './goto-stock.js';
import { matchGotoUnit } from './goto-match.js';
import { departmentRows } from './department-guide.js';
import { findConcession } from './concessions.js';

const norm = s => s.normalize('NFKC').toLowerCase().replace(/[\s·ㆍ’']/g, '');
// Prices use game coins, independent of a store's current won prices.
const prices = {
  coffee: 6, tea: 6, bottle: 7, bagel: 6, pastry: 6, icecream: 5, candy: 4, chocolate: 5,
  cake: 12, noodles: 12, soup: 12, rice: 12, burger: 10, salad: 11, cutlet: 15, steak: 22,
  handbag: 38, jacket: 34, jewelry: 45, watch: 48, perfume: 24, camera: 50, laptop: 55,
  mug: 9, plate: 9, lipstick: 12, bouquet: 12, appliance: 40, bed: 55, bicycle: 42,
};

function priced(record) {
  return { ...record, name: record.stores[0], items: record.items.map(item => ({
    ...item, price: item.price ?? prices[item.shape] ?? 15,
  })) };
}
const index = new Map();
for (const record of [...familleGoods, ...terminalGoods, ...terminalMoreGoods, ...retailGoods, ...newcoreGoods, ...banpoGoods, ...outdoorGoods, ...marketGoods, ...branchEvidenceGoods, ...lebonEvidenceGoods, ...neighborhoodGoods, ...gotoSignedGoods, ...gotoWalkGoods, ...departmentVerifiedGoods, ...departmentMoreGoods, ...districtGoods]) {
  const merchant = priced(record);
  for (const alias of record.stores) {
    const floors = record.floors ?? [record.floor ?? ''];
    for (const floor of floors) {
      const key = [record.place ?? '', floor, norm(alias)].join(':');
      if (!index.has(key)) index.set(key, merchant);
    }
  }
}

const byUnit = new Map();
for (const record of gotoUnitGoods) {
  const sign = index.get(['gotomall', 'B1', norm(record.stores[0])].join(':'));
  // A dated photo describes that recorded storefront, even where the current
  // directory has since changed its trade. Keep numbered bays on the operator record.
  const sameStore = sign && (!sign.sourceNote || sign.source === record.source);
  const merchant = sameStore ? {...sign, trades:record.trades} : priced(withGotoStock(record));
  for (const unit of record.units) byUnit.set(unit, merchant);
}
// A photographed product belongs to one unit. Other shops can use the same name.
for (const record of [...gotoSurveyGoods, ...gotoVisitGoods]) {
  const merchant = priced(record);
  const directory = byUnit.get(record.units[0]);
  if (directory?.name !== merchant.name || !record.units.every(unit => byUnit.get(unit) === directory)) continue;
  const verified = {...merchant, trades:directory.trades};
  for (const unit of record.units) byUnit.set(unit, verified);
}
// Guideboards use the same unit-specific stock as a visit, including multi-unit shops.
// They also cover tenants whose exact position in the model is still uncertain.
export function gotoDirectoryEntries() {
  return gotoUnitGoods.map(({stores, units}) => ({
    name:stores[0], units, merchant:byUnit.get(units[0]),
  }));
}

// A procedurally numbered dress shop must not sell the stock of a florist with
// the same number. Only infer the operator if the goods also fit the visible sign.
const tradeSigns = new Map(Object.entries({
  '여성의류':['womenswear','innerwear','underwear'], '남성의류':['menswear','outdoors'],
  '아동복':['kids'], '액세서리':['accessories','glasses'], '가방·잡화':['bags','shoesBags','accessories'],
  '모자·스카프':['hat','scarf','muffler'], '양말·스타킹':['socks'], '구두·신발':['shoes','shoesBags'],
  '화장품':['beauty'], '휴대폰 액세서리':['phonecase'], '조화·꽃':['silkFlowers','cutFlowers','flowers'],
  '커튼·쿠션':['curtain','cushion'], '침구·이불':['bedding','quilt','linen'],
  '그림·액자':['frame'], '그릇·주방용품':['kitchen','bowl','ceramics'],
  '인테리어 소품':['basket','frame','decor','candle','waxCandle'], '전통소품·기념품':['basket','ceramics'],
  '분식':['tteokbokki','gimbap','tempura','dumplings','corndog'],
}));

const department = new Map(departmentRows.map(([floor, name, pairs, example]) => [
  floor + ':' + norm(name), {name, example, source:'https://www.shinsegae.com/store/floor.do?storeCd=SC00002',
    items:pairs.map(([name, shape]) => ({name, shape, price:prices[shape] ?? 15}))},
]));

// One storefront name can denote different concessions on different floors.
const seenNames = new Set(), multipleFloors = new Set();
for (const [,name] of departmentRows) {
  const key = norm(name);
  if (seenNames.has(key)) multipleFloors.add(key);
  seenNames.add(key);
}
const productFamilies = {
  cardigan:'knitwear', loafer:'shoe', clog:'shoe', backpack:'handbag', puffer:'jacket', runningwatch:'watch',
  gemring:'ring', americano:'coffee', icedcoffee:'coffee', icedlatte:'coffee',
};
const family = shape => productFamilies[shape] ?? shape;

export function findMerchant(store, place, floor) {
  if (!store) return null;
  const key = norm(store);
  const branch = findConcession(store, place, floor) ?? index.get([place, floor, key].join(':')) ?? index.get(place + '::' + key);
  if (branch) return branch;
  const brand = index.get('::' + key);
  const section = place === 'shinsegae' ? department.get(floor + ':' + key) : null;
  if (brand && section && !section.example && multipleFloors.has(key)) {
    const kinds = new Set(section.items.map(item => family(item.shape)));
    const items = brand.items.filter(item => kinds.has(family(item.shape)));
    return items.length ? {...brand, items} : section;
  }
  return brand ?? section ?? null;
}

// Physics already picks the smallest public shop footprint on the current floor.
// This avoids offering an adjacent counter through a wall or across an atrium.
export function createShopLookup() {
  const cache = new WeakMap();
  return zone => {
    if (!zone || zone.shop === false) return null;
    if (!cache.has(zone)) {
      const shop = findMerchant(zone.name, zone.place, zone.floor);
      const exact = shop && (!shop.example || shop.sourceNote);
      const unit = zone.place === 'gotomall' ? matchGotoUnit(zone, byUnit, tradeSigns, norm) : null;
      // A signed, numbered storefront identifies the branch even for names shared
      // by multiple sellers. Keep named menus for unnumbered photographed signs.
      const named = shop ? {shop:zone.name, merchant:shop, zone, label:zone.name + (shop.items.length ? ' · 상품 보기' : ' · 점포 안내')} : null;
      cache.set(zone, unit && (unit.zone.unit || !exact) ? unit : named);
    }
    return cache.get(zone);
  };
}

import { restoreCut } from './legacy-cuts.js';
import { foodInfo } from './food.js';
import { itemKey, slotOf, appearance, outfitWith } from './wardrobe.js';
export { itemKey, slotOf, wearLabel, slotLabels, usesJacket, appearance as previewLook } from './wardrobe.js';

// Every mutation reads, edits and commits the same IndexedDB record. This also
// serializes purchases, equipment and transfers between concurrent tabs.
const STARTING_COINS = 1000;
export const WALK_METRES = 100, WALK_COINS = 15;
const emptyBag = () => ({ coins: STARTING_COINS, items: [], equipped: {}, placed: [], female:false });
const listeners = new Set();
let database, look = appearance(emptyBag()), channel;

export function getLook() { return look; }

export function watchBag(callback) {
  listeners.add(callback);
  if (!channel && typeof window !== 'undefined' && window.BroadcastChannel) {
    channel = new BroadcastChannel('gtw-shopping');
    channel.onmessage = () => readBag().catch(() => {});
  }
  return () => listeners.delete(callback);
}
function openWallet() {
  if (!database) database = new Promise((resolve, reject) => {
    const request = indexedDB.open('gtw-shopping', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('player');
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => { db.close(); database = null; };
      resolve(db);
    };
    request.onerror = () => reject(request.error);
  }).catch(error => { database = null; throw error; });
  return database;
}

async function transact(change) {
  const db = await openWallet();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('player', change ? 'readwrite' : 'readonly');
    const store = tx.objectStore('player');
    const request = store.get('bag');
    let bag, result, error;
    request.onsuccess = () => {
      bag = { ...emptyBag(), ...request.result }; // v1 bags only have coins and items
      for (const line of bag.items) restoreCut(line);
      for (const entry of bag.placed) restoreCut(entry.item);
      // Earlier versions treated base cosmetics and lip colour as one slot.
      if (bag.equipped.makeup && slotOf(bag.items.find(line => itemKey(line) === bag.equipped.makeup)) === 'complexion') {
        bag.equipped.complexion ??= bag.equipped.makeup;
        delete bag.equipped.makeup;
      }
      if (!change) return;
      try {
        result = change(bag);
        if (result) store.put(bag, 'bag');
      } catch (e) { error = e; tx.abort(); }
    };
    tx.oncomplete = () => {
      const next = appearance(bag);
      if (Object.keys(next).some(k => look[k] !== next[k])) look = next;
      resolve({ bag, paid:!!result, result });
      if (result) channel?.postMessage('changed');
      for (const callback of listeners) callback(bag);
    };
    tx.onabort = () => reject(error ?? tx.error ?? new Error('지갑 저장에 실패했습니다.'));
  });
}

export async function readBag() { return (await transact()).bag; }
function addOne(bag, item) {
  const key = itemKey(item), index = bag.items.findIndex(line => itemKey(line) === key);
  const [previous] = index < 0 ? [] : bag.items.splice(index, 1);
  bag.items.push({ ...previous, ...item, count:(previous?.count ?? 0) + 1 });
}

export function buyItem(merchant, item, {place, floor, unit} = {}, equip = false) {
  if (!merchant || !item.name || !Number.isSafeInteger(item.price) || item.price <= 0) throw new Error('상품 정보 오류');
  return transact(bag => {
    // A second tab might have bought the preview while this shop was open.
    const line = {merchant, place, floor, unit, name:item.name, shape:item.shape, model:item.model};
    if (equip && bag.items.some(row => itemKey(row) === itemKey(line))) {
      setEquipment(bag,owned(bag,line),true);
      return true;
    }
    if (bag.coins < item.price) return false;
    bag.coins -= item.price;
    addOne(bag, line);
    if (equip) setEquipment(bag,line,true);
    return true;
  });
}

export function collectCoins(amount) {
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('금액 오류');
  return transact(bag => { bag.coins += amount; return true; });
}
export function setFemale(female) {
  return transact(bag => { bag.female = !!female; return true; });
}
function owned(bag, item) {
  const key = itemKey(item), line = bag.items.find(row => itemKey(row) === key);
  if (!line?.count) throw new Error('쇼핑백에 없는 상품입니다.');
  // Resolve snapshots from old saves only after checking ownership.
  line.shape ??= item.shape;
  line.model ??= item.model;
  return line;
}
function setEquipment(bag,line,equip) {
  const slot = slotOf(line), key = itemKey(line);
  if (!slot) throw new Error('착용할 수 없는 상품입니다.');
  if (equip) bag.equipped = outfitWith(bag,line);
  else if (bag.equipped[slot] === key) delete bag.equipped[slot];
}

export function wearItem(item, equip) {
  return transact(bag => {
    setEquipment(bag,owned(bag,item),equip);
    return true;
  });
}

function removeOne(bag,line) {
  if (--line.count === 0) {
    bag.items.splice(bag.items.indexOf(line),1);
    const slot = slotOf(line);
    if (slot && bag.equipped[slot] === itemKey(line)) delete bag.equipped[slot];
  }
}

// Buying a meal directly never touches an existing stack. Check availability
// again inside the wallet transaction and only heal after the commit succeeds.
export async function consumeItem(item, health, purchase = false) {
  const result = await transact(bag => {
    const line = purchase ? item : owned(bag,item);
    const food = foodInfo(line);
    if (!food) throw new Error('먹을 수 없는 상품입니다.');
    if (health.value <= 0 || health.value >= health.max) throw new Error('지금은 체력을 회복할 수 없어요.');
    if (purchase) {
      if (!Number.isSafeInteger(item.price) || item.price <= 0) throw new Error('상품 정보 오류');
      if (bag.coins < item.price) return false;
      bag.coins -= item.price;
    } else removeOne(bag,line);
    return food.points;
  });
  return {...result, healed:result.paid ? health.heal(result.result) : 0};
}

export function overlapsPlacement(entries, {area='out',x,y,z,radius}) {
  // Older saves contain outdoor placements only.
  return entries.some(p => (p.area ?? 'out') === area && Math.abs(p.y-y)<.8 && Math.hypot(p.x-x,p.z-z) < p.radius+radius);
}

export function placeItem(item, {x,y,z,yaw,radius,area='out',location}) {
  if (![x,y,z,yaw,radius].every(Number.isFinite) || radius <= 0) throw new Error('배치 위치를 확인해 주세요.');
  return transact(bag => {
    const line = owned(bag,item);
    if (overlapsPlacement(bag.placed,{x,y,z,radius,area})) {
      throw new Error('이미 물건이 있는 자리예요. 옆으로 이동해 주세요.');
    }
    removeOne(bag,line);
    const id = crypto.getRandomValues(new Uint32Array(4)).join('-');
    // Keep model information resolved by the inventory for pre-model purchases.
    const copy = { ...line, shape:line.shape ?? item.shape, model:line.model ?? item.model, count:1 };
    bag.placed.push({ id, x,y,z,yaw,radius, area, location, item:copy });
    return id;
  });
}

export function takeItem(id) {
  return transact(bag => {
    const index = bag.placed.findIndex(entry => entry.id === id);
    if (index < 0) throw new Error('이미 회수한 상품입니다.');
    const [entry] = bag.placed.splice(index,1);
    addOne(bag,entry.item);
    return entry.item;
  });
}

// Every mutation reads, edits and commits the same IndexedDB record. This also
// serializes purchases, equipment and transfers between concurrent tabs.
const STARTING_COINS = 1000;
export const WALK_METRES = 100, WALK_COINS = 15;
const tops = new Set(['jacket','shirt','knitwear','stripedshirt','sweatshirt','cardigan','puffer',
  'vest','coat','hoodie','dress','blouse','hanbok','pajamas','sleeveless']);
const cosmetics = new Set(['lipstick','compact','skincare','birchsunscreen']);
export function slotOf(item) {
  if (tops.has(item.shape)) return 'jacket';
  if (cosmetics.has(item.shape)) return 'makeup';
  if (item.shape === 'ballpendant' || item.shape === 'jewelry') return 'necklace';
  return null;
}
export const itemKey = line => JSON.stringify([line.merchant, line.place, line.floor, line.unit, line.name]);
const emptyBag = () => ({ coins: STARTING_COINS, items: [], equipped: {}, placed: [], female:false });
const listeners = new Set();
let database, look = appearance(emptyBag()), channel;

function appearance(bag) {
  const worn = slot => bag.items.find(line => itemKey(line) === bag.equipped[slot]);
  const top = worn('jacket'), cosmetic = worn('makeup');
  const shade = (item, colors) => {
    let hash = 0;
    for (const ch of item.name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return colors[hash % colors.length];
  };
  return {
    female:!!bag.female, jacket:!!top, makeup:!!cosmetic, necklace:!!worn('necklace'),
    jacketColor:top ? shade(top,[0x374f70,0x786651,0x385d52,0x83494c,0x393943,0x805e70]) : 0x36455f,
    makeupColor:cosmetic?.shape === 'lipstick' ? shade(cosmetic,[0xb33352,0xaf3840,0xc45755,0xa9335a])
      : cosmetic ? 0xc77971 : 0xb74659,
  };
}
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

export function buyItem(merchant, item, {place, floor, unit} = {}) {
  if (!merchant || !item.name || !Number.isSafeInteger(item.price) || item.price <= 0) throw new Error('상품 정보 오류');
  return transact(bag => {
    if (bag.coins < item.price) return false;
    bag.coins -= item.price;
    addOne(bag, {merchant, place, floor, unit, name:item.name, shape:item.shape, model:item.model});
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
export function wearItem(item, equip) {
  return transact(bag => {
    const line = owned(bag,item), slot = slotOf(line), key = itemKey(line);
    if (!slot) throw new Error('착용할 수 없는 상품입니다.');
    if (equip) bag.equipped[slot] = key;
    else if (bag.equipped[slot] === key) delete bag.equipped[slot];
    return true;
  });
}

export function placeItem(item, {x,y,z,yaw,radius}) {
  if (![x,y,z,yaw,radius].every(Number.isFinite) || radius <= 0) throw new Error('배치 위치를 확인해 주세요.');
  return transact(bag => {
    const line = owned(bag,item);
    if (bag.placed.some(p => Math.abs(p.y-y)<.8 && Math.hypot(p.x-x,p.z-z) < p.radius+radius)) {
      throw new Error('이미 물건이 있는 자리예요. 옆으로 이동해 주세요.');
    }
    if (--line.count === 0) {
      bag.items.splice(bag.items.indexOf(line),1);
      const slot = slotOf(line);
      if (slot && bag.equipped[slot] === itemKey(line)) delete bag.equipped[slot];
    }
    const id = crypto.getRandomValues(new Uint32Array(4)).join('-');
    bag.placed.push({ id, x,y,z,yaw,radius, item:{ ...line, count:1 } });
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

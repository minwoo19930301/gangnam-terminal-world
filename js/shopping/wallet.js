// A debit and the corresponding item share one IndexedDB transaction, including across tabs.
const STARTING_COINS = 1000;
const emptyBag = () => ({ coins: STARTING_COINS, items: [] });
let database;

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

async function transact(purchase, credit = 0) {
  const db = await openWallet();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('player', purchase || credit ? 'readwrite' : 'readonly');
    const store = tx.objectStore('player');
    const request = store.get('bag');
    let bag, paid = false;
    request.onsuccess = () => {
      bag = request.result ?? emptyBag();
      if (credit) {
        bag.coins += credit;
        store.put(bag, 'bag');
        return;
      }
      if (!purchase || bag.coins < purchase.price) return;
      const { merchant, place, floor, unit, name, price } = purchase;
      bag.coins -= price;
      let line = bag.items.find(item => item.merchant === merchant && item.name === name
        && item.place === place && item.floor === floor && item.unit === unit);
      if (line) bag.items.splice(bag.items.indexOf(line), 1);
      else line = { merchant, place, floor, unit, name, count: 0 };
      line.count++;
      // Keep the exact purchased model even if a store later changes its stock.
      if (purchase.shape) line.shape = purchase.shape;
      if (purchase.model) line.model = purchase.model;
      bag.items.push(line);
      store.put(bag, 'bag');
      paid = true;
    };
    tx.oncomplete = () => resolve({ bag, paid });
    tx.onabort = () => reject(tx.error ?? new Error('지갑 저장에 실패했습니다.'));
  });
}

export async function readBag() { return (await transact()).bag; }
export function buyItem(merchant, item, {place, floor, unit} = {}) {
  if (!merchant || !item.name || !Number.isSafeInteger(item.price) || item.price <= 0) throw new Error('상품 정보 오류');
  return transact({ merchant, place, floor, unit, name: item.name, price: item.price, shape: item.shape, model: item.model });
}

export function collectCoins(amount) {
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new Error('금액 오류');
  return transact(null, amount);
}

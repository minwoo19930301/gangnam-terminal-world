import { keyIs } from '../keys.js';
import { readBag, buyItem, slotOf, WALK_METRES, WALK_COINS } from './wallet.js';

export function createShopCounter() {
  const byId = id => document.getElementById(id);
  const dialog = byId('shop'), list = byId('shop-items'), buy = byId('shop-buy');
  const bagList = byId('shop-bag'), message = byId('shop-message'), status = byId('model-status');
  let shop, location, selected, bag, busy = false, generation = 0, selection = 0, viewPromise;
  function updateBag() {
    byId('shop-balance').textContent = bag ? '보유 게임 코인 ' + bag.coins.toLocaleString('ko-KR') : '';
    bagList.replaceChildren();
    const lines = bag?.items ?? [];
    for (const line of lines) {
      const li = document.createElement('li');
      li.textContent = [line.name + ' × ' + line.count, line.merchant, line.floor, line.unit].filter(Boolean).join(' · ');
      bagList.append(li);
    }
    if (!lines.length) {
      const li = document.createElement('li');
      li.textContent = '쇼핑백이 비어 있습니다.';
      bagList.append(li);
    }
    buy.disabled = busy || !bag || !selected || selected.price > bag.coins;
    if (!selected) return;
    const short = bag && selected.price > bag.coins;
    buy.textContent = short ? '게임 코인 부족' : selected.price + ' 코인에 구매';
    if (short) message.textContent = WALK_METRES+'m 걸을 때마다 '+WALK_COINS+' 코인을 받아요.';
  }
  async function select(index) {
    if (!shop.items[index] || busy) return;
    selected = shop.items[index];
    const ticket = ++selection;
    Array.from(list.children).forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    byId('shop-product').textContent = selected.name;
    byId('model-caption').textContent = selected.model ? '제품별 3D 모형' : '게임용 모형 · 색상과 세부 형태는 예시';
    byId('shop-source').href = selected.source ?? shop.source;
    message.textContent = '';
    updateBag();
    status.textContent = '모형 불러오는 중';
    try {
      viewPromise ??= import('./product-view.js').then(m => m.createProductView(byId('product-stage')))
        .catch(error => { viewPromise = null; throw error; });
      const view = await viewPromise;
      if (ticket !== selection) return;
      await view.show(selected);
      if (ticket === selection) status.textContent = '';
    } catch {
      if (ticket === selection) status.textContent = '모형을 불러오지 못했습니다.';
    }
  }
  async function pay() {
    if (!dialog.open || buy.disabled || busy) return;
    const visit = generation;
    busy = true; updateBag();
    try {
      const result = await buyItem(location.name ?? shop.name, selected, location);
      if (visit !== generation) return;
      bag = result.bag;
      const use = { jacket:'상의 입기', makeup:'화장하기', necklace:'목걸이 착용' }[slotOf(selected)];
      message.textContent = result.paid ? selected.name + ' 1개를 쇼핑백에 담았습니다. 설정 → 인벤토리에서 ' +
        (use ?? '실외에 놓기') : '게임 코인이 부족합니다.';
    } catch {
      if (visit === generation) message.textContent = '구매를 저장하지 못했습니다. 다시 시도해 주세요.';
    } finally {
      if (visit === generation) { busy = false; updateBag(); }
    }
  }
  async function open(merchant, zone) {
    if (dialog.open) return;
    const visit = ++generation;
    shop = merchant; location = zone; bag = null; busy = false; selected = null;
    const stocked = shop.items.length > 0;
    byId('product-stage').hidden = !stocked;
    buy.hidden = !stocked;
    const source = byId('shop-source');
    source.textContent = stocked ? '상품 자료 ↗' : '공식 점포 안내 ↗';
    source.href = shop.source;
    byId('shop-product').textContent = stocked ? '' : '이 매장의 판매 품목은 아직 확인되지 않았습니다.';
    message.textContent = ''; updateBag();
    const locationNote = zone.approximate ? (zone.unit ? '호수 기준 추정 위치' : '위치 추정') : '';
    byId('shop-floor').textContent = [zone.floor, zone.unit, locationNote, merchant.sourceNote ?? (merchant.example ? '업종별 진열 예시' : '')].filter(Boolean).join(' · ');
    byId('shop-title').textContent = zone.name;
    bagList.hidden = true; byId('shop-bag-toggle').setAttribute('aria-expanded', 'false');
    list.replaceChildren();
    shop.items.forEach((item, i) => {
      const b = document.createElement('button'), price = document.createElement('small');
      b.type = 'button'; b.textContent = item.name; price.textContent = item.price + ' 코인';
      b.append(price); b.onclick = () => select(i); list.append(b);
    });
    document.exitPointerLock?.();
    dialog.showModal(); list.firstElementChild?.focus();
    select(0);
    try {
      const saved = await readBag();
      if (visit === generation) { bag = saved; updateBag(); }
    } catch {
      if (visit === generation) message.textContent = '지갑을 열 수 없습니다. 브라우저의 사이트 저장 권한을 확인해 주세요.';
    }
  }
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    generation++; selection++; viewPromise?.then(v => { if (!dialog.open) v.clear(); }).catch(() => {});
  });
  byId('shop-close').onclick = () => dialog.close();
  byId('shop-bag-toggle').onclick = e => { bagList.hidden = !bagList.hidden; e.currentTarget.setAttribute('aria-expanded', String(!bagList.hidden)); };
  buy.onclick = pay;
  // The Buy button loses focus while a transaction disables it. The next key
  // can target the document body even though the native dialog is still open.
  window.addEventListener('keydown', e => {
    if (!dialog.open) return;
    if (keyIs('shopClose', e)) { e.preventDefault(); if (!e.repeat) dialog.close(); }
    else if (keyIs('shopPick', e)) { e.preventDefault(); select(Number(e.code.slice(-1)) - 1); }
    // Enter on the close, source or bag controls retains its native action.
    else if (keyIs('shopBuy', e) && (list.contains(e.target) || e.target === buy || e.target === dialog)) {
      e.preventDefault(); if (!e.repeat) pay();
    }
    if (e.defaultPrevented) e.stopImmediatePropagation();
  }, true);
  return { open, get active() { return dialog.open; } };
}

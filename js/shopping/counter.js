import { foodInfo, foodAction, mealMessage } from './food.js';
import { finishOf } from './finishes.js';
import { keyIs } from '../keys.js';
import { readBag, buyItem, consumeItem, wearItem, itemKey, previewLook, slotOf, WALK_METRES, WALK_COINS } from './wallet.js';

export function createShopCounter(health) {
  const byId = id => document.getElementById(id);
  const dialog = byId('shop'), list = byId('shop-items'), buy = byId('shop-buy');
  const bagList = byId('shop-bag'), message = byId('shop-message'), status = byId('model-status');
  const eat = byId('shop-eat'), hint = byId('shop-health');
  const fit = byId('shop-fit'), wear = byId('shop-wear');
  let preview = false, owned, equipped;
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
    const slot = slotOf(selected);
    fit.hidden = wear.hidden = !slot;
    foodAction(selected, health, eat, hint, true);
    eat.disabled ||= buy.disabled;
    if (!selected) return;
    const key = itemKey({ ...location, merchant:location.name ?? shop.name, name:selected.name });
    owned = slot && lines.find(line => itemKey(line) === key);
    equipped = owned && bag.equipped[slot] === key;
    const short = bag && selected.price > bag.coins;
    buy.textContent = short ? '게임 코인 부족' : selected.price + ' 코인에 구매';
    const cosmetics = slot === 'makeup' || slot === 'complexion';
    const action = cosmetics ? '화장' : '착용';
    fit.disabled = busy || !bag;
    wear.disabled = busy || !bag || (!owned && short);
    wear.textContent = equipped ? (cosmetics ? '화장 지우기' : '착용 해제')
      : owned ? '보유 상품 ' + action : '구매 후 ' + action;
    if (short && !owned && !message.textContent) message.textContent = WALK_METRES+'m 걸을 때마다 '+WALK_COINS+' 코인을 받아요.';
  }
  async function select(index) {
    if (!shop.items[index] || busy) return;
    selected = shop.items[index];
    Array.from(list.children).forEach((b, i) => b.setAttribute('aria-pressed', String(i === index)));
    const title = byId('shop-product');
    title.textContent = selected.name;
    const finish = finishOf(selected);
    title.classList.toggle('dyed', !!finish);
    if (finish) title.style.setProperty('--swatch','#'+finish.color.toString(16).padStart(6,'0'));
    byId('shop-source').href = selected.source ?? shop.source;
    message.textContent = '';
    updateBag();
    await display(false);
  }
  async function display(tryOn) {
    const ticket = ++selection;
    preview = tryOn;
    fit.setAttribute('aria-pressed',String(preview));
    fit.textContent = preview ? '상품만 보기' : '착용 미리보기';
    byId('model-caption').textContent = preview ? '착용 모습 · 드래그해서 회전'
      : slotOf(selected) ? '상품 모형 · 드래그해서 회전' : selected.model ? '제품별 3D 모형' : '게임용 모형 · 색상과 세부 형태는 예시';
    status.textContent = '모형 불러오는 중';
    try {
      viewPromise ??= import('./product-view.js').then(m => m.createProductView(byId('product-stage')))
        .catch(error => { viewPromise = null; throw error; });
      const view = await viewPromise;
      if (ticket !== selection) return;
      if (preview) {
        view.clear();
        const { getFittingRoom } = await import('./fitting-room.js');
        if (ticket !== selection) return;
        const room = getFittingRoom();
        const item = { ...selected, merchant:location.name ?? shop.name, place:location.place, floor:location.floor, unit:location.unit };
        await room.show(previewLook(bag,item),slotOf(item));
        if (ticket === selection) view.present(room);
      } else await view.show(selected);
      if (ticket === selection) status.textContent = '';
    } catch {
      if (ticket === selection) status.textContent = '모형을 불러오지 못했습니다.';
    }
  }
  async function pay(action = buy) {
    if (!dialog.open || busy || action.disabled || action.hidden) return;
    const andWear = action === wear;
    const reuse = andWear && owned, remove = reuse && equipped;
    const visit = generation;
    busy = true; updateBag();
    try {
      const result = action === eat ? await consumeItem(selected, health, true)
        : reuse ? await wearItem({...selected,...owned},!remove)
        : await buyItem(location.name ?? shop.name, selected, location, andWear);
      if (visit !== generation) return;
      bag = result.bag;
      if (!result.paid) message.textContent = '게임 코인이 부족합니다.';
      else if (action === eat) message.textContent = mealMessage(selected, result, health);
      else if (andWear) {
        message.textContent = selected.name + (remove ? ' 해제 완료' : (reuse ? ' 적용 완료' : ' 구매 및 적용 완료')) + ' · 설정 → 인벤토리에서 바꿀 수 있어요.';
        display(!remove);
      } else {
        message.textContent = selected.name + ' 1개를 쇼핑백에 담았습니다. 설정 → 인벤토리에서 ' +
          (slotOf(selected) ? '착용할 수 있어요.' : foodInfo(selected) ? '체력을 회복할 수 있어요.' : '꺼내 놓을 수 있어요.');
      }
    } catch (error) {
      if (visit === generation) message.textContent = reuse ? error.message : '구매를 저장하지 못했습니다. 다시 시도해 주세요.';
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
    byId('shop-product').classList.remove('dyed');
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
  buy.onclick = () => pay();
  wear.onclick = () => pay(wear);
  eat.onclick = () => pay(eat);
  fit.onclick = () => display(!preview);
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

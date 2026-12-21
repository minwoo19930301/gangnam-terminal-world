import { foodInfo, foodAction, mealMessage } from './food.js';
import { consumeItem, readBag, slotOf, itemKey, setFemale, wearItem, takeItem, WALK_COINS, WALK_METRES,
  slotLabels, wearLabel, previewLook, getLook } from './wallet.js';
import { placeFromBag, placementLabel } from './placement.js';
import { keyLabel } from '../keys.js';

// Older bags stored only the shop, floor, unit and product name.
async function product(line) {
  if (line.model || line.shape) return line;
  const { findMerchant, gotoDirectoryEntries } = await import('./catalog.js');
  const shop = line.place === 'gotomall' && line.unit
    ? gotoDirectoryEntries().find(entry => entry.units.includes(line.unit.split('·')[0]))?.merchant : null;
  const found = (shop ?? findMerchant(line.merchant, line.place, line.floor))?.items.find(item => item.name === line.name);
  return found ? {...line, shape:found.shape, model:found.model} : line;
}

const categories = { all:'전체', clothes:'상의', bottom:'하의', hat:'모자', shoes:'신발', jewels:'장신구', food:'음식·음료', beauty:'화장품', other:'물건' };
function category(item) {
  if (foodInfo(item)) return 'food';
  switch (slotOf(item)) {
    case 'jacket': return 'clothes';
    case 'bottom': case 'hat': case 'shoes': return slotOf(item);
    case 'makeup': case 'complexion': return 'beauty';
    case null: return 'other';
    default: return 'jewels';
  }
}
function button(text, click) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.onclick = click;
  return b;
}
function pressed(b, state) { b.setAttribute('aria-pressed', String(!!state)); }

export function createInventory(panel, health) {
  const el = id => panel.querySelector('#inv-' + id);
  const stage = el('stage'), status = el('status'), strip = el('strip');
  const prev = el('prev'), next = el('next'), tip = el('tip');
  const eat = el('eat'), hint = el('health');
  const wear = el('wear'), place = el('place'), placed = el('placed'), feedback = el('feedback');
  const male = el('male'), female = el('female');
  const modes = el('modes'), camera = el('camera'), filters = el('filters');
  let rows = [], bag, index = 0, revision = 0, view, room, drag, busy = false, session = 0;
  let filter = 'all', mode, frame;
  const wearing = item => bag.equipped[slotOf(item)] === itemKey(item);

  function close() {
    session++; revision++;
    view?.clear();
    drag = null;
  }
  function displayLook() {
    pressed(male,!bag.female);
    pressed(female,bag.female);
    const look = el('look');
    look.replaceChildren('착용 중');
    for (const [slot, label] of Object.entries(slotLabels)) {
      const key = bag.equipped[slot];
      if (!key) continue;
      const item = bag.items.find(row => itemKey(row) === key);
      if (!item) continue;
      const b = button(label, () => {
        if (!rows.includes(item)) list('all');
        select(rows.indexOf(item));
      });
      b.title = item.name;
      b.setAttribute('aria-label',label+' · '+item.name);
      look.append(b);
    }
    if (!look.children.length) look.append(' · 기본 복장');
  }
  function displayPlaced() {
    placed.hidden = !bag.placed.length;
    el('placed-title').textContent = '꺼내 놓은 물건 · '+bag.placed.length;
    const list = placed.querySelector('div');
    list.replaceChildren();
    for (const entry of [...bag.placed].reverse()) {
      const row = document.createElement('div'), name = document.createElement('span');
      name.textContent = entry.item.name;
      const location = document.createElement('small');
      location.textContent = placementLabel(entry);
      name.append(location);
      const recover = button('인벤토리에 넣기', () => change(() => takeItem(entry.id),
        entry.item.name+' · 인벤토리에 담았어요.', 'recover'));
      recover.setAttribute('aria-label',entry.item.name+' · '+location.textContent+' · 인벤토리에 넣기');
      row.append(name,recover);
      list.append(row);
    }
  }
  async function change(operation, message, action) {
    if (busy) return;
    const current = session;
    busy = true;
    panel.setAttribute('aria-busy','true');
    feedback.textContent = '저장 중…';
    try {
      const result = await operation();
      if (current !== session) return;
      if (action === 'recover') { filter = 'all'; index = 0; }
      await render(result.bag, action);
      if (current === session) feedback.textContent = typeof message === 'function' ? message(result) : message;
    } catch (error) {
      if (current === session) feedback.textContent = error.message || '저장할 수 없어요.';
    } finally {
      busy = false;
      panel.removeAttribute('aria-busy');
    }
  }
  function switchCharacter(value) {
    if (bag && bag.female !== value) change(() => setFemale(value),'캐릭터를 바꿨어요.', 'switch');
  }
  female.onclick = () => switchCharacter(true);
  male.onclick = () => switchCharacter(false);

  function setFrame(value) {
    frame = value;
    for (const b of camera.children) pressed(b,b.dataset.frame === frame);
    return frame === 'detail' ? slotOf(rows[index]) : frame;
  }
  for (const b of camera.children) b.onclick = () => {
    room?.focus(setFrame(b.dataset.frame));
    view?.draw();
  };
  el('turn').onclick = () => { room?.rotate(Math.PI / 2); view?.draw(); };
  for (const b of modes.children) b.onclick = () => preview(b.dataset.show);

  // Trying on a selection is local to this mirror. Only wearItem commits it.
  async function preview(show) {
    const ticket = ++revision, item = rows[index], slot = slotOf(item);
    mode = show;
    const avatar = mode !== 'product';
    const detail = slot && !['makeup','complexion','glasses'].includes(slot);
    modes.hidden = !item;
    el('try').hidden = !slot || wearing(item);
    el('focus').hidden = !detail;
    el('focus').textContent = slotLabels[slot] ?? '';
    for (const b of modes.children) pressed(b,b.dataset.show === mode);
    camera.hidden = el('turn').hidden = true;
    stage.dataset.avatar = String(avatar);
    stage.setAttribute('aria-label',avatar ? (bag.female ? '지원' : '민준') +
      (mode === 'try' ? ' · '+item.name+' 미리보기' : ' · 현재 모습') : item.name+' 3D 모형');
    view?.clear();
    status.textContent = avatar ? '캐릭터 불러오는 중' : '상품 불러오는 중';
    try {
      const { createProductView } = await import('./product-view.js');
      if (ticket !== revision) return;
      view ??= createProductView(stage);
      if (!avatar) {
        if (!item.model && !item.shape) {
          status.textContent = '이전에 구매한 상품의 모형이 없습니다.';
          return;
        }
        await view.show(item);
      } else {
        const { getFittingRoom } = await import('./fitting-room.js');
        if (ticket !== revision) return;
        room ??= getFittingRoom();
        const look = mode === 'try' ? previewLook(bag,item) : getLook();
        await room.show(look, setFrame(frame));
        if (ticket !== revision) return;
        view.present(room);
        camera.hidden = el('turn').hidden = false;
      }
      if (ticket !== revision) return;
      status.textContent = item ? '' : bag.placed.length ? '모두 꺼내 놓았어요.' : '아직 구매한 물건이 없어요.';
    } catch {
      if (ticket === revision) status.textContent = '모형을 불러오지 못했습니다.';
    }
  }

  function select(i, action = 'browse') {
    index = rows.length ? (i + rows.length) % rows.length : 0;
    const item = rows[index], slot = slotOf(item);
    feedback.textContent = '';
    wear.hidden = !slot;
    place.hidden = !item;
    foodAction(item, health, eat, hint);
    eat.onclick = eat.hidden ? null : () => change(() => consumeItem(item, health),
      result => mealMessage(item, result, health), 'eat');
    if (!item) {
      for (const id of ['name','shop','index']) el(id).textContent = '';
      frame = 'full';
      return preview('current');
    }
    el('name').textContent = item.name + (item.count > 1 ? ' × ' + item.count : '');
    el('shop').textContent = [item.merchant, item.floor, item.unit].filter(Boolean).join(' · ');
    el('index').textContent = (index + 1) + ' / ' + rows.length;
    for (const [n, b] of Array.from(strip.children).entries()) {
      pressed(b,n === index);
      if (n === index) {
        strip.scrollLeft = b.offsetLeft - (strip.clientWidth - b.offsetWidth)/2;
        strip.scrollTop = b.offsetTop - (strip.clientHeight - b.offsetHeight)/2;
      }
    }
    const equipped = wearing(item);
    if (slot) {
      pressed(wear,equipped);
      wear.textContent = wearLabel(item,equipped);
      wear.onclick = () => change(() => wearItem(item,!equipped),
        equipped ? '적용을 해제했어요.' : '적용했어요. 게임으로 돌아가도 유지돼요.', 'wear');
    }
    place.textContent = equipped && item.count === 1 ? '해제하고 놓기' : '꺼내 놓기';
    place.onclick = () => change(() => placeFromBag(item),
      '가까이에서 '+keyLabel('interact')+' 키로 줍거나 아래에서 다시 담을 수 있어요.');
    // Reopening the bag always shows saved clothes. While fitting an item,
    // changing characters keeps the same close-up and does not commit it.
    if (action === 'switch') return preview(slot && !equipped && mode === 'try' ? 'try' : 'current');
    if (action === 'wear') return preview('current');
    frame = action === 'open' || !slot || slot === 'bottom' || slot === 'jacket' ? 'full' :
      ['makeup','complexion','glasses'].includes(slot) ? 'face' : 'detail';
    return preview(!slot ? 'product' : equipped || action === 'open' ? 'current' : 'try');
  }

  const step = d => { if (rows.length > 1) select(index + d); };
  prev.onclick = () => step(-1);
  next.onclick = () => step(1);
  panel.closest('dialog').addEventListener('keydown', e => {
    if (panel.hidden || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault(); e.stopPropagation();
    step(e.key === 'ArrowLeft' ? -1 : 1);
  });
  // Swiping a product browses the bag. Drag the character to turn it.
  stage.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || mode !== 'product') return;
    e.stopPropagation();
    drag = { id:e.pointerId, x:e.clientX, y:e.clientY };
    stage.setPointerCapture(e.pointerId);
  }, true);
  stage.onpointerup = e => {
    if (drag?.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > Math.max(36, Math.abs(e.clientY - drag.y))) step(-Math.sign(dx));
    drag = null;
  };
  stage.onpointercancel = () => { drag = null; };
  function list(group) {
    filter = group;
    rows = bag.items.filter(row => filter === 'all' || category(row) === filter).reverse();
    for (const b of filters.children) pressed(b,b.dataset.filter === filter);
    next.hidden = prev.hidden = rows.length < 2;
    strip.replaceChildren();
    rows.forEach((row, i) => {
      const b = button(row.name + (row.count > 1 ? ' × '+row.count : ''), () => select(i));
      const tag = document.createElement('small');
      const food = foodInfo(row);
      tag.textContent = food ? '체력 +' + food.points : wearing(row) ? '착용 중' : slotLabels[slotOf(row)] ?? '물건';
      if (wearing(row)) tag.className = 'equipped';
      b.append(tag);
      strip.append(b);
    });
  }
  async function render(saved, action = 'open') {
    const ticket = ++revision;
    const items = await Promise.all(saved.items.map(product));
    if (ticket !== revision) return;
    bag = {...saved, items};
    el('balance').textContent = bag.coins.toLocaleString('ko-KR') + ' 코인';
    el('count').textContent = items.reduce((count,item) => count + item.count, 0);
    displayLook();
    displayPlaced();
    panel.classList.toggle('inv-empty', !items.length);
    tip.textContent = (items.length || bag.placed.length ? '' : '매장에서 ‘상품 보기’를 누르면 쇼핑할 수 있어요. ') + WALK_METRES+'m 걸을 때마다 '+WALK_COINS+' 코인을 받아요.';
    const groups = new Set(items.map(category));
    filters.hidden = groups.size < 2 && !groups.has('bottom') && !groups.has('hat');
    filters.replaceChildren();
    for (const [code,label] of Object.entries(categories)) {
      if (code !== 'all' && !groups.has(code)) continue;
      const b = button(label, () => { list(code); select(0); });
      b.dataset.filter = code;
      filters.append(b);
    }
    list(groups.has(filter) ? filter : 'all');
    return select(Math.min(index,rows.length-1), action);
  }
  async function open() {
    const ticket = ++revision;
    session++;
    bag = null; index = 0; filter = 'all';
    rows = [];
    strip.replaceChildren();
    for (const id of ['balance','name','shop','index','count','tip','feedback','look']) el(id).textContent = '';
    for (const control of [next, prev, wear, eat, hint, place, placed, camera, modes, filters, el('turn')]) control.hidden = true;
    status.textContent = '쇼핑백 여는 중';
    try {
      const saved = await readBag();
      if (ticket === revision) await render(saved);
    } catch {
      if (ticket === revision) status.textContent = '쇼핑백을 열 수 없습니다. 사이트 저장 권한을 확인해 주세요.';
    }
  }
  return { open, close };
}

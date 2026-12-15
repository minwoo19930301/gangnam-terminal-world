import { readBag, slotOf, itemKey, setFemale, wearItem, takeItem, WALK_COINS, WALK_METRES } from './wallet.js';
import { placeOutside } from './placement.js';
import { keyLabel } from '../keys.js';

// Older bags stored only the shop, floor, unit and product name.
async function product(line) {
  if (line.model || line.shape) return line;
  const { findMerchant, gotoDirectoryEntries } = await import('./catalog.js');
  const shop = line.place === 'gotomall' && line.unit
    ? gotoDirectoryEntries().find(entry => entry.units.includes(line.unit.split('·')[0]))?.merchant : null;
  const found = (shop ?? findMerchant(line.merchant, line.place, line.floor))?.items.find(item => item.name === line.name);
  return found && {...line, shape:found.shape, model:found.model};
}

export function createInventory(panel) {
  const el = id => panel.querySelector('#inv-' + id);
  const stage = el('stage'), status = el('status'), strip = el('strip');
  const prev = el('prev'), next = el('next'), tip = el('tip');
  const heading = panel.querySelector('.inv-heading');
  heading.insertAdjacentHTML('beforebegin', `
    <div class="inv-profile">
      <strong>내 캐릭터</strong>
      <div role="group" aria-label="캐릭터 선택">
        <button type="button" id="inv-male">남성</button>
        <button type="button" id="inv-female">여성</button>
      </div>
    </div>
    <div id="inv-look" aria-label="현재 착용"></div>`);
  strip.insertAdjacentHTML('beforebegin', `
    <div id="inv-actions">
      <button type="button" id="inv-wear" hidden></button>
      <button type="button" id="inv-place" hidden>앞에 놓기</button>
    </div>
    <p id="inv-feedback" role="status" aria-live="polite"></p>`);
  tip.insertAdjacentHTML('beforebegin', `
    <details id="inv-placed" hidden><summary></summary><div></div></details>`);
  const wear = el('wear'), place = el('place'), placed = el('placed'), feedback = el('feedback');
  const male = el('male'), female = el('female');
  const slots = {jacket:'상의', makeup:'화장', necklace:'목걸이'};
  let rows = [], bag, index = 0, revision = 0, view, drag, busy = false, session = 0;
  function close() {
    session++; revision++;
    view?.clear();
    drag = null;
  }
  function displayLook() {
    male.setAttribute('aria-pressed',String(!bag.female));
    female.setAttribute('aria-pressed',String(!!bag.female));
    const look = el('look');
    look.replaceChildren();
    for (const [slot, label] of Object.entries(slots)) {
      const i = rows.findIndex(row => itemKey(row) === bag.equipped[slot]);
      const b = document.createElement('button');
      b.type = 'button'; b.disabled = i < 0;
      b.textContent = i >= 0 ? label+' ✓' : slot === 'jacket' ? '민소매 · 청바지' : label+' 없음';
      if (i >= 0) {
        b.title = rows[i].name;
        b.onclick = () => select(i);
      }
      look.append(b);
    }
  }
  function displayPlaced() {
    placed.hidden = !bag.placed.length;
    placed.querySelector('summary').textContent = '밖에 놓은 물건 · '+bag.placed.length;
    const list = placed.querySelector('div');
    list.replaceChildren();
    for (const entry of bag.placed) {
      const row = document.createElement('div'), name = document.createElement('span'), b = document.createElement('button');
      name.textContent = entry.item.name+' · x '+Math.round(entry.x)+'  z '+Math.round(entry.z);
      b.type = 'button'; b.textContent = '회수';
      b.onclick = () => change(() => takeItem(entry.id),'쇼핑백에 다시 담았어요.', 0);
      row.append(name,b);
      list.append(row);
    }
  }
  async function change(operation, message, nextIndex = index) {
    if (busy) return;
    const current = session;
    busy = true;
    panel.setAttribute('aria-busy','true');
    feedback.textContent = '저장 중…';
    try {
      const result = await operation();
      if (current !== session) return;
      render(result.bag, nextIndex);
      feedback.textContent = message;
    } catch (error) {
      if (current === session) feedback.textContent = error.message || '저장할 수 없어요.';
    } finally {
      busy = false;
      panel.removeAttribute('aria-busy');
    }
  }
  function switchCharacter(value) {
    if (bag && bag.female !== value) change(() => setFemale(value),'캐릭터를 바꿨어요. 3인칭에서 확인해 보세요.');
  }
  female.onclick = () => switchCharacter(true);
  male.onclick = () => switchCharacter(false);

  async function select(i, direction = 0) {
    if (!rows.length) return;
    index = (i + rows.length) % rows.length;
    const row = rows[index], ticket = ++revision;
    feedback.textContent = '';
    wear.hidden = place.hidden = true;
    el('name').textContent = row.name + (row.count > 1 ? ' × ' + row.count : '');
    el('shop').textContent = [row.merchant, row.floor, row.unit].filter(Boolean).join(' · ');
    el('index').textContent = (index + 1) + ' / ' + rows.length;
    for (const [n, button] of Array.from(strip.children).entries()) {
      button.setAttribute('aria-pressed', String(n === index));
      if (n === index) strip.scrollLeft = button.offsetLeft - (strip.clientWidth - button.offsetWidth)/2;
    }
    view?.clear();
    status.textContent = '상품 불러오는 중';
    try {
      const item = await product(row);
      if (revision !== ticket) return;
      if (!item?.model && !item?.shape) {
        status.textContent = '이전에 구매한 상품의 모형이 없습니다.';
        return;
      }
      const slot = slotOf(item), equipped = slot && bag.equipped[slot] === itemKey(row);
      if (slot) {
        wear.hidden = false;
        wear.setAttribute('aria-pressed',String(!!equipped));
        wear.textContent = slot === 'makeup' ? (equipped ? '화장 지우기' : '화장하기') :
          (equipped ? '착용 해제' : slot === 'jacket' ? '상의 입기' : '목걸이 착용');
        wear.onclick = () => change(() => wearItem(item,!equipped),
          equipped ? '기본 모습으로 바꿨어요.' : '적용했어요. 3인칭에서 확인해 보세요.');
      }
      place.textContent = equipped && row.count === 1 ? '해제하고 놓기' : '앞에 놓기';
      place.hidden = false;
      place.onclick = () => change(() => placeOutside(item),
        '앞에 놓았어요. 가까이서 '+keyLabel('interact')+' 키로 다시 주울 수 있어요.');
      const module = await import('./product-view.js');
      if (revision !== ticket) return;
      view ??= module.createProductView(stage);
      await view.show(item);
      if (revision !== ticket) return;
      status.textContent = '';
      if (direction && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        stage.animate([{ transform:'translateX(' + direction*35 + '%)', opacity:.2 }, { transform:'none', opacity:1 }], {duration:240,easing:'ease-out'});
      }
    } catch {
      if (ticket === revision) status.textContent = '모형을 불러오지 못했습니다.';
    }
  }
  const step = d => { if (rows.length > 1) select(index + d, d); };
  prev.onclick = () => step(-1);
  next.onclick = () => step(1);
  panel.closest('dialog').addEventListener('keydown', e => {
    if (panel.hidden || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.preventDefault(); e.stopPropagation();
    step(e.key === 'ArrowLeft' ? -1 : 1);
  });
  // Swipe across a product on touch screens. Mouse drags rotate its 3D preview.
  stage.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch') return;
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
  function render(saved, i) {
    bag = saved;
    rows = bag.items.slice().reverse();
    el('balance').textContent = bag.coins.toLocaleString('ko-KR') + ' 코인';
    displayLook();
    displayPlaced();
    strip.replaceChildren();
    next.hidden = prev.hidden = rows.length < 2;
    panel.classList.toggle('inv-empty', !rows.length);
    tip.textContent = WALK_METRES+'m 걸을 때마다 '+WALK_COINS+' 코인을 받아요.';
    if (!rows.length) {
      revision++;
      index = 0;
      view?.clear();
      wear.hidden = place.hidden = true;
      for (const id of ['name','shop','index']) el(id).textContent = '';
      status.textContent = bag.placed.length ? '모든 물건을 밖에 놓았어요.' : '아직 구매한 물건이 없어요.';
      return;
    }
    rows.forEach((row, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = (bag.equipped[slotOf(row)] === itemKey(row) ? '✓ ' : '') + row.name;
      b.onclick = () => select(i, Math.sign(i-index));
      strip.append(b);
    });
    return select(Math.min(i,rows.length-1));
  }
  async function open() {
    const ticket = ++revision;
    session++;
    bag = null;
    rows = [];
    strip.replaceChildren();
    for (const id of ['balance','name','shop','index','tip','feedback','look']) el(id).textContent = '';
    next.hidden = prev.hidden = wear.hidden = place.hidden = placed.hidden = true;
    status.textContent = '쇼핑백 여는 중';
    try {
      const saved = await readBag();
      if (ticket === revision) await render(saved,0);
    } catch {
      if (ticket === revision) status.textContent = '쇼핑백을 열 수 없습니다. 사이트 저장 권한을 확인해 주세요.';
    }
  }
  return { open, close };
}

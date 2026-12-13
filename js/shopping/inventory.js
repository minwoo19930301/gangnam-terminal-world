import { readBag } from './wallet.js';

// Older bags stored only the shop, floor, unit and product name.
async function product(line) {
  if (line.model || line.shape) return line;
  const { findMerchant, gotoDirectoryEntries } = await import('./catalog.js');
  const shop = line.place === 'gotomall' && line.unit
    ? gotoDirectoryEntries().find(entry => entry.units.includes(line.unit.split('·')[0]))?.merchant : null;
  return (shop ?? findMerchant(line.merchant, line.place, line.floor))?.items.find(item => item.name === line.name);
}

export function createInventory(panel) {
  const el = id => panel.querySelector('#inv-' + id);
  const stage = el('stage'), status = el('status'), strip = el('strip');
  const prev = el('prev'), next = el('next');
  let rows = [], index = 0, revision = 0, view, drag;
  function close() {
    revision++;
    view?.clear();
    drag = null;
  }
  async function select(i, direction = 0) {
    if (!rows.length) return;
    index = (i + rows.length) % rows.length;
    const row = rows[index], ticket = ++revision;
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
      const [item, module] = await Promise.all([product(row), import('./product-view.js')]);
      if (revision !== ticket) return;
      if (!item?.model && !item?.shape) {
        status.textContent = '이전에 구매한 상품의 모형이 없습니다.';
        return;
      }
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
  async function open() {
    const ticket = ++revision;
    rows = [];
    strip.replaceChildren();
    for (const id of ['balance','name','shop','index','tip']) el(id).textContent = '';
    next.hidden = prev.hidden = true;
    status.textContent = '쇼핑백 여는 중';
    try {
      const bag = await readBag();
      if (ticket !== revision) return;
      el('balance').textContent = bag.coins.toLocaleString('ko-KR') + ' 코인';
      rows = bag.items.slice().reverse();
      if (!rows.length) {
        status.textContent = '아직 구매한 물건이 없어요.';
        el('tip').textContent = '매장에서 상품을 구매하면 여기에 보관됩니다.';
        return;
      }
      next.hidden = prev.hidden = rows.length < 2;
      rows.forEach((row, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = row.name;
        b.onclick = () => select(i, Math.sign(i-index));
        strip.append(b);
      });
      el('tip').textContent = rows.length > 1 ? '← → 또는 좌우로 밀어 상품 보기' : '매장에서 구매한 상품입니다.';
      await select(0);
    } catch {
      if (ticket === revision) status.textContent = '쇼핑백을 열 수 없습니다. 사이트 저장 권한을 확인해 주세요.';
    }
  }
  return { open, close };
}

import { garmentShapes } from './apparel-search.js';

const searchKey = text => text.normalize('NFKC').toLowerCase().replace(/[\s-]/g, '');

export function createShopGuide(counter) {
  const dialog = document.getElementById('shop-guide');
  const query = document.getElementById('guide-query');
  const results = document.getElementById('guide-results');
  const count = document.getElementById('guide-count');
  let entries;

  function render() {
    const filter = searchKey(query.value);
    const shapes = garmentShapes(filter);
    const rows = entries.filter(row => shapes
      ? row.merchant.items.some(item => shapes.has(item.shape))
      : row.search.some(key => key.includes(filter)));
    count.textContent = rows.length ? rows.length + '개 매장' : '일치하는 매장이 없습니다.';
    results.replaceChildren();
    function append(start) {
      for (const row of rows.slice(start, start + 36)) {
        const button = document.createElement('button');
        const title = document.createElement('b'), items = document.createElement('span');
        title.textContent = row.unit + ' · ' + row.name;
        const goods = row.merchant.items.map(i => i.name).join(' · ');
        items.textContent = goods || '공식 점포 안내 · 판매 품목 미확인';
        if (goods && row.merchant.example && !row.merchant.sourceNote) items.append(' (업종 예시)');
        button.type = 'button';
        button.append(title, items);
        button.onclick = () => counter.open(row.merchant, {name:row.name, place:'gotomall', floor:'B1', unit:row.unit});
        results.append(button);
      }
      if (start + 36 < rows.length) {
        const more = document.createElement('button');
        more.type = 'button'; more.textContent = '매장 더 보기';
        more.onclick = () => {
          more.remove(); append(start + 36);
          results.children[start + 36]?.focus();
        };
        results.append(more);
      }
    }
    append(0);
    results.scrollTop = 0;
  }
  query.oninput = render;
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.isComposing || counter.active) return;
    event.preventDefault();
    event.stopPropagation();
    dialog.close();
  });
  document.getElementById('guide-close').onclick = () => dialog.close();
  return {
    get active() { return dialog.open; },
    open(getEntries) {
      if (dialog.open) return;
      entries ??= getEntries().map(row => {
        const unit = row.units.map((id, i) => i && id[0] === row.units[i-1][0] ? id.slice(2) : id).join('·');
        const search = [...row.merchant.stores, row.name, ...row.units, ...row.merchant.items.map(i => i.name)].map(searchKey);
        return {...row, unit, search};
      });
      query.value = ''; render();
      document.exitPointerLock?.(); dialog.showModal(); query.focus();
    },
  };
}

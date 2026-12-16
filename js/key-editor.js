import { KEYS, KEY_GROUPS, bindingLabel, keyIs, keyLabel, resetKeyBindings, setKeyBinding } from './keys.js';

export function createKeyEditor(container, onChange) {
  const toolbar = document.createElement('div');
  toolbar.className = 'key-toolbar';
  const status = document.createElement('span');
  status.setAttribute('role', 'status');
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.dataset.keyReset = '';
  reset.textContent = '기본값 복원';
  toolbar.append(status, reset);
  const list = document.createElement('div');
  list.className = 'key-list';
  container.replaceChildren(toolbar, list);

  const rows = new Map();
  let pending = null;
  function message(text, error = false) {
    status.textContent = text;
    status.classList.toggle('key-error', error);
  }
  function cancel() {
    document.removeEventListener('keydown', capture, true);
    if (pending) {
      const row = rows.get(pending);
      row.setAttribute('aria-pressed', 'false');
      row.lastElementChild.textContent = bindingLabel(pending);
      pending = null;
    }
    message('항목을 선택하고 새 키를 눌러 주세요.');
  }
  function changed(result, text) {
    cancel();
    for (const [id, row] of rows) row.lastElementChild.textContent = bindingLabel(id);
    if (result.saved) message(text);
    else message('키를 변경했지만 브라우저에 저장하지 못했어요.', true);
    onChange?.();
  }
  function capture(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.repeat) return;
    if (keyIs('settings', event)) return cancel();
    const modifier = pending === 'crouch' && (event.key === 'Control' || event.key === 'Meta');
    if (event.altKey || (event.ctrlKey && event.metaKey) || ((event.metaKey || event.ctrlKey) && !modifier)) {
      message('키 하나만 눌러 주세요.', true);
      return;
    }
    const result = setKeyBinding(pending, event.code);
    if (!result.ok) return message(result.error, true);
    changed(result, `${keyLabel(pending)} 키로 변경했어요.`);
  }
  function listen(id, row) {
    const wasPending = pending === id;
    cancel();
    if (wasPending) return;
    pending = id;
    row.setAttribute('aria-pressed', 'true');
    row.lastElementChild.textContent = '입력 대기';
    message(`새 키를 눌러 주세요. ${keyLabel('settings')}로 취소해요.`);
    document.addEventListener('keydown', capture, true);
  }

  for (const [group, ids] of KEY_GROUPS) {
    const header = document.createElement('h3');
    header.textContent = group;
    list.append(header);
    for (const id of ids) {
      const row = document.createElement('button');
      row.type = 'button';
      row.dataset.keyAction = id;
      row.setAttribute('aria-pressed', 'false');
      row.textContent = KEYS.find(k => k.id === id).text;
      const chip = document.createElement('span');
      chip.textContent = bindingLabel(id);
      row.append(chip);
      row.onclick = () => listen(id, row);
      list.append(row);
      rows.set(id, row);
    }
  }
  reset.onclick = () => changed(resetKeyBindings(), '모든 키를 기본값으로 복원했어요.');
  cancel();
  return { cancel };
}

// Every key and mouse button of the page in one table: what it does, in which situations, and the label the help,
// the quick controls, the prompts and the toasts show. js/main.js, js/map.js and js/drive/index.js read their keys from
// here (no key code written anywhere else); tests/keys.mjs fails when two actions share a key in one situation.
// No three.js import (the test reads it headless).
//
// Situations (ctx):
//   walk    on foot                         fly     on foot, flying (G)
//   drive   in the car                      weapon  on foot with a weapon drawn
//   menu    the lift menu open (E)          shop    a shop counter open
//   map     the full map open (M)
// Codes are KeyboardEvent.code values; 'Shift+KeyN' is N with Shift held; 'Mouse0' / 'Mouse2' are the left and
// right mouse buttons. `reserved`: kept free for a mode not built yet, not shown in the help.

const FOOT = ['walk', 'fly', 'weapon'];
const PLAY = ['walk', 'fly', 'drive', 'weapon'];
const digits = (from, to) => Array.from({ length: to - from + 1 }, (_, i) => 'Digit' + (from + i));

// Command is Meta on Apple keyboards. Keep Ctrl there as an alternative
// for browsers that reserve Command shortcuts. Never bind the Windows key.
const apple = /Mac|iPhone|iPad|iPod/.test(globalThis.navigator?.platform ?? '');
const command = ['MetaLeft', 'MetaRight'];
const crouchKeys = [...(apple ? command : []), 'ControlLeft', 'ControlRight'];

const DEFAULT_KEYS = [
  // moving
  { id: 'forward', codes: ['KeyW', 'ArrowUp'], label: 'W', ctx: [...FOOT, 'drive'], text: '앞으로 (운전: 가속)' },
  { id: 'back', codes: ['KeyS', 'ArrowDown'], label: 'S', ctx: [...FOOT, 'drive'], text: '뒤로 (운전: 브레이크/후진)' },
  { id: 'left', codes: ['KeyA', 'ArrowLeft'], label: 'A', ctx: [...FOOT, 'drive'], text: '왼쪽 (운전: 핸들)' },
  { id: 'right', codes: ['KeyD', 'ArrowRight'], label: 'D', ctx: [...FOOT, 'drive'], text: '오른쪽 (운전: 핸들)' },
  { id: 'run', codes: ['ShiftLeft', 'ShiftRight'], label: 'Shift', ctx: FOOT, text: '달리기 (비행: 빠르게)' },
  { id: 'crouch', codes: crouchKeys, label: apple ? '⌘' : 'Ctrl', ctx: ['walk', 'weapon'], text: '한쪽 무릎 꿇기 · 낮은 자세로 이동' },
  { id: 'jump', codes: ['Space'], label: 'Space', ctx: ['walk', 'weapon'], text: '점프' },
  { id: 'up', codes: ['Space'], label: 'Space', ctx: ['fly'], text: '비행 상승' },
  { id: 'down', codes: ['KeyC', 'ControlLeft'], label: 'C', ctx: ['fly'], text: '비행 하강' },
  { id: 'handbrake', codes: ['Space'], label: 'Space', ctx: ['drive'], text: '핸드브레이크' },
  // on foot
  { id: 'car', codes: ['KeyF'], label: 'F', ctx: PLAY, text: '차 타기/내리기 · 주행 차량 빼앗기' },
  { id: 'fly', codes: ['KeyG'], label: 'G', ctx: FOOT, text: '비행 모드' },
  { id: 'interact', codes: ['KeyE'], label: 'E', ctx: FOOT, text: '상호작용 (엘리베이터·상점)' },
  { id: 'respawn', codes: ['KeyR'], label: 'R', ctx: ['walk', 'fly'], text: '처음 위치' },
  // everywhere while playing
  { id: 'map', codes: ['KeyM'], label: 'M', ctx: [...PLAY, 'map'], text: '지도 열기/닫기' },
  { id: 'night', codes: ['KeyN'], label: 'N', ctx: PLAY, text: '밤/낮' },
  { id: 'live', codes: ['Shift+KeyN'], label: 'Shift+N', ctx: PLAY, text: '서울 실시간' },
  { id: 'weather', codes: ['KeyY'], label: 'Y', ctx: PLAY, text: '날씨(맑음/비/눈)' },
  { id: 'view', codes: ['KeyV'], label: 'V', ctx: PLAY, text: '1인칭/3인칭/GTA 모드' },
  { id: 'mute', codes: ['KeyK'], label: 'K', ctx: PLAY, text: '소리 끄기/켜기' },
  { id: 'volDown', codes: ['BracketLeft'], label: '[', ctx: PLAY, text: '음량 줄이기' },
  { id: 'volUp', codes: ['BracketRight'], label: ']', ctx: PLAY, text: '음량 키우기' },
  { id: 'settings', codes: ['Escape'], label: 'Esc', ctx: PLAY, text: '게임 설정 열기/닫기' },
  { id: 'help', codes: ['KeyH'], label: 'H', ctx: PLAY, text: '도움말' },
  { id: 'zoomIn', codes: ['Equal', 'NumpadAdd'], label: '+', ctx: [...PLAY, 'map'], text: '지도 확대' },
  { id: 'zoomOut', codes: ['Minus', 'NumpadSubtract'], label: '-', ctx: [...PLAY, 'map'], text: '지도 축소' },
  // GTA mode on foot
  { id: 'weapon', codes: ['KeyQ'], label: 'Q', ctx: ['walk', 'weapon'], text: '무기 꺼내기/넣기' },
  { id: 'unarmed', codes: ['Digit0'], label: '0', ctx: ['walk', 'weapon'], text: '맨손' },
  { id: 'weapon1', codes: ['Digit1'], label: '1', ctx: ['walk', 'weapon'], text: '무기 1' },
  { id: 'weapon2', codes: ['Digit2'], label: '2', ctx: ['walk', 'weapon'], text: '무기 2' },
  { id: 'weapon3', codes: ['Digit3'], label: '3', ctx: ['walk', 'weapon'], text: '무기 3' },
  { id: 'weapon4', codes: ['Digit4'], label: '4', ctx: ['walk', 'weapon'], text: '무기 4' },
  { id: 'weapon5', codes: ['Digit5'], label: '5', ctx: ['walk', 'weapon'], text: '무기 5' },
  { id: 'fire', codes: ['Mouse0'], label: '왼쪽 클릭', ctx: ['weapon'], text: '쏘기' },
  { id: 'aim', codes: ['Mouse2'], label: '오른쪽 클릭', ctx: ['weapon'], text: '조준' },
  { id: 'reload', codes: ['KeyR'], label: 'R', ctx: ['weapon'], text: '재장전' },
  // the lift menu
  { id: 'floor', codes: [...digits(0, 9), 'Numpad0', 'Numpad1', 'Numpad2', 'Numpad3', 'Numpad4', 'Numpad5', 'Numpad6', 'Numpad7', 'Numpad8', 'Numpad9'], label: '숫자', ctx: ['menu'], text: '층 고르기' },
  { id: 'menuClose', codes: ['Escape', 'KeyE'], label: 'E', ctx: ['menu'], text: '닫기' },
  // a shop counter
  { id: 'shopPick', codes: digits(1, 9), label: '숫자', ctx: ['shop'], text: '물건 고르기' },
  { id: 'shopBuy', codes: ['Enter'], label: 'Enter', ctx: ['shop'], text: '사기' },
  { id: 'shopClose', codes: ['Escape', 'KeyE'], label: 'E', ctx: ['shop'], text: '닫기' },
  // the full map
  { id: 'mapClose', codes: ['Escape'], label: 'Esc', ctx: ['map'], text: '지도 닫기' },
  { id: 'mapFocus', codes: ['Tab'], label: 'Tab', ctx: ['map'], text: '다음 버튼' },
];

export const CONTEXTS = ['walk', 'fly', 'drive', 'weapon', 'menu', 'shop', 'map'];
export const KEYS = DEFAULT_KEYS.map(k => ({ ...k }));
const BY = Object.fromEntries(KEYS.map(k => [k.id, k]));
// codes that also have a Shift chord: the plain code then only matches without Shift (N vs Shift+N)
const CHORDED = new Set();
const need = id => { const k = BY[id]; if (!k) throw new Error('no key action ' + id); return k; };

// the keydown event e is a press of action `id`
export function keyIs(id, e) {
  return need(id).codes.some(c => c.startsWith('Shift+') ? e.shiftKey && e.code === c.slice(6) : e.code === c && !(e.shiftKey && CHORDED.has(c)));
}
// action `id` is held, from a map of held codes (keys[e.code] = true on keydown, false on keyup)
export const keyHeld = (id, held) => need(id).codes.some(c => !!held[c]);
export const keyLabel = id => need(id).label;
// every code an action uses (chords as their plain key)
export const keyCodes = ids => new Set(ids.flatMap(id => need(id).codes.map(c => c.replace('Shift+', ''))));

// The map swallows gameplay shortcuts and releases held controls when opened.
const MOVE_ACTIONS = ['forward', 'back', 'left', 'right', 'run', 'crouch', 'jump', 'up', 'down', 'handbrake'];
const SLOTS = ['weapon1', 'weapon2', 'weapon3', 'weapon4', 'weapon5'];
const MAP_BLOCKED = [...MOVE_ACTIONS, 'car', 'fly', 'interact', 'respawn', 'night', 'live', 'help', 'weapon', 'unarmed', ...SLOTS, 'reload'];
export const MAP_SWALLOWS = new Set();
export const MOVE_CODES = new Set();

export function releaseKey(held, e) {
  held[e.code] = false;
  // macOS can omit the letter's keyup while Command is down. Don't let the
  // player keep walking after releasing a Command + movement chord.
  if (command.includes(e.code) && !e.metaKey && keyIs('crouch', e)) {
    for (const code of MOVE_CODES) {
      if (!/^(Control|Shift)/.test(code)) held[code] = false;
    }
  }
}

// Pairs of actions sharing a code in one situation: [{ ctx, code, ids }]
export function keyClashes(list = KEYS) {
  const out = [];
  for (const ctx of CONTEXTS) {
    const seen = new Map();
    for (const k of list) if (k.ctx.includes(ctx)) for (const c of k.codes) {
      if (seen.has(c)) out.push({ ctx, code: c, ids: [seen.get(c), k.id] }); else seen.set(c, k.id);
    }
  }
  return out;
}

// the help panel (H): one line per group, labels from the table
const L = keyLabel;
export function movementLabel() {
  const keys = ['forward', 'left', 'back', 'right'].map(L);
  return keys.join(keys.every(k => k.length === 1) ? '' : ' ');
}
export const HELP = [];
function makeHelp() {
  const slots = SLOTS.map(L);
  const select = slots.every((label, i) => label === String(i + 1)) ? '1~5' : slots.join(' ');
  return [
    ['걷기', [[movementLabel(), '이동'], ['마우스', '시점'], [L('run'), '달리기'], [L('jump'), '점프'], [bindingLabel('crouch'), '누르고 한쪽 무릎 꿇기'], [L('interact'), '엘리베이터/상호작용'], [L('map'), '지도(클릭해서 순간이동)'], [`${L('zoomIn')} ${L('zoomOut')}`, '지도 확대/축소'], [L('respawn'), '처음 위치']]],
    ['비행', [[L('fly'), '비행 모드 켜기/끄기'], [`${L('up')}/${L('down')}`, '위/아래'], [L('run'), '빠르게']]],
    ['차', [[L('car'), '차 옆에서 타기 · 주행 차량 빼앗기 · 다시 누르면 내리기'], [L('forward'), '가속'], [L('back'), '브레이크/후진'], [`${L('left')}/${L('right')}`, '핸들'], [L('handbrake'), '핸드브레이크'], ['마우스', '카메라']]],
    ['상점', [[L('interact'), '상점에서 상품 보기'], [L('shopPick'), '상품 선택'], [L('shopBuy'), '구매'], [L('shopClose'), '닫기']]],
    ['GTA', [[L('weapon'), '길게 눌러 선택 · 짧게 눌러 꺼내기/넣기'], [L('unarmed'), '맨손'], [`${select} / 휠`, '무기 전환'], [L('aim'), '조준'], [L('fire'), '발사'], [L('reload'), '재장전']]],
    ['화면·소리', [[L('settings'), '게임 설정'], [L('night'), '밤/낮'], [L('live'), '서울 실시간'], [L('weather'), '날씨(맑음/비/눈)'], [L('view'), '1인칭/3인칭/GTA 모드'], [L('mute'), '소리 끄기/켜기'], [`${L('volDown')} ${L('volUp')}`, '음량 (소리는 첫 키나 클릭 뒤에 나요)'], [L('help'), '도움말']]],
  ];
}
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
export function helpHTML() {
  return '<b>조작</b><br>' + HELP.map(([title, items]) => `${esc(title)} · ` + items.map(([k, t]) => `${esc(k)} ${esc(t)}`).join(' · ')).join('<br>');
}
// Screen-reader description for the quick controls
export function startKeysText() {
  return [[movementLabel(), '이동'], ['마우스', '시점'], [L('interact'), '엘리베이터·상점'], [L('map'), '지도'], [L('car'), '차 타기'], [L('fly'), '비행'], [L('night'), '밤/낮'], [L('weather'), '날씨'], [L('view'), '3인칭/GTA'], [L('mute'), '소리'], [L('settings'), '설정']].map(([k, t]) => `${k} ${t}`).join(' · ');
}

// Only gameplay keyboard controls are editable. Dialog navigation, mouse buttons and
// the settings shortcut remain available even if the saved bindings are damaged.
export const KEY_GROUPS = [
  ['이동과 운전', ['forward', 'back', 'left', 'right', 'run', 'crouch', 'jump', 'car', 'handbrake']],
  ['탐색과 비행', ['interact', 'respawn', 'fly', 'up', 'down', 'map', 'zoomIn', 'zoomOut']],
  ['화면과 소리', ['view', 'night', 'live', 'weather', 'mute', 'volDown', 'volUp', 'help']],
  ['GTA', ['weapon', 'unarmed', ...SLOTS, 'reload']],
];
const editable = new Set(KEY_GROUPS.flatMap(([, ids]) => ids));
const special = {
  ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Space: 'Space', Enter: 'Enter',
  MetaLeft: '⌘', MetaRight: '⌘', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', ShiftLeft: 'Shift', ShiftRight: 'Shift', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=',
  Backquote: '`', Backslash: '\\', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/',
  NumpadAdd: 'Num +', NumpadSubtract: 'Num -', NumpadMultiply: 'Num ×', NumpadDivide: 'Num ÷', NumpadDecimal: 'Num .',
};
function codeLabel(code) {
  if (typeof code !== 'string') return '';
  if (/^(Key[A-Z]|Digit\d)$/.test(code)) return code.slice(-1);
  if (/^Numpad\d$/.test(code)) return 'Num ' + code.slice(-1);
  return Object.hasOwn(special, code) ? special[code] : '';
}
export function bindingLabel(id) {
  const k = need(id);
  const extra = k.codes.slice(1).map(codeLabel);
  return [...new Set([k.label, ...extra])].join(' / ');
}

const STORAGE = 'gtw.keys';
let overrides = {};
function configured(changes) {
  const result = DEFAULT_KEYS.map(k => {
    const code = changes[k.id];
    if (!code) return k;
    const codes = code.startsWith('Shift') ? ['ShiftLeft', 'ShiftRight'] : [code];
    return { ...k, codes, label: codeLabel(code) };
  });
  // Interaction opens and closes both dialogs. Keep Esc as a second way out.
  if (changes.interact) {
    const interact = result.find(k => k.id === 'interact');
    for (const id of ['menuClose', 'shopClose']) {
      const i = result.findIndex(k => k.id === id);
      result[i] = { ...result[i], codes: ['Escape', ...interact.codes], label: interact.label };
    }
  }
  return result;
}

function conflict(list) {
  const clash = keyClashes(list)[0];
  if (clash) return clash.ids;
  // N and Shift+N can coexist, but after moving night, a held movement key or a
  // release action on N must not also trigger live time while sprinting.
  const live = list.find(k => k.id === 'live').codes[0];
  if (live.startsWith('Shift+')) {
    const other = list.find(k => k.id !== 'night' && k.codes.includes(live.slice(6)));
    if (other) return [other.id, 'live'];
  }
}

function apply(changes, list) {
  overrides = changes;
  for (const k of list) Object.assign(BY[k.id], k);
  CHORDED.clear();
  for (const k of KEYS) for (const code of k.codes) if (code.startsWith('Shift+')) CHORDED.add(code.slice(6));
  MAP_SWALLOWS.clear();
  for (const code of keyCodes(MAP_BLOCKED)) MAP_SWALLOWS.add(code);
  MOVE_CODES.clear();
  for (const code of keyCodes(MOVE_ACTIONS)) MOVE_CODES.add(code);
  HELP.splice(0, HELP.length, ...makeHelp());
}

function save(changes, list) {
  apply(changes, list);
  try {
    if (Object.keys(changes).length) window.localStorage.setItem(STORAGE, JSON.stringify(changes));
    else window.localStorage.removeItem(STORAGE);
    return { ok: true, saved: true };
  } catch {
    return { ok: true, saved: false };
  }
}

function validBinding(id, code) {
  if (!editable.has(id) || !codeLabel(code)) return false;
  if (command.includes(code) || code.startsWith('Control')) return id === 'crouch' && crouchKeys.includes(code);
  return true;
}

function defaultBinding(id, code) {
  if (id === 'crouch') return crouchKeys.includes(code);
  return DEFAULT_KEYS.find(k => k.id === id).codes[0] === code;
}

export function setKeyBinding(id, code) {
  if (!validBinding(id, code)) return { ok: false, error: '이 키는 지정할 수 없어요. 다른 키를 눌러 주세요.' };
  const changes = { ...overrides, [id]: code };
  if (defaultBinding(id, code)) delete changes[id];
  const list = configured(changes);
  const clash = conflict(list);
  if (clash) {
    const other = clash.find(k => k !== id && k !== 'menuClose' && k !== 'shopClose');
    return { ok: false, error: `‘${need(other).text}’에 사용 중인 키예요.` };
  }
  return save(changes, list);
}

export function resetKeyBindings() {
  return save({}, DEFAULT_KEYS);
}

// Validate the complete set at once, so keys swapped via a third key survive reload.
function restore() {
  const changes = {};
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORAGE));
    for (const id of editable) {
      const code = saved?.[id];
      if (validBinding(id, code) && !defaultBinding(id, code)) changes[id] = code;
    }
  } catch { /* Disabled storage or invalid JSON: use the defaults. */ }
  const list = configured(changes);
  if (conflict(list)) apply({}, DEFAULT_KEYS);
  else apply(changes, list);
}
restore();

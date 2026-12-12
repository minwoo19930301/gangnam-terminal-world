// Every key and mouse button of the page in one table: what it does, in which situations, and the label the help,
// the start card, the prompts and the toasts show. js/main.js, js/map.js and js/drive/index.js read their keys from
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

export const KEYS = [
  // moving
  { id: 'forward', codes: ['KeyW', 'ArrowUp'], label: 'W', ctx: [...FOOT, 'drive'], text: '앞으로 (운전: 가속)' },
  { id: 'back', codes: ['KeyS', 'ArrowDown'], label: 'S', ctx: [...FOOT, 'drive'], text: '뒤로 (운전: 브레이크/후진)' },
  { id: 'left', codes: ['KeyA', 'ArrowLeft'], label: 'A', ctx: [...FOOT, 'drive'], text: '왼쪽 (운전: 핸들)' },
  { id: 'right', codes: ['KeyD', 'ArrowRight'], label: 'D', ctx: [...FOOT, 'drive'], text: '오른쪽 (운전: 핸들)' },
  { id: 'run', codes: ['ShiftLeft', 'ShiftRight'], label: 'Shift', ctx: FOOT, text: '달리기 (비행: 빠르게)' },
  { id: 'jump', codes: ['Space'], label: 'Space', ctx: ['walk', 'weapon'], text: '점프' },
  { id: 'up', codes: ['Space'], label: 'Space', ctx: ['fly'], text: '위로' },
  { id: 'down', codes: ['KeyC', 'ControlLeft'], label: 'C', ctx: ['fly'], text: '아래로' },
  { id: 'handbrake', codes: ['Space'], label: 'Space', ctx: ['drive'], text: '핸드브레이크' },
  // on foot
  { id: 'car', codes: ['KeyF'], label: 'F', ctx: PLAY, text: '차 타기/내리기' },
  { id: 'fly', codes: ['KeyG'], label: 'G', ctx: ['walk', 'fly'], text: '비행 모드' },
  { id: 'interact', codes: ['KeyE'], label: 'E', ctx: FOOT, text: '엘리베이터/상호작용' },
  { id: 'respawn', codes: ['KeyR'], label: 'R', ctx: ['walk', 'fly'], text: '처음 위치' },
  // everywhere while playing
  { id: 'map', codes: ['KeyM'], label: 'M', ctx: [...PLAY, 'map'], text: '지도 열기/닫기(클릭해서 순간이동)' },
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
  { id: 'weapon1', codes: ['Digit1'], label: '1', ctx: ['walk', 'weapon'], text: '무기 1' },
  { id: 'weapon2', codes: ['Digit2'], label: '2', ctx: ['walk', 'weapon'], text: '무기 2' },
  { id: 'weapon3', codes: ['Digit3'], label: '3', ctx: ['walk', 'weapon'], text: '무기 3' },
  { id: 'weapon4', codes: ['Digit4'], label: '4', ctx: ['walk', 'weapon'], text: '무기 4' },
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
const BY = Object.fromEntries(KEYS.map(k => [k.id, k]));
// codes that also have a Shift chord: the plain code then only matches without Shift (N vs Shift+N)
const CHORDED = new Set(KEYS.flatMap(k => k.codes).filter(c => c.startsWith('Shift+')).map(c => c.slice(6)));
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

// While the full map is open, these do nothing in the game (js/map.js swallows them before js/main.js).
export const MAP_SWALLOWS = keyCodes(['forward', 'back', 'left', 'right', 'run', 'jump', 'down', 'car', 'fly', 'interact', 'respawn', 'night', 'help', 'weapon', 'weapon1', 'weapon2', 'weapon3', 'weapon4']);
// Held movement keys, let go when the map opens (it takes the keyups).
export const MOVE_CODES = keyCodes(['forward', 'back', 'left', 'right', 'run', 'jump', 'down']);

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
export const HELP = [
  ['걷기', [[`${L('forward')}${L('left')}${L('back')}${L('right')}`, '이동'], ['마우스', '시점'], [L('run'), '달리기'], [L('jump'), '점프'], [L('interact'), '엘리베이터/상호작용'], [L('map'), '지도(클릭해서 순간이동)'], [L('respawn'), '처음 위치']]],
  ['비행', [[L('fly'), '비행 모드 켜기/끄기'], [`${L('up')}/${L('down')}`, '위/아래'], [L('run'), '빠르게']]],
  ['차', [[L('car'), '차 옆에서 타기, 다시 누르면 내리기'], [L('forward'), '가속'], [L('back'), '브레이크/후진'], [`${L('left')}/${L('right')}`, '핸들'], [L('handbrake'), '핸드브레이크'], ['마우스', '카메라']]],
  ['상점', [[L('interact'), '상점에서 상품 보기'], [L('shopPick'), '상품 선택'], [L('shopBuy'), '구매'], [L('shopClose'), '닫기']]],
  ['GTA', [[L('weapon'), '길게 눌러 선택 · 짧게 눌러 꺼내기/넣기'], [`${L('weapon1')}~${L('weapon4')} / 휠`, '무기 전환'], [L('aim'), '조준'], [L('fire'), '발사'], [L('reload'), '재장전']]],
  ['화면·소리', [[L('settings'), '게임 설정'], [L('night'), '밤/낮'], [L('live'), '서울 실시간'], [L('weather'), '날씨(맑음/비/눈)'], [L('view'), '1인칭/3인칭/GTA 모드'], [L('mute'), '소리 끄기/켜기'], [`${L('volDown')} ${L('volUp')}`, '음량 (소리는 첫 키나 클릭 뒤에 나요)'], [L('help'), '도움말']]],
];
const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
export function helpHTML() {
  return '<b>조작</b><br>' + HELP.map(([title, items]) => `${esc(title)} · ` + items.map(([k, t]) => `${esc(k)} ${esc(t)}`).join(' · ')).join('<br>');
}
// the start card's one line
export function startKeysText() {
  return [[`${L('forward')}${L('left')}${L('back')}${L('right')}`, '이동'], ['마우스', '시점'], [L('interact'), '엘리베이터·상점'], [L('map'), '지도'], [L('car'), '차 타기'], [L('fly'), '비행'], [L('night'), '밤/낮'], [L('weather'), '날씨'], [L('view'), '3인칭/GTA'], [L('mute'), '소리'], [L('settings'), '설정']].map(([k, t]) => `${k} ${t}`).join(' · ');
}

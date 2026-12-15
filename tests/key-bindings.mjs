// node tests/key-bindings.mjs — headless, including a new module instance per page load
import assert from 'node:assert/strict';

const stored = new Map();
globalThis.window = { localStorage: {
  getItem: key => stored.get(key) ?? null,
  setItem: (key, value) => stored.set(key, value),
  removeItem: key => stored.delete(key),
} };
let load = 0;
const reload = () => import(`../js/keys.js?load=${++load}`);
const keys = await reload();
const { setKeyBinding, resetKeyBindings, keyLabel, keyIs, keyHeld, MAP_SWALLOWS, MOVE_CODES, HELP, helpHTML, startKeysText } = keys;
const defaults = JSON.stringify(keys.KEYS);
const event = (code, shiftKey = false) => ({ code, shiftKey });
function assign(id, code) {
  assert.deepEqual(setKeyBinding(id, code), { ok: true, saved: true }, id + ' → ' + code);
  assert.deepEqual(keys.keyClashes(), []);
}
function reject(id, code) {
  const before = JSON.stringify(keys.KEYS), saved = stored.get('gtw.keys');
  const result = setKeyBinding(id, code);
  assert.equal(result.ok, false, id + ' → ' + code);
  assert.ok(result.error);
  assert.equal(JSON.stringify(keys.KEYS), before);
  assert.equal(stored.get('gtw.keys'), saved);
}

reject('settings', 'KeyZ');
reject('car', 'Escape');
reject('map', 'Tab');
reject('interact', 'Digit7'); // lift floors & shop items
reject('interact', 'Enter');  // shop purchase
reject('car', 'KeyG');
reject('car', 'ArrowUp');
reject('weapon5', 'KeyQ');
reject('weapon5', 'Digit0');
reject('fly', 'KeyR');
reject('fire', 'KeyJ');
reject('floor', 'KeyJ');
reject('unknown', 'KeyJ');
reject('view', 'Mouse0');
reject('left', '__proto__');
assert.equal(stored.size, 0);

assign('crouch', 'KeyZ');
assert.ok(keyHeld('crouch', { KeyZ: true }) && !keyHeld('crouch', {ControlLeft:true}));
assign('crouch', 'ControlRight');
assert.ok(keyHeld('crouch', {ControlLeft:true}) && keyHeld('crouch', {ControlRight:true}));

assign('car', 'KeyJ');
assert.ok(keyIs('car', event('KeyJ')) && !keyIs('car', event('KeyF')));
assert.ok(MAP_SWALLOWS.has('KeyJ') && !MAP_SWALLOWS.has('KeyF'));
assert.match(helpHTML(), /J 차 옆에서/);
assert.match(startKeysText(), /J 차 타기/);
assert.ok(HELP.find(([group]) => group === '차')[1].some(([label]) => label === 'J'));
reject('interact', 'KeyJ');
assign('interact', 'KeyF');
for (const id of ['menuClose', 'shopClose']) {
  assert.equal(keyLabel(id), 'F');
  assert.ok(keyIs(id, event('KeyF')) && keyIs(id, event('Escape')) && !keyIs(id, event('KeyE')));
}
assert.match(helpHTML(), /F 닫기/);
assign('forward', 'KeyI');
assert.ok(keyHeld('forward', { KeyI: true }) && !keyHeld('forward', { KeyW: true }));
assert.match(startKeysText(), /IASD 이동/);
assign('up', 'KeyB');
assign('jump', 'KeyB'); // mutually exclusive walking & flying
assign('handbrake', 'KeyP');
for (const set of [MOVE_CODES, MAP_SWALLOWS]) {
  assert.ok(['KeyI', 'KeyB', 'KeyP'].every(code => set.has(code)));
  assert.ok(!set.has('KeyW') && !set.has('Space'));
}
assign('unarmed', 'KeyU');
assert.match(helpHTML(), /U 맨손/);
assert.ok(MAP_SWALLOWS.has('KeyU') && !MAP_SWALLOWS.has('Digit0'));
assign('weapon3', 'Digit7');
assert.match(helpHTML(), /1 2 7 4 5/);
assert.ok(MAP_SWALLOWS.has('Digit7') && !MAP_SWALLOWS.has('Digit3'));
assign('night', 'KeyT');
reject('forward', 'KeyN'); // live time still uses Shift+N
assert.ok(keyIs('live', event('KeyN', true)));
assign('live', 'KeyL');
assign('forward', 'KeyN');
assert.ok(keyIs('forward', event('KeyN', true)) && !keyIs('live', event('KeyN', true)));
assign('map', 'KeyZ');
assign('zoomIn', 'KeyM');
assert.ok(keyIs('map', event('KeyZ')) && keyIs('zoomIn', event('KeyM')));
assert.match(helpHTML(), /M - 지도 확대/);
assert.equal(JSON.stringify((await reload()).KEYS), JSON.stringify(keys.KEYS));

assert.deepEqual(resetKeyBindings(), { ok: true, saved: true });
assert.equal(JSON.stringify(keys.KEYS), defaults);
assert.equal(stored.size, 0);
assert.match(helpHTML(), /0 맨손.*1~5/);
assert.ok(MOVE_CODES.has('ArrowUp') && MAP_SWALLOWS.has('Digit5'));
assert.ok(keyIs('live', event('KeyN', true)) && !keyIs('night', event('KeyN', true)));
assign('forward', 'KeyI');
assign('back', 'KeyW');
assign('forward', 'KeyS');
assert.equal(JSON.stringify((await reload()).KEYS), JSON.stringify(keys.KEYS), 'swapped keys survive reload');

for (const raw of ['{', 'null', '{"settings":"KeyI","map":"Escape","car":["KeyW"]}', '{"car":"KeyW"}', '{"forward":"<html>"}']) {
  stored.set('gtw.keys', raw);
  assert.equal(JSON.stringify((await reload()).KEYS), defaults, 'malformed or conflicting preferences: ' + raw);
}
Object.defineProperty(window, 'localStorage', { get() { throw new Error('access denied'); } });
const blocked = await reload();
assert.deepEqual(blocked.setKeyBinding('fly', 'KeyL'), { ok: true, saved: false });
assert.equal(blocked.keyLabel('fly'), 'L');
assert.deepEqual(blocked.resetKeyBindings(), { ok: true, saved: false });
assert.equal(blocked.keyLabel('fly'), 'G');

console.log('OK keyboard settings, collisions, map and menu keys, labels, persistence and recovery');

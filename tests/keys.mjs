// The key table (js/keys.js), headless:
//  1) no two actions share a key in one situation (on foot, flying, driving, weapon drawn, lift menu, shop open, map)
//  2) F is only the car, G flies, E interacts, R respawns on foot and reloads with a weapon drawn, Q / 0-5 / the mouse
//     buttons are kept for the weapon mode
//  3) no key code is written outside js/keys.js in the files that read keys (main, map, drive, sound, weather,
//     character), and no key letter is written into their prompts and toasts
//  4) the help panel and the start card are filled from the table (index.html holds no key list of its own)
// usage: node tests/keys.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs'; import path from 'node:path'; import url from 'node:url';
import { KEYS, CONTEXTS, keyClashes, keyIs, helpHTML, startKeysText, MAP_SWALLOWS } from '../js/keys.js';
const ROOT = path.resolve(path.dirname(url.fileURLToPath(import.meta.url)), '..');

// 1) duplicates
const ids = new Set();
for (const k of KEYS) {
  assert.ok(!ids.has(k.id), 'action named twice: ' + k.id); ids.add(k.id);
  assert.ok(k.codes.length && k.label && k.text && k.ctx.length, 'action without codes, label, text or situation: ' + k.id);
  for (const c of k.ctx) assert.ok(CONTEXTS.includes(c), `${k.id}: unknown situation ${c}`);
}
const clashes = keyClashes();
assert.deepEqual(clashes, [], 'keys shared in one situation: ' + clashes.map(c => `${c.ctx} ${c.code}: ${c.ids.join(' + ')}`).join('; '));
// the check itself catches a clash
assert.equal(keyClashes([...KEYS, { id: 'x', codes: ['KeyF'], label: 'F', ctx: ['walk'], text: 'x' }]).length, 1, 'a planted clash is found');

// 2) the decisions
const by = id => KEYS.find(k => k.id === id);
const inCtx = (code, ctx) => KEYS.filter(k => k.ctx.includes(ctx) && k.codes.includes(code)).map(k => k.id);
for (const ctx of ['walk', 'fly', 'drive', 'weapon']) assert.deepEqual(inCtx('KeyF', ctx), ['car'], `F in ${ctx} is only the car`);
assert.deepEqual(by('fly').codes, ['KeyG'], 'flying is G');
assert.deepEqual(inCtx('KeyE', 'walk'), ['interact'], 'E interacts on foot (lifts now, shop counters next)');
assert.deepEqual(inCtx('KeyR', 'walk'), ['respawn'], 'R respawns on foot');
assert.deepEqual(inCtx('KeyR', 'weapon'), ['reload'], 'R reloads with a weapon drawn');
assert.deepEqual(by('weapon').codes, ['KeyQ'], 'Q draws and puts away the weapon');
assert.deepEqual(by('unarmed').codes, ['Digit0'], '0 selects the unarmed slot');
assert.deepEqual(['weapon1', 'weapon2', 'weapon3', 'weapon4', 'weapon5'].map(id => by(id).codes[0]), ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'], '1 to 5 pick a weapon');
assert.deepEqual([by('fire').codes[0], by('aim').codes[0]], ['Mouse0', 'Mouse2'], 'left button fires, right aims');
for (const ctx of ['drive', 'menu', 'shop', 'map']) assert.deepEqual(KEYS.filter(k => k.ctx.includes(ctx) && /^weapon|^unarmed$|^fire$|^aim$|^reload$/.test(k.id)).map(k => k.id), [], `no weapon key in ${ctx}`);
// keyIs: Shift+N is not N, N is not Shift+N
const ev = (code, shiftKey = false) => ({ code, shiftKey });
assert.ok(keyIs('night', ev('KeyN')) && !keyIs('night', ev('KeyN', true)) && keyIs('live', ev('KeyN', true)) && !keyIs('live', ev('KeyN')), 'N and Shift+N');
assert.ok(keyIs('car', ev('KeyF')) && !keyIs('fly', ev('KeyF')) && keyIs('fly', ev('KeyG')), 'F car, G fly');
assert.ok(keyIs('run', ev('ShiftLeft', true)), 'Shift held runs');
for (const c of ['KeyG', 'KeyF', 'KeyQ', 'Digit0', 'Digit1', 'Digit5', 'KeyW', 'Space']) assert.ok(MAP_SWALLOWS.has(c), 'the open map swallows ' + c);

// 3) no key codes or key letters outside js/keys.js
const CODE = /['"`](Key[A-Z]|Digit\d|Numpad\w+|Arrow(Up|Down|Left|Right)|Space|Escape|Enter|Tab|Shift(Left|Right)|Control(Left|Right)|Bracket(Left|Right)|Equal|Minus|Mouse\d)['"`]/;
const HELD = /\bkeys\.(Key|Arrow|Space|Shift|Control|Digit)\w*/;
const files = ['js/main.js', 'js/map.js', 'js/key-editor.js', ...['js/drive', 'js/sound', 'js/weather', 'js/character'].flatMap(d => fs.readdirSync(path.join(ROOT, d)).filter(f => f.endsWith('.js')).map(f => d + '/' + f))];
const bad = [];
for (const f of files) {
  const lines = fs.readFileSync(path.join(ROOT, f), 'utf8').split('\n');
  lines.forEach((line, i) => {
    // (comments may name keys; a text box's own e.key === 'Enter' is typing, not a game key)
    const code = line.replace(/\/\/.*$/, '').replace(/\.key\s*===\s*'[^']*'/g, '');
    if (CODE.test(code) || HELD.test(code)) bad.push(`${f}:${i + 1}: ${line.trim().slice(0, 120)}`);
    // a key letter typed into a prompt or toast ('F · 타기', '(E)', '(K 켜기)', '· V 1인칭')
    for (const [str] of code.matchAll(/'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|"(?:[^"\\]|\\.)*"/g))
      if (/(^.|\s|·)[A-Z] · |\([A-Z]\)|\([A-Z] |· [A-Z] \d인칭|\b[A-Z] (내리기|타기|켜기|끄기)/.test(str)) bad.push(`${f}:${i + 1} (key letter in text): ${str.slice(0, 80)}`);
  });
}
assert.deepEqual(bad, [], 'key codes or letters outside js/keys.js:\n' + bad.join('\n'));

// 4) help and start card from the table
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
assert.ok(html.includes('id="help-keys"') && html.includes('id="start-keys"'), 'index.html has the help and start-card slots');
const helpBlock = html.slice(html.indexOf('<div id="help"'), html.indexOf('<div id="stick"'));
assert.ok(!/WASD|비행 모드|핸드브레이크/.test(helpBlock), 'index.html keeps no key list of its own');
const help = helpHTML(), start = startKeysText();
for (const id of ['car', 'fly', 'interact', 'respawn', 'map', 'night', 'live', 'weather', 'view', 'mute', 'help', 'handbrake']) assert.ok(help.includes(by(id).label), `the help names ${id} (${by(id).label})`);
assert.ok(/F 차 옆에서 타기/.test(help) && /G 비행 모드/.test(help) && /F 차 타기/.test(start) && /G 비행/.test(start), 'help and start card: F car, G fly');
assert.ok(!KEYS.filter(k => k.reserved).some(k => help.includes(k.text)), 'reserved keys stay out of the help');

// the table, for the report
const rows = CONTEXTS.map(ctx => `${ctx.padEnd(6)} ` + KEYS.filter(k => k.ctx.includes(ctx)).map(k => `${k.codes.length > 3 ? k.label : k.codes.join('/')}=${k.id}${k.reserved ? '*' : ''}`).join(' '));
console.log(rows.join('\n'));
console.log(`${KEYS.length} actions in ${CONTEXTS.length} situations, no key shared in one situation (* reserved); ${files.length} files without key codes`);
console.log('OK');

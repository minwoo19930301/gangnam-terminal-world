import { createKeyEditor } from './key-editor.js';
import { createInventory } from './shopping/inventory.js';
import { keyLabel } from './keys.js';
import { timeModes } from './daylight.js';
import { WEATHERS, WEATHER_LABEL } from './weather/state.js';

const rays = '<path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4M17.6 17.6 19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>';
const horizon = '<path d="M2 17h20M5 21h14M3 12h1m16 0h1M6 7l1 1m10 0 1-1M7 17a5 5 0 0 1 10 0"/>';
const icons = {
  explore:'<path d="m3 11 18-8-8 18-2-8z"/>',
  1:'<path d="M2 12q10-15 20 0-10 15-20 0Z"/><circle cx="12" cy="12" r="3"/>',
  3:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/>',
  gta:'<path d="M4 9h16l2 8a2 2 0 0 1-3 2l-4-4H9l-4 4a2 2 0 0 1-3-2l2-8ZM6 12h4m-2-2v4m7-2h.1m2.9 0h.1M8 9l2-4h4l2 4"/>',
  live: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  sunrise: horizon + '<path d="M12 9V2M9 5l3-3 3 3"/>',
  day: '<circle cx="12" cy="12" r="5"/>' + rays,
  sunset: horizon + '<path d="M12 2v7M9 6l3 3 3-3"/>',
  night: '<path d="M21 14A9.4 9.4 0 0 1 10 3a9 9 0 1 0 11 11Z"/><path d="M17 3v6m-3-3h6"/>',
  rain: '<path d="M5 15a4.5 4.5 0 0 1 .5-9 6 6 0 0 1 11.3 1.4A4 4 0 0 1 19 15M8 14l-1 4m6-4-2 7m6-7-1 4"/>',
  snow: '<path d="M12 2v20m-9-15 18 10m0-10L3 17M9 4l3 3 3-3M9 20l3-3 3 3M3 11l4-2-1-4m12 14-1-4 4-2M18 5l-1 4 4 2M3 13l4 2-1 4"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3zM16 9l6 6m0-6-6 6"/>',
};
const icon = id => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[id]}</svg>`;
const timeLabels = { live:'실시간', sunrise:'아침', day:'낮', sunset:'노을', night:'밤' };

export function createSettings({ health, daylight, weather, sound, setTimeMode, setWeather, getMode, setMode, pause, resume, map, refreshKeys }) {
  const dialog = document.getElementById('settings');
  const volume = dialog.querySelector('input[type=range]');
  const mute = dialog.querySelector('#settings-mute');
  const clock = dialog.querySelector('time');
  function choices(name, values, names, action) {
    const row = dialog.querySelector('.'+name);
    row.innerHTML = values.map(v => `<label>
      <input type="radio" name="${name}" value="${v}">
      <span>${icon(v === 'clear' ? 'day' : v)}${names[v]}</span>
    </label>`).join('');
    row.onchange = e => { action(e.target.value); sync(); };
  }
  const descriptions = {
    explore: () => `자유 비행 · ${keyLabel('up')} 상승 · ${keyLabel('down')} 하강 · ${keyLabel('fly')} 착지`,
    1: () => '내 눈높이에서 좁은 매장과 실내를 둘러봅니다.',
    3: () => '기본 모드 · 캐릭터 뒤에서 주변을 둘러봅니다.',
    gta: () => '자유 행동 · 경찰이 출동하고 추격합니다.',
  };
  choices('play-mode', ['explore','1','3','gta'], {explore:'맵 탐방',1:'1인칭',3:'3인칭',gta:'GTA'}, async mode => {
    await setMode(mode);
    if (dialog.open) sync();
  });
  choices('time-mode', timeModes, timeLabels, setTimeMode);
  choices('weather-mode', WEATHERS, WEATHER_LABEL, setWeather);
  function sync() {
    const mode = getMode();
    dialog.querySelector(`[name=play-mode][value="${mode}"]`).checked = true;
    dialog.querySelector('#mode-info').textContent = descriptions[mode]();
    dialog.querySelector(`[name=time-mode][value="${daylight.state.mode}"]`).checked = true;
    dialog.querySelector(`[name=weather-mode][value="${weather.state.name}"]`).checked = true;
    clock.textContent = daylight.state.clock;
    if (!sound) return;
    volume.value = Math.round(sound.volume * 100);
    dialog.querySelector('output').value = sound.muted ? '꺼짐' : volume.value+'%';
    mute.innerHTML = icon(sound.muted || sound.volume === 0 ? 'mute' : 'sound');
    mute.setAttribute('aria-pressed', String(sound.muted));
  }
  mute.onclick = () => { sound.toggleMute(); sync(); };
  volume.oninput = () => { sound.setVolume(volume.valueAsNumber / 100); sync(); };
  const editor = createKeyEditor(dialog.querySelector('#settings-keys'), refreshKeys);
  const inventory = createInventory(dialog.querySelector('#settings-inventory'), health);
  const tabs = dialog.querySelectorAll('[data-panel]');
  const mapTile = dialog.querySelector('#settings-map');
  let inMap = false, fromInventory = false;
  function panel(id) {
    editor.cancel();
    inventory.close();
    for (const tab of tabs) {
      const current = tab.dataset.panel === id;
      tab.setAttribute('aria-pressed', String(current));
      dialog.querySelector('#settings-' + tab.dataset.panel).hidden = !current;
    }
    dialog.scrollTop = 0;
    if (id === 'inventory') inventory.open();
    if (id === 'general') {
      mapTile.querySelector('small').textContent = document.getElementById('zone').textContent;
      const src = document.getElementById('minimap'), dst = mapTile.querySelector('canvas');
      if (src?.width && src.height) {
        const scale = Math.max(dst.width/src.width, dst.height/src.height);
        dst.getContext('2d').drawImage(src, (dst.width-src.width*scale)/2, (dst.height-src.height*scale)/2, src.width*scale, src.height*scale);
      }
    }
  }
  for (const tab of tabs) tab.onclick = () => panel(tab.dataset.panel);
  function showMap(query) {
    fromInventory = !!query;
    if (fromInventory) inventory.close();
    inMap = true;
    dialog.close();
    map.toggle();
    if (query) map.searchFor(query);
  }
  mapTile.onclick = () => showMap();
  for (const b of dialog.querySelectorAll('#inv-find [data-query]')) {
    b.onclick = () => showMap(b.dataset.query);
  }
  const open = () => {
    if (dialog.open || inMap) return;
    panel('general');
    pause();
    sync();
    dialog.showModal();
  };
  function close(e) {
    if (!dialog.open) return;
    editor.cancel(); inventory.close();
    dialog.close();
    resume(e);
  }
  dialog.oncancel = e => { e.preventDefault(); close(e); };
  dialog.querySelectorAll('button[data-resume]').forEach(b => b.onclick = close);
  const label = keyLabel('settings');
  document.getElementById('open-settings').querySelector('kbd').textContent = label;
  dialog.querySelector('kbd').textContent = label;
  document.getElementById('open-settings').onclick = open;
  return {
    open, close,
    mapClosed(moved) {
      if (!inMap) return;
      inMap = false;
      if (moved) resume({});
      else {
        open();
        if (fromInventory) panel('inventory');
      }
      fromInventory = false;
    },
    get active() { return dialog.open || inMap; },
    update(dt) { if (inMap) map.update(dt); if (clock.textContent !== daylight.state.clock) clock.textContent = daylight.state.clock; },
  };
}

// Resolve the address while the rendering engine is still loading its own
// modules and shared assets. The builders still run in PLACES order in main.
import { PLACES } from './places/index.js';
import { planArea, areaIdForKey } from './areas.js';

export const Q = new URLSearchParams(location.search);
export const SHOT = Q.has('shot');

let keptMode;
try { keptMode = sessionStorage.getItem('gtw.view'); } catch {}
const requestedMode = Q.has('fly') ? 'explore' : Q.get('view') ?? (SHOT ? '1' : keptMode);
export const startView = ['1','3','explore','gta'].includes(requestedMode) ? requestedMode : '3';

// Overlap both module trees with the location downloads. The browser reuses
// them when the renderer attaches the character to the scene.
if (startView === '3' || startView === 'gta') {
  import('./character/index.js').catch(() => {});
  import('./character/hero.js').catch(() => {});
}

async function loadEntry() {
  // ---- area loading: an address builds only its area (js/areas.js); ?area=all, ?places=… and screenshots build everything
  const META = await fetch('js/places/_meta.json').then(r => r.json()).catch(() => null);
  const hashR = /^#\/([^?]*)(?:\?(.*))?$/.exec(location.hash || '');
  const hashKey = hashR ? hashR[1].split('/').map(decodeURIComponent).join('/') : '';
  const hashPos = hashR && new URLSearchParams(hashR[2] || '').get('p') ? new URLSearchParams(hashR[2] || '').get('p').split(',').map(Number) : null;
  // Explicit camera links use the same starting position to select the outdoor
  // district and place the player. Otherwise a multi-district module can boot
  // at its bounding-box centre and force a second load after the first step.
  const requestedPos=Q.get('pos')?.split(',').map(Number);
  const start=requestedPos?.length>=3&&requestedPos.slice(0,3).every(Number.isFinite)?requestedPos:null;
  const AREA_ID = (!META || SHOT || Q.get('places') || Q.get('area') === 'all') ? 'all' : (Q.get('area') || areaIdForKey(hashKey, start??hashPos, META));
  const AREA = META ? planArea(AREA_ID, META) : { id: 'all', modules: PLACES, keep: null, keepDetail: null };
  const wantIds = Q.get('places') ? Q.get('places').split(',') : PLACES.filter(id => AREA.modules.includes(id));
  const modP = wantIds.map(id => import(`./places/${id}.js`).then(async m => {
    if (AREA.id === 'all') await m.prepareFullDetail?.();
    else await m.prepareArea?.(AREA);
    return {id, m};
  }).catch(e => ({id, e})));
  return { META, AREA, start, modP };
}

export const entry = loadEntry();

// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/game/wheel.js and src/characters/weapons_geo.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
import { keyLabel } from '../keys.js';
import { weaponGeometry } from './props.js';

const DEAD = 34, MAXV = 130;
const pt = (r, a) => [(Math.sin(a) * r).toFixed(1), (-Math.cos(a) * r).toFixed(1)];

// Project the side of each game mesh into a small mask just once. All the
// triangles wind in the same direction so the overlapping faces fill as one.
function silhouette(id) {
  if (id === 'fist') return 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" fill="#f4f1ea"><rect x="9" y="18" width="13" height="25" rx="6"/><rect x="25" y="10" width="13" height="29" rx="6"/><rect x="41" y="13" width="13" height="26" rx="6"/><rect x="57" y="19" width="13" height="20" rx="6"/><path d="M10 45h18l-1 5q-1 9 14 9h9v-4H39q-11 0-6-9l4-4h34v9L57 68H24Z"/></svg>');
  const nodes = weaponGeometry(id).nodes;
  const parts = Object.values(nodes).flat().map(p => p.geometry.attributes.position.array);
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (const a of parts) for (let i = 0; i < a.length; i += 3) {
    u0 = Math.min(u0, a[i + 2]); u1 = Math.max(u1, a[i + 2]);
    v0 = Math.min(v0, a[i + 1]); v1 = Math.max(v1, a[i + 1]);
  }
  const cv = document.createElement('canvas');
  cv.width = 432; cv.height = 216;
  const s = Math.min(396 / (u1 - u0), 186 / (v1 - v0)), ox = 216 - (u0 + u1) * .5 * s, oy = 108 + (v0 + v1) * .5 * s;
  const g = cv.getContext('2d');
  g.fillStyle = '#f4f1ea';
  g.beginPath();
  for (const a of parts) for (let i = 0; i < a.length; i += 9) {
    const ax = ox + a[i+2]*s, ay = oy - a[i+1]*s, bx = ox + a[i+5]*s, by = oy - a[i+4]*s;
    const cx = ox + a[i+8]*s, cy = oy - a[i+7]*s;
    const area = (bx-ax)*(cy-ay) - (cx-ax)*(by-ay);
    if (Math.abs(area) < .04) continue;
    g.moveTo(ax, ay);
    if (area > 0) { g.lineTo(bx, by); g.lineTo(cx, cy); }
    else { g.lineTo(cx, cy); g.lineTo(bx, by); }
    g.closePath();
  }
  g.fill();
  return cv.toDataURL();
}

function edge(r, a, STEP, order = 1) {
  const half = STEP * .5 - .016, corner = STEP * .25, inset = r * Math.cos(corner) / Math.cos(half - corner);
  return [pt(inset, a - order*half), pt(r, a - order*corner), pt(r, a + order*corner), pt(inset, a + order*half)].join(' L');
}

export function createWheel(items, canvas) {
  const STEP = Math.PI * 2 / items.length;
  let root, segments, pip, name, ammo, label, opened = false, index = 0, vx = 0, vy = 0;
  // A brand-new model is more work than repainting its plate. Prepare one
  // per idle frame on entering this mode and reuse the same image on the HUD.
  const icons = [];
  const idle = window.requestIdleCallback?.bind(window) ?? (fn => setTimeout(fn, 16));
  function prepare(i = 0) {
    icons[i] = silhouette(items[i].id);
    if (root) segments[i].querySelector('image').setAttribute('href', icons[i]);
    if (i + 1 < items.length) idle(() => prepare(i + 1), {timeout: 180});
  }
  idle(() => prepare(), {timeout: 180});

  function build() {
    root = document.createElement('div');
    root.id = 'action-wheel';
    const hub = Array.from({length: items.length*2}, (_, i) => pt(128, (i+.5) * STEP / 2)).join(' ');
    const plates = items.map((item, i) => {
      const a = i * STEP, [x,y] = pt(192, a).map(Number), width = i % 2 ? 113 : 130;
      return `<g class="segment">
        <path class="plate" d="M${edge(276,a,STEP)} L${edge(138,a,STEP,-1)} Z"/>
        <path class="rim" d="M${edge(278,a,STEP)}"/>
        <image ${icons[i] ? `href="${icons[i]}"` : ''} x="${x-width/2}" y="${y-width/4-10}" width="${width}" height="${width/2}"/>
        <text class="key" x="${x-24}" y="${y+42}"></text>
        <text class="count" x="${x+21}" y="${y+42}"></text>
      </g>`;
    }).join('');
    root.innerHTML = `<svg viewBox="-300 -300 600 600" role="img" aria-label="무기 선택">
      <polygon class="hub" points="${hub}"/>${plates}
      <polygon class="pip" points="0,-9 8,6 -8,6"/>
      <text class="slot" y="-55"></text><text class="name" y="-15"></text>
      <text class="ammo" y="31"></text><text class="hint" y="72">${keyLabel('weapon')} 놓아 선택</text>
    </svg>`;
    segments = [...root.querySelectorAll('.segment')];
    pip = root.querySelector('.pip'); label = root.querySelector('.slot');
    name = root.querySelector('.name'); ammo = root.querySelector('.ammo');
    document.body.appendChild(root);
  }

  function paint() {
    segments.forEach((segment, i) => {
      segment.classList.toggle('on', i === index);
      const [x, y] = pt(9, i * STEP);
      segment.style.transform = i === index ? `translate(${x}px,${y}px)` : '';
      segment.querySelector('.key').textContent = keyLabel(i ? 'weapon'+i : 'unarmed');
      segment.querySelector('.count').textContent = items[i].melee ? '' : items[i].ammo;
    });
    const item = items[index];
    label.textContent = item.melee ? '맨손' : '무기 ' + index;
    name.textContent = item.name;
    ammo.textContent = item.melee ? '' : item.ammo + ' / ' + item.mag;
  }
  function point(angle) {
    pip.setAttribute('transform', `rotate(${angle * 180 / Math.PI}) translate(0 -106)`);
  }
  function select(i) {
    index = (i % items.length + items.length) % items.length;
    vx = vy = 0;
    if (opened) { paint(); point(index * STEP); }
  }
  return {
    icon(i) { return icons[i] ?? null; },
    get open() { return opened; },
    get index() { return index; },
    show(i) {
      if (opened) return;
      if (!root) build();
      root.querySelector('.hint').textContent = keyLabel('weapon') + ' 놓아 선택';
      opened = true; select(i);
      root.classList.add('open');
      canvas.classList.add('wheel-backdrop');
      document.body.classList.add('action-choosing');
    },
    select,
    move(dx, dy) {
      if (!opened) return;
      vx += dx; vy += dy;
      const len = Math.hypot(vx, vy);
      if (len > MAXV) { vx *= MAXV/len; vy *= MAXV/len; }
      const angle = Math.atan2(vx, -vy);
      if (len > DEAD) {
        const i = (Math.round(angle / STEP) + items.length) % items.length;
        if (index !== i) { index = i; paint(); }
      }
      point(len > 4 ? angle : index * STEP);
    },
    close() {
      if (!opened) return;
      opened = false;
      root.classList.remove('open');
      canvas.classList.remove('wheel-backdrop');
      document.body.classList.remove('action-choosing');
    },
  };
}

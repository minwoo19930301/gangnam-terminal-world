// 반포쇼핑타운: local frames. Every block is a long bar turned about 20 degrees
// off the world axes, so all construction is written in metres along the block
// (u, east) and across it (v, toward 신반포로) and mapped here.
//
// A Tool is a movable drawing frame: lx runs to the right, lz away from the
// viewer, h is height above the tool's floor. Rooms get a tool whose origin is
// the corridor wall, so every fit-out is written once for both sides of the
// corridor. `sub()` gives furniture its own frame in quarter turns.

const PI = Math.PI;

export function blockFrame(K, poly) {
  let long = [0, 0], length = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], q = poly[(i + 1) % poly.length], dx = q[0] - a[0], dz = q[1] - a[1], len = Math.hypot(dx, dz);
    if (len > length) { long = dx > 0 ? [dx / len, dz / len] : [-dx / len, -dz / len]; length = len; }
  }
  const [c, negS] = long, s = -negS, angle = Math.atan2(s, c);
  const us = poly.map(p => p[0] * c - p[1] * s), vs = poly.map(p => p[0] * s + p[1] * c);
  const u0 = (Math.min(...us) + Math.max(...us)) / 2, v0 = (Math.min(...vs) + Math.max(...vs)) / 2;
  const W = Math.max(...us) - Math.min(...us), D = Math.max(...vs) - Math.min(...vs);
  const P = (u, v) => [(u + u0) * c + (v + v0) * s, -(u + u0) * s + (v + v0) * c];
  const local = p => [p[0] * c - p[1] * s - u0, p[0] * s + p[1] * c - v0];
  const rect = (a, v, q, t) => [P(a, v), P(q, v), P(q, t), P(a, t)];
  return { c, s, angle, u0, v0, W, D, front: D / 2, back: -D / 2, P, local, rect };
}

export const FACING = { 'z-': 0, 'x+': 1, 'z+': 2, 'x-': 3 };
const DIRS = { 'z-': [0, -1], 'z+': [0, 1], 'x-': [-1, 0], 'x+': [1, 0] };

// ex / ez are the tool's right and forward axes in block (u, v) coordinates.
export function makeTool(K, F, ou = 0, ov = 0, y = 0, ex = [1, 0], ez = [0, 1]) {
  const turned = ex[0] === 0;
  const uv = (lx, lz) => [ou + lx * ex[0] + lz * ez[0], ov + lx * ex[1] + lz * ez[1]];
  const pt = (lx, lz) => F.P(...uv(lx, lz));
  const rot = dir => { const [nx, nz] = typeof dir === 'string' ? DIRS[dir] : dir; return F.angle + Math.atan2(nx * ex[0] + nz * ez[0], nx * ex[1] + nz * ez[1]); };
  const T = {
    K, F, y, pt, uv, rot,
    // Decoration by default: only `solid()` adds collision.
    box(lx, h, lz, w, hh, dd, mat, extra = {}) {
      const [x, z] = pt(lx, lz);
      return K.box({ x, y: y + h, z, w: turned ? dd : w, h: hh, d: turned ? w : dd, rotY: F.angle, mat, solid: false, ...extra });
    },
    solid(lx, h, lz, w, hh, dd, mat, extra = {}) { return T.box(lx, h, lz, w, hh, dd, mat, { solid: true, ...extra }); },
    // Collision only (an invisible keep-out for furniture built from loose parts).
    block(lx, h, lz, w, hh, dd) { return T.box(lx, h, lz, w, hh, dd, 0x777777, { solid: true, skip: ['n', 's', 'e', 'w', 'top', 'bottom'] }); },
    cyl(lx, h, lz, r, hh, mat, seg = 10, extra = {}) {
      const [x, z] = pt(lx, lz); return K.cyl({ x, y: y + h, z, r, h: hh, mat, seg, solid: false, ...extra });
    },
    sign(text, lx, h, lz, w, hh, dir = 'z-', o = {}) {
      const [x, z] = pt(lx, lz);
      // Small lettering is read at arm's length: give each line about 48 px.
      const lines = Array.isArray(text) ? text.length : 1;
      const pxPerM = Math.min(420, Math.max(96, Math.round(66 * lines / hh / 20) * 20));
      K.sign(text, { x, y: y + h, z, w, h: hh, rotY: rot(dir), bg: '#f1efe6', fg: '#2e3338', offset: 0.012, pxPerM, ...o });
    },
    // Vertical textured panel centred on (lx, lz), bottom at h, facing dir.
    panel(mat, lx, h, lz, w, hh, dir = 'z-', uvs) {
      const [x, z] = pt(lx, lz), r = rot(dir), tx = Math.cos(r) * w / 2, tz = -Math.sin(r) * w / 2;
      K.quad(mat, [[x - tx, y + h, z - tz], [x + tx, y + h, z + tz], [x + tx, y + h + hh, z + tz], [x - tx, y + h + hh, z - tz]], [Math.sin(r), 0, Math.cos(r)], uvs);
    },
    // Horizontal finish between two local corners (up-facing unless down is set).
    floor(mat, x0, z0, x1, z1, h = 0.008, down = false) {
      K.hpoly(mat, [pt(x0, z0), pt(x1, z0), pt(x1, z1), pt(x0, z1)], y + h, !down, undefined, F.angle);
    },
    wall(x0, z0, x1, z1, h0, h1, o = {}) { const a = pt(x0, z0), b = pt(x1, z1); K.wall(...a, ...b, y + h0, y + h1, o); },
    person(lx, lz, dir = 'z-', o = {}) {
      const [x, z] = pt(lx, lz); K.person(x, y, z, { rotY: rot(dir) + PI, ...o });
    },
    interact(lx, lz, o) { const [x, z] = pt(lx, lz); K.interact({ x, y, z, r: 1.4, ...o }); },
    // turn: quarter turns clockwise seen from above in the tool's own frame.
    // turn: the way the piece faces, 'z-' (default, toward the viewer) | 'x+' | 'z+' | 'x-', or quarter turns 0..3.
    sub(lx, lz, turn = 0, h = 0) {
      if (typeof turn === 'string') turn = FACING[turn];
      const k = ((turn % 4) + 4) % 4;
      const [ax, az] = [[1, 0], [0, 1], [-1, 0], [0, -1]][k], [bx, bz] = [[0, 1], [-1, 0], [0, -1], [1, 0]][k];
      const [u, v] = uv(lx, lz);
      return makeTool(K, F, u, v, y + h,
        [ax * ex[0] + az * ez[0], ax * ex[1] + az * ez[1]], [bx * ex[0] + bz * ez[0], bx * ex[1] + bz * ez[1]]);
    },
    lift(h) { return makeTool(K, F, ou, ov, y + h, ex, ez); },
  };
  return T;
}

// Room tool: origin on the corridor wall line at the room's left jamb as seen
// from the corridor; lx to the right, lz into the room.
export function roomTool(K, F, a, q, vc, side, y) {
  return side > 0 ? makeTool(K, F, q, vc, y, [-1, 0], [0, 1]) : makeTool(K, F, a, vc, y, [1, 0], [0, -1]);
}

// Small deterministic generator for per-room variation.
export function seeded(seed) {
  let t = (seed * 2654435761) >>> 0 || 1;
  const next = () => { t ^= t << 13; t >>>= 0; t ^= t >>> 17; t ^= t << 5; t >>>= 0; return t / 4294967296; };
  next(); next();
  return { next, pick: list => list[Math.floor(next() * list.length) % list.length], range: (a, b) => a + (b - a) * next(), chance: p => next() < p };
}

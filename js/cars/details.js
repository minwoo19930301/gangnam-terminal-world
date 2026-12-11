// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/vehicles/details.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Everything that sits on the body shell: lamps, fascia, shut-lines, mirrors, handles, wipers,
// interior, the Seoul taxi roof sign, and the wheels. buildCar() assembles one car type at one
// level of detail and returns its geometry parts.
//
// Changes for this repo:
//   - wrapped in carBuilder(THREE) (see body.js: no three.js import here)
//   - Korean number plates: the plate patch takes the spec's plate size (plateSize in specs.js)
//   - the source's patrol-car equipment and its cab lettering are left out; a Seoul roof sign (갓등) instead
import { COACHWORK } from './coachwork-meshes.js';
import { bodyKit, lerp, clamp } from './body.js';
import { plateSize } from './specs.js';

const builders = new WeakMap();
export function carBuilder(THREE) {
  if (builders.has(THREE)) return builders.get(THREE);
  const { buildBody, Geo, xf } = bodyKit(THREE);
  const W = [1, 1, 1];
  const DARK = [0.03, 0.03, 0.032], RUBBER = [0.028, 0.028, 0.03], CHROME = [0.84, 0.85, 0.87], ALLOY = [0.6, 0.61, 0.63], STEEL = [0.035, 0.035, 0.04];
  // (the cabin is seen through tinted glass, so its tones are lighter than real trim to survive the tint)
  const SEAT = [0.2, 0.165, 0.13], DASH = [0.045, 0.045, 0.05], DISC = [0.34, 0.33, 0.32];
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cyl = (r0, r1, h, seg = 16) => new THREE.CylinderGeometry(r0, r1, h, seg);

  // ---- wheels: axis along X, outer face toward +X, centred on the origin ---------------------------
  // seg: the tyre's segments round, when not the level's own (the city cars' near wheel is a lighter level 1)
  function buildWheel(s, lvl, segN) {
    const hi = lvl === 2;
    const tyre = new Geo(), rim = new Geo();
    const R = s.wr, tw = s.tw, Rr = R * (s.rimK || (s.rim === 'alloy' ? 0.66 : 0.6)), sw = R - Rr, h = tw / 2;
    const seg = segN ?? [10, 24, 80][lvl];
    // tyre section (radius, axial): bead, bulged sidewall, shoulder, grooved tread, and back
    const prof = [];
    const side = (sg) => [[Rr - 0.004, sg * (h - 0.022)], [Rr + 0.012, sg * (h - 0.004)], [Rr + sw * 0.2, sg * (h + 0.001)], [Rr + sw * 0.24, sg * (h + 0.006)], [Rr + sw * 0.34, sg * (h + 0.007)], [Rr + sw * 0.38, sg * (h + 0.004)], [Rr + sw * 0.62, sg * (h + 0.005)], [R - 0.022, sg * (h - 0.003)], [R - 0.006, sg * (h - 0.018)]];
    const a = lvl ? side(-1) : [[Rr, -h + 0.01], [R - 0.02, -h]]; for (const p of a) prof.push(p);
    if (hi) {
      const ng = 4, tread = (h - 0.03) * 2;
      for (let g = 0; g <= ng; g++) {
        const x0 = -(h - 0.03) + (tread * g) / ng - 0.004, x1 = x0 + 0.008;
        if (g > 0 && g < ng) { prof.push([R, x0 - 0.0005], [R - 0.007, x0 + 0.001], [R - 0.007, x1 - 0.001], [R, x1 + 0.0005]); }
        else prof.push([R, clamp(x0 + 0.004, -(h - 0.03), h - 0.03)]);
      }
    } else { prof.push([R, -(h - 0.03)], [R, h - 0.03]); }
    const b = lvl ? side(1).reverse() : [[R - 0.02, h], [Rr, h - 0.01]]; for (const p of b) prof.push(p);
    // LatheGeometry spins (x=radius, y=axis) about Y; rotate so the axis is X.
    const lathe = (pts, sg = seg) => new THREE.LatheGeometry(pts.map(([r, x]) => new THREE.Vector2(r, x)), sg);
    const toX = xf(0, 0, 0, 0, 0, -Math.PI / 2);
    tyre.add(lathe(prof), toX, RUBBER);
    if (hi) { // shoulder tread blocks: notch every other step round the edge of the tread
      const P = tyre.p, blocks = seg / 2;
      for (let i = 0; i < tyre.count; i++) {
        const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], r = Math.hypot(y, z);
        if (r < R - 0.01 || Math.abs(x) < h - 0.07) continue;
        const a = Math.atan2(z, y) / (Math.PI * 2) * blocks + (x > 0 ? 0.5 : 0), fr = a - Math.floor(a);
        if (fr < 0.3 || fr > 0.95) { const k = (r - 0.008) / r; P[i * 3 + 1] = y * k; P[i * 3 + 2] = z * k; }
      }
    }
    // rim barrel with outer lip
    const steel = s.rim !== 'alloy';
    const rc = steel ? (s.rim === 'steel' ? STEEL : [0.5, 0.51, 0.53]) : ALLOY;
    const face = h - 0.035; // axial position of the wheel face
    rim.add(lathe([[Rr - 0.004, h - 0.02], [Rr + 0.002, h - 0.012], [Rr - 0.012, h - 0.03], [Rr - 0.02, face - 0.01], [Rr - 0.03, -h + 0.03], [Rr - 0.004, -h + 0.02]]), toX, rc);
    // dark back plate so the wheel is not see-through, and the brake disc in front of it
    tyre.add(new THREE.CircleGeometry(Rr - 0.02, [8, 14, 24][lvl]), xf(-0.02, 0, 0, 0, Math.PI / 2, 0), [0.012, 0.012, 0.013]);
    rim.add(new THREE.TorusGeometry(Rr - 0.003, 0.0065, 6, [8, 20, 48][lvl]), xf(h - 0.017, 0, 0, 0, Math.PI / 2, 0), steel ? rc : [0.78, 0.79, 0.81]);
    if (hi) {
      rim.add(cyl(Rr * 0.8, Rr * 0.8, 0.024, 28), xf(face - 0.075, 0, 0, 0, 0, -Math.PI / 2), DISC);
      rim.add(cyl(Rr * 0.34, Rr * 0.36, 0.05, 20), xf(face - 0.06, 0, 0, 0, 0, -Math.PI / 2), [0.2, 0.2, 0.21]);
    }
    if (!steel) {
      const n = s.spokes, twin = n >= 10;
      for (let k = 0; k < n; k++) {
        const ang = (k / n) * Math.PI * 2 + (twin ? (k % 2 ? 0.1 : -0.1) : 0);
        const len = Rr - 0.045, g = box(0.022, len, twin ? 0.026 : 0.05);
        // taper the spoke toward the rim
        const p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) > 0) { p.setZ(i, p.getZ(i) * 0.62); p.setX(i, p.getX(i) + 0.012); } else p.setX(i, p.getX(i) - 0.006); }
        g.computeVertexNormals();
        const m = new THREE.Matrix4().makeRotationX(ang).multiply(xf(face - 0.012, 0.035 + len / 2, 0));
        rim.add(g, m, rc);
      }
      rim.add(cyl(0.062, 0.07, 0.03, [6, 10, 20][lvl]), xf(face - 0.002, 0, 0, 0, 0, -Math.PI / 2), rc);
      if (lvl) rim.add(cyl(0.028, 0.03, 0.012, 12), xf(face + 0.016, 0, 0, 0, 0, -Math.PI / 2), [0.1, 0.1, 0.11]);
      if (hi) for (let k = 0; k < 5; k++) { const a2 = (k / 5) * Math.PI * 2 + 0.3; rim.add(cyl(0.008, 0.008, 0.012, 6), xf(face + 0.014, Math.cos(a2) * 0.047, Math.sin(a2) * 0.047, 0, 0, -Math.PI / 2), [0.25, 0.25, 0.26]); }
    } else {
      // pressed steel wheel / wheel cover: a dished disc with a ring of vent slots and a centre cap
      rim.add(lathe([[0.001, face + 0.02], [0.07, face + 0.02], [0.085, face - 0.005], [Rr * 0.55, face - 0.03], [Rr * 0.8, face - 0.012], [Rr - 0.02, face - 0.018]].reverse(), [8, 16, 32][lvl]), toX, rc);
      const nv = s.rim === 'steel' ? 10 : 14;
      if (hi) for (let k = 0; k < nv; k++) {
        const m = new THREE.Matrix4().makeRotationX((k / nv) * Math.PI * 2).multiply(xf(face - 0.016, Rr * 0.68, 0, 0, 0, 0.12));
        tyre.add(box(0.012, s.rim === 'steel' ? 0.03 : 0.07, s.rim === 'steel' ? 0.045 : 0.014), m, [0.01, 0.01, 0.01]);
      }
      rim.add(cyl(0.052, 0.06, 0.02, 16), xf(face + 0.03, 0, 0, 0, 0, -Math.PI / 2), s.rim === 'steel' ? CHROME : rc);
    }
    return { tyre, rim };
  }

  // ---- lamps ----------------------------------------------------------------------------------------
  function addLamps(k) {
    const { s, hi, parts, zF, zR, jC0, jS1, NS } = k;
    const p = new THREE.Vector3(), nz = [2, 5, 10][k.lvl];
    const anchors = { head: [], tail: [] };
    const LENSR = [0.3, 0.01, 0.016], HOUSE = [0.34, 0.35, 0.37], HOUSE_D = [0.02, 0.02, 0.023];
    const lens = parts.get('lens');
    const tall = s.style === 'pickup' || s.style === 'suv', seg = [6, 10, 20][k.lvl];
    // light inside a projector: a hot core, then the dimmer bowl of the reflector out to the bezel
    const EYE = [[0, W], [0.36, W], [0.62, [0.42, 0.42, 0.44]], [0.86, [0.13, 0.13, 0.14]], [1, [0.03, 0.03, 0.035]]];
    const BEZEL = [[0.84, [0.5, 0.51, 0.53]], [1.0, CHROME], [1.16, [0.3, 0.3, 0.32]]];
    for (const side of [1, -1]) {
      // front: a smoked unit wrapping the corner, with two round projector lenses in chrome bezels behind
      // the cover, a running-light blade along the top that hooks down inboard, and an amber indicator
      const slim = ['woven', 'splitIntake', 'evPanel', 'mpvLattice'].includes(s.grille);
      const rT = jS1 + 0.3, z0 = zF - (slim ? 0.42 : 0.36), z1 = zF - 0.003;
      k.surf(z1, rT, p); const y1 = p.y, y0 = y1 - (s.grille === 'uprightSlots' ? .19 : slim ? .108 : tall ? .165 : .135), fy = (f) => lerp(y0, y1, f);
      const rB = k.rowAtY(z1, y0), fr = (f) => lerp(rB, rT, f);
      const low = (t) => lerp(fr(0.5), rB, Math.min(1, t * 1.5));
      // the unit is a clear cover over a bright, silvered housing (HOUSE) set in a black surround, so it
      // reads as a lamp with something inside it and not as a dark patch with a strip floating on it
      if (hi) k.patch(parts.get('trim'), z0 - 0.012, z1, (t) => low(t) - 0.12, rT + 0.1, nz, 3, 0.0018, W, side);
      k.patch(lens, z0, z1, low, rT, nz, 3, 0.003, HOUSE, side);
      if (hi) k.patch(lens, z0 + 0.015, z1, (t) => lerp(low(t), rT, 0.12), (t) => lerp(low(t), rT, 0.5), nz, 1, 0.004, HOUSE_D, side);
      k.patch(parts.get('lamp_drl'), z0 + 0.02, z1, fr(0.84), fr(0.94), nz, 1, 0.0045, W, side);
      k.patch(parts.get('lamp_ind'), z0 + 0.02, z0 + 0.12, fr(0.58), fr(0.72), 2, 1, 0.0045, W, side);
      const cap = k.caps[1], xo = Math.min(cap.xe(y0), cap.xe(y1)) - 0.004, xi = xo - (s.style === 'pickup' ? 0.25 : 0.3);
      const sx = (a, b) => (side > 0 ? [a, b] : [-b, -a]);
      if (hi) k.capPatch(parts.get('trim'), 1, ...sx(xi - 0.012, xo), y0 - 0.012, y1 + 0.006, 3, 2, 0.0028, W);
      k.capPatch(lens, 1, ...sx(xi, xo), y0, y1, 3, 2, 0.004, HOUSE);
      // the floor of the housing: a dark shelf under the lamp units gives the unit depth
      if (hi) k.capPatch(lens, 1, ...sx(xi + 0.006, xo), fy(0.03), fy(0.14), 3, 1, 0.0048, HOUSE_D);
      k.capPatch(parts.get('lamp_drl'), 1, ...sx(xi + 0.012, xo), fy(0.84), fy(0.94), 3, 1, 0.0055, W);
      if (slim) {
        k.capPatch(parts.get('lamp_drl'), 1, ...sx(xi + 0.012, xo), fy(0.13), fy(0.24), 3, 1, 0.0055, W);
        k.patch(parts.get('lamp_drl'), z0 + 0.02, z1, fr(0.20), fr(0.30), nz, 1, 0.0045, W, side);
      } else {
        k.capPatch(parts.get('lamp_drl'), 1, ...sx(xi + 0.012, xi + 0.026), fy(0.16), fy(0.84), 1, 2, 0.0055, W);
      }
      // two projector units in deep bowls with chrome bezels, and a smaller side lamp inboard of them
      const er = Math.min(0.056, (y1 - y0) * 0.37), cyL = fy(0.46);
      for (const cx of [xo - er - 0.016, xo - er * 3.25 - 0.016]) {
        if (hi) k.capDisc(parts.get('matte'), 1, side * cx, cyL, er * 1.2, seg, 0.0049, 0, [[0, HOUSE_D], [1, HOUSE_D]]);
        k.capDisc(parts.get('metal'), 1, side * cx, cyL, er, seg, 0.0054, 0, BEZEL);
        k.capDisc(parts.get('lamp_head'), 1, side * cx, cyL, er * 0.86, seg, 0.006, er * 0.3, EYE);
      }
      if (s.style !== 'pickup') {
        const cx = xo - er * 4.9 - 0.016, r3 = er * 0.5;
        if (cx - r3 > xi + 0.03) {
          k.capDisc(parts.get('metal'), 1, side * cx, cyL, r3, seg, 0.0054, 0, BEZEL);
          k.capDisc(parts.get('lamp_drl'), 1, side * cx, cyL, r3 * 0.8, seg, 0.006, r3 * 0.3, [[0, [0.7, 0.7, 0.7]], [0.4, [0.5, 0.5, 0.5]], [0.8, [0.1, 0.1, 0.1]], [1, [0.02, 0.02, 0.02]]]);
        }
      }
      anchors.head.push([side * (xo - 0.12), fy(0.4), zF + 0.16]);
      // rear: a deep red lens wrapping the corner. Lit signature: a blade along the top and one along the
      // bottom; between them the brake lamp (which also glows faintly with the tail lamps), indicator, reversing lamp.
      const tT = jS1 + 0.6, zr0 = zR + 0.003, zr1 = zR + (s.bed ? 0.09 : 0.34);
      k.surf(zr0, tT, p); const ty1 = p.y;
      let tB = jC0 + NS * 0.4; if (!s.bed) tB = k.rowAtY(zr0, ty1 - (tall ? 0.21 : 0.175));
      k.surf(zr0, tB, p); const ty0 = p.y, ty = (f) => lerp(ty0, ty1, f), tr = (f) => lerp(tB, tT, f);
      k.patch(lens, zr0, zr1, (t) => lerp(tB, tr(0.45), s.bed ? 0 : t * t), tT, [2, 6, 8][k.lvl], 3, 0.003, LENSR, side);
      k.patch(parts.get('lamp_tail'), zr0, zr1 - 0.02, tr(0.74), tr(0.9), [2, 6, 8][k.lvl], 1, 0.0045, W, side);
      k.patch(parts.get('lamp_tail'), zr0, zr0 + (s.bed ? 0.07 : 0.11), tr(0.1), tr(0.25), 2, 1, 0.0045, W, side);
      const rc = k.caps[-1], rxo = Math.min(rc.xe(ty0), rc.xe(ty1)) - 0.004, rxi = rxo - (s.bed ? 0.1 : 0.34), rw = rxo - rxi;
      // black surround behind the lens, then the lens; the lit signature is a closed loop (top blade,
      // bottom blade, an upright joining them at the inboard end) round the darker brake optic
      if (hi) k.capPatch(parts.get('trim'), -1, ...sx(rxi - 0.012, rxo), ty0 - 0.012, ty1 + 0.006, 3, 2, 0.0028, W);
      k.capPatch(parts.get('lamp_tail'), -1, ...sx(rxi + 0.01, rxi + 0.03), ty(0.25), ty(0.74), 1, 2, 0.0055, W);
      k.capPatch(lens, -1, ...sx(rxi, rxo), ty0, ty1, 3, 2, 0.004, LENSR);
      k.capPatch(parts.get('lamp_tail'), -1, ...sx(rxi + 0.01, rxo), ty(0.74), ty(0.9), 3, 1, 0.0055, W);
      k.capPatch(parts.get('lamp_tail'), -1, ...sx(rxi + 0.01, rxo), ty(0.1), ty(0.25), 3, 1, 0.0055, W);
      if (s.bed) k.capPatch(parts.get('lamp_brake'), -1, ...sx(rxi + 0.012, rxo - 0.012), ty(0.34), ty(0.64), 1, 2, 0.0055, W);
      else {
        k.capPatch(parts.get('lamp_brake'), -1, ...sx(rxi + rw * 0.36, rxo - 0.014), ty(0.36), ty(0.63), 2, 1, 0.0055, W);
        k.capPatch(parts.get('lamp_ind'), -1, ...sx(rxi + rw * 0.17, rxi + rw * 0.32), ty(0.36), ty(0.63), 1, 1, 0.0055, W);
        k.capPatch(parts.get('lamp_rev'), -1, ...sx(rxi + 0.012, rxi + rw * 0.13), ty(0.36), ty(0.63), 1, 1, 0.0055, W);
      }
      anchors.tail.push([side * (rxi + rxo) / 2, (ty0 + ty1) / 2, zR - 0.1]);
      anchors.tailY = [ty0, ty1]; anchors.tailXi = rxi;
    }
    // an unlit dark-red garnish joining the tail lamps on cars with a boot lid or hatch
    if (!s.bed) {
      const [ty0, ty1] = anchors.tailY, ym = lerp(ty0, ty1, 0.82);
      k.capPatch(lens, -1, -anchors.tailXi, anchors.tailXi, ym - 0.02, ym + 0.02, hi ? 12 : 3, 1, 0.004, LENSR);
    }
    // high-mounted brake light at the top of the rear window
    parts.get('lamp_brake').add(box(0.26, 0.016, 0.022), xf(0, k.centre(s.roofEndZ - 0.06) - 0.012, s.roofEndZ - 0.07, -0.5, 0, 0), W);
    return anchors;
  }

  // ---- fascia: grille, intake, plates, exhausts -------------------------------------------------------
  function addFascia(k, anchors) {
    const { s, hi, parts } = k;
    const f = k.caps[1], r = k.caps[-1];
    const matte = parts.get('matte'), trim = parts.get('trim'), metal = parts.get('metal');
    // front: upper grille between the lamps, lower intake, plate
    const hy = anchors.head[0][1], gx = Math.abs(anchors.head[0][0]) - 0.2;
    const tall = s.style === 'pickup' || s.style === 'suv';
    const gy0 = tall ? hy - 0.24 : hy - 0.14, gy1 = hy + 0.045;
    if (s.grille) {
      // Blender-authored fascia parts follow the native curved bumper, so plates, shadow,
      // car lamps, wheel animation and the single trim instance batch all remain native.
      const n = new THREE.Vector3(), lift = [3, 2, 1.4][k.lvl];
      const tones = { matte: [0.012, 0.013, 0.016],
        metal: s.grille === 'woven' ? [0.52, 0.53, 0.55] : [0.34, 0.37, 0.41],
        lens: [0.11, 0.12, 0.15], trim: [0.38, 0.41, 0.46], lamp_drl: W };
      for (const [slot, verts, faces] of COACHWORK[s.grille][k.lvl]) {
        const geom = parts.get(slot), ix = verts.map(([u, v, depth]) => {
          const y = lerp(gy0, gy1, v);
          const x = u * Math.min(gx * 1.08, f.xe(y) - 0.015);
          f.nAt(x, y, n);
          return geom.v(x, y, f.zAt(x, y) + depth * lift, n.x, n.y, n.z, tones[slot]);
        });
        for (const [a, b, c] of faces) geom.idx.push(ix[a], ix[b], ix[c]);
      }
    } else {
      k.capPatch(matte, 1, -gx, gx, gy0, gy1, hi ? 8 : 2, 1, 0.004, [0.012, 0.012, 0.013]);
    }
    if (hi && !s.grille) {
      const ns = tall ? 6 : 4;
      for (let i = 0; i < ns; i++) { const y = lerp(gy0, gy1, (i + 0.5) / ns); k.capPatch(trim, 1, -gx + 0.012, gx - 0.012, y - 0.007, y + 0.007, 8, 1, 0.012, W); }
      k.capPatch(metal, 1, -gx - 0.006, gx + 0.006, gy1 - 0.002, gy1 + 0.01, 8, 1, 0.012, CHROME);
      k.capPatch(metal, 1, -gx - 0.006, gx + 0.006, gy0 - 0.01, gy0 + 0.002, 8, 1, 0.012, CHROME);
    }
    const iy0 = f.yBot + 0.035, iy1 = Math.min(gy0 - 0.11, f.yBot + 0.15);
    if (iy1 > iy0 + 0.03) {
      const ix = Math.min(0.5, f.xe(iy1) - 0.1);
      k.capPatch(matte, 1, -ix, ix, iy0, iy1, hi ? 8 : 2, 1, 0.004, [0.01, 0.01, 0.011]);
      if (hi) for (let i = 1; i < 3; i++) { const y = lerp(iy0, iy1, i / 3); k.capPatch(trim, 1, -ix + 0.01, ix - 0.01, y - 0.004, y + 0.004, 8, 1, 0.01, W); }
    }
    const pyF = clamp((gy0 + iy1) / 2, f.yBot + 0.14, gy0 - 0.085);
    const [pw, ph] = plateSize(s), px = pw / 2, py = ph / 2;
    k.capPatch(parts.get('plate'), 1, -px, px, pyF - py, pyF + py, 2, 1, 0.014, W, [0, 0, 1, 1]);
    if (hi) k.capPatch(trim, 1, -px - 0.01, px + 0.01, pyF - py - 0.01, pyF + py + 0.01, 2, 1, 0.009, W);
    // rear: plate in a recess, black lower valance, exhausts, reflectors
    const [ty0, ty1] = anchors.tailY;
    const pyR = s.bed ? r.yBot + 0.2 : lerp(ty0, ty1, 0.25) - 0.13;
    if (hi) k.capPatch(trim, -1, -px - 0.1, px + 0.1, pyR - py - 0.024, pyR + py + 0.024, 3, 1, 0.003, W);
    // the rear plate is its own part: a driven car lights it (the licence-plate lamp)
    k.capPatch(parts.get('plate_r'), -1, -px, px, pyR - py, pyR + py, 2, 1, 0.012, W, [0, 0, 1, 1]);
    // the licence-plate lamp: a short lit bar under the lip above the plate
    k.capPatch(parts.get('lamp_plate'), -1, -0.11, 0.11, pyR + py + 0.008, pyR + py + 0.021, 2, 1, 0.013, W);
    if (hi) {
      const vy1 = r.yBot + 0.13, vx = r.xe(vy1) - 0.08;
      k.capPatch(matte, -1, -vx, vx, r.yBot + 0.02, vy1, 6, 1, 0.004, [0.014, 0.014, 0.015]);
      for (const sd of [1, -1]) {
        metal.add(cyl(0.036, 0.04, 0.09, 14), xf(sd * (vx - 0.12), r.yBot + 0.07, r.z0 - 0.0, Math.PI / 2, 0, 0, 1.5, 1, 1), CHROME);
        matte.add(cyl(0.03, 0.03, 0.092, 12), xf(sd * (vx - 0.12), r.yBot + 0.07, r.z0 - 0.002, Math.PI / 2, 0, 0, 1.5, 1, 1), [0.004, 0.004, 0.004]);
        k.capPatch(parts.get('lamp_tail'), -1, sd > 0 ? vx - 0.02 : -vx - 0.1, sd > 0 ? vx + 0.1 : -vx + 0.02, vy1 + 0.02, vy1 + 0.045, 1, 1, 0.004, [0.55, 0.55, 0.55]);
      }
    }
    if (s.bed && hi) { // tailgate handle and stamped panel line
      k.capPatch(trim, -1, -0.1, 0.1, r.yBelt - 0.17, r.yBelt - 0.13, 1, 1, 0.012, W);
      k.capPatch(matte, -1, -r.xmax + 0.14, r.xmax - 0.14, r.yBelt - 0.06, r.yBelt - 0.052, 4, 1, 0.003, DARK);
    }
    anchors.plateF = pyF; anchors.plateR = pyR;
  }

  // ---- shut-lines, mouldings, handles, mirrors, wipers -------------------------------------------------
  function addLines(k) {
    const { s, parts, jC0, jS1, jBelt, jRail, jTop, NT, NR, zD0, zD2, zBp, zF, zR, sgR } = k;
    const matte = parts.get('matte'), LINE = [0.004, 0.004, 0.005], hw = 0.0062, lift = 0.0015;
    const paint = parts.get('paint');
    for (const side of [1, -1]) {
      for (const z of [zD0, zBp, zD2]) k.ribbon(matte, k.linePts(z, 5.3, z, jBelt - 0.05, 22, side), hw, lift, LINE);
      k.ribbon(matte, k.linePts(zD2, 5.6, zD0, 5.6, 40, side), hw, lift, LINE);
      // bonnet: along the wing top and across the nose
      const rb = jTop + 0.8;
      k.ribbon(matte, k.linePts(s.cowlZ + 0.075, rb, zF - 0.17, rb, 26, side), hw, lift, LINE);
      k.ribbon(matte, k.linePts(zF - 0.17, rb, zF - 0.17, NR - 1, 12, side), hw, lift, LINE);
      if (k.trunk) {
        k.ribbon(matte, k.linePts(zR + 0.09, rb, s.rwBaseZ - 0.02, rb, 14, side), hw, lift, LINE);
        k.ribbon(matte, k.linePts(s.rwBaseZ - 0.02, rb, s.rwBaseZ - 0.02, NR - 1, 10, side), hw, lift, LINE);
      } else if (!s.bed) {
        k.ribbon(matte, k.linePts(s.roofEndZ + 0.06, jTop - 1.5, s.roofEndZ + 0.06, NR - 1, 14, side), hw, lift, LINE);
        k.ribbon(matte, k.linePts(zR + 0.12, jC0 + 1, s.roofEndZ + 0.06, jTop - 1.5, 26, side), hw, lift, LINE);
      } else {
        k.ribbon(matte, k.linePts(s.rwBaseZ - 0.1, 5.5, s.rwBaseZ - 0.1, jBelt, 16, side), 0.006, lift, LINE);
      }
      // belt moulding and upper window surround
      const dp = side > 0 ? 'dL:' : 'dR:', mould = s.cladding ? 'trim' : 'metal', mcol = s.cladding ? W : CHROME;
      k.ribbon(parts.get(mould), k.linePts(sgR, jBelt + 0.1, zBp, jBelt + 0.1, 24, side), 0.009, 0.004, mcol);
      k.ribbon(parts.get(dp + mould), k.linePts(zBp, jBelt + 0.1, s.cowlZ - 0.21, jBelt + 0.1, 18, side), 0.009, 0.004, mcol);
      k.ribbon(parts.get('trim'), k.linePts(sgR, jRail - 0.08, zBp, jRail - 0.08, 24, side), 0.012, 0.004, W);
      k.ribbon(parts.get(dp + 'trim'), k.linePts(zBp, jRail - 0.08, s.cowlZ - 0.3, jRail - 0.08, 18, side), 0.012, 0.004, W);
      k.ribbon(parts.get('trim'), k.linePts(sgR, jBelt + 0.1, sgR, jRail - 0.08, 6, side), 0.012, 0.004, W);
      // door handles
      const p = new THREE.Vector3(), n = new THREE.Vector3();
      for (const z of [zBp + 0.17, zD2 + 0.15]) {
        const r = k.rowAtY(z, k.belt(z) - 0.15); k.surf(z, r, p, side); k.surfN(z, r, n, side);
        const col = k.liv ? k.liv(z, jC0 + 2) : W;
        const hp = k.doorPre(z, side);
        parts.get(hp + 'paint').add(box(0.024, 0.03, 0.15), xf(p.x + n.x * 0.008, p.y, p.z, 0, 0, 0), col);
        parts.get(hp + 'matte').add(box(0.008, 0.05, 0.19), xf(p.x - n.x * 0.001, p.y, p.z, 0, 0, 0), LINE);
        if (hp) { // inside the door: an armrest with a pull, and the release lever
          const xi = p.x - side * (k.doorT + 0.025);
          parts.get(hp + 'matte').add(box(0.05, 0.045, 0.42), xf(xi, p.y - 0.1, p.z + 0.22, 0, 0, 0), DASH);
          parts.get(hp + 'metal').add(box(0.012, 0.022, 0.09), xf(xi - side * 0.005, p.y + 0.06, p.z + 0.3, 0, 0, 0), CHROME);
        }
      }
      // mirror: sail mount, stalk and housing, mirror glass facing back
      const zm = s.cowlZ - 0.2; k.surf(zm, jBelt + 0.6, p, side);
      const mx = p.x + side * 0.11, my = p.y + 0.05;
      const mp = k.doorPre(zm, side);   // (the mirror is on the door)
      parts.get(mp + 'trim').add(box(0.12, 0.03, 0.06), xf(p.x + side * 0.04, p.y + 0.01, zm), W);
      const hg = new THREE.SphereGeometry(1, 14, 10);
      parts.get(mp + 'paint').add(hg, xf(mx, my, zm + 0.005, 0, 0, 0, 0.1, 0.066, 0.05), W);
      parts.get(mp + 'metal').add(box(0.16, 0.095, 0.004), xf(mx, my, zm - 0.036, 0, 0, 0), [0.5, 0.52, 0.55]);
      parts.get(mp + 'trim').add(box(0.175, 0.11, 0.02), xf(mx, my, zm - 0.026, 0, 0, 0), W);
    }
    // wipers parked along the base of the windscreen
    const p = new THREE.Vector3();
    for (const [x0, len] of [[0.36, 0.56], [-0.2, 0.5]]) {
      k.surf(s.cowlZ - 0.06, jTop + NT * (1 - Math.abs(x0 - len / 2 + 0.1) / Math.max(0.3, k.W2)), p);
      const y = k.centre(s.cowlZ - 0.06) - 0.012;
      parts.get('trim').add(box(len, 0.012, 0.018), xf(x0 - len / 2, y + 0.006, s.cowlZ - 0.055, 0, 0, 0.02), W);
      parts.get('trim').add(box(0.03, 0.02, 0.05), xf(x0, y, s.cowlZ - 0.02), W);
    }
    // roof aerial fin
    if (!s.bed && s.aerial !== false) parts.get('trim').add(box(0.04, 0.05, 0.16), xf(0, k.centre(s.roofEndZ + 0.18) + 0.015, s.roofEndZ + 0.18, 0.25, 0, 0), W);
    if (s.rails) for (const side of [1, -1]) {
      k.surf(s.peakZ, jTop + 0.4, p, side);
      parts.get('metal').add(box(0.035, 0.03, s.wsTopZ - s.roofEndZ - 0.4), xf(p.x, p.y + (s.railH ?? .04), (s.wsTopZ + s.roofEndZ) / 2, 0, 0, 0), [0.55, 0.56, 0.58]);
    }
  }

  // ---- interior: tub, dashboard, wheel, seats ------------------------------------------------------------
  function addInterior(k) {
    const { s, parts, W2, zBp } = k;
    const m = parts.get('matte');
    const zf = s.cowlZ + 0.02, zr = k.trunk || s.bed ? s.rwBaseZ - 0.02 : k.zR + 0.12;
    const fy = s.yb + 0.16, wx = W2 - 0.1, by = k.belt(s.cowlZ);
    const quad = (pts, n, col) => { const id = pts.map((q) => m.v(q[0], q[1], q[2], n[0], n[1], n[2], col)); m.quad(id[0], id[1], id[2], id[3]); };
    quad([[-wx, fy, zr], [-wx, fy, zf], [wx, fy, zf], [wx, fy, zr]], [0, 1, 0], [0.025, 0.025, 0.027]);
    quad([[-wx, fy, zf], [-wx, by + 0.1, zf], [wx, by + 0.1, zf], [wx, fy, zf]], [0, 0, -1], DASH);
    quad([[wx, fy, zr], [wx, k.belt(zr) + 0.02, zr], [-wx, k.belt(zr) + 0.02, zr], [-wx, fy, zr]], [0, 0, 1], DASH);
    if (k.trunk) quad([[-wx, k.belt(zr) + 0.02, zr], [-wx, k.belt(zr) + 0.02, zr + 0.5], [wx, k.belt(zr) + 0.02, zr + 0.5], [wx, k.belt(zr) + 0.02, zr]], [0, 1, 0], DASH);
    // dashboard with a binnacle; instruments and centre screen glow faintly
    const dz = s.cowlZ - 0.24;
    m.add(box(wx * 2, 0.26, 0.5), xf(0, by - 0.12, dz), DASH);
    m.add(box(0.36, 0.08, 0.2), xf(0.37, by + 0.035, dz - 0.14), DASH);
    parts.get('glow').add(new THREE.PlaneGeometry(0.26, 0.075), xf(0.37, by - 0.03, dz - 0.252, 0, Math.PI, 0), [0.55, 0.75, 1]);
    parts.get('glow').add(new THREE.PlaneGeometry(0.23, 0.13), xf(0, by - 0.06, dz - 0.252, 0, Math.PI, 0), [0.7, 0.85, 1]);
    // steering wheel on the driver's side (+X)
    m.add(new THREE.TorusGeometry(0.18, 0.016, 8, 24), xf(0.37, by - 0.04, dz - 0.36, -0.42, 0, 0), [0.03, 0.03, 0.032]);
    m.add(box(0.3, 0.035, 0.025), xf(0.37, by - 0.04, dz - 0.36, -0.42, 0, 0), [0.03, 0.03, 0.032]);
    m.add(cyl(0.025, 0.03, 0.26, 8), xf(0.37, by - 0.06, dz - 0.25, 1.15, 0, 0), DASH);
    // seats
    const seat = (x, z, w, drop = 0) => {
      m.add(box(w, 0.13, 0.5), xf(x, fy + 0.2 - drop * 0.6, z + 0.05, -0.06, 0, 0), SEAT);
      m.add(box(w - 0.02, 0.62, 0.12), xf(x, fy + 0.54 - drop, z - 0.25, -0.2, 0, 0), SEAT);
      m.add(box(0.26, 0.17, 0.1), xf(x, fy + 0.94 - drop, z - 0.33, -0.15, 0, 0), SEAT);
    };
    const zs = zBp + 0.2;
    seat(0.37, zs, 0.5); seat(-0.37, zs, 0.5);
    const zrs = zs - 0.86 + (s.rearSeatAdvance ?? 0), drop = s.rearSeatDrop ?? 0;
    if (zrs - 0.4 > zr) { seat(0.38, zrs, 0.62, drop); seat(-0.38, zrs, 0.62, drop); m.add(box(0.2, 0.5, 0.12), xf(0, fy + 0.5 - drop, zrs - 0.25, -0.2, 0, 0), SEAT); }
    if (s.thirdRow) {
      const last = zrs - .91;
      seat(.365, last, .55, .065); seat(-.365, last, .55, .065);
    }
    m.add(box(0.2, 0.16, 0.6), xf(0, fy + 0.17, zs + 0.15), DASH); // centre console
    return { seat: [0.37, fy + 0.84, zs - 0.12] };
  }

  // ---- Seoul taxi roof sign (갓등) ------------------------------------------------------------------------------
  // A tapered lamp box on a low base across the roof, lettered front and back from the car atlas (materials.js
  // carAtlas: 'TAXI' on the orange company cab, '개인' on a private cab). The sides are the lamp's own warm plastic.
  function addTaxiSign(k, anchors) {
    const { s, parts } = k;
    const zb = s.peakZ + 0.05, ry = k.centre(zb), w = 0.52, h = 0.17, d = 0.2, top = 0.62;
    parts.get('trim').add(box(w + 0.04, 0.025, d * 0.8), xf(0, ry + 0.012, zb), W);
    // a box whose top is narrower front to back, so the lettered faces lean back like the real lamp
    const g = box(w, h, d), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setZ(i, p.getZ(i) * top); p.setX(i, p.getX(i) * 0.94); }
    g.computeVertexNormals();
    parts.get('taxi_sign').add(g, xf(0, ry + 0.025 + h / 2, zb), W);
    // the two lettered faces, a hair proud of the box and along its slope
    const lean = Math.atan2(d / 2 * (1 - top), h), dec = parts.get('decal'), uv = s.sign.uv;
    for (const f of [1, -1]) {
      const zc = zb + f * (d / 2 * (1 + top) / 2 + 0.004), yc = ry + 0.025 + h / 2;
      const id = [[-1, -1, 0, 0], [1, -1, 1, 0], [1, 1, 1, 1], [-1, 1, 0, 1]].map(([x, y, u, v]) => {
        const X = x * f * (w / 2) * (y > 0 ? 0.9 : 0.97), Y = yc + y * h * 0.42, Z = zc - f * y * Math.sin(lean) * h * 0.42;
        return dec.v(X, Y, Z, 0, Math.sin(lean), f * Math.cos(lean), W, lerp(uv[0], uv[2], u), lerp(uv[1], uv[3], v));
      });
      dec.quad(id[0], id[1], id[2], id[3]);
    }
    anchors.sign = [0, ry + 0.11, zb];
  }

  // ---- assemble ------------------------------------------------------------------------------------------------
  function buildCar(spec, lvl) {
    const hi = lvl === 2, k = buildBody(spec, lvl);
    const anchors = addLamps(k);
    addFascia(k, anchors);
    // The minivan's rear sliding-door track runs horizontally below the glass.
    if (spec.thirdRow && lvl >= 1) for (const side of [1,-1]) {
      k.patch(k.parts.get('trim'), -1.87, -.31, k.jS1 - .48, k.jS1 - .21, 12, 1, .0026, DARK, side);
    }
    if (hi) { addLines(k); Object.assign(anchors, addInterior(k)); }
    else anchors.seat = [0.37, spec.yb + 1.0, k.zBp + 0.08];
    if (spec.sign) addTaxiSign(k, anchors);
    const tx = k.W2 - spec.tw / 2 - 0.03;
    anchors.wheels = [{ x: tx, z: k.zFA, front: true }, { x: -tx, z: k.zFA, front: true }, { x: tx, z: k.zRA, front: false }, { x: -tx, z: k.zRA, front: false }];
    anchors.zF = k.zF; anchors.zR = k.zR; anchors.W2 = k.W2; anchors.zBp = k.zBp; anchors.beltY = k.belt(k.zBp);
    {
      const p = new THREE.Vector3(), zh = k.zBp + 0.17, yh = k.belt(zh) - 0.15;
      k.surf(zh, k.rowAtY(zh, yh), p, 1); const handle = [p.x + 0.02, p.y, p.z];
      k.surf(k.zD0, k.rowAtY(k.zD0, k.belt(k.zD0) - 0.3), p, 1);
      anchors.door = { zHinge: k.zD0, zRear: k.zBp, xHinge: p.x - 0.03, handle, pull: [handle[0] - k.doorT - 0.05, handle[1] - 0.08, handle[2] + 0.22], len: k.zD0 - k.zBp };
    }
    return { parts: k.parts, wheel: buildWheel(spec, lvl), anchors, spec, hi, lvl };
  }
  const api = { buildCar, buildWheel };
  builders.set(THREE, api);
  return api;
}

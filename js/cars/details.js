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
import { addLightArchitecture, addExteriorHardware, carExterior, WHEEL_DESIGN } from './production-details.js';
import { COACHWORK } from './coachwork-meshes.js';
import { bodyKit, lerp, clamp } from './body.js';
import { plateSize } from './specs.js';

const builders = new WeakMap();
export function carBuilder(THREE) {
  if (builders.has(THREE)) return builders.get(THREE);
  const { buildBody, Geo, xf } = bodyKit(THREE);
  const W = [1, 1, 1];
  const DARK = [0.03, 0.03, 0.032], RUBBER = [0.028, 0.028, 0.03], CHROME = [0.84, 0.85, 0.87], STEEL = [0.035, 0.035, 0.04];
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
    const [sweep,spokeW,taper,dish,tone]=WHEEL_DESIGN[carExterior(s).rim];
    const rc = steel ? (s.rim === 'steel' ? STEEL : s.type === 'cityEv' ? tone : [0.5, 0.51, 0.53]) : tone;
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
        const len = Rr - 0.045, g = box(0.022, len, spokeW * (twin ? .65 : 1));
        // taper the spoke toward the rim
        const p = g.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) > 0) { p.setZ(i, p.getZ(i) * taper + sweep * len * .42); p.setX(i, p.getX(i) + dish); } else p.setX(i, p.getX(i) - 0.006); }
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
      if (hi || (lvl && s.type === 'cityEv')) for (let k = 0; k < (s.type === 'cityEv' ? 5 : nv); k++) {
        const m = new THREE.Matrix4().makeRotationX((k / (s.type === 'cityEv' ? 5 : nv)) * Math.PI * 2).multiply(xf(face - 0.016, Rr * 0.68, 0, 0, 0, 0.12));
        tyre.add(box(0.012, s.rim === 'steel' ? 0.03 : 0.07, s.rim === 'steel' ? 0.045 : 0.014), m, [0.01, 0.01, 0.01]);
      }
      rim.add(cyl(0.052, 0.06, 0.02, 16), xf(face + 0.03, 0, 0, 0, 0, -Math.PI / 2), s.rim === 'steel' ? CHROME : rc);
    }
    return { tyre, rim };
  }

  // ---- lamps ----------------------------------------------------------------------------------------
  function addLamps(k) {
    return addLightArchitecture(THREE,k);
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
    if (k.lvl && !s.grille) {
      const ns = hi ? (tall ? 6 : 4) : 3;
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
    // Two separate patches keep texture derivatives local to their atlas cells.
    // Commercial numbers stack the suffix under the letters.
    function numberPlate(end,y,off) {
      const prefix = parts.get(end===1 ? 'plate' : 'plate_r'), digits = parts.get('plate_digits');
      if (s.taxiPlate) {
        const v = .56, split = y-py+v*ph;
        k.capPatch(prefix,end,-px,px,split,y+py,2,1,off,W,[0,v,1,1]);
        k.capPatch(digits,end,-px,px,y-py,split,2,1,off,W,[0,0,1,v]);
      } else {
        const u = 134/256, split = end*(u*pw-px);
        k.capPatch(prefix,end,end>0 ? -px : split,end>0 ? split : px,y-py,y+py,2,1,off,W,[0,0,u,1]);
        k.capPatch(digits,end,end>0 ? split : -px,end>0 ? px : split,y-py,y+py,2,1,off,W,[u,0,1,1]);
      }
    }
    numberPlate(1,pyF,.014);
    if (hi) k.capPatch(trim, 1, -px - 0.01, px + 0.01, pyF - py - 0.01, pyF + py + 0.01, 2, 1, 0.009, W);
    // rear: plate in a recess, black lower valance, exhausts, reflectors
    const [ty0, ty1] = anchors.tailY;
    const pyR = s.bed ? r.yBot + 0.2 : lerp(ty0, ty1, 0.25) - 0.13;
    if (hi) k.capPatch(trim, -1, -px - 0.009, px + 0.009, pyR - py - 0.006, pyR + py + 0.006, 3, 1, 0.009, W);
    // the rear plate is its own part: a driven car lights it (the licence-plate lamp)
    numberPlate(-1,pyR,.012);
    // the licence-plate lamp: a short lit bar under the lip above the plate
    k.capPatch(parts.get('lamp_plate'), -1, -0.11, 0.11, pyR + py + 0.008, pyR + py + 0.021, 2, 1, 0.013, W);
    if (hi && s.bed) {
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
    addExteriorHardware(THREE,k,anchors);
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
        if(s.type==='executive'){
          // Stowed flush handle: a narrow perimeter and a paint-matched insert
          // follow the curved door; no raised pull or false shadow block.
          const inset=(slot,length,halfH,off,tint)=>{
            const row=(t,dy)=>{
              const az=z+(t-.5)*length;
              const bevel=.68+.32*Math.min(1,8*t,8*(1-t));
              return k.rowAtY(az,k.belt(az)-.15+dy*bevel);
            };
            k.patch(parts.get(hp+slot),z-length/2,z+length/2,
              t=>row(t,-halfH),t=>row(t,halfH),6,1,off,tint,side);
          };
          inset('matte',.199,.018,.0024,LINE);
          inset('paint',.183,.012,.004,col.map(c=>c*.94));
        }else{
          parts.get(hp + 'paint').add(box(0.024, 0.03, 0.15), xf(p.x + n.x * 0.008, p.y, p.z, 0, 0, 0), col);
          parts.get(hp + 'matte').add(box(0.008, 0.05, 0.19), xf(p.x - n.x * 0.001, p.y, p.z, 0, 0, 0), LINE);
        }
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

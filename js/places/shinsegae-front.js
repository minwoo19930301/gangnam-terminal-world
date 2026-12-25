// Shinbanpo-ro elevation. Dimensions fit the retained departmentPoint frame.
// For the reference photographs and inferred dimensions see data/research/shinsegae.json.
// Coordinate convention matches shinsegae.js. u increases to the left from the road.
import { departmentPoint as P } from './shinsegae-b1-plan.js';

const pi = Math.PI;
const neutral = { solid: false };
const lamp = (color) => ({ tex: 'emit', color });
const steel = 0x443f3d,
  brass = 0xb29a72,
  nickel = 0xdeddd6;
const reflect = 'ssg_skyline';
const art = 'ssg_north_prints';

function linear(g, x, y, x1, y1, stops) {
  const grad = g.createLinearGradient(x, y, x1, y1);
  for (const [t, c] of stops) grad.addColorStop(t, c);
  return grad;
}

function granite(g, w, h, color, random) {
  const cols = 4,
    rows = 5;
  const dx = w / cols,
    dy = h / rows;
  g.fillStyle = color;
  g.fillRect(0, 0, w, h);
  // The slab edges are honed. Narrow occluded joints alternate by half a block.
  for (let row = 0; row < rows; row++) {
    const y = row * dy;
    for (let i = -1; i < cols; i++) {
      const x = (i + (row % 2) / 2) * dx;
      g.fillStyle = random() < 0.53 ? '#fde1d309' : '#562e2107';
      g.fillRect(x, y, dx, dy);
      g.fillStyle = linear(g, x, y, x, y + dy, [
        [0, '#17090830'],
        [0.08, '#49231706'],
        [0.7, '#eed2c101'],
        [1, '#f9e1dd15'],
      ]);
      g.fillRect(x, y, dx, dy);
      g.fillStyle = '#381e1775';
      g.fillRect(x, y, dx, 2.4);
      g.fillRect(x, y, 1.75, dy);
      g.fillStyle = '#fff6ed94';
      g.fillRect(x, y + 2, dx, 1);
      g.fillRect(x + 2, y, 1, dy);
    }
  }
  // Sparse pale and dark flecks plus the finer base aggregate survive at shop-window distance.
  for (let i = 0; i < 10500; i++) {
    const s = i % 35 === 0 ? 2.1 : 0.8 + random();
    g.fillStyle = i % 2 ? '#461c1824' : '#fff1db4e';
    g.fillRect(random() * w, random() * h, s, s * 0.86);
  }
}

// Reflection painted from simple slabs and returns. The same skyline continues across
// the full width and height, including the bowed upper storeys.
function skyline(g, w, h) {
  g.fillStyle = linear(g, 0, 0, 0, h, [
    [0, '#3d7197'],
    [0.18, '#558fba'],
    [0.4, '#7db1ce'],
    [0.72, '#9bc7db'],
    [1, '#f0dfc2'],
  ]);
  g.fillRect(0, 0, w, h);
  const rand = (i) => 0.5 + 0.5 * Math.sin(i * 13.97);
  for (let i = 0; i < 14; i++) {
    const x = rand(i) * w,
      y = rand(i + 2) * 0.77 * h;
    const grad = g.createRadialGradient(x, y, 14, x, y, 164);
    grad.addColorStop(0, '#dff4ff20');
    grad.addColorStop(1, '#dcf4ff00');
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);
  }
  function tower(x, y, width, side, pitch, c, trim) {
    g.save();
    g.translate(x, y);
    g.transform(1, side > 0 ? -0.12 : 0.12, side > 0 ? -0.044 : 0.044, 1, 0, 0);
    g.fillStyle = c;
    g.fillRect(0, 0, width, h - y + 50);
    g.fillStyle = trim;
    for (let i = 1; i < width; i += pitch) g.fillRect(i, 0, 2, h - y + 50);
    g.fillRect(-1, -1, width + 3, 4);
    g.fillStyle = '#283845b5';
    g.fillRect(side < 0 ? 0 : width, 3, side, h - y + 50);
    for (let yy = 12; yy <= h - y + 40; yy += pitch * 0.87) {
      g.fillStyle = trim;
      g.fillRect(0, yy, width, 1.5);
      for (let i = 0; i < width - pitch; i += pitch)
        if (rand(yy + i) > 0.69) {
          g.fillStyle = rand(yy + i * 2) > 0.4 ? '#b9d9dd67' : '#ffdfa671';
          g.fillRect(i + 2, yy + 2, pitch - 2, pitch * 0.62);
        }
    }
    g.restore();
  }
  tower(-20, 793, 86, 24, 9, '#627c8c', '#a1b5b8');
  tower(355, 852, 106, -25, 9, '#608299', '#9ab0b6');
  tower(208, 748, 54, 15, 10, '#436781', '#9cb6bd');
  tower(149, 803, 126, 34, 16, '#3b5c70', '#b2bfc1');
  tower(58, 856, 96, 25, 13, '#3e5665', '#9cacaa');
  tower(321, 890, 98, -18, 10, '#405869', '#b3aca2');
  tower(445, 795, 110, -24, 11, '#576b78', '#d4c5ab');
  // Vertical seal shadows and tinted panes below the sky, seen on the east return.
  for (let i = 0; i < 16; i++) {
    g.fillStyle = i % 3 ? '#0f243414' : '#d2ecf016';
    g.fillRect((i * w) / 16, 0, w / 16, h);
    g.fillStyle = '#27445959';
    g.fillRect((i * w) / 16, 0, 1.5, h);
  }
  g.fillStyle = linear(g, 0, 0, w, 0, [
    [0, '#1026379f'],
    [0.24, '#10263702'],
    [0.68, '#10263704'],
    [1, '#11253696'],
  ]);
  g.fillRect(0, 0, w, h);
  g.fillStyle = linear(g, 0, h * 0.93, 0, h, [
    [0, '#1e343d00'],
    [1, '#1e343db8'],
  ]);
  g.fillRect(0, h * 0.93, w, h * 0.07);
}

function canvasMaterial(K, key, draw, width, height, emission) {
  K.texture(key, width, height, draw);
  const map = K.T.surface(key).tex,
    T = K.THREE;
  map.anisotropy = Math.max(2, map.anisotropy);
  const mat = new T.MeshLambertMaterial({
    vertexColors: true,
    map,
    emissive: 0xffffff,
    emissiveMap: map,
    emissiveIntensity: emission,
  });
  K.material(key, mat);
  return mat;
}

// Two original still lifes. The central title line and the frame are always provided
// by the original signs.glb. The illustrated upper half also fits the smaller cases.
function northPrints(g, w, h) {
  for (let page = 0; page < 2; page++) {
    g.save();
    g.translate(page * 512, 0);
    const dark = page === 0;
    const ink = dark ? '#e4d2ae' : '#b88853',
      pale = dark ? '#fffaf1' : '#fefde9';
    const base = dark ? '#171519' : '#cdbfb0',
      back = dark ? '#152538' : '#d7c6ac';
    const grad = linear(g, 0, 0, 0, h, [
      [0, back],
      [0.26, dark ? '#294665' : '#f7e9cd'],
      [0.45, base],
      [0.55, base],
      [0.76, back],
      [1, dark ? '#213149' : '#f5dcad'],
    ]);
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, h);
    const spot = g.createRadialGradient(260, 226, 8, 260, 226, 245);
    spot.addColorStop(0, dark ? '#fff6cb95' : '#ffffffbd');
    spot.addColorStop(1, '#ffffff00');
    g.fillStyle = spot;
    g.fillRect(0, 0, 512, 430);
    for (let i = 0; i < 130; i++) {
      const x = 255 + 244 * Math.sin(i * 7.83),
        y = 30 + ((i * 237) % 354);
      const r = i % 11 ? 1 : 3;
      g.fillStyle = i % 4 ? ink : pale;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.save();
    g.translate(256, 237);
    g.rotate(dark ? -0.128 : 0.197);
    if (dark) {
      const metal = linear(g, -115, 0, 115, 0, [
        [0, '#7c8693'],
        [0.06, '#fafdf8'],
        [0.16, '#fbe9c7'],
        [0.25, '#b99454'],
        [0.72, '#fffdec'],
        [0.85, '#afa998'],
        [1, '#eef2f5'],
      ]);
      g.fillStyle = metal;
      g.fillRect(-109, -91, 218, 217);
      g.fillRect(-48, -116, 96, 28);
      g.fillRect(-68, -171, 136, 55);
      g.fillStyle = '#394052';
      g.fillRect(-60, -160, 120, 35);
      g.fillStyle = linear(g, 0, -72, 0, 101, [
        [0, '#e4be67'],
        [0.46, '#e99c40'],
        [0.8, '#ca7934'],
        [1, '#7e3d11'],
      ]);
      g.fillRect(-91, -75, 182, 177);
      g.fillStyle = '#e6ae6686';
      g.fillRect(-84, -68, 168, 146);
      g.strokeStyle = '#fffde5';
      g.lineWidth = 3;
      g.strokeRect(-104, -86, 208, 202);
      g.fillStyle = '#fff6e6';
      g.fillRect(-59, -31, 118, 84);
      g.fillStyle = '#ae956b';
      g.fillRect(-37, -6, 74, 4);
      g.fillRect(-22, 15, 44, 3);
    } else {
      // An enamel dial, fluted rim and articulated wristband in three gold tones.
      for (let i = -4; i <= 4; i++) {
        g.fillStyle = linear(g, -49, 0, 49, 0, [
          [0, '#63422d'],
          [0.22, '#ffe6ae'],
          [0.44, '#ab732d'],
          [0.75, '#f7d891'],
          [1, '#89561d'],
        ]);
        g.fillRect(-48, 41 * i - 20, 96, 39);
      }
      for (const [r, color] of [
        [133, '#614329'],
        [127, '#f5dba6'],
        [113, '#c89850'],
        [107, '#304655'],
        [100, '#1b2a39'],
      ]) {
        g.fillStyle = color;
        g.beginPath();
        g.arc(0, 0, r, 0, pi * 2);
        g.fill();
      }
      g.fillStyle = '#e9cc93';
      for (let i = 0; i < 60; i++) {
        g.rotate(pi / 30);
        g.fillRect(-1.7, 89, 3.4, i % 5 ? 7 : 14);
      }
      g.rotate(-0.9);
      g.fillRect(-4, -82, 8, 86);
      g.rotate(1.8);
      g.fillRect(-3, -60, 6, 62);
    }
    g.restore();
    // Reflections on two satin folds and a row of faceted stones below the title.
    for (let i = 0; i < 4; i++) {
      g.fillStyle = linear(g, 0, 600 + i * 83, 480, 900 + i * 30, [
        [0, base],
        [0.25, ink],
        [0.32, pale],
        [0.6, back],
        [0.92, ink],
        [1, base],
      ]);
      g.beginPath();
      g.moveTo(0, 600 + i * 81);
      g.bezierCurveTo(175, 845 + i * 65, 266, 584 + i * 96, 512, 678 + i * 66);
      g.lineTo(512, h);
      g.lineTo(0, h);
      g.fill();
    }
    for (let j = -2; j <= 2; j++) {
      g.save();
      g.translate(256 + j * 92, 789 + 21 * Math.sin(j));
      g.rotate(j * 0.24);
      const colors = [pale, ink, back, '#92abc4', '#b3ccd3'];
      for (let k = 0; k < 10; k++) {
        g.rotate(pi / 5);
        g.fillStyle = colors[(j + 10 + k * 3) % 5];
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(-14, 43);
        g.lineTo(14, 43);
        g.fill();
      }
      g.restore();
    }
    g.restore();
  }
}

export function finishNorth(K) {
  const rand = K.rand(79209);
  for (const [key, color] of [
    ['ssg_granite', '#d8beb7'],
    ['ssg_tower_stone', '#d6b7af'],
  ]) {
    K.texture(key, 512, 256, (g, w, h) => granite(g, w, h, color, rand), [4.48, 2.24]);
  }
  const T = K.THREE,
    stoneMap = K.T.surface('ssg_tower_stone').tex;
  const tower = new T.MeshLambertMaterial({
    map: stoneMap,
    emissiveMap: stoneMap,
    emissive: 0xffe9d7,
    emissiveIntensity: 0.025,
  });
  K.material('ssg_north_rose', tower);
  const glass = canvasMaterial(K, reflect, skyline, 512, 1024, 0.16);
  const print = canvasMaterial(K, art, northPrints, 1024, 1024, 0.22);
  const day = { value: 1 };
  K.onSolarAltitude?.((angle) => {
    day.value = K.THREE.MathUtils.smoothstep(angle, -7, 8);
    tower.emissiveIntensity = 0.119 - 0.103 * day.value;
    print.emissiveIntensity = 0.37 - 0.18 * day.value;
    glass.emissiveIntensity = 0.035 + 0.13 * day.value;
  });
  // A small lateral shift and Fresnel highlight move with the viewer. This is
  // an approximation, not an extra pass or a live second camera.
  glass.onBeforeCompile = (shader) => {
    shader.uniforms.northDay = day;
    shader.fragmentShader =
      'uniform float northDay;\n' +
      shader.fragmentShader
        .replace(
          '#include <map_fragment>',
          `
      vec3 eyeWorld = inverseTransformDirection(normalize(vViewPosition),viewMatrix);
      float shift = dot(eyeWorld,vec3(.9348,0.,-.3552))*.085;
      vec2 paneUV = clamp(vMapUv+vec2(shift,0.),.002,.998);
      diffuseColor *= texture2D(map,paneUV);
    `,
        )
        .replace(
          '#include <emissivemap_fragment>',
          `
      totalEmissiveRadiance *= texture2D(emissiveMap,paneUV).rgb;
    `,
        )
        .replace(
          '#include <opaque_fragment>',
          `
      float rim = pow(1.0-abs(dot(normalize(vViewPosition),normal)),2.);
      outgoingLight*=mix(vec3(.334,.417,.53),vec3(.78,.974,1.087),northDay);
      outgoingLight += (.029+.184*rim)*mix(vec3(.07,.09,.15),vec3(.57,.79,.98),northDay);
      #include <opaque_fragment>
    `,
        );
  };
  glass.customProgramCacheKey = () => 'ssg-bowed-sky';
  return { tex: 'ssg_north_rose', scale: [4.48, 2.24] };
}

function pane(K, mat, a, b, bottom, top, u0 = 0, u1 = 1, v0 = 0, v1 = 1, reverse = false) {
  const [x, z] = P(...a),
    [X, Z] = P(...b),
    len = Math.hypot(X - x, Z - z) * (reverse ? -1 : 1);
  K.quad(
    mat,
    [
      [x, bottom, z],
      [X, bottom, Z],
      [X, top, Z],
      [x, top, z],
    ],
    [(Z - z) / len, 0, (x - X) / len],
    [
      [u0, v0],
      [u1, v0],
      [u1, v1],
      [u0, v1],
    ],
  );
}

function imagePanel(K, f, c, y, w, h, off, page, v0 = 0.565, v1 = 0.99) {
  const a = c - w / 2,
    b = c + w / 2,
    U = page * 0.5;
  if (f === 'N') pane(K, art, [a, -off], [b, -off], y, y + h, U + 0.496, U + 0.004, v0, v1);
  if (f === 'E') pane(K, art, [67 + off, a], [67 + off, b], y, y + h, U + 0.496, U + 0.004, v0, v1);
  if (f === 'W') pane(K, art, [-off, b], [-off, a], y, y + h, U + 0.496, U + 0.004, v0, v1);
}

// The original floor outline has a 6 m radius above 24 m. Keep the slab and the
// solid wall exactly aligned with the original collision envelope. The new outer
// skin projects by 9 cm. The five return bands stand proud of that skin.
export function curtain(K, { towerStone, faceQuad, faceBox, box, wall, exWall, bay, top, back }) {
  const y0 = 7,
    soffit = 24,
    shade = 0x2f413f;
  exWall('N', back, 23, 44, y0, 20, { mat: 0x586774 });
  exWall('N', back, 23, 44, 20, top, { mat: 0x586774 });
  const backPane = (a, b, lo, hi) =>
    pane(
      K,
      reflect,
      [a, back - 0.174],
      [b, back - 0.174],
      lo,
      hi,
      (44 - a) / 21,
      (44 - b) / 21,
      (lo - 7) / (top - 7),
      (hi - 7) / (top - 7),
    );
  backPane(23, 44, 7, 20);
  backPane(23, 27.5, 20, top);
  backPane(39.5, 44, 20, top);
  // Dark mechanical recess between the two fields of blue glass.
  faceQuad(0x101f26, 'N', 33.5, 20, 12, 4, 0.19, back);
  for (let i = 0; i < 13; i++) faceQuad(0x344045, 'N', 33.5, 20.12 + i * 0.29, 12, 0.05, 0.206, back);
  for (let i = 0; i <= 12; i++) {
    const u = 23 + i * 1.75;
    faceQuad(0x516776, 'N', u, 7, 0.058, i < 3 || i > 9 ? top - 7 : 13, 0.215, back);
    faceQuad(0xabc5cc, 'N', u + 0.028, 7, 0.026, i < 3 || i > 9 ? top - 7 : 13, 0.222, back);
  }
  for (let i = 0; i <= 6; i++) {
    const y = 7 + (13 * i) / 6;
    faceQuad(0x2a424d, 'N', 33.5, y - 0.14, 21, 0.26, 0.247, back);
    faceBox('N', 33.5, 21, 0.287, 0.12, y - 0.04, 0.14, nickel, back);
  }
  for (let i = 0; i <= 9; i++) {
    for (const u of [25.25, 41.75]) faceQuad(0xc5d4d6, 'N', u, 20 + (i * (top - 20)) / 10, 4.5, 0.105, 0.24, back);
  }
  for (const u of [27.5, 39.5]) wall(u, 6, u, back, 20, 24, { mat: 0x20262a, thick: 0.1 });
  const edge = (p, t) => [p[0] + ((p[0] - 33.5) * t) / 6, p[1] + ((p[1] - back) * t) / 6];
  const n = bay.length - 1;
  for (let i = 0; i < n; i++) {
    const a = bay[i],
      b = bay[i + 1];
    wall(...a, ...b, soffit, top, { mat: 0x75949f, thick: 0.06, vBase: 7 });
    const surface = (mat, out, low, high) => {
      pane(
        K,
        mat,
        edge(a, out),
        edge(b, out),
        low,
        high,
        0.987 - (0.974 * i) / n,
        0.987 - (0.974 * (i + 1)) / n,
        0.43,
        0.996,
      );
    };
    const tint = Math.round(192 + 62 * Math.sin(((i + 0.5) * pi) / n));
    surface({ tex: reflect, color: tint * 0x010101 }, 0.092, soffit, top);
    if (i % 2 === 0) {
      const [u, v] = edge(a, 0.118);
      box(u, v, 0.052, 0.052, soffit, top - soffit, 0x91aaba, neutral);
    }
    for (let j = 0; j <= 6; j++) {
      const y = soffit + (j * (top - soffit)) / 6;
      surface(0x4a606b, 0.137, y - 0.204, y + 0.095);
      surface(nickel, 0.17, y - 0.077, y + 0.119);
      surface(0xf2e7d1, 0.181, y + 0.064, y + 0.116);
    }
  }
  K.slab(
    bay.map((q) => P(...q)),
    soffit,
    { mat: shade, under: 0x1a2426, thick: 0.16, edgeMat: 0x85948e, walk: false, ceil: false },
  );
  for (let j = 0; j < 11; j++) {
    const v = 2.28 + j * 0.51,
      half = Math.sqrt(36 - (back - v) ** 2) - 0.24;
    faceBox('N', 33.5, 2 * half, 0, 0.04, 23.777, 0.056, 0x4b5351, v);
  }
  // Stone cheeks occupy only the exterior gap beneath the recess. The café,
  // display cells and circulation area behind the existing wall remain intact.
  for (const side of [-1, 1]) {
    const c = 33.5 + side * 8.72;
    box(c, 3.34, 3.65, 6.8, 11.448, 28.112, towerStone, neutral);
    // Shallow reveal around the existing glass hood. Each side runs up from
    // the granite pier to the top of the rolled glass without cutting across it.
    const shoulder = (t, z, y) => {
      const [x, v] = P(c + side * 1.825 * Math.cos(t * pi), z);
      return [x, y ?? 7.707 + 0.922 * Math.sin(t * pi * 0.5), v];
    };
    const sag = (t) => 3.741 - 0.922 * Math.sin(t * pi * 0.5);
    for (let i = 0; i < 8; i++) {
      const a = i / 8,
        b = (i + 1) / 8;
      K.quad(
        towerStone,
        [shoulder(a, -0.061), shoulder(b, -0.061), shoulder(b, -0.061, 11.449), shoulder(a, -0.061, 11.449)],
        [-0.355, 0, -0.935],
        [
          [a * 0.815, -sag(a) / 2.24],
          [b * 0.815, -sag(b) / 2.24],
          [b * 0.815, 0],
          [a * 0.815, 0],
        ],
      );
      K.quad(0x8b7669, [shoulder(a, -0.061), shoulder(b, -0.061), shoulder(b, 6.67), shoulder(a, 6.67)], [0, -1, 0]);
    }
    const corner = c - side * 1.825;
    pane(K, towerStone, [corner, -0.061], [corner, 6.68], 8.626, 11.45, 0, 1.505, 0, 1.262, side > 0);
    box(c, 3.34, 3.67, 6.81, 39.56, 0.18, 0xbba79b, neutral);
    for (const h of [11.8, 16.6, 21.4, 26.2, 31, 35.8]) faceQuad(0xe8d9ca, 'N', c, h, 3.65, 0.065, 0.17);
    faceBox('N', 33.5 + side * 6.943, 0.065, 0.152, 0.092, 8.63, 30.925, 0xad938c);
    for (let i = 0; i < 6; i++) {
      const y = 12.342 + i * 4.8;
      faceBox('N', c, 1.56, 0.086, 0.24, y - 0.13, 1.62, 0x83716a);
      faceBox('N', c, 1.49, 0.295, 0.44, y, 1.47, 0xb79b90);
      faceQuad(0x453c37, 'N', c, y + 0.19, 1.09, 1.08, 0.549);
      faceQuad(0x243036, 'N', c, y + 0.285, 0.945, 0.93, 0.567);
      faceQuad(0x74868b, 'N', c + 0.174, y + 0.316, 0.49, 0.82, 0.59);
      faceBox('N', c, 1.61, 0.41, 0.45, y + 1.43, 0.132, 0xe0c2b3);
      faceBox('N', c, 1.57, 0.43, 0.57, y - 0.04, 0.127, 0xb8998a);
    }
  }
}

export function windowHead({ faceBox, faceQuad }, f, c, y, w = 1.5, h = 2.1) {
  faceQuad(0x625a53, f, c, y - 0.18, w + 0.34, h + 0.33, 0.124);
  faceQuad(0x19252b, f, c, y, w, h, 0.16);
  faceQuad(0x3a4a52, f, c - w * 0.23, y + 0.07, w * 0.39, h - 0.22, 0.175);
  faceBox(f, c, w + 0.4, 0.18, 0.24, y - 0.183, 0.136, 0xc8a89e);
  faceBox(f, c, w + 0.29, 0.16, 0.206, y + h + 0.022, 0.09, 0xd4baaf);
  for (const side of [-1, 1])
    faceBox(f, c + (side * (w + 0.14)) / 2, 0.117, 0.166, 0.185, y - 0.056, h + 0.135, 0xbd9d93);
  faceQuad(0x7d817d, f, c, y, 0.053, h, 0.203);
}

export function panels(K, { faceBox, faceQuad, mounts }) {
  for (const [name, u, bottom] of mounts) {
    const page = name === 'CHANEL' ? 0 : 1;
    // Leave the Blender letter row at 6.57–7.81 m and its neutral backing uncovered.
    imagePanel(K, 'N', u, bottom, 9.04, 6.31, 0.342, page, 0.002, 0.44);
    imagePanel(K, 'N', u, bottom + 8.06, 9.04, 6.33, 0.342, page, 0.56, 0.998);
    faceBox('N', u, 9.16, 0.386, 0.102, bottom - 0.164, 0.072, 0x4f4b42);
    faceQuad(lamp(0xf7dbb3), 'N', u, bottom - 0.118, 9.1, 0.045, 0.441);
  }
  faceBox('W', 9.25, 9.43, 0.19, 0.25, 15.68, 14.53, 0x64574e);
  faceQuad(0xefe2cd, 'W', 9.25, 15.82, 9.25, 14.28, 0.339);
  imagePanel(K, 'W', 9.25, 16.02, 8.9, 13.88, 0.365, 1, 0.566, 0.998);
}

// Ground show windows. All depth dimensions are measured outward from the existing
// wall so the concessions on the opposite side retain their original boundaries.
export function showWindows(K, { towerStone, faceQuad, faceBox, sign, angle }) {
  const cosine = Math.cos(angle),
    sine = Math.sin(angle);
  const charcoal = 0x282320;
  function cabinet(f, u, width, page, branded = false, crop = false) {
    const north = f === 'N',
      low = north ? 0.48 : 0.44,
      high = north ? 4.01 : 2.8,
      h = high - low;
    const face = (y, w, height, t, mat) => faceQuad(mat, f, u, y, w, height, t);
    const strip = (y, w, height, t, d, mat, dx = 0) => faceBox(f, u + dx, w, t, d, y, height, mat);
    strip(0.04, width, 0.39, 0.209, 0.37, charcoal);
    face(low, width, h, 0.227, charcoal);
    face(low + 0.13, width - 0.24, h - 0.25, 0.248, brass);
    face(low + 0.165, width - 0.31, h - 0.32, 0.266, 0x31333a);
    const ih = h - (branded ? 1.09 : 0.68),
      iw = Math.min(ih * 1.09, width - 0.75);
    imagePanel(K, f, u, low + 0.285, iw, ih, 0.298, page, crop ? 0.003 : 0.564, crop ? 0.438 : 0.99);
    for (const side of [-1, 1]) {
      strip(0.12, 0.18, high - 0.03, 0.22, 0.45, steel, side * (width - 0.18) * 0.5);
      strip(low + 0.08, 0.028, h - 0.1, 0.451, 0.014, brass, side * (width - 0.27) * 0.5);
      strip(low + 0.25, 0.032, h - 0.45, 0.41, 0.02, lamp(0xdcb992), side * (width - 0.42) * 0.5);
    }
    for (const h0 of [low, high - 0.09]) strip(h0, width, 0.096, 0.3, 0.32, 0x493c32);
    strip(high - 0.21, width - 0.27, 0.043, 0.48, 0.08, lamp(0xffdfae));
    face(low + 0.1, width - 0.34, h - 0.21, 0.391, { tex: 'glass', color: 0x637582 });
    if (branded)
      sign('POLO CLUB', u, -0.429, high - 0.576, f, 1.88, 0.269, { bg: null, fg: '#efeee9', bold: false, pxPerM: 172 });
    // Top anchors, projecting fabric, pleated side folds and a separate stitched valance.
    const out = north ? [-sine, -cosine] : [cosine, -sine],
      slope = 0.69;
    const at = (dx, t, y) => {
      const [x, z] = north ? P(u + dx, -t) : P(67 + t, u + dx);
      return [x, y, z];
    };
    const top = high + 0.72,
      front = high + 0.135,
      w = width * 0.5 - 0.027;
    const canopy = [at(-w, 0.18, top), at(w, 0.18, top), at(w, 0.917, front), at(-w, 0.917, front)];
    const normal = [out[0] * Math.sin(slope), Math.cos(slope), out[1] * Math.sin(slope)];
    K.quad(0xb02434, canopy, normal);
    K.quad(
      0x711525,
      canopy,
      normal.map((n) => -n),
    );
    for (const side of [-1, 1]) {
      const n = north ? [side * cosine, 0, -side * sine] : [side * sine, 0, side * cosine];
      K.triangle(0x941828, [at(side * w, 0.18, top), at(side * w, 0.917, front), at(side * w, 0.18, front)], n, [
        [0, 0],
        [1, 0],
        [0, 1],
      ]);
    }
    strip(front - 0.19, w * 2, 0.198, 0.917, 0.038, 0x9f1c29);
    face(front - 0.175, w * 2, 0.014, 0.943, 0xe1706e);
    const [x, z] = north ? [u, -0.95] : [67.95, u];
    sign('SHINSEGAE', x, z, front - 0.084, f, Math.min(1.44, width - 0.45), 0.134, {
      bg: null,
      fg: '#f3eddf',
      bold: false,
      pxPerM: 168,
    });
  }
  // Paired runs of four red awnings and the smaller upper display recesses.
  for (const side of [-1, 1]) {
    const page = side > 0 ? 0 : 1;
    const block = 33.5 + side * 22;
    pane(
      K,
      towerStone,
      [block - 11.445, -0.194],
      [block + 11.445, -0.194],
      0.028,
      6.994,
      0,
      22.89 / 4.48,
      0,
      6.966 / 2.24,
    );
    faceBox('N', block, 22.9, 0.215, 0.08, 0.03, 0.361, charcoal);
    faceBox('N', block, 22.95, 0.266, 0.145, 4.79, 0.172, 0x7e675a);
    faceBox('N', block, 22.95, 0.259, 0.236, 4.95, 0.105, 0xd6b7ad);
    for (const d of [14.19, 19.36, 24.55, 29.37]) {
      const u = 33.5 + side * d;
      cabinet('N', u, 4.04, page, d === 14.19, d === 19.36 || d === 29.37);
      if (d > 24.6) continue;
      faceBox('N', u, 2.58, 0.23, 0.39, 5.77, 2.77, 0x82736a);
      faceQuad(0x443e38, 'N', u, 5.886, 2.36, 2.54, 0.476);
      faceQuad(0xc5ad84, 'N', u, 6.002, 2.16, 2.31, 0.492);
      imagePanel(K, 'N', u, 6.042, 2.08, 2.22, 0.518, page, d === 19.36 ? 0.565 : 0.004, d === 19.36 ? 0.996 : 0.438);
      faceBox('N', u, 2.6, 0.298, 0.48, 5.66, 0.128, 0xa88d83);
      faceQuad(lamp(0xffe0b2), 'N', u, 8.283, 2.14, 0.042, 0.542);
    }
  }
  for (const [i, v] of [18.5, 21.5].entries()) cabinet('E', v, 2.5, i);
}

// Return the same gate indices that the department-store plan already uses.
export function portal(K, { faceBox, faceQuad, box, sign, lightPanel, hq, east, width }) {
  for (const [f, c, span, plane, bar] of [
    ['N', 34.6, 9.8, 5, 2.9],
    ['E', east, width, 67, 2.65],
  ]) {
    const n = f === 'N';
    const strip = (s, w, t, depth, y, h, mat) => faceBox(f, c + s, w, t, depth, y, h, mat, plane);
    for (const s of [-span * 0.5, -span * 0.25, 0, span * 0.25, span * 0.5]) {
      strip(s, 0.044, 0.206, 0.033, 0.025, bar - 0.02, 0xb49d7c);
      strip(s, 0.118, 0.192, 0.086, 0.013, 0.17, steel);
    }
    for (const y of [bar - 0.14, bar + (n ? 0.555 : 0.5)]) {
      strip(0, span + 0.04, 0.208, 0.067, y, 0.044, brass);
      strip(0, span, 0.23, 0.029, y - 0.031, 0.026, lamp(0xfadaba));
    }
    for (const side of [-1, 1]) {
      const s = side * (span * 0.39);
      strip(s, span * 0.192, 0.148, 0.1, 0.064, 0.125, steel);
      strip(s, span * 0.194, 0.188, 0.082, 0.957, 0.029, brass);
      strip(s, span * 0.194, 0.188, 0.081, 1.031, 0.026, brass);
      strip(s, 0.582, 0.189, 0.036, 1.31, 0.086, brass);
      strip(side * (span * 0.492), 0.184, 0.252, 0.182, 0.026, bar, 0x61534a);
      strip(side * (span * 0.492), 0.058, 0.378, 0.076, 0.18, bar - 0.33, lamp(0xffe7bd));
    }
    if (!n) {
      strip(0, span + 0.3, 0.128, 0.28, 3.46, 1.52, steel);
      strip(0, span + 0.36, 0.34, 0.25, 4.83, 0.148, brass);
      strip(0, span, 0.39, 0.073, 3.53, 0.055, lamp(0xffdfb2));
      sign('2 GATE', 67.45, east, 4.208, 'E', 2.52, 0.57, { bg: null, fg: '#fff3d8', pxPerM: 184, bold: false });
      continue;
    }
    // The two hinged doors remain open. The rails follow the original glass leaves.
    for (const u of [32, 37.2]) {
      for (const v of [4.99, 6.18]) box(u, v, 0.076, 0.064, 0.066, 2.77, steel, neutral);
      for (const y of [0.072, 0.952, 2.752]) box(u, 5.54, 0.062, 1.31, y, 0.054, brass, neutral);
      for (const side of [-1, 1]) {
        box(u + 0.082 * side, 5.94, 0.034, 0.044, 0.897, 0.77, brass, neutral);
        for (const y of [0.906, 1.638]) box(u + 0.04 * side, 5.94, 0.09, 0.039, y, 0.029, steel, neutral);
      }
    }
    // The revolving drum has a central pivot and a rim, with no new obstacles.
    const [cx, cz] = P(c, 5.5);
    K.cyl({ x: cx, z: cz, y: 0.02, h: 2.77, r: 0.053, seg: 10, mat: brass, solid: false });
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 * pi) / 3,
        u = c + 0.91 * Math.cos(a),
        v = 5.5 + 0.91 * Math.sin(a);
      box(u, v, 0.044, 0.052, 0.078, 2.68, 0x846e49, neutral);
      for (const y of [0.116, 0.982, 2.72]) pane(K, brass, [c, 5.5], [u, v], y, y + 0.049);
    }
    for (let i = 0; i < 24; i++) {
      const a = (i * pi) / 12,
        b = ((i + 1) * pi) / 12;
      const p = (t) => [c + 1.02 * Math.cos(t), 5.5 + 1.02 * Math.sin(t)];
      pane(K, lamp(0xffdfa3), p(a), p(b), 2.785, 2.815);
      if (Math.abs(Math.sin((a + b) / 2)) < 0.72) {
        pane(K, brass, p(a), p(b), 0.06, 0.14);
        pane(K, brass, p(a), p(b), 1.023, 1.064);
      }
    }
    hq(29.82, 0.18, 39.38, 4.79, 0.035, { tex: 'ssg_paving', color: 0x978e89 });
    for (const u of [30, 32, 37.2, 39.2]) hq(u - 0.034, 0.28, u + 0.034, 4.795, 0.045, brass);
    for (const v of [0.26, 4.636, 4.727]) hq(29.91, v - 0.03, 39.28, v + 0.03, 0.048, brass);
    // Bronze folds return from the pavement to the top of the gate.
    for (const [u, side] of [
      [29.7, 1],
      [39.5, -1],
    ]) {
      const facing = side > 0 ? 'E' : 'W';
      for (let i = 0; i < 5; i++) {
        const v = 0.505 + i * 0.967;
        faceBox(facing, v, 0.954, 0.136, 0.057, 0.064, 5.61, 0x644e3e, u);
        faceQuad(0xb69877, facing, v, 0.26, 0.898, 5.18, 0.171, u);
        faceQuad(0x574939, facing, v, 0.31, 0.849, 5.08, 0.184, u);
        faceQuad(lamp(0xffe0b1), facing, v, 0.45, 0.037, 4.86, 0.213, u);
      }
      for (const y of [0.113, 5.438]) faceBox(facing, 2.42, 4.81, 0.213, 0.147, y, 0.174, steel, u);
    }
    for (const u of [30.4, 32.51, 34.61, 36.72, 38.81]) lightPanel(u, 2.4, 5.612, 0.051, 4.82, 0xffdeb2);
    for (const v of [0.24, 1.52, 2.83, 4.13, 4.78]) box(c, v, 9.417, 0.051, 5.636, 0.065, brass, neutral);
    hq(29.85, 0.07, 39.35, 4.91, 5.722, 0x8c745b, false);
    faceBox('N', c, 9.81, 0.16, 0.255, 4.13, 1.436, 0x453f36);
    faceBox('N', c, 9.91, 0.189, 0.29, 5.431, 0.083, brass);
    for (const side of [-1, 1]) {
      faceQuad(0xbfa57d, 'N', c + side * 3.1, 4.793, 2.874, 0.041, 0.331);
      for (let j = 0; j < 8; j++)
        faceBox('N', c + side * (1.925 + j * 0.326), 0.034, 0.345, 0.052, 4.601, 0.42, 0x91764e);
    }
    sign('1 GATE', c, -0.329, 4.804, 'N', 2.511, 0.562, { fg: '#ffeaca', bg: null, pxPerM: 160, bold: false });
    for (const [a, b] of [
      [23.29, 29.69],
      [39.51, 43.72],
    ]) {
      const center = (a + b) / 2,
        w = b - a;
      faceQuad({ tex: reflect, color: 0x99a3b1 }, 'N', center, 0.24, w, 5.313, 0.239);
      for (const y of [0.127, 2.45, 3.121, 5.46]) faceBox('N', center, w + 0.056, 0.295, 0.13, y, 0.116, steel);
      for (let i = 0; i <= 3; i++) faceBox('N', a + (w * i) / 3, 0.083, 0.306, 0.162, 0.15, 5.367, steel);
    }
    faceBox('N', 33.5, 20.52, 0.388, 0.184, 5.565, 0.094, brass);
    faceQuad(lamp(0xffdfb1), 'N', 33.5, 5.51, 20.47, 0.059, 0.482);
  }
}

// A single stationary group of steel balls. Their silhouettes sit above the old
// planter collision, clear of the public pavement. The reflected strips represent
// the road, the canopy and the glazed walls on the opposite side of the road.
function silver(K, centres, ground, day) {
  const T = K.THREE,
    material = new T.MeshPhongMaterial({ color: 0x4d473d, shininess: 61, specular: 0xc6b59c });
  material.defines = { BANPO_RIGID: 1 };
  material.onBeforeCompile = (shader) => {
    shader.uniforms.frontDay = day;
    shader.fragmentShader =
      'uniform float frontDay;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        vec3 r=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
        float horizon=smoothstep(-.05,.09,r.y);
        float road=1.-smoothstep(.0,.18,abs(r.y+.03));
        float block=step(.23,fract(12.*r.x+3.*r.z));
        vec3 bright=mix(vec3(.088,.064,.047),vec3(.305,.388,.478),horizon)*(1.-.7*road);
        bright+=.21*vec3(1.,.93,.68)*block*(1.-smoothstep(.0,.14,abs(r.y-.19)));
        vec3 dark=vec3(.032,.032,.042)+block*vec3(.62,.35,.14)*(1.-smoothstep(.0,.07,abs(r.y-.09)));
        outgoingLight+=mix(dark,bright,frontDay);
        #include <opaque_fragment>
      `,
      );
  };
  material.customProgramCacheKey = () => 'north-gate-steel';
  const mesh = new T.InstancedMesh(new T.SphereGeometry(0.519, 16, 10), material, centres.length);
  mesh.name = '강남점 정문 · 화단 위 금속 구';
  const matrix = new T.Matrix4();
  centres.forEach(([u, v], i) => {
    const [x, z] = P(u, v);
    mesh.setMatrixAt(i, matrix.makeTranslation(x, 1.116 + ground(x, z), z));
  });
  mesh.computeBoundingSphere();
  K.addMesh(mesh, { stationaryInstances: true });
}

// Repeated woven panels seen above the forecourt. Original print with stitched
// edges. Omit the date and campaign wording that change between photographs.
function textile(g, w, h) {
  g.fillStyle = linear(g, 0, 0, w, 0, [
    [0, '#6b1a26'],
    [0.09, '#9f2331'],
    [0.38, '#b5323a'],
    [0.72, '#8d1727'],
    [0.9, '#b23337'],
    [1, '#711221'],
  ]);
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) {
    g.strokeStyle = i % 3 ? '#fedbb3bd' : '#dbc49eb8';
    g.lineWidth = i % 2 ? 1 : 1.8;
    const x = 51 + Math.sin(i * 2.72) * 40,
      y = i * 21,
      r = 10 + 21 * Math.abs(Math.sin(i * 0.723));
    g.beginPath();
    g.arc(x, y, r, 0, 2 * pi);
    g.stroke();
    if (i % 3 === 1) {
      g.fillStyle = '#f3dda3bf';
      g.beginPath();
      g.arc(x, y, 3.4, 0, 2 * pi);
      g.fill();
    }
  }
  g.fillStyle = '#f7cbaca0';
  for (const x of [3, w - 4]) g.fillRect(x, 3, 1.8, h - 6);
  for (const y of [7, h - 9, 26, h - 28]) g.fillRect(3, y, w - 6, 1.6);
}

function lightPool(K, day) {
  const key = 'ssg_entry_glow';
  K.texture(
    key,
    128,
    128,
    (g, w, h) => {
      const grd = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      grd.addColorStop(0, '#ffcb8c85');
      grd.addColorStop(0.53, '#ffbf6f3b');
      grd.addColorStop(1, '#ffe4be00');
      g.fillStyle = grd;
      g.fillRect(0, 0, w, h);
    },
    [1, 1],
    { transparent: true },
  );
  const mat = new K.THREE.MeshBasicMaterial({
    map: K.T.surface(key).tex,
    transparent: true,
    blending: K.THREE.AdditiveBlending,
    depthWrite: false,
    opacity: 0.29,
  });
  K.material(key, mat);
  K.onSolarAltitude?.(() => {
    mat.opacity = 0.731 * (1 - day.value);
  });
  return (u, v, w, d, y = 0.045) => {
    const edges = [
      [u - w / 2, v - d / 2],
      [u + w / 2, v - d / 2],
      [u + w / 2, v + d / 2],
      [u - w / 2, v + d / 2],
    ];
    K.quad(
      key,
      edges.map((point) => {
        const [x, z] = P(...point);
        return [x, y, z];
      }),
      [0, 1, 0],
    );
  };
}

// Existing solid bases on the west and either side of the passage remain untouched.
// The east extension is a low sill in the window reveal, away from the footpath.
export function forecourt(K, { box, hq, rect, ground, angle }) {
  const day = { value: 1 };
  K.onSolarAltitude?.((h) => {
    day.value = K.THREE.MathUtils.smoothstep(h, -7, 8);
  });
  const glow = lightPool(K, day);
  const cloth = canvasMaterial(K, 'ssg_gate_flags', textile, 128, 512, 0.197);
  cloth.side = K.THREE.DoubleSide;
  const bases = [];
  for (const side of [-1, 1]) {
    const midpoint = 33.5 + side * 25,
      v = -0.932;
    if (side > 0) box(midpoint, v, 17, 1.368, 0.018, 0.59, 'ssg_granite', neutral);
    box(midpoint, v, 17.12, 1.44, 0.053, 0.532, 0x332f2d, neutral);
    box(midpoint, v, 17.19, 1.472, 0.566, 0.056, 0x89725b, neutral);
    box(midpoint, v, 16.98, 1.312, 0.621, 0.168, 0x405138, neutral);
    for (let i = 0; i < 4; i++) {
      const u = 33.5 + side * (17.64 + 3.21 * i),
        y = 8.43 + 1.093 * i;
      const post = 0x29262a;
      box(u, v - 0.26, 0.106, 0.114, 0.61, y - 0.1, post, neutral);
      box(u, v - 0.26, 0.23, 0.215, 0.611, 0.788, 0x493d32, neutral);
      for (const h of [3.27, y]) box(u - side * 0.651, v - 0.26, 1.361, 0.078, h, 0.083, post, neutral);
      const panel = (t, p) => {
        const offset = 0.111 * Math.sin(t * 2 * pi + 0.6 * i) * p;
        const [x, z] = P(u - side * (0.113 + 1.14 * p), v - 0.26 + offset);
        return [x, 3.371 + (y - 3.45) * t, z];
      };
      for (let j = 0; j < 7; j++) {
        const a = j / 7,
          b = (j + 1) / 7;
        K.quad(
          'ssg_gate_flags',
          [panel(a, 0), panel(a, 1), panel(b, 1), panel(b, 0)],
          [-Math.sin(angle), 0, -Math.cos(angle)],
          [
            [0, a],
            [1, a],
            [1, b],
            [0, b],
          ],
        );
      }
      if (i < 3) bases.push([u + side * 1.193, v - 0.02]);
    }
    glow(midpoint, -1.48, 16, 4.3);
    glow(33.5 + side * 11.5, -1.1, 3.8, 4.2);
  }
  silver(K, bases, ground, day);
  for (const u of [23, 26.5, 40.5, 44]) {
    const rand = K.rand(Math.round(u * 106));
    box(u, -1.5, 1.617, 1.62, 0.073, 0.411, 0x3d332c, neutral);
    box(u, -1.5, 1.663, 1.668, 0.506, 0.073, 0x866b4c, neutral);
    box(u, -1.5, 1.44, 1.43, 0.589, 0.1, 0x4e5841, neutral);
    // Foliage layers overlap to give a broken, naturally tapered silhouette.
    const hh = u === 26.5 || u === 40.5 ? 3.61 : 2.56;
    for (let j = 0; j < 8; j++) {
      const r = 0.714 * (1 - j * 0.101),
        y = 0.61 + j * hh * 0.112;
      const n = 11;
      const pt = (i, rise) => {
        const a = (2 * pi * i) / n + j * 0.272,
          dr = r * (0.875 + 0.13 * Math.sin(23.31 * i + j)) * (rise ? (j === 7 ? 0.04 : 0.55) : 1);
        const [x, z] = P(u + Math.cos(a) * dr, -1.5 + Math.sin(a) * dr);
        return [x, y + (rise ? hh * 0.208 : 0.09 * Math.sin(i * 14 + j)), z];
      };
      for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) * 2 * pi) / n + j * 0.272 - angle;
        K.quad(
          [0x2b4533, 0x38553b, 0x3e613d, 0x365336][Math.floor(4 * rand())],
          [pt(i, 0), pt(i + 1, 0), pt(i + 1, 1), pt(i, 1)],
          [Math.cos(a), 0.25, Math.sin(a)],
        );
      }
    }
    glow(u, -1.87, 2.75, 3.357);
  }
  for (let i = 0; i < 11; i++) {
    const u = 32.1 + 0.477 * i;
    hq(u, -2.1, u + 0.28, -0.62, 0.036, i % 2 ? 0x98896c : 0xb29e7a);
  }
  // Paving bands terminate at the original kerb. Keep the traffic lane clear.
  for (const v of [-2.541, -6.51]) hq(0.1, v - 0.088, 66.89, v + 0.088, 0.029, 0xcabaa1);
  for (let i = 0; i < 12; i++) {
    const u = 0.59 + i * 5.99;
    hq(u - 0.084, -7.29, u + 0.084, -0.01, 0.031, 0xbeb3a0);
  }
  for (const u of [33.82, 35.38]) hq(u - 0.11, -7.282, u + 0.11, -0.011, 0.036, 0xccb77a);
  hq(29.864, -0.33, 39.364, -0.115, 0.038, 0x4c4742);
  for (let i = 0; i < 66; i++) {
    const u = 29.91 + i * 0.144;
    hq(u, -0.317, u + 0.068, -0.121, 0.042, 0x88837f);
  }
  for (const u of [30.61, 34.6, 38.59]) glow(u, -0.25, 6.16, 9.7, 0.058);
  for (const u of [30.46, 34.6, 38.74]) glow(u, 3.85, 3.92, 4.56, 0.061);
  // Close-range details remain in one compact lazy group.
  K.detail(
    { poly: rect(0, -4, 67, 0), name: '강남점 정문 · 화단과 바닥 조명', floor: '1F', y0: 0, y1: 5.9, visualOnly: true },
    () => {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 14; i++) {
          const u = 33.5 + side * (17.265 + 1.155 * i);
          box(u, -1.69, 0.087, 0.051, 0.161, 0.421, 0x524332, neutral);
          box(u, -1.74, 0.038, 0.059, 0.231, 0.235, lamp(0xffdfa3), neutral);
        }
      }
      for (const u of [23, 26.5, 40.5, 44]) {
        const point = P(u, -1.5);
        K.cyl({ x: point[0], z: point[1], h: 0.08, y: 0.57, r: 0.567, mat: 0x45362a, seg: 12, solid: false });
        for (let j = 0; j < 16; j++) {
          const a = j * 2.191,
            h = 0.891 + j * 0.116,
            r = 0.66 - (h - 0.891) * 0.17;
          box(u + Math.cos(a) * r, -1.5 + Math.sin(a) * r, 0.043, 0.041, h, 0.042, lamp(0xffdfac), neutral);
        }
      }
    },
  );
}

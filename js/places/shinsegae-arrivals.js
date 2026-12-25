// Architectural fit-out of the parking deck and winter garden connection.
// These finishes use the surveyed module's existing geometry and do not add
// walk surfaces, cutouts, walls, new entrances or elevator stops.
import { departmentPoint as P } from './shinsegae-b1-plan.js';

const steel = 0x504a44,
  bronze = 0xa58963,
  ink = 0x33332f;
const on = (color) => ({ tex: 'emit', color });
const lite = on(0xfff5e2);
const soft = { solid: false };

export function garageFloor(K) {
  const key = 'ssg_deck_epoxy';
  K.texture(
    key,
    512,
    512,
    (g, w, h) => {
      const rand = K.rand(80912);
      g.fillStyle = '#aaa9a4';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 8000; i++) {
        const size = rand() * 2 + 0.38;
        g.fillStyle = i % 2 ? '#28303532' : '#fff6e935';
        g.fillRect(rand() * w, rand() * h, size, size * 0.76);
      }
      for (let i = 0; i < 31; i++) {
        const x = (i * 127) % 512,
          y = (i * 219) % 512;
        g.beginPath();
        g.moveTo(x, y);
        g.bezierCurveTo(x + 7, y + 1, x + 23, y - 4, x + 59, y - 2);
        g.strokeStyle = '#35373a0d';
        g.lineWidth = i % 5 ? 1.7 : 4;
        g.stroke();
      }
      g.fillStyle = '#453e3852';
      g.fillRect(0, 0, w, 1.9);
      g.fillRect(0, 0, 1.9, h);
      g.fillStyle = '#e0ded96b';
      g.fillRect(0, 2, w, 0.9);
      g.fillRect(2, 0, 0.9, h);
    },
    [6.3, 6.3],
    { lazy: true },
  );
  return { tex: key, gloss: 0.2 };
}

function columnMarkers(K, columns, rows, y) {
  const atlas = 'ssg_deck_numbers';
  // The photographed adjacent garage uses paired letter and number panels.
  // A–D refer to the four existing in-game sectors, not physical stall IDs.
  const zone = (u, v) => (v < 31.5 ? (u < 33.5 ? 0 : 1) : u < 33.5 ? 2 : 3);
  const nx = 4,
    ny = 6;
  K.texture(atlas, 512, 1024, (g, w, h) => {
    const dx = w / nx,
      dy = h / ny;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++) {
        const x = i * dx,
          z = j * dy;
        g.fillStyle = ['#675b50', '#4f605c', '#6f5c51', '#595656'][i];
        g.fillRect(x, z, dx, dy);
        g.fillStyle = '#f8f3ed';
        g.font = '600 61px Arial,sans-serif';
        g.fillText('ABCD'[i], x + dx * 0.5, z + dy * 0.29);
        g.fillRect(x + 15, z + dy * 0.493, dx - 30, 1.5);
        g.font = '500 32px Arial,sans-serif';
        g.fillText('0' + (j + 1), x + dx * 0.5, z + dy * 0.654);
        g.font = '500 14px Arial,sans-serif';
        g.fillText('B2', x + dx * 0.5, z + dy * 0.86);
      }
  });
  for (const u of columns)
    for (const [index, v] of rows.entries()) {
      const i = zone(u, v),
        x0 = i / nx + 0.003,
        x1 = (i + 1) / nx - 0.003,
        z0 = 1 - (index + 1) / ny + 0.003,
        z1 = 1 - index / ny - 0.003;
      const p = [
        [-0.475, -0.475],
        [0.475, -0.475],
        [0.475, 0.475],
        [-0.475, 0.475],
      ].map(([a, b]) => P(u + a, v + b));
      for (let j = 0; j < 4; j++) {
        const [x, z] = p[j],
          [X, Z] = p[(j + 1) % 4],
          d = Math.hypot(X - x, Z - z);
        K.quad(
          atlas,
          [
            [x, y + 1.276, z],
            [X, y + 1.276, Z],
            [X, y + 2.569, Z],
            [x, y + 2.569, z],
          ],
          [(Z - z) / d, 0, (x - X) / d],
          [
            [x1, z0],
            [x0, z0],
            [x0, z1],
            [x1, z1],
          ],
        );
      }
    }
}

export function garage(K, { y, H, box, hq, sign, lightPanel, columns, rows, stops, angle }) {
  const B = (u, v, w, d, height, tall, mat) => box(u, v, w, d, y + height, tall, mat, soft);
  const line = (a, b, c, d, mat, height = 0.029) => hq(a, b, c, d, y + height, mat);
  const S = (txt, u, v, height, f, w, h, bg = '#433f38', fg = '#f7f3ea') =>
    sign(txt, u, v, y + height, f, w, h, { bg, fg, pxPerM: 134, bold: false });
  columnMarkers(K, columns, rows, y);
  const beam = { tex: 'concrete', color: 0xb2afa7 };
  // Stall bumpers and lane arrows. The central painted route used to run
  // across the plant wall and directly through the middle lift.
  for (const [u, v] of stops) {
    B(u, v, 1.167, 0.129, 0.008, 0.117, ink);
    for (const dx of [-0.36, 0.36]) B(u + dx, v, 0.142, 0.139, 0.037, 0.091, 0xcd9e36);
  }
  for (const v of [9.5, 29, 49.5, 69.5]) {
    const near = v < 49;
    for (const side of [-1, 1]) {
      const u = 33.5 + side * 13.61;
      const [x, z] = P(u, v),
        rotY = angle + (side > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
      const arrow = near ? (side > 0 ? '←  백화점 입구' : '백화점 입구  →') : '↑  백화점 입구';
      K.floorText(arrow, { x, y: y + 0.029, z, w: 3.16, h: 1.05, rotY, fg: '#f2f0e8', bg: '#57615b', pxPerM: 104 });
    }
  }
  for (const v of [9.75, 28.747, 49.294, 69.725]) {
    for (const u of [4.16, 13.971, 28.493, 39.195, 52.162, 64.57])
      line(u - 0.771, v - 0.044, u + 0.771, v + 0.044, 0xe0dccb);
  }
  for (const u of [1.005, 65.986])
    for (const [a, b] of [
      [0.98, 50.68],
      [58.27, 83.48],
    ]) {
      B(u, (a + b) / 2, 0.229, b - a, 0.109, 0.132, steel);
      B(u, (a + b) / 2, 0.213, b - a, 0.269, 0.042, 0xd8ae45);
    }
  // Dry services and sprinkler lines are kept below the concrete beam soffits.
  // Short end caps read as elbows from the lift landing.
  const cable = { tex: 'metal', color: 0x7c7e7d },
    pipe = 0x924537;
  for (const u of [7.138, 23.06, 43.94, 57.7]) {
    B(u, 0.5 * 84.7, 0.317, 83.9, H - 0.374, 0.37, beam);
    B(u - 0.495, 42.1, 0.092, 83.53, H - 0.818, 0.113, pipe);
    B(u, 42.1, 0.569, 83.62, H - 0.856, 0.287, cable);
    B(u + 0.464, 42.1, 0.148, 83.57, H - 0.718, 0.175, 0x5b6260);
    for (let k = 0; k < 13; k++) {
      const v = 1.2 + k * 6.7;
      B(u, v, 1.46, 0.063, H - 0.943, 0.074, steel);
      for (const s of [-0.594, 0.649]) B(u + s, v, 0.058, 0.058, H - 0.903, 0.853, steel);
    }
  }
  for (const v of [8.79, 22.15, 30.52, 48.58, 60.081, 73.443]) {
    const z = v - 0.62;
    B(33.5, z, 65, 0.172, H - 1.109, 0.161, 0x757575);
    B(33.5, z - 0.25, 65, 0.078, H - 1.078, 0.109, pipe);
    for (let u = 3.4; u < 66; u += 9.32) {
      B(u, v, 0.04, 0.053, H - 1.352, 1.292, steel);
      B(u, v, 2.65, 0.227, H - 1.422, 0.11, 0x797872);
      lightPanel(u, v, y + H - 1.428, 2.512, 0.144, 0xeeeeda);
      B(u, v - 0.075, 2.52, 0.029, H - 1.445, 0.039, on(0xfbf7eb));
    }
  }
  // Existing plant room, with a flush louvered service leaf, skirting and riser.
  for (const [v, s, f] of [
    [47, 1, 'S'],
    [35, -1, 'N'],
  ]) {
    B(33.5, v + s * 0.032, 11.78, 0.068, 0.018, 0.132, steel);
    B(33.5, v + s * 0.049, 11.767, 0.086, 2.681, 0.419, 0x56564f);
    B(33.5, v + s * 0.085, 11.786, 0.067, 3.104, 0.059, bronze);
    B(33.5, v + s * 0.057, 2.135, 0.081, 0.138, 2.42, 0x545755);
    for (const offset of [-0.49, 0.49]) {
      const u = 33.5 + offset;
      B(u, v + s * 0.115, 0.94, 0.051, 0.16, 2.284, 0x868984);
      B(u, v + s * 0.153, 0.71, 0.048, 0.324, 0.704, 0x404540);
      for (let i = 0; i < 9; i++) B(u, v + s * 0.19, 0.696, 0.057, 0.354 + 0.072 * i, 0.026, 0x76776d);
      B(33.5 + offset * 0.27, v + s * 0.192, 0.037, 0.051, 1.19, 0.213, steel);
    }
    S(['기계실', '관계자 외 출입금지'], 33.5, v + s * 0.216, 1.883, f, 1.32, 0.395, '#e2dfd8', '#2d2e2b');
    for (const [u, label] of [
      [29.82, 'A · C'],
      [37.21, 'B · D'],
    ]) {
      const left = (f === 'N') === u > 33;
      S(left ? '←   ' + label : label + '   →', u, v + s * 0.156, 2.894, f, 2.36, 0.364, '#56564f');
      B(u, v + s * 0.078, 1.686, 0.086, 0.608, 1.539, 0x67706c);
      B(u, v + s * 0.138, 1.607, 0.037, 0.646, 1.458, 0x313633);
      for (let i = 0; i < 13; i++) B(u, v + s * 0.179, 1.613, 0.067, 0.673 + i * 0.109, 0.043, 0x646965);
    }
    for (const u of [28.03, 38.97]) B(u, v + s * 0.133, 0.106, 0.158, 0.01, H - 0.291, pipe);
  }
  // White-tiled customer lift hall. Cladding stays outside each 1.2 m opening.
  // The original lift buttons, hardware, signs and arrival positions remain visible.
  line(28.297, 58.561, 38.71, 64.885, { tex: 'tile', color: 0xe7e2d8, gloss: 0.45 });
  for (const u of [28.251, 38.746]) line(u, 58.541, u + 0.07, 64.813, bronze, 0.035);
  for (const [i, u] of [30.5, 33.5, 36.5].entries()) {
    for (const s of [-1, 1]) {
      B(u + s * 0.958, 64.798, 0.416, 0.036, 0.041, 2.337, 0xf3efe7);
      B(u + s * 0.712, 64.762, 0.043, 0.042, 0.02, 2.323, 0x735d4e);
      B(u + s * 1.059, 64.773, 0.052, 0.057, 0.084, 2.324, 0xa58f73);
      B(u + s * 0.814, 64.161, 0.193, 0.32, 0.016, 0.053, 0xc9b584);
    }
    // Warm enclosure inside the open car, with brushed sill and handrails.
    B(u, 66.968, 2.138, 0.054, 0.036, 2.712, 0x805c47);
    B(u, 66.89, 1.829, 0.057, 0.663, 1.598, 0x55483a);
    B(u, 66.848, 1.683, 0.073, 0.715, 1.488, { tex: 'metal', color: 0x979e98 });
    B(u, 66.772, 1.944, 0.065, 0.902, 0.058, bronze);
    for (const side of [-1, 1]) {
      B(u + side * 1.02, 65.923, 0.056, 1.709, 0.04, 2.647, 0x988879);
      B(u + side * 0.962, 66, 0.051, 1.618, 0.911, 0.059, bronze);
      B(u + side * 0.91, 66.864, 0.047, 0.067, 0.106, 2.579, lite);
    }
    B(u, 66, 2.183, 2.011, 2.511, 0.09, 0xbeb8a8);
    lightPanel(u, 66, y + 2.502, 1.61, 1.39);
    B(u, 64.808, 1.248, 0.169, 0.012, 0.022, bronze);
    B(u, 64.755, 2.281, 0.049, 2.378, 0.64, 0xf2ecdf);
    B(u, 64.714, 0.564, 0.041, 2.412, 0.213, 0x211f1d);
    S('B2', u, 64.656, 2.515, 'N', 0.42, 0.162, '#211f1d', '#ffc673');
    B(u, 64.746, 2.226, 0.105, 2.74, 0.152, bronze);
    B(u, 64.671, 2.136, 0.051, 2.794, 0.041, lite);
    S(String(i + 1) + '호기', u + 0.997, 64.735, 2.055, 'N', 0.342, 0.16, '#e9e5dc', '#483c35');
    for (const v of [59.815, 61.781, 63.793]) lightPanel(u, v, y + 3.008, 0.41, 0.41);
  }
  B(33.5, 61.757, 10.584, 6.376, 3.032, 0.198, 0xe9e6dc);
  for (const u of [28.46, 31.78, 35.21, 38.55]) B(u, 61.768, 0.046, 6.272, 3.006, 0.035, 0x9c9280);
  B(33.5, 58.297, 10.614, 0.214, 2.49, 0.641, 0x494239);
  B(33.5, 58.217, 10.71, 0.351, 3.126, 0.077, bronze);
  B(33.5, 58.139, 10.357, 0.075, 2.485, 0.047, lite);
  S('B2', 29.377, 58.106, 2.834, 'N', 1.061, 0.458);
  S('엘리베이터   ·   백화점 입구', 33.5, 58.105, 2.834, 'N', 3.91, 0.4);
  S('고객 전용', 37.449, 58.105, 2.834, 'N', 1.229, 0.295);
  S('신세계백화점 강남점   ·   B2 주차장', 33.5, 58.449, 2.834, 'S', 5.167, 0.425);
  // Access to the existing short vehicle bay. The rolling shutter is fixed at its
  // original closed end. There is no through road behind it in this model.
  B(73.838, 54.5, 0.108, 6.197, 0.056, 2.619, 0x494c4a);
  for (let j = 0; j < 23; j++) B(73.747, 54.5, 0.104, 6.138, 0.109 + j * 0.111, 0.081, 0x808683);
  for (const v of [51.41, 57.59]) {
    B(66.677, v, 0.36, 0.314, 0.021, 2.71, ink);
    for (let j = 0; j < 4; j++) B(66.661, v, 0.409, 0.349, 0.303 + j * 0.511, 0.216, 0xe0b95d);
  }
  B(66.683, 54.5, 0.27, 6.735, 2.743, 0.469, 0x454842);
  S('차량 통로', 66.48, 54.5, 2.99, 'W', 2.79, 0.389, '#454842');
  S('차량 통로', 73.613, 54.5, 1.546, 'W', 1.628, 0.29, '#33332f');
  for (const side of [-1, 1]) {
    B(66.778, 54.5 + side * 6.3, 0.079, 5.6, 1.132, 0.277, 0x56605c);
    B(66.642, 54.5 + side * 3.311, 0.153, 0.4, 1.443, 0.699, 0x453f34);
    B(66.493, 54.5 + side * 3.311, 0.157, 0.316, 1.797, 0.237, on(0xe59b48));
  }
  B(66.591, 54.5, 0.312, 6.48, 2.692, 0.059, lite);
  for (const u of [62.7, 64.78]) line(u, 51.902, u + 0.183, 56.98, 0xefdfb8);
  // A narrow pedestrian crossing to the open customer lobby avoids parked rows.
  for (let j = 0; j < 11; j++) line(31.629, 50.28 + j * 0.717, 35.362, 50.59 + j * 0.717, 0xe8e5d7);
  for (const u of [31.427, 35.547]) line(u, 50.216, u + 0.105, 58.488, 0xe9c160);
}

// Brass-edged iron viewing rails and opal lanterns in the south mezzanine.
// The scrollwork and exact spacing are fitted to the existing 3.5 m glazed bays.
export function mezzanine(K, { y, box, hq, faceBox, arches }) {
  const B = (u, v, w, d, base, h, mat) => box(u, v, w, d, y + base, h, mat, soft);
  const black = 0x3e362c;
  for (const [index, u] of arches.entries()) {
    const v = 68.071;
    for (const [h, w, mat] of [
      [0.284, 0.062, black],
      [0.846, 0.036, bronze],
      [0.929, 0.065, black],
      [0.994, 0.047, bronze],
    ]) {
      B(u, v, 3.43, 0.076, h, w, mat);
    }
    for (let i = 0; i < 13; i++) {
      const x = u - 1.605 + i * 0.2675;
      B(x, v, 0.035, 0.037, 0.287, 0.634, black);
      if (i % 3 === 0) B(x, v, 0.061, 0.059, 0.348, 0.262, bronze);
    }
    // Keep the existing clear bridge, escalator head and 2.20 m headroom.
    if (index > 0 && index < 7) {
      const x = u + 0.087,
        z = 70.793,
        [tx, tz] = P(x, z);
      const drum = (r, h, d, mat, seg = 10) => K.cyl({ x: tx, z: tz, y: y + h, r, h: d, mat, seg, solid: false });
      drum(0.159, 2.772, 0.047, black);
      drum(0.022, 2.601, 0.188, black, 6);
      drum(0.146, 2.298, 0.286, on(0xffedc6));
      drum(0.17, 2.58, 0.046, black);
      drum(0.168, 2.254, 0.046, black);
      drum(0.074, 2.218, 0.048, bronze);
      for (let i = 0; i < 4; i++)
        B(
          x + Math.cos((i * Math.PI) / 2) * 0.155,
          z + Math.sin((i * Math.PI) / 2) * 0.155,
          0.021,
          0.021,
          2.274,
          0.317,
          black,
        );
    }
  }
  // Ceiling reveals and flush stone inlays stop before the two escalator cuts.
  for (const v of [70.598, 73.19]) {
    B(37.1, v, 39.2, 0.069, 2.807, 0.041, 0x8f7967);
    B(37.1, v + 0.053, 39.2, 0.043, 2.802, 0.038, on(0xffebc6));
    hq(17.5, v, 56.7, v + 0.028, y + 0.035, 0xa58a6a);
  }
  for (const u of [34.45, 40.95]) {
    B(u, 83.794, 0.096, 0.11, 0.026, 2.61, bronze);
    B(u, 83.727, 0.044, 0.024, 0.147, 2.365, lite);
  }
  // Finish the narrow, fully glazed returns without changing the bridge opening.
  for (const u of [35.024, 40.37]) {
    B(u, 83.849, 1.024, 0.061, 0.057, 0.08, black);
    B(u, 83.851, 1.024, 0.047, 0.928, 0.034, bronze);
    B(u, 83.848, 1.024, 0.047, 0.981, 0.034, bronze);
  }
  faceBox('N', 37.7, 6.509, 0.178, 0.093, y + 2.593, 0.043, lite, 83.95);
}

export function viewingSeat({ u, box, y }) {
  // 44 cm sitting surface matches the rig's seated hip datum.
  const oak = { tex: 'wood', color: 0xae7853 };
  const B = (x, v, w, d, base, h, mat) => box(u + x, v, w, d, y + base, h, mat, soft);
  for (let j = 0; j < 4; j++) B(0, 68.449 + 0.136 * j, 2.128, 0.127, 0.384, 0.056, oak);
  for (const sign of [-1, 1]) {
    B(sign * 0.884, 68.37, 0.047, 0.068, 0.022, 0.91, steel);
    B(sign * 0.884, 68.854, 0.059, 0.059, 0.022, 0.375, steel);
    B(sign * 0.884, 68.615, 0.078, 0.572, 0.335, 0.056, steel);
    B(sign * 0.884, 68.602, 0.12, 0.63, 0.017, 0.043, ink);
    B(sign * 0.946, 68.857, 0.052, 0.048, 0.39, 0.217, bronze);
    B(sign * 0.946, 68.629, 0.055, 0.521, 0.596, 0.039, bronze);
  }
  for (let j = 0; j < 4; j++) B(0, 68.337 - j * 0.016, 2.115, 0.055, 0.527 + 0.11 * j, 0.097, oak);
}

// Original botanical imagery for the cosmetics media bays and the garden corridor.
// One atlas and one material serve the variations within each floor's detail.
function floralCanvas(g, w, h, garden = false) {
  // The cosmetics screens are backlit navy. The garden hall instead
  // shows botanical prints on light paper behind a softly lit cover.
  const ink = garden
    ? ['#ede2d5', '#f8e9d1', '#e2ead4', '#f1dfd9']
    : ['#112234', '#f7e9d5', '#233933', '#284156'];
  const midtone = garden
    ? ['#d6e0e5', '#eed7bd', '#c6d5c1', '#e6cccd']
    : ['#243e5d', '#ece0c9', '#416553', '#573546'];
  for (let n = 0; n < 4; n++) {
    const light = garden || n === 1;
    g.save();
    g.translate(((n % 2) * w) / 2, (Math.floor(n / 2) * h) / 2);
    g.beginPath();
    g.rect(0, 0, w / 2, h / 2);
    g.clip();
    const tone = g.createLinearGradient(0, 0, 460, 354);
    tone.addColorStop(0, ink[n]);
    tone.addColorStop(0.56, midtone[n]);
    tone.addColorStop(1, ink[n]);
    g.fillStyle = tone;
    g.fillRect(0, 0, 512, 384);
    const palette = [
      ['#adc9cb', '#63a6be', '#4f83ae'],
      ['#b06f47', '#9c5850', '#e4a55e'],
      garden ? ['#527751', '#876e48', '#476d5c'] : ['#a7b68b', '#c7ceb2', '#719883'],
      ['#ea846a', '#d07289', '#be6279'],
    ][n];
    for (let i = 0; i < 6; i++) {
      g.save();
      g.translate((i % 3) * 240 + 30, 392);
      g.rotate((i % 2 ? 1 : -1) * (0.094 + i * 0.097));
      const height = 224 + 96 * Math.sin(i * 7.593 + 1.5 * n);
      g.strokeStyle = '#dab784';
      g.lineWidth = 1.7;
      g.beginPath();
      g.moveTo(0, 0);
      g.quadraticCurveTo(-33, -height * 0.51, 0, -height);
      g.stroke();
      for (let k = 0; k < 8; k++) {
        const t = (k + 0.3) / 9;
        g.save();
        g.translate(-54 * t * (1 - t), -height * t);
        g.rotate(k % 2 ? -0.63 : 0.74);
        g.fillStyle = palette[k % 3];
        g.beginPath();
        g.moveTo(0, 0);
        g.bezierCurveTo(-16, -18, -9, -41, 0, -55);
        g.bezierCurveTo(10, -42, 15, -17, 0, 0);
        g.fill();
        g.restore();
      }
      g.translate(0, -height);
      for (let k = 0; k < 9; k++) {
        g.rotate((2 * Math.PI) / 9);
        g.fillStyle = k % 2 ? '#f2c397' : '#ecd6aa';
        g.beginPath();
        g.ellipse(0, -13, 7, 12, 0, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = '#cf805f';
      g.beginPath();
      g.arc(0, 0, 6, 0, 2 * Math.PI);
      g.fill();
      g.restore();
    }
    // Abstract medallion, with no added name or borrowed advertisement.
    g.lineWidth = 2.3;
    g.strokeStyle = light ? '#775738' : '#efd5a8';
    for (const r of [77, 86]) {
      g.beginPath();
      g.arc(256, 158, r, 0, 2 * Math.PI);
      g.stroke();
    }
    g.fillStyle = ink[n];
    g.globalAlpha = 0.9;
    g.beginPath();
    g.arc(256, 158, 75, 0, 2 * Math.PI);
    g.fill();
    g.globalAlpha = 1;
    g.translate(256, 158);
    for (let j = 0; j < 6; j++) {
      g.rotate(Math.PI / 3);
      g.beginPath();
      g.ellipse(0, -29, 15, 29, 0.24, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  }
}

const hallPosters = new WeakMap();
const gardenPrints = new WeakMap();
export function galleryLights(K, garden = false) {
  const mediaByKit = garden ? gardenPrints : hallPosters;
  if (mediaByKit.has(K)) return mediaByKit.get(K);
  const key = garden ? 'ssg_garden_prints' : 'ssg_atrium_arch_media';
  if (garden) K.texture(key, 768, 576, (g) => {
    g.save();
    g.scale(0.75, 0.75);
    floralCanvas(g, 1024, 768, true);
    g.restore();
  });
  else K.texture(key, 1024, 768, floralCanvas);
  const mat = K.material(
    key + '_lit',
    new K.THREE.MeshBasicMaterial({ map: K.T.surface(key).tex, side: K.THREE.DoubleSide }),
  );
  const draw = (index, points, n) => {
    const x = (index % 2) * 0.5 + 0.002,
      z = Math.floor((index % 4) / 2) * 0.5 + 0.003;
    K.quad(mat, points, n, [
      [x, z],
      [x + 0.496, z],
      [x + 0.496, z + 0.494],
      [x, z + 0.494],
    ]);
  };
  mediaByKit.set(K, draw);
  return draw;
}

export function winterGallery(K, { y, link, box, hq, sign, lightPanel, faceQuad, angle }) {
  const [left, north, right, south] = link;
  const B = (u, v, w, d, base, h, mat) => box(u, v, w, d, y + base, h, mat, soft);
  const cladding = { tex: 'ssg_gallery_panel', color: 0xf7ebd7 },
    oak = { tex: 'wood', color: 0xecd2ad },
    moss = 0x314238;
  const media = galleryLights(K, true);
  // Recessed ceiling and two strips of light leading the eye from dining to the garden.
  hq(left + 0.135, north + 0.06, right - 0.135, south - 0.12, y + 3.148, { tex: 'wood', color: 0xd7ba94 }, false);
  for (const u of [left + 0.29, right - 0.29]) {
    B(u, (south + north) / 2, 0.134, south - north - 0.061, 3.07, 0.089, moss);
    lightPanel(u, (south + north) / 2, y + 3.062, 0.083, south - north - 0.144, 0xffdfaa);
    hq(u - 0.041, north + 0.16, u + 0.041, south - 0.1, y + 0.033, bronze);
  }
  for (let i = 0; i < 19; i++) {
    const v = north + 0.156 + (i * (south - north - 0.327)) / 18;
    B(33.956, v, 5.48, 0.044, 3.042, 0.114, oak);
    if (i % 3 === 0)
      for (const u of [32.076, 35.8]) {
        B(u, v, 0.257, 0.239, 3.005, 0.069, steel);
        lightPanel(u, v, y + 2.997, 0.196, 0.172);
      }
  }
  // Pale stone, timber battens and a botanical frieze. The west-side lift lobby opening
  // spans v=83.10–90.70 and is deliberately left open at floor level.
  for (const [u, side, lo, hi] of [
    [right, -1, north, south],
    [left, 1, north, 83.058],
    [left, 1, 90.732, south],
  ]) {
    const mid = (lo + hi) / 2,
      d = hi - lo;
    B(u + side * 0.119, mid, 0.052, d - 0.057, 0.046, 2.91, cladding);
    for (const h of [0.048, 2.856]) B(u + side * 0.152, mid, 0.085, d - 0.038, h, 0.112, moss);
    for (let i = 0; i < Math.ceil(d / 0.174); i++)
      B(u + side * 0.166, lo + 0.073 + i * 0.174, 0.044, 0.035, 0.152, 2.702, 0xe3c6a3);
  }
  for (let j = 0; j < 4; j++) {
    const v = north + 1.487 + j * 2.808;
    B(right - 0.192, v, 0.051, 2.204, 0.47, 1.821, moss);
    B(right - 0.244, v, 0.055, 2.067, 0.539, 1.688, bronze);
    const p = (x, t) => {
      const [a, b] = P(right - 0.281, v + x);
      return [a, y + t, b];
    };
    media(
      j,
      [p(-0.989, 0.59), p(0.989, 0.59), p(0.989, 2.149), p(-0.989, 2.149)],
      [-Math.cos(angle), 0, Math.sin(angle)],
    );
    B(right - 0.252, v, 0.187, 2.233, 2.45, 0.082, steel);
    lightPanel(right - 0.279, v, y + 2.443, 0.109, 2.061, 0xffe2aa);
  }
  B(left + 0.214, 92.167, 0.102, 2.256, 0.574, 1.72, moss);
  sign(['11F', 'S GARDEN', '옥상정원'], left + 0.287, 92.167, y + 1.48, 'E', 1.794, 1.055, {
    fg: '#f9f0d7',
    bg: '#314238',
    pxPerM: 162,
    bold: false,
  });
  for (const u of [left + 0.119, right - 0.119]) {
    B(u, north + 0.08, 0.166, 0.203, 0.01, 3.076, moss);
    B(u, north - 0.043, 0.101, 0.049, 0.156, 2.795, bronze);
  }
  B(33.95, north, 6.235, 0.227, 2.954, 0.251, moss);
  faceQuad(0xb5986c, 'N', 33.95, y + 3.017, 6.148, 0.044, 0.142, north);
  // Across the side lobby, a high reveal points towards the existing service hall.
  for (const v of [82.69, 89.957]) {
    B(25.379, v, 10.821, 0.102, 2.593, 0.082, moss);
    lightPanel(25.379, v, y + 2.586, 10.74, 0.064, 0xffebc2);
  }
  for (let i = 0; i < 5; i++)
    for (const v of [84.433, 88.156]) {
      const u = 20.109 + 2.449 * i;
      B(u, v, 0.501, 0.337, 2.577, 0.119, steel);
      lightPanel(u, v, y + 2.569, 0.45, 0.297);
    }
}

// Finish only the stops for which a shaft actually exists. A lift can offer
// many more destinations on a menu than it has openings at this position.
export function fitPassengerLift(K, furnish, options) {
  const lift = K.elevator(options);
  const { x, z, w, d, rotY = 0 } = options;
  const cs = Math.cos(rotY),
    sn = Math.sin(rotY);
  const local = (a, b) => [x + a * cs + b * sn, z - a * sn + b * cs];
  for (const { label, y } of options.floors) {
    const full = w >= 1.75;
    furnish(label, () => {
      const B = (u, v, width, depth, height, h, mat) => {
        const [x, z] = local(u, v);
        K.box({ x, z, w: width, d: depth, y: y + height, h, rotY, mat, solid: false });
      };
      const r = w / 2 - 0.114,
        v = d / 2 - 0.121;
      const dark = label === '6F' || label === '8F',
        wood = { tex: 'wood', color: dark ? 0x5d4940 : 0x956d56 };
      const middle = { tex: 'metal', color: dark ? 0x7b7974 : 0xa6aaa5 };
      B(0, -v, r * 2, 0.045, 0.031, 2.434, wood);
      B(0, -v + 0.048, r * 2 - 0.163, 0.04, 0.51, 1.713, steel);
      B(0, -v + 0.081, r * 2 - 0.231, 0.04, 0.55, 1.641, middle);
      B(0, -v + 0.128, r * 2 - 0.128, 0.045, 0.91, 0.059, bronze);
      for (const side of [-1, 1]) {
        B(side * r, 0, 0.046, v * 2, 0.014, 2.452, 0xd0c6b6);
        B(side * (r - 0.064), 0, 0.045, v * 1.81, 0.91, 0.059, bronze);
        B(side * (r - 0.038), -v + 0.1, 0.04, 0.061, 0.077, 2.26, lite);
      }
      B(0, 0, 2 * r, 2 * v, 2.42, 0.065, steel);
      B(0, 0, 2 * r - 0.228, 2 * v - 0.238, 2.395, 0.034, on(0xfff1d9));
      B(0, v + 0.134, Math.min(1.175, w - 0.317), 0.154, 0.013, 0.024, bronze);
      if (full) {
        for (const s of [-1, 1]) B(s * (w / 2 - 0.07), d / 2 + 0.122, 0.05, 0.064, 0.035, 2.573, bronze);
      }
      // Place the floor label just above the original head in narrow lift halls.
      const [ax, az] = local(0, d / 2 + 0.188);
      B(0, d / 2 + 0.147, 0.575, 0.046, 2.397, 0.212, 0x2c2a25);
      K.sign(label, {
        x: ax,
        y: y + 2.504,
        z: az,
        rotY,
        w: 0.437,
        h: 0.171,
        bg: '#2c2a25',
        fg: '#ffc376',
        pxPerM: 140,
      });
    });
  }
  return lift;
}

// Existing J1 has no confirmed shops. Recessed wall panels, a ceiling rail and
// direction signs line the two closed sides, away from the full public width.
// The passage uses world X/Z, outside the rotated shop-plan coordinates.
export function foodLink(K, { y, top, gZ, sZ }) {
  const B = (x, z, w, d, h, height, mat) => K.box({ x, z, w, d, y: y + h, h: height, mat, solid: false });
  const rect = (x, z, w, d) => [
    [x - w / 2, z - d / 2],
    [x + w / 2, z - d / 2],
    [x + w / 2, z + d / 2],
    [x - w / 2, z + d / 2],
  ];
  const dark = 0x473c33;
  const marble = { tex: 'marble', color: 0xdfd8cc, gloss: 0.3 };
  for (const side of [-1, 1]) {
    const x = -70 + 9 * side,
      start = gZ(x) + 0.651,
      end = sZ(x) - 0.594,
      m = (start + end) / 2;
    const W = (end - start) / 9;
    for (const [lo, depth, h, mat] of [
      [0.012, 0.112, 0.157, dark],
      [0.177, 0.06, 0.046, bronze],
      [2.928, 0.136, 0.284, marble],
      [3.198, 0.157, 0.053, bronze],
    ]) {
      B(x - side * 0.166, m, depth, end - start, lo, h, mat);
    }
    for (let i = 0; i < 9; i++) {
      const z = start + W * (i + 0.5);
      B(x - side * 0.164, z, 0.086, W - 0.022, 0.223, 2.702, marble);
      for (const t of [-1, 1]) B(x - side * 0.25, z + t * (W / 2 - 0.115), 0.079, 0.082, 0.223, 2.691, bronze);
      for (const t of [-1, 1]) B(x - side * 0.274, z + t * (W * 0.5 - 0.25), 0.096, 0.046, 0.245, 2.659, dark);
      B(x - side * 0.277, z - W * 0.5 + 0.122, 0.089, 0.042, 0.349, 2.493, on(0xffe4c5));
      if (i % 2 === 0 && i > 0 && i < 8) {
        B(x - side * 0.225, z, 0.054, W - 0.91, 0.662, 1.716, 0xbda487);
        B(x - side * 0.258, z, 0.066, W - 1.005, 0.726, 1.586, 0xd7c6ad);
        for (let j = -4; j <= 4; j++) {
          const h = 0.165 + 0.834 * Math.abs(Math.sin(i + 1.82 * j));
          B(
            x - side * 0.298,
            z + j * 0.317,
            0.042,
            0.092,
            1.46 - h / 2,
            h,
            [0x9d8773, 0x76785f, 0x93715c][(j + 4) % 3],
          );
        }
      }
    }
    const D = 42.164;
    B(-70 + side * 4.323, -61.436, 0.539, D, 3.148, 0.196, dark);
    B(-70 + side * 4.177, -61.436, 0.074, D, 3.133, 0.046, lite);
    B(-70 + side * 4.48, -61.436, 0.079, D, 3.132, 0.047, bronze);
    K.hpoly(0x604d3f, rect(-70 + side * 4.52, -61.49, 0.036, 42.317), y + 0.025);
  }
  for (let j = 0; j < 9; j++) {
    const z = -80.071 + 4.491 * j;
    B(-70, z, 8.061, 0.076, 3.242, 0.096, bronze);
    for (const side of [-1, 1]) {
      const x = -70 + side * 6.282;
      B(x, z, 1.914, 0.241, 3.251, 0.11, dark);
      K.hpoly(lite, rect(x, z, 1.748, 0.11), top - 0.151, false);
    }
  }
  for (const z of [-76.121, -49.18]) {
    const mat = 0x3c362f;
    B(-70, z, 4.291, 0.128, 2.487, 0.497, mat);
    B(-70, z, 4.337, 0.181, 2.472, 0.046, bronze);
    for (const x of [-71.672, -68.328]) B(x, z, 0.048, 0.06, 2.942, 0.438, steel);
    for (const [label, direction] of [
      ['↑  신세계 마켓  ·  스위트 파크', -1],
      ['↑  고투몰  ·  고속터미널역', 1],
    ]) {
      K.sign(label, {
        x: -70,
        z: z + direction * 0.091,
        y: y + 2.742,
        w: 3.946,
        h: 0.336,
        rotY: direction < 0 ? Math.PI : 0,
        bg: null,
        fg: '#fff2de',
        pxPerM: 135,
        bold: false,
      });
    }
  }
}

// Garden planting around the existing stone oval beds. Keep dense foliage close
// to the path, inside the existing curb line. No new collisions or tree anchors.
export function gardenAzaleas(K, y) {
  const key = 'ssg_garden_understory';
  const rand = K.rand(7068);
  K.texture(key, 256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const branch = (x, z, angle, length, depth) => {
      const dx = length * Math.sin(angle),
        dz = -length * Math.cos(angle),
        a = x + dx,
        b = z + dz;
      g.strokeStyle = '#583b26';
      g.lineWidth = depth * 1.2;
      g.beginPath();
      g.moveTo(x, z);
      g.lineTo(a, b);
      g.stroke();
      for (let i = 0; i < 7; i++) {
        const t = i * 0.143,
          sign = i % 2 ? 1 : -1;
        g.fillStyle = ['#658445', '#537034', '#739244', '#96aa4d'][i % 4];
        g.beginPath();
        g.ellipse(a - t * dx + sign * 5, b - t * dz, 5, 11, angle + 0.53 * sign, 0, Math.PI * 2);
        g.fill();
      }
      if (depth > 1) {
        for (const s of [-1, 1]) branch(a, b, angle + s * (0.33 + rand() * 0.414), length * 0.689, depth - 1);
      } else {
        for (let i = 0; i < 8; i++) {
          const t = (2 * Math.PI * i) / 8;
          g.fillStyle = ['#d4495c', '#ef7486', '#e1415b', '#ef9486'][Math.floor(rand() * 4)];
          g.beginPath();
          g.ellipse(a + Math.sin(t) * 10, b + Math.cos(t) * 9, 5.65, 7.38, -t, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = '#fee0bf';
        g.beginPath();
        g.arc(a, b, 3, 0, Math.PI * 2);
        g.fill();
      }
    };
    for (const a of [-0.441, -0.158, 0.175, 0.433]) branch(w / 2 + 18 * a, h - 1, a, 76, 4);
  });
  const mat = K.material(
    key,
    new K.THREE.MeshLambertMaterial({ map: K.T.surface(key).tex, side: K.THREE.DoubleSide, alphaTest: 0.45 }),
  );
  for (const [u, v, a, b] of [
    [26.5, 74.2, 3.05, 4.35],
    [41.1, 74, 3.11, 4.91],
    [27.1, 60.3, 3.07, 4.4],
    [41.8, 60.8, 2.47, 3.71],
    [25.5, 44, 2.31, 3.52],
    [41.4, 25.7, 2.97, 4.56],
  ]) {
    const offset = rand() * 3;
    for (let i = 0; i < 17; i++) {
      const t = i * 0.138 + offset,
        xx = u + a * Math.cos(t),
        zz = v + b * Math.sin(t);
      const r = 0.435 + rand() * 0.396,
        h = 0.898 + rand() * 0.675;
      for (let j = 0; j < 3; j++) {
        const theta = i * 0.432 + (j * Math.PI) / 3,
          dx = r * Math.cos(theta),
          dz = r * Math.sin(theta);
        const [x, z] = P(xx - dx, zz - dz),
          [X, Z] = P(xx + dx, zz + dz);
        const base = y + 0.54;
        K.quad(
          mat,
          [
            [x, base, z],
            [X, base, Z],
            [X, base + h, Z],
            [x, base + h, z],
          ],
          [Math.sin(theta), 0.11, -Math.cos(theta)],
        );
      }
    }
  }
}

// 반포쇼핑타운: finishes. Exterior claddings follow the road-view record in
// data/research/banpo_shoppingtown.json (1·2동 pale grey tile, 3·4동 pink 20 cm
// tile, 5동 ochre ceramic, 6~8동 red brick). Interior finishes are the ordinary
// stock of a 1980s 근린상가 kept in use: terrazzo with brass strips, speckled
// vinyl tile, painted dado walls, lay-in ceilings. Their exact pattern in each
// block is an estimate.
import { cladding, shopGlazing } from '../facade-finishes.js';

const PI = Math.PI;

export function registerMaterials(K) {
  const finish = (key, scale, cols, rows, palette, joint, brick = false) =>
    K.texture(key, 256, 256, (g, w, h) => cladding(g, w, h, { cols, rows, palette, joint, brick, depth: 1.35 }), scale);
  finish('bst-tile', [1.6, 1.6], 8, 8, ['#cbb9b6', '#c5b3b0', '#c6b5b2', '#cfbdb9'], '#9c8a86');
  finish('bst-tile-pier', [1.6, 1.6], 8, 8, ['#d8c5c3', '#d7c3c1', '#dac8c5'], '#af9d98');
  finish('bst-light-tile', [1.6, 1.6], 8, 8, ['#d8d6d0', '#d3d2cd', '#deddd7'], '#bdbab2');
  finish('bst-ochre-tile', [.96, 1.28], 16, 16, ['#a57c54', '#9b7049', '#aa805b', '#98734f', '#ac8053'], '#72583e');
  finish('bst-brick', [1.84, 1.2], 8, 16, ['#ac5035', '#934532', '#b95b3f', '#a74e37', '#b1573d'], '#c29c86', true);
  finish('bst-brick-pier', [1.84, 1.2], 8, 16, ['#8e4430', '#914832', '#89422f'], '#ad8067', true);
  finish('bst-white-brick', [1.84, 1.2], 8, 16, ['#e7e5df', '#f3f0e8', '#d8d8d2'], '#c2c2ba', true);
  // Glazed wall tiles of the stair halls and toilets, 10 cm and 20 cm modules.
  finish('bst-wall-tile', [.8, .8], 8, 8, ['#e9e7de', '#e4e2d8', '#eceae2'], '#bcb9ad');
  finish('bst-jade-tile', [.8, .8], 8, 8, ['#a9c3b4', '#a2bdae', '#b0c9bb', '#9bb7a8'], '#7f978a');
  finish('bst-blue-tile', [.8, .8], 8, 8, ['#a8bccb', '#9fb4c4', '#b1c4d1'], '#8296a6');
  finish('bst-toilet-floor', [.8, .8], 8, 8, ['#8a8f8d', '#838886', '#909592'], '#6b706e');

  K.texture('bst-pavers', 240, 240, (g, w, h) => {
    g.fillStyle = '#92918c'; g.fillRect(0, 0, w, h);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      g.fillStyle = (i * 3 + j * 7) % 5 === 0 ? '#a5a49e' : '#b9b8b2';
      g.fillRect(i * 60 + 1, j * 60 + 1, 58, 58);
    }
  }, [1.2, 1.2]);
  // Poured terrazzo with 3 mm brass dividing strips on a 1.2 m grid.
  const terrazzo = (key, base, chips, strip, seed, scale = [1.2, 1.2]) => K.texture(key, 256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    const rnd = K.rand(seed);
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = chips[i % chips.length];
      const x = rnd() * w, y = rnd() * h, r = .6 + rnd() * 2.2;
      g.beginPath(); g.ellipse(x, y, r, r * (.5 + rnd() * .5), rnd() * PI, 0, PI * 2); g.fill();
    }
    if (strip) { g.fillStyle = strip; g.fillRect(0, 0, w, 2); g.fillRect(0, 0, 2, h); }
  }, scale);
  terrazzo('bst-terrazzo', '#b9b4a5', ['#d9d3c5', '#8b8e85', '#aca193', '#e6e0d3'], '#9a8a55', 1983);
  terrazzo('bst-terrazzo-green', '#93a497', ['#c9d3c8', '#6f8173', '#b4bfb1', '#e1e4d8'], '#9a8a55', 1984);
  terrazzo('bst-terrazzo-rose', '#b9a69c', ['#d9cbc3', '#8f7b72', '#e7ddd5', '#a48e84'], '#9a8a55', 1985);
  terrazzo('bst-terrazzo-dark', '#6f716c', ['#9b9d96', '#4f524e', '#b7b8b0', '#85877f'], '#a89860', 1986);
  terrazzo('bst-stair', '#aeaa9c', ['#d5cfc1', '#84877e', '#a59a8c', '#e2dccf'], null, 1987, [.9, .9]);
  K.texture('bst-b1-tile', 256, 256, (g, w, h) => {
    g.fillStyle = '#c7c2ae'; g.fillRect(0, 0, w, h);
    const rnd = K.rand(6025);
    for (let i = 0; i < 6500; i++) { g.fillStyle = ['#8c8b7b', '#e8e3d0', '#b0ad99', '#d6d2bd'][i % 4]; g.fillRect(rnd() * w, rnd() * h, 1 + rnd(), 1 + rnd()); }
    g.strokeStyle = '#a7a79e'; g.lineWidth = 1; g.strokeRect(0, 0, w, h);
  }, [0.6, 0.6]);
  // 45 cm vinyl composition tiles in three corridor colourways, laid chequered.
  const vinyl = (key, a, b, seed) => K.texture(key, 256, 256, (g, w, h) => {
    const rnd = K.rand(seed);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * 128, j * 128, 128, 128);
      for (let k = 0; k < 420; k++) { g.fillStyle = k % 2 ? 'rgba(255,255,255,.10)' : 'rgba(40,40,36,.07)'; g.fillRect(i * 128 + rnd() * 126, j * 128 + rnd() * 126, 1 + rnd() * 4, 1); }
    }
    g.strokeStyle = 'rgba(70,68,60,.35)'; g.lineWidth = 1;
    g.strokeRect(.5, .5, 127, 127); g.strokeRect(128.5, .5, 127, 127); g.strokeRect(.5, 128.5, 127, 127); g.strokeRect(128.5, 128.5, 127, 127);
  }, [.9, .9]);
  vinyl('bst-vinyl-cream', '#d9d2bf', '#cfc7b2', 31);
  vinyl('bst-vinyl-green', '#b9c4b2', '#cfd3c2', 32);
  vinyl('bst-vinyl-grey', '#c3c4c0', '#d4d4cf', 33);
  vinyl('bst-vinyl-buff', '#d6c5a4', '#c9b691', 34);
  K.texture('bst-upper-tile', 128, 128, (g, w, h) => {
    g.fillStyle = '#e1dcd0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b3afa7'; g.strokeRect(0, 0, w, h);
  }, [0.6, 0.6]);
  K.texture('bst-plank', 256, 256, (g, w, h) => {
    const rnd = K.rand(77);
    for (let j = 0; j < 8; j++) {
      const off = j % 2 ? 96 : 0;
      for (let i = -1; i < 2; i++) {
        const tone = 150 + Math.floor(rnd() * 34);
        g.fillStyle = `rgb(${tone + 34},${tone + 4},${tone - 38})`; g.fillRect(i * 192 + off, j * 32, 191, 31);
        for (let k = 0; k < 14; k++) { g.fillStyle = 'rgba(92,60,30,.10)'; g.fillRect(i * 192 + off + rnd() * 180, j * 32 + rnd() * 30, 10 + rnd() * 50, 1); }
      }
    }
  }, [1.5, 1.5]);
  K.texture('bst-carpet', 64, 64, (g, w, h) => {
    const rnd = K.rand(91); g.fillStyle = '#6f7480'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.10)'; g.fillRect(rnd() * w, rnd() * h, 1, 1); }
    g.strokeStyle = 'rgba(40,42,50,.5)'; g.strokeRect(0, 0, w, h);
  }, [.5, .5]);
  K.texture('bst-rubber', 64, 64, (g, w, h) => {
    g.fillStyle = '#3f4447'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#4b5154'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(8 + i * 16, 8 + j * 16, 4, 0, PI * 2); g.fill(); }
  }, [.24, .24]);

  // 60 cm lay-in mineral-fibre ceiling with an exposed white T-grid.
  K.texture('bst-acoustic', 128, 128, (g, w, h) => {
    g.fillStyle = '#eeeee7'; g.fillRect(0, 0, w, h);
    const rnd = K.rand(2400); g.fillStyle = '#cfcfc6'; for (let i = 0; i < 260; i++) g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1);
    g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, w, 3); g.fillRect(0, 0, 3, h);
    g.fillStyle = '#b9b9b0'; g.fillRect(0, 3, w, 1); g.fillRect(3, 0, 1, h);
  }, [0.6, 0.6]);
  // Painted plaster soffit with roller marks, for stair halls and plain rooms.
  K.texture('bst-plaster', 128, 128, (g, w, h) => {
    const rnd = K.rand(52); g.fillStyle = '#ece9df'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 300; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,250,.22)' : 'rgba(120,116,100,.06)'; g.fillRect(rnd() * w, rnd() * h, 6 + rnd() * 20, 1 + rnd() * 2); }
  }, [1.6, 1.6]);
  K.texture('bst-shutter', 64, 128, (g, w, h) => {
    g.fillStyle = '#a7aaa5'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) { g.fillStyle = '#707773'; g.fillRect(0, y, w, 2); g.fillStyle = '#d0d2ca'; g.fillRect(0, y + 2, w, 1); }
  }, [1, 1.4]);
  K.texture('bst-louvre', 64, 64, (g, w, h) => {
    g.fillStyle = '#c9cbc4'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) { g.fillStyle = '#5f6663'; g.fillRect(0, y, w, 3); g.fillStyle = '#eceee6'; g.fillRect(0, y + 3, w, 1); }
  }, [.3, .3]);
  K.texture('bst-fan', 128, 128, (g, w, h) => {
    const x = w / 2, y = h / 2;
    g.fillStyle = '#d5d5cb'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#434946'; g.beginPath(); g.arc(x, y, 58, 0, 2 * PI); g.fill();
    for (let i = 0; i < 5; i++) { const a = i * 2 * PI / 5; g.fillStyle = '#808780'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, 46, a, a + .67); g.fill(); }
    g.strokeStyle = '#b0b4ad'; g.lineWidth = 2;
    for (let r = 10; r < 58; r += 7) { g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.stroke(); }
    for (let i = 0; i < 8; i++) { const a = i * PI / 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 56 * Math.cos(a), y + 56 * Math.sin(a)); g.stroke(); }
  }, [.48, .48]);
  K.texture('bst-glazing', 768, 768, shopGlazing, [1, 1], { transparent: true });

  // Timber and laminates.
  const wood = (key, base, dark, seed, scale = [1.2, 1.2]) => K.texture(key, 256, 256, (g, w, h) => {
    const rnd = K.rand(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) {
      const y = rnd() * h; g.strokeStyle = dark; g.globalAlpha = .08 + rnd() * .16; g.lineWidth = .6 + rnd() * 1.6;
      g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + rnd() * 8 - 4, w * .7, y + rnd() * 8 - 4, w, y); g.stroke();
    }
    g.globalAlpha = 1;
  }, scale);
  wood('bst-oak', '#c8a877', '#7a5a34', 401);
  wood('bst-walnut', '#7c563a', '#3d2617', 402);
  wood('bst-cherry', '#a6603d', '#5b2d18', 403);
  wood('bst-birch', '#e2d3b4', '#a98f66', 404);
  // Flush door leaf with a kick plate; one texture is one leaf.
  const door = (key, base, edge) => K.texture(key, 128, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.strokeStyle = edge; g.lineWidth = 3; g.strokeRect(2, 2, w - 4, h - 4);
    g.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 26; i++) g.fillRect(6 + i * 4.6, 4, 1, h - 8);
    g.fillStyle = '#b9bbb6'; g.fillRect(8, h - 34, w - 16, 26);
    g.fillStyle = '#d7d8d2'; g.fillRect(w - 24, 118, 14, 8); g.fillStyle = '#8f928d'; g.fillRect(w - 22, 126, 10, 3);
  }, [1, 1]);
  door('bst-door-wood', '#a8794f', '#6d4a2c');
  door('bst-door-grey', '#9aa3a6', '#676f72');
  door('bst-door-green', '#6f8a7c', '#465b50');
  door('bst-door-cream', '#ddd6c2', '#a39b85');
  door('bst-door-blue', '#5f7f9c', '#3c566e');

  // Notices: drawn pages instead of blurred sign text. Six sheets in a 3 x 2 atlas.
  K.texture('bst-notices', 768, 512, (g, w, h) => {
    const sheet = (i, paper, title, colour, rows) => {
      const x = i % 3 * 256, y = Math.floor(i / 3) * 256;
      g.fillStyle = paper; g.fillRect(x, y, 256, 256);
      g.fillStyle = colour; g.fillRect(x + 14, y + 14, 228, 44);
      g.fillStyle = '#ffffff'; g.font = 'bold 26px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(title, x + 128, y + 37);
      g.textAlign = 'left'; g.font = '17px sans-serif'; g.fillStyle = '#33373a';
      rows.forEach((row, k) => g.fillText(row, x + 20, y + 84 + k * 27));
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.strokeRect(x + 1, y + 1, 254, 254);
    };
    sheet(0, '#fbfaf2', '소방 안전 점검', '#b63a30', ['· 소화기 위치 확인', '· 비상구 앞 물건 금지', '· 방화문은 닫아 주세요', '· 점검일 매월 첫 월요일', '', '관리사무소']);
    sheet(1, '#f3f7fb', '분리배출 안내', '#2f6f9f', ['· 종이 · 박스  월 · 목', '· 플라스틱  화 · 금', '· 음식물  매일 21시 이후', '· 지하 1층 집하장', '', '관리사무소']);
    sheet(2, '#fbf6e6', '주차 안내', '#8a6a1f', ['· 방문 차량 30분 무료', '· 상가 뒤편 주차장 이용', '· 이중 주차 시 연락처', '· 장기 주차 금지', '', '관리사무소']);
    sheet(3, '#f4faf2', '승강기 정기 점검', '#3d7c4d', ['· 매월 둘째 수요일', '· 10:00 ~ 12:00', '· 점검 중 계단 이용', '· 불편을 드려 죄송합니다', '', '관리사무소']);
    sheet(4, '#fdf3f1', '금연 건물', '#c4473d', ['· 계단 · 화장실 포함', '· 전 층 금연 구역', '· 위반 시 과태료 10만원', '', '국민건강증진법 제9조', '서초구 보건소']);
    sheet(5, '#f6f4fb', '상가 번영회 소식', '#5a4b93', ['· 정기 총회 안내', '· 공용부 청소  매주 토요일', '· 간판 정비 협조 요청', '· 겨울철 동파 주의', '', '반포쇼핑타운 번영회']);
  }, [1, 1]);
  K.texture('bst-map', 512, 384, (g, w, h) => {
    // An estate office wall map: blocks and the river, no labels copied from any real map.
    g.fillStyle = '#eef0e4'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#b9d4e4'; g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(150, 0, 360, 70, w, 20); g.lineTo(w, 0); g.lineTo(0, 0); g.fill();
    const rnd = K.rand(912);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 10; i++) {
      g.fillStyle = ['#f4d9c2', '#f8ebc4', '#d8e6c9', '#e6dcee', '#f1e3d3'][Math.floor(rnd() * 5)];
      g.fillRect(14 + i * 50, 70 + j * 44, 42, 36);
      g.strokeStyle = '#a39f90'; g.lineWidth = 1; g.strokeRect(14 + i * 50, 70 + j * 44, 42, 36);
    }
    g.strokeStyle = '#d2664f'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 250); g.lineTo(w, 180); g.stroke();
    g.strokeStyle = '#3f7d53'; g.lineWidth = 4; g.beginPath(); g.moveTo(120, 60); g.lineTo(170, h); g.stroke();
  }, [1, 1]);
  K.texture('bst-greenboard', 256, 128, (g, w, h) => {
    g.fillStyle = '#2f5a4f'; g.fillRect(0, 0, w, h);
    const rnd = K.rand(64);
    for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(235,240,230,.05)'; g.fillRect(rnd() * w, rnd() * h, 20 + rnd() * 60, 4 + rnd() * 10); }
    g.strokeStyle = 'rgba(240,240,230,.75)'; g.lineWidth = 1.6;
    for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(20, 26 + k * 20); for (let x = 20; x < 150 + k * 18; x += 9) g.lineTo(x, 26 + k * 20 + Math.sin(x * .7 + k) * 3); g.stroke(); }
    g.strokeRect(176, 24, 56, 40); g.beginPath(); g.moveTo(176, 64); g.lineTo(232, 24); g.stroke();
  }, [1, 1]);
  K.texture('bst-mirror', 64, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#dfe8e8'); gr.addColorStop(.45, '#b4c4c7'); gr.addColorStop(.55, '#cfdbdc'); gr.addColorStop(1, '#9fb1b6');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  }, [1, 1]);
  K.texture('bst-screen', 128, 64, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h);
    gr.addColorStop(0, '#27496b'); gr.addColorStop(1, '#5b9bb8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(10, 10, 60, 6); g.fillRect(10, 22, 90, 4); g.fillRect(10, 30, 76, 4); g.fillRect(10, 44, 34, 10);
  }, [1, 1]);
  K.texture('bst-fabric', 64, 64, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < w; i += 2) { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(i, 0, 1, h); g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0, i, w, 1); }
  }, [.2, .2]);
  K.texture('bst-books', 256, 64, (g, w, h) => {
    const rnd = K.rand(5150); let x = 0;
    g.fillStyle = '#3a2d22'; g.fillRect(0, 0, w, h);
    while (x < w) {
      const bw = 5 + rnd() * 9, bh = 44 + rnd() * 18;
      g.fillStyle = ['#8b3a32', '#2f5d7c', '#e3d9bd', '#3f6b4c', '#c99a3d', '#5b4a7a', '#d8d5cc', '#a35a2c', '#27343d'][Math.floor(rnd() * 9)];
      g.fillRect(x, h - bh, bw - 1, bh);
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x + 1, h - bh + 8, bw - 3, 2);
      x += bw;
    }
  }, [1, 1]);
  K.texture('bst-goods', 256, 64, (g, w, h) => {
    const rnd = K.rand(880); let x = 0;
    g.fillStyle = '#e9e6dc'; g.fillRect(0, 0, w, h);
    while (x < w) {
      const bw = 10 + rnd() * 14, bh = 36 + rnd() * 24;
      g.fillStyle = ['#d9483b', '#f0c33c', '#3f8f5a', '#2f78b7', '#f4f1e8', '#e98a2b', '#7b4fa3', '#3c3f45', '#e9a9b4'][Math.floor(rnd() * 9)];
      g.fillRect(x + 1, h - bh, bw - 2, bh);
      g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x + 3, h - bh + 6, bw - 6, bh * .28);
      x += bw;
    }
  }, [1, 1]);
  K.texture('bst-plan', 768, 336, (g, w, h) => {
    g.fillStyle = '#282e38'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f3e8'; g.font = 'bold 24px sans-serif'; g.fillText('반포쇼핑타운 지하상가 안내', 28, 40);
    g.fillStyle = '#eeeeeb'; g.fillRect(35, 163, 698, 23);
    for (let i = 0; i < 24; i++) {
      const x = 36 + i * 29; g.fillStyle = ['#f6df59', '#f4b8b6', '#a4d7e9'][Math.floor(i / 8)];
      g.fillRect(x, 122, 25, 38); g.fillRect(x, 189, 25, 39);
    }
    g.strokeStyle = '#6e7581'; g.lineWidth = 2; g.strokeRect(200, 56, 325, 42);
    g.font = '16px sans-serif'; g.fillStyle = '#aeb5bd'; g.fillText('지상 출입구', 312, 82);
    for (const x of [98, 276, 510, 660]) {
      g.fillStyle = '#f5df62'; g.fillRect(x, 96, 24, 24); g.fillRect(x, 230, 24, 24);
      g.fillStyle = '#3f4249'; g.font = 'bold 20px sans-serif'; g.fillText('↑', x + 3, 115); g.fillText('↓', x + 3, 250);
    }
    g.fillStyle = '#3d4857'; g.font = '12px sans-serif';
    for (let i = 0; i < 24; i++) g.fillText(String(i + 1).padStart(2, '0'), 38 + i * 29, 146);
    g.fillStyle = '#e14b4f'; g.beginPath(); g.arc(375, 176, 14, 0, PI * 2); g.fill();
    g.fillStyle = '#ffffff'; g.font = '18px sans-serif'; g.fillText('현위치', 352, 263); g.fillText('← 출구', 37, 294); g.fillText('출구 →', 650, 294);
  }, [2.4, 1.05]);

  // Polished B1 aggregate tile keeps a modest specular response.
  K.material('bst-polished-tile', new K.THREE.MeshPhongMaterial({
    map: K.T.surface('bst-b1-tile').tex, color: 0xffffff, specular: 0x78756b, shininess: 42,
  }));
}

export const EMIT = { cool: { tex: 'emit', color: 0xf4fbff }, day: { tex: 'emit', color: 0xfbfdf2 }, warm: { tex: 'emit', color: 0xffe9c4 }, amber: { tex: 'emit', color: 0xffcf8a } };
export const STEEL = 0xb4b9b8, STEEL_DARK = 0x6d7475, ALU = 0xc9ccc8, ALU_DARK = 0x4a4f52, BRASS = 0xb39a5c;

// One sheet of the notice atlas as [u0,v0]..: sheet 0..5.
export function noticeUV(i) {
  const c = i % 3, r = Math.floor(i / 3) % 2, u0 = c / 3, u1 = (c + 1) / 3, v1 = 1 - r / 2, v0 = 1 - (r + 1) / 2;
  return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
}

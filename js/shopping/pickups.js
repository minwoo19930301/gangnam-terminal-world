import { collectCoins } from './wallet.js';

// The sprite stays in the scene, so walls and upper floors occlude it.
export function createPickups({ THREE, scene, notice, credit = collectCoins }) {
  const drops = new Set(), materials = new Map();
  let time = 0;
  function material(amount) {
    if (materials.has(amount)) return materials.get(amount);
    const canvas = document.createElement('canvas');
    canvas.width = 256; canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#14372c'; ctx.strokeStyle = '#affacf'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(15,12,226,82,22); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(111,101); ctx.lineTo(145,101); ctx.lineTo(128,120); ctx.closePath();
    ctx.fillStyle = '#affacf'; ctx.fill();
    ctx.fillStyle = '#ffd06c'; ctx.beginPath(); ctx.arc(64,53,26,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#694219'; ctx.textAlign = 'center'; ctx.font = 'bold 36px sans-serif';
    ctx.fillText('C',64,66);
    ctx.font = 'bold 49px sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText('+' + amount,155,70);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.SpriteMaterial({map, depthWrite:false, toneMapped:false});
    materials.set(amount, mat);
    return mat;
  }
  function drop({ x, y, z }) {
    const amount = [15,25,50][Math.floor(Math.random()*3)];
    const sprite = new THREE.Sprite(material(amount));
    sprite.name = '쇼핑 코인';
    sprite.scale.set(1.2,.6,1);
    // installRelief already offsets every sprite by the local terrain height.
    const ground = y;
    sprite.position.set(x,ground + 1,z);
    scene.add(sprite);
    drops.add({ x, y, z, ground, amount, sprite, born:time, ready:time + .65 });
  }
  function remove(d) {
    drops.delete(d);
    scene.remove(d.sprite);
  }
  async function collect(d) {
    d.pending = true;
    try {
      const { bag } = await credit(d.amount);
      remove(d);
      notice('+' + d.amount + ' 코인  ·  보유 ' + bag.coins.toLocaleString('ko-KR') + ' 코인');
    } catch {
      d.ready = time + 3;
      d.pending = false;
      notice('코인을 저장하지 못했어요. 다시 가까이 가 주세요.');
    }
  }
  function update(dt, player) {
    time += dt;
    for (const d of drops) {
      if (d.pending) continue;
      const age = time - d.born;
      if (age > 90) { remove(d); continue; }
      d.sprite.position.y = d.ground + .96 + .11 * Math.sin(age*3);
      if (time < d.ready || player.fly || Math.abs(d.y-player.y) > .85) continue;
      if (Math.hypot(d.x-player.x,d.z-player.z) < 1.35) collect(d);
    }
  }
  return { drop, update, get count() { return drops.size; } };
}

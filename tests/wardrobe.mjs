// node tests/wardrobe.mjs — test the character assets without booting the city.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const server = await serve(0);
const browser = await chromium.launch({channel:'chromium',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type()==='error') errors.push(m.text()); });
  await page.route('**/fitting.html', route => route.fulfill({contentType:'text/html',body:`
    <link rel="icon" href="data:,">
    <script type="importmap">{"imports":{"three":"./assets/vendor/three-r160/three.module.min.js","three/addons/":"./assets/vendor/three-r160/"}}</script>
  `}));
  await page.goto('http://127.0.0.1:'+server.address().port+'/fitting.html');
  const result = await page.evaluate(async () => {
    const {readBag,itemKey,buyItem,getLook,previewLook,wearItem,slotOf} = await import('/js/shopping/wallet.js');
    const {createAvatar} = await import('/js/character/index.js');
    const THREE = await import('three');
    const check = (ok,message) => { if (!ok) throw Error(message); };
    const product = shape => ({shape,name:shape,price:20,merchant:'가게'});
    await readBag();
    // The former wallet wrote compacts into the single makeup slot.
    const old = product('compact');
    const pants = {merchant:'슬로웨어',name:'인코텍스 슬림핏 트리코치노 팬츠',shape:'jeans',count:1};
    const coat = {merchant:'틸아이다이',name:'울 핸드메이드 퀼팅 코트',shape:'jacket'};
    await new Promise((resolve,reject) => {
      const req = indexedDB.open('gtw-shopping');
      req.onsuccess = () => {
        const db = req.result, tx = db.transaction('player','readwrite');
        tx.objectStore('player').put({coins:100,items:[{...old,count:1},pants],
          placed:[{item:coat}],equipped:{makeup:itemKey(old),bottom:itemKey(pants)}},'bag');
        tx.oncomplete = () => { db.close(); resolve(); };
        tx.onerror = () => reject(tx.error);
      };
    });
    await readBag();
    check(getLook().complexion && !getLook().makeup,'Migrate base makeup');
    const restored = await readBag();
    check(restored.coins===100 && restored.items[1].count===1 && restored.placed[0].item.shape==='coat','Recover old stock');
    check(getLook().bottomShape==='trousers' && getLook().bottomColor===0x25252b,'Keep equipped slacks');
    const buy = shape => buyItem('가게',product(shape),{},true);
    await Promise.all([buy('lipstick'),buy('lipstick')]);
    check(getLook().complexion && getLook().makeup,'Layer lip colour');
    check((await readBag()).coins===80,'Charge once for concurrent buy-and-wear');
    await wearItem(old,false);
    check(!getLook().complexion && getLook().makeup,'Remove base only');
    const before = (await buy('skirt')).bag;
    const preview = previewLook(before,product('dress'));
    check(preview.jacket && !preview.bottom && getLook().bottom,'One-piece preview is temporary');
    await buy('dress');
    check(getLook().jacket && !getLook().bottom,'Replace skirt');
    await wearItem(product('skirt'),true);
    check(getLook().bottom && !getLook().jacket,'Replace dress');
    const failed = await buyItem('가게',{...product('shirt'),price:500},{},true);
    check(!failed.paid && failed.bag.coins===40 && !getLook().jacket,'Decline unaffordable outfit');
    let rejected = false;
    try { await buy('coffee'); } catch { rejected = true; }
    check(rejected && (await readBag()).coins===40,'Rollback an invalid outfit');
    const scene = new THREE.Scene(), avatar=createAvatar({THREE,scene});
    const camera = new THREE.PerspectiveCamera(35,1,.1,100);
    const renderer = new THREE.WebGLRenderer();
    renderer.setSize(200,200);
    avatar.fadeTo(1,0);
    const outfits = [
      [], ['jacket'], ['shirt','bermudas','ankleboot'], ['stripedshirt','loafer','watch'],
      ['hoodie','skirt','clog'], ['dress','shoe'], ['hanbok'], ['puffer','jeans'],
      ['coat','trousers','ankleboot'], ['sleeveless','skirt','earrings'], ['vest','bermudas'], [],
    ];
    const original = new Map();
    let frames=0;
    for (const female of [false,true]) for (const shapes of outfits) {
      const items = shapes.map(product);
      const equipped = Object.fromEntries(items.map(x=>[slotOf(x),itemKey(x)]));
      const look=previewLook({items,equipped,female});
      check(await avatar.load(look),'Load '+shapes);
      const {style} = avatar.state;
      for (const [li,distance] of [3,14,32].entries()) {
        camera.position.set(.3,1,distance);
        camera.lookAt(0,.9,0);
        avatar.update(.016,{x:0,y:0,z:0,visible:true,camera});
        renderer.render(scene,camera);
        frames++;
        check(avatar.hero.lod===li,'Switch LOD');
        const {g,meshes} = avatar.hero.levels[li];
        const key = style+li;
        if (!original.has(key)) original.set(key,meshes.cloth.geometry);
        if (!items.length) check(meshes.cloth.geometry===original.get(key),'Restore original');
        for (const shape of ['hoodie','skirt','dress','hanbok']) {
          check(!!g.getObjectByName('hero_'+shape)===shapes.includes(shape),'Layer '+shape);
        }
        for (const mesh of g.children) {
          if (mesh!==meshes.cloth && mesh!==meshes.shoes && !shapes.includes(mesh.name.slice(5))) continue;
          const {position,skinWeight} = mesh.geometry.attributes;
          check(position.array.every(Number.isFinite),'Finite vertices');
          check(mesh.geometry.index.count>100,'Missing geometry');
          for(let i=0;i<skinWeight.count;i++) {
            const w=skinWeight.getX(i)+skinWeight.getY(i)+skinWeight.getZ(i)+skinWeight.getW(i);
            check(Math.abs(w-1)<.002,'Skin weights for '+mesh.name);
          }
        }
      }
    }
    return {frames,models:original.size};
  });
  assert.deepEqual(errors,[]);
  assert.deepEqual(result,{frames:72,models:12});
  console.log('OK: old saves, payment rollback, rewear, one-piece changes and 72 renders across four models and three levels of detail');
} finally {
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}

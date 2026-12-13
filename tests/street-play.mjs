// End-to-end from moving city traffic to a cash pickup, a purchase and the saved bag.
// Run with a fresh temporary origin. Use GTW_SHOTS=/tmp/gallery to save previews.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';
import { mkdir } from 'node:fs/promises';

const server = await serve(0);
const base = 'http://127.0.0.1:' + server.address().port;
let browser;
try {
  browser = await chromium.launch({ channel:process.env.BROWSER_CHANNEL || 'chromium', args:['--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu'] });
  const page = await browser.newPage({viewport:{width:1180,height:744}});
  const errors = [];
  const roadMaps = new Set(['aggregate.jpg','repairs.jpg']);
  page.on('response', r => {
    const url = new URL(r.url());
    if (url.pathname.includes('/textures/roads/') && r.ok()) roadMaps.delete(url.pathname.split('/').pop());
  });
  page.on('pageerror', e => { errors.push(e.message); console.error(e); });
  page.on('console', m => { if (m.type()==='error') { errors.push(m.text().slice(0,400)); console.error(m.text().slice(0,400)); }});
  const key = k => page.keyboard.press(k);
  const get = selector => page.locator(selector);
  const photo = async name => {
    if (!process.env.GTW_SHOTS) return;
    await mkdir(process.env.GTW_SHOTS,{recursive:true});
    await page.screenshot({path:process.env.GTW_SHOTS+'/'+name+'.png'});
  };
  const visit = async hash => {
    await page.goto(base + '/?view=gta&debug&peds=1&fixedres#/' + hash);
    await page.waitForFunction(() => window.__world?.ready, null, {timeout:120000});
    await page.evaluate(() => __world.setTimeMode('day'));
    if (await get('#start').isVisible()) await get('#start button').click();
  };
  const bag = () => page.evaluate(async () => (await import('/js/shopping/wallet.js')).readBag());
  await visit('street?p=-22.6,0.1,-97.4,108');
  await page.waitForFunction(() => __world.character.view === 'gta' && __world.pedestrians.stats().alive > 10);
  assert.equal(await page.evaluate(() => __world.character.arcade.id),'fist');
  const counts = await page.evaluate(() => __world.traffic.counts);
  console.log('street',counts);
  assert.ok(counts.moving>100);
  await page.waitForFunction(()=>__world.K._.ground.shade.uShadeArea.value.w>0);
  const surface = await page.evaluate(() => {
    const {ground} = __world.K._;
    const mask = ground.shade.uStreetShade.value;
    const version = mask.version;
    const strength = ground.shade.uShadeArea.value.w;
    let texture = false;
    __world.scene.traverse(obj => { if (obj.material?.userData?.groundWeather?.road) texture = true; });
    // Projected sunlight, wheel tracks and gutters must all survive
    // compositing into one map. Sample a 128 m square around the camera.
    const {width} = mask.image;
    const size = width/4;
    const data = mask.image.getContext('2d').getImageData((width-size)/2,(width-size)/2,size,size).data;
    const samples = [0,0,0];
    for(let i=0;i<data.length;i+=4) {
      for(let c=0;c<3;c++) if(data[i+c]>40) samples[c]++;
    }
    return {version, strength, texture, samples};
  });
  console.log('outdoor materials',roadMaps,surface);
  assert.ok(roadMaps.size === 0 && surface.texture && surface.strength > 0 && surface.version > 1,'daylit outdoor materials');
  assert.ok(surface.samples.every(n=>n>100),'tree/building shade, tyre wear and road edges');
  await photo('street');
  await key('Digit5');
  await page.waitForFunction(() => __world.character.arcade.id==='launcher' && document.querySelector('#arcade b').textContent.includes('런처'));
  await page.waitForFunction(() => document.querySelector('#arcade img').src && !document.querySelector('#arcade img').hidden);
  await photo('prop');
  await key('Digit0');
  await key('Escape');
  await get('#settings').waitFor();
  await photo('menu');
  await get('#settings-inventory-tab').click();
  await get('#inv-status').filter({hasText:'아직'}).waitFor();
  await get('#settings-keys-tab').click();
  const bind = get('[data-key-action="car"]');
  await bind.click(); await key('KeyG');
  assert.ok(await get('.key-error').count());
  await key('KeyJ');
  assert.match(await bind.innerText(),/J/);
  await get('#settings-general-tab').click();
  await get('#settings-map').click();
  await get('#map-full').waitFor();
  await key('Escape');
  await get('#settings').waitFor();
  await get('#settings .resume').click();
  await page.waitForFunction(() => __world.pedestrians.walkers.some(w => w.alive && !w.down && Math.abs(w.y-__world.player.y)<.3));
  const coin = await page.evaluate(() => {
    const {player:p,pedestrians:people} = __world;
    const w = people.walkers.find(w => w.alive && !w.down && Math.abs(w.y-p.y)<.3);
    // Position an existing walker in front of the player. The production fall callback
    // must emit only once, even if two contacts arrive on the same frame.
    Object.assign(w,{x:p.x-3*Math.sin(p.yaw),z:p.z-3*Math.cos(p.yaw),y:p.y});
    people.react(w,100); people.react(w,100);
    return {x:w.x,z:w.z,y:w.y,count:__world.pickups.count};
  });
  assert.equal(coin.count,1);
  await page.waitForFunction(() => __world.pedestrians.walkers.some(w=> w.down>0 && w.down<2));
  await photo('pickup');
  assert.equal((await bag()).coins,1000);
  await page.evaluate(({x,y,z}) => { const p=__world.player; p.teleport(x,y,z,p.yaw); },coin);
  await page.waitForFunction(() => !__world.pickups.count);
  const earned = (await bag()).coins;
  assert.ok([15,25,50].includes(earned-1000));
  console.log('pickup',earned);
  for (const bus of [false,true]) {
    const info = await page.evaluate(bus => {
      const { K,drive,player:p } = __world;
      const list = K._.parked.filter(v=>!v.promoted && /bus/i.test(v.kind)===bus);
      list.sort((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z));
      for (const v of list) {
        const door = drive.doorSpot(v);
        if (!door) continue;
        p.teleport(door.x,door.y,door.z,Math.atan2(door.x-v.x,door.z-v.z));
        if (drive.closest()===v) return {id:v.id,kind:v.kind};
      }
      return null;
    },bus);
    assert.ok(info,'reachable vehicle with bus='+bus);
    await page.waitForFunction(id=>__world.drive.near?.id===id,info.id);
    await key('KeyJ');
    await page.waitForFunction(()=>__world.drive.active);
    assert.deepEqual(await page.evaluate(id=>[__world.drive.car.sourceId,__world.drive.car.kind,__world.K._.parked.find(v=>v.id===id)?.promoted],info.id),[info.id,info.kind,true]);
    console.log('boarded',info);
    await page.waitForTimeout(650); // camera settles behind the boarded car
    await photo(bus?'bus':'car');
    await key('KeyJ');
    await page.waitForFunction(()=>!__world.drive.active);
  }
  await key('Escape');
  await get('#settings-map').click();
  await get('#map-search').fill('포비');
  console.log('map entries', await get('#map-results button').allTextContents());
  await get('#map-results button').filter({hasText:'포비'}).first().click();
  const oldPage = await page.evaluate(()=>performance.timeOrigin);
  await get('.gt-teleport').click();
  await get('#map-full').waitFor({state:'hidden'});
  await page.waitForFunction(old => performance.timeOrigin!==old && window.__world?.ready && location.hash.includes('famille'),oldPage,{timeout:90000});
  await get('#settings').waitFor({state:'hidden'});
  if (await get('#start').isVisible()) await get('#start button').click();
  await page.waitForFunction(()=>document.querySelector('#prompt').textContent.includes('포비'),null,{timeout:5500}).catch(async e=>{
    console.log('arrived',await page.evaluate(()=>[location.hash,__world.area,document.querySelector('#zone').textContent,document.querySelector('#prompt').textContent,__world.K._.zonesList.filter(z=>z.name.includes('포비')).map(z=>[z.name,z.priority,z.poly])]));
    throw e;
  });
  await key('KeyE');
  await page.waitForFunction(()=>document.querySelector('#shop').open && !document.querySelector('#shop-buy').disabled);
  for (const [i,n] of [[1,1],[2,2]]) {
    await key('Digit'+i);
    await get('#shop-buy').click();
    await page.waitForFunction(n=>document.querySelectorAll('#shop-bag li').length===n && document.querySelector('#shop-message').textContent.includes('담았습니다'),n);
  }
  const paid = await bag();
  assert.equal(paid.coins,earned-21);
  await key('Escape');
  await get('#shop').waitFor({state:'hidden'});
  await page.reload();
  await page.waitForFunction(() => window.__world?.ready,null,{timeout:120000});
  if (await get('#start').isVisible()) await get('#start button').click();
  await key('Escape');
  await get('#settings-inventory-tab').click();
  const loaded = () => page.waitForFunction(()=>document.querySelector('#inv-stage canvas') && !document.getElementById('inv-status').textContent);
  await loaded();
  assert.match(await get('#inv-name').innerText(), /샌드위치/);
  assert.match(await get('#inv-shop').innerText(),/포비/);
  await photo('inventory');
  await get('#inv-next').click(); await loaded();
  assert.match(await get('#inv-name').innerText(), /플레인/);
  await key('ArrowLeft'); await loaded();
  assert.match(await get('#inv-name').innerText(), /샌드위치/);
  await get('#settings-keys-tab').click();
  assert.match(await bind.innerText(),/J/);
  await get('[data-key-reset]').click();
  assert.match(await bind.innerText(),/F/);
  assert.deepEqual(errors,[]);
  console.log('OK street traffic, initial slot, cash pickup, configurable boarding, map, checkout, persistent 3D inventory');
} finally {
  await browser?.close();
  server.close();
}

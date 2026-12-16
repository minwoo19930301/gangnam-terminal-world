// node tests/object-inventory.mjs — purchased furniture, street pickup and inventory recovery.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const server = await serve();
const browser = await chromium.launch({channel:'chromium',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
try {
  const page = await browser.newPage({viewport:{width:1150,height:790}});
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
  const shot = async name => {
    if (!process.env.GTW_SHOTS) return;
    await fs.mkdir(process.env.GTW_SHOTS,{recursive:true});
    await page.screenshot({path:process.env.GTW_SHOTS+'/'+name+'.png'});
  };
  const ready = async () => {
    await page.waitForFunction(()=>window.__world?.ready,null,{timeout:120000});
    if (await page.locator('#start').isVisible()) await page.locator('#start button').click();
    await page.evaluate(()=>__world.setTimeMode('day'));
    await page.waitForFunction(()=>__world.player.grounded && !__world.player.fly);
  };
  const inventory = async () => {
    await page.keyboard.press('Escape');
    await page.locator('#settings-inventory-tab').click();
    await page.waitForFunction(()=>document.querySelector('#inv-balance').textContent);
  };
  const change = async button => {
    await button.click();
    await page.waitForFunction(()=>!document.querySelector('#settings-inventory').hasAttribute('aria-busy'));
  };
  const rendered = count => page.waitForFunction(n => {
    const objects = __world.scene.getObjectByName('거리의 내 물건');
    return objects?.children.length===n && objects.children.every(o=>o.getObjectByName('piano'));
  },count);
  // Purchase through the actual counter, then leave one copy on that floor.
  const base = 'http://127.0.0.1:'+server.address().port+'/?view=3&fixedres=1';
  await page.goto(base+'#/shinsegae/10F');
  await ready();
  await page.keyboard.press('m');
  await page.locator('#map-search').fill('피아노');
  await page.locator('#map-results button').filter({hasText:'야마하'}).click();
  await page.locator('.gt-teleport').click();
  await page.waitForFunction(()=>document.getElementById('prompt').textContent.includes('야마하'));
  await page.keyboard.press('KeyE');
  await page.waitForSelector('#shop[open]');
  const readBag = () => page.evaluate(async ()=>(await import('/js/shopping/wallet.js')).readBag());
  const before = (await readBag()).coins;
  await page.locator('#shop-buy').click();
  await page.waitForFunction(()=>document.querySelector('#shop-message').textContent.includes('담았습니다'));
  const first = await readBag();
  const name = first.items[0].name, balance = first.coins - (before-first.coins);
  assert.match(name,/P-225/);
  assert.ok(first.coins < before);
  await page.locator('#shop-buy').click();
  await page.waitForFunction(()=>!document.querySelector('#shop-buy').disabled);
  await page.keyboard.press('KeyE');
  await page.waitForSelector('#shop[open]',{state:'detached'});
  async function checkBag(carried) {
    const bag = await readBag();
    const feedback = await page.locator('#inv-feedback').textContent();
    assert.equal(bag.coins,balance);
    assert.equal(bag.placed.length,2-carried,feedback);
    assert.equal(bag.items.length,carried ? 1 : 0);
    if (carried) assert.equal(bag.items[0].count,carried);
    if (await page.locator('#settings-inventory').isVisible()) {
      assert.equal(await page.locator('#inv-count').innerText(),String(carried));
    }
    assert.equal(new Set(bag.placed.map(entry=>entry.id)).size,bag.placed.length);
    for (const item of [...bag.items,...bag.placed.map(entry=>entry.item)]) {
      assert.equal(item.shape,'piano');
      assert.equal(item.name,name);
      assert.equal(item.merchant,'야마하');
    }
    for (const entry of bag.placed) assert.equal(entry.item.count,1);
    return bag.placed;
  }

  const place = page.locator('#inv-place');
  await inventory();
  await checkBag(2);
  assert.equal(await page.locator('#inv-wear').isVisible(),false);
  await page.waitForFunction(()=>document.querySelector('#inv-stage canvas') && !document.querySelector('#inv-status').textContent);
  assert.equal(await place.innerText(),'꺼내 놓기');
  assert.match(await page.locator('#inv-strip').innerText(),/P-225.*× 2/);
  await shot('piano-bag');
  await change(place);
  const [inside] = await checkBag(1);
  assert.match(inside.location, /야마하.*10F/);
  await page.keyboard.press('Escape');
  await rendered(1);
  // The route hash persists a teleport on the next two-second position update.
  await page.waitForFunction(()=> {
    const {x,y,z} = __world.player;
    return location.hash.includes('p='+[x,y,z].map(n=>n.toFixed(1)).join(','));
  });
  await page.reload();
  await ready();
  await rendered(1);
  await page.waitForFunction(()=>document.querySelector('#prompt').textContent.includes('줍기'));
  await page.keyboard.press('KeyE');
  await rendered(0);
  await checkBag(2);
  await inventory();
  await change(place);
  await rendered(1);

  // Change scenes, recover from the inventory and reject mid-air placements.
  await page.goto(base+'&traffic=0#/street?p=29,0.15,-116.5,-60,-18');
  await ready();
  await rendered(0);
  await page.keyboard.press('KeyG');
  await page.waitForFunction(()=>__world.player.fly);
  await inventory();
  await change(page.locator('#inv-placed button'));
  await checkBag(2);
  await change(place);
  assert.match(await page.locator('#inv-feedback').innerText(),/바닥/);
  await checkBag(2);
  await page.keyboard.press('Escape');
  await page.keyboard.press('KeyG');
  await page.waitForFunction(()=>__world.player.grounded && !__world.player.fly);
  await inventory();
  await change(place);
  const saved = await checkBag(1);
  await page.keyboard.press('Escape');
  await rendered(1);
  // Check the rendered Yamaha GLB at furniture scale, not just a saved record.
  const size = await page.evaluate(async () => {
    const {Box3,Vector3} = await import('three');
    const piano = __world.scene.getObjectByName('거리의 내 물건').children[0];
    return new Box3().setFromObject(piano).getSize(new Vector3()).toArray();
  });
  assert.ok(Math.max(...size)>1 && size[1]>.6 && size[1]<1.2,'Piano size '+size);
  await page.waitForFunction(()=>document.querySelector('#prompt').textContent.includes('줍기'));
  await shot('piano-street');

  await page.reload();
  await ready();
  await rendered(1);
  assert.deepEqual(await checkBag(1),saved);
  await page.waitForFunction(()=>document.querySelector('#prompt').textContent.includes('줍기'));
  await page.keyboard.press('KeyE');
  await rendered(0);
  await checkBag(2);

  // Set down both copies at separate positions. Empty bags must still
  // allow recovery and each button should reclaim exactly one copy.
  await inventory();
  await change(place);
  await checkBag(1);
  await page.keyboard.press('Escape');
  await page.evaluate(()=>{ __world.player.yaw+=Math.PI; });
  await inventory();
  await change(place);
  await checkBag(0);
  await rendered(2);
  await page.keyboard.press('Escape');
  // The inventory can retrieve objects that are outside the street prompt's reach.
  await page.evaluate(()=>__world.player.teleport(36,.15,-116.5,0));
  await page.waitForFunction(()=>__world.player.grounded && !__world.placements.nearest());
  await inventory();
  await shot('piano-recovery');
  const labels = await page.locator('#inv-placed small').allTextContents();
  assert.equal(new Set(labels).size,2);
  const recover = page.locator('#inv-placed').getByRole('button',{name:/P-225.*인벤토리에 넣기/});
  assert.equal(await recover.count(),2);
  assert.ok(await recover.first().isVisible(),'Recovery should be visible with an empty bag');
  await change(recover.first());
  await checkBag(1);
  await rendered(1);
  assert.equal(await recover.count(),1);
  assert.ok(await recover.isVisible());
  await page.setViewportSize({width:390,height:844});
  assert.ok(await page.locator('#settings').evaluate(el=>el.scrollWidth<=el.clientWidth));
  await shot('piano-mobile');
  await change(recover);
  await checkBag(2);
  await rendered(0);
  assert.equal(await page.locator('#inv-placed').isVisible(),false);
  assert.ok(await place.isVisible());
  await shot('piano-returned');
  assert.deepEqual(errors,[]);
  console.log('OK: Yamaha P-225 counter, two copies, indoor and street placement, reload, pickup, empty bag recovery and unchanged coins');
} finally {
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}

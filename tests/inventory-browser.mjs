// Use the same catalog, wallet and item models as checkout. shopping.mjs
// separately covers discovery and payment from each shop's interactive zone.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const server = await serve(0);
const browser = await chromium.launch({channel:'chromium',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
try {
  const page = await browser.newPage({viewport:{width:1150,height:790}});
  await page.route('https://fonts.googleapis.com/**',r=>r.fulfill({body:'',contentType:'text/css'}));
  const errors = [];
  page.on('pageerror',err=>errors.push(err.message));
  const get = id => page.locator('#'+id);
  const shot = async name => {
    if (!process.env.GTW_SHOTS) return;
    await fs.mkdir(process.env.GTW_SHOTS,{recursive:true});
    await page.screenshot({path:process.env.GTW_SHOTS+'/'+name+'.png'});
  };
  async function ready() {
    await page.waitForFunction(()=>window.__world?.ready,null,{timeout:120000});
    if (await get('start').isVisible()) await page.locator('#start button').click();
    await page.evaluate(()=>__world.setTimeMode('day'));
    await page.waitForFunction(()=>__world.player.grounded && !__world.player.fly);
  }
  async function inventory() {
    await page.keyboard.press('Escape');
    await get('settings-inventory-tab').click();
    await page.waitForFunction(()=>document.getElementById('inv-balance').textContent);
  }
  async function selected() {
    await page.waitForFunction(()=>document.querySelector('#inv-stage canvas') && !document.getElementById('inv-status').textContent);
  }
  const bag = () => page.evaluate(async ()=>(await import('/js/shopping/wallet.js')).readBag());
  const look = () => page.evaluate(async ()=>(await import('/js/shopping/wallet.js')).getLook());
  async function action(id) {
    await get(id).click();
    await page.waitForFunction(()=>!document.getElementById('settings-inventory').hasAttribute('aria-busy'));
  }
  const url = 'http://127.0.0.1:'+server.address().port+'/?view=3&fixedres=1&traffic=0#/street?p=29,0.15,-116.5,-60';
  await page.goto(url);
  await ready();
  assert.equal((await look()).jacket,false);
  await page.waitForFunction(()=>__world.character.avatar?.state.style === 'minjun');
  await page.keyboard.down('ControlLeft');
  await page.waitForFunction(()=>__world.player.crouch === 1);
  await page.keyboard.up('ControlLeft');
  await page.waitForFunction(()=>__world.player.crouch === 0);
  await page.keyboard.press('Space');
  await page.waitForFunction(()=>__world.character.avatar.ch.jump);
  await page.waitForFunction(()=>__world.player.grounded);
  await inventory();
  await action('inv-female');
  assert.equal((await look()).female,true);
  await page.keyboard.press('Escape');
  await page.evaluate(async () => {
    const {findMerchant} = await import('/js/shopping/catalog.js');
    const {buyItem} = await import('/js/shopping/wallet.js');
    for(const [name,floor] of [['골든듀','1F'],['바비 브라운','1F'],['릭오웬스','3F'],['라이카','6F']]) {
      const item = findMerchant(name,'shinsegae',floor).items[0];
      const {paid} = await buyItem(name,item,{place:'shinsegae',floor});
      if (!paid) throw new Error('Unpaid '+name);
    }
  });
  await inventory();
  await selected();
  assert.match(await get('inv-name').innerText(),/라이카/);
  assert.equal(await get('inv-wear').isVisible(),false);
  for (const slot of ['jacket','makeup','necklace']) {
    await action('inv-next');
    await selected();
    assert.equal(await get('inv-try').getAttribute('aria-pressed'),'true');
    assert.equal((await look())[slot],false, 'Trying on a purchase must not equip it.');
    const canvas = get('inv-stage').locator('canvas');
    assert.equal(await canvas.count(),1);
    if (slot === 'jacket') {
      const preview = await canvas.screenshot();
      await page.locator('#inv-modes [data-show=current]').click(); await selected();
      assert.ok(!(await canvas.screenshot()).equals(preview),'The fitting room should show the new outfit.');
      await page.locator('#inv-modes [data-show=product]').click(); await selected();
      assert.equal(await get('inv-stage').getAttribute('data-avatar'),'false');
      await action('inv-try'); await selected();
    }
    if (slot === 'makeup') {
      assert.equal(await page.locator('#inv-camera [data-frame=face]').getAttribute('aria-pressed'),'true');
      await shot('lip-preview');
      await action('inv-male'); await selected();
      assert.equal(await get('inv-try').getAttribute('aria-pressed'),'true');
      assert.equal((await look()).makeup,false);
      await action('inv-female'); await selected();
    }
    await action('inv-wear');
    assert.equal((await look())[slot],true);
    await selected();
  }
  await action('inv-male');
  assert.equal((await look()).female,false);
  assert.equal((await look()).makeup,true);
  await action('inv-female');
  await selected();
  await shot('wardrobe');
  await action('inv-next');
  await selected();
  await action('inv-place');
  const original = await bag();
  assert.equal(original.placed.length,1,await get('inv-feedback').innerText());
  assert.equal(original.items.length,3);
  assert.equal(original.placed[0].item.model,'assets/models/shopping-goods/leica-q3.glb');
  await page.keyboard.press('Escape');
  const rendered = () => page.waitForFunction(()=>__world.scene.getObjectByName('거리의 내 물건')?.children.length===1);
  await rendered();
  const dressed = async () => {
    await page.waitForFunction(() => {
      const av = __world.character.avatar;
      return av?.state.style === 'jacket-f' && av.state.look.makeup && av.group.getObjectByName('pendant')?.visible;
    });
    assert.equal(await page.evaluate(() => __world.character.avatar.group.getObjectsByProperty('name','hero_body').length),3);
  };
  await dressed();
  await shot('placed');
  await page.reload();
  await ready();
  await rendered();
  await dressed();
  const restored = await look();
  for(const key of ['female','jacket','makeup','necklace']) assert.equal(restored[key],true);
  assert.deepEqual((await bag()).placed,original.placed);
  await page.waitForFunction(()=>document.querySelector('#prompt').textContent.includes('줍기'));
  await page.keyboard.press('KeyE');
  await page.waitForFunction(()=>!__world.scene.getObjectByName('거리의 내 물건').children.length);
  assert.equal((await bag()).items.length,4);
  assert.equal((await bag()).coins,original.coins);
  // Competing pickup attempts may only consume one entry.
  const outcomes = await page.evaluate(async () => {
    const {placeItem,takeItem,readBag} = await import('/js/shopping/wallet.js');
    const {items} = await readBag();
    const {result} = await placeItem(items.find(i=>i.shape==='jewelry'),{x:29,y:0,z:-116,yaw:0,radius:.25});
    const attempts = await Promise.allSettled([takeItem(result),takeItem(result)]);
    return attempts.map(r=>r.status).sort();
  });
  assert.deepEqual(outcomes,['fulfilled','rejected']);
  assert.equal((await look()).necklace,false);
  await page.waitForFunction(()=>!__world.character.avatar.group.getObjectByName('pendant').visible);
  assert.equal((await bag()).items.length,4);
  // Generate ordinary walking steps, separated by a teleport and flight.
  await page.evaluate(() => {
    const {player:p, placements:world} = __world;
    const saved = p.x;
    for (let i=0;i<360;i++) { p.x += .3; world.update(.05); }
    p.x = saved; world.update(.05);
    p.fly = true;
    for (let i=0;i<360;i++) { p.x -= .3; world.update(.05); }
    p.x = saved; p.fly = false;
  });
  assert.equal((await bag()).coins,original.coins + 15);
  await page.setViewportSize({width:390,height:844});
  await inventory(); await selected();
  assert.equal(await page.locator('#inv-modes [data-show=current]').getAttribute('aria-pressed'),'true');
  assert.equal(await get('inv-try').isVisible(),true, 'Recovered necklace must not be worn on reopen.');
  await shot('wardrobe-mobile');
  assert.equal(await get('settings').evaluate(e=>e.scrollWidth<=e.clientWidth),true);
  await page.keyboard.press('Escape');

  // A second trip layers clothes, jewellery and base cosmetics over the
  // original jacket and lipstick. Removing base cosmetics keeps the lipstick.
  const purchases = await page.evaluate(async () => {
    const {findMerchant,gotoDirectoryEntries} = await import('/js/shopping/catalog.js');
    const {buyItem,slotOf} = await import('/js/shopping/wallet.js');
    const items = [];
    for (const [name,floor,slot] of [
      ['SK-Ⅱ','1F','complexion'], ['로로피아나','2F','shoes'], ['CFCL','3F','bottom'],
      ['스톤헨지','1M','bracelet'], ['까르띠에','2F','watch'], ['스피넬리킬콜린','1F','earrings'],
      ['레이벤 선글라스','1F','glasses'], ['헬렌카민스키','2F','hat'], ['메시카','1F','ring'],
      ['아크네스튜디오','3F','scarf'],
    ]) {
      const item = findMerchant(name,'shinsegae',floor).items.find(line => slotOf(line) === slot);
      if (!item || !(await buyItem(name,item,{place:'shinsegae',floor})).paid) throw new Error('Missing purchase '+slot);
      items.push({slot,name:item.name});
    }
    const clip = gotoDirectoryEntries().find(entry => entry.units.includes('A-015'));
    const hairclip = clip.merchant.items.find(item => item.shape === 'hairclip');
    if (!(await buyItem(clip.name,hairclip,{place:'gotomall',floor:'B1',unit:'A-015'})).paid) throw new Error('Missing hairclip');
    items.push({slot:'hairclip',name:hairclip.name});
    return items;
  });
  const balance = (await bag()).coins;
  await inventory(); await selected();
  const category = async id => {
    await page.locator('#inv-filters [data-filter='+id+']').click();
    await selected();
  };
  await category('beauty');
  assert.equal(await get('inv-strip').locator('button').count(),2);
  for (const {slot,name} of purchases) {
    if (['shoes','bottom','hat'].includes(slot)) await category(slot);
    if (['bracelet','ring'].includes(slot)) await category('jewels');
    await get('inv-strip').locator('button').filter({hasText:name}).first().click();
    await selected();
    assert.equal((await look())[slot],false);
    await action('inv-wear'); await selected();
    assert.equal((await look())[slot],true);
    if (['ring','scarf','hairclip'].includes(slot)) await shot(slot+'-mobile');
    assert.equal((await look()).makeup,true);
  }
  assert.equal(await get('inv-stage').locator('canvas').count(),1);
  assert.equal(await get('settings').evaluate(e=>e.scrollWidth<=e.clientWidth),true);
  // Jump out of the current filter through the equipped clothing row.
  await get('inv-look').getByText('상의',{exact:true}).click(); await selected();
  assert.match(await get('inv-name').innerText(),/재킷/);
  assert.equal(await get('inv-wear').getAttribute('aria-pressed'),'true');
  await get('inv-look').getByText('베이스',{exact:true}).click(); await selected();
  await action('inv-wear'); await selected();
  assert.equal((await look()).complexion,false);
  assert.equal((await look()).makeup,true);
  await action('inv-wear'); await selected();
  assert.equal((await bag()).coins,balance);
  await page.setViewportSize({width:1150,height:790});
  await shot('makeup');
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>__world.character.avatar?.state.look?.ring);
  const current = await look();
  await page.reload(); await ready();
  await page.waitForFunction(()=>__world.character.avatar?.state.look?.ring);
  assert.deepEqual(await look(),current);
  for (const {slot} of purchases) assert.equal(current[slot],true);
  assert.deepEqual(errors,[]);
  console.log('OK: catalog, two avatars, preview, 14 equipment slots, filters, placement, persistence, pickup, concurrent recovery, mobile');
} finally {
  await browser.close();
  await new Promise(r=>server.close(r));
}

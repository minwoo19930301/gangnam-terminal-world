// node tests/food-health.mjs · set FOOD_URL to test a deployed copy.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {serve} from './serve.mjs';
import {foodInfo} from '../js/shopping/food.js';
import {createHealth} from '../js/health.js';
import {findMerchant} from '../js/shopping/catalog.js';

for (const shape of ['rawmeat','pettreatpouch','bottle','bowl','nbdishsoap','packets','winebottle','lipstick']) {
  assert.equal(foodInfo({shape}),null);
}
for (const [name,place,gain] of [['키쿠카와','centralcity',40],['치폴레','centralcity',25],['도제','shinsegae',25],['동경라멘학교','shinsegae',40],['고래사어묵','shinsegae',40],
  ['노브랜드 · 과자','gyeongbu',15],['다이소 스낵 · 간식','gyeongbu',15],['신세계 마켓','shinsegae',15]]) {
  assert.equal(foodInfo(findMerchant(name,place,'B1').items[0]).points,gain,name);
}
// A denied storage permission must not disable combat or healing.
const hp=createHealth({value:100,max:100},{},{});
hp.damage(25);
assert.equal(hp.heal(40),25);
hp.damage(100);
assert.equal(hp.heal(15),0);
hp.respawn();
assert.equal(hp.value,100);

const local = !process.env.FOOD_URL;
const server = local ? await serve() : null;
const base = process.env.FOOD_URL ?? 'http://127.0.0.1:'+server.address().port+'/';
const browser=await chromium.launch({channel:'chromium',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
try {
  const page=await browser.newPage({viewport:{width:1080,height:760}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const text=id=>page.locator('#'+id).innerText();
  const click=id=>page.locator('#'+id).click();
  const shot=async name=>{
    if (process.env.FOOD_SHOTS) await page.screenshot({path:process.env.FOOD_SHOTS+'/'+name+'.png'});
  };
  async function enter(route,shop) {
    const url=new URL(base);
    url.searchParams.set('fixedres','1');
    url.searchParams.set('traffic','0');
    url.hash='/'+route;
    await page.goto(url.href);
    await page.waitForFunction(()=>window.__world?.ready,null,{timeout:120000});
    await page.locator('#start').evaluate(b=>{if(!b.classList.contains('hidden'))b.click();});
    await page.waitForFunction(name=>document.querySelector('#prompt').textContent.includes(name),shop);
    await shot('floor-'+route.split('?')[0].replace('/','-'));
    await page.keyboard.press('KeyE');
    await page.waitForSelector('#shop[open] #shop-buy:enabled');
    await page.waitForFunction(()=>document.querySelector('#product-stage canvas') && !document.querySelector('#model-status').textContent);
    assert.match(await text('shop-title'),new RegExp(shop));
  }
  const expectHP=async value=>{
    await page.waitForFunction(n=>__world.character.response.health===n,value,{timeout:5000});
    assert.equal(await page.locator('#stamina').isVisible(),value<100);
  };
  async function inventory() {
    await page.keyboard.press('Escape');
    await click('settings-inventory-tab');
    await page.waitForSelector('#inv-strip button');
  }
  async function eat(value) {
    await click('inv-eat');
    await expectHP(value);
    await page.waitForFunction(()=>!document.querySelector('#settings-inventory').hasAttribute('aria-busy'));
    assert.match(await text('inv-feedback'),/체력 \+/);
  }
  await page.addInitScript(()=>{
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded','1');
      sessionStorage.setItem('gtw.health','50');
    }
  });
  await enter('gyeongbu/B1?p=193.34,-4,-124.88,20.8,-12','다이소 스낵');
  await expectHP(50);
  assert.match(await text('shop-health'),/50 → 65/);
  await shot('daiso-chips');
  for (const count of [1,2]) {
    await click('shop-buy');
    await page.waitForFunction(n=>document.querySelector('#shop-bag').textContent.includes('× '+n),count);
  }
  await expectHP(50);
  await click('shop-eat');
  await expectHP(65);
  assert.match(await text('shop-balance'),/985/);
  assert.match(await page.locator('#shop-bag').textContent(),/감자칩 × 2/);
  await click('shop-close');
  await inventory();
  await shot('bag');
  await eat(80);
  assert.equal(await text('inv-count'),'1');
  await eat(95);
  assert.equal(await text('inv-count'),'0');
  await page.keyboard.press('Escape');
  await enter('gyeongbu/1F?p=182.09,0,-105.52,20.8,-8','다이소 강남고속버스터미널2호점');
  await expectHP(95);
  assert.match(await text('shop-eat'),/마시기/);
  assert.match(await text('shop-health'),/95 → 100/);
  await shot('water');
  await click('shop-eat');
  await expectHP(100);
  assert.match(await text('shop-message'),/체력 \+5 /);
  assert.equal(await page.locator('#shop-eat').isDisabled(),true);
  assert.match(await text('shop-balance'),/982/);
  await click('shop-buy');
  await page.waitForFunction(()=>document.querySelector('#shop-bag').textContent.includes('생수'));
  await page.locator('#shop-items button').filter({hasText:'볼펜'}).click();
  assert.equal(await page.locator('#shop-eat').isVisible(),false);
  await click('shop-buy');
  await page.waitForFunction(()=>document.querySelector('#shop-bag').textContent.includes('볼펜'));
  await click('shop-close');
  await inventory();
  await page.locator('#inv-filters [data-filter=food]').click();
  assert.equal(await page.locator('#inv-strip button').count(),1);
  assert.equal(await page.locator('#inv-eat').isDisabled(),true);
  assert.equal(await page.locator('#inv-place').isEnabled(),true);
  assert.match(await text('inv-balance'),/976/);
  // Simultaneous attempts on the last drink must commit exactly once.
  const race=await page.evaluate(async()=>{
    const {readBag,consumeItem}=await import('./js/shopping/wallet.js');
    const {items}=await readBag();
    const water=items.find(i=>i.shape==='springwater');
    const hp={value:75,max:100,heal(n){this.value+=n;return n;}};
    const results=await Promise.allSettled([
      consumeItem(items.find(i=>i.name.includes('볼펜')),hp),
      consumeItem({name:'피자',shape:'pizza',price:977},hp,true),
      consumeItem(water,hp),consumeItem(water,hp),
    ]);
    const bag=await readBag();
    return {hp:hp.value,coins:bag.coins,items:bag.items.map(i=>i.name),
      paid:results.map(r=>r.status==='fulfilled'?r.value.paid:null)};
  });
  assert.equal(race.hp,85);
  assert.equal(race.coins,976);
  assert.equal(race.items.length,1);
  assert.match(race.items[0],/볼펜/);
  assert.deepEqual(race.paid,[null,false,true,null]);
  assert.deepEqual(errors,[]);
  console.log('OK: B1 Daiso, stacking, eating, floor change, 1F Daiso, capped healing, full health, food filter, placement and coins');
} finally {
  await browser.close();
  server?.close();
}

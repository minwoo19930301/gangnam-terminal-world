// The same shop should be reachable before and after entering the mall.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {serve} from './serve.mjs';
import {findMerchant} from '../js/shopping/catalog.js';
import {itemKey, slotOf} from '../js/shopping/wardrobe.js';
import {restoreCut} from '../js/shopping/legacy-cuts.js';

for (const [merchant,floor,old,cut,place='shinsegae'] of [
  ['슬로웨어','7F','jeans','trousers'], ['루이까스텔','5F','jacket','vest','newcore'],
  ['마인','5F','knitwear','cardigan'], ['틸아이다이','5F','jacket','coat'],
  ['뷰오리','5F','jacket','hoodie'], ['파타고니아 키즈','10F','jacket','puffer'],
]) {
  const item = findMerchant(merchant,place,floor).items[0];
  assert.equal(item.shape,cut);
  const line = {merchant,place,floor,name:item.name,shape:old,count:2};
  const key = itemKey(line);
  restoreCut(line);
  restoreCut(line);
  assert.equal(line.shape,item.shape);
  assert.equal(slotOf(line),slotOf({shape:old}));
  assert.equal(itemKey(line),key);
  assert.equal(line.count,2);
}
const untouched = {name:'테일러드 재킷',shape:'jacket'};
restoreCut(untouched);
assert.equal(untouched.shape,'jacket');

const server = process.env.APPAREL_URL ? null : await serve();
const browser = await chromium.launch({channel:'chromium',args:['--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu']});
try {
  const page = await browser.newPage({viewport:{width:1070,height:710}});
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const url = new URL(process.env.APPAREL_URL ?? 'http://127.0.0.1:'+server.address().port+'/');
  url.searchParams.set('q','low');
  url.searchParams.set('traffic','0');
  url.hash='/newcore/3F';
  await page.goto(url.href,{waitUntil:'domcontentloaded'});
  async function ready() {
    await page.waitForFunction(() => window.__world?.ready, null, {timeout:120000});
    if (await page.locator('#start').isVisible()) await page.locator('#start').click();
  }
  async function shot(name) {
    if (process.env.APPAREL_SHOTS) await page.screenshot({path:process.env.APPAREL_SHOTS+'/'+name+'.png'});
  }
  await ready();
  const input = page.locator('#map-search');
  const result = name => page.locator('#map-results button').filter({hasText:name});
  await page.setViewportSize({width:390,height:844});
  await page.keyboard.press('Escape');
  await page.locator('#settings-inventory-tab').click();
  const skirtsLink = page.locator('#inv-find [data-query="치마"]');
  await skirtsLink.click();
  await input.waitFor({state:'visible'});
  assert.equal(await input.inputValue(),'치마');
  await shot('search-mobile');
  await page.keyboard.press('Escape');
  await skirtsLink.waitFor({state:'visible'});
  await page.setViewportSize({width:1070,height:710});
  await page.locator('#inv-find [data-query="바지"]').click();
  assert.equal(await input.inputValue(),'바지');
  await input.fill('하의');
  const local = result('오브제');
  await local.first().waitFor();
  assert.equal(await local.count(),1);
  assert.match(await local.innerText(), /플리츠 플레어 스커트.*스트레이트 팬츠/);
  for (const [term,shop] of [['치마','5PM'],['하의','세느강'],['반바지','이쁘다'],['모자','사치'],['후드티','홍(hong)']]) {
    await input.fill(term);
    assert.equal(await result(shop).count(),1,term+' / '+shop);
    assert.equal(await result('참치마요').count(),0);
  }
  async function visit(query,name,unit) {
    await input.fill(query);
    const button = result(name);
    assert.equal(await button.count(),1,name+' must have only one destination');
    assert.match(await button.innerText(),new RegExp(unit));
    await button.click();
    await page.locator('.gt-teleport').click();
    await page.waitForURL(/#\/gotomall\/B1/);
    await ready();
    await page.waitForFunction(n=>document.querySelector('#prompt').textContent.includes(n),name);
    await page.waitForTimeout(700);
    await shot(unit);
    await page.keyboard.press('KeyE');
    await page.waitForSelector('#shop[open] #shop-buy:enabled');
    assert.match(await page.locator('#shop-floor').textContent(),new RegExp(unit));
  }
  async function buy(name,shape) {
    await page.locator('#shop-items button').filter({hasText:name}).click();
    await page.waitForFunction(()=>!document.querySelector('#model-status').textContent);
    await page.locator('#shop-wear').click();
    await page.waitForFunction(()=>document.querySelector('#shop-wear').textContent.includes('해제') &&
      !document.querySelector('#model-status').textContent);
    const worn = await page.evaluate(async()=>(await import('./js/shopping/wallet.js')).getLook().bottomShape);
    assert.equal(worn,shape);
    await shot(shape);
  }
  await visit('치마','5PM','B-059');
  await buy('스커트','skirt');
  await buy('청바지','jeans');
  await page.keyboard.press('Escape');
  await page.keyboard.press('m');
  await input.fill('치마');
  assert.equal(await result('5PM').count(),1);
  assert.equal(await result('참치마요').count(),0);
  await input.fill('참치마요');
  assert.ok(await result('참치마요').count()>0);
  await visit('바지','세느강','C-004');
  await buy('바지','trousers');
  await page.keyboard.press('Escape');
  await page.evaluate(()=>{
    const board=__world.K._.interactables.find(i=>i.shopDirectory);
    __world.player.teleport(board.x,board.y,board.z,0);
  });
  await page.waitForFunction(()=>document.querySelector('#prompt').textContent.includes('고투몰 매장 안내'));
  await page.keyboard.press('KeyE');
  await page.locator('#guide-query').fill('치마');
  const skirts = await page.locator('#guide-results button span').allInnerTexts();
  assert.ok(skirts.length>1 && skirts.every(name=>name.includes('스커트')));
  await page.locator('#guide-query').fill('반바지');
  assert.equal(await page.locator('#guide-results button').filter({hasText:'C-016'}).count(),1);
  assert.deepEqual(errors,[]);
  console.log('Apparel search: mobile results, remote/store arrivals, GotoMall guide and three different bottoms passed.');
} finally {
  await browser.close();
  server?.close();
}

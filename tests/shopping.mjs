// Exercise shopping through normal floor links, gameplay inputs and a persistent player wallet.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';
import { findMerchant, createShopLookup } from '../js/shopping/catalog.js';

assert.equal(findMerchant('프라다','shinsegae','4F').items[0].shape,'shoe');
assert.equal(findMerchant('프라다','shinsegae','2F').items[0].shape,'handbag');
assert.equal(findMerchant('루이비통','shinsegae','4F').name, '루이비통 슈즈');
assert.equal(findMerchant('디올','shinsegae','6F').name, '디올 남성');
assert.equal(createShopLookup()({place:'gotomall',name:'통로',sub:'C-018'}),null);
assert.equal(createShopLookup()({place:'gotomall',name:'스토리지21',sub:'D-069·070 · 여성의류'}).zone.unit,'D-069·070');
assert.ok(findMerchant('하트타임','banpo_shoppingtown','B1').items.some(i => i.name === '돼지김치볶음밥'));
assert.equal(findMerchant('고디바크레페','shinsegae','B1').items[0].shape,'crepe');
assert.ok(findMerchant('CU 반포한강공원','hangang','1층'));
assert.equal(findMerchant('CU 반포한강공원','hangang','2층'),null);
assert.equal(findMerchant('도제','shinsegae','B1').items[0].name,'대왕 유부초밥 4구');
assert.equal(findMerchant('도제','gotomall','B1'),null);
assert.deepEqual(findMerchant('고메시푸드','shinsegae','B1').items, []);
assert.equal(findMerchant('와인셀라','centralcity','1F').items[0].shape,'winebottle');
assert.equal(findMerchant('와인셀라','centralcity','1M'),null);
const gotomallShop = (name,sub) => createShopLookup()({place:'gotomall',floor:'B1',name,sub});
assert.equal(gotomallShop('COMPOSE COFFEE','동편 푸드코트').merchant.items[0].name,'아메리카노');
assert.deepEqual(gotomallShop('젠틀맨 (coffee)','B-027 · 위치 추정').merchant.items, []);
assert.match(gotomallShop('젠틀맨 (coffee)','B-027 · 위치 추정').label, /점포 안내/);
assert.equal(gotomallShop('신데렐라','A-001 · 여성의류').merchant.items[0].shape,'stripedshirt');
assert.equal(gotomallShop('신데렐라','C-005 · 신발').merchant.items[0].shape,'shoe');
assert.equal(gotomallShop('인스타일','A-057·058 · 위치 추정').merchant.items[0].shape,'cardigan');
assert.equal(gotomallShop('비전홈패션','A-117 · 위치 추정').zone.approximate,true);
assert.equal(gotomallShop('침구·이불','A-001').merchant.name,'침구·이불');
assert.deepEqual(gotomallShop('pang pang','').merchant.items.map(i => i.shape),['shirt','knitwear']);
assert.ok(gotomallShop('구두·신발','B-046').merchant.items.some(i => i.shape === 'shoe'));

const server = await serve();
const base = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
try {
  const context = await browser.newContext({ viewport: { width: 1100, height: 720 } });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  async function enter(hash) {
    await page.goto(base + '/?fixedres=1#/' + hash);
    await page.waitForFunction(() => window.__world?.ready, null, {timeout: 120000});
    await page.locator('#start').evaluate(e => { if (!e.classList.contains('hidden')) e.click(); });
  }
  async function shop(name, input = 'KeyE') {
    await page.waitForFunction(n => document.getElementById('prompt').textContent.includes(n), name);
    if (input === 'tap') await page.locator('#btn-use').dispatchEvent('click');
    else await page.keyboard.press(input);
    await page.waitForSelector('#shop[open]');
    await page.waitForFunction(() => document.querySelector('#shop-buy').disabled === false);
    await page.waitForFunction(() => document.querySelector('#product-stage canvas') && document.querySelector('#model-status').textContent === '');
  }
  async function visitByProduct(query, store) {
    await page.keyboard.press('m');
    await page.locator('#map-search').fill(query);
    const result = page.locator('#map-results button').filter({hasText:store});
    assert.equal(await result.count(), 1, query + ' / ' + store);
    await result.click();
    await page.locator('.gt-teleport').click();
    await page.waitForSelector('#map-full', {state:'hidden'});
  }
  async function photo(file) {
    if (!process.env.SHOP_SHOTS) return;
    await fs.mkdir(process.env.SHOP_SHOTS, {recursive: true});
    await page.screenshot({path:process.env.SHOP_SHOTS + '/' + file + '.png'});
  }
  await enter('famille/1F?p=-55.95,0,206.56,146');
  await shop('포비');
  assert.match(await page.locator('#shop-product').textContent(), /베이글/);
  const start = await page.locator('#shop-balance').textContent();
  assert.match(start, /1,000/);
  assert.equal(await page.locator('#shop-fit').isVisible(),false);
  assert.equal(await page.locator('#shop-wear').isVisible(),false);
  await photo('fourb');
  await page.keyboard.press('Digit2');
  assert.match(await page.locator('#shop-product').textContent(), /샌드위치/);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('#shop-message').textContent.includes('쇼핑백에 담았습니다'));
  await page.locator('#shop-bag-toggle').click();
  assert.match(await page.locator('#shop-bag').textContent(), /샌드위치 × 1/);
  await page.locator('#shop-buy').click();
  await page.waitForFunction(() => document.querySelector('#shop-bag').textContent.includes('× 2'));
  const balance = await page.locator('#shop-balance').textContent();
  await page.keyboard.press('KeyE');
  await page.waitForSelector('#shop[open]', {state:'detached'});

  // A different shop in the same public atrium, outside the FOURB counter.
  const staff = await page.evaluate(() => __world.K._.interactables.find(i => i.shop === '아그라'));
  assert.ok(staff);
  await page.evaluate(s => __world.player.teleport(s.x,s.y,s.z,0), staff);
  await shop('아그라','tap');
  await page.locator('#shop-bag-toggle').click();
  assert.match(await page.locator('#shop-bag').textContent(), /샌드위치 × 2/);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#shop[open]', {state:'detached'});

  const sharedHall = await page.evaluate(async () => {
    const {createShopLookup} = await import('/js/shopping/catalog.js');
    return __world.K._.zonesList.filter(z => z.name === '포비 · 파미에 중앙광장')
      .sort((a,b) => b.priority-a.priority).map(z => Boolean(createShopLookup()(z)));
  });
  assert.deepEqual(sharedHall, [true,false], 'the common square is not a second coffee shop');

  // Cold start in another building, then use its mapped retail footprint.
  await page.goto('about:blank');
  await enter('shinsegae/6F');
  await visitByProduct('Q3','라이카');
  await shop('라이카');
  assert.match(await page.locator('#shop-product').textContent(), /Q3/);
  assert.equal(await page.locator('#shop-balance').textContent(), balance);
  await page.locator('#shop-bag-toggle').click();
  assert.match(await page.locator('#shop-bag').textContent(), /샌드위치 × 2/);
  await photo('leica');
  await page.goto('about:blank');
  await enter('gotomall/B1');
  await visitByProduct('황동 수세미','틸다블루');
  const atDoor = await page.evaluate(() => {
    const {K,player} = __world;
    const front = K._.interactables.find(i => i.shopZone?.name === '틸다블루');
    return front && Math.hypot(player.x-front.x,player.z-front.z) <= front.r;
  });
  assert.ok(atDoor, 'product search takes the shopper to the numbered storefront');
  await shop('틸다블루');
  await page.locator('#shop-items button').filter({hasText:'황동 수세미'}).click();
  assert.match(await page.locator('#shop-source').getAttribute('href'), /ppak0131\/222968111775/);
  await page.locator('#shop-buy').click();
  await page.locator('#shop-bag-toggle').click();
  await page.waitForFunction(() => /황동 수세미 × 1.*A-125/.test(document.querySelector('#shop-bag').textContent));
  await page.keyboard.press('Escape');
  await page.waitForSelector('#shop[open]', {state:'detached'});
  await visitByProduct('버뮤다팬츠','이쁘다');
  await shop('이쁘다');
  assert.match(await page.locator('#shop-product').textContent(), /버뮤다팬츠/);
  assert.match(await page.locator('#shop-floor').textContent(), /C-016.*방문기/);
  await photo('gotomall-bermudas');
  // Trying on a real store item uses the player without changing the wallet.
  // Charge once on purchase. On a return visit both actions must be free.
  const wardrobe = () => page.evaluate(async () => {
    const { readBag, getLook } = await import('/js/shopping/wallet.js');
    const { coins, items } = await readBag();
    return {coins, count:items.find(row => row.unit === 'C-016' && row.shape === 'bermudas')?.count ?? 0,
      bottom:getLook().bottomShape};
  });
  const fittingReady = () => page.waitForFunction(() => !document.getElementById('model-status').textContent);
  const wear = page.locator('#shop-wear'), fit = page.locator('#shop-fit');
  const product = page.locator('#product-stage canvas');
  const before = await wardrobe();
  const price = parseInt(await page.locator('#shop-buy').textContent(),10);
  const flat = await product.screenshot();
  await fit.click(); await fittingReady();
  assert.equal(await fit.getAttribute('aria-pressed'),'true');
  assert.ok(!(await product.screenshot()).equals(flat),'Mirror must replace the individual product view.');
  assert.deepEqual(await wardrobe(),before);
  await photo('gotomall-try');
  const apply = async label => {
    assert.equal(await wear.textContent(),label);
    await wear.click();
    await page.waitForFunction(previous => document.getElementById('shop-wear').textContent !== previous, label);
    await fittingReady();
  };
  await apply('구매 후 착용');
  const paid = { coins:before.coins-price, count:1, bottom:'bermudas' };
  assert.deepEqual(await wardrobe(),paid);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#shop[open]', {state:'detached'});
  await shop('이쁘다');
  await apply('착용 해제');
  assert.deepEqual(await wardrobe(),{...paid,bottom:undefined});
  await apply('보유 상품 착용');
  assert.deepEqual(await wardrobe(),paid);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#shop[open]', {state:'detached'});
  const unit = await page.evaluate(() => {
    const w = __world, z = w.K._.zonesList.find(z => z.name === '좋은날' && z.sub?.startsWith('C-018'));
    const [x,t] = [0,1].map(i => z.poly.reduce((v,p) => v+p[i],0)/z.poly.length);
    const y = w.phys.support(x,t,z.y0+1).y;
    w.player.teleport(x,y,t,0);
    return {x,y,z:t};
  });
  await shop('좋은날');
  assert.match(await page.locator('#shop-floor').textContent(), /C-018.*위치.*운영사 매장 사진/);
  assert.match(await page.locator('#shop-product').textContent(), /니트/);
  console.log('고투몰 C-018', unit);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#shop[open]', {state:'detached'});
  await page.evaluate(() => {
    const board = __world.K._.interactables.find(i => i.shopDirectory);
    __world.player.teleport(board.x, board.y, board.z, 0);
  });
  await page.waitForFunction(() => document.getElementById('prompt').textContent.includes('고투몰 매장 안내'));
  await page.keyboard.press('KeyE');
  await page.locator('#guide-query').fill('신데렐라');
  assert.equal(await page.locator('#guide-results button').count(), 2);
  await photo('gotomall-directory');
  await page.locator('#guide-results button').filter({hasText:'C-005'}).click();
  await page.waitForFunction(() => !document.querySelector('#shop-buy').disabled);
  assert.match(await page.locator('#shop-product').textContent(), /스니커즈/);
  await page.locator('#shop-buy').click();
  await page.waitForFunction(() => document.querySelector('#shop-message').textContent.includes('쇼핑백에 담았습니다'));
  await page.locator('#shop-bag-toggle').click();
  assert.match(await page.locator('#shop-bag').textContent(), /스니커즈 × 1.*C-005/);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#shop[open]', {state:'detached'});
  assert.equal(await page.locator('#shop-guide[open]').count(), 1);
  await page.locator('#guide-query').fill('C029');
  assert.match(await page.locator('#guide-results').textContent(), /B-029·C-029/);
  await page.locator('#guide-query').fill('A058');
  assert.match(await page.locator('#guide-results').textContent(), /인스타일.*가디건/);
  await page.keyboard.press('Escape');
  await page.waitForSelector('#shop-guide[open]', {state:'detached'});


  // These restaurants sit inside shared retail buildings and use a staff point
  // rather than the entire common hall as their interaction target.
  for (const [route, restaurant, product] of [
    ['banpo_shoppingtown/B1','담은','조랭이떡볶이'],
    ['famille/1F','갓덴스시','가리비'],
    ['gotomall/B1','슈퍼몬스터','수제 튀김'],
  ]) {
    await page.goto('about:blank');
    await enter(route);
    await visitByProduct(product, restaurant);
    await shop(restaurant);
    assert.ok((await page.locator('#shop-items').textContent()).includes(product));
    if (restaurant === '슈퍼몬스터') {
      await page.keyboard.press('Digit2');
      await page.locator('#shop-buy').click();
      await page.waitForFunction(() => document.querySelector('#shop-message').textContent.includes('수제 튀김 1개'));
      await photo('supermonster');
    }
  }

  // Two connections to the same wallet cannot spend the same last coins.
  const other = await context.newPage();
  await other.goto(base + '/css/shopping.css');
  const branches = await other.evaluate(async () => {
    const {buyItem,readBag} = await import('/js/shopping/wallet.js');
    for (const floor of ['2F','4F']) {
      await buyItem('층별 매장',{name:'같은 상품',price:1},{place:'shinsegae',floor});
    }
    return (await readBag()).items.filter(item => item.merchant === '층별 매장').map(item => item.floor);
  });
  assert.deepEqual(branches,['2F','4F']);
  const coins = await other.evaluate(async () => (await (await import('/js/shopping/wallet.js')).readBag()).coins);
  const lastPurchase = async (price) => {
    const {buyItem} = await import('/js/shopping/wallet.js');
    return (await buyItem('경합 검증',{name:'마지막 상품',price})).paid;
  };
  const results = await Promise.all([page.evaluate(lastPurchase,coins),other.evaluate(lastPurchase,coins)]);
  assert.deepEqual(results.sort(),[false,true]);
  assert.equal(await other.evaluate(async () => (await (await import('/js/shopping/wallet.js')).readBag()).coins),0);
  await context.close();
  const mobile = await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  const phone = await mobile.newPage();
  phone.on('pageerror', error => errors.push(error.message));
  await phone.goto(base + '/#/famille/1F?p=-58.86,0,209.07,146');
  await phone.waitForFunction(() => window.__world?.ready, null, {timeout:120000});
  await phone.locator('#start').tap();
  await phone.locator('#btn-use.show').tap();
  await phone.waitForFunction(() => document.querySelector('#shop[open]') && !document.querySelector('#shop-buy').disabled);
  assert.ok(await phone.locator('#shop').evaluate(d => d.clientWidth >= d.scrollWidth));
  await phone.locator('#shop-buy').tap();
  await phone.waitForFunction(() => document.querySelector('#shop-message').textContent.includes('담았습니다'));
  await phone.locator('#shop-close').tap();
  await phone.waitForSelector('#shop[open]', {state:'detached'});
  await mobile.close();
  assert.deepEqual(errors, []);
  console.log('Shopping passed: FOURB, Agra, Leica, Gotomall fitting and rewear, Banpo dining, Gatten Sushi and Supermonster. Bag persistence, concurrent purchases and touch checkout passed.');
} finally { await browser.close(); await new Promise(resolve => server.close(resolve)); }

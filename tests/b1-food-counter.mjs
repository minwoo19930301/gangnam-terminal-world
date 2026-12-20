// The shared B1 restaurant halls use individual order points. Check cold
// arrivals and map search before the distant restaurant has streamed in.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {serve} from './serve.mjs';

const server=await serve();
const browser=await chromium.launch({channel:'chromium',args:['--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu']});
try {
  const page=await browser.newPage({viewport:{width:880,height:540}});
  const errors=[],assets=new Set();
  page.on('response',res=>{
    if(res.ok())assets.add(new URL(res.url()).pathname.split('/').pop());
  });
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/?q=low&traffic=0#/centralcity/B1?p=-38.401,-5.55,97.555,201.339,-31');
  await page.waitForFunction(()=>window.__world?.ready,null,{timeout:120000});
  if(await page.locator('#start').isVisible())await page.locator('#start').click();
  async function buy(shop,dish,model){
    await page.waitForFunction(name=>document.querySelector('#prompt').textContent.includes(name),shop);
    const file=model+'.glb';
    if(!assets.has(file))await page.waitForResponse(res=>res.ok()&&res.url().endsWith('/shopping-goods/'+file),{timeout:9000});
    await page.keyboard.press('KeyE');
    await page.waitForSelector('#shop[open]');
    await page.waitForFunction(()=>!document.querySelector('#shop-buy').disabled);
    assert.ok((await page.locator('#shop-product').textContent()).includes(dish));
    await page.locator('#shop-buy').click();
    await page.waitForFunction(name=>document.querySelector('#shop-bag').textContent.includes(name),dish);
    await page.keyboard.press('Escape');
    await page.waitForSelector('#shop[open]',{state:'detached'});
  }
  await buy('파이브가이즈','치즈버거','burger');
  await page.keyboard.press('m');
  await page.locator('#map-search').fill('장어덮밥');
  await page.locator('#map-results button').filter({hasText:'키쿠카와'}).click();
  await page.locator('.gt-teleport').click();
  await page.waitForSelector('#map-full',{state:'hidden'});
  await buy('키쿠카와','장어덮밥','eelrice');
  assert.deepEqual(errors,[]);
  assert.deepEqual(await page.evaluate(()=>__world.errors),[]);
  console.log('B1 counter food, ordering and product search OK');
} finally {
  await browser.close();
  server.close();
}

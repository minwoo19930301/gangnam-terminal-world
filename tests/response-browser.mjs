// End-to-end on the street. Keep the road clear of random traffic in this test.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const server = await serve(0);
let browser;
try {
  browser = await chromium.launch({channel:'chrome',args:['--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu']});
  const page = await browser.newPage({viewport:{width:1120,height:685}});
  const errors = [];
  page.on('pageerror',err => { errors.push(err.message); console.error(err); });
  page.on('console',msg => { if (msg.type()==='error') errors.push(msg.text().slice(0,400)); });
  await page.goto(`http://127.0.0.1:${server.address().port}/?view=gta&peds=1&traffic=0&debug#/street?p=-22.6,0.1,-97.4,108`);
  await page.waitForFunction(() => window.__world?.ready && __world.character.view === 'gta',null,{timeout:180000});
  await page.locator('#start button').click();
  await page.waitForFunction(() => document.pointerLockElement && __world.pedestrians.stats().alive > 5);
  await page.evaluate(() => __world.setTimeMode('day'));
  const read = () => page.evaluate(() => {
    const {player,character:{response:r},pedestrians:p} = __world;
    return {state:r.state, distance:r.position && Math.hypot(r.position.x-player.x,r.position.z-player.z),
      car:!!r.car, siren:r.audible, fleeing:p.stats().fleeing,
      running:p.walkers.filter(w=>w.flee>0 && w.clip==='run').length};
  });
  assert.equal((await read()).state,'idle');
  await page.keyboard.press('Digit1');
  await page.evaluate(() => new Promise(resolve => {
    const fns = __world.K._.frameFns;
    let elapsed = 0;
    const ready = dt => {
      if ((elapsed += dt) < .3) return;
      fns.splice(fns.indexOf(ready),1);
      resolve();
    };
    fns.push(ready);
  }));
  await page.mouse.click(560,340);
  await page.waitForSelector('#response:visible');
  const first = await read();
  console.log('first',first);
  assert.equal(first.state,'approaching');
  assert.ok(first.fleeing>0);
  assert.ok(first.car && first.siren);
  await page.waitForFunction(() => __world.pedestrians.walkers.some(w=>w.flee>0 && w.clip==='run'));
  await page.keyboard.press('Escape');
  await page.locator('#settings').waitFor();
  const paused = await read();
  assert.equal(paused.siren,false);
  await page.keyboard.press('KeyW');
  assert.deepEqual(await read(),paused);
  await page.locator('#settings .resume').click();
  await page.waitForFunction(() => __world.character.response.audible);
  await page.waitForFunction(() => __world.character.response.state==='pursuing');
  const arrival = await read();
  console.log('arrival',arrival);
  assert.equal(!!arrival.siren,false);
  assert.ok(arrival.distance<first.distance);
  assert.equal(await page.locator('#response span').innerText(),'경찰 추격 중');
  await page.waitForFunction(() => __world.character.response.officer?.clip==='run');
  if (process.argv[2]) await page.screenshot({path:process.argv[2]});
  const id = await page.evaluate(() => {
    const {drive, player, character:{response}} = __world;
    const vehicle = response.availableCar;
    Object.assign(player,drive.doorSpot(vehicle));
    return vehicle.group.uuid;
  });
  await page.waitForFunction(() => __world.drive.near === __world.character.response.availableCar);
  await page.keyboard.press('KeyF');
  await page.waitForFunction(() => __world.drive.active);
  assert.equal(await page.evaluate(() => __world.drive.car.group.uuid),id);
  assert.ok(await page.evaluate(() => __world.drive.car.patrol && !__world.character.response.car));
  assert.equal((await read()).state,'pursuing');
  await page.evaluate(()=>{const p=__world.player;p.teleport(p.x,p.y,p.z,p.yaw);});
  await page.locator('#response').waitFor({state:'hidden'});
  assert.equal((await read()).state,'idle');
  assert.deepEqual(errors,[]);
  console.log('OK: street reactions, patrol and audio, pause, resume, running pursuit, car handoff and reset');
} finally {
  await browser?.close();
  server.close();
}

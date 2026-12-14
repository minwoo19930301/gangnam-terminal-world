import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const server = await serve(0);
let browser;
try {
  browser = await chromium.launch({channel:'chrome', args:['--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu']});
  const page = await browser.newPage({viewport:{ width:599, height:660 }});
  const errors = [];
  page.on('pageerror', error => { errors.push(error.message); console.error(error); });
  await page.goto(`http://127.0.0.1:${server.address().port}/?view=gta&night&weather=rain#/street?p=-22.6,0.1,-97.4,108`);
  await page.waitForFunction(() => window.__world?.ready && __world.character.view === 'gta', null, { timeout:180000 });
  const settings = page.locator('#settings');
  const escape = () => page.keyboard.press('Escape');
  const state = () => page.evaluate(() => {
    const {player, character} = window.__world;
    return [player.x,player.y,player.z,player.yaw,character.arcade.ammo,character.view];
  });
  await page.locator('#start button').click();
  await page.waitForFunction(() => document.pointerLockElement);
  await page.mouse.down({button:'right'});
  await escape();
  await settings.waitFor();
  await page.mouse.up({button:'right'});
  assert.ok(await page.evaluate(() => !document.pointerLockElement && !__world.character.arcade.aiming));
  if (process.argv[2]) await page.screenshot({path:process.argv[2]});
  const before = await state();
  assert.deepEqual(await settings.locator(':checked').evaluateAll(fields=>fields.map(el=>el.value)),['gta','night','rain']);
  await page.keyboard.down('w');
  await page.keyboard.press('v');
  await page.keyboard.press('m');
  await page.keyboard.press('y');
  await page.locator('#settings [value=live]').check();
  await page.locator('#settings [value=snow]').check();
  await page.locator('#settings-volume').press('Home');
  await page.locator('#settings-volume').press('ArrowRight');
  await page.locator('#settings-mute').click();
  await page.waitForFunction(() => __world.weather.state.snow > 0);
  await page.keyboard.up('w');
  assert.deepEqual(await state(),before);
  assert.deepEqual(await page.evaluate(() => {
    const {map,sound,weather,daylight} = __world;
    return [map.isOpen(), sound.volume, sound.muted, daylight.state.mode, weather.state.name,
      sessionStorage.getItem('sky-mode'),sessionStorage.getItem('gtw.weather'),location.search];
  }),[false,.1,true,'live','snow','live','snow','?view=gta']);
  await page.locator('#settings .resume').click();
  await settings.waitFor({ state:'hidden' });
  await page.waitForFunction(() => document.pointerLockElement);
  assert.equal((await state())[4],0);
  assert.equal(await page.evaluate(() => __world.character.arcade.id),'fist');
  // Browsers can intercept Esc and send the game just pointerlockchange.
  await page.evaluate(() => document.exitPointerLock());
  await settings.waitFor();
  await escape();
  await settings.waitFor({ state:'hidden' });
  await page.keyboard.press('m');
  await page.locator('#map-full').waitFor();
  await escape();
  await page.locator('#map-full').waitFor({ state:'hidden' });
  assert.equal(await settings.isVisible(),false);
  await page.locator('#open-settings').click();
  await settings.waitFor();
  await page.locator('#settings [value=sunrise]').check();
  await page.locator('#settings [value=clear]').check();
  await page.locator('#settings-mute').click();
  await escape();
  await settings.waitFor({state:'hidden'});
  assert.deepEqual(await page.evaluate(()=>[__world.sound.muted,__world.weather.state.name,__world.daylight.state.mode]),[false,'clear','sunrise']);
  assert.deepEqual(errors,[]);
  console.log('OK: Esc and pointer unlock, pause, time, weather, volume, resume, map isolation');
} finally {
  await browser?.close();
  server.close();
}

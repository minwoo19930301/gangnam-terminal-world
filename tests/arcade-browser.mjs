// Real desktop input, including pointer capture. Run: node tests/arcade-browser.mjs
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const server = await serve(0);
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=metal', '--ignore-gpu-blocklist', '--enable-gpu'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/?pos=30,0.15,-119.5&yaw=289&pitch=-8&fixedres&view=1&debug`);
  await page.waitForFunction(() => window.__world?.ready, null, { timeout: 180000 });
  const next = async view => {
    await page.keyboard.press('KeyV');
    await page.waitForFunction(v => window.__world.character.view === v, view, { timeout: 120000 });
  };
  const position = () => page.evaluate(() => [window.__world.player.x, window.__world.player.z]);
  const fov = await page.evaluate(() => window.__world.camera.fov);
  // Wait for the shoulder view to settle near its 46° target. An initial
  // 5° change can occur while the 220 ms equip animation is still playing.
  const aimed = () => page.waitForFunction(initial => window.__world.character.arcade.aiming &&
    window.__world.camera.fov < initial - 5 && window.__world.camera.fov < 47, fov);
  assert.equal(await page.evaluate(() => window.__world.character.view), 1);
  await page.mouse.click(640, 360);
  await page.waitForFunction(() => document.pointerLockElement === window.__world.renderer.domElement);
  await next(3);
  await next('gta');
  assert.equal(await page.evaluate(() => __world.character.arcade.id),'fist');
  await page.keyboard.press('Digit1');
  assert.equal(await page.evaluate(() => window.__world.character.arcade.ammo), 12);
  await page.mouse.down({ button: 'right' });
  await aimed();
  await page.mouse.click(640, 360);
  await page.waitForFunction(() => window.__world.character.arcade.ammo === 11);
  await page.mouse.up({ button: 'right' });
  await page.waitForFunction(() => !window.__world.character.arcade.aiming);

  // The test starts well away from the respawn point. R may only move us after leaving arcade.
  const before = await position();
  await page.keyboard.press('KeyR');
  await page.waitForFunction(() => window.__world.character.arcade.reloading);
  await page.waitForFunction(() => !window.__world.character.arcade.reloading && window.__world.character.arcade.ammo === 12);
  assert.deepEqual(await position(), before, 'R reloads without teleporting');

  // Opening the wheel directly after a click must not lose it to a second pointer-lock request.
  await page.mouse.down({ button:'right' });
  await page.mouse.up({ button:'right' });
  await page.keyboard.down('KeyQ');
  await page.waitForSelector('#action-wheel.open');
  await page.mouse.move(750,360);
  await page.waitForFunction(() => document.querySelector('#action-wheel .name')?.textContent === '산탄총');
  await page.keyboard.up('KeyQ');
  await page.waitForFunction(() => !__world.character.arcade.choosing && __world.character.arcade.id === 'shotgun');
  await page.mouse.wheel(0, 100);
  await page.waitForFunction(() => __world.character.arcade.id === 'rifle');
  await page.mouse.down();
  await page.waitForFunction(() => __world.character.arcade.ammo < 29);
  await page.mouse.up();
  await page.keyboard.press('KeyR');
  await page.waitForFunction(() => __world.character.arcade.reloading);
  await page.keyboard.press('Digit4');
  await page.waitForFunction(() => !__world.character.arcade.reloading && __world.character.arcade.id === 'sniper');
  // Switch away before releasing the mouse: neither zoom nor held input may leak out.
  await page.mouse.down({ button: 'right' });
  await page.waitForFunction(() => window.__world.character.arcade.scoped && window.__world.camera.fov < 15);
  await next(1);
  await page.waitForFunction(initial => !window.__world.character.arcade?.aiming && Math.abs(window.__world.camera.fov - initial) < .1, fov);
  await page.mouse.up({ button: 'right' });
  await page.keyboard.press('KeyR');
  assert.notDeepEqual(await position(), before, 'R respawns again in first person');
  assert.deepEqual(errors, []);
  console.log('OK: V cycle, mouse capture, shoulder zoom, loadout, wheel, scope, reload, reset and respawn');

  // Embedded Chromium exposes the API but rejects the request on the start card.
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.requestPointerLock = () => Promise.reject(new DOMException('Unavailable', 'UnknownError'));
  });
  await page.goto(`http://127.0.0.1:${server.address().port}/?view=gta#/street?p=-22.2,0.1,-97.4,108`);
  await page.waitForFunction(() => window.__world?.ready && window.__world.character.view === 'gta', null, { timeout: 180000 });
  await page.locator('#start button').click();
  await page.waitForSelector('#arcade:visible');
  assert.equal(await page.evaluate(() => document.pointerLockElement), null);
  assert.equal(await page.evaluate(() => __world.character.arcade.id),'fist');
  await page.keyboard.press('Digit1');
  await page.waitForFunction(() => document.querySelector('#arcade b').textContent === '권총');
  await page.mouse.move(580, 360);
  const yaw = await page.evaluate(() => window.__world.player.yaw);
  await page.keyboard.down('Alt');
  await page.mouse.move(530, 360, { steps: 3 });
  await page.keyboard.up('Alt');
  assert.equal(await page.evaluate(() => __world.player.yaw),yaw,'Alt repositions the cursor without turning');
  await page.keyboard.press('Escape');
  await page.locator('#settings .resume').click();
  await page.mouse.move(580, 360);
  assert.equal(await page.evaluate(() => __world.player.yaw),yaw,'no jump from the resume button to the canvas');
  assert.equal(await page.evaluate(() => __world.character.arcade.ammo),12,'resume click does not fire');
  await page.mouse.move(720, 360, { steps: 4 });
  assert.ok(await page.evaluate(y => window.__world.player.yaw < y - .05, yaw), 'mouse look works without pointer lock');
  await page.mouse.down({ button: 'right' });
  await aimed();
  const pitch = await page.evaluate(() => window.__world.player.pitch);
  await page.mouse.move(720, 290, { steps: 3 });
  assert.ok(await page.evaluate(p => window.__world.player.pitch > p + .02, pitch), 'vertical look works while aiming');
  await page.mouse.click(720, 290);
  await page.waitForFunction(() => window.__world.character.arcade.ammo === 11);
  await page.mouse.up({ button: 'right' });
  await page.waitForFunction(() => !window.__world.character.arcade.aiming);
  await page.locator('.gt-mini-open').click();
  await page.waitForSelector('#map-full:visible');
  const mapYaw = await page.evaluate(() => window.__world.player.yaw);
  await page.mouse.move(630, 370, { steps: 3 });
  await page.locator('.gt-close').click();
  await page.waitForSelector('#arcade:visible');
  assert.equal(await page.evaluate(() => window.__world.player.yaw), mapYaw, 'map movement must not turn the camera');
  assert.equal(await page.evaluate(() => window.__world.character.arcade.ammo), 11, 'map clicks must not fire');
  assert.deepEqual(errors, []);
  console.log('OK: rejected pointer lock, mouse look, aim, fire and map isolation');
} finally {
  await browser?.close();
  server.close();
}

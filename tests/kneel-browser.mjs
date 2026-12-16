// Exercise the production rig with the platform's actual gameplay bindings.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const server = await serve(0);
const browser = await chromium.launch({channel:'chromium', args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
const output = process.env.GTW_SHOTS;
const errors = [];
async function check(platform, view, female) {
  const page = await browser.newPage({viewport:{width:1120,height:760}});
  page.on('pageerror', e=>errors.push(e.message));
  await page.addInitScript(value => Object.defineProperty(navigator,'platform',{value}),platform);
  const apple = platform === 'MacIntel';
  const code = apple ? 'MetaLeft' : 'ControlLeft';
  const side = apple ? 'MetaRight' : 'ControlRight';
  const shot = async (name) => {
    if (!output) return;
    await fs.mkdir(output,{recursive:true});
    await page.screenshot({path:output+'/'+platform+'-'+name+'.png'});
  };
  await page.goto('http://127.0.0.1:'+server.address().port+'/?view='+view+'&traffic=0&fixedres=1#/street?p=31,0.15,-116.75,-60,-9');
  await page.waitForFunction(()=>window.__world?.ready && __world.character.avatar?.loaded,null,{timeout:120000});
  await page.locator('#start button').click();
  await page.evaluate(()=>__world.setTimeMode('day'));
  if (female) {
    await page.evaluate(async()=> (await import('/js/shopping/wallet.js')).setFemale(true));
    await page.waitForFunction(()=>__world.character.avatar.state.look?.female);
  }
  const wait = target => page.waitForFunction(v=>__world.player.grounded && __world.player.crouch===v,target);
  const body = () => page.evaluate(()=>{
    const {player,character:{avatar},camera} = __world;
    const y = name => avatar.rig.bones[name].matrixWorld.elements[13] - avatar.group.position.y;
    return {left:y('shinL'), right:y('shinR'), eye:player.eye, camera:camera.position.y, x:player.x,z:player.z,
      visible:avatar.group.visible, style:avatar.state.style};
  });
  const expectKnee = async () => {
    await wait(1);
    const pose = await body();
    assert.ok(pose.visible);
    assert.ok(Math.abs(pose.eye-1.16)<.005);
    assert.ok(pose.right < .16 && pose.right > .015 && pose.left > .32,platform+' expected one knee down and one knee up '+JSON.stringify(pose));
  };
  await wait(0);
  const standing = await body();
  await page.keyboard.down(code);
  await wait(1);
  await shot('kneeling');
  await expectKnee();
  assert.ok(standing.camera-(await body()).camera>.38);
  await page.keyboard.down('ArrowUp');
  await page.waitForFunction(([x,z])=>Math.hypot(__world.player.x-x,__world.player.z-z)>.48,[standing.x,standing.z]);
  await page.keyboard.up('ArrowUp');
  await page.waitForFunction(()=>__world.character.avatar.state.speed<.01);
  await expectKnee();
  await page.keyboard.up(code);
  await wait(0);
  const raised = await body();
  assert.ok(raised.left>.36 && raised.right>.36);
  await page.keyboard.down(side);
  await expectKnee();
  await page.keyboard.up(side);
  await wait(0);

  // A new key replaces both sides of the modifier. The editor can restore
  // them without resetting unrelated preferences.
  await page.keyboard.press('Escape');
  await page.locator('#settings-keys-tab').click();
  const row = page.locator('[data-key-action="crouch"]');
  assert.equal(await row.locator('span').innerText(),apple ? '⌘ / Ctrl' : 'Ctrl');
  await row.click();
  await page.keyboard.press('KeyZ');
  assert.equal(await row.locator('span').innerText(),'Z');
  await page.keyboard.press('Escape');
  await page.keyboard.down('KeyZ');
  await expectKnee();
  await page.keyboard.up('KeyZ');
  await wait(0);
  await page.keyboard.press('Escape');
  await page.locator('#settings-keys-tab').click();
  await row.click();
  await page.keyboard.press(side);
  assert.equal(await row.locator('span').innerText(),apple ? '⌘ / Ctrl' : 'Ctrl');
  await page.keyboard.press('Escape');
  await page.keyboard.down(code);
  await expectKnee();
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await wait(0);
  await page.keyboard.up(code);
  await page.close();
}
try {
  await check('MacIntel','3',false);
  await check('Win32','gta',true);
  assert.deepEqual(errors,[]);
  console.log('OK: held Command/Ctrl on both sides, one grounded knee, low walk, release, key editor, blur');
} finally {
  await browser.close();
  server.close();
}

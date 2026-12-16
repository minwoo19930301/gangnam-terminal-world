// Verify what is on screen, including the initial hidden state of the down overlay.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const server = await serve(0);
let browser;
try {
  browser = await chromium.launch({channel:'chromium',args:['--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu']});
  const page = await browser.newPage({viewport:{width:1100,height:690}});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const root = 'http://127.0.0.1:' + server.address().port + '/?fixedres&peds=1&traffic=0';
  const route = '#/street?p=-22.6,0.1,-97.4,108';
  const menu = page.locator('#settings');
  const down = page.locator('#down-screen');
  const press = k => page.keyboard.press(k);
  const shot = async name => {
    if (process.argv.includes('--shots')) await page.screenshot({path:'shots/release/ctrl/'+name+'.png'});
  };
  const mode = async v => {
    await page.waitForFunction(v => window.__world?.ready &&
      (__world.player.fly ? 'explore' : String(__world.character.view)) === v,v,{timeout:120000});
    assert.equal(await page.evaluate(()=>sessionStorage.getItem('gtw.view')),v);
  };
  const select = async v => {
    await menu.locator('[name=play-mode][value="'+v+'"]').check();
    await mode(v);
    assert.equal(await menu.locator('[name=play-mode]:checked').inputValue(),v);
  };
  await page.goto(root+route);
  await mode('3');
  assert.equal(await down.isVisible(),false);
  await page.evaluate(()=>__world.setTimeMode('day'));
  await shot('start');
  await page.locator('#start-explore').click();
  await mode('explore');
  const floor = await page.evaluate(()=>__world.player.y);
  await page.keyboard.down('Space');
  await page.waitForFunction(y=>__world.player.y>y+.8,floor);
  await page.keyboard.up('Space');
  await press('KeyG');
  await mode('3');
  await press('Escape');
  await menu.waitFor();
  await select('1');
  await select('3');
  await select('explore');
  await select('gta');
  await menu.locator('.resume').click();
  await menu.waitFor({state:'hidden'});
  await page.waitForFunction(()=>__world.player.grounded);
  const checkpoint = await page.evaluate(()=>{
    const {player,character} = __world;
    character.response.notify();
    return {x:player.x,z:player.z,item:character.arcade.id};
  });
  assert.equal(checkpoint.item,'fist');
  await page.waitForFunction(()=>__world.character.response.officer?.alive,null,{timeout:60000});
  await page.waitForFunction(()=>__world.character.response.health < 100,null,{timeout:30000});
  assert.ok(await page.locator('#stamina').isVisible());
  await shot('pursuit');
  await down.waitFor();
  assert.equal(await page.evaluate(()=>__world.character.response.health),0);
  await page.waitForFunction(()=>Math.abs(__world.character.avatar.group.rotation.z)>1.5);
  await page.waitForFunction(()=>Number(document.getElementById('down-screen').style.getPropertyValue('--title'))>.99);
  assert.equal(await page.locator('#down-fade').evaluate(el=>Number(el.style.opacity)),0);
  await shot('down');
  await page.waitForFunction(()=>Number(document.getElementById('down-fade').style.opacity)>.15);
  await down.waitFor({state:'hidden'});
  assert.deepEqual(await page.evaluate(()=>{
    const {player,character:{response,arcade,avatar}}=__world;
    return [player.x,player.z,response.health,response.state,arcade.id,avatar.group.rotation.z];
  }),[checkpoint.x,checkpoint.z,100,'idle','fist',0]);
  assert.equal(await page.locator('#stamina').isVisible(),false);
  await page.waitForFunction(()=>document.getElementById('down-fade').style.opacity==='0');
  await press('KeyV');
  await mode('1');
  await page.goto(root+'&view=explore'+route);
  await mode('explore');
  assert.equal(await down.isVisible(),false);
  await page.locator('#start button').click();
  await press('KeyG');
  await mode('3');
  assert.equal(new URL(page.url()).searchParams.get('view'),'3');
  assert.deepEqual(errors,[]);
  console.log('OK: 3P default, flight entry, ESC mode changes, pursuit, down and recovery, direct exploration');
} finally {
  await browser?.close();
  server.close();
}

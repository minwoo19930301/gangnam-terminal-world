// Retry failed pointer lock, keep menus and focus changes intentional, and let
// an embedded view turn continuously at the edges without moving during Alt.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {serve} from './serve.mjs';
import {upperPlanPoint} from '../js/places/shinsegae.js';
import {departmentPoint} from '../js/places/shinsegae-b1-plan.js';

const server=await serve(0);
const browser=await chromium.launch({channel:'chromium',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
try {
  const page=await browser.newPage({viewport:{width:960,height:600}});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.addInitScript(()=>{
    window.lockCount=0;
    const native=HTMLCanvasElement.prototype.requestPointerLock;
    HTMLCanvasElement.prototype.requestPointerLock=function(){
      if(++window.lockCount===1)return Promise.reject(new DOMException('Once','NotAllowedError'));
      return native.call(this);
    };
  });
  const [u,v]=upperPlanPoint('8F',264*1823/600,180*1367/450);
  const [x,z]=departmentPoint(u-1.4,v-1.35);
  const [tx,tz]=departmentPoint(u,v-1.35);
  const yaw=Math.atan2(x-tx,z-tz);
  await page.goto('http://127.0.0.1:'+server.address().port+'/?q=low&traffic=0#/shinsegae/8F?p='+[x,35.8,z,yaw*180/Math.PI].join(','));
  await page.waitForFunction(()=>window.__world?.ready,null,{timeout:120000});
  const cursor=()=>page.evaluate(()=>getComputedStyle(__world.renderer.domElement).cursor);
  const locked=()=>page.waitForFunction(()=>document.pointerLockElement===__world.renderer.domElement,null,{timeout:5000});
  const unlocked=()=>page.waitForFunction(()=>document.pointerLockElement===null,null,{timeout:5000});
  const settings=page.locator('#settings');
  await page.locator('#start button').click();
  await unlocked();
  assert.equal(await cursor(),'none');
  await page.mouse.move(956,300);
  const before=await page.evaluate(()=>__world.player.yaw);
  await page.waitForFunction(y=>__world.player.yaw<y-.12,before,{timeout:5000});
  await page.keyboard.down('Alt');
  assert.notEqual(await cursor(),'none');
  const held=await page.evaluate(()=>__world.player.yaw);
  await page.mouse.move(480,300,{steps:5});
  assert.equal(await page.evaluate(()=>__world.player.yaw),held);
  await page.keyboard.up('Alt');
  assert.equal(await cursor(),'none');
  await page.mouse.click(480,300);
  await locked();
  assert.equal(await page.evaluate(()=>window.lockCount),2);
  await page.keyboard.press('m');
  await page.locator('#map-full').waitFor();
  await unlocked();
  assert.notEqual(await cursor(),'none');
  await page.locator('.gt-close').click();
  await locked();
  assert.equal(await settings.isVisible(),false);
  await page.evaluate(y=>__world.player.yaw=y,yaw);
  await page.keyboard.down('w');
  try {
    await page.waitForFunction(()=>document.querySelector('#prompt.show')?.textContent.includes('본관 화장실 옆'),null,{timeout:4000});
  } finally { await page.keyboard.up('w'); }
  await page.keyboard.press('e');
  const close=page.locator('#elev .elev-close');
  await close.waitFor({timeout:4000});
  await unlocked();
  await close.click();
  await locked();
  assert.equal(await settings.isVisible(),false);
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
  await unlocked();
  assert.equal(await settings.isVisible(),false);
  assert.notEqual(await cursor(),'none');
  await page.mouse.click(480,300);
  await locked();
  await page.keyboard.press('Escape');
  await settings.waitFor();
  await unlocked();
  assert.notEqual(await cursor(),'none');
  await settings.locator('.resume').click();
  await locked();
  assert.deepEqual(errors,[]);
  console.log('OK: pointer retry, hidden cursor, edge look, Alt, map, elevator, blur, Escape and resume');
} finally {
  await browser.close();
  server.close();
}

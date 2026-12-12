// Render the crowd to an offline Web Audio destination, independently of the
// ambient street, so background noise can't make a silent reaction pass.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const server = await serve(0);
let browser;
try {
  browser = await chromium.launch({channel:'chrome'});
  const page = await browser.newPage();
  const root = 'http://127.0.0.1:' + server.address().port + '/';
  await page.route(root, route => route.fulfill({contentType:'text/html',body:'<!doctype html>'}));
  await page.goto(root);
  const results = await page.evaluate(async () => {
    const {createActionSound} = await import('./js/action/sound.js');
    async function render(count, nearest = 1, muted = false, repeat = false) {
      const rate = 44100, ctx = new OfflineAudioContext(1, rate * 3, rate);
      const sound = createActionSound({ctx, sfx:ctx.destination, muted});
      sound.panic({count, nearest});
      if (repeat) sound.panic({count, nearest});
      const samples = (await ctx.startRendering()).getChannelData(0);
      const energy = (start,end) => samples.subarray(rate*start, rate*end).reduce((sum,s)=>sum+s*s,0);
      return [energy(0,.18),energy(.22,1.2),energy(1.95,2.5)];
    }
    return {
      empty:await render(0), muted:await render(6,1,true), single:await render(1),
      near:await render(6), far:await render(6,24), repeat:await render(6,1,false,true),
    };
  });
  assert.deepEqual(results.empty,[0,0,0]);
  assert.deepEqual(results.muted,[0,0,0]);
  assert.equal(results.single[0],0);
  assert.ok(results.single[1]>0 && results.single[2]===0);
  assert.ok(results.near[1]>results.far[1] && results.far[1]>0);
  assert.ok(results.near[2]>0,'staggered voices continue beyond the first cry');
  // Different render passes can differ slightly in resampling roundoff.
  assert.ok(results.repeat.every((v,i) => Math.abs(v-results.near[i]) < 1e-5*Math.max(1,v)),
    'rapid events must not stack the same voices');
  console.log('OK: offline audio, mute, distance, staggered voices and cooldown');
} finally {
  await browser?.close();
  server.close();
}

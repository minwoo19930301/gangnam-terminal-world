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
    const rate = 44100;
    const decoder = new OfflineAudioContext(1, 1, rate);
    const recordings = await Promise.all([1,2,3].map(async n => {
      const wav = await fetch(`./assets/audio/crowd/scream-${n}.wav`);
      return (await decoder.decodeAudioData(await wav.arrayBuffer())).getChannelData(0);
    }));
    async function render(count, {nearest = 1, muted = false, repeat, missing, muteWhileLoading} = {}) {
      const ctx = new OfflineAudioContext(1, rate * 3, rate);
      const sources = [], create = ctx.createBufferSource.bind(ctx);
      ctx.createBufferSource = () => {
        const source = create();
        sources.push(source);
        return source;
      };
      // As on the street, the mixer exists before the first gesture unlocks it.
      const mixer = {ctx:null, sfx:null, muted};
      const nativeFetch = window.fetch, requests = [];
      window.fetch = url => {
        requests.push(String(url));
        if (missing && String(url).endsWith('scream-1.wav')) return Promise.resolve(new Response(null,{status:404}));
        return nativeFetch(url);
      };
      let sound;
      try { sound = createActionSound(mixer); }
      finally { window.fetch = nativeFetch; }
      if (requests.filter(url => url.includes('/audio/crowd/')).length !== 3) throw Error('recordings not preloaded');
      Object.assign(mixer, {ctx, sfx:ctx.destination});
      const first = sound.panic({count, nearest});
      if (muteWhileLoading) mixer.muted = true;
      if (repeat) sound.panic({count, nearest});
      await first;
      // Compare the actual source buffers to the independently decoded WAVs.
      // A successful network request alone cannot rule out a synth-only mix.
      const played = sources.map(source => {
        const pcm = source.buffer.getChannelData(0);
        return 1 + recordings.findIndex(wav => pcm.length === wav.length && pcm.every((s,i) => s === wav[i]));
      });
      const samples = (await ctx.startRendering()).getChannelData(0);
      const energy = (start,end) => samples.subarray(rate*start, rate*end).reduce((sum,s)=>sum+s*s,0);
      return {played:played.sort(), energy:[energy(0,.18),energy(.22,.48),energy(1.95,2.5)]};
    }
    return {
      empty:await render(0), muted:await render(6,{muted:true}), single:await render(1),
      near:await render(6), far:await render(6,{nearest:24}), repeat:await render(6,{repeat:true}),
      missing:await render(6,{missing:true}), interrupted:await render(6,{muteWhileLoading:true}),
    };
  });
  for (const key of ['empty','muted','interrupted']) assert.deepEqual(results[key],{played:[],energy:[0,0,0]});
  assert.deepEqual(results.single.played,[1]);
  assert.deepEqual(results.near.played,[1,2,3]);
  assert.deepEqual(results.missing.played,[0,2,3],'only the missing recording uses the synth');
  assert.ok(results.missing.energy[1]>0,'the fallback is audible before the other two voices start');
  const {single, near, far, repeat} = results;
  assert.equal(single.energy[0],0);
  assert.ok(single.energy[1]>0 && single.energy[2]===0);
  assert.ok(near.energy[1]>far.energy[1] && far.energy[1]>0);
  assert.ok(near.energy[2]>0,'staggered voices continue beyond the first cry');
  // Different render passes can differ slightly in resampling roundoff.
  assert.ok(repeat.energy.every((v,i) => Math.abs(v-near.energy[i]) < 1e-5*Math.max(1,v)),
    'rapid events must not stack the same voices');
  console.log('OK: three recorded voices, first cue, mute, distance, stagger, cooldown and per-voice fallback');
} finally {
  await browser?.close();
  server.close();
}

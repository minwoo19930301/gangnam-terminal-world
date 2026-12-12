// Linux example: CHROMIUM_EXECUTABLE=/usr/bin/chromium node tests/luxury-traffic-browser.mjs
// Set SHOT_DIR explicitly to record optional close-ups.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const out=process.env.SHOT_DIR;
if (out) await fs.mkdir(out, {recursive:true});
const server=await serve();
let browser;
try {
  browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_EXECUTABLE || undefined,
    args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'],
  });
  const page=await browser.newPage({viewport:{width:900,height:540}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?pos=29,0.15,-116.5&yaw=0&fixedres&q=low&peds=0',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__world?.ready || window.__world?.errors?.some(s=>s.startsWith('boot')),null,{timeout:240000,polling:500});
  const result=await page.evaluate(async()=>{
    const w=window.__world;
    if (!w.ready || !w.traffic) return {ready:w.ready, errors:w.errors};
    const {routeAt}=await import('/js/traffic-react.js');
    const {PASSENGER_BODIES}=await import('/js/cars/specs.js');
    const cars=w.traffic.cars;
    const info={ready:w.ready,errors:w.errors,existingPlayerCar:w.drive.cars[0].kind, n:cars.length, kinds:{}, draw:w.stats.draw()};
    for (const model of PASSENGER_BODIES) {
      const filtered=cars.filter(c=>c.body===model);
      let closest;
      for(const c of filtered) {
        const p=routeAt(c.route,c.t,c.lat,{}), distance=Math.hypot(p.x-w.player.x,p.z-w.player.z);
        if (!closest || distance<closest.distance) closest={...p,distance};
      }
      info.kinds[model]={count:filtered.length,wheelbatch:filtered[0]?.fleet[2].isInstancedMesh,
        levels:filtered[0]?.fleet.length,closest};
    }
    return info;
  });
  assert.equal(result.ready,true,JSON.stringify(result.errors));
  assert.equal(result.existingPlayerCar,'car');
  for (const kind of Object.values(result.kinds)) {
    assert.ok(kind.count > 0 && kind.count < result.n / 2);
    assert.equal(kind.wheelbatch,true);
    assert.equal(kind.levels,8);
  }
  assert.equal(Object.keys(result.kinds).length,10);
  assert.deepEqual(result.errors,[]);
  assert.deepEqual(errors,[]);
  console.log('OK actual street:', JSON.stringify(result));
  if (out) await page.screenshot({path:out+'/terminal-street.png',timeout:60000});
  // Capture the actual traffic cars by teleporting the test camera to a view beside each.
  for (const model of out ? Object.keys(result.kinds) : []) {
    const placement=await page.evaluate(async body=>{
      const w=window.__world, {routeAt}=await import('/js/traffic-react.js');
      const fleet=w.traffic.cars.map(c=>({c,p:routeAt(c.route,c.t,c.lat,{})}));
      const candidates=fleet.filter(a=>a.c.body===body && !a.c.route.streamDeck).map(a=>{
        const gap=Math.min(...fleet.filter(b=>b!==a).map(b=>Math.hypot(a.p.x-b.p.x,a.p.z-b.p.z)-Math.hypot(a.c.hl,a.c.hw)-Math.hypot(b.c.hl,b.c.hw)));
        return {...a,gap};
      }).sort((a,b)=>b.gap-a.gap);
      const pick=candidates[0];
      // Screenshots are only visual aids; skip staging an artificial traffic jam.
      if (!pick || pick.gap<2) return null;
      const {c,p:to}=pick;
      c.wait=45; c.stun=45; c.v=0;
      const x=to.x-to.dz*4.2+to.dx*4.0,z=to.z+to.dx*4.2+to.dz*4.0;
      w.player.teleport(x,0.14,z,Math.atan2(-(to.x-x),-(to.z-z)));
      w.player.pitch=-0.12;
      w.setTimeMode('day');
      return {gap:pick.gap};
    },model);
    if (!placement) continue;
    await page.waitForTimeout(1500);
    await page.screenshot({path:out+'/'+model+'.png',timeout:60000});
  }
} finally {
  await browser?.close();
  server.close();
}

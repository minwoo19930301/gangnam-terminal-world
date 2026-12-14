// Check F next to a moving instance in each camera, including buses, a taxi,
// the handoff to driving physics, stopping to get out and returning to the area.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const server = await serve(0);
const browser = await chromium.launch({channel:'chromium', args:['--use-angle=metal','--ignore-gpu-blocklist','--enable-gpu']});
try {
  const page=await browser.newPage({viewport:{width:960,height:600}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const url='http://127.0.0.1:'+server.address().port+'/?fixedres=1&view=3#/street?p=29,0.15,-116.5,0';
  const visit=async()=>{
    await page.goto(url);
    await page.waitForFunction(()=>window.__world?.ready && __world.character.avatar?.loaded,null,{timeout:150000});
    await page.evaluate(()=>document.getElementById('start').click());
  };
  await visit();
  const taken=[];
  for (const [view,kind] of [[1,'car'],[3,'bus'],['gta','taxi'],[3,'minibus']]) {
    const handoff=await page.evaluate(async ({view,kind})=>{
      const {traffic,player,drive,character}=__world;
      await character.setView(view);
      const c=traffic.cars.find(c=>c.kind===kind);
      if (!c) throw new Error('No traffic vehicle of kind '+kind);
      // Use the same clear stretch of Sinbanpo-ro at a repeatable speed.
      // Deliver the key synchronously with the sample so a slow test runner
      // cannot move the vehicle past the player before we get to press it.
      const i=drive.cars.length, x=60+25*i, z=-137-8.7*i;
      const sh=.944, ch=-Math.sqrt(1-sh*sh);
      c.route={pts:[[x-50*sh,z-50*ch],[x+50*sh,z+50*ch]],cum:[0,100],L:100};
      c.t=50; c.lat=c.latT=0; c.v=c.cruise=8;
      player.teleport(x+(c.hw+.45)*ch,0,z-(c.hw+.45)*sh,Math.atan2(ch,-sh));
      traffic.update(0,null,player);
      const count=traffic.cars.length, batch=c.fleet, original=batch[0].count;
      const key=()=>{for(const type of ['keydown','keyup']) window.dispatchEvent(new KeyboardEvent(type,{code:'KeyF',key:'f'}));};
      player.y=5;
      const differentFloor=!!drive.closest();
      player.y=.1;
      const target=drive.closest();
      if (target?.trafficCar!==c) throw new Error('Did not select traffic '+kind);
      key();
      const car=drive.car;
      if(!car) throw new Error('F did not board '+kind);
      const fresh=!traffic.near.includes(c.box) && !traffic.cars.includes(c);
      traffic.update(0,null,player);
      return {
        kind:car.kind, model:c.body, identity:car.plateSeed===c.plateSeed && car.color===c.color,
        seed:c.plateSeed, speed:car.speed, vx:car.ph.vx, error:Math.hypot(car.pos.x-x,car.pos.z-z),
        alignment:Math.cos(car.heading-Math.atan2(sh,ch)), removed:count-traffic.cars.length,
        batchRemoved:original-batch[0].count, fresh,differentFloor,walking:character.boarding
      };
    },{view,kind});
    assert.equal(handoff.kind,handoff.model);
    assert.ok(handoff.identity && handoff.fresh && !handoff.walking && !handoff.differentFloor);
    assert.equal(handoff.removed,1);
    assert.equal(handoff.batchRemoved,1);
    assert.equal(handoff.speed,8);
    assert.equal(handoff.vx,8);
    assert.ok(handoff.error<1e-5 && handoff.alignment>.99999);
    taken.push(handoff.seed);
    await page.waitForFunction(()=>__world.drive.active && !__world.character.boarding);
    await page.keyboard.press('KeyF');
    await page.waitForFunction(()=>!__world.drive.active,null,{timeout:15000});
    const parked=await page.evaluate(()=>__world.drive.closest()?.plateSeed);
    assert.equal(parked,handoff.seed,'the stopped car is available for re-entry');
    console.log(view,kind,handoff.kind,handoff.speed,'m/s');
  }
  await visit();
  const state=await page.evaluate(seeds=>({
    clones:__world.traffic.cars.filter(c=>seeds.includes(c.plateSeed)).length,
    restored:__world.drive.cars.filter(c=>c.sourceId?.startsWith('traffic:')).map(c=>c.plateSeed)
  }),taken);
  assert.equal(state.clones,0);
  assert.deepEqual(state.restored.sort(),taken.sort());
  assert.deepEqual(errors,[]);
  console.log('OK — moving vehicles, identity, colliders, driver handoff, exit and restoration');
} finally {
  await browser.close();
  server.close();
}

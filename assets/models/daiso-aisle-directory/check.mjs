// Walk under all three hanging signs and read both faces, using the normal indoor area.
import assert from 'node:assert/strict';
import {mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium} from 'playwright';
import {serve} from '../../../tests/serve.mjs';

const server=await serve(), browser=await chromium.launch({channel:'chromium',headless:true,args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
const world=(u,v=6.5)=>[2.3+.9348*u+.3552*v,-59.24-.3552*u+.9348*v];
const along=Math.atan2(-.9348,.3552);
const shots=process.argv[2];
try {
  if (shots) await mkdir(shots,{recursive:true});
  const page=await browser.newPage({viewport:{width:1000,height:650}});
  const errors=[], fetched=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',response=>{
    const gate=response.url().match(/daiso-aisle-directory\/gate-(\d).glb$/);
    if (gate) fetched.push([Number(gate[1]),response.status()]);
  });
  const [x,z]=world(172);
  await page.goto('http://127.0.0.1:'+server.address().port+'/?fixedres=1#/gyeongbu/B1?p='+[x,-4,z,along*180/Math.PI+180,0].join(','));
  await page.waitForFunction(()=>window.__world?.ready,null,{timeout:90000});
  await page.locator('#start').click();
  await page.evaluate(()=>__world.setTimeMode('day'));
  await page.waitForTimeout(400);
  assert.deepEqual(fetched,[],'Gate 1 directory behind the visitor at entry');
  async function face(reverse,pitch=0) {
    await page.evaluate(([yaw,pitch])=>{__world.player.yaw=yaw;__world.player.pitch=pitch;},[along+(reverse?Math.PI:0),pitch*Math.PI/180]);
  }
  async function walk(u) {
    const [x,z]=world(u);
    await page.keyboard.down('w');
    try {
      await page.waitForFunction(([x,z])=>Math.hypot(__world.player.x-x,__world.player.z-z)<.20,[x,z],{timeout:20000});
    } finally { await page.keyboard.up('w'); }
  }
  for (const [gate,u] of [[1,175.7],[2,201],[3,246]]) {
    await face(false);
    await walk(u-1.5);
    await face(false,25);
    const name='다이소 · GATE '+gate+' 매장 안내도';
    await page.waitForFunction(name=>!!__world.K.scene.getObjectByName(name)?.children[0]?.material?.map,name,{timeout:10000});
    assert.deepEqual(fetched,Array.from({length:gate},(_,i)=>[i+1,200]));
    if (shots) await page.screenshot({path:join(shots,'gate-'+gate+'-front.jpg'),quality:90});
    await face(false);await walk(u+1.5);
    await face(true,25);
    await page.evaluate(()=>__world.setTimeMode('night'));
    await page.waitForTimeout(180);
    if (shots) await page.screenshot({path:join(shots,'gate-'+gate+'-back.jpg'),quality:90});
    assert.deepEqual(fetched,Array.from({length:gate},(_,i)=>[i+1,200]));
    await page.evaluate(()=>__world.setTimeMode('day'));
  }
  await face(true); await walk(195); await walk(173.5);
  assert.deepEqual(fetched,[[1,200],[2,200],[3,200]]);
  assert.deepEqual([...errors,...await page.evaluate(()=>[...__world.errors,...__world.K._.detailErrors])],[]);
  console.log('GATE 1–3 양면 · 주 통로 75m 왕복 · 처음 보는 안내판만 각 1회 다운로드');
} finally {
  await browser.close();await new Promise(resolve=>server.close(resolve));
}

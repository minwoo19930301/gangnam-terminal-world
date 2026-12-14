// Run with node tests/shinsegae-garden.mjs [--gpu]. Search before the department
// store loads, then actually walk into the greenhouse and back to the restaurant.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {serve} from './serve.mjs';
import {departmentPoint} from '../js/places/shinsegae-b1-plan.js';

const directory=JSON.parse(await readFile(new URL('../js/places/_meta.json',import.meta.url)));
const garden=directory.shinsegae.mapDestinations.find(s=>s.name.includes('옥상정원'));
assert.equal(garden.floor,'11F');
const server=await serve(0);
const browser=await chromium.launch(process.argv.includes('--gpu')
  ? {channel:'chromium',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']}
  : {args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
try {
  const page=await browser.newPage({viewport:{width:960,height:600}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/?q=low&traffic=0#/newcore/3F');
  await page.waitForFunction(()=>window.__world?.ready,null,{timeout:120000});
  await page.locator('#start').click();
  await page.keyboard.press('m');
  await page.locator('#map-search').fill('신세계 옥상');
  const result=page.locator('.gt-result').filter({has:page.getByText(garden.name,{exact:true})});
  await result.click();
  assert.match(await page.locator('.gt-selection').innerText(),/11F/);
  await page.locator('.gt-teleport').click();
  await page.waitForFunction(({x,z})=>{
    const w=window.__world;
    return w?.ready && w.area==='in:shinsegae' && Math.hypot(w.player.x-x,w.player.z-z)<.4;
  },garden,{timeout:120000});
  await page.waitForFunction(()=>__world.K._.details.some(d=>d.built&&d.name==='11F 매장 집기'));
  const routes=[
    [[29,38],[28,35],[28,29],[28,35],[32,40],[34,51],[34,82],[34,94]],
    [[34,82],[34,43],[34,17],[14,16.9],[34,17],[34,43]],
    [[38,42.5],[42.5,42.5],[38,42.5],[34,43]],
  ].map(route=>route.map(([u,v])=>departmentPoint(u,v)));
  const report=await page.evaluate(({routes,garden})=>{
    const {player:p,phys,K}=window.__world;
    const zone=phys.zoneAt(p.x,p.y+.1,p.z);
    const points=[];
    for(const route of routes)for(const [x,z] of route){
      for(let i=0;i<900;i++){
        const d=Math.hypot(x-p.x,z-p.z);
        if(d<.01)break;
        p.yaw=Math.atan2(p.x-x,p.z-z);
        p.update(Math.min(1/60,d/p.speed),{f:1,s:0});
        if(!p.grounded||p.y<garden.y-.05||p.y>garden.y+.5)throw Error('Roof support lost at '+[p.x,p.y,p.z]);
      }
      if(Math.hypot(x-p.x,z-p.z)>.1)throw Error('Garden route blocked at '+[p.x,p.y,p.z]+' heading to '+[x,z]);
      points.push(p.y);
    }
    return {zone:zone?.name,points,errors:K._.detailErrors};
  },{routes,garden});
  assert.equal(report.zone,'S GARDEN');
  assert.ok(Math.max(...report.points)>garden.y+.4,'raised lawn reached');
  assert.deepEqual([...errors,...report.errors],[]);
  console.log('The 11F garden is searchable. The greenhouse, dining aisle, corner lift link and stepped lawn are connected on foot.');
} finally {
  await browser.close();
  server.close();
}

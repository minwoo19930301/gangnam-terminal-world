// Run from the repository root. Optional SITE points at a published Pages build.
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {serve} from '../../../tests/serve.mjs';

const server=process.env.SITE?null:await serve(0);
const base=process.env.SITE??('http://127.0.0.1:'+server.address().port+'/');
const browser=await chromium.launch(process.argv.includes('--gpu')?
  {channel:'chromium',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']}:
  {args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const cases=[
  ['lebon/3F',[],['concourse-jewelry/jewelry-tray.glb']],
  ['lebon/1F?p=-237.547,0,11.3,107.652,-12',['concourse-jewelry/jewelry-tray.glb']],
  ['centralcity/B1?destination=sweet-park',['sweet-arcade/vault.glb','sweet-chefs-stage/counter.glb']],
  ['centralcity/B1?p=-44.188,-6,78.633,-158.661,-22',['sweet-arcade/SweetCanele.glb']],
  ['centralcity/B1?p=-47.121,-6,71.126,-158.661,-22',['sweet-arcade/SweetMangoTart.glb']],
  ['centralcity/B1?p=-47.55,-6,80.924,21.339,-22',['sweet-arcade/SweetBonbons.glb']],
  ['centralcity/B1?p=-44.484,-6,70.375,21.339,-22',['sweet-arcade/SweetCroissant.glb']]
];
try{
  for(const [route,required,excluded=[]] of cases){
    const page=await browser.newPage({viewport:{width:1080,height:680}});
    const errors=[],responses=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('response',r=>{if(r.url().endsWith('.glb'))responses.push(r);});
    const find=file=>responses.filter(r=>r.url().endsWith('/assets/models/'+file));
    try{
      await page.goto(base+'?fixedres=1#/'+route,{waitUntil:'domcontentloaded'});
      await page.waitForFunction(()=>window.__world?.ready,null,{timeout:90000});
      await page.locator('#start').click();
      await page.evaluate(()=>window.__world.setTimeMode('night'));
      await page.waitForFunction(()=>__world.renderer.info.render.frame>45);
      await page.waitForTimeout(500);
      for(const file of excluded)assert.equal(find(file).length,0,file);
      for(const file of required){
        const response=find(file)[0]??await page.waitForResponse(r=>r.url().endsWith('/'+file),{timeout:25000});
        assert.equal(response.status(),200,file);
        const bytes=await readFile(new URL('../'+file,import.meta.url));
        assert.ok(bytes.equals(await response.body()),'Mismatched '+file);
        assert.equal(find(file).length,1,file);
      }
      const state=await page.evaluate(()=>({errors:[...__world.errors,...__world.K._.detailErrors],
        y:__world.player.y,area:__world.area,calls:__world.renderer.info.render.calls}));
      assert.ok(state.area.includes(route.split('/')[0]),route);
      if(route.includes('/B1'))assert.ok(Math.abs(state.y+6)<.05,route);
      assert.deepEqual([...errors,...state.errors],[]);
      console.log(route,state.y,state.calls,required.join(',')||'cold');
    }finally{await page.close();}
  }
}finally{
  await browser.close();
  if(server)await new Promise(resolve=>server.close(resolve));
}

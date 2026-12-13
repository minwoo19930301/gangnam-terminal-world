import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {serve} from '../../../tests/serve.mjs';

const server = await serve();
const browser = await chromium.launch({channel:'chromium'});
try {
  for (const [name,file,arrival] of [
    ['애니타임','anytime.glb','-266.92,-6,-32.11,20.53'],
    ['명플라워','myeong.glb','321.12,-6,-252.54,20.53'],
  ]) {
    const page = await browser.newPage();
    const requests = [];
    page.on('request', r => { if (r.url().endsWith('/'+file)) requests.push(r.url()); });
    await page.goto('http://127.0.0.1:'+server.address().port+'/#/gotomall/B1?p='+arrival);
    await page.waitForFunction(()=>window.__world?.ready,null,{timeout:90000});
    await page.locator('#start').click();
    const display = '고투몰 진열 · '+name;
    await page.waitForFunction(n=>__world.scene.getObjectByName(n)?.levels[0].object.userData.loaded,display);
    const geometry = await page.evaluateHandle(n=>__world.scene.getObjectByName(n).levels[0].object.geometry,display);
    // Move the real player to the opposite side of the solid partition, then to the entrance.
    for (const [x,z,visible] of [[2.45,.9,false],[0,-1,true]]) {
      await page.evaluate(([name,x,z])=>{
        const {scene,K,player} = __world, lod = scene.getObjectByName(name);
        const position = lod.localToWorld(new K.THREE.Vector3(x,0,z));
        player.teleport(position.x,-6,position.z,
          Math.atan2(position.x-lod.position.x,position.z-lod.position.z));
      },[display,x,z]);
      await page.waitForFunction(({display,visible,geometry})=>{
        const [near,far] = __world.scene.getObjectByName(display).levels;
        return near.object.visible === visible && far.object.visible !== visible &&
          near.object.geometry === geometry && far.object.geometry !== geometry;
      },{display,visible,geometry},{timeout:10000});
    }
    assert.equal(requests.length,1,name+' must reuse its detailed fixture');
    await page.close();
    console.log(name+' 벽 뒤 간략 모델과 입구 상세 모델 재사용 확인');
  }
} finally {
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}

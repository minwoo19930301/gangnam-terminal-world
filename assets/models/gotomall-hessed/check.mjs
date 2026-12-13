import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {serve} from '../../../tests/serve.mjs';

const server=await serve(), browser=await chromium.launch({channel:'chromium'});
try {
  const page=await browser.newPage(), requests=[], errors=[];
  page.on('request',r=>{
    const path=new URL(r.url()).pathname;
    if (path.includes('/gotomall-hessed/') && path.endsWith('.glb')) requests.push(path.split('/').pop());
  });
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/#/gotomall/B1?p=73.46,-6,-146.23,188');
  await page.waitForFunction(()=>window.__world?.ready);
  await page.locator('#start').click();
  const label='헤쎄드 가방 진열';
  const visible=async level=>page.waitForFunction(([n,i])=>{
    const levels=__world.scene.getObjectByName(n)?.levels;
    return levels?.every(({object},j)=>object.visible===(i===j)) &&
      (i===2 || levels[i].object.userData.loaded);
  },[label,level],{timeout:10000});
  async function move(x,z) {
    await page.evaluate(([n,x,z])=>{
      const {scene,K,player}=__world, lod=scene.getObjectByName(n);
      const at=lod.localToWorld(new K.THREE.Vector3(x/lod.scale.x,0,z/lod.scale.z));
      player.teleport(at.x,-6,at.z,Math.atan2(at.x-lod.position.x,at.z-lod.position.z));
    },[label,x,z]);
  }
  await visible(0);
  await move(8.8,4.3); await visible(1);
  const geometry=await page.evaluateHandle(n=>__world.scene.getObjectByName(n).levels.map(l=>l.object.geometry),label);
  for (const [x,z,level] of [[3,-1,2],[0,-8,2],[10,-2,2],[8.8,4.3,1],[0,2,0]]) {
    await move(x,z);
    await visible(level);
  }
  assert.ok(await page.evaluate(({label,geometry})=>
    __world.scene.getObjectByName(label).levels.every((l,i)=>l.object.geometry===geometry[i]),{label,geometry}));
  assert.deepEqual(requests.sort(),['distant.glb','hessed.glb']);
  assert.deepEqual([...errors,...await page.evaluate(()=>[...__world.errors,...__world.K._.detailErrors])],[]);
  console.log('헤쎄드 입구·통로 상세 2단계, 측벽·후면 프록시, 복귀 후 캐시 재사용 확인');
} finally {
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}

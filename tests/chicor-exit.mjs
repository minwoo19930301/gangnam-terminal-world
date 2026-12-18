// Drive the real B1 player through both streaming pages, then walk from the
// bakery to the foot of the Honam escalators. Run with --gpu on macOS.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {serve} from './serve.mjs';
import {sweetParkPoint as point} from '../js/places/sweet-park-plan.js';

const server=await serve(0);
const browser=await chromium.launch(process.argv.includes('--gpu')
  ? {channel:'chromium',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']}
  : {args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:800,height:500}});
const errors=[],areas=[];
page.on('pageerror',e=>errors.push(e.message));
let lastPage;
async function walk(points) {
  let walking=false;
  try {
    for(const goal of points){
      const start=Date.now();
      let state;
      do {
        const next=await page.evaluate(([x,z])=>{
          const world=window.__world;
          if(!world?.ready)return;
          const p=world.player;
          p.yaw=Math.atan2(p.x-x,p.z-z);
          return {area:world.area,id:performance.timeOrigin,dist:Math.hypot(p.x-x,p.z-z),
            x:p.x,z:p.z,y:p.y,fly:p.fly,zone:world.phys.zoneAt(p.x,p.y+.1,p.z)?.name,
            errors:world.errors};
        },goal).catch(e=>{if(!e.message.includes('Execution context was destroyed'))throw e;});
        if(next){
          if(lastPage!==next.id){
            lastPage=next.id;
            areas.push(next.area);
            if(await page.locator('#start').isVisible())await page.locator('#start').click();
            walking=false;
          }
          if(!walking){
            await page.keyboard.up('w');
            await page.keyboard.down('w');
            walking=true;
          }
          assert.deepEqual(next.errors,[]);
          assert.ok(!next.fly && Math.abs(next.y+6)<.08,'B1 support '+JSON.stringify(next));
          state=next;
          if(state.dist<.42)break;
        }
        await page.waitForTimeout(35);
      }while(Date.now()-start<100000);
      assert.ok(state?.dist<.42,'blocked toward '+goal+' at '+JSON.stringify(state));
    }
  }finally{
    await page.keyboard.up('w');
  }
}
try{
  const [x,z]=point(1097,371);
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?q=low&traffic=0&view=1#/centralcity/B1?p='+[x,-6,z,291].join(','));
  await page.waitForFunction(()=>window.__world?.ready,null,{timeout:120000});
  await page.waitForTimeout(2500); // portal checks start 2.5 seconds after boot
  const shop='in:famille+centralcity',station='in:gotomall+station';
  const hall=[19.975,35.137];
  await walk([point(1097,282),hall]);
  assert.deepEqual(areas,[shop,station]);
  await walk([[9.692,39.0442],point(1097,295),point(1097,371)]);
  assert.deepEqual(areas,[shop,station,shop]);
  const cafe=point(1060,826);
  await page.evaluate(([x,z])=>window.__world.player.teleport(x,-6,z,0),cafe);
  const aisle=[point(1105,792),point(1220,792),point(1220,821),point(1292,821),[-69.8,101]];
  await walk(aisle);
  // Both escalator lanes cross the former B1 end wall, about 4 m into
  // the incline. Keep collision and the overhead space open throughout.
  await page.evaluate(()=>{
    const {player,phys}=window.__world;
    const L=Math.hypot(4.3,10.3);
    const lane=(u,t)=>[-69.2+(4.3*t+10.3*u)/L,102.5+(10.3*t-4.3*u)/L];
    for(const side of [-.78,.78]){
      const up=side<0;
      const [sx,sz]=lane(side,up?-1:L+.8),[gx,gz]=lane(side,up?L+.8:-1);
      player.teleport(sx,up?-6:0,sz,Math.atan2(sx-gx,sz-gz));
      for(let i=0;i<360&&Math.hypot(gx-player.x,gz-player.z)>.1;i++){
        player.update(1/60,{f:1,s:0});
        const {x,y,z}=player;
        if(phys.ceilingAbove(x,z,y+.2,y+1.8)<y+1.8)throw Error('blocked headroom');
      }
      if(Math.hypot(gx-player.x,gz-player.z)>.15||Math.abs(player.y-(up?0:-6))>.08)
        throw Error('blocked escalator '+side);
    }
  });
  await walk([...aisle.slice(0,-1).reverse(),cafe]);
  assert.deepEqual(errors,[]);
  console.log('OK: B1 CHICOR ↔ ENTER6 and Pompompurin ↔ Honam escalators.');
}finally{
  await browser.close();
  await new Promise(r=>server.close(r));
}

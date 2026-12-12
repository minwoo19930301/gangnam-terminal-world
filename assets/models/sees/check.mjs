// Check both public sides and the opaque walls through the normal 1F scene and player.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {serve} from '../../../tests/serve.mjs';

import {gateOneShops} from '../../../js/places/famille_gate1_plan.js';
import {terminalRotation as rotation,terminalOrigin,terminalPoint} from '../../../js/places/sweet-park-plan.js';
const [,,s0,,,front]=gateOneShops.find(([id])=>id===20);
const center=s0+4.24, a=Math.sin(rotation), b=Math.cos(rotation);
const W=(x,d)=>terminalPoint(center+x,front-d);
const local=(x,z)=>[(x-terminalOrigin[0])*a+(z-terminalOrigin[1])*b-center,
  front-(x-terminalOrigin[0])*b+(z-terminalOrigin[1])*a];
const names={entry:'체크 바닥과 검은 상호 외벽',gifts:'물결 선반과 선물 상자',counter:'둥근 주문대와 사선 견본장',
  chocolates:'통초콜릿과 잘라 보인 단면',pops:'개별 포장 롤리팝과 사탕',stand:'둥근 전시대의 포장 선물'};
const server=await serve(0),browser=await chromium.launch({channel:'chromium',headless:true,
  args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
try{
  const p=await browser.newPage({viewport:{width:1000,height:640}}),requests=[],errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',q=>{if(q.url().includes('/models/sees/')&&q.url().endsWith('.glb'))requests.push(q.url().split('/').pop());});
  const [x,z]=W(6,89);
  await p.goto('http://127.0.0.1:'+server.address().port+'/index.html#/famille/1F?p='+[x,0,z,0].join(','));
  await p.waitForFunction(()=>window.__world?.ready,null,{timeout:90000});await p.locator('#start').click();
  async function pose(u,d,vu,vd,pitch=0){
    const [x,z]=W(u,d),[tx,tz]=W(vu,vd),yaw=Math.atan2(x-tx,z-tz);
    await p.evaluate(([x,z,yaw,pitch])=>{__world.player.teleport(x,0,z,yaw);__world.player.pitch=pitch;},[x,z,yaw,pitch]);
    await p.waitForTimeout(340);
  }
  async function look(u,d,pitch=0){
    await p.evaluate(([x,z,pitch])=>{const a=__world.player;a.yaw=Math.atan2(a.x-x,a.z-z);a.pitch=pitch;},[...W(u,d),pitch]);
  }
  async function where(){
    const [x,z,y,zone]=await p.evaluate(()=>{const {x,y,z}=__world.player;return [x,z,y,__world.phys.zoneAt(x,y+.1,z)?.name];});
    return [...local(x,z),y,zone];
  }
  async function walk(u,d){
    const from=await where();await look(u,d);await p.keyboard.down('w');
    try{await p.waitForFunction(([x,z])=>Math.hypot(__world.player.x-x,__world.player.z-z)<.13,W(u,d),{timeout:7000});}
    catch(e){throw new Error('Walk '+from+' to '+[u,d]+' ended at '+await where(),{cause:e});}
    finally{await p.keyboard.up('w');}
    assert.ok(Math.abs((await where())[2])<.08,'level 1F');
  }
  async function high(key,minTris){
    await p.waitForFunction(([name,minTris])=>(__world.K.scene.getObjectByName('씨즈캔디 · '+name)?.children[0]?.geometry.index.count??0)>3*minTris,[names[key],minTris],{timeout:5000});
  }
  async function hold(ms){await p.keyboard.down('w');await p.waitForTimeout(ms);await p.keyboard.up('w');}
  await pose(6,89,6,93);assert.deepEqual(requests,[],'remote gallery cold');
  await pose(1.803,8.663,1.803,3.063);assert.deepEqual(requests,[],'opaque rear cold');
  await pose(5.953,4.063,2.103,4.063);assert.deepEqual(requests,[],'opaque shop partition cold');
  await pose(-6.097,-2.237,-9.897,-5.937);assert.deepEqual(requests,[],'facing away cold');
  await pose(1.453,-3.097,1.453,2.063);await high('entry',4000);
  assert.ok(!requests.includes('chocolates.glb')&&!requests.includes('pops.glb'),'distant sweets remain in silhouette');
  await walk(1.453,1.673);
  const inside=await where();assert.equal(inside[3],'씨즈캔디');
  await look(3.203,3.513);await high('gifts',2000);
  await look(-1.867,0.663,-0.28);await high('stand',600);
  await walk(-2.477,1.673);await walk(-5.847,1.673);await walk(-5.847,4.583);
  const gallery=await where();assert.ok(gallery[0]<-5.647&&gallery[3]!=='씨즈캔디','exit the second public side');
  await look(-2.797,4.503,-0.2);await high('counter',350);await high('chocolates',2000);
  await walk(-4.017,4.583);await look(-2.797,4.583,-0.42);await hold(480);
  const counter=await where();assert.ok(counter[0]<-3.697&&counter[0]>-3.947&&Math.abs(counter[2])<.08,'counter contact '+counter);
  await walk(-3.947,2.413);await look(-3.177,2.753,-0.5);await high('pops',500);
  await pose(-1.867,-2.267,-1.867,2.063);await hold(800);
  const window=await where();assert.ok(window[1]>-0.557&&window[1]<-0.277&&Math.abs(window[2])<.08,'front glazing contact '+window);
  await pose(1.803,8.663,1.803,3.063);
  const hidden=await p.evaluate(()=>__world.K._.details.filter(d=>d.name.startsWith('씨즈캔디 ')&&!d.name.includes('체크 바닥')).map(d=>d.hidden));
  assert.equal(hidden.length,5);assert.ok(hidden.every(Boolean),'five masked warm-cache displays '+hidden);
  await pose(-5.997,4.583,-2.797,4.523,-0.17);await high('chocolates',2000);
  assert.deepEqual(requests.toSorted(),Object.keys(names).map(k=>k+'.glb').sort());
  assert.deepEqual([...errors,...await p.evaluate(()=>[...__world.errors,...__world.K._.detailErrors])],[]);
  console.log(JSON.stringify({farCold:0,opaqueCold:0,behindCameraCold:0,opaqueRearWarmHidden:hidden.length,
    storefrontOnlyFarCandy:0,downloads:requests,inside,counter,window,side:gallery}));
}finally{await browser.close();await new Promise(r=>server.close(r));}

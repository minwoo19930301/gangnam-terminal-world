// The finished eight treads, the walking surface and eye-level views of Famille Gate 1.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import {chromium} from 'playwright';
import {serve} from './serve.mjs';
import {familleY} from '../js/places/famille_grade.js';

const folder=process.argv[2];
if(folder)await fs.mkdir(folder,{recursive:true});
const angle=Math.atan2(.3639,.9315), sn=Math.sin(angle), cs=Math.cos(angle);
const point=(s,t)=>({x:-135.7+sn*s+cs*t, z:9.9+cs*s-sn*t});
const stairs=21.025, bypass=24.65, tread=.30, head=169.88, foot=172.28;
const top=t=>t===bypass?167.28:head;
const elevation=(s,t)=>familleY*Math.max(0,Math.min(1,(s-top(t))/(foot-top(t))));
const server=await serve(0);
const browser=await chromium.launch({channel:'chromium',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
const page=await browser.newPage({viewport:{width:1050,height:660}}), errors=[];
page.on('pageerror',error=>errors.push(error.message));

function cast({origin,direction,length}) {
  const w=window.__world, T=w.K.THREE;
  const ray=new T.Raycaster(new T.Vector3(...origin),new T.Vector3(...direction),.01,length);
  const hits=ray.intersectObjects(w.scene.children,true);
  const hit=hits.find(({object})=>{
    for(let n=object;n;n=n.parent)if(!n.visible)return false;
    return true;
  });
  return hit && {y:hit.point.y,distance:hit.distance,name:hit.object.name,
    support:w.phys.support(origin[0],origin[2],.25).y};
}

async function walk(start,end,t) {
  const yaw=angle+(end>start?Math.PI:0);
  await pose(start,t,elevation(start,t),yaw,-.12);
  await page.keyboard.down('w');
  try {
    const row=await page.evaluate(({first,sign,end,t,sn,cs})=>new Promise((resolve,reject)=>{
      const w=window.__world,p=w.player,start=performance.now();
      const eye=p.eye, heights=[], frames=[];
      let prev;
      function sample(now) {
        if(now-start>30000){reject(new Error('continuous keyboard walk stopped at '+[p.x,p.y,p.z]));return;}
        if(prev!==undefined)frames.push(now-prev);
        prev=now;
        const s=(p.x+135.7)*sn+(p.z-9.9)*cs;
        const across=(p.x+135.7)*cs-(p.z-9.9)*sn;
        heights.push({s,y:p.y,cameraY:w.camera.position.y,offset:w.camera.position.y-p.y-eye,drift:across-t});
        // A long frame can step across an entire tread. Detect crossing
        // the finish line without relying on a frame inside a tiny radius.
        if(sign*(end-s)>.05){requestAnimationFrame(sample);return;}
        frames.sort((a,b)=>a-b);
        resolve({distance:Math.hypot(p.x-first.x,p.z-first.z),heights,peak:frames.at(-1),p95:frames[Math.ceil(frames.length*.95)-1]});
      }
      requestAnimationFrame(sample);
    }),{first:point(start,t),sign:Math.sign(end-start),end,t,sn,cs});
    return row;
  } finally {await page.keyboard.up('w');}
}

async function pose(s,t,y,yaw,pitch) {
  await page.evaluate(p=>Object.assign(window.__world.player,p),{...point(s,t),y,yaw,pitch,vy:0});
  await page.waitForTimeout(220);
}
const round=v=>+v.toFixed(3);
try {
  const start=point(175.5,stairs);
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html?fixedres=1&view=1#/famille/1F?p='+[start.x,familleY,start.z,angle*180/Math.PI].join(','),{waitUntil:'domcontentloaded',timeout:120000});
  await page.waitForFunction(()=>window.__world?.ready,null,{timeout:120000});
  assert.equal(await page.locator('#map-mini-floor').textContent(),'1F');
  await page.keyboard.press('m');
  assert.equal(await page.locator('[data-layer="floor"]').getAttribute('aria-pressed'),'true');
  assert.equal(await page.locator('#map-floor-select').inputValue(),'1F');
  await page.keyboard.press('Escape');
  await page.evaluate(()=>{window.__world.setTimeMode('day');document.body.classList.add('shot');});
  await page.addStyleTag({content:'#toast,#prompt{display:none!important}'});
  await page.waitForTimeout(600);
  const floors=[];
  // Include the lane next to the relocated brick pier, not only the centre.
  const lanes=[19.25,stairs,22.8];
  for(const t of lanes)for(let i=0;i<8;i++) {
    const s=head+(i+.5)*tread;
    const {x,z}=point(s,t);
    const hit=await page.evaluate(cast,{origin:[x,.65,z],direction:[0,-1,0],length:2.1});
    floors.push([s,t,hit&&round(hit.y)]);
    assert.ok(hit && Math.abs(hit.y+.17*i)<.015,'visible tread elevation at '+s+'/'+t+' '+JSON.stringify(hit));
    assert.ok(Math.abs(hit.support-elevation(s,t))<.005,'walking plane through tread '+(i+1)+' at '+t);
  }
  const rows=[];
  for(const t of [...lanes,bypass]) {
    for(const [a,b] of [[175.5,162.7],[162.7,175.5]]) {
      const row=await walk(a,b,t), inside=row.heights.filter(h=>h.s>top(t)&&h.s<foot);
      const lowest=Math.min(...row.heights.map(h=>h.y));
      const highest=Math.max(...row.heights.map(h=>h.y));
      const headOffset=Math.max(...row.heights.map(h=>Math.abs(h.offset)));
      const largestJump=Math.max(...row.heights.map((h,i)=>i?Math.abs(h.cameraY-row.heights[i-1].cameraY):0));
      assert.ok(row.distance>12.7 && row.distance<13.45,'walked the complete approach');
      // At 4.2 m/s the engine can advance 63 cm per rendered frame on a
      // slow GPU. Check every tread above independently of the render rate.
      const maxStep=4.2*.15;
      assert.ok(inside.length>=Math.floor((foot-top(t))/maxStep),'sampled the moving camera on the incline');
      assert.ok(Math.abs(highest)<.001,'no hump above the Honam landing');
      assert.ok(Math.abs(lowest-familleY)<.001,'Famille landing');
      assert.ok(headOffset<.025,'camera tracks the actual player');
      for(const h of row.heights){
        assert.ok(Math.abs(h.drift)<.05,'unobstructed lane at '+h.s+'/'+t);
        assert.ok(Math.abs(h.y-elevation(h.s,t))<.015,'walking height at '+h.s+'/'+t+' was '+h.y);
      }
      for(let i=1;i<row.heights.length;i++){
        const previous=row.heights[i-1],current=row.heights[i];
        assert.ok(Math.abs(current.s-previous.s)<=maxStep+.001,'camera did not skip a frame of movement');
        const delta=current.cameraY-previous.cameraY;
        assert.ok(delta*Math.sign(b-a)<=.001,'camera never reverses along the grade');
        assert.ok(Math.abs(delta)<Math.abs(familleY/(foot-top(t))*(current.s-previous.s))+.01,'eye moves continuously along the grade');
      }
      rows.push({t,direction:a>b?'up':'down',metres:round(row.distance),lowest:round(lowest),highest:round(highest),cameraDelta:round(largestJump),p95:round(row.p95),maximum:round(row.peak)});
    }
  }
  const views=[];
  for(const [label,s,t,y,sign] of [['ascent',173.8,stairs,familleY,-1],['descent',167.7,stairs,0,1]]) {
    for(const mode of ['day','night']) {
      await pose(s,t,y,sign<0?angle:angle+Math.PI,-.18);
      await page.evaluate(m=>window.__world.setTimeMode(m),mode);
      await page.waitForTimeout(230);
      const cameraY=await page.evaluate(()=>window.__world.camera.position.y);
      for(const offset of [-.62,0,.62]) {
        const {x,z}=point(s,t+offset);
        const hit=await page.evaluate(cast,{origin:[x,cameraY,z],direction:[sn*sign,0,cs*sign],length:5});
        assert.equal(hit,undefined,'eye-level stair sightline at '+t+' / '+offset+' '+label+' '+mode+': '+JSON.stringify(hit));
      }
      views.push([label,mode,round(cameraY)]);
      if(folder)await page.screenshot({path:path.join(folder,label+'-'+mode+'.jpg'),type:'jpeg',quality:84});
    }
  }
  assert.deepEqual(errors,[]);
  assert.deepEqual(await page.evaluate(()=>window.__world.errors),[]);
  console.log(JSON.stringify({floors,walks:rows,views},null,2));
} finally {await browser.close();await new Promise(done=>server.close(done));}

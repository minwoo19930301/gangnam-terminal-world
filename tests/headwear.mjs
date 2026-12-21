// node tests/headwear.mjs — compare actual shop meshes and player meshes.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {serve} from './serve.mjs';

const server=await serve();
const browser=await chromium.launch({channel:'chromium'});
try {
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/headwear.html',r=>r.fulfill({contentType:'text/html',
    body:'<script type="importmap">{"imports":{"three":"./assets/vendor/three-r160/three.module.min.js","three/addons/":"./assets/vendor/three-r160/"}}</script>'}));
  await page.goto('http://127.0.0.1:'+server.address().port+'/headwear.html');
  const counts=await page.evaluate(async()=>{
    const THREE=await import('three');
    const {createAvatar}=await import('./js/character/index.js');
    const {appearance}=await import('./js/shopping/wardrobe.js');
    const {productModel}=await import('./js/shopping/product-view.js');
    const {displayGoods}=await import('./assets/models/shopping-goods/counter.js');
    const shelves = [];
    const kit={THREE,detail:(opt,render)=>shelves.push({opt,render}),addMesh:root=>kit.last=root};
    for (const productName of ['블랙 로고 볼캡','모자','여성 바이저','키즈 시어링 버킷햇']) {
      displayGoods(kit,{name:'진열',shape:'hat',productName,positions:[[0,0,0]],angle:0,ground:0});
    }
    for (const {opt} of shelves) await opt.resource.load();
    for (const [i,name] of ['블랙 로고 볼캡','모자','여성 바이저','키즈 시어링 버킷햇'].entries()) {
      shelves[i].render();
      const {model}=await productModel({shape:'hat',name});
      model.traverse(part=>{
        if (!part.isMesh) return;
        const copy=kit.last.children.find(m=>m.material.name===part.material.name);
        if (copy.geometry!==part.geometry||copy.material.color.getHex()!==part.material.color.getHex())
          throw Error('Shelf mismatch for '+name);
      });
    }
    const avatar=createAvatar({THREE,scene:new THREE.Scene()});
    const cap=()=>avatar.rig.bones.head.children.find(o=>o.name==='hat');
    const hair=()=>avatar.hero.levels.map(level=>level.meshes.hair.geometry.attributes.position.array);
    const cases=[];
    for(const female of [false,true]) {
      const bag={items:[],equipped:{},female};
      const bare=appearance(bag);
      await avatar.load(bare);
      const original=hair().map(a=>a.slice());
      for(const name of ['모자','여성 바이저','키즈 시어링 버킷햇','그레이 솔리드 레터링 볼캡']) {
        const item={name,shape:'hat'};
        const look=appearance(bag,item);
        await avatar.load(look);
        const worn=cap();
        if (!worn?.visible) throw Error('Missing hat on head bone');
        const {model}=await productModel(item);
        let vertices=0, elements=0;
        model.traverse(m=>{
          if (!m.isMesh) return;
          // No substitute geometry. Merging into one draw may only shift indices.
          const source=m.geometry.index.array, target=worn.geometry.index.array;
          const rgb=new THREE.Color().fromBufferAttribute(worn.geometry.attributes.color,vertices);
          if (rgb.getHex()!==m.material.color.getHex()) throw Error(name+' worn colour mismatch');
          for(let i=0;i<source.length;i++) {
            if(target[elements+i]!==source[i]+vertices) throw Error(name+' index mismatch');
          }
          elements+=source.length;
          vertices+=m.geometry.attributes.position.count;
        });
        if (vertices!==worn.geometry.attributes.position.count || elements!==worn.geometry.index.count)
          throw Error('Mesh sizes differ');
        if (!hair().some((a,i)=>a.some((v,j)=>original[i][j]!==v))) throw Error('Missing hair tuck');
        cases.push(elements);
      }
      await avatar.load(bare);
      if(cap().visible || hair().some((a,i)=>a.some((v,j)=>original[i][j]!==v))) throw Error('Hair restoration failed');
    }
    return cases;
  });
  assert.deepEqual(counts.slice(0,4),counts.slice(4));
  assert.equal(counts[0],counts[3]);
  assert.equal(new Set(counts).size,3);
  assert.deepEqual(errors,[]);
  console.log('OK · cap, visor, bucket, both avatars, original hair after removal');
} finally {
  await browser.close();
  server.close();
}

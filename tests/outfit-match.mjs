// Check the colours encoded in the actual Blender assets, including the
// trim, not just agreement between two copies of an appearance object.
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {serve} from './serve.mjs';
import {finishOf} from '../js/shopping/finishes.js';

const server = process.env.OUTFIT_URL ? null : await serve();
const url = new URL(process.env.OUTFIT_URL ?? 'http://127.0.0.1:'+server.address().port+'/');
url.hash = '/gotomall/B1?p=52.496,-6,-136.991,200.531,-12';
url.searchParams.set('view','3');
url.searchParams.set('traffic','0');
const browser = await chromium.launch({channel:'chromium',args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
try {
  const page = await browser.newPage({viewport:{width:1100,height:760}});
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  async function enter() {
    await page.goto(url.href,{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>window.__world?.ready,null,{timeout:120000});
    if (await page.locator('#start').isVisible()) await page.locator('#start button').click();
    await page.waitForFunction(()=>__world.character.avatar?.loaded);
  }
  await enter();
  const comparisons = await page.evaluate(async()=>{
    const {productModel} = await import('./js/shopping/product-view.js');
    const {slotOf, previewLook} = await import('./js/shopping/wallet.js');
    const {finishOf} = await import('./js/shopping/finishes.js');
    const shapes = ('jacket coat puffer shirt cardigan vest stripedshirt hoodie dress blouse pajamas hanbok '+
      'knitwear sweatshirt sleeveless jeans trousers bermudas skirt shoe loafer ankleboot clog hat hairclip scarf '+
      'eyeglasses watch runningwatch ring crownring fishring gemring fivestonering earrings piercingstuds bracelet '+
      'tennisbracelet ballpendant jewelry lipstick').split(' ');
    const checks = [];
    for (const shape of shapes) {
      const samples = ['jacket','hat','skirt','shoe'].includes(shape) ? ['기본','검정','화이트','기본'] : ['기본'];
      const models = [];
      for (const name of samples) {
        const item = {name,shape};
        models.push({item, ...await productModel(item)});
      }
      // Read after loading every colourway to catch shared material mutation.
      for (const {item,model} of models) {
        const slot = slotOf(item), {material,detail} = finishOf(item), colors = {};
        model.traverse(node=>{if(node.isMesh) colors[node.material.name]=node.material.color.getHex();});
        for (const female of [false,true]) {
          const look = previewLook({items:[],equipped:{},female},{...item,merchant:female?'가':'나'});
          checks.push({item,display:colors[material],detail:colors[detail],wear:look[slot+'Color'],trim:look[slot+'Trim']});
          if (shape==='pajamas' && (look.bottomShape!=='trousers'||look.bottomColor!==look.jacketColor)) throw Error(shape);
        }
      }
    }
    return checks;
  });
  for (const c of comparisons) {
    const msg = JSON.stringify(c);
    assert.equal(c.display,finishOf(c.item).color,msg);
    assert.equal(c.display,c.wear,msg);
    assert.equal(c.detail,c.trim,msg);
  }
  await page.waitForFunction(()=>document.querySelector('#prompt').textContent.includes('사치'));
  await page.keyboard.press('KeyE');
  await page.waitForSelector('#shop[open] #shop-wear:enabled');
  const loaded = () => page.waitForFunction(()=>!document.querySelector('#model-status').textContent);
  const expected = {};
  for (const [name,slot] of [['재킷','jacket'],['모자','hat']]) {
    await page.locator('#shop-items button').filter({hasText:name}).click();
    await loaded();
    const item = {name,shape:slot}, {color,trim} = finishOf(item);
    expected[slot+'Shape']=slot;
    expected[slot+'Color']=color;
    expected[slot+'Trim']=trim;
    assert.equal(await page.locator('#shop-product').evaluate(el=>el.style.getPropertyValue('--swatch')),'#'+color.toString(16).padStart(6,'0'));
    await page.locator('#shop-fit').click();
    await loaded();
    await page.locator('#shop-wear').click();
    await page.waitForFunction(()=>document.querySelector('#shop-wear').textContent.includes('해제'));
    await loaded();
  }
  await page.keyboard.press('Escape');
  const verify = async () => {
    await page.waitForFunction(()=>__world.character.avatar?.state.look?.hat);
    const look = await page.evaluate(()=>__world.character.avatar.state.look);
    for (const [key,value] of Object.entries(expected)) assert.equal(look[key],value,key);
    const bag = await page.evaluate(async()=>(await import('./js/shopping/wallet.js')).readBag());
    assert.equal(bag.items.length,2);
    return bag.coins;
  };
  const coins = await verify();
  await page.goto('about:blank');
  await enter();
  assert.equal(await verify(),coins);
  assert.deepEqual(errors,[]);
  console.log('OK ·',comparisons.length,'product and avatar finish checks, shop try-on, wear, game character and reload');
} finally {
  await browser.close();
  server?.close();
}

// Exercise the fitted meshes against the four shipped bind meshes.
import { chromium } from 'playwright';
import { serve } from './serve.mjs';

const server=await serve(0);
const browser=await chromium.launch({channel:'chromium'});
try {
  const page=await browser.newPage();
  await page.route('**/fitting.html',route=>route.fulfill({contentType:'text/html',body:`
    <script type="importmap">{"imports":{"three":"./assets/vendor/three-r160/three.module.min.js","three/addons/":"./assets/vendor/three-r160/"}}</script>
  `}));
  await page.goto('http://127.0.0.1:'+server.address().port+'/fitting.html');
  await page.evaluate(async()=>{
    const THREE=await import('three');
    const {createAvatar}=await import('/js/character/index.js');
    const {loadHero}=await import('/js/character/hero.js');
    const avatar=createAvatar({THREE,scene:new THREE.Scene()});
    const check=(ok,message)=>{if(!ok) throw Error(message);};
    const extent=p=>{
      let width=0,depth=0;
      for (let i=0;i<p.count;i++) {
        const y=p.getY(i),x=Math.abs(p.getX(i));
        if(y>=1.35 && y<1.46) width=Math.max(width,x);
        if(y>1.23 && y<1.4 && x<.11) depth=Math.max(depth,p.getZ(i));
      }
      return {width,depth};
    };
    for (const female of [false,true]) for (const jacket of [false,true]) {
      const look={female,jacket,jacketShape:jacket?'stripedshirt':undefined};
      check(await avatar.load(look),'Load avatar');
      const {style}=avatar.state;
      const raw=await loadHero('minjun',{url:'assets/characters/'+style+'/'});
      for(const [li,level] of avatar.hero.levels.entries()) for (const part of ['body','cloth']) {
        const base=raw.lods[li][part].attributes;
        const fit=level.meshes[part].geometry.attributes;
        const key=style+'/'+li+'/'+part;
        for (const attr of ['skinIndex','skinWeight']) {
          check(fit[attr].array.every((v,i)=>v===base[attr].array[i]),key+' weights');
        }
        check(fit.normal.array.every(Number.isFinite),key+' normals');
        const p=fit.position, q=base.position;
        for (let i=0;i<p.count;i++) {
          const y=q.getY(i);
          check(y===p.getY(i),key+' height');
          if (!female || y<1.15 || y>1.52) {
            check(q.getX(i)===p.getX(i) && q.getZ(i)===p.getZ(i),key+' unintended displacement');
          }
        }
        if (!female) continue;
        const before=extent(q),after=extent(p);
        const ratio=after.width/before.width;
        if (part===(jacket?'cloth':'body')) check(ratio>.95 && ratio<.975,key+' shoulder ratio '+ratio);
        if (part==='cloth') check(after.depth<=before.depth+.001,key+' depth grew');
      }
    }
  });
  console.log('OK: female shoulder fit, proportions and rig, unchanged male meshes across all four styles and three LODs');
} finally {
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}

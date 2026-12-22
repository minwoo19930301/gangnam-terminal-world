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
    const {BONE_INDEX}=await import('/js/character/rig.js');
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
    // Compare the same vertices of the whole clothing base, including panels
    // hidden by a particular shirt. The rig separates overlapping sleeves.
    const spine=new Set([BONE_INDEX.spine1,BONE_INDEX.spine2,BONE_INDEX.spine3]);
    const torsoRatio=(base,p,low,high)=>{
      const {position:q,skinWeight,skinIndex}=base;
      let left=0,right=0,fitLeft=0,fitRight=0;
      for (let i=0;i<q.count;i++) {
        const y=q.getY(i);
        if (y<low || y>high) continue;
        let weight=0;
        for (let j=0;j<4;j++) {
          if (spine.has(skinIndex.getComponent(i,j))) weight+=skinWeight.getComponent(i,j);
        }
        if (weight<.5) continue;
        left=Math.min(left,q.getX(i));
        right=Math.max(right,q.getX(i));
        fitLeft=Math.min(fitLeft,p.getX(i));
        fitRight=Math.max(fitRight,p.getX(i));
      }
      check(left<0 && right>0,'Missing torso vertices at '+low+'–'+high);
      return (fitRight-fitLeft)/(right-left);
    };
    for (const female of [false,true]) for (const jacket of [false,true]) {
      const look={female,jacket,jacketShape:jacket?'stripedshirt':undefined};
      check(await avatar.load(look),'Load avatar');
      const {style}=avatar.state;
      const raw=await loadHero('minjun',{url:'assets/characters/'+style+'/'});
      check(avatar.hero.levels.length===3,style+' LOD count');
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
          if (!female || y<=.99 || y>=1.52) {
            check(q.getX(i)===p.getX(i) && q.getZ(i)===p.getZ(i),key+' unintended displacement');
          }
        }
        if (!female) continue;
        const before=extent(q),after=extent(p);
        const ratio=after.width/before.width;
        if (part===(jacket?'cloth':'body')) check(ratio>.95 && ratio<.975,key+' shoulder ratio '+ratio);
        if (part==='cloth') {
          check(after.depth<=before.depth+.001,key+' depth grew');
          // The far starter top has its nearest waist vertices at 1.137 and 1.144 m.
          const waist=torsoRatio(base,p,1.09,1.15);
          const chest=torsoRatio(base,p,1.28,1.33);
          check(waist>.85 && waist<.92,key+' waist width ratio '+waist);
          check(chest>.87 && chest<.94,key+' chest width ratio '+chest);
        }
      }
    }
    // The waistband must follow the tucked-in top in all three LODs.
    for (const shape of ['skirt','dress']) {
      const dress=shape==='dress';
      await avatar.load({female:true,jacket:dress,jacketShape:dress?'dress':undefined,
        bottom:!dress,bottomShape:dress?undefined:'skirt'});
      for (const {g} of avatar.hero.levels) {
        const band=g.getObjectByName('hero_'+shape).geometry.attributes.position;
        let radius=0;
        for(let i=0;i<band.count;i++) {
          if (band.getY(i)>1.04) radius=Math.max(radius,Math.abs(band.getX(i)));
        }
        check(radius>.13 && radius<.15,shape+' waistband '+radius);
      }
    }
  });
  console.log('OK: female waist, chest, shoulder fit and rig, unchanged male meshes across all four styles and three LODs');
} finally {
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}

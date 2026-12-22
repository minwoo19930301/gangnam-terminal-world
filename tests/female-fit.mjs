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
    const camera=new THREE.PerspectiveCamera();
    avatar.fadeTo(1,0);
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
    const hips=new Set([BONE_INDEX.hips,BONE_INDEX.thighL,BONE_INDEX.thighR]);
    const widthRatios=(base,p,bones,low,high,fromZ=-Infinity,toZ=Infinity)=>{
      const {position:q,skinWeight,skinIndex}=base;
      let left=0,right=0,fitLeft=0,fitRight=0;
      for (let i=0;i<q.count;i++) {
        const y=q.getY(i),z=q.getZ(i);
        if (y<low || y>high || z<fromZ || z>toZ) continue;
        let weight=0;
        for (let j=0;j<4;j++) {
          if (bones.has(skinIndex.getComponent(i,j))) weight+=skinWeight.getComponent(i,j);
        }
        if (weight<.5) continue;
        left=Math.min(left,q.getX(i));
        right=Math.max(right,q.getX(i));
        fitLeft=Math.min(fitLeft,p.getX(i));
        fitRight=Math.max(fitRight,p.getX(i));
      }
      check(left<0 && right>0,'Missing vertices at '+low+'–'+high);
      return [fitLeft/left,fitRight/right];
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
          // Only the clothing mesh contains hips. Skin in this band is hands.
          if (!female || y<=.67 || y>=1.52 || (part==='body' && y<=.99)) {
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
          const waist=widthRatios(base,p,spine,1.09,1.15);
          const hip=widthRatios(base,p,hips,.82,.95);
          // Compare the front with the back on each side. Scaling the whole
          // ribcage or adding depth alone must not pass the shape check.
          const back=widthRatios(base,p,spine,1.28,1.35,-Infinity,0);
          const front=widthRatios(base,p,spine,1.28,1.35,.05);
          for (const side of [0,1]) {
            check(waist[side]>.85 && waist[side]<.92,key+' waist width ratio '+waist);
            check(hip[side]>.90 && hip[side]<.97,key+' hip width ratio '+hip);
            check(back[side]>.86 && back[side]<.92,key+' back width ratio '+back);
            check(front[side]>back[side]+.01 && front[side]<1.05,key+' chest profile '+front+' vs '+back);
          }
        }
      }
    }
    // Check the same idle used in the fitting room, through a full walk
    // and back to standing. A wider hem needs more wrist clearance.
    for (const skirt of [false,true]) {
      await avatar.load({female:true,bottom:skirt,bottomShape:skirt?'skirt':undefined});
      avatar.still();
      const b=avatar.rig.bones;
      const hand=new THREE.Vector3();
      let z=0;
      for (let frame=0;frame<=360;frame++) {
        const speed=frame>=90 && frame<210 ? 1.55 : 0;
        z+=speed/60;
        camera.position.set(0,1,z+3);
        avatar.update(frame ? 1/60 : 0,{x:0,y:0,z,face:0,intent:speed,visible:true,camera});
        for (const side of ['L','R']) {
          const wrist=b['hand'+side];
          if (frame<90 || frame>=330) {
            const shoulder=b['upperarm'+side].matrixWorld.elements;
            const elbow=b['forearm'+side].matrixWorld.elements;
            check(Math.abs(elbow[12]-shoulder[12])<(skirt ? .03 : .022),'Elbow splayed '+side);
            check(shoulder[13]-wrist.matrixWorld.elements[13]>.50,'Wrist raised '+side);
          }
          hand.setFromMatrixPosition(wrist.matrixWorld);
          b.hips.worldToLocal(hand);
          if (hand.y<-.015 && Math.abs(hand.z)<.105)
            check(Math.abs(hand.x)>(skirt ? .24 : .215),'Wrist inside hip at '+frame+' '+side);
        }
      }
    }
    // The separate skirt panels must follow the tucked-in top and hip curve.
    for (const shape of ['skirt','dress']) {
      const dress=shape==='dress';
      await avatar.load({female:true,jacket:dress,jacketShape:dress?'dress':undefined,
        bottom:!dress,bottomShape:dress?undefined:'skirt'});
      for (const {g} of avatar.hero.levels) {
        const band=g.getObjectByName('hero_'+shape).geometry.attributes.position;
        let radius=0,hipRadius=0;
        for(let i=0;i<band.count;i++) {
          const y=band.getY(i),x=Math.abs(band.getX(i));
          if (y>1.04) radius=Math.max(radius,x);
          if (y>.84 && y<.91) hipRadius=Math.max(hipRadius,x);
        }
        check(radius>.13 && radius<.15,shape+' waistband '+radius);
        check(hipRadius>.18 && hipRadius<.205,shape+' hip radius '+hipRadius);
      }
    }
  });
  console.log('OK: female hip, waist, chest, shoulder fit and rig, unchanged male meshes across all four styles and three LODs');
} finally {
  await browser.close();
  await new Promise(resolve=>server.close(resolve));
}

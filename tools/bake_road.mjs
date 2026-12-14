// Original, seamless pavement. Run "node tools/bake_road.mjs" from the repo root.
// Chromium provides the same deterministic canvas paths and JPEG encoder as the game.
import { chromium } from 'playwright';
import { writeFile, mkdir } from 'node:fs/promises';

const out = new URL('../assets/textures/roads/', import.meta.url);
await mkdir(out, {recursive:true});
const browser = await chromium.launch({channel:'chromium'});
try {
  const page = await browser.newPage();
  const data = await page.evaluate(bake);
  for (const [path,uri] of Object.entries(data))
    await writeFile(new URL(path,out), Buffer.from(uri.split(',')[1],'base64'));
} finally {
  await browser.close();
}

function bake() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  let seed = 31807;
  const random = () => (seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296;
  const signed = () => random()*2 - 1;
  const mix = (a,b,t) => a + (b-a)*t;
  const smooth = t => t*t*(3-2*t);
  function field(n) {
    const grid = Float32Array.from({length:n*n},signed);
    return (x,y) => {
      const u = n*x/size, v = n*y/size, i = Math.floor(u), j = Math.floor(v);
      const l = i%n, r = (i+1)%n, a = (j%n)*n, b = ((j+1)%n)*n;
      const t = smooth(u-i);
      return mix(mix(grid[l+a],grid[r+a],t), mix(grid[l+b],grid[r+b],t), smooth(v-j));
    };
  }
  const coat = field(8), scuff = field(30), grit = field(131), pores = field(359);
  // A 2.56 m tile, at 2.5 mm per texel. The finer particles are almost
  // buried in bitumen. Traffic exposes the upper facets of larger chips.
  function minerals() {
    const image = ctx.createImageData(size,size), data = image.data;
    const bed = new Float32Array(size*size);
    for (let y=0,k=0;y<size;y++) for (let x=0;x<size;x++,k+=4) {
      bed[k/4] = 3*coat(x,y) + 6*scuff(x,y) + 11*grit(x,y);
      const v = 72 + bed[k/4] + 12*pores(x,y) + signed()*16;
      data[k]=v+2; data[k+1]=v; data[k+2]=v+1; data[k+3]=255;
    }
    // Layer crushed stone, fines and occasional quartz. Each stone wraps
    // across tile boundaries. Its contact rim sinks into the binder and the
    // exposed crown contributes to the game's derivative-based roughness.
    for (const [count, radius, width, strength] of [
      [39000, 1.9, 2.5, .93], [105000, .7, 1.4, .80], [144000, .32, .64, .72]
    ]) {
      for (let i=0;i<count;i++) {
        const x=random()*size, y=random()*size;
        const rx=radius+random()**1.4*width, ry=rx*(.48+.46*random());
        const a=Math.PI*random(), c=Math.cos(a), s=Math.sin(a);
        const edge=.55+.38*random(), angle=.57+.27*random();
        const l=60+random()**1.9*72+(random()<.012 ? 55 : 0);
        const warm=signed()*11, plane=signed()*13;
        for(let j=Math.floor(y-rx-1);j<=y+rx+1;j++) for(let h=Math.floor(x-rx-1);h<=x+rx+1;h++){
          const u=((h-x)*c+(j-y)*s)/rx, v=((j-y)*c-(h-x)*s)/ry;
          const d=Math.max(Math.abs(u),Math.abs(v),angle*Math.abs(u+v),edge*Math.abs(u-v));
          if(d>1.26)continue;
          const k=4*((h&(size-1))+size*(j&(size-1)));
          const crown = Math.max(0, 1-d*d);
          const light=l+signed()*11+plane*u+9*crown+bed[k/4]*.75;
          const t = Math.min(1,crown*2.1)*strength;
          const lip = 1 - Math.max(0,1-Math.abs(d-.95)*3.2)*.23;
          data[k]=mix(data[k]*lip,light+2+warm,t);
          data[k+1]=mix(data[k+1]*lip,light+warm*.25,t);
          data[k+2]=mix(data[k+2]*lip,light+1-warm*.58,t);
        }
      }
    }
    ctx.putImageData(image,0,0);
    return canvas.toDataURL('image/jpeg',.92);
  }
  // Separate 18 m matrix of saw cuts, tamped repairs and branching sealant.
  // A mid-grey base means old asphalt, light areas are oxidised or abraded.
  function repairs() {
    ctx.fillStyle='#808080';ctx.fillRect(0,0,size,size);
    const grey = v => 'rgb('+v+','+v+','+v+')';
    function brokenLine(x,y,x1,y1,roughness,path=ctx) {
      const dx=x1-x,dy=y1-y,span=Math.hypot(dx,dy);
      if(span<2){path.lineTo(x1,y1);return;}
      const wobble=signed()*roughness;
      const mx=(x+x1)/2-dy*wobble, my=(y+y1)/2+dx*wobble;
      brokenLine(x,y,mx,my,roughness,path);
      brokenLine(mx,my,x1,y1,roughness,path);
    }
    // A saw-cut utility trench, rectangular service patches and one
    // irregular hand-tamped infill. Some were resealed over older work.
    function patch(points, brightness, roughness) {
      const path = new Path2D();
      path.moveTo(...points[0]);
      points.forEach((p,i)=>brokenLine(...p,...points[(i+1)%points.length],roughness,path));
      path.closePath();
      // The fine exposed edge beside the darker, wider bituminous seal.
      ctx.lineJoin='round';
      ctx.lineWidth=6; ctx.strokeStyle=grey(144); ctx.stroke(path);
      ctx.fillStyle=grey(brightness); ctx.fill(path);
      ctx.lineWidth=3.1; ctx.strokeStyle=grey(70); ctx.stroke(path);
      ctx.lineWidth=1.05; ctx.strokeStyle=grey(35); ctx.stroke(path);
    }
    patch([[88,85],[256,85],[256,318],[213,318],[213,383],[88,383]],100,.008);
    patch([[78,210],[158,210],[158,433],[78,433]],81,.006);
    patch([[464,507],[667,507],[667,611],[464,611]],162,.005);
    patch([[645,371],[699,371],[699,888],[645,888]],81,.004);
    patch([[833,167],[928,161],[931,212],[907,228],[865,225],[827,197]],104,.047);
    patch([[330,816],[458,816],[458,885],[330,885]],111,.012);
    // Paired roller passes. Fade out on the perimeter of the patch so
    // these faint grooves never interrupt the surrounding asphalt.
    ctx.save();
    ctx.beginPath(); ctx.rect(650,374,44,511); ctx.clip();
    for (let x=650; x<694; x+=1.8) {
      ctx.fillStyle=grey(67+random()*28);
      ctx.fillRect(x,374+random()*5,.7,497);
    }
    ctx.restore();
    function fissure(x,y,a,length,width) {
      const count=Math.ceil(length/15), path=[[x,y]];
      for(let i=0;i<count;i++){
        const t=a+signed()*.54;
        x+=Math.cos(t)*length/count;y+=Math.sin(t)*length/count;
        if(x<8||x>size-8||y<8||y>size-8)break;
        path.push([x,y]);
        if(length>110&&random()<.19) fissure(x,y,t+Math.sign(signed())*1.14,length*(.13+random()*.25),width*.53);
      }
      for(let i=1;i<path.length;i++){
        ctx.beginPath();
        ctx.moveTo(...path[i-1]);brokenLine(...path[i-1],...path[i],.18);
        const w=width*(1-.7*i/path.length);
        ctx.lineWidth=w*2.6;ctx.strokeStyle=grey(84);ctx.stroke();
        ctx.lineWidth=w;ctx.strokeStyle=grey(21);ctx.stroke();
      }
    }
    ctx.lineJoin=ctx.lineCap='round';
    for(const args of [[348,132,1.21,540,2.2],[985,303,3,552,1.8],[193,550,2,290,2.8],
      [935,961,-1.84,371,1.5],[223,708,-.27,183,1.4],[645,825,1.91,159,1.7]]) fissure(...args);
    const image=ctx.getImageData(0,0,size,size), data=image.data;
    for(let y=0,k=0;y<size;y++) for(let x=0;x<size;x++,k+=4) {
      // Light dust and darkened splash marks are blended
      // across the coarser aggregate. Preserve the narrower seal lines.
      const cloud = 19*coat(x,y) + 14*scuff(x,y) + 13*grit(x,y) + 10*pores(x,y);
      data[k]=data[k+1]=data[k+2]=data[k]+cloud;
    }
    ctx.putImageData(image,0,0);
    return canvas.toDataURL('image/jpeg',.90);
  }
  return {'aggregate.jpg':minerals(),'repairs.jpg':repairs()};
}

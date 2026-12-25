// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// A pair of set-in sleeve T-shirts for the terminal leads. We keep the
// original sleeveless cut in the wardrobe and append these to the same
// indexed denim mesh. Measurements below are in the unscaled bind pose.
import * as THREE from 'three';
import { addPanels } from './facings.js';
import { BONE_INDEX as joints } from './rig.js';

const ramp=THREE.MathUtils.smoothstep;
const bell=x=>Math.exp(-x*x);

function spine(y) {
  const a=ramp(y,.99,1.085), b=ramp(y,1.085,1.204), c=ramp(y,1.204,1.337);
  return [[joints.hips,joints.spine1,joints.spine2,joints.spine3],[1-a,a-b,b-c,c]];
}
function ring(n,fn) {
  return Array.from({length:n},(_,k)=>fn(k*2*Math.PI/n,k));
}

export function crew(base,li,female) {
  const {uv}=base.attributes, indices=base.index.array, jeans=[];
  for (let i=0;i<indices.length;i+=3) {
    const k=indices[i], tile=Math.floor(uv.getX(k)*4)+4*Math.floor((1-uv.getY(k))*3);
    if (tile===1 || tile===11) jeans.push(k,indices[i+1],indices[i+2]);
  }
  const sides=[36,20,12][li], width=[3,2,1][li], points=[], faces=[];
  function add(pos,skin,shade,band=0) {
    const [x,y]=pos;
    // Keep the UVs within the cotton island. Green tags ribbing and
    // cuffs, red encodes the local shadow inside the turned edge.
    points.push({pos,skin,tone:[shade,band,0],st:[.125+x*.37,.55+y*.245]});
    return points.length-1;
  }
  function join(a,b,skip) {
    for (let k=0;k<a.length;k++) {
      if (skip && Math.abs((k+.5)%(sides/2)-sides/4)<width) continue;
      const j=(k+1)%a.length;
      faces.push(a[k],a[j],b[k],a[j],b[j],b[k]);
    }
  }
  const hem=female ? .976 : .925;
  // Elevation, width and depth radii, centre, shadow, trim, last LOD.
  const rows=[
    [hem+.002,.178,.132,-.008,.55,0,0],
    [hem,.185,.139,-.008,.88,0,2],
    [hem+.013,.184,.138,-.008,1,0,1],
    [hem+.015,.182,.136,-.008,.82,0,0],
    [hem+.026,.185,.140,-.009,1,0,0],
    [1.027,.180,.132,-.008,.91,0,1],
    [1.066,.174,.131,-.008,1,0,2],
    [1.095,.163,.121,-.007,.95,0,0],
    [1.159,.164,.122,-.006,1,0,1],
    [1.232,.168,.127,-.006,1,0,2],
    [1.279,.174,.132,-.007,.95,0,2],
    [1.33,.182,.138,-.009,.99,0,2],
    [1.381,.192,.134,-.012,1,0,1],
    [1.438,.198,.117,-.013,1,0,2],
    [1.465,.177,.101,-.015,1,0,2],
    [1.489,.117,.085,-.012,.96,0,1],
    [1.499,.089,.077,-.011,.73,0,2],
    [1.503,.089,.077,-.011,.97,1,2],
    [1.508,.082,.073,-.011,1,1,1],
    [1.512,.072,.068,-.011,.93,1,2],
    [1.508,.069,.062,-.011,.53,1,0],
  ].filter(row=>row[6]>=li);
  const lower=rows.findIndex(r=>r[0]===1.279), upper=rows.findIndex(r=>r[0]===1.465);
  const panels=rows.map(([y,rx,rz,cz,shade,band])=>ring(sides,a=>{
    const u=Math.sin(a), v=Math.cos(a), front=Math.max(v,0), x=u*rx;
    const waist=bell((y-1.14)/.163), rib=ramp(y,1.43,1.495);
    const neck=rib*Math.pow(front,3)*(female ? .056 : .031);
    const crown=ramp(y,1.348,1.470)*ramp(rx,.09,.18);
    const chest=bell((y-1.318)/.095)*front;
    const pull=bell((y-1.065-.042*u)/.086);
    const ripple=.004*Math.sin(7*a+10*y)+.003*Math.cos(13*a+3*y);
    const fold=(1-rib)*(ripple+.007*pull*Math.sin(73*y+2.4*u+v));
    const w=female ? -.036*waist-.030*bell((y-1.406)/.070)+.011*rib : 0;
    const d=(female ? -.014*waist+.017*chest : 0)+rib*.006*Math.max(0,-v);
    const sag=(.004*u+.004*Math.cos(3*a-.24))*(1-ramp(y,hem,1.111));
    const point=[(rx+w+fold)*u,y-sag-neck+(.010+.006*li)*crown-.005*u*u*rib,
      cz+v*(rz+fold+d)+.53*neck+.005*chest];
    return add(point,spine(y),shade,band);
  }));
  for(let j=1;j<panels.length;j++) join(panels[j-1],panels[j],j>lower&&j<=upper);

  for(const s of [-1,1]) {
    const mid=s>0?sides/4:sides*3/4, l=mid-width, r=mid+width;
    const edge=panels[lower].slice(l,r);
    for(let j=lower;j<upper;j++) edge.push(panels[j][r]);
    for(let k=r;k>l;k--) edge.push(panels[upper][k]);
    for(let j=upper;j>lower;j--) edge.push(panels[j][l]);
    const arm=s===1?joints.upperarmL:joints.upperarmR;
    for(const i of edge) {
      const y=points[i].pos[1], clav=.32*ramp(y,1.292,1.465), swing=.19+.22*ramp(y,1.30,1.45);
      points[i].skin=[[joints.spine3,arm-1,arm,0],[1-clav-swing,clav,swing,0]];
    }
    const cuff=female?1.25:1.195, n=edge.length;
    const sleeve=[
      [1.390,.200,.085,.082,1.00,.96,0,2],
      [1.358,.207,.083,.080,.71,.94,0,2],
      [1.312,.213,.074,.073,.27,.94,0,1],
      [cuff+.034,.216,.073,.071,.13,1,0,1],
      [cuff+.025,.216,.071,.069,.11,.69,0,2],
      [cuff+.022,.216,.075,.073,.11,.98,1,2],
      [cuff+.004,.216,.075,.073,.11,1,1,1],
      [cuff,.216,.073,.071,.11,.83,1,2],
      [cuff+.002,.216,.068,.066,.11,.54,1,0],
      [cuff+.013,.213,.043,.044,.07,.35,1,2],
    ].filter(row=>row[7]>=li);
    let last=edge;
    sleeve.forEach(([y,cx,rx,rz,tilt,shade,band],j)=>{
      // Walk from the lower edge of the armhole, around the front
      // and back to its starting stitch. Tilt the cap into the sleeve.
      const next=ring(n,a=>{
        a=Math.PI*1.5+s*(width*2*Math.PI/n-a);
        const u=Math.sin(a), v=Math.cos(a);
        const wrinkle=.0035*Math.sin(4*a+y*12+s)+.0028*Math.cos(5*a-y*15);
        const tension=.007*bell((y-1.318)/.046)*Math.sin(3*a+2.6)*ramp(y,cuff+.018,cuff+.04);
        const narrow=female?-.011:0;
        const curve=female?ramp(y,1.26,1.395):0;
        const radius=(rx+narrow+wrinkle)*u;
        const pos=[s*(cx-.026*curve+radius*Math.cos(tilt)+tension*u),y+radius*Math.sin(tilt)-.008*curve+tension*v,
          -.016+v*(rz+narrow+wrinkle)-.006*curve];
        const clav=j===0 ? .19 : ramp(pos[1],1.33,1.455)*.12;
        const skin=[[arm,arm-1,0,0],[1-clav,clav,0,0]];
        return add(pos,skin,shade*(1-.27*bell((u+1)/.26)),band);
      });
      join(last,next,false);
      last=next;
    });
  }
  // Relax only the sleeve crowns. Cuffs and collar need crisp seams.
  const neighbours=points.map(()=>new Set());
  for (let i=0;i<faces.length;i+=3) {
    for (let k=0;k<3;k++) {
      const a=faces[i+k], b=faces[i+(k+1)%3];
      neighbours[a].add(b);
      neighbours[b].add(a);
    }
  }
  for(let step=0;step<3-li;step++) {
    const copy=points.map(p=>p.pos);
    points.forEach((p,i)=>{
      const [x,y]=p.pos;
      const t=.48*ramp(Math.abs(x),.098,.175)*ramp(y,1.285,1.348);
      if (!t || !neighbours[i].size) return;
      const avg=[0,0,0];
      for (const j of neighbours[i]) for(let k=0;k<3;k++) avg[k]+=copy[j][k];
      p.pos=p.pos.map((v,k)=>v+t*(avg[k]/neighbours[i].size-v));
    });
  }
  return addPanels(base,jeans,points,faces);
}

// Leave the cut-away neckline and lower arms intact. Ease the skin in
// underneath the set-in shoulder seam, where the arm and body get
// different bone blends. Restore the exact original for open armholes.
export function fitCrewSkin(part,wearing,female) {
  if (!!part.wearingCrew===wearing) return;
  const geo=part.body.geometry, p=geo.attributes.position, index=geo.index;
  part.wearingCrew=wearing;
  part.skin ??= p.array.slice();
  if (!wearing) {
    p.array.set(part.skin);
    index.array.set(part.openArms);
    geo.setDrawRange(0,index.count);
  } else {
    // Clip only fully covered triangles. Unlike shrinking the entire arm
    // this keeps the wrist, elbow and collar continuous in every LOD.
    part.openArms ??= index.array.slice();
    const covered=i=>{
      const x=Math.abs(p.getX(i)), y=p.getY(i);
      const hem=x<.153 ? 1.215 : female ? 1.302 : 1.251;
      return y>hem && (y<1.395 || (x>.086 && y<1.485));
    };
    let n=0;
    for (let i=0;i<index.count;i+=3) {
      const a=part.openArms[i], b=part.openArms[i+1], c=part.openArms[i+2];
      if (covered(a)&&covered(b)&&covered(c)) continue;
      index.array[n++]=a; index.array[n++]=b; index.array[n++]=c;
    }
    geo.setDrawRange(0,n);
    for (let i=0;i<p.count;i++) {
      const x=p.getX(i), y=p.getY(i), z=p.getZ(i), side=Math.abs(x);
      if (y>1.53 || y<(female?1.265:1.206)) continue;
      const seam=ramp(y,1.29,1.41)*(1-ramp(y,1.47,1.523));
      const ease=ramp(y,female?1.265:1.206,female?1.33:1.29)*(1-ramp(y,1.45,1.52));
      const arm=ramp(side,.122,.183);
      const collar=1-ramp(side,.047,.119);
      const under=ramp(side,.035,.116);
      const neck=ramp(Math.abs(z+.012),.042,.081)*collar;
      const dz=(z+.013)*(.14+.18*arm+.04*under)*ease;
      p.setXYZ(i,x-(x-.193*Math.sign(x))*arm*ease*.23,
        y-seam*(.031*under+.013*neck),z-dz);
    }
  }
  index.needsUpdate=true;
  p.needsUpdate=true;
}

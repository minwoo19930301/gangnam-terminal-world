// Adapted from GTA-Times-Square by Patrick Sun (MIT)
import * as THREE from 'three';

// Additional fabric panels use their own weights and normals but share
// one draw with the base cloth. Copy the original attributes verbatim
// so switching between LODs preserves the baked denim UVs and colours.
export function addPanels(base,idx,points,faces) {
  const geo=new THREE.BufferGeometry(), first=base.attributes.position.count;
  geo.setIndex(idx.concat(faces.map(i=>i+first)));
  for (const [name,attr] of Object.entries(base.attributes)) {
    const {itemSize:n,normalized:norm,array}=attr;
    const values=new array.constructor((first+points.length)*n);
    values.set(array);
    geo.setAttribute(name,new THREE.BufferAttribute(values,n,norm));
  }
  const {position,skinIndex,skinWeight,color,uv}=geo.attributes;
  for (let k=0;k<points.length;k++) {
    const {pos,skin,tone,st}=points[k], i=k+first;
    position.setXYZ(i,...pos);
    skinIndex.setXYZW(i,...skin[0]);
    skinWeight.setXYZW(i,...skin[1]);
    color.setXYZW(i,...tone,1);
    uv.setXY(i,...st);
  }
  geo.computeVertexNormals();
  geo.attributes.normal.array.set(base.attributes.normal.array);
  geo.boundingSphere=base.boundingSphere;
  geo.boundingBox=base.boundingBox;
  return geo;
}

// Drape from the *tailored* front, including the individual waist and
// coat flare. Barycentric samples follow the underlying skinned triangles.
// A prefiltered set of triangles keeps fitting off the animation path.
export function frontSampler(geo) {
  const {position:p,skinIndex,skinWeight,uv}=geo.attributes;
  const triangles=[], idx=geo.index.array;
  for (let k=0;k<idx.length;k+=3) {
    const i=idx[k], j=idx[k+1], l=idx[k+2];
    if (p.getY(i)<.71 || Math.abs(p.getX(i))>.18 || p.getZ(i)<.016) continue;
    const tile=Math.floor(uv.getX(i)*4)+4*Math.floor((1-uv.getY(i))*3);
    if (tile===1 || tile===11) continue;
    const x=p.getX(i), y=p.getY(i);
    const a=p.getX(j)-x, b=p.getX(l)-x, c=p.getY(j)-y, d=p.getY(l)-y;
    const det=a*d-b*c;
    if (Math.abs(det)>1e-10) triangles.push({x,y,a,b,c,d,det,i,j,l});
  }
  return (x,y)=>{
    let z=-Infinity, nearest;
    for(const t of triangles) {
      const u=((x-t.x)*t.d-(y-t.y)*t.b)/t.det;
      if (u<-.0001 || u>1.0001) continue;
      const v=((y-t.y)*t.a-(x-t.x)*t.c)/t.det;
      if (v<-.0001 || u+v>1.0001) continue;
      const depth=p.getZ(t.i)*(1-u-v)+p.getZ(t.j)*u+p.getZ(t.l)*v;
      if (z<depth) {
        z=depth;
        nearest=[[t.i,1-u-v],[t.j,u],[t.l,v]];
      }
    }
    if (!nearest) return;
    const blend=new Map();
    for(const [i,f] of nearest) for(let k=0;k<4;k++) {
      const joint=skinIndex.getComponent(i,k), w=f*skinWeight.getComponent(i,k);
      if (w>0) blend.set(joint,(blend.get(joint)??0)+w);
    }
    const bones=[0,0,0,0], weights=[0,0,0,0];
    [...blend].sort((a,b)=>b[1]-a[1]).slice(0,4).forEach(([b,w],i)=>{
      bones[i]=b;
      weights[i]=w;
    });
    const total=weights.reduce((a,b)=>a+b,0);
    return {z,skin:[bones,weights.map(w=>w/total)]};
  };
}

// Turned collars, inset pockets, plackets and fasteners. Millimetres make
// the cut tables readable. The distant LOD keeps the flat woven pattern.
export function finishFront(geo,shape) {
  if (!shape || ['stripedshirt','knitwear','sweatshirt','sleeveless','vest'].includes(shape)) return geo;
  const sample=frontSampler(geo), points=[], faces=[];
  function vertex(x,y,lift,dye=0,shade=1,detail=0) {
    const at=sample(x/1000,y/1000);
    if (!at) return -1;
    // The old zip trim is removed by tailor(). Reuse its atlas swatch
    // for the dyes, fasteners and thread on this outer layer.
    points.push({pos:[x/1000,y/1000,at.z+lift/1000],skin:at.skin,tone:[shade,dye,detail],
      st:[.876+.00041*x,.371+.000364*(y-815)]});
    return points.length-1;
  }
  function tri(a,b,c) {
    if (Math.min(a,b,c)>=0) faces.push(a,b,c);
  }
  // Each row specifies the left and right edges, with optional individual
  // heights. The other columns are cut on the same grain as the lining.
  function panel(rows,dye,count,mirror=1,detail=0) {
    let prev;
    for (const [y,l,r,h=4,shade=1,slope=0] of rows) {
      const row=[];
      for (let i=0;i<=count;i++) {
        const u=i/count, roll=4*u*(1-u);
        const x=mirror*(l+(r-l)*u);
        const k=vertex(x,y+slope*u,h+roll*Math.min(2,h*.38),dye,shade*(.87+.13*roll),detail);
        row.push(k);
        if (!prev || !i) continue;
        tri(prev[i-1],prev[i],k);
        tri(k,row[i-1],prev[i-1]);
      }
      prev=row;
    }
  }
  function button(x,y,r=6.4,metal=.4) {
    const centre=vertex(x,y,8.5,0,.96,metal), n=9;
    let prev;
    for(const [scale,lift,shade] of [[.75,9,1],[1,7.5,.74],[1,3,.45]]) {
      const row=[];
      for(let i=0;i<n;i++) {
        const a=i*2*Math.PI/n;
        row.push(vertex(x+r*scale*Math.sin(a),y+r*scale*Math.cos(a),lift,0,shade,metal));
      }
      for(let i=0;i<n;i++) {
        const j=(i+1)%n;
        if (!prev) tri(centre,row[j],row[i]);
        else {
          tri(prev[i],row[j],row[i]);
          tri(prev[i],prev[j],row[j]);
        }
      }
      prev=row;
    }
  }
  function placket(x,lo,hi,dye) {
    const rows=[];
    for(let y=lo;y<hi+18;y+=18) rows.push([Math.min(y,hi),x-10,x+10,3,.9]);
    panel(rows,dye,2);
  }
  const pair=[-1,1], coat=shape==='coat', blazer=shape==='jacket';
  const knit=shape==='cardigan', blouse=shape==='blouse', pj=shape==='pajamas';
  if (coat || blazer) {
    for (const s of pair) {
      panel([[1201,2,6,2,.68],[1232,8,25,5],[1278,17,55,6],[1315,25,76,7],
        [1366,37,97,9],[1385,41,106,9],[1395,43,86,6,.82],[1403,45,116,10],
        [1427,50,102,8],[1455,57,84,7],[1470,61,72,5]],.95,5,s);
      const y=coat?987:1100;
      panel([[y+3,61,135,2,.58,13],[y+7,61,135,7,.92,13],[y+14,61,135,6,1,13]],.75,5,s);
    }
    for(let i=0;i<3;i++) button(13,(coat?805:1035)+i*(coat?125:55),coat?9:7,coat ? .64 : .46);
  } else if (knit || blouse || pj || shape==='shirt') {
    if (knit) {
      for (const s of pair) {
        panel([[1257,0,10],[1306,9,27],[1354,26,43],[1407,45,64],[1459,64,82]],1,2,s);
        panel([[1114,58,122,2,.52],[1116,58,122,5],[1126,58,122]],.81,4,s);
      }
    } else {
      for (const s of pair) {
        const y=blouse?1370:1398;
        panel([[y,62,66,9],[y+24,43,72,10],[1435,19,78,7],[1453,22,72,6],[1471,43,63,4]],
          blouse ? .36 : pj ? .13 : .44,4,s);
      }
    }
    placket(pj?4:0,978,knit?1255:1435,knit ? .26 : .13);
    for(let i=0;i<(knit?5:6);i++) button(pj?11:0,pj?1015+i*80:1001+i*(knit?57:79),5.4,.35);
  }
  if (shape==='crew' || shape==='shirt' || pj) {
    const crew=shape==='crew', y=crew?1348:1336;
    panel([[y-88,80,86,2,.59],[y-75,44,122,3,.85],[y-43,44,122],
      [y-14,44,122,5],[y-10,44,122,5,.77],[y-8,44,122,7],[y,44,122,7]],
      crew ? .22 : pj?0:.80,6);
    panel([[y-7,44,122,8,.80],[y-2,44,122,9]],crew ? .48 : 1,6);
  } else if (shape==='hanbok') {
    // The right lapel crosses the left at the goreum. One ribbon folds
    // back to the chest, the other hangs clear of the skirt waistband.
    panel([[1311,66,91],[1342,39,65],[1370,14,40],[1397,-10,14],[1431,-41,-14],
      [1456,-64,-39],[1468,-71,-54]],.52,3,1,.93);
    panel([[1198,53,72,9],[1252,57,77,10],[1311,66,84,11]],0,2,1,.85);
    panel([[1204,84,106,10],[1260,85,103,11],[1314,80,92,10]],0,2,1,.85);
    panel([[1295,26,61,7],[1312,18,78,16],[1323,29,65,11]],0,5,1,.85);
    panel([[1294,65,85,9],[1305,64,91,18],[1321,69,89,10]],0,3,1,.85);
  } else if (shape==='hoodie') {
    panel([[1018,-111,111,5,.67],[1024,-113,113,8],[1033,-114,114,8],[1053,-114,114,8],
      [1071,-114,114,6],[1114,-90,90,8],[1155,-69,69,7],[1163,-68,68,3,.77]],.035,12);
    for(const s of pair) {
      const cord=[];
      for(let y=1299;y<=1463;y+=12) {
        const x=54+5*Math.sin(.034*y);
        cord.push([y,x-3,x+3,5+(1463-y)*.033]);
      }
      panel(cord,1,2,s);
      button(54*s,1456,5.9,.46);
    }
  } else if (shape==='puffer') {
    placket(0,950,1468,.67);
    panel([[1371,-4,4,9],[1381,-5,5,12],[1415,-7,7,10],[1424,-4,4,8]],0,3,1,.46);
  }
  if (!faces.length) return geo;
  return addPanels(geo,Array.from(geo.index.array),points,faces);
}

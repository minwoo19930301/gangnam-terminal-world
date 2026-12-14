// Original, local mesh for the burgundy Avron cut chrysanthemum.
// Each spoon-shaped ray curls back toward the centre of the rounded head.
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

let geometry, material;
export function placeAvron(K,lots) {
  if(!lots.length)return;
  const T=K.THREE;
  if(!geometry){
    const pieces=[], positions=[], colors=[], index=[];
    function tint(g,colour,x,y,z){
      g.translate(x,y,z);
      g.deleteAttribute("uv");
      const c=new T.Color(colour), shades=new Float32Array(g.attributes.position.count*3);
      for(let i=0;i<shades.length;i+=3)c.toArray(shades,i);
      g.setAttribute('color',new T.BufferAttribute(shades,3));pieces.push(g);
    }
    function blade(colour,coords,tris){
      const f=positions.length/3,c=new T.Color(colour);
      for(const v of coords){positions.push(...v);colors.push(c.r,c.g,c.b);}
      index.push(...tris.map(i=>f+i));
    }
    tint(new T.LatheGeometry([[0,.014],[.106,.014],[.144,.37],[.143,.392],[.13,.392],[.126,.37],[.101,.038],[0,.038]].map(p=>new T.Vector2(...p)),9),0x353b3a,0,0,0);
    for(let j=0;j<5;j++){
      const a=j*2.39996,x=Math.cos(a)*.114,z=Math.sin(a)*.114;
      const y=.77+(.5-(j*3%5)/4)*.24,bx=x*.26,bz=z*.26;
      const p=new T.Vector3(bx,.343,bz),q=new T.Vector3(x,y,z);
      const stem=new T.CylinderGeometry(.0038,.006,p.distanceTo(q),5);
      stem.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),q.clone().sub(p).normalize()));
      tint(stem,j%2?0x44613b:0x55704a,(x+bx)/2,(y+.343)/2,(z+bz)/2);
      for(let k=0;k<2;k++){
        const f=.37+k*.22,px=bx+(x-bx)*f,pz=bz+(z-bz)*f,h=.343+(y-.343)*f;
        const angle=a+(k?.87:-.86),c=Math.cos(angle),s=Math.sin(angle);
        const at=(r,t,dy)=>[px+c*r-s*t,h+dy,pz+s*r+c*t];
        blade(k?0x466541:0x365638,[at(0,0,0),at(.04,-.026,.019),at(.055,-.013,.033),
          at(.080,-.025,.039),at(.106,0,.048),at(.079,.031,.043),at(.05,.018,.029),
          at(.033,.024,.017),at(.053,0,.037)],[0,1,8,1,2,8,2,3,8,3,4,8,4,5,8,5,6,8,6,7,8,7,0,8]);
      }
      const scale=.91+(j%3)*.071;
      tint(new T.SphereGeometry(.046*scale,9,5),0x5f2037,x,y+.014,z);
      for(const [row,[count,rise,r0,r1]] of [[13,-.018,.026,.062],[11,.005,.023,.059],
        [9,.023,.019,.047],[7,.036,.014,.033],[5,.046,.008,.022]].entries()){
        for(let k=0;k<count;k++){
          const angle=2*Math.PI*k/count+row*.34+j*.55,c=Math.cos(angle),s=Math.sin(angle);
          const spot=(r,w,h)=>[x+(r*c-w*s)*scale,y+(rise+h)*scale,z+(r*s+w*c)*scale];
          const tone=[0x72233f,0x922c50,0xa43c61,0xb44968][(k+row+j*2)%4];
          const tipW=.0083-row*.0007;
          blade(tone,[spot(r0,0,0),spot(r1*.79,-tipW*.44,.004),spot(r1*.95,-tipW,.010),
            spot(r1,0,.019),spot(r1*.95,tipW,.012),spot(r1*.79,tipW*.44,.004),
            spot(r1*.91,0,.007)],[0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6]);
        }
      }
    }
    const plant=new T.BufferGeometry();
    plant.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    plant.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    plant.setIndex(index);plant.computeVertexNormals();pieces.push(plant);
    geometry=mergeGeometries(pieces);
    for(const p of pieces)p.dispose();
    material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  }
  const mesh=new T.InstancedMesh(geometry,material,lots.length),pose=new T.Object3D();
  mesh.name='생화상가 · 아브론 국화';
  lots.forEach(({x,y,z,yaw},i)=>{
    pose.position.set(x,y,z);pose.rotation.y=yaw;pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
  });
  mesh.computeBoundingSphere();K.addMesh(mesh);
}

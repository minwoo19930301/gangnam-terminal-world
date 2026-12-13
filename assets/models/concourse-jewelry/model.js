import {placeSingleDetail} from '../interior-architecture/single-detail.js';
import {relief} from '../../../js/banpo_relief.js';

export const displayName='강남귀금속타운 · 예물과 목걸이 진열장';

// Four adjoining cases share a draw call and the whole floor shares a GLB.
// Keep the alignment of each case to the local floor, including at the west end.
export function displayRows(K,rows) {
  const T=K.THREE;
  const fallback=new T.BoxGeometry(1.66,.032,.73).translate(0,.016,0);
  const cloth=new T.MeshLambertMaterial({color:0x36313b});
  const finish=new T.MeshPhongMaterial({vertexColors:true,shininess:52,specular:0x342718});
  // The shelf strips are included in the display. Retain their local fill at night.
  finish.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(.39,.36,.29);');
  };
  finish.customProgramCacheKey=()=>'lebon-lit-cases';
  for(const row of rows){
    const x=row.reduce((n,p)=>n+p.x,0)/row.length, z=row.reduce((n,p)=>n+p.z,0)/row.length;
    const ground=relief(x,z);
    const instances=row.map(p=>({
      matrix:new T.Matrix4().makeRotationY(p.angle).scale(new T.Vector3(p.width/1.7,1,1))
        .setPosition(p.x-x,relief(p.x,p.z)-ground,p.z-z)
    }));
    const bounds=new T.Box3(new T.Vector3(-.85,0,-1.94),new T.Vector3(.85,1.4,.39));
    placeSingleDetail(K,{
      name:'르본시티 · 진열대 열',nativeInstanceName:displayName,file:'../concourse-jewelry/jewelry-tray.glb',
      at:[x,.78,z],angle:0,rigidGround:ground,instances,
      viewBounds:instances.map(p=>bounds.clone().applyMatrix4(p.matrix)),
      fallback,fallbackMaterial:cloth,material:finish,
      range:10,exitRange:12,floorTolerance:2,eyeHeight:.65
    });
  }
}

// Two soft footprints share one small texture and one transparent batch per cell.
// This follows the same floor relief as the drawn counter and has no collision.
export function caseFootprints(K,at){
  const key=K.texture('lebonSeatAndCounterShade',256,128,(g)=>{
    g.clearRect(0,0,256,128);
    g.fillStyle='rgba(45,26,16,.06)';
    for(let i=0;i<14;i++){
      const w=62-i*1.15,h=62-i*1.9;
      g.fillRect(64-w,64-h,2*w,2*h);
    }
    const disc=g.createRadialGradient(192,64,3,192,64,62);
    disc.addColorStop(0,'rgba(36,22,14,.72)');
    disc.addColorStop(.44,'rgba(41,26,17,.49)');
    disc.addColorStop(.72,'rgba(48,30,17,.12)');
    disc.addColorStop(1,'rgba(48,30,17,0)');
    g.fillStyle=disc;g.fillRect(128,0,128,128);
  },[1,1],{transparent:true});
  const finish=K.material('lebonContact',new K.THREE.MeshBasicMaterial({
    map:K.T.surface(key).tex,transparent:true,depthWrite:false
  }));
  return (u,v,w,d,across=false,round=false)=>{
    const dx=(across?d:w)/2,dz=(across?w:d)/2;
    const uv=[[0,0],[.5,0],[.5,1],[0,1]];
    if(across)uv.push(uv.shift());
    if(round)for(const t of uv)t[0]+=.5;
    K.quad(finish,[at(u-dx,v-dz,.013),at(u+dx,v-dz,.013),
      at(u+dx,v+dz,.013),at(u-dx,v+dz,.013)],[0,1,0],uv);
  };
}

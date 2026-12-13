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
      name:displayName,nativeInstanceName:displayName,file:'../concourse-jewelry/jewelry-tray.glb',
      at:[x,.78,z],angle:0,rigidGround:ground,instances,
      viewBounds:instances.map(p=>bounds.clone().applyMatrix4(p.matrix)),
      fallback,fallbackMaterial:cloth,material:finish,
      range:10,exitRange:12,floorTolerance:2,eyeHeight:.65
    });
  }
}

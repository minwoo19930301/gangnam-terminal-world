import {boxSilhouette} from '../interior-architecture/box-silhouette.js';
import {placeSingleDetail} from '../interior-architecture/single-detail.js';

export function foodHallSeats(K,center,y,seats){
  const T=K.THREE,[x,z]=center;
  const finish=new T.MeshPhongMaterial({vertexColors:true,shininess:27,specular:0x3e3024,side:T.DoubleSide});
  const parts=[
    ['chair','올리브 패브릭과 목재 원통 의자','HouseFoodHallTubChair','tub-chair.glb',
      [[0,.03,0,.61,.16,.61,0xad926e],[0,.19,0,.66,.19,.65,0xa7a244],[0,.34,-.23,.61,.34,.16,0x986240]]],
    ['sofa','목재 외피와 누빈 가죽 소파','HouseFoodHallSofa','sofa.glb',
      [[0,.10,0,2.18,.25,.58,0x805135],[0,.33,-.07,2.17,.12,.42,0xa85f49],[0,.36,.20,2.2,.42,.14,0x9a513d]]],
  ];
  for(const [key,title,source,file,shapes] of parts){
    const fallback=boxSilhouette(T,shapes);
    const instances=seats[key].map(([px,pz,rotation])=>{
      const matrix=new T.Matrix4().makeRotationY(rotation);
      matrix.setPosition(px-x,0,pz-z);
      return {matrix};
    });
    placeSingleDetail(K,{name:'하우스 푸드홀 · '+title,nativeInstanceName:source,
      file:'../house-entry-gallery/'+file,at:[x,y,z],angle:0,material:finish,
      fallback,fallbackMaterial:finish,instances,range:17,exitRange:22,floorTolerance:2.05,eyeHeight:1.55});
  }
}

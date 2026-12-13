import {makeCanvas} from '../../../js/textures.js';
import {boxSilhouette} from '../interior-architecture/box-silhouette.js';
import {placeSingleDetail} from '../interior-architecture/single-detail.js';

export function placeCafeFront(F,u){
  const {K}=F,T=K.THREE,[x,z]=F.P(u,0),[insideX,insideZ]=F.P(u,1);
  const fallback=boxSilhouette(T,[[0,6.84,.34,1.52,.05,.05,0xac9a78],
    [0,7.28,.34,1.52,.05,.05,0xac9a78]]);
  const bounds=new T.Box3(new T.Vector3(-3.52,.02,.08),new T.Vector3(3.52,9.6,2.16));
  // The street view can see the glass at walking height while the raised rules are above the frame.
  fallback.boundingSphere=bounds.getBoundingSphere(new T.Sphere());
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  placeSingleDetail(K,{name:'뉴코아 3관 · 카페 마마스 외관',file:'../newcore-mamas/front.glb',
    at:[x,0,z],angle:F.angle+Math.PI,fallback,fallbackMaterial:material,material,
    range:65,exitRange:78,floorTolerance:8,eyeHeight:1.65,
    viewBounds:[bounds],
    closeVisibleFrom:p=>(p.x-x)*(insideX-x)+(p.z-z)*(insideZ-z)<.2});
}

export function placeHallOneEntrance(F,u){
  const {K}=F,T=K.THREE,[x,z]=F.P(u,0),[insideX,insideZ]=F.P(u,1);
  const fallback=new T.PlaneGeometry(1.85,1.95);
  fallback.translate(0,7.69,.38);
  const canvas=makeCanvas(128,128),ctx=canvas.getContext('2d');
  ctx.fillStyle='#777d7d';ctx.fillRect(0,0,128,128);
  ctx.fillStyle='#e3d6b6';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='76px Georgia,serif';ctx.fillText('1',64,44);
  ctx.font='bold 18px sans-serif';ctx.fillText('뉴코아1관',64,108);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const distant=new T.MeshLambertMaterial({map:texture,side:T.DoubleSide});
  const bounds=new T.Box3(new T.Vector3(-4,.01,-.05),new T.Vector3(4,10.18,2.15));
  fallback.boundingSphere=bounds.getBoundingSphere(new T.Sphere());
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  // The awning shadows the entrance even when both neighbouring shops are lit.
  // Use the relief of the modelled lettering to catch a warm wash at dusk.
  const dusk={value:0};
  distant.emissiveMap=texture;
  K.onSolarAltitude?.(a=>{
    dusk.value=1-T.MathUtils.smoothstep(a,-6,4);
    distant.emissive.setRGB(.11,.09,.055).multiplyScalar(dusk.value);
  });
  material.onBeforeCompile=shader=>{
    shader.uniforms.hallOneDusk=dusk;
    shader.vertexShader='varying vec3 shopFrontPoint;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',
      '#include <worldpos_vertex>\n shopFrontPoint=(modelMatrix*vec4(transformed,1.0)).xyz;');
    shader.fragmentShader=`uniform float hallOneDusk;
      varying vec3 shopFrontPoint;
      float stoneHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float stoneNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
        return mix(mix(stoneHash(i),stoneHash(i+vec2(1.,0.)),f.x),
                   mix(stoneHash(i+vec2(0.,1.)),stoneHash(i+vec2(1.,1.)),f.x),f.y);}
`+shader.fragmentShader.replace('#include <color_fragment>',
      `#include <color_fragment>
      vec2 stoneXY=vec2(shopFrontPoint.x*.3826+shopFrontPoint.z*.9239,shopFrontPoint.y);
      float stain=stoneNoise(stoneXY*vec2(2.7,.72))-.5;
      float abrasion=stoneNoise(stoneXY*vec2(43.,18.))-.5;
      diffuseColor.rgb*=1.+.115*stain+.048*abrasion;`).replace('#include <opaque_fragment>',`
      // The bright faces of the raised letters and stars catch more light
      // than the seams in the charcoal fabric. Keep the arch and jambs dim.
      float trim=smoothstep(.24,.63,vColor.r);
      float fascia=smoothstep(2.76,3.32,shopFrontPoint.y)*(1.-smoothstep(8.65,9.45,shopFrontPoint.y));
      outgoingLight+=diffuseColor.rgb*vec3(1.,.875,.69)*hallOneDusk*(.09+fascia*(.16+.48*trim));
      #include <opaque_fragment>`);
  };
  return placeSingleDetail(K,{name:'뉴코아 1관 · 뉴코아아울렛 별 문양 정문',file:'../newcore-mamas/hall-one.glb',
    at:[x,0,z],angle:F.angle+Math.PI,fallback,fallbackMaterial:distant,material,
    range:55,exitRange:66,floorTolerance:7,eyeHeight:1.65,viewBounds:[bounds],
    closeVisibleFrom:p=>(p.x-x)*(insideX-x)+(p.z-z)*(insideZ-z)<.2});
}

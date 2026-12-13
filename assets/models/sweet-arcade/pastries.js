import {placeSingleDetail} from '../interior-architecture/single-detail.js';
import {boxSilhouette} from '../interior-architecture/box-silhouette.js';

const named={
  '크라눌레':'SweetCanele', '시즈니크':'SweetMangoTart',
  '삐아프':'SweetBonbons', '레브두':'SweetCroissant'
};
const pastryColors={SweetCanele:0x975126,SweetMangoTart:0xffbc37,SweetBonbons:0x673728,SweetCroissant:0xdb8b39};

// One selection per case. The pop-up selections are illustrative and have no
// fixed brand, price or sale attached to them.
export function pastryCases(K) {
  const T=K.THREE,proxies=new Map();
  const material=new T.MeshPhongMaterial({vertexColors:true,shininess:18,specular:0x241d16});
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vec3(.37,.34,.31);');
  };
  material.customProgramCacheKey=()=>'sweet-case-fill';
  return (name,seed,x,y,z,angle,width,depth,upperOnly=false)=>{
    const key=named[name]??(name==='팝업'?Object.values(named)[seed%4]:null);
    if(!key||Math.min(width,depth)<.43)return false;
    const instances=[];
    const cols=Math.max(1,Math.min(9,Math.floor((width-.2)/.31)));
    const rows=Math.max(1,Math.min(3,Math.floor((depth-.2)/.32)));
    // The cut corners and rails stay clear. Space the upper row out so both
    // layers remain visible to a shopper looking down through the glass.
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      const u=((i+.5)/cols-.5)*(width-.29),v=((j+.5)/rows-.5)*(depth-.29);
      const tilt=Math.sin(seed*3+i*5+j*2)*.38;
      const m=new T.Matrix4().makeRotationY(tilt).setPosition(u,0,v);
      if(!upperOnly)instances.push({matrix:m});
      if(j===Math.floor(rows/2)&&(cols===1||(i+seed)%2===0)){
        instances.push({matrix:new T.Matrix4().makeRotationY(-tilt).setPosition(u,.172,v)});
      }
    }
    if(!proxies.has(key))proxies.set(key,boxSilhouette(T,[
      [0,0,0,.204,.01,.204,0xf6ecd4],[0,.01,0,.145,.063,.14,pastryColors[key]]
    ]));
    placeSingleDetail(K,{
      name:name+' · 냉장 진열',nativeInstanceName:key,file:'../sweet-arcade/'+key+'.glb',
      at:[x,y,z],angle,instances,fallback:proxies.get(key),fallbackMaterial:material,material,
      range:7.5,exitRange:9.5,floorTolerance:2,eyeHeight:.8
    });
    return true;
  };
}

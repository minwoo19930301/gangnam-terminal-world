import {boxSilhouette} from '../interior-architecture/box-silhouette.js';
import {placeSingleDetail} from '../interior-architecture/single-detail.js';

function galleryFinish(T){
  const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:31,specular:0x54493f});
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`
      #include <common>
      float houseGrain(vec2 p){
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        vec3 k=vec3(.1031,.1030,.0973);
        vec3 a=fract(i.xyx*k), b=fract((i.xyx+vec3(1.,0.,1.))*k);
        vec3 c=fract((i.xyx+vec3(0.,1.,0.))*k), d=fract((i.xyx+1.)*k);
        a+=dot(a,a.yzx+33.33); b+=dot(b,b.yzx+33.33);
        c+=dot(c,c.yzx+33.33); d+=dot(d,d.yzx+33.33);
        return mix(mix(fract((a.x+a.y)*a.z),fract((b.x+b.y)*b.z),f.x),
                   mix(fract((c.x+c.y)*c.z),fract((d.x+d.y)*d.z),f.x),f.y);
      }`).replace('#include <opaque_fragment>',`
      vec3 point=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
      vec3 nWorld=inverseTransformDirection(normal,viewMatrix);
      vec2 st=vec2(dot(point.xz,vec2(.358,.934)),dot(point.xz,vec2(.934,-.358)));
      float top=smoothstep(.85,.96,nWorld.y);
      float floorMask=top*smoothstep(.48,.64,vColor.r)*(1.-smoothstep(.87,.98,vColor.r));
      float sediment=houseGrain(st*vec2(1.4,4.1))+.4*houseGrain(st*vec2(8.,18.));
      outgoingLight*=1.+floorMask*(sediment-.7)*.13;
      float wall=(1.-abs(nWorld.y))*smoothstep(.055,.18,vColor.r-vColor.b);
      float across=dot(point.xz,abs(nWorld.x)>.7?vec2(.358,.934):vec2(.934,-.358));
      float brushed=houseGrain(vec2(across*8.,point.y*.82));
      float reflection=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
      outgoingLight*=1.+wall*(brushed-.5)*.16;
      outgoingLight+=wall*reflection*vec3(.070,.055,.039);
      float lens=smoothstep(.94,.99,vColor.r)*(1.-smoothstep(.69,.85,vColor.b));
      outgoingLight+=vColor.rgb*lens*.56;
      #include <opaque_fragment>`);
  };
  return material;
}

export function houseEntryGallery(K,x,z,angle){
  const T=K.THREE;
  const fallback=boxSilhouette(T,[[-1.21,.021,-.934,1.76,.38,.246,0x625b49],
    [-1.21,.403,-.93,1.48,.49,.20,0x64714c]]);
  // A fresh arrival can face the wine windows with the planter behind it.
  // Let the draw callback request the entrance from any visible part of the alcove.
  const alcove=new T.Box3(new T.Vector3(-2.34,0,-1.18),new T.Vector3(3.25,3.15,6.19));
  fallback.boundingSphere=alcove.getBoundingSphere(new T.Sphere());
  const material=galleryFinish(T);
  const sin=Math.sin(angle),cos=Math.cos(angle);
  placeSingleDetail(K,{name:'하우스 오브 신세계 · 청동 벽과 식재 입구',file:'../house-entry-gallery/vestibule.glb',
    at:[x,.008,z],angle,fallback,material,fallbackMaterial:material,range:12,exitRange:15,
    eyeHeight:1.62,floorTolerance:2.15,
    viewBounds:[alcove],
    closeVisibleFrom:camera=>{
      const dx=camera.x-x,dz=camera.z-z;
      const s=34.5+sin*dx+cos*dz,t=25.6+cos*dx-sin*dz;
      return s>32.9 && s<43.3 && t>21.6 && t<29.5;
    }});
}

export function houseEntryRamp(K,point,angle,start,end,mid,foot,rise=2.1){
  const T=K.THREE,material=galleryFinish(T),length=(end-start)/6;
  // bay.glb (and the coarse stand-in) are built on a 2.1 m rise from foot to end. Another rise keeps
  // the height at start, where the vestibule paving ends, and shears each bay onto the new line.
  // Since Dec 15 the passage uses rise 1.05. This folder's README.md and comparison.jpg, and the
  // plain translations a Blender export reads, still show the baked 2.1 m grade.
  const built=(2.1-.008)/(end-foot),base=.008+built*(start-foot);
  const slope=(rise-base)/(end-start),shear=slope-built;
  const floorAt=s=>base+slope*(s-start);
  const coarse=boxSilhouette(T,[[0,3,0,2.54,.025,length*Math.hypot(1,built),0xd3c4b1,-Math.atan(built)]]);
  // Each pair shares a draw. The distant bay is represented by the corridor
  // walls and existing roof until the visitor looks into its part of the ramp.
  for(let i=0;i<6;i+=2){
    const s=start+length*(i+1),[x,z]=point(s,mid),y=floorAt(s);
    const shifts=[-.5,.5].map(k=>[0,floorAt(s+length*k)-y,length*k]);
    const instances=shifts.map(([a,b,c])=>({matrix:new T.Matrix4().set(1,0,0,a,0,1,shear,b,0,0,1,c,0,0,0,1)}));
    placeSingleDetail(K,{name:'하우스 오브 신세계 · 경사 통로 천장과 벽',file:'../house-entry-gallery/bay.glb',
      at:[x,y,z],angle,translations:shifts,instances,fallback:coarse,material,fallbackMaterial:material,
      range:14,exitRange:17,floorTolerance:2.8,eyeHeight:1.62,
      viewBounds:[new T.Box3(new T.Vector3(-1.29,-.37,-length),new T.Vector3(1.29,3.41,length))],
      closeVisibleFrom:p=>{
        const dx=p.x-x,dz=p.z-z;
        return Math.abs(Math.cos(angle)*dx-Math.sin(angle)*dz)<1.9;
      }});
  }
}

// One daylight subscription per world, including materials created by late GLB loads.
const nightLevels = new WeakMap();
export function apartmentNight(K) {
  if (!nightLevels.has(K)) {
    const uniform = {value:0};
    if (K.onSolarAltitude) K.onSolarAltitude(degrees => {
      uniform.value = Math.max(0,Math.min(1,(-degrees-2)/8));
    });
    else K.onNight?.(night => { uniform.value = night ? 1 : 0; });
    nightLevels.set(K,uniform);
  }
  return nightLevels.get(K);
}

// The native GLB casements have one indexed quad per opening, sometimes
// spanning several floors. Preserve their extents when the opaque draws
// are batched. A negative seed requests the world-space fallback for
// hand-built meshes with other topology.
export function attachPaneGrid(THREE, mesh) {
  const g = mesh.geometry, p=g.attributes.position, index=g.index;
  const values=new Float32Array(3*p.count);
  for(let i=0;i<p.count;i++) values[3*i+2]=-1;
  const pts=Array.from({length:4},()=>new THREE.Vector3());
  if(index && index.count*2===p.count*3 && p.count%4===0){
    for(let i=0;i<p.count;i+=4) {
      const j=i/4*6;
      if(index.getX(j)!==i || index.getX(j+3)!==i || index.getX(j+5)!==i+3) continue;
      for(let k=0;k<4;k++) pts[k].fromBufferAttribute(p,i+k).applyMatrix4(mesh.matrixWorld);
      const a=pts[0], b=pts[1], c=pts[2];
      const width=Math.hypot(c.x-a.x,c.z-a.z), height=Math.abs(c.y-a.y);
      if(width<.15 || height<.25)continue;
      const horizontal=Math.abs(a.y-b.y)<.01;
      const across=Math.max(1,Math.round(width/3.25));
      const floors=Math.max(1,Math.round(height/2.92));
      const id=Math.abs(Math.floor(a.x*17+a.z*11+a.y*13))%97;
      for(let k=0;k<4;k++){
        const next=(k===2 || k===(horizontal?1:3));
        values[3*(i+k)]=next?across:0;
        values[3*(i+k)+1]=pts[k].y>(a.y+c.y)*.5 ? floors:0;
        values[3*(i+k)+2]=id;
      }
    }
  }
  g.setAttribute('paneGrid',new THREE.BufferAttribute(values,3));
}

// Replace only the albedo of the temporary walls. Use the same grid as the
// night pass, including the phase of the window mullions. Leave roofs solid.
const distantFacade = `
  float bayLight = 1.;
  if (abs(vAptNormal.y)>.25) {
    diffuseColor.rgb *= vec3(.50,.54,.54);
  } else if (facadeReady && abs(vFacadeGrid.z)>.5) {
    vec2 bay = vFacadeGrid.xy;
    float wall = floor(dot(vAptPoint.xz,normalize(vAptNormal.xz))*.5);
    vec2 shift = mod(vec2(wall, floor(wall*.37)),8.);
    vec3 tile = texture2D(facadeMap,(bay+shift)/8.).rgb;
    // Cool glazing catches more sky in an oblique view. Muted stone or
    // warm render and different positions of the piers distinguish wings.
    float sky = 1. - abs(dot(normalize(cameraPosition-vAptPoint),vAptNormal));
    float blue = smoothstep(.01,.12,tile.b-tile.r);
    tile += blue*(.055 + .15*sky*sky)*vec3(.61,.81,1.);
    float finish = fract(wall*.38197);
    tile *= mix(vec3(.82,.95,1.14),vec3(1.15,1.05,.91),finish);
    // At street level, the low-detail wing sits in the shade of its neighbours.
    tile *= mix(vec3(.53,.60,.69),vec3(1.),smoothstep(0.,5.,bay.y));
    float edge = min(bay.x,vFacadeGrid.z-bay.x);
    float cap = vFacadeGrid.w-bay.y;
    if (vFacadeGrid.z>0.) {
      // Give taller wings a vertical stair core with a narrow light. Keep
      // light out of its cladding in the evening pass, too.
      if (vFacadeGrid.w>14. && vFacadeGrid.z>=3. && finish<.81) {
        float centre = floor(vFacadeGrid.z*(finish<.4?.3:.68))+.5;
        float d = abs(bay.x-centre);
        float pane = 1.-smoothstep(.11,.16,d);
        float core = 1.-smoothstep(.49,.55,d);
        vec3 render = mix(vec3(.44,.41,.36),vec3(.73,.74,.75),finish);
        render *= .78+.22*smoothstep(.16,.21,d);
        tile = mix(tile,render,core*(1.-pane));
        bayLight = 1.-core*(1.-pane);
      }
      // A paired stone band frames the uppermost storey.
      if (cap<1.14 && cap>.85) tile *= mix(vec3(.5,.57,.66),vec3(.89,.78,.63),finish);
      // Slim, continuous returns on both corners and a coping at the top.
      tile = mix(vec3(.76,.74,.70),tile,smoothstep(0.,.12,edge));
      tile *= .87+.13*smoothstep(.12,.23,edge);
      tile = mix(vec3(.69,.70,.69),tile,smoothstep(.09,.16,cap));
    }
    diffuseColor.rgb *= tile * (.74+.26*smoothstep(0.,2.,bay.y));
  }
`;

// Reuse the existing facade draw. "paint" uses the apartment texture's authored
// glazing rectangles; "glass" follows native glazing; "silhouette" supplies
// matching scale to otherwise blank low-detail tower walls.
export function lightApartmentWindows(material, night, mode, atlasLayer, facade) {
  const compile = material.onBeforeCompile, priorKey = material.customProgramCacheKey();
  const mapped = mode==='paint', mixed = mode==='batch', shell = mode==='silhouette';
  const panes = mode==='glass'||mixed;
  material.customProgramCacheKey = () => priorKey+'|apartment:'+mode+':'+(atlasLayer??'');
  material.onBeforeCompile = function(shader,renderer) {
    compile.call(this,shader,renderer);
    shader.uniforms.apartmentNight = night;
    const varying = 'varying vec3 vAptPoint;\nvarying vec3 vAptNormal;\n'+
      (shell?'varying vec4 vFacadeGrid;\n':'')+
      (panes?'varying vec3 vPaneGrid;\n':'')+
      (mixed?'varying float vAptGlass;\n':'');
    shader.vertexShader = varying+(panes?'attribute vec3 paneGrid;\n':'')+(mixed?'attribute float apartmentGlass;\n':shell?'attribute vec4 facadeGrid;\n':'')+shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vAptPoint = (modelMatrix * vec4(transformed,1.)).xyz;
      ${panes?'vPaneGrid = paneGrid;':''}
      vAptNormal = normalize(mat3(modelMatrix) * normal);
      ${mixed?'vAptGlass = apartmentGlass;':shell?'vFacadeGrid = facadeGrid;':''}`);
    shader.fragmentShader = varying+'uniform float apartmentNight;\n'+shader.fragmentShader;
    if (shell) {
      shader.uniforms.facadeMap = facade;
      shader.uniforms.facadeReady = {get value(){return Boolean(facade.value);}};
      shader.fragmentShader = 'uniform sampler2D facadeMap;\nuniform bool facadeReady;\n' +
        shader.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n'+distantFacade);
    }
    const active = atlasLayer!==undefined ? ' && abs(vLayer-'+Number(atlasLayer).toFixed(1)+')<.25' : mixed ? ' && vAptGlass>.99' : shell ? ' && vAptPoint.y>2.4 && abs(vFacadeGrid.z)>.5' : '';
    shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>',`
      ${mixed?`
      // Rendered concrete between the native windows. The horizontal
      // formwork joints follow the wall tangent, not the camera.
      if (vAptGlass<.01 && abs(vAptNormal.y)<.25) {
        vec2 wallUV = vec2(dot(vAptPoint.xz, vec2(vAptNormal.z,-vAptNormal.x)),vAptPoint.y);
        vec2 grid = wallUV / vec2(2.4,1.46);
        vec2 pixel = max(fwidth(grid),vec2(.0006));
        vec2 gap = abs(fract(grid+.5)-.5);
        vec2 joints = 1.-smoothstep(vec2(.002),vec2(.003)+pixel,gap);
        float closeUp = 1.-smoothstep(.015,.08,max(pixel.x,pixel.y));
        float wash = fract(dot(mod(floor(grid),61.),vec2(.38197,.7091)));
        outgoingLight *= 1.+closeUp*(.052*(wash-.5)-.20*max(joints.x,joints.y));
        outgoingLight *= mix(vec3(.60,.66,.72),vec3(1.),smoothstep(0.,10.,wallUV.y));
      }`:''}
      if (${shell?"apartmentNight>0. && ":""}abs(vAptNormal.y)<.25${active}) {
        vec2 n=normalize(vAptNormal.xz);
        float wallFace=floor(dot(vAptPoint.xz,n)*.5);
        float face=wallFace;
        vec2 unit=${mapped?'vMapUv':shell?'vFacadeGrid.xy':'vec2(dot(vAptPoint.xz,vec2(n.y,-n.x))/3.5,(vAptPoint.y+.15)/3.0)'};
        ${panes?'if(vPaneGrid.z>=0.){unit=vPaneGrid.xy;face+=floor(vPaneGrid.z+.5);}':''}
        vec2 f=fract(unit), edge=max(fwidth(unit),vec2(.003));
        vec2 cell=floor(unit)+vec2(face*3.,face);
        // Small-integer modular hashing keeps identical frames stable across GPUs.
        vec2 grid=mod(cell,vec2(71.,97.));
        // Mix the two axes before the final permutation: a linear seed repeats
        // the same brightness and tint five windows across and six floors down.
        float seed=mod(dot(grid,vec2(17.,31.))+mod(grid.x*grid.y,23.),101.);
        seed=mod(seed*seed+7.*seed,101.);
        ${mapped||shell ? `vec2 pane=smoothstep(vec2(.07,.205)-edge,vec2(.07,.205)+edge,f)
                      *(1.-smoothstep(vec2(.93,.775)-edge,vec2(.93,.775)+edge,f));
          float frame=abs(fract((f.x-.06)/.22+.5)-.5);
          float splitPane=smoothstep(.017,.047,frame);
          // When a sash is subpixel wide, integrate its coverage rather
          // than flashing a dark line through the distant reflections.
          splitPane=mix(splitPane,.936,smoothstep(.006,.043,edge.x));
          float mask=pane.x*pane.y*mix(.09,1.,splitPane);
          ${mapped?`
          // Preserve the balcony guard and transom in front of the glazing.
          float rod=abs(fract((f.x-.06)*15./.88)-.5);
          float guard=(1.-smoothstep(.029,.080,rod))*(1.-step(.454,f.y));
          float rail=1.-smoothstep(.005,.017,min(abs(f.y-.433),abs(f.y-.370)));
          mask*=1.-.93*max(guard,rail)*(1.-smoothstep(.004,.025,edge.x));
          float lift=smoothstep(.2,5.,unit.y);
          outgoingLight*=mix(vec3(.62,.70,.77),vec3(1.),lift);
          outgoingLight*=1.+.05*(fract(seed*.281)-.5);`:''}` :
        `float mask=smoothstep(.028-edge.x,.028+edge.x,f.x)*(1.-smoothstep(.972-edge.x,.972+edge.x,f.x));
          float mullion=smoothstep(.007-edge.x,.007+edge.x,abs(f.x-.48));
          mask*=mix(.33,1.,mullion);`}
        float shadeFactor=1.;
        ${shell?'':`
        // A common reflected skyline spans adjacent units. Each facade
        // reflects a different azimuth, with a slight bow in individual panes.
        vec3 ray=reflect(normalize(vAptPoint-cameraPosition),normalize(vAptNormal));
        float horizontal=dot(ray.xz,vec2(n.y,-n.x));
        float facing=abs(dot(ray.xz,n));
        float fresnel=1.-facing;
        float detail=1.-smoothstep(.10,.45,max(edge.x,edge.y));
        float bay=${mapped?'clamp((f.x-.06)/.22,0.,3.999)':'f.x*2.'};
        float paneSeed=fract(seed*.137+floor(bay)*.717);
        float paneTilt=(paneSeed-.5)*.027;
        vec2 project=vec2(horizontal,ray.y)+vec2(paneTilt,-.6*paneTilt);
        vec2 skyline=project*vec2(6.7,24.)+.085*vec2(dot(vAptPoint.xz,vec2(n.y,-n.x)),vAptPoint.y);
        float sector=floor(skyline.x);
        float roof=.12+.41*fract((sector*.73+wallFace*.13)*1.618);
        float sky=smoothstep(roof-.015,roof+.018,project.y);
        float gradient=smoothstep(.12,.95,project.y);
        float row=smoothstep(.50,.61,fract(skyline.y))*(1.-smoothstep(.009,.042,edge.y));
        float endWall=step(.72,fract(skyline.x));
        vec3 radiance=mix(vec3(.048,.088,.119)*(1.+row*.82-endWall*.37),
          mix(vec3(.66,.79,.87),vec3(.15,.32,.54),gradient),sky);

        // Intersect the view ray with a back wall, so a ceiling and
        // side reveals appear behind the sash as the observer moves.
        vec2 opening=${mapped?'(f-vec2(.06,.205))/vec2(.88,.57)':'f'};
        vec2 slope=vec2(horizontal,ray.y)/max(.20,facing);
        vec2 room=opening+slope*vec2(.24,.43);
        float ceiling=smoothstep(.98,1.02,room.y);
        float side=smoothstep(.49,.53,abs(room.x-.5));
        float trim=1.-smoothstep(.0,.04,abs(room.y-.93));
        float decor=fract(seed*.317);
        vec3 interior=mix(vec3(.014,.028,.046),vec3(.101,.099,.082),decor);
        interior*=.52+.48*smoothstep(.04,.63,room.y);
        interior=mix(interior,vec3(.047,.061,.067),ceiling);
        interior*=1.-.52*side-.39*trim;
        vec3 glass=mix(outgoingLight,interior,.69*detail);
        // Some homes have translucent linen, others Venetian blinds.
        // They sit behind the opening and in front of the back wall.
        vec2 curtain=opening+.057*slope;
        float gather=abs(curtain.x-.5);
        float sheer=smoothstep(.38-.32*decor,.41-.32*decor,gather)*step(63.,seed);
        float fold=.83+.16*cos(curtain.x*(103.+35.*decor)+seed)*(1.-smoothstep(.012,.037,edge.x));
        float drop=mix(.04,.86,fract(seed*.129));
        float blind=smoothstep(drop-edge.y,drop+edge.y,curtain.y)*step(seed,29.);
        float slats=.87+.13*cos(curtain.y*125.)*(1.-smoothstep(.018,.065,edge.y));
        vec3 linen=mix(vec3(.23,.254,.26),vec3(.49,.428,.34),fract(seed*.238));
        glass=mix(glass,linen*fold,.70*detail*sheer);
        glass=mix(glass,linen*slats,.80*detail*blind);
        glass*=mix(1.,.81+.32*paneSeed,detail);
        float film=(.115+.38*fresnel*fresnel)*(.66+.63*decor);
        glass=mix(glass,radiance,film*(1.-.47*max(blind,sheer)));
        // Projecting lintel, colonette and sill shade the glass at its edges.
        vec2 rimDist=min(opening,1.-opening);
        float recess=smoothstep(.002,.064+edge.x,rimDist.x)*smoothstep(.01,.15+edge.y,rimDist.y);
        glass*=1.-.57*(1.-recess)*detail;
        shadeFactor=mix(.94,(1.-.43*side-.26*ceiling)*(1.-.51*blind-.42*sheer),detail);
        ${mapped?'':`
          // Window perimeter, split sash and transom fit the native pane.
          vec2 rim=min(f,1.-f);
          float upper=1.-f.y;
          float reveal=smoothstep(.005,.11+edge.y,upper)*smoothstep(.004,.068+edge.x,rim.x);
          float bar=abs(f.x-.565);
          float split=1.-smoothstep(.008-edge.x*.5,.016+edge.x*.5,bar);
          float transom=1.-smoothstep(.008-edge.y*.5,.021+edge.y*.5,abs(f.y-.255));
          float frame=max(split,transom)*(1.-smoothstep(.04,.22,max(edge.x,edge.y)));
          glass *= .33+.67*reveal;
          glass=mix(glass,vec3(.025,.041,.048),frame);
          float lip=1.-smoothstep(.007,.019+edge.y,rim.y);
          glass=mix(glass,vec3(.27,.294,.303),lip*detail);
          glass*=.51+.49*smoothstep(.0,.017+edge.x,rim.x);
        `}
        outgoingLight=mix(outgoingLight,glass,${mapped?'mask*':''}(1.-apartmentNight));`}
        float shade=mix(.68,1.,smoothstep(.02,.56,f.y));
        // Some households draw one curtain, while adjacent panes share the same lamp.
        shade*=mix(1.,.57,step(22.,seed)*smoothstep(.43,.50,f.x));
        vec3 lamp=seed<19.?vec3(1.,.81,.59):seed<31.?vec3(.85,.85,.77):vec3(1.,.65,.36);
        float lit=step(seed,45.)*(.33+.40*fract(seed*.137));
        outgoingLight+=lamp*(apartmentNight*lit*mask*shade*shadeFactor${shell?'*bayLight':''});
      }
      #include <opaque_fragment>`);
  };
}

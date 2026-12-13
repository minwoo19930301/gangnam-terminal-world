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
  material.customProgramCacheKey = () => priorKey+'|apartment:'+mode+':'+(atlasLayer??'');
  material.onBeforeCompile = function(shader,renderer) {
    compile.call(this,shader,renderer);
    shader.uniforms.apartmentNight = night;
    const varying = 'varying vec3 vAptPoint;\nvarying vec3 vAptNormal;\n'+
      (shell?'varying vec4 vFacadeGrid;\n':'')+
      (mixed?'varying float vAptGlass;\n':'');
    shader.vertexShader = varying+(mixed?'attribute float apartmentGlass;\n':shell?'attribute vec4 facadeGrid;\n':'')+shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vAptPoint = (modelMatrix * vec4(transformed,1.)).xyz;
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
      if (${shell?"apartmentNight>0. && ":""}abs(vAptNormal.y)<.25${active}) {
        vec2 n=normalize(vAptNormal.xz);
        float face=floor(dot(vAptPoint.xz,n)*.5);
        vec2 unit=${mapped?'vMapUv':shell?'vFacadeGrid.xy':'vec2(dot(vAptPoint.xz,vec2(n.y,-n.x))/3.5,(vAptPoint.y+.15)/3.0)'};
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
          float mask=pane.x*pane.y*mix(.24,1.,smoothstep(.016,.05,frame));` :
        `float mask=smoothstep(.028-edge.x,.028+edge.x,f.x)*(1.-smoothstep(.972-edge.x,.972+edge.x,f.x));
          float mullion=smoothstep(.007-edge.x,.007+edge.x,abs(f.x-.48));
          mask*=mix(.33,1.,mullion);`}
        ${shell?'':`
        // Daylight on actual glazing only. The facade grid is anchored to
        // the building, while the sky and horizon follow the reflected ray.
        vec3 ray=reflect(normalize(vAptPoint-cameraPosition),normalize(vAptNormal));
        float fresnel=1.-abs(dot(ray.xz,n));
        float sky=smoothstep(-.12,.46,ray.y);
        vec3 radiance=mix(vec3(.043,.055,.066),vec3(.33,.49,.68),sky);
        // Fade sub-pixel details out before the silhouette LOD takes over.
        float detail=1.-smoothstep(.055,.20,max(edge.x,edge.y));
        float drop=mix(.35,.75,fract(seed*.129));
        float blind=smoothstep(drop-edge.y,drop+edge.y,f.y)*step(seed,26.);
        vec3 glass=outgoingLight*mix(1.,.66+.53*fract(seed*.317),detail);
        glass=mix(glass,vec3(.38,.38,.346),.45*detail*blind);
        glass=mix(glass,radiance,.13+.33*fresnel*fresnel);
        outgoingLight=mix(outgoingLight,glass,mask*(1.-apartmentNight));`}
        float shade=mix(.68,1.,smoothstep(.02,.56,f.y));
        // Some households draw one curtain, while adjacent panes share the same lamp.
        shade*=mix(1.,.57,step(22.,seed)*smoothstep(.43,.50,f.x));
        vec3 lamp=seed<19.?vec3(1.,.81,.59):seed<31.?vec3(.85,.85,.77):vec3(1.,.65,.36);
        float lit=step(seed,45.)*(.33+.40*fract(seed*.137));
        outgoingLight+=lamp*(apartmentNight*lit*mask*shade${shell?'*bayLight':''});
      }
      #include <opaque_fragment>`);
  };
}

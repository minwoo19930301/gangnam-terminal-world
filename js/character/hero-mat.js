// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/characters/hero_mat.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Materials of the player character (./hero.js): physically based, with normal and roughness maps where the model has
// them:
//   skin    a cheap subsurface warmth (light wraps a little past the terminator, reddened), a sheen of oil, pores and
//           lines from a normal map if there is one
//   cloth   cotton, denim and trainers from their maps, two-sided
//   hair    hair cards, brows and lashes with soft alpha and an anisotropic highlight along the strand
//   eye     the iris turned to where it looks in the vertex shader, a wet clear coat, the lids' shadow over its
//           top, a small catch-light so the eyes are never dead
// The same soft ceiling on diffuse and specular light as the source, so a white top under many lamps does not bloom.
// Changes for this repo: three.js r160 shader chunks (RE_Direct_Physical lights with BRDF_Lambert( material.diffuseColor ));
// the source's other leads (lead2, lead3: a scanned head, a fitted jaw, a measured skin chroma) and the screens' night
// fill are left out; brows, lashes and shoes as parts of their own, and plain values for missing maps.
// The night and indoor light reach these materials through js/night-lighting.js, which patches
// three's physical shader for every material.
import * as THREE from 'three';
import { shortSleeves } from '../shopping/wardrobe.js';
import { fabrics } from './fabrics.js';
import { surfacePars } from './surface.js';

const DIFF_KNEE = 0.42, DIFF_MAX = 1.0, SPEC_KNEE = 0.55, SPEC_MAX = 1.4;
const f3 = (v) => v.toFixed(3);
const COMMON = `
  reflectedLight.indirectDiffuse *= uHeroAmb;     // the sky and the street's bounce light in shade
  reflectedLight.indirectSpecular *= uHeroEnv;   // the sky's reflection, occluded by the street
  { vec3 chW = vec3( 0.2126, 0.7152, 0.0722 );
    reflectedLight.directDiffuse = mix( vec3( dot( reflectedLight.directDiffuse, chW ) ), reflectedLight.directDiffuse, uHeroSat );
  }
  { vec3 chD = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse; float chM = max( chD.r, max( chD.g, chD.b ) );
    float chKn = ${f3(DIFF_KNEE)};
    if ( chM > chKn ) { float chK = ( chKn + ${f3(DIFF_MAX - DIFF_KNEE)} * ( 1.0 - exp( -( chM - chKn ) / ${f3(DIFF_MAX - DIFF_KNEE)} ) ) ) / chM;
      reflectedLight.directDiffuse *= chK; reflectedLight.indirectDiffuse *= chK; }
    vec3 chSp = reflectedLight.directSpecular + reflectedLight.indirectSpecular; float chN = max( chSp.r, max( chSp.g, chSp.b ) );
    if ( chN > ${f3(SPEC_KNEE)} ) { float chK2 = ( ${f3(SPEC_KNEE)} + ${f3(SPEC_MAX - SPEC_KNEE)} * ( 1.0 - exp( -( chN - ${f3(SPEC_KNEE)} ) / ${f3(SPEC_MAX - SPEC_KNEE)} ) ) ) / chN;
      reflectedLight.directSpecular *= chK2; reflectedLight.indirectSpecular *= chK2; } }`;
// r160: the diffuse line of RE_Direct_Physical in lights_physical_pars_fragment
const DIFFUSE_R160 = 'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );';
const SSS = `${DIFFUSE_R160}
  #ifdef HERO_SSS
  { float hN = dot( geometryNormal, directLight.direction ); float hWr = saturate( ( hN + 0.5 ) / 1.5 );
    reflectedLight.directDiffuse += directLight.color * BRDF_Lambert( material.diffuseColor ) * uHeroSss * max( hWr * hWr - dotNL, 0.0 );
    // light through the thin parts (ears, nostrils) when it comes from behind
    reflectedLight.directDiffuse += directLight.color * material.diffuseColor * uHeroSss * 1.6 * hThinG * pow( saturate( dot( -directLight.direction, geometryViewDir ) ), 2.0 );
  }
  #endif`;

// The walking figure fades out at the door. A seated instance reuses
// the same geometry, textures, shader programs and dyes, but has its
// own opacity and forward gaze.
const settings=new WeakMap();
export function seatedMaterial(material) {
  if (!settings.has(material)) return material.clone();
  const {kind,extra}=settings.get(material);
  const copy={...extra,fade:{value:1}};
  if (kind==='eye') copy.uniforms={...extra.uniforms,
    uGazeL:{value:new THREE.Matrix3()},uGazeR:{value:new THREE.Matrix3()}};
  return hook(material.clone(),kind,copy);
}

export function hook(m, kind, extra = {}) {
  settings.set(m,{kind,extra});
  const uni = { uHeroAmb: { value: extra.amb ?? 1.0 }, uHeroEnv: { value: extra.env ?? 0.4 }, uHeroSat: { value: extra.sat ?? 0.6 }, uHeroSss: { value: new THREE.Color(...(extra.sss || [0.55, 0.16, 0.07])) } };
  m.userData.hero = uni;
  // the character stands on the terrain as one rigid body (./index.js puts the group at relief(x, z)): no per-vertex
  // terrain lift from js/banpo_relief.js
  m.defines = { ...(m.defines || {}), BANPO_RIGID: '', STREET_FIGURE: '', HERO_FIGURE: '' };   // (lit round its sides at night, with a floor and a rim of its own: js/night-lighting.js)
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uni, extra.uniforms || {});
    let fs = 'uniform float uHeroSat;\nuniform float uHeroEnv;\nuniform float uHeroAmb;\nuniform vec3 uHeroSss;\n' + sh.fragmentShader;
    if (extra.surface) {
      sh.vertexShader = 'varying vec3 vFigureRest;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vFigureRest = position;');
      fs = fs.replace('void main() {', surfacePars + '\nvoid main() {');
      fs = fs.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + extra.surface);
    }
    if (kind === 'skin') {
      const chunk = THREE.ShaderChunk.lights_physical_pars_fragment.replace(DIFFUSE_R160, SSS);
      fs = '#define HERO_SSS\nfloat hThinG = 0.0;\n' + fs.replace('#include <lights_physical_pars_fragment>', chunk)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n#ifdef USE_ROUGHNESSMAP\n hThinG = texture2D( roughnessMap, vRoughnessMapUv ).b;\n#endif');
    }
    fs = fs.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + (extra.frag || '') + COMMON);
    if (extra.fragPars) fs = fs.replace('void main() {', extra.fragPars + '\nvoid main() {');
    if (extra.fragMap) fs = fs.replace('#include <map_fragment>', '#include <map_fragment>\n' + extra.fragMap);
    if (extra.fade) {   // getting in or out of the car: a dissolve (hashed, so it needs no sorting)
      sh.uniforms.uHeroFade = extra.fade;
      fs = fs.replace('void main() {', 'uniform float uHeroFade;\nvoid main() {')
        .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n  if ( uHeroFade < 0.999 && fract( sin( dot( floor( gl_FragCoord.xy ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) > uHeroFade ) discard;');
    }
    sh.fragmentShader = fs;
    let vert = extra.vert || '', vertPars = extra.vertPars || '';
    if (extra.inflate) vert += `transformed += objectNormal * ${f3(extra.inflate)};`;   // (worn over other clothes: a little proud of them)
    if (extra.breath) {   // breathing: the chest and upper back rise and widen (bind-space position = the character's rest frame)
      sh.uniforms.uBreath = extra.breath; vertPars += '\nuniform float uBreath;';
      vert += `{ float hk = exp( -pow( ( position.y - 1.29 ) / 0.12, 2.0 ) ) * ( 1.0 - smoothstep( 0.17, 0.21, abs( position.x ) ) ) * ( position.z > 0.0 ? 1.0 : 0.45 );
        transformed += objectNormal * ( 0.0042 * hk * uBreath ); transformed.y += 0.0018 * smoothstep( 1.3, 1.45, position.y ) * (1. - smoothstep(1.49,1.55,position.y)) * ( 1.0 - smoothstep( 0.17, 0.21, abs( position.x ) ) ) * uBreath; }`;
    }
    if (vert || extra.vertNormal) {
      let vs = sh.vertexShader.replace('void main() {', vertPars + '\nvoid main() {');
      vs = vs.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (extra.vertNormal || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vert);
      sh.vertexShader = vs;
    }
  };
  m.customProgramCacheKey = () => 'gtw_hero_' + kind + (extra.key || '');   // (materials whose shader differs need their own key)
  return m;
}

function tex(t, srgb) {
  if (!t) return null;
  const space = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  // Avoid another upload when a second style reuses this texture.
  if (t.flipY || t.anisotropy !== 8 || t.colorSpace !== space) {
    t.flipY = false;
    t.colorSpace = space;
    t.anisotropy = 8;
    t.needsUpdate = true;
  }
  return t;
}

// A fine grain on the upper and a little wear on the edge of the
// outsole. Use the rest pose so material detail follows the planted foot.
export const soleDetail=`{
  vec3 p=vFigureRest;
  float tile=floor(vMapUv.x*4.)+4.*floor((1.-vMapUv.y)*2.);
  float aa=length(fwidth(p));
  float detail=1.-smoothstep(.001,.004,aa);
  vec2 panel=vec2(p.z+p.x*.17,p.y+.77*p.x);
  float grainSize=grain(panel*465.)*detail;
  float tint=grain(panel*109.);
  bool leather=tile==4. || tile==5. || tile==3.;
  bool outsole=tile==0. || tile==1.;
  float marks=smoothstep(.022,.061,p.y)*smoothstep(.056,.084,p.z)
    *(1.-smoothstep(.121,.15,p.z));
  float crease=bell((p.z-.102+.011*sin(96.*p.x))/.0028)
    + .73*bell((p.z-.116+.014*sin(77.*p.x))/.0037);
  float teeth=bell(cos(385.*(p.z+.23*p.x))/.51);
  float tread=(1.-smoothstep(.004,.011,p.y))*teeth;
  float relief=leather ? grainSize*.00012-marks*crease*.00042 :
    outsole ? -tread*.00045 : grainSize*.00007;
  normal=fabricNormal(normal,relief*detail);
  if (leather) {
    diffuseColor.rgb*=1.+.17*grainSize+.056*tint-.17*marks*crease;
    roughnessFactor=clamp(roughnessFactor+.12*grainSize+.064*tint,.32,.84);
  } else if (outsole) {
    diffuseColor.rgb*=.945+.118*tint+.105*grainSize-.30*tread*detail;
  } else if (tile==7.) {
    diffuseColor.rgb*=.79+.15*detail*cos((p.z+.31*p.x)*1880.);
  }
}`;

const SKIN_ROUGH = 0.51, CLOTH_ROUGH = 0.85;   // (when a part has no roughness map)
// T: the textures of the hero (hero.js loads them by hero.json's names): body_albedo, body_normal, body_rough, cloth_albedo,
// cloth_normal, cloth_orm, shoes_*, hair, brows, lashes, eye. Any map but the albedo may be missing: the material falls
// back to a plain value (no metal when there is no ORM). (The source's separate head, leather jacket and fur shells are
// not carried over: this model has none of them.)
// fade: a shared { value } uniform, 1 shown, 0 gone (./index.js eases it getting in and out of the car)
export function heroMaterials(T, key, fade) {
  const N = (n) => { n.name = 'ch_hero_' + key + '_' + n.name; return n; };
  const breath = { value: 0 };
  const pigment = { value: new THREE.Color() }, makeup = { value: 0 };
  const lipSize = { value:new THREE.Vector2(.023,1.5955) };
  const base = { value:0 }, rouge = { value:new THREE.Color() };
  const clothes = fabrics();
  const faceDetail = `{
    complexion(diffuseColor.rgb);
    vec3 p = vFigureRest;
    // Warm joint creases, slightly paler nail beds and soft shading
    // between the metacarpals. The nails use their own UV island.
    if (p.y<.97 && abs(p.x)>.153) {
      float hand=1.-smoothstep(.866,.937,p.y);
      float knuckle=bell((p.y-.802)/.015)+.76*bell((p.y-.756)/.011);
      float tendon=cos((p.z-.009)*319.)*bell((p.y-.834)/.050);
      float dorsal=smoothstep(.224,.241,abs(p.x));
      diffuseColor.rgb*=1.+hand*(vec3(.022,-.062,-.049)*knuckle+.083*tendon*dorsal);
      if (vMapUv.x<.18 && vMapUv.y>.82 && p.y<.829) {
        float cuticle=smoothstep(.84,.91,vMapUv.y);
        diffuseColor.rgb*=mix(vec3(1.12,1.09,1.13),vec3(1.08,.92,.96),cuticle);
        roughnessFactor=.39;
      }
    }
    float tZone = bell(p.x/.019) * bell((p.y-1.653)/.052) * smoothstep(.066,.092,p.z);
    float lip = bell((p.y-1.591)/.010) * bell(p.x/.026) * smoothstep(.081,.099,p.z);
    float x = abs(p.x);
    float closeUp = 1. - smoothstep(.001,.004,length(fwidth(p)));
    float underEye = bell((x-.032)/.0145) * smoothstep(.065,.077,p.z) * closeUp;
    float lidX = (x-.0315)/.01568;
    // Moisture along the lower rim only.
    float lower = p.y - 1.6554 - .0031*lidX*lidX - .00085*lidX;
    float waterline = bell((lower-.0017)/.00064) * underEye;
    diffuseColor.rgb += vec3(.024,.005,.004)*waterline;
    diffuseColor.rgb *= 1.+underEye*(.03*bell(lower/.0034)+.042*bell((lower+.004)/.0042));
    roughnessFactor -= .094*waterline;
    // Soft shadow beneath the mandible and the vertical tendons of the neck.
    float throat = bell((p.y-1.523)/.057) * (1.-smoothstep(.036,.07,p.z));
    float tendon = fold((x-.034-.35*(p.y-1.51))/.009);
    float jawShade = bell((p.y-1.536-4.1*x*x)/.019) * (1.-smoothstep(.025,.073,p.z));
    diffuseColor.rgb *= 1.-throat*(.048+.055*tendon)-.134*jawShade;
    // Soft occlusion where the neck meets the collar and a cooler
    // shadow below the clavicles, including the V of the open top.
    float clavicle = p.y-1.468-.17*x;
    float incisure = bell(x/.013)*bell((p.y-1.477)/.016);
    float clavicleShade = fold((clavicle+.006)/.008)*bell((x-.068)/.047);
    diffuseColor.rgb *= 1. + (.085*clavicleShade-.126*incisure)*smoothstep(.021,.054,p.z);
    roughnessFactor -= .054*tZone + .14*lip;
    // Diffuse skylight falls off under plane changes even in open shade.
    float facingUp = dot(normal, mat3(viewMatrix)[1]);
    diffuseColor.rgb *= 1.098 + .167*facingUp;
    // Broad, directional sky fill on the actual facial planes. Local
    // contrast in shade should still rotate with the head.
    vec3 skyDir = normalize(mat3(viewMatrix) * vec3(-.77, .64, -.34));
    float planes = dot(normal, skyDir);
    float sunlit = smoothstep(.014, .19, ambientLightColor.r);
    diffuseColor.rgb *= 1. + .238 * sunlit * (planes - .35*facingUp);
    float front = smoothstep(.05,.082,p.z);
    // Warm around thinner skin and cool down the shaded jaw. Keep
    // the saturated colour inside the silhouette of the lips.
    float flush = bell((x-.042)/.024) * bell((p.y-1.635)/.018);
    diffuseColor.rgb *= vec3(1.034,1.018,.991) + vec3(.007,.016,.011)*flush*front;
    float corner = bell((x-.0255)/.0031)*bell((p.y-1.5978)/.0031);
    float nose = bell((p.y-1.620)/.0058)*front;
    float alar = bell((x-.0169+.18*(p.y-1.62))/.0014);
    diffuseColor.rgb *= 1.-.058*nose*alar;
    float ala = bell((x-.0148)/.0044)*bell((p.y-1.623)/.004)*front;
    diffuseColor.rgb += vec3(.031,.023,.018)*ala;
    float philtrum = bell((p.y-1.606)/.006)*bell(x/.004)*front;
    diffuseColor.rgb *= 1.-.078*philtrum;
    // A little extra colour on the lips and at the inner corner of the eye.
    float inner = bell((x-.018)/.004)*bell((p.y-1.660)/.0032)*front;
    diffuseColor.rgb *= vec3(1.) + vec3(.02,-.068,-.019)*(lip + 2.*inner);
    float vermilion = bell((p.y-1.588)/.0039)*bell(x/.014)*front;
    diffuseColor.rgb += vermilion * vec3(.020,.007,.007);
    // Pigment and pores vary over the bridge, cheeks and chin. The
    // finer marks fade before they shrink to a single screen pixel.
    vec2 skinUV = p.xy + vec2(.27,-.24)*p.z;
    float freckle = smoothstep(.175,.49,grain(skinUV*942.)) * (1.-smoothstep(.0006,.0016,length(fwidth(p))));
    float blush = grain(skinUV*83.);
    float cheek = bell((p.y-1.635)/.022)*bell((x-.037)/.02);
    diffuseColor.rgb *= 1. + (vec3(.038,.077,.083)*blush - vec3(.037,.046,.052)*freckle)
      * (1.+cheek) * front * closeUp;
    // Follow the lip line of each sculpt, including the higher corners.
    float u = x/uLipSize.x;
    float lipU = p.y-uLipSize.y-.0024*u*u+.00055*bell(x/.004)-.0004*bell((x-.008)/.006);
    float seam = bell(lipU/.00056) * (1.-smoothstep(.019,.026,x))*front*closeUp;
    diffuseColor.rgb *= vec3(1.)-vec3(.047,.065,.056)*seam;
    float lipLines = grain(vec2(p.x*1220.,p.y*235.)) * lip * closeUp;
    float beard = bell((p.y-1.579)/.036)*front*(1.-lip)*closeUp;
    diffuseColor.rgb *= 1.-.049*corner*front+.082*lipLines;
    diffuseColor.rgb *= 1.-beard*(.033+.062*grain(p.xy*510. + p.z*116.));
    // A small amount of diffuse light bounces into the lower lids
    // and just outside the mouth. Preserve the lip line and nostrils.
    float cheekLight=bell((x-.045)/.021)*bell((p.y-1.616)/.032);
    float orbit=bell((x-.032)/.023)*bell((p.y-1.655)/.014);
    float bounce=front*(cheekLight*.22+orbit*.21+.18*corner);
    diffuseColor.rgb += max(vec3(0.),vec3(.58,.36,.255)-diffuseColor.rgb)*bounce;
    float face = front*smoothstep(1.535,1.58,p.y)*(1.-smoothstep(1.68,1.72,p.y));
    if (uBase > .5) {
      float powder = float(uBase < 1.5);
      diffuseColor.rgb *= 1. + face*(.055 + .048*powder);
      diffuseColor.rgb = mix(diffuseColor.rgb,uRouge,face*flush*(.10 + .25*powder));
      roughnessFactor += face*mix(-.105,.09,powder);
    }
    float bow = .0048 + .0014*bell((x-.007)/.005) - .0007*bell(x/.003);
    float rim = mix(.0086,bow,smoothstep(-.001,.001,lipU))*max(0.,1.-u*u);
    float tint = front*(1.-smoothstep(.76,1.,u))*(1.-smoothstep(rim-.0015,rim+.001,abs(lipU)));
    vec3 stain = uPigment * (.14 + 2.45*diffuseColor.g);
    diffuseColor.rgb = mix(diffuseColor.rgb, stain, uMakeup*.86*tint);
    roughnessFactor -= uMakeup * .095*tint;
  }`;
  // A window of blue sky reflected on the moist areas of the face. The
  // hemisphere light only provides diffuse irradiance in this scene.
  const skinLight = `{
    float sky = smoothstep(.12,.95,dot(reflect(-geometryViewDir, normal), mat3(viewMatrix)[1]));
    float wet = smoothstep(.30,.61,1. - roughnessFactor);
    // A wide softbox-shaped patch of sky. Use the skinned normals,
    // so the reflection crosses the nose and cheek as the player turns.
    vec3 halfDir = normalize(geometryViewDir + normalize(mat3(viewMatrix)*vec3(-.38,.64,.82)));
    float shine = pow(saturate(dot(normal,halfDir)),24.);
    float depth = smoothstep(.010,.065,vFigureRest.z) * smoothstep(1.50,1.565,vFigureRest.y);
    float day = smoothstep(.018,.25,ambientLightColor.r);
    float rim = pow(1.-saturate(dot(normal,geometryViewDir)),2.5);
    reflectedLight.indirectSpecular += day*depth*vec3(.95,.94,1.) *
        (.055*rim + (.036+.112*wet)*shine);

    reflectedLight.indirectSpecular += vec3(.078,.078,.086) * sky * wet * smoothstep(.015,.24,ambientLightColor.r);
  }`;
  const tuck = { value: 0 }, fall={value:0};
  const skin = (a, n, r, name) => hook(N(Object.assign(new THREE.MeshPhysicalMaterial({
    map: tex(a, true), vertexColors: true,   // (the vertex colour darkens the scalp under the hair: tools/build_minjun.py)
    normalMap: tex(n), normalScale: new THREE.Vector2(.45, -.45), roughnessMap: tex(r), aoMap: r || null, aoMapIntensity: 0.65,
    roughness: r ? 1 : SKIN_ROUGH, metalness: 0, specularIntensity: 0.55, sheen: 0.12, sheenRoughness: 0.45, sheenColor: new THREE.Color(0.25, 0.22, 0.2),
  }), { name })), 'skin', { uniforms: { uPigment: pigment, uMakeup: makeup, uLipSize:lipSize, uBase:base, uRouge:rouge, uTuck:tuck },
    // Lift the baked shadow of the long side locks only where tucking
    // them behind the ears brings the skin back into the light.
    vertPars: 'uniform float uTuck;',
    vert: `{
      float lift = uTuck * smoothstep(.042,.061,abs(position.x))
        * smoothstep(1.575,1.614,position.y) * (1.-smoothstep(1.659,1.712,position.y))
        * smoothstep(-.063,-.022,position.z);
      vColor.rgb = mix(vColor.rgb,max(vColor.rgb,vec3(.88)),lift);
    }`,
    fragPars: 'uniform vec3 uPigment, uRouge; uniform vec2 uLipSize; uniform float uMakeup, uBase;', surface: faceDetail, frag: skinLight, breath, fade, env: 0.48, sss: [0.32, 0.1, 0.04], amb: 1.26 });
  const cloth = (a, n, orm, name) => hook(N(Object.assign(new THREE.MeshPhysicalMaterial({
    // Blender bakes the visibility inside the seams and folds into Col.
    vertexColors: name === 'cloth', color: name === 'cloth' ? new THREE.Color(1.23, 1.23, 1.23) : 0xffffff,
    map: tex(a, true), normalMap: tex(n), normalScale: new THREE.Vector2(.54, -.54), roughnessMap: tex(orm), metalnessMap: orm || null, aoMap: orm || null, aoMapIntensity: 1,
    roughness: orm ? 1 : CLOTH_ROUGH, metalness: orm ? 1 : 0,
    side: THREE.DoubleSide, sheen: 0.12, sheenRoughness: 0.85, sheenColor: new THREE.Color(0.3, 0.3, 0.31),
  }), { name })), 'cloth', { breath, fade, env: 0.25, key: name,
    ...(name === 'cloth' ? clothes.shader : {surface:soleDetail}) });
  // Smooth the cards' discontinuous highlights around the head in bind space.
  // Keep the sign of each card normal so three.js can flip its back faces.
  const hairNormals = `{
    vec3 radial = normalize((position - vec3(0., 1.678, -.006)) * vec3(1.45, 1., 1.));
    // Below the ears the long locks follow the shoulders. Round the
    // highlights across each bank rather than pointing back at the scalp.
    float drape = 1. - smoothstep(1.54,1.66,position.y);
    vec3 lengths = normalize(vec3(position.x * .78, .008, position.z + .006));
    radial = normalize(mix(radial, lengths, drape));
    if (dot(radial, objectNormal) < 0.) radial = -radial;
    objectNormal = normalize(mix(objectNormal, radial, .78 + .12*drape));
  }`;
  // The eyelash and eyebrow cards sit directly against opaque skin. Blending
  // their edges avoids solid black spikes even without multisampling.
  const strands = (map, name, alphaTest, aniso) => hook(N(Object.assign(new THREE.MeshPhysicalMaterial({
    map: tex(map, true), vertexColors: true, alphaTest, side: THREE.DoubleSide, roughness: aniso ? 0.58 : 0.73, metalness: 0,
    transparent: true, depthWrite: aniso, forceSinglePass: true, opacity: aniso ? 1 : name === 'lashes' ? .88 : .83,
    anisotropy: aniso ? 0.58 : 0, anisotropyRotation: Math.PI / 2, specularIntensity: 0.24,
  }), { name })), 'hair', { sat: 0.6, env: 0.35, fade, key: name, vertNormal: aniso ? hairNormals : '',
    // Sweep Jiwon's long side locks behind the earlobes when wearing
    // earrings. Keeping the tips fixed preserves the drape on her shoulders.
    uniforms: aniso ? { uTuck:tuck, uFall:fall } : undefined, vertPars: 'uniform float uTuck, uFall;',
    vert: aniso ? `{
      // Clear the set-in sleeve and the thicker padding on the way
      // down from the temples. Keep the ends alongside the ribcage.
      float lengthwise = (1.-smoothstep(1.38,1.53,position.y))*smoothstep(1.21,1.33,position.y);
      transformed.z += lengthwise*uFall*smoothstep(.015,.085,position.z);
      float sweep = uTuck * smoothstep(.03,.058,abs(position.x))
        * smoothstep(1.46,1.571,position.y) * (1.-smoothstep(1.632,1.704,position.y));
      transformed.z -= sweep * max(0., position.z+.054) * .93;
      transformed.x *= 1. - .08 * sweep * smoothstep(-.102,.002,position.z);
    }` : '',
    // Longitudinal swatches from the same atlas as the Blender groom.
    surface: aniso ? 'diffuseColor.rgb *= .97 + .64*smoothstep(.003,.019,diffuseColor.r);' : name === 'brows' ? `
      float browX = abs(vFigureRest.x);
      diffuseColor.a *= smoothstep(.006,.014,browX) * (1.-smoothstep(.051,.063,browX));
    ` : '',
    frag: aniso ? 'reflectedLight.indirectSpecular += strandSheen(normal, geometryViewDir, vMapUv) * (.87 + 31. * diffuseColor.r);' : '' });
  const mats = {
    body: skin(T.body_albedo, T.body_normal, T.body_rough, 'body'),
    cloth: cloth(T.cloth_albedo, T.cloth_normal, T.cloth_orm, 'cloth'),
    shoes: T.shoes_albedo ? cloth(T.shoes_albedo, T.shoes_normal, T.shoes_orm, 'shoes') : null,
    hair: strands(T.hair, 'hair', 0.05, true),
    brows: T.brows ? strands(T.brows, 'brows', 0.04, false) : null,
    lashes: T.lashes ? strands(T.lashes, 'lashes', 0.04, false) : null,
  };
  mats.wear = look => {
    tuck.value = look.female && look.earrings ? 1 : 0;
    fall.value = !look.female ? 0 : look.jacketShape==='puffer' ? .021 :
      look.jacket && !shortSleeves(look.jacketShape) ? .004 : .022;
    makeup.value = look.makeup ? 1 : 0;
    pigment.value.setHex(look.makeupColor ?? 0xb74659);
    lipSize.value.set(...(look.female ? [.0248,1.5969] : [.0241,1.5952]));
    base.value = !look.complexion ? 0 : look.complexionShape === 'compact' ? 1 : 2;
    rouge.value.setHex(look.complexionColor ?? 0xd58b78);
    clothes.wear(look);
  };
  mats.breath = breath;
  return mats;
}

// one per character: the gaze is set every frame
export function eyeMaterial(T, key, eyes, fade) {
  const u = { uEyeL: { value: new THREE.Vector3(...eyes[0]) }, uEyeR: { value: new THREE.Vector3(...eyes[1]) }, uGazeL: { value: new THREE.Matrix3() }, uGazeR: { value: new THREE.Matrix3() }, uEyeR0: { value: eyes.r || 0.0125 } };
  const m = new THREE.MeshPhysicalMaterial({ map: tex(T.eye, true), roughness: 0.3, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, specularIntensity: 0.6 });
  m.name = 'ch_hero_' + key + '_eye';
  hook(m, 'eye', {
    uniforms: u, sat: 0.6, env: 0.18, amb: 1.53, fade,   // (more of the sky's light: the eyeball sits deep behind the lids)
    vertPars: 'uniform vec3 uEyeL;\nuniform vec3 uEyeR;\nuniform mat3 uGazeL;\nuniform mat3 uGazeR;\nvarying vec3 vHeroEye;\nvarying vec2 vIris;',
    // Rotate the iris under the lids in local space. The ellipsoidal
    // cornea stays fitted to the socket, including during a blink.
    vert: '{ vec3 d = transformed - (position.x > 0.0 ? uEyeL : uEyeR); vHeroEye = d; vIris = (d * (position.x > 0. ? uGazeL : uGazeR)).xy; }',
    fragPars: 'varying vec3 vHeroEye;\nvarying vec2 vIris;\nuniform float uEyeR0;',
    fragMap: `{
      vec3 e = vHeroEye / uEyeR0;
      // The eyelid opening is centred fractionally below the optical axis.
      vec2 irisPos = vIris + vec2(0., -.00037);
      float irisScale = uEyeR0 > .0135 ? 1.036 : 1.106;
      float r = length(irisPos) / (irisScale*uEyeR0);
      float edge = max(.045, fwidth(r)*.69);
      float theta = atan(irisPos.y,irisPos.x);
      float rays = (.16*sin(41.*theta+r*6.)+.13*sin(65.*theta-r*4.))*(1.-smoothstep(.055,.115,edge));
      // A warm inner ring and darker limbus. Taper the radial
      // striations and both reflections at distance.
      float inner = 1.-smoothstep(.22,.355,r);
      vec3 brown = mix(vec3(.062,.033,.020),vec3(.119,.064,.033),inner)*(1.+rays);
      brown += vec3(.04,.026,.019)*smoothstep(.10,.39,-e.y);
      brown *= 1.-.69*smoothstep(.343,.437,r);
      vec3 iris = mix(vec3(.005,.004,.004), brown, smoothstep(.187-edge,.187+edge,r));
      vec3 white = mix(vec3(.446,.392,.371),vec3(.364,.195,.167),smoothstep(.50,1.15,abs(e.x)));
      diffuseColor.rgb = mix(iris, white, smoothstep(.443-edge,.443+edge,r));
      diffuseColor.rgb *= (1.-.64*smoothstep(-.21,.26,e.y)) *
          (1.-.5*smoothstep(.25,1.12,abs(e.x))) * (1.-.24*smoothstep(.035,.34,-e.y));
    }`,
    frag: `{
      vec3 ray = reflect(-geometryViewDir, normal);
      vec2 glint = (ray.xy - vec2(-.135,.207)) * vec2(.68,1.);
      float window = exp(-dot(glint,glint)*87.) * smoothstep(.5,.9,ray.z);
      vec2 skyPane = vIris / uEyeR0 - vec2(-.137,.103);
      float pane = 1.-smoothstep(.046,.075,length(skyPane*vec2(.84,1.16)));
      float skyArc = exp(-dot(skyPane,skyPane)*10.)*.062;
      vec2 bounce = vIris/uEyeR0-vec2(.17,-.20);
      float ground = exp(-dot(bounce,bounce)*68.)*.088;
      float sky = smoothstep(.08,.73,dot(ray,mat3(viewMatrix)[1]));
      float daylight = smoothstep(.015,.24,ambientLightColor.r);
      reflectedLight.indirectSpecular += vec3(.82,.90,1.) * (.42+.58*daylight) *
        (1.95*pane + ground + skyArc + .43*window + .04*sqrt(window) + .043*sky);
    }`,
  });
  m.userData.eye = u;
  return m;
}

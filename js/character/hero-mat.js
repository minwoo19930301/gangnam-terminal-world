// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/characters/hero_mat.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Materials of the player character (./hero.js): physically based, with normal and roughness maps where the model has
// them:
//   skin    a cheap subsurface warmth (light wraps a little past the terminator, reddened), a sheen of oil, pores and
//           lines from a normal map if there is one
//   cloth   cotton, denim and trainers from their maps, two-sided
//   hair    hair cards, brows and lashes with soft alpha and an anisotropic highlight along the strand
//   eye     the eyeball turned to where it looks in the vertex shader, a wet clear coat, the lids' shadow over its
//           top, a small catch-light so the eyes are never dead
// The same soft ceiling on diffuse and specular light as the source, so a white top under many lamps does not bloom.
// Changes for this repo: three.js r160 shader chunks (RE_Direct_Physical lights with BRDF_Lambert( material.diffuseColor ));
// the source's other leads (lead2, lead3: a scanned head, a fitted jaw, a measured skin chroma) and the screens' night
// fill are left out; brows, lashes and shoes as parts of their own, and plain values for missing maps (the model of
// assets/characters/minjun/ has no skin roughness map); the night and indoor light reach these materials through js/night-lighting.js, which patches
// three's physical shader for every material.
import * as THREE from 'three';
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

export function hook(m, kind, extra = {}) {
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
        transformed += objectNormal * ( 0.0042 * hk * uBreath ); transformed.y += 0.0018 * smoothstep( 1.3, 1.45, position.y ) * ( 1.0 - smoothstep( 0.17, 0.21, abs( position.x ) ) ) * uBreath; }`;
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

function tex(t, srgb) { if (!t) return null; t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; }

const SKIN_ROUGH = 0.51, CLOTH_ROUGH = 0.85;   // (when a part has no roughness map)
// T: the textures of the hero (hero.js loads them by hero.json's names): body_albedo, body_normal, body_rough, cloth_albedo,
// cloth_normal, cloth_orm, shoes_*, hair, brows, lashes, eye. Any map but the albedo may be missing: the material falls
// back to a plain value (no metal when there is no ORM). (The source's separate head, leather jacket and fur shells are
// not carried over: this model has none of them.)
// fade: a shared { value } uniform, 1 shown, 0 gone (./index.js eases it getting in and out of the car)
export function heroMaterials(T, key, fade) {
  const N = (n) => { n.name = 'ch_hero_' + key + '_' + n.name; return n; };
  const breath = { value: 0 };
  const faceDetail = `{
    complexion(diffuseColor.rgb);
    vec3 p = vFigureRest;
    float tZone = bell(p.x/.019) * bell((p.y-1.653)/.052) * smoothstep(.066,.092,p.z);
    float lip = bell((p.y-1.592)/.011) * bell(p.x/.026) * smoothstep(.081,.099,p.z);
    float jaw = (1. - smoothstep(1.588,1.613,p.y)) * smoothstep(1.533,1.565,p.y) * smoothstep(.013,.065,p.z);
    float closeUp = 1. - smoothstep(.001,.004,length(fwidth(p)));
    float stubble = grain(p.xy*422. + p.z*235.) * closeUp;
    diffuseColor.rgb *= vec3(1.) - jaw * (1.-lip) * (vec3(.15,.11,.07) + .18*stubble);
    // The lower lid rolls down into the cheek. Keep the crease below the
    // moving part of the blink and let it disappear outside portrait range.
    float x = abs(p.x);
    float width = (x-.032)/.0145;
    float underEye = bell(width) * smoothstep(.073,.085,p.z) * closeUp;
    float lower = p.y - 1.656 - .0028 * width*width;
    float rim = bell(lower/.0027);
    float trough = bell((lower+.0032)/.0022);
    diffuseColor.rgb *= 1.+underEye*(.083*rim-.19*trough);
    float browRoot = bell((x-.032)/.019) * bell((p.y-1.676)/.0045) * smoothstep(.074,.09,p.z);
    float upper = bell((p.y-1.671+.0041*width*width)/.00083);
    diffuseColor.rgb *= 1.-.31*browRoot-.25*upper*underEye;
    float temple = bell((p.y-1.59)/.052) * smoothstep(.04,.069,x);
    diffuseColor.rgb *= vec3(1.) - temple * vec3(.15,.10,.075);
    // Soft shadow beneath the mandible and the vertical tendons of the neck.
    float throat = bell((p.y-1.523)/.057) * (1.-smoothstep(.036,.07,p.z));
    float tendon = fold((x-.034-.35*(p.y-1.51))/.009);
    diffuseColor.rgb *= 1.-throat*(.31+.13*tendon);
    roughnessFactor -= .083*tZone + .092*lip;
  }`;
  // A window of blue sky reflected on the moist areas of the face. The
  // hemisphere light only provides diffuse irradiance in this scene.
  const skinLight = `{
    float sky = smoothstep(.12,.95,dot(reflect(-geometryViewDir, normal), mat3(viewMatrix)[1]));
    float wet = smoothstep(.30,.53,1. - roughnessFactor);
    reflectedLight.indirectSpecular += vec3(.035,.038,.043) * sky * wet * smoothstep(.015,.24,ambientLightColor.r);
  }`;
  const skin = (a, n, r, name) => hook(N(Object.assign(new THREE.MeshPhysicalMaterial({
    map: tex(a, true), vertexColors: true,   // (the vertex colour darkens the scalp under the hair: tools/make_hero_mpfb.py)
    normalMap: tex(n), normalScale: new THREE.Vector2(1.4, -1.4), roughnessMap: tex(r), aoMap: r || null, aoMapIntensity: 0.65,
    roughness: r ? 1 : SKIN_ROUGH, metalness: 0, specularIntensity: 0.55, sheen: 0.12, sheenRoughness: 0.45, sheenColor: new THREE.Color(0.25, 0.22, 0.2),
  }), { name })), 'skin', { surface: faceDetail, frag: skinLight, breath, fade, env: 0.48, sss: [0.32, 0.1, 0.04], amb: 1.21 });
  // Raised stitching at the centre-back seam and below the yoke.
  const jacket = `{
    fabricDetail(diffuseColor.rgb,normal);
    vec3 p = vFigureRest;
    float back = (1.-smoothstep(-.121,-.08,p.z)) * smoothstep(.91,.94,p.y) * (1.-smoothstep(1.392,1.412,p.y));
    float pixel = max(.001, fwidth(p.x));
    float seam = bell(p.x / (.002 + .5*pixel));
    float stitch = bell((abs(p.x)-.005) / (.0013 + .45*pixel));
    float dart = fold((abs(p.x)-.105 + .12*(1.25-p.y)) / .008) * bell((p.y-1.192)/.132);
    float thread = .78 + .22 * sin(p.y*785.) * (1. - smoothstep(.001,.004,fwidth(p.y)));
    diffuseColor.rgb *= 1. + back * (.3*stitch*thread - .42*seam + .29*dart) * (1.-smoothstep(.005,.015,pixel));
  }`;
  const cloth = (a, n, orm, name) => hook(N(Object.assign(new THREE.MeshPhysicalMaterial({
    // Blender bakes the folded jacket's visibility and a darker denim dye into Col.
    vertexColors: name === 'cloth', color: name === 'cloth' ? new THREE.Color(2.55, 2.6, 2.85) : 0xffffff,
    map: tex(a, true), normalMap: tex(n), normalScale: new THREE.Vector2(1.55, -1.55), roughnessMap: tex(orm), metalnessMap: orm || null, aoMap: orm || null, aoMapIntensity: 1,
    roughness: orm ? 1 : CLOTH_ROUGH, metalness: orm ? 1 : 0,
    side: THREE.DoubleSide, sheen: 0.12, sheenRoughness: 0.85, sheenColor: new THREE.Color(0.3, 0.3, 0.31),
  }), { name })), 'cloth', { breath, fade, env: 0.25, key: name,
    surface: name === 'cloth' ? jacket : '' });
  // Smooth the cards' discontinuous highlights around the head in bind space.
  // Keep the sign of each card normal so three.js can flip its back faces.
  const hairNormals = `{
    vec3 radial = normalize((position - vec3(0., 1.678, -.006)) * vec3(1.45, 1., 1.));
    if (dot(radial, objectNormal) < 0.) radial = -radial;
    objectNormal = normalize(mix(objectNormal, radial, .68));
  }`;
  // The eyelash and eyebrow cards sit directly against opaque skin. Blending
  // their edges avoids solid black spikes even without multisampling.
  const strands = (map, name, alphaTest, aniso) => hook(N(Object.assign(new THREE.MeshPhysicalMaterial({
    map: tex(map, true), vertexColors: true, alphaTest, side: THREE.DoubleSide, roughness: aniso ? 0.45 : 0.73, metalness: 0,
    transparent: true, depthWrite: aniso, forceSinglePass: true, opacity: aniso ? 1 : name === 'lashes' ? .37 : .67,
    anisotropy: aniso ? 0.58 : 0, anisotropyRotation: Math.PI / 2, specularIntensity: aniso ? 0.36 : 0.24,
  }), { name })), 'hair', { sat: 0.6, env: 0.35, fade, key: name, vertNormal: aniso ? hairNormals : '',
    fragMap: aniso ? `
      #ifdef USE_MAP
      if (vMapUv.x > 1.) {
        float across = abs(vMapUv.x - 1.5);
        diffuseColor = vec4(.013,.010,.008,.76*(1.-smoothstep(.025,.5,across))*smoothstep(.0,.51,vMapUv.y));
      }
      #endif
    ` : '',
    surface: aniso ? 'diffuseColor.rgb *= .8 + 2.1*smoothstep(.004,.018,diffuseColor.r);' : name === 'brows' ? `
      float browX = abs(vFigureRest.x);
      diffuseColor.a *= smoothstep(.009,.021,browX) * (1.-smoothstep(.043,.057,browX));
    ` : '',
    frag: aniso ? 'reflectedLight.indirectSpecular += strandSheen(normal, geometryViewDir) * (1.1 + 26. * diffuseColor.r);' : '' });
  const mats = {
    body: skin(T.body_albedo, T.body_normal, T.body_rough, 'body'),
    cloth: cloth(T.cloth_albedo, T.cloth_normal, T.cloth_orm, 'cloth'),
    shoes: T.shoes_albedo ? cloth(T.shoes_albedo, T.shoes_normal, T.shoes_orm, 'shoes') : null,
    hair: strands(T.hair, 'hair', 0.05, true),
    brows: T.brows ? strands(T.brows, 'brows', 0.04, false) : null,
    lashes: T.lashes ? strands(T.lashes, 'lashes', 0.04, false) : null,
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
    uniforms: u, sat: 0.6, env: 0.18, amb: 1.6, fade,   // (more of the sky's light: the eyeball sits deep behind the lids)
    vertPars: 'uniform vec3 uEyeL;\nuniform vec3 uEyeR;\nuniform mat3 uGazeL;\nuniform mat3 uGazeR;\nvarying vec3 vHeroEye;\nvarying vec2 vIris;',
    // The source iris is concave. Reflect light off a convex cornea over it.
    vertNormal: 'objectNormal = ( position.x > 0.0 ? uGazeL : uGazeR ) * normalize(position - (position.x > 0.0 ? uEyeL : uEyeR));',
    // Evaluate lid shading in the head frame as the iris turns underneath it.
    vert: '{ vec3 d = transformed - (position.x > 0.0 ? uEyeL : uEyeR); vIris = d.xy; vHeroEye = ( position.x > 0.0 ? uGazeL : uGazeR ) * d; transformed += vHeroEye - d; }',
    fragPars: 'varying vec3 vHeroEye;\nvarying vec2 vIris;\nuniform float uEyeR0;',
    fragMap: `{
      vec3 e = vHeroEye / uEyeR0;
      float r = length(vIris) / (.94*uEyeR0);
      float edge = max(.015, fwidth(r)*.56);
      vec3 brown = vec3(.049,.024,.011) + .56*diffuseColor.rgb;
      brown *= 1.-.76*smoothstep(.31,.418,r);
      vec3 iris = mix(vec3(.004,.003,.002), brown, smoothstep(.184-edge,.184+edge,r));
      vec3 white = mix(vec3(.38,.345,.325), diffuseColor.rgb, smoothstep(.44,.66,r)*.27);
      diffuseColor.rgb = mix(iris, white, smoothstep(.435-edge,.435+edge,r));
      diffuseColor.rgb *= (1.-.69*smoothstep(-.19,.326,e.y)) *
          (1.-.61*smoothstep(.27,.91,abs(e.x))) * (1.-.43*smoothstep(.05,.35,-e.y));
    }`,
    frag: `{
      vec3 ray = reflect(-geometryViewDir, normal);
      float window = max(dot(ray, normalize(vec3(-.245,.29,1.))),0.);
      float sky = smoothstep(.08,.73,dot(ray,mat3(viewMatrix)[1]));
      float daylight = smoothstep(.015,.24,ambientLightColor.r);
      reflectedLight.indirectSpecular += vec3(.82,.90,1.) * (.22+.78*daylight) *
        (.83*pow(window,340.) + .046*pow(window,27.) + .016*sky);
    }`,
  });
  m.userData.eye = u;
  return m;
}

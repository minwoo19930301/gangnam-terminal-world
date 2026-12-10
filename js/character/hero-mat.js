// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Source: src/characters/hero_mat.js. Licence: LICENSES/GTA-Times-Square-MIT.txt
//
// Materials of the player character (./hero.js): physically based, with normal and roughness maps:
//   skin    a cheap subsurface warmth (light wraps a little past the terminator, reddened), a sheen of oil from the
//           roughness map, pores and lines from the normal map
//   cloth   cotton, denim and leather from their maps (leather gets a thin clear coat for its sheen), two-sided
//   hair    hair cards and lashes: hashed alpha, an anisotropic highlight along the strand, vertex-coloured;
//           fur: stacked shells of short coiled hair
//   eye     the eyeball turned to where it looks in the vertex shader, a wet clear coat, the lids' shadow over its
//           top, a small catch-light so the eyes are never dead
// The same soft ceiling on diffuse and specular light as the source, so a white top under many lamps does not bloom.
// Changes for this repo: three.js r160 shader chunks (RE_Direct_Physical lights with BRDF_Lambert( material.diffuseColor ));
// the source's other leads (lead2, lead3: a scanned head, a fitted jaw, a measured skin chroma) and the screens' night
// fill are left out; the night and indoor light reach these materials through js/night-lighting.js, which patches
// three's physical shader for every material.
import * as THREE from 'three';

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
  m.defines = { ...(m.defines || {}), BANPO_RIGID: '', STREET_FIGURE: '' };   // (and lit round its sides at night: js/night-lighting.js)
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uni, extra.uniforms || {});
    let fs = 'uniform float uHeroSat;\nuniform float uHeroEnv;\nuniform float uHeroAmb;\nuniform vec3 uHeroSss;\n' + sh.fragmentShader;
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
    if (vert) {
      let vs = sh.vertexShader.replace('void main() {', vertPars + '\nvoid main() {');
      vs = vs.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (extra.vertNormal || '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vert);
      sh.vertexShader = vs;
    }
  };
  m.customProgramCacheKey = () => 'gtw_hero_' + kind + (extra.key || '');   // (a recoloured head and body differ)
  return m;
}

// the mean colour (linear) of the skin in an albedo image: its middle half, leaving out the dark (hair, shadow) texels
function meanColour(img) {
  const c = new THREE.Color(0x593b2b);
  if (!img || typeof document === 'undefined') return c;
  const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d', { willReadFrequently: true });
  g.drawImage(img, 0, 0, 64, 64); const d = g.getImageData(16, 16, 32, 32).data; let r = 0, gg = 0, b = 0, n = 0;
  const sums = []; for (let i = 0; i < d.length; i += 4) sums.push(d[i] + d[i + 1] + d[i + 2]);
  const med = sums.slice().sort((x, y) => x - y)[sums.length >> 1];
  for (let i = 0; i < d.length; i += 4) { if (sums[i / 4] < Math.max(40, med * 0.6)) continue; r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
  if (n) c.setRGB(r / n / 255, gg / n / 255, b / n / 255, THREE.SRGBColorSpace);
  return c;
}

function tex(t, srgb) { if (!t) return null; t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; }

// T: the textures of the hero (hero.js loads them): head_albedo, head_normal, head_rough, body_*, cloth_*, jacket_*, hair, fur, eye
// fade: a shared { value } uniform, 1 shown, 0 gone (./index.js eases it getting in and out of the car)
// look (optional): { skin: 0xrrggbb } repaints the skin toward that tone (this repo: a Korean skin for the player).
// The albedo is divided by its own mean colour and raised to a power below one before it is multiplied by the new
// tone, so the pores and lines stay but the deep brown's contrast is softened.
export function heroMaterials(T, key, fade, look = null) {
  // deep brown skin: no grey sheen lobe and less of the (blue) sky in its reflection, which read as an ashy cast
  const dark = key === 'kofi' && !look?.skin;
  const recolour = look?.skin ? (a, name) => {
    const from = meanColour(a?.image), to = new THREE.Color(look.skin);
    // the darker parts stay dark (brows' shadow, the creases): below a third of the mean the curve steepens. On the
    // head, the scalp of the short fade (the left third of the head's atlas) keeps the dark of the hair, as black hair.
    const scalp = name === 'head' ? '1.0 - smoothstep( 0.30, 0.40, vMapUv.x )' : '0.0';
    return { key: '_' + name + '_recolour', uniforms: { uSkinFrom: { value: from }, uSkinTo: { value: to } }, fragPars: 'uniform vec3 uSkinFrom;\nuniform vec3 uSkinTo;',
      fragMap: '{ vec3 hR = max( diffuseColor.rgb / uSkinFrom, vec3( 0.0 ) ); float hL = dot( hR, vec3( 0.2126, 0.7152, 0.0722 ) );\n' +
        `  float hS = ( ${scalp} ) * ( 1.0 - smoothstep( 0.45, 0.95, hL ) );\n` +
        '  diffuseColor.rgb = mix( uSkinTo * pow( hR, vec3( mix( 2.2, 0.62, smoothstep( 0.16, 0.4, hL ) ) ) ), vec3( 0.012, 0.009, 0.008 ) * hR / max( hL, 0.05 ), hS ); }' };
  } : () => ({});
  const N = (n) => { n.name = 'ch_hero_' + key + '_' + n.name; return n; };
  const breath = { value: 0 };
  const skin = (a, n, r, name) => hook(N(Object.assign(new THREE.MeshPhysicalMaterial({
    map: tex(a, true), normalMap: tex(n), normalScale: new THREE.Vector2(1.4, -1.4), roughnessMap: tex(r), aoMap: r, aoMapIntensity: 0.65, roughness: 1, metalness: 0,
    specularIntensity: 0.6, sheen: dark ? 0 : 0.12, sheenRoughness: 0.45, sheenColor: new THREE.Color(0.25, 0.22, 0.2),
  }), { name })), 'skin', { breath, fade, env: dark ? 0.28 : 0.45, sss: [0.32, 0.1, 0.04], amb: dark ? 2.3 : 1.5, ...recolour(a, name) });
  // look.top: the white rib tank under the jacket becomes a knit of that colour (white texels of the clothes' albedo)
  const top = look?.top != null && !look.keepTop ? { uniforms: { uTopTo: { value: new THREE.Color(look.top) } }, fragPars: 'uniform vec3 uTopTo;',
    fragMap: '{ vec3 c = diffuseColor.rgb; float l = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ), s = max( c.r, max( c.g, c.b ) ) - min( c.r, min( c.g, c.b ) );\n' +
      '  diffuseColor.rgb = mix( c, uTopTo * ( 0.55 + 0.6 * l ), smoothstep( 0.3, 0.55, l ) * ( 1.0 - smoothstep( 0.1, 0.25, s ) ) ); }' } : {};
  const cloth = (a, n, orm, name, leather) => hook(N(Object.assign(new THREE.MeshPhysicalMaterial({
    map: tex(a, true), normalMap: tex(n), normalScale: new THREE.Vector2(1, -1), roughnessMap: tex(orm), metalnessMap: orm, aoMap: orm, aoMapIntensity: 1, roughness: 1, metalness: 1,
    side: THREE.DoubleSide, sheen: leather ? 0 : 0.12, sheenRoughness: 0.85, sheenColor: new THREE.Color(0.3, 0.3, 0.31), clearcoat: leather ? 0.15 : 0, clearcoatRoughness: 0.5,
  }), { name })), leather ? 'leather' : 'cloth', { breath, fade, env: leather ? 0.45 : 0.25, ...(leather ? { inflate: look?.jacket ? 0.02 : 0, key: look?.jacket ? '_inflated' : '' } : { ...top, key: top.fragMap ? '_top' : '' }) });
  const mats = {
    head: skin(T.head_albedo, T.head_normal, T.head_rough, 'head'),
    body: skin(T.body_albedo, T.body_normal, T.body_rough, 'body'),
    cloth: cloth(T.cloth_albedo, T.cloth_normal, T.cloth_orm, 'cloth', false),
    jacket: T.jacket_albedo ? cloth(T.jacket_albedo, T.jacket_normal, T.jacket_orm, 'jacket', true) : null,
    hair: hook(N(Object.assign(new THREE.MeshPhysicalMaterial({
      map: tex(T.hair, true), vertexColors: true, alphaHash: true, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.42, metalness: 0,
      anisotropy: 0.75, anisotropyRotation: Math.PI / 2, specularIntensity: 0.7,
    }), { name: 'hair' })), 'hair', { sat: 0.6, env: 0.35, fade }),
    fur: T.fur ? hook(N(Object.assign(new THREE.MeshPhysicalMaterial({
      color: 0xffffff, alphaMap: (() => { const t = tex(T.fur); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })(), vertexColors: true, alphaHash: true, alphaTest: 0.25,
      roughness: 0.8, metalness: 0, specularIntensity: 0.18, side: THREE.FrontSide,
    }), { name: 'fur' })), 'fur', { fade }) : null,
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
    uniforms: u, sat: 0.6, env: 0.18, fade,
    vertPars: 'uniform vec3 uEyeL;\nuniform vec3 uEyeR;\nuniform mat3 uGazeL;\nuniform mat3 uGazeR;\nvarying vec3 vHeroEye;',
    vertNormal: 'objectNormal = ( position.x > 0.0 ? uGazeL : uGazeR ) * objectNormal;',
    vert: '{ vec3 hEc = position.x > 0.0 ? uEyeL : uEyeR; vHeroEye = position - hEc; transformed = hEc + ( position.x > 0.0 ? uGazeL : uGazeR ) * ( transformed - hEc ); }',
    fragPars: 'varying vec3 vHeroEye;\nuniform float uEyeR0;',
    // the lids shade the top of the eye and its corners
    fragMap: '{ vec3 e = vHeroEye / uEyeR0; diffuseColor.rgb *= 0.85 * ( 1.0 - 0.6 * smoothstep( 0.0, 0.55, e.y ) ) * ( 1.0 - 0.35 * smoothstep( 0.5, 0.85, abs( e.x ) ) ) * ( 1.0 - 0.25 * smoothstep( -0.2, -0.6, e.y ) ); }',
    frag: '{ vec3 hR = reflect( -geometryViewDir, normal ); reflectedLight.directSpecular += vec3( 1.6 ) * pow( max( dot( hR, normalize( vec3( 0.28, 0.42, 1.0 ) ) ), 0.0 ), 1400.0 ) * smoothstep( -0.1, 0.4, vHeroEye.z / uEyeR0 ); }',
  });
  m.userData.eye = u;
  return m;
}

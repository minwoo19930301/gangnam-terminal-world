// How each named kit texture answers light. [pattern, roughness, reflectance at normal incidence, relief in metres]
const CLASSES = [
  [/letters|wordmark|name|_sign|poster|menu|text|logo|guide|art|screen|label|number/, .55, .03, 0],
  [/glass|glazing|window(?!-poster)/, .08, .05, 0],
  [/brush|steel|metal|bronze|silver|iron|gt_frames/, .34, .32, .0002],
  [/marble|terrazzo|travertine|honed|limestone|gt_floor|station-c3-floor/, .22, .045, .0002],
  [/granite|ceramic|tile|mosaic|checker|c3/, .36, .042, .0009],
  [/parquet|wood|oak|walnut|honey|timber|chevron|ash/, .46, .04, .0009],
  [/brick|setts/, .86, .03, .0060],
  [/paver|paving|sidewalk|flagstone|stone|kerb/, .80, .035, .0040],
  [/concrete|precast|plaster|panel|cladding|soffit/, .82, .03, .0022],
  [/carpet|weave|tweed|rug|grass|leaves|foliage|lawn|privet|hedge/, 1, .01, .0040],
];
// window rectangle inside one bay and storey (js/facade-finishes.js sections: u, v from the top, width, height)
const WINDOWS = { apt: [.06, .225, .88, .57], office: [.01, .055, .98, .71], hotel: [.08, .07, .84, .79], oldshop: [.10, .18, .80, .53], shop: [.055, .14, .89, .63], school: [.07, .20, .86, .56] };
export function surfaceOf(key) {
  const name = key.replace(/^gl\d+:/, '').replace(/^c?tex:/, '');
  if (WINDOWS[name]) return { rough: .84, f0: .03, bump: .004, win: WINDOWS[name] };
  if (name === 'asphalt' || name === 'ceiling' || name === 'water') return { rough: .95, f0: .02, bump: 0 };
  for (const [re, rough, f0, bump] of CLASSES) if (re.test(name)) return { rough, f0, bump };
  return { rough: .7, f0: .035, bump: 0 };
}
const f = n => Number(n).toFixed(5);
// GLSL that sets surfRough, surfF0, surfBump and surfWin (0..1 window glass) for one material or for each layer of an array
export function surfaceGLSL(key, layerKeys) {
  const one = s => `surfRough = ${f(s.rough)}; surfF0 = ${f(s.f0)}; surfBump = ${f(s.bump)};` + (s.win ? ` { vec2 q = fract(vMapUv); q.y = 1. - q.y; vec2 a = vec2(${f(s.win[0])}, ${f(s.win[1])}), b = a + vec2(${f(s.win[2])}, ${f(s.win[3])}), e = fwidth(vMapUv) + .002; vec2 m = smoothstep(a - e, a + e, q) * (1. - smoothstep(b - e, b + e, q)); surfWin = m.x*m.y; }` : '');
  if (!layerKeys) return one(surfaceOf(key));
  const list = layerKeys.map(surfaceOf);
  return `{ const vec3 S[${list.length}] = vec3[${list.length}](${list.map(s => `vec3(${f(s.rough)},${f(s.f0)},${f(s.bump)})`).join(',')});
    int sl = int(vLayer + .5); vec3 sv = S[sl]; surfRough = sv.x; surfF0 = sv.y; surfBump = sv.z;
    ${list.map((s, i) => s.win ? `if (sl == ${i}) { ${one(s)} }` : '').join('\n')} }`;
}
export function installSurfaces(THREE, U) {
  const c = THREE.ShaderChunk;
  c.normal_fragment_maps += /* glsl */`
#ifdef KIT_SURFACE
  float surfRough = .8, surfF0 = .03, surfBump = 0., surfWin = 0.;
  KIT_SURFACE_VALUES
  #ifdef USE_MAP
  if (surfMode.x > .5 && surfBump > 0. && surfWin < .5) {
    // relief from the brightness of the texel already fetched; it fades with the mip level by itself
    float hgt = dot(SURF_TEXEL.rgb, vec3(.3333)) * surfBump * 2.2, wide = length(fwidth(vViewPosition));
    vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px); float det = dot(px, r1);
    vec3 grad = sign(det) * (dFdx(hgt)*r1 + dFdy(hgt)*r2);
    normal = normalize(mix(normal, normalize(abs(det)*normal - grad + 1e-12*normal), 1. - smoothstep(.012, .05, wide)));
  }
  #endif
#endif
`;
  c.lights_pars_begin += /* glsl */`
uniform vec3 skyZenithC, skyHorizonC, skyGroundC; uniform vec4 surfMode;
// The sky the daylight module draws, with a town along its foot: glass mirrors roofs and parapets before it mirrors sky.
vec3 skyMirror(vec3 d, vec3 at, float rough) {
  vec3 sky = mix(skyHorizonC, skyZenithC, pow(clamp(d.y, 0., 1.), .55)); sky = mix(sky, skyGroundC*.55, smoothstep(.0, .25 + rough*.4, -d.y));
  float az = atan(d.z, d.x)*9. + dot(at.xz, vec2(.021, .017)), c = floor(az), town = .05 + .20*fract(sin(c*127.1)*43758.5453);
  float edge = .02 + rough*.4;
  return mix(sky * mix(.46, .62, fract(sin(c*31.7)*9173.1)), sky, smoothstep(town - edge, town + edge, d.y));
}
`;
  c.opaque_fragment = /* glsl */`
#if defined( KIT_SURFACE ) || defined( KIT_GLASS )
  if (surfMode.x > .5) {
    #ifdef KIT_GLASS
      float surfRough = .06, surfF0 = .045, surfWin = 1.;
    #endif
    vec3 sV = normalize(vViewPosition); float nv = clamp(dot(normal, sV), 0., 1.);
    float rough = mix(surfRough, .10, surfWin), f0 = mix(surfF0, .055, surfWin), gl = 1. - rough;
    vec3 rW = reflect(-sV, normal) * mat3(viewMatrix);
    float F = f0 + max(0., max(gl, f0) - f0) * pow(1. - nv, 5.);
    float roomShare = 0.;
    #ifdef ROOM_LIGHT
      roomShare = roomNow.r;
    #endif
    vec3 mirror = skyMirror(normalize(rW), sunWorldP, rough) * surfMode.y;
    mirror = mix(mirror, vec3(.98,.93,.85) * (.16 + .62*smoothstep(-.1, .9, rW.y)) , roomShare);
    // a rough surface spreads its mirror over the hemisphere: what is left is little more than the ambient it already has
    float keep = gl*gl; vec3 tintF = surfF0 > .2 ? mix(diffuseColor.rgb, vec3(1.), .35) : vec3(1.);
    #ifdef KIT_GLASS
      float outside = 1. - roomShare; F *= mix(.55, 1., outside);
      diffuseColor.a = diffuseColor.a + F*(1. - diffuseColor.a);
      outgoingLight = mix(outgoingLight, mirror, clamp(F / max(diffuseColor.a, .05), 0., 1.));
    #else
      outgoingLight = mix(outgoingLight, mirror*tintF, clamp(F*keep*1.25, 0., 1.));
    #endif
    #if NUM_DIR_LIGHTS > 0
      vec3 sL = directionalLights[0].direction, sH = normalize(sL + sV); float nl = clamp(dot(normal, sL), 0., 1.);
      if (nl > 0. && sunVisible > 0.) {
        float a2 = max(rough*rough*rough*rough, .0004), nh = clamp(dot(normal, sH), 0., 1.), dd = nh*nh*(a2 - 1.) + 1.;
        float D = a2/(3.14159*dd*dd), k = rough*rough*.5, vis = .25/max((nl*(1.-k)+k)*(nv*(1.-k)+k), .02);
        outgoingLight += min(vec3(6.), directionalLights[0].color * (sunVisible*nl*D*vis*(f0 + (1.-f0)*pow(1. - clamp(dot(sH, sV),0.,1.), 5.)))) * tintF;
      }
    #endif
  }
#endif
` + c.opaque_fragment;
}

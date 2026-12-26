// Scene target with a readable logarithmic depth, half-resolution ambient occlusion, and the final composite.
// The materials keep their own tone mapping and sRGB output (the target is marked like the canvas), so the same
// programs serve the direct path of the low setting.
export function createPost(THREE, renderer, camera, reversed) {
  let scene, ao, blur, W = 0, H = 0;
  const quadScene = new THREE.Scene(), quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const quad = new THREE.Mesh(tri); quad.frustumCulled = false; quadScene.add(quad);
  const common = /* glsl */`
precision highp float; precision highp sampler2D;
uniform sampler2D tDepth; uniform vec4 uProj; uniform vec4 uSize; uniform float uFar;   // uProj: 1/P00, 1/P11 ; uSize: full w,h, half w,h
in vec2 vUv; 
float viewDepth(ivec2 p) { float d = texelFetch(tDepth, clamp(p, ivec2(0), ivec2(uSize.xy) - 1), 0).r; ${reversed ? 'return d <= 0. ? 1e5 : uFar / d;' : 'return d >= 1. ? 1e5 : exp2(d * uFar) - 1.;'} }
vec3 viewPos(vec2 uv, float w) { return vec3((uv*2. - 1.) * uProj.xy * w, -w); }
`;
  const vert = 'out vec2 vUv; void main() { vUv = position.xy*.5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
  const mat = (frag, uniforms) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vert, fragmentShader: common + frag, uniforms, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending });
  const shared = { tDepth: { value: null }, uProj: { value: new THREE.Vector4() }, uSize: { value: new THREE.Vector4() }, uFar: { value: 0 } };
  const aoMat = mat(/* glsl */`
uniform float uRadius, uScale, uPower; out vec4 outC;
float ign(vec2 p) { return fract(52.9829189*fract(dot(p, vec2(.06711056,.00583715)))); }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy) * 2; float w = viewDepth(p);
  if (w > 600.) { outC = vec4(1., 1., 0., 1.); return; }
  vec2 px = 1. / uSize.xy, uv = (vec2(p) + .5) * px;
  vec3 P = viewPos(uv, w);
  // normal from the nearer neighbour on each axis
  float wl = viewDepth(p - ivec2(1,0)), wr = viewDepth(p + ivec2(1,0)), wd = viewDepth(p - ivec2(0,1)), wu = viewDepth(p + ivec2(0,1));
  vec3 dx = abs(wr - w) < abs(w - wl) ? viewPos(uv + vec2(px.x,0.), wr) - P : P - viewPos(uv - vec2(px.x,0.), wl);
  vec3 dy = abs(wu - w) < abs(w - wd) ? viewPos(uv + vec2(0.,px.y), wu) - P : P - viewPos(uv - vec2(0.,px.y), wd);
  vec3 N = normalize(cross(dx, dy)), V = normalize(-P);
  // metres near the eye, a share of the distance further away: buildings get their massing, shelves their gaps
  float R = clamp(w * .035, uRadius, 9.), rpx = min(R / w / uProj.y * .5 * uSize.y, .22 * uSize.y);
  if (rpx < 1.5) { outC = vec4(1., w, 0., 1.); return; }
  float noise = ign(gl_FragCoord.xy), jitter = ign(gl_FragCoord.yx + 17.3), sum = 0.;
  const int SLICES = 3, STEPS = 5;
  for (int s = 0; s < SLICES; s++) {                                   // GTAO, Jimenez et al. 2016
    float phi = (float(s) + noise) * 3.14159265 / float(SLICES); vec2 om = vec2(cos(phi), sin(phi));
    vec3 dirV = vec3(om, 0.), ortho = dirV - dot(dirV, V)*V, axis = normalize(cross(ortho, V)), pn = N - axis*dot(N, axis);
    float pl = length(pn), sg = sign(dot(ortho, pn)), cn = clamp(dot(pn, V)/max(pl,1e-4), -1., 1.), n = sg*acos(cn);
    float h1 = -1., h2 = -1.;
    for (int k = 0; k < STEPS; k++) {
      float t = (float(k) + jitter) / float(STEPS); t = t*t; vec2 o = om * max(t*rpx, 1. + float(k)) ;
      for (int side = 0; side < 2; side++) {
        ivec2 q = p + ivec2(round(side == 0 ? o : -o)); if (any(lessThan(q, ivec2(0))) || any(greaterThanEqual(q, ivec2(uSize.xy)))) continue;
        vec3 D = viewPos((vec2(q) + .5)*px, viewDepth(q)) - P; float l = length(D), c = mix(-1., dot(D, V)/max(l,1e-4), clamp(2. - 2.*l/R, 0., 1.));
        if (side == 0) h1 = max(h1, c); else h2 = max(h2, c);
      }
    }
    float a1 = n + max(-acos(h2) - n, -1.5707963), a2 = n + min(acos(h1) - n, 1.5707963), sn = sin(n);
    sum += pl * (cn + 2.*a1*sn - cos(2.*a1 - n) + cn + 2.*a2*sn - cos(2.*a2 - n)) * .25;
  }
  float vis = clamp(sum / float(SLICES), 0., 1.);
  outC = vec4(pow(vis, uPower), w, 0., 1.);
}`, { ...shared, uRadius: { value: .9 }, uScale: { value: 1 }, uPower: { value: 1.35 } });
  const blurMat = mat(/* glsl */`
uniform sampler2D tAo; uniform ivec2 uDir; out vec4 outC;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy); vec4 c = texelFetch(tAo, p, 0); float w = c.y, a = c.x, k = 1.;
  for (int i = -3; i <= 3; i++) { if (i == 0) continue; vec4 s = texelFetch(tAo, clamp(p + uDir*i, ivec2(0), ivec2(uSize.zw) - 1), 0); float g = exp(-float(i*i)*.12) * exp(-abs(s.y - w)/(.02*w + .02)); a += s.x*g; k += g; }
  outC = vec4(a/k, w, 0., 1.);
}`, { ...shared, tAo: { value: null }, uDir: { value: new THREE.Vector2(1, 0) } });
  blurMat.fragmentShader = blurMat.fragmentShader.replace('uniform ivec2 uDir;', 'uniform vec2 uDir;').replace('uDir*i', 'ivec2(uDir)*i');
  const outMat = mat(/* glsl */`
uniform sampler2D tColor, tAo; uniform float uAo, uShow, uGrade; out vec4 outC;
vec3 dec(vec3 c) { return mix(c/12.92, pow((c + .055)/1.055, vec3(2.4)), step(.04045, c)); }
vec3 enc(vec3 c) { return mix(c*12.92, 1.055*pow(max(c, 0.), vec3(1./2.4)) - .055, step(.0031308, c)); }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy); vec4 c = texelFetch(tColor, p, 0);
  if (uAo <= 0.) { outC = vec4(c.rgb, 1.); return; }
  float w = viewDepth(p); vec2 h = (vec2(p) + .5)*.5 - .5; ivec2 b = ivec2(floor(h)); vec2 f = h - vec2(b); float a = 0., k = 0.;
  for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) { vec4 s = texelFetch(tAo, clamp(b + ivec2(i,j), ivec2(0), ivec2(uSize.zw) - 1), 0);
    float g = (i == 0 ? 1. - f.x : f.x)*(j == 0 ? 1. - f.y : f.y)*exp(-abs(s.y - w)/(.02*w + .02)) + 1e-5; a += s.x*g; k += g; }
  float occ = a/k, fade = 1. - smoothstep(250., 600., w); vec3 lin = dec(c.rgb);
  // alpha holds 1 - (share of the light that is ambient): direct sun and unlit signs keep their brightness
  occ = mix(1., occ, uAo * fade * (1. - c.a));
  vec3 alb = clamp(lin*1.1, 0., .9), A = 2.0404*alb - .3324, B = -4.7951*alb + .6417, C = 2.7552*alb + .6903;
  vec3 multi = max(vec3(occ), ((occ*A + B)*occ + C)*occ);              // light bouncing between bright surfaces
  outC = vec4(uShow > 1.5 ? vec3(1. - c.a) : uShow > .5 ? vec3(a/k) : enc(lin * multi), 1.);
}`, { ...shared, tColor: { value: null }, tAo: { value: null }, uAo: { value: 1 }, uShow: { value: 0 }, uGrade: { value: 0 } });
  function size(samples) {
    const v = renderer.getDrawingBufferSize(new THREE.Vector2());
    if (scene && W === v.x && H === v.y && scene.samples === samples) return;
    W = v.x; H = v.y; for (const t of [scene, ao, blur]) t?.dispose();
    const depth = new THREE.DepthTexture(W, H, reversed ? THREE.FloatType : THREE.UnsignedIntType); depth.minFilter = depth.magFilter = THREE.NearestFilter;
    scene = new THREE.WebGLRenderTarget(W, H, { samples, depthTexture: depth, colorSpace: THREE.SRGBColorSpace, generateMipmaps: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    scene.texture.internalFormat = 'RGBA8';                              // already encoded in the shader: no second sRGB conversion
    scene.isXRRenderTarget = true;                                       // same output encoding and programs as the canvas
    const hw = Math.ceil(W/2), hh = Math.ceil(H/2), o = { type: THREE.HalfFloatType, format: THREE.RGFormat, depthBuffer: false, generateMipmaps: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
    ao = new THREE.WebGLRenderTarget(hw, hh, o); blur = new THREE.WebGLRenderTarget(hw, hh, o);
    shared.uSize.value.set(W, H, hw, hh); shared.tDepth.value = depth;
  }
  const render = renderer.render.bind(renderer);
  function pass(material, to) { quad.material = material; renderer.setRenderTarget(to); render(quadScene, quadCam); }
  return {
    begin(samples) { size(samples); renderer.setRenderTarget(scene); },
    finish(o, camera) {
      const auto = renderer.autoClear; renderer.autoClear = false;
      shared.uProj.value.set(1/camera.projectionMatrix.elements[0], 1/camera.projectionMatrix.elements[5], 0, 0); shared.uFar.value = reversed ? camera.near : Math.log2(camera.far + 1);
      if (o.ao > 0) {
        aoMat.uniforms.uRadius.value = o.radius; aoMat.uniforms.uPower.value = o.power;
        pass(aoMat, ao); blurMat.uniforms.tAo.value = ao.texture; blurMat.uniforms.uDir.value.set(1, 0); pass(blurMat, blur);
        blurMat.uniforms.tAo.value = blur.texture; blurMat.uniforms.uDir.value.set(0, 1); pass(blurMat, ao);
      }
      outMat.uniforms.tColor.value = scene.texture; outMat.uniforms.tAo.value = ao.texture; outMat.uniforms.uAo.value = o.ao; outMat.uniforms.uShow.value = o.show;
      pass(outMat, null); renderer.autoClear = auto;
    },
  };
}

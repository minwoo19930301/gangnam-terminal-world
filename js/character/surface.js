// Adapted from GTA-Times-Square by Patrick Sun (MIT)
// Material details for the playable character. See LICENSES/GTA-Times-Square-MIT.txt.
// Use the original rest positions, in metres, so the shading follows the cloth
// through skinning and stays continuous at UV seams and at the near/far switch.
export const surfacePars = `
  varying vec3 vFigureRest;
  float fibreHash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * vec3(.1031, .11369, .13787));
    q += dot(q, q.yzx + 19.19);
    return fract((q.x + q.y) * q.z);
  }
  float grain(vec2 p) {
    vec2 st = fract(p), i = floor(p);
    st = st * st * (3. - 2. * st);
    return mix(mix(fibreHash(i), fibreHash(i + vec2(1,0)), st.x),
               mix(fibreHash(i + vec2(0,1)), fibreHash(i + 1.), st.x), st.y) - .5;
  }
  float bell(float x) { return exp(-x*x); }
  float fold(float x) { return .68 * bell(.72*x - 1.05) - bell(x); }

  // Convert the cloth height field to a surface gradient in view space.
  vec3 fabricNormal(vec3 n, float height) {
    vec3 dx = dFdx(-vViewPosition), dy = dFdy(-vViewPosition);
    vec3 r = cross(dy, n), s = cross(n, dx);
    float det = dot(dx,r);
    vec3 slope = (dFdx(height) * r + dFdy(height) * s) * sign(det);
    return normalize(n - slope / max(abs(det), 1e-9));
  }
  void fabricDetail(inout vec3 color, inout vec3 n) {
    vec3 p = vFigureRest;
    float x = abs(p.x);
    float arm = smoothstep(.153, .207, x) * (1. - smoothstep(.055, .13, abs(p.z)));
    float upper = smoothstep(.87, .91, p.y);
    vec2 uv = vec2(p.x + .55*p.z, p.y + .23*p.z);
    float pixel = length(fwidth(p));
    float detail = 1. - smoothstep(.003, .012, pixel);
    float thread = grain(uv * vec2(280., 530.)) * detail;
    float y = p.y + .008 * grain(uv * 18.) + .006 * sin(26.*p.x);
    // The back panel pulls up at each armhole. Shorter folds bunch inside
    // the elbows, across the knees and where trousers meet the shoes.
    float back = 1. - smoothstep(-.105, -.015, p.z);
    float body = fold((y - 1.005 - .38*x) / .017) * smoothstep(.03,.15,x)
               + fold((y - 1.12 + .21*p.x) / .022) * (.5 + 2.*p.x)
               + fold((y - 1.244 - .51*x) / .021) * back * smoothstep(.01,.145,x)
               + .57 * fold((y - 1.392 + .34*x) / .018) * back;
    float sleeve = fold((y - 1.16 + .55*p.z) / .014) + .74 * fold((y - 1.105 - .27*p.z) / .012)
                 + .57 * fold((y - .949 + .4*p.z) / .012);
    float leg = fold((y - .52 - .28*(x - .1)) / .017) + .68*fold((y - .449 + .35*(x - .1)) / .013)
              + .85*fold((y - .173 + .27*p.z) / .013) + .51*fold((y - .217 - .28*p.z) / .017);
    float wrinkle = mix(leg, mix(body, sleeve, arm), upper) * (1. - smoothstep(.012, .04, pixel));
    float shade = 1. + .37 * wrinkle + .19 * thread + .1 * grain(uv * 66.) * (1. - smoothstep(.008,.02,pixel));
    shade *= 1. - .23 * bell((x-.173)/.034) * bell((y-1.24)/.18);
    shade *= 1. - .18 * bell((y-.86)/.065) * (1. - upper);
    // Fine seam at the end of each sleeve, folded fabric above the wrist.
    shade *= 1. + arm * (.26 * fold((p.y-.938+.14*p.z)/.0045) - .11 * bell((p.y-.91)/.02)) * detail;
    color *= shade;
    n = fabricNormal(n, wrinkle * .0047 + thread * .00032);
  }

  void complexion(inout vec3 color) {
    vec3 p = vFigureRest;
    vec2 f = vec2(abs(p.x),p.y);
    float front = smoothstep(.028,.08,p.z);
    float brow = bell((f.x-.032)/.027) * bell((f.y-1.665)/.015);
    float cheek = bell((f.x-.041)/.024) * bell((f.y-1.636)/.024);
    float neck = bell((f.y-1.535)/.067) * (1. - smoothstep(.035,.079,p.z));
    float ear = smoothstep(.065,.082,f.x) * bell((f.y-1.64)/.036);
    float grainWeight = 1. - smoothstep(.0007,.003,length(fwidth(p)));
    float pore = grain(p.xy*655. + p.z*298.) * grainWeight;
    color *= 1. + .051*pore - .14*neck * smoothstep(1.478,1.534,p.y) - front*(.108*brow + .13*smoothstep(1.687,1.722,p.y));
    color *= vec3(1.) + (front*cheek + .8*ear) * vec3(.06,-.047,-.022);
  }

  // A broad reflection of the sky, with the narrower highlights carried by
  // groups of strands. The sky term fades with daylight rather than glowing at night.
  vec3 strandSheen(vec3 n, vec3 v) {
    vec3 p = vFigureRest;
    vec2 t = vec2(p.x - .41*p.z + .012*sin(32.*p.y + p.x*24.), p.y);
    float lock = grain(t*vec2(130.,32.));
    float fibre = grain(t*vec2(800.,64.)) * (1. - smoothstep(.001,.004,length(fwidth(p))));
    float sky = dot(reflect(-v,n), mat3(viewMatrix)[1]);
    float shine = smoothstep(-.24,.94,sky) * (.88 + .77*lock + .85*fibre);
    return vec3(.024,.024,.026) * shine * smoothstep(.015,.24,ambientLightColor.r);
  }
  vec3 strandSheen(vec3 n, vec3 v, vec2 uv) {
    // Linear strands follow the section of the groom, including the curls
    // that sweep across the temples. Filter them out in distant views.
    float lock = grain(uv*vec2(63.,4.));
    float fibre = grain(uv*vec2(382.,19.)) * (1.-smoothstep(.002,.014,fwidth(uv.x)));
    float sky = dot(reflect(-v,n), mat3(viewMatrix)[1]);
    float shine = smoothstep(-.5,.9,sky) * (.86 + .88*lock + 1.19*fibre);
    return vec3(.036,.036,.039) * shine * smoothstep(.015,.24,ambientLightColor.r);
  }`;

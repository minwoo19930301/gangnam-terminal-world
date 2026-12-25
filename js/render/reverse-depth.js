// Reversed depth, 1 at the near plane and 0 at infinity, in a 32-bit float buffer: centimetre precision at 4 km without
// writing gl_FragDepth. Early depth tests and the hidden surface removal of Apple's tile GPUs work again.
// Three r160 knows nothing of it, so the context's three depth calls are turned round here, once.
export function reverseDepth(THREE, renderer, camera) {
  const gl = renderer.getContext(), ext = gl.getExtension('EXT_clip_control'); if (!ext) return null;
  const flip = { [gl.LESS]: gl.GREATER, [gl.LEQUAL]: gl.GEQUAL, [gl.GREATER]: gl.LESS, [gl.GEQUAL]: gl.LEQUAL };
  const func = gl.depthFunc.bind(gl), clear = gl.clearDepth.bind(gl), offset = gl.polygonOffset.bind(gl);
  gl.depthFunc = f => func(flip[f] ?? f); gl.clearDepth = v => clear(1 - v); gl.polygonOffset = (f, u) => offset(-f, -u);
  ext.clipControlEXT(ext.LOWER_LEFT_EXT, ext.ZERO_TO_ONE_EXT); func(gl.GEQUAL); clear(0);
  const plain = THREE.PerspectiveCamera.prototype.updateProjectionMatrix;
  function adopt(c) { c.updateProjectionMatrix = function () {
    plain.call(this); const e = this.projectionMatrix.elements; e[10] = 0; e[14] = this.near; this.projectionMatrixInverse.copy(this.projectionMatrix).invert();
  }; c.updateProjectionMatrix(); }
  adopt(camera);
  return { adopt, ortho(cam) { const e = cam.projectionMatrix.elements; for (let c = 0; c < 4; c++) e[c*4 + 2] = .5*e[c*4 + 3] - .5*e[c*4 + 2]; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); } };
}

// Software WebGL has no dedicated graphics hardware. Keep the model
// interactive, but don't run an idle animation or a second full-screen pass.
export function softwareGL(gl) {
  const ext=gl.getExtension('WEBGL_debug_renderer_info')
  return !!ext && /swiftshader|llvmpipe|software rasterizer|softpipe|basic render/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
}

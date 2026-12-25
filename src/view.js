/** Three passes: spill each flash onto a small light map, light the leaves and mist with it, then draw the flashes themselves. */
const POINT = `#version 300 es
layout(location=0) in vec2 at; layout(location=1) in float near; layout(location=2) in float glow; uniform float aspect, px, big; out float v; out float n;
void main() { v = glow; n = near; gl_Position = vec4(at.x / aspect * 2. - 1., 1. - at.y * 2., 0., 1.); gl_PointSize = glow < .01 ? 0. : max(1., px * big * (.35 + .65 * near)); }`;
const SPILL = `#version 300 es
precision highp float; in float v; in float n; out vec4 c; void main() { float d = length(gl_PointCoord - .5) * 2.; float f = max(0., 1. - d); c = vec4(vec3(v * f * f * .06), 1.); }`;
const SPARK = `#version 300 es
precision highp float; float easeDown(float a, float b, float x){ return 1. - smoothstep(b, a, x); } in float v; in float n; out vec4 c; void main() { float d = length(gl_PointCoord - .5) * 2., core = easeDown(.34, .12, d), halo = pow(max(0., 1. - d), 3.); c = vec4((mix(vec3(.78, .95, .25), vec3(1., 1., .86), v) * core * min(1., v * 1.6) + vec3(.62, .86, .2) * halo * v * .55) * (.45 + .55 * n), 1.); }`;
const FULL = `#version 300 es
void main() { vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(p * 2. - 1., 0., 1.); }`;
const SCENE = `#version 300 es
precision highp float; uniform sampler2D dusk, leaf, light; uniform vec2 size; uniform vec4 lamp; uniform float aspect, dim; out vec4 c;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() {
  vec2 q = gl_FragCoord.xy / size, t = vec2(q.x, 1. - q.y); vec3 base = texture(dusk, t).rgb, alb = texture(leaf, t).rgb; float l = texture(light, q).r; l = 1.5 * l / (1. + .75 * l);
  vec3 lit = base * dim + alb * alb * l * vec3(1.75, 1.9, .72) * 1.5 + vec3(.2, .27, .07) * l * .34;
  if (lamp.w > 0.) { vec2 e = vec2(t.x * aspect, t.y) - lamp.xy; float r = length(e) / lamp.z, w = lamp.w * (exp(-r * r * 3.2) * .9 + exp(-r * r * 160.) * 1.); lit += alb * w * vec3(1.9, 1.8, 1.6) * 1.2 + vec3(.95, .93, .85) * w * .42; }
  c = vec4(lit + (hash(gl_FragCoord.xy) - .5) / 200., 1.);
}`;
export function viewer(cv) {
  const gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('No WebGL 2');
  let P, vao, bXY, bNear, bGlow, tex, map, frame, mw = 0, mh = 0, last = null; const view = { back: null };
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p)); return { p, u: new Proxy({}, { get: (m, k) => (m[k] ??= gl.getUniformLocation(p, k)) }) }; };
  function up() {
    const soft = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'); view.fmt = soft ? [gl.RGBA16F, gl.HALF_FLOAT] : [gl.RGBA8, gl.UNSIGNED_BYTE]; P = { spill: prog(POINT, SPILL), spark: prog(POINT, SPARK), scene: prog(FULL, SCENE) }; vao = gl.createVertexArray(); gl.bindVertexArray(vao);
    [bXY, bNear, bGlow] = [2, 1, 1].map((n, i) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 0, 0); return b; });
    const T = (f) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, f); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); return t; }; tex = [T(gl.LINEAR), T(gl.LINEAR)]; map = T(gl.LINEAR); frame = gl.createFramebuffer(); mw = 0;
  }
  view.load = (f) => { last = f; gl.bindBuffer(gl.ARRAY_BUFFER, bXY); gl.bufferData(gl.ARRAY_BUFFER, f.xy, gl.STATIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, bNear); gl.bufferData(gl.ARRAY_BUFFER, f.near, gl.STATIC_DRAW); [f.dusk, f.leaf].forEach((c, i) => { gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); }); };
  view.draw = (glow, lamp, dim = 1) => {
    if (gl.isContextLost() || !last) return; const W = cv.width, H = cv.height, w = Math.max(2, W >> 2), h = Math.max(2, H >> 2), aspect = W / H, n = glow.length;
    if (w !== mw || h !== mh) { gl.bindTexture(gl.TEXTURE_2D, map); gl.texImage2D(gl.TEXTURE_2D, 0, view.fmt[0], w, h, 0, gl.RGBA, view.fmt[1], null); gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, map, 0); mw = w; mh = h; }
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, bGlow); gl.bufferData(gl.ARRAY_BUFFER, glow, gl.DYNAMIC_DRAW); const dots = (p, big, px) => { gl.useProgram(p.p); gl.uniform1f(p.u.aspect, aspect); gl.uniform1f(p.u.px, px); gl.uniform1f(p.u.big, big); gl.drawArrays(gl.POINTS, 0, n); };
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); dots(P.spill, 0.24, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.disable(gl.BLEND); const s = P.scene; gl.useProgram(s.p); [tex[0], tex[1], map].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); }); gl.activeTexture(gl.TEXTURE0); gl.uniform1i(s.u.dusk, 0); gl.uniform1i(s.u.leaf, 1); gl.uniform1i(s.u.light, 2); gl.uniform2f(s.u.size, W, H); gl.uniform1f(s.u.aspect, aspect); gl.uniform1f(s.u.dim, dim); gl.uniform4f(s.u.lamp, ...(lamp || [0, 0, 1, 0])); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.enable(gl.BLEND); dots(P.spark, 0.034, H); gl.disable(gl.BLEND);
  };
  cv.addEventListener('webglcontextlost', (e) => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => { up(); if (last) view.load(last); view.back?.(); }); up(); return view;
}

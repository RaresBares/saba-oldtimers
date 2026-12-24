'use strict';
// Scroll-gesteuerte Explosionsansichten (V8-Motor, C6-Getriebe). Eigener kleiner WebGL2-Renderer, keine Fremdbibliothek.
const setup = (sec) => {
  // Je Abschnitt einstellbar: data-k (Explosionsweite), data-yaw "Start,Explosion,Drift", data-pitch "Start,Explosion",
  // data-fit "zusammengebaut,explodiert", data-tall "Yaw,Yaw-Explosion,Pitch,Fit explodiert,Fit zusammengebaut" (auf schmalen Schirmen steht die Wellenachse senkrecht)
  const nums = (v, d) => (v ? v.split(',').map(Number) : d);
  const K = Number(sec.dataset.k || 1.30);
  const YAW = nums(sec.dataset.yaw, [-0.62, -0.36, 0.22]), PITCH = nums(sec.dataset.pitch, [0.30, -0.06]), FIT = nums(sec.dataset.fit, [0.80, 0.90]);
  const TALL = nums(sec.dataset.tall, null), LEAD = Number(sec.dataset.lead || 1);   // data-lead > 1: Kamera weicht früher zurück als die Teile
  const stage = sec.querySelector('.engine-stage');
  const canvas = sec.querySelector('.engine-canvas');
  const steps = [...sec.querySelectorAll('.engine-step')];
  const bar = sec.querySelector('.engine-progress i');
  const status = sec.querySelector('.engine-status');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fail = () => { sec.classList.add('no-3d'); };

  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) return fail();
  if (reduce) sec.classList.add('is-static');

  // ── Materialien: Farbe (sRGB), Rauheit, Metall, Körnung, Klarlack ──
  const MATS = [
    ['#163b76', 0.34, 0.0, 0.30, 0.60, 0.08],  // 0 Ford-Blau, lackierter Guss
    ['#3f3733', 0.88, 0.50, 0.75, 0.0, 0.85],  // 1 roher Grauguss (Krümmer)
    ['#c3c7cd', 0.22, 1.0, 0.03, 0.0],   // 2 blanker, bearbeiteter Stahl
    ['#63676e', 0.46, 1.0, 0.16, 0.0],   // 3 dunkler Stahl, geschmiedet
    ['#bfc3c8', 0.50, 1.0, 0.36, 0.0, 0.16],   // 4 Aluminiumguss
    ['#a98c4e', 0.44, 1.0, 0.32, 0.0, 0.30],   // 5 Zinkdruckguss, gelb chromatiert (Vergaser)
    ['#b9823f', 0.30, 1.0, 0.03, 0.0],   // 6 Lagerschalen
    ['#121315', 0.80, 0.0, 0.16, 0.0],   // 7 Gummi, Kunststoff
    ['#141518', 0.34, 0.0, 0.10, 0.60],  // 8 schwarz lackierter Stahl
    ['#352e27', 0.95, 0.0, 0.50, 0.0],   // 9 Dichtung
    ['#e2dfd6', 0.28, 0.0, 0.02, 0.35],  // 10 Keramik
    ['#b8935a', 0.96, 0.0, 0.70, 0.0],   // 11 Filterpapier
    ['#d6d2c6', 0.36, 0.0, 0.08, 0.60],  // 12 weiß lackiert (Ölfilter)
    ['#474b53', 0.36, 1.0, 0.04, 0.0],   // 13 Federstahl
    ['#989ca4', 0.34, 1.0, 0.06, 0.0],   // 14 verzinkte Schrauben
    ['#cdd0d5', 0.30, 1.0, 0.08, 0.0],   // 15 Kolben, Aluminium bearbeitet
    ['#6b4a2e', 0.92, 0.0, 0.55, 0.0],   // 16 Reibbelag
    ['#c6cacf', 0.52, 1.0, 0.13, 0.0, 0.10],   // 17 Aluminiumguss, große glatte Flächen (Getriebegehäuse)
  ];
  const lin = (c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const matA = new Float32Array(80), matB = new Float32Array(80);
  MATS.forEach(([hex, rough, metal, bump, coat, macro], i) => {
    const v = parseInt(hex.slice(1), 16);
    matA.set([lin(((v >> 16) & 255) / 255), lin(((v >> 8) & 255) / 255), lin((v & 255) / 255), rough], i * 4);
    matB.set([metal, bump, coat, macro || 0], i * 4);
  });

  const VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;
layout(location=1) in float aBody;
layout(location=2) in vec3 aNrm;
layout(location=3) in vec2 aAO;
uniform highp sampler2D uBody;
uniform int uW;
uniform vec3 uCenter, uHalf;
uniform mat4 uVP;
uniform float uP, uK;
uniform vec2 uShift;
out vec3 vPos; out vec3 vObj; out vec3 vN; out float vAO;
flat out float vMat; flat out float vRand;
float ease(float t){ return t*t*t*(t*(6.0*t-15.0)+10.0); }
void main(){
  int i0 = int(aBody + 0.5) * 2;
  vec4 b0 = texelFetch(uBody, ivec2(i0 % uW, i0 / uW), 0);
  vec4 b1 = texelFetch(uBody, ivec2((i0 + 1) % uW, (i0 + 1) / uW), 0);
  float D = 0.55;
  float e = ease(clamp((uP - b0.w * D) / (1.0 - D), 0.0, 1.0));
  vec3 p = aPos * uHalf + uCenter;
  vObj = p;
  p += b0.xyz * e * uK;
  vPos = p; vN = aNrm; vMat = b1.x; vRand = b1.y;
  vAO = mix(aAO.x, aAO.y, smoothstep(0.0, 0.4, e));
  gl_Position = uVP * vec4(p, 1.0);
  gl_Position.xy += uShift * gl_Position.w;
}`;

  const FS = `#version 300 es
precision highp float;
in vec3 vPos; in vec3 vObj; in vec3 vN; in float vAO;
flat in float vMat; flat in float vRand;
uniform vec3 uCam;
uniform vec4 uMatA[20];
uniform vec4 uMatB[20];
uniform mat3 uRot;
out vec4 frag;
float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 3; i++) { s += a * noise(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
float fbm2(vec3 p){ return 0.62 * noise(p) + 0.38 * noise(p * 2.07 + 5.3); }
// Studio aus weichen Lichtflächen: Führungslicht vorne links oben, kühle Kante rechts, warmes Gegenlicht, Deckenlicht
const vec3 LK = vec3(-0.432, -0.528, 0.731), LR = vec3(0.912, 0.161, 0.376), LB = vec3(-0.195, 0.876, 0.438);
float soft(vec3 d, vec3 L, float size, float r){ float w = min(size + r * 0.95, 1.45); float edge = cos(w); float s = 0.015 + r * 0.45;
  return smoothstep(edge - s, edge + s * 0.35, dot(d, L)) * (size * size) / (w * w); }
vec3 env(vec3 d, float r){
  vec3 c = mix(vec3(0.012, 0.011, 0.010), vec3(0.040, 0.044, 0.054), smoothstep(-0.35, 0.85, d.z));
  c += vec3(0.070, 0.040, 0.022) * smoothstep(0.05, -0.9, d.z);
  c += soft(d, LK, 0.42, r) * vec3(1.00, 0.97, 0.92) * 6.5;
  c += soft(d, LR, 0.24, r) * vec3(0.72, 0.84, 1.00) * 4.2;
  c += soft(d, LB, 0.30, r) * vec3(1.00, 0.70, 0.42) * 3.0;
  c += soft(d, vec3(0.0, 0.0, 1.0), 0.55, r) * vec3(1.0) * 1.3;
  return c;
}
vec3 irradiance(vec3 n){
  vec3 c = mix(vec3(0.026, 0.022, 0.019), vec3(0.085, 0.090, 0.105), n.z * 0.5 + 0.5);
  c += max(dot(n, LK), 0.0) * vec3(1.00, 0.97, 0.92) * 1.45;
  c += max(dot(n, LR), 0.0) * vec3(0.72, 0.84, 1.00) * 0.50;
  c += max(dot(n, LB), 0.0) * vec3(1.00, 0.70, 0.42) * 0.40;
  return c;
}
void main(){
  int mi = int(vMat + 0.5);
  vec4 A = uMatA[mi], B = uMatB[mi];
  vec3 base = A.rgb; float rough = A.a, metal = B.x, bump = B.y, coat = B.z;
  vec3 V = normalize(uCam - vPos);
  vec3 Ng = normalize(vN); if (!gl_FrontFacing) Ng = -Ng;
  // Gussstruktur in zwei Maßstäben, fest am Bauteil; die feine Körnung blendet aus, wenn sie kleiner als ein Pixel wird
  vec3 q = vObj * 0.85 + vRand * 37.0;
  float fade = clamp(1.15 - length(fwidth(q)) * 1.25, 0.0, 1.0);
  float g0 = fbm2(q);
  vec3 grad = vec3(fbm2(q + vec3(0.4, 0.0, 0.0)), fbm2(q + vec3(0.0, 0.4, 0.0)), fbm2(q + vec3(0.0, 0.0, 0.4))) - g0;
  vec3 q2 = vObj * 0.19 + vRand * 13.0;
  float m0 = noise(q2);
  vec3 grad2 = vec3(noise(q2 + vec3(0.5, 0.0, 0.0)), noise(q2 + vec3(0.0, 0.5, 0.0)), noise(q2 + vec3(0.0, 0.0, 0.5))) - m0;
  vec3 N = normalize(Ng - grad * 1.7 * fade * bump - grad2 * 0.8 * B.w);
  float large = fbm(vObj * 0.03 + vRand * 11.0);
  float streak = noise(vec3(vObj.xy * 0.012, vObj.z * 0.11) + vRand * 5.0);
  rough = clamp(rough + (large - 0.5) * 0.26 + (g0 - 0.5) * 0.22 * bump * fade, 0.07, 1.0);
  base *= 0.84 + 0.30 * large;
  if (mi == 1) {                                      // Krümmer: Rostschleier und Hitzeverfärbung
    float rust = smoothstep(0.38, 0.75, fbm(vObj * 0.045 + 3.0));
    base = mix(base, vec3(0.150, 0.058, 0.024), rust * 0.65);
    rough = mix(rough, 0.95, rust * 0.6); metal *= 1.0 - rust * 0.7;
  }
  if (mi == 2 || mi == 15) rough = clamp(rough + (streak - 0.5) * 0.16, 0.07, 1.0);   // Bearbeitungsspuren
  // Öl und Schmutz in Vertiefungen
  float ao = vAO, cav = 1.0 - ao;
  float grime = clamp(cav * (0.55 + 0.9 * large), 0.0, 1.0);
  base = mix(base, base * vec3(0.40, 0.36, 0.32), grime * 0.85);
  rough = mix(rough, 0.88, grime * 0.55);
  float NdV = clamp(dot(N, V), 0.0, 1.0);
  vec3 F0 = mix(vec3(0.04), base, metal);
  vec3 F = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(1.0 - NdV, 5.0);
  float occ = mix(0.10, 1.0, ao * ao);
  float sOcc = clamp(pow(NdV + ao, exp2(-16.0 * rough - 1.0)) - 1.0 + ao, 0.0, 1.0);
  vec3 col = irradiance(uRot * N) * base * (1.0 - metal) * occ;
  col += env(uRot * reflect(-V, N), rough) * F * sOcc;
  float cF = 0.04 + 0.96 * pow(1.0 - clamp(dot(Ng, V), 0.0, 1.0), 5.0);
  col += env(uRot * reflect(-V, Ng), 0.09) * cF * coat * sOcc;      // Klarlack auf lackierten Teilen
  col *= 1.02;
  col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);   // ACES
  frag = vec4(pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}`;

  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  let prog, U = {};
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (err) { console.warn('engine: shader', err); return fail(); }
  for (const n of ['uBody', 'uW', 'uCenter', 'uHalf', 'uVP', 'uP', 'uK', 'uShift', 'uCam', 'uMatA', 'uMatB', 'uRot']) U[n] = gl.getUniformLocation(prog, n);

  // ── Kleine Matrixhilfen (Spalten zuerst) ──
  const perspective = (fovy, aspect, near, far) => { const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
    return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]; };
  const lookAt = (e, c, up) => { let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2]; let l = Math.hypot(zx, zy, zz); zx /= l; zy /= l; zz /= l;
    let xx = up[1] * zz - up[2] * zy, xy = up[2] * zx - up[0] * zz, xz = up[0] * zy - up[1] * zx; l = Math.hypot(xx, xy, xz); xx /= l; xy /= l; xz /= l;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return [xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]; };
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };

  let model = null, count = 0, ready = false;
  let target = 0, current = 0, raf = 0;

  async function load() {
    const say = (t) => { if (status) status.textContent = t; };
    try {
      if (!('DecompressionStream' in window)) throw new Error('no DecompressionStream');
      // Auf Handys und bei Datensparmodus die leichtere Fassung laden
      const small = Math.min(window.innerWidth, window.innerHeight) < 700 || (navigator.connection && navigator.connection.saveData);
      const r = await fetch(small ? sec.dataset.small : sec.dataset.full); if (!r.ok) throw new Error(r.status);
      const buf = await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
      const dv = new DataView(buf); const hl = dv.getUint32(0, true);
      const h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl)));
      let o = 4 + hl + ((4 - (hl % 4)) % 4);
      const bodies = new Float32Array(buf, o, h.bodies * 6); o += h.bodies * 24;
      const verts = new Uint8Array(buf, o, h.verts * h.stride); o += h.verts * h.stride;
      const ib = new Uint8Array(buf, o, h.indexBytes);
      const idx = new Uint32Array(h.indices);
      for (let i = 0, p = 0, prev = 0; i < h.indices; i++) { let z = 0, s = 0, b; do { b = ib[p++]; z |= (b & 127) << s; s += 7; } while (b & 128); z >>>= 0; prev += (z >>> 1) ^ -(z & 1); idx[i] = prev; }

      const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.SHORT, true, h.stride, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.UNSIGNED_SHORT, false, h.stride, 6);
      gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 3, gl.BYTE, true, h.stride, 8);
      gl.enableVertexAttribArray(3); gl.vertexAttribPointer(3, 2, gl.UNSIGNED_BYTE, true, h.stride, 11);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);

      const W = 64, H = Math.ceil((h.bodies * 2) / W); const tex = new Float32Array(W * H * 4);
      for (let i = 0; i < h.bodies; i++) { tex.set([bodies[i * 6], bodies[i * 6 + 1], bodies[i * 6 + 2], bodies[i * 6 + 3]], i * 8); tex.set([bodies[i * 6 + 4], bodies[i * 6 + 5], 0, 0], i * 8 + 4); }
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, W, H, 0, gl.RGBA, gl.FLOAT, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);

      gl.useProgram(prog);
      gl.uniform1i(U.uBody, 0); gl.uniform1i(U.uW, W);
      gl.uniform3fv(U.uCenter, h.center); gl.uniform3fv(U.uHalf, h.half);
      gl.uniform4fv(U.uMatA, matA); gl.uniform4fv(U.uMatB, matB);
      gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
      const mid = (b) => [0, 1, 2].map((d) => (b[0][d] + b[1][d]) / 2), rad = (b) => 0.5 * Math.hypot(b[1][0] - b[0][0], b[1][1] - b[0][1], b[1][2] - b[0][2]);
      model = { cA: mid(h.bbox), cE: mid(h.ebox), rA: rad(h.bbox), rE: rad(h.ebox) };
      count = h.indices; ready = true;
      sec.classList.add('is-ready'); say('');
      resize(); update(true);
    } catch (err) { console.warn('engine: load', err); fail(); }
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.75 : 2);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr)), h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  }

  const ease = (t) => t * t * (3 - 2 * t);
  const clamp01 = (x) => Math.min(1, Math.max(0, x));
  // Scrollfortschritt -> Explosion: zusammengebaut, auseinander, halten, wieder zusammen
  const explode = (p) => (p < 0.08 ? 0 : p < 0.60 ? (p - 0.08) / 0.52 : p < 0.74 ? 1 : p < 0.96 ? 1 - (p - 0.74) / 0.22 : 0);

  function draw(p) {
    if (!ready) return;
    resize();
    const w = canvas.width, h = canvas.height, aspect = w / h, wide = canvas.clientWidth >= 900 && !reduce;
    const P = explode(p), eg = ease(Math.min(1, P * LEAD));
    const tall = TALL && !wide && aspect < 1;                          // Hochformat: Achse senkrecht, Vorderseite oben
    const up = tall ? [0, -1, 0] : [0, 0, 1], a = tall ? [0, 0, -1] : [0, -1, 0], b = [1, 0, 0];
    const yaw = tall ? TALL[0] + TALL[1] * eg + 0.18 * (p - 0.5) : YAW[0] + YAW[1] * eg + YAW[2] * (p - 0.5);
    const pitch = tall ? TALL[2] : PITCH[0] + PITCH[1] * eg;
    const c = [0, 1, 2].map((d) => model.cA[d] + (model.cE[d] - model.cA[d]) * eg * K);
    const f0 = tall ? TALL[4] : FIT[0], f1 = tall ? TALL[3] : FIT[1], R = model.rA * f0 + (model.rE * f1 - model.rA * f0) * eg * K;
    const fov = 0.44; const fit = Math.min(1, aspect * (wide ? 0.62 : 0.98));
    const dist = R / Math.sin(fov / 2) / fit;
    const cy = Math.cos(yaw) * Math.cos(pitch), sy = Math.sin(yaw) * Math.cos(pitch), sp = Math.sin(pitch);
    const eye = [0, 1, 2].map((d) => c[d] + dist * (cy * a[d] + sy * b[d] + sp * up[d]));
    const vp = mul(perspective(fov, aspect, dist * 0.08, dist * 4), lookAt(eye, c, up));
    gl.viewport(0, 0, w, h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(U.uVP, false, vp);
    gl.uniformMatrix3fv(U.uRot, false, [b[0], -a[0], up[0], b[1], -a[1], up[1], b[2], -a[2], up[2]]);   // Lichtstudio dreht mit der Kamera mit
    gl.uniform3fv(U.uCam, eye);
    gl.uniform1f(U.uP, P); gl.uniform1f(U.uK, K);
    gl.uniform2f(U.uShift, wide ? 0.34 : 0, wide ? -0.02 : tall ? 0.27 : 0.20);
    gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0);
  }

  function setStep(p) {
    const at = p < 0.14 ? 0 : p < 0.50 ? 1 : p < 0.76 ? 2 : 3;
    steps.forEach((s, i) => s.classList.toggle('is-on', i === at));
    if (bar) bar.style.transform = `scaleX(${p.toFixed(4)})`;
  }

  function progress() {
    if (reduce) return 0;
    const r = sec.getBoundingClientRect(); const span = r.height - window.innerHeight;
    return span > 0 ? clamp01(-r.top / span) : 0;
  }

  function frame() {
    raf = 0;
    current += (target - current) * 0.16;                 // leichtes Nachziehen, damit die Bewegung weich bleibt
    if (Math.abs(target - current) < 0.0004) current = target;
    draw(current); setStep(current);
    if (current !== target) raf = requestAnimationFrame(frame);
  }
  function update(now) {
    target = progress();
    const r = sec.getBoundingClientRect();
    if (now !== true && (r.bottom < -60 || r.top > window.innerHeight + 60)) { current = target; return; }   // außerhalb des Bildes nicht zeichnen
    if (now === true) current = target;
    if (!raf) raf = requestAnimationFrame(frame);
  }

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', () => update(true));
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); ready = false; fail(); });

  // Modell erst laden, wenn der Abschnitt in die Nähe kommt
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); load(); } }, { rootMargin: '120% 0px' });
    io.observe(sec);
  } else load();
  setStep(0);
};
document.querySelectorAll('.engine').forEach(setup);

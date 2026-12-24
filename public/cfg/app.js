import * as THREE from './lib/three.module.min.js';
import { GLTFLoader } from './lib/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './lib/libs/meshopt_decoder.module.js';
import { OrbitControls } from './lib/controls/OrbitControls.js';

const $ = i => document.getElementById(i);
// Adresele fișierelor vin din pagină, cu versiune, ca telefonul să nu amestece fișiere vechi cu noi
const FILES = $('cfg').dataset, url = k => new URL(FILES[k], document.baseURI).href;
const { UPGRADES, CULORI, INTERIOR, JANTE, EVACUARE, DIFERENTIAL, APRINDERE, INJECTIE, SCAUNE, BARA_FATA, BARA_SPATE, SPATE, SHAKER, ELERON, TEXT } = await import(url('upgrades'));
const { piese, GOL } = await import(url('piese'));
const S = await import(url('sunet'));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const VARIANTE = { diferential: DIFERENTIAL, aprindere: APRINDERE, injectie: INJECTIE, jante: JANTE, evacuare: EVACUARE, scaune: SCAUNE, barafata: BARA_FATA, baraspate: BARA_SPATE, spate: SPATE, shaker: SHAKER, eleron: ELERON, interior: INTERIOR };
const CU_PIESE = Object.keys(VARIANTE).filter(k => k !== 'interior'); // variantele care schimbă piese, nu doar culoarea
const lang = TEXT[document.documentElement.lang] ? document.documentElement.lang : 'ro'; // limba paginii
const t = k => TEXT[lang][k];

// Starea configuratorului
const st = { on: {}, var: { ...Object.fromEntries(CU_PIESE.map(k => [k, 'baza'])), interior: 'vinil-rosu' }, culoare: 'argintiu', exp: false, raze: false, capota: false, sunet: true, ocupat: false, prez: false };

// Scena
const stage = $('stage');
let ren;
try { ren = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { $('load').textContent = t('eroare'); throw e; }
ren.setPixelRatio(Math.min(devicePixelRatio, 2));
ren.toneMapping = THREE.ACESFilmicToneMapping;
ren.toneMappingExposure = 1.12;
ren.shadowMap.enabled = true;
ren.shadowMap.type = THREE.PCFSoftShadowMap;
stage.prepend(ren.domElement);
const scene = new THREE.Scene();
const pm = new THREE.PMREMGenerator(ren);
function studio() {
  const s = new THREE.Scene(), box = (w, h, x, y, z, i, c = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p;void main(){float h=normalize(p).y;vec3 a=vec3(.115,.098,.082),b=vec3(.55,.52,.51),c=vec3(.24,.23,.23);gl_FragColor=vec4(h<0.?mix(b*.55,a,smoothstep(0.,-.35,h)):mix(b,c,smoothstep(0.,.55,h)),1.);}' })));
  box(12, 3.2, 0, 9, 0, 5.5); box(12, 1.6, 0, 7.5, 5.5, 3.2); box(2.2, 9, -11, 4.5, 3, 4, 0xfff0dd); box(2.2, 9, 11, 4.5, 3, 3.2, 0xe8f0ff); box(9, 2.4, 0, 4.5, 11, 1.6); box(9, 2, 0, 5, -11, 2);
  return s;
}
scene.environment = pm.fromScene(studio(), 0.012).texture;
const cam = new THREE.PerspectiveCamera(30, 1, 0.05, 80);
const ctl = new OrbitControls(cam, ren.domElement);
ren.domElement.style.touchAction = 'pan-y'; // pe telefon: vertical derulează pagina, orizontal rotește mașina
ctl.enableDamping = true; ctl.enablePan = false; ctl.minDistance = 0.55; ctl.maxDistance = 16; ctl.maxPolarAngle = Math.PI * 0.62;
const sun = new THREE.DirectionalLight(0xfff1dd, 1.5);
sun.position.set(3.5, 7, 4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 16 });
scene.add(sun);
const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), new THREE.ShadowMaterial({ opacity: 0.42 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const car = new THREE.Group(); car.rotation.x = -Math.PI / 2; car.scale.setScalar(0.001); scene.add(car);

// Animații
const anims = new Set();
const ease = { io: x => x < .5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2, in: x => x ** 3, out: x => 1 - (1 - x) ** 3 };
let clock = performance.now();
function tween(ms, f, e = ease.io, ch = '') {
  if (calm) ms = Math.min(ms, 60);
  return new Promise(ok => anims.add({ s: performance.now(), ms, f, e, ok, ch }));
}
// Un canal (cameră, raze, capotă, ușă, vopsea) are o singură animație; cea nouă o oprește pe cea veche
function halt(ch) { for (const a of [...anims]) if (a.ch === ch) { anims.delete(a); a.ok(); } }
const wait = ms => tween(ms, () => {});
let dirty = 60, pauza = false;
function loop(now) {
  requestAnimationFrame(loop); clock = now;
  for (const a of [...anims]) { const x = Math.min(1, Math.max(0, (now - a.s) / a.ms)); a.f(a.e(x)); if (x === 1) { anims.delete(a); a.ok(); } dirty = 30; }
  if (ctl.update()) dirty = 10;
  if (dirty-- > 0 && !document.hidden && !pauza) { cull(); ren.render(scene, cam); }
}
function size() {
  const w = stage.clientWidth, h = stage.clientHeight; ren.setSize(w, h, false);
  cam.aspect = w / h; cam.fov = w / h < 1.1 ? 38 : 30; cam.updateProjectionMatrix(); dirty = 30;
}
const ro = new ResizeObserver(size); ro.observe(stage);

// Camera: țintă în metri, azimut 0 = din față
const HOME = { t: [0, 0.78, 0], az: -36, el: 9, d: 8.3 };
function camTo(c, ms = 1100) {
  halt('cam');
  const k = cam.aspect < 1.1 ? 1.25 : 1, a = c.az * Math.PI / 180, e = c.el * Math.PI / 180, T = new THREE.Vector3(...c.t), d = c.d * k;
  const P = new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d).add(T);
  const s0 = new THREE.Spherical().setFromVector3(cam.position.clone().sub(ctl.target)), s1 = new THREE.Spherical().setFromVector3(P.clone().sub(T)), t0 = ctl.target.clone();
  let dt = s1.theta - s0.theta; dt = Math.atan2(Math.sin(dt), Math.cos(dt)); const th = s0.theta;
  return tween(ms, x => { ctl.target.lerpVectors(t0, T, x); const s = new THREE.Spherical(s0.radius + (s1.radius - s0.radius) * x, s0.phi + (s1.phi - s0.phi) * x, th + dt * x); cam.position.setFromSpherical(s).add(ctl.target); }, ease.io, 'cam');
}

// Sunet: vezi sunet.js
let ac;
function audio() { if (!st.sunet) return null; ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; }
// Toate sunetele trec printr-un compresor și puțin ecou de hală
let bus;
function reda(make, v = 1) {
  const a = audio(); if (!a) return;
  if (!bus) { bus = a.createGain(); const c = a.createDynamicsCompressor(), r = a.createConvolver(), w = a.createGain(), L = S.hala(a.sampleRate), ir = a.createBuffer(2, L[0].length, a.sampleRate); L.forEach((x, i) => ir.copyToChannel(x, i)); r.buffer = ir; w.gain.value = .3; c.threshold.value = -14; c.ratio.value = 3; bus.connect(c); bus.connect(r).connect(w).connect(c); c.connect(a.destination); }
  const d = make(), q = a.createBuffer(1, d.length, S.SR), s = a.createBufferSource(), g = a.createGain(); q.copyToChannel(d, 0); s.buffer = q; g.gain.value = 1.1 * v; s.connect(g).connect(bus); s.start();
}
// Mărimea piesei (raza în mm) hotărăște cât de jos sună
const marime = L => { const r = Math.max(30, ...L.map(n => N[n].m.r)); return Math.min(1, Math.max(0, Math.log(r / 60) / Math.log(10))); };
const bang = (v = 1, m = .7) => reda(() => S.asezare(m), v), gun = (dur = .45) => reda(() => S.desfacere(dur), .7);

// Modelul: N[nume] = { o, base, m }; m = { g: grupa, u: "frane:nou", c: centru, r: rază, d: direcția de montaj }
let N = {}, META = {}, MATS = {}, sets = {};
const off = {};            // deplasare din montaj, pe nod
let ex = 0, exLevel = .6;  // cât de explodată e mașina
const GE = { // direcția grupei la explodare, în mm, axele mașinii: x stânga șoferului, y spate, z sus
  caroserie: [0, 0, 1500], fata: [0, -900, 700], spate: [0, 900, 700], plafon: [0, 0, 2300], geam: [0, 0, 2000], usa_st: [1300, 0, 300], usa_dr: [-1300, 0, 300], capota: [0, -500, 2000], portbagaj: [0, 700, 1700],
  interior: [0, 0, 1050], podea: [0, 0, 420], motor: [0, -700, 900], cutie: [0, 0, 120], clima: [0, -250, 1500], fatasus: [0, -500, 0], spatesus: [0, 500, 0], directie: [500, -600, 250], frana: [0, 0, 0], servo: [0, -250, 1250], roata: [0, 0, 0], evacuare: [0, 300, -90], shaker: [0, -540, 2650], cadru: [0, 0, 0], rest: [0, 0, 300]
};
const v = new THREE.Vector3();
function place(n) {
  const b = N[n], o = off[n]; b.o.position.copy(b.base);
  if (ex > 0) b.o.position.addScaledVector(b.ev, ex);
  if (o) b.o.position.add(o);
}
const placeAll = () => { for (const n in N) place(n); };
function calcExplode() {
  const G = {};
  for (const n in N) { const m = N[n].m; (G[m.g] = G[m.g] || []).push(m); }
  for (const g in G) { const s = [0, 0, 0]; let w = 0; for (const m of G[g]) { const k = m.r + 1; w += k; for (let i = 0; i < 3; i++) s[i] += m.c[i] * k; } G[g].c = s.map(x => x / w); }
  for (const n in N) {
    const { m } = N[n], c = G[m.g].c, d = GE[m.g] || GE.rest, k = m.g === 'motor' ? 1.25 : m.g === 'cutie' ? .9 : m.g === 'interior' ? .5 : m.g === 'cadru' ? 0 : .55;
    const e = new THREE.Vector3(...d); v.set(m.c[0] - c[0], m.c[1] - c[1], m.c[2] - c[2]);
    if (['roata', 'frana', 'fatasus', 'spatesus'].includes(m.g)) { e.x += Math.sign(m.c[0]) * (m.g === 'roata' ? 950 : 250) * (Math.abs(m.c[0]) > 120 ? 1 : 0); e.x += Math.max(0, Math.abs(m.c[0]) - 560) * 2.2 * Math.sign(m.c[0]); }
    else e.addScaledVector(v, k);
    N[n].ev = e;
  }
}

// Materiale: numele din model e "grupă|clasă|culoare"
function mat(name) {
  if (MATS[name]) return MATS[name];
  const [g, cl, hex] = name.split('|'), c = new THREE.Color(hex), P = THREE.MeshPhysicalMaterial, S = THREE.MeshStandardMaterial; let m;
  if (cl === 'vopsea') m = new P({ color: c, metalness: .72, roughness: .36, clearcoat: 1, clearcoatRoughness: .04 });
  else if (cl === 'crom') m = new S({ color: 0xf2f3f5, metalness: 1, roughness: .07 });
  else if (cl === 'sticla') m = new P({ color: 0x33403d, metalness: 0, roughness: .02, transparent: true, opacity: .3, depthWrite: false });
  else if (cl === 'lampa') m = new P({ color: c, emissive: c, emissiveIntensity: .12, roughness: .15, clearcoat: 1 });
  else if (cl === 'far') m = new P({ color: 0xffffff, transparent: true, opacity: .35, roughness: .05, depthWrite: false, clearcoat: 1, emissive: 0xffe2ad, emissiveIntensity: 0 });
  else if (cl === 'bec') m = new S({ color: 0xffffff, emissive: 0xffd58a, emissiveIntensity: 1.2, roughness: .4 });
  else if (cl === 'piele') m = new S({ color: c, roughness: .45 });
  else if (cl === 'cauciuc') m = new S({ color: c, roughness: .88 });
  else if (cl === 'mat') m = new S({ color: c, roughness: .75 });
  else if (cl === 'metal') m = new S({ color: c, metalness: .85, roughness: .36 });
  else m = new P({ color: c, metalness: .15, roughness: .42, clearcoat: .5, clearcoatRoughness: .2 });
  m.side = ['vopsea', 'mat', 'piele', 'lac'].includes(cl) ? THREE.DoubleSide : THREE.FrontSide;
  m.userData = { g, cl, op: m.opacity, tr: m.transparent, dw: m.depthWrite };
  return MATS[name] = m;
}
// Shaker: capota are un decupaj permanent, astupat de „capotă_decupaj”, un petic din aceeași tablă, împărțit în cioburi. La montaj cioburile sar.
const CIOB = 8, uTai = { value: 0 }; let gol = false, cioburi = [];
function decupeaza(m, L, rol, k = 0) { // rol: 0 capota, 1 întăritura (se decupează doar cu shaker), 2 ciobul k
  m.onBeforeCompile = s => {
    s.uniforms.uL = { value: L }; s.uniforms.uTai = uTai;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR; uniform mat4 uL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = (uL * vec4(position, 1.)).xyz;');
    const f = x => x.toFixed(1), taie = rol === 0 ? 'if (g) discard;' : rol === 1 ? 'if (g && uTai > .5) discard;' : `vec2 q = vR.xy - vec2(0., ${f(GOL.y)}); float r = length(q), a = atan(q.y, q.x) + .16 * sin(r * .055) + .06 * sin(r * .17); if (!g || mod(floor((a + 3.14159265) / 6.2831853 * ${f(CIOB)}), ${f(CIOB)}) != ${f(k)}) discard;`;
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vR; uniform float uTai;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n{ vec2 d = abs(vR.xy - vec2(0., ${f(GOL.y)})) - vec2(${f(GOL.a - GOL.r)}, ${f(GOL.b - GOL.r)}); bool g = length(max(d, 0.)) + min(max(d.x, d.y), 0.) < ${f(GOL.r)}; ${taie} }`);
  };
  m.customProgramCacheKey = () => 'gol' + rol + '-' + k; return m;
}
function pregatesteCapota(root) {
  const ri = root.matrixWorld.clone().invert(), G = new THREE.Group(); G.name = 'capota_decupaj'; const src = [];
  const clona = (m, id) => { if (!MATS[id]) { MATS[id] = m.clone(); MATS[id].userData = { ...m.userData }; } return MATS[id]; };
  for (const [n, rol] of [['capota', 0], ['capota_rama', 1]]) root.getObjectByName(n).traverse(o => { if (!o.isMesh) return; const L = ri.clone().multiply(o.matrixWorld), m0 = o.material; if (!rol) src.push([o.geometry, m0, L]); o.material = decupeaza(clona(m0, 'gol:' + n + ':' + o.id), L, rol); });
  cioburi = Array.from({ length: CIOB }, (_, k) => {
    const a = -Math.PI + (k + .5) * Math.PI * 2 / CIOB, d = new THREE.Vector3(Math.cos(a), Math.sin(a), 0), c = new THREE.Vector3(d.x * 125, GOL.y + d.y * 105, 950), g = new THREE.Group(); g.position.copy(c);
    src.forEach(([geo, m0, L], i) => { const o = new THREE.Mesh(geo, decupeaza(clona(m0, 'gol:ciob:' + k + ':' + i), L, 2, k)); o.matrixAutoUpdate = false; o.matrix.makeTranslation(-c.x, -c.y, -c.z).multiply(L); o.receiveShadow = true; o.frustumCulled = false; g.add(o); });
    G.add(g); return { g, c, d, ax: new THREE.Vector3(-d.y, d.x, .35 * (k % 2 ? 1 : -1)).normalize(), v: .8 + .4 * ((k * 5) % CIOB) / CIOB };
  });
  root.add(G); META.noduri.capota_decupaj = { g: 'capota', c: [0, GOL.y, 950], r: 260, t: 'Peticul din capotă', u: ['shaker:baza'], d: [0, 0, 1] };
}
// k = 0 petic întreg … 1 cioburile au zburat
function ciob(k) { for (const { g, c, d, ax, v: q } of cioburi) { g.position.copy(c).addScaledVector(d, 460 * k * q); g.position.z += 620 * k * q - 260 * k * k; g.quaternion.setFromAxisAngle(ax, 3.4 * k * q); g.scale.setScalar(Math.max(.001, 1 - Math.max(0, (k - .7) / .3))); } dirty = 30; }
async function shaker(on) {
  const P = partsOf('shaker', 'baza'), B = partsOf('shaker', 'nou'), lin = x => x; gol = true;
  if (on) {
    reda(S.rupere); await tween(620, x => ciob(.045 * x), lin); uTai.value = 1; await tween(720, x => ciob(.045 + .955 * x), ease.out); vis(P, false); ciob(0); await wait(200);
    for (const p of split(B)) { await fly(p, false); await hit(p); await wait(130); }
    const T = B.filter(n => N[n].m.g === 'shaker'); if (!calm) await tween(1300, x => { const a = (1 - x) * Math.min(1, x * 8); for (const n of T) { off[n] = new THREE.Vector3(Math.sin(x * 88) * 6 * a, 0, Math.sin(x * 131) * 2.5 * a); place(n); } }, lin); T.forEach(n => { delete off[n]; place(n); });
  } else {
    gun(); await fly(B, true); vis(P, true); await tween(700, x => ciob(1 - x), ease.in); ciob(0); uTai.value = 0; await hit(P);
  }
  gol = false;
}
const GHOST = new Set(['caroserie', 'fata', 'spate', 'plafon', 'geam', 'usa_st', 'usa_dr', 'capota', 'portbagaj', 'podea', 'interior', 'rest']);
let xr = 0;
let us = 0; // ușa șoferului, transparentă când se arată interiorul
const vz = {}; // carcasele prin care se vede piesa la care se lucrează (câmpul "vezi" din upgrades.js), pe upgrade
function ghost(xt) {
  xr = xt;
  for (const k in MATS) { const m = MATS[k], u = m.userData; if (!GHOST.has(u.g) && !u.vezi) continue; const x = u.vezi ? Math.max(...u.vezi.map(i => vz[i] || 0)) : u.g === 'usa_st' ? Math.max(xt, us) : xt; const lo = u.vezi ? .09 : u.g === 'usa_st' && us ? .03 : u.g === 'interior' ? .22 : u.g === 'podea' ? .12 : .1; m.opacity = u.op + (Math.min(u.op, lo) - u.op) * x; const tr = u.tr || x > .01; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.depthWrite = x > .01 ? false : u.dw; }
  for (const n in N) if (GHOST.has(N[n].m.g)) N[n].sh.forEach(o => o.castShadow = Math.max(xt, N[n].m.g === 'usa_st' ? us : 0) < .5);
  dirty = 30;
}
const usaTo = x => { halt('usa'); const a = us; return a === x ? null : tween(500, k => { us = a + (x - a) * k; ghost(xr); }, ease.io, 'usa'); };
const veziTo = id => { halt('vezi'); const a = { ...vz }; if (id && !(id in vz)) vz[id] = a[id] = 0; return Object.keys(vz).every(k => a[k] === +(k === id)) ? null : tween(500, x => { for (const k in vz) vz[k] = a[k] + (+(k === id) - a[k]) * x; ghost(xr); }, ease.io, 'vezi'); };
const razeTo = (x, ms = 500) => { halt('raze'); const a = xr; return a === x ? null : tween(ms, k => ghost(a + (x - a) * k), ease.io, 'raze'); };

// Ce nu se vede din afară nu se desenează: internele la explodare, compartimentul motor la capotă deschisă sau raze X
const INT = /^motor_(arbore|ax_|bucse|biele|bolturi|capace|cuzineti|culbutori|dopuri|excentric|garnitura|lant|p_|pinion|pist|pivoti|placa_opr|pompa_ulei|rotor|s_biela|s_opri|s_palier|s_chiul_jos|s_came|segmenti|semering|sorb|spire|supape|tacheti|talere|tije|element)|^sasiu_(ambreiaj|ax_(i|s)|banda|bloc_sup|convertizor|coroana|grup_conic|planetara|placi|pompa_cutie|solar|stator|suport_sat|tambur_amb|turbina|capac_servo_i|pi_conv|placa_flex|s_flex)/;
let lod = '';
function cull(f) {
  const x = ex > .002, o = x || capk > .01 || xr > .01 || gol, k = x + '|' + o; if (k === lod && !f) return; lod = k;
  for (const n in N) { const g = N[n].m.g; N[n].o.layers.set(0); const on = N[n].int ? x : g === 'motor' || g === 'servo' ? o : true; N[n].lay = on; N[n].o.traverse(q => q.layers.set(on ? 0 : 1)); }
}
let capk = 0;
function setCap(k) { capk = k; const p = META.capota; if (!p || !sets.capotaPiv) return; sets.capotaPiv.rotation.x = p.unghi * Math.PI / 180 * k; dirty = 30; }
const capTo = x => { halt('cap'); const a = capk; return a === x ? null : tween(650, k => setCap(a + (x - a) * k), ease.io, 'cap'); };

function vis(list, on) { list.forEach(n => { if (N[n]) { N[n].o.visible = on; if (on) delete off[n]; place(n); } }); dirty = 30; }
const partsOf = (id, s) => sets[id + ':' + s] || [];
function dirOf(n, k = 1) { const d = N[n].m.d || [0, 0, 1]; const s = d.map((x, i) => i === 0 && N[n].m.sim ? x * Math.sign(N[n].m.c[0] || 1) : x); return new THREE.Vector3(...s).multiplyScalar(700 * k); }

async function fly(list, out) {
  if (!list.length) return;
  const D = list.map(n => dirOf(n)); if (!out) list.forEach(n => { N[n].o.visible = true; });
  await tween(out ? 480 : 620, x => { const k = out ? x : 1 - x; list.forEach((n, i) => { off[n] = D[i].clone().multiplyScalar(k); place(n); }); }, out ? ease.in : ease.in);
  list.forEach(n => { delete off[n]; if (out) N[n].o.visible = false; place(n); });
}
async function hit(list) {
  reda(() => S.montaj(marime(list))); const b = new THREE.Vector3(); list.forEach(n => b.add(v.set(...N[n].m.c))); b.divideScalar(list.length || 1); car.localToWorld(b).project(cam);
  const r = $('bang'); r.classList.remove('on'); void r.offsetWidth; r.style.left = (b.x + 1) / 2 * stage.clientWidth + 'px'; r.style.top = (1 - b.y) / 2 * stage.clientHeight + 'px'; r.classList.add('on');
  if (!calm) await tween(200, x => { car.position.y = Math.sin(x * 20) * .007 * (1 - x); });
  car.position.y = 0;
}
function split(list) { const s = {}; list.forEach(n => { const p = N[n].m.p || 0; (s[p] = s[p] || []).push(n); }); return Object.keys(s).sort((a, b) => a - b).map(k => s[k]); }

function card(u, o) { const c = $('card'); if (!u) { c.classList.remove('on'); stage.classList.remove('aproape'); return; } $('c-t').textContent = o && o.d ? o[lang] : u[lang][0]; $('c-p').textContent = o && o.d ? o.d[lang][0] : u[lang][2]; c.dataset.id = u.id; c.classList.add('on'); stage.classList.add('aproape'); }

async function swap(id, from, to, up) {
  if (id === 'shaker') return shaker(to !== 'baza');
  const a0 = partsOf(id, from), b0 = partsOf(id, to), A = a0.filter(n => !b0.includes(n)), B = b0.filter(n => !a0.includes(n)); // piesele comune rămân pe loc
  const cam1 = (VARIANTE[id] || []).find(o => o.id === to)?.cam1;
  const W = id === 'frane' ? Object.keys(N).filter(n => N[n].m.g === 'roata' && N[n].o.visible) : [];
  if (W.length) { gun(); await wait(200); await wheels(W, 0, 1); }
  if (A.length) { gun(); await wait(260); await fly(A, true); }
  belt(id, up);
  for (const p of split(B)) { if (cam1 && N[p[0]].m.p) { await wait(900); await camTo(cam1); } await fly(p, false); await hit(p); await wait(130); }
  if (cam1) { await wait(1300); await camTo(UPGRADES.find(u => u.id === id).cam); }
  if (W.length) { st.mij = true; await wait(1100); st.mij = false; await wheels(W, 1, 0); reda(() => S.montaj(.9)); }
}
// Roțile ies lateral cât se lucrează la frâne
const wheels = (W, a, b) => tween(620, x => { const k = a + (b - a) * x; W.forEach(n => { off[n] = new THREE.Vector3(Math.sign(N[n].m.c[0]) * 1000 * k, 0, 0); if (!k) delete off[n]; place(n); }); });
// Cureaua se alege singură după servodirecție și climă
function belt(id, on) {
  const d = id === 'directie' ? on : !!st.on.directie, c = id === 'clima' ? on : !!st.on.clima, k = d && c ? 'ambele' : d ? 'servo' : c ? 'clima' : 'niciuna';
  for (const s in sets) if (s.startsWith('curea:')) vis(sets[s], false); vis(partsOf('curea', k), true);
}
async function focus(u, o) {
  if (st.exp) await explode(false);
  if (u.inchis) st.capota = false;
  card(u, o); const c = { ...u.cam };
  await Promise.all([camTo(c), usaTo(u.usi ? 1 : 0), veziTo(u.vezi ? u.id : null), razeTo(u.raze || st.raze ? 1 : 0), capTo(u.capota || st.capota ? 1 : 0)]);
}
let homeT;
function goHome(ms = 4200) { clearTimeout(homeT); homeT = setTimeout(async () => { if (st.ocupat || st.prez) return; card(null); await Promise.all([usaTo(0), veziTo(), razeTo(st.raze ? 1 : 0), capTo(st.capota ? 1 : 0), camTo(HOME, 1300)]); }, calm ? 0 : ms); }
// Pe telefon lista e sub scenă: dacă mașina a ieșit din ecran, pagina urcă la ea înainte de animație
function arata() { const nav = document.getElementById('nav'), h = nav ? nav.offsetHeight : 0, y = stage.getBoundingClientRect().top; if (y < h - 90) scrollTo({ top: scrollY + y - h, behavior: calm ? 'instant' : 'smooth' }); }
async function run(f) { if (st.ocupat) return; arata(); st.ocupat = true; $('cfg').classList.add('ocupat'); clearTimeout(homeT); try { await f(); } finally { st.ocupat = false; $('cfg').classList.remove('ocupat'); draw(); } }

async function upgrade(u, on) {
  if (!!st.on[u.id] === on) return;
  await focus(u);
  if (u.tip === 'piese') await swap(u.id, on ? 'baza' : 'nou', on ? 'nou' : 'baza', on);
  else if (u.id === 'lumini') { reda(S.comutator); led(on); await wait(500); }
  st.on[u.id] = on; draw();
}
async function variant(u, id) {
  if (st.var[u.id] === id) return;
  await focus(u, VARIANTE[u.id].find(o => o.id === id));
  if (u.id === 'interior') { reda(S.comutator); trim(id); await wait(400); }
  else await swap(u.id, st.var[u.id], id, true);
  st.var[u.id] = id; draw();
}
function led(on) { for (const k in MATS) { const m = MATS[k], c = m.userData.cl; if (c === 'bec') { m.emissive.set(on ? 0xdcecff : 0xffd58a); m.emissiveIntensity = on ? 6 : 1.2; } if (c === 'far') { m.emissive.set(on ? 0xd8eaff : 0xffe2ad); m.emissiveIntensity = on ? .75 : 0; } } dirty = 30; }
function trim(id) { const i = INTERIOR.find(x => x.id === id); for (const k in MATS) if (MATS[k].userData.cl === 'piele') { MATS[k].color.set(i.hex); MATS[k].roughness = i.r; } dirty = 30; }
function paint(id) { halt('vopsea'); const c = CULORI.find(x => x.id === id); st.culoare = id; const a = [], to = new THREE.Color(c.hex); for (const k in MATS) if (MATS[k].userData.cl === 'vopsea') a.push([MATS[k], MATS[k].color.clone()]); tween(500, x => a.forEach(([m, c0]) => m.color.lerpColors(c0, to, x)), ease.io, 'vopsea'); draw(); }

async function explode(on) {
  st.exp = on; draw(); const a = ex, b = on ? exLevel : 0;
  if (!on) { gun(.5); }
  card(null);
  await Promise.all([usaTo(0), veziTo(), camTo(on ? { t: [0, 1.0, 0], az: -42, el: 16, d: 14.5 } : HOME, 1500), razeTo(on ? 0 : st.raze ? 1 : 0), capTo(on ? 0 : st.capota ? 1 : 0), tween(1700, x => { ex = a + (b - a) * x; placeAll(); })]);
  if (!on) bang();
}
async function show() {
  st.prez = true; draw(); const ok = () => st.prez;
  await reset(true); await explode(true);
  let gata = 0; // 0,25 rad pe secundă, indiferent de frecvența ecranului
  if (ok() && !calm) await tween(5200, x => { const p = cam.position.clone().sub(ctl.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), .25 * 5.2 * (x - gata)); gata = x; cam.position.copy(p.add(ctl.target)); }, x => x);
  await explode(false);
  for (const u of UPGRADES) {
    if (!ok()) break; if (!avail(u)) continue;
    if (u.tip === 'variante') { for (const o of VARIANTE[u.id].slice(1)) if (ok() && partsOf(u.id, o.id).length) { await variant(u, o.id); await wait(700); } }
    else if (u.id === 'interior') await variant(u, 'piele-coniac'); else await upgrade(u, true);
    await wait(1500);
  }
  card(null); await Promise.all([usaTo(0), veziTo(), razeTo(st.raze ? 1 : 0), capTo(st.capota ? 1 : 0), camTo(HOME, 1500)]); st.prez = false;
}
async function reset(quiet) {
  st.raze = st.capota = false;
  if (st.exp) await explode(false);
  for (const u of UPGRADES) { if (u.tip === 'piese') { vis(partsOf(u.id, 'nou'), false); vis(partsOf(u.id, 'baza'), true); st.on[u.id] = false; } }
  for (const k of CU_PIESE) { VARIANTE[k].forEach(o => vis(partsOf(k, o.id), false)); st.var[k] = 'baza'; vis(partsOf(k, 'baza'), true); }
  belt(); uTai.value = 0; gol = false; ciob(0); st.on.lumini = false; led(false); st.var.interior = 'vinil-rosu'; trim('vinil-rosu'); if (!quiet) bang(.7); card(null); draw();
  await Promise.all([usaTo(0), veziTo(), camTo(HOME), razeTo(0), capTo(0)]);
}
async function all() {
  for (const u of UPGRADES) { if (u.tot && st.var[u.id] === 'baza') { await variant(u, u.tot); await wait(350); continue; } if (!avail(u) || (u.tip !== 'piese' && u.id !== 'lumini') || st.on[u.id]) continue; await upgrade(u, true); await wait(350); }
  card(null); await Promise.all([usaTo(0), veziTo(), camTo(HOME), razeTo(st.raze ? 1 : 0), capTo(st.capota ? 1 : 0)]);
}

// Interfața
const avail = u => u.tip === 'piese' ? partsOf(u.id, 'nou').length > 0 : u.tip === 'variante' ? VARIANTE[u.id].filter(o => o.id === 'baza' || partsOf(u.id, o.id).length).length > 1 : true;
const press = (e, on) => e.setAttribute('aria-pressed', on);
function build() {
  const L = $('list'); L.textContent = '';
  for (const u of UPGRADES) {
    if (!avail(u)) continue; const li = document.createElement('li'), many = VARIANTE[u.id], x = u[lang];
    const b = document.createElement(many ? 'div' : 'button'); b.className = 'up';
    const s = document.createElement('span'), h = document.createElement('strong'), d = document.createElement('small'); h.textContent = x[0]; d.textContent = x[1]; s.append(h, d); b.append(s);
    if (!many) { const w = document.createElement('span'); w.className = 'sw'; b.append(w); b.dataset.up = u.id; b.onclick = () => run(async () => { await upgrade(u, !st.on[u.id]); goHome(); }); }
    li.append(b);
    if (many) { const o = document.createElement('div'); o.className = 'opt'; o.setAttribute('role', 'group'); o.setAttribute('aria-label', x[0]); for (const q of many) { if (u.tip === 'variante' && q.id !== 'baza' && !partsOf(u.id, q.id).length) continue; const c = document.createElement('button'); if (q.hex) { c.className = 'c'; const i = document.createElement('i'); i.style.background = q.hex; c.append(i); } c.append(q[lang]); c.dataset.var = u.id + ':' + q.id; c.onclick = () => run(async () => { await variant(u, q.id); goHome(q.d ? 9000 : 4200); }); o.append(c); } if (o.childElementCount === 3) o.classList.add('trei'); li.append(o); if (many[0].d) { const w = document.createElement('div'); w.className = 'why'; w.dataset.why = u.id; w.setAttribute('aria-live', 'polite'); li.append(w); } }
    L.append(li);
  }
  const p = $('paint'); p.textContent = '';
  for (const c of CULORI) { const b = document.createElement('button'), i = document.createElement('i'); b.className = 'c'; i.style.background = c.hex; b.append(i, c[lang]); b.dataset.col = c.id; b.onclick = () => { arata(); paint(c.id); }; p.append(b); }
}
// Explicația variantei alese, sub butoane: ce face, ce câștigi, ce trebuie știut
function explica(w, id) {
  if (w.dataset.id === id) return; w.dataset.id = id; const [ce, plus, minus] = VARIANTE[w.dataset.why].find(o => o.id === id).d[lang]; w.textContent = '';
  for (const [k, x] of [['', ce], ['castigi', plus], ['stiut', minus]]) if (x) { const p = document.createElement('p'); if (k) { const b = document.createElement('b'); b.textContent = t(k); p.append(b, ' '); } p.append(x); w.append(p); }
}
function draw() {
  for (const k of ['titlu', 'sub', 'upg', 'culoare', 'nota', 'desf', 'incarc']) { const e = $('t-' + k); if (e) e.textContent = t(k); }
  const scrie = (i, x) => { $(i).querySelector('span').textContent = x; }; // eticheta de lângă simbol
  scrie('b-exp', st.exp ? t('aduna') : t('exploda')); scrie('b-raze', t('raze')); scrie('b-cap', t('capota')); scrie('b-sun', t('sunet')); scrie('prez', st.prez ? t('stop') : t('prez')); $('prez').classList.toggle('merge', st.prez); $('b-tot').textContent = t('tot'); $('b-reset').textContent = t('reset');
  press($('b-exp'), st.exp); press($('b-raze'), st.raze); press($('b-cap'), st.capota); press($('b-sun'), st.sunet); $('l-desf').hidden = !st.exp;
  document.querySelectorAll('[data-up]').forEach(b => { press(b, !!st.on[b.dataset.up]); });
  document.querySelectorAll('[data-var]').forEach(b => { const [a, c] = b.dataset.var.split(':'); press(b, st.var[a] === c); }); document.querySelectorAll('[data-col]').forEach(b => press(b, b.dataset.col === st.culoare));
  document.querySelectorAll('[data-why]').forEach(w => explica(w, st.var[w.dataset.why]));
  const A = UPGRADES.filter(avail), n = A.filter(u => st.on[u.id] || (st.var[u.id] && st.var[u.id] !== VARIANTE[u.id][0].id)).length; $('cnt').textContent = `${n} ${t('gata')} ${A.length}`;
}
$('b-exp').onclick = () => run(() => explode(!st.exp));
$('desf').oninput = e => { exLevel = e.target.value / 100; if (st.exp && !st.ocupat) { ex = exLevel; placeAll(); dirty = 30; } };
$('b-raze').onclick = () => { if (st.ocupat) return; st.raze = !st.raze; razeTo(st.raze ? 1 : 0); draw(); };
$('b-cap').onclick = () => { if (st.exp || st.ocupat) return; st.capota = !st.capota; capTo(st.capota ? 1 : 0); draw(); };
$('b-sun').onclick = () => { st.sunet = !st.sunet; if (st.sunet) reda(S.comutator); draw(); };
$('prez').onclick = () => { if (st.prez) { st.prez = false; draw(); } else run(show); };
$('b-tot').onclick = () => run(all); $('b-reset').onclick = () => run(() => reset());
ctl.addEventListener('start', () => { dirty = 60; clearTimeout(homeT); });

// Încărcare, cu progres real
async function get(u) {
  const r = await fetch(u); if (!r.ok) throw Error(u + ' ' + r.status); const total = META.octeti || +r.headers.get('content-length') || 0, rd = r.body.getReader(), ch = []; let n = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; ch.push(value); n += value.length; if (total) { const p = Math.min(99, Math.round(n / total * 100)); $('bar').style.width = p + '%'; $('pct').textContent = p + '%'; } }
  const o = new Uint8Array(n); let k = 0; for (const c of ch) { o.set(c, k); k += c.length; } return o.buffer;
}
// Modelul GLB vine ca text, ca să treacă prin orice server
function unpack(buf) {
  const parts = JSON.parse(new TextDecoder().decode(buf)).glb.map(atob), o = new Uint8Array(parts.reduce((s, p) => s + p.length, 0)); let k = 0;
  for (const p of parts) for (let i = 0; i < p.length; i++) o[k++] = p.charCodeAt(i);
  return o.buffer;
}
const safe = n => THREE.PropertyBinding.sanitizeNodeName(n);
async function start() {
  draw(); size(); { const a = HOME.az * Math.PI / 180; cam.position.set(Math.sin(a) * 9, 2.4, Math.cos(a) * 9); ctl.target.set(...HOME.t); }
  META = await (await fetch(url('model'))).json();
  const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); await MeshoptDecoder.ready;
  const g = await L.parseAsync(unpack(await get(url('masina'))), ''); const root = g.scene; car.add(root);
  root.updateMatrixWorld(true);
  const inalt = n => { // înălțimea unei table din model la (x, y), în mm
    const T = [], ri = root.matrixWorld.clone().invert(); root.getObjectByName(n).traverse(o => { if (!o.isMesh) return; const M = ri.clone().multiply(o.matrixWorld), p = o.geometry.attributes.position, ix = o.geometry.index, P = Array.from({ length: p.count }, (_, i) => new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(M)); for (let i = 0; i < ix.count; i += 3) T.push([0, 1, 2].map(k => P[ix.getX(i + k)])); });
    const r = new THREE.Ray(new THREE.Vector3(0, 0, 3000), new THREE.Vector3(0, 0, -1)), h = new THREE.Vector3(); return (x, y) => { r.origin.set(x, y, 3000); let z = -1; for (const [a, b, c] of T) if (r.intersectTriangle(a, b, c, false, h)) z = Math.max(z, h.z); return z > 0 ? z : 940; };
  };
  for (const x of piese(inalt('capota'), inalt('portbagaj'))) { root.add(x.o); META.noduri[x.o.name] = x.m; }
  for (const u of UPGRADES) for (const s in u.seturi || {}) for (const n of u.seturi[s]) { const m = META.noduri[n]; if (m) { (m.u = m.u || []).push(u.id + ':' + s); m.d = m.d || u.dir || [0, 0, 1]; if (u.dir) m.sim = true; } } root.updateMatrixWorld(true);
  root.traverse(o => { if (o.isMesh) { const d = o.material.userData.n || o.material.name; o.material = mat(d); const s = !['sticla', 'far'].includes(o.material.userData.cl); o.castShadow = s; o.receiveShadow = true; } });
  pregatesteCapota(root);
  for (const n in META.noduri) { const o = root.getObjectByName(safe(n)); if (!o) continue; const sh = [], big = META.noduri[n].r > 110; o.traverse(x => { if (x.isMesh && x.castShadow) { if (big) sh.push(x); else x.castShadow = false; } }); N[n] = { o, base: o.position.clone(), m: META.noduri[n], sh, ev: new THREE.Vector3(), int: INT.test(n) }; for (const u of (META.noduri[n].u || [])) (sets[u] = sets[u] || []).push(n); }
  for (const u of UPGRADES) for (const n of u.vezi || []) N[n]?.o.traverse(o => { if (!o.isMesh) return; const k = 'vezi:' + u.id + ':' + o.material.uuid; if (!MATS[k]) { const m = MATS[k] = o.material.clone(); m.userData = { ...o.material.userData, vezi: [...(o.material.userData.vezi || []), u.id] }; } o.material = MATS[k]; });
  if (META.capota) { const p = new THREE.Group(); p.position.set(...META.capota.pivot); root.add(p); sets.capotaPiv = p; for (const n in N) if (N[n].m.g === 'capota') { N[n].base.sub(p.position); p.add(N[n].o); } }
  calcExplode(); for (const n of ['capota_decupaj', 'shaker_rama']) N[n].ev.copy(N.capota.ev); for (const k of [false, true]) for (const s in sets) if (Array.isArray(sets[s]) && s.endsWith(':baza') === k) vis(sets[s], k); belt(); placeAll(); for (const k in MATS) if (MATS[k].userData.cl === 'vopsea') MATS[k].color.set(CULORI[0].hex); trim(st.var.interior); led(false); build(); draw();
  $('load').remove(); requestAnimationFrame(loop); camTo(HOME, 1400);
  if (['localhost', '127.0.0.1'].includes(location.hostname)) window.saba = { // doar pentru teste locale
   ciob, uTai, set gol(x) { gol = x; }, reda, S,
   anims, META, MATS, off, HOME, paint, run, get ex() { return ex; }, get capk() { return capk; }, get xr() { return xr; }, st, N, sets, upgrade, variant, explode, reset, show, razeTo, ghost, setCap, UPGRADES, cam, ctl, ren, scene, camTo, jump() { for (const a of [...anims]) { a.f(1); anims.delete(a); a.ok(); } }, pauza(x) { pauza = x; }, shot() { ctl.update(); cull(); ren.render(scene, cam); } };
}
start().catch(e => { console.error(e); const l = $('load'); if (l) l.textContent = t('eroare'); });

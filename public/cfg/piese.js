// Piese construite din cod pentru upgrade-urile care nu există în masina.json: diferențial, aprindere, injecție.
// Cotele sunt în milimetri, în axele mașinii: x stânga șoferului, y spate, z sus. Forme explicative, nu relevee ale unor piese reale.
import * as THREE from './lib/three.module.min.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), UP = V(0, 0, 1);
const M = { otel: 'metal|#b9bec4', inchis: 'metal|#6e7175', negru: 'lac|#1b1c1f', alu: 'metal|#dadcdf', alama: 'metal|#c9a25a', ferodou: 'mat|#8a5a34', arc: 'metal|#d9a441', rosu: 'mat|#b3392b', galben: 'mat|#e0b030', bachelita: 'mat|#5b3a26', cablu: 'cauciuc|#a83227', cabluN: 'cauciuc|#202124', cupru: 'metal|#b8693a' };

// Fiecare funcție întoarce o geometrie cu axa pe +Z, apoi se așază cu pune()
const inel = (r0, r1, z0, z1, n = 48) => { const g = new THREE.LatheGeometry([[r0, z0], [r1, z0], [r1, z1], [r0, z1], [r0, z0]].map(p => new THREE.Vector2(Math.max(p[0], .001), p[1])), n).toNonIndexed(); g.rotateX(Math.PI / 2); g.computeVertexNormals(); return neted(g); };
const cil = (r, z0, z1, n = 28) => { const g = new THREE.CylinderGeometry(r, r, z1 - z0, n); g.rotateX(Math.PI / 2); g.translate(0, 0, (z0 + z1) / 2); return g; };
const cutie = (x, y, z, cx = 0, cy = 0, cz = 0) => new THREE.BoxGeometry(x, y, z).translate(cx, cy, cz);
// Normale rotunjite pe suprafețele curbe, muchii clare la colțuri
function neted(g, cre = .8) {
  const p = g.attributes.position, n = g.attributes.normal, H = new Map(), key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(x => Math.round(x * 50)).join();
  for (let i = 0; i < p.count; i++) { const k = key(i); if (!H.has(k)) H.set(k, []); H.get(k).push(i); }
  const o = new Float32Array(n.count * 3), a = V(), b = V(), s = V();
  for (const L of H.values()) for (const i of L) { a.fromBufferAttribute(n, i); s.set(0, 0, 0); for (const j of L) { b.fromBufferAttribute(n, j); if (a.dot(b) > cre) s.add(b); } s.normalize().toArray(o, i * 3); }
  g.setAttribute('normal', new THREE.BufferAttribute(o, 3)); return g;
}
// Roată dințată sau disc canelat; con < 1 o îngustează spre z1 (dinți conici)
function dinti(N, rad, varf, gaura, z0, z1, con = 1, lat = .45) {
  const s = new THREE.Shape(), p = Math.PI * 2 / N; for (let k = 0; k < N; k++) for (const [f, r] of [[0, rad], [.5 - lat / 2 - .08, rad], [.5 - lat / 2 + .04, varf], [.5 + lat / 2 - .04, varf], [.5 + lat / 2 + .08, rad]]) { const a = (k + f) * p; s[k || f ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); }
  if (gaura) { const h = new THREE.Path(); h.absarc(0, 0, gaura, 0, Math.PI * 2, true); s.holes.push(h); }
  const g = new THREE.ExtrudeGeometry(s, { depth: z1 - z0, bevelEnabled: false, curveSegments: 20 }), q = g.attributes.position;
  if (con !== 1) { for (let i = 0; i < q.count; i++) { const k = 1 + (con - 1) * q.getZ(i) / (z1 - z0); q.setXY(i, q.getX(i) * k, q.getY(i) * k); } g.computeVertexNormals(); }
  return g.translate(0, 0, z0);
}
const teava = (pts, r, n = 40, m = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => V(...p))), n, r, m);
const arc = (R, r, z0, z1, t) => { const p = []; for (let i = 0; i <= t * 12; i++) { const a = i / 12 * Math.PI * 2; p.push([R * Math.cos(a), R * Math.sin(a), z0 + (z1 - z0) * i / (t * 12)]); } return teava(p, r, t * 14, 6); };
// Orientează axa +Z a geometriei pe direcția dată, rotește în jurul ei, apoi mută
const pune = (g, dir, poz = [0, 0, 0], rot = 0) => { if (rot) g.rotateZ(rot); return g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, V(...dir).normalize())).translate(...poz); };

// Decupajul din capotă pentru shaker (dreptunghi rotunjit, în mm): centru y, jumătăți, raza colțului. Îl folosește și app.js
export const GOL = { y: -958, a: 206, b: 160, r: 58 };
// Conturul decupajului micșorat cu d, ca listă de puncte [x, y]
const contur = (d, n = 16) => { const P = [], r = Math.max(6, GOL.r - d), a = GOL.a - d - r, b = GOL.b - d - r; for (const [sx, sy, q] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) for (let i = 0; i <= n; i++) { const w = (q + i / n) * Math.PI / 2; P.push([sx * a + r * Math.cos(w), GOL.y + sy * b + r * Math.sin(w)]); } return P; };

// zc(x, y) = înălțimea capotei, zp(x, y) = înălțimea portbagajului, măsurate pe model
export function piese(zc, zp) {
  const out = [];
  // nod(nume, grupă, seturi, text, [[material, geometrie], …], fază)
  const nod = (nume, g, u, t, L, p = 0) => {
    const o = new THREE.Group(); o.name = nume; const b = new THREE.Box3();
    for (const [m, geo] of L) { const me = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ name: g + '|' + m })); geo.computeBoundingBox(); b.union(geo.boundingBox); o.add(me); }
    const c = b.getCenter(V()), r = b.getSize(V()).length() / 2; out.push({ o, m: { g, c: c.toArray().map(Math.round), r: Math.round(r), u, d: [0, 0, 1], p, t } });
  };

  // ── Diferențial: axa roților x, centrul în (0, 1400, 330) ──
  const C = [0, 1400, 330], X = [1, 0, 0], la = (x, y, z) => [C[0] + x, C[1] + y, C[2] + z], D = 'diferential:';
  const coroana = () => [[M.inchis, pune(inel(64, 97, 38, 60, 72), X, C)], [M.otel, pune(dinti(39, 88, 97, 66, 31, 39, 1, .5), X, C)],
    ...Array.from({ length: 8 }, (_, k) => [M.otel, pune(cil(5.5, 60, 74, 6), X, la(0, 76 * Math.cos(k * Math.PI / 4 + .2), 76 * Math.sin(k * Math.PI / 4 + .2)))])];
  const flansa = () => [[M.inchis, pune(inel(30, 90, 60, 67, 64), X, C)], [M.inchis, pune(inel(17, 30, 60, 86), X, C)], [M.inchis, pune(inel(17, 56, -64, -57), X, C)], [M.inchis, pune(inel(17, 30, -86, -64), X, C)], [M.otel, pune(inel(30, 41, 70, 84), X, C)], [M.otel, pune(inel(30, 41, -84, -70), X, C)]];
  // Casetă cu două ferestre: se vede înăuntru
  const caseta = () => { const L = flansa(); for (const a of [90, 270]) { const s = new THREE.Shape(), r = Math.PI / 180, a0 = (a - 27) * r, a1 = (a + 27) * r; s.absarc(0, 0, 57, a0, a1, false); s.absarc(0, 0, 50, a1, a0, true); L.push([M.inchis, pune(new THREE.ExtrudeGeometry(s, { depth: 118, bevelEnabled: false, curveSegments: 14 }).translate(0, 0, -58), X, C)]); } return L; };
  const ax = () => [1, -1].map(s => [M.otel, pune(dinti(20, 14.5, 16, 0, 22, 92), [s, 0, 0], C)]);
  const planetare = () => { const L = []; for (const s of [1, -1]) L.push([M.otel, pune(dinti(16, 30, 36, 14, -20, -11, .6), [-s, 0, 0], C)], [M.otel, pune(inel(14, 31, 20, 29), [s, 0, 0], C)]); return L; };
  const sateliti = () => { const L = [[M.otel, pune(cil(7, -54, 54), [0, 0, 1], C)]]; for (const s of [1, -1]) L.push([M.alama, pune(dinti(10, 17, 22.5, 7, -34, -19, .58), [0, 0, -s], C)], [M.alama, pune(inel(7, 17, 34, 45), [0, 0, s], C)]); return L; };
  nod('dif_pinion', 'spatesus', [], 'Pinion de atac', [[M.otel, pune(dinti(13, 23, 29, 0, 0, 34, 1.12), [0, 1, 0], [0, 1303, 306])], [M.otel, pune(cil(17, 0, 160), [0, 1, 0], [0, 1145, 306])], [M.inchis, pune(inel(17, 34, 0, 18), [0, 1, 0], [0, 1280, 306])], [M.inchis, pune(inel(17, 32, 0, 18), [0, 1, 0], [0, 1190, 306])]]);
  nod('dif_deschis', 'spatesus', [D + 'baza'], 'Diferențial deschis: planetare și sateliți', [...coroana(), ...caseta(), ...ax(), ...planetare(), ...sateliti()]);
  const discuri = []; for (const s of [1, -1]) for (let k = 0; k < 7; k++) discuri.push([k % 2 ? M.ferodou : M.otel, pune(k % 2 ? inel(16, 45, 0, 2.6, 56) : dinti(8, 44, 49.5, 17, 0, 2.6, 1, .5), [s, 0, 0], la(s * (30 + k * 3.7), 0, 0))]);
  const arcuri = [1, -1].map(s => [M.arc, pune(arc(6, 1.7, -11, 11, 4), X, la(0, s * 17, 0))]);
  nod('dif_lsd', 'spatesus', [D + 'lsd'], 'Autoblocant cu discuri de fricțiune', [...coroana(), ...caseta(), ...ax(), ...planetare(), ...sateliti(), ...discuri, ...arcuri]);
  const gheare = []; for (let k = 0; k < 12; k++) for (const s of [1, -1]) { const a = k * Math.PI / 6; gheare.push([M.otel, cutie(9, 9, 7).translate(s * 10, 38, 0).rotateX(a).translate(...C)], [M.alama, cutie(9, 9, 7).translate(s * 14, 38, 0).rotateX(a + Math.PI / 12).translate(...C)]); }
  nod('dif_blocant', 'spatesus', [D + 'blocant'], 'Blocant automat cu gheare', [...coroana(), ...caseta(), ...ax(), [M.otel, pune(inel(20, 46, -6, 6), X, C)], [M.otel, pune(cil(7, -54, 54), [0, 0, 1], C)], ...[1, -1].flatMap(s => [[M.alama, pune(inel(17, 45, 18, 30), [s, 0, 0], C)], [M.arc, pune(arc(30, 2.4, 31, 55, 3), [s, 0, 0], C)], [M.otel, pune(inel(16, 23, 30, 56), [s, 0, 0], C)]]), ...gheare]);

  // ── Aprindere: h = înălțimea pe axa delcoului, 0 lângă buza cupei ──
  const O = [-24.7, -1108, 802.3], A = [-.2151, 0, .9766], del = (g, rot = 0) => pune(g, A, O, rot), P = 'aprindere:';
  const placa = () => [M.otel, del(inel(10, 46.5, -24, -22))];
  nod('apr_platina', 'motor', [P + 'baza'], 'Platină, camă și condensator', [placa(),
    [M.otel, del(dinti(8, 9.5, 11.5, 6, -22, -5, 1, .35))],
    [M.bachelita, del(cutie(30, 6, 7, 2, 17, -15).rotateZ(.15))], [M.cupru, del(cutie(30, 1.4, 6, 2, 21, -15).rotateZ(.15))], [M.otel, del(cutie(14, 14, 3, 26, 20, -20))], [M.otel, del(cutie(3, 11, 9, 24, 19, -15))],
    [M.alama, del(cil(3.2, 0, 4, 16).rotateY(Math.PI / 2).translate(18, 21, -14))], [M.alama, del(cil(3.6, -22, -8, 14).translate(-16, 15, 0))],
    [M.otel, del(cil(8, -14, 14, 24).rotateX(Math.PI / 2).translate(-30, -14, -13))], [M.otel, del(cutie(4, 18, 1.6, -30, -14, -21))], [M.cabluN, del(teava([[-30, 2, -13], [-24, 14, -12], [-8, 28, -12], [16, 28, -13], [24, 22, -13]], 1.5))]]);
  const mag = []; for (let k = 0; k < 8; k++) mag.push([M.otel, del(cutie(3, 5, 10, 17.2, 0, -12), k * Math.PI / 4)]);
  nod('apr_magnetic', 'motor', [P + 'magnetic'], 'Inel cu magneți și senzor', [placa(), [M.negru, del(inel(9, 17, -20, -5))], ...mag,
    [M.rosu, del((() => { const s = new THREE.Shape(); s.absarc(0, 0, 45, -.75, .95, false); s.absarc(0, 0, 21.5, .95, -.75, true); return new THREE.ExtrudeGeometry(s, { depth: 15, bevelEnabled: false, curveSegments: 20 }).translate(0, 0, -21.5); })())],
    [M.otel, del(cil(3.4, -7, -4, 14).translate(33, 18, 0))], [M.otel, del(cil(3.4, -7, -4, 14).translate(35, -14, 0))],
    [M.cablu, del(teava([[30, 30, -14], [10, 40, -14], [-20, 38, -15], [-40, 20, -16]], 1.8))], [M.cabluN, del(teava([[27, 33, -10], [8, 43, -10], [-22, 41, -11], [-42, 18, -14]], 1.8))]]);
  // Bobina cu miez în E, pe locul celei clasice; modulul stă pe cupa delcoului
  const B = [-88, -1006, 786], mo = [-.707, .707];
  nod('apr_electronic', 'motor', [P + 'electronic'], 'Rotor cu opt dinți, captator, modul și bobină de energie mare', [placa(), [M.otel, del(dinti(8, 15, 27, 8, -13, -6, 1, .16))],
    [M.negru, del(cutie(16, 26, 14, 39, 0, -14))], [M.otel, del(cutie(4, 7, 9, 29.5, 0, -10))], [M.cupru, del(cil(7, -8, 8, 20).rotateX(Math.PI / 2).translate(37, 0, -5))],
    ...[-1, 0, 1, 2, 3].map(k => [M.alu, del(cutie(12, 2.4, 26, 63, (k - 1) * 7.5, -16), Math.atan2(mo[1], mo[0]))]), [M.alu, del(cutie(8, 44, 32, 55, 0, -16), Math.atan2(mo[1], mo[0]))],
    [M.cablu, teava([[-72, -1062, 790], [-84, -1056, 800], [-92, -1050, 800], [-90, -1040, 792]], 2.4)], [M.cabluN, teava([[-66, -1060, 786], [-78, -1050, 798], [-86, -1046, 796], [-82, -1038, 790]], 2.4)],
    [M.inchis, cutie(20, 92, 72, ...B)], [M.negru, cutie(58, 56, 52, ...B)], [M.rosu, cutie(59, 40, 10, B[0], B[1], B[2] + 10)], [M.negru, pune(cil(11, 0, 26), [0, 0, 1], [B[0], B[1], B[2] + 26])], [M.alama, pune(cil(4, 0, 6, 14), [0, 0, 1], [B[0], B[1], B[2] + 52])]]);

  // ── Injecție monopunct: aceeași flanșă ca la carburator, centrul în (0, -862) ──
  const J = 'injectie:', cx = 0, cy = -862, L = [];
  const corp = new THREE.Shape(); { const a = 74, b = 74, r = 14; corp.moveTo(-a + r, -b); corp.lineTo(a - r, -b); corp.quadraticCurveTo(a, -b, a, -b + r); corp.lineTo(a, b - r); corp.quadraticCurveTo(a, b, a - r, b); corp.lineTo(-a + r, b); corp.quadraticCurveTo(-a, b, -a, b - r); corp.lineTo(-a, -b + r); corp.quadraticCurveTo(-a, -b, -a + r, -b); }
  const GA = [[-29, -29], [29, -29], [-29, 29], [29, 29]]; for (const [x, y] of GA) { const h = new THREE.Path(); h.absarc(x, y, 22, 0, Math.PI * 2, true); corp.holes.push(h); }
  const placi = (z0, z1, k = 1) => new THREE.ExtrudeGeometry(corp, { depth: z1 - z0, bevelEnabled: false, curveSegments: 18 }).scale(k, k, 1).translate(cx, cy, z0);
  L.push([M.alu, placi(772, 782, 1.08)], [M.negru, placi(782, 836)], [M.alu, inel(58, 64, 836, 858, 64).translate(cx, cy, 0)], [M.negru, inel(56, 72, 834, 838, 64).translate(cx, cy, 0)]);
  for (const [x, y] of GA) L.push([M.alama, cutie(42, 38, 1.4).rotateX(.35).translate(cx + x, cy + y, 800)], [M.alu, pune(cil(7.5, 0, 34, 18), [Math.sign(x) * .8, 0, .6], [cx + x * 1.75, cy + y, 812])], [M.galben, pune(cil(8.5, 14, 22, 18), [Math.sign(x) * .8, 0, .6], [cx + x * 1.75, cy + y, 812])]);
  for (const s of [1, -1]) L.push([M.alu, cutie(15, 128, 15, cx + s * 80, cy, 834)], [M.rosu, pune(cil(7, 0, 12, 6), [0, 1, 0], [cx + s * 80, cy + 64, 834])], [M.otel, pune(cil(2.5, -70, 70, 10), [1, 0, 0], [cx, cy + s * 29, 800])]);
  L.push([M.negru, cutie(12, 34, 30, cx + 80, cy - 26, 802)], [M.negru, cutie(12, 34, 30, cx - 80, cy + 26, 802)], [M.inchis, cutie(74, 12, 40, cx, cy - 80, 808)], [M.alu, cutie(60, 3, 26, cx, cy - 87, 808)],
    [M.cabluN, teava([[30, cy - 86, 800], [52, cy - 98, 806], [92, cy - 84, 812], [112, cy - 30, 812], [104, cy + 60, 790], [70, cy + 130, 752]], 5)], [M.cabluN, teava([[80, cy - 58, 834], [82, cy - 84, 834], [104, cy - 96, 822], [118, cy - 120, 790]], 5)]);
  // Capacul care închide locul pompei mecanice
  L.push([M.alu, pune(inel(0, 15, 92, 98, 32), X, [0, -1149, 556])], [M.alu, cutie(6, 30, 84, 95, -1145, 556)]);
  nod('inj_corp', 'motor', [J + 'mono'], 'Corp de injecție cu patru injectoare', L);
  // Pompă electrică pe conductă, lângă rezervor
  nod('inj_pompa', 'cadru', [J + 'mono'], 'Pompă electrică de benzină, lângă rezervor', [[M.alu, pune(cil(25, 0, 92, 40), [-1, .62, -.12], [408, 1722, 503])], [M.negru, pune(inel(25, 28, 24, 40), [-1, .62, -.12], [408, 1722, 503])], [M.negru, pune(inel(25, 28, 58, 74), [-1, .62, -.12], [408, 1722, 503])], [M.otel, pune(cil(9, -14, 106, 20), [-1, .62, -.12], [408, 1722, 503])], [M.cablu, teava([[322, 1776, 510], [330, 1786, 540], [380, 1770, 552], [430, 1700, 540]], 3)]], 1);

  // ── Scaune sport în stilul Recaro clasic: construite ca perne, cu s = lungul pernei, u = lateral, w = grosimea ──
  // spătar: pornește din (y 455, z 440), înclinat spre spate; șezut: de la spate spre față, urcă puțin
  const sp = (cx, sg) => (s, u, w) => [cx + sg * u, 462 + .29 * s - .957 * w, 432 + .957 * s + .29 * w], sz = (cx, sg) => (s, u, w) => [cx + sg * u, 452 - .995 * s, 352 + .1 * s + w];
  for (const [n, cx, sg] of [['recaro_st', 394, 1], ['recaro_dr', -394, -1]]) {
    const A = sp(cx, sg), Z = sz(cx, sg), pl = 'piele|#5e1b20', tx = 'mat|#25262a', L = [];
    const W = pe([[0, 205], [.25, 226], [.62, 236], [.85, 196], [1, 150]]);
    L.push([M.negru, perna(A, 0, 545, t => [0, -22, W(t) - 6, 30], 40, 3.4)]);                                  // carcasa din spate
    L.push([pl, perna(A, 4, 540, t => [0, 14, W(t) - 14, 28], 46, 3)]);
    for (const k of [1, -1]) {
      L.push([pl, perna(A, 14, 500, t => [k * (W(t) - 46), 46 + 26 * Math.sin(Math.PI * Math.min(1, t * 1.15)), 40, 34 + 20 * Math.sin(Math.PI * Math.min(1, t * 1.1))], 90, 2.3)]);     // aripile spătarului
      L.push([pl, perna(Z, 20, 520, t => [k * 200, 82 + 18 * Math.sin(Math.PI * t), 44, 40 + 14 * Math.sin(Math.PI * t)], 80, 2.4)]);                                                  // marginile șezutului
      L.push([M.negru, perna(Z, -14, 70, () => [k * 236, 60, 12, 46], 22, 2.6)]);                                 // capacul articulației
      L.push([M.otel, cil(7, 0, 90, 16).applyMatrix4(baza(A(500, k * 52, 6), [0, .29, .957]))]);                    // tijele tetierei
    }
    L.push([M.negru, cil(27, 0, 24, 24).applyMatrix4(baza([cx + 244, 432, 415], [1, 0, 0]))]);                       // rozeta de reglaj
    L.push([M.negru, perna(Z, -10, 512, () => [0, 14, 214, 22], 30, 4)], [pl, perna(Z, 0, 530, t => [0, 50 + 6 * t, 206, 40], 60, 3)]);
    L.push([tx, plisat(A, 60, 415, 148, 40, 9)], [tx, plisat(Z, 78, 430, 150, 92, 9)]);
    L.push([pl, perna(A, 425, 520, () => [0, 34, 118, 20], 40, 2.6)]);                                             // sprijinul umerilor
    L.push([pl, perna(A, 562, 700, () => [0, 14, 128, 42], 46, 2.8)], [tx, plisat(A, 588, 676, 92, 52, 4)]);        // tetiera
    nod(n, 'interior', [], 'Scaun sport cu margini înalte și tetieră', L);
  }
  // ── Suspensie spate. Puntea: axa x prin (y 1400, z 330) ──
  const R = 'spate:', L4 = [R + 'link4', R + 'brat'], rosuM = 'metal|#b3261e', tub = (a, b, r, n = 20) => { const A = V(...a), B = V(...b), l = A.distanceTo(B); return pune(cil(r, 0, l, n), B.clone().sub(A).toArray(), a); };
  const ochi = (p, r0, r1, w, ax = X) => pune(inel(r0, r1, -w / 2, w / 2, 32), ax, p);
  // Placă din poligon în planul (y, z), groasă g, la x
  const placaYZ = (P, x, g) => { const s = new THREE.Shape(P.map(q => new THREE.Vector2(q[0], q[1]))); return new THREE.ExtrudeGeometry(s, { depth: g, bevelEnabled: false }).applyMatrix4(new THREE.Matrix4().set(0, 0, 1, x - g / 2, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1)); };
  // Braț cu capete sferice: țeavă, contrapiulițe, ochiuri și bucșe
  const brat = (a, b, r, ax = X) => { const A = V(...a), B = V(...b), u = B.clone().sub(A).normalize(), la = (P, k) => P.clone().addScaledVector(u, k).toArray();
    return [[rosuM, tub(la(A, 44), la(B, -44), r, 28)], ...[[A, 1], [B, -1]].flatMap(([P, s]) => [[M.otel, tub(la(P, s * 16), la(P, s * 46), 8)], [M.otel, pune(cil(14, 0, 9, 6), u.clone().multiplyScalar(s).toArray(), la(P, s * 34))], [M.otel, ochi(P.toArray(), 9, 20, 18, ax)], [M.negru, ochi(P.toArray(), 5, 10, 26, ax)], [M.otel, pune(cil(5.5, -24, 24, 6), ax, P.toArray())]])]; };
  for (const [n, s] of [['st', 1], ['dr', -1]]) {
    // Arc lamelar sport: cinci foi, una sub alta
    const foi = [], zf = y => 281 + (y - 1400) ** 2 * (y < 1400 ? 4.9e-5 : 9e-5);
    [[794, 2046], [905, 1905], [1010, 1790], [1120, 1680], [1235, 1565]].forEach(([y0, y1], k) => { const P = [], m = 46; for (let i = 0; i < m; i++) { const y = y0 + (y1 - y0) * i / (m - 1), z = zf(y) - k * 7.6, w = 31.5 * (k && (i === 0 || i === m - 1) ? .7 : 1); for (const [a, b] of [[-w, 0], [w, 0], [w, 6.6], [-w, 6.6]]) P.push(s * 560 + a, y, z + b); } foi.push([rosuM, neted(grila(P, m, 4, true).toNonIndexed(), .9)]); });
    for (const [y, z] of [[780, 300], [2060, 320]]) foi.push([rosuM, ochi([s * 560, y, z], 15, 22, 63)]);
    for (const y of [1080, 1720]) foi.push([M.negru, cutie(72, 26, 42, s * 560, y, zf(y) - 6)]);
    nod('sus_lame_' + n, 'spatesus', [R + 'lame'], 'Arc lamelar sport, cinci foi mai tari', foi);
    // Suporturi pe punte: colier, urechi pentru brațul de jos și pentru amortizor
    const u = [[M.negru, ochi([s * 560, 1400, 330], 43, 52, 64)], [M.negru, ochi([s * 488, 1400, 330], 43, 51, 22)]];
    for (const x of [540, 580]) u.push([M.negru, placaYZ([[1352, 345], [1448, 345], [1440, 285], [1392, 240], [1345, 240], [1340, 280]], s * x, 6)]);
    for (const x of [470, 506]) u.push([M.negru, placaYZ([[1360, 350], [1410, 350], [1400, 285], [1362, 216], [1328, 216], [1326, 262]], s * x, 5)]);
    nod('sus_urechi_' + n, 'spatesus', L4, 'Suporturi pe punte pentru braț și amortizor', u);
    nod('sus_jos_' + n, 'spatesus', L4, 'Braț inferior reglabil, în locul arcului lamelar', brat([s * 560, 780, 300], [s * 560, 1366, 262], 16), 1);
    // Amortizor cu arc elicoidal pe el
    const a = V(s * 488, 1345, 238), b = V(s * 408, 1228, 488), dir = b.clone().sub(a), l = dir.length(), D = dir.toArray(), as = g => pune(g, D, a.toArray());
    nod('sus_coil_' + n, 'spatesus', L4, 'Amortizor reglabil cu arc elicoidal pe el', [[rosuM, as(arc(33, 5, 70, l - 34, 7))], [M.alu, as(cil(21, 14, l * .62, 32))], [M.alu, as(inel(20, 38, 58, 66, 48))], [M.otel, as(cil(8, l * .6, l - 14, 20))], [M.alu, as(inel(8, 38, l - 32, l - 24, 48))], [M.otel, ochi(a.toArray(), 6, 15, 24)], [M.otel, ochi(b.toArray(), 6, 15, 24)], [M.otel, pune(cil(6, -26, 26, 6), X, a.toArray())], [M.otel, pune(cil(6, -30, 30, 6), X, b.toArray())]], 2);
  }
  // Patru brațe: cele două de sus sunt în V, prinse de o traversă nouă, și țin puntea pe mijloc
  const tr = [[M.negru, tub([-462, 1120, 478], [462, 1120, 478], 21, 28)]]; for (const s of [1, -1]) { tr.push([M.negru, cutie(8, 84, 74, s * 462, 1120, 474)]); for (const k of [-16, 16]) tr.push([M.negru, placaYZ([[1096, 480], [1144, 480], [1152, 430], [1128, 430]], s * 250 + k, 5)]); for (const k of [-15, 15]) tr.push([M.negru, placaYZ([[1326, 380], [1392, 392], [1378, 470], [1346, 470]], s * 82 + k, 5)]); }
  nod('sus_traversa', 'spatesus', [R + 'link4'], 'Traversă și urechi pentru brațele de sus', tr);
  nod('sus_sus', 'spatesus', [R + 'link4'], 'Brațe superioare în V', [1, -1].flatMap(s => brat([s * 250, 1137, 444], [s * 82, 1358, 456], 14)), 1);
  // Braț de cuplu lângă cardan și bară Panhard în spatele punții
  const bc = [[M.negru, tub([-520, 640, 300], [520, 640, 300], 18, 28)], [M.negru, placaYZ([[1262, 226], [1350, 214], [1392, 250], [1392, 412], [1350, 446], [1262, 432]], 96, 8)]];
  nod('sus_bc_suport', 'spatesus', [R + 'brat'], 'Traversă și placă pentru brațul de cuplu', bc);
  const q0 = [104, 668, 312]; nod('sus_bc', 'spatesus', [R + 'brat'], 'Braț de cuplu, de la punte la mijlocul mașinii', [[rosuM, teava([[104, 1330, 424], [104, 1240, 412], [104, 960, 356], [104, 690, 316]], 13, 60, 16)], [rosuM, tub([104, 1330, 240], [104, 690, 308], 13, 24)], ...[1230, 1110, 990, 880].map(y => [rosuM, tub([104, y, 251 + (1240 - y) * .106], [104, y - 30, 408 - (1240 - y) * .2], 7)]), [M.otel, ochi(q0, 12, 26, 34)], [M.negru, ochi(q0, 5, 13, 40)], [M.negru, cutie(5, 60, 46, 126, 655, 306)], [M.negru, cutie(5, 60, 46, 82, 655, 306)]], 1);
  nod('sus_panhard', 'spatesus', [R + 'brat'], 'Bară Panhard: ține puntea pe mijloc', [...brat([-430, 1492, 398], [452, 1492, 414], 12, [0, 1, 0]), [M.negru, placaYZ([[1384, 372], [1510, 380], [1510, 418], [1384, 392]], -430, 10)], [M.negru, cutie(12, 60, 110, 462, 1492, 448)]], 2);

  // ── Shaker: tava stă pe filtrul de aer, priza trece prin decupajul din capotă ──
  const H = 'shaker:nou', zt = 919, C0 = contur(0), bucla = (d, f) => contur(d).flatMap(([x, y]) => [x, y, f(x, y)]), fas = (...B) => grila(B.flat(), B.length, C0.length, true);
  nod('shaker_rama', 'capota', [H], 'Rama decupajului din capotă', [['lac|#17181a', fas(bucla(-13, (x, y) => zc(x, y) + .6), bucla(-9, (x, y) => zc(x, y) + 3.2), bucla(1, (x, y) => zc(x, y) + 3.2), bucla(3, (x, y) => zc(x, y) - 8))]]);
  const fund = []; { const s = new THREE.Shape(contur(17).map(q => new THREE.Vector2(...q))); fund.push(['mat|#101113', new THREE.ExtrudeGeometry(s, { depth: 4, bevelEnabled: false }).translate(0, 0, zt - 3)]); }
  nod('shaker_tava', 'shaker', [H], 'Tavă și garnitură de cauciuc, pe filtrul de aer', [...fund, ['mat|#1a1b1d', fas(bucla(19, () => zt), bucla(7, (x, y) => zc(x, y) - 6), bucla(9, (x, y) => zc(x, y) + 1.5), bucla(17, (x, y) => zc(x, y) - 3), bucla(26, () => zt))]]);
  const yF = GOL.y - GOL.b + 24, yS = GOL.y + GOL.b - 26, sus = pe([[0, 1040], [.2, 1050], [.6, 1034], [.9, 998], [1, 976]]), lat = pe([[0, 164], [.3, 168], [1, 140]]), pr = [], nr = 40, nm = 41;
  for (let i = 0; i < nr; i++) { const t = Math.min(1, i / (nr - 7)), k = i < nr - 6 ? 1 : Math.cos((i - nr + 7) / 6 * Math.PI / 2 * .999), y = yF + t * (yS - yF - 22) + (1 - k) * 22, w = lat(t) - 20 * (1 - k), h = (sus(t) - zt) * (.55 + .45 * k); for (let j = 0; j < nm; j++) { const q = Math.PI * j / (nm - 1), c = Math.cos(q), n = Math.sin(q); pr.push(w * Math.sign(c) * Math.abs(c) ** .42, y, zt + h * n ** .42); } }
  const fata = new THREE.Shape(), zg = 958; for (let j = 0; j < 61; j++) { const q = Math.PI * j / 60, c = Math.cos(q), x = 164 * Math.sign(c) * Math.abs(c) ** .42, z = zt + (1040 - zt) * Math.sin(q) ** .42; fata[j ? 'lineTo' : 'moveTo'](x, z); }
  for (const s of [1, -1]) { const h = new THREE.Path(), x0 = 9, x1 = 146, z0 = zg, z1 = 1024, r = 13, X1 = x => s * x; h.moveTo(X1(x0 + r), z0); h.lineTo(X1(x1 - r), z0); h.quadraticCurveTo(X1(x1), z0, X1(x1), z0 + r); h.lineTo(X1(x1), z1 - r); h.quadraticCurveTo(X1(x1), z1, X1(x1 - r), z1); h.lineTo(X1(x0 + r), z1); h.quadraticCurveTo(X1(x0), z1, X1(x0), z1 - r); h.lineTo(X1(x0), z0 + r); h.quadraticCurveTo(X1(x0), z0, X1(x0 + r), z0); fata.holes.push(h); }
  const negruS = 'lac|#1c1d20';
  nod('shaker_priza', 'shaker', [H], 'Priză de aer shaker, prinsă de motor', [[negruS, grila(pr, nr, nm, false)], [negruS, new THREE.ExtrudeGeometry(fata, { depth: 12, bevelEnabled: true, bevelSize: 2.5, bevelThickness: 3, bevelSegments: 3, curveSegments: 10 }).rotateX(Math.PI / 2).translate(0, yF + 8, 0)],
    ...[1, -1].map(s => ['mat|#0b0b0c', cutie(140, 3, 78).rotateX(-.5).translate(s * 78, yF + 66, 988)]), ...[1, -1].map(s => ['crom|#dfe2e6', cutie(3, 96, 5).translate(s * 167.5, yF + 120, 1004)])], 1);

  // ── Eleron pe două picioare, ca la Mustangul din 1969–1970 ──
  const prof = []; for (let i = 0; i < 32; i++) { const q = i / 32 * Math.PI * 2, x = .5 - .5 * Math.cos(q), th = 23 * Math.sqrt(Math.max(0, x)) * (1 - x) ** .7 * 2.1 + 3; prof.push([x * 196, (Math.sin(q) >= 0 ? th : -th * .6) + 52 * x ** 1.8]); }
  const aripa = () => { const P = [], n = 44; for (let i = 0; i < n; i++) { const t = i / (n - 1) * 2 - 1, e = Math.max(0, (Math.abs(t) - .8) / .2), k = i === 0 || i === n - 1 ? .02 : Math.sqrt(1 - e * e * .96), x = Math.sign(t) * (Math.abs(t) < .8 ? Math.abs(t) / .8 * 546 : 546 + 34 * Math.sin(e * Math.PI / 2)); for (const [y, z] of prof) P.push(x, 1950 + 30 * (1 - k) + y * (.72 + .28 * k), 962 + 6 * (1 - Math.abs(t) ** 2) + z * k); } return grila(P, n, prof.length, true); };
  const picior = s => { const P = [], n = 9, m = 24; for (let i = 0; i < n; i++) { const k = i / (n - 1); for (let j = 0; j < m; j++) { const q = j / m * Math.PI * 2, c = Math.cos(q), w = Math.sin(q), y = 2034 + 14 * k + (56 - 8 * k) * Math.sign(c) * Math.abs(c) ** .8, z0 = zp(457, Math.min(2075, y)) - (y > 2075 ? (y - 2075) * .33 : 0); P.push(s * 457 + (14 - 3 * Math.sin(Math.PI * k)) * Math.sign(w) * Math.abs(w) ** .8, y, z0 + (968 - z0) * k); } } return grila(P, n, m, true); };
  for (const [n, v0, m, txt] of [['eleron_negru', 'negru', 'lac|#1c1d20', 'Eleron negru mat'], ['eleron_culoare', 'culoare', 'vopsea|#c4c4c0', 'Eleron în culoarea mașinii']]) {
    nod(n + '_picioare', 'portbagaj', ['eleron:' + v0], 'Picioarele eleronului, cu garnitură', [1, -1].map(s => [m, picior(s)]));
    nod(n, 'portbagaj', ['eleron:' + v0], txt, [[m, aripa()], ...[1, -1].map(s => [M.otel, pune(cil(5, 0, 5, 6), [0, 0, 1], [s * 457, 2040, 992])])], 1);
  }
  return out;
}
const pe = P => t => { for (let i = 1; i < P.length; i++) if (t <= P[i][0]) { const [a, b] = [P[i - 1], P[i]], k = (t - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * k * k * (3 - 2 * k); } return P[P.length - 1][1]; };
const baza = (p, d) => new THREE.Matrix4().compose(V(...p), new THREE.Quaternion().setFromUnitVectors(UP, V(...d).normalize()), V(1, 1, 1));
function grila(P, n, m, inchis) { // n secțiuni × m puncte
  const g = new THREE.BufferGeometry(), I = []; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < (inchis ? m : m - 1); j++) { const a = i * m + j, b = i * m + (j + 1) % m; I.push(a, b, a + m, b, b + m, a + m); }
  g.setIndex(I); g.computeVertexNormals(); return g;
}
// Pernă: secțiuni supraeliptice de-a lungul lui s, cu capete rotunjite; f(t) = [u, w, jumătate lățime, jumătate grosime]
function perna(H, s0, s1, f, cap, ex) {
  const P = [], n = 30, m = 36, l = s1 - s0;
  for (let i = 0; i < n; i++) { const t = .5 - .5 * Math.cos(Math.PI * i / (n - 1)), d = Math.min(t, 1 - t) * l, k = d >= cap ? 1 : Math.sqrt(Math.max(1e-4, 1 - ((cap - d) / cap) ** 2)), [u, w, a, b] = f(t), a1 = Math.max(.5, a - cap * .8 * (1 - k)), b1 = Math.max(.3, b * k);
    for (let j = 0; j < m; j++) { const q = j / m * Math.PI * 2, c = Math.cos(q), s = Math.sin(q); P.push(...H(s0 + t * l, u + a1 * (i % (n - 1) ? 1 : .6) * Math.sign(c) * Math.abs(c) ** (2 / ex), w + b1 * Math.sign(s) * Math.abs(s) ** (2 / ex))); } }
  return grila(P, n, m, true);
}
// Panou plisat: valuri transversale, coborât spre margini
function plisat(H, s0, s1, a, w, cute) {
  const P = [], n = cute * 10 + 1, m = 15;
  for (let i = 0; i < n; i++) { const t = i / (n - 1), v = Math.abs(Math.sin(Math.PI * t * cute)) ** .55; for (let j = 0; j < m; j++) { const u = j / (m - 1) * 2 - 1, e = Math.min(1, (1 - Math.abs(u)) * 7, Math.min(t, 1 - t) * 14); P.push(...H(s0 + t * (s1 - s0), u * a, w - 26 + 26 * Math.sqrt(e) + 7 * v * e)); } }
  return grila(P, n, m, false);
}

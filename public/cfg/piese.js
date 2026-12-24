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

export function piese() {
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

// Cutia automată Ford C6: model 3D construit din cod, piesă cu piesă, pentru animația de pe prima pagină.
// Este o reconstrucție după arhitectura cutiei (carcasă dintr-o bucată, set planetar Simpson 72/33/19, trei
// ambreiaje multidisc, o bandă), nu un releveu al unei cutii reale. Cotele sunt aproximative, în milimetri.
// Axe: Y = axa arborilor (0 = fața dinspre motor), Z = sus.
//   node tools/c6.mjs public/models/c6.gz.bin 1      (varianta completă)
//   node tools/c6.mjs public/models/c6m.gz.bin 0.55  (varianta ușoară, pentru telefoane)
import fs from 'node:fs';
import zlib from 'node:zlib';

const [outFile, qArg] = process.argv.slice(2);
if (!outFile) { console.error('usage: node tools/c6.mjs <out.gz.bin> [quality]'); process.exit(1); }
const Q = Number(qArg || 1);
const TAU = Math.PI * 2;
const D = (d) => (d * Math.PI) / 180;
const seg = (n, min = 10) => Math.max(min, Math.round(n * Q));
const NT = (n) => (Q < 1 ? Math.max(12, Math.round(n * 0.67)) : n);     // caneluri decorative: mai puține pe telefon
const smooth = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const M = { STEEL: 2, DARK: 3, ALU: 4, ZINC: 5, BRASS: 6, RUBBER: 7, BLACK: 8, GASKET: 9, WHITE: 12, SPRING: 13, BOLT: 14, PISTON: 15, FRICTION: 16, CASE: 17 };

// ───────────────────────── plasă ─────────────────────────
class Mesh {
  constructor() { this.p = []; this.t = []; }
  v(x, y, z) { this.p.push(x, y, z); return this.p.length / 3 - 1; }
  quad(a, b, c, d) { this.t.push(a, b, c, b, d, c); }
  add(...ms) { for (const m of ms) { const o = this.p.length / 3; for (let i = 0; i < m.p.length; i++) this.p.push(m.p[i]); for (let i = 0; i < m.t.length; i++) this.t.push(m.t[i] + o); } return this; }
  xf(cx, cy, cz, t = [0, 0, 0]) { const p = this.p; for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], z = p[i + 2];
    p[i] = cx[0] * x + cy[0] * y + cz[0] * z + t[0]; p[i + 1] = cx[1] * x + cy[1] * y + cz[1] * z + t[1]; p[i + 2] = cx[2] * x + cy[2] * y + cz[2] * z + t[2]; } return this; }
  move(x, y, z) { return this.xf([1, 0, 0], [0, 1, 0], [0, 0, 1], [x, y, z]); }
  rotX(a) { const c = Math.cos(a), s = Math.sin(a); return this.xf([1, 0, 0], [0, c, s], [0, -s, c]); }
  rotY(a) { const c = Math.cos(a), s = Math.sin(a); return this.xf([c, 0, s], [0, 1, 0], [-s, 0, c]); }      // unghi de la +X spre +Z
  rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return this.xf([c, s, 0], [-s, c, 0], [0, 0, 1]); }
  orient(d) { const l = Math.hypot(...d); const y = d.map((v) => v / l); const ref = Math.abs(y[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];   // axa locală Y -> direcția d
    let x = [y[1] * ref[2] - y[2] * ref[1], y[2] * ref[0] - y[0] * ref[2], y[0] * ref[1] - y[1] * ref[0]]; const xl = Math.hypot(...x); x = x.map((v) => v / xl);
    const z = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; return this.xf(x, y, z); }
}

// Corp polar în jurul axei Y: stații {y, ro, ri}; ro/ri sunt numere sau funcții (unghi, j, i). Fără ri = plin.
function polar({ ths, n, st, arc, twist = 0 }) {
  const m = new Mesh(); const closed = !arc;
  if (!ths) { n = seg(n); ths = []; if (closed) for (let j = 0; j < n; j++) ths.push((j * TAU) / n); else for (let j = 0; j <= n; j++) ths.push(arc[0] + ((arc[1] - arc[0]) * j) / n); }
  const J = ths.length, I = st.length, hasIn = st.some((s) => s.ri !== undefined);
  const val = (f, th, j, i) => (typeof f === 'function' ? f(th, j, i) : f);
  const O = [], N = [];
  for (let i = 0; i < I; i++) { const s = st[i]; O.push([]); N.push([]);
    for (let j = 0; j < J; j++) { const th = ths[j] + twist * (s.y - st[0].y); const c = Math.cos(th), sn = Math.sin(th);
      const ro = val(s.ro, ths[j], j, i); O[i].push(m.v(ro * c, s.y, ro * sn));
      if (hasIn) { const ri = val(s.ri ?? 0, ths[j], j, i); N[i].push(m.v(ri * c, s.y, ri * sn)); } } }
  const JJ = closed ? J : J - 1, e = I - 1;
  for (let i = 0; i < e; i++) for (let j = 0; j < JJ; j++) { const k = (j + 1) % J;
    m.quad(O[i][j], O[i + 1][j], O[i][k], O[i + 1][k]);
    if (hasIn) m.quad(N[i][j], N[i][k], N[i + 1][j], N[i + 1][k]); }
  if (hasIn) for (let j = 0; j < JJ; j++) { const k = (j + 1) % J; m.quad(N[0][j], O[0][j], N[0][k], O[0][k]); m.quad(N[e][j], N[e][k], O[e][j], O[e][k]); }
  else { const c0 = m.v(0, st[0].y, 0), c1 = m.v(0, st[e].y, 0); for (let j = 0; j < JJ; j++) { const k = (j + 1) % J; m.t.push(c0, O[0][j], O[0][k], c1, O[e][k], O[e][j]); } }
  if (!closed && hasIn) for (let i = 0; i < e; i++) { m.quad(N[i][0], N[i + 1][0], O[i][0], O[i + 1][0]); m.quad(N[i][J - 1], O[i][J - 1], N[i + 1][J - 1], O[i + 1][J - 1]); }
  return m;
}
// Corp de rotație: profil închis [[y, r], …]
function lathe(prof, n = 72) {
  let a = 0; for (let k = 0; k < prof.length; k++) { const p = prof[k], q = prof[(k + 1) % prof.length]; a += p[0] * q[1] - q[0] * p[1]; }
  if (a > 0) prof = prof.slice().reverse();
  n = seg(n); const m = new Mesh(); const K = prof.length; const R = [];
  for (let k = 0; k < K; k++) { R.push([]); for (let j = 0; j < n; j++) { const th = (j * TAU) / n; R[k].push(m.v(prof[k][1] * Math.cos(th), prof[k][0], prof[k][1] * Math.sin(th))); } }
  for (let k = 0; k < K; k++) { const k2 = (k + 1) % K; for (let j = 0; j < n; j++) { const j2 = (j + 1) % n; m.quad(R[k][j], R[k2][j], R[k][j2], R[k2][j2]); } }
  return m;
}
const ring = (y0, y1, r0, r1, n = 72) => lathe([[y0, r0], [y0, r1], [y1, r1], [y1, r0]], n);
const cyl = (r, y0, y1, n = 20) => lathe([[y0, 0], [y0, r], [y1, r], [y1, 0]], n);
function box(sx, sy, sz) { const m = new Mesh(); const x = sx / 2, y = sy / 2, z = sz / 2;
  const f = (a, b, c, d) => { const i = [a, b, c, d].map((p) => m.v(...p)); m.t.push(i[0], i[1], i[2], i[0], i[2], i[3]); };
  f([x, -y, -z], [x, y, -z], [x, y, z], [x, -y, z]); f([-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]);
  f([-x, y, -z], [-x, y, z], [x, y, z], [x, y, -z]); f([-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]);
  f([-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]); f([-x, -y, -z], [-x, y, -z], [x, y, -z], [x, -y, -z]);
  return m; }
// Țeavă de-a lungul unui traseu (și arcuri elicoidale)
function tube(path, r, n = 10) { n = seg(n, 6); const m = new Mesh(); const rings = []; let N = null;
  for (let i = 0; i < path.length; i++) { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)];
    let T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const tl = Math.hypot(...T); T = T.map((v) => v / tl);
    if (!N) N = Math.abs(T[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const d = N[0] * T[0] + N[1] * T[1] + N[2] * T[2]; N = [N[0] - d * T[0], N[1] - d * T[1], N[2] - d * T[2]]; const nl = Math.hypot(...N); N = N.map((v) => v / nl);
    const B = [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]]; const R = [];
    for (let j = 0; j < n; j++) { const f = (j * TAU) / n, c = Math.cos(f), s = Math.sin(f); R.push(m.v(path[i][0] + r * (c * N[0] + s * B[0]), path[i][1] + r * (c * N[1] + s * B[1]), path[i][2] + r * (c * N[2] + s * B[2]))); }
    rings.push(R); }
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n; m.quad(rings[i][j], rings[i][k], rings[i + 1][j], rings[i + 1][k]); }
  const c0 = m.v(...path[0]), c1 = m.v(...path[path.length - 1]); const L = rings.length - 1;
  for (let j = 0; j < n; j++) { const k = (j + 1) % n; m.t.push(c0, rings[0][k], rings[0][j], c1, rings[L][j], rings[L][k]); }
  return m; }
const helix = (R, r, y0, y1, turns) => { const pts = [], S = Math.round(turns * seg(26, 14)); for (let i = 0; i <= S; i++) { const f = (i / S) * turns * TAU; pts.push([R * Math.cos(f), y0 + ((y1 - y0) * i) / S, R * Math.sin(f)]); } return tube(pts, r, 7); };

// Dinți și caneluri: patru puncte pe dinte
function teeth(N, root, tip, w = 0.42, fl = 0.1) { const ths = [], rs = [], p = TAU / N;
  for (let k = 0; k < N; k++) { const b = k * p; ths.push(b + (0.5 - w / 2 - fl) * p, b + (0.5 - w / 2) * p, b + (0.5 + w / 2) * p, b + (0.5 + w / 2 + fl) * p); rs.push(root, tip, tip, root); }
  return { ths, f: (th, j) => rs[j] }; }
const lobes = (th, Rb, rho, angs) => { let r = 0; for (const a of angs) { const d = Math.atan2(Math.sin(th - a), Math.cos(th - a)); const q = Rb * Math.sin(d); if (Math.abs(q) < rho && Math.cos(d) > 0) r = Math.max(r, Rb * Math.cos(d) + Math.sqrt(rho * rho - q * q)); } return r; };
const ribFn = (th, angs, w) => { let m = 0; for (const a of angs) { const d = Math.abs(Math.atan2(Math.sin(th - a), Math.cos(th - a))); m = Math.max(m, Math.min(1, (w - d) / (w * 0.45))); } return Math.max(0, m); };
const pw = (pts) => (y) => { if (y <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0] || 1); } return pts[pts.length - 1][1]; };
// Dreptunghi rotunjit văzut din centru (pentru baie, garnitură, blocul de supape)
const rr = (a, b, rho) => (th) => { const c = Math.abs(Math.cos(th)), s = Math.abs(Math.sin(th)); let t = Math.min(c > 1e-9 ? a / c : 1e9, s > 1e-9 ? b / s : 1e9);
  if (c * t > a - rho && s * t > b - rho) { const cx = a - rho, cy = b - rho, dc = c * cx + s * cy; t = dc + Math.sqrt(Math.max(0, dc * dc - cx * cx - cy * cy + rho * rho)); } return t; };
function rrPoint(a, b, rho, f) { const sx = a - rho, sy = b - rho, q = (Math.PI / 2) * rho; const parts = [sy, q, 2 * sx, q, 2 * sy, q, 2 * sx, q, sy]; const L = parts.reduce((x, y) => x + y, 0); let s = (((f % 1) + 1) % 1) * L;
  const arcP = (cx, cy, a0, t) => [cx + rho * Math.cos(a0 + (t / rho)), cy + rho * Math.sin(a0 + (t / rho))];
  const fn = [(t) => [a, t], (t) => arcP(sx, sy, 0, t), (t) => [sx - t, b], (t) => arcP(-sx, sy, Math.PI / 2, t), (t) => [-a, sy - t], (t) => arcP(-sx, -sy, Math.PI, t), (t) => [-sx + t, -b], (t) => arcP(sx, -sy, 1.5 * Math.PI, t), (t) => [a, -sy + t]];
  for (let i = 0; i < 9; i++) { if (s <= parts[i]) return fn[i](s); s -= parts[i]; } return [a, 0]; }
const rrThs = (a, b, rho, n) => { n = seg(n, 40); const t = []; for (let i = 0; i < n; i++) { const p = rrPoint(a, b, rho, i / n); t.push((Math.atan2(p[1], p[0]) + TAU) % TAU); } return t.sort((x, y) => x - y); };
const down = (m, cy = 0) => m.rotX(-Math.PI / 2).move(0, cy, 0);      // corp polar construit „în jos”: y local = adâncime, z local = y în lume
function bolt(d, L, af, h) { const hex = polar({ ths: [0, 1, 2, 3, 4, 5].map((k) => (k * TAU) / 6), st: [{ y: -h, ro: af / 2 / Math.cos(Math.PI / 6) }, { y: -1.2, ro: af / 2 / Math.cos(Math.PI / 6) }] });
  return hex.add(lathe([[-1.2, 0], [-1.2, af * 0.66], [0, af * 0.66], [0, d / 2], [L, d / 2], [L, 0]], 12)); }

// ───────────────────────── piese ─────────────────────────
const bodies = [];
const B = (name, mat, mesh) => { const b = { name, mat, mesh, off: [0, 0, 0], delay: 0 }; bodies.push(b); return b; };
const train = [], top = [], low = [];
const tr = (gap, span, ...bs) => train.push({ gap, span, bs });
const GAP = 30, SG = 15, PG = 3.2;

// Carcasa: clopot + corp + bridă spate, dintr-o bucată
const bellAng = [12, 65, 115, 168, 232, 308].map(D), extAng = [0, 60, 120, 180, 240, 300].map(D), bellRibs = [38, 90, 142, 200, 270, 340].map(D);
const cone = (y) => 127 + 71 * Math.pow(Math.max(0, 1 - (y - 14) / 136), 1.12);
const caseRo = (y) => (th) => { const c = Math.cos(th), s = Math.sin(th); let r;
  if (y <= 14) r = Math.max(204, lobes(th, 214, 15, bellAng));
  else if (y <= 150) r = cone(y) + 5 * ribFn(th, bellRibs, D(1.8)) * Math.max(0, Math.min(1, (y - 14) / 14, (150 - y) / 14));
  else if (y <= 166) r = 127 - 9 * smooth((y - 150) / 16);
  else if (y <= 425) r = 118 + 4 * ribFn(th, [45, 90, 135].map(D), D(1.7)) * Math.max(0, Math.min(1, (y - 168) / 10, (425 - y) / 10));
  else if (y < 505) r = 118 - 24 * smooth((y - 425) / 75);
  else r = Math.max(101, lobes(th, 108, 13, extAng));
  if (y >= 172 && y <= 500 && s < -1e-6) r = Math.max(r, Math.min(128 / -s, 118 / Math.max(Math.abs(c), 1e-9)));
  return r; };
const caseRi = pw([[0, 192], [14, 190], [150, 112], [160, 100.5], [468, 100.5], [468.01, 31], [520, 31]]);
{
  const n = seg(360, 120); let ths = []; for (let j = 0; j < n; j++) ths.push((j * TAU) / n);
  const ca = Math.atan2(128, 118); ths.push(Math.PI + ca, TAU - ca); ths = [...new Set(ths.map((t) => +t.toFixed(6)))].sort((a, b) => a - b);
  const ys = [0, 14, 14.01, 22, 30, 50, 70, 90, 110, 130, 142, 150, 158, 160, 166, 171.99, 172, 180, 300, 415, 425, 440, 455, 468, 468.01, 485, 500, 500.01, 504.99, 505, 520];
  const m = polar({ ths, st: ys.map((y) => ({ y, ro: caseRo(y), ri: caseRi(y) })) });
  m.add(down(polar({ ths: rrThs(132, 178, 16, 150), st: [{ y: 116, ro: rr(132, 178, 16), ri: rr(112, 158, 10) }, { y: 128, ro: rr(132, 178, 16), ri: rr(112, 158, 10) }] }), 336));   // rama băii
  const sl = (th) => Math.max(46, lobes(th, 50, 9, [45, 135, 225, 315].map(D)));
  m.add(polar({ n: 96, st: [{ y: 96, ro: sl }, { y: 132, ro: sl }] }).orient([1, 0, 0]).move(0, 236, -20));    // lăcașul servoului
  m.add(cyl(14, 112, 127, 24).orient([-1, 0, 0]).move(0, 330, -70));                                           // bosajul axului de comandă
  m.add(cyl(13, 108, 119, 20).orient([-1, 0, 0]).move(0, 236, 24));                                            // bosajul șurubului de reglaj
  top.push({ b: B('carcasa', M.CASE, m), ex: [0, 0, 0] });
}
// Convertizor (sudat, nu se desface)
{
  const p = [[-14, 0], [-14, 15], [-12, 17], [8, 17], [10, 22], [12, 60], [14, 118], [14, 128]];
  for (let i = 1; i <= 6; i++) { const t = (i / 6) * (Math.PI / 2); p.push([30 - 16 * Math.cos(t), 128 + 24 * Math.sin(t)]); }
  p.push([60, 152], [62, 154.5], [66, 154.5], [68, 152]);
  for (let i = 1; i <= 12; i++) { const t = (i / 12) * (Math.PI / 2); p.push([68 + 62 * Math.sin(t), 72 + 80 * Math.cos(t)]); }
  p.push([133, 52], [135, 34], [138, 26], [141, 24], [176, 24], [176, 18], [130, 18], [130, 0]);
  const m = lathe(p, 160), studs = new Mesh();
  for (let k = 0; k < 4; k++) { const a = D(45 + 90 * k); m.add(box(22, 12, 26).move(133, 8, 0).rotY(a)); studs.add(cyl(5.5, -22, 3, 14).move(133, 0, 0).rotY(a)); }
  studs.add(polar({ ths: [0, 1, 2, 3, 4, 5].map((k) => (k * TAU) / 6), st: [{ y: 5, ro: 8 }, { y: 13.5, ro: 8 }] }).move(96, 0, 0).rotY(D(8)));
  tr(46, [-14, 176], B('convertizor', M.DARK, m), B('prezoane convertizor', M.BOLT, studs));
}
// Pompa de ulei
{
  const bolts = new Mesh(); for (let k = 0; k < 7; k++) bolts.add(bolt(8, 38, 13, 7).move(86, 160, 0).rotY(D(20 + (k * 360) / 7)));
  tr(10, null, B('suruburi pompa', M.BOLT, bolts));
  tr(SG, null, B('simering fata', M.RUBBER, lathe([[150, 24.6], [150, 31], [158, 31], [158, 28], [153, 24.6]], 48)));
  const ecc = (th) => 7 * Math.sin(th) + Math.sqrt(64.5 * 64.5 - 49 * Math.cos(th) ** 2);
  tr(GAP, null, B('corp pompa', M.DARK, polar({ n: 120, st: [{ y: 148, ro: 34.5, ri: 31 }, { y: 158, ro: 34.5, ri: 31 }, { y: 158, ro: 34.5, ri: 27 }, { y: 160, ro: 34.5, ri: 27 }, { y: 160, ro: 99.3, ri: 27 }, { y: 176, ro: 99.3, ri: 27 }, { y: 176, ro: 99.3, ri: ecc }, { y: 188, ro: 99.3, ri: ecc }] })));
  const go = teeth(30, 57.5, 51, 0.36, 0.12), gi = teeth(26, 39.5, 46.5, 0.34, 0.13);
  const gears = polar({ ths: go.ths, st: [{ y: 176.5, ro: 64, ri: go.f }, { y: 187.5, ro: 64, ri: go.f }] }).move(0, 0, 7);
  gears.add(polar({ ths: gi.ths, st: [{ y: 176.5, ro: gi.f, ri: (th) => Math.min(24.6, 21.5 / Math.max(Math.abs(Math.cos(th)), 1e-9)) }, { y: 187.5, ro: gi.f, ri: (th) => Math.min(24.6, 21.5 / Math.max(Math.abs(Math.cos(th)), 1e-9)) }] }).rotY(D(7)));
  tr(GAP, null, B('roti pompa', M.STEEL, gears));
  const sp = teeth(20, 16.5, 17.9);
  const cover = lathe([[108, 14.3], [108, 15.8], [110, 16.5], [188, 16.5], [188, 99.3], [200, 99.3], [200, 60], [206, 56], [206, 30], [210, 25.5], [220, 25.5], [220, 24], [223, 24], [223, 25.5], [240, 25.5], [240, 24], [243, 24], [243, 25.5], [262, 25.5], [262, 14.3]], 120);
  cover.add(polar({ ths: sp.ths, st: [{ y: 110, ro: sp.f, ri: 14.3 }, { y: 134, ro: sp.f, ri: 14.3 }] }));
  tr(GAP + 8, [188, 206], B('capac pompa cu suportul statorului', M.DARK, cover));
}
// Banda intermediară și ambreiajul de mers înapoi și priză directă
const plate = (name, y, th, steel, g, rSmooth) => steel
  ? B(name, M.STEEL, polar({ ths: g.ths, st: [{ y, ro: g.f, ri: rSmooth }, { y: y + th, ro: g.f, ri: rSmooth }] }))
  : B(name, M.FRICTION, polar({ ths: g.ths, st: [{ y, ro: rSmooth, ri: g.f }, { y: y + th, ro: rSmooth, ri: g.f }] }));
const snap = (name, y, r0, r1) => B(name, M.SPRING, polar({ n: 90, arc: [D(8), D(352)], st: [{ y, ro: r1, ri: r0 }, { y: y + 1.8, ro: r1, ri: r0 }] }));
{
  const arc = [D(209), D(551)];
  const steel = polar({ n: 130, arc, st: [{ y: 212, ro: 92, ri: 89.8 }, { y: 260, ro: 92, ri: 89.8 }] });
  steel.add(box(9, 30, 6).move(95.5, 236, 0).rotY(D(210.5)), box(9, 30, 6).move(95.5, 236, 0).rotY(D(189.5)));
  tr(SG, null, B('banda', M.SPRING, steel), B('ferodoul benzii', M.FRICTION, polar({ n: 130, arc: [D(210), D(550)], st: [{ y: 213, ro: 89.8, ri: 88.3 }, { y: 259, ro: 89.8, ri: 88.3 }] })));
  const g = teeth(NT(30), 84.6, 82.2, 0.4, 0.1);
  const drum = lathe([[206, 26], [206, 88], [238, 88], [238, 84], [214, 84], [214, 36], [236, 36], [236, 26]], 150);
  drum.add(polar({ ths: g.ths, st: [{ y: 238, ro: 88, ri: g.f }, { y: 266, ro: 88, ri: g.f }] }));
  tr(GAP, [206, 266], B('tambur inalta-inapoi', M.STEEL, drum));
  tr(SG, null, B('piston inalta-inapoi', M.PISTON, lathe([[216, 38.5], [216, 83.5], [226, 83.5], [228, 80], [228, 60], [224, 56], [224, 38.5]], 96)));
  const springs = new Mesh(); for (let k = 0; k < 10; k++) springs.add(helix(4.2, 0.9, 225, 232, 3.5).move(48, 0, 0).rotY(D(36 * k)));
  tr(SG, null, B('arcuri de rapel', M.SPRING, springs), B('talerul arcurilor', M.DARK, ring(232, 234.5, 38.5, 58, 72)));
  const gs = teeth(NT(24), 81.6, 84.2, 0.5, 0.08), gf = teeth(NT(36), 64.6, 62.2, 0.4, 0.1);
  for (let k = 0; k < 6; k++) tr(PG, null, plate('disc inalta-inapoi ' + k, 239 + 3 * k, 2.2, k % 2 === 0, k % 2 === 0 ? gs : gf, k % 2 === 0 ? 66 : 81));
  tr(SG * 0.6, null, plate('placa de presiune inalta-inapoi', 257, 5, true, gs, 66));
  tr(GAP, null, snap('siguranta inalta-inapoi', 262.6, 80.5, 84.4));
}
// Ambreiajul de mers înainte, cu arborele de intrare
{
  const gh = teeth(NT(36), 59.6, 62, 0.4, 0.1), gr = teeth(NT(30), 78.6, 76.2, 0.4, 0.1);
  const m = lathe([[236, 15], [236, 59.6], [264, 59.6], [264, 81], [296, 81], [296, 76], [272, 76], [272, 30], [292, 30], [292, 15]], 150);
  m.add(polar({ ths: gh.ths, st: [{ y: 236, ro: gh.f, ri: 58 }, { y: 264, ro: gh.f, ri: 58 }] }), polar({ ths: gr.ths, st: [{ y: 296, ro: 81, ri: gr.f }, { y: 326, ro: 81, ri: gr.f }] }));
  const s1 = teeth(24, 11.6, 13, 0.4, 0.1); const s2 = { f: (th, j) => (j % 4 === 1 || j % 4 === 2 ? 15 : 13.6) };
  const shaft = polar({ ths: s1.ths, st: [{ y: 40, ro: 10 }, { y: 42, ro: s1.f }, { y: 72, ro: s1.f }, { y: 72, ro: 13 }, { y: 262, ro: 13 }, { y: 262, ro: s2.f }, { y: 296, ro: s2.f }, { y: 296, ro: 12 }, { y: 300, ro: 12 }] });
  tr(GAP, [236, 326], B('cilindrul ambreiajului de mers inainte', M.DARK, m), B('arbore de intrare', M.STEEL, shaft));
  tr(SG, null, B('piston mers inainte', M.PISTON, lathe([[274, 31], [274, 75.5], [284, 75.5], [286, 72], [286, 48], [282, 44], [282, 31]], 96)));
  tr(SG, null, B('arc disc', M.SPRING, lathe([[287.5, 46], [291, 74], [292.5, 74], [289, 46]], 96)));
  const gs = teeth(NT(30), 75.6, 78.2, 0.5, 0.08), gf = teeth(NT(36), 57, 54.7, 0.4, 0.1);
  for (let k = 0; k < 8; k++) tr(PG, null, plate('disc mers inainte ' + k, 297 + 3 * k, 2.2, k % 2 === 0, k % 2 === 0 ? gs : gf, k % 2 === 0 ? 58.5 : 75));
  tr(SG * 0.6, null, plate('placa de presiune mers inainte', 321, 4, true, gs, 58.5));
  tr(GAP, null, snap('siguranta mers inainte', 325.2, 73.5, 78.4));
}
// Setul planetar Simpson: coroane 72 de dinți, pinion central 33, sateliți 19
const TW = Math.tan(D(20));
const planets = (y0, y1) => { const m = new Mesh(), g = teeth(19, 15.2, 18.8, 0.3, 0.16);
  for (let k = 0; k < 3; k++) m.add(polar({ ths: g.ths, twist: TW / 17.1, st: [y0, (y0 + y1) / 2, y1].map((y) => ({ y, ro: g.f, ri: 6 })) }).rotY(D(6)).move(46.8, 0, 0).rotY(D(90 + 120 * k))); return m; };
const cage = (m, y0, y1) => { for (let k = 0; k < 3; k++) { m.add(polar({ n: 16, arc: [D(133 + 120 * k), D(167 + 120 * k)], st: [{ y: y0, ro: 58, ri: 40 }, { y: y1, ro: 58, ri: 40 }] })); m.add(cyl(6, y0 - 4.5, y1 + 4, 16).move(46.8, 0, 0).rotY(D(90 + 120 * k))); } return m; };
const ringGear = (y0, y1) => { const g = teeth(72, 65.8, 62.2, 0.3, 0.16); return polar({ ths: g.ths, twist: TW / 63.9, st: [y0, (y0 + y1) / 2, y1].map((y) => ({ y, ro: 72, ri: g.f })) }); };
{
  const gh = teeth(NT(36), 52.2, 54.5, 0.4, 0.1);
  const m = polar({ ths: gh.ths, st: [{ y: 295, ro: gh.f, ri: 48.5 }, { y: 326, ro: gh.f, ri: 48.5 }] });
  m.add(ring(326, 330, 48.5, 72, 120), ringGear(328, 356));
  tr(GAP, [295, 356], B('coroana din fata cu butuc', M.STEEL, m));
  const car = cage(lathe([[322, 18], [322, 26], [329, 26], [329, 58], [333, 58], [333, 18]], 96).add(ring(351, 354.5, 34, 58, 96)), 333, 351);
  tr(GAP, null, B('portsateliti fata', M.DARK, car), B('sateliti fata', M.STEEL, planets(334.5, 350)));
  const shell = lathe([[266, 87], [346, 87], [352, 85], [357, 80], [360, 72], [360, 34], [362, 34], [362, 27.5], [354, 27.5], [354, 34], [357.5, 34], [357.5, 71], [355, 78], [350.5, 82.8], [346, 84.5], [266, 84.5]], 160);
  tr(GAP, [266, 362], B('clopotul pinionului central', M.DARK, shell));
  const g = teeth(33, 27.6, 31.4, 0.3, 0.16);
  const sun = polar({ ths: g.ths, twist: -TW / 29.7, st: [334, 343.5, 353].map((y) => ({ y, ro: g.f, ri: 20.5 })) });
  sun.add(ring(353, 366, 20.5, 27.4, 72), polar({ ths: g.ths, twist: -TW / 29.7, st: [366, 381, 396].map((y) => ({ y, ro: g.f, ri: 20.5 })) }));
  tr(GAP, [354, 396], B('pinion central', M.STEEL, sun));
  const gl = teeth(NT(40), 84, 86.4, 0.4, 0.1);
  const rc = cage(ring(362, 366, 34, 84, 120).add(ring(392.5, 396, 34, 58, 96), ring(366, 404, 80.5, 84, 150)), 366, 392.5);
  rc.add(polar({ ths: gl.ths, st: [{ y: 404, ro: gl.f, ri: 80.5 }, { y: 436, ro: gl.f, ri: 80.5 }] }));
  tr(GAP, [362, 436], B('portsateliti spate cu butucul ambreiajului', M.DARK, rc), B('sateliti spate', M.STEEL, planets(370, 391)));
  tr(GAP, [368, 408], B('coroana din spate cu butuc', M.STEEL, ringGear(368, 397).add(lathe([[397, 20], [397, 72], [402, 72], [402, 30], [408, 30], [408, 20]], 96))));
  tr(SG, null, B('cursa exterioara a cuplajului unisens', M.STEEL, lathe([[436, 56], [436, 80.5], [442, 80.5], [442, 62], [458, 62], [458, 56]], 120)));
  const gs = teeth(NT(24), 97, 99.6, 0.5, 0.08), gf = teeth(NT(40), 86.9, 84.6, 0.4, 0.1);
  for (let k = 0; k < 10; k++) tr(PG, null, plate('disc joasa-inapoi ' + k, 405 + 3.2 * k, 2.2, k % 2 === 0, k % 2 === 0 ? gs : gf, k % 2 === 0 ? 89.5 : 96));
  tr(SG, null, plate('placa de presiune joasa-inapoi', 437, 4, true, gs, 89.5));
  const rollers = new Mesh(); for (let k = 0; k < 14; k++) rollers.add(cyl(3.6, 444.5, 455.5, 12).move(52, 0, 0).rotY(D((k * 360) / 14)));
  tr(SG, null, B('colivia cuplajului unisens', M.BRASS, ring(446, 454, 50.2, 53.8, 96)), B('role', M.STEEL, rollers));
  tr(SG, null, B('cursa interioara', M.STEEL, lathe([[442, 30], [442, 48], [460, 48], [460, 70], [467.5, 70], [467.5, 30]], 96)));
  tr(0, null, B('piston joasa-inapoi', M.PISTON, lathe([[443, 72.5], [443, 98.5], [452, 98.5], [452, 96], [461, 96], [461, 72.5]], 150)));
}
// Rândul de sus: arborele de ieșire cu roata de parcare, regulatorul și prelungirea
{
  const a = teeth(24, 16.6, 18, 0.4, 0.1); const sp = (root, tip) => (th, j) => (j % 4 === 1 || j % 4 === 2 ? tip : root);
  const st = [[300, 9], [301, 11], [322, 11], [322, a.f], [333, a.f], [333, 19.5], [396, 19.5], [396, sp(18.4, 20)], [408, sp(18.4, 20)], [408, 19], [524, 19], [524, sp(17, 18.5)], [542, sp(17, 18.5)], [542, 18], [718, 18], [718, sp(16, 17.6)], [812, sp(16, 17.6)], [815, 15]];
  const SH = 250;                                                   // cât iese arborele în spatele carcasei
  top.push({ b: B('arbore de iesire', M.STEEL, polar({ ths: a.ths, st: st.map(([y, ro]) => ({ y, ro })) })), ex: [0, SH, 0] });
  const pk = teeth(16, 50, 63, 0.4, 0.07);
  top.push({ b: B('roata de parcare', M.DARK, polar({ ths: pk.ths, st: [{ y: 524, ro: pk.f, ri: 18.5 }, { y: 540, ro: pk.f, ri: 18.5 }] })), ex: [0, SH, 0] });
  top.push({ b: B('regulator centrifugal', M.ALU, box(34, 34, 29).move(0, 565, 45.5).add(cyl(9, 0, 22, 16).orient([1, 0, 0]).move(17, 565, 45)).add(box(30, 30, 22).move(0, 565, -42))), ex: [0, SH, 0] });
  top.push({ b: B('distribuitorul regulatorului', M.DARK, ring(548, 584, 18, 31, 72)), ex: [0, SH, 0] });
  const sg = teeth(7, 19.5, 24.5, 0.3, 0.2);
  top.push({ b: B('melcul vitezometrului', M.WHITE, polar({ ths: sg.ths, twist: 0.035, st: [640, 645, 650, 655, 660].map((y) => ({ y, ro: sg.f, ri: 18 })) })), ex: [0, SH, 0] });
  const EX = SH + 210;
  const fl = (th) => Math.max(101, lobes(th, 108, 13, extAng));
  top.push({ b: B('garnitura prelungirii', M.GASKET, polar({ n: 180, st: [{ y: 520, ro: fl, ri: 84 }, { y: 521, ro: fl, ri: 84 }] })), ex: [0, SH + 130, 0] });
  const eb = pw([[534.01, 92], [548, 91], [575, 84], [610, 68], [645, 56], [700, 47], [790, 44], [812, 44], [822, 48.5], [850, 48.5]]);
  const ei = pw([[521, 84], [560, 78], [640, 46], [700, 36], [790, 26], [842, 26], [842.01, 30], [850, 30]]);
  const ero = (y) => (th) => (y <= 534 ? fl(th) : eb(y) + 5 * ribFn(th, [0, 90, 180].map(D), 3.6 / eb(y)) * Math.max(0, Math.min(1, (y - 540) / 14, (800 - y) / 14)));
  const ext = polar({ n: 240, st: [521, 534, 534.01, 548, 560, 575, 592, 610, 628, 645, 672, 700, 745, 790, 812, 822, 842, 842.01, 850].map((y) => ({ y, ro: ero(y), ri: ei(y) })) });
  ext.add(box(84, 60, 30).move(0, 620, -67), cyl(13, 0, 46, 20).orient([-0.8, 0, -0.6]).move(-30, 648, -22));
  top.push({ b: B('carcasa prelungirii', M.CASE, ext), ex: [0, EX, 0] });
  top.push({ b: B('priza vitezometrului', M.BOLT, cyl(9, 46, 60, 14).add(polar({ ths: [0, 1, 2, 3, 4, 5].map((k) => (k * TAU) / 6), st: [{ y: 60, ro: 10 }, { y: 68, ro: 10 }] })).add(cyl(5, 68, 84, 10)).orient([-0.8, 0, -0.6]).move(-30, 648, -22)), ex: [-36, EX, -27] });
  const eb6 = new Mesh(); for (const a2 of extAng) eb6.add(bolt(9, 30, 14, 8).orient([0, -1, 0]).move(108 * Math.cos(a2), 534, 108 * Math.sin(a2)));
  top.push({ b: B('suruburile prelungirii', M.BOLT, eb6), ex: [0, EX + 70, 0] });
  top.push({ b: B('bucsa din spate', M.BRASS, ring(797, 840, 22.6, 25.9, 60)), ex: [0, EX + 100, 0] });
  top.push({ b: B('simeringul din spate', M.BLACK, lathe([[850, 24], [850, 50], [858, 50], [858, 30], [854, 24]], 72)), ex: [0, EX + 135, 0] });
}
// Pe carcasă: servoul benzii, modulatorul, pârghiile, racordurile, șurubul de reglaj, țeava jojei, aerisirea
{
  const loc = (m) => m.orient([1, 0, 0]).move(0, 236, -20);
  const sl = (th) => Math.max(46, lobes(th, 50, 9, [45, 135, 225, 315].map(D)));
  top.push({ b: B('piston servo', M.PISTON, loc(lathe([[84, 0], [84, 6], [104, 6], [104, 34], [116, 34], [116, 0]], 72))), ex: [70, 0, 0] });
  top.push({ b: B('arc servo', M.SPRING, loc(helix(24, 1.9, 116.5, 131, 3.5))), ex: [112, 0, 0] });
  top.push({ b: B('capac servo', M.ALU, loc(polar({ n: 96, st: [{ y: 132, ro: sl }, { y: 137, ro: sl }, { y: 137, ro: 40 }, { y: 143, ro: 36 }, { y: 146, ro: 24 }, { y: 146, ro: 16 }, { y: 149, ro: 15 }] }))), ex: [150, 0, 0] });
  const sb = new Mesh(); for (const a of [45, 135, 225, 315]) sb.add(bolt(7, 26, 11, 6).rotX(Math.PI).move(50 * Math.cos(D(a)), 137, 50 * Math.sin(D(a))));
  top.push({ b: B('suruburi capac servo', M.BOLT, loc(sb)), ex: [200, 0, 0] });
  const mod = lathe([[488, 0], [488, 8], [506, 8], [506, 12], [510, 12], [512, 24], [514, 26.5], [526, 26.5], [528, 25], [538, 25], [544, 20], [548, 10], [549, 4], [560, 4], [560, 0]], 60).move(95, 0, -80);
  top.push({ b: B('modulator de vacuum', M.ZINC, mod), ex: [0, 85, 0] });
  const lev = cyl(6.5, 118, 152, 16).orient([-1, 0, 0]).move(0, 330, -70);
  lev.add(box(5, 16, 62).move(0, 0, -27).rotX(0.35).move(-147, 330, -70), cyl(4, 0, 12, 12).orient([-1, 0, 0]).move(-149, 330 + 53 * Math.sin(0.35), -70 - 53 * Math.cos(0.35)));
  lev.add(box(5, 14, 46).move(0, 0, 19).rotX(-0.7).move(-137, 330, -70));
  top.push({ b: B('parghii de comanda', M.ZINC, lev), ex: [-75, 0, 0] });
  const fit = new Mesh(); for (const y of [196, 440]) fit.add(polar({ ths: [0, 1, 2, 3, 4, 5].map((k) => (k * TAU) / 6), st: [{ y: 116, ro: 10 }, { y: 128, ro: 10 }] }).add(lathe([[128, 0], [128, 5.5], [138, 5.5], [140, 7], [143, 7], [143, 0]], 16)).orient([1, 0, 0]).move(0, y, -60));
  top.push({ b: B('racorduri racitor', M.BRASS, fit), ex: [60, 0, 0] });
  const adj = cyl(5, 100, 150, 14).add(box(7, 9, 7).move(0, 154, 0)).add(polar({ ths: [0, 1, 2, 3, 4, 5].map((k) => (k * TAU) / 6), st: [{ y: 119, ro: 10 }, { y: 127, ro: 10 }] })).orient([-1, 0, 0]).move(0, 236, 24);
  top.push({ b: B('surub de reglaj al benzii', M.BOLT, adj), ex: [-70, 0, 0] });
  const path = [[112, 196, -100], [140, 196, -100], [158, 190, -88], [172, 176, -52], [186, 140, 20], [198, 90, 110], [205, 50, 175], [207, 34, 212]];
  top.push({ b: B('teava jojei', M.BLACK, tube(path, 7.5, 12).add(cyl(10, 0, 10, 16).orient([0.02, -0.4, 0.9]).move(207, 34, 212))), ex: [80, 0, 0] });
  top.push({ b: B('aerisire', M.BOLT, lathe([[0, 0], [0, 4], [8, 4], [8, 9], [12, 9], [14, 6], [14, 0]], 20).orient([0, 0, 1]).move(0, 300, 117)), ex: [0, 0, 60] });
}
// Sub carcasă: placa separatoare, blocul de supape, filtrul, garnitura și baia
{
  const CY = 336;
  low.push({ b: B('placa separatoare', M.BOLT, down(polar({ ths: rrThs(92, 150, 8, 80), st: [{ y: 128, ro: rr(92, 150, 8) }, { y: 129.6, ro: rr(92, 150, 8) }] }), CY)), ex: [0, 0, -30] });
  const vb = polar({ ths: rrThs(90, 148, 10, 80), st: [{ y: 129.6, ro: rr(90, 148, 10), ri: rr(87, 145, 8) }, { y: 137, ro: rr(90, 148, 10), ri: rr(87, 145, 8) }, { y: 137, ro: rr(90, 148, 10), ri: 0 }, { y: 166, ro: rr(90, 148, 10), ri: 0 }] });
  let s = 2024; const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
  for (const x of [-58, -29, 0, 29, 58]) { let y = -142; while (y < 130) { const len = 26 + rnd() * 70, e = Math.min(142, y + len); vb.add(box(3, 7.4, e - y).move(x, 133.3, (y + e) / 2)); y = e + 12 + rnd() * 12; } }       // canalele hidraulice
  for (let lane = 0; lane < 6; lane++) for (let k = 0; k < 6; k++) { const y = -135 + rnd() * 270; vb.add(box(29, 7.4, 3).move(-72.5 + lane * 29, 133.3, y)); }
  const posts = [[-72, -138], [72, -138], [-72, -66], [72, -66], [-72, 9], [72, 9], [-72, 85], [72, 85], [-72, 140], [72, 140]];
  for (const [x, y] of posts) vb.add(cyl(7, 129.6, 137, 14).move(x, 0, y));
  const bores = [-120, -84, -48, -10, 28, 66, 104], valves = new Mesh();
  for (const y of bores) { vb.add(cyl(9.5, -88, 88, 20).orient([1, 0, 0]).move(0, 166, y)); valves.add(cyl(6, 88, 92 + rnd() * 12, 14).orient([1, 0, 0]).move(0, 166, y)); }
  valves.add(cyl(4.5, 88, 128, 12).add(ring(120, 124, 4.5, 7.5, 14)).orient([-1, 0, 0]).move(0, 166, -84));
  low.push({ b: B('bloc de supape', M.ALU, down(vb, CY)), ex: [0, 0, -75] });
  low.push({ b: B('sertare', M.STEEL, down(valves, CY)), ex: [0, 0, -75] });
  const vbb = new Mesh(); for (const [x, y] of posts) vbb.add(bolt(6, 34, 10, 5.5).rotX(Math.PI).move(x, 166, y));
  low.push({ b: B('suruburile blocului de supape', M.BOLT, down(vbb, CY)), ex: [0, 0, -120] });
  const fth = rrThs(72, 107, 15, 70);
  const filter = polar({ ths: fth, st: [{ y: 176.5, ro: rr(74, 109, 16) }, { y: 178, ro: rr(74, 109, 16) }, { y: 178, ro: rr(70, 105, 14) }, { y: 184, ro: rr(66, 101, 14) }] }).add(cyl(12, 167.5, 176.5, 18).move(22, 0, 40));
  low.push({ b: B('filtru', M.ZINC, down(filter.move(0, 0, 18), CY)), ex: [0, 0, -165] });
  low.push({ b: B('surubul filtrului', M.BOLT, down(bolt(6, 16, 10, 5.5).rotX(Math.PI).move(0, 184, 18), CY)), ex: [0, 0, -200] });
  const pth = rrThs(125, 171, 16, 150);
  low.push({ b: B('garnitura baii', M.GASKET, down(polar({ ths: pth, st: [{ y: 128, ro: rr(132, 178, 16), ri: rr(114, 160, 10) }, { y: 130, ro: rr(132, 178, 16), ri: rr(114, 160, 10) }] }), CY)), ex: [0, 0, -215] });
  const pan = polar({ ths: pth, st: [{ y: 130, ro: rr(132, 178, 16), ri: rr(114, 160, 12) }, { y: 132, ro: rr(132, 178, 16), ri: rr(114, 160, 12) }, { y: 132, ro: rr(117, 163, 14), ri: rr(114, 160, 12) },
    { y: 182, ro: rr(113, 159, 22), ri: rr(111, 157, 20) }, { y: 187.5, ro: rr(110.5, 156.5, 24), ri: rr(107, 153, 20) }, { y: 190.4, ro: rr(105, 151, 24), ri: rr(99, 145, 20) }, { y: 190.4, ro: rr(105, 151, 24), ri: 0 }, { y: 192, ro: rr(99, 145, 24), ri: 0 }] });
  low.push({ b: B('baie de ulei', M.BLACK, down(pan, CY)), ex: [0, 0, -265] });
  const pb = new Mesh(); for (let k = 0; k < 17; k++) { const p = rrPoint(123, 169, 14, (k + 0.5) / 17); pb.add(bolt(6, 16, 10, 5.5).rotX(Math.PI).move(p[0], 132, p[1])); }
  low.push({ b: B('suruburile baii', M.BOLT, down(pb, CY)), ex: [0, 0, -315] });
}

// ───────────────────────── normale ─────────────────────────
function finish(m, creaseDeg = 40) {
  const CRE = Math.cos(D(creaseDeg)); const key = new Map(); const wid = new Int32Array(m.p.length / 3); const wp = [];
  for (let i = 0; i < wid.length; i++) { const k = Math.round(m.p[i * 3] * 200) + ',' + Math.round(m.p[i * 3 + 1] * 200) + ',' + Math.round(m.p[i * 3 + 2] * 200);
    let w = key.get(k); if (w === undefined) { w = wp.length / 3; key.set(k, w); wp.push(m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]); } wid[i] = w; }
  const groups = Array.from({ length: wp.length / 3 }, () => []); const corners = [];
  for (let t = 0; t < m.t.length; t += 3) { const a = wid[m.t[t]], b = wid[m.t[t + 1]], c = wid[m.t[t + 2]]; if (a === b || b === c || a === c) continue;
    const e1 = [wp[b * 3] - wp[a * 3], wp[b * 3 + 1] - wp[a * 3 + 1], wp[b * 3 + 2] - wp[a * 3 + 2]], e2 = [wp[c * 3] - wp[a * 3], wp[c * 3 + 1] - wp[a * 3 + 1], wp[c * 3 + 2] - wp[a * 3 + 2]];
    const nx = e1[1] * e2[2] - e1[2] * e2[1], ny = e1[2] * e2[0] - e1[0] * e2[2], nz = e1[0] * e2[1] - e1[1] * e2[0]; const l = Math.hypot(nx, ny, nz); if (l < 1e-6) continue;
    for (const v of [a, b, c]) { let g = null; for (const q of groups[v]) { const ql = Math.hypot(q.x, q.y, q.z) || 1e-12; if ((q.x * nx + q.y * ny + q.z * nz) / (ql * l) > CRE) { g = q; break; } }
      if (!g) { g = { x: 0, y: 0, z: 0, id: -1, v }; groups[v].push(g); } g.x += nx; g.y += ny; g.z += nz; corners.push(g); } }
  const pos = [], nrm = [];
  for (const gs of groups) for (const g of gs) { g.id = pos.length / 3; const l = Math.hypot(g.x, g.y, g.z) || 1; pos.push(wp[g.v * 3], wp[g.v * 3 + 1], wp[g.v * 3 + 2]); nrm.push(g.x / l, g.y / l, g.z / l); }
  return { pos, nrm, idx: Int32Array.from(corners, (g) => g.id) };
}
const G = { min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] };
for (const b of bodies) { b.out = finish(b.mesh); delete b.mesh; b.min = [1e9, 1e9, 1e9]; b.max = [-1e9, -1e9, -1e9]; const p = b.out.pos;
  for (let i = 0; i < p.length; i += 3) for (let d = 0; d < 3; d++) { if (p[i + d] < b.min[d]) b.min[d] = p[i + d]; if (p[i + d] > b.max[d]) b.max[d] = p[i + d]; }
  for (let d = 0; d < 3; d++) { G.min[d] = Math.min(G.min[d], b.min[d]); G.max[d] = Math.max(G.max[d], b.max[d]); } }

// ───────────────────────── vederea explodată ─────────────────────────
// Trei rânduri: sus carcasa cu arborele de ieșire și prelungirea, la mijloc trenul de ambreiaje și planetare, jos hidraulica și baia.
const LIFT = 400;
let cur = 0;
for (const it of train) { const s0 = it.span ? it.span[0] : Math.min(...it.bs.map((b) => b.min[1])), s1 = it.span ? it.span[1] : Math.max(...it.bs.map((b) => b.max[1]));
  for (const b of it.bs) b.off = [0, cur - s0, 0]; cur += s1 - s0 + it.gap; }
const topMax = Math.max(...top.map((t) => t.b.max[1] + t.ex[1]));
const Y0 = 430, trainShift = Y0 - cur / 2, topShift = Y0 - topMax / 2;
let maxTrain = 0; for (const it of train) for (const b of it.bs) { b.off[1] += trainShift; maxTrain = Math.max(maxTrain, Math.abs(b.off[1])); }
for (const it of train) for (const b of it.bs) b.delay = 0.30 + 0.66 * (1 - Math.abs(b.off[1]) / maxTrain);
bodies.find((b) => b.name === 'convertizor').delay = 0; bodies.find((b) => b.name === 'prezoane convertizor').delay = 0;
for (const t of top) { t.b.off = [t.ex[0], t.ex[1] + topShift, t.ex[2] + LIFT]; t.b.delay = 0.06 + 0.10 * (t.ex[0] || t.ex[1] > 300 || t.ex[2] ? 0 : 1); }
low.forEach((t, i) => { t.b.off = [t.ex[0], t.ex[1] + topShift, t.ex[2]]; t.b.delay = 0.30 * (1 - i / (low.length - 1)); });
let seed = 4711; const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return seed / 4294967296; };
for (const b of bodies) b.rand = rnd();
const E = { min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] };
for (const b of bodies) for (let d = 0; d < 3; d++) { E.min[d] = Math.min(E.min[d], b.min[d] + b.off[d]); E.max[d] = Math.max(E.max[d], b.max[d] + b.off[d]); }

// ───────────────────────── umbrire ambientală pe o grilă de voxeli ─────────────────────────
const VOX = 4; const gs = G.max.map((m, d) => Math.ceil((m - G.min[d]) / VOX) + 3); const grid = new Uint16Array(gs[0] * gs[1] * gs[2]);
const vIndex = (x, y, z) => { const i = Math.floor((x - G.min[0]) / VOX) + 1, j = Math.floor((y - G.min[1]) / VOX) + 1, k = Math.floor((z - G.min[2]) / VOX) + 1;
  return (i < 0 || j < 0 || k < 0 || i >= gs[0] || j >= gs[1] || k >= gs[2]) ? -1 : i + gs[0] * (j + gs[1] * k); };
bodies.forEach((b, bi) => { const { pos, idx } = b.out; for (let q = 0; q < idx.length; q += 3) { const A = idx[q] * 3, Bq = idx[q + 1] * 3, C = idx[q + 2] * 3;
  const ax = pos[A], ay = pos[A + 1], az = pos[A + 2], bx = pos[Bq], by = pos[Bq + 1], bz = pos[Bq + 2], cx = pos[C], cy = pos[C + 1], cz = pos[C + 2];
  const m = Math.max(Math.hypot(bx - ax, by - ay, bz - az), Math.hypot(cx - ax, cy - ay, cz - az), Math.hypot(cx - bx, cy - by, cz - bz)); const s = Math.max(1, Math.ceil(m / (VOX * 0.55)));
  for (let i = 0; i <= s; i++) for (let j = 0; j <= s - i; j++) { const u = i / s, v = j / s, w = 1 - u - v; const g = vIndex(ax * w + bx * u + cx * v, ay * w + by * u + cy * v, az * w + bz * u + cz * v); if (g >= 0) grid[g] = bi + 1; } } });
const DIRS = []; { const N = 18; for (let i = 0; i < N; i++) { const z = 0.34 + 0.66 * ((i + 0.5) / N), r = Math.sqrt(1 - z * z), a = i * 2.39996323; DIRS.push([r * Math.cos(a), r * Math.sin(a), z]); } }
const STEPS = [2.3, 3.6, 5.6, 8.5, 12.5], NORM = DIRS.reduce((a, d) => a + d[2], 0);
bodies.forEach((b, bi) => { const { pos, nrm } = b.out; const nv = pos.length / 3; const aoA = new Uint8Array(nv), aoS = new Uint8Array(nv);
  for (let v = 0; v < nv; v++) { const nx = nrm[v * 3], ny = nrm[v * 3 + 1], nz = nrm[v * 3 + 2];
    let tx = Math.abs(nx) < 0.8 ? 1 : 0, ty = tx ? 0 : 1, tz = 0; const d = tx * nx + ty * ny + tz * nz; tx -= d * nx; ty -= d * ny; tz -= d * nz; const tl = Math.hypot(tx, ty, tz); tx /= tl; ty /= tl; tz /= tl;
    const bx = ny * tz - nz * ty, by = nz * tx - nx * tz, bz = nx * ty - ny * tx;
    const px = pos[v * 3] + nx * VOX * 0.6, py = pos[v * 3 + 1] + ny * VOX * 0.6, pz = pos[v * 3 + 2] + nz * VOX * 0.6; let occA = 0, occS = 0;
    for (const Dd of DIRS) { const dx = tx * Dd[0] + bx * Dd[1] + nx * Dd[2], dy = ty * Dd[0] + by * Dd[1] + ny * Dd[2], dz = tz * Dd[0] + bz * Dd[1] + nz * Dd[2]; let hitA = 0, hitS = 0;
      for (let s = 0; s < STEPS.length; s++) { const r = STEPS[s] * VOX; const g = vIndex(px + dx * r, py + dy * r, pz + dz * r); if (g < 0) break; const id = grid[g];
        if (id) { const w = 1 - s / (STEPS.length + 1.5); if (!hitA) hitA = w; if (id === bi + 1) { hitS = w; break; } } }
      occA += hitA * Dd[2]; occS += hitS * Dd[2]; }
    aoA[v] = Math.round(255 * Math.max(0, 1 - 1.15 * occA / NORM)); aoS[v] = Math.round(255 * Math.max(0, 1 - 1.15 * occS / NORM)); }
  b.out.aoA = aoA; b.out.aoS = aoS; });

// ───────────────────────── împachetare (același format ca la motor) ─────────────────────────
let NV = 0, NI = 0; for (const b of bodies) { NV += b.out.pos.length / 3; NI += b.out.idx.length; }
const half = G.max.map((m, d) => (m - G.min[d]) / 2), cen = G.max.map((m, d) => (m + G.min[d]) / 2);
const STRIDE = 14; const vb = Buffer.alloc(NV * STRIDE); const indices = new Uint32Array(NI); let vo = 0, io = 0;
bodies.forEach((b, bi) => { const { pos, nrm, idx, aoA, aoS } = b.out; const base = vo;
  for (let v = 0; v < pos.length / 3; v++, vo++) { const o = vo * STRIDE;
    for (let d = 0; d < 3; d++) vb.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(((pos[v * 3 + d] - cen[d]) / half[d]) * 32767))), o + d * 2);
    vb.writeUInt16LE(bi, o + 6); for (let d = 0; d < 3; d++) vb.writeInt8(Math.max(-127, Math.min(127, Math.round(nrm[v * 3 + d] * 127))), o + 8 + d);
    vb.writeUInt8(aoA[v], o + 11); vb.writeUInt8(aoS[v], o + 12); vb.writeUInt8(0, o + 13); }
  for (let i = 0; i < idx.length; i++) indices[io++] = base + idx[i]; });
const ib = []; let prev = 0; for (let i = 0; i < NI; i++) { const d = indices[i] - prev; prev = indices[i]; let z = (d << 1) ^ (d >> 31); z >>>= 0; while (z >= 128) { ib.push((z & 127) | 128); z >>>= 7; } ib.push(z); }
const bodyBuf = Buffer.alloc(bodies.length * 24); bodies.forEach((b, i) => { const o = i * 24; bodyBuf.writeFloatLE(b.off[0], o); bodyBuf.writeFloatLE(b.off[1], o + 4); bodyBuf.writeFloatLE(b.off[2], o + 8); bodyBuf.writeFloatLE(b.delay, o + 12); bodyBuf.writeFloatLE(b.mat, o + 16); bodyBuf.writeFloatLE(b.rand, o + 20); });
const head = Buffer.from(JSON.stringify({ v: 1, verts: NV, indices: NI, bodies: bodies.length, stride: STRIDE, center: cen, half, bbox: [G.min, G.max], ebox: [E.min, E.max], indexBytes: ib.length }));
const pad = (b) => Buffer.concat([b, Buffer.alloc((4 - (b.length % 4)) % 4)]);
const len = Buffer.alloc(4); len.writeUInt32LE(head.length);
const gz = zlib.gzipSync(Buffer.concat([len, pad(head), bodyBuf, vb, pad(Buffer.from(ib))]), { level: 9 });
fs.writeFileSync(outFile, gz);
const r = (a) => a.map(Math.round).join(' ');
console.log(`${outFile}: ${bodies.length} piese, ${NI / 3} triunghiuri, ${NV} puncte, ${(gz.length / 1e6).toFixed(2)} MB`);
console.log(`asamblat ${r(G.min)} .. ${r(G.max)} | explodat ${r(E.min)} .. ${r(E.max)} | trenul ${Math.round(cur)} mm`);

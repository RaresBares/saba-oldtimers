// Sunetele configuratorului, calculate din cod (fără fișiere audio): piesa se așază metal pe metal, apoi clichetul strânge.
// Modurile proprii ale metalului sunt sinusoide amortizate scurt; nicio frecvență nu alunecă, ca să nu sune a tobă.
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a);
export const SR = 44100;
const nou = s => new Float32Array(Math.ceil(s * SR));
function mod(o, t0, f, amp, tau) { const a = Math.floor(t0 * SR), n = Math.min(o.length - a, Math.floor(tau * 7 * SR)), w = TAU * f / SR, k = Math.exp(-1 / (tau * SR)), ph = rnd(0, .6); let e = amp; for (let i = 0; i < n; i++) { o[a + i] += Math.sin(w * i + ph) * e * Math.min(1, i / 12); e *= k; } }
// Contactul propriu-zis: zgomot foarte scurt, filtrat trece-sus sau trece-jos
function atingere(o, t0, amp, tau, lp = 1) { const a = Math.floor(t0 * SR), n = Math.min(o.length - a, Math.floor(tau * 7 * SR)), k = Math.exp(-1 / (tau * SR)); let e = amp, y = 0; for (let i = 0; i < n; i++) { y += lp * (Math.random() * 2 - 1 - y); o[a + i] += y * e; e *= k; } }
const RAP = [1, 1.48, 2.11, 2.63, 3.42, 4.19, 5.37, 6.6];
// m = 0 piesă mică (clar, scurt) … 1 piesă mare (jos, plin)
function clac(o, t0, amp, m) {
  const f0 = (820 - 520 * m) * rnd(.96, 1.04);
  RAP.forEach((r, i) => mod(o, t0, f0 * r * rnd(.99, 1.01), amp * .3 / Math.pow(i + 1, .62), (.016 + .022 * m) / Math.pow(r, .55)));
  mod(o, t0, 118 * rnd(.97, 1.03), amp * .42 * m, .03); mod(o, t0, 187, amp * .3 * m, .022);
  atingere(o, t0, amp * .5, .0016); atingere(o, t0, amp * .55 * (.4 + m), .011, .16);
}
function tic(o, t0, amp, jos = 1) { for (const [f, a, t] of [[1900, .5, .006], [3150, .6, .0045], [4700, .42, .003], [6900, .25, .002]]) mod(o, t0, f * jos * rnd(.98, 1.02), amp * a * .5, t); atingere(o, t0, amp * .5, .0008); }
const gata = (o, nivel = .8) => { let p = 0; for (let i = 0; i < o.length; i++) { o[i] = Math.tanh(o[i] * 1.25); p = Math.max(p, Math.abs(o[i])); } if (p) for (let i = 0; i < o.length; i++) o[i] *= nivel / p; const f = Math.floor(.01 * SR); for (let i = 0; i < f; i++) o[o.length - 1 - i] *= i / f; return o; };

// Montaj: piesa atinge, se așază, apoi 5–6 dinți de clichet și „clicul” cheii dinamometrice
export function montaj(m = .5) {
  const o = nou(.95); clac(o, 0, .42, m * .7); clac(o, .034 + .016 * m, 1, m); atingere(o, .06, .1, .03, .3);
  let t = .23; const n = 5 + Math.round(Math.random()); for (let i = 0; i < n; i++) { tic(o, t, .26 + .03 * i, 1 - .012 * i); t += rnd(.05, .06); }
  t += .055; tic(o, t, .5, .62); clac(o, t, .2, .12); tic(o, t + .038, .26, .7); return gata(o);
}
export function asezare(m = .6) { const o = nou(.45); clac(o, 0, .4, m * .7); clac(o, .034 + .016 * m, 1, m); atingere(o, .06, .1, .03, .3); return gata(o); }
export function comutator() { const o = nou(.16); tic(o, 0, .7, .6); clac(o, .001, .25, .05); tic(o, .045, .35, .75); return gata(o, .5); }
// Desfacere: clichet rapid, tot mai liber
export function desfacere(dur = .45) { const o = nou(dur + .12); clac(o, 0, .3, .15); for (let t = .05; t < dur; t += .034 + .022 * (t / dur) + rnd(0, .004)) tic(o, t, .5 - .22 * (t / dur), .9 + .12 * (t / dur)); return gata(o, .55); }
// Tabla cedează: pocnituri tot mai dese, apoi se desprinde
export function rupere() { const o = nou(1.15); for (let t = 0, g = .11; t < .58; t += g * rnd(.7, 1.2), g = Math.max(.022, g * .82)) { const f = rnd(620, 1500), a = .16 + .3 * t; for (const r of [1, 1.62, 2.41, 3.3]) mod(o, t, f * r, a * .3 / r, .009 / r + .004); atingere(o, t, a, .0022); } clac(o, .62, 1, .8); atingere(o, .62, .5, .05, .25); for (let k = 0; k < 7; k++) tic(o, .72 + k * .045 + rnd(0, .02), .22 - .025 * k, rnd(.55, .9)); return gata(o); }
// Ecoul scurt al halei; ConvolverNode cere exact frecvența dispozitivului (44,1 sau 48 kHz), de aceea vine ca parametru
export function hala(SR) { const n = Math.floor(.5 * SR), L = [new Float32Array(n), new Float32Array(n)]; for (const c of L) { let y = 0; for (let i = 0; i < n; i++) { const t = i / SR; y += .34 * (Math.random() * 2 - 1 - y); c[i] = y * Math.exp(-t / .085) * Math.min(1, t / .006); } for (const t of [.011, .019, .031, .047]) c[Math.floor(t * rnd(.93, 1.07) * SR)] += .5 * Math.exp(-t / .05); } return L; }

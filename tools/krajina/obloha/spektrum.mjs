// Měřítko pro barvy pozemské oblohy: spektrální výpočet (35 vlnových délek 380–720 nm, vícenásobný rozptyl z rozptyl.mjs) převedený
// do lineárního sRGB, bílá = Slunce nad atmosférou. Podle něj jsou proložené tři kanály v src/data/krajiny.js (ZEME).
//   npm run obloha:spektrum            → tools/krajina/obloha/reference.json (hlídá test:fakta), asi 10 s
//   npm run obloha:spektrum -- fit     … a znovu najde nejlepší tři kanály (Nelder–Mead, několik minut)
// Sluneční spektrum (ASTM G-173, nad atmosférou), průřez ozonu (Univerzita Brémy, 233 K) a množství molekul a prachu jsou opsané
// z kódu E. Brunetona (2017, licence BSD, precomputed_atmospheric_scattering, atmosphere/demo/demo.cc; shoda ověřená 23. 12. 2026).
// Citlivost oka CIE 1931: vzorce C. Wyman, P.-P. Sloan, P. Shirley (2013), Journal of Computer Graphics Techniques 2(2), 1–11.
import { readFileSync, writeFileSync } from 'node:fs';
import { tabulky, obloha } from './rozptyl.mjs';
import { ATM } from '../../../src/data/krajiny.js';

const D = Math.PI / 180,
  R = 6371,
  SOUBOR = 'tools/krajina/obloha/reference.json',
  LA = Array.from({ length: 35 }, (_, i) => 380 + 10 * i);
/* W m⁻² nm⁻¹ */
const SLUNCE = [
  1.01249, 1.14716, 1.72765, 1.73054, 1.6887, 1.61253, 1.91198, 2.03474, 2.02042, 2.02212, 1.93377, 1.95809, 1.91686,
  1.8298, 1.8685, 1.8931, 1.85149, 1.8504, 1.8341, 1.8345, 1.8147, 1.78158, 1.7533, 1.6965, 1.68194, 1.64654, 1.6048,
  1.52143, 1.55622, 1.5113, 1.474, 1.4482, 1.41018, 1.36775, 1.34188,
];
/* 10⁻²⁷ m² */
const OZON = [
  0.2818, 0.6636, 1.527, 2.763, 5.52, 8.451, 15.82, 23.16, 36.69, 49.24, 77.52, 90.16, 148, 160.2, 213.9, 275.5, 309.1,
  350, 426.6, 467.2, 439.8, 470.1, 501.9, 430.5, 374, 321.5, 266.2, 223.8, 185.2, 147.3, 120.9, 94.23, 74.55, 65.66,
  51.05,
];
const g = (x, m, a, b) => Math.exp(-0.5 * ((x - m) * (x < m ? a : b)) ** 2),
  cieX = (l) =>
    0.362 * g(l, 442, 0.0624, 0.0374) + 1.056 * g(l, 599.8, 0.0264, 0.0323) - 0.065 * g(l, 501.1, 0.049, 0.0382),
  cieY = (l) => 0.821 * g(l, 568.8, 0.0213, 0.0247) + 0.286 * g(l, 530.9, 0.0613, 0.0322),
  cieZ = (l) => 1.217 * g(l, 437, 0.0845, 0.0278) + 0.681 * g(l, 459, 0.0385, 0.0725);
function srgb(sp) {
  let x = 0,
    y = 0,
    z = 0;
  LA.forEach((l, i) => {
    const v = sp[i] * SLUNCE[i];
    x += v * cieX(l);
    y += v * cieY(l);
    z += v * cieZ(l);
  });
  return [
    3.2406 * x - 1.5372 * y - 0.4986 * z,
    -0.9689 * x + 1.8758 * y + 0.0415 * z,
    0.0557 * x - 0.204 * y + 1.057 * z,
  ];
}
const BILA = srgb(LA.map(() => 1)),
  kanaly = (sp) => srgb(sp).map((v, k) => v / BILA[k]);

export const VYSKY = [60, 30, 10, 3, 0, -2, -4, -6],
  SMERY = [0, 40, 90, 180].flatMap((az) => [2, 5, 10, 20, 40, 70].map((el) => [az, el])).concat([[0, 89]]);
const smer = ([az, el]) => [Math.sin(az * D) * Math.cos(el * D), Math.cos(az * D) * Math.cos(el * D), Math.sin(el * D)],
  slunce = (se) => [0, Math.cos(se * D), Math.sin(se * D)];
/* jas pro všechny výšky Slunce a směry: pole [r, g, b] za sebou */
function vse(a, kroku) {
  const t = tabulky(a, R, 0.15, kroku);
  return VYSKY.flatMap((se) => SMERY.map((d) => obloha(a, R, t, 0.002, smer(d), slunce(se))));
}
function reference() {
  const cast = [],
    prach = 5.328e-3 / 1.2,
    z = { top: 100, hR: 8, hM: 1.2, g: [0.8, 0.8, 0.8] };
  for (let i = 0; i < LA.length; i += 3) {
    const w = [0, 1, 2].map((k) => Math.min(LA.length - 1, i + k));
    cast.push(
      vse({
        ...z,
        bR: w.map((j) => 1.24062e-3 * (LA[j] / 1000) ** -4),
        bM: w.map(() => prach * 0.9),
        aM: w.map(() => prach * 0.1),
        oz: w.map((j) => (OZON[j] * 1.881e-3) / 350),
      })
    );
  }
  return cast[0].map((_, n) => kanaly(LA.map((_, j) => cast[(j / 3) | 0][n][j % 3])));
}
const lum = (v) => 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
/* střední odchylka (v poměru) dvou sad; o jas pod 6 % se nedělí */
export function odchylka(sada, ref) {
  let e = 0;
  sada.forEach((v, i) => {
    const m = 0.06 * lum(ref[i]);
    for (let k = 0; k < 3; k++) e += Math.log((Math.max(0, v[k]) + m) / (Math.max(0, ref[i][k]) + m)) ** 2;
  });
  return Math.sqrt(e / sada.length / 3);
}

if (/spektrum\.mjs$/.test(process.argv[1])) {
  const ref = reference(),
    a = ATM.earth;
  writeFileSync(
    SOUBOR,
    JSON.stringify({ vysky: VYSKY, smery: SMERY, rgb: ref.map((v) => v.map((x) => +x.toPrecision(4))) }) + '\n'
  );
  console.log('dnešní tři kanály: odchylka', (100 * odchylka(vse(a, 32), ref)).toFixed(1), '%');
  if (process.argv[2] === 'fit') {
    const atm = (p) => ({
        ...a,
        bR: p.slice(0, 3).map((x) => Math.exp(x) * 1e-3),
        oz: p.slice(3).map((x) => Math.exp(x) * 1e-3),
      }),
      f = (p) => odchylka(vse(atm(p), 20), ref),
      p0 = [7, 14, 32, 2.4, 1.75, 0.05].map(Math.log),
      n = p0.length;
    let S = [p0, ...p0.map((_, i) => p0.map((x, j) => x + (i === j ? 0.1 : 0)))].map((p) => ({ p, f: f(p) }));
    for (let it = 0; it < 90; it++) {
      S.sort((x, y) => x.f - y.f);
      const c = p0.map((_, j) => S.slice(0, n).reduce((s, x) => s + x.p[j], 0) / n),
        w = S[n],
        bod = (t) => {
          const p = c.map((x, j) => x + t * (w.p[j] - x));
          return { p, f: f(p) };
        },
        r = bod(-1);
      if (r.f < S[0].f) {
        const e = bod(-2);
        S[n] = e.f < r.f ? e : r;
      } else if (r.f < S[n - 1].f) S[n] = r;
      else {
        const k = bod(r.f < w.f ? -0.5 : 0.5);
        if (k.f < Math.min(r.f, w.f)) S[n] = k;
        else
          S = S.map((x, i) => {
            if (!i) return x;
            const p = x.p.map((q, j) => (q + S[0].p[j]) / 2);
            return { p, f: f(p) };
          });
      }
    }
    S.sort((x, y) => x.f - y.f);
    console.log(
      'nejlepší: odchylka',
      (100 * S[0].f).toFixed(1),
      '%  bR, oz [10⁻³ km⁻¹]:',
      S[0].p.map((x) => Math.exp(x).toFixed(3)).join(' ')
    );
  }
}
export const nacti = () => JSON.parse(readFileSync(SOUBOR, 'utf8'));

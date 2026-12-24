// Soustava 200 – spektrum (3.2, P17 F-SER-05): barva světla podle vlnové délky a pruhy, jaké ukáže spektroskop. Barva se počítá
// z citlivosti oka (CIE 1931, přibližné vzorce Wyman, Sloan a Shirley 2013) a převádí do sRGB; čisté spektrální barvy obrazovka
// neumí, proto se srovnají na nejbližší, které umí. Polohy čar ve vzduchu: NIST Atomic Spectra Database; poměry čar mlhoviny
// v Orionu tak, jak přicházejí k Zemi (sloupec F v tabulce 2, Esteban a kol. 2004, MNRAS 355, 229; Hα = 1). Jas čar je stlačený (odmocnina), jinak by slabé fialové čáry nebyly na obrazovce vidět.
import { TAU, sat } from './bunka_kresba.js';

export const OD = 380,
  DO = 700; /* rozsah pruhu v nanometrech */
const g2 = (x, m, a, b) => Math.exp(-0.5 * ((x - m) / (x < m ? a : b)) ** 2);
const X = (l) => 1.056 * g2(l, 599.8, 37.9, 31) + 0.362 * g2(l, 442, 16, 26.7) - 0.065 * g2(l, 501.1, 20.4, 26.2),
  Y = (l) => 0.821 * g2(l, 568.8, 46.9, 40.5) + 0.286 * g2(l, 530.9, 16.3, 31.1),
  Z = (l) => 1.217 * g2(l, 437, 11.8, 36) + 0.681 * g2(l, 459, 26, 13.8);
const gama = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

/* lineární sRGB pro 370 až 720 nm po nanometru: co je mimo rozsah obrazovky, se zbělí a ořízne, přechody se vyhladí (σ 6 nm) */
const TAB = (() => {
  const t = [];
  for (let i = 370; i <= 720; i++) {
    const l = Math.max(412, Math.min(645, i)) /* za krajem platnosti přiblížení drží odstín */,
      [x, y, z] = [X(l), Y(l), Z(l)],
      c = [
        3.2406 * x - 1.5372 * y - 0.4986 * z,
        -0.9689 * x + 1.8758 * y + 0.0415 * z,
        0.0557 * x - 0.204 * y + 1.057 * z,
      ],
      n = Math.min(0, ...c) * 0.55,
      d = c.map((v) => Math.max(0, v - n));
    d[2] *= sat((600 - l) / 30); /* červená bez modré příměsi, jinak vypadá růžově */
    const m = Math.max(...d, 1e-6);
    t.push(d.map((v) => v / m));
  }
  return t.map((_, i) => {
    const o = [0, 0, 0];
    let s = 0;
    for (let k = -15; k <= 15; k++) {
      const q = t[Math.max(0, Math.min(t.length - 1, i + k))],
        w = Math.exp(-k * k * 0.0139);
      s += w;
      for (let j = 0; j < 3; j++) o[j] += w * q[j];
    }
    return o.map((v) => v / s);
  });
})();
/* barva vlnové délky v nanometrech, sRGB 0–255, nejjasnější složka vždy naplno (sílu si určí ten, kdo kreslí) */
export function barvaVlny(l) {
  const c = TAB[Math.round(Math.max(370, Math.min(720, l))) - 370],
    m = Math.max(...c);
  return c.map((v) => Math.round(255 * gama(v / m)));
}
/* kolik z téhle vlny vidí oko (0–1), stlačené pro obrazovku; na krajích duha vyzní do tmy */
export const vidi = (l) => Math.pow(sat(Y(l)), 0.17) * sat((l - 376) / 24) * sat((714 - l) / 40);
/* zář tělesa o teplotě T (Planck), 1 = nejvyšší hodnota mezi 380 a 700 nm */
export function zar(T) {
  const p = (l) => 1 / ((l / 500) ** 5 * (Math.exp(1.4388e7 / (l * T)) - 1));
  let m = 0;
  for (let l = OD; l <= DO; l += 5) m = Math.max(m, p(l));
  return (l) => p(l) / m;
}

/* čáry [vlnová délka ve vzduchu v nm, síla 0–1] */
export const VODIK = [
    [656.28, 1],
    [486.13, 0.62],
    [434.05, 0.36],
    [410.17, 0.24],
  ],
  PATA = [397.01, 0.16],
  MLHOVINA = [
    [656.28, 1],
    [658.35, 0.132],
    [500.68, 0.855],
    [495.89, 0.282],
    [486.13, 0.215],
    [434.05, 0.083],
    [410.17, 0.043],
    [587.56, 0.04],
  ];
export const balmer = (m) => (364.56 * m * m) / (m * m - 4); /* nm ve vzduchu, Balmer 1885: 3645,6 · m² / (m² − 2²) */

/* kde na obraze leží n pruhů pod sebou: na počítači dole uprostřed, na telefonu přes celou šířku */
export function mista(D, n) {
  const w = D.tel ? D.W - 34 : Math.min(D.W * 0.6, 1040),
    h = Math.round(D.tel ? 24 : Math.max(24, Math.min(44, D.H * 0.043))),
    mez = Math.round(D.tel ? 30 : Math.max(28, h * 0.95)),
    dno = D.H * 0.91 - (D.tel ? 66 : 52); /* pod stupnicí zůstane místo na dva řádky titulků nad lištou ovládání */
  return Array.from({ length: n }, (_, i) => ({
    x: (D.W - w) / 2,
    y: dno - h - (n - 1 - i) * (h + mez),
    w,
    h,
    dno,
    vel: D.tel ? 13 : 15,
  }));
}
export const kde = (l, x, w) => x + ((l - OD) / (DO - OD)) * w;
const rgba = (l, a) => {
  const [r, g, b] = barvaVlny(l);
  return `rgba(${r},${g},${b},${a.toFixed(3)})`;
};

/* tmavý pruh s měkkým okrajem, jako pohled do přístroje */
export function ram(g, x, y, w, h, a = 1) {
  if (a <= 0) return;
  g.save();
  g.globalAlpha = a;
  g.beginPath();
  g.roundRect(x - 5, y - 5, w + 10, h + 10, 6);
  g.fillStyle = 'rgba(2, 3, 7, 0.9)';
  g.fill();
  g.lineWidth = 1;
  g.strokeStyle = 'rgba(255, 236, 200, 0.2)';
  g.stroke();
  g.restore();
}
const MEZI = new Map(); /* hotové duhy podle klíče (barevný řádek 1 bod vysoký) */
/* souvislá duha: f(l) = síla 0–1; od, do_ = podíl šířky, který už svítí */
export function duha(g, klic, x, y, w, h, f, a = 1, od = 0, do_ = 1) {
  if (a <= 0 || do_ <= od) return;
  let c = MEZI.get(klic);
  if (!c) {
    c = document.createElement('canvas');
    c.width = 640;
    c.height = 1;
    const q = c.getContext('2d'),
      d = q.createImageData(640, 1);
    for (let i = 0; i < 640; i++) {
      const l = OD + ((i + 0.5) / 640) * (DO - OD),
        s = vidi(l) * Math.pow(sat(f(l)), 0.42),
        b = barvaVlny(l);
      d.data.set([b[0] * s, b[1] * s, b[2] * s, 255], i * 4);
    }
    q.putImageData(d, 0, 0);
    MEZI.set(klic, c);
  }
  g.save();
  g.globalAlpha = a;
  g.imageSmoothingEnabled = true;
  g.drawImage(c, od * 640, 0, (do_ - od) * 640, 1, x + od * w, y, (do_ - od) * w, h);
  okraje(g, x + od * w, y, (do_ - od) * w, h);
  g.restore();
}
/* pruh je nahoře a dole měkký, uprostřed nejjasnější */
function okraje(g, x, y, w, h) {
  const q = g.createLinearGradient(0, y, 0, y + h);
  q.addColorStop(0, 'rgba(2,3,7,0.72)');
  q.addColorStop(0.22, 'rgba(2,3,7,0.06)');
  q.addColorStop(0.5, 'rgba(2,3,7,0)');
  q.addColorStop(0.78, 'rgba(2,3,7,0.06)');
  q.addColorStop(1, 'rgba(2,3,7,0.72)');
  g.fillStyle = q;
  g.fillRect(x, y, w, h);
}
/* jedna svítící čára: bílé jádro, barva kolem a měkká záře */
export function cara(g, l, x, y, w, h, sila, a = 1) {
  if (a <= 0 || sila <= 0) return;
  const X0 = kde(l, x, w),
    s = Math.sqrt(sila) * a,
    v = Math.max(1.4, w / 640);
  g.save();
  g.globalCompositeOperation = 'lighter';
  for (const [r, al] of [
    [22 * v, 0.2],
    [7 * v, 0.5],
  ]) {
    const q = g.createLinearGradient(X0 - r, 0, X0 + r, 0);
    q.addColorStop(0, rgba(l, 0));
    q.addColorStop(0.5, rgba(l, Math.min(1, al * s)));
    q.addColorStop(1, rgba(l, 0));
    g.fillStyle = q;
    g.fillRect(X0 - r, y - h * 0.04, 2 * r, h * 1.08);
  }
  g.fillStyle = rgba(l, Math.min(1, 0.35 + s));
  g.fillRect(X0 - 1.5 * v, y, 3 * v, h);
  g.globalAlpha = Math.min(1, 0.75 * s);
  g.fillStyle = '#fff';
  g.fillRect(X0 - 0.5 * v, y + h * 0.05, v, h * 0.9);
  g.restore();
}
export const cary = (g, L, x, y, w, h, a = 1, kolik = (i) => 1) =>
  L.forEach(([l, s], i) => cara(g, l, x, y, w, h, s, a * kolik(i)));
/* tmavá čára v souvislé duze (světlo hvězdy) */
export function tma(g, l, x, y, w, h, sirka, a = 1) {
  const X0 = kde(l, x, w),
    r = Math.max(1.5, (sirka / (DO - OD)) * w);
  const q = g.createLinearGradient(X0 - r, 0, X0 + r, 0);
  q.addColorStop(0, 'rgba(2,3,7,0)');
  q.addColorStop(0.5, `rgba(2,3,7,${(0.94 * a).toFixed(3)})`);
  q.addColorStop(1, 'rgba(2,3,7,0)');
  g.fillStyle = q;
  g.fillRect(X0 - r, y, 2 * r, h);
}
/* stupnice pod pruhem: 400 až 700 nanometrů */
export function stupnice(D, x, y, w, a = 1, vel = 12) {
  if (a <= 0) return;
  const g = D.g;
  g.globalAlpha = a * 0.7;
  g.fillStyle = '#e9e2d2';
  for (let l = OD; l <= DO; l += 10) g.fillRect(kde(l, x, w) - 0.5, y, 1, l % 100 ? (l % 50 ? 3 : 5) : 8);
  g.globalAlpha = 1;
  for (const l of [400, 500, 600, 700])
    D.napis(l === 700 ? '700 nm' : String(l), kde(l, x, w), y + 8 + vel * 0.8, vel, {
      a: a * 0.85,
      zar: 'center',
      barva: '#e9e2d2',
    });
}
/* vlnka letící z bodu: krátký balík vln v barvě délky l; u = 0–1 podél cesty */
export function vlnka(g, x, y, smer, l, delka, vyska, a = 1, vln = 7) {
  if (a <= 0) return;
  const [r, gg, b] = barvaVlny(l),
    n = 70;
  g.save();
  g.translate(x, y);
  g.rotate(smer);
  g.globalCompositeOperation = 'lighter';
  g.lineCap = g.lineJoin = 'round';
  const cesta = () => {
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const u = i / n,
        o = Math.exp(-(((u - 0.5) / 0.24) ** 2));
      g[i ? 'lineTo' : 'moveTo']((u - 0.5) * delka, Math.sin(u * vln * TAU) * vyska * o);
    }
  };
  for (const [w, al] of [
    [11, 0.1],
    [5.5, 0.24],
    [2.2, 0.9],
  ]) {
    g.lineWidth = w;
    g.strokeStyle = `rgba(${r},${gg},${b},${al * a})`;
    cesta();
    g.stroke();
  }
  g.restore();
}

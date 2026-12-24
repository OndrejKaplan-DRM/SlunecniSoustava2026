// Soustava 200 – elektronový oblak (3.2): mlha s rozložením stavu 1s. Hustota |ψ|² ~ e^(−2r/a₀) sečtená podél pohledu je
// 2ρ·K₁(2ρ); lehké chuchvalce jen naznačují, že jde o mlhu, dvě vrstvy se proti sobě pomalu otáčejí. Obrázek se spočítá
// jednou a pak se jen kreslí (atom vodíku, atom zlata, oblak nad Václavským náměstím). Pro vyšší hladiny (P17) je hustota
// průměr přes všechny stavy téže hladiny, ten je kulový: ρ₂ = (R₂₀² + 3R₂₁²)/4, ρ₃ = (R₃₀² + 3R₃₁² + 5R₃₂²)/9. Klíče '2s' a '3s' jsou
// samotné kulové stavy se slupkami (struna v P17: u(r) = r·R(r) má tolik oblouků, kolikátá je hladina).
import { rng } from './bunka_kresba.js';

const S = 448,
  DOSAH = { 1: 3.2, 2: 11, 3: 24, '2s': 11, '3s': 24 } /* kam sahá obrázek, v poloměrech a₀ */,
  HOT = {};
const RO = {
  1: (r) => Math.exp(-2 * r),
  2: (r) => (0.5 * (1 - r / 2) ** 2 + (r * r) / 8) * Math.exp(-r),
  3: (r) =>
    ((4 / 27) * (1 - (2 * r) / 3 + (2 * r * r) / 27) ** 2 +
      (64 / 1458) * r * r * (1 - r / 6) ** 2 +
      (80 / 196830) * r ** 4) *
    Math.exp((-2 * r) / 3),
  '2s': (r) => (1 - r / 2) ** 2 * Math.exp(-r),
  '3s': (r) => (1 - (2 * r) / 3 + (2 * r * r) / 27) ** 2 * Math.exp((-2 * r) / 3),
};
const platno = (n) => {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  return c;
};
/* hustota sečtená podél pohledu jako tabulka (pro první hladinu 2ρK₁(2ρ)) */
const TAB = {};
function tabulka(n) {
  if (TAB[n]) return TAB[n];
  const t = [],
    dz = (0.025 * DOSAH[n]) / 3.2;
  for (let i = 0; i <= 64; i++) {
    const ro = (i / 64) * DOSAH[n];
    let s = 0;
    for (let k = 0; k < 240; k++) s += RO[n](Math.hypot(ro, (k + 0.5) * dz));
    t.push(s);
  }
  return (TAB[n] = t.map((v) => v / t[0]));
}

/* okraj a stred = barvy [r, g, b] řídkého okraje a hustého středu */
function obrazek(jm, okraj, stred, sem, n) {
  if (HOT[jm]) return HOT[jm];
  const HUST = tabulka(n);
  const c = platno(S),
    q = c.getContext('2d', { willReadFrequently: true }),
    r = rng(sem);
  q.fillStyle = '#000';
  q.fillRect(0, 0, S, S);
  q.globalCompositeOperation = 'lighter';
  q.imageSmoothingQuality = 'high';
  for (const [b, a] of [
    [7, 0.28],
    [15, 0.28],
    [31, 0.22],
    [63, 0.14],
    [127, 0.08],
  ]) {
    const m = platno(b),
      p = m.getContext('2d'),
      d = p.createImageData(b, b);
    for (let i = 0; i < b * b; i++) {
      d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = 255 * r();
      d.data[i * 4 + 3] = 255;
    }
    p.putImageData(d, 0, 0);
    q.globalAlpha = a;
    q.drawImage(m, -S * 0.12, -S * 0.12, S * 1.24, S * 1.24);
  }
  const d = q.getImageData(0, 0, S, S),
    p = d.data;
  for (let y = 0; y < S; y++)
    for (let x = 0; x < S; x++) {
      const i = (y * S + x) * 4,
        ro = (Math.hypot(x - S / 2 + 0.5, y - S / 2 + 0.5) / (S / 2)) * 3.2 /* vždy jako u první hladiny */,
        f = Math.min(63.999, (ro / 3.2) * 64),
        k = f | 0,
        h = ro >= 3.2 ? 0 : HUST[k] + (HUST[k + 1] - HUST[k]) * (f - k),
        sum = Math.min(1, Math.max(0, (p[i] / 255 - 0.3) / 0.4)),
        hrud = 1 - 0.75 * Math.exp(-ro * 1.6) /* uprostřed hladké, chuchvalce až dál */,
        a = Math.pow(h, 0.55) * (1 - hrud * 0.36 + hrud * 0.66 * sum) * Math.min(1, (3.2 - ro) / 1.1),
        u = Math.pow(h, 0.7);
      p[i] = okraj[0] + (stred[0] - okraj[0]) * u;
      p[i + 1] = okraj[1] + (stred[1] - okraj[1]) * u;
      p[i + 2] = okraj[2] + (stred[2] - okraj[2]) * u;
      p[i + 3] = 255 * Math.min(1, Math.max(0, a));
    }
  q.putImageData(d, 0, 0);
  return (HOT[jm] = c);
}
const BARVY = {
  modry: [
    [46, 92, 232],
    [176, 208, 255],
  ],
  zlaty: [
    [190, 112, 34],
    [255, 224, 160],
  ],
};
/* a0 = kolik bodů obrazovky měří a₀, a = krytí, sp = svislé zploštění (1 = koule), n = hladina 1 až 3, nebo '2s', '3s' */
export function kresliOblak(g, jm, x, y, a0, t, a, sp = 1, n = 1) {
  if (a <= 0.004) return;
  const [o, s] = BARVY[jm],
    R = a0 * DOSAH[n];
  g.save();
  g.globalCompositeOperation = 'lighter';
  g.translate(x, y);
  g.scale(1, sp);
  for (const [k, sem, w, b] of [
    ['a', 5, 0.021, 0.62],
    ['b', 23, -0.015, 0.55],
  ]) {
    g.save();
    g.rotate(t * w);
    g.globalAlpha = Math.min(1, a * b);
    const q = R * (1 + 0.012 * Math.sin(t * 0.8 + sem));
    g.drawImage(obrazek(jm + k + n, o, s, sem, n), -q, -q, 2 * q, 2 * q);
    g.restore();
  }
  g.restore();
}

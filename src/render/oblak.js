// Soustava 200 – elektronový oblak (3.2): mlha s rozložením stavu 1s. Hustota |ψ|² ~ e^(−2r/a₀) sečtená podél pohledu je
// 2ρ·K₁(2ρ); lehké chuchvalce jen naznačují, že jde o mlhu, dvě vrstvy se proti sobě pomalu otáčejí. Obrázek se spočítá
// jednou a pak se jen kreslí (atom vodíku, atom zlata, oblak nad Václavským náměstím).
import { rng } from './bunka_kresba.js';

const S = 448,
  DOSAH = 3.2 /* obrázek sahá do 3,2 a₀ */,
  HOT = {};
const platno = (n) => {
  const c = document.createElement('canvas');
  c.width = c.height = n;
  return c;
};
/* 2ρK₁(2ρ) jako tabulka: součet e^(−2√(ρ²+z²)) podél z */
const HUST = (() => {
  const t = [];
  for (let i = 0; i <= 64; i++) {
    const ro = (i / 64) * DOSAH;
    let s = 0;
    for (let k = 0; k < 240; k++) s += Math.exp(-2 * Math.hypot(ro, (k + 0.5) * 0.025));
    t.push(s * 0.05);
  }
  return t.map((v) => v / t[0]);
})();

/* okraj a stred = barvy [r, g, b] řídkého okraje a hustého středu */
function obrazek(jm, okraj, stred, sem) {
  if (HOT[jm]) return HOT[jm];
  const c = platno(S),
    q = c.getContext('2d', { willReadFrequently: true }),
    r = rng(sem);
  q.fillStyle = '#000';
  q.fillRect(0, 0, S, S);
  q.globalCompositeOperation = 'lighter';
  q.imageSmoothingQuality = 'high';
  for (const [n, a] of [
    [7, 0.28],
    [15, 0.28],
    [31, 0.22],
    [63, 0.14],
    [127, 0.08],
  ]) {
    const m = platno(n),
      p = m.getContext('2d'),
      d = p.createImageData(n, n);
    for (let i = 0; i < n * n; i++) {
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
        ro = (Math.hypot(x - S / 2 + 0.5, y - S / 2 + 0.5) / (S / 2)) * DOSAH,
        f = Math.min(63.999, (ro / DOSAH) * 64),
        k = f | 0,
        h = ro >= DOSAH ? 0 : HUST[k] + (HUST[k + 1] - HUST[k]) * (f - k),
        sum = Math.min(1, Math.max(0, (p[i] / 255 - 0.3) / 0.4)),
        hrud = 1 - 0.75 * Math.exp(-ro * 1.6) /* uprostřed hladké, chuchvalce až dál */,
        a = Math.pow(h, 0.55) * (1 - hrud * 0.36 + hrud * 0.66 * sum) * Math.min(1, (DOSAH - ro) / 1.1),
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
/* a0 = kolik bodů obrazovky měří a₀, a = krytí, sp = svislé zploštění (1 = koule) */
export function kresliOblak(g, jm, x, y, a0, t, a, sp = 1) {
  if (a <= 0.004) return;
  const [o, s] = BARVY[jm],
    R = a0 * DOSAH;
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
    g.drawImage(obrazek(jm + k, o, s, sem), -q, -q, 2 * q, 2 * q);
    g.restore();
  }
  g.restore();
}

// Soustava 200 – písečné duny (3.2). Tvar dun je z buněčného automatu větru a sypkého písku (Werner 1995, tools/krajina/duny.c):
// dlaždice 512 × 512 výšek po 5 m, která na sebe navazuje. Skládají se dvě měřítka – velké hřbety (draa) a na nich běžné duny.
// Kde písečné moře je: jasný žlutý písek na mapě Země v horké poušti, nebo jedno ze známých písečných moří (seznam ERGY).
import { AS } from '../core/asset.js';

const N = 512,
  A = 5; /* m na bod */
let M = null,
  slib = null;
/* mapa výšek (R = vyšší, G = nižší byte, 65535 = maximum v metrech v modrém kanálu prvního bodu… viz tools/krajina/duny.py) */
export function nactiDuny() {
  if (slib) return slib;
  slib = fetch(AS('krajina/duny.png'))
    .then((r) => {
      if (!r.ok) throw new Error('http');
      return r.blob();
    })
    .then((b) => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))
    .then((bm) => {
      const c = document.createElement('canvas');
      c.width = c.height = N;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(bm, 0, 0);
      const d = g.getImageData(0, 0, N, N).data,
        z = new Float32Array(N * N);
      for (let k = 0; k < z.length; k++) z[k] = ((d[k * 4] * 256 + d[k * 4 + 1]) / 65535) * d[k * 4 + 2];
      /* zmenšené verze pro dálku (průměr 2 × 2), ať řidší mřížka nedělá moaré */
      M = [z];
      for (let n = N / 2; n >= 8; n /= 2) {
        const p = M[M.length - 1],
          o = new Float32Array(n * n);
        for (let y = 0; y < n; y++)
          for (let x = 0; x < n; x++)
            o[y * n + x] =
              (p[y * 2 * n * 2 + x * 2] +
                p[y * 2 * n * 2 + x * 2 + 1] +
                p[(y * 2 + 1) * n * 2 + x * 2] +
                p[(y * 2 + 1) * n * 2 + x * 2 + 1]) /
              4;
        M.push(o);
      }
      return true;
    })
    .catch(() => false);
  return slib;
}
export const dunyJsou = () => !!M;

/* kubická B-spline (hladké svahy i zblízka), periodicky; u, v v bodech stupně l */
function spline(z, n, u, v) {
  const x = Math.floor(u),
    y = Math.floor(v),
    a = u - x,
    b = v - y,
    w = (t) => [
      ((1 - t) * (1 - t) * (1 - t)) / 6,
      (3 * t * t * t - 6 * t * t + 4) / 6,
      (-3 * t * t * t + 3 * t * t + 3 * t + 1) / 6,
      (t * t * t) / 6,
    ],
    p = w(a),
    q = w(b);
  let s = 0;
  for (let j = 0; j < 4; j++) {
    const r = ((((y + j - 1) % n) + n) % n) * n;
    let t = 0;
    for (let i = 0; i < 4; i++) t += p[i] * z[r + ((((x + i - 1) % n) + n) % n)];
    s += q[j] * t;
  }
  return s;
}
/* výška dlaždice (m) v bodě (x, y) metrů; d = nejmenší tvar, který mřížka v tom místě udrží */
function vzorek(x, y, d) {
  const l = Math.max(0, Math.min(M.length - 1.001, Math.log2(Math.max(1, d / (1.6 * A))))),
    k = Math.floor(l),
    t = l - k,
    s = (i) =>
      spline(M[i], N >> i, x / (A * (1 << i)) - 0.5 + 0.5 / (1 << i), y / (A * (1 << i)) - 0.5 + 0.5 / (1 << i));
  return t < 0.02 ? s(k) : s(k) * (1 - t) + s(k + 1) * t;
}
/* pasát: vítr vane k jihozápadu (na jižní polokouli k severozápadu); osa u = po větru */
const DV = Math.SQRT1_2;
/**
 * Duna v bodě (x východ, y sever, m); k = násobek výšky (1 běžné písečné moře), jih = jižní polokoule.
 * Vrací výšku v metrech; do out zapíše [výška malých dun 0–1, strmý závětrný svah 0–1].
 */
export function duna(x, y, d, k, jih, out) {
  const s = jih ? 1 : -1,
    u = -DV * x + s * DV * y,
    v = s * DV * x + DV * y,
    /* malé duny: na velkých hřbetech, výška roste s celkovou mohutností jen mírně */
    a = 0.62 + 0.2 * Math.min(k, 2),
    m = vzorek(u, v, d),
    /* velké hřbety: tatáž dlaždice 5,2× větší, pootočená a posunutá */
    u2 = (u * 0.94 - v * 0.34) / 5.2 + 911,
    v2 = (u * 0.34 + v * 0.94) / 5.2 + 377,
    V = vzorek(u2, v2, d / 5.2);
  if (out) {
    const e = Math.max(4, d);
    out[0] = Math.min(1, m / 26);
    out[1] = Math.max(0, Math.min(1, ((vzorek(u - e, v, d) - vzorek(u + e, v, d)) / (2 * e) - 0.22) / 0.25));
  }
  return a * m + 2.6 * k * V;
}

/* známá písečná moře: šířka, délka, půlrozsah ve stupních, mohutnost (1 = desítky m, 3 = přes 200 m); středy a rozsahy jsou
   zaokrouhlené, tvar dun je všude stejný model – ilustrace, ne mapa konkrétních dun */
const ERGY = [
  [20, 50.5, 3, 5, 1.9] /* Rub al-Chálí */,
  [28.3, 41, 1.1, 1.6, 1.5] /* An-Nafúd */,
  [30.5, 7, 2.2, 2.4, 2] /* Velký východní erg */,
  [30.5, 0.5, 1.2, 1.8, 1.6] /* Velký západní erg */,
  [31.15, -3.98, 0.14, 0.07, 2.2] /* Erg Chebbi */,
  [27, 26, 2.6, 1.3, 1.6] /* Velké písečné moře */,
  [27.3, 12.5, 0.9, 3, 1.6] /* Ubárí */,
  [24.8, 13.2, 1.2, 1.4, 1.8] /* Murzuk */,
  [25, -2.5, 2.5, 3.5, 1.2] /* Erg Chech */,
  [26.8, -6, 1.4, 2.2, 1.3] /* Iguidi */,
  [18.3, 12.2, 1.8, 3, 1.2] /* Bilma a Ténéré */,
  [24.4, 21, 1, 1.2, 1.2] /* Rabjána */,
  [28.3, 21.6, 1.6, 1, 1.2] /* Kalanšo */,
  [-24.8, 15.2, 1.7, 0.6, 3] /* Namib */,
  [22, 58.7, 0.8, 0.4, 2] /* Wahíba */,
  [30.3, 59.3, 0.9, 0.5, 2.8] /* Lút */,
  [38.8, 82.5, 1.8, 4.5, 1.6] /* Taklamakan */,
  [40.2, 102, 0.9, 1.6, 3.6] /* Badain-Džaran */,
  [38.2, 104.2, 0.8, 1, 1] /* Tengger */,
  [39.3, 60, 1.8, 4, 0.7] /* Karakum */,
  [42.3, 64, 1.2, 2, 0.6] /* Kyzylkum */,
  [45.2, 88, 0.9, 2, 0.6] /* Gurbantünggüt */,
  [27, 71, 1.2, 1.5, 0.9] /* Thár */,
  [-24.8, 137.3, 1.6, 1.4, 0.7] /* Simpsonova poušť */,
  [-20.5, 124.5, 1.5, 2, 0.6] /* Velká písečná poušť */,
  [32.82, -106.27, 0.18, 0.13, 0.4] /* White Sands */,
  [32.95, -115.1, 0.25, 0.12, 1.6] /* Algodones */,
  [31.9, -114.1, 0.35, 0.6, 1.5] /* Altar */,
  [37.75, -105.55, 0.09, 0.09, 2.4] /* Great Sand Dunes */,
];
/**
 * Písečné moře v místě: 0 žádné, jinak mohutnost dun. kg = třída podnebí (Köppen), barva = [r, g, b] mapy v místě (0–255).
 * Mimo seznam rozhoduje mapa: jasný, žlutý a jednolitý povrch horké pouště (BWh); štěrkové pláně jsou tmavší nebo šedší.
 */
export function ergV(lat, lon, kg, barva) {
  for (const [a, b, ra, rb, k] of ERGY) {
    const dl = ((((lon - b + 180) % 360) + 360) % 360) - 180;
    if (((lat - a) / ra) ** 2 + (dl / rb) ** 2 < 1) return k;
  }
  if (kg !== 4 || !barva) return 0;
  const [r, g, b] = barva,
    j = 0.3 * r + 0.59 * g + 0.11 * b;
  return j > 188 && j < 235 && r > 1.38 * b ? 1 : 0;
}

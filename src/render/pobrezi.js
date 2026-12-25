// Soustava 200 – skutečné pobřeží Země (3.3): vzdálenost od nejbližšího břehu moře nebo jezera v kterémkoli místě. Data počítá
// tools/krajina/pobrezi.py z Natural Earth 1:10m (volné dílo) do dist/krajina/pobrezi.webp: mapa čtverců 16 × 16 bodů a jen ty
// čtverce, kterými břeh prochází. Tvar břehu pod rozlišením dat (asi kilometr) doplňuje breh.js.
import { AS } from '../core/asset.js';
import I from '../data/pobrezi.json';

const DG = Math.PI / 180,
  KM = 111.195 /* kilometrů na stupeň šířky */,
  BW = I.W / I.B;
let D = null,
  slib = null;
export function nactiPobrezi(hotovo) {
  if (slib) return slib;
  slib = fetch(AS('krajina/pobrezi.webp'))
    .then((r) => {
      if (!r.ok) throw new Error('http');
      return r.blob();
    })
    .then((b) => createImageBitmap(b, { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }))
    .then((bm) => {
      /* po pruzích, ať plátno nezabere 30 MB naráz */
      const w = bm.width,
        v = new Uint8Array(w * bm.height),
        c = document.createElement('canvas'),
        P = 256;
      c.width = w;
      c.height = P;
      const g = c.getContext('2d', { willReadFrequently: true });
      for (let y = 0; y < bm.height; y += P) {
        const h = Math.min(P, bm.height - y);
        g.drawImage(bm, 0, y, w, h, 0, 0, w, h);
        const d = g.getImageData(0, 0, w, h).data;
        for (let k = 0; k < w * h; k++) v[y * w + k] = d[k * 4];
      }
      bm.close();
      const n = BW * (I.H / I.B),
        mapa = v.slice(0, n),
        por = new Int32Array(n);
      let q = 0;
      for (let k = 0; k < n; k++) por[k] = mapa[k] === 2 || mapa[k] === 3 ? q++ : -1;
      if (q !== I.n) throw new Error('pobrezi: jiný počet čtverců');
      D = { mapa, por, v, w };
      if (hotovo) hotovo();
      return true;
    })
    .catch(() => false);
  return slib;
}
export const pobreziJe = () => !!D;

/* kolik sloupců mřížky je v řádku y slitých do jednoho */
const slit = (y) => {
  const la = Math.abs(90 - ((Math.floor(y / I.B) + 0.5) * I.B * 180) / I.H);
  for (const [mez, k] of I.pasy) if (la < mez) return k;
  return 1;
};
function uzel(x, y) {
  const b = Math.floor(y / I.B) * BW + Math.floor(x / I.B),
    k = D.por[b];
  if (k < 0) return D.mapa[b] === 1 ? I.dosah : -I.dosah;
  const na = D.w / I.B,
    px = (k % na) * I.B + (x % I.B),
    py = I.hlava + Math.floor(k / na) * I.B + (y % I.B);
  return (D.v[py * D.w + px] - 128) * I.m;
}
/** Vzdálenost od břehu v metrech: + na souši, − na vodě, nejvýš ±4 km (dál už se jen ví, co tam je). Šířka a délka v radiánech. */
export function vzdBrehu(la, lo) {
  const fy = (0.5 - la / Math.PI) * I.H - 0.5,
    y0 = Math.floor(fy),
    ty = fy - y0;
  let s = 0;
  for (let j = 0; j < 2; j++) {
    const y = Math.max(0, Math.min(I.H - 1, y0 + j)),
      W = I.W / slit(y),
      fx = (((lo / (2 * Math.PI) + 0.5) % 1) + 1) * W - 0.5,
      x0 = Math.floor(fx),
      tx = fx - x0,
      a = uzel(((x0 % W) + W) % W, y),
      b = uzel((((x0 + 1) % W) + W) % W, y);
    s += (a + (b - a) * tx) * (j ? ty : 1 - ty);
  }
  return s;
}
/** Druh nejbližší vody: 'jezero' nebo 'more' (šířka a délka v radiánech). */
export function druhVody(la, lo) {
  const y = Math.max(0, Math.min(I.H - 1, Math.floor((0.5 - la / Math.PI) * I.H))),
    W = I.W / slit(y),
    x = Math.floor((((((lo / (2 * Math.PI) + 0.5) % 1) + 1) % 1) * W) % W),
    bx = Math.floor(x / I.B),
    by = Math.floor(y / I.B);
  let j = 0,
    m = 0;
  for (let b = -1; b <= 1; b++)
    for (let a = -1; a <= 1; a++) {
      const sl = W / I.B,
        t = D.mapa[Math.max(0, Math.min(I.H / I.B - 1, by + b)) * BW + ((((bx + a) % sl) + sl) % sl)],
        w = a || b ? 1 : 3;
      if (t >= 3) j += w;
      else if (t === 2 || t === 0) m += w;
    }
  return j > m ? 'jezero' : 'more';
}
/* směr do vnitrozemí (jednotkový [východ, sever]) z rozdílů vzdálenosti přes d km */
export function dovnitr(la, lo, d = 1.2) {
  const e = (d / KM) * DG,
    c = Math.max(0.02, Math.cos(la)),
    gx = vzdBrehu(la, lo + e / c) - vzdBrehu(la, lo - e / c),
    gy = vzdBrehu(la + e, lo) - vzdBrehu(la - e, lo),
    l = Math.hypot(gx, gy);
  return l > 1 ? [gx / l, gy / l] : null;
}
/** Nejbližší bod břehu k místu (stupně) do vzdálenosti mez km: { lat, lon, km } nebo null. */
export function najdiBreh(lat, lon, mez) {
  if (!D) return null;
  const S = (la, lo) => vzdBrehu(la * DG, lo * DG),
    s0 = S(lat, lon),
    na = s0 > 0,
    cl = (la) => Math.max(0.02, Math.cos(la * DG));
  let nej = null;
  /* v dosahu mapy je vzdálenost známá: jít proti sklonu; dál hledat po kružnicích a místo upřesnit půlením na spojnici */
  for (
    let r = Math.abs(s0) < I.dosah - 64 ? Math.max(0.5, (Math.abs(s0) / 1000) * 0.8) : 3.5;
    r <= mez * 1.02 && !nej;
    r += 1.1
  ) {
    const n = Math.max(24, Math.ceil((r * 2 * Math.PI) / 1.6));
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 2 * Math.PI,
        la = lat + (r * Math.cos(a)) / KM,
        lo = lon + (r * Math.sin(a)) / (KM * cl(lat));
      if (Math.abs(la) > 89.5 || S(la, lo) > 0 === na) continue;
      let p = 0,
        q = 1;
      for (let j = 0; j < 14; j++) {
        const m = (p + q) / 2;
        if (S(lat + (la - lat) * m, lon + (lo - lon) * m) > 0 === na) p = m;
        else q = m;
      }
      const km = r * q;
      if (!nej || km < nej.km) nej = { lat: lat + (la - lat) * q, lon: lon + (lo - lon) * q, km };
    }
  }
  if (nej) nej.lon = ((nej.lon + 540) % 360) - 180;
  return nej && nej.km <= mez ? nej : null;
}
/** Je do r km od místa (stupně) nějaká voda? A jak je tu pobřeží členité: 0 rovný písčitý břeh, 1 fjordy a ostrovy (podle délky břehu v okolí). */
export function okoliBrehu(lat, lon, r = 150) {
  if (!D) return null;
  const c = Math.max(0.03, Math.cos(lat * DG)),
    krok = 2.4;
  let voda = false,
    u = 0;
  for (let y = -r; y <= r && !voda; y += 12)
    for (let x = -r; x <= r; x += 12)
      if (
        Math.hypot(x, y) < r &&
        Math.abs(lat + y / KM) < 90 &&
        vzdBrehu((lat + y / KM) * DG, (lon + x / (KM * c)) * DG) < 3900
      ) {
        voda = true;
        break;
      }
  /* podíl bodů do 1,2 km od břehu v okruhu 17 km proti přímému břehu středem */
  const R = 17;
  let n = 0;
  for (let y = -R; y <= R; y += krok)
    for (let x = -R; x <= R; x += krok) {
      if (Math.hypot(x, y) > R) continue;
      n++;
      if (Math.abs(vzdBrehu((lat + y / KM) * DG, (lon + x / (KM * c)) * DG)) < 1200) u++;
    }
  const primy = (2 * R * 2.4) / (Math.PI * R * R);
  return { voda, clenitost: Math.max(0, Math.min(1, (u / n / primy - 1.15) / 1.1)) };
}

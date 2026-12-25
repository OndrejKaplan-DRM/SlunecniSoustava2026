// Soustava 200 – jezera a moře mimo Zemi (3.3): vzdálenost od břehu náhradní elipsy s nepravidelným okrajem (data/jezera.js).
// Stejné rozhraní jako skutečné pobřeží Země (pobrezi.js): vzd (m, + souš), dovnitr (směr na souš), najdi (nejbližší břeh), jmeno.
import { JEZERA } from '../data/jezera.js';
import { fbm } from './teren.js';
const DG = Math.PI / 180,
  zdroje = new Map();

/** Jezera tělesa id s poloměrem R (km), nebo null. */
export function jezeraTelesa(id, R) {
  if (!JEZERA[id]) return null;
  if (zdroje.has(id)) return zdroje.get(id);
  const L = JEZERA[id].map(([jmeno, la, lo, a, b, n], k) => ({
    jmeno,
    la: la * DG,
    lo: lo * DG,
    a: a * 1000,
    b: b * 1000,
    n: n * DG,
    k,
  }));
  /* poloha vůči středu jezera: vzdálenost po povrchu (m) a směr od severu – u pólu by rovinné souřadnice nestačily */
  const vuci = (J, la, lo, out) => {
    const d = lo - J.lo,
      s = Math.sin(J.la) * Math.sin(la) + Math.cos(J.la) * Math.cos(la) * Math.cos(d);
    out[0] = Math.acos(Math.max(-1, Math.min(1, s))) * R * 1000;
    out[1] = Math.atan2(
      Math.sin(d) * Math.cos(la),
      Math.cos(J.la) * Math.sin(la) - Math.sin(J.la) * Math.cos(la) * Math.cos(d)
    );
  };
  const p = [0, 0];
  let posl = L[0];
  /* vzdálenost od břehu (m): záporná na jezeře */
  const vzd = (la, lo) => {
    let n = Infinity;
    for (const J of L) {
      vuci(J, la, lo, p);
      if (p[0] - J.a * 1.3 > n) continue;
      const t = p[1] - J.n,
        c = Math.cos(t) / J.a,
        s = Math.sin(t) / J.b,
        rb = 1 / Math.hypot(c, s),
        /* sklon elipsy vůči paprsku ze středu: skutečná vzdálenost je kratší než rozdíl poloměrů */
        sk = Math.sin(t) * Math.cos(t) * (1 / (J.b * J.b) - 1 / (J.a * J.a)) * rb * rb,
        x = p[0] * Math.sin(p[1]),
        y = p[0] * Math.cos(p[1]),
        m = Math.min(1, J.b / 60000),
        d =
          (p[0] - rb) / Math.sqrt(1 + sk * sk) +
          m * 9000 * fbm(x / 42000, y / 42000, 701 + J.k, 3) +
          m * 1700 * fbm(x / 7000, y / 7000, 711 + J.k, 3);
      if (d < n) {
        n = d;
        posl = J;
      }
    }
    return n;
  };
  /* jednotkový směr [východ, sever] k souši */
  const dovnitr = (la, lo, km) => {
    const e = km / R,
      cl = Math.max(0.02, Math.cos(la)),
      x = vzd(la, lo + e / cl) - vzd(la, lo - e / cl),
      y = vzd(la + e, lo) - vzd(la - e, lo),
      l = Math.hypot(x, y);
    return l > 1e-6 ? [x / l, y / l] : null;
  };
  /* nejbližší břeh do max km: krok po kroku proti směru růstu vzdálenosti; { lat, lon, km } nebo null */
  const najdi = (lat, lon, max) => {
    let la = lat * DG,
      lo = lon * DG;
    for (let i = 0; i < 60; i++) {
      const d = vzd(la, lo);
      if (Math.abs(d) < 4) break;
      const g = dovnitr(la, lo, Math.max(0.05, Math.min(20, Math.abs(d) / 4000)));
      if (!g) {
        la += 0.02; /* přesně ve středu nemá směr */
        continue;
      }
      const k = 0.9 * d;
      la -= (g[1] * k) / 1000 / R;
      lo -= (g[0] * k) / 1000 / R / Math.max(0.02, Math.cos(la));
    }
    const s = Math.sin(lat * DG) * Math.sin(la) + Math.cos(lat * DG) * Math.cos(la) * Math.cos(lo - lon * DG),
      km = Math.acos(Math.max(-1, Math.min(1, s))) * R;
    return km <= max && Math.abs(vzd(la, lo)) < 400 ? { lat: la / DG, lon: lo / DG, km } : null;
  };
  const z = {
    vzd,
    dovnitr,
    najdi,
    /* jméno jezera, ke kterému patří bod */
    jmeno: (la, lo) => (vzd(la, lo), posl.jmeno),
  };
  zdroje.set(id, z);
  return z;
}

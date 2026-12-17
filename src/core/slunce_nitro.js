// Soustava 200 – nitro Slunce v číslech (3.1). Hodnoty z Modelu S (src/data/slunce_model.js) pro libovolnou hloubku a „litrový
// vzorek“: kolik váží, jak je horký, kolik v něm vzniká nového tepla a kolik tepla v sobě drží. Stejné funkce používá řez, ponor,
// sklenice v příběhu P01 i zkouška tools/test/t_pribehy.mjs, která jimi ověřuje každé číslo ve vyprávění.
import { MODEL, MODEL_R } from '../data/slunce_model.js';

export const R_KM = 695700; /* jmenovitý poloměr Slunce (IAU 2015, NSSDCA); model má 695 991 km */
export { MODEL_R };

/* vrstvy: hranice v poloměrech Slunce. Dno konvektivní zóny 0,713 R a „99 % výkonu do 0,25 R“ vycházejí z Modelu S. */
export const VRSTVY = [
  { id: 'jadro', od: 0, do: 0.25, n: 'jádro', co: 'tady se rodí všechno teplo a světlo' },
  { id: 'zareni', od: 0.25, do: 0.713, n: 'zářivá zóna', co: 'plyn stojí, teplo nese světlo' },
  { id: 'konvekce', od: 0.713, do: 1, n: 'konvektivní zóna', co: 'plyn se vaří' },
];
export const vrstvaV = (r) => VRSTVY.find((v) => r <= v.do) || VRSTVY[2];

const LOGY = [0, 1, 1, 1, 0, 0, 0, 1, 0]; /* které sloupce se interpolují v logaritmu */
export function nitro(r) {
  const x = Math.max(0, Math.min(1, r));
  let k = 0;
  while (k < MODEL.length - 2 && MODEL[k + 1][0] <= x) k++;
  const a = MODEL[k],
    b = MODEL[k + 1],
    u = (x - a[0]) / (b[0] - a[0] || 1);
  const h = (j) =>
    LOGY[j] && a[j] > 0 && b[j] > 0
      ? Math.exp(Math.log(a[j]) + (Math.log(b[j]) - Math.log(a[j])) * u)
      : a[j] + (b[j] - a[j]) * u;
  const o = { r: x, T: h(1), rho: h(2), p: h(3), X: h(4), Z: h(5), L: h(6), kap: h(7), eps: h(8) };
  o.Y = 1 - o.X - o.Z;
  return o;
}

/* jeden litr z hloubky r: hmotnost, teplota, tlak, výkon fúze, zásoba tepla, jak daleko v něm doletí světlo */
export function vzorek(r) {
  const n = nitro(r);
  return {
    ...n,
    kg: n.rho /* g/cm³ = kg/l */,
    C: n.T - 273.15,
    W: n.eps * n.rho * 1e3 * 1e-7 /* erg/(g·s) · g/cm³ · 1 000 cm³ → W */,
    J: 1.5 * n.p * 1e5 * 1e-3 /* tepelný pohyb plynu 3/2 · p · V */,
    draha: 10 / (n.kap * n.rho) /* střední volná dráha světla 1/(κρ), mm */,
    vrstva: vrstvaV(n.r),
    hloubka: (1 - n.r) * R_KM,
  };
}

/* srovnání použitá ve vyprávění (každé hlídá zkouška) */
export const CLOVEK = { W: 100, l: 75 }; /* dospělý v klidu: 83 W ve spánku, 120 W vsedě (OpenStax, tab. 7.5); 75 kg ≈ 75 l */
export const BAZEN_J = 2500 * 1000 * 4186 * 80; /* olympijský bazén 50 × 25 × 2 m, voda z 20 na 100 °C */

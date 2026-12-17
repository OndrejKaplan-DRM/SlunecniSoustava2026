// Soustava 200 – sluneční cyklus a skupiny skvrn (3.0).
// Počet skvrn podle skutečného čísla skvrn SILSO pro daný měsíc (src/data/slunce_ssn.js), mimo data ilustrace:
// tvar cyklu podle Hathaway, Wilson a Reichmann (1994) ve tvaru z Hathaway (2011, rov. 2–3), průměrná výška cyklů 1–24,
// Maunderovo minimum 1645–1715 skoro bez skvrn. Střední šířka skvrn: Hathaway (2011, rov. 4) λ = 28° · exp(−t / 90 měsíců).
// Skupiny vznikají náhodně (opakovatelně: stejné datum = stejné Slunce), žijí dny až měsíce; největší plocha je asi
// 10 MSH (milióntin polokoule) na den života (Gnevyšev–Waldmeierovo pravidlo, Petrovay a van Driel-Gesztelyi 1997).
// Rozdílná rotace skvrn ω = 14,38 − 2,77 sin²φ °/den (Newton a Nunn 1951) proti Carringtonově soustavě 14,1844 °/den.
// Sklon skupiny (Joyův zákon) a rozložení skvrn ve skupině jsou přiblížení, ne měření.
import { SSN_M0, SSN_M, SSN_Y0, SSN_Y, SSN_P, CYKLY, PRUMER_MAX } from '../data/slunce_ssn.js';

const DEG = Math.PI / 180;
export const rokJD = (jd) => 2000 + (jd - 2451545.0) / 365.25;
const hm = (k) => {
  let h = (k | 0) ^ 0x9e3779b9;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
function mulberry(a) {
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const gauss = (r) => Math.sqrt(-2 * Math.log(Math.max(1e-9, r()))) * Math.cos(2 * Math.PI * r());

// Hathaway (2011), rov. 2–3: tvar cyklu (t v měsících od začátku); b z výšky ve staré stupnici (verze 1 = 0,6 × verze 2)
const B = (Rmax) => 27.12 + 25.15 * Math.pow(100 / (0.6 * Rmax), 0.25);
const tvar = (mes, Rmax) => {
  const x = mes / B(Rmax);
  return x <= 0 ? 0 : (Rmax * 2 * x * x * x) / (Math.exp(x * x) - 0.71);
};
const C0 = CYKLY[0],
  CN = CYKLY[CYKLY.length - 1],
  DELKA = 11.0;
/* začátek cyklu, do kterého rok y patří, a délka předchozího cyklu (roky) */
export function zacatekCyklu(y) {
  if (y >= CN) {
    const k = Math.floor((y - CN) / DELKA);
    return { s: CN + k * DELKA, pred: k ? DELKA : CN - CYKLY[CYKLY.length - 2], cislo: 26 + k, data: false };
  }
  if (y < C0) {
    const k = Math.ceil((C0 - y) / DELKA);
    return { s: C0 - k * DELKA, pred: DELKA, cislo: 1 - k, data: false };
  }
  let i = CYKLY.length - 2;
  while (i > 0 && CYKLY[i] > y) i--;
  return { s: CYKLY[i], pred: i ? CYKLY[i] - CYKLY[i - 1] : DELKA, cislo: i + 1, data: true };
}
/* číslo skvrn (SILSO verze 2) pro rok y: měsíční data, roční data, předpověď NOAA, jinak ilustrace */
export function cisloSkvrn(y) {
  const mi = Math.floor((y - SSN_M0) * 12);
  if (mi >= 0 && mi < SSN_M.length) return SSN_M[mi];
  if (mi >= SSN_M.length && mi < SSN_M.length + SSN_P.length) return SSN_P[mi - SSN_M.length];
  if (y >= SSN_Y0 && y < SSN_M0) return SSN_Y[Math.floor(y - SSN_Y0)];
  const c = zacatekCyklu(y),
    mes = (y - c.s) * 12;
  let R = tvar(mes, PRUMER_MAX) + tvar(mes + c.pred * 12, PRUMER_MAX); // dobíhající předchozí cyklus
  R *= 0.75 + 0.5 * hm(mi); // měsíční rozptyl
  if (y >= 1645 && y < 1715) R *= 0.03; // Maunderovo minimum
  return Math.round(R);
}
/* stav cyklu pro kartu Slunce a výpravy */
export function cyklus(jd) {
  const y = rokJD(jd),
    c = zacatekCyklu(y),
    mes = (y - c.s) * 12;
  return {
    rok: y,
    R: cisloSkvrn(y),
    cislo: c.cislo,
    zacatek: c.s,
    mesic: mes,
    sirka: 28 * Math.exp(-mes / 90),
    zdroj:
      y >= SSN_M0 && Math.floor((y - SSN_M0) * 12) < SSN_M.length
        ? 'SILSO'
        : y >= SSN_Y0 && y < SSN_M0
          ? 'SILSO (roční)'
          : Math.floor((y - SSN_M0) * 12) < SSN_M.length + SSN_P.length && y > SSN_M0
            ? 'předpověď NOAA'
            : 'ilustrace',
  };
}
const ZPET = 110, // dní zpět (nejdelší život skupiny)
  OM_C = 14.1844; // °/den, Carringtonova rotace (hvězdná)
/* aktivní skupiny k datu jd: nejvýš max největších; lon/lat v soustavě Slunce (°), A = plocha skvrn (MSH),
   sklon (rad, kladně = vedoucí skvrna blíž rovníku na severu), rozestup = poloviční vzdálenost vedoucí a následující skvrny (rad) */
export function skupiny(jd, max = 24) {
  const out = [],
    d1 = Math.floor(jd);
  for (let d = d1 - ZPET; d <= d1; d++) {
    const y = rokJD(d + 0.5),
      lam = cisloSkvrn(y) / 57, // vzniků za den: ustálený počet skupin na celém Slunci ≈ R / 7
      r = mulberry(Math.floor(hm(d) * 4294967296) ^ 0x51ced);
    let k = 0;
    for (let p = 1, L = Math.exp(-lam); ; k++) {
      p *= r();
      if (p <= L || k > 12) break;
    }
    if (!k) continue;
    const c = zacatekCyklu(y),
      mes = (y - c.s) * 12;
    for (let j = 0; j < k; j++) {
      // všechna náhodná čísla vždy ve stejném pořadí (opakovatelnost)
      const tb = d + r(),
        zivot = Math.min(100, Math.exp(Math.log(5) + gauss(r))),
        Amax = 10 * zivot * (0.7 + 0.6 * r()),
        stara = mes < 24 && r() < 0.5 * (1 - mes / 24),
        sev = r() < 0.5 ? 1 : -1,
        g1 = gauss(r),
        lon0 = 360 * r(),
        g2 = gauss(r),
        seed = r(),
        vek = jd - tb;
      if (vek < 0 || vek > zivot) continue;
      const nab = Math.min(2.5, 0.2 * zivot),
        A = Amax * (vek < nab ? vek / nab : 1 - (vek - nab) / (zivot - nab));
      if (A < 3) continue;
      let lat = stara ? 28 * Math.exp(-(mes + c.pred * 12) / 90) + 2.5 * g1 : 28 * Math.exp(-mes / 90) + 5 * g1;
      lat = sev * Math.min(45, Math.max(1.5, Math.abs(lat)));
      const s2 = Math.sin(lat * DEG) ** 2,
        lon = lon0 + (14.38 - 2.77 * s2 - OM_C) * vek,
        sklon = (0.5 * Math.abs(lat) + 7 * g2) * DEG,
        roz = (1.0 + 4.0 * Math.sqrt(Amax / 500)) * DEG * (0.55 + 0.45 * Math.min(1, vek / nab));
      out.push({
        lat,
        lon,
        A,
        Amax,
        sklon: sev * sklon,
        roz,
        seed,
        n: Math.max(1, Math.min(14, Math.round(1 + A / 25))),
      });
    }
  }
  out.sort((a, b) => b.A - a.A);
  return out.slice(0, max);
}

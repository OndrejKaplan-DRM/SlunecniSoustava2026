// Soustava 200 – skladač Výprav vesmírem (3.0): z knihovny scén složí 100 dílů (mutace 001–100).
// Díl c patří tématu TEMATA[(c − 1) mod 25] ve variantě v = ⌊(c − 1) / 25⌋ (0–3), takže prvních 25 dílů projde všechna témata.
// Každý díl je let Sluneční soustavou: úvod tématu (příběh, otázka) → Slunce → planety po pořadí → za Neptun → pointa.
// Jádro (zastávky u Slunce a planet, asi třetina času) se říká pokaždé, ale jinou variantou – jinými slovy a s jiným
// srovnáním. Dvě třetiny jsou hloubkové scény tématu (připnuté k zastávce, kam patří) a jedna odbočka z jiného tématu,
// k tomu poznámky tématu u zastávek („a co voda tady?“), kvíz a případně herní mezihra. Všechno deterministicky z čísla dílu.
import { JADRO, PORADI } from '../data/vypravy/jadro.js';
import { TEMATA } from '../data/vypravy/temata.js';
import { ZDROJE } from '../data/vypravy/zdroje.js';

export { ZDROJE };

/* jednoduchý deterministický generátor (mulberry32) */
function rnd(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const NT = 25;
const R = (o) => (typeof o === 'string' ? { t: o } : o);
const odhad = (r) => Math.max(1.6, (r.s || r.t).length / 14) + 0.42; /* s, bez nahrávky */

function blok(id, druh, nazev, repliky, z, extra) {
  return Object.assign({ id, druh, nazev, r: repliky.map(R), z: z || [] }, extra || {});
}

const cache = new Map();
export function epizoda(c) {
  if (cache.has(c)) return cache.get(c);
  const ti = (c - 1) % NT,
    v = Math.floor((c - 1) / NT),
    T = TEMATA[ti];
  if (!T || !T.hloubky || !T.hloubky.length) return null;
  const r = rnd(c * 2654435761);
  const bloky = [];
  /* úvod a pointa: varianta podle čísla dílu */
  const uv = T.uvody[v % T.uvody.length];
  bloky.push(blok(T.id + '.uvod' + (v % T.uvody.length), 'uvod', T.nazev, uv.r, uv.z));
  /* hloubkové scény: dvě z tématu (každá varianta jiná dvojice), jedna odbočka z jiného hotového tématu */
  const H = T.hloubky,
    n = H.length;
  /* tři scény tématu s krokem 2 (při pěti scénách sdílí dvě varianty téhož tématu nejvýš jednu až dvě) */
  const vybrane = [];
  for (let k = 0; k < Math.min(3, n); k++) {
    const x = H[(v + 2 * k) % n];
    if (!vybrane.includes(x)) vybrane.push(x);
  }
  for (let k = 0; vybrane.length < Math.min(3, n) && k < n; k++) if (!vybrane.includes(H[k])) vybrane.push(H[k]);
  const a1 = vybrane[0];
  const jine = TEMATA.filter((x, k) => x && x.hloubky && x.hloubky.length && k !== ti);
  if (jine.length) {
    const J = jine[Math.floor(r() * jine.length)],
      o = J.hloubky[Math.floor(r() * J.hloubky.length)];
    if (o && !vybrane.includes(o)) vybrane.push(Object.assign({ odbocka: J.nazev }, o));
  }
  /* zastávky jádra po pořadí; hloubkové scény se vloží za svou zastávku (kotva) */
  const poznamky = T.u || {};
  let pozn = 0;
  for (const stop of PORADI) {
    const J = JADRO[stop];
    if (!J) continue;
    const vlastni = vybrane.filter((h) => (h.kotva || 'konec') === stop);
    const vynech = !!(T.bezJadra && T.bezJadra.includes(stop)); /* téma tu zastávku pokryje samo */
    if (J.varianty && !vynech) {
      const k = (v + ti * 3 + Math.floor(r() * 2)) % J.varianty.length,
        q = J.varianty[k];
      bloky.push(blok('jadro.' + stop + '.' + k, 'jadro', J.nazev, q.r, q.z));
    }
    if (poznamky[stop] && pozn < 4) {
      const p = poznamky[stop];
      bloky.push(blok(T.id + '.u.' + stop, 'most', J.nazev, Array.isArray(p) ? p : [p], T.zu && T.zu[stop]));
      pozn++;
    }
    for (const h of vlastni)
      bloky.push(blok(h.id, 'hloubka', h.nazev, h.r, h.z, { odbocka: h.odbocka, kotva: stop, hra: h.hra }));
  }
  for (const h of vybrane.filter((h) => !h.kotva || h.kotva === 'konec' || !PORADI.includes(h.kotva)))
    bloky.push(blok(h.id, 'hloubka', h.nazev, h.r, h.z, { odbocka: h.odbocka, hra: h.hra }));
  /* kvíz: dvě otázky tématu (střídají se podle varianty) */
  const K = T.kviz || [];
  for (let k = 0; k < Math.min(2, K.length); k++) {
    const q = K[(v * 2 + k) % K.length];
    bloky.push(blok(T.id + '.kviz' + ((v * 2 + k) % K.length), 'kviz', 'Kvíz', [], q.z, { kviz: q }));
  }
  if (T.hra) bloky.push(blok(T.id + '.hra', 'hra', T.hra.nazev, T.hra.r, T.hra.z, { hra: T.hra.id }));
  const fi = T.finale[v % T.finale.length];
  bloky.push(blok(T.id + '.finale' + (v % T.finale.length), 'finale', 'Pointa', fi.r, fi.z));
  const e = {
    c: String(c).padStart(3, '0'),
    cislo: c,
    tema: T.id,
    nazev: T.nazev,
    podtitul: a1.nazev,
    popis: T.popis,
    pro: T.pro || 'vsichni',
    zaver: T.zaver,
    bloky,
  };
  e.min = bloky.reduce((x, b) => x + b.r.reduce((y, q) => y + odhad(q), 0) + (b.kviz ? 22 : 0), 0) / 60;
  cache.set(c, e);
  return e;
}

export function seznam() {
  const o = [];
  for (let c = 1; c <= 100; c++) {
    const T = TEMATA[(c - 1) % NT];
    const ok = !!(T && T.hloubky && T.hloubky.length);
    const e = ok ? epizoda(c) : null;
    o.push({
      c: String(c).padStart(3, '0'),
      ok,
      nazev: T ? T.nazev : 'Připravuje se',
      podtitul: e ? e.podtitul : '',
      pro: T ? T.pro || 'vsichni' : 'vsichni',
      min: e ? e.min : 0,
    });
  }
  return o;
}

/* všechny repliky všech dílů (pro namlouvání a zkoušky) */
export function vsechnyRepliky() {
  const m = new Map();
  for (let c = 1; c <= 100; c++) {
    const e = epizoda(c);
    if (!e) continue;
    for (const b of e.bloky) {
      for (const q of b.r) m.set(q.s || q.t, q);
      if (b.kviz) {
        m.set(b.kviz.qs || b.kviz.q, { t: b.kviz.q, s: b.kviz.qs });
        for (const p of ['Správně!', 'Přesně tak!', 'Výborně!', 'Odpověď zní:', 'Tentokrát ne.'])
          m.set(p + ' ' + b.kviz.vysv, { t: p + ' ' + b.kviz.vysv });
      }
    }
  }
  return [...m.values()];
}

// Soustava 200 – akce příběhu P15 Buňka, která nikdy neumřela (3.1). Ilustrace v render/bunka_scena.js (mikroskop na kůži,
// zastávky na niti, mladá Země, strom života), přístroje v bunka_hud.js (tip buňky, hodiny délky dne); kalendář vesmíru
// a nit v něm sdílí s V1 (slza_hud.js). Jména akcí: kuze, rod, den, pocatek, strom, prolog; tip:bunka a tip:bunka_odpoved
// obsluhuje pribeh_akce.js. Každá akce má rychlou podobu (skok na kapitolu) a úklid v cisto().
import { createBunkaHud } from './bunka_hud.js';
import { createBunkaScena } from '../../render/pribehy/bunka_scena.js';

/* značky kalendáře P15: [id, stáří v letech, popisek] (prameny v src/data/vypravy/zdroje.js) */
const ZNACKY = [
  ['luca', 4.2e9, 'LUCA'],
  ['oceany', 4.404e9, 'oceány'],
  ['goe', 2.43e9, 'kyslík ve vzduchu'],
  ['jadro', 1.64e9, 'buňky s jádrem'],
  ['kambrium', 538.8e6, 'kambrium'],
  ['nohy', 395e6, 'nohy s prsty'],
  ['perm', 251.902e6, 'vymírání'],
  ['dopad', 66.04e6, 'dopad'],
];
const USEKY = {
  druhohory: [251.902e6, 66.04e6, 'rgba(120, 200, 140, 0.6)'],
  snehova: [717e6, 635e6, 'rgba(235, 245, 255, 0.8)'],
  nuda: [2e9, 1e9, 'rgba(140, 180, 240, 0.55)'],
};
/* zastávky na niti: sc = obrázek, zn = značky, us = úseky, k = kurzor (stáří v letech), za = doba jízdy kurzoru v ms */
const ROD = {
  zpet1: { sc: 'zpet1' },
  rodice: { sc: 'rodice' },
  kalendar: { sc: 'kalendar', nit: 'zpet' },
  zeme: { sc: 'zeme', zn: ['zeme'], k: 4.54e9, za: 2600 },
  zpet: { sc: 'zpet', nit: 'zpet' },
  lide: { sc: 'lide', zn: ['lide'], k: 3e5, za: 900 },
  savec: { sc: 'savec', us: ['druhohory'], k: 160e6, za: 1800 },
  ptaci: { sc: 'ptaci' },
  ryba: { sc: 'ryba', zn: ['nohy'], k: 395e6, za: 1800 },
  stopy: { sc: 'stopy' },
  kambrium: { sc: 'kambrium', zn: ['kambrium'], k: 538.8e6, za: 1600 },
  rybka: { sc: 'rybka', k: 518e6, za: 800 },
  led: { sc: 'led', us: ['snehova'], k: 680e6, za: 1600 },
  nuda: { sc: 'nuda', us: ['nuda'], k: 1.5e9, za: 2600 },
  jadro: { sc: 'jadro', zn: ['jadro'], k: 1.64e9, za: 1200 },
  mito: { sc: 'mito' },
  kyslik: { sc: 'kyslik', zn: ['goe'], k: 2.43e9, za: 2400 },
  luca: { sc: 'luca', zn: ['luca'], k: 4.2e9, za: 3200 },
  vse: { sc: 'vse' },
  jine: { sc: 'jine' },
  vpred: { sc: 'vpred', nit: 'cela', zn: ['luca'], k: 680e6, za: 4200 },
  krize_led: { sc: 'krize_led', us: ['snehova'], k: 680e6, za: 600 },
  krize_perm: { sc: 'krize_perm', zn: ['perm'], k: 251.902e6, za: 2200 },
  krize_nora: { sc: 'krize_nora', zn: ['perm'], k: 251.902e6, za: 1 },
  krize_dopad: { sc: 'krize_dopad', zn: ['dopad'], k: 66.04e6, za: 1800 },
  krize_savec: { sc: 'krize_savec', zn: ['dopad'], k: 66.04e6, za: 1 },
  prst: { sc: 'prst', k: 0, za: 1800 },
};
/* mladá Země: kurzor kalendáře na době obrázku */
const POCATEK = { zeme: 4.35e9, oceany: 4.404e9, lava: 4.48e9, srazka: 4.51e9, mesic: 4.51e9 };
export const AKCE_P15 = {
  ROD,
  POCATEK,
  KUZE: ['1', 'povrch', 'spodni', 'deleni', 'obnova', 'nit', '0'],
  JARO: ['rano', 'zpatky', 'dalka', 'slapy', 'nehty', 'koral', '0'],
};

export function createBunkaAkce(S, SL) {
  const H = createBunkaHud(),
    Z = createBunkaScena(S),
    K = SL.H; /* kalendář vesmíru z V1 */
  const pred = S.zakryto;
  S.zakryto = () => !!((pred && pred()) || Z.kryje()); /* engine pod celoobrazovou ilustrací svět nekreslí */
  S.zakrytoVolne = () => Z.volna(); /* strom života si posluchač otáčí: příběh na něj počká */
  let znackyHotove = false;
  const pripravZnacky = () => {
    if (znackyHotove) return;
    znackyHotove = true;
    for (const [id, st, t] of ZNACKY) K.znackaNova(id, st, t);
  };
  const scena = (rez, f, rychle) => {
      Z.zapni(rez, f, rychle);
      K.ilu(true, Z.stitek());
    },
    zhasni = (rychle) => {
      Z.vypni(rychle);
      K.ilu(false);
    };
  const DEN_ZUSTAVA = new Set(['nuda', 'jadro', 'mito']);
  const X = {
    /* jarní okno, Měsíc ve skutečné vzdálenosti, slapy, nehty a korál */
    jaro(x, rychle) {
      const f = x.a[0];
      if (f === '0') return zhasni(rychle);
      scena('jaro', f, rychle);
    },
    kuze(x, rychle) {
      const f = x.a[0];
      if (f === '0') return zhasni(rychle);
      scena('kuze', f, rychle);
    },
    rod(x, rychle) {
      const f = x.a[0];
      if (f === '1') return scena('rod', 'retez', rychle); /* buňka z buňky: dělení za dělením */
      if (f === '0') return (zhasni(rychle), K.nit(''));
      const o = ROD[f];
      if (!o) return;
      pripravZnacky();
      if (!DEN_ZUSTAVA.has(f)) H.denVypni(); /* 19 hodin platí jen pro nudnou miliardu (2–1 mld. let) */
      if (o.sc) scena('rod', o.sc, rychle);
      if (o.nit) K.nit(o.nit);
      if (o.k !== undefined || o.zn || o.us) K.kal(true);
      for (const id of o.zn || []) K.znacka(id);
      for (const id of o.us || []) K.usek(id, USEKY[id][0], USEKY[id][1], true, USEKY[id][2]);
      if (f === 'vpred') K.kurzor(K.den(4.2e9)); /* cesta dopředu začíná u LUCA */
      if (o.k !== undefined) K.kurzor(o.k ? K.den(o.k) : 365, rychle ? 0 : o.za);
    },
    pocatek(x, rychle) {
      const f = x.a[0];
      if (f === '0') return zhasni(rychle);
      pripravZnacky();
      H.denVypni(); /* hodiny dne ukáže až vznik Měsíce (den:5 za akcí) */
      scena('pocatek', f, rychle);
      K.kal(true);
      if (f === 'oceany') K.znacka('oceany');
      if (f === 'zeme') K.znacka('zeme');
      if (POCATEK[f]) K.kurzor(K.den(POCATEK[f]), rychle ? 0 : 1600);
    },
    den(x, rychle) {
      const f = x.a[0];
      if (f === '0') return (H.denVypni(), K.kal(false));
      if (f === '5-24') {
        /* od vzniku Měsíce k dnešku: hodiny i kalendář běží spolu */
        K.kal(true);
        K.nit('');
        K.kurzor(K.den(4.51e9));
        K.kurzor(365, rychle ? 0 : 7000);
        return H.den(24, rychle ? 0 : 7000, 5);
      }
      H.den(+f, rychle ? 0 : 1600);
    },
    strom(x, rychle) {
      const f = x.a[0];
      if (f === '0') return zhasni(rychle);
      H.denVypni();
      K.kal(false);
      scena('strom', f, rychle);
    },
    prolog(x, rychle) {
      scena('rod', 'prolog', rychle); /* znělka „Všechno začíná“, desetivteřinová verze společného prologu */
    },
  };
  return {
    X,
    H,
    Z,
    krok(now) {
      H.krok(now);
      Z.krok(now);
    },
    cisto() {
      H.cisto();
      Z.cisto();
    },
    konec: () => Z.konec(),
    ceka: () => H.ceka(),
    novy: () => H.novy(),
    preskoc: () => H.preskoc(),
    klik: (e) => Z.klik(e),
  };
}

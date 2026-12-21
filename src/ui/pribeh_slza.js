// Soustava 200 – akce příběhu P14 Slza stará 13,8 miliardy let (3.1). Přístroje jsou v slza_hud.js (kapka, tip, kalendář
// vesmíru, tabulka původu, misky, počítadlo), celoobrazové ilustrace v render/slza_scena.js (lupa, pec, hvězda, mračno,
// koloběh). Jména akcí: slza, lupa, pec, hvezda, mracno, kolobeh, puvod, misky, slzy, kalendar; tip:slza a tip:vysledek
// obsluhuje pribeh_akce.js (sdílí akci tip s P01). Každá akce má rychlou podobu (skok na kapitolu) a úklid v cisto().
import { createSlzaHud } from './slza_hud.js';
import { createSlzaScena } from '../render/slza_scena.js';

export function createSlzaAkce(S) {
  const H = createSlzaHud(),
    Z = createSlzaScena(S);
  S.zakryto = () => Z.kryje(); /* engine pod celoobrazovou ilustrací svět nekreslí */
  const scena = (rez, f, rychle) => {
      Z.zapni(rez, f, rychle);
      H.ilu(true);
    },
    zhasni = (rychle) => {
      Z.vypni(rychle);
      H.ilu(false);
    },
    obraz = (rez) => (x, rychle) => (x.a[0] === '0' ? zhasni(rychle) : scena(rez, x.a[0], rychle));
  const X = {
    slza(x) {
      H.kapka(x.a[0] !== '0');
    },
    lupa(x, rychle) {
      obraz('lupa')(x, rychle);
    },
    pec(x, rychle) {
      obraz('pec')(x, rychle);
    },
    hvezda(x, rychle) {
      obraz('hvezda')(x, rychle);
    },
    mracno(x, rychle) {
      obraz('mracno')(x, rychle);
    },
    kolobeh(x, rychle) {
      obraz('kolobeh')(x, rychle);
    },
    puvod(x) {
      H.puvod(x.a[0]);
    },
    misky(x) {
      H.misky(x.a[0] !== '0');
    },
    slzy(x, rychle) {
      H.pocitadlo(x.a[0] !== '0', rychle);
    },
    kalendar(x, rychle) {
      const k = x.a[0],
        za = (ms) => (rychle ? 0 : ms);
      if (k === '0') return (H.kal(false), H.lupa(false));
      H.kal(true);
      if (k === '1') return H.kurzor(365);
      if (k === 'dnes') return (H.znacka('dnes'), H.lupa(false), H.kurzor(365, za(1600)));
      if (k === 'dejiny') return H.lupa(true, ['pismo']);
      if (k === 'zeme')
        return (
          H.lupa(true, ['pismo', 'lide']),
          H.znacka('zeme')
        ); /* lidé jen v lupě dne – v pásu splývají s dneškem */
      if (k === 'zpet') return (H.lupa(false), H.kurzor(0, za(4200)));
      if (k === 'zacatek') return (H.znacka('trsk'), H.lupa(false), H.kurzor(0, za(1400)));
      if (k === 'kyslik') return (H.znacka('kyslik'), H.naZnacku('kyslik', za(1800)));
      if (k === 'mracno') return (H.znacka('mracno'), H.naZnacku('mracno', za(2400)));
      if (k === 'slunce') return (H.znacka('slunce'), H.naZnacku('slunce', za(2000)));
      /* hvězdy, které uvařily kyslík: pruh od prvních hvězd po Slunce, kurzor po něm přejede zpátky k lednu */
      if (k === 'hvezdy') return (H.pruhHvezd(true), H.znacka('kyslik'), H.kurzor(H.den(13.587e9), za(3200)));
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
    ceka: () => H.ceka(),
    novy: () => H.novy(),
    preskoc: () => H.preskoc(),
  };
}

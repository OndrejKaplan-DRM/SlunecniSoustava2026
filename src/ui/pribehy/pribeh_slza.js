// Soustava 200 – akce příběhu P14 Slza stará 13,8 miliardy let (3.2). Přístroje jsou v slza_hud.js (tip, kalendář vesmíru,
// tabulka původu), celoobrazové ilustrace v render/slza_scena.js. Jména akcí = jména scén: okno a lupa (zimní okno, slza a cesta
// dovnitř), rok, pec, pole, hvezda, mracno, kolobeh, stari; k tomu puvod a kalendar; tip:slza a tip:odpoved obsluhuje
// pribeh_akce.js (sdílí akci tip s P01). Každá akce má rychlou podobu (skok na kapitolu) a úklid v cisto().
import { createSlzaHud } from './slza_hud.js';
import { createSlzaScena } from '../../render/pribehy/slza_scena.js';

/* fáze scén (stejný seznam hlídá tools/test/t_pribehy.mjs) */
export const SCENY = {
  okno: ['zima', 'kapka', 'domov', 'svetlo'],
  lupa: ['slza', 'molekuly', 'trojice', 'pocet', 'deuterium', 'pomer', 'pamatuj'],
  rok: ['1', 'leden', 'dnes', 'den', 'dejiny', 'zeme', 'zpet'],
  pec: ['1', 'rozpinani', 'castice', 'rozbiti', 'deuterium', 'helium', 'konec', 'vysledek'],
  pole: ['pec', 'srovnani'],
  hvezda: ['1', 'galaxie', 'vybuch', 'kyslik', 'tvuj', 'slza', 'spali'],
  mracno: ['1', 'zrna', 'deuterium', 'disk', 'clanek', 'podil', 'tvoje'],
  kolobeh: ['1', 'lide', 'miliardy', 'rozmichane', 'odhad', 'bilion', 'nikdo'],
  stari: ['otazka', 'slza', 'voda', 'kyslik', 'vodik', 'konec'],
};

export function createSlzaAkce(S) {
  const H = createSlzaHud(),
    Z = createSlzaScena();
  Z.K.tip = () => H.tip; /* odpověď označí tip posluchače */
  S.zakryto = () => Z.kryje(); /* engine pod celoobrazovou ilustrací svět nekreslí */
  /* okno a lupa jsou jedna scéna, aby kamera mohla plynule vjet do slzy */
  const scena = (jm) => (x, rychle) => {
    if (x.a[0] === '0') {
      Z.vypni(rychle);
      H.ilu(false);
      return;
    }
    const f = jm === 'lupa' && x.a[0] === 'slza' ? 'lupa' : x.a[0];
    Z.zapni(jm === 'lupa' ? 'okno' : jm, f, rychle);
    H.ilu(true, Z.stitek());
  };
  const X = {
    puvod(x) {
      H.puvod(x.a[0]);
    },
    kalendar(x, rychle) {
      const k = x.a[0],
        za = (ms) => (rychle ? 0 : ms);
      if (k === '0') return H.kal(false);
      H.kal(true);
      if (k === '1') return H.kurzor(365);
      if (k === 'dnes') return (H.znacka('dnes'), H.kurzor(365, za(1600)));
      if (k === 'dejiny') return H.znacka('dnes');
      if (k === 'zeme') return H.znacka('zeme');
      if (k === 'zpet') return H.kurzor(0, za(2700));
      if (k === 'zacatek') return (H.znacka('trsk'), H.kurzor(0, za(1400)));
      if (k === 'kyslik') return (H.znacka('kyslik'), H.naZnacku('kyslik', za(1800)));
      if (k === 'mracno') return (H.znacka('mracno'), H.naZnacku('mracno', za(2400)));
      if (k === 'slunce') return (H.znacka('slunce'), H.naZnacku('slunce', za(2000)));
      /* hvězdy, které uvařily kyslík: pruh od prvních hvězd po Slunce, kurzor po něm přejede zpátky k lednu */
      if (k === 'hvezdy') return (H.pruhHvezd(true), H.znacka('kyslik'), H.kurzor(H.den(13.587e9), za(3200)));
    },
  };
  for (const jm of Object.keys(SCENY)) X[jm] = scena(jm);
  return {
    X,
    H,
    Z,
    krok(now) {
      H.krok(now);
      Z.krok(now);
      if (Z.on) H.ilu(true, Z.stitek());
    },
    cisto() {
      H.cisto();
      Z.cisto();
    },
    konec() {
      Z.konec();
    },
    ceka: () => H.ceka(),
    novy: () => H.novy(),
    preskoc: () => H.preskoc(),
  };
}

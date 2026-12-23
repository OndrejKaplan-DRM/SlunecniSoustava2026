// Soustava 200 – akce příběhu P01 Slunce nespěchá: okno, u kterého příběh začíná a končí (3.2). Krajinu, fotony a neutrina
// kreslí render/svit_okno.js; tady je sled fází, zvuk dopadu a předání obrazu enginu: „pozpatku“ přezáří okno do bíla a z bílé
// vystoupí Země, od které se letí po paprsku zpátky ke Slunci (zpet:start).
import { createSprava } from '../../render/pribehy/sprava_scen.js';
import { createSvit, uklidSvit } from '../../render/pribehy/svit_okno.js';
import { uvolni } from '../../render/pribehy/obrazky.js';

export const AKCE_P01 = {
  SVIT: 'rano foton miliardy cesta pozpatku domu dopad neutrina palec pulnoc konec 0'.split(' '),
};
/* kdy foton dopadne na tvář (ms od začátku fáze) – stejně jako v render/svit_okno.js */
const DOPAD = { foton: 1600, dopad: 1750, domu: 2550 };

/* SL = přístroje P14 (štítek „ilustrace“ je společný), zpetStart(rychle) = začátek letu ke Slunci, zvuk(jméno) */
export function createSvitAkce(S, SL, zpetStart, zvuk) {
  const Z = createSprava({
    id: 'sv-sc',
    REZ: { svit: createSvit },
    predpona: 'p01_',
    obrazy: ['svit', 'noc', 'svit_m', 'palec', ':pano_nic'],
    uklid() {
      uklidSvit();
      uvolni('pano_');
    },
  });
  const pred = S.zakryto;
  S.zakryto = () => !!((pred && pred()) || Z.kryje()); /* engine pod celoobrazovou ilustrací svět nekreslí */
  let cas = [];
  const pozdeji = (f, ms) => cas.push(setTimeout(f, ms)),
    zrus = () => {
      cas.forEach(clearTimeout);
      cas = [];
    },
    zhasni = (rychle) => {
      Z.vypni(rychle);
      SL.H.ilu(false);
    };
  const X = {
    svit(x, rychle) {
      const f = x.a[0];
      zrus();
      if (f === '0') return zhasni(rychle);
      if (f === 'pozpatku' && rychle) return (zhasni(true), zpetStart(true));
      Z.zapni('svit', f, rychle);
      SL.H.ilu(true, Z.stitek());
      if (f === 'pozpatku') pozdeji(() => (zhasni(false), zpetStart(false)), 1650);
      else if (DOPAD[f] && !rychle) pozdeji(() => zvuk('pip'), DOPAD[f]);
    },
  };
  return {
    X,
    Z,
    krok: Z.krok,
    cisto() {
      zrus();
      Z.cisto();
    },
    konec() {
      zrus();
      Z.konec();
    },
  };
}

// Soustava 200 – ilustrace příběhu P16 Kulička na Václaváku (3.1, od 3.2 přes společného správce scén): zimní okno s Jupiterem
// a dlaní (atom_okno.js, F-ATO-06), řády dolů ke atomu a atom s jádrem (atom_mikro.js, F-ATO-01), Rutherfordova laboratoř se
// zlatou fólií (atom_folie.js, F-ATO-02), atom velký jako Václavské náměstí (atom_namesti.js, F-ATO-03), kostka cukru a dotek
// zblízka (atom_dotek.js, F-ATO-04 a 05). Konec dílu nad celou Sluneční soustavou kreslí atom_soustava.js (vrstva #at-ov).
import { createSprava } from './sprava_scen.js';
import { uvolni } from './obrazky.js';
import { createOknoAtom, uklidOknoAtom } from './atom_okno.js';
import { createRady } from './atom_mikro.js';
import { createFolie } from './atom_folie.js';
import { createNamesti } from './atom_namesti.js';
import { createCukr, createDotek } from './atom_dotek.js';
import { createSoustava } from './atom_soustava.js';

export function createAtomScena(S) {
  const Z = createSprava({
      id: 'at-sc',
      REZ: {
        okno: createOknoAtom,
        rady: createRady,
        folie: createFolie,
        namesti: createNamesti,
        cukr: createCukr,
        dotek: createDotek,
      },
      predpona: 'p16_',
      obrazy: [
        ':pano_noc',
        'dlan',
        'mlha',
        'bunky',
        'dna',
        'lab',
        'thomson',
        'granat',
        'papir0',
        'papir1',
        'mesto',
        'mesto_m',
        'kulicka',
        'shora0',
        'shora1',
        'shora2',
        'shora3',
        'zlato',
        'bakterie',
        'zeme',
        'cukr',
      ],
      uklid() {
        uklidOknoAtom();
        uvolni('pano_');
      },
    }),
    bod = createSoustava(S),
    { krok, cisto, konec } = Z;
  Z.bod = bod;
  Z.s = () => Z.cur && Z.cur.s;
  Z.krok = (now) => (krok(now), bod.krok(now));
  Z.cisto = () => (cisto(), bod.zapni(''));
  Z.konec = () => (konec(), bod.zapni(''));
  return Z;
}

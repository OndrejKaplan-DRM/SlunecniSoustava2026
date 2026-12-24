// Soustava 200 – celoobrazové scény příběhu P02 Slunce o půlnoci (3.2): noční okno ze skutečného panoramatu (neu_okno.js),
// cesta neutrina Zemí a Slunce v neutrinech (neu_zeme.js), hora a nádrž Super-Kamiokande (neu_nadrz.js), snímek z teček
// (neu_snimek.js), nástěnka s podezřelými (neu_deska.js) a koule SNO se třemi druhy neutrin (neu_koule.js). Plátno a střídání
// scén drží sprava_scen.js. Předlohy a jejich autoři: zdroje/ILUSTRACE.md.
import { createSprava } from './sprava_scen.js';
import { uvolni } from './obrazky.js';
import { createOknoNoc, uklidOkno } from './neu_okno.js';
import { createZemeRez } from './neu_zeme.js';
import { createNadrz } from './neu_nadrz.js';
import { createSnimekScena } from './neu_snimek.js';
import { createDeska } from './neu_deska.js';
import { createKoule } from './neu_koule.js';

export const createNeutrinaScena = () =>
  createSprava({
    id: 'ne-sc',
    REZ: {
      noc: createOknoNoc,
      zeme: createZemeRez,
      nadrz: createNadrz,
      snimek: createSnimekScena,
      nastenka: createDeska,
      koule: createKoule,
    },
    predpona: 'p02_',
    obrazy:
      ':pano_noc rez rez_mista slunce hora nadrz nadrz_t homestake deska koule :p15_koule :p15_srazka :p15_lava :p15_theia :p15_mesic'.split(
        ' '
      ),
    uklid() {
      uklidOkno();
      uvolni('pano_');
      uvolni('p15_');
    },
  });

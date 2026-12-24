// Soustava 200 – celoobrazové ilustrace příběhu P14 Slza stará 13,8 miliardy let (3.2): zimní okno se slzou a cesta dovnitř
// (slza_okno.js, slza_voda.js, F-VES-04), rok vesmíru (slza_rok.js, F-SER-01), pec prvních minut (slza_pec.js, F-VES-01),
// hvězda, galaxie s kyslíkem a výbuch (slza_hvezda.js), pole vodíků ve skutečném poměru (slza_pole.js) a mračno s ledem
// (slza_mracno.js, F-VES-02), koloběh vody a cizí slzy (slza_kolobeh.js, F-VES-03), čtyři stáří (slza_stari.js).
// Plátno a střídání scén drží sprava_scen.js. Snímky a jejich autoři: zdroje/ILUSTRACE.md.
import { createSprava } from './sprava_scen.js';
import { createOkno } from './slza_okno.js';
import { createRok } from './slza_rok.js';
import { createPec } from './slza_pec.js';
import { createPole } from './slza_pole.js';
import { createHvezda } from './slza_hvezda.js';
import { createMracno } from './slza_mracno.js';
import { createKolobeh } from './slza_kolobeh.js';
import { createStari } from './slza_stari.js';

export const createSlzaScena = () =>
  createSprava({
    id: 'sl-sc',
    REZ: {
      okno: createOkno,
      rok: createRok,
      pec: createPec,
      pole: createPole,
      hvezda: createHvezda,
      mracno: createMracno,
      kolobeh: createKolobeh,
      stari: createStari,
    },
    predpona: 'p14_',
    obrazy:
      'zima zima_m kapka kapky voda voda_m hrdina jadra rok zar miska1_d miska1 hvezda pole pole2 kyslik wr124 casa slza_casa miska6 mracno zrna0 zrna disk more mraky les potok vlocky obloha'.split(
        ' '
      ),
  });

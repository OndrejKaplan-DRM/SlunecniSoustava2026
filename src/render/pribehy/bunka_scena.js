// Soustava 200 – celoobrazové ilustrace příběhu P15 Buňka, která nikdy neumřela (3.2): mikroskop na kůži (kuze_scena.js,
// F-ZEM-03), cesta po niti rodokmenu (bunka_cesta.js, F-ZEM-01), mladá Země a Měsíc (pocatek_scena.js, F-ZEM-02) strom
// života (strom_zivota.js, F-SER-08), jarní okno a brzdění Země (jaro_scena.js, F-ZEM-04). Plátno a střídání scén drží sprava_scen.js; všechno je ilustrace (štítek slza_hud.js),
// jen zbytek hvězdy v prologu a zkamenělý korál jsou skutečné snímky.
import { createSprava } from './sprava_scen.js';
import { createKuze } from './kuze_scena.js';
import { createCesta } from './bunka_cesta.js';
import { createPocatek } from './pocatek_scena.js';
import { createStrom } from './strom_zivota.js';
import { createJaro } from './jaro_scena.js';

export function createBunkaScena() {
  /* na telefonu na výšku se předem načítá i moře na výšku */
  const v = innerWidth < 700 && innerHeight > innerWidth ? '_v' : '';
  return createSprava({
    id: 'bk-sc',
    REZ: { kuze: createKuze, rod: createCesta, pocatek: createPocatek, strom: createStrom, jaro: createJaro },
    predpona: 'p15_',
    obrazy: [
      'kambrium' + v,
      'devon' + v,
      ...(v ? [] : ['devon_ocas']) /* na výšku je ocas za okrajem */,
      'devon_hlava' + v,
      ...'jaro mesicek bricho kuze mitoza dlan :p14_casa zhava lava stopy anomal opabinia rybka prst koule voda breh1 breh2 breh3 bunka mito archeon bakterie breh0 sinice luca ocean mesic theia zirkon srazka podled'.split(
        ' '
      ),
      'les' + v,
      'kmen_les',
      'savec_les',
      'zed',
      'kos',
      'stin_kosa',
      'perm_zive' + v,
      'perm_mrtve' + v,
      'nora',
      'nebe_klid' + v,
      'nebe_ohen' + v,
      'kostra' + v,
      'kmen' + v,
      'zar' + v,
      'ptak' + v,
      'tvor' + v,
      ...'jaro_m pol nehty koral'.split(' '),
    ],
  });
}

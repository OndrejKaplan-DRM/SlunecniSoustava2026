// Soustava 200 – ilustrace příběhu P17 Elektron není kulička (3.2, přes společného správce scén): lednové okno s Orionem
// (elektron_okno.js), noční stůl se spektroskopem (elektron_stul.js), Balmerův stůl (elektron_balmer.js), elektron jako planeta
// (elektron_pad.js), otec a syn a dvě štěrbiny (elektron_sterbiny.js), struna a hladiny (elektron_struna.js), zeptej se atomu
// (elektron_zeptej.js), přechod mezi hladinami (elektron_skok.js), protuberance (elektron_protuberance.js) a duha Slunce
// (elektron_slunce.js).
import { createSprava } from './sprava_scen.js';
import { uvolni } from './obrazky.js';
import { createOknoElektron, uklidOknoP17 } from './elektron_okno.js';
import { createStul } from './elektron_stul.js';
import { createBalmer } from './elektron_balmer.js';
import { createPad } from './elektron_pad.js';
import { createSterbiny } from './elektron_sterbiny.js';
import { createStruna } from './elektron_struna.js';
import { createZeptej } from './elektron_zeptej.js';
import { createSkok } from './elektron_skok.js';
import { createSlunceDuha } from './elektron_slunce.js';
import { createProtuberance } from './elektron_protuberance.js';

export function createElektronScena() {
  /* na telefonu na výšku se předem načítají obrazy na výšku */
  const v = innerWidth < 700 && innerHeight > innerWidth ? '_v' : '',
    Z = createSprava({
      id: 'el-sc',
      REZ: {
        okno: createOknoElektron,
        stul: createStul,
        balmer: createBalmer,
        pad: createPad,
        sterbiny: createSterbiny,
        struna: createStruna,
        zeptej: createZeptej,
        skok: createSkok,
        slunce: createSlunceDuha,
        protuberance: createProtuberance,
      },
      predpona: 'p17_',
      obrazy: [
        ':pano_noc',
        'm42_oko',
        'm42',
        'stul' + v,
        'stul_h' + v,
        'ot' + v,
        'ucebna' + v,
        'papir' + v,
        'planetostroj' + v,
        'medaile1',
        'medaile2',
        'pristroj' + v,
        'stinitko',
        'struna' + v,
        ':p16_shora0',
        'protuberance',
        'slunce' + v,
      ],
      uklid() {
        uklidOknoP17();
        uvolni('pano_');
        uvolni('p16_');
      },
    });
  Z.s = () => Z.cur && Z.cur.s;
  return Z;
}

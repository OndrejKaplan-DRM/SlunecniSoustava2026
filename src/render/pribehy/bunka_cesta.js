// Soustava 200 – P15 Buňka, která nikdy neumřela (3.2): cesta po niti rodokmenu. Každá zastávka je dioráma přes celý
// obraz (cesta_*.js); mezi zastávkami kamera popojede: minulý obraz odjíždí
// a mizí, nový přijíždí po téže niti. Do minulosti se jede doleva, cestou zpátky k prstu doprava.
import { dio, uklidDio } from './dio.js';
import { hl, sat } from './bunka_kresba.js';
import { ZVIRATA } from './cesta_zvirata.js';
import { ZEME } from './cesta_zeme.js';
import { BUNKY } from './cesta_bunky.js';
import { ROD } from './cesta_rod.js';
import { ZIVOT } from './cesta_zivot.js';
import { KRIZE } from './cesta_krize.js';

const OBRAZY = { ...ZVIRATA, ...ZEME, ...KRIZE, ...BUNKY, ...ROD, ...ZIVOT };
const VPRED = new Set(['vpred', 'krize_led', 'krize_perm', 'krize_nora', 'krize_dopad', 'krize_savec', 'prst']);
/* tyhle zastávky pokračují v témže obrazu, bez přejezdu kamery */
const NAVAZUJE = { krize_savec: 'krize_dopad' };
const PREJEZD = 1100; /* ms */

export function createCesta(K) {
  const D = dio(K),
    st = { faze: '', tPrejezd: -1e9, smer: -1, data: {} };
  let foto = null; /* zmrazený minulý obraz pro prolnutí */
  return {
    faze(f, rychle) {
      if (st.faze && f !== st.faze && NAVAZUJE[f] !== st.faze && !rychle && K.W) {
        const c = K.g.canvas;
        foto = foto || document.createElement('canvas');
        foto.width = c.width;
        foto.height = c.height;
        foto.getContext('2d').drawImage(c, 0, 0);
        st.tPrejezd = performance.now();
        st.smer = VPRED.has(f) ? 1 : -1;
      }
      st.faze = f;
      st.data = {};
    },
    stav: () => ({ faze: st.faze, je: !!OBRAZY[st.faze] }),
    stitek: (f, tf) =>
      f === 'prolog' && tf > 10.2
        ? 'skutečný snímek'
        : f === 'krize_savec' || (f === 'krize_dopad' && tf > 3.8)
          ? 'ilustrace · kostry: sken Smithsonian'
          : 'ilustrace',
    volna: () => !!(OBRAZY[st.faze] && OBRAZY[st.faze].klik),
    klik: (e) => !!(OBRAZY[st.faze] && OBRAZY[st.faze].klik && OBRAZY[st.faze].klik(D, st.data, e)),
    cisto() {
      if (foto) foto.width = foto.height = 1;
      foto = null;
      uklidDio();
    },
    draw(t, f, tf) {
      const o = OBRAZY[f],
        u = sat((performance.now() - st.tPrejezd) / PREJEZD),
        e = hl(u);
      D.kam = foto && u < 1 ? st.smer * (1 - e) * 0.085 : 0;
      if (o) (o.f || o)(D, tf, st.data);
      if (foto && u < 1) {
        const g = K.g,
          a = 1 - hl(sat(u * 1.35));
        g.globalAlpha = a;
        g.drawImage(foto, -st.smer * e * K.W * 0.12, 0, K.W, K.H);
        g.globalAlpha = 1;
      }
    },
  };
}

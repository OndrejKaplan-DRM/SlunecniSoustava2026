// Soustava 200 – P17 Elektron není kulička: přechod ze třetí hladiny na druhou (F-ATO-09, 3.2). Oblaky obou hladin jsou ve stejném
// měřítku (průměr přes všechny stavy hladiny). Při přechodu se oblak rozhoupe: součet dvou stavů kmitá přesně tím kmitočtem,
// který má vyslané světlo (na obrazovce zpomaleně). Rozdíl energií 13,6 · (1/4 − 1/9) eV = 656 nanometrů. Atom pak dostane
// energii zvenku a přechod se zopakuje, pokaždé se stejnou barvou. Fáze „cislo“: světlo dopadne na Balmerův papír.
import { dio } from './dio.js';
import { TAU, hl, sat, mix } from './bunka_kresba.js';
import { prednacti } from './obrazky.js';
import { kresliOblak } from './oblak.js';
import { jadro } from './elektron_zeptej.js';
import { kresliHladiny, kulicka, vyska } from './elektron_hladiny.js';
import { barvaVlny, vlnka } from './spektrum.js';
import { listVyrez } from './elektron_balmer.js';

const T = 6.2 /* s: jeden přechod s doletem světla a návratem na třetí hladinu */,
  CERV = barvaVlny(656.28).join(',');

export function createSkok(K) {
  const D = dio(K),
    g = K.g;
  const st = { f: '', t0: -1, posl: 0 };
  prednacti(D.tel ? 'p17_papir_v' : 'p17_papir');
  return {
    stav: () => ({ faze: st.f }),
    stitek: () => 'ilustrace, oblaky i hladiny ve skutečném poměru',
    faze(f, rychle) {
      if (f === 'foton' || (f === 'cislo' && st.f !== 'foton'))
        st.t0 = performance.now() - (rychle ? 2600 : f === 'cislo' ? 1500 : 0);
      if (f === '1') st.t0 = -1;
      st.f = f;
    },
    draw(t, f, tf) {
      const now = performance.now(),
        c = st.t0 < 0 ? 0 : ((now - st.t0) / 1000) % T,
        /* p = 0 třetí hladina, 1 druhá; zpátky nahoru ke konci kola */
        p = st.t0 < 0 ? 0 : hl(sat((c - 0.7) / 1.5)) * (1 - hl(sat((c - 5.1) / 0.8))),
        u = f === '1' ? hl(sat((tf - 0.2) / 1.1)) : 1,
        pap = f === 'cislo' ? hl(sat((tf - 0.1) / 1)) : 0,
        T0 = D.H * 0.09,
        v = D.H * 0.82;
      const q = g.createRadialGradient(D.W / 2, D.H * 0.45, 0, D.W / 2, D.H * 0.45, Math.max(D.W, D.H) * 0.7);
      q.addColorStop(0, '#0a1024');
      q.addColorStop(1, '#030409');
      g.fillStyle = q;
      g.fillRect(0, 0, D.W, D.H);
      const M = D.tel
          ? { x0: D.W * 0.17, x1: D.W * mix(0.8, 0.36, pap), yd: T0 + v * 0.93, yh: T0 + v * 0.6 }
          : { x0: D.W * 0.075, x1: D.W * 0.225, yd: T0 + v * 0.86, yh: T0 + v * 0.13 },
        A = D.tel ? [D.W * 0.5, T0 + v * 0.27] : [D.W * mix(0.52, 0.47, pap), T0 + v * 0.49],
        k = D.tel ? D.W / 54 : Math.min((D.W * 0.4) / 46, v / 48);
      /* oblak: třetí hladina se přelije do druhé, mezitím se rozhoupe */
      const mezi = 4 * p * (1 - p),
        kyv = Math.sin(t * TAU * 1.6) * mezi * k * 2.4;
      kresliOblak(g, 'modry', A[0] + kyv, A[1], k, t, 0.95 * (1 - p) * u, 1, 3);
      kresliOblak(g, 'modry', A[0] - kyv * 0.6, A[1], k, t, 0.95 * p * u, 1, 2);
      jadro(D, A[0], A[1], D.tel ? 2.6 : 3.4, u, t);
      /* žebřík hladin a elektron na něm */
      kresliHladiny(D, g, M, (n) => (f === '1' ? hl(sat((tf - 0.3 - (3 - Math.min(3, n)) * 0.2) / 0.7)) : 1), u);
      const xe = mix(M.x0, M.x1, 0.5),
        y3 = vyska(M, 3),
        y2 = vyska(M, 2);
      D.svit(xe, mix(y3, y2, p) - 7, 46, CERV, 0.85 * mezi);
      kulicka(D, xe, mix(y3, y2, p) - 7, u);
      if (f !== '1') {
        /* šipka mezi hladinami: rozdíl je pokaždé stejný */
        const a = sat(c / 0.5) * (1 - sat((c - 4.9) / 0.5)) * 0.95,
          xa = mix(M.x0, M.x1, 0.78);
        g.globalAlpha = a;
        g.strokeStyle = g.fillStyle = `rgb(${CERV})`;
        g.lineWidth = 2.6;
        g.beginPath();
        g.moveTo(xa, y3 + 3);
        g.lineTo(xa, y2 - 8);
        g.stroke();
        g.beginPath();
        g.moveTo(xa, y2 - 2);
        g.lineTo(xa - 5.5, y2 - 11);
        g.lineTo(xa + 5.5, y2 - 11);
        g.fill();
        g.globalAlpha = 1;
      }
      /* Balmerův papír */
      let cil = null;
      if (pap > 0) {
        const R = D.tel
            ? { x: D.W * 0.46, y: T0 + v * 0.62, w: D.W * 0.5, h: v * 0.31 }
            : { x: D.W * 0.705, y: T0 + v * 0.14, w: D.W * 0.25, h: v * 0.7 },
          sviti = sat((c - 3.3) / 0.25) * (1 - sat((c - 5.6) / 0.6));
        cil = listVyrez(D, g, R, pap, Math.max(0.35, sviti), t);
      }
      /* světlo: červená vlnka od atomu; bez papíru letí pryč z obrazu */
      if (st.t0 >= 0 && c > 1.25 && c < 4.4) {
        const s = (c - 1.25) / (cil ? 2.1 : 2.6),
          od = [A[0] + (D.tel && cil ? 0 : k * 3), A[1] + (D.tel && cil ? k * 5 : 0)],
          kam = cil || [D.W * 1.18, A[1] - (D.tel ? 0 : D.H * 0.02)],
          sm = Math.atan2(kam[1] - od[1], kam[0] - od[0]),
          de = D.tel ? 150 : 230;
        if (s < 1.02)
          vlnka(
            g,
            mix(od[0], kam[0], s),
            mix(od[1], kam[1], s),
            sm,
            656.28,
            de * sat(s / 0.12),
            D.tel ? 15 : 22,
            sat(s / 0.1) * (cil ? 1 - hl(sat((s - 0.86) / 0.14)) : 1),
            6
          );
      }
      if (f !== '1') {
        const a = f === 'cislo' ? 1 : hl(sat((tf - 2.2) / 0.8));
        D.titul('656 nm', D.tel ? D.W * 0.5 : A[0], D.tel ? T0 + v * 0.525 : T0 + v * 0.945, D.tel ? 22 : 28, {
          a: a * 0.95,
          zar: 'center',
          barva: '#ffb3a2',
        });
      }
      D.vineta(0.35);
    },
  };
}

// Soustava 200 – ilustrace příběhu P16 Kulička na Václaváku (3.1, od 3.2 přes společného správce scén): zimní okno s Jupiterem
// a dlaní (atom_okno.js, F-ATO-06), řády dolů ke atomu a atom s jádrem (atom_mikro.js, F-ATO-01), Rutherfordova laboratoř se
// zlatou fólií (atom_folie.js, F-ATO-02), atom velký jako Václavské náměstí (atom_namesti.js, F-ATO-03), kostka cukru a dotek
// zblízka (atom_dotek.js, F-ATO-04 a 05). Vrstva #at-ov označí Jupiter v pohledu enginu na celou Sluneční soustavu.
import { sat, kit } from './bunka_kresba.js';
import { createSprava } from './sprava_scen.js';
import { uvolni } from './obrazky.js';
import { B } from '../core/sim.js';
import { createOknoAtom, uklidOknoAtom } from './atom_okno.js';
import { createRady } from './atom_mikro.js';
import { createFolie } from './atom_folie.js';
import { createNamesti } from './atom_namesti.js';
import { createCukr, createDotek } from './atom_dotek.js';

/* Jupiter ve Sluneční soustavě shora: bod a jméno na místě, kde planeta opravdu je (S.R); v kině ji jinak nic nekreslí */
function createBod(S) {
  const cv = document.createElement('canvas');
  cv.id = 'at-ov';
  cv.className = 'pb';
  cv.style.cssText = 'inset: 0; width: 100vw; height: 100vh; z-index: 7;';
  document.body.appendChild(cv);
  const g = cv.getContext('2d'),
    R = { W: 0, H: 0 },
    K = kit(g, R),
    i = B.findIndex((b) => b.id === 'jupiter');
  const V = { on: false, t0: 0, x: -1, y: -1 };
  V.zapni = (on) => {
    V.on = !!on;
    V.t0 = performance.now();
    V.x = -1;
    cv.classList.toggle('on', V.on);
  };
  V.krok = (now) => {
    if (!V.on) return;
    const r = S.R && S.R[i],
      k = Math.min(window.devicePixelRatio || 1, 1.25),
      vidi = r && r.z > 0 && r.sx > 0 && r.sx < innerWidth && r.sy > innerHeight * 0.09 && r.sy < innerHeight * 0.91;
    if (innerWidth !== R.W || innerHeight !== R.H) {
      R.W = innerWidth;
      R.H = innerHeight;
      cv.width = Math.round(R.W * k);
      cv.height = Math.round(R.H * k);
      V.x = -1;
    }
    const a = sat((now - V.t0 - 700) / 900);
    if (vidi && a >= 1 && Math.abs(r.sx - V.x) < 0.4 && Math.abs(r.sy - V.y) < 0.4) return;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.clearRect(0, 0, R.W, R.H);
    if (!vidi) return;
    if (a >= 1) ((V.x = r.sx), (V.y = r.sy));
    K.zar(r.sx, r.sy, 11, 'rgba(255, 238, 205, 0.6)', a);
    K.kruh(r.sx, r.sy, 2.3, '#fff6e4');
    g.globalAlpha = a;
    K.text('Jupiter', r.sx + 13, r.sy + 1, 15, '#fff2d8', 'left', 600);
    g.globalAlpha = 1;
  };
  return V;
}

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
    bod = createBod(S),
    { krok, cisto, konec } = Z;
  Z.bod = bod;
  Z.s = () => Z.cur && Z.cur.s;
  Z.krok = (now) => (krok(now), bod.krok(now));
  Z.cisto = () => (cisto(), bod.zapni(false));
  Z.konec = () => (konec(), bod.zapni(false));
  return Z;
}

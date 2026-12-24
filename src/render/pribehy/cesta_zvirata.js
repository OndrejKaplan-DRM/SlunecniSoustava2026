// Soustava 200 – P15 Buňka, která nikdy neumřela (3.2): dioráma předků a jejich světa (akce rod:*): lidé na savaně. Další zastávky mají
// vlastní soubory: savec v jurském lese cesta_savec.js, kos cesta_ptaci.js, ryba s nohama cesta_devon.js, kambrické moře cesta_kambrium.js.
// Siluety PhyloPic (jen CC0 a volná díla, zdroje/ILUSTRACE.md), krajina a světlo vlastní; všechno je ilustrace.
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';
import { hreben, akacie, trava, kresli } from './cesta_krajina.js';
import { kambrium } from './cesta_kambrium.js';
import { ryba } from './cesta_devon.js';
import { ptaci } from './cesta_ptaci.js';
import { savec } from './cesta_savec.js';

export const ZVIRATA = {
  /* savana pozdě odpoledne: rodina jde trávou, nit prochází ženou uprostřed */
  lide(D, t) {
    const { W, H } = D,
      yz = H * 0.735,
      v = Math.min(H * 0.36, W * 0.5);
    D.vrstva('lide0', 0.1, (x) => {
      D.spad(x, [
        [0, '#170f33'],
        [0.3, '#4a2350'],
        [0.52, '#a8434c'],
        [0.68, '#ee8a45'],
        [0.735, '#ffd08a'],
        [0.74, '#5b2b2a'],
        [1, '#0b0610'],
      ]);
    });
    const sx = W * (D.tel ? 0.3 : 0.27) + D.px(0.12),
      sy = yz - H * 0.075;
    D.svit(sx, sy, H * 0.62, '255,150,70', 0.55);
    D.svit(sx, sy, H * 0.24, '255,214,150', 0.8);
    D.K.kruh(sx, sy, H * 0.052, '#fff3d6');
    D.vrstva('lide1', 0.25, (x, w, h, m) => {
      hreben(x, w, m, yz - H * 0.022, H * 0.018, 5, H, '#8d3f45');
      hreben(x, w, m, yz - H * 0.004, H * 0.008, 8, H, '#5f2a35');
      const r = rng(12);
      for (let i = 0; i < 9; i++)
        akacie(x, (i + r() * 0.8) * (w / 8.4), yz + r() * 4, H * (0.055 + r() * 0.05), 30 + i, '#4a2030');
    });
    D.mlha(yz - H * 0.01, H * 0.1, '255,176,110', 0.34, t * 5, 0.3);
    D.vrstva('lide2', 0.55, (x, w, h, m) => {
      const gr = x.createLinearGradient(0, yz, 0, H);
      gr.addColorStop(0, '#46212a');
      gr.addColorStop(0.35, '#1d0d17');
      gr.addColorStop(1, '#08040a');
      hreben(x, w, m, yz + H * 0.012, H * 0.006, 21, H, gr);
      akacie(x, w * (D.tel ? 0.97 : 0.885), yz + H * 0.03, H * 0.44, 7, '#160a14');
    });
    /* rodina: teplý okraj od slunce a tmavé tělo */
    const P = [
        ['stary', 0.735, 0.86],
        ['divka', 0.63, 0.9],
        ['zena', 0.5, 0.9],
        ['dite', 0.41, 0.72],
        ['muz', 0.3, 1.13],
      ],
      krok = ((t * 0.012) % 1) * W * 0.2,
      yg = yz + H * 0.062;
    let zx = 0;
    P.forEach(([jm, u, m], i) => {
      const x = (D.tel ? (u - 0.5) * 1.5 + 0.5 : u) * W - krok + D.px(0.7),
        a = sat((t - i * 0.12) / 0.7);
      if (jm === 'zena') zx = x;
      D.loutka(jm, x - 2.2, yg - 1.2, v * m, t + i * 0.37, { b: '#ffb574', zrc: true, a });
      D.loutka(jm, x, yg, v * m, t + i * 0.37, { b: '#150913', zrc: true, a });
    });
    D.vrstva('lide3', 1, (x, w, h, m) => trava(x, w, m, yg + H * 0.02, H * 0.05, 3, '#0c050c', 520));
    D.smeti(8, 34, t, { barva: '255,196,120', a: 0.5, r0: 1, r1: 3, y0: H * 0.4, y1: H * 0.85, vx: -7, vy: -3 });
    const ys = yg - v * 0.55;
    D.nit(
      D.krivka([
        [W * 1.02, ys - H * 0.02],
        [zx + W * 0.2, ys + H * 0.03],
        [zx, ys],
        [zx - W * 0.22, ys - H * 0.03],
        [-W * 0.02, ys + H * 0.02],
      ]),
      t,
      { do_: hl(sat(t / 1.6)) }
    );
    D.svit(zx, ys, 26 + 5 * Math.sin(t * 5), '200,255,226', sat((t - 0.8) / 0.6));
    D.vineta(0.5);
    D.zastavka('31. prosince, 23:49', 'Lidé jako ty', t);
  },
  savec,
  ptaci,
  ryba,
  kambrium,
};

// Soustava 200 – P15 (3.2): kambrické moře, zastávka „Sedmnáctého prosince“ (akce rod:kambrium). Dno s pérovníky, houbami,
// trilobity, Emeraldellou a Hallucigenií je jeden obraz z Cycles; Anomalocaris a Opabinia nad ním plavou jako pásy snímků jednoho
// mávnutí ploutví (tools/ilustrace/kambrium.py). Zvířata jsou z burgesských břidlic v Kanadě, asi 508 milionů let stará; trilobit je
// sken skutečné zkameněliny. Barvy nikdo nezná, všechno je ilustrace. Prameny a autoři: zdroje/ILUSTRACE.md.
import DI from '../../data/ilustrace.json';
import DK from '../../data/kambrium.json';
import { obr } from './obrazky.js';
import { hl, sat } from './bunka_kresba.js';

/* zvíře z pásu výřezů: P = levý horní roh a šířka snímku na plátně, mav = kolik sekund trvá jedno mávnutí */
function plavec(D, jm, P, t, { mav, rot = 0, m = 1, a = 1 }) {
  const im = obr(jm),
    d = DI[jm];
  if (!im || !d || a <= 0) return;
  const g = D.g,
    n = d.r.length,
    f = ((t / mav) % 1) * n,
    i = Math.floor(f),
    k = P.w / d.W,
    v = d.H * k,
    snimek = (j, al) => {
      const [sx, sy, sw, sh, dx, dy] = d.r[j % n];
      g.globalAlpha = al * a;
      g.drawImage(im, sx, sy, sw, sh, dx * k - P.w / 2, dy * k - v / 2, sw * k, sh * k);
    };
  g.save();
  g.translate(P.x + P.w / 2, P.y + v / 2);
  g.rotate(rot);
  g.scale(m, m);
  snimek(i, 1);
  snimek(i + 1, hl(f - i));
  g.restore();
  g.globalAlpha = 1;
}

/* hejno předků u niti: [posun x, posun y v délkách rybky, velikost] */
const HEJNO = [
  [0, 0, 1],
  [0.95, -0.42, 0.82],
  [1.35, 0.34, 0.88],
  [-0.8, 0.52, 0.76],
  [2.05, -0.12, 0.7],
  [0.55, 0.86, 0.94],
  [-0.7, -0.52, 0.66],
  [2.6, 0.5, 0.62],
];

export function kambrium(D, t) {
  const { W, H } = D,
    zv = 1.05 + 0.05 * hl(sat(t / 16)),
    q = D.deska(D.tel ? 'p15_kambrium_v' : 'p15_kambrium', 0.3, 0.5, 0.5, zv);
  if (!q)
    D.vrstva('kam0', 0.06, (x) =>
      D.spad(x, [
        [0, '#2b8ea0'],
        [0.4, '#0d4660'],
        [1, '#020b16'],
      ])
    );
  D.paprsky(W * 0.42 + D.px(0.15), -20, 9, H * 0.72, '190,244,255', 0.2, t, 0.7, W * 0.17);
  /* kde zvíře leží: na počítači přesně v místě, pro které je vykreslené, na telefonu podle středu a šířky */
  const misto = (jm, tel) => {
    const [u0, v0, u1] = DK[jm].vyrez,
      d = DI['p15_' + jm];
    if (!q || !d) return null;
    if (!D.tel) return { x: q.x(u0), y: q.y(v0), w: (u1 - u0) * q.m };
    const w = tel[2] * W;
    return { x: tel[0] * W - w / 2, y: tel[1] * H - (w * d.H) / d.W / 2, w };
  };
  const A = misto('anomal', [0.52, 0.34, 0.86]),
    O = misto('opabinia', [0.36, 0.53, 0.5]);
  const an = hl(sat(t / 0.7));
  if (A && !D.tel) A.y += H * 0.036; /* oko nesmí pod horní pruh kina */
  if (O) {
    O.x += D.px(0.3) + t * W * 0.0035;
    O.y += Math.sin(t * 0.9 + 1) * H * 0.006;
    plavec(D, 'p15_opabinia', O, t, { mav: 1.15, rot: 0.02 * Math.sin(t * 0.7), a: an });
  }
  /* nit rodokmenu: tvůj předek je jedna z malých rybek, kterým velký lovec proplouvá nad hlavou */
  const rx = W * (D.tel ? 0.62 : 0.6) + D.px(0.5),
    ry = H * (D.tel ? 0.475 : 0.515);
  D.nit(
    D.krivka([
      [W * 1.02, H * 0.5],
      [W * 0.8, H * 0.53],
      [rx, ry],
      [W * 0.28, H * 0.455],
      [-W * 0.02, H * 0.5],
    ]),
    t,
    { do_: hl(sat(t / 1.6)) }
  );
  /* rybky ve stejném měřítku jako Opabinia: 2,8 cm proti 9,6 cm i s chobotem; první z nich leží na niti */
  const rw = O ? O.w * (D.tel ? 0.36 : 0.34) : W * 0.09;
  HEJNO.forEach(([dx, dy, m], i) => {
    const v = (rw * m * DI.p15_rybka.H) / DI.p15_rybka.W,
      f = i * 1.9;
    plavec(
      D,
      'p15_rybka',
      {
        x: rx + dx * rw - (rw * m) / 2 + Math.sin(t * 0.8 + f) * rw * 0.05 - (i ? t * rw * 0.012 : 0),
        y: ry + dy * rw - v / 2 + Math.sin(t * 1.1 + f * 2) * rw * 0.03,
        w: rw * m,
      },
      t + f,
      {
        mav: 0.62 + 0.03 * i,
        rot: 0.05 * Math.sin(t * 0.9 + f),
        a: (i ? 0.92 : 1) * hl(sat((t - 0.3 - i * 0.08) / 0.7)),
      }
    );
    if (!i) D.svit(rx, ry, rw * 0.55, '190,255,224', 0.3 * sat((t - 1) / 0.8));
  });
  if (A) {
    A.x += D.px(0.42) - t * W * 0.003;
    A.y += Math.sin(t * 0.62) * H * 0.009;
    plavec(D, 'p15_anomal', A, t, { mav: 1.9, rot: 0.014 * Math.sin(t * 0.5), m: 1 + 0.03 * sat(t / 15), a: an });
  }
  D.smeti(21, 60, t, { barva: '200,244,255', a: 0.34, r0: 1, r1: 3.4, y1: H * 0.86, vx: -4, vy: 5 });
  D.vineta(0.42);
  D.zastavka('17. prosince', 'Kambrium', t);
  /* jména zvířat až ve druhé větě */
  const v = D.tel ? 13 : 15,
    jm = (txt, x, y, tx, ty, od) => D.stitek(txt, x, y, tx, ty, sat((t - od) / 0.6), v);
  if (A) {
    const h = (A.w * DI.p15_anomal.H) / DI.p15_anomal.W;
    jm('Anomalocaris', A.x + A.w * 0.14, A.y + h * 0.4, A.x - A.w * 0.03, A.y + h * 0.14, 5);
  }
  if (O && !D.tel) {
    const h = (O.w * DI.p15_opabinia.H) / DI.p15_opabinia.W;
    jm('Opabinia', O.x + O.w * 0.5, O.y + h * 0.34, O.x + O.w * 0.36, O.y - h * 0.62, 6.2);
  }
}

// Soustava 200 – P15 (3.2): „Malý savec mezi obry“ (akce rod:savec). Jurský les v ranní mlze, brachiosauři a před nimi na kmeni malý
// savec, který k nim zvedne hlavu. Všechno je z Cycles (tools/ilustrace/obri.py): les je neprůhledný, kmen průhledný a zvíře má v něm
// vlastní obdélník se snímky. Mlha, paprsky a nit jsou živé.
import { hl, sat, mix } from './bunka_kresba.js';

const HLAVA = 2.1 /* zvedá hlavu, než zazní „doba dinosaurů“ */,
  PREDEK = 5.1; /* „Tvůj předek…“ (druhá věta začíná v 5,04 s) */

export function savec(D, t) {
  const { W, H } = D,
    v = D.tel ? '_v' : '',
    zv = 1.0 + 0.035 * hl(sat(t / 12)),
    q = D.deska('p15_les' + v, 0.15, 0.5, D.tel ? 0.45 : 0, zv);
  if (!q)
    D.vrstva('sav0', 0.08, (x) =>
      D.spad(x, [
        [0, '#aebd96'],
        [0.55, '#5f7f63'],
        [1, '#0d1c16'],
      ])
    );
  /* slunce je v obraze vlevo za obrem */
  const sx = q ? q.x(D.tel ? 0.3 : 0.29) : W * 0.28,
    sy = q ? q.y(D.tel ? 0.36 : 0.42) : H * 0.4;
  D.paprsky(sx, -H * 0.12, 11, H * 1.05, '255,238,190', 0.1, t, 0.8, W * 0.3);
  D.svit(sx, sy, H * 0.42, '255,240,205', 0.12 + 0.03 * Math.sin(t * 0.8));
  /* pásy mlhy, které se líně převalují nad podrostem */
  for (let i = 0; i < 5; i++) {
    const u = (((i * 0.27 + t * (0.008 + 0.003 * i)) % 1.3) + 1.3) % 1.3;
    D.svit(W * (u - 0.15), H * (0.6 + 0.045 * i), W * (0.24 + 0.05 * i), '196,214,178', 0.1, 'source-over');
  }
  D.smeti(3, 44, t, { barva: '244,246,200', a: 0.5, r0: 0.9, r1: 3, y0: H * 0.18, y1: H * 0.8, vx: 5, vy: 3 });
  /* popředí: kmen se zvířetem je blíž, takže se při příjezdu posune víc */
  const w = D.tel ? W * 2.15 : W * 1.1 * (zv + 0.012),
    h = (w * 9) / 16,
    x = D.tel ? W * 0.6 - w * 0.7 + D.px(0.8) : (W - w) / 2 + D.px(0.75),
    y = D.tel ? H * 0.925 - h : H * 0.5 - h * 0.5 + H * 0.004,
    p = { x: (u) => x + u * w, y: (u) => y + u * h };
  D.obraz('p15_kmen_les', x, y, w, h);
  D.krok('p15_savec_les', p, hl(sat((t - HLAVA) / 1.5)));
  /* nit: na druhou větu projde srdcem */
  const a = hl(sat((t - PREDEK + 0.5) / 1.8)),
    s = [p.x(0.725), p.y(0.632)];
  if (a > 0) {
    D.nit(
      D.krivka([
        [W * 1.04, p.y(0.56)],
        [p.x(0.86), p.y(0.575)],
        s,
        [p.x(0.672), p.y(0.668)],
        [p.x(0.6), p.y(0.722)],
        [p.x(0.42), p.y(0.735)],
        [-W * 0.04, p.y(D.tel ? 0.62 : 0.6)],
      ]),
      t,
      { do_: a, sila: 0.95 }
    );
    D.svit(s[0], s[1], w * 0.022 * (1 + 0.16 * Math.sin(t * 7)), '180,255,216', 0.85 * sat((t - PREDEK) / 0.6));
    D.napis('tvůj předek', p.x(0.722), p.y(D.tel ? 0.79 : 0.775), D.tel ? 16 : 19, {
      zar: 'center',
      a: sat((t - PREDEK - 0.3) / 0.7),
    });
  }
  D.vineta(mix(0.4, 0.46, sat(t / 3)));
  D.zastavka('mezi Vánoci a Silvestrem', 'Malý savec mezi obry', t);
}

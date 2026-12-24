// Soustava 200 – P15 Buňka, která nikdy neumřela (3.2): tři místa, kde se nit mohla přetrhnout (akce rod:krize_*): sněhová koule
// a život pod ledem; vymírání na konci permu je v cesta_perm.js, dopad planetky v cesta_dopad.js. Všechno je ilustrace.
import { rng, hl, sat } from './cesta_spol.js';
import { krizeDopad, krizeSavec } from './cesta_dopad.js';
import { krizePerm, krizeNora } from './cesta_perm.js';

export const KRIZE = {
  /* nit prochází pod ledem: tenká, ale nepřerušená */
  krize_led(D, t) {
    const { W, H } = D,
      q = D.deska('p15_podled', 0.35, D.tel ? 0.7 : 0.55, 0.45, 1.04 + 0.06 * (1 - Math.exp(-t / 9)));
    if (!q)
      D.vrstva('kle0', 0, (x) =>
        D.spad(x, [
          [0, '#8fd0ea'],
          [0.5, '#12405e'],
          [1, '#03101c'],
        ])
      );
    if (q) D.paprsky(q.x(0.7), q.y(0.36), 9, H * 0.62, '200,244,255', 0.34, t, 0.7, W * 0.07);
    /* horké prameny na dně */
    for (const [u, v, s] of [
      [0.16, 0.9, 1],
      [0.27, 0.93, 0.7],
    ]) {
      const x = W * u + D.px(0.7),
        y = H * v;
      D.svit(x, y, H * 0.2 * s, '255,140,70', 0.3 + 0.08 * Math.sin(t * 3 + u * 9));
      const r = rng(9);
      for (let i = 0; i < 26; i++) {
        const p = (t * (0.12 + r() * 0.1) + r()) % 1;
        D.svit(
          x + Math.sin(p * 7 + i) * 16 * p * s,
          y - p * H * 0.3 * s,
          (4 + 16 * p) * s * D.s,
          p < 0.3 ? '255,206,150' : '150,176,190',
          (1 - p) * 0.34
        );
      }
    }
    D.smeti(17, 44, t, { barva: '214,246,255', a: 0.32, r0: 1, r1: 3.4, vx: -7, vy: 2, y0: H * 0.3, y1: H * 0.95 });
    const y = H * 0.605,
      B = [];
    for (let x = -20; x <= W + 20; x += 24)
      B.push([x, y + Math.sin(x * 0.0065 + 1) * H * 0.028 + Math.sin(x * 0.017 + t * 0.4) * 4]);
    D.nit(B, -t, { do_: hl(sat((t - 0.2) / 2.4)), sila: 0.72, a: 0.95, rych: 110 });
    /* drobní předkové u nitě: shluky buněk */
    const r = rng(6);
    for (let i = 0; i < 7; i++) {
      const x = W * (0.12 + i * 0.135) + Math.sin(t * 0.5 + i) * 6,
        yy = B[Math.min(B.length - 1, Math.max(0, Math.round((x + 20) / 24)))][1] + (r() - 0.5) * 14;
      D.svit(x, yy, 9 + 4 * Math.sin(t * 2 + i), '206,255,232', 0.7 * sat((t - 1.4 - i * 0.12) / 0.5));
    }
    D.vineta(0.45);
    D.zastavka('13.–15. prosince', 'Pod ledem', t);
  },
  /* konec permu: živé dno se změní v mrtvé, předek savců přečká v noře: cesta_perm.js */
  krize_perm: krizePerm,
  krize_nora: krizeNora,
  /* dopad planetky na konci křídy a savec, který ho přežil: cesta_dopad.js */
  krize_dopad: krizeDopad,
  krize_savec: krizeSavec,
};

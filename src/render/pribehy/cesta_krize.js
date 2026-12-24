// Soustava 200 – P15 Buňka, která nikdy neumřela (3.2): tři místa, kde se nit mohla přetrhnout (akce rod:krize_*): sněhová koule
// a život pod ledem a vymírání na konci permu; dopad planetky je v cesta_dopad.js. Siluety PhyloPic, světlo a pohyb kreslí tenhle
// soubor. Všechno je ilustrace.
import { rng, hl, sat, mix, barva, obloha, hvezdy } from './cesta_spol.js';
import { krizeDopad, krizeSavec } from './cesta_dopad.js';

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
  /* konec permu: z dvaceti druhů v moři zbudou čtyři; pak předek na souši */
  krize_perm(D, t) {
    const { W, H, g } = D,
      z = hl(sat((t - 1.8) / 3.6)) /* voda se kazí */,
      so = hl(sat((t - 7.6) / 1.2)); /* souš a předek */
    D.vrstva('prm0', 0.08, (x) =>
      D.spad(x, [
        [0, '#3aa0a8'],
        [0.3, '#1c6b80'],
        [0.7, '#0b3148'],
        [1, '#030e18'],
      ])
    );
    g.globalAlpha = z * 0.92;
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#a8432a');
    gr.addColorStop(0.3, '#5a241f');
    gr.addColorStop(0.75, '#1f0f14');
    gr.addColorStop(1, '#080406');
    g.fillStyle = gr;
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 1;
    D.paprsky(
      W * 0.45,
      -20,
      9,
      H * 0.9,
      z > 0.5 ? '255,150,110' : '190,240,250',
      0.3 * (1 - 0.5 * z),
      t,
      0.8,
      W * 0.15
    );
    /* druhy: [silueta, x, y, výška, přežije, na dně] */
    const n0 = D.tel ? 0.72 : 1,
      Z = [
        ['goniat', 0.16, 0.3, 0.1, 0, 0],
        ['goniat', 0.33, 0.46, 0.07, 0, 0],
        ['goniat', 0.62, 0.27, 0.085, 0, 0],
        ['goniat', 0.86, 0.5, 0.075, 0, 0],
        ['nautil', 0.49, 0.36, 0.1, 1, 0],
        ['krinoid', 0.07, 0.86, 0.3, 0, 1],
        ['krinoid', 0.13, 0.88, 0.22, 0, 1],
        ['krinoid', 0.72, 0.86, 0.27, 0, 1],
        ['krinoid', 0.79, 0.88, 0.34, 0, 1],
        ['krinoid', 0.95, 0.87, 0.25, 0, 1],
        ['spirif', 0.23, 0.885, 0.04, 0, 1],
        ['spirif', 0.36, 0.9, 0.05, 0, 1],
        ['spirif', 0.6, 0.895, 0.045, 0, 1],
        ['spirif', 0.87, 0.905, 0.04, 0, 1],
        ['vauxia', 0.3, 0.87, 0.17, 0, 1],
        ['vauxia', 0.9, 0.87, 0.14, 0, 1],
        ['plz', 0.45, 0.895, 0.045, 1, 1],
        ['jezek', 0.53, 0.88, 0.075, 1, 1],
        ['cheiro', 0.74, 0.4, 0.07, 1, 0],
        ['cheiro', 0.24, 0.6, 0.055, 0, 0],
      ],
      r = rng(4);
    D.vrstva('prm1', 0.75, (x, w, h, m) => {
      const gd = x.createLinearGradient(0, h * 0.84, 0, h);
      gd.addColorStop(0, '#123a44');
      gd.addColorStop(1, '#02080c');
      x.fillStyle = gd;
      x.beginPath();
      x.moveTo(-m, h + 30);
      for (let i = -m; i <= w + m; i += 8)
        x.lineTo(i, h * 0.87 + Math.sin(i * 0.009) * h * 0.008 + Math.sin(i * 0.031 + 2) * h * 0.004);
      x.lineTo(w + m, h + 30);
      x.fill();
    });
    Z.forEach(([jm, u, v, vy, zije, dno], i) => {
      const od = 2 + r() * 3.4,
        k = zije ? 0 : sat((t - od) / 1.5),
        V = H * vy * (dno ? 1 : n0) * (jm === 'krinoid' && D.tel ? 0.8 : 1),
        x = W * u + D.px(0.7) + (dno ? 0 : Math.sin(t * 0.5 + i) * 9),
        y = H * v + (dno ? 0 : V / 2 + Math.sin(t * 0.7 + i * 2) * 5) + (dno ? 0 : k * k * H * 0.13),
        o = {
          b1: zije ? '#7fe0c4' : '#5aa4ae',
          b2: zije ? '#1c6a62' : '#123f4e',
          lem: [zije ? '#eafff6' : '#c4f2f6', 0, 2, 1.1],
          zrc: i % 3 === 1,
        };
      if (zije) D.svit(x, y - V / 2, Math.max(V, 60) * 1.15, '140,255,210', 0.34 * hl(sat((t - 5) / 1)));
      if (k < 1) D.sil(jm, x, y, V, { ...o, a: 1 - k, rot: dno ? 0 : k * 0.7 * (i % 2 ? 1 : -1) });
      /* rozpad na popel */
      if (k > 0 && k < 1.01) {
        const a = Math.max(0, 1 - Math.max(0, t - od - 0.6) / 2.4);
        if (a > 0) {
          D.sil(jm, x, y, V, {
            b1: '#3a2f30',
            b2: '#1c1417',
            a: a * 0.75 * k,
            rot: dno ? 0 : k * 0.7 * (i % 2 ? 1 : -1),
            zrc: i % 3 === 1,
          });
          for (let j = 0; j < 7; j++)
            D.svit(
              x + Math.sin(j * 5 + i) * V * 0.7,
              y - V * 0.5 + (t - od) * 16 + j * 5,
              3.4,
              '214,150,120',
              0.6 * a * k
            );
        }
      }
    });
    D.smeti(66, 50, t, { barva: z > 0.4 ? '255,170,130' : '200,244,255', a: 0.36, r0: 1, r1: 3.6, vy: 14 * z, vx: 3 });
    const y0 = H * 0.68,
      B = [];
    for (let x = -20; x <= W + 20; x += 24) B.push([x, y0 + Math.sin(x * 0.006 + 2) * H * 0.02]);
    D.nit(B, -t, { do_: hl(sat((t - 0.3) / 2)), sila: 1.05 });
    const a4 = sat((t - 5.4) / 0.8) * (1 - so);
    D.titul('vymřely asi 4 druhy z 5', W / 2, H * 0.52, D.tel ? 23 : 36, { zar: 'center', a: a4, barva: '#ffe2d0' });
    if (so > 0) {
      /* nora v rudém šeru: předek savců přečkal */
      g.globalAlpha = so * 0.975;
      g.fillStyle = '#0c0508';
      g.fillRect(0, 0, W, H);
      g.globalAlpha = 1;
      const cx = W * 0.5,
        cy = (D.T + D.B) / 2 + H * 0.02,
        v = Math.min(H * 0.3, (W * 0.8) / 2.6);
      D.svit(cx, cy, H * 0.6, '255,130,80', 0.34 * so);
      D.svit(cx, cy, v * 1.4, '140,255,210', 0.3 * so);
      D.nit(
        D.krivka([
          [-20, cy + v * 0.2],
          [cx - v, cy - v * 0.02],
          [cx + v * 0.4, cy - v * 0.08],
          [W + 20, cy + v * 0.12],
        ]),
        -t,
        { a: so }
      );
      D.sil('thrinax', cx, cy + v * 0.5, v, {
        b1: '#8a5b3c',
        b2: '#23120e',
        lem: ['#ffe0b4', -1, 2.4, 1.6],
        a: so,
        sy: 1 + 0.01 * Math.sin(t * 5),
      });
      D.napis('tvůj předek', cx, cy + v * 0.5 + 28, D.tel ? 17 : 20, { zar: 'center', a: sat((t - 8.8) / 0.7) });
    }
    D.vineta(0.45);
    D.zastavka('25. prosince', 'Největší vymírání', t);
  },
  /* dopad planetky na konci křídy a savec, který ho přežil: cesta_dopad.js */
  krize_dopad: krizeDopad,
  krize_savec: krizeSavec,
};

// Soustava 200 – P15 Buňka, která nikdy neumřela (3.2): dioráma rodokmenu (akce rod:*): buňka z buňky, strom předků,
// nit ke kalendáři, znělka „Všechno začíná“, cesta dopředu a štafeta předků k prstu. Vše je ilustrace.
import DATA from '../../data/ilustrace.json';
import {
  TAU,
  rng,
  hl,
  sat,
  mix,
  tma,
  dole,
  vesmir,
  hvezdy,
  mitoza,
  MZ,
  DCERA,
  bunkicka,
  PREDKOVE,
  predek,
} from './cesta_spol.js';
import { obr } from './obrazky.js';

/* předpočítaný strom předků: 9 generací, každá buňka má dva rodiče; větví se do vějíře */
const GEN = 9;
function rodokmen(D) {
  const { W } = D,
    x0 = W * (D.tel ? 0.88 : 0.8),
    mid = (D.T + D.B) / 2 + D.H * 0.015,
    hh = D.B - D.T,
    r = rng(91),
    J = Array.from({ length: 1024 }, () => r() - 0.5);
  let j = 0;
  const cil = [0];
  for (let i = 1; i <= GEN; i++) cil.push((j = j * 2 + ((i * 7) % 3 === 0 ? 1 : 0)));
  const bod = (i, k) => {
    if (!i) return [x0, mid];
    const f = ((k + 0.5) / 2 ** i - 0.5) * (0.9 + 1.55 * (1 - 0.6 ** i)) + (J[(i * 97 + k) & 1023] * 0.5) / 2 ** i,
      q = (i / GEN) ** 0.88 * (1 + J[(i * 53 + k * 3) & 1023] * 0.05);
    return [x0 - W * (D.tel ? 0.9 : 0.74) * q * Math.cos(f * 0.62), mid + hh * 0.53 * q ** 0.62 * Math.sin(f)];
  };
  return { bod, cil, x0, mid };
}

/* štafeta: předkové stojí na niti za sebou a dívají se k prstu; světlo doběhne od první buňky až k němu, každého cestou
   rozsvítí a nikde se nezastaví. Šířky v bodech okna 1280 (na telefonu menší), mezery stejné. */
const RADA = [
  ['luca', 46],
  ['jadro', 58],
  ['pikaia', 92],
  ['acantho', 124],
  ['thrinax', 112],
  ['savec', 94],
  ['zena', 62],
];
function stafeta(D, t, n, L, fx, fy) {
  if (!isFinite(L)) return;
  const m = D.tel ? D.W / 640 : D.W / 1280,
    celkem = RADA.reduce((q, [, w]) => q + w * m, 0),
    zac = D.tel ? 24 : 30 * m,
    mez = Math.max(6, (L * (D.tel ? 0.9 : 0.93) - zac - celkem) / RADA.length),
    B0 = 4.3 /* kdy světlo vyběhne */,
    CAS = 4.4,
    beh = (t - B0) / CAS,
    dalsi = beh > 1.35 ? ((beh - 1.35) % 1.6) / 1 : -1,
    svetla = [beh, dalsi].filter((q) => q > 0 && q < 1).map((q) => q * L);
  let l = zac;
  RADA.forEach(([k, w0], i) => {
    const w = w0 * m,
      s = l + w / 2,
      [x, y] = n.na(s),
      [ax, ay] = n.na(Math.max(0, s - w * 0.3)),
      [bx, by] = n.na(Math.min(L, s + w * 0.3)),
      vpravo = bx >= ax,
      rot = Math.atan2((by - ay) * (vpravo ? 1 : -1), Math.abs(bx - ax)) * 0.8,
      a = hl(sat((t - 1.1 - i * 0.34) / 0.7)),
      prosel = sat((beh * L - s) / (40 * m) + 0.5),
      zablesk = Math.max(0, ...svetla.map((q) => Math.exp(-(((q - s) / (62 * m)) ** 2)))),
      j = sat((k === 'zena' ? 0.85 : 0.62) * prosel + zablesk);
    l += w + mez;
    if (a <= 0) return;
    D.svit(x, y - w * 0.12, w * (0.9 + 0.5 * zablesk), '120,240,196', (0.16 + 0.42 * j) * a);
    const vzhled = [
      [{ b1: '#2f8579', b2: '#0d3b3f', lem: ['#c8ffe6', 0.6, 2, 1.3] }, a],
      [{ b1: '#eafff5', b2: '#86e0bf' }, a * j],
    ];
    if (k === 'luca' || k === 'jadro') {
      bunkicka(D, x, y, w * 0.5, k === 'luca' ? ['170,255,214', '60,150,120', ''] : undefined, a);
      D.svit(x, y, w * 0.62, '214,255,236', 0.75 * a * j);
    } else if (k === 'zena') {
      const v = w * 2.45;
      D.loutka('zena', x, y + 4 * m, v, t, { b: '#2f8579', zrc: !vpravo, a, plna: 1 });
      D.loutka('zena', x, y + 4 * m, v, t, { b: '#d9fff0', zrc: !vpravo, a: a * j, plna: 1 });
    } else
      for (const [o, kr] of vzhled) {
        if (kr <= 0.01) continue;
        const v = w / D.sirka(k, 1),
          ryba = k === 'pikaia' || k === 'acantho',
          kyv = ryba ? 0.045 * Math.sin(t * (k === 'pikaia' ? 5 : 2.2)) : 0;
        D.sil(k, x, y + (ryba ? v * 0.5 : 3 * m), v, {
          ...o,
          a: kr,
          zrc: !vpravo,
          rot: rot + kyv,
        });
      }
  });
  for (const q of svetla) {
    const [x, y] = n.na(q);
    D.svit(x, y, 58 * m, '190,255,226', 0.85);
    D.svit(x, y, 17 * m, '255,255,255', 1);
  }
  /* doběhlo: prst se rozzáří */
  const dobeh = beh - 1;
  if (dobeh > 0) {
    D.svit(fx, fy, 170 * m * (D.tel ? 1.5 : 1), '206,255,232', 0.85 * Math.exp(-dobeh * 3.2) + 0.12);
    D.svit(fx, fy, 60 * m * (D.tel ? 1.5 : 1), '255,255,246', 0.9 * Math.exp(-dobeh * 2.2) + 0.25);
  }
}

export const ROD = {
  /* každá buňka vzniká z buňky: dělení za dělením, kamera sleduje jednu z dceřiných buněk */
  retez(D, t) {
    const { W, H } = D;
    tma(D, 'ret0', '#0c3038', '#071a24');
    D.smeti(21, 40, t, { barva: '150,230,210', a: 0.28, r0: 1, r1: 4, vx: -16 });
    const TG = 2.5,
      ph = t / TG + 0.1,
      k = Math.floor(ph),
      f = ph - k,
      v = Math.min(W * (D.tel ? 1.0 : 0.58), (D.B - D.T) * 1.12),
      cx = W * (D.tel ? 0.56 : 0.6),
      cy = (D.T + D.B) / 2 - H * (D.tel ? 0.06 : 0.035),
      e = hl(sat((f - 0.7) / 0.3)),
      zv = mix(1, MZ.r / DCERA.r, e),
      x = cx - e * DCERA.x * v * zv;
    D.nit(
      [
        [-20, cy],
        [x - v * 0.1, cy],
        [x + DCERA.x * v * zv * hl(sat((f - 0.3) / 0.3)), cy],
      ],
      t,
      { a: 0.9, rych: 220 }
    );
    /* sestry minulých dělení odplouvají do minulosti */
    for (let j = Math.max(-2, k - 3); j < k; j++) {
      const q = ph - j - 1,
        sx = cx - (0.5 + 0.34 * q) * v - DCERA.x * v * zv * 0,
        sy = cy + (j % 2 ? 1 : -1) * v * 0.1 * Math.min(2.4, q + 0.3);
      mitoza(D, sx, sy, v * (1 - 0.13 * q), 0, Math.max(0, 0.85 - q * 0.3), j * 0.8);
    }
    D.svit(x, cy, v * 0.42, '70,190,170', 0.28);
    mitoza(D, x, cy, v * zv, sat(f / 0.7), 1);
    if (e > 0) mitoza(D, x + DCERA.x * v * zv, cy, v, 0, e);
    D.vineta(0.5);
    D.zastavka('pravidlo života', 'Buňka z buňky', t);
    const y = Math.min(D.B - H * (D.tel ? 0.085 : 0.06), cy + v * 0.36),
      vel = D.tel ? 22 : Math.round(Math.min(38, W * 0.026));
    D.titul('„Omnis cellula e cellula“', W * (D.tel ? 0.5 : 0.6), y, vel, {
      zar: 'center',
      a: hl(sat((t - 1.6) / 1.2)),
      barva: '#ffeccb',
    });
    D.napis('Rudolf Virchow, 1855', W * (D.tel ? 0.5 : 0.6), y + vel * 1.05, D.tel ? 14 : 17, {
      zar: 'center',
      a: hl(sat((t - 5.4) / 0.8)),
    });
    D.napis(
      'Robert Remak to ukázal už v roce 1852',
      W * (D.tel ? 0.5 : 0.6),
      y + vel * 1.05 + (D.tel ? 20 : 25),
      D.tel ? 13 : 15.5,
      {
        zar: 'center',
        a: hl(sat((t - 9.4) / 0.8)),
        barva: '#cfeee0',
      }
    );
  },
  /* strom předků: nit se u každé generace dotkne dvou buněk */
  rodice(D, t) {
    const { W, H, g } = D,
      { bod, cil, x0 } = rodokmen(D),
      sum = 1 - hl(sat((t - 9) / 2)) * 0.72;
    tma(D, 'rdc0', '#112338', '#0a1424');
    D.svit(x0, (D.T + D.B) / 2, H * 0.7, '110,150,210', 0.18);
    D.smeti(12, 40, t, { barva: '190,214,255', a: 0.25, r0: 1, r1: 3, vx: -14 });
    const c = D.plat('rodokmen2', W, H, (x) => {
        x.lineCap = 'round';
        for (let i = 1; i <= GEN; i++)
          for (let k = 0; k < 2 ** i; k++) {
            const [ax, ay] = bod(i - 1, k >> 1),
              [bx, by] = bod(i, k),
              m = k & 1;
            x.strokeStyle = m ? `rgba(150,200,255,${0.66 - i * 0.042})` : `rgba(255,190,170,${0.66 - i * 0.042})`;
            x.lineWidth = Math.max(0.55, 3 - i * 0.3);
            x.beginPath();
            x.moveTo(ax, ay);
            x.bezierCurveTo(mix(ax, bx, 0.5), ay, mix(ax, bx, 0.45), by, bx, by);
            x.stroke();
          }
      }),
      fr = mix(x0, -20, hl(sat((t - 0.3) / 4.2)));
    if (fr < W) {
      const s = c.width / W;
      g.globalAlpha = sum;
      g.drawImage(c, fr * s, 0, (W - fr) * s, c.height, fr, 0, W - fr, H);
      g.globalAlpha = 1;
    }
    /* buňky: do páté generace vajíčka a spermie, dál jen světélka */
    for (let i = 1; i <= GEN; i++)
      for (let k = 0; k < 2 ** i; k++) {
        const [x, y] = bod(i, k),
          a = sat((x + 24 - fr) / 60) * sum;
        if (a <= 0) continue;
        const b = k & 1 ? ['190,222,255', '70,110,170', ''] : ['255,220,204', '190,110,104', '255,206,150'];
        if (i < 6) bunkicka(D, x, y, Math.max(3.5, (19 - i * 2.9) * D.s * 1.3 * (k & 1 ? 0.7 : 1)), b, a);
        else D.svit(x, y, (13 - i * 0.9) * D.s * 1.2, k & 1 ? '170,210,255' : '255,206,186', a * 0.8);
      }
    const N = [[W * 1.03, bod(0, 0)[1]]].concat(cil.map((k, i) => bod(i, k)));
    N.push([-30, N[N.length - 1][1] - 6]);
    D.nit(D.krivka(N, 10), t, { do_: hl(sat((t - 0.4) / 4.4)), sila: 1.1 + 0.3 * (1 - sum) });
    bunkicka(D, x0, bod(0, 0)[1], 26 * D.s * 1.3, ['170,255,214', '60,150,120', '150,110,255'], 1);
    D.vineta(0.45);
    D.zastavka('generace za generací', 'Pořád buňka z buňky', t);
    if (!D.tel) {
      const [x, y] = bod(1, 0),
        [x3, y3] = bod(2, 3);
      D.stitek('tvoji rodiče', x, y - 12, x + 40, Math.max(D.T + 40, y - H * 0.15), sat((t - 1.2) / 0.6) * sum, 16);
      D.stitek('prarodiče', x3, y3 + 10, x3 + 60, Math.min(D.B - 6, y3 + H * 0.11), sat((t - 1.8) / 0.6) * sum, 16);
    }
  },
  /* z bříška prstu stoupá nit k pravému konci kalendáře vesmíru */
  kalendar(D, t) {
    const { W, H, g } = D;
    vesmir(D, t, 9, ['#0c1d33', '#070f1f', '#03060c']);
    const im = obr('p15_dlan'),
      [bu, bv] = DATA.p15_dlan ? DATA.p15_dlan.brisko : [0.64, 0.216],
      v = Math.min(H * 0.86, W * (D.tel ? 1.25 : 0.62)),
      cx = W * (D.tel ? 0.56 : 0.52) + D.px(0.5),
      yb = D.B - v * (D.tel ? 0.56 : 0.57) + D.py(0.4),
      a = hl(sat(t / 0.8));
    D.svit(cx, yb, H * 0.55, '110,230,190', 0.17 + 0.05 * Math.sin(t * 2));
    if (im) {
      g.globalAlpha = a;
      g.drawImage(im, cx - bu * v, yb - bv * v, v, v);
      g.globalAlpha = 1;
    }
    dole(D, 0.95);
    /* pás kalendáře je v horním pruhu kina, jeho konec = dnešek */
    const kw = Math.min(1100, W * 0.92),
      xk = W / 2 + kw / 2 - 4,
      yk = H * 0.09 - 22,
      B = D.krivka(
        [
          [cx, yb],
          [mix(cx, xk, 0.2), yb - H * 0.035],
          [mix(cx, xk, 0.55), yb + H * 0.02],
          [mix(cx, xk, 0.9), D.T + H * 0.07],
          [xk, yk],
        ],
        22
      );
    D.svit(cx, yb, 34 + 6 * Math.sin(t * 4), '190,255,224', a);
    D.nit(B, t, { do_: hl(sat((t - 0.2) / 1.8)), sila: 1.15 });
    D.vineta(0.4);
  },
  zpet: (D, t) => ROD.kalendar(D, t + 9),
  /* znělka série „Všechno začíná“: žár, první atomy, hvězdy, které vaří těžší prvky */
  prolog(D, t) {
    const { W, H, g } = D,
      cx = W / 2 + D.px(0.1),
      cy = (D.T + D.B) / 2,
      m = Math.min(W, H);
    g.fillStyle = '#010206';
    g.fillRect(0, 0, W, H);
    const chl = sat(t / 7.5); /* chladne */
    hvezdy(D, t, 13, Math.round(W * 0.2), 0.05, sat((t - 7) / 2.4));
    /* rozpínající se žár */
    const u = 1 - Math.exp(-t * 0.9),
      R = m * (0.1 + 1.5 * u);
    const zhasni = 1 - 0.8 * sat((t - 9) / 1.8); /* žár pohasne, když se obal hvězdy rozletí */
    D.svit(
      cx,
      cy,
      R,
      `255,${mix(236, 120, chl) | 0},${mix(214, 60, chl) | 0}`,
      (1 - 0.78 * sat((t - 0.6) / 5)) * zhasni
    );
    D.svit(cx, cy, R * 0.45, '255,250,240', 1 - sat(t / 2.6));
    D.svit(cx, cy, m * (0.3 + 2.4 * u), '255,150,90', 0.34 * (1 - 0.7 * sat((t - 3) / 4)) * zhasni);
    if (t < 1.1) {
      g.fillStyle = `rgba(255,250,240,${(1 - t / 1.1) ** 2})`;
      g.fillRect(0, 0, W, H);
    }
    D.mlha(
      cy - m * 0.16,
      m * 0.9,
      '255,176,120',
      0.4 * sat((t - 1.6) / 1.6) * (1 - 0.8 * sat((t - 5.5) / 3)),
      t * 9,
      0.1,
      1.4
    );
    D.mlha(
      cy + m * 0.2,
      m * 0.8,
      '150,60,44',
      0.5 * sat((t - 1.6) / 1.6) * (1 - 0.8 * sat((t - 5.5) / 3)),
      -t * 7,
      0.15,
      1.7
    );
    /* vodík a helium letí ven a zpomalují */
    const r = rng(20);
    for (let i = 0; i < 300; i++) {
      const f = r() * TAU,
        d = m * (0.08 + r() ** 0.6 * 0.95) * (1 - Math.exp(-Math.max(0, t - 0.25) * (0.34 + r() * 0.2))) * 1.25,
        he = i % 12 === 0,
        x = cx + Math.cos(f) * d * (W > H ? 1.35 : 1) + Math.sin(t * 0.7 + i) * 3,
        y = cy + Math.sin(f) * d * (W > H ? 0.85 : 1.35),
        a = sat((t - 0.4) / 0.8) * (0.85 - 0.45 * sat((t - 6.5) / 3));
      D.svit(x, y, (he ? 19 : 9.5) * D.s, he ? '255,206,110' : '176,214,255', a);
      if (he) D.K.kruh(x, y, 2.4 * D.s, 'rgba(255,250,230,' + a.toFixed(3) + ')');
    }
    const at = sat((t - 2.4) / 0.8) * (1 - sat((t - 6.6) / 0.9)),
      vl = D.tel ? 17 : 21,
      yl = D.B - H * 0.02;
    D.svit(cx - W * 0.12 - 12, yl, 13, '176,214,255', at);
    D.napis('vodík', cx - W * 0.12, yl, vl, { a: at });
    D.svit(cx + W * 0.06 - 14, yl, 17, '255,214,130', at);
    D.napis('helium', cx + W * 0.06, yl, vl, { a: at });
    /* hvězdy se rozsvítí, jedna vybuchne a rozhodí uhlík, kyslík a železo */
    const S = [
      [0.2, 0.36, 1, '190,214,255'],
      [0.33, 0.66, 0.6, '255,226,180'],
      [0.5, 0.46, 1.7, '214,228,255'],
      [0.67, 0.3, 0.7, '255,206,160'],
      [0.79, 0.6, 1.1, '196,216,255'],
      [0.88, 0.34, 0.6, '255,236,206'],
      [0.1, 0.62, 0.55, '255,214,170'],
    ];
    S.forEach(([x, y, v, b], i) => {
      const a = hl(sat((t - 6.3 - i * 0.22) / 0.7)) * (i === 2 ? 1 - sat((t - 9.3) / 0.5) * 0.8 : 1),
        X = x * W,
        Y = D.T + y * (D.B - D.T);
      if (a <= 0) return;
      D.svit(X, Y, 80 * v * D.s, b, 0.42 * a);
      D.hvezda(X, Y, 215 * v * D.s * (0.97 + 0.03 * Math.sin(t * 2.1 + i * 2)), b, a);
    });
    const w = t - 9.3;
    if (w > 0) {
      const X = 0.5 * W,
        Y = D.T + 0.46 * (D.B - D.T),
        q = 1 - Math.exp(-w * 1.1),
        PRV = [
          ['uhlík', '150,214,190'],
          ['kyslík', '130,200,255'],
          ['železo', '255,150,110'],
        ];
      /* rozlétlý obal: skutečný zbytek hvězdy (Cassiopeia A, Webbův dalekohled) – jsou v něm právě tyhle prvky */
      const im = obr('p14_casa'),
        sir = Math.max((D.B - D.T) * 1.55, W * (D.tel ? 1.5 : 0)) * mix(0.3, 1, 1 - Math.exp(-w * 1.25));
      if (im) {
        /* okraj snímku rozplynout do ztracena, jinak by na mlze svítil obdélník */
        const c = D.plat(
          'casa_obal',
          900,
          1030,
          (q) => {
            q.drawImage(im, 0, 0, 900, 1030);
            q.globalCompositeOperation = 'destination-in';
            q.translate(414, 515);
            q.scale(1, 1.12);
            const gr = q.createRadialGradient(0, 0, 250, 0, 0, 452);
            gr.addColorStop(0, '#000');
            gr.addColorStop(0.45, 'rgba(0,0,0,0.75)');
            gr.addColorStop(1, 'rgba(0,0,0,0)');
            q.fillStyle = gr;
            q.fillRect(-900, -1000, 1800, 2000);
          },
          1
        );
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = hl(sat(w / 0.9));
        const vys = (sir * im.naturalHeight) / im.naturalWidth;
        g.drawImage(c, X - sir * 0.46, Y - vys * 0.5, sir, vys);
        g.globalAlpha = 1;
        g.globalCompositeOperation = 'source-over';
      }
      D.svit(X, Y, m * 0.42 * q + 30, '255,236,214', Math.exp(-w * 1.5));
      PRV.forEach(([jm, b], i) => {
        const a = hl(sat((w - 0.5 - i * 0.3) / 0.6)),
          x = X + (i - 1) * Math.min(W * 0.3, 190);
        D.svit(x - 12, yl, 14, b, a);
        D.napis(jm, x, yl, vl, { a });
      });
      D.napis('Cassiopeia A: ESA/Webb, NASA, CSA, STScI', W - 24, D.T + (D.tel ? 40 : 66), D.tel ? 11 : 12, {
        zar: 'right',
        a: 0.75 * sat((w - 0.6) / 0.8),
      });
    }
    D.vineta(0.35);
    const vt = Math.round(Math.min(W * 0.062, H * 0.062, 54));
    D.titul('Všechno začíná', W / 2, D.T + vt * 0.75, vt, {
      zar: 'center',
      tuc: 420,
      prost: vt * 0.12,
      a: hl(sat((t - 1.7) / 1.1)) * (1 - sat((t - 8.2) / 1.2)),
      barva: '#fff3df',
      stin: 0.9,
    });
  },
  /* cesta dopředu: po niti probleskují předkové */
  vpred(D, t) {
    const { W, H } = D,
      y = (D.T + D.B) / 2;
    vesmir(D, t, 44, ['#0a2632', '#06141d', '#02060b']);
    /* šmouhy rychlosti */
    const r = rng(3),
      g = D.g;
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 46; i++) {
      const z = 0.3 + r() * 0.7,
        w = W * 1.5,
        x = (((r() * w - t * 720 * z) % w) + w) % w,
        yy = r() * H;
      g.globalAlpha = 0.13 * z;
      g.strokeStyle = '#bfffe2';
      g.lineWidth = 1.4 * z;
      g.beginPath();
      g.moveTo(x - W * 0.2, yy);
      g.lineTo(x - W * 0.2 + 150 * z, yy);
      g.stroke();
    }
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
    const B = [];
    for (let x = -20; x <= W + 20; x += 18)
      B.push([x, y + Math.sin(x * 0.006 + t * 2.4) * H * 0.025 + Math.sin(x * 0.014 - t * 1.7) * H * 0.012]);
    D.nit(B, -t * 3.2, { sila: 1.35 });
    const T = 0.95;
    PREDKOVE.forEach((o, i) => {
      const p = (t - 0.35 - i * T) / (T * 1.75);
      if (p <= 0 || p >= 1) return;
      const x = mix(W * 1.12, -W * 0.12, p < 0.5 ? 0.5 * (1 - (1 - 2 * p) ** 1.8) : 0.5 + 0.5 * (2 * p - 1) ** 1.8),
        a = sat(p / 0.16) * (1 - sat((p - 0.84) / 0.16)),
        v = Math.min(H * 0.42, W * 0.5);
      D.svit(x, y, v * 0.75, '110,240,190', 0.32 * a);
      predek(D, o.k, x, y - H * 0.01, v, t, a, true);
      D.napis(o.jm, x, y + v * 0.5, D.tel ? 16 : 20, { zar: 'center', a: a * sat((0.5 - Math.abs(p - 0.5)) / 0.25) });
    });
    D.vineta(0.45);
    D.zastavka('zpátky k dnešku', 'Kudy nit prošla', t);
  },
  /* nit doběhne do prstu; podél ní štafeta předků */
  prst(D, t) {
    const { W, H, g } = D;
    vesmir(D, t, 45, ['#132538', '#0a1524', '#03060c']);
    const im = obr('p15_dlan'),
      [bu, bv] = DATA.p15_dlan ? DATA.p15_dlan.brisko : [0.64, 0.216],
      v = Math.min(H * 1.0, W * (D.tel ? 1.15 : 0.62)),
      fx = W * (D.tel ? 0.6 : 0.73) + D.px(0.5),
      fy = (D.T + D.B) / 2 + H * (D.tel ? 0.13 : 0.0);
    D.svit(fx, fy, H * 0.5, '255,190,150', 0.2);
    if (im) {
      g.save();
      g.globalAlpha = hl(sat(t / 0.9));
      g.translate(fx, fy);
      g.rotate(-Math.PI / 2 + 0.12);
      g.drawImage(im, -bu * v, -bv * v, v, v);
      g.restore();
      g.globalAlpha = 1;
    }
    const uz = D.tel,
      B = D.krivka(
        uz
          ? [
              [-20, D.T + H * 0.13],
              [W * 0.3, D.T + H * 0.1],
              [W * 0.74, D.T + H * 0.17],
              [W * 0.55, D.T + H * 0.29],
              [W * 0.2, D.T + H * 0.33],
              [W * 0.3, fy - H * 0.02],
              [fx, fy],
            ]
          : [
              [-20, fy - H * 0.13],
              [W * 0.14, fy - H * 0.06],
              [W * 0.32, fy + H * 0.06],
              [W * 0.5, fy + H * 0.015],
              [W * 0.64, fy - H * 0.03],
              [fx, fy],
            ]
      ),
      n = D.nit(B, -t, { do_: hl(sat((t - 0.2) / 2)), sila: 1.2 });
    D.svit(fx, fy, 40 + 9 * Math.sin(t * 4), '206,255,232', sat((t - 1.9) / 0.5));
    if (n) stafeta(D, t, n, n.L / Math.max(0.001, hl(sat((t - 0.2) / 2))), fx, fy);
    D.vineta(0.42);
    D.zastavka('dnes', 'Nit se nepřetrhla', t);
  },
};

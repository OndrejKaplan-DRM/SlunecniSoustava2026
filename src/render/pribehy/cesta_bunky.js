// Soustava 200 – P15 Buňka, která nikdy neumřela (3.2): dioráma buněk na niti (akce rod:*): rybka u prstu, buňka s jádrem,
// bakterie v archeonu, LUCA, nitě ke všemu živému a jiní mikrobi, jejichž nitě se přetrhly. Obrazy tools/ilustrace/zivot*.py,
// siluety PhyloPic; všechno je ilustrace.
import DATA from '../../data/ilustrace.json';
import { TAU, rng, hl, sat, mix, tma, dole, nahore, vesmir, bunkicka, fag, krouzek } from './cesta_spol.js';
import { obr } from './obrazky.js';

/* obraz přes celé okno s pomalým přiblížením */
const obraz = (D, jm, t, fx = 0.5, fy = 0.5, z0 = 1.02, z1 = 1.12, a = 1) =>
  D.deska(jm, 0.3, fx, fy, mix(z0, z1, 1 - Math.exp(-t / 9)), a);
/* na výšku: obraz se vejde na šířku (z = šířka vůči oknu), nahoře a dole se rozplyne do ztmavené zvětšené kopie */
function naVysku(D, jm, t, fx, fy, z) {
  const im = obr(jm);
  if (!im) return null;
  const { W, H, g } = D;
  D.deska(jm, 0.1, fx, fy, 1.5);
  g.fillStyle = 'rgba(2,8,14,0.5)';
  g.fillRect(0, 0, W, H);
  const w = W * z * (1 + 0.05 * (1 - Math.exp(-t / 9))),
    h = (w * im.height) / im.width,
    c = D.plat('vys|' + jm, 640, (640 * im.height) / im.width, (x, a, b) => {
      x.drawImage(im, 0, 0, a, b);
      x.globalCompositeOperation = 'destination-in';
      const gr = x.createLinearGradient(0, 0, 0, b);
      gr.addColorStop(0, 'rgba(0,0,0,0)');
      gr.addColorStop(0.16, '#000');
      gr.addColorStop(0.84, '#000');
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = gr;
      x.fillRect(0, 0, a, b);
    }),
    x0 = W / 2 - fx * w,
    y0 = (D.T + D.B) / 2 - fy * h;
  g.drawImage(c, x0, y0, w, h);
  return { x: (u) => x0 + u * w, y: (v) => y0 + v * h, m: w };
}

export const BUNKY = {
  /* rybka bez čelistí u článku skutečného prstu */
  rybka(D, t) {
    const { W, H } = D;
    D.vrstva('ryk0', 0.05, (x) =>
      D.spad(x, [
        [0, '#1c6a7e'],
        [0.4, '#0f4358'],
        [1, '#030d17'],
      ])
    );
    D.paprsky(W * 0.34 + D.px(0.1), -20, 10, H * 0.9, '180,240,255', 0.3, t, 0.8, W * 0.14);
    D.smeti(9, 40, t, { barva: '190,236,255', a: 0.32, r0: 1, r1: 4, vy: -5 });
    const o = DATA.p15_prst,
      im = obr('p15_prst'),
      sir = Math.max(W * 1.06, H * (D.tel ? 1.38 : 1.5)) * (1 + 0.05 * (1 - Math.exp(-t / 9))),
      px0 = D.tel ? W * 0.5 - 0.452 * sir : W - sir + W * 0.03 + D.px(0.5),
      py0 = D.tel ? H * 0.2 : H * 0.13,
      q = im && { x: (u) => px0 + u * sir, y: (v) => py0 + (v * sir * 9) / 16, m: sir };
    if (im) D.g.drawImage(im, px0, py0, sir, (sir * 9) / 16);
    dole(D, 0.55);
    nahore(D, 0.35);
    D.vineta(0.4);
    if (q && o) {
      /* délka rybky: kóta podél těla */
      const g = D.g,
        a = hl(sat((t - 1.6) / 0.9)),
        [x0, y0] = [q.x(o.hlava[0]), q.y(o.hlava[1])],
        [x1, y1] = [q.x(o.ocas[0]), q.y(o.ocas[1])],
        L = Math.hypot(x1 - x0, y1 - y0),
        nx = (y1 - y0) / L,
        ny = -(x1 - x0) / L,
        d = L * 0.2,
        e = mix(0.5, 1, a),
        P = (u) => [mix(x0, x1, 0.5 + (u - 0.5) * e) + nx * d, mix(y0, y1, 0.5 + (u - 0.5) * e) + ny * d];
      g.globalAlpha = a;
      g.strokeStyle = '#eafcff';
      g.lineWidth = 1.8;
      g.beginPath();
      for (const u of [0, 1]) {
        const [x, y] = P(u);
        g.moveTo(x - nx * 8, y - ny * 8);
        g.lineTo(x + nx * 8, y + ny * 8);
      }
      g.moveTo(...P(0));
      g.lineTo(...P(1));
      g.stroke();
      g.globalAlpha = 1;
      const [mx, my] = P(0.5);
      D.titul('asi 2,8 cm', mx + nx * 20, my + ny * 20, D.tel ? 19 : 25, { zar: 'center', a });
      D.nit(
        D.krivka([
          [W * 1.02, y1 - H * 0.12],
          [mix(x0, x1, 1.25), y1 - 2],
          [x1, y1],
          [x0, y0],
          [x0 - W * 0.14, y0 - H * 0.03],
          [-W * 0.02, y0 + H * 0.03],
        ]),
        t,
        { a: 0.72, do_: hl(sat(t / 1.6)), sila: 0.8 }
      );
    }
    D.zastavka('17. prosince', 'Tvůj předek: rybka bez čelistí', t);
  },
  /* buňka s jádrem; druhá věta: tvoje buňky mají stejnou stavbu */
  jadro(D, t) {
    const o = DATA.p15_bunka,
      q = obraz(D, 'p15_bunka', t, D.tel ? 0.46 : 0.5, 0.5, D.tel ? 1.0 : 1.03, D.tel ? 1.06 : 1.14);
    D.smeti(2, 26, t, { barva: '170,255,230', a: 0.28, r0: 1, r1: 5 });
    nahore(D, 0.5);
    dole(D, 0.4);
    D.vineta(0.35);
    if (q && o) {
      const { W } = D,
        x = q.x(o.jadro[0]),
        y = q.y(o.jadro[1]),
        vl = D.tel ? 17 : 21;
      D.svit(x, y, q.m * 0.09, '196,160,255', 0.35 * (0.6 + 0.4 * Math.sin(t * 2)) * sat((t - 0.8) / 0.8));
      D.stitek(
        'jádro s DNA',
        x,
        y,
        D.tel ? x + 10 : x - W * 0.15,
        D.tel ? D.B - 14 : D.B - 8,
        sat((t - 0.9) / 0.7),
        vl
      );
      if (!D.tel)
        D.stitek('buněčná blána', q.x(0.078), q.y(0.64), q.x(0.078) + W * 0.045, D.B - 8, sat((t - 1.5) / 0.7), vl - 3);
    }
    D.zastavka('18. listopadu', 'Buňka s jádrem', t);
  },
  /* bakterie, která zůstala uvnitř: dnešní mitochondrie → dávné setkání → společná buňka → kyslík */
  mito(D, t) {
    const { W, H, g } = D,
      cx = W * 0.5,
      cy = (D.T + D.B) / 2;
    tma(D, 'mit0', '#0e2f3c', '#081b28');
    D.smeti(31, 44, t, { barva: '170,220,240', a: 0.26, r0: 1, r1: 4.5, vx: 4 });
    const a1 = 1 - hl(sat((t - 3) / 0.9)) /* mitochondrie zblízka */,
      a2 = hl(sat((t - 3.1) / 1)) * (1 - hl(sat((t - 14.6) / 1.1))) /* setkání */,
      a3 = hl(sat((t - 14.8) / 1.1)) * (1 - hl(sat((t - 18.4) / 1))) /* společná buňka */,
      a4 = hl(sat((t - 18.5) / 1));
    const vm = Math.min(W * (D.tel ? 1.12 : 0.74), (D.B - D.T) * 1.55);
    if (a1 > 0) {
      D.svit(cx, cy, vm * 0.55, '255,140,70', 0.3 * a1);
      D.kus('p15_mito', cx + D.px(0.6), cy + 5 * Math.sin(t), vm * (1 + 0.02 * t), a1, -0.06);
    }
    if (a2 > 0) {
      const v = Math.min(W * (D.tel ? 1.3 : 0.72), (D.B - D.T) * 1.68),
        ax = cx - W * (D.tel ? 0.04 : 0.08),
        ay = cy + H * 0.01,
        u = hl(sat((t - 4) / 5.4)),
        bx = mix(ax + v * 0.86, ax + v * 0.07, u),
        by = mix(ay - v * 0.2, ay + v * 0.03, hl(u)) + Math.sin(t * 1.4) * 5 * (1 - u),
        uh = mix(0.5, 0.16, u) + 0.05 * Math.sin(t * 1.1),
        dv = 1 + 0.012 * Math.sin(t * 1.6);
      /* kužel výběžků se k bakterii mírně natočí */
      D.svit(ax, ay, v * 0.42, '160,140,255', 0.26 * a2);
      if (u < 0.62) D.kus('p15_bakterie', bx, by, v * 0.31, a2, uh);
      D.kus(
        'p15_archeon',
        ax,
        ay,
        v * 1.512 * dv,
        a2,
        0.05 * Math.sin(t * 0.5) + 0.1 * u
      ); /* obraz sahá 1,5× dál než buňka: dlouhé výběžky */
      if (u >= 0.62) D.kus('p15_bakterie', bx, by, v * 0.31, a2, uh);
      D.svit(
        bx,
        by,
        v * 0.2,
        '255,170,90',
        a2 * (0.25 + 0.45 * hl(sat((t - 9.4) / 1)) * (0.7 + 0.3 * Math.sin(t * 4)))
      );
      D.napis('bakterie', bx, by - v * 0.105, D.tel ? 16 : 19, {
        zar: 'center',
        a: a2 * sat((t - 4.4) / 0.6),
        barva: '#ffdcb8',
      });
      D.napis('archeon', ax - v * 0.02, ay + v * 0.225, D.tel ? 16 : 19, {
        zar: 'center',
        a: a2 * sat((t - 10.6) / 0.6),
        barva: '#e2d8ff',
      });
    }
    if (a3 > 0) {
      obraz(D, 'p15_bunka', t - 14.8, 0.55, 0.5, 1.03, 1.2, a3);
      D.smeti(2, 20, t, { barva: '170,255,230', a: 0.25 * a3, r0: 1, r1: 5 });
    }
    if (a4 > 0) {
      const v = vm * 1.05,
        zr = 0.7 + 0.3 * Math.sin(t * 3);
      D.svit(cx, cy, v * 0.62, '255,140,70', (0.3 + 0.2 * zr) * a4);
      D.kus('p15_mito', cx, cy, v, a4, 0.05);
      D.svit(cx, cy, v * 0.4, '255,190,110', 0.22 * zr * a4);
      /* molekuly kyslíku plynou dovnitř a mizí */
      const r = rng(8);
      for (let i = 0; i < 26; i++) {
        const f = r() * TAU,
          p = (t * (0.13 + r() * 0.08) + r()) % 1,
          d = mix(0.72, 0.16, hl(p)) * v,
          x = cx + Math.cos(f) * d * 1.15 + Math.sin(t + i) * 4,
          y = cy + Math.sin(f) * d * 0.62,
          a = a4 * sat(p / 0.15) * (1 - hl(sat((p - 0.72) / 0.28))),
          q = f + t * 0.8,
          ro = 7.5 * D.s * 1.2;
        for (const s of [-1, 1]) {
          const X = x + Math.cos(q) * ro * 0.62 * s,
            Y = y + Math.sin(q) * ro * 0.62 * s;
          D.svit(X, Y, ro * 2, '130,200,255', 0.5 * a);
          g.globalAlpha = a;
          D.K.kruh(X, Y, ro * 0.8, s > 0 ? '#bfe2ff' : '#8fc6f5');
          g.globalAlpha = 1;
        }
      }
      D.napis('kyslík z tvého dechu', W * 0.5, D.T + (D.tel ? H * 0.13 : 26), D.tel ? 17 : 20, {
        zar: 'center',
        a: a4 * sat((t - 19.6) / 0.7),
        barva: '#d8efff',
      });
    }
    nahore(D, 0.4);
    D.vineta(0.45);
    D.zastavka(
      '18. listopadu',
      t < 14.8 ? 'Bakterie, která zůstala uvnitř' : t < 18.5 ? 'Z nich je buňka s jádrem' : 'Mitochondrie',
      t < 14.8 ? t : t < 18.5 ? t - 14.8 : t - 18.5
    );
  },
  /* LUCA u horkého pramene; nit v ní končí */
  luca(D, t) {
    const { W, H } = D,
      q = D.tel ? naVysku(D, 'p15_luca', t, 0.571, 0.5, 1.72) : obraz(D, 'p15_luca', t, 0.5, 0.5, 1.0, 1.07);
    D.smeti(14, 46, t, { barva: '255,206,150', a: 0.42, r0: 1, r1: 4.5, vy: -16, vx: 5 });
    if (q) {
      const x = q.x(0.571),
        y = q.y(0.5);
      D.svit(x, y, q.m * 0.2, '150,255,206', 0.16 + 0.07 * Math.sin(t * 2.2));
      D.nit(
        D.krivka([
          [W * 1.02, D.T + H * 0.1],
          [mix(W, x, 0.35), y - H * 0.2],
          [mix(W, x, 0.72), y - H * 0.07],
          [x, y],
        ]),
        t,
        { do_: hl(sat((t - 0.3) / 1.8)) }
      );
      D.svit(x, y, 30 + 7 * Math.sin(t * 4), '214,255,236', sat((t - 1.8) / 0.6));
    }
    nahore(D, 0.5);
    dole(D, 0.45);
    D.vineta(0.4);
    D.zastavka('11. září', 'LUCA', t);
    D.napis(
      'poslední společný předek všeho živého',
      D.tel ? 18 : Math.max(28, W * 0.042),
      D.T + (D.tel ? 76 : 22 + Math.min(46, W * 0.027) * 2.05),
      D.tel ? 14 : 18,
      {
        a: sat((t - 1.2) / 0.8),
        barva: '#d9fbe9',
      }
    );
  },
  /* z LUCA vedou nitě ke všemu, co dnes žije */
  vse(D, t) {
    const { W, H } = D;
    vesmir(D, t, 42, ['#0b2733', '#07161f', '#02060b']);
    D.svit(W * 0.14, (D.T + D.B) / 2, H * 0.6, '90,220,170', 0.22);
    const x0 = W * (D.tel ? 0.13 : 0.15) + D.px(0.5),
      y0 = (D.T + D.B) / 2,
      x1 = W * (D.tel ? 0.8 : 0.81),
      hh = D.B - D.T,
      /* konce nití odshora: [silueta, zvýraznění, popisek] */
      K = [
        ['kaprad', 0, ''],
        ['zena', 1, 'ty'],
        ['kos', 0, ''],
        ['savec', 0, ''],
        ['smrk', 2, 'smrk za oknem'],
        ['cykas', 0, ''],
        ['krinoid', 0, ''],
        ['bakt', 3, 'bakterie ve střevě'],
        ['vauxia', 0, ''],
      ],
      u = hl(sat((t - 0.2) / 2.4)),
      B = (y) => D.K.bezier([x0, y0], [mix(x0, x1, 0.34), y0], [mix(x0, x1, 0.5), y], [x1, y], 34);
    const r = rng(77);
    for (let i = 0; i < 46; i++) {
      const y = D.T + hh * (0.0 + (i / 45) * 1.0) + (r() - 0.5) * 12;
      D.nit(B(y), t, { do_: u * (0.86 + 0.14 * r()), a: 0.2, sila: 0.36, pulz: 0 });
    }
    K.forEach(([jm, z, txt], i) => {
      if (D.tel && !z && i) return; /* na telefonu jen tři hlavní a okraje: vejdou se popisky */
      const y = D.T + hh * (0.09 + (i / (K.length - 1)) * 0.82),
        s = z ? hl(sat((t - 1.6 - z * 1.15) / 0.8)) : 0,
        xk = z ? x1 : x1 - W * (D.tel ? 0.1 : 0.075),
        R = Math.min(hh * 0.056, W * 0.045) * (z ? 1.3 + 0.5 * s : 1),
        a = sat((t - 1.9 - i * 0.05) / 0.6);
      D.nit(D.K.bezier([x0, y0], [mix(x0, xk, 0.34), y0], [mix(x0, xk, 0.5), y], [xk, y], 34), t, {
        do_: u,
        a: 0.5 + 0.5 * s,
        sila: 0.6 + 0.5 * s,
        pulz: z ? 1 : 0.4,
      });
      krouzek(D, jm, xk, y, R, a, {
        v: jm === 'zena' ? 1 : 1.35,
        kresli:
          jm === 'zena'
            ? (X, Y, Q, al) => D.loutka('zena', X, Y + Q * 0.78, Q * 1.62, 0, { b: '#eafff4', a: al })
            : jm === 'bakt'
              ? (X, Y, Q, al) => D.kus('p15_bakterie', X, Y, Q * 1.6, al, -0.35)
              : null,
      });
      if (txt)
        D.napis(txt, x1 + (D.tel ? 0 : R + 12), y + (D.tel ? R + 13 : 0), D.tel ? 14 : 18, {
          a: s,
          zar: D.tel ? 'center' : 'left',
        });
    });
    bunkicka(D, x0, y0, Math.min(hh * 0.12, W * 0.1), ['170,255,214', '60,150,120', ''], 1);
    D.svit(x0, y0, hh * 0.2, '170,255,214', 0.3 + 0.1 * Math.sin(t * 3));
    D.napis('LUCA', x0, y0 + Math.min(hh * 0.12, W * 0.1) + 18, D.tel ? 15 : 18, { zar: 'center', a: sat(t / 0.6) });
    D.vineta(0.4);
    D.zastavka('od 11. září do dneška', 'Nitě ke všemu živému', t);
  },
  /* jiní mikrobi kolem LUCA: jejich nitě se přetrhly; viry útočí */
  jine(D, t) {
    const { W, H } = D,
      hh = D.B - D.T;
    vesmir(D, t, 43, ['#2a1d22', '#120d16', '#050308']);
    D.svit(W * 0.2, D.B, H * 0.7, '255,140,70', 0.2);
    D.smeti(15, 40, t, { barva: '255,196,140', a: 0.35, r0: 1, r1: 4, vy: -14 });
    const x0 = W * (D.tel ? 0.18 : 0.17),
      R = Math.min(hh * 0.12, W * 0.11),
      yl = D.T + hh * 0.6,
      J = [
        [0.25, 0.5, ['255,206,170', '150,90,60', ''], 0],
        [0.38, 0.32, ['206,196,255', '90,80,150', ''], 0.6],
        [0.83, 0.42, ['176,226,255', '60,100,140', ''], 0.3],
        [0.95, 0.56, ['255,226,150', '140,110,50', ''], 0.9],
      ];
    for (const [v, dal, b, od] of J) {
      const y = D.T + hh * v,
        kon = mix(x0, W, dal),
        z = sat((t - 5.6 - od * 1.6) / 1.1) /* přetržení */,
        ros = hl(sat((t - 0.5) / 2.2));
      D.nit(
        D.krivka([
          [x0, y],
          [mix(x0, kon, 0.5), y - 10 * Math.sin(v * 9)],
          [kon, y + 6],
        ]),
        t,
        { a: (0.75 - 0.6 * z) * 0.8, sila: 0.7, barva: b[0], do_: ros, pulz: 1 - z }
      );
      if (z > 0 && z < 1) D.svit(kon, y + 6, 40 * z + 8, b[0], 1 - z);
      for (let i = 0; i < 9; i++)
        if (z > 0) D.svit(kon + z * (14 + i * 7), y + 6 + Math.sin(i * 2.1) * z * 26, 4.5, b[0], (1 - z) * 0.9);
      bunkicka(D, x0, y, R * 0.5, b, 1 - 0.55 * z);
    }
    D.nit(
      D.krivka([
        [x0, yl],
        [W * 0.4, yl - 14],
        [W * 0.7, yl + 8],
        [W * 1.03, yl - 6],
      ]),
      t,
      { do_: hl(sat((t - 0.4) / 2.4)), sila: 1.15 }
    );
    const uder = Math.max(0, Math.sin(t * 1.9)) ** 8;
    D.svit(x0, yl, R * (1.9 + 0.3 * uder), '150,255,206', 0.35 + 0.3 * uder);
    bunkicka(D, x0, yl, R, ['170,255,214', '60,150,120', ''], 1);
    /* viry: přiletí, narazí na stěnu a odplavou */
    [
      [0.5, -0.9],
      [2.2, 0.5],
      [3.7, -0.15],
    ].forEach(([od, f], i) => {
      const p = sat((t - od) / 6.5);
      if (p <= 0 || p >= 1) return;
      const d = R * (p < 0.45 ? mix(4.4, 1.46, hl(p / 0.45)) : mix(1.46, 3.8, ((p - 0.45) / 0.55) ** 1.4)),
        X = x0 + Math.cos(f) * d,
        Y = yl + Math.sin(f) * d,
        rot = f + Math.PI / 2 + (p > 0.45 ? (p - 0.45) * 5 * (i % 2 ? 1 : -1) : 0);
      fag(D, X, Y, R * 0.92, rot, sat(p / 0.1) * (1 - sat((p - 0.85) / 0.15)));
    });
    D.napis('LUCA', x0, yl + R + 17, D.tel ? 15 : 18, { zar: 'center', a: 1 });
    D.napis('viry', x0 + R * 2.5, yl - R * 1.75, D.tel ? 14 : 16.5, {
      a: sat((t - 2) / 0.6) * (1 - sat((t - 6) / 1)),
      barva: '#ffd9ae',
    });
    D.vineta(0.45);
    D.zastavka('11. září', 'Nebyla sama', t);
  },
};

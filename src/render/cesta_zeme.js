// Soustava 200 – P15 Buňka, která nikdy neumřela (3.2): dioráma Země na niti (akce rod:*): vznik Země, stopy ze Zachełmie, sněhová
// koule, dlouhá miliarda let a Velká oxidační událost. Obrazy vykreslené předem
// (tools/ilustrace/zivot.py, podled.py), světlo, čas a život kreslí tenhle soubor. Všechno je ilustrace.
import { TAU, rng, hl, sat, mix, barva, obloha, hvezdy, vesmir, planeta, zemeLed } from './cesta_spol.js';
import { obr } from './obrazky.js';

/* mělčina se stromatolity: k = světlo 0 oranžový opar, 1 den, 2 západ, 3 noc; vrací převod bodů obrazu */
const breh = (D, k, a = 1, zv = 1.04, fx = 0.5, fy = 0.52) => D.deska('p15_breh' + k, 0.35, fx, fy, zv, a);
const OBZOR = 0.423; /* výška obzoru v obrazu břehu */

export const ZEME = {
  /* druhé září: Země se skládá z prachu a kamenů kolem mladého Slunce */
  zeme(D, t) {
    const { W, H, g } = D,
      cx = W * (D.tel ? 0.5 : 0.56) + D.px(0.4),
      cy = (D.T + D.B) / 2,
      r = Math.min(H * 0.19, W * 0.26) * (1 + 0.02 * Math.sin(t * 0.3));
    vesmir(D, t, 46, ['#1d1420', '#0d0912', '#040306']);
    D.svit(W * 0.12, H * 0.2, H * 0.75, '255,190,120', 0.34);
    /* prach a kameny obíhají v disku: zadní polovina za planetou, přední před ní */
    const R = rng(2),
      P = Array.from({ length: 620 }, (_, i) => [R() * TAU, 1.35 + R() ** 1.4 * 3.4, R(), R(), i]),
      kr = (vpredu) => {
        for (const [f0, d, s, q, i] of P) {
          const f = f0 + (t * 0.42) / d ** 1.5,
            z = Math.sin(f);
          if (z > 0 !== vpredu) continue;
          const x = cx + Math.cos(f) * d * r,
            y = cy + z * d * r * 0.2 + (q - 0.5) * r * 0.12 * d - Math.cos(f) * d * r * 0.1;
          D.svit(
            x,
            y,
            (4 + s * s * 9) * D.s,
            i % 5 ? '255,176,110' : '255,226,196',
            (0.42 + 0.5 * s) * (vpredu ? 1 : 0.7)
          );
        }
      };
    D.svit(cx, cy, r * 4.4, '255,150,80', 0.13);
    kr(false);
    D.svit(cx, cy, r * 1.75, '255,110,40', 0.42);
    planeta(D, 'p15_lava', cx, cy, r, 1, t * 0.01);
    kr(true);
    /* dopady: záblesk na povrchu */
    for (let i = 0; i < 4; i++) {
      const p = (t * 0.45 + i * 0.27) % 1,
        r2 = rng(100 + i * 7 + Math.floor(t * 0.45 + i * 0.27) * 13),
        f = r2() * TAU,
        d = Math.sqrt(r2()) * 0.86 * r,
        x = cx + Math.cos(f) * d,
        y = cy + Math.sin(f) * d;
      if (p < 0.4) {
        const q = 1 - p / 0.4;
        g.globalAlpha = 0.8 * q;
        g.strokeStyle = '#ffd9a0';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x + 90 * q * D.s + 6, y - 120 * q * D.s - 8);
        g.lineTo(x + 40 * q * D.s, y - 54 * q * D.s);
        g.stroke();
        g.globalAlpha = 1;
      } else D.svit(x, y, r * (0.1 + 0.5 * (p - 0.4)), '255,236,190', Math.exp(-(p - 0.4) * 9));
    }
    D.vineta(0.45);
    D.zastavka('2. září', 'Vzniká Země', t);
  },
  /* stopy v bahně: Zachełmie v Polsku, 395 milionů let */
  stopy(D, t) {
    const { W, H } = D,
      q = D.deska('p15_stopy', 0.45, D.tel ? 0.42 : 0.5, 0.5, 1.02 + 0.09 * (1 - Math.exp(-t / 9)));
    D.vrstva('sto1', 0, (x, w, h, m) => {
      const gr = x.createLinearGradient(0, 0, 0, h);
      gr.addColorStop(0, 'rgba(10,8,14,0.62)');
      gr.addColorStop(0.34, 'rgba(10,8,14,0)');
      gr.addColorStop(0.72, 'rgba(10,8,14,0)');
      gr.addColorStop(1, 'rgba(10,8,14,0.7)');
      x.fillStyle = gr;
      x.fillRect(-m, -20, w + 2 * m, h + 40);
    });
    if (q) {
      const B = [];
      for (let i = 0; i <= 24; i++) B.push([q.x(1.05 - (i / 24) * 1.1), q.y(0.51 + 0.012 * Math.sin(i * 1.1))]);
      D.nit(B, t, { do_: hl(sat((t - 0.3) / 2)), a: 0.55, sila: 0.85 });
      /* odlesky na mokrém písku */
      const r = rng(4);
      for (let i = 0; i < 26; i++) {
        const u = r(),
          v = 0.2 + r() * 0.7,
          a = Math.max(0, Math.sin(t * (0.7 + r()) + r() * 9)) ** 6;
        D.svit(q.x(u), q.y(v), 5 + 9 * r(), '255,226,180', 0.55 * a);
      }
      D.stitek(
        'otisky prstů',
        q.x(D.tel ? 0.5 : 0.475),
        q.y(0.66),
        q.x(D.tel ? 0.5 : 0.475) + (D.tel ? 14 : 70),
        q.y(0.66) + H * 0.1,
        sat((t - 2.2) / 0.7),
        17
      );
    }
    D.smeti(6, 20, t, { barva: '255,220,170', a: 0.35, r0: 1, r1: 3, vx: 8 });
    D.vineta(0.4);
    D.zastavka('21. prosince · Zachełmie v Polsku', 'Nejstarší známé stopy čtyř nohou', t);
    const x = D.tel ? 18 : Math.max(28, W * 0.042);
    D.napis('asi 395 milionů let', x, D.T + (D.tel ? 76 : 22 + Math.min(46, W * 0.027) * 2.05), D.tel ? 15 : 19, {
      a: sat((t - 1.4) / 0.8),
      barva: '#ffe9c4',
    });
  },
  /* led postupuje od pólů až k rovníku */
  led(D, t) {
    const { W, H } = D,
      cx = W * (D.tel ? 0.5 : 0.55) + D.px(0.3),
      cy = (D.T + D.B) / 2 + H * (D.tel ? 0.02 : 0),
      r = Math.min((D.B - D.T) * 0.52, W * 0.42) * (1 + 0.05 * (1 - Math.exp(-t / 7)));
    vesmir(D, t, 635, ['#0a1730', '#050b1a', '#02040a']);
    D.svit(cx, cy, r * 1.55, '120,180,255', 0.22);
    zemeLed(D, cx, cy, r, hl(sat((t - 0.9) / 4)));
    D.svit(cx - r * 0.4, cy - r * 0.45, r * 0.9, '220,240,255', 0.12 * hl(sat((t - 4) / 1.5)));
    D.vineta(0.35);
    D.zastavka('13.–15. prosince', 'Sněhová koule', t);
  },
  /* dlouhá miliarda: dny a noci letí, na břehu se nic nemění */
  nuda(D, t) {
    const { W, H } = D,
      TD = 2.3,
      p = (t / TD + 0.16) % 1,
      s = Math.sin(p * TAU),
      den = hl(sat((s - 0.02) / 0.4)),
      zap = hl(sat(1 - Math.abs(p - 0.49) / 0.1)),
      noc = 1 - den,
      zv = 1.04 + 0.05 * (1 - Math.exp(-t / 10)),
      so = (a, b) => barva(a, b, den);
    obloha(D, [so([5, 9, 24], [62, 120, 190]), so([10, 18, 42], [120, 172, 216]), so([24, 38, 72], [204, 224, 232])]);
    if (noc > 0) hvezdy(D, t, 150, Math.round(W * 0.2), 0.05, noc);
    if (zap > 0) {
      const g = D.g,
        gr = g.createLinearGradient(0, 0, 0, H * 0.5);
      gr.addColorStop(0, 'rgba(70,40,84,0.75)');
      gr.addColorStop(0.6, 'rgba(214,96,74,0.85)');
      gr.addColorStop(1, 'rgba(255,190,110,0.95)');
      g.globalAlpha = zap;
      g.fillStyle = gr;
      g.fillRect(0, 0, W, H * 0.6);
      g.globalAlpha = 1;
    }
    const im = obr('p15_breh1'),
      mz = im ? Math.max((W * 1.1) / im.width, (H + 24) / im.height) * zv : 1,
      wx = (u) => W / 2 + (u - 0.5) * (im ? im.width : W) * mz + D.px(0.35),
      yo = H * 0.5 + (OBZOR - 0.52) * (im ? im.height : H) * mz;
    /* Slunce: od východu vpravo k západu nad sopkou vlevo */
    if (p < 0.56) {
      const u = p / 0.5,
        x = wx(mix(0.98, 0.145, u)),
        y = yo - Math.sin(Math.min(1.06, u) * Math.PI) * H * 0.42 + (u > 1 ? (u - 1) * H * 0.9 : 0),
        nz = 1 - den;
      D.svit(x, y, H * 0.4, nz > 0.4 ? '255,160,90' : '255,240,206', 0.55);
      D.svit(x, y, H * 0.13, '255,250,226', 0.95);
      D.K.kruh(x, y, H * 0.022, nz > 0.4 ? '#ffd9a0' : '#fffdf2');
    } else {
      const u = (p - 0.56) / 0.44;
      const x = wx(mix(0.93, 0.68, u)),
        y = yo - Math.sin(u * Math.PI) * H * 0.3 - H * 0.02;
      D.svit(x, y, H * 0.14, '190,210,255', 0.4 * noc);
      D.g.globalAlpha = noc;
      D.K.kruh(x, y, H * 0.021, '#e6ecff');
      D.g.globalAlpha = 1;
    }
    breh(D, 3, 1, zv);
    breh(D, 2, Math.max(zap, den > 0 && den < 1 && p < 0.25 ? 0 : zap), zv);
    breh(D, 1, den * (1 - 0.85 * zap), zv);
    D.vineta(0.35);
    D.zastavka('9. listopadu – 5. prosince', 'Dlouhá miliarda let', t);
    /* počítadlo let běží do minulosti */
    const r = Math.round((1000 + 1000 * hl(sat((t - 0.8) / 8.5))) / 10) * 10,
      vel = D.tel ? 24 : 34,
      txt = `před ${String(r).replace(/(\d)(\d{3})$/, '$1 $2')} miliony let`;
    D.titul(txt, W / 2, D.B - H * 0.045, vel, { zar: 'center', a: hl(sat((t - 0.7) / 0.8)), stin: 0.85 });
  },
  /* oranžová obloha bez kyslíku zmodrá; pak pohled do vody na sinice */
  kyslik(D, t) {
    const { W, H, g } = D,
      k = hl(sat((t - 1.4) / 4.2)),
      dol = hl(sat((t - 6.4) / 1.5)); /* ponor k sinicím */
    if (dol < 1) {
      const zv = 1.04 + 0.03 * Math.min(6, t) * 0.4 + dol * 1.5,
        fy = mix(0.52, 0.78, dol);
      obloha(D, [
        barva([176, 104, 56], [44, 104, 182], k),
        barva([220, 152, 90], [112, 170, 220], k),
        barva([244, 204, 140], [212, 232, 240], k),
      ]);
      D.svit(W * 0.2, H * 0.1, H * 0.6, '255,240,206', 0.4);
      breh(D, 0, 1, zv, 0.5, fy);
      const q = breh(D, 1, k, zv, 0.5, fy);
      /* bublinky u kupolí: stoupají k hladině a kyslík uniká do vzduchu */
      const r = rng(243);
      if (q)
        for (let i = 0; i < 90; i++) {
          const v = OBZOR + 0.06 + r() ** 0.8 * 0.36,
            z = (v - OBZOR) / 0.42,
            u = 0.5 + (r() - 0.5) * 1.02,
            p = (t * (0.28 + r() * 0.3) + r()) % 1,
            a = sat((t - 0.6) / 1) * (1 - dol),
            x = q.x(u) + Math.sin(t * 2 + i) * 3 * z,
            y = q.y(v) - p * H * 0.16 * (0.35 + z);
          D.svit(
            x,
            y,
            (3 + 7 * z) * D.s * (0.8 + r() * 0.6),
            p < 0.35 ? '226,255,246' : '170,220,255',
            a * (p < 0.35 ? 0.85 : 0.6 * (1 - (p - 0.35) / 0.65))
          );
        }
      D.napis('kyslík', W * 0.5, H * 0.255, D.tel ? 18 : 24, {
        zar: 'center',
        a: hl(sat((t - 3.2) / 0.8)) * (1 - dol),
        prost: 3,
      });
    }
    if (dol > 0) {
      g.globalAlpha = dol;
      D.vrstva(
        'kys1',
        0.1,
        (x) =>
          D.spad(x, [
            [0, '#4fc3b4'],
            [0.35, '#1b8078'],
            [1, '#04262b'],
          ]),
        dol
      );
      D.paprsky(W * 0.4, -20, 11, H * 0.95, '214,255,226', 0.42 * dol, t, 0.8, W * 0.14);
      D.deska('p15_sinice', 0.6, D.tel ? 0.46 : 0.5, 0.5, 1.45 - 0.32 * dol + 0.012 * Math.max(0, t - 8), dol);
      /* bublinky kyslíku se odlepují od vláken */
      const r = rng(28);
      for (let i = 0; i < 46; i++) {
        const z = 0.3 + 0.7 * r(),
          p = (t * (0.09 + 0.09 * r()) * (0.6 + z) + r()) % 1,
          x = r() * W + Math.sin(t * 1.6 + i) * 6 * z,
          y = H * (0.98 - p * 0.98),
          R = (2.5 + 9 * r() ** 2) * z * D.s * 1.2,
          a = dol * sat(p / 0.1) * (1 - sat((p - 0.85) / 0.15));
        g.globalAlpha = 0.85 * a;
        g.strokeStyle = 'rgba(236,255,250,0.9)';
        g.lineWidth = Math.max(1, R * 0.14);
        g.beginPath();
        g.arc(x, y, R, 0, TAU);
        g.stroke();
        g.globalAlpha = 1;
        D.svit(x - R * 0.35, y - R * 0.38, R * 0.6, '255,255,255', 0.9 * a);
        D.svit(x, y, R * 1.8, '190,255,236', 0.2 * a);
      }
      g.globalAlpha = 1;
    }
    D.vineta(0.4);
    if (t < 6.8) D.zastavka('28. října', 'Velká oxidační událost', t);
    else D.zastavka('28. října', 'Sinice vyrábějí kyslík', t - 6.8);
  },
};

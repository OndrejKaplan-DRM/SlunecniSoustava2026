// Soustava 200 – P14 Slza (3.2): dějiny vesmíru jako jeden rok (F-SER-01). Dvanáct měsíců = dvanáct oken se skutečnými snímky
// (tools/ilustrace/foto.py rok): reliktní záření, první galaxie, srážka galaxií, spirály, mlhovina, zbytek hvězdy, mračno, Země,
// sinice, buňka s jádrem a tvoje okno. Žebřík přiblížení: rok → poslední den → poslední hodina → poslední minuta.
// Věk vesmíru 13,787 miliardy let (Planck 2018): den = 37,8 milionu let, vteřina = 437 let.
import { dio } from './dio.js';
import { obr } from './obrazky.js';
import { hl, sat, mix } from './bunka_kresba.js';

const VEK = 13.787e9,
  DEN = VEK / 365,
  ZKR = 'led úno bře dub kvě čvn čvc srp zář říj lis pro'.split(' '),
  MES = 'leden únor březen duben květen červen červenec srpen září říjen listopad prosinec'.split(' '),
  DNI = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export function createRok(K) {
  const D = dio(K);
  let sviti = -1; /* plynulý index rozsvíceného okna, −1 = všechna */
  const okna = () => {
    if (D.tel) {
      const m = 16,
        w = (D.W - 2 * m - 16) / 3,
        y0 = D.T + 74,
        h = (D.B - 70 - y0 - 3 * 24) / 4;
      return MES.map((_, i) => [m + (i % 3) * (w + 8), y0 + ((i / 3) | 0) * (h + 24), w, h]);
    }
    const m = D.W * 0.045,
      mez = 7,
      w = (D.W - 2 * m - 11 * mez) / 12,
      y0 = D.T + 94,
      h = D.B - 30 - y0;
    return MES.map((_, i) => [m + i * (w + mez), y0, w, h]);
  };
  function pozadi() {
    D.vrstva('rok0', 0.03, (x) =>
      D.spad(x, [
        [0, '#070d1c'],
        [0.5, '#0b1630'],
        [1, '#04070f'],
      ])
    );
  }
  /* jedno okno měsíce; jas 0–1, zv = zvětšení */
  function okno(i, [x, y, w, h], jas, a, zv = 1, t = 0) {
    const im = obr('p14_rok'),
      g = D.g;
    if (!im || a <= 0) return;
    const c = im.width / 12,
      W = w * zv,
      H = h * zv,
      X = x - (W - w) / 2,
      Y = y - (H - h) / 2,
      sh = Math.min(im.height, (c * h) / w),
      sw = Math.min(c, (sh * w) / h),
      sy = (im.height - sh) / 2 + Math.sin(t * 0.12 + i) * Math.min(26, (im.height - sh) / 2);
    g.save();
    g.globalAlpha = a;
    if (jas > 0.75) {
      g.shadowColor = `rgba(190,220,255,${0.75 * (jas - 0.75) * 4})`;
      g.shadowBlur = 26;
    }
    g.beginPath();
    g.roundRect(X, Y, W, H, 9);
    g.fillStyle = '#0a1226';
    g.fill();
    g.shadowBlur = 0;
    g.clip();
    g.drawImage(im, i * c + (c - sw) / 2, sy, sw, sh, X, Y, W, H);
    g.fillStyle = `rgba(3,8,20,${0.72 * (1 - jas)})`;
    g.fillRect(X, Y, W, H);
    g.restore();
    g.save();
    g.globalAlpha = a * (0.25 + 0.6 * jas);
    g.strokeStyle = '#e8f1ff';
    g.lineWidth = 1.2;
    g.beginPath();
    g.roundRect(X, Y, W, H, 9);
    g.stroke();
    g.restore();
  }
  const jasOkna = (i) => (sviti < 0 ? 1 : mix(0.34, 1, sat(1.15 - Math.abs(i - sviti))));
  function vsechna(t, vstup = 9, a = 1) {
    const O = okna();
    O.forEach((o, i) => {
      const u = hl(sat((vstup - i * 0.11) / 0.8)),
        j = jasOkna(i),
        [x, y, w, h] = o;
      okno(i, [x, y + (1 - u) * 46, w, h], j, u * a, 1 + 0.05 * sat((j - 0.7) / 0.3) * (sviti >= 0 ? 1 : 0), t);
      D.napis(
        D.tel ? ZKR[i] : MES[i],
        x + w / 2,
        y + h + (D.tel ? 11 : 19),
        D.tel ? 12 : Math.min(14.5, w * 0.17),
        {
          zar: 'center',
          a: u * a * (0.45 + 0.55 * j),
        }
      );
    });
    return O;
  }

  /* žebřík přiblížení; do_ = kolik příček je vidět (0–4) */
  function zebrik(t, do_, znacky) {
    const g = D.g,
      m = D.tel ? 18 : D.W * 0.09,
      w = D.W - 2 * m,
      y0 = D.T + (D.tel ? 108 : 112),
      v = D.tel ? 24 : 30,
      krok = (D.B - (D.tel ? 10 : 6) - y0 - v) / 3,
      R = [
        { n: 'celý rok: od Velkého třesku k dnešku', f: 1 / 365, k: 12, b: '120,170,255' },
        { n: '31. prosince: posledních 24 hodin', f: 1 / 24, k: 24, b: '150,190,255' },
        { n: 'poslední hodina', f: 1 / 60, k: 6, b: '190,205,255' },
        { n: 'poslední minuta', f: 0, k: 6, b: '225,225,255' },
      ],
      popis = ['dnes', 'půlnoc', 'půlnoc', 'teď'];
    R.forEach((r, i) => {
      const a = hl(sat(do_ - i));
      if (a <= 0) return;
      const y = y0 + i * krok;
      /* kužel přiblížení z předchozí příčky */
      if (i) {
        const f = R[i - 1].f,
          yp = y - krok + v,
          xs = m + w * (1 - f),
          gr = g.createLinearGradient(0, yp, 0, y);
        gr.addColorStop(0, `rgba(${r.b},0.6)`);
        gr.addColorStop(1, `rgba(${r.b},0.08)`);
        g.globalAlpha = a;
        g.fillStyle = gr;
        g.beginPath();
        g.moveTo(xs, yp);
        g.lineTo(m + w, yp);
        g.lineTo(m + w, mix(yp, y, a));
        g.lineTo(mix(xs, m, a), mix(yp, y, a));
        g.closePath();
        g.fill();
        g.fillStyle = '#fff2cf';
        g.fillRect(Math.min(xs, m + w - 2.4), yp - v, Math.max(2.4, w * f), v);
      }
      g.globalAlpha = a;
      if (i === 0) {
        const im = obr('p14_rok');
        let x = m;
        if (im)
          DNI.forEach((d, k) => {
            const ww = (w * d) / 365;
            g.drawImage(im, k * 200 + 10, 420, 180, 150, x, y, ww - 1.5, v);
            x += ww;
          });
      } else {
        g.fillStyle = `rgba(${r.b},0.16)`;
        g.fillRect(m, y, w, v);
        g.fillStyle = `rgba(${r.b},0.55)`;
        for (let k = 0; k <= r.k * (i > 1 ? 10 : 1); k++) {
          const velka = i > 1 ? k % 10 === 0 : k % 6 === 0;
          g.fillRect(m + (w * k) / (r.k * (i > 1 ? 10 : 1)) - 0.5, y, 1, velka ? v : v * 0.32);
        }
      }
      g.strokeStyle = `rgba(${r.b},0.75)`;
      g.lineWidth = 1.2;
      g.strokeRect(m, y, w, v);
      g.globalAlpha = 1;
      const s = D.tel ? 12.5 : 15;
      D.napis(r.n, m, y - s * 0.95, s + (D.tel ? 0 : 1.5), { a, barva: '#dbe8ff' });
      if (!D.tel) D.napis(popis[i], m + w, y - s * 0.95, s - 1, { a: 0.8 * a, zar: 'right' });
    });
    for (const [i, u, txt, a, sirka] of znacky) {
      if (a <= 0 || do_ < i + 0.7) continue;
      const y = y0 + i * krok,
        x = m + w * u,
        e = hl(sat(a));
      g.globalAlpha = e;
      if (sirka) {
        g.fillStyle = '#ffd88a';
        g.fillRect(x, y, w * sirka * e, v);
        D.svit(x + (w * sirka) / 2, y + v / 2, w * sirka * 0.8, '255,206,120', 0.5 * e);
      } else {
        D.svit(x, y + v / 2, 26, '255,206,120', 0.9 * e);
        g.fillStyle = '#ffe3a6';
        g.fillRect(x - 1.6, y - 6, 3.2, v + 12);
      }
      g.globalAlpha = 1;
      const xs = sirka ? x + (w * sirka) / 2 : x,
        s = D.tel ? 14 : 18;
      D.popis(txt, xs, y + v + s * 1.15, s, e, { barva: '#ffe9bd' });
    }
  }
  const F = {
    1(t, tf) {
      sviti = -1;
      vsechna(t, tf - 0.2);
      D.zastavka('kalendář vesmíru', '13,8 miliardy let jako jeden rok', tf - 1);
    },
    /* „celé dějiny trvají jeden rok“ (0–4,8 s): světlo projde měsíce; „Velký třesk je prvního ledna“: vrátí se na leden */
    leden(t, tf) {
      sviti = tf < 4.4 ? mix(-0.9, 11.4, sat((tf - 0.4) / 3.8)) : mix(11.4, 0, hl(sat((tf - 4.4) / 0.9)));
      if (tf < 0.4) sviti = -0.01;
      vsechna(t);
      const [x, y, w, h] = okna()[0],
        a = sat((tf - 5.4) / 0.7);
      D.stitek(
        'Velký třesk: 1. ledna, 0:00',
        x + w * 0.5,
        y + h * (D.tel ? 0.5 : 0.3),
        x + w * (D.tel ? 1.1 : 1.7),
        y + h * (D.tel ? 1.3 : 0.2),
        a,
        D.tel ? 14.5 : 18
      );
      D.zastavka('kalendář vesmíru', '13,8 miliardy let jako jeden rok', 9);
    },
    dnes(t, tf) {
      sviti = mix(0, 11, hl(sat(tf / 1.5)));
      vsechna(t);
      const [x, y, w, h] = okna()[11],
        a = hl(sat((tf - 1.7) / 0.7)),
        g = D.g;
      g.globalAlpha = a;
      g.fillStyle = '#fff6da';
      g.fillRect(x + w * 1.02 - 2, y - 4, 3, h + 8);
      g.globalAlpha = 1;
      D.svit(x + w * 1.02, y + h / 2, h * 0.5, '255,232,180', a * (0.35 + 0.12 * Math.sin(t * 3)));
      D.stitek(
        'dnes: poslední vteřina roku',
        x + w * 0.98,
        y + h * (D.tel ? 0.8 : 0.5),
        x - w * (D.tel ? 0.35 : 0.7),
        y + h * (D.tel ? 1.62 : 0.34),
        sat((tf - 1.9) / 0.7),
        D.tel ? 14.5 : 18
      );
      D.zastavka('kalendář vesmíru', '13,8 miliardy let jako jeden rok', 9);
    },
    den(t, tf) {
      sviti = 11;
      vsechna(t, 9, 1 - 0.72 * hl(sat(tf / 0.9)));
      const v = D.tel ? 25 : Math.min(50, D.W * 0.034),
        y = (D.T + D.B) / 2,
        rad = (a_, b_, yy, a) => {
          const e = hl(sat(a));
          if (D.tel) {
            D.napis(a_, D.W / 2, yy - v * 0.8, 16, { zar: 'center', a: e, barva: '#bcd6ff' });
            D.titul(b_, D.W / 2, yy + 10, v + 3, { zar: 'center', a: e });
          } else {
            D.napis(a_, D.W * 0.43, yy, v * 0.62, { zar: 'right', a: e, barva: '#bcd6ff' });
            D.titul(b_, D.W * 0.46, yy, v, { a: e });
          }
        };
      rad('jeden den', Math.round(DEN / 1e6) + ' milionů let', y - v * (D.tel ? 1.7 : 0.8), (tf - 0.5) / 0.8);
      rad('jedna vteřina', Math.round(DEN / 86400) + ' let', y + v * (D.tel ? 1.7 : 0.9), (tf - 5.4) / 0.8);
    },
    dejiny(t, tf) {
      zebrik(t, tf / 0.75, [[3, 1 - 11.9 / 60, 'všechny psané dějiny: 12 vteřin', (tf - 3.2) / 0.8, 11.9 / 60]]);
      D.zastavka('kalendář vesmíru', 'Pořád blíž k dnešku', tf - 0.4);
    },
    zeme(t, tf) {
      zebrik(t, 9, [
        [3, 1 - 11.9 / 60, 'všechny psané dějiny: 12 vteřin', 1, 11.9 / 60],
        [2, 48.57 / 60, 'lidé jako my', (tf - 0.6) / 0.7],
        [0, 244.8 / 365, 'Země: 2. září', (tf - 4.2) / 0.7],
      ]);
      D.zastavka('kalendář vesmíru', 'Pořád blíž k dnešku', 9);
    },
    /* cesta zpátky: světlo přeběhne okna od prosince k lednu a leden se otevře */
    zpet(t, tf) {
      const u = hl(sat((tf - 0.3) / 1.9)),
        e = hl(sat((tf - 2.1) / 1.5));
      sviti = mix(11, 0, u);
      vsechna(t, 9, sat(tf / 0.35) * (1 - 0.6 * e));
      if (e > 0) {
        const [x, y, w, h] = okna()[0],
          X = mix(x, -20, e),
          Y = mix(y, -20, e),
          W = mix(w, D.W + 40, e),
          H = mix(h, D.H + 40, e);
        okno(0, [X, Y, W, H], 1, 1, 1, t);
        D.svit(X + W / 2, Y + H / 2, Math.max(W, H) * 0.8, '255,236,200', 0.7 * e);
      }
    },
  };
  return {
    draw(t, f, tf) {
      pozadi();
      (F[f] || F[1])(t, tf);
    },
  };
}

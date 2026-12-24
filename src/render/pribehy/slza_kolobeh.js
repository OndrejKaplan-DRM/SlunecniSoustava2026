// Soustava 200 – P14 Slza (3.2): cizí slzy (F-VES-03). Koloběh vody jako čtyři skutečná místa (panoramata Poly Haven, CC0:
// moře při východu Slunce, mraky, zasněžený les, lesní potok), lidé na břehu moře (loutky ze stínohry, tělo MakeHuman CC0,
// pohyb CMU mocap), jejich slzy jako světla v moři a v mracích a nakonec slza, ve které je asi bilion cizích atomů (odhad).
import { dio } from './dio.js';
import { obr } from './obrazky.js';
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';
import { slza, uvnitr } from './slza_tvar.js';

const SV = '150,214,255' /* světlo slzy */,
  OBZOR = 0.608 /* obzor moře v p14_more */,
  /* čára příboje v p14_more: [x, y] podíly; pod ní je písek */
  BREH = [
    [0, 0.742],
    [0.14, 0.752],
    [0.3, 0.77],
    [0.45, 0.806],
    [0.6, 0.855],
    [0.75, 0.892],
    [0.9, 0.915],
    [1, 0.94],
  ];
const naBrehu = (x) => {
  for (let i = 1; i < BREH.length; i++)
    if (x <= BREH[i][0]) return mix(BREH[i - 1][1], BREH[i][1], (x - BREH[i - 1][0]) / (BREH[i][0] - BREH[i - 1][0]));
  return BREH[BREH.length - 1][1];
};

export function createKolobeh(K) {
  const D = dio(K),
    /* světla v moři: poloha v obraze (podíly), čím dál, tím menší */
    r = rng(61),
    MORE = Array.from({ length: 900 }, () => {
      const u = r() ** 1.5,
        x = r(),
        y = mix(OBZOR + 0.006, naBrehu(x) - 0.012, u);
      return { x, y, u, f: r() * TAU, t0: r(), w: 0.6 + r() * 1.4 };
    }),
    VZHURU = Array.from({ length: 420 }, () => ({
      x: r(),
      y: r(),
      z: 0.3 + 0.7 * r(),
      f: r() * TAU,
      t0: r(),
      v: 0.6 + r() * 0.8,
    })),
    LIDE = [
      /* loutka, x v obraze, výška, kdy začne plakat; jdou spolu stejně rychle ke Slunci */
      ['stary', 0.05, 0.215, 0.4],
      ['zena', 0.175, 0.225, 1.1],
      ['dite', 0.232, 0.14, 1.7],
      ['muz', 0.335, 0.235, 2.4],
      ['divka', 0.43, 0.2, 3.1],
    ];
  const pohled = () => (D.tel ? [0.4, 0.62, 1.04] : [0.48, 0.66, 1.06]);
  const more = (a = 1) => {
    const [fx, fy, z] = pohled();
    return D.deska('p14_more', 0.12, fx, fy, z, a);
  };
  /* kroužek koloběhu: čtyři zastávky, světlo běží dokola */
  function kruh(t, krok, a) {
    const g = D.g,
      R = D.tel ? 40 : Math.min(74, D.H * 0.085),
      x = D.tel ? D.W - 64 : Math.max(28, D.W * 0.042) + 56 + R /* levý popisek „mraky“ lícuje s nadpisem zastávky */,
      y = D.tel ? D.T + 142 : D.B - R - 86,
      P = ['moře', 'mraky', 'sníh a déšť', 'potoky a řeky'],
      uhel = (i) => -Math.PI / 2 + Math.PI + (i * TAU) / 4;
    D.svit(x, y, R * 2.6, '4,14,30', 0.75 * a, 'source-over');
    g.globalAlpha = a;
    g.strokeStyle = 'rgba(200,228,255,0.4)';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(x, y, R, 0, TAU);
    g.stroke();
    g.strokeStyle = `rgb(${SV})`;
    g.lineWidth = 3.4;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(x, y, R, uhel(0), uhel(Math.min(4, krok)));
    g.stroke();
    g.globalAlpha = 1;
    P.forEach((jm, i) => {
      const u = uhel(i),
        px = x + Math.cos(u) * R,
        py = y + Math.sin(u) * R,
        on = krok >= i - 0.15 ? 1 : 0.4;
      g.globalAlpha = a;
      g.fillStyle = on === 1 ? '#eaf6ff' : '#7f9cc0';
      g.beginPath();
      g.arc(px, py, on === 1 ? 5 : 3.6, 0, TAU);
      g.fill();
      g.globalAlpha = 1;
      if (!D.tel)
        D.napis(jm, px + Math.cos(u) * 13, py + Math.sin(u) * 20, 13.5, {
          zar: Math.abs(Math.cos(u)) < 0.3 ? 'center' : Math.cos(u) > 0 ? 'left' : 'right',
          a: a * on,
        });
    });
    const u = uhel(krok);
    D.svit(x + Math.cos(u) * R, y + Math.sin(u) * R, 20, SV, a);
  }
  /* čtyři místa po sobě; časy podle vět namluvené repliky */
  const MISTA = [
    ['p14_more', 0, 0.48, 0.66, 1.06, 'moře'],
    ['p14_mraky', 2.6, 0.5, 0.5, 1.08, 'odpaří se'],
    ['p14_les', 3.7, 0.5, 0.55, 1.1, 'naprší, nasněží'],
    ['p14_potok', 4.7, 0.46, 0.5, 1.1, 'steče do moře'],
  ];
  function kolobeh(t, tf) {
    const g = D.g;
    g.fillStyle = '#0a1524';
    g.fillRect(0, 0, D.W, D.H);
    MISTA.forEach(([jm, t0, fx, fy, z], i) => {
      const a = hl(sat((tf - t0) / 0.7)),
        dal = MISTA[i + 1],
        zak = dal ? sat((tf - dal[1]) / 0.7) >= 1 : false;
      if (a > 0 && !zak)
        D.deska(jm, 0.15, D.tel && jm === 'p14_more' ? 0.42 : fx, fy, z + 0.05 * sat((tf - t0) / 3), a);
    });
    const kap = (n, t0, t1, fn) => {
      const a = sat((tf - t0) / 0.5) * (1 - sat((tf - t1) / 0.6));
      if (a <= 0) return;
      const rr = rng(90 + n);
      for (let i = 0; i < n; i++) fn(rr, i, a);
    };
    /* pára z moře vzhůru, světla v mracích, sníh, voda potoka */
    kap(D.tel ? 40 : 80, 1.4, 3.2, (rr, i, a) => {
      const q = (tf * (0.22 + 0.2 * rr()) + rr()) % 1,
        x = rr() * D.W;
      D.svit(
        x + Math.sin(q * 7 + i) * 18,
        mix(D.H * 0.74, -20, q),
        (4 + 6 * rr()) * D.s,
        SV,
        0.75 * a * Math.sin(Math.PI * q)
      );
    });
    kap(D.tel ? 50 : 110, 2.7, 4.1, (rr, i, a) => {
      D.svit(rr() * D.W, rr() * D.H * 0.85, (3 + 6 * rr()) * D.s, SV, 0.8 * a * (0.5 + 0.5 * Math.sin(t * 2 + i)));
    });
    kap(D.tel ? 70 : 150, 3.8, 5.1, (rr, i, a) => {
      const z = 0.3 + 0.7 * rr();
      D.svit(
        (rr() * 1.2 + 0.02 * Math.sin(t + i)) * D.W - t * 6 * z,
        ((rr() + tf * 0.16 * z) % 1) * D.H,
        (2.4 + 4.4 * z) * D.s,
        '244,250,255',
        0.9 * a,
        'source-over'
      );
    });
    kap(D.tel ? 26 : 54, 4.9, 60, (rr, i, a) => {
      /* světla sbíhající s vodou dolů přes kameny */
      const q = (tf * (0.16 + 0.12 * rr()) + rr()) % 1,
        x0 = mix(0.44, 0.62, rr());
      D.svit(
        (x0 - 0.16 * q + 0.02 * Math.sin(q * 9 + i)) * D.W,
        mix(D.H * 0.26, D.H * 0.8, q ** 1.4),
        (3 + 4 * rr()) * D.s,
        SV,
        0.85 * a * Math.sin(Math.PI * q)
      );
    });
    D.vineta(0.42);
    const krok =
      tf < 2.6
        ? mix(0, 0.9, hl(sat((tf - 0.6) / 2)))
        : tf < 3.7
          ? mix(0.9, 1.9, hl(sat(tf - 2.6)))
          : tf < 4.7
            ? mix(1.9, 2.9, hl(sat(tf - 3.7)))
            : mix(2.9, 4, hl(sat((tf - 4.7) / 1.6)));
    D.zastavka('voda na Zemi', 'Pořád dokola', tf);
    kruh(t, krok, sat((tf - 0.5) / 0.7));
    const ted = [...MISTA].reverse().find((m) => tf >= m[1] + 0.2);
    if (ted && ted[1] > 0)
      D.titul(ted[5], D.W / 2, D.B - (D.tel ? 54 : 62), D.tel ? 21 : 30, {
        zar: 'center',
        a: sat((tf - ted[1] - 0.2) / 0.4),
      });
  }

  /* lidé na břehu proti světlu, tf běží přes všechny tři fáze; vrací polohy tváří */
  function lide(q, t, tf, a) {
    const g = D.g,
      B = [];
    LIDE.forEach(([jm, x0, v, t0], i) => {
      const x = x0 + (D.tel ? 0.13 : 0) + 0.0046 * tf,
        X = q.x(x),
        Y = q.y(naBrehu(x) + 0.052 + (i % 2) * 0.014),
        H = v * (q.y(1) - q.y(0)) * (D.tel ? 0.86 : 1),
        b = '#241712';
      /* dlouhý stín k nám: Slunce je za nimi */
      g.save();
      g.translate(X, Y);
      g.transform(1, 0, (x - 0.598) * 1.7, -1.25, 0, 0);
      D.loutka(jm, 0, 0, H, t * 0.5 + i, { b: '#3a2519', a: 0.34 * a, plna: 1 });
      g.restore();
      D.loutka(jm, X, Y, H, t * 0.5 + i, { b, a, plna: 1 });
      B.push([X + H * 0.03, Y - H * 0.86, t0, H]);
    });
    return B;
  }
  /* třpyt slz v moři; kolik = 0–1 podíl rozsvícených */
  function trpyt(q, t, kolik, a) {
    const n = Math.floor(MORE.length * kolik);
    for (let i = 0; i < n; i++) {
      const m = MORE[i],
        b = 0.35 + 0.65 * Math.sin(t * m.w + m.f) ** 2;
      D.svit(q.x(m.x) + Math.sin(t * 0.6 + m.f) * 5 * m.u, q.y(m.y), mix(2.2, 8.5, m.u) * D.s + 0.8, SV, a * b);
    }
  }
  function plac(t, tf) {
    const q = more();
    if (!q) return;
    D.g.fillStyle = 'rgba(8,16,40,0.30)';
    D.g.fillRect(0, 0, D.W, D.H);
    trpyt(q, t, 0.05 * sat((tf - 3) / 4), 0.9);
    const T = lide(q, t, tf, hl(sat((tf - 0.2) / 1.2)));
    /* slza z každé tváře spadne a odplyne do moře */
    T.forEach(([x, y, t0, H], i) => {
      for (let k = 0; k < 3; k++) {
        const c = tf - t0 - 0.6 - k * 2.4;
        if (c < 0 || c > 3.4) continue;
        const pad = sat(c / 0.9) ** 2,
          pl = hl(sat((c - 0.9) / 2.4)),
          xk = x + (i % 2 ? 1 : -1) * H * 0.02,
          yk = y + H * 0.84 * pad,
          xm = mix(xk, mix(xk, q.x(0.6), 0.35), pl),
          ym = mix(yk, q.y(0.66), pl);
        D.svit(xm, ym, (c < 0.9 ? 8 : mix(10, 5, pl)) * D.s + 2, SV, 1 - 0.4 * pl);
        D.svit(xm, ym, (c < 0.9 ? 3.4 : 3) * D.s + 1, '240,250,255', 1);
      }
    });
    D.vineta(0.5);
  }
  function miliardy(t, tf) {
    const q = more();
    if (!q) return;
    D.g.fillStyle = 'rgba(8,16,40,0.38)';
    D.g.fillRect(0, 0, D.W, D.H);
    trpyt(q, t, mix(0.05, 1, hl(sat((tf - 0.4) / 6.5))), 1);
    lide(q, t, 7.3 + tf, 1);
    D.vineta(0.5);
    const v = D.tel ? 30 : Math.min(58, D.W * 0.038),
      y = mix(D.T, D.B, D.tel ? 0.2 : 0.22);
    D.titul('117 miliard lidí', D.W / 2, y, v, { zar: 'center', a: hl(sat((tf - 4) / 0.9)) });
    D.napis('každý vyplakal litry slz', D.W / 2, y + v * 1.02, D.tel ? 15 : 20, {
      zar: 'center',
      a: hl(sat((tf - 6.5) / 0.8)),
      barva: '#cfe8ff',
    });
  }
  function rozmichane(t, tf) {
    const q = more();
    if (!q) return;
    D.g.fillStyle = 'rgba(8,16,40,0.38)';
    D.g.fillRect(0, 0, D.W, D.H);
    trpyt(q, t, 1, 0.9);
    /* část světel stoupá do mraků a rozptýlí se po celém obraze */
    VZHURU.forEach((m) => {
      const u = sat((tf - 0.2 - m.t0 * 2.6) / (2.6 * m.v));
      if (u <= 0) return;
      const y = mix(q.y(0.63), q.y(m.y * 0.56), hl(u));
      D.svit(
        q.x(m.x) + Math.sin(t * 0.4 + m.f) * 14 * m.z,
        y,
        mix(3, 7, m.z) * D.s + 0.8,
        SV,
        sat(u / 0.2) * (0.35 + 0.6 * Math.sin(t * 1.3 + m.f) ** 2)
      );
    });
    lide(q, t, 16.4 + tf, 1);
    D.vineta(0.5);
  }
  /* slza s cizími atomy: rez 0 „spočítala jsem to“, 1 „asi bilion“, 2 „nikdy se nedozvíme“ */
  function kapka(t, tf, rez) {
    const g = D.g,
      q = more(1);
    void q;
    g.fillStyle = `rgba(6,13,32,${mix(0.38, 0.84, rez ? 1 : hl(sat(tf / 1.3)))})`;
    g.fillRect(0, 0, D.W, D.H);
    const u = rez ? 1 : hl(sat(tf / 1.8)),
      v = Math.min((D.B - D.T) * (D.tel ? 0.56 : 0.82), D.W * 0.9),
      x = D.tel ? D.W * 0.5 : D.W * 0.31,
      y = D.tel ? mix(D.T, D.B, 0.36) : (D.T + D.B) / 2 + 4,
      n = rez === 0 ? 0 : D.tel ? 260 : 420;
    slza(D, x, y + (1 - u) * 40, v * mix(0.8, 1, u), { a: u, pruhl: rez === 2 ? 0.8 : 0.95 });
    const rr = rng(71);
    for (let i = 0; i < n; i++) {
      const s = 0.1 + 0.88 * rr() ** 0.62,
        w = 0.05 + 0.9 * rr(),
        f = rr() * TAU,
        a = rez === 1 ? sat((tf - 0.3 - rr() * 2.6) / 0.6) : (rr(), 1),
        [px, py] = uvnitr(x, y, v, s, w + 0.02 * Math.sin(t * 0.7 + f));
      D.svit(
        px,
        py + Math.cos(t * 0.6 + f) * 3,
        (2.2 + 4.2 * rr()) * D.s + 0.6,
        SV,
        a * (0.3 + 0.7 * Math.sin(t * (0.6 + rr()) + f) ** 2)
      );
    }
    D.vineta(0.5);
    const X = D.tel ? D.W / 2 : D.W * 0.49,
      z = D.tel ? 'center' : 'left',
      vv = D.tel ? 34 : Math.min(66, D.W * 0.044),
      Y = D.tel ? mix(D.T, D.B, 0.74) : mix(D.T, D.B, 0.46);
    if (rez === 0) {
      /* z čeho je odhad */
      const R = [
        ['117 miliard lidí', '× život dlouhý v průměru 25 let'],
        ['× 2 mililitry slz denně', '= 2 biliony litrů'],
        ['÷ všechna voda na Zemi', ''],
      ];
      R.forEach(([a_, b_], i) => {
        const e = hl(sat((tf - 0.9 - i * 0.7) / 0.6)),
          yy = (D.tel ? mix(D.T, D.B, 0.68) : mix(D.T, D.B, 0.36)) + i * (D.tel ? 44 : 82);
        D.titul(a_, X, yy, D.tel ? 19 : 31, { zar: z, a: e });
        D.napis(b_, X, yy + (D.tel ? 18 : 31), D.tel ? 12.5 : 17, { zar: z, a: e, barva: '#bfe0ff' });
      });
      return;
    }
    if (rez === 1) {
      D.napis('odhad', X, Y - vv * 1.15, D.tel ? 13 : 16, {
        zar: z,
        a: hl(sat((tf - 0.5) / 0.6)),
        barva: '#ffe2a8',
        prost: 1.2,
      });
      D.titul('asi bilion', X, Y, vv, { zar: z, a: hl(sat((tf - 0.7) / 0.8)) });
      D.napis('atomů z cizích slz', X, Y + vv * 0.95, D.tel ? 16 : 24, {
        zar: z,
        a: hl(sat((tf - 1.8) / 0.8)),
        barva: '#cfe8ff',
      });
      D.napis('1 000 000 000 000', X, Y + vv * 1.75, D.tel ? 15 : 21, { zar: z, a: 0.8 * hl(sat((tf - 2.8) / 0.8)) });
    }
  }
  const F = {
    1: kolobeh,
    lide: plac,
    miliardy,
    rozmichane,
    odhad: (t, tf) => kapka(t, tf, 0),
    bilion: (t, tf) => kapka(t, tf, 1),
    nikdo: (t, tf) => kapka(t, tf, 2),
  };
  return {
    draw: (t, f, tf) => (F[f] || kolobeh)(t, tf),
    stitek: () => 'ilustrace',
    obrazy: () => !!obr('p14_more'),
  };
}

// Soustava 200 – P14 Slza (3.2): zimní okno a slza na skle. Krajina je skutečné ráno (panorama Poly Haven „Stierberg Sunrise“,
// CC0), slza i rosa jsou vykreslené v Blenderu s tímtéž panoramatem kolem, takže se v nich krajina láme vzhůru nohama jako
// ve skutečné kapce (tools/ilustrace/slza.py, foto.py). Fáze: zima, kapka, lupa (pohled dovnitř), molekuly, trojice, pocet,
// deuterium, pomer (6 400 vodíků a jeden těžký ve skutečném poměru), pamatuj, domov, svetlo.
import { dio } from './dio.js';
import { obr } from './obrazky.js';
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';
import { createVoda } from './slza_voda.js';
import { slza as kresliSlzu, POMER } from './slza_tvar.js';

export const SLUNCE = { x: 0.3419, y: 0.5431 }; /* Slunce v obraze p14_zima (podíl) */
/* slza po skle neteče plynule: drží, povolí, zase drží */
const CESTA = [
  [0, 0],
  [0.7, 0.1],
  [1.5, 0.16],
  [2.1, 0.46],
  [2.9, 0.54],
  [3.5, 0.86],
  [4.6, 1],
];
const cesta = (t) => {
  for (let i = 1; i < CESTA.length; i++)
    if (t < CESTA[i][0]) {
      const [a, u] = CESTA[i - 1],
        [b, v] = CESTA[i];
      return mix(u, v, hl((t - a) / (b - a)));
    }
  return 1;
};
const OKNO = { fx: 0.44, fy: 0.55, zv: 1.06 };

/* krajina za oknem; o = přeostření na sklo (0 = krajina ostrá), vrací převod bodů */
export function krajina(D, o = 0, zv = 1) {
  const z = OKNO.zv * zv,
    q = D.deska('p14_zima', 0.2, OKNO.fx, OKNO.fy, z);
  if (o > 0) D.deska('p14_zima_m', 0.2, OKNO.fx, OKNO.fy, z, o);
  return q;
}
/* sněhové vločky W. Bentleyho (fotografie z roku 1902): velké blízko, malé daleko */
export function vlocky(D, t, n, a = 1, sd = 41) {
  const im = obr('p14_vlocky'),
    r = rng(sd),
    g = D.g,
    { W, H } = D;
  for (let i = 0; i < n; i++) {
    const z = r() ** 2.4,
      x0 = r() * 1.2 - 0.1,
      y0 = r(),
      f = r() * TAU,
      k = (r() * 12) | 0,
      v = mix(5, 74, z) * D.s,
      y = ((y0 + (t * mix(26, 78, z)) / H) % 1.15) * H - 0.07 * H,
      x = x0 * W + Math.sin(t * (0.3 + r() * 0.4) + f) * mix(8, 46, z) + D.px(0.2 + z);
    if (!im || v < 9) {
      D.svit(x, y, v * 0.8, '246,250,255', a * (0.5 + 0.5 * z), 'source-over');
      continue;
    }
    g.save();
    g.translate(x, y);
    g.rotate(f + t * (r() - 0.5) * 0.7);
    g.globalAlpha = a * mix(0.85, 0.62, z);
    g.drawImage(im, (k % 6) * 220, ((k / 6) | 0) * 220, 220, 220, -v / 2, -v / 2, v, v);
    g.restore();
  }
  g.globalAlpha = 1;
}

export function createOkno(K) {
  const D = dio(K),
    V = createVoda(D, K);
  let sklo = null /* rosa na skle s cestičkou, kterou slza setřela */,
    posl = -1;
  const st = { od: '', tk: -1 /* kdy začala téct */ };
  const kde = () => (D.tel ? { x: 0.62, v: 0.14 } : { x: 0.69, v: 0.185 }); /* slza na okně: místo a výška (podíl) */

  function rosa(yNyni, x, sir) {
    const im = obr('p14_kapky');
    if (!im) return null;
    if (!sklo || sklo.w !== D.W || sklo.h !== D.H) {
      const c = document.createElement('canvas');
      c.width = D.W;
      c.height = D.H;
      const q = c.getContext('2d'),
        m = Math.max(D.W / im.width, D.H / im.height);
      q.drawImage(im, (D.W - im.width * m) / 2, (D.H - im.height * m) / 2, im.width * m, im.height * m);
      q.globalCompositeOperation = 'destination-out';
      sklo = { c, q, w: D.W, h: D.H };
      posl = -1;
    }
    if (yNyni > posl) {
      /* setřít jen nový kousek cesty */
      const y0 = Math.max(posl, D.T - 80);
      for (let y = y0; y <= yNyni; y += 3) {
        const w = sir * (0.42 + 0.06 * Math.sin(y * 0.05));
        sklo.q.beginPath();
        sklo.q.ellipse(x + Math.sin(y * 0.013) * 3, y, w, 7, 0, 0, TAU);
        sklo.q.fill();
      }
      posl = yNyni;
    }
    return sklo.c;
  }
  /* setřená cestička: je jí vidět ostrá krajina, okraje se lesknou a pár kapek zůstalo viset */
  function stopa(x, y0, y1, w, a, zv = 1.02) {
    if (y1 - y0 < 4 || a <= 0) return;
    const g = D.g,
      L = [],
      P = [],
      kraj = (y) => [
        Math.sin(y * 0.013) * 3 + Math.sin(y * 0.041) * w * 0.12,
        w * (0.9 + 0.14 * Math.sin(y * 0.027 + 1)),
      ];
    for (let y = y0; y <= y1; y += 6) {
      const [d, s] = kraj(y);
      L.push([x + d - s, y]);
      P.unshift([x + d + s, y]);
    }
    g.save();
    g.globalAlpha = a;
    g.beginPath();
    [...L, ...P].forEach(([u, v], i) => (i ? g.lineTo(u, v) : g.moveTo(u, v)));
    g.closePath();
    g.save();
    g.clip();
    D.deska('p14_zima', 0.2, OKNO.fx, OKNO.fy, OKNO.zv * zv, 0.72 * a);
    g.restore();
    g.globalAlpha = a;
    g.lineCap = 'round';
    const gr = g.createLinearGradient(0, y0, 0, y1);
    gr.addColorStop(0, 'rgba(255,255,255,0)');
    gr.addColorStop(0.35, 'rgba(255,255,255,0.20)');
    gr.addColorStop(1, 'rgba(255,255,255,0.34)');
    for (const [B, sir] of [
      [L, 0.07],
      [P, 0.12],
    ]) {
      g.strokeStyle = gr;
      g.lineWidth = Math.max(0.8, w * sir);
      g.beginPath();
      B.forEach(([u, v], i) => (i ? g.lineTo(u, v) : g.moveTo(u, v)));
      g.stroke();
    }
    g.restore();
    /* kapičky: kulatý výřez spodku slzy, kde je vidět převrácený obzor */
    const im = obr('p14_kapka');
    if (!im) return;
    const c = D.plat(
        'kapicka',
        40,
        40,
        (q) => {
          q.beginPath();
          q.arc(20, 20, 19, 0, TAU);
          q.clip();
          q.drawImage(im, im.width * 0.08, im.height * 0.5, im.width * 0.84, im.height * 0.49, 0, 0, 40, 40);
        },
        2
      ),
      r = rng(9);
    for (let i = 0; i < 6; i++) {
      const y = mix(y0 + 12, y1 - w * 2.2, (i + 0.2 + r() * 0.6) / 6),
        v = w * (0.45 + r() * 0.6);
      if (y1 - y0 < w * 4) break;
      g.globalAlpha = 0.95 * a;
      g.drawImage(c, x + kraj(y)[0] + (r() - 0.5) * w * 0.6 - v / 2, y - v / 2, v, v * 1.08);
    }
    g.globalAlpha = 1;
  }
  const slza = (x, y, v, a = 1) => kresliSlzu(D, x, y, v, { a });

  /* krajina se září Slunce a mrazivým prachem ve vzduchu */
  function okno(t, o) {
    const q = krajina(D, o, 1.02 - 0.02 * hl(sat(t / 14)));
    if (q) {
      const x = q.x(SLUNCE.x),
        y = q.y(SLUNCE.y);
      D.svit(x, y, D.H * (0.42 + 0.02 * Math.sin(t * 0.5)), '255,214,150', 0.13 + 0.03 * Math.sin(t * 0.83));
    }
    if (o < 1)
      D.smeti(5, D.tel ? 26 : 60, t, {
        barva: '255,250,238',
        a: 0.75 * (1 - o),
        r0: 0.7,
        r1: 2.6,
        vx: -7,
        vy: 11,
        kyv: 16,
      });
  }

  /* za slzou zbyde jen modrý chlad: rozostřená krajina vynásobená modrou */
  const chlad = (u) => {
    const g = D.g;
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.globalAlpha = u;
    g.fillStyle = '#6f93d6';
    g.fillRect(0, 0, D.W, D.H);
    g.restore();
  };

  const F = {
    zima: (t) => okno(t, 0),
    kapka(t, tf) {
      const { x, v } = kde(),
        o = hl(sat(tf / 2.2)),
        vv = v * D.H,
        X = x * D.W,
        y0 = D.T - vv,
        y1 = mix(D.T, D.B, D.tel ? 0.44 : 0.46),
        u = cesta(tf - 0.9),
        y = mix(y0, y1, tf < 0.9 ? 0 : u) + Math.sin(tf * 1.3) * 0.6;
      okno(t, o * 0.96);
      const c = rosa(y, X, vv / POMER);
      if (c) {
        D.g.globalAlpha = 0.92 * o;
        D.g.drawImage(c, 0, 0);
        D.g.globalAlpha = 1;
      }
      stopa(X, D.T - 20, y - vv * 0.34, (vv / POMER) * 0.24, o);
      if (tf > 0.9) slza(X, y, vv);
    },
    /* pohled do slzy: kamera najede na sklo, slza vyplní střed */
    lupa(t, tf) {
      const { x, v } = kde(),
        u = hl(sat(tf / 2.8)),
        cil = Math.min((D.B - D.T) * 0.9, D.W * 0.78 * POMER),
        X = mix(x * D.W, D.W / 2, u),
        Y = mix(mix(D.T, D.B, D.tel ? 0.44 : 0.46), (D.T + D.B) / 2 - (D.tel ? D.H * 0.03 : 0), u),
        vv = mix(v * D.H, cil, u),
        g = D.g;
      krajina(D, 1, mix(1, 1.35, u));
      const c = rosa(Y, x * D.W, (v * D.H) / POMER);
      if (c && u < 0.98) {
        const z = 1 + 2.4 * u;
        g.save();
        g.globalAlpha = 0.92 * (1 - u);
        g.translate(X, Y);
        g.scale(z, z);
        g.drawImage(c, -x * D.W, -mix(D.T, D.B, D.tel ? 0.44 : 0.46));
        g.restore();
        g.globalAlpha = 1;
      }
      chlad(u);
      slza(X, Y, vv);
      const w = vv / POMER,
        a = (d) => sat((tf - 3 - d) / 0.7),
        s = D.tel ? 14 : 17;
      const L = D.tel
        ? [
            ['hlavně voda', 0.02, -0.02, 0.24, -0.34, 0],
            ['trocha soli', -0.16, 0.12, -0.3, 0.52, 0.9],
            ['pár bílkovin', 0.2, 0.18, 0.28, 0.58, 1.8],
          ]
        : [
            ['hlavně voda', 0.04, -0.06, 0.72, -0.24, 0],
            ['trocha soli', -0.2, 0.14, -0.72, 0.02, 0.9],
            ['pár bílkovin', 0.22, 0.2, 0.74, 0.22, 1.8],
          ];
      for (const [jm, ax, ay, bx, by, d] of L) D.stitek(jm, X + ax * w, Y + ay * vv, X + bx * w, Y + by * vv, a(d), s);
      D.vineta(0.5 * u);
    },
    domov(t, tf) {
      const { x, v } = kde(),
        o = 1 - hl(sat((tf - 2.6) / 3)),
        s = 1 - hl(sat((tf - 0.6) / 4.2)),
        vv = v * D.H * (0.35 + 0.65 * s),
        X = x * D.W,
        Y = mix(D.T, D.B, D.tel ? 0.44 : 0.46);
      okno(t, o * 0.96);
      const c = rosa(Y, X, (v * D.H) / POMER);
      if (c && o > 0.01) {
        D.g.globalAlpha = 0.92 * o;
        D.g.drawImage(c, 0, 0);
        D.g.globalAlpha = 1;
      }
      if (s > 0.01) slza(X, Y + (v * D.H - vv) * 0.4, vv, Math.min(1, s * 2.2));
      /* pára: slza se vznáší do vzduchu */
      const r = rng(77);
      for (let i = 0; i < 26; i++) {
        const p = (tf - 0.6 - i * 0.14) / (2.6 + r() * 2);
        if (p <= 0 || p >= 1) continue;
        const f = r() * TAU;
        D.svit(
          X + Math.sin(f + p * 3) * (12 + 60 * p) * D.s + p * 40 * D.s,
          Y - p * (0.28 + 0.2 * r()) * D.H,
          (14 + 46 * p) * D.s,
          '235,244,255',
          0.17 * Math.sin(Math.PI * p),
          'source-over'
        );
      }
      vlocky(D, t, D.tel ? 34 : 70, hl(sat((tf - 4.4) / 4)));
    },
    /* nejstarší světlo je i za oknem: skvrny reliktního záření (WMAP) prosvitnou oblohou */
    svetlo(t, tf) {
      krajina(D, 0, 1);
      /* mapa je už promítnutá na oblohu snímku: stromy a kopec zůstanou před ní, kolem Slunce slábne */
      D.deska(
        'p14_obloha',
        0.2,
        OKNO.fx,
        OKNO.fy,
        OKNO.zv,
        (0.6 + 0.05 * Math.sin(t * 0.9)) * hl(sat((tf - 3.4) / 2.6))
      );
      vlocky(D, t, D.tel ? 34 : 70, 1);
      D.popis(
        'nejstarší světlo, jak ho změřila sonda WMAP',
        D.W * 0.5,
        D.B + 6,
        D.tel ? 13 : 16,
        hl(sat((tf - 6) / 1.4))
      );
    },
  };
  const VODA = ['molekuly', 'trojice', 'pocet', 'deuterium', 'pomer', 'pamatuj'];
  return {
    faze(f, rychle) {
      if (f === 'kapka' && st.od !== 'kapka') ((sklo = null), (posl = -1));
      if (VODA.includes(f)) V.faze(f, rychle, VODA.includes(st.od) ? st.od : '');
      st.od = f;
    },
    draw(t, f, tf) {
      K.cas = t;
      if (VODA.includes(f)) {
        V.draw(t, f, tf);
        /* slza se rozestoupí přes celý obraz a za ní jsou molekuly */
        if (f === 'molekuly' && tf < 1.8) {
          const u = hl(sat(tf / 1.8)),
            v = Math.min((D.B - D.T) * 0.9, D.W * 0.78 * POMER) * (1 + 7 * u * u),
            a = 1 - hl(sat((tf - 0.5) / 1.1));
          D.g.globalAlpha = a;
          D.deska('p14_zima_m', 0.2, OKNO.fx, OKNO.fy, OKNO.zv * 1.35, a);
          chlad(a);
          slza(D.W / 2, (D.T + D.B) / 2 + v * 0.06 * u, v, a);
        }
        return;
      }
      (F[f] || F.zima)(t, tf);
    },
    stitek: (f, tf) => (f === 'zima' ? 'skutečná krajina' : f === 'svetlo' && tf > 2.4 ? 'skutečná mapa' : 'ilustrace'),
    stav: () => ({ faze: st.od }),
  };
}

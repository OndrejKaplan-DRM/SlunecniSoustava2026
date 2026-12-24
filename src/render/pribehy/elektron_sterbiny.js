// Soustava 200 – P17 Elektron není kulička: otec a syn (F-ATO-08, 3.2). Elektrony po jednom ke dvěma štěrbinám. Přístroj, stínítko
// a medaile jsou vykreslené předem v Cycles (tools/ilustrace/elektron.py), medaile jsou vlastní návrh. Dopady i vlny počítá
// jedna funkce: dvě vlny ze dvou štěrbin se sečtou, hustota dopadů je druhá mocnina součtu. Štěrbiny proto nejsou v měřítku
// (jinak by vlny nebyly vidět). Mezi deskou a stínítkem se žádná dráha nekreslí. Japonský pokus: Tonomura a kol. 1989, mezi
// elektrony průměrně 150 km, přístroj 1,5 m; na mapě je 150 km z Prahy do Svitav (vzdušnou čarou 151 km).
import { dio } from './dio.js';
import { TAU, hl, sat, mix, rng } from './bunka_kresba.js';
import { obr, prednacti, kryj } from './obrazky.js';
import I from '../../data/ilustrace.json';
import CR from '../../data/mapa_cesko.json';

/* geometrie pokusu v násobcích šířky stínítka: vzdálenost, rozestup štěrbin, šířka štěrbiny a vlnová délka */
const L = 0.45,
  ROZ = 0.16,
  STE = 0.024,
  VLNA = 0.03,
  KV = TAU / VLNA,
  MODRA = '150,205,255';
/* součet vln ze dvou štěrbin v bodě [x, y] (x od středu, y od desky): [reálná, imaginární část] */
function vlna(x, y) {
  let re = 0,
    im = 0;
  for (const s of [-ROZ / 2, ROZ / 2]) {
    const r = Math.hypot(x - s, y) || 1e-6,
      q = (Math.PI * STE * (x - s)) / (r * VLNA),
      a = (Math.abs(q) < 1e-4 ? 1 : Math.sin(q) / q) / Math.sqrt(r + 0.02);
    re += a * Math.cos(KV * r);
    im += a * Math.sin(KV * r);
  }
  return [re, im];
}
/* hustota dopadů podél stínítka (u = 0 až 1), nejvyšší hodnota 1 */
const HUST = (() => {
  const t = Array.from({ length: 401 }, (_, i) => {
      const [a, b] = vlna(i / 400 - 0.5, L);
      return a * a + b * b;
    }),
    m = Math.max(...t);
  return t.map((v) => v / m);
})();
export const hustota = (u) => HUST[Math.round(sat(u) * 400)];
const dopad = (r) => {
  for (;;) {
    const u = r();
    if (r() < hustota(u)) return [u, 0.05 + 0.9 * r()];
  }
};
export const KOLIK = 10000,
  RYCHLE = 7000; /* ms: jak dlouho běží počítadlo */
const TW = 1200,
  TH = 582; /* plátno s dopady */
/* bod prostoru přes matici kamery z vykresleného obrázku na obrazovku */
export function bod3(m, P, x, y, z) {
  const q = m.map((r) => r[0] * x + r[1] * y + r[2] * z + r[3]);
  return [P.x((q[0] / q[3] + 1) / 2), P.y((1 - q[1] / q[3]) / 2)];
}
const naStinitku = (m, P, u, v) => bod3(m, P, (u - 0.5) * 6.6, 5, 0.85 + (1 - v) * 3.2);
/* stínítko ve snímku zepředu (podíly obrázku): celý rám a uvnitř něj činná plocha, z matice kamery */
const RAM = (() => {
  const m = I.p17_stinitko && I.p17_stinitko.m,
    P = { x: (u) => u, y: (v) => v };
  if (!m) return null;
  const [x0, y0] = bod3(m, P, -3.47, 4.92, 4.22),
    [x1, y1] = bod3(m, P, 3.47, 4.92, 0.68),
    [a0, b0] = bod3(m, P, -3.3, 5, 4.05),
    [a1, b1] = bod3(m, P, 3.3, 5, 0.85),
    w = x1 - x0,
    h = y1 - y0;
  return { x: x0, y: y0, w, h, px: (a0 - x0) / w, py: (b0 - y0) / h, pw: (a1 - a0) / w, ph: (b1 - b0) / h };
})();
const slovo = (n) => (n === 1 ? 'elektron' : n > 1 && n < 5 ? 'elektrony' : 'elektronů');
const cislo = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');

export function createSterbiny(K) {
  const D = dio(K),
    g = K.g;
  const st = {
    f: '',
    B: [],
    fronta: 0,
    let: -1,
    tuk: null,
    posl: 0,
    n0: 0,
    kres: 0,
    tc: null,
    pole: null,
    prist: 0,
    vych: 0,
    tapu: 0,
  };
  const V = (jm) => (D.tel ? jm + '_v' : jm);
  const R = rng(1989);
  prednacti('p17_medaile1', 'p17_medaile2', V('p17_pristroj'), 'p17_stinitko');
  const pridej = (vek = 0, kde = null) => {
    let b = dopad(R);
    /* tečka z klepnutí ať není schovaná za deskou se štěrbinami */
    if (kde) for (let i = 0; i < 60 && kde(b[0], b[1]); i++) b = dopad(R);
    st.B.push([...b, performance.now() - vek]);
  };
  const LET = 420; /* ms od výstřelu po dopad */

  return {
    volna: () => st.f === 'hra',
    klik() {
      if (st.f !== 'hra' || st.fronta > 7) return true;
      st.fronta++;
      if (st.tuk) st.tuk(++st.tapu);
      return true;
    },
    naTap: (f) => ((st.tuk = f), (st.tapu = 0)),
    dohraj: () => (st.fronta = 1),
    stav: () => ({ faze: st.f, dopadu: st.B.length, leti: st.let >= 0, hustotaStred: hustota(0.5) }),
    stitek: (f) =>
      f === 'otec' || f === 'syn'
        ? 'ilustrace, medaile jsou vlastní návrh'
        : f === 'japonsko'
          ? 'pokus z roku 1989, mapa pro srovnání'
          : f === 'oba'
            ? 'ilustrace'
            : 'ilustrace, dopady jsou spočítané',
    faze(f, rychle) {
      const drive = st.f;
      st.f = f;
      if (f === '1') ((st.B.length = 0), (st.kres = 0), (st.fronta = 0), (st.let = -1));
      if (f === 'pocitadlo') {
        st.n0 = st.B.length;
        st.fronta = 0;
        st.let = -1;
      }
      if (rychle) {
        const chci = f === 'hra' ? 1 : f === 'pocitadlo' || f === 'pruhy' ? KOLIK : 0;
        while (st.B.length < chci) pridej(9000);
      } else if (f === 'pruhy') while (st.B.length < KOLIK) pridej(9000);
      if (f === 'japonsko' && drive !== 'japonsko') st.vych = performance.now();
    },
    draw(t, f, tf) {
      const now = performance.now();
      g.fillStyle = '#04060c';
      g.fillRect(0, 0, D.W, D.H);
      if (f === 'otec' || f === 'syn' || f === 'oba') medaile(t, f, tf);
      else if (f === '1' || f === 'hra') pristroj(t, f, tf, now);
      else if (f === 'pocitadlo' || f === 'pruhy') stinitko(t, f, tf, now);
      else mapa(t, tf);
      st.posl = now;
    },
  };

  /* ---------- dvě medaile ---------- */
  function medaile(t, f, tf) {
    const W = D.W,
      H = D.H,
      q = g.createRadialGradient(W / 2, H * 0.42, 0, W / 2, H * 0.42, Math.max(W, H) * 0.7);
    q.addColorStop(0, '#241419');
    q.addColorStop(0.6, '#0f0a10');
    q.addColorStop(1, '#050407');
    g.fillStyle = q;
    g.fillRect(0, 0, W, H);
    const d = D.tel ? Math.min(W * 0.58, H * 0.255) : Math.min(H * 0.45, W * 0.29),
      M = D.tel
        ? [
            [W / 2, H * 0.12 + d / 2],
            [W / 2, H * 0.475 + d / 2],
          ]
        : [
            [W * 0.31, H * 0.14 + d / 2],
            [W * 0.69, H * 0.14 + d / 2],
          ],
      svetlo = [f === 'syn' ? 0.55 : 1, f === 'otec' ? 0 : 1];
    M.forEach(([x, y], i) => {
      const u =
          f === 'syn' && i === 1
            ? hl(sat((tf - 0.2) / 1.1))
            : f === 'otec' && i === 0
              ? hl(sat((tf - 0.1) / 1.1))
              : svetlo[i],
        im = obr(`p17_medaile${i + 1}`);
      D.svit(x, y, d * 0.95, '255,186,92', 0.22 * u);
      D.svit(x + d * 0.015, y + d * 0.05, d * 0.74, '0,0,0', 0.85, 'source-over');
      if (im) {
        g.globalAlpha = 0.16 + 0.84 * u;
        g.drawImage(im, x - d / 2, y - d / 2, d, d);
        g.globalAlpha = 1;
        lesk(im, x, y, d, t * 0.16 + i * 0.37, 0.5 * u);
      }
      const v = D.tel ? 19 : 25,
        yy = y + d / 2 + (D.tel ? 22 : 34);
      D.titul(['Joseph John Thomson', 'George Paget Thomson'][i], x, yy, v, { a: 0.25 + 0.75 * u, zar: 'center' });
      D.napis(['otec, Nobelova cena 1906', 'syn, Nobelova cena 1937'][i], x, yy + v * 1.25, D.tel ? 14 : 16, {
        a: (0.3 + 0.7 * u) * 0.86,
        zar: 'center',
      });
    });
    if (f === 'oba') balik(t, hl(sat((tf - 0.6) / 1)));
    D.vineta(0.4);
  }
  /* odlesk, který po medaili pomalu přejede */
  function lesk(im, x, y, d, f, a) {
    const c = st.lesk || (st.lesk = document.createElement('canvas')),
      n = 320,
      s = mix(-0.35, 1.35, ((f % 1) + 1) % 1) * n;
    if (c.width !== n) c.width = c.height = n;
    const q = c.getContext('2d'),
      p = q.createLinearGradient(s - n * 0.17, -n * 0.05, s + n * 0.17, n * 0.05);
    q.globalCompositeOperation = 'copy';
    q.drawImage(im, 0, 0, n, n);
    q.globalCompositeOperation = 'destination-in';
    for (const [u, v] of [
      [0, 0],
      [0.3, 0.3],
      [0.5, 1],
      [0.7, 0.3],
      [1, 0],
    ])
      p.addColorStop(u, `rgba(255,255,255,${v})`);
    q.fillStyle = p;
    q.fillRect(0, 0, n, n);
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = a;
    g.drawImage(c, x - d / 2, y - d / 2, d, d);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
  }
  /* letí jako vlna, dopadne jako tečka */
  function balik(t, a) {
    if (a <= 0) return;
    const w = Math.min(D.W * 0.72, 760),
      x0 = (D.W - w) / 2,
      y = D.H * (D.tel ? 0.865 : 0.815),
      hh = D.tel ? 20 : 27,
      T = 3.2,
      n = Math.floor(t / T),
      u = (t / T) % 1,
      cil = x0 + w * 0.93;
    g.globalAlpha = 0.55 * a;
    g.strokeStyle = 'rgba(210,190,150,0.9)';
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(cil, y - hh * 1.25);
    g.lineTo(cil, y + hh * 1.25);
    g.stroke();
    g.globalAlpha = 1;
    const r = rng(37 + Math.floor(n / 9));
    for (let i = 0; i <= n % 9; i++) {
      const v = dopad(r)[0] - 0.5;
      if (i === n % 9 && u < 0.72) break;
      const nova = i === n % 9 ? sat(1 - (u - 0.72) / 0.2) : 0;
      D.svit(cil, y + v * hh * 2.2, 5 + 16 * nova, MODRA, (0.75 + 0.25 * nova) * a);
      D.svit(cil, y + v * hh * 2.2, 2.6, '255,255,255', a);
    }
    if (u >= 0.74) return;
    const c = mix(x0 - w * 0.02, cil - w * 0.06, u / 0.72),
      s = w * 0.075,
      zan = sat((0.74 - u) / 0.05) * sat(u / 0.06);
    g.save();
    g.beginPath();
    g.rect(0, y - hh * 2, cil - 2, hh * 4);
    g.clip();
    g.globalCompositeOperation = 'lighter';
    for (const [lw, al] of [
      [9, 0.14],
      [4, 0.35],
      [1.8, 0.95],
    ]) {
      g.beginPath();
      for (let x = -3; x <= 3; x += 0.04) {
        const yy = y - hh * Math.exp(-x * x) * Math.cos(x * 9 - t * 9);
        x === -3 ? g.moveTo(c + x * s, yy) : g.lineTo(c + x * s, yy);
      }
      g.strokeStyle = `rgba(${MODRA},${al * a * zan})`;
      g.lineWidth = lw;
      g.stroke();
    }
    g.restore();
  }

  /* ---------- přístroj v šeru ---------- */
  function pristroj(t, f, tf, now) {
    const jm = V('p17_pristroj'),
      im = obr(jm),
      d = I[jm];
    if (!im || !d) return;
    const y0 = D.H * 0.09,
      vh = D.H * 0.82,
      z = 1 + (f === 'hra' ? 0.03 : 0.03 * hl(sat(tf / 9))),
      P = kryj(g, im, 0, y0, D.W, vh, 0.5 + (K.R.mx || 0) * 0.004, D.tel ? 0.56 : 0.5, z),
      [ax, ay] = bod3(d.m, P, 0, -4.4, 1.72),
      deska = [
        [-1.9, 2.7],
        [1.9, 2.7],
        [1.9, 0.7],
        [-1.9, 0.7],
      ].map(([x, zz]) => bod3(d.m, P, x, 0, zz)),
      zakryto = (b, v) => {
        const [px, py] = naStinitku(d.m, P, b, v);
        return deska.every(([x, y], i) => {
          const [x2, y2] = deska[(i + 1) % 4];
          return (x2 - x) * (py - y) - (y2 - y) * (px - x) > -8 * Math.hypot(x2 - x, y2 - y);
        });
      };
    /* fronta: vždycky letí jen jeden */
    if (st.let >= 0 && now - st.let > LET) {
      pridej(0, zakryto);
      st.let = -1;
    }
    if (st.let < 0 && st.fronta > 0) {
      st.fronta--;
      st.let = now;
    }
    const u = st.let >= 0 ? (now - st.let) / LET : -1,
      blik = u >= 0 ? sat(1 - u * 1.6) : 0,
      k = P.m / 1280;
    D.svit(ax, ay, 90 * k, '255,150,70', 0.3 + 0.05 * Math.sin(t * 5.1) + 0.6 * blik);
    /* od zdroje k desce letí krátký záblesk; za deskou se nekreslí nic */
    if (u >= 0 && u < 0.62) {
      const s = u / 0.62,
        [bx, by] = bod3(d.m, P, 0, mix(-2.6, -0.1, s), 1.72);
      D.svit(bx, by, mix(26, 14, s) * k * 1.4, MODRA, 0.9 * (1 - s * 0.3));
      D.svit(bx, by, 5 * k, '255,255,255', 0.9);
    }
    const [q0] = naStinitku(d.m, P, 0, 0.5),
      [q1] = naStinitku(d.m, P, 1, 0.5),
      sk = Math.abs(q1 - q0) / 480;
    for (const [b, v, kdy] of st.B) {
      if (zakryto(b, v)) continue;
      const [x, y] = naStinitku(d.m, P, b, v),
        vek = (now - kdy) / 700,
        n = sat(1 - vek);
      D.svit(x, y, (5.5 + 26 * n * n) * Math.max(0.8, sk), MODRA, 0.72 + 0.28 * n);
      D.svit(x, y, 2.6 * Math.max(0.8, sk), '255,255,255', 0.95);
      if (n > 0) {
        g.globalAlpha = n * 0.7;
        g.strokeStyle = `rgb(${MODRA})`;
        g.lineWidth = 1.4;
        g.beginPath();
        g.arc(x, y, (6 + 34 * (1 - n)) * Math.max(0.8, sk), 0, TAU);
        g.stroke();
        g.globalAlpha = 1;
      }
    }
    D.vineta(0.42);
    if (f === '1') {
      const vel = D.tel ? 14 : 17,
        S = [
          [bod3(d.m, P, 0, -4.4, 2.3), 'zdroj elektronů', D.tel ? [0.78, -0.1] : [0.115, -0.05], 0.8],
          [bod3(d.m, P, 0.24, 0, 2.1), 'dvě štěrbiny', D.tel ? [0.8, -0.09] : [0.2, -0.1], 2.4],
          [naStinitku(d.m, P, D.tel ? 0.5 : 0.86, 0.1), 'stínítko', D.tel ? [0.62, -0.075] : [0.13, -0.045], 4.4],
        ];
      S.forEach(([[x, y], txt, [dx, dy], kdy]) => {
        const a = hl(sat((tf - kdy) / 0.7));
        if (D.tel) D.stitek(txt, x, y, D.W * dx, y + D.H * dy, a, vel);
        else D.stitek(txt, x, y, x + D.W * dx, y + D.H * dy, a, vel);
      });
    }
    if (f === 'hra') pocet(D.H * (D.tel ? 0.845 : 0.81), st.B.length, st.B.length ? 1 : 0, '', D.tel ? 0.5 : 0.13);
  }
  function pocet(y, n, a, dod, kde = 0.5) {
    if (a <= 0) return;
    const v = D.tel ? (dod ? 34 : 26) : 30,
      s = cislo(n),
      m = dod ? `${slovo(n)}, ${dod}` : slovo(n);
    g.font = `650 ${v}px "S200 Titul", Georgia, serif`;
    const w1 = g.measureText(s).width;
    g.font = `600 ${v * 0.58}px "S200 Ikony", system-ui, sans-serif`;
    const w2 = g.measureText(m).width,
      x = D.W * kde - (w1 + w2 + 12) / 2;
    D.titul(s, x, y, v, { a });
    D.napis(m, x + w1 + 12, y + v * 0.09, v * 0.58, { a: a * 0.85 });
  }

  /* ---------- stínítko zepředu a vlny shora ---------- */
  function dokresli() {
    if (!st.tc) {
      st.tc = document.createElement('canvas');
      st.tc.width = TW;
      st.tc.height = TH;
      st.kres = 0;
    }
    if (st.kres > st.B.length) st.kres = 0;
    const q = st.tc.getContext('2d');
    if (!st.kres) q.clearRect(0, 0, TW, TH);
    if (!st.raz) {
      const c = (st.raz = document.createElement('canvas'));
      c.width = c.height = 16;
      const p = c.getContext('2d'),
        gr = p.createRadialGradient(8, 8, 0, 8, 8, 8);
      gr.addColorStop(0, 'rgba(240,250,255,0.95)');
      gr.addColorStop(0.3, 'rgba(170,218,255,0.7)');
      gr.addColorStop(1, 'rgba(90,150,255,0)');
      p.fillStyle = gr;
      p.fillRect(0, 0, 16, 16);
    }
    q.globalCompositeOperation = 'lighter';
    q.globalAlpha = 0.72;
    const r = D.tel ? 7.5 : 5;
    for (; st.kres < st.B.length; st.kres++) {
      const [u, v] = st.B[st.kres];
      q.drawImage(st.raz, u * TW - r, v * TH - r, 2 * r, 2 * r);
    }
  }
  function stinitko(t, f, tf, now) {
    if (f === 'pocitadlo') {
      const u = sat((tf * 1000 - 700) / RYCHLE),
        n0 = Math.max(4, st.n0),
        chci = u <= 0 ? st.n0 : Math.round(n0 * Math.pow(KOLIK / n0, Math.pow(u, 0.72)));
      while (st.B.length < Math.min(KOLIK, chci)) pridej(2000);
    }
    dokresli();
    const T = D.H * 0.09,
      B = D.H * 0.91,
      vys = B - T,
      p = f === 'pruhy' ? hl(sat((tf - 0.2) / 1.5)) : 0,
      W1 = D.tel ? D.W - 16 : Math.min(D.W * 0.88, vys * 0.76 * 1.96),
      h1 = W1 / 1.96,
      W2 = D.tel ? D.W - 16 : Math.min(D.W * 0.62, vys * 0.47 * 1.96),
      h2 = W2 / 1.96,
      hp = W2 * 0.936 * (L + 0.1),
      volno = Math.max(0, vys - h2 - hp) / 2,
      bw = mix(W1, W2, p),
      bh = bw / 1.96,
      bx = (D.W - bw) / 2,
      by = mix(T + (vys - h1) * (D.tel ? 0.42 : 0.5) /* pod štítkem „ilustrace“ */, T + volno * 0.7, p),
      im = obr('p17_stinitko'),
      pri = f === 'pocitadlo' ? hl(sat(tf / 0.8)) : 1;
    if (im) {
      g.globalAlpha = pri;
      g.drawImage(im, im.width * RAM.x, im.height * RAM.y, im.width * RAM.w, im.height * RAM.h, bx, by, bw, bh);
      g.globalAlpha = 1;
    }
    /* činná plocha uvnitř rámu */
    const ix = bx + bw * RAM.px,
      iw = bw * RAM.pw,
      iy = by + bh * RAM.py,
      ih = bh * RAM.ph;
    g.globalAlpha = pri;
    g.globalCompositeOperation = 'lighter';
    g.drawImage(st.tc, ix, iy, iw, ih);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = 1;
    if (f === 'pocitadlo') pocet(Math.min(B - 26, by + bh + (D.tel ? 44 : 38)), st.B.length, pri, 'zrychleně');
    if (p > 0) pole(t, ix, by + bh + 2, iw, hl(sat((tf - 1.1) / 1.2)), tf);
    D.vineta(0.25);
  }
  /* vlny ze dvou štěrbin při pohledu shora: spočítané jednou, pak už jen běží fáze */
  function pole(t, x, y, w, a, tf) {
    if (a <= 0) return;
    const N = 300,
      M = Math.round(N * L),
      Z = Math.round(N * 0.1);
    if (!st.pole) {
      const re = new Float32Array(N * M),
        im = new Float32Array(N * M);
      for (let j = 0; j < M; j++)
        for (let i = 0; i < N; i++) {
          const q = vlna((i + 0.5) / N - 0.5, (M - j - 0.5) / N),
            k = 0.36;
          re[j * N + i] = q[0] * k;
          im[j * N + i] = q[1] * k;
        }
      const c = document.createElement('canvas');
      c.width = N;
      c.height = M + Z;
      st.pole = { re, im, c, d: c.getContext('2d').createImageData(N, M + Z) };
    }
    const { re, im, c, d } = st.pole,
      f = t * 7,
      cs = Math.cos(f),
      sn = Math.sin(f),
      sah = sat((tf - 1.4) / 2.2) * (M + Z); /* čelo vlny dojde od desky až ke stínítku */
    for (let j = 0; j < M + Z; j++) {
      const dole = j >= M,
        od = M + Z - j /* řádků ode dna */,
        ce = sat((sah - od) / 10);
      for (let i = 0; i < N; i++) {
        const k = (j * N + i) * 4;
        let v, A;
        if (dole) {
          /* rovná vlna přichází zespodu */
          v = 0.55 * Math.cos((KV * (j - M)) / N + f);
          A = 0.55;
        } else {
          const p = j * N + i;
          v = re[p] * cs + im[p] * sn;
          A = Math.sqrt(re[p] * re[p] + im[p] * im[p]);
        }
        const s = Math.max(0, v) * 1.25 * ce,
          z = Math.min(1, A) * 0.2 * ce;
        d.data[k] = 6 + 150 * s * s + 30 * z;
        d.data[k + 1] = 10 + 215 * s * s + 70 * z + 20 * s;
        d.data[k + 2] = 22 + 235 * s + 130 * z;
        d.data[k + 3] = 255;
      }
    }
    c.getContext('2d').putImageData(d, 0, 0);
    const h = w * (L + 0.1);
    g.save();
    g.globalAlpha = a;
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = 'high';
    g.beginPath();
    g.roundRect(x, y, w, h, 5);
    g.clip();
    g.drawImage(c, x, y, w, h);
    /* deska se dvěma štěrbinami */
    const yd = y + w * L,
      th = Math.max(4, w * 0.012),
      s = w * STE * 0.7;
    g.fillStyle = '#8a7a5e';
    for (const [p, q] of [
      [0, 0.5 - ROZ / 2],
      [0.5 - ROZ / 2, 0.5 + ROZ / 2],
      [0.5 + ROZ / 2, 1],
    ])
      g.fillRect(x + p * w + (p ? s : 0), yd - th / 2, (q - p) * w - (p ? s : 0) - (q < 1 ? s : 0), th);
    g.restore();
    const vel = D.tel ? 13 : 15;
    D.popis(
      'pohled shora: vlna prošla oběma štěrbinami',
      x + w / 2,
      y + h - vel * 1.35,
      vel,
      a * hl(sat((tf - 2.4) / 0.8))
    );
  }

  /* ---------- mapa: sto padesát kilometrů ---------- */
  function mapa(t, tf) {
    const u = hl(sat((tf - 0.3) / 2.4)),
      T = D.H * 0.09,
      vys = D.H * 0.82,
      KM = 111.32,
      cs = Math.cos((49.9 * Math.PI) / 180),
      P0 = [14.42, 50.09],
      SV = [16.47, 49.76],
      /* měřítko: kolik bodů na kilometr */
      cil = D.tel ? (D.W * 0.7) / 150 : (D.W * 0.4) / 150,
      k = cil * mix(5, 1, u),
      ox = D.W * (D.tel ? 0.15 : 0.3),
      oy = T + vys * (D.tel ? 0.6 : 0.58),
      X = (d) => ox + (d - P0[0]) * cs * KM * k,
      Y = (s) => oy - (s - P0[1]) * KM * k;
    g.save();
    g.beginPath();
    g.rect(0, T, D.W, vys);
    g.clip();
    D.spad(g, [
      [0, '#050a16'],
      [0.5, '#081022'],
      [1, '#04070f'],
    ]);
    /* území a hranice */
    g.beginPath();
    CR.obrys.forEach(([d, s], i) => (i ? g.lineTo(X(d), Y(s)) : g.moveTo(X(d), Y(s))));
    g.closePath();
    g.fillStyle = 'rgba(70, 104, 160, 0.17)';
    g.fill();
    g.lineJoin = 'round';
    for (const [w, a] of [
      [6, 0.1],
      [1.5, 0.6],
    ]) {
      g.lineWidth = w;
      g.strokeStyle = `rgba(160, 196, 255, ${a * u})`;
      g.stroke();
    }
    for (const [d, s, n] of CR.mesta) {
      const x = X(d),
        y = Y(s);
      if (x < -40 || x > D.W + 40 || y < T - 40 || y > T + vys + 40) continue;
      const r = (1.4 + Math.sqrt(n) * 0.3) * Math.min(2.2, k / 2.4);
      D.svit(x, y, r * 2.6, '255,188,104', 0.42);
      D.svit(x, y, Math.max(1.2, r * 0.8), '255,236,206', 0.75);
    }
    g.restore();
    /* proud elektronů: jeden za druhým, vždycky po sto padesáti kilometrech */
    const a = hl(sat((tf - 1.6) / 1)),
      [x0, y0, x1, y1] = [X(P0[0]), Y(P0[1]), X(SV[0]), Y(SV[1])],
      fa = (t * 0.16) % 1;
    g.globalAlpha = 0.5 * a;
    g.strokeStyle = `rgb(${MODRA})`;
    g.lineWidth = 1.3;
    g.setLineDash([2, 7]);
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(mix(x0, x1, 3), mix(y0, y1, 3));
    g.stroke();
    g.setLineDash([]);
    g.globalAlpha = 1;
    for (let i = 0; i < 4; i++) {
      const q = i + 1 - fa;
      if (q <= 0) continue;
      const x = mix(x0, x1, q),
        y = mix(y0, y1, q);
      D.svit(x, y, 26, MODRA, 0.75 * a);
      D.svit(x, y, 7, '255,255,255', a);
    }
    D.svit(x0, y0, 20 + 26 * sat(1 - fa * 4), MODRA, (0.4 + 0.6 * sat(1 - fa * 4)) * a);
    /* kóta mezi dvěma sousedními elektrony */
    const c = hl(sat((tf - 2.4) / 0.9)),
      q0 = 1 - fa,
      ux = (x1 - x0) / 1,
      uy = (y1 - y0) / 1,
      n = Math.hypot(ux, uy),
      kol = [(-uy / n) * 26, (ux / n) * 26],
      p = [x0 + ux * q0 - kol[0], y0 + uy * q0 - kol[1]],
      r = [x0 + ux * (q0 + 1) - kol[0], y0 + uy * (q0 + 1) - kol[1]];
    g.globalAlpha = c * 0.9;
    g.strokeStyle = '#fff3d6';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(p[0], p[1]);
    g.lineTo(r[0], r[1]);
    for (const b of [p, r]) {
      g.moveTo(b[0] - kol[0] * 0.3, b[1] - kol[1] * 0.3);
      g.lineTo(b[0] + kol[0] * 0.3, b[1] + kol[1] * 0.3);
    }
    g.stroke();
    g.globalAlpha = 1;
    D.titul('150 km', (p[0] + r[0]) / 2, (p[1] + r[1]) / 2 - (D.tel ? 22 : 28), D.tel ? 24 : 32, {
      a: c,
      zar: 'center',
    });
    const vel = D.tel ? 13 : 15;
    D.napis('Praha', x0 - 12, y0 + 24, vel, { a: u, zar: 'right' });
    D.napis('Svitavy', x1 + 8, y1 + 24, vel, { a: c });
    /* celý přístroj v kulatém výřezu */
    const im = obr(V('p17_pristroj'));
    if (im) {
      const R1 = Math.min(D.W, D.H) * (D.tel ? 0.19 : 0.15),
        R0 = Math.hypot(D.W, D.H) * 0.55,
        rr = mix(R0, R1, u),
        cx = mix(D.W / 2, D.tel ? D.W * 0.28 : D.W * 0.135, u),
        cy = mix(D.H / 2, T + vys * (D.tel ? 0.18 : 0.27), u),
        m = Math.max((2 * rr) / im.width, (2 * rr) / im.height) * (D.tel ? mix(1, 1.45, u) : mix(1, 1.06, u));
      if (u > 0.6) {
        g.globalAlpha = sat((u - 0.6) / 0.4) * 0.6;
        g.strokeStyle = '#fff3d6';
        g.lineWidth = 1.2;
        const s = Math.atan2(y0 - cy, x0 - cx);
        g.beginPath();
        g.moveTo(cx + Math.cos(s) * rr, cy + Math.sin(s) * rr);
        g.lineTo(x0, y0);
        g.stroke();
        g.globalAlpha = 1;
      }
      g.save();
      g.beginPath();
      g.arc(cx, cy, rr, 0, TAU);
      g.clip();
      g.drawImage(im, cx - im.width * m * 0.5, cy - im.height * m * (D.tel ? 0.55 : 0.5), im.width * m, im.height * m);
      g.restore();
      g.strokeStyle = `rgba(255, 226, 170, ${0.75 * u})`;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(cx, cy, rr, 0, TAU);
      g.stroke();
      D.napis('celý přístroj: 1,5 m', cx, cy + rr + 20, vel, { a: sat((u - 0.7) / 0.3), zar: 'center' });
    }
    D.vineta(0.4);
  }
}

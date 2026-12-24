// Soustava 200 – P17 Elektron není kulička: učitel z dívčí školy (F-SER-05, 3.2). Učebna v Basileji a stůl shora jsou vykreslené
// předem v Cycles (tools/ilustrace/elektron.py), oblohu za oknem a písmo na listu kreslí aplikace. Čísla jsou ta, která měl
// Balmer v roce 1885 (Ångströmova měření v desetimiliontinách milimetru: 6562,1 · 4860,74 · 4340,1 · 4101,2; Verh. Naturf. Ges. Basel 7,
// 548, ověřeno 24. 12. 2026 na zobodat.at), vzorec je jeho:
// 3645,6 · m² / (m² − 2²). Pro m = 7 vyjde 3969,7, tedy 397 nm; tu čáru našli astronomové už dřív ve světle bílých hvězd.
import { dio } from './dio.js';
import { hl, sat, mix, rng, ohlas } from './bunka_kresba.js';
import { obr, prednacti, kryj } from './obrazky.js';
import { cara, duha, ram, mista, stupnice, tma, zar, kde, balmer, barvaVlny } from './spektrum.js';
import I from '../../data/ilustrace.json';

export const MERENI = ['6562,1', '4860,74', '4340,1', '4101,2'];
const NM = [656, 486, 434, 410, 397],
  VLNY = [656.28, 486.13, 434.05, 410.17, 397.01],
  SILA = [1, 0.62, 0.42, 0.34, 0.3],
  INKOUST = '#2b1a1c',
  VEGA = zar(9600);
const cz = (x, n = 1) => x.toFixed(n).replace('.', ',');
/* souhvězdí Lyry: hvězda [rektascenze, deklinace ve ° proti Veze, jasnost]; Hipparcos */
const LYRA = [
  [0, 0, 0],
  [1.02, 0.86, 4.6],
  [1.94, -1.18, 4.3],
  [4.39, -1.88, 4.2],
  [3.28, -5.42, 3.5],
  [5.5, -6.09, 3.25],
];

/* psaní na list: P(u, v) převádí místo na papíru (0–1 zleva a shora) na bod obrazovky; šikmý pohled řeší sklon řádku a písmen */
export function pisar(g, P, pomer) {
  return (txt, u, v, vel, { a = 1, kolik = 1, barva = INKOUST, zar: zr = 'left', font = '"S200 Rukopis"' } = {}) => {
    if (a <= 0 || kolik <= 0) return 0;
    const o = P(u, v),
      x = P(u + 0.05, v),
      y = P(u, v + 0.05 * pomer),
      k = vel / 1000; /* vel = výška písma v tisícinách šířky listu */
    g.save();
    g.transform((x[0] - o[0]) / 0.05, (x[1] - o[1]) / 0.05, (y[0] - o[0]) / 0.05, (y[1] - o[1]) / 0.05, o[0], o[1]);
    g.scale(k / 100, k / 100);
    g.font = `100px ${font}, cursive`;
    g.textBaseline = 'alphabetic';
    g.textAlign = 'left';
    const w = g.measureText(txt).width,
      x0 = zr === 'center' ? -w / 2 : zr === 'right' ? -w : 0;
    /* text se objevuje zleva doprava, jak ho pero píše */
    g.beginPath();
    g.rect(x0 - 40, -140, (w + 80) * kolik, 230);
    g.clip();
    g.fillStyle = barva;
    g.globalAlpha = a * 0.93;
    g.fillText(txt, x0, 0);
    if (kolik > 0.9) ohlas(g, txt, x0, 0, g.globalAlpha, 1);
    g.restore();
    return (w * k) / 100;
  };
}
/* čára perem mezi dvěma místy listu */
export function linka(g, P, u0, v0, u1, v1, sirka, a = 1, kolik = 1, barva = INKOUST) {
  if (a <= 0 || kolik <= 0) return;
  const p = P(u0, v0),
    q = P(mix(u0, u1, kolik), mix(v0, v1, kolik));
  g.globalAlpha = 0.9 * a;
  g.strokeStyle = barva;
  g.lineWidth = sirka;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(p[0], p[1]);
  g.lineTo(q[0], q[1]);
  g.stroke();
  g.globalAlpha = 1;
}
const rgb = (l, a = 1) => `rgba(${barvaVlny(l).join(',')},${a})`;

/* rohy listu ve vykresleném obrázku → místo na papíru (u, v = 0 až 1 zleva a shora) */
function naListu(d, P) {
  const [A, B, C, E] = d.list.map(([x, y]) => [P.x(x), P.y(y)]);
  return (u, v) => [0, 1].map((k) => mix(mix(A[k], B[k], u), mix(E[k], C[k], u), v));
}
/* šířka : výška listu a kde na něm stojí i-té číslo */
const pomer = (tel) => (tel ? 5.0 / 6.9 : 7.0 / 4.75);
const cislaV = (tel, i) => (tel ? [0.1, 0.175 + i * 0.083] : [0.075, 0.33 + i * 0.155]);

/* kousek listu s prvními čísly do obdélníku R (závěr dílu): první číslo svítí silou s; vrací jeho místo na obrazovce */
export function listVyrez(D, g, R, a, s, t) {
  const jm = D.tel ? 'p17_papir_v' : 'p17_papir',
    im = obr(jm),
    d = I[jm];
  if (!im || !d || a <= 0) return null;
  const r = 12,
    [L0, , L2] = d.list,
    sir = (L2[0] - L0[0]) * im.width,
    /* na šířku se do obdélníku vejde levá část listu s čísly */
    M = R.w / (sir * (D.tel ? 0.66 : 0.47)),
    ox = R.x - (L0[0] * im.width - sir * 0.02) * M,
    oy = R.y - (L0[1] * im.height - sir * (D.tel ? 0.03 : 0.015)) * M,
    P = { x: (u) => ox + u * im.width * M, y: (v) => oy + v * im.height * M };
  g.save();
  g.globalAlpha = a;
  g.shadowColor = 'rgba(0,0,0,0.6)';
  g.shadowBlur = 26;
  g.fillStyle = '#1a120c';
  g.beginPath();
  g.roundRect(R.x, R.y, R.w, R.h, r);
  g.fill();
  g.shadowColor = 'transparent';
  g.beginPath();
  g.roundRect(R.x, R.y, R.w, R.h, r);
  g.clip();
  g.drawImage(im, ox, oy, im.width * M, im.height * M);
  const Q = naListu(d, P),
    pis = pisar(g, Q, pomer(D.tel)),
    [u1, v1] = cislaV(D.tel, 0),
    c = Q(u1 + (D.tel ? 0.19 : 0.11), v1 - (D.tel ? 0.014 : 0.03));
  D.svit(c[0], c[1], R.w * 0.62, '255,72,40', 0.75 * s * a, 'source-over');
  pisCisla(g, D.tel, pis, Q, () => 1, s > 0.4 ? 0 : -1, a);
  g.restore();
  g.globalAlpha = a * 0.5;
  g.strokeStyle = 'rgba(255,226,170,0.8)';
  g.lineWidth = 1.2;
  g.beginPath();
  g.roundRect(R.x, R.y, R.w, R.h, r);
  g.stroke();
  g.globalAlpha = 1;
  return c;
}
function pisCisla(g, tel, pis, Q, kolik, sviti, a) {
  const u0 = tel ? 0.1 : 0.075;
  pis('Wasserstoff', u0, tel ? 0.085 : 0.165, tel ? 62 : 47, { a, kolik: kolik(-1) });
  linka(g, Q, u0, tel ? 0.1 : 0.2, tel ? 0.56 : 0.41, tel ? 0.098 : 0.195, 1.3, a, kolik(-1));
  MERENI.forEach((c, i) => {
    const [u, v] = cislaV(tel, i);
    pis(c, u, v, tel ? 78 : 58, { a, kolik: kolik(i), barva: sviti === i ? '#7a1712' : INKOUST });
  });
}

export function createBalmer(K) {
  const D = dio(K),
    g = K.g;
  const st = { f: '', papir: 0, noc: 0, m: 0, tm: -1e9, zkus: new Set(), tuk: null, posl: 0, listky: [], t0: {} };
  const V = (jm) => (D.tel ? jm + '_v' : jm);
  prednacti(...['p17_ucebna', 'p17_papir'].map(V));
  document.fonts && document.fonts.load('30px "S200 Rukopis"', '6562,1');
  const hvezdy = (() => {
    const r = rng(1885);
    return Array.from({ length: 90 }, () => [r(), r() ** 1.3, r(), r()]);
  })();
  const zvol = (m, now) => {
    st.m = m;
    st.tm = now;
    st.zkus.add(m);
  };
  /* kdy ve které fázi se co dosadí samo: [sekunda, m] */
  const PLAN = {
    pravidlo: [
      [3.0, 3],
      [5.6, 4],
    ],
    pata: [[0.2, 7]],
  };
  return {
    volna: () => st.f === 'hra',
    klik(e) {
      const i = st.listky.findIndex(([x, y, r]) => Math.hypot(e.clientX - x, e.clientY - y) < r);
      if (i < 0) return true;
      zvol(3 + i, performance.now());
      if (st.tuk) st.tuk(st.zkus.size, 3 + i);
      return true;
    },
    naTap: (f) => (st.tuk = f),
    dohraj: () => zvol(5, performance.now()),
    stav: () => ({
      faze: st.f,
      m: st.m,
      vyzkouseno: [...st.zkus],
      papir: +st.papir.toFixed(2),
      listky: st.listky.map((q) => q.map(Math.round)),
    }),
    stitek: (f) => (f === 'hvezdy' ? 'ilustrace, čáry na změřených místech' : 'ilustrace, čísla jsou Balmerova'),
    faze(f, rychle) {
      const now = performance.now();
      st.f = f;
      st.t0[f] = rychle ? now - 12000 : now;
      if (f === '1') ((st.m = 0), st.zkus.clear());
      if (f === 'hra') st.zkus.clear();
      if (rychle) {
        st.papir = f === '1' || f === 'hvezdy' ? 0 : 1;
        st.noc = f === 'hvezdy' ? 1 : 0;
        if (PLAN[f]) zvol(PLAN[f][PLAN[f].length - 1][1], now - 9000);
        else if (f === 'cary') st.m = 0;
      }
    },
    draw(t, f, tf) {
      const now = performance.now(),
        dt = Math.min(0.1, (now - (st.posl || now)) / 1000);
      st.posl = now;
      const naPapir = f !== '1' && f !== 'hvezdy';
      st.papir += (naPapir ? 1 : -1) * dt * 1.25;
      st.papir = sat(st.papir);
      st.noc = sat(st.noc + (f === 'hvezdy' ? dt / 2.6 : -1));
      for (const [s, m] of PLAN[f] || []) if (tf >= s && tf - dt < s + 0.02 && st.m !== m) zvol(m, now);
      const u = hl(st.papir);
      g.fillStyle = '#060507';
      g.fillRect(0, 0, D.W, D.H);
      if (u < 1) ucebna(t, f, tf, 1 + 0.5 * u);
      if (u > 0) stul(t, f, tf, u, now);
      D.vineta(0.32);
    },
  };

  /* ---------- učebna s oknem ---------- */
  function ucebna(t, f, tf, zv) {
    const jm = V('p17_ucebna'),
      im = obr(jm),
      d = I[jm];
    if (!im || !d) return;
    const y0 = D.H * 0.09,
      vh = D.H * 0.82,
      z = zv * (1.0 + 0.05 * hl(sat(t / 22))),
      fx = mix(0.5, D.tel ? 0.5 : 0.48, 1) - (K.R.mx || 0) * -0.004,
      fy = D.tel ? 0.5 : mix(0.44, 0.7, sat((zv - 1) * 2)),
      P = kryj(g, im, 0, y0, D.W, vh, fx, fy, z),
      a = [P.x(d.okno0[0]), P.y(d.okno0[1])],
      b = [P.x(d.okno1[0]), P.y(d.okno1[1])];
    obloha(a, b, t, f);
    kryj(g, im, 0, y0, D.W, vh, fx, fy, z);
    /* lampa: teplá zář, která nepatrně dýchá */
    const [lx, ly] = [P.x(d.lampa[0]), P.y(d.lampa[1])];
    D.svit(
      lx,
      ly,
      P.m * (D.tel ? 0.42 : 0.2),
      '255,170,86',
      0.3 * (1 + 0.04 * Math.sin(t * 2.3) + 0.03 * Math.sin(t * 7.1))
    );
    /* čísla na listu v šikmém pohledu */
    const Q = naListu3d(d.m, P);
    pisCisla(g, D.tel, pisar(g, Q, pomer(D.tel)), Q, () => 1, -1, 0.92);
    if (f === 'hvezdy') hvezda(t, tf, a, b);
  }
  function obloha(a, b, t, f) {
    const n = hl(st.noc),
      [x0, y0] = [a[0] - 4, Math.max(a[1], D.H * 0.09) - 4],
      w = b[0] - x0 + 4,
      h = b[1] - y0 + 4,
      q = g.createLinearGradient(0, y0, 0, y0 + h * 0.86),
      barva = (d, z) => `rgb(${d.map((v, i) => Math.round(mix(v, z[i], n))).join(',')})`;
    q.addColorStop(0, barva([30, 44, 92], [4, 7, 20]));
    q.addColorStop(0.45, barva([72, 78, 128], [8, 13, 34]));
    q.addColorStop(0.74, barva([176, 120, 118], [14, 20, 46]));
    q.addColorStop(0.92, barva([240, 164, 92], [24, 28, 56]));
    q.addColorStop(1, barva([250, 190, 110], [34, 34, 60]));
    g.fillStyle = q;
    g.fillRect(x0, y0, w, h);
    if (n > 0.05)
      for (const [u, v, s, r] of hvezdy)
        D.svit(
          x0 + u * w,
          y0 + v * h * 0.8,
          1.6 + 2.2 * s * s,
          '214,226,255',
          n * (0.2 + 0.5 * s) * (0.8 + 0.2 * Math.sin(t * (2 + 3 * r) + u * 40))
        );
  }
  /* Vega nad střechami a její světlo rozložené na duhu s tmavými čarami vodíku */
  function hvezda(t, tf, a, b) {
    const u = hl(sat((tf - 1.0) / 1.6)),
      x = mix(a[0], b[0], D.tel ? 0.62 : 0.7),
      y = mix(Math.max(a[1], D.H * 0.09), b[1], D.tel ? 0.3 : 0.26),
      s = D.tel ? 9 : 11;
    for (const [dr, dd, m] of LYRA.slice(1))
      D.svit(x - dr * 0.77 * s, y - dd * s, 5.5 - m * 0.7, '214,226,255', 0.85 * u);
    const j = 1 + 0.1 * Math.sin(t * 6.3) * Math.sin(t * 2.7);
    D.svit(x, y, 34 * u, '170,196,255', 0.42 * u * j);
    D.svit(x, y, 11, '216,228,255', 0.9 * u * j);
    D.svit(x, y, 4.4, '255,255,255', u);
    D.napis('Vega', x + 16, y - 10, D.tel ? 15 : 18, { a: u });
    const [p] = mista(D, 1),
      w = hl(sat((tf - 2.6) / 1.1));
    if (w <= 0) return;
    /* měkký podklad: pod pruhem leží popsaný papír a nápisy by na něm nebyly číst */
    const q = g.createLinearGradient(0, p.y - 78, 0, D.H * 0.91);
    q.addColorStop(0, 'rgba(3,3,8,0)');
    q.addColorStop(0.4, 'rgba(3,3,8,0.72)');
    q.addColorStop(1, 'rgba(3,3,8,0.86)');
    g.fillStyle = q;
    g.globalAlpha = w;
    g.fillRect(0, p.y - 78, D.W, D.H * 0.91 - p.y + 78);
    g.globalAlpha = 1;
    ram(g, p.x, p.y, p.w, p.h, w);
    duha(g, 'vega', p.x, p.y, p.w, p.h, VEGA, w);
    VLNY.forEach((l, i) => tma(g, l, p.x, p.y, p.w, p.h, 3.4, hl(sat((tf - 3.4 - i * 0.25) / 0.6))));
    D.napis('světlo Vegy: tmavé čáry vodíku', p.x, p.y - 15, p.vel, { a: w });
    stupnice(D, p.x, p.y + p.h + 6, p.w, w, 11);
    const c = hl(sat((tf - 5.2) / 0.7)),
      cx = kde(397, p.x, p.w);
    g.globalAlpha = c * (0.75 + 0.25 * Math.sin(t * 3));
    g.strokeStyle = '#ffe2a6';
    g.lineWidth = 1.7;
    g.beginPath();
    g.roundRect(cx - 12, p.y - 5, 24, p.h + 10, 6);
    g.stroke();
    g.globalAlpha = 1;
  }

  /* ---------- list papíru ---------- */
  /* list v šikmém pohledu z matice kamery (rozměry listu z elektron.py) */
  function naListu3d(m, P) {
    const [w, h, z, uh] = [7.0, 4.75, 7.7 + 0.115, 0.016],
      c = Math.cos(uh),
      s = Math.sin(uh);
    return (u, v) => {
      const X = (u - 0.5) * w,
        Y = (0.5 - v) * h,
        x = X * c - Y * s,
        y = X * s + Y * c,
        q = m.map((r) => r[0] * x + r[1] * y + r[2] * z + r[3]);
      return [P.x((q[0] / q[3] + 1) / 2), P.y((1 - q[1] / q[3]) / 2)];
    };
  }
  function stul(t, f, tf, al, now) {
    const jm = V('p17_papir'),
      im = obr(jm),
      d = I[jm];
    if (!im || !d) return;
    g.save();
    g.globalAlpha = al;
    const y0 = D.H * 0.09,
      vh = D.H * 0.82,
      z = (D.tel ? 1.4 : 1.04) * (1 + 0.16 * (1 - al));
    g.beginPath();
    g.rect(0, y0, D.W, vh);
    g.clip();
    const M = Math.max(D.W / im.width, vh / im.height) * z,
      iw = im.width * M,
      ih = im.height * M,
      ox = (D.W - iw) / 2 + (K.R.mx || 0) * -3,
      oy = Math.min(y0, Math.max(y0 + vh - ih, y0 + vh * (D.tel ? 0.455 : 0.5) - (D.tel ? 0.52 : 0.475) * ih));
    g.drawImage(im, ox, oy, iw, ih);
    const P = { x: (u) => ox + u * iw, y: (v) => oy + v * ih, m: iw },
      Q = naListu(d, P),
      pis = pisar(g, Q, pomer(D.tel));
    const cas = f === 'cary' ? tf : 99,
      CAS = [1.7, 3.6, 5.2, 6.7]; /* kdy hlas dojde ke kterému číslu */
    const sviti = f === 'cary' ? CAS.filter((s) => tf > s).length - 1 : -1;
    pisCisla(
      g,
      D.tel,
      pis,
      Q,
      (i) => (i < 0 ? sat((cas - 0.2) / 0.9) : sat((cas - CAS[i] + 0.35) / 0.6)),
      f === 'cary' && tf < 8.6 ? sviti : st.m && now - st.tm < 2600 ? st.m - 3 : -1,
      1
    );
    /* náš popisek ke každému číslu: tatáž délka v nanometrech a její barva */
    MERENI.forEach((c, i) => {
      const a = hl(sat((cas - CAS[i] - 0.3) / 0.5)),
        [u, v] = cislaV(D.tel, i),
        [x, y] = Q(u + (D.tel ? 0.45 : 0.302), v - (D.tel ? 0.02 : 0.035));
      if (a <= 0) return;
      const vel = D.tel ? 14 : 15;
      g.globalAlpha = 0.92 * a * al;
      g.fillStyle = 'rgba(26,18,20,0.86)';
      g.beginPath();
      g.roundRect(x - 8, y - vel * 0.85, vel * 5.2, vel * 1.7, vel * 0.6);
      g.fill();
      g.fillStyle = rgb(VLNY[i]);
      g.fillRect(x, y - vel * 0.46, 3.4, vel * 0.92);
      g.globalAlpha = 1;
      D.napis(`${NM[i]} nm`, x + 10, y, vel, { a: a * al, stin: 0.2 });
    });
    if (f !== 'cary') vzorec(f, tf, t, now, pis, Q, al);
    pruh(f, tf, t, now, al, Q);
    g.restore();
  }
  /* vzorec, dosazené číslo a lístky 3 až 7 */
  function vzorec(f, tf, t, now, pis, Q, al) {
    const k = f === 'pravidlo' ? sat((tf - 0.3) / 1.6) : 1,
      [u0, v0] = D.tel ? [0.1, 0.62] : [0.505, 0.3],
      e = D.tel ? 1.42 : 1,
      r = D.tel ? 0.72 : 1; /* řádkování */
    const vel = 54 * e;
    const zl = u0 + (D.tel ? 0.215 : 0.243) * e,
      horni = v0 - 0.062 * r,
      dolni = v0 + 0.095 * r;
    /* druhá mocnina: číslice menší a výš, písmo vlastní horní index nemá */
    const na2 = (co, u, v, q) => {
      const w = pis(co, u, v, vel, { kolik: sat(q * 1.6) });
      return w + pis('2', u + w + 0.004, v - 0.042 * r * (D.tel ? 0.7 : 1), vel * 0.58, { kolik: sat(q * 2 - 1) });
    };
    pis('3645,6', u0, v0 + 0.012, vel, { kolik: sat(k * 2.2) });
    linka(
      g,
      Q,
      zl - 0.024 * e,
      v0 - 0.02 * r,
      zl - 0.0235 * e,
      v0 - 0.02 * r,
      4.6,
      al,
      sat(k * 2.2 - 0.6)
    ); /* tečka násobení */
    na2('m', zl + 0.062 * e, horni, sat(k * 2.2 - 0.9));
    linka(g, Q, zl - 0.006, v0 - 0.02 * r, zl + 0.205 * e, v0 - 0.024 * r, 1.7, al, sat(k * 2.2 - 0.7));
    na2('m', zl, dolni, sat(k * 2.2 - 1.1));
    linka(g, Q, zl + 0.098 * e, dolni - 0.024 * r, zl + 0.128 * e, dolni - 0.026 * r, 1.7, al, sat(k * 2.2 - 1.2));
    na2('2', zl + 0.148 * e, dolni, sat(k * 2.2 - 1.2));
    if (!st.m) st.listky = [];
    const lis = f === 'pravidlo' ? hl(sat((tf - 2.0) / 0.7)) : 1;
    if (st.m) {
      /* dosazení: 3645,6 · 9 / 5 = 6562,1 */
      const m2 = st.m * st.m,
        s = (now - st.tm) / 1000,
        v1 = v0 + (D.tel ? 0.135 : 0.285),
        w = pis(`${m2}/${m2 - 4}  =`, u0 + 0.0, v1, vel * 0.86, { kolik: sat(s / 0.6) });
      pis(cz(3645.6 * (m2 / (m2 - 4))), u0 + w + 0.025, v1, vel * 1.02, {
        kolik: sat((s - 0.6) / 0.5),
        barva: '#7a1712',
      });
    }
    st.listky = [];
    if (lis <= 0) return;
    const [lu, lv] = D.tel ? [0.14, 0.885] : [0.545, 0.815],
      krok = D.tel ? 0.18 : 0.094;
    for (let i = 0; i < 5; i++) {
      const [x, y] = Q(lu + i * krok, lv),
        [x2] = Q(lu + (i + 1) * krok, lv),
        q = Math.abs(x2 - x) * 0.41,
        vyb = st.m === 3 + i,
        zv = 1 + (vyb ? 0.08 : 0) + (f === 'hra' && !st.zkus.size ? 0.03 * Math.sin(t * 3 - i * 0.7) : 0);
      st.listky.push([x, y, Math.max(24, q * 1.15)]);
      g.save();
      g.globalAlpha = lis * al;
      g.translate(x, y);
      g.rotate((i - 2) * 0.012);
      g.scale(zv, zv);
      g.shadowColor = 'rgba(20,10,4,0.55)';
      g.shadowBlur = 9;
      g.shadowOffsetY = 3;
      g.fillStyle = vyb ? '#ffe3a0' : '#f3e6c8';
      g.beginPath();
      g.roundRect(-q, -q, 2 * q, 2 * q, 4);
      g.fill();
      g.shadowColor = 'transparent';
      g.strokeStyle = vyb ? '#b07a1c' : 'rgba(90,60,30,0.35)';
      g.lineWidth = vyb ? 2.2 : 1;
      g.stroke();
      g.fillStyle = INKOUST;
      g.font = `${q * 1.15}px "S200 Rukopis", cursive`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(String(3 + i), 0, q * 0.1);
      ohlas(g, String(3 + i), 0, q * 0.1);
      g.restore();
    }
    if (f === 'hra' && !st.zkus.size) {
      const [x, y] = D.tel ? Q(0.5, 1.045) : Q(lu + 2 * krok, lv + 0.135);
      D.popis('dosaď číslo m', x, y, D.tel ? 14 : 16, lis * al * (0.75 + 0.25 * Math.sin(t * 3)));
    }
  }
  /* pruh s čarami: rozsvítí se ty, ke kterým se došlo; vybraná svítí nejvíc a vede k ní světlá nitka od výsledku */
  function pruh(f, tf, t, now, al, Q) {
    const [p] = mista(D, 1),
      a = al * (f === 'cary' ? hl(sat((tf - 0.6) / 0.8)) : 1),
      CAS = [1.7, 3.6, 5.2, 6.7],
      s = (now - st.tm) / 1000;
    ram(g, p.x, p.y, p.w, p.h, a);
    if (D.tel) D.napis('čáry vodíku', p.x, p.y - 15, p.vel, { a: a * (st.m === 7 ? 1 - hl(sat(s / 0.5)) : 1) });
    else D.napis('čáry vodíku', p.x - 16, p.y + p.h / 2, p.vel, { a, zar: 'right' });
    stupnice(D, p.x, p.y + p.h + 6, p.w, a, 11);
    VLNY.forEach((l, i) => {
      const zna =
          i < 4
            ? f === 'cary'
              ? hl(sat((tf - CAS[i]) / 0.5))
              : 1
            : st.zkus.has(7) || f === 'pata'
              ? hl(sat((s - 1.0) / 0.6))
              : 0,
        vyb = st.m === i + 3 && f !== 'cary' ? hl(sat((s - 0.9) / 0.4)) : 0,
        zak = f === 'cary' ? 0.95 : st.m ? 0.42 : 0.75;
      if (zna <= 0 && vyb <= 0) return;
      cara(g, l, p.x, p.y, p.w, p.h, SILA[i], a * Math.max(zna * zak, vyb));
      if (vyb > 0) {
        const x = kde(l, p.x, p.w);
        g.globalAlpha = a * vyb * (0.8 + 0.2 * Math.sin(t * 3));
        g.strokeStyle = '#ffe2a6';
        g.lineWidth = 1.6;
        g.beginPath();
        g.roundRect(x - 12, p.y - 5, 24, p.h + 10, 6);
        g.stroke();
        g.globalAlpha = 1;
        D.napis(`${cz(balmer(i + 3), 0)} nm`, x, p.y - 16, p.vel, { a: a * vyb, zar: 'center', barva: '#ffe2a6' });
      }
    });
  }
}

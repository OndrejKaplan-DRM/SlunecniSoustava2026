// Soustava 200 – P02 Slunce o půlnoci (3.2): nástěnka se dvěma podezřelými (F-NEU-05). Vykreslená korková deska má prázdné
// fotografie a lístky (tools/ilustrace/nastenka.py), obsah do nich kreslí scéna: Slunce, jehož jádro slábne (Fowler 1972),
// zamrzlá Země (Dilke a Gough 1972), světlo na dlouhé cestě ven a neutrino, které cestou mění druh (Pontecorvo 1967).
import { dio, TITUL } from './dio.js';
import { obr } from './obrazky.js';
import { hotovySnimek } from './neu_okno.js';
import ILU from '../data/ilustrace.json';
import { hl, sat, mix, rng, TAU } from './bunka_kresba.js';

export const DRUHY = ['112,184,255', '120,228,140', '255,170,80']; /* elektronové, mionové, tauonové */
const POHLED = {
  1: [0.5, 0.47, 1],
  slunce: ['a', 1.72],
  led: ['a', 1.72],
  svetlo: ['a', 1.95],
  neutrina: ['b', 1.72],
  polovina: ['b', 1.72],
  kdo: [0.5, 0.47, 1],
};

export function createDeska(K) {
  const D = dio(K),
    J = ILU.p02_deska,
    stredF = (k) => [0, 1, 2, 3].reduce((a, i) => [a[0] + J[k + i][0] / 4, a[1] + J[k + i][1] / 4], [0, 0]);
  const pohled = (f) => {
    const p = POHLED[f] || POHLED[1];
    if (typeof p[0] === 'number') return D.tel ? [0.5, 0.5, 0.92] : p;
    const s = stredF(p[0]);
    return [s[0], s[1] + 0.055, p[1] * (D.tel ? 1.05 : 1)];
  };
  const st = { a: null, b: null, t0: 0 };
  let q = null;
  const bod = (p) => [q.x(p[0]), q.y(p[1])];
  /* kreslení do plochy vymezené rohy (levý horní, pravý horní, pravý dolní, levý dolní): 100 × 100 jednotek */
  function do_(k, fn, sirka = 100, vyska = 100) {
    const g = D.g,
      [A, B, , C] = [0, 1, 2, 3].map((i) => bod(J[k + i]));
    g.save();
    g.transform((B[0] - A[0]) / sirka, (B[1] - A[1]) / sirka, (C[0] - A[0]) / vyska, (C[1] - A[1]) / vyska, A[0], A[1]);
    g.beginPath();
    g.rect(0, 0, sirka, vyska);
    g.clip();
    fn(g, Math.hypot(B[0] - A[0], B[1] - A[1]) / sirka);
    g.restore();
  }
  const zare = (g, x, y, r, barva, a) => {
    if (a <= 0) return;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    for (let i = 0; i <= 6; i++) gr.addColorStop(i / 6, `rgba(${barva},${(a * Math.exp(-((i / 6) ** 2) * 4) * (1 - i / 6)).toFixed(3)})`);
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, 2 * r, 2 * r);
  };
  function nit(A, B, u, pruh) {
    if (u <= 0) return;
    const g = D.g,
      n = 26,
      P = [];
    for (let i = 0; i <= n * u; i++) {
      const k = i / n;
      P.push([mix(A[0], B[0], k), mix(A[1], B[1], k) + Math.sin(Math.PI * k) * pruh]);
    }
    if (P.length < 2) return;
    for (const [dx, dy, b, w] of [
      [3, 7, 'rgba(0,0,0,0.42)', 4.4],
      [0, 0, '#8e0f12', 3.4],
      [-0.6, -0.8, '#e0403c', 1.3],
    ]) {
      g.beginPath();
      P.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy)));
      g.strokeStyle = b;
      g.lineWidth = w * D.s * 1.25;
      g.lineCap = g.lineJoin = 'round';
      g.stroke();
    }
  }
  const pismo = (g, txt, x, y, vel, barva = '#2a2116', zar = 'center') => {
    g.font = `650 ${vel}px ${TITUL}`;
    g.fillStyle = barva;
    g.textAlign = zar;
    g.textBaseline = 'middle';
    g.fillText(txt, x, y);
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
  };
  /* Slunce: snímek SDO, výřez dovnitř, jádro s jasem j; svetlo = putující záblesky z jádra k povrchu */
  function slunce(g, t, rez, j, svetlo, viry) {
    g.fillStyle = '#050407';
    g.fillRect(0, 0, 100, 100);
    const im = obr('p02_slunce'),
      R = 39,
      v = R / 0.4004;
    if (im) g.drawImage(im, 50 - v / 2, 50 - v / 2, v, v);
    if (rez <= 0) return;
    /* výseč: do nitra */
    const u = 0.95 * rez;
    g.save();
    g.beginPath();
    g.moveTo(50, 50);
    g.arc(50, 50, R * 0.985, -Math.PI / 2 - 0.1 - u, -Math.PI / 2 - 0.1 + u);
    g.closePath();
    g.clip();
    const gr = g.createRadialGradient(50, 50, 0, 50, 50, R);
    gr.addColorStop(0, `rgb(${mix(150, 255, j) | 0},${mix(78, 244, j) | 0},${mix(30, 208, j) | 0})`);
    gr.addColorStop(0.24, `rgb(${mix(120, 255, j) | 0},${mix(48, 176, j) | 0},${mix(14, 74, j) | 0})`);
    gr.addColorStop(0.62, '#c8541a');
    gr.addColorStop(0.72, '#a83c12');
    gr.addColorStop(1, '#e28a2a');
    g.fillStyle = gr;
    g.fillRect(0, 0, 100, 100);
    if (viry > 0) {
      g.strokeStyle = `rgba(255,232,190,${0.75 * viry})`;
      g.lineWidth = 0.9;
      for (let k = 0; k < 3; k++) {
        g.beginPath();
        for (let i = 0; i <= 30; i++) {
          const a = i * 0.24 + t * 1.6 + k * 2.09,
            r = 1.5 + i * 0.27;
          g.lineTo(50 + Math.cos(a) * r, 50 + Math.sin(a) * r);
        }
        g.stroke();
      }
    }
    if (svetlo > 0) {
      const r = rng(6);
      for (let i = 0; i < 46; i++) {
        const f = -Math.PI / 2 - 0.1 + (r() - 0.5) * 1.7,
          k = (r() + t * 0.035) % 1,
          d = R * (0.12 + 0.86 * k),
          kl = 0.09 * Math.sin(t * (2 + r() * 3) + i);
        zare(g, 50 + Math.cos(f + kl) * d, 50 + Math.sin(f + kl) * d, 2.4, '255,244,206', svetlo * 0.9);
      }
    }
    g.restore();
    g.strokeStyle = 'rgba(255,214,150,0.5)';
    g.lineWidth = 0.35;
    g.beginPath();
    g.arc(50, 50, R * 0.24, 0, TAU);
    g.stroke();
  }
  function zeme(g, t, led) {
    g.fillStyle = '#03050b';
    g.fillRect(0, 0, 100, 100);
    const im = obr('p15_koule');
    if (im) g.drawImage(im, 10, 10, 80, (80 * im.height) / im.width);
    zare(g, 30, 34, 60, '200,226,255', 0.16 * led);
  }
  /* neutrino letí zleva doprava a mění barvu */
  function neutrino(g, t, zmena, trojice) {
    g.fillStyle = '#04060d';
    g.fillRect(0, 0, 100, 100);
    const r = rng(2);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = `rgba(255,255,255,${0.35 * r()})`;
      g.fillRect(r() * 100, r() * 100, 0.4, 0.4);
    }
    const im = obr('p02_slunce');
    if (im) g.drawImage(im, -34, 14, 72, 72);
    const vlna = (x) => 50 + Math.sin(x * 0.2) * 9;
    g.lineWidth = 0.8;
    for (let x = 30; x < 100; x += 1) {
      const k = zmena ? Math.floor(((x - 30) / 70) * 6) % 3 : 0;
      g.strokeStyle = `rgba(${DRUHY[k]},0.6)`;
      g.beginPath();
      g.moveTo(x, vlna(x));
      g.lineTo(x + 1.1, vlna(x + 1.1));
      g.stroke();
    }
    const x = 30 + ((t * 13) % 74),
      k = zmena ? Math.floor(((x - 30) / 70) * 6) % 3 : 0;
    zare(g, x, vlna(x), 13, DRUHY[k], 1);
    zare(g, x, vlna(x), 5, '255,255,255', 1);
    if (trojice > 0)
      DRUHY.forEach((b, i) => {
        zare(g, 26 + i * 24, 88, 6, b, trojice);
        zare(g, 26 + i * 24, 88, 2.4, '255,255,255', trojice);
      });
  }
  /* detektor vidí jen jeden druh: z proudu tří barev se rozsvítí jen modrá */
  function polovina(g, t, a) {
    g.fillStyle = '#04060d';
    g.fillRect(0, 0, 100, 100);
    const im = obr('p02_nadrz_t');
    if (im) g.drawImage(im, im.width * 0.25, 0, im.height, im.height, 38, 0, 100, 100);
    g.strokeStyle = 'rgba(255,214,140,0.7)';
    g.lineWidth = 0.6;
    g.strokeRect(38.3, -1, 80, 102);
    const r = rng(14);
    for (let i = 0; i < 30; i++) {
      const y = 8 + r() * 84,
        k = i % 2 ? 0 : 1 + ((i / 2) % 2 | 0),
        x = ((r() + t * 0.16) % 1) * 120 - 6,
        v = x > 60 && k === 0;
      zare(g, x, y, v ? 11 * a + 3 : 3.2, DRUHY[k], v ? 1 : 0.85);
      if (v) zare(g, x, y, 4, '255,255,255', a);
    }
  }
  return {
    faze(f, rychle) {
      const c = pohled(f);
      st.a = st.b && !rychle ? st.nyni || st.b : c;
      st.b = c;
      st.t0 = performance.now() - (rychle ? 9999 : 0);
    },
    draw(t, f, tf) {
      const u = hl(sat((performance.now() - st.t0) / 1500)),
        c = (st.nyni = [0, 1, 2].map((i) => mix(st.a[i], st.b[i], u))),
        im = obr('p02_deska'),
        g = D.g,
        M = (D.tel ? D.H * 0.62 * 1.61 : Math.max(D.W * 1.05, D.H * 1.05 * 1.61)) * c[2],
        H = M / 1.6129;
      let x0 = D.W / 2 - c[0] * M + D.px(0.2),
        y0 = D.H / 2 - c[1] * H + D.py(0.2);
      if (!D.tel) ((x0 = Math.min(0, Math.max(D.W - M, x0))), (y0 = Math.min(0, Math.max(D.H - H, y0))));
      q = { x: (v) => x0 + v * M, y: (v) => y0 + v * H, m: M };
      g.fillStyle = '#0a0603';
      g.fillRect(0, 0, D.W, D.H);
      if (!im) return;
      g.drawImage(im, x0, y0, M, H);
      /* obsah fotografií */
      const vS = f === 'slunce',
        sv = f === 'svetlo',
        jas = vS ? mix(1, 0.12, hl(sat((tf - 7.4) / 3))) : sv || f === 'led' ? 0.12 : 1;
      do_('a', (x) => {
        if (f === 'led') {
          const k = hl(sat((tf - 5.6) / 1));
          if (k < 1) slunce(x, t, 1, 0.12 + 0.8 * Math.max(0, Math.sin(tf * 1.7)) ** 2, 0, 1);
          if (k > 0) ((x.globalAlpha = k), zeme(x, t, 1), (x.globalAlpha = 1));
        } else slunce(x, t, vS ? hl(sat((tf - 5.4) / 1)) : sv ? 1 : 0, jas, sv ? hl(sat((tf - 1.8) / 1)) : 0, vS ? hl(sat((tf - 6.2) / 0.6)) * (1 - sat((tf - 10.5) / 1)) : 0);
      });
      do_('b', (x) => {
        if (f === 'polovina') polovina(x, t, 1);
        else neutrino(x, t, f === 'neutrina' ? tf > 5.6 : f === 'kdo', f === 'neutrina' ? hl(sat((tf - 6.2) / 0.8)) : f === 'kdo' ? 1 : 0);
      });
      do_('c', (x) => x.drawImage(hotovySnimek(), 0, 0, 100, 100));
      /* popisky pod fotkami a na lístcích */
      const list = (k, txt, w, h, vel, a, txt2) =>
        a > 0 &&
        do_(
          k,
          (x) => {
            x.globalAlpha = a;
            pismo(x, txt, w / 2, h * (txt2 ? 0.44 : 0.6), vel);
            if (txt2) pismo(x, txt2, w / 2, h * 0.76, vel * 0.72, '#5a4a30');
          },
          w,
          h
        );
      const [at, bt] = [bod(J.at), bod(J.bt)],
        vp = M * 0.0165;
      for (const [p, txt, rot] of [
        [at, f === 'led' && tf > 6 ? 'doba ledová' : 'Slunce', -0.055],
        [bt, f === 'polovina' ? 'co vidí detektor' : 'neutrino', 0.05],
      ]) {
        g.save();
        g.translate(p[0], p[1]);
        g.rotate(rot);
        pismo(g, txt, 0, 0, vp);
        g.restore();
      }
      const po = (ff) => Object.keys(POHLED).indexOf(f) > Object.keys(POHLED).indexOf(ff);
      list('la', 'William Fowler', 74, 19, 7.6, vS ? hl(sat((tf - 0.7) / 0.6)) : po('slunce') ? 1 : 0, '1972');
      list('lb', 'Bruno Pontecorvo', 74, 19, 7.4, f === 'neutrina' ? hl(sat((tf - 3.2) / 0.6)) : po('neutrina') ? 1 : 0, '1967');
      list('lc', 'Kdo za to může?', 52, 27, 5.6, f === '1' ? hl(sat((tf - 0.3) / 0.6)) : 1);
      /* červená nit mezi špendlíky */
      const s = (k) => bod(J[k]),
        n1 = f === '1' ? hl(sat((tf - 1.9) / 0.9)) : 1,
        n2 = f === '1' ? hl(sat((tf - 3.2) / 0.9)) : 1;
      nit(s('cs'), s('as'), n1, M * 0.012);
      nit(s('cs'), s('bs'), n2, M * 0.012);
      for (const k of ['cs', 'as', 'bs']) {
        const [x, y] = s(k),
          r = M * 0.0046;
        D.K.kruh(x, y, r, '#c4161a');
        D.svit(x - r * 0.35, y - r * 0.4, r * 0.9, '255,210,200', 0.9);
      }
      if (f === '1' || f === 'kdo') {
        const a = f === 'kdo' ? hl(sat((tf - 0.2) / 0.5)) : 0;
        for (const k of ['a', 'b']) {
          const [x, y] = bod(stredF(k));
          D.titul('?', x, y, M * 0.1, { zar: 'center', a, barva: '#fff3d6' });
        }
      }
      /* doplňky k jednotlivým větám */
      const v = D.tel ? 14 : 18,
        S = bod(stredF('a')),
        r = M * 0.055;
      if (vS) {
        D.stitek('jádro hřeje méně', S[0], S[1], S[0] + (D.tel ? 40 : r * 3.6), S[1] - r * 0.9, sat((tf - 8.8) / 0.6), v);
      }
      if (f === 'led') {
        const a = hl(sat((tf - 0.8) / 0.6)) * (1 - sat((tf - 5.4) / 0.5));
        D.popis('jádro se prý promíchá každých pár set milionů let', D.W / 2, D.B + 4, D.tel ? 12.5 : 16.5, a);
        D.popis('a na Zemi se pokaždé ochladí', D.W / 2, D.B + 4, D.tel ? 12.5 : 16.5, hl(sat((tf - 6.6) / 0.6)));
      }
      if (sv) {
        D.stitek('jádro už slábne', S[0], S[1], S[0] - (D.tel ? 20 : r * 3.4), S[1] + r * 1.7, sat((tf - 2.6) / 0.6), v);
        D.stitek('povrch svítí pořád stejně', S[0] + r * 1.1, S[1] - r * 1.35, S[0] + (D.tel ? 20 : r * 3.5), S[1] - r * 1.9, sat((tf - 4.2) / 0.6), v);
      }
      if (f === 'neutrina') D.popis('neutrino se cestou mění na jiný druh', D.W / 2, D.B + 4, D.tel ? 13 : 17, hl(sat((tf - 7) / 0.7)));
      if (f === 'polovina') D.popis('detektor zachytí jen modrý druh', D.W / 2, D.B + 4, D.tel ? 13 : 17, hl(sat((tf - 0.9) / 0.7)));
      D.vineta(0.55);
    },
    stitek: () => 'ilustrace',
  };
}

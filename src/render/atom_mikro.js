// Soustava 200 – P16 Kulička na Václaváku: dolů po řádech od kůže k atomu (F-SER-03 obrazem, F-ATO-01, 3.2). Buňky a DNA jsou
// vykreslené předem (tools/ilustrace/mikro.py): buňky vlastní tvar, DNA ze souřadnic atomů ve struktuře 1BNA (Drew a kol. 1981,
// RCSB PDB), koule atomů mají van der Waalsovy poloměry. Atom vodíku kreslí aplikace jako oblak hustoty pravděpodobnosti stavu
// 1s (ρ ∝ e^(−2r/a₀), průměr 2a₀ = 0,106 nm, CODATA 2018) – žádné dráhy. Fáze „jadro“: atom zlata z fólie, jádro uprostřed
// a stopy částic alfa; dráhy jsou hyperboly odpudivé coulombovské síly (výpočet krok za krokem), poměr velikostí je zvětšený
// (skutečné jádro by bylo menší než bod obrazovky – řekne to popisek).
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';
import { obr, prednacti, kryj } from './obrazky.js';

const UROVNE = ['bunka', 'molekula', 'atom'];
const level = (f) => (f === 'obal' || f === 'jadro' ? 'atom' : UROVNE.includes(f) ? f : 'bunka');

/* jedna stopa částice alfa kolem bodového jádra: b = záměrná vzdálenost, d = nejmenší vzdálenost při čelním nárazu */
function stopa(b, d, x0, x1) {
  const o = [];
  let x = x0,
    y = b,
    vx = 1,
    vy = 0;
  const k = d / 2; /* zrychlení k/r² při jednotkové rychlosti: d = 2k */
  for (let i = 0; i < 6000 && x < x1 && x > x0 - 0.01 && Math.abs(y) < 1.6; i++) {
    const r2 = x * x + y * y,
      r = Math.sqrt(r2),
      dt = Math.max(0.0004, Math.min(0.01, r * 0.04)),
      a = k / r2;
    vx += ((a * x) / r) * dt;
    vy += ((a * y) / r) * dt;
    x += vx * dt;
    y += vy * dt;
    if (i % 2 === 0) o.push([x, y]);
  }
  return o;
}

/* místa nálezu elektronu ve stavu 1s: vzdálenost má rozdělení gama(3) s měřítkem a₀/2; jednotka = a₀ */
const OBLAK = (() => {
  const r = rng(1913),
    o = [];
  while (o.length < 4200) {
    const d = -0.5 * Math.log(Math.max(1e-9, r() * r() * r())),
      c = 2 * r() - 1,
      f = r() * TAU,
      q = Math.sqrt(1 - c * c);
    if (d < 4.2) o.push([d * q * Math.cos(f), d * c, d * q * Math.sin(f), r(), r()]);
  }
  return o;
})();
/* obrázek, kam v něm míří další přiblížení (0–1), popisek, měřítko a jeho délka v podílu šířky obrázku */
const OBRAZ = {
  bunka: { im: 'p16_bunky', fx: 0.535, fy: 0.68, t: 'živé buňky kůže', m: '10 µm', d: 0.143 },
  molekula: { im: 'p16_dna', fx: 0.5, fy: 0.46, t: 'DNA mezi molekulami vody', m: '2 nm', d: 0.23 },
};

export function createRady(K) {
  const g = K.g;
  const st = { cil: 'bunka', pred: '', tz: -10, tz0: 0, tracks: null, f: '', tf0: 0 };
  prednacti('p16_bunky', 'p16_dna');
  const jev = () => ({ y: K.H * 0.09, h: K.H * 0.82 });
  const geo = () => {
    const T = K.H * 0.09 + 16,
      B = K.H * 0.91 - 104,
      prav = K.W > 700 ? 190 : 120,
      cx = (K.W - prav) / 2 + 10,
      cy = (T + B) / 2 + 8;
    return { T, B, cx, cy, R: Math.min((K.W - prav) * 0.42, (B - T) * 0.47) };
  };
  /* vykreslený obraz přes celé plátno; pomalu se posouvá, při přechodu se přibližuje k cílovému bodu */
  function obraz(lv, a, zv, t) {
    const o = OBRAZ[lv],
      im = obr(o.im),
      { y, h } = jev();
    if (!im || a <= 0) return;
    const p = hl(sat(t / 16));
    g.globalAlpha = a;
    const P = kryj(g, im, 0, y, K.W, h, mix(0.5, o.fx, sat((zv - 1) * 1.4)) + 0.03 * (1 - p), mix(0.5, o.fy, sat((zv - 1) * 1.4)), zv * (1.02 + 0.10 * p));
    g.globalAlpha = 1;
    return P;
  }
  function atom(a, zv, t, now) {
    if (a <= 0) return;
    const { cx, cy, R } = geo(),
      jadro = st.f === 'jadro',
      A = (R / 1.75) * zv /* a₀ v bodech */,
      ot = now / 14000,
      co = Math.cos(ot),
      si = Math.sin(ot),
      ti = now / 1000,
      zl = jadro ? 0.62 : 1;
    g.save();
    const { y, h } = jev();
    g.beginPath();
    g.rect(0, y, K.W, h);
    g.clip();
    g.globalCompositeOperation = 'lighter';
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, A * 3.2);
    for (let i = 0; i <= 12; i++) {
      const u = i / 12;
      gr.addColorStop(u, `rgba(${jadro ? '214, 160, 74' : '78, 126, 255'}, ${(0.62 * Math.exp(-2 * u * 3.2 * 0.62) * (1 - u)).toFixed(4)})`);
    }
    g.globalAlpha = a * zl;
    g.fillStyle = gr;
    g.fillRect(cx - A * 3.2, cy - A * 3.2, A * 6.4, A * 6.4);
    const v = Math.max(1.1, R / 210);
    for (let i = 0; i < OBLAK.length; i++) {
      const [x, yy, z, p, q] = OBLAK[i],
        X = x * co + z * si,
        Z = z * co - x * si,
        u = (ti * (0.08 + 0.05 * q) + p) % 1,
        j = (u < 0.05 ? u / 0.05 : Math.pow(1 - (u - 0.05) / 0.95, 1.4)) * (0.72 + 0.28 * Z);
      if (j < 0.06) continue;
      g.globalAlpha = Math.min(1, a * zl * j * 0.85);
      g.fillStyle = jadro ? (i % 6 ? '#e8b665' : '#fff0c9') : i % 7 ? '#8db2ff' : '#e6eeff';
      const s = v * (1 + 0.35 * Z);
      g.fillRect(cx + X * A, cy + yy * A * 0.98, s, s);
    }
    g.restore();
    if (jadro) stopy(cx, cy, R, a, now);
  }
  function stopy(cx, cy, R, a, now) {
    const tf = (now - st.tf0) / 1000,
      d = 0.05;
    if (!st.tracks)
      st.tracks = [-0.78, -0.52, -0.31, 0.0035, 0.016, -0.12, 0.27, 0.49, 0.74].map((b, i) => ({
        ostra: Math.abs(b) < 0.06,
        p: Math.abs(b) < 0.06 ? stopa(b, d, -2.2, 2.2) : Array.from({ length: 80 }, (_, k) => [mix(-2.2, 2.2, k / 79), b]),
        t0: 0.4 + i * 0.55,
      }));
    const { y, h } = jev();
    g.save();
    g.beginPath();
    g.rect(0, y, K.W, h);
    g.clip();
    g.globalAlpha = a;
    K.zar(cx, cy, 26, 'rgba(255, 176, 96, 0.95)');
    K.kruh(cx, cy, 2.8, '#fff1cf');
    g.globalCompositeOperation = 'lighter';
    g.lineCap = 'round';
    for (const s of st.tracks) {
      const u = sat((tf - s.t0) / 1.3);
      if (u <= 0) continue;
      const m = Math.max(2, Math.floor(s.p.length * u));
      const cesta = () => {
        g.beginPath();
        for (let i = 0; i < m; i++) {
          const X = cx + s.p[i][0] * R,
            Y = cy + s.p[i][1] * R;
          i ? g.lineTo(X, Y) : g.moveTo(X, Y);
        }
        g.stroke();
      };
      /* stopa: široká slabá záře a tenké jádro; odražené částice svítí víc */
      for (const [w, c] of s.ostra
        ? [
            [9, 'rgba(255, 170, 70, 0.16)'],
            [3, 'rgba(255, 206, 120, 0.7)'],
            [1.2, 'rgba(255, 246, 220, 1)'],
          ]
        : [
            [6, 'rgba(150, 200, 255, 0.07)'],
            [1.3, 'rgba(186, 214, 255, 0.55)'],
          ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        cesta();
      }
      if (u < 1) {
        const [hx, hy] = s.p[m - 1];
        K.zar(cx + hx * R, cy + hy * R, 15, s.ostra ? 'rgba(255, 220, 150, 1)' : 'rgba(190, 216, 255, 0.95)');
      }
    }
    g.restore();
  }
  function meritko(x, y, L, t, a) {
    g.globalAlpha = a;
    g.strokeStyle = 'rgba(255, 246, 226, 0.92)';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(x - L / 2, y - 5);
    g.lineTo(x - L / 2, y + 5);
    g.moveTo(x - L / 2, y);
    g.lineTo(x + L / 2, y);
    g.moveTo(x + L / 2, y - 5);
    g.lineTo(x + L / 2, y + 5);
    g.stroke();
    g.globalAlpha = 1;
    if (a > 0.5) K.textPill(t, x, y - 18, 14, '#fff3d8', 'center', 700);
  }
  function popisek(f, a, P) {
    const { cx, cy, B, R } = geo();
    if (a <= 0.02) return;
    if (f === 'jadro') {
      K.textPill('atom zlata z fólie a stopy částic alfa', cx, B - 2, 15, '#fff0d0', 'center', 600);
      K.textPill('jádro by ve skutečnosti bylo menší než jeden bod obrazovky', cx, B + 25, 13, '#ffe2b0', 'center', 500);
      return;
    }
    const o = OBRAZ[level(f)];
    if (o) {
      if (P) meritko(cx, B + 24, o.d * P.m, o.m, a);
      if (a > 0.5) K.textPill(o.t, cx, B - 18, 15.5, '#fff8e8', 'center', 600);
      return;
    }
    meritko(cx, B + 24, ((R / 1.75) * 2 * 0.1) / 0.10584, '0,1 nm', a);
    if (a > 0.5) K.textPill('atom vodíku', cx, B - 18, 15.5, '#fff8e8', 'center', 600);
    if (f === 'obal') K.stitek('elektronový obal', cx + R * 0.5, cy - R * 0.44, cx + R * 0.86, cy - R * 0.8, a, 16);
  }
  const uroven = (lv, a, zv, t, now) => (lv === 'atom' ? atom(a, zv, t, now) : obraz(lv, a, zv, t));
  return {
    faze(f, rychle) {
      const lv = level(f),
        now = performance.now();
      if (lv !== st.cil) {
        st.pred = rychle ? '' : st.cil;
        st.tz0 = st.tz;
        st.cil = lv;
        st.tz = rychle ? now - 20000 : now;
      }
      if (f === 'jadro') st.tracks = null;
      st.f = f;
      st.tf0 = rychle ? now - 20000 : now;
    },
    stav: () => ({ uroven: st.cil, faze: st.f }),
    draw(t, f) {
      const now = performance.now(),
        z = (now - st.tz) / 1000,
        u = sat(z / 1.9);
      g.fillStyle = '#03060e';
      g.fillRect(0, 0, K.W, K.H);
      let P;
      if (st.pred && u < 1) {
        /* přiblížení: stará úroveň letí proti divákovi, nová vyroste z jejího středu */
        const e = hl(u);
        uroven(st.pred, 1 - sat((e - 0.35) * 2), 1 + e * e * 9, (now - st.tz0) / 1000, now);
        P = uroven(st.cil, sat((e - 0.4) / 0.6), st.cil === 'atom' ? mix(0.12, 1, e) : mix(1.7, 1, e), 0, now);
      } else {
        st.pred = '';
        P = uroven(st.cil, 1, 1, z - 1.9, now);
      }
      popisek(f, st.pred ? sat((u - 0.75) / 0.25) : 1, P);
    },
  };
}

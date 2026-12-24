// Soustava 200 – P14 Slza (3.2): pec prvních dvaceti minut vesmíru (F-VES-01). Teplotu počítá podle stáří vesmíru:
// T = √(0,74 / t) MeV do 4 s a √(1,32 / t) MeV potom (záření s neutriny; 1 MeV = 1,16 · 10¹⁰ K). V pozadí létá 84 protonů
// a 12 neutronů (poměr 7 : 1 při vzniku deuteria), z nich vyjde 6 heliových jader a 72 protonů: čtvrtina hmotnosti v heliu
// jako ve skutečnosti. Barvy žáru jsou ilustrace, skvrny v něm jsou ze skutečné mapy reliktního záření. Jádra: slza.py jadra.
import { dio } from './dio.js';
import { obr } from './obrazky.js';
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';
import { nahore } from './cesta_spol.js';

const FAZE = ['1', 'rozpinani', 'castice', 'rozbiti', 'deuterium', 'helium', 'konec', 'vysledek'],
  CAS = [1, 2, 8, 60, 180, 300, 1200, 1200]; /* s od Velkého třesku, k nimž fáze míří */
export const teplotaPece = (t) => Math.sqrt((t < 4 ? 0.74 : 1.32) / t) * 1.1605e10; /* K */
const teplotaText = (T) => {
    if (T < 0.95e9) return `${Math.round(T / 1e7) * 10} milionů °C`;
    if (T < 1.95e9) {
      const x = (T / 1e9).toFixed(1).replace('.', ',');
      return x === '1,0' ? '1 miliarda °C' : `${x} miliardy °C`;
    }
    const n = Math.round(T / 1e9);
    return `${n} ${n < 5 ? 'miliardy' : 'miliard'} °C`;
  },
  tvar = (n, a, b, c) => `${n} ${n === 1 ? a : n < 5 ? b : c}`,
  casText = (t) =>
    t < 60
      ? tvar(Math.round(t), 'vteřina', 'vteřiny', 'vteřin')
      : tvar(Math.round(t / 60), 'minuta', 'minuty', 'minut');
const P = 0,
  N = 1,
  NAZVY = {
    1: ['1. ledna, první vteřina', 'Pec'],
    rozpinani: ['1. ledna, první vteřina', 'Rozpíná se celý prostor'],
    castice: ['1. ledna, první vteřiny', 'Protony a neutrony'],
    rozbiti: ['první minuta', 'Světlo dvojice rozbíjí'],
    deuterium: ['třetí minuta', 'Deuterium vydrží'],
    helium: ['čtvrtá minuta', 'Skoro vše se spojí na helium'],
    konec: ['dvacátá minuta', 'Pec vychladla'],
    vysledek: ['po dvaceti minutách', 'Co pec uvařila'],
  };

export function createPec(K) {
  const D = dio(K),
    r = rng(7),
    CAST = Array.from({ length: 96 }, (_, i) => ({
      n: i % 8 === 3 ? N : P,
      x: r() * 1.2 - 0.1,
      y: r() * 1.2 - 0.1,
      d: 0.75 + r() * 1.5,
      f: r() * TAU,
      vx: (r() - 0.5) * 2,
      vy: (r() - 0.5) * 2,
      dr: (r() * 3) | 0,
    })).sort((a, b) => b.d - a.d),
    st = { t: 1, t0: 1, tc: 1, fi: 0, draha: 0 };
  let posl = 0;
  /* neutrony najdou proton: pořadí dvojic a heliových čtveřic v poli CAST */
  const NEU = CAST.map((c, i) => i).filter((i) => CAST[i].n === N),
    PRO = CAST.map((c, i) => i).filter((i) => CAST[i].n === P);

  /* obrázek jádra z listu 5 × 3 */
  function jadro(b, x, y, v, a = 1, rot = 0) {
    const im = obr('p14_jadra'),
      g = D.g;
    if (!im || a <= 0) return;
    const c = im.width / 5;
    if (v > 90) D.svit(x, y + v * 0.03, v * 0.62, '70,14,0', 0.5 * a, 'source-over');
    g.save();
    g.translate(x, y);
    if (rot) g.rotate(rot);
    g.globalAlpha = a;
    g.drawImage(im, (b % 5) * c, ((b / 5) | 0) * c, c, c, -v / 2, -v / 2, v, v);
    g.restore();
    g.globalAlpha = 1;
  }
  /* žár: dvě vrstvy skvrn, které se převalují; u = 0 bílý žár, 1 temně rudý */
  function zar(t, T, tlum) {
    const g = D.g,
      { W, H } = D,
      im = obr('p14_zar'),
      lt = sat((Math.log10(T) - 8.55) / 1.45); /* 1 = 10 miliard, 0 = 350 milionů */
    g.fillStyle = '#d8701c';
    g.fillRect(0, 0, W, H);
    if (im) {
      const m = Math.max(W / im.width, H / im.height),
        kr = (z, dx, dy, a, op) => {
          const w = im.width * m * z,
            h = im.height * m * z;
          g.globalAlpha = a;
          g.globalCompositeOperation = op;
          g.drawImage(im, (W - w) / 2 + dx, (H - h) / 2 + dy, w, h);
        };
      kr(1.5, Math.sin(t * 0.11) * W * 0.12 + D.px(0.1), Math.cos(t * 0.09) * H * 0.1, 1, 'source-over');
      kr(2.4, Math.cos(t * 0.13 + 1) * W * 0.3 + D.px(0.3), Math.sin(t * 0.1 + 2) * H * 0.3, 0.7, 'soft-light');
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
    }
    /* chladnutí: násobit čím dál rudší a tmavší barvou */
    const c = [mix(150, 255, lt), mix(44, 238, lt ** 1.1), mix(16, 205, lt ** 1.5)].map((q) => Math.round(q * tlum));
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = `rgb(${c})`;
    g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    D.svit(W / 2, H * 0.52, Math.max(W, H) * 0.66, '255,246,232', 0.62 * lt * tlum);
    return lt;
  }
  /* pozadí z částic: poloha se odvíjí podle ušlé dráhy, takže chladnoucí pec plynule zpomaluje */
  function castice(t, fi, tf, a) {
    const sk = Math.min(D.W, D.H) * 0.1,
      nD = fi > 4 ? 12 : fi === 4 ? Math.floor(12 * hl(sat((tf - 1) / 4))) : 0,
      nHe = fi > 5 ? 6 : fi === 5 ? Math.floor(6 * hl(sat((tf - 0.6) / 3.4))) : 0,
      role = new Map();
    for (let k = 0; k < nD; k++) {
      role.set(NEU[k], 2 + (k % 3));
      role.set(PRO[k], -1);
    }
    for (let k = 0; k < nHe; k++) {
      role.set(NEU[2 * k], 5 + (k % 5));
      role.set(NEU[2 * k + 1], -1);
    }
    CAST.forEach((c, i) => {
      const b = role.has(i) ? role.get(i) : c.n;
      if (b < 0) return;
      const w = 1.25,
        x = ((((c.x + (c.vx * st.draha) / c.d + 0.012 * Math.sin(t * 2.3 + c.f)) % w) + w) % w) - 0.125,
        y = ((((c.y + (c.vy * st.draha) / c.d + 0.012 * Math.cos(t * 2.1 + c.f)) % w) + w) % w) - 0.125,
        v = (sk / c.d) * (b > 4 ? 1.12 : 1);
      jadro(b, x * D.W + D.px(0.5 / c.d), y * D.H, v, a * mix(1, 0.5, sat((c.d - 1) / 1.2)), c.f + t * 0.2 * c.vx);
    });
  }
  /* zlatá vlnka světla: míří do bodu [x, y] ze směru uh; u = 0 daleko, 1 v cíli */
  function foton(x, y, uh, u, L, a = 1, barva = '255,232,130') {
    const g = D.g,
      d = (1 - u) * L * 3.2,
      cx = x - Math.cos(uh) * d,
      cy = y - Math.sin(uh) * d;
    g.save();
    g.translate(cx, cy);
    g.rotate(uh);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    for (const [w, q] of [
      [9, 0.22],
      [3.4, 0.95],
    ]) {
      g.strokeStyle = `rgba(${barva},${q * a})`;
      g.lineWidth = w;
      g.beginPath();
      for (let i = 0; i <= 48; i++) {
        const s = i / 48,
          px = -L * (1 - s),
          py = Math.sin(s * TAU * 4.5 - u * 9) * L * 0.13 * Math.sin(Math.PI * s);
        i ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.stroke();
    }
    g.restore();
  }
  /* záblesk */
  const blesk = (x, y, v, u) => {
    if (u <= 0 || u >= 1) return;
    D.svit(x, y, v * mix(0.5, 2.3, u), '255,246,214', 1.0 * (1 - u) ** 1.4);
    D.g.strokeStyle = `rgba(255,248,224,${0.7 * (1 - u) ** 2})`;
    D.g.lineWidth = 2.2;
    D.g.beginPath();
    D.g.arc(x, y, v * mix(0.3, 1.05, hl(u)), 0, TAU);
    D.g.stroke();
  };
  /* místa velkých dějů */
  const mista = () =>
    D.tel
      ? [
          [0.5, 0.5],
          [0.29, 0.78],
          [0.73, 0.74],
        ]
      : [
          [0.3, 0.6],
          [0.54, 0.46],
          [0.76, 0.66],
        ];
  const bod = ([u, v]) => [u * D.W, mix(D.T, D.B, v)];
  /* proton a neutron se potkají (0–1,1 s), drží (do 1,9), přiletí světlo a rozbije je */
  function rozbiti(t, tf) {
    const v = Math.min(D.W, D.H) * (D.tel ? 0.3 : 0.2);
    mista().forEach((m, i) => {
      const [x, y] = bod(m),
        T = 3.6,
        q = tf - 0.2 - i * 0.9;
      if (q < 0) return;
      const c = q % T,
        uh = [0.55, 2.4, -2.2][i] + Math.floor(q / T) * 1.3,
        e = c < 1.1 ? 1 - hl(c / 1.1) : c < 2 ? 0 : hl(sat((c - 2) / 1.4)),
        d = v * (0.21 + 1.25 * e),
        os = 0.3 * i + (c > 2 ? (c - 2) * 0.5 : 0),
        a = sat(c / 0.4) * (1 - sat((c - 2.9) / 0.6)),
        ux = Math.cos(os),
        uy = Math.sin(os);
      if (c > 0.9 && c < 2) D.svit(x, y, v * 0.8, '120,200,255', 0.55 * sat((c - 0.9) / 0.4) * sat((2 - c) / 0.2));
      jadro(P, x - ux * d, y - uy * d, v, a, t * 0.4);
      jadro(N, x + ux * d, y + uy * d, v, a, -t * 0.4);
      if (c > 1.2 && c < 2) foton(x, y, uh, hl((c - 1.2) / 0.8), v * 0.95);
      blesk(x, y, v, (c - 2) / 0.8);
    });
  }
  /* deuterium: dvojice vydrží, slabší světlo se jen odrazí */
  function deuterium(t, tf) {
    const v = Math.min(D.W, D.H) * (D.tel ? 0.34 : 0.24);
    mista().forEach((m, i) => {
      const [x, y] = bod(m),
        q = tf - 0.3 - i * 0.8;
      if (q < 0) return;
      const u = hl(sat(q / 1.4)),
        a = sat(q / 0.4),
        d = v * (0.21 + 1.3 * (1 - u)),
        os = 0.35 * i - 0.2,
        ux = Math.cos(os),
        uy = Math.sin(os),
        drzi = sat((q - 1.4) / 0.5);
      D.svit(x, y, v * (0.95 + 0.06 * Math.sin(t * 2.4 + i)), '96,186,255', 0.85 * drzi);
      jadro(P, x - ux * d, y - uy * d, v, a);
      jadro(N, x + ux * d, y + uy * d, v, a);
      blesk(x, y, v * 0.8, (q - 1.35) / 0.7);
      const f = (q - 2.6) % 3.2;
      if (q > 2.6 && f < 1.7) {
        /* měkčí světlo přiletí a odletí, jádro drží */
        const uh = [0.6, 2.5, -2.3][i];
        if (f < 0.8) foton(x, y, uh, hl(f / 0.8) * 0.88, v * 0.8, 0.75, '255,176,110');
        else
          foton(
            x,
            y,
            uh + 2.1,
            1 - hl((f - 0.8) / 0.9) * 0.9 + 0.12,
            v * 0.8,
            0.75 * (1 - sat((f - 1.2) / 0.5)),
            '255,176,110'
          );
      }
      if (i === (D.tel ? 0 : 1)) {
        const s = D.tel ? 15 : 18;
        D.stitek('proton', x - ux * d, y - uy * d - v * 0.1, x - v * 0.62, y - v * 0.62, sat((q - 2.2) / 0.6), s);
        D.stitek('neutron', x + ux * d, y + uy * d - v * 0.1, x + v * 0.52, y - v * 0.62, sat((q - 2.6) / 0.6), s);
      }
    });
  }
  /* dvě deuteria se spojí na helium */
  function helium(t, tf) {
    const v = Math.min(D.W, D.H) * (D.tel ? 0.34 : 0.25);
    mista().forEach((m, i) => {
      const [x, y] = bod(m),
        q = tf - 0.1 - i * 0.7;
      const u = hl(sat((q - 0.3) / 1.3)),
        os = 0.5 + i * 0.9,
        d = v * 0.95 * (1 - u),
        hot = sat((q - 1.55) / 0.35);
      if (hot < 1) {
        D.svit(x - Math.cos(os) * d, y - Math.sin(os) * d, v * 0.7, '96,186,255', 0.6 * (1 - hot));
        D.svit(x + Math.cos(os) * d, y + Math.sin(os) * d, v * 0.7, '96,186,255', 0.6 * (1 - hot));
        jadro(2, x - Math.cos(os) * d, y - Math.sin(os) * d, v, 1 - hot, os);
        jadro(3, x + Math.cos(os) * d, y + Math.sin(os) * d, v, 1 - hot, -os);
      }
      if (hot > 0) {
        D.svit(x, y, v * (1 + 0.05 * Math.sin(t * 2 + i)), '255,214,120', 0.85 * hot);
        jadro(5 + i, x, y, v * 1.18, hot, 0.2 * Math.sin(t * 0.7 + i));
      }
      blesk(x, y, v * 1.1, (q - 1.5) / 0.9);
      if (i === (D.tel ? 0 : 1))
        D.stitek('helium', x + v * 0.1, y - v * 0.16, x + v * 0.62, y - v * 0.6, sat((q - 2.5) / 0.6), D.tel ? 16 : 20);
    });
  }
  /* prostor se natahuje: natočená prostorová mříž světel, všechny vzdálenosti rostou stejně */
  function rozpinani(t, tf, a) {
    const g = D.g,
      m = mix(0.5, 1.5, hl(sat(tf / 6.4))),
      ua = -0.5 + t * 0.035,
      ub = 0.42,
      [ca, sa, cb, sb] = [Math.cos(ua), Math.sin(ua), Math.cos(ub), Math.sin(ub)],
      F = Math.min(D.W, D.H * 1.35) * 1.1,
      cx = D.W / 2 + D.px(0.4),
      cy = (D.T + D.B) / 2 + D.H * 0.03 + D.py(0.4),
      n = D.tel ? 2 : 3,
      B = (i, j, k) => {
        const x = i * m,
          y = j * m,
          z = k * m,
          x1 = x * ca + z * sa,
          z1 = z * ca - x * sa,
          y1 = y * cb - z1 * sb,
          z2 = z1 * cb + y * sb + 7.2;
        return z2 < 1.2 ? null : [cx + (x1 / z2) * F, cy + (y1 / z2) * F, z2];
      },
      cara = (p, q, s, b, w) => {
        if (!p || !q) return;
        g.strokeStyle = `rgba(${b},${s})`;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(p[0], p[1]);
        g.lineTo(q[0], q[1]);
        g.stroke();
      },
      U = [];
    for (let i = -n; i <= n; i++)
      for (let j = -2; j <= 2; j++)
        for (let k = -n; k <= n; k++) {
          const p = B(i, j, k);
          if (!p) continue;
          const s = a * mix(0.62, 0.1, sat((p[2] - 3.4) / 6.5));
          if (i < n) cara(p, B(i + 1, j, k), s, '96,30,4', 1.2);
          if (j < 2) cara(p, B(i, j + 1, k), s, '96,30,4', 1.2);
          if (k < n) cara(p, B(i, j, k + 1), s, '96,30,4', 1.2);
          U.push([...p, s]);
        }
    U.sort((p, q) => q[2] - p[2]);
    for (const [x, y, z, s] of U) {
      if (x < -60 || x > D.W + 60 || y < -60 || y > D.H + 60) continue;
      const v = (74 / z) * D.s + 1.5;
      D.svit(x, y, v * 2.4, '120,34,0', 0.55 * s, 'source-over');
      D.svit(x, y, v * 1.5, '255,250,236', Math.min(1, s * 2.4));
      D.svit(x, y, v * 0.8, '255,255,255', Math.min(1, s * 2.4));
    }
    /* dvě sousední světla a čím dál delší vzdálenost mezi nimi */
    const p = B(0, 0, -2),
      q = B(1, 0, -2),
      e = sat((tf - 0.9) / 0.6) * a;
    if (e > 0 && p && q) {
      cara(p, q, 0.95 * e, '40,14,60', 5);
      cara(p, q, e, '255,255,255', 2.4);
      for (const [x, y] of [p, q]) {
        D.svit(x, y, 34 * D.s, '255,255,255', e);
        g.fillStyle = `rgba(60,20,90,${e})`;
        g.beginPath();
        g.arc(x, y, 5.5 * D.s + 2, 0, TAU);
        g.fill();
      }
    }
    /* popisek stojí nad měřenou dvojicí a jede s ní (dřív ji napevno zakrýval) */
    if (p && q)
      D.popis(
        'všechno se vzdaluje od všeho',
        (p[0] + q[0]) / 2,
        Math.min(D.B + 2, Math.min(p[1], q[1]) - (D.tel ? 30 : 38)),
        D.tel ? 15 : 19,
        sat((tf - 2.4) / 0.6) * a
      );
  }
  /* podíl hmotnosti jako prstenec z 1 200 světel: tři čtvrtiny vodík, čtvrtina helium */
  const PRST = Array.from({ length: 1200 }, (_, i) => ({
    u: (i + 0.5) / 1200,
    q: r(),
    x: r(),
    y: r(),
    v: 0.6 + r() * 0.8,
  }));
  function vysledek(t, tf) {
    const g = D.g,
      cx = D.tel ? D.W / 2 : D.W * 0.4,
      cy = D.tel ? mix(D.T, D.B, 0.36) : mix(D.T, D.B, 0.56),
      R = D.tel ? D.W * 0.27 : Math.min((D.B - D.T) * 0.36, D.W * 0.19);
    for (const p of PRST) {
      const u = hl(sat((tf - 0.2 - p.q * 0.9) / 1.4)),
        he = p.u > 0.753,
        uh = -Math.PI / 2 + p.u * TAU + (he ? 0.018 : -0.018) + 0.006 * Math.sin(t + p.q * 9),
        rr = R * (0.8 + 0.34 * p.q),
        x = mix(p.x * D.W, cx + Math.cos(uh) * rr, u),
        y = mix(p.y * D.H, cy + Math.sin(uh) * rr, u);
      D.svit(x, y, (3.2 + 2.6 * p.v) * Math.max(0.7, D.s), he ? '255,226,150' : '255,150,66', 0.95 * u);
    }
    const a = (d) => hl(sat((tf - 2.2 - d) / 0.7)),
      v1 = D.tel ? 24 : 40,
      s = D.tel ? 15 : 20;
    D.napis('podle hmotnosti', cx, cy, D.tel ? 13 : 15.5, { zar: 'center', a: 0.85 * a(0) });
    const L = D.tel
      ? [
          ['vodík', 'asi 75 %', cx - R * 0.72, cy + R * 1.62, '#ffb27a', 'center'],
          ['helium', 'asi 25 %', cx + R * 0.72, cy + R * 1.62, '#ffe7ae', 'center'],
        ]
      : [
          ['vodík', 'asi 75 %', cx + R * 1.16, cy + R * 0.84, '#ffb27a', 'left'],
          ['helium', 'asi 25 %', cx - R * 1.26, cy - R * 0.36, '#ffe7ae', 'right'],
        ];
    L.forEach(([jm, kolik, x, y, b, zar_], i) => {
      D.titul(kolik, x, y, v1, { zar: zar_, a: a(i * 0.7), barva: b });
      D.napis(jm, x, y - v1 * 0.95, s, { zar: zar_, a: a(i * 0.7) });
    });
    const ly = D.tel ? cy + R * 2.2 : cy + R * 0.72,
      lx = D.tel ? cx : cx - R * 1.26;
    D.napis('a stopa lithia', lx, ly, s, { zar: D.tel ? 'center' : 'right', a: a(1.6), barva: '#ffc9d2' });
    /* prázdná místa: uhlík, kyslík, železo */
    ['uhlík', 'kyslík', 'železo'].forEach((jm, i) => {
      const x = D.tel ? D.W * (0.24 + 0.26 * i) : D.W * 0.69,
        y = D.tel ? cy + R * 2.95 : mix(D.T, D.B, 0.22 + 0.2 * i),
        q = a(3.3 + i * 0.45) /* „Uhlík, kyslík ani železo tu nejsou“ zazní v 5,8 s */,
        rr = D.tel ? 19 : 28;
      g.globalAlpha = q;
      g.setLineDash([5, 6]);
      g.strokeStyle = 'rgba(255,240,220,0.85)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(x, y, rr, 0, TAU);
      g.stroke();
      g.setLineDash([]);
      g.globalAlpha = 1;
      if (D.tel) D.napis(jm + ': nic', x, y + rr + 14, 13.5, { zar: 'center', a: q });
      else D.napis(jm + ': nic', x + rr + 16, y, 21, { a: q });
    });
  }
  function pristroje(T, a) {
    if (a <= 0) return;
    const x = D.W - (D.tel ? 18 : Math.max(28, D.W * 0.042)),
      v = D.tel ? 18 : 27,
      s = D.tel ? 11.5 : 12.5;
    let y = D.T + (D.tel ? 92 : 58);
    for (const [n, h] of [
      ['od Velkého třesku', casText(st.t)],
      ['teplota', teplotaText(T)],
    ]) {
      D.napis(n.toUpperCase(), x, y, s, { zar: 'right', a, prost: 1.4, barva: '#ffe6c4' });
      D.titul(h, x, y + v * 0.98, v, { zar: 'right', a });
      y += v * 2.35;
    }
  }
  return {
    faze(f, rychle) {
      const i = Math.max(0, FAZE.indexOf(f));
      st.t0 = rychle ? CAS[i] : st.t;
      st.tc = CAS[i];
      st.fi = i;
    },
    draw(t, f, tf) {
      const dt = Math.min(0.1, Math.max(0, t - posl)),
        fi = Math.max(0, FAZE.indexOf(f)),
        u = hl(sat(tf / 2.6));
      posl = t;
      st.t = Math.exp(mix(Math.log(st.t0), Math.log(st.tc), u));
      const T = teplotaPece(st.t),
        klid = fi >= 6 ? mix(1, 0.25, hl(sat(tf / 3))) : 1;
      st.draha += dt * 0.09 * Math.sqrt(T / 1e9) * klid * (fi === 7 ? 0.5 : 1);
      zar(t, T, fi === 7 ? mix(0.62, 0.3, u) : fi === 6 ? mix(1, 0.62, hl(sat(tf / 4))) : 1);
      const videt = fi === 0 ? 0 : fi === 1 ? 0 : fi === 2 ? hl(sat(tf / 1.4)) : fi === 7 ? 0.35 * (1 - 0.6 * u) : 1;
      if (fi === 1) rozpinani(t, tf, sat(tf / 0.7));
      if (fi === 2 && tf < 0.8) rozpinani(t, 6.5 + tf, 1 - tf / 0.8);
      castice(t, fi, tf, videt * (fi >= 3 && fi <= 5 ? 0.62 : 1));
      if (fi === 0) {
        /* bílý žár: jiskry světla všemi směry */
        const rr = rng(3);
        for (let i = 0; i < 9; i++) {
          const q = (t * (0.5 + rr() * 0.4) + rr()) % 1,
            uh = rr() * TAU,
            x = rr() * D.W,
            y = rr() * D.H;
          foton(
            x + Math.cos(uh) * q * 500,
            y + Math.sin(uh) * q * 500,
            uh,
            1,
            110 * D.s + 40,
            0.55 * Math.sin(Math.PI * q),
            '255,255,240'
          );
        }
      }
      if (fi === 2) {
        const v = Math.min(D.W, D.H) * (D.tel ? 0.3 : 0.24),
          a = hl(sat((tf - 0.5) / 0.9)),
          s = D.tel ? 16 : 20,
          [x1, y1] = [D.W * (D.tel ? 0.32 : 0.36), mix(D.T, D.B, 0.52)],
          [x2, y2] = [D.W * (D.tel ? 0.7 : 0.62), mix(D.T, D.B, 0.6)],
          k = Math.sin(t * 1.3) * 5;
        jadro(P, x1, y1 + k, v * 1.25, a);
        jadro(N, x2, y2 - k, v * 1.25, hl(sat((tf - 2) / 0.9)));
        D.stitek('proton: jádro vodíku', x1, y1 - v * 0.12, x1 + v * 0.35, y1 - v * 0.68, sat((tf - 1.3) / 0.6), s);
        D.stitek('neutron', x2, y2 - v * 0.1, x2 + v * 0.42, y2 - v * 0.6, sat((tf - 2.8) / 0.6), s);
      }
      if (fi === 3) rozbiti(t, tf);
      if (fi === 4) deuterium(t, tf);
      if (fi === 5) helium(t, tf);
      if (fi === 7) vysledek(t, tf);
      D.vineta(fi < 2 ? 0.35 : 0.55);
      const n = NAZVY[f] || NAZVY[1];
      nahore(D, fi < 6 ? 0.5 : 0.2);
      D.zastavka(n[0], n[1], tf, 0);
      pristroje(T, fi === 7 ? 1 - sat(tf / 0.5) : 1);
    },
    stari: () => st.t,
    stav: () => ({ stari: st.t, teplota: teplotaPece(st.t) }),
  };
}

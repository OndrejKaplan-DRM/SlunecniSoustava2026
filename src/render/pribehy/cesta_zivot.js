// Soustava 200 – P15 Buňka, která nikdy neumřela (3.2): vlastní život pozpátku (akce rod:zpet1): oblak světelných zrnek ve tvaru
// dospělého, dítěte a miminka (menší tělo má míň buněk), shluk buněk po oplození a dvě buňky rodičů. Všechno je ilustrace.
import LOUTKY from '../../data/stinohra.json';
import { TAU, rng, hl, sat, mix, tma, bunkicka } from './cesta_spol.js';
import { obr } from './obrazky.js';

/* ---------- člověk zpátky až k jediné buňce: oblak světelných zrnek ---------- */
const NZ = 1900;
let TVARY = null;
function tvary() {
  if (TVARY) return TVARY;
  const r = rng(1),
    z = {},
    ims = ['zena', 'dite'].map((jm) => obr('stin_' + jm));
  if (ims.some((im) => !im)) return null;
  for (const [i, jm] of ['zena', 'dite'].entries()) {
    const im = ims[i];
    const L = LOUTKY[jm],
      fw = im.naturalWidth / L.sl,
      fh = im.naturalHeight / Math.ceil(L.n / L.sl),
      h = 220,
      w = Math.round((h * fw) / fh),
      c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const q = c.getContext('2d', { willReadFrequently: true });
    q.drawImage(im, 0, 0, fw, fh, 0, 0, w, h);
    const d = q.getImageData(0, 0, w, h).data,
      P = [];
    let y0 = h,
      y1 = 0,
      sx = 0,
      n = 0;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        if (d[(y * w + x) * 4 + 3] > 120) ((y0 = Math.min(y0, y)), (y1 = Math.max(y1, y)), (sx += x), n++);
    while (P.length < NZ) {
      const x = r() * w,
        y = r() * h;
      if (d[((y | 0) * w + (x | 0)) * 4 + 3] > 120) P.push([(x - sx / n) / (y1 - y0), (y - (y0 + y1) / 2) / (y1 - y0)]);
    }
    z[jm] = P;
  }
  /* miminko schoulené v bříšku: velká hlava, prohnutá záda, pokrčené nohy a ruce */
  const E = [
      [0.1, -0.24, 0.235, 0.225, 0.2],
      [-0.1, 0.0, 0.17, 0.2, 0.5],
      [-0.11, 0.2, 0.2, 0.17, 0.2],
      [0.06, 0.2, 0.17, 0.085, -0.75],
      [0.17, 0.32, 0.16, 0.06, 0.55],
      [0.13, 0.03, 0.14, 0.055, -0.5],
      [0.24, 0.0, 0.1, 0.045, 0.9],
    ],
    v = (x, y) =>
      E.some(([a, b, u, w, t]) => {
        const c = Math.cos(t),
          s = Math.sin(t),
          p = ((x - a) * c + (y - b) * s) / u,
          q = (-(x - a) * s + (y - b) * c) / w;
        return p * p + q * q < 1;
      });
  z.mimi = [];
  while (z.mimi.length < NZ) {
    const x = (r() - 0.5) * 1.1,
      y = (r() - 0.5) * 1.1;
    if (v(x, y)) z.mimi.push([x, y]);
  }
  z.koule = Array.from({ length: NZ }, () => {
    const f = r() * TAU,
      d = Math.sqrt(r()) * 0.5;
    return [Math.cos(f) * d, Math.sin(f) * d];
  });
  return (TVARY = z);
}
/* shluk buněk krátce po oplození: 16, 8, 4, 2, 1 */
function shluk(D, x, y, r, n, t, a) {
  const G = { 16: 2.05, 8: 1.62, 4: 1.34, 2: 0.98, 1: 0 }[n],
    rb = r * { 16: 0.4, 8: 0.5, 4: 0.6, 2: 0.74, 1: 1 }[n];
  D.g.globalAlpha = a * 0.6;
  D.g.strokeStyle = 'rgba(255,226,206,0.9)';
  D.g.lineWidth = r * 0.05;
  D.g.beginPath();
  D.g.arc(x, y, r * 1.2, 0, TAU);
  D.g.stroke();
  D.g.globalAlpha = 1;
  const P = [];
  for (let i = 0; i < n; i++) {
    const z = n === 1 ? 0 : 1 - (2 * (i + 0.5)) / n,
      f = i * 2.39996 + t * 0.12,
      q = Math.sqrt(1 - z * z);
    P.push([Math.cos(f) * q, z, Math.sin(f) * q]);
  }
  P.sort((p, q) => p[2] - q[2]);
  for (const [px, py, pz] of P)
    bunkicka(
      D,
      x + px * rb * G * 0.5,
      y + py * rb * G * 0.5,
      rb * (1 + 0.06 * pz),
      ['255,224,206', '196,120,110', '255,206,150'],
      a * (0.8 + 0.2 * pz)
    );
}
function spermie(D, x, y, v, uhel, t, a = 1) {
  const g = D.g;
  g.save();
  g.translate(x, y);
  g.rotate(uhel);
  g.globalAlpha = a;
  g.lineCap = 'round';
  const B = [];
  for (let i = 0; i <= 34; i++) {
    const u = i / 34;
    B.push([-v * (0.1 + 0.9 * u), Math.sin(u * 9 - t * 11) * v * 0.075 * (0.15 + u)]);
  }
  for (const [w, c] of [
    [7, 'rgba(140,200,255,0.18)'],
    [2.6, 'rgba(206,232,255,0.95)'],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = (w * v) / 170;
    g.beginPath();
    B.forEach(([a_, b], i) => (i ? g.lineTo(a_, b) : g.moveTo(a_, b)));
    g.stroke();
  }
  const gr = g.createRadialGradient(v * 0.03, -v * 0.02, 1, 0, 0, v * 0.13);
  gr.addColorStop(0, '#f4fbff');
  gr.addColorStop(1, '#6fa8de');
  g.fillStyle = gr;
  g.beginPath();
  g.ellipse(0, 0, v * 0.125, v * 0.075, 0, 0, TAU);
  g.fill();
  g.restore();
  D.svit(x, y, v * 0.3, '150,206,255', 0.5 * a);
}

export const ZIVOT = {
  /* vlastním životem pozpátku: dospělý, dítě, miminko, shluk buněk, jedna buňka – a ta ze dvou */
  zpet1(D, t) {
    const { W, H, g } = D;
    tma(D, 'zpa0', '#2a1c3a', '#140d24', '#050409');
    D.svit(W / 2, H * 0.46, H * 0.62, '255,170,120', 0.2);
    D.smeti(4, 34, t, { barva: '255,214,170', a: 0.3, r0: 1, r1: 3.5, vx: -10 });
    const Z = tvary(),
      cx = W / 2 + D.px(0.4),
      hh = D.B - D.T,
      zem = D.B - hh * 0.05,
      /* [tvar, od kdy, výška, y středu] */
      KR = [
        ['zena', 0, hh * 0.86, zem - hh * 0.43],
        ['dite', 1.7, hh * 0.52, zem - hh * 0.26],
        ['mimi', 3.2, hh * 0.44, zem - hh * 0.34],
        ['koule', 4.7, hh * 0.3, zem - hh * 0.4],
      ];
    D.nit(
      D.krivka([
        [W * 1.02, zem - hh * 0.5],
        [cx + W * 0.2, zem - hh * 0.38],
        [cx, zem - hh * 0.44],
        [cx - W * 0.22, zem - hh * 0.46],
        [-W * 0.02, zem - hh * 0.4],
      ]),
      t,
      { a: 0.7 * (1 - 0.55 * hl(sat((t - 9) / 1.8))), do_: 1 - 0.49 * hl(sat((t - 9) / 1.2)) }
    );
    let i = 0;
    while (i < 3 && t > KR[i + 1][1]) i++;
    const A = KR[Math.max(0, i - 1)],
      B = KR[i],
      u = i ? hl(sat((t - B[1]) / 1)) : 1,
      pryc = sat((t - 5.2) / 0.7);
    if (Z && pryc < 1) {
      const PA = Z[A[0]],
        PB = Z[B[0]],
        zr = Math.max(3, 5.2 * D.s),
        /* menší tělo má míň buněk: zrnek ubývá s výškou */
        pocet = (o) => NZ * Math.min(1, (o[2] / (hh * 0.86)) ** 1.5),
        n = mix(pocet(A), pocet(B), u);
      for (let j = 0; j < NZ; j++) {
        const zb = sat((n - ((j * 7) % NZ)) / 60);
        if (zb <= 0) continue;
        const w = sat(u * 1.5 - (j % 41) / 82),
          e = hl(w),
          vir = Math.sin(w * Math.PI) * hh * 0.07,
          f = j * 2.4,
          x = cx + mix(PA[j][0] * A[2], PB[j][0] * B[2], e) + Math.cos(f + t) * vir + Math.sin(t * 1.3 + f) * 0.8,
          y = mix(A[3] + PA[j][1] * A[2], B[3] + PB[j][1] * B[2], e) + Math.sin(f + t) * vir;
        D.svit(
          x,
          y,
          zr * (0.9 + (j % 7) * 0.16 + (j % 23 ? 0 : 1.1)),
          j % 3 ? '255,150,96' : j % 2 ? '255,196,140' : '170,214,255',
          (0.3 + 0.42 * Math.sin(f + t * 2) ** 2) * zb * (1 - pryc) * sat(t / 0.6)
        );
      }
    }
    const yc = zem - hh * 0.44,
      rb = hh * 0.185;
    /* 16 → 8 → 4 → 2 → 1 */
    const f = [16, 8, 4, 2, 1],
      k = sat((t - 4.9) / 0.5);
    let n = 0;
    while (n < 4 && t > 5.6 + n * 0.55) n++;
    const roz = hl(sat((t - 9) / 1.8));
    if (k > 0 && roz < 1) {
      const q = n ? sat((t - 5.6 - (n - 1) * 0.55) / 0.3) : 1;
      if (q < 1) shluk(D, cx, yc, rb, f[n - 1], t, (1 - q) * k);
      shluk(D, cx, yc, rb, f[n], t, q * k * (1 - roz));
    }
    if (roz > 0) {
      /* vajíčko a spermie: dvě buňky tvých rodičů */
      const xv = cx + roz * W * (D.tel ? 0.14 : 0.1),
        xs = cx - roz * W * (D.tel ? 0.2 : 0.14),
        ys = yc - roz * rb * (D.tel ? 1.35 : 0.75);
      /* dál do minulosti vedou dvě nitě: jedna od maminky, druhá od tatínka */
      D.nit(
        D.krivka([
          [xv, yc],
          [mix(-20, xv, 0.5), yc + rb * 0.9],
          [-20, yc + rb * 0.5],
        ]),
        t,
        { a: 0.8 * roz, barva: '255,214,190' }
      );
      D.nit(
        D.krivka([
          [xs - rb * 1.6, ys],
          [mix(-20, xs, 0.4), ys - rb * 0.5],
          [-20, ys - rb * 0.3],
        ]),
        t,
        { a: 0.8 * roz, barva: '170,214,255' }
      );
      g.globalAlpha = roz;
      g.strokeStyle = 'rgba(255,226,206,0.75)';
      g.lineWidth = rb * 0.09;
      g.beginPath();
      g.arc(xv, yc, rb * 1.16, 0, TAU);
      g.stroke();
      g.globalAlpha = 1;
      bunkicka(D, xv, yc, rb, ['255,224,206', '196,120,110', '255,206,150'], roz);
      spermie(D, xs, ys, rb * 2, 0.12, t, roz);
      const a = sat((t - 10.2) / 0.7),
        vl = D.tel ? 15 : 18;
      D.napis('buňka tvojí maminky', xv, yc + rb * 1.6, vl, { zar: 'center', a, barva: '#ffe3d2' });
      D.napis('buňka tvého tatínka', xs - rb * 0.8, ys + rb * (D.tel ? 0.42 : -0.62), vl, {
        zar: 'center',
        a,
        barva: '#d5eaff',
      });
    }
    D.vineta(0.5);
    D.zastavka(
      'tvým životem pozpátku',
      t < 5.2 ? 'Od dneška k první buňce' : 'Tvoje úplně první buňka',
      t < 5.2 ? t : t - 5.2
    );
  },
};

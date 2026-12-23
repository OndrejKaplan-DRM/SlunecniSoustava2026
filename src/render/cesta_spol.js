// Soustava 200 – P15 Buňka, která nikdy neumřela (3.2): společné kusy diorámat cesty po niti – hvězdy, planety s ledem,
// buňka, která se dělí (25 vykreslených snímků, tools/ilustrace/zivot_bunky.py mitoza), malé buňky v dálce, viry a kroužky se siluetou.
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';
import { obr } from './obrazky.js';

export const MZ = {
  n: 25,
  sl: 5,
  w: 720,
  h: 450,
  r: 0.277,
}; /* r = poloměr buňky na prvním snímku, podíl šířky snímku */

/* hvězdné pozadí: jednou nakreslené, pár hvězd jemně mžourá */
export function hvezdy(D, t, sd, n, d = 0.05, a = 1) {
  D.vrstva(
    `hv${sd}|${n}`,
    d,
    (x, w, h, m) => {
      const r = rng(sd);
      for (let i = 0; i < n; i++) {
        const px = -m + r() * (w + 2 * m),
          py = r() * h,
          s = r() ** 5,
          c = r() < 0.2 ? '255,214,170' : r() < 0.4 ? '184,208,255' : '240,246,255',
          R = 0.45 + s * 1.15;
        if (s > 0.35) {
          const gr = x.createRadialGradient(px, py, 0, px, py, R * 4.5);
          gr.addColorStop(0, `rgba(${c},${0.5 * s})`);
          gr.addColorStop(1, `rgba(${c},0)`);
          x.fillStyle = gr;
          x.fillRect(px - R * 5, py - R * 5, R * 10, R * 10);
        }
        x.beginPath();
        x.arc(px, py, R, 0, TAU);
        x.fillStyle = `rgba(${c},${0.28 + 0.72 * s})`;
        x.fill();
      }
    },
    a
  );
  const r = rng(sd + 1);
  for (let i = 0; i < 9; i++)
    D.svit(
      r() * D.W + D.px(d),
      r() * D.H,
      5 + 4 * r(),
      '226,238,255',
      a * 0.7 * Math.max(0, Math.sin(t * (0.6 + r()) + r() * 9)) ** 3
    );
}
/* temný prostor s mlhovinovým nádechem */
export function vesmir(D, t, sd = 5, tony = ['#0a1230', '#050814', '#02030a']) {
  D.vrstva('ves' + sd + tony[0], 0.03, (x) =>
    D.spad(x, [
      [0, tony[1]],
      [0.45, tony[0]],
      [1, tony[2]],
    ])
  );
  hvezdy(D, t, sd, Math.round(D.W * 0.32), 0.05);
}
/* vykreslená planeta (dist/obr/, kotouč má v obrázku poloměr 0,449 šířky); r = poloměr na plátně */
export const planeta = (D, jm, x, y, r, a = 1, rot = 0) => D.kus(jm, x, y, r / 0.449, a, rot);

/* zaledněná Země: led postupuje od pólů k rovníku (k = 0–1), okraj je nepravidelný a svítí */
export function zemeLed(D, x, y, r, k) {
  planeta(D, 'p15_voda', x, y, r);
  if (k <= 0) return;
  const g = D.g,
    sk = 0.32; /* sklon osy k nám */
  if (k < 1)
    for (const s of [1, -1]) {
      const sir = mix(1.35, -0.06, k),
        P = [];
      for (let i = 0; i <= 90; i++) {
        const d = -Math.PI / 2 + (i / 90) * Math.PI,
          w = 0.055 * (Math.sin(d * 5 + s * 2) + 0.6 * Math.sin(d * 11 + 1) + 0.4 * Math.sin(d * 23 + s)) * (0.4 + k),
          f = Math.max(-0.2, sir + w),
          Y = s * Math.sin(f),
          Z = Math.cos(f) * Math.cos(d);
        P.push([x + r * Math.cos(f) * Math.sin(d), y - r * (Y * Math.cos(sk) - Z * Math.sin(sk) * 1)]);
      }
      g.save();
      g.beginPath();
      P.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
      g.lineTo(x + r * 1.3, y - s * r * 1.3);
      g.lineTo(x - r * 1.3, y - s * r * 1.3);
      g.closePath();
      g.save();
      g.clip();
      planeta(D, 'p15_koule', x, y, r);
      g.restore();
      /* svítící okraj ledu jen uvnitř kotouče a jen na denní straně (Slunce vlevo) */
      g.beginPath();
      g.arc(x, y, r * 0.985, 0, TAU);
      g.clip();
      g.beginPath();
      P.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b)));
      const gr = g.createLinearGradient(x - r, 0, x + r, 0);
      gr.addColorStop(0, 'rgba(240,252,255,0.75)');
      gr.addColorStop(0.62, 'rgba(240,252,255,0.45)');
      gr.addColorStop(0.8, 'rgba(240,252,255,0)');
      g.strokeStyle = gr;
      g.lineWidth = r * 0.012;
      g.stroke();
      g.restore();
    }
  else planeta(D, 'p15_koule', x, y, r);
}

/* dělení buňky: u = 0–1 průběh, v = šířka snímku na plátně; snímky se prolínají, takže pohyb je hladký */
export function mitoza(D, x, y, v, u, a = 1, rot = 0) {
  const im = obr('p15_mitoza');
  if (!im || a <= 0) return false;
  const g = D.g,
    f = sat(u) * (MZ.n - 1),
    i = Math.min(MZ.n - 1, Math.floor(f)),
    q = f - i,
    fw = im.naturalWidth / MZ.sl,
    fh = im.naturalHeight / Math.ceil(MZ.n / MZ.sl),
    h = (v * MZ.h) / MZ.w,
    kr = (n, al) => {
      g.globalAlpha = al;
      g.drawImage(im, (n % MZ.sl) * fw, Math.floor(n / MZ.sl) * fh, fw, fh, -v / 2, -h / 2, v, h);
    };
  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot);
  kr(i, a);
  if (q > 0.02 && i + 1 < MZ.n) kr(i + 1, a * q);
  g.restore();
  g.globalAlpha = 1;
  return true;
}
/* poloha středu dceřiné buňky a její poloměr na konci dělení (podíl šířky snímku) */
export const DCERA = { x: 0.216, r: 0.223 };

/* malá buňka do dálky: průsvitná kulička s jádrem a svítícím okrajem; b = [blána, vnitřek, jádro] jako 'r,g,b' */
export function bunkicka(D, x, y, r, b = ['150,255,214', '40,120,110', '150,110,255'], a = 1, op) {
  if (r <= 0.5 || a <= 0) return;
  const c = D.plat(
    'bk|' + b.join('|'),
    160,
    160,
    (q) => {
      q.translate(80, 80);
      let gr = q.createRadialGradient(-16, -20, 6, 0, 0, 70);
      gr.addColorStop(0, `rgba(${b[1]},0.30)`);
      gr.addColorStop(0.72, `rgba(${b[1]},0.42)`);
      gr.addColorStop(0.92, `rgba(${b[0]},0.62)`);
      gr.addColorStop(0.985, `rgba(${b[0]},0.95)`);
      gr.addColorStop(1, `rgba(${b[0]},0)`);
      q.fillStyle = gr;
      q.beginPath();
      q.arc(0, 0, 70, 0, TAU);
      q.fill();
      if (b[2]) {
        gr = q.createRadialGradient(-8, -10, 2, -2, 0, 27);
        gr.addColorStop(0, `rgba(${b[2]},1)`);
        gr.addColorStop(0.8, `rgba(${b[2]},0.72)`);
        gr.addColorStop(1, `rgba(${b[2]},0)`);
        q.fillStyle = gr;
        q.beginPath();
        q.arc(-2, 0, 27, 0, TAU);
        q.fill();
      }
      const r1 = rng(8);
      for (let i = 0; i < 46; i++) {
        const f = r1() * TAU,
          d = 26 + r1() * 36;
        q.fillStyle = `rgba(${b[0]},${0.25 + r1() * 0.45})`;
        q.beginPath();
        q.arc(Math.cos(f) * d, Math.sin(f) * d, 0.8 + r1() * 1.9, 0, TAU);
        q.fill();
      }
      gr = q.createRadialGradient(-30, -36, 0, -30, -36, 24);
      gr.addColorStop(0, 'rgba(255,255,255,0.55)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      q.fillStyle = gr;
      q.beginPath();
      q.arc(0, 0, 68, 0, TAU);
      q.fill();
    },
    1.5
  );
  const g = D.g,
    v = (r * 160) / 70;
  g.globalAlpha = a;
  if (op) g.globalCompositeOperation = op;
  g.drawImage(c, x - v / 2, y - v / 2, v, v);
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
}

/* virus napadající bakterie (bakteriofág): dvacetistěnná hlavička s DNA, bičík, šest nožek */
export function fag(D, x, y, v, rot, a = 1) {
  const c = D.plat(
      'fag',
      100,
      180,
      (q) => {
        q.translate(50, 50);
        q.lineJoin = q.lineCap = 'round';
        const h = [
          [0, -44],
          [34, -24],
          [34, 18],
          [0, 40],
          [-34, 18],
          [-34, -24],
        ];
        q.strokeStyle = 'rgba(255,206,150,0.95)';
        q.lineWidth = 2.4;
        for (let i = 0; i < 6; i++) {
          const s = i < 3 ? 1 : -1,
            k = (i % 3) - 1;
          q.beginPath();
          q.moveTo(0, 96);
          q.lineTo(s * (18 + 6 * k), 74 + 7 * k);
          q.lineTo(s * (31 + 9 * k), 124);
          q.stroke();
        }
        const t = q.createLinearGradient(-8, 0, 8, 0);
        t.addColorStop(0, '#8a4f2c');
        t.addColorStop(0.45, '#ffcf96');
        t.addColorStop(1, '#7a4426');
        q.fillStyle = t;
        q.fillRect(-7, 40, 14, 56);
        q.strokeStyle = 'rgba(70,32,14,0.6)';
        q.lineWidth = 1;
        for (let i = 0; i < 9; i++) {
          q.beginPath();
          q.moveTo(-7, 44 + i * 6);
          q.lineTo(7, 47 + i * 6);
          q.stroke();
        }
        q.fillStyle = '#e8a869';
        q.fillRect(-12, 94, 24, 6);
        const gr = q.createRadialGradient(-10, -18, 4, 0, 0, 48);
        gr.addColorStop(0, 'rgba(255,226,180,0.95)');
        gr.addColorStop(0.6, 'rgba(226,138,74,0.85)');
        gr.addColorStop(1, 'rgba(130,60,34,0.9)');
        q.beginPath();
        h.forEach(([a_, b], i) => (i ? q.lineTo(a_, b) : q.moveTo(a_, b)));
        q.closePath();
        q.fillStyle = gr;
        q.fill();
        q.strokeStyle = 'rgba(255,232,196,0.85)';
        q.lineWidth = 1.8;
        q.stroke();
        q.lineWidth = 1.1;
        q.strokeStyle = 'rgba(255,232,196,0.5)';
        q.beginPath();
        for (const [i, j] of [
          [0, 2],
          [2, 4],
          [4, 0],
          [1, 5],
          [1, 3],
          [3, 5],
        ]) {
          q.moveTo(...h[i]);
          q.lineTo(...h[j]);
        }
        q.stroke();
      },
      1.6
    ),
    g = D.g;
  g.save();
  g.globalAlpha = a;
  g.translate(x, y);
  g.rotate(rot);
  g.drawImage(c, (-v * 50) / 180, -v / 2, (v * 100) / 180, v);
  g.restore();
  g.globalAlpha = 1;
}

/* kroužek se siluetou na konci nitě */
export function krouzek(D, jm, x, y, r, a = 1, o = {}) {
  if (a <= 0) return;
  const g = D.g;
  D.svit(x, y, r * 2.4, o.zar || '156,242,200', 0.55 * a);
  g.globalAlpha = a;
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
  gr.addColorStop(0, o.b1 || '#1c4d4c');
  gr.addColorStop(1, o.b2 || '#071d26');
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = gr;
  g.fill();
  g.lineWidth = Math.max(1.4, r * 0.045);
  g.strokeStyle = o.kraj || 'rgba(190,255,226,0.95)';
  g.stroke();
  g.globalAlpha = 1;
  if (o.kresli) return o.kresli(x, y, r, a);
  const s = 1 / Math.max(1, D.sirka(jm, 1) * (o.uz || 0.78)),
    v = r * (o.v || 1.5) * Math.min(1, s * 1.2);
  D.sil(jm, x, y + v / 2 + (o.dy || 0) * r, v, { b1: o.barva || '#eafff4', b2: o.barva2 || o.barva || '#9fe8c8', a });
}

/* zástup na niti: předkové od nejstaršího k dnešku */
export const PREDKOVE = [
  { k: 'luca', kdy: '11. září', jm: 'LUCA' },
  { k: 'jadro', kdy: '18. listopadu', jm: 'buňka s jádrem' },
  { k: 'pikaia', kdy: '17. prosince', jm: 'malá rybka' },
  { k: 'acantho', kdy: '21. prosince', jm: 'ryba s nohama' },
  { k: 'thrinax', kdy: '25. prosince', jm: 'předek savců' },
  { k: 'savec', kdy: '30. prosince', jm: 'malý savec' },
  { k: 'zena', kdy: '31. prosince, 23:49', jm: 'lidé' },
];
/* předek na niti: buňky jako světlé kuličky, zvířata jako siluety s obrysovým světlem; v = výška */
export function predek(D, k, x, y, v, t, a = 1, zrc = false, zari = false) {
  if (a <= 0) return;
  const o = zari
    ? { b1: '#d4ffec', b2: '#58c4a2', a, zrc }
    : { b1: '#1c5f58', b2: '#051a20', lem: ['#c8ffe6', 0.6, 2.4, 1.7], a, zrc };
  if (k === 'luca') return bunkicka(D, x, y, v * 0.34, ['170,255,214', '60,150,120', ''], a);
  if (k === 'jadro') return bunkicka(D, x, y, v * 0.42, undefined, a);
  if (k === 'zena') return D.loutka('zena', x, y + v * 0.62, v * 1.35, t, { b: '#c9ffe8', zrc: !zrc, a });
  if (k === 'pikaia' || k === 'rybka') return D.plav(k, x, y, v * 0.26, t, { ...o, amp: 0.05, rych: 7, vln: 8 });
  if (k === 'acantho') return D.plav(k, x, y, v * 0.34, t, { ...o, amp: 0.022, rych: 2.2, vln: 4 });
  D.sil(k, x, y + v * 0.28, v * (k === 'savec' ? 0.42 : 0.52), o);
}
/* barva mezi dvěma trojicemi r, g, b a obloha ze tří barev shora k obzoru */
export const barva = (a, b, u) => `rgb(${a.map((v, i) => Math.round(mix(v, b[i], u))).join(',')})`;
export function obloha(D, S) {
  const g = D.g,
    gr = g.createLinearGradient(0, 0, 0, D.H * 0.5);
  S.forEach((c, i) => gr.addColorStop(i / (S.length - 1), c));
  g.fillStyle = gr;
  g.fillRect(0, 0, D.W, D.H);
}
/* tmavý prostor bez hvězd; ztmavení dole a nahoře kvůli titulkům */
export const tma = (D, jm, a = '#0b2a36', b = '#071621', c = '#02070d') =>
  D.vrstva(jm, 0.05, (x) =>
    D.spad(x, [
      [0, b],
      [0.45, a],
      [1, c],
    ])
  );
export const dole = (D, a = 0.62) => {
  const g = D.g,
    gr = g.createLinearGradient(0, D.H * 0.55, 0, D.H);
  gr.addColorStop(0, 'rgba(0,4,10,0)');
  gr.addColorStop(1, `rgba(0,4,10,${a})`);
  g.fillStyle = gr;
  g.fillRect(0, D.H * 0.55, D.W, D.H * 0.45);
};
export const nahore = (D, a = 0.6) => {
  const g = D.g,
    gr = g.createLinearGradient(0, 0, 0, D.H * 0.36);
  gr.addColorStop(0, `rgba(0,4,10,${a})`);
  gr.addColorStop(1, 'rgba(0,4,10,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, D.W, D.H * 0.36);
};
export { TAU, rng, hl, sat, mix };

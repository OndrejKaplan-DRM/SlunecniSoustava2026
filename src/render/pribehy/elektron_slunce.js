// Soustava 200 – P17 Elektron není kulička: duha Slunce (F-SER-05, 3.2). Obraz je skutečné spektrum Slunce (atlas z Kitt Peaku,
// Wallace a kol. 2011) nařezané na řádky, tools/ilustrace/slunce_spektrum.py; nahoře nejdelší vlny. Popisky míří na spočítané
// místo Fraunhoferových čar (vlnové délky ve vzduchu, NIST; vápník = čára g neutrálního vápníku).
import { dio } from './dio.js';
import { hl, sat, mix } from './bunka_kresba.js';
import { obr, prednacti } from './obrazky.js';

const OD = 391,
  DO = 699,
  RADKU = { '': 44, _v: 62 };
export const PODPISY = [
  ['vodík', 656.28],
  ['sodík', 589.0],
  ['hořčík', 518.36],
  ['železo', 438.35],
  ['vápník', 422.67],
];
/* místo vlnové délky v obrazu (0–1 zleva a shora) */
export function kdeVlna(l, radku) {
  const krok = (DO - OD) / radku,
    r = Math.min(radku - 1, Math.floor((DO - l) / krok));
  return [(l - (DO - (r + 1) * krok)) / krok, (r + 0.5) / radku];
}

export function createSlunceDuha(K) {
  const D = dio(K),
    g = K.g;
  const V = () => (D.tel ? '_v' : '');
  prednacti('p17_slunce' + V());
  return {
    stav: () => ({ podpisu: PODPISY.length }),
    stitek: () => 'skutečné spektrum Slunce, Kitt Peak',
    draw(t, f, tf) {
      g.fillStyle = '#020205';
      g.fillRect(0, 0, D.W, D.H);
      const im = obr('p17_slunce' + V());
      if (!im) return;
      /* duha se rozvine shora dolů jako stránka popsaná řádky */
      const y0 = D.H * 0.09,
        vh = D.H * 0.82,
        u = hl(sat(tf / 1.8)),
        w = D.W,
        h = vh,
        ox = 0,
        oy = y0,
        n = RADKU[V()],
        rad = u * (n + 3);
      g.save();
      g.beginPath();
      g.rect(0, y0, D.W, vh);
      g.clip();
      for (let r = 0; r < n; r++) {
        const a = sat((rad - r) / 3);
        if (a <= 0) break;
        g.globalAlpha = a;
        g.drawImage(im, 0, (r / n) * im.height, im.width, im.height / n, ox, oy + (r / n) * h, w, h / n + 0.7);
      }
      g.globalAlpha = 1;
      g.restore();
      PODPISY.forEach(([jm, l], i) => {
        const a = hl(sat((tf - 1.9 - i * 0.42) / 0.6)),
          [px, py] = kdeVlna(l, n),
          x = ox + px * w,
          y = oy + py * h,
          r = Math.max(15, (h / n) * 0.8),
          vp = x < D.W * (D.tel ? 0.55 : 0.8);
        if (a <= 0) return;
        g.globalAlpha = a;
        for (const [lw, c] of [
          [4.5, 'rgba(0,0,0,0.55)'],
          [2, '#ffffff'],
        ]) {
          g.lineWidth = lw;
          g.strokeStyle = c;
          g.beginPath();
          g.arc(x, y, r * mix(1.8, 1, a), 0, Math.PI * 2);
          g.stroke();
        }
        g.globalAlpha = 1;
        const vel = D.tel ? 15 : 19;
        g.font = `600 ${vel}px "S200 Ikony", system-ui, sans-serif`;
        const sir = g.measureText(jm).width,
          tx = vp ? x + r + 12 : x - r - 12 - sir;
        g.globalAlpha = a * 0.78;
        g.fillStyle = '#05060c';
        g.beginPath();
        g.roundRect(tx - 9, y - vel * 0.92, sir + 18, vel * 1.84, vel * 0.6);
        g.fill();
        g.globalAlpha = 1;
        D.napis(jm, tx, y, vel, { a, stin: 0 });
      });
      D.vineta(0.22);
    },
  };
}

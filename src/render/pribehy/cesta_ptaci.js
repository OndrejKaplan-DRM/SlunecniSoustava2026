// Soustava 200 – P15 (3.2): „I kos na zahradě je dinosaurus“ (akce rod:ptaci). Ranní zeď, na uříznuté větvi kos a jeho stín, který se
// na slovo „dinosaurus“ protáhne v tyranosaura. Zeď, kos i stín jsou z Cycles (tools/ilustrace/kos.py); proměna má 16 kroků, ve
// kterých k sobě patří stejná místa na těle: zobák a čenich, ocas a ocas. Tyranosaurus není předek ptáků, jen blízký příbuzný.
import KOS from '../../data/kos.json';
import { hl, sat, mix } from './bunka_kresba.js';
import { obr } from './obrazky.js';

const KOSA = 3.7 /* stín začne růst před slovem „kos“ (4,36 s) */,
  JE = 5.55; /* „dinosaurus“: proměna je hotová */

/* stín v kroku u (0 = kos, 1 = tyranosaurus) tak, aby obdélník `kde` tvaru padl na [x0, y0, x1, y1] plátna */
function stin(g, u, kde, [x0, y0, x1, y1], a) {
  const im = obr('p15_stin_kosa');
  if (!im || a <= 0) return;
  const w = (x1 - x0) / (kde[2] - kde[0]),
    h = (w * KOS.h) / KOS.w,
    x = x0 - kde[0] * w,
    y = y1 - kde[3] * h,
    f = u * (KOS.n - 1),
    i = Math.min(KOS.n - 2, Math.floor(f));
  g.globalCompositeOperation = 'multiply';
  for (const [k, b] of [
    [i, 1 - (f - i)],
    [i + 1, f - i],
  ]) {
    if (b < 0.01) continue;
    g.globalAlpha = a * b;
    g.drawImage(im, (k % KOS.sl) * KOS.w, Math.floor(k / KOS.sl) * KOS.h, KOS.w, KOS.h, x, y, w, h);
  }
  g.globalCompositeOperation = 'source-over';
  g.globalAlpha = 1;
}

/* odlesk v oku a občas mrknutí: víčko má barvu peří */
function oko(D, [x, y, w, h], t) {
  if (!obr('p15_kos')) return;
  const ox = x + w * 0.587,
    oy = y + h * 0.2315,
    r = w * 0.0062,
    m = Math.max(...[1.7, 4.05, 6.35, 9.8].map((c) => 1 - Math.abs(t - c) / 0.1));
  if (m > 0) {
    D.g.fillStyle = '#1d1917';
    D.g.beginPath();
    D.g.ellipse(ox, oy, r * 1.02, r * 1.02 * hl(sat(m * 1.6)), 0, 0, 7);
    D.g.fill();
  } else D.K.kruh(ox - r * 0.2, oy - r * 0.24, Math.max(0.7, r * 0.14), 'rgba(255,250,238,0.92)');
}

export function ptaci(D, t) {
  const { W, H, g } = D,
    zv = 1.02 + 0.05 * hl(sat(t / 9)),
    q = D.deska('p15_zed', 0.25, D.tel ? 0.72 : 0.5, 0.5, zv);
  if (!q)
    D.vrstva('pta0', 0.25, (x) =>
      D.spad(x, [
        [0, '#f0d9b4'],
        [1, '#a8805c'],
      ])
    );
  const u = hl(sat((t - KOSA) / (JE - KOSA))),
    rust = hl(sat((t - KOSA + 0.5) / (JE - KOSA + 0.5))),
    dech = 1 + 0.006 * Math.sin(t * 1.7) * u,
    kde = KOS.plocha.map((v, i) => mix(v, KOS.trex[i], u));
  let od, kam, ptak;
  if (D.tel) {
    /* na výšku: kos dole vpředu, stín nad ním přes celou zeď, ocas zajde za okraj */
    const w = W * 1.72,
      h = (w * 9) / 16,
      x = W * 0.99 - w * 0.9,
      y = H * 0.915 - h;
    ptak = [x, y, w, h];
    od = [W * 0.03, 0, W * 0.42, H * 0.83];
    kam = [W * 0.035, 0, W * 2.3, H * 0.665];
  } else {
    const p = KOS.ptak;
    if (q) {
      od = [q.x(p[0]), q.y(p[1]), q.x(p[2]), q.y(p[3])];
      const x = q.x(0) + D.px(0.3);
      ptak = [x, q.y(0), q.x(1) - q.x(0), q.y(1) - q.y(0)];
    } else od = [W * 0.07, H * 0.4, W * 0.37, H * 0.87];
    kam = [W * 0.045, 0, W * 1.03, H * 0.906];
  }
  const x0 = mix(od[0], kam[0], rust),
    x1 = x0 + (mix(od[2], kam[2], rust) - x0) * dech,
    y1 = mix(od[3], kam[3], rust);
  stin(g, u, kde, [x0, 0, x1, y1], 1);
  D.paprsky(W * 0.98 + D.px(0.2), -30, 7, H * 0.95, '255,226,170', 0.2, t, 0.8, W * 0.2);
  if (ptak) {
    D.obraz('p15_kos', ...ptak);
    oko(D, ptak, t);
  }
  D.smeti(5, 34, t, { barva: '255,240,200', a: 0.5, r0: 0.9, r1: 2.8, vx: -6, vy: -4 });
  D.vineta(0.34);
  const nx = D.tel ? 18 : Math.max(28, W * 0.042),
    vel = Math.round(Math.max(25, Math.min(46, W * 0.027)));
  /* krémové písmo na světlé omítce zaniká: měkký stín větví v levém horním rohu */
  const rz = Math.max(300, W * 0.46),
    zx = nx + rz * 0.22,
    zy = D.T + 34,
    zav = g.createRadialGradient(zx, zy, 0, zx, zy, rz);
  zav.addColorStop(0, 'rgba(44,24,8,0.52)');
  zav.addColorStop(0.45, 'rgba(44,24,8,0.28)');
  zav.addColorStop(1, 'rgba(44,24,8,0)');
  g.fillStyle = zav;
  g.fillRect(0, 0, W, zy + rz);
  D.napis('DNES RÁNO, U NÁS NA ZAHRADĚ', nx, D.T + 20, D.tel ? 12 : 13.5, {
    barva: '#fff3cf',
    prost: 1.4,
    a: sat((t - 0.3) / 0.8),
    stin: 0.7,
  });
  D.titul(t < KOSA ? 'Kos' : 'I kos je dinosaurus', nx, D.T + 20 + Math.round(Math.min(44, W * 0.05)), vel, {
    a: t < KOSA ? sat((t - 0.6) / 1) * sat((KOSA - t) / 0.4) : sat((t - JE + 0.2) / 0.6),
    stin: 0.7,
  });
}

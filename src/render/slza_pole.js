// Soustava 200 – P14 Slza (3.2): pole vodíků ve skutečném poměru (F-VES-02). Každá tečka je jeden vodík, modré jsou těžké
// (deuterium): po peci prvních minut asi 25 na milion (Cooke 2018: 2,527 · 10⁻⁵, tedy 1 ze 40 000), v oceánu i ve slze
// 155,76 na milion (Hagemann 1970: 1 z 6 420 a 6 ze 40 000). Teček se kreslí opravdu tolik, kolik říká popisek.
import { dio } from './dio.js';
import { TAU, rng, hl, sat, mix } from './bunka_kresba.js';

const MODRA = '96,190,255';
/* n teček v obdélníku; modre = pořadová čísla těžkých vodíků; vrací jejich polohy */
export function poleTecek(D, key, x, y, w, h, n, modre, a = 1, sd = 11) {
  const sl = Math.ceil(Math.sqrt((n * w) / h)),
    rad = Math.ceil(n / sl),
    dx = w / sl,
    dy = h / rad,
    p = Math.min(dx, dy),
    M = [];
  const c = D.plat(`pole|${key}|${n}`, w, h, (q) => {
    const r = rng(sd);
    for (let i = 0; i < n; i++) {
      const px = ((i % sl) + 0.5 + (r() - 0.5) * 0.5) * dx,
        py = (Math.floor(i / sl) + 0.5 + (r() - 0.5) * 0.5) * dy,
        s = r();
      if (modre.includes(i)) continue;
      q.fillStyle = `rgba(${s < 0.5 ? '205,222,246' : '236,243,255'},${(0.42 + 0.58 * s).toFixed(2)})`;
      const v = Math.max(0.62, p * (0.21 + 0.11 * s));
      if (v < 0.9) q.fillRect(px - v, py - v, 2 * v, 2 * v);
      else {
        q.beginPath();
        q.arc(px, py, v, 0, TAU);
        q.fill();
      }
    }
  });
  D.g.globalAlpha = a;
  D.g.drawImage(c, x, y, w, h);
  D.g.globalAlpha = 1;
  for (const i of modre) M.push([x + ((i % sl) + 0.5) * dx, y + (Math.floor(i / sl) + 0.5) * dy]);
  M.p = p;
  return M;
}
/* těžký vodík: modrá kulička se září a kroužkem, který na ni ukáže */
export function modry(D, x, y, r, t, a = 1, krouzek = 0) {
  if (a <= 0) return;
  const g = D.g;
  D.svit(x, y, r * (6.5 + 0.8 * Math.sin(t * 2.1)), MODRA, 0.8 * a);
  D.svit(x, y, r * 2.4, '200,234,255', 0.95 * a);
  g.globalAlpha = a;
  g.fillStyle = '#8fd0ff';
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.fillStyle = '#f2faff';
  g.beginPath();
  g.arc(x - r * 0.28, y - r * 0.32, r * 0.4, 0, TAU);
  g.fill();
  if (krouzek > 0) {
    g.strokeStyle = `rgba(${MODRA},${0.9 * krouzek * a})`;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(x, y, r * mix(9, 3.6, hl(krouzek)), 0, TAU);
    g.stroke();
  }
  g.globalAlpha = 1;
}
export const tmaVody = (D, jm = 'tv', A = '#0c2a4a', B = '#061628', C = '#020812') =>
  D.vrstva(jm, 0.04, (x) =>
    D.spad(x, [
      [0, B],
      [0.42, A],
      [1, C],
    ])
  );

/* scéna: „pec“ = celé pole po peci (1 ze 40 000), „srovnani“ = totéž pole vedle slzy (6 ze 40 000), „hvezdy“ = hvězda těžký vodík spálí */
export function createPole(K) {
  const D = dio(K),
    N = 40000,
    r = rng(5),
    PEC = [21437],
    /* šest těžkých vodíků rozházených po poli; první leží stejně jako v poli po peci */
    SLZA = [21437, ...Array.from({ length: 5 }, (_, i) => Math.floor((i + 0.25 + r() * 0.5) * 8000))];
  const nadpis = (txt, pod, x, y, a, zar = 'center') => {
    const v = D.tel ? 20 : Math.round(Math.max(22, Math.min(34, D.W * 0.0205)));
    D.titul(txt, x, y, v, { zar, a });
    D.napis(pod, x, y + v * 1.05, D.tel ? 13.5 : 16.5, { zar, a, barva: '#a9d8ff' });
  };
  function pec(t, tf) {
    tmaVody(D);
    const z = mix(5, 1, hl(sat(tf / 2.6))),
      g = D.g,
      y0 = D.T + (D.tel ? 96 : 92),
      y1 = D.B - (D.tel ? 20 : 6),
      m = D.tel ? 14 : D.W * 0.06;
    /* začít u jednoho těžkého vodíku a odjet, až je vidět všech čtyřicet tisíc */
    const w = D.W - 2 * m,
      h = y1 - y0,
      sl = Math.ceil(Math.sqrt((N * w) / h)),
      rad = Math.ceil(N / sl),
      mx = m + ((PEC[0] % sl) + 0.5) * (w / sl),
      my = y0 + (Math.floor(PEC[0] / sl) + 0.5) * (h / rad);
    g.save();
    g.beginPath();
    g.rect(0, y0 - 6, D.W, h + 12);
    g.clip();
    g.translate(mx, my);
    g.scale(z, z);
    g.translate(-mx, -my);
    const M = poleTecek(D, 'pec', m, y0, w, h, N, PEC, 0.92);
    g.restore();
    for (const [x, y] of M)
      modry(D, x, y, Math.max(3.4, M.p * 0.8) * mix(1, 1.5, (z - 1) / 4), t, 1, sat((tf - 2.4) / 0.8));
    nadpis(
      'asi 1 ze 40 000',
      'těžkých vodíků (deuteria) zbylo po peci',
      D.W / 2,
      D.T + (D.tel ? 34 : 34),
      hl(sat((tf - 1.6) / 1))
    );
  }
  function srovnani(t, tf) {
    tmaVody(D);
    const u = hl(sat(tf / 1.4)),
      svis = D.tel,
      m = svis ? 14 : D.W * 0.055,
      mez = svis ? 66 : D.W * 0.05,
      y0 = D.T + (svis ? 74 : 104),
      y1 = D.B - (svis ? 44 : 34),
      w = svis ? D.W - 2 * m : (D.W - 2 * m - mez) / 2,
      h = svis ? (y1 - y0 - mez) / 2 : y1 - y0,
      P = [
        ['pec', m, y0, PEC, 'po peci', '1 ze 40 000'],
        ['slza', svis ? m : m + w + mez, svis ? y0 + h + mez : y0, SLZA, 've tvé slze', '6 ze 40 000'],
      ];
    P.forEach(([key, x, y, B, jm, kolik], i) => {
      const a = i ? hl(sat((tf - 1) / 1.2)) : u,
        M = poleTecek(D, 's' + key, x, y, w, h, N, B, 0.85 * a, 11 + i);
      M.forEach(([mx, my], k) => {
        const b = i ? sat((tf - 2 - k * 0.32) / 0.4) : a;
        modry(D, mx, my, Math.max(3.6, M.p * 1.15), t + k, b, i ? sat((tf - 2 - k * 0.32) / 0.8) : 1);
      });
      const v = svis ? 17 : Math.round(Math.max(20, Math.min(30, D.W * 0.0185))),
        xs = x + (svis ? 2 : w / 2),
        s = D.titul(jm, xs, y - (svis ? 19 : 46), v, { zar: svis ? 'left' : 'center', a });
      if (svis) D.napis(kolik, x + w - 2, y - 18, 14.5, { zar: 'right', a, barva: '#a9d8ff' });
      else D.napis(kolik, xs, y - 46 + v * 1.02, 16.5, { zar: 'center', a, barva: '#a9d8ff' });
      void s;
    });
    D.napis('každá tečka je jeden vodík, modré jsou těžké', D.W / 2, D.B - (svis ? 22 : 10), svis ? 12.5 : 15.5, {
      zar: 'center',
      a: 0.9 * hl(sat((tf - 3.6) / 1)),
      barva: '#cfe2f6',
    });
  }
  return { draw: (t, f, tf) => (f === 'srovnani' ? srovnani(t, tf) : pec(t, tf)) };
}

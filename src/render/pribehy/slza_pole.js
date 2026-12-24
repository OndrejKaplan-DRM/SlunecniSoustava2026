// Soustava 200 – P14 Slza (3.2): vodíky ve skutečném poměru (F-VES-02). V misce je opravdu 40 000 kuliček, každá je jeden vodík
// a modré jsou těžké (deuterium): po peci prvních minut asi 25 na milion (Cooke 2018: 2,527 · 10⁻⁵, tedy 1 ze 40 000), v oceánu
// i ve slze 155,76 na milion (Hagemann 1970: 1 z 6 420 a 6 ze 40 000). Kuličky jsou nasypané výpočtem a vykreslené předem
// (tools/ilustrace/miska.py), polohy modrých v obraze jsou v src/data/misky.json.
import DM from '../../data/misky.json';
import { dio } from './dio.js';
import { obr } from './obrazky.js';
import { TAU, hl, sat, mix } from './bunka_kresba.js';

const MODRA = '96,190,255';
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

/* scéna: „pec“ = miska po peci (1 ze 40 000), „srovnani“ = táž miska vedle slzy (6 ze 40 000) */
export function createPole(K) {
  const D = dio(K),
    POMER = DM.pomer;
  const nadpis = (txt, pod, x, y, a) => {
    const v = D.tel ? 20 : Math.round(Math.max(22, Math.min(34, D.W * 0.0205)));
    D.titul(txt, x, y, v, { zar: 'center', a });
    D.napis(pod, x, y + v * 1.05, D.tel ? 13.5 : 16.5, { zar: 'center', a, barva: '#a9d8ff' });
  };
  /* miska se středem v bodě x, y; w = šířka obrazu; vrací polohy modrých [x, y, poloměr] */
  function miska(M, x, y, w, a = 1, detail = 0) {
    const g = D.g,
      h = w / POMER,
      im = obr(M.jm);
    if (!im || a <= 0) return [];
    /* odlesk pod miskou: tmavá deska, na které stojí */
    const sy = y + h * 0.36,
      G = g.createRadialGradient(x, sy, w * 0.12, x, sy, w * 0.56);
    G.addColorStop(0, `rgba(0, 5, 14, ${0.75 * a})`);
    G.addColorStop(0.72, `rgba(0, 5, 14, ${0.5 * a})`);
    G.addColorStop(1, 'rgba(0, 5, 14, 0)');
    g.save();
    g.translate(0, sy * (1 - 0.36));
    g.scale(1, 0.36);
    g.fillStyle = G;
    g.fillRect(x - w * 0.6, sy - w * 0.6, w * 1.2, w * 1.2);
    g.restore();
    g.globalAlpha = a;
    g.drawImage(im, x - w / 2, y - h / 2, w, h);
    const dt = detail > 0 && M.vyrez ? obr(M.jm + '_d') : null;
    if (dt) {
      const [u0, v0, u1, v1] = M.vyrez;
      g.globalAlpha = a * detail;
      g.drawImage(dt, x - w / 2 + u0 * w, y - h / 2 + v0 * h, (u1 - u0) * w, (v1 - v0) * h);
    }
    g.globalAlpha = 1;
    return M.b.map(([u, v, r]) => [x - w / 2 + u * w, y - h / 2 + v * h, r * w]);
  }
  /* začít u jednoho těžkého vodíku a odjet, až je vidět celá miska */
  function pec(t, tf) {
    tmaVody(D);
    const y0 = D.T + (D.tel ? 92 : 62),
      y1 = D.B + (D.tel ? -60 : 34),
      w = Math.min(D.W * (D.tel ? 0.98 : 0.72), (y1 - y0) * POMER),
      x = D.W / 2,
      y = D.tel ? mix(y0, y1, 0.46) : (y0 + y1) / 2,
      u = hl(sat((tf - 0.5) / 2.9)),
      z = Math.exp(mix(Math.log(4.6), 0, u)),
      [bu, bv] = DM.po.b[0],
      /* kde má modrá kulička ležet na obrazovce: na začátku uprostřed */
      bx = mix(D.W / 2, x + (bu - 0.5) * w, u),
      by = mix((D.T + D.B) / 2, y + ((bv - 0.5) * w) / POMER, u),
      M = miska(
        DM.po,
        bx - (bu - 0.5) * w * z,
        by - ((bv - 0.5) * w * z) / POMER,
        w * z,
        sat(tf / 0.5),
        sat((z - 1.12) / 0.5)
      );
    for (const [mx, my, r] of M) modry(D, mx, my - r * 0.1, Math.max(3.2, r * 1.02), t, 1, sat((tf - 2.6) / 0.8));
    nadpis('asi 1 ze 40 000', 'těžkých vodíků (deuteria) zbylo po peci', D.W / 2, D.T + 34, hl(sat((tf - 1.8) / 1)));
  }
  function srovnani(t, tf) {
    tmaVody(D);
    const svis = D.tel,
      y0 = D.T + (svis ? 20 : 98),
      y1 = D.B - (svis ? 40 : 40),
      krok = (y1 - y0) / 2,
      w = svis ? Math.min(D.W * 0.94, (krok - 52) * POMER) : Math.min(D.W * 0.455, (y1 - y0) * POMER),
      P = [
        [DM.po, svis ? D.W / 2 : D.W * 0.262, svis ? y0 + krok * 0.5 + 18 : (y0 + y1) / 2, 'po peci', '1 ze 40 000'],
        [
          DM.slza,
          svis ? D.W / 2 : D.W * 0.738,
          svis ? y0 + krok * 1.5 + 18 : (y0 + y1) / 2,
          've tvé slze',
          '6 ze 40 000',
        ],
      ];
    P.forEach(([M, x, y, jm, kolik], i) => {
      const a = hl(sat((tf - i * 0.9) / 1.2));
      miska(M, x, y, w, a).forEach(([mx, my, r], k) => {
        const b = i ? sat((tf - 1.9 - k * 0.32) / 0.4) : a;
        modry(
          D,
          mx,
          my - r * 0.1,
          Math.max(3, r * 1.1),
          t + k,
          b,
          i ? sat((tf - 1.9 - k * 0.32) / 0.8) : sat((tf - 0.6) / 0.8)
        );
      });
      const v = svis ? 17 : Math.round(Math.max(20, Math.min(30, D.W * 0.0185))),
        ty = svis ? y - w / POMER / 2 - 14 : D.T + 52;
      if (svis) {
        D.titul(jm, x - w * 0.46, ty, v, { zar: 'left', a });
        D.napis(kolik, x + w * 0.46, ty + 1, 14.5, { zar: 'right', a, barva: '#a9d8ff' });
      } else {
        D.titul(jm, x, ty, v, { zar: 'center', a });
        D.napis(kolik, x, ty + v * 1.02, 16.5, { zar: 'center', a, barva: '#a9d8ff' });
      }
    });
    D.napis('každá kulička je jeden vodík, modré jsou těžké', D.W / 2, D.B - (svis ? 18 : 14), svis ? 12.5 : 15.5, {
      zar: 'center',
      a: 0.9 * hl(sat((tf - 3.4) / 1)),
      barva: '#cfe2f6',
    });
  }
  return { draw: (t, f, tf) => (f === 'srovnani' ? srovnani(t, tf) : pec(t, tf)) };
}

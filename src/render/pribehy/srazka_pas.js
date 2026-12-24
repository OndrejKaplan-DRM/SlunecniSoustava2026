// Soustava 200 – velká srážka (P15 pocatek:srazka, P02 zeme:srazka): mladá Země a Theia podle vlastní simulace metodou SPH
// (tools/ilustrace/srazka: 25 tisíc částic, vlastní gravitace, Tillotsonova stavová rovnice, 0,89 + 0,13 hmotnosti Země, dopad 45°
// rychlostí 9,6 km/s – zadání podle Canup a Asphaug 2001). Před dotykem letí po dráze ze simulace ostré obrázky obou těles,
// od dotyku hraje pás snímků obr/p15_srazka.webp; první snímek na obrázky navazuje. Barvy žáru jsou ilustrace.
import DR from '../../data/srazka.json';
import { obr } from './obrazky.js';
import { hl, sat } from './bunka_kresba.js';
import { planeta } from './cesta_spol.js';

const SL = 5 /* sloupců v pásu */,
  SF = 768,
  VF = 432,
  N = DR.casy.length,
  TEMPO = 7.5 /* snímků pásu za sekundu */,
  H_S = 0.26; /* hodin simulace za sekundu před dotykem */
export const PAS_KONEC = (N - 1) / TEMPO;
export const PAS_POMER = SF / VF;
/* kde je v obraze Země a jak je velká (podíly šířky a výšky pásu): na začátku a na konci */
export const PAS_ZEME = { od: DR.zeme, do: DR.konec };

/* w = sekundy od dotyku (záporné před ním); x0, y0 = levý horní roh pásu, v = jeho šířka */
export function srazkaPas(D, w, x0, y0, v, a = 1) {
  const g = D.g,
    [ex, ey, er] = DR.zeme,
    zx = x0 + ex * v,
    zy = y0 + (ey * v) / PAS_POMER,
    p = sat(w / 0.13);
  if (p < 1) {
    /* poloha Theie: ze simulace, dřív než začíná, rovnoměrně po přímce */
    const c = DR.casy[0] + (w < 0 ? w * H_S : w * TEMPO * (DR.casy[1] - DR.casy[0])),
      T = DR.cas,
      n = T.length;
    let i = Math.max(0, Math.min(n - 2, Math.floor(c / (T[1] - T[0]))));
    const u = (c - T[i]) / (T[i + 1] - T[i]),
      tx = zx + (DR.x[i] + (DR.x[i + 1] - DR.x[i]) * u) * v,
      ty = zy + (DR.y[i] + (DR.y[i + 1] - DR.y[i]) * u) * v;
    D.svit(zx, zy, er * v * 1.5, '255,130,60', 0.2 * a * (1 - p));
    planeta(D, 'p15_lava', zx, zy, er * v, a);
    planeta(D, 'p15_theia', tx, ty, DR.rt * v, a);
    g.globalAlpha = 1;
  }
  const im = obr('p15_srazka');
  if (!im) return;
  if (w <= 0) {
    /* pás se na grafiku nahraje dopředu (neviditelný bod), ať obraz při dotyku neškubne */
    if (w > -1.5) g.drawImage(im, 0, 0, 1, 1, -3, -3, 1, 1);
    return;
  }
  const k = Math.min(N - 1, w * TEMPO),
    i = Math.floor(k),
    q = k - i,
    snimek = (j, al) => {
      g.globalAlpha = al * a;
      g.drawImage(im, (j % SL) * SF, Math.floor(j / SL) * VF, SF, VF, x0, y0, v, v / PAS_POMER);
    };
  snimek(i, p);
  if (q > 0.01 && i < N - 1) snimek(i + 1, p * hl(q));
  g.globalAlpha = 1;
}
/* „2 h 10 min“ od dotyku */
export function odDotyku(w) {
  const k = Math.max(0, Math.min(N - 1.001, w * TEMPO)),
    i = Math.floor(k),
    m = Math.max(0, Math.round(((DR.casy[i] + (DR.casy[i + 1] - DR.casy[i]) * (k - i) - DR.dotyk) * 60) / 5) * 5),
    h = Math.floor(m / 60);
  return `${h ? h + ' h ' : ''}${m % 60 || !h ? (m % 60) + ' min' : ''}`.trim();
}

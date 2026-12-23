// Soustava 200 – stínohra (F-SLU-10, 3.2): dějiny lidí jako papírové stíny před zářící stěnou, zatímco světlo bloudí Sluncem.
// Plátno s násobením přes pohled pod ním: čím dál od diváka, tím světlejší papír. Loutky mají skutečný pohyb lidského těla
// (tools/postavy/stinohra_p01.py: tělo MakeHuman CC0, pohyb CMU mocap), mamut je silueta z PhyloPic (Kamil S. Jaron, CC0)
// rozpohybovaná po kloubech (zvirata.py), ruce s Věstonickou venuší jsou vykreslené předem (venuse.py, blender_ruce.py; tvar
// podle fotografií originálu v Moravském zemském muzeu: výška 111 mm, šířka 43 mm). Galileo promítá obraz Slunce na papír
// (tak kreslil skvrny roku 1612; do Slunce se dalekohledem nikdy nedívá přímo). Krajiny, stromy, loďky a místnost kreslí kód.
import { prednacti } from '../../render/pribehy/obrazky.js';
import P from '../../data/stinohra.json';
import { hl, sat, nastroje } from './stinohra_nastroje.js';
import { SCENY, SOSKA } from './stinohra_obrazy.js';

const CSS = `
#pb-stin { inset: 0; width: 100%; height: 100%; z-index: 55; mix-blend-mode: multiply; opacity: 0; transition: opacity 1.1s; }
#pb-stin.on { opacity: 1; }
`; /* listy a obrázky, které obrazy potřebují (načtou se se začátkem příběhu) */
const LISTY = [...Object.keys(P).map((k) => 'stin_' + k), ...Array.from({ length: SOSKA }, (_, k) => 'stin_soska' + k)];

export function createStinohra() {
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.appendChild(st);
  const cv = document.createElement('canvas');
  cv.id = 'pb-stin';
  cv.className = 'pb';
  document.body.appendChild(cv);
  const g = cv.getContext('2d'),
    G = { m: 1, uz: false, w: 1600 };
  let N = null,
    je = null,
    t0 = 0,
    posl = 0,
    raf = 0,
    cas = 0;
  function snimek(now) {
    raf = 0;
    if (!je) return;
    raf = requestAnimationFrame(snimek);
    if (now - posl < 38) return;
    posl = now;
    const d = Math.min(window.devicePixelRatio || 1, 1.25),
      W = Math.round(innerWidth * d),
      H = Math.round(innerHeight * d);
    if (cv.width !== W || cv.height !== H) ((cv.width = W), (cv.height = H));
    /* výřez: na šířku se obraz 1600 × 900 vyplní, na výšku zůstane výška a soustředí se střed */
    G.m = Math.max(W / 1600, H / 900);
    G.w = W / G.m;
    G.uz = G.w < 900;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    const t = (now - t0) / 1000,
      u = hl(sat(t / 1.5));
    g.setTransform(G.m, 0, 0, G.m, W / 2 - 800 * G.m, H - 900 * G.m);
    /* příchod: jeviště se zvedne zespodu, jako když loutkář vystrčí loutky */
    g.translate(800, 900);
    g.rotate((1 - u) * 0.022);
    g.translate(-800, -900 + (1 - u) * 120);
    SCENY[je](g, N, G, t);
    /* zadní okraj plátna: měkké ztmavení po stranách */
    g.setTransform(1, 0, 0, 1, 0, 0);
    const v = g.createRadialGradient(W / 2, H * 0.46, Math.min(W, H) * 0.45, W / 2, H * 0.5, Math.hypot(W, H) * 0.56);
    v.addColorStop(0, 'rgba(42, 12, 3, 0)');
    v.addColorStop(1, 'rgba(42, 12, 3, 0.72)');
    g.fillStyle = v;
    g.fillRect(0, 0, W, H);
  }
  const O = {
    /* načte listy předem (volá se na začátku příběhu P01) */
    nacti: () => prednacti(...LISTY),
    ukaz(jm, rychle) {
      clearTimeout(cas);
      if (!jm || jm === '0') {
        cv.classList.remove('on');
        document.body.classList.remove('pb-stin');
        cas = setTimeout(() => (je = null), rychle ? 0 : 1200);
        if (rychle) je = null;
        return;
      }
      if (!SCENY[jm]) throw new Error('stínohra: neznámý obraz ' + jm);
      O.nacti();
      N = N || nastroje(g, G);
      const vloz = () => {
        je = jm;
        t0 = performance.now() - (rychle ? 6000 : 0);
        posl = 0;
        cv.classList.add('on');
        document.body.classList.add('pb-stin'); /* titulek leží na tmavé zemi stínohry */
        if (!raf) raf = requestAnimationFrame(snimek);
      };
      if (je && !rychle) {
        cv.classList.remove('on');
        cas = setTimeout(vloz, 620);
      } else vloz();
    },
    stav: () => je,
    prvek: cv,
  };
  return O;
}

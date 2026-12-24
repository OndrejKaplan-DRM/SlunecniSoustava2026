// Texty, které jsou zrovna vidět v příběhu (3.2): psané do obrazu (hlásí je ohlas() v src/render/pribehy/bunka_kresba.js)
// i v prvcích stránky. Hledá překryvy, texty useknuté okrajem, pruhem kina nebo oknem a příliš malé písmo.
// import { vidneTexty, vady } from './texty.mjs';  vady(await vidneTexty(page))
export const vidneTexty = (p) =>
  p.evaluate(async () => {
    window.__texty = [];
    await new Promise((r) => {
      let n = 0;
      const f = () => (++n < 4 ? requestAnimationFrame(f) : r());
      requestAnimationFrame(f);
    });
    const T = window.__texty;
    window.__texty = null;
    /* předposlední snímek je jistě celý (poslední se mohl číst uprostřed kreslení) */
    const casy = [...new Set(T.map((x) => x.k))],
      k = casy[Math.max(0, casy.length - 2)],
      texty = T.filter((x) => x.k === k).map((x) => ({ ...x, kde: 'obraz' })),
      okna = [];
    const videt = (e) => {
      let a = 1;
      for (let x = e; x && x !== document.documentElement; x = x.parentElement) {
        const c = getComputedStyle(x);
        if (c.visibility === 'hidden' || c.display === 'none') return 0;
        a *= +c.opacity;
      }
      return a;
    };
    for (const koren of document.querySelectorAll('.pb, .vy-ui')) {
      if (videt(koren) < 0.3) continue;
      const w = document.createTreeWalker(koren, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) {
        if (!n.data.trim()) continue;
        const e = n.parentElement,
          a = videt(e);
        if (a < 0.3 || e.closest('title, style, script')) continue;
        const r = document.createRange(),
          px = parseFloat(getComputedStyle(e).fontSize);
        r.selectNodeContents(n);
        for (const b of r.getClientRects())
          if (b.width > 2 && b.height > 2) {
            const m = Math.max(0, (b.height - px * 0.86) / 2);
            texty.push({
              t: n.data.trim(),
              x0: b.left,
              y0: b.top + m,
              x1: b.right,
              y1: b.bottom - m,
              px,
              a,
              kde: '#' + ((e.closest('[id]') || {}).id || '?'),
              jede: !!e.closest('.pb, .vy-ui').getAnimations({ subtree: true }).length,
            });
          }
      }
      /* okna s vlastním podkladem zakrývají obraz pod sebou */
      for (const e of [koren, ...koren.querySelectorAll('*')]) {
        const c = getComputedStyle(e),
          m = /rgba?\(([^)]+)\)/.exec(c.backgroundColor),
          kr = m ? (m[1].split(/[,/]/)[3] ?? 1) : 0,
          b = e.getBoundingClientRect();
        if (+kr > 0.5 && b.width > 40 && b.height > 20 && b.width < innerWidth * 0.98 && videt(e) > 0.3)
          okna.push({
            x0: b.left,
            y0: b.top,
            x1: b.right,
            y1: b.bottom,
            kde: '#' + (e.id || (e.closest('[id]') || {}).id),
          });
      }
    }
    const pruh = parseFloat(getComputedStyle(document.body, '::before').height) || 0;
    return { texty, okna, pruh, W: innerWidth, H: innerHeight, mob: document.body.classList.contains('mob') };
  });

const zkr = (t) => (t.length > 34 ? t.slice(0, 32) + '…' : t);
/* co z toho je vada: seznam vět pro výpis zkoušky */
export function vady({ texty, okna, pruh, W, H }) {
  const o = new Set(),
    presah = (a, b) => [Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0)];
  texty.forEach((a, i) => {
    for (const b of texty.slice(i + 1)) {
      if (a.kde !== 'obraz' && b.kde !== 'obraz') continue; /* prvky stránky mezi sebou hlídá prekryvy() */
      if (!a.vec !== !b.vec) continue; /* rukopis na papíru pod popiskem: papír leží za ním a je ztlumený */
      if (a.jede || b.jede) continue;
      const [x, y] = presah(a, b);
      if (x > 2 && y > 2.5)
        o.add(`„${zkr(a.t)}“ (${a.kde}) × „${zkr(b.t)}“ (${b.kde}) – ${Math.round(x)} × ${Math.round(y)} px`);
    }
    if (a.kde !== 'obraz' || a.vec) return;
    if (a.x0 < 2 || a.x1 > W - 2)
      o.add(`„${zkr(a.t)}“ přečnívá z obrazu (${Math.round(a.x0)}–${Math.round(a.x1)} z ${W})`);
    if (a.y0 < pruh - 1 || a.y1 > H - pruh + 1)
      o.add(
        `„${zkr(a.t)}“ je pod pruhem kina (${Math.round(a.y0)}–${Math.round(a.y1)}, obraz ${Math.round(pruh)}–${Math.round(H - pruh)})`
      );
    if (a.px < 10.9) o.add(`„${zkr(a.t)}“ má jen ${a.px.toFixed(1)} px`);
    for (const b of okna) {
      const [x, y] = presah(a, b),
        plocha = (Math.max(0, x) * Math.max(0, y)) / Math.max(1, (a.x1 - a.x0) * (a.y1 - a.y0));
      if (plocha > 0.04 && plocha < 0.96) o.add(`„${zkr(a.t)}“ je z ${Math.round(plocha * 100)} % pod oknem ${b.kde}`);
    }
  });
  return [...o];
}

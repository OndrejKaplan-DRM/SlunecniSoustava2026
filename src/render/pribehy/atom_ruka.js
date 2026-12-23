// Soustava 200 – P16: ruka na okenním skle (3.2). Sken skutečné ruky („Hand Nadia“, 3dscanservice, CC BY 4.0) vykreslený předem
// (tools/postavy/ruce_sken.py dlan) místo kresleného obrysu z 3.1. Kolem prstů se na studeném skle sráží dech a sotva znatelně dýchá; sklo
// ruku zdvojí slabým odrazem. Když příběh řekne, že je ruka skoro celá prázdná, rozplyne se do teček (jádra) a zase se složí.
import { hl, sat, TAU } from './bunka_kresba.js';
import { obr, prednacti } from './obrazky.js';

/* kde je v obrázku střed dlaně a jak široká je dlaň (vypsal render); mlha má kolem okraj 1/7 šířky */
const OB = { cx: 0.5115, cy: 0.3452, sirka: 0.3509, pomer: 1458 / 900, okraj: 64 / 450 },
  N = 5200;

export function createRuka() {
  const st = { on: false, tOn: 0, hvezdy: false, tH: -1e9 };
  let body = null;
  prednacti('p16_dlan', 'p16_mlha');
  /* tečky jen tam, kde je ruka: světlejší místa jich mají víc */
  function pripravBody(im) {
    const w = 150,
      h = Math.round(w * OB.pomer),
      c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const q = c.getContext('2d', { willReadFrequently: true });
    q.drawImage(im, 0, 0, w, h);
    const d = q.getImageData(0, 0, w, h).data;
    body = [];
    let i = 0;
    while (body.length < N && i++ < N * 40) {
      const x = Math.random() * w,
        y = Math.random() * h,
        j = ((y | 0) * w + (x | 0)) * 4,
        jas = (d[j] + d[j + 1] + d[j + 2]) / 765;
      if (d[j + 3] > 128 && Math.random() < 0.25 + jas * 1.1)
        body.push([x / w, y / h, 0.35 + jas * 0.9, Math.random() * TAU, 0.5 + Math.random()]);
    }
  }
  /* 0 = celá ruka, 1 = jen tečky */
  const podil = (now) => {
    const u = hl(sat((now - st.tH) / 2600));
    return st.hvezdy ? u : 1 - u;
  };
  return {
    zapni(on, rychle) {
      const now = performance.now();
      if (on && !st.on) st.tOn = now - (rychle ? 3000 : 0);
      st.on = on;
      if (!on) ((st.hvezdy = false), (st.tH = -1e9));
    },
    hvezdy(on, rychle) {
      if (st.hvezdy === on) return;
      st.hvezdy = on;
      st.tH = performance.now() - (rychle ? 3000 : 0);
    },
    /* jak často překreslit (ms): proměna plynule, jinak jen pomalé dýchání mlhy */
    krok: (now) => (st.hvezdy || now - st.tH < 2700 || now - st.tOn < 1200 ? 33 : 110),
    stav: () => ({ nactena: !!obr('p16_dlan'), hvezdy: st.hvezdy }),
    kresli(g, now, x, y, s) {
      const im = obr('p16_dlan'),
        ml = obr('p16_mlha');
      if (!im) return;
      const w = s / OB.sirka,
        h = w * OB.pomer,
        x0 = x - OB.cx * w,
        nab = hl(sat((now - st.tOn) / 1100)),
        /* příchod: dlaň přijede ke sklu zespodu a dosedne */
        y0 = y - OB.cy * h + (1 - nab) * h * 0.1,
        p = podil(now),
        o = OB.okraj * w;
      g.save();
      if (ml) {
        const dech = 0.5 + 0.5 * Math.sin(now / 1900);
        g.globalAlpha = nab * (0.5 + 0.34 * dech) * (1 - p * 0.8);
        g.drawImage(ml, x0 - o, y0 - o, w + 2 * o, h + 2 * o);
      }
      const a = nab * (1 - p * 0.95);
      /* sklo má dvě plochy: slabý posunutý odraz */
      g.globalAlpha = a * 0.13;
      g.drawImage(im, x0 + s * 0.05, y0 - s * 0.03, w, h);
      g.globalAlpha = a;
      g.drawImage(im, x0, y0, w, h);
      if (p > 0.01) {
        if (!body) pripravBody(im);
        g.globalCompositeOperation = 'lighter';
        const r = Math.max(1, s / 190);
        for (let i = 0; i < body.length; i++) {
          const [u, v, j, f, k] = body[i],
            q = sat(p * 1.6 - (i % 97) / 160),
            t = now / 1000;
          if (q <= 0) continue;
          const tr = 0.62 + 0.38 * Math.sin(t * k * 1.7 + f),
            dx = Math.cos(f) * (1 - q) * s * 0.05 + Math.sin(t * k * 0.6 + f) * s * 0.0035,
            dy = Math.sin(f) * (1 - q) * s * 0.05 + Math.cos(t * k * 0.5 + f) * s * 0.0035,
            ve = r * (i % 11 ? 1 : 1.9);
          g.globalAlpha = q * j * tr;
          g.fillStyle = i % 5 ? '#ffd9ae' : '#bcd4ff';
          g.fillRect(x0 + u * w + dx, y0 + v * h + dy, ve, ve);
        }
      }
      g.restore();
    },
  };
}

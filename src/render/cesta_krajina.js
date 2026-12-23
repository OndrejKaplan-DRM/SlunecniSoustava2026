// Soustava 200 – P15 Buňka, která nikdy neumřela (3.2): kusy krajiny do neměnných vrstev diorámat – zvlněný hřeben, akácie,
// tráva a silueta rostliny s přechodem barvy.
import { TAU, rng, mix } from './bunka_kresba.js';

/* zvlněný hřeben: body od kraje ke kraji */
export function hreben(x, W, m, y0, amp, sd, H, barva, ost = 1) {
  const r = rng(sd),
    f = Array.from({ length: 5 }, () => [r() * TAU, 0.6 + r()]);
  x.beginPath();
  x.moveTo(-m, H + 40);
  for (let i = -m; i <= W + m; i += 6) {
    let v = 0;
    f.forEach(([p, q], k) => (v += (Math.sin((i / W) * TAU * q * (k + 1) * 0.9 + p) / (k + 1)) * (k > 2 ? ost : 1)));
    x.lineTo(i, y0 - amp * v);
  }
  x.lineTo(W + m, H + 40);
  x.closePath();
  x.fillStyle = barva;
  x.fill();
}
/* akácie: kmen se rozvětvuje, koruna je plochý deštník z listových chomáčů */
export function akacie(x, px, py, v, sd, barva) {
  const r = rng(sd);
  x.strokeStyle = x.fillStyle = barva;
  x.lineCap = 'round';
  const vetev = (ax, ay, u, d, tl, n) => {
    const bx = ax + Math.cos(u) * d,
      by = ay + Math.sin(u) * d;
    x.lineWidth = tl;
    x.beginPath();
    x.moveTo(ax, ay);
    x.quadraticCurveTo(ax + Math.cos(u) * d * 0.4 + (r() - 0.5) * d * 0.2, ay + Math.sin(u) * d * 0.6, bx, by);
    x.stroke();
    if (n)
      for (let i = 0; i < 3; i++)
        vetev(
          bx,
          by,
          mix(u, -Math.PI / 2 + (i - 1) * 1.05, 0.75) + (r() - 0.5) * 0.3,
          d * (0.62 + r() * 0.2),
          tl * 0.62,
          n - 1
        );
    else
      for (let i = 0; i < 16; i++) {
        const w = v * (0.05 + r() * 0.06);
        x.beginPath();
        x.ellipse(
          bx + (r() - 0.5) * v * 0.24,
          by - v * 0.015 + (r() - 0.6) * v * 0.055,
          w,
          w * 0.3,
          (r() - 0.5) * 0.3,
          0,
          TAU
        );
        x.fill();
      }
  };
  vetev(px, py, -Math.PI / 2 + (r() - 0.5) * 0.25, v * 0.46, v * 0.05, 3);
}
/* jemná tráva podél čáry */
export function trava(x, W, m, y, v, sd, barva, n = 420) {
  const r = rng(sd);
  x.strokeStyle = barva;
  x.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const a = -m + r() * (W + 2 * m),
      h = v * (0.35 + r() ** 2 * 0.9),
      s = (r() - 0.5) * h * 0.7;
    x.lineWidth = 0.8 + r() * 1.3;
    x.beginPath();
    x.moveTo(a, y + 6);
    x.quadraticCurveTo(a + s * 0.2, y - h * 0.6, a + s, y - h);
    x.stroke();
  }
}

/* silueta do neměnné vrstvy: plochá, přechod shora dolů */
export function kresli(D, x, jm, px, py, v, b1, b2, zrc = 0) {
  const s = v / 1000,
    w = D.sirka(jm, 1000);
  x.save();
  x.translate(px, py);
  x.scale(zrc ? -s : s, s);
  x.translate(-w / 2, 0);
  const gr = x.createLinearGradient(0, -1000, 0, 0);
  gr.addColorStop(0, b1);
  gr.addColorStop(1, b2);
  x.fillStyle = gr;
  x.fill(D.cesta(jm), 'evenodd');
  x.restore();
}

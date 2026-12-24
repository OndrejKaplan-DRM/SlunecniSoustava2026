// Soustava 200 – hladiny vodíku jako žebřík (P17, 3.2): energie −13,6/n² ve skutečném poměru, první tři s číslem, vyšší jen tence.
// M = { x0, x1, yd, yh } (konce čar, výška nejnižší hladiny a hranice, kde už atom elektron neudrží); a(n) = krytí 0–1.
import { ohlas } from './bunka_kresba.js';

export const MODRA = [150, 205, 255];
export const vyska = (M, n) => M.yd - (1 - 1 / (n * n)) * (M.yd - M.yh);

export function kresliHladiny(D, g, M, a, osa = 1) {
  const { x0, x1, yd, yh } = M,
    xs = x0 - (D.tel ? 26 : 34);
  if (osa > 0) {
    g.globalAlpha = 0.6 * osa;
    g.strokeStyle = g.fillStyle = '#dfe8ff';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(xs, yd);
    g.lineTo(xs, yh + 6);
    g.stroke();
    g.beginPath();
    g.moveTo(xs, yh - 5);
    g.lineTo(xs - 5, yh + 8);
    g.lineTo(xs + 5, yh + 8);
    g.fill();
    g.globalAlpha = 1;
    g.save();
    g.translate(xs - (D.tel ? 13 : 16), (yd + yh) / 2);
    g.rotate(-Math.PI / 2);
    g.font = `600 ${D.tel ? 13 : 15}px "S200 Ikony", system-ui, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = `rgba(223,232,255,${0.85 * osa})`;
    g.fillText('energie', 0, 0);
    ohlas(g, 'energie', 0, 0);
    g.restore();
  }
  for (let n = 9; n >= 1; n--) {
    const y = vyska(M, n),
      k = a(n),
      velka = n <= 3;
    if (k <= 0) continue;
    g.globalCompositeOperation = 'lighter';
    for (const [q, al] of velka
      ? [
          [9, 0.12],
          [2.6, 0.95],
        ]
      : [[1, 0.34]]) {
      g.strokeStyle = `rgba(${MODRA.join(',')},${al * k})`;
      g.lineWidth = q;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(x0, y);
      g.lineTo(x0 + (x1 - x0) * k, y);
      g.stroke();
    }
    g.globalCompositeOperation = 'source-over';
    if (velka) D.titul(String(n), x1 + (D.tel ? 14 : 18), y, D.tel ? 19 : 26, { a: k });
  }
}
/* elektron na hladině: malá zářící tečka (kde v oblaku právě je, se neříká) */
export function kulicka(D, x, y, a = 1, z = 1) {
  D.svit(x, y, 24 * z, MODRA.join(','), 0.85 * a);
  D.svit(x, y, 6.5 * z, '255,255,255', a);
}

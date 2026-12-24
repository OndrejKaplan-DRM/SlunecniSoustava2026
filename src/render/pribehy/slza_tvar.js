// Soustava 200 – P14 Slza (3.2): obrys slzy pro kreslení do jejího tvaru (stejný profil jako model v tools/ilustrace/slza.py)
// a slza naplněná do části obrazem (mračno, světla). v = výška vykreslené slzy p14_kapka, [x, y] = střed obrázku.
import { obr } from './obrazky.js';

export const POMER = 1175 / 690; /* výška obrázku slzy ku šířce */
/* profil modelu převedený na podíly obrázku: změřeno z průhlednosti p14_kapka (řádek 0–1 → poloviční šířka v podílu výšky) */
export const PROFIL = [];
export function profil() {
  if (PROFIL.length) return PROFIL;
  const im = obr('p14_kapka');
  if (!im) return null;
  const w = 90,
    h = Math.round(w * POMER),
    c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const q = c.getContext('2d', { willReadFrequently: true });
  q.drawImage(im, 0, 0, w, h);
  const d = q.getImageData(0, 0, w, h).data;
  for (let y = 0; y < h; y++) {
    let a = -1,
      b = -1;
    for (let x = 0; x < w; x++)
      if (d[(y * w + x) * 4 + 3] > 128) {
        if (a < 0) a = x;
        b = x + 1;
      }
    if (a >= 0) PROFIL.push([(y + 0.5) / h - 0.5, (a - w / 2) / h, (b - w / 2) / h]);
  }
  return PROFIL;
}
/* cesta obrysu slzy na plátně; false, dokud obrázek nedorazil */
export function obrys(g, x, y, v, uz = 1) {
  const P = profil();
  if (!P) return false;
  g.beginPath();
  P.forEach(([u, a], i) => (i ? g.lineTo(x + a * v * uz, y + u * v * uz) : g.moveTo(x + a * v * uz, y + u * v * uz)));
  for (let i = P.length - 1; i >= 0; i--) g.lineTo(x + P[i][2] * v * uz, y + P[i][0] * v * uz);
  g.closePath();
  return true;
}
/* místo uvnitř slzy podle dvou čísel 0–1: s = svisle shora dolů, q = vodorovně */
export function uvnitr(x, y, v, s, q) {
  const P = profil();
  if (!P) return [x, y];
  const [u, a, b] = P[Math.min(P.length - 1, Math.floor(s * P.length))];
  return [x + (a + (b - a) * q) * v, y + u * v];
}
/* slza; plny = kreslič obsahu uvnitř obrysu (dostane [x, y, v]), pruhl = jak moc je vidět odraz krajiny,
   jm = jiný obraz téže slzy (p14_slza_casa láme místo krajiny zbytek hvězdy) */
export function slza(D, x, y, v, o = {}) {
  const { a = 1, pruhl = 1, plny, jm = 'p14_kapka' } = o,
    im = obr(jm),
    g = D.g,
    w = v / POMER;
  if (!im || a <= 0) return;
  D.svit(x + w * 0.05, y + v * 0.13, w * 1.0, '8,18,36', 0.42 * a, 'source-over');
  g.globalAlpha = a * pruhl;
  g.drawImage(im, x - w / 2, y - v / 2, w, v);
  g.globalAlpha = 1;
  if (plny) {
    g.save();
    if (obrys(g, x, y, v, 0.985)) {
      g.clip();
      g.globalAlpha = a;
      plny(x, y, v);
    }
    g.restore();
    /* lesk skla přes obsah */
    g.globalCompositeOperation = 'soft-light';
    g.globalAlpha = 0.55 * a;
    g.drawImage(im, x - w / 2, y - v / 2, w, v);
    g.globalCompositeOperation = 'source-over';
    g.globalAlpha = a;
    g.strokeStyle = 'rgba(226,240,255,0.55)';
    g.lineWidth = 1.4;
    if (obrys(g, x, y, v, 0.99)) g.stroke();
    g.globalAlpha = 1;
    D.svit(x - w * 0.28, y + v * 0.06, w * 0.14, '255,255,255', 0.35 * a);
  }
  /* odlesk Slunce patří jen k zimní krajině */
  if (jm === 'p14_kapka') D.svit(x + w * 0.196, y + v * 0.32, w * 0.12, '255,246,220', 0.75 * a * pruhl);
}

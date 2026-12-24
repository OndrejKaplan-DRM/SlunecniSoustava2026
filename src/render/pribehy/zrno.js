// Soustava 200 – jemné zrno přes celou ilustraci (3.2). Dlouhé přechody v tmavých barvách mají na běžném (8bitovém) displeji
// viditelné pruhy a kruhy; zrno o jeden až čtyři stupně jasu je rozbije, samo přitom není vidět. Kreslí se až na hotový obraz
// v bodech plátna, takže nestojí skoro nic (jeden vzorek 256 × 256 dokola).
import { rng } from './bunka_kresba.js';

let dlazdice = null;
export function posyp(g, a = 0.016) {
  if (!dlazdice) {
    dlazdice = document.createElement('canvas');
    dlazdice.width = dlazdice.height = 256;
    const q = dlazdice.getContext('2d'),
      im = q.createImageData(256, 256),
      r = rng(5);
    for (let i = 0; i < im.data.length; i += 4) im.data.set([...Array(3).fill(r() < 0.5 ? 0 : 255), r() * 255], i);
    q.putImageData(im, 0, 0);
  }
  const { width: W, height: H } = g.canvas;
  g.save();
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalAlpha = a;
  for (let y = 0; y < H; y += 256) for (let x = 0; x < W; x += 256) g.drawImage(dlazdice, x, y);
  g.restore();
}

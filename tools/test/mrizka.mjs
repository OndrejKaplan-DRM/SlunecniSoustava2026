// mřížka: node mrizka_gen.mjs out.jpg sloupce šířka "soubor|popisek" ...
import sharp from 'sharp';
const [out, C0, W0, ...T] = process.argv.slice(2);
const C = +C0,
  W = +W0,
  H = Math.round(W * 0.59) + 24;
const tiles = [];
for (let i = 0; i < T.length; i++) {
  const [f, cap = ''] = T[i].split('|');
  const img = await sharp(f)
    .resize(W, H - 24, { fit: 'contain', background: '#000' })
    .toBuffer();
  const esc = cap.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const svg = Buffer.from(
    `<svg width="${W}" height="24" xmlns="http://www.w3.org/2000/svg"><rect width="100%" height="100%" fill="#111"/><text x="6" y="17" font-family="DejaVu Sans" font-size="13" fill="#eee">${esc}</text></svg>`
  );
  tiles.push(
    { input: img, left: (i % C) * W, top: Math.floor(i / C) * H + 24 },
    { input: svg, left: (i % C) * W, top: Math.floor(i / C) * H }
  );
}
await sharp({ create: { width: W * C, height: H * Math.ceil(T.length / C), channels: 3, background: '#000' } })
  .composite(tiles)
  .jpeg({ quality: 80 })
  .toFile(out);

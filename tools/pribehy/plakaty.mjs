// Plakáty příběhů (dist/pribehy/<id>.webp, 1280 × 720) z jejich vlastních scén: Průvodce, titulní a závěrečná karta.
// GL=1 node tools/pribehy/plakaty.mjs [id…]   (potřebuje _nahled.js se scénami P01 a P02, viz tools/test/scena2d.mjs)
// Náhledovna nakreslí scénu v okně 1600 × 1098, pruhy kina (9 % nahoře a dole) se odříznou.
import { execFileSync } from 'child_process';
import fs from 'fs';
import sharp from 'sharp';
const ZABERY = {
  p01: ['svit', [['miliardy', 3]]] /* proud fotonů v ranní mlze */,
  p02: ['nadrz', [['cidla', 0.2]]] /* nádrž Super-Kamiokande, dva lidé ve člunu */,
  p14: ['hvezda', [['slza', 1.4]]] /* slza před zbytkem supernovy Cassiopeia A */,
  p15: ['rod', [['jadro', 0.5]]] /* buňka s jádrem */,
  p16: ['namesti', [['kulicka', 0.7]]] /* kulička mezi dlažebními kostkami */,
};
const chci = process.argv.slice(2),
  T = '/tmp/plakaty';
fs.mkdirSync(T, { recursive: true });
const kroky = Object.entries(ZABERY)
  .filter(([id]) => !chci.length || chci.includes(id))
  .map(([id, [sc, f]]) => [id, sc, f, '1600x1098']);
execFileSync('node', ['tools/test/scena2d.mjs', T, JSON.stringify(kroky)], {
  stdio: 'inherit',
  env: { ...process.env, GL: '1' },
});
for (const [id] of kroky) {
  const f = `dist/pribehy/${id}.webp`;
  await sharp(`${T}/${id}.jpg`)
    .extract({ left: 0, top: 99, width: 1600, height: 900 })
    .resize(1280, 720)
    .webp({ quality: 82 })
    .toFile(f);
  console.log(f, fs.statSync(f).size);
}

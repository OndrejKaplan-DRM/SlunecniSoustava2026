// Plakáty příběhů (dist/pribehy/<id>.webp, 1280 × 720) z jejich vlastních scén: Průvodce, úvod, titulní a závěrečná karta.
// GL=1 node tools/pribehy/plakaty.mjs [id…]
// P02 a P16 mají záběr na míru z Blenderu, protože jejich hrdina je v obraze scény moc nízko: tools/ilustrace/neutrina.py nadrz_p
// a dlazba.py kulicka_p, převod sharp nebo PIL na 1280 × 720 WebP 82.
// Náhledovna nakreslí scénu v okně 1600 × 1098, pruhy kina (9 % nahoře a dole) se odříznou.
import { execFileSync } from 'child_process';
import fs from 'fs';
import sharp from 'sharp';
const ZABERY = {
  /* proud fotonů v ranní mlze; plakát je o kus teplejší než scéna, na dlaždici jinak vypadá šedě */
  p01: {
    kroky: [['svit', [['miliardy', 1]]]],
    ladeni: (o) =>
      o
        .recomb([
          [1.1, 0.05, 0],
          [0.02, 0.985, 0],
          [0, 0.02, 0.83],
        ])
        .linear(1.13, -14)
        .modulate({ saturation: 1.22 }),
    svetla: 0.075,
  },
  /* slza, do které se sesypává světlo z Cassiopeie A: jasný zbytek hvězdy a slza ze dvou okamžiků téže scény */
  p14: {
    kroky: [
      ['hvezda', [['slza', 1.4]]],
      ['hvezda', [['slza', 3.5]]],
    ],
  },
  /* buňka s jádrem */
  p15: { kroky: [['rod', [['jadro', 0.5]]]] },
};
const chci = process.argv.slice(2),
  T = '/tmp/plakaty',
  dily = Object.entries(ZABERY).filter(([id]) => !chci.length || chci.includes(id)),
  vyrez = (f) => sharp(f).extract({ left: 0, top: 99, width: 1600, height: 900 });
fs.mkdirSync(T, { recursive: true });
execFileSync(
  'node',
  [
    'tools/test/scena2d.mjs',
    T,
    JSON.stringify(dily.flatMap(([id, z]) => z.kroky.map(([sc, f], i) => [id + '_' + i, sc, f, '1600x1098']))),
  ],
  { stdio: 'inherit', env: { ...process.env, GL: '1' } }
);
for (const [id, z] of dily) {
  const cil = `dist/pribehy/${id}.webp`;
  let o = await vyrez(`${T}/${id}_0.jpg`).toBuffer();
  for (let i = 1; i < z.kroky.length; i++)
    o = await sharp(o)
      .composite([{ input: await vyrez(`${T}/${id}_${i}.jpg`).toBuffer(), blend: 'lighten' }])
      .toBuffer();
  if (z.ladeni) o = await z.ladeni(sharp(o)).toBuffer();
  /* přepálené Slunce (255, 255, x) pod závojem dlaždice zezelená: jen nejsvětlejší místa dostanou méně zelené a modré */
  if (z.svetla) {
    const { data: d, info } = await sharp(o).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    for (let i = 0; i < d.length; i += 3) {
      const w = Math.max(0, Math.min(1, (d[i + 1] - 150) / 105));
      d[i + 1] *= 1 - z.svetla * w;
      d[i + 2] *= 1 - 1.6 * z.svetla * w;
    }
    o = await sharp(d, { raw: info }).png().toBuffer();
  }
  await sharp(o).resize(1280, 720).webp({ quality: 84 }).toFile(cil);
  console.log(cil, fs.statSync(cil).size);
}

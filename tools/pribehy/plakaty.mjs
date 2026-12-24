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
  /* slza před zbytkem hvězdy Cassiopeia A, který se v ní láme vzhůru nohama (stejný obraz jako ve scéně) */
  p14: { kroky: [['hvezda', [['slza', 1.0]]]], vlozka: ['dist/obr/p14_slza_casa.webp', 800, 455, 812] },
  /* buňka s jádrem */
  p15: { kroky: [['rod', [['jadro', 0.3]]]] } /* později se do rohu rozsvěcí datum */,
  /* atom vodíku z teček a jeho podpis: čtyři čáry na místech podle vlnové délky (380 až 700 nm přes šířku) */
  p17: {
    kroky: [
      [
        'zeptej',
        [
          ['tisic', 7],
          ['oblak', 1.0],
        ],
      ],
    ],
    okno: [2600, 1784, 500, 398],
    cary: [
      [151, '#7a2bff'],
      [270, '#4b3cff'],
      [531, '#19d6e6'],
      [1381, '#ff2414'],
    ],
    ladeni: (o) => o.linear(1.25, -8).modulate({ saturation: 1.15 }),
  },
};
const chci = process.argv.slice(2),
  T = '/tmp/plakaty',
  dily = Object.entries(ZABERY).filter(([id]) => !chci.length || chci.includes(id)),
  /* okno = [šířka, výška, výřez zleva, výřez shora]: větší okno = větší a jemnější postava uprostřed */
  vyrez = (f, z) =>
    sharp(f).extract({ left: z.okno ? z.okno[2] : 0, top: z.okno ? z.okno[3] : 99, width: 1600, height: 900 });
fs.mkdirSync(T, { recursive: true });
execFileSync(
  'node',
  [
    'tools/test/scena2d.mjs',
    T,
    JSON.stringify(
      dily.flatMap(([id, z]) =>
        z.kroky.map(([sc, f], i) => [id + '_' + i, sc, f, z.okno ? z.okno[0] + 'x' + z.okno[1] : '1600x1098'])
      )
    ),
  ],
  { stdio: 'inherit', env: { ...process.env, GL: '1' } }
);
for (const [id, z] of dily) {
  const cil = `dist/pribehy/${id}.webp`;
  let o = await vyrez(`${T}/${id}_0.jpg`, z).toBuffer();
  for (let i = 1; i < z.kroky.length; i++)
    o = await sharp(o)
      .composite([{ input: await vyrez(`${T}/${id}_${i}.jpg`, z).toBuffer(), blend: 'lighten' }])
      .toBuffer();
  if (z.vlozka) {
    /* [obraz s průhledností, střed x, střed y, výška]: pod ním měkký stín, ať se neztratí v jasném pozadí */
    const [f, x, y, v] = z.vlozka,
      { data, info } = await sharp(f).resize({ height: v }).toBuffer({ resolveWithObject: true }),
      stin = await sharp(
        Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><ellipse cx="${x}" cy="${y + v * 0.12}" rx="${info.width * 0.62}" ry="${v * 0.46}" fill="#02030a" opacity="0.72"/></svg>`
        )
      )
        .blur(46)
        .png()
        .toBuffer();
    o = await sharp(o)
      .composite([{ input: stin }, { input: data, left: Math.round(x - info.width / 2), top: Math.round(y - v / 2) }])
      .toBuffer();
  }
  if (z.cary) {
    /* čáry vodíku přes celý plakát: bílé jádro, barva a měkká záře */
    const pas = (w, b, a) =>
        z.cary
          .map(
            ([x, c]) => `<rect x="${x - w / 2}" y="-60" width="${w}" height="1020" fill="${b || c}" opacity="${a}"/>`
          )
          .join(''),
      vrstva = (telo, r) =>
        sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900">${telo}</svg>`))
          .blur(r)
          .png()
          .toBuffer();
    for (const v of [
      await vrstva(pas(46, null, 0.5), 38),
      await vrstva(pas(10, null, 0.9), 5),
      await vrstva(pas(3.2, '#fff', 0.85), 0.7),
    ])
      o = await sharp(o)
        .composite([{ input: v, blend: 'screen' }])
        .toBuffer();
  }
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

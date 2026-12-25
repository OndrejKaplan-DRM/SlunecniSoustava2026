// Dvanáct grafických principů × tělesa (3.3): na každém místě vykreslí snímek se vším a potom bez jednoho principu po druhém a změří,
// kolik obrazu se změní (podíl bodů s rozdílem nad 2 % jasu a průměrný rozdíl těch bodů). Nula = princip na tom místě nic nedělá.
// Použití: node tools/test/principy.mjs <složka> [id,id,…]    výstup: principy.json, principy.md a snímek každého místa (OBRAZY=1 i dvojice)
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { spustKrajinu } from './krajina_snimek.mjs';
const OUT = process.argv[2] || '/tmp/principy',
  JEN = process.argv[3] ? process.argv[3].split(',') : null,
  DIST = process.env.DIST || 'dist';
/* el = výška Slunce °, daz = odklon pohledu od Slunce °, azb = od směru k vodě °, skl = sklon pohledu ° */
const MISTA_VSE = [
  { jm: 'Země – pláž', id: 'earth', lat: 43.27, lon: 17.0, adj: 1, el: 25, azb: 65, skl: -7 },
  { jm: 'Země – mělčina', id: 'earth', lat: 43.27, lon: 17.0, adj: 1, el: 40, azb: 25, skl: -14, kvode: 5 },
  { jm: 'Země – les ráno', id: 'earth', lat: 49.05, lon: 13.55, el: 7, daz: 20, skl: 0, rano: 1 },
  { jm: 'Země – město večer', id: 'earth', lat: 50.08, lon: 14.42, el: -5, daz: 120, skl: 3 },
  { jm: 'Merkur', id: 'mercury', lat: 30, lon: 40, el: 14, daz: 110, skl: -7 },
  { jm: 'Venuše', id: 'venus', lat: 0, lon: 0, el: 40, daz: 110, skl: -7 },
  { jm: 'Měsíc', id: 'moon', lat: 26.13, lon: 3.63, el: 14, daz: 60, skl: -7 },
  { jm: 'Mars', id: 'mars', lat: 18.44, lon: 77.45, el: 10, daz: 40, skl: -5 },
  { jm: 'Phobos', id: 'phobos', lat: 1, lon: 311, el: 14, daz: 60, skl: -7 },
  { jm: 'Ceres', id: 'ceres', lat: -10.5, lon: 316, el: 14, daz: 60, skl: -7 },
  { jm: 'Io – pláň', id: 'io', lat: -18.7, lon: 150, el: 14, daz: 60, skl: -7 },
  { jm: 'Io – Loki v noci', id: 'io', lat: 12.6, lon: 51.1, adj: 1, el: -20, azb: 50, skl: -8 },
  { jm: 'Europa', id: 'europa', lat: 10, lon: 60, el: 14, daz: 60, skl: -7 },
  { jm: 'Ganymedes', id: 'ganymede', lat: 10, lon: 60, el: 14, daz: 60, skl: -7 },
  { jm: 'Kallisto', id: 'callisto', lat: 10, lon: 60, el: 14, daz: 60, skl: -7 },
  { jm: 'Titan – Huygens', id: 'titan', lat: -10.573, lon: 167.665, el: 30, daz: 60, skl: -7 },
  { jm: 'Titan – Ligeia', id: 'titan', lat: 79, lon: 112, adj: 1, el: 25, azb: 40, skl: -5, den: '2017-05-24' },
  { jm: 'Enceladus', id: 'enceladus', lat: -60, lon: 60, el: 14, daz: 60, skl: -7 },
  { jm: 'Triton', id: 'triton', lat: -10, lon: 60, el: 14, daz: 60, skl: -7 },
  { jm: 'Pluto', id: 'pluto', lat: 20, lon: 178, el: 14, daz: 60, skl: -7 },
  { jm: '67P', id: '67p', lat: 0, lon: 0, el: 14, daz: 60, skl: -7 },
];
const MISTA = MISTA_VSE.filter((m) => !JEN || JEN.includes(m.id));
const PRINCIPY = [
  ['kresba', 'Procedural Noise'],
  ['normaly', 'Normal Mapping'],
  ['drsnost', 'Roughness Map'],
  ['kouty', 'Ambient Occlusion'],
  ['stiny', 'Soft Shadows'],
  ['uvnitr', 'Subsurface Scattering'],
  ['odraz', 'Planar Reflection'],
  ['kaustiky', 'Water Caustics'],
  ['okraj', 'Fresnel Rim'],
  ['mlha', 'Volumetric Fog'],
  ['bloom', 'Emissive Bloom'],
  ['aces', 'ACES Tone Mapping'],
];
/* kde princip na tělese nemá fyzikální smysl (v tabulce ×); tečka = smysl má, ale v tomto záběru není co ukázat */
const VZDUCH = ['earth', 'venus', 'mars', 'titan'],
  /* látky, do kterých světlo vniká: vodní a dusíkový led, na Io jinovatka oxidu siřičitého, na Titanu ledové oblázky */
  LED = ['europa', 'ganymede', 'callisto', 'enceladus', 'triton', 'pluto', 'io', 'titan'],
  POD_MRAKY = ['venus', 'titan'],
  nemaSmysl = (m, k) =>
    (k === 'mlha' && !VZDUCH.includes(m.id)) ||
    (k === 'odraz' && !['earth', 'titan'].includes(m.id)) ||
    (k === 'kaustiky' && m.id !== 'earth') ||
    (k === 'stiny' && POD_MRAKY.includes(m.id)) ||
    (k === 'uvnitr' && !LED.includes(m.id) && m.id !== 'earth');
/* jen tabulka z hotového měření: node tools/test/principy.mjs <složka> tabulka */
const tabulka = (vysl) => {
  const rozpor = [],
    r = vysl.map((v) => {
      const m = MISTA_VSE.find((q) => q.jm === v.jm),
        klid = Math.max(v.klid[0], (v.zaver || [0])[0]);
      return `| ${v.jm} | ${PRINCIPY.map(([k]) => {
        const videt = v[k][0] > Math.max(0.05, 1.5 * klid);
        if (k === 'mlha' && POD_MRAKY.includes(m.id) && !videt)
          return 'opar'; /* stálý opar atmosféry vypínač nevypíná */
        if (nemaSmysl(m, k)) {
          if (videt) rozpor.push(`${v.jm} × ${k}: ${v[k][0]} %`);
          return '×';
        }
        return videt ? v[k][0].toLocaleString('cs-CZ', { maximumFractionDigits: v[k][0] < 1 ? 2 : 1 }) : '·';
      }).join(' | ')} |${klid > 0.05 ? ' neplatí, scéna se hýbala' : ''}`;
    });
  fs.writeFileSync(
    path.join(OUT, 'principy.md'),
    `| Místo | ${PRINCIPY.map((q) => q[1]).join(' | ')} |\n|${'---|'.repeat(PRINCIPY.length + 1)}\n${r.join('\n')}\n`
  );
  if (rozpor.length) console.log('ROZPOR (princip působí, kde nemá smysl): ' + rozpor.join('; '));
};
fs.mkdirSync(OUT, { recursive: true });
if (JEN && JEN[0] === 'tabulka') {
  tabulka(JSON.parse(fs.readFileSync(path.join(OUT, 'principy.json'), 'utf8')));
  process.exit(0);
}
const { page, chyby, pristan, snimek, pust, konec } = await spustKrajinu({ DIST });
const vysl = [];
for (const m of MISTA) {
  const t0 = Date.now();
  await pristan(m);
  const rozdil = (x, y) => {
      let n = 0,
        sum = 0;
      for (let k = 0; k < x.length; k += 3) {
        const d = Math.abs(x[k] - y[k]) + Math.abs(x[k + 1] - y[k + 1]) + Math.abs(x[k + 2] - y[k + 2]);
        if (d > 15) (n++, (sum += d / 3));
      }
      return [+((300 * n) / x.length).toFixed(2), n ? +(sum / n / 2.55).toFixed(1) : 0];
    },
    r = {};
  /* první snímek smí čekat na pozdní texturu nebo stavbu shaderu: základ je teprve ten, po kterém přijde stejný */
  let zaklad = await snimek(null);
  for (let k = 0; k < 8; k++) {
    const dalsi = await snimek(null);
    r.klid = rozdil(zaklad, dalsi);
    zaklad = dalsi;
    if (r.klid[0] <= 0.02) break;
  }
  /* OBRAZY=1: snímek se vším a bez každého principu zvlášť (bez černých pruhů kina), podklad pro přehled s dvojicemi */
  const uloz = (d, jm) =>
    process.env.OBRAZY &&
    sharp(d, { raw: { width: 640, height: 360, channels: 3 } })
      .extract({ left: 0, top: 33, width: 640, height: 294 })
      .jpeg({ quality: 90 })
      .toFile(path.join(OUT, `${String(vysl.length).padStart(2, '0')}_${m.id}_${jm}.jpg`));
  await uloz(zaklad, 'vse');
  for (const [k] of PRINCIPY) {
    const d = await snimek(k);
    r[k] = rozdil(zaklad, d);
    if (r[k][0] > 0.05) await uloz(d, 'bez_' + k);
  }
  /* na konci znovu základní obraz: když se od prvního liší, scéna se během měření změnila a řádek neplatí */
  const zaver = await snimek(null);
  r.zaver = rozdil(zaklad, zaver);
  if (process.env.LADENI && r.zaver[0] > 0) {
    const o = Buffer.from(zaver.map((v, k) => Math.min(255, Math.abs(v - zaklad[k]) * 6))),
      raw = { raw: { width: 640, height: 360, channels: 3 } };
    await sharp(o, raw).toFile(path.join(OUT, m.id + '_rozdil.png'));
    await sharp(zaklad, raw).toFile(path.join(OUT, m.id + '_zacatek.png'));
    await sharp(zaver, raw).toFile(path.join(OUT, m.id + '_konec.png'));
  }
  await pust();
  await page.screenshot({
    path: path.join(OUT, vysl.length + '_' + m.id + '.jpg'),
    type: 'jpeg',
    quality: 88,
    timeout: 180000,
  });
  vysl.push({ jm: m.jm, ...r });
  fs.writeFileSync(path.join(OUT, 'principy.json'), JSON.stringify(vysl, null, 1));
  console.log(m.jm.padEnd(20), ((Date.now() - t0) / 1000).toFixed(0) + ' s', JSON.stringify(r));
}
tabulka(vysl);
console.log(chyby.length ? 'CHYBY ' + [...new Set(chyby)].slice(0, 5).join(' | ') : 'bez chyb');
await konec();

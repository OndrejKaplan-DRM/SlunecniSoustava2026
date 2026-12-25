// Přehled dvanácti grafických principů pro člověka (3.3): ke každému dvojice týchž snímků bez principu a s ním, co dělá, kde na tělesech platí
// a kde ne, a nakonec změřená tabulka princip × těleso. Použití (jedno po druhém):
//   node tools/test/principy_prehled.mjs <složka> [kresba,normaly,…]     nakreslí dvojice (asi 1 min na princip)
//   node tools/test/principy_prehled.mjs <složka> pdf <principy.md>       složí PDF z hotových dvojic a tabulky z principy.mjs
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { spustKrajinu } from './krajina_snimek.mjs';
const OUT = process.argv[2] || '/tmp/prehled',
  CO = process.argv[3] || '',
  W = 960,
  H = 540,
  PRUH = 49; /* černý pruh kina nahoře a dole */
/* m = místo (viz principy.mjs), vyrez = [x, y, šířka] část snímku, když je rozdíl vidět jen zblízka */
export const KARTY = [
  {
    k: 'kresba',
    en: 'Procedural Noise',
    cs: 'kresba půdy',
    m: { id: '67p', lat: 0, lon: 0, el: 14, daz: 60, skl: -19, fov: 14 },
    kde: 'kometa 67P, půda zblízka',
    text: 'Šumem jsou počítané hřbety, krátery i rozmístění kamenů a ty jsou na obou snímcích. Vypínač ovládá jen nejjemnější vrstvu, zrno půdy, proto je rozdíl malý.',
    plati: 'na všech tělesech',
  },
  {
    k: 'normaly',
    en: 'Normal Mapping',
    cs: 'drobný reliéf',
    m: { id: '67p', lat: 0, lon: 0, el: 14, daz: 60, skl: -14, fov: 45 },
    kde: 'kometa 67P',
    text: 'Hrbolky ze skenů skutečného kamene a písku lámou světlo i tam, kde je síť terénu hladká.',
    plati: 'na všech tělesech',
  },
  {
    k: 'drsnost',
    en: 'Roughness Map',
    cs: 'lesk a mat',
    m: { id: 'triton', lat: -10, lon: 60, el: 14, daz: 30, skl: -10, fov: 50 },
    kde: 'Triton',
    text: 'Sken určuje, která zrna se lesknou a která jsou matná. Proti nízkému Slunci je to na ledu vidět nejvíc.',
    plati: 'na všech tělesech; prach Měsíce a Merkuru je skoro celý matný',
  },
  {
    k: 'kouty',
    en: 'Ambient Occlusion',
    cs: 'zastínění koutů',
    m: { id: 'titan', lat: -10.573, lon: 167.665, el: 30, daz: 60, skl: -17, fov: 15 },
    kde: 'Titan, místo přistání sondy Huygens',
    text: 'Pod kameny, mezi domy a ve spárách je méně světla z oblohy, a proto tmavší.',
    plati: 'na všech tělesech, v běžné a plné kvalitě',
  },
  {
    k: 'stiny',
    en: 'Soft Directional Shadows',
    cs: 'měkké stíny',
    m: { id: 'ceres', lat: -10.5, lon: 316, el: 14, daz: 55.5, skl: -17.5, fov: 13 },
    kde: 'Ceres, kámen v nízkém Slunci',
    text: 'Okraj stínu se rozmazává podle velikosti Slunce na obloze a vzdálenosti překážky. Vlevo jsou dřívější stíny se stejně ostrým okrajem všude.',
    plati: 'kde svítí Slunce přímo; ne na Venuši a Titanu, tam ho zakrývají mraky a opar',
  },
  {
    k: 'uvnitr',
    en: 'Subsurface Scattering',
    cs: 'světlo uvnitř látky',
    m: { id: 'ganymede', lat: 10, lon: 60, el: 14, daz: 60, skl: -8, fov: 60 },
    kde: 'Ganymed',
    text: 'Led, sníh a listí světlo propouštějí: přechod do stínu je měkčí a tenké kraje prosvítají.',
    plati: 'na ledových měsících, Plutu a Zemi; prach a kámen světlo nepropouštějí',
  },
  {
    k: 'odraz',
    en: 'Planar Reflection',
    cs: 'odraz krajiny v hladině',
    m: { id: 'earth', lat: 43.27, lon: 17.0, adj: 1, el: 25, azb: 60, skl: -2.5, fov: 22 },
    kde: 'Země, zátoka u Makarské',
    text: 'Krajina se nakreslí podruhé zrcadlovou kamerou a hladina ji odráží podle vlnek.',
    plati: 'na mořích a jezerech Země a na metanových mořích Titanu; jinde kapalina není',
  },
  {
    k: 'kaustiky',
    en: 'Water Caustics',
    cs: 'síť světla na dně',
    m: { id: 'earth', lat: 43.27, lon: 17.0, adj: 1, el: 45, azb: 25, skl: -24, kvode: 7, fov: 50 },
    kde: 'Země, mělčina u Makarské',
    text: 'Vlnky soustředí světlo Slunce do sítě, která po dně běží. Průměr světla na dně zůstává stejný.',
    plati: 'v čisté mělké vodě na Zemi; na Titanu přímé světlo Slunce k hladině nedojde',
  },
  {
    k: 'okraj',
    en: 'Fresnel Rim Light',
    cs: 'odraz na šikmých plochách',
    m: { id: 'titan', lat: 79, lon: 112, adj: 1, el: 25, azb: 55, skl: -8, fov: 45, den: '2017-05-24' },
    kde: 'Titan, břeh moře Ligeia',
    text: 'Čím šikměji se na plochu díváš, tím víc odráží oblohu a Slunce.',
    plati: 'na všech tělesech; pod světlou oblohou a na mokru nejvíc, bez vzduchu málo',
  },
  {
    k: 'mlha',
    en: 'Volumetric Fog',
    cs: 'mlha a paprsky',
    m: { id: 'earth', lat: 49.05, lon: 13.55, el: 7, daz: 14, skl: 0, rano: 1, fov: 60 },
    kde: 'Země, šumavský les ráno',
    text: 'Přízemní mlha v údolích a paprsky Slunce mezi stromy.',
    plati: 'na Zemi a s prachem na Marsu; Venuše a Titan mají stálý opar, bez vzduchu mlha není',
  },
  {
    k: 'bloom',
    en: 'Emissive Bloom',
    cs: 'záře jasných míst',
    m: { id: 'io', lat: 12.6, lon: 51.1, adj: 1, el: -20, azb: 45, skl: -7, fov: 55 },
    kde: 'Io, lávové jezero Loki v noci',
    text: 'Velmi jasná místa svítí i do svého okolí, jako v oku nebo v objektivu.',
    plati: 'u lávy na Io, oken a lamp měst a odlesků Slunce; jinde na povrchu nic nesvítí',
  },
  {
    k: 'aces',
    en: 'ACES Filmic Tone Mapping',
    cs: 'filmová tónová křivka',
    m: { id: 'enceladus', lat: -60, lon: 60, el: 14, daz: 60, skl: -7, fov: 60 },
    kde: 'Enceladus',
    text: 'Převádí skutečný rozsah jasu na obrazovku tak, aby světlá místa nevybělela. Odstíny jsou zachované víc než v čistém ACES.',
    plati: 'na všech tělesech; tmavé scény mění málo',
  },
];
fs.mkdirSync(OUT, { recursive: true });
if (CO !== 'pdf') {
  const jen = CO ? CO.split(',') : null,
    A = await spustKrajinu({ DIST: process.env.DIST || 'dist', W, H });
  for (const c of KARTY)
    if (!jen || jen.includes(c.k)) {
      const t0 = Date.now();
      await A.pristan({ ...c.m });
      const uloz = async (d, jm) => {
        const [x, y, w] = c.vyrez || [0, 0, W],
          h = Math.round((w * (H - 2 * PRUH)) / W);
        await sharp(d, { raw: { width: W, height: H, channels: 3 } })
          .extract({ left: x, top: PRUH + y, width: w, height: h })
          .jpeg({ quality: 90 })
          .toFile(path.join(OUT, `${c.k}_${jm}.jpg`));
      };
      await uloz(await A.snimek(null), 's');
      await uloz(await A.snimek(c.k), 'bez');
      await A.pust();
      console.log(c.k, ((Date.now() - t0) / 1000).toFixed(0) + ' s');
    }
  console.log(A.chyby.length ? 'CHYBY ' + [...new Set(A.chyby)].slice(0, 4).join(' | ') : 'bez chyb');
  await A.konec();
  process.exit(0);
}
/* ---------- PDF ---------- */
const { chromium } = await import('/home/claude/.npm-global/lib/node_modules/playwright/index.mjs');
const b64 = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(OUT, f)).toString('base64'),
  md = fs.readFileSync(process.argv[4], 'utf8').trim().split('\n'),
  bunky = (r) =>
    r
      .split('|')
      .slice(1)
      .map((x) => x.trim()),
  hl = bunky(md[0]).filter(Boolean),
  radky = md.slice(2).map(bunky),
  den = new Date().toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long', year: 'numeric' });
const html = `<!DOCTYPE html><html lang="cs"><meta charset="utf-8"><title>Dvanáct grafických principů – Soustava 200, verze 3.3</title><style>
@page { size: A4; margin: 12mm 11mm 12mm; }
* { box-sizing: border-box; }
body { font: 9.6pt/1.38 'Fira Sans', sans-serif; color: #1c2230; margin: 0; }
h1 { font: 600 19pt/1.15 'Fira Sans', sans-serif; margin: 0 0 1mm; }
h2 { font: 600 12.5pt/1.2 'Fira Sans', sans-serif; margin: 0 0 2mm; }
.uvod { margin: 0 0 4mm; color: #47506a; }
.k { break-inside: avoid; margin: 0 0 4.6mm; }
.k h3 { font: 600 11pt/1.25 'Fira Sans', sans-serif; margin: 0 0 1.2mm; }
.k h3 span { font-weight: 400; color: #47506a; }
.o { display: grid; grid-template-columns: 1fr 1fr; gap: 2mm; }
.o figure { margin: 0; position: relative; }
.o img { width: 100%; display: block; border-radius: 1mm; }
.o figcaption { position: absolute; left: 1.5mm; top: 1.5mm; font-size: 8pt; line-height: 1; color: #fff; background: rgba(10, 14, 24, 0.72); padding: 1.1mm 1.6mm; border-radius: 0.8mm; }
.k p { margin: 1.4mm 0 0; }
.k p b { font-weight: 500; }
table { border-collapse: collapse; width: 100%; font-size: 7.6pt; line-height: 1.25; }
th { font-weight: 500; text-align: center; vertical-align: bottom; padding: 1mm 0.6mm; border-bottom: 0.4mm solid #1c2230; }
td { text-align: center; padding: 1.05mm 0.6mm; border-bottom: 0.15mm solid #cfd5e2; }
th:first-child, td:first-child { text-align: left; white-space: nowrap; }
td.x { color: #a3abbd; }
td.v { font-weight: 500; }
.nova { break-before: page; }
.pozn { margin: 3mm 0 0; }
.pozn li { margin: 0 0 1mm; }
</style>
<h1>Dvanáct grafických principů na povrchu těles</h1>
<p class="uvod">Sluneční soustava 200, verze 3.3 zkušební, ${den}. Vždy týž okamžik a pohled: vlevo bez principu, vpravo s ním, vše ostatní zapnuté.</p>
${KARTY.map(
  (c, i) => `<div class="k"><h3>${i + 1}. ${c.en} <span>– ${c.cs} (${c.kde})</span></h3>
<div class="o"><figure><img src="${b64(c.k + '_bez.jpg')}"><figcaption>${c.k === 'stiny' ? 'dřívější stíny' : 'bez'}</figcaption></figure><figure><img src="${b64(c.k + '_s.jpg')}"><figcaption>s principem</figcaption></figure></div>
<p>${c.text} <b>Kde platí:</b> ${c.plati}.</p></div>`
).join('\n')}
<div class="nova"><h2>Kolik procent obrazu se změní, když se princip vypne</h2>
<table><tr>${hl.map((h) => `<th>${h}</th>`).join('')}</tr>
${radky
  .map(
    (r) =>
      `<tr>${r
        .slice(0, hl.length)
        .map((x, i) => `<td class="${!i ? '' : /^\d/.test(x) ? 'v' : 'x'}">${x}</td>`)
        .join('')}</tr>`
  )
  .join('\n')}</table>
<ul class="pozn"><li>Číslo závisí na záběru. Tečka (·) znamená, že princip na tělese platí, ale v tomto pohledu není co ukázat (pod 0,05 % obrazu).</li>
<li>Křížek (×): princip tam nemá fyzikální smysl – bez vzduchu mlha, bez kapaliny odraz a kaustiky, pod mraky ostré stíny, v prachu a kameni světlo uvnitř látky.</li>
<li>Měkké stíny se srovnávají s dřívějšími stíny, ne s obrazem úplně bez stínů, proto jsou jejich čísla malá.</li>
<li>„Opar“ u Venuše a Titanu je stálá součást atmosféry, vypínač mlhy ho nevypíná.</li>
<li>Měřeno v softwarovém kreslení 640 × 360 v plné kvalitě. Všech dvanáct jde v aplikaci vypnout po jednom: tajné menu → Obraz krajiny.</li></ul></div></html>`;
fs.writeFileSync(path.join(OUT, 'prehled.html'), html);
const b = await chromium.launch(),
  p = await b.newPage();
await p.setContent(html, { waitUntil: 'load' });
await p.pdf({ path: path.join(OUT, 'S200_3_3_dvanact_principu.pdf'), preferCSSPageSize: true, printBackground: true });
await b.close();
console.log('hotovo');

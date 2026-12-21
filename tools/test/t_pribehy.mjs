// Statická zkouška příběhů (3.1, npm run test:pribehy): bez prohlížeče, za vteřinu. Hlídá, že každá akce existuje a má platné
// parametry, kapitoly mají výchozí stav a zdroje, funkce jsou zapsané a každé číslo vyprávění sedí s modelem nebo pramenem.
import fs from 'fs';
import { createRequire } from 'module';
import { pathToFileURL } from 'url';
const esbuild = createRequire(process.cwd() + '/package.json')('esbuild');
const nacti = async (f) => {
  const o = `/tmp/_pb_${f.replace(/\W/g, '_')}.mjs`;
  await esbuild.build({
    entryPoints: [f],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile: o,
    logLevel: 'error',
    loader: { '.json': 'json' },
  });
  return import(pathToFileURL(o).href + '?' + Date.now());
};
let n = 0,
  bad = 0;
const ok = (c, m) => {
  n++;
  if (!c) {
    bad++;
    console.log('  CHYBA ' + m);
  }
};
const { PRIBEHY } = await nacti('src/data/pribehy/index.js'),
  { ZDROJE } = await nacti('src/data/vypravy/zdroje.js'),
  { vzorek, CLOVEK, BAZEN_J, R_KM } = await nacti('src/core/slunce_nitro.js'),
  { SCENY } = await nacti('src/ui/stinohra.js'),
  FN = JSON.parse(fs.readFileSync('tools/pribehy/funkce.json', 'utf8'));
const akce = new Set();
for (const f of [
  'src/ui/vyprava_akce.js',
  'src/ui/pribeh_akce.js',
  'src/ui/pribeh_neutrina.js',
  'src/ui/pribeh_slza.js',
])
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/^    ([a-z]+)\((?:x[^)]*)?\) \{/gm)) akce.add(m[1]);
const rozeber = (s) =>
  String(s || '')
    .split('|')
    .filter(Boolean)
    .map((x) => {
      const k = x.indexOf(':');
      return {
        n: k < 0 ? x : x.slice(0, k),
        a:
          k < 0
            ? []
            : x
                .slice(k + 1)
                .split(',')
                .filter((y) => !y.includes('=')),
        o: Object.fromEntries(
          (k < 0 ? [] : x.slice(k + 1).split(',')).filter((y) => y.includes('=')).map((y) => y.split('='))
        ),
      };
    });
const V = {
  ponor: (x) => +x.a[0] >= 0 && +x.a[0] <= 1,
  cesta: (x) => x.a[0] === 'ven' || (+x.a[0] >= 0 && +x.a[0] <= 1),
  stin: (x) => x.a[0] === '0' || !!SCENY[x.a[0]],
  tip: (x) => ['stari', 'watt', 'vysledek', 'slza', 'odpoved', '0'].includes(x.a[0]),
  sklenice: (x) => ['vezmi', 'vytahni', 'napln', 'teplota', 'vaha', 'watt', 'srovnani', '0'].includes(x.a[0]),
  mikro: (x) => ['1', 'dvojice', 'cekej', 'fuze', 'foton', '0'].includes(x.a[0]),
  nit: (x) => ['1', 'hra', 'rychle', '0'].includes(x.a[0]),
  zpet: (x) => ['start', 'slunce', 'domu'].includes(x.a[0]) || +x.a[0] > 0,
  hodiny: (x) => x.a[0] === 'slunce' || /^-?[\d.]+[rdhms]?$/.test(x.a[0]),
  rozhrani: (x) => ['1', 'vypar'].includes(x.a[0]),
  foton: (x) => x.a[0] === 'dopad',
  neutrina: (x) => ['0', '1', 'zespodu', 'pohled', 'silna'].includes(x.a[0]),
  hledacek: (x) => ['1', '0', 'hledej', 'sipka', 'dolu', 'cvak'].includes(x.a[0]),
  zeme: (x) => ['pruhledna', 'cesta', 'mista', 'japonsko', '0'].includes(x.a[0]),
  detektor: (x) => ['sk', 'uvnitr', 'zablesk', 'sno', '0'].includes(x.a[0]),
  snimek: (x) =>
    x.o.noci !== undefined
      ? +x.o.noci >= 1 && +x.o.noci <= 500
      : ['start', 'falesne', 'meritko', 'ocekavani', 'slabne', '0', 'hotovy', 'popisek', 'noc_den'].includes(x.a[0]),
  druhy: (x) => ['0', '1', '2', '3'].includes(x.a[0]),
  odhad: (x) => ['den', 'vysledek', '0'].includes(x.a[0]),
  let: (x) => x.a[0] === 'sun' || x.a[0] === 'earth',
  pristat: (x) => Math.abs(+x.a[1]) <= 90 && Math.abs(+x.a[2]) <= 180,
  chvile: (x) => Math.abs(+x.a[0]) <= 90 && !!x.o.slunce && !!x.o.od,
  /* 3.1: P14 Slza (pribeh_slza.js) */
  slza: (x) => ['1', '0'].includes(x.a[0]),
  lupa: (x) => ['slza', 'molekuly', 'deuterium', '0'].includes(x.a[0]),
  pec: (x) =>
    ['1', 'rozpinani', 'castice', 'rozbiti', 'deuterium', 'helium', 'konec', 'vysledek', '0'].includes(x.a[0]),
  hvezda: (x) => ['1', 'vybuch', '0'].includes(x.a[0]),
  mracno: (x) => ['1', 'deuterium', '0'].includes(x.a[0]),
  kolobeh: (x) => ['1', '0'].includes(x.a[0]),
  puvod: (x) => ['vodik', 'kyslik', 'kyslik_hotovo', '0'].includes(x.a[0]),
  misky: (x) => ['1', '0'].includes(x.a[0]),
  slzy: (x) => ['pocitadlo', '0'].includes(x.a[0]),
  kalendar: (x) =>
    ['1', 'dnes', 'dejiny', 'zeme', 'zpet', 'zacatek', 'kyslik', 'mracno', 'slunce', 'hvezdy', '0'].includes(x.a[0]),
};
/* obraty, které Ondřej odmítl (17. 12. 2026): novotvary, nepřesná nebo neobvyklá spojení – docs/NARATIVNI_DILY.md §2 */
const NEPSAT = [
  /zrnk\w* světla/i,
  /světeln\w+ balíč/i,
  /litr tebe/i,
  /ze dveří|^Dveře/i,
  /\bbratr/i,
  /plyn stojí/i,
  /rozdrobí/i,
  /přehoupl/i,
];
/* hotový díl má `bloky`; scénář ke schválení má `scenar` – u něj se hlídá text, zdroje a čísla, akce zatím ne (jsou návrh) */
const CEKA_RE = /(^|\|)(tip:(stari|watt|slza)|odhad:den|nit:hra|hledacek:(hledej|dolu)|druhy:[1-3])/;
for (const p of PRIBEHY.filter((x) => x.bloky || x.scenar)) {
  const navrh = !p.bloky;
  console.log(`== ${p.id} ${p.nazev}${navrh ? ' (scénář ke schválení)' : ''}`);
  ok(p.nazev && p.otazka && p.zaver && p.pro, p.id + ': chybí název, otázka, závěr nebo pro koho je');
  ok(!(p.bloky && p.scenar), p.id + ': díl má zároveň bloky i scénář');
  for (const b of p.bloky || p.scenar) {
    ok(typeof b.od === 'string', `${b.id}: chybí výchozí stav kapitoly (od)`);
    ok((b.z || []).length > 0, `${b.id}: bez zdroje`);
    for (const z of b.z || []) ok(ZDROJE[z] && ZDROJE[z].n, `${b.id}: zdroj ${z} není v zdroje.js`);
    for (const f of b.fn || [])
      ok(
        FN[f] ||
          (Array.isArray(FN.funkce) && FN.funkce.some((x) => x.id === f)) ||
          JSON.stringify(FN).includes(`"${f}"`),
        `${b.id}: funkce ${f} není ve funkce.json`
      );
    for (const r of b.r) {
      for (const x of navrh ? [] : [...rozeber(r.a), ...rozeber(r.po)]) {
        ok(akce.has(x.n), `${b.id}: neznámá akce ${x.n}`);
        if (V[x.n]) ok(V[x.n](x), `${b.id}: ${x.n}:${x.a.join(',')} má neplatný parametr`);
      }
      ok(r.t.length <= 260, `${b.id}: replika má ${r.t.length} znaků (nejvýš 260)`);
      ok(!/!/.test(r.t), `${b.id}: vykřičník v „${r.t.slice(0, 40)}“`);
      for (const z of NEPSAT) ok(!z.test(r.t), `${b.id}: odmítnutý obrat ${z} v „${r.t.slice(0, 50)}“`);
      ok(
        !/sedmdesát/.test(r.t) || !/energi/i.test(r.t),
        `${b.id}: 170 000 let platí pro fotony, ne pro energii (Stix 2003)`
      );
      for (const v of r.t.split(/(?<=[.?])\s/))
        ok(v.split(' ').length <= 30, `${b.id}: věta má ${v.split(' ').length} slov: „${v.slice(0, 50)}…“`);
      ok(!!r.ceka === CEKA_RE.test(r.a || ''), `${b.id}: čekání na posluchače nesedí s akcí „${r.a}“`);
    }
    for (const x of navrh ? [] : rozeber(b.od))
      ok(akce.has(x.n) && (!V[x.n] || V[x.n](x)), `${b.id}: výchozí stav – akce ${x.n}:${x.a.join(',')}`);
  }
}
/* totéž v textech rozhraní kolem příběhu (panel Nitro, přístroje, superkarta, Průvodce); název dílu jen z dat příběhu */
for (const f of [
  'src/ui/nitro.js',
  'src/ui/pribeh_hud.js',
  'src/ui/pribeh_akce.js',
  'src/ui/pribeh_neutrina.js',
  'src/ui/neutrina_hud.js',
  'src/ui/superkarta.js',
  'src/ui/vyprava.js',
  'src/core/slunce_nitro.js',
  'dist/index.html',
]) {
  const t = fs
    .readFileSync(f, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
  for (const z of [...NEPSAT, /Oheň, který nespěchá/i, /litr\w* člověka/i])
    ok(!z.test(t), `${f}: odmítnutý obrat ${z}`);
}
/* čísla vyprávění P01: [úsek textu, spočítaná hodnota, od, do] – každé musí ve scénáři opravdu být */
const c0 = vzorek(0),
  c = 299792.458,
  AU = 149597870.7,
  d = AU * 1.0126 /* 24. 5. 2027 */,
  txt = PRIBEHY[0].bloky.flatMap((b) => b.r.map((r) => r.t)).join(' ');
const CISLA = [
  ['Za vteřinu a půl je dál než Měsíc', 1.5 * c, 406700, 1e9, 'km, odzemí Měsíce 406 700 km'],
  ['Za dvě minuty mine dráhu Venuše', (d - 0.7233 * AU) / c / 60, 1.9, 2.6, 'min'],
  ['Za pět dráhu Merkuru', (d - 0.3871 * AU) / c / 60, 4.5, 5.7, 'min'],
  ['po osmi minutách je u Slunce', (d - R_KM) / c / 60, 8, 8.6, 'min'],
  ['pět a půl tisíce stupňů', 5772 - 273, 5400, 5600, '°C (IAU 2015)'],
  ['hluboký dvě stě tisíc kilometrů', (1 - 0.713) * R_KM, 190000, 210000, 'km'],
  ['Sto tisíc stupňů. Milion. Dva miliony', vzorek(0.714).T / 1e6, 2, 2.5, 'mil. K na dně vařící vrstvy'],
  ['Uletí sotva milimetr', vzorek(0.5).draha, 0.4, 1.4, 'mm v 0,5 R'],
  ['Skoro šestnáct milionů stupňů', c0.C / 1e6, 15.4, 16, 'mil. °C'],
  ['Přes sto padesát kilogramů', c0.kg, 150, 160, 'kg'],
  ['čtyřicet olympijských bazénů', c0.J / BAZEN_J, 37, 45, 'bazénů'],
  ['Čtvrt wattu', c0.W, 0.22, 0.29, 'W'],
  ['asi pětkrát víc tepla než litr středu', CLOVEK.W / CLOVEK.l / c0.W, 4.4, 5.6, '×'],
  ['stovky kilometrů za vteřinu', Math.sqrt((3 * 1.380649e-23 * c0.T) / 1.67262e-27) / 1000, 300, 900, 'km/s'],
  [
    'čeká miliardy let',
    ((c0.X / 1.6726e-24 / c0.eps) * ((26.73e6 / 4) * 1.602e-12)) / 3.156e7 / 1e9,
    2,
    12,
    'mld. let',
  ],
  ['Za dvě vteřiny bylo ze Slunce venku', R_KM / c, 2, 2.6, 's (ze středu na povrch)'],
  [
    'šedesát pět miliard',
    ((3.828e33 / (26.2e6 * 1.602e-12)) * 2) / (4 * Math.PI * (AU * 1e5) ** 2) / 1e9,
    60,
    70,
    'mld./cm²/s',
  ],
];
/* čísla vyprávění P02 (scénář ke schválení) – každé spočítané nezávisle z geometrie Země a z měření v pramenech (zdroje.js) */
const st = Math.PI / 180,
  RZ = 6371,
  hl =
    90 - 50.52 + 23.436 /* hloubka pod obzorem při dolní kulminaci = 90° − φ − δ, v zimě δ = −23,436° (50,52° s. š.) */,
  tok = ((3.828e33 / (26.2e6 * 1.602e-12)) * 2) / (4 * Math.PI * (AU * 1e5) ** 2) /* všechna neutrina, cm⁻² s⁻¹ */,
  B8 = 5.25e6 /* bór 8, všechny druhy (SNO 2013) */,
  /* nádrž Super-K (válec 39,3 × 41,4 m) z pohledu Slunce o půlnoci slunovratu v Kamioce (36,43° s. š.), plocha v cm² */
  hk = (90 - 36.43 + 23.436) * st,
  plocha = (Math.PI * 19.65 ** 2 * Math.sin(hk) + 2 * 19.65 * 41.4 * Math.cos(hk)) * 1e4,
  vstup =
    180 - (50.52 + 2 * hl) /* zeměpisná šířka, kde paprsek od Slunce vstoupí do Země (za pólem, na 164,8° z. d.) */,
  txt2 = (PRIBEHY.find((p) => p.id === 'p02').bloky || []).flatMap((b) => b.r.map((r) => r.t)).join(' ');
const CISLA2 = [
  ['šedesát tři stupňů pod obzorem', hl, 62.5, 63.4, '°'],
  ['jedenáct tisíc kilometrů', 2 * RZ * Math.sin(hl * st), 10500, 11500, 'km (tětiva Zemí)'],
  ['necelé čtyři setiny vteřiny', (2 * RZ * Math.sin(hl * st)) / c, 0.03, 0.0399, 's'],
  [
    'vnějším jádrem z tekutého železa',
    RZ * Math.cos(hl * st),
    1221,
    3480,
    'km od středu – mezi vnitřním a vnějším jádrem (PREM)',
  ],
  ['uprostřed Tichého oceánu', vstup, -20, 20, '° s. š. na 164,8° z. d.'],
  ['asi jedno z dvanácti tisíc', tok / B8, 11000, 13500, '×'],
  ['asi miliarda miliard neutrin', tok * plocha, 0.7e18, 1.5e18, 'za sekundu nádrží'],
  ['asi dvacet dva', 65443 / 2970, 21, 23, 'za den (SK-IV)'],
  ['necelá polovina', 2.336 / 5.25, 0.4, 0.499, '× všech druhů (SK I–IV / SNO)'],
  ['necelá polovina', 2.336 / 5.05, 0.4, 0.499, '× modelu BP2000'],
  ['jen na třetinu', 0.317, 0.28, 0.37, '× (SNO, elektronová / všechna)'],
  ['asi o tři procenta', 3.2, 2.5, 3.5, '% (SK I–IV, 2014)'],
  ['asi o tři procenta', 2.62, 2.5, 3.5, '% (SK-IV, 2024)'],
];
/* 3.1: P14 Slza stará 13,8 miliardy let (scénář ke schválení) – kalendář z Planck 2018, pec, deuterium, odhad cizích slz */
const VEK = 13.787e9,
  SEK = VEK / (365 * 86400) /* let na vteřinu kalendáře */,
  D_PEC = 2.527e-5 /* Cooke 2018 */,
  D_OCEAN = 155.76e-6 /* VSMOW, Hagemann 1970 */,
  kapka = (0.01 / 18.015) * 6.022e23 * 3 /* atomů v kapce 10 µl */,
  slzyKg = (117e9 * 25 * 365 * 2) / 1000 /* lidí × let × ml slz za den (obě oči) */,
  vodaKg = 1.386e21 /* USGS */,
  den0 = (t) => ((VEK - t) / VEK) * 365 /* kolik dní kalendáře uplynulo v době před t lety */,
  txt3 = (PRIBEHY.find((p) => p.id === 'p14').bloky || []).flatMap((b) => b.r.map((r) => r.t)).join(' ');
const CISLA3 = [
  ['asi tisíc miliard miliard atomů', kapka, 0.6e21, 1.6e21, 'atomů v kapce 10 µl'],
  ['asi jeden vodík z šesti tisíc čtyř set', 1 / D_OCEAN, 6300, 6500, '(VSMOW)'],
  ['skoro osmatřicet milionů let', VEK / 365 / 1e6, 37, 37.99, 'mil. let na den'],
  ['čtyři sta třicet sedm let', SEK, 436.6, 437.6, 'let na vteřinu'],
  ['posledních dvanácti vteřin', 5200 / SEK, 11.5, 12.49, 's (písmo asi před 5 200 lety)'],
  ['asi jedenáct minut před půlnocí', 300000 / SEK / 60, 10.5, 11.99, 'min (Homo sapiens 300 tisíc let)'],
  ['Země vznikla druhého září', den0(4.54e9), 244, 244.999, 'dní od 1. ledna (2. září = 244 až 245)'],
  ['asi šestsetkrát žhavější než střed Slunce', (Math.sqrt(0.74) * 1.1605e10) / 1.57e7, 550, 700, '× (teplota po 1 s)'],
  [
    'Po třech minutách vesmír vychladne na miliardu stupňů',
    (Math.sqrt(1.32 / 180) * 1.1605e10) / 1e9,
    0.8,
    1.3,
    'mld. K',
  ],
  ['Tři čtvrtiny vodíku, čtvrtina helia', 0.2453, 0.22, 0.27, 'podíl helia (Yp)'],
  ['Asi dvacet pět atomů na milion', D_PEC * 1e6, 24.5, 25.99, 'na milion vodíků (Cooke 2018)'],
  ['svítí jen asi deset milionů let', 9.5, 8, 11, 'mil. let (Ekström 2012, 20 M☉)'],
  [
    'Na našem kalendáři je to osmého ledna',
    den0(VEK - 295e6),
    7,
    7.999,
    'dní od 1. ledna (galaxie 290–300 mil. let, ESO 2025)',
  ],
  ['šestkrát víc, než kolik ho z pece vyšlo', D_OCEAN / D_PEC, 5.5, 6.6, '×'],
  ['kolem minus dvou set šedesáti stupňů', 10 - 273.15, -268, -253, '°C (10 K)'],
  ['asi sto sedmnáct miliard', 117.02e9, 116e9, 118e9, 'lidí (PRB 2022)'],
  ['asi bilion atomů', (kapka * slzyKg) / vodaKg, 0.3e12, 3.5e12, 'atomů z cizích slz (odhad)'],
  ['víc než čtyři a půl miliardy let', 4.567, 4.5, 5, 'mld. let (Slunce)'],
  ['třináct miliard osm set milionů let', VEK / 1e9, 13.75, 13.85, 'mld. let'],
  ['asi devět dní', 8.9, 8, 10, 'dní (van der Ent a Tuinenburg 2017: 8–10)'],
];
/* 3.1: namluvený díl (pole namluveno) musí mít nahrávku každé repliky – změna textu po namluvení = nový klíč bez nahrávky */
{
  const { klic, mluvene } = await nacti('src/core/rec.js'),
    VO = JSON.parse(fs.readFileSync('dist/vo/index.json', 'utf8'));
  for (const p of PRIBEHY.filter((x) => x.namluveno)) {
    let m = 0,
      ch = 0;
    for (const b of p.bloky || p.scenar)
      for (const r of b.r) {
        const h = klic(mluvene(r.s || r.t));
        m++;
        if (!VO[h] || !fs.existsSync(`dist/vo/${h}.mp3`)) {
          ch++;
          ok(false, `${b.id}: replika bez nahrávky (text se po namluvení změnil?): „${r.t.slice(0, 50)}“`);
        }
      }
    ok(m > 0, p.id + ': namluvený díl bez replik');
    console.log(`  ${ch ? '!!' : 'ok'}  ${p.id}: nahrávky ${m - ch}/${m}`);
  }
  /* hratelný díl má obálku v Průvodci (tools/pribehy/obalka.mjs) */
  for (const p of PRIBEHY.filter((x) => x.bloky))
    ok(fs.existsSync(`dist/pribehy/${p.id}.webp`), `${p.id}: chybí obálka dist/pribehy/${p.id}.webp`);
}
for (const [t, v, a, b, j, tx] of [
  ...CISLA.map((x) => [...x, txt]),
  ...CISLA2.map((x) => [...x, txt2]),
  ...CISLA3.map((x) => [...x, txt3]),
]) {
  ok(tx.includes(t), `číslo „${t}“ už v textu není – oprav zkoušku`);
  ok(v >= a && v <= b, `„${t}“: model dává ${v.toPrecision(4)} ${j}, čekáno ${a}–${b}`);
  console.log(`  ${v >= a && v <= b ? 'ok' : '!!'}  ${t} → ${v.toPrecision(4)} ${j}`);
}
console.log(`${n} kontrol, ${bad} chyb`);
process.exit(bad ? 1 : 0);

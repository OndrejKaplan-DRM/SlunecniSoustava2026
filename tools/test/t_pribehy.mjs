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
  { SCENY } = await nacti('src/ui/pribehy/stinohra_obrazy.js'),
  FN = JSON.parse(fs.readFileSync('tools/pribehy/funkce.json', 'utf8'));
const { SCENY: AKCE_P14 } = await nacti('src/ui/pribehy/pribeh_slza.js');
const { SCENY: AKCE_P02 } = await nacti('src/ui/pribehy/pribeh_neutrina.js');
const { AKCE_P15 } = await nacti('src/ui/pribehy/pribeh_bunka.js');
const { AKCE_P16 } = await nacti('src/ui/pribehy/pribeh_atom.js');
const { AKCE_P01 } = await nacti('src/ui/pribehy/pribeh_svit.js');
const { AKCE_P17 } = await nacti('src/ui/pribehy/pribeh_elektron.js');
const akce = new Set();
for (const f of [
  'src/ui/vyprava_akce.js',
  'src/ui/pribehy/pribeh_akce.js',
  'src/ui/pribehy/pribeh_neutrina.js',
  'src/ui/pribehy/pribeh_slza.js',
  'src/ui/pribehy/pribeh_bunka.js',
  'src/ui/pribehy/pribeh_atom.js',
  'src/ui/pribehy/pribeh_svit.js',
])
  for (const m of fs.readFileSync(f, 'utf8').matchAll(/^    ([a-z]+)\((?:x[^)]*)?\) \{/gm)) akce.add(m[1]);
for (const jm of [
  ...Object.keys(AKCE_P14),
  ...Object.keys(AKCE_P02),
  'odhad',
  'druhy',
  ...Object.keys(AKCE_P17).map((x) => x.toLowerCase()),
])
  akce.add(jm); /* scény P14, P02 a P17 se registrují v cyklu nebo z jedné funkce */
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
  tip: (x) =>
    [
      'stari',
      'watt',
      'vysledek',
      'slza',
      'odpoved',
      'bunka',
      'bunka_odpoved',
      'prazdno',
      'prazdno_odpoved',
      'elektron',
      'elektron_odpoved',
      '0',
    ].includes(x.a[0]),
  sklenice: (x) => ['vezmi', 'vytahni', 'napln', 'teplota', 'vaha', 'watt', 'srovnani', '0'].includes(x.a[0]),
  mikro: (x) => ['1', 'dvojice', 'cekej', 'fuze', 'foton', '0'].includes(x.a[0]),
  nit: (x) => ['1', 'hra', 'rychle', '0'].includes(x.a[0]),
  zpet: (x) => ['start', 'slunce', 'domu'].includes(x.a[0]) || +x.a[0] > 0,
  hodiny: (x) => x.a[0] === 'slunce' || /^-?[\d.]+[rdhms]?$/.test(x.a[0]),
  rozhrani: (x) => ['1', 'vypar'].includes(x.a[0]),
  svit: (x) => AKCE_P01.SVIT.includes(x.a[0]) /* 3.2: okno P01 (pribeh_svit.js) */,
  /* 3.2: P02 Slunce o půlnoci (pribeh_neutrina.js) */
  ...Object.fromEntries(Object.entries(AKCE_P02).map(([jm, f]) => [jm, (x) => x.a[0] === '0' || f.includes(x.a[0])])),
  druhy: (x) => ['1', '2', '3'].includes(x.a[0]),
  odhad: (x) => ['den', 'vysledek'].includes(x.a[0]),
  let: (x) => x.a[0] === 'sun' || x.a[0] === 'earth',
  pristat: (x) => Math.abs(+x.a[1]) <= 90 && Math.abs(+x.a[2]) <= 180,
  chvile: (x) => Math.abs(+x.a[0]) <= 90 && !!x.o.slunce && !!x.o.od,
  /* 3.1: P14 Slza (pribeh_slza.js) */
  ...Object.fromEntries(Object.entries(AKCE_P14).map(([jm, f]) => [jm, (x) => x.a[0] === '0' || f.includes(x.a[0])])),
  puvod: (x) => ['vodik', 'kyslik', 'kyslik_hotovo', '0'].includes(x.a[0]),
  /* 3.1: P15 Buňka (pribeh_bunka.js) */
  kuze: (x) => AKCE_P15.KUZE.includes(x.a[0]),
  jaro: (x) => AKCE_P15.JARO.includes(x.a[0]),
  rod: (x) => x.a[0] === '1' || x.a[0] === '0' || !!AKCE_P15.ROD[x.a[0]],
  pocatek: (x) => x.a[0] === '0' || !!AKCE_P15.POCATEK[x.a[0]],
  den: (x) => ['19', '5', '5-24', '0'].includes(x.a[0]),
  strom: (x) => ['1', 'ty', 'smrk', 'bakterie', 'sinice', 'kos', '0'].includes(x.a[0]),
  prolog: (x) => x.a[0] === '10',
  /* 3.1: P16 Kulička na Václaváku (pribeh_atom.js) */
  dlan: (x) => AKCE_P16.DLAN.includes(x.a[0]),
  meritko: (x) => AKCE_P16.MERITKO.includes(x.a[0]),
  atom: (x) => AKCE_P16.ATOM.includes(x.a[0]),
  folie: (x) => AKCE_P16.FOLIE.includes(x.a[0]),
  namesti: (x) => AKCE_P16.NAMESTI.includes(x.a[0]),
  cukr: (x) => AKCE_P16.CUKR.includes(x.a[0]),
  dotek: (x) => AKCE_P16.DOTEK.includes(x.a[0]),
  jupiter: (x) => AKCE_P16.JUPITER.includes(x.a[0]),
  /* 3.2: P17 Elektron není kulička (pribeh_elektron.js) */
  ...Object.fromEntries(Object.entries(AKCE_P17).map(([jm, f]) => [jm.toLowerCase(), (x) => f.includes(x.a[0])])),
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
const CEKA_RE =
  /(^|\|)(tip:(stari|watt|slza|bunka|prazdno|elektron)(?!\w)|odhad:den|nit:hra|folie:hra|noc:(hledej|dolu)|druhy:[1-3]|(spektro|balmer|pad|sterbiny|struna|zeptej|halfa):hra|zeptej:deset)/;
// 3.2: obrazy – každý soubor z dist/obr má v src/data/obrazy.js původ, kapitoly a podklady existují a soupis je čerstvý
const { OBRAZY, PODKLADY, soubory } = await nacti('src/data/obrazy.js');
{
  const zna = soubory(),
    kap = new Set(PRIBEHY.flatMap((p) => (p.bloky || p.scenar || []).map((b) => b.id))),
    uzite = new Set();
  for (const f of fs.readdirSync('dist/obr'))
    ok(zna.has(f.replace(/\.webp$/, '')), `obraz ${f} nemá původ v src/data/obrazy.js`);
  for (const f of zna) ok(fs.existsSync(`dist/obr/${f}.webp`), `obraz ${f} je v seznamu, ale ne v dist/obr`);
  for (const o of OBRAZY) {
    for (const k of o.k.split(' ').filter(Boolean)) ok(kap.has(k), `${o.co}: neznámá kapitola ${k}`);
    for (const z of o.z.split(' ').filter(Boolean)) {
      uzite.add(z);
      ok(
        PODKLADY[z] && PODKLADY[z].n && PODKLADY[z].l && PODKLADY[z].u,
        `${o.co}: podklad ${z} chybí nebo nemá licenci a adresu`
      );
    }
  }
  for (const z in PODKLADY) ok(uzite.has(z), `podklad ${z} není u žádného obrazu`);
  /* každý obraz, který scéna kreslí, musí být v její frontě načítání (createSprava obrazy) nebo v prednacti(), jinak naskočí pozdě */
  const predem = new Set(),
    kreslene = new Map();
  for (const d of ['src/render/pribehy', 'src/ui/pribehy'])
    for (const f of fs.readdirSync(d).filter((x) => x.endsWith('.js'))) {
      const s = fs.readFileSync(`${d}/${f}`, 'utf8'),
        i = s.indexOf('obrazy:'),
        pr = (s.match(/predpona: '(\w+_)'/) || [])[1],
        blok = i > 0 && pr ? s.slice(i, i + 1800).split(/uklid|\n\s*\}\)/)[0] : '';
      for (const m of blok.matchAll(/'([^']+)'/g))
        for (const t of m[1].split(/\s+/).filter(Boolean)) predem.add(t[0] === ':' ? t.slice(1) : pr + t);
      for (const m of s.matchAll(/prednacti\(([^;]*)\)|LISTY = \[([^\]]*)\]/g))
        for (const q of (m[1] || m[2]).matchAll(/'(\w+)'/g)) predem.add(q[1]);
      for (const m of s.replace(blok, '').matchAll(/'((?:p\d\d|pano)_\w+)'/g)) if (zna.has(m[1])) kreslene.set(m[1], f);
    }
  /* doběh „x += (cíl − x) · 0,05“ na snímek je na pomalém počítači pomalý (prázdný kruh místo mlhoviny): patří na něj dobeh() */
  for (const d of ['src/render/pribehy', 'src/ui/pribehy'])
    for (const f of fs.readdirSync(d).filter((x) => x.endsWith('.js')))
      for (const m of fs
        .readFileSync(`${d}/${f}`, 'utf8')
        .matchAll(/(\w+\.\w+) \+= [^;\n]*\([^;\n]* - \1\) \* (?:0\.\d+|\([^)]*0\.\d+\))/g))
        if (!m.input.slice(m.index, m.input.indexOf('\n', m.index)).includes('podil('))
          ok(false, `${f}: pohyb podle počtu snímků (${m[0].slice(0, 60)})`);
  ok(kreslene.size > 90, `nalezeno jen ${kreslene.size} kreslených obrazů`);
  for (const [j, f] of kreslene) ok(predem.has(j), `${f}: obraz ${j} se nenačítá předem`);
  const md = fs.readFileSync('zdroje/ILUSTRACE.md', 'utf8');
  for (const f of zna) ok(md.includes('`' + f + '`'), `zdroje/ILUSTRACE.md nezná ${f} (npm run obrazy)`);
}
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
  'src/ui/pribehy/pribeh_hud.js',
  'src/ui/pribehy/pribeh_akce.js',
  'src/ui/pribehy/pribeh_neutrina.js',
  'src/ui/pribehy/neutrina_hud.js',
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
/* 3.1: P15 Buňka, která nikdy neumřela (scénář ke schválení 22. 12. 2026) – data na kalendáři (1. leden = den 0, 2. září = 244,
   21. prosinec = 354) a čísla z pramenů dílu (src/data/vypravy/zdroje.js) */
const p15 = PRIBEHY.find((p) => p.id === 'p15'),
  txt4 = ((p15 && (p15.bloky || p15.scenar)) || []).flatMap((b) => b.r.map((r) => r.t)).join(' ');
const CISLA4 = [
  ['asi za měsíc', 26.5, 25, 45, 'dní obnovy pokožky (Weinstein a Van Scott 1965: 26–27)'],
  ['asi za měsíc', 39, 25, 45, 'dní obnovy pokožky (Weinstein a kol. 1984: průměr 39)'],
  ['asi před dvěma týdny', 311 / 24, 10, 18, 'dní (cyklus dělících se buněk 311 h, Weinstein a kol. 1984)'],
  ['o tři roky dřív', 1855 - 1852, 3, 3, 'roky (Remak 1852, Virchow 1855)'],
  ['V prvních dvaceti minutách', 20, 15, 25, 'min (pec z V1)'],
  ['skoro osmatřicet milionů let', VEK / 365 / 1e6, 37, 37.99, 'mil. let na den'],
  ['Země vznikne druhého září', den0(4.54e9), 244, 244.999, 'den roku (Země 4,54 mld.)'],
  ['asi jedenáct minut před půlnocí', 300000 / SEK / 60, 10.5, 11.99, 'min (Homo sapiens 300 tisíc let)'],
  ['Mezi Vánoci a Silvestrem jsou druhohory', den0(251.902e6), 357, 359.999, 'den roku (začátek druhohor, ICS)'],
  ['Mezi Vánoci a Silvestrem jsou druhohory', den0(66.04e6), 363, 364.999, 'den roku (konec druhohor, ICS)'],
  ['Dvacátého prvního prosince: ryba s nohama', den0(395e6), 354, 354.999, 'den roku (stopy 395 mil. let)'],
  ['asi tři sta devadesát pět milionů let', 395, 390, 400, 'mil. let (Niedźwiedzki a kol. 2010)'],
  ['Sedmnáctého prosince: kambrium', den0(538.8e6), 350, 350.999, 'den roku (ICS: 538,8 mil. let)'],
  ['velká jako článek tvého prstu', 2.8, 2, 4, 'cm (Shu a kol. 1999: 25–28 mm)'],
  ['Kolem čtrnáctého prosince', den0(717e6), 346, 348.999, 'den roku (začátek prvního zalednění, Hoffman 2017)'],
  ['Kolem čtrnáctého prosince', den0(635e6), 346, 348.999, 'den roku (konec druhého zalednění, Hoffman 2017)'],
  ['asi devatenáct hodin', 19, 18.5, 19.5, 'h (Mitchell a Kirscher 2023)'],
  ['skoro celý měsíc', (2e9 - 1e9) / (VEK / 365), 24, 30, 'dní kalendáře (2 až 1 miliarda let)'],
  ['miliardou šesti sty miliony let', 1.64, 1.6, 1.7, 'mld. let (Brocks a kol. 2023: nejméně 1,64)'],
  ['Kyslík, který právě vdechuješ, spotřebují hlavně mitochondrie', 90, 75, 100, '% kyslíku (Rolfe a Brown 1997)'],
  [
    'Dvacátého osmého října: Velká oxidační událost',
    den0(2.43e9),
    300,
    300.999,
    'den roku (Poulton a kol. 2021: 2,43 mld.)',
  ],
  ['Kolem jedenáctého září dojde nit', den0(4.2e9), 252, 254.999, 'den roku (LUCA 4,2 mld.)'],
  ['čtyřmi miliardami dvěma sty miliony let', 4.2, 4.09, 4.33, 'mld. let (Moody a kol. 2024)'],
  ['asi dva a půl tisíce genů', 2600, 2300, 2800, 'genů (Moody a kol. 2024: asi 2 600 bílkovin)'],
  ['Šestého září už na ní jsou oceány', den0(4.404e9), 248, 248.999, 'den roku (zirkon 4,404 mld., Wilde a kol. 2001)'],
  ['den trval jen asi pět hodin', 5, 4, 6, 'h (Canup a Asphaug 2001)'],
  [
    'jen asi čtyři dny po jejím vzniku',
    den0(4.404e9) - den0(4.54e9),
    3,
    4.5,
    'dní kalendáře (zirkon 4,404 × Země 4,54 mld.)',
  ],
  [
    'skoro čtyři sta tisíc kilometrů',
    (0.00265873 * 1.495978707e8) / 1e3,
    380,
    399.9,
    'tisíc km (JPL Horizons, 28. 5. 2027 4:30 UT, z okna)',
  ],
  ['poprvé na víc než padesát milionů let', 717 - 659, 50, 70, 'mil. let (Hoffman a kol. 2017)'],
  ['Na Vánoce přijde největší vymírání', den0(251.902e6), 357, 359.999, 'den roku (24.–26. prosinec)'],
  ['asi čtyři druhy z pěti', 81, 75, 85, '% mořských druhů (Stanley 2016)'],
  ['Třicátého prosince dopadne planetka', den0(66.04e6), 363, 363.999, 'den roku (Renne a kol. 2013)'],
  ['za víc než čtyři miliardy let', 4.2, 4.0, 4.5, 'mld. let (LUCA, Moody a kol. 2024)'],
  ['o necelé čtyři centimetry za rok', 3.83, 3.5, 3.99, 'cm za rok (laserová měření)'],
  [
    'Zhruba tak rychle, jak ti rostou nehty',
    (3.47 * 12) / 10 / 3.83,
    0.8,
    1.25,
    '× (nehty 4,16 cm za rok, Yaemsiri a kol. 2010)',
  ],
  ['před skoro čtyřmi sty miliony let', 388, 370, 399.9, 'mil. let (střední devon, Wells 1963)'],
  ['kolik dní měl tehdy rok. Asi čtyři sta', 400, 395, 410, 'dní (Wells 1963)'],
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
  /* hratelný díl má obálku v Průvodci (tools/pribehy/plakaty.mjs) */
  for (const p of PRIBEHY.filter((x) => x.bloky))
    ok(fs.existsSync(`dist/pribehy/${p.id}.webp`), `${p.id}: chybí obálka dist/pribehy/${p.id}.webp`);
}
/* 3.1: P16 Kulička na Václaváku (scénář ke schválení 22. 12. 2026) – čísla z pramenů dílu (src/data/vypravy/zdroje.js) */
const p16 = PRIBEHY.find((p) => p.id === 'p16'),
  txt5 = ((p16 && (p16.bloky || p16.scenar)) || []).flatMap((b) => b.r.map((r) => r.t)).join(' ');
const A0 = 52.917721e-12 /* Bohrův poloměr, CODATA 2018 */,
  RP = 0.8409e-15 /* poloměr protonu, CODATA 2018 */,
  RHO_J = 2.3e17 /* hustota jader kg/m³, OpenStax 10.1 */,
  RHO_T = 1060 /* hustota měkké tkáně kg/m³ */,
  LIDE = 8.2e9 /* OSN 2024 */,
  M_LIDE = LIDE * 55 /* kg: dospělí průměrně 62 kg (Walpole 2012), s dětmi asi 55 kg */,
  AU_M = 1.495978707e11,
  NEPTUN = 30.07 * AU_M /* velká poloosa, NASA fact sheet */,
  D_SLUNCE = 1392700e3;
const CISLA5 = [
  ['kolem deseti centimetrů', 10, 7, 12, 'cm (dlaň, řád 10⁻¹ m)'],
  ['asi setinu milimetru', 0.01, 0.007, 0.03, 'mm (buňky pokožky 10–30 µm)'],
  ['dvě miliontiny milimetru', 2e-6, 1.8e-6, 2.2e-6, 'mm (DNA 20 Å, Watson a Crick 1953)'],
  ['desetinu miliardtiny metru', 2 * A0, 0.8e-10, 1.2e-10, 'm (průměr atomu vodíku 2 a₀)'],
  ['devatenáct set devět', 1909, 1909, 1909, '(Geiger a Marsden 1909)'],
  ['dvěstěkrát tenčí než list papíru', 0.1 / 0.0004, 150, 300, '× (fólie 0,00004 cm, papír asi 0,1 mm)'],
  ['jedna z dvaceti tisíc', 20000, 20000, 20000, '(Rutherford 1911)'],
  ['po víc než pětadvaceti letech', 1936 - 1909, 26, 30, 'let (pokus 1909, přednáška 1936)'],
  ['devatenáct set jedenáct', 1911, 1911, 1911, '(Rutherford 1911)'],
  ['sedm set padesát metrů', 750, 750, 750, 'm (prague.eu)'],
  ['kulička asi centimetrová', (750 / ((2 * A0) / (2 * RP))) * 100, 0.8, 1.5, 'cm (750 m : 62 930)'],
  ['asi pět biliardtin', RHO_T / RHO_J, 3e-15, 6e-15, 'objemu (tkáň 1 060 kg/m³, jádra 2,3·10¹⁷ kg/m³)'],
  [
    'velké asi jako jedna bakterie',
    Math.cbrt((0.006 * 70) / RHO_J) * 1e6,
    0.5,
    3,
    'µm hrana (ruka 0,6 % ze 70 kg, Winter 2009)',
  ],
  ['víc než osm miliard', LIDE / 1e9, 8, 8.6, 'miliardy lidí (OSN 2024)'],
  ['asi pět set miliard kilogramů', M_LIDE, 4e11, 6e11, 'kg (lidstvo)'],
  ['do kostky cukru', (M_LIDE / RHO_J) * 1e6, 1, 4, 'cm³ (kostka cukru 2–3 cm³)'],
  ['čtrnáct řádů', Math.log10(0.1 / 1e-15), 14, 14, 'řádů (dlaň 10⁻¹ m, jádro 10⁻¹⁵ m)'],
  ['až za dráhu Neptunu', 1e13 / NEPTUN, 1.5, 3, '× dráha Neptunu (10¹³ m = 67 AU)'],
  ['asi šest a půl tisíckrát', (2 * NEPTUN) / D_SLUNCE, 6000, 7000, '× (průměr dráhy Neptunu : průměr Slunce)'],
  ['asi šedesát tři tisíckrát', A0 / RP, 60000, 66000, '× (průměr atomu vodíku : průměr protonu)'],
  [
    'asi šest set padesát milionů kilometrů',
    (4.36542 * AU_M) / 1e9,
    630,
    670,
    'mil. km (Jupiter, Horizons 15. 2. 2027)',
  ],
  ['atomů víc, než je hvězd', (0.006 * 7e27) / 1e24, 1, 1000, '× (atomy ruky : nejvyšší odhad hvězd 10²⁴, ESA)'],
  [
    'Marsdenovi bylo tehdy dvacet let',
    1909 - 1889,
    20,
    20,
    'let (Marsden nar. 19. 2. 1889, Te Ara; článek Geigera a Marsdena květen 1909)',
  ],
  ['přes sedm tisíckrát těžší než elektron', 7294.3, 7000, 7500, '× (částice alfa : elektron)'],
  [
    'asi jako pingpongový míček',
    (750 / (1.3e-10 / 7e-15)) * 100,
    3,
    5,
    'cm (zlato: jádro 7 fm, atom 0,13 nm, HyperPhysics; míček 4 cm)',
  ],
  ['skoro dva tisíckrát těžší', 1836.15, 1700, 2000, '× (proton : elektron)'],
];
/* 3.2: P17 Elektron není kulička (scénář schválený 24. 12. 2026) – čáry z Rydbergovy konstanty, pád elektronu z klasické fyziky */
const p17 = PRIBEHY.find((p) => p.id === 'p17'),
  txt6 = ((p17 && (p17.bloky || p17.scenar)) || []).flatMap((b) => b.r.map((r) => r.t)).join(' ');
const R_H = 10967758.3 /* m⁻¹, Rydbergova konstanta vodíku (CODATA 2018) */,
  cara = (m) => 1e9 / (R_H * (1 / 4 - 1 / (m * m))) / 1.000277 /* nm ve vzduchu */,
  R_E = 2.8179403e-15 /* klasický poloměr elektronu, m */,
  PAD = A0 ** 3 / (4 * R_E ** 2 * 299792458) /* s (Olsen a McDonald) */,
  LY_M42 = 390 * 3.26156; /* Maíz Apellániz a kol. 2022 */
const CISLA6 = [
  ['Šest set padesát šest, čtyři sta osmdesát šest', cara(3), 656, 656.6, 'nm (Hα)'],
  ['čtyři sta osmdesát šest', cara(4), 485.9, 486.4, 'nm (Hβ)'],
  ['čtyři sta třicet čtyři', cara(5), 433.8, 434.3, 'nm (Hγ)'],
  ['čtyři sta deset nanometrů', cara(6), 409.9, 410.4, 'nm (Hδ)'],
  ['Sedmička ukáže na čáru', cara(7), 396.8, 397.2, 'nm (Hε, na kraji viditelného světla)'],
  ['Je mu šedesát let', 1885 - 1825, 59, 60, 'let (Balmer nar. 1. 5. 1825)'],
  ['až patnáct let po jeho smrti', 1913 - 1898, 15, 15, 'let (Bohr 1913, Balmer † 12. 3. 1898)'],
  ['šestnáct biliontin sekundy', PAD * 1e12, 15, 16.5, 'ps (a₀³ / 4 r_e² c)'],
  ['necelého půl centimetru', PAD * 299792458 * 100, 0.4, 0.499, 'cm (světlo za dobu pádu)'],
  ['devatenáct set šest', 1906, 1906, 1906, '(Nobelova cena J. J. Thomson)'],
  ['devatenáct set třicet sedm', 1937, 1937, 1937, '(Nobelova cena G. P. Thomson)'],
  ['devatenáct set osmdesát devět', 1989, 1989, 1989, '(Tonomura a kol.)'],
  ['průměrně sto padesát kilometrů', 150, 150, 150, 'km (Tonomura a kol. 1989, s. 119)'],
  ['metr a půl', 1.5, 1.5, 1.5, 'm (Tonomura a kol. 1989, s. 119)'],
  ['asi třináct set světelných let', LY_M42, 1250, 1350, 'světelných let (Gaia EDR3)'],
  ['Pražský hrad ještě nestál', 2027 - LY_M42, 600, 879, 'rok, kdy světlo vyletělo (Hrad kolem roku 880)'],
  ['i na tisíc světelných let', LY_M42 / 1000, 1, 1.4, '× tisíc světelných let'],
];
for (const [t, v, a, b, j, tx] of [
  ...CISLA.map((x) => [...x, txt]),
  ...CISLA2.map((x) => [...x, txt2]),
  ...CISLA3.map((x) => [...x, txt3]),
  ...CISLA4.map((x) => [...x, txt4]),
  ...CISLA5.map((x) => [...x, txt5]),
  ...CISLA6.map((x) => [...x, txt6]),
]) {
  ok(tx.includes(t), `číslo „${t}“ už v textu není – oprav zkoušku`);
  ok(v >= a && v <= b, `„${t}“: model dává ${v.toPrecision(4)} ${j}, čekáno ${a}–${b}`);
  console.log(`  ${v >= a && v <= b ? 'ok' : '!!'}  ${t} → ${v.toPrecision(4)} ${j}`);
}
console.log(`${n} kontrol, ${bad} chyb`);
process.exit(bad ? 1 : 0);

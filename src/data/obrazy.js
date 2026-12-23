// Soustava 200 – odkud jsou obrazy v příbězích (3.2). Jediný seznam: ukazuje ho 📚 v příběhu, zdroje/ILUSTRACE.md se z něj
// tvoří (npm run obrazy) a zkouška příběhů hlídá, že v něm je každý soubor z dist/obr a že každá kapitola zná své podklady.

/* cizí podklady: n = název a autor, l = licence nebo podmínky, u = adresa (ověřené 23. 12. 2026) */
export const PODKLADY = {
  ph_spruit: { n: 'Panorama Spruit Sunrise, Greg Zaal, Poly Haven', l: 'CC0', u: 'https://polyhaven.com/a/spruit_sunrise' },
  ph_stierberg: { n: 'Panorama Stierberg Sunrise, Grzegorz Wronkowski, Poly Haven', l: 'CC0', u: 'https://polyhaven.com/a/stierberg_sunrise' },
  ph_umhlanga: { n: 'Panorama Umhlanga Sunrise, Greg Zaal, Poly Haven', l: 'CC0', u: 'https://polyhaven.com/a/umhlanga_sunrise' },
  ph_monbachtal: { n: 'Panorama Monbachtal Riverbank, Andreas Mischok, Poly Haven', l: 'CC0', u: 'https://polyhaven.com/a/monbachtal_riverbank' },
  ph_les: { n: 'Panorama Snowy Forest Path 02, Oliksiy Yakovlyev, Poly Haven', l: 'CC0', u: 'https://polyhaven.com/a/snowy_forest_path_02' },
  ph_jaro: { n: 'Panorama Immenstädter Horn, Andreas Mischok, Poly Haven', l: 'CC0', u: 'https://polyhaven.com/a/immenstadter_horn' },
  ph_snih: { n: 'Panorama Snowy Hillside, Andreas Mischok, Poly Haven; na noc přesvícené', l: 'CC0', u: 'https://polyhaven.com/a/snowy_hillside' },
  dkist: { n: 'Povrch Slunce: film dalekohledu Inouye (DKIST) z 10. 12. 2019, NSO/AURA/NSF', l: 'CC BY 4.0', u: 'https://nso.edu/telescopes/dkist/first-light-full-field-movie/' },
  sdo: { n: 'Koróna Slunce 23. 12. 2026 ve 13:06 UT (17,1 nm): NASA/SDO a vědecké týmy AIA, EVE a HMI', l: 'volné dílo', u: 'https://sdo.gsfc.nasa.gov/data/' },
  ruka_dlan: { n: '3D sken „Hand Nadia“, 3dscanservice, Sketchfab', l: 'CC BY 4.0', u: 'https://sketchfab.com/3d-models/hand-nadia-40f791e5bb8b469d8c196255f9198068' },
  ruka_uchop: { n: '3D sken „Hand“, sk1kko, Sketchfab', l: 'CC BY 4.0', u: 'https://sketchfab.com/3d-models/hand-0ff4e44f1e5a4553adec13d308b9ca72' },
  mamut: { n: 'Kostra mamuta srstnatého USNM 23792 (3D sken), Smithsonian Institution', l: 'CC0', u: 'https://3d.si.edu/' },
  makehuman: { n: 'Postavy lidí: MakeHuman, síť hm08 a kůže', l: 'CC0', u: 'http://www.makehumancommunity.org/' },
  cmu: { n: 'Pohyby postav: Carnegie Mellon University Motion Capture Database', l: 'volné užití', u: 'http://mocap.cs.cmu.edu/' },
  dem: { n: 'Výšky hory Ikenojama: AWS Terrain Tiles (Mapzen, SRTM a další)', l: 'volná data s uvedením zdrojů', u: 'https://registry.opendata.aws/terrain-tiles/' },
  weic_casa: {
    n: 'Kasiopeja A: NASA, ESA, CSA, STScI, D. Milisavljevic (Purdue University), T. Temim (Princeton University), I. De Looze (University of Gent)',
    l: 'CC BY 4.0',
    u: 'https://esawebb.org/images/weic2330a/',
  },
  weic_wr124: { n: 'Hvězda WR 124: NASA, ESA, CSA, STScI, Webb ERO Production Team', l: 'CC BY 4.0', u: 'https://esawebb.org/images/weic2307a/' },
  weic_cham: {
    n: 'Mračno Chamaeleon I: NASA, ESA, CSA a M. Zamani (ESA/Webb); F. Sun (Steward Observatory), Z. Smith (Open University) a tým Ice Age ERS',
    l: 'CC BY 4.0',
    u: 'https://esawebb.org/images/weic2303a/',
  },
  eso_galaxie: {
    n: 'Galaxie JADES-GS-z14-0: ALMA (ESO/NAOJ/NRAO)/S. Carniani a kol./S. Schouws a kol./JWST: NASA, ESA, CSA, STScI, B. Robertson, B. Johnson, S. Tacchella, P. Cargile',
    l: 'CC BY 4.0',
    u: 'https://www.eso.org/public/images/eso2507a/',
  },
  eso_hltau: { n: 'Disk kolem hvězdy HL Tauri: ALMA (ESO/NAOJ/NRAO)', l: 'CC BY 4.0', u: 'https://www.eso.org/public/images/eso1436a/' },
  wmap: { n: 'Mapa reliktního záření: družice WMAP, 9 let měření, NASA/WMAP Science Team', l: 'volné dílo', u: 'https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_get.html' },
  bentley: { n: 'Sněhové vločky: Wilson Bentley, 1902', l: 'volné dílo', u: 'https://commons.wikimedia.org/wiki/File:SnowflakesWilsonBentley.jpg' },
  obloha: { n: 'Snímky galaxií a mlhovin ze scén „Objekty na obloze“ (ESO, ESA/Hubble)', l: 'CC BY 4.0', u: 'https://www.eso.org/public/images/' },
  koral: {
    n: 'Devonský korál Heliophyllum halli YPM IP 009158, foto Susan H. Butts, Yale Peabody Museum',
    l: 'CC0',
    u: 'http://collections.peabody.yale.edu/search/Record/YPM-IP-009158',
  },
  modra: { n: 'Země: NASA Blue Marble Next Generation, R. Stöckli, NASA Earth Observatory', l: 'volné dílo', u: 'https://earthobservatory.nasa.gov/features/BlueMarble' },
  mesic: { n: 'Měsíc: CGI Moon Kit, NASA Scientific Visualization Studio (LROC WAC, LOLA)', l: 'volné dílo', u: 'https://svs.gsfc.nasa.gov/4720' },
  noc_zeme: { n: 'Noční světla: Black Marble 2016, NASA Earth Observatory (M. Román, NASA GSFC; Suomi NPP VIIRS)', l: 'volné dílo', u: 'https://earthobservatory.nasa.gov/features/NightLights' },
  phylopic: { n: 'Siluety živočichů a rostlin: PhyloPic, autoři jmenovitě v zdroje/ILUSTRACE.md', l: 'CC0 a volná díla', u: 'https://www.phylopic.org/' },
  dna: { n: 'Atomy DNA: struktura 1BNA, Drew a kol. 1981, RCSB PDB', l: 'CC0', u: 'https://www.rcsb.org/structure/1BNA' },
  osm: { n: 'Domy a ulice Prahy: © přispěvatelé OpenStreetMap', l: 'ODbL', u: 'https://www.openstreetmap.org/copyright' },
  sidla: { n: 'Rozložení lidí na Zemi: Natural Earth, 10m Populated Places', l: 'volné dílo', u: 'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/' },
};

/* obrazy: s = soubory dist/obr/<jméno>.webp, k = kapitoly, co = co na nich je, z = cizí podklady (nic = celé vlastní), jak = nástroj */
export const OBRAZY = [
  { s: 'p01_svit p01_svit_m', k: 'p01.okno p01.zpatky p01.odpoved p01.neutrino', co: 'ranní krajina za oknem', z: 'ph_spruit', jak: 'ilustrace/foto.py svit' },
  { s: 'p01_noc', k: 'p01.neutrino', co: 'tatáž krajina o půlnoci', z: 'ph_spruit', jak: 'ilustrace/foto.py noc' },
  { s: 'p01_palec', k: 'p01.neutrino', co: 'palec proti Slunci', z: 'ruka_dlan', jak: 'postavy/ruce_sken.py nehty' },
  { s: 'p01_clovek', k: 'p01.sklenice', co: 'člověk, který hřeje víc než litr Slunce', z: 'makehuman', jak: 'postavy/telo.py' },
  { s: 'stin_dite stin_divka stin_dozorce stin_galileo stin_lovec1 stin_lovec2 stin_muz stin_narozeni stin_stary stin_tahac1 stin_tahac2 stin_zena', k: 'p01.ven', co: 'stínohra: lidé', z: 'makehuman cmu', jak: 'postavy/stinohra_p01.py' },
  { s: 'stin_mamut', k: 'p01.ven', co: 'stínohra: mamut podle kostry z muzea', z: 'mamut', jak: 'postavy/mamut.py' },
  { s: 'stin_soska0 stin_soska1 stin_soska2 stin_soska3 stin_soska4 stin_soska5 stin_soska6 stin_soska7', k: 'p01.ven', co: 'ruce modelují Věstonickou venuši', z: 'ruka_uchop', jak: 'postavy/ruce_sken.py soska' },
  { s: '', k: 'p01.zpatky p01.zvon p01.dolu', co: 'povrch Slunce zblízka (dist/maps/granule_*.webp)', z: 'dkist', jak: 'slunce/granulace.py' },

  { s: 'pano_noc', k: 'p02.pulnoc p02.snimek p16.dlan p16.prazdno p16.nahoru', co: 'zimní noc za oknem', z: 'ph_snih', jak: 'ilustrace/noc.py' },
  { s: 'pano_nic', k: '', co: 'náhradní panorama bez krajiny', z: '', jak: 'ilustrace/noc.py' },
  { s: 'p02_slunce', k: 'p02.pulnoc p02.zeme p02.podezreli p02.kanada', co: 'Slunce skrz Zemi', z: 'sdo', jak: 'ilustrace/foto.py slunce_sdo' },
  { s: 'p02_rez p02_rez_mista', k: 'p02.zeme p02.snimek', co: 'Země v řezu podle modelu PREM', z: 'modra', jak: 'ilustrace/neutrina_zeme.py rez' },
  { s: 'p02_hora', k: 'p02.detektor', co: 'hora Ikenojama v řezu s nádrží', z: 'dem', jak: 'ilustrace/nastenka.py hora' },
  { s: 'p02_nadrz p02_nadrz_t', k: 'p02.detektor p02.expozice p02.nesedi p02.kanada', co: 'nádrž Super-Kamiokande zevnitř', z: '', jak: 'ilustrace/neutrina.py nadrz' },
  { s: 'p02_homestake', k: 'p02.nesedi', co: 'Davisova nádrž v dole Homestake', z: '', jak: 'ilustrace/neutrina.py homestake' },
  { s: 'p02_deska', k: 'p02.podezreli', co: 'korková nástěnka', z: '', jak: 'ilustrace/nastenka.py nastenka' },
  { s: 'p02_koule', k: 'p02.kanada', co: 'detektor SNO', z: '', jak: 'ilustrace/neutrina.py koule' },

  { s: 'p14_zima p14_zima_m p14_obloha', k: 'p14.pohreb p14.domov', co: 'zimní krajina za oknem', z: 'ph_stierberg', jak: 'ilustrace/foto.py zima' },
  { s: 'p14_kapka p14_kapky', k: 'p14.pohreb p14.lupa p14.odpoved p14.domov', co: 'slza a rosa na skle', z: 'ph_stierberg', jak: 'ilustrace/slza.py kapka, kapky' },
  { s: 'p14_vlocky', k: 'p14.domov', co: 'sněhové vločky', z: 'bentley', jak: 'ilustrace/foto.py vlocky' },
  { s: 'p14_voda p14_voda_m p14_hrdina', k: 'p14.lupa p14.odpoved', co: 'molekuly vody', z: '', jak: 'ilustrace/slza.py voda, deuterium' },
  { s: 'p14_rok', k: 'p14.kalendar', co: 'kalendář vesmíru', z: 'wmap eso_galaxie obloha', jak: 'ilustrace/foto.py rok' },
  { s: 'p14_zar p14_jadra', k: 'p14.pec', co: 'pec prvních minut a jádra atomů', z: 'wmap', jak: 'ilustrace/foto.py zar, slza.py jadra' },
  { s: 'p14_hvezda', k: 'p14.hvezda', co: 'hmotná hvězda v řezu', z: '', jak: 'ilustrace/slza.py hvezda' },
  { s: 'p14_pole p14_pole2 p14_kyslik', k: 'p14.hvezda', co: 'nejvzdálenější galaxie s kyslíkem', z: 'eso_galaxie', jak: 'ilustrace/foto.py pole' },
  { s: 'p14_wr124', k: 'p14.hvezda', co: 'hvězda, která shazuje obal', z: 'weic_wr124', jak: 'ilustrace/foto.py' },
  { s: 'p14_casa', k: 'p14.hvezda', co: 'zbytek po výbuchu hvězdy', z: 'weic_casa', jak: 'ilustrace/foto.py' },
  { s: 'p14_mracno', k: 'p14.otisk', co: 'mračno s ledem', z: 'weic_cham', jak: 'ilustrace/foto.py' },
  { s: 'p14_disk', k: 'p14.otisk', co: 'disk, ze kterého vznikají planety', z: 'eso_hltau', jak: 'ilustrace/foto.py' },
  { s: 'p14_zrna p14_zrna0', k: 'p14.otisk', co: 'zrna prachu v ledu', z: '', jak: 'ilustrace/slza.py zrna' },
  { s: 'p14_more p14_mraky', k: 'p14.slzy', co: 'moře a mraky', z: 'ph_umhlanga', jak: 'ilustrace/foto.py' },
  { s: 'p14_potok', k: 'p14.slzy', co: 'řeka', z: 'ph_monbachtal', jak: 'ilustrace/foto.py' },
  { s: 'p14_les', k: 'p14.slzy', co: 'zasněžený les', z: 'ph_les', jak: 'ilustrace/foto.py' },

  { s: 'p15_jaro p15_jaro_m', k: 'p15.prst p15.domov', co: 'jarní krajina za oknem', z: 'ph_jaro', jak: 'ilustrace/foto.py jaro' },
  { s: 'p15_mesicek', k: 'p15.prst p15.domov', co: 'Měsíc na denní obloze', z: 'mesic', jak: 'ilustrace/foto.py mesicek' },
  { s: 'p15_nehty', k: 'p15.domov', co: 'prsty s nehty', z: 'ruka_dlan', jak: 'postavy/ruce_sken.py nehty' },
  { s: 'p15_dlan', k: 'p15.virchow p15.zpet p15.vpred', co: 'dlaň s buňkou na bříšku prstu', z: 'ruka_dlan', jak: 'postavy/ruce_sken.py dlan' },
  { s: 'p15_kuze p15_bricho p15_mitoza', k: 'p15.prst p15.virchow p15.pointa', co: 'kůže prstu a dělení buňky', z: '', jak: 'ilustrace/kuze.py, zivot_breh.py bricho, zivot_bunky.py mitoza' },
  { s: 'p15_prst p15_stopy p15_koule p15_podled', k: 'p15.zpet p15.vpred', co: 'rybka z kambria, nejstarší stopy, sněhová Země', z: '', jak: 'ilustrace/zivot.py, zivot_breh.py, podled.py' },
  { s: 'p15_bunka p15_archeon p15_bakterie p15_mito p15_sinice p15_luca', k: 'p15.zpet p15.koren p15.strom', co: 'buňky předků', z: '', jak: 'ilustrace/zivot_bunky.py' },
  { s: 'p15_voda p15_breh0 p15_breh1 p15_breh2 p15_breh3', k: 'p15.zpet', co: 'mořské dno a mělčina se stromatolity', z: '', jak: 'ilustrace/zivot_breh.py' },
  { s: 'p15_lava p15_ocean p15_srazka p15_zhava p15_zirkon p15_mesic', k: 'p15.koren p02.zeme p02.snimek', co: 'mladá Země, srážka a vznik Měsíce', z: '', jak: 'ilustrace/zivot.py' },
  { s: 'p15_pol', k: 'p15.domov', co: 'Země od severního pólu', z: 'modra', jak: 'ilustrace/foto.py pol' },
  { s: 'p15_koral', k: 'p15.domov', co: 'korál s denními přírůstky', z: 'koral', jak: 'ilustrace/foto.py koral' },
  { s: '', k: 'p15.zpet p15.vpred p15.strom', co: 'siluety živočichů a rostlin (src/data/siluety.json)', z: 'phylopic', jak: 'ilustrace/siluety.py' },

  { s: 'p16_dlan p16_mlha', k: 'p16.dlan p16.prazdno p16.dotek', co: 'dlaň na skle a dech kolem ní', z: 'ruka_dlan', jak: 'postavy/ruce_sken.py dlan' },
  { s: 'p16_bunky p16_bakterie', k: 'p16.rady p16.prazdno', co: 'buňky kůže a bakterie', z: '', jak: 'ilustrace/mikro.py bunky, predmety.py bakterie' },
  { s: 'p16_dna', k: 'p16.rady', co: 'šroubovice DNA atom po atomu', z: 'dna', jak: 'ilustrace/mikro.py dna' },
  { s: 'p16_thomson p16_lab', k: 'p16.folie', co: 'Thomsonův atom a laboratoř se zlatou fólií', z: '', jak: 'ilustrace/predmety.py' },
  { s: 'p16_granat p16_papir0 p16_papir1', k: 'p16.folie', co: 'granát a hedvábný papír', z: '', jak: 'ilustrace/citat.py' },
  { s: 'p16_mesto p16_mesto_v p16_mesto_m p16_mesto_m_v p16_shora0 p16_shora1', k: 'p16.namesti', co: 'noční Praha kolem Václavského náměstí', z: 'osm', jak: 'ilustrace/mesto.py' },
  { s: 'p16_shora2 p16_shora3', k: 'p16.namesti', co: 'chodci na mozaice shora', z: 'osm makehuman cmu', jak: 'ilustrace/dlazba.py shora' },
  { s: 'p16_kulicka p16_kulicka_v p16_zlato p16_zlato_v', k: 'p16.namesti', co: 'kulička na mozaice', z: '', jak: 'ilustrace/dlazba.py kulicka' },
  { s: 'p16_cukr p16_cukr_v p16_lab_v', k: 'p16.cukr p16.folie', co: 'kostka cukru; laboratoř na výšku', z: '', jak: 'ilustrace/predmety.py' },
  { s: 'p16_zeme', k: 'p16.cukr', co: 'noční Země', z: 'noc_zeme modra', jak: 'ilustrace/zeme_noc.py' },
  { s: '', k: 'p16.cukr', co: 'body lidí na Zemi (src/data/lide_svet.json)', z: 'sidla', jak: 'ilustrace/lide_svet.py' },
];

const pole = (t) => t.split(' ').filter(Boolean);
/** Cizí podklady obrazů v jedné kapitole: [{ n, l, u }, …] */
export const podkladyKapitoly = (id) =>
  [...new Set(OBRAZY.filter((o) => pole(o.k).includes(id)).flatMap((o) => pole(o.z)))].map((k) => PODKLADY[k]);
/** Všechny soubory z dist/obr, o kterých seznam ví */
export const soubory = () => new Set(OBRAZY.flatMap((o) => pole(o.s)));

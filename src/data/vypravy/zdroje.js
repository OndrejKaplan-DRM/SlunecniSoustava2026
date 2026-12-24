// Soustava 200 – zdroje Výprav vesmírem (3.0). Každá scéna uvádí klíče svých zdrojů (pole z); v aplikaci se ukážou
// tlačítkem 📚 během výpravy. n = co to je, u = adresa, o = co z něj výprava bere (pro kontrolu). Stav ověření: prosinec 2026
// (adresy ověřené, že existují; věty s čísly zkontrolované proti stránkám, viz docs/VYPRAVY.md).
export const ZDROJE = {
  nssdc_fs: { n: 'NASA NSSDC: Planetary Fact Sheet (průměry, dny, roky, sklon os, teploty)', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/' },
  nssdc_slunce: { n: 'NASA NSSDC: Sun Fact Sheet', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html' },
  nssdc_mesic: { n: 'NASA NSSDC: Moon Fact Sheet', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html' },
  nssdc_pluto: { n: 'NASA NSSDC: Pluto Fact Sheet', u: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/plutofact.html' },
  nasa_slunce: {
    n: 'NASA Science: Sun – Facts (170 000 let záření z jádra, 1,3 milionu Zemí, jádro 15 milionů °C, koróna, skvrny, budoucnost)',
    u: 'https://science.nasa.gov/sun/facts/',
  },
  nasa_merkur: { n: 'NASA Science: Mercury – Facts', u: 'https://science.nasa.gov/mercury/facts/' },
  nasa_venuse: { n: 'NASA Science: Venus – Facts', u: 'https://science.nasa.gov/venus/facts/' },
  nasa_zeme: { n: 'NASA Science: Earth – Facts', u: 'https://science.nasa.gov/earth/facts/' },
  nasa_mesic: { n: 'NASA Science: Earth’s Moon – Facts', u: 'https://science.nasa.gov/moon/facts/' },
  nasa_mars: { n: 'NASA Science: Mars – Facts', u: 'https://science.nasa.gov/mars/facts/' },
  nasa_jupiter: { n: 'NASA Science: Jupiter – Facts', u: 'https://science.nasa.gov/jupiter/facts/' },
  nasa_saturn: { n: 'NASA Science: Saturn – Facts', u: 'https://science.nasa.gov/saturn/facts/' },
  nasa_uran: { n: 'NASA Science: Uranus – Facts', u: 'https://science.nasa.gov/uranus/facts/' },
  nasa_neptun: { n: 'NASA Science: Neptune – Facts', u: 'https://science.nasa.gov/neptune/facts/' },
  nasa_pluto: { n: 'NASA Science: Pluto – Facts', u: 'https://science.nasa.gov/dwarf-planets/pluto/facts/' },
  nasa_ceres: { n: 'NASA Science: Ceres – Facts', u: 'https://science.nasa.gov/dwarf-planets/ceres/facts/' },
  nasa_planetky: { n: 'NASA Science: Asteroids – Facts', u: 'https://science.nasa.gov/solar-system/asteroids/facts/' },
  nasa_titan: { n: 'NASA Science: Titan', u: 'https://science.nasa.gov/saturn/moons/titan/' },
  nasa_triton: { n: 'NASA Science: Triton', u: 'https://science.nasa.gov/neptune/moons/triton/' },
  nasa_phobos: { n: 'NASA Science: Phobos', u: 'https://science.nasa.gov/mars/moons/phobos/' },
  nasa_apollo: { n: 'NASA: The Apollo Program', u: 'https://www.nasa.gov/the-apollo-program/' },
  nasa_llr: {
    n: 'NASA Science: Earth’s Moon – Facts (vzdalování asi 3,8 cm za rok, měřené laserem od odražečů Apolla)',
    u: 'https://science.nasa.gov/moon/facts/',
  },
  messenger_led: { n: 'NASA: mise MESSENGER (vodní led v trvale zastíněných kráterech u pólů Merkuru)', u: 'https://science.nasa.gov/mission/messenger/' },
  messenger_jadro: { n: 'NASA: mise MESSENGER (velké železné jádro, smršťování planety)', u: 'https://science.nasa.gov/mission/messenger/' },
  venera13: { n: 'NASA NSSDC: Venera 13 (vysílala z povrchu 127 minut)', u: 'https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1981-106D' },
  nasa_perseverance: { n: 'NASA: Mars 2020 Perseverance (kráter Jezero, dávná delta)', u: 'https://science.nasa.gov/mission/mars-2020-perseverance/' },
  nasa_voyager2_uran: { n: 'NASA: Voyager 2 (průlet u Uranu 1986: 10 nových měsíců, 2 prstence)', u: 'https://science.nasa.gov/mission/voyager/voyager-2/' },
  nasa_nh: { n: 'NASA: New Horizons (průlet u Pluta 14. 7. 2015)', u: 'https://science.nasa.gov/mission/new-horizons/' },
  nasa_grs: { n: 'NASA Science: Jupiter (Velká rudá skvrna, její zmenšování)', u: 'https://science.nasa.gov/jupiter/' },
  nasa_prstence: { n: 'NASA Science: Saturn (prstence z vodního ledu, tloušťka)', u: 'https://science.nasa.gov/saturn/' },
  iess_prstence: { n: 'Iess a kol. (2019), Science 364: hmotnost prstenců z gravitace (Cassini) → stáří asi 10–100 milionů let; spor trvá', u: 'https://www.science.org/doi/10.1126/science.aat2965' },
  mpc_mesice: { n: 'Minor Planet Center (počty měsíců obřích planet, stav k dubnu 2026 jako na kartách aplikace)', u: 'https://minorplanetcenter.net/' },
  parker_2024: {
    n: 'NASA: Parker Solar Probe Makes History With Closest Pass to Sun (24. 12. 2024: 6,1 milionu km nad povrchem, 692 000 km/h)',
    u: 'https://science.nasa.gov/missions/parker-solar-probe/nasas-parker-solar-probe-makes-history-with-closest-pass-to-sun/',
  },
  nasa_max2024: {
    n: 'NASA a NOAA: Sun Reaches Maximum Phase in 11-Year Solar Cycle (vyhlášeno 15. 10. 2024)',
    u: 'https://science.nasa.gov/science-research/heliophysics/nasa-noaa-sun-reaches-maximum-phase-in-11-year-solar-cycle/',
  },
  nasa_obloha: {
    n: 'NASA Space Place: Why Is the Sky Blue? a NASA/JPL PIA19400: Sunset in Mars’ Gale Crater (Curiosity, 2015 – namodralý západ)',
    u: 'https://spaceplace.nasa.gov/blue-sky/ ; https://science.nasa.gov/photojournal/sunset-in-mars-gale-crater/',
  },
  gough1981: { n: 'Gough (1981), Solar Physics 74: mladé Slunce svítilo asi o 30 % slaběji', u: 'https://ui.adsabs.harvard.edu/abs/1981SoPh...74...21G' },
  spaceplace_vznik: {
    n: 'NASA Space Place: How Did the Solar System Form? (před 4,6 miliardy let, zhroucení oblaku možná tlakovou vlnou supernovy, disk, Slunce přes 99 %)',
    u: 'https://spaceplace.nasa.gov/solar-system-formation/',
  },
  nasa_ss_facts: { n: 'NASA Science: Solar System – Facts (Kuiperův pás, Oortův oblak do 1,6 světelného roku)', u: 'https://science.nasa.gov/solar-system/solar-system-facts/' },
  connelly2012: { n: 'Connelly a kol. (2012), Science 338: stáří nejstarších zrn (CAI) 4 567,3 milionu let', u: 'https://ui.adsabs.harvard.edu/abs/2012Sci...338..651C/abstract' },
  kruijer2017: { n: 'Kruijer a kol. (2017), PNAS 114: jádro Jupiteru vyrostlo nejspíš během prvního milionu let', u: 'https://ui.adsabs.harvard.edu/abs/2017PNAS..114.6712K/abstract' },
  alma_hltau: { n: 'ESO eso1436: ALMA a protoplanetární disk HL Tauri s mezerami (2014)', u: 'https://www.eso.org/public/news/eso1436/' },
  esa_rosetta_voda: {
    n: 'ESA: Rosetta fuels debate on origin of Earth’s oceans (poměr deuteria a vodíku u komety 67P je jiný než v oceánech)',
    u: 'https://www.esa.int/Science_Exploration/Space_Science/Rosetta/Rosetta_fuels_debate_on_origin_of_Earth_s_oceans',
  },
  piani2020: { n: 'Piani a kol. (2020), Science 369: Země mohla dostat vodu už ze stavebních hornin (enstatitové chondrity)', u: 'https://ui.adsabs.harvard.edu/abs/2020Sci...369.1110P/abstract' },
  nasa_kyslik: { n: 'Lyons, Reinhard a Planavsky (2014), Nature 506: vzestup kyslíku (velká oxidační událost před asi 2,4 miliardy let)', u: 'https://ui.adsabs.harvard.edu/abs/2014Natur.506..307L/abstract' },
  nice2005: { n: 'Tsiganis a kol. (2005), Nature 435: model z Nice – stěhování obřích planet (hypotéza)', u: 'https://ui.adsabs.harvard.edu/abs/2005Natur.435..459T/abstract' },
  hyodo2025: { n: 'Hyodo a kol. (2025), Nature Geoscience 18: prstence mohou vypadat mladě, i když jsou staré (spor o stáří)', u: 'https://ui.adsabs.harvard.edu/abs/2025NatGe..18..103H/abstract' },
  nasa_cassini: { n: 'NASA: mise Cassini (2004–2017, závěrečných 22 průletů mezerou mezi planetou a prstenci)', u: 'https://science.nasa.gov/mission/cassini/' },
  nasa_prsi: {
    n: 'NASA: Saturn is Losing Its Rings at “Worst-Case-Scenario” Rate (prstenci zbývá 100 až 300 milionů let)',
    u: 'https://science.nasa.gov/solar-system/nasa-research-reveals-saturn-is-losing-its-rings-at-worst-case-scenario-rate/',
  },
  nasa_voyager1: { n: 'NASA: Voyager 1 (prstence Jupiteru a sopky na Io, 1979)', u: 'https://science.nasa.gov/mission/voyager/voyager-1/' },
  webb_uran: { n: 'NASA Webb: Uranus and its rings (2023)', u: 'https://science.nasa.gov/missions/webb/nasas-webb-rings-in-holidays-with-ringed-planet-uranus/' },
  webb_neptun: { n: 'NASA Webb: Clearest view of Neptune’s rings in decades (2022)', u: 'https://science.nasa.gov/missions/webb/new-webb-image-captures-clearest-view-of-neptunes-rings-in-decades/' },
  eso_chariklo: { n: 'ESO eso1410: First ring system around an asteroid – Chariklo (2014)', u: 'https://www.eso.org/public/news/eso1410/' },
  ortiz2017: { n: 'Ortiz a kol. (2017), Nature 550: prstenec trpasličí planety Haumea', u: 'https://ui.adsabs.harvard.edu/abs/2017Natur.550..219O/abstract' },
  morgado2023: { n: 'Morgado a kol. (2023), Nature 614: hustý prstenec tělesa Quaoar daleko za Rocheovou mezí', u: 'https://ui.adsabs.harvard.edu/abs/2023Natur.614..239M/abstract' },
  nasa_io: { n: 'NASA Science: Io (stovky sopek, lávová jezera, Voyager 1 v roce 1979)', u: 'https://science.nasa.gov/jupiter/moons/io/' },
  nasa_europa: { n: 'NASA Science: Europa (oceán pod ledovou krustou)', u: 'https://science.nasa.gov/jupiter/moons/europa/' },
  nasa_clipper: { n: 'NASA: Europa Clipper (start 14. 10. 2024, k Jupiteru v dubnu 2030, desítky průletů kolem Europy)', u: 'https://science.nasa.gov/mission/europa-clipper/' },
  nasa_enceladus: { n: 'NASA Science: Enceladus (gejzíry, oceán, hydrotermální průduchy)', u: 'https://science.nasa.gov/saturn/moons/enceladus/' },
  nasa_titan_fakta: { n: 'NASA Science: Titan – Facts (dusíková atmosféra, metanový koloběh, jezera a moře)', u: 'https://science.nasa.gov/saturn/moons/titan/facts/' },
  nasa_dragonfly: { n: 'NASA: Dragonfly (start nejdříve v červenci 2028, k Titanu koncem roku 2034)', u: 'https://science.nasa.gov/mission/dragonfly/' },
  esa_huygens: { n: 'NASA Science: Titan – Exploration (přistání evropského pouzdra Huygens 14. 1. 2005)', u: 'https://science.nasa.gov/saturn/moons/titan/exploration/' },
  kieffer2006: { n: 'Kieffer, Christensen a Titus (2006), Nature 442: gejzíry oxidu uhličitého na jižní polární čepičce Marsu', u: 'https://ui.adsabs.harvard.edu/abs/2006Natur.442..793K/abstract' },
  nasa_jupiter_fakta: {
    n: 'NASA Science: Jupiter – Facts (stlačený vodík jako kapalina, v polovině hloubky kovový vodík a dynamo, vejde se tisíc Zemí)',
    u: 'https://science.nasa.gov/jupiter/facts/',
  },
  nasa_neptun_fakta: {
    n: 'NASA Science: Neptune – Facts (nemá pevný povrch; přes 80 % hmotnosti horká hustá kapalina z vody, metanu a čpavku; jádro hmotné asi jako Země)',
    u: 'https://science.nasa.gov/neptune/facts/',
  },
  nasa_galileo_sonda: { n: 'NASA: mise Galileo (u Jupiteru od prosince 1995, sestupové pouzdro do atmosféry)', u: 'https://science.nasa.gov/mission/galileo/' },
  nasa_juno: { n: 'NASA: mise Juno (u Jupiteru od roku 2016)', u: 'https://science.nasa.gov/mission/juno/' },
  wahl2017: { n: 'Wahl a kol. (2017), Geophysical Research Letters 44: rozmazané jádro Jupiteru z gravitace změřené Junem', u: 'https://ui.adsabs.harvard.edu/abs/2017GeoRL..44.4649W/abstract' },
  kraus2017: { n: 'Kraus a kol. (2017), Nature Astronomy 1: vznik diamantů z uhlovodíků při tlaku jako v ledových obrech (pokus s lasery)', u: 'https://ui.adsabs.harvard.edu/abs/2017NatAs...1..606K/abstract' },
  nasa_magnetosfera: {
    n: 'NASA Science: Magnetospheres (magnetosféra Země jako bublina tvaru komety, chrání před zářením a před odnášením atmosféry slunečním větrem)',
    u: 'https://science.nasa.gov/heliophysics/focus-areas/magnetosphere-ionosphere/',
  },
  spaceplace_zare: { n: 'NASA Space Place: What is an aurora? (kyslík září zeleně a rudě, dusík modře a fialově)', u: 'https://spaceplace.nasa.gov/aurora/' },
  nasa_zare: { n: 'NASA Science: Auroras', u: 'https://science.nasa.gov/sun/auroras/' },
  nasa_bour2024: {
    n: 'NASA: How NASA Tracked the Most Intense Solar Storm in Decades (květen 2024, bouře G5, polární záře po celém světě)',
    u: 'https://science.nasa.gov/science-research/heliophysics/how-nasa-tracked-the-most-intense-solar-storm-in-decades/',
  },
  nasa_maven: { n: 'NASA: MAVEN (únik atmosféry Marsu slunečním větrem)', u: 'https://science.nasa.gov/mission/maven/' },
  nasa_explorer1: { n: 'NASA: Explorer 1 (1958, objev Van Allenových pásů)', u: 'https://science.nasa.gov/mission/explorer-1/' },
  nasa_voyager2: { n: 'NASA: Voyager 2 (start 20. 8. 1977, jediná sonda u Uranu a Neptunu, v mezihvězdném prostoru od listopadu 2018)', u: 'https://science.nasa.gov/mission/voyager/voyager-2/' },
  horizons_voyager: {
    n: 'JPL Horizons, dotaz 17. 12. 2026: Voyager 1 172,7 AU od Slunce, 173,5 AU od Země (světlo 24,0 h); Voyager 2 144,7 AU, 145,4 AU (20,2 h)',
    u: 'https://ssd.jpl.nasa.gov/horizons/',
  },
  nasa_tecka: { n: 'NASA: Voyager 1’s Pale Blue Dot (14. 2. 1990, 6 miliard km od Slunce; PIA23645)', u: 'https://science.nasa.gov/resource/voyager-1s-pale-blue-dot/' },
  nasa_voyager_faq: {
    n: 'NASA: Voyager – Frequently Asked Questions (kamery vypnuty 1990, RTG o 4 W méně ročně, spojení asi do 2036, AC+79 3888 za 38 200 let ve 1,7 ly)',
    u: 'https://science.nasa.gov/mission/voyager/frequently-asked-questions/',
  },
  nasa_voyager_fs: { n: 'NASA: Voyager – Fact Sheet (Deep Space Network: Kalifornie, Madrid, Canberra)', u: 'https://science.nasa.gov/mission/voyager/fact-sheet/' },
  nasa_zlata_deska: { n: 'NASA: Golden Record Contents (115 obrázků, zvuky Země, hudba, pozdravy v 55 jazycích)', u: 'https://science.nasa.gov/mission/voyager/golden-record-contents/' },
  nasa_cerne_diry: { n: 'NASA Science: Black Holes (horizont událostí, z něhož neunikne ani světlo; Sagittarius A*)', u: 'https://science.nasa.gov/universe/black-holes/' },
  eso_sgra: {
    n: 'ESO eso2208: první snímek černé díry v srdci Galaxie (12. 5. 2022; 4 miliony Sluncí, 27 000 světelných let, na obloze jako kobliha na Měsíci)',
    u: 'https://www.eso.org/public/news/eso2208-eht-mw/',
  },
  eso_s2: { n: 'ESO eso1825: hvězda S2 v květnu 2018 méně než 20 miliard km od Sgr A*, rychlost skoro 3 % rychlosti světla', u: 'https://www.eso.org/public/news/eso1825/' },
  nobel2020: { n: 'Nobelova cena za fyziku 2020 (Penrose; Genzel a Ghez za objev supermasivního objektu ve středu Galaxie)', u: 'https://www.nobelprize.org/prizes/physics/2020/summary/' },
  hawking1974: { n: 'Hawking (1974), Nature 248: Black hole explosions? (předpověď záření černých děr)', u: 'https://ui.adsabs.harvard.edu/abs/1974Natur.248...30H/abstract' },
  eso_s2b: { n: 'ESO eso2006: S2 oběhne Sgr A* jednou za 16 let, v nejbližším bodě skoro 3 % rychlosti světla (2020)', u: 'https://www.eso.org/public/news/eso2006/' },
  stiny_prehled: { n: 'Black hole images: A Review (arXiv 2301.00113, 2023): stín asi 2,5× větší než horizont, fotonová sféra', u: 'https://arxiv.org/abs/2301.00113' },
  silso: {
    n: 'SILSO, Royal Observatory of Belgium: měsíční číslo slunečních skvrn (verze 2); nejvyšší měsíc cyklu 25 je srpen 2024 (216,0), vyhlazené maximum říjen 2024 (160,9)',
    u: 'https://www.sidc.be/SILSO/datafiles',
  },
  nasa_deep_fields: {
    n: 'NASA Science: Hubble Deep Fields (1995: 10 dní, ~3 000 galaxií, 1/13 průměru úplňku; 2004: 10 000 galaxií; XDF: 5 500 galaxií, až 13,2 mld. let)',
    u: 'https://science.nasa.gov/mission/hubble/science/universe-uncovered/hubble-deep-fields/',
  },
  nasa_hubble: { n: 'NASA Science: Hubble Space Telescope (start 24. 4. 1990, nízká oběžná dráha)', u: 'https://science.nasa.gov/mission/hubble/' },
  nasa_m31: { n: 'NASA Hubble: Messier 31, galaxie v Andromedě (2,5 milionu světelných let)', u: 'https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/' },
  nasa_webb: { n: 'NASA Science: James Webb Space Telescope (start 25. 12. 2021, L2 1,5 mil. km od Země)', u: 'https://science.nasa.gov/mission/webb/' },
  nasa_webb_zrcadlo: { n: 'NASA Webb FAQ: hlavní zrcadlo asi 6,5 m', u: 'https://webb.nasa.gov/content/about/faqs/faq.html' },
  nasa_webb_rany: { n: 'NASA Science: Webb – Early Universe (infračervená citlivost, MoM-z14 asi 280 mil. let po velkém třesku)', u: 'https://science.nasa.gov/mission/webb/early-universe/' },
  nasa_webb_pole: { n: 'NASA Image Library: Webb’s First Deep Field, kupa SMACS 0723 a gravitační čočka (12. 7. 2022)', u: 'https://images.nasa.gov/details/webb_first_deep_field' },
  nobel1978: { n: 'Nobelova cena za fyziku 1978: Penzias a Wilson za objev reliktního mikrovlnného záření', u: 'https://www.nobelprize.org/prizes/physics/1978/summary/' },
  nobel1978_rychle: { n: 'nobelprize.org – Speed read: Tuning in to Big Bang’s echo (anténa v Holmdelu, šum, holubi)', u: 'https://www.nobelprize.org/prizes/physics/1978/speedread/' },
  esa_planck: { n: 'ESA: Planck reveals an almost perfect Universe (nejstarší světlo z doby 380 000 let, stáří 13,82 mld. let)', u: 'https://www.esa.int/Science_Exploration/Space_Science/Planck/Planck_reveals_an_almost_perfect_Universe' },
  nasa_wmap_cmb: { n: 'NASA WMAP: Tests of Big Bang – the CMB (2,7251 K proti 2,7249 K)', u: 'https://map.gsfc.nasa.gov/universe/bb_tests_cmb.html' },
  /* --- příběh P01 (3.1, ověřeno 17. 12. 2026) --- */
  model_s: {
    n: 'Model S: Christensen-Dalsgaard a kol. (1996), Science 272, 1286 (teplota, hustota, tlak, složení a výkon v každé hloubce Slunce)',
    u: 'https://users-phys.au.dk/~jcd/solar_models/',
  },
  mitalas1992: {
    n: 'Mitalas a Sills (1992), Astrophysical Journal 401, 759: světlo se ze středu Slunce prodírá asi 170 000 let, průměrný skok 0,9 mm',
    u: 'https://ui.adsabs.harvard.edu/abs/1992ApJ...401..759M/abstract',
  },
  stix2003: {
    n: 'Stix (2003), Solar Physics 212, 3 – pro znalce: počítá-li se místo světla teplo celého Slunce, vymění se až za asi 30 milionů let',
    u: 'https://doi.org/10.1023/A:1022952621810',
  },
  msfc_granule: { n: 'NASA Marshall: Photospheric Features (granule asi 1 000 km, trvají asi 20 minut)', u: 'https://solarscience.msfc.nasa.gov/feature1.shtml' },
  msfc_nitro: { n: 'NASA Marshall: The Solar Interior (konvektivní zóna hluboká asi 200 000 km, 2 miliony stupňů na jejím dně)', u: 'https://solarscience.msfc.nasa.gov/interior.shtml' },
  soho_zvuk: { n: 'Stanford SOLAR Center: The Singing Sun (chvění Slunce ze sondy SOHO převedené na zvuk)', u: 'https://solar-center.stanford.edu/singing/index.html' },
  bison2009: {
    n: 'Broomhall a kol. (2009), MNRAS 396, L100: kmitočty Slunce z 23 let měření sítě BiSON (z nich je složený zvuk v aplikaci)',
    u: 'https://arxiv.org/abs/0903.5219',
  },
  openstax_bmr: { n: 'OpenStax College Physics 2e, kap. 7.8: výkon lidského těla (spánek 83 W, klid vsedě 120 W)', u: 'https://openstax.org/books/college-physics-2e/pages/7-8-work-energy-and-power-in-humans' },
  adelberger2011: {
    n: 'Adelberger a kol. (2011), Reviews of Modern Physics 83, 195: Solar fusion cross sections II (deuteron v jádru Slunce vydrží asi vteřinu)',
    u: 'https://arxiv.org/abs/1004.2318',
  },
  si_neandertal: { n: 'Smithsonian Human Origins: Homo neanderthalensis (Evropa, před 400 000 až 40 000 lety)', u: 'https://humanorigins.si.edu/evidence/human-fossils/species/homo-neanderthalensis' },
  lr04: { n: 'Lisiecki a Raymo (2005), Paleoceanography 20, PA1003: střídání dob ledových z usazenin na dně oceánů', u: 'https://doi.org/10.1029/2004PA001071' },
  hublin2020: { n: 'Hublin a kol. (2020), Nature 581, 299: lidé našeho druhu v jeskyni Bačo Kiro před asi 45 000 lety', u: 'https://www.mpg.de/14778668/the-oldest-upper-paleolithic-homo-sapiens-in-europe' },
  mzm_venuse: { n: 'Moravské zemské muzeum: Věstonická venuše (pálená hlína, stáří necelých 30 000 let)', u: 'https://www.mzm.cz/fileadmin/user_upload/tiskova-zprava/2018/TZ_-_vysledky_zkoumani_VV.pdf' },
  galileo_skvrny: { n: 'Rice University, The Galileo Project: Sunspots (první pozorování dalekohledem koncem roku 1610)', u: 'http://galileo.rice.edu/sci/observations/sunspots.html' },
  neutrina_tok: {
    n: 'Tok neutrin u Země spočtený z výkonu Slunce: dvě neutrina na každých 26,2 MeV, tedy asi 65 miliard na centimetr čtvereční za sekundu (shoda s měřením: Borexino 2018)',
    u: 'https://www.nature.com/articles/s41586-018-0624-y',
  },
  /* --- příběh P02 Slunce o půlnoci (3.1, ověřeno 18. 12. 2026) --- */
  icrr_sk: {
    n: 'Kamioka Observatory, ICRR Tokio: Super-Kamiokande (1 000 m pod zemí v dole Mozumi, 50 000 tun vody, od dubna 1996)',
    u: 'https://www-sk.icrr.u-tokyo.ac.jp/en/about/outline/',
  },
  superk_detektor: {
    n: 'Super-Kamiokande, Hosaka a kol. (2006), Phys. Rev. D 73, 112001: detektor, čidla, Čerenkovův kužel, směr elektronu s přesností asi 25° při 10 MeV',
    u: 'https://arxiv.org/abs/hep-ex/0508053',
  },
  superk_sk4: {
    n: 'Super-Kamiokande (2024), Phys. Rev. D 109, 092001: 65 443 neutrin ze Slunce za 2 970 dní (asi 22 za den), tok bóru 8 2,31 × 10⁶ cm⁻² s⁻¹, den a noc zvlášť',
    u: 'https://arxiv.org/abs/2312.12907',
  },
  superk_dn2014: {
    n: 'Renshaw a kol. (2014), Phys. Rev. Lett. 112, 091805: v noci o 3,2 ± 1,1 ± 0,5 % víc neutrin než ve dne – Země část z nich změní zpátky na elektronová',
    u: 'https://arxiv.org/abs/1312.5176',
  },
  apod_neutrina: { n: 'NASA APOD 5. 6. 1998: Neutrino Sun – snímek Slunce z neutrin, 500 dní měření Super-Kamiokande', u: 'https://apod.nasa.gov/apod/ap980605.html' },
  davis1968: {
    n: 'Davis, Harmer a Hoffman (1968), Phys. Rev. Lett. 20, 1205: první měření neutrin ze Slunce v dole Homestake (Jižní Dakota) – méně, než mělo být',
    u: 'https://doi.org/10.1103/PhysRevLett.20.1205',
  },
  fowler1972: {
    n: 'Fowler (1972), Nature 238, 24: What Cooks with Solar Neutrinos? – dvě „zoufalá vysvětlení“, jedno z nich nedávno promíchané jádro Slunce',
    u: 'https://www.nature.com/articles/238024a0',
  },
  fowler1978: {
    n: 'Fowler (1978), Engineering & Science (Caltech): The Case of the Missing Solar Neutrinos – populární shrnutí: buď nové poznatky o neutrinech, nebo o Slunci',
    u: 'https://calteches.library.caltech.edu/372/1/neutrinos.pdf',
  },
  dilke_gough1972: {
    n: 'Dilke a Gough (1972), Nature 240, 262: The Solar Spoon – jádro Slunce se promíchá každých pár set milionů let, doby ledové a dočasně méně neutrin',
    u: 'https://www.nature.com/articles/240262a0',
  },
  pontecorvo1967: {
    n: 'Pontecorvo (1967; Sov. Phys. JETP 26, 984): kvůli přeměnám neutrin bude pozorovatelných neutrin ze Slunce dvakrát méně – citace v přehledu Bilenky (1999)',
    u: 'https://arxiv.org/abs/hep-ph/9908335',
  },
  sno2002: {
    n: 'SNO, Ahmad a kol. (2002), Phys. Rev. Lett. 89, 011301: neutrina všech tří druhů dohromady (5,09 × 10⁶ cm⁻² s⁻¹) – tolik, kolik má Slunce posílat',
    u: 'https://arxiv.org/abs/nucl-ex/0204008',
  },
  sno2013: {
    n: 'SNO, Aharmim a kol. (2013), Phys. Rev. C 88, 025501: všechny tři fáze – celkem 5,25 × 10⁶ cm⁻² s⁻¹, z toho elektronových 0,317',
    u: 'https://arxiv.org/abs/1109.0763',
  },
  mcdonald2015: { n: 'Nobelova přednáška A. McDonalda (2015): Sudbury, 2 km pod zemí v dole na nikl, 1 000 tun těžké vody', u: 'https://www.nobelprize.org/uploads/2018/06/mcdonald-lecture.pdf' },
  nobel2015: { n: 'Nobelova cena za fyziku 2015: Takaaki Kajita (Super-Kamiokande) a Arthur McDonald (SNO) za objev oscilací neutrin', u: 'https://www.nobelprize.org/prizes/physics/2015/summary/' },
  b16_ssm: {
    n: 'Vinyoles a kol. (2017), ApJ 835, 202: standardní modely Slunce B16 – kolik neutrin z bóru 8 má přilétat (4,5 až 5,5 × 10⁶ cm⁻² s⁻¹ podle složení)',
    u: 'https://arxiv.org/abs/1611.09867',
  },
  giunti2003: {
    n: 'Giunti a Laveder (2003): Essential Solar Neutrinos – kde ve Slunci vznikají jednotlivé druhy neutrin (bór 8 jen v samém středu) a jejich energie',
    u: 'https://arxiv.org/abs/hep-ph/0301276',
  },
  prem1981: {
    n: 'Dziewonski a Anderson (1981), PEPI 25, 297: model Země PREM – vnější jádro z tekutého železa do 3 480 km od středu, vnitřní pevné do 1 221 km',
    u: 'https://doi.org/10.1016/0031-9201(81)90046-7',
  },
  superk_nim2003: {
    n: 'Fukuda a kol. (2003), Nucl. Instrum. Meth. A 501, 418: The Super-Kamiokande detector – nádrž 39,3 × 41,4 m, vnitřní část 33,8 m v průměru a 36,2 m vysoká, 11 146 čidel o průměru 50 cm',
    u: 'https://doi.org/10.1016/S0168-9002(03)00425-X',
  },
  sno_nim2000: {
    n: 'Boger a kol. (2000), Nucl. Instrum. Meth. A 449, 172: The Sudbury Neutrino Observatory – akrylová koule 12 m s 1 000 t těžké vody, 9 456 čidel o průměru 20 cm na kostře o průměru 17,8 m',
    u: 'https://arxiv.org/abs/nucl-ex/9910016',
  },
  garnero2008: {
    n: 'Garnero a McNamara (2008), Science 320, 626: dvě rozlehlé oblasti u dna pláště pod Afrikou a Tichým oceánem, africká sahá asi 1 000 km nad jádro',
    u: 'https://doi.org/10.1126/science.1148028',
  },
  yuan2023: {
    n: 'Yuan a kol. (2023), Nature 623, 95: dvě rozlehlé oblasti u dna pláště (pod Afrikou a Tichým oceánem) jako možné zbytky planety Theia – hypotéza',
    u: 'https://www.usgs.gov/publications/moon-forming-impactor-a-source-earths-basal-mantle-anomalies',
  },
  /* 3.1: P14 Slza stará 13,8 miliardy let (schválená a namluvená 20. 12., hratelná 21. 12. 2026) */
  planck2018: {
    n: 'Planck Collaboration (2020), A&A 641, A6: Planck 2018 – kosmologické parametry, stáří vesmíru 13,787 ± 0,020 miliardy let',
    u: 'https://doi.org/10.1051/0004-6361/201833910',
  },
  sagan1977: { n: 'Carl Sagan (1977): The Dragons of Eden – kosmický kalendář (dějiny vesmíru jako jeden rok); přepočteno na 13,787 miliardy let' },
  cooke2018: {
    n: 'Cooke, Pettini a Steidel (2018), ApJ 855, 102: prvotní deuterium D/H = (2,527 ± 0,030) · 10⁻⁵, tj. asi 25 na milion vodíků',
    u: 'https://doi.org/10.3847/1538-4357/aaab53',
  },
  epstein1976: {
    n: 'Epstein, Lattimer a Schramm (1976), Nature 263, 198: deuterium nevzniká ve hvězdách ani jinde ve vesmíru, jen ve Velkém třesku',
    u: 'https://doi.org/10.1038/263198a0',
  },
  hagemann1970: {
    n: 'Hagemann, Nief a Roth (1970), Tellus 22, 712: deuterium v oceánské vodě (SMOW) 155,76 na milion vodíků, asi jeden z 6 420',
    u: 'https://doi.org/10.3402/tellusa.v22i6.10278',
  },
  cleeves2014: {
    n: 'Cleeves a kol. (2014), Science 345, 1590: 30–50 % vody v oceánech pochází z ledu mezihvězdného mračna, je starší než Slunce',
    u: 'https://doi.org/10.1126/science.1258055',
  },
  woosley1995: {
    n: 'Woosley a Weaver (1995), ApJS 101, 181: vývoj a výbuchy hmotných hvězd, kolik kyslíku a dalších prvků vyvrhnou',
    u: 'https://doi.org/10.1086/192237',
  },
  ekstrom2012: {
    n: 'Ekström a kol. (2012), A&A 537, A146: modely hvězd s rotací – hvězda 20 hmotností Slunce žije asi 9–10 milionů let',
    u: 'https://doi.org/10.1051/0004-6361/201117751',
  },
  vanderent2017: {
    n: 'van der Ent a Tuinenburg (2017), HESS 21, 779: voda pobude ve vzduchu v průměru asi 8–10 dní',
    u: 'https://doi.org/10.5194/hess-21-779-2017',
  },
  prb2022: {
    n: 'Population Reference Bureau (Kaneda a Haub, 2022): asi 117 miliard lidí kdy narozených',
    u: 'https://www.prb.org/articles/how-many-people-have-ever-lived-on-earth/',
  },
  usgs_voda: {
    n: 'USGS Water Science School: vody na Zemi asi 1 386 milionů km³ (1,386 · 10²¹ kg)',
    u: 'https://www.usgs.gov/special-topics/water-science-school/science/how-much-water-there-earth',
  },
  eso2025_kyslik: {
    n: 'ESO (20. 3. 2025, eso2507): ALMA našla kyslík v galaxii JADES-GS-z14-0, kterou vidíme asi 300 milionů let po Velkém třesku',
    u: 'https://www.eso.org/public/news/eso2507/',
  },
  hublin2017: {
    n: 'Hublin a kol. (2017), Nature 546, 289: nálezy z Džebel Irhúd (Maroko) – lidé jako my asi 300 tisíc let',
    u: 'https://doi.org/10.1038/nature22336',
  },
  mishima1966: { n: 'Mishima a kol. (1966), Invest. Ophthalmol. 5, 264: objem slz v oku asi 6 µl, bazální tvorba řádově 1 µl za minutu' },
  /* P15 Buňka, která nikdy neumřela (scénář ke schválení 22. 12. 2026); každý záznam ověřen v prameni nebo v jeho souhrnu */
  weinstein1965: {
    n: 'Weinstein a Van Scott (1965), J. Invest. Dermatol. 45, 257: celá pokožka se obnoví asi za 26–27 dní',
    u: 'https://doi.org/10.1038/jid.1965.126',
  },
  weinstein1984: {
    n: 'Weinstein, McCullough a Ross (1984), J. Invest. Dermatol. 82, 623: buněčný cyklus dělících se buněk pokožky asi 311 hodin, obnova celé pokožky průměrně 39 dní',
    u: 'https://doi.org/10.1111/1523-1747.ep12261462',
  },
  virchow1855: {
    n: 'Rudolf Virchow (1855): „omnis cellula e cellula“ – každá buňka pochází z buňky; dělení buněk popsal už Robert Remak (1852), Arch. Anat. Physiol. wiss. Med. 1852, 47–57',
  },
  moody2024: {
    n: 'Moody a kol. (2024), Nature Ecology & Evolution 8, 1654: poslední společný předek všeho živého (LUCA) asi před 4,2 miliardy let (4,09–4,33), asi 2 600 bílkovin, raný imunitní systém proti virům, součást ekosystému',
    u: 'https://doi.org/10.1038/s41559-024-02461-1',
  },
  wilde2001: {
    n: 'Wilde a kol. (2001), Nature 409, 175: zirkon z Jack Hills (Austrálie) starý 4,404 miliardy let – pevninská kůra a oceány',
    u: 'https://doi.org/10.1038/35051550',
  },
  canup2001: {
    n: 'Canup a Asphaug (2001), Nature 412, 708: Měsíc ze srážky s tělesem velikosti Marsu; den hned po vzniku Měsíce asi 5 hodin',
    u: 'https://doi.org/10.1038/35089010',
  },
  mitchell2023: {
    n: 'Mitchell a Kirscher (2023), Nature Geoscience 16, 567: mezi 2 a 1 miliardou let se délka dne držela kolem 19 hodin',
    u: 'https://doi.org/10.1038/s41561-023-01202-6',
  },
  brocks2023: {
    n: 'Brocks a kol. (2023), Nature 618, 767: stopy buněk s jádrem (protosteroly) staré nejméně 1,64 miliardy let',
    u: 'https://doi.org/10.1038/s41586-023-06170-w',
  },
  imachi2020: {
    n: 'Imachi a kol. (2020), Nature 577, 519: archeon skupiny Asgard vypěstovaný v laboratoři, kulatá buňka s dlouhými větvenými výběžky',
    u: 'https://doi.org/10.1038/s41586-019-1916-6',
  },
  eme2023: {
    n: 'Eme a kol. (2023), Nature 618, 992: buňky s jádrem vznikly uvnitř archeí skupiny Asgard',
    u: 'https://doi.org/10.1038/s41586-023-06186-2',
  },
  sagan1967: {
    n: 'Lynn Sagan (později Margulisová) (1967), J. Theor. Biol. 14, 225: mitochondrie a chloroplasty byly kdysi volně žijící bakterie (chloroplasty z předků sinic)',
  },
  rolfe1997: {
    n: 'Rolfe a Brown (1997), Physiol. Rev. 77, 731: asi 90 % kyslíku, který savec spotřebuje, spotřebují mitochondrie',
    u: 'https://doi.org/10.1152/physrev.1997.77.3.731',
  },
  poulton2021: {
    n: 'Poulton a kol. (2021), Nature 592, 232: kyslík ve vzduchu poprvé asi před 2,43 miliardy let, natrvalo asi před 2,22 miliardy let',
    u: 'https://doi.org/10.1038/s41586-021-03393-7',
  },
  hoffman2017: {
    n: 'Hoffman a kol. (2017), Science Advances 3, e1600983: sněhová koule – led až k rovníku ve dvou zaledněních (první 717–659 milionů let, druhé trvalo nejméně 5 milionů let a skončilo před 635 miliony let)',
    u: 'https://doi.org/10.1126/sciadv.1600983',
  },
  ics2024: {
    n: 'Mezinárodní stratigrafická komise: Mezinárodní chronostratigrafická tabulka (12/2024) – začátek kambria 538,8 ± 0,2 milionu let, druhohory 251,9–66,0 milionu let',
    u: 'https://stratigraphy.org/ICSchart/ChronostratChart2024-12.pdf',
  },
  shu1999: {
    n: 'Shu a kol. (1999), Nature 402, 42: nejstarší obratlovci bez čelistí z Čcheng-ťiangu (Čína, asi 518 milionů let), dlouzí asi 2,5–2,8 cm',
    u: 'https://doi.org/10.1038/46965',
  },
  coates1990: {
    n: 'Coates a Clack (1990), Nature 347, 66 a (1991), Nature 352, 234: první čtyřnožci měli prsty i žábry – nohy s prsty vznikly ve vodě',
    u: 'https://doi.org/10.1038/347066a0 https://doi.org/10.1038/352234a0',
  },
  niedzwiedzki2010: {
    n: 'Niedźwiedzki a kol. (2010), Nature 463, 43: stopy čtyřnožců ze Zachełmie (Polsko) staré asi 395 milionů let',
    u: 'https://doi.org/10.1038/nature08623',
  },
  brusatte2015: {
    n: 'Brusatte, O’Connor a Jarvis (2015), Current Biology 25, R888: ptáci se vyvinuli z dinosaurů, a jsou to tedy dinosauři',
    u: 'https://doi.org/10.1016/j.cub.2015.08.003',
  },
  renne2013: {
    n: 'Renne a kol. (2013), Science 339, 684: dopad v Chicxulubu a vymírání na konci křídy před 66,04 milionu let',
    u: 'https://doi.org/10.1126/science.1230492',
  },
  trex_nmnh: {
    n: 'Smithsonian 3D: kostra T. rexe nalezená v Montaně (jediné zvíře); Triceratops pod ní je složený z více jedinců',
    u: 'https://3d.si.edu/t-rex',
  },
  purgatorius2021: {
    n: 'Wilson Mantilla a kol. (2021), Royal Society Open Science: Purgatorius, nejstarší známý příbuzný primátů, žil 105–139 tisíc let po dopadu – ve stejném kraji Montany, odkud je T. rex v obraze',
    u: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8074693',
  },
  burgess: {
    n: 'Royal Ontario Museum, The Burgess Shale: Anomalocaris, Opabinia a další zvířata z obrazu kambrického moře (asi 505–508 milionů let)',
    u: 'https://burgess-shale.rom.on.ca/',
  },
  stanley2016: {
    n: 'Stanley (2016), PNAS 113, E6325: na konci permu vymřelo asi 81 % mořských druhů (ne 90–96 %, jak se dřív uvádělo)',
    u: 'https://doi.org/10.1073/pnas.1613094113',
  },
  fernandez2013: {
    n: 'Fernandez a kol. (2013), PLoS ONE 8, e64978: Thrinaxodon, příbuzný předků savců, v zasypané noře krátce po vymírání na konci permu',
    u: 'https://doi.org/10.1371/journal.pone.0064978',
  },
  hug2016: {
    n: 'Hug a kol. (2016), Nature Microbiology 1, 16048: nový strom života z genomů – bakterie, archea a eukaryota',
    u: 'https://doi.org/10.1038/nmicrobiol.2016.48',
  },
  yaemsiri2010: {
    n: 'Yaemsiri a kol. (2010), J. Eur. Acad. Dermatol. Venereol. 24, 420: nehty na rukou rostou asi 3,47 mm za měsíc',
    u: 'https://doi.org/10.1111/j.1468-3083.2009.03426.x',
  },
  wells1963: {
    n: 'Wells (1963), Nature 197, 948: denní přírůstky korálů ze středního devonu – asi 400 dní v roce',
    u: 'https://doi.org/10.1038/197948a0',
  },
  /* 3.1: P16 Kulička na Václaváku (scénář 22. 12. 2026) */
  thomson1904: {
    n: 'J. J. Thomson (1904), Philosophical Magazine 7, 237: atom jako kladně nabitá koule s rozptýlenými elektrony',
    u: 'https://doi.org/10.1080/14786440409463107',
  },
  geiger1909: {
    n: 'Geiger a Marsden (1909), Proc. R. Soc. A 82, 495: částice alfa se od kovové fólie odrážejí i zpátky (platina asi 1 z 8 000)',
    u: 'https://doi.org/10.1098/rspa.1909.0054',
  },
  rutherford1911: {
    n: 'Rutherford (1911), Philosophical Magazine 21, 669: ve zlaté fólii tlusté asi 0,00004 cm se asi 1 částice alfa z 20 000 stočí v průměru o 90°; hmota atomu v malém jádře',
    u: 'https://doi.org/10.1080/14786440508637080',
  },
  rutherford1938: {
    n: 'Rutherford: The Development of the Theory of Atomic Structure (přednáška 1936), in Needham a Pagel (eds.), Background to Modern Science, Cambridge 1938, s. 68–69: výrok o granátu a hedvábném papíru',
  },
  codata2018: {
    n: 'CODATA 2018 (Tiesinga a kol., Rev. Mod. Phys. 93, 025010, 2021): Bohrův poloměr 52,9 pm, poloměr protonu 0,8409 fm, poměr hmotností částice alfa a elektronu 7 294,3, protonu a elektronu 1 836,15',
    u: 'https://physics.nist.gov/cuu/Constants/',
  },
  vaclavak: {
    n: 'Pražská informační služba (prague.eu): Václavské náměstí je dlouhé 750 m a široké 63 m nahoře a 48 m dole',
    u: 'https://www.prague.eu/cs/objekt/mista/129/vaclavske-namesti',
  },
  openstax_jadro: {
    n: 'OpenStax University Physics 3, kap. 10.1 Properties of Nuclei: poloměr jádra r = 1,2 fm · A^(1/3), hustota jader asi 2,3·10¹⁷ kg/m³',
    u: 'https://openstax.org/books/university-physics-volume-3/pages/10-1-properties-of-nuclei',
  },
  watson1953: {
    n: 'Watson a Crick (1953), Nature 171, 737: dvojšroubovice DNA o průměru asi 20 Å (2 nm)',
    u: 'https://doi.org/10.1038/171737a0',
  },
  walpole2012: {
    n: 'Walpole a kol. (2012), BMC Public Health 12, 439: dospělí lidé vážili v roce 2005 dohromady asi 287 milionů tun, průměr 62 kg',
    u: 'https://doi.org/10.1186/1471-2458-12-439',
  },
  un_wpp2024: {
    n: 'OSN: World Population Prospects 2024 (lidí je přes 8 miliard, osmá miliarda 15. 11. 2022)',
    u: 'https://population.un.org/wpp/',
  },
  winter2009: {
    n: 'Winter (2009), Biomechanics and Motor Control of Human Movement, 4. vyd., tab. 4.1 podle Dempstera (1955): ruka váží asi 0,6 % hmotnosti těla',
  },
  pauli1925: {
    n: 'W. Pauli (1925), Zeitschrift für Physik 31, 765: dva elektrony nemohou být ve stejném stavu (vylučovací princip)',
    u: 'https://doi.org/10.1007/BF02980631',
  },
  dyson1967: {
    n: 'Dyson a Lenard (1967), J. Math. Phys. 8, 423: hmota je stabilní a má objem díky Pauliho principu (stabilita hmoty); kratší důkaz Lieb a Thirring (1975), Phys. Rev. Lett. 35, 687',
    u: 'https://doi.org/10.1063/1.1705209',
  },
  horizons_p16: {
    n: 'JPL Horizons: z Českého ráje (50,52° s. š., 15,22° v. d.) 15. 2. 2027 ve 21:00 UT je Jupiter 48° nad jihovýchodem (azimut 137°), jasnost −2,6, vzdálenost 4,365 AU (653 milionů km); Slunce −43°',
    u: 'https://ssd.jpl.nasa.gov/horizons/',
  },
  freitas1999: {
    n: 'Freitas (1999), Nanomedicine I, kap. 3.1: lidské tělo (70 kg) má asi 7·10²⁷ atomů',
    u: 'https://www.nanomedicine.com/NMI/3.1.htm',
  },
  esa_hvezdy: {
    n: 'ESA: How many stars are there in the Universe? – asi 10²² až 10²⁴ hvězd',
    u: 'https://www.esa.int/Science_Exploration/Space_Science/Herschel/How_many_stars_are_there_in_the_Universe',
  },
  hyperphysics_atom: {
    n: 'HyperPhysics (R. Nave, Georgia State University), Multiple Scattering: zlato má jádro o poloměru asi 7 fm a atom asi 0,13 nm',
    u: 'https://hyperphysics.gsu.edu/hbase/Nuclear/mulscat.html',
  },
  teara_marsden: {
    n: 'Te Ara – Dictionary of New Zealand Biography: Ernest Marsden, narozen 19. 2. 1889; v roce 1909, v posledním roce studia, pracoval s Geigerem',
    u: 'https://teara.govt.nz/en/biographies/4m41/marsden-ernest',
  },
  nrc_geiger: {
    n: 'U.S. NRC, slovník: Geiger-Mueller counter – pojmenovaný po Hansi Geigerovi a W. Muellerovi',
    u: 'https://www.nrc.gov/reading-rm/basic-ref/glossary/geiger-mueller-counter',
  },
  nasa_neutron: {
    n: 'NASA Science: Neutron Stars Are Weird – kostka cukru hmoty neutronové hvězdy by vážila asi bilion kilogramů',
    u: 'https://science.nasa.gov/universe/stories/quick-reads/neutron-stars-are-weird/',
  },
  /* P17 Elektron není kulička (24. 12. 2026) */
  horizons_p17: {
    n: 'JPL Horizons: z Českého ráje (50,52° s. š., 15,22° v. d.) 8. 1. 2027 ve 20:30 UT je Slunce 49° a Měsíc 42° pod obzorem (osvětlený z 1 %); mlhovina M 42 podle katalogu 33° nad jihojihovýchodem',
    u: 'https://ssd.jpl.nasa.gov/horizons/',
  },
  maiz2022: {
    n: 'Maíz Apellániz a kol. (2022), Astronomy & Astrophysics 657, A131 (projekt Villafranca, Gaia EDR3): hvězdokupa v mlhovině v Orionu je daleko 390 ± 2 pc, tedy 1 272 světelných let',
    u: 'https://arxiv.org/abs/2110.01464',
  },
  purves_tycinky: {
    n: 'Purves a kol., Neuroscience, 2. vyd. (NCBI Bookshelf): za slabého světla vidí jen tyčinky, barvy rozlišují až čípky',
    u: 'https://www.ncbi.nlm.nih.gov/books/NBK10850/',
  },
  nist_vodik: {
    n: 'NIST Atomic Spectra Database: čáry vodíku 656,28 · 486,13 · 434,05 · 410,17 · 397,01 nm (ve vzduchu)',
    u: 'https://physics.nist.gov/PhysRefData/ASD/lines_form.html',
  },
  nist_kyslik: {
    n: 'NIST Atomic Spectra Database: zakázané čáry dvakrát ionizovaného kyslíku 495,89 a 500,68 nm (zelené čáry mlhovin)',
    u: 'https://physics.nist.gov/PhysRefData/ASD/lines_form.html',
  },
  balmer1885: {
    n: 'J. J. Balmer (1885), Annalen der Physik 25, 80 (anglicky v knize The World of the Atom, 1966): čtyři čáry podle Ångströma, výpočet páté čáry, o které nevěděl, a odpověď profesora Hagenbacha, že další čáry už změřili Vogel a Huggins, i ve světle bílých hvězd',
    u: 'https://web.lemoyne.edu/giunta/balmer.html',
  },
  mactutor_balmer: {
    n: 'MacTutor (Univerzita St Andrews): Johann Balmer, 1. 5. 1825 – 12. 3. 1898, od roku 1859 až do smrti učitel matematiky na dívčí škole v Basileji',
    u: 'https://mathshistory.st-andrews.ac.uk/Biographies/Balmer/',
  },
  hls_balmer: {
    n: 'Historisches Lexikon der Schweiz, heslo Balmer, Johann Jakob: poměry čísel ho zajímaly ve stavbách (Šalamounův chrám, bosácký kostel v Basileji) i ve vzdálenostech čar vodíku',
    u: 'https://hls-dhs-dss.ch/de/articles/028774/',
  },
  bohr1913: {
    n: 'N. Bohr (1913), Philosophical Magazine 26, 1: Balmerovo pravidlo vysvětlené přechody elektronu mezi hladinami',
    u: 'https://doi.org/10.1080/14786441308634955',
  },
  olsen_mcdonald: {
    n: 'J. D. Olsen a K. T. McDonald (Princeton, 2005): Classical Lifetime of a Bohr Atom – elektron na dráze by podle klasické fyziky spadl do jádra za 1,6·10⁻¹¹ s',
    u: 'https://home.agh.edu.pl/~czapli/Classical%20Lifetime%20of%20a%20Bohr%20Atom_Olsen.pdf',
  },
  nobel1906: {
    n: 'Nobelova cena za fyziku 1906: J. J. Thomson za výzkum vedení elektřiny plyny (při něm roku 1897 objevil elektron)',
    u: 'https://www.nobelprize.org/prizes/physics/1906/summary/',
  },
  nobel1937: {
    n: 'Nobelova cena za fyziku 1937: C. Davisson a G. P. Thomson za objev ohybu elektronů na krystalech',
    u: 'https://www.nobelprize.org/prizes/physics/1937/summary/',
  },
  tonomura1989: {
    n: 'A. Tonomura a kol. (1989), American Journal of Physics 57, 117: elektrony po jednom, mezi dvěma po sobě jdoucími průměrně 150 km, ze zdroje ke stínítku 1,5 m; pruhy se ukázaly po tisících dopadů (místo dvou štěrbin tenké nabité vlákno)',
    u: 'https://doi.org/10.1119/1.16104',
  },
  bach2013: {
    n: 'R. Bach a kol. (2013), New Journal of Physics 15, 033018: elektrony po jednom přes dvě skutečné štěrbiny, které jde zakrývat',
    u: 'https://doi.org/10.1088/1367-2630/15/3/033018',
  },
  openstax_vlny: {
    n: 'OpenStax University Physics 1, kap. 16.6 Standing Waves and Resonance: na struně s pevnými konci vznikají jen vlny s celým počtem půlvln',
    u: 'https://openstax.org/books/university-physics-volume-1/pages/16-6-standing-waves-and-resonance',
  },
  openstax_vodik: {
    n: 'OpenStax University Physics 3, kap. 8.1 The Hydrogen Atom: hladiny −13,6 eV / n², hustota pravděpodobnosti stavů s a p; elektron nemá dráhu, jen oblak',
    u: 'https://openstax.org/books/university-physics-volume-3/pages/8-1-the-hydrogen-atom',
  },
  born1926: {
    n: 'M. Born (1926), Zeitschrift für Physik 37, 863: vlna dává jen pravděpodobnost, kde se částice najde',
    u: 'https://doi.org/10.1007/BF01397477',
  },
  hrad_cz: {
    n: 'Správa Pražského hradu: Pražský hrad založil kolem roku 880 kníže Bořivoj',
    u: 'https://www.hrad.cz/cs/prazsky-hrad-pro-navstevniky',
  },
  nasa_protuberance: {
    n: 'NASA (APOD 4. 3. 2014, Sun and Prominence): protuberance je oblak plynu, který nad povrchem Slunce drží jeho magnetické pole; snímek v jediné barvě světla vodíku',
    u: 'https://science.nasa.gov/image-article/apod-2014-march-4-sun-and-prominence/',
  },
};

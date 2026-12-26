# Sluneční soustava 200 – autoři, zdroje a licence

Stav k 25. 12. 2026, verze 3.3 (zkušební; dřívější stav popisu 1.2 doplněn o oddíly pro 1.8b–3.0).

## Autorství
- Námět, zadání, odborná kontrola a testování: **Ing. Ondřej Kaplan, Ph.D.** (kontakt je v nápovědě aplikace).
- Kód napsaly podle jeho zadání modely **Claude Fable 5.2**, od verze 2.1 též **Claude Opus 5.5** a od verze 3.2 **Claude Opus 5.6** (Anthropic). Vývoj probíhal po iteracích ve větvích `iterace-N`; každou verzi hlídají automatické testy (`npm test`, `npm run test:fakta`).
- Aplikace je zdarma, bez reklam a bez registrace. Neodesílá žádné údaje; nastavení a postup hry ukládá jen do úložiště prohlížeče.

## Verze 3.2: obrazy v příbězích, povrch Slunce, písma a ikony
- **Obrazy v příbězích** (`dist/obr/`): celý soupis s autory, licencemi, adresami a nástroji je v `zdroje/ILUSTRACE.md`
  (tvoří se ze `src/data/obrazy.js`); v aplikaci je ukáže 📚 u každé kapitoly. Cizí podklady s povinným uvedením autora:
  - **CC BY 4.0:** snímky vesmírného dalekohledu Webb (ESA/Webb: weic2330a, weic2307a, weic2303a), snímky ESO (eso2507a, eso1436a),
    3D skeny rukou „Hand Nadia“ (3dscanservice) a „Hand“ (sk1kko) ze Sketchfabu, film povrchu Slunce z dalekohledu
    Daniela K. Inouyeho (NSO/AURA/NSF). Příběh P17: mlhovina v Orionu z Hubbleova dalekohledu (heic0601a; NASA, ESA, M. Robberto,
    Space Telescope Science Institute/ESA, a tým Hubble Space Telescope Orion Treasury Project), 3D sken spektroskopu (Virtual
    Museums of Małopolska), petrolejová lampa (Tijerín Art Studio), kytara (davidstr) a planetostroj „orrery“
    (korolevalidia) ze Sketchfabu, polohy měst z GeoNames,
    protuberance v čáře H-alfa (noao-5007, NSO/AURA/NSF, archiv NOIRLab). Příběh P15: zvířata z diorámat „Cambrian“
    a „Ordovician“ (Dolores), 3D sken velemloka japonského (Darwinovo muzeum v Moskvě) a model „Brachiosaurus V1“ (Richard Reimer)
    ze Sketchfabu.
  - **ODbL:** domy a ulice Prahy © přispěvatelé OpenStreetMap (https://www.openstreetmap.org/copyright).
  - **CC0 a volná díla:** panoramata Poly Haven (Greg Zaal, Grzegorz Wronkowski, Andreas Mischok, Oliksiy Yakovlyev), kostra
    mamuta USNM 23792 (Smithsonian Institution), korál YPM IP 009158 (Yale Peabody Museum, foto Susan H. Butts), postavy MakeHuman,
    siluety PhyloPic, struktura DNA 1BNA (RCSB PDB), mapy a snímky NASA (Blue Marble, Black Marble, SDO/AIA, WMAP, CGI Moon Kit),
    vločky Wilsona Bentleyho, sídla a hranice Natural Earth, výšky AWS Terrain Tiles, 3D skeny kalamáře, skorce vodního a špačka
    (Virtual Museums of Małopolska), 3D sken koster T. rexe a Triceratopse (Smithsonian Institution, Digitization Program Office), 3D sken
    trilobita PRI 76837 (Paleontological Research Institution, Digital Atlas of Ancient Life), modely a povrchy Poly Haven
    (brass_candleholders, wooden_table_02, round_spectacles, pocket_watch, dark_wood, plaster_grey_04, coral_mud_01, street_rat od
    Seana Buckleyho, dead_tree_trunk, burned_ground_01, red_dirt_mud_01 a white_plaster_02 od Roba Tuytela, dead_tree_trunk_02
    od Jenelle van Heerden a Rica Cillierse, root_cluster_02 od Jenelle van Heerden, shrub_04 od Rica Cillierse, fern_02
    a forest_ground_04 od Roba Tuytela a Rica Cillierse, moss_wood od Roba Tuytela, japanese_cedar_bark od Charlotte Baglioni).
  - **Volně přístupná vědecká data:** spektrum Slunce z Kitt Peaku (Wallace, Hinkle, Livingston a Davis 2011, National Solar Observatory).
- **Skeny povrchů krajiny** (3.3, `dist/krajina/povrchy.webp`, `tools/krajina/povrchy.py`; použitý je reliéf, drsnost a světlost, ne barva), vše CC0:
  Poly Haven – Rock Boulder Dry (Dimitrios Savva, Rico Cilliers), Rock Face 03 (Dario Barresi, Rico Cilliers), Moon Macro 01 (Greg Zaal,
  Jenelle van Heerden, Rico Cilliers, Dario Barresi), Gravelly Sand (Dario Barresi), Snow 02 (Rob Tuytel), Damp Beach Sand a Seaside Rock
  (Dimitrios Savva), Dry River Pebbles (Amal Kumar); ambientCG – Ice003 a Lava005.
- **Pobřeží, jezera a voda v krajině** (3.3), podrobně `zdroje/VODA.md`:
  - břehy moří a velkých jezer Země: Natural Earth 1 : 10 milionům (volné dílo, https://www.naturalearthdata.com), přepočtené na
    vzdálenost od břehu (`tools/krajina/pobrezi.py`, `dist/krajina/pobrezi.webp`);
  - metanová moře Titanu a Loki Patera na Io: jména, středy a rozměry z IAU Gazetteer of Planetary Nomenclature
    (USGS Astrogeology, https://planetarynames.wr.usgs.gov), jen čísla; žhavý okraj lávových jezer podle A. Mury a kol. (2024),
    Communications Earth & Environment 5 (sonda Juno, přístroj JIRAM), jen čísla;
  - vlny, třpyt, kaustiky a odraz krajiny jsou vlastní výpočet podle pramenů v `zdroje/VODA.md`; zrcadlová kamera převzatá
    z repa Barrandov (O. Kaplan, MIT).
- **Tónová křivka ACES** (3.3, `src/render/tonovani.js`): aproximace RRT a ODT Stephena Hilla (BakingLab, licence MIT) k Academy Color Encoding System.
- **Povrch Slunce zblízka** (`dist/nitro/granule_*.webp`): skutečná granulace z filmu DKIST (10. 12. 2019, 705 nm), složená na dlaždici
  nástrojem `tools/slunce/granulace.py`. **Chvění Slunce ve „Zvonu“:** kulové funkce pěti druhů kmitů, počítané ve shaderu.
- **Slunce ve filtru H-alfa** (`dist/maps/slunce_ha*.webp`, `slunce_prot.webp`): mapa celého povrchu a protuberance složené z 28 denních
  snímků sítě GONG, 3.–30. 8. 2024 (`tools/slunce/filtry.py`). Data GONG: Integrated Synoptic Program, National Solar Observatory, provozuje
  AURA podle dohody s NSF, s přispěním NOAA. Jádra skvrn jsou z mapy odebraná, aplikace má vlastní (stejné ve všech filtrech).
- **Slunce ve filtru 304 Å** (`dist/maps/slunce_uv*.webp`): totéž z denních snímků sondy SDO, přístroj AIA. Courtesy of NASA/SDO and the AIA,
  EVE, and HMI science teams.
- **Vzdálenosti kulových hvězdokup** (M 4, M 22, M 54, NGC 2808, NGC 6397, Terzan 5): H. Baumgardt a E. Vasiliev (2021), MNRAS 505, 5957
  (družice Gaia a Hubbleův dalekohled); tabulka https://people.smp.uq.edu.au/HolgerBaumgardt/globular/. Jen čísla.
- **Kolikrát se do tělesa vejde Země:** objemy se zploštěním, zkoušené proti NASA NSSDCA Planetary Fact Sheet. Jen čísla.
- **Odrazivost planet, Měsíce a Pluta:** geometrické albedo z NASA NSSDCA Planetary Fact Sheets (staženo 26. 12. 2026). Jen čísla.
- **Hlas průvodkyně** v příběhu P17: ElevenLabs Eleven v4, hlas Katy (namluveno 24. 12. 2026, `dist/vo/`), stejně jako P01, P02, P14, P15 a P16.
- **Brnknutí na strunu** (P17, `src/audio/struna.js`): výpočet v prohlížeči podle K. Karpluse a A. Stronga (1983), Computer Music
  Journal 7(2), 43–55. Žádná cizí nahrávka.
- **Písmo titulků** Fraunces (`dist/fonts/fraunces-*.woff2`): SIL Open Font License 1.1, © The Fraunces Project Authors.
- **Rukopis na Balmerově papíru** (`dist/fonts/rukopis.woff2`): výběr znaků z písma Meddon, SIL Open Font License 1.1, © 2011 Vernon Adams.
- **Ikony rozhraní** (`dist/fonts/ikony.woff2`): Phosphor Icons 2.1.1, řez duotone (MIT, © Phosphor Icons), a vlastní hvězdářské
  znaky; sestavení `tools/ikony/build.py`.
- Všechno ostatní na obrazech příběhů jsou vlastní modely (Blender) a vlastní kresba podle rozměrů z pramenů pod 📚.

## Verze 3.1: příběh Slunce nespěchá a nitro Slunce
- **Stavba nitra Slunce:** Model S (J. Christensen-Dalsgaard a kol. 1996, Science 272, 1286), volně dostupná data
  Aarhuské univerzity, https://users-phys.au.dk/~jcd/solar_models/. V aplikaci je tabulka 72 hloubek.
- **Zvuk Slunce:** skládá se v prohlížeči ze sinusů podle kmitočtů změřených sítí BiSON (A.-M. Broomhall a kol. 2009,
  MNRAS 396, L100). Žádná cizí nahrávka.
- **Proudění, řez, pohled zevnitř, sklenice, mikroskop:** vlastní kód a vlastní kresba. Stínohra je od 3.2 z modelů (viz výše).
  Proporce siluety Věstonické venuše jsou odečtené z fotografie originálu (Wikimedia Commons, `Vestonicka_venuse_edit.jpg`); fotografie
  v aplikaci není.
- Prameny tvrzení v příběhu má každá kapitola pod 📚, přehled a seznam ilustrací je v `zdroje/SLUNCE_NITRO.md`.

## Verze 3.1: příběh Kulička na Václaváku (P16)
- **Hlas průvodkyně:** ElevenLabs Eleven v4, hlas Katy (namluveno 22. 12. 2026, `dist/vo/`), stejně jako P01, P02, P14 a P15.
- **Měřítko 10ⁿ, oblaky elektronů, dráhy částic alfa, dotek zblízka:** vlastní výpočet a kresba (`src/render/pribehy/atom_*.js`,
  `src/ui/pribehy/atom_hud.js`). Obrazy (ruka, buňky, DNA, laboratoř, Praha, kulička, kostka cukru) jsou od 3.2 z modelů, viz výše. Délka
  a šířka náměstí podle Pražské informační služby (750 m, 63 a 48 m), domy z OpenStreetMap. Jupiter stojí tam, kde ho 15. 2. 2027
  udává JPL Horizons. Čísla z pramenů a seznam ilustrací je v `zdroje/ATOM.md`, prameny každé kapitoly pod 📚.

## Verze 3.1: příběh Buňka, která nikdy neumřela (P15)
- **Hlas průvodkyně:** ElevenLabs Eleven v4, hlas Katy (namluveno 22. 12. 2026, `dist/vo/`), stejně jako P01, P02 a P14.
- **Kůže pod mikroskopem, cesta po předcích, mladá Země, srážka, strom života, hodiny dne:** vlastní modely a kresba
  (`src/render/pribehy/kuze_scena.js`, `cesta_*.js`, `pocatek_scena.js`, `strom_zivota.js`, `jaro_scena.js`, `src/ui/pribehy/bunka_hud.js`), od 3.2 s cizími
  podklady uvedenými výše. Měsíc nad jihem stojí tam, kde ho udává JPL Horizons. Čísla z pramenů a seznam ilustrací je
  v `zdroje/BUNKA.md`, prameny každé kapitoly pod 📚.

## Verze 3.1: příběh Slza stará 13,8 miliardy let (P14)
- **Hlas průvodkyně:** ElevenLabs Eleven v4, hlas Katy (namluveno 20. 12. 2026, `dist/vo/`), stejně jako P01 a P02;
  představení Kristíny (`p00`) týž večer.
- **Kalendář vesmíru, tabulka původu, misky, počítadlo, lupa, pec:** vlastní kód a kresba (`src/ui/pribehy/slza_hud.js`,
  `src/render/pribehy/slza_*.js`). Okno, hvězda, mračno, disk, vločky a koloběh vody jsou od 3.2 ze skutečných snímků (viz výše). Čísla
  z pramenů a seznam ilustrací je v `zdroje/SLZA.md`, prameny každé kapitoly pod 📚.

## Verze 3.1: příběh Slunce o půlnoci (neutrina)
- **Hlas průvodkyně** v příbězích P01 a P02: ElevenLabs Eleven v4, hlas Katy z knihovny ElevenLabs (namluveno 20. 12. 2026,
  `dist/vo/`), stejně jako ve Výpravách.
- **Průhledná Země:** stavba podle modelu PREM (Dziewonski a Anderson 1981, PEPI 25, 297); dvě oblasti u dna pláště podle
  Garnero a McNamara 2008 (Science 320, 626); mapa povrchu je mapa Země aplikace. Vlastní model (`src/render/pribehy/neu_zeme.js`).
- **Detektory:** rozměry a počty čidel Super-Kamiokande (Fukuda a kol. 2003, NIM A 501, 418) a SNO (Boger a kol. 2000, NIM A 449,
  172); vlastní model ve skutečných rozměrech (`src/render/pribehy/neu_nadrz.js`, `neu_koule.js`), žádná cizí fotografie.
- **Snímek Slunce z neutrin:** spočítaný z měření Super-Kamiokande IV (2024, Phys. Rev. D 109, 092001) – počet za den a noc,
  rozmazání směru; skutečný snímek z 500 dní (NASA APOD 5. 6. 1998) aplikace neukazuje.
- Prameny tvrzení v příběhu má každá kapitola pod 📚, přehled a seznam ilustrací je v `zdroje/NEUTRINA.md`.

## Verze 3.0b: stromy v krajině Země
- **Půda Marsu zblízka:** NASA/JPL-Caltech/MSSS, PIA25175 „Curiosity Finds Gator-Back Rocks on Greenheugh“ (images.nasa.gov,
  volné užití s uvedením autora) – popředí snímku převedené na dlaždici jasu `dist/krajina/mars_det.webp` (`tools/maps/mars_detail.py`,
  originál `zdroje/mars_foto/PIA25175_large.jpg`).
- **Velikosti kamenů:** Golombek, M. & Rapp, D. (1997), Size-frequency distributions of rocks on Mars and Earth analog sites,
  JGR 102(E2), 4117–4129, doi:10.1029/96JE03319; Golombek a kol. (2003), JGR 108(E12), 8086, doi:10.1029/2002JE002035.

- **Pokoje za okny, stopy počasí na omítce, zaparkovaná auta, lavička a koš:** z modelu Barrandova Ondřeje Kaplana (3.2, 24. 12. 2026;
  github.com/OndrejKaplan-DRM/Barrandov, licence MIT © 2026 Ondřej Kaplan). Auta jsou vlastní návrhy bez značek; hrubou úroveň podrobnosti
  počítá znovu `tools/krajina/auta.mjs` (meshoptimizer, MIT).
- **Roční období stromů:** T. Rötzer a F.-M. Chmielewski (2001), Phenological maps of Europe, Climate Research 18, 249–257
  (doi:10.3354/cr018249); rašení a olistění dubu letního: L. Bartošová, Mendelova univerzita v Brně (MendelNet 2008).
- **Stromy:** EZ-Tree 1.1.0 (Daniel Greenheck, npm `@dgreenheck/ez-tree`, licence MIT, `zdroje/ez-tree/LICENSE`) – procedurální
  smrky, borovice, duby, jasany, břízy (osika s kůrou břízy), keře a z nich upravené tropické listnáče a akácie, včetně textur
  kůry a listí z balíčku. Aplikace knihovnu nespouští: `tools/krajina/stromy/bake.mjs` z ní vypeče obrázky z 8 stran do atlasu
  `dist/krajina/stromy_a.webp` a `stromy_n.webp` (1,8 MB). Palma: vlastní generátor (`tools/krajina/stromy/bake_main.js`).
- **Města a vesnice (3.2):** fasády (okna, vchody, výlohy, lodžie, římsy) jsou vlastní modely vykreslené v Blenderu
  (`tools/krajina/fasady.py`); střešní tašky „Roofing Tiles 011 A“, dlažba „Paving Stones 070“ a asfalt „Road 012 A“ z ambientCG.com
  (Lennart Demes, licence CC0 1.0; ambientcg.com/a/RoofingTiles011A, /PavingStones070, /Road012A). Rozmístění domů a ulic je ilustrace, hustota zástavby podle nočních světel NASA Black Marble.
- **Písečné duny (3.2):** vlastní výpočet podle Werner, B. T. (1995), Eolian dunes: Computer simulations and attractor interpretation,
  Geology 23(12), 1107–1110, a Momiji, H. a kol. (2000), Simulation of the effect of wind speedup in the formation of transverse dune
  fields, Earth Surface Processes and Landforms 25(8), 905–918 (`tools/krajina/duny.c`).
- **Oblačná moře obřích planet (3.2):** vlastní výpočet a vlastní kód (`tools/ilustrace/oblaka/`), žádná cizí data. Postup podle přednášek
  A. Schneidera a N. Vose, The Real-time Volumetric Cloudscapes of Horizon: Zero Dawn (SIGGRAPH 2015, Advances in Real-Time Rendering)
  a A. Schneidera, Nubis³ (SIGGRAPH 2023); přiblížení mnohonásobného rozptylu M. Wrenninge, C. Kulla, V. Lundqvist, Oz: The Great and
  Volumetric (SIGGRAPH 2013). Barvy večerní oblohy Uranu podle simulace G. Villanuevy, NASA Scientist Simulates Sunsets on Other
  Worlds (NASA Goddard, 22. 6. 2020); opar nad Venuší podle V. Wilquet a kol. (2009), J. Geophys. Res. 114, E00B42,
  doi:10.1029/2008JE003186. Předlohou vzhledu byly snímky a ilustrace NASA/JPL-Caltech PIA21647, PIA24303 (Juno) a PIA00058 (Voyager 2);
  v aplikaci nejsou.
- **Soumrak na Zemi (3.2):** vícenásobný rozptyl podle S. Hillaire (2020), A Scalable and Production Ready Sky and Atmosphere Rendering
  Technique, Computer Graphics Forum 39(4), doi:10.1111/cgf.14050 (vlastní kód). Sluneční spektrum (ASTM G-173), průřez ozonu (Univerzita
  Brémy) a množství molekul a prachu opsané z ukázky E. Brunetona (2017), precomputed_atmospheric_scattering, licence BSD 3-Clause,
  https://github.com/ebruneton/precomputed_atmospheric_scattering; citlivost oka CIE 1931 vzorci C. Wyman, P.-P. Sloan, P. Shirley (2013),
  Journal of Computer Graphics Techniques 2(2). Ozon a modrá hodina: E. O. Hulburt (1953), J. Opt. Soc. Am. 43, 113; A. Lange a kol. (2023),
  Atmos. Chem. Phys. 23, 14829. Porovnání okem: 16 panoramat soumraku z Poly Haven (CC0), v aplikaci nejsou.
- **Podnebí pro skladbu lesa:** Köppen-Geigerova mapa Beck a kol. (2018), Scientific Data 5:180214, doi:10.1038/sdata.2018.214,
  CC BY 4.0, data figshare doi:10.6084/m9.figshare.6396959 – mapa 1980–2016 (1/12°) zmenšená na 1/6° (`dist/krajina/koppen.png`,
  87 kB, `tools/data/koppen.py`, legenda a citace v `zdroje/koppen/`).

## Verze 3.0: Výpravy vesmírem, Slunce se skvrnami podle cyklu

- **Hlas průvodkyně:** ElevenLabs (elevenlabs.io), model Eleven v4, hlas „Katy“ z veřejné knihovny hlasů (rodilá česká mluvčí),
  tarif Creator s komerční licencí pro řeč (účet Ondřeje Kaplana, prosinec 2026). Nahrávky v `dist/vo/` (klíč = obsah repliky),
  postup `tools/vo/namluv_el.py`; zkoušené a nepoužité hlasy viz `DECISIONS.md`. Dřívější pokusy (Pocket TTS, XTTS-v2) se nepoužily.
- **Texty výprav:** vlastní, každá scéna se zdroji (`src/data/vypravy/zdroje.js`, v aplikaci tlačítko 📚 Zdroje); fakta ověřena
  na stránkách NASA, ESA, ESO, JPL Horizons, nobelprize.org a v článcích (ADS, arXiv) – úplný seznam v `zdroje.js`.
- **Fotky ve výpravách** (`dist/vypravy/foto/`, původ v `zdroje/vypravy_foto.json`): NASA (images.nasa.gov, volné užití s uvedením
  autora) a snímek černé díry Sgr A* – EHT Collaboration / ESO (eso2208-eht-mwa, CC BY 4.0).
- **Číslo slunečních skvrn:** SILSO, Royal Observatory of Belgium, Brusel (měsíční řada verze 2 přes NOAA SWPC, roční průměry
  1700–1748); předpověď cyklu 25 NOAA SWPC. Kopie dat `zdroje/slunce_cyklus/`, převod `tools/data/slunce_ssn.py`. Model skupin:
  Hathaway (2011, Solar Physics 273, 221; arXiv 1108.1722) – tvar cyklu a střední šířka; Gnevyšev–Waldmeierovo pravidlo
  (Petrovay a van Driel-Gesztelyi 1997); rozdílná rotace skvrn (Newton a Nunn 1951); okrajové ztmavení (Cox 2000, Allen's
  Astrophysical Quantities, 550 nm).

## Verze 2.6: Screenshoter 0.3.0, rychlejší přistání, kotouče Slunce a Měsíce z povrchu

Vlastní kód, žádný vnější zdroj. `src/vendor/screenshoter.js` je kopie Screenshoteru 0.3.0 (beze změn; snímky WebP
s metadaty, složka `Screenshots/` vedle `index.html`). Zvětšení kotoučů Slunce a Měsíce z povrchu (×K podle zorného pole,
u zatmění skutečná velikost) je vlastní výpočet; velikost na obloze dál z poloměrů a vzdáleností těles (NASA fact sheets).

## Verze 2.5: Screenshoter v nabídce ☰, verze ve složce

Vlastní kód, žádný vnější zdroj. `src/vendor/screenshoter.js` je kopie Screenshoteru 0.2.0 (zapnutí a vypnutí z nabídky).
Verze ve složce (`tools/build/build_slozka.mjs`) obsahuje tatáž data jako verze v jednom souboru, jen rozdělená do souborů.

## Verze 2.4b: nahrávání testu (Screenshoter)

Vlastní kód, žádný vnější zdroj. `src/vendor/screenshoter.js` je kopie nástroje Screenshoter 0.1.0
(https://github.com/OndrejKaplan-DRM/Screenshoter, stejný autor a zadavatel). Zapíná se jen pro testování (`?nahravani`
nebo tajné menu); snímky a záznam relace ukládá jen do počítače uživatele, nic neodesílá.

## Verze 2.4: přistání a vzlet, oslnění, Slunce odsud, moře

| Co | Zdroj | Licence / použití |
|---|---|---|
| Sluneční konstanta 1 361 W/m², úhlový průměr Slunce 1 919″ ve vzdálenosti 1 AU, „Solar irradiance“ planet (Merkur 9 082,7 … Pluto 0,873 W/m², kontrola výpočtu 1 361 / d²) | NASA NSSDCA Earth, Sun a Planetary Fact Sheets (nssdc.gsfc.nasa.gov/planetary/factsheet/, staženo 29. 11. 2026) | údaje |
| Moře: vlnky, Fresnelův odraz, zlatá a stříbrná cesta (mikroploškový odraz Cook–Torrance, GGX + Smith) | vlastní kód podle oceánu Oliverovy Planetky 8 (`src/world/ocean.js`, projekt téhož autora, se svolením) | MIT (tento repozitář) |
| Rozptyl sklonů vlnek podle rychlosti větru σ² ≈ 0,003 + 0,00512·v | Cox, C., Munk, W. (1954), J. Opt. Soc. Am. 44, 838 (https://doi.org/10.1364/JOSA.44.000838); ověřeno 24. 12. 2026: abstrakt uvádí (tan 16°)² při 14 m/s, složky napříč a po větru 0,003 + 0,00192·v a 0,00316·v opisuje zpráva Guinn, Plass a Kattawar (https://apps.dtic.mil/sti/tr/pdf/ADA056850.pdf). Od 3.2 se stejným vzorcem kreslí odlesk Slunce na moři při pohledu z vesmíru | vzorec |
| Oslnění v oku úměrné 1/θ² (rozptyl v oku a v objektivu) | Vos, J. J. (1984) a CIE – tvar závislosti z paměti, neověřeno; síla a velikost jádra nastavené podle vzhledu | tvar závislosti |

## Verze 2.3: chůze, zajímavosti po přistání, prstence, oblaka obrů v pohybu

| Co | Zdroj | Licence / použití |
|---|---|---|
| Rychlosti větrů (Jupiter do 150 m/s pod 30° a 40 m/s nad 30°, Saturn 400 / 150, Uran 0–250, Neptun 0–580, Mars 2–30 m/s, Venuše u povrchu 0,3–1 m/s, Země 0–100 m/s), hustota u hladiny 1 baru, výšky stupnice (J 27, S 59,5, U 27,7, N 19,1–20,3 km) | NASA NSSDCA Planetary Fact Sheets (nssdc.gsfc.nasa.gov/planetary/factsheet/) | údaje |
| Bouře na rovníku Saturnu se pohybují na východ rychlostí až 450 m/s | popis snímku PIA05386 (NASA/JPL/Space Science Institute) v NASA Image and Video Library | údaj; snímek v aplikaci není |
| Prstence: složení, rozměry a vznik (texty „💍 co to je?“) | popisy snímků PIA00658, PIA01976, PIA00142, PIA01493, ARC-1986-A86-7011, ARC-1989-A89-7042 (Voyager, Galileo, Cassini; NASA/JPL, NASA Ames) | údaje; snímky v aplikaci nejsou |
| Chodec (tíže, šouravý krok, klokaní poskoky, klouzání po ledu, odlet skokem) | vlastní kód; vzor ovládání a pocitu: chodec Oliverovy Planetky 8 (`src/engine/controls.js`, projekt téhož autora) – kód se nekopíroval | MIT (tento repozitář) |
| Směr větrů podle šířky u obrů a Venuše, rychlost větru na Titanu | z paměti – neověřeno (označeno v `src/render/krajina.js`) | – |

## Verze 2.2 a 2.2b: krajina a obloha z povrchu
| Co | Zdroj | Licence / podmínky |
|---|---|---|
| Rozměry konvektivních věží v oblacích Jupiteru (asi 50 km široké a vysoké, 2.2b) a stíny vyvýšených oblaků Neptunu | popisy snímků v NASA Image and Video Library: PIA21647 (Juno, 19. 5. 2017) a PIA02220 (Voyager 2, 1989); výškové škály atmosfér NASA NSSDCA Fact Sheets – jen čísla, snímky v aplikaci ani v repu nejsou | údaje; snímek PIA21647 je zpracování G. Eichstädta a S. Dorana (CC BY-NC-SA) z dat NASA/JPL-Caltech/SwRI/MSSS, PIA02220 NASA/JPL |
| Výšková mapa Měsíce (`dist/maps/dem/moon*.webp`: celé těleso 4 body na stupeň, výřezy 16 bodů na stupeň kolem míst přistání) | NASA LRO LOLA, „CGI Moon Kit“ NASA Scientific Visualization Studio (E. Wright), soubor `ldem_16.tif`, https://svs.gsfc.nasa.gov/4720; převod `tools/data/dem_build.py` | volné dílo NASA |
| Výšková mapa Marsu (`dist/maps/dem/mars*.webp`) | NASA MGS MOLA MEGDR, PDS Geosciences Node, `megt90n000eb.img` (16 bodů na stupeň), https://pds-geosciences.wustl.edu/mgs/mgs-m-mola-5-megdr-l3-v1/ | volné dílo NASA |
| Model rozptylu světla v atmosféře (Rayleigh, Mie, ozon) a hodnoty pro Zemi | E. Bruneton, F. Neyret (2008): *Precomputed Atmospheric Scattering*, Computer Graphics Forum 27(4); fázová funkce Cornette & Shanks (1992); jas oblohy pro kalibraci: A. J. Preetham a kol. (1999) | vzorce a čísla z publikací; vlastní kód |
| Lom světla u obzoru | G. G. Bennett (1982), *Journal of Navigation* 35, 255 | vzorec |
| Hodnoty pro Mars, Titan, Venuši, obří planety a Pluto (tlak, teplota, prach, opar, podíl světla u povrchu) | tlak a teplota: NASA NSSDCA Fact Sheets; ostatní odhady z publikací uvedených v `docs/KRAJINA.md` (Huygens DISR, Veněry 13 a 14, vozítka na Marsu, New Horizons) – citace jsou **z paměti, neověřené**, čísla kalibrovaná proti snímkům v `zdroje/povrchy` | odhad |
| Snímky povrchů ke srovnání (jen `zdroje/povrchy`, aplikace je nenačítá) | NASA Image and Video Library: AS15-87-11748, AS15-90-12187, AS17-137-20979 (NASA/JSC), PIA19912 a PIA19400 (NASA/JPL-Caltech/MSSS, PIA19400 též Texas A&M), PIA16769, PIA23240 a PIA24546 (barva oblohy; NASA/JPL-Caltech/MSSS, PIA24546 též ASU: „zhruba tak, jak by scénu viděl člověk na Marsu“), PIA07232 (ESA/NASA/JPL/University of Arizona), PIA19947 (NASA/JHUAPL/SwRI), PIA21842 (NASA/JPL-Caltech/York University), PIA22074 (NASA/JPL-Caltech/Cornell/ASU), PIA26077 (NASA/JPL-Caltech/SwRI/MSSS) – seznam `zdroje/povrchy/README.md` | snímky NASA volně užitelné s uvedením autorů; snímek Huygens ESA s uvedením autorů |

## Verze 2.1: atmosféry a složení, pohled z povrchu, kalibrace poloh
| Co | Zdroj | Licence / podmínky |
|---|---|---|
| Natočení a póly všech těles (IAU WGCCRE 2015) | NAIF PCK `pck00011.tpc` (NASA/JPL NAIF), převod `tools/data/rot_build.py` → `src/data/rot.json` | volné dílo NASA |
| Reference poloh: 996 náhodných případů, referenční scény, dráhy měsíců a planetek, doplňkové členy Měsíce | JPL Horizons API (DE441, modely satelitů JPL, malá tělesa JPL SBDB), dotazy listopad 2026 (`tools/model/vernost/`) | volné dílo NASA/JPL |
| Atmosféry a nitra těles (složení, tlak, teplota, vrstvy) | NASA NSSDCA Planetary Fact Sheets (D. R. Williams), přehledové práce misí (MESSENGER, Juno, Cassini, Dawn, New Horizons) uvedené v `src/data/slozeni.js` | fakta; volné dílo NASA |
| CO₂ v ovzduší Země 1959–2025 | NOAA GML, Mauna Loa, roční průměry (`co2_annmean_mlo.txt`) | volné dílo NOAA |
| Fotografie k porovnání (jen `docs/ref/foto`, aplikace je nenačítá) | NASA Image and Video Library: PIA25179 (NASA/JPL-Caltech/ASU/MSSS/SSI), PIA23134 (NASA/JPL-Caltech/MSSS), PIA17350 (NASA/JPL-Caltech/Malin Space Science Systems/Texas A&M Univ.), PIA17936 a PIA17935 (NASA/JPL-Caltech/MSSS/TAMU), PIA05547 (NASA/JPL/Cornell/Texas A&M) | snímky NASA volně užitelné s uvedením autorů |
| Hvězdy v panelu „Obloha odsud“ | Yale Bright Star Catalogue, 5. vyd. (Hoffleit & Warren 1991), V ≤ 6,3 – stejná data jako hvězdná obloha aplikace (`src/data/stardata.js`) | volná vědecká data |

Měření přesnosti a meze: `docs/VEROHODNOST.md`; porovnání se skutečnými snímky: `docs/REFERENCNI_SNIMKY.md`.

## Licence
| Co | Licence |
|---|---|
| Zdrojový kód (`src/`, `tools/`, `dist/index.html`, `dist/app.js`) | MIT – viz `LICENSE` |
| Texty v aplikaci (karty těles, zajímavosti, nápověda) | CC BY 4.0, autor Ondřej Kaplan |
| Three.js (součást `dist/app.js`) | MIT, © three.js authors |
| Písmo Baloo 2 (`dist/fonts/`) | SIL Open Font License 1.1, © The Baloo 2 Project Authors – `dist/fonts/OFL.txt` |
| Mapy těles, Mléčná dráha | různé, viz tabulka níže – **nespadají pod licenci MIT** |
| Zvuky (`dist/zvuky/`) | CC0, balíčky z opengameart.org – seznam v `zdroje/ZVUKY.md`; ostatní zvuky jsou syntéza v prohlížeči |
| Hudba (`dist/music/`, 16 skladeb) | skladby vytvořil autor ve službě Suno v placeném tarifu (Premier, „Commercial use rights“ – stav účtu ověřen 13. 11. 2026); šíří se jako součást aplikace |

## Data a výpočty
- Polohy planet: střední elementy JPL (Standish) s opravami dopočítanými proti efemeridě JPL DE421. Měsíc: zkrácená řada podle J. Meeuse, *Astronomical Algorithms*. Měsíce planet: elementy a póly IAU, opravy dopočítané proti referenčním polohám.
- Dlouhodobá teorie planet a Pluta pro roky −1000 až 3000 a kontrola věrohodnosti: numerická efemerida JPL DE422 (W. M. Folkner, Jet Propulsion Laboratory); postup v `docs/VEROHODNOST.md`.
- Rozdíl mezi světovým a dynamickým časem (ΔT): polynomy F. Espenaka a J. Meeuse (NASA, *Five Millennium Canon of Solar Eclipses*).
- Zatmění Slunce a Měsíce: katalogy a Besselovy elementy NASA (F. Espenak, J. Meeus, *Five Millennium Canon of Solar Eclipses* a *of Lunar Eclipses*, NASA/GSFC); podle nich se kreslí obrys a dráha stínu a pohled z místa. Přechody planet: katalogy F. Espenaka. Průlety a komety: JPL Horizons, Small-Body Database a CNEOS.
- Planetky a komety: Keplerova dráha z elementů JPL Small-Body Database, bez poruch. Výjimka: u Apophisu jsou tři elementy doladěné tak, aby průlet 13. 4. 2029 vyšel na skutečný čas a vzdálenost (`tools/data/fit_apophis.mjs`); směr průletu je přibližný.
- Fyzikální údaje těles: katalog Stellaria, doplněný a opravený (měsíce Pluta: Weaver et al. 2016, *Science* 351, aae0030; 2I/Borisov a 3I/ATLAS: JPL SBDB).
- Hvězdy a souhvězdí: katalog jasných hvězd a čáry souhvězdí ze Stellaria (GPL v2+ / volná data).

## Ikona aplikace
Ikona na záložce prohlížeče a na ploše telefonu (`dist/icon.svg`, `dist/icon-180.png`) je vlastní návrh autora, převzatý z jeho projektu
Kosmická výprava (`OndrejKaplan-DRM/SolarSystemExperimentsRepo`, `kosmicka-vyprava/icon/`). Pásy planetek (hlavní pás a Kuiperův pás) jsou
ilustrace počítaná programem (`src/render/belts.js`), žádná cizí data.

## Objekty na obloze (verze 1.8b až 2.0)
Fotografie hvězd, mlhovin, hvězdokup a galaxií ve scénách „Objekty na obloze“ (`dist/sky/`, 233 snímků) pocházejí z veřejných archivů
**ESO**, **ESA/Hubble** a **ESA/Webb** (licence CC BY 4.0: smí se šířit a upravovat při uvedení autora) a z archivu **NASA** (jeden snímek NASA/JPL-Caltech/UCLA; volné užití s uvedením autora podle zásad NASA/JPL).
Jsou zmenšené a převedené do WebP; autor každého snímku je uveden přímo v kartě pod fotografií a spolu s odkazem na stránku snímku
v tabulce `zdroje/OBLOHA.md`. Poloha, úhlová velikost a jasnost objektů jsou z katalogu **OpenNGC** (Mattia Verga, CC BY-SA 4.0),
vzdálenosti a zajímavosti z tiskových zpráv ESO, ESA/Hubble a ESA/Webb vyjmenovaných u každého objektu. Tyto fotografie **nespadají
pod licenci MIT** tohoto projektu.

Hvězdy (větev `iterace-23b`): poloha, jasnost a spektrální třída jsou z katalogu **Hipparcos** (ESA 1997), paralaxa z jeho nového zpracování
(F. van Leeuwen 2007), obojí staženo z archivu ESA (https://gea.esac.esa.int/archive/). Zajímavosti o hvězdách jsou vlastním shrnutím úvodních
odstavců hesel **anglické Wikipedie** (CC BY-SA 4.0; odkaz na heslo je u každé hvězdy ve zdrojích). Výřezy „okolí hvězdy“ (43 obrázků) jsou
z mapy hvězd **NASA SVS Deep Star Maps 2020** (https://svs.gsfc.nasa.gov/4851/; NASA/Goddard Space Flight Center Scientific Visualization Studio,
Gaia DR2: ESA/Gaia/DPAC; volné užití s uvedením autora). Jsou vykreslené z katalogů, nejsou to fotografie; úprava: výřez 12° × 12°, převod jasu,
slabá záře kolem nejjasnějších hvězd, u slabších hvězd kroužek uprostřed.

## Povrchy těles
Ze 201 těles má **44 skutečnou mapu** ze snímků sond (na kartě 📷). Zbylých 157 má **ilustraci** vytvořenou programem v tomto projektu (na kartě 🎨, `tools/maps/`), žádná cizí práva se na ně nevztahují.

| Těleso | Zdroj | Licence / podmínky | Velká mapa |
|---|---|---|---|
| Slunce | NASA Solar Dynamics Observatory, AIA 171 Å (jen pro ikonu a rozmístění aktivních oblastí; kotouč je počítaný) | volné dílo NASA, uvádět NASA/SDO | – |
| Merkur | USGS – MESSENGER MDIS Basemap (velká mapa); barva z mapy Stellaria (O. Pluton) | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Venuše | USGS – Magellan C3-MDIR (radar, velká mapa); oblačnost: Stellarium (O. Pluton) | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Země – oblačnost (od verze 3.2) | Solar System Scope (INOVE), „Earth Clouds“ 8K, https://www.solarsystemscope.com/textures/, podle snímků NASA; upraveno (stupně šedi, ztlumený jižní pól, dvě velikosti) | CC BY 4.0 | ano |
| Země – barva moře, maska moře pro odlesk a noční světla zdálky | J. Hastings-Trew, Planetary Pixel Emporium (převzato z ukázek Three.js; pevnina od verze 3.2 z NASA Blue Marble) | © J. Hastings-Trew – užití v programech a vizualizacích povoleno, samotné mapy se nesmí šířit jako sbírka | – |
| Země – podrobná mapa (pevnina a led) | NASA Blue Marble Next Generation, červenec 2004 (R. Stöckli, NASA Earth Observatory), verze s reliéfem pevniny; barva moře zůstává z malé mapy | volné dílo (NASA), žádá se uvedení zdroje | ano |
| Měsíc | NASA Scientific Visualization Studio – CGI Moon Kit (LROC WAC) | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Mars | USGS Astrogeology – Viking Colorized Global Mosaic (velká mapa); malá mapa: J. Hastings-Trew, Planetary Pixel Emporium | volné dílo (NASA / USGS), žádá se uvedení zdroje; malá mapa © J. Hastings-Trew (užití v programu povoleno) | ano |
| Jupiter | NASA/JPL/Space Science Institute – PIA07782 (Cassini) | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Saturn | NASA PDS – Cassini ISS Global Maps (Li, L., 2023, doi:10.17189/rkkb-6y30) | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Uran | Stellarium (textures/uranus.png) | CC BY 4.0 – zpracoval Oleg Pluton (Helleformer) | – |
| Neptun | Stellarium (textures/neptune.png) | CC BY 4.0 – zpracoval Oleg Pluton (Helleformer) | – |
| Eros | Stellarium (textures/eros.png) | JPL (maps.jpl.nasa.gov, D. Seal) – volně s uvedením zdroje; přesný původ u této mapy Stellarium neuvádí | – |
| Vesta | USGS / DLR – Dawn FC HAMO Global Mosaic | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Ceres | USGS / DLR – Dawn FC Global Mosaic | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Pluto | USGS – New Horizons LORRI–MVIC Global Mosaic | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Bennu | Stellarium (textures/bennu.png) | volné dílo – NASA (OSIRIS-REx) | – |
| Ida | Stellarium (textures/ida.png) | CC BY 4.0 – zpracoval Oleg Pluton (Helleformer) | – |
| Gaspra | Stellarium (textures/gaspra.png) | CC BY 4.0 – zpracoval Oleg Pluton (Helleformer) | – |
| Phobos | Stellarium (textures/phobos.png) | JPL (maps.jpl.nasa.gov, D. Seal) – volně s uvedením zdroje; přesný původ u této mapy Stellarium neuvádí | – |
| Deimos | Stellarium (textures/deimos.png) | CC BY 4.0 – zpracoval Oleg Pluton (Helleformer) | – |
| Ganymed | USGS – Voyager/Galileo SSI Global Color Mosaic | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Callisto | USGS – Voyager/Galileo SSI Global Mosaic | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Io | USGS – Galileo SSI/Voyager Color Merge | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Europa | USGS – Voyager/Galileo SSI Global Mosaic (velká mapa); malá mapa: Stellarium (O. Pluton, CC BY 4.0) | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Titan | Stellarium (textures/titan.png) | CC BY 4.0 – Magenta Meteorite, zpracoval Oleg Pluton | – |
| Rhea | USGS – Cassini/Voyager Global Mosaic | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Iapetus | USGS – Cassini/Voyager Global Mosaic | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Triton | USGS – Voyager 2 Color Mosaic Global Fill | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Enceladus | USGS – Cassini Global Mosaic | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Mimas | NASA/JPL-Caltech/SSI/LPI – PIA18437 | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Charon | USGS – New Horizons LORRI–MVIC Global Mosaic | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Miranda | Stellarium (textures/miranda.png) | CC BY 4.0 – Snowfall, zpracoval Oleg Pluton | – |
| Dione | USGS – Cassini/Voyager Global Mosaic | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Tethys | USGS – Cassini Global Mosaic | volné dílo (NASA / USGS), žádá se uvedení zdroje | ano |
| Amalthea | Stellarium (textures/amalthea.png) | CC BY 4.0 – zpracoval Oleg Pluton (Helleformer) | – |
| Titania | Stellarium (textures/titania.png) | CC BY 4.0 – Kexitt, zpracoval Oleg Pluton | – |
| Oberon | Stellarium (textures/oberon.png) | CC BY 4.0 – Snowfall, zpracoval Oleg Pluton | – |
| Umbriel | Stellarium (textures/umbriel.png) | CC BY 4.0 – Kexitt, zpracoval Oleg Pluton | – |
| Ariel | Stellarium (textures/ariel.png) | CC BY 4.0 – Snowfall, zpracoval Oleg Pluton | – |
| Hyperion | Stellarium (textures/hyperion.png) | CC BY 4.0 – zpracoval Oleg Pluton (Helleformer) | – |
| Phoebe | Stellarium (textures/phoebe.png) | CC BY 4.0 – zpracoval Oleg Pluton (Helleformer) | – |
| Janus | Stellarium (textures/janus.png) | CC BY 4.0 – zpracoval Oleg Pluton (Helleformer) | – |
| Epimetheus | Stellarium (textures/epimetheus.png) | CC BY 4.0 – zpracoval Oleg Pluton (Helleformer) | – |
| Proteus | Stellarium (textures/proteus.png) | CC BY 4.0 – zpracoval Oleg Pluton (Helleformer) | – |
| Prometheus | Stellarium (textures/prometheus.png) | JPL (maps.jpl.nasa.gov, D. Seal) – volně s uvedením zdroje; přesný původ u této mapy Stellarium neuvádí | – |

**Podrobné mapy zblízka (verze 1.8m, úroveň 2):** u 13 těles se zblízka dočítají dlaždice z primárních mozaik v rozlišení až 32 768 px
(Země, Měsíc), 16 384 px (Mars, Merkur, Pluto) nebo 8 192 px (Venuše, Europa, Ganymed, Callisto, Vesta, Enceladus, Dione, Iapetus). Zdroje jsou
tytéž jako u velkých map v tabulce výše, navíc: Země – NASA Blue Marble Next Generation, 500 m (R. Stöckli, NASA Earth Observatory);
noční světla Země – NASA Earth Observatory, Black Marble 2016 (M. Román, NASA GSFC; data Suomi NPP VIIRS); Měsíc – NASA Scientific
Visualization Studio, CGI Moon Kit 16k (LROC WAC; NASA/GSFC/Arizona State University) a pro nejjemnější kresbu USGS Astrogeology,
LRO LROC WAC Global Morphology Mosaic 100 m (NASA/GSFC/Arizona State University); Mars – USGS Astrogeology, Viking MDIM 2.1 Global
Mosaic 232 m (NASA/JPL/USGS), barva z barevné mozaiky Viking; reliéf Měsíce – NASA LRO LOLA (NASA/GSFC,
LOLA Science Team), Marsu – NASA MGS MOLA (MOLA Science Team), Merkuru – USGS Astrogeology, MESSENGER Global DEM 665 m (K. J. Becker a kol. 2016;
NASA/USGS/Arizona State University/Carnegie Institution of Washington/JHUAPL), Země – NOAA NCEI, ETOPO 2022, Ceres a Vesty – DLR, výškové modely z kamery
Dawn FC (F. Preusker a kol. 2014, 2016; NASA/JPL-Caltech/UCLA/MPS/DLR/IDA). Všechno volné dílo NASA/USGS s žádostí o uvedení autorů. Postup výroby
a seznam souborů: `zdroje/MAPY.md`, oddíl „Úroveň 2“.

Další obrazové podklady:
- **Mléčná dráha**: panorama Axela Mellingera (Univerzita v Postupimi), převzato ze Stellaria; svolení „upravovat a šířit při uvedení autora“.
- **Prstence Saturnu**: radiální profil ze Stellaria.

### Jak moc je to ověřené
- Licence map převzatých ze **Stellaria** jsou opsané z jeho souboru `CREDITS.md` (větev master, čteno 13. 11. 2026). Předpokládám, že soubory v `zdroje/mapy/` odpovídají této verzi.
- U map **USGS** jsem podmínky na stránce produktu četla jen u Europy, Dione, Ceres, Vesty a Pluta („Public domain“, „Please cite authors“). U ostatních vycházím z obecného pravidla, že díla USGS a NASA jsou volná; jednotlivě ověřeno není.
- Mapy **J. Hastings-Trewa** (Země, malá mapa Marsu): autor na svém webu výslovně povoluje užití v programech typu „simulátor Sluneční soustavy“; nepovoluje šířit samotné mapy jako sbírku. Proto v repozitáři nejsou jeho původní soubory, jen zmenšené mapy zabudované do aplikace.
- **Suno**: autor má placený tarif Premier, který podle ceníku zahrnuje práva ke komerčnímu užití (snímek účtu z 13. 11. 2026). Plné znění podmínek služby jsem nečetla.

## Jak citovat
Kaplan, O. (2026). *Sluneční soustava 200* (verze 2.4) [software]. https://github.com/OndrejKaplan-DRM/SlunecniSoustava2026

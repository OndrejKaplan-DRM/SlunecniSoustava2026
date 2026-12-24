// Příběh P15 (oblouk Z4 bible série) – Buňka, která nikdy neumřela. Napsala Kristína 22. 12. 2026. Scénář SCHVÁLENÝ Ondřejem
// 22. 12. 2026 v 17:59 („a,a,a,a Pokracuj“: jaro, prolog v kapitole 2, Remak, délka 9½ min) i k namluvení.
// Kostra schválená Ondřejem 20. 12. 2026 ve 22:32 („Schvaluji V1 a Z4“), poslední věta podle jeho volby ve 22:39
// („Ta bunka vlastne nikdy neumrela“). Kostra: docs/pribehy/Z4_kostra.md. Čitelně: npm run scenar → docs/pribehy/P15_scenar.md.
// Akce: src/ui/pribehy/pribeh_bunka.js (kuze, rod, den, pocatek, strom, prolog), ilustrace src/render/bunka_*.js (F-ZEM-01 až 04, F-SER-08).
// Čísla hlídá tools/test/t_pribehy.mjs (CISLA4). Slovník (bible, oddíl 5): buňka; poslední společný předek všeho živého (LUCA,
// ne „první buňka“); sinice; Velká oxidační událost; sněhová koule; bakterie, archea, eukaryota (buňky s jádrem); strom života.
// Posluchač bez rodu v minulém čase, Kristína v ženském rodě. Metafory dílu (bible, oddíl 6): kalendář vesmíru a nehty a Měsíc.
const R = (t, a, x) => Object.assign({ t }, a ? { a } : {}, x || {});

/* jarní ráno 28. 5. 2027 ve 4:28 světového času, Český ráj 50,52° s. š., 15,22° v. d. (JPL Horizons): Slunce 12° nad
   východoseverovýchodem (azimut 71°), Měsíc v poslední čtvrti (54 % osvětlený) 29° nad jihem (azimut 173°), 397 700 km daleko */
export default {
  id: 'p15',
  nazev: 'Buňka, která nikdy neumřela',
  podtitul: 'Příběh o buňce v tvém prstu, o Měsíci a o niti, která se nepřetrhla',
  otazka: 'Jak stará je buňka v tvém prstu?',
  pro: 'vsichni',
  namluveno: '22. 12. 2026, ElevenLabs Katy v4, 82 replik, 2 479 kreditů, řeč 8:05 (GitHub Actions, běh 51117295523)',
  nastroje: ['kuze', 'kalendar', 'rod', 'den', 'pocatek', 'strom'],
  profil: { telesa: ['earth', 'moon'], ukaz: ['kuze', 'kalendar', 'rod', 'den', 'pocatek', 'strom'] },
  zaver: 'Prameny ke každé kapitole najdeš pod 📚.',
  poznamky: [
    '**Co je ilustrace (řekne se nahlas nebo ukáže nápisem):** mikroskop na kůži, obrázky zastávek na niti, mladá Země, srážka ' +
      'a blízký Měsíc, strom života. **Spočítané:** kalendář vesmíru a data na něm (1 den = 37,77 milionu let). **Skutečné:** ' +
      'okno a Měsíc nad jihem 28. 5. 2027 ráno (JPL Horizons). Hluboký čas nejde efemeridami (model platí −1000 až 3000).',
    '**Proti schválené kostře:** (1) ryba s nohama: místo „vylezla na břeh (375 milionů let)“ – nohy s prsty vznikly ještě ve vodě ' +
      '(Coates a Clack 1990, 1991) a nejstarší stopy čtyřnožců jsou z Polska, asi 395 milionů let (Niedźwiedzki a kol. 2010); ' +
      'Tiktaalik (375) je pozdější příbuzný, ne předek. (2) Mitochondrie: místo „bakterie, kterou buňka spolkla a nestrávila“ – ' +
      '„dostala se do jiné buňky a zůstala v ní“; ta buňka patřila k archeím (Eme a kol. 2023), jak přesně se bakterie dostala ' +
      'dovnitř, zatím nevíme. (3) Perm: „asi čtyři druhy z pěti v moři“ (Stanley 2016: 81 %), ne „osm až devět z deseti“. ' +
      '(4) Den hned po vzniku Měsíce „asi pět hodin“ (Canup a Asphaug 2001) a prodloužení na 24 h se počítá od vzniku Měsíce, ' +
      'ne od LUCA – pro dobu LUCA délku dne přesně neznáme. (5) Pokožka se obnoví „asi za měsíc“ (26–39 dní), ne „za měsíc až dva“; ' +
      'buňka, která se dělí, vznikla asi před dvěma týdny (cyklus 311 h, Weinstein a kol. 1984).',
    '**Doplněno proti kostře:** prolog „Všechno začíná“ v desetivteřinové verzi (bible, oddíl 8; v kostře chyběl) – text je napsaný ' +
      'poprvé a bude se opakovat jako znělka v dalších dílech; Robert Remak (1852) vedle Virchowa, který větu jen shrnul; kambrický ' +
      'předek „asi jako malá rybka bez čelistí“ (Shu a kol. 1999); „kyslík, který vdechuješ, spotřebují mitochondrie“ (Rolfe a Brown ' +
      '1997: asi 90 %); „smrk má v jehličí potomky sinic“ (chloroplasty, Sagan 1967); druhohory „mezi Vánoci a Silvestrem“.',
    '**Zastávky na niti (kostra navrhla zkrátit z deseti na osm):** lidé · druhohory s ptáky · ryba s nohama · kambrium · sněhová ' +
      'koule · miliarda let s devatenáctihodinovým dnem a buňky s jádrem · kyslík · LUCA. Cestou zpátky k prstu tři místa, kde se nit ' +
      'mohla přetrhnout: sněhová koule, vymírání na konci permu, dopad planetky.',
    '**Mýty, které díl opraví:** LUCA nebyla první buňka · evoluce není žebřík · kambrium nebylo naráz · ptáci jsou dinosauři · ' +
      'vznik života je otevřený · nohy vznikly ve vodě · na konci permu vymřelo asi 81 % mořských druhů, ne 96 %.',
    '**Výslovnost pro hlas (vrstva mluvené znění, před namluvením):** LUCA → „Lúka“, Virchow → „Virchov“.',
  ],
  bloky: [
    {
      id: 'p15.prst',
      od: 'jaro:rano',
      nazev: 'Prst',
      cil: 'Otevřít otázku na předmětu, který má posluchač na sobě: buňka v prstu, která se právě dělí. Tip před měřením.',
      z: ['weinstein1965', 'weinstein1984'],
      fn: ['F-ZEM-03', 'F-SLU-06'],
      r: [
        R('Je jarní ráno. Slunce je ještě nízko a nad jihem svítí Měsíc.', 'jaro:rano', {
          o: 'Skutečná horská louka na jaře: smrky, svěží tráva, vlaštovky. Vpravo nahoře bledý Měsíc v poslední čtvrti (fáze a natočení z 28. 5. 2027).',
        }),
        R('Podíváme se mikroskopem do kůže na tvém prstu.', 'kuze:1', {
          pauza: 1200,
          o: 'Ilustrace: konečky prstu s rýhami, pak řez kůží – pokožka nahoře, pod ní škára. Nápis „ilustrace“.',
        }),
        R('Na povrchu jsou ploché odumřelé buňky. Chrání tě a pomalu se odlupují.', 'kuze:povrch', {
          o: 'Horní vrstva: ploché šupinky bez jader, nahoře se jedna odloupne.',
        }),
        R('Ve spodní vrstvě pokožky se buňky dělí.', 'kuze:spodni', {
          o: 'Pohled sjede dolů k řadě živých buněk s jádry nad škárou.',
        }),
        R('Tahle se dělí právě teď.', 'kuze:deleni', {
          pauza: 1600,
          o: 'Jedna buňka se protáhne, jádro se rozdělí na dvě a buňka se zaškrtí na dvě.',
        }),
        R('Z jedné buňky jsou dvě. Ta původní nezemřela a nic mrtvého po ní nezbylo. Je v obou.', null, {
          pauza: 900,
          o: 'Dvě nové buňky vedle sebe; obě krátce posvítí stejnou barvou.',
        }),
        R('Mám otázku. Jak stará je ta buňka?', null, { pauza: 900 }),
        R('Tipni si. Pár týdnů? Tolik co ty? Tolik co Země? Nebo tolik co život na Zemi?', 'tip:bunka', {
          ceka: 1,
          o: 'Čtyři volby: pár týdnů · tolik co já · tolik co Země · tolik co život. Volba zůstane do konce dílu.',
        }),
        R('Pokožka se obnovuje pořád. Celá se vymění asi za měsíc.', 'kuze:obnova', {
          o: 'Zrychleně: buňky ze spodní vrstvy putují nahoru, ztratí jádro a nahoře se odloupnou.',
        }),
        R('Takže tahle buňka je mladá. Vznikla asi před dvěma týdny, když se rozdělila buňka před ní.'),
        R('Jenže to není celá odpověď.', null, { pauza: 1000 }),
      ],
    },
    {
      id: 'p15.virchow',
      od: 'kuze:deleni',
      nazev: 'Buňka z buňky',
      cil: 'Pravidlo, na kterém díl stojí: každá buňka je z buňky. Od prstu se do minulosti táhne nit; ukáže ji kalendář vesmíru.',
      z: ['virchow1855', 'sagan1977', 'planck2018', 'cooke2018'],
      fn: ['F-ZEM-01', 'F-SER-01'],
      r: [
        R('Každá buňka vzniká jen z jiné buňky. Nikdy z ničeho.', 'rod:1', {
          o: 'Z buňky v mikroskopu vede světlá nit ven z obrazu.',
        }),
        R('V roce 1855 to shrnul lékař Rudolf Virchow. Jeho kolega Robert Remak to ukázal o tři roky dřív.', null, {
          o: 'Dvě jména a letopočty 1852 a 1855, bez portrétů (fotografie skutečných lidí se do aplikace nedávají).',
        }),
        R('Tvoje buňka v prstu vznikla z buňky, ta zase z buňky, a tak dál.', 'rod:zpet1', {
          o: 'Nit couvá po buňkách: kůže, dětský prst, miminko, jedna buňka.',
        }),
        R('Až k tvé úplně první buňce. Ta vznikla ze dvou buněk tvých rodičů.'),
        R('A ty zase z buněk jejich rodičů. Žádná mezera, žádný skok. Pořád buňka z buňky.', 'rod:rodice', {
          o: 'Nit se u každé generace dotkne dvou buněk a běží dál do minulosti.',
        }),
        R('Od tvého prstu se tak do minulosti táhne nit. Kam až vede?', null, { pauza: 1000 }),
        R('Změříme to na kalendáři vesmíru. Celé dějiny vesmíru jako jeden rok.', 'kalendar:1|rod:kalendar', {
          o: 'Pás kalendáře v horním pruhu kina, jako ve V1: dvanáct měsíců; nit stoupá k jeho pravému konci.',
        }),
        R(
          'Všechno začíná Velkým třeskem. V prvních dvaceti minutách vznikne vodík a helium. Uhlík, kyslík a železo vzniknou až ve hvězdách.',
          'kalendar:zacatek|prolog:10',
          {
            pauza: 1000,
            o: 'Znělka série „Všechno začíná“ (desetivteřinová verze společného prologu): 1. leden se rozsvítí, na okamžik pec z V1, pak hvězdy.',
          }
        ),
        R('Jeden den toho kalendáře trvá skoro osmatřicet milionů let. Země vznikne druhého září.', 'rod:zeme'),
        R('Dnešek je poslední vteřina roku. Tady začíná tvoje nit.', 'kalendar:dnes|rod:kalendar', {
          o: 'Nit z mikroskopu se napojí na pravý konec pásu, na 31. prosinec těsně před půlnocí.',
        }),
        R('Pojďme po ní zpátky.', 'rod:zpet', {
          pauza: 1600,
          o: 'Kurzor kalendáře s nití se rozběhne doleva; u zastávek zpomalí.',
        }),
      ],
    },
    {
      id: 'p15.zpet',
      od: 'kalendar:1|rod:kalendar',
      nazev: 'Po niti zpátky',
      cil: 'Rychlý běh po niti do minulosti se zastávkami: kdo byl tvůj předek a co se kolem dělo. Dvě opravy mýtů (nohy, kambrium).',
      z: [
        'hublin2017',
        'ics2024',
        'burgess',
        'brusatte2015',
        'coates1990',
        'niedzwiedzki2010',
        'shu1999',
        'hoffman2017',
        'mitchell2023',
        'brocks2023',
        'eme2023',
        'imachi2020',
        'sagan1967',
        'rolfe1997',
        'poulton2021',
      ],
      fn: ['F-ZEM-01', 'F-SER-01', 'F-ZEM-04'],
      r: [
        R('Třicátého prvního prosince, asi jedenáct minut před půlnocí: lidé jako ty.', 'rod:lide', {
          o: 'Zastávka 1: značka 31. 12. 23:49 a jednoduchá silueta člověka.',
        }),
        R('Mezi Vánoci a Silvestrem jsou druhohory, doba dinosaurů. Tvůj předek je většinu té doby malý savec.', 'rod:savec', {
          o: 'Zastávka 2: jurský les v ranní mlze, v něm brachiosauři. Vepředu na mechem porostlém kmeni malý savec zvedne hlavu k obrům a na slova „tvůj předek“ jím projde nit (ilustrace).',
        }),
        R('Jedna větev dinosaurů žije dodnes. Jsou to ptáci. I kos na zahradě je dinosaurus.', 'rod:ptaci', {
          o: 'Ranní zeď a na větvi kos. Jeho stín se na slovo „dinosaurus“ protáhne v tyranosaura (obrazná zkratka: jsou to příbuzní, ne předek a potomek).',
        }),
        R('Dvacátého prvního prosince: ryba s nohama. Nohy s prsty vznikly ještě ve vodě, ne na souši.', 'rod:ryba', {
          o: 'Zastávka 3: v zarostlé řece leží na kmeni tvor podle Acanthostegy, na přední noze má osm prstů; hýbe ocasem a dýchá hrdlem.',
        }),
        R('Nejstarší známé stopy čtyřnohých zvířat jsou z Polska. Jsou staré asi tři sta devadesát pět milionů let.', 'rod:stopy', {
          o: 'Otisky stop v bahně (ilustrace podle nálezu ze Zachełmie).',
        }),
        R('Sedmnáctého prosince: kambrium. V moři se objeví skoro všechny hlavní skupiny živočichů.', 'rod:kambrium', {
          o: 'Zastávka 4: mořské dno plné tvorů, trilobiti, houbovci, první obratlovci.',
        }),
        R('Nestalo se to naráz. První zvířata žila už dřív a nové skupiny přibývaly desítky milionů let.'),
        R('Tvůj předek tehdy vypadal asi jako malá rybka bez čelistí, velká jako článek tvého prstu.', 'rod:rybka', {
          o: 'Malá průsvitná rybka bez čelistí vedle obrysu článku prstu pro měřítko.',
        }),
        R('Kolem čtrnáctého prosince: Země zamrzne až k rovníku. Říká se tomu sněhová koule.', 'rod:led', {
          pauza: 900,
          o: 'Zastávka 5: bílá Země z vesmíru. K ní se díl vrátí v kapitole Nit se nepřetrhla.',
        }),
        R('Ještě dál leží dlouhá miliarda let, kdy má den asi devatenáct hodin. Na kalendáři je to skoro celý měsíc.', 'rod:nuda|den:19', {
          o: 'Hodiny délky dne (styl hodin z P01) ukážou 19 h; na pásu se podbarví úsek 9. 11.–5. 12.',
        }),
        R('Uprostřed té miliardy už žijí buňky s jádrem. Nejpozději před miliardou šesti sty miliony let.', 'rod:jadro', {
          o: 'Zastávka 6: buňka s jádrem a mitochondriemi; vedle ní tvoje buňka z prstu – stejná stavba.',
        }),
        R('Tvoje buňky jsou jejich potomci. Taky mají jádro.'),
        R('A uvnitř mají mitochondrie. Jsou to potomci bakterie, která se kdysi dostala do jiné buňky a zůstala v ní.', 'rod:mito', {
          o: 'Bakterie vklouzne do větší buňky; v dnešní buňce svítí mitochondrie stejnou barvou.',
        }),
        R('Ta druhá buňka patřila k archeím. Z jejich spojení vznikly buňky s jádrem.'),
        R('Kyslík, který právě vdechuješ, spotřebují hlavně mitochondrie.', null, { pauza: 900 }),
        R('Dvacátého osmého října: Velká oxidační událost. Ve vzduchu se poprvé objeví kyslík.', 'rod:kyslik', {
          o: 'Zastávka 7: mělké moře se sinicemi, z vody stoupají bublinky, obloha se zvolna změní.',
        }),
        R('Vyrobily ho sinice. Pro mnohé tehdejší mikroby to byl jed.'),
      ],
    },
    {
      id: 'p15.koren',
      od: 'kalendar:1|rod:kalendar|rod:kyslik',
      nazev: 'Kořen',
      cil: 'Nit dojde k LUCA: poslední společný předek, ne první buňka. Za ní nevíme. Ještě dál Země bez života, oceány a vznik Měsíce.',
      z: ['moody2024', 'wilde2001', 'canup2001'],
      fn: ['F-ZEM-01', 'F-ZEM-02', 'F-ZEM-04'],
      r: [
        R('Kolem jedenáctého září dojde nit k buňce, které vědci říkají LUCA.', 'rod:luca', {
          pauza: 900,
          o: 'Nit se zastaví u jedné buňky (ilustrace); na pásu značka 11. září.',
        }),
        R('Je to poslední společný předek všeho živého. Žila asi před čtyřmi miliardami dvěma sty miliony let.'),
        R('Od ní pochází všechno, co dnes žije. Ty, smrk za oknem i bakterie ve tvém střevě.', 'rod:vse', {
          o: 'Z LUCA se směrem k dnešku rozběhne mnoho nití; tři z nich krátce posvítí: ty, smrk, bakterie.',
        }),
        R('Nebyla to první buňka. Už byla složitá: podle odhadu měla asi dva a půl tisíce genů.'),
        R('Žila bez kyslíku a bránila se virům. Kolem ní žily i jiné mikroby. Jejich nitě se časem přetrhly.', 'rod:jine', {
          o: 'Kolem LUCA několik jiných buněk; jejich nitě kousek pokračují a zhasnou.',
        }),
        R('Kdo žil před ní a jak život vůbec začal, zatím nevíme. To je jiný příběh.', null, { pauza: 1200 }),
        R('Ještě o kus dál v minulosti je Země bez života.', 'pocatek:zeme', {
          o: 'Ilustrace mladé Země z vesmíru, nápis „ilustrace“. Hodiny délky dne se pomalu zkracují.',
        }),
        R('Šestého září už na ní jsou oceány, na kalendáři jen asi čtyři dny po jejím vzniku. Prozradily to drobné krystaly zirkonu z Austrálie.', 'pocatek:oceany', {
          o: 'Tmavé moře, z něj ostrůvky; vedle zvětšený krystal zirkonu.',
        }),
        R('Předtím byl povrch rozžhavený a chladl z roztavené horniny.', 'pocatek:lava'),
        R('A úplně na začátku do mladé Země nejspíš narazilo těleso velké asi jako Mars.', 'pocatek:srazka', {
          pauza: 1200,
          o: 'Srážka zpomaleně: těleso narazí šikmo, vyletí oblak trosek (bez zvuku výbuchu).',
        }),
        R('Z trosek se stal Měsíc. Byl mnohem blíž než dnes a den trval jen asi pět hodin.', 'pocatek:mesic|den:5', {
          pauza: 1600,
          o: 'Obrovský Měsíc nízko nad rozžhaveným obzorem; hodiny délky dne ukážou 5 h.',
        }),
      ],
    },
    {
      id: 'p15.vpred',
      od: 'kalendar:1|rod:kalendar|rod:luca',
      nazev: 'Nit se nepřetrhla',
      cil: 'Zvrat: nit zpátky k prstu přes tři místa, kde se mohla přetrhnout. Ani jednou se nepřetrhla.',
      z: ['hoffman2017', 'stanley2016', 'fernandez2013', 'ics2024', 'renne2013', 'trex_nmnh', 'purgatorius2021', 'brusatte2015'],
      fn: ['F-ZEM-01', 'F-SER-01'],
      r: [
        R('Teď půjdeme po niti zpátky k tvému prstu. A podíváme se, kudy prošla.', 'rod:vpred', {
          pauza: 1200,
          o: 'Kurzor s nití běží doprava k dnešku; tři místa na pásu jsou označená.',
        }),
        R('Kolem čtrnáctého prosince: sněhová koule. Země zamrzne dvakrát po sobě, poprvé na víc než padesát milionů let.', 'rod:krize_led', {
          o: 'Bílá Země; nit vede pod ledem tenká, ale nepřerušená.',
        }),
        R('Jak přesně život přežil, se ještě zkoumá. Ale přežil.', null, { pauza: 900 }),
        R('Na Vánoce přijde největší vymírání. V moři vymřou asi čtyři druhy z pěti.', 'rod:krize_perm', {
          o: 'Na pásu 25. prosinec; barevné dno s korály a lilijicemi před očima zešedne a zemře, svítit zůstane jen pár druhů.',
        }),
        R('Přežije i tvůj předek.', 'rod:krize_nora', {
          pauza: 900,
          o: 'Nora v rudém světle: předek savců v ní vymírání přečkal; nit prochází jím a ven z nory.',
        }),
        R('Třicátého prosince dopadne planetka. Vymřou všichni dinosauři kromě ptáků.', 'rod:krize_dopad', {
          o: 'Klidné svítání, planetka zapadne za hory, záblesk (bez zvuku). Nebe hoří, pak tma a v ní kostra T. rexe. Na ocase sedí pták, jeho větvička svítí dál.',
        }),
        R('Tvůj předek, malý savec, přežije i tohle.', 'rod:krize_savec', {
          pauza: 900,
          o: 'Zpoza ohořelého kmene vyleze malý savec a zvedne hlavu; za horami svítá.',
        }),
        R('Nit se ani jednou nepřetrhla.', 'rod:prst', {
          pauza: 1600,
          o: 'Nit doběhne na konec pásu a vrátí se do obrazu k prstu.',
        }),
        R('Nikdo z tvých předků nezemřel dřív, než měl potomka. Ani jeden, za víc než čtyři miliardy let.', null, { pauza: 1200 }),
        R('A žádná buňka v té niti nezemřela dřív, než se rozdělila.', null, { pauza: 1400 }),
      ],
    },
    {
      id: 'p15.strom',
      od: 'strom:1',
      nazev: 'Strom života',
      cil: 'Evoluce není žebřík: nit posluchače je jedna větvička z mnoha a každá dnešní větvička je stejně dlouhá.',
      z: ['hug2016', 'eme2023', 'sagan1967', 'brusatte2015'],
      fn: ['F-SER-08'],
      r: [
        R('Tvoje nit ale není jediná.', 'strom:1', {
          pauza: 1200,
          o: 'Nit se rozvine ve strom: tři velké větve (bakterie, archea, z archeí buňky s jádrem). Nápis „ilustrace“.',
        }),
        R('Od LUCA vedou nitě ke všemu, co dnes žije. Dohromady tvoří strom života.'),
        R('Nejsi na jeho vrcholu. Strom nemá vrchol, má jen konce větviček.', 'strom:ty', {
          o: 'Tvoje větvička se rozsvítí na okraji koruny, ne nahoře.',
        }),
        R('Evoluce není žebřík, po kterém se šplhá k člověku.', null, { pauza: 900 }),
        R('Smrk za oknem je konec jiné větvičky. Bakterie ve tvém střevě taky.', 'strom:smrk|strom:bakterie', {
          o: 'Rozsvítí se další dva konce: smrk a bakterie; obě větvičky stejně dlouhé jako tvoje.',
        }),
        R('Jejich cesta je stejně dlouhá jako tvoje. Přes čtyři miliardy let, bez jediného přerušení.'),
        R('Smrk má navíc v jehličí potomky sinic, které kdysi vyrobily kyslík.', 'strom:sinice', {
          o: 'Do větve rostlin přitéká tenká nit od sinic (chloroplasty).',
        }),
        R('Jestli chceš, najdi na stromě kosa. Je mezi dinosaury.', 'strom:kos', {
          o: 'Volná chvíle: strom jde otáčet a ťukat na konce (Počkám na tebe); kos je ve větvi plazů u dinosaurů.',
        }),
        R('Všechno živé je jedna rodina.', null, { pauza: 1600 }),
      ],
    },
    {
      id: 'p15.domov',
      od: 'jaro:rano',
      nazev: 'Domov',
      cil: 'Návrat k oknu: Měsíc z kapitoly Kořen je dnes daleko, den se prodloužil a prodlužuje se pořád. Háček na díl Z5.',
      z: ['canup2001', 'nasa_llr', 'yaemsiri2010', 'wells1963'],
      fn: ['F-ZEM-04'],
      r: [
        R('Vraťme se k oknu.', 'jaro:zpatky', {
          pauza: 1200,
          o: 'Zpátky na louce: smrky, vlaštovky a Měsíc nad jihem.',
        }),
        R('Měsíc nad jihem je dnes ráno skoro čtyři sta tisíc kilometrů daleko. Mnohem dál, než byl po svém vzniku, a pořád se vzdaluje.', 'jaro:dalka', {
          o: 'Měsíc se přiblíží přes půl obrazu a pak ustoupí na skutečný poměr: Země a Měsíc jako dvě tečky, mezi nimi 397 700 km. U Země se ukáže místo, kde Měsíc obíhal po svém vzniku.',
        }),
        R('Slapy, které na Zemi zvedá, ji pomalu brzdí. Proto se den prodlužuje.', 'jaro:slapy|den:5-24', {
          pauza: 900,
          o: 'Země od severního pólu se točí, kolem ní vzdutá voda, kterou Měsíc táhne zpátky. Hodiny délky dne běží z 5 h na 24 h a Země se otáčí čím dál pomaleji.',
        }),
        R('Z asi pěti hodin se den prodloužil na čtyřiadvacet.'),
        R('Měsíc se vzdaluje o necelé čtyři centimetry za rok. Zhruba tak rychle, jak ti rostou nehty.', 'den:0|jaro:nehty', {
          o: 'Ruka, vedle prstu pravítko ve skutečném měřítku. Měsíc se za rok posune o 3,8 cm a nehet doroste skoro stejně daleko.',
        }),
        R('V korálech, které žily před skoro čtyřmi sty miliony let, se dá spočítat, kolik dní měl tehdy rok. Asi čtyři sta.', 'jaro:koral', {
          o: 'Fotografie skutečné zkameněliny (Heliophyllum halli, Yale Peabody Museum). Světlo po ní přejíždí proužek po proužku, tak jak korál rostl.',
        }),
        R('Jak se to dá z korálu vyčíst? To je jiný příběh.', null, { pauza: 1200 }),
      ],
    },
    {
      id: 'p15.pointa',
      od: 'kuze:deleni',
      nazev: 'Pointa',
      cil: 'Odpověď na tip a poslední věta dílu. Háček na další díl zazněl před ní (bible, oddíl 8), zbytek ukáže Průvodce.',
      z: ['weinstein1984', 'moody2024'],
      fn: ['F-ZEM-03', 'F-SLU-06'],
      r: [
        R('A ještě jednou mikroskop.', 'kuze:1|kuze:deleni', {
          pauza: 1600,
          o: 'Stejný řez kůží jako na začátku; buňka ve spodní vrstvě se právě dělí.',
        }),
        R('Tak jak stará je ta buňka?', null, { pauza: 1200 }),
        R('Správně jsou dvě odpovědi naráz.', 'tip:bunka_odpoved', {
          o: 'Tip posluchače zůstane vidět; rozsvítí se „pár týdnů“ i „tolik co život“.',
        }),
        R('Pár týdnů. A zároveň přes čtyři miliardy let.', null, { pauza: 900 }),
        R('Celou tu dobu se buňky v té niti dělily, jedna z druhé, až k té, která se ve tvém prstu dělí právě teď.', 'kuze:nit', {
          o: 'Nit z kalendáře vede až do dělící se buňky.',
        }),
        R('Ta buňka vlastně nikdy neumřela.', 'tip:0', {
          pauza: 3000,
          o: 'Dvě nové buňky vedle sebe. Ticho. Pak závěrečná karta dílu.',
        }),
      ],
    },
  ],
};

// Příběh P16 (oblouk A1 bible série) – Kulička na Václaváku. Napsala Kristína 22. 12. 2026. Scénář SCHVÁLENÝ Ondřejem
// 22. 12. 2026 ve 21:52 („Ano, schvaluji, pokracuj dal a namlouvej“) i k namluvení. Kostra schválená ve 20:54 („Schvaluji“)
// s volbami a, a, a, a: večer s Jupiterem 15. 2. 2027, posluchač střílí částice alfa sám, konec ve Sluneční soustavě ve
// skutečném měřítku, Rutherfordův výrok jako doložený citát. Kostra: docs/pribehy/A1_kostra.md. Čitelně: npm run scenar.
// Akce: src/ui/pribeh_atom.js (dlan, meritko, atom, folie, namesti, cukr, dotek, jupiter), přístroje src/ui/atom_hud.js,
// ilustrace src/render/atom_*.js (F-SER-03, F-ATO-01 až 06 v tools/pribehy/funkce.json).
// Čísla hlídá tools/test/t_pribehy.mjs (CISLA5). Slovník (bible, oddíl 5): atom, jádro, elektronový obal (oblak, ne dráha),
// proton, neutron, elektron, částice alfa; elektromagnetická interakce; Pauliho princip. Posluchač bez rodu, Kristína v ženském
// rodě. Metafory dílu (bible, oddíl 6): kulička na Václavském náměstí a kostka cukru.
const R = (t, a, x) => Object.assign({ t }, a ? { a } : {}, x || {});

/* zimní večer u téhož okna v Českém ráji jako v P01, P02, P14 a P15; okno k jihovýchodu. JPL Horizons pro 50,52° s. š.,
   15,22° v. d.: 15. 2. 2027 ve 21:00 UT je Slunce 43° pod obzorem, Jupiter 48° nad jihovýchodem (azimut 137°, jasnost −2,6)
   a Měsíc (67 % osvětlený) 51° nad západojihozápadem (azimut 248°) mimo záběr – krajinu osvětluje. Hledání výšky Slunce
   začíná v poledne 15. 2. (JD_ISO), příznak zapad = večer. Svislé zorné pole 70° a pohled 25° nad obzor k azimutu 128°:
   Jupiter je v pětině výšky obrazu kousek vpravo od středu, dole stromy pod sněhem (sonda 22. 12. 2026). V kině planety
   nekreslí nic, bod Jupiteru proto kreslí akce jupiter ze stejné polohy (S.R). */
const OKNO = 'pristat:earth,50.52,15.22,hned,zapad,slunce=-43.3,od=2027-02-15,az=128,el=25,fov=70';

export default {
  id: 'p16',
  nazev: 'Kulička na Václaváku',
  podtitul: 'Příběh o prázdnu ve tvé ruce, o zlaté fólii a o tom, proč neprojdeš sklem',
  otazka: 'Kolik prázdna je v tvé ruce?',
  pro: 'vsichni',
  namluveno: '22. 12. 2026, ElevenLabs Katy v4, 74 replik, 1 962 kreditů, řeč 6:16 (GitHub Actions, běh 51167406342)',
  nastroje: ['dlan', 'meritko', 'atom', 'folie', 'namesti', 'cukr', 'dotek'],
  profil: {
    telesa: ['earth', 'sun', 'jupiter'],
    ukaz: ['dlan', 'meritko', 'atom', 'folie', 'namesti', 'cukr', 'dotek'],
  },
  zaver: 'Prameny ke každé kapitole najdeš pod 📚.',
  poznamky: [
    '**Co je ilustrace (řekne se nahlas nebo ukáže nápisem):** dlaň na skle, obrázky řádů na měřítku, atom s oblakem elektronu, ' +
      'Rutherfordova laboratoř, plánek Václavského náměstí, kostka cukru, dotek zblízka. **Spočítané:** všechna čísla dílu ' +
      '(CISLA5). **Skutečné:** okno a Jupiter 15. 2. 2027 večer (JPL Horizons) a Sluneční soustava ve skutečném měřítku z aplikace. ' +
      '**Zrychleně:** počítadlo dvaceti tisíc částic alfa (nápis „zrychleně“).',
    '**Proti schválené kostře:** (1) „Asi jedna z dvaceti tisíc se odrazí zpátky“ → „prudce se stočí stranou, nebo se vrátí ' +
      'zpátky“: Rutherford (1911) píše o stočení v průměru o 90° ve zlaté fólii; zpátky (o víc než 90°) se vrátí jen část z nich. ' +
      '(2) Rutherfordův výrok doslova podle přednášky z roku 1936 (Background to Modern Science, 1938, s. 68–69), přeložila Kristína. ' +
      '(3) „Fólie tenčí než stránka knihy“ → „asi dvěstěkrát tenčí než list papíru“ (0,00004 cm proti asi 0,1 mm).',
    '**Doplněno proti kostře:** vzdálenost Jupiteru (653 milionů km, zpětný odkaz na konci: „i Jupiter je odsud jen bod“); atomů ' +
      'v ruce víc než hvězd ve vesmíru (4·10²⁵ proti nejvýš 10²⁴); Marsdenovi bylo 20 let, Geigerův počítač; Rutherford velký úhel ' +
      'nečekal (táž přednáška 1936); částice alfa je 7 294× těžší než elektron (proto ji elektrony neodchýlí); oblak atomu je koule ' +
      'přes domy; jádro zlata na stejném náměstí asi 4 cm (pingpongový míček; podle definice poloměru atomu zlata 0,13–0,18 nm ' +
      '3–4 cm); proton 1 836× těžší než elektron; částice alfa jsou jádra helia (dnešní pohled); neutronové hvězdy jako hmota ' +
      'bez prázdna (háček na díl o zlatě ze srážky); Pauliho princip jménem.',
    '**Mýty, které díl neopakuje:** elektron na dráze (díl to řekne a pošle do A2) · „nikdy se ničeho nedotkneš“ (dotek je odpor ' +
      'dvou elektronových oblaků) · „prázdno je nic“ (vyplňují ho elektrony).',
    '**Výslovnost pro hlas (vrstva mluvené znění, před namluvením ověřit):** Geiger → „Gajgr“, Rutherford → „Radrford“, ' +
      'J. J. Thomson → „Džej Džej Tomson“, Marsden a Pauli beze změny.',
  ],
  bloky: [
    {
      id: 'p16.dlan',
      od: OKNO,
      nazev: 'Dlaň na skle',
      cil: 'Otevřít otázku na tom, co má posluchač v ruce doslova: na vlastní dlani přitisknuté ke sklu. Tip před měřením.',
      z: ['horizons_p16'],
      fn: ['F-ATO-06', 'F-SLU-06'],
      r: [
        R('Je zimní večer. Nad jihovýchodem svítí Jupiter.', OKNO + '|jupiter:1', {
          o: 'Stejné okno jako v P01, P02, P14 a P15, polovina února, noc; krajinu osvětluje Měsíc mimo záběr. Jupiter v horní třetině obrazu.',
        }),
        R('Je odsud asi šest set padesát milionů kilometrů.', null, { pauza: 900 }),
        R('Polož dlaň na sklo okna.', 'dlan:1', {
          pauza: 1200,
          o: 'Ilustrace: průsvitná dlaň přitisknutá zevnitř na sklo, za ní krajina a Jupiter. Nápis „ilustrace“.',
        }),
        R('Sklo je studené a pevné. Tvoje ruka je taky pevná.', null, { pauza: 900 }),
        R('Mám otázku.', null, { pauza: 900 }),
        R('Kolik prázdna je v tvé ruce?', null, { pauza: 1500 }),
        R('Tipni si. Nic? Polovina? Devět desetin? Nebo skoro všechno?', 'tip:prazdno', {
          ceka: true,
          o: 'Tip se čtyřmi tlačítky: nic · polovina · devět desetin · skoro všechno. Po volbě zůstane malý štítek „tvůj tip“.',
        }),
        R('Odpověď ti řeknu, až ji změříme.', null, { pauza: 900 }),
      ],
    },
    {
      id: 'p16.rady',
      od: OKNO + '|jupiter:1|dlan:1',
      nazev: 'Dolů po řádech',
      cil: 'Zavést měřítko 10ⁿ (F-SER-03) a po řádech dojít od dlaně k atomu. Atom ukázat jako mlhavý oblak, ne jako dráhy.',
      z: ['watson1953', 'codata2018', 'freitas1999', 'esa_hvezdy'],
      fn: ['F-SER-03', 'F-ATO-01'],
      r: [
        R('U okraje obrazu se rozsvítí měřítko. Každý dílek je desetkrát menší než ten nad ním.', 'meritko:1', {
          o: 'Svislý pás u pravého okraje od 10⁻¹⁸ m dole po 10²⁷ m nahoře, ukazatel na 10⁻¹ m s malou dlaní.',
        }),
        R('Tvoje dlaň měří kolem deseti centimetrů.', 'meritko:dlan', { pauza: 600 }),
        R('O čtyři řády níž jsou buňky tvé kůže. Každá měří asi setinu milimetru.', 'meritko:bunka', {
          o: 'Ukazatel sjede o čtyři dílky; obraz se přiblíží do kůže (řez kůží z P15).',
        }),
        R('O další čtyři řády níž jsou molekuly. Šroubovice DNA je široká asi dvě miliontiny milimetru.', 'meritko:molekula', {
          o: 'Ilustrace: kousek dvojšroubovice a molekuly vody kolem, s měřítkem.',
        }),
        R('A ještě o řád níž jsou atomy.', 'meritko:atom|atom:1', { pauza: 600 }),
        R('Atom vodíku měří asi desetinu miliardtiny metru.', null, { pauza: 600 }),
        R('Vypadá jako mlhavá kulička. To mlhavé je elektronový obal.', 'atom:obal', {
          o: 'Měkký modravý oblak bez ostrého okraje; žádné dráhy ani tečky na kružnicích.',
        }),
        R('V tvé ruce je atomů víc, než je hvězd v celém vesmíru.', null, { pauza: 900 }),
        R('Ale co je uvnitř atomu? Ještě v roce devatenáct set devět to nikdo nevěděl.', null, { pauza: 900 }),
      ],
    },
    {
      id: 'p16.folie',
      od: OKNO + '|jupiter:1|dlan:1|folie:1',
      nazev: 'Zlatá fólie',
      cil:
        'Detektivka: tehdejší představa atomu, pokus Geigera a Marsdena, posluchač si vystřelí sám, pak dvacet tisíc zrychleně a jedna ' +
        'částice se vrátí. Rutherfordův výrok doslova, pak jeho vysvětlení: jádro.',
      z: ['thomson1904', 'geiger1909', 'rutherford1911', 'rutherford1938', 'teara_marsden', 'nrc_geiger', 'codata2018'],
      fn: ['F-ATO-02', 'F-ATO-01'],
      r: [
        R('Manchester, rok devatenáct set devět. Laboratoř Ernesta Rutherforda.', 'folie:1|meritko:0', {
          o: 'Ilustrace: tmavá laboratoř, olověný zdroj, zlatá fólie, kruhové stínítko s mikroskopem. Nápis „ilustrace“.',
        }),
        R('Tehdy se většinou myslelo, že atom je kladně nabitá hmota a v ní jsou rozptýlené elektrony. Tak to navrhl J. J. Thomson.', 'folie:thomson', {
          o: 'Vedle aparatury malý obrázek Thomsonova atomu: kladná koule a v ní elektrony.',
        }),
        R('Hans Geiger a student Ernest Marsden střílejí na zlatou fólii drobné částice alfa.', 'folie:strelba', {
          o: 'Ze zdroje letí tenké stopy k fólii.',
        }),
        R('Marsdenovi bylo tehdy dvacet let. Po Geigerovi je dnes pojmenovaný Geigerův počítač.', null),
        R('Částice alfa vyletují z radioaktivní látky. Dnes víme, že jsou to jádra helia.', null),
        R('Fólie je asi dvěstěkrát tenčí než list papíru.', null, { pauza: 600 }),
        R('Ve tmě se dívají mikroskopem na stínítko. Každá částice, která na něj dopadne, v něm blikne.', null, {
          o: 'Za fólií na stínítku probleskují drobné zelené záblesky.',
        }),
        R('Rutherford chtěl vědět, jestli se některá částice neodchýlí o velký úhel. Sám tomu nevěřil.', null, { pauza: 600 }),
        R('Zkus si vystřelit. Klepni na zdroj.', 'folie:hra', {
          ceka: true,
          o: 'Posluchač klepe; každé klepnutí vystřelí dávku. Skoro všechny stopy projdou rovně a bliknou za fólií. Bez klepnutí to po chvíli udělá aplikace.',
        }),
        R('Skoro všechny částice proletí rovně, jako by tam fólie ani nebyla.', null, { pauza: 600 }),
        R('Částice alfa je přes sedm tisíckrát těžší než elektron. Elektrony ji skoro neodchýlí.', null, { pauza: 600 }),
        R('Teď jich vystřelíme dvacet tisíc.', 'folie:pocitadlo', {
          o: 'Počítadlo vyběhne na 20 000 (nápis „zrychleně“); jeden záblesk se objeví na stínítku stranou a jeden skoro u zdroje.',
        }),
        R('Asi jedna z dvaceti tisíc se ale prudce stočí stranou, nebo se dokonce vrátí zpátky.', null, { pauza: 1200 }),
        R('Rutherford na to vzpomínal ještě po víc než pětadvaceti letech.', null, { pauza: 600 }),
        R(
          '„Bylo to skoro tak neuvěřitelné, jako kdybyste vystřelili patnáctipalcový granát na hedvábný papír a on se vrátil a zasáhl vás.“',
          'folie:citat',
          { pauza: 1200, o: 'Titulek s citátem a pod ním „E. Rutherford, přednáška 1936“.' }
        ),
        R('V roce devatenáct set jedenáct to vysvětlil.', 'atom:jadro', { pauza: 600 }),
        R('Skoro všechna hmota atomu je v nepatrném jádře uprostřed. Kolem je prázdno, kterým částice proletí.', null, {
          o: 'Atom: oblak a uprostřed sotva viditelná tečka jádra; stopy částic alfa jím procházejí, jedna blízko jádra se ohne.',
        }),
        R('Odrazí se jen ta, která letí skoro přímo proti jádru.', null, { pauza: 900 }),
      ],
    },
    {
      id: 'p16.namesti',
      od: OKNO + '|jupiter:1|dlan:1|namesti:1',
      nazev: 'Kulička na Václaváku',
      cil: 'Velikost jádra proti atomu na místě, které posluchač zná: atom vodíku jako Václavské náměstí, jádro jako kulička.',
      z: ['vaclavak', 'codata2018', 'hyperphysics_atom'],
      fn: ['F-ATO-03', 'F-ATO-01'],
      r: [
        R('Jak malé to jádro je?', null, { pauza: 600 }),
        R('Představ si, že atom vodíku je velký jako Václavské náměstí. Od Můstku až k muzeu, sedm set padesát metrů.', 'namesti:1', {
          o: 'Ilustrace: plánek náměstí shora (muzeum nahoře, Můstek dole); přes celé náměstí řídký modravý oblak.',
        }),
        R('Jádro by byla kulička asi centimetrová. Ležela by někde uprostřed, mezi dlažebními kostkami.', 'namesti:kulicka', {
          pauza: 900,
          o: 'Kruhová lupa se přiblíží doprostřed náměstí: dlažba a na ní červenooranžová kulička velká jako hrášek.',
        }),
        R('Zkus ji najít.', 'namesti:hledej', {
          o: 'Plánek jde posouvat a přibližovat; kulička je vidět až z blízka. Bez zásahu příběh po chvíli pokračuje.',
        }),
        R('Celý zbytek náměstí vyplňuje jediný elektron. Není to kulička na dráze, ale řídký oblak.', 'namesti:mrak', { pauza: 900 }),
        R('Ten oblak by přesahoval i domy kolem náměstí, vysoko nad střechy. Atom je koule, ne placka.', 'namesti:bok', { pauza: 600 }),
        R('Atom zlata, který Rutherford ostřeloval, má jádro větší. Kdyby byl velký jako náměstí, jeho jádro by bylo asi jako pingpongový míček.', 'namesti:zlato', {
          o: 'Vedle kuličky vodíku se ukáže větší kulička jádra zlata.',
        }),
      ],
    },
    {
      id: 'p16.prazdno',
      od: OKNO + '|jupiter:1|dlan:1|meritko:dlan',
      nazev: 'Kolik je prázdna',
      cil: 'Odpověď na tip s čísly: prázdno, zrnko z jader, hmota v jádrech.',
      z: ['openstax_jadro', 'winter2009', 'codata2018'],
      fn: ['F-SLU-06', 'F-SER-03'],
      r: [
        R('Tak kolik prázdna je v tvé ruce?', 'namesti:0|dlan:1|meritko:dlan', { pauza: 900 }),
        R('Skoro všechno.', 'tip:prazdno_odpoved|dlan:hvezdy', {
          pauza: 1200,
          o: 'Rozsvítí se „skoro všechno“; tip posluchače zůstane orámovaný.',
        }),
        R('Jádra zabírají asi pět biliardtin objemu tvé ruky. Všechno ostatní je prázdno.', null, { pauza: 900 }),
        R('Kdyby se všechna jádra tvé ruky přitiskla k sobě, vzniklo by z nich zrnko velké asi jako jedna bakterie.', 'dlan:1|meritko:zrnko', {
          o: 'Ukazatel sjede na mikrometry; vedle dlaně maličké zrnko a pro srovnání bakterie.',
        }),
        R('A to zrnko by vážilo skoro stejně jako celá ruka.', null, { pauza: 600 }),
        R('V jádrech je totiž skoro všechna hmota. Proton je skoro dva tisíckrát těžší než elektron.', null, { pauza: 900 }),
      ],
    },
    {
      id: 'p16.cukr',
      od: OKNO + '|jupiter:1|dlan:1|cukr:lide',
      nazev: 'Kostka cukru',
      cil: 'Vyvrcholení: celé lidstvo bez prázdna v kostce cukru. Háček na neutronové hvězdy.',
      z: ['walpole2012', 'un_wpp2024', 'openstax_jadro', 'nasa_neutron'],
      fn: ['F-ATO-04'],
      r: [
        R('A teď všichni lidé na Zemi.', 'tip:0|meritko:0|cukr:lide', { pauza: 600, o: 'Tmavá Země a na ní světélka: lidé podle velikosti měst.' }),
        R('Je jich víc než osm miliard a dohromady váží asi pět set miliard kilogramů.', null),
        R('Kdyby z jejich atomů zmizelo všechno prázdno, celé lidstvo by se vešlo do kostky cukru.', 'cukr:1', {
          pauza: 1500,
          o: 'Ilustrace: jedna kostka cukru na stole, štítek „celé lidstvo bez prázdna“.',
        }),
        R('Zvednout by ji nešlo. Vážila by jako celé lidstvo.', 'cukr:vaha', { pauza: 900, o: 'Deska pod kostkou popraská.' }),
        R('Taková hmota ve vesmíru opravdu je. Najdeš ji v neutronových hvězdách.', 'cukr:neutron', { pauza: 900 }),
      ],
    },
    {
      id: 'p16.dotek',
      od: OKNO + '|jupiter:1|dlan:1',
      nazev: 'Prázdno tě drží',
      cil: 'Zvrat a pointa: proč ruka neprojde sklem. Odpor elektronových oblaků a Pauliho princip; „prázdno tě drží“.',
      z: ['pauli1925', 'dyson1967'],
      fn: ['F-ATO-05', 'F-ATO-06'],
      r: [
        R('Proč tedy ruka neprojde sklem, když je skoro celá prázdná?', 'cukr:0|dlan:1', { pauza: 1200 }),
        R('Protože to prázdno není nic. Vyplňují ho elektrony.', null, { pauza: 600 }),
        R('Přitlač dlaň ke sklu.', 'dotek:1', {
          o: 'Ilustrace zblízka: kůže dlaně a povrch skla, každý s vlastním oblakem elektronů. Tahem jde dlaň přitlačit.',
        }),
        R('Oblaka elektronů tvé ruky a skla se k sobě přiblíží. A začnou se odpuzovat.', 'dotek:odpor', {
          o: 'Oblaka se na styku zhustí a odtlačí; mezi nimi zůstane tenká mezera.',
        }),
        R('Elektrony mají navíc zvláštní vlastnost. Dva se nikdy nevejdou do stejného stavu.', null),
        R('Říká se tomu Pauliho princip. Proto má hmota objem a dá se na ni sáhnout.', null, { pauza: 900 }),
        R('To, co cítíš jako dotek, je odpor dvou oblaků elektronů.', null, { pauza: 1200 }),
        R('Tvoje ruka je skoro celá z prázdna.', 'dotek:0', { pauza: 1200 }),
        R('A právě to prázdno tě drží.', null, { pauza: 2500, o: 'Dlaň na skle, za ní Jupiter. Ticho.' }),
      ],
    },
    {
      id: 'p16.nahoru',
      od: OKNO + '|jupiter:1|meritko:dlan',
      nazev: 'Nahoru a háček',
      cil:
        'Měřítko nahoru: od dlaně za dráhu Neptunu je stejně řádů jako dolů k jádru. Sluneční soustava ve skutečném měřítku je taky ' +
        'skoro prázdná, atom je prázdnější. Háček na A2: elektron neobíhá jako planeta.',
      z: ['nssdc_fs', 'nssdc_slunce', 'codata2018'],
      fn: ['F-SER-03'],
      r: [
        R('Podívej se zase z okna.', 'dlan:0|jupiter:1', { pauza: 900 }),
        R('Od tvé dlaně k jádru atomu je to na měřítku čtrnáct řádů dolů.', 'meritko:dolu14', { pauza: 600 }),
        R('Stejně daleko nahoru je to až za dráhu Neptunu.', 'meritko:nahoru', {
          pauza: 900,
          o: 'Ukazatel vyjede o čtrnáct dílků nahoru, přes dům, Zemi a Slunce až k 10¹³ m.',
        }),
        R('Takhle vypadá Sluneční soustava ve skutečném měřítku.', 'skok:sun,r=13000,pitch=-88|drahy:3|jupiter:bod', {
          pauza: 1500,
          o: 'Aplikace: Sluneční soustava shora až za dráhu Neptunu, dráhy planet tenkými čarami. Slunce je jen tečka.',
        }),
        R('Planety jsou tak malé, že by nebyly vidět. Skoro všechno je i tady prázdno.', null, { pauza: 900 }),
        R('I Jupiter z tvého okna je odsud jen bod.', null, { pauza: 900 }),
        R('Slunce je proti dráze Neptunu asi šest a půl tisíckrát menší.', null, { pauza: 600 }),
        R('Jádro vodíku je proti atomu asi šedesát tři tisíckrát menší.', null, { pauza: 900 }),
        R('Atom je tedy prázdnější než Sluneční soustava.', null, { pauza: 1200 }),
        R('Jenže elektron v atomu neobíhá jako planeta kolem Slunce.', null, { pauza: 900 }),
        R('Kde tedy je?', null, { pauza: 1500 }),
        R('To je příběh dílu Elektron není kulička.', 'meritko:0', { pauza: 2500, o: 'Závěrečná karta dílu; Průvodce nabídne A2.' }),
      ],
    },
  ],
};

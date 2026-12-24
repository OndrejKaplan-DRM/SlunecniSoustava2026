// Příběh P17 (oblouk A2 bible série) – Elektron není kulička. Napsala Kristína 24. 12. 2026. SCÉNÁŘ SCHVÁLENÝ Ondřejem
// 24. 12. 2026 v 01:17 („Schvaluji P17“), namluvený týž den v 09:48 po souhlasu v 09:42 („Namluv“): 85/85 replik, 2 257 kreditů.
// Text replik už neměnit – změna = nový klíč a nové kredity; akce v poli `a` a stavy kapitol (`od`) se měnit smí. Kostra schválená
// Ondřejem 24. 12. 2026 ve 00:15 („Schvaluji kostru A2“), písmena nenapsal, platí doporučené varianty a, a, a, a: noc 8. 1. 2027 bez Měsíce, struna do sady metafor (č. 10), Balmer s vlastní kapitolou, pointa s podpisem.
// Kostra: docs/pribehy/A2_kostra.md. Čitelně: npm run scenar. Čísla hlídá tools/test/t_pribehy.mjs (CISLA6).
// Slovník (bible, oddíl 5): atom, jádro, elektronový obal, orbital, hladina; „dráha elektronu“ jen jako vyvrácená představa.
// Posluchač bez rodu, Kristína v ženském rodě. Metafory dílu (bible, oddíl 6): kulička na Václavském náměstí a struna.
const R = (t, a, x) => Object.assign({ t }, a ? { a } : {}, x || {});

/* totéž okno v Českém ráji jako v P02, P14 a P16. JPL Horizons pro 50,52° s. š., 15,22° v. d.: 8. 1. 2027 ve 20:30 UT (21:30 našeho
   času) je Slunce 49° a Měsíc 42° pod obzorem (den po novu, osvětlený z 1 %); mlhovina M 42 stojí 33° nad jihojihovýchodem
   (azimut 164°), Orionův pás 37° vysoko */
const NOC = 'chvile:50.52,15.22,zapad,slunce=-48.5,od=2027-01-08';

export default {
  id: 'p17',
  nazev: 'Elektron není kulička',
  podtitul: 'Příběh o červené, kterou tvoje oko nevidí, o učiteli z dívčí školy a o atomu, kterého se můžeš zeptat',
  otazka: 'Kde je elektron?',
  pro: 'vsichni',
  nastroje: ['spektroskop', 'balmer', 'pad', 'sterbiny', 'struna', 'zeptej'],
  profil: {
    telesa: ['earth', 'sun'],
    ukaz: ['spektroskop', 'balmer', 'pad', 'sterbiny', 'struna', 'zeptej'],
  },
  zaver: 'Prameny ke každé kapitole najdeš pod 📚.',
  poznamky: [
    '**Co je ilustrace (řekne se nahlas nebo ukáže nápisem):** svíčka, trubice s vodíkem, Balmerův stůl, elektron na dráze kolem ' +
      'jádra, dvě štěrbiny, struna, skok mezi hladinami. **Spočítané:** polohy čar, pád elektronu do jádra, dopady elektronů za ' +
      'štěrbinami, tečky a oblak atomu (hustota stavu 1s). **Skutečné:** okno a Orion 8. 1. 2027 večer (JPL Horizons a katalog hvězd), ' +
      'snímek mlhoviny a Slunce v čáře H-alfa z aplikace. **Zrychleně / zpomaleně:** počítadlo deseti tisíc elektronů, pád elektronu.',
    '**Proti schválené kostře:** (1) Mlhovina „1 350 světelných let, vyletěla kolem roku 680“ → „asi třináct set světelných let, Pražský ' +
      'hrad ještě nestál“: podle družice Gaia je mlhovina 390 parseků daleko, tedy 1 270 světelných let (Maíz Apellániz a kol. 2022). ' +
      '(2) „Žádná cesta mezi nimi není“ → „žádnou dráhu v něm ještě nikdo nenaměřil a rovnice, která atom popisuje, žádnou nezná“: ' +
      'existují i výklady kvantové fyziky, které s dráhami počítají, a rozhodnout mezi nimi pokus neumí. (3) „Schody“ → „hladiny“: ' +
      'slovo z knížek a metafora dílu zůstane jen struna. (4) Zeleným čárám mlhoviny patří jedna věta, jak kostra slibovala.',
    '**Doplněno proti kostře:** vodík je nejjednodušší atom; Balmera fascinovaly poměry čísel ve stavbách (Historický lexikon ' +
      'Švýcarska); světlo elektronu padajícího do jádra by měnilo barvu plynule; v japonském pokusu bylo mezi elektrony ' +
      'průměrně 150 km a přístroj měřil 1,5 m (ověřeno přímo v článku); proč elektron nespadne: pod nejnižší hladinou už žádná není.',
    '**Oprava po schválení scénáře (24. 12. 2026):** věta „A cestou by elektron vyslal celou duhu, ne čtyři čáry“ nebyla přesná. Pád z ' +
      'běžné vzdálenosti (jeden Bohrův poloměr) začíná už v ultrafialovém světle o vlnové délce 46 nanometrů a dál se jen zkracuje, ' +
      'takže duha by v něm nebyla. Podstatné je, že by barva přecházela plynule. Nové znění: „A světlo by přitom plynule měnilo ' +
      'barvu. Spektroskop by ukázal souvislý pruh, ne čtyři čáry.“ Přibyly jen obrazy: snímky elektronu u odpovědi na tip, „nic“ ' +
      'mezi hladinami a mapa, na které je 150 kilometrů z Prahy do Svitav.',
    '**Mýty, které díl neopakuje:** elektron jako planeta (ukáže se a spadne) · „elektron je na dvou místech naráz“ (naměří se vždycky ' +
      'celý a na jednom místě) · „vlna, nebo částice podle toho, jestli se díváš“ (díl říká jen to, co ukázal pokus) · „mlhovina ' +
      'svítí jen vodíkem“ (zelené čáry patří kyslíku).',
    '**Zjednodušené a přiznané:** J. J. Thomson dostal Nobelovu cenu za výzkum vedení elektřiny plyny, při kterém elektron objevil; ' +
      'George Thomson ji dostal společně s Clintonem Davissonem; japonský pokus dělil elektrony tenkým nabitým vláknem místo dvou ' +
      'štěrbin, se skutečnými štěrbinami ho zopakovali v Nebrasce (Bach a kol. 2013). Všechno je pod 📚.',
    '**Výslovnost pro hlas (vrstva mluvené znění v `core/rec.js`):** Joseph John Thomson → „Džouzef Džon Tomson“, George → ' +
      '„Džordž“, Balmer a Orion beze změny.',
  ],
  bloky: [
    {
      id: 'p17.skvrna',
      od: NOC + '|orion:1',
      nazev: 'Šedá skvrna',
      cil: 'Otevřít otázku na tom, co posluchač opravdu může vidět z okna: mlhavá skvrna pod Orionovým pásem. Tip před měřením.',
      z: ['horizons_p17', 'maiz2022', 'purves_tycinky'],
      fn: ['F-SLU-06'],
      r: [
        R('Je lednová noc. Měsíc nesvítí a nad jihem stojí Orion.', NOC + '|orion:1', {
          o: 'Stejné okno jako v P02, P14 a P16, zasněžené údolí jen ve světle hvězd. Pohled se zvedne od stromů k Orionu.',
        }),
        R('Najdi tři hvězdy v řadě. To je Orionův pás.', 'orion:pas', { pauza: 900, o: 'Tři hvězdy pásu se na chvíli rozsvítí víc.' }),
        R('Kousek pod nimi je malá rozmazaná skvrna. Není to hvězda, je to mlhovina.', 'orion:mlhovina', {
          pauza: 600,
          o: 'Tenký kroužek kolem skvrny, pohled se přiblíží jako dalekohledem.',
        }),
        R('Tvoje oko ji vidí šedou.', null, { pauza: 900 }),
        R('Fotoaparát ji ukáže červenou.', 'orion:foto', { pauza: 1200, o: 'Vedle šedé skvrny se objeví skutečný snímek M 42 z aplikace.' }),
        R('Tu červenou vysílá vodík. Přesněji jeho elektrony.', null, { pauza: 600 }),
        R('Vodík je nejjednodušší atom, jaký existuje. Jeden proton a k němu jediný elektron.', 'zeptej:atom', {
          o: 'Přes okno průsvitný atom z P16: mlhavá kulička s jádrem uprostřed.',
        }),
        R('A teď otázka. Kdyby šel elektron v atomu vyfotit, co by na snímku bylo?', null, { pauza: 1200 }),
        R('Kulička na dráze? Rozmazaný kroužek? Tečka, pokaždé jinde? Nebo nic?', 'tip:elektron', {
          ceka: true,
          o: 'Tip se čtyřmi tlačítky a malými obrázky. Po volbě zůstane štítek „tvůj tip“.',
        }),
        R('Odpoví ti sám atom. Nejdřív se ale podíváme na jeho světlo.', null, { pauza: 900 }),
      ],
    },
    {
      id: 'p17.duha',
      od: NOC + '|spektro:1',
      nazev: 'Duha, které chybějí barvy',
      cil: 'Dát posluchači spektroskop a nechat ho najít tutéž červenou čáru na stole i v Orionu. „Vodík se podepsal.“',
      z: ['nist_vodik', 'nist_kyslik'],
      fn: ['F-SER-05'],
      r: [
        R('Tohle je spektroskop. Rozloží světlo na barvy, podobně jako kapky deště v duze.', 'spektro:1', {
          o: 'Přístroj: krátká trubička se štěrbinou, pod ní prázdný tmavý pruh. Vlevo svíčka, uprostřed skleněná trubice, vpravo okno s Orionem.',
        }),
        R('Svíčka dá celou duhu, od červené až po fialovou. Žádná barva nechybí.', 'spektro:svicka', {
          pauza: 600,
          o: 'V pruhu se rozlije souvislá duha.',
        }),
        R('A tohle je trubice s vodíkem. Elektrický proud ji rozsvítí do růžova.', 'spektro:trubice', { pauza: 600 }),
        R('Přilož k ní spektroskop.', 'spektro:hra', {
          ceka: true,
          o: 'Posluchač přetáhne spektroskop k trubici nebo na ni klepne. Bez zásahu to po chvíli udělá aplikace.',
        }),
        R('Z duhy zbyly čtyři tenké čáry. Červená, modrozelená a dvě fialové. Mezi nimi je tma.', 'spektro:vodik', {
          pauza: 900,
          o: 'Pod duhou svíčky druhý pruh: čtyři čáry na změřených vlnových délkách.',
        }),
        R('Atomy vodíku umějí jen svoje barvy. Vždycky tytéž.', null, { pauza: 900 }),
        R('A teď mlhovina v Orionu.', 'spektro:mlhovina', { pauza: 900, o: 'Třetí pruh: spektrum mlhoviny s čárami vodíku a kyslíku.' }),
        R('Zelené čáry patří kyslíku. Ale ta červená sedí přesně tam, kde ji má trubice na stole.', 'spektro:shoda', {
          pauza: 900,
          o: 'Od červené čáry vodíku sjede tenká svislá linka na červenou čáru mlhoviny.',
        }),
        R('Je to podpis. Vodík se podepsal tady na stole i tam v Orionu.', null, { pauza: 1500 }),
      ],
    },
    {
      id: 'p17.ucitel',
      od: NOC + '|balmer:1',
      nazev: 'Učitel z dívčí školy',
      cil: 'Nejlidštější místo dílu: šedesátiletý učitel, čtyři čísla a pravidlo, které předpoví pátou čáru. Posluchač si pravidlo vyzkouší.',
      z: ['balmer1885', 'mactutor_balmer', 'hls_balmer', 'nist_vodik', 'bohr1913'],
      fn: ['F-SER-05'],
      r: [
        R('Basilej, rok osmnáct set osmdesát pět.', 'balmer:1', {
          o: 'Ilustrace: učitelský stůl u okna, sešity, kalamář, petrolejová lampa a list papíru se čtyřmi čísly.',
        }),
        R('Johann Jakob Balmer učí matematiku na dívčí škole. Je mu šedesát let.', null),
        R('Fascinují ho poměry čísel. Hledá je v Šalamounově chrámu i v basilejském kostele.', null, {
          pauza: 600,
          o: 'Na papírech kolem jsou plánky chrámu a kostela s kótami.',
        }),
        R('O vodíku zná jen čtyři čísla. Šest set padesát šest, čtyři sta osmdesát šest, čtyři sta třicet čtyři a čtyři sta deset nanometrů.', 'balmer:cary', {
          o: 'U každého čísla se rozsvítí jeho čára.',
        }),
        R('Proč zrovna tahle čísla, to tehdy neví nikdo na světě.', null, { pauza: 900 }),
        R('Balmer najde jednoduché pravidlo. Dosadí trojku a vyjde červená čára. Dosadí čtyřku a vyjde modrozelená.', 'balmer:pravidlo', {
          o: 'Balmerův vzorec rukopisem; pod ním lístky s čísly 3 až 7. Dosadí se trojka, potom čtyřka a čára se vždycky rozsvítí.',
        }),
        R('Zkus dosadit další čísla.', 'balmer:hra', {
          ceka: true,
          o: 'Posluchač vybírá lístek s číslem 3 až 7. Čára se rozsvítí přesně tam, kam ukáže výpočet.',
        }),
        R('Sedmička ukáže na čáru, o které Balmer nic nevěděl.', 'balmer:pata', { pauza: 900, o: 'Pátá čára na samém kraji viditelného světla: 397 nanometrů.' }),
        R('Řekne o ní kolegovi z univerzity. Ten mu odpoví, že tu čáru už astronomové našli. Ve světle bílých hvězd.', 'balmer:hvezdy', {
          pauza: 900,
          o: 'Za oknem učebny se setmí a rozsvítí se Vega.',
        }),
        R('Pravidlo tedy platí. Proč platí, to se Balmer nikdy nedozví. Vysvětlení přijde až patnáct let po jeho smrti.', null, { pauza: 1200 }),
      ],
    },
    {
      id: 'p17.planeta',
      od: NOC + '|pad:1',
      nazev: 'Planeta, která by spadla',
      cil: 'Vyvrátit planetární model tak, že ho posluchač sám spustí a elektron mu spadne do jádra.',
      z: ['olsen_mcdonald', 'codata2018'],
      fn: ['F-ATO-10'],
      r: [
        R('Odkud se ty čáry berou? Musí za tím být elektron.', null, { pauza: 600 }),
        R('První nápad vypadá rozumně. Elektron obíhá jádro, jako planeta obíhá Slunce.', 'pad:1', {
          o: 'Ilustrace: jádro a kolem něj kroužek dráhy, nápis „stará představa“.',
        }),
        R('Zkus ho pustit na dráhu.', 'pad:hra', {
          ceka: true,
          o: 'Klepnutím se elektron rozběhne. Bez zásahu ho po chvíli pustí aplikace.',
        }),
        R('Jenže elektron má náboj. A náboj, který krouží, vysílá světlo.', 'pad:svit', { pauza: 600, o: 'Od elektronu odcházejí vlnky.' }),
        R('Světlo mu bere energii. Elektron klesá, krouží rychleji a rychleji, až spadne do jádra.', 'pad:spirala', {
          pauza: 900,
          o: 'Spirála spočítaná z vyzařování; vlnky se zkracují přes všechny barvy.',
        }),
        R('Tady to vidíš zpomalené. Doopravdy by to trvalo šestnáct biliontin sekundy.', 'pad:hodiny', { o: 'Hodiny v biliontinách sekundy se zastaví na 16.' }),
        R('Světlo za tu dobu uletí necelého půl centimetru.', null, { pauza: 900 }),
        R('A světlo by přitom plynule měnilo barvu. Spektroskop by ukázal souvislý pruh, ne čtyři čáry.', 'pad:duha', {
          pauza: 900,
          o: 'V pruhu spektroskopu se rozlije souvislá duha a přes ni svítí čtyři čáry vodíku.',
        }),
        R('Kdyby elektrony kroužily jako planety, žádný atom by nevydržel. Ani tenhle stůl, ani tvoje ruka.', null, { pauza: 1200 }),
        R('Elektron tedy není planeta.', 'pad:konec', { pauza: 1200, o: 'Kroužek dráhy zhasne.' }),
      ],
    },
    {
      id: 'p17.otec',
      od: NOC + '|sterbiny:1',
      nazev: 'Otec a syn',
      cil: 'Zvrat: částice a vlna, obojí změřené a obojí s Nobelovou cenou v jedné rodině. Posluchač pouští elektrony po jednom.',
      z: ['nobel1906', 'nobel1937', 'tonomura1989', 'bach2013'],
      fn: ['F-ATO-08'],
      r: [
        R('Co je tedy elektron?', null, { pauza: 900 }),
        R('Joseph John Thomson zjistil, že je to částice. V roce devatenáct set šest dostal Nobelovu cenu.', 'sterbiny:otec', {
          o: 'Dvě medaile vedle sebe, zatím svítí jedna.',
        }),
        R('Jeho syn George zjistil, že se elektrony chovají jako vlny. Nobelovu cenu dostal v roce devatenáct set třicet sedm.', 'sterbiny:syn', {
          pauza: 600,
          o: 'Rozsvítí se druhá medaile.',
        }),
        R('Kdo z nich měl pravdu?', null, { pauza: 1200 }),
        R('Vyzkoušíme to. Elektrony poletí po jednom ke dvěma úzkým štěrbinám a za nimi dopadnou na stínítko.', 'sterbiny:1', {
          o: 'Ilustrace: zdroj, deska se dvěma štěrbinami a stínítko, všechno ve tmě.',
        }),
        R('Klepni a pusť první.', 'sterbiny:hra', {
          ceka: true,
          o: 'Každé klepnutí je jeden elektron a jedna tečka na stínítku.',
        }),
        R('Každý elektron dopadne jako jedna tečka. Celý a na jedno místo.', null, { pauza: 600 }),
        R('Kam dopadne další, to ti předem nikdo neřekne.', null, { pauza: 900 }),
        R('Teď jich pustíme deset tisíc.', 'sterbiny:pocitadlo', { o: 'Počítadlo vyběhne na 10 000 (nápis „zrychleně“); tečky se rozsypou po stínítku.' }),
        R('Z teček se skládají pruhy. Takový vzor dělá vlna, která prošla oběma štěrbinami.', 'sterbiny:pruhy', { pauza: 900 }),
        R('A přitom letěl vždycky jen jeden.', null, { pauza: 600 }),
        R('V japonském pokusu z roku devatenáct set osmdesát devět měly elektrony mezi sebou průměrně sto padesát kilometrů. Celý přístroj měřil metr a půl.', 'sterbiny:japonsko', {
          pauza: 900,
          o: 'Přístroj se zmenší do kulatého výřezu u Prahy a za ním se natáhne noční mapa: další elektron je až u Svitav.',
        }),
        R('Pravdu měli oba. Elektron dopadá jako částice, ale letí jako vlna.', 'sterbiny:oba', { pauza: 1500, o: 'Svítí obě medaile.' }),
      ],
    },
    {
      id: 'p17.struna',
      od: NOC + '|struna:1',
      nazev: 'Struna',
      cil: 'Z vlny, která nemůže utéct, udělat hladiny. Vysvětlit, proč má vodík jen některé barvy a proč elektron nespadne do jádra.',
      z: ['openstax_vlny', 'openstax_vodik'],
      fn: ['F-ATO-09'],
      r: [
        R('Co udělá vlna, která nemá kam utéct?', null, { pauza: 900 }),
        R('Tohle je struna na kytaře. Na obou koncích drží pevně.', 'struna:1', { o: 'Ilustrace: struna napnutá přes celý obraz, zblízka.' }),
        R('Brnkni na ni.', 'struna:hra', { ceka: true, o: 'Struna se rozkmitá; další brnknutí přidá půlky a třetiny. Zazní tón, oktáva a kvinta nad ní.' }),
        R('Kmitá vcelku. Umí taky kmitat na dvě poloviny nebo na tři třetiny.', 'struna:tri', { o: 'Tři stojaté vlny pod sebou.' }),
        R('Na dvě a půl ne. Taková vlna se na ni nevejde.', 'struna:pul', { pauza: 900, o: 'Vlna o dvou a půl obloucích narazí na pevný konec a zhroutí se.' }),
        R('Elektron drží u jádra elektrický náboj. Ani on nemůže utéct.', 'struna:atom', { pauza: 600, o: 'Konce struny se stočí k jádru a z vln vzniknou mlhavé slupky.' }),
        R('Proto se do atomu vejdou jen některé vlny. Každá má svou energii a té se říká hladina.', 'struna:hladiny', {
          o: 'Hladiny vodíku jako vodorovné čáry v poměru skutečných energií; u první tři je číslo 1, 2 a 3.',
        }),
        R('Mezi hladinami není nic. A pod tou nejnižší taky ne.', 'struna:nic', { pauza: 900, o: 'V mezeře a pod nejnižší hladinou se objeví „nic“.' }),
        R('Proto elektron nespadne. Nemá kam.', 'struna:dno', { pauza: 1500, o: 'Elektron dosedne na nejnižší hladinu, dvakrát poskočí a zůstane.' }),
      ],
    },
    {
      id: 'p17.zeptej',
      od: NOC + '|zeptej:1',
      nazev: 'Zeptej se atomu',
      cil: 'Vyvrcholení a odpověď na tip: posluchač se ptá, atom odpovídá tečkami, z teček vyroste oblak. Dráha neexistuje.',
      z: ['openstax_vodik', 'born1926', 'codata2018'],
      fn: ['F-ATO-07', 'F-ATO-01'],
      r: [
        R('Kde tedy elektron je?', 'zeptej:1', { pauza: 900, o: 'Tma a uprostřed červenooranžové jádro. Nic jiného.' }),
        R('Zeptej se atomu. Klepni.', 'zeptej:hra', { ceka: true, o: 'Jedno klepnutí = jedno měření = jedna tečka podle hustoty stavu 1s.' }),
        R('Tady. A teď se zeptej znovu, třeba desetkrát.', 'zeptej:deset', { ceka: true, o: 'Tečky zůstávají. Počítadlo dotazů.' }),
        R('Pokaždé jinde. Zatím to nedává smysl.', null, { pauza: 900 }),
        R('Zeptáme se tisíckrát.', 'zeptej:tisic', { pauza: 1500, o: 'Tečky přibývají rychleji a rychleji, až z nich vyroste mlhavá kulička.' }),
        R('Z teček je oblak. Kde jsou hustší, tam elektron najdeš častěji.', 'zeptej:oblak', { pauza: 600 }),
        R('Tomu oblaku se říká orbital. Je to ta mlhavá kulička z Václavského náměstí.', 'zeptej:namesti', {
          pauza: 600,
          o: 'Na okamžik pod oblakem prosvítá plánek náměstí z P16.',
        }),
        R('Takže co by na snímku bylo? Tečka, pokaždé jinde.', 'zeptej:snimek|tip:elektron_odpoved', {
          pauza: 2200,
          o: 'Jeden snímek za druhým a na každém tečka jinde. Nahoře odpověď a pod ní tip posluchače.',
        }),
        R('A kudy se elektron dostal od jedné tečky ke druhé?', 'zeptej:kudy', { pauza: 1800, o: 'Dvě tečky a mezi nimi otazník místo čáry.' }),
        R('Na to atom neodpoví.', null, { pauza: 2000 }),
        R('Žádnou dráhu v něm ještě nikdo nenaměřil. A rovnice, která atom popisuje, žádnou nezná.', null, { pauza: 1500 }),
      ],
    },
    {
      id: 'p17.podpis',
      od: NOC + '|spektro:1|spektro:vodik',
      nazev: 'Podpis',
      cil: 'Rozuzlení: přechod ze třetí hladiny na druhou je ta červená. Totéž na Slunci a v mlhovině, návrat k oknu, pointa a háček na P12.',
      z: ['nist_vodik', 'openstax_vodik', 'maiz2022', 'hrad_cz', 'purves_tycinky', 'nasa_protuberance'],
      fn: ['F-ATO-09', 'F-SER-05'],
      r: [
        R('Zbývá ta červená.', 'skok32:1', { pauza: 600, o: 'Hladiny vodíku; elektronový oblak na třetí hladině.' }),
        R('Když elektron přejde ze třetí hladiny na druhou, zbude energie. Atom ji vyšle jako světlo.', 'skok32:foton', {
          o: 'Větší oblak se přelije do menšího a vyletí červená vlnka.',
        }),
        R('Rozdíl mezi hladinami je pokaždé stejný. Proto je stejná i barva.', null, { pauza: 600 }),
        R('Šest set padesát šest nanometrů. První číslo na Balmerově papíru.', 'skok32:cislo', { pauza: 900, o: 'Vedle hladin se objeví Balmerův papír, první číslo svítí.' }),
        R('Tu samou červenou najdeš na Slunci. Zapni filtr, který propustí jen ji.', 'halfa:hra', {
          ceka: true,
          o: 'Aplikace: Slunce a tlačítko filtru H-alfa. Bez zásahu se filtr po chvíli zapne sám.',
        }),
        R('Na okraji vystupují protuberance. Obrovské oblaky plynu, které svítí červenou vodíku.', 'halfa:protuberance', { pauza: 1200 }),
        R('A teď zpátky k oknu.', NOC + '|orion:mlhovina', { pauza: 1200 }),
        R('Mlhovina v Orionu je asi třináct set světelných let daleko. Když z ní tohle světlo vyletělo, Pražský hrad ještě nestál.', null, { pauza: 900 }),
        R('Tvoje oko tu červenou neuvidí. Ve tmě barvy nerozlišuje.', null, { pauza: 600 }),
        R('Ale ty víš, že tam je. A víš, kdo se tam podepsal.', 'orion:podpis', { pauza: 1500, o: 'Pod šedou skvrnou se na chvíli rozsvítí čtyři čáry vodíku.' }),
        R('Kudy elektron chodí, ti nikdo neřekne. Ale jeho podpis přečteš i na tisíc světelných let.', null, { pauza: 2600, o: 'Okno, Orion, ticho.' }),
        R('Slunce má v duze podpisy desítek prvků najednou. Jakou barvu má tedy doopravdy?', 'spektro:slunce', {
          pauza: 1200,
          o: 'Duha Slunce s tmavými čarami.',
        }),
        R('To je příběh dílu Barva, kterou nemá nikdo.', null, { pauza: 2500, o: 'Závěrečná karta dílu; Průvodce nabídne P12, až bude hotový.' }),
      ],
    },
  ],
};

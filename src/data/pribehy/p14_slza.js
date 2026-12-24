// Příběh P14 (oblouk V1 bible série) – Slza stará 13,8 miliardy let. Stav: SCÉNÁŘ SCHVÁLENÝ 20. 12. 2026 ve 23:48 i k namluvení
// (Ondřej: „Schvaluji V1 a P14. Nech to namluvit“), namluvený týž večer (69/69). Text replik už neměnit – změna = nový klíč
// a nové kredity; akce v poli `a` a výchozí stavy kapitol (`od`) se měnit smí. Napsala Kristína 20. 12. 2026.
// Kostra schválená Ondřejem 20. 12. 2026 ve 22:32; slza ze dne po pohřbu podle jeho volby ve 22:39 („Ani jedno. Vymysli reálný
// příklad, neboj se negativních témat…“). Akce obsluhuje src/ui/pribehy/pribeh_slza.js (F-SER-01, 02, F-VES-01 až 04; hratelné od 21. 12. 2026).
// Čitelně: npm run scenar → docs/pribehy/P14_scenar.md. Čísla hlídá tools/test/t_pribehy.mjs (CISLA3).
// Slovník dílu (bible, oddíl 5): Velký třesk (ne výbuch), jádra vodíku = protony, deuterium = těžký vodík, kalendář vesmíru,
// tabulka původu, mračno mezi hvězdami. Posluchač bez rodu v minulém čase (žádné „zapamatoval“), Kristína v ženském rodě.
const R = (t, a, x) => Object.assign({ t }, a ? { a } : {}, x || {});

/* zimní ráno za oknem: od 3.2 skutečná krajina z panoramatu (Poly Haven „Stierberg Sunrise“, CC0; pohraničí u Broumovska),
   dřív přistání v Českém ráji – krajina z enginu vypadala u nejtiššího příběhu jako stará hra */
const OKNO = 'okno:zima';

export default {
  id: 'p14',
  nazev: 'Slza stará 13,8 miliardy let',
  podtitul: 'Příběh o slze, Velkém třesku a hvězdách, které umřely',
  otazka: 'Jak stará je slza, která ti právě stekla po tváři?',
  pro: 'vsichni',
  namluveno: '20. 12. 2026, ElevenLabs Katy v4, 69 replik, 2 036 kreditů, řeč 6:39 (GitHub Actions, běh 50690966870)',
  nastroje: ['mikroskop', 'kalendar', 'puvod', 'pec', 'mracno', 'kolobeh'],
  profil: { telesa: ['earth'], ukaz: ['mikroskop', 'kalendar', 'puvod'] },
  /* kalendář vesmíru v Průvodci a tabulka původu v ☰ (F-SER-01, 02 „potom“) zatím nejsou – závěr nesmí slibovat, co aplikace neumí */
  zaver: 'Prameny ke každé kapitole najdeš pod 📚.',
  poznamky: [
    '**Co je ilustrace (řekne se nahlas nebo ukáže nápisem):** kapka na skle, molekuly v mikroskopu, pec prvních minut, hvězda, ' +
      'která se rozletí, mračno s ledem, koloběh vody. **Spočítané:** kalendář vesmíru, teplota pece, poměry deuteria v miskách. ' +
      '**Odhad:** počítadlo atomů z cizích slz (předpoklady v 📚 kapitoly a v kostře).',
    '**Proti schválené kostře:** (1) slza ze dne po pohřbu (Ondřejova volba 22:39); (2) deuteria z pece 25 na milion vodíků ' +
      '(Cooke a kol. 2018: 2,527 · 10⁻⁵), ne 26 ze starších měření; (3) psané dějiny 12 vteřin (písmo asi před 5 200 lety), ne 11; ' +
      '(4) kyslík se dostane ven „hlavně“ při smrti hvězdy – část odnesou už větry hmotných hvězd; (5) hvězda dvacetkrát těžší než Slunce ' +
      'svítí „jen asi deset milionů let“ (modely Ekström a kol. 2012 asi 9–10 milionů podle rotace).',
    '**Cizí slzy (odhad):** 117 miliard kdy narozených lidí (PRB 2022) × průměrně 25 let života (mnoho dětí umíralo brzy) × asi 2 ml slz ' +
      'denně (obě oči, bazální tvorba asi 1 µl/min na oko) = asi 2 · 10¹² kg slz; voda Země 1,386 · 10²¹ kg (USGS) → podíl 1,5 · 10⁻⁹. ' +
      'Kapka 10 µl má asi 10²¹ atomů → asi 1,5 bilionu (rozpětí 0,35–3,2 bilionu podle předpokladů). Předpoklad promíchání: oceán ' +
      'se promíchá asi za tisíc let a většina lidí žila dávno. Počítají se atomy, ne molekuly – vodíky si molekuly vody vyměňují.',
    '**Zjednodušené a přiznané:** věta „Hvězdy deuterium nevyrábějí“ platí pro to, co z hvězdy zbude. V jádru Slunce deuterium vzniká ' +
      'prvním krokem spojování vodíku (příběh P01), ale asi za vteřinu shoří na helium 3 (Adelberger a kol. 2011); obraz to říká popiskem.',
  ],
  bloky: [
    {
      id: 'p14.pohreb',
      od: OKNO,
      nazev: 'Den po pohřbu',
      cil: 'Otevřít otázku v tichu, bez útěchy a bez jmen. Posluchač si dosadí svého člověka a tipne si věk slzy.',
      z: ['cleeves2014'],
      fn: ['F-SLU-06'],
      r: [
        R('Je den po pohřbu. Zimní ráno, venku leží sníh a je ticho.', OKNO, {
          o: 'Stejné okno a stromy jako v P01 a P02, zimní ráno, sníh. Žádné přístroje.',
        }),
        R('Nebudu říkat, kdo umřel. Ty to víš.', null, { pauza: 1400 }),
        R('Po tváři ti steče slza.', 'okno:kapka', {
          pauza: 1200,
          o: 'Dole na obrazu se objeví kapka, jako by stekla po skle (ilustrace).',
        }),
        R('Mám na tebe jednu otázku. Jak stará je ta slza?', null, { pauza: 900 }),
        R('Tipni si. Pár vteřin? Tolik co ty? Tolik co Země? Nebo víc než Slunce?', 'tip:slza', {
          ceka: 1,
          o: 'Čtyři volby: pár vteřin · tolik co já · jako Země · víc než Slunce. Volba zůstane do konce dílu.',
        }),
        R('Odpověď ti řeknu na konci. Napřed se na tu slzu podíváme zblízka.'),
      ],
    },
    {
      id: 'p14.lupa',
      od: 'okno:kapka',
      nazev: 'Lupa',
      cil: 'Rozložit slzu na molekuly a atomy a nenápadně zavést deuterium (Čechovova puška pro kapitolu Otisk prstu).',
      z: ['hagemann1970'],
      fn: ['F-VES-04'],
      r: [
        R('Slza je skoro samá voda. Trocha soli, pár bílkovin, ale hlavně voda.', 'lupa:slza', {
          o: 'Mikroskop zvětšuje kapku: lesklá kapka, pak průzračná tekutina.',
        }),
        R('Zvětšíme ji milionkrát. A pak ještě tisíckrát.', 'lupa:molekuly', {
          o: 'Molekuly vody: velká kulička kyslíku a dvě malé vodíku, pomalu se natřásají.',
        }),
        R('Každá molekula vody má tři atomy. Dva malé vodíky a jeden kyslík.', 'lupa:trojice'),
        R('V jedné kapce je asi tisíc miliard miliard atomů.', 'lupa:pocet'),
        R('Mezi vodíky je občas jeden těžší. Má v jádru navíc neutron.', 'lupa:deuterium', {
          o: 'Jeden vodík zazáří jinou barvou: v jádru proton a neutron.',
        }),
        R('Jmenuje se deuterium. Ve tvé slze je to asi jeden vodík z šesti tisíc čtyř set.', 'lupa:pomer'),
        R('Zapamatuj si ho. Ještě se nám bude hodit.', 'lupa:pamatuj', { pauza: 900 }),
      ],
    },
    {
      id: 'p14.kalendar',
      od: 'okno:kapka',
      nazev: 'Kalendář',
      cil: 'Dát posluchači do ruky měřítko celého dílu: dějiny vesmíru jako jeden rok.',
      z: ['planck2018', 'sagan1977', 'hublin2017'],
      fn: ['F-SER-01'],
      r: [
        R('Abychom zjistili, jak je slza stará, potřebujeme hodně dlouhé měřítko.', 'rok:1|kalendar:1', {
          o: 'Pod obrazem tenký pás kalendáře: dvanáct měsíců. Vpravo na konci bliká dnešek.',
        }),
        R('Představ si, že celé dějiny vesmíru trvají jeden rok. Velký třesk je prvního ledna o půlnoci.', 'rok:leden'),
        R('Dnešek je poslední vteřina roku, těsně před půlnocí na Silvestra.', 'kalendar:dnes|rok:dnes'),
        R('Jeden den toho kalendáře trvá skoro osmatřicet milionů let. Jedna vteřina čtyři sta třicet sedm let.', 'rok:den'),
        R('Celé psané dějiny lidí se vejdou do posledních dvanácti vteřin.', 'kalendar:dejiny|rok:dejiny'),
        R('Lidé jako my přišli asi jedenáct minut před půlnocí. Země vznikla druhého září.', 'kalendar:zeme|rok:zeme', {
          o: 'Na pásu se rozsvítí dvě značky: 31. prosince ve 23:49 a 2. září.',
        }),
        R('Pojďme zpátky. Až na začátek.', 'kalendar:zpet|rok:zpet', {
          pauza: 1200,
          o: 'Pás se rozběhne pozpátku: prosinec, září, březen, leden.',
        }),
      ],
    },
    {
      id: 'p14.pec',
      od: 'pec:1|kalendar:zacatek',
      nazev: 'Pec',
      cil: 'Prvních dvacet minut vesmíru (společný prolog série „Všechno začíná“): co pec uvařila a co ne.',
      z: ['cooke2018', 'planck2018'],
      fn: ['F-VES-01', 'F-SER-01'],
      r: [
        R('První leden, první vteřina. Vesmír je horký a hustý, asi šestsetkrát žhavější než střed Slunce.', 'kalendar:zacatek|pec:1', {
          o: 'Ilustrace: oranžová záře bez okrajů, teploměr v miliardách stupňů a hodiny minut od začátku.',
        }),
        R('Není to výbuch do prázdna. Rozpíná se celý prostor a všechno v něm.', 'pec:rozpinani', {
          o: 'Mřížka prostoru se rovnoměrně natahuje, kuličky se od sebe vzdalují všude stejně.',
        }),
        R('Jádra vodíku už tu jsou. Jsou to obyčejné protony a mezi nimi létají neutrony.', 'pec:castice', {
          o: 'Protony oranžové, neutrony šedé – stejné znaky jako v mikroskopu P01.',
        }),
        R('Je pořád moc horko. Když se proton s neutronem spojí, světlo je hned zase rozbije.', 'pec:rozbiti'),
        R('Po třech minutách vesmír vychladne na miliardu stupňů. Teď už spojená dvojice vydrží. Je to deuterium.', 'pec:deuterium', {
          o: 'Hodiny ukážou 3 minuty, teploměr miliardu stupňů; dvojice proton–neutron zůstanou spolu.',
        }),
        R('Skoro všechno deuterium se hned spojí dál, na helium.', 'pec:helium'),
        R('Po dvaceti minutách pec vychladne. Jádra se už nesrazí dost silně.', 'pec:konec', { pauza: 1000 }),
        R('Hotovo. Tři čtvrtiny vodíku, čtvrtina helia a stopa lithia. Uhlík, kyslík ani železo tu nejsou.', 'pec:vysledek', {
          o: 'Sloupec hmotnosti: vodík tři čtvrtiny, helium čtvrtina, lithium tenká čárka.',
        }),
        R('A zbylo trochu deuteria. Asi dvacet pět atomů na milion atomů vodíku.', 'pole:pec'),
        R('Jádra vodíku ve tvé slze vznikla tady. V první vteřině vesmíru.', 'puvod:vodik', {
          pauza: 1200,
          o: 'Tabulka původu: vodík a deuterium se rozsvítí modře, s odznakem „tvůj“.',
        }),
      ],
    },
    {
      id: 'p14.hvezda',
      od: 'kalendar:zacatek|pole:pec|puvod:vodik',
      nazev: 'Smrt hvězdy',
      cil: 'První zvrat: kyslík slzy v peci nevznikl, uvařily ho hvězdy a do vesmíru se dostal jejich smrtí.',
      z: ['woosley1995', 'ekstrom2012', 'eso2025_kyslik'],
      fn: ['F-SER-02'],
      r: [
        R('Jenže slza není jen vodík. Každá molekula vody má i kyslík.', 'lupa:trojice|puvod:kyslik', {
          o: 'Okénko kyslíku v tabulce zůstane prázdné a bliká.',
        }),
        R('V peci žádný nevznikl. Vychladla dřív, než se do kyslíku stihlo slepit dost jader.', 'pec:vysledek'),
        R('Kyslík se vaří až uvnitř hvězd. Pomalu, miliony let.', 'puvod:0|hvezda:1', {
          o: 'Ilustrace: hmotná hvězda v řezu, ve středu slupky jako cibule.',
        }),
        R('V roce 2025 našli astronomové kyslík v galaxii, kterou vidíme jen asi tři sta milionů let po Velkém třesku.', 'kalendar:kyslik|hvezda:galaxie', {
          o: 'Na pásu kalendáře se rozsvítí 8. leden: snímek galaxie JADES-GS-z14-0 (ALMA a Webbův dalekohled, s uvedením autorů).',
        }),
        R('Na našem kalendáři je to osmého ledna. Hvězdy tam už stihly kyslík uvařit a umřít.'),
        R('Hvězda dvacetkrát těžší než Slunce svítí jen asi deset milionů let. Pak se zhroutí a vybuchne.', 'hvezda:vybuch', {
          o: 'Hvězda se zhroutí a rozletí; v oblaku se rozsvítí kyslík oranžově.',
        }),
        R('A tak se kyslík dostane ven. Hlavně tehdy, když hvězda umře.', 'hvezda:kyslik'),
        R('Kyslík z tvé slzy vznikl ve hvězdách, které umřely dřív, než se narodilo Slunce.', 'hvezda:tvuj|puvod:kyslik_hotovo', {
          o: 'Okénko kyslíku se vyplní oranžovou barvou výbuchů hmotných hvězd, s odznakem „tvůj“.',
        }),
        R('Bez smrti hvězd by nebyla voda. A nebylo by čím plakat.', 'puvod:0|hvezda:slza', { pauza: 1800 }),
        R('Jak přesně se kyslík ve hvězdě uvaří, to je jiný příběh.'),
      ],
    },
    {
      id: 'p14.otisk',
      od: 'kalendar:kyslik|hvezda:slza',
      nazev: 'Otisk prstu',
      cil: 'Druhý zvrat: deuterium ze druhé kapitoly ukáže, že voda je zčásti starší než Slunce.',
      z: ['epstein1976', 'cooke2018', 'hagemann1970', 'cleeves2014'],
      fn: ['F-VES-02'],
      r: [
        R('Teď víme, odkud jsou atomy. Ale kdy se poskládaly do vody?', 'lupa:trojice'),
        R('Tady se vrací deuterium. To, které jsem ti říkala, ať si zapamatuješ.', 'lupa:deuterium'),
        R('Hvězdy deuterium nevyrábějí. Umějí ho jen spálit.', 'hvezda:spali'),
        R('Každý atom deuteria ve tvé slze je tedy z té dvacetiminutové pece.', 'pole:pec'),
        R('Jenže ve tvé slze je ho šestkrát víc, než kolik ho z pece vyšlo.', 'pole:srovnani', {
          o: 'Dvě misky: vlevo vodík po peci, vpravo tvoje slza; těžkých vodíků je vpravo šestkrát víc.',
        }),
        R('Kde se ho tolik nahromadilo? V obrovské zimě.', 'mracno:1', {
          o: 'Ilustrace: temné mračno mezi hvězdami, zrnka prachu s ledovou slupkou.',
        }),
        R('V mračnech mezi hvězdami je kolem minus dvou set šedesáti stupňů. Zrnka prachu tam obalí led.', 'mracno:zrna'),
        R('V takové zimě se deuterium do ledu chytá mnohem snáz než obyčejný vodík.', 'mracno:deuterium'),
        R('Kolem mladého Slunce na to bylo moc teplo. Tolik těžké vody by tam nevzniklo.', 'mracno:disk'),
        R('Spočítala to v roce 2014 astronomka Ilse Cleevesová s kolegy.', 'mracno:clanek'),
        R('Vyšlo jim, že asi třetina až polovina vody v oceánech je starší než Slunce.', 'kalendar:mracno|mracno:podil'),
        R('Tvoje slza může být zčásti z ledu, který tu byl dřív než Slunce.', 'mracno:tvoje', { pauza: 1200 }),
      ],
    },
    {
      id: 'p14.slzy',
      od: 'kalendar:mracno|kolobeh:1',
      nazev: 'Cizí slzy',
      cil: 'Třetí zvrat bez útěchy navíc: v každé slze jsou atomy ze slz těch, kteří tu byli před námi. Odhad řečený jako odhad.',
      z: ['prb2022', 'usgs_voda', 'mishima1966', 'vanderent2017'],
      fn: ['F-VES-03'],
      r: [
        R('Voda na Zemi pořád koluje. Odpaří se, naprší, steče do moře a vypijeme ji.', 'kolobeh:1', {
          o: 'Ilustrace: Země zdálky, šipky koloběhu mezi mořem, mraky a pevninou.',
        }),
        R('Lidé plakali vždycky. Nad mrtvými, ve válkách, bolestí. I štěstím.', 'kolobeh:lide', { pauza: 1200 }),
        R('Od doby, kdy na světě žijí lidé jako my, se jich narodilo asi sto sedmnáct miliard. Každý vyplakal litry slz.', 'kolobeh:miliardy'),
        R('Ty slzy se za tisíce let rozmíchaly v moři, v mracích i v řekách.', 'kolobeh:rozmichane'),
        R('Spočítala jsem to. Je to jen odhad, ale řádově sedí.', 'kolobeh:odhad', {
          o: 'Počítadlo nad kapkou: atomů v kapce, z toho ze slz jiných lidí – s nápisem „odhad“.',
        }),
        R('V jedné tvé slze je asi bilion atomů, které už jednou byly ve slze někoho jiného.', 'kolobeh:bilion', { pauza: 1600 }),
        R('Kdo to byl, se nikdy nedozvíme.', 'kolobeh:nikdo', { pauza: 1600 }),
      ],
    },
    {
      id: 'p14.odpoved',
      od: 'kalendar:1|stari:otazka',
      nazev: 'Odpověď',
      cil: 'Zavřít otázku z první kapitoly: slza má tři stáří a nejstarší z nich je starší než všechny hvězdy.',
      z: ['planck2018', 'cleeves2014'],
      fn: ['F-SLU-06', 'F-SER-01'],
      r: [
        R('Tak jak stará je ta slza?', 'stari:otazka|tip:odpoved', { o: 'Tip posluchače z první kapitoly vedle odpovědi.' }),
        R('Slza sama je stará pár minut. Před chvílí ti stekla po tváři.', 'kalendar:dnes|stari:slza'),
        R('Voda v ní může být starší než Slunce, víc než čtyři a půl miliardy let.', 'kalendar:slunce|stari:voda'),
        R('Kyslík v ní je ještě starší. Vznikl ve hvězdách, které umřely dřív.', 'kalendar:hvezdy|stari:kyslik'),
        R('A jádrům vodíku je třináct miliard osm set milionů let. Jsou starší než všechny hvězdy.', 'kalendar:zacatek|stari:vodik', {
          o: 'Kalendář: 1. ledna (jádra vodíku), mezi lednem a zářím (hvězdy, které uvařily kyslík), 2. září (Slunce, voda), dnešek.',
        }),
        R('Nejmladší věc dnešního dne je zároveň to nejstarší, co máš.', 'stari:konec', { pauza: 2000 }),
      ],
    },
    {
      id: 'p14.domov',
      od: 'okno:kapka',
      nazev: 'Domov',
      cil: 'Návrat k oknu: kam slza odejde. Háček na V2 Nejstarší světlo.',
      z: ['vanderent2017', 'esa_planck'],
      fn: [],
      r: [
        R('Slza na tváři uschne. Ve vzduchu pobude asi devět dní, pak spadne jako sníh nebo déšť.', 'tip:0|kalendar:0|okno:domov', {
          o: 'Kapka zmizí; venku se pohne pár vloček.',
        }),
        R('Jednou z ní bude kousek slzy někoho, koho nikdy nepoznáš.', null, { pauza: 1600 }),
        R('A jak víme, co se dělo v prvních minutách vesmíru? Zbylo po nich světlo.', 'okno:svetlo'),
        R('Je pořád všude kolem nás, i teď za tvým oknem. To je další příběh.'),
      ],
    },
  ],
};

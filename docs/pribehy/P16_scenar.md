<!-- GENEROVÁNO: npm run scenar. Text se mění v src/data/pribehy/, ne tady. -->
# P16 – Kulička na Václaváku
*Příběh o prázdnu ve tvé ruce, o zlaté fólii a o tom, proč neprojdeš sklem*

**Otázka dílu:** Kolik prázdna je v tvé ruce?  
**Délka:** 7:23 (odhad z naměřené rychlosti hlasu, včetně tipování a hry) · **repliky:** 74 · **znaků k namluvení:** 4461
(asi 1960 kreditů při 0,44 na znak, změřeno na P16)

**Co je ilustrace (řekne se nahlas nebo ukáže nápisem):** dlaň na skle, obrázky řádů na měřítku, atom s oblakem elektronu, Rutherfordova laboratoř, plánek Václavského náměstí, kostka cukru, dotek zblízka. **Spočítané:** všechna čísla dílu (CISLA5). **Skutečné:** okno a Jupiter 15. 2. 2027 večer (JPL Horizons) a Sluneční soustava ve skutečném měřítku z aplikace. **Zrychleně:** počítadlo dvaceti tisíc částic alfa (nápis „zrychleně“).

**Proti schválené kostře:** (1) „Asi jedna z dvaceti tisíc se odrazí zpátky“ → „prudce se stočí stranou, nebo se vrátí zpátky“: Rutherford (1911) píše o stočení v průměru o 90° ve zlaté fólii; zpátky (o víc než 90°) se vrátí jen část z nich. (2) Rutherfordův výrok doslova podle přednášky z roku 1936 (Background to Modern Science, 1938, s. 68–69), přeložila Kristína. (3) „Fólie tenčí než stránka knihy“ → „asi dvěstěkrát tenčí než list papíru“ (0,00004 cm proti asi 0,1 mm).

**Doplněno proti kostře:** vzdálenost Jupiteru (653 milionů km, zpětný odkaz na konci: „i Jupiter je odsud jen bod“); atomů v ruce víc než hvězd ve vesmíru (4·10²⁵ proti nejvýš 10²⁴); Marsdenovi bylo 20 let, Geigerův počítač; Rutherford velký úhel nečekal (táž přednáška 1936); částice alfa je 7 294× těžší než elektron (proto ji elektrony neodchýlí); oblak atomu je koule přes domy; jádro zlata na stejném náměstí asi 4 cm (pingpongový míček; podle definice poloměru atomu zlata 0,13–0,18 nm 3–4 cm); proton 1 836× těžší než elektron; částice alfa jsou jádra helia (dnešní pohled); neutronové hvězdy jako hmota bez prázdna (háček na díl o zlatě ze srážky); Pauliho princip jménem.

**Mýty, které díl neopakuje:** elektron na dráze (díl to řekne a pošle do A2) · „nikdy se ničeho nedotkneš“ (dotek je odpor dvou elektronových oblaků) · „prázdno je nic“ (vyplňují ho elektrony).

**Výslovnost pro hlas (vrstva mluvené znění, před namluvením ověřit):** Geiger → „Gajgr“, Rutherford → „Radrford“, J. J. Thomson → „Džej Džej Tomson“, Marsden a Pauli beze změny.

## Dlaň na skle (0:00–0:42)
**K čemu scéna je:** Otevřít otázku na tom, co má posluchač v ruce doslova: na vlastní dlani přitisknuté ke sklu. Tip před měřením.  
**Funkce:** F-ATO-06, F-SLU-06

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 0:00 | Je zimní večer. Nad jihovýchodem svítí Jupiter. | Stejné okno jako v P02 a P14, polovina února: skutečné zasněžené údolí, na sníh svítí Měsíc mimo záběr. Pohled se zvedne od stromů k Jupiteru. | `chvile:50.52,15.22,zapad,slunce=-43.3,od=2027-02-15` `jupiter:1` |
| 0:04 | Je odsud asi šest set padesát milionů kilometrů. | Pod jménem Jupiteru se rozsvítí vzdálenost. | `jupiter:dal` |
| 0:09 | Polož dlaň na sklo okna. | Ilustrace: průsvitná dlaň přitisknutá zevnitř na sklo, za ní krajina a Jupiter. Nápis „ilustrace“. | `dlan:1` |
| 0:12 | Sklo je studené a pevné. Tvoje ruka je taky pevná. |  |  |
| 0:17 | Mám otázku. |  |  |
| 0:19 | Kolik prázdna je v tvé ruce? |  |  |
| 0:23 | Tipni si. Nic? Polovina? Devět desetin? Nebo skoro všechno? *(čeká na posluchače)* | Tip se čtyřmi tlačítky: nic · polovina · devět desetin · skoro všechno. Po volbě zůstane malý štítek „tvůj tip“. | `tip:prazdno` |
| 0:38 | Odpověď ti řeknu, až ji změříme. |  |  |

**Zdroje:** [JPL Horizons: z Českého ráje (50,52° s. š., 15,22° v. d.) 15. 2. 2027 ve 21:00 UT je Jupiter 48° nad jihovýchodem (azimut 137°), jasnost −2,6, vzdálenost 4,365 AU (653 milionů km); Slunce −43°](https://ssd.jpl.nasa.gov/horizons/)

## Dolů po řádech (0:42–1:32)
**K čemu scéna je:** Zavést měřítko 10ⁿ (F-SER-03) a po řádech dojít od dlaně k atomu. Atom ukázat jako mlhavý oblak, ne jako dráhy.  
**Funkce:** F-SER-03, F-ATO-01

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 0:42 | U okraje obrazu se rozsvítí měřítko. Každý dílek je desetkrát menší než ten nad ním. | Svislý pás u pravého okraje od 10⁻¹⁸ m dole po 10²⁷ m nahoře, ukazatel na 10⁻¹ m s malou dlaní. | `meritko:1` |
| 0:49 | Tvoje dlaň měří kolem deseti centimetrů. |  | `meritko:dlan` |
| 0:53 | O čtyři řády níž jsou buňky tvé kůže. Každá měří asi setinu milimetru. | Ukazatel sjede o čtyři dílky; obraz se přiblíží do kůže (řez kůží z P15). | `meritko:bunka` |
| 0:59 | O další čtyři řády níž jsou molekuly. Šroubovice DNA je široká asi dvě miliontiny milimetru. | Ilustrace: kousek dvojšroubovice a molekuly vody kolem, s měřítkem. | `meritko:molekula` |
| 1:07 | A ještě o řád níž jsou atomy. |  | `meritko:atom` `atom:1` |
| 1:10 | Atom vodíku měří asi desetinu miliardtiny metru. |  |  |
| 1:15 | Vypadá jako mlhavá kulička. To mlhavé je elektronový obal. | Měkký modravý oblak bez ostrého okraje; žádné dráhy ani tečky na kružnicích. | `atom:obal` |
| 1:20 | V tvé ruce je atomů víc, než je hvězd v celém vesmíru. |  |  |
| 1:25 | Ale co je uvnitř atomu? Ještě v roce devatenáct set devět to nikdo nevěděl. |  |  |

**Zdroje:** [Watson a Crick (1953), Nature 171, 737: dvojšroubovice DNA o průměru asi 20 Å (2 nm)](https://doi.org/10.1038/171737a0) · [CODATA 2018 (Tiesinga a kol., Rev. Mod. Phys. 93, 025010, 2021): Bohrův poloměr 52,9 pm, poloměr protonu 0,8409 fm, poměr hmotností částice alfa a elektronu 7 294,3, protonu a elektronu 1 836,15](https://physics.nist.gov/cuu/Constants/) · [Freitas (1999), Nanomedicine I, kap. 3.1: lidské tělo (70 kg) má asi 7·10²⁷ atomů](https://www.nanomedicine.com/NMI/3.1.htm) · [ESA: How many stars are there in the Universe? – asi 10²² až 10²⁴ hvězd](https://www.esa.int/Science_Exploration/Space_Science/Herschel/How_many_stars_are_there_in_the_Universe)

## Zlatá fólie (1:32–3:43)
**K čemu scéna je:** Detektivka: tehdejší představa atomu, pokus Geigera a Marsdena, posluchač si vystřelí sám, pak dvacet tisíc zrychleně a jedna částice se vrátí. Rutherfordův výrok doslova, pak jeho vysvětlení: jádro.  
**Funkce:** F-ATO-02, F-ATO-01

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 1:32 | Manchester, rok devatenáct set devět. Laboratoř Ernesta Rutherforda. | Ilustrace: tmavá laboratoř, olověný zdroj, zlatá fólie, kruhové stínítko s mikroskopem. Nápis „ilustrace“. | `folie:1` `meritko:0` |
| 1:38 | Tehdy se většinou myslelo, že atom je kladně nabitá hmota a v ní jsou rozptýlené elektrony. Tak to navrhl J. J. Thomson. | Vedle aparatury malý obrázek Thomsonova atomu: kladná koule a v ní elektrony. | `folie:thomson` |
| 1:48 | Hans Geiger a student Ernest Marsden střílejí na zlatou fólii drobné částice alfa. | Ze zdroje letí tenké stopy k fólii. | `folie:strelba` |
| 1:55 | Marsdenovi bylo tehdy dvacet let. Po Geigerovi je dnes pojmenovaný Geigerův počítač. |  |  |
| 2:02 | Částice alfa vyletují z radioaktivní látky. Dnes víme, že jsou to jádra helia. |  |  |
| 2:09 | Fólie je asi dvěstěkrát tenčí než list papíru. |  |  |
| 2:13 | Ve tmě se dívají mikroskopem na stínítko. Každá částice, která na něj dopadne, v něm blikne. | Za fólií na stínítku probleskují drobné zelené záblesky. |  |
| 2:21 | Rutherford chtěl vědět, jestli se některá částice neodchýlí o velký úhel. Sám tomu nevěřil. |  |  |
| 2:29 | Zkus si vystřelit. Klepni na zdroj. *(čeká na posluchače)* | Posluchač klepe; každé klepnutí vystřelí dávku. Skoro všechny stopy projdou rovně a bliknou za fólií. Bez klepnutí to po chvíli udělá aplikace. | `folie:hra` |
| 2:45 | Skoro všechny částice proletí rovně, jako by tam fólie ani nebyla. |  |  |
| 2:51 | Částice alfa je přes sedm tisíckrát těžší než elektron. Elektrony ji skoro neodchýlí. |  |  |
| 2:58 | Teď jich vystřelíme dvacet tisíc. | Počítadlo vyběhne na 20 000 (nápis „zrychleně“); jeden záblesk se objeví na stínítku stranou a jeden skoro u zdroje. | `folie:pocitadlo` |
| 3:01 | Asi jedna z dvaceti tisíc se ale prudce stočí stranou, nebo se dokonce vrátí zpátky. |  |  |
| 3:09 | Rutherford na to vzpomínal ještě po víc než pětadvaceti letech. |  |  |
| 3:14 | „Bylo to skoro tak neuvěřitelné, jako kdybyste vystřelili patnáctipalcový granát na hedvábný papír a on se vrátil a zasáhl vás.“ | Titulek s citátem a pod ním „E. Rutherford, přednáška 1936“. | `folie:citat` |
| 3:25 | V roce devatenáct set jedenáct to vysvětlil. |  | `atom:jadro` |
| 3:30 | Skoro všechna hmota atomu je v nepatrném jádře uprostřed. Kolem je prázdno, kterým částice proletí. | Atom: oblak a uprostřed sotva viditelná tečka jádra; stopy částic alfa jím procházejí, jedna blízko jádra se ohne. |  |
| 3:38 | Odrazí se jen ta, která letí skoro přímo proti jádru. |  |  |

**Zdroje:** [J. J. Thomson (1904), Philosophical Magazine 7, 237: atom jako kladně nabitá koule s rozptýlenými elektrony](https://doi.org/10.1080/14786440409463107) · [Geiger a Marsden (1909), Proc. R. Soc. A 82, 495: částice alfa se od kovové fólie odrážejí i zpátky (platina asi 1 z 8 000)](https://doi.org/10.1098/rspa.1909.0054) · [Rutherford (1911), Philosophical Magazine 21, 669: ve zlaté fólii tlusté asi 0,00004 cm se asi 1 částice alfa z 20 000 stočí v průměru o 90°; hmota atomu v malém jádře](https://doi.org/10.1080/14786440508637080) · Rutherford: The Development of the Theory of Atomic Structure (přednáška 1936), in Needham a Pagel (eds.), Background to Modern Science, Cambridge 1938, s. 68–69: výrok o granátu a hedvábném papíru · [Te Ara – Dictionary of New Zealand Biography: Ernest Marsden, narozen 19. 2. 1889; v roce 1909, v posledním roce studia, pracoval s Geigerem](https://teara.govt.nz/en/biographies/4m41/marsden-ernest) · [U.S. NRC, slovník: Geiger-Mueller counter – pojmenovaný po Hansi Geigerovi a W. Muellerovi](https://www.nrc.gov/reading-rm/basic-ref/glossary/geiger-mueller-counter) · [CODATA 2018 (Tiesinga a kol., Rev. Mod. Phys. 93, 025010, 2021): Bohrův poloměr 52,9 pm, poloměr protonu 0,8409 fm, poměr hmotností částice alfa a elektronu 7 294,3, protonu a elektronu 1 836,15](https://physics.nist.gov/cuu/Constants/)

## Kulička na Václaváku (3:43–4:32)
**K čemu scéna je:** Velikost jádra proti atomu na místě, které posluchač zná: atom vodíku jako Václavské náměstí, jádro jako kulička.  
**Funkce:** F-ATO-03, F-ATO-01

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 3:43 | Jak malé to jádro je? |  |  |
| 3:45 | Představ si, že atom vodíku je velký jako Václavské náměstí. Od Můstku až k muzeu, sedm set padesát metrů. | Ilustrace: plánek náměstí shora (muzeum nahoře, Můstek dole); přes celé náměstí řídký modravý oblak. | `namesti:1` |
| 3:54 | Jádro by byla kulička asi centimetrová. Ležela by někde uprostřed, mezi dlažebními kostkami. | Kruhová lupa se přiblíží doprostřed náměstí: dlažba a na ní červenooranžová kulička velká jako hrášek. | `namesti:kulicka` |
| 4:03 | Zkus ji najít. | Plánek jde posouvat a přibližovat; kulička je vidět až z blízka. Bez zásahu příběh po chvíli pokračuje. | `namesti:hledej` |
| 4:04 | Celý zbytek náměstí vyplňuje jediný elektron. Není to kulička na dráze, ale řídký oblak. |  | `namesti:mrak` |
| 4:13 | Ten oblak by přesahoval i domy kolem náměstí, vysoko nad střechy. Atom je koule, ne placka. |  | `namesti:bok` |
| 4:21 | Atom zlata, který Rutherford ostřeloval, má jádro větší. Kdyby byl velký jako náměstí, jeho jádro by bylo asi jako pingpongový míček. | Vedle kuličky vodíku se ukáže větší kulička jádra zlata. | `namesti:zlato` |

**Zdroje:** [Pražská informační služba (prague.eu): Václavské náměstí je dlouhé 750 m a široké 63 m nahoře a 48 m dole](https://www.prague.eu/cs/objekt/mista/129/vaclavske-namesti) · [CODATA 2018 (Tiesinga a kol., Rev. Mod. Phys. 93, 025010, 2021): Bohrův poloměr 52,9 pm, poloměr protonu 0,8409 fm, poměr hmotností částice alfa a elektronu 7 294,3, protonu a elektronu 1 836,15](https://physics.nist.gov/cuu/Constants/) · [HyperPhysics (R. Nave, Georgia State University), Multiple Scattering: zlato má jádro o poloměru asi 7 fm a atom asi 0,13 nm](https://hyperphysics.gsu.edu/hbase/Nuclear/mulscat.html)

## Kolik je prázdna (4:32–5:06)
**K čemu scéna je:** Odpověď na tip s čísly: prázdno, zrnko z jader, hmota v jádrech.  
**Funkce:** F-SLU-06, F-SER-03

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 4:32 | Tak kolik prázdna je v tvé ruce? |  | `dlan:1` `meritko:dlan` |
| 4:35 | Skoro všechno. | Rozsvítí se „skoro všechno“; tip posluchače zůstane orámovaný. | `tip:prazdno_odpoved` `dlan:hvezdy` |
| 4:37 | Jádra zabírají asi pět biliardtin objemu tvé ruky. Všechno ostatní je prázdno. |  |  |
| 4:45 | Kdyby se všechna jádra tvé ruky přitiskla k sobě, vzniklo by z nich zrnko velké asi jako jedna bakterie. | Ukazatel sjede na mikrometry; vedle dlaně maličké zrnko a pro srovnání bakterie. | `meritko:zrnko` |
| 4:53 | A to zrnko by vážilo skoro stejně jako celá ruka. |  |  |
| 4:58 | V jádrech je totiž skoro všechna hmota. Proton je skoro dva tisíckrát těžší než elektron. |  |  |

**Zdroje:** [OpenStax University Physics 3, kap. 10.1 Properties of Nuclei: poloměr jádra r = 1,2 fm · A^(1/3), hustota jader asi 2,3·10¹⁷ kg/m³](https://openstax.org/books/university-physics-volume-3/pages/10-1-properties-of-nuclei) · Winter (2009), Biomechanics and Motor Control of Human Movement, 4. vyd., tab. 4.1 podle Dempstera (1955): ruka váží asi 0,6 % hmotnosti těla · [CODATA 2018 (Tiesinga a kol., Rev. Mod. Phys. 93, 025010, 2021): Bohrův poloměr 52,9 pm, poloměr protonu 0,8409 fm, poměr hmotností částice alfa a elektronu 7 294,3, protonu a elektronu 1 836,15](https://physics.nist.gov/cuu/Constants/)

## Kostka cukru (5:06–5:35)
**K čemu scéna je:** Vyvrcholení: celé lidstvo bez prázdna v kostce cukru. Háček na neutronové hvězdy.  
**Funkce:** F-ATO-04

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 5:06 | A teď všichni lidé na Zemi. | Tmavá Země a na ní světélka: lidé podle velikosti měst. | `tip:0` `meritko:0` `cukr:lide` |
| 5:09 | Je jich víc než osm miliard a dohromady váží asi pět set miliard kilogramů. |  |  |
| 5:15 | Kdyby z jejich atomů zmizelo všechno prázdno, celé lidstvo by se vešlo do kostky cukru. | Ilustrace: jedna kostka cukru na stole, štítek „celé lidstvo bez prázdna“. | `cukr:1` |
| 5:23 | Zvednout by ji nešlo. Vážila by jako celé lidstvo. | Deska pod kostkou popraská. | `cukr:vaha` |
| 5:29 | Taková hmota ve vesmíru opravdu je. Najdeš ji v neutronových hvězdách. |  | `cukr:neutron` |

**Zdroje:** [Walpole a kol. (2012), BMC Public Health 12, 439: dospělí lidé vážili v roce 2005 dohromady asi 287 milionů tun, průměr 62 kg](https://doi.org/10.1186/1471-2458-12-439) · [OSN: World Population Prospects 2024 (lidí je přes 8 miliard, osmá miliarda 15. 11. 2022)](https://population.un.org/wpp/) · [OpenStax University Physics 3, kap. 10.1 Properties of Nuclei: poloměr jádra r = 1,2 fm · A^(1/3), hustota jader asi 2,3·10¹⁷ kg/m³](https://openstax.org/books/university-physics-volume-3/pages/10-1-properties-of-nuclei) · [NASA Science: Neutron Stars Are Weird – kostka cukru hmoty neutronové hvězdy by vážila asi bilion kilogramů](https://science.nasa.gov/universe/stories/quick-reads/neutron-stars-are-weird/)

## Prázdno tě drží (5:35–6:23)
**K čemu scéna je:** Zvrat a pointa: proč ruka neprojde sklem. Odpor elektronových oblaků a Pauliho princip; „prázdno tě drží“.  
**Funkce:** F-ATO-05, F-ATO-06

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 5:35 | Proč tedy ruka neprojde sklem, když je skoro celá prázdná? |  | `dlan:1` |
| 5:41 | Protože to prázdno není nic. Vyplňují ho elektrony. |  |  |
| 5:46 | Přitlač dlaň ke sklu. | Ilustrace zblízka: kůže dlaně a povrch skla, každý s vlastním oblakem elektronů. Tahem jde dlaň přitlačit. | `dotek:1` |
| 5:48 | Oblaka elektronů tvé ruky a skla se k sobě přiblíží. A začnou se odpuzovat. | Oblaka se na styku zhustí a odtlačí; mezi nimi zůstane tenká mezera. | `dotek:odpor` |
| 5:55 | Elektrony mají navíc zvláštní vlastnost. Dva se nikdy nevejdou do stejného stavu. |  |  |
| 6:02 | Říká se tomu Pauliho princip. Proto má hmota objem a dá se na ni sáhnout. |  |  |
| 6:09 | To, co cítíš jako dotek, je odpor dvou oblaků elektronů. |  |  |
| 6:14 | Tvoje ruka je skoro celá z prázdna. |  | `dlan:1` |
| 6:18 | A právě to prázdno tě drží. *(ticho)* | Dlaň na skle, za ní Jupiter. Ticho. |  |

**Zdroje:** [W. Pauli (1925), Zeitschrift für Physik 31, 765: dva elektrony nemohou být ve stejném stavu (vylučovací princip)](https://doi.org/10.1007/BF02980631) · [Dyson a Lenard (1967), J. Math. Phys. 8, 423: hmota je stabilní a má objem díky Pauliho principu (stabilita hmoty); kratší důkaz Lieb a Thirring (1975), Phys. Rev. Lett. 35, 687](https://doi.org/10.1063/1.1705209)

## Nahoru a háček (6:23–7:23)
**K čemu scéna je:** Měřítko nahoru: od dlaně za dráhu Neptunu je stejně řádů jako dolů k jádru. Sluneční soustava ve skutečném měřítku je taky skoro prázdná, atom je prázdnější. Háček na A2: elektron neobíhá jako planeta.  
**Funkce:** F-SER-03

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 6:23 | Podívej se zase z okna. |  | `jupiter:1` |
| 6:26 | Od tvé dlaně k jádru atomu je to na měřítku čtrnáct řádů dolů. |  | `meritko:dolu14` |
| 6:31 | Stejně daleko nahoru je to až za dráhu Neptunu. | Ukazatel vyjede o čtrnáct dílků nahoru, přes dům, Zemi a Slunce až k 10¹³ m. | `meritko:nahoru` |
| 6:36 | Takhle vypadá Sluneční soustava ve skutečném měřítku. | Aplikace: Sluneční soustava shora až za dráhu Neptunu, dráhy planet tenkými čarami. Slunce je jen tečka. | `skok:sun,r=13000,pitch=-88` `drahy:3` `jupiter:bod` |
| 6:42 | Planety jsou tak malé, že by nebyly vidět. Skoro všechno je i tady prázdno. |  |  |
| 6:49 | I Jupiter z tvého okna je odsud jen bod. |  |  |
| 6:53 | Slunce je proti dráze Neptunu asi šest a půl tisíckrát menší. |  | `jupiter:slunce` |
| 6:58 | Jádro vodíku je proti atomu asi šedesát tři tisíckrát menší. |  | `jupiter:jadro` |
| 7:04 | Atom je tedy prázdnější než Sluneční soustava. |  |  |
| 7:09 | Jenže elektron v atomu neobíhá jako planeta kolem Slunce. |  |  |
| 7:14 | Kde tedy je? *(ticho)* | Dráhy planet zhasnou a na jejich místě vyroste elektronový oblak: tečky blikají pokaždé jinde. | `jupiter:oblak` `meritko:0` |
| 7:18 | To je příběh dílu Elektron není kulička. *(ticho)* | Závěrečná karta dílu; Průvodce nabídne A2. |  |

**Zdroje:** [NASA NSSDC: Planetary Fact Sheet (průměry, dny, roky, sklon os, teploty)](https://nssdc.gsfc.nasa.gov/planetary/factsheet/) · [NASA NSSDC: Sun Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html) · [CODATA 2018 (Tiesinga a kol., Rev. Mod. Phys. 93, 025010, 2021): Bohrův poloměr 52,9 pm, poloměr protonu 0,8409 fm, poměr hmotností částice alfa a elektronu 7 294,3, protonu a elektronu 1 836,15](https://physics.nist.gov/cuu/Constants/)

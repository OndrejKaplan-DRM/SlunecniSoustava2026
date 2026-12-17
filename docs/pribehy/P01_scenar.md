<!-- GENEROVÁNO: npm run scenar. Text se mění v src/data/pribehy/, ne tady. -->
# P01 – Oheň, který nespěchá
*Do středu Slunce a zpátky na tvoji tvář*

**Otázka dílu:** Kolik let je světlu, které ti právě dopadlo na tvář?  
**Délka:** 7:48 (odhad z naměřené rychlosti hlasu, včetně tipování a hry) · **repliky:** 68 · **znaků k namluvení:** 4425
(asi 2434 kreditů)

## Okno (0:00–0:49)
**K čemu scéna je:** Otevřít otázku a dát posluchači do ruky tip a sklenici.  
**Funkce:** F-SLU-01, F-SLU-06

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 0:00 | Dobré ráno. Slunce se právě přehouplo přes obzor a svítí ti rovnou do okna. | Jarní ráno v Českém ráji, Slunce tři stupně nad obzorem, louka a stromy v protisvětle. | `pristat:earth,50.52,15.22,hned,slunce=3.2,od=2027-05-12,az=68,el=4,fov=62` `hodiny:0,skryt` |
| 0:07 | Teď. Na tvář ti dopadlo zrnko světla. | Od Slunce přiletí zlatá jiskra a rozplyne se. Vlevo nahoře se rozsvítí hodiny: právě teď. | `hodiny:0` `zrnko:dopad` |
| 0:10 | Je docela obyčejné. Za jedinou vteřinu jich na tebe dopadnou miliardy miliard. |  |  |
| 0:17 | Ale kdyby umělo mluvit, mělo by co vyprávět. Zeptáme se ho na to, na co se lidé ptají dětí: kolik je ti let? |  |  |
| 0:26 | Zkus to odhadnout. *(čeká na posluchače)* | Čtyři možnosti: osm minut, rok, tisíc let, víc než sto tisíc let. | `tip:stari` |
| 0:37 | Svůj tip si nech. Porovnáme ho, až se vrátíme. |  |  |
| 0:42 | A vezmi si s sebou sklenici. Obyčejnou litrovou, od okurek. Bude se hodit. | Sklenice přiletí a zmenší se do rohu vedle hodin. | `sklenice:vezmi` |

**Zdroje:** [NASA NSSDC: Sun Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html)

## Proti proudu (0:49–1:31)
**K čemu scéna je:** Vrátit se po paprsku k Slunci a zbořit první, příliš snadnou odpověď.  
**Funkce:** F-SLU-01

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 0:49 | Pustíme čas pozpátku. Zrnko se odlepí od tvé tváře a letí tam, odkud přišlo. | Vzlet z louky, Země se zmenší, kamera letí pozpátku po paprsku. Hodiny couvají. | `zpet:start` |
| 0:55 | Za vteřinu a půl je dál než Měsíc. |  | `zpet:1.5` |
| 0:58 | Za dvě minuty mine dráhu Venuše. Za pět dráhu Merkuru. | Dráhy Venuše a Merkuru proletí kolem jako obruče. | `zpet:300` |
| 1:03 | A po osmi minutách je u Slunce. | Slunce vyplní obraz, kamera klesne těsně nad povrch. | `zpet:slunce` |
| 1:06 | Podívej se, jak je tu živo. Každé tohle světlé zrno je vrcholek sloupu vroucího plynu, velký asi jako Francie. Za dvacet minut se rozplyne a na jeho místě je jiné. | Granulace zblízka, zrna se rodí a zanikají. | `let:sun,r=0.03,naklon=62` |
| 1:20 | Osm minut. Takže známe odpověď a můžeme domů? |  |  |
| 1:25 | Nemůžeme. Tady se naše zrnko nenarodilo. Tady jenom vyšlo ze dveří. |  |  |

**Zdroje:** [NASA NSSDC: Sun Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html) · [NASA Marshall: Photospheric Features (granule asi 1 000 km, trvají asi 20 minut)](https://solarscience.msfc.nasa.gov/feature1.shtml)

## Zvon (1:31–2:21)
**K čemu scéna je:** Vysvětlit, jak víme, co je uvnitř, a otevřít Slunce.  
**Funkce:** F-SLU-02, F-SLU-03

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 1:31 | Musíme dovnitř. Jenže do Slunce ještě nikdy nikdo neviděl. Jak tedy víme, co v něm je? |  | `let:sun,r=1.9` |
| 1:39 | Poslouchej. *(ticho)* | Povrch se vlní v modrých a červených skvrnách (blíž, dál), celé Slunce se jemně chvěje. Hluboký tón. | `zvon:1` |
| 1:45 | Tohle je Slunce. Chvěje se jako zvon, jenže tak pomalu, že jsme jeho tóny museli stotisíckrát zrychlit, aby se daly slyšet. |  |  |
| 1:55 | A ze zvuku zvonu poznáš, jak je silný a jestli není někde dutý. Přesně tak vědci prohlédli Slunce až do středu, a ani se ho nedotkli. |  |  |
| 2:06 | Takže si ho teď můžeme rozkrojit. *(ticho)* | Světelný nůž projede Sluncem, výseč se rozevře a zevnitř se vyvalí světlo. | `zvon:0` `rez:1` |
| 2:12 | Nahoře vrstva, která se vaří. Pod ní tlustá vrstva, která stojí. A uprostřed jádro. Tam míříme. | Tři vrstvy se postupně zvýrazní a popíšou. | `vrstvy:1` |

**Zdroje:** [Stanford SOLAR Center: The Singing Sun (chvění Slunce ze sondy SOHO převedené na zvuk)](https://solar-center.stanford.edu/singing/index.html) · [Broomhall a kol. (2009), MNRAS 396, L100: kmitočty Slunce z 23 let měření sítě BiSON (z nich je složený zvuk v aplikaci)](https://arxiv.org/abs/0903.5219) · [Model S: Christensen-Dalsgaard a kol. (1996), Science 272, 1286 (teplota, hustota, tlak, složení a výkon v každé hloubce Slunce)](https://users-phys.au.dk/~jcd/solar_models/) · [NASA Marshall: The Solar Interior (konvektivní zóna hluboká asi 200 000 km, 2 miliony stupňů na jejím dně)](https://solarscience.msfc.nasa.gov/interior.shtml)

## Dolů (2:21–3:34)
**K čemu scéna je:** Projít vařící vrstvou do ticha a na vlastní kůži zjistit, proč světlo nemůže ven.  
**Funkce:** F-SLU-04, F-SLU-05, F-SLU-08

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 2:21 | Než se ponoříme: tady nahoře je pět a půl tisíce stupňů. Nic pevného tu nevydrží. | Na chvíli se vrátí celé rozhraní aplikace. | `rez:0` `rozhrani:1` `let:sun,r=0.03,naklon=62` |
| 2:28 | Ani tlačítka. *(ticho)* | Tlačítka, lišty a karta se rozžhaví a odpaří. Zůstanou jen hodiny, hloubkoměr a sklenice. | `rozhrani:vypar` |
| 2:32 | Klesáme. Sloupy žhavého plynu stoupají kolem nás, nahoře zchladnou a padají zpátky. Je to jako hrnec polévky. Jenom je hluboký dvě stě tisíc kilometrů. | Průlet zrnem dovnitř. Sloupy světlého plynu nahoru, tmavého dolů. Teploměr letí vzhůru. | `ponor:0.975,za=11000` |
| 2:45 | Sto tisíc stupňů. Milion. Dva miliony. |  | `ponor:0.73,za=3600` |
| 2:49 | A najednou klid. *(ticho)* | Pohyb ustane, zvuk zmizí. Nad hlavou zůstane strop z vařícího plynu. | `ponor:0.69,za=2400` |
| 2:53 | Tady se nic nevaří. Plyn stojí a teplo tudy nese už jenom světlo. A to světlo tady bloudí. | Zlatá nit: skutečná náhodná procházka, která se zamotává sama do sebe. | `ponor:0.5,za=9000` `nit:1` |
| 3:01 | Zkus naše zrnko vyvést ven. Klikni, kam má letět. *(čeká na posluchače)* | Posluchač kliká, zrnko vždy kousek poslechne a pak odskočí jinam. Počítadlo skoků a posunu v milimetrech. | `nit:hra` |
| 3:20 | Nejde to, viď? Uletí sotva milimetr, do něčeho narazí a odskočí, kam se mu zachce. |  | `nit:rychle` |
| 3:27 | Tisíc skoků. Milion. Miliarda. A pořád je skoro tam, kde začalo. |  |  |

**Zdroje:** [Model S: Christensen-Dalsgaard a kol. (1996), Science 272, 1286 (teplota, hustota, tlak, složení a výkon v každé hloubce Slunce)](https://users-phys.au.dk/~jcd/solar_models/) · [NASA Marshall: The Solar Interior (konvektivní zóna hluboká asi 200 000 km, 2 miliony stupňů na jejím dně)](https://solarscience.msfc.nasa.gov/interior.shtml) · [Mitalas a Sills (1992), Astrophysical Journal 401, 759: světlo se ze středu Slunce prodírá asi 170 000 let, průměrný skok 0,9 mm](https://ui.adsabs.harvard.edu/abs/1992ApJ...401..759M/abstract)

## Sklenice (3:34–4:57)
**K čemu scéna je:** Tři měření. Dvě očekávaná, třetí převrátí všechno, co si posluchač o Slunci myslel.  
**Funkce:** F-SLU-04, F-SLU-07, F-SLU-06

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 3:34 | Necháme ho bloudit a propadneme se až na dno. | Světla přibývá, až přezáří obraz. Písmo se převrátí z bílé na tmavou. | `nit:0` `ponor:0,za=6500` |
| 3:38 | Střed Slunce. Není tu tma a není tu ani stín. Světlo svítí ze všech stran stejně, takže by tu žádné oko nic nerozeznalo. |  |  |
| 3:49 | Kde máš sklenici? | Sklenice od okurek vypluje z rohu doprostřed prázdného světla a dosedne na kuchyňskou váhu. | `sklenice:vytahni` |
| 3:51 | Výborně. Jeden litr středu Slunce, prosím. *(ticho)* | Sklenice se naplní zářícím plynem, víčko zaklapne. | `sklenice:napln` |
| 3:57 | Teploměr. Skoro šestnáct milionů stupňů. To se dalo čekat. |  | `sklenice:teplota` |
| 4:02 | Váha. Přes sto padesát kilogramů. Je to plyn, a litr ho váží jako dva dospělí lidé. | Ručička váhy se protočí, deska se prohne. | `sklenice:vaha` |
| 4:10 | Kdybychom tu sklenici přinesli domů, její teplo by přivedlo k varu čtyřicet olympijských bazénů. |  |  |
| 4:18 | A teď to nejdůležitější. Kolik nového tepla v ní každou vteřinu vzniká? Kolik má střed Slunce wattů na litr? Zkus to odhadnout. *(čeká na posluchače)* | Posuvník od setiny wattu po bilion, s obrázky: dioda, žárovka, konvice, lokomotiva, elektrárna. | `tip:watt` |
| 4:41 | Rychlovarná konvice? Ne. Žárovka? Taky ne. | Ručička začne na tvém tipu a padá. A padá. | `sklenice:watt` |
| 4:46 | Čtvrt wattu. *(ticho)* |  |  |
| 4:49 | Přístroj není rozbitý. Litr tebe hřeje asi pětkrát víc než litr středu Slunce. | Vedle sklenice druhá sklenice s obrysem člověka a údajem 1,3 wattu. | `sklenice:srovnani` |

**Zdroje:** [Model S: Christensen-Dalsgaard a kol. (1996), Science 272, 1286 (teplota, hustota, tlak, složení a výkon v každé hloubce Slunce)](https://users-phys.au.dk/~jcd/solar_models/) · [NASA NSSDC: Sun Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html) · [OpenStax College Physics 2e, kap. 7.8: výkon lidského těla (spánek 83 W, klid vsedě 120 W)](https://openstax.org/books/college-physics-2e/pages/7-8-work-energy-and-power-in-humans)

## Mikroskop (4:57–5:57)
**K čemu scéna je:** Najít důvod: trpělivost protonů. Zrnko světla se narodí před očima.  
**Funkce:** F-SLU-09

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 4:57 | Jak je to možné? Podíváme se do sklenice zblízka. | Skrz sklo do tmy. Protony jako jiskřící kuličky, letí a uhýbají si. | `sklenice:0` `mikro:1` |
| 5:02 | To jsou protony, jádra vodíku. Létají stovky kilometrů za vteřinu a pořád se málem srazí. |  |  |
| 5:10 | Jenže se odpuzují. Přiletí k sobě, a na poslední chvíli uhnou. | Dvojice zblízka: přiblížení, zaváhání, odskok. Třikrát, pokaždé jinak. | `mikro:dvojice` |
| 5:15 | Aby se dva spojily, musí se potkat tak přesně a s takovým štěstím, že na to průměrný proton čeká miliardy let. |  |  |
| 5:24 | Miliardy let. Tak počkáme. *(ticho)* | Ticho. Počítadlo let se roztočí. Nic se neděje. Nic se neděje. | `mikro:cekej` |
| 5:31 | Teď. *(ticho)* | Záblesk. Jeden jediný, přes celý obraz. | `mikro:fuze` |
| 5:34 | Dva protony se spojily. Za vteřinu se přidal třetí, kousek hmoty zmizel a místo něj vyletělo světlo. |  |  |
| 5:43 | Tady se narodilo. Naše zrnko. |  | `mikro:zrnko` |
| 5:47 | A to je celé tajemství. Slunce nehřeje proto, že by hořelo divoce. Hřeje proto, že je obrovské. A že nespěchá. |  |  |

**Zdroje:** [Model S: Christensen-Dalsgaard a kol. (1996), Science 272, 1286 (teplota, hustota, tlak, složení a výkon v každé hloubce Slunce)](https://users-phys.au.dk/~jcd/solar_models/) · [Adelberger a kol. (2011), Reviews of Modern Physics 83, 195: Solar fusion cross sections II (deuteron v jádru Slunce vydrží asi vteřinu)](https://arxiv.org/abs/1004.2318)

## Cesta ven (5:57–6:51)
**K čemu scéna je:** Projít 170 000 let spolu se světlem. Dějiny lidí jako stínohra na stěně z ohně.  
**Funkce:** F-SLU-10, F-SLU-01, F-SLU-04

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 5:57 | Pustíme čas zase dopředu. Zrnko vyráží. | Hodiny: před 170 000 lety. Zrnko se vydá na náhodnou pouť, kamera s ním. | `mikro:0` `hodiny:-170000r` `cesta:0.1` |
| 6:01 | Na Zemi je doba ledová. Evropou chodí neandertálci. | Na zářící stěně stíny: muž s kopím, za ním mamut. | `stin:neandertalec` `hodiny:-160000r,za=4000` |
| 6:05 | Krok sem, krok tam. Cestou se zrnko rozdrobí na miliony slabších, ale štafeta se nepřeruší. |  | `stin:0` `cesta:0.3` |
| 6:13 | Led ustoupí a zase se vrátí. Do Evropy dojdou lidé, jako jsme my. |  | `stin:lide` `hodiny:-45000r,za=5000` |
| 6:19 | V Dolních Věstonicích někdo vezme do ruky hlínu a uhněte z ní ženu. |  | `stin:venuse` `hodiny:-29000r,za=2500` `cesta:0.5` |
| 6:25 | V Egyptě vyrostou pyramidy. Zrnko pořád bloudí. |  | `stin:pyramidy` `hodiny:-4500r,za=2500` |
| 6:29 | Galileo namíří na Slunce dalekohled. Netuší, že pod tím, co vidí, už stoupá světlo pro tebe. |  | `stin:galileo` `hodiny:-400r,za=2500` `cesta:0.68` |
| 6:37 | Narodíš se ty. |  | `stin:dite` `hodiny:-20r,za=1500` |
| 6:40 | A pak zrnko popadne vařící plyn a asi za měsíc ho vynese nahoru. | Zase bouře konvektivní zóny, tentokrát vzhůru. | `stin:0` `cesta:0.99,za=6000` `hodiny:-20d,za=4000` |
| 6:45 | Dveře. | Průlet povrchem, bílý záblesk a najednou černé nebe s hvězdami. | `cesta:ven` |
| 6:48 | Už jen osm minut volným prostorem. | Let k Zemi, hodiny odpočítávají minuty a vteřiny. | `zpet:domu` |

**Zdroje:** [Mitalas a Sills (1992), Astrophysical Journal 401, 759: světlo se ze středu Slunce prodírá asi 170 000 let, průměrný skok 0,9 mm](https://ui.adsabs.harvard.edu/abs/1992ApJ...401..759M/abstract) · [Stix (2003), Solar Physics 212, 3 – pro znalce: počítá-li se místo světla teplo celého Slunce, vymění se až za asi 30 milionů let](https://doi.org/10.1023/A:1022952621810) · [Smithsonian Human Origins: Homo neanderthalensis (Evropa, před 400 000 až 40 000 lety)](https://humanorigins.si.edu/evidence/human-fossils/species/homo-neanderthalensis) · [Lisiecki a Raymo (2005), Paleoceanography 20, PA1003: střídání dob ledových z usazenin na dně oceánů](https://doi.org/10.1029/2004PA001071) · [Hublin a kol. (2020), Nature 581, 299: lidé našeho druhu v jeskyni Bačo Kiro před asi 45 000 lety](https://www.mpg.de/14778668/the-oldest-upper-paleolithic-homo-sapiens-in-europe) · [Moravské zemské muzeum: Věstonická venuše (pálená hlína, stáří necelých 30 000 let)](https://www.mzm.cz/fileadmin/user_upload/tiskova-zprava/2018/TZ_-_vysledky_zkoumani_VV.pdf) · [Rice University, The Galileo Project: Sunspots (první pozorování dalekohledem koncem roku 1610)](http://galileo.rice.edu/sci/observations/sunspots.html)

## Odpověď (6:51–7:14)
**K čemu scéna je:** Vrátit se k prvnímu obrazu, porovnat tip a dát celku smysl.  
**Funkce:** F-SLU-01, F-SLU-06

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 6:51 | A tady je tvoje okno. | Přesně stejný obraz jako na začátku. Dopadne zrnko. | `pristat:earth,50.52,15.22,hned,slunce=3.2,od=2027-05-12,az=68,el=4,fov=62` `hodiny:0` |
| 6:54 | Zrnku světla, které ti dnes dopadlo na tvář, je sto sedmdesát tisíc let, asi měsíc a osm minut. | Vedle hodin tvůj tip ze začátku. | `zrnko:dopad` `tip:vysledek` |
| 7:02 | Kdyby ten oheň spěchal, vyhořel by dřív, než by se na Zemi stačil někdo narodit. |  | `tip:0` |
| 7:09 | Nespěchal. A tak jsi tady. *(ticho)* |  |  |

**Zdroje:** [Mitalas a Sills (1992), Astrophysical Journal 401, 759: světlo se ze středu Slunce prodírá asi 170 000 let, průměrný skok 0,9 mm](https://ui.adsabs.harvard.edu/abs/1992ApJ...401..759M/abstract) · [Stix (2003), Solar Physics 212, 3 – pro znalce: počítá-li se místo světla teplo celého Slunce, vymění se až za asi 30 milionů let](https://doi.org/10.1023/A:1022952621810) · [NASA NSSDC: Sun Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html)

## Bratr (7:14–7:48)
**K čemu scéna je:** Háček na další díl a předání nástrojů.  
**Funkce:** F-SLU-11

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 7:14 | A ještě něco. Naše zrnko se nenarodilo samo. Vteřinu před ním vyletěl jeho bratr. |  |  |
| 7:21 | Ten nečekal ani okamžik. Prošel celým Sluncem za dvě vteřiny, jako by tam nebylo. |  |  |
| 7:28 | Takových ti teď skrz nehet palce letí šedesát pět miliard. Každou vteřinu. I o půlnoci, kdy je Slunce pod podlahou. |  |  |
| 7:39 | Ale to je jiný příběh. Nůž, sklenici i mikroskop ti nechám. Najdeš je na kartě Slunce. |  |  |

**Zdroje:** [Adelberger a kol. (2011), Reviews of Modern Physics 83, 195: Solar fusion cross sections II (deuteron v jádru Slunce vydrží asi vteřinu)](https://arxiv.org/abs/1004.2318) · [Tok neutrin u Země spočtený z výkonu Slunce: dvě neutrina na každých 26,2 MeV, tedy asi 65 miliard na centimetr čtvereční za sekundu (shoda s měřením: Borexino 2018)](https://www.nature.com/articles/s41586-018-0624-y)

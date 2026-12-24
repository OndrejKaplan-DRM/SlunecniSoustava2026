<!-- GENEROVÁNO: npm run scenar. Text se mění v src/data/pribehy/, ne tady. -->
# P01 – Slunce nespěchá
*Cesta do středu Slunce a zpátky*

**Otázka dílu:** Jak dlouho k tobě putovalo světlo, které ti právě dopadlo na tvář?  
**Délka:** 8:19 (odhad z naměřené rychlosti hlasu, včetně tipování a hry) · **repliky:** 69 · **znaků k namluvení:** 4755
(asi 2090 kreditů při 0,44 na znak, změřeno na P16)

## Ráno u okna (0:00–0:48)
**K čemu scéna je:** Otevřít otázku a dát posluchači do ruky tip a sklenici.  
**Funkce:** F-SLU-01, F-SLU-06

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 0:00 | Dobré ráno. Slunce se právě vyhouplo nad obzor a svítí ti do okna. | Skutečné svítání nad loukou: Slunce v mlze, stromy v protisvětle, mlha se převaluje. | `chvile:50.52,15.22,slunce=3.2,od=2027-05-24` `svit:rano` `hodiny:0,skryt` |
| 0:06 | Teď. Na tvář ti dopadl foton. Jedna jediná částice světla. | Od Slunce přiletí zlatá jiskra a rozplyne se ve vlnách světla. Vlevo nahoře se rozsvítí hodiny: právě teď. | `hodiny:0` `svit:foton` |
| 0:12 | Není ničím výjimečný. Za jednu vteřinu jich na tebe dopadnou miliardy miliard. | Clona se přivře a z mlhy vystoupí proud fotonů, který letí přímo na tebe. | `svit:miliardy` |
| 0:19 | Má ale za sebou cestu, která stojí za vyprávění. Jak dlouho k tobě to světlo putovalo? | Proud pohasne, záběr se pomalu přiblíží ke Slunci. | `svit:cesta` |
| 0:26 | Zkus to odhadnout. *(čeká na posluchače)* | Čtyři možnosti: osm minut, rok, tisíc let, víc než sto tisíc let. | `tip:stari` |
| 0:37 | Svůj tip si pamatuj. Na konci ho porovnáme. |  |  |
| 0:41 | A vezmi si s sebou sklenici. Obyčejnou litrovou, od okurek. Bude se hodit. | Sklenice přiletí a zmenší se do rohu vedle hodin. | `sklenice:vezmi` |

**Zdroje:** [NASA NSSDC: Sun Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html)

## Zpátky ke Slunci (0:48–1:33)
**K čemu scéna je:** Vrátit se po paprsku ke Slunci a zbořit první, příliš snadnou odpověď.  
**Funkce:** F-SLU-01

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 0:48 | Pustíme čas pozpátku. Foton letí od tvé tváře zpátky ke Slunci. | Fotony se rozletí zpátky, okno přezáří do bíla a z bílé vystoupí Země, která se zmenšuje. Hodiny couvají. | `svit:pozpatku` |
| 0:54 | Za vteřinu a půl je dál než Měsíc. |  | `zpet:1.5` |
| 0:57 | Za dvě minuty mine dráhu Venuše. Za pět dráhu Merkuru. | Dráhy Venuše a Merkuru proletí kolem jako obruče. | `zpet:300` |
| 1:02 | A po osmi minutách je u Slunce. | Slunce vyplní obraz, kamera klesne těsně nad povrch. | `zpet:slunce` |
| 1:05 | Podívej se zblízka. Každé světlé zrno je vrchol stoupajícího proudu plynu a je velké asi jako Francie. Za dvacet minut zmizí a nahradí ho jiné. | Granulace zblízka, zrna vznikají a zanikají. | `let:sun,r=0.03,naklon=62` `hodiny:slunce,za=2500` |
| 1:17 | Takže osm minut. Známe odpověď a můžeme domů? |  |  |
| 1:22 | Ještě ne. Tenhle foton opravdu vznikl až tady, na povrchu. Jenže běžel jen poslední úsek dlouhé štafety. Kde vyběhl ten první? |  |  |

**Zdroje:** [NASA NSSDC: Sun Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html) · [NASA Marshall: Photospheric Features (granule asi 1 000 km, trvají asi 20 minut)](https://solarscience.msfc.nasa.gov/feature1.shtml)

## Zvon (1:33–2:25)
**K čemu scéna je:** Vysvětlit, jak víme, co je uvnitř, a otevřít Slunce.  
**Funkce:** F-SLU-02, F-SLU-03

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 1:33 | Musíme dovnitř. Jenže do Slunce nikdo nikdy neviděl. Jak tedy víme, co je uvnitř? |  | `let:sun,r=1.9` |
| 1:41 | Poslouchej. *(ticho)* | Povrch se vlní v modrých a červených skvrnách (blíž, dál), celé Slunce se jemně chvěje. Hluboký tón. | `zvon:1` |
| 1:46 | To je Slunce. Celé se chvěje jako zvon, ale tak pomalu, že jsme jeho tóny museli stotisíckrát zrychlit, aby byly slyšet. |  |  |
| 1:56 | Podle zvuku zvonu poznáš, jak je velký a jestli není prasklý. A podle chvění Slunce vědci zjistili, jak vypadá uvnitř. Skoro až do středu. |  |  |
| 2:08 | Takže si ho teď můžeme rozkrojit. *(ticho)* | Světelný nůž projede Sluncem, výseč se rozevře a zevnitř se vyvalí světlo. | `zvon:0` `rez:1` |
| 2:14 | Nahoře je vrstva, kde plyn vře. Pod ní ještě tlustší, kterou teplo prochází jen jako záření. A uprostřed jádro. Tam míříme. | Tři vrstvy se postupně zvýrazní a popíšou. | `vrstvy:1` |

**Zdroje:** [Stanford SOLAR Center: The Singing Sun (chvění Slunce ze sondy SOHO převedené na zvuk)](https://solar-center.stanford.edu/singing/index.html) · [Broomhall a kol. (2009), MNRAS 396, L100: kmitočty Slunce z 23 let měření sítě BiSON (z nich je složený zvuk v aplikaci)](https://arxiv.org/abs/0903.5219) · [Model S: Christensen-Dalsgaard a kol. (1996), Science 272, 1286 (teplota, hustota, tlak, složení a výkon v každé hloubce Slunce)](https://users-phys.au.dk/~jcd/solar_models/) · [NASA Marshall: The Solar Interior (konvektivní zóna hluboká asi 200 000 km, 2 miliony stupňů na jejím dně)](https://solarscience.msfc.nasa.gov/interior.shtml)

## Dolů (2:25–3:39)
**K čemu scéna je:** Projít vroucí vrstvou do ticha a na vlastní kůži zjistit, proč světlo nemůže ven.  
**Funkce:** F-SLU-04, F-SLU-05, F-SLU-08

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 2:25 | Než se ponoříme: tady na povrchu je pět a půl tisíce stupňů. Nic pevného tu nevydrží. | Na chvíli se vrátí celé rozhraní aplikace. | `rez:0` `rozhrani:1` `let:sun,r=0.03,naklon=62` |
| 2:32 | Ani tlačítka. *(ticho)* | Tlačítka, lišty a karta se rozžhaví a odpaří. Zůstanou jen hodiny, hloubkoměr a sklenice. | `rozhrani:vypar` |
| 2:36 | Klesáme. Kolem nás stoupá žhavý plyn, nahoře vychladne a padá zpátky, jako když vře voda v hrnci. Jenže tenhle hrnec je hluboký dvě stě tisíc kilometrů. | Průlet zrnem dovnitř. Proudy světlého plynu nahoru, tmavého dolů. Teploměr letí vzhůru. | `ponor:0.975,za=11000` |
| 2:49 | Sto tisíc stupňů. Milion. Dva miliony. |  | `ponor:0.73,za=3600` |
| 2:53 | A najednou klid. *(ticho)* | Pohyb ustane, zvuk zmizí. Nad hlavou zůstane strop z vroucího plynu. | `ponor:0.69,za=2400` |
| 2:57 | Tady už nic nevře. Teplo nese nahoru jen záření a to postupuje neuvěřitelně pomalu. | Zlatá nit: skutečná náhodná procházka, která se zamotává sama do sebe. | `ponor:0.5,za=9000` `nit:1` |
| 3:04 | Zkus foton dovést ven. Klikni, kam má letět. *(čeká na posluchače)* | Posluchač kliká, foton vždy kousek poslechne a pak odletí jinam. Počítadlo předávek a posunu v milimetrech. | `nit:hra` |
| 3:22 | Nejde to, viď? Uletí sotva milimetr, plyn ho pohltí a vyšle místo něj jiný. Pokaždé jiným směrem. |  | `nit:rychle` |
| 3:31 | Tisíc předávek. Milion. Miliarda. A pořád jsme skoro tam, kde jsme začali. |  |  |

**Zdroje:** [Model S: Christensen-Dalsgaard a kol. (1996), Science 272, 1286 (teplota, hustota, tlak, složení a výkon v každé hloubce Slunce)](https://users-phys.au.dk/~jcd/solar_models/) · [NASA Marshall: The Solar Interior (konvektivní zóna hluboká asi 200 000 km, 2 miliony stupňů na jejím dně)](https://solarscience.msfc.nasa.gov/interior.shtml) · [Mitalas a Sills (1992), Astrophysical Journal 401, 759: světlo se ze středu Slunce prodírá asi 170 000 let, průměrný skok 0,9 mm](https://ui.adsabs.harvard.edu/abs/1992ApJ...401..759M/abstract)

## Sklenice (3:39–5:04)
**K čemu scéna je:** Tři měření. Dvě očekávaná, třetí převrátí všechno, co si posluchač o Slunci myslel.  
**Funkce:** F-SLU-04, F-SLU-07, F-SLU-06

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 3:39 | Necháme světlo bloudit a ponoříme se až do středu. | Světla přibývá, až přezáří obraz. Písmo se převrátí z bílé na tmavou. | `nit:0` `ponor:0,za=6500` |
| 3:44 | Střed Slunce. Není tu tma ani stín. Světlo sem přichází ze všech stran stejně, takže by tu oko nerozeznalo vůbec nic. |  |  |
| 3:54 | Kde máš sklenici? | Sklenice od okurek vypluje z rohu doprostřed prázdného světla a dosedne na kuchyňskou váhu. | `sklenice:vytahni` |
| 3:56 | Výborně. Jeden litr středu Slunce, prosím. *(ticho)* | Sklenice se naplní zářícím plynem, víčko zaklapne. | `sklenice:napln` |
| 4:02 | Teploměr. Skoro šestnáct milionů stupňů. To se dalo čekat. |  | `sklenice:teplota` |
| 4:07 | Váha. Přes sto padesát kilogramů. Pořád je to plyn, a přitom jeden litr váží jako dva dospělí lidé. | Ručička váhy se protočí, deska se prohne. | `sklenice:vaha` |
| 4:16 | Kdybychom tu sklenici přinesli domů, její teplo by přivedlo k varu čtyřicet olympijských bazénů. |  |  |
| 4:24 | A teď to nejdůležitější. Kolik nového tepla v té sklenici vzniká? Jaký výkon má jeden litr středu Slunce? Zkus to odhadnout. *(čeká na posluchače)* | Posuvník od setiny wattu po bilion, s obrázky: dioda, žárovka, konvice, lokomotiva, elektrárna. | `tip:watt` |
| 4:47 | Rychlovarná konvice? Ne. Žárovka? Taky ne. | Ručička začne na tvém tipu a padá. A padá. | `sklenice:watt` |
| 4:52 | Čtvrt wattu. *(ticho)* |  |  |
| 4:55 | Přístroj není rozbitý. Jeden litr tvého těla vyrábí asi pětkrát víc tepla než litr středu Slunce. | Vedle sklenice druhá sklenice s obrysem člověka a údajem 1,3 wattu. | `sklenice:srovnani` |

**Zdroje:** [Model S: Christensen-Dalsgaard a kol. (1996), Science 272, 1286 (teplota, hustota, tlak, složení a výkon v každé hloubce Slunce)](https://users-phys.au.dk/~jcd/solar_models/) · [NASA NSSDC: Sun Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html) · [OpenStax College Physics 2e, kap. 7.8: výkon lidského těla (spánek 83 W, klid vsedě 120 W)](https://openstax.org/books/college-physics-2e/pages/7-8-work-energy-and-power-in-humans)

## Mikroskop (5:04–6:10)
**K čemu scéna je:** Najít důvod: spojení protonů je vzácné. První foton štafety vznikne před očima.  
**Funkce:** F-SLU-09

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 5:04 | Jak je to možné? Podíváme se do sklenice zblízka. | Skrz sklo do tmy. Protony jako jiskřící kuličky, letí a uhýbají si. | `sklenice:0` `mikro:1` |
| 5:10 | Tohle jsou protony, jádra vodíku. Létají stovky kilometrů za vteřinu a každou chvíli se málem srazí. |  |  |
| 5:18 | Jenže se odpuzují. Přiletí k sobě a na poslední chvíli uhnou. | Dvojice zblízka: přiblížení, zaváhání, odskok. Třikrát, pokaždé jinak. | `mikro:dvojice` |
| 5:24 | Aby se dva spojily, musí mít obrovské štěstí. Průměrný proton na něj čeká miliardy let. |  |  |
| 5:31 | Miliardy let. Tak počkáme. *(ticho)* | Ticho. Počítadlo let se roztočí. Nic se neděje. Nic se neděje. | `mikro:cekej` |
| 5:38 | Teď. *(ticho)* | Záblesk. Jeden jediný, přes celý obraz. | `mikro:fuze` |
| 5:41 | Dva protony se spojily. Třetí se k nim přidal už za vteřinu. Nové jádro váží o trochu méně než jeho části dohromady. Ten rozdíl odletěl jako světlo. |  |  |
| 5:54 | Tady štafeta začíná. Tohle je první foton. |  | `mikro:foton` |
| 5:59 | A v tom je celé tajemství. Slunce nehřeje proto, že by v něm zuřil výbuch. Hřeje proto, že je obrovské. A že nespěchá. |  |  |

**Zdroje:** [Model S: Christensen-Dalsgaard a kol. (1996), Science 272, 1286 (teplota, hustota, tlak, složení a výkon v každé hloubce Slunce)](https://users-phys.au.dk/~jcd/solar_models/) · [Adelberger a kol. (2011), Reviews of Modern Physics 83, 195: Solar fusion cross sections II (deuteron v jádru Slunce vydrží asi vteřinu)](https://arxiv.org/abs/1004.2318)

## Cesta ven (6:10–7:13)
**K čemu scéna je:** Projít 170 000 let spolu se světlem. Dějiny lidí jako stínohra na zářící stěně.  
**Funkce:** F-SLU-10, F-SLU-01, F-SLU-04

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 6:10 | Pustíme čas zase dopředu. Štafeta vybíhá. | Hodiny: do dopadu zbývá 170 000 let. Světlo se vydá na náhodnou pouť, kamera s ním. | `mikro:0` `hodiny:-170000r` `cesta:0.1` |
| 6:14 | Na Zemi je doba ledová. Evropou chodí neandertálci. | Na zářící stěně stíny: muž s kopím, za ním mamut. | `stin:neandertalec` `hodiny:-160000r,za=4000` |
| 6:19 | Krok sem, krok tam. Z jednoho silného fotonu vzniknou cestou miliony slabších, ale štafeta běží dál. |  | `stin:0` `cesta:0.3` |
| 6:27 | Led ustoupí a zase se vrátí. Do Evropy přijdou lidé, jako jsme my. |  | `stin:lide` `hodiny:-45000r,za=5000` |
| 6:33 | V Dolních Věstonicích někdo vymodeluje z hlíny sošku ženy. |  | `stin:venuse` `hodiny:-29000r,za=2500` `cesta:0.5` |
| 6:38 | V Egyptě vyrostou pyramidy. Světlo pořád bloudí. |  | `stin:pyramidy` `hodiny:-4500r,za=2500` |
| 6:43 | Galileo namíří na Slunce dalekohled. Netuší, že hluboko pod povrchem už je na cestě světlo, které jednou uvidíš ty. |  | `stin:galileo` `hodiny:-400r,za=2500` `cesta:0.68` |
| 6:52 | Narodíš se ty. |  | `stin:dite` `hodiny:-20r,za=1500` |
| 6:55 | A pak štafetu převezme vroucí plyn a asi za měsíc ji donese nahoru. | Zase proudy vroucí vrstvy, tentokrát vzhůru. | `stin:0` `cesta:0.99,za=6000` `hodiny:-20d,za=4000` |
| 7:01 | Povrch. | Průlet povrchem, bílý záblesk a najednou černé nebe s hvězdami. | `cesta:ven` |
| 7:03 | Zbývá osm minut letu prázdným prostorem. Poslední úsek běží foton, který ti dopadne na tvář. *(ticho)* | Let k Zemi, hodiny odpočítávají minuty a vteřiny. | `zpet:domu` |

**Zdroje:** [Mitalas a Sills (1992), Astrophysical Journal 401, 759: světlo se ze středu Slunce prodírá asi 170 000 let, průměrný skok 0,9 mm](https://ui.adsabs.harvard.edu/abs/1992ApJ...401..759M/abstract) · [Stix (2003), Solar Physics 212, 3 – pro znalce: počítá-li se místo světla teplo celého Slunce, vymění se až za asi 30 milionů let](https://doi.org/10.1023/A:1022952621810) · [Smithsonian Human Origins: Homo neanderthalensis (Evropa, před 400 000 až 40 000 lety)](https://humanorigins.si.edu/evidence/human-fossils/species/homo-neanderthalensis) · [Lisiecki a Raymo (2005), Paleoceanography 20, PA1003: střídání dob ledových z usazenin na dně oceánů](https://doi.org/10.1029/2004PA001071) · [Hublin a kol. (2020), Nature 581, 299: lidé našeho druhu v jeskyni Bačo Kiro před asi 45 000 lety](https://www.mpg.de/14778668/the-oldest-upper-paleolithic-homo-sapiens-in-europe) · [Moravské zemské muzeum: Věstonická venuše (pálená hlína, stáří necelých 30 000 let)](https://www.mzm.cz/fileadmin/user_upload/tiskova-zprava/2018/TZ_-_vysledky_zkoumani_VV.pdf) · [Rice University, The Galileo Project: Sunspots (první pozorování dalekohledem koncem roku 1610)](http://galileo.rice.edu/sci/observations/sunspots.html)

## Odpověď (7:13–7:41)
**K čemu scéna je:** Vrátit se k prvnímu obrazu, porovnat tip a dát celku smysl.  
**Funkce:** F-SLU-01, F-SLU-06

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 7:13 | A jsme zpátky u tvého okna. | Přesně stejný obraz jako na začátku. Dopadne foton. | `chvile:50.52,15.22,slunce=3.2,od=2027-05-24` `svit:domu` `hodiny:0` |
| 7:17 | Foton, který ti dopadl na tvář, letěl osm minut. Ale štafeta, ve které běžel poslední, vyrazila ze středu Slunce před sto sedmdesáti tisíci lety. | Pod hodinami tvůj tip ze začátku a obě odpovědi: foton osm minut, štafeta 170 000 let. | `svit:dopad` `tip:vysledek` |
| 7:29 | Kdyby Slunce spěchalo, vyhořelo by dřív, než by se na Zemi stačil někdo narodit. |  | `tip:0` |
| 7:35 | Nespěchalo. A tak jsi tady. *(ticho)* |  |  |

**Zdroje:** [Mitalas a Sills (1992), Astrophysical Journal 401, 759: světlo se ze středu Slunce prodírá asi 170 000 let, průměrný skok 0,9 mm](https://ui.adsabs.harvard.edu/abs/1992ApJ...401..759M/abstract) · [Stix (2003), Solar Physics 212, 3 – pro znalce: počítá-li se místo světla teplo celého Slunce, vymění se až za asi 30 milionů let](https://doi.org/10.1023/A:1022952621810) · [NASA NSSDC: Sun Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html)

## Neutrino (7:41–8:19)
**K čemu scéna je:** Háček na další díl a předání nástrojů.  
**Funkce:** F-SLU-11, F-SLU-12

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 7:41 | A ještě něco. Když se ty dva protony spojily, odletěla od nich i jiná částice. Neutrino. | Clona se přivře a od Slunce letí bleděmodré jiskry; nic je nezastaví. | `hodiny:0,skryt` `svit:neutrina` |
| 7:49 | To na nic nečekalo. Za dvě vteřiny bylo ze Slunce venku, jako by mu nic nestálo v cestě. |  |  |
| 7:56 | Takových neutrin ti každou vteřinu proletí nehtem na palci asi šedesát pět miliard. | Palec proti mlze, nehet v kroužku, modré jiskry jím prolétají. Číslo 65 000 000 000. | `svit:palec` |
| 8:03 | I o půlnoci. To k tobě letí zespodu, skrz celou Zemi. *(ticho)* | Nad toutéž loukou se setmí a vyjdou hvězdy. Jiskry teď šikmo stoupají ze země pod nohama. | `svit:pulnoc` |
| 8:10 | Ale to je jiný příběh. Řez, sklenici i mikroskop ti tu nechám. Najdeš je na kartě Slunce. |  | `svit:konec` |

**Zdroje:** [Adelberger a kol. (2011), Reviews of Modern Physics 83, 195: Solar fusion cross sections II (deuteron v jádru Slunce vydrží asi vteřinu)](https://arxiv.org/abs/1004.2318) · [Tok neutrin u Země spočtený z výkonu Slunce: dvě neutrina na každých 26,2 MeV, tedy asi 65 miliard na centimetr čtvereční za sekundu (shoda s měřením: Borexino 2018)](https://www.nature.com/articles/s41586-018-0624-y)

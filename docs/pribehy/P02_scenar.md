<!-- GENEROVÁNO: npm run scenar. Text se mění v src/data/pribehy/, ne tady. -->
# P02 – Slunce o půlnoci
*Detektivka o neutrinech, která chyběla*

**Otázka dílu:** Dá se vyfotit Slunce o půlnoci?  
**Délka:** 6:54 (odhad z naměřené rychlosti hlasu, včetně tipování a hry) · **repliky:** 63 · **znaků k namluvení:** 4524
(asi 1990 kreditů při 0,44 na znak, změřeno na P16)

**Co je ilustrace (řekne se nahlas):** průhledná Země a barvy uvnitř ní, čára cesty neutrina, „neutrinový pohled“ na Slunce, barvy druhů neutrin. Krajina v okně je skutečné panorama (Poly Haven, přesvícené na noc), hvězdy nad ní jsou spočítané, Slunce je snímek sondy NASA/SDO. Snímek z teček je **spočítaný**: počet teček, jejich rozmazání a falešné tečky odpovídají měření Super-Kamiokande, polohy jednotlivých teček jsou náhodné.

**Proti schválené kostře:** (1) Fowler v roce 1972 nenapsal „buď neutrina, nebo zhasíná Slunce“ – navrhl, že se jádro Slunce nedávno promíchalo a na čas hřeje méně (Nature 238, 24). Neutrina jako druhý podezřelý jsou Pontecorvo 1967. Detektivka tak má dva skutečné detektivy. (2) Přidaný tip „kolik neutrin nádrž za den zachytí“ (funkce F-SLU-06 z P01). (3) „Expozice pět set nocí“ místo „dní“: snímek o půlnoci skládá jen noční tečky. (4) Fotíme silná neutrina z bóru 8 (jedno z dvanácti tisíc), ne to z P01 – na ta slabá žádný směrový detektor nestačí.

**Pro znalce:** Super-K měří rozptyl na elektronech: na elektronová neutrina je asi šestkrát citlivější než na ostatní, proto „vidí hlavně ten jeden druh“. Necelá polovina: 2,34 proti 5,05 (model BP2000, tehdejší očekávání) nebo proti 5,25 × 10⁶ cm⁻² s⁻¹ (všechny druhy, SNO). SNO měřil elektronová zvlášť (0,317 celku) a všechny tři dohromady; mionová a tauonová od sebe nerozliší. Přepínač dělí zbytek napůl: úhel směšování θ23 je blízko 45° a přesně se zatím měří (sin²θ23 asi 0,47 až 0,57). Noc × den: −3,2 ± 1,1 ± 0,5 % (SK I–IV, 2014), samotná fáze SK-IV −2,6 ± 1,1 ± 0,3 % (2024) – „asi o tři procenta“, zatím ale pod hranicí objevu (2014: 2,7σ).

## Půlnoc u okna (0:00–0:35)
**K čemu scéna je:** Otevřít otázku, dát posluchači do ruky fotoaparát a nechat ho prohrát první pokus: snímek je černý.  
**Funkce:** F-NEU-01

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 0:00 | Je půlnoc. Nejdelší noc v roce, venku leží sníh a svítí hvězdy. | Zimní údolí o půlnoci: sníh, svítící okna vesnice, Orion a Mléčná dráha tam, kde opravdu budou 21. 12. 2027. Přeletí meteor. | `noc:noc` |
| 0:06 | Vezmi si fotoaparát. Úkol na dnešní noc: vyfotit Slunce. | Kolem obrazu hledáček fotoaparátu. | `noc:foto` |
| 0:11 | Kde vlastně teď je? Zkus ho najít. | Posluchač otáčí hledáčkem po obloze (myší, prstem). Slunce nikde. | `noc:hledej` |
| 0:14 | Na obloze ho nenajdeš. Slunce je teď pod tebou, šedesát tři stupňů pod obzorem. | Dole v hledáčku šipka a „Slunce je 63° pod obzorem“. | `noc:sipka` |
| 0:21 | Namiř dolů. Skrz podlahu. | Hledáček sjede pod obzor, do sněhu. | `noc:dolu` |
| 0:24 | Cvak. | Záblesk spouště, z fotoaparátu vyjede papírová fotografie. | `noc:cvak` |
| 0:26 | Snímek je černý. Světlo ze Slunce celou Zemí neprojde. | Fotka se přiblíží: celá černá. | `noc:cerny` |
| 0:31 | Jiná částice ze Slunce ale projde. Neutrino. | Ze sněhu vyletí jiskra a zmizí v obloze. Pak druhá a třetí. Nápis „neutrino“. | `noc:neutrino` |

**Zdroje:** [Tok neutrin u Země spočtený z výkonu Slunce: dvě neutrina na každých 26,2 MeV, tedy asi 65 miliard na centimetr čtvereční za sekundu (shoda s měřením: Borexino 2018)](https://www.nature.com/articles/s41586-018-0624-y)

## Skrz Zemi (0:35–1:38)
**K čemu scéna je:** Ukázat, kudy neutrino letí, a vysvětlit, proč nebudeme fotit to slabé z P01, ale silná z bóru 8. Nabít Čechovovu pušku: dvě tmavá místa.  
**Funkce:** F-NEU-02, F-NEU-03

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 0:35 | Neutrino skoro s ničím nereaguje. Celou Zemí proletí, jako by tu nebyla. | Fotka odjede. Ze sněhu stoupá hustý proud neutrin a projde vším až ke hvězdám. | `noc:proud` |
| 0:42 | Země teď na chvíli zprůhlední. Je to jen ilustrace, aby bylo vidět dovnitř. | Země v řezu, vrstvy ve skutečných poloměrech, nápis „ilustrace“. | `zeme:pruhledna` |
| 0:49 | Neutrina od Slunce vlétají do Země uprostřed Tichého oceánu. Proletí kamenným pláštěm, vnějším jádrem z tekutého železa a znovu pláštěm, až k tobě. | Čára od Slunce přes Tichý oceán, plášť a tekuté železo až k posluchači; jména míst přibývají, jak je hlas říká. | `zeme:cesta` |
| 1:01 | Je to jedenáct tisíc kilometrů a neutrino je urazí za necelé čtyři setiny vteřiny. | Celá cesta a dvě čísla: 11 000 km a 0,038 vteřiny. | `zeme:cas` |
| 1:08 | Hluboko v plášti si všimni dvou tmavých míst. Ještě se k nim vrátíme. | Dvě tmavé oblasti u dna pláště zesílí: pod Afrikou a pod Tichým oceánem. | `zeme:mista` |
| 1:14 | A daleko za Zemí je Slunce. V neutrinech je z něj vidět jen střed. | Skutečný dnešní snímek Slunce (NASA/SDO). Povrch zprůhlední a zůstane jen zářící střed. | `zeme:pohled` |
| 1:20 | Vznikají tam, kde se spojují atomová jádra. Většina z nich má ale tak málo energie, že z nich snímek nesložíš. | Dvě jádra vodíku se spojí a odletí neutrino. | `zeme:spojeni` |
| 1:29 | Fotit budeme jen ta silná. Je jich asi jedno z dvanácti tisíc a vznikají jen v samém středu Slunce. | Zářící střed se stáhne na malé jasné jádro: silná neutrina, jedno z dvanácti tisíc. | `zeme:silna` |

**Zdroje:** [Dziewonski a Anderson (1981), PEPI 25, 297: model Země PREM – vnější jádro z tekutého železa do 3 480 km od středu, vnitřní pevné do 1 221 km](https://doi.org/10.1016/0031-9201(81)90046-7) · [Garnero a McNamara (2008), Science 320, 626: dvě rozlehlé oblasti u dna pláště pod Afrikou a Tichým oceánem, africká sahá asi 1 000 km nad jádro](https://doi.org/10.1126/science.1148028) · [Yuan a kol. (2023), Nature 623, 95: dvě rozlehlé oblasti u dna pláště (pod Afrikou a Tichým oceánem) jako možné zbytky planety Theia – hypotéza](https://www.usgs.gov/publications/moon-forming-impactor-a-source-earths-basal-mantle-anomalies) · [Giunti a Laveder (2003): Essential Solar Neutrinos – kde ve Slunci vznikají jednotlivé druhy neutrin (bór 8 jen v samém středu) a jejich energie](https://arxiv.org/abs/hep-ph/0301276) · [Tok neutrin u Země spočtený z výkonu Slunce: dvě neutrina na každých 26,2 MeV, tedy asi 65 miliard na centimetr čtvereční za sekundu (shoda s měřením: Borexino 2018)](https://www.nature.com/articles/s41586-018-0624-y) · [Vinyoles a kol. (2017), ApJ 835, 202: standardní modely Slunce B16 – kolik neutrin z bóru 8 má přilétat (4,5 až 5,5 × 10⁶ cm⁻² s⁻¹ podle složení)](https://arxiv.org/abs/1611.09867)

## Nádrž pod horou (1:38–2:36)
**K čemu scéna je:** Velký detektor a jeho poměr: miliarda miliard neutrin za vteřinu, dvacet dva zachycená za den. Posluchač tipuje.  
**Funkce:** F-NEU-04, F-SLU-06

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 1:38 | Jenže neutrino proletí i fotoaparátem. Potřebujeme větší. | Zpátky u okna: neutrina letí skrz hledáček, jako by tam nebyl. | `noc:skrz` |
| 1:43 | Japonsko, kilometr pod horou. V dole tu stojí nádrž s padesáti tisíci tunami čisté vody. | Hora Ikenojama v řezu podle výškových dat, nádrž ve skutečné velikosti kilometr pod vrcholem. Kamera vjede dovnitř: osvětlená nádrž a dva lidé ve člunu. | `nadrz:hora` |
| 1:50 | Na jejích stěnách je přes jedenáct tisíc čidel. Ve tmě čekají na záblesk. | Stěny posázené čidly. Pak někdo zhasne. | `nadrz:cidla` |
| 1:57 | Každou vteřinu nádrží proletí asi miliarda miliard neutrin ze Slunce. | Tmavou nádrží zespodu proudí neutrina. Přes obraz číslo s osmnácti nulami. | `nadrz:proud` |
| 2:03 | Kolik z nich nádrž za den zachytí? Zkus to odhadnout. | Čtyři možnosti: milion, tisíc, sto, dvacet. | `nadrz:tip` `odhad:den` |
| 2:08 | Skoro všechna proletí bez povšimnutí. Jen občas se jedno srazí s elektronem ve vodě. | Neutrina proletují, až se jedno srazí s elektronem: jiskra. | `nadrz:mijeni` |
| 2:15 | Elektron vyletí rychleji, než se ve vodě šíří světlo, a vyšle kužel slabého modrého světla. | Modrý kužel světla roste a na stěně rozsvítí ta čidla, na která opravdu dopadne. | `nadrz:zablesk` |
| 2:23 | Na stěně se z něj rozsvítí kroužek. Podle něj se dá poznat, odkud neutrino zhruba přiletělo. | Zůstane kroužek svítících čidel. Jeho osa ukáže zpátky, odkud neutrino přiletělo. | `nadrz:krouzek` |
| 2:31 | Takových záblesků od Slunce zachytí asi dvacet dva. Za celý den. | Den zrychlený na pár vteřin: dvacet dva kroužků, počítadlo, tip posluchače vedle výsledku. | `nadrz:pocet` `odhad:vysledek` |

**Zdroje:** [Kamioka Observatory, ICRR Tokio: Super-Kamiokande (1 000 m pod zemí v dole Mozumi, 50 000 tun vody, od dubna 1996)](https://www-sk.icrr.u-tokyo.ac.jp/en/about/outline/) · [Super-Kamiokande, Hosaka a kol. (2006), Phys. Rev. D 73, 112001: detektor, čidla, Čerenkovův kužel, směr elektronu s přesností asi 25° při 10 MeV](https://arxiv.org/abs/hep-ex/0508053) · [Fukuda a kol. (2003), Nucl. Instrum. Meth. A 501, 418: The Super-Kamiokande detector – nádrž 39,3 × 41,4 m, vnitřní část 33,8 m v průměru a 36,2 m vysoká, 11 146 čidel o průměru 50 cm](https://doi.org/10.1016/S0168-9002(03)00425-X) · [Super-Kamiokande (2024), Phys. Rev. D 109, 092001: 65 443 neutrin ze Slunce za 2 970 dní (asi 22 za den), tok bóru 8 2,31 × 10⁶ cm⁻² s⁻¹, den a noc zvlášť](https://arxiv.org/abs/2312.12907) · [Tok neutrin u Země spočtený z výkonu Slunce: dvě neutrina na každých 26,2 MeV, tedy asi 65 miliard na centimetr čtvereční za sekundu (shoda s měřením: Borexino 2018)](https://www.nature.com/articles/s41586-018-0624-y)

## Pět set nocí (2:36–3:30)
**K čemu scéna je:** Snímek vzniká před očima z jednotlivých neutrin. Poctivě: falešné tečky a rozmazání.  
**Funkce:** F-NEU-05, F-NEU-01

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 2:36 | Ta nádrž je teď tvůj fotoaparát. Každé zachycené neutrino přidá do snímku jednu tečku. | Prázdný snímek v hledáčku uvnitř nádrže. Kroužek na stěně se stáhne do jedné tečky. | `snimek:start` |
| 2:44 | Fotíme jen v noci, když je Slunce pod obzorem. Chceme přece Slunce o půlnoci. | Slunce obíhá obzor: ve dne se čeká, v noci se fotí. | `snimek:noc` |
| 2:51 | První noc. Pár teček, nic víc. | Šestnáct teček. Počítadlo nocí a pět set prázdných políček, první svítí. | `snimek:n1` |
| 2:54 | Po měsíci tečky houstnou. | Tečky přibývají jedna za druhou. | `snimek:n30` |
| 2:56 | Tečky rozházené po celém snímku jsou falešné. Mají je na svědomí radioaktivita a kosmické záření, které proniká i pod horu. | Falešné tečky zmodrají po celém snímku. | `snimek:falesne` |
| 3:07 | Pět set nocí. *(ticho)* | Noci letí, z teček se vynoří zářící skvrna. | `snimek:n500` |
| 3:10 | A je tu. Slunce o půlnoci, složené z neutrin. | Nápis „Slunce o půlnoci“. | `snimek:je` |
| 3:14 | Je rozmazané. Detektor pozná směr každého neutrina jen s přesností asi pětadvaceti stupňů. | Kroužek přesnosti 25° a v něm bílá tečka: skutečná velikost Slunce na obloze. | `snimek:meritko` |
| 3:22 | Proto je ta skvrna mnohem větší než Slunce na obloze. Ale je to ono, snímek Slunce skrz celou Zemi. |  |  |

**Zdroje:** [Super-Kamiokande (2024), Phys. Rev. D 109, 092001: 65 443 neutrin ze Slunce za 2 970 dní (asi 22 za den), tok bóru 8 2,31 × 10⁶ cm⁻² s⁻¹, den a noc zvlášť](https://arxiv.org/abs/2312.12907) · [Super-Kamiokande, Hosaka a kol. (2006), Phys. Rev. D 73, 112001: detektor, čidla, Čerenkovův kužel, směr elektronu s přesností asi 25° při 10 MeV](https://arxiv.org/abs/hep-ex/0508053) · [NASA APOD 5. 6. 1998: Neutrino Sun – snímek Slunce z neutrin, 500 dní měření Super-Kamiokande](https://apod.nasa.gov/apod/ap980605.html)

## Něco nesedí (3:30–3:57)
**K čemu scéna je:** Zvrat: neutrin je necelá polovina, a to od prvního měření.  
**Funkce:** F-NEU-05

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 3:30 | Jenže něco nesedí. | Snímek se promění v papírovou fotku. | `snimek:nesedi` |
| 3:33 | Kolik neutrin má ze Slunce přilétat, fyzici spočítali z modelu Slunce. Na snímku jich je necelá polovina. | Vedle ní druhá: tak měl snímek vypadat podle výpočtu. 45 %. | `snimek:ocekavani` |
| 3:41 | A chyba fotky to není. Neutrina ze Slunce chybějí od roku 1968, kdy je začali chytat v dole v Jižní Dakotě. | Důl Homestake, 1968: nádrž první pasti na neutrina. | `snimek:homestake` |
| 3:51 | Ať je potom lidé chytali jakkoli, vždycky jich bylo méně, než mělo být. | Čtyři detektory, čtyři slunce naplněná jen zčásti: třetina, polovina, něco přes polovinu, necelá polovina. | `snimek:pocty` |

**Zdroje:** [Vinyoles a kol. (2017), ApJ 835, 202: standardní modely Slunce B16 – kolik neutrin z bóru 8 má přilétat (4,5 až 5,5 × 10⁶ cm⁻² s⁻¹ podle složení)](https://arxiv.org/abs/1611.09867) · [Super-Kamiokande (2024), Phys. Rev. D 109, 092001: 65 443 neutrin ze Slunce za 2 970 dní (asi 22 za den), tok bóru 8 2,31 × 10⁶ cm⁻² s⁻¹, den a noc zvlášť](https://arxiv.org/abs/2312.12907) · [Davis, Harmer a Hoffman (1968), Phys. Rev. Lett. 20, 1205: první měření neutrin ze Slunce v dole Homestake (Jižní Dakota) – méně, než mělo být](https://doi.org/10.1103/PhysRevLett.20.1205)

## Dva podezřelí (3:57–4:51)
**K čemu scéna je:** Detektivka: nesprávný podezřelý (Slunce) a ten pravý (neutrina), oba se jménem a rokem.  
**Funkce:** F-NEU-05

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 3:57 | Kdo za to může? Podezřelí jsou dva: Slunce, nebo neutrina. | Korková nástěnka: uprostřed snímek, od něj červená nit ke dvěma fotkám, Slunce a neutrino. Lístek „Kdo za to může?“. | `nastenka:1` |
| 4:02 | Fyzik William Fowler v roce 1972 podezíral Slunce. Navrhl, že se jeho jádro možná nedávno promíchalo a na čas hřeje méně. | Na lístku jméno a rok. Slunce se otevře, jádro se promíchá a pohasne. | `nastenka:slunce` |
| 4:12 | Dva jiní astronomové dokonce tvrdili, že se to stává každých pár set milionů let. A že by to vysvětlilo i doby ledové. | Na fotce zamrzne Země. | `nastenka:led` |
| 4:22 | Světlo by nás nevarovalo. I kdyby jádro hřálo méně, povrch by svítil stejně ještě miliony let. | Světlo se prodírá od pohaslého jádra k povrchu, který svítí dál. | `nastenka:svetlo` |
| 4:30 | Druhým podezřelým jsou neutrina. Fyzik Bruno Pontecorvo napsal už v roce 1967, že se cestou mohou měnit na jiný druh. | Druhá fotka: neutrino letí od Slunce a cestou mění barvu. | `nastenka:neutrina` |
| 4:40 | Detektor by pak zachytil jen polovinu. Napsal to dřív, než kdokoli neutrina ze Slunce změřil. | Do detektoru přilétají dva druhy, zableskne se jen jeden. | `nastenka:polovina` |
| 4:48 | Kdo z nich má pravdu? | Celá nástěnka a dva otazníky. | `nastenka:kdo` |

**Zdroje:** [Fowler (1972), Nature 238, 24: What Cooks with Solar Neutrinos? – dvě „zoufalá vysvětlení“, jedno z nich nedávno promíchané jádro Slunce](https://www.nature.com/articles/238024a0) · [Fowler (1978), Engineering & Science (Caltech): The Case of the Missing Solar Neutrinos – populární shrnutí: buď nové poznatky o neutrinech, nebo o Slunci](https://calteches.library.caltech.edu/372/1/neutrinos.pdf) · [Dilke a Gough (1972), Nature 240, 262: The Solar Spoon – jádro Slunce se promíchá každých pár set milionů let, doby ledové a dočasně méně neutrin](https://www.nature.com/articles/240262a0) · [Stix (2003), Solar Physics 212, 3 – pro znalce: počítá-li se místo světla teplo celého Slunce, vymění se až za asi 30 milionů let](https://doi.org/10.1023/A:1022952621810) · [Pontecorvo (1967; Sov. Phys. JETP 26, 984): kvůli přeměnám neutrin bude pozorovatelných neutrin ze Slunce dvakrát méně – citace v přehledu Bilenky (1999)](https://arxiv.org/abs/hep-ph/9908335)

## Koule v Kanadě (4:51–5:59)
**K čemu scéna je:** Vyvrcholení: posluchač sám přepíná druhy neutrin a Slunce se rozsvítí naplno.  
**Funkce:** F-NEU-04, F-NEU-06

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 4:51 | Rozhodne Kanada. Dva kilometry pod zemí, v dole na nikl, stojí koule s tisícem tun těžké vody. | Koule SNO v kleci s čidly dva kilometry pod zemí, 12 metrů napříč. | `koule:1` |
| 4:59 | Neutrina jsou totiž tří druhů. Slunce vyrábí jen jeden z nich, elektronová neutrina. | Tři barevná světla se jmény. Slunce posílá jen první z nich. | `koule:tri` |
| 5:07 | Japonská nádrž vidí hlavně tenhle jeden druh. Kanadská koule zachytí stejně dobře všechny tři. | Japonsko a Kanada vedle sebe: vlevo se zableskne skoro jen jeden druh, vpravo všechny tři. | `koule:srovnani` |
| 5:15 | Zkus to. Přepni na první druh. *(čeká na posluchače)* | Přepínač tří druhů neutrin. V kouli se rozsvítí Slunce na třetinu. | `druhy:1` |
| 5:21 | Elektronová neutrina. Slunce svítí jen na třetinu. |  |  |
| 5:26 | Přidej druhý druh. *(čeká na posluchače)* | Dvě třetiny. | `druhy:2` |
| 5:30 | A třetí. *(čeká na posluchače)* | Slunce se rozsvítí naplno, prstenec kolem koule je celý. | `druhy:3` |
| 5:36 | Žádné neutrino nechybělo. Neutrina se cestou ze Slunce jen změnila na druhy, které starší detektory skoro neviděly. | Z jádra Slunce letí jeden druh, cestou ven se dvě třetiny přebarví. Neubylo ani jedno. | `koule:zmena` |
| 5:45 | Slunci nic není. Svítí, jak má. | Skutečný snímek Slunce přes celý obraz. | `koule:slunce` |
| 5:49 | Bylo to v roce 2002. Za objev, že se neutrina mění, dostali v roce 2015 Nobelovu cenu fyzici z japonského i z kanadského detektoru. | Rok 2002. Potom oba detektory a jména: Takaaki Kajita, Arthur B. McDonald, Nobelova cena 2015. | `koule:nobel` |

**Zdroje:** [Nobelova přednáška A. McDonalda (2015): Sudbury, 2 km pod zemí v dole na nikl, 1 000 tun těžké vody](https://www.nobelprize.org/uploads/2018/06/mcdonald-lecture.pdf) · [Boger a kol. (2000), Nucl. Instrum. Meth. A 449, 172: The Sudbury Neutrino Observatory – akrylová koule 12 m s 1 000 t těžké vody, 9 456 čidel o průměru 20 cm na kostře o průměru 17,8 m](https://arxiv.org/abs/nucl-ex/9910016) · [SNO, Ahmad a kol. (2002), Phys. Rev. Lett. 89, 011301: neutrina všech tří druhů dohromady (5,09 × 10⁶ cm⁻² s⁻¹) – tolik, kolik má Slunce posílat](https://arxiv.org/abs/nucl-ex/0204008) · [SNO, Aharmim a kol. (2013), Phys. Rev. C 88, 025501: všechny tři fáze – celkem 5,25 × 10⁶ cm⁻² s⁻¹, z toho elektronových 0,317](https://arxiv.org/abs/1109.0763) · [Nobelova cena za fyziku 2015: Takaaki Kajita (Super-Kamiokande) a Arthur McDonald (SNO) za objev oscilací neutrin](https://www.nobelprize.org/prizes/physics/2015/summary/) · [Super-Kamiokande, Hosaka a kol. (2006), Phys. Rev. D 73, 112001: detektor, čidla, Čerenkovův kužel, směr elektronu s přesností asi 25° při 10 MeV](https://arxiv.org/abs/hep-ex/0508053)

## Snímek o půlnoci (5:59–6:54)
**K čemu scéna je:** Zavřít otázku ze začátku, přidat překvapení noc × den a vystřelit Čechovovu pušku (dvě tmavá místa) jako háček na P03.  
**Funkce:** F-NEU-05, F-NEU-02

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 5:59 | A jsme zpátky u okna. Snímek je hotový. | Zimní okno, do obrazu přijede hotová fotka. | `noc:hotovy` |
| 6:03 | Slunce o půlnoci. Expozice pět set nocí. Foceno skrz podlahu. | Popisek pod fotkou: Slunce o půlnoci, 500 nocí, skrz podlahu. | `noc:popisek` |
| 6:09 | A ještě jedna drobnost. V noci svítí tohle Slunce asi o tři procenta jasněji než ve dne. | Dvě fotky, v noci a ve dne: +3 %. | `noc:nocden` |
| 6:17 | Cestou Zemí se totiž část neutrin změní zpátky na elektronová. A ta detektor vidí nejlépe. | Neutrina uvnitř Země mění barvu zpátky na elektronová. | `zeme:premena` |
| 6:25 | Slunce tedy svítí i o půlnoci. Jen zespodu a dokonce o kousek víc. | Krajina, kterou zespodu prosvěcuje proud neutrin. | `noc:svit` |
| 6:31 | A ta dvě tmavá místa hluboko v Zemi? Možná jsou to zbytky cizí planety, která do Země kdysi narazila. | Obě tmavá místa a obrys cizí planety velké jako Mars. | `zeme:mista2` |
| 6:39 | Při té srážce nejspíš vznikl Měsíc. Ale to je jiný příběh. | Srážka obou světů, potom Měsíc. | `zeme:srazka` |
| 6:45 | Neutrinový pohled na Slunce ti tu nechám, najdeš ho mezi filtry Slunce. A průhlednou Zemi na kartě Země. | Zimní nebe, poslední neutrina a meteor. | `noc:konec` |

**Zdroje:** [Renshaw a kol. (2014), Phys. Rev. Lett. 112, 091805: v noci o 3,2 ± 1,1 ± 0,5 % víc neutrin než ve dne – Země část z nich změní zpátky na elektronová](https://arxiv.org/abs/1312.5176) · [Super-Kamiokande (2024), Phys. Rev. D 109, 092001: 65 443 neutrin ze Slunce za 2 970 dní (asi 22 za den), tok bóru 8 2,31 × 10⁶ cm⁻² s⁻¹, den a noc zvlášť](https://arxiv.org/abs/2312.12907) · [Yuan a kol. (2023), Nature 623, 95: dvě rozlehlé oblasti u dna pláště (pod Afrikou a Tichým oceánem) jako možné zbytky planety Theia – hypotéza](https://www.usgs.gov/publications/moon-forming-impactor-a-source-earths-basal-mantle-anomalies)

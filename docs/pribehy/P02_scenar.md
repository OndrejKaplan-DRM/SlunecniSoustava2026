<!-- GENEROVÁNO: npm run scenar. Text se mění v src/data/pribehy/, ne tady. -->
# P02 – Slunce o půlnoci
*Detektivka o neutrinech, která chyběla*

**Stav:** scénář schválený 20. 12. 2026 (i k namluvení), funkce F-NEU se staví – díl zatím nejde pustit. Sloupec Akce je návrh funkcí, aplikace je zatím nezná.

**Otázka dílu:** Dá se vyfotit Slunce o půlnoci?  
**Délka:** 7:15 (odhad z naměřené rychlosti hlasu, včetně tipování a hry) · **repliky:** 63 · **znaků k namluvení:** 4524
(asi 2488 kreditů)

**Co je ilustrace (řekne se nahlas):** průhledná Země a barvy uvnitř ní, čára cesty neutrina, „neutrinový pohled“ na Slunce. Snímek z teček je **spočítaný**: počet teček, jejich rozmazání a falešné tečky odpovídají měření Super-Kamiokande, polohy jednotlivých teček jsou náhodné.

**Proti schválené kostře:** (1) Fowler v roce 1972 nenapsal „buď neutrina, nebo zhasíná Slunce“ – navrhl, že se jádro Slunce nedávno promíchalo a na čas hřeje méně (Nature 238, 24). Neutrina jako druhý podezřelý jsou Pontecorvo 1967. Detektivka tak má dva skutečné detektivy. (2) Přidaný tip „kolik neutrin nádrž za den zachytí“ (funkce F-SLU-06 z P01). (3) „Expozice pět set nocí“ místo „dní“: snímek o půlnoci skládá jen noční tečky. (4) Fotíme silná neutrina z bóru 8 (jedno z dvanácti tisíc), ne to z P01 – na ta slabá žádný směrový detektor nestačí.

**Pro znalce:** Super-K měří rozptyl na elektronech: na elektronová neutrina je asi šestkrát citlivější než na ostatní, proto „vidí hlavně ten jeden druh“. Necelá polovina: 2,34 proti 5,05 (model BP2000, tehdejší očekávání) nebo proti 5,25 × 10⁶ cm⁻² s⁻¹ (všechny druhy, SNO). SNO měřil elektronová zvlášť (0,317 celku) a všechny tři dohromady; mionová a tauonová od sebe nerozliší, dělení přepínače na třetiny je výpočet z parametrů směšování. Noc × den: −3,2 ± 1,1 ± 0,5 % (SK I–IV, 2014), samotná fáze SK-IV −2,6 ± 1,1 ± 0,3 % (2024) – „asi o tři procenta“, zatím ale pod hranicí objevu (2014: 2,7σ).

## Půlnoc u okna (0:00–0:47)
**K čemu scéna je:** Otevřít otázku, dát posluchači do ruky fotoaparát a nechat ho prohrát první pokus: snímek je černý.  
**Funkce:** F-NEU-01

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 0:00 | Je půlnoc. Nejdelší noc v roce, venku leží sníh a svítí hvězdy. | Stejné okno a stromy jako v P01, ale zima: sníh, hvězdy, tma. | `pristat:earth,50.52,15.22,hned,slunce=-62.9,od=2027-12-21,az=200,el=25,fov=62` |
| 0:06 | Vezmi si fotoaparát. Úkol na dnešní noc: vyfotit Slunce. | Kolem obrazu rámeček hledáčku. Dole dvě čísla: noci 0, tečky 0. | `hledacek:1` |
| 0:11 | Kde vlastně teď je? Zkus ho najít. *(čeká na posluchače)* | Posluchač otáčí hledáčkem po obloze (myší, prstem, šipkami). Slunce nikde. | `hledacek:hledej` |
| 0:22 | Na obloze ho nenajdeš. Slunce je teď pod tebou, šedesát tři stupňů pod obzorem. | U okraje hledáčku šipka dolů a údaj −63°. | `hledacek:sipka` |
| 0:29 | Namiř dolů. Skrz podlahu. *(čeká na posluchače)* | Hledáček sjede pod obzor, do sněhu. | `hledacek:dolu` |
| 0:36 | Cvak. | Záblesk spouště. V rohu se objeví hotový snímek: celý černý. | `hledacek:cvak` |
| 0:38 | Snímek je černý. Světlo ze Slunce celou Zemí neprojde. |  |  |
| 0:43 | Jiná částice ze Slunce ale projde. Neutrino. |  |  |

**Zdroje:** [Tok neutrin u Země spočtený z výkonu Slunce: dvě neutrina na každých 26,2 MeV, tedy asi 65 miliard na centimetr čtvereční za sekundu (shoda s měřením: Borexino 2018)](https://www.nature.com/articles/s41586-018-0624-y)

## Skrz Zemi (0:47–1:50)
**K čemu scéna je:** Ukázat, kudy neutrino letí, a vysvětlit, proč nebudeme fotit to slabé z P01, ale silná z bóru 8. Nabít Čechovovu pušku: dvě tmavá místa.  
**Funkce:** F-NEU-02, F-NEU-03

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 0:47 | Neutrino skoro s ničím nereaguje. Celou Zemí proletí, jako by tu nebyla. |  |  |
| 0:54 | Země teď na chvíli zprůhlední. Je to jen ilustrace, aby bylo vidět dovnitř. | Sníh a krajina zprůhlední. Pod nohama kamenný plášť, uprostřed jádro, nápis „ilustrace“. | `zeme:pruhledna` |
| 1:01 | Neutrina od Slunce vlétají do Země uprostřed Tichého oceánu. Proletí kamenným pláštěm, vnějším jádrem z tekutého železa a znovu pláštěm, až k tobě. | Tenká světlá čára od Slunce přes Tichý oceán, plášť a vnější jádro až k posluchači. | `zeme:cesta` |
| 1:13 | Je to jedenáct tisíc kilometrů a neutrino je urazí za necelé čtyři setiny vteřiny. |  |  |
| 1:20 | Hluboko v plášti si všimni dvou tmavých míst. Ještě se k nim vrátíme. | Dvě rozlehlé tmavé oblasti u dna pláště (pod Afrikou a pod Tichým oceánem) krátce zesílí. | `zeme:mista` |
| 1:26 | A daleko za Zemí je Slunce. V neutrinech je z něj vidět jen střed. | Za průhlednou Zemí místo kotouče Slunce jen malá svítící koule – oblast, kde neutrina vznikají. | `neutrina:pohled` |
| 1:32 | Vznikají tam, kde se spojují atomová jádra. Většina z nich má ale tak málo energie, že z nich snímek nesložíš. |  |  |
| 1:41 | Fotit budeme jen ta silná. Je jich asi jedno z dvanácti tisíc a vznikají jen v samém středu Slunce. | Svítící koule se zmenší na jasné jádro v jejím středu. | `neutrina:silna` |

**Zdroje:** [Dziewonski a Anderson (1981), PEPI 25, 297: model Země PREM – vnější jádro z tekutého železa do 3 480 km od středu, vnitřní pevné do 1 221 km](https://doi.org/10.1016/0031-9201(81)90046-7) · [Yuan a kol. (2023), Nature 623, 95: dvě rozlehlé oblasti u dna pláště (pod Afrikou a Tichým oceánem) jako možné zbytky planety Theia – hypotéza](https://www.usgs.gov/publications/moon-forming-impactor-a-source-earths-basal-mantle-anomalies) · [Giunti a Laveder (2003): Essential Solar Neutrinos – kde ve Slunci vznikají jednotlivé druhy neutrin (bór 8 jen v samém středu) a jejich energie](https://arxiv.org/abs/hep-ph/0301276) · [Tok neutrin u Země spočtený z výkonu Slunce: dvě neutrina na každých 26,2 MeV, tedy asi 65 miliard na centimetr čtvereční za sekundu (shoda s měřením: Borexino 2018)](https://www.nature.com/articles/s41586-018-0624-y) · [Vinyoles a kol. (2017), ApJ 835, 202: standardní modely Slunce B16 – kolik neutrin z bóru 8 má přilétat (4,5 až 5,5 × 10⁶ cm⁻² s⁻¹ podle složení)](https://arxiv.org/abs/1611.09867)

## Nádrž pod horou (1:50–2:57)
**K čemu scéna je:** Velký detektor a jeho poměr: miliarda miliard neutrin za vteřinu, dvacet dva zachycená za den. Posluchač tipuje.  
**Funkce:** F-NEU-04, F-SLU-06

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 1:50 | Jenže neutrino proletí i fotoaparátem. Potřebujeme větší. | Let nad zimním Japonskem k zasněžené hoře. | `zeme:0` `let:kamioka` |
| 1:55 | Japonsko, kilometr pod horou. V dole tu stojí nádrž s padesáti tisíci tunami čisté vody. | Podzemní sál, válcová nádrž vysoká přes čtyřicet metrů. | `detektor:sk` |
| 2:02 | Na jejích stěnách je přes jedenáct tisíc čidel. Ve tmě čekají na záblesk. | Pohled dovnitř: stěny posázené kopulemi čidel, tma. | `detektor:uvnitr` |
| 2:09 | Každou vteřinu nádrží proletí asi miliarda miliard neutrin ze Slunce. |  |  |
| 2:15 | Kolik z nich nádrž za den zachytí? Zkus to odhadnout. *(čeká na posluchače)* | Čtyři možnosti: milion, tisíc, sto, dvacet. | `tip:den` |
| 2:29 | Skoro všechna proletí bez povšimnutí. Jen občas se jedno srazí s elektronem ve vodě. |  |  |
| 2:36 | Elektron vyletí rychleji, než se ve vodě šíří světlo, a vyšle kužel slabého modrého světla. | Krátký modrý kužel, na stěně se rozsvítí kroužek čidel. | `detektor:zablesk` |
| 2:44 | Na stěně se z něj rozsvítí kroužek. Podle něj se dá poznat, odkud neutrino zhruba přiletělo. |  |  |
| 2:52 | Takových záblesků od Slunce zachytí asi dvacet dva. Za celý den. |  | `tip:vysledek` |

**Zdroje:** [Kamioka Observatory, ICRR Tokio: Super-Kamiokande (1 000 m pod zemí v dole Mozumi, 50 000 tun vody, od dubna 1996)](https://www-sk.icrr.u-tokyo.ac.jp/en/about/outline/) · [Super-Kamiokande, Hosaka a kol. (2006), Phys. Rev. D 73, 112001: detektor, čidla, Čerenkovův kužel, směr elektronu s přesností asi 25° při 10 MeV](https://arxiv.org/abs/hep-ex/0508053) · [Super-Kamiokande (2024), Phys. Rev. D 109, 092001: 65 443 neutrin ze Slunce za 2 970 dní (asi 22 za den), tok bóru 8 2,31 × 10⁶ cm⁻² s⁻¹, den a noc zvlášť](https://arxiv.org/abs/2312.12907) · [Tok neutrin u Země spočtený z výkonu Slunce: dvě neutrina na každých 26,2 MeV, tedy asi 65 miliard na centimetr čtvereční za sekundu (shoda s měřením: Borexino 2018)](https://www.nature.com/articles/s41586-018-0624-y)

## Pět set nocí (2:57–3:51)
**K čemu scéna je:** Snímek vzniká před očima z jednotlivých neutrin. Poctivě: falešné tečky a rozmazání.  
**Funkce:** F-NEU-05, F-NEU-01

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 2:57 | Ta nádrž je teď tvůj fotoaparát. Každé zachycené neutrino přidá do snímku jednu tečku. | Hledáček míří dolů skrz dno nádrže. Čítač: noci, tečky. | `snimek:start` |
| 3:05 | Fotíme jen v noci, když je Slunce pod obzorem. Chceme přece Slunce o půlnoci. |  |  |
| 3:12 | První noc. Pár teček, nic víc. |  | `snimek:noci=1` |
| 3:15 | Po měsíci tečky houstnou. |  | `snimek:noci=30` |
| 3:17 | Tečky rozházené po celém snímku jsou falešné. Mají je na svědomí radioaktivita a kosmické záření, které proniká i pod horu. | Falešné tečky krátce zablikají jinou barvou. | `snimek:falesne` |
| 3:28 | Pět set nocí. *(ticho)* | Čítač letí, z teček se vynoří skvrna. | `snimek:noci=500` |
| 3:31 | A je tu. Slunce o půlnoci, složené z neutrin. |  |  |
| 3:35 | Je rozmazané. Detektor pozná směr každého neutrina jen s přesností asi pětadvaceti stupňů. | Pro srovnání malý kroužek velikosti skutečného Slunce na obloze. | `snimek:meritko` |
| 3:43 | Proto je ta skvrna mnohem větší než Slunce na obloze. Ale je to ono, snímek Slunce skrz celou Zemi. |  |  |

**Zdroje:** [Super-Kamiokande (2024), Phys. Rev. D 109, 092001: 65 443 neutrin ze Slunce za 2 970 dní (asi 22 za den), tok bóru 8 2,31 × 10⁶ cm⁻² s⁻¹, den a noc zvlášť](https://arxiv.org/abs/2312.12907) · [Super-Kamiokande, Hosaka a kol. (2006), Phys. Rev. D 73, 112001: detektor, čidla, Čerenkovův kužel, směr elektronu s přesností asi 25° při 10 MeV](https://arxiv.org/abs/hep-ex/0508053) · [NASA APOD 5. 6. 1998: Neutrino Sun – snímek Slunce z neutrin, 500 dní měření Super-Kamiokande](https://apod.nasa.gov/apod/ap980605.html)

## Něco nesedí (3:51–4:18)
**K čemu scéna je:** Zvrat: neutrin je necelá polovina, a to od prvního měření.  
**Funkce:** F-NEU-05

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 3:51 | Jenže něco nesedí. |  |  |
| 3:54 | Kolik neutrin má ze Slunce přilétat, fyzici spočítali z modelu Slunce. Na snímku jich je necelá polovina. | Vedle snímku jeho dvojník, jak měl podle výpočtu vypadat: víc než dvakrát jasnější. | `snimek:ocekavani` |
| 4:02 | A chyba fotky to není. Neutrina ze Slunce chybějí od roku 1968, kdy je začali chytat v dole v Jižní Dakotě. |  |  |
| 4:12 | Ať je potom lidé chytali jakkoli, vždycky jich bylo méně, než mělo být. |  |  |

**Zdroje:** [Vinyoles a kol. (2017), ApJ 835, 202: standardní modely Slunce B16 – kolik neutrin z bóru 8 má přilétat (4,5 až 5,5 × 10⁶ cm⁻² s⁻¹ podle složení)](https://arxiv.org/abs/1611.09867) · [Super-Kamiokande (2024), Phys. Rev. D 109, 092001: 65 443 neutrin ze Slunce za 2 970 dní (asi 22 za den), tok bóru 8 2,31 × 10⁶ cm⁻² s⁻¹, den a noc zvlášť](https://arxiv.org/abs/2312.12907) · [Davis, Harmer a Hoffman (1968), Phys. Rev. Lett. 20, 1205: první měření neutrin ze Slunce v dole Homestake (Jižní Dakota) – méně, než mělo být](https://doi.org/10.1103/PhysRevLett.20.1205)

## Dva podezřelí (4:18–5:12)
**K čemu scéna je:** Detektivka: nesprávný podezřelý (Slunce) a ten pravý (neutrina), oba se jménem a rokem.  
**Funkce:** F-NEU-05

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 4:18 | Kdo za to může? Podezřelí jsou dva: Slunce, nebo neutrina. |  |  |
| 4:23 | Fyzik William Fowler v roce 1972 podezíral Slunce. Navrhl, že se jeho jádro možná nedávno promíchalo a na čas hřeje méně. | Slunce v hledáčku pomalu slábne. | `snimek:slabne` |
| 4:33 | Dva jiní astronomové dokonce tvrdili, že se to stává každých pár set milionů let. A že by to vysvětlilo i doby ledové. |  |  |
| 4:43 | Světlo by nás nevarovalo. I kdyby jádro hřálo méně, povrch by svítil stejně ještě miliony let. |  |  |
| 4:51 | Druhým podezřelým jsou neutrina. Fyzik Bruno Pontecorvo napsal už v roce 1967, že se cestou mohou měnit na jiný druh. |  | `snimek:0` |
| 5:01 | Detektor by pak zachytil jen polovinu. Napsal to dřív, než kdokoli neutrina ze Slunce změřil. |  |  |
| 5:09 | Kdo z nich má pravdu? |  |  |

**Zdroje:** [Fowler (1972), Nature 238, 24: What Cooks with Solar Neutrinos? – dvě „zoufalá vysvětlení“, jedno z nich nedávno promíchané jádro Slunce](https://www.nature.com/articles/238024a0) · [Fowler (1978), Engineering & Science (Caltech): The Case of the Missing Solar Neutrinos – populární shrnutí: buď nové poznatky o neutrinech, nebo o Slunci](https://calteches.library.caltech.edu/372/1/neutrinos.pdf) · [Dilke a Gough (1972), Nature 240, 262: The Solar Spoon – jádro Slunce se promíchá každých pár set milionů let, doby ledové a dočasně méně neutrin](https://www.nature.com/articles/240262a0) · [Stix (2003), Solar Physics 212, 3 – pro znalce: počítá-li se místo světla teplo celého Slunce, vymění se až za asi 30 milionů let](https://doi.org/10.1023/A:1022952621810) · [Pontecorvo (1967; Sov. Phys. JETP 26, 984): kvůli přeměnám neutrin bude pozorovatelných neutrin ze Slunce dvakrát méně – citace v přehledu Bilenky (1999)](https://arxiv.org/abs/hep-ph/9908335)

## Koule v Kanadě (5:12–6:20)
**K čemu scéna je:** Vyvrcholení: posluchač sám přepíná druhy neutrin a Slunce se rozsvítí naplno.  
**Funkce:** F-NEU-04, F-NEU-06

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 5:12 | Rozhodne Kanada. Dva kilometry pod zemí, v dole na nikl, stojí koule s tisícem tun těžké vody. | Podzemní sál, průhledná koule obklopená čidly. | `let:sudbury` `detektor:sno` |
| 5:20 | Neutrina jsou totiž tří druhů. Slunce vyrábí jen jeden z nich, elektronová neutrina. |  |  |
| 5:28 | Japonská nádrž vidí hlavně tenhle jeden druh. Kanadská koule zachytí stejně dobře všechny tři. |  |  |
| 5:36 | Zkus to. Přepni na první druh. *(čeká na posluchače)* | Přepínač tří druhů neutrin. Na snímku Slunce jen elektronová. | `druhy:1` |
| 5:42 | Elektronová neutrina. Slunce svítí jen na třetinu. |  |  |
| 5:47 | Přidej druhý druh. *(čeká na posluchače)* |  | `druhy:2` |
| 5:51 | A třetí. *(čeká na posluchače)* | Slunce se rozsvítí naplno. | `druhy:3` |
| 5:57 | Žádné neutrino nechybělo. Neutrina se cestou ze Slunce jen změnila na druhy, které starší detektory skoro neviděly. |  |  |
| 6:06 | Slunci nic není. Svítí, jak má. |  |  |
| 6:10 | Bylo to v roce 2002. Za objev, že se neutrina mění, dostali v roce 2015 Nobelovu cenu fyzici z japonského i z kanadského detektoru. |  |  |

**Zdroje:** [Nobelova přednáška A. McDonalda (2015): Sudbury, 2 km pod zemí v dole na nikl, 1 000 tun těžké vody](https://www.nobelprize.org/uploads/2018/06/mcdonald-lecture.pdf) · [SNO, Ahmad a kol. (2002), Phys. Rev. Lett. 89, 011301: neutrina všech tří druhů dohromady (5,09 × 10⁶ cm⁻² s⁻¹) – tolik, kolik má Slunce posílat](https://arxiv.org/abs/nucl-ex/0204008) · [SNO, Aharmim a kol. (2013), Phys. Rev. C 88, 025501: všechny tři fáze – celkem 5,25 × 10⁶ cm⁻² s⁻¹, z toho elektronových 0,317](https://arxiv.org/abs/1109.0763) · [Nobelova cena za fyziku 2015: Takaaki Kajita (Super-Kamiokande) a Arthur McDonald (SNO) za objev oscilací neutrin](https://www.nobelprize.org/prizes/physics/2015/summary/) · [Super-Kamiokande, Hosaka a kol. (2006), Phys. Rev. D 73, 112001: detektor, čidla, Čerenkovův kužel, směr elektronu s přesností asi 25° při 10 MeV](https://arxiv.org/abs/hep-ex/0508053)

## Snímek o půlnoci (6:20–7:15)
**K čemu scéna je:** Zavřít otázku ze začátku, přidat překvapení noc × den a vystřelit Čechovovu pušku (dvě tmavá místa) jako háček na P03.  
**Funkce:** F-NEU-05, F-NEU-02

| Čas | Hlas | Obraz | Akce |
|---|---|---|---|
| 6:20 | A jsme zpátky u okna. Snímek je hotový. | Zimní okno, v rámečku hotová fotka. | `pristat:earth,50.52,15.22,hned,slunce=-62.9,od=2027-12-21,az=200,el=25,fov=62` `snimek:hotovy` |
| 6:24 | Slunce o půlnoci. Expozice pět set nocí. Foceno skrz podlahu. | Popisek pod fotkou, stejná slova. | `snimek:popisek` |
| 6:30 | A ještě jedna drobnost. V noci svítí tohle Slunce asi o tři procenta jasněji než ve dne. |  | `snimek:noc_den` |
| 6:38 | Cestou Zemí se totiž část neutrin změní zpátky na elektronová. A ta detektor vidí nejlépe. |  |  |
| 6:46 | Slunce tedy svítí i o půlnoci. Jen zespodu a dokonce o kousek víc. |  |  |
| 6:52 | A ta dvě tmavá místa hluboko v Zemi? Možná jsou to zbytky cizí planety, která do Země kdysi narazila. | Země na chvíli znovu zprůhlední, zvýrazní se obě tmavá místa. | `zeme:mista` |
| 7:00 | Při té srážce nejspíš vznikl Měsíc. Ale to je jiný příběh. |  | `zeme:0` |
| 7:06 | Neutrinový pohled na Slunce ti tu nechám, najdeš ho mezi filtry Slunce. A průhlednou Zemi na kartě Země. |  |  |

**Zdroje:** [Renshaw a kol. (2014), Phys. Rev. Lett. 112, 091805: v noci o 3,2 ± 1,1 ± 0,5 % víc neutrin než ve dne – Země část z nich změní zpátky na elektronová](https://arxiv.org/abs/1312.5176) · [Super-Kamiokande (2024), Phys. Rev. D 109, 092001: 65 443 neutrin ze Slunce za 2 970 dní (asi 22 za den), tok bóru 8 2,31 × 10⁶ cm⁻² s⁻¹, den a noc zvlášť](https://arxiv.org/abs/2312.12907) · [Yuan a kol. (2023), Nature 623, 95: dvě rozlehlé oblasti u dna pláště (pod Afrikou a Tichým oceánem) jako možné zbytky planety Theia – hypotéza](https://www.usgs.gov/publications/moon-forming-impactor-a-source-earths-basal-mantle-anomalies)

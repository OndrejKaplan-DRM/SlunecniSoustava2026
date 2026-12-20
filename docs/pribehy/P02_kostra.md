# P02 – Slunce o půlnoci (kostra)

Stav: schválená Ondřejem 18. 12. 2026 v 1:47 („Schvaluju i kostru P02. Super“). Scénář: `docs/pribehy/P02_scenar.md` (schválený 20. 12. i k namluvení), funkce se staví. Scénář opravuje větu o Fowlerovi (viz jeho poznámky). Fakta ověřená v pramenech (seznam dole).

| | |
|---|---|
| **Otázka** | Dá se vyfotit Slunce o půlnoci? Padne v první větě, odpověď zazní až na konci. |
| **Hrdina a cíl** | Posluchač s fotoaparátem. Chce snímek půlnočního Slunce. Pomůže mu neutrino, částice, která v P01 odletěla při téže srážce jako první foton. |
| **Co má posluchač v ruce** | Fotoaparát. Kolem obrazu je rámeček hledáčku a dole dvě čísla: jak dlouho snímek vzniká a kolik neutrin zatím zachytil. Nic víc. |
| **Délka** | asi 8 minut, 8 scén |
| **Pro koho** | návrh: zvídaví (dřív „znalci“) – je to detektivka a nic předem vědět nepotřebuje |

**Děj.** Zimní půlnoc u téhož okna jako v P01, sníh a hvězdy. *Vezmi si fotoaparát a vyfoť Slunce.* Kde vlastně teď je? Posluchač
ho hledá na obloze, až mu průvodkyně poradí: dolů, skrz podlahu, 63 stupňů pod obzorem. Cvak. Snímek je černý, světlo Zemí neprojde.
Neutrino ano. Země zprůhlední: pod nohama je vidět druhá strana planety, zemské jádro, dvě tmavá místa hluboko v plášti a daleko
za tím malý svítící kotouček. Ne celé Slunce, jen jeho jádro.

Teď ho zachytit. Jenže neutrino projde i fotoaparátem. V Japonsku, kilometr pod horou, stojí detektor: padesát tisíc tun vody a přes
jedenáct tisíc čidel, která ve tmě čekají na záblesk. Každou vteřinu jím proletí skoro osm set tisíc bilionů neutrin. Za celý den se
jich zachytí asi dvacet dva. Posluchač drží spoušť a každé zachycené neutrino přidá na snímek jednu tečku: den, měsíc, pět set dní.
Z teček se vynoří Slunce.

**Zvrat.** Snímek je, ale něco nesedí. Slunce na něm svítí ani ne na polovinu. A není to chyba snímku, totéž vycházelo už třicet let.
Světlo říká, že je všechno v pořádku, jenže světlo je stará zpráva. Neutrina jsou stará osm minut. V sedmdesátých letech proto fyzik
William Fowler vážně napsal, že zbývají dvě možnosti: *buď se cestou něco děje s neutriny, nebo zhasíná Slunce.* Kdyby jádro zhaslo,
na povrchu by to bylo poznat až za miliony let.

**Vyvrcholení.** Ticho, Slunce v hledáčku slábne. Pak Kanada, dva kilometry pod zemí, detektor s těžkou vodou, který jako první pozná
všechny tři druhy neutrin. Posluchač otočí přepínačem: první druh, druhý, třetí. Slunce se rozsvítí naplno. Neutrina nechyběla, jen se
cestou změnila na druh, který starší detektory neviděly. Slunci nic není, svítí, jak má.

**Rozuzlení.** Zpátky u okna. Černý snímek ze začátku je vyvolaný: *Slunce o půlnoci. Expozice pět set dní. Foceno skrz podlahu.* A ještě
jedno překvapení: v noci je tohle Slunce asi o tři procenta jasnější než ve dne. Země totiž cestou část neutrin změní zpátky.

**Co si posluchač odnese.** Jednu větu, kterou doma zopakuje („Slunce svítí i o půlnoci, jen zespodu, a dokonce o kousek víc“),
a zážitek, že i chybějící číslo může být objev.

**Háček.** Ta dvě tmavá místa hluboko v Zemi? Možná zbytky cizí planety. To je příběh o noci, kdy přibyl Měsíc (díl P03).

**Vypravěčské postupy (čtyři, víc ne):** otevřená otázka zavřená až na konci · detektivka s nesprávným podezřelým (Slunce místo neutrin)
· Čechovova puška (černý snímek a dvě tmavá místa ze začátku rozhodnou na konci) · kruh (stejné okno).

**Čím aplikace překvapí:** posluchač fotí skrz podlahu · Země zprůhlední a je vidět skrz ni na druhou stranu · snímek vzniká před
očima z jednotlivých zachycených neutrin (počítaný, ne nakreslený) · Slunce, které slábne a znovu se rozsvítí.

## Co díl potřebuje v aplikaci
Už umí: pohled z okna, zimní krajina se sněhem, půlnoc s hvězdami, proud neutrin, hodiny, tip, nitro Slunce.

| Funkce | Scéna | Velikost | Kde zůstane po dílu |
|---|---|---|---|
| F-NEU-01 Hledáček: míření (i pod obzor), spoušť, doba expozice, hotový snímek v rohu | 1, 5, 8 | střední | jen v příběhu |
| F-NEU-02 Průhledná Země: pevniny zespodu, jádro, dvě oblasti v plášti | 2 | velká | karta Země |
| F-NEU-03 Neutrinový pohled: ze Slunce zbyde jádro podle Modelu S, planety jsou skoro průhledné | 2, 3, 6, 7 | střední | filtry Slunce |
| F-NEU-04 Detektor: nádrž s čidly, tma, záblesk a kruh světla na stěně | 4 | střední | jen v příběhu |
| F-NEU-05 Snímek z teček: náhodný výběr podle přesnosti, s jakou detektor pozná směr | 5, 8 | malá | jen v příběhu |
| F-NEU-06 Přepínač tří druhů neutrin | 7 | malá | u filtru Slunce |

## Co je ilustrace a co ne
- **Z pramenů a z výpočtu:** kde je Slunce o půlnoci (zimní slunovrat, 50,5° s. š.: 63° pod obzorem) a jak dlouhá je cesta Zemí
  (11 300 km, 38 tisícin vteřiny); počet neutrin, která detektorem proletí a která zachytí (65 443 za 2 970 dní); necelá polovina
  proti výpočtu (2,34 z 5,25 milionu na cm² za vteřinu); velikost jádra; rozdíl noc × den (3,2 ± 1,1 ± 0,5 %).
- **Ilustrace, řekne se nahlas:** barva neutrin a průhlednost Země. Dvě oblasti v plášti jsou skutečné (z otřesů), jejich původ
  v cizí planetě je **hypotéza** z roku 2023.
- **Pro znalce:** rozdíl noc × den je zatím na 2,7 směrodatné odchylky („první náznak“), proto „podle měření asi o tři procenta“.
  Půlnoční snímek se skládá jen z nočních teček. Původní snímek z roku 1998 nemá jasnou licenci, proto si vlastní spočítáme a na
  původní jen odkážeme.

## Prameny
- Super-Kamiokande: [popis detektoru a měření Slunce (hep-ex/0508053)](https://arxiv.org/abs/hep-ex/0508053) ·
  [65 443 neutrin za 2 970 dní (arXiv:2312.12907, Phys. Rev. D 109, 092001)](https://arxiv.org/abs/2312.12907) ·
  [noc × den −3,2 % (arXiv:1312.5176, Phys. Rev. Lett. 112, 091805)](https://arxiv.org/abs/1312.5176)
- [NASA APOD 5. 6. 1998: snímek Slunce z neutrin, 500 dní](https://apod.nasa.gov/apod/ap980605.html)
- Fowler (1972), Nature 238, 24: [What Cooks with Solar Neutrinos?](https://www.nature.com/articles/238024a0) – „dvě zoufalá vysvětlení“;
  totéž ostřeji ve sborníku IAU: What SNU? The Case of the Missing Solar Neutrinos (rok a stranu ověřit před scénářem)
- Dilke a Gough (1972), Nature 240, 262: [The Solar Spoon](https://www.nature.com/articles/240262a0) – Slunce v přechodném útlumu
- [Nobelova přednáška A. McDonalda 2015: Sudbury, 2 km pod zemí, těžká voda](https://nobelprize.org/uploads/2018/06/mcdonald-lecture.pdf)
- Stix (2003): změna v jádru se na povrchu projeví až za miliony let (už v `zdroje.js`)
- Yuan a kol. (2023), Nature 623, 95: [dvě oblasti v plášti jako možné zbytky planety Theia](https://www.usgs.gov/publications/moon-forming-impactor-a-source-earths-basal-mantle-anomalies)

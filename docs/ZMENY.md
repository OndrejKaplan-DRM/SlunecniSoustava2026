# Přehled změn podle verzí

**Stav 24. 11. 2026 večer:** rozpracovaná verze 2.2 je na větvi `iterace-26` (z `iterace-25`, níže); 2.1 na `iterace-25`. **Stav 20. 11. 2026 večer:** větev `main` = `iterace-23b` – verze 2.0 (kandidát k vydání) **se 157 objekty na obloze**. Stránka
(`gh-pages` `2df88a7`) zůstává na stavu `iterace-24` (`89bb59b`, 2.0 kandidát se 62 objekty); zveřejnění nového stavu na stránce čeká
na Ondřejovo „ano“. Bod návratu k předchozí veřejné verzi 1.2 je větev `verze-1.2` (`1f96e61`), bod návratu před rozšířením objektů
je `iterace-24`. Soubor na vyzkoušení: `node tools/build/build_offline.mjs <výstup.html> --hi` (bez podrobných map navíc `--bez-l2`).

| Verze | Datum | Větev (poslední commit) | Vychází z |
|---|---|---|---|
| 1.2 | 13. 11. 2026 | `main` = `verze-1.2` = `iterace-13` (`1f96e61`) | — |
| 1.3 | 14. 11. 2026 | `iterace-15` (`3d63b58`) | `main` přes `iterace-14` |
| 1.4, 1.5 | 14.–18. 11. 2026 | `iterace-16` (`1f56f45`) | `iterace-15` |
| 1.6 | 18. 11. 2026 | `iterace-17` (`d991ab9`) | `iterace-16` |
| 1.7, 1.7.1 | 18.–19. 11. 2026 | `iterace-18` (`06f1a52`) | `iterace-17` |
| 1.8a | 19. 11. 2026 | `iterace-19` (`8b21072`) | `iterace-18` |
| 1.8b, 1.8c | 19.–20. 11. 2026 | `iterace-19b` (1.8b `929fe9c`, 1.8c `1f29f68`) | `iterace-19` (boční větev, objekty na obloze) |
| 1.8m | 19.–20. 11. 2026 | `iterace-21` (`b42b4c2`, 3. kolo map) | `iterace-19` (boční větev, podrobné mapy) |
| 1.9 | 19. 11. 2026 | `iterace-20` (`1e06803`) | `iterace-19` |
| 1.10 | 19.–20. 11. 2026 | `iterace-22` (`6b680c7`) | `iterace-20` + sloučené `iterace-19b` (1.8b) a `iterace-21` |
| 2.0 | 20. 11. 2026 | `iterace-23` (`829047a`), zveřejněno z `iterace-24` | `iterace-22` (1.10) + sloučené `iterace-19b` (1.8c) |
| 2.0 + objekty 157 | 20. 11. 2026 | `iterace-23b` = `main` (sloučeno 20. 11. večer) | `iterace-24` (hvězdy a další objekty na obloze; na stránce zatím není) |
| 2.1 (zkušební) | 24. 11. 2026 | `iterace-25` | `main` (2.0 se 157 objekty) |
| 2.2 (zkušební) | 24. 11. 2026 | `iterace-26` | `iterace-25` (2.1) |
| 2.2b (zkušební) | 24. 11. 2026 | `iterace-26` | 2.2 (doladění po Ondřejových připomínkách) |

Do verze 1.8a na sebe větve navazují v řadě. Verze 1.8b, 1.8m a 1.9 vznikly souběžně ve třech sešnách z `iterace-19`;
`iterace-22` je slučuje a přidává pohled z povrchu, takže obsahuje vše předchozí.

## 3.3 – rozdělaná: dvanáct grafických principů na povrchu (od 24. 12. 2026)
Větev `iterace-35` (z `iterace-34`). Ondřejovo zadání: dodržet na povrchu planet dvanáct principů (kresba, reliéf, drsnost, zastínění
koutů, měkké stíny, průsvit, zrcadlení, kaustiky, obrys světla, mlha, záře, tónová křivka ACES), kde je to fyzikálně možné. Popis
`docs/KRAJINA.md` 18.
- Látky krajiny ze skenů (skála, písek, štěrk, sníh, led, láva), stíny měkké podle velikosti Slunce, zastínění koutů, přízemní mlha
  s paprsky, záře a tónová křivka ACES.
- Moře a jezera se skutečným pobřežím: přistání u vody dosedne na nejbližší břeh, voda má dno, příboj, odraz krajiny a oblohy a síť
  světla na dně; brodit se jde po pás. Útes na Cabo da Roca, ostrůvek uprostřed oceánu, zamrzlý Bajkal v únoru.
- Titan: metanová moře Kraken, Ligeia a Punga a jezero Ontario. Io: lávové jezero Loki se žhavým okrajem.
- Krajina: krátery bez schodů, hřbety bez paprsků, Pluto bez svislých pásů, světlejší Merkur, moře bez tmavých čárek pod obzorem.
- Planety z oběžné dráhy: hory a krátery Měsíce, Marsu, Merkuru, Země, Ceres a Vesty podle skutečných výškových map; u rozhraní dne a noci
  vrhají stíny a vrcholky za rozhraním ještě svítí (dřív měl reliéf jen Měsíc a bez stínů).
- Paměť: rozbalený obrázek velké mapy se po nahrání do grafiky pustí (Země dřív držela přes 400 MB) a mapy zůstávají v rozpočtu třídy zařízení.
- Přepínač každého principu v tajném menu; stejný obraz s principem a bez něj porovná `tools/test/efekty.mjs` a tabulku princip × těleso
  změří `tools/test/principy.mjs`.

## 3.2 – zkušební: iterace kvality (23. a 24. 12. 2026)
Větev `iterace-34` (z `iterace-33`). Ondřejovo zadání: opravit chyby a amatérismy, chytlavější obrazy, intuitivnější animace a texty.
- Všech pět namluvených příběhů má obrazy přes celou obrazovku: skutečná panoramata, snímky, skeny rukou a vlastní modely místo
  krajiny z enginu, kartiček a schémat. Namluvený text se neměnil.
- Úvod, Průvodce, titulní a závěrečná karta s plakáty příběhů; jeden vzhled otázek a odpovědí; titulky v dolním pruhu kina.
- Vlastní ikonové písmo místo emoji, nápověda ve třech gestech, karty 80 těles a ukázka ovládání celými větami.
- Saturn z osvětlené strany prstenců, jména těles se vyhýbají oknům, „Průhledná Země“ jako malý samostatný modul.
- Země má skutečnou oblačnost se stíny, srovnané barvy pevniny a čistý okraj; malá mapa (telefon) se dělá z velké.
- Povrch: světlo oblohy se po sestupu přepočítá (stíny byly černé), kamera zůstává nad terénem, okna stojí vedle sebe.
- Telefon na výšku: vždy celé těleso (Saturn s prstenci), i ve výpravách a příbězích; popisky útvarů, šipek a prstenců bez překryvů.
- Města a vesnice z povrchu: skutečně vypadající fasády, střechy, ulice, náměstí s chrámem, noční okna a lampy; přílet nad střechami.
- Písečná moře: duny z výpočtu větru a písku, čeřiny, teplé stíny; přistání na hřebeni. Led jen v chladném podnebí.
- Povrchy bez vzduchu mají drobné kráterky a hrudky jako na snímcích z Apolla; Mars žlutohnědou oblohu a modrý západ podle Curiosity;
  Venuše rozpukané desky; Io skvrny síry a jinovatky; Grónsko sníh bez kamenů.
- Sledované těleso za domy: pohled se zvedne nad střechy.
- Pohled z oblaků Jupiteru, Saturnu, Uranu a Neptunu: oblačná moře spočítaná jako skutečné mraky, bouře s kovadlinou, řasy na Neptunu,
  prstence přes celou oblohu Saturnu (v noci svítí místo Měsíce).
- Soumrak na Zemi: stín Země, Venušin pás a modrá hodina podle výpočtu; města se rozsvěcují už v šeru. Azurový západ na Uranu.
- Karty úkazů přepočítané dnešním modelem (místa a trvání zatmění), opravené texty.
- Města podle Ondřejova modelu Barrandova: pokoje za okny, omšelé omítky, zaparkovaná auta, stromořadí (v teplých krajích palmy), náměstí
  s kašnou a lavičkami. Stromy vrhají stíny a zblízka jsou skutečné, na podzim barevné podle fenologických měření.
- Šestý příběh **P17 Elektron není kulička**, namluvený hlasem Katy: Orion v lednovém okně, spektroskop
  na nočním stole, Balmerův papír, elektron jako planeta, dvě štěrbiny s 10 000 elektrony, struna na kytaře, zeptej se atomu.
- Slunce ve filtrech H-alfa a 304 Å jsou skutečné snímky z jedné otočky v srpnu 2024 (síť GONG a sonda SDO): vlákna, světlé oblasti, protuberance
  a magnetické smyčky nad okrajem, pro každý směr pohledu jiné. Dřív kresba ze šumu.
- Mlhovina v Orionu je na kartě daleko 1 270 světelných let (družice Gaia), dřív 1 350; podle téže družice i šest kulových hvězdokup.
- Moře se pod Sluncem třpytí podle měření vlnek (Cox a Munk 1954): zlatý střed, stříbrné proužky klidné vody, u terminátoru oranžový.
- Stroj času je časová osa s čárou „dnes“; srovnání těles se vejde do okna a objemy jsou správně (Saturn 764 Zemí, ne 844).
- Dolní lišta, nabídka a album se vejdou do každého okna; pohyby v příbězích jsou stejně rychlé i na pomalém počítači a titulky nestojí
  přes ovládání.
- Slza stará 13,8 miliardy let: nová kapka, ve které se láme zbytek hvězdy (plakát a konec kapitoly o hvězdách). Plakáty stojí v plných řadách
  a úvod vypadá dobře i v okně přes půl obrazovky.
- Vznik Měsíce v příbězích je skutečná simulace srážky dvou světů (25 tisíc částic s vlastní gravitací), ne kresba výbuchu.
- Vroucí vrstva Slunce zevnitř je spočítané 3D proudění; let ke Slunci míjí skutečné dráhy Měsíce, Venuše a Merkuru.
- Neutronová hvězda se otáčí jako maják; granát Ernesta Rutherforda letí přesně na slova a na konci zasáhne obrazovku.
- Elektron „jako planeta“ se na chvíli změní v mosazný planetostroj, čtyřicet tisíc vodíků je skleněná miska se 40 000 nasypanými kuličkami.
- Buňka, která nikdy neumřela: ryba s nohama v zarostlé řece, mořské dno, které na konci permu před očima odumře, malý savec v jurském
  lese, který zvedne hlavu k brachiosaurům, a kos, jehož stín se protáhne v tyranosaura.
- Buňka, která nikdy neumřela: kambrické moře se zvířaty z burgesských břidlic a konec dinosaurů s kostrou T. rexe nad Triceratopsem
  (sken Smithsonian Institution), ptákem na jejím ocase a savcem, který přežil.
- Prohlídka všech příběhů v tempu skutečného hlasu: popisky drží s větou a žádný text neleží na jiném (hlídá zkouška).
- Soupis všech změn „dřív → teď“: `docs/KVALITA_3_2.md`; původ obrazů `zdroje/ILUSTRACE.md`.

## 2.5 až 3.1 – zkušební (5.–22. 12. 2026)
Podrobně v `CLAUDE.md` (Stav větví), `TODO.md` a `DECISIONS.md`: 2.5 a 2.6 Screenshoter a verze ve složce, 3.0b Výpravy vesmírem,
stromy, kameny a žluté Slunce, 3.1 vyprávěné příběhy P01, P02, P14, P15 a P16, Průvodce a nitro Slunce.

## 2.4b – zkušební: nahrávání testu se Screenshoterem (5. 12. 2026)
- Pro komentované testování: adresa `?nahravani` nebo tajné menu → „📷 Nahrávání testu“. Snímek samotným pravým Ctrl (Mac pravý
  Option) nebo tlačítkem 📷; každý snímek pípne (aby šel najít v hlasovce) a vlevo dole drobně ukáže, co a kam se uložilo.
- Ke snímku se ukládá, co aplikace ukazuje (okna, těleso, úkaz, čas modelu, povrch) a co je pod kurzorem – i části kresby
  zatmění (pás úplného zatmění, polostín 25/50/75 %, stín Měsíce, místo úkazu).
- Nástroj je samostatný a znovu použitelný: https://github.com/OndrejKaplan-DRM/Screenshoter (verze 0.1.0, kopie v `src/vendor/`).
- Dětem ani školám se samo neukáže; nic se neodesílá, ukládá se jen do počítače.

## 2.4 – zkušební: přistání a vzlet jako plynulý let, žádný odlet omylem, oslnění, Slunce odsud, moře (29. 11. 2026)
Větev `iterace-28` (z `iterace-27`).
- Přistání a vzlet jednou křivkou výšky přes obálku atmosféry (oběžná dráha → oči a zpět), plynulé předání kamer.
- Z povrchu se neodlétá omylem: let k jinému tělesu až druhým kliknutím, vzlet dvojím Esc nebo novou dávkou kolečka.
- Oslnění kolem Slunce a Měsíce; v noci Měsíc znovu svítí na krajinu (oprava).
- Zajímavosti: „Slunce odsud“ (úhel, plocha, W/m²) pro všechna tělesa.
- Moře na Zemi: odraz oblohy, hvězd a Měsíce, zlatá a stříbrná cesta; Cabo da Roca.

## 2.3 – zkušební: chůze po povrchu, zajímavosti po přistání, prstence, oblaka obrů v pohybu (25. 11. 2026)
Větev `iterace-27` (z `iterace-26`).
- Úvod v jednom sloupci: 🚀 Spustit, ▶ Ukázka ovládání, ⛶ Celá obrazovka.
- Karta: Přiblížit · Oddálit · 🛬 Přistát v jedné řadě. Dvojklik daleko přiblíží, blízko přistane v místě dvojkliku; v zaměřování
  klik na těleso přistane přesně tam; kolečkem k povrchu přistání pod kurzorem.
- Sestup z výšky (3,4 s) s pohledem dolů a závojem při přechodu; panel „co je tu jinak“ po přistání.
- Chůze: W A S D / šipky, Shift, mezerník, myš jako ve hře; tíže, led, svahy, kameny, vítr, otřesy, odlet skokem z malých těles;
  terén a kameny se staví kolem chodce po kouscích.
- Olympus Mons (vrchol a kaldera) s dalekým obzorem a oparem podle výšky; Velká rudá skvrna.
- Hvězdy a jména za terénem se nekreslí.
- Nad pólem se dráhy spojí v celé elipsy a zazáří.
- Prstence: popisek na plátně, vysvětlení pro děti i dospělé, karta a Superkarta.
- Oblaka obrů v pohybu podle větrů NSSDCA.

## 2.2b – zkušební: tlačítka přistání a vzletu, noční vidění, plošší oblaka obrů (24. 11. 2026)
Stejná větev `iterace-26`. Připomínky Ondřeje k 2.2 (22:36):

1. **Stav tlačítka přistání** odpovídá skutečnosti v kartě, v ☰ i na liště: 🛬 Přistát na povrchu → ✅ Přistát sem (míření) →
   🚀 Vzlétnout (na povrchu), i po vzletu kolečkem. **Kolečko**: u povrchu tělesa na nejbližší vzdálenosti 3 kroky dovnitř zapnou
   zaměřovací křížek, další 3 kroky přistanou; na povrchu 3 kroky ven při nejširším poli = vzlet.
2. **Noční vidění**: v noci slabé namodralé světlo jako oči přivyklé tmě, ztlumené barvy; sníh a led září víc než tmavá půda, obzor
   je vidět, hvězdy zůstanou. **Přisvětlení ☀ na povrchu funguje** (×1 až ×3,2) a po vzletu se vrátí původní hodnota.
   Slabé Slunce (Pluto) dává tmavší krajinu než dřív (asi 26 % jasu pozemského poledne místo 44 %), albedo nejvýš 0,9.
3. **Stíny terénu**: hory a hrany kráterů vrhají stín na krajinu, kameny ve stínu jsou tmavé. Regolit bez vzduchu (Měsíc, Merkur,
   planetky) stínovaný podle Lommela a Seeligera s opozičním zjasněním – Měsíc vypadá jako na fotkách z Apolla.
4. **Přistání výrazněji**: zlaté tlačítko přes celou šířku karty hned pod popisem, 🛬 na horní liště vedle Hledat, v ☰; míření
   zeleně pulzuje, na povrchu modré 🚀 Vzlétnout. Během letu nad těleso „🎯 Letím…“, při sestupu „🛬 Přistávám…“ (neaktivní). Sestup s ukazatelem výšky, zvuk brzdění; vzlet se zvukem startu.
5. **Oblačná vrstva obrů** výrazně plošší (sklon do ~8° místo přes 60°), s ojedinělými konvektivními věžemi až 40 km vysokými
   s bílými vršky a stínem (Juno: věže asi 50 × 50 km, PIA21647); pozorovatel 1,5 km nad vrstvou. Saturn, Uran a Neptun hladší (odhad).
6. Hádanka nahoře se při úzkém okně nepřekrývá s kartou (nejvýš okno − 760 px).
7. Zkoušky: `t_krajina` 50 kontrol (stavy tlačítek včetně „Přistávám…“ při sestupu, kolečko, přisvětlení a jeho vrácení, Grónsko v noci, Pluto), `pristani_snimky.mjs`.

## 2.2 – zkušební: krajina a obloha z povrchu, přistání zaměřovacím křížkem (24. 11. 2026)
Větev `iterace-26` z `iterace-25`. Do `main` ani na stránku nic. Připomínky Ondřeje k 2.1 („pohledy z těles jsou nemastné-neslané“):

1. **Mřížka na povrchu tělesa** se už nepamatuje a nenaběhne zapnutá; zapne se jen během výběru místa přistání.
2. **Tlačítko „🔭 Z povrchu“ v kartě funguje** (chyběla obsluha). Nově: kamera vyletí nad těleso, uprostřed je zaměřovací křížek
   s údaji (šířka, délka, den / noc, nejbližší známé místo), vybírá se tahem nebo ze seznamu známých míst, tlačítko „☀ Den“ otočí
   těleso k místu, kde je den; přistání ✅, Enter nebo dvojklik, zrušení ✕ nebo Esc. Po přistání se skryje karta tělesa a minimapa.
   Zpátky do vesmíru: ⬆ Vzlétnout, Esc, nebo kolečkem ven při nejširším poli (třetí krok do 1,5 s).
3. **Krajina a obloha** (`render/krajina.js`, `render/teren.js`, `render/atmo.js`, `data/krajiny.js`; podrobně `docs/KRAJINA.md`):
   obloha spočítaná z rozptylu světla v atmosféře každého tělesa (den, západ a soumrak se stínem planety, noc, lom světla u obzoru,
   zčervenalé Slunce, mizení hvězd), 3D krajina podle typu povrchu (regolit s krátery, marťanská prachová pláň, louky a lesy
   / poušť / led na Zemi podle mapy, čedičové desky pod oblaky Venuše, oblázky nebo duny na Titanu, ledové pláně, oblačné moře
   obřích planet), výškové mapy Měsíce (LOLA) a Marsu (MOLA) – Hadley Delta u Apolla 15 a Mount Sharp u Curiosity jsou na obzoru;
   osvětlení Sluncem, oblohou i planetou nad hlavou (popelavý svit Země na Měsíci, Jupiter nad Io), stíny kamenů, vzdušná perspektiva,
   expozice jako oko. Přistání v moři se posune na nejbližší pevninu. Venuše a Titan začínají pod oblaky („☁ Nad oblaka“ přepne).
4. Panel „Obloha odsud“ popisuje, co krajina ukazuje a odkud jsou data (výšková mapa nebo ilustrace) a jaké je světlo.
5. Snímky povrchů ze sond ke srovnání v `zdroje/povrchy/` (10 snímků NASA, 2,2 MB, aplikace je nenačítá).
6. Zkoušky: `tools/test/t_krajina.mjs` (34 kontrol), `tools/test/krajina_snimky.mjs` (19 pohledů); `t_povrch` upravený na nový tok
   přistání a vzlet kolečkem. Polohy těles beze změny (`test:vernost`, `test:sceny`, `test:model`).

Velikost: +2,6 MB výškových map (`dist/maps/dem`), kód +49 kB (`dist/app.js` 1 994 613 B).

## 2.1 – zkušební: atmosféry a složení, srovnání ve dvojici, pásy, pohled z povrchu, kalibrace poloh (24. 11. 2026)
Větev `iterace-25` z `main` (2.0 se 157 objekty). Do `main` ani na stránku zatím nic. Zadání Ondřeje ze 24. 11. (čtyři úkoly):

1. **Atmosféry a složení** (`src/data/slozeni.js`): u všech těles s vlastním záznamem (32) a obecně u ostatních. Dětská karta
   jednou větou (🌬️, 🪨), dospělá karta řádky Atmosféra a Složení, Superkarta oddíly Atmosféra (plyny v %, tlak, teplota,
   poznámky) a Složení a nitro (kůra, plášť, jádro po vrstvách). Země: N₂ 78,08 %, O₂ 20,95 %, **vzácné plyny 0,94 %** (argon 0,934 %),
   CO₂ 429 ppm (2026) a graf ročních průměrů Mauna Loa 1959–2025 (NOAA) s předindustriální úrovní 280 ppm.
2. **Srovnání velikostí:** původní řada zůstala; nově čipy „vedle Slunce / Jupiteru / Země / Měsíce“ a dvojice ve skutečném
   poměru s posuvníkem přiblížení a měřítkem v km (`src/ui/porovnani.js`) – vidět je obojí.
3. **Pásy planetek:** změřeno, že tečky byly stejně výrazné jako katalogové planetky, ačkoli ve skutečnosti by z takové
   vzdálenosti nebylo vidět nic (Ceres ze 7 AU nad Sluncem asi 11–12 mag, mez oka 6 mag). Tři stupně (vypnuto / nenápadně / výrazně),
   výchozí nenápadně (`src/render/belts.js`).
4. **Pohled z povrchu libovolného tělesa** – panel „📋 Obloha odsud“ (`src/ui/povrch_info.js`, `src/data/mista.js`):
   a) hvězdy nad obzorem a viditelné okem (mez podle jasu oblohy), 12 nejjasnějších pojmenovaných s polohou;
   b) osa, sklon, otočka a sluneční den, nebeský pól a „polárka“, místo (pojmenovaná místa přistání, šířka a délka);
   c) Slunce, planety a měsíce: azimut, výška, průměr, osvětlená část, jasnost, východ a západ;
   d) obzor (matematický; na Zemi výška s lomem světla), co je nad ním a co je přezářené oblohou;
   e) libovolný okamžik (UT, posuny po 10 min až dnech, místní sluneční čas);
   f) barva oblohy ve dne, u obzoru a za soumraku (ilustrace podle snímků sond);
   g) směr pohledu (azimut a výška, RA a Dec), zorné pole na šířku i na výšku, nastavení číslem;
   h) vodítka: obzorníková mřížka (stupně, minuty), rovníková mřížka J2000, ekliptika, nebeský rovník, poledník, zaměřovač se
   stupnicí a souřadnicemi pod ukazatelem, mřížka zeměpisných souřadnic na povrchu tělesa v pohledu z oběžné dráhy (🌐 v kartě).
   Dětské rozhraní: jednodušší panel (kde a jak vysoko). Panel stojí vedle lišty pohledu z povrchu a karty.
5. **Kalibrace poloh proti JPL Horizons** (podrobně `docs/VEROHODNOST.md`): rotace podle IAU 2015, zdánlivé polohy v pohledu
   z povrchu, Měsíc 26″ → 1,8″, dráhy 74 měsíců (medián 0,034°), 71 planetek a TNO; 996 náhodných případů (`npm run test:vernost`)
   a referenční scény z úkazů vyfocených sondami (`npm run test:sceny`, `docs/REFERENCNI_SNIMKY.md`). Dráhy hlavních planet beze změny
   (`npm run test:model` −1000 až 3000 prochází, Měsíc v něm 130″ → 62″).
6. **Paměť projektu v repu:** `CLAUDE.md`, `ARCHITECTURE.md` (dřív `docs/ARCHITEKTURA.md`), `DECISIONS.md`, `TODO.md`.

Opravy mimo zadání: jádro Merkuru 83 % (MESSENGER) i v zajímavostech; text „směr osy není změřen“ se už neukazuje u Země.

## Boční větev `iterace-23b`: objekty na obloze 62 → 157, hvězdy, jména bez překryvů (20. 11. 2026)
Vychází z `iterace-23` a má v sobě i zveřejněný stav `iterace-24` (`89bb59b`). V plánu dokončení bylo původně zapsáno „62 objektů je
konečný počet pro 2.0, 150 a hvězdy až po vydání“; Ondřej 20. 11. v 18:23 rozhodl jinak („cílového počtu objektů bylo dosaženo, nebo byl
překonán (preferuji) … vše pushni do hlavní větve“), takže větev je **od 20. 11. večer v `main`**. Na stránku (`gh-pages`) ani do
artefaktu nešla. Pomocné skripty výběru objektů jsou v `tools/archiv/obloha/`.
- **157 objektů** (dosud 62): **43 hvězd** a 52 dalších objektů vzdáleného vesmíru (10 mlhovin, 2 temné mlhoviny, 10 umírajících hvězd
  a pozůstatků, 17 galaxií a kup galaxií, 7 kulových a 6 otevřených hvězdokup). Fotografií 233 (dosud 108), `dist/sky/` 36,6 MB (dosud 26,4 MB).
- **Hvězdy** (nová skupina „Hvězdy“): 21 nejjasnějších hvězd noční oblohy a 22 dalších (Polárka, Mizar a Alkor, Algol, Mira, Albireo, Proxima
  Centauri, Barnardova hvězda, Thuban, Eta Carinae, Beta Pictoris, 51 Pegasi, Delta Cephei, 61 Cygni, Granátová hvězda, Tau Ceti a další).
  Poloha, jasnost a spektrální třída: katalog Hipparcos; vzdálenost se **počítá z paralaxy** (nové zpracování 2007) i s rozmezím podle chyby
  měření; kde je chyba nad 3 %, píše se „asi“, a kde jiný zdroj uvádí jinou hodnotu, je to napsané (Deneb, Alnilam, Betelgeuze, Mira…).
  U čtyř hvězd paralaxa nestačí a vzdálenost je z jiného uvedeného zdroje (Eta Carinae, VY Canis Majoris, R Sculptoris, Granátová hvězda).
  Zajímavosti: úvodní odstavce hesel anglické Wikipedie a stránky snímků ESO a ESA. U 16 hvězd je i snímek z archivu ESO, ESA nebo NASA (u některých kresba nebo snímek okolí, je to v popisku),
  u všech výřez okolí z mapy hvězd NASA SVS (vykresleno z katalogů, není to fotografie – je to napsané v popisku).
- **Jména bez překryvů.** Jméno, které se nevejde těsně ke kroužku, se zkusí na osmi vzdálenějších místech a s kroužkem ho spojí tenká čárka.
  Engine nově zveřejňuje i obdélníky jmen hvězd (`S.skyRects`), takže se jim objekty vyhýbají. Hvězdu, kterou popisuje tlačítko
  „Jména hvězd“, tato vrstva nepopisuje podruhé. V hustých místech (střed Galaxie zdálky) se značka, která by ležela na významnějším
  objektu, nekreslí; pod ukazatelem se objekt ukáže dál. Hvězdy mají vlastní značku (plný kroužek, žlutavé kurzivní jméno).
  Jména se vyhýbají i oknům rozhraní (karta tělesa, seznam, lišty, minimapa; obdélníky oken se čtou nejvýš dvakrát za sekundu),
  takže se o okraj karty neuříznou.
- **Seznam** má hledání (jméno, označení, souhvězdí; bez háčků a čárek) a přilepené nadpisy skupin.
- **Pohled z povrchu (1.10):** natočení na objekt funguje i tam (pozorovatel se otočí, po zavření scény se otočí zpět nebo dál sleduje
  těleso); objekt pod obzorem pohled nemění. Pod denní oblohou a při ukázce úkazu vrstva mlčí.
- **Sestavení dat** (`tools/data/obloha_build.py`): na konci kontroluje, že vzdálenost každého nového objektu je doslova na některé
  z jeho zdrojových stránek (0 nálezů). Mapa hvězd NASA SVS (443 MB) se stahuje do pracovní složky, do repozitáře nejde.
- **Oprava souboru na flashku** (`tools/build/build_offline.mjs`, chyba od 1.8m): vložené soubory měly id „a“ + pořadí v soustavě
  o základu 36, takže soubor s pořadím 785 dostal id `alt` – stejné jako prvek s výškou nad tělesem – a nenačetl se. V plné verzi 2.0
  (355 MB) to je dlaždice Země úrovně 2 `2-4-20`, tady by to byl výřez u Siria. Předpona je nově `_a`. Stránky na webu se chyba netýká.
- **Zkoušky** (sandbox, po jednom): `t_obloha` počítač 51 kontrol a telefon 46, inspekce oken objektů na 18 sestavách (0 nálezů), ukázka,
  `test:fakta`, `test:model`, `t_preload`, `t_povrch` (počítač), `t_scena` (počítač), `t_ukazy` (počítač), `t_karty` – bez chyb.
  Znovu neběžely: `t_hi`, `t_l2`, `t_pasy`, `t_displej` a ostatní sestavy `t_povrch` a `t_scena` (kód, který hlídají, se neměnil).
- **Soubory:** plná verze 370 601 455 B (353,4 MiB, limit 400 MB), bez úrovně 2 map 148 088 257 B; z `file://` bez chyb a bez sítě.
- Nic z toho neběželo na skutečném zařízení; zvuk jsem neslyšela (nové zvuky nejsou).

## 2.0 – kandidát k vydání: všechny souběžné větve v jednom stromu (20. 11. 2026)
Sloučeno: `iterace-22` (1.10 = 1.9 + 1.8b + 1.8m se všemi třemi koly map + pohled z povrchu) a `iterace-19b` po 1.8c (`1f29f68`:
objekty na obloze podruhé – 62 objektů, nenápadné kroužky, bublina, scéna objektu). Konflikty jen v textech: číslo verze
v `dist/index.html`, tabulka v tomto souboru, popis `ui/obloha.js` v `ARCHITECTURE.md` (dřív `docs/ARCHITEKTURA.md`); `dist/app.js` sestaven znovu.
Zdrojáky (`src/render/engine.js`, `src/ui/obloha.js`) se sloučily samy; hlídka 1.10 „objekt pod obzorem při pohledu z povrchu“
v `obloha.js` přežila přestavbu 1.8c (ověřeno v kódu). Nové funkce v 2.0 nejsou – jen sloučení, číslo verze a regrese.
- **Regrese na sloučeném stromu** (`aed264d`, sandbox Chromium + swiftshader, po jednom): ukázka 3 běhy, `test:fakta` 201 těles,
  `test:model` 120 okamžiků, Prettier (po přeformátování dvou testů), `t_preload`, `t_karty` (pět kliknutí myší přeskočeno – 3,5 snímku/s),
  `t_hi` 11/11, `t_l2` 22 kontrol, `t_obloha` počítač 45 kontrol a telefon, `t_pasy`, `t_scena` 287, `t_povrch` 199, `t_ukazy` počítač,
  `t_displej` – bez chyb. `t_okna`: 5 nálezů v jednom běhu, všechny stejné (notebook 1280, dětské rozhraní: `#mission` přes `#card`),
  opakování na téže sestavě 0 nálezů – nestabilní, příčina neověřená (pravděpodobně délka náhodné hádanky nebo okamžik měření).
- **Soubor na flashku** 339,2 MiB (355 667 582 B, 2 572 souborů, limit 400 MB); v sandboxu připraven za 8,6 s, paměť stránky 604 MB,
  po přiblížení k Měsíci 1 000 MB, 0 požadavků ven, 0 chyb.
- **Zveřejnění 20. 11. 2026** (větev `iterace-24` = `iterace-23` + tato úprava; `main`, stránka, artefakt – se souhlasem autora
  z 20. 11. 01:01): `render/l2.js` pozná kopii webu bez složky `maps/l2` – po třech chybějících dlaždicích bez jediné načtené se úroveň 2
  vypne (`L2.slots = 0`) a přednačítání skončí u první chybějící. Artefakt proto jde bez 2 016 dlaždic (159 MiB) a zblízka ukazuje
  velké mapy; stránka a soubor na flashku mají dlaždice všechny. Sonda: 1 dotaz po startu, 3 u Měsíce, pak žádný; `t_l2` 22 kontrol,
  `t_hi` 11/11, `t_povrch` (počítač) 49 kontrol bez chyb.

## 1.10 – sloučení tří větví a pohled z povrchu tělesa
Sloučeno: 1.9 (mizející dráhy, scéna úkazu), 1.8b (19 objektů na obloze) a 1.8m (podrobné mapy úrovně 2). Konflikty jen ve třech
čekaných souborech (`dist/app.js` – znovu sestaven, číslo verze v `dist/index.html`, tabulka v tomto souboru); zdrojáky se sloučily samy.
Větev map se během práce posunula (2. kolo: pyramida dlaždic 8k/16k/32k, `55150f4`); sloučena podruhé téhož večera, konflikt jen
v `dist/app.js` a v `docs/VYDANI.md`. Soubor na vyzkoušení tím vzrostl ze 194 MiB na zhruba 300 MiB
(samotný stupeň 32k Země a Měsíce má 68 MiB). Limit velikosti souboru je od 19. 11. 2026 večer 400 MB (dřív 250).
Třetí kolo map (`b42b4c2`: reliéf Měsíce z LOLA jako pokus, polární záře podle WMM2025) sloučeno 20. 11. po půlnoci, konflikt jen v `dist/app.js`.
- **Pohled z povrchu** (`ui/povrch.js`, `render/engine.js`; vzor: „Telescope mode“ v NASA Eyes): tlačítko „🔭 Z povrchu“ v kartě tělesa
  a v ☰ postaví pozorovatele na místo, nad kterým kamera právě stojí (u Země i tlačítko „📍 Praha“). Tahem se rozhlíží, kolečkem nebo
  dvěma prsty se mění zorné pole od 75° po 0,25° (dalekohled). Lišta `#surf` ukazuje zeměpisnou polohu, směr pohledu (světová strana,
  výška nad obzorem), výšku Slunce, zorné pole a nabídku „Najít na obloze…“ (těleso se pak sleduje, i když běží čas). Esc nebo
  „⬆ Vzlétnout“ vrátí kameru na oběžnou dráhu přímo nad místo. Funguje v obou rozhraních a na všech tělesech kromě Slunce.
- **Co je skutečné a co zjednodušené:** směry a výšky těles nad obzorem, jejich úhlové velikosti, fáze a denní pohyb oblohy počítá
  model (kontrola: Slunce z Prahy 20. 11. 2026 v 11:02 UT je 20,1° vysoko těsně za jihem – shoda s výpočtem z deklinace). Zjednodušení:
  zem je rovina v barvě tělesa bez terénu, obzor je ideální (bez hor a bez lomu světla ve vzduchu, ten u obzoru zvedá tělesa asi o 0,5°),
  barva denní oblohy Země a Marsu je ilustrace (přechod podle výšky Slunce, bez výpočtu rozptylu). Venuše, Titan a plynní obři dostanou
  upozornění, že skutečný výhled tam takový není (mraky, opar, žádný pevný povrch). Na tělesech bez vzduchu jsou hvězdy vidět i ve dne;
  oko oslněné povrchem by jich vidělo méně.
- **Vzduch:** přepínač „🌫 Vzduch“ (Země, Mars) zapíná denní oblohu – se vzduchem přes den hvězdy ustoupí, bez něj je obloha černá.
  Denní obloha je vrstva `#skyair` mezi 3D plátnem a 2D vrstvou (`mix-blend-mode: screen`), síla v `S.skyDim`.
- **Obzor:** tělesa, objekty na obloze, supernovy a odlesk objektivu pod obzorem se nekreslí a nejdou vybrat. Drobná tělesa (planetky,
  komety, sondy) nemají na obloze jméno, dokud nejsou vybraná nebo nejsou zapnutá všechna jména; trpasličí planety až při poli pod 20°.
- **Zatmění „Z místa“** (`ui/udalosti.js`): čtvrtý pohled u zatmění Slunce a Měsíce postaví pozorovatele do místa z karty a sleduje
  Slunce (pole 3,4°) nebo Měsíc (2,8°); táhlo času ukáže průběh. Při úplném zatmění obloha ztmavne a vyjde koróna. Model má pás
  úplného zatmění posunutý až o desítky km, proto se pozorovatel posune tak, aby pohled odpovídal katalogu NASA; o kolik, píše legenda
  („stojí pozorovatel v modelu o 55 km vedle“). Lištu pohledu z povrchu tu nahrazuje karta úkazu.
- **Engine:** `S.surf` (místo, směr, zorné pole, sledované těleso, posun středu), `S.setSurf`, `S.subPoint`, `S.surfDir`,
  `S.surfBasis`, `S.fov`; proměnné zorné pole kamery (`setFov`), těleso pod nohama se nekreslí, dráhy jsou schované;
  událost sběrnice `surf`. Odlet (`flyTo`, `jump`) pohled z povrchu ukončí.
- Test `tools/test/t_povrch.mjs` (počítač, telefon na výšku i na šířku, tablet; 199 kontrol).

## 1.9 – mizející dráhy a úkaz jako samostatná scéna (inspirace: NASA Eyes on the Solar System)
Podklad: 54 snímků NASA Eyes a 58 snímků verze 1.7.1 od autora (19. 11. 2026). Limit velikosti souboru nově 250 MB (dřív 100); verze 1.9
velikost nemění.
- **Mizející dráhy** (`render/engine.js`, `core/sim.js`): dráha je stopa – nejjasnější těsně za tělesem, proti směru pohybu slábne
  a těsně před tělesem je nejslabší. Směr oběhu je tak vidět i při zastaveném čase. `orbitSamples(…, ph)` vrací ke každému vzorku „stáří
  stopy“ 0–1, čára má průhlednost po vrcholech (`vertexColors`, atribut `color` se čtyřmi složkami). Dlouhé a otevřené dráhy (komety)
  slábnou 60 let do minulosti. Platí pro planety, měsíce i malá tělesa, v obou rozhraních. Přepínač ☰ → „Dráhy: stopa / celá čára“
  (`S.orbFade`, pamatuje se v `s200of`).
- **Úkaz jako scéna** (`ui/udalosti.js`): výběr ze seznamu úkaz rovnou ukáže (dřív bylo potřeba ještě „Ukázat“). Po dobu ukázky nese
  `<body>` třídu `uksh` a engine množinu `S.evSet`: ustoupí karta tělesa, hádanka, přepínač filtru Slunce, pásy planetek, sondy, orientační
  šipky a jména těles, která k úkazu nepatří; zúčastněná tělesa mají kroužek a zvýrazněné jméno. Sbalení karty do proužku vrátí běžnou scénu.
- **Časová osa úkazu:** táhlo přes celé okno úkazu se značkou vrcholu, čas ve světovém čase (UT) a údaj „12 min před vrcholem“;
  ▶ přehrává od začátku nebo od táhla, druhý stisk zastaví, ◉ skočí na vrchol.
- **Zatmění Slunce:** pásma částečného zatmění 0 / 25 / 50 / 75 % (podíl průměru Slunce zakrytý Měsícem) jako stopa válce kolem osy stínu
  na zeměkouli (u obzoru se protahují, kde válec Zemi míjí, vede obrys po hranici dne a noci), pás úplného zatmění ve skutečné šířce podle
  poloměru stínu z katalogu NASA, popisek „100 % · stín Měsíce“.
- **Pohledy na zatmění** (vzor „Select your view“): Slunce – nad místem, zpoza Měsíce (Měsíc v popředí, Země za ním, kužel stínu),
  Země a Měsíc shora ve skutečném poměru (kužel plného stínu, vějíř polostínu, šipka ke Slunci); Měsíc – od Země (kružnice plného stínu
  a polostínu Země ve vzdálenosti Měsíce) a Země a Měsíc shora.
- **Rámování:** scéna úkazu se skládá do volné plochy vedle karty (na telefonu a na tabletu na výšku odshora dolů nad kartou či vedle ní).
  `setCam`, `setCamOver`, `aimDir` dopočítají polohu kamery a pootočení pohledu tak, aby zadaný směr vyšel na zadané místo obrazu
  (kamera nezná náklon kolem osy pohledu). Průlet Apophisu už nemíří pod dolní lištu; u blízkých průletů je vzdálenost napsaná na spojnici.
- **Seznam úkazů:** nahoře „Nejbližší úkaz“ podle dnešního data.
- **Ukázka ovládání:** kapitola o drahách vysvětluje stopu; kapitola o úkazech u zatmění přepne i na pohled zpoza Měsíce.
- Test `tools/test/t_scena.mjs` (počítač, telefon na výšku i na šířku, tablet; 287 kontrol).

## 1.8c – objekty na obloze podruhé: nenápadné kroužky, scéna objektu, 62 objektů
Limit velikosti souboru nově 400 MB. Cílový počet objektů podle zadání je asi 150 (včetně výrazných hvězd); tato verze jich má 62.
Přestavba podle připomínek k 1.8b („velká karta vypadá jako vložená wikipedie“, „ať to neruší“, „málo objektů“).
- **Nenápadně.** Tři režimy v seznamu: Vypnuto · Nenápadně (výchozí) · Stále vidět. V nenápadném režimu se po startu nic nekreslí;
  objekt se prozradí, až na něj najede ukazatel (zlatavý kroužek a jméno, funguje i v kině). Slabé přerušované kroužky se jmény se
  ukážou spolu se souhvězdími; při prvním zapnutí souhvězdí jednou krátké vysvětlení. Jméno si hledá místo kolem kroužku (pod, nad,
  vpravo, vlevo) tak, aby nepřekrylo jiné jméno objektu, tělesa, hvězdy ani souhvězdí; když místo není, zůstane jen kroužek a jméno
  se ukáže pod ukazatelem. K tomu engine nově zveřejňuje obdélníky už nakreslených jmen (`S.labRects`, `S.skyRects`; dva řádky
  v `engine.js`). Objekty, které na naší fotce vidět nejsou, mají jen malý kroužek bez jména.
- **Klik = bublina** se jménem, druhem a vzdáleností přímo u objektu a tlačítkem „Přiblížit“. Okno „malá karta“ zaniklo.
- **Dvojklik (nebo „Přiblížit“, nebo klik v seznamu) = scéna objektu.** Hlavní rozhraní ustoupí, obloha ztmavne, kroužek se rozroste
  do fotografie: uvnitř je nejdřív zvětšený (tedy rozostřený) výřez z naší fotky natočený podle skutečné polohy, který se prolne do
  snímku z velkého dalekohledu – „zaostření“. Teprve pak přijdou texty: druh a souhvězdí, jméno, jedna věta, dlaždice (vzdálenost,
  velikost na obloze, jasnost, souhvězdí) a tři záložky: *Co to je* · *Kde to je* (celá obloha s vyznačeným místem, výřez z naší fotky,
  viditelnost z Česka spočítaná z polohy, logaritmická stupnice vzdáleností) · *Zdroje*. Pod fotografií popisek s autorem a pás náhledů;
  klik na fotografii ji roztáhne přes celou plochu. Šipky listují mezi objekty, Esc zavře. Zavřením se fotografie vrátí do kroužku,
  rozhraní se objeví tak, jak bylo, a pohled se vrátí tam, kde byl před natočením na oblohu. Okna „velká karta“ a „zvětšená fotografie“
  zanikla; scéna není okno, ale režim (třída `ds-stage` na `<body>`).
- **62 objektů** (dřív 19), 108 fotografií, 26,4 MB v `dist/sky/` (i s náhledy a výřezy). Přibylo 11 galaxií (M 33, M 81, M 82, M 51,
  Sombrero, M 87 se snímkem stínu černé díry, Centaurus A, M 83, NGC 253, Tykadla, Stephanův kvintet), 12 zářících mlhovin (Tarantule,
  Trifid, Omega, Plamen, Běžící kuře, Kočičí tlapka, Humr, Kreveta, Kužel, Racek, Bublina, Thorova přilba), temná mlhovina Dýmka,
  nová skupina „Umírající hvězdy a jejich pozůstatky“ (Krabí, Řasová, Prstencová, Činka, Helix, Kočičí oko, Motýlí), 6 kulových
  a 6 otevřených hvězdokup. U každého objektu údaj `vid`: 2 = na naší fotce dobře vidět (20 objektů), 1 = slabě (17), 0 = není vidět (25);
  scéna to říká otevřeně („kroužek ukazuje místo, kde leží“).
- **Zdroje:** vzdálenost a údaje v textu nových objektů jsou ze stránek použitých snímků (pole „Distance“ a popis snímku v archivech
  ESO, ESA/Hubble, ESA/Webb); kde se zdroje liší, karta uvádí oba údaje. Odstavce „kde je na obloze“ psané z hlavy zmizely: viditelnost
  z Česka a měsíc večerní viditelnosti se teď počítají z polohy objektu a jsou tak označené.
- **Vyřazeno pro chybějící zdroj vzdálenosti:** Kolo od vozu, Webbovo první hluboké pole, Jižní prstencová mlhovina, pozůstatek
  supernovy v Plachtách, Hubbleovo ultrahluboké pole, M 24. Nenašla jsem použitelný snímek: Kalifornie, Srdce, Čarodějnická hlava,
  Kosatec, IC 1396, Jesličky, M 6.
- **Kód:** `src/ui/obloha.js` přepsán (stále soběstačný). Zkouška `t_obloha.mjs` přepsána (na počítači i na telefonu, včetně otevření
  všech 62 objektů ze dvou míst), v `t_okna.mjs` nová trojice stavů (seznam, bublina, scéna) a proměnná `OKNA=obl_` pro měření jen
  vybraných oken.
- **Neověřeno:** animace přiblížení jsem viděla jen na zastavených snímcích; dvojí ťuknutí na dotyku emulace nestihne (zkouší se
  cesta přes tlačítko „Přiblížit“); u M 87 a Stephanova kvintetu je údaj o vzdálenosti jen v textu stránky, ne v poli „Distance“.

## 1.8b – objekty na obloze (mlhoviny, hvězdokupy, galaxie)
Limit velikosti souboru nově 250 MB včetně grafiky. Jen dospělé rozhraní (`obloha` v `src/core/flags.js`).
- **Co to je:** fotka Mléčné dráhy za planetami ukazuje i objekty daleko za Sluneční soustavou. Nová vrstva pojmenuje 19 z nich –
  jen ty, které jsou na naší fotce (2048 × 1024 bodů) opravdu vidět: Velké a Malé Magellanovo mračno, galaxie v Andromedě, mlhoviny
  v Orionu, Carina, Laguna, Orlí, Severní Amerika, Rozeta, mračna u ρ Ophiuchi, Koňská hlava, Uhelný pytel, střed Galaxie,
  Omega Centauri, 47 Tucanae, Plejády, Dvojitá hvězdokupa v Perseu, M 7 a M 11.
- **Ovládání:** ☰ → „Objekty na obloze“ otevře seznam a zapne jména a kroužky na obloze (po startu jsou vypnuté, aby obloha nebyla
  přeplácaná). Klik na jméno nebo kroužek = malá karta, dvojklik = velká karta. V seznamu klik = karta a pohled na objekt.
  „Ukázat na obloze“ natočí pohled tak, aby objekt nebyl za tělesem ani pod kartou (na telefonu přijde nad kartu), „Zpět k tělesu“
  vrátí původní pohled. Kroužek má skutečnou úhlovou velikost objektu (nejméně 8 bodů).
- **Velká karta** („něco jako Wikipedie objektu“): nahoře výřez z naší oblohy s kroužkem a hlavní fotografie, pod nimi tabulka údajů
  (druh, vzdálenost, souhvězdí, poloha, velikost na obloze, jasnost) s odkazem na zdroj u každého čísla, tři krátké odstavce (co to je,
  co je na fotkách, kde je na obloze), další fotografie a seznam zdrojů. Klik na fotografii ji zvětší. Odkazy se otevírají v novém
  okně; aplikace sama z internetu nic nenačítá.
- **Data:** 40 fotografií (ESO, ESA/Hubble, ESA/Webb – CC BY 4.0; jeden snímek NASA/JPL – volné užití s uvedením autora), zmenšené na nejvýš 1280 bodů, WebP, 11,2 MB
  v `dist/sky/`. Poloha, velikost a jasnost z katalogu OpenNGC, vzdálenosti a zajímavosti z tiskových zpráv a popisů snímků
  (u každého objektu vyjmenováno). Vše staví `python3 -I tools/data/obloha_build.py`; původ a licence: `zdroje/OBLOHA.md`.
- **Poctivě:** naše fotka oblohy má 0,18° na bod, takže výřez „na naší obloze“ je hrubý – ukazuje, kde objekt je, ne jak vypadá.
  U čtyř objektů (M 16, Dvojitá hvězdokupa, M 7, M 11) karta neuvádí úhlovou velikost, protože údaj OpenNGC se výrazně liší od jiných
  katalogů a druhý zdroj jsem neověřila. U Velkého Magellanova mračna na telefonu je pohled po „Ukázat na obloze“ vzhůru nohama
  (objekt leží 5° od jižního pólu ekliptiky a má přijít nad kartu; jinak to geometrie kamery nedovolí).
- **Kód:** celé v `src/ui/obloha.js` (styly, okna, položku nabídky i odstavec nápovědy si modul vkládá sám), data `src/data/obloha.json`.
  Mimo modul jen: `ui.js` (+2 řádky: `api.pops`, `api.actions`), `main.js` (+3), `flags.js` (+1), `build_offline.mjs` (+1),
  `dist/index.html` (jen číslo verze na dvou místech). Test `tools/test/t_obloha.mjs` (počítač a telefon), tři nová okna v `t_okna.mjs`.
- **Sloučení s větví 1.9:** nové soubory kolidovat nemohou. Čekaný konflikt: číslo verze v `dist/index.html` (dva řádky – vzít „1.9“),
  tabulka nahoře v tomto souboru a `dist/app.js` (výstup sestavení: nevybírat ručně, po sloučení zdrojáků pustit `./build.sh`).
  Kdyby větev 1.9 měnila seznam `POPS` nebo objekt `api` v `ui.js`, stačí zachovat řádky `pops: POPS` a `actions: act`.
- **Zkouška sloučení (19. 11. 2026 večer, jen místně, nic se neposlalo):** `iterace-19b` + `iterace-20` (verze 1.9, `1e06803`) v oddělené
  pracovní kopii – konflikty přesně ve třech čekaných souborech (`dist/index.html` 2 řádky s číslem verze, tabulka v tomto souboru,
  `dist/app.js`); zdrojáky se sloučily samy. Po `./build.sh` na sloučeném stromu prošly `t_obloha` (počítač, telefon), `t_scena`
  (287 kontrol), `t_ukazy desk` a `t_okna` (notebook 1366, iPhone na šířku). S `iterace-21` (mapy úrovně 2, `4f019b2`) zkoušeno jen
  `git merge-tree`: tytéž tři soubory. Při otevřené kartě úkazu se jména objektů na obloze nekreslí (ukázka úkazu má scénu pro sebe).

## 1.8m – podrobné mapy zblízka (úroveň 2) a strategie načítání
Samostatná linie „grafika povrchů“ vedle 1.9 (dráhy a úkazy na `iterace-20`); limit souboru 250 MB, od 2. kola 300 MB, od 3. kola 400 MB
(celkem po sloučení všech větví).
- **Úroveň 2 map** (`src/render/l2.js`, `src/data/l2.json`, `dist/maps/l2/<id>/`): dlaždice 1024 px z primárních mozaik 16 384 px (Země,
  Měsíc, Mars, Merkur, Pluto) a 8 192 px (Venuše, Europa, Ganymed, Callisto, Vesta, Enceladus, Dione, Iapetus) – 13 těles, 1 120 dlaždic,
  71 MB. Načítají se jen pro těleso v ohnisku a jen ty, na které se díváš (13 × 9 paprsků z kamery; dlaždice je potřeba, kde by se úroveň 1
  roztahovala). V grafice jeden atlas: 8 míst (32 MB) v běžné třídě, 16 (64 MB) ve výkonné, nic v úsporné a na telefonu. Shader úroveň 2
  prolne jen tam, kde se zvětšuje (texel ≥ pixel), takže bez zmenšenin nevzniká zrnění; nová dlaždice se prolne za 0,3 s.
- **Výroba** (`tools/maps/l2_resize.mjs`, `tools/maps/make_l2.py`): přenos detailu na stávající velkou mapu – barvy zůstávají, přibývá jen
  kresba; zmenšená úroveň 2 dává zpět úroveň 1, při doostření nic neblikne. Podrobnosti a zdroje v `zdroje/MAPY.md`.
- **Mars:** nová kresba z Viking MDIM 2.1 (232 m); přepsána i velká mapa 4096 px – výrazně ostřejší i na střední vzdálenost.
- **Ostřejší úroveň 1** (2048 → 4096 px): Dione, Iapetus, Rhea, Tethys, Triton.
- **Načítání předem:** běžná třída zařízení připraví na úvodu podrobně Zemi, Měsíc a Mars (dřív Zemi a Měsíc), výkonná k nim Jupiter a Saturn.
  Webová verze si 20 s po startu v klidu (nelétá se, neběží ukázka) stáhne do mezipaměti dlaždice Země, Měsíce a Marsu; nic se nerozbaluje.
- **Země zblízka:** mraky (jen 2048 px) se nad podrobnou pevninou ztenčí o polovinu.
- **Nápověda:** jeden odstavec o doostření zblízka.
- **Test** `tools/test/t_l2.mjs`: zdálky nic, zblízka dlaždice, telefon nic, snímky před/po, chyby stránky.
- **2. kolo (po Ondřejově zkoušce na notebooku 19. 11. večer):**
  - **Pyramida dlaždic** 8k → 16k → 32k (`maps/l2/<id>/<z>-<řádek>-<sloupec>.webp`, `l2.json` = nejjemnější stupeň): stupeň 8k navazuje
    na úroveň 1 a odstranil rozmazané pásmo mezi úrovní 1 a 16k (Měsíc z 2 000 km, Merkur z 3 400 km, Mars). Shader prolíná stupně
    od hrubého k jemnému; chybí-li jemná dlaždice, ukáže se hrubší. Atlas 12 míst (50 MB) v běžné třídě, 24 (101 MB) ve výkonné.
    Index 32 × 28 (všechny stupně nad sebou). Předem se ve webové verzi stahují stupně 8k a 16k (32k až podle potřeby).
  - **Země 32k** z Blue Marble NG 500 m (8 dlaždic 21 600²) a **Měsíc 32k**: barva SVS 16k, nejjemnější kresba z LROC WAC 100 m
    (krátery menší než asi 1 km se stínem; γ 0,6; barvy SVS sladěné s velkou mapou). Úroveň 2 celkem 159 MB (dřív 71).
  - Výběr dlaždic počítá se zúžením texelu k pólům (shader je tam ukáže až zblízka) – u pólů už nezabírají místa v atlasu zbytečně.
  - **Noční světla Země** 8192 × 4096 (Black Marble 2016, jeden kanál R8) místo 2048 px – načítají se s velkou mapou Země.
  - Nástroje: `tools/maps/l2_tiles.py` (stupně, převod starých názvů), `make_l2.py` píše pyramidu (`L2_L1`, `L2_Q2`).
  - Test `t_l2.mjs`: stupně v `S.l2.state().lv`, pohled `…:noc` pro noční světla, snímky `<id>_<n>_L1|L2.jpg`.
  - Soubor na flashku s `--hi`: 298,2 MiB (312,7 MB, 2 293 souborů); v sandboxu připraven za 4,8 s, paměť stránky 637 MB,
    po přiblížení k Měsíci 815 MB, 0 požadavků ven, 0 chyb.
  - Test ukázky `tut.mjs`: první běh čeká, až úvod zmizí a ukázka běží (start s přednačtením trvá v sandboxu asi 4 s; padal i na `9fe1848`).
- **3. kolo (19. 11. 2026 v noci):**
  - **Reliéf Měsíce (pokus):** sklony terénu z výškové mapy LOLA 128 px/° (`maps/hi/moon_relief.webp`, 5760 × 2880 ×2, 5,4 MiB),
    načítají se s velkou mapou Měsíce; shader podle nich nakloní normálu – u terminátoru krátery a pohoří podle skutečného Slunce.
    Doplňkové mapy k velké mapě obecně (`EXTRA` v `engine.js`: světla Země, reliéf Měsíce).
  - **Polární záře Země** se středem v geomagnetickém pólu podle WMM2025 (80,79° s. š., 72,76° z. d.; dřív 80,6° s. š., 107° z. d.).
  - Test `t_l2.mjs`: pohled `id:výška:term` (Slunce nízko), z výšky nad 1 R se dlaždice nečekají (velká mapa se ještě neroztahuje).
  - Soubor na flashku 305,4 MiB (320,2 MB, 2 294 souborů); v sandboxu paměť stránky 653 MB, po přiblížení k Měsíci 964 MB, 0 chyb.
- Soubor na flashku s `--hi` obsahuje i úroveň 2 (180 MB; `--bez-l2` ji vynechá). Data jsou nově v neaktivních prvcích
  `<script type="text/x-s200">` a `window.S200_ASSETS` je Proxy (src/core/asset.js beze změny): po otevření v sandboxu 503 MB paměti
  stránky místo 618 MB se starým způsobem (1.8a s 81 MB: 406 MB), halda JavaScriptu 30 MB místo 381 MB. Starý způsob: `--json`.

## 1.8a – zobrazení na všech zařízeních, delší ukázka, pásy planetek
Limit velikosti souboru nově 100 MB (dřív 110).
- **Inspekce oken** (`tools/test/t_okna.mjs`): 18 sestav (notebooky 1366–1920 px, zvětšení systému 125–300 %, monitor QHD a 4K, malé okno,
  iPhone SE a 14 na výšku i na šířku, Android, iPad, iPad Pro, tablet Android) × dospělé a dětské rozhraní × 11 oken. Měří okna mimo obrazovku,
  uříznutý obsah, velikost a dostupnost zavíracích tlačítek, překryvy (kromě záměrných: okna uprostřed a nabídka leží nad vším)
  a visící okna. Výsledek posledního běhu je v projektovém dokumentu k verzi.
- **Visící okna:** každý přelet (událost `fly` na sběrnici) a tah do vesmíru zavře okna, která zakrývají pohled (nápověda, porovnání,
  Stroj času, seznam úkazů, album, nabídka ☰; na telefonu i seznam těles a deník). Karta úkazu se při přeletu a na Esc sbalí do proužku.
- **Okna mimo obrazovku:** výšky oken se počítají z `var(--vh)` (na telefonu `100dvh`) a dělí měřítkem rozhraní `var(--bk)` – seznam úkazů
  a nabídka ☰ už na velkém monitoru a na iPadu nepřetečou pod dolní okraj.
- **Překryvy:** seznam těles končí nad minimapou a nad lištou měsíců; seznam úkazů a Stroj času končí nad minimapou; deník zúží lištu těles
  místo toho, aby ji zakryl; v okně do 900 px se hádanka a údaj o výšce schovají pod otevřeným oknem vlevo; na tabletu na výšku karta úkazu
  schová kartu tělesa.
- **Dotyk:** zavírací tlačítka 40 bodů (dřív 22–27); okna na telefonu jsou neprůhledná a nic pod nimi neprosvítá; iPhone a iPad už nedovolí
  zvětšit celou stránku dvěma prsty na okně (`gesturestart`, `touch-action: pan-x pan-y`).
- **Telefon na výšku:** tlačítko rozhraní bez popisku, údaj o výšce se nepere s lištou nástrojů, oznámení je pod hádankou.
- **Telefon na šířku:** měsíce a tělesa v jedné řadě (víc místa pro vesmír), karta úkazu vlevo na celou výšku, úvodní obrazovka se vejde.
- **Prohlížeč bez WebGL 2:** místo černé obrazovky srozumitelná zpráva.
- **Ukázka ovládání** (`src/ui/tutorial.js`): asi 2 minuty, 14 kroků. Každá kapitola si sama připraví pohled: zrychlení času se dívá na planetu
  s měsíci z odstupu, přisvětlení na noční stranu Měsíce nebo Merkuru, dráhy a pásy na celou soustavu shora; filtry Slunce se na konci vrátí
  na bílé světlo. Pokročilé kapitoly (Superkarta, přehrání úkazu, porovnání velikostí, „Kde jsem?“, kino, hledání) se střídají: jedna
  v právě zapnutém rozhraní, jedna v druhém. `S200.ui.tut.start([kapitoly])` vynutí plán pro testy.
- **Pásy malých těles** (`src/render/belts.js`): hlavní pás planetek (2 600 teček, Kirkwoodovy mezery) a Kuiperův pás (1 900 teček: klasický
  pás, plutina, rozptýlený disk). Ilustrace: vidět jen v přehledu soustavy, zblízka se vytratí, nejdou vybrat, jeden popisek na pás,
  vysvětlení při prvním spatření, vypínač v nabídce ☰. Test `tools/test/t_pasy.mjs`.
- **Ikona** aplikace převzatá z autorova projektu Kosmická výprava (`dist/icon.svg`, `dist/icon-180.png` pro plochu telefonu).
- `npm test` má tři běhy (náhodný plán, všechny pokročilé kapitoly, dětské rozhraní) a hlídá, že ukázka doběhne a uklidí po sobě.
- Poznámka: iPhone a iPad neumějí spustit místní soubor HTML s JavaScriptem – na zařízeních Apple běží aplikace jen z webové adresy.

## 1.7 – televize a rozšířená plocha
- Telefonní a tabletové rozložení dostane jen zařízení s dotykem a bez myši (`src/ui/mobile.js`). Počítač ho sám nedostane;
  okno menší než 1100 × 560 bodů má zmenšené počítačové rozhraní (`--bk` 0,5–1).
- Strop počtu vykreslovaných bodů podle kvality 0–2: 1,7 / 2,6 / 4,4 Mpx (`PX_BUD` v `src/render/engine.js`).
- Kvalita se po výrazné změně okna vrací na nejvyšší a umí se sama zvednout (nejdřív 40 s po snížení, nejvýš třikrát).
- Prahy pro podrobnou mapu a pro povrch Venuše se řídí i výškou okna; po obnovení grafického kontextu se podrobné mapy zase povolí.
- Hlídač změny velikosti okna a zvětšení systému (každých 0,7 s) pro přetahování mezi monitory.
- Podrobné mapy smí i tablet a dotyková tabule, pokud zařízení není v úsporné třídě (`S.hiTab`).
- Zvuk prostředí tělesa do 35 s úplně utichne a přiblížení ho znovu nespustí; Venuše bez pilového tónu.
- Test `tools/test/t_displej.mjs`.
- 1.7.1: mobilní prohlížeč je telefon vždy (i když hlásí pero jako jemný ukazatel); výška karty se ve zvětšeném i zmenšeném rozhraní počítá s měřítkem, takže dlouhá karta na 4K nezajede pod dolní lištu.

## 1.6 – připomínky z notebooku (13 bodů)
- Úvod: volba rozhraní se použije až při startu, úvod má vždy dospělý vzhled; tlačítko celé obrazovky.
- Dospělé rozhraní: otáčení bez omezení i přes pól; při průchodu přesně nad nebo pod soustavou probliknou dráhy planet (`S.poleFx`, pokus).
- Dětské rozhraní: v liště všechny měsíce se skutečnou mapou, kružnice od tělesa při každém příletu, vrácené kino, bez Stroje času.
- Karta Slunce: poznámka, že Slunce je bílé a proč je ze Země žluté.
- Superkarta se zavře kliknutím mimo ni a při výběru jiného tělesa; karta úkazu se sbalí po 2 minutách nebo při kliknutí na těleso.
- Položka „Rozložení: … (auto / ručně) · změnit“ místo „Zobrazení“; nová ikona (tmavý Saturn na světlém poli).

## 1.5 – pohodlí na velkém displeji
- Karta tělesa: plná výška i v zobrazení tablet na širokém okně, řádek Blíž / Dál stále vidět, ikona s prstenci nezakrývá název.
- Okna vlevo nepřekrývají proužek s úkolem; album neprůhledné; šipky orientačních bodů pod horní lištou.
- Souhvězdí: stupeň 2 (čáry bez jmen) má tenčí a slabší čáru.
- Velká obrazovka se zvětšením v systému se zvětšuje jen mírně.

## 1.4 – uzavírání
- Registr funkcí `src/core/flags.js` a přepínač `?dev` (viz `README.md`).
- Úkazy na obloze jen v dospělém rozhraní; zatmění Slunce (10 karet) podle Besselových elementů NASA; ověřené historky; karta Kirchovy komety vyřazena.
- Superkarta tělesa (pětiklik na název, ikonu v liště nebo těleso; jen dospělé rozhraní).
- Chytré načítání: třídy zařízení (`src/core/device.js`, `?trida=usporna|bezna|bohata`), konzole na úvodu, podrobné mapy předem jen když to zařízení stihne.
- Podrobná mapa Země (NASA Blue Marble Next Generation, `tools/maps/make_earth.py`).
- Hudba: delší pauzy, útlum při dlouhém běhu. Dětské rozhraní: méně drah, popisků a nástrojů.

## 1.3 – úkazy a přednačtení
Kalibrovaný model −1000 až 3000, souhvězdí ve třech stupních, 32 karet úkazů, supernovy, úvod s lištou a přednačtením,
pět stupňů drah. Podrobnosti: `docs/VEROHODNOST.md`, `docs/UDALOSTI_KANDIDATI.md`.

## Neověřeno na skutečných zařízeních (stav 19. 11. 2026)
Verze 1.5–1.7 viděl autor jen na notebooku Dell Inspiron 15 (1.4, 1.5) a na Lenovu s televizí (1.6). Oprava pro televizi (1.7)
je ověřená jen v emulaci. Zvuk se ladí naslepo podle popisu.

## Archiv TODO: podrobné seznamy hotových úkolů a regrese 2.1–2.4 (přesunuto z `TODO.md` 5. 12. 2026)

### Iterace 28 → verze 2.4 (větev `iterace-28` z `iterace-27`, 29. 11. 2026)
Zadání Ondřeje (29. 11. 00:07): 1/ z povrchu se příliš snadno „oddisociuje“ (špatné kliknutí, pohyb myší) – přistání i odlet
zoptimalizovat, jednotné časování, animace i manévrování, ne každé jiným systémem; vzor: přistání na Zemi v Oliverově
Planetce 8 (plynulý let obálkou atmosféry, mění se rozptyl a barva oblohy, červené paprsky při východu a západu, Slunce
a Měsíc stejně velké); přepoužít i vodu (odraz hvězd a Měsíce, zlatá a stříbrná cesta). 2/ Slunce a Měsíc jsou na obloze
malé („jen větší hvězdy“), z Merkuru je Slunce „prcek“ – kolikrát průměr, plocha, W/m²; dát do zajímavostí pro všechna tělesa.

#### Hotovo
- [x] 1 – přistání i vzlet po jedné křivce výšky (`ui/prechod.js`): oběžná dráha rychleji, atmosférou pomaleji, poslední metry
      zpomaleně; kamery si pohled předají ve výšce 0,8 % poloměru (60 m–25 km) kolmo nad místem se stejnou orientací obrazu;
      pohled se zvedá k obzoru podle výšky (z několika km je vidět obzor, barva oblohy a opar). Přistání 5,5 s, vzlet 4,8 s
      (tatáž křivka pozpátku), během přechodu se vstup ignoruje. Terén při sestupu sahá až k obzoru z výšky předání.
- [x] 1 – žádný odlet omylem: dvojklik na zem nic, klik na jiné těleso (obloha, lišta, seznam, Enter) ho na obloze ukáže
      a sleduje – letět až druhým kliknutím do 6 s; Esc nejdřív zavře panely, vzlet až dvojí Esc; kolečko ven vzlétne až novou
      dávkou po pauze (dávka, která na nejširší pole dojela, ne; kroužek průběhu); totéž kolečko dovnitř u povrchu; podržení
      levého tlačítka se zamčenou myší už nevzlétá.
- [x] 2 – změřeno: aplikace kreslí Slunce ve skutečné velikosti (Země 0,53° = 5 bodů při poli 68° a výšce 700 b., Merkur 1,49°
      = 15 bodů). „Prcek“ dělá široké zorné pole a chybějící oslnění. Přidáno oslnění (rozptyl v oku ~1/θ², síla podle expozice,
      barva podle vzduchu, v dalekohledu slábne a je vidět kotouč se skvrnami): Merkur 1,8, Země 1,1, Pluto 0,47.
- [x] 2 – Měsíc v noci září (podle podílu na osvětlení krajiny); oprava chyby: světlo Měsíce se násobilo propustností vzduchu
      ke SLUNCI, takže v noci Měsíc vůbec nesvítil.
- [x] 2 – řádek „☀️ Slunce odsud“ v zajímavostech pro všechna tělesa: úhel, kolikrát širší/užší, kolikrát větší/menší plocha,
      W/m² (1 361 / d²; NSSDCA) a rozsah během oběhu; Venuše a Titan: kolik projde oblaky.
- [x] Voda podle Planetky 8: moře na Zemi s vlnkami, Fresnelovým odrazem oblohy, hvězd a Měsíce, zlatou a stříbrnou cestou
      (GGX, Cox–Munk); u pobřeží stojíš na skále nad vodou, chodec do moře nevejde; tmavé moře podrobné mapy se už nebere za les;
      nové místo Cabo da Roca (útesy nad Atlantikem, pohled na západ).
- [x] Zkouška `t_24` (12 kontrol); `t_krajina` (50), `t_23` (16), `t_povrch`, `t_obloha` upravené na nový vzlet a gesta.

#### Regrese 2.4 (29. 11. 2026, po jednom)
- [x] `tut`, `test:fakta`, `test:model`, `test:vernost`, `test:sceny`, `t_krajina` (50), `t_povrch` (203, upraveno na dvojí Esc,
      gesto kolečka a let napodruhé), `t_preload`, `t_karty`, `t_pasy`, `t_obloha`, `t_scena` (287), `t_l2` (12), `t_okna` (0 nálezů),
      `t_23` (16), `t_24` (12), `t_hi` (11/11) bez chyb.
- [ ] `t_displej` – dál jen dřívější `tv_400: podrobná mapa mercury se nenačetla` (stejně jako v `main`).

#### Neuděláno / zbývá
- [ ] Barevný přechod oblohy při sestupu je jen v pohledu z povrchu (od výšky předání); orbitální pohled nad 25 km je dál
      „kosmický“ (atmosféra jako okraj planety). Země z výšky 5–20 km je jednolitá (mapa ~10 km na bod).
- [ ] Odraz okolí ve vodě (břehy, kameny) není – jen obloha, hvězdy a Měsíc; příboj a pěna z Planetky nejsou.
- [ ] Voda jen na Zemi (jezera Titanu ne).
- [ ] Oslnění: tvar a síla nastavené podle vzhledu (rozptyl ~1/θ² z paměti, neověřeno); na telefonu neověřeno.
- [ ] Zvuk startu a brzdění neslyším.

### Iterace 27 → verze 2.3 (větev `iterace-27` z `iterace-26`, 25. 11. 2026 v noci)
Zadání Ondřeje (25. 11. 02:24 a 02:31): 1/ úvod pod sebou („Spustit“, „Celá obrazovka“, Ukázka ovládání); 2/ Přiblížit / Oddálit /
Přistát v jedné řadě, dvojklik daleko = přiblížit, blízko = přistát v místě dvojkliku, křížek = přesné místo kliknutím, kolečkem
k povrchu = přistání, kolečkem ven = odlet; po přistání zajímavosti (přednost má to nejzajímavější, v záloze teplota, tlak,
složení, tíže, úniková rychlost); Olympus Mons s vyvýšeným obzorem; Velká rudá skvrna; hvězdy a souhvězdí nesmí prosvítat
terénem; Venuše – při přistání vidět kus povrchu; 3/ chůze po povrchu jako Quake 3 (tíže, rychlost chůze, kolize s kameny,
poryvy, klouzání, vrávorání, otřesy, vibrace), levné stíny, plynulé „sklouznutí“ do pohledu z očí, cíl 120 snímků/s na Lenovu
T460; 4/ nad pólem se dráhy na okamžik spojí v celé elipsy a zazáří; 5/ „věnečky“ = prstence: vysvětlit (dětem #ELI10), karta,
Superkarta, aby šly zacílit; 6/ oblaka obrů v pohybu (rychlost a směr větru, turbulence, barva, odlesk, vlnění) levným trikem.

#### Hotovo
- [x] 1 – úvod v jednom sloupci: 🚀 Spustit (Enter), ▶ Ukázka ovládání (U), ⛶ Celá obrazovka; text bez lámání do „schodů“.
- [x] 2 – řada karty Přiblížit · Oddálit · 🛬 Přistát (stavy 🎯 Letím… / ✅ Přistát sem / 🛬 Přistávám… / 🚀 Vzlétnout);
      dvojklik: daleko přiblíží, blízko (výška ≤ 1,25 R) přistane v místě dvojkliku; křížek sleduje myš, klik = přistání přesně
      tam (dřív jen střed); kolečkem k povrchu = přistání pod kurzorem (dřív nejdřív křížek); kolečko ven = vzlet (beze změny).
- [x] 2 – panel „co je tu jinak“ po přistání (`data/zajimavosti.js`): tři nejzajímavější věci podle místa a okamžiku (není
      povrch, modrý západ na Marsu, Slunce jen jako hvězda, planeta na obloze, Země z Měsíce, měsíce nad obzorem, polární
      záře, Olympus…) a řádek teplota · tlak · plyny · tíže · únik; větry z NSSDCA. Zmizí po 18 s.
- [x] 2 – Olympus Mons: místo „vrchol (21,2 km)“ a „okraj kaldery“, terén až k obzoru (do 700 km), opar podle výšky, obloha
      z výšky místa, tmavší strmé svahy; Velká rudá skvrna jako místo na Jupiteru (−22°, −94°).
- [x] 2 – hvězdy, jména a souhvězdí za terénem se nekreslí (`S.under`, profil obzoru `horizonEl`); Venuše: pohled po přistání
      2° nad obzor (vidět kus povrchu).
- [x] 3 – chůze (`ui/chuze.js`): W A S D / šipky, Shift běh, mezerník skok; myš se zamkne klikem až po prvním kroku (pravé
      tlačítko skok, levé podržet 0,7 s = vzlet, Esc myš uvolní). Tíže tělesa (šouravý krok, klokaní poskoky), led (setrvačnost),
      svah nad 35° (led 18°) klouže, kameny jako válce (na nízký se vystoupí), poryvy podle hustoty vzduchu s náklonem, otřesy
      na Io, chvění při běhu, houpání hlavy, dosed po skoku; skok rychlejší než úniková rychlost = odlet (Bennu).
- [x] 3 – terén kolem chodce: po 35 m se mřížka postaví znovu kolem něj po kouscích (≤ 2 ms za snímek, celkem ~0,27 s práce
      v sandboxu), kameny kolem chodce v buňkách ukotvených v místě (do 40 m, okraj se zmenší do ztracena); levné stíny
      (mapa stínů jen při pohybu Slunce nebo chodce o 8 m).
- [x] 3 – sestup 3,4 s: kamera začne nad místem (0,8 % poloměru, nejvýš 25 km) s pohledem dolů, klesá a na konci zvedne pohled
      k obzoru; přechod z oběžné dráhy zakryje krátký závoj v barvě vzduchu (bez vzduchu tma).
- [x] 4 – nad pólem se dráhy na okamžik spojí v celé elipsy a zazáří (`uFull`), pak zase hlava a mizející ocas.
- [x] 5 – prstence (`data/prstence.js`): popisek „💍 prstence“ u prstenců na plátně (klik = vysvětlení), řádek v kartě s „co to je?“,
      dětská dlaždice, Superkarta; řídké prachové prstence nezakrývají hvězdy.
- [x] 6 – oblaka obrů v pohybu (shader terénu): kupy nesené větrem podle šířky, dvě fáze prolínání, zkroucení a drobné víry,
      vlnění výšek, reliéf do stínování, bělejší vršky, dopředný rozptyl proti Slunci.
- [x] Zkouška `t_23` (15 kontrol), `t_krajina` podle nového chování kolečka.

#### Regrese 2.3 (25. 11. 2026, po jednom)
- [x] `tut`, `test:fakta`, `test:model`, `test:vernost`, `test:sceny`, `t_krajina` (49), `t_povrch` (203; mez pohledu dolů je nově −86°,
      sledované těleso pod obzorem dál nejvýš −20°), `t_preload`, `t_karty`, `t_pasy`, `t_obloha`, `t_scena` (287), `t_l2` (12),
      `t_okna` (0 nálezů), `t_23` (16), `t_hi` (11/11) bez chyb.
- [ ] `t_displej` – dál jen dřívější `tv_400: podrobná mapa mercury se nenačetla` (stejně jako v `main`).

#### Neuděláno / zbývá
- [ ] 120 snímků/s na Lenovu T460 v sandboxu ověřit nejde (softwarové kreslení 3–18 snímků/s). Změřeno: přestavba terénu ≤ 2 ms
      za snímek (nejdelší kousek ~10 ms před zjemněním, po zjemnění neměřeno na zařízení), kameny kolem chodce 0,5 ms.
- [ ] Chůze na telefonu a tabletu (jen rozhlížení tahem) – neuděláno, nebylo výslovně v zadání.
- [ ] Stromy na Zemi jen kolem místa přistání (chodec od nich odejde).
- [ ] „Feel“ (síla poryvů, houpání, otřesy) a výška skoku – doladit v poslední iteraci (tabulka `FEEL` v `ui/chuze.js`).
- [ ] Zvuky kroku a skoku nejsou (volání `A.play('step')` se tiše ignoruje); zvuk v sandboxu neslyším.
- [ ] Směr větrů podle šířky (pásy) a vítr na Titanu – z paměti, neověřeno.

### Verze 2.2b (stejná větev `iterace-26`, 24. 11. 2026 pozdě večer)
Připomínky Ondřeje k 2.2 (22:36): „docela dobré, jen doladit technické detaily“.
1. Ikona přistát / vzlétnout po přechodu kolečkem pořád nabízí „Vzlétnout“ – opravit, kolečko nezablokovat, ale dát mu smysl (zoom).
2. Přistání v noci (Grónsko) černočerné, bez obzoru, posuvník přisvětlení nereaguje; Pluto naopak „prosluněné, světlo zapečené
   do povrchu“ proti tmavé obloze. Chce zvláštní mírné noční osvětlení (jako když si oči zvyknou), vidět obzor, ledový a bílý
   povrch má v noci odrážet světlo, přisvětlení má fungovat; po vzletu vše vrátit, jak bylo.
3. Ikony „přistát“ a „vzlétnout“ lépe prodat („taháky, tohle si bude chtít vyzkoušet každý“).
4. Oblačná vrstva obrů o něco méně vertikálně členitá – podle skutečnosti (zamyslet se).
5. Udělat si snímky a otestovat stavové funkce ikon.

#### Hotovo
- [x] 1 – stav tlačítka se mění se skutečným stavem (karta, ☰, lišta): 🛬 Přistát na povrchu → ✅ Přistát sem (míření) → 🚀 Vzlétnout
      (na povrchu); i po vzletu kolečkem. Kolečko u povrchu tělesa (na nejbližší vzdálenosti, 3 kroky do 1,5 s) zapne zaměřovací
      křížek, další 3 kroky přistanou; kolečko ven na povrchu = vzlet (beze změny). Události `surfPick`, `zoomIn`.
- [x] 2 – noční vidění (`render/krajina.js`): pod úrovní osvětlení asi jako úplněk se přidá slabé namodralé světlo (adaptace oka),
      barvy se ztlumí; sníh a led v noci září víc než tmavá půda, obzor je vidět, hvězdy zůstanou. Přisvětlení ☀ na povrchu funguje
      (expozice ×1 až ×3,2) a po vzletu se vrátí původní hodnota. Pluto: expozice podle logaritmu osvětlení je strmější
      (poledne na Plutu asi 26 % jasu pozemského poledne, dřív 44 %), albedo nejvýš 0,9, led bez stínování „regolitu“.
- [x] Stíny terénu na terénu (hory a hrany kráterů vrhají stín, i kameny ve stínu jsou tmavé); regolit bez vzduchu stínovaný podle
      Lommela a Seeligera (Měsíc vypadá jako na fotkách z Apolla: světlý i při nízkém Slunci, bez tmavnutí k okraji).
- [x] 3 – tlačítko „🛬 Přistát na povrchu“ hned pod popisem v kartě přes celou šířku (zlaté), na liště nahoře vedle Hledat,
      v ☰; míření zeleně pulzuje; na povrchu modré „🚀 Vzlétnout“. Sestup s ukazatelem výšky a zvukem brzdění, vzlet se zvukem startu.
- [x] 4 – oblačná vrstva obrů výrazně plošší (sklon do ~8° místo přes 60°), ale ne plochá: ojedinělé konvektivní věže až 40 km
      vysoké a široké s bílými vršky a stínem (Juno PIA21647: věže asi 50 × 50 km vrhají stín). Pohled z 1,5 km nad vrstvou.
- [x] 5 – zkouška `t_krajina` 50 kontrol (stavy tlačítek včetně sestupu, kolečko dovnitř a ven, přisvětlení a jeho vrácení, Grónsko v noci,
      Pluto), `pristani_snimky.mjs` (5 snímků toku přistání), `krajina_snimky.mjs` (+ Grónsko v noci, s přisvětlením, Měsíc ráno, věže na Jupiteru).

- [x] Mezistavy tlačítka: během letu nad těleso „🎯 Letím…“, během sestupu „🛬 Přistávám…“ (neaktivní; klik na liště nic nepřeruší).
- [x] Hádanka nahoře se nepřekrývá s kartou ani při úzkém okně (šířka nejvýš okno − 760 px; `t_okna` našel u televize 4K se
      zvětšením 300 % překryv 26 px při dlouhé hádce – hádanka se vybírá náhodně, chyba byla skrytá i dřív).

#### Regrese 2.2b (24.–25. 11. 2026, po jednom)
- [x] `tut`, `test:fakta`, `test:model`, `test:vernost`, `test:sceny`, `t_krajina` (50/50), `t_povrch` (203/203), `t_preload`, `t_karty`,
      `t_pasy`, `t_obloha`, `t_scena` (287), `t_l2` (12), `t_hi` (11/11) bez chyb; `t_okna` po opravě hádanky 0 nálezů
      (tv4k300, nb1280, nb1366, okno900 znovu).
- [ ] `t_displej` – dál jen dřívější `tv_400: podrobná mapa mercury se nenačetla` (stejně jako v `main`).

#### Neuděláno / zbývá
- [ ] Zvuk startu a brzdění v sandboxu neslyším – ověřit na zařízení.
- [ ] Vyvýšená oblaka Neptunu (pruhy metanového ledu nad hlubší vrstvou, Voyager 2) a bouře Saturnu – jen odhad tvarů.
- [ ] Stín věží obrů jen do 70 km (pochod paprskem); při Slunci nízko nad obzorem by byl delší.

### Iterace 26 → verze 2.2 (větev `iterace-26` z `iterace-25`, od 24. 11. 2026 večer)
Připomínky Ondřeje k 2.1 (24. 11. 19:26, se snímky Merkuru z `file://`): „docela dobré, ale ne dokonalé; pohledy z těles jsou
nemastné-neslané“. Zadání:
1. **Mřížka na povrchu tělesa se nesmí zapínat sama** (naběhla zapnutá – stav se pamatoval v prohlížeči). V ukázce ji klidně ukázat.
2. **Tlačítko „🔭 Z povrchu“ v kartě nic nedělá** (funguje jen z ☰). Po kliknutí: na kouli zaměřovací křížek, uživatel vybere místo,
   při tom zapnout mřížku. Poznat, kdy chce uživatel zpátky do vesmíru (nezdržovat, nenechat hledat, jak vzlétnout).
   Po dosednutí uklidit okna, ať je jasné, že už není v kosmu.
3. **Umělý horizont z povrchu – realistický**, ne „slepý povrch koule“: pro každé těleso předpřipravený povrch, který dává smysl
   (ne uprostřed oceánu, ne skály všude, na Venuši skoro nic vidět, žádný les na Marsu, v plynném obrovi žádná kamenná krajina),
   využít mapy těles z repa, smí se stáhnout až ~15 MB další grafiky (snímky povrchu ze sond uložit do repa se zdroji),
   předpřipravená atmosféra (je/není, jak tlustá, jak rozptyluje), obloha (barva, den/noc, soumrak, lom, jak prosvítají hvězdy
   a měsíce, Slunce), polohy těles (Slunce osvětluje horizont / horní vrstvy atmosféry, hvězdy, měsíce). „Skutečně dotažené
   a plně realistické.“ Info uložit do repa, provést testy poloh.

#### Hotovo (commitnuté na `iterace-26`)
- [x] 1 – mřížka se nepamatuje, zapne se jen při výběru místa (`ui/povrch_info.js`).
- [x] 2 – tlačítko v kartě, zaměřovací křížek a přistání (`ui/pristani.js`), úklid oken po přistání, vzlet kolečkem ven.
- [x] 3 – krajina a obloha (`render/krajina.js`, `render/teren.js`, `render/atmo.js`, `data/krajiny.js`), výškové mapy Měsíce
      a Marsu (`tools/data/dem_build.py`, `dist/maps/dem`, 2,7 MB), Země podle mapy (moře → pevnina), Venuše a Titan pod oblaky.
- [x] Snímky sond `zdroje/povrchy/` (10, 2,2 MB), dokument `docs/KRAJINA.md`, CREDITS, DECISIONS, ARCHITECTURE, ZMENY, verze 2.2.
- [x] Zkoušky `t_krajina` (34 kontrol), `krajina_snimky` (19 pohledů), `t_povrch` upravený na nový tok přistání.

#### Regrese 24. 11. 2026 večer (po jednom, větev `iterace-26`)
- [x] `tut` (bez chyb), `test:fakta`, `test:model`, `test:vernost` (996 případů), `test:sceny`, `t_krajina` (34/34), `t_povrch` (203/203),
      `t_preload`, `t_karty`, `t_pasy`, `t_obloha`, `t_scena` (287), `t_l2` (12), `t_okna` (0 nálezů), `t_hi` (11/11) – bez chyb.
- [ ] `t_displej` – jen `tv_400: podrobná mapa mercury se nenačetla`, stejně jako v `main` a 2.1 (emulace televize 4×).
- [x] Soubor na flashku `SlunecniSoustava200_v2_2_iterace26.html` (`--hi`): 374 433 150 B = 357,1 MiB, 2 921 souborů; z `file://`
      bez cizích požadavků a chyb, výšková mapa Marsu i posun z moře fungují.

#### Zbývá / nápady
- [ ] Oblačné moře obřích planet vypadá spíš jako sněhové kopce (Jupiter: velká kupa před pozorovatelem) – víc tvarů, stínů a barev pásů.
- [ ] Při nízké kvalitě vykreslování (pomalé zařízení) se krajina staví řidší (méně kamenů a stromů) – stejně jako na telefonu.
- [ ] Textury půdy z fotek sond (zatím procedurální zrnitost); detailní textura pro Zemi (tráva) a Mars (štěrk).
- [ ] Stíny terénu na terénu ve větší vzdálenosti (teď stíny jen kamenů do 110 m; svahy odvrácené od Slunce jsou tmavé, ale
      hora nevrhá dlouhý stín přes pláň) – na terminátoru Měsíce by to bylo vidět.
- [ ] Mars při západu: modrá záře je, ale obloha dál od Slunce vychází světlejší a žlutější než na PIA19400.
- [ ] Země bez výškové mapy (hory jsou vymyšlené); případně ETOPO po výřezech kolem známých míst.
- [ ] Výkon na slabém telefonu ověřit na zařízení (krajina: řidší mřížka, bez stínů na `mob`).

Plán (Kristína): (a) chyby 1–2 a tok přistání; (b) obloha jako výpočet rozptylu světla v atmosféře (Rayleigh + Mie, stín tělesa
v soumraku, extinkce Slunce a hvězd) s parametry každého tělesa; (c) krajina jako 3D terén kolem pozorovatele osvětlený skutečným
Sluncem: skutečný reliéf z DEM, kde je k dispozici (Měsíc LOLA, Mars MOLA, příp. Země), jinde procedurální podle typu povrchu;
kameny, mlha, oblačné moře u obrů, zatažená Venuše a Titan; (d) detailní textury z fotek sond (NASA, volná díla) se zdroji;
(e) testy poloh, regrese, snímky proti fotkám z povrchu, dokumentace.

### Iterace 25 → verze 2.1 (větev `iterace-25`, od 24. 11. 2026)
Zadání Ondřeje (24. 11.): 1) atmosféry a složení, 2) srovnání velikostí i Slunce × Země, 3) pásy planetek příliš výrazné?,
4) pohled z povrchu libovolného tělesa (body a–h) + zkouška na 500–1000 náhodných případech + kalibrace + referenční snímky.

#### Hotovo (commitnuté na `iterace-25`)
- [x] Úkol 1 – atmosféry a složení (`src/data/slozeni.js`): dětská karta krátce, dospělá víc, Superkarta nejvíc (plyny v %, tlak,
      teplota, kůra, plášť, jádro, zdroje); Země: vzácné plyny 0,94 % (argon 0,934 %), CO₂ 429 ppm a graf 1959–2025 (NOAA).
- [x] Úkol 2 – srovnání: čipy dvojic, dvojice ve skutečném poměru s posuvníkem (`ui/porovnani.js`); původní řada zůstala.
- [x] Úkol 3 – pásy: změřeno, tři stupně, výchozí „nenápadně“ (`render/belts.js`).
- [x] Úkol 4a–h – panel „📋 Obloha odsud“ (`ui/povrch_info.js`, `data/mista.js`) včetně vodítek a mřížky na povrchu tělesa;
      dětská verze panelu; panel stojí vedle lišty.
- [x] Kalibrace: rotace IAU 2015 (`rot.json`), Měsíc (`mesic.json`, 26″ → 1,8″), 74 měsíců (medián 0,034°), 71 planetek a TNO
      (Ceres a Vesta ze Země 54′ → 5,8′), Phobos se slapovým zrychlením; dráhy planet beze změny.
- [x] Zkouška 996 náhodných případů (`npm run test:vernost`, meze 2× naměřené) a referenční scény (`npm run test:sceny`).
- [x] Referenční listy model × fotka NASA (`docs/ref/`, `docs/REFERENCNI_SNIMKY.md`): 11 scén, 6 fotek.
- [x] Soumrak na Marsu delší (do −24°) podle snímků Spirit a Curiosity.
- [x] Jádro Merkuru sjednoceno na 83 % (MESSENGER).
- [x] Verze 2.1 (zkušební) v `dist/index.html`, README, CREDITS (zdroje 2.1); `docs/ZMENY.md`, `docs/VEROHODNOST.md`.
- [x] Paměť projektu v repu: `CLAUDE.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `TODO.md`.

#### Regrese 24. 11. 2026 (po jednom, větev `iterace-25`)
- [x] `tut` (10/10, obě rozhraní), `t_preload`, `t_karty` (32 karet úkazů, 201 Superkaret), `t_pasy`, `t_scena` (287 kontrol),
      `t_povrch` (199 kontrol), `t_l2`, `t_hi` (11/11), `test:fakta`, `test:model`, `test:vernost`, `test:sceny` – bez chyb.
- [x] `t_obloha` – po úpravě testu bez chyb: test čekal natočení k prvnímu objektu nad obzorem, s rotací Měsíce podle IAU 2015
      ale padl přímo do záběru (Omega Centauri), kde se podle návrhu neotáčí; test teď bere objekt mimo záběr.
- [x] `t_okna` – 5 nálezů „#mission × #card“ jen u nb1280/děti v prvním běhu; opakovaný běh 0 nálezů v nové i původní verzi
      (šířka hádanky se mění).
- [ ] `t_displej` – `tv_400: podrobná mapa mercury se nenačetla` – **stejně padá i `main`** (`7a0831c`); emulace televize se 4× hustotou
      v sandboxu, ne změna 2.1. Ověřit na skutečné televizi.

- [x] Soubor na flashku `SlunecniSoustava200_v2_1_iterace25.html` (`--hi`): 370 768 588 B = 353,6 MiB, 2 917 souborů; z `file://`
      bez cizích požadavků a bez chyb (24. 11. 2026). Mřížka snímků a zpráva Ondřejovi odeslány.

#### Zbývá / nápady na další iteraci
- [ ] Pozorovatel na Ceres a Vestě: rozdíl rotace proti Horizons (~0,02–0,06°/rok) – zjistit, který model Horizons používá.
- [ ] Planetky: periodické poruchy od Jupiteru (zbývá ~0,1–0,5° heliocentricky u hlavního pásu); blízkozemní planetky
      po úsecích mezi průlety; Davida a Themis.
- [ ] Nepravidelné měsíce (Neso, Pasiphae, Psamathe, Themisto) a Hyperion – model se slunečními poruchami.
- [ ] Silueta Phobosu na Slunci je v modelu hnědá (přes ni se kreslí denní obloha), na fotce černá – zvážit pořadí vrstev.
- [ ] Obloha za soumraku je všude stejná (neví o směru ke Slunci) – ranní a večerní záře jen jako ilustrace.
- [ ] Telefon a tablet: snímky panelu „Obloha odsud“ (`mobshot.mjs`), nápověda k panelu.

## 3.1 (17. 12. 2026, `iterace-33` z `iterace-32`)
Vyprávěný příběh Slunce nespěchá (9 kapitol, asi 8 minut, s titulky, zatím bez hlasu) a vše, co potřeboval: řez Sluncem s prouděním,
pohled zevnitř do libovolné hloubky, zlatá nit s hrou, litr středu Slunce na kuchyňské váze, mikroskop s jednou fúzí, stínohra dějin,
zvuk Slunce z naměřených kmitů. Nástroje zůstávají v panelu Nitro Slunce. Průvodce (příběhy a 36 výprav), ☰ po oddílech, zkouška
dosažitelnosti funkcí. Oprava zlaté hodiny proti Slunci a zlaté cesty na moři, zrna na Slunci zblízka, tráva kolem chodce.
Nízké Slunce z povrchu je nejjasnější místo obrazu (dřív splynulo se zlatou oblohou), noční obloha ze Země má hvězdy, zmizely
bílé tečky na Zemi, Marsu a v Mléčné dráze.

**18. 12. 2026:** text P01 schválen a odeslán k namluvení (GitHub Actions, hlas Katy; dávka hlídá otisk schváleného textu).
Scénář P02 Slunce o půlnoci (8 kapitol, 63 replik, asi 7 minut) ke schválení – v datech jako `scenar`, díl zatím nejde pustit.

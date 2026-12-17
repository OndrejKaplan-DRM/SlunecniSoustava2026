# Příběhy – plán série

Vyprávěný průvodce aplikací (zadání Ondřeje 17. 12. 2026). Každý díl je samostatný příběh s otázkou, zvratem a rozuzlením
a v příběhu půjčí posluchači jeden nebo dva nástroje aplikace. Nástroj pak zůstane na kartě tělesa. Postup práce:
`docs/NARATIVNI_DILY.md`. Scénář dílu je přímo v datech (`src/data/pribehy/`), dokument se z nich generuje
(`node tools/pribehy/scenar.mjs`), takže se text a aplikace nemůžou rozejít.

## Pravidla série
- **Přesně a běžnou češtinou.** Pro hlavní věc dílu existující slovo (foton, neutrino), jeden název pro jednu věc, žádné
  novotvary. Přirovnání jen taková, která zná každý (štafeta, hrnec, zvon) a která sedí i fyzikálně.
- **Jedna otázka na díl.** Padne do první minuty, odpověď zazní až na konci.
- **Jeden předmět, jedny hodiny.** Posluchač má celou dobu v ruce tutéž věc a vidí tentýž údaj. Díky tomu se neztratí.
- **Tip před měřením.** Nejdřív si posluchač tipne, pak měří. Překvapení si člověk pamatuje, výklad ne.
- **Aplikace hraje také.** Rozhraní se účastní děje (vypaří se, zhasne, převrátí barvy), ale vždy z důvodu, který je v příběhu.
- **Pravda napřed.** Čísla z pramenů, výpočty ze zveřejněných modelů, ilustrace je přiznaná nahlas nebo v titulku.
- **Konec vrací na začátek.** Poslední obraz je stejný jako první, jen mu teď posluchač rozumí jinak.

## Díly
Stav: ✍ scénář hotový · 🦴 kostra · 💡 námět. Pořadí není závazné, každý díl jde pustit samostatně.

| Č. | Název | Pro koho | Otázka | Zvrat | Co aplikace ukáže poprvé | Stav |
|---|---|---|---|---|---|---|
| P01 | **Slunce nespěchá** | zvídaví | Jak dlouho k tobě putovalo světlo, které ti právě dopadlo na tvář? | Litr tvého těla vyrábí pětkrát víc tepla než litr středu Slunce | řez Sluncem, ponor do jádra, litr Slunce na kuchyňské váze, mikroskop, tip | ✍ |
| P02 | **Slunce o půlnoci** | znalci | Dá se vyfotit Slunce o půlnoci? | Dá. Dolů, skrz celou Zemi | neutrinový zrak: planety zprůhlední a svítí jen jádro Slunce | 🦴 |
| P03 | **Noc, kdy přibyl Měsíc** | zvídaví | Z čeho je Měsíc? | Z nás. Apollo přivezlo kameny, které jsou skoro k nerozeznání od pozemských | hluboký čas, srážka s Theiou, Měsíc na dosah a jeho vzdalování | 🦴 |
| P04 | **Jiskřička** | děti 5–9 | Kudy ven ze Slunce? | Ven se dostane ten, kdo se nevzteká | totéž co P01, menší a hravější; Jiskřička mluví a zlobí | 🦴 |
| P05 | **Sto dvacet sedm minut** | zvídaví | Jak dlouho vydržíš na Venuši? | Sonda měla vydržet půl hodiny, vysílala přes dvě | přistání s odpočtem, tlak a teplota na přístrojích, barvy povrchu | 💡 |
| P06 | **Pátek třináctého** | zvídaví | Co uvidíš na obloze 13. dubna 2029? | Planetka proletí blíž než družice, a nic se nestane | skutečný průlet Apophisu, obloha nad tvým městem | 💡 |
| P07 | **Šest minut tmy** | zvídaví | Proč lidé jedou za stínem přes půl světa? | Největší zážitek je to, co zmizí | zatmění 2. 8. 2027 z Luxoru v reálném čase | 💡 |
| P08 | **Kdo ukradl Saturnu prstence** | děti i dospělí | Budou tam i příště? | Zloděj je sám Saturn | detektivka: déšť z prstenců, vážení měsíců, Galileův zmatek | 💡 |
| P09 | **Nejvyšší skok ve Sluneční soustavě** | děti 5–9 | Kde bys doskočil nejvýš? | Na jednom místě se už nevrátíš | skok na deseti tělesech, závod s vlastním stínem | 💡 |
| P10 | **Dopis, který nikdo nečeká** | zvídaví | Kam letí Voyager? | Nikam. A přesto má adresu | pohled zpět na bledou tečku, čas spojení 24 hodin | 💡 |
| P11 | **Jak zvážit planetu** | znalci | Jak víme, kolik váží Jupiter, když tam nikdo nebyl? | Stačí měsíc a hodinky | vlastní měření: posluchač si hmotnost spočítá ze záběru | 💡 |
| P12 | **Barva, kterou nemá nikdo** | znalci | Jakou barvu má Slunce doopravdy? | Bílou. A hvězdy zelené nejsou, i když by měly | rozklad světla, spektrum, čáry prvků | 💡 |

Námět s nejistým faktem se před psaním kostry ověří v pramenech (P05 délka provozu Veněry 13, P06 dráha Apophisu podle
JPL Horizons, P03 izotopová podobnost měsíčních hornin).

## P02 – Slunce o půlnoci (kostra)
- **Otázka:** Dá se vyfotit Slunce o půlnoci?
- **Hrdina:** neutrino, které vzniklo při téže srážce protonů jako první foton v P01. **Cíl:** někdo ho má konečně zahlédnout.
- **Scény:** půlnoc v Praze, Slunce je pod nohama → Země zprůhlední a pod podlahou svítí jádro Slunce → neutrino letí Sluncem dvě
  vteřiny, Zemí čtyřicet tisícin vteřiny a nevšimne si toho → padesát tisíc tun vody pod horou v Japonsku čeká na záblesk
  → snímek Slunce pořízený skrz celou planetu.
- **Zvrat:** neutrin chyběly dvě třetiny. Nechybělo Slunce, ale naše představa: cestou se převlékají.
- **Pointa:** nejlepší výhled do nitra hvězdy je z dolu. **Háček:** co ještě letí skrz nás, aniž to víme?

## P03 – Noc, kdy přibyl Měsíc (kostra)
- **Otázka:** Z čeho je Měsíc? **Hrdina:** kámen z Apolla v ruce posluchače (zvážíme ho i zde, stejnou vahou jako v P01).
- **Scény:** kámen na váze a jeho podezřelá příbuznost se Zemí → hodiny zpátky o čtyři a půl miliardy let, souhvězdí zmizí
  → mladá Země bez Měsíce a cizí planeta na obloze každou noc větší → srážka (ilustrace, vlastní výpočet pohybu částic)
  → Měsíc patnáctkrát blíž, obří příliv, den trvá pár hodin → Měsíc se vzdaluje o necelé čtyři centimetry za rok.
- **Zvrat:** cizí planeta nezmizela, stojíme na ní. **Pointa:** kámen se vrátil domů.
- **Profil:** hluboký čas je scéna s nápisem „ilustrace“; žádná zatmění, souhvězdí ani rotace Pluta.

## P04 – Jiskřička (kostra, dětská podoba P01)
- **Otázka:** Kudy ven ze Slunce? **Hrdinka:** Jiskřička, která chce vidět moře a pořád do někoho vráží.
- **Scény:** narozeniny v nejteplejším pokoji na světě → tisíc dveří a za každými další → dítě jí pomáhá ťukáním → starý proton
  poradí: nespěchej → polévka, která ji vynese nahoru → velký skok tmou → moře, a v něm se zatřpytí.
- **Zvrat:** když se vzteká, vrací se zpátky; když se nechá nést, jde to. **Délka:** pět až šest minut, kratší věty, obrázkové
  přístroje (váha se slonem místo kilogramů).

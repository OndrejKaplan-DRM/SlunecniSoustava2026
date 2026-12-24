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
- **Jedna bible.** Pojmy, obsazení, metafory, obrazový jazyk a stavba dílu celé série jsou v `docs/pribehy/BIBLE.md` (návrh 20. 12. 2026).

## Díly
Stav: ✍ scénář hotový · 🦴 kostra · 💡 námět · ✔ schválil Ondřej · 🎙 namluveno · 🔧 funkce hotové, díl jde pustit. Pořadí není závazné, každý díl jde pustit samostatně.

| Č. | Název | Pro koho | Otázka | Zvrat | Co aplikace ukáže poprvé | Stav |
|---|---|---|---|---|---|---|
| P01 | **Slunce nespěchá** | zvídaví | Jak dlouho k tobě putovalo světlo, které ti právě dopadlo na tvář? | Litr tvého těla vyrábí pětkrát víc tepla než litr středu Slunce | řez Sluncem, ponor do jádra, litr Slunce na kuchyňské váze, mikroskop, tip | ✍ ✔ 18. 12. · 🎙 20. 12. |
| P02 | **Slunce o půlnoci** | zvídaví | Dá se vyfotit Slunce o půlnoci? | Snímek vyjde, ale Slunce na něm svítí jen na necelou polovinu: něco se děje s neutriny, nebo zhasíná? | focení skrz podlahu, průhledná Země, snímek skládaný z jednotlivých neutrin | ✍ ✔ 20. 12. · 🎙 20. 12. |
| P03 | **Noc, kdy přibyl Měsíc** | zvídaví | Z čeho je Měsíc? | Z nás. Apollo přivezlo kameny, které jsou skoro k nerozeznání od pozemských | hluboký čas, srážka s Theiou, Měsíc na dosah a jeho vzdalování | 🦴 |
| P04 | **Jiskřička** | děti 5–9 | Kudy ven ze Slunce? | Ven se dostane ten, kdo se nevzteká | totéž co P01, menší a hravější; Jiskřička mluví a zlobí | 🦴 |
| P05 | **Sto dvacet sedm minut** | zvídaví | Jak dlouho vydržíš na Venuši? | Sonda měla vydržet půl hodiny, vysílala přes dvě | přistání s odpočtem, tlak a teplota na přístrojích, barvy povrchu | 💡 |
| P06 | **Pátek třináctého** | zvídaví | Co uvidíš na obloze 13. dubna 2029? | Planetka proletí blíž než družice, a nic se nestane | skutečný průlet Apophisu, obloha nad tvým městem | 💡 |
| P07 | **Šest minut tmy** | zvídaví | Proč lidé jedou za stínem přes půl světa? | Největší zážitek je to, co zmizí | zatmění 2. 8. 2027 z Luxoru v reálném čase | 💡 |
| P08 | **Kdo ukradl Saturnu prstence** | děti i dospělí | Budou tam i příště? | Zloděj je sám Saturn | detektivka: déšť z prstenců, vážení měsíců, Galileův zmatek | 💡 |
| P09 | **Nejvyšší skok ve Sluneční soustavě** | děti 5–9 | Kde bys doskočil nejvýš? | Na jednom místě se už nevrátíš | skok na deseti tělesech, závod s vlastním stínem | 💡 |
| P10 | **Dopis, který nikdo nečeká** | zvídaví | Kam letí Voyager? | Nikam. A přesto má adresu | pohled zpět na bledou tečku, čas spojení 24 hodin | 💡 |
| P11 | **Jak zvážit planetu** | znalci | Jak víme, kolik váží Jupiter, když tam nikdo nebyl? | Stačí měsíc a hodinky | vlastní měření: posluchač si hmotnost spočítá ze záběru | 💡 |
| P12 | **Barva, kterou nemá nikdo** | zvídaví | Jakou barvu má Slunce doopravdy? | Bílou. A zelená pastelka se nehodí na žádnou hvězdu | pastelky a papír, zakrývání duhy, teploměr hvězd | 🦴 návrh 24. 12. ke schválení (`P12_kostra.md`) |
| P13 | **Vítr ze Slunce** | zvídaví | Fouká ze Slunce? | Vítr je z protonů a jader helia, stejných přísad, jaké uvařil Velký třesk | sluneční vítr na kartě Slunce, polární záře | 💡 |

Námět s nejistým faktem se před psaním kostry ověří v pramenech (P05 délka provozu Veněry 13, P06 dráha Apophisu podle
JPL Horizons, P03 izotopová podobnost měsíčních hornin).

## Velká série (bible schválená 20. 12. 2026 ve 22:30)
Ondřejovo zadání 20. 12. 2026 ve 21:47 rozšířilo sérii o pět oblouků: Největší příběh (Velký třesk, V1–V8), Uvnitř atomu (A1–A7),
Hvězdy a prvky (H1–H7), Galaxie a jiné světy (G1–G3) a Země a život (Z0–Z8; Z1 = P03). Pojmy, obsazení, metafory, obrazový jazyk,
stavbu dílu, přerušení kdykoli („Počkám na tebe“) a celou mozaiku drží `docs/pribehy/BIBLE.md`. První kostry: `V1_kostra.md`
(Slza stará 13,8 miliardy let) a `Z4_kostra.md` (Buňka, která nikdy neumřela). Kódy oblouků jsou pracovní, číslo P dostane díl,
až se začne psát scénář.

| Kód | Název | Stav |
|---|---|---|
| V1 = P14 | Slza stará 13,8 miliardy let | 🦴 ✔ 20. 12. (začátek: den po pohřbu) · ✍ ✔ 20. 12. 23:48 · 🎙 20. 12. (69 replik, řeč 6:39; `P14_scenar.md`) · 🔧 21. 12. hratelný |
| Z4 = P15 | Buňka, která nikdy neumřela | 🦴 ✔ 20. 12. (poslední věta „Ta buňka vlastně nikdy neumřela.“) · ✍ ✔ 22. 12. 17:59 a 18:21 · 🎙 22. 12. (82 replik, řeč 8:05; `P15_scenar.md`) · 🔧 22. 12. hratelný |
| A1 = P16 | Kulička na Václaváku | 🦴 ✔ 22. 12. 20:54, volby a, a, a, a (`A1_kostra.md`: otázka „Kolik prázdna je v tvé ruce?“, měřítko 10ⁿ, zlatá fólie, kostka cukru, háček na A2) · ✍ ✔ 22. 12. 21:52 · 🎙 22. 12. (74 replik, řeč 6:16; `P16_scenar.md`) · 🔧 22. 12. hratelný |
| A2 = P17 | Elektron není kulička | 🦴 ✔ 24. 12. 00:15, volby a, a, a, a podle doporučení (`A2_kostra.md`: otázka „Kde je elektron?“, spektroskop, struna, Balmer, pointa s podpisem, háček na P12) · ✍ ✔ 24. 12. 01:17 (`P17_scenar.md`, „Schvaluji P17“) · 🎙 ✔ 24. 12. 09:48 (85 replik, 2 257 kreditů, „Namluv“) · 🔧 ✔ 24. 12. |

## P02 – Slunce o půlnoci (kostra 18. 12. a scénář 20. 12. schválené, namluvený a hratelný 20. 12., `docs/pribehy/P02_scenar.md`)
Celá kostra s prameny a seznamem funkcí: `docs/pribehy/P02_kostra.md` (přepracovaná 17. 12. večer). Posluchač chce vyfotit Slunce
o půlnoci, míří dolů skrz Zemi a snímek skládá z jednotlivých neutrin zachycených v detektoru pod horou. Zvrat je skutečná
událost ze 70. let: neutrin chybělo tolik, že fyzici vážně zvažovali, jestli Slunce nezhasíná.

## P03 – Noc, kdy přibyl Měsíc (kostra)
- **Otázka:** Z čeho je Měsíc? **Hrdina:** kámen z Apolla v ruce posluchače (zvážíme ho i zde, stejnou vahou jako v P01).
- **Scény:** kámen na váze a jeho podezřelá příbuznost se Zemí → hodiny zpátky o čtyři a půl miliardy let, souhvězdí zmizí
  → mladá Země bez Měsíce a cizí planeta na obloze každou noc větší → srážka (ilustrace, vlastní výpočet pohybu částic)
  → Měsíc patnáctkrát blíž, obří příliv, den trvá pár hodin → Měsíc se vzdaluje o necelé čtyři centimetry za rok.
- **Zvrat:** cizí planeta nezmizela, stojíme na ní (Yuan a kol. 2023, Nature 623, 95: dvě oblasti hluboko v plášti mohou být její
  zbytky – hypotéza; posluchač je poprvé uvidí v P02 v průhledné Zemi). **Pointa:** kámen se vrátil domů.
- **Profil:** hluboký čas je scéna s nápisem „ilustrace“; žádná zatmění, souhvězdí ani rotace Pluta.

## P04 – Jiskřička (kostra, dětská podoba P01)
- **Otázka:** Kudy ven ze Slunce? **Hrdinka:** Jiskřička, která chce vidět moře a pořád do někoho vráží.
- **Scény:** narozeniny v nejteplejším pokoji na světě → tisíc dveří a za každými další → dítě jí pomáhá ťukáním → starý proton
  poradí: nespěchej → polévka, která ji vynese nahoru → velký skok tmou → moře, a v něm se zatřpytí.
- **Zvrat:** když se vzteká, vrací se zpátky; když se nechá nést, jde to. **Délka:** pět až šest minut, kratší věty, obrázkové
  přístroje (váha se slonem místo kilogramů).

# Vyprávěné díly – postup dalšího vývoje (od 17. 12. 2026)

Zadání Ondřeje 17. 12. 16:20 a 16:26: další vývoj stavět na vyprávěných dílech. Každý díl mluveného průvodce je příběh
(detaily, zápletka, rozuzlení, pokročilé vypravěčské postupy). **Nejdřív příběh, teprve do něj funkce, pak zkoušky.**
Nesmí to působit překombinovaně ani chaoticky a musí se to dát dosledovat. Chyby se opravují průběžně a nezapomínají se.

## 1. Pořadí práce na jednom dílu (neměnit)

1. **Kostra** (½ strany): otázka, kterou díl otevře; hlavní postava a cíl; 3–5 scén; zápletka a zvrat; vyvrcholení;
   rozuzlení; co si posluchač odnese; háček na další díl. Délka cíle (minuty) a rozpočet scén.
2. **Scénář**: repliky po větách, u každé scény časování (odhad ~11 znaků/s u hlasu Katy při rychlosti 0,95 – změřit na
   hotových nahrávkách), co je v tu chvíli vidět, kdo co dělá. Fakta jen se zdroji (`zdroje.js`); co je ilustrace, říct.
3. **Schválení Ondřejem** (kostra, pak scénář). Až potom se píše kód. Nenamlouvat nic neschváleného (kredity).
4. **Seznam funkcí ze scénáře**: každá scéna řekne, co potřebuje vidět a dělat. Funkce dostane číslo (`F-<téma>-NN`)
   s odkazem na díl a scénu; nejdřív hledat, co aplikace už umí, nové jen tam, kde scéna bez nového nefunguje.
5. **Profil rozhraní dílu** (oddíl 3): co je v dílu vidět a co ne, rozsah času, tělesa.
6. **Stavba a zkoušky funkcí** (každá má zkoušku otevření/zavření ×5 bez úniku a zkoušku v profilu dílu).
7. **Namluvení, zkouška celého dílu** (rychle i v reálném čase), snímky po scénách, „hotovo × neuděláno“ pro Ondřeje.

## 2. Vypravěčské postupy (výběr do kostry, ne všechny najednou)

- Začátek uprostřed děje (in medias res) a otevřená otázka, která se zavře až na konci (napětí nedokončeného).
- Čechovova puška: nástroj nebo údaj ukázaný na začátku rozhodne ve vyvrcholení (vzorek z jádra → váha → teplota).
- Pravidlo tří (tři pokusy, tři měření, třetí překvapí); střídání napětí a oddechu; tikající hodiny (zatmění za 4 minuty).
- Měřítko na lidskou míru (fotbalové hřiště, Praha, cesta autem); konkrétní čísla místo superlativů.
- Ukázat, ne vysvětlovat: obraz v aplikaci nese děj, hlas jen vede; vtip a zvídavost bez pouček.
- Zpětný odkaz na konci (to, co bylo na začátku záhadou, je teď jasné) a háček na další díl.
- Tři úrovně (děti, amatéři, odborníci): stejná kostra, jiný jazyk a hloubka – ne jiný příběh.

**Jazyk (Ondřej 17. 12. 2026: „nejen, že jsou nepřesné, ale ani se nejedná o běžná spojení“):**
- Hlavní věc dílu má jméno, které v češtině existuje (foton, neutrino, granule), a drží ho celý díl. Žádné novotvary
  („zrnko světla“) ani střídání názvů pro totéž.
- Přirovnání jen obecně známé (štafeta, hrnec s vodou, zvon) a jen takové, které sedí i fyzikálně. Osobní rysy
  („bratr“, „nechce se mu“) jen v dětských dílech.
- Korektura věta po větě, než se text pošle: *Řekl by to takhle člověk nahlas? Obstojí to před fyzikem? Nezní to, jako by
  jedna věc byla jiná (foton, který urazí celou cestu)?*
- Zakázané obraty hlídá `npm run test:pribehy` (seznam `NEPSAT`); po každé připomínce Ondřeje se doplní.

## 3. Profil rozhraní dílu – aby se neotevřela Pandořina skříňka

Riziko: každý díl přidá okna, ikony a režimy a jejich kombinace (díl × nástroj × čas × těleso) se nedají vyzkoušet.
Opatření:

- **Seznam povoleného, ne zakázaného.** Profil dílu vyjmenuje, co je vidět (ovládací prvky, okna, nástroje, tělesa, rozsah
  času). Co tam není, se v dílu neukáže – ani nová funkce přidaná později. Bez dílu běží aplikace jako dnes.
- **Předpoklady nástroje.** Každý nástroj řekne, kdy dává smysl (těleso, epocha, dostupná data). Mimo ně je skrytý nebo
  zašedlý s vysvětlením (rotace Pluta v době, kdy Pluto nebylo; zatmění v hluboké minulosti; data rotace neznámá).
- **Hluboký čas = scéna, ne efemeridy.** Model poloh platí v rozsahu JPL (−1000 až 3000); Stvoření Měsíce a vznik soustavy jsou
  scény s vlastním (ilustrativním) modelem a nápisem „ilustrace“; běžné nástroje (zatmění, souhvězdí, rotace těles) v nich
  nejsou. Posuvník času jen v rozsahu scény.
- **Jeden plovoucí panel a jeden scénický nástroj naráz.** Okna se samy zasouvají (odklad.js).
- **Kde nástroje žijí po dílu:** karta tělesa = rychlá fakta teď; superkarta = hloubka (stavba, řez, vzorek, historie, data);
  scénické nástroje dílu (řez Sluncem, odběr vzorku, váha, teploměr, spektrum, mikroskop, „ponorka“) jsou po dílu
  k nalezení na kartě „Nástroje“ v superkartě příslušného tělesa. Jedno místo, jasné pravidlo.
- **Návrat vždy úplný:** konec dílu obnoví uložený stav (čas, kamera, okna, filtry, profil) – už dnes `ulozUI/obnovUI`.
- **Zkoušky:** každý díl rychle proběhne (všechny akce), na kontrolních bodech se ověří, že vidět je jen to, co profil povoluje,
  a po konci je stav jako před dílem.

## 4. Sledovatelnost (dá se dosledovat)

Jedna tabulka v tomto souboru (oddíl 5): díl → scéna → funkce `F-…` → soubor → zkouška → stav. Scénář uvádí čísla funkcí
u scén, `DECISIONS.md` důvody, `TODO.md` stav. Žádná funkce bez řádku v tabulce.

## 5. Tabulka dílů a funkcí

Tabulka se vyrábí ze scénářů: `npm run scenar` → `docs/pribehy/FUNKCE.md` (díl → kapitola → funkce → soubor → kde zůstane).
Stav dílů a plán série: `docs/pribehy/SERIE.md`.

| Díl | Text | Funkce | Zkouška | Hlas |
|---|---|---|---|---|
| P01 Slunce nespěchá | schválený 18. 12. | F-SLU-01 až 12 hotové | `test:pribehy`, `t_pribeh.mjs` (HLAS=1), `t_dosah.mjs` | **namluvený 20. 12.** (69 replik, 2 095 kreditů) |
| P02 Slunce o půlnoci | scénář schválený 20. 12. | F-NEU-01 až 06 hotové 20. 12. (příběh; filtr Slunce „neutrina“ a průhledná Země na kartě Země) | `test:pribehy`, `t_pribeh.mjs p02` (HLAS=1), `t_p02.mjs`, `sonda_pribeh.mjs` | **namluvený 20. 12.** (63 replik, 1 992 kreditů) |
| P03 Noc, kdy přibyl Měsíc | kostra | – | – | – |
| P04 Jiskřička (děti) | kostra | – | – | – |

Náměty od Ondřeje k prvním dílům (nejsou schválené kostry):
- **Slunce zevnitř:** řez Sluncem (jádro, zóna záření, konvekce, fotosféra, chromosféra, koróna), filtry, „virtuální ponorka“,
  „virtuální nůž / vzorkovač“: odebrat vzorek z jádra, zvážit, změřit teplotu, složení, záření, zvětšit „mikroskopem“;
  skvrny a další útvary Slunce jako funkce (skvrny už jsou podle SILSO, chybí protuberance, erupce, granulace zblízka).
- **Stvoření Měsíce:** návrat do hluboké minulosti (vznik soustavy, srážka s Theiou, Měsíc blíž a vzdaluje se); profil bez
  nesmyslných nástrojů (zatmění, rotace Pluta).

## 6. Chyby se neztrácejí

Připomínky Ondřeje ze snímků a relací jdou do `TODO.md` (oddíl Chyby) s datem; každá sešna začne nejvýš 20–30 % času
opravami ze seznamu, každá oprava má zkoušku (nebo kontrolu v sondě) a zápis `std log bug --ref`.

## 7. Jak se píše příběh v kódu (od 3.1)

- Jediný zdroj je `src/data/pribehy/pNN_*.js`. Replika `{ t: text, a: 'akce', po: 'akce po větě', pauza, ceka, o: 'co je vidět' }`.
- Kapitola má `od` = výchozí stav (akce provedené skokem). Díky tomu jde příběh spustit, přerušit a navázat v kterékoli kapitole.
- `ceka: 1` = průvodkyně domluví a čeká na tip nebo hru (vlastní limit 16–26 s, šipka doprava přeskočí).
- Nová akce: do `src/ui/pribehy/pribeh_akce.js` i s rychlou podobou (`rychle`), úklid do `cisto()`, kontrola parametrů do `tools/test/t_pribehy.mjs`.
- Rozhraní v příběhu: `body.pribeh` schová všechno, co není `.vy-ui` nebo `.pb`. Funkce přidaná později se tam sama neobjeví.
- Namluvení: po schválení textu zapsat `tools/vo/davka.json` (`pribeh`, `schvaleno`, `limitKreditu`) a odeslat; zbytek udělá
  GitHub Actions (`.github/workflows/hlas.yml`) s tajemstvím `ELEVEN_API_KEY`.

# Krajina a obloha z povrchu (verze 2.2, doladění 2.2b)

Zadání Ondřeje (24. 11. 2026): pohled z povrchu má mít realistický obzor místo „slepého povrchu koule“ – krajina, která na daném
tělese dává smysl, atmosféra (je / není, jak je tlustá, jak rozptyluje světlo), obloha (barva, den, noc, soumrak, lom světla, jak
prosvítají hvězdy a měsíce, Slunce), tělesa na obloze a světlo, které z nich dopadá. Tento dokument popisuje, jak to aplikace
počítá, z čeho vychází a co je jen ilustrace.

## 1. Pořadí kreslení (`src/render/krajina.js`)

1. **Scéna** (hvězdy, Mléčná dráha, Slunce, planety, měsíce) se vykreslí do pomocného obrazu.
2. **Obloha**: pro každý směr pohledu shader `SKY_FS` spočítá jas oblohy L a propustnost atmosféry T (ve čtvrtinovém rozlišení,
   dva obrazy najednou): 20 kroků po paprsku pohledu, z každého 6 kroků ke Slunci. Na Zemi se v každém kroku přičte i světlo,
   které se ve vzduchu rozptýlilo víckrát (tabulka Ψ, oddíl 16); jinde je to jednonásobný rozptyl s přibližnou opravou.
3. **Složení** (`COMP_FS`): obraz scény × T (zeslabení a zčervenání u obzoru) + L. Lom světla u obzoru posune obraz scény
   (Slunce a hvězdy jsou vidět výš, než skutečně jsou, kotouč u obzoru je zploštělý). Hvězda zmizí, když je slabší než jas oblohy
   kolem ní (práh kontrastu oka); kotouč Slunce je v obraze zesílený, ať po zeslabení zůstane jasnější než záře kolem.
4. **Krajina** (`src/render/teren.js`) se kreslí přes to, v metrech kolem pozorovatele, se stejným natočením kamery. Světlo: Slunce
   (barva a síla po průchodu atmosférou, stíny kamenů), světlo oblohy, světlo planety nebo měsíce nad obzorem (popelavý svit Země
   na Měsíci, Jupiter nad Io), vzdušná perspektiva (vzdálené kopce modrají a mizí v oparu) z téhož výpočtu oblohy.
5. **Expozice** se přizpůsobí světlu jako oko: jas bílé plochy = 0,25 + 0,06·log₁₀ E (E = osvětlení v násobcích pozemského
   poledne; poledne 100 %, Pluto v poledne asi 26 %); když je v záběru jasná obloha (západ Slunce), expozice se sníží – krajina
   potmavne, obloha zůstane barevná. Pod osvětlením asi jako úplněk se oko dál nepřizpůsobuje (jinak by noc zhnědla).
6. **Noční vidění (2.2b)**: chybějící světlo do noční úrovně (bílá plocha asi na desetině poledního jasu – odhad) doplní slabé
   namodralé „okolní světlo“ (oko přivyklé tmě, Purkyňův posun) a barvy se ztlumí. Jas je úměrný albedu: sníh a led září, tmavá půda
   skoro ne. Obloha s atmosférou dostane slabou noční záři (obzor je proti ní vidět), hvězdy ji nepočítají jako jas oblohy, takže
   nezmizí. **Přisvětlení ☀** násobí expozici krajiny ×1 až ×3,2 (obloha a hvězdy méně, √); po vzletu se vrátí původní hodnota.
7. **Stíny (2.2b)**: každý vrchol terénu ví, jestli vidí Slunce (pochod paprskem ke Slunci nad mřížkou do 70 km, měkký okraj asi 1°)
   – hory a hrany kráterů vrhají stín, kameny ve stínu jsou tmavé; stíny kamenů dál ze stínové mapy (do 110 m).
   **Regolit bez vzduchu** (Měsíc, Merkur, planetky, komety) se stínuje podle Lommela a Seeligera s opozičním zjasněním (proto Měsíc
   netmavne k okraji ani při nízkém Slunci jako na fotkách z Apolla); led a Io zčásti, Pluto, Země, Venuše, Titan a oblaka podle Lamberta.

Venuše a Titan pod oblaky mají místo výpočtu rozptylu „zataženou oblohu“: rovnoměrnou záři barvy podle snímků, Slunce ani hvězdy
nejsou vidět, krajinu osvětluje jen rozptýlené světlo (Venuše 3 %, Titan asi 10 % světla, které dopadá na horní vrstvu).
Tlačítko „☁ Nad oblaka“ přenese pozorovatele nad oblačnost (Venuše asi 70 km, odhad řídkého plynu nad oblaky).

## 2. Atmosféry (`src/data/krajiny.js`, `src/render/atmo.js`)

Koeficienty rozptylu v km⁻¹ u povrchu, výškové škály v km. Jas oblohy vychází v násobcích ozáření Sluncem nad atmosférou.

| Těleso          | Plyn (Rayleigh)                                                                     | Prach / opar (Mie)                                               | Zdroj čísel                                                                                     |
| --------------- | ----------------------------------------------------------------------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Země            | 7,03 / 14,2 / 32,0 ·10⁻³, H = 8 km; ozon 2,49 / 1,74 / 0,013 ·10⁻³ ve vrstvě 10–40 km | 4,0·10⁻³ (+ 0,44·10⁻³ pohlcení), H = 1,2 km, g = 0,8           | tři kanály proložené spektrálním výpočtem (35 vlnových délek), viz oddíl 16                     |
| Mars            | CO₂ 6,4 hPa, 210 K → 0,86 % hustoty Země, CO₂ rozptyluje 2,4× víc než vzduch        | prach τ ≈ 0,5, H = 11 km; pohlcuje modrou; g = 0,6 / 0,66 / 0,78 | tlak a teplota NSSDCA; prach kalibrovaný na snímky Curiosity (PIA21842, PIA19400), viz oddíl 14 |
| Titan           | N₂ 1,5 baru, 94 K, H = 20 km                                                        | oranžový opar τ 4–10                                             | Huygens DISR (Tomasko a kol. 2005 – z paměti, neověřeno); pod oparem „zataženo“                 |
| Jupiter, Saturn | H₂ (0,23× rozptyl vzduchu), pozorovatel nad oblaky u ~1 baru                        | slabý opar                                                       | odhad – oblohu zevnitř nikdo nevyfotil; barvy laděné ve verzi 3.2 (oddíl 15)                    |
| Uran, Neptun    | H₂ + metan pohlcuje červenou (obloha modrozelená / modrá)                           | slabý opar                                                       | odhad, laděné ve verzi 3.2 (oddíl 15)                                                           |
| Pluto, Triton   | plyn zanedbatelný                                                                   | modrý opar ve vrstvách                                           | New Horizons (PIA19947) – odhad                                                                 |
| Venuše          | zatažená obloha, 3 % slunečního světla, barva podle Veněr 13 a 14                   | –                                                                | Moroz 1983, Pieters a kol. 1986 (z paměti, neověřeno)                                           |

Mnohonásobný rozptyl má od verze 3.2 výpočtem jen Země (tabulka Ψ, oddíl 16). Na ostatních tělesech je dál přidaný přibližně
(rovnoměrná záře úměrná světlu oblohy, za soumraku slábne).
Podíl rozptýleného světla na vodorovné zemi (Země, čistý vzduch) proti tabulkám CIBSE pro jasný den (30° s. š., 29. března, zákal podle
Linkeho 3,5; https://www.cibse.org/media/p4djhwrr/latitude-30.pdf); výšky Slunce k půlhodinám v tabulce jsou náš výpočet:

| Výška Slunce | 62°  | 46°  | 34°  | 21°  | 8°   |
| ------------ | ---- | ---- | ---- | ---- | ---- |
| aplikace     | 15 % | 18 % | 22 % | 31 % | 56 % |
| CIBSE        | 14 % | 17 % | 21 % | 28 % | 48 % |

U nízkého Slunce vychází rozptýleného světla víc, protože aplikace zesiluje jas oblohy 1,9× (`gain`): expozice obrazu jinak ukáže oblohu
tmavší, než ji vidí oko. Přímé světlo zesílené není.
Do verze 3.1 zůstávalo světlo oblohy po sestupu spočítané ve výšce 12 km (chyba mezipaměti), takže při stojícím čase byly stíny černé.

Co vychází samo z výpočtu, bez kreslení „na míru“: modrá denní obloha a bělavý obzor; oranžové a červené Slunce u obzoru; soumrak
(horní vrstvy atmosféry jsou osvětlené, i když je Slunce pod obzorem; stín planety stoupá nad východním obzorem); modrofialový
nadhlavník za soumraku (ozon); žlutohnědá obloha Marsu a modrá záře kolem zapadajícího Slunce na Marsu; dlouhý marťanský soumrak;
modrozelená obloha Uranu; mizení hvězd ve dne.

**Lom světla**: Bennettův vzorec (34′ u obzoru na Zemi), na jiných tělesech úměrně hustotě a lomivosti plynu (Mars 1/50, Titan 4×,
obři asi 0,7×). Ukazuje se v obraze; tabulka poloh v panelu „Obloha odsud“ dál uvádí skutečné (geometrické) výšky a pro Zemi
v závorce výšku s lomem.

## 3. Krajina (`src/render/teren.js`)

Polární mřížka kolem pozorovatele (384 × 170 bodů, na telefonu a při nejnižší kvalitě vykreslování 256 × 130): jemná u nohou (35 cm), řídká u obzoru, do 150 km
(malá tělesa kus koule). Výšky = přesná koule (obzor je tam, kde má být) + reliéf:

| Typ                 | Kde                                                  | Reliéf a povrch                                                                                                                                                                                                                                                                                                                                       |
| ------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| výšková mapa        | Měsíc, Mars                                          | **LOLA** (Měsíc) a **MOLA** (Mars): celé těleso 4 body na stupeň (7,6 a 14,8 km), kolem míst přistání a známých míst výřezy 16 bodů na stupeň (1,9 a 3,7 km); menší krátery a nerovnosti vymyšlené pod rozlišení mapy. Hadley Delta u Apolla 15 a Mount Sharp u Curiosity jsou na obzoru tam, kde na fotkách.                                         |
| regolit             | Měsíc, Merkur, Ceres a tmavá tělesa                  | krátery všech velikostí (hustota jako na nasyceném povrchu, N(>D) ~ D⁻²), drobné kameny, ojedinělé balvany                                                                                                                                                                                                                                            |
| Mars                | Mars                                                 | prachová pláň, tmavé čedičové kameny, barva půdy z mapy (méně sytá – na snímcích vozítek je hnědožlutá)                                                                                                                                                                                                                                               |
| Země                | Země                                                 | druh krajiny podle podrobné mapy v místě každého bodu: louky a lesy (stromy jen tady), poušť, led, moře; přistání v moři se posune na nejbližší pevninu (hledá se do 60°)                                                                                                                                                                             |
| Venuše              | pod oblaky                                           | tmavé čedičové desky (Veněra 13 a 14), oranžové šero, dohlednost několik km                                                                                                                                                                                                                                                                           |
| Titan               | pláně; duny v rovníkovém pásu tam, kde je mapa tmavá | ledové oblázky 1–15 cm jako u Huygensu; lineární duny západ–východ (výška asi 90 m, rozestup 2,6 km)                                                                                                                                                                                                                                                  |
| led                 | světlé měsíce, Pluto, Triton                         | ledová pláň s krátery (Pluto: vyšší hory)                                                                                                                                                                                                                                                                                                             |
| Europa              | Europa, Enceladus                                    | dvojité hřebeny                                                                                                                                                                                                                                                                                                                                       |
| Io                  | Io                                                   | sirné pláně skoro bez kráterů                                                                                                                                                                                                                                                                                                                         |
| oblaka              | Jupiter, Saturn, Uran, Neptun                        | moře oblaků spočítané jako skutečný mrak (3.2, oddíl 15): vlny do ~600 m na desítky km a drobné kupole; ojedinělé bouřkové věže (Jupiter 12–40 km vysoké, z několika kup, bílé vršky, největší s kovadlinou – Juno PIA21647; Saturn řidší a nižší; Uran a Neptun hladké, Neptun s řasami – odhad); pozorovatel 1,5 km nad vršky; pevný povrch tu není |
| malé těleso, kometa | planetky, komety                                     | silně zakřivené (obzor desítky až stovky metrů), velké balvany                                                                                                                                                                                                                                                                                        |

Barva půdy: mapa tělesa v místě každého bodu (podrobná mapa, kde je, mimo telefon), přepočtená tak, aby průměr odpovídal albedu
tělesa z katalogu (mapy jsou kvůli vzhledu zesvětlené). Stejné místo dá vždy stejnou krajinu (semínko ze souřadnic).

## 4. Zkoušky

- `node tools/test/t_krajina.mjs` – 50 kontrol (2.2b: navíc stavy tlačítka přistání v kartě, v ☰ a na liště včetně sestupu, kolečko dovnitř a ven,
  přisvětlení a jeho vrácení po vzletu, Grónsko v prosinci v noci – sníh a obzor vidět, přisvětlení zjasní, Pluto tmavší než poledne);
  dříve 34 kontrol: režim oblohy a typ krajiny pro 8 těles, stavba terénu (do 0,6 s, výšky konečné),
  Venuše nad oblaky, výškové mapy (Hadley Delta asi 2,9 km nad místem přistání Apolla 15, skutečně asi 3,5 km; Mount Sharp 4,7 km nad
  dnem Gale), přistání mimo moře, barvy oblohy z obrazu (Země ve dne modrá, při západu oranžová u obzoru, Mars žlutohnědá, Měsíc
  černá, Venuše oranžová), barva Slunce u obzoru, mizení hvězd ve dne, oslnění krajinou na Měsíci.
- `node tools/test/pristani_snimky.mjs <složka>` (2.2b) – tok přistání v 5 snímcích: karta, míření na Curiosity, sestup, povrch, vzlet kolečkem.
- `node tools/test/krajina_snimky.mjs <složka>` – 25 snímků (2.2b + Grónsko v noci, s přisvětlením, Měsíc ráno, věže na Jupiteru, Saturn, Neptun); (Země den / západ / soumrak / noc / poušť / lom u obzoru, Mars den /
  západ / Gale, Měsíc den / Hadley / popelavý svit, Venuše, Titan, Jupiter, Uran, Io, Pluto, Ceres).
- Polohy těles se nezměnily – `test:vernost` (996 případů proti JPL Horizons), `test:sceny`, `test:model` beze změny.

## 5. Co je ilustrace a co ne

- **Spočítané z fyziky**: barva a jas oblohy, soumrak, barva a zeslabení Slunce, lom, mizení hvězd, osvětlení krajiny
  (směr a barva Slunce, světlo oblohy a planet), stíny, vzdušná perspektiva. Parametry atmosfér jsou z měření (Země, Mars) nebo
  odhad (obři, nad oblaky Venuše a Titanu, Pluto).
- **Z měření**: velké tvary krajiny na Měsíci a Marsu (LOLA, MOLA), barva půdy (mapy těles), polohy všech těles.
- **Ilustrace**: drobný reliéf, krátery pod rozlišení map, kameny, stromy, duny, oblačné moře obřích planet, krajina na tělesech
  bez výškové mapy (včetně Země – ta má jen druh povrchu z mapy, ne skutečné hory).
- **Odhad**: úroveň nočního vidění (jak moc oko přivykne tmě), tvar, počet a rozmístění věží v oblacích obrů (výška věží Jupiteru je
  z Juno).

## 7. Proč je oblačná vrstva obrů plošší, ale ne plochá (2.2b)

Ondřej: „povrch mraků možná nepatrně méně vertikálně členitý – pokud se vertikální členění skutečně nevyskytuje“. Skutečnost:

- Výšková škála atmosféry (NSSDCA): Jupiter 27 km, Saturn 59,5 km, Uran 27,7 km, Neptun 19–20 km, Země 8,5 km. Útvary v oblacích
  obrů jsou proto několikrát větší než pozemské a vrstva amoniakových oblaků mezi pásy je na desítkách kilometrů hladká.
- Ve verzi 2.2 byly kupy 1–3 km vysoké s roztečí 6 km – sklon přes 60°, „sněhové kopce“. To bylo špatně.
- Vertikální členění ale existuje ve větším měřítku: JunoCam (19. 5. 2017, PIA21647) ukazuje v jižní tropické zóně věže
  „asi 50 km široké a 50 km vysoké“, které vrhají stín na oblaka pod sebou; Juno je nazývá „pop-up clouds“ (PIA22687, PIA24303).
  Voyager 2 viděl na Neptunu stíny malých vyvýšených oblaků na hlubší vrstvě (68° j. š., PIA02220).
- Proto 2.2b: vrstva plošší (zvlnění stovky metrů, sklon do ~8°) a ojedinělé věže na obzoru. Hustota věží (asi jedna na
  40 000 km² na Jupiteru, tedy na dohled 150 km obvykle 1–3) je odhad; na snímku PIA21647 jich bylo neobvykle mnoho.

## 6. Srovnání se snímky sond

`docs/ref/krajina_srovnani.jpg` (vytváří `tools/test/krajina_srovnani.py`): snímek sondy vlevo, aplikace 2.2 vpravo – Hadley Delta
(Apollo 15), Mount Sharp (Curiosity), modrý západ Slunce na Marsu, Titan (Huygens), regolit (Apollo 17), Mars (Opportunity).
Mřížka 12 pohledů: `docs/ref/krajina_snimky.jpg`. Verze 2.2b: `docs/ref/krajina_snimky_2_2b.jpg` (noc v Grónsku, Pluto, Měsíc ráno, oblaka obrů) a tok přistání
`docs/ref/pristani_2_2b.jpg` (karta, míření, sestup, povrch, vzlet kolečkem).

## 8. Chůze (2.3, `src/ui/chuze.js`)

- Chodec žije v soustavě krajiny (x východ, y nahoru, z jih) a zapisuje `S.surf.walk = { x, z, eye, roll, ground }`; kamera krajiny
  (`setCam`) z něj bere polohu a náklon. Výška země `S.krajina.ground(x, z)` je táž plocha, jakou kreslí mřížka (`gridY`).
- Kroky fyziky: vstup → cílová rychlost (tíže, běh, poskoky) → tření (země 9, led 0,6–1,2, vzduch 0,6) → svah → vítr →
  kolize s kameny (`obstacles`, válce, krok nahoru 0,32 m) → svislý pohyb (skok, dosed, únik) → výstup do `q.walk`.
- Mřížka se po 35 m od středu staví znovu kolem chodce po kouscích (`buildTerenGen` s `slice`, `computeVisGen`, profil obzoru po 30°);
  `state()`: `recenters`, `recenterMs` (čistá práce), `recenterWall`, `recenterMax` (nejdelší kousek). Kameny kolem chodce `nearRocks`.
- Zkoušky: `t_23.mjs` (krok, skok, přestavba, kameny, odlet z Bennu); `S200.chuze.key(kód, true|false)` a `state()`.

## 9. Oblaka obrů v pohybu (2.3)

Od verze 3.2 jen zástup, než se načtou panoramata (oddíl 15).

- Definice `DECK` v materiálu terénu: `deckBig` (vrcholy) + `DECK_COL` (barva a výška pro stínování) + `DECK_BUMP` (normála z derivací)
  - `DECK_LIGHT` (dopředný rozptyl, lesk). Uniformy `uTime` (skutečný čas, přetočí se po 64 dlaždicích bez skoku), `uWind`, `uDeckL`,
    `uDeckC`, `uDeckA`, `uDeckTp`, textura `tDeck` (R buňky, G a B zkroucení, A drobné víry).
- Parametry `DECKW` podle tělesa; vítr podle šířky místa (NSSDCA velikosti, směr z paměti). `state().wind` = vítr v m/s (kladně na východ).

## 10. Přistání a vzlet (2.4, `src/ui/prechod.js`)

- `altAt(u, a0, aE, hS)`: výška nad místem v čase u; `tiltAt(alt, aE, hS)`: jak daleko je pohled od „kolmo dolů“ k cíli.
- Přistání: `ui/pristani.js` řídí kameru oběžné dráhy (výška, natočení nad místo); pod výškou předání `povrch.enter(…, { trans })`
  a dál `q.desc` v `ui/povrch.js`. Vzlet: `povrch.exit()` (stav `asc`), nad výškou předání `S.setSurf(null, { alt })` a dál kamera
  oběžné dráhy. `S.trans` = probíhá přechod (vstup se ignoruje; pojistka 9 s). `povrch.exit({ now: true })` = hned (úkazy, zkoušky).
- Při sestupu se terén staví až k obzoru z výšky předání (`rFar`), obloha se počítá z výšky `hObs + hOff`.

## 11. Oslnění a voda (2.4)

- Oslnění: průchod `GLARE_FS` přes celý obraz po krajině, prolnutí „screen“; zdroje Slunce (`uS0`, `uC0`, `uR0`) a nejjasnější
  těleso (`uS1`, `uC1`); `state().glare` = [síla Slunce, síla tělesa].
- Voda: atribut `wat` u vrcholů moře (Země), definice `WATER_PARS` a `WATER_LIGHT` v materiálu terénu; textura vln = šumová
  textura oblačné vrstvy (`deckNoise`, kanál A); odraz oblohy z `uSkyL` v odraženém směru (`uProjW`), hvězdy a Měsíc z `uSceneT`
  × propustnost `uTT`. `ter.hasWater`, `S.krajina.water(x, z)`.

## 12. Města a vesnice (3.2, `src/render/budovy.js`, `src/render/fasady.js`)

- **Kde:** hustotu dávají noční světla v místě (modrý kanál `earth_aux`). Nad 0,3 vznikne město (`mestoKruh`: střed, poloměr 420 m
  až 2,7 km, natočení ulic), pod 0,3 jen vesnice, pod 0,04 (v suchu 0,12) nic. Podoba není skutečná mapa města – je to ilustrace.
- **Síť ulic:** rozteč 70 m, bloky 50 × 50 m, vozovka 10 m, chodníky z kostek, přechody, čáry. Síť je posunutá tak, aby kamera po
  klouzavém příletu dosedla doprostřed prázdného bloku – náměstí (`q.stan` v `ui/povrch.js` → `o.stan`). Stejný vzorec kreslí ulice
  na zem (`ulice()` v shaderu terénu, uniformy `uMe`, `uMn`) i staví domy, takže na sebe vždy sedí.
- **Bloky:** Evropa = činžovní domy v řadě kolem dvora (12,5 m hluboké, 3–6 pater, sedlové střechy, komíny, slepé štíty k sousedům),
  na okraji i paneláky; Amerika, východní Asie a Austrálie ploché střechy a skleněné věže; suché podnebí hliněné domy.
  Do 300 m po domech, do 660 m po křídlech, dál celý blok jedním kusem (`kvartal`).
- **Vesnice:** hlavní silnice a dvě příčné (`uSi`, nejvýš 6 úseků), domy na parcelách průčelím nebo štítem k silnici, valby, kůlny,
  uprostřed kostel s věží.
- **Fasády:** 16 dlaždic „jedno okno × jedno patro“ vymodelovaných a vykreslených v Blenderu (`tools/krajina/fasady.py`), složených se
  třemi hotovými povrchy (tašky, dlažba, asfalt) do `dist/krajina/fasady.webp` (`tools/krajina/fasady_sklad.py`). V aplikaci dvě
  textury po 19 vrstvách (512 bodů, na telefonu 256). Shader `dum()` rozdělí zeď na patra a okna, obarví omítku podle domu, přidá
  reliéf z normály a večer rozsvítí asi třetinu oken (obchody častěji), lampy a kaluže světla pod nimi.
- **Obrys domů** nad obzorem po půl stupni (`obzor` → `hBud` v `krajina.js`): za domem neoslňuje Slunce a neukazují se jména hvězd.
- **Chodec** neprojde zdí (`zed`), klouže podél ní.
- **Vyhlídka** (`q.vez` v `ui/povrch.js`): když je sledované těleso níž než obrys domů (`S.krajina.domyEl`), oči se zvednou o 38 m
  (vesnice 14 m), a když to nestačí, po 16 m až do 150 m. Krok chodce je vrátí na zem a tam zůstane, dokud si nevybere jiné těleso.
  Do načtení fasád se kreslí náhradní dlaždice 64 × 64 (`nahrada` ve `fasady.js`).
- Rozpočet: nejvýš 3 600 zdí (telefon 1 100), v Praze asi 105 tisíc trojúhelníků v pěti kresleních.

## 13. Písečná moře (3.2, `src/render/duny.js`)

- **Tvar dun:** `tools/krajina/duny.c` – buněčný automat B. T. Wernera (1995, Geology 23, 1107–1110): vítr odebírá destičky písku, nese
  je po skocích a ukládá v závětří, svahy nad úhlem sypání se sesypou; delší skoky nad hřbety podle H. Momijiho a kol. (2000, Earth
  Surf. Process. Landforms 25, 905–918). 512 × 512 bodů po 5 m, 800 kroků, tři střídající se směry větru ±22°, asi 2 minuty
  výpočtu. `tools/krajina/duny.py` z toho udělá `dist/krajina/duny.png` (16 bitů výšky, 464 kB).
- **Skládání:** malé duny (do ~25 m, hřbety po ~250 m) na velkých hřbetech z téže dlaždice 5,2× větší; mohutnost podle místa (Namib 3,
  Karakum 0,7). Vítr k jihozápadu, na jižní polokouli k severozápadu. Hladké svahy dává kubická B-spline, dálka zmenšené verze.
- **Kde:** `ergV` – seznam 29 známých písečných moří (zaokrouhlené středy a rozsahy, z paměti), jinde jasný žlutý jednolitý povrch mapy
  v horké poušti (Köppen BWh). Mezi dunami místy štěrkové pláně (`ergMaska` v `teren.js`).
- **Světlo:** `uOdraz` = odraz od osvětlených svahů do stínu (kolmé světlo Slunce × barva písku × 0,25 výhledu); čeřiny `CERINY` mají
  sklon z textury půdy, do 40 m.
- **Dosednutí:** `S.krajina.vyhled` vybere na dráze příletu bod nejvýš nad terénem před sebou.
- Mřížka v písečném moři 448 × 250 bodů (jinde 384 × 170).

## 14. Povrchy bez vzduchu, Mars, Venuše a sníh (3.2, `src/render/puda.js`)

- **Drobný reliéf půdy** (`pudaTex`): dlaždice 512 × 512 spočítaná při prvním přistání. Kráterky mají četnost N(> D) ~ D^-2 (nasycený
  povrch), starší jsou mělčí a bez valu, mezi nimi hrudky prachu. Ukládá se světlost a sklon ve dvou směrech; shader ji čte ve dvou
  měřítkách (2,8 m a 14 m) a jen natočí normálu, síť terénu se nemění. Síla: Měsíc, Merkur a planetky 0,66, komety 1,1, led 0,42,
  Io 0,5 (bez kráterků – na Io se žádný dopadový kráter nenašel). Tvar a počty jsou ilustrace podle snímků z Apolla, ne měření.
- **Venuše:** stejný postup, ale místo kráterků rozpukané desky (Voroného buňky spojené do nepravidelných desek, zvlněné okraje).
  Bez přímého Slunce normála skoro nic nedělá, proto je mírné osvětlení z boku a tmavé kouty už ve světlosti.
- **Záře kolem Slunce na Marsu:** asymetrie rozptylu 0,6 / 0,66 / 0,78 (červená, zelená, modrá) vychází z barev snímku PIA19400: těsně
  u Slunce je modrá proti červené asi 1,9×, deset stupňů od něj 1,25× (barvy převedené na lineární jas; snímek má šířku asi 15°).
  Dřívější 0,6 / 0,72 / 0,88 dávalo mezi modrou a žlutou tyrkysový a limetkový kruh. Že je záře modrá kvůli rozptylu dopředu, a ne
  kvůli zčervenání: Ehlers, Chakrabarty a Moosmüller 2014, Appl. Opt. 53, 1808. Denní obloha je mezi PIA16769 (surové barvy, olivová)
  a PIA24546 a PIA23240 (přirozené barvy, žlutohnědá). U obzoru slabší mnohonásobný rozptyl (jinak by obloha dál od Slunce žloutla).
- **Expozice:** `svetlaZem` ubere u světlé půdy (průměrné albedo nad 0,4: sníh, Io), `svetlySvah` odhadne jas 30 míst terénu v záběru
  stejným vzorcem jako shader (Lommel–Seeliger) a ubere, když se dívá na svah přivrácený ke Slunci.
- **Sníh a led na Zemi:** žádné kameny, čeřiny od větru jako v písku a sastrugi do 24 cm; barva s nádechem modré.
- **Io:** síra podle mapy, bílá jinovatka oxidu siřičitého v prohlubních, oranžové polysulfidy a tmavý popel ve skvrnách 5–150 m.

## 15. Oblačná moře obrů a prstence na obloze Saturnu (3.2, `src/render/oblaka.js`, `src/render/prstence.js`)

Zvlněná mřížka se šumem vypadala jako sádrové duny. Oblaka teď počítá předem vlastní vykreslovač a aplikace z nich skládá obraz.

**Vykreslovač** `tools/ilustrace/oblaka/oblaka.c` (C, bez knihoven; metoda „Nubis“ – A. Schneider, Guerrilla Games):

- Tvar je vzdálenost od plochy moře a věží zmenšená o kupole buněčného šumu v sedmi velikostech (5 km až 30 m). Bouřková věž má několik
  buněk různě starých a vysokých; nejvyšší se nahoře rozlévá do kovadliny (`kovadlina()`): vršek rovný jako stůl, spodek se zvedá do
  klínu a u věže z něj visí laloky, v půdorysu vějíř pruhů po větru a každý pruh končí jinde. Led je řidší než kupy, okrajem prosvítá nebe.
- Když se změní jen věž, stačí přepočítat okno: `./oblaka <planeta> <šířka> <výška> <výstup> az0 az1 el0 el1` se stejným krokem jako
  panoráma a vložit ho s měkkým okrajem (24. 12. 2026: 5 minut místo 30). Tenká místa bez světla doplní `zabal.py` z okolí.
- Světlo Slunce v pěti výškách nad obzorem (0,6° 4° 12° 30° 78°) s přiblížením mnohonásobného rozptylu, zvlášť výhled na oblohu,
  barva vrstvy a dálka. Slunce je v azimutu 0, panoráma se v aplikaci natáčí podle něj.
- První panoráma je z 1,5 km nad vršky (6144 × 1536; pod −12° stačí poloviční krok), druhé z 8 km jen dolů (4096 × 1024) pro sestup.
  Na dvou jádrech 10–25 minut na planetu. Řasy jsou samostatná periodická dlaždice.
- Do aplikace je převede `zabal.py` (šedé WebP i s poloviční verzí pro telefony: Jupiter 5,5 MB, Saturn 3,3 MB, Uran 3,2 MB, Neptun 3,7 MB) a zapíše `src/data/more.json`
  (průměrné světlo, meze rovin a obzor podle věží po stupni). Každá rovina se roztahuje na celý rozsah bajtu: jemné stíny Uranu a
  Neptunu mají rozdíl jen pár stupňů z 255 a komprese z nich bez roztažení dělala kostky.

```sh
gcc -O3 -march=native -ffast-math -fopenmp tools/ilustrace/oblaka/oblaka.c -o /tmp/oblaka -lm
for k in 0 1 2 3; do /tmp/oblaka $k 6144 1536 /tmp/pano/$k.raw; /tmp/oblaka $k 4096 1024 /tmp/pano/v$k.raw v; done
/tmp/oblaka 3 2048 1024 /tmp/pano/rasy.raw r
python3 -I tools/ilustrace/oblaka/zabal.py /tmp/pano        # nebo jen některé: … /tmp/pano 0 2
```

**Skládání za snímek** (`oblaka.js`, jeden trojúhelník přes celou obrazovku):

- Barvy planety × (světlo Slunce × jeho barva u oblak + výhled na oblohu × světlo oblohy), pak vzduch do změřené dálky.
- Bod moře = průsečík paprsku s koulí hladiny. Pro oči výš se tentýž bod hledá v panoramatu z 8 km; z 1,5 km by se kresba při sestupu
  natáhla do paprsků ze středu.
- Pohyb: posun po větru ve dvou střídajících se fázích, v každém místě jindy; vůči pozorovateli 12 m/s. Věže a obzor stojí.
- Venuše nad oblaky a Titan nad oparem berou tvary Uranu se svými barvami.

**Obloha obrů:** přidaný parametr `vr` – podíl rozptýleného světla, které se dalšími rozptyly vrátí do paprsku. Bez něj zbyla u obzoru
Uranu a Neptunu z modré a metanem ubrané červené jen zelená. U Jupiteru a Saturnu je ubraná zelená složka, aby přechod z modré do
žluté nešel přes zelenou. Uran a Neptun mají navíc `dif`: světlo, které se cestou jen rozptýlilo, osvítí vyšší vrstvy taky, ubývá
proto jako 1/(1 + τ), ne exponenciálně (jinak byl jejich soumrak mintově zelený). Oblohu zevnitř nikdo nevyfotil: západ na Uranu je laděný podle simulace NASA (G. Villanueva 2020 – sytě
azurová, výš královsky modrá, náznak tyrkysové), ostatní je odhad. Nad oblaky Venuše je obloha tmavě modrá: horní opar tvoří hlavně
kapky o poloměru 0,1–0,3 µm (Wilquet a kol. 2009) a ty rozptylují modrou víc než červenou.

**Expozice u Slunce:** záře kolem Slunce se počítá do expozice plynule podle toho, jak daleko je Slunce od okraje obrazu (váha klesá
na nulu 20° za okrajem). Dřív rozhodoval kruh 0,6 × zorné pole: na široké obrazovce bylo Slunce vidět, ale expozice ho nepočítala.

**Stín planety v oparu:** ve výpočtu oblohy (`atmo.js`, `SKY_FS`) se u každého kroku paprsku počítá, jak velká jeho část je mimo stín.
Dřívější ano/ne podle středu kroku kreslilo v řídkém vzduchu po západu schody a oblouky (nejvíc nad Venuší).

**Prstence z oblaků Saturnu** (`prstence.js`; dřív nebyly vidět vůbec, protože se nekreslí těleso, na kterém pozorovatel stojí):

- Průsečík pohledu s rovinou prstenců, profil krytí z Cassini (`cat.json`), stín planety, osvětlená a neosvětlená strana. Oblouk stojí
  tam, kde má: ze šířky 20° od 21° do 55°, za 64. stupněm šířky je pod obzorem (hlídá `test:fakta` a `t_oblaka`).
- Osvětlenou stranu vidí jen polokoule, na které je léto (do roku 2039 jižní). V noci pak oblaka osvětlují prstence, desítkykrát víc
  než pozemský úplněk. Na zimní polokouli svítí Slunce skrz prstence a je šero i ve dne.
- Jas: hustý prstenec B odráží asi 0,6 dopadajícího světla při pohledu od Slunce; úbytek při nízkém Slunci je přibližný.
- Prstence Jupiteru, Uranu a Neptunu jsou odtud neviditelně slabé a nekreslí se.

**Co je ilustrace:** tvary oblaků, rozmístění a velikost věží, řasy (hojnost na Neptunu podle Voyageru, PIA00058). **Z měření:** výška
věží desítky kilometrů (Juno, PIA21647, PIA24303), profil a rozměry prstenců, polohy Slunce a měsíců.

## 16. Soumrak na Zemi, stín Země a modrá hodina (3.2, `src/render/atmo.js`, `tools/krajina/obloha/`)

**Co bylo špatně.** Obloha po západu byla hnědofialová, nadhlavník růžový a nad východním obzorem stál černý pás. Příčiny byly dvě:
výpočet znal jen světlo, které se ve vzduchu odrazilo jednou (za soumraku ho je menšina), a tři barevné kanály brané jako vlnové délky
680, 550 a 440 nm neodpovídají tomu, jak barvy skládá oko a monitor.

**Vícenásobný rozptyl.** S. Hillaire (2020, doi:10.1111/cgf.14050): tabulka Ψ říká, kolik světla v dané výšce a při dané výšce Slunce
přichází po druhém a dalších rozptylech ze všech stran. Tabulka má 24 výšek × 64 výšek Slunce a je spočítaná předem (`npm run obloha`,
3 s, `src/data/psi.json`, 12 kB); shader i výpočet v JavaScriptu ji jen čtou. V kódu je proto místo dalších smyček jedno čtení textury na krok.

**Měřítko.** `npm run obloha:spektrum` spočítá totéž pro 35 vlnových délek (380–720 nm) a převede výsledek přes citlivost oka CIE 1931
do barev obrazovky; vyjde `tools/krajina/obloha/reference.json` (8 výšek Slunce × 25 směrů). Podle něj jsou tři kanály Země proložené
(Nelder–Mead). Průměrná odchylka barev: dřív 19 %, tři kanály při 32 krocích 2,5 %, v aplikaci při 20 krocích 4,0 % (hlídá `test:fakta`).
Pro kontrolu okem byl výsledek porovnaný s poměry barev na 16 volných panoramatech soumraku z Poly Haven (CC0; v aplikaci nejsou).

**Stín Země.** `osvit()` počítá, jaká část kroku leží mimo stín planety (dřív celý krok ano/ne: v obraze byly schody a na Venuši světlé
oblouky). Nad obzorem proti Slunci tak stoupá šedomodrý pás – stín Země – a nad ním růžový Venušin pás. Do zajímavostí po přistání přibyly
dvě věty, které se ukážou, jen když je co vidět: 🌅 při Slunci 0,5° až −5° a 🎨 při −1° až −9°.

**Proč je modrá hodina modrá.** Nadhlavník po západu barví hlavně ozon. Popsal to E. O. Hulburt (1953, J. Opt. Soc. Am. 43, 113; při
západu dvě třetiny modré) a potvrdili A. Lange a kol. (2023, Atmos. Chem. Phys. 23, 14829). V našem výpočtu bez ozonu zmizí z převahy
modré nad červenou v nadhlavníku 23 % při Slunci 10°, 76 % na obzoru a 92 % při −4°.

**Osvětlení země** v čistém vzduchu podle výpočtu: Slunce na obzoru 1 160 lx, −2° 344 lx, −4° 61 lx, −6° (konec občanského soumraku) 8 lx.

**Světla měst.** Okna, lampy a kostely se rozsvěcují podle výšky Slunce, ne podle nočního vidění oka: od −1° přibývají okna jedno po druhém,
lampy naskočí kolem −3°, při −6° svítí všechno (`nastavVecer` ve `fasady.js`; průběh je odhad). Do 23. 12. 2026 bylo město tmavé až do −8°.

**Co není:** barvy soumraku po sopečné erupci, mraky na obloze Země, světelné znečištění nad městem.

## 17. Ulice, náměstí a stromy zblízka (3.2, `src/render/mobiliar.js`, `src/render/stromy3d.js`)

**Odkud to je.** Ondřej 24. 12. dovolil vzít struktury z jeho modelu Barrandova (github.com/OndrejKaplan-DRM/Barrandov, MIT). Převzato:
paprsek do pokoje za sklem, stopy počasí na zdi, sítě pěti aut (vlastní návrhy bez značek), barvy laku podle četnosti na ortofotu, lavička,
koš a stavebnice předmětů. Do repa Barrandov se odsud nezapisuje.

**Pokoj za sklem** (`pokoj()` ve `fasady.js`). Dlaždice okna z Blenderu dává rám a masku skla. Do 6 cm na bod (zhruba 60 m) se místo
namalovaného skla počítá paprsek: dopadne na zadní stěnu s nábytkem, strop, podlahu nebo boční stěnu; okno má podle čísla záclonu, závěsy,
žaluzii nebo květiny. Přes sklo jde odraz oblohy a obrysu protějších domů (Fresnel ×1,9 za dvojsklo). Záblesk Slunce se přičítá až po světlech a
násobí podílem skutečného osvětlení, takže ve stínu nesvítí (`zablesk()`, společné pro domy a auta).

**Auta** (`tools/krajina/auta.mjs` → `dist/krajina/auta.bin`, 392 kB). Tři podoby: do 20 m podrobná (3 700 trojúhelníků), do 90 m hrubá (1 000),
dál obrys ze 46. Přepínají se po 4 m chůze. V Praze jich stojí do 330 m asi tisíc. Místa určuje `budovy.js`: 3,9 m od osy ulice, 13 m od středu
křižovatky, předkem ve směru jízdy vpravo (levostranný provoz se nerozlišuje). Chodec autem neprojde.

**Stromořadí a náměstí.** `aleje` jsou pevná místa: každá čtvrtá ulice (7,1 m od osy, rozteč 8,8 m) a dvě řady na náměstí. Druh je jeden pro celé
město: v teplých krajích palma, jinde dub, na severu bříza. Kašna stojí 13 m od místa dosednutí stranou pohledu na chrám. Rozmístění i podoba
jsou ilustrace, ne skutečná místa.

**Strom u chodce.** `tools/krajina/stromy/blizke.mjs` vyveze z EZ-Tree tytéž stromy, ze kterých je atlas: dub 2 200 + 10 600 trojúhelníků, zimní
dub, palma 1 300 (244 kB a textury 175 kB). Do 30 m se obrázek schová (měřítko 0) a na jeho místě stojí síť se stejným natočením, výškou a
barvou, nejvýš 18 kusů od druhu. Telefon a úsporná kvalita zůstávají u obrázků.

**Stíny stromů.** Obrázek stromu má vlastní materiál pro mapu stínů: obdélník se natočí ke Slunci i do výšky, protože koruna je zhruba kulatá.
Světlo na stromu se čte v bodě před korunou, takže strom nestíní sám sebe, ale stín domu ho zakryje.

**Hrany.** Hloubka celého obdélníku stromu se bere podle kmene (jinak se obdélníky protnou). Okraje listí vyhlazuje pokrytí vzorků; barva se
váží krytím a `DOF_FS` krytí nad 0,86 bere jako plné. Zdi schované za sousedem mají hloubku o 0,2 % větší, jinak jejich hrana v rovině průčelí
problikává. Střecha stíní oběma stranami.

**Roční období stromů** (`obdobi()`): začátek a konec vegetace podle mezinárodních fenologických zahrad (Rötzer a Chmielewski 2001, Climate
Research 18, 249; v Česku 15.–25. dubna a 25.–30. října, začátek +2,3 dne na 100 km k severu) a dubu letního (rašení 17. dubna, plné olistění
6. května; Bartošová, Mendelova univerzita). Na 50° s. š.: listí od 27. dubna, žloutne od 4. října, holé stromy od 5. listopadu.

**Cena** (náměstí v Praze, 640 × 360, měřeno na volání WebGL za dva snímky): před 32 volání a 513 tisíc trojúhelníků, teď 64 a 1,17 milionu.
Na skutečné grafice neměřeno.
## 18. Dvanáct grafických principů (3.3, `src/render/obraz.js`, `povrchy.js`, `tonovani.js`)
Zadání (Ondřej 24. 12. 2026 20:10): na planetách a při procházení terénem uplatnit Procedural Noise, Normal Mapping, Roughness Map, Ambient
Occlusion, Soft Shadows, Subsurface Scattering, Planar Reflection, Water Caustics, Fresnel Rim Light, Volumetric Fog, Emissive Bloom, ACES
Tone Mapping; 25. 12. 3:11 doplnil, že je chce dodržet na povrchu všech planet, kde je to možné. Větev `iterace-35`. Kde který princip působí a proč
jinde ne: `docs/PRINCIPY_3_3.md` (změřeno `tools/test/principy.mjs`), obrazový přehled skládá `tools/test/principy_prehled.mjs`.

| Princip | Před 3.3 | V 3.3 | Přepínač `S.efekty` | Kvalita |
|---|---|---|---|---|
| Procedural Noise | terén, půda, vlny, oblaka | navíc trhaná mlha a střídání dvou měřítek skenu (dlaždice se neopakuje) | – | 0–2 |
| Normal Mapping | jen tělesa bez vzduchu, písek, Měsíc z oběžné dráhy | reliéf kamenů, půdy Marsu, sněhu a štěrku ze skutečných skenů | `normaly` | 0–2 |
| Roughness Map | nebyla (Lambert) | drsnost ze skenu řídí lesk GGX; prach Měsíce a Marsu se neleskne | `drsnost` | 0–2 |
| Ambient Occlusion | jen zapečené | zastínění koutů z hloubky obrazu (poloviční rozlišení, 10 vzorků) | `kouty` | 1–2 |
| Soft Shadows | pevné rozmazání, nízké kameny bez stínu | rozmazání podle velikosti Slunce na obloze a vzdálenosti překážky; druhá mapa 30 × 30 m | `stiny` | 1 úsporně, 2 plně s jemnou mapou |
| Subsurface Scattering | listí a tráva | sníh, led a kry: měkčí a modřejší přechod do stínu, prosvítání tenkých krajů, jiskření | `uvnitr` | 0–2 |
| Planar Reflection | voda odráží jen oblohu | zrcadlo krajiny v moři, jezerech a v metanu na Titanu | `odraz` | 2 |
| Water Caustics | nejsou, moře je neprůhledné | síť světla na dně mělčiny, lom a útlum podle hloubky | `kaustiky` | 1–2 |
| Fresnel Rim Light | voda, okraj planet | odraz oblohy a Slunce na šikmých plochách kamenů, ledu a sněhu | `okraj` | 0–2 |
| Volumetric Fog | opar podle výšky | ranní přízemní mlha ve vlhkém podnebí a paprsky Slunce za stromy, domy a kopci | `mlha` | mlha 1–2, paprsky 2 |
| Emissive Bloom | jen záře kolem Slunce | jasná místa krajiny září do okolí (okna, lampy, odlesky) | `bloom` | 2 |
| ACES Tone Mapping | vlastní křivka | ACES (Hill) se zachovaným odstínem a mírnější patou, jde vypnout | `aces` | 0–2 |

**Průběh kreslení.** Kvalita 1 a 2 na počítači: obloha s vesmírem do `poz`, krajina s plným rozsahem jasu do `kraj` (HalfFloat, 4 vzorky, hloubka
32 bitů; `uHdr = 1` vypne křivku v látkách), potom zastínění (½) a jeho rozmazání po téže ploše, mlha (¼), záře (¼ a ⅛) a závěr `KON_FS`: ostrost,
zastínění, mlha, tónová křivka. Telefon, kvalita 0 a oblačná moře obrů kreslí jako dřív přímo na obrazovku; křivka je tatáž (`kTone`).
**Skeny** (`dist/krajina/povrchy.webp`, 1,8 MB, `tools/krajina/povrchy.py`): deset vrstev 512 × 512, v každé světlost, sklon u, sklon v, drsnost. Poly Haven
a ambientCG, vše CC0 (seznam v `CREDITS.md`). Vrstva 9 je láva (místo drsnosti žár), zatím nepoužitá – připravená pro lávová jezera Io.
**Stíny.** `sunL.shadow.bias = −0,0004` znamenalo při dosahu 3 000 m posun o 1,2 m: nic nižšího stín nemělo. Posun teď řeší shader. Vzdálenost překážky
se odhadne ze šesti porovnání mapy posunutých ke Slunci o 0,3 až 86 m, z ní poloměr rozmazání = vzdálenost × úhlový poloměr Slunce. Na Merkuru jsou
proto stíny měkčí než na Zemi, na Plutu ostré jako břitva. Druhé světlo `nearL` nesvítí, jen nese jemnou mapu; pořadí světel ve shaderu je
[Slunce, nosič, těleso na obloze], bez jemné mapy [Slunce, těleso].
**Mlha je ilustrace počasí:** podíl rán s mlhou podle podnebí (Köppen) je odhad, den a místo rozhodne otisk; s výškou Slunce se do 24° rozpustí. Jen Země.
`S.surf.mlha = 0…1` ji nastaví natvrdo (zkoušky, příběhy).
**ACES:** násobek 1,368 drží jas osvětlené půdy (0,25), 65 % odstínu se bere z nejjasnější složky (čistý ACES posouvá rudou do žluta), pod jasem 0,2
přechází do původní křivky (čistý ACES srazí 0,03 na 0,012 a stinná strana lesa byla černá).
**Srovnání a cena:** `node tools/test/efekty.mjs <složka> '<místa>' '<varianty>'`, s `MERIT=1` i doba snímku. V aplikaci tajné menu → „Obraz krajiny“.
Doba snímku v softwarovém kreslení, 1280 × 720, medián z osmi, bez jiné zátěže (24. 12. 2026). Na skutečné grafice budou poměry jiné, hlavně čtení textur
je tam levnější; rozhodne zkouška na T460.

| | Mars, Slunce 14° | Ranní les s mlhou |
|---|---|---|
| Verze 3.2 | 711 ms | 989 ms |
| 3.3, všechny principy vypnuté | 674 ms | 891 ms |
| **3.3, všechno zapnuté** | **865–933 ms** (+ 27 %) | **1 340 ms** (+ 35 %) |
| bez měkkých stínů | 729 ms | 999 ms |
| bez zastínění koutů | 933 ms | 1 325 ms |
| bez mlhy a paprsků | 1 057 ms | 1 326 ms |
| bez záře | 974 ms | 1 377 ms |
| bez reliéfu, drsnosti, okraje, světla uvnitř (každé zvlášť) | 837–1 031 ms | – |

Měření kolísá o 50 až 100 ms, takže jediná cena, která z něj čouhá, jsou **měkké stíny: asi čtvrtina snímku**. V běžné kvalitě proto stíny čtou mapu
napůl (3 hledání a 6 vzorků místo 6 a 10) a jemná mapa se nekreslí: na Marsu z toho zbylo asi 4 % (805–906 ms se stíny, 821–826 ms bez nich).
Drobné kameny v běžné kvalitě stín nemají, jejich stín je menší než dílek velké mapy (11 cm).

**Cena po dodělání vody a křovin (26. 12. 2026, 960 × 540, medián z osmi snímků, stroj bez jiné zátěže, softwarové kreslení, ms):**

| | pláž | jezero | les | Praha | Mars | Měsíc |
|---|---|---|---|---|---|---|
| kvalita 2, všechno zapnuté (dvě měření) | 1 062 / 1 040 | 1 110 / 1 108 | 1 299 / 1 294 | 1 438 / 1 430 | 533 / 527 | 535 / 530 |
| bez měkkých stínů | 982 | 1 044 | **1 021** | **1 255** | 461 | 467 |
| bez zrcadla | **958** | **999** | 1 234 | 1 349 | – | – |
| bez kaustik | 1 005 | 1 001 | – | – | – | – |
| bez kresby, reliéfu, drsnosti, okraje a světla uvnitř | 979 | 1 027 | 1 275 | 1 435 | 492 | 519 |
| bez zastínění koutů / mlhy / záře (každé zvlášť) | 1 031 / 1 045 / 1 030 | 1 089 / 1 103 / 1 081 | 1 290 / 1 288 / 1 276 | 1 419 / 1 424 / 1 417 | 513 / 529 / 521 | 514 / 527 / 520 |
| všechny principy vypnuté | 721 | 758 | 877 | 1 078 | 396 | 419 |
| **kvalita 1**, zapnuté / vypnuté | 899 / 690 | 946 / 741 | 1 089 / 870 | 1 249 / 1 076 | 480 / 401 | 482 / 428 |
| **kvalita 0**, zapnuté / vypnuté | 379 / 351 | 394 / 365 | 497 / 471 | 595 / 578 | 276 / 244 | 302 / 281 |

V lese a ve městě stojí nejvíc měkké stíny (12–21 % snímku), u vody zrcadlo (10 %). Kvalita 0 je dvakrát až třikrát levnější než plná: na slabém
stroji pomůže víc než vypínání jednotlivých principů. Rozdíly pod 30 ms jsou v šumu měření.

### Voda (25. 12. 2026)
| Modul | Co dělá |
|---|---|
| `render/pobrezi.js`, `dist/krajina/pobrezi.webp`, `tools/krajina/pobrezi.{c,py}` | skutečné pobřeží Země: vzdálenost od břehu ±4 km, jezero × moře, směr na souš, nejbližší břeh |
| `render/brehy.js` | kam dosednout (pláž, skalisko, útes, led), směr k vodě, zástavba za pláží; na Titanu a Io z `jezera.js` a `data/jezera.js` |
| `render/breh.js` | tvar: zátoka mezi mysy, násep, bloky skal (Voronoi), útes; látky a druh vody podle podnebí; zamrzlá voda |
| `render/teren.js` | výška nad hladinou, dno do 30 m (hlouběji se nekreslí), síť hladiny a podkladu z týchž trojúhelníků |
| `render/voda.js` | vlny (26 vln do dlaždice 6 m, každý snímek), kaustiky z nich, obloha pro odraz (kopule 128 × 64), zrcadlová kamera, shader hladiny a všeho pod ní |
| `render/lava.js` | krusta z ker a žhavý pás, barva a jas z teploty; světlo lávy na břehu |

**Odraz krajiny** (25. 12. večer): zrcadlo má vlastní hloubku (`tZrh`), podle ní se odraz posune o skutečnou vzdálenost předmětu; bere se pět vzorků podél
sklonu vlny a plošky odvrácené od oka se překlopí (`videt()`). Bez toho byly pod zastíněným útesem ostré tmavé čárky.

Pořadí ve snímku: vlny a kaustiky → obloha pro odraz → zrcadlo → obloha → krajina (dno, skály) → podklad hluboké vody (jen kde není nic nakresleného) →
hladina (násobí, co je pod ní, a přičte odraz) → závěr obrazu. Kvalita 1: bez zrcadla; kvalita 0 a telefon: neprůhledná hladina s odhadem barvy dna.
Ladění: `tools/test/okno.mjs` (trvalé okno, pokus za 3–5 s), srovnání `tools/test/efekty.mjs` (`adj`, `azb`, `kvode`, `utes`), tabulka princip × těleso
`tools/test/principy.mjs`. Hloubku, drsnost dna a průměr kaustik proti přesnému výpočtu paprsky ověřil `tools/krajina/kaustiky.py`.

### Reliéf bez schodů a paprsků (25. 12. 2026 odpoledne, `teren.js`, zkouška `npm run test:relief`)
| Vada | Příčina | Teď |
|---|---|---|
| zubatá černá čára přes celou krajinu Měsíce, Merkuru, Kallisto… (od 2.2) | val kráteru se v dosahu 2,6 poloměru usekl, u kráteru o průměru kilometr schodem až 1,9 m | val dojde na hranici dosahu přesně na nulu |
| svislé pruhy jiného jasu od nohou k obzoru (Pluto, Triton, Ganymed) | místo přistání je uzel mřížky šumu, ostré hrany `|šum|` všech oktáv se tam sbíhají | hřbety zaoblené: √(š² + 0,05²) |
| svahy v dálce rýhované do paprsků | trojúhelníky 5× delší do hloubky než do šířky a vlny kratší než rozteč prstenců | 336 výsečí × 216 prstenců, vlna doroste mezi dvěma a čtyřmi roztečemi (`fbmK`), nejmenší kráter 1,6 rozteče |
| zem Merkuru 4,5× tmavší než měsíční | albedo v katalogu je u Merkuru blízko Bondovu | geometrické albedo 0,142 (NASA NSSDCA) v `krajiny.js` |
| dno prosvítalo hladinou jako tmavé čárky pod obzorem | dech moře počítala hladina ve vrcholech, dno v každém bodě | od 60 do 200 m dech slábne na nulu, rezerva hloubky roste s dálkou |

### Oslnění, města a svahy u břehu (25. 12. 2026 večer)
| Vada | Příčina | Teď |
|---|---|---|
| Slunce oranžově svítilo skrz hustou korunu | zákryt se počítal z výšek terénu | `GLARE_VS` čte krytí hotového obrazu krajiny ve 24 bodech kolem kotouče |
| dlažba měst u členitého břehu ve svislých skalách (Honolulu až 86°) | tvar břehu se počítal po srovnání města, bloky skal pokračovaly do vnitrozemí | bloky jen u stěny (`st` v `breh.js`), ulice srovnané až k vodě (`meste` v `teren.js`); nejprudší ulice 7° |
| domy vesnice zapuštěné ve stěně (Lofoty) | kopec za pláží nabíhal na pevné délce | délka náběhu podle výšky kopce (`strmost`): u vesnic 15°, jinde asi 30° |
| holý svah nad pláží vypadal jako duna | les roste v ostrůvcích po stovkách metrů | křoviny v chomáčích 30–480 m od vody (`kroviny()` ve `stromy.js`) |

Hory a krátery planet z oběžné dráhy (`src/render/relief.js`) jsou popsané v `DECISIONS.md` (25. 12. večer) a v `zdroje/MAPY.md`.

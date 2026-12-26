# CLAUDE.md – instrukce pro AI (čte se automaticky)

Projekt **Sluneční soustava 200**: samostatný 3D model Sluneční soustavy v prohlížeči (Three.js r187 + esbuild), 201 těles ve skutečném
měřítku a na skutečných drahách, dospělé a dětské rozhraní. Autor a zadavatel: Ondřej Kaplan (komunikace česky, tyká se, oslovení „Ondro“;
AI vystupuje jako „Kristína“). Kód píše AI podle jeho zadání, on dělá odbornou kontrolu a zkouší na zařízeních.

**Než začneš, přečti:** `TODO.md` (co se právě dělá a co je hotové), `DECISIONS.md` (proč je co tak, jak je), `ARCHITECTURE.md` (moduly),
`docs/NARATIVNI_DILY.md` (od 17. 12. 2026 postup dalšího vývoje: nejdřív příběh dílu, pak funkce do něj, pak zkoušky).
Nejnovější předávka sešny je v projektových dokumentech claude.ai (`claude/Soustava200_predavka_*.md`); repo je ale hlavní zdroj pravdy.

## Stav větví (aktualizuj při každé změně)
- `main` = `f5df026` – verze 2.4b (6. 12. 2026 sloučeno s Ondřejovým „ano“ z `iterace-29`; předtím 2.0 = `7a0831c`). Na webu
  (`gh-pages`) je od 6. 12. 2026 také 2.4b (`8faf5f7`).
- `iterace-25` – verze 2.1 (zkušební, 24. 11. 2026): atmosféry a složení, srovnání ve dvojici, pásy, pohled z povrchu s panelem
  a vodítky, kalibrace poloh proti JPL Horizons, referenční snímky. Regrese prošla (viz `TODO.md`). Do `main` jen s Ondřejovým „ano“.
- `iterace-26` – verze 2.2 a 2.2b (zkušební, 24. 11. 2026, z `iterace-25`): krajina a obloha z povrchu (rozptyl světla, výškové mapy
  Měsíce a Marsu, `docs/KRAJINA.md`), přistání zaměřovacím křížkem; 2.2b: stav tlačítek přistání a vzletu, kolečko u povrchu,
  noční vidění, přisvětlení na povrchu, stíny terénu, plošší oblaka obrů s věžemi. Do `main` jen s Ondřejovým „ano“.
- `iterace-27` – verze 2.3 (zkušební, 25. 11. 2026, z `iterace-26`): chůze po povrchu (`ui/chuze.js`), sestup z výšky, přistání
  dvojklikem a kolečkem pod kurzor, zajímavosti po přistání, prstence s vysvětlením, oblaka obrů v pohybu. Zkouška `t_23`. Do `main`
  jen s Ondřejovým „ano“.
- `iterace-28` – verze 2.4 (zkušební, 29. 11. 2026, z `iterace-27`): přistání a vzlet jednou křivkou (`ui/prechod.js`), žádný odlet
  z povrchu omylem, oslnění, „Slunce odsud“ v zajímavostech, moře se sluneční a měsíční cestou. Zkouška `t_24`. Do `main` jen
  s Ondřejovým „ano“.
- `iterace-29` – verze 2.4b (zkušební, 5. 12. 2026, z `iterace-28`): nahrávání testu se Screenshoterem (`?nahravani`, tajné menu),
  `src/ui/nahravani.js`, `src/vendor/screenshoter.js`. Zkouška `t_nahravani`. Do `main` jen s Ondřejovým „ano“.
- `iterace-30` – verze 2.5 (zkušební, 5. 12. 2026, z `iterace-29`): Screenshoter 0.2.0 jako poslední položka ☰ (zapnout / vypnout),
  verze ve složce na disk (`tools/build/build_slozka.mjs`, složka `AppScrnShts`). Zkoušky `t_nahravani`, `t_slozka`. Do `main` jen
  s Ondřejovým „ano“.
- `iterace-31` – verze 2.6 (zkušební, 6. 12. 2026, z `iterace-30`): Screenshoter 0.3.0 (zapnutí jedním kliknutím v ☰, výběr složky
  aplikace v témže kliknutí, `Screenshots/` vedle `index.html`, WebP s XMP, série s klipem), přistání 3 s a vzlet 2,6 s, kotouče
  Slunce a Měsíce z povrchu ×K „jako okno“ (u zatmění ×1). Zkoušky `t_26`, `t_nahravani`, `t_slozka`. Do `main` jen
  s Ondřejovým „ano“. Rozpracováno dál: jezera Titanu a lávová jezera Io.
- `iterace-32` – verze 3.0b (zkušební, 17. 12. 2026, z `iterace-31`): Výpravy vesmírem (vyprávěné díly, 9 témat × 4, zdroje, kvízy;
  všech 36 dílů namluvených v `dist/vo/`, hlas ElevenLabs Katy v4), Slunce žluté (bílé jen ve výpravě) se skvrnami podle SILSO,
  akce výprav `nad`/`strana`/`gamma`/`velikost`/`jas`/`mrizka`/`bila`, stromy z atlasu EZ-Tree podle Köppena a ročního období
  (`src/render/stromy.js`, `tools/krajina/stromy/`), dráhy s mizejícím koncem, klouzavý přílet (4 s). Do `main` jen s Ondřejovým
  „ano“. Klíč ElevenLabs jen v `~/.eleven_key`. Krajina po připomínkách 17. 12. 14:26: kameny `src/render/kameny.js` (tvary, Golombek),
  půda Marsu z fotky, duny a štěrk v poušti, hloubka ostrosti krajiny, skalisko uprostřed oceánu, okna na povrchu uklizená.
- `iterace-33` – verze 3.1 (zkušební, od 17. 12. 2026, z `iterace-32`): vyprávěné příběhy P01 Slunce nespěchá, P02 Slunce
  o půlnoci, P14 Slza stará 13,8 miliardy let, P15 Buňka, která nikdy neumřela a P16 Kulička na Václaváku (všechny namluvené,
  Katy v4), Počkám na tebe,
  nitro Slunce podle Modelu S a panel Nitro Slunce, Průvodce místo 100 dlaždic, ☰ po oddílech, zlatá hodina a zlatá cesta,
  bledý Měsíc na denní obloze (22. 12.); P16 namluven a hratelný 22. 12. (74 replik, 1 962 kreditů). Zkoušky `test:pribehy`, `t_pribeh`, `t_cekam`, `t_mesic_den`, `t_nitro`, `t_trava`,
  `t_dosah`. Do `main` jen s Ondřejovým „ano“. Text příběhu se mění jen v `src/data/pribehy/`, potom `npm run scenar`;
  namluvený text neměnit (nový klíč = nové kredity), akce a `od` kapitol ano.
- `iterace-34` – verze 3.2 (zkušební, od 23. 12. 2026, z `iterace-33`): iterace kvality (`docs/KVALITA_3_2.md`). Obrazy všech pěti příběhů
  z Blenderu, skutečných panoramat a skenů (`dist/obr/`, `tools/ilustrace/`), Průvodce s plakáty, vlastní písmo ikon, titulky v pruhu kina,
  skutečná oblačnost Země, světlo oblohy v krajině, celá tělesa na telefonu. Scény a přístroje příběhů jsou v `src/render/pribehy/`
  a `src/ui/pribehy/`. Namluvený text beze změny. Do `main` jen s Ondřejovým „ano“. 24. 12.: oblačná moře obrů z panoramat
  (`oblaka.js`, `tools/ilustrace/oblaka/`), soumrak Země (`psi.json`, `npm run obloha`), karty úkazů podle dnešního modelu; šestý
  příběh P17 „Elektron není kulička“ (namluvený 24. 12., 85 replik, 2 257 kreditů); Slunce ve filtrech H-alfa a 304 Å ze skutečných snímků. Města podle repa `Barrandov` (jen číst, pracuje na něm jiná sešna): `mobiliar.js`
  (auta, kašna, lavičky), `stromy3d.js` (stromy u chodce jako sítě), pokoj za sklem ve `fasady.js` – `docs/KRAJINA.md` 17.
  Uzavřená 24. 12. večer (obrazy P15 včetně telefonu), balíček u Ondřeje.
- `iterace-35` – verze 3.3 (rozdělaná, od 24. 12. 2026 20:10, z `iterace-34`): **dvanáct grafických principů** na planetách a při chůzi terénem. Závěr obrazu
  `src/render/obraz.js`, látky ze skenů `povrchy.js`, tón `tonovani.js` (ACES); přepínače `S.efekty` v tajném menu. 25. 12.: voda se skutečným pobřežím
  (`pobrezi.js`, `brehy.js`, `breh.js`, `voda.js`), moře Titanu, láva na Io (`jezera.js`, `lava.js`), hory a krátery z oběžné dráhy (`relief.js`), křoviny
  za pláží. Popis `docs/KRAJINA.md` 18, stav a zkoušky `TODO.md`. Do `main` jen s Ondřejovým „ano“.
- Body návratu: `iterace-24`, `verze-1.2`, `verze-1.1-stabilni`, `7a0831c` (2.0).

## Spuštění
```sh
npm i three@0.187.0 esbuild sharp     # jednou po klonu
./build.sh                            # src/ → dist/app.js (= npm run build)
node tools/test/tut.mjs /tmp/tut      # regresní ukázka ovládání, musí dát 10/10 (= npm test)
npm run test:fakta                    # shoda dat, textů a výpočtů (201 těles)
npm run test:model                    # polohy planet, Pluta a Měsíce proti JPL DE422, roky −1000 až 3000
npm run test:vernost                  # pohled z povrchu: 996 náhodných případů proti JPL Horizons
npm run test:sceny                    # referenční scény (přechody Phobosu a Deimosu, zatmění, konjunkce) proti JPL Horizons
node tools/test/t_krajina.mjs /tmp/tk # krajina a obloha z povrchu (2.2): režimy, výškové mapy, barvy oblohy, moře → pevnina
node tools/test/krajina_snimky.mjs /tmp/kraj [jméno,…]   # 25 pohledů z povrchu (den, západ, noc, Grónsko v noci, Mars, Měsíc, obři…)
node tools/test/pristani_snimky.mjs /tmp/pr            # tok přistání v 5 snímcích (karta, míření, sestup, povrch, vzlet kolečkem)
node tools/test/t_mesta.mjs /tmp/tm                     # 3.2: města, vesnice, duny – půdorys 120 měst bez prohlížeče, pak v aplikaci
node tools/test/t_oblaka.mjs /tmp/ob                    # 3.2: oblačná moře obrů, prstence Saturnu, sestup, telefon (asi 6 min)
npm run obloha && npm run obloha:spektrum               # 3.2: tabulka vícenásobného rozptylu Země a její měřítko (po změně ZEME v krajiny.js)
node tools/test/t_23.mjs /tmp/t23                       # 2.3: úvod, řada karty, dvojklik, sestup, zajímavosti, chůze, oblaka, prstence
node tools/test/t_24.mjs /tmp/t24                       # 2.4: předání kamer, žádný odlet omylem, dvojí Esc, let napodruhé, oslnění, Měsíc v noci
node tools/test/t_nahravani.mjs /tmp/tn                 # 2.6: Screenshoter 0.3 z ☰ (WebP+XMP, svg, série, 5 cyklů), pás úplného zatmění
node tools/test/t_26.mjs /tmp/t26                       # 2.6: kotouče Slunce a Měsíce z povrchu, přistání 3 s, vzlet 2,6 s
node tools/test/t_30b.mjs /tmp/t30b                     # 3.0b: žluté/bílé Slunce, akce výprav (nad, strana, velikost, jas, mřížka), západ
npm run test:pribehy                                    # 3.1: scénáře příběhů – akce, parametry, prameny a každé číslo proti modelu
npm run scenar                                          # 3.1: scénář s časováním a tabulka funkcí z dat příběhu
node tools/test/t_pribeh.mjs /tmp/pb p01                # 3.1: celý příběh se snímkem každé repliky a návratem stavu (~12 min; KAP=0,3 vybrané)
node tools/test/t_dosah.mjs /tmp/dosah                  # 3.1: každá základní funkce má viditelný ovladač (6 sestav, dospělí i děti)
node tools/test/t_mesic_den.mjs /tmp/md                 # 3.1: bledý Měsíc na denní obloze z okna P15 (poloha, fáze, jas proti obloze)
node tools/test/t_nitro.mjs /tmp/nitro                 # 3.1: panel Nitro Slunce – klávesy po vrstvách, údaje, 5× otevřít a zavřít bez úniku
node tools/test/t_trava.mjs /tmp/tr                      # 3.1: tráva – posazení, ukotvení při chůzi, kde být nemá, rozpočet vrcholů
node tools/test/sonda_nitro.mjs /tmp/n kroky.json       # 3.1: sonda vzhledu: [["jméno","kód",čekání ms],…]
node tools/test/prohlidka_ui.mjs /tmp/ui [jméno,…]      # 3.2: 18 oken a stavů rozhraní na snímcích (kontrola zrakem)
node tools/test/scena2d.mjs /tmp/s '[["jm","scéna",[["fáze",4]],"390x844"]]'   # 3.2: scéna příběhu bez aplikace za vteřiny (GL=1 pro panoramata, PNG=1 bez ztrát)
HLAS=1 node tools/test/t_pribeh.mjs /tmp/pb p01         # 3.2: příběh v tempu skutečných nahrávek s kontrolou textů (8–10 min)
MOB=1 OKNO=390x844 node tools/test/sonda_pribeh.mjs /tmp/sp p16 '[["jm","akce|akce",2000]]'   # místo v příběhu na telefonu
OKNA=povrch node tools/test/t_okna.mjs /tmp/ok nb1280,iphone   # 3.2: jen jedno okno na vybraných sestavách
npm run obrazy                                          # 3.2: soupis obrazů → zdroje/ILUSTRACE.md
GL=1 MS=1 node tools/test/scena2d.mjs /tmp/s '[…]'       # 3.2: totéž a cena snímku v ms (bez jiné zátěže)
python3 tools/slunce/filtry.py stahni /tmp/slunce       # 3.2: snímky GONG a SDO, potom -I … mapa a mapa304 (dist/maps/slunce_*)
node tools/test/efekty.mjs /tmp/ef '<místa JSON>' '<varianty JSON>'   # 3.3 (iterace-35): týž snímek s principy a bez nich; MERIT=1 i doba snímku
node tools/test/principy.mjs /tmp/princ [id,…]          # 3.3: tabulka princip × těleso ze změřených rozdílů obrazu (asi 25 min)
node tools/test/t_voda.mjs /tmp/tv                       # 3.3: břeh, dno, kaustiky, zrcadlo, led, Titan, láva, úklid (2 min)
npm run test:relief                                     # 3.3: reliéf bez prohlížeče – krátery bez schodů, hřbety, mřížka (5 s)
node tools/test/t_mista.mjs /tmp/mista [earth,…]         # 3.3: přistane na všech pojmenovaných místech a městech u moře, sklon země, obraz, mřížky (12 min)
node tools/test/t_hory.mjs /tmp/hory                    # 3.3: hory a krátery z oběžné dráhy, stíny, paměť map (11 min)
python3 -I tools/maps/relief.py <id> <zdroj> <výstup>   # 3.3: mapa sklonů z výškového modelu, potom sedi_relief.py (poloha) a over_stiny.py (stíny)
node tools/test/okno.mjs 9333 dist 960x540              # 3.3: ladicí okno, příkazy po HTTP (místo, snímek, výměna shaderu) za 3–5 s
node tools/test/t_struna_zvuk.mjs                       # 3.2: tóny struny P17 (110, 220, 330 Hz)
GL=1 node tools/pribehy/plakaty.mjs p01                 # 3.2: plakát příběhu z jeho scény
python3 -I tools/predlohy/hledej.py mammoth             # 3.2: volné 3D předlohy (CC0, CC BY) dřív než vlastní model
node tools/test/sonda_povrch.mjs /tmp/sonda '[["mars",18.44,77.45,25,120]]'   # sonda vzhledu: snímky z povrchu (těleso, š, d, Slunce °, odklon °)
node tools/build/build_offline.mjs /tmp/S200.html --hi   # jeden soubor HTML na flashku (musí mít < 400 MB)
node tools/build/build_slozka.mjs /tmp/S200_slozka       # 2.5: složka na disk (index.html + data/ + Screenshots/ + NAVOD.txt)
node tools/test/t_slozka.mjs /tmp/S200_slozka/SlunecniSoustava200_v2_6   # složka z file://; CHROME=1 xvfb-run -a … = skutečný Chrome
```
Další zkoušky v prohlížeči (`t_preload`, `t_karty`, `t_displej`, `t_pasy`, `t_obloha`, `t_scena`, `t_povrch`, `t_l2`, `t_okna`, `t_hi`)
spouštěj **po jedné** a během nich nic nesestavuj. Playwright je globálně v `/home/claude/.npm-global/lib/node_modules/playwright`,
`playwright install` nespouštět. Snímky: `node tools/test/shot.mjs <složka> '<JSON kroků>'`.

## Pravidla (nepřekračovat)
1. **Do `main`, na web (`gh-pages`) ani do artefaktu claude.ai nic bez Ondřejova výslovného souhlasu.** Odesílá se jen pracovní větev:
   `git -c push.negotiate=true push -q origin <větev>`; před každým odesláním `git ls-remote origin`.
2. Nová práce = nová větev z `main` (čísla `iterace-23`, `-23b`, `-24`, `-25` jsou obsazená). Značky (tagy) přes proxy neprojdou – místo nich větev.
3. **Commituj často** (po každém ucelené kroku, i rozpracovaný stav s „WIP“): kontejner se umí restartovat uprostřed práce a co není
   v Gitu, je pryč. Dlouhé výpočty musí ukládat průběžně a umět navázat.
4. Commit končí řádky `Co-Authored-By: …` a `Claude-Session: …` podle pokynu sešny.
5. Stránka nesmí nic načítat z cizích serverů. Každý vnější zdroj (data, mapy, texty, fotky) do `CREDITS.md` a do `zdroje/`.
6. E-mail autora jen v nápovědě aplikace. Verze na flashku = složka s více soubory (`build_slozka.mjs`), celkem do 1 GB (Ondřej 17. 12. 2026:
   „zkusíme se držet do 1 GB“); jeden soubor HTML (`build_offline.mjs`) dál pod 400 MB. Úpravy pro telefon nesmí změnit verzi pro počítač.
7. Repo `SolarSystemExperimentsRepo` (Kosmická výprava) je nezávislá „negativní kontrola“ – nečíst, nic z něj nepřebírat.
8. Číslo verze a datum sestavení se píšou ručně: `dist/index.html` na dvou místech (úvod a nápověda), `README.md`, `CREDITS.md`.
9. `dist/app.js` je výstup sestavení – při konfliktu nesloučit ručně, sestavit znovu.
10. Nové funkce jen na Ondřejovo výslovné zadání; střídmost; osvědčený vzhled z atlasů, žádné barevné experimenty.

## Konvence
- Česky: rozhraní, dokumentace, komentáře, zprávy commitů. Kód formátuje Prettier (`npm run format`), soubory do složek `src/core`,
  `src/render`, `src/ui`, `src/data`, `src/audio`, nástroje do `tools/<oblast>`.
- Fakta z pramenů, ne z paměti: polohy a úkazy z **JPL Horizons** (`tools/model/vernost/hz.py`, mezipaměť `HZ_CACHE`), data těles z NASA
  fact sheets, CO₂ z NOAA GML. Ze sandboxu funguje `curl` na ssd.jpl.nasa.gov, nssdc.gsfc.nasa.gov, naif.jpl.nasa.gov, gml.noaa.gov,
  images-api.nasa.gov; nástroj WebFetch čeká na schválení – nepoužívat. Co je z paměti, označit „neověřeno“.
- Přesnost se dokládá měřením proti nezávislé referenci a mez testu se odvozuje z měření (zhruba dvojnásobek největší odchylky).
- Po každém větším kroku pošli Ondřejovi mřížku snímků, soubor ke spuštění a krátký stav; výsledek jako tabulka „hotovo × neuděláno“;
  vlastní výklady zadání výslovně označ. Zvuk v sandboxu neslyšíš – vždy to napiš.
- Před koncem sešny aktualizuj `TODO.md` a `DECISIONS.md` a commitni je.

## Testovací relace (Screenshoter)
Od 2.6 (Screenshoter 0.3.0) se zapíná poslední položkou ☰ („📷 Zapnout Screenshoter“, `src/ui/nahravani.js`) – v témže kliknutí
výběr složky aplikace; ukládá WebP do `Screenshots/<relace>/` vedle `index.html`. Ondřej posílá zip relace a hlasovky. Zpracování: repo `OndrejKaplan-DRM/Screenshoter` (`CLAUDE.md` tam),
`python3 -I tools/zpracuj_relaci.py <zipy> --out /tmp/relace`. Úkoly do `TODO.md` jako `Z-MMDD-NNN`, podklady do
`zpetna-vazba/RRRR-MM-DD/` přes `tools/zpetna_vazba.py uloz` (jen `RELACE.md` + náhledy 640 px, ne plné PNG ani mřížky).
**Repo nesmí bobtnat:** po každé relaci `python3 -I tools/zpetna_vazba.py prehled zpetna-vazba` (repo Screenshoter); limit 15 MB,
600 souborů, náhledy jen 3 posledních relací. Při „⚠ ZEPTEJ SE ONDŘEJE“ se zeptej, zda smazat staré náhledy, a teprve po „ano“
`uklid … --ano`. Nová verze nástroje = zkopírovat `screenshoter.js` do `src/vendor/`.

## Standardy
Repo je připojené ke skillu sw-standardy (github.com/OndrejKaplan-DRM/STANDARDS, etapa S1, `project.json`, deník `.std/`).
- Začátek sešny: `python3 STANDARDS/scripts/std.py session start "co dnes" --repo .`; záznamy při události (`std log dec|exp|bug|win|warn`,
  `bug` vždy s `--ref` na zkoušku, `exp --res fail` vždy s `--revisit`); lekce v `.std/lessons.md`.
- Konec: `std.py session end "shrnutí" --repo .`, deník spojit (ne přepsat) do `STANDARDS/denik/journal/soustava200.jsonl`
  (`awk '!s[$0]++'`), `std.py digest --global STANDARDS/denik/journal --out STANDARDS/denik/global.md`, commit a push obou rep
  (STANDARDS: `git pull --rebase`, smí se měnit jen deník, lekce a podněty).

**Dlouhé řetězy zkoušek (3.2):** `git worktree add --detach /tmp/zk <větev>` + odkaz na `node_modules`; zkoušky běží na uložené verzi a v repu
se dá dál sestavovat. Příběh na telefonu `MOB=1 OKNO=390x844 RYCHLE=1 t_pribeh` asi 8 minut, na počítači 8–10 minut.

## Pasti (stály čas)
- Město (3.2): zem (`ulice()` ve `fasady.js`) a domy (`budovy.js`) mají stejnou síť – rozteč 70 m a okraj `mestoDc` měnit na obou
  místech. Konstantní přechody mezi vrcholy a body (`vBud`, `vBu2`) musí být `flat`, jinak náhoda ve fasádě zrní.
- Scéna příběhu (3.2) = továrna, která vrací objekt: co je pod `return { … }`, musí být `function`. `const` se tam nikdy nepřiřadí a esbuild
  mlčí. Čekání na posluchače (`ui/pribehy/hra.js`) končí opožděně: konec jedné hry nesmí ukončit další (porovnává se, která čeká).
- Pohyb ve scéně příběhu nikdy podílem na snímek (`x += (cíl - x) * 0.04`): při 3 snímcích/s nedoběhne. Použít `dobeh()` z
  `bunka_kresba.js` (`d.krok(t)`, `d.podil(0.045)`); každý kreslený obraz patří i do `obrazy` scény. Obojí hlídá `test:pribehy`.
- Skript pro Blender musí nastavit `scene.render.engine = 'CYCLES'`, jinak kreslí tiše EEVEE a sklo je černé (`tools/ilustrace/slza.py`).
- Nenakreslené `<canvas>` má 300 bodů a schované okno nulovou šířku: okno nejdřív ukázat, potom měřit a kreslit (Srovnání).
- `zdroje/OBLOHA.md` se tvoří z dat objektů; po ruční změně `obloha.json` ho srovnat (hlídá `test:fakta`).
- Při hře ve scéně (`body.pb-hra`) se ovládání příběhu neukazuje, vrátí ho až ruka u dolního okraje; zkouška kliká do horní části obrazu.
- Slunce (3.2): `S.setSunMode(1|2)` stahuje mapy; v příběhu je předem objednat `S.filtrPredem(m)`. Mapa H-alfa nemá jádra skvrn, ta kreslí shader.
- Povrch (3.2): barvy oblohy ladit podle změřeného poměru barev na snímku (`docs/KRAJINA.md` 14), ne od oka; mezi barvami prachu na
  Marsu nesmí být velký rozdíl asymetrie (duhové kruhy, hlídá `t_krajina`). Výška očí = `hOff` (sestup) + `vez` (vyhlídka nad domy).
- Obraz příběhu (3.2): dřív než vlastní model hledej předlohu (`tools/predlohy/hledej.py`, Poly Haven, Smithsonian, PhyloPic) a deník STANDARDS.
  Pózu lidské ruky nikdy od oka. Nový obraz = řádek v `src/data/obrazy.js`, jinak `test:pribehy` neprojde.
- Obloha (3.2): `SKY_FS` v `krajina.js` a `skyDir` v `atmo.js` jsou tentýž výpočet dvakrát – změna vždy v obou. Stín planety počítat jako
  podíl kroku (`osvit`), ne ano/ne podle středu (schody a oblouky). Koeficienty Země ladit podle `reference.json`, ne od oka.
- Hloubka se píše na bod, ne na vzorek (log depth): hrany v jedné rovině problikávají jako čárkovaná linka. Schovanou zeď posunout
  o 0,2 % dál, obdélníku stromu dát hloubku kmene. Příčinu hledej obarvením (`ZAM` v pomůcce snímků: nahradit text shaderu za běhu).
- Zjednodušení sítě (meshoptimizer) slije úzkou spáru jiné látky do velkého klínu: spáry před zjednodušením přebarvit.
- Textura listí: před zmenšením rozlít barvu do průhledných míst (`rozlij.py`), jinak listí zblízka šedne.
- `krajina/*.bin` do složky a souboru na flashku přidávají obě sestavení podle přípony – nový typ souboru přidat do obou.
- Panoramata oblaků: tenká místa mají krytí bez světla – `zabal.py` je doplní z okolí; rovina se roztahuje na celý rozsah bajtu, meze
  jsou v `more.json`. Změna věže = přepočítat jen okno a vložit s měkkým okrajem (`docs/KRAJINA.md` 15).
- Text, který popisuje chybu modelu („pás je o 100 km jinde“), zestárne: hlídat ho výpočtem (`test:fakta`).
- Ikony v textech jen ze seznamu `tools/ikony/znaky.txt`, jinak prázdný čtvereček (hlídá `test:fakta`).
- Mezipaměť světla v krajině (`hemi`) musí mít v klíči i výšku pozorovatele; přestavba krajiny pod chodcem musí hned posunout oči (`walk.nova`).
- Nová vrstva popisků: vyhnout se `S.labRects`, `S.sipRects` a `S.okna()`; přes kotouč Slunce nebo Měsíce text na tmavém štítku.
- Vzdálenost ke kotouči vždy přes `S.celeAlt(i, alt)` – scénáře jsou psané pro obraz na šířku, na telefonu by těleso přeteklo.
- Titulky příběhu stojí v dolním pruhu kina; změna jejich místa = změna pravidla v `t_pribeh` ve stejném commitu.
- `body.pauza` je jen u výprav; ovládání příběhu se pozná podle `#vy-pill:has(.hl)`.
- Pohled z povrchu: obraz scény nemá skutečný jas. Kotouč nejjasnějšího tělesa nad denní oblohou počítá `COMP_FS` fyzikálně
  (`uMo`, `uMoR`, `uMoC` v `krajina.js`); změnu jasu oblohy nebo těles ověř `t_mesic_den` a v noci `t_24`.
- Akce `pristat` s `od=RRRR-MM-DD` hledá výšku Slunce od poledne UT toho dne: ranní scéna potřebuje datum o den dřív.
- `width: fit-content` s `left: 50%` a `translateX(-50%)` = nejvýš půl šířky okna; centrovat `left: 0; right: 0; margin: 0 auto`.
- `… | grep -c ERROR && další` – grep při nule vrací kód 1 a další krok se nespustí; za `grep -c` dávat `;`.
- Příběhy (3.1): nová akce musí mít rychlou podobu a úklid v `cisto()`; kontrolní slovo `ceka` čeká až PO dořečení věty (ve výpravách
  před ní). `body.pribeh` schovává vše mimo `.vy-ui` a `.pb` – nový prvek příběhu bez třídy `.pb` nebude vidět.
- `classList.toggle(x, undefined)` přepíná, nenastavuje – vždy `!!hodnota`. `[hidden]` přebije vlastní `display` – přidat pravidlo.
- Dlouhý výpočet (proudění) v C, ne v numpy: 4 minuty místo půl hodiny.
- Kameny (3.0b): rozmístění silným hashem `hS` (hash2 dává spirály), výška z `gridY` (ne `yAt`), po přestavbě mřížky `usadit`;
  zkouška `kamenyLev` v t_23. Krajina kreslená do vlastního cíle (hloubka ostrosti) dává lineární barvy: sRGB a alfa řeší `DOF_FS`.
- Kontroly barvy obzoru jen nad mořem (skalisko 30° s. š., 40° z. d.) – v Praze domy, na venkově les.
- Uprostřed oceánu (pevnina > 25 km) `adjust` vrací stejné místo s `more: 1` (skalisko), u pobřeží posun na pevninu.
- Testovací háčky: `window.S200 = { S, ui, sim, A, mob, zv, orient, uk, sk, F, obloha, povrch }`; úvod zavřeš `#sp-go`.click().
- Verze ve složce (2.5): z `file://` Chrome nedovolí `fetch` sousedních souborů a obrázek ze souboru znečistí plátno – data musí
  jít přes zavaděč v `index.html` (`data/<cesta>.js`, blob). Nový způsob načítání souborů v aplikaci = ověřit `t_slozka`.
  Obrázek v obraze stránky (ikony, fotky, pozadí) musí být data URL nebo blob, jinak ho Screenshoter nevykreslí (`vynechano`).
- Klávesy: kdo bere klávesnici přes `stopImmediatePropagation` na `window`, musí propustit samotné Ctrl/Alt/Shift/Meta
  (pravý Ctrl = snímek Screenshoteru; scéna oblohy ho 2.6 dřív spolkla).
  `decodeAudioData` odpojí ArrayBuffer (délku čti předem).
- `pkill -f <vzor>` zabije i vlastní shell – procesy ukončuj podle PID.
- Horizons: tělesa s kladnou západní délkou chtějí východní délku se záporným znaménkem (Mars, Měsíc, Io…); záporná délka sama nic neznamená.
- Testy proti Horizons nastavují stejné ΔT (`setDeltaT`): Horizons po roce 2027 drží 69 s, aplikace extrapoluje parabolou.
- „Sníh“ z bílých kostiček na Zemi a tečky v Mléčné dráze (v `main` a starších verzích) nebyly vada swiftshaderu, ale naše chyba:
  výběr délky u švu mapy rozhodovalo zaokrouhlení (`fwidth(ua) < fwidth(ub)` – vždy s `+ 0.001`). Opraveno ve 3.1, hlídá `t_30b`.
- Přechod (2.4): `povrch.exit()` je animovaný (4,8 s) a `S.flyTo` z povrchu napoprvé jen ukáže těleso – v testech
  `povrch.exit({ now: true })` nebo počkat na `!S.surf && !S.trans`; kolečko musí mít pauzu ≥ 350 ms před dávkou na okraji.
- Chůze (2.3): v testech jen přes `S200.chuze.key('KeyW', true)` – zámek myši (`requestPointerLock`) v headless shellu nafukuje paměť
  rendereru → OOM; přestavbu terénu dokonči `S.krajina.finishRecenter()`. Sestup po přistání trvá 3,4 s skutečného času (`q.desc`).
- Krajina (2.2): `S.krajina.prep(i)` načte mapu a výškovou mapu (bez ní posun z moře nefunguje); v testech přistání přes
  `povrch.pick(i)` → počkat na `pickState().phase === 'vyber'` → `povrch.land()`. Obraz oblohy ukládá jas už vynásobený expozicí
  (`uPre`) – jinak v noci proužky z poloviční přesnosti. Kotouč Slunce se v obraze zesiluje (`uSunR`), jinak u obzoru zmizí v záři.
- Kino (`body.cine`) skrývá 2D vrstvu `#ov` a vypíná popisky: planety v příběhu nejsou vidět. Co má díl ukázat, kreslí sám
  (P16: Jupiter z `S.R`). Zorné pole pohledu z povrchu je svislé (`camera.fov`) – okno dílu ověř sondou, ne odhadem.
- Akce `let` se sklonem pohledu: let sklon přepíše (z povrchu vyjdou dráhy jako elipsy); `skok:` je let rychle a sklon drží.
- Přístroje příběhů (`src/ui/pribehy/*_hud.js`) staví prvky funkcí `h()` z `src/ui/dom.js`, ne `innerHTML` (standard I4, ráčna).
  Přepis ověř výpisem `outerHTML` před a po (22. 12.: P14–P16 znak po znaku stejné). Písmo rozhraní nejméně 11 px (E5).
- Text kreslený na plátno se hlásí do `window.__texty` (`ohlas()` v `bunka_kresba.js`) a `t_pribeh` hlídá překryvy, pruh kina, okraj a písmo
  pod 10,9 px (`tools/test/texty.mjs`). Nový způsob psaní na plátno = zavolat `ohlas`; nápis, který patří předmětu (lístek na nástěnce),
  má `vec = 1`. Mřížku snímků projdi i tak, i na telefonu 390 × 844: kontrola nepozná ošklivý obraz.
- Příběh prohlížej v tempu hlasu (`HLAS=1 t_pribeh`, snímek v 72 % věty). Rychlý průchod ukazuje konečné stavy a neodhalí popisek, který přijde
  po větě, ani pohled, který se vrací. Kdy zazní slovo: `faster-whisper` s `word_timestamps`; scéna čte délku věty z `core/hlas_ted.js`.
- První fáze scény začíná tam, kde její pohyb (P17: okno začínalo v dalekohledu, odjelo a vrátilo se).
- Simulace pro obrazy patří do C a na pozadí s `nice -n 19`; výsledek jako pás snímků nebo 3D textura. U proudění s vlastním tlakem musí být
  vodorovný průměr svislé rychlosti nula, jinak rychlosti rostou bez konce (`konvekce3d.c`).
- Krajina 3.3: látky píšou plný jas (`uHdr`), tónovou křivku uplatní až `obraz.js`; kdo kreslí do krajiny mimo `terScene`, musí ji zavolat sám (`TONE`).
  Pořadí světel [Slunce, nosič jemné mapy stínů, těleso]. `shadow.bias` = 0, posun řeší `povrchy.js`; hodnota je zlomek dosahu 3 000 m, ne metry.
- Hloubku v polovičním rozlišení číst `texelFetch` (`bodT` v `obraz.js`), jinak vodorovné čáry. Nový princip = vypínač v `S.efekty` a snímek s ním i bez něj.
- Nejdražší jsou stíny (čtvrtina snímku): další čtení mapy stínů jen v kvalitě 2. Počet vzorků měnit větví s pevnou smyčkou, ne proměnnou mezí.
- Reliéf (3.3): místo přistání je uzel mřížky šumu (každá oktáva tam má nulu) – ostrý tvar typu |šum| se u nohou sbíhá do paprsků, zaoblit ho. Funkce s dosahem
  (val kráteru, věž) musí na hranici dosahu dojít na nulu, jinak schod a zubatá čára. Vlna kratší než dvě rozteče prstenců do sítě nepatří (`fbmK`). Hlídá `npm run test:relief`.
- Co počítá jedna látka ve vrcholech a druhá v bodě obrazu, se v dálce rozejde (dech moře × dno): v dálce utlumit, ne přidávat rezervu.
- Ukončování procesů: PID uložit při spuštění do souboru; `ps | grep` najde i vlastní shell, který má hledaný text v příkazu.
- Výškový model z jiného zdroje bývá otočený (Merkur a Ceres o 180°, Vesta o 150°): poloha se ověří korelací s barevnou mapou (`sedi_relief.py`), ne od oka.
- `curl` na planetarymaps.usgs.gov vždy s `-L`, jinak uloží 288 B přesměrování s kódem 0.
- Paměť (8 GB na všechno): nejvýš dva řetězy zkoušek a jedno ladicí okno, velké výpočty v numpy až bez nich. Vedle okna padá `t_krajina` na 30 s snímku.
- Tvar břehu (`nadVodou` v `teren.js`) se počítá po reliéfu: co má být rovné (město), srovnat i v něm. Hlídá `test:relief`.
- Voda (3.3): co je pod hladinou, rozhoduje `gHl` ve shaderu a `hloubka()` v JS, ne barva mapy; `vVis` je rezerva nad obzorem, viditelnost Slunce je `gVid`.
  V zrcadle (`uZr`) nejsou vícenásobné vzorky: průhlednost listí jen ano/ne. Výměna shaderu za běhu přes `okno.mjs` (`zam`) dřív než přestavba.

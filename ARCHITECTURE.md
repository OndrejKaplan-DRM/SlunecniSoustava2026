# Architektura

Stav 24. 11. 2026 (větev `iterace-25`, verze 2.1 rozpracovaná). Dřív `docs/ARCHITEKTURA.md` (stav 13. 11.), níže doplněno.
Kde co hledat: tato mapa modulů → podrobnosti oddílů níže → `docs/VEROHODNOST.md` (přesnost) → `DECISIONS.md` (proč).

## Mapa modulů (`src/`)
| Soubor | Co dělá |
|---|---|
| `main.js` | vstupní bod: sestaví engine, zvuk, rozhraní, spustí smyčku; `window.S200` = háčky pro zkoušky |
| `core/sim.js` | katalog (`B`, `idx`, `par`, `kids`), polohy `P` (km, heliocentricky, scéna = ekliptika x, z, −y), `updateAll(jd UT)`, čas (`deltaT`, `ttOf`, `setDeltaT`), Měsíc (`moonGeo` + `data/mesic.json`), natočení (`basis`: IAU z `data/rot.json`, Země `earthBasis` s precesí a nutací), tvary |
| `core/ephem.js` | efemeridy: planety (fit 1900–2050 + dlouhodobá teorie), malá tělesa (kuželosečky), měsíce (`satPos`: precesující elipsa + opravy `corr`, `bary` u malých měsíců Pluta) |
| `core/misto.js` (2.1) | místo na tělese: `siteFrame` (zenit, východ, sever na elipsoidu), `azEl`, `raDec`, `applyLightTime` (zdánlivé polohy), `riseSet`, `solarDay`, `obliquity`, `subPoint`, `refraction`, `eyeH` |
| `core/shape.js`, `asset.js`, `flags.js`, `device.js`, `preload.js` | tvary malých těles; adresy souborů (i vložené); registr funkcí; třída zařízení; přednačtení |
| `render/engine.js` | `createEngine` → `S`: kamera, lety, `pick`, mapy, souhvězdí, 2D vrstva (`S.overlays`), kroky (`S.ticks`), sběrnice `S.bus`; pohled z povrchu `S.surf`, `S.setSurf`, `surfCamera`; za snímek `applyLightTime` v pohledu z povrchu; 2.6: zvětšení kotoučů z povrchu `S.diskM(a)` (`S.disk` = {k, K, w, g}, `S.realDisc`, rampa `S.diskRamp`/`S.diskFov`/`S.diskSkip` z přistání a vzletu; používá i `render/krajina.js` pro oslnění, cestu na moři a obraz oblohy) |
| `render/shaders.js`, `ball.js`, `l2.js`, `belts.js` | GLSL; kotouče na 2D plátně; podrobné mapy úrovně 2; pásy planetek (2.1: tři stupně výraznosti, `uPow`) |
| `ui/ui.js` | karta tělesa (řádky Atmosféra, Složení; tlačítko 🌐 Mřížka), lišty, hra, `act`, porovnání (`drawCmp`, čipy dvojic) |
| `ui/porovnani.js` (2.1) | `pairView`: dvě tělesa ve skutečném poměru, posuvník přiblížení, měřítko v km |
| `ui/superkarta.js` | Superkarta (pětiklik): od 2.1 oddíly Atmosféra (graf CO₂ u Země) a Složení a nitro |
| `ui/povrch.js` | pohled z povrchu: lišta `#surf`, světové strany na obzoru (2D zem a obloha jen v ukázkách zatmění), hledání těles; `enter(i, lat, lon, {az, el, fov, track, air, lt})`, `pick(i)` (2.2: zaměřovací křížek), `land()`, `setAdjust` |
| `ui/pristani.js` (2.2) | výběr místa přistání: panel `#surfpick`, křížek uprostřed, mřížka na tělese jen během výběru, známá místa, sestup s ukazatelem výšky; události `surfPick` (začátek a konec míření), `zoomIn` (kolečko u povrchu: míření, pak přistání); stav tlačítek přistání (karta `surfBtn`, ☰, lišta `#b-surf`) obnovuje `ui.js` na `surf` a `surfPick` |
| `render/krajina.js` (2.2) | krajina a obloha z povrchu: `pre(v)` (stavba terénu, světlo, expozice, `S.skyDim`), `render(scene, camera)` (scéna do pomocného obrazu → shader oblohy `SKY_FS` → složení `COMP_FS` s lomem a mizením hvězd → terén), `adjust` (Země: z moře na pevninu), `prep(i)` (mapa a výšková mapa), `state()`, `yAt(x, z)`; 2.3: `walkable()`, `ground(x, z)`, `obstacles(x, z, r)`, `follow(x, z)` (přestavba kolem chodce po kouscích), `finishRecenter()`, `horizonEl(az)`, `uni` (uniformy); v engine `S.krajina` |
| `render/obraz.js` | 3.3: dokončení obrazu z povrchu: zastínění koutů z hloubky, přízemní mlha a paprsky, záře, ostrost, tónová křivka (`docs/KRAJINA.md` 18) |
| `render/povrchy.js` | 3.3: látky krajiny ze skenů (reliéf, drsnost, lesk, rozptyl v ledu a sněhu) a stíny měkké podle velikosti Slunce; čísla podle typu krajiny v `LATKY` |
| `render/tonovani.js` | 3.3: tónová křivka `kTone` na jediném místě: dřívější a ACES, uniformy `TON` |
| `ui/prechod.js` (2.4, 2.6) | společná křivka přistání (3 s) a vzletu (2,6 s), `diskRamp` pro zvětšení kotoučů: `altAt`, `uAt`, `tiltAt`, výška očí a předání, orientace obrazu kamery oběžné dráhy (`orbitUpAz`) |
| `ui/nahravani.js` (2.4b–2.6) | nahrávání testu (Screenshoter 0.3.0): zapnutí poslední položkou ☰ (`#b-scrsh`, akce `scrsh` → `S.bus` „screenshoter“ → `prepni()`, `Screenshoter.start()` přímo v obsluze kliknutí – výběr složky aplikace v témže kliknutí, `Screenshots/` vedle `index.html`), `?nahravani`, `#nahravani` / tajné menu (`vybratSlozku: false`); popisek podle `Screenshoter.state().zapnuto`, `stav()` (okna, těleso, úkaz, čas modelu, povrch) a `pod(x, y)` (těleso, objekt na obloze, části kresby úkazu přes sondu `S.probe` v `ui/udalosti.js`); `skryt` při kině a zamčené myši |
| `vendor/screenshoter.js` (2.4b; 0.3.0 od 2.6) | kopie nástroje Screenshoter (repo `OndrejKaplan-DRM/Screenshoter`); neupravovat zde – změny v jeho repu, pak `tools/build.py --kopie`; mimo Prettier |
| `ui/chuze.js` (2.3) | chůze po povrchu: klávesy (zachycené dřív než zbytek rozhraní), zámek myši, krok fyziky za snímek (`S.ticks`), `S.surf.walk`; API `state()`, `key(kód, dolů)`, `jump()`; v testech `S200.chuze` |
| `data/zajimavosti.js` (2.3) | panel „co je tu jinak“ po přistání: `zajimavosti(ctx)` → `{ top: [3 texty], data }`; větry `VITR` (NSSDCA) |
| `data/prstence.js` (2.3) | texty o prstencích obrů (dětský, dospělý, krátký) pro kartu, vysvětlení a Superkartu |
| `render/teren.js` (2.2) | terén v metrech (x východ, y nahoru, z jih): polární mřížka do 150 km, koule + reliéf (výšková mapa nebo šum, krátery, duny, hřebeny, oblačné moře), barva z mapy, kameny (`buildRocks`), stromy jen na Zemi (`buildTrees`) |
| `render/atmo.js` (2.2) | rozptyl světla v JS (stejný jako shader): `skyDir`, `sunAt`, `hemi`, `groundExt`, `ssa` – pro osvětlení, expozici a zkoušky |
| `data/krajiny.js` (2.2) | atmosféry (`ATM`, `ATM_NAD`, `OVERCAST`), typy krajiny (`KR`, `krajinaOf`, `krajinaMista`) |
| `data/dem.json` + `dist/maps/dem/` (2.2) | výškové mapy Měsíce (LOLA) a Marsu (MOLA): celé těleso 4 b/° + výřezy 16 b/° kolem míst (`tools/data/dem_build.py`) |
| `ui/povrch_info.js` (2.1) | panel `#surfp` „Obloha odsud“ (místo, čas, tělesa, hvězdy, osa, barva oblohy, pohled, vodítka) a vrstvy vodítek: obzorníková a rovníková mřížka, ekliptika, rovník, poledník, zaměřovač, mřížka na povrchu tělesa |
| `ui/udalosti.js`, `obloha.js`, `extras.js`, `orient.js`, `mobile.js`, `tutorial.js`, `zvuky.js` | úkazy; objekty na obloze; útvary, sondy, pravítko, minimapa; šipky; rozložení podle zařízení; ukázka; zkušebna zvuků |
| `data/` | `cat.json` (201 těles), `rot.json` (2.1, IAU 2015), `mesic.json` (2.1, doplňkové členy Měsíce), `slozeni.js` (2.1, atmosféry a nitra, CO₂), `mista.js` (2.1, pojmenovaná místa a barvy oblohy), `facts.js`, `stardata.js`, `connames.js`, `obloha.json`, `hi.json`, `l2.json`, `udalosti.json`, `zvuky.json` |
| `audio/audio.js` | syntéza, nahrávky, prostředí těles, hudba |

## Ověřování přesnosti (2.1, `tools/model/vernost/`, `tools/test/`)
- `hz.py` – dotazy na JPL Horizons s mezipamětí; `pripady.py` → `ref_povrch.json` (996 náhodných případů: těleso, místo, čas, cíl);
  `dt_zeme.py` doplní ΔT z Horizons; `t_vernost.mjs` porovná model (stejný kód jako aplikace) s Horizons.
- `ref_sceny.py` → `ref_sceny.json` (skutečné úkazy: přechody Phobosu a Deimosu přes Slunce ze snímků roverů, zatmění, konjunkce);
  `t_ref_sceny.mjs` – model musí úkaz najít sám ve správný čas.
- `mesice_ref.py` (vektory měsíců z Horizons) → `fit_mesice.py` → `tools/out/mesice_fit.json` → `zapis_mesice.mjs` (do `cat.json`).
- `mesic_rezidua.mjs` → `fit_mesic.py` → `src/data/mesic.json` (Měsíc).
- `fit_planetky.py` → `tools/out/planetky_fit.json` → `zapis_planetky.mjs` (planetky a TNO: `kind: 'kep'` s `Od`, `wd`; `ephem.js` stáčí uzel a perihel).
- `ref_snimky.mjs` (snímky scén z modelu) → `ref_slozit.py` (listy s fotkami NASA) → `docs/ref/`, `docs/REFERENCNI_SNIMKY.md`.
- `tools/data/rot_build.py` – `pck00011.tpc` → `src/data/rot.json`.


## Tok dat
`data/cat.json` → `core/sim.js` (polohy `P` v km, heliocentricky, 64 bitů) → `render/engine.js` (plovoucí počátek: kamera je vždy v nule,
polohy se odečítají ve dvojité přesnosti; logaritmická hloubka) → WebGL. Rozhraní (`ui/`) a zvuk (`audio/`) čtou stav `S` enginu
a volají jeho funkce (`flyTo`, `jump`, `setSunMode`…); zpět dostávají události přes `S.on.*`.

## Mapy těles
- Malá mapa `dist/maps/<id>.webp` se načte, jakmile je těleso větší než pár pixelů.
- Velká mapa `dist/maps/hi/<id>.webp` (seznam `data/hi.json`) se stáhne až po příletu, když má kotouč průměr přes 500 px; dekóduje se mimo
  hlavní vlákno a prolne se. V paměti jsou nejvýš dvě. Na telefonu, tabletu a při snížené kvalitě se nenačítá.
- Venuše: velká mapa ukazuje povrch (radar), malá oblačnost; míru prolnutí řídí jen velikost kotouče.
- Konvence: střed mapy = délka 0°, východ vpravo; nultý poledník vázaně rotujících těles míří k mateřskému tělesu.

## Moduly přidané ve verzích 1.4–1.8b
- `core/flags.js` – registr funkcí: každá funkce má stav `vse`, `dospeli`, `dev` nebo `off`; `S.F.on(klíč)` říká, zda je teď dostupná
  (podle rozhraní a parametru `?dev`). Třídy `no-<klíč>` na `<body>` schovávají prvky v CSS.
- `core/device.js` – třída zařízení (úsporná, běžná, bohatá) z počtu jader, paměti a grafiky; určuje rozpočet paměti a kolik
  podrobných map se přednačte.
- `ui/superkarta.js` – podrobná karta tělesa (pětiklik na těleso, ikonu nebo jméno); sama se zavře kliknutím mimo.
- Dráhy (1.9) – `orbitLine` a `buildOrbit` v `render/engine.js`: čára s průhledností po vrcholech; `orbitSamples` v `core/sim.js` dává ke každému
  vzorku stáří stopy (0 u tělesa, roste proti směru pohybu). `S.orbFade` přepíná stopu a rovnoměrnou čáru.
- Scéna úkazu (1.9) – `ui/udalosti.js` nastaví `S.evSet` (množina zúčastněných těles) a `S.evStrict`; engine pak kreslí značky a jména jen jim
  (a planetám, pokud není `evStrict`), `belts.js`, sondy v `extras.js` a šipky v `orient.js` ustoupí. Kameru skládají `setCam`, `setCamOver`
  a `aimDir` do volné plochy vedle karty; `S.cam.ly` a `S.cam.lp` (pootočení pohledu) se při návratu nulují.
- `render/belts.js` – hlavní pás planetek a Kuiperův pás: dvě mračna bodů, polohu každého bodu počítá vertex shader z elementů dráhy
- `render/relief.js` (3.3) – hory a krátery z oběžné dráhy: konstanty těles (`RELIEF`), čtení mapy sklonů a stíny součtem sklonů ke Slunci (`RELIEF_LIB`
  v `BODY_FS`). Doplňkové mapy (`EXTRA` v `engine.js`: reliéf, mraky a světla Země) se nahrají jen tělesu v ohnisku; `uvolni()` drží velké mapy v rozpočtu
  třídy zařízení (`S.rozpocet`) a `doGrafiky()` pustí rozbalený obrázek z paměti hned po nahrání.
- `render/l2.js` (1.8m) – úroveň 2 map: pyramida dlaždic 1024 px (+1 px okraje), stupeň z = 0, 1, 2 má (8 · 2^z) × (4 · 2^z) dlaždic (8k, 16k, 32k; `data/l2.json` = nejjemnější stupeň tělesa, `maps/l2/<id>/<z>-<řádek>-<sloupec>.webp`). Pro těleso v ohnisku vybere 13 × 9 paprsky v každém zásahu nejjemnější stupeň, jehož texel je asi velký jako pixel (v pásmu prolínání i stupeň pod ním), rozbalí dlaždice (`createImageBitmap`) a nahraje do jednoho atlasu (`WebGLRenderTarget`, 12 nebo 24 míst; `renderer.copyTextureToTexture`). Malá textura indexu (32 × 28, stupně nad sebou; RGBA: místo + 1, průhlednost) říká shaderu `BODY_FS`, kde dlaždice leží; shader stupně prolíná od hrubého k jemnému a jen tam, kde se zvětšují. Doplňkové mapy k velké mapě (`EXTRA` v `engine.js`, jeden kanál R8): noční světla Země 8192 px (`maps/hi/earth_lights.webp`) a reliéf Měsíce (`maps/hi/moon_relief.webp`, sklony k východu a k severu nad sebou; shader `BODY_FS` podle nich nakloní normálu).
  a času modelu (Keplerova rovnice řadou do e²). Průhlednost řídí `update()` jednou za snímek: podle výšky kamery nad tělesem
  (u tělesa zblízka pás zmizí), podle zdánlivé velikosti prstence (malý prstenec = slabší a menší tečky) a podle toho, zda je kamera
  hluboko uvnitř prstence. Tečky nejsou v katalogu, nejdou vybrat a nemají jména – je to ilustrace.
- Okna: seznam `POPS` v `ui/ui.js` (okna se navzájem zavírají) a od 1.8a „úklid“ `SWEEP`: událost `fly` na sběrnici (každý přelet)
  a tah do vesmíru zavřou okna, která zakrývají pohled. Karta úkazu se při přeletu a na Esc sbalí do proužku.
- `ui/obloha.js` (1.8c) – objekty vzdáleného vesmíru na fotce oblohy. Modul je záměrně soběstačný: styly (`<style>`), prvky stránky,
  položku nabídky ☰ i odstavec nápovědy vkládá sám a do `POPS` a `act` se zapisuje přes `ui.pops` a `ui.actions`; `dist/index.html`
  o něm neví. Části: (1) polohy objektů se počítají každý snímek ve funkci zapsané do `S.overlays` (směr dává `S.eq2s(α, δ)`); tamtéž
  se kreslí nenápadné kroužky, když jsou zapnutá souhvězdí nebo režim „Stále vidět“; (2) zvýrazněný kroužek `#dsr` a bublina `#dsb`
  jsou prvky stránky, ne `.panel`, aby fungovaly i v kině, kde je 2D vrstva skrytá; (3) scéna objektu `#dss` je režim, ne okno: třída
  `ds-stage` na `<body>` zprůhlední hlavní rozhraní, „čočka“ `.ss-lens` se animuje (Web Animations) z kroužku do místa fotografie a zpět,
  obsah kreslí `fill()` a `tab()`; (4) natočení pohledu `aim()` nemění těleso ani výšku, jen otočení kolem tělesa a odklon pohledu,
  a `back()` vrací pohled uložený před natočením. Zkoušky mají `S200.obloha.fast(true)` (bez animací).
  Od větve `iterace-23b`: skupina „Hvězdy“ (`o.star`; značku a jméno hvězd, které při „Jménech hvězd“ popisuje engine, vrstva nekreslí –
  `o.eng` podle `STAR_NAMES`); jména se vyhýbají `S.labRects` (tělesa) a `S.skyRects` (souhvězdí a hvězdy, plní engine) a při nedostatku
  místa se odsunou a spojí čárkou (`FAR`); při pohledu z povrchu natáčí `aim()` pozorovatele (`S.surf.az`, `S.surf.el`), ne kameru na oběžné dráze.
- `ui/povrch.js` (1.10) – pohled z povrchu tělesa. Stav drží engine v `S.surf` (místo, směr, zorné pole, sledované těleso);
  `surfCamera` v `render/engine.js` staví kameru na povrch (zenit, východ, sever z `basis`), mění zorné pole a těleso pod nohama
  nekreslí. Modul kreslí lištu `#surf`, zem s obzorem jako první vrstvu `S.overlays` a denní oblohu `#skyair`; sílu oblohy
  zapisuje do `S.skyDim`, podle které engine tlumí hvězdy. Ostatní vrstvy se ptají `S.surf` a `S.surfBasis()` (co je pod obzorem).
  Pohled „Z místa“ u zatmění volá `ui.povrch.enter(…, { quiet: true })` z `ui/udalosti.js`.
- Výšky oken v CSS se počítají z `var(--vh)` (na telefonu `100dvh`) a dělí měřítkem rozhraní `var(--bk)`.

## Moduly přidané ve verzi 3.1 (příběhy a nitro Slunce)
| Modul | Co dělá |
|---|---|
| `data/pribehy/` | scénáře příběhů (jediný zdroj textu, akcí a pramenů); `index.js` = seznam i s chystanými |
| `ui/vyprava.js` | přehrávač výprav i příběhů; `dil(c)`: číslo = výprava ze skladače, `pNN` = příběh; titulní karta, kapitoly, klid |
| `ui/pribehy/pribeh_akce.js` | akce příběhů (`zpet`, `rez`, `ponor`, `nit`, `sklenice`, `mikro`, `stin`, `cesta`…), každá i rychle; úklid `cisto()` |
| `ui/pribehy/pribeh_hud.js` | přístroje příběhu: hodiny, hloubkoměr, tipy, popisky, počítadlo, záblesk, odpaření rozhraní (třída `.pb`) |
| `ui/pribehy/stinohra.js` | stínohra: šest obrazů (od 3.2 loutky z lidských těl a předloh, dřív SVG z kódu) |
| `ui/nitro.js` | panel Nitro Slunce (`S200.nitro`): řez, zvuk, ponor, vzorek z libovolné hloubky, mikroskop |
| `core/slunce_nitro.js`, `data/slunce_model.js` | Model S: `nitro(r)`, `vzorek(r)`; tabulku vyrábí `tools/data/slunce_model_build.py` |
| `render/nitro.js` | řídicí modul (`S.nitro`): stav řezu a ponoru, `zahrej()` = překlad shaderů po krocích, pořadí kreslení |
| `render/nitro_rez.js`, `nitro_objem.js`, `nitro_nit.js` | stěny řezu; pohled zevnitř; zlatá nit (náhodná procházka) |
| `render/nitro_proud.js` + `dist/nitro/` | předem spočítané proudění: smyčka pro řez (1024 × 160 × 160, 2D v čase) a vroucí vrstva pro pohled zevnitř (3.2, `createVaric`, 256 × 256 × 64); výpočty `tools/data/konvekce/` |
| `ui/pribehy/paprsek.js`, `render/pribehy/paprsek_vrstva.js` | P01 (3.2): let po paprsku mezi Zemí a Sluncem (kamera, otočky, časování s hlasem) a vrstva s obručemi drah, jmenovkami a oslněním |
| `core/hlas_ted.js` | právě čtená replika (délka, začátky vět), podle které scény časují děj na slovo (3.2) |
| `render/sklenice.js`, `render/mikroskop.js` | zavařovačka na váze; protony a jedna fúze |
| `audio/zvon.js` | kmity Slunce z dat BiSON, hukot vroucí vrstvy |
| `render/trava.js` | tráva kolem chodce: trsy stébel v buňkách 3 × 3 m, dvě úrovně (12 a 42 m) × 8 výsečí, stavba po kouscích; `S.krajina.travaKontrola()` pro zkoušky |

Když je kamera uvnitř (`S.nitro.uvnitr()`), engine nekreslí scénu ani popisky a vstup (tah, kolečko) jde do `S.nitro`.

## Moduly přidané ve verzi 3.2 (obrazy příběhů, Průvodce, okna)
| Modul | Co dělá |
|---|---|
| `render/pribehy/sprava_scen.js` | jedno celoobrazové 2D plátno pro díl: střídání scén s prolnutím, paralaxa, načtení obrazů předem, úklid paměti; `createSprava({ id, REZ, predpona, obrazy, uklid })` |
| `render/pribehy/dio.js`, `bunka_kresba.js`, `obrazky.js`, `panorama.js` | kreslicí sady: dioráma z vrstev a siluet; záře, texty a štítky; obrázky `dist/obr/` s kamerou z `data/ilustrace.json`; skutečné panorama s vypočtenou oblohou |
| `render/pribehy/svit_okno.js` | P01: okno se svítáním |
| `render/pribehy/neu_*.js` | P02: okno, Země, nádrž, koule SNO, snímek z teček, nástěnka (`neu_scena.js` je rozcestník) |
| `render/pribehy/slza_*.js` | P14: okno, slza a voda, rok vesmíru, pec, hvězda, mračno, koloběh, odpověď (`slza_scena.js`) |
| `render/pribehy/cesta_*.js`, `kuze_scena.js`, `pocatek_scena.js`, `strom_zivota.js`, `jaro_scena.js` | P15: cesta po niti (`bunka_cesta.js`), mikroskop, mladá Země, strom života, jaro (`bunka_scena.js`) |
| `render/pribehy/cesta_kambrium.js` | P15, kambrické moře: dno vykreslené v Cycles, zvířata jako pásy snímků pohybu, síť světla z vln, hejno rybek (`tools/ilustrace/kambrium.py`) |
| `render/pribehy/cesta_devon.js` | P15, ryba s nohama: jeden obraz z Cycles a v něm dva pohyblivé výřezy (ocas, hrdlo) přes `D.pohyb`; výřezy balí `tools/ilustrace/zabal_pas.py` (`tools/ilustrace/devon.py`) |
| `render/pribehy/cesta_perm.js` | P15, největší vymírání: totéž dno živé a mrtvé z téže kamery, přeživší svítí (`data/perm.json`), a nora s předkem savců (`tools/ilustrace/perm.py`, `nora.py`) |
| `render/pribehy/cesta_ptaci.js` | P15, kos a tyranosaurus: zeď, průhledný kos a mezi nimi stín v 16 krocích proměny, násobený do zdi (`data/kos.json`, `tools/ilustrace/kos.py`) |
| `render/pribehy/cesta_savec.js` | P15, malý savec mezi obry: les v mlze jako pozadí, průhledný kmen a v něm obdélník se zvířetem ve 12 snímcích (`D.krok` v `dio.js` = jednorázový pohyb), nit srdcem (`tools/ilustrace/obri.py`) |
| `render/pribehy/cesta_dopad.js` | P15, dopad planetky: vrstvy ze stejné kamery (nebe klidné a hořící, kostra, kmen, žár, pták, savec se 16 polohami hlavy), místa výřezů `data/dopad.json` (`tools/ilustrace/konec_kridy.py`) |
| `render/pribehy/slza_pole.js` | P14, miska se 40 000 kuličkami: nasypal je výpočet `tools/ilustrace/misky/nasyp.c`, vykreslil `miska.py`; modré kuličky na skutečných místech |
| `render/pribehy/srazka_pas.js` | velká srážka v P15 a P02: ostré obrázky těles po dráze ze simulace, potom pás 45 snímků `obr/p15_srazka.webp`, čas od dotyku (`data/srazka.json`; výpočet a vykreslení `tools/ilustrace/srazka/`) |
| `render/pribehy/atom_*.js`, `oblak.js` | P16: okno, řády, laboratoř, náměstí, cukr a dotek, neutronová hvězda (`atom_pulsar.js`), závěr nad Sluneční soustavou, elektronový oblak (`atom_scena.js`) |
| `render/pribehy/elektron_*.js`, `spektrum.js` | P17 (`elektron_scena.js`): okno s Orionem, noční stůl se spektroskopem, Balmerův stůl (rukopis v perspektivě listu), pád elektronu (s mosazným planetostrojem, `tools/ilustrace/planetostroj.py`), dvě štěrbiny, struna, zeptej se atomu, přechod mezi hladinami, protuberance, duha Slunce; `spektrum.js` = barva vlnové délky a pruhy čar, `elektron_hladiny.js` = žebřík hladin, `oblak.js` = oblaky hladin 1 až 3 |
| `render/slunce_filtry.js` | Slunce ve filtrech H-alfa a 304 Å ze skutečných snímků (3.2): mapa povrchu a 28 pásů okraje, načítá se až s filtrem; data `tools/slunce/filtry.py` |
| `audio/struna.js` | brnknutí na strunu (Karplus–Strong) jako čistá funkce; `A.struna(f)` |
| `ui/pribehy/hra.js` | čekání, než si posluchač něco vyzkouší sám (`cekej(ms, po ťuknutí, bez zásahu, ms po prvním ťuknutí)`) |
| `ui/pribehy/` | akce dílů (`pribeh_*.js`), přístroje (`*_hud.js`), otázka posluchači (`tip.js`), stínohra (`stinohra*.js`) |
| `ui/pruvodce.js` | Průvodce s plakáty, titulní a závěrečná karta |
| `ui/okna.js` | obdélníky oken rozhraní pro kreslicí vrstvy (`S.okna()`), aby se jim popisky vyhnuly |
| `render/pruhledna_zeme.js` | tlačítko „Průhledná Země“ na kartě Země (`S.pruhledna`) |
| `render/granulace.js` | zrna Slunce ze skutečného filmu (bezešvá dlaždice) |
| `data/obrazy.js` | jediný seznam obrazů příběhů a jejich původu (`npm run obrazy` → `zdroje/ILUSTRACE.md`) |

Obrazy vyrábějí `tools/ilustrace/` (Blender `bpy`, panoramata, fotky), postavy `tools/postavy/`, předlohy hledá `tools/predlohy/hledej.py`,
ikony `tools/ikony/build.py`, plakáty `tools/pribehy/plakaty.mjs`. Náhled scény bez aplikace: `tools/test/scena2d.mjs`.

## Krajina z povrchu (3.0b–3.2)
| Modul | Co dělá |
|---|---|
| `render/kameny.js` (3.0b) | kameny podle skutečných polí (velikosti podle Golombeka), kolem chodce drobné; `buildRocks`, `nearRocks`, `usadit` |
| `render/stromy.js`, `render/trava.js` (3.0b, 3.1) | stromy z atlasu podle podnebí a období; stébla trávy do 36 m |
| `render/stromy3d.js` (3.2) | stromy do 30 m od chodce jako skutečné sítě (`createBlizke` → `podle(x, z)`), data `dist/krajina/stromy3d.bin`, `src/data/stromy3d.js` |
| `render/mobiliar.js` (3.2) | auta ve třech podobách, lavičky, koše, kašna (`buildMobiliar` → `{ meshes, podle }`), data `dist/krajina/auta.bin`, `src/data/auta.js`, `src/data/vozy.js` |
| `render/budovy.js` (3.2) | města a vesnice: `mestoKruh` (kde, jak velké, síť ulic s náměstím v místě dosednutí), `buildBudovy` → `{ meshes, zed, obzor, nechat, silnice, veci, aleje, mesto }` |
| `render/fasady.js` (3.2) | textury fasád (`dist/krajina/fasady.webp`), shader domu `dum()`, ulice na zemi `ulice()`, náhradní dlaždice do načtení |
| `render/duny.js` (3.2) | písečná moře: tvar dun z `dist/krajina/duny.png`, kde písek je (`ergV`) |
| `render/oblaka.js` (3.2) | oblačná moře obrů z panoramat: `priprav`, `nastav` za snímek, `obzor`, `uklid`; data `dist/krajina/more_*`, `src/data/more.json` |
| `render/atmo.js`, `data/psi.json` (2.2, 3.2) | rozptyl světla v JavaScriptu (světlo krajiny, expozice, zkoušky), stejný výpočet jako `SKY_FS`; `psi.json` = tabulka vícenásobného rozptylu Země z `tools/krajina/obloha/rozptyl.mjs` (`npm run obloha`), měřítko `spektrum.mjs` → `reference.json` |
| `render/prstence.js` (3.2) | prstence Saturnu na jeho obloze: GLSL pro skládání oblohy, světlo prstenců, pás nad obzorem |
| `render/pobrezi.js`, `data/pobrezi.json` (3.3) | skutečné pobřeží Země: vzdálenost od břehu moře nebo jezera v kterémkoli místě, data `dist/krajina/pobrezi.webp` z `tools/krajina/pobrezi.py` |
| `render/brehy.js` (3.3) | kam se dosedne u vody: `createBrehy` → `adjust`, `kVode`, `misto`, `zamrzle`, `urb`; Země z `pobrezi.js`, Titan a Io z `jezera.js` |
| `render/breh.js` (3.3) | tvar břehu do kilometru: zátoka, mysy, útes, ostrůvek, led, lávový okraj (`createBreh` → `tvar`), druhy vody `VODY` |
| `render/voda.js` (3.3) | vlny, hladina, dno, kaustiky, příboj, rovinné zrcadlo; `createVoda` → `krok`, `obloha`, `zrcadlo`, `uklid`, `cile` |
| `render/lava.js`, `render/jezera.js`, `data/jezera.js` (3.3) | lávová krusta se žhavým okrajem na Io a metanová moře Titanu: náhradní elipsy podle IAU Gazetteer |
| `render/puda.js` (3.2) | drobný reliéf půdy bez vzduchu a desky Venuše: `pudaTex(typ)`, `silaPudy(typ)`, `PUDA_NORM` |
| `ui/povrch.js`: `q.vez` (3.2) | vyhlídka nad střechami, když je sledované těleso za domy (`S.krajina.domyEl`) |

## Co je velké a zaslouží rozdělit
`render/engine.js` (2 901 řádků), `render/krajina.js` (2 432), `ui/ui.js` a `audio/audio.js` jsou každý jedna velká funkce se sdíleným vnitřním stavem.
Rozdělení na menší moduly (např. engine: kamera, tělesa, mapy, souhvězdí, 2D vrstva) vyžaduje předat tento stav výslovně – je to samostatný krok.
GLSL v `render/shaders.js` je v řetězcích a formátovač se ho netýká.

## Ověření přeskupení
Přesun do složek a formátování z 13. 11. 2026 nezměnily chování: `dist/app.js` je před a po bajt po bajtu shodný (SHA-256 začíná `1ad261eb2241bd30`).

## Čas a věrohodnost poloh
Aplikace drží světový čas (`S.jd`). `sim.local` ho převádí na čas efemerid (`ttOf`, ΔT) a teprve v něm počítá polohy; natočení Země (`earthBasis`) zůstává ve světovém čase. Planety a Pluto počítá v letech 1900–2050 `jplCorrPos`, jinde `longPos` (dlouhodobá teorie, `orbit.long` v katalogu), přechod je plynulý (`longWeight`). Měření a meze: `docs/VEROHODNOST.md`.

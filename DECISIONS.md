# DECISIONS – laboratorní deník rozhodnutí

Každý záznam: **datum – rozhodnutí** · proč · co to stojí / kdy to přehodnotit. Nové záznamy přidávej nahoru do příslušného oddílu.
Kdo rozhodl: **O** = Ondřej, **K** = Kristína (AI) s Ondřejovým souhlasem nebo v mezích zadání. Podrobné změny verzí: `docs/ZMENY.md`.

## Postup a správa repa
- **6. 12. 2026 (O → K)** – 2.6: Screenshoter 0.3.0 se zapíná **jedním kliknutím** v ☰; výběr složky aplikace (s `index.html`)
  proběhne v témže kliknutí, snímky jdou do `Screenshots/` vedle `index.html` (dřív `AppScrnShts/`, výběr složky přímo).
  Ve verzi ve složce musí být obrázky v obraze stránky jako data URL nebo blob – vykreslení přes SVG obrázek ze souboru nepřečte
  a počítá ho do `vynechano`. Proto `icons.webp` vložené do `index.html` a fotografie objektů obalené v `data/` jako ostatní data
  (+ 33 % velikosti u 2,9 MB fotek, zanedbatelné). Kontrola: `t_slozka` (snímek karty i scény M 42 s `vynechano` 0).
- **6. 12. 2026 (K)** – Scéna objektu na obloze dál „má klávesnici pro sebe“, ale samotné Ctrl, Alt, Shift a Meta propouští:
  nejsou zkratkou aplikace a pravý Ctrl je spoušť Screenshoteru (jinak nad fotkou mlhoviny snímek nešel). Kdyby jiná část
  aplikace brala klávesy přes `stopImmediatePropagation` v zachytávací fázi na `window`, platí totéž.
- **6. 12. 2026 (O)** – Kotouče Slunce a Měsíce z povrchu **×4,3 „jako okno“** (1(a)), vzlet **~2,6 s**, u zatmění skutečná velikost,
  jezera Titanu a lávová jezera Io „ano“. Výpočet zvětšení: K = tan(fov/2) / tan 9° (obrazovka 14″ z ~55 cm zabírá svisle ~18°,
  tedy stejný úhel na obloze jako v okně), u úzkého pole ×1; zatmění se pozná podle vzdálenosti středů proti K·(aS + aj).
- **6. 12. 2026 (O)** – Odpovědi na otázky z 29. 11.: přistání zrychlit z 5,5 s na **3 s** („zkusíme to“); po první relaci mají
  přednost **opravy z relace a revize faktů a textů pro školy**; kapalina jen tam, kde opravdu je a kde se dá přistát (Titan);
  **2.1–2.4b sloučeno do `main`** (rychlé převinutí na `f5df026`). Slunce a Měsíc na povrchu zvětšit „úměrně“ a plynule během
  přistání, výrazně větší než hvězdy (návrh K v `TODO.md`, čeká na potvrzení čísla).
- **5. 12. 2026 (O)** – 2.5: Screenshoter je **poslední položka hlavní nabídky ☰** („📷 Zapnout / Vypnout Screenshoter“), ne jen
  `?nahravani` a tajné menu. Aby nic nerušil: dokud není zapnutý, nemá posluchače, tlačítko ani zvuk; `Screenshoter.vypni()` (0.2.0)
  vše odebere (zkouška: 5 cyklů, posluchače na window 32 → 32, pravý Ctrl = právě 1 snímek, vypnutý nic). Před vydáním do škol
  položku schovat (TODO). Proč ne jen tajné menu: Ondřej testuje často a chce funkci po ruce.
- **5. 12. 2026 (O, způsob K)** – 2.5: **verze ve složce na disk** (`tools/build/build_slozka.mjs`) vedle souboru na flashku. Ondřej
  chtěl celou aplikaci po podsložkách se složkou na snímky. Prostá kopie `dist/` z disku nepoběží: Chrome stránce ze souboru
  nedovolí `fetch()` sousedních souborů a obrázek ze souboru znečistí plátno (WebGL, `getImageData`). Proto data obalená jako
  skripty `data/<cesta>.js`, načítaná až podle potřeby (start 1,4 s v sandboxu); `S200_ASSETS` vrací cestu, `fetch` a `img.src`
  dostanou blob – kód aplikace se kvůli tomu nemění. Složka pro snímky je `AppScrnShts` (K): Screenshoter ji při výběru použije
  přímo; jiný název („Screenshots“) by v sobě vytvořil ještě `AppScrnShts`. Stránka ze souboru do své složky sama zapsat nesmí –
  jednou ji vybrat v dialogu („Vybrat složku“) se obejít nedá.
- **5. 12. 2026 (O)** – Komentované testování: Ondřej mluví do hlasovek ve WhatsAppu a samotným pravým Ctrl (telefon: 📷) dělá
  snímky s metadaty; zip snímků a hlasovek AI spáruje pípnutím. Nástroj samostatně v repu `Screenshoter` (znovu použitelný
  pro další projekty), do S200 jako kopie `src/vendor/screenshoter.js` – ne git submodul (proxy, sestavení do jednoho HTML).
  Zapíná se jen `?nahravani` nebo tajným menu, aby ho děti ani školy neviděly. Proč klávesa, pípnutí a název: `DECISIONS.md`
  v repu Screenshoter.
- **5. 12. 2026 (O)** – Úkoly z relací do `TODO.md` s čísly `Z-MMDD-NNN`; podklady (`RELACE.md`, náhledy) do `zpetna-vazba/RRRR-MM-DD/`,
  plné PNG do repa ne. Limit `zpetna-vazba/` 15 MB a 600 souborů, náhledy (WebP 640 px, ≈ 34 kB) jen 3 posledních relací;
  při překročení se AI zeptá a staré náhledy smaže jen po souhlasu (O: „nechci, aby repozitáře neadekvátně bobtnaly“).
  Hotové části `TODO.md` se při každé verzi přesouvají do `docs/ZMENY.md` (TODO pod ~150 řádků).
  Stavové dokumenty `claude/Soustava200_*` v projektu claude.ai už nepsat – hlavní paměť je repo; nový soubor s pamětí nezakládat.
- **5. 12. 2026 (K)** – „Pod kurzorem“ pro kresbu úkazů: sonda `S.probe` (seznam bodů) v 2D vrstvě testuje cesty hned při kreslení
  (`isPointInPath`, `isPointInStroke`) – přesně to, co je vidět, bez druhé kopie geometrie. Cena: řádek `hit(…)` u každé
  pojmenované části kresby.
- **5. 12. 2026 (O)** – „Install as app“ (desktopová aplikace z artefaktu Claude) zatím ne: chce přihlášení ke Claude a internet,
  pro školy nepoužitelné. Pro školy dál soubor na flashku a web, později případně PWA.
- **24. 11. 2026 (O)** – Paměť projektu patří do repa (`CLAUDE.md`, `ARCHITECTURE.md`, `DECISIONS.md`, `TODO.md`), ne jen do chatu.
  Důvod: mezi sešnami a při výměně modelu se ztrácelo, co je hotové. `docs/ARCHITEKTURA.md` přesunuto do `ARCHITECTURE.md` (jeden zdroj).
- **24. 11. 2026 (O)** – Commitovat často, i rozpracovaný stav. Důvod: kontejner se restartoval uprostřed fitu drah měsíců a hodina
  výpočtu (výsledek se zapisoval až na konci) se ztratila. Dlouhé výpočty proto ukládají po každém kroku a umí navázat.
- **20. 11. 2026 (O)** – Cílový počet objektů na obloze pro 2.0 je 157 (původní návrh K byl 62 a zbytek po vydání).
- **18. 11. 2026 (O)** – Jen jeden soubor na flashku (`--hi`); zařízení si aplikace rozpozná sama. Varianta `--bez-l2` jen jako možnost.
- **14. 11. 2026 (O)** – Do `main`, na web ani do artefaktu nic bez výslovného souhlasu; práce jen na větvích `iterace-N`, aby šlo vrátit.
- **13. 11. 2026 (K)** – Kód rozdělen do složek `core/render/ui/audio/data` a formátován Prettierem; ověřeno shodou otisku `dist/app.js`
  před a po (beze změny chování). Velké soubory (`engine.js`, `ui.js`, `audio.js`) zatím nedělené – vyžaduje předat sdílený stav.

## Přesnost a věrohodnost modelu
- **24. 11. 2026 (K)** – **Nezávislá reference je JPL Horizons** (DE441 a modely satelitů JPL), dotazy přes API s mezipamětí na disku.
  Testy používají stejné ΔT jako Horizons (`setDeltaT`), aby se neměřil rozdíl odhadu budoucí rotace Země, ale geometrie. Rozdíl ΔT se hlásí zvlášť.
- **24. 11. 2026 (K)** – Měsíc: k zkrácené řadě podle Meeuse (24/13/23 členů) přidáno 208 periodických členů v argumentech D, M, M′, F
  fitovaných na DE441 1900–2100 (`src/data/mesic.json`, 4,9 kB). Rozptyl 26″ → 1,8″, ověřeno na nezávislých letech 1000–3000 (3″).
  **Sekulární členy záměrně ne:** před rokem ~800 se liší i samotné efemeridy DE422 a DE441 (61″ v roce −982) a nejistota ΔT je tam
  ještě o řád větší. `test:model` (DE422) proto ukazuje u Měsíce před r. 800 až 62″ – dřív 130″.
- **24. 11. 2026 (K)** – Dráhy měsíců planet refitovány proti Horizons 1900–2100 (tři nesoudělné mřížky časů, třetina vyhrazená na kontrolu).
  Blízké rovníkové měsíce epicyklicky (uzel je u nich nedefinovaný), retrográdní rovníkové (Ophelia, Cordelia) s převráceným smyslem,
  Epimetheus přes Janův průměrný pohyb (koorbitální), malé měsíce Pluta kolem těžiště Pluto–Charon. Do katalogu se zapíše jen dráha,
  která je lepší než stávající. Polynom opravy za oknem fitu pokračuje tečně (ne kvadraticky), aby dráha neutekla v dávných letech.
- **24. 11. 2026 (K)** – Natočení všech těles podle IAU WGCCRE 2015 přímo z NAIF `pck00011.tpc` (včetně periodických členů), počítané
  v čase TT. Důvod: dřívější konstanty a lineární členy dávaly pól Marsu o 1,6° vedle, Tritona o desítky stupňů, pól Idy o 84°.
  Jupiter zůstává na System II kvůli mapě oblačnosti (převod `jupSys` pro testy). Země má vlastní model (precese, nutace, hvězdný čas z UT).
- **24. 11. 2026 (K)** – V pohledu z povrchu se ukazují **zdánlivé** polohy (doba letu světla + aberace, `applyLightTime`), v pohledu
  z vesmíru **okamžité** (geometrické). Důvod: z povrchu se srovnává s tím, co člověk vidí a co ukazují tabulky; 3D scéna musí být
  vnitřně konzistentní (stíny, dráhy). Lom světla v atmosféře se jen vypisuje (nestaví obzor), obzor je matematický.
- **24. 11. 2026 (K)** – Planetky a TNO (71 ze 81): střední elementy s lineárním stáčením uzlu a perihelu (`Od`, `wd` v katalogu),
  fit na Horizons. Ze tří oken (1900–2100, 1980–2060, 2010–2040) vyhrává nejmenší skóre = chyba 1900–2100 + 2 × chyba 2000–2050
  (dnešek má dvojnásobnou váhu) a zapisuje se, jen když se roky 2000–2050 nezhorší. **Blízkozemní planetky (q < 1,3 AU) jen při
  jasném zlepšení** – průlety kolem Země mění dráhu skokem a stará oskulační dráha je přesná kolem svého data (Apophis 2029).
  Komety beze změny (negravitační síly, elementy pro konkrétní návrat). Ze Země: Ceres a Vesta medián 54′ → 5,8′.
- **24. 11. 2026 (K)** – Phobos: kvadratický člen délky je skutečné slapové zrychlení (fit 1,26·10⁻³ °/rok², literatura 1,27·10⁻³)
  → pokračuje i za oknem fitu (`corr.sek`). U ostatních měsíců by kvadratický člen byl jen kus dlouhoperiodického kmitu (Mimas–Tethys).
- **24. 11. 2026 (K)** – Pozorovatel na Ceres a Vestě: rozdíl proti Horizons roste lineárně s časem (natočení, ne polohy). Ponechána
  oficiální rotace IAU 2015; rozdíl popsán jako známá mez (hypotéza: Horizons má jiný model rotace).
- **13. 11. 2026 (K)** – Planety a Pluto: 1900–2050 fit na DE421 (`jplCorrPos`), jinde vlastní dlouhodobá teorie fitovaná na DE422
  pro −1000 až 3000 (`longPos`), plynulý přechod. Mimo −1000 až 3000 se počítá dál, ale neověřeně (aplikace jednou upozorní).
- **13. 11. 2026 (K)** – Aplikace ukazuje světový čas (UT), dráhy běží v čase efemerid (ΔT podle Espenaka a Meeuse).

## Rozhraní a zobrazení
- **29. 11. 2026 (O → K)** – Verze 2.4: **přistání a vzlet jednou křivkou** (`ui/prechod.js`). Logaritmus výšky nad místem se mění
  podle smoothstepu 3. řádu, ale s vahami úseků: oběžná dráha 0,8, atmosféra (výška předání → 300 m) 2,6, poslední metry 0,6 – je
  vidět let obálkou atmosféry a dosednutí je měkké. Vzlet = tatáž křivka pozpátku. Kamera oběžné dráhy a kamera na povrchu si pohled
  předají ve výšce 0,8 % poloměru (60 m–25 km; u nepravidelných těles nad nejvyšším bodem) kolmo nad místem; orientace obrazu
  se dopočítá z kamery oběžné dráhy (`orbitUpAz`). Délky 5,5 s a 4,8 s jsou můj výklad (K).
- **29. 11. 2026 (O → K)** – **Z povrchu se neodlétá omylem.** Pravidlo: odchod z povrchu je vždy záměrný a vždy animovaný.
  Dvojklik na zem nic; žádost o let k jinému tělesu (dvojklik na obloze, lišta, seznam, Enter) napoprvé těleso jen ukáže a sleduje,
  podruhé do 6 s vzlétne a letí (`surfGo`); Esc nejdřív zavře panely, vzlet až dvojím Esc do 1,5 s; kolečko ven (a dovnitř u povrchu)
  počítá až novou dávku po pauze ≥ 350 ms, 4 kroky do 1,5 s – dávka, která na okraj dojela, se nepočítá (setrvačnost touchpadu);
  podržení levého tlačítka se zamčenou myší už nevzlétá. Důvod (O): „kolikrát stačí špatné kliknutí nebo pohyb myší“. Prahy jsou
  můj výklad (K).
- **29. 11. 2026 (K, na podnět O)** – **Slunce zůstává ve skutečné velikosti**, „malé“ je proto, že zorné pole 68° je široké jako
  širokoúhlý objektiv a chyběla záře. Přidáno oslnění jako v oku (jádro ~3× kotouč, rozptyl ~1/θ², ve vzduchu větší jádro),
  síla podle expozice (Merkur víc, Pluto málo), barva podle průchodu vzduchem (u obzoru oranžová až rudá), v úzkém poli slábne.
  Zvětšování kotoučů (jako „Scale Moon“ ve Stellariu) jsem nezavedla – projekt stojí na skutečném měřítku; kdyby Ondřej chtěl,
  dá se přidat jako přepínač (K).
- **29. 11. 2026 (K)** – Měsíc a jasná tělesa září jen tehdy, když jsou hlavním zdrojem světla (podíl na osvětlení krajiny):
  Měsíc v noci ano, ve dne ne; Země z noční strany Měsíce ano.
- **29. 11. 2026 (O → K)** – **Moře podle Planetky 8**: vlnky jen jako sklon normály (tři měřítka hřebenového šumu nesená větrem),
  odraz oblohy promítnutím odraženého směru zpět do obrazu oblohy (bez další kamery), GGX s rozptylem sklonů podle Coxe a Munka
  pro 5 m/s. Na místě přistání je vždy kus pevné země (6 m – stojíš na skále nad vodou), jinak by mapa s body po ~10 km postavila
  pozorovatele do moře. Do moře chodec nevejde (K).
- **25. 11. 2026 (O → K)** – Verze 2.3: dvojklik na těleso **daleko = přiblížit, blízko (výška ≤ 1,25 R, bez letu) = přistát** v místě
  dvojkliku; v zaměřování přistane klik na těleso přesně tam (křížek sleduje myš); **kolečkem k povrchu rovnou přistání pod kurzorem**
  (2.2b: nejdřív křížek, pak přistání – Ondřej chtěl „co nejintuitivnější“). Hranice „blízko“ (1,25 R) je můj výklad (K).
- **25. 11. 2026 (O → K)** – **Chůze**: ovládání podle Ondřeje (W A S D, šipky, myš, Shift běh, mezerník skok). Myš: **pravé tlačítko =
  skok** (stejně jako Oliverova Planetka 8), **levé podržet 0,7 s = vzlet**, Esc myš uvolní (nevzlétá). Myš se zamyká klikem **až po prvním
  kroku** – do té doby funguje klik a tah na povrchu jako dřív (rozhlížení, výběr na obloze). Volba tlačítek je můj výklad (K); Ondřej
  napsal, že ji ještě odladíme.
- **25. 11. 2026 (K)** – Pocit chůze (`FEEL` v `ui/chuze.js`): chůze 1,45·√(g/g⊕) m/s (0,7–1,45), běh 4,5 m/s, při g < 0,4 g⊕ poskoky;
  skok 2,8 m/s (Měsíc ~2,4 m, Bennu odlet); led = malé tření; svah nad 35° (led 18°) klouže; poryvy podle hustoty vzduchu (Země 1,
  Venuše 0,55, Mars 0,45, Titan 0,35) s náklonem pohledu; otřesy jen na Io. Čísla jsou odhad k doladění v poslední iteraci (O).
- **25. 11. 2026 (K)** – Terén kolem chodce se po 35 m postaví znovu **po kouscích** (generátor `buildTerenGen`, ≤ 2 ms za snímek; stará
  mřížka se vymění až hotová). Výšky jsou v soustavě místa přistání → nová mřížka navazuje (rozdíl < 1 cm až 2 cm). Důvod: najednou
  to v sandboxu trvalo 0,25 s + 0,2 s stín = viditelné zaškobrtnutí. Kameny kolem chodce v buňkách 3 × 3 m ukotvených v místě
  (stejná buňka = stejný kámen) – nic nepřeskakuje; okraj 30–40 m se zmenšuje do ztracena.
- **25. 11. 2026 (K)** – **Levné stíny**: mapa stínů se nepřekresluje každý snímek, jen když se Slunce posune nebo chodec ujde 8 m.
  Mihotavý stín (každý snímek) zůstává v záloze, jak chtěl Ondřej.
- **25. 11. 2026 (O → K)** – Sestup „sklouznutím“: po přiletu nad místo se přepne na pohled z povrchu ve výšce 0,8 % poloměru
  (60 m až 25 km) s pohledem 84° dolů, výška klesá logaritmicky 3,4 s a pohled se k obzoru zvedne až v poslední polovině; přepnutí
  zakryje závoj (opar podle vzduchu, bez vzduchu tma). Délka a výšky jsou můj výklad (K).
- **25. 11. 2026 (O → K)** – **Zajímavosti po přistání** (`data/zajimavosti.js`): přednost mají jevy (žádný povrch, zatažená obloha,
  modrý západ, Slunce jen jako hvězda nebo naopak velké, planeta nad hlavou, Země z Měsíce, měsíce nad obzorem, polární záře,
  Olympus, unikneš skokem…), v záloze teplota, tlak, plyny, tíže a úniková rychlost. Pořadí priorit je můj výklad (K).
- **25. 11. 2026 (O → K)** – „Věnečky“ jsou prstence (ne polární záře). Popisek „💍 prstence“ na plátně u ansy (mimo kartu), klik =
  vysvětlení; řádek v kartě, dětská dlaždice, Superkarta. Řídké prachové prstence (Jupiter 0,12, Neptun 0,25, Uran 0,5) zakrývají hvězdy
  jen podle své hustoty (předem vynásobená alfa).
- **25. 11. 2026 (O → K)** – **Oblaka obrů v pohybu** levným trikem v shaderu terénu: šumová textura 256² (buňky + šum) posouvaná větrem
  ve dvou střídajících se fázích (flow map), zkroucení, drobné víry rychleji a se střihem, vlnění výšek ve vrcholech, reliéf jen do
  stínování. Čas = skutečný čas (ne čas simulace): mraky plují rychlostí větru i při zastaveném čase a při zrychlení neletí (K).
  Rychlosti NSSDCA, směr podle šířky z paměti (neověřeno).
- **25. 11. 2026 (O → K)** – Olympus Mons: z vyvýšeného místa (výška nad okolím z MOLA > 2 km) sahá terén až k obzoru (do 700 km), opar
  houstne s hloubkou pod pozorovatelem a obloha se počítá z výšky místa. Vrchol hory je ve skutečnosti skoro rovný (svahy ~5°) – „nudnou
  rovinu“ nelze vyloučit úplně; proto i místo „okraj kaldery“ s pohledem do kaldery (K).
- **24. 11. 2026 (O → K)** – Kolečko myši se u povrchu neblokuje, ale dostalo smysl: na nejbližší vzdálenosti od tělesa 3 kroky dovnitř
  do 1,5 s zapnou zaměřovací křížek, další 3 kroky přistanou; na povrchu kolečko ven při nejširším poli = vzlet. Tlačítko přistání
  ukazuje skutečný stav (🛬 Přistát na povrchu → ✅ Přistát sem → 🚀 Vzlétnout) v kartě, v ☰ i na liště a mění se i po vzletu
  kolečkem. Důvod (O): ikona po přechodu kolečkem nabízela „Vzlétnout“ na oběžné dráze. Výklad zoomu kolečkem je můj (K).
- **24. 11. 2026 (O → K)** – Přistání „prodat“: zlaté tlačítko přes celou šířku karty hned pod popisem, tlačítko 🛬 na horní liště vedle
  Hledat, míření zeleně pulzuje, na povrchu modré 🚀; sestup s ukazatelem výšky, zvuky brzdění a startu (neslyšené v sandboxu).
  Umístění na liště je můj výklad (K).
- **24. 11. 2026 (O → K)** – **Noční vidění** na povrchu: pod osvětlením asi jako úplněk se oko dál nepřizpůsobuje, ale přidá se slabé
  namodralé světlo (adaptace na tmu, Purkyňův posun) a barvy se ztlumí. Jas je úměrný albedu → sníh a led září, tmavá půda skoro ne;
  obzor je vidět proti noční záři oblohy. Přisvětlení ☀ na povrchu násobí expozici ×1 až ×3,2 a po vzletu se vrátí. Důvod (O): přistání
  v Grónsku v noci bylo černočerné a posuvník nereagoval. Úroveň (bílá plocha asi na desetině poledního jasu) je můj odhad (K), ne měření.
- **24. 11. 2026 (K, na podnět O)** – Expozice podle osvětlení je strmější (jas bílé plochy 0,25 + 0,06·log₁₀ E místo 0,045) a albedo
  nejvýš 0,9; led a sníh nejsou stínované jako regolit. Pluto v poledne: asi 26 % jasu pozemského poledne (dřív 44 %). Důvod (O): Pluto vypadalo
  „prosluněné“ proti tmavé obloze. Pluto je opravdu jasné (albedo ~0,5–0,7 neověřeno, osvětlení ~1/1000 Země) – oko by se částečně přizpůsobilo.
- **24. 11. 2026 (K)** – Regolit bez vzduchu (Měsíc, Merkur, planetky, komety) stínovaný podle Lommela a Seeligera s opozičním
  zjasněním; led jen zčásti, Země, Venuše, Titan a oblaka podle Lamberta. Důvod: Měsíc na fotkách z Apolla netmavne k okraji ani při
  nízkém Slunci. Stíny terénu na terénu se počítají pochodem paprsku ke Slunci (hory a hrany kráterů vrhají stín, do 70 km).
- **24. 11. 2026 (O → K)** – Oblačná vrstva obrů: zvlnění výrazně plošší (sklon do ~8° místo přes 60°), ale s ojedinělými konvektivními
  věžemi až 40 km vysokými. Důvod: Ondřej se ptal, jestli vertikální členění existuje – existuje, ale v jiném měřítku: Juno vidí
  mezi pásy hladkou vrstvu a v ní věže asi 50 km široké a 50 km vysoké, které vrhají stín (PIA21647); výšková škála atmosféry Jupiteru je
  27 km (Země 8,5 km, NSSDCA). Saturn (59,5 km, víc oparu), Uran a Neptun hladší – odhad. Pozorovatel 1,5 km nad vrstvou.
- **24. 11. 2026 (O → K)** – Pohled z povrchu 2.2: realistická krajina a obloha místo 2D výplně. Obloha se **počítá** (jednonásobný
  Rayleighův a Mieův rozptyl, ozon, stín planety při soumraku, lom světla), ne kreslí podle barev ze snímků; krajina je 3D terén kolem
  pozorovatele (`render/krajina.js`, `render/teren.js`, `render/atmo.js`, předvolby `data/krajiny.js`). Důvod (O): „nemastné-neslané“,
  chce „skutečně dotažené a plně realistické“. Postup a meze: `docs/KRAJINA.md`.
- **24. 11. 2026 (K)** – Velké tvary krajiny z výškových map jen tam, kde jsou volně a v rozumné velikosti: Měsíc (LOLA) a Mars (MOLA),
  celé těleso 4 body na stupeň + výřezy 16 bodů na stupeň kolem známých míst (2,7 MB). Země bez výškové mapy (jen druh povrchu z mapy).
  Důvod: rozpočet asi 15 MB; globální mapy 16 bodů na stupeň by měly desítky MB.
- **24. 11. 2026 (K)** – Venuše a Titan: výchozí je skutečný povrch pod oblaky (zatažená oranžová obloha), tlačítko „☁ Nad oblaka“ ukáže
  pohled nad oblačností. Dřív to bylo naopak (nad oblaky, „ať je co vidět“). Důvod (O): na Venuši z povrchu „je vidět skoro prd“.
- **24. 11. 2026 (K)** – Ozon v kanálu R zvýšen z 0,65 na 1,2·10⁻³ km⁻¹ (Bruneton počítá R na 680 nm). Důvod: s 680 nm vycházel nadhlavník
  za soumraku růžový, s citlivostí oka a fotoaparátu kolem 600 nm (Chappuisův pás) modrofialový jako na fotkách.
- **24. 11. 2026 (K)** – Pozemská obloha zesílená 2,4× (`gain`): jednonásobný rozptyl v čistém vzduchu dává asi třetinu skutečného jasu
  (Preetham 1999). Ostatní atmosféry bez zesílení nebo 1,5× (obři, odhad).
- **24. 11. 2026 (K)** – Expozice jako oko: jas krajiny ~ logaritmus osvětlení, při jasné obloze v záběru (západ Slunce) se sníží
  (78 % cesty k expozici podle oblohy); pod úplňkem se dál nepřizpůsobuje. Hvězdy mizí podle jasu nadhlavníku a v každém bodě podle
  jasu oblohy kolem (práh kontrastu). Na tělesech bez vzduchu ztlumí hvězdy osvětlená krajina v záběru (proto nejsou na fotkách
  z Apolla); kdo na Zemi vypne vzduch, chce hvězdy ve dne – oslnění se tam neuplatní.
- **24. 11. 2026 (K)** – Prach na Marsu: modrou rozptyluje úzce dopředu (g = 0,88), červenou široce (0,6) – modrá záře kolem
  zapadajícího Slunce (PIA19400) vychází z výpočtu. Mnohonásobný rozptyl přibližně (rovnoměrná záře 1,6× světla oblohy).
- **24. 11. 2026 (K)** – Země: druh krajiny podle podrobné mapy (moře, louky a lesy, poušť, led); přistání v moři se posune na nejbližší
  pevninu s hláškou. Stromy jen na Zemi (Ondřej: „ať nelemuje horizont Marsu silueta lesa“). Albedo půdy ostatních těles podle katalogu.
- **24. 11. 2026 (K)** – Ukázky zatmění „Z místa“ (`quiet`) zůstávají u dřívější 2D země a obzoru: kreslí se v malém okně vedle karty
  úkazu a krajina by tam jen zdržovala.
- **24. 11. 2026 (O → K)** – Mřížka na povrchu tělesa se nepamatuje (nesmí naběhnout zapnutá); zapne se jen během výběru místa přistání.
  Tlačítko „🔭 Z povrchu“ v kartě ukáže zaměřovací křížek, přistání se potvrdí (✅, Enter, dvojklik); kolečkem ven při nejširším poli
  (3 kroky do 1,5 s) je vzlet.
- **24. 11. 2026 (O → K)** – Srovnání velikostí: zachovat řadu těles a přidat dvojici ve skutečném poměru (Slunce × Země, Jupiter × …)
  s posuvníkem přiblížení. Důvod (O): řada stlačí asymetrii velikostí, ale je přehledná – chce obojí.
- **24. 11. 2026 (K, na podnět O)** – Pásy planetek výchozí „nenápadně“ (tři stupně: vypnuto / nenápadně / výrazně). Měření: tečky byly
  stejně výrazné jako katalogové planetky, ve skutečnosti by z blízkosti Slunce nebylo vidět nic (Ceres ~11–12 mag ze 7 AU nad Sluncem,
  mez oka 6 mag; ze Země jen Vesta ~5,2 mag). Pásy zůstávají ilustrací rozložení drah.
- **24. 11. 2026 (O → K)** – Informace o atmosféře a složení ve třech hloubkách: dětské rozhraní málo, dospělé víc, Superkarta nejvíc
  (plyny v %, tlak, teplota, kůra, plášť, jádro, zdroje). Zdroje NASA NSSDCA fact sheets, CO₂ NOAA GML (Mauna Loa).
- **24. 11. 2026 (K)** – Soumrak na Marsu slábne až do výšky Slunce −24° (Země −13°). Důvod: snímky Spirit (hodinu před východem)
  a Curiosity (80 min po západu) ukazují ještě světlou oblohu – prach vysoko v atmosféře. Odhad, ne výpočet rozptylu.
- **24. 11. 2026 (K)** – Referenční scény = skutečné úkazy, které vyfotily sondy (přechody Phobosu a Deimosu přes Slunce, zákryt
  Deimosu Phobosem, Země z Marsu) + zatmění a konjunkce ze Země. Model musí úkaz najít sám; přesný okamžik dává Horizons, protože
  popisy fotek NASA mají jen den nebo přibližný čas. Fotky jen zmenšené v `docs/ref/foto`, aplikace je nenačítá.
- **24. 11. 2026 (K)** – Dětský panel „Obloha odsud“: jen záložky Tělesa, Hvězdy, Barva, Vodítka; tabulka „kde“ (světová strana)
  a „jak vysoko“, bez souřadnic a magnitud.
- **24. 11. 2026 (K)** – Panel „Obloha odsud“ stojí vlevo, lišta pohledu z povrchu vedle něj (dřív se překrývaly), karta tělesa vpravo.
  Vodítka (mřížky, ekliptika, zaměřovač) se pamatují v prohlížeči (`s200surf`). **Zrušeno 24. 11. ve 2.2** (mřížka naběhla zapnutá).
- **20. 11. 2026 (K)** – Id vložených souborů v jednosouborové verzi s předponou `_a` (kolize s prvkem stránky `alt` → nenačtená dlaždice).
- **19. 11. 2026 (K, po reklamaci O)** – Telefonní rozložení jen pro skutečný telefon (hrubý ukazatel a mobilní prohlížeč nebo malý displej).
  Důvod: televize 4096 px přes HDMI se zvětšením systému dostala telefonní rozložení.
- **Trvale (O)** – Osvědčený vzhled z atlasů (tenká světlá dráha, hvězdy s paprsky), žádná patina ani barevné experimenty; střídmost.
- **Trvale (O)** – Na stránce nic z cizích serverů; vše v `dist/` nebo vložené v jednom souboru (běh z flashky bez internetu).

## 3.0 (17. 12. 2026)
- **Hlas výprav = ElevenLabs Eleven v4, hlas Katy.** Pocket TTS (CC-BY) neví o konci věty dopředu (Ondřej: „jako když čte žák
  třetí třídy“), XTTS-v2 (jen nekomerční) má na konci vět zbytky slabik a na 2 jádrech je ~2× pomalejší než řeč. Ondřej
  si předplatil ElevenLabs Creator (17. 12.; 131 tisíc kreditů/měsíc, Auto Top Up vypnuto). Zkouška 8 rodilých českých hlasů
  × modely v4 a Multilingual v2 (stejný odstavec), pak finále 7 záběrů se srovnanou hlasitostí: Ondřej vybral Katy v4
  (živá, výrazná; v měření největší pohyb výšky hlasu ±4,7 půltónu). Kristýna v4 v záloze (druhý hlas?). Multilingual v2 je
  asi o 6 % pomalejší a plošší. Hlasy s příplatkem (rate 3,0) vynechány.
- **Nahrávky po replikách s časy znaků** (`/with-timestamps`): začátky vět pro titulky bez Whisperu; previous_text/next_text
  pro souvislou intonaci (neúčtují se – hlavička character-cost). Hlasitost −18 LUFS (rozdíl mezi hlasy byl až 26 dB).
  Mono 24 kHz MP3 q7 (~32 kb/s). Klíč jen v `~/.eleven_key`, nikdy v repu.
- **Kvíz:** předpona a vysvětlení zvlášť (jinak 5 kombinací na otázku). S nahrávkami chybějící repliku neříká hlas prohlížeče
  (jiný hlas by rušil), jen titulky.
- **Slunce bílé z vesmíru** (Ondřej 16. 12.): černé těleso 5 772 K vychází v sRGB lineárně (1; 0,88; 0,82), na obrazovce lehce
  do růžova; oko se slunečnímu světlu přizpůsobí, proto teplá bílá (1; 0,95; 0,90). Ve filtrech H-alfa a EUV zůstávají barvy filtrů.
  Okrajové ztmavení Cox (550 nm) 0,30 + 0,93 μ − 0,23 μ², pro obrazovku mocnina 1,2/1,4/1,7 (R/G/B) – zvýraznění, ne měření.
- **Skvrny podle čísla skvrn SILSO**: ustálený počet skupin na celém Slunci ≈ R/7 (R ≈ 10 g + s, ~4,5 skvrny na skupinu,
  polovina viditelná), vznik náhodný, ale opakovatelný (stejné datum = stejné Slunce); mimo data ilustrace (Hathaway 2011 rov. 2–3,
  průměrné maximum 178,7; Maunderovo minimum 1645–1715 × 0,03). Velikosti skutečné – ze 3 poloměrů jsou skvrny malé, proto
  `ukazSkvrnu` a scéna ve výpravě (srpen 2024).
- **Klouzavý přílet:** vodorovný pohyb jen ve spodní části (po předání kamery), dosednutí o 60 m–1,5 km dál ve směru pohledu
  (začátek letu nad místem zůstává kvůli plynulému předání z kamery oběžné dráhy); chodec začíná tam. Přistání 4 s (bylo 3 s).
  Vlastní výklad zadání „snést se a chvilku klouzat“.
- **Velikost verze na flashku:** Ondřej 17. 12. 02:20 – „bude to více souborů ve více složkách… zkusíme se držet do 1 GB“. Hlavní verze
  na flashku je složka (`build_slozka.mjs`); nahrávky všech dílů (~150 MB) a krajinné modely se počítají do tohoto rozpočtu.

## 3.0b (17. 12. 2026, Ondřej 12:42 po poslechu dílu 1)
- **Slunce zase žluté jako výchozí.** Ondřej: „je autenticky bílé… ale žluté vypadá líp; třeba by stačil jen komentář, chvíli
  ukázat Slunce bílé a pak trvale přepnutí do žluté“. Bílé světlo počítá dál fyzikálně (okraj, zrna, skvrny podle SILSO), ale
  barvu dává stupnice z 2.6 (`ramp`, stejný vzorec okraje), k ní mírná zrnitost i na celém kotouči; záře přes kotouč skoro jako ve 2.6
  (útlum 0,25 místo 0,9). Skutečnou bílou zapíná jen výprava (`bila:1` → `bila:0` po větě): zastávka Slunce („Z vesmíru vypadá
  bíle…“) a scéna Proč je Slunce žluté (let ke Slunci, zblízka bílé, potom přistání v Praze; ze Země vychází Slunce jen jako bílá tečka za okrajem, rozdíl by nebyl vidět). Konec výpravy
  bílou vždy vypne.
- **Místo na tělese ukazuje akce `nad:těleso,šířka,délka[,r=…][,den]`.** Délka je ve stejné soustavě jako mapa (u = 0,5 + délka/360°,
  shoduje se se `S.subPoint`). `den` posune čas nejvýš o ±0,6 dne k místnímu poledni (Velká rudá skvrna na denní straně; u Měsíce
  a Pluta s dlouhým dnem nepomůže). Během letu se posune jen čas, kamera se plynule (2,2 s) natočí až po příletu.
  Velká rudá skvrna podle obou map Jupiteru (1024 i 3600 px): −21,4° šířky, −89,3° délky – změřeno z barvy (R−B) v pásu 12–30° j. š.
- **Nástroje ve výpravách střídmě** (Ondřej: „ale zase ne obsesivně, občas“): zhruba jedna varianta z každé zastávky jádra použije
  nástroj – noční strana (`strana:úhel` od směru ke Slunci + `gamma:0,45`; při 1,0 noční strana splyne s denní a terminátor zmizí),
  porovnání velikostí (`velikost:a,b`, okno je v kině vidět díky třídě `vy-cmp`, `zavri` po větě), reálný jas u Neptunu (`jas:1/0`),
  osa a mřížka (`mrizka:1/0`: Země, Uran), Venuše zblízka (radarová mapa Magellan se prolne sama), prstence Saturnu z roviny
  prstenců, odvrácená strana Měsíce, Olympus Mons a Valles Marineris. Mění se jen akce, ne texty → nahrávky platí dál.
  Konec výpravy vrátí gamma, reálný jas, mřížku, okno porovnání a bílé Slunce; při návratu do výpravy se provede i úklid `po`.
  „Postupná prohlídka osmi koulí“ chápu jako popis dnešního stavu (proto nuda), ne jako novou funkci – vlastní výklad.
- **Oprava:** přistání „chvíli před západem“ (`pristat:…,zapad`) hledalo východ – příznak bez rovnítka je v rozboru poziční argument.
- **Stromy v krajině Země místo kuželů** (Ondřej 17. 12. 02:17: „stromy jako z doby 486“): obrázky stromů z 8 stran na
  obdélnících natočených ke kameře (impostory). Zdroj EZ-Tree (MIT) vypečený do atlasu, ne skutečné 3D modely: Poly Haven má
  skenované stromy po 50–960 MB a 0,5–8 milionech trojúhelníků – na T460 i telefonu nepoužitelné; 7 000 stromů jako obdélníky
  stojí stejně jako dřív kužely. 30 variant (smrk, borovice, dub, jasan, bříza, keř, tropický listnáč, akácie, palma; zima:
  dub, jasan, bříza bez listí; podzim: žlutá bříza), pohled 192 px (pečený 4× větší a zmenšený s alfou jako vahou, barva
  rozlitá do průhledných míst kvůli mipmapám). Normála listí „zakulacená“ do koule koruny (72 %) – koruna se na slunci stíní
  jako celek. Sousední pohledy se prolínají (při chůzi kolem stromu žádné cuknutí). Listí lesa je tmavší než louka (koruny se
  stíní), jehličnany nejtmavší (instance × 0,30–0,42).
- **Skladba lesa podle Köppena** (Beck 2018) místo jen zeměpisné šířky: Praha Dfb (smrk, borovice, dub, bříza, jasan), Řím Csa
  (borovice, dub, palmy), Serengeti Aw (akácie, keře, řídce), Amazonie Af (tropický les), Sahara BWh (nic). Bez mapy (chyba
  načtení) zůstává pravidlo podle šířky. Listnáče shazují listí jen v podnebí se zimou (Cf, D, BSk; ne Středomoří a tropy);
  zima a podzim podle dne v roce a šířky (jižní polokoule o půl roku posunutá; vlastní hrubé meze, neověřeno proti fenologii).
- **Past:** číslo buňky atlasu z interpolované proměnné (54,99999) dávalo v obdélníku stromu proužky cizího stromu → `flat`
  proměnné a zaokrouhlení; ztrátová alfa WebP dávala ve zmenšeninách tečky → alfa bez ztrát.
- **Výpravy namluvené všechny:** 36 hratelných dílů, 487 replik (372 nových za 17 425 kreditů, celkem asi 27,8 tisíce).
  Výslovnost cizích jmen a zkratek (Deep Space Network, Event Horizon Telescope, COBE, WMAP, MAVEN, SMACS, Huygens, Le Verrier…)
  přes `mluvene()` (src/core/rec.js) – jen u slov, která v hotových nahrávkách nebyla (jinak by se změnil klíč).
- **Sezónní sníh podle podnebí** (zadání „sníh, zima“): souvislý ve subarktickém podnebí a tundře (Dfc, Dfd, Dwc, Dwd, Dsc, Dsd,
  ET) zhruba od poloviny října do května, ve skvrnách (šum) v kontinentálním s teplým létem (Dfb…, Praha) od poloviny prosince
  do začátku března a s horkým létem (Dfa…) v lednu a únoru. Na stromech zbělají plochy obrácené nahoru (normála z atlasu).
  Meze jsou vlastní hrubý odhad podle dne v roce, neověřeno proti měření sněhové pokrývky; počasí (zda zrovna sněží) se nemodeluje.

## 3.0b – krajina po připomínkách (17. 12. 2026, Ondřej 14:26 se snímky ze složky v3_0)
- **Kameny** (`src/render/kameny.js`; „jako z Duke Nukem 3D, ve spirálách, všechno oblázky, stejné tvarem, levitovaly“):
  tvary – ostrohranný úlomek = konvexní obal 15–22 náhodných bodů zploštělého elipsoidu s 1–2 lomovými plochami a seříznutým
  vrškem (jinak vycházely jehlany), deska (vrstva usazenin, zapuštěná 35–70 %), protáhlý úlomek, zvětralý balvan (dělený
  dvacetistěn se šumem a odštěpenými plochami), oblázek; každý ve 2 variantách, směs podle typu krajiny (Mars úlomky a desky,
  Venuše desky, Titan oblázky, Země hlavně úlomky). Velikosti: Golombek & Rapp (1997, JGR 102, 4117) a Golombek a kol. (2003):
  podíl plochy pod kameny o průměru ≥ D je F(D) = k·e^(−qD), q = 1,79 + 0,152/k; k = 0,12 × dřívější hustota (Mars ~0,1, Měsíc
  ~0,03, Titan ~0,17, Venuše 0,24), na Zemi jen poušť mimo erg (0,07). Velké (≥ 0,3 m) v prstencích 6–420 m s průměrem
  ≥ 0,006 · vzdálenost, drobné (6–32 cm) kolem chodce ≥ 0,0075 · vzdálenost (u hranice dorostou z nuly). Rozmístění silným
  hashem (dřívější hash2 měl mezi sousedními k korelace → spirály), shluky šumem. Výška = nejnižší bod viditelné mřížky pod
  kamenem (7 bodů) minus zapuštění; po přestavbě mřížky při chůzi se velké kameny posadí znovu (`usadit`) – jinak levitovaly
  (u nohou je mřížka jemnější než v dálce). Zrnitost kamene: textura půdy ze tří směrů (kámen nemá UV).
- **Půda Marsu z fotografie**: NASA/JPL-Caltech/MSSS PIA25175 (Curiosity, Greenheugh), popředí snímku natažené svisle ×2,56
  (zkrácení perspektivou), jas vydělený rozmazaným jasem (bez světla snímku), dlaždice 512 px ≈ 2,5 m navazující prolnutím
  přesahu 96 px (prolnutí s posunutou kopií mělo uprostřed šev). Velké skvrny (druhé měřítko) z rozmazané mipmapy.
  Sytost Marsu 0,62 → 0,8 (Ondřej: „vyšisovaný obraz“; snímky s vyváženou bílou jsou sytě hnědé) – vlastní volba.
- **Poušť na Zemi**: duny jen v pravé poušti (Köppen BWh, BWk) v „písečných mořích“ desítek km (šum 9 km; dřív maska 420 m – ergy
  nebyly vidět): příčné duny po 280 m do ~15 m a megaduny po 1 400 m do ~55 m, hřbety SZ–JV (kolmo na pasát), návětrný svah
  mírný, závětrný u úhlu sypání; tvary menší, než mřížka v dálce udrží, se tlumí (jinak moaré). Mimo erg štěrkové pláně (reg)
  tmavší a s kameny. Barva písku ve velkých skvrnách (2,4 km a 700 m) a na dunách (hřbet světlejší, úpatí tmavší). Detail půdy
  Země ve třech kanálech: tráva, písek s čeřinami (~10 cm), štěrk (1–4 cm); podíl písku a štěrku nese atribut `pz`. Profil dun
  a rozestupy jsou vlastní hrubý odhad podle typických hodnot, ne data o konkrétním ergu.
- **Tráva a listí podle období** (`travaBarva`, „příroda na jaře šťavnatě zelená“): jaro sytě zelené, léto zelené, ve Středomoří
  v létě a ve stepi mimo jaro sláma, podzim a zima bez sněhu do hněda; mladé listí listnáčů na jaře ×(0,92; 1,22; 0,74).
- **Hloubka ostrosti** jen vrstvy krajiny (hvězdy a obloha zůstávají ostré): krajina do vlastního cíle (poloviční přesnost,
  4× vyhlazení, hloubka z logaritmického bufferu), rozostření kruhem 16 vzorků, vzorek přispívá jen tehdy, když jeho vlastní
  rozostření dosáhne k bodu (ostré věci se nerozmazávají do pozadí). Ohnisko = vzdálenost, kde paprsek ze středu pohledu narazí
  na terén (vyhlazeně). Blízko: rozostřené, co je blíž než 0,6 · ohnisko (nejvýš 7 m) – u nohou při pohledu do dálky; daleko:
  mírně od max(600 m, 60 · ohnisko). Při zorném poli pod 30–45° (dalekohled) vypnuté, na telefonu a v kvalitě 0 také.
- **Uprostřed oceánu zůstat na moři** („kliknul jsem doprostřed oceánu a vynoří se vyprahlá scenerie“): je-li nejbližší pevnina
  dál než 25 km, pozorovatel stojí na malém skalisku (6 m) nad hladinou; u pobřeží se dál přistává na nejbližší pevnině (2.4).
- **Odlesky Slunce na hladině se zachovaným odstínem** (zlatavá cesta u nízkého Slunce): jas odlesku se omezí, než ho tónování
  vybělí. Záře oblohy kolem Slunce je ale u obzoru bělavá, takže cesta vychází světle zlatavá až bílá – otevřené.
- **Vesnice v suchém podnebí** (Köppen B) jen při silnějších nočních světlech (urb ≥ 0,12) a s plochými střechami a hliněnými
  zdmi v barvě písku (snímek: evropská vesnice uprostřed Sahary). Ve městě dlažba poloviční (mezi ulicemi zahrady).
- **Okna na povrchu** („obloha samé okno“): nápověda po přistání dole nad dokem a dlouhá jen poprvé, pak jen místo; okno
  zajímavostí (`#surfp`) se po 12 s samo zasune do boku (odklad.js) jako ostatní.
- **Zástavba podle nočních světel** (`src/render/budovy.js`, zadání 02:17 „budovy, vesnice, město“): míra zástavby v místě
  = modrý kanál pomocné mapy Země `earth_aux.webp` (noční světla; zdroj viz CREDITS – Black Marble 2016), převod
  clamp((B − 34) / 200). Od 0,04 vesnice (shluky domů se sedlovou střechou podél ulice, první 160–420 m od místa přistání,
  ať jsou vidět), od 0,45 město (kruh o poloměru 900 + 3 200 · (urb − 0,45) m, bloky s okny po 3 m, nejbližší k pozorovateli,
  věže jen nad 0,9 a ve 2 %), v noci okna svítí. Stromy v zástavbě řídce (zahrady 0,004/m², parky 0,0012/m²). Vlastní
  hrubý model, ne data o skutečných budovách (OSM/GHSL by byly přesnější, ale velké) – otevřené.
- **Zkouška posazení kamenů** (`kamenyLev` v krajině, kontrola v t_23): po přestavbě mřížky 50 m od chodce mají kameny do 35 m
  spodek nejvýš 3 cm nad nejnižším bodem mřížky pod sebou a vršek nad zemí (dřív až 0,77 m nad zemí).
- **Deník standardů** (sw-standardy, etapa S1) založen 17. 12. 16:23 na konci sešny; záznamy této sešny dopsány zpětně.

## 3.1 (17. 12. 2026, větev `iterace-33`) – první vyprávěný příběh
Zadání Ondřeje: namluvený průvodce s mnoha díly, příběh a scénář první, funkce na poptávku; „uhranout uživatele, ukázat mu něco,
co ještě neviděl – nejen ve vesmíru, ale i v rámci softwarové aplikace“; rozhraní čisté, okna se zasouvají, nic důležitého se
neztratí.

- **20. 12. 2026 (P)** – Funkce P02 hotové v příběhu (moje rozhodnutí při stavbě, text replik beze změny):
  - **Japonsko průletem nad průhlednou Zemí** (`zeme:japonsko`: povrch zase zneprůhlední, vnitřek zhasne), pak prolnutí do nádrže;
    Kanada rovnou prolnutím s popiskem místa. Žádné přistání navíc – jeden obrazový jazyk ilustrace.
  - **Koule SNO snímek z teček nemá:** směr neutrina nepozná. Místo snímku podíl zachycených (sloupec) a jas koule podle druhů.
  - **Podezřelý Slunce:** při Fowlerovi slábne *očekávaný* snímek (kdyby jádro hřálo méně, přiletělo by méně), ne změřený.
  - **Mionová a tauonová napůl:** úhel θ23 je blízko 45° a přesně se měří (sin²θ23 asi 0,47–0,57 podle T2K, NOvA a globálních
    fitů); dělení „podle parametrů“ by předstíralo přesnost, kterou nemáme. Popisek to říká.
  - **Po příběhu zůstává, co slibuje poslední namluvená věta:** pátý filtr Slunce „neutrina“ (s přepínačem tří druhů) a tlačítko
    „Průhledná Země“ na kartě Země. Průhledná Země mimo příběh jde přesně za kamerou aplikace a překryje jen kotouč Země; vypne
    se po odletu jinam, po přistání a na začátku příběhu.
  - **Hlas:** pojistka konce nahrávky (délka + 4 s) dřív utnula nahrávku, která na pomalém stroji začala hrát pozdě (zkouška
    t_pribeh HLAS=1: 26 z 69 replik P01 trvalo déle, než ukazuje index, nejvíc 3,7×). Teď počká, dokud přehrávač hraje a posouvá se.
- **20. 12. 2026 (Q)** – Bible série (`docs/pribehy/BIBLE.md`) schválená Ondřejem ve 22:30, kostry V1 a Z4 ve 22:32, volby ve 22:39:
  představení Kristíny C; čekání po zásahu 12 s; pořadí Počkám na tebe → V1 → Z4 → A1; rozpočet hlasu: všechny měsíční kredity;
  slza ve V1 ze skutečné situace, i smutné (*„Nesnaž se být násilně pozitivní. Pláč, smrt, bolest i války patří k životu a lidské
  historii.“*) → V1 začíná dnem po pohřbu a má kapitolu Cizí slzy (odhad asi bilionu atomů ze slz jiných lidí, s předpoklady
  v kostře); poslední věta Z4 „Ta buňka vlastně nikdy neumřela.“ (háček na Z5 proto zazní před ní).
- **20. 12. 2026 (R)** – F-PRU-01 Počkám na tebe (moje rozhodnutí při stavbě):
  - **Spouští ho tah a kolečko, ne ťuknutí.** Ťuknutí dál jen ukáže ovládání; jinak by každý pokus zastavit titulek zastavil i příběh.
  - **Nezkouší se**, když příběh čeká na odpověď posluchače (tip, hra, rozhlížení – tah je tam odpověď), u repliky s čekáním,
    v ilustraci s vlastní kamerou (tah by nic neudělal) a při letu kamery.
  - **Hlas se ztlumí za 0,6 s**, ne utne; další replika začne až po dotlumení (sdílený přehrávač by jinak zastavila stará replika).
  - **Návrat:** kamera (výška, směr, rozhlížení z povrchu, zorné pole, nitro Slunce) se vrátí za 1,2 s a vrátí se i sledování
    tělesa, které rozhlížení zrušilo; věta zazní od začátku i s akcemi.
  - **Kolečko v příběhu nepřistává a nevzlétá** (posluchače `zoomIn`, `surfLeave` z kolečka a rady `surfEdge` v příběhu mlčí).
  - **Ruční pauza (⏸, mezerník) sama nepokračuje,** i když posluchač mezitím hýbe scénou; po ▶ se kamera vrátí stejně.
- **22. 12. 2026 (U)** – Scénář Z4 = P15 „Buňka, která nikdy neumřela“ (návrh ke schválení; Ondřej 13:41 „Ano mas, pokracuj“
  na otázku, zda psát scénář Z4):
  - **Číslo P15:** P03–P13 jsou rozdané v `docs/pribehy/SERIE.md`, P14 = V1.
  - **Odchylky od kostry podle pramenů** (díl by jinak opakoval mýty, které sám opravuje): nohy s prsty vznikly ještě ve vodě
    (Coates a Clack 1990, 1991) a nejstarší stopy čtyřnožců jsou z Polska, asi 395 milionů let (Niedźwiedzki a kol. 2010) –
    Tiktaalik (375) je pozdější příbuzný, ne předek; mitochondrie bez „spolkla a nestrávila“ – jak se bakterie dostala do
    buňky z archeí (Eme a kol. 2023), zatím nevíme; perm asi 81 % mořských druhů (Stanley 2016), ne „osm až devět z deseti“;
    den hned po vzniku Měsíce asi 5 h (Canup a Asphaug 2001) a prodloužení na 24 h se počítá od vzniku Měsíce – pro dobu
    LUCA délku dne přesně neznáme; pokožka se obnoví asi za měsíc (26–39 dní), dělící se buňka vznikla asi před dvěma týdny.
  - **Jaro místo zimy:** 28. 5. 2027 ráno, okno k jihu (azimut 175°); Měsíc v poslední čtvrti asi 29° nad jihem a skoro
    400 tisíc km daleko (JPL Horizons z okna, 4:30 UT). Ve V1 byla zima, k dílu o životě patří jarní zeleň. Vlastní výklad.
  - **Prolog „Všechno začíná“ (10 s, bible oddíl 8)** v kapitole 2 u kalendáře, ne na začátku: otázka dílu musí padnout
    v první minutě. Text je napsaný poprvé a bude znělkou dalších dílů; po schválení se namluví jednou.
  - **Funkce do registru:** F-ZEM-01 nit rodokmenu, F-ZEM-02 mladá Země a blízký Měsíc (sdílí P03), F-ZEM-03 mikroskop na
    kůži (2D ilustrace jako lupa ve V1, ne mikroskop částic z P01), F-ZEM-04 hodiny délky dne, F-SER-08 strom života.
    Jména akcí `rod`, `kuze`, `den`, `pocatek`, `strom` nekolidují s akcemi P01, P02 a P14 (`nit`, `hodiny`, `zeme`).
  - **Zkoušky:** `test:pribehy` přepočítá 37 čísel a dat P15 na kalendáři (CISLA4); `npm run scenar` dává odhad 8:51.
- **22. 12. 2026 (V)** – Namluvení a funkce P15. Ondřej 17:59 „a,a,a,a Pokracuj“: volby 1–4 potvrdily mé výklady (jaro
  s Měsícem, prolog v kapitole 2, Remak vedle Virchowa, délka asi 9 minut) a „Pokracuj“ jsem vzala jako souhlas s namluvením
  (18:01). Výslovné „Ano“ k namluvení přišlo v 18:21, když už bylo namluveno. **Příště:** „pokračuj“ po volbách k textu není
  souhlas s utracením kreditů – zeptat se zvlášť a počkat.
  - **Hlas:** 82 replik, 2 479 kreditů, řeč 8:05 (GitHub Actions, běh 51117295523); výslovnost LUCA → Lúka a Virchow → Virchov
    (`src/core/rec.js`). Whisper medium: průměrná shoda 0,961. K poslechu: „osmatřicet milionů“ (Whisper píše 8,3 i 830 –
    stejně v P14, nejspíš chyba převodu čísla, ne výslovnosti) a „Měsíc nad jihem“ (medium i large-v3 slyší „na během“).
  - **Ilustrace jako 2D plátno** se štítkem ILUSTRACE jako v P14: kůže (`src/render/pribehy/bunka_scena.js`), zastávky na niti
    (`bunka_obrazy.js`), mladá Země, srážka, Měsíc a strom života (`bunka_svet.js`); přístroje (tip, hodiny dne) jsou DOM
    v `src/ui/pribehy/bunka_hud.js`, akce v `src/ui/pribehy/pribeh_bunka.js`. Nit buněk sdílí kalendář vesmíru z P14 (`slza_hud.js`: nit, úseky,
    nové značky).
  - **Hodiny dne jen tam, kde je délka dne doložená:** 5 h u vzniku Měsíce, 19 h v nudné miliardě (zastávky nuda, jádro,
    mitochondrie); u kyslíku (2,43 miliardy let) a dál zhasnou. 5 → 24 h jede v kapitole Domov spolu s kalendářem.
  - **Odpověď na tip podle scénáře:** rozsvítí se „pár týdnů“ (buňka sama) i „tolik co život“ (nit buněk), tip posluchače
    zůstane orámovaný. Poslední věta tip zhasne (`tip:0`), závěr patří buňce. Tabulku s výsledkem jsem zahodila – opakovala
    totéž co hlas.
  - **Strom života kruhový:** všechny konce na jedné kružnici (žádná větev není vrchol), skupiny a pořadí podle Hug a kol. 2016
    a Eme a kol. 2023, počty větviček jen pro oko. Otáčí se tahem, ťuknutí ukáže jméno konce; Počkám na tebe na něm nezačne
    (`S.zakrytoVolne`). Jména sousedních konců (ty a kos) se posunou pod sebe.
  - **Okno:** hledání ranní výšky Slunce začíná v poledne zadaného dne, takže `od=2027-05-28` dalo ráno 29. 5. Teď
    `od=2027-05-27` → 28. 5. 2027 4:28 UT, Měsíc 29,3° nad jihem (azimut 173°), 397 789 km, osvětlený z 54 % – jako v ověření
    proti JPL Horizons.
  - **Měsíc za dne (oprava pohledu z povrchu, `COMP_FS` v `src/render/krajina.js`):** obraz scény nemá skutečný jas a práh
    kontrastu, který za dne schová hvězdy, schoval i celý Měsíc – věta „nad jihem svítí Měsíc“ neměla obraz. Za světla teď
    kotouč nejjasnějšího tělesa (úhlový poloměr nad 0,086°) přidá k obloze svou zář fyzikálně: Lommelův–Seeligerův povrch
    s albedem z katalogu, osvětlení Sluncem, zeslabení vzduchem a kresba moří z obrazu scény. V noci a u Slunce (zatmění)
    zůstává dosavadní obraz. Z okna je teď bledý Měsíc v poslední čtvrti, osvětlený z východu.
  - **Láva:** síť prasklin v perspektivě nakreslená jednou do vlastního plátna, každá žhne jinak (dřív rozházené čárky).
- **22. 12. 2026 (W)** – Scénář A1 = P16 „Kulička na Václaváku“ (návrh ke schválení; kostra schválená ve 20:54 s volbami
  a, a, a, a: Jupiter, posluchač střílí sám, konec ve Sluneční soustavě, Rutherfordův výrok doslova):
  - **Okno:** zimní večer 15. 2. 2027 ve 21:00 UT, okno k jihovýchodu; Jupiter 48° nad obzorem (azimut 137°), −2,6 mag,
    4,365 AU = 653 milionů km (JPL Horizons z okna). Měsíc (67 %) je 51° nad západojihozápadem mimo záběr a osvětluje krajinu.
    Večer potřebuje příznak `zapad` (hledání výšky Slunce −43,3° od poledne zadaného dne).
  - **Odchylky od kostry podle pramenů:** „odrazí se zpátky“ → „prudce se stočí stranou, nebo se dokonce vrátí zpátky“
    (Rutherford 1911: ve zlaté fólii 0,00004 cm se asi 1 částice z 20 000 stočí v průměru o 90°); fólie „asi dvěstěkrát tenčí
    než list papíru“; výrok o granátu a hedvábném papíru doslova podle přednášky 1936 (Needham a Pagel 1938, s. 68–69),
    přeložila jsem ho.
  - **Doplněno proti kostře:** zpětný odkaz na Jupiter z okna („i Jupiter je odsud jen bod“); atomů v ruce víc než hvězd ve
    vesmíru (Freitas 1999: 7·10²⁷ atomů v těle, ESA: nejvýš 10²⁴ hvězd); Marsdenovi bylo 20 let (Te Ara), Geigerův počítač
    (NRC); Rutherford velký úhel nečekal (táž přednáška 1936); částice alfa je 7 294× těžší než elektron (CODATA 2018);
    oblak atomu je koule přes domy kolem náměstí; jádro zlata na stejném náměstí asi 4 cm (HyperPhysics: 7 fm a 0,13 nm);
    neutronové hvězdy (NASA). Vlastní výklady, Ondřej je posoudí u scénáře.
  - **Atom jako oblak od první chvíle** (bible, mýty): žádné dráhy; „není to kulička na dráze“ a háček na A2 Elektron není kulička.
  - **Funkce do registru:** F-SER-03 měřítko 10ⁿ, F-ATO-01 až F-ATO-06 (atom, fólie, náměstí, cukr, dotek, dlaň na skle). Jména
    akcí `dlan`, `meritko`, `atom`, `folie`, `namesti`, `cukr`, `dotek` a tip `prazdno` nekolidují s akcemi P01–P15.
  - **Zkoušky:** `test:pribehy` přepočítá 26 čísel P16 (CISLA5, mj. vzdálenost Jupiteru z Horizons); `npm run scenar` dává 7:24
    (kostra počítala s 8–9 minutami), 74 replik, asi 2 459 kreditů.
  - **Chyba nástroje:** `npm run scenar` zaokrouhloval sekundy nahoru a minuty dolů, takže 6:59,6 psal jako 6:00 (v P14 dvě repliky
    o minutu dřív, v P16 poslední kapitola „6:00–6:00“). Opraveno, pojistka přímo v `tools/pribehy/scenar.mjs`. Odhad délky teď
    počítá i s tipem `prazdno` (9 s) a hrou `folie:hra` (12 s).
- **22. 12. 2026 (X)** – Namluvení a funkce P16. Ondřej 21:52 „Ano, schvaluji, pokracuj dal a namlouvej“ – schválení scénáře
  i výslovný souhlas s kredity; rychlé volby (délka 7:24, doplňky, výslovnost) nechal bez odpovědi, vzala jsem je jako „a, a, a“
  (nechat). Text replik se po schválení nezměnil (otisk af83de2d12996062), akce a `od` kapitol ano.
  - **Hlas:** 74 replik, 1 962 kreditů, řeč 6:16 (GitHub Actions, běh 51167406342). Výslovnost v `src/core/rec.js`: Geiger →
    Gajgr (i Gajgrovi, Gajgrův), Rutherford → Radrford, J. J. Thomson → Džej Džej Tomson, Thomson → Tomson a navíc Manchester →
    Mančestr (můj výklad, česky jako v hodinách fyziky). Klíče všech dřív namluvených replik zkouška potvrdila beze změny.
  - **Okno:** svislé zorné pole (`camera.fov`) – při el=22 a fov=62 ze scénáře ležel Jupiter přesně pod horním pruhem kina.
    Teď az=128, el=25, fov=70: Jupiter v pětině výšky kousek vpravo od středu, dole zasněžený les (sonda).
  - **Jupiter v kině kreslí příběh:** v kině je 2D vrstva aplikace (#ov) skrytá a popisky vypnuté, planety tedy nebyly vidět
    vůbec. Akce `jupiter` kreslí bod a jméno (9 s, pak zhasne) z polohy, kterou spočítala aplikace (S.R), takže sedí i při
    rozhlížení; `jupiter:bod` i v pohledu na Sluneční soustavu.
  - **Měřítko 10ⁿ** (`src/ui/pribehy/atom_hud.js`): pás 10⁻¹⁸–10²⁷ m s deseti popisky, ukazatelem a závorkami „14 řádů“; v laboratoři
    a na náměstí schované (`meritko:0`), aby obraz nepřeplácalo; na telefonu se při tipu posune pod něj.
  - **Atom** jako oblak hustoty stavu 1s s mrkajícími body (žádné dráhy); atom zlata se stopami částic alfa jako hyperboly
    coulombovského odpuzování, jádro zvětšené a popisek to řekne.
  - **Laboratoř:** kruhové stínítko kolem fólie jako v učebnici; počítadlo 20 000 částic ukáže **jednu** velkou odchylku (128°),
    ne dvě jako v kostře – jedna z 20 000 podle Rutherforda 1911. Hra: šest klepnutí nebo 15 s, bez klepnutí střílí samo.
  - **Náměstí:** plánek z rozměrů (750 m, 63 a 48 m), domy jen nepravidelné bloky – nejde o mapu. Lupa: kostky 10 cm a kulička
    1,19 cm (asi 2 000× proti plánku). Hledání: ťuknutí 10× blíž k místu ťuknutí (až 3 000×), tah posouvá (a podle „Počkám na
    tebe“ příběh pozastaví), na největším přiblížení ťuknutí vrátí plánek. Další replika (`namesti:mrak`) plánek plynule oddálí.
    Přidané vložky: pohled z boku (domy 25 m proti oblaku 375 m nad zemí) a jádro zlata ve stejném měřítku (4 cm).
  - **Zrnko z jader ruky** v lupě ve správném poměru k bakterii; zvětšení se počítá proti dlani v obraze (na počítači asi
    10 000×, na telefonu 20 000×), ne odhadem (první verze psala 100 000×).
  - **Sluneční soustava:** `skok` místo `let`. Let z povrchu přepsal sklon pohledu (dráhy vyšly jako elipsy) a cestou se mihl
    ohon komety; skok dá rovnou pohled shora z 60 AU.
  - **Obálka** `dist/pribehy/p16.webp`: plánek náměstí s lupou na kuličku (8,5 kB).
  - **Nástroje:** `sonda_pribeh.mjs` vypíše i ladicí údaj z `window.__sonda`; `npm run scenar` počítá s čekáním na tip prázdna
    a na hru se střelbou.
- **21. 12. 2026 (T)** – Stavba funkcí P14 (moje rozhodnutí, Ondřej: „Diky, Kristino. Pokracuj“):
  - **Celoobrazové ilustrace jako 2D plátno** (`src/render/pribehy/slza_scena.js`: lupa, pec, hvězda, mračno, koloběh) se štítkem
    ILUSTRACE, ne 3D scény: jsou to obrázky k vyprávění a pod nimi engine svět nekreslí (`S.zakryto`) – na slabém PC ušetří
    celý snímek krajiny, ve swiftshaderu snímek 3–5 s místo 20–40 s. Přístroje (kalendář, tabulka původu, misky, počítadlo,
    tip) jsou DOM s třídou `.pb` v `src/ui/pribehy/slza_hud.js`, akce v `src/ui/pribehy/pribeh_slza.js`.
  - **Kalendář vesmíru v horním černém pruhu kina:** je vidět celý díl a nic nezakrývá. Popisky blízkých značek se nepřekrývají,
    vyhraje novější (mračno 1. září, Slunce a Země 2. září leží pár bodů od sebe; Velký třesk a kyslík v galaxii 1. a 8. ledna).
    Lidé jako my jen v lupě posledního dne – v pásu splývají s dneškem. Na oknech nižších než 560 bodů bez měsíců a data.
  - **Kyslík v galaxii JADES-GS-z14-0 = 8. ledna** (vidíme ji asi 300 milionů let po Velkém třesku, ESO 2025). V prvním
    návrhu přístroje stála značka chybně na „295 milionů let před dneškem“ (konec prosince); text repliky byl správně.
  - **Tip „jak stará je slza“ platí pro celé přehrání** i při skoku na kapitolu (úklid kapitoly ho dřív mazal); nový
    příběh = nový tip. Bez odpovědi se po 22 s zavře jako tip v P01.
  - **Zimní ráno se sněhem:** u okna z P01 a P02 (Český ráj, Köppen Dfb) dává podnebí koncem ledna jen řídké skvrny sněhu
    a v obraze žádný sníh nebyl (proč skvrny nejsou vidět, neověřeno). Scénář říká „venku leží sníh“, proto má přistání
    volbu `snih=0–1` (sníh zadaný příběhem, platí jen pro to přistání). Slunce 12° místo 6°: při 3–6° byl sníh pod zlatým
    světlem do oranžova a vypadal jako písek. Pod souvislým sněhem jsou drobné kameny zasypané (`kameny.js`), sníh je
    lehce do modra se závějemi (`teren.js`) – platí pro sníh v celé aplikaci.
  - **Závěr dílu neslibuje nástroje, které nejsou:** kalendář v Průvodci a tabulka původu v ☰ (F-SER-01, 02 „potom“)
    zatím nejsou, závěr odkazuje jen na prameny pod 📚.
  - **Obálka** = první obraz dílu (zimní ráno u okna), ne kapka na modrém pozadí – Průvodce ukazuje příběh, ne přístroj.
  - **Titulky na sněhu:** bílé titulky nebyly čitelné ani se stínem; v P14 (podle `body[data-pribeh]`) mají měkký tmavý
    ovál na šířku textu, otázka tipu a „tvůj tip“ tmavý podklad.
  - **Konec příběhu:** tlačítko „Otevřít nitro Slunce“ jen po příběhu, který nástroje nitra půjčil (P01); dřív bylo po
    každém příběhu, i po P02 a P14, kde nedává smysl.
  - Prameny a seznam ilustrací: `zdroje/SLZA.md`; přidán zdroj Hublin a kol. 2017 (lidé jako my asi 300 tisíc let).

- **20. 12. 2026 (S)** – P14 Slza stará 13,8 miliardy let schválená a namluvená (Ondřej 23:48: „Schvaluji V1 a P14. Nech to
  namluvit“). Výslovnost **Cleevesová → Klívsová** ve vrstvě mluveného znění (`rec.js`; `\b` za „á“ v JS nefunguje, proto bez
  koncové hranice). **Představení Kristíny jako pseudo-díl `p00`** (`src/data/pribehy/p00_pruvodce.js`): není v seznamu
  Průvodce, `tools/vo/vypis.mjs` ho vypíše pro dávku hlasu; klíč nahrávky se počítá stejně jako u replik.


- **20. 12. 2026 (O)** – Scénář P02 schválen i k namluvení dřív, než jsou hotové funkce („Scvaluji scenar P02 namluvit taky
  dik“, 20:05). Namlouvá se výslovně (`vypis.mjs --pribeh p02` bere i pole `scenar`); text replik se při stavbě funkcí už
  nemění (jinak nový klíč a nové kredity). P01 namluven týž večer: 69 replik, 2 095 kreditů (odhad byl 2 615).
- **18. 12. 2026 (K)** – Scénář P02 je v datech jako pole `scenar` (ne `bloky`): v Průvodci zůstává mezi chystanými, nic se
  z něj nenamluví a zkouška hlídá text, zdroje a čísla, ne akce (ty jsou jen návrh funkcí F-NEU). Po schválení a stavbě funkcí
  se pole přejmenuje. Proti schválené kostře: Fowler v roce 1972 nenapsal „buď neutrina, nebo zhasíná Slunce“, ale navrhl
  nedávno promíchané jádro, které na čas hřeje méně (Nature 238, 24); neutrina jako podezřelý jsou Pontecorvo 1967. Přidán tip
  „kolik nádrž za den zachytí“, popisek „pět set nocí“ (snímek o půlnoci skládá jen noční tečky), fotí se silná neutrina
  z bóru 8 (slabá z P01 žádný směrový detektor nezachytí).
- **18. 12. 2026 (O)** – Text P01 schválen k namluvení („Schvaluju - můžeš s tím do Elevenlabs“, 1:45) a kostra P02 ke scénáři
  („Schvaluju i kostru P02. Super“, 1:47). Klíč ElevenLabs je jen tajemství repozitáře `ELEVEN_API_KEY` (Ondřej, 1:11). Namlouvá
  GitHub Actions (`.github/workflows/hlas.yml`) po zápisu `tools/vo/davka.json`; strop dávky 3 000 kreditů proti odhadu 2 615,
  aby se při jiné ceně za znak nic nepřečerpalo (kdyby nestačil, skript skončí a hotové repliky zůstanou).
- **První díl = Slunce zevnitř, hrdina = světlo na tvé tváři** (P01 Slunce nespěchá). Proč: Ondřejovy náměty (řez, ponorka,
  vzorkovač, váha, mikroskop) tu mají důvod a pointu: litr lidského těla vyrábí pětkrát víc tepla než litr středu Slunce.
- **Postaveno bez čekání na schválení textu** (výjimka z pravidla v `docs/NARATIVNI_DILY.md`, Ondřej napsal „pokračuj“ a nebyl
  u počítače). Text se dá dál levně měnit, nic není namluvené. Nenamlouvat, dokud neřekne ano.
- **Vyprávění přepsáno 17. 12. v 19:39 po připomínce Ondřeje** („obraty nejsou přesné ani běžné“, podklad: posudek Gemini).
  „Zrnko světla“ → **foton**, jeho cesta ven → **štafeta fotonů**: foton letěl osm minut, štafeta běžela 170 000 let; tip osm
  minut i víc než sto tisíc let mají pravdu každý jinak a panel to řekne. Pryč „dveře“, „bratr“, „plyn stojí“, „litr tebe“.
  Nepřevzato z posudku: víc názvů pro jednu věc a „energie“ spojená se 170 000 lety (Stix 2003: teplo Slunce asi 30 mil. let).
  Název dílu „Oheň, který nespěchá“ → „Slunce nespěchá“ (Slunce nehoří), P02 „Bratr, který nečekal“ → „Slunce o půlnoci“.
  Tabulka změn: `docs/pribehy/P01_kostra.md`, pravidla jazyka: `docs/NARATIVNI_DILY.md` §2.
- **Příběh je film, ne výprava:** při pauze se neukazuje rozhraní aplikace, obraz zůstane stát. Vidět je jen to, co je
  v seznamu povoleného (`body.pribeh`). Konec vrátí čas, těleso, kameru, filtry i povrch přesně tam, kde uživatel byl.
- **Kapitola má výchozí stav** (`od`), proto jde navázat, přeskočit i zkoušet kdekoli.
- **Nitro podle Modelu S**, ne podle zaokrouhlených čísel z učebnic: přístroje ukazují hodnoty v libovolné hloubce.
- **Proudění spočítané dopředu** (C, 4 minuty, 741 kB) místo simulace za běhu. Zkoušky: malá simulace v JS (512 × 64) byla
  zblízka rozmazaná a brala 2–3 ms na krok; smyčka 160 snímků stojí jeden dotaz do textury a je ostrá.
- **Pohled zevnitř = čtyři válcové „závěsy“ s prouděním, dno a strop.** Slepé uličky: objem krokovaný po paprsku (mlha beze
  tvarů, 26 kroků), plochy sloupů ze šumu (vypadaly jako skály v kaňonu).
- **Střed Slunce je bílý prostor bez stínů** s kuchyňskou váhou: světlo tam opravdu svítí ze všech stran stejně. Písmo se
  převrátí na tmavé, zlatá nit se kreslí krycí barvou (sčítání by v bílé zmizelo).
- **Galileo promítá Slunce na papír**, nedívá se do dalekohledu – historicky přesné a bezpečné jako vzor pro děti.
- **Nástroje po příběhu** jsou v jednom panelu Nitro Slunce (karta Slunce, Superkarta, ☰). Uvnitř Slunce zmizí zbytek rozhraní.
- **Průvodce:** nahoře příběhy, pod nimi jen připravené výpravy. Dřív 100 dlaždic, z toho 64 zamčených.
- **☰ po oddílech**, na počítači bez položek, které jsou v horní liště. Filtr Slunce v ☰ zůstal, v liště není.
- **Zkouška dosažitelnosti** (`t_dosah.mjs`) hlídá 31 základních funkcí na 6 sestavách; hned napoprvé našla čtyři ztráty.
- **Zlatá hodina proti Slunci:** krajina má vlastní expozici (oko se přizpůsobuje místně) a listí s trávou propouštějí světlo.
- **Zlatá cesta na moři** drží odstín Slunce i po odrazu zářící oblohy.
- **Tráva = geometrie, ne obrázky.** Trsy 13–15 stébel z 1–3 trojúhelníků, stéblo se natáčí ke kameře až ve shaderu a v dálce
  se rozšíří na bod obrazu; žádná průhlednost (levné na slabé grafice). První pokus (5–6 stébel, 20 cm) vypadal jako
  strniště; pomohla výška 30 cm, klasy a vyrovnání barvy s půdou v dálce. V úsporné kvalitě čtvrtina vrcholů. Nová tráva
  jen tam, kde mapa ukazuje louku nebo les a podnebí ji dovolí; výška a hustota podle Köppena jsou odhad, ne měření.
- **Závěr P01 má vlastní obraz:** neutrina jako tenké čáry od Slunce a při „I o půlnoci“ se čas vrátí k půlnoci a čáry
  stoupají ze země. Popisek říká, že čáry jsou jen ilustrace. Je to zároveň háček na P02 Slunce o půlnoci.
- **Noční obloha z povrchu:** oko přivyklé tmě se přizpůsobí i hvězdám (`uNoc`: slabé přidají víc než jasné), Mléčná dráha
  jen o 40 % – barevný pruh by byl kýč. Dřív se přizpůsobila jen krajina a v noci na Zemi nebyly skoro žádné hvězdy.
- **Tečky na mapách** (Země, Mléčná dráha) byly naše chyba, ne softwarové kreslení: remíza derivací u švu délky.
- **Rozhraní se na povrchu Slunce ukáže celé a teprve pak se odpaří.** Do večera 17. 12. se vypařila jen mapka: lišty zakryly černé
  pruhy kina a karta i dolní řada měly v kině průhlednost 0. Zkouška přitom hlásila 14 ze 14, protože hlídala jen to, co je navíc.
  Teď hlídá i to, co má být vidět, překryvy textů, černé pruhy a název kapitoly v ovládání (`t_pribeh`).
- **Ráno příběhu je 24. 5., ne 12. 5. 2027:** Slunce vychází do mezery mezi stromy (azimut 60,7°). Předtím bylo celé za korunou
  a věta „Slunce se právě vyhouplo nad obzor“ neměla obraz. Světlo letí 8 min 23 s (dřív 8 min 22 s).
- **Nízké Slunce oblohu nahrazuje, nepřičítá se k ní** (`COMP_FS`, do 20° výšky): zlatý kotouč na zlaté obloze splynul. U obzoru
  oranžový, výš zlatý, bez zčervenání vzduchem (Měsíc, Mars) skoro bílý.
- **Stínohra podle skutečných předmětů:** Věstonická venuše podle fotografie originálu (dřív podle popisu: vypadala jako sněhulák
  se zlýma očima), soška a ruce ve stejném měřítku. Stavitelé pyramid jsou prořezaní světle, na tmavé pyramidě nebyli vidět.
- **P02 přestavěný na detektivku** (`docs/pribehy/P02_kostra.md`): posluchač fotí Slunce o půlnoci skrz Zemi, snímek skládá z neutrin
  a vyjde mu necelá polovina. Skutečná historie má napětí, které si nemusíme vymýšlet (Fowler 1972, Sudbury 2002).
- **Odhad délky řeči** se počítá z měření 487 nahrávek (77,5 ms na znak + 351 ms na větu − 287 ms), dřív 14 znaků/s.

## 3.2 (23. 12. 2026, větev `iterace-34`) – iterace kvality
Zadání Ondřeje: „podívej na chyby a amaterismy … opravu cca 150 drobných detailů … myšlenky máš dobré, nejsou ale dotažené“; ve 2:15
k rukám a mamutovi: „nevynalézej kolo“, pro každý dílčí úkol nejdřív správná předloha a nástroj. Seznam změn `docs/KVALITA_3_2.md`.

- **Obrazy příběhů = vykreslená deska a živá vrstva nad ní.** Tvary, světlo a hloubku dává obraz z Blenderu (Cycles) nebo skutečná
  fotografie, pohyb, popisky a čísla kreslí plátno stejnou kamerou (matice v `src/data/ilustrace.json`). Všechno kreslené kódem
  vypadalo jako schéma, všechno předtočené by nešlo ovládat ani překládat. Na telefonu má scéna vlastní desku na výšku (`_v`).
- **Skutečná předloha má přednost před vlastním modelem:** krajiny za oknem jsou panoramata Poly Haven (CC0), ruce skeny skutečných rukou
  (CC BY 4.0), mamut podle naskenované kostry (Smithsonian, CC0), siluety PhyloPic (jen CC0 a volná díla), Praha z OpenStreetMap,
  zrna Slunce z filmu dalekohledu DKIST. Vlastní modely zůstaly tam, kde předloha není (buňky, přístroje, řez Zemí).
  První ruce z vlastních póz byly podle Ondřeje „zkroucené a zmrzačené“ – pózu ruky nenastavovat od oka.
- **Co je a co není skutečnost, říká štítek v rohu** („ilustrace“, „skutečná krajina“, „skutečný snímek“) a 📚 v příběhu. Jediný seznam
  `src/data/obrazy.js`, z něj se tvoří `zdroje/ILUSTRACE.md` a zkouška hlídá, že žádný obraz nechybí.
- **Titulky stojí v dolním pruhu kina,** ne v obraze: obrazy mají teď kresbu až dolů. Ovládání se ukáže nad nimi jen při pohybu myši.
- **Ikony jsou vlastní písmo** na stejných znacích, jaké v textech byly dřív (emoji): texty ani data se neměnily, vypadá to stejně ve Windows,
  v telefonu i v obrázku Screenshoteru. Dvoutónový tvar v barvě textu, předloha Phosphor (MIT).
- **Průvodce vede plakátem, ne seznamem:** příběh je věc, kvůli které sem člověk jde; výpravy jsou pod nimi. Plakát se vyrábí
  z vlastní scény dílu nebo jako obraz navíc (`tools/pribehy/plakaty.mjs`), hrdina je v horní polovině a závoj jen pod textem.
- **P16 končí nad skutečnou Sluneční soustavou.** Poslední kapitola předtím stála devět replik na tmavém obraze. Dva poměry
  (1 : 6 500 a 1 : 63 000) se kreslí přes ni a při „Kde tedy je?“ se dráhy rozplynou v elektronový oblak. Text beze změny.
- **Oblačnost Země je hotová mapa (CC BY 4.0),** ne šum: mrak má stín posunutý od Slunce a osvětlenou stranu. Výška mraků je pro oko
  zhruba dvojnásobná. Zdroj Solar System Scope jsme dřív zamítli pro **povrchy** (vymyšlený terén); pro mraky to neplatí.
- **Růžový nádech Blue Marble** (hory, pouště) se srovnává výpočtem v shaderu, stejným pro mapu i dlaždice; malá mapa se dělá
  z velké, aby telefon viděl totéž a barvy se při přiblížení neměnily.
- **Obrazovka na výšku:** výška příletu se počítá i ze šířky (celý kotouč, Saturn s prstenci). Na šířku beze změny.
- **Popisky mají pořadí:** jména těles → šipky u okraje → útvary → prstence; každá další vrstva se vyhne předchozím a oknům. Kde není
  místo, zůstane jen kroužek. Přes jasný kotouč stojí popisek šipky na tmavém štítku.
- **Světlo oblohy na zemi** má stejné zesílení jako zobrazená obloha (2,4) a přepočítá se i při změně výšky. Kontrola proti tabulkám
  jasného dne (CIBSE) v `docs/KRAJINA.md`, hlídá `t_krajina`.
- **Složky:** 64 souborů v `src/render` bylo na hledání moc; scény a přístroje příběhů mají podsložky `pribehy`. Přesun s přepočtem importů
  skriptem, bez změny chování.
- **Zkoušky ve zmrazené kopii** (`git worktree` do `/tmp`): dlouhý řetěz běží na uložené verzi, zatímco se v repu pracuje dál.
- **Města: jedna síť ulic pro zem i domy, pozorovatel na náměstí.** Volný kruh 45 m byl dřív kolem místa přistání, ale kamera po
  klouzavém příletu dosedá 60–1 500 m jinde – chodec mohl začít v domě. Teď se síť posune tak, aby místo dosednutí bylo středem
  prázdného bloku. Nad zástavbou je klouzání kratší (420 m), vede 44 m nad zemí a zbytek sestupu trvá 1,9× déle – vlastní výklad
  Ondřejova „snést se a chvilku klouzat“.
- **Vyhlídka nad střechami.** Náměstí s domy kolem dokola zakryje oblohu do 15–30°, takže by zmizel západ ve výpravě i „Najít na obloze:
  Měsíc“. Oči se proto u sledovaného tělesa samy zvednou, jako z věže. Zavrženo: město za zády (zmizí to, na co se jde dívat)
  a další tlačítko (střídmost).
- **Fasády jako dlaždice „okno × patro“ z Blenderu**, ne modely domů: 16 dlaždic a tři hotové povrchy (0,64 MB) dají tisíce různých
  domů, zdálky se samy zmenší (mipmapy) a večer jim jde rozsvítit okna. Zavrženo: kreslené ve shaderu (černé čtverce), modely domů
  z volných sbírek (stovky MB a americký vzhled).
- **Rozmístění domů je ilustrace, ne mapa.** Skutečné půdorysy z OpenStreetMap by znamenaly data pro každé místo na Zemi; hustotu dávají
  noční světla NASA. Evropa, suché kraje a zbytek světa se liší jen stylem.
- **Půda bez vzduchu: jen normála, ne geometrie.** Drobné kráterky a hrudky (dlaždice sklonů ve dvou měřítkách) daly Měsíci vzhled
  snímků z Apolla za dvě čtení textury. Zavrženo: jemnější síť (o řád víc trojúhelníků na T460) a fotka půdy (stíny v ní míří jinam
  než Slunce v aplikaci).
- **Barvy Marsu podle měřeného poměru barev na snímku, ne od oka** (`docs/KRAJINA.md`, oddíl 14). Ladění po paměti dalo duhové kruhy.
- **Duny z buněčného automatu (Werner 1995, zrychlení větru podle Momijiho a kol. 2000)** místo sinusů a šumu: hřebeny se samy vlní,
  spojují a končí jako na leteckých snímcích. Jedna dlaždice 2,56 km ve dvou měřítkách. Kde písek je, určuje barva mapy v horké poušti
  a seznam známých písečných moří; středy a rozsahy v seznamu jsou zaokrouhlené z paměti (neověřeno).
- **Stín terénu**: do vrcholů se ukládá úhlová vůle paprsku a na světlo ji převádí až shader – hranice stínu je hladká i na řídké mřížce.
- **Oblačná moře obrů: panoramata spočítaná předem, ne objemové mraky za běhu ani lepší šum.** Mřížka se šumem vypadala jako sádrové duny
  a šlo by ji vylepšovat donekonečna. Objemové mraky ve shaderu by Lenovo T460 neutáhlo. Pozorovatel se nad oblaky nehýbe, takže stačí
  obraz kolem něj; pět výšek Slunce, výhled na oblohu a dálka zvlášť dají skutečné světlo v kteroukoli denní dobu za cenu pár čtení textury.
  Zavrženo: hotová fotografie pozemských mraků (jedno světlo, pozemské tvary). Cena: asi 3 MB na planetu a 10–25 minut výpočtu.
- **Druhé panoráma z 8 km** jen kvůli sestupu: z jednoho by se oblaka při přistání natáhla do paprsků ze středu obrazu.
- **Moře se vůči pozorovateli posouvá 12 m/s, ne skutečnou rychlostí větru.** Kdo se vznáší ve vzduchu, letí s ním; stovky metrů za
  sekundu uvádí text.
- **Prstence na obloze Saturnu kreslí skládání oblohy, ne model prstenců ze scény**: potřebují jas vůči denní obloze, oslabení vzduchem
  a jemnou kresbu zblízka, a těleso pod nohama se nekreslí.
- **Parametr `vr` v atmosféře obrů** (část rozptýleného světla se vrací do paprsku) místo skutečného mnohonásobného rozptylu: dvě
  násobení navíc, a zmizel zelený obzor Uranu a Neptunu. Země a Mars beze změny.
- **První pohled po přistání na obrech míří 24° vpravo od Slunce:** Slunce vlevo, hlavní bouře vpravo. Moje volba, bez Ondřejova zadání.
- **Soumrak na Zemi z tabulky vícenásobného rozptylu** (Hillaire 2020, 12 kB), ne doladění barev od oka: jednonásobný rozptyl nemá čím
  osvítit stín Země, takže žádné ladění koeficientů modrou hodinu nedá. Tři kanály jsou proložené spektrálním výpočtem s 35 vlnovými
  délkami; odchylka 4 % místo 19 % a hlídá ji `test:fakta`. Zavrženo: celý Brunetonův model (4D tabulky, desítky MB) a hotová
  fotografie oblohy (jedno světlo). Ostatní tělesa mají dál přibližnou opravu, pro Uran a Neptun s pomalejším úbytkem rozptýleného světla.
- **Světla města řídí výška Slunce, ne noční vidění oka.** Lidé rozsvěcují podle šera: okna od −1°, lampy kolem −3° (průběh je odhad).
- **Karty úkazů se počítají dnešním modelem a zkouška hlídá, že text a model souhlasí.** Ručně psaná poznámka „model je o 100 km jinde“
  přežila zpřesnění Měsíce o měsíc a byla lež.
- **Města dál podle repa Barrandov** (Ondřej 24. 12. 00:12: „Klidně si z toho vytáhni nějaké struktury“): repo je jeho, licence MIT; vedlejší
  sešna na něm pracuje, odsud se do něj nepíše. Převzato: pokoj za sklem počítaný paprskem, stopy počasí, modely a barvy aut, lavička a koš.
  Nepřevzato: domy z tabulek, auta v pohybu a lidé (jiný formát materiálů a desítky MB); lidé zůstávají jako možný další krok.
- **Strom u chodce je síť, ne větší atlas.** Atlas s buňkou 512 bodů by stál přes 40 MB paměti grafiky a zblízka by strom dál byl plochý. Síť
  téhož stromu má 420 kB a hloubku. Vyměňuje se jen do 30 m, takže T460 kreslí nejvýš 18 stromů od druhu.
- **Stíny stromů z obrázků, ne ze sítí:** stíní všechny stromy v dosahu mapy stínů a stojí jen dva trojúhelníky na strom.
- **Roční období stromů podle měření, ne odhadu** (fenologické zahrady 1961–1998). Od té doby se jaro posunulo asi o týden dopředu; nezohledněno.
- **P17 = A2 „Elektron není kulička“:** kostra schválená 24. 12. 00:15, scénář 24. 12. 01:17 („Schvaluji P17“). Namluvení schválené není, díl jde pustit s tichými titulky. V textu je mlhovina „asi třináct set světelných let“ (Gaia 390 pc
  = 1 272), ne 1 350 z kostry, a „žádnou dráhu nikdo nenaměřil a rovnice žádnou nezná“ místo „žádná není“ (existují výklady s drahami).
- **P17, oprava schválené věty (řečeno Ondřejovi při předání):** „A cestou by elektron vyslal celou duhu“ → „A světlo by přitom plynule měnilo barvu.
  Spektroskop by ukázal souvislý pruh, ne čtyři čáry.“ Pád z Bohrova poloměru začíná na 46 nm a dál se zkracuje, duha by v něm nebyla.
- **P17, dvě štěrbiny:** vlny i dopady počítá jedna funkce (`vlna` v `elektron_sterbiny.js`), proto pruhy na stínítku navazují na jasné paprsky vln.
  Za cenu, že štěrbiny nejsou v měřítku. Mezi deskou a stínítkem se nekreslí nic: tam pokus nic neměří.
- **P17, struna a atom:** vlna v atomu je u(r) = r·R(r) kulových stavů 1s, 2s, 3s: na jednom konci pevná v jádře, tolik oblouků, kolikátá je hladina.
  Nekreslí se vlna obtočená po kružnici kolem jádra (stará kvantová teorie, vrací představu dráhy).
- **Slunce ve filtrech = skutečné snímky, ne šum:** H-alfa ze sítě GONG, 304 Å ze sondy SDO, jedna otočka 3.–30. 8. 2024 (maximum cyklu, hodně
  protuberancí). Aplikace proto ukazuje povrch z roku 2024 při každém datu; říká to text u filtru. Jádra skvrn jsou z mapy H-alfa odebraná, protože
  skvrny má aplikace vlastní podle dne a musí být ve všech filtrech na stejném místě.
- **Protuberance je skutečný snímek (noao-5007), ne shader;** měřítko Země z kružnice proložené okrajem Slunce. Filtr H-alfa v celé aplikaci
  je podle stejných snímků červený, protože 656 nm je červená.
- **Duha Slunce jsou data, ne kresba:** atlas z Kitt Peaku (Wallace a kol. 2011) nařezaný na 44 řádků po 7 nm.
- **Slza v P14 láme zbytek hvězdy (24. 12.):** plakát i konec kapitoly „hvězda“ ukazovaly slzu se zimní krajinou v poloprůhledném šedém tvaru.
  Nový obraz `p14_slza_casa` je táž kapka (stejný obrys i kamera) před snímkem Cassiopeia A: obraz vzhůru nohama je skutečný lom, ne montáž.
- **Plakáty stojí vždy v plné řadě:** v Průvodci se počet sloupců volí podle počtu příběhů (5 → 4 sloupce, 6 → 3), na úvodu jsou všechny vedle sebe
  (`--n`). Okno počítače užší než 1 000 bodů a vysoké aspoň 620 (půl obrazovky) má třídu `uz` a úvod jako tablet, bez zmenšení.
- **Vzdálenosti kulových hvězdokup podle katalogu z družice Gaia** (Baumgardt a Vasiliev 2021), kde se od údaje ESO nebo ESA lišily o víc než pár procent;
  starší údaj zůstává na kartě uvedený.
- **Pohyb ve scénách příběhů řídí čas, ne podíl na snímek (24. 12.).** Doháněcí pohyb `x += (cíl − x) · 0,045` je na počítači plynulý, ale při 3 snímcích
  za sekundu desetkrát pomalejší: přiblížení k mlhovině (P17) nedoběhlo a posluchač se díval do prázdného kruhu. Všude je `dobeh()`
  (podíl podle uplynulého času) a směr kamery se počítá z přiblížení, takže cíl nikdy neopustí záběr. Hlídá `test:pribehy`. Neověřeno, že to
  Ondřej na T460 viděl; na pomalém stroji by to viděl jistě.
- **Titulky s ukázaným ovládáním stojí těsně nad ním** (54 bodů od kraje, telefon 60), ne přes ně ani o řádek výš přes kresbu. Kdo pohne myší, vidí obojí.
- **Odlesk Slunce na moři podle měření sklonů vlnek** (Cox a Munk 1954): vítr je proužkovaný šum, klidná voda uprostřed září a na okraji
  tmavne. Dřív hladká šedá skvrna. Zavrženo: skutečné pole větru (data pro každé datum) a síť vln (z oběžné dráhy není vidět).
- **Lišta dole se vejde vždy** (`vejit()` v `mobile.js`): když se tlačítka nevejdou, celá lišta se zmenší nejvýš na 0,7. Zavrženo: druhý řádek
  (bere výšku) a schovávání tlačítek (Ondřej ztracené prvky hlídá).
- **Stroj času je časová osa** seřazená podle data s čárou „dnes“, ne seznam podle témat: otázka u něj zní „kdy“.
- **Objemy těles se zploštěním** (`objem()` v `sim.js`): z rovníkového poloměru vyšlo do Saturnu 844 Zemí místo 764. Velká čísla se píší
  slovy („1,3 milionu“), zaokrouhlení na dvě až tři platné číslice.
- **Velká srážka je simulace, ne animace (24. 12. odpoledne).** Metoda SPH v C (`tools/ilustrace/srazka/sph.c`): 25 214 částic, vlastní gravitace,
  Tillotsonova stavová rovnice, 0,89 + 0,13 hmotnosti Země, dopad 45° rychlostí 9,6 km/s podle Canupové a Asphauga 2001. Vyšlo rameno trosek i druhý
  dopad jako v literatuře. Stavové rovnice i počet částic jsou na obraz, ne na vědu; v aplikaci je štítek „ilustrace“ a „pohyb počítala simulace
  z 25 tisíc částic“. Obraz počítá řez hustotou podél pohledu (`obraz.c`), povrch si nese kresbu obrázků obou těles, proto první snímek plynule
  navazuje. Pás 45 snímků (3,1 MB) místo videa: hraje i z disku (`file://`) a jde zastavit. Zavrženo: video (kodeky v Safari a v souboru na
  flashku), částice kreslené za chodu (slabý notebook).
- **Pohled zevnitř Slunce prochází 3D prouděním** (`konvekce3d.c`, Ra = 1e7, 256 × 256 × 64, 0,7 MB). Pohyb dodá posun vzorku po proudu ve dvou
  fázích, takže stačí jediný okamžik výpočtu. Válcové závěsy s 2D daty (3.1) byly zblízka „žížaly“; řez Sluncem dál používá 2D smyčku.
- **P01, let ke Slunci se dívá dopředu.** Pohled zpátky na Zemi byl věrný větě „pozpátku“, ale dvě věty ukazoval prázdnou oblohu. Kamera letí
  až 0,2 vzdálenosti nad spojnicí, aby dráhy byly vidět jako elipsy; dráhy ostatních planet se po dobu letu nekreslí.
- **Děj na slovo:** scéna zná délku právě čtené věty (`core/hlas_ted.js`) a klíčové okamžiky jsou podíly změřené z nahrávky (Whisper s časy slov).
  Granát v P16 tak dopadne na slovo „papír“ a posluchače zasáhne na „zasáhl vás“.
- **Neutronová hvězda se kreslí za chodu** (dipól, svazky, ohyb světla u skvrn podle Beloborodova 2002), ne ze snímků: na každém displeji je ostrá
  a otáčí se plynule.

## 3.3 (24. 12. 2026, větev `iterace-35`) – dvanáct grafických principů
- **Zadání (Ondřej 24. 12. 20:10):** Procedural Noise, Normal Mapping, Roughness Map, Ambient Occlusion, Soft Shadows, Subsurface Scattering, Planar
  Reflection, Water Caustics, Fresnel Rim Light, Volumetric Fog, Emissive Bloom, ACES Tone Mapping – na planetách a při chůzi terénem.
- **Krajina se kreslí s plným rozsahem jasu a tónová křivka je až poslední krok.** Bloom, zastínění, mlha a ACES potřebují lineární jas; dřív křivku
  uplatňovala každá látka zvlášť. Zavrženo: `EffectComposer` z three (víc průchodů v plném rozlišení, cizí tónování).
- **Reliéf a drsnost ze skenů, ne ze šumu** (Poly Haven, ambientCG, CC0): barvu dál dává mapa tělesa, sken přidá jen světlost, sklon a drsnost. Jedna
  sada deseti vrstev pro všechna tělesa. Zavrženo: vlastní procedurální kámen a zvláštní textury pro každé těleso.
- **Prach se neleskne.** Mars s odrazivostí 0,03 vypadal mokrý; půda Marsu a Měsíce proto nemá lesk žádný, jen kameny.
- **Stíny počítají s velikostí Slunce** (úhlový poloměr z polohy), ne s pevným rozmazáním. Hardwarové porovnání mapy stínů zůstalo (vyhlazuje samo);
  vzdálenost překážky se odhaduje porovnáními posunutými ke Slunci. Zavrženo: `BasicShadowMap` s ručním prolnutím (čtyřikrát víc čtení).
- **ACES zapnutý, ale se dvěma úpravami** (65 % zachovaného odstínu, mírnější pata) a vypínačem. Která křivka zůstane výchozí, rozhodne Ondřej podle
  srovnávacích snímků.
- **Mlha je jen na Zemi, ráno, ve vlhkém podnebí** a je to ilustrace počasí, ne data.
- **Každý princip má vypínač** (`S.efekty`, tajné menu): na T460 půjde změřit, co kolik stojí. V sandboxu není grafika, cena je jen poměrná.
- **Měkké stíny stojí nejvíc, proto dvě úrovně.** Změřeno 24. 12. (Mars, ranní les): všech deset principů +27 až +35 % doby snímku proti 3.2, z toho
  stíny asi čtvrtina snímku, ostatní pod rozptylem měření. V běžné kvalitě stíny čtou mapu napůl a bez jemné mapy (zbylo asi 4 %). Zavrženo:
  proměnná mez smyčky ve shaderu – nešetřila nic, pomohla až větev s pevnými smyčkami.

### 25. 12. 2026 – voda, břeh, Titan a Io
- **Břeh ze skutečných dat** (Natural Earth 1:10m, volné dílo): mapa vzdálenosti od břehu, 32 m na krok, 2,2 MB. Barva mapy (bod 10 km) vydávala zasněžené
  Norsko za moře. Drobný tvar (zátoka, mysy, násep, skály) je náhodný a říká to i popis místa; vzdálenost a směr k vodě skutečné jsou.
- **Přistání u vody:** do 25 km od břehu na pláž, do 2,5 km z pevniny také (mimo město), dál na moři skalisko, na ledu led. Přílet z vnitrozemí nad stromy, čelem k vodě,
  stranou podle Slunce. Cabo da Roca stojí na hraně útesu (`data/mista.js`, páté číslo).
- **Kaustiky** vykreslením posunuté sítě trojúhelníků (jas = poměr ploch), ne vzorcem v jednom bodě: vzorec z Barrandova dával skvrny a od 3 m dvojnásobek světla.
- **Lom na hladině ve vrcholech** (Snell, 4 kroky Newtonem): dno je vidět výš, než je. Bez něj pohled přes hranu mělčiny minul dno a prosvítala obloha.
  Trojúhelník, který vystupuje z vody, potřebuje opravu hloubky na bod (`VODA_HLOUBKA`), jinak dno prosvítá přes hladinu.
- **Vlny menší než bod = drsnost** (druhé mocniny sklonů ve zmenšeninách) a střední sklon viditelných plošek: moře je u obzoru tmavší než nebe, obzor je ostrý.
- **Zrcadlo krajiny** jen v kvalitě 2 a jen když je hladina v záběru do 160 m pod okem; poloviční rozlišení, bez trávy, bez reliéfu skenů. Listí tam má průhlednost jen
  ano/ne, jinak stromy v odrazu svítily.
- **Titan a Io:** středy a délky moří z IAU, tvar náhradní elipsa. Metan skoro bez vln, takže odráží břeh celý. Láva: žhavý pás jen u okraje (Mura a kol. 2024).
  Svítící body mají výjimku z nočního odbarvení (`gLav`), jinak byla láva v noci růžová.

### 25. 12. 2026 odpoledne – reliéf bez schodů a paprsků, Merkur
- **Dno pod obzorem:** hladina počítá dech moře (`priboj`) jen ve vrcholech sítě, dno v každém bodě. Za 60 až 200 m proto dech slábne na nulu a rezerva hloubky
  roste s dálkou; jinak dno prosvítalo jako tmavé čárky (hlídá `t_voda`).
- **Krátery:** val se v dosahu 2,6 poloměru neusekne, ale dojde přesně na nulu. U kráteru o průměru kilometr tam zůstával schod až 1,9 m a mřížka z něj
  udělala zubatou černou čáru přes celou krajinu (Měsíc, Merkur, všechna zkráterovaná tělesa; vada stará od 2.2).
- **Hřbety se zaoblují** (`ridged`: √(š² + 0,05²) místo |š|): místo přistání je uzel mřížky šumu, všechny oktávy tam mají nulu a jejich ostré hrany se
  sbíhaly u nohou jako paprsky (Pluto, Triton, Ganymed).
- **Vlny a krátery jen v dosahu mřížky** (`fbmK`, nejmenší kráter 1,6 rozteče prstenců): kratší vlny mřížka v dálce chytila jen v úhlu, ne do hloubky,
  a svahy byly rýhované. Mřížka má 336 výsečí a 216 prstenců (dřív 384 × 170, o 11 % vrcholů víc).
- **Merkur z povrchu podle geometrického albeda 0,142** (NASA NSSDCA), ne podle katalogu (0,06, blízko Bondovu 0,068): ostatní tělesa mají v katalogu
  geometrické a zem Merkuru vycházela 4,5× tmavší než měsíční. Údaj na kartě zůstal, sjednocení je v `TODO.md`.
- **Oko se jasnému svahu přizpůsobuje podle času,** ne podle počtu snímků.
- **Měření principů:** snímky se kreslí po jednom na povel (`principy.mjs`), jinak rozdíl dvou stejných obrazů dělaly poryvy větru, doběh sestupu
  a kreslení každého čtvrtého snímku v klidu. Na konci se základní obraz změří znovu; když se liší, řádek neplatí.

### 25. 12. 2026 večer – hory a krátery z oběžné dráhy, paměť
- **Skutečné výšky, ne odhad z jasu mapy:** Měsíc LOLA, Mars MOLA, Merkur MESSENGER, Země ETOPO 2022, Ceres a Vesta Dawn (`zdroje/MAPY.md`). Bez převýšení.
  Venuše ne: pod mraky je světlo rozptýlené a stíny by byly nepravda. Ostatní měsíce nemají volný celoplošný výškový model.
- **Stíny ze stejné mapy sklonů** (`relief.js`): součet sklonů po cestě ke Slunci dá převýšení, delší krok čte zmenšenou úroveň textury. Nepotřebuje mapu výšek
  (ušetří 44 MB v grafice na těleso). Zamítnuté: mapa obzoru v osmi směrech (8 textur), krok po výškách v 8 bitech (schody 78 m).
- **Sklon je rozdíl sousedních bodů a patří mezi ně.** Rozdíl přes dva body (Měsíc do 3.2) zahladil nejjemnější tvary: na Marsu při Slunci 1° nad obzorem
  chyběla třetina stínů. Teď shoda s přesným obzorem 95 % míst (`tools/maps/over_stiny.py`).
- **Rovnoměrný zápis místo odmocniny:** odmocnina dává jemnější krok v rovinách, ale zmenšené úrovně pak nejsou průměr sklonů a soubor je pětkrát větší.
- **Poloha se ověřuje korelací s barevnou mapou** (`sedi_relief.py`): Merkur a Ceres měly zdroj otočený o 180°, Vesta o 150°.
- **Doplňkové mapy jen tělesu v ohnisku** a mapy celkem v rozpočtu třídy zařízení (`S.rozpocet`, `uvolni()`): nejdřív se pouští reliéf, mraky a světla těles, na
  která se nikdo nedívá, pak celé mapy. Rozbalený obrázek se pustí hned po nahrání do grafiky (`doGrafiky()`); po ztrátě grafiky se mapy stáhnou znovu.
### 25. 12. 2026 pozdě večer – zrcadlo, oslnění, města a svahy u břehu
- **Vlna ukazuje oku jen plošky, které k němu míří** (`videt()` ve `voda.js`): odvrácené plošky kreslily v odrazu útesu ostré tmavé čárky. Vzdálenost
  předmětu v zrcadle se čte z hloubky zrcadla, ne z pevných 30 m, a odraz se bere z pěti vzorků. Na zkušebním snímku 330 → 54 bodů (`t_voda`, mez 110).
- **Oslnění se měří na hotovém obraze krajiny** (krytí ve 24 bodech kolem kotouče), ne z výšek terénu: terén nezná stromy a domy, a Slunce proto
  oranžově svítilo skrz hustou korunu.
- **Ulice města jsou srovnané až k vodě**, i u členitého břehu (nábřeží 1,9 m, dál sklon 1,5 %), a rozpukané bloky skal končí za hranou stěny. Tvar břehu se
  dřív počítal až po srovnání města, takže dlažba v Honolulu, Riu a San Francisku měla až 86°. `test:relief` teď měří nejprudší ulici (do 14°).
- **Kopec za pláží nejvýš asi 30°, u vesnice 15°** (`strmost` v `teren.js`): délka náběhu se řídí výškou kopce. Zamítnutá pevná délka podle členitosti
  břehu: na Lofotách stály domy ve stěně přes 40°.
- **Albedo planet je geometrické podle NASA** (26. 12.): katalog míchal Bondovo a geometrické ze starších tabulek (Merkur 0,06, Uran 0,66). Z geometrického
  se počítá jas půdy i jas planet na obloze a Superkarta to píše. Hlídá `test:relief`.
- **Suchá půda je teplá** (26. 12.): modrá nejvýš 0,62 červené, jinak Atacama z družicové mapy vychází růžovofialová; červené pouště beze změny.
- **Mauna Kea zůstává loukou** (známá nepřesnost): krajina Země nezná nadmořskou výšku. Pokus změnit jen podnebí dal hladký zelený svah.
- **Křoviny za pláží a na mysech** (`kroviny()` ve `stromy.js`) jako další obrázky z atlasu stromů, v chomáčích; u Středozemního moře hustší.
  Zamítnuté barevné skvrny v půdě: při chůzi by se s přestavbou sítě ztrácely.

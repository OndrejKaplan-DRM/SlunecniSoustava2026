# TODO – co se právě dělá

Aktualizuje se na konci každého kroku a před koncem sešny. Starší historie verzí: `docs/ZMENY.md`. Důvody rozhodnutí: `DECISIONS.md`.

## Cesta k vydání do škol a školek (Ondřej, 29. 11. 2026)
Cíl: zdarma učební pomůcka pro školy a školky. Podle Ondřeje jsme „tak v polovině práce“. Před vydáním:
- [ ] kriticky projít nápady a rozhraní (co zůstane, co je navíc), optimalizovat okna a panely (velikost, překryvy, telefon, televize);
- [ ] doplnit chybějící informace a zkontrolovat stávající (texty karet, zajímavostí, úkazů; každé číslo ze zdroje);
- [ ] opravit odborné chyby a nechat aplikaci posoudit několika astronomům (seznam otázek pro posudek připravit);
- [ ] zvuk a výkon ověřit na skutečných zařízeních (Lenovo T460, telefon, tablet, televize);
- [ ] položku ☰ „📷 Zapnout Screenshoter“ schovat (jen `?nahravani` / tajné menu) – je pro testování, ne pro děti.

## Iterace 31 → verze 2.6 (větev `iterace-31` z `iterace-30`, rozpracováno 6. 12. 2026)
Zadání Ondřeje (6. 12. 02:24, odpovědi na otázky z 29. 11.).
- [x] Přistání 3 s místo 5,5 s (`T_DOWN`); `t_24` 12/12, `t_23` 16/16. Vzlet zatím 4,8 s (otázka).
- [ ] Slunce a Měsíc na povrchu zvětšené „jako okno“: K = tan(fov/2) / tan(9°) (obrazovka 14″ z ~55 cm zabírá svisle ~18°) →
      při poli 68° ×4,3, při přiblížení na 18° a méně ×1; všechna tělesa stejně (poměry zůstanou, „Slunce odsud“ platí),
      velká tělesa stlačit f(D) = max(D, 10°·tanh(K·D/10°)); během přistání K plynule 1 → K po křivce přistání, vzlet zpět;
      u zatmění (vzdálenost Slunce–Měsíc < ~5°) plynule na ×1; v panelu z povrchu údaj „kotouče ×4,3“ (klik = skutečná velikost).
      Čeká na Ondřejovo číslo (×4,3 nebo víc).
- [ ] Jezera a moře Titanu (kapalný metan a etan, hladina skoro bez vln) – maska jezer z pramene (Cassini), místo přistání u
      Ligeia Mare; voda z Planetky s barvou a drsností pro Titan. Ověřit plochy a souřadnice z pramenů (z paměti: Kraken Mare
      ~400 000 km², Ligeia Mare ~126 000 km²). Lávová jezera Io jen na „ano“.
- [ ] Pak: Screenshoter 0.3.0 (sešna A) → první skutečná relace → úkoly `Z-MMDD-NNN` + revize faktů a textů pro školy.

## Iterace 30 → verze 2.5 (větev `iterace-30` z `iterace-29`, 5. 12. 2026)
Zadání Ondřeje (5. 12. 21:32): Screenshoter jako funkce S200 – poslední položka hlavní nabídky ☰, nesmí nic rušit; snímky do složky
v adresářové struktuře S200; poslat zip celé aplikace po podsložkách (ne jedno HTML) s návodem. Pak skutečná relace.

### Hotovo
- [x] Screenshoter 0.2.0 (větev `standardy` repa Screenshoter, `1763dd5`) v `src/vendor/` beze změn (`tools/build.py --kopie`).
- [x] ☰ → poslední položka „📷 Zapnout / Vypnout Screenshoter“ (`#b-scrsh`); `?nahravani`, `#nahravani` a tajné menu dál.
      Dokud není zapnutý, nemá posluchače ani tlačítko; po vypnutí vše odebrané.
- [x] Verze ve složce na disk `tools/build/build_slozka.mjs`: `index.html`, `app.js`, `data/` (mapy, hudba, zvuky obalené jako
      skripty, načítané podle potřeby), `sky/`, `AppScrnShts/`, `NAVOD.txt`. Z disku start 1,5 s proti 5,8 s u souboru na flashku
      (sandbox, Chromium). Zip 268 MB, 2 955 položek.
- [x] Zkoušky: `t_nahravani` 28/28 (5 cyklů zapnout → snímek → vypnout, posluchače 32 → 32, `#nahravani`), nová `t_slozka` 14/14
      (z rozbaleného zipu, skutečný Chrome pod xvfb i Chromium), regrese `tut` bez chyb, `t_24` 12/12, `t_scena` 287 bez chyb.

### Neuděláno / zbývá
- [ ] Výběr složky `AppScrnShts` v dialogu Chromu z `file://` na Windows – v sandboxu nejde vyzkoušet (dialog); záloha: paměť prohlížeče + zip.
- [ ] Skutečná relace Ondřeje s verzí ve složce → úkoly `Z-MMDD-NNN`.
- [x] 6. 12.: zkušební relace bez hlasovky (9 snímků, `2026-12-06_01-11_S200`) – posloužila k hodnocení nástroje, úkoly pro S200 z ní
      nejsou. Ondřejovy poznámky 1–7 k nástroji a měření (snímek se pořizuje až ve frontě, až 21,5 s po stisku; PNG → WebP −89 %;
      lišta sdílení karty zmenší okno) jsou v repu Screenshoter, větev `vzkaz-z-s200`, `vzkazy/2026-12-06_z_S200/VZKAZ.md`.
- [ ] Po Screenshoteru 0.3.0 (sešna A): kopie do `src/vendor/`, volby `slozka: 'Screenshots'`, `kotva: ['index.html']`, `poloha`
      (vpravo dole nad lištou těles), `skryt` (kino, chůze); verze ve složce `Screenshots/` místo `AppScrnShts/` a vložené `icons.webp`.
- [x] T460 = Windows 10 Pro 22H2 (build 19045), i5-6300U, 8 GB RAM – potvrzeno Ondřejem 6. 12. (dříve mylně Windows 11).
- Rozhodnutí 6. 12. k Screenshoteru 0.3.0: obraz vlastním vykreslením bez dialogů, jednou výběr složky aplikace → `Screenshots/`,
  série dvojím ťuknutím pravým Ctrl, ukládat WebP.

## Iterace 29 → verze 2.4b (větev `iterace-29` z `iterace-28`, 5. 12. 2026)
Zadání Ondřeje (5. 12. 16:17 a 16:50): technické intermezzo pro rychlejší opravy – komentované testování. Ondřej zkouší
aplikaci, mluví do hlasovek ve WhatsAppu a klávesou dělá snímky; snímky s metadaty a hlasovky pošle v zipu a AI je spáruje.
Nástroj samostatně a znovu použitelně: repo `OndrejKaplan-DRM/Screenshoter`. Paměť dál v repu, co nejmíň souborů.
Dohodnuto: pravý Ctrl (Mac pravý Option) se zvukem a drobnou hláškou vlevo dole, na telefonu a tabletu tlačítko 📷,
název `ScrnSht-RRRR-MM-DD_HH-MM-SSa_NNN_S200_w-p.png` + JSON, T460 Windows 10 Pro (build 19045, i5-6300U, 8 GB) + Chrome, telefony Android i iPhone/iPad,
plné PNG do repa ne (jen náhledy), „Install as app“ zatím ne (chce přihlášení ke Claude a internet).

### Hotovo
- [x] Screenshoter 0.1.0 (vlastní repo): snímek pravým Ctrl nebo 📷, pípnutí 1 800 → 2 600 Hz, hláška vlevo dole, přesný obraz
      karty (jedno „Sdílet“ za relaci) nebo obraz složený z obsahu stránky (WebGL, 2D vrstva, okna, text), terčík kurzoru,
      metadata v JSON i uvnitř PNG, složka `AppScrnShts/<relace>/` (Chrome) nebo paměť prohlížeče a zip (telefon, sdílení).
- [x] Zpracování relace `tools/zpracuj_relaci.py` (v repu Screenshoter): pípnutí v hlasovkách → posun hodin → každý snímek dostane
      čas v hlasovce, přepis s časy slov, `RELACE.md`, náhledy, mřížky. Zkouška nanečisto: 14/14 snímků, chyba 18–31 ms.
- [x] S200: `src/vendor/screenshoter.js` (kopie 0.1.0), `src/ui/nahravani.js` – zapíná `?nahravani` nebo tajné menu
      („📷 Nahrávání testu“); ke snímku stav (verze, rozhraní, rozložení, režim, ohnisko, výběr, čas modelu, otevřená okna,
      úkaz, povrch) a co je pod kurzorem (těleso, objekt na obloze, části kresby zatmění: pás úplného zatmění, osa, polostín
      25/50/75 %, stín Měsíce, místo úkazu, kužel a vějíř stínu, plný stín a polostín Země) – sonda `S.probe` v `ui/udalosti.js`.
- [x] Zkouška `t_nahravani` (16 kontrol): bez parametru nic, tajné menu, zatmění 2027 s kurzorem nad pásem úplnosti.

### Neuděláno / zbývá
- [ ] Skutečná relace Ondřeje na T460 (přesný obraz karty, složka, zvuk pípnutí do telefonu) – v sandboxu jen Chrome pod xvfb.
- [ ] Sonda „pod kurzorem“ zatím jen v kresbě úkazů; popisky těles, dráhy, pásy planetek a okénka karty úkazu (`.uk-sky`) ne.
- [ ] Skill `screenshoter` navrhnout po první skutečné relaci; skill `soustava-200` zkrátit na rozcestník do repa.

## Připomínky z testovacích relací
Formát: `Z-MMDD-NNN` (den relace, pořadí snímku) – co Ondřej říká, co je na snímku, stav. Podklady v `zpetna-vazba/RRRR-MM-DD/`
(`RELACE.md` a náhledy; plné PNG zůstávají v zipu u Ondřeje). Hotové se při další verzi přesunou do `docs/ZMENY.md`.
- (zatím žádná relace)

## Otevřené z dřívějších verzí (2.1–2.4; podrobnosti v `docs/ZMENY.md`, archiv TODO)
- [ ] `t_displej`: `tv_400: podrobná mapa mercury se nenačetla` – padá i v `main` (emulace televize 4×).
- [ ] Zvuk (start, brzdění, kroky, skok) v sandboxu neslyším – ověřit na zařízení; volání `A.play('step')` se tiše ignoruje.
- [ ] Výkon: 120 snímků/s na T460 a slabý telefon ověřit na zařízení (sandbox kreslí softwarově).
- [ ] Barevný přechod oblohy při sestupu jen v pohledu z povrchu; Země z výšky 5–20 km jednolitá (mapa ~10 km na bod).
- [ ] Voda: jen Země (jezera Titanu ne), bez odrazu břehů, příboje a pěny. Oslnění nastavené podle vzhledu (neověřeno).
- [ ] Chůze na telefonu a tabletu (jen rozhlížení tahem); stromy jen kolem místa přistání; „feel“ chůze doladit (`FEEL`).
- [ ] Směr větrů podle šířky a vítr na Titanu, vyvýšená oblaka Neptunu, bouře Saturnu – z paměti, neověřeno.
- [ ] Oblačné moře obrů vypadá jako sněhové kopce; stín věží obrů jen do 70 km.
- [ ] Krajina: řidší při nízké kvalitě; textury půdy z fotek sond; stíny terénu na terénu dál než 110 m; Země bez výškové mapy.
- [ ] Mars při západu: obloha dál od Slunce světlejší a žlutější než na PIA19400; obloha za soumraku nezná směr ke Slunci.
- [ ] Model: Ceres a Vesta (rotace proti Horizons ~0,02–0,06°/rok), planetky bez poruch od Jupiteru, nepravidelné měsíce
      a Hyperion bez slunečních poruch; silueta Phobosu na Slunci hnědá místo černé.
- [ ] Telefon a tablet: snímky panelu „Obloha odsud“ (`mobshot.mjs`), nápověda k panelu.

## Čeká na Ondřeje
- Zkouška 2.1–2.4b (soubor na flashku) na jeho zařízeních; souhlas se zveřejněním; sloučení do `main` jen s jeho „ano“.
- První testovací relace se Screenshoterem ve verzi 2.5 ve složce (`NAVOD.txt` ve složce aplikace).
- Plán finalizace (`claude/Soustava200_plan_finalizace_2026-11-20.md`, otázky 3–6).
- Artefakt 2.0 s podrobnými mapami by měl ~2 600 souborů (11 dávek) – návrh publikovat bez `maps/l2`.

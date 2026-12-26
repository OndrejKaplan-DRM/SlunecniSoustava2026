# TODO – co se právě dělá

Aktualizuje se na konci každého kroku a před koncem sešny. Starší historie verzí: `docs/ZMENY.md`. Důvody rozhodnutí: `DECISIONS.md`.

## STAV K PŘEDÁNÍ 25. 12. 2026, 21:40 (Ondřej 21:35: „do deseti minut budeme prerušeni“)
**Kde pokračovat: větev `iterace-35` = verze 3.3 zkušební.** Do `main` a na web nic. Ondřej má složku `Soustava200_v3_3b.zip`
(21:41, commit `40e8e62`, 408 624 523 B; `t_slozka` 9 kontrol v pořádku, zbytek přerušený limitem času). Ve starší z 14:41 stála města u moře na skalách.
Hotovo 25. 12. večer: hory a krátery z oběžné dráhy na Měsíci, Marsu, Merkuru, Zemi, Cereře a Vestě (`relief.js`, `tools/maps/relief.py`), rozpočet paměti
map, odraz ve vlnách bez tmavých čárek, oslnění zná koruny stromů, města u členitého břehu na rovině.
**Rozdělané (uložené, sestavené, vzhled NEOVĚŘENÝ):** křoviny za pláží (`kroviny` ve `stromy.js`), kopce za pláží nejvýš 30° a u vesnic 15° (`strmost` v `teren.js`).

| Zkouška (25. 12. 19:36–21:40) | Výsledek |
|---|---|
| `t_23` 17, `t_mesta` 35, `t_povrch` 203, `t_26` 12, `t_30b`, `t_oblaka`, `t_dosah`, `t_preload`, `tut` 10/10, `t_hi`, `t_l2` | bez chyb |
| `t_hory` 35, `t_24`, `t_trava`, `t_mesic_den`, `t_voda` 21, `test:relief` 10 | bez chyb |
| příběhy P01, P14, P15, P16, P17 na počítači; P02 na telefonu | bez chyb |
| `t_krajina` | spadla na časovém limitu snímku (třetí prohlížeč vedle), ne na kontrole; **pustit znovu samotnou** |
| `t_okna`, `t_displej` | běžely při přerušení, výsledek v `/home/claude/reg4/b`, `/home/claude/reg3/a` (když kontejner přežije) |

První kroky po navázání:
1. Podívat se na křoviny a kopce: Makarská 43,27 / 17,0 (azb ±60 prohlédnuté, vypadá dobře, levý svah je dál holý; zbývá 180), Lofoty 68,2 / 13,6 (vesnice azb 180), Algarve 37,08 / −8,4, Krabi 8,03 / 98,82,
   Oregon 43,4 / −124,3 (ladicí okno `okno.mjs`, příkaz `misto` s `lat`, `lon`, `adj: 1`). Když se nelíbí, vrátit na `40e8e62`.
2. Potom na výsledném stavu `test:relief`, `t_krajina`, `t_voda`, `t_24`, `t_trava`, `t_mesta`, `t_povrch`, `t_okna`; jeden příběh na telefonu.
3. Cena efektů bez jiné zátěže (`MERIT=1 efekty.mjs`: pláž, jezero, útes, Mars) → tabulka do `docs/KRAJINA.md` 18.
4. Nová složka a zip 3.3 (`build_slozka.mjs`, `t_slozka`) a mřížky pro Ondřeje: planety z oběžné dráhy dřív × teď, voda a les, města u moře.
5. Zapsat do `docs/KRAJINA.md` 18, `DECISIONS.md` a `CLAUDE.md`: oslnění přes krytí krajiny, zrcadlo se skutečnou vzdáleností, `strmost`, křoviny, `t_hory`, `relief.py`.
- Otevřené dotazy na Ondřeje (nic z toho práci nezastavuje): dojem z 3.3 na T460 (plynulost u vody, tón ACES); písmena ke kostře P12; „repo je“ pro Atelier;
  přemluvení dvou vět (P14 deuterium, P15) – nový klíč = kredity.

## Cesta k vydání do škol a školek (Ondřej, 29. 11. 2026)
Cíl: zdarma učební pomůcka pro školy a školky. Podle Ondřeje jsme „tak v polovině práce“. Před vydáním:
- [ ] kriticky projít nápady a rozhraní (co zůstane, co je navíc), optimalizovat okna a panely (velikost, překryvy, telefon, televize);
- [ ] doplnit chybějící informace a zkontrolovat stávající (texty karet, zajímavostí, úkazů; každé číslo ze zdroje);
- [ ] opravit odborné chyby a nechat aplikaci posoudit několika astronomům (otázky pro posudek: `docs/POSUDEK_OTAZKY.md`, 24. 12.; zbývá oslovit odborníky – Ondřej);
- [x] (26. 12.) albedo v katalogu je u planet, Měsíce a Pluta geometrické podle NASA (Merkur 0,06 → 0,142, Venuše 0,77 → 0,689, Uran 0,66 → 0,488, Neptun 0,62 → 0,442…), Superkarta to píše; hlídá `test:relief`;
- [ ] zvuk a výkon ověřit na skutečných zařízeních (Lenovo T460, telefon, tablet, televize);
- [ ] položku ☰ „📷 Zapnout Screenshoter“ schovat (jen `?nahravani` / tajné menu) – je pro testování, ne pro děti.

## Iterace 35 → verze 3.3 (větev `iterace-35` z `iterace-34`, od 24. 12. 2026 20:10) – **ROZDĚLANÁ, tady pokračovat**
Zadání (Ondřej 24. 12. 20:10): „na tech planetach a pri prochazeni terenem, chci aplikovat tyto principy“ – Procedural Noise, Normal Mapping, Roughness Map,
Ambient Occlusion, Soft Shadows, Subsurface Scattering, Planar Reflection, Water Caustics, Fresnel Rim Light, Volumetric Fog, Emissive Bloom, ACES Tone
Mapping. Tabulka stavu, průběh kreslení, pasti a návrh vody: `docs/KRAJINA.md` 18; rozhodnutí: `DECISIONS.md` „3.3“.
### Čeká na Ondřeje
- [ ] **Tón obrazu:** ACES, nebo dřívější křivka? Srovnání týchž snímků dostal 24. 12. večer. Do odpovědi je zapnutý ACES (`S.efekty.aces`, tajné menu → Obraz krajiny).
### Hotovo
- [x] Vlastní cíl krajiny s plným rozsahem jasu a závěr obrazu (`render/obraz.js`): zastínění koutů, mlha s paprsky, záře, ostrost, tónová křivka na jednom místě.
- [x] Látky ze skenů CC0 (`render/povrchy.js`, `dist/krajina/povrchy.webp` 1,8 MB): reliéf a drsnost kamenů, půdy Marsu, štěrku, sněhu a ledu; okraj podle Fresnela;
      světlo uvnitř ledu a sněhu.
- [x] Stíny podle velikosti Slunce na obloze, druhá jemná mapa stínů; oprava posunu 1,2 m, kvůli kterému nízké kameny stín neměly.
- [x] Vypínače principů v tajném menu; srovnávací nástroj `tools/test/efekty.mjs`.
- [x] Část regrese 24. 12. 21:50–22:13: `t_krajina` 56, `t_24` 12, `t_mesic_den`, `t_mesta` 35, `t_23` 17 kontrol, ukázka 14/14 kapitol, složka z disku 26/26,
      `test:pribehy` 8 669, `test:fakta` 201 těles – bez chyb; úsporná kvalita 0 prohlédnutá na Marsu a v Grónsku. Neběželo: `t_26`, `t_30b`, `t_trava`, `t_oblaka`,
      `t_povrch`, `t_okna`, `test:vernost`, příběhy a telefon.
### Zbývá (v tomhle pořadí)
- [x] **Voda: odraz krajiny a kaustiky** (25. 12.): skutečné pobřeží Natural Earth (`pobrezi.js`), pláž, mysy a útes (`breh.js`), hladina, vlny, kaustiky a zrcadlo
      (`voda.js`), přistání na břehu (`brehy.js`), brodění po pás, zamrzlá jezera, město za pláží. Popis: `docs/KRAJINA.md` 18. Zbývají zkoušky a regrese.
- [ ] **Výkon na T460**: v sandboxu jde měřit jen poměr (tabulka v `docs/KRAJINA.md` 18: +27 až +35 % proti 3.2, nejdražší stíny). Ondřej má od 24. 12. večer
      zkušební překryv 3.3 přes složku 3.2 (`Soustava200_v3_3_zkouska_krajiny.zip`, 4 soubory); čeká se na jeho dojem a čísla ze skutečného stroje.
- [ ] **Planety z oběžné dráhy:** reliéf Marsu z MOLA stejně jako má Měsíc (`tRel`, `tools/maps/moon_relief.py`), případně Merkur a Země.
- [x] Lávová jezera Io (`lava.js`: krusta a žhavý pás u okraje podle Juno) a moře Titanu (`jezera.js`, `data/jezera.js`); Kallisto má vlastní kůru (25. 12.).
- [ ] Projít okem dálku u vody: tenké tmavé čárky na hladině u mysů (odraz stínu v jednotlivých vlnkách) a mys na písčitém pobřeží, který z dálky působí jako duna.
- [ ] `krajina.js` má 2 700 řádků (dluh už před 3.3): další části vynášet do modulů, jako teď `brehy.js`, `lava.js`, `jezera.js`.
- [ ] Drobné vady viděné na snímcích 3.3: oranžový kotouč Slunce prosvítá přes korunu stromu (les 49,05° s. š., 13,55° v. d., Slunce 7°, i ve 3.2); stěny malých
      kráterů na Marsu mají kresbu protaženou svisle jako srst (Jezero, Slunce 14–22°, i ve 3.2).
- [ ] Nové zkoušky: stín malého kamene, žádné tmavé pruhy zastínění, výpis cílů po odletu z povrchu (paměť).
- [x] Složka a zip 3.3 (364 MiB), mřížky dřív × teď, tabulka a přehled dvanácti principů (25. 12. odpoledne).
- [ ] Celá regrese (co běželo a co ne: tabulka nahoře).

## Iterace 34 → verze 3.2 (větev `iterace-34` z `iterace-33`, 23. 12. 2026)
Zadání (Ondřej): 0:41 iterace kvality, asi 150 drobných oprav, „uhrančivé, odzbrojující“; 2:15 ruce a mamut podle skutečných předloh
a deník při události; 2:24 spolupráce s ChatGPT a Gemini přes společné repo. Přehled všech změn: `docs/KVALITA_3_2.md`.
### Čeká na Ondřeje
- [ ] **Vyzkoušet 3.2** (složka z 23. 12. + večerní aktualizace z 24. 12.): hlavně P17 a P16, potom P15, P14, P02, P01. Zvuk ani skutečné
      zařízení v sandboxu ověřit nejde: plynulost obrazů na T460, telefon a tablet, brnknutí na strunu.
- [x] **Kostra A2 „Elektron není kulička“** schválena 24. 12. 00:15 („Schvaluji kostru A2“), volby podle doporučení a, a, a, a.
- [x] **Scénář P17 (A2)** `docs/pribehy/P17_scenar.md` schválen 24. 12. 01:17 („Schvaluji P17“): 85 replik, 8:13, 5 080 znaků.
- [x] **Namluvení P17** (24. 12. 09:42 „Namluv“): 85 z 85 replik, 5 119 znaků, 2 257 kreditů, řeč 7:20.
- [ ] **Kostra P12 „Barva, kterou nemá nikdo“** (`docs/pribehy/P12_kostra.md`, 24. 12.): návrh dalšího dílu, na který odkazuje konec P17. Čeká na schválení
      a čtyři písmena (doporučuji a, a, a, a).
- [ ] **Repo Atelier** pro ChatGPT a Gemini: Ondřej ho založí podle `NAVOD_ONDREJ.md` (24. 12. 00:12 „Jasně, založím repo podle návodu“)
      a napíše „repo je“; pak ho naplním z `tools/archiv/atelier.zip`. Před tím projít úkoly 001–004: plakáty, slza i krajina už od té doby
      vznikly v Blenderu, a `vstupy/002/ruce_soska.jpg` nahradit rukama ze skenu. Úkoly 101–105 (čeština příběhů pro Gemini) platí, přidat P17.
- [ ] Sloučení do `main` a web jen s výslovným „ano“.
### Hotovo
- [x] Všech pět příběhů má vlastní velké obrazy (Blender, skutečná panoramata, skeny, snímky ESA/Webb a NASA); namluvený text beze změny.
- [x] Ruce ze skenů skutečných rukou, mamut podle naskenované kostry, lidé podle snímaného pohybu.
- [x] Průvodce, úvod, titulní a závěrečné karty s plakáty; titulky v dolním pruhu kina; otázky jedním modulem (`tip.js`).
- [x] Vlastní písmo ikon místo emoji; jeden křížek všude; okna a popisky se navzájem vyhýbají (`ui/okna.js`).
- [x] Texty karet 80 těles a ukázka ovládání v celých větách.
- [x] Země: skutečná oblačnost se stíny, barvy pevniny, okraj; telefon ukáže celé těleso i s prstenci.
- [x] Povrch: světlo oblohy po sestupu (stíny nebyly černé kvůli fyzice, ale kvůli mezipaměti), kamera nad terénem, okna vedle sebe.
- [x] P16 na telefonu: vložka zlata a další popisky; závěr dílu nad skutečnou Sluneční soustavou.
- [x] Příběhy v podsložkách `src/render/pribehy/` a `src/ui/pribehy/`.
- [x] Města a vesnice z povrchu (`budovy.js`, `fasady.js`), písečná moře (`duny.js`), přílet nad střechami; zkouška `t_mesta`.
- [x] Povrchy těles: drobný reliéf (`puda.js`), obloha Marsu podle snímku, Venuše, Io, sníh; vyhlídka nad střechami.
- [x] Pohled z oblaků obrů: panoramata z vlastního výpočtu, bouře s kovadlinou, řasy, prstence Saturnu, sestup; Ondřej 24. 12. 00:12:
      „To je úplně jiná liga. Jen tak dál“.
- [x] Soumrak na Zemi podle vícenásobného rozptylu (stín Země, Venušin pás, modrá hodina), světla měst v šeru, azurový Uran.
- [x] Karty úkazů přepočítané dnešním modelem a hlídané zkouškou.
- [x] Města podle Ondřejova modelu Barrandova (24. 12. 00:12 „Klidně si z toho vytáhni nějaké struktury“): pokoje za okny, stopy počasí, auta,
      stromořadí a palmy, náměstí s kašnou, stíny stromů, stromy u chodce jako sítě, období stromů podle fenologie (`docs/KRAJINA.md` 17).
- [x] **P17 Elektron není kulička** (24. 12.): všech 8 kapitol, 10 celoobrazových scén, tip se čtyřmi obrázky, zvuk struny, filtr H-alfa.
      Věta o „celé duze“ při pádu elektronu opravena (viz poznámky ve scénáři), přibyly obrazy: snímky elektronu, „nic“ mezi hladinami, mapa.
- [x] Slunce ve filtrech H-alfa a 304 Å ze skutečných snímků; moře pod Sluncem podle Coxe a Munka; Stroj času jako časová osa; lišta, nabídka
      a album v každém okně; správné objemy těles; slza s obrazem Cassiopeie A; archeon podle Imachi a kol. 2020.
- [x] **Regrese 24. 12. (03:00–07:04):** pět příběhů celých na počítači, P16 a P17 i na telefonu (390 × 844), `t_cekam`, `t_dosah`, `t_nitro`, `t_24`, `t_26`,
      `t_30b`, `t_displej`, `t_okna` (18 sestav × 2 rozhraní), `t_karty`, `t_obloha` (počítač i telefon), `t_ukazy`, `t_vypravy`, `t_preload`, ukázka 10/10, složka z disku (25 kontrol včetně P17), `test:pribehy`
      8 459 kontrol, `test:fakta`. Dva plané poplachy zkoušky (pohyblivý ukazatel měřítka, vypařující se lišta) opravené v pravidlech.
- [x] **Prohlídka všech šesti příběhů v tempu skutečného hlasu (24. 12. odpoledne):** velká srážka ze simulace (P15, P02), vroucí nitro Slunce ze 3D
      proudění a let ke Slunci s dráhami planet (P01), neutronová hvězda a granát na slova citátu (P16), nové obrazy mladé Země, Měsíce a cizí
      planety (P15); kontrola textů kreslených do obrazu ve zkoušce `t_pribeh`. Soupis `docs/KVALITA_3_2.md` 353–375.
- [x] **P15 Buňka, která nikdy neumřela (24. 12. odpoledne a večer):** osm zastávek dostalo filmové obrazy z Blenderu místo siluet – kambrické moře, ryba s nohama,
      permské moře živé a mrtvé, nora s předkem savců, malý savec mezi brachiosaury, kos a jeho stín, dopad planetky; všechny i pro telefon.
### Zbývá
- [ ] Vada v repu Barrandov (jen nahlásit Ondřejovi, nezapisovat tam): hrubá úroveň aut (`auta2.bin`, 3. úroveň) má na dveřích černý klín.
- [x] Vzdálenosti na kartách: M 42 a šest kulových hvězdokup opraveno 24. 12. podle družice Gaia. Otevřené hvězdokupy (M 7, NGC 3532) zbývají: katalog VizieR z prostředí nešel stáhnout.
- [ ] Zbylé dopady 3.2 na velikost: `dist/obr/` a mapy, celá složka viz `docs/ZMENY.md`.
- [x] Tvar archeona ověřen v článku (Imachi a kol. 2020) a překreslen 24. 12.: výběžky všude stejně silné, dlouhé a větvené (dřív zužující se chapadélka).
- [ ] Jazyková kontrola nenamluvených textů (karty, Průvodce) přes Gemini, až bude Atelier.

## Iterace 33 → verze 3.1 (větev `iterace-33` z `iterace-32`, 17. 12. 2026)
### Čeká na Ondřeje
- [x] **Text P01** schválen 18. 12. 2026 v 1:45 („Schvaluju - můžeš s tím do Elevenlabs“).
- [x] **Kostra P02** schválena 18. 12. 2026 v 1:47 („Schvaluju i kostru P02. Super“).
- [x] **Tajemství `ELEVEN_API_KEY`** vloženo do GitHubu (Ondřej 18. 12. 2026 v 1:11, „Hotovo“).
- [x] **Scénář P02** schválen 20. 12. 2026 ve 20:05 i k namluvení („Scvaluji scenar P02 namluvit taky dik“).
- [x] **Klíč ElevenLabs** přesunut do Secrets (20. 12.; krok „Najít klíč“: tajemství ano, proměnná ne).
- [ ] Zkouška 3.1 na T460: plynulost řezu, ponoru a louky s trávou na začátku (asi 350 tisíc vrcholů v záběru); zvuk zvonu a hukotu (v sandboxu ho neslyším).
- [x] **Bible série** schválena 20. 12. 2026 ve 22:30; volby ve 22:39 (představení C, 12 s, pořadí a, všechny kredity, slza ze
      skutečné situace, poslední věta Z4) – `BIBLE.md` oddíl 15. Původní otázky: představení Kristíny A / B / C; jak dlouho čekat u „Počkám
      na tebe“ (návrh 12 s); pořadí výroby (návrh: F-PRU-01, V1, Z4, A1, pak P03 a P04); měsíční rozpočet kreditů ElevenLabs
      (díl asi 2 000–2 600 kreditů).
- [x] **Kostry V1 a Z4** schváleny 20. 12. 2026 ve 22:32; V1 přepsaná podle volby slzy (den po pohřbu, Cizí slzy).
- [x] **Scénář V1 = P14** schválen 20. 12. ve 23:48 („Schvaluji V1 a P14. Nech to namluvit“) a namluven: 69/69 replik,
      2 036 kreditů, řeč 6:39 (běh 50690966870). Výslovnost Cleevesová → Klívsová (`rec.js`). Čísla hlídá `test:pribehy` (CISLA3).
      Whisper (medium, 69 replik + představení): průměrná shoda 0,968; dvě sporná místa (krátké „Po tváři ti steče slza.“
      a „sto sedmnáct miliard … litry slz“) large-v3 slyší správně. Rozdíly jsou jen čísla číslicemi a hranice slov.
- [x] **Funkce P14** (21. 12.): kalendář vesmíru v pruhu kina (F-SER-01), tabulka původu (F-SER-02), pec prvních minut
      (F-VES-01), mračno s ledem a misky deuteria (F-VES-02), koloběh a počítadlo cizích slz (F-VES-03), lupa na slzu
      (F-VES-04), hvězda v řezu a výbuch, tip s odpovědí na konci; obálka `dist/pribehy/p14.webp`; `scenar` → `bloky`,
      díl jde pustit v Průvodci. Rozhodnutí (T) v `DECISIONS.md`.
- [x] Zkoušky P14 21. 12.: celý díl s hlasem (69/69 nahrávek dohrálo, stav po konci stejný), rychlý průběh všech kapitol,
      telefon na výšku (kapitoly 1, 3, 8), `test:pribehy` 3 568 kontrol; regrese `t_cekam` 24/24, `t_vypravy`, `t_krajina` 50,
      `t_23` 17, `t_pribeh p01` (KAP 0, 3), složka `t_slozka` 19/19 (399,5 MB).
- [ ] P14 na skutečném počítači: poslech (sandbox neslyší), plynulost přechodů ilustrací, čitelnost kalendáře v pruhu kina,
      zimní ráno se sněhem (Slunce 12°) – líbí se Ondřejovi?
- [ ] F-SER-01 kalendář vesmíru v Průvodci a F-SER-02 tabulka původu v ☰ („potom“ z `tools/pribehy/funkce.json`) – až na zadání.
- [ ] Sníh podle podnebí: v Dfb (Česko) koncem ledna skvrny 0,35, v obraze nebyly vidět – zjistit proč (tráva? práh masky?).
- [x] **Scénář Z4 = P15** „Buňka, která nikdy neumřela“ schválen 22. 12. 2026 (17:59 volby „a,a,a,a“, výslovné „Ano“ k namluvení
      18:21) a namluven 18:01: 82 replik, 2 479 kreditů, řeč 8:05 (běh 51117295523). Odchylky od kostry – `DECISIONS.md` (U), (V).
- [x] **Kostra A1 = P16** „Kulička na Václaváku“ schválena 22. 12. 2026 ve 20:54 („a,a,a,a Schvaluji“): Jupiter 15. 2. 2027,
      posluchač střílí sám, konec ve Sluneční soustavě ve skutečném měřítku, Rutherfordův výrok jako doložený citát.
- [x] **Scénář P16** schválen 22. 12. 2026 ve 21:52 („Ano, schvaluji, pokracuj dal a namlouvej“ – výslovně i k namluvení)
      a namluven: 74 replik, 1 962 kreditů (běh 51167406342). Funkce P16 hotové (F-SER-03, F-ATO-01 až 06, tip prázdna,
      bod Jupiteru) – `DECISIONS.md` (W), (X). Zkoušky 22.–23. 12.: `test:pribehy` 6 211/0; `t_pribeh p16` počítač 15/0,
      telefon 390 × 844 15/0, se skutečným hlasem (`BEZ=1 HLAS=1`) 19/0 – 74/74 nahrávek, každá dohrála (nejkratší 1,004×).
      Regrese po zarovnání se standardy (I4 `h()`, E5 písmo, 22. 12. 23:20 → 23. 12. 00:20): `tut` bez chyb (14/14, 10/10, 14/14), `t_cekam`
      24/24, `t_pribeh` P14 15/0 a P15 15/0, `t_dosah` 28/0; HTML přístrojů P14–P16 a lišty Počkám po přepisu znak po znaku stejné.
- [x] **P16 na telefonu – vložka zlata přes popisky (opraveno 23. 12. ve 3.2):** při `namesti:zlato` (kapitola 4, replika 7) na úzkém
      displeji píše nadpis vložky „jádro na náměstí velkém jako atom“ přes popisky „Národní muzeum“ a „ILUSTRACE“ a „zlato: asi
      4 cm“ přes „oblak elektronů“ (snímek `MOB=1 OKNO=390x844 RYCHLE=1 t_pribeh p16`, `03_06.jpg`). Vložku na telefonu posunout
      (`src/render/pribehy/atom_namesti.js`) a dát jí neprůhledné pozadí; na počítači je v pořádku.
- [x] **Předání P16 Ondřejovi (23. 12. spolu s 3.2):** po opravě vložky složka a zip (`build_slozka.mjs`, `t_slozka`), mřížka po kapitolách
      (`tools/test/mrizka.mjs`), tabulka hotovo × neuděláno, vlastní výklady (DECISIONS X). Kontrola výslovnosti Whisperem –
      výsledek v předávce 23. 12.
- [ ] **P16 na skutečném počítači:** poslech (sandbox neslyší) – jména Gajgr, Radrford, Tomson, Džej Džej, Mančestr; plánek
      náměstí a hledání kuličky ťukáním (10× blíž) a tahem; dotek tahem; lupa se zrnkem; telefon. Líbí se?
- [ ] **P15 na skutečném počítači:** poslech (sandbox neslyší) – hlavně „osmatřicet milionů“ (Whisper ho v P14 i P15 píše jako
      8,3 nebo 830) a „Měsíc nad jihem“ (oba modely Whisperu slyší „na během“); bledý Měsíc v okně; otáčení stromu života myší
      a prstem; čitelnost kalendáře a obrázků zastávek na telefonu. Líbí se?

### Hotovo
- [x] Příběh P01 Slunce nespěchá (text přepsaný po Ondřejově připomínce 17. 12. 19:39: foton a štafeta místo zrnka): 9 kapitol; běží s titulky (a s hlasem prohlížeče, když nějaký je).
- [x] F-SLU-01 až 12 (hodiny, zvon, řez, ponor, bludná cesta s hrou, tip, sklenice, odpaření rozhraní, mikroskop, stínohra, panel,
      proud neutrin a půlnoc nad loukou).
- [x] Přehrávač: titulní karta, kapitoly, klidový režim ovládání, pauza beze změny obrazu, úplný návrat stavu.
- [x] Průvodce (příběhy + výpravy), ☰ po oddílech, telefony na výšku i na šířku.
- [x] Zkoušky `test:pribehy` (1 320 kontrol, hlídá i texty rozhraní), `t_pribeh.mjs`, `t_nitro.mjs`, `t_trava.mjs`, `t_dosah.mjs`; sonda `sonda_nitro.mjs`.
- [x] Celá regrese 17. 12. 20:35–21:27 na 3.1: 17 zkoušek bez chyb, `t_okna` 1 nález (řádek verze na úvodu iPhonu SE, opraveno).
      Po večerních opravách znovu příběh (počítač, telefon na výšku i na šířku), `t_krajina`, `t_30b`, `t_26`, `t_trava`, `t_nitro`, `t_vypravy`,
      `t_preload`, `t_karty`, `t_pasy`, `t_slozka` (19/19) bez chyb. Neběželo: `t_displej` (známý `tv_400` z `main`).
- [x] Po prohlídce snímků opraveno: na povrchu Slunce se odpařila jen mapka místo celého rozhraní, Slunce prvního obrazu bylo schované
      za stromem, popisky na víčkách sklenic, tvar a velikost Věstonické venuše, neviditelní stavitelé, jméno kapitoly v ovládání.
- [x] Zlatá hodina proti Slunci, zlatá cesta na moři, zrna Slunce zblízka i v nejnižší kvalitě, tráva kolem chodce.
- [x] Regrese 18. 12. 6:50–7:11 (zkoušky, které po večerních změnách neběžely): `test:model` 120, `test:vernost`, `test:sceny`,
      `test:fakta` 201, `t_povrch` 203, `t_l2` 12, `t_obloha`, `t_scena` 125, `t_hi` 11/11, `t_nahravani` 33/33, `tut` 10/10 – bez chyb.

### Zbývá
- [x] Namluvení P01: 20. 12. 2026, 69/69 replik, 2 095 kreditů, řeč 6:51 (běh GitHub Actions 50667345934).
- [ ] Kontrola časování P01 s nahrávkami (t_pribeh) a poslech u Ondřeje (pauzy u zvonu, mikroskopu a „Čtvrt wattu“).
      Whisper (medium, 132 replik P01 a P02): průměrná shoda 0,974; po prověření large-v3 zůstává jen samotné „Teď.“ (P01, mikroskop),
      které Whisper slyší jako „Peť!“ – poslechnout. Délky nahrávek proti odhadu: medián 1,04 (P01) a 1,02 (P02).
- [x] Namluvení P02: 20. 12. 2026, 63/63 replik, 1 992 kreditů, řeč 6:23 (běh 50667936201). Oba díly 4 087 kreditů.
- [x] Funkce F-NEU-01 až 06 v příběhu (20. 12.): hledáček s rozhlížením tahem, průhledná Země s cestou neutrina a dvěma místy
      u dna pláště, Slunce v neutrinech, průlet nad Japonsko, nádrž Super-Kamiokande se zábleskem, koule SNO, snímek z teček
      (noci, falešné tečky, měřítko, očekávání, slábnutí, noc × den), přepínač tří druhů, odhad. `scenar` → `bloky`.
      Zkoušky: `test:pribehy` 2 401 kontrol, `t_pribeh p02 HLAS=1` (63/63 z nahrávek), sonda `sonda_pribeh.mjs`.
- [x] Po příběhu (slibuje to poslední namluvená věta): pátý filtr Slunce „neutrina“ s přepínačem tří druhů a tlačítko
      „Průhledná Země“ na kartě Země (jde za kamerou, vypne se po odletu, přistání a na začátku příběhu). Zkouška `t_p02.mjs`.
- [ ] Ondřej: poslech P01 a P02 v aplikaci (zvuk v sandboxu neslyším), hlavně „Teď.“ v P01; vzhled ilustrací na T460
      (plný obraz shaderu: průhledná Země, nádrž, koule) – výkon swiftshader neukáže.
- [ ] Dětská verze textu P01, nebo rovnou P04 Jiskřička?
- [x] F-PRU-01 Počkám na tebe (20. 12.): tah nebo kolečko pozastaví, hlas se ztiší, po 12 s nebo ▶ návrat kamery a věta znovu;
      ⏱ 12 s / 30 s / až klepneš. Zkouška `t_cekam.mjs` 24/24; `test:pribehy`, `t_vypravy` 11/11 bez chyb.
- [ ] F-PRU-02 představení Kristíny: text C namluvený 20. 12. (8,6 s, 48 kreditů, `src/data/pribehy/p00_pruvodce.js`),
      zbývá zapojit do Průvodce; F-PRU-03 Řekni mi víc.
- [x] Po schválení koster: scénáře V1 (P14, hotový díl) a Z4 (P15, ke schválení 22. 12.).
- [x] P15 hratelný (22. 12.): výslovnost LUCA → Lúka a Virchow → Virchov (`src/core/rec.js`), namluvení, funkce F-ZEM-01 nit
      rodokmenu, F-ZEM-02 mladá Země a blízký Měsíc, F-ZEM-03 mikroskop na kůži, F-ZEM-04 hodiny délky dne, F-SER-08 strom života;
      kalendář (F-SER-01) a tip (F-SLU-06) z P14 a P01; obálka `dist/pribehy/p15.webp`; Měsíc za dne v pohledu z povrchu
      (`t_mesic_den.mjs`); titulky s tmavým podkladem na světlé kůži; na telefonu tip nahoře a štítek tipu po 7 s zmizí.
      Zkoušky 22. 12.: `test:pribehy` 4 982/0; `t_pribeh p15` rychle 15/15, s hlasem 19/19 (82/82 nahrávek dohrálo celých),
      telefon 390 × 844 celý 15/15 (první průchod našel 17 překryvů – opraveno); `t_mesic_den` 7/7; regrese `npm test` bez chyb,
      `test:fakta` 201, `t_24` 12/12, `t_26` 12/12 (napoprvé 11/12: plynulost zvětšení při přistání, ve swiftshaderu kolísá),
      `t_krajina` 50/50, `t_cekam` 24/24, `t_pribeh p14` rychle 15/15; složka 402,9 MB, `t_slozka` 19/19.

## Chyby a připomínky (nezapomenout; nejvýš 20–30 % sešny, každá se zkouškou)
- [x] Cesta po hladině u nízkého Slunce bělavá, ne zlatá – opraveno 17. 12. (3.1), sonda `sonda_povrch.mjs`.
- [x] Zlatá hodina proti Slunci: krajina skoro černá silueta – opraveno 17. 12. (3.1).
- [x] Duny ve stínu šedohnědé, poušť jednotvárná; města hrubá (bloky, dlažba) – 17. 12.; opraveno ve 3.2 (23. 12.), `t_mesta`.
      Neověřeno: středy a rozsahy písečných moří v `src/render/duny.js` jsou zaokrouhlené z paměti, tvar dun je všude týž model.
      Sonda 18. 12. (`sonda_povrch`, Slunce 6–15°): na skutečných ergech (Erg Chebbi 31,15/−3,98, Velký východní erg 30,5/7,5,
      Rub al-Chálí 20,5/50, Namib −24,73/15,35) duny skoro nejsou vidět. Maska ergů je náhodný šum (9 km), ne mapa; duny 10–15 m
      na 280 m a ráno skoro rovnoběžně se Sluncem bez stínů; Erg Chebbi a Namib vyšly jako štěrková pláň. Návrh (K): ergy z mapy
      (jasné písčité plochy v Blue Marble), výška dun podle druhu (Namib až stovky m), světlo odražené od osvětlených svahů
      do stínů. Čeká na Ondřejovo pořadí.
- [x] Po snížení kvality stály na povrchu jiné stromy – úsporná krajina teď bere všechny do 260 m a ubírá jen v dálce (`t_trava`).
- [x] Tečky na Zemi a v Mléčné dráze, noční obloha z povrchu bez hvězd – opraveno 17. 12. večer (3.1), `t_30b`.
- [x] Louka zblízka hladká bez stébel (vidět v prvním obraze P01) – 17. 12. večer tráva kolem chodce (`src/render/trava.js`), zkouška `t_trava.mjs`.
- [ ] Hloubka ostrosti: síla a výkon na T460 neověřeny (Ondřej) – 17. 12.
- [ ] Ondřejovy snímky z 14:26 byly ze složky v3_0 (před stromy z atlasu a teplým Sluncem) – po zkoušce 3.1 nové připomínky.

## Iterace 32 → verze 3.0 (větev `iterace-32` z `iterace-31`, 16.–17. 12. 2026)
Zadání Ondřeje 16. 12. 23:43 (velký skok: vyprávěné výpravy, 100 mutací, Slunce, dráhy, chůze, západy, kotouče, přistání, hry),
17. 12. 00:39–02:11 (hlas: nejdřív Pocket TTS a XTTS – „není to ono“ → ElevenLabs Creator, hlas Katy v4).

### Hotovo
- [x] Dráhy jako NASA Eyes: vzorky jeden oběh zpět, ocas mizí (ORB_LO 0,03), hlava jasná a bělejší.
- [x] Výpravy vesmírem (`src/ui/vyprava*.js`, `src/data/vypravy/`): díl c → téma (c−1) mod 25, varianta ⌊(c−1)/25⌋; jádro zastávek
      se 4 variantami, 3 scény tématu + odbočka, poznámky u zastávek, 2 kvízové otázky, finále; kino režim, převzetí řízení
      a návrat, 📚 zdroje u každé scény (99 zdrojů, každý odkaz ověřen), fotky NASA a EHT. Témata 001 Slunce, 002 Vznik,
      003 Prstence, 004 Měsíce, 005 Obři, 006 Štít, 008 Voyagery, 010 Srdce Galaxie (černé díry), 011 Nejhlubší pohled
      → 36 hratelných dílů.
- [x] Hlas: ElevenLabs Eleven v4, hlas Katy (Ondřej 17. 12. 02:04 „nejlepší“, 02:11 „živé, výrazné“); namluveny díly 1 a 2
      (115 replik, 5 372 kreditů; zkoušky hlasů asi 8 tisíc). Titulky po větách podle časů znaků z ElevenLabs, hlasitost −18 LUFS.
      Ověřeno v prohlížeči (http i složka z file://): přehrávají se nahrávky, titulky jdou s řečí.
- [x] Slunce: bílé z vesmíru (teplá bílá, okrajové ztmavení podle Coxe, v modré víc), zrnění, skupiny skvrn podle skutečného
      čísla skvrn SILSO pro daný měsíc (1749–2026, předpověď NOAA do 2030, mimo data ilustrace), šířka podle Hathawaye,
      rozdílná rotace; `S.ukazSkvrnu()`, akce `skvrna:k,r=…`; scéna o skvrnách vrací čas do srpna 2024 (nejvíc skvrn cyklu 25).
- [x] Klouzavý přílet: spodní část sestupu letí vodorovně ve směru pohledu (60 m–1,5 km), přistání 4 s; `S.descU` pro zkoušky.
- [x] Verze 3.0 ve 4 místech; složka obalí `vo/` a `vypravy/foto/` (t_slozka 19/19).

- [x] **3.0b** (Ondřej 17. 12. 12:42): Slunce zase žluté (bílé jen chvíli ve výpravě s komentářem), Velká rudá skvrna je při zmínce
      vidět (akce `nad`), výpravy občas použijí nástroje (noční strana s gamma, porovnání velikostí, reálný jas, osa a mřížka,
      Venuše zblízka, Saturn z roviny prstenců, odvrácená strana Měsíce, Olympus Mons a Valles Marineris); oprava přistání před
      západem. Zkouška `t_30b` (snímky + 8 kontrol), statická kontrola akcí všech 36 dílů (1 831 akcí, 0 chyb), t_vypravy 11/11, tut bez chyb.

- [x] **Stromy v krajině Země** (Ondřej 17. 12. 02:17): atlas 30 variant z EZ-Tree (MIT) + vlastní palma, obdélníky natočené ke
      kameře s normálou koruny, skladba podle Köppena (Beck 2018), listnáče v zimě bez listí, na podzim žluté a oranžové.
      Ověřeno snímky: Praha (prosinec, červenec, říjen), tajga, Amazonie, Serengeti, Miami, Řím, Sahara.
- [x] **Sezónní sníh** na zemi a na korunách podle podnebí a data (tajga souvisle, Praha ve skvrnách od poloviny prosince).
- [x] **Namluveny všechny hratelné díly** (36 dílů, 487 replik; nově 372 za 17 425 kreditů). Výslovnost cizích jmen přes `mluvene()`.
- [x] **Krajina po připomínkách 17. 12. 14:26** (snímky ze složky v3_0): kameny podle skutečných polí (`src/render/kameny.js`:
      ostrohranné úlomky z konvexního obalu, desky, protáhlé úlomky, zvětralé balvany, oblázky; 2 varianty každého tvaru;
      velikosti podle Golombek & Rapp 1997; silný hash místo spirál; posazené na viditelnou mřížku i po přestavbě při chůzi),
      půda Marsu z fotografie Curiosity (PIA25175), Mars sytější (sat 0,62 → 0,8), Venuše s deskami (Venera 13/14), kry ledu
      světlé, Země: duny v ergu (příčné + megaduny, závětrný svah ~33°), štěrkové pláně s kameny, barevné skvrny písku, tráva
      a listí podle podnebí a období (jaro sytě zelené), v suchém podnebí ploché střechy a hliněné zdi (Sahara bez evropské vesnice),
      město řidší dlažba; hloubka ostrosti jen krajiny (hvězdy ostré, ohnisko z paprsku do terénu, dalekohled bez rozostření);
      uprostřed oceánu skalisko místo posunu na pevninu (u pobřeží do 25 km dál na pevninu); odlesky Slunce na hladině
      s odstínem; nápověda po přistání dole a jen poprvé, okno zajímavostí se samo zasune; kamera se při vyprávění pomalu otáčí.
      Zkoušky: t_krajina 50/50 (západ měřen nad Atlantikem), t_23 16/16, t_30b, t_vypravy 11/11, tut bez chyb, t_slozka 19/19.

### Neuděláno / další krok
- [ ] Ondřej poslechne díly 1–2 v aplikaci na T460 → doladit texty (krátké věty, otázky, „!“ jen u senzací), pak namluvit zbytek
      (odhad ~0,5 kreditu za znak; všech 36 dílů asi 33 tisíc kreditů, zbývá ~117 tisíc).
- [ ] Průvodce ovládáním namluvit: jeho texty jsou psané pro obrazovku (klávesy, „=“, symboly, „Kdybys nevěděl“) – napsat
      zvláštní mluvené znění pro 20 kapitol (dospělé a dětské), pak `vypis_pruvodce.mjs` a namluvit.
- [ ] Zbývající témata (007, 009, 012–025) – každé s ověřenými zdroji.
- [ ] Hry-intermezza (Ponorka do jádra Slunce, Útěk z černé díry, Pád do černé díry, rychlost blízká světlu).
- [ ] Chůze: rychlejší pohyb; srovnání krajiny s fotkami dál (města zatím hrubá: bloky s okny, dlažba); západy (zlatá hodina,
      rudý soumrak, modrý západ na Marsu) proti fotkám – cesta po hladině je u obzoru spíš bělavá (záře oblohy kolem Slunce bílá).
- [ ] Ondřej vyzkouší krajinu 3.0b na T460 (výkon hloubky ostrosti: cíl s poloviční přesností a 4× vyhlazením; vypnout
      `S.dof = false`, na telefonu a v nižší kvalitě vypnutá).
- [ ] Kotouče na obloze: projít Měsíc a Slunce ve dne i v noci a z jiných těles (×4,3 „jako okno“ z 2.6 zůstává).
- [ ] Vzlet zatím kolmo (klouzání jen při přistání).
- [ ] Dětské menu: schovat víc funkcí.
- [ ] Jeden soubor na flashku: verze 3.2 s `--hi` má 478 MB (mez 400 MB), bez nejjemnějších map (`--hi --bez-l2`) 256 MB. Složka (456 MB) drží mez 1 GB,
      proto se předává složka; o jednom souboru rozhodne Ondřej, až ho bude chtít.

## Iterace 31 → verze 2.6 (větev `iterace-31` z `iterace-30`, 6. 12. 2026)
Zadání Ondřeje (6. 12. 02:24 a 02:39, odpovědi na otázky z 29. 11.; 02:44 zapojit Screenshoter 0.3.0).

### Hotovo
- [x] Přistání 3 s místo 5,5 s (`T_DOWN`), vzlet 2,6 s (`T_UP`, Ondřej „~2,6 s“); `t_24` 12/12, `t_23` 16/16.
- [x] Slunce a Měsíc z povrchu zvětšené „jako okno“ (Ondřej 1(a) ×4,3): K = max(1, tan(fov/2) / tan 9°) – při poli 68° ×4,26, při
      přiblížení na 18° a méně ×1; všechna tělesa stejně (poměry zůstanou, „Slunce odsud“ platí); velké kotouče stlačené
      a′ = max(a, 5°·tanh(k·a/5°)); během přistání K plynule 1 → K (`diskRamp` po křivce přistání), při vzletu zpět; u zatmění
      (vzdálenost středů < K·(aS + aj)) plynule na ×1 = skutečná velikost; tlačítko „⊙ ×4,3 / ⊙ skutečné“ v panelu z povrchu.
      Zkouška `t_26` 12/12 (Měsíc z Prahy ×4,18, zatmění v Luxoru ×1, 8 h později ×4,0, přistání monotónně, ×1 ve vesmíru).
- [x] Screenshoter 0.3.0 (repo Screenshoter, větev `standardy` `ab2be39`, `tools/build.py --kopie`) v `src/vendor/` beze změn.
      Položka ☰ volá `Screenshoter.start()` přímo v obsluze kliknutí (výběr složky v témže kliknutí); volby `slozka: 'Screenshots'`,
      `kotva: ['index.html']` (jen ve verzi ve složce), `poloha: [-56, -150]` (vpravo dole nad lištou těles), `skryt` (kino,
      zamčená myš při chůzi), `stav`, `pod`, `vykresli`, `poVypnuti`; `begin()` a `enableScreens()` z 2.5 pryč; `?nahravani`
      a `#nahravani` startují s `vybratSlozku: false`.
- [x] Verze ve složce: `icons.webp` vložené jako data URL; fotografie objektů (`sky/`) obalené v `data/` – `<img>` z innerHTML
      dostane blob (pozorovatel změn DOM), pozadí v atributu `style` (Mléčná dráha) data URL; `Screenshots/` místo `AppScrnShts/`;
      nový `NAVOD.txt`.
- [x] Oprava nalezená zkouškou: scéna objektu na obloze (fotky mlhovin) brala klávesnici a pravý Ctrl k Screenshoteru nedošel;
      samotné modifikační klávesy teď propouští.
- [x] Zkoušky: `t_nahravani` 33/33 (menu → zapnout → pravý Ctrl = 1 WebP s XMP, `rezim: 'svg'`; dvojí ťuknutí = série s klipem
      `.webm`; 5× zapnout a vypnout, posluchače 32 → 42 → 32, pak jeden stisk = právě jeden snímek; `#nahravani`), `t_slozka`
      19/19 ze souboru (snímek karty i scény M 42: WebP v `Screenshots/<relace>/`, `rezim: 'svg'`, `vynechano` 0).

### Neuděláno / zbývá
- [ ] Jezera a moře Titanu (kapalný metan a etan, hladina skoro bez vln) – maska jezer z pramene (Cassini), přistání u Ligeia Mare;
      lávová jezera Io (Loki Patera) – Ondřej 6. 12. „ano“. Plochy a souřadnice z pramenů (z paměti, neověřeno: Kraken Mare
      ~400 000 km², Ligeia Mare ~126 000 km²).
- [ ] První skutečná relace Ondřeje s 2.6 (T460, hlasovka) → úkoly `Z-MMDD-NNN`; poznatky k nástroji → vzkaz na větvi
      `vzkaz-z-s200-2` repa Screenshoter. Pak revize faktů a textů pro školy.
- [ ] Neověřeno v sandboxu: skutečný dialog výběru složky a „Povolit“ z `file://` na Windows (zkouška ho nahrazuje složkou v paměti).
- [ ] Dvojí ťuknutí v swiftshaderu nefunguje s 350 ms (vykreslení blokuje hlavní vlákno ~0,5 s a keyup přijde pozdě) – zkouška
      používá 1 500 ms; na T460 změřit. Návrh pro sešnu A: měřit podle `e.timeStamp`.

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
- [x] Oblačné moře obrů vypadá jako sněhové kopce – od 3.2 panoramata z výpočtu mraků (`docs/KRAJINA.md` 15).
- [ ] Krajina: řidší při nízké kvalitě; textury půdy z fotek sond; stíny terénu na terénu dál než 110 m; Země bez výškové mapy.
- [ ] Mars při západu: obloha dál od Slunce světlejší a žlutější než na PIA19400; obloha za soumraku nezná směr ke Slunci
      (Země už ano, 3.2; Mars má dál jen přibližný vícenásobný rozptyl).
- [ ] Model: Ceres a Vesta (rotace proti Horizons ~0,02–0,06°/rok), planetky bez poruch od Jupiteru, nepravidelné měsíce
      a Hyperion bez slunečních poruch; silueta Phobosu na Slunci hnědá místo černé.
- [ ] Telefon a tablet: snímky panelu „Obloha odsud“ (`mobshot.mjs`), nápověda k panelu.

## Čeká na Ondřeje
- Zkouška 2.1–2.4b (soubor na flashku) na jeho zařízeních; souhlas se zveřejněním; sloučení do `main` jen s jeho „ano“.
- První testovací relace se Screenshoterem ve verzi 2.5 ve složce (`NAVOD.txt` ve složce aplikace).
- Plán finalizace (`claude/Soustava200_plan_finalizace_2026-11-20.md`, otázky 3–6).
- Artefakt 2.0 s podrobnými mapami by měl ~2 600 souborů (11 dávek) – návrh publikovat bez `maps/l2`.

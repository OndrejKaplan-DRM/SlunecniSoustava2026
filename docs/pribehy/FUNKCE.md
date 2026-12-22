<!-- GENEROVÁNO: npm run scenar (z tools/pribehy/funkce.json a ze scénářů). -->
# Funkce příběhů
Žádná funkce bez scény, žádná scéna bez funkce v seznamu. Zkouška všech: `npm run test:pribehy` a `node tools/test/t_pribeh.mjs`.

| Funkce | Co dělá | Kde v příběhu | Kde zůstane | Soubor |
|---|---|---|---|---|
| **F-SLU-01** Hodiny do dopadu | jediný údaj, který provází celý díl: kolik času zbývá, než světlo dopadne na tvou tvář | P01 Ráno u okna, P01 Zpátky ke Slunci, P01 Cesta ven, P01 Odpověď | jen v příbězích | `src/ui/pribeh_hud.js` |
| **F-SLU-02** Zvon | chvění Slunce: zvuk složený z naměřených kmitočtů (BiSON) a vlnění povrchu | P01 Zvon | karta Slunce → Nitro → Zvuk | `src/render/nitro.js, src/render/shaders.js, src/audio/zvon.js` |
| **F-SLU-03** Řez | výseč Sluncem se třemi vrstvami, popisky vrstev | P01 Zvon | karta Slunce → Nitro → Řez | `src/render/nitro_rez.js, src/render/nitro_proud.js` |
| **F-SLU-04** Ponor a hloubkoměr | pohled zevnitř v libovolné hloubce, teplota, hustota a tlak z Modelu S | P01 Dolů, P01 Sklenice, P01 Cesta ven | karta Slunce → Nitro → Ponor | `src/render/nitro_objem.js, src/render/nitro_proud.js, src/ui/nitro.js` |
| **F-SLU-05** Bludná cesta světla | náhodná procházka světla jako zlatá nit, hra „doveď foton ven“ | P01 Dolů | součást ponoru v zářivé zóně | `src/render/nitro_nit.js, src/ui/pribeh_akce.js` |
| **F-SLU-06** Tip | posluchač tipne dřív, než se měří; výsledek se s tipem porovná | P01 Ráno u okna, P01 Sklenice, P01 Odpověď, P02 Nádrž pod horou, P14 Den po pohřbu, P14 Odpověď, P15 Prst, P15 Pointa, P16 Dlaň na skle (návrh), P16 Kolik je prázdna (návrh) | ve všech dílech | `src/ui/pribeh_hud.js, src/ui/slza_hud.js, src/ui/bunka_hud.js` |
| **F-SLU-07** Sklenice na váze | litr plynu z dané hloubky: teplota, hmotnost, výkon | P01 Sklenice | karta Slunce → Nitro → Sklenice (z libovolné hloubky) | `src/render/sklenice.js, src/ui/nitro.js` |
| **F-SLU-08** Vypařené rozhraní | tlačítka a okna se odpaří, na konci dílu se vrátí | P01 Dolů | jen v příbězích | `src/ui/pribeh_hud.js` |
| **F-SLU-09** Mikroskop | protony, které se odpuzují, a jedna fúze | P01 Mikroskop | karta Slunce → Nitro → Mikroskop | `src/render/mikroskop.js` |
| **F-SLU-10** Stínohra | dějiny lidí jako stíny na zářící stěně, vlastní kresby | P01 Cesta ven | jen v příbězích | `src/ui/stinohra.js` |
| **F-SLU-11** Nástroje po příběhu | panel Nitro Slunce na kartě a v superkartě | P01 Neutrino | karta a superkarta Slunce | `src/ui/nitro.js` |
| **F-SLU-12** Proud neutrin | čáry od Slunce přes celý obraz; o půlnoci letí zespodu, skrz Zemi | P01 Neutrino | základ dílu P02 Slunce o půlnoci | `src/ui/pribeh_hud.js, src/ui/pribeh_akce.js` |
| **F-NEU-01** Hledáček | rámeček fotoaparátu s čítačem nocí a teček; míření kamkoli, i pod obzor; spoušť; hotový snímek v rohu | P02 Půlnoc u okna, P02 Pět set nocí | jen v příbězích | `src/ui/neutrina_hud.js, src/ui/pribeh_neutrina.js` |
| **F-NEU-02** Průhledná Země | Země zprůhlední (ilustrace): kamenný plášť, vnější a vnitřní jádro podle PREM, dvě oblasti u dna pláště, cesta neutrina | P02 Skrz Zemi, P02 Snímek o půlnoci | karta Země | `src/render/ilu_zeme.js, src/render/ilustrace.js; karta Země: src/ui/ui.js (pruhledna)` |
| **F-NEU-03** Neutrinový pohled | ze Slunce zbude jen oblast, kde vznikají neutrina (silná z bóru 8 jen v samém středu); planety skoro průhledné | P02 Skrz Zemi | filtry Slunce | `src/render/ilu_zeme.js; filtr Slunce: src/render/shaders.js (SUN_FS, uMode 4), src/ui/ui.js` |
| **F-NEU-04** Detektor | podzemní nádrž v Japonsku a koule v Kanadě: čidla, tma, Čerenkovův kužel a kroužek světla na stěně | P02 Nádrž pod horou, P02 Koule v Kanadě | jen v příbězích | `src/render/ilu_detektor.js` |
| **F-NEU-05** Snímek z teček | spočítaný snímek: 22 neutrin za den, jen v noci, falešné tečky, rozmazání asi 25°; srovnání s očekáváním, slábnutí a noc × den | P02 Pět set nocí, P02 Něco nesedí, P02 Dva podezřelí, P02 Snímek o půlnoci | jen v příbězích | `src/ui/neutrina_hud.js` |
| **F-NEU-06** Přepínač tří druhů neutrin | elektronová (třetina, změřeno SNO), druhý a třetí druh (dělení je výpočet), všechny tři naplno | P02 Koule v Kanadě | u filtru Slunce | `src/ui/neutrina_hud.js; u filtru Slunce: src/ui/ui.js (neudruh)` |
| **F-PRU-01** Počkám na tebe | tah nebo kolečko ve scéně příběh pozastaví, hlas se ztiší; po 12 s klidu nebo po ▶ návrat kamery a věta znovu | ⚠ nikde | ve všech příbězích | `src/ui/vyprava.js, src/audio/hlas.js` |
| **F-PRU-02** Představení Kristíny | jedna věta průvodkyně při prvním otevření Průvodce (text C schválený 20. 12. 2026) | ⚠ nikde | Průvodce | `` |
| **F-PRU-03** Řekni mi víc | u kapitoly čísla, zdroje a odkazy k ověření; nic se nenačítá samo | ⚠ nikde | 📚 kapitoly | `` |
| **F-SER-01** Kalendář vesmíru | dějiny vesmíru jako jeden rok (1 den = 37,8 milionu let); pás v horním pruhu kina se značkami a kurzorem s datem, lupa posledního dne | P14 Kalendář, P14 Pec, P14 Odpověď, P15 Buňka z buňky, P15 Po niti zpátky, P15 Nit se nepřetrhla | Průvodce: kam díly patří | `src/ui/slza_hud.js, src/ui/pribeh_slza.js` |
| **F-SER-02** Tabulka původu prvků | barvy původu (Velký třesk, hvězdy, výbuchy, srážky) a atomy tvého těla | P14 Smrt hvězdy | ☰ Nástroje | `src/ui/slza_hud.js` |
| **F-VES-01** Pec prvních minut | ilustrace podle výpočtu: teplota, hodiny minut, deuterium, helium, výsledek po 20 minutách | P14 Pec | prolog série Všechno začíná | `src/render/slza_scena.js` |
| **F-VES-02** Mračno s ledem a dvě misky deuteria | led na zrnkách prachu při −260 °C; deuterium v peci × ve slze (šestkrát víc) | P14 Otisk prstu | jen v příbězích | `src/render/slza_scena.js, src/ui/slza_hud.js` |
| **F-VES-03** Koloběh vody a cizí slzy | koloběh vody nad Zemí a počítadlo atomů ze slz jiných lidí (odhad s předpoklady) | P14 Cizí slzy | jen v příbězích | `src/render/slza_scena.js, src/ui/slza_hud.js` |
| **F-VES-04** Mikroskop na slzu | kapka → molekuly vody → deuterium jinou barvou (celoobrazová 2D ilustrace, ne mikroskop z P01) | P14 Lupa | jen v příbězích | `src/render/slza_scena.js` |
| **F-ZEM-01** Nit rodokmenu | světlá nit od buňky v prstu po kalendáři vesmíru do minulosti a zpátky; zastávky s jedním obrázkem (lidé, druhohory a ptáci, ryba s nohama, kambrium, sněhová koule, buňky s jádrem, kyslík, LUCA) a tři místa, kde se mohla přetrhnout | P15 Buňka z buňky, P15 Po niti zpátky, P15 Kořen, P15 Nit se nepřetrhla | – | `src/render/bunka_obrazy.js, src/ui/pribeh_bunka.js, src/ui/slza_hud.js (nit v kalendáři)` |
| **F-ZEM-02** Mladá Země a blízký Měsíc | ilustrace hluboké minulosti: Země bez života, oceány a krystal zirkonu, rozžhavený povrch, srážka a obrovský Měsíc nízko nad obzorem | P15 Kořen | P03 Noc, kdy přibyl Měsíc | `src/render/bunka_svet.js (createPocatek)` |
| **F-ZEM-03** Mikroskop na kůži | řez kůží prstu: odumřelé šupinky nahoře, živá spodní vrstva, buňka, která se právě dělí (celoobrazová 2D ilustrace jako lupa ve V1, ne mikroskop částic z P01) | P15 Prst, P15 Pointa | jen v příbězích | `src/render/bunka_scena.js` |
| **F-ZEM-04** Hodiny délky dne | jeden údaj ve stylu hodin z P01: kolik hodin měl den v dané době (asi 5 h po vzniku Měsíce, 19 h mezi 2 a 1 miliardou let, dnes 24 h) | P15 Po niti zpátky, P15 Kořen, P15 Domov | Z5 Den se prodlužuje | `src/ui/bunka_hud.js` |
| **F-SER-08** Strom života | strom s větvemi bakterie, archea a z archeí buňky s jádrem; posluchač na konci jedné větvičky, smrk, bakterie a kos na koncích jiných; větvičky stejně dlouhé | P15 Strom života | ☰ Nástroje | `src/render/bunka_svet.js (createStrom)` |
| **F-SER-03** Měřítko 10ⁿ | svislý pás u okraje obrazu od kvarku (10⁻¹⁸ m) po okraj pozorovatelného vesmíru (10²⁷ m), ukazatel řádu a obrázek na každém řádu; jízda dolů i nahoru | P16 Dolů po řádech (návrh), P16 Kolik je prázdna (návrh), P16 Nahoru a háček (návrh) | ☰ Nástroje (podle bible, až na zadání) | `` |
| **F-ATO-01** Atom a jádro | elektronový obal jako mlhavý oblak (ne dráhy), uvnitř nepatrné jádro z protonů a neutronů v barvách bible | P16 Dolů po řádech (návrh), P16 Zlatá fólie (návrh), P16 Kulička na Václaváku (návrh) | díly A2–A7 | `` |
| **F-ATO-02** Zlatá fólie | Rutherfordova laboratoř 1909: zdroj částic alfa, zlatá fólie, stínítko se záblesky, střílení klepnutím a počítadlo zrychleně (1 z 20 000 se stočí) | P16 Zlatá fólie (návrh) | – | `` |
| **F-ATO-03** Atom na náměstí | plánek Václavského náměstí (750 m) s oblakem elektronu a přiblížení na kuličku 1,2 cm uprostřed | P16 Kulička na Václaváku (návrh) | – | `` |
| **F-ATO-04** Kostka cukru | celé lidstvo bez prázdna v kostce cukru (asi 2 cm³, 500 miliard kg) | P16 Kostka cukru (návrh) | – | `` |
| **F-ATO-05** Dotek zblízka | dlaň a sklo zblízka: dva elektronové oblaky se při přitlačení odpuzují (elektromagnetická interakce a Pauliho princip) | P16 Prázdno tě drží (návrh) | – | `` |
| **F-ATO-06** Dlaň na skle | průsvitná dlaň položená na sklo okna přes pohled z povrchu | P16 Dlaň na skle (návrh), P16 Prázdno tě drží (návrh) | – | `` |

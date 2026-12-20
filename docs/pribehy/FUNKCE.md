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
| **F-SLU-06** Tip | posluchač tipne dřív, než se měří; výsledek se s tipem porovná | P01 Ráno u okna, P01 Sklenice, P01 Odpověď, P02 Nádrž pod horou | ve všech dílech | `src/ui/pribeh_hud.js` |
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

# Lekce – Sluneční soustava 200

Formát: `- [rozsah] pravidlo. (důkaz, datum)`. Nejvýš 40 řádků.

- [rozmístění v krajině, všechny projekty] Pro rozmístění silný hash (murmur, `hS`); `hash2(k, …)` s k po jedné dává spirály.
  (kameny 3.0b, snímek z Marsu 17. 12.)
- [terén s přestavbou kolem chodce] Výška objektů z viditelné mřížky (`gridY`) a po každé přestavbě posadit znovu (rozdíl až
  0,77 m). (t_23, 1 466 kamenů, 0,771 → 0,000 m, 17. 12.)
- [three.js, vrstva ve vlastním cíli] Barvy v `WebGLRenderTarget` jsou lineární: skládání kóduje sRGB samo, alfa předem
  vynásobená; log. hloubka = log2(1 + w) / log2(far + 1). (hloubka ostrosti 3.0b, t_krajina 50/50)
- [dlaždice z fotky] Vyříznout s přesahem a přesah prolnout se začátkem; jas vydělit rozmazaným jasem. (mars_detail.py, 17. 12.)
- [zkoušky obrazu v krajině] Barvu obzoru měřit jen nad mořem; domy a les kontrolu shodí. Šum masky jevu v jeho měřítku (erg
  desítky km, ne 420 m). (t_krajina, sonda erg, 17. 12.)
- [sondy vzhledu, všechny 3D projekty] Skript „přistát → počkat → snímek → stav“ přes 8 míst a mřížka snímků najde víc vad
  než jednotlivé zkoušky a stojí ~5 min. (vesnice v Sahaře, neviditelné duny, jehlanové kameny, 17. 12.)
- [mapy na kouli, všechny projekty] U švu délky `fwidth(ua) < fwidth(ub) + 0.001`, jinak bílé tečky; „vadu swiftshaderu“
  neuzavírat bez přečtení shaderu. (Země, Mars, Mléčná dráha, `t_30b`, 17. 12.)
- [menu, všechny aplikace] Po každém přesunu nabídky zkouška dosažitelnosti (`elementFromPoint`); napoprvé našla 4 ztracené
  ovladače. (`t_dosah`, 17. 12.)
- [vyprávěné texty] Novotvar ani přezdívka pro hlavní věc dílu neprojde; zakázané obraty drží zkouška (`NEPSAT`). (17. 12.)
- [regrese] Celou sadu před každým číslem verze a po změně dat i zkoušku té oblasti. Očekávané číslo brát z dat, ne opsat: `t_obloha`
  hlásila starou vzdálenost M 42. (`t_scena`, `t_nahravani`, 17. 12.; `t_obloha`, 24. 12.)
- [zkoušky dílů] Po zeleném testu prohlédnout mřížku všech snímků, na počítači i na telefonu 390 × 844: 14/14 prošlo a hlavní efekt
  chyběl; telefon měl 17 překryvů navíc. (`t_pribeh`, `MOB=1`, 17. a 22. 12.)
- [krajina podle příběhu] Podnebí z mapy nemusí dát, co scénář slibuje: stav (`snih=1`) zadá příběh sám a mřížka ho ukáže. (P14, 21. 12.)
- [světlé pozadí] Bílé titulky na sněhu ani na světlé kůži nejdou číst ani se stínem: tmavý podklad za textem. `fit-content`
  s `left: 50 %` + `translateX(-50 %)` dá nejvýš půl šířky – centrovat `left: 0; right: 0; margin: 0 auto`. (P14, P15)
- [denní obloha] Obraz scény z povrchu nemá skutečný jas: práh kontrastu pro hvězdy za dne schoval celý Měsíc. Kotouč nad
  oblohou počítat fyzikálně a věřit měření ve snímku, ne dojmu (`t_mesic_den`: osvětlená strana +96, dřív +4). (P15, 22. 12.)
- [ruce, zvířata, předměty, povrchy těles] Skutečná předloha a data dřív než vlastní model nebo šum: skeny (`tools/predlohy/hledej.py`, Smithsonian,
  Poly Haven, ambientCG) a snímky (GONG, SDO, Kitt Peak, NOIRLab) jdou stáhnout přes `curl`. Vlastní ruce Ondřej 23. 12. 2026 odmítl, ze skenu
  byly za 20 minut; Slunce ve filtrech za hodinu; reliéf krajiny ze skenů za odpoledne. Řez skenu schová rukáv. (24. 12. 2026)
- [hry uvnitř příběhu] Opožděný konec jedné hry (setTimeout po ťuknutí) nesmí ukončit další: porovnat, která čeká, ne jestli něco čeká.
  Díl jinak zamrzne u každého, kdo klepe rychle. Našel to `t_pribeh p17` s devíti klepnutími za sebou. (24. 12. 2026)
- [zkoušky rozložení] Překryv měřit, jen když se prvky nehýbou (`getAnimations()`), jinak se hlásí okamžik, kdy si vyměňují místo. (24. 12. 2026)
- [pohyb v plátně] Doháněcí pohyb řídit časem, ne podílem na snímek: při 3 snímcích/s byl desetkrát pomalejší (prázdný kruh). (`dobeh()`, P17, 24. 12. 2026)
- [three.js, stíny, všechny 3D projekty] `shadow.bias` je podíl hloubky kamery světla: −0,0004 při dosahu 3 000 m posouvá stín o 1,2 m a nic nižšího ho
  nemá. Posun počítat v metrech z dílku mapy. (3.3, kameny na Marsu a Měsíci, 24. 12. 2026)
- [průchod v polovičním rozlišení, WebGL] Střed bodu leží na hranici čtyř bodů plného obrazu: hloubku číst `texelFetch` a polohu brát ze středu téhož
  bodu, jinak vodorovné pruhy; u kraje obrazu soused neexistuje. (zastínění koutů 3.3, 24. 12. 2026)
- [generované světy, všechny 3D projekty] Zkoušet spojení vlastností, ne jen každou zvlášť: přistát na všech pojmenovaných místech a měřit, co platí všude
  (sklon země u nohou, barva země, obraz), a mřížku prohlédnout. Honolulu (město + členitý břeh, 86°) a růžový Paranal prošly
  samostatnými zkouškami, `t_mista` našla druhou vadu při prvním běhu. (26. 12. 2026)
- [mapy sklonů a výšek] Sklon je rozdíl sousedních bodů a patří mezi ně; poloha cizí výškové mapy se ověřuje korelací s barevnou. (`relief.js`, 25. 12. 2026)

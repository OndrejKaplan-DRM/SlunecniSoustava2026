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
- [hlas v češtině] ElevenLabs v4 s hlasem z knihovny ano, Pocket TTS a XTTS-v2 ne; hlasitost hlasů se liší až o 26 dB →
  normalizovat na −18 LUFS. (Ondřej 17. 12.)
- [mapy na kouli, všechny projekty] U švu délky `fwidth(ua) < fwidth(ub) + 0.001`, jinak bílé tečky; „vadu swiftshaderu“
  neuzavírat bez přečtení shaderu. (Země, Mars, Mléčná dráha, `t_30b`, 17. 12.)
- [menu, všechny aplikace] Po každém přesunu nabídky zkouška dosažitelnosti (`elementFromPoint`); napoprvé našla 4 ztracené
  ovladače. (`t_dosah`, 17. 12.)
- [vyprávěné texty] Novotvar ani přezdívka pro hlavní věc dílu neprojde; zakázané obraty drží zkouška (`NEPSAT`). (17. 12.)
- [regrese] Celou sadu před každým číslem verze: dvě zkoušky padaly už o verzi dřív. (`t_scena`, `t_nahravani`, 17. 12.)
- [zkoušky dílů] Hlídat i to, co má být vidět, a po zeleném testu prohlédnout mřížku všech snímků: 14/14 prošlo a hlavní
  efekt dílu chyběl. (`t_pribeh`, 17. 12.)
- [kresba skutečného předmětu] Nejdřív fotografie originálu a skutečný rozměr, potom kreslit. (Věstonická venuše, 17. 12.)
- [sondy příběhů] Akci v sondě spouštět bez čekání na její slib (tip čeká až 22 s); klik a jiný stav krokem `js:kód`.
  (`sonda_pribeh`, 21. a 22. 12.)
- [krajina podle příběhu] Podnebí z mapy nemusí dát, co scénář slibuje (sníh u okna koncem ledna jen ve skvrnách): příběh si
  stav zadá sám (`snih=1`) a mřížka to musí ukázat. (P14, 21. 12.)
- [světlé pozadí] Bílé titulky na sněhu ani na světlé kůži nejdou číst ani se stínem: tmavý podklad za textem. `fit-content`
  s `left: 50 %` + `translateX(-50 %)` dá nejvýš půl šířky – centrovat `left: 0; right: 0; margin: 0 auto`. (P14, P15)
- [denní obloha] Obraz scény z povrchu nemá skutečný jas: práh kontrastu pro hvězdy za dne schoval celý Měsíc. Kotouč nad
  oblohou počítat fyzikálně a věřit měření ve snímku, ne dojmu (`t_mesic_den`: osvětlená strana +96, dřív +4). (P15, 22. 12.)
- [telefon] Celý průchod dílem na 390 × 844 našel 17 překryvů, které počítač neměl (štítek tipu a tlačítka pod dlouhými
  titulky). Každý nový díl projít i na telefonu celý. (`t_pribeh` MOB=1, P15, 22. 12.)
- [ruce, zvířata, postavy] Předloha dřív než vlastní model: sken ruky nebo kostra (`tools/predlohy/hledej.py`, Smithsonian 3D), ne úhly
  od oka. Vlastní ruce u sošky Ondřej 23. 12. 2026 odmítl, ze skenu byly hotové za 20 minut. Řez skenu schová rukáv.
- [povrchy těles, úkazy] Skutečná data dřív než šum ve shaderu: Slunce v H-alfa a 304 Å z denních snímků (GONG, SDO) bylo hotové za hodinu
  a nahradilo „klikyháky a brouky“; totéž duha Slunce (Kitt Peak) a protuberance (NOIRLab). Volné archivy jdou stáhnout přímo přes `curl`.
  (`tools/slunce/filtry.py`, 24. 12. 2026)
- [hry uvnitř příběhu] Opožděný konec jedné hry (setTimeout po ťuknutí) nesmí ukončit další: porovnat, která čeká, ne jestli něco čeká.
  Díl jinak zamrzne u každého, kdo klepe rychle. Našel to `t_pribeh p17` s devíti klepnutími za sebou. (24. 12. 2026)
- [zkoušky rozložení] Překryv měřit, jen když se prvky nehýbou (`getAnimations()`), jinak se hlásí okamžik, kdy si vyměňují místo. (24. 12. 2026)

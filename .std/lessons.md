# Lekce – Sluneční soustava 200

Formát: `- [rozsah] pravidlo. (důkaz, datum)`. Nejvýš 40 řádků.

- [rozmístění objektů v krajině, všechny projekty] Hash s korelací sousedních indexů (`hash2(k, …)` s k po jedné) dává
  viditelné vzory (spirály kamenů); pro rozmístění brát silný hash (murmur míchání, `hS`). (kameny 3.0b, Ondřejův snímek
  z Marsu 17. 12. → po změně bez vzorů)
- [terén s mřížkou, která se přestavuje kolem chodce] Výšku objektů brát z viditelné mřížky (`gridY`), ne z analytického
  reliéfu, a po každé přestavbě mřížky objekty posadit znovu: mřížka u nohou je jemnější než v dálce, rozdíl až 0,77 m.
  (t_23 „kameny po přestavbě sedí na zemi“, 1 466 kamenů, 0,771 → 0,000 m, 17. 12.)
- [three.js, kreslení vrstvy do vlastního cíle] Do `WebGLRenderTarget` jdou barvy lineárně (bez sRGB): průchod, který vrstvu
  pokládá na obrazovku, musí kódovat sRGB sám a míchat barvy s alfou předem vynásobené (ONE, ONE_MINUS_SRC_ALPHA); hloubka
  z logaritmického bufferu je log2(1 + w) / log2(far + 1). (hloubka ostrosti krajiny 3.0b, t_krajina 50/50)
- [navazující dlaždice z fotografie] Neprolínat s kopií posunutou o půl dlaždice (její šev zůstane v pásu u okraje); vyříznout
  dlaždici s přesahem a přesah prolnout se začátkem vodorovně i svisle. Jas vydělit rozmazaným jasem (pryč světlo snímku).
  (tools/maps/mars_detail.py, PIA25175, 17. 12.)
- [zkoušky obrazu v krajině] Měřit barvu obzoru jen tam, kde je obzor jistě volný (moře, skalisko): Praha (domy) i venkov
  (les) kontrolu shodily, i když západ byl v pořádku. (t_krajina západ, 17. 12.)
- [vlastnosti krajiny, které mají být vidět] Šum masky musí mít měřítko jevu: erg se šumem po 420 m se střídal s regem po
  0,5–1 km a duny nebyly vidět; písečná moře mají desítky km. (sonda erg 30,5° s. š., 7,5° v. d., 17. 12.)
- [sondy vzhledu, všechny 3D projekty] Krátký skript „přistát → počkat → snímek → stav“ přes 8 míst a mřížka snímků najde
  víc vad než jednotlivé zkoušky (evropská vesnice v Sahaře, neviditelné duny, jehlanové kameny) a stojí ~5 min. (17. 12.)
- [hlas pro vyprávění v češtině] Lokální modely (Pocket TTS, XTTS-v2) neobstály v intonaci; ElevenLabs v4 s hlasem z knihovny
  ano. Hlasitost knihovních hlasů se liší až o 26 dB – vždy normalizovat (−18 LUFS). (Ondřej 17. 12. 00:39–02:11)
- [shadery map na kouli, všechny projekty] Výběr délky u švu musí mít převahu jedné větve (`fwidth(ua) < fwidth(ub) + 0.001`),
  jinak mimo šev rozhoduje zaokrouhlení a vznikají bílé tečky. „Vadu swiftshaderu“ neuzavírat bez přečtení shaderu: tahle byla
  měsíc naše. (Země, Mars i Mléčná dráha, `t_30b`, 17. 12.)
- [zeštíhlení menu, všechny aplikace] Po každém přesunu nabídky pustit zkoušku dosažitelnosti: seznam základních funkcí × stavy ×
  velikosti okna přes `elementFromPoint`. Napoprvé našla 4 ztracené ovladače. (`t_dosah`, 17. 12.)
- [vyprávěné texty] Novotvar ani přezdívka pro hlavní věc dílu neprojde; posluchač chce přesné a běžné slovo. Zakázané obraty
  držet ve zkoušce textu. (Ondřej 17. 12. 19:39, `t_pribehy` seznam `NEPSAT`)
- [regrese] Celou sadu pustit před každým číslem verze: dvě zkoušky padaly už o verzi dřív, protože hlídaly starý stav.
  (`t_scena`, `t_nahravani`, 3.0b → 3.1, 17. 12.)
- [zkoušky scén a dílů] Hlídat i to, co má být vidět, ne jen co je navíc: 14 kontrol ze 14 prošlo a nejsilnější efekt dílu
  (odpaření celého rozhraní) přitom chyběl. Po zeleném testu vždy prohlédnout mřížku všech snímků. (`t_pribeh`, 17. 12.)
- [kresba skutečného předmětu] Nejdřív fotografie originálu a skutečný rozměr, potom kreslit; popis nestačí. (Věstonická venuše, 17. 12.)
- [sondy příběhů] Akci v sondě spouštět bez čekání na její slib: `proved('tip:slza')` vrací slib, který se splní až odpovědí
  nebo po 22 s; sonda na něj čekala a tip byl na snímku pokaždé zavřený, i když v aplikaci fungoval. (`sonda_pribeh`, 21. 12.)
- [krajina podle příběhu] Podnebí z mapy (Köppen) nemusí dát to, co scénář slibuje: u okna P01/P02 koncem ledna jen skvrny
  sněhu, v obraze žádný sníh. Příběh si stav zadá sám (`snih=1`) a mřížka snímků to musí ukázat. (P14, 21. 12.)
- [bílé pozadí] Bílé titulky na sněhu pod nízkým Sluncem nejsou čitelné ani se stínem; pomohl měkký tmavý ovál za textem.
  Sníh pod Sluncem 3–6° se v obraze slil do oranžova jako písek, při 12° vypadá jako sníh. (P14, snímky 21. 12.)

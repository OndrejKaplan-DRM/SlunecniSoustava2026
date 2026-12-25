# Voda, břehy a láva v krajině (verze 3.3) – odkud je co

| Co | Pramen | Licence | Jak se používá |
|---|---|---|---|
| Kde je na Zemi břeh moře a jezera | Natural Earth 1 : 10 milionům: `ne_10m_land`, `ne_10m_minor_islands`, `ne_10m_lakes`, `ne_10m_lakes_europe`, `ne_10m_lakes_north_america` (GeoJSON z github.com/nvkelso/natural-earth-vector, staženo 25. 12. 2026) | volné dílo | vzdálenost od břehu do ±4,1 km po 32 m, mřížka 1,3 úhlové minuty (`tools/krajina/pobrezi.py` → `dist/krajina/pobrezi.webp`, 2,17 MB) |
| Tvar břehu pod rozlišením dat (asi kilometr) | vlastní výpočet (`src/render/breh.js`): zátoka, mysy, útes, ostrůvek | – | **ilustrace**, ne skutečný tvar pláže |
| Výška útesu Cabo da Roca 140 m | obecně uváděná výška | jen číslo | `src/data/mista.js` |
| Moře a jezera Titanu, Loki Patera: jméno, střed, délka | IAU Gazetteer of Planetary Nomenclature, https://planetarynames.wr.usgs.gov (čteno 25. 12. 2026) | jen čísla | náhradní elipsa; kratší poloosy a natočení jsou **odhad** |
| Žhavý okraj lávových jezer na Io | A. Mura a kol. (2024), Communications Earth & Environment 5 (Juno, JIRAM): pás několik až desítky metrů, 232–732 °C v průměru bodu, krusta kolem −43 °C | jen čísla | `src/render/lava.js`; teplota taveniny 1 150 °C je **odhad** pro čedič |
| Lávové jezero u sopky Pele: rozměry | – | – | **neověřeno** (z paměti) |
| Rozptyl sklonů hladiny podle větru, třpyt Slunce | C. Cox a W. Munk (1954), Journal of the Optical Society of America 44, 838 | jen vzorec | `src/render/voda.js` |
| Mokrý písek je tmavší | J. Lekner a M. C. Dorf (1988), Applied Optics 27, 1278 | jen princip | `src/render/voda.js`; velikost ztmavení je odhad |
| Zrcadlová kamera se šikmou blízkou rovinou | E. Lengyel (2005), Oblique View Frustum Depth Projection and Clipping; kód podle repa Barrandov (O. Kaplan) | MIT | `src/render/krajina.js`, `src/render/voda.js` |
| Vlny, lom světla na dno, kaustiky | vlastní výpočet: 26 vln podle rozptylového vztahu, jas dna = poměr ploch sítě před lomem a po něm | – | průměr jasu dna je 1,00 (změřeno `t_voda`) |

Skeny povrchů (mokrý písek, pobřežní skála, oblázky) jsou v `CREDITS.md` u „Skeny povrchů krajiny“.

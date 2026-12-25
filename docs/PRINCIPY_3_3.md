# Dvanáct principů na povrchu těles – měření 25. 12. 2026 (verze 3.3)

Nástroj `tools/test/principy.mjs`: kolik procent bodů obrazu se změní, když se princip vypne (týž okamžik a pohled, 640 × 360, kvalita 2;
bod se počítá, když se tři barvy dohromady změní o víc než 15 stupňů). Největší rozdíl dvou stejných snímků: 0 %.
Pomlčka = v tomto záběru pod 0,05 %; neznamená, že princip chybí, jen že v pohledu není co ukázat. Důvody, kde princip nemá na tělese
fyzikální smysl, zbývá dopsat.

**Neplatné řádky, změřit znovu:** Mars (stejných 1,1 % i u odrazu a kaustik, které tam nejsou – základní snímek se lišil od všech dalších)
a Phobos (čísla rostou sloupec za sloupcem – scéna se během měření posouvala). Prověřit i Merkur, kde ACES nezměnil nic.

| Místo | Procedural Noise | Normal Mapping | Roughness Map | Ambient Occlusion | Soft Shadows | Subsurface Scattering | Planar Reflection | Water Caustics | Fresnel Rim | Volumetric Fog | Emissive Bloom | ACES Tone Mapping |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Země – pláž | 1,8 | 1,5 | – | – | – | – | 0,22 | – | 2,9 | – | – | 24,8 |
| Země – mělčina | 0,54 | 0,36 | – | – | – | – | 0,92 | 11,4 | – | – | 0,29 | 26,2 |
| Země – les ráno | – | – | – | 1,2 | 2,1 | – | – | – | – | 9,9 | – | 16,7 |
| Země – město večer | – | – | – | 0,08 | – | – | – | – | – | – | – | 35,8 |
| Merkur | 7,1 | 7,2 | 0,38 | 0,07 | 0,06 | – | – | – | – | – | – | – |
| Venuše | 23,4 | 2,1 | – | 0,25 | – | – | – | – | 37,3 | – | – | 60,4 |
| Měsíc | 2,7 | 2,8 | 0,32 | – | 0,15 | – | – | – | – | – | – | 5,5 |
| Mars | 1,8 | 1,7 | 2,1 | 1,1 | 1,1 | 1,1 | 1,1 | 1,1 | 2,5 | 3,9 | 1,1 | 13,0 |
| Phobos | 5,3 | 6,4 | 7,1 | 8,1 | 13,5 | 14,7 | 15,9 | 16,7 | 17,2 | 18,8 | 18,8 | 1,9 |
| Ceres | 3,6 | 3,6 | 0,07 | 0,09 | 0,11 | – | – | – | – | – | – | 16,1 |
| Io – pláň | 3,7 | 2,6 | 13,7 | – | 0,08 | 0,17 | – | – | – | – | – | 45,0 |
| Io – Loki v noci | – | – | – | – | – | – | – | – | 0,29 | – | 20,2 | 2,1 |
| Europa | – | – | 10,0 | – | – | – | – | – | – | – | – | 1,0 |
| Ganymedes | 5,9 | 5,0 | 10,3 | – | 0,17 | 21,7 | – | – | 0,08 | – | – | 9,1 |
| Kallisto | 0,2 | – | 10,8 | – | – | 0,54 | – | – | – | – | 0,72 | 1,1 |
| Titan – Huygens | 1,9 | – | – | 1,4 | – | – | – | – | 26,9 | – | – | 44,3 |
| Titan – Ligeia | 8,2 | – | – | 0,09 | – | – | 1,1 | – | 23,3 | – | – | 24,5 |
| Enceladus | 4,1 | 2,1 | 9,3 | – | 0,06 | 4,3 | – | – | – | – | 0,27 | 47,2 |
| Triton | 8,5 | 3,6 | 13,7 | 0,09 | 0,05 | 27,4 | – | – | – | – | – | 21,3 |
| Pluto | 4,2 | 1,4 | 15,8 | – | – | 7,5 | – | – | – | – | – | 25,5 |
| 67P | 11,2 | 11,1 | 1,5 | 0,08 | 0,35 | – | – | – | 0,07 | – | – | 1,7 |

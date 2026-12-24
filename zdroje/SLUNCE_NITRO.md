# Nitro Slunce: odkud jsou čísla a co je ilustrace (verze 3.1)

## Data
| Co | Pramen | Kde v aplikaci |
|---|---|---|
| Teplota, hustota, tlak, složení, opacita, výkon fúze podle hloubky | **Model S**, Christensen-Dalsgaard a kol. 1996, Science 272, 1286; soubor `fgong.l5bi.d.15`, https://users-phys.au.dk/~jcd/solar_models/ (staženo 17. 12. 2026) | `src/data/slunce_model.js` (72 uzlů, vyrábí `tools/data/slunce_model_build.py`, chyba interpolace do 0,91 %) |
| Vlastní kmity Slunce (zvuk) | síť BiSON, Broomhall a kol. 2009, MNRAS 396, L100 (stupeň 0–2, řád 14–27) | `src/audio/zvon.js`, zrychleno 100 000× |
| 170 000 let na cestu světla, krok 0,9 mm | Mitalas a Sills 1992, ApJ 401, 759; NASA | scénář P01, počítadlo skoků |
| Teplo se nitrem šíří ještě déle (3·10⁷ let) | Stix 2003, Solar Physics 212, 3 | panel 📚 u kapitoly Cesta ven |
| Granule 1 000 km a 20 minut, konvektivní vrstva 200 000 km | NASA MSFC Solar Physics | scénář P01, kresba zrn na Slunci |
| Deuterium čeká na třetí proton asi 1 s | Adelberger a kol. 2011, Rev. Mod. Phys. 83, 195 | mikroskop |
| Výkon člověka 83 W ve spánku, 120 W vsedě | OpenStax College Physics, tab. 7.5 | srovnání 1,3 W na litr |

Všechna čísla, která průvodkyně v P01 říká, přepočítává z modelu zkouška `npm run test:pribehy` (17 tvrzení s mezemi).

## Co je ilustrace
- **Barvy a tvary plynu uvnitř.** Vnitřek Slunce je neprůhledný a svítí hlavně rentgenově. Proudění v řezu a kolem kamery je
  vlastní výpočet jednoduché vrstvy tekutiny hřáté zdola (Rayleighova–Bénardova konvekce): řez Sluncem ve 2D (Ra = 2·10⁸,
  Pr = 1, `tools/data/konvekce/konvekce.c`), pohled zevnitř od 24. 12. 2026 ve 3D (Ra = 10⁷, Pr = 1, síť 256 × 256 × 64,
  poměr stran 4 : 1, čas 10 volných pádů, `konvekce3d.c`); jas ukazuje odchylku od střední teploty dané hloubky. Skutečná
  vrstva je stlačitelná, nahoře mnohem řidší než dole a proudění je v ní o mnoho řádů bouřlivější. Data pohledu zevnitř jsou
  jeden okamžik výpočtu; pohyb se v aplikaci napodobuje posunem vzorku po proudu (horký plyn nahoru, chladný dolů).
- **Chvění povrchu** je přehnané (skutečné výchylky jsou stovky metrů až kilometry z 696 000 km) a jeho vzor je součet
  několika kruhových vln; modrá a červená znamenají pohyb k nám a od nás jako na snímcích z SOHO.
- **Mikroskop:** velikosti a vzdálenosti protonů nejsou v měřítku, čekání je zrychlené.
- **Zlatá nit** je opravdová náhodná procházka s exponenciálním rozdělením kroků, jen kroky jsou zvětšené a klubko se
  drží v záběru.
- **Stínohra** jsou vlastní kresby. Věstonická venuše podle fotografie originálu (šikmé štěrbiny očí, rýha na bocích), soška a ruce
  ve stejném měřítku (soška 11 cm). Galileo promítá Slunce na papír: tak skvrny v roce 1612 skutečně kreslil.

## Přehrát výpočet proudění
```sh
gcc -O3 -march=native -ffast-math -fopenmp tools/data/konvekce/konvekce.c -o /tmp/konvekce -lm && /tmp/konvekce /tmp/S.raw 188   # asi 4 min
python3 tools/data/konvekce/balit.py /tmp/S.raw 62      # → dist/nitro/konvekce_0–3.webp (741 kB)
gcc -O3 -march=native -ffast-math -fopenmp tools/data/konvekce/konvekce3d.c -o /tmp/k3 -lm && /tmp/k3 /tmp/b 1e7 12 10 2   # asi 6 min
python3 tools/data/konvekce/balit3d.py /tmp/b_00.raw 86 # → dist/nitro/varic.webp (756 kB)
```

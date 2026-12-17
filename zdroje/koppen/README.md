# Köppen-Geigerova klasifikace podnebí (3.0b)

Zdroj: H. E. Beck, N. E. Zimmermann, T. R. McVicar, N. Vergopolan, A. Berg, E. F. Wood (2018): *Present and future
Köppen-Geiger climate classification maps at 1-km resolution.* Scientific Data 5:180214, doi:10.1038/sdata.2018.214,
licence CC BY 4.0. Data: figshare doi:10.6084/m9.figshare.6396959 (soubor Beck_KG_V1.zip, staženo 17. 12. 2026),
mapa `Beck_KG_V1_present_0p083.tif` (1980–2016, 1/12 stupně).

V aplikaci: `dist/krajina/koppen.png` (2160 × 1080, hodnota pixelu = číslo třídy podle `legend.txt`), vyrobeno
`tools/data/koppen.py` (2 × 2 → 1, nejčastější třída pevniny). Slouží jen k výběru skladby lesa v krajině Země
(`src/render/stromy.js`).

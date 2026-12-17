#!/usr/bin/env python3
"""Köppen-Geigerova klasifikace podnebí pro stromy v krajině (3.0b).

Zdroj: Beck, H. E., Zimmermann, N. E., McVicar, T. R., Vergopolan, N., Berg, A., Wood, E. F. (2018): Present and future
Köppen-Geiger climate classification maps at 1-km resolution. Scientific Data 5:180214, CC BY 4.0;
soubor Beck_KG_V1.zip z figshare (https://doi.org/10.6084/m9.figshare.6396959), mapa Beck_KG_V1_present_0p083.tif (1980–2016).
Výstup: dist/krajina/koppen.png – 2160 × 1080 (1/6 stupně), šedotón, hodnota = číslo třídy 0–30 (0 moře, viz zdroje/koppen/legend.txt).
Použití: python3 -I tools/data/koppen.py /tmp/kg/Beck_KG_V1_present_0p083.tif
"""
import os, sys
import numpy as np
from PIL import Image

src = sys.argv[1] if len(sys.argv) > 1 else '/tmp/kg/Beck_KG_V1_present_0p083.tif'
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
a = np.asarray(Image.open(src))
assert a.shape == (2160, 4320), a.shape
# 2 × 2 → 1: nejčastější nenulová třída (u pobřeží nevyhraje moře nad pevninou, pokud tam pevnina je)
b = a.reshape(1080, 2, 2160, 2).transpose(0, 2, 1, 3).reshape(1080, 2160, 4)
out = np.zeros((1080, 2160), np.uint8)
for v in range(1, 31):
    cnt = (b == v).sum(axis=2)
    best = (b == out[..., None]).sum(axis=2) * (out > 0)
    out = np.where(cnt > best, v, out)
os.makedirs(os.path.join(REPO, 'dist', 'krajina'), exist_ok=True)
p = os.path.join(REPO, 'dist', 'krajina', 'koppen.png')
Image.fromarray(out, 'L').save(p, optimize=True)
print(p, os.path.getsize(p), 'B', 'tříd', len(np.unique(out)))

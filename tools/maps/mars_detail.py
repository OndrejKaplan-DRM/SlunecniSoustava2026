#!/usr/bin/env python3
"""Dlaždice detailu půdy Marsu z fotografie NASA (3.0b, Ondřej 17. 12.: „podívej se na fotku Marsu a udělej z toho vzorky“).

Zdroj: NASA/JPL-Caltech/MSSS, PIA25175 „Curiosity Finds Gator-Back Rocks on Greenheugh“ (images.nasa.gov, ~large.jpg).
Popředí snímku (štěrk a ploché úlomky 1–3 m od vozítka) se natáhne svisle (zkrácení perspektivou ~2,4×), převede na jas
kolem průměru 0,5 a sešije do navazující dlaždice 512 × 512 (prolnutí posunuté kopie přes okraje).
Výstup: dist/krajina/mars_det.webp. Použití: python3 -I tools/maps/mars_detail.py /tmp/marsfoto/PIA25175.jpg
"""
import os, sys
import numpy as np
from PIL import Image

src = sys.argv[1] if len(sys.argv) > 1 else '/tmp/marsfoto/PIA25175.jpg'
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
im = Image.open(src).convert('RGB')
W, H = im.size  # 1920 × 1094
# popředí vlevo dole (štěrk, úlomky), bez černých okrajů mozaiky
box = (60, int(H * 0.70), 60 + 760, int(H * 0.70) + 250)
c = im.crop(box).resize((760, 640), Image.LANCZOS)  # svisle ×2,56
a = np.asarray(c, np.float64)
lum = a @ np.array([0.2126, 0.7152, 0.0722])
# odstranit pozvolný přechod jasu (osvětlení snímku), ponechat zrnitost
from PIL import ImageFilter
bl = np.asarray(Image.fromarray(np.clip(lum, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(60)), np.float64)
rel = lum / np.maximum(bl, 1.0)
# navazující dlaždice: přesah 96 px na konci se prolne se začátkem (vodorovně i svisle) – bez švu, uvnitř fotografie beze změny
n, B = 512, 96
rel = rel[16 : 16 + n + B, 76 : 76 + n + B]
xr = np.arange(B) / B
t = rel[:, :n].copy()
t[:, :B] = rel[:, :B] * xr[None, :] + rel[:, n : n + B] * (1 - xr[None, :])
t2 = t[:n, :].copy()
t2[:B, :] = t[:B, :] * xr[:, None] + t[n : n + B, :] * (1 - xr[:, None])
t = t2
t = 0.5 * t / t.mean()
t = np.clip((t - 0.5) * 1.15 + 0.5, 0, 1)
out = os.path.join(REPO, 'dist', 'krajina', 'mars_det.webp')
g = (t * 255 + 0.5).astype(np.uint8)
Image.fromarray(np.stack([g, g, g], -1), 'RGB').save(out, quality=88, method=6)
print(out, os.path.getsize(out), 'B, průměr', round(float(t.mean()), 3), 'sm. odch.', round(float(t.std()), 3))

#!/usr/bin/env python3
"""Textura stromu do WebP: barva se z neprůhledných míst rozlije do průhledných (okraje listů a zmenšeniny by jinak tmavly),
potom zmenšení na čtverec. python3 -I tools/krajina/stromy/rozlij.py <vstup.png> <výstup.webp> <strana nebo 0>"""
import sys

import cv2
import numpy as np
from PIL import Image

vstup, vystup, strana = sys.argv[1], sys.argv[2], int(sys.argv[3])
a = np.asarray(Image.open(vstup).convert("RGBA")).astype(np.float32)
rgb, al = a[..., :3], a[..., 3] / 255
if al.min() > 0.99:
    im = Image.fromarray(rgb.astype(np.uint8))
    if strana:
        im = im.resize((strana, strana), Image.LANCZOS)
    im.save(vystup, quality=84, method=6)
    sys.exit()
v = (al > 0.6).astype(np.float32)
bar, vah = rgb * v[..., None], v.copy()
vysl, hot = bar.copy(), v.copy()
for s in (1.5, 3, 6, 12, 24, 48, 96):
    b, w = cv2.GaussianBlur(bar, (0, 0), s), cv2.GaussianBlur(vah, (0, 0), s)
    n = (hot < 0.5) & (w > 1e-3)
    vysl[n] = b[n] / w[n][:, None]
    hot[n] = 1
vysl[hot < 0.5] = rgb[v > 0.5].mean(0)
if strana:
    vysl = cv2.resize(vysl, (strana, strana), interpolation=cv2.INTER_AREA)
    al = cv2.resize(al, (strana, strana), interpolation=cv2.INTER_AREA)
o = np.dstack([np.clip(vysl, 0, 255), np.clip(al * 255, 0, 255)]).astype(np.uint8)
Image.fromarray(o, "RGBA").save(vystup, quality=86, method=6, exact=True)
print("průměr barvy listí", vysl[al > 0.6].mean(0).round(0).tolist())

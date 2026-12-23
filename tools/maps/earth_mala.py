#!/usr/bin/env python3
"""Malá mapa Země (dist/maps/earth.webp, 2048 × 1024) zmenšením velké (dist/maps/hi/earth.webp, NASA Blue Marble).

Verze 3.2: původní malá mapa měla fialový prales a telefon jinou nenačítá; po načtení velké se barvy skokem změnily.
Růžový nádech hor a pouští (zelená níž než průměr červené a modré) srovnává stejný výpočet jako ve shaderu
(BODY_FS, větev Země) – je jednorázový: na srovnané barvě už nic nemění.
Použití: python3 -I tools/maps/earth_mala.py [výstup.webp]"""
import os
import sys

import cv2
import numpy as np
from PIL import Image

KOREN = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'dist', 'maps')
W, H = 2048, 1024


def linearne(x):
    return np.where(x <= 0.04045, x / 12.92, ((x + 0.055) / 1.055) ** 2.4)


def srgb(x):
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - 0.055)


def bez_nadechu(L, pevnina):
    """L = lineární BGR, pevnina 0–1."""
    b, g, r = L[..., 0], L[..., 1], L[..., 2]
    m = np.maximum(0, 0.5 * (r + b) - g) * pevnina
    return np.dstack([np.maximum(b - 1.15 * m, 0.4 * b), g + 0.55 * m, r - 0.1 * m])


if __name__ == '__main__':
    velka = cv2.imread(os.path.join(KOREN, 'hi', 'earth.webp'))
    more = cv2.imread(os.path.join(KOREN, 'earth_aux.webp'))[..., 1].astype(np.float32) / 255
    L = cv2.resize(linearne(velka.astype(np.float32) / 255), (W, H), interpolation=cv2.INTER_AREA)
    more = cv2.resize(more, (W, H), interpolation=cv2.INTER_AREA)
    o = (srgb(bez_nadechu(L, 1 - more)) * 255 + 0.5).astype(np.uint8)
    cil = sys.argv[1] if len(sys.argv) > 1 else os.path.join(KOREN, 'earth.webp')
    Image.fromarray(o[..., ::-1]).save(cil, quality=88, method=6)
    print(cil, os.path.getsize(cil), 'B')

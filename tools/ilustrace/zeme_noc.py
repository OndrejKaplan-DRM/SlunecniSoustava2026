"""Noční Země z kosmu pro P16 (kostka cukru): světla měst podle družicové mapy NASA Black Marble 2016 (dist/maps/hi/
earth_lights.webp), pevniny v měsíčním světle z Blue Marble (earth.webp) a tenká vrstva ovzduší. Pravoúhlé promítání, střed
STRED – stejný úhel používá src/render/pribehy/atom_dotek.js pro body lidí. Jen numpy a OpenCV, bez Blenderu, asi 5 s.
Použití: python3 tools/ilustrace/zeme_noc.py <výstup.png> [šířka]"""
import os
import sys

import cv2
import numpy as np

MAPY = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'dist', 'maps', 'hi')
STRED = (46.0, 24.0)  # délka a šířka uprostřed kotouče, °
OKRAJ = 1.12  # kolik poloměrů Země je od středu k hraně obrazu
D2R = np.pi / 180


def vzorek(jm, lon, lat):
    a = cv2.imread(os.path.join(MAPY, jm), cv2.IMREAD_COLOR)
    h, w = a.shape[:2]
    # dvojnásobné zmenšení mapy odpovídá velikosti kotouče (žádné třpytění)
    while w > 8 * lon.shape[1]:
        a = cv2.resize(a, (w // 2, h // 2), interpolation=cv2.INTER_AREA)
        h, w = a.shape[:2]
    x = ((lon / 360 + 0.5) % 1) * w - 0.5
    y = (0.5 - lat / 180) * h - 0.5
    return cv2.remap(a, x.astype(np.float32), y.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP).astype(np.float32) / 255


def main(ven, W=1400):
    S = W * 2
    y, x = np.mgrid[0:S, 0:S].astype(np.float32)
    X, Y = (x + 0.5 - S / 2) / (S / 2) * OKRAJ, -(y + 0.5 - S / 2) / (S / 2) * OKRAJ
    r2 = X * X + Y * Y
    Z = np.sqrt(np.maximum(1 - r2, 0))
    l0, f0 = STRED[0] * D2R, STRED[1] * D2R
    # z pohledu do zeměpisných souřadnic
    lat = np.arcsin(np.clip(Y * np.cos(f0) + Z * np.sin(f0), -1, 1))
    lon = l0 + np.arctan2(X, Z * np.cos(f0) - Y * np.sin(f0))
    lon, lat = lon / D2R, lat / D2R
    sv = vzorek('earth_lights.webp', lon, lat).max(2)
    den = vzorek('earth.webp', lon, lat)[..., ::-1]
    uvn = np.clip((1 - np.sqrt(r2)) * S / 2 / OKRAJ / 1.5, 0, 1)[..., None]
    # měsíční světlo zleva shora: modré, slabé, oceán skoro černý
    L = np.array((-0.55, 0.5, 0.67))
    osv = np.clip(X * L[0] + Y * L[1] + Z * L[2], 0, 1)[..., None]
    jas = (den @ np.array((0.3, 0.55, 0.15), np.float32))[..., None]
    zem = np.minimum(0.65 * den + 0.35 * jas, 0.62) ** 1.6 * np.array((0.10, 0.17, 0.34)) * (0.16 + 1.15 * osv**1.2)
    # světla: jádra měst bílá, předměstí oranžová
    s = np.clip(sv - 0.03, 0, 1)[..., None]
    zar = cv2.GaussianBlur(s[..., 0], (0, 0), S / 420)[..., None]
    siroka = cv2.GaussianBlur(s[..., 0], (0, 0), S / 110)[..., None]
    mesta = (s**1.15) * np.array((1.9, 1.35, 0.72)) + (s**3.2) * np.array((1.4, 1.6, 1.7)) + zar * np.array((0.62, 0.32, 0.10)) + siroka * np.array((0.26, 0.12, 0.035))
    ob = np.clip(Z * 3.2, 0, 1)[..., None]  # u okraje se světla ztrácejí ve vzduchu
    o = (zem + mesta * (0.25 + 0.75 * ob)) * uvn
    # ovzduší: uvnitř jemný modrý závoj k okraji, venku tenký lem
    ro = np.sqrt(r2)[..., None]
    zav = np.where(ro < 1, np.exp(-np.clip(1 - ro, 0, 1) / 0.035), np.exp(-(ro - 1) / 0.011))
    sm = (0.30 + 0.70 * np.clip((X * L[0] + Y * L[1]) / np.maximum(np.sqrt(r2), 1e-3) * 0.5 + 0.5, 0, 1))[..., None]
    o = o + zav * sm * np.array((0.10, 0.27, 0.62)) * 0.85
    o = 1 - np.exp(-o * 1.35)
    o = np.where(o <= 0.0031308, 12.92 * o, 1.055 * np.maximum(o, 1e-9) ** (1 / 2.4) - 0.055)
    # alfa: kotouč plný, venku jen lem
    a = np.maximum(uvn, np.where(ro >= 1, np.clip(o.max(2, keepdims=True) * 1.15, 0, 1), 1))
    o = np.where(a > 1e-3, o / np.maximum(np.where(ro >= 1, a, 1), 1e-3), 0)
    q = np.dstack([np.clip(o[..., ::-1], 0, 1), a]).astype(np.float32)
    q = cv2.resize(q, (W, W), interpolation=cv2.INTER_AREA)
    cv2.imwrite(ven, (q * 255 + 0.5).astype(np.uint8))
    print(ven, W, 'střed', STRED, 'poloměr v obraze', 0.5 / OKRAJ)


if __name__ == '__main__':
    main(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1400)

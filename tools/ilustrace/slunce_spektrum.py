#!/usr/bin/env python3
"""Skutečné spektrum Slunce jako obraz (P17, konec dílu): duha od fialové po červenou nařezaná na řádky pod sebou, tmavé čáry jsou
podpisy prvků. Data: Wallace, Hinkle, Livingston, Davis 2011 (Kitt Peak, NSO), tok celého kotouče očištěný o čáry zemského ovzduší,
https://nispdata.nso.edu/ftp/pub/Wallace_2011_solar_flux_atlas/ (sptr.reg2, reg3, reg4: vlnočet ve vakuu, zbytkový tok).
Barvy a rozložení řádků vlastní, vzor uspořádání: echelle spektrogramy (nejdelší vlny nahoře, v řádku zleva doprava rostou).
Spuštění: python3 -I tools/ilustrace/slunce_spektrum.py <složka s daty> <výstup.png> <šířka> <výška> <řádků> [od nm] [do nm]"""
import math, sys
import cv2
import numpy as np

slozka, ven = sys.argv[1:3]
W, H, N = map(int, sys.argv[3:6])
OD, DO = (float(sys.argv[6]), float(sys.argv[7])) if len(sys.argv) > 7 else (391.0, 699.0)


def vzduch(vak):
    """vakuum → vzduch v nm (Ciddor 1996, jako v převodech SDSS/VALD)"""
    s = (1e3 / vak) ** 2
    n = 1 + 0.05792105 / (238.0185 - s) + 0.00167917 / (57.362 - s)
    return vak / n


lam, tok = [], []
for f, do in (('sptr.reg4', 2), ('sptr.reg3', 2), ('sptr.reg2', 2)):
    a = np.loadtxt(f'{slozka}/{f}')
    t = a[:, 1].copy()
    if a.shape[1] > 3:
        # sloupce: vlnočet, Slunce bez zemského ovzduší, propustnost ovzduší, měřený tok; nad 20 140 cm⁻¹ se neopravovalo (nuly)
        bez = (a[:, 2] == 0) & (f == 'sptr.reg3')
        t[bez] = a[bez, 3]
        ok = bez | ((a[:, 2] > 0.3) & (t > 0.004))  # kde ovzduší skoro nic nepustí, oprava neplatí
        # pás zemského kyslíku 686,6–692 nm: oprava tam zůstala neúplná, bereme jen klidnou hladinu Slunce mezi čarami
        w = vzduch(1e7 / a[:, 0])
        ok &= ~((w > 686.6) & (w < 692) & ~(t > 0.93))
        a, t = a[ok], t[ok]
    lam.append(vzduch(1e7 / a[:, 0]))
    tok.append(t)
# oblasti se překrývají: každá platí jen po svůj konec
M = [(0, 449.0), (449.0, 572.0), (572.0, 1000.0)]
L = np.concatenate([l[(l >= a) & (l < b)] for l, (a, b) in zip(lam, M)])
F = np.concatenate([t[(l >= a) & (l < b)] for l, t, (a, b) in zip(lam, tok, M)])
i = np.argsort(L)
L, F = L[i], F[i]
S = np.concatenate([[0], np.cumsum((F[1:] + F[:-1]) / 2 * np.diff(L))])  # součet toku, aby se úzké čáry při zmenšení neztratily


def g3(x, a, m, s1, s2):
    return a * np.exp(-0.5 * ((x - m) * np.where(x < m, s1, s2)) ** 2)


def barva(l):
    """vlnová délka → lineární sRGB (Wyman 2013), co je mimo rozsah obrazovky, se zbělí a ořízne; modrá v červené části pryč"""
    ln, l = l, np.clip(l, 412, 645)  # za krajem platnosti přiblížení drží odstín
    x = g3(l, 0.362, 442.0, 0.0624, 0.0374) + g3(l, 1.056, 599.8, 0.0264, 0.0323) + g3(l, -0.065, 501.1, 0.0490, 0.0382)
    y = g3(l, 0.821, 568.8, 0.0213, 0.0247) + g3(l, 0.286, 530.9, 0.0613, 0.0322)
    z = g3(l, 1.217, 437.0, 0.0845, 0.0278) + g3(l, 0.681, 459.0, 0.0385, 0.0725)
    c = np.stack([3.2406 * x - 1.5372 * y - 0.4986 * z, -0.9689 * x + 1.8758 * y + 0.0415 * z, 0.0557 * x - 0.204 * y + 1.057 * z], -1)
    c = np.maximum(0, c - np.minimum(0, c.min(-1, keepdims=True)) * 0.55)
    c[..., 2] *= np.clip((600 - l) / 30, 0, 1)
    c /= c.max(-1, keepdims=True)
    sila = np.clip((ln - 374) / 34, 0, 1) ** 0.7 * np.clip((724 - ln) / 46, 0, 1) ** 0.8 * (0.82 + 0.18 * np.clip(y, 0, 1))
    return c * sila[..., None]


krok = (DO - OD) / N
rh = H / N
obr = np.zeros((H, W, 3), np.float32)
for r in range(N):
    # řádek r shora: nejdelší vlny nahoře
    a = DO - (r + 1) * krok
    h = a + np.arange(W + 1) / W * krok
    s = np.interp(h, L, S)
    f = np.clip(np.diff(s) / np.diff(h), 0, 1.05)
    c = barva((h[1:] + h[:-1]) / 2) * (f ** 1.35)[:, None]
    y0, y1 = round(r * rh), round((r + 1) * rh)
    n = y1 - y0
    for y in range(y0, y1):
        u = (y - y0 + 0.5) / n
        # řádky oddělené tenkou tmavou mezerou, uprostřed nejjasnější
        v = np.clip(min(u, 1 - u) / 0.13, 0, 1) ** 0.8 * (0.86 + 0.14 * math.sin(math.pi * u))
        obr[y] = c * v
# jemná záře jako na fotografické desce
zar = cv2.GaussianBlur(obr, (0, 0), W / 260)
obr = np.clip(obr * 0.93 + zar * 0.16, 0, 1)
srgb = np.where(obr <= 0.0031308, obr * 12.92, 1.055 * obr ** (1 / 2.4) - 0.055)
cv2.imwrite(ven, np.round(srgb[..., ::-1] * 255).astype(np.uint8))
hl = lambda x: np.interp(x, L, F)
print(ven, W, H, f'řádků {N} po {krok:.4f} nm; kontrola toku:', {n: round(float(np.interp(np.linspace(x - 0.03, x + 0.03, 61), L, F).min()), 3) for n, x in (('Halfa', 656.28), ('Hbeta', 486.13), ('D1', 589.592), ('D2', 588.995), ('b1', 518.36), ('K', 393.366), ('H', 396.847), ('E2', 527.04), ('klid 655,0', 655.0))})

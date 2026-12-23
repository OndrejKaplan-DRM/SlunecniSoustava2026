#!/usr/bin/env python3
"""Zrna Slunce (granulace) ze skutečného filmu dalekohledu Daniela K. Inouye (3.2).

Vstup: DKIST-First-Light-MZ-fullFOV-loop_4K-H264.mp4 (NSO/NSF/AURA, CC BY 4.0), 10. 12. 2019 19:24–19:34 UT, 705 nm,
pole 36 500 × 36 500 km. Stáhnout: https://nso.edu/telescopes/dkist/first-light-full-field-movie/
Výstup: dist/nitro/granule_0..3.webp – 16 snímků 1024 × 1024 (4 v každém souboru, 2 × 2) po ~28 s, jen jas, dlaždice
navazuje na všech čtyřech stranách a smyčka se zavírá prolnutím.
  python3 -I tools/slunce/granulace.py <film.mp4> <výstupní složka> [strana dlaždice]
"""
import subprocess
import sys

import cv2
import numpy as np

SRC, OUT = sys.argv[1], sys.argv[2]
N = int(sys.argv[3]) if len(sys.argv) > 3 else 1024
KROK, SNIMKU, PRESAH = 7, 16, 0.14  # každý 7. snímek (28 s), 16 snímků smyčky, přesah dlaždice pro napojení


def film(kolik):
    """jas snímků jako uint8 (kolik, H, H): střední čtverec bez černých okrajů"""
    H = 2160
    p = subprocess.Popen(
        ['ffmpeg', '-v', 'error', '-i', SRC, '-frames:v', str(kolik), '-vf', f'crop={H}:{H}', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'],
        stdout=subprocess.PIPE,
    )
    o = []
    while len(o) < kolik:
        b = p.stdout.read(H * H * 3)
        if len(b) < H * H * 3:
            break
        im = np.frombuffer(b, np.uint8).reshape(H, H, 3)
        # obraz je obarvený podle jasu: jas = součet složek (modrá roste jen v nejsvětlejších bodech)
        g = cv2.transform(im, np.array([[0.34, 0.33, 0.33]], np.float32))
        o.append(cv2.resize(g, (M, M), interpolation=cv2.INTER_AREA))
    p.kill()
    return o


def rovnej(g):
    """stejná rozjasněnost po ploše a stejný kontrast (film kolísá s chvěním vzduchu)"""
    f = g.astype(np.float32) / 255
    lo = cv2.GaussianBlur(f, (0, 0), M / 14)
    f = f - lo
    return f / (f.std() + 1e-6)


def rez(d):
    """svislý řez s nejmenším rozdílem (dynamické programování) v přesahu; d = (h, w) rozdíly"""
    h, w = d.shape
    c = d.copy()
    for y in range(1, h):
        a = c[y - 1]
        m = np.minimum(a, np.minimum(np.r_[1e9, a[:-1]], np.r_[a[1:], 1e9]))
        c[y] += m
    x = int(np.argmin(c[-1]))
    p = np.zeros(h, int)
    for y in range(h - 1, -1, -1):
        p[y] = x
        if y:
            a = c[y - 1]
            k = [q for q in (x - 1, x, x + 1) if 0 <= q < w]
            x = min(k, key=lambda q: a[q])
    return p


def navaz(F, osa):
    """vodorovné (osa 1) nebo svislé (osa 0) napojení: konec dlaždice přejde řezem do jejího začátku"""
    if osa == 0:
        return navaz(F.transpose(0, 2, 1), 1).transpose(0, 2, 1)
    n, h, w = F.shape
    o = w - N
    L, R = F[:, :, :o], F[:, :, w - o :]  # začátek a přesah za koncem
    d = ((L - R) ** 2).mean(0)
    d = cv2.GaussianBlur(d, (0, 0), 1.6)
    d[:, :8] += 99  # řez nesmí ležet na kraji přesahu, jinak zůstane vidět hrana
    d[:, -8:] += 99
    p = rez(d)
    x = np.arange(o)[None, :]
    m = 1 / (1 + np.exp(-(x - p[:, None]) / 1.7))  # 0 = přesah z konce, 1 = začátek
    G = F[:, :, : w - o].copy()
    G[:, :, :o] = R * (1 - m) + L * m
    return G


M = int(round(N * (1 + PRESAH)))
S = film(KROK * (SNIMKU + 4) + 2)
F = np.stack([rovnej(g) for g in S])
print('snímků', len(F), F.shape)
K = 4  # poslední čtyři snímky smyčky se prolnou do začátku
T0 = KROK * K
V = []
for i in range(SNIMKU):
    a = F[T0 + KROK * i]
    if i >= SNIMKU - K:
        w = (i - (SNIMKU - K) + 1) / (K + 1)
        b = F[KROK * (i - (SNIMKU - K))]
        a = a * (1 - w) + b * w
        a = a / np.sqrt((1 - w) ** 2 + w**2 + 2 * w * (1 - w) * float((F[T0 + KROK * i] * b).mean()))
    V.append(a)
V = np.stack(V)
V = navaz(V, 1)
V = navaz(V, 0)
assert V.shape == (SNIMKU, N, N), V.shape
# rozložení jasu: mezery tmavé, zrna světlá, jasné magnetické body zůstanou nejsvětlejší; střed 0,5
V = V / V.std()
lo, hi = np.percentile(V, 0.15), np.percentile(V, 99.93)
print('rozsah', lo, hi, 'průměr v obraze', (0 - lo) / (hi - lo))
U = np.clip((V - lo) / (hi - lo), 0, 1)
U8 = (U * 255 + 0.5).astype(np.uint8)
print('průměr', U8.mean() / 255, 'směrodatná odchylka', U8.std() / 255)
for k in range(4):
    a = np.block([[U8[k * 4], U8[k * 4 + 1]], [U8[k * 4 + 2], U8[k * 4 + 3]]])
    cv2.imwrite(f'{OUT}/granule_{k}.webp', a, [cv2.IMWRITE_WEBP_QUALITY, 74])
cv2.imwrite('/tmp/sun/dlazdice.png', np.block([[U8[0], U8[0]], [U8[0], U8[0]]]))
cv2.imwrite('/tmp/sun/casy.jpg', np.hstack([cv2.resize(U8[i][:512, :512], (300, 300), interpolation=cv2.INTER_AREA) for i in (0, 3, 6, 9, 12, 15)]))

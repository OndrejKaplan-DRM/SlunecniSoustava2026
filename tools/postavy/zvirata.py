#!/usr/bin/env python3
"""Zvířata příběhů (3.2): obrysy z PhyloPic (jen CC0 a volná díla) → pohyb ohýbáním obrazu po kostech → listy snímků.
  python3 tools/postavy/zvirata.py <složka SVG> <výstup> [jméno,…] [--list náhled.png]"""
import io
import json
import sys

import cairosvg
import cv2
import numpy as np
from PIL import Image


def obrys_svg(cesta, vyska, okraj=0.12, zrcadli=False):
    """maska obrysu o výšce těla `vyska` bodů s okrajem kolem"""
    im = Image.open(io.BytesIO(cairosvg.svg2png(url=cesta, output_height=vyska * 2))).convert('RGBA')
    m = np.array(im)[..., 3]
    ys, xs = np.where(m > 40)
    m = m[ys.min() : ys.max() + 1, xs.min() : xs.max() + 1]
    m = cv2.resize(m, (round(m.shape[1] * vyska / m.shape[0]), vyska), interpolation=cv2.INTER_AREA)
    o = int(vyska * okraj)
    m = np.pad(m, o)
    return m[:, ::-1] if zrcadli else m


class Ohyb:
    """ohýbání obrazu: každá kost = (kořen, konec, šířka vlivu, úhel); váha slábne se vzdáleností od úsečky.
    Zpětné mapování (malé úhly do ~20°)."""

    def __init__(self, m):
        self.m = m
        h, w = m.shape
        self.X, self.Y = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))

    def vaha(self, a, b, r, mek=0.6, nad=None):
        """1 na úsečce a–b, 0 dál než r; nad = y, nad kterým se vliv vytrácí"""
        a, b = np.array(a, np.float32), np.array(b, np.float32)
        d = b - a
        L = float(d @ d) + 1e-6
        t = np.clip(((self.X - a[0]) * d[0] + (self.Y - a[1]) * d[1]) / L, 0, 1)
        q = np.hypot(self.X - a[0] - t * d[0], self.Y - a[1] - t * d[1])
        v = np.clip((r - q) / (r * mek), 0, 1)
        v = v * v * (3 - 2 * v)
        if nad is not None:
            k = np.clip((self.Y - nad[0]) / (nad[1] - nad[0]), 0, 1)
            v = v * k * k * (3 - 2 * k)
        return v

    def snimek(self, kosti, posun=(0, 0)):
        """kosti = [(váha, střed, úhel° (+ po směru hodin v obraze), (dx, dy))]; bod výsledku se hledá v předloze o posun zpátky"""
        ux = np.full_like(self.X, posun[0])
        uy = np.full_like(self.Y, posun[1])
        for v, c, uh, t in kosti:
            a = np.radians(uh)
            x, y = self.X - c[0], self.Y - c[1]
            ux += v * (x * np.cos(a) - y * np.sin(a) - x + t[0])
            uy += v * (x * np.sin(a) + y * np.cos(a) - y + t[1])
        return cv2.remap(self.m, self.X - ux, self.Y - uy, cv2.INTER_LINEAR, borderValue=0)


V = {}


def sada(f):
    V[f.__name__] = f
    return f


def kv(u):
    """hladký krok nohy: polovina cyklu opora (rovnoměrně dozadu), polovina přenos dopředu se zdvihem → (posun −1…1, zdvih 0…1)"""
    u = u % 1
    if u < 0.62:
        return 1 - 2 * u / 0.62, 0.0
    w = (u - 0.62) / 0.38
    return -1 + 2 * (w * w * (3 - 2 * w)), np.sin(np.pi * w)


@sada
def mamut(n=24):
    """mamut srstnatý (Kamil S. Jaron, CC0): kráčí doleva, chobot se kývá, srst na břiše se vlní"""
    O = Ohyb(obrys_svg(f'{SVG}/mamut2.svg', 420, 0.1))
    h, w = O.m.shape
    noha = lambda x0, x1, y0: O.vaha(((x0 + x1) / 2, y0 + 60), ((x0 + x1) / 2, h), (x1 - x0) * 0.95, 0.5, (y0, y0 + 95))
    N = [(noha(322, 402, 322), (365, 300), 0.25), (noha(480, 548, 330), (512, 300), 0.5), (noha(604, 668, 345), (632, 310), 0.0)]
    ch = [O.vaha((212, 225), (215, 440), 62, 0.45, (205, 300)), O.vaha((215, 300), (220, 440), 60, 0.45, (285, 370)), O.vaha((215, 370), (222, 440), 55, 0.45, (355, 420))]
    hl = O.vaha((170, 190), (300, 90), 190, 0.75) * np.clip((420 - O.X) / 150, 0, 1)
    br = O.vaha((410, 372), (600, 392), 46, 0.8)
    o = []
    for k in range(n):
        u = k / n
        K = []
        for v, c, f in N:
            s, z = kv(u + f)
            K.append((v, c, s * 7.5, (0, -z * 15)))
        for i, v in enumerate(ch):
            K.append((v, (214, 215 + 75 * i), 5.0 * np.sin(2 * np.pi * u - 0.7 * i), (0, 0)))
        K.append((hl, (330, 200), 1.1 * np.sin(2 * np.pi * u * 2 + 0.6), (0, 1.6 * np.sin(4 * np.pi * u))))
        K.append((br, (500, 350), 0, (4.0 * np.sin(2 * np.pi * u + O.X[0, 0]), 0)))
        o.append(O.snimek(K, (0, 1.6 * np.sin(4 * np.pi * u))))
    return dict(sn=o, w=w, h=h, zem=int(420 * 0.1) - 2, krok=4 * 7.5 / 57.3 * 150, doba=2.4)


if __name__ == '__main__':
    SVG, out = sys.argv[1], sys.argv[2]
    jen = sys.argv[3].split(',') if len(sys.argv) > 3 and not sys.argv[3].startswith('--') else list(V)
    nahled = sys.argv[sys.argv.index('--list') + 1] if '--list' in sys.argv else None
    try:
        M = json.load(open(f'{out}/postavy.json'))
    except FileNotFoundError:
        M = {}
    N = []
    for jm in jen:
        r = V[jm]()
        n = len(r['sn'])
        sl = min(n, max(1, 4096 // r['w']))
        rd = (n + sl - 1) // sl
        G = np.zeros((rd * r['h'], sl * r['w']), np.uint8)
        for i, m in enumerate(r['sn']):
            G[(i // sl) * r['h'] : (i // sl + 1) * r['h'], (i % sl) * r['w'] : (i % sl + 1) * r['w']] = m
        G = (np.round(G / 17) * 17).astype(np.uint8)
        cv2.imwrite(f'{out}/{jm}.webp', np.dstack([np.full_like(G, 2), np.full_like(G, 12), np.full_like(G, 43), G]), [cv2.IMWRITE_WEBP_QUALITY, 101])
        M[jm] = dict(w=r['w'], h=r['h'], n=n, sl=sl, zem=r['zem'], krok=round(r['krok'], 1), doba=r['doba'])
        print(jm, M[jm])
        N.append(np.hstack([255 - r['sn'][(k * n) // 4] for k in range(4)]))
    json.dump(M, open(f'{out}/postavy.json', 'w'), indent=0)
    if nahled:
        ww = max(a.shape[1] for a in N)
        cv2.imwrite(nahled, np.vstack([np.pad(a, ((0, 10), (0, ww - a.shape[1])), constant_values=255) for a in N]))

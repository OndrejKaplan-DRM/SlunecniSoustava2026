#!/usr/bin/env python3
"""Soustava 200 – skutečné pobřeží pro krajinu z povrchu (verze 3.3).

Z Natural Earth 1:10m (pevnina, malé ostrovy, jezera; volné dílo) spočítá vzdálenost od nejbližšího břehu: kladná na souši,
záporná na vodě, po 32 m do ±4,1 km, mřížka 16384 × 8192 (1,3 úhlové minuty; nad 60° šířky polovina a nad 75,5° čtvrtina sloupců).
Uloží jen čtverce 16 × 16 bodů, kterými břeh prochází nebo je blízko, a mapu čtverců (0 daleko na moři, 1 daleko na souši, 2 břeh moře,
3 břeh jezera, 4 daleko na jezeře). Čte to src/render/pobrezi.js.

Použití:
  python3 -I tools/krajina/pobrezi.py stahni /tmp/ne          # stáhne pět souborů GeoJSON z GitHubu nvkelso/natural-earth-vector
  python3 -I tools/krajina/pobrezi.py postav /tmp/ne          # dist/krajina/pobrezi.webp a src/data/pobrezi.json
"""
import ctypes, json, os, subprocess, sys, tempfile
import numpy as np

ZDE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(ZDE))
SOUBORY = ['ne_10m_land', 'ne_10m_minor_islands', 'ne_10m_lakes', 'ne_10m_lakes_europe', 'ne_10m_lakes_north_america']
W, H, B = 16384, 8192, 16      # mřížka a strana čtverce
JEDN, DOSAH = 32.0, 4064.0     # metrů na dílek, největší uložená vzdálenost
PASY = [(60, 1), (75.5, 2), (91, 4)]   # do které šířky (°) kolik sloupců mřížky slít do jednoho
SIRKA = 2048                   # šířka obrázku s čtverci


def stahni(kam):
    os.makedirs(kam, exist_ok=True)
    for f in SOUBORY:
        cil = f'{kam}/{f}.geojson'
        if not os.path.exists(cil):
            subprocess.run(['curl', '-sSf', '-m', '300', '-o', cil,
                            f'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/{f}.geojson'], check=True)
        print(f, os.path.getsize(cil), 'B')


def kruhy(cesta):
    """Všechny uzavřené čáry souboru jako pole [délka, šířka]."""
    for prvek in json.load(open(cesta))['features']:
        g = prvek['geometry']
        if not g:
            continue
        for mnoho in (g['coordinates'] if g['type'] == 'MultiPolygon' else [g['coordinates']]):
            for k in mnoho:
                a = np.asarray(k, dtype=np.float64)[:, :2]
                if len(a) > 3:
                    yield a


def maska(ks):
    """Bod mřížky uvnitř mnohoúhelníků (sudá–lichá pravidlo): průsečíky hran s řádky uzlů a střídání zleva doprava."""
    pr = np.zeros((H, W), np.uint8)
    df, dl = 180.0 / H, 360.0 / W
    for a in ks:
        x1, y1, x2, y2 = a[:-1, 0], a[:-1, 1], a[1:, 0], a[1:, 1]
        # řádek j má šířku 90 − (j + 0,5)·df; hrana ho protne, když leží mezi konci
        r1, r2 = (90.0 - y1) / df - 0.5, (90.0 - y2) / df - 0.5
        lo, hi = np.minimum(r1, r2), np.maximum(r1, r2)
        j0, j1 = np.ceil(lo).astype(int), np.ceil(hi).astype(int)
        n = np.maximum(0, j1 - j0)
        if not n.sum():
            continue
        e = np.repeat(np.arange(len(n)), n)
        j = np.concatenate([np.arange(p, q) for p, q in zip(j0[n > 0], j1[n > 0])])
        t = (j - r1[e]) / (r2[e] - r1[e])
        i = np.ceil((x1[e] + (x2[e] - x1[e]) * t + 180.0) / dl - 0.5).astype(int)
        ok = (j >= 0) & (j < H)
        i, j = np.clip(i[ok], 0, W), j[ok]
        ok = i < W
        np.bitwise_xor.at(pr, (j[ok], i[ok]), 1)
    return np.bitwise_xor.accumulate(pr, axis=1).astype(bool)


def usecky(ks):
    out = []
    for a in ks:
        s = np.concatenate([a[:-1], a[1:]], axis=1)
        # umělé hrany na okraji mapy (±180°, jižní pól) nejsou břeh
        um = ((np.abs(s[:, 0]) > 179.999) & (np.abs(s[:, 2]) > 179.999)) | ((s[:, 1] < -89.9) & (s[:, 3] < -89.9))
        out.append(s[~um])
    return np.concatenate(out)


def postav(odkud):
    zem, ost = [list(kruhy(f'{odkud}/{f}.geojson')) for f in SOUBORY[:2]]
    jez = [list(kruhy(f'{odkud}/{f}.geojson')) for f in SOUBORY[2:]]
    souse = maska(zem) | maska(ost)
    jezero = np.zeros_like(souse)
    for j in jez:
        jezero |= maska(j)
    pevnina = souse & ~jezero
    print('souš', round(float(souse.mean()), 4), 'jezera', round(float(jezero.mean()), 5))
    sm = usecky(zem + ost)
    sj = usecky([k for j in jez for k in j])
    seg = np.ascontiguousarray(np.concatenate([sm, sj]))
    typ = np.concatenate([np.zeros(len(sm), np.uint8), np.ones(len(sj), np.uint8)])
    d = np.full((H, W), 1e9, np.float32)
    t = np.zeros((H, W), np.uint8)
    with tempfile.TemporaryDirectory() as tmp:
        so = f'{tmp}/pobrezi.so'
        subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-shared', '-fPIC', '-o', so, f'{ZDE}/pobrezi.c', '-lm'], check=True)
        c = ctypes.CDLL(so)
        c.vzdal(seg.ctypes.data_as(ctypes.c_void_p), typ.ctypes.data_as(ctypes.c_void_p), ctypes.c_long(len(seg)), W, H,
                ctypes.c_double(DOSAH + JEDN), d.ctypes.data_as(ctypes.c_void_p), t.ctypes.data_as(ctypes.c_void_p))
    # znaménko podle masky, druh vody podle nejbližšího břehu
    v = (np.where(pevnina, 1, -1) * np.minimum(d, DOSAH)).astype(np.float32)
    bh, bw = H // B, W // B
    mapa = np.zeros((bh, bw), np.uint8)
    ctv = []
    for r in range(bh):
        la = abs(90 - (r + 0.5) * B * 180 / H)
        k = next(n for mez, n in PASY if la < mez)
        ra = slice(r * B, r * B + B)

        def ctverce(x):
            return x[ra].astype(np.float32).reshape(B, W // k, k).mean(-1).reshape(B, -1, B).swapaxes(0, 1)

        s, je, bl = ctverce(v), ctverce(t == 1), ctverce(jezero)
        blizko = np.abs(s) < DOSAH - JEDN
        ma = blizko.any((1, 2))
        jz = (je * blizko).sum((1, 2)) * 2 > blizko.sum((1, 2))
        mapa[r, :len(s)] = np.where(ma, np.where(jz, 3, 2), np.where(bl.mean((1, 2)) > 0.5, 4, np.where(s.mean((1, 2)) > 0, 1, 0)))
        ctv.append(np.clip(np.round(s[ma] / JEDN) + 128, 1, 255).astype(np.uint8))
    ctv = np.concatenate(ctv)
    n = len(ctv)
    na_radek = SIRKA // B
    im = np.full((-(-n // na_radek) * B, SIRKA), 128, np.uint8)
    for k in range(n):
        y, x = divmod(k, na_radek)
        im[y * B:y * B + B, x * B:x * B + B] = ctv[k]
    hlava = np.zeros((-(-bh * bw // SIRKA), SIRKA), np.uint8)
    hlava.reshape(-1)[:bh * bw] = mapa.reshape(-1)
    obr = np.concatenate([hlava, im])
    from PIL import Image
    cil = f'{REPO}/dist/krajina/pobrezi.webp'
    Image.fromarray(np.repeat(obr[..., None], 3, -1)).save(cil, lossless=True, quality=100, method=6, exact=True)
    json.dump({'W': W, 'H': H, 'B': B, 'm': JEDN, 'dosah': DOSAH, 'pasy': PASY, 'hlava': hlava.shape[0], 'n': int(n)},
              open(f'{REPO}/src/data/pobrezi.json', 'w'))
    print('čtverců', n, 'obrázek', obr.shape[::-1], os.path.getsize(cil), 'B')


if __name__ == '__main__':
    {'stahni': stahni, 'postav': postav}[sys.argv[1]](sys.argv[2])

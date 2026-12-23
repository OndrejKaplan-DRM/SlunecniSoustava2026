"""Panoramata oblačných moří (oblaka.c) do souborů aplikace: šedé WebP v dist/krajina a profil obzoru v src/data/more.json.

python3 -I tools/ilustrace/oblaka/zabal.py <složka s 0.raw…3.raw, v0.raw…v3.raw a rasy.raw> [planeta …]

  more_<id>_0…4.webp   světlo Slunce v pěti výškách (0,6° 4° 12° 30° 78°), odmocnina z L / 1,6
                       Každá rovina je roztažená na celý rozsah bajtu (meze v more.json): jemné stíny Uranu mají rozdíl
                       jen pár stupňů z 255 a komprese je bez roztažení změnila v kostky.
  more_<id>_k.webp     krytí, jen horní část panoramatu (níž je moře všude)
  more_<id>_v.webp     pod sebou: výhled na oblohu, barva, dálka (poloviční rozlišení)
  more_<id>_h0…4, _hv  pohled z výšky 8 km dolů (sestup): světlo; výhled na oblohu a barva (poloviční rozlišení)
  …_m<…>.webp          totéž v polovině pro telefony a úsporné třídy
  rasy_p.webp, rasy_v.webp   dlaždice řas: pásy a vlákna
"""
import json
import os
import sys

import cv2
import numpy as np

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
OUT, DATA = os.path.join(REPO, 'dist/krajina'), os.path.join(REPO, 'src/data/more.json')
ID = ['jupiter', 'saturn', 'uranus', 'neptune']


def uloz(jmeno, img, q):
    p = os.path.join(OUT, jmeno + '.webp')
    cv2.imwrite(p, img, [cv2.IMWRITE_WEBP_QUALITY, q])
    return os.path.getsize(p)


def vypln(p, w):
    """Kde oblak není, dostane bod hodnotu nejbližších oblaků – jinak by kolem věží vznikl tmavý lem."""
    out, hotovo = p * w, w.copy()
    vys = np.where(w > 0.02, p, 0).astype(np.float32)
    zbyva = w <= 0.02
    for r in (3, 9, 27, 81, 243):
        k = (2 * r + 1, 2 * r + 1)
        a = cv2.blur(cv2.copyMakeBorder(out, r, r, r, r, cv2.BORDER_WRAP), k)[r:-r, r:-r]
        b = cv2.blur(cv2.copyMakeBorder(hotovo, r, r, r, r, cv2.BORDER_WRAP), k)[r:-r, r:-r]
        ted = zbyva & (b > 1e-3)
        vys[ted] = (a / np.maximum(b, 1e-6))[ted]
        zbyva &= ~ted
    vys[zbyva] = float(np.median(p[w > 0.5]))
    return vys


def bajty(x, rng):
    """0–1 → 0–255 s náhodným zaokrouhlením (bez pruhů v plynulých přechodech)."""
    return np.clip(x * 255 + rng.random(x.shape, np.float32), 0, 255).astype(np.uint8)


def roztahni(x, w, meze):
    """Rovina roztažená na 0–255 podle svého rozsahu; do meze připíše dolní mez a rozpětí."""
    lo, hi = (float(q) for q in np.percentile(x[::3, ::3][w[::3, ::3] > 0.5], (0.03, 99.97)))
    lo, d = round(lo, 4), round(max(hi - lo, 0.02), 4)
    meze += [lo, d]
    return np.clip((x - lo) / d * 255 + 0.5, 0, 255).astype(np.uint8)


def planeta(k, slozka, data):
    p = os.path.join(slozka, f'{k}.raw')
    W = round((os.path.getsize(p) / 9) ** 0.5)  # 9 rovin × 4 bajty × W × W/4
    H = W // 4
    KV = H * 13 // 24  # řádky s krytím (níž je moře všude)
    a = np.memmap(p, np.float32, 'r', shape=(9, H, W))
    i = ID[k]
    w = np.array(a[0], np.float32)
    celkem = 0
    el = np.empty(H, np.float32)  # výška nad obzorem v řádku (stejný rozvrh jako oblaka.c)
    v = (np.arange(H) + 0.5) / H
    s = (v - 0.48) / 0.52
    el[:] = np.where(v < 0.48, 30 - 42 * v / 0.48, -12 - 45.5 * s - 32.5 * s * s)
    # profil obzoru po stupni azimutu (od Slunce): nejvyšší neprůhledné místo věže
    plne = w > 0.5
    # tenká vlákna kovadliny mají krytí, ale výpočet v nich světlo přeskočil (příspěvek kroku pod prahem): hodnotu jim dá okolí,
    # jinak jsou v obloze tmavé záplaty s ostrým okrajem
    ws = np.where(np.array(a[1]) + np.array(a[2]) > 1e-5, w, 0).astype(np.float32)
    obz = []
    for st in range(360):
        radek = plne[:, int(st * W / 360):int((st + 1) * W / 360)].mean(1) > 0.4
        obz.append(round(float(el[np.argmax(radek)]), 2))
    prum, r, rv, rh, rhv = [], [], [], [], []
    for n in range(5):
        L = vypln(np.array(a[4 + n], np.float32), ws)
        prum.append(round(float(np.median(L[el < -20])), 3))
        b = roztahni(np.sqrt(np.clip(L / 1.6, 0, 1)), ws, r)
        celkem += uloz(f'more_{i}_{n}', b, 86) + uloz(f'more_{i}_m{n}', cv2.resize(b, (W // 2, H // 2), interpolation=cv2.INTER_AREA), 82)
    b = np.clip(w[:KV] * 255 + 0.5, 0, 255).astype(np.uint8)
    celkem += uloz(f'more_{i}_k', b, 88) + uloz(f'more_{i}_mk', cv2.resize(b, (W // 2, KV // 2), interpolation=cv2.INTER_AREA), 84)
    dil = [cv2.resize(vypln(np.array(a[n], np.float32), ws), (W // 2, H // 2), interpolation=cv2.INTER_AREA) for n in (1, 2, 3)]
    w2 = cv2.resize(ws, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
    dil = [roztahni(np.clip(x, 0, 1), w2, rv) for x in dil]
    celkem += uloz(f'more_{i}_v', np.vstack(dil), 88)
    celkem += uloz(f'more_{i}_mv', np.vstack([cv2.resize(x, (W // 4, H // 4), interpolation=cv2.INTER_AREA) for x in dil]), 86)
    pv = os.path.join(slozka, f'v{k}.raw')
    if os.path.exists(pv):
        Wv = round((os.path.getsize(pv) / 9) ** 0.5)
        Hv = Wv // 4
        a = np.memmap(pv, np.float32, 'r', shape=(9, Hv, Wv))
        w = np.array(a[0], np.float32)
        for n in range(5):
            b = roztahni(np.sqrt(np.clip(vypln(np.array(a[4 + n], np.float32), w) / 1.6, 0, 1)), w, rh)
            # z výšky se letí jen pár vteřin: stačí nižší kvalita
            celkem += uloz(f'more_{i}_h{n}', b, 70) + uloz(f'more_{i}_mh{n}', cv2.resize(b, (Wv // 2, Hv // 2), interpolation=cv2.INTER_AREA), 66)
        dil = [cv2.resize(vypln(np.array(a[n], np.float32), w), (Wv // 2, Hv // 2), interpolation=cv2.INTER_AREA) for n in (1, 2)]
        w2 = cv2.resize(w, (Wv // 2, Hv // 2), interpolation=cv2.INTER_AREA)
        b = np.vstack([roztahni(np.clip(x, 0, 1), w2, rhv) for x in dil])
        celkem += uloz(f'more_{i}_hv', b, 78) + uloz(f'more_{i}_mhv', cv2.resize(b, (Wv // 4, Hv // 2), interpolation=cv2.INTER_AREA), 74)
    data[i] = {'L': prum, 'r': r, 'rv': rv, 'rh': rh, 'rhv': rhv, 'obz': obz}
    print(i, f'{celkem / 1e6:.2f} MB', 'L', prum, 'obzor', min(obz), max(obz))


def main():
    slozka, ktere = sys.argv[1], [int(x) for x in sys.argv[2:]]
    data = json.load(open(DATA)) if os.path.exists(DATA) else {}
    p = os.path.join(slozka, 'rasy.raw')
    if os.path.exists(p):
        r = np.fromfile(p, np.float32).reshape(2, 1024, 2048)
        rng = np.random.default_rng(5)
        print('řasy', uloz('rasy_p', bajty(r[0], rng), 80), uloz('rasy_v', bajty(r[1], rng), 80), 'B')
    for k in ktere or range(4):
        if os.path.exists(os.path.join(slozka, f'{k}.raw')):
            planeta(k, slozka, data)
    json.dump(data, open(DATA, 'w'), separators=(',', ':'))


main()

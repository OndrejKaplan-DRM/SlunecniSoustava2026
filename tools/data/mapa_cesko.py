#!/usr/bin/env python3
"""Noční mapa Česka pro P17 (elektrony 150 km od sebe): obrys z Natural Earth 1 : 10 mil. (volné dílo) a města nad 5 000 obyvatel
z GeoNames (CC BY 4.0). Výstup src/data/mapa_cesko.json: obrys [délka, šířka] v setinách stupně, města [délka, šířka, obyvatel v tisících].
Spuštění: python3 -I tools/data/mapa_cesko.py <ne_10m_admin_0_countries.geojson> <cities5000.zip>"""
import json, math, os, sys, zipfile

ne, gn = sys.argv[1:3]
KDE = (11.2, 19.6, 48.0, 51.5)


def zjednodus(b, mez):
    """Douglas–Peucker, mez ve stupních"""
    if len(b) < 3:
        return b
    (x0, y0), (x1, y1) = b[0], b[-1]
    L = math.hypot(x1 - x0, y1 - y0) or 1e-9
    k, d = max(((i, abs((x - x0) * (y1 - y0) - (y - y0) * (x1 - x0)) / L) for i, (x, y) in enumerate(b[1:-1], 1)), key=lambda q: q[1])
    return zjednodus(b[: k + 1], mez)[:-1] + zjednodus(b[k:], mez) if d > mez else [b[0], b[-1]]


zeme = json.load(open(ne, encoding='utf-8'))['features']
o = next(f for f in zeme if f['properties']['ADM0_A3'] == 'CZE')['geometry']['coordinates'][0]
p = len(o) // 2
obrys = zjednodus(o[: p + 1], 0.012)[:-1] + zjednodus(o[p:], 0.012)
mesta = []
with zipfile.ZipFile(gn).open('cities5000.txt') as f:
    for r in f.read().decode('utf-8').splitlines():
        q = r.split('\t')
        s, d, n = float(q[4]), float(q[5]), int(q[14])
        if KDE[0] < d < KDE[1] and KDE[2] < s < KDE[3] and n >= 5000:
            mesta.append([round(d, 2), round(s, 2), round(n / 1000)])
mesta.sort(key=lambda q: -q[2])
ven = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'data', 'mapa_cesko.json')
json.dump({'obrys': [[round(x, 2), round(y, 2)] for x, y in obrys], 'mesta': mesta}, open(ven, 'w'), separators=(',', ':'))
print(len(obrys), 'bodů obrysu,', len(mesta), 'měst,', os.path.getsize(ven), 'B', mesta[:4])

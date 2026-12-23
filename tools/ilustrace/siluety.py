"""Siluety z PhyloPic (jen CC0 a volná díla) → src/data/siluety.json: obrys v jednotkách výšky 1000, y dolů, zem = 0.
python3 tools/ilustrace/siluety.py <složka se svg>   (soubory a původ: zdroje/ILUSTRACE.md)"""
import json
import os
import sys

from shapely import affinity
from shapely.geometry import Polygon, box
from shapely.ops import unary_union
from svgelements import SVG, Path, Shape

D = sys.argv[1]
# jméno → (soubor, přesnost, odříznout spodek jako podíl výšky [kořeny], zrcadlit: všechno kouká doprava)
S = dict(
    savec=('morga', 1.6, 0, 1), brachio=('brachio', 1.6, 0, 1), diplo=('diplo', 2.0, 0, 1), trex=('trex', 1.8, 0, 1), tricer=('tricer', 1.8, 0, 1),
    kos=('kos', 1.6, 0, 0), archaeo=('archaeo', 2.2, 0, 0), ptero=('ptero', 2.4, 0, 1), acantho=('acantho', 2.0, 0, 1), eusth=('eusth', 2.0, 0, 1),
    anomal=('anomal2', 2.4, 0, 0), opabinia=('opabinia', 2.4, 0, 1), pikaia=('pikaia', 2.4, 0, 1), rybka=('myllo', 2.4, 0, 1), thrinax=('thrinax', 1.6, 0, 1),
    lystro=('lystro', 1.8, 0, 1), wiwaxia=('wiwaxia', 2.4, 0, 0), gorgon=('gorgon', 1.8, 0, 1), olenel=('olenel', 2.0, 0, 0), vauxia=('vauxia', 2.4, 0, 0),
    kaprad=('kaprad', 2.6, 0.12, 0), kaprad2=('kaprad2', 3.0, 0.22, 0), cykas=('cykas', 2.8, 0.17, 0), cykas3=('cykas3', 3.4, 0.36, 0), arau=('arau', 3.2, 0.36, 0), arau2=('arau2', 3.0, 0.27, 0),
    smrk=('smrk3', 2.4, 0.075, 0), smrk2=('smrk2', 2.6, 0.065, 0), preslicka=('preslicka', 2.6, 0.02, 0), krinoid=('krinoid', 2.6, 0.2, 0), charnia=('charnia', 2.4, 0, 0),
    goniat=('goniat', 2.4, 0, 1), nautil=('nautil', 2.4, 0, 1), jezek=('jezek', 2.6, 0, 0), lingula=('lingula', 2.6, 0, 0), plz=('plz', 2.0, 0, 1), spirif=('spirif', 2.0, 0, 0),
    pteran=('pteran', 2.0, 0, 1), hirun=('hirun', 2.0, 0, 1), cheiro=('cheiro', 2.0, 0, 1), houba=('houba', 2.0, 0, 0), dub=('dub', 2.4, 0, 0),
)
o = {}
for jm, (f, tol, rez, zrc) in S.items():
    P = None
    for e in SVG.parse(f'{D}/{f}.svg').elements():
        if not isinstance(e, Shape) or e.fill is None or str(e.fill) in ('None', '#ffffff'):
            continue
        for sp in Path(e).as_subpaths():
            b = []
            for q in Path(sp):
                n = 1 if type(q).__name__ in ('Line', 'Move', 'Close') else 9
                for i in range(1, n + 1):
                    p = q.point(i / n)
                    if p is not None:
                        b.append((p.x, p.y))
            if len(b) > 3:
                g = Polygon(b).buffer(0)
                P = g if P is None else P.symmetric_difference(g)
    x0, y0, x1, y1 = P.bounds
    if rez:
        P = P.intersection(box(x0, y0, x1, y1 - (y1 - y0) * rez))
        x0, y0, x1, y1 = P.bounds
    k = 1000 / (y1 - y0)
    P = affinity.affine_transform(P, [k * (-1 if zrc else 1), 0, 0, k, (x1 if zrc else -x0) * k, -y1 * k])
    P = P.simplify(tol)
    d, n = '', 0
    for g in getattr(P, 'geoms', [P]):
        if g.area < 160:
            continue
        for r in [g.exterior] + [i for i in g.interiors if Polygon(i).area > 120]:
            c = [(round(x), round(y)) for x, y in list(r.coords)[:-1]]
            d += 'M%d %d' % c[0]
            px, py = c[0]
            for x, y in c[1:]:
                if (x, y) != (px, py):
                    d += 'l%d %d' % (x - px, y - py)
                    n += 1
                px, py = x, y
            d += 'z'
    o[jm] = dict(w=round((x1 - x0) * k), d=d.replace(' -', '-'))
    print(jm, o[jm]['w'], n, len(d))
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'data', 'siluety.json')
json.dump(o, open(f, 'w'), separators=(',', ':'))
print(os.path.getsize(f))

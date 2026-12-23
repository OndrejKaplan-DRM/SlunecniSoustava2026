"""Budovy a ulice z OpenStreetMap (© přispěvatelé OpenStreetMap, licence ODbL) do metrů kolem zvoleného středu.
Vstup: soubory *.osm z api.openstreetmap.org/api/0.6/map?bbox=… ve složce; výstup: dict budovy, ulice, stromy."""
import glob
import math
import xml.etree.ElementTree as ET

import numpy as np
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import polygonize, unary_union


def nacti(slozka):
    N, W, R = {}, {}, {}
    for f in sorted(glob.glob(slozka + '/*.osm')):
        for e in ET.parse(f).getroot():
            t = {x.get('k'): x.get('v') for x in e.findall('tag')}
            if e.tag == 'node':
                N[e.get('id')] = (float(e.get('lon')), float(e.get('lat')), t)
            elif e.tag == 'way':
                W[e.get('id')] = ([x.get('ref') for x in e.findall('nd')], t)
            elif e.tag == 'relation':
                R[e.get('id')] = ([(x.get('type'), x.get('ref'), x.get('role')) for x in e.findall('member')], t)
    return N, W, R


class Mapa:
    def __init__(self, slozka, a, b):
        """a, b = zeměpisné souřadnice (délka, šířka) konců osy; osa +y míří od a k b, počátek uprostřed"""
        self.N, self.W, self.R = nacti(slozka)
        lo, la = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        self.k = (111320 * math.cos(math.radians(la)), 111200.0)
        self.o = (lo, la)
        d = np.array([(b[0] - a[0]) * self.k[0], (b[1] - a[1]) * self.k[1]])
        self.delka = float(np.hypot(*d))
        self.u = d / self.delka

    def xy(self, lon, lat):
        e, n = (lon - self.o[0]) * self.k[0], (lat - self.o[1]) * self.k[1]
        return e * self.u[1] - n * self.u[0], e * self.u[0] + n * self.u[1]

    def cara(self, refs):
        return [self.xy(*self.N[r][:2]) for r in refs if r in self.N]

    @staticmethod
    def vyska(t, vych=19.0):
        for k in ('height', 'building:height'):
            if k in t:
                try:
                    return float(t[k].replace('m', '').replace(',', '.').strip())
                except ValueError:
                    pass
        try:
            p = float(t.get('building:levels', '').split(';')[0])
            return p * 3.55 + 3.5 * float(t.get('roof:levels', '1').split(';')[0] or 1)
        except ValueError:
            return vych

    def budovy(self, r=1e9):
        out, hot = [], set()
        for i, (m, t) in self.R.items():
            if 'building' not in t or t.get('type') != 'multipolygon':
                continue
            vn = [LineString(self.cara(self.W[x][0])) for ty, x, ro in m if ty == 'way' and ro != 'inner' and x in self.W and len(self.cara(self.W[x][0])) > 1]
            dv = [LineString(self.cara(self.W[x][0])) for ty, x, ro in m if ty == 'way' and ro == 'inner' and x in self.W and len(self.cara(self.W[x][0])) > 1]
            if not vn:
                continue
            p = unary_union(list(polygonize(unary_union(vn))))
            if dv:
                p = p.difference(unary_union(list(polygonize(unary_union(dv)))))
            for ty, x, ro in m:
                hot.add(x)
            out.append((p, self.vyska(t), t))
        for i, (n, t) in self.W.items():
            if i in hot or 'building' not in t:
                continue
            c = self.cara(n)
            if len(c) >= 4:
                out.append((Polygon(c).buffer(0), self.vyska(t), t))
        res = []
        for p, h, t in out:
            for g in getattr(p, 'geoms', [p]):
                if g.geom_type == 'Polygon' and g.area > 25 and math.hypot(g.centroid.x, g.centroid.y) < r:
                    res.append((g, h, t))
        return res

    def ulice(self, druhy):
        return [(self.cara(n), t) for n, t in self.W.values() if t.get('highway') in druhy and len(self.cara(n)) > 1]

    def stromy(self):
        return [self.xy(*v[:2]) for v in self.N.values() if v[2].get('natural') == 'tree']

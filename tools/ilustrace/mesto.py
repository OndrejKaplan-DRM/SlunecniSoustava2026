"""Noční Praha kolem Václavského náměstí pro příběh P16 (3.2): skutečné půdorysy a výšky z OpenStreetMap, Cycles.
python3 tools/ilustrace/mesto.py <scéna> <výstup.png> [šířka] [vzorků]
scény: sikmo (od Můstku k muzeu), sikmo_v (na výšku), shora0 (1 900 m), shora1 (190 m); přípona _m = jen modré světlo oblaku.
Potřebuje /tmp/osm/*.osm (viz mapa_osm.py). Osa náměstí = +y od Můstku k muzeu, počátek uprostřed, metry."""
import json
import math
import os
import pickle
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'postavy'))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import mapbox_earcut as earcut  # noqa: E402
import blender_ruce as B  # noqa: E402
from blender_ruce import cisto, kamera, rendruj, svetlo  # noqa: E402
from mapa_osm import Mapa  # noqa: E402
from shapely.geometry import LineString, Point, Polygon, box  # noqa: E402
from shapely.ops import unary_union  # noqa: E402
from shapely.prepared import prep  # noqa: E402

OSM = os.environ.get('OSM', '/tmp/osm')
RND = np.random.default_rng(750)


class Sit:
    """sbírá plochy s materiálem a UV a udělá z nich jednu síť"""

    def __init__(self):
        self.v, self.f, self.m, self.uv, self.n = [], [], [], [], 0

    def ctyr(self, P, mat, uv=None):
        self.v += P
        self.f.append(tuple(range(self.n, self.n + len(P))))
        self.uv += uv or [(0, 0)] * len(P)
        self.m.append(mat)
        self.n += len(P)

    def ploch(self, V2, T, z, mat):
        z = np.broadcast_to(z, len(V2))
        self.v += [(x, y, float(q)) for (x, y), q in zip(V2, z)]
        for a, b, c in T:
            self.f.append((self.n + a, self.n + b, self.n + c))
            self.uv += [(V2[k][0] / 8, V2[k][1] / 8) for k in (a, b, c)]
            self.m.append(mat)
        self.n += len(V2)

    def objekt(self, jm, mats):
        me = bpy.data.meshes.new(jm)
        me.from_pydata(self.v, [], self.f)
        me.polygons.foreach_set('material_index', np.array(self.m, np.int32))
        ul = me.uv_layers.new(name='UV')
        ul.data.foreach_set('uv', np.array(self.uv, np.float32).ravel())
        for q in mats:
            me.materials.append(q)
        me.validate()
        o = bpy.data.objects.new(jm, me)
        B.sc.collection.objects.link(o)
        return o


def troj(p):
    """trojúhelníky mnohoúhelníku s dírami; vrací (body, trojúhelníky)"""
    r = [np.array(p.exterior.coords)[:-1]] + [np.array(i.coords)[:-1] for i in p.interiors]
    V = np.concatenate(r)
    T = earcut.triangulate_float64(V, np.cumsum([len(a) for a in r]).astype(np.uint32)).reshape(-1, 3)
    a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]
    s = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
    T[s < 0] = T[s < 0][:, ::-1]
    return V, T


ZED, STR, OBCH, KOV, MUZ, SKLO = range(6)


def zdi(S, p, z0, z1, mat, obchod=False):
    p = p if p.exterior.is_ccw else Polygon(p.exterior.coords[::-1], [i.coords for i in p.interiors])
    ou, ov = RND.integers(0, 16, 2) / 16
    for r in [p.exterior] + list(p.interiors):
        c = np.array(r.coords)
        if r is not p.exterior and r.is_ccw:
            c = c[::-1]
        L = 0.0
        for a, b in zip(c[:-1], c[1:]):
            d = float(np.hypot(*(b - a)))
            if d < 0.05:
                continue
            u0, u1 = ou + L / 51.2, ou + (L + d) / 51.2
            zz = z0
            if obchod and z1 - z0 > 9:
                S.ctyr([(*a, z0), (*b, z0), (*b, z0 + 4.4), (*a, z0 + 4.4)], OBCH, [(u0 * 4, 0.02), (u1 * 4, 0.02), (u1 * 4, 0.98), (u0 * 4, 0.98)])
                zz = z0 + 4.4
            S.ctyr([(*a, zz), (*b, zz), (*b, z1), (*a, z1)], mat, [(u0, ov), (u1, ov), (u1, ov + (z1 - zz) / 56.8), (u0, ov + (z1 - zz) / 56.8)])
            L += d


def strecha(S, p, z, h, mat):
    """valbová střecha: pruh od okapu k hřebenové ploše"""
    w = min(5.5, 0.32 * math.sqrt(p.area))
    q = p.buffer(-w, join_style=2)
    q = max(getattr(q, 'geoms', [q]), key=lambda g: g.area) if not q.is_empty else q
    if q.is_empty or q.area < 6 or h < 0.5:
        V, T = troj(p)
        S.ploch(V, T, z, mat)
        return
    q = q.simplify(0.3)
    try:
        pr = p.difference(q)
        for g in getattr(pr, 'geoms', [pr]):
            if g.geom_type != 'Polygon' or g.area < 0.5:
                continue
            V, T = troj(g)
            d = np.array([p.exterior.distance(Point(x)) for x in V])
            for i in p.interiors:
                d = np.minimum(d, [i.distance(Point(x)) for x in V])
            S.ploch(V, T, z + h * np.clip(d / w, 0, 1), mat)
        V, T = troj(q)
        S.ploch(V, T, z + h, mat)
    except Exception:
        V, T = troj(p)
        S.ploch(V, T, z, mat)


def kopule(S, p, z0, z1, mat, hran=False):
    c = np.array(p.exterior.coords)[:-1]
    if not p.exterior.is_ccw:
        c = c[::-1]
    s = np.array(p.centroid.coords[0])
    n = 1 if hran else 7
    R = [(1 - k / n, k / n) if hran else (math.cos(k / n * math.pi / 2), math.sin(k / n * math.pi / 2)) for k in range(n + 1)]
    for (ra, ha), (rb, hb) in zip(R[:-1], R[1:]):
        for a, b in zip(c, np.roll(c, -1, 0)):
            P = [(*(s + (a - s) * ra), z0 + (z1 - z0) * ha), (*(s + (b - s) * ra), z0 + (z1 - z0) * ha), (*(s + (b - s) * rb), z0 + (z1 - z0) * hb), (*(s + (a - s) * rb), z0 + (z1 - z0) * hb)]
            S.ctyr(P if rb > 1e-6 else P[:3], mat)


def obraz(jm, A, barva=True):
    h, w = A.shape[:2]
    im = bpy.data.images.new(jm, w, h, alpha=False, float_buffer=True)
    B = np.ones((h, w, 4), np.float32)
    B[..., :3] = A
    im.pixels.foreach_set(B[::-1].ravel())
    if not barva:
        im.colorspace_settings.name = 'Non-Color'
    return im


def fasada():
    """dlaždice 51,2 × 56,8 m = 16 oken × 16 pater po 32 bodech: omítka, okna, rozsvícená okna (teplá, různě silná)"""
    n = 16
    q = 32
    A = np.ones((n * q, n * q, 3)) * np.array([0.150, 0.138, 0.122])
    E = np.zeros_like(A)
    for j in range(n):
        A[j * q + q - 2 : j * q + q] *= 0.72
        for i in range(n):
            y, x = slice(j * q + 7, j * q + 25), slice(i * q + 9, i * q + 23)
            A[j * q + 5 : j * q + 27, i * q + 7 : i * q + 25] *= 1.35
            A[y, x] = (0.012, 0.016, 0.026)
            if RND.random() < 0.24:
                k = np.array([(1.0, 0.62, 0.28), (1.0, 0.72, 0.42), (1.0, 0.84, 0.62), (0.75, 0.86, 1.0)][RND.choice(4, p=[0.45, 0.33, 0.17, 0.05])])
                e = RND.uniform(0.25, 1.0) ** 1.5
                E[y, x] = k * e
                if RND.random() < 0.45:
                    E[j * q + 7 : j * q + 7 + RND.integers(4, 12), x] *= 0.25
                E[y, i * q + 16] *= 0.15
    return A, E


def obchody():
    """parter na náměstí: výlohy různých barev"""
    w = 1024
    E = np.zeros((64, w, 3))
    x = 0
    while x < w:
        d = int(RND.integers(28, 90))
        k = np.array([(1.0, 0.80, 0.55), (1.0, 0.66, 0.36), (1.0, 0.93, 0.82), (0.72, 0.86, 1.0), (1.0, 0.38, 0.30), (0.5, 1.0, 0.72)][RND.choice(6, p=[0.34, 0.26, 0.24, 0.08, 0.05, 0.03])])
        E[16:58, x + 3 : x + d - 3] = k * RND.uniform(0.35, 1.0)
        E[5:12, x + 6 : x + d - 6] = k[::-1] * RND.uniform(0.1, 0.8)
        x += d
    return E


def mat(jm, barva, hr=0.8, em=None, sila=0.0, obr=None, obr_e=None, sila_e=0.0):
    m = bpy.data.materials.new(jm)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*barva, 1)
    b.inputs['Roughness'].default_value = hr
    if em:
        b.inputs['Emission Color'].default_value = (*em, 1)
        b.inputs['Emission Strength'].default_value = sila
    for im, kam in ((obr, 'Base Color'), (obr_e, 'Emission Color')):
        if im is not None:
            t = n.new('ShaderNodeTexImage')
            t.image = im
            l.new(t.outputs['Color'], b.inputs[kam])
    if obr_e is not None:
        b.inputs['Emission Strength'].default_value = sila_e
        m.cycles.emission_sampling = 'NONE'
    return m


def snih(jm, tmava, podil=0.62):
    """střecha nebo zem pod slabým sněhem: tam, kde sníh drží, je světlá"""
    m = bpy.data.materials.new(jm)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    g = n.new('ShaderNodeNewGeometry')
    s = n.new('ShaderNodeTexNoise')
    s.inputs['Scale'].default_value = 0.055
    s.inputs['Detail'].default_value = 8
    l.new(g.outputs['Position'], s.inputs['Vector'])
    r = n.new('ShaderNodeMapRange')
    r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = 1 - podil - 0.07, 1 - podil + 0.10
    l.new(s.outputs['Fac'], r.inputs['Value'])
    x = n.new('ShaderNodeMix')
    x.data_type = 'RGBA'
    x.inputs[6].default_value = (*tmava, 1)
    x.inputs[7].default_value = (0.52, 0.56, 0.62, 1)
    l.new(r.outputs['Result'], x.inputs['Factor'])
    l.new(x.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.85
    return m


def postav(polomer=2400, modre=False, blizko=False):
    M = None
    f = OSM + '/mapa.pkl'
    if os.path.exists(f):
        M = pickle.load(open(f, 'rb'))
    else:
        M = Mapa(OSM, (14.42342, 50.08425), (14.43035, 50.07955))
    cisto()
    A, E = fasada()
    S = Sit()
    osa = LineString([(0, -400), (0, 400)])
    casti = []
    for i, (nn, t) in M.W.items():
        if 'building:part' in t:
            c = M.cara(nn)
            if len(c) >= 4 and -45 < c[0][0] < 80 and 395 < c[0][1] < 485:
                casti.append((Polygon(c).buffer(0), t))
    for p, h, t in M.budovy(polomer):
        p = p.simplify(0.35)
        if p.geom_type != 'Polygon' or p.area < 25:
            continue
        muz = 'Národního muzea' in t.get('name', '')
        if t.get('layer', '0').startswith('-'):
            continue
        h = min(h, 62)
        rh = 0.6 if t.get('roof:shape') == 'flat' else min(6.5, 0.24 * h + 1)
        u = p.distance(osa) < 45
        if muz:
            zdi(S, p, 0, 26, MUZ)
            strecha(S, p, 26, 3, STR)
            continue
        zdi(S, p, 0, h - rh, ZED, u)
        strecha(S, p, h - rh, rh, STR)
    for p, t in casti:
        if p.is_empty or p.geom_type != 'Polygon':
            continue
        h, rh, z0 = float(t.get('height', 30)), float(t.get('roof:height', 0)), float(t.get('min_height', 24))
        zdi(S, p, z0, h - rh, MUZ)
        tv = t.get('roof:shape')
        if tv == 'dome':
            kopule(S, p, h - rh, h, SKLO if h > 55 else KOV)
        elif tv == 'pyramidal':
            kopule(S, p, h - rh, h, KOV, True)
        elif rh:
            strecha(S, p, h - rh, rh, SKLO if t.get('roof:material') == 'glass' else KOV)
        else:
            V, T = troj(p)
            S.ploch(V, T, h, KOV)
    sv = 0.0 if modre else 1.0
    S.objekt('domy', [
        mat('zed', (0.2, 0.18, 0.16), obr=obraz('fas', A), obr_e=obraz('fase', E), sila_e=2.6 * sv),
        snih('strecha', (0.060, 0.030, 0.022)),
        mat('obchod', (0.05, 0.05, 0.05), obr_e=obraz('obch', obchody()), sila_e=1.9 * sv),
        mat('med', (0.16, 0.26, 0.23), 0.5),
        mat('muzeum', (0.46, 0.39, 0.29), 0.8, obr=obraz('fas2', np.clip(A * np.array([2.9, 2.6, 2.1]), 0, 1)), obr_e=obraz('fase2', E * 0.5), sila_e=1.6 * sv),
        mat('sklo', (0.3, 0.4, 0.45), 0.2, em=(1.0, 0.84, 0.58), sila=0.55 * sv),
    ])
    # zem, vozovky a náměstí
    Z = Sit()
    V, T = troj(box(-4000, -3000, 4000, 5000))
    Z.ploch(V, T, 0, 0)
    sire = dict(primary=13, secondary=11, tertiary=9, residential=7.5, pedestrian=9, living_street=7, unclassified=7, trunk=15, trunk_link=8, primary_link=7)
    U = M.ulice(set(sire))
    if blizko:
        U = [x for x in U if LineString(x[0]).distance(Point(0, 0)) < 300]
    P = [LineString(c).buffer(sire[t['highway']] / 2) for c, t in U if t.get('tunnel') != 'yes']
    vz = unary_union([p for p, (c, t) in zip(P, [u for u in U if u[1].get('tunnel') != 'yes']) if t['highway'] != 'pedestrian'])
    nam = Polygon([(-24, -372), (24, -372), (31, 352), (-31, 352)])
    for g in getattr(vz.difference(nam), 'geoms', [vz]):
        if g.geom_type == 'Polygon' and g.area > 5:
            V, T = troj(g.simplify(0.4))
            Z.ploch(V, T, 0.06, 1)
    V, T = troj(nam)
    Z.ploch(V, T, 0.08, 2)
    jizdni = [Polygon([(-13.5, -60), (-7, -60), (-9.5, 350), (-16, 350)]), Polygon([(13.5, -60), (7, -60), (9.5, 350), (16, 350)])]
    for q in jizdni:
        V, T = troj(q)
        Z.ploch(V, T, 0.12, 1)
    Z.objekt('zem', [snih('zem', (0.030, 0.030, 0.034), 0.34), mat('vozovka', (0.026, 0.027, 0.031), 0.42), mat('dlazba', (0.115, 0.108, 0.104), 0.62)])
    # lampy: podél náměstí ve dvou řadách, jinde po třiceti metrech
    L = []
    for y in range(-360, 351, 24):
        L += [(-17.5, y, 8.5, 1.0), (17.5, y + 12, 8.5, 1.0)]
    vidno = prep(nam.buffer(4))
    for c, t in U:
        if t.get('tunnel') == 'yes':
            continue
        g = LineString(c)
        for d in np.arange(12, g.length, 31):
            q = g.interpolate(d)
            if not vidno.contains(q) and math.hypot(q.x, q.y - 300) < polomer:
                L.append((q.x + RND.uniform(-2, 2), q.y + RND.uniform(-2, 2), 7.5, 0.62))
    if not modre:
        X = Sit()
        for x, y, z, s in L:
            r = 0.42 * math.sqrt(s)
            q = [(x + r, y, z), (x, y + r, z), (x - r, y, z), (x, y - r, z), (x, y, z + r), (x, y, z - r)]
            for a, b, c in ((0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (1, 0, 5), (2, 1, 5), (3, 2, 5), (0, 3, 5)):
                X.ctyr([q[a], q[b], q[c]], 0)
        X.objekt('lampy', [mat('lampa', (0, 0, 0), em=(1.0, 0.63, 0.30), sila=620)])
    # stromy na náměstí (lípy, v zimě holé): tmavé průsvitné koruny
    if not modre and not blizko:
        me = bpy.data.materials.new('koruna')
        me.use_nodes = True
        n, l = me.node_tree.nodes, me.node_tree.links
        b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
        b.inputs['Base Color'].default_value = (0.05, 0.035, 0.025, 1)
        ns = n.new('ShaderNodeTexNoise')
        ns.inputs['Scale'].default_value = 1.6
        ns.inputs['Detail'].default_value = 6
        g = n.new('ShaderNodeNewGeometry')
        l.new(g.outputs['Position'], ns.inputs['Vector'])
        q = n.new('ShaderNodeMath')
        q.operation = 'GREATER_THAN'
        q.inputs[1].default_value = 0.56
        l.new(ns.outputs['Fac'], q.inputs[0])
        l.new(q.outputs['Value'], b.inputs['Alpha'])
        for x, y in M.stromy():
            if math.hypot(x, y) < 700:
                bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=2.9 + RND.random(), location=(x, y, 6.2))
                bpy.context.object.data.materials.append(me)
    return M


def nocni_svetla(modre):
    if modre:
        # světlo oblaku elektronu: modré, od středu náměstí na všechny strany (slábne s dálkou)
        for z, e, r in ((60, 5.0e6, 40), (190, 9.0e6, 120)):
            svetlo('POINT', (0, 0, z), (0, 0, 0), e, (0.42, 0.62, 1.0), r)
        return
    o = svetlo('SUN', (-700, -300, 800), (0, 0, 0), 0.17, (0.52, 0.66, 1.0), 0.03)
    # nasvícení muzea
    for x in (-60, -25, 18, 62, 95):
        svetlo('SPOT', (x, 372, 2), (x * 0.9 + 2, 402, 20), 30000, (1.0, 0.80, 0.52), 1.5)
    svetlo('POINT', (18, 392, 44), (0, 0, 0), 5000, (1.0, 0.82, 0.56), 3)


def zapis_kameru(out, W, H):
    """matice svět → obraz (0–1) vedle obrázku: příběh do ní promítá popisky a oblak"""
    c = B.sc.camera
    dg = bpy.context.evaluated_depsgraph_get()
    P = np.array(c.calc_matrix_camera(dg, x=W, y=H)) @ np.array(c.matrix_world.inverted())
    json.dump(dict(m=[[round(float(v), 8) for v in r] for r in P], w=W, h=H), open(out.rsplit('.', 1)[0] + '.json', 'w'))


def sikmo(out, W=1920, vz=48, modre=False, vysku=False):
    postav(2600, modre)
    nocni_svetla(modre)
    H = int(W * 16 / 9) if vysku else int(W * 9 / 16)
    if vysku:
        kamera((-150, -1700, 1060), (4, 40, 70), 44)
    else:
        kamera((-150, -1235, 770), (4, 26, 104), 37)
    B.sc.camera.data.clip_end = 20000
    rendruj(out, W, H, vz, pozadi=(0.05, 0.08, 0.17), sila=0.0 if modre else 0.24, pruhledne=False, expozice=0.35, look='AgX - Medium High Contrast')
    zapis_kameru(out, W, H)


def shora(out, W=1600, vz=48, modre=False, sirka=1900.0):
    postav(1700 if sirka > 500 else 400, modre, sirka < 500)
    if sirka < 500:
        from lide import chodec, strom

        for k in range(20):
            strom(-20.5 if k % 2 else 20.5, -92 + 9.6 * k + (3 if k % 2 else 0), 60 + k, 9)
        r = np.random.default_rng(8)
        for k in range(46):
            x = float(r.choice([-1, 1]) * r.uniform(17, 27)) if k % 4 else float(r.uniform(-6, 6))
            chodec(x, float(r.uniform(-92, 92)), float(r.choice([1.57, -1.57]) + r.normal(0, 0.25)), 100 + k)
        chodec(-1.6, 1.8, 1.4, 201)
    nocni_svetla(modre)
    o = kamera((0, 0, 900), (0, 0.0001, 0), 50)
    c = B.sc.camera
    c.data.type = 'ORTHO'
    c.data.ortho_scale = sirka
    c.rotation_euler = (0, 0, 0)
    c.data.clip_end = 5000
    rendruj(out, W, W, vz, pozadi=(0.05, 0.08, 0.17), sila=0.0 if modre else 0.12, pruhledne=False, expozice=0.85 if sirka > 500 else 1.0, look='AgX - Medium High Contrast')


SCENY = dict(
    sikmo=sikmo,
    sikmo_m=lambda *a: sikmo(*a, modre=True),
    sikmo_v=lambda *a: sikmo(*a, vysku=True),
    sikmo_v_m=lambda *a: sikmo(*a, vysku=True, modre=True),
    shora0=shora,
    shora0_m=lambda *a: shora(*a, modre=True),
    shora1=lambda *a: shora(*a, sirka=190.0),
)
if __name__ == '__main__':
    SCENY[sys.argv[1]](os.path.abspath(sys.argv[2]), *[int(x) for x in sys.argv[3:]])

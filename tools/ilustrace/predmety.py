"""Předměty pro P16 (3.2) v Cycles, vlastní modely: python3 tools/ilustrace/predmety.py <scéna> <výstup.png> [šířka] [vzorků]
laborator = Geigerův a Marsdenův pokus (ilustrace podle učebnicového nákresu), thomson = Thomsonův atom, cukr = kostka cukru,
bakterie = tyčinka 2 × 0,8 µm vedle zrnka s hranou 1,22 µm."""
import json
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'postavy'))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import blender_ruce as B  # noqa: E402
from blender_ruce import cisto, kamera, rendruj, sit, svetlo  # noqa: E402
from mikro import koule_sit, lesk, sklenena  # noqa: E402


def kov(jm, barva, hr=0.3, kovovost=1.0, sum_=0.0):
    m = lesk(jm, barva, hr)
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Metallic'].default_value = kovovost
    if sum_:
        g = n.new('ShaderNodeNewGeometry')
        s = n.new('ShaderNodeTexNoise')
        s.inputs['Scale'].default_value = 7
        s.inputs['Detail'].default_value = 9
        l.new(g.outputs['Position'], s.inputs['Vector'])
        r = n.new('ShaderNodeMapRange')
        r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = max(0.05, hr - sum_), hr + sum_
        l.new(s.outputs['Fac'], r.inputs['Value'])
        l.new(r.outputs['Result'], b.inputs['Roughness'])
    return m


def valec(r, h, p, m, osa=(0, 0, 1), seg=64, uhly=None, vnitrni=None, zkos=0.008):
    """válec, nebo výseč mezikruží (uhly ve stupních, vnitrni = vnitřní poloměr)"""
    from mathutils import Vector

    a0, a1 = [math.radians(x) for x in uhly] if uhly else (0, 2 * math.pi)
    n = max(8, int(seg * (a1 - a0) / (2 * math.pi)))
    A = np.linspace(a0, a1, n + 1)
    if uhly is None:
        A = A[:-1]
    V, F = [], []
    prof = [(vnitrni, 0), (r, 0), (r, h), (vnitrni, h)] if vnitrni else [(0, 0), (r - zkos, 0), (r, zkos), (r, h - zkos), (r - zkos, h), (0, h)]
    k = len(prof)
    for a in A:
        for q, z in prof:
            V.append((q * math.cos(a), q * math.sin(a), z))
    m0 = len(A)
    for i in range(m0 if uhly is None else m0 - 1):
        j = (i + 1) % m0
        for s in range(k if vnitrni else k - 1):
            t = (s + 1) % k
            F.append((i * k + s, j * k + s, j * k + t, i * k + t))
    if uhly and vnitrni:
        F += [tuple(range(k))[::-1], tuple((m0 - 1) * k + s for s in range(k))]
    me = bpy.data.meshes.new('valec')
    me.from_pydata(V, [], F)
    me.validate()
    o = bpy.data.objects.new('valec', me)
    B.sc.collection.objects.link(o)
    o.location = p
    if tuple(osa) != (0, 0, 1):
        o.rotation_euler = Vector(osa).to_track_quat('Z', 'Y').to_euler()
    o.data.materials.append(m)
    bpy.context.view_layer.objects.active = o
    o.select_set(True)
    try:
        bpy.ops.object.shade_smooth_by_angle(angle=0.7)
    except Exception:
        pass
    o.select_set(False)
    return o


def kvadr(p, s, m, zkos=0.015):
    bpy.ops.mesh.primitive_cube_add(size=1, location=p)
    o = bpy.context.object
    o.scale = s
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new('b', 'BEVEL')
    b.width, b.segments = zkos, 3
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth_by_angle(angle=0.6)
    return o


def drevo():
    m = lesk('drevo', (0.05, 0.025, 0.013), 0.42)
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    g = n.new('ShaderNodeNewGeometry')
    mp = n.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (0.5, 6.0, 1)
    s = n.new('ShaderNodeTexNoise')
    s.inputs['Scale'].default_value = 2.6
    s.inputs['Detail'].default_value = 10
    s.inputs['Distortion'].default_value = 0.6
    c = n.new('ShaderNodeValToRGB')
    c.color_ramp.elements[0].position, c.color_ramp.elements[1].position = 0.32, 0.70
    c.color_ramp.elements[0].color = (0.022, 0.010, 0.005, 1)
    c.color_ramp.elements[1].color = (0.115, 0.055, 0.026, 1)
    l.new(g.outputs['Position'], mp.inputs['Vector'])
    l.new(mp.outputs['Vector'], s.inputs['Vector'])
    l.new(s.outputs['Fac'], c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Base Color'])
    u = n.new('ShaderNodeBump')
    u.inputs['Strength'].default_value = 0.12
    l.new(s.outputs['Fac'], u.inputs['Height'])
    l.new(u.outputs['Normal'], b.inputs['Normal'])
    return m


ZS = 0.34  # výška svazku nad deskou


def laborator(out, W=1920, vz=64, vysku=False):
    cisto()
    mosaz = kov('mosaz', (0.62, 0.38, 0.13), 0.30, 1, 0.12)
    tmava = kov('tmava', (0.10, 0.085, 0.07), 0.42, 1, 0.1)
    olovo = kov('olovo', (0.20, 0.21, 0.225), 0.52, 1, 0.12)
    kvadr((0, -1.6 if vysku else 0, -0.06), (9, 9.2 if vysku else 6, 0.1), drevo(), 0.03)
    # kruhová deska se stupnicí
    valec(1.22, 0.055, (0, 0, -0.01), tmava, seg=160)
    valec(1.20, 0.012, (0, 0, 0.045), mosaz, seg=160, uhly=(0, 359.99), vnitrni=1.06)
    for k in range(72):
        a = math.radians(k * 5)
        d = 0.085 if k % 6 == 0 else 0.05
        o = kvadr((math.cos(a) * (1.075 + d / 2), math.sin(a) * (1.075 + d / 2), 0.0575), (d, 0.006, 0.003), tmava, 0.0005)
        o.rotation_euler = (0, 0, a)
    # stínítko: sklo s vrstvou sirníku zinečnatého, vlevo mezera pro svazek
    st = valec(0.985, 0.52, (0, 0, 0.06), sklenena('stinitko', (0.50, 0.72, 0.58), (0.55, 1.0, 0.70), 0.07, 2.2, 0.05), seg=200, uhly=(-172, 172), vnitrni=0.965)
    st.visible_shadow = False
    valec(0.995, 0.03, (0, 0, 0.055), mosaz, seg=200, uhly=(-172, 172), vnitrni=0.955)
    valec(0.990, 0.012, (0, 0, 0.58), mosaz, seg=200, uhly=(-172, 172), vnitrni=0.960)
    # fólie v rámečku na stojánku
    valec(0.13, 0.03, (0, 0, 0.045), mosaz)
    valec(0.014, 0.12, (0, 0, 0.06), mosaz)
    valec(0.205, 0.022, (-0.011, 0, ZS), mosaz, osa=(1, 0, 0), seg=96, uhly=(0, 359.99), vnitrni=0.178)
    f = valec(0.182, 0.003, (-0.0015, 0, ZS), kov('zlato', (1.0, 0.66, 0.22), 0.20, 1, 0.12), osa=(1, 0, 0), seg=96, zkos=0.0005)
    # olověný blok se štěrbinou
    kvadr((-1.66, 0, 0.27), (0.42, 0.44, 0.50), olovo, 0.035)
    valec(0.055, 0.04, (-1.455, 0, ZS), mosaz, osa=(1, 0, 0), seg=48, uhly=(0, 359.99), vnitrni=0.022)
    valec(0.022, 0.002, (-1.447, 0, ZS), lesk('zdroj', (0.10, 1.0, 0.42), 0.5, em=3.2), osa=(1, 0, 0), seg=32, zkos=0.0004)
    # mikroskop zvenku na stínítko
    valec(0.075, 0.44, (1.02, 0, ZS), mosaz, osa=(1, 0, 0))
    valec(0.048, 0.05, (0.985, 0, ZS), tmava, osa=(1, 0, 0))
    valec(0.058, 0.26, (1.45, 0, ZS), tmava, osa=(1, 0, 0))
    valec(0.082, 0.05, (1.70, 0, ZS), mosaz, osa=(1, 0, 0))
    valec(0.050, 0.05, (1.22, 0.085, ZS - 0.02), mosaz, osa=(0, 1, 0))
    valec(0.022, 0.34, (1.28, 0, -0.01), mosaz)
    valec(0.16, 0.035, (1.28, 0, -0.01), tmava)
    # tma: teplá lampa daleko vlevo vzadu, chladné světlo zprava
    svetlo('AREA', (-3.2, 2.6, 2.6), (0, 0, 0.1), 120, (1.0, 0.70, 0.40), 0.7)
    svetlo('AREA', (3.4, 1.6, 2.8), (0, 0, 0.1), 60, (0.46, 0.62, 1.0), 1.2)
    svetlo('AREA', (0, -4.5, 3.4), (0, 0, 0.1), 26, (0.80, 0.85, 1.0), 2.4)
    B.sc.cycles.transparent_max_bounces = 12
    H = int(W * 16 / 9) if vysku else int(W * 9 / 16)
    if vysku:
        kamera((-2.75, -6.9, 6.7), (-0.40, 0.08, 0.10), 56)  # zdroj vlevo musí být celý v obraze: na telefonu se na něj klepe
    else:
        kamera((-1.75, -4.15, 3.0), (-0.02, 0.02, 0.16), 50)
    rendruj(out, W, H, vz, pozadi=(0.006, 0.009, 0.018), sila=1.0, pruhledne=False, expozice=0.4 if vysku else 0.1, look='AgX - Medium High Contrast')
    from mesto import zapis_kameru

    zapis_kameru(out, W, H)


def thomson(out, W=640, vz=64):
    """Thomsonův atom: průsvitná kladná hmota a v ní elektrony"""
    cisto()
    r = np.random.default_rng(1904)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=1)
    o = bpy.context.object
    bpy.ops.object.shade_smooth()
    o.data.materials.append(sklenena('hmota', (0.95, 0.42, 0.34), (1.0, 0.52, 0.40), 0.16, 1.9, 0.35))
    o.visible_shadow = False
    X = []
    while len(X) < 26:
        p = r.uniform(-0.82, 0.82, 3)
        if np.linalg.norm(p) < 0.82 and all(np.linalg.norm(p - q) > 0.30 for q in X):
            X.append(p)
    koule_sit('e', X, 0.095, lesk('e', (0.06, 0.22, 0.90), 0.25, em=0.25), 4)
    svetlo('AREA', (-3, -4, 4), (0, 0, 0), 260, (1.0, 0.92, 0.84), 2)
    svetlo('AREA', (3.5, 2, 1), (0, 0, 0), 300, (0.5, 0.66, 1.0), 2)
    kamera((0, -6, 1.2), (0, 0, 0), 92)
    rendruj(out, W, W, vz, expozice=0.2, look='AgX - Medium High Contrast')


def cukr(out, W=1920, vz=64, vysku=False):
    """kostka cukru zblízka: zrnka slepená v kostku, na tmavé břidlici, světlo zezadu ji prosvítí"""
    cisto()
    r = np.random.default_rng(12)
    # zrnka: krystalky na povrchu kostky (kostka 1,26 = 2 cm³ v centimetrech)
    a = 0.63
    n = 15000
    X = r.uniform(-a, a, (n, 3))
    st = r.integers(0, 6, n)
    for k in range(3):
        for s in (0, 1):
            m = st == 2 * k + s
            X[m, k] = (a if s else -a) + r.normal(0, 0.012, m.sum())
    X = X * (1 - 0.035 * (np.sort(np.abs(X) / a, axis=1)[:, 1:2] > 0.93))
    # krystalek: kvádřík náhodně otočený
    V0 = np.array([(x, y, z) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)], float) * np.array([1.0, 0.8, 0.7])
    F0 = np.array([(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)])
    Q = r.normal(size=(n, 4))
    Q /= np.linalg.norm(Q, axis=1)[:, None]
    w, x, y, z = Q.T
    R = np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1).reshape(n, 3, 3)
    V = np.einsum('nij,kj->nki', R, V0) * r.uniform(0.014, 0.027, n)[:, None, None] + X[:, None]
    F = (F0[None] + (np.arange(n) * 8)[:, None, None]).reshape(-1, 4)
    me = bpy.data.meshes.new('cukr')
    me.from_pydata(V.reshape(-1, 3).tolist(), [], F.tolist())
    o = bpy.data.objects.new('cukr', me)
    B.sc.collection.objects.link(o)
    o.location = (0, 0, a)
    o.rotation_euler = (0, 0, 0.62)
    m = lesk('cukr', (0.92, 0.91, 0.88), 0.18, 0.35)
    b = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED')
    b.inputs['Subsurface Radius'].default_value = (1, 0.9, 0.8)
    b.inputs['Subsurface Scale'].default_value = 0.25
    me.materials.append(m)
    j = kvadr((0, 0, a), (1.24, 1.24, 1.24), m, 0.05)
    j.rotation_euler = (0, 0, 0.62)
    # odpadlá zrnka
    k = 260
    f = r.uniform(0, 6.28, k)
    d = 0.95 + r.exponential(0.45, k)
    koule_sit('drobky', np.c_[np.cos(f) * d, np.sin(f) * d, np.full(k, 0.012)], r.uniform(0.008, 0.02, k), m, 1)
    zem = kov('bridlice', (0.030, 0.032, 0.038), 0.36, 0.0, 0.16)
    kvadr((0, 0, -0.05), (40, 40, 0.1), zem, 0.001)
    svetlo('AREA', (-3.0, 3.6, 2.6), (0, 0, 0.5), 620, (1.0, 0.78, 0.52), 1.0)
    svetlo('AREA', (3.6, 2.4, 2.2), (0, 0, 0.5), 420, (0.56, 0.72, 1.0), 1.2)
    svetlo('AREA', (-1.5, -5, 4), (0, 0, 0.5), 330, (1.0, 0.95, 0.9), 2.0)
    H = int(W * 16 / 9) if vysku else int(W * 9 / 16)
    if vysku:
        kamera((0.3, -8.4, 2.6), (0, 0, 0.9), 62, 2.8, 8.6)
    else:
        kamera((0.3, -6.4, 2.0), (0, 0, 0.72), 58, 2.8, 6.4)
    rendruj(out, W, H, vz, pozadi=(0.004, 0.006, 0.014), sila=1.0, pruhledne=False, expozice=0.1, look='AgX - Medium High Contrast')
    from mesto import zapis_kameru

    zapis_kameru(out, W, H)


def bakterie(out, W=720, vz=64):
    """pohled elektronovým mikroskopem v barvách: tyčinka 2 × 0,8 µm a vedle ní žhnoucí zrnko s hranou 1,22 µm (1 = 1 µm)"""
    from skimage import measure

    cisto()
    r = np.random.default_rng(5)
    h = 0.02
    ax = [np.arange(-1.2, 1.2, h), np.arange(-0.6, 0.6, h), np.arange(-0.6, 0.6, h)]
    G = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
    t = np.clip(G[..., 0], -0.6, 0.6)
    d = np.sqrt((G[..., 0] - t) ** 2 + G[..., 1] ** 2 + G[..., 2] ** 2) - 0.40
    for k in range(7):
        q = r.uniform(5, 15, 3) * r.choice([-1, 1], 3)
        d += 0.0045 * np.sin(G @ q + r.uniform(0, 6.28))
    d -= 0.018 * np.exp(-(G[..., 0] ** 2) / 0.003) * -1  # naznačené dělení uprostřed
    V, F, _, _ = measure.marching_cubes(d, 0, spacing=(h,) * 3)
    V += [a[0] for a in ax]
    c, s = math.cos(-0.35), math.sin(-0.35)
    T = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    P = np.array([0.98, 0, 0.05])
    zel = lesk('bakterie', (0.10, 0.42, 0.20), 0.45, 0.5)
    o = sit('bakterie', V @ T.T + P, F, None, 0)
    o.data.materials.append(zel)
    # vlásky a bičíky
    def trubka(body, ra, m):
        cu = bpy.data.curves.new('v', 'CURVE')
        cu.dimensions = '3D'
        cu.bevel_depth = ra
        cu.bevel_resolution = 2
        sp = cu.splines.new('NURBS')
        sp.points.add(len(body) - 1)
        for q, p in zip(sp.points, body):
            q.co = (*p, 1)
        sp.use_endpoint_u = True
        ob = bpy.data.objects.new('v', cu)
        B.sc.collection.objects.link(ob)
        cu.materials.append(m)

    for k in range(150):
        u = r.uniform(-0.95, 0.95)
        f = r.uniform(0, 6.28)
        n = np.array([0 if abs(u) < 0.6 else np.sign(u) * (abs(u) - 0.6) / 0.4, math.cos(f), math.sin(f)])
        n /= np.linalg.norm(n)
        p = np.array([np.clip(u, -0.6, 0.6), 0, 0]) + n * 0.39
        b = [p + n * l + r.normal(0, 0.012, 3) * l * 8 for l in (0, 0.05, 0.11, 0.17)]
        trubka([T @ q + P for q in b], 0.0045, zel)
    for k in range(4):
        p = np.array([0.8, 0.12 * (k - 1.5), 0.10 * math.sin(k * 2)])
        b = [p + np.array([0.13 * i, 0.09 * math.sin(i * 1.3 + k * 1.7) + 0.05 * (k - 1.5) * i * 0.5, 0.09 * math.cos(i * 1.3 + k * 2)]) for i in range(12)]
        trubka([T @ q + P for q in b], 0.011, zel)
    # zrnko: hmota jader, žhne
    n = 15
    I = np.stack(np.meshgrid(*[np.arange(n)] * 3, indexing='ij'), -1).reshape(-1, 3)
    I = I[(np.minimum(I, n - 1 - I).min(1) < 1.5)]
    X = (I / (n - 1) - 0.5) * 1.14 + r.normal(0, 0.012, (len(I), 3))
    X *= (1 - 0.045 * (np.sort(np.abs(X), axis=1)[:, 1:2] > 0.50))
    from mathutils import Euler

    X = X @ np.array(Euler((0.3, 0.15, 0.6)).to_matrix()).T + np.array([-0.98, 0, 0])
    q = r.random(len(X)) < 0.45
    koule_sit('p', X[q], 0.056, lesk('p', (1.0, 0.30, 0.10), 0.35, em=0.55), 3)
    koule_sit('n', X[~q], 0.056, lesk('n', (1.0, 0.66, 0.34), 0.35, em=0.45), 3)
    svetlo('AREA', (-3, -4, 4), (0, 0, 0), 300, (1.0, 0.94, 0.86), 2)
    svetlo('AREA', (4, 3, 2), (0.6, 0, 0), 420, (0.45, 0.7, 1.0), 2)
    svetlo('POINT', (-0.98, -0.4, 0), (0, 0, 0), 40, (1.0, 0.55, 0.2), 0.7)
    kamera((0, -9, 1.4), (0.12, 0, 0), 66)
    rendruj(out, W, W, vz, pozadi=(0.006, 0.010, 0.020), sila=1.0, pruhledne=False, expozice=0.1, look='AgX - Medium High Contrast')
    from mesto import zapis_kameru

    zapis_kameru(out, W, W)


def zavri_oblicej(X, F):
    """sklo ukáže i dutinu úst a důlky očí (strašidelná maska): vnitřní plochy hlavy, ze kterých není vidět ven, smazat,
    otvory zaplnit a vyhladit – zůstane klidná tvář se zavřenýma očima"""
    import bmesh
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree

    bm = bmesh.new()
    vs = [bm.verts.new(x) for x in X]
    for f in F:
        q = list(dict.fromkeys(int(i) for i in f))
        if len(q) > 2:
            try:
                bm.faces.new([vs[i] for i in q])
            except ValueError:
                pass
    bm.normal_update()
    T = BVHTree.FromBMesh(bm)
    vy = max(v.co.z for v in bm.verts)
    r = np.random.default_rng(1)
    S = r.normal(size=(90, 3))
    S /= np.linalg.norm(S, axis=1)[:, None]
    pryc = []
    for f in bm.faces:
        c = f.calc_center_median()
        if c.z < vy - 0.25:
            continue
        n = f.normal
        ven = cel = 0
        for d in S:
            d = Vector(d)
            if d.dot(n) < 0:
                d = -d
            cel += 1
            ven += T.ray_cast(c + n * 0.0006 + d * 0.0004, d, 0.35)[0] is None
        if ven / cel < 0.42:
            pryc.append(f)
    bmesh.ops.delete(bm, geom=pryc, context='FACES')
    # po smazání nechat jen největší souvislý kus
    bm.verts.ensure_lookup_table()
    vid, kusy = set(), []
    for v in bm.verts:
        if v in vid:
            continue
        k, z = [], [v]
        vid.add(v)
        while z:
            a = z.pop()
            k.append(a)
            for e in a.link_edges:
                b = e.other_vert(a)
                if b not in vid:
                    vid.add(b)
                    z.append(b)
        kusy.append(k)
    nej = max(kusy, key=len)
    bmesh.ops.delete(bm, geom=[v for k in kusy if k is not nej for v in k], context='VERTS')
    okraj = [e for e in bm.edges if e.is_boundary]
    lem = {v for e in okraj for v in e.verts}
    res = bmesh.ops.holes_fill(bm, edges=okraj, sides=0)
    bmesh.ops.triangulate(bm, faces=res['faces'])
    zona = set(lem)
    for _ in range(3):
        zona |= {e.other_vert(v) for v in zona for e in v.link_edges}
    for _ in range(9):
        bmesh.ops.smooth_vert(bm, verts=list(zona), factor=0.5, use_axis_x=True, use_axis_y=True, use_axis_z=True)
    bm.verts.index_update()
    return np.array([v.co[:] for v in bm.verts]), [[v.index for v in f.verts] for f in bm.faces]


def clovek(out, W=380, vz=64):
    """skleněná postava člověka do sklenice (P01): hladké tělo z pomocné sítě MakeHuman, uvnitř teplo"""
    from telo import Ro, Telo

    cisto()
    T = Telo('cmu_mb', [('macrodetails/caucasian-female-young', 0.5), ('macrodetails/caucasian-male-young', 0.5), ('macrodetails/universal-female-young-averagemuscle-averageweight', 0.5), ('macrodetails/universal-male-young-averagemuscle-averageweight', 0.5)])
    R = [np.eye(3) for _ in T.jm]
    deti = {i: [k for k in range(len(T.jm)) if T.rod[k] == i] for i in range(len(T.jm))}

    def otoc(jm, M):
        z = [T.ix[jm]]
        while z:
            i = z.pop()
            R[i] = M @ R[i]
            z += deti[i]

    for s, z in (('Left', -1), ('Right', 1)):
        J = T.hlavy
        a = J[T.ix[s + 'ForeArm']] - J[T.ix[s + 'Arm']]
        uh = math.degrees(math.atan2(abs(a[0]), -a[1])) - 14
        otoc(s + 'Arm', Ro(np.array([0, 0, 1.0]), -uh if a[0] > 0 else uh))
    V, J = T.deformuj(R)
    F = np.array(T.plochy(('body',)))
    u = np.unique(F)
    ix = np.full(len(T.V), -1)
    ix[u] = np.arange(len(u))
    X = V[u] / 10
    X = np.stack([X[:, 0], -X[:, 2], X[:, 1]], -1)
    X[:, 2] -= X[:, 2].min()
    X, F2 = zavri_oblicej(X, ix[F])
    o = sit('clovek', X, F2, None, 2)
    # sklo: hrany svítí studeně, dovnitř prosvítá teplo trupu a hlavy (jako na termosnímku)
    m = bpy.data.materials.new('sklo')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()

    def N(typ, op=None, **k):
        q = n.new(typ)
        if op:
            q.operation = op
        for a, v in k.items():
            q.inputs[int(a[1:])].default_value = v
        return q

    ven = n.new('ShaderNodeOutputMaterial')
    g = n.new('ShaderNodeNewGeometry')
    w = N('ShaderNodeLayerWeight', _0=0.5)
    okraj = N('ShaderNodeMath', 'POWER', _1=2.6)
    l.new(w.outputs['Facing'], okraj.inputs[0])
    stred = N('ShaderNodeMath', 'SUBTRACT', _0=1.0)
    l.new(w.outputs['Facing'], stred.inputs[1])
    stred2 = N('ShaderNodeMath', 'POWER', _1=1.5)
    l.new(stred.outputs[0], stred2.inputs[0])
    teplo = None
    for p, r, e in (((0, 0, 1.26), 0.17, 1.0), ((0, 0, 1.02), 0.16, 0.62), ((0, 0, 1.62), 0.12, 0.72), ((0, 0, 0.62), 0.34, 0.20)):
        d = N('ShaderNodeVectorMath', 'DISTANCE', _1=p)
        l.new(g.outputs['Position'], d.inputs[0])
        q = N('ShaderNodeMath', 'DIVIDE', _1=r)
        l.new(d.outputs['Value'], q.inputs[0])
        q2 = N('ShaderNodeMath', 'MULTIPLY')
        l.new(q.outputs[0], q2.inputs[0])
        l.new(q.outputs[0], q2.inputs[1])
        q3 = N('ShaderNodeMath', 'MULTIPLY', _1=-0.8)
        l.new(q2.outputs[0], q3.inputs[0])
        q4 = N('ShaderNodeMath', 'EXPONENT')
        l.new(q3.outputs[0], q4.inputs[0])
        q5 = N('ShaderNodeMath', 'MULTIPLY', _1=e)
        l.new(q4.outputs[0], q5.inputs[0])
        if teplo:
            s = N('ShaderNodeMath', 'ADD')
            l.new(teplo.outputs[0], s.inputs[0])
            l.new(q5.outputs[0], s.inputs[1])
            q5 = s
        teplo = q5
    zar = N('ShaderNodeMath', 'MULTIPLY')
    l.new(teplo.outputs[0], zar.inputs[0])
    l.new(stred2.outputs[0], zar.inputs[1])
    ra = n.new('ShaderNodeValToRGB')
    el = ra.color_ramp.elements
    el.new(0.4)
    for q, (p, c) in zip(el, ((0.0, (0.10, 0.012, 0.004)), (0.42, (0.95, 0.20, 0.03)), (1.0, (1.0, 0.70, 0.30)))):
        q.position, q.color = p, (*c, 1)
    l.new(zar.outputs[0], ra.inputs[0])
    e1 = N('ShaderNodeEmission', _1=1.35)
    l.new(ra.outputs[0], e1.inputs[0])
    e2 = N('ShaderNodeEmission', _0=(0.62, 0.84, 1.0, 1), _1=1.7)
    les = n.new('ShaderNodeBsdfGlossy')
    les.inputs['Roughness'].default_value = 0.42
    mx = N('ShaderNodeMixShader')
    l.new(okraj.outputs[0], mx.inputs[0])
    l.new(e1.outputs[0], mx.inputs[1])
    l.new(e2.outputs[0], mx.inputs[2])
    mx2 = N('ShaderNodeMixShader', _0=0.10)
    l.new(mx.outputs[0], mx2.inputs[1])
    l.new(les.outputs[0], mx2.inputs[2])
    # krytí: hrana plná, střed průsvitný, teplé místo víc
    kr = N('ShaderNodeMath', 'MULTIPLY_ADD', _1=0.85, _2=0.10)
    l.new(okraj.outputs[0], kr.inputs[0])
    kr2 = N('ShaderNodeMath', 'MULTIPLY_ADD', _1=0.95)
    l.new(zar.outputs[0], kr2.inputs[0])
    l.new(kr.outputs[0], kr2.inputs[2])
    kr2.use_clamp = True
    pr = n.new('ShaderNodeBsdfTransparent')
    # zadní strany nekreslit
    zad = N('ShaderNodeMath', 'SUBTRACT', _0=1.0)
    l.new(g.outputs['Backfacing'], zad.inputs[1])
    kr3 = N('ShaderNodeMath', 'MULTIPLY')
    l.new(kr2.outputs[0], kr3.inputs[0])
    l.new(zad.outputs[0], kr3.inputs[1])
    mx3 = N('ShaderNodeMixShader')
    l.new(kr3.outputs[0], mx3.inputs[0])
    l.new(pr.outputs[0], mx3.inputs[1])
    l.new(mx2.outputs[0], mx3.inputs[2])
    l.new(mx3.outputs[0], ven.inputs['Surface'])
    o.data.materials.append(m)
    svetlo('AREA', (-2, -3, 3), (0, 0, 1), 160, (1.0, 0.95, 0.9), 1.5)
    svetlo('AREA', (2.4, -1.5, 2), (0, 0, 1), 150, (0.6, 0.8, 1.0), 1.5)
    B.sc.cycles.transparent_max_bounces = 10
    kamera((0, -7, 1.0), (0, 0, 0.885), 134)
    rendruj(out, W, W * 2, vz, expozice=0.3, look='AgX - Medium High Contrast')


SCENY = dict(clovek=clovek, laborator=laborator, laborator_v=lambda *a: laborator(*a, vysku=True), thomson=thomson, cukr=cukr, cukr_v=lambda *a: cukr(*a, vysku=True), bakterie=bakterie)
if __name__ == '__main__':
    SCENY[sys.argv[1]](os.path.abspath(sys.argv[2]), *[int(x) for x in sys.argv[3:]])

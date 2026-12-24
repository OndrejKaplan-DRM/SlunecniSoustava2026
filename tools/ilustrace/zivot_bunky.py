"""Buňky k příběhu P15 Buňka, která nikdy neumřela (3.2), vlastní modely v Cycles.
python3 tools/ilustrace/zivot_bunky.py <scéna> <výstup.png> [šířka] [vzorků]
bunka (buňka s jádrem), sinice, luca, mito (mitochondrie v řezu), archeon a bakterie (dva předkové buněk s jádrem),
mitoza <složka> [bodů] [vzorků] (32 snímků dělení buňky)."""
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from zivot import B, LOOK, bpy, mista, rampa, uzly  # noqa: E402
from blender_ruce import cisto, kamera, rendruj, sit, svetlo  # noqa: E402
from mikro import koule_sit, lesk, sklenena  # noqa: E402


def trubka(body, ra, m, uz=False, rozl=3):
    cu = bpy.data.curves.new('v', 'CURVE')
    cu.dimensions = '3D'
    cu.bevel_depth = ra
    cu.bevel_resolution = rozl
    sp = cu.splines.new('NURBS')
    sp.points.add(len(body) - 1)
    for q, p in zip(sp.points, body):
        q.co = (*p, 1)
    sp.use_endpoint_u = not uz
    sp.use_cyclic_u = uz
    sp.order_u = 4
    o = bpy.data.objects.new('v', cu)
    B.sc.collection.objects.link(o)
    cu.materials.append(m)
    return o


def kapsle(p, d, l, r, m, ohyb=0.0, ost=5.0):
    """zaoblená tyčinka: střed p, směr d, délka l, poloměr r, lehce prohnutá"""
    d = np.array(d, float)
    d /= np.linalg.norm(d)
    e = np.cross(d, [0.3, 0.2, 0.9])
    e /= np.linalg.norm(e)
    h = np.cross(d, e)
    T, S = 26, 28
    V = []
    for i in range(T + 1):
        t = i / T
        a = -math.cos(t * math.pi)
        s = a * l / 2
        rr = r * (1 - abs(a) ** ost) ** (1 / 2.2) if abs(a) < 1 else 0
        c = np.array(p) + d * s + h * ohyb * (a * a - 0.4) * l
        for k in range(S):
            f = k / S * 2 * math.pi
            V.append(c + (e * math.cos(f) + h * math.sin(f)) * max(rr, 1e-4))
    F = [(i * S + k, i * S + (k + 1) % S, (i + 1) * S + (k + 1) % S, (i + 1) * S + k) for i in range(T) for k in range(S)]
    o = sit('kapsle', np.array(V), F, None, 1)
    o.data.materials.append(m)
    return o


def bunka(out, W=1600, vz=48):
    """buňka s jádrem: průsvitná blána, jádro s póry, mitochondrie, vrstvy membrán, vlákna"""
    cisto()
    r = np.random.default_rng(16)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=2.9)
    o = bpy.context.object
    for v in o.data.vertices:
        q = np.array(v.co)
        v.co = q * (1 + 0.035 * math.sin(q[0] * 1.6 + 1) * math.cos(q[1] * 1.9) + 0.02 * math.sin(q[2] * 3.1 + q[0])) * np.array([1.18, 1, 0.9])
    bpy.ops.object.shade_smooth()
    o.data.materials.append(sklenena('blana', (0.30, 0.72, 0.70), (0.40, 1.0, 0.86), 0.03, 3.0, 0.55))
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    # jádro s póry
    jp = np.array([-0.35, 0.1, 0.15])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=1.02, location=jp)
    bpy.ops.object.shade_smooth()
    mj, b, N, l = uzly('jadro')
    g = N('ShaderNodeNewGeometry')
    n1 = N('ShaderNodeTexNoise', Scale=3.0, Detail=6)
    l.new(g.outputs['Position'], n1.inputs['Vector'])
    c = rampa(N, [(0.35, (0.17, 0.07, 0.40)), (0.62, (0.46, 0.24, 0.72))])
    l.new(n1.outputs['Fac'], c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.4
    b.inputs['Subsurface Weight'].default_value = 0.3
    bpy.context.object.data.materials.append(mj)
    i = np.arange(170) + 0.5
    f, z = i * 2.39996, 1 - 2 * i / 170
    P = np.c_[np.cos(f) * np.sqrt(1 - z * z), np.sin(f) * np.sqrt(1 - z * z), z]
    koule_sit('pory', jp + P * 1.012, 0.042, lesk('por', (0.80, 0.60, 0.95), 0.4), 2)
    # vrstvy membrán kolem jádra
    er = lesk('er', (0.16, 0.46, 0.62), 0.35, 0.3)
    for k in range(5):
        R = 1.17 + 0.135 * k
        a0, a1 = -0.62 + 0.10 * k + r.uniform(-0.1, 0.1), 2.3 - 0.10 * k
        U, Vv = np.meshgrid(np.linspace(a0, a1, 60), np.linspace(-0.78 + 0.05 * k, 0.80 - 0.07 * k, 26), indexing='ij')
        q = R * (1 + 0.035 * np.sin(U * 9 + k * 2) * np.cos(Vv * 8))
        X = jp + np.stack([np.cos(U) * np.cos(Vv) * q, np.sin(U) * np.cos(Vv) * q, np.sin(Vv) * q], -1).reshape(-1, 3)
        F = [(i * 26 + j, (i + 1) * 26 + j, (i + 1) * 26 + j + 1, i * 26 + j + 1) for i in range(59) for j in range(25)]
        o = sit('er', X, F, None, 0)
        s = o.modifiers.new('s', 'SOLIDIFY')
        s.thickness = 0.045
        o.data.materials.append(er)
        X2 = X[r.integers(0, len(X), 150)]
        koule_sit('rib', X2 + (X2 - jp) / np.linalg.norm(X2 - jp, axis=1)[:, None] * 0.035, 0.021, lesk('rib', (0.72, 0.86, 0.95), 0.4), 1)
    # mitochondrie
    mt, b, N, l = uzly('mito')
    g = N('ShaderNodeTexCoord')
    w = N('ShaderNodeTexWave', Scale=4.2, Distortion=5.0)
    l.new(g.outputs['Object'], w.inputs['Vector'])
    c = rampa(N, [(0.1, (0.72, 0.19, 0.055)), (0.9, (0.94, 0.36, 0.11))])
    l.new(w.outputs['Fac'], c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Base Color'])
    l.new(c.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 0.16
    b.inputs['Roughness'].default_value = 0.3
    u = N('ShaderNodeBump', Strength=0.22, Distance=0.03)
    l.new(w.outputs['Fac'], u.inputs['Height'])
    l.new(u.outputs['Normal'], b.inputs['Normal'])
    n = 0
    while n < 17:
        p = r.uniform((-2.9, -2.2, -1.9), (2.9, 1.9, 1.9))
        if np.linalg.norm(p / np.array([1.18, 1, 0.9])) > 2.35 or np.linalg.norm(p - jp) < 1.75:
            continue
        kapsle(p, r.normal(size=3), r.uniform(0.62, 0.95), r.uniform(0.15, 0.20), mt, r.uniform(-0.2, 0.2))
        n += 1
    # váčky a vlákna kostry
    P = r.normal(0, 1.35, (420, 3)) * np.array([1.18, 1, 0.9])
    P = P[(np.linalg.norm(P / np.array([1.18, 1, 0.9]), axis=1) < 2.6) & (np.linalg.norm(P - jp, axis=1) > 1.25)]
    koule_sit('vacky', P, r.uniform(0.025, 0.10, len(P)), lesk('vacek', (0.45, 0.85, 0.62), 0.25, 0.3, em=0.05), 2)
    vl = lesk('vlakno', (0.20, 0.58, 0.62), 0.5, em=0.05)
    for k in range(90):
        a = r.normal(size=3)
        a = a / np.linalg.norm(a) * np.array([1.18, 1, 0.9]) * r.uniform(2.2, 2.62)
        b0 = jp + (a - jp) / np.linalg.norm(a - jp) * 1.1
        q = [b0 + (a - b0) * t + r.normal(0, 0.10, 3) * math.sin(t * 3.1) for t in np.linspace(0, 1, 6)]
        trubka(q, 0.0065, vl, rozl=1)
    svetlo('AREA', (-5, -6, 6), (0, 0, 0), 900, (1.0, 0.93, 0.84), 3)
    svetlo('AREA', (6, 2, 3), (0, 0, 0), 900, (0.35, 0.75, 1.0), 4)
    svetlo('AREA', (0, 5, -5), (0, 0, 0), 700, (0.6, 0.35, 1.0), 4)
    B.sc.cycles.transparent_max_bounces = 8
    kamera((0.5, -9.4, 1.9), (0.1, 0, -0.02), 42, 0.35, 8.4)
    mista(out, jadro=jp, blana=(2.6, 0, 1.45), kostra=(0.9, 0, 1.9))
    rendruj(out, W, int(W * 9 / 16), vz, pozadi=(0.006, 0.030, 0.040), sila=0.8, pruhledne=False, expozice=0.1, look=LOOK)


def sinice(out, W=1600, vz=48):
    """vlákna sinic v prosluněné vodě, z nich stoupají bublinky kyslíku"""
    cisto()
    r = np.random.default_rng(28)
    ze = lesk('sinice', (0.045, 0.30, 0.14), 0.28, 0.55)
    b = next(x for x in ze.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Subsurface Radius'].default_value = (0.3, 1.0, 0.35)
    ze2 = lesk('hetero', (0.40, 0.46, 0.10), 0.28, 0.5)
    A, H = [], []
    for k in range(15):
        y = r.uniform(-1.6, 5.5)
        p = np.array([r.uniform(-6, 6), y, r.uniform(-3.0, 1.4)])
        d = np.array([math.cos(q := r.uniform(-0.5, 0.5)), r.normal(0, 0.2), math.sin(q) + 0.15])
        d /= np.linalg.norm(d)
        os_ = np.cross(d, r.normal(size=3))
        os_ /= np.linalg.norm(os_)
        w = r.uniform(-0.05, 0.05)
        R = r.uniform(0.15, 0.21)
        for i in range(44):
            (H if i % 13 == 7 else A).append((*p, R * (1.32 if i % 13 == 7 else r.uniform(0.94, 1.05))))
            w += r.normal(0, 0.018)
            w = np.clip(w, -0.11, 0.11)
            d = d * math.cos(w) + np.cross(os_, d) * math.sin(w)
            p = p + d * R * 1.62
    A, H = np.array(A), np.array(H)
    koule_sit('a', A[:, :3], A[:, 3], ze, 4)
    koule_sit('h', H[:, :3], H[:, 3], ze2, 4)
    m, b, N, l = uzly('bublina')
    b.inputs['Transmission Weight'].default_value = 1
    b.inputs['Roughness'].default_value = 0.0
    b.inputs['IOR'].default_value = 0.76
    C = A[r.integers(0, len(A), 150)]
    P = np.c_[C[:, 0] + r.normal(0, 0.25, 150), C[:, 1], C[:, 2] + r.uniform(0.2, 4.2, 150)]
    koule_sit('bubliny', P, 0.03 + 0.13 * r.random(150) ** 3, m, 4)
    svetlo('AREA', (-2, 5, 9), (0, 1, 0), 2600, (0.90, 1.0, 0.80), 5)
    svetlo('AREA', (5, -5, 3), (0, 0, 0), 360, (0.45, 0.9, 1.0), 4)
    kamera((0, -9.5, -0.4), (0, 0, -0.35), 52, 0.22, 9.2)
    rendruj(out, W, int(W * 9 / 16), vz, pozadi=(0.02, 0.20, 0.24), sila=0.9, expozice=0.05, look=LOOK)


def luca(out, W=1600, vz=56):
    """poslední společný předek: buňka bez jádra s kruhovou DNA a ribozomy u stěny hydrotermálního průduchu"""
    from skimage import measure

    cisto()
    r = np.random.default_rng(42)
    # stěna průduchu: pórovitá minerální hmota vlevo a dole
    h = 0.06
    ax = [np.arange(-6.5, 7, h), np.arange(-0.5, 4.5, h), np.arange(-4, 4.2, h)]
    G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).astype(np.float32)
    D = 2.3 - G[..., 1] - 0.10 * (G[..., 0] ** 2) * 0.5 + 0.25 * np.abs(G[..., 2]) * 0
    D = np.minimum(D, 99)
    for f, a in ((0.55, 0.62), (1.2, 0.34), (2.6, 0.17), (5.5, 0.075), (11, 0.03)):
        v = r.normal(size=(4, 3)) * f
        D += a * (np.sin(G @ v[0] + r.uniform(0, 6)) * np.sin(G @ v[1]) + np.sin(G @ v[2] + 2) * np.sin(G @ v[3] + 1))
    V, F, _, _ = measure.marching_cubes(D, 0, spacing=(h,) * 3)
    V += [a[0] for a in ax]
    m, b, N, l = uzly('mineral')
    g = N('ShaderNodeNewGeometry')
    n1 = N('ShaderNodeTexNoise', Scale=1.5, Detail=10, Roughness=0.65)
    l.new(g.outputs['Position'], n1.inputs['Vector'])
    c = rampa(N, [(0.35, (0.030, 0.034, 0.040)), (0.55, (0.13, 0.115, 0.10)), (0.72, (0.34, 0.27, 0.19))])
    l.new(n1.outputs['Fac'], c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.7
    u = N('ShaderNodeBump', Strength=0.7, Distance=0.05)
    l.new(n1.outputs['Fac'], u.inputs['Height'])
    l.new(u.outputs['Normal'], b.inputs['Normal'])
    o = sit('stena', V, F, None, 0)
    o.data.materials.append(m)
    # buňka
    c0 = np.array([0.55, 0.0, 0.05])
    d = np.array([0.94, 0.1, 0.30])
    for rr, mat in ((1.02, sklenena('stena', (0.35, 0.80, 0.62), (0.55, 1.0, 0.78), 0.03, 2.8, 0.7)), (0.95, sklenena('blana', (0.9, 0.75, 0.4), (1.0, 0.86, 0.5), 0.02, 3.4, 0.35))):
        o = kapsle(c0, d, 3.7 * rr, rr * 0.98, mat, 0.05, 3.6)
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    d /= np.linalg.norm(d)
    e = np.cross(d, [0, 0, 1.0])
    e /= np.linalg.norm(e)
    h2 = np.cross(d, e)
    # kruhová DNA: zmačkaná smyčka
    T = np.linspace(0, 2 * np.pi, 420, endpoint=False)
    q = [c0 + d * (1.02 * np.cos(t) * (1 + 0.22 * np.sin(7 * t)) + 0.10 * np.sin(23 * t)) + e * (0.46 * np.sin(t) + 0.15 * np.sin(11 * t + 1)) + h2 * (0.36 * np.sin(2 * t + 0.5) + 0.15 * np.cos(13 * t)) for t in T]
    trubka(q, 0.026, lesk('dna', (0.60, 0.86, 1.0), 0.3, em=1.3), True)
    # ribozomy a bílkoviny
    P = r.uniform(-1, 1, (1900, 3))
    P = P[(np.linalg.norm(P[:, 1:], axis=1) < 0.92) & (np.abs(P[:, 0]) < 0.93)]
    P[:, 1:] *= (1 - np.abs(P[:, :1]) ** 3.6) ** 0.45
    X = c0 + P[:, :1] * 1.62 * d + P[:, 1:2] * 0.86 * e + P[:, 2:] * 0.86 * h2
    s = r.random(len(X))
    koule_sit('rib', X[s < 0.4], 0.042, lesk('rib', (0.95, 0.55, 0.22), 0.35, 0.2, em=0.10), 2)
    koule_sit('bil', X[s >= 0.4], r.uniform(0.012, 0.028, (s >= 0.4).sum()), lesk('bil', (0.40, 0.80, 0.70), 0.35, 0.2, em=0.10), 1)
    # částice v horké vodě
    P = r.uniform((-6, -3, -4), (6, 2.2, 4), (700, 3))
    P = P[np.linalg.norm((P - c0) * [0.55, 1, 1], axis=1) > 1.3]
    koule_sit('prach', P, 0.006 + 0.020 * r.random(len(P)) ** 3, lesk('prach', (1.0, 0.82, 0.55), 0.5, em=0.9), 1)
    svetlo('AREA', (-5.5, 0.6, -3.2), (0, 0.8, 0), 900, (1.0, 0.45, 0.16), 2.5)
    svetlo('AREA', (4.5, -5, 5), (0, 0, 0), 620, (0.55, 0.85, 1.0), 3)
    svetlo('POINT', tuple(c0), (0, 0, 0), 55, (0.65, 1.0, 0.85), 0.7)
    B.sc.cycles.transparent_max_bounces = 8
    kamera((0.1, -9.0, 0.7), (0.1, 0, 0.05), 50, 0.6, 9.0)
    rendruj(out, W, int(W * 9 / 16), vz, pozadi=(0.004, 0.012, 0.022), sila=1.0, pruhledne=False, expozice=0.1, look=LOOK)


def mito(out, W=1100, vz=56):
    """mitochondrie v řezu: vnější blána, uvnitř hustě zvrásněná vnitřní"""
    from skimage import measure

    cisto()
    h = 0.018
    ax = [np.arange(-1.75, 1.75, h), np.arange(-0.06, 0.95, h), np.arange(-0.95, 0.95, h)]
    G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).astype(np.float32)
    x, y, z = G[..., 0], G[..., 1], G[..., 2] - 0.10 * np.cos(G[..., 0] * 0.9) + 0.06
    t = np.clip(x, -0.92, 0.92)
    d = np.sqrt((x - t) ** 2 + y**2 + z**2)
    vn = np.abs(d - 0.76) - 0.022
    # hřebeny: přepážky střídavě shora a zdola
    pr = np.full_like(x, 9)
    for k in range(17):
        xk = -1.36 + k * 0.17
        s = 1 if k % 2 else -1
        q = np.abs(x - xk - 0.05 * np.sin(z * 5 + k)) - 0.050
        kon = s * z - (0.46 - 0.12 * ((k * 7) % 3) / 2)
        pr = np.minimum(pr, np.maximum(np.abs(np.maximum(q, kon - 0.0)) - 0.018, -99))
    vnitr = np.minimum(np.abs(d - 0.665) - 0.020, np.maximum(pr, d - 0.665))
    D = np.minimum(vn, vnitr)
    D = np.maximum(D, -y)  # řez rovinou y = 0
    V, F, _, _ = measure.marching_cubes(D, 0, spacing=(h,) * 3)
    V += [a[0] for a in ax]
    m, b, N, l = uzly('mito')
    g = N('ShaderNodeNewGeometry')
    sp = N('ShaderNodeSeparateXYZ')
    l.new(g.outputs['Position'], sp.inputs[0])
    c = rampa(N, [(0.0, (1.0, 0.62, 0.26)), (0.04, (0.86, 0.27, 0.07)), (0.6, (0.42, 0.075, 0.02))])
    l.new(sp.outputs['Y'], c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.32
    b.inputs['Subsurface Weight'].default_value = 0.35
    b.inputs['Subsurface Radius'].default_value = (1, 0.35, 0.15)
    b.inputs['Subsurface Scale'].default_value = 0.12
    o = sit('mito', V, F, None, 0)
    o.data.materials.append(m)
    svetlo('AREA', (-3, -5, 4), (0, 0, 0), 420, (1.0, 0.90, 0.78), 2)
    svetlo('AREA', (4, -2, -2), (0, 0, 0), 260, (0.45, 0.75, 1.0), 2)
    svetlo('AREA', (0, 5, 3), (0, 0, 0), 420, (1.0, 0.55, 0.3), 2)
    kamera((0.7, -8, 1.6), (0, 0.1, 0), 72)
    rendruj(out, W, int(W * 0.62), vz, expozice=0.1, look=LOOK)


def archeon(out, W=1400, vz=56):
    """archeon ze skupiny Asgard: malá kulatá buňka bez jádra s dlouhými větvenými výběžky (Prometheoarchaeum, Imachi a kol. 2020, Nature 577, 519)"""
    from skimage import measure

    cisto()
    r = np.random.default_rng(1640)
    h = 0.04
    ax = [np.arange(-4.7, 4.7, h), np.arange(-2.2, 2.2, h), np.arange(-3.6, 3.6, h)]
    G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).astype(np.float32)
    D = np.linalg.norm(G / np.array([1.06, 0.98, 0.98], np.float32), axis=-1) - 1.0
    D += 0.030 * np.sin(G[..., 0] * 3.1 + 1) * np.sin(G[..., 1] * 2.7) + 0.025 * np.sin(G[..., 2] * 4.3 + G[..., 0] * 2)
    # výběžky podle Imachi a kol. 2020: všude stejně tlusté, 80–100 nm (buňka má 550 nm, tedy poloměr 0,145–0,18), dlouhé a větvené;
    # vpravo nechat místo pro bakterii
    def vybezek(p, q, d, L, ra, n, odboc):
        for i in range(n):
            t = i / (n - 1)
            lo = [np.searchsorted(ax[c], p[c] - 0.5) for c in range(3)]
            hi = [np.searchsorted(ax[c], p[c] + 0.5) for c in range(3)]
            sl = tuple(slice(a_, b_) for a_, b_ in zip(lo, hi))
            dd = np.linalg.norm(G[sl] - p.astype(np.float32), axis=-1) - ra * (1 - 0.10 * t + 0.04 * math.sin(i * 0.33))
            kk = 0.16 * max(0, 1 - 3 * t) + 0.03
            u = np.clip(0.5 + 0.5 * (dd - D[sl]) / kk, 0, 1)
            D[sl] = dd * (1 - u) + D[sl] * u - kk * u * (1 - u)
            if odboc and i == odboc:
                bok = np.cross(q, (0, 1.0, 0)) * r.choice((-1, 1))
                e = q + bok * 0.85
                e /= np.linalg.norm(e)
                q = q - bok * 0.32
                vybezek(p.copy(), e, e, delka(p, e, L * r.uniform(0.4, 0.6)), ra * 0.96, 30, 0)
            q = q + r.normal(0, 0.10, 3) * (1, 0.35, 1) + d * 0.045
            q /= np.linalg.norm(q)
            p = p + q * L / (n - 1)

    def delka(p, d, L):
        """aby konec zůstal v obraze: |x| ≤ 4,1, |z| ≤ 3,1"""
        for c, m in ((0, 4.1), (2, 3.1)):
            if abs(d[c]) > 0.05:
                L = min(L, (m - p[c] * math.copysign(1, d[c])) / abs(d[c]))
        return max(L, 0.25)

    for k in range(10):
        a = 0.62 + k / 10 * 5.45 + r.uniform(-0.1, 0.1)
        d = np.array([math.cos(a), r.uniform(-0.25, 0.25), math.sin(a)])
        d /= np.linalg.norm(d)
        p = d * 0.90
        vybezek(p, d.copy(), d, delka(p, d, r.uniform(1.9, 3.2)), r.uniform(0.125, 0.15), 56, (22, 0, 30)[k % 3])
    V, F, _, _ = measure.marching_cubes(D, 0, spacing=(h,) * 3)
    V += [a[0] for a in ax]
    o = sit('blana', V, F, None, 0)
    o.data.materials.append(sklenena('blana', (0.52, 0.40, 0.95), (0.74, 0.62, 1.0), 0.05, 2.2, 0.62))
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    T = np.linspace(0, 2 * np.pi, 360, endpoint=False)
    q = [np.array([0.46 * np.cos(t) * (1 + 0.3 * np.sin(6 * t)) - 0.10, 0.34 * np.sin(2 * t + 0.4) + 0.10 * np.cos(11 * t), 0.44 * np.sin(t) + 0.13 * np.sin(9 * t)]) for t in T]
    trubka(q, 0.021, lesk('dna', (0.72, 0.86, 1.0), 0.3, em=1.1), True)
    P = r.normal(size=(900, 3))
    P = P / np.linalg.norm(P, axis=1)[:, None] * (0.93 * r.random((900, 1)) ** 0.4)
    s = r.random(900)
    koule_sit('rib', P[s < 0.35], 0.032, lesk('rib', (0.62, 0.42, 1.0), 0.35, 0.2, em=0.12), 2)
    koule_sit('bil', P[s >= 0.35], r.uniform(0.010, 0.024, (s >= 0.35).sum()), lesk('bil', (0.45, 0.70, 1.0), 0.35, 0.2, em=0.12), 1)
    svetlo('AREA', (-4, -5, 5), (0, 0, 0), 520, (0.95, 0.92, 1.0), 2.5)
    svetlo('AREA', (5, 1, -2), (0, 0, 0), 420, (1.0, 0.55, 0.35), 3)
    svetlo('AREA', (0, 5, 4), (0, 0, 0), 420, (0.45, 0.65, 1.0), 3)
    B.sc.cycles.transparent_max_bounces = 10
    kamera((0, -10, 0.6), (0, 0, 0), 41)
    rendruj(out, W, int(W * 0.78), vz, expozice=0.15, look=LOOK)


def bakterie(out, W=640, vz=56):
    """bakterie, ze které jsou mitochondrie: tyčinka se dvěma blanami, uvnitř DNA a ribozomy"""
    cisto()
    r = np.random.default_rng(7)
    c0, d = np.zeros(3), np.array([1.0, 0, 0.0])
    for q, mat in ((1.0, sklenena('ven', (1.0, 0.42, 0.14), (1.0, 0.62, 0.26), 0.10, 2.3, 0.8)), (0.88, sklenena('vnitr', (1.0, 0.62, 0.3), (1.0, 0.80, 0.5), 0.05, 2.8, 0.5))):
        o = kapsle(c0, d, 3.0 * q, 0.62 * q, mat, 0.03, 4.4)
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
    T = np.linspace(0, 2 * np.pi, 300, endpoint=False)
    trubka([np.array([0.85 * np.cos(t) * (1 + 0.15 * np.sin(7 * t)), 0.22 * np.sin(2 * t), 0.24 * np.sin(t) + 0.08 * np.sin(9 * t)]) for t in T], 0.020, lesk('dna', (1.0, 0.93, 0.80), 0.3, em=1.2), True)
    P = r.uniform(-1, 1, (900, 3))
    P = P[np.linalg.norm(P[:, 1:], axis=1) < 0.9]
    P = P * [1.22, 0.50, 0.50]
    koule_sit('rib', P, r.uniform(0.016, 0.038, len(P)), lesk('rib', (1.0, 0.50, 0.18), 0.35, 0.2, em=0.16), 2)
    svetlo('AREA', (-3, -5, 4), (0, 0, 0), 420, (1.0, 0.95, 0.9), 2)
    svetlo('AREA', (3, 3, -2), (0, 0, 0), 300, (1.0, 0.5, 0.3), 2)
    B.sc.cycles.transparent_max_bounces = 10
    kamera((0.2, -9, 1.2), (0, 0, 0), 92)
    rendruj(out, W, W // 2, vz, expozice=0.15, look=LOOK)


def mitoza(slozka, W=720, vz=24, n=25, jen=-1):
    """dělení buňky ve snímcích: chromozomy se srazí, seřadí do roviny, sestry se rozejdou k pólům, buňka se zaškrtí na dvě"""
    os.makedirs(slozka, exist_ok=True)
    hl = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
    r0 = np.random.default_rng(46)
    NC = 23
    kl = r0.normal(size=(NC, 3))
    kl = kl / np.linalg.norm(kl, axis=1)[:, None] * (0.42 * r0.random((NC, 1)) ** 0.4)  # v jádře
    sm = r0.normal(size=(NC, 3))
    sm /= np.linalg.norm(sm, axis=1)[:, None]
    i_ = np.arange(NC) + 0.5
    pl = np.c_[r0.normal(0, 0.03, NC), np.cos(i_ * 2.4) * 0.60 * np.sqrt(i_ / NC), np.sin(i_ * 2.4) * 0.60 * np.sqrt(i_ / NC)]
    dl = r0.uniform(0.20, 0.32, NC)
    ve = r0.normal(size=(150, 3))
    ve = ve / np.linalg.norm(ve, axis=1)[:, None] * (0.62 + 0.28 * r0.random((150, 1)))
    vr = r0.uniform(0.014, 0.040, 150)
    mi = r0.normal(size=(12, 3))
    mi = mi / np.linalg.norm(mi, axis=1)[:, None] * r0.uniform(0.66, 0.80, (12, 1))
    ms = r0.normal(size=(12, 3))
    for f in range(n):
        if jen >= 0 and f != jen:
            continue
        u = f / (n - 1)
        cisto()
        kond, rov, roz = hl(0.02, 0.18, u), hl(0.16, 0.34, u), hl(0.44, 0.66, u)
        c = 0.36 * hl(0.46, 0.68, u) + 0.42 * hl(0.62, 0.90, u)
        R = 1 - 0.195 * hl(0.50, 0.90, u)
        k = 2.2 + 60 * hl(0.60, 0.92, u) ** 1.6
        jad0, jad1 = 1 - hl(0.10, 0.22, u), hl(0.74, 0.92, u)
        # blána: rotační plocha kolem osy dělení
        def polomer(X):
            a, b_ = R * R - (X - c) ** 2, R * R - (X + c) ** 2
            return np.sqrt(np.maximum(0, np.logaddexp(a * k, b_ * k) / k - math.log(2) / k * (1 - hl(0.40, 0.60, u))))

        xm = np.linspace(0, c + R * 1.4, 4000)
        xm = xm[polomer(xm) > 0][-1]
        X = np.sin(np.linspace(-1, 1, 150) * np.pi / 2) * xm
        rr = polomer(X)
        rr[0] = rr[-1] = 0
        A = np.linspace(0, 2 * np.pi, 96, endpoint=False)
        V = []
        for x, q in zip(X, rr):
            w = 1 + 0.018 * np.sin(3 * A + x * 2.2) + 0.012 * np.sin(5 * A - x * 3)
            V += list(np.stack([np.full(96, x), np.cos(A) * q * w, np.sin(A) * q * w], -1))
        F = [(i * 96 + j, (i + 1) * 96 + j, (i + 1) * 96 + (j + 1) % 96, i * 96 + (j + 1) % 96) for i in range(149) for j in range(96)]
        o = sit('blana', np.array(V), F, None, 0)
        o.data.materials.append(sklenena('blana', (0.30, 0.72, 0.70), (0.42, 1.0, 0.84), 0.045, 2.7, 0.70))
        o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
        # jádro
        jm = sklenena('jadro', (0.46, 0.24, 0.80), (0.72, 0.50, 1.0), 0.20, 1.6, 0.55)
        for z, al, ra in ((0, jad0, 0.55), (-1, jad1, 0.40), (1, jad1, 0.40)):
            if al < 0.05 or (z and u < 0.72):
                continue
            bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=ra * (0.82 + 0.18 * al), location=(z * (c + 0.02), 0, 0))
            bpy.ops.object.shade_smooth()
            q = bpy.context.object
            q.data.materials.append(jm)
            q.visible_shadow = q.visible_diffuse = q.visible_glossy = False
        # chromozomy: dvě sestry vedle sebe, po rozchodu do V
        ch = lesk('chrom', (0.40, 0.09, 0.86), 0.28, 0.25, em=0.55)
        for j in range(NC):
            p = kl[j] * (1 - rov) + pl[j] * rov
            d = sm[j] * (1 - rov) + np.array([0, -pl[j][2], pl[j][1]]) / (np.linalg.norm(pl[j][1:]) + 1e-6) * rov
            L = dl[j] * (1.9 - 0.9 * kond) * (1 - 0.25 * jad1)
            ra = 0.016 + 0.021 * kond - 0.010 * jad1
            for z in (-1, 1):
                q = p + np.array([z * 0.030, 0, 0]) * max(rov, 0.5)
                if roz > 0:
                    xs = z * (0.030 + (max(c + 0.02, 0.62) - 0.030) * roz)
                    st = 1 - 0.42 * roz - 0.18 * jad1
                    q = np.array([xs + 0.05 * math.sin(j * 1.7) * roz, p[1] * st, p[2] * st])
                # ohyb: ramena se vlečou za středem
                body = []
                e = d / (np.linalg.norm(d) + 1e-9)
                for t in np.linspace(-1, 1, 9):
                    vl = -z * abs(t) ** 1.4 * L * 0.62 * math.sin(roz * math.pi) if 0 < roz < 1 else 0
                    body.append(q + e * t * L / 2 + np.array([vl, 0, 0]))
                trubka(body, ra, ch, rozl=3)
                koule_sit('kon', [body[0], body[-1]], ra * 0.98, ch, 2)
        # dělicí vřeténko
        si = hl(0.18, 0.32, u) * (1 - hl(0.66, 0.80, u))
        if si > 0.03:
            po = 0.86 + 0.26 * hl(0.46, 0.68, u)
            vl = lesk('vreteno', (0.55, 1.0, 0.80), 0.5, em=0.55)
            for z in (-1, 1):
                P0 = np.array([z * po, 0, 0])
                for j in range(NC):
                    p = pl[j] * (1 - 0.42 * roz) + np.array([z * (0.05 + (max(c, 0.62) - 0.05) * roz), 0, 0])
                    m = (P0 + p) / 2 + np.array([0, p[1], p[2]]) * 0.28
                    trubka([P0, m, p], 0.0055 * si, vl, rozl=1)
                for j in range(16):
                    g = j / 16 * 2 * np.pi
                    sir = 0.70 * (1 - 0.6 * hl(0.6, 0.8, u))
                    ob = [np.array([z * po * math.cos(t), math.cos(g) * sir * math.sin(t), math.sin(g) * sir * math.sin(t)]) for t in np.linspace(0, math.pi / 2, 9)]
                    trubka(ob + [np.array([-z * 0.10, ob[-1][1], ob[-1][2]])], 0.0040 * si, vl, rozl=1)
                koule_sit('pol', [P0], 0.034 * si, vl, 2)
        # váčky a mitochondrie se rozdělí mezi obě buňky
        def posun(P):
            z = np.sign(P[:, :1])
            Q = P * R * 0.97
            Q[:, :1] += z * c
            s = np.sqrt(np.maximum(0.02, np.interp(Q[:, 0], X, rr) ** 2))
            m_ = np.linalg.norm(Q[:, 1:], axis=1)
            Q[:, 1:] *= np.minimum(1, 0.90 * s / (m_ + 1e-6))[:, None]
            return Q
        koule_sit('vacky', posun(ve), vr, lesk('vacek', (0.45, 0.85, 0.62), 0.25, 0.3, em=0.06), 2)
        mt = lesk('mito', (0.95, 0.33, 0.09), 0.3, 0.2, em=0.16)
        for p, d in zip(posun(mi), ms):
            kapsle(p, d, 0.25, 0.062, mt, 0.08)
        svetlo('AREA', (-4, -6, 5), (0, 0, 0), 420, (1.0, 0.94, 0.86), 3)
        svetlo('AREA', (5, 2, 3), (0, 0, 0), 420, (0.40, 0.78, 1.0), 3)
        svetlo('AREA', (0, 5, -4), (0, 0, 0), 320, (0.62, 0.40, 1.0), 3)
        B.sc.cycles.transparent_max_bounces = 10
        kamera((0, -10, 1.6), (0, 0, 0), 101)
        rendruj(f'{slozka}/m{f:02d}.png', W, int(W * 0.625), vz, expozice=0.15, look=LOOK)


SCENY = dict(bunka=bunka, sinice=sinice, luca=luca, mito=mito, archeon=archeon, bakterie=bakterie, mitoza=mitoza)
if __name__ == '__main__':
    SCENY[sys.argv[1]](os.path.abspath(sys.argv[2]), *[int(x) for x in sys.argv[3:]])

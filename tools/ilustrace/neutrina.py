"""Obrazy k příběhu P02 Slunce o půlnoci (3.2), vlastní modely v Cycles.
python3 tools/ilustrace/neutrina.py <scéna> <výstup.png> [šířka] [vzorků]
nadrz (Super-Kamiokande zevnitř při napouštění, skutečné rozměry a počet čidel), nadrz_t (táž nádrž plná vody a potmě),
koule (SNO: akrylová koule 12 m v kouli čidel 17,8 m), rez (Země v řezu poledníkem 15° v. d.), homestake (Davisova nádrž v dole).
Vedle PNG vznikne JSON s místy pro popisky; u nadrz_t i polohy čidel v obraze (_cidla.bin, uint16 x, y a int16 směr z čidla)."""
import json
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lide import chodec  # noqa: E402
from predmety import kov, kvadr, valec  # noqa: E402
from zivot import B, LOOK, bpy, mista, rampa, uzly  # noqa: E402
from blender_ruce import cisto, kamera, rendruj, sit, svetlo  # noqa: E402
from mikro import lesk, sklenena  # noqa: E402

KOREN = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')


# ---------------------------------------------------------------- čidlo (fotonásobič)
def cidlo_sit(r=0.25, h=0.19, seg=22):
    """kopule skla a kovová příruba; osa z míří do nádrže"""
    prof = [(0.0, h), (r * 0.22, h * 0.99), (r * 0.45, h * 0.93), (r * 0.66, h * 0.80), (r * 0.83, h * 0.60), (r * 0.95, h * 0.34), (r, h * 0.10), (r, 0.0), (r * 1.07, 0.012), (r * 1.07, -0.02)]
    V, F, U = [], [], []
    for q, z in prof:
        for k in range(seg):
            a = k / seg * 2 * math.pi
            V.append((q * math.cos(a), q * math.sin(a), z))
    for i in range(len(prof) - 1):
        for k in range(seg):
            F.append((i * seg + k, (i + 1) * seg + k, (i + 1) * seg + (k + 1) % seg, i * seg + (k + 1) % seg))
    return np.array(V), F, len(prof)


def cidlo_material(jm='cidlo', r=0.25, barvy=((0.80, 0.52, 0.20), (0.92, 0.66, 0.30), (0.86, 0.50, 0.14), (0.60, 0.28, 0.07), (0.95, 0.72, 0.36))):
    """fotokatoda pod sklem: jantarová zrcadla, uprostřed mřížka dynody, okraj pokovený"""
    m, b, N, l = uzly(jm)
    c = N('ShaderNodeTexCoord')
    s = N('ShaderNodeSeparateXYZ')
    l.new(c.outputs['Object'], s.inputs[0])
    d = N('ShaderNodeVectorMath')
    d.operation = 'LENGTH'
    kb = N('ShaderNodeCombineXYZ')
    l.new(s.outputs['X'], kb.inputs['X'])
    l.new(s.outputs['Y'], kb.inputs['Y'])
    l.new(kb.outputs[0], d.inputs[0])
    n = N('ShaderNodeMath')
    n.operation = 'DIVIDE'
    n.inputs[1].default_value = r * 1.08
    l.new(d.outputs['Value'], n.inputs[0])
    t, z, j, me, o = barvy
    c1 = rampa(N, [(0.0, t), (0.13, t), (0.16, z), (0.24, z), (0.30, j), (0.66, j), (0.84, me), (0.90, o), (0.925, (0.25, 0.24, 0.23)), (1.0, (0.30, 0.29, 0.28))])
    l.new(n.outputs[0], c1.inputs[0])
    oi = N('ShaderNodeObjectInfo')
    hsv = N('ShaderNodeHueSaturation')
    mr = N('ShaderNodeMapRange')
    mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = 0.72, 1.18
    l.new(oi.outputs['Random'], mr.inputs['Value'])
    l.new(mr.outputs[0], hsv.inputs['Value'])
    l.new(c1.outputs['Color'], hsv.inputs['Color'])
    l.new(hsv.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Metallic'].default_value = 0.62
    b.inputs['Roughness'].default_value = 0.20
    b.inputs['Coat Weight'].default_value = 1.0
    b.inputs['Coat Roughness'].default_value = 0.03
    return m


def rozmisti(me, P, N, nah=(0, 0, 1)):
    """instance sítě me v bodech P s osou z podle N"""
    from mathutils import Matrix

    nah = np.array(nah, float)
    for p, n in zip(P, N):
        n = n / np.linalg.norm(n)
        a = np.cross(nah, n)
        if np.linalg.norm(a) < 1e-3:
            a = np.cross((1.0, 0, 0), n)
        a /= np.linalg.norm(a)
        c = np.cross(n, a)
        o = bpy.data.objects.new('c', me)
        o.matrix_world = Matrix(((a[0], c[0], n[0], p[0]), (a[1], c[1], n[1], p[1]), (a[2], c[2], n[2], p[2]), (0, 0, 0, 1)))
        B.sc.collection.objects.link(o)


# ---------------------------------------------------------------- Super-Kamiokande
RK, HK, ROZ = 16.9, 36.2, 0.707  # poloměr a výška vnitřního detektoru, rozteč čidel (m)
VODA = 6.4


def cidla_sk():
    """plášť 51 × 150 čidel, dno a strop čtvercová mřížka po 70,7 cm: dohromady přes jedenáct tisíc"""
    P, N = [], []
    for i in range(51):
        z = (i + 0.5) * HK / 51
        for k in range(150):
            a = (k + 0.5) / 150 * 2 * math.pi
            P.append((RK * math.cos(a), RK * math.sin(a), z))
            N.append((-math.cos(a), -math.sin(a), 0))
    q = np.arange(-24, 25) * ROZ
    for z, s in ((0.0, 1.0), (HK, -1.0)):
        for x in q:
            for y in q:
                if math.hypot(x, y) < RK - 0.30:
                    P.append((x, y, z))
                    N.append((0, 0, s))
    return np.array(P), np.array(N)


KAM_SK = dict(p=(-14.6, -3.2, 14.2), cil=(4.0, 1.2, 14.6), f=16.5)


def nadrz(out, W=1920, vz=64, tma=False, plakat=False):
    cisto()
    P, N = cidla_sk()
    print('čidel', len(P))
    V, F, _ = cidlo_sit()
    o = sit('cidlo', V, F, None, 0)
    o.data.materials.append(cidlo_material())
    o.hide_render = True
    rozmisti(o.data, P, N)
    cerna, ocel = lesk('folie', (0.006, 0.0065, 0.008), 0.42), kov('ocel', (0.30, 0.31, 0.33), 0.38)
    # plášť, dno a strop z černé fólie; nerezové švy po třech řadách a čtyřech sloupcích (skutečné rámy 3 × 4)
    S = 300
    a = np.linspace(0, 2 * math.pi, S, endpoint=False)
    R = RK + 0.03
    V = [(R * math.cos(t), R * math.sin(t), z) for z in (-0.03, HK + 0.03) for t in a] + [(0, 0, -0.03), (0, 0, HK + 0.03)]
    F = [(k, S + k, S + (k + 1) % S, (k + 1) % S) for k in range(S)] + [(2 * S, k, (k + 1) % S) for k in range(S)] + [(2 * S + 1, S + (k + 1) % S, S + k) for k in range(S)]
    sit('plast', np.array(V), F, None, 0, False).data.materials.append(cerna)
    kruh = [(math.cos(t), math.sin(t)) for t in a]
    V, F = [], []
    for i in range(0, 52, 3):
        z = i * HK / 51
        n = len(V)
        V += [((RK - 0.012) * x, (RK - 0.012) * y, z + d) for d in (-0.022, 0.022) for x, y in kruh]
        F += [(n + k, n + S + k, n + S + (k + 1) % S, n + (k + 1) % S) for k in range(S)]
    for k in range(0, 150, 4):
        t = k / 150 * 2 * math.pi
        x, y = (RK - 0.014) * math.cos(t), (RK - 0.014) * math.sin(t)
        dx, dy = -math.sin(t) * 0.022, math.cos(t) * 0.022
        n = len(V)
        V += [(x - dx, y - dy, 0), (x + dx, y + dy, 0), (x + dx, y + dy, HK), (x - dx, y - dy, HK)]
        F.append((n, n + 1, n + 2, n + 3))
    sit('svy', np.array(V), F, None, 0, False).data.materials.append(ocel)
    k = KAM_SK
    if plakat:  # plakát příběhu: člun uprostřed obrazu, nad ním stěna čidel
        k = dict(p=(-9.4, -8.6, 15.8), cil=(6.4, -1.6, VODA + 0.4), f=24)
    kamera(k['p'], k['cil'], k['f'])
    if not tma:
        m, b, NN, l = uzly('voda')
        b.inputs['Base Color'].default_value = (0.72, 0.93, 0.96, 1)
        b.inputs['Roughness'].default_value = 0.015
        b.inputs['Transmission Weight'].default_value = 1.0
        b.inputs['IOR'].default_value = 1.333
        no, bu, c = NN('ShaderNodeTexNoise', Scale=1.3, Detail=3.0), NN('ShaderNodeBump', Strength=0.05, Distance=0.05), NN('ShaderNodeTexCoord')
        l.new(c.outputs['Object'], no.inputs['Vector'])
        l.new(no.outputs[0], bu.inputs['Height'])
        l.new(bu.outputs[0], b.inputs['Normal'])
        V = [(RK * x, RK * y, VODA) for x, y in kruh] + [(0, 0, VODA)]
        sit('hladina', np.array(V), [(S, q, (q + 1) % S) for q in range(S)], None, 0, False).data.materials.append(m)
        clun((6.0, -2.4), 0.55)
        svetlo('AREA', (0, 0, HK - 1.2), (0, 0, 0), 5200, (1.0, 0.90, 0.76), 7)
        svetlo('AREA', (-13.5, -5, 24), (6, 3, 8), 900, (1.0, 0.86, 0.68), 3)
        svetlo('POINT', (6.4, -2.0, VODA + 1.9), (0, 0, 0), 110, (1.0, 0.88, 0.70), 0.12).visible_glossy = False
        rendruj(out, W, round(W * 9 / 16), vz, (0.02, 0.025, 0.03), 0.5, False, 0.85, LOOK)
        mista(out, clun=(6.0, -2.4, VODA + 0.9), hladina=(9, 6, VODA), stena=(RK, 2, 20))
        return
    # potmě: jen náznak modrého světla z hloubky, na kopulích slabé odlesky
    svetlo('AREA', (0, 0, HK - 1.0), (0, 0, 0), 1500, (0.45, 0.65, 1.0), 10)
    svetlo('AREA', (-10, 8, 6), (10, -3, 16), 260, (0.95, 0.65, 0.40), 4)
    rendruj(out, W, round(W * 9 / 16), vz, (0.01, 0.02, 0.04), 0.4, False, -0.9, LOOK)
    cidla_obraz(out, P, N, W, round(W * 9 / 16))


def cidla_obraz(out, P, N, W, H):
    """poloha každého čidla v obraze (uint16, 0–65535) a jeho poloha v nádrži v cm (int16): aplikace rozsvítí ta správná"""
    from bpy_extras.object_utils import world_to_camera_view as w2c
    from mathutils import Vector

    bpy.context.view_layer.update()
    r = []
    for p, n in zip(P, N):
        q = w2c(B.sc, B.sc.camera, Vector(p + n * 0.12))
        if q.z > 0.5 and -0.03 < q.x < 1.03 and -0.03 < q.y < 1.03:
            r.append((round((q.x + 0.1) / 1.2 * 65535), round((1.1 - q.y) / 1.2 * 65535), *(round(c * 100) + 32768 for c in p)))
    np.array(r, np.uint16).tofile(os.path.splitext(out)[0] + '_cidla.bin')
    print('v záběru', len(r))


def clun(xy, smer):
    """gumový člun 3,2 m a dva lidé v bílých kombinézách"""
    x0, y0 = xy
    ca, sa = math.cos(smer), math.sin(smer)
    m = lesk('guma', (0.52, 0.045, 0.02), 0.38)
    V, F, n1, n2 = [], [], 72, 16
    for i in range(n1):
        t = i / n1 * 2 * math.pi
        # ovál s přídí
        c, s = math.cos(t), math.sin(t)
        X, Y = 1.45 * np.sign(c) * abs(c) ** 0.62, 0.62 * np.sign(s) * abs(s) ** 0.7 * (1 - 0.35 * max(0, c) ** 3)
        nx, ny = c / 1.45, s / 0.62
        q = math.hypot(nx, ny)
        nx, ny = nx / q, ny / q
        z = 0.20 + 0.16 * max(0, c) ** 3
        for k in range(n2):
            f = k / n2 * 2 * math.pi
            r = 0.21
            u, v = X + nx * r * math.cos(f), Y + ny * r * math.cos(f)
            V.append((x0 + u * ca - v * sa, y0 + u * sa + v * ca, VODA + z + r * math.sin(f)))
    F = [(i * n2 + k, ((i + 1) % n1) * n2 + k, ((i + 1) % n1) * n2 + (k + 1) % n2, i * n2 + (k + 1) % n2) for i in range(n1) for k in range(n2)]
    sit('clun', np.array(V), F, None, 0).data.materials.append(m)
    pd = [(x0 + u * ca - v * sa, y0 + u * sa + v * ca, VODA + 0.13) for u, v in ((-1.4, -0.5), (1.3, -0.4), (1.3, 0.4), (-1.4, 0.5))]
    sit('dno', np.array(pd), [(0, 1, 2, 3)], None, 0, False).data.materials.append(lesk('dnoc', (0.05, 0.05, 0.055), 0.6))
    for u, v, s, sem in ((-0.55, 0.05, 0.6, 1), (0.55, -0.05, 2.3, 4)):
        o = chodec(x0 + u * ca - v * sa, y0 + u * sa + v * ca, smer + s, sem, volne=3.2)
        o.location.z = VODA + 0.13
        at = o.data.color_attributes['Col']
        C = np.zeros(len(o.data.vertices) * 4, np.float32)
        at.data.foreach_get('color', C)
        C = C.reshape(-1, 4)
        z = np.array([q.co.z for q in o.data.vertices])
        kuze = (C[:, 0] > 0.38) & (C[:, 0] < 0.46) & (C[:, 1] > 0.2)
        C[~kuze, :3] = (0.78, 0.80, 0.82)
        C[(z > 1.60) & ~kuze, :3] = (0.85, 0.52, 0.04)
        at.data.foreach_set('color', C.ravel())


# ---------------------------------------------------------------- SNO
def fibonacci(n, r):
    k = np.arange(n) + 0.5
    z = 1 - 2 * k / n
    f = k * math.pi * (3 - math.sqrt(5))
    q = np.sqrt(1 - z * z)
    return np.c_[q * np.cos(f), q * np.sin(f), z] * r


def koule(out, W=1600, vz=64):
    """SNO v řezu: přední čtvrtina koule čidel je odebraná, uvnitř akrylová koule s těžkou vodou"""
    cisto()
    RP, RA = 8.4, 6.0
    P = fibonacci(9438, RP)
    N = -P / RP
    kam = np.array([0.4, -21.0, 3.6])
    # odebrat, co je mezi kamerou a středem (kruhové okno do koule)
    v = kam / np.linalg.norm(kam)
    vid = (P / RP) @ v < 0.44
    V, F, _ = cidlo_sit(0.135, 0.075, 18)
    o = sit('cidlo', V, F, None, 0)
    o.data.materials.append(cidlo_material('cidlo8', 0.135, ((0.66, 0.46, 0.20), (0.80, 0.58, 0.28), (0.72, 0.47, 0.17), (0.48, 0.27, 0.09), (0.90, 0.80, 0.62))))
    o.hide_render = True
    rozmisti(o.data, P[vid], N[vid])
    # nosná konstrukce: geodetická koule z tyčí za čidly
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=8.9)
    g = bpy.context.object
    X = np.array([q.co for q in g.data.vertices])
    E = [tuple(e.vertices) for e in g.data.edges]
    bpy.data.objects.remove(g)
    ocel = kov('ocel', (0.42, 0.43, 0.45), 0.35)
    V, F = [], []
    for i, j in E:
        a, b = X[i], X[j]
        m = (a + b) / 2
        if (m / np.linalg.norm(m)) @ v > 0.47:
            continue
        d = (b - a) / np.linalg.norm(b - a)
        p = np.cross(d, m)
        p /= np.linalg.norm(p)
        q = np.cross(d, p)
        n = len(V)
        for c in (a, b):
            for k in range(8):
                f = k / 8 * 2 * math.pi
                V.append(tuple(c + (p * math.cos(f) + q * math.sin(f)) * 0.045))
        F += [(n + k, n + (k + 1) % 8, n + 8 + (k + 1) % 8, n + 8 + k) for k in range(8)]
    sit('konstrukce', np.array(V), F, None, 0).data.materials.append(ocel)
    # černá zástěna za čidly
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=RP + 0.05)
    g = bpy.context.object
    X = np.array([q.co for q in g.data.vertices])
    f = [p for p in g.data.polygons]
    keep = [tuple(p.vertices) for p in f if (np.mean(X[list(p.vertices)], 0) / RP) @ v < 0.455]
    bpy.data.objects.remove(g)
    sit('zastena', X, keep, None, 0).data.materials.append(lesk('zast', (0.012, 0.012, 0.014), 0.5))
    # akrylová koule: tenká skořepina 5,5 cm, hrdlo nahoru, závěsná lana
    m = bpy.data.materials.new('akryl')  # ve vodě skoro neviditelný: průhledný, na okraji odlesk
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    ven = next(q for q in n if q.type == 'OUTPUT_MATERIAL')
    pr, od, fr, mi = (n.new(q) for q in ('ShaderNodeBsdfTransparent', 'ShaderNodeBsdfGlossy', 'ShaderNodeFresnel', 'ShaderNodeMixShader'))
    pr.inputs[0].default_value = (0.90, 0.965, 1.0, 1)
    od.inputs['Roughness'].default_value = 0.03
    od.inputs['Color'].default_value = (0.80, 0.93, 1.0, 1)
    fr.inputs['IOR'].default_value = 1.30
    ml = n.new('ShaderNodeMath')
    ml.operation = 'MULTIPLY'
    ml.inputs[1].default_value = 0.34
    l.new(fr.outputs[0], ml.inputs[0])
    for a, c in ((ml.outputs[0], mi.inputs[0]), (pr.outputs[0], mi.inputs[1]), (od.outputs[0], mi.inputs[2]), (mi.outputs[0], ven.inputs['Surface'])):
        l.new(a, c)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=192, ring_count=128, radius=RA)
    bpy.ops.object.shade_smooth()
    bpy.context.object.data.materials.append(m)
    # lepené spáry akrylových desek
    spara = sklenena('spara', (0.30, 0.38, 0.44), (0.30, 0.42, 0.50), 0.30, 1.0, 0.0)
    for z, n in ((-4.6, 0), (-2.4, 0), (0.0, 0), (2.4, 0), (4.6, 0)):
        bpy.ops.mesh.primitive_torus_add(major_radius=math.sqrt(RA * RA - z * z), minor_radius=0.011, major_segments=160, minor_segments=6, location=(0, 0, z))
        bpy.context.object.data.materials.append(spara)
    for k in range(20):
        a = k / 20 * 2 * math.pi
        t = np.linspace(-0.88, 0.88, 40)
        V, F = [], []
        for i, q in enumerate(t):
            c, s = math.cos(q), math.sin(q)
            for d in (-0.011, 0.011):
                V.append(((RA + 0.01) * c * math.cos(a) - d * math.sin(a), (RA + 0.01) * c * math.sin(a) + d * math.cos(a), (RA + 0.01) * s))
            if i:
                F.append((2 * i - 2, 2 * i - 1, 2 * i + 1, 2 * i))
        sit('spara', np.array(V), F, None, 0).data.materials.append(spara)
    valec(0.75, 5.2, (0, 0, RA + 2.3), m, seg=96, vnitrni=0.68)
    lano = lesk('lano', (0.34, 0.32, 0.27), 0.7)
    for k in range(10):
        a = (k + 0.5) / 10 * 2 * math.pi
        q = np.array([math.cos(a), math.sin(a), 0])
        A, C = q * (RA + 0.05), q * 5.2 + np.array([0, 0, 10.5])
        d = (C - A) / np.linalg.norm(C - A)
        p = np.cross(d, (0, 0, 1.0))
        p /= np.linalg.norm(p)
        w = np.cross(d, p)
        V = [tuple(c + (p * math.cos(f) + w * math.sin(f)) * 0.017) for c in (A, C) for f in np.linspace(0, 2 * math.pi, 6, endpoint=False)]
        sit('lano', np.array(V), [(i, (i + 1) % 6, 6 + (i + 1) % 6, 6 + i) for i in range(6)], None, 0).data.materials.append(lano)
    # skalní dutina (sud 22 × 34 m) se stříkaným povrchem
    m2, b2, N2, l2 = uzly('skala')
    c, no, vo = N2('ShaderNodeTexCoord'), N2('ShaderNodeTexNoise', Scale=0.9, Detail=9.0, Roughness=0.62), N2('ShaderNodeTexNoise', Scale=0.16, Detail=3.0)
    for q in (no, vo):
        l2.new(c.outputs['Object'], q.inputs['Vector'])
    rr = rampa(N2, [(0.30, (0.016, 0.018, 0.024)), (0.55, (0.055, 0.060, 0.075)), (0.8, (0.12, 0.13, 0.15))])
    l2.new(no.outputs[0], rr.inputs[0])
    l2.new(rr.outputs[0], b2.inputs['Base Color'])
    bu = N2('ShaderNodeBump', Strength=0.9, Distance=0.35)
    l2.new(no.outputs[0], bu.inputs['Height'])
    l2.new(bu.outputs[0], b2.inputs['Normal'])
    b2.inputs['Roughness'].default_value = 0.8
    r = np.random.default_rng(3)
    S, Z = 180, 80
    V = []
    for i in range(Z + 1):
        z = -17 + 34 * i / Z
        q = 11 + 2.2 * (1 - (z / 17) ** 2)
        for k in range(S):
            a = k / S * 2 * math.pi
            d = 0.35 * math.sin(3.1 * a + z * 0.7) * math.sin(5.3 * a - z * 0.4) + r.normal(0, 0.05)
            V.append(((q + d) * math.cos(a), (q + d) * math.sin(a), z))
    F = [(i * S + k, i * S + (k + 1) % S, (i + 1) * S + (k + 1) % S, (i + 1) * S + k) for i in range(Z) for k in range(S) if math.sin((k + 0.5) / S * 2 * math.pi) > -0.5]
    sit('dutina', np.array(V), F, None, 0).data.materials.append(m2)
    # plošina s člověkem pro měřítko
    kvadr((0, 3.5, 11.2), (24, 14, 0.25), ocel, 0.02)
    for q in (-6, -3, 3, 6):
        kvadr((q, 1.0, 11.0), (0.18, 9, 0.3), ocel, 0.02)
    svetlo('POINT', (-9, -12, 13), (0, 0, 0), 5200, (0.90, 0.94, 1.0), 0.9)
    svetlo('POINT', (12, -9, -6), (0, 1, 0), 3000, (1.0, 0.72, 0.42), 0.9)
    svetlo('POINT', (0, 0, 0), (0, 0, 0), 620, (0.62, 0.80, 1.0), 1.4).visible_camera = False
    svetlo('AREA', (0, 7.0, 10.0), (0, 2, 0), 900, (0.75, 0.86, 1.0), 6)
    kamera(kam, (0, 0, 0.35), 24)  # koule zabere dvě třetiny výšky, pruhy kina ji neuříznou
    B.sc.cycles.transmission_bounces = 10
    rendruj(out, W, round(W * 9 / 16), vz, (0.02, 0.03, 0.05), 0.25, False, 0.25, LOOK)
    mista(out, stred=(0, 0, 0), okraj=(RA, 0, 0), vrch=(0, 0, RA), dno=(0, 0, -RA), hrdlo=(0, 0, RA + 3), cidla=(-RP * 0.86, 0, RP * 0.5))


# ---------------------------------------------------------------- Země v řezu
def rez(out, W=1500, vz=64):
    """polovina Země za rovinou poledníku 15° v. d. – 165° z. d. (o půlnoci v ní leží pozorovatel, střed Země i Slunce);
    osa x obrazu = rovina řezu, pozorovatel (50,5° s. š.) je nahoře. Vrstvy ve skutečných poloměrech (PREM 1981)."""
    cisto()
    R1, R2 = 1221.5 / 6371, 3480 / 6371
    fi = math.radians(50.52)
    # povrch: polokoule s mapou, za rovinou řezu (y > 0 = od kamery)
    n1, n2 = 200, 200
    V, F, U = [], [], []
    for i in range(n1 + 1):
        t = math.pi * i / n1  # od pozorovatele (nahoře) k protinožci
        for k in range(n2 + 1):
            f = math.pi * k / n2  # 0 = pravý okraj, π = levý okraj řezu, dozadu
            V.append((math.sin(t) * math.cos(f), math.sin(t) * math.sin(f), math.cos(t)))
    V = np.array(V)

    def zemepis(p):
        """bod modelu → šířka, délka: z = pozorovatel, x = v rovině poledníku (k severu záporné), y = kolmo na rovinu (na východ)"""
        nah = np.array([math.cos(fi), 0, math.sin(fi)])  # pozorovatel v soustavě (poledník 15°, východ, pól)
        jih = np.array([math.sin(fi), 0, -math.cos(fi)])  # vodorovně k jihu
        q = p[:, 2:3] * nah + p[:, 0:1] * jih + p[:, 1:2] * np.array([0, 1.0, 0])
        return np.degrees(np.arcsin(np.clip(q[:, 2], -1, 1))), np.degrees(np.arctan2(q[:, 1], q[:, 0])) + 15.22

    sir, dél = zemepis(V)
    u, w = (dél + 180) / 360, (sir + 90) / 180
    for i in range(n1):
        for k in range(n2):
            q = (i * (n2 + 1) + k, (i + 1) * (n2 + 1) + k, (i + 1) * (n2 + 1) + k + 1, i * (n2 + 1) + k + 1)
            uu = [u[j] for j in q]
            m = max(uu)
            uu = [x + 1 if m - x > 0.5 else x for x in uu]
            F.append(q)
            U.append([(x, w[j]) for x, j in zip(uu, q)])
    m, b, N, l = uzly('povrch')
    t = N('ShaderNodeTexImage')
    t.image = bpy.data.images.load(zeme_png())
    l.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.7
    sit('povrch', V, F, U, 0).data.materials.append(m)
    kotouc('plast', R2, 1.0, 0.0, plast_material())
    # vnější jádro je zapuštěné, vnitřní vystupuje jako koule
    H = 0.05
    S = 256
    a = np.linspace(0, 2 * math.pi, S, endpoint=False)
    V = [(R2 * math.cos(q), y, R2 * math.sin(q)) for y in (0.0, H) for q in a]
    sit('hrana', np.array(V), [(k, (k + 1) % S, S + (k + 1) % S, S + k) for k in range(S)], None, 0).data.materials.append(zhave('hrana', (1.0, 0.36, 0.06), 0.9))
    kotouc('jadro', 0.0, R2, H, jadro_material(R2))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=R1, location=(0, H, 0))
    bpy.ops.object.shade_smooth()
    bpy.context.object.data.materials.append(vnitrni_material())
    # dvě rozlehlé oblasti u dna pláště: pod Afrikou a pod Tichým oceánem
    for jm, (a0, a1, v) in OBLASTI.items():
        hrbol(jm, R2, a0, a1, v)
    svetlo('SUN', (-6, -7, 5), (0, 0, 0), 1.2, (1.0, 0.97, 0.92), 0.02)
    svetlo('SUN', (-7, 1.5, 6), (0, 0, 0), 5.5, (1.0, 0.98, 0.95), 0.02)
    svetlo('AREA', (5, -6, -2), (0, 0, 0), 120, (0.45, 0.62, 1.0), 4)
    kamera((-4.6, -6.5, 2.5), (0.0, 0.10, 0.0), 122)
    B.sc.render.film_transparent = True
    rendruj(out, W, W, vz, (0.10, 0.13, 0.20), 0.35, True, -0.15, neutralni=True)
    b_ = {f'k{i}': (math.sin(q), 0, math.cos(q)) for i, q in enumerate(np.linspace(0, 2 * math.pi, 12, endpoint=False))}
    ul = math.radians(180 - 2 * (90 - 62.9))
    # cesta neutrina: tětiva od vstupu v Tichém oceánu k pozorovateli; cN = podíl cesty v setinách (záporné = ještě před Zemí)
    vs = np.array([math.sin(ul), 0, math.cos(ul)])
    b_.update({f'c{round(q * 100)}': vs + (np.array([0, 0, 1.0]) - vs) * q for q in (-1.4, -0.7, -0.3, 0, 0.165, 0.3307, 0.5, 0.6693, 0.835, 1, 1.12)})
    mista(out, stred=(0, 0, 0), ty=(0, 0, 1), vstup=(math.sin(ul), 0, math.cos(ul)), osax=(1, 0, 0), j1=(R2, 0, 0), afrika=stred_oblasti('afrika', R2), pacifik=stred_oblasti('pacifik', R2), **b_)


def uhel(sirka, strana):
    """poloha na obvodu řezu (rad od pozorovatele po směru x > 0 = k jihu) pro šířku na poledníku 15° v. d. (0) nebo 165° z. d. (1)"""
    return math.radians(50.52 - sirka) if strana == 0 else math.radians(50.52 + 180 + sirka)


# střed asi 15° j. š. pod Afrikou a 10° j. š. pod Tichým oceánem, výška až 1 000 km (Garnero a McNamara 2008)
OBLASTI = dict(afrika=(uhel(12, 0), uhel(-42, 0), 1000 / 6371), pacifik=(uhel(-34, 1), uhel(18, 1), 700 / 6371))


def stred_oblasti(jm, r):
    a0, a1, v = OBLASTI[jm]
    a = (a0 + a1) / 2
    q = r + v * 0.45
    return (q * math.sin(a), -0.02, q * math.cos(a))


def hrbol(jm, r, a0, a1, v):
    """rozlehlá hromada na hranici jádra a pláště: v rovině řezu, mírně vystouplá"""
    rr = np.random.default_rng(len(jm) * 7)
    A, K = 90, 12
    f = [rr.uniform(0, 6.28) for _ in range(5)]
    V, F = [], []
    for i in range(A + 1):
        u = i / A
        a = a0 + (a1 - a0) * u
        ob = math.sin(math.pi * u) ** 0.42 * (0.72 + 0.14 * math.sin(5 * u * 3.1 + f[0]) + 0.10 * math.sin(11 * u * 3.1 + f[1]) + 0.05 * math.sin(23 * u * 3.1 + f[2]))
        for k in range(K + 1):
            w = k / K
            q = r + v * ob * w
            V.append((q * math.sin(a), -0.055 * math.sin(math.pi * min(1, w * 0.92 + 0.08)) ** 0.6 * math.sin(math.pi * u) ** 0.3, q * math.cos(a)))
    F = [(i * (K + 1) + k, i * (K + 1) + k + 1, (i + 1) * (K + 1) + k + 1, (i + 1) * (K + 1) + k) for i in range(A) for k in range(K)]
    m, b, N, l = uzly('oblast')
    c, no = N('ShaderNodeTexCoord'), N('ShaderNodeTexNoise', Scale=16.0, Detail=8.0, Roughness=0.65)
    l.new(c.outputs['Object'], no.inputs['Vector'])
    rp = rampa(N, [(0.32, (0.045, 0.010, 0.012)), (0.52, (0.12, 0.022, 0.016)), (0.72, (0.30, 0.055, 0.02))])
    l.new(no.outputs[0], rp.inputs[0])
    l.new(rp.outputs[0], b.inputs['Base Color'])
    l.new(rp.outputs[0], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 0.5
    b.inputs['Roughness'].default_value = 0.75
    bu = N('ShaderNodeBump', Strength=0.7, Distance=0.03)
    l.new(no.outputs[0], bu.inputs['Height'])
    l.new(bu.outputs[0], b.inputs['Normal'])
    sit(jm, np.array(V), F, None, 0).data.materials.append(m)


def zeme_png():
    from PIL import Image

    f = '/tmp/r/zeme4k.png'
    if not os.path.exists(f):
        Image.open(os.path.join(KOREN, 'dist/maps/hi/earth.webp')).convert('RGB').resize((4096, 2048)).save(f)
    return f


def kotouc(jm, r0, r1, y, m, S=360, K=60):
    V, F = [], []
    for i in range(K + 1):
        q = r0 + (r1 - r0) * i / K
        for k in range(S):
            a = k / S * 2 * math.pi
            V.append((q * math.sin(a), y, q * math.cos(a)))
    F = [(i * S + k, i * S + (k + 1) % S, (i + 1) * S + (k + 1) % S, (i + 1) * S + k) for i in range(K) for k in range(S)]
    sit(jm, np.array(V), F, None, 0, False).data.materials.append(m)


def zhave(jm, barva, sila):
    m, b, N, l = uzly(jm)
    b.inputs['Base Color'].default_value = (*barva, 1)
    b.inputs['Emission Color'].default_value = (*barva, 1)
    b.inputs['Emission Strength'].default_value = sila
    return m


def polomer(N, l):
    c = N('ShaderNodeTexCoord')
    d = N('ShaderNodeVectorMath')
    d.operation = 'LENGTH'
    l.new(c.outputs['Object'], d.inputs[0])
    return c, d


def plast_material():
    """kamenný plášť: k jádru žhavější, stoupající a klesající proudy (zkreslený šum), rozhraní 660 km, tenká kůra"""
    m, b, N, l = uzly('plast')
    c, d = polomer(N, l)
    n1 = N('ShaderNodeTexNoise', Scale=5.5, Detail=7.0, Roughness=0.62, Distortion=1.9)
    n2 = N('ShaderNodeTexNoise', Scale=34.0, Detail=8.0, Roughness=0.7)
    for q in (n1, n2):
        l.new(c.outputs['Object'], q.inputs['Vector'])
    k = N('ShaderNodeMath')
    k.operation = 'MULTIPLY_ADD'
    k.inputs[1].default_value = 0.16
    l.new(n1.outputs[0], k.inputs[0])
    l.new(d.outputs['Value'], k.inputs[2])
    k2 = N('ShaderNodeMath')
    k2.operation = 'MULTIPLY_ADD'
    k2.inputs[1].default_value = 0.05
    l.new(n2.outputs[0], k2.inputs[0])
    l.new(k.outputs[0], k2.inputs[2])
    # vstup = poloměr + 0,105 (průměr šumu); poloha v rampě = vstup / 1,25
    rp = rampa(
        N,
        [
            ((q + 0.105) / 1.25, c_)
            for q, c_ in (
                (0.540, (1.0, 0.33, 0.045)),
                (0.60, (0.86, 0.20, 0.026)),
                (0.70, (0.58, 0.105, 0.018)),
                (0.82, (0.34, 0.058, 0.016)),
                (0.885, (0.24, 0.044, 0.016)),
                (0.915, (0.155, 0.034, 0.018)),
                (1.0, (0.105, 0.030, 0.020)),
            )
        ],
    )
    kk = N('ShaderNodeMath')
    kk.operation = 'DIVIDE'
    kk.inputs[1].default_value = 1.25
    l.new(k2.outputs[0], kk.inputs[0])
    l.new(kk.outputs[0], rp.inputs[0])
    # kůra a oceán na samém okraji
    kr = rampa(N, [(0.0, (0, 0, 0)), (0.9925, (0, 0, 0)), (0.9945, (1, 1, 1)), (1.0, (1, 1, 1))])
    l.new(d.outputs['Value'], kr.inputs[0])
    mx = N('ShaderNodeMixRGB')
    mx.inputs['Color2'].default_value = (0.32, 0.25, 0.20, 1)
    l.new(kr.outputs[0], mx.inputs['Fac'])
    l.new(rp.outputs[0], mx.inputs['Color1'])
    l.new(mx.outputs[0], b.inputs['Base Color'])
    l.new(rp.outputs[0], b.inputs['Emission Color'])
    es = rampa(N, [(0.0, (1, 1, 1)), (0.546, (0.85, 0.85, 0.85)), (0.75, (0.38, 0.38, 0.38)), (0.985, (0.12, 0.12, 0.12)), (1.0, (0, 0, 0))])
    l.new(d.outputs['Value'], es.inputs[0])
    l.new(es.outputs[0], b.inputs['Emission Strength'])
    b.inputs['Roughness'].default_value = 0.72
    bu = N('ShaderNodeBump', Strength=0.55, Distance=0.02)
    l.new(k2.outputs[0], bu.inputs['Height'])
    l.new(bu.outputs[0], b.inputs['Normal'])
    return m


def jadro_material(r):
    """vnější jádro: tekuté železo, žhavé víry"""
    m, b, N, l = uzly('jadro')
    c, d = polomer(N, l)
    n = N('ShaderNodeTexNoise', Scale=7.0, Detail=9.0, Roughness=0.58, Distortion=3.2)
    l.new(c.outputs['Object'], n.inputs['Vector'])
    k = N('ShaderNodeMath')
    k.operation = 'MULTIPLY_ADD'
    k.inputs[1].default_value = -0.9
    k.inputs[2].default_value = 1.05
    l.new(d.outputs['Value'], k.inputs[0])
    q = N('ShaderNodeMath')
    q.operation = 'MULTIPLY_ADD'
    q.inputs[1].default_value = 0.75
    l.new(n.outputs[0], q.inputs[0])
    l.new(k.outputs[0], q.inputs[2])
    rp = rampa(N, [(0.50, (0.62, 0.085, 0.006)), (0.74, (0.90, 0.25, 0.010)), (0.90, (0.98, 0.44, 0.030)), (1.0, (1.0, 0.64, 0.12))])
    o = N('ShaderNodeMath')
    o.operation = 'DIVIDE'
    o.inputs[1].default_value = 1.35
    l.new(q.outputs[0], o.inputs[0])
    l.new(o.outputs[0], rp.inputs[0])
    l.new(rp.outputs[0], b.inputs['Base Color'])
    l.new(rp.outputs[0], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 0.72
    b.inputs['Roughness'].default_value = 0.35
    return m


def vnitrni_material():
    m, b, N, l = uzly('vnitrni')
    c = N('ShaderNodeTexCoord')
    n = N('ShaderNodeTexNoise', Scale=9.0, Detail=6.0)
    l.new(c.outputs['Object'], n.inputs['Vector'])
    rp = rampa(N, [(0.3, (1.0, 0.52, 0.12)), (0.65, (1.0, 0.80, 0.40))])
    l.new(n.outputs[0], rp.inputs[0])
    l.new(rp.outputs[0], b.inputs['Base Color'])
    l.new(rp.outputs[0], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 1.15
    b.inputs['Roughness'].default_value = 0.3
    b.inputs['Metallic'].default_value = 0.4
    return m


# ---------------------------------------------------------------- Homestake (Davis)
def homestake(out, W=1600, vz=48):
    """nádrž 6,1 × 14,6 m s 380 m³ čisticí kapaliny v dutině zlatého dolu, 1 478 m pod zemí; vedle člověk"""
    cisto()
    m, b, N, l = uzly('natier')
    c, n = N('ShaderNodeTexCoord'), N('ShaderNodeTexNoise', Scale=1.4, Detail=9.0, Roughness=0.68)
    l.new(c.outputs['Object'], n.inputs['Vector'])
    rp = rampa(N, [(0.34, (0.20, 0.095, 0.045)), (0.44, (0.40, 0.42, 0.40)), (0.75, (0.52, 0.55, 0.53))])
    l.new(n.outputs[0], rp.inputs[0])
    l.new(rp.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.42
    b.inputs['Metallic'].default_value = 0.25
    # válec s klenutými dny
    r, L = 3.05, 14.6
    prof = [(0, 0)] + [(r * math.sin(t), 1.0 - 1.0 * math.cos(t)) for t in np.linspace(0.08, math.pi / 2, 14)]
    prof = [(q, h) for q, h in prof] + [(r, L * k / 12) for k in range(2, 11)] + [(r * math.cos(t), L - 1.0 + 1.0 * math.sin(t)) for t in np.linspace(0, math.pi / 2 - 0.08, 14)] + [(0, L)]
    S = 128
    V = [(h - L / 2, q * math.cos(a), q * math.sin(a) + 3.75) for q, h in prof for a in np.linspace(0, 2 * math.pi, S, endpoint=False)]
    F = [(i * S + k, (i + 1) * S + k, (i + 1) * S + (k + 1) % S, i * S + (k + 1) % S) for i in range(len(prof) - 1) for k in range(S)]
    sit('nadrz', np.array(V), F, None, 0).data.materials.append(m)
    ocel, zluta = kov('ocel', (0.20, 0.20, 0.21), 0.5), lesk('zluta', (0.65, 0.40, 0.03), 0.5)
    for x in np.linspace(-6.2, 6.2, 8):
        bpy.ops.mesh.primitive_torus_add(major_radius=r + 0.03, minor_radius=0.07, major_segments=128, minor_segments=8, location=(x, 0, 3.75), rotation=(0, math.pi / 2, 0))
        bpy.context.object.data.materials.append(ocel)
    for x in (-4.6, 0, 4.6):
        kvadr((x, 0, 0.42), (0.7, 5.6, 0.85), lesk('beton', (0.22, 0.21, 0.20), 0.9), 0.03)
    # lávka se zábradlím nahoře a žebřík
    kvadr((0, 0, 7.05), (15.0, 1.5, 0.08), ocel, 0.01)
    for y in (-0.72, 0.72):
        for z in (7.55, 8.05):
            valec(0.024, 15.0, (-7.5, y, z), zluta, (1, 0, 0), 10)
        for x in np.linspace(-7.4, 7.4, 11):
            valec(0.022, 1.0, (x, y, 7.05), zluta, (0, 0, 1), 10)
    for y in (-3.45, -3.05):
        valec(0.03, 8.0, (5.4, y - 0.1, 0.0), zluta, (0, 0, 1), 10)
    for z in np.arange(0.4, 7.4, 0.32):
        valec(0.018, 0.40, (5.4, -3.55, z), zluta, (0, 1, 0), 8)
    # skalní dutina
    skala = skala_material()
    rr = np.random.default_rng(11)
    f = rr.uniform(0, 6.28, (14, 3))
    k_ = rr.normal(0, 1, (14, 3)) * np.linspace(0.35, 3.4, 14)[:, None]
    Q = 170
    V = []
    for i in range(Q + 1):
        x = -15 + 30 * i / Q
        for k in range(Q + 1):
            a = -0.18 + (math.pi + 0.36) * k / Q
            q = np.array([x, 6.9 * math.cos(a), 0.2 + 9.4 * max(0, math.sin(a)) ** 0.75 if math.sin(a) > 0 else 0.0])
            d = sum(math.sin(k_[j] @ q + f[j, 0]) / (1 + j * 0.55) for j in range(14)) * 0.30
            V.append((x, q[1] * (1 + d * 0.10), max(-0.1, q[2] * (1 + d * 0.10))))
    F = [(i * (Q + 1) + k, i * (Q + 1) + k + 1, (i + 1) * (Q + 1) + k + 1, (i + 1) * (Q + 1) + k) for i in range(Q) for k in range(Q)]
    F = [q for q in F if np.mean([V[j][1] for j in q]) > -2.2 or np.mean([V[j][2] for j in q]) > 8.2]
    sit('dutina', np.array(V), F, None, 0, False).data.materials.append(skala)
    for x in (-15, 13):
        V = [(x, y, z) for y in np.linspace(-9, 9, 30) for z in np.linspace(-0.2, 12, 24)]
        V = [(x + 0.35 * math.sin(y * 1.7 + z) + 0.25 * math.sin(z * 2.3 - y), y, z) for x, y, z in V]
        sit('celo', np.array(V), [(i * 24 + k, i * 24 + k + 1, (i + 1) * 24 + k + 1, (i + 1) * 24 + k) for i in range(29) for k in range(23)], None, 1, False).data.materials.append(skala)
    kvadr((0, -3, -0.16), (34, 26, 0.3), lesk('podlaha', (0.085, 0.080, 0.075), 0.55), 0.01)
    chodec(-5.6, -4.6, 0.5, 2)
    for x in (-6.5, 0.0, 6.5):
        svetlo('AREA', (x, -1.6, 9.0), (x * 0.9, -2.5, 0), 420, (1.0, 0.80, 0.52), 0.5)
    svetlo('AREA', (-9, -9, 5.0), (0, 0, 3), 420, (0.70, 0.82, 1.0), 3)
    kamera((-10.5, -14.2, 3.3), (-0.4, 0.2, 4.15), 27)
    rendruj(out, W, round(W * 9 / 16), vz, (0.02, 0.02, 0.025), 0.4, False, 0.1, LOOK)
    mista(out, nadrz=(0, -3, 4), clovek=(-5.6, -4.6, 1.8), lavka=(2, 0, 8))


def skala_material():
    m, b, N, l = uzly('skala')
    c, n1, n2 = N('ShaderNodeTexCoord'), N('ShaderNodeTexNoise', Scale=0.7, Detail=10.0, Roughness=0.66), N('ShaderNodeTexVoronoi', Scale=0.9)
    for q in (n1, n2):
        l.new(c.outputs['Object'], q.inputs['Vector'])
    rp = rampa(N, [(0.30, (0.028, 0.024, 0.022)), (0.55, (0.10, 0.085, 0.072)), (0.8, (0.21, 0.18, 0.15))])
    l.new(n1.outputs[0], rp.inputs[0])
    l.new(rp.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.85
    bu, bu2 = N('ShaderNodeBump', Strength=1.0, Distance=0.5), N('ShaderNodeBump', Strength=0.8, Distance=0.5)
    l.new(n2.outputs['Distance'], bu.inputs['Height'])
    l.new(n1.outputs[0], bu2.inputs['Height'])
    l.new(bu.outputs[0], bu2.inputs['Normal'])
    l.new(bu2.outputs[0], b.inputs['Normal'])
    return m


SCENY = dict(nadrz=nadrz, nadrz_t=lambda *a: nadrz(*a, tma=True), nadrz_p=lambda *a: nadrz(*a, plakat=True), koule=koule, rez=rez, homestake=homestake)
if __name__ == '__main__':
    a = sys.argv
    SCENY[a[1]](a[2], *(int(q) for q in a[3:]))

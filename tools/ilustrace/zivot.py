"""Obrazy k příběhu P15 Buňka, která nikdy neumřela (3.2), vlastní modely v Cycles.
python3 tools/ilustrace/zivot.py <scéna> <výstup.png> [šířka] [vzorků]
prst (článek prstu a rybka Myllokunmingia asi 2,8 cm), stopy (Zachełmie), koule (sněhová Země), lava, ocean, srazka (Theia),
bunka (buňka s jádrem), sinice, luca, mito (mitochondrie v řezu)."""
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

LOOK = 'AgX - Medium High Contrast'


def uzly(jm):
    m = bpy.data.materials.new(jm)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')

    def N(typ, **k):
        q = n.new(typ)
        for a, v in k.items():
            a = a.replace('_', ' ')
            if a in q.inputs:
                q.inputs[a].default_value = v
            else:
                setattr(q, a.replace(' ', '_'), v)
        return q

    return m, b, N, l


def rampa(N, body):
    c = N('ShaderNodeValToRGB')
    e = c.color_ramp.elements
    while len(e) < len(body):
        e.new(0.5)
    for q, (p, b) in zip(e, body):
        q.position, q.color = p, (*b, 1)
    return c


def mista(out, **b):
    """polohy bodů scény v obraze (0–1) do JSON vedle PNG: aplikace podle nich kreslí popisky"""
    import json

    from bpy_extras.object_utils import world_to_camera_view as w2c
    from mathutils import Vector

    bpy.context.view_layer.update()
    o = {}
    for k, p in b.items():
        q = w2c(B.sc, B.sc.camera, Vector([float(x) for x in p]))
        o[k] = [round(q.x, 4), round(1 - q.y, 4)]
    json.dump(o, open(os.path.splitext(out)[0] + '.json', 'w'))


def koule_planety(m, r=1.0, seg=256):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r)
    o = bpy.context.object
    bpy.ops.object.shade_smooth()
    o.data.materials.append(m)
    return o


def ovzdusi(barva, r=1.035, sila=1.6, moc=5.0):
    """tenký svítící lem jen na osvětlené straně"""
    m, b, N, l = uzly('ovzdusi')
    out = next(x for x in m.node_tree.nodes if x.type == 'OUTPUT_MATERIAL')
    w = N('ShaderNodeLayerWeight', Blend=0.5)
    p = N('ShaderNodeMath', operation='POWER')
    p.inputs[1].default_value = moc
    l.new(w.outputs['Facing'], p.inputs[0])
    i = N('ShaderNodeMath', operation='SUBTRACT')
    i.inputs[0].default_value = 1.0
    l.new(w.outputs['Facing'], i.inputs[1])
    q = N('ShaderNodeMath', operation='POWER')
    q.inputs[1].default_value = 0.7
    l.new(i.outputs['Value'], q.inputs[0])
    k = N('ShaderNodeMath', operation='MULTIPLY')
    l.new(p.outputs['Value'], k.inputs[0])
    l.new(q.outputs['Value'], k.inputs[1])
    d = N('ShaderNodeBsdfDiffuse')
    d.inputs['Color'].default_value = (*barva, 1)
    t = N('ShaderNodeBsdfTransparent')
    x = N('ShaderNodeMixShader')
    kk = N('ShaderNodeMath', operation='MULTIPLY')
    kk.use_clamp = True
    kk.inputs[1].default_value = sila * 6
    l.new(k.outputs['Value'], kk.inputs[0])
    l.new(kk.outputs['Value'], x.inputs[0])
    l.new(t.outputs[0], x.inputs[1])
    l.new(d.outputs[0], x.inputs[2])
    l.new(x.outputs[0], out.inputs['Surface'])
    o = koule_planety(m, r, 192)
    o.visible_shadow = False
    return o


def planeta(out, W, vz, m, vzd, slunce=4.2, expo=0.1):
    svetlo('SUN', (-5, -4.2, 2.6), (0, 0, 0), slunce, (1.0, 0.96, 0.9), 0.01)
    if vzd:
        ovzdusi(*vzd)
    kamera((0, -9, 0.6), (0, 0, 0), 140)
    B.sc.cycles.transparent_max_bounces = 8
    rendruj(out, W, W, vz, expozice=expo, look=LOOK)


def koule(out, W=900, vz=48):
    cisto()
    m, b, N, l = uzly('led')
    g = N('ShaderNodeNewGeometry')
    s = N('ShaderNodeTexNoise', Scale=2.2, Detail=12, Roughness=0.62, Distortion=0.4)
    l.new(g.outputs['Position'], s.inputs['Vector'])
    c = rampa(N, [(0.28, (0.16, 0.36, 0.56)), (0.43, (0.50, 0.70, 0.85)), (0.58, (0.90, 0.94, 0.97)), (0.8, (0.70, 0.80, 0.88))])
    l.new(s.outputs['Fac'], c.inputs['Fac'])
    # trhliny v ledu: hrany dvou velikostí buněk
    v = N('ShaderNodeTexVoronoi', Scale=5.5, feature='DISTANCE_TO_EDGE')
    d = N('ShaderNodeVectorMath', operation='ADD')
    s2 = N('ShaderNodeTexNoise', Scale=5, Detail=6)
    l.new(g.outputs['Position'], s2.inputs['Vector'])
    sc = N('ShaderNodeVectorMath', operation='SCALE')
    sc.inputs['Scale'].default_value = 0.28
    l.new(s2.outputs['Color'], sc.inputs[0])
    l.new(g.outputs['Position'], d.inputs[0])
    l.new(sc.outputs['Vector'], d.inputs[1])
    l.new(d.outputs['Vector'], v.inputs['Vector'])
    r = N('ShaderNodeMapRange')
    r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = 0.0, 0.022
    l.new(v.outputs['Distance'], r.inputs['Value'])
    x = N('ShaderNodeMix', data_type='RGBA')
    x.inputs[6].default_value = (0.10, 0.26, 0.40, 1)
    l.new(r.outputs['Result'], x.inputs['Factor'])
    l.new(c.outputs['Color'], x.inputs[7])
    l.new(x.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.45
    u = N('ShaderNodeBump', Strength=0.55, Distance=0.02)
    l.new(s.outputs['Fac'], u.inputs['Height'])
    l.new(u.outputs['Normal'], b.inputs['Normal'])
    koule_planety(m)
    planeta(out, W, vz, m, ((0.35, 0.62, 1.0),), 3.4)


def lava(out, W=900, vz=48):
    cisto()
    m, b, N, l = uzly('lava')
    g = N('ShaderNodeNewGeometry')
    s2 = N('ShaderNodeTexNoise', Scale=3.5, Detail=9, Roughness=0.6)
    l.new(g.outputs['Position'], s2.inputs['Vector'])
    sc = N('ShaderNodeVectorMath', operation='SCALE')
    sc.inputs['Scale'].default_value = 0.42
    l.new(s2.outputs['Color'], sc.inputs[0])
    d = N('ShaderNodeVectorMath', operation='ADD')
    l.new(g.outputs['Position'], d.inputs[0])
    l.new(sc.outputs['Vector'], d.inputs[1])
    v = N('ShaderNodeTexVoronoi', Scale=6.5, feature='DISTANCE_TO_EDGE')
    l.new(d.outputs['Vector'], v.inputs['Vector'])
    v2 = N('ShaderNodeTexVoronoi', Scale=19, feature='DISTANCE_TO_EDGE')
    l.new(d.outputs['Vector'], v2.inputs['Vector'])
    ad = N('ShaderNodeMath', operation='MULTIPLY_ADD')
    ad.inputs[1].default_value = 0.55
    l.new(v2.outputs['Distance'], ad.inputs[0])
    l.new(v.outputs['Distance'], ad.inputs[2])
    ve = N('ShaderNodeTexNoise', Scale=1.7, Detail=4)
    l.new(g.outputs['Position'], ve.inputs['Vector'])
    md = N('ShaderNodeMath', operation='MULTIPLY_ADD')
    md.inputs[1].default_value, md.inputs[2].default_value = -0.30, 0.17
    l.new(ve.outputs['Fac'], md.inputs[0])
    sm = N('ShaderNodeMath', operation='ADD')
    l.new(ad.outputs['Value'], sm.inputs[0])
    l.new(md.outputs['Value'], sm.inputs[1])
    c = rampa(N, [(0.0, (1.0, 0.78, 0.34)), (0.022, (1.0, 0.30, 0.04)), (0.060, (0.30, 0.03, 0.005)), (0.11, (0, 0, 0))])
    l.new(sm.outputs['Value'], c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 3.6
    b.inputs['Base Color'].default_value = (0.035, 0.026, 0.024, 1)
    b.inputs['Roughness'].default_value = 0.75
    u = N('ShaderNodeBump', Strength=0.8, Distance=0.03)
    l.new(sm.outputs['Value'], u.inputs['Height'])
    l.new(u.outputs['Normal'], b.inputs['Normal'])
    koule_planety(m)
    planeta(out, W, vz, m, ((1.0, 0.36, 0.12), 1.04, 0.9, 6.5), 2.2)


def ocean(out, W=900, vz=48, pevnina=0):
    """Země krátce po svém vzniku: oceán, pár sopečných ostrovů, narudlý opar a mraky"""
    cisto()
    m, b, N, l = uzly('more')
    g = N('ShaderNodeNewGeometry')
    s = N('ShaderNodeTexNoise', Scale=2.4, Detail=12, Roughness=0.58, Distortion=0.3)
    l.new(g.outputs['Position'], s.inputs['Vector'])
    k0 = -0.105 if pevnina else 0.0  # Země před sněhovou koulí: holé pevniny a modrý vzduch
    c = rampa(N, [(0.0, (0.004, 0.030, 0.075)), (0.60 + k0, (0.008, 0.070, 0.125)), (0.655 + k0, (0.030, 0.20, 0.21)), (0.668 + k0, (0.20, 0.125, 0.080)), (0.80, (0.10, 0.062, 0.045))])
    l.new(s.outputs['Fac'], c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Base Color'])
    r = N('ShaderNodeMapRange')
    r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = 0.655 + k0, 0.67 + k0
    r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = 0.46, 0.9
    l.new(s.outputs['Fac'], r.inputs['Value'])
    l.new(r.outputs['Result'], b.inputs['Roughness'])
    koule_planety(m)
    k, b2, N2, l2 = uzly('mraky')
    g2 = N2('ShaderNodeNewGeometry')
    mp = N2('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1, 1, 2.3)
    l2.new(g2.outputs['Position'], mp.inputs['Vector'])
    n2 = N2('ShaderNodeTexNoise', Scale=2.6, Detail=13, Roughness=0.60, Distortion=1.1)
    l2.new(mp.outputs['Vector'], n2.inputs['Vector'])
    q = N2('ShaderNodeMapRange')
    q.inputs['From Min'].default_value, q.inputs['From Max'].default_value = 0.50, 0.70
    q.inputs['To Max'].default_value = 0.92
    l2.new(n2.outputs['Fac'], q.inputs['Value'])
    l2.new(q.outputs['Result'], b2.inputs['Alpha'])
    b2.inputs['Base Color'].default_value = (0.92, 0.94, 0.96, 1) if pevnina else (0.86, 0.70, 0.56, 1)
    b2.inputs['Roughness'].default_value = 1
    koule_planety(k, 1.012)
    planeta(out, W, vz, m, ((0.35, 0.62, 1.0) if pevnina else (1.0, 0.62, 0.40), 1.04, 1.0, 6.5), 4.4)


def srazka(out, W=1500, vz=48):
    """srážka s tělesem velkým jako Mars: obě tělesa se v místě dotyku taví a vyvrhují žhavé trosky"""
    from skimage import measure

    cisto()
    r = np.random.default_rng(45)
    h = 0.022
    ax = [np.arange(-1.7, 1.9, h), np.arange(-1.25, 1.25, h), np.arange(-1.25, 1.25, h)]
    G = np.stack(np.meshgrid(*ax, indexing='ij'), -1).astype(np.float32)
    c1, r1, c2, r2 = np.array([-0.55, 0, 0]), 1.0, np.array([0.88, -0.08, 0.30]), 0.53
    d1, d2 = np.linalg.norm(G - c1, axis=-1) - r1, np.linalg.norm(G - c2, axis=-1) - r2
    k = 0.16
    q = np.clip(0.5 + 0.5 * (d2 - d1) / k, 0, 1)
    D = d2 + (d1 - d2) * q - k * q * (1 - q)
    kon = np.array([0.42, -0.05, 0.17])
    vz2 = np.linalg.norm(G - kon, axis=-1)
    for f, a in ((6, 0.020), (13, 0.012), (27, 0.007)):
        v = r.normal(size=(3, 3)) * f
        D += a * (np.sin(G @ v[0]) * np.sin(G @ v[1] + 1.3) + 0.5 * np.sin(G @ v[2])) * (0.35 + 1.6 * np.exp(-((vz2 / 0.5) ** 2)))
    V, F, _, _ = measure.marching_cubes(D, 0, spacing=(h,) * 3)
    V += [a[0] for a in ax]
    m, b, N, l = uzly('hornina')
    g = N('ShaderNodeNewGeometry')
    sb = N('ShaderNodeVectorMath', operation='DISTANCE')
    sb.inputs[1].default_value = tuple(kon)
    l.new(g.outputs['Position'], sb.inputs[0])
    n1 = N('ShaderNodeTexNoise', Scale=5, Detail=11, Roughness=0.62)
    l.new(g.outputs['Position'], n1.inputs['Vector'])
    a = N('ShaderNodeMath', operation='MULTIPLY_ADD')
    a.inputs[1].default_value = 0.95
    l.new(n1.outputs['Fac'], a.inputs[0])
    l.new(sb.outputs['Value'], a.inputs[2])
    c = rampa(N, [(0.50, (1.0, 0.92, 0.70)), (0.66, (1.0, 0.52, 0.12)), (0.86, (0.75, 0.10, 0.012)), (1.12 / 1.2, (0.05, 0.004, 0.0)), (1.0, (0, 0, 0))])
    l.new(a.outputs['Value'], c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 4.2
    cb = rampa(N, [(0.35, (0.055, 0.035, 0.028)), (0.6, (0.17, 0.11, 0.085)), (0.75, (0.26, 0.19, 0.15))])
    l.new(n1.outputs['Fac'], cb.inputs['Fac'])
    l.new(cb.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.85
    u = N('ShaderNodeBump', Strength=0.7, Distance=0.05)
    l.new(n1.outputs['Fac'], u.inputs['Height'])
    l.new(u.outputs['Normal'], b.inputs['Normal'])
    o = sit('telesa', V, F, None, 0)
    o.data.materials.append(m)
    # trosky: prstenec vyvržený kolmo na spojnici, žhavé blízko, chladnoucí dál
    osa = (c2 - c1) / np.linalg.norm(c2 - c1)
    e1 = np.cross(osa, [0, 1, 0])
    e1 /= np.linalg.norm(e1)
    e2 = np.cross(osa, e1)
    n = 5200
    f = r.uniform(0, 6.28, n)
    d = 0.42 + r.gamma(1.6, 0.33, n)
    P = kon + (np.cos(f)[:, None] * e1 + np.sin(f)[:, None] * e2) * d[:, None] + osa * (r.normal(0.10, 0.10, n) * (0.4 + d))[:, None]
    R = 0.004 + 0.014 * r.random(n) ** 5
    for jm, od, do_, bar, em in (('t1', 0, 0.66, (1.0, 0.50, 0.15), 3.6), ('t2', 0.66, 1.05, (1.0, 0.24, 0.04), 2.6), ('t3', 1.05, 9, (0.60, 0.07, 0.012), 1.6)):
        s = (d >= od) & (d < do_)
        koule_sit(jm, P[s], R[s], lesk(jm, bar, 0.6, em=em), 1)
    svetlo('SUN', (-5, -3.4, 2.6), (0, 0, 0), 2.0, (1.0, 0.96, 0.9), 0.01)
    svetlo('POINT', tuple(kon + np.array([0.1, -0.5, 0.2])), (0, 0, 0), 60, (1.0, 0.5, 0.18), 0.3)
    kamera((0.7, -9.6, 1.0), (0.10, 0, 0.05), 88)
    rendruj(out, W, int(W * 9 / 16), vz, expozice=0.0, look=LOOK)


def prst(out, W=1500, vz=64):
    """ukazovák zprava a nad ním rybka Myllokunmingia ve stejném měřítku (asi 2,8 cm; 1 = 1 dm)"""
    from ruce_sken import DLAN, sken
    from ruce_sken import kuze as pokozka

    V, F = sken(DLAN)
    cisto()
    # otevřená dlaň ke kameře, ukazovák míří doleva; kloub mezi 2. a 3. článkem je v počátku
    uh = math.radians(-59)
    c, z = math.cos(uh), math.sin(uh)
    M = np.array([[c, 0, z], [0, 1, 0], [-z, 0, c]])
    o = sit('ruka', (V - np.array([-7.0, -14, 66])) @ M.T / 100, F, None, 0)
    o.data.materials.append(pokozka('kuze', (0.76, 0.49, 0.37), 0.30))
    # rybka: vřetenovité průsvitné tělo se svaly do V, hřbetní ploutevní lem, oko, žábry
    L = 0.28
    t = np.linspace(0, 1, 90)
    vys = 0.030 * np.sin(np.pi * t**0.72) ** 0.8 * (1 - 0.45 * t) + 0.0008
    sir = vys * 0.52
    ph = np.linspace(0, 2 * np.pi, 40, endpoint=False)
    X = np.stack([np.repeat(t * L, 40), np.outer(sir, np.cos(ph)).ravel(), np.outer(vys, np.sin(ph)).ravel() + np.repeat(0.004 * np.sin(t * 5), 40)], -1)
    F = [(i * 40 + j, i * 40 + (j + 1) % 40, (i + 1) * 40 + (j + 1) % 40, (i + 1) * 40 + j) for i in range(89) for j in range(40)]
    m, b, N, l = uzly('ryba')
    g = N('ShaderNodeTexCoord')
    sp = N('ShaderNodeSeparateXYZ')
    l.new(g.outputs['Object'], sp.inputs[0])
    az = N('ShaderNodeMath', operation='ABSOLUTE')
    l.new(sp.outputs['Z'], az.inputs[0])
    mu = N('ShaderNodeMath', operation='MULTIPLY_ADD')
    mu.inputs[1].default_value = 0.8
    l.new(az.outputs['Value'], mu.inputs[0])
    l.new(sp.outputs['X'], mu.inputs[2])
    sn = N('ShaderNodeMath', operation='SINE')
    k = N('ShaderNodeMath', operation='MULTIPLY')
    k.inputs[1].default_value = 420
    l.new(mu.outputs['Value'], k.inputs[0])
    l.new(k.outputs['Value'], sn.inputs[0])
    c = rampa(N, [(0.0, (0.55, 0.30, 0.24)), (0.5, (0.80, 0.52, 0.42)), (1.0, (0.92, 0.70, 0.58))])
    mr = N('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = -1
    l.new(sn.outputs['Value'], mr.inputs['Value'])
    l.new(mr.outputs['Result'], c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Subsurface Weight'].default_value = 0.6
    b.inputs['Subsurface Radius'].default_value = (1, 0.4, 0.3)
    b.inputs['Subsurface Scale'].default_value = 0.02
    b.inputs['Roughness'].default_value = 0.22
    par = bpy.data.objects.new('ryba0', None)
    B.sc.collection.objects.link(par)
    o = sit('ryba', X, F, None, 1)
    o.data.materials.append(m)
    pl = sklenena('ploutev', (0.95, 0.70, 0.60), (1.0, 0.78, 0.66), 0.32, 1.2, 0.15)
    for s, a, e, v2 in ((1, 0.16, 0.98, 0.020), (-1, 0.42, 0.97, 0.014)):
        n = 50
        tt = np.linspace(a, e, n)
        zz = np.interp(tt, t, vys) * s + 0.004 * np.sin(tt * 5)
        hh = v2 * np.sin(np.pi * np.linspace(0, 1, n)) ** 0.5
        P = np.concatenate([np.c_[tt * L, np.zeros(n), zz * 0.94], np.c_[tt * L + 0.006, np.zeros(n), zz + s * hh]])
        q = sit('pl', P, [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)], None, 0)
        q.data.materials.append(pl)
        q.parent = par
    o.parent = par
    for s in (-1, 1):
        for x, rr, mm in ((0.020, 0.0042, lesk('oko', (0.01, 0.01, 0.015), 0.08)),):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=rr, location=(x, s * 0.0085, 0.008))
            q = bpy.context.object
            bpy.ops.object.shade_smooth()
            q.data.materials.append(mm)
            q.parent = par
        for k2 in range(5):
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.004, location=(0.040 + k2 * 0.0085, s * 0.0118, -0.002))
            q = bpy.context.object
            q.scale = (0.32, 0.25, 1.5)
            q.data.materials.append(lesk('zabra', (0.42, 0.07, 0.06), 0.4))
            q.parent = par
    par.location = (-0.30, -0.10, 0.165)
    par.rotation_euler = (0, 0.10, 0.12)
    svetlo('AREA', (-2.5, -3.0, 3.2), (0.3, 0, 0), 190, (1.0, 0.94, 0.86), 1.0)
    svetlo('AREA', (2.2, 2.6, 2.4), (0.2, 0, 0), 210, (0.42, 0.72, 1.0), 1.4)
    svetlo('AREA', (-2.6, 2.2, -0.6), (0, 0, 0), 90, (0.3, 0.9, 0.8), 1.2)
    kamera((-0.10, -6.4, 0.35), (-0.10, 0, 0.045), 185)
    mista(out, hlava=(-0.30, -0.10, 0.165), ocas=(-0.30 + 0.28, -0.10, 0.165 - 0.028), spicka=(-0.255, 0, 0), kloub=(0, 0, 0))
    rendruj(out, W, int(W * 9 / 16), vz, expozice=0.15, look=LOOK)


def stopy(out, W=1600, vz=64):
    """bahnitá mělčina s otisky: dvě řady stop s prsty, čeřiny, nízké slunce (podle Zachełmie, ilustrace)"""
    from scipy.ndimage import gaussian_filter

    cisto()
    r = np.random.default_rng(395)
    nx, ny = 1100, 760
    x, y = np.linspace(-5.5, 5.5, nx), np.linspace(-2.4, 5.2, ny)
    X, Y = np.meshgrid(x, y, indexing='ij')
    Z = np.zeros_like(X)
    for f, a in ((0.5, 0.05), (1.3, 0.022), (3.1, 0.010), (7, 0.004), (16, 0.0016), (34, 0.0008)):
        for _ in range(5):
            u, p = r.uniform(0, 6.28), r.uniform(0, 6.28)
            Z += a / 2.4 * np.sin((np.cos(u) * X + np.sin(u) * Y) * f * 2 + p)
    # čeřiny po odlivu
    w = 0.5 + 0.5 * np.tanh(np.sin(X * 0.7 + 1) * 2 + np.cos(Y * 0.9))
    Z += 0.008 * w * np.sin(Y * 25 + 1.4 * np.sin(X * 1.6) + 0.5 * np.sin(X * 4.1))
    # dráha: krok 0,95, rozchod 0,85, přední a zadní noha
    kr = lambda t: (t, 0.55 + 0.30 * np.sin(t * 0.42))
    for k in range(-6, 7):
        for s in (-1, 1):
            cx, cy = kr(k * 0.95 + (0.47 if s > 0 else 0))
            for zad, dd, vel in ((0, 0.26, 0.76), (1, -0.10, 1.0)):
                px, py = cx + dd + r.normal(0, 0.03), cy + s * 0.46 + r.normal(0, 0.03)
                a = r.normal(0, 0.10) + s * 0.25
                ca, sa = math.cos(a), math.sin(a)
                i0, i1 = np.searchsorted(x, (px - 0.55, px + 0.55))
                j0, j1 = np.searchsorted(y, (py - 0.55, py + 0.55))
                if i1 - i0 < 9 or j1 - j0 < 9:
                    continue
                w = (slice(i0, i1), slice(j0, j1))
                U, V = ((X[w] - px) * ca + (Y[w] - py) * sa) / vel, (-(X[w] - px) * sa + (Y[w] - py) * ca) / vel
                q = 0.85 * np.exp(-(((U + 0.035) / 0.085) ** 2 + (V / 0.105) ** 2) ** 2)
                for p in range(6):
                    f = (p - 2.5) * 0.36
                    du, dv = math.cos(f), math.sin(f)
                    l, n = U * du + V * dv, -U * dv + V * du
                    dl = 0.235 - 0.018 * abs(p - 2.5) + r.normal(0, 0.008)
                    q = np.maximum(q, np.exp(-((n / 0.0185) ** 4)) * np.clip((l + 0.02) / 0.05, 0, 1) * np.clip((dl - l) / 0.02, 0, 1))
                q = gaussian_filter(q, 1.1)
                val = np.maximum(0, gaussian_filter(q, 5.0) - q)  # vytlačené bahno kolem otisku
                Z[w] = Z[w] * (1 - 0.8 * np.clip(q, 0, 1)) - 0.058 * q * vel + 0.050 * val
    V = np.stack([X, Y, Z], -1).reshape(-1, 3)
    i = np.arange(nx * ny).reshape(nx, ny)
    F = np.stack([i[:-1, :-1], i[1:, :-1], i[1:, 1:], i[:-1, 1:]], -1).reshape(-1, 4)
    me = bpy.data.meshes.new('bahno')
    me.vertices.add(len(V))
    me.vertices.foreach_set('co', V.astype(np.float32).ravel())
    me.loops.add(F.size)
    me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel())
    me.polygons.add(len(F))
    me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype=np.int32))
    me.polygons.foreach_set('loop_total', np.full(len(F), 4, np.int32))
    me.update()
    me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    o = bpy.data.objects.new('bahno', me)
    B.sc.collection.objects.link(o)
    m, b, N, l = uzly('bahno')
    g = N('ShaderNodeNewGeometry')
    n1 = N('ShaderNodeTexNoise', Scale=2.2, Detail=10, Roughness=0.6)
    l.new(g.outputs['Position'], n1.inputs['Vector'])
    c = rampa(N, [(0.3, (0.085, 0.060, 0.044)), (0.55, (0.17, 0.125, 0.090)), (0.75, (0.25, 0.19, 0.135))])
    l.new(n1.outputs['Fac'], c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Base Color'])
    n2 = N('ShaderNodeTexNoise', Scale=0.9, Detail=5)
    l.new(g.outputs['Position'], n2.inputs['Vector'])
    q = N('ShaderNodeMapRange')
    q.inputs['From Min'].default_value, q.inputs['From Max'].default_value = 0.40, 0.60
    q.inputs['To Min'].default_value, q.inputs['To Max'].default_value = 0.16, 0.58
    l.new(n2.outputs['Fac'], q.inputs['Value'])
    l.new(q.outputs['Result'], b.inputs['Roughness'])
    n3 = N('ShaderNodeTexNoise', Scale=60, Detail=6)
    l.new(g.outputs['Position'], n3.inputs['Vector'])
    u = N('ShaderNodeBump', Strength=0.25, Distance=0.01)
    l.new(n3.outputs['Fac'], u.inputs['Height'])
    l.new(u.outputs['Normal'], b.inputs['Normal'])
    me.materials.append(m)
    # voda v prohlubních: hladina těsně pod povrchem
    bpy.ops.mesh.primitive_plane_add(size=14, location=(0, 1.5, -0.052))
    w = lesk('voda', (0.02, 0.045, 0.055), 0.03)
    next(z for z in w.node_tree.nodes if z.type == 'BSDF_PRINCIPLED').inputs['Alpha'].default_value = 0.72
    bpy.context.object.data.materials.append(w)
    svetlo('SUN', (-6, 5.5, 1.9), (0, 0, 0), 4.2, (1.0, 0.70, 0.42), 0.02)
    svetlo('AREA', (0, 9, 5), (0, 0, 0), 260, (0.95, 0.62, 0.42), 9).visible_camera = False
    kamera((0.35, -3.1, 2.25), (0.05, 0.62, 0), 40)
    rendruj(out, W, int(W * 9 / 16), vz, pozadi=(0.30, 0.42, 0.62), sila=0.55, pruhledne=False, expozice=0.0, look=LOOK)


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


def bricho(out, W=1300, vz=64, zn=-1):
    """bříško ukazováku zblízka: papilární linie jako vypouklost nad skutečnou rukou (úvod mikroskopu)"""
    from ruce_sken import DLAN, sken
    from ruce_sken import kuze as pokozka

    V, F = sken(DLAN)
    cisto()
    uh = math.radians(31)  # ukazovák svisle, bříškem ke kameře
    c, z = math.cos(uh), math.sin(uh)
    M = np.array([[c, 0, z], [0, 1, 0], [-z, 0, c]])
    X = (V - np.array([-20.0, -14, 89])) @ M.T / 100
    o = sit('ruka', X, F, None, 0)
    m = pokozka('kuze', (0.76, 0.49, 0.37), 0.22)
    o.data.materials.append(m)
    cx, cz = 0.0, -0.115
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')

    def U(op, a, c=None, d=None):
        q = n.new('ShaderNodeMath')
        q.operation = op
        for i, z in enumerate((a, c, d)):
            if z is None:
                continue
            if isinstance(z, (int, float)):
                q.inputs[i].default_value = z
            else:
                l.new(z, q.inputs[i])
        return q.outputs[0]

    g = n.new('ShaderNodeNewGeometry')
    sp = n.new('ShaderNodeSeparateXYZ')
    l.new(g.outputs['Position'], sp.inputs[0])
    su = n.new('ShaderNodeTexNoise')
    su.inputs['Scale'].default_value, su.inputs['Detail'].default_value = 9, 2
    l.new(g.outputs['Position'], su.inputs['Vector'])
    x = U('SUBTRACT', sp.outputs['X'], float(cx))
    z = U('SUBTRACT', sp.outputs['Z'], float(cz))
    # vír, který dole přechází ve vodorovné oblouky
    zz = U('MULTIPLY', z, U('ADD', 0.80, U('MULTIPLY', U('LESS_THAN', z, 0.0), 0.55)))
    rr = U('SQRT', U('ADD', U('MULTIPLY', x, x), U('MULTIPLY', zz, zz)))
    rr = U('ADD', rr, U('MULTIPLY', U('SUBTRACT', su.outputs['Fac'], 0.5), 0.052))
    vl = U('SINE', U('MULTIPLY', rr, 2 * math.pi / 0.0062))
    vl = U('MULTIPLY', U('ADD', vl, 1.0), 0.5)
    vl = U('POWER', vl, 0.7)
    # jen na bříšku (odvrácené boky a hřbet bez linií)
    no = n.new('ShaderNodeSeparateXYZ')
    l.new(g.outputs['Normal'], no.inputs[0])
    ma = U('MULTIPLY', no.outputs['Y'], -1.6)
    ma = U('MINIMUM', U('MAXIMUM', ma, 0.0), 1.0)
    ma = U('MULTIPLY', ma, U('LESS_THAN', U('ABSOLUTE', x), 0.115))  # sousední prst bez linií
    bu = n.new('ShaderNodeBump')
    bu.inputs['Strength'].default_value, bu.inputs['Distance'].default_value = 0.85, 0.0030
    l.new(U('MULTIPLY', vl, ma), bu.inputs['Height'])
    st = b.inputs['Normal'].links
    if st:
        l.new(st[0].from_socket, bu.inputs['Normal'])
    l.new(bu.outputs['Normal'], b.inputs['Normal'])
    svetlo('AREA', (-2.6, -1.4, 1.4), (cx, 0, cz), 120, (1.0, 0.93, 0.84), 0.7)
    svetlo('AREA', (2.0, 1.8, 1.0), (cx, 0, cz), 130, (0.40, 0.72, 1.0), 1.0)
    svetlo('AREA', (0.4, -2.6, 2.4), (cx, 0, cz), 26, (1.0, 0.92, 0.86), 1.5)
    kamera((cx, -5.0, cz + 0.05), (cx, 0, cz - 0.055), 285)
    rendruj(out, W, int(W * 9 / 16), vz, expozice=0.1, look=LOOK)


def zirkon(out, W=700, vz=64):
    """krystal zirkonu z Jack Hills (asi 0,3 mm): čtyřboký hranol s jehlany, uvnitř růstové zóny"""
    cisto()
    a, h, p = 0.42, 0.62, 0.40
    V = [(0, 0, -h - p)] + [(sx * a, sy * a * 0.92, -h) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    V += [(sx * a, sy * a * 0.92, h) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))] + [(0.02, 0, h + p)]
    F = [(0, 2, 1), (0, 3, 2), (0, 4, 3), (0, 1, 4)] + [(1 + i, 1 + (i + 1) % 4, 5 + (i + 1) % 4, 5 + i) for i in range(4)] + [(9, 5 + i, 5 + (i + 1) % 4) for i in range(4)]
    m, b, N, l = uzly('zirkon')
    b.inputs['Base Color'].default_value = (1.0, 0.70, 0.62, 1)
    b.inputs['Transmission Weight'].default_value = 1
    b.inputs['IOR'].default_value = 1.93
    b.inputs['Roughness'].default_value = 0.04
    g = N('ShaderNodeNewGeometry')
    n1 = N('ShaderNodeTexNoise', Scale=7, Detail=8)
    l.new(g.outputs['Position'], n1.inputs['Vector'])
    u = N('ShaderNodeBump', Strength=0.20, Distance=0.03)
    l.new(n1.outputs['Fac'], u.inputs['Height'])
    l.new(u.outputs['Normal'], b.inputs['Normal'])
    o = sit('zirkon', np.array(V, float), F, None, 0)
    for q in o.data.polygons:
        q.use_smooth = False
    be = o.modifiers.new('b', 'BEVEL')
    be.width, be.segments = 0.022, 3
    o.data.materials.append(m)
    # růstové zóny: vnořené tenké slupky
    for k, c in ((0.78, (1.0, 0.42, 0.30)), (0.56, (1.0, 0.62, 0.40)), (0.34, (1.0, 0.80, 0.55))):
        q = sit('z', np.array(V, float) * k, F, None, 0)
        q.data.materials.append(sklenena('z', c, c, 0.10, 2.0, 0.5))
        for w in q.data.polygons:
            w.use_smooth = False
    par = bpy.data.objects.new('p', None)
    B.sc.collection.objects.link(par)
    for q in list(B.sc.collection.objects):
        if q.type == 'MESH':
            q.parent = par
    par.rotation_euler = (0.30, 0.42, 0.55)
    svetlo('AREA', (-2.5, -3, 3), (0, 0, 0), 260, (1.0, 0.95, 0.9), 1.6)
    svetlo('AREA', (2.5, 2.5, -1), (0, 0, 0), 360, (0.5, 0.75, 1.0), 2.0)
    svetlo('AREA', (0, 3, 2.5), (0, 0, 0), 300, (1.0, 0.66, 0.44), 2.0)
    B.sc.cycles.transparent_max_bounces = 10
    kamera((0, -7, 0.6), (0, 0, 0), 108)
    rendruj(out, W, W, vz, pozadi=(0.05, 0.08, 0.14), sila=1.0, expozice=0.1, look=LOOK)


SCENY = dict(koule=koule, lava=lava, ocean=ocean, srazka=srazka, prst=prst, stopy=stopy, bunka=bunka, sinice=sinice, luca=luca, mito=mito, bricho=bricho, zirkon=zirkon)
if __name__ == '__main__':
    SCENY[sys.argv[1]](os.path.abspath(sys.argv[2]), *[int(x) for x in sys.argv[3:]])

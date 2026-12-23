"""Obrazy k příběhu P15 Buňka, která nikdy neumřela (3.2), vlastní modely v Cycles.
python3 tools/ilustrace/zivot.py <scéna> <výstup.png> [šířka] [vzorků]
prst (článek prstu a rybka Myllokunmingia asi 2,8 cm), bricho (papilární linie), stopy (Zachełmie), koule (sněhová Země), lava,
ocean, srazka (Theia), zirkon, breh (mělčina se stromatolity ve čtyřech světlech), mesic (mladý Měsíc). Buňky: zivot_bunky.py."""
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


def bricho(out, W=1300, vz=64, cela=0):
    """bříško ukazováku zblízka: papilární linie jako vypouklost nad skutečnou rukou (úvod mikroskopu); cela=1 celá dlaň s ukazovákem nahoru"""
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
    if cela:  # jen poslední článek, dolů se linie ztrácejí
        ma = U('MULTIPLY', ma, U('MINIMUM', U('MAXIMUM', U('MULTIPLY', U('ADD', z, 0.22), 9.0), 0.0), 1.0))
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
    if cela:
        svetlo('AREA', (1.2, -3.0, -1.6), (cx, 0, -0.9), 60, (1.0, 0.80, 0.66), 2.0)
        kamera((cx - 0.27, -5.0, -0.66), (cx - 0.27, 0, -0.66), 92)
        B.sc.render.resolution_x = B.sc.render.resolution_y = W
        i = np.nonzero(np.abs(X[:, 0]) < 0.07)[0]
        mista(out, spicka=X[i[X[i, 2].argmax()]], brisko=(cx, -0.09, cz))
        return rendruj(out, W, W, vz, expozice=0.1, look=LOOK)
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


def breh(out, W=1600, vz=40, svetla=0):
    """mělčina se stromatolity; obloha průhledná, kreslí ji aplikace. svetla: 0 oranžový opar bez kyslíku, 1 modrý den, 2 západ, 3 noc"""
    cisto()
    r = np.random.default_rng(243)

    def vlny(X, Y, sd, n, f0, q):
        s = np.random.default_rng(sd)
        o = 0
        for k in range(n):
            a, f = s.uniform(0, 6.28), f0 * q**k
            o = o + np.sin((X * math.cos(a) + Y * math.sin(a)) * f + s.uniform(0, 6.28)) / q**k
        return o

    # dno a břeh: vpravo vystupuje z vody
    X, Y = np.meshgrid(np.linspace(-9, 9, 260), np.linspace(-1.5, 22, 300), indexing='ij')
    Z = -0.42 + 0.05 * vlny(X, Y, 1, 7, 0.7, 1.75) + 0.16 * np.clip(X - 2.4 - 0.10 * Y, 0, 9) ** 1.25 + 0.05 * np.clip(-X - 5.5 - 0.3 * Y, 0, 9)
    F = [(i * 300 + j, (i + 1) * 300 + j, (i + 1) * 300 + j + 1, i * 300 + j + 1) for i in range(259) for j in range(299)]
    m, b, N, l = uzly('dno')
    g = N('ShaderNodeNewGeometry')
    s = N('ShaderNodeTexNoise', Scale=1.3, Detail=11, Roughness=0.66)
    l.new(g.outputs['Position'], s.inputs['Vector'])
    c = rampa(N, [(0.3, (0.035, 0.026, 0.020)), (0.5, (0.13, 0.085, 0.055)), (0.72, (0.30, 0.20, 0.125))])
    l.new(s.outputs['Fac'], c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.8
    u = N('ShaderNodeBump', Strength=0.7, Distance=0.05)
    l.new(s.outputs['Fac'], u.inputs['Height'])
    l.new(u.outputs['Normal'], b.inputs['Normal'])
    sit('dno', np.stack([X, Y, Z], -1).reshape(-1, 3), F, None, 0).data.materials.append(m)
    # stromatolity: kupole na užším krčku, po stranách vrstvy, nahoře zelenavý povlak sinic
    ms, b, N, l = uzly('stromatolit')
    g = N('ShaderNodeNewGeometry')
    sp = N('ShaderNodeSeparateXYZ')
    l.new(g.outputs['Position'], sp.inputs[0])
    s = N('ShaderNodeTexNoise', Scale=4.0, Detail=8, Roughness=0.6)
    l.new(g.outputs['Position'], s.inputs['Vector'])
    a = N('ShaderNodeMath', operation='MULTIPLY_ADD')
    a.inputs[1].default_value, a.inputs[2].default_value = 0.16, 0
    l.new(s.outputs['Fac'], a.inputs[0])
    a2 = N('ShaderNodeMath', operation='ADD')
    l.new(a.outputs[0], a2.inputs[0])
    l.new(sp.outputs['Z'], a2.inputs[1])
    w = N('ShaderNodeMath', operation='SINE')
    a3 = N('ShaderNodeMath', operation='MULTIPLY')
    a3.inputs[1].default_value = 95
    l.new(a2.outputs[0], a3.inputs[0])
    l.new(a3.outputs[0], w.inputs[0])
    c = rampa(N, [(0.0, (0.055, 0.036, 0.026)), (0.55, (0.17, 0.115, 0.075)), (1.0, (0.33, 0.23, 0.15))])
    mr = N('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = -1
    l.new(w.outputs[0], mr.inputs['Value'])
    l.new(mr.outputs[0], c.inputs['Fac'])
    no = N('ShaderNodeSeparateXYZ')
    l.new(g.outputs['Normal'], no.inputs[0])
    kr = N('ShaderNodeMapRange')
    kr.inputs['From Min'].default_value, kr.inputs['From Max'].default_value = 0.45, 0.95
    l.new(no.outputs['Z'], kr.inputs['Value'])
    mx = N('ShaderNodeMix', data_type='RGBA')
    mx.inputs[7].default_value = (0.050, 0.095, 0.036, 1)
    l.new(kr.outputs[0], mx.inputs['Factor'])
    l.new(c.outputs['Color'], mx.inputs[6])
    l.new(mx.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.55
    u = N('ShaderNodeBump', Strength=0.75, Distance=0.03)
    l.new(mr.outputs[0], u.inputs['Height'])
    s3 = N('ShaderNodeTexNoise', Scale=17, Detail=6)
    l.new(g.outputs['Position'], s3.inputs['Vector'])
    u2 = N('ShaderNodeBump', Strength=0.8, Distance=0.03)
    l.new(s3.outputs['Fac'], u2.inputs['Height'])
    l.new(u.outputs['Normal'], u2.inputs['Normal'])
    l.new(u2.outputs['Normal'], b.inputs['Normal'])
    mista_ = []
    for k in range(9000):
        y = 0.35 + 15 * r.random() ** 1.7
        x = r.uniform(-1, 1) * (1.5 + y * 0.72)
        ra = r.uniform(0.15, 0.40) * (1 if y > 1.4 else 0.75)
        if y < 2.6 and abs(x - 0.35) < 0.42 + 0.12 * y:  # volná hladina uprostřed vpředu
            continue
        if x - 2.4 - 0.10 * y > 0.75:  # na suchém břehu nerostou
            continue
        if any((x - p) ** 2 + (y - q) ** 2 < ((ra + s_) * 1.12) ** 2 for p, q, s_ in mista_):
            continue
        mista_.append((x, y, ra))
        if len(mista_) >= 210:
            break
    S_, T_ = 44, 22
    for x, y, ra in mista_:
        v = 0.40 + r.uniform(-0.10, 0.20) + 0.35 * (ra - 0.25)
        f = r.uniform(0, 6.28, 6)
        V = []
        for j in range(T_ + 1):
            t = j / T_
            # profil: krček dole, vypouklá hlava nahoře
            rr = ra * (0.62 + 0.38 * math.sin(min(1, t * 1.5) * math.pi / 2)) if t < 0.62 else ra * math.sqrt(max(0, 1 - ((t - 0.62) / 0.38) ** 2.4))
            zz = v * (t if t < 0.62 else 0.62 + 0.38 * math.sin((t - 0.62) / 0.38 * math.pi / 2) ** 1.0)
            for i in range(S_):
                q = i / S_ * 2 * math.pi
                ho = 1 + 0.09 * math.sin(2 * q + f[0]) + 0.06 * math.sin(3 * q + f[1]) + 0.045 * math.sin(6 * q + f[2] + t * 3) + 0.03 * math.sin(11 * q + f[3] - t * 5)
                V.append((x + math.cos(q) * rr * ho, y + math.sin(q) * rr * ho, zz * (1 + 0.05 * math.sin(4 * q + f[4]))))
        zd = -0.42 + 0.16 * max(0, x - 2.4 - 0.10 * y) ** 1.25 - 0.06
        V = np.array(V) + (0, 0, zd)
        F = [(j * S_ + i, j * S_ + (i + 1) % S_, (j + 1) * S_ + (i + 1) % S_, (j + 1) * S_ + i) for j in range(T_) for i in range(S_)]
        sit('strom', V, F, None, 1).data.materials.append(ms)
    # sopečné kopce na obzoru
    mk, b, N, l = uzly('kopce')
    b.inputs['Base Color'].default_value = (*((0.30, 0.17, 0.095), (0.20, 0.24, 0.30), (0.17, 0.085, 0.080), (0.030, 0.040, 0.065))[svetla], 1)
    b.inputs['Roughness'].default_value = 1
    X, Y = np.meshgrid(np.linspace(-60, 60, 420), np.linspace(60, 90, 40), indexing='ij')
    hr = 1.0 + 0.62 * vlny(X, Y * 0.4, 5, 7, 0.11, 1.8)
    for xs, vs, ss in ((-21, 7.4, 24), (30, 4.2, 20)):
        t = np.clip(1 - np.abs(X - xs) / ss, 0, 1)
        hr = np.maximum(hr, np.minimum(vs * t**1.9, vs * 0.86 + 0.12 * vlny(X, Y, 9, 4, 1.5, 1.7)) + 0.16 * t * vlny(X, Y, 8, 6, 0.8, 1.9))
    Z = hr * np.sin(np.clip((Y - 60) / 30, 0, 1) * math.pi) - 0.2
    F = [(i * 40 + j, (i + 1) * 40 + j, (i + 1) * 40 + j + 1, i * 40 + j + 1) for i in range(419) for j in range(39)]
    sit('kopce', np.stack([X, Y, Z], -1).reshape(-1, 3), F, None, 0).data.materials.append(mk)
    # voda: čirá u břehu, dál odráží oblohu
    mv = bpy.data.materials.new('voda')
    mv.use_nodes = True
    n, l = mv.node_tree.nodes, mv.node_tree.links
    n.clear()
    ven = n.new('ShaderNodeOutputMaterial')
    les = n.new('ShaderNodeBsdfGlossy')
    les.inputs['Roughness'].default_value = 0.045
    pr = n.new('ShaderNodeBsdfTransparent')
    pr.inputs[0].default_value = (*((0.52, 0.50, 0.34), (0.42, 0.68, 0.66), (0.48, 0.40, 0.36), (0.16, 0.24, 0.34))[svetla], 1)
    fr = n.new('ShaderNodeFresnel')
    fr.inputs['IOR'].default_value = 1.33
    mx = n.new('ShaderNodeMixShader')
    te = n.new('ShaderNodeNewGeometry')
    bump = None
    sou = n.new('ShaderNodeSeparateXYZ')
    l.new(te.outputs['Position'], sou.inputs[0])
    utl = n.new('ShaderNodeMapRange')
    for a_, v_ in (('From Min', 1), ('From Max', 26), ('To Min', 1), ('To Max', 0.05)):
        utl.inputs[a_].default_value = v_
    l.new(sou.outputs['Y'], utl.inputs['Value'])
    for sc_, si, di in ((1.1, 0.5, 0.10), (4.5, 0.45, 0.028), (14, 0.35, 0.008)):
        s = n.new('ShaderNodeTexNoise')
        s.inputs['Scale'].default_value, s.inputs['Detail'].default_value = sc_, 3
        l.new(te.outputs['Position'], s.inputs['Vector'])
        q = n.new('ShaderNodeBump')
        q.inputs['Distance'].default_value = di
        ss_ = n.new('ShaderNodeMath')
        ss_.operation = 'MULTIPLY'
        ss_.inputs[1].default_value = si
        l.new(utl.outputs[0], ss_.inputs[0])
        l.new(ss_.outputs[0], q.inputs['Strength'])
        l.new(s.outputs['Fac'], q.inputs['Height'])
        if bump:
            l.new(bump.outputs['Normal'], q.inputs['Normal'])
        bump = q
    l.new(bump.outputs['Normal'], les.inputs['Normal'])
    l.new(bump.outputs['Normal'], fr.inputs['Normal'])
    l.new(fr.outputs[0], mx.inputs[0])
    l.new(pr.outputs[0], mx.inputs[1])
    l.new(les.outputs[0], mx.inputs[2])
    l.new(mx.outputs[0], ven.inputs['Surface'])
    o = sit('voda', [(-80, -3, 0), (80, -3, 0), (80, 60, 0), (-80, 60, 0)], [(0, 1, 2, 3)], None, 0)
    o.data.materials.append(mv)
    o.visible_shadow = False
    # světla: Slunce vlevo za scénou; v noci Měsíc
    P = (
        ((-7, 9, 4.6), 3.6, (1.0, 0.70, 0.40), (0.72, 0.42, 0.20), 0.95, 0.05),
        ((-7, 7, 7.5), 4.6, (1.0, 0.95, 0.86), (0.30, 0.52, 0.86), 1.05, 0.0),
        ((-5.5, 14, 1.5), 4.2, (1.0, 0.48, 0.20), (0.46, 0.24, 0.26), 0.62, 0.1),
        ((4.5, 13, 6), 0.55, (0.62, 0.76, 1.0), (0.030, 0.055, 0.115), 0.75, 0.35),
    )[svetla]
    svetlo('SUN', P[0], (0, 3, 0), P[1], P[2], 0.02)
    kamera((0.0, -2.7, 0.86), (0.05, 3.2, 0.40), 25)
    B.sc.cycles.transparent_max_bounces = 10
    rendruj(out, W, int(W * 9 / 16), vz, pozadi=P[3], sila=P[4], pruhledne=True, expozice=P[5], look=LOOK)


def mesic(out, W=900, vz=48):
    """Měsíc krátce po vzniku: krátery všech velikostí, bez dnešních moří (ta vznikla až později), kůra ještě místy žhne"""
    cisto()
    r = np.random.default_rng(4510)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=900, ring_count=450, radius=1)
    o = bpy.context.object
    V = np.empty(len(o.data.vertices) * 3, np.float32)
    o.data.vertices.foreach_get('co', V)
    V = V.reshape(-1, 3)
    from scipy.spatial import cKDTree

    T = cKDTree(V)
    H = np.zeros(len(V), np.float32)
    n = 1500
    C = r.normal(size=(n, 3))
    C /= np.linalg.norm(C, axis=1)[:, None]
    R = 0.016 * (1 - r.random(n) * 0.985) ** -0.62
    R = np.sort(np.clip(R, 0, 0.30))[::-1]
    for c, ra in zip(C, R):
        i = np.array(T.query_ball_point(c, ra * 1.9))
        if not len(i):
            continue
        d = np.linalg.norm(V[i] - c, axis=1) / ra
        hl = ra * (0.19 if ra < 0.05 else 0.19 * (0.05 / ra) ** 0.75)
        dno = np.where(d < 1, np.maximum(np.minimum(d, 1) ** 2.6 - 1, -0.82) * hl, 0)
        val = np.where(d < 1, d**6, np.exp(-(np.maximum(d - 1, 0) / 0.26) ** 1.2)) * hl * 0.42
        H[i] = H[i] * np.clip(0.25 + d * 0.75, 0, 1) + dno + val
    for f, a in ((3, 0.010), (7, 0.006), (15, 0.003), (31, 0.0016)):
        q = r.normal(size=(5, 3)) * f
        H += a * sum(np.sin(V @ v + k) for k, v in enumerate(q)) / 2.2
    V = V * (1 + H[:, None])
    o.data.vertices.foreach_set('co', V.ravel())
    o.data.update()
    bpy.ops.object.shade_smooth()
    m, b, N, l = uzly('kura')
    g = N('ShaderNodeNewGeometry')
    s = N('ShaderNodeTexNoise', Scale=4, Detail=12, Roughness=0.65)
    l.new(g.outputs['Position'], s.inputs['Vector'])
    c = rampa(N, [(0.35, (0.10, 0.092, 0.086)), (0.65, (0.27, 0.25, 0.235))])
    l.new(s.outputs['Fac'], c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.95
    s2 = N('ShaderNodeTexNoise', Scale=60, Detail=8)
    l.new(g.outputs['Position'], s2.inputs['Vector'])
    u = N('ShaderNodeBump', Strength=0.35, Distance=0.004)
    l.new(s2.outputs['Fac'], u.inputs['Height'])
    l.new(u.outputs['Normal'], b.inputs['Normal'])
    # čerstvé praskliny ve dnech velkých pánví
    v = N('ShaderNodeTexVoronoi', Scale=9, feature='DISTANCE_TO_EDGE')
    ad = N('ShaderNodeVectorMath', operation='ADD')
    s3 = N('ShaderNodeTexNoise', Scale=7, Detail=6)
    l.new(g.outputs['Position'], s3.inputs['Vector'])
    l.new(g.outputs['Position'], ad.inputs[0])
    sk = N('ShaderNodeVectorMath', operation='SCALE')
    sk.inputs['Scale'].default_value = 0.25
    l.new(s3.outputs['Color'], sk.inputs[0])
    l.new(sk.outputs[0], ad.inputs[1])
    l.new(ad.outputs[0], v.inputs['Vector'])
    k1 = N('ShaderNodeMapRange')
    k1.inputs['From Min'].default_value, k1.inputs['From Max'].default_value = 0.014, 0.0
    l.new(v.outputs['Distance'], k1.inputs['Value'])
    s4 = N('ShaderNodeTexNoise', Scale=1.7, Detail=2)
    l.new(g.outputs['Position'], s4.inputs['Vector'])
    k2 = N('ShaderNodeMapRange')
    k2.inputs['From Min'].default_value, k2.inputs['From Max'].default_value = 0.57, 0.68
    l.new(s4.outputs['Fac'], k2.inputs['Value'])
    kk = N('ShaderNodeMath', operation='MULTIPLY')
    l.new(k1.outputs[0], kk.inputs[0])
    l.new(k2.outputs[0], kk.inputs[1])
    k3 = N('ShaderNodeMath', operation='MULTIPLY')
    k3.inputs[1].default_value = 2.6
    l.new(kk.outputs[0], k3.inputs[0])
    b.inputs['Emission Color'].default_value = (1.0, 0.20, 0.03, 1)
    l.new(k3.outputs[0], b.inputs['Emission Strength'])
    o.data.materials.append(m)
    svetlo('SUN', (-5, -2.6, 2.2), (0, 0, 0), 5.2, (1.0, 0.95, 0.88), 0.01)
    svetlo('SUN', (1.5, -3.5, -5), (0, 0, 0), 0.55, (1.0, 0.34, 0.12), 0.4)
    kamera((0, -9, 0.4), (0, 0, 0), 142)
    rendruj(out, W, W, vz, expozice=0.15, look=LOOK)


def zhava(out, W=1600, vz=32):
    """krajina mladé Země: chladnoucí kůra s prasklinami, ve kterých svítí láva, na obzoru sopky; obloha průhledná"""
    cisto()
    r = np.random.default_rng(4480)

    def fbm(X, Y, sd, n=7, f0=0.35, q=1.9):
        s = np.random.default_rng(sd)
        o = 0
        for k in range(n):
            a = s.uniform(0, 6.28, 3)
            f = f0 * q**k
            o = o + sum(np.sin((X * math.cos(b) + Y * math.sin(b)) * f + s.uniform(0, 6.28)) for b in a) / 1.7 / q ** (k * 0.95)
        return o

    y = 0.2 + 70 * np.linspace(0, 1, 420) ** 2.6
    X, Y = np.meshgrid(np.linspace(-1, 1, 420), y, indexing='ij')
    X = X * (2.2 + Y * 0.95)
    Z = 0.075 * fbm(X, Y, 3, 8, 0.6, 1.8) + 0.35 * np.clip(fbm(X, Y, 5, 3, 0.10, 1.7) - 0.2, 0, 9) * np.clip(Y / 14, 0, 1)
    F = [(i * 420 + j, (i + 1) * 420 + j, (i + 1) * 420 + j + 1, i * 420 + j + 1) for i in range(419) for j in range(419)]
    m, b, N, l = uzly('kura')
    g = N('ShaderNodeNewGeometry')

    def sum_(sc_, de=10, ro=0.6):
        q = N('ShaderNodeTexNoise', Scale=sc_, Detail=de, Roughness=ro)
        l.new(g.outputs['Position'], q.inputs['Vector'])
        return q

    def mat(op, a, c=None, d=None):
        q = N('ShaderNodeMath', operation=op)
        for i, v in enumerate((a, c, d)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                q.inputs[i].default_value = v
            else:
                l.new(v, q.inputs[i])
        return q.outputs[0]

    def prasklina(sc_, wr, sir):
        """hrany buněk zkreslené šumem → 1 v prasklině"""
        s = sum_(sc_ * 1.2, 7)
        k = N('ShaderNodeVectorMath', operation='SCALE')
        k.inputs['Scale'].default_value = wr
        l.new(s.outputs['Color'], k.inputs[0])
        a = N('ShaderNodeVectorMath', operation='ADD')
        l.new(g.outputs['Position'], a.inputs[0])
        l.new(k.outputs[0], a.inputs[1])
        v = N('ShaderNodeTexVoronoi', Scale=sc_, feature='DISTANCE_TO_EDGE')
        l.new(a.outputs[0], v.inputs['Vector'])
        t = mat('DIVIDE', v.outputs['Distance'], sir)
        return mat('EXPONENT', mat('MULTIPLY', mat('MULTIPLY', t, t), -1.0))

    A1, A2, A3 = prasklina(0.42, 1.5, 0.017), prasklina(1.5, 0.6, 0.013), prasklina(0.42, 1.5, 0.085)
    ma = sum_(0.35, 3)
    kde = N('ShaderNodeMapRange')
    kde.inputs['From Min'].default_value, kde.inputs['From Max'].default_value = 0.45, 0.64
    l.new(ma.outputs['Fac'], kde.inputs['Value'])
    zr = mat('ADD', mat('MULTIPLY', A1, mat('MULTIPLY_ADD', kde.outputs[0], 0.85, 0.15)), mat('MULTIPLY', A2, mat('MULTIPLY', kde.outputs[0], 0.55)))
    tep = mat('ADD', zr, mat('MULTIPLY', A3, mat('MULTIPLY', kde.outputs[0], 0.040)))
    c = rampa(N, [(0.0, (0.0, 0.0, 0.0)), (0.05, (0.10, 0.010, 0.0)), (0.35, (0.62, 0.11, 0.004)), (0.75, (1.0, 0.36, 0.03)), (1.0, (1.0, 0.70, 0.22))])
    l.new(tep, c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 2.1
    kr = sum_(3.2, 12, 0.68)
    c2 = rampa(N, [(0.3, (0.010, 0.009, 0.010)), (0.7, (0.060, 0.050, 0.047))])
    l.new(kr.outputs['Fac'], c2.inputs['Fac'])
    l.new(c2.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.62
    u = N('ShaderNodeBump', Strength=0.9, Distance=0.10)
    l.new(mat('SUBTRACT', kr.outputs['Fac'], mat('MULTIPLY', zr, 0.7)), u.inputs['Height'])
    vl = N('ShaderNodeTexWave', Scale=1.6, Distortion=9.0, Detail=4)
    l.new(g.outputs['Position'], vl.inputs['Vector'])
    u2 = N('ShaderNodeBump', Strength=0.45, Distance=0.035)
    l.new(vl.outputs['Fac'], u2.inputs['Height'])
    l.new(u.outputs['Normal'], u2.inputs['Normal'])
    l.new(u2.outputs['Normal'], b.inputs['Normal'])
    sit('kura', np.stack([X, Y, Z], -1).reshape(-1, 3), F, None, 0).data.materials.append(m)
    # sopky na obzoru s potoky lávy
    ms, b, N, l = uzly('sopky')
    g = N('ShaderNodeNewGeometry')
    s = N('ShaderNodeTexNoise', Scale=0.32, Detail=8, Roughness=0.62)
    l.new(g.outputs['Position'], s.inputs['Vector'])
    s2 = N('ShaderNodeTexNoise', Scale=1.1, Detail=6)
    s2.inputs['Distortion'].default_value = 1.5
    sk = N('ShaderNodeMapping')
    sk.inputs['Scale'].default_value = (1.0, 1.0, 0.16)
    l.new(g.outputs['Position'], sk.inputs['Vector'])
    l.new(sk.outputs[0], s2.inputs['Vector'])
    q = N('ShaderNodeMath', operation='SUBTRACT')
    q.inputs[1].default_value = 0.5
    l.new(s2.outputs['Fac'], q.inputs[0])
    q2 = N('ShaderNodeMath', operation='ABSOLUTE')
    l.new(q.outputs[0], q2.inputs[0])
    q3 = N('ShaderNodeMapRange')
    q3.inputs['From Min'].default_value, q3.inputs['From Max'].default_value = 0.0045, 0.0
    l.new(q2.outputs[0], q3.inputs['Value'])
    sp = N('ShaderNodeSeparateXYZ')
    l.new(g.outputs['Position'], sp.inputs[0])
    vy = N('ShaderNodeMapRange')
    vy.inputs['From Min'].default_value, vy.inputs['From Max'].default_value = 2.0, 7.0
    l.new(sp.outputs['Z'], vy.inputs['Value'])
    q4 = N('ShaderNodeMath', operation='MULTIPLY')
    l.new(q3.outputs[0], q4.inputs[0])
    l.new(vy.outputs[0], q4.inputs[1])
    q5 = N('ShaderNodeMath', operation='MULTIPLY')
    q5.inputs[1].default_value = 4.0
    l.new(q4.outputs[0], q5.inputs[0])
    b.inputs['Base Color'].default_value = (0.045, 0.026, 0.026, 1)
    b.inputs['Roughness'].default_value = 1
    b.inputs['Emission Color'].default_value = (1.0, 0.22, 0.03, 1)
    l.new(q5.outputs[0], b.inputs['Emission Strength'])
    u = N('ShaderNodeBump', Strength=1.0, Distance=0.8)
    l.new(s.outputs['Fac'], u.inputs['Height'])
    l.new(u.outputs['Normal'], b.inputs['Normal'])
    X, Y = np.meshgrid(np.linspace(-80, 80, 520), np.linspace(66, 100, 60), indexing='ij')
    hr = 1.2 + 0.7 * fbm(X, Y, 11, 7, 0.13, 1.8)
    for xs, vs, ss in ((-27, 10.5, 20), (21, 6.8, 15), (46, 9.0, 20)):
        d = np.hypot(X - xs, (Y - 82) * 1.0)
        t = np.clip(1 - d / ss, 0, 1)
        hr = np.maximum(hr, np.minimum(vs * t**1.7, vs * 0.80 + 0.5 * (d < 3)) + 0.22 * t * fbm(X, Y, 13, 6, 0.6, 1.9))
    Z = hr * np.clip((Y - 66) / 8, 0, 1) - 0.4
    F = [(i * 60 + j, (i + 1) * 60 + j, (i + 1) * 60 + j + 1, i * 60 + j + 1) for i in range(519) for j in range(59)]
    sit('sopky', np.stack([X, Y, Z], -1).reshape(-1, 3), F, None, 0).data.materials.append(ms)
    svetlo('SUN', (4, 9, 5), (0, 0, 0), 0.9, (1.0, 0.86, 0.74), 0.05)
    svetlo('AREA', (0, 45, 9), (0, 0, 0), 1500, (1.0, 0.36, 0.14), 30).visible_camera = False
    kamera((0, -1.6, 1.45), (0, 6, 0.93), 26)
    rendruj(out, W, int(W * 9 / 16), vz, pozadi=(0.14, 0.040, 0.026), sila=0.55, pruhledne=True, expozice=0.1, look=LOOK)


SCENY = dict(koule=koule, lava=lava, ocean=ocean, srazka=srazka, prst=prst, stopy=stopy, bricho=bricho, zirkon=zirkon, breh=breh, mesic=mesic, zhava=zhava)
if __name__ == '__main__':
    SCENY[sys.argv[1]](os.path.abspath(sys.argv[2]), *[int(x) for x in sys.argv[3:]])

"""Obrazy k příběhu P15 Buňka, která nikdy neumřela (3.2), vlastní modely v Cycles.
python3 tools/ilustrace/zivot.py <scéna> <výstup.png> [šířka] [vzorků]
koule (sněhová Země), lava, ocean, srazka (Theia), zirkon, mesic (mladý Měsíc), zhava. Místa na břehu: zivot_breh.py, buňky:
zivot_bunky.py."""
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


SCENY = dict(koule=koule, lava=lava, ocean=ocean, srazka=srazka, zirkon=zirkon, mesic=mesic, zhava=zhava)
if __name__ == '__main__':
    SCENY[sys.argv[1]](os.path.abspath(sys.argv[2]), *[int(x) for x in sys.argv[3:]])

"""Dlaždice fasád pro města a vesnice v krajině Země (3.2), vlastní modely v Cycles.

python3 tools/krajina/fasady.py <výstupní složka> [jméno …]
Každá dlaždice je jedno okno (šířka) × jedno patro (výška) a navazuje vodorovně i svisle. Pro každou vzniknou čtyři obrázky:
  <jméno>_barva.png  rovnoměrné denní světlo (barva × zastínění), sklo odráží oblohu a protější domy
  <jméno>_noc.png    jas oken zevnitř, zbytek černý
  <jméno>_maska.png  R = omítka (obarví ji shader podle domu), G = doplňková barva (zábradlí lodžie, markýza)
  <jméno>_norm.png   R = normála doprava, G = nahoru (0,5 = rovně)
Skládá je tools/krajina/fasady_sklad.py do dist/krajina/fasady.webp. Rozměry v metrech, přední plocha zdi y = 0, kamera v −y."""
import math
import os
import random
import sys

import bpy
from mathutils import Matrix, Vector

VYST = sys.argv[1]
JEN = sys.argv[2:]
PX = 512
S = bpy.context.scene
MAT = {}


def lin(c):
    return tuple(c) + (1.0,)


def mat(jm, barva, druh='', sum_=0.0, hrub=0.9):
    """druh: 'o' omítka, 'a' doplňková barva, '' vlastní barva, 's' sklo, 'l' vnitřní světlo"""
    k = (jm, barva, druh)
    if k in MAT:
        return MAT[k]
    m = bpy.data.materials.new(jm)
    m.use_nodes = True
    m['druh'] = druh
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    out = n.new('ShaderNodeOutputMaterial')
    if druh == 's':
        t, g, mx = n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeBsdfGlossy'), n.new('ShaderNodeMixShader')
        t.inputs[0].default_value = (0.80, 0.86, 0.86, 1)
        g.inputs['Roughness'].default_value = 0.03
        mx.inputs[0].default_value = 0.34
        l.new(t.outputs[0], mx.inputs[1]); l.new(g.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])
    else:
        d = n.new('ShaderNodeBsdfDiffuse')
        d.inputs[0].default_value = lin(barva)
        if sum_:
            geo, nz, nz2, mr = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeTexNoise'), n.new('ShaderNodeTexNoise'), n.new('ShaderNodeMapRange')
            nz.inputs['Scale'].default_value = 34; nz.inputs['Detail'].default_value = 5
            nz2.inputs['Scale'].default_value = 1.7; nz2.inputs['Detail'].default_value = 3
            ad, hv = n.new('ShaderNodeMath'), n.new('ShaderNodeMix')
            l.new(geo.outputs['Position'], nz.inputs['Vector']); l.new(geo.outputs['Position'], nz2.inputs['Vector'])
            l.new(nz.outputs[0], ad.inputs[0]); l.new(nz2.outputs[0], ad.inputs[1])
            l.new(ad.outputs[0], mr.inputs[0])
            mr.inputs[1].default_value = 0.7; mr.inputs[2].default_value = 1.3
            mr.inputs[3].default_value = 1 - sum_; mr.inputs[4].default_value = 1 + sum_
            hv.data_type = 'RGBA'; hv.blend_type = 'MULTIPLY'; hv.inputs[0].default_value = 1
            hv.inputs[6].default_value = lin(barva)
            cb = n.new('ShaderNodeCombineColor')
            for i in range(3):
                l.new(mr.outputs[0], cb.inputs[i])
            l.new(cb.outputs[0], hv.inputs[7]); l.new(hv.outputs[2], d.inputs[0])
        l.new(d.outputs[0], out.inputs[0])
    MAT[k] = m
    return m


OM = lambda a=0.74: mat('om%.2f' % a, (a, a, a), 'o', 0.07)
BILA = lambda: mat('bila', (0.72, 0.70, 0.65))
HNEDA = lambda: mat('hneda', (0.13, 0.065, 0.035), '', 0.1)
TMA = lambda: mat('tma', (0.035, 0.032, 0.03))
SKLO = lambda: mat('sklo', (0, 0, 0), 's')
ZACLONA = lambda: mat('zaclona', (0.74, 0.72, 0.66), '', 0.05)
PLECH = lambda: mat('plech', (0.33, 0.34, 0.35))
AKC = lambda: mat('akcent', (0.74, 0.74, 0.74), 'a', 0.04)


def kvadr(x0, x1, y0, y1, z0, z1, m, bev=0.0):
    me = bpy.data.meshes.new('k')
    v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    me.from_pydata(v, [], f)
    me.update()
    o = bpy.data.objects.new('k', me)
    S.collection.objects.link(o)
    me.materials.append(m)
    if bev:
        b = o.modifiers.new('b', 'BEVEL')
        b.width = bev
        b.segments = 2
    return o


def deska(x0, x1, z0, z1, y, m, nak=(0, 0)):
    """svislá deska kolem středu nakloněná o nak (rad kolem x, kolem z)"""
    me = bpy.data.meshes.new('d')
    a, b = (x1 - x0) / 2, (z1 - z0) / 2
    me.from_pydata([(-a, 0, -b), (a, 0, -b), (a, 0, b), (-a, 0, b)], [], [(0, 1, 2, 3)])
    me.update()
    o = bpy.data.objects.new('d', me)
    S.collection.objects.link(o)
    me.materials.append(m)
    o.matrix_world = Matrix.Translation(((x0 + x1) / 2, y, (z0 + z1) / 2)) @ Matrix.Rotation(nak[1], 4, 'Z') @ Matrix.Rotation(nak[0], 4, 'X')
    return o


def zed(W, H, otv, m, hl=0.42):
    """zeď s jedním pravoúhlým otvorem (x0, x1, z0, z1)"""
    x0, x1, z0, z1 = otv
    e = 0.02
    kvadr(-e, x0, 0, hl, -e, H + e, m)
    kvadr(x1, W + e, 0, hl, -e, H + e, m)
    if z0 > 0:
        kvadr(x0, x1, 0, hl, -e, z0, m)
    if z1 < H:
        kvadr(x0, x1, 0, hl, z1, H + e, m)


def okno(x0, x1, z0, z1, ram, y=0.16, delka=(0.5,), pricka=0.68, b=0.065, zavesy=1, rnd=None):
    """rám, křídla, skla (každé trochu jinak nakloněné – odráží jiný kus oblohy), závěsy a tmavá místnost"""
    r = rnd or random
    kvadr(x0, x0 + b, y, y + 0.07, z0, z1, ram, 0.008); kvadr(x1 - b, x1, y, y + 0.07, z0, z1, ram, 0.008)
    kvadr(x0 + b, x1 - b, y, y + 0.07, z0, z0 + b, ram, 0.008); kvadr(x0 + b, x1 - b, y, y + 0.07, z1 - b, z1, ram, 0.008)
    xs = [x0 + b] + [x0 + (x1 - x0) * d for d in delka] + [x1 - b]
    zs = [z0 + b, z1 - b] if not pricka else [z0 + b, z0 + (z1 - z0) * pricka, z1 - b]
    for d in xs[1:-1]:
        kvadr(d - 0.045, d + 0.045, y - 0.015, y + 0.06, z0 + b, z1 - b, ram, 0.01)
    for z in zs[1:-1]:
        kvadr(x0 + b, x1 - b, y - 0.022, y + 0.06, z - 0.045, z + 0.045, ram, 0.01)
    for i in range(len(xs) - 1):
        for j in range(len(zs) - 1):
            a0, a1, c0, c1 = xs[i], xs[i + 1], zs[j], zs[j + 1]
            for u in ((a0, a0 + 0.035, c0, c1), (a1 - 0.035, a1, c0, c1), (a0 + 0.035, a1 - 0.035, c0, c0 + 0.035), (a0 + 0.035, a1 - 0.035, c1 - 0.035, c1)):
                kvadr(u[0], u[1], y + 0.015, y + 0.05, u[2], u[3], ram)
            deska(a0, a1, c0, c1, y + 0.035, SKLO(), (r.uniform(-0.05, 0.06), r.uniform(-0.05, 0.05)))
    if zavesy:
        s = (x1 - x0) * r.uniform(0.2, 0.34)
        for a0, a1 in ((x0, x0 + s), (x1 - s * r.uniform(0.7, 1.1), x1)):
            k = 7
            for q in range(k):
                deska(a0 + (a1 - a0) * q / k, a0 + (a1 - a0) * (q + 1) / k + 0.01, z0, z1, y + 0.17 + 0.02 * (q % 2), ZACLONA(), (0, 0.5 if q % 2 else -0.5))
    if zavesy > 1:
        deska(x0, x1, z0 + (z1 - z0) * 0.5, z1, y + 0.13, ZACLONA())
    mistnost(x0, x1, z0, z1, y)


def mistnost(x0, x1, z0, z1, y=0.16, hl=2.6):
    m = mat('pokoj', (0.30, 0.27, 0.22))
    a0, a1, c0, c1 = x0 - 0.7, x1 + 0.7, z0 - 0.6, z1 + 0.35
    kvadr(a0, a1, y + hl, y + hl + 0.05, c0, c1, m)
    kvadr(a0 - 0.05, a0, 0.44, y + hl, c0, c1, m); kvadr(a1, a1 + 0.05, 0.44, y + hl, c0, c1, m)
    kvadr(a0, a1, 0.44, y + hl, c1, c1 + 0.05, m); kvadr(a0, a1, 0.44, y + hl, c0 - 0.05, c0, m)
    MISTA.append(((x0 + x1) / 2, y + 1.3, c1 - 0.35))


def sambrana(x0, x1, z0, z1, s=0.12, vyc=0.05, m=None):
    m = m or OM(0.93)
    kvadr(x0 - s, x0, -vyc, 0.1, z0 - 0.02, z1, m, 0.012); kvadr(x1, x1 + s, -vyc, 0.1, z0 - 0.02, z1, m, 0.012)
    kvadr(x0 - s, x1 + s, -vyc, 0.1, z1, z1 + s, m, 0.012)


def parapet(x0, x1, z, m=None, vyc=0.12, s=0.1):
    kvadr(x0 - s, x1 + s, -vyc, 0.18, z - 0.075, z, m or OM(0.93), 0.012)


def kvety(x0, x1, z, r):
    kvadr(x0 + 0.06, x1 - 0.06, -0.2, -0.03, z, z + 0.14, mat('truhlik', (0.20, 0.09, 0.05)), 0.01)
    for _ in range(70):
        x, y, q = r.uniform(x0 + 0.08, x1 - 0.08), r.uniform(-0.22, -0.02), r.uniform(0.02, 0.05)
        zz = z + 0.13 + r.uniform(0, 0.17)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=q, location=(x, y, zz))
        o = bpy.context.object
        cerv = r.random() < 0.38 and zz > z + 0.19
        o.data.materials.append(mat('kvet', (0.55, 0.03, 0.04)) if cerv else mat('list', (0.05, 0.12, 0.03)))


def rustika(W, H, otv, m=None, rada=0.42):
    """přízemí z kvádrů se spárami"""
    m = m or OM(0.68)
    x0, x1, z0, z1 = otv
    zed(W, H, otv, OM(0.5))
    z = 0.0
    while z < H - 0.05:
        a, b = z + 0.018, min(H, z + rada - 0.018)
        for u0, u1 in ((-0.02, x0), (x1, W + 0.02)):
            if b <= z0 or a >= z1:
                continue
            kvadr(u0, u1, -0.045, 0.05, a, b, m, 0.012)
        if b <= z0 or a >= z1:
            kvadr(-0.02, W + 0.02, -0.045, 0.05, a, b, m, 0.012)
        z += rada


def t_cin_a(r):
    W, H = 2.8, 3.5
    o = (0.86, 1.94, 0.95, 3.0)
    zed(W, H, o, OM())
    sambrana(*o); parapet(o[0], o[1], o[2])
    kvadr(0.62, 2.18, -0.17, 0.05, 3.2, 3.28, OM(0.93), 0.015); kvadr(0.68, 2.12, -0.1, 0.05, 3.12, 3.2, OM(0.88), 0.01)
    kvadr(0.86, 1.94, -0.03, 0.05, 0.35, 0.8, OM(0.82), 0.012)
    okno(*o, BILA(), rnd=r)
    return W, H


def t_cin_b(r):
    W, H = 2.8, 3.5
    o = (0.86, 1.94, 0.95, 3.0)
    zed(W, H, o, OM())
    sambrana(*o, 0.09, 0.03); parapet(o[0], o[1], o[2])
    okno(*o, HNEDA(), zavesy=2, rnd=r)
    kvety(o[0], o[1], o[2], r)
    return W, H


def t_cin_p(r):
    W, H = 2.8, 4.2
    o = (0.75, 2.05, 1.25, 3.35)
    rustika(W, H, o)
    parapet(o[0], o[1], o[2], OM(0.8))
    okno(*o, HNEDA(), rnd=r)
    kvadr(-0.02, W + 0.02, -0.12, 0.05, 4.0, 4.2, OM(0.93), 0.02)
    kvadr(-0.02, W + 0.02, -0.08, 0.05, 0, 0.5, mat('sokl', (0.23, 0.22, 0.21), '', 0.1), 0.015)
    return W, H


def t_cin_d(r):
    W, H = 2.8, 4.2
    o = (0.72, 2.08, 0.0, 3.25)
    rustika(W, H, o)
    sambrana(o[0], o[1], 0, o[3], 0.17, 0.12, OM(0.9))
    kvadr(0.42, 2.38, -0.24, 0.05, 3.44, 3.54, OM(0.93), 0.02)
    d = mat('dvere', (0.115, 0.05, 0.026), '', 0.18)
    kvadr(o[0], o[1], 0.2, 0.26, 0, 2.55, d)
    for a, b in ((o[0], 1.4), (1.4, o[1])):
        for z0, z1 in ((0.2, 0.95), (1.05, 2.4)):
            kvadr(a + 0.09, b - 0.09, 0.165, 0.21, z0, z1, d, 0.02)
            kvadr(a + 0.17, b - 0.17, 0.15, 0.2, z0 + 0.08, z1 - 0.08, d, 0.02)
    kvadr(1.385, 1.415, 0.15, 0.22, 0, 2.55, d, 0.006)
    kvadr(1.3, 1.34, 0.08, 0.16, 1.02, 1.16, mat('mosaz', (0.42, 0.27, 0.08)), 0.01)
    kvadr(o[0], o[1], 0.14, 0.26, 2.52, 2.64, d, 0.01)
    okno(o[0], o[1], 2.64, o[3], d, 0.17, (0.33, 0.67), 0, zavesy=0, rnd=r)
    kvadr(0.55, 2.25, -0.34, 0.1, 0, 0.15, mat('schod', (0.40, 0.39, 0.37), '', 0.1), 0.02)
    kvadr(2.33, 2.55, -0.07, 0, 2.55, 2.7, mat('cp', (0.42, 0.02, 0.02)), 0.006); kvadr(2.33, 2.55, -0.07, 0, 2.33, 2.48, mat('co', (0.015, 0.06, 0.30)), 0.006)
    kvadr(-0.02, W + 0.02, -0.12, 0.05, 4.0, 4.2, OM(0.93), 0.02)
    return W, H


def t_cin_v(r):
    W, H = 2.8, 4.2
    o = (0.22, 2.58, 0.45, 3.0)
    zed(W, H, o, OM(0.7))
    d = mat('ramv', (0.03, 0.065, 0.05), '', 0.12)
    kvadr(0.1, 2.7, -0.06, 0.1, 0, 0.45, d, 0.015)
    for a, b in ((0.1, 0.22), (2.58, 2.7)):
        kvadr(a, b, -0.09, 0.1, 0.45, 3.05, d, 0.015)
    okno(*o, d, 0.05, (0.36,), 0.8, 0.05, 0, r)
    kvadr(0.1, 2.7, -0.13, 0.1, 3.05, 3.5, d, 0.02); kvadr(0.3, 2.5, -0.15, 0.0, 3.13, 3.42, mat('deska', (0.60, 0.52, 0.34)), 0.01)
    # zboží ve výloze a pruhovaná markýza
    for _ in range(9):
        x = r.uniform(0.4, 2.4); q = r.uniform(0.1, 0.2)
        kvadr(x - q, x + q, 0.35, 0.6, 0.5, 0.5 + r.uniform(0.25, 0.9), mat('zb%d' % r.randrange(6), tuple(r.uniform(0.08, 0.6) for _ in range(3))), 0.02)
    n = 11
    for i in range(n):
        a, b = 0.16 + 2.48 * i / n, 0.16 + 2.48 * (i + 1) / n
        o2 = deska(a, b, -0.5, 0.5, 0, AKC() if i % 2 else mat('mark', (0.70, 0.67, 0.60)))
        o2.matrix_world = Matrix.Translation(((a + b) / 2, -0.5, 2.83)) @ Matrix.Rotation(-1.08, 4, 'X')
        kvadr(a, b, -0.95, -0.93, 2.49, 2.62, AKC() if i % 2 else mat('mark', (0.70, 0.67, 0.60)))
    kvadr(-0.02, W + 0.02, -0.12, 0.05, 4.0, 4.2, OM(0.93), 0.02)
    return W, H


def t_rimsa(r):
    W, H = 2.8, 1.0
    kvadr(-0.02, W + 0.02, 0, 0.4, -0.02, H + 0.02, OM())
    kvadr(-0.02, W + 0.02, -0.06, 0.05, 0.05, 0.17, OM(0.93), 0.015)
    k = 8
    for i in range(k):
        x = W * (i + 0.5) / k
        kvadr(x - 0.065, x + 0.065, -0.3, 0.05, 0.36, 0.66, OM(0.93), 0.025)
    kvadr(-0.02, W + 0.02, -0.14, 0.05, 0.27, 0.36, OM(0.88), 0.02)
    kvadr(-0.02, W + 0.02, -0.38, 0.05, 0.66, 0.76, OM(0.93), 0.02); kvadr(-0.02, W + 0.02, -0.46, 0.05, 0.76, 0.86, OM(0.95), 0.03)
    kvadr(-0.02, W + 0.02, -0.52, 0.05, 0.88, 1.02, mat('zlab', (0.17, 0.15, 0.13)), 0.04)
    return W, H


def panel(W, H, otv):
    """obvodový panel se spárami po obvodu dlaždice"""
    x0, x1, z0, z1 = otv
    e = 0.014
    m = OM(0.78)
    for a in ((e, x0, e, H - e), (x1, W - e, e, H - e), (x0, x1, e, z0), (x0, x1, z1, H - e)):
        if a[1] - a[0] > 0.01 and a[3] - a[2] > 0.01:
            kvadr(a[0], a[1], 0, 0.3, a[2], a[3], m)
    sp = mat('spara', (0.12, 0.12, 0.12))
    for a in ((-0.02, e, -0.02, H + 0.02), (W - e, W + 0.02, -0.02, H + 0.02), (e, W - e, -0.02, e), (e, W - e, H - e, H + 0.02)):
        kvadr(a[0], a[1], 0.025, 0.3, a[2], a[3], sp)


def t_pan_o(r):
    W, H = 3.0, 2.8
    o = (0.55, 2.45, 0.92, 2.36)
    panel(W, H, o)
    parapet(o[0], o[1], o[2], PLECH(), 0.06, 0.02)
    okno(*o, BILA(), 0.1, (0.36,), 0, 0.06, 2 if r.random() < 0.5 else 1, r)
    return W, H


def t_pan_l(r):
    W, H = 3.0, 2.8
    o = (0.16, 2.84, 0.1, 2.66)
    panel(W, H, o)
    m = mat('lod', (0.62, 0.60, 0.56), '', 0.05)
    kvadr(0.0, 0.16, 0.3, 1.29, 0, H, m); kvadr(2.84, W, 0.3, 1.29, 0, H, m); kvadr(0.16, 2.84, 0.3, 1.29, -0.05, 0.1, m); kvadr(0.16, 2.84, 0.3, 1.29, 2.66, 2.75, m)
    # zadní stěna s balkonovými dveřmi a oknem
    kvadr(0.1, 0.45, 1.3, 1.4, 0, H, m); kvadr(1.35, 1.5, 1.3, 1.4, 0, H, m); kvadr(2.6, 2.9, 1.3, 1.4, 0, H, m)
    kvadr(0.45, 1.35, 1.3, 1.4, 2.3, H, m); kvadr(1.5, 2.6, 1.3, 1.4, 2.3, H, m); kvadr(1.5, 2.6, 1.3, 1.4, 0, 0.95, m)
    okno(0.45, 1.35, 0.12, 2.3, BILA(), 1.32, (), 0, 0.07, 1, r); okno(1.5, 2.6, 0.95, 2.3, BILA(), 1.32, (0.5,), 0, 0.06, 1, r)
    # zábradlí: plná deska v doplňkové barvě, madlo, prádelní šňůra a květináč
    kvadr(0.16, 2.84, 0.0, 0.05, 0.16, 1.08, AKC(), 0.01); kvadr(0.12, 2.88, -0.03, 0.08, 1.1, 1.15, PLECH(), 0.01)
    for x in (0.2, 1.5, 2.8):
        kvadr(x - 0.02, x + 0.02, -0.012, 0.06, 0.1, 1.12, PLECH())
    for _ in range(26):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=r.uniform(0.04, 0.09), location=(2.45 + r.uniform(-0.18, 0.18), 0.3, 1.18 + r.uniform(-0.05, 0.3)))
        bpy.context.object.data.materials.append(mat('list', (0.05, 0.12, 0.03)))
    return W, H


def t_pan_p(r):
    W, H = 3.0, 2.8
    o = (0.75, 2.25, 0.0, 2.35)
    panel(W, H, o)
    kvadr(-0.02, 0.6, -0.03, 0.05, 0, 0.75, mat('sokl', (0.23, 0.22, 0.21), '', 0.1)); kvadr(2.4, W + 0.02, -0.03, 0.05, 0, 0.75, mat('sokl', (0.23, 0.22, 0.21), '', 0.1))
    okno(*o, PLECH(), 0.2, (0.5,), 0.85, 0.07, 0, r)
    kvadr(0.45, 2.55, -1.1, 0.1, 2.42, 2.54, AKC(), 0.015)
    kvadr(0.6, 2.4, -0.5, 0.2, 0, 0.14, mat('schod', (0.40, 0.39, 0.37), '', 0.1), 0.02)
    kvadr(2.52, 2.8, -0.05, 0.02, 1.15, 1.6, PLECH(), 0.01)
    return W, H


def t_pan_s(r):
    W, H = 3.0, 2.8
    o = (0.45, 2.55, 1.75, 2.35)
    panel(W, H, o)
    okno(*o, PLECH(), 0.1, (0.33, 0.67), 0, 0.05, 0, r)
    kvadr(-0.02, W + 0.02, -0.03, 0.05, 0, 0.75, mat('sokl', (0.23, 0.22, 0.21), '', 0.1))
    return W, H


def t_ves_o(r):
    W, H = 3.0, 3.0
    o = (0.95, 2.05, 0.95, 2.35)
    zed(W, H, o, OM(0.8))
    sambrana(*o, 0.1, 0.02, OM(0.95)); parapet(o[0], o[1], o[2], mat('cihla', (0.30, 0.11, 0.06)), 0.1, 0.05)
    okno(*o, BILA(), 0.12, (0.5,), 0.66, 0.06, 1, r)
    kvety(o[0], o[1], o[2], r)
    return W, H


def t_ves_h(r):
    W, H = 3.0, 3.0
    o = (0.75, 2.25, 0.95, 2.3)
    zed(W, H, o, OM(0.8))
    parapet(o[0], o[1], o[2], PLECH(), 0.06, 0.02)
    okno(*o, HNEDA(), 0.12, (0.5,), 0, 0.06, 2, r)
    return W, H


def t_ves_d(r):
    W, H = 3.0, 3.0
    o = (1.0, 2.0, 0.1, 2.3)
    zed(W, H, o, OM(0.8))
    sambrana(o[0], o[1], 0.1, o[3], 0.12, 0.03, OM(0.95))
    d = mat('dverev', (0.10, 0.13, 0.07), '', 0.15) if r.random() < 0.5 else mat('dveren', (0.16, 0.075, 0.035), '', 0.15)
    kvadr(o[0], o[1], 0.12, 0.18, 0.1, o[3], d)
    for z0, z1 in ((0.25, 0.95), (1.05, 1.35)):
        kvadr(1.14, 1.86, 0.09, 0.14, z0, z1, d, 0.02)
    okno(1.16, 1.84, 1.5, 2.16, d, 0.09, (), 0, 0.05, 0, r)
    kvadr(0.8, 2.2, -0.5, 0.12, 0, 0.12, mat('schod', (0.40, 0.39, 0.37), '', 0.1), 0.02)
    kvadr(2.28, 2.4, -0.13, 0, 1.85, 2.05, mat('lampa', (0.10, 0.10, 0.10)), 0.02)
    # stříška nad dveřmi
    o2 = deska(-0.75, 0.75, -0.36, 0.36, 0, mat('taska', (0.28, 0.10, 0.055), '', 0.15))
    o2.matrix_world = Matrix.Translation((1.5, -0.3, 2.6)) @ Matrix.Rotation(-0.95, 4, 'X')
    return W, H


def t_such_o(r):
    W, H = 3.0, 3.0
    o = (1.12, 1.88, 1.1, 2.2)
    zed(W, H, o, OM(0.8))
    kvadr(1.0, 2.0, -0.03, 0.1, 2.2, 2.34, mat('tram', (0.17, 0.10, 0.055), '', 0.2), 0.01)
    okno(*o, HNEDA(), 0.2, (0.5,), 0, 0.05, 0, r)
    m = mat('okenice', (0.045, 0.16, 0.23), '', 0.15)
    for a, b in ((0.72, 1.1), (1.9, 2.28)):
        kvadr(a, b, -0.05, 0.0, 1.08, 2.22, m, 0.01)
        for q in range(11):
            kvadr(a + 0.05, b - 0.05, -0.07, 0.0, 1.16 + 0.09 * q, 1.22 + 0.09 * q, m, 0.004)
    return W, H


def t_such_d(r):
    W, H = 3.0, 3.0
    o = (0.98, 2.02, 0.0, 2.25)
    zed(W, H, o, OM(0.8))
    kvadr(0.85, 2.15, -0.04, 0.1, 2.25, 2.4, mat('tram', (0.17, 0.10, 0.055), '', 0.2), 0.01)
    m = mat('dveres', (0.05, 0.19, 0.27), '', 0.2)
    for q in range(6):
        a = o[0] + (o[1] - o[0]) * q / 6
        kvadr(a + 0.006, a + (o[1] - o[0]) / 6 - 0.006, 0.18, 0.24, 0, o[3], m, 0.008)
    kvadr(o[0], o[1], 0.25, 0.3, 0, o[3], TMA())
    for z in (0.35, 1.9):
        kvadr(o[0], o[1], 0.15, 0.2, z, z + 0.09, mat('kovani', (0.08, 0.07, 0.06)), 0.006)
    return W, H


def t_sklo(r):
    W, H = 3.0, 3.6
    kvadr(-0.02, W + 0.02, 0.06, 0.2, -0.02, 0.85, mat('mezi', (0.055, 0.075, 0.09)))
    m = PLECH()
    for x in (0, 1.5, 3.0):
        kvadr(x - 0.035, x + 0.035, -0.08, 0.1, -0.02, H + 0.02, m, 0.006)
    for z in (0.0, 0.85, H):
        kvadr(-0.02, W + 0.02, -0.03, 0.1, z - 0.03, z + 0.03, m, 0.006)
    for a, b in ((0, 1.5), (1.5, 3.0)):
        deska(a, b, 0.85, H, 0.05, SKLO(), (r.uniform(-0.03, 0.05), r.uniform(-0.03, 0.03)))
        deska(a, b, 0.0, 0.85, 0.05, SKLO(), (r.uniform(-0.02, 0.03), r.uniform(-0.02, 0.02)))
    mistnost(0.1, 2.9, 1.0, 3.4, 0.16, 4)
    return W, H


DLAZDICE = {
    'cin_a': t_cin_a, 'cin_b': t_cin_b, 'cin_p': t_cin_p, 'cin_d': t_cin_d, 'cin_v': t_cin_v, 'rimsa': t_rimsa,
    'pan_o': t_pan_o, 'pan_l': t_pan_l, 'pan_p': t_pan_p, 'pan_s': t_pan_s,
    'ves_o': t_ves_o, 'ves_h': t_ves_h, 'ves_d': t_ves_d, 'such_o': t_such_o, 'such_d': t_such_d, 'sklo': t_sklo,
}


def svet(noc):
    w = bpy.data.worlds.new('w')
    S.world = w
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    n.clear()
    out, b1, b2, mx, lp = (n.new(t) for t in ('ShaderNodeOutputWorld', 'ShaderNodeBackground', 'ShaderNodeBackground', 'ShaderNodeMixShader', 'ShaderNodeLightPath'))
    b1.inputs[1].default_value = 0 if noc else 1.0
    b2.inputs[1].default_value = 0 if noc else 1.0
    # co odráží sklo: nahoře obloha, u obzoru protější domy
    tc, sp, rp = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeValToRGB')
    l.new(tc.outputs['Generated'], sp.inputs[0]); l.new(sp.outputs[2], rp.inputs[0])
    e = rp.color_ramp.elements
    e[0].position = 0.0; e[0].color = (0.10, 0.09, 0.08, 1)
    e[1].position = 0.055; e[1].color = (0.62, 0.74, 0.88, 1)
    q = e.new(0.02); q.color = (0.16, 0.14, 0.12, 1)
    q = e.new(0.35); q.color = (0.22, 0.38, 0.66, 1)
    l.new(rp.outputs[0], b2.inputs[0])
    l.new(lp.outputs['Is Glossy Ray'], mx.inputs[0]); l.new(b1.outputs[0], mx.inputs[1]); l.new(b2.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])


def emis(barva):
    k = ('E', barva)
    if k not in MAT:
        m = bpy.data.materials.new('E')
        m.use_nodes = True
        n = m.node_tree.nodes
        n.clear()
        o, e = n.new('ShaderNodeOutputMaterial'), n.new('ShaderNodeEmission')
        e.inputs[0].default_value = lin(barva)
        m.node_tree.links.new(e.outputs[0], o.inputs[0])
        MAT[k] = m
    return MAT[k]


def norm_mat():
    k = 'N'
    if k not in MAT:
        m = bpy.data.materials.new('N')
        m.use_nodes = True
        n, l = m.node_tree.nodes, m.node_tree.links
        n.clear()
        o, e, g, a, b = n.new('ShaderNodeOutputMaterial'), n.new('ShaderNodeEmission'), n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeVectorMath'), n.new('ShaderNodeSeparateXYZ')
        a.operation = 'MULTIPLY_ADD'
        a.inputs[1].default_value = (0.5, 0.5, 0.5); a.inputs[2].default_value = (0.5, 0.5, 0.5)
        c = n.new('ShaderNodeCombineColor')
        l.new(g.outputs['Normal'], a.inputs[0]); l.new(a.outputs[0], b.inputs[0]); l.new(b.outputs[0], c.inputs[0]); l.new(b.outputs[2], c.inputs[1])
        l.new(c.outputs[0], e.inputs[0]); l.new(e.outputs[0], o.inputs[0])
        MAT[k] = m
    return MAT[k]


def render(cesta, vz, transf):
    S.cycles.samples = vz
    S.view_settings.view_transform = transf
    S.render.filepath = cesta
    bpy.ops.render.render(write_still=True)


S.render.engine = 'CYCLES'
S.cycles.device = 'CPU'
S.cycles.max_bounces = 5
S.cycles.transparent_max_bounces = 8
S.cycles.use_denoising = True
S.render.image_settings.file_format = 'PNG'
S.render.film_transparent = False
for jm, f in DLAZDICE.items():
    if JEN and jm not in JEN:
        continue
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    MISTA = []
    W, H = f(random.Random(jm))
    cd = bpy.data.cameras.new('c')
    cam = bpy.data.objects.new('c', cd)
    S.collection.objects.link(cam)
    S.camera = cam
    cd.type = 'ORTHO'
    cd.sensor_fit = 'HORIZONTAL'
    cd.ortho_scale = W
    cam.matrix_world = Matrix.Translation((W / 2, -6, H / 2)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    S.render.resolution_x = PX
    S.render.resolution_y = max(64, round(PX * H / W))
    S.render.resolution_percentage = 100
    svet(False)
    render(f'{VYST}/{jm}_barva.png', 72, 'Standard')
    svet(True)
    sv = []
    for p in MISTA:
        ld = bpy.data.lights.new('l', 'POINT')
        ld.energy = 95
        ld.shadow_soft_size = 0.18
        lo = bpy.data.objects.new('l', ld)
        lo.location = p
        S.collection.objects.link(lo)
        sv.append(lo)
    render(f'{VYST}/{jm}_noc.png', 96, 'Standard')
    for o in sv:
        bpy.data.objects.remove(o)
    S.cycles.use_denoising = False
    S.view_layers[0].material_override = norm_mat()
    skla = [o for o in bpy.data.objects if o.type == 'MESH' and o.data.materials and o.data.materials[0].get('druh') == 's']
    render(f'{VYST}/{jm}_norm.png', 12, 'Raw')
    S.view_layers[0].material_override = None
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.data.materials:
            d = o.data.materials[0].get('druh')
            o.data.materials[0] = emis((1.0 if d == 'o' else 0.0, 1.0 if d == 'a' else 0.0, 0.0))
    render(f'{VYST}/{jm}_maska.png', 12, 'Raw')
    S.cycles.use_denoising = True
    print('HOTOVO', jm, W, H, flush=True)

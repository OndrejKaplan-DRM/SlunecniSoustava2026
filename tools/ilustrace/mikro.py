"""Mikrosvět pro P16 (3.2): buňky kůže a šroubovice DNA vykreslené v Cycles.
python3 tools/ilustrace/mikro.py bunky|dna <výstup.png> [šířka] [vzorků]
DNA: souřadnice atomů z krystalové struktury 1BNA (Drew a kol. 1981, RCSB PDB, CC0); jeden pár bází z ní se opakuje šroubovým
posunem 36° a 0,338 nm. Koule atomů mají van der Waalsovy poloměry. Buňky: vlastní tvar z Voronoiových buněk, ilustrace."""
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'postavy'))
import bpy  # noqa: E402
import blender_ruce as B  # noqa: E402
from blender_ruce import cisto, kamera, rendruj, sit, svetlo  # noqa: E402
from scipy.optimize import least_squares  # noqa: E402
from scipy.spatial import cKDTree  # noqa: E402

PDB = os.environ.get('PDB', '/tmp/pdb/1BNA.pdb')


def lesk(jm, barva, hr=0.35, sss=0.0, sheen=0.0, em=0.0, kryti=1.0):
    m = bpy.data.materials.new(jm)
    m.use_nodes = True
    b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*barva, 1)
    b.inputs['Roughness'].default_value = hr
    b.inputs['Subsurface Weight'].default_value = sss
    b.inputs['Subsurface Radius'].default_value = (1.0, 0.45, 0.30)
    b.inputs['Subsurface Scale'].default_value = 0.6
    if em:
        b.inputs['Emission Color'].default_value = (*barva, 1)
        b.inputs['Emission Strength'].default_value = em
    return m


def koule_sit(jm, X, R, m, deleni=3):
    """mnoho koulí jednoho materiálu jako jedna síť"""
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=deleni, radius=1)
    o = bpy.context.object
    v = np.array([q.co for q in o.data.vertices])
    f = np.array([q.vertices for q in o.data.polygons])
    bpy.data.objects.remove(o)
    X, R = np.asarray(X, float), np.broadcast_to(np.asarray(R, float), len(X))
    V = (X[:, None] + v[None] * R[:, None, None]).reshape(-1, 3)
    F = (f[None] + (np.arange(len(X)) * len(v))[:, None, None]).reshape(-1, 3)
    me = bpy.data.meshes.new(jm)
    me.vertices.add(len(V))
    me.vertices.foreach_set('co', V.astype(np.float32).ravel())
    me.loops.add(F.size)
    me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel())
    me.polygons.add(len(F))
    me.polygons.foreach_set('loop_start', np.arange(0, F.size, 3, dtype=np.int32))
    me.polygons.foreach_set('loop_total', np.full(len(F), 3, np.int32))
    me.update()
    me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    me.materials.append(m)
    q = bpy.data.objects.new(jm, me)
    B.sc.collection.objects.link(q)
    return q


def pary():
    """atomy párů bází z 1BNA ve válcových souřadnicích osy šroubovice; typ podle báze prvního vlákna"""
    A = []
    for r in open(PDB):
        if r.startswith('ATOM'):
            A.append((r[12:16].strip(), r[17:20].strip()[-1], r[21], int(r[22:26]), float(r[30:38]), float(r[38:46]), float(r[46:54]), r[76:78].strip()))
    P = np.array([a[4:7] for a in A])
    f = np.array([a[4:7] for a in A if a[0] == 'P'])
    s = P.mean(0)
    d0 = np.linalg.svd(P - s)[2][0]

    def osa(q):
        d = d0 + np.array([q[0], q[1], q[2]])
        return s + np.array([q[3], q[4], q[5]]), d / np.linalg.norm(d)

    def chyba(q):
        o, d = osa(q)
        w = f - o
        r = np.linalg.norm(w - (w @ d)[:, None] * d, axis=1)
        return np.concatenate([r - r.mean(), np.array(q[:3]) * 0.05, np.array(q[3:]) * 0.01])

    o, d = osa(least_squares(chyba, np.zeros(6)).x)
    e1 = np.cross(d, [0.3, 0.7, 0.2])
    e1 /= np.linalg.norm(e1)
    e2 = np.cross(d, e1)
    out = {}
    for i in range(4, 10):
        S = [a for a in A if (a[2] == 'A' and a[3] == i) or (a[2] == 'B' and a[3] == 25 - i)]
        X = np.array([a[4:7] for a in S]) - o
        x, y, z = X @ e1, X @ e2, X @ d
        c = [k for k, a in enumerate(S) if a[0] == "C1'"]
        ph = math.atan2(y[c[1]] - y[c[0]], x[c[1]] - x[c[0]])
        zz = (z[c[0]] + z[c[1]]) / 2
        ca, sa = math.cos(-ph), math.sin(-ph)
        baze = next(a[1] for a in S if a[2] == 'A')
        out[baze] = [(a[0], a[1], a[7], ca * x[k] - sa * y[k], sa * x[k] + ca * y[k], z[k] - zz) for k, a in enumerate(S)]
    return out


VDW = dict(C=1.70, N=1.55, O=1.52, P=1.80, H=1.10)


def dna(out, W=1920, vz=48):
    cisto()
    par = pary()
    rnd = np.random.default_rng(1953)
    K = {}
    bz = dict(A=(0.10, 0.46, 0.40), T=(0.78, 0.40, 0.10), G=(0.36, 0.22, 0.62), C=(0.62, 0.12, 0.22))
    n = 46
    seq = rnd.choice(list(par), n)
    for k in range(n):
        u, z0 = math.radians(36.0) * k, 3.38 * (k - n / 2)
        cu, su = math.cos(u), math.sin(u)
        for jm, b, pr, x, y, z in par[seq[k]]:
            pat = "'" in jm or jm in ('P', 'OP1', 'OP2', 'O1P', 'O2P')
            kl = ('p' if pr == 'P' else 'k' + pr) if pat else ('b' + b if pr == 'C' else 'b' + pr)
            K.setdefault((kl, pr), []).append((cu * x - su * y, su * x + cu * y, z0 + z))
    barvy = dict(p=(0.90, 0.46, 0.10), kC=(0.42, 0.50, 0.62), kO=(0.62, 0.16, 0.12), kN=(0.12, 0.2, 0.6), bN=(0.10, 0.22, 0.62), bO=(0.66, 0.14, 0.10), **{'b' + k: v for k, v in bz.items()})
    # osa šroubovice šikmo přes obraz
    from mathutils import Euler

    R = np.array(Euler((math.radians(74), math.radians(8), math.radians(-62)), 'XYZ').to_matrix())
    otoc = lambda X: np.asarray(X) @ R.T
    for (kl, pr), X in K.items():
        koule_sit(kl + pr, otoc(X), VDW[pr], lesk(kl + pr, barvy[kl], 0.34, 0.12), 4)
    # voda: molekuly v okolí šroubovice (0,275 nm od sebe v kapalině; tady řidší, ať je DNA vidět)
    vsechny = otoc(np.concatenate([np.array(x) for x in K.values()]))
    kd = cKDTree(vsechny)
    Wx = rnd.uniform((-75, -60, -44), (75, 46, 44), (520, 3))
    Wx = Wx[kd.query(Wx)[0] > 5.0]
    Wx = Wx[(Wx[:, 1] > -8) | (rnd.random(len(Wx)) < 0.10)]
    H = []
    for w in Wx:
        a = rnd.normal(size=3)
        a /= np.linalg.norm(a)
        b = np.cross(a, rnd.normal(size=3))
        b /= np.linalg.norm(b)
        t = math.radians(104.5 / 2)
        H += [w + 0.96 * (a * math.cos(t) + b * math.sin(t)), w + 0.96 * (a * math.cos(t) - b * math.sin(t))]
    koule_sit('vodaO', Wx, 1.35, lesk('vO', (0.62, 0.10, 0.09), 0.25, 0.1), 3)
    koule_sit('vodaH', H, 0.95, lesk('vH', (0.78, 0.82, 0.88), 0.25, 0.1), 3)
    svetlo('AREA', (-60, -90, 70), (0, 0, 0), 260000, (1.0, 0.93, 0.84), 50)
    svetlo('AREA', (70, 30, 50), (0, 0, 0), 330000, (0.35, 0.62, 1.0), 40)
    svetlo('AREA', (-50, 50, -60), (0, 0, 0), 240000, (0.95, 0.35, 0.60), 40)
    kamera((0, -150, 0), (0, 0, 0), 62, 0.018, 146)
    rendruj(out, W, int(W * 9 / 16), vz, pozadi=(0.010, 0.022, 0.055), sila=1.0, pruhledne=False, expozice=0.1, look='AgX - Medium High Contrast')


def sklenena(jm, barva, okraj, kryti=0.10, mocnost=1.7, em=0.35):
    """průsvitná blána: zepředu skoro průhledná, na okraji hustá a svítící"""
    m = bpy.data.materials.new(jm)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    out = next(x for x in n if x.type == 'OUTPUT_MATERIAL')
    b.inputs['Base Color'].default_value = (*barva, 1)
    b.inputs['Roughness'].default_value = 0.35
    b.inputs['Emission Color'].default_value = (*okraj, 1)
    w = n.new('ShaderNodeLayerWeight')
    w.inputs['Blend'].default_value = 0.5
    p = n.new('ShaderNodeMath')
    p.operation = 'POWER'
    p.inputs[1].default_value = mocnost
    l.new(w.outputs['Facing'], p.inputs[0])
    a = n.new('ShaderNodeMath')
    a.operation = 'MULTIPLY_ADD'
    a.inputs[1].default_value, a.inputs[2].default_value = 1 - kryti, kryti
    a.use_clamp = True
    l.new(p.outputs['Value'], a.inputs[0])
    e = n.new('ShaderNodeMath')
    e.operation = 'MULTIPLY'
    e.inputs[1].default_value = em
    l.new(p.outputs['Value'], e.inputs[0])
    l.new(e.outputs['Value'], b.inputs['Emission Strength'])
    t = n.new('ShaderNodeBsdfTransparent')
    x = n.new('ShaderNodeMixShader')
    l.new(a.outputs['Value'], x.inputs[0])
    l.new(t.outputs[0], x.inputs[1])
    l.new(b.outputs[0], x.inputs[2])
    l.new(x.outputs[0], out.inputs['Surface'])
    return m


def bunky(out, W=1920, vz=48):
    """živé buňky pokožky zblízka: průsvitné mnohostěny s jádrem, prosvícené zespodu; šířka obrazu asi 0,1 mm"""
    from skimage import measure

    cisto()
    rnd = np.random.default_rng(11)
    # středy: tři vrstvy volně srovnaných bodů (odpuzování)
    P = np.concatenate([np.c_[rnd.uniform(-7.2, 7.2, 95), rnd.uniform(-4.6, 4.6, 95), np.full(95, z) + rnd.normal(0, 0.16, 95)] for z in (0.0, -1.35)])
    for _ in range(80):
        d, i = cKDTree(P).query(P, k=9)
        F = np.zeros_like(P)
        for k in range(1, 9):
            v = P - P[i[:, k]]
            F += v / (d[:, k, None] + 1e-6) * np.clip(1.45 - d[:, k, None], 0, None) * 0.25
        F[:, 2] *= 0.25
        P += F
    h = 0.055
    ax = [np.arange(-7.4, 7.4, h), np.arange(-4.6, 4.6, h), np.arange(-3.7, 1.05, h)]
    G = np.stack(np.meshgrid(*ax, indexing='ij'), -1)
    sh = G.shape[:3]
    g = G.reshape(-1, 3)
    vl = 0.07 * np.stack([np.sin(g[:, 1] * 3.1 + g[:, 2] * 2), np.sin(g[:, 0] * 2.7 + 1), np.sin(g[:, 0] * 2.2 + g[:, 1] * 2.9)], -1)
    d, i = cKDTree(P).query(g + vl, k=3)
    # zaoblené hrany: hladké minimum vzdáleností k sousedům
    q = 0.5 * (d[:, 1:] - d[:, :1])
    s = -0.09 * np.log(np.exp(-q[:, 0] / 0.09) + np.exp(-q[:, 1] / 0.09))
    s = np.minimum(s, 0.80 - g[:, 2] * 1.0 + 0.0 * g[:, 0])
    D = (s - 0.055).reshape(sh).astype(np.float32)
    V, F, _, _ = measure.marching_cubes(D, 0.0, spacing=(h,) * 3)
    V += [a[0] for a in ax]
    o = sit('bunky', V, F, None, 0)
    o.data.materials.append(sklenena('blana', (0.86, 0.36, 0.30), (1.0, 0.50, 0.36), 0.07, 2.1, 0.55))
    o.visible_shadow = o.visible_diffuse = o.visible_glossy = False  # jinak je průsvitná vrstva na procesoru příliš pomalá
    # jádra a jadérka, v cytoplazmě drobná zrnka
    nX = P + np.c_[rnd.normal(0, 0.10, (len(P), 2)), np.zeros(len(P))]
    for k, (x, r) in enumerate(zip(nX, rnd.uniform(0.27, 0.36, len(P)))):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=r, location=x)
        j = bpy.context.object
        j.scale = rnd.uniform((0.92, 0.92, 0.7), (1.18, 1.18, 0.9))
        j.rotation_euler = rnd.uniform(0, 3, 3)
        for p in j.data.polygons:
            p.use_smooth = True
        if not k:
            mj = lesk('jadro', (0.20, 0.10, 0.42), 0.5, 0.0, em=0.0)
            n, l = mj.node_tree.nodes, mj.node_tree.links
            b = next(y for y in n if y.type == 'BSDF_PRINCIPLED')
            t = n.new('ShaderNodeTexNoise')
            t.inputs['Scale'].default_value = 9
            t.inputs['Detail'].default_value = 5
            c = n.new('ShaderNodeValToRGB')
            c.color_ramp.elements[0].position, c.color_ramp.elements[1].position = 0.38, 0.68
            c.color_ramp.elements[0].color = (0.10, 0.045, 0.30, 1)
            c.color_ramp.elements[1].color = (0.62, 0.30, 0.78, 1)
            co = n.new('ShaderNodeNewGeometry')
            l.new(co.outputs['Position'], t.inputs['Vector'])
            l.new(t.outputs['Fac'], c.inputs['Fac'])
            l.new(c.outputs['Color'], b.inputs['Base Color'])
            l.new(c.outputs['Color'], b.inputs['Emission Color'])
            b.inputs['Emission Strength'].default_value = 0.16
        j.data.materials.append(mj)
    Z = P[rnd.integers(0, len(P), 5200)] + rnd.normal(0, 0.33, (5200, 3))
    dz, iz = cKDTree(P).query(Z, k=2)
    Z = Z[(dz[:, 1] - dz[:, 0] > 0.28) & (dz[:, 0] > 0.40)]
    koule_sit('zrnka', Z, rnd.uniform(0.010, 0.030, len(Z)), lesk('zrnka', (1.0, 0.62, 0.42), 0.4, 0, em=0.35), 1)
    svetlo('AREA', (0, 0, -9), (0, 0, 0), 900, (1.0, 0.46, 0.34), 16)
    svetlo('AREA', (-7, -8, 9), (0, 0, 0), 900, (1.0, 0.86, 0.74), 4)
    svetlo('AREA', (9, 5, 5), (0, 0, 0), 700, (0.60, 0.62, 1.0), 4)
    B.sc.cycles.transparent_max_bounces = 9
    kamera((0, -5.6, 8.6), (0, -0.15, -0.6), 44, 0.35, 9.6)
    rendruj(out, W, int(W * 9 / 16), vz, pozadi=(0.050, 0.010, 0.020), sila=0.7, pruhledne=False, expozice=0.0, look='AgX - Medium High Contrast')


SCENY = dict(dna=dna, bunky=bunky)
if __name__ == '__main__':
    SCENY[sys.argv[1]](os.path.abspath(sys.argv[2]), *[int(x) for x in sys.argv[3:]])

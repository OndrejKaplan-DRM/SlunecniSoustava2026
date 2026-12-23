"""Chodci a holé stromy pro snímky náměstí shora (P16, 3.2). Těla: MakeHuman (CC0) v pohybu CMU mocap (tools/postavy/telo.py),
oblečená nafouknutím povrchu těla (kabát, kalhoty, čepice); stromy: vlastní větvení. Metry, z nahoru."""
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'postavy'))
import bpy  # noqa: E402
import blender_ruce as B  # noqa: E402
from telo import Pohyb, Prevod, Telo  # noqa: E402

BVHD = os.environ.get('BVH', '/tmp/mh/bvh')
KABATY = [(0.030, 0.034, 0.045), (0.10, 0.030, 0.026), (0.030, 0.055, 0.085), (0.16, 0.13, 0.095), (0.05, 0.05, 0.05), (0.20, 0.06, 0.05), (0.04, 0.07, 0.05)]
_T = {}


def _telo(muz):
    if muz not in _T:
        p = 'male' if muz else 'female'
        T = Telo('cmu_mb', [(f'macrodetails/caucasian-{p}-young', 1), (f'macrodetails/universal-{p}-young-averagemuscle-averageweight', 1)])
        F = np.array(T.plochy())
        u = np.unique(F)
        ix = np.full(len(T.V), -1)
        ix[u] = np.arange(len(u))
        kost = np.argmax(T.W[u], 1)
        _T[muz] = (T, u, ix[F], [T.jm[k] for k in kost])
    return _T[muz]


def chodec(x, y, smer, sem, vyska=1.0, volne=1.0):
    """postaví jednoho chodce na místo (x, y), jde směrem smer (rad); volne = kolikrát volnější oblek než kabát"""
    r = np.random.default_rng(sem)
    T, u, F, kost = _telo(bool(sem % 2))
    poh, f0 = [('35_01', 60), ('08_01', 40), ('07_01', 80), ('39_01', 60), ('16_15', 60), ('16_21', 40)][sem % 6]
    P = Pohyb(f'{BVHD}/{poh}.bvh')
    R, _ = Prevod(T, P).snimek(f0 + int(r.integers(0, 90)))
    V, J = T.deformuj(R)
    V = V[u]
    n = np.zeros_like(V)
    c = np.cross(V[F[:, 2]] - V[F[:, 0]], V[F[:, 3]] - V[F[:, 1]])
    for k in range(4):
        np.add.at(n, F[:, k], c)
    n /= np.linalg.norm(n, axis=1)[:, None] + 1e-9
    zimni = np.array([0.30 if ('Spine' in k or 'Back' in k or 'Hips' in k or 'Shoulder' in k) else 0.24 if 'Arm' in k and 'Fore' not in k else 0.20 if 'Leg' in k or 'ForeArm' in k else 0.05 for k in kost])
    hlava = np.array([k in ('Head', 'Neck1') for k in kost])
    V = V + n * (zimni * np.where(zimni > 0.1, volne, 1.0))[:, None]
    kc = V[hlava].mean(0)
    vrch = hlava & (V[:, 1] > kc[1] + 0.1)
    V[vrch] += n[vrch] * 0.16
    # dopředu = kolmo na spojnici kyčlí
    L, Q = J[T.ix['LeftUpLeg']], J[T.ix['RightUpLeg']]
    a = math.atan2(L[0] - Q[0], L[2] - Q[2])
    d = np.array([-math.cos(a), 0, math.sin(a)])
    if (J[T.ix['LeftToeBase']] - J[T.ix['LeftFoot']]) @ d < 0:
        d = -d
    X = np.stack([V[:, 0], -V[:, 2], V[:, 1]], -1) / 10 * vyska
    X[:, :2] -= X[:, :2].mean(0)
    X[:, 2] -= X[:, 2].min()
    q = smer - math.atan2(-d[2], d[0])
    ca, sa = math.cos(q), math.sin(q)
    X = np.c_[X[:, 0] * ca - X[:, 1] * sa + x, X[:, 0] * sa + X[:, 1] * ca + y, X[:, 2]]
    me = bpy.data.meshes.new('chodec')
    me.from_pydata(X.tolist(), [], F.tolist())
    kab, kal, cep = np.array(KABATY[r.integers(0, len(KABATY))]), np.array([(0.020, 0.024, 0.036), (0.035, 0.033, 0.03)][r.integers(0, 2)]), np.array(KABATY[r.integers(0, len(KABATY))]) * 1.3
    C = np.array([cep if v else (0.42, 0.24, 0.17) if (h or 'Hand' in k or 'Finger' in k) else kal if ('Leg' in k or 'Foot' in k or 'Toe' in k) and z < 0.62 else kab for k, h, v, z in zip(kost, hlava, vrch, X[:, 2])])
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    at.data.foreach_set('color', np.c_[C, np.ones(len(C))].astype(np.float32).ravel())
    me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    m = bpy.data.materials.get('latka')
    if not m:
        m = bpy.data.materials.new('latka')
        m.use_nodes = True
        nn = m.node_tree.nodes
        b = next(q for q in nn if q.type == 'BSDF_PRINCIPLED')
        vc = nn.new('ShaderNodeVertexColor')
        vc.layer_name = 'Col'
        m.node_tree.links.new(vc.outputs['Color'], b.inputs['Base Color'])
        b.inputs['Roughness'].default_value = 0.85
    me.materials.append(m)
    o = bpy.data.objects.new('chodec', me)
    B.sc.collection.objects.link(o)
    return o


def strom(x, y, sem, h=8.5, barva=(0.075, 0.055, 0.042)):
    """holá lípa: kmen a větve po pěti úrovních (čtyřhranné zužující se trubky)"""
    r = np.random.default_rng(sem)
    V, F = [], []

    def usek(a, b, ra, rb):
        d = b - a
        d = d / (np.linalg.norm(d) + 1e-9)
        p = np.cross(d, (0.3, 0.8, 0.52))
        p /= np.linalg.norm(p)
        q = np.cross(d, p)
        n = len(V)
        for c, rr in ((a, ra), (b, rb)):
            for k in range(5):
                f = k / 5 * 2 * math.pi
                V.append(tuple(c + (p * math.cos(f) + q * math.sin(f)) * rr))
        F.extend([(n + k, n + (k + 1) % 5, n + 5 + (k + 1) % 5, n + 5 + k) for k in range(5)])

    def vetev(a, d, l, ra, ur):
        n = 3 if ur < 3 else 2
        p = a
        for k in range(n):
            d = d + r.normal(0, 0.11, 3) + np.array([0, 0, 0.05])
            d /= np.linalg.norm(d)
            b = p + d * l / n
            usek(p, b, ra * (1 - 0.35 * k / n), ra * (1 - 0.35 * (k + 1) / n))
            p = b
            if ur < 5 and (k or ur):
                for _ in range(2 if ur < 4 else 1):
                    s = r.normal(0, 1, 3)
                    s -= d * (s @ d)
                    s /= np.linalg.norm(s)
                    e = d * r.uniform(0.45, 0.8) + s * r.uniform(0.6, 0.95)
                    vetev(p, e / np.linalg.norm(e), l * r.uniform(0.55, 0.74), ra * 0.52, ur + 1)

    vetev(np.array([x, y, 0.0]), np.array([0, 0, 1.0]), h * 0.42, 0.15, 0)
    me = bpy.data.meshes.new('strom')
    me.from_pydata(V, [], F)
    m = bpy.data.materials.get('kura')
    if not m:
        m = bpy.data.materials.new('kura')
        m.use_nodes = True
        b = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED')
        b.inputs['Base Color'].default_value = (*barva, 1)
        b.inputs['Roughness'].default_value = 0.9
    me.materials.append(m)
    o = bpy.data.objects.new('strom', me)
    B.sc.collection.objects.link(o)
    return o

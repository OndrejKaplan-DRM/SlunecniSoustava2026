"""Lidské postavy pro ilustrace příběhů (3.2): tělo MakeHuman hm08 (CC0) + kostra + snímaný pohyb CMU (bez omezení) → obrys.

Data (jednou stáhnout, do repa nepatří):
  git clone --depth 1 --filter=blob:none --sparse https://github.com/makehumancommunity/mpfb2 $MH && git -C $MH sparse-checkout set src/mpfb/data
  pohyby BVH: https://raw.githubusercontent.com/una-dinosauria/cmu-mocap/master/data/<skupina>/<jméno>.bvh
Souřadnice MakeHuman: decimetry, Y nahoru, +Z dopředu, +X doleva (levá ruka postavy).
"""
import gzip
import json
import os

import cv2
import numpy as np

MH = os.environ.get('MH', '/tmp/mh/repo') + '/src/mpfb/data'
BVH = os.environ.get('BVH', '/tmp/mh/bvh')
_c = {}


def _baze():
    if 'V' in _c:
        return _c
    V, F, gr, cur, VT, FT = [], [], {}, None, [], []
    for l in open(f'{MH}/3dobjs/base.obj', encoding='utf8'):
        if l.startswith('v '):
            V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '):
            VT.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '):
            cur = l.split()[1]
        elif l.startswith('f '):
            gr.setdefault(cur, []).append(len(F))
            F.append([int(p.split('/')[0]) - 1 for p in l.split()[1:]])
            FT.append([int(p.split('/')[1]) - 1 if '/' in p else 0 for p in l.split()[1:]])
    _c['V'] = np.array(V)
    _c['F'] = F
    _c['VT'] = np.array(VT)
    _c['FT'] = FT
    _c['G'] = gr
    g = json.load(open(f'{MH}/mesh_metadata/basemesh_vertex_groups.json'))
    _c['VG'] = {k: np.concatenate([np.arange(a, b + 1) for a, b in [x if isinstance(x, list) else (x, x) for x in v]]) for k, v in g.items()}
    return _c


def morf(cesta):
    """soubor .target.gz → (indexy, posuny)"""
    if cesta not in _c:
        i, d = [], []
        for l in gzip.open(f'{MH}/targets/{cesta}.target.gz', 'rt'):
            if l.strip() and l[0] != '#':
                p = l.split()
                i.append(int(p[0]))
                d.append([float(x) for x in p[1:4]])
        _c[cesta] = (np.array(i, int), np.array(d).reshape(-1, 3))
    return _c[cesta]


class Telo:
    def __init__(self, rig='cmu_mb', morfy=()):
        b = _baze()
        self.V = b['V'].copy()
        for cesta, w in morfy:
            i, d = morf(cesta)
            self.V[i] += d * w
        self.rig = json.load(open(f'{MH}/rigs/standard/rig.{rig}.json'))
        self.rig = self.rig.get('bones', self.rig)
        w = json.load(open(f'{MH}/rigs/standard/weights.{rig}.json'))['weights']
        self.jm = self._poradi()
        self.ix = {k: i for i, k in enumerate(self.jm)}
        W = np.zeros((len(self.V), len(self.jm)), np.float32)
        for k, v in w.items():
            if k in self.ix and v:
                a = np.array(v)
                W[a[:, 0].astype(int), self.ix[k]] = a[:, 1]
        s = W.sum(1, keepdims=True)
        self.W = W / np.where(s > 0, s, 1)
        self.hlavy = np.array([self._bod(self.rig[k]['head']) for k in self.jm])
        self.konce = np.array([self._bod(self.rig[k]['tail']) for k in self.jm])
        self.rod = [self.ix.get(self.rig[k]['parent'], -1) for k in self.jm]

    def _poradi(self):
        o, zb = [], list(self.rig)
        while zb:
            for k in list(zb):
                if self.rig[k]['parent'] in ('', None) or self.rig[k]['parent'] in o:
                    o.append(k)
                    zb.remove(k)
        return o

    def _bod(self, q):
        s = q.get('strategy')
        if s == 'CUBE':
            return self.V[_baze()['VG'][q['cube_name']]].mean(0)
        if s == 'VERTEX':
            return self.V[q['vertex_index']]
        if s == 'MEAN':
            return self.V[q['vertex_indices']].mean(0)
        d = q['default_position']  # Blender (x, −z, y) v metrech → MakeHuman dm
        return np.array([d[0] * 10, d[2] * 10, -d[1] * 10])

    def plochy(self, skupiny=('body',)):
        b = _baze()
        return [b['F'][i] for g in skupiny for i in b['G'].get(g, [])]

    def deformuj(self, R, koren=None):
        """R[i] = světové otočení kosti proti klidu; vrátí vrcholy a polohy kloubů"""
        P = np.zeros((len(self.jm), 3))
        for i in range(len(self.jm)):
            r = self.rod[i]
            if r < 0:
                P[i] = self.hlavy[i] if koren is None else koren
            else:
                P[i] = P[r] + R[r] @ (self.hlavy[i] - self.hlavy[r])
        out = np.zeros_like(self.V)
        for i in range(len(self.jm)):
            w = self.W[:, i]
            m = w > 0
            if m.any():
                out[m] += w[m, None] * ((self.V[m] - self.hlavy[i]) @ R[i].T + P[i])
        return out, P


def Ro(osa, st):
    a = np.radians(st)
    c, s = np.cos(a), np.sin(a)
    x, y, z = np.array(osa, float) / np.linalg.norm(osa)
    return np.array(
        [
            [c + x * x * (1 - c), x * y * (1 - c) - z * s, x * z * (1 - c) + y * s],
            [y * x * (1 - c) + z * s, c + y * y * (1 - c), y * z * (1 - c) - x * s],
            [z * x * (1 - c) - y * s, z * y * (1 - c) + x * s, c + z * z * (1 - c)],
        ]
    )


def mezi(a, b):
    """nejkratší otočení směru a do směru b"""
    a, b = a / np.linalg.norm(a), b / np.linalg.norm(b)
    v = np.cross(a, b)
    s, c = np.linalg.norm(v), float(a @ b)
    if s < 1e-8:
        return np.eye(3)
    return Ro(v / s, np.degrees(np.arctan2(s, c)))


class Pohyb:
    """BVH (CMU, převod B. Hahne): světová otočení kloubů pro snímek"""

    def __init__(self, soubor):
        T = open(soubor, encoding='latin1').read().split()
        i, zas, self.jm, self.rod, self.off, self.kan = 0, [], [], [], [], []
        while T[i] != 'MOTION':
            t = T[i]
            if t in ('ROOT', 'JOINT'):
                self.jm.append(T[i + 1])
                self.rod.append(zas[-1] if zas else -1)
                self.off.append(None)
                self.kan.append([])
                cur = len(self.jm) - 1
                i += 2
            elif t == 'End':
                self.jm.append('konec_' + self.jm[zas[-1]])
                self.rod.append(zas[-1])
                self.off.append(None)
                self.kan.append([])
                cur = len(self.jm) - 1
                i += 2
            elif t == '{':
                zas.append(cur)
                i += 1
            elif t == '}':
                zas.pop()
                i += 1
            elif t == 'OFFSET':
                self.off[zas[-1]] = np.array([float(x) for x in T[i + 1 : i + 4]])
                i += 4
            elif t == 'CHANNELS':
                n = int(T[i + 1])
                self.kan[zas[-1]] = T[i + 2 : i + 2 + n]
                i += 2 + n
            else:
                i += 1
        n = int(T[i + 2])
        self.dt = float(T[i + 5])
        self.M = np.array(T[i + 6 :], float).reshape(n, -1)
        self.n = n

    def svet(self, f):
        m, k, R, P = self.M[f], 0, [], []
        for j in range(len(self.jm)):
            r, p = np.eye(3), self.off[j].copy()
            for c in self.kan[j]:
                v = m[k]
                k += 1
                if c.endswith('position'):
                    p['XYZ'.index(c[0])] = v
                else:
                    r = r @ Ro(np.eye(3)['XYZ'.index(c[0])], v)
            q = self.rod[j]
            R.append(r if q < 0 else R[q] @ r)
            P.append(p if q < 0 else P[q] + R[q] @ p)
        return np.array(R), np.array(P)


class Prevod:
    """přenesení pohybu BVH na tělo: klidové směry kostí těla se nejdřív srovnají do T-postoje BVH"""

    def __init__(self, telo, poh):
        self.t, self.p = telo, poh
        jb = {k: i for i, k in enumerate(poh.jm)}
        self.mapa = [jb.get(k, -1) for k in telo.jm]
        self.A = []
        for i, k in enumerate(telo.jm):
            j = self.mapa[i]
            d = telo.konce[i] - telo.hlavy[i]
            sm = None
            if j >= 0:
                det = [c for c in range(len(poh.jm)) if poh.rod[c] == j]
                if det:
                    o = poh.off[det[0]] if k not in ('Hips', 'Spine1') else np.array([0, 1.0, 0])
                    if np.linalg.norm(o) > 1e-6:
                        sm = o
            r = telo.rod[i]
            if k in ('Hips', 'LowerBack', 'Spine', 'Spine1', 'Neck', 'Neck1', 'Head', 'LHipJoint', 'RHipJoint', 'LeftFoot', 'RightFoot', 'LeftToeBase', 'RightToeBase'):
                self.A.append(np.eye(3))
            elif sm is None:
                self.A.append(self.A[r] if r >= 0 else np.eye(3))
            else:
                a0 = self.A[r] if r >= 0 and k not in ('LeftUpLeg', 'RightUpLeg', 'LeftShoulder', 'RightShoulder') else np.eye(3)
                self.A.append(mezi(a0 @ d, sm) @ a0)

    def snimek(self, f, uprava=None):
        """uprava: {kost: otočení navíc ve světě (matice)} – přenese se i na potomky"""
        Rb, Pb = self.p.svet(f)
        R, U = [], []
        for i, k in enumerate(self.t.jm):
            j, r = self.mapa[i], self.t.rod[i]
            u = U[r] if r >= 0 else np.eye(3)
            if uprava and k in uprava:
                u = u @ uprava[k] if False else uprava[k] @ u
            U.append(u)
            B = Rb[j] if j >= 0 else (R0[r] if r >= 0 else np.eye(3))
            if i == 0:
                R0 = []
            R0.append(B)
            R.append(u @ B @ self.A[i])
        return R, Pb[0]


def obrys(V2, plochy, W, H, ss=3):
    """vyplněný obrys (uint8 maska W × H) z promítnutých vrcholů V2 (body obrazu)"""
    m = np.zeros((H * ss, W * ss), np.uint8)
    q = np.round(V2 * ss * 16).astype(np.int32)
    for f in plochy:
        cv2.fillConvexPoly(m, q[f], 255, lineType=cv2.LINE_8, shift=4)
    if ss == 1:
        return m
    return cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA)

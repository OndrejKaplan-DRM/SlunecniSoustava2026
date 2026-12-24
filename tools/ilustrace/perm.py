"""Největší vymírání pro P15 „Na Vánoce“ (3.2): totéž mořské dno živé a po vymření, z téže kamery, v Cycles.
python3 -I tools/ilustrace/perm.py zive|mrtve <výstup.png> [šířka] [vzorků] [vysku]      (po „zive“ zapíše vedle i misto.json: kde stojí přeživší)
python3 tools/ilustrace/uloz.py <výstup.png> p15_perm_zive 1920 82
Skupiny, které na konci permu vymřely úplně: čtyřčetní koráli a trilobiti; skoro všechny: lilijice, ramenonožci, mechovky, houby. Přežili
třeba hlavonožci s rovnou schránkou (do triasu), jedna větev lilijic a pár mlžů a plžů. Modely: dioráma „Ordovician“ (Dolores, CC BY 4.0:
lilijice, čtyřčetní koráli, ramenonožci a hlavonožci s rovnou schránkou – tytéž skupiny žily i v permu), sken trilobita PRI 76837 (CC0),
houby a mechovky skript. Barvy nikdo nezná. Jednotka = 1 cm."""
import json
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kambrium as K  # noqa: E402

ORDO = 'fe0a9db7ee72404382574c78ed520b1f'
M = 28.0  # cm na jednotku diorámatu
ZIVA = ((0.0, (0.0022, 0.013, 0.020)), (0.30, (0.0080, 0.056, 0.070)), (0.52, (0.022, 0.145, 0.150)), (0.76, (0.060, 0.30, 0.28)), (1.0, (0.16, 0.56, 0.48)))
MRTVA = ((0.0, (0.0050, 0.0030, 0.0036)), (0.30, (0.020, 0.0105, 0.0105)), (0.52, (0.055, 0.025, 0.020)), (0.76, (0.140, 0.058, 0.036)), (1.0, (0.36, 0.150, 0.075)))
VODA = ZIVA
PLOCHO = 0.6  # dno mezi útesy je rovnější
_v = K.vyska
K.vyska = lambda x, y: PLOCHO * _v(x, y)


def prechod(n, l, hod):
    c = n.new('ShaderNodeValToRGB')
    e = c.color_ramp.elements
    e[0].position, e[0].color = 0.0, (*VODA[0][1], 1)
    e[1].position, e[1].color = 1.0, (*VODA[-1][1], 1)
    for p, b in VODA[1:-1]:
        q = e.new(p)
        q.color = (*b, 1)
    l.new(hod, c.inputs['Fac'])
    return c.outputs['Color']


K.prechod = prechod


class Perm(K.More):
    def __init__(self, vysku, mrtve):
        self.mrtve = mrtve
        self.stoji = []  # (jméno, bod uprostřed, výška, přežil)
        super().__init__(vysku)

    def dio(self):
        self.D = {o.name: o for o in self.nacti(ORDO)}
        for j in [j for j in self.D if j.startswith(('Cube', 'Plane', 'hill'))]:
            self.bpy.data.objects.remove(self.D.pop(j), do_unlink=True)
        for o in self.D.values():
            o.hide_render = True

    def kamera(self):
        if self.vysku:
            self.B.kamera((0, -66, 17.0), (0, 20, 15.0), 25.5)
        else:
            self.B.kamera((0, -64, 14.0), (0, 20, 9.4), 27.5)
        self.B.sc.camera.data.clip_end = 3000

    # --- látky organismů
    def latka(self, jm, barva, vzor=0.35, m=2.0, hr=0.5, prosv=0.15):
        """živá barva s jemnou kresbou; mrtvá = vybělená schránka s hnědým povlakem"""
        m_ = self.bpy.data.materials.new(jm)
        m_.use_nodes = True
        n, l = m_.node_tree.nodes, m_.node_tree.links
        b = next(q for q in n if q.type == 'BSDF_PRINCIPLED')
        tc, no, ra = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeTexNoise'), n.new('ShaderNodeValToRGB')
        l.new(tc.outputs['Object'], no.inputs['Vector'])
        no.inputs['Scale'].default_value, no.inputs['Detail'].default_value, no.inputs['Roughness'].default_value = m, 6, 0.65
        l.new(no.outputs[0], ra.inputs[0])
        e = ra.color_ramp.elements
        e[0].position, e[0].color = 0.36, (*[c * vzor for c in barva], 1)
        e[1].position, e[1].color = 0.62, (*barva, 1)
        l.new(ra.outputs[0], b.inputs['Base Color'])
        bu = n.new('ShaderNodeBump')
        bu.inputs['Strength'].default_value, bu.inputs['Distance'].default_value = 0.5, 0.12
        l.new(no.outputs[0], bu.inputs['Height'])
        l.new(bu.outputs[0], b.inputs['Normal'])
        b.inputs['Roughness'].default_value, b.inputs['Specular IOR Level'].default_value = hr, 0.3
        b.inputs['Subsurface Weight'].default_value, b.inputs['Subsurface Scale'].default_value = prosv, 0.8
        return m_

    def obarvi(self, O, m):
        for o in O:
            o.data.materials.clear()
            o.data.materials.append(m)

    def odstin(self, O, sytost, jas, nadech, hr=0.5, prosv=0.12, barva=0.5):
        """původní kresba modelu (i s vykrojenými rameny lilijic) v nové barvě"""
        for o in O:
            for s in o.material_slots:
                s.material = s.material.copy()
                s.material.name = 'orig'
                K.barvi(s.material, sytost, jas, nadech, hr, prosv)
                for q in s.material.node_tree.nodes:
                    if q.type == 'HUE_SAT':
                        q.inputs['Hue'].default_value = barva

    KOST = (0.30, 0.255, 0.205)

    def postav(self, jmena, x, y, smer, barva, zije=False, m=1.0, sklon=0.0, jm='', zapust=0.02, **q):
        """skupina dílů diorámatu na dno; mrtvá je vybělená a nakloněná"""
        from mathutils import Euler, Matrix, Vector

        O = []
        for j in jmena:
            o = self.D[j].copy()
            o.data = self.D[j].data.copy()
            self.B.sc.collection.objects.link(o)
            o.hide_render = False
            O.append(o)
        P = np.vstack([self.body(o) for o in O])
        a, b = P.min(0), P.max(0)
        mrt = self.mrtve and not zije
        nakl = sklon + (0.0 if not mrt else (0.35 + 0.4 * abs(math.sin(x * 7.1))) * (1 if math.sin(x * 3.3 + y) > 0 else -1) * q.pop('pad', 0.35))
        q.pop('pad', None)
        T = Matrix.Translation(Vector((x, y, float(K.vyska(x, y)) - zapust * (b[2] - a[2]) * M * m))) @ Euler((0, nakl, smer), 'XYZ').to_matrix().to_4x4() @ Matrix.Scale(M * m, 4) @ Matrix.Translation(-Vector(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2])))
        for o in O:
            o.matrix_world = T
        if mrt:
            self.odstin(O, 0.12, q.get('jas_m', 1.0), (0.86, 0.72, 0.58), 0.85, 0.0)
        else:
            self.odstin(O, q.get('sytost', 1.0), q.get('jas', 1.0), barva, q.get('hr', 0.5), q.get('prosv', 0.12), q.get('hue', 0.5))
        self.stoji.append((jm or jmena[0], (x, y, float(K.vyska(x, y)) + 0.5 * (b[2] - a[2]) * M * m), (b[2] - a[2]) * M * m, zije))
        return O

    def koral(self, x, y, smer, hue, polyp, m=1.0, sem=0):
        """trs čtyřčetních korálů; živým vykukují z kalichů chapadla, mrtvým zbyly prázdné kalichy"""
        O = self.postav(['drums_0'], x, y, smer, (1, 1, 1), jm='korál', m=m, pad=0.10, hue=hue, sytost=1.15, jas=1.5, prosv=0.2)
        from scipy.sparse import coo_matrix
        from scipy.sparse.csgraph import connected_components

        o = O[0]
        V = self.body(o)
        E = np.empty(len(o.data.edges) * 2, np.int32)
        o.data.edges.foreach_get('vertices', E)
        E = E.reshape(-1, 2)
        sv = np.unique(np.round(V, 4), axis=0, return_inverse=True)[1].ravel()  # body rozdělené na švech zase spojit
        _, je = connected_components(coo_matrix((np.ones(len(E)), (sv[E[:, 0]], sv[E[:, 1]])), shape=(sv.max() + 1,) * 2), directed=False)
        je = je[sv]
        T = np.array(o.matrix_world)
        W = V @ T[:3, :3].T + T[:3, 3]
        r = np.random.default_rng(40 + sem)
        VV, FF, k0 = [], [], 0
        kal, vicka = [], np.zeros(len(V), bool)
        for j in range(je.max() + 1):
            P = W[je == j]
            if len(P) == 64 and np.ptp(P[:, 2]) < 4:  # víčko kalichu
                vicka |= je == j
                kal.append((P.mean(0) + (0, 0, 0.3 * np.ptp(P[:, 2])), 0.25 * float(np.ptp(P[:, 0]) + np.ptp(P[:, 1]))))
        if self.mrtve:  # po polypech zbyly prázdné kalichy
            import bmesh

            bm = bmesh.new()
            bm.from_mesh(o.data)
            bm.verts.ensure_lookup_table()
            bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.where(vicka)[0]], context='VERTS')
            bm.to_mesh(o.data)
            bm.free()
            return
        for c, R in kal:
            for prst, (n, r0, l, ven) in enumerate(((22, 0.80, 0.95, 0.9), (14, 0.48, 0.75, 0.35), (7, 0.2, 0.5, 0.1))):
                for i in range(n):
                    a = 2 * math.pi * (i + 0.5 * prst + r.uniform(-0.2, 0.2)) / n
                    s, t = 6, np.linspace(0, 1, 9)
                    d, L = np.array([math.cos(a), math.sin(a), 0]), R * l * r.uniform(0.8, 1.15)
                    st = c + d * (R * r0) + np.outer(t * L * ven + 0.18 * L * np.sin(t * 3 + a), d)
                    st = st + np.outer(L * (0.95 * t - (0.35 + 0.5 * ven) * t**2), (0, 0, 1)) - (0, 0, 0.05 * R)
                    pol = 0.075 * R * (1 - 0.72 * t)
                    pol[-1] *= 1.7  # kulička na konci
                    u = np.cross(d, (0, 0, 1))
                    f = np.linspace(0, 2 * math.pi, s, endpoint=False)
                    VV.append((st[:, None] + pol[:, None, None] * (np.cos(f)[None, :, None] * u + np.sin(f)[None, :, None] * (0.6 * d + np.array([0, 0, 0.8])))).reshape(-1, 3))
                    i_, j_ = np.meshgrid(np.arange(len(t) - 1), np.arange(s), indexing='ij')
                    FF.append(np.stack([k0 + i_ * s + j_, k0 + i_ * s + (j_ + 1) % s, k0 + (i_ + 1) * s + (j_ + 1) % s, k0 + (i_ + 1) * s + j_], -1).reshape(-1, 4))
                    k0 += len(VV[-1])
        me = self.bpy.data.meshes.new('polypy')
        me.from_pydata(np.vstack(VV).tolist(), [], np.vstack(FF).tolist())
        for q in me.polygons:
            q.use_smooth = True
        q = self.bpy.data.objects.new('polypy', me)
        self.B.sc.collection.objects.link(q)
        self.obarvi([q], self.latka('mechovka_polyp', polyp, 0.6, 1.5, 0.4, 0.4))

    def lilijice(self, x, y, smer, barva, zije, m=1.0, ktera=0):
        """stonek (lily/lilly) s korunou (Circle.0xx lilly + feather); po smrti zbude ohnutý stonek bez koruny"""
        S = (('lily_0', 'Circle.014_0', 'Circle.015_0'), ('lily.001_0', 'Circle.013_0', 'Circle.016_0'), ('lily.002_0', 'Circle.019_0', 'Circle.020_0'), ('lilly_0', 'Circle.017_0', 'Circle.018_0'))[ktera % 4]
        S = [j for j in S if j in self.D]
        if self.mrtve and not zije:
            S = S[:1]
        return self.postav(S, x, y, smer, barva, zije, m, jm='lilijice', pad=1.6, hr=0.55)

    def mechovka(self, x, y, smer, v, barva, zije, sem):
        """vějíř mechovky: paprsčitá žebra a příčky, mezi nimi okénka"""
        r = np.random.default_rng(sem)
        mrt = self.mrtve and not zije
        nz, nr = 30, 26
        a = np.linspace(-1.05, 1.05, nz)
        rad = lambda k: v * (0.12 + 0.88 * k)
        okr = 1 + 0.10 * np.sin(5 * a + sem) + 0.05 * r.normal(size=nz)
        V, F = [], []

        def trubka(P, r0):
            k0 = sum(len(q) for q in V)
            n, s = len(P), 5
            P = np.asarray(P)
            t = np.gradient(P, axis=0)
            t /= np.linalg.norm(t, axis=1, keepdims=True) + 1e-9
            u = np.cross(t, (0.0, 1.0, 0.12))
            u /= np.linalg.norm(u, axis=1, keepdims=True) + 1e-9
            w = np.cross(t, u)
            f = np.linspace(0, 2 * math.pi, s, endpoint=False)
            V.append((P[:, None] + r0 * (np.cos(f)[None, :, None] * u[:, None] + np.sin(f)[None, :, None] * w[:, None])).reshape(-1, 3))
            i, j = np.meshgrid(np.arange(n - 1), np.arange(s), indexing='ij')
            F.append(np.stack([k0 + i * s + j, k0 + i * s + (j + 1) % s, k0 + (i + 1) * s + (j + 1) % s, k0 + (i + 1) * s + j], -1).reshape(-1, 4))

        bod = lambda A, R: np.stack([R * np.sin(A), 0.10 * v * np.sin(2.2 * A + sem) * (R / v) + 0.16 * R * np.cos(1.7 * A), R * np.cos(A)], -1)
        chybi = r.random((nz, nr)) < (0.30 if mrt else 0.0)
        for i in range(nz):
            k = np.linspace(0, 1, 14)
            if mrt and r.random() < 0.35:
                k = k[: r.integers(5, 11)]
            trubka(bod(np.full(len(k), a[i] * 1.0), rad(k) * okr[i]), 0.012 * v)
        for j in range(3, nr):
            for i in range(nz - 1):
                if not chybi[i, j]:
                    aa = np.linspace(a[i], a[i + 1], 3)
                    trubka(bod(aa, rad(j / nr) * np.interp(aa, a, okr)), 0.008 * v)
        V_, F_ = np.vstack(V), np.vstack(F)
        me = self.bpy.data.meshes.new('mechovka')
        me.from_pydata(V_.tolist(), [], F_.tolist())
        for p in me.polygons:
            p.use_smooth = True
        o = self.bpy.data.objects.new('mechovka', me)
        self.B.sc.collection.objects.link(o)
        o.location = (x, y, float(K.vyska(x, y)) - 0.06 * v)
        o.rotation_euler = (0.12 + (0.9 if mrt and r.random() < 0.5 else 0), r.normal(0, 0.08), smer)
        self.obarvi([o], self.latka('mechovka', self.KOST if mrt else barva, 0.5, 1.2, 0.6, 0.0 if mrt else 0.1))
        self.stoji.append(('mechovka', (x, y, float(K.vyska(x, y)) + 0.5 * v), v, zije))
        return o

    def houbicka(self, x, y, v, r, barva, sem, zije=False):
        mrt = self.mrtve and not zije
        o = self.houba(x, y, v * (0.55 if mrt else 1), r, tuple(c * 0.8 for c in self.KOST) if mrt else barva, sem, 0.5 if mrt else 0.12)
        self.stoji.append(('houba', (x, y, float(K.vyska(x, y)) + v / 2), v, zije))
        return o

    def hlavonozec(self, ktery, x, y, z, smer, barva, zije, sklon=0.0, m=1.0):
        """hlavonožec s rovnou schránkou plave; mrtvý leží na dně jen jako schránka"""
        from mathutils import Euler, Matrix, Vector

        J = (['Cone_0', 'Cone_1'], ['Cone.001_0', 'Cone.001_1'])[ktery]
        O = []
        for j in J:
            o = self.D[j].copy()
            o.data = self.D[j].data.copy()
            self.B.sc.collection.objects.link(o)
            o.hide_render = False
            O.append(o)
        P = self.body(O[0])
        c = (P.min(0) + P.max(0)) / 2
        xy = P[:, :2] - P[:, :2].mean(0)
        w, U = np.linalg.eigh(xy.T @ xy)
        os_ = U[:, 1]
        oko = self.body(O[1])[:, :2].mean(0) - P[:, :2].mean(0)
        if oko @ os_ < 0:
            os_ = -os_
        uh = math.atan2(os_[1], os_[0])
        mrt = self.mrtve and not zije
        if mrt:
            z, sklon = float(K.vyska(x, y)) + 1.4, 0.05
        T = Matrix.Translation(Vector((x, y, z))) @ Euler((0, -sklon, smer - uh), 'ZYX').to_matrix().to_4x4() @ Matrix.Scale(M * m, 4) @ Matrix.Translation(-Vector(c))
        for o in O:
            o.matrix_world = T
        for mt in {s.material for s in O[0].material_slots}:
            mm = mt.copy()
            O[0].material_slots[0].material = mm
            K.barvi(mm, 0.25 if mrt else 1.25, 0.9 if mrt else 1.15, self.KOST if mrt else barva, 0.35)
        self.stoji.append(('hlavonožec', (x, y, z), 9 * m, zije))
        return O

    def ramenonozci(self):
        """trs ramenonožců uprostřed a pár větších po stranách"""
        r = np.random.default_rng(3)
        S = [j for j in self.D if j.startswith('shell')]
        for i in range(26):
            x, y = r.normal(-3, 7), -24 + abs(r.normal(0, 9))
            self.postav([S[i % len(S)]], x, y, r.uniform(0, 6.28), ((1.2, 0.95, 0.8), (1.4, 1.2, 0.9), (1.2, 0.7, 0.6))[i % 3], zije=i == 7, m=r.uniform(0.7, 1.15), jm='ramenonožec', zapust=0.15)
        for i, (x, y, j) in enumerate(((-26, -16, 'Circle_0'), (-31, -12, 'Circle.001_0'), (24, -20, 'Circle.002_0'), (29, -15, 'Circle.003_0'))):
            self.postav([j], x, y, 0.7 * i, (1.5, 1.1, 0.8), m=0.62, jm='poupěnec', zapust=0.12)

    def zivot(self):
        k = 0.72 if self.vysku else 1
        self.koral(31 * k, 14, 0.5, 0.5, (0.86, 0.46, 0.24), 1.0, 0)
        self.koral(-46 * k, 36, 2.4, 0.20, (0.80, 0.62, 0.30), 1.0, 1)
        self.koral(4, 94, 1.1, 0.36, (0.70, 0.40, 0.30), 1.2, 2)
        L = ((-35, 9, 0.3, (1.3, 0.80, 0.42), False, 0.84, 1), (-47, 20, 1.9, (1.25, 0.55, 0.40), False, 0.8, 0), (-22, 36, 3.0, (1.3, 1.0, 0.5), False, 0.86, 2), (49, 32, 4.0, (1.3, 0.62, 0.40), False, 0.95, 1), (58, 20, 5.1, (1.3, 0.95, 0.45), False, 0.8, 3), (15, 50, 2.2, (1.35, 0.85, 0.45), True, 0.95, 2), (-60, 74, 0.8, (1.2, 0.60, 0.40), False, 1.1, 1), (72, 84, 2.9, (1.3, 0.90, 0.45), False, 1.1, 0), (-8, 74, 1.2, (1.25, 0.55, 0.40), False, 1.0, 3))
        for x, y, s, b, z, m, k in L:
            self.lilijice(x * (0.62 if self.vysku else 1), y, s, b, z, m, k)
        for i, (x, y, s, v, b) in enumerate(((-13, 6, 0.3, 11, (0.62, 0.22, 0.34)), (12, 14, -0.5, 13, (0.55, 0.30, 0.62)), (-50, 10, 0.6, 15, (0.60, 0.24, 0.30)), (34, 46, -0.2, 17, (0.66, 0.30, 0.40)), (-34, 62, 0.2, 18, (0.52, 0.28, 0.60)))):
            self.mechovka(x * (0.7 if self.vysku else 1), y, s, v, b, False, i)
        for i, (x, y, v, r, b, z) in enumerate(((-16, -4, 9, 2.0, (0.72, 0.36, 0.10), False), (-19.5, 0, 6, 1.5, (0.72, 0.36, 0.10), False), (18, -4, 7.5, 1.8, (0.60, 0.18, 0.34), True), (21, 0, 11, 2.2, (0.60, 0.18, 0.34), False), (0, 36, 14, 2.8, (0.66, 0.50, 0.14), False), (56, 54, 16, 3.0, (0.66, 0.34, 0.12), False), (-28, 44, 13, 2.6, (0.55, 0.20, 0.40), False))):
            self.houbicka(x * (0.75 if self.vysku else 1), y, v, r, b, i, z)
        self.ramenonozci()
        self.trilobit()
        if not self.mrtve:
            for x, y, s, d in ((6, -30, 2.7, 4.2), (13, -22, -2.4, 3.8), (-12, -28, 0.6, 3.9)):
                self.poloz_trilobita(x * (0.7 if self.vysku else 1), y, s, d)
        else:
            self.poloz_trilobita(6, -30, 2.7, 4.2)
        self.hlavonozec(1, -4 if not self.vysku else -2, 6, 26 if not self.vysku else 31, math.radians(196), (0.95, 0.62, 0.38), False, 0.10, 0.95)
        self.hlavonozec(0, 30 if not self.vysku else 13, 46, 34 if not self.vysku else 42, math.radians(170), (0.80, 0.70, 0.52), True, 0.06, 1.0)

    def latky(self):
        for m in {s.material for o in self.B.sc.objects if o.type == 'MESH' and o.name != 'hladina' for s in o.material_slots if s.material}:
            if not m.name.startswith(('dno', 'houba', 'mechovka', 'fish', 'BLACK', 'orig')):
                K.barvi(m, 0.35, 1.3 if self.mrtve else 4.0, (1.0, 0.56, 0.30), 0.27)  # trilobit
            K.do_vody(m)

    def svetla(self):
        super().svetla()
        for o in self.B.sc.objects:
            if o.type == 'LIGHT':
                o.data.energy, o.data.color = (15.0, (1.0, 0.62, 0.40)) if self.mrtve else (37.0, (0.86, 1.0, 0.90))

    def uloz_mista(self, f):
        """kde v obraze stojí ti, kdo přežili, a kolik druhů tu je"""
        from bpy_extras.object_utils import world_to_camera_view
        from mathutils import Vector

        r = self.B.sc.render
        r.resolution_x, r.resolution_y = (1080, 1920) if self.vysku else (1920, 1080)
        self.bpy.context.view_layer.update()
        o = []
        for jm, p, v, z in self.stoji:
            if z:
                a, b = (world_to_camera_view(self.B.sc, self.B.sc.camera, Vector((p[0], p[1], p[2] + d))) for d in (0, v / 2))
                o.append([jm, round(a.x, 4), round(1 - a.y, 4), round(abs(b.y - a.y) * 2, 4)])
        json.dump(o, open(f, 'w'), ensure_ascii=False)
        print(len(self.stoji), 'organismů, přežili', o)


if __name__ == '__main__':
    a = sys.argv
    vy = 'vysku' in a
    a = [x for x in a if x != 'vysku']
    if len(a) < 3 or a[1] not in ('zive', 'mrtve'):
        sys.exit(__doc__)
    mr = a[1] == 'mrtve'
    if mr:
        VODA, K.MLHA = MRTVA, 125.0
    else:
        K.MLHA = 195.0
    S = Perm(vy, mr)
    S.kamera()
    S.svetla()
    S.dno(0.7)
    S.zivot()
    S.latky()
    if not mr:
        S.uloz_mista(a[2].rsplit('.', 1)[0] + '.json')
    S.kresli(a[2], int(a[3]) if len(a) > 3 else 1920, int(a[4]) if len(a) > 4 else 64)

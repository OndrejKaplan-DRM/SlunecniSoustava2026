"""Konec křídy pro P15 „Třicátého prosince dopadne planetka“ (3.2): spálená zem a na ní skutečné kostry – Tyrannosaurus rex nad
Triceratopsem. Kdo přežil, sedí na nich a před nimi: pták a malý savec. Každá vrstva je průhledný obrázek ze stejné kamery, aplikace je
rozsvěcí na slova průvodkyně.
python3 -I tools/ilustrace/konec_kridy.py zem|kostra|ptak|savec <výstup.png> [šířka] [vzorků] [vysku]
python3 -I tools/ilustrace/konec_kridy.py nebe <složka>        klidné a hořící nebe se stejnými horami → dist/obr/p15_nebe*.webp
Podklady: kostry sken Smithsonian (Thomas Flynn, CC0), skorec vodní sken Virtual Museums of Małopolska (CC0), malý savec podle modelu
Poly Haven street_rat (Sean Buckley, CC0), ohořelý kmen dead_tree_trunk a zem burned_ground_01 (Rob Tuytel, CC0), nebe kiara_1_dawn
a the_sky_is_on_fire (Greg Zaal, CC0). Kamera je u země, z výšky malého savce. Jednotka = 1 m. Pták i savec jsou ilustrace: křídové druhy z tohoto místa v téhle podobě neznáme."""
import math
import os
import sys

import cv2
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'postavy'))
GLB = os.environ.get('GLB', '/tmp/predlohy/glb')
TEX = os.environ.get('TEX', '/tmp/hl/tr')
PH = os.environ.get('PH', '/tmp/ph')
KOSTRA, SKOREC = 'e9fa58a7f25645db99b9519073c88b40', '6b36ba4fba994bb59efeddf09034920c'
KAMERY = {False: (9.3, -7.9), True: (4.6, -9.2)}
_d = None


def vyska(x, y):
    """výška spálené země v m; pod kostrami je rovno, aby ani nelétaly, ani nebyly zasypané"""
    global _d
    if _d is None:
        d = cv2.imread(TEX + '/bg_disp.jpg', 0).astype(np.float32) / 255
        r = np.random.default_rng(66)
        v = cv2.GaussianBlur(np.tile(r.standard_normal((64, 64)).astype(np.float32), (3, 3)), (0, 0), 3.0)[64:128, 64:128]
        _d = (cv2.GaussianBlur(d, (0, 0), 2.0) - d.mean(), v / v.std())
    d, v = _d

    def vz(A, u, w):
        h, s = A.shape
        a, b = np.mod(u, 1) * s, np.mod(w, 1) * h
        i, j = np.floor(a).astype(int), np.floor(b).astype(int)
        p, q = a - i, b - j
        i0, i1, j0, j1 = i % s, (i + 1) % s, j % h, (j + 1) % h
        return (A[j0, i0] * (1 - p) + A[j0, i1] * p) * (1 - q) + (A[j1, i0] * (1 - p) + A[j1, i1] * p) * q

    x, y = np.asarray(x, np.float64), np.asarray(y, np.float64)
    klid = np.clip((np.hypot(x - 0.2, (y - 0.4) * 0.9) - 3.2) / 5, 0, 1)
    for a, b in KAMERY.values():
        klid = klid * np.clip((np.hypot(x - a, y - b) - 2.2) / 3, 0, 1)
    return 0.16 * vz(d, x / 2.6, y / 2.6) + klid * 0.22 * vz(v, x / 46 + 0.31, y / 46 + 0.12) - 0.02


class Scena:
    def __init__(self, vysku):
        import bpy
        import blender_ruce as B

        self.bpy, self.B, self.vysku = bpy, B, vysku
        B.cisto()
        VY = 0.45  # oči kamery nad zemí
        if vysku:
            self.kam, self.cil, f = (*KAMERY[True], VY), (-0.75, -0.2, 1.80), 38
        else:
            self.kam, self.cil, f = (*KAMERY[False], VY), (0.75, 0.75, 1.76), 33.5
        self.f = f
        B.kamera(self.kam, self.cil, f)
        B.sc.camera.data.clip_end = 900
        self.svetla()

    def nacti(self, kod):
        bpy = self.bpy
        pred = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=f'{GLB}/{kod}.glb')
        bpy.context.view_layer.update()
        nove = [o for o in bpy.data.objects if o not in pred]
        d = []
        for o in nove:
            if o.type == 'MESH':
                M = o.matrix_world.copy()
                o.parent = None
                o.data.transform(M)
                o.matrix_world.identity()
                d.append(o)
        for o in nove:
            if o not in d:
                bpy.data.objects.remove(o, do_unlink=True)
        return d

    def misto(self, d, u):
        """bod na zemi ve vzdálenosti d od kamery, v obraze na podílu šířky u; vrací i směr doprava"""
        k, c = np.array(self.kam[:2]), np.array(self.cil[:2])
        s = (c - k) / np.linalg.norm(c - k)
        b = np.array([-(-s[1]), -s[0]])
        sir = 36 * 9 / 16 if self.vysku else 36
        x, y = k + s * d + b * (u - 0.5) * sir / self.f * d
        return float(x), float(y), math.atan2(b[1], b[0])

    def polyhaven(self, jm):
        pred = set(self.bpy.data.objects)
        self.bpy.ops.import_scene.gltf(filepath=f'{PH}/{jm}/{jm}.gltf')
        self.bpy.context.view_layer.update()
        o = next(q for q in self.bpy.data.objects if q not in pred and q.type == 'MESH')
        M = o.matrix_world.copy()
        o.parent = None
        o.data.transform(M)
        o.matrix_world.identity()
        return o

    def bsdf(self, m):
        return next((x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'), None)

    def zem(self):
        """síť houstnoucí ke kameře, spálená půda s popelem"""
        bpy = self.bpy
        from mathutils import Vector

        k, c = Vector(self.kam), Vector(self.cil)
        s = Vector((c.x - k.x, c.y - k.y, 0)).normalized()
        b = Vector((s.y, -s.x, 0))
        nd, ns = 620, 520
        r = 0.7 * (260 / 0.7) ** np.linspace(0, 1, nd)
        u = np.linspace(-1, 1, ns) * 0.95
        R, U = np.meshgrid(r, u, indexing='ij')
        X, Y = k.x + s.x * R + b.x * R * U, k.y + s.y * R + b.y * R * U
        V = np.stack([X, Y, vyska(X, Y)], -1).reshape(-1, 3)
        i = np.arange((nd - 1) * ns).reshape(nd - 1, ns)[:, :-1].ravel()
        F = np.stack([i, i + ns, i + ns + 1, i + 1], 1)
        me = bpy.data.meshes.new('zem')
        me.from_pydata(V.tolist(), [], F.tolist())
        me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
        uv = me.uv_layers.new(name='uv')
        vi = np.empty(len(me.loops), np.int32)
        me.loops.foreach_get('vertex_index', vi)
        uv.data.foreach_set('uv', (V[vi][:, :2] / 2.6).astype(np.float32).ravel())
        o = bpy.data.objects.new('zem', me)
        self.B.sc.collection.objects.link(o)
        m = bpy.data.materials.new('zem')
        m.use_nodes = True
        n, l, e = m.node_tree.nodes, m.node_tree.links, self.bsdf(m)

        def obr(j, barva):
            t = n.new('ShaderNodeTexImage')
            t.image = bpy.data.images.load(f'{TEX}/bg_{j}.jpg', check_existing=True)
            t.image.colorspace_settings.name = 'sRGB' if barva else 'Non-Color'
            return t

        h = n.new('ShaderNodeHueSaturation')
        h.inputs['Saturation'].default_value, h.inputs['Value'].default_value = 0.45, 0.30
        l.new(obr('diff', True).outputs['Color'], h.inputs['Color'])
        l.new(h.outputs['Color'], e.inputs['Base Color'])
        e.inputs['Roughness'].default_value, e.inputs['Specular IOR Level'].default_value = 0.95, 0.08
        nm = n.new('ShaderNodeNormalMap')
        nm.inputs['Strength'].default_value = 0.8
        l.new(obr('nor', False).outputs['Color'], nm.inputs['Color'])
        l.new(nm.outputs['Normal'], e.inputs['Normal'])
        o.data.materials.append(m)
        self.z = o
        return o

    def kostry(self):
        self.k = self.nacti(KOSTRA)
        for o in self.k:
            for m in o.data.materials:
                e = self.bsdf(m)
                if e:
                    e.inputs['Specular IOR Level'].default_value = 0.35
        return self.k

    def kmen(self):
        """ohořelý kmen v popředí; v prasklinách ještě doutná"""
        from mathutils import Matrix

        o = self.polyhaven('dead_tree_trunk')
        x, y, uh = self.misto(1.72, 0.20 if not self.vysku else 0.36)
        o.data.transform(Matrix.Translation((x, y, float(vyska(x, y)) + 0.055)) @ Matrix.Rotation(uh + math.radians(9), 4, 'Z') @ Matrix.Translation((0.35 if not self.vysku else 0.2, 0, 0)))
        bpy = self.bpy
        for m in o.data.materials:
            n, l, e = m.node_tree.nodes, m.node_tree.links, self.bsdf(m)
            v = e.inputs['Base Color'].links[0].from_socket
            h, c, no, ra, mu = (n.new(q) for q in ('ShaderNodeHueSaturation', 'ShaderNodeTexCoord', 'ShaderNodeTexNoise', 'ShaderNodeMapRange', 'ShaderNodeMath'))
            h.inputs['Saturation'].default_value, h.inputs['Value'].default_value = 0.35, 0.20
            l.new(v, h.inputs['Color'])
            l.new(h.outputs['Color'], e.inputs['Base Color'])
            e.inputs['Specular IOR Level'].default_value = 0.25
            # zuhelnatělé dřevo puká do políček; v prasklinách místy ještě doutná
            vo, pr = n.new('ShaderNodeTexVoronoi'), n.new('ShaderNodeMapRange')
            vo.feature = 'DISTANCE_TO_EDGE'
            vo.inputs['Scale'].default_value = 30
            mp, ohyb, sm = n.new('ShaderNodeMapping'), n.new('ShaderNodeTexNoise'), n.new('ShaderNodeMix')
            mp.inputs['Scale'].default_value = (0.42, 1, 1)
            ohyb.inputs['Scale'].default_value, ohyb.inputs['Detail'].default_value = 9, 4
            sm.data_type, sm.inputs[0].default_value = 'VECTOR', 0.075  # praskliny nejsou rovné čáry
            l.new(c.outputs['Object'], mp.inputs['Vector'])
            l.new(c.outputs['Object'], ohyb.inputs['Vector'])
            l.new(mp.outputs['Vector'], sm.inputs[4])
            l.new(ohyb.outputs['Color'], sm.inputs[5])
            l.new(sm.outputs[1], vo.inputs['Vector'])
            pr.inputs['From Min'].default_value, pr.inputs['From Max'].default_value, pr.inputs['To Min'].default_value, pr.inputs['To Max'].default_value = 0.0, 0.035, 1, 0
            l.new(vo.outputs['Distance'], pr.inputs['Value'])
            no.inputs['Scale'].default_value = 7
            l.new(c.outputs['Object'], no.inputs['Vector'])
            ra.inputs['From Min'].default_value, ra.inputs['From Max'].default_value = 0.575, 0.78
            l.new(no.outputs[0], ra.inputs['Value'])
            mu.operation = 'MULTIPLY'
            l.new(pr.outputs['Result'], mu.inputs[0])
            l.new(ra.outputs['Result'], mu.inputs[1])
            si = n.new('ShaderNodeMath')
            si.operation, si.inputs[1].default_value = 'MULTIPLY', 2.0
            l.new(mu.outputs[0], si.inputs[0])
            bu = n.new('ShaderNodeBump')
            bu.inputs['Strength'].default_value, bu.inputs['Distance'].default_value, bu.invert = 0.7, 0.006, True
            l.new(pr.outputs['Result'], bu.inputs['Height'])
            if e.inputs['Normal'].links:
                l.new(e.inputs['Normal'].links[0].from_socket, bu.inputs['Normal'])
            l.new(bu.outputs['Normal'], e.inputs['Normal'])
            e.inputs['Emission Color'].default_value = (1.0, 0.20, 0.03, 1)
            l.new(si.outputs[0], e.inputs['Emission Strength'])
        self.km = o
        return o

    def dolu(self, O, x, y):
        """nejvyšší místo předmětů O pod bodem x, y"""
        from mathutils import Vector
        from mathutils.bvhtree import BVHTree

        z = []
        for o in O:
            v = np.empty(len(o.data.vertices) * 3, np.float32)
            o.data.vertices.foreach_get('co', v)
            t = BVHTree.FromPolygons([tuple(q) for q in v.reshape(-1, 3).tolist()], [tuple(q.vertices) for q in o.data.polygons])
            for dx in (-0.02, 0, 0.02):
                for dy in (-0.02, 0, 0.02):
                    h = t.ray_cast(Vector((x + dx, y + dy, 9)), Vector((0, 0, -1)))[0]
                    if h:
                        z.append(h.z)
        return sorted(z)[len(z) // 2] if z else 0.0

    def ptak(self):
        """skorec (sken vycpaného ptáka) na ocasních obratlech T. rexe; zvětšený na 50 cm, velikost ptáků z téhož souvrství"""
        from bpy_extras.object_utils import world_to_camera_view
        from mathutils import Matrix, Vector

        sc = self.B.sc
        self.bpy.context.view_layer.update()
        cil = 0.715 if not self.vysku else 0.62
        nej = None
        for o in self.k:
            for v in list(o.data.vertices)[::9]:
                q = world_to_camera_view(sc, sc.camera, v.co)
                if abs(q.x - cil) < 0.006 and (nej is None or q.y > nej[0]):
                    nej = (q.y, v.co.copy())
        p = nej[1]
        O = self.nacti(SKOREC)
        P = np.array([tuple(v.co) for o in O for v in o.data.vertices])
        a, b = P.min(0), P.max(0)
        m = 0.52 / (b[1] - a[1])
        _, _, uh = self.misto(3, 0.5)
        # zobák skenu míří k −Y; v obraze hledí doprava, po niti k dnešku
        M = Matrix.Translation((p.x, p.y, p.z - 0.015)) @ Matrix.Rotation(uh + math.radians(90 - 16), 4, 'Z') @ Matrix.Scale(m, 4) @ Matrix.Translation((-(a[0] + b[0]) / 2, -(a[1] * 0.55 + b[1] * 0.45), -a[2]))
        for o in O:
            o.data.transform(M)
        self.p = O
        return O

    def savec(self):
        from mathutils import Matrix

        o = self.polyhaven('street_rat')
        v = np.array([tuple(q.co) for q in o.data.vertices])
        # tenký dlouhý ocas by z něj dělal krysu: kratší a silnější, jako u vačice
        t = np.clip((v[:, 1] - 0.036) / (v[:, 1].max() - 0.036), 0, 1)
        stred = np.array([v[t > 0.02][:, 0].mean(), 0])
        k = 1 + 0.9 * np.clip(t / 0.15, 0, 1) * (1 - 0.6 * t)
        zs = np.interp(t, (0, 0.3, 1), (0.016, 0.0125, 0.0135))
        v[:, 0] = np.where(t > 0, stred[0] + (v[:, 0] - stred[0]) * k, v[:, 0])
        v[:, 2] = np.where(t > 0, zs + (v[:, 2] - zs) * k, v[:, 2])
        v[:, 1] -= t * 0.42 * (v[:, 1].max() - 0.036)
        o.data.vertices.foreach_set('co', v.astype(np.float32).ravel())
        v0 = v.copy()
        x, y, uh = self.misto(1.72, 0.235 if not self.vysku else 0.36)
        z = self.dolu([self.km], x, y)
        M = Matrix.Translation((x, y, z - 0.004)) @ Matrix.Rotation(uh + math.radians(90 - 24), 4, 'Z') @ Matrix.Scale(0.20 / 0.077, 4)
        srst = self.srst(o, M)
        o.data.transform(M)
        for m in o.data.materials:
            e = self.bsdf(m)
            for l in list(e.inputs['Roughness'].links) + list(e.inputs['Metallic'].links):
                m.node_tree.links.remove(l)
            e.inputs['Roughness'].default_value, e.inputs['Metallic'].default_value = 0.62, 0
            e.inputs['Specular IOR Level'].default_value = 0.18
            e.inputs['Sheen Weight'].default_value, e.inputs['Sheen Roughness'].default_value = 0.08, 0.5
            e.inputs['Sheen Tint'].default_value = (1.0, 0.86, 0.70, 1)
        # oči jsou v modelu samostatné kulové plochy; bez lesku by zvíře nebylo živé
        m = self.bpy.data.materials.new('oko')
        m.use_nodes = True
        e = self.bsdf(m)
        e.inputs['Base Color'].default_value, e.inputs['Roughness'].default_value = (0.006, 0.004, 0.004, 1), 0.06
        o.data.materials.append(m)
        w = v0[np.array([q.vertices[0] for q in o.data.polygons])]
        oko = np.min([np.linalg.norm(w - np.array([sx * 0.0043, -0.0296, 0.0178]), axis=1) for sx in (-1, 1)], 0) < 0.0019
        ix = np.zeros(len(oko), np.int32)
        ix[oko] = len(o.data.materials) - 1
        o.data.polygons.foreach_set('material_index', ix)
        self.s = [o, srst]
        return [o, srst]

    def srst(self, o, M, N=52000):
        """krátká srst z vlasových křivek: na hřbetě delší, na čenichu, uších a tlapkách skoro žádná"""
        bpy = self.bpy
        v = np.array([tuple(q.co) for q in o.data.vertices])
        no = np.array([tuple(q.normal) for q in o.data.vertices])
        o.data.calc_loop_triangles()
        T = np.array([tuple(t.vertices) for t in o.data.loop_triangles])
        a, b, c = v[T[:, 0]], v[T[:, 1]], v[T[:, 2]]
        pl = np.linalg.norm(np.cross(b - a, c - a), axis=1)
        r = np.random.default_rng(3)
        i = r.choice(len(T), N, p=pl / pl.sum())
        u, w = r.random((2, N))
        zp = u + w > 1
        u, w = np.where(zp, 1 - u, u), np.where(zp, 1 - w, w)
        k = np.stack([1 - u - w, u, w], 1)
        P = (v[T[i]] * k[..., None]).sum(1)
        n = (no[T[i]] * k[..., None]).sum(1)
        n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
        y, z = P[:, 1], P[:, 2]
        d = np.interp(y, (-0.041, -0.036, -0.026, -0.014, 0.0, 0.025, 0.036, 0.046, 0.07), (0.0, 0.0007, 0.0014, 0.0022, 0.0042, 0.0052, 0.0046, 0.0024, 0.0012))
        d *= np.clip((z - 0.0035) / 0.009, 0.10, 1)
        usi = (y < -0.012) & (y > -0.026) & (z > 0.0245)
        oko = np.min([np.linalg.norm(P - np.array([sx * 0.0043, -0.0296, 0.0178]), axis=1) for sx in (-1, 1)], 0)
        d = np.where(usi, 0.0005, d) * r.uniform(0.7, 1.25, N) * np.clip((oko - 0.0022) / 0.0025, 0, 1)
        # chlupy leží směrem k ocasu a dolů po bocích
        s = np.stack([n[:, 0] * 0.15, np.full(N, 1.0), -0.35 * np.abs(n[:, 0]) - 0.05], 1) + r.normal(0, 0.16, (N, 3))
        s -= n * (s * n).sum(1, keepdims=True)
        s /= np.linalg.norm(s, axis=1, keepdims=True) + 1e-9
        B = [P + d[:, None] * (n * q1 + s * q2) for q1, q2 in ((-0.02, 0), (0.24, 0.26), (0.36, 0.62), (0.38, 1.0))]
        Q = np.stack(B, 1).reshape(-1, 3)
        m = np.array(M)
        Q = Q @ m[:3, :3].T + m[:3, 3]
        h = bpy.data.hair_curves.new('srst')
        h.add_curves([4] * N)
        h.attributes['position'].data.foreach_set('vector', Q.astype(np.float32).ravel())
        rad = h.attributes.get('radius') or h.attributes.new('radius', 'FLOAT', 'POINT')
        me = float(np.linalg.norm(m[:3, 0]))
        rad.data.foreach_set('value', (np.tile([1, 0.85, 0.55, 0.12], N) * 0.000075 * me).astype(np.float32))
        q = bpy.data.objects.new('srst', h)
        self.B.sc.collection.objects.link(q)
        mt = bpy.data.materials.new('srst')
        mt.use_nodes = True
        nn, l = mt.node_tree.nodes, mt.node_tree.links
        hb, hi, ra = nn.new('ShaderNodeBsdfHairPrincipled'), nn.new('ShaderNodeHairInfo'), nn.new('ShaderNodeMapRange')
        hb.parametrization = 'MELANIN'
        hb.inputs['Melanin Redness'].default_value = 0.55
        hb.inputs['Roughness'].default_value, hb.inputs['Radial Roughness'].default_value = 0.42, 0.55
        ra.inputs['To Min'].default_value, ra.inputs['To Max'].default_value = 0.50, 0.95
        l.new(hi.outputs['Random'], ra.inputs['Value'])
        l.new(ra.outputs['Result'], hb.inputs['Melanin'])
        out = next(x for x in nn if x.type == 'OUTPUT_MATERIAL')
        l.new(hb.outputs[0], out.inputs['Surface'])
        h.materials.append(mt)
        return q

    def svetla(self):
        s0 = self.B.svetlo
        self.L = []
        s = lambda *q: self.L.append(s0(*q))
        if self.vysku:
            s('AREA', (-7.5, 5.0, 8.5), (-0.5, -0.4, 1.6), 1500, (0.50, 0.70, 1.0), 5.0)
            s('AREA', (6.5, 1.5, 0.9), (-0.4, -0.6, 1.4), 300, (1.0, 0.42, 0.16), 1.6)
        else:
            s('AREA', (-6.5, 8.0, 8.5), (0.4, 0.8, 1.6), 1900, (0.50, 0.70, 1.0), 5.0)
            s('AREA', (10.5, 2.5, 1.0), (0.4, 0.4, 1.4), 420, (1.0, 0.42, 0.16), 1.8)
        s('AREA', (3.0, -13, 6.0), (0.2, 0.2, 1.4), 900, (0.62, 0.74, 1.0), 6.0)
        # savec: teplý svit žhavého dřeva zpředu a studený obrys zezadu
        a, b, _ = self.misto(1.72, 0.25 if not self.vysku else 0.38)
        x, y, _ = self.misto(1.15, 0.52 if not self.vysku else 0.80)
        s('AREA', (x, y, 0.62), (a, b, 0.38), 1.9, (1.0, 0.66, 0.40), 0.22)
        x, y, _ = self.misto(2.5, 0.10 if not self.vysku else 0.05)
        s('AREA', (x, y, 1.15), (a, b, 0.40), 9.0, (0.52, 0.72, 1.0), 0.5)

    def odstin_zem(self):
        """studené světlo patří kostem a zvířatům; na zem dopadne jen zlomek, jinak popel vypadá jako sníh"""
        bpy = self.bpy
        K = bpy.data.collections.new('bez_zeme')
        for o in self.B.sc.objects:
            if o.type in ('MESH', 'CURVES') and o is not self.z:
                K.objects.link(o)
        Z = bpy.data.collections.new('jen_zem')
        Z.objects.link(self.z)
        for o, podil in ((self.L[0], 0.10), (self.L[2], 0.35), (self.L[1], 0.5)):
            d = o.copy()
            d.data = o.data.copy()
            d.data.energy *= podil
            self.B.sc.collection.objects.link(d)
            o.light_linking.receiver_collection = K
            d.light_linking.receiver_collection = Z
        if hasattr(self, 's'):
            S = bpy.data.collections.new('jen_savec')
            for o in [*self.s, self.km]:
                S.objects.link(o)
            for o in self.L[3:]:
                o.light_linking.receiver_collection = S

    def kresli(self, out, W, vz, jen, vyrez=None):
        H = round(W * 16 / 9) if self.vysku else round(W * 9 / 16)
        r = self.B.sc.render
        r.use_border = r.use_crop_to_border = bool(vyrez)
        if vyrez:
            r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = vyrez[0], vyrez[2], 1 - vyrez[3], 1 - vyrez[1]
        for o in self.B.sc.objects:
            if o.type in ('MESH', 'CURVES') and o not in jen:
                o.is_holdout = True
        self.B.rendruj(out, W, H, vz, (0.10, 0.16, 0.30), 0.10, expozice=0.35, look='AgX - Medium High Contrast')


def nebe(ven):
    raise SystemExit('zatím ručně')


if __name__ == '__main__':
    a = sys.argv
    vy = 'vysku' in a
    a = [x for x in a if x != 'vysku']
    if len(a) < 3 or a[1] not in ('zem', 'kostra', 'ptak', 'savec', 'nebe', 'vse'):
        sys.exit(__doc__)
    if a[1] == 'nebe':
        nebe(a[2])
        sys.exit()
    S = Scena(vy)
    S.zem()
    jen = [S.z]
    jen.append(S.kmen())
    if a[1] != 'zem':
        jen += S.kostry()
    if a[1] in ('ptak', 'vse'):
        jen = S.ptak() if a[1] == 'ptak' else jen + S.ptak()
    if a[1] in ('savec', 'vse'):
        jen = S.savec() if a[1] == 'savec' else jen + S.savec()
    S.odstin_zem()
    vyr = [float(q) for q in os.environ['VYREZ'].split(',')] if os.environ.get('VYREZ') else None  # jen část obrazu na zkoušku
    S.kresli(a[2], int(a[3]) if len(a) > 3 else 1920, int(a[4]) if len(a) > 4 else 64, jen, vyr)

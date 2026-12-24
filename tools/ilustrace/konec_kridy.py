"""Konec křídy pro P15 „Třicátého prosince dopadne planetka“ (3.2): spálená zem a na ní skutečné kostry – Tyrannosaurus rex nad
Triceratopsem. Kdo přežil, sedí na nich a před nimi: pták a malý savec. Každá vrstva je průhledný obrázek ze stejné kamery, aplikace je
rozsvěcí na slova průvodkyně.
python3 -I tools/ilustrace/konec_kridy.py zem|kostra|ptak|kmen|zar|vse <výstup.png> [šířka] [vzorků] [vysku]
python3 -I tools/ilustrace/konec_kridy.py savec <složka> [šířka] [vzorků] [vysku]        16 poloh hlavy (zvedá ji po stupni) a místo v obraze
python3 -I tools/ilustrace/konec_kridy.py nebe <složka> [vysku]        klidné a hořící nebe se stejnými horami, stejná kamera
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
        # poměr stran hned: world_to_camera_view (výřezy vrstev) ho čte z nastavení scény, ne až při vykreslení
        B.sc.render.resolution_x, B.sc.render.resolution_y = (1080, 1920) if vysku else (1920, 1080)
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
                    t = e.inputs['Base Color'].links[0].from_node if e.inputs['Base Color'].links else None
                    if t and t.type == 'TEX_IMAGE' and not t.image.get('hotovo'):
                        self.doplnky(t.image)
        return self.k

    @staticmethod
    def doplnky(im):
        """kusy, které na skutečné kostře chyběly, doplnili preparátoři bílou hmotou; v noci by svítily, dostanou barvu kosti"""
        w, h = im.size
        p = np.empty(w * h * 4, np.float32)
        im.pixels.foreach_get(p)
        p = p.reshape(h, w, 4)
        L, S = p[..., :3].max(2), 1 - p[..., :3].min(2) / (p[..., :3].max(2) + 1e-6)
        m = ((L > 0.42) & (S < 0.34)).astype(np.float32)
        m = np.clip((cv2.GaussianBlur(m, (0, 0), 3.0) - 0.35) / 0.3, 0, 1)  # tenké bílé žilky v kosti zůstanou
        m = np.clip(cv2.dilate(m, np.ones((5, 5), np.uint8)), 0, 1)[..., None]
        p[..., :3] = p[..., :3] * (1 - m) + L[..., None] * np.array([0.40, 0.24, 0.13], np.float32) * m
        im.pixels.foreach_set(p.ravel())
        im.update()
        im['hotovo'] = 1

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

    @staticmethod
    def hlava(P, uhel):
        """zvedne hlavu o uhel stupňů kolem krku; tělo zůstává, přechod je plynulý"""
        y0, z0 = -0.0105, 0.0175
        w = np.clip((-P[:, 1] - 0.0075) / 0.014, 0, 1)
        w = w * w * (3 - 2 * w) * np.clip((P[:, 2] - 0.004) / 0.006, 0, 1)
        a = -math.radians(uhel) * w
        y, z = P[:, 1] - y0, P[:, 2] - z0
        Q = P.copy()
        Q[:, 1], Q[:, 2] = y0 + y * np.cos(a) - z * np.sin(a), z0 + y * np.sin(a) + z * np.cos(a)
        return Q

    def savec(self, uhel=0, kde=None, otoc=-24, delka=0.20):
        """kde = (x, y, směr obrazu doprava), otoc = natočení od profilu doprava ve stupních"""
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
        x, y, uh = kde or self.misto(1.72, 0.235 if not self.vysku else 0.36)
        z = self.dolu([self.km], x, y)
        M = Matrix.Translation((x, y, z - 0.004)) @ Matrix.Rotation(uh + math.radians(90 + otoc), 4, 'Z') @ Matrix.Scale(delka / 0.077, 4)
        srst = self.srst(o, M, uhel)
        o.data.vertices.foreach_set('co', self.hlava(v, uhel).astype(np.float32).ravel())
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

    def srst(self, o, M, uhel=0, N=52000):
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
        Q = self.hlava(np.stack(B, 1).reshape(-1, 3), uhel)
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

    def kresli(self, out, W, vz, jen, maska=(), vyrez=None):
        H = round(W * 16 / 9) if self.vysku else round(W * 9 / 16)
        r = self.B.sc.render
        r.use_border = r.use_crop_to_border = bool(vyrez)
        if vyrez:
            r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = vyrez[0], vyrez[2], 1 - vyrez[3], 1 - vyrez[1]
        for o in self.B.sc.objects:
            if o.type in ('MESH', 'CURVES') and o not in jen:
                if o in maska:
                    o.is_holdout = True
                else:
                    o.visible_camera = False
        self.B.rendruj(out, W, H, vz, (0.10, 0.16, 0.30), 0.10, expozice=0.35, look='AgX - Medium High Contrast')


    def ramec(self, O, okraj=0.012):
        """výřez obrazu, do kterého se předměty vejdou: u0, v0, u1, v1"""
        from bpy_extras.object_utils import world_to_camera_view
        from mathutils import Vector

        self.bpy.context.view_layer.update()
        q = []
        for o in O:
            if o.type == 'MESH':
                q += [world_to_camera_view(self.B.sc, self.B.sc.camera, v.co) for v in list(o.data.vertices)[::3]]
        u, v = np.array([p.x for p in q]), 1 - np.array([p.y for p in q])
        return [float(max(0, u.min() - okraj)), float(max(0, v.min() - okraj * 1.6)), float(min(1, u.max() + okraj)), float(min(1, v.max() + okraj * 1.6))]


def nebe(ven, vysku):
    """panoramata promítnutá stejnou kamerou; hory z klidného nebe zůstanou i před hořícím"""
    os.makedirs(ven, exist_ok=True)
    W, H = (1080, 1920) if vysku else (1920, 1080)
    f = (38 / 36 * H) if vysku else (33.5 / 36 * W)
    kam, cil = ((*KAMERY[True], 0.45), (-0.75, -0.2, 1.80)) if vysku else ((*KAMERY[False], 0.45), (0.75, 0.75, 1.76))
    skl = math.atan2(cil[2] - kam[2], math.hypot(cil[0] - kam[0], cil[1] - kam[1]))
    x, y = np.meshgrid((np.arange(W) + 0.5 - W / 2) / f, -(np.arange(H) + 0.5 - H / 2) / f)
    # osa kamery zvednutá o skl
    vp, nah = math.cos(skl) - y * math.sin(skl), math.sin(skl) + y * math.cos(skl)
    az, el = np.arctan2(x, vp), np.arctan2(nah, np.hypot(x, vp))

    def pano(jm, stred):
        a = cv2.imread(f'{TEX}/{jm}.jpg', 1)
        h, w = a.shape[:2]
        u = np.mod(stred + az / (2 * math.pi), 1) * w
        v = (0.5 - el / math.pi) * h
        a = np.concatenate([a, a[:, :8]], 1)
        return cv2.remap(a, u.astype(np.float32), v.astype(np.float32), cv2.INTER_CUBIC).astype(np.float32) / 255

    klid, ohen = pano('kiara_1_dawn', 0.605), pano('the_sky_is_on_fire', 0.645)
    # hřeben hor: v každém sloupci první místo odshora, kde obraz prudce ztmavne a tmavý zůstane
    L = cv2.GaussianBlur(klid.max(2), (0, 0), 1.2)
    obz = int(np.interp(0, -el[:, W // 2], np.arange(H)))
    tma = L < 0.56
    hreben = np.array([next((r for r in range(int(H * 0.2), obz) if tma[r : r + 26, c].all()), obz) for c in range(W)], np.float32)
    hreben = cv2.GaussianBlur(cv2.medianBlur(hreben[None], 5), (0, 0), 1.0)[0]
    zem = np.clip(np.arange(H)[:, None] - hreben[None] + 0.5, 0, 1).astype(np.float32)[..., None]
    pod = np.clip((np.arange(H)[:, None] - hreben[None]) / (H * 0.12), 0, 1).astype(np.float32)[..., None]
    klid = np.clip(klid * 0.86, 0, 1) ** 1.12
    klid = klid * (1 - zem) + klid * zem * (0.85 - 0.45 * pod)
    # hořící nebe: jas skutečné fotky, barvy žáru; hory před ním jsou tmavé s teplým oparem na hřebeni
    g = cv2.GaussianBlur(ohen @ np.array([0.15, 0.45, 0.40], np.float32), (0, 0), 0.8)
    lo, hi = np.percentile(g[: obz - 4], (2, 98.5))
    g = np.clip((g - lo) / (hi - lo), 0, 1) ** 1.25
    b = np.array([[6, 4, 14], [12, 16, 84], [22, 66, 206], [52, 142, 250], [104, 200, 255]], np.float32) / 255
    g = np.clip(g + 0.16 * np.clip(1 - np.abs(np.arange(H)[:, None] - obz) / (H * 0.30), 0, 1) ** 2, 0, 1)
    ohen = np.stack([np.interp(g, (0, 0.30, 0.58, 0.82, 1), b[:, k]) for k in range(3)], -1).astype(np.float32)
    hory = np.array([10, 14, 40], np.float32) / 255 * (1.5 - 1.2 * pod)
    ohen = ohen * (1 - zem) + hory * zem
    for jm, a in (('klid', klid), ('ohen', ohen)):
        cv2.imwrite(f'{ven}/{jm}.png', (np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
    print('obzor v', float(np.interp(0, -el[:, W // 2], (np.arange(H) + 0.5) / H)))


if __name__ == '__main__':
    a = sys.argv
    vy = 'vysku' in a
    a = [x for x in a if x != 'vysku']
    if len(a) < 3 or a[1] not in ('zem', 'kostra', 'ptak', 'savec', 'kmen', 'zar', 'nebe', 'vse'):
        sys.exit(__doc__)
    if a[1] == 'nebe':
        nebe(a[2], vy)
        sys.exit()
    W, vz = int(a[3]) if len(a) > 3 else 1920, int(a[4]) if len(a) > 4 else 64
    vyr = [float(q) for q in os.environ['VYREZ'].split(',')] if os.environ.get('VYREZ') else None  # jen část obrazu na zkoušku
    import json

    if a[1] == 'savec':
        os.makedirs(a[2], exist_ok=True)
        N = int(os.environ.get('N', 16))
        for i in range(N):
            S = Scena(vy)
            S.zem()
            S.kmen()
            O = S.savec(i * 15 / max(1, N - 1))
            if not i:
                vyr = S.ramec(O)
                vyr[1] -= 0.03  # zvednutá hlava
                json.dump({'vyrez': vyr, 'n': N}, open(f'{a[2]}/misto.json', 'w'))
            S.odstin_zem()
            S.kresli(f'{a[2]}/n{i:02d}.png', W, vz, O, [S.km], vyr)  # ocas visí za kmenem
        sys.exit()
    S = Scena(vy)
    S.zem()
    S.kmen()
    S.k = [] if a[1] in ('zem', 'kmen', 'zar') else S.kostry()
    jen, maska = dict(zem=([S.z], ()), kostra=([S.z, *S.k], ()), kmen=([S.km], ()), zar=([S.km], ()), ptak=([], S.k), vse=([S.z, S.km, *S.k], ()))[a[1]]
    if a[1] in ('ptak', 'vse'):
        jen = jen + S.ptak()
    if a[1] == 'vse':
        jen = jen + S.savec()
    if a[1] in ('ptak', 'kmen', 'zar') and not vyr:  # uložit jen výřez a jeho místo v obraze
        vyr = S.ramec(jen)
        json.dump({'vyrez': vyr}, open(a[2].rsplit('.', 1)[0] + '.json', 'w'))
    S.odstin_zem()
    if a[1] == 'zar':  # jen žhnoucí praskliny, aplikace je nechá dýchat
        for o in [q for q in S.B.sc.objects if q.type == 'LIGHT']:
            S.bpy.data.objects.remove(o, do_unlink=True)
    S.kresli(a[2], W, vz, jen, maska, vyr)

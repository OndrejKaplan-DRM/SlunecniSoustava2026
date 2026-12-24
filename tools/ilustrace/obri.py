"""„Mezi Vánoci a Silvestrem“ pro P15 (3.2): jurský les v ranní mlze, v něm brachiosauři, a vepředu na kmeni malý savec, tvůj předek.
python3 -I tools/ilustrace/obri.py les <výstup.png> [šířka] [vzorků] [vysku]        pozadí: mlha, stromy, obři (neprůhledné)
python3 -I tools/ilustrace/obri.py savec <složka> [šířka] [vzorků] [snímků]         popředí: kmen a savec, který zvedá hlavu (průhledné)
python3 -I tools/ilustrace/obri.py zabal <složka>        → dist/obr/p15_kmen_les.webp (kmen s vyříznutým obdélníkem) a p15_savec_les.webp (snímky do něj)
Podklady: „Brachiosaurus V1“ (Richard Reimer, Sketchfab, CC BY 4.0), savec podle modelu street_rat (Sean Buckley, Poly Haven, CC0), kmen
dead_tree_trunk_02 (Jenelle van Heerden, Rico Cilliers), kapradí fern_02, půda forest_ground_04 a mech moss_wood (Rob Tuytel), kůra
japanese_cedar_bark (Charlotte Baglioni), vše Poly Haven, CC0. Stromové kapradiny skript. Mlhu dělá vzdálenost, ne prostor (rychlejší).
Jednotka = 1 m. Barvu zvířat nikdo nezná; Brachiosaurus žil asi před 154 až 150 miliony let v Severní Americe."""
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'postavy'))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import konec_kridy as KK  # noqa: E402

TEX = os.environ.get('OTEX', '/tmp/hl/ob/tex')
BRACHIO = '3e6df1cb11f243cc926ee049de5feb2c'
S = np.array([-0.30, 1.0, 0.27])
S /= np.linalg.norm(S)  # kde je slunce
RAMPA = ((0.0, (0.016, 0.040, 0.030)), (0.35, (0.034, 0.078, 0.054)), (0.60, (0.082, 0.150, 0.090)), (0.78, (0.20, 0.27, 0.135)), (0.90, (0.44, 0.46, 0.21)), (0.97, (0.95, 0.80, 0.38)), (1.0, (1.7, 1.30, 0.66)))
DOSAH = 21.0


def hl(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def vyska(x, y):
    x, y = np.asarray(x, float), np.asarray(y, float)
    return 0.10 * np.sin(x * 0.9 + 1.3) * np.cos(y * 0.7) + 0.16 * np.sin(x * 0.31 + y * 0.23) + 0.012 * np.clip(np.abs(x) - 3, 0, 20) ** 1.5 * 0.6


class Les(KK.Scena):
    def __init__(self, vysku=False, siroko=False):
        import bpy
        import blender_ruce as B

        self.bpy, self.B, self.vysku = bpy, B, vysku
        B.cisto()
        self.kam, self.cil, self.f = (0, 0, 0.46), ((0, 10, 2.05) if not vysku else (0, 10, 2.6)), 30 if not vysku else 27
        if siroko:  # pozadí na šířku: hlava obra musí zůstat pod pruhem kina
            self.cil, self.f = (0, 10, 2.55), 25
        B.kamera(self.kam, self.cil, self.f)
        B.sc.camera.data.clip_start, B.sc.camera.data.clip_end = 0.02, 900
        B.sc.render.resolution_x, B.sc.render.resolution_y = (1080, 1920) if vysku else (1920, 1080)
        self.r = np.random.default_rng(12)

    # ---- mlha: barva podle úhlu od slunce
    def barva_mlhy(self, n, l, smer):
        d, mr, c = n.new('ShaderNodeVectorMath'), n.new('ShaderNodeMapRange'), n.new('ShaderNodeValToRGB')
        d.operation = 'DOT_PRODUCT'
        l.new(smer, d.inputs[0])
        d.inputs[1].default_value = tuple(S)
        mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = 0.70, 1.0
        l.new(d.outputs['Value'], mr.inputs['Value'])
        e = c.color_ramp.elements
        e[0].position, e[0].color = 0.0, (*RAMPA[0][1], 1)
        e[1].position, e[1].color = 1.0, (*RAMPA[-1][1], 1)
        for p, b in RAMPA[1:-1]:
            e.new(p).color = (*b, 1)
        c.color_ramp.interpolation = 'B_SPLINE'
        l.new(mr.outputs[0], c.inputs['Fac'])
        return c.outputs['Color']

    def do_mlhy(self, m, k=1.0):
        n, l = m.node_tree.nodes, m.node_tree.links
        if n.get('mlha'):
            return
        out = next(x for x in n if x.type == 'OUTPUT_MATERIAL')
        pov = out.inputs['Surface'].links[0].from_socket
        kam, q, x, ge, neg = (n.new(t) for t in ('ShaderNodeCameraData', 'ShaderNodeMath', 'ShaderNodeMath', 'ShaderNodeNewGeometry', 'ShaderNodeVectorMath'))
        q.operation, q.inputs[1].default_value = 'DIVIDE', -DOSAH * k
        l.new(kam.outputs['View Distance'], q.inputs[0])
        x.operation = 'EXPONENT'
        l.new(q.outputs[0], x.inputs[0])
        neg.operation = 'SCALE'
        neg.inputs['Scale'].default_value = -1
        l.new(ge.outputs['Incoming'], neg.inputs[0])
        em, mi, lp, mu, inv = (n.new(t) for t in ('ShaderNodeEmission', 'ShaderNodeMixShader', 'ShaderNodeLightPath', 'ShaderNodeMath', 'ShaderNodeMath'))
        em.name = 'mlha'
        l.new(self.barva_mlhy(n, l, neg.outputs[0]), em.inputs['Color'])
        inv.operation, inv.inputs[0].default_value = 'SUBTRACT', 1.0
        l.new(x.outputs[0], inv.inputs[1])
        mu.operation = 'MULTIPLY'
        l.new(inv.outputs[0], mu.inputs[0])
        l.new(lp.outputs['Is Camera Ray'], mu.inputs[1])
        l.new(mu.outputs[0], mi.inputs['Fac'])
        l.new(pov, mi.inputs[1])
        l.new(em.outputs[0], mi.inputs[2])
        l.new(mi.outputs[0], out.inputs['Surface'])

    def svet(self):
        w = self.bpy.data.worlds.new('mlha')
        self.B.sc.world = w
        w.use_nodes = True
        n, l = w.node_tree.nodes, w.node_tree.links
        ge, bg, bg2, mi, lp = (n.new(t) for t in ('ShaderNodeNewGeometry', 'ShaderNodeBackground', 'ShaderNodeBackground', 'ShaderNodeMixShader', 'ShaderNodeLightPath'))
        neg = n.new('ShaderNodeVectorMath')
        neg.operation, neg.inputs['Scale'].default_value = 'SCALE', -1
        l.new(ge.outputs['Incoming'], neg.inputs[0])
        l.new(self.barva_mlhy(n, l, neg.outputs[0]), bg.inputs['Color'])
        bg2.inputs[0].default_value, bg2.inputs[1].default_value = (0.42, 0.66, 0.56, 1), 0.30
        l.new(lp.outputs['Is Camera Ray'], mi.inputs['Fac'])
        l.new(bg2.outputs[0], mi.inputs[1])
        l.new(bg.outputs[0], mi.inputs[2])
        l.new(mi.outputs[0], n['World Output'].inputs['Surface'])

    # ---- předměty
    def latka(self, jm, tex=None, sytost=1.0, jas=1.0, nadech=None, drs=0.9, barva=(0.1, 0.1, 0.1), sila=1.0, prosv=0.0):
        bpy = self.bpy
        m = bpy.data.materials.new(jm)
        m.use_nodes = True
        n, l = m.node_tree.nodes, m.node_tree.links
        b = n['Principled BSDF']
        b.inputs['Roughness'].default_value, b.inputs['Specular IOR Level'].default_value = drs, 0.25
        if tex:
            t, h = n.new('ShaderNodeTexImage'), n.new('ShaderNodeHueSaturation')
            t.image = bpy.data.images.load(f'{TEX}/{tex}_diff.jpg', check_existing=True)
            h.inputs['Saturation'].default_value, h.inputs['Value'].default_value = sytost, jas
            l.new(t.outputs[0], h.inputs['Color'])
            v = h.outputs[0]
            if nadech:
                q = n.new('ShaderNodeMix')
                q.data_type, q.blend_type = 'RGBA', 'MULTIPLY'
                q.inputs['Factor'].default_value = 1.0
                q.inputs[7].default_value = (*nadech, 1)
                l.new(v, q.inputs[6])
                v = q.outputs[2]
            l.new(v, b.inputs['Base Color'])
            if os.path.exists(f'{TEX}/{tex}_nor.jpg'):
                t2, nm = n.new('ShaderNodeTexImage'), n.new('ShaderNodeNormalMap')
                t2.image = bpy.data.images.load(f'{TEX}/{tex}_nor.jpg', check_existing=True)
                t2.image.colorspace_settings.name = 'Non-Color'
                nm.inputs['Strength'].default_value = sila
                l.new(t2.outputs[0], nm.inputs['Color'])
                l.new(nm.outputs[0], b.inputs['Normal'])
        else:
            b.inputs['Base Color'].default_value = (*barva, 1)
        if prosv:
            b.inputs['Transmission Weight'].default_value = 0.0
            tr, mi = n.new('ShaderNodeBsdfTranslucent'), n.new('ShaderNodeMixShader')
            tr.inputs[0].default_value = (barva[0] * 2.2, barva[1] * 2.4, barva[2] * 1.2, 1)
            mi.inputs[0].default_value = prosv
            l.new(b.outputs[0], mi.inputs[1])
            l.new(tr.outputs[0], mi.inputs[2])
            l.new(mi.outputs[0], n['Material Output'].inputs['Surface'])
        return m

    def sit(self, jm, V, F, uv=None, m=None):
        me = self.bpy.data.meshes.new(jm)
        me.from_pydata(np.asarray(V, float).tolist(), [], [tuple(int(i) for i in f) for f in F])
        me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
        if uv is not None:
            u = me.uv_layers.new(name='uv')
            vi = np.empty(len(me.loops), np.int32)
            me.loops.foreach_get('vertex_index', vi)
            u.data.foreach_set('uv', np.asarray(uv, np.float32)[vi].ravel())
        if m:
            me.materials.append(m)
        return me

    def dej(self, me, jm, x, y, z, rz=0.0, s=1.0, sk=(0, 0)):
        o = self.bpy.data.objects.new(jm, me)
        self.B.sc.collection.objects.link(o)
        o.location, o.rotation_euler, o.scale = (x, y, z), (sk[0], sk[1], rz), (s, s, s)
        return o

    def puda(self):
        nd, ns = 260, 220
        r = 0.4 * (220 / 0.4) ** np.linspace(0, 1, nd)
        u = np.linspace(-1, 1, ns) * 1.1
        R, U = np.meshgrid(r, u, indexing='ij')
        X, Y = R * U, R
        V = np.stack([X, Y, vyska(X, Y)], -1).reshape(-1, 3)
        i = np.arange((nd - 1) * ns).reshape(nd - 1, ns)[:, :-1].ravel()
        F = np.stack([i, i + 1, i + ns + 1, i + ns], 1)
        m = self.latka('puda', 'forest_ground_04', 0.8, 0.55, (0.75, 1.0, 0.62), sila=1.2)
        self.dej(self.sit('puda', V, F, V[:, :2] / 2.4, m), 'puda', 0, 0, 0)

    def kmeny(self):
        """vysoké jehličnany: jen kmeny, koruny jsou nad obrazem"""
        r = self.r
        m = self.latka('kura', 'japanese_cedar_bark', 0.6, 0.62, sila=1.4)
        n, s = 60, 28
        M = []
        for k in range(3):
            t = np.linspace(0, 1, n)[:, None]
            f = np.linspace(0, 2 * math.pi, s)[None, :]
            H = 26.0
            R = 0.55 * (1 - 0.55 * t) * (1 + 0.55 * np.exp(-t * 30) * (1 + 0.35 * np.cos(5 * f + k))) * (1 + 0.05 * np.sin(3 * f + 2 * k + 6 * t))
            X, Y, Z = R * np.cos(f) + 0.35 * np.sin(2.1 * t + k), R * np.sin(f), np.broadcast_to(t * H - 0.3, R.shape)
            V = np.stack([X, Y, Z], -1).reshape(-1, 3)
            i = np.arange((n - 1) * s).reshape(n - 1, s)[:, :-1].ravel()
            uv = np.stack([np.broadcast_to(f / (2 * math.pi) * 3, R.shape), np.broadcast_to(t * H / 1.15, R.shape)], -1).reshape(-1, 2)
            M.append(self.sit(f'kmen{k}', V, np.stack([i, i + 1, i + s + 1, i + s], 1), uv, m))
        MISTA = ((-7.4, 10.5, 1.15), (-12.5, 17, 1.0), (8.6, 12.0, 1.25), (13.8, 21, 1.1), (4.9, 30, 1.0), (-4.2, 37, 1.1), (-19, 30, 1.2), (20, 34, 1.2), (10.5, 45, 1.3), (-12, 52, 1.4), (1.5, 60, 1.4), (27, 55, 1.4), (-28, 50, 1.4), (17, 70, 1.5), (-6, 76, 1.5))
        for i, (x, y, q) in enumerate(MISTA):
            if self.vysku:
                x *= 0.62
            self.dej(M[i % 3], 'kmen', x, y, float(vyska(x, y)), r.uniform(0, 6.28), q)

    def kapradiny(self):
        """stromové kapradiny a cykasy: list se šupinami lístků podél prohnutého řapíku, koruna z 13–17 listů"""
        r = self.r
        m = self.latka('list', barva=(0.035, 0.085, 0.022), drs=0.55, prosv=0.45)
        kmen = self.latka('kmenkap', 'japanese_cedar_bark', 0.4, 0.35, sila=1.5)
        KOR = []
        for k in range(3):
            V, F, c = [], [], 0
            for j in range(13 + 2 * k):
                a = j * 2.399 + r.normal(0, 0.12)
                delka, zved = r.uniform(1.25, 1.75), r.uniform(0.35, 0.95)
                N = 46
                t = np.linspace(0, 1, N)
                rr = delka * (t * math.cos(zved * 0.9) + 0.10 * t * t)
                zz = delka * (t * math.sin(zved) - 0.62 * t**2.1)
                ca, sa = math.cos(a), math.sin(a)
                for i in range(2, N):
                    d = 0.30 * delka * math.sin(math.pi * min(1, (0.06 + 0.94 * t[i])) ** 0.8) ** 0.75 * (0.96 + 0.08 * r.random())
                    if d < 0.008:
                        continue
                    p = np.array([rr[i], 0, zz[i]])
                    sm = np.array([rr[i] - rr[i - 1], 0, zz[i] - zz[i - 1]])
                    sm /= np.linalg.norm(sm)
                    for bok in (-1, 1):
                        w = 0.62 * delka / N
                        kon = p + np.array([0.42 * d * sm[0], bok * d * 0.92, 0.42 * d * sm[2] - 0.16 * d])
                        q = np.array([p - sm * w * 0.5, p + sm * w * 0.5, kon])
                        q = np.stack([q[:, 0] * ca - q[:, 1] * sa, q[:, 0] * sa + q[:, 1] * ca, q[:, 2]], 1)
                        V += q.tolist()
                        F.append((c, c + 1, c + 2))
                        c += 3
                # řapík
                for i in range(N - 1):
                    q = np.array([[rr[i], -0.009, zz[i]], [rr[i], 0.009, zz[i]], [rr[i + 1], 0.007, zz[i + 1]], [rr[i + 1], -0.007, zz[i + 1]]])
                    q = np.stack([q[:, 0] * ca - q[:, 1] * sa, q[:, 0] * sa + q[:, 1] * ca, q[:, 2]], 1)
                    V += q.tolist()
                    F.append((c, c + 1, c + 2, c + 3))
                    c += 4
            KOR.append(self.sit(f'koruna{k}', V, F, None, m))
        s, n = 14, 24
        t, f = np.linspace(0, 1, n)[:, None], np.linspace(0, 2 * math.pi, s)[None, :]
        R = 0.13 * (1.25 - 0.35 * t) * (1 + 0.10 * np.sin(40 * t + f))
        V = np.stack([R * np.cos(f), R * np.sin(f), np.broadcast_to(t, R.shape)], -1).reshape(-1, 3)
        i = np.arange((n - 1) * s).reshape(n - 1, s)[:, :-1].ravel()
        K_ = self.sit('kmenek', V, np.stack([i, i + 1, i + s + 1, i + s], 1), np.stack([np.broadcast_to(f / 3, R.shape), np.broadcast_to(t * 3, R.shape)], -1).reshape(-1, 2), kmen)
        # (x, y, výška kmínku, zvětšení)
        for i, (x, y, v, q) in enumerate(((-4.6, 7.4, 2.9, 1.0), (5.6, 8.2, 2.3, 0.95), (-9.0, 13.5, 4.0, 1.25), (9.4, 15.5, 3.6, 1.2), (3.6, 19, 2.6, 1.1), (-3.0, 5.2, 0.05, 0.62), (3.9, 5.4, 0.1, 0.70), (6.8, 5.6, 0.5, 0.8), (-6.4, 6.2, 0.3, 0.8), (-14, 21, 4.6, 1.5), (15, 24, 4.2, 1.5), (-1.9, 14, 0.1, 0.9), (7.5, 27, 3.2, 1.3), (-17, 38, 4, 1.8), (1.6, 9.5, 0.05, 0.6))):
            if self.vysku:
                x *= 0.60
            z = float(vyska(x, y))
            if v > 0.2:
                o = self.dej(K_, 'kmenek', x, y, z - 0.05, r.uniform(0, 6), 1)
                o.scale = (q, q, v + 0.1)
            self.dej(KOR[i % 3], 'koruna', x, y, z + v, r.uniform(0, 6), q)

    def podrost(self):
        r = self.r
        pred = set(self.bpy.data.objects)
        self.bpy.ops.import_scene.gltf(filepath=f'{KK.PH}/fern_02/fern_02.gltf')
        self.bpy.context.view_layer.update()
        L = [o for o in self.bpy.data.objects if o not in pred and o.type == 'MESH']
        me = []
        for o in L:
            M = o.matrix_world.copy()
            M.translation = (0, 0, 0)
            o.data.transform(M)
            me.append(o.data)
            for m in o.data.materials:
                b = self.bsdf(m)
                v = b.inputs['Base Color'].links[0].from_socket
                h = m.node_tree.nodes.new('ShaderNodeHueSaturation')
                h.inputs['Saturation'].default_value, h.inputs['Value'].default_value = 0.85, 0.75
                m.node_tree.links.new(v, h.inputs['Color'])
                m.node_tree.links.new(h.outputs[0], b.inputs['Base Color'])
                b.inputs['Specular IOR Level'].default_value = 0.2
        for o in L:
            self.bpy.data.objects.remove(o, do_unlink=True)
        for i in range(170):
            y = 3.4 * (30 / 3.4) ** r.random()
            x = r.uniform(-0.75, 0.75) * y
            self.dej(me[i % len(me)], 'kap', x, y, float(vyska(x, y)) - 0.02, r.uniform(0, 6.28), r.uniform(0.7, 1.35))

    def obri(self):
        """brachiosauři: jeden blízko, druhý v mlze, mládě za ním"""
        from mathutils import Matrix

        # jen kůže: drápy, oči a pomocné díly mají v modelu jiný posun
        d = [o for o in self.nacti(BRACHIO) if o.data.materials and o.data.materials[0].name.startswith('Skin')]
        P = np.concatenate([np.array([tuple(v.co) for v in list(o.data.vertices)[::5]]) for o in d])
        a, b = P.min(0), P.max(0)
        m = self.latka('kuze', barva=(0.105, 0.085, 0.066), drs=0.72)
        n, l = m.node_tree.nodes, m.node_tree.links
        e = self.bsdf(m)
        no, ge, ra, bu, vo = (n.new(t) for t in ('ShaderNodeTexNoise', 'ShaderNodeTexCoord', 'ShaderNodeValToRGB', 'ShaderNodeBump', 'ShaderNodeTexVoronoi'))
        no.inputs['Scale'].default_value, no.inputs['Detail'].default_value = 0.9, 8
        l.new(ge.outputs['Object'], no.inputs['Vector'])
        l.new(no.outputs[0], ra.inputs['Fac'])
        ra.color_ramp.elements[0].position, ra.color_ramp.elements[0].color = 0.35, (0.050, 0.044, 0.036, 1)
        ra.color_ramp.elements[1].position, ra.color_ramp.elements[1].color = 0.68, (0.150, 0.118, 0.082, 1)
        l.new(ra.outputs[0], e.inputs['Base Color'])
        vo.feature, vo.inputs['Scale'].default_value = 'DISTANCE_TO_EDGE', 9
        l.new(ge.outputs['Object'], vo.inputs['Vector'])
        bu.inputs['Strength'].default_value, bu.inputs['Distance'].default_value = 0.6, 0.05
        l.new(vo.outputs['Distance'], bu.inputs['Height'])
        l.new(bu.outputs[0], e.inputs['Normal'])
        for o in d:
            o.data.transform(Matrix.Translation((-(a[0] + b[0]) / 2, -(a[1] + b[1]) / 2, -a[2])))
            o.data.materials.clear()
            o.data.materials.append(m)
            o.data.polygons.foreach_set('use_smooth', np.ones(len(o.data.polygons), bool))
        k = 12.4 / (b[2] - a[2])
        ME = [o.data for o in d]
        for o in d:
            self.bpy.data.objects.remove(o, do_unlink=True)
        for x, y, rz, q in OBRI_V if self.vysku else OBRI:
            for me in ME:
                self.dej(me, 'obr', x, y, float(vyska(x, y)) - 0.06, math.radians(rz), k * q)
        print('brachiosaurus', (b - a).round(2), 'zvětšení', round(k, 3), len(ME), 'dílů')

    def svetla(self):
        s = self.B.svetlo
        s('SUN', tuple(S * 50), (0, 0, 0), 5.5, (1.0, 0.80, 0.50), 0.03)

    # ---- popředí
    def kmen(self):
        """mechem porostlý kmen přes celou šířku"""
        from mathutils import Matrix

        o = self.polyhaven('dead_tree_trunk_02')
        P = np.array([tuple(v.co) for v in o.data.vertices])
        a, b = P.min(0), P.max(0)
        print('kmen', a.round(2), b.round(2))
        osa = int(np.argmax(b - a))
        o.data.transform(KMEN(Matrix, a, b, osa))
        # hřeben kmene pod savcem: tam bude stát, proti světlé mlze
        P = np.array([tuple(v.co) for v in o.data.vertices])
        q = P[np.abs(P[:, 0] - SAVEC[0]) < 0.02]
        h = q[q[:, 2].argmax()]
        o.data.transform(Matrix.Translation((0, SAVEC[1] - h[1], VRCH - h[2])))
        for m in o.data.materials:
            n, l, e = m.node_tree.nodes, m.node_tree.links, self.bsdf(m)
            v = e.inputs['Base Color'].links[0].from_socket
            h, mo, t, tc, mp, ge, se, no, ra, mu = (n.new(q) for q in ('ShaderNodeHueSaturation', 'ShaderNodeMix', 'ShaderNodeTexImage', 'ShaderNodeTexCoord', 'ShaderNodeMapping', 'ShaderNodeNewGeometry', 'ShaderNodeSeparateXYZ', 'ShaderNodeTexNoise', 'ShaderNodeMapRange', 'ShaderNodeMath'))
            h.inputs['Saturation'].default_value, h.inputs['Value'].default_value = 0.8, 0.55
            l.new(v, h.inputs['Color'])
            t.image = self.bpy.data.images.load(TEX + '/moss_wood_diff.jpg', check_existing=True)
            t.projection, t.projection_blend = 'BOX', 0.3
            mp.inputs['Scale'].default_value = (2.4, 2.4, 2.4)
            l.new(tc.outputs['Object'], mp.inputs[0])
            l.new(mp.outputs[0], t.inputs[0])
            l.new(ge.outputs['Normal'], se.inputs[0])
            no.inputs['Scale'].default_value, no.inputs['Detail'].default_value = 7, 6
            l.new(tc.outputs['Object'], no.inputs['Vector'])
            mu.operation = 'ADD'
            l.new(se.outputs['Z'], mu.inputs[0])
            l.new(no.outputs[0], mu.inputs[1])
            ra.inputs['From Min'].default_value, ra.inputs['From Max'].default_value = 0.85, 1.35
            l.new(mu.outputs[0], ra.inputs['Value'])
            mo.data_type = 'RGBA'
            l.new(ra.outputs[0], mo.inputs['Factor'])
            l.new(h.outputs[0], mo.inputs[6])
            zel = n.new('ShaderNodeMix')
            zel.data_type, zel.blend_type = 'RGBA', 'MULTIPLY'
            zel.inputs['Factor'].default_value, zel.inputs[7].default_value = 1.0, (0.36, 0.40, 0.20, 1)
            l.new(t.outputs[0], zel.inputs[6])
            l.new(zel.outputs[2], mo.inputs[7])
            l.new(mo.outputs[2], e.inputs['Base Color'])
            e.inputs['Specular IOR Level'].default_value = 0.2
        self.km = o
        return o


VRCH = 0.468
OTOC_KMEN = float(os.environ.get('OTOC', '-95'))
OBRI = ((-5.6, 25.0, 68, 1.0), (8.6, 47.0, 100, 1.05), (3.0, 52.0, 80, 0.62))
OBRI_V = ((-1.6, 27.0, 62, 1.0), (4.6, 50.0, 100, 1.0))


def KMEN(Matrix, a, b, osa):
    st = Matrix.Translation(tuple(-(a + b) / 2))
    R = Matrix.Rotation(math.radians(90), 4, 'Z') if osa == 1 else Matrix.Identity(4)
    # pahýl větve míří dozadu dolů, ne doprostřed obrazu
    return Matrix.Translation((0.02, 0.80, 0.215)) @ Matrix.Rotation(math.radians(5), 4, 'Z') @ Matrix.Rotation(math.radians(OTOC_KMEN), 4, 'X') @ Matrix.Scale(0.9, 4) @ R @ st


def les(out, W, vz, vysku):
    L = Les(vysku, siroko=not vysku)
    L.puda()
    L.kmeny()
    L.kapradiny()
    L.podrost()
    L.obri()
    L.svetla()
    for m in {q.material for o in L.B.sc.objects for q in getattr(o, 'material_slots', []) if q.material}:
        L.do_mlhy(m)
    k = L.B.sc.camera.data
    k.dof.use_dof, k.dof.focus_distance, k.dof.aperture_fstop = True, 6.0, 1.6
    H = round(W * 9 / 16) if not vysku else round(W * 16 / 9)
    L.svet()
    L.B.rendruj(out, W, H, vz, None, 0.0, pruhledne=False, expozice=0.15, look='AgX - Medium High Contrast')


def savec(slozka, W, vz, snimku):
    """popředí z téže kamery: kmen přes celou šířku a na něm savec; hlava jde nahoru k obrům"""
    os.makedirs(slozka, exist_ok=True)
    for i in range(snimku):
        u = i / max(1, snimku - 1)
        L = Les()
        L.kmen()
        L.savec(-4 + 34 * float(hl(u)), kde=(SAVEC[0], SAVEC[1], 0.0), otoc=SAVEC[2], delka=SAVEC[3])
        s = L.B.svetlo
        s('SUN', tuple(S * 50), (0, 0, 0), 5.2, (1.0, 0.78, 0.46), 0.03)
        s('AREA', (0.9, -0.55, 1.25), (0.12, 0.72, 0.42), 9.5, (0.78, 0.95, 0.84), 0.8)
        s('AREA', (-1.0, 0.2, 0.9), (0.12, 0.72, 0.42), 2.5, (1.0, 0.86, 0.60), 0.5)
        k = L.B.sc.camera.data
        k.dof.use_dof, k.dof.focus_distance, k.dof.aperture_fstop = True, 0.70, 13
        r = L.B.sc.render
        r.use_border, r.use_crop_to_border = i > 0, False  # dál se mění jen obdélník se zvířetem
        r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = VYR[0], VYR[2], 1 - VYR[3], 1 - VYR[1]
        L.B.rendruj(f'{slozka}/n{i:02d}.png', W, round(W * 9 / 16), vz, (0.42, 0.66, 0.52), 0.35, expozice=0.15, look='AgX - Medium High Contrast')


VYR = (0.560, 0.500, 0.840, 0.760)  # obdélník obrazu, ve kterém je celé zvíře
SAVEC = (0.19, 0.78, 180 + 14, 0.20)  # x, y, natočení (hledí vlevo a kousek od nás), délka trupu s hlavou


def zabal(slozka, sl=3):
    import json

    from PIL import Image

    R_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
    N = sorted(f for f in os.listdir(slozka) if f.endswith('.png'))
    I = [Image.open(f'{slozka}/{f}').convert('RGBA') for f in N]
    W, H = I[0].size
    x0, y0, x1, y1 = (round(VYR[0] * W), round(VYR[1] * H), round(VYR[2] * W), round(VYR[3] * H))
    w, h = x1 - x0, y1 - y0
    arch = Image.new('RGBA', (w * sl, h * -(-len(I) // sl)))
    for i, im in enumerate(I):
        arch.paste(im.crop((x0, y0, x1, y1)), (i % sl * w, i // sl * h))
    z = np.array(I[0])
    # díra o 6 bodů menší než obdélník: okraj se nakreslí dvakrát stejně a při zmenšení obrazu není vidět spára
    z[y0 + 6 : y1 - 6, x0 + 6 : x1 - 6] = 0
    Image.fromarray(z).save(R_ + '/dist/obr/p15_kmen_les.webp', quality=84, alpha_quality=90, method=6)
    arch.save(R_ + '/dist/obr/p15_savec_les.webp', quality=86, alpha_quality=90, method=6)
    f = R_ + '/src/data/ilustrace.json'
    d = json.load(open(f))
    d['p15_savec_les'] = {'n': len(I), 'sl': sl, 'w': w, 'h': h, 'v': [round(x0 / W, 5), round(y0 / H, 5), round(x1 / W, 5), round(y1 / H, 5)]}
    json.dump(d, open(f, 'w'), separators=(',', ':'), ensure_ascii=False)
    print(arch.size, [os.path.getsize(R_ + f'/dist/obr/p15_{q}.webp') for q in ('kmen_les', 'savec_les')])


if __name__ == '__main__':
    co, out, *z = sys.argv[1:]
    if co == 'zabal':
        raise SystemExit(zabal(out))
    vysku = 'vysku' in z
    z = [int(q) for q in z if q.isdigit()]
    if co == 'les':
        les(out, z[0] if z else 1920, z[1] if len(z) > 1 else 40, vysku)
    elif co == 'savec':
        savec(out, z[0] if z else 1920, z[1] if len(z) > 1 else 40, z[2] if len(z) > 2 else 12)

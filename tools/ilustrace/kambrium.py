"""Kambrické moře pro P15 „Sedmnáctého prosince: kambrium“ (3.2): mořské dno a zvířata z burgesských břidlic v Cycles.
python3 -I tools/ilustrace/kambrium.py pozadi <výstup.png> [šířka] [vzorků] [vysku]
python3 -I tools/ilustrace/kambrium.py zvire anomal|opabinia <složka> [šířka obrazu] [vzorků] [počet snímků] [vysku]   pás jednoho mávnutí
python3 -I tools/ilustrace/kambrium.py rybka <složka> [šířka obrazu] [vzorků] [počet snímků]      Myllokunmingia, jedno mrsknutí ocasem
python3 -I tools/ilustrace/zabal_vyrezy.py <složka> p15_anomal 84 3400      snímky → dist/obr/p15_anomal.webp (Opabinia 2048)
python3 tools/ilustrace/uloz.py <výstup.png> p15_kambrium 1920 82      pozadí; místa zvířat (misto.json) patří do src/data/kambrium.json
Modely: dioráma „Cambrian“ (Dolores, CC BY 4.0: Anomalocaris, Opabinia, Hallucigenia, Emeraldella, pérovník Thaumaptilon), sken
skutečného trilobita Elrathia kingii PRI 76837 (Digital Atlas of Ancient Life, CC0); dno Poly Haven coral_mud_01 (CC0).
Jednotka = 1 cm. Velikosti podle nálezů: Anomalocaris asi 38 cm, Opabinia 7, Emeraldella 7, Hallucigenia 3, Elrathia 2,5, pérovník do 20.
Barvy zvířat nikdo nezná; světlo a mlhu vody počítá skript (tlumení s délkou, kaustika z vln na hladině)."""
import json
import math
import os
import sys

import cv2
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'postavy'))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
KOREN = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
GLB = os.environ.get('GLB', '/tmp/predlohy/glb')
TEX = os.environ.get('TEX', '/tmp/hl/kb/tex')
DIO, TRILO = '0942582df83c48a185021a2ef1c916cc', '8791df4f3b1b4ce8abe48fb19921e0d9'
MLHA = 175.0  # cm: na jaké délce voda zakryje 63 % obrazu
N = 16


# ---------- dno ----------
_d = None


def vyska(x, y):
    """výška dna v cm: velké vlny ze šumu a povrch z textury"""
    global _d
    if _d is None:
        d = cv2.imread(TEX + '/coral_mud_01_disp.jpg', 0).astype(np.float32) / 255
        r = np.random.default_rng(4)
        v = cv2.GaussianBlur(np.tile(r.standard_normal((64, 64)).astype(np.float32), (3, 3)), (0, 0), 3.2)[64:128, 64:128]
        m = lambda r: cv2.GaussianBlur(np.tile(d, (3, 3)), (0, 0), r)[2048:4096, 2048:4096] - d.mean()
        d = np.clip(d, np.percentile(d, 3), np.percentile(d, 97))  # ojedinělé světlé body by na dně byly ostré špičky
        _d = (m(9), m(3.2), v / v.std())
    d, d2, v = _d

    def vz(A, u, w):
        """hodnota textury s přechodem mezi body; u, w v opakováních (vlastní výpočet: remap má strop 32 tisíc řádků)"""
        h, s = A.shape
        a, b = np.mod(u, 1) * s, np.mod(w, 1) * h
        i, j = np.floor(a).astype(int), np.floor(b).astype(int)
        p, q = a - i, b - j
        i0, i1, j0, j1 = i % s, (i + 1) % s, j % h, (j + 1) % h
        return (A[j0, i0] * (1 - p) + A[j0, i1] * p) * (1 - q) + (A[j1, i0] * (1 - p) + A[j1, i1] * p) * q

    x, y = np.asarray(x, np.float64), np.asarray(y, np.float64)
    daleko = np.clip((y - 20) / 160, 0, 1)
    return 5.0 * vz(d, x / 74, y / 74) + 0.9 * vz(d2, x / 26 + 0.3, y / 26 + 0.7) * (1 - 0.8 * daleko) + (2.0 + 7 * daleko) * vz(v, x / 430 + 0.2, y / 430 + 0.1)


def kaustika(n=1024, sem=3):
    """světelná síť pod vlnami: paprsky lomené zvlněnou hladinou dopadnou na dno a sečtou se"""
    r = np.random.default_rng(sem)
    y, x = np.mgrid[0:n, 0:n].astype(np.float64) / n
    gx = gy = 0
    for _ in range(26):
        kx, ky = r.integers(-7, 8, 2)
        k = math.hypot(kx, ky)
        if k < 2:
            continue
        f = 2 * math.pi * (kx * x + ky * y) + r.uniform(0, 2 * math.pi)
        a = k**-1.5
        gx, gy = gx - a * kx * np.sin(f), gy - a * ky * np.sin(f)
    u, w = np.mod(x + 0.024 * gx, 1) * n, np.mod(y + 0.024 * gy, 1) * n
    H = np.zeros((n, n), np.float64)
    np.add.at(H, (w.astype(int) % n, u.astype(int) % n), 1)
    H = cv2.GaussianBlur(np.tile(H, (3, 3)), (0, 0), 1.6)[n : 2 * n, n : 2 * n]
    return np.clip(H / np.percentile(H, 99.3), 0, 1).astype(np.float32)


# ---------- látky ----------
def smer_vody(n, l):
    """barva vody v daném směru pohledu: k hladině světlejší tyrkys, dolů tma"""
    g = n.new('ShaderNodeNewGeometry')
    o = n.new('ShaderNodeSeparateXYZ')
    l.new(g.outputs['Incoming'], o.inputs[0])
    m = n.new('ShaderNodeMapRange')
    m.inputs['From Min'].default_value, m.inputs['From Max'].default_value = 0.30, -0.62
    l.new(o.outputs['Z'], m.inputs['Value'])
    return prechod(n, l, m.outputs['Result'])


def prechod(n, l, hod):
    c = n.new('ShaderNodeValToRGB')
    e = c.color_ramp.elements
    e[0].position, e[0].color = 0.0, (0.0022, 0.012, 0.022, 1)
    e[1].position, e[1].color = 1.0, (0.14, 0.52, 0.56, 1)
    for p, b in ((0.30, (0.0075, 0.050, 0.078, 1)), (0.52, (0.020, 0.125, 0.165, 1)), (0.76, (0.055, 0.27, 0.32, 1))):
        q = e.new(p)
        q.color = b
    l.new(hod, c.inputs['Fac'])
    return c.outputs['Color']


def do_vody(m):
    """každá látka se s délkou pohledu ztrácí v barvě vody; červená se ztrácí dřív"""
    n, l = m.node_tree.nodes, m.node_tree.links
    out = next(x for x in n if x.type == 'OUTPUT_MATERIAL' and x.is_active_output)
    pov = out.inputs['Surface'].links[0].from_socket
    kam = n.new('ShaderNodeCameraData')
    q = n.new('ShaderNodeMath')
    q.operation, q.inputs[1].default_value = 'DIVIDE', -MLHA
    l.new(kam.outputs['View Distance'], q.inputs[0])
    x = n.new('ShaderNodeMath')
    x.operation = 'EXPONENT'
    l.new(q.outputs[0], x.inputs[0])
    em, mi = n.new('ShaderNodeEmission'), n.new('ShaderNodeMixShader')
    l.new(smer_vody(n, l), em.inputs['Color'])
    # jen pro kameru: odražené světlo mlhu nepotřebuje
    lp, nas, inv = n.new('ShaderNodeLightPath'), n.new('ShaderNodeMath'), n.new('ShaderNodeMath')
    inv.operation, inv.inputs[0].default_value = 'SUBTRACT', 1.0
    l.new(x.outputs[0], inv.inputs[1])
    nas.operation = 'MULTIPLY'
    l.new(inv.outputs[0], nas.inputs[0])
    l.new(lp.outputs['Is Camera Ray'], nas.inputs[1])
    l.new(nas.outputs[0], mi.inputs['Fac'])
    l.new(pov, mi.inputs[1])
    l.new(em.outputs[0], mi.inputs[2])
    l.new(mi.outputs[0], out.inputs['Surface'])


def barvi(m, sytost=1.0, jas=1.0, nadech=None, hr=None, prosv=0.0):
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next((x for x in n if x.type == 'BSDF_PRINCIPLED'), None)
    if b is None:  # skeny mívají látku „bez světla“: fotka jde rovnou na výstup
        b = n.new('ShaderNodeBsdfPrincipled')
        t = next(x for x in n if x.type == 'TEX_IMAGE')
        l.new(t.outputs['Color'], b.inputs['Base Color'])
        l.new(b.outputs[0], next(x for x in n if x.type == 'OUTPUT_MATERIAL').inputs['Surface'])
    if b.inputs['Base Color'].links:
        z = b.inputs['Base Color'].links[0].from_socket
        h = n.new('ShaderNodeHueSaturation')
        h.inputs['Saturation'].default_value, h.inputs['Value'].default_value = sytost, jas
        l.new(z, h.inputs['Color'])
        v = h.outputs['Color']
        if nadech:
            t = n.new('ShaderNodeMix')
            t.data_type, t.blend_type = 'RGBA', 'MULTIPLY'
            t.inputs['Factor'].default_value, t.inputs['B'].default_value = 1.0, (*nadech, 1)
            l.new(v, t.inputs['A'])
            v = t.outputs['Result']
        l.new(v, b.inputs['Base Color'])
    if hr is not None:
        for q in list(b.inputs['Roughness'].links):
            l.remove(q)
        b.inputs['Roughness'].default_value = hr
    for q in list(b.inputs['Metallic'].links):
        l.remove(q)
    b.inputs['Metallic'].default_value = 0.0
    if prosv:
        b.inputs['Subsurface Weight'].default_value, b.inputs['Subsurface Scale'].default_value = prosv, 1.2


# ---------- scéna ----------
class More:
    def __init__(self, vysku=False):
        import bpy
        import blender_ruce as B

        self.bpy, self.B, self.vysku = bpy, B, vysku
        B.cisto()
        self.dio()
        self.zv = {}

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
                o.data = o.data.copy()
                o.data.transform(M)
                o.matrix_world.identity()
                d.append(o)
        for o in nove:
            if o not in d:
                bpy.data.objects.remove(o, do_unlink=True)
        return d

    def dio(self):
        self.D = {o.name: o for o in self.nacti(DIO)}
        for jm in [j for j in self.D if j.startswith(('base', 'Sphere'))]:
            self.bpy.data.objects.remove(self.D.pop(jm), do_unlink=True)
        for o in self.D.values():
            o.hide_render = True

    def body(self, o):
        V = np.empty(len(o.data.vertices) * 3, np.float32)
        o.data.vertices.foreach_get('co', V)
        return V.reshape(-1, 3).astype(np.float64)

    def uloz(self, o, V):
        o.data.vertices.foreach_set('co', V.astype(np.float32).ravel())
        o.data.update()

    def usad(self, jmena, kam, smer, delka, hlava=None, sklon=0.0, naklon=0.0, jm=None, kopie=False):
        """skupinu dílů převede do vlastní soustavy (x = k hlavě, z = nahoru, počátek uprostřed), zvětší na délku a postaví na místo"""
        O = [self.D[j] for j in jmena]
        if kopie:
            O2 = []
            for o in O:
                q = o.copy()
                q.data = o.data.copy()
                self.B.sc.collection.objects.link(q)
                O2.append(q)
            O = O2
        P = [self.body(o) for o in O]
        A = np.vstack(P)
        c = (A.min(0) + A.max(0)) / 2
        xy = A[:, :2] - A[:, :2].mean(0)
        w, U = np.linalg.eigh(xy.T @ xy)
        os_ = U[:, 1]
        if hlava is not None:
            hl = self.body(self.D[hlava[0]]) if isinstance(hlava[0], str) else None
            cil = (hl[:, :2].mean(0) if hl is not None else np.asarray(hlava)) - A[:, :2].mean(0)
            if cil @ os_ < 0:
                os_ = -os_
        R = np.array([[os_[0], os_[1], 0], [-os_[1], os_[0], 0], [0, 0, 1.0]])
        Q = (A - c) @ R.T
        m = delka / (Q[:, 0].max() - Q[:, 0].min())
        k = 0
        e = self.bpy.data.objects.new(jm or 'zvire', None)
        self.B.sc.collection.objects.link(e)
        for o, p in zip(O, P):
            self.uloz(o, Q[k : k + len(p)] * m)
            k += len(p)
            o.parent = e
            o.hide_render = False
        e.rotation_mode = 'ZYX'
        e.rotation_euler = (naklon, -sklon, smer)
        e.location = kam
        return e, O, Q * m

    def dno(self, h=1.0):
        bpy, B = self.bpy, self.B
        # hustší síť blízko kamery; h = podíl bodů (scény s kmeny a kořeny mají méně, kvůli paměti)
        rada = lambda a, b, n: np.linspace(a, b, max(2, int(n * h)))
        x = np.concatenate([rada(-260, -70, 120)[:-1], rada(-70, 70, 700), rada(70, 260, 120)[1:]])
        y = np.concatenate([rada(-60, 40, 520), rada(40, 420, 420)[1:]])
        X, Y = np.meshgrid(x, y)
        Z = vyska(X, Y)
        V = np.stack([X, Y, Z], -1).reshape(-1, 3)
        I = np.arange(len(V)).reshape(len(y), len(x))
        F = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4)
        me = bpy.data.meshes.new('dno')
        me.vertices.add(len(V)), me.vertices.foreach_set('co', V.astype(np.float32).ravel())
        me.loops.add(F.size), me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel())
        me.polygons.add(len(F)), me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype=np.int32))
        me.update()
        me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
        uv = me.uv_layers.new(name='UV')
        uv.data.foreach_set('uv', (V[F.ravel(), :2] / 74).astype(np.float32).ravel())
        o = bpy.data.objects.new('dno', me)
        B.sc.collection.objects.link(o)
        m = bpy.data.materials.new('dno')
        m.use_nodes = True
        n, l = m.node_tree.nodes, m.node_tree.links
        b = next(q for q in n if q.type == 'BSDF_PRINCIPLED')
        for jm, vst, bar in (('diff', 'Base Color', True), ('rough', 'Roughness', False)):
            t = n.new('ShaderNodeTexImage')
            t.image = bpy.data.images.load(f'{TEX}/coral_mud_01_{jm}.jpg')
            if not bar:
                t.image.colorspace_settings.name = 'Non-Color'
            l.new(t.outputs['Color'], b.inputs[vst])
        barvi(m, 0.80, 0.36, (1.0, 0.92, 0.78), None)
        me.materials.append(m)
        return o

    def trilobit(self):
        """z desky se skenem vyřízne horního z dvou trilobitů: tmavá zkamenělina na šedém podkladu, v elipse kolem ní"""
        O = self.nacti(TRILO)  # sken je rozdělený na kusy po 65 tisících bodů: spojit, jinak má krunýř díry
        bpy = self.bpy
        bpy.ops.object.select_all(action='DESELECT')
        for q in O:
            q.select_set(True)
        bpy.context.view_layer.objects.active = o = O[0]
        bpy.ops.object.join()
        V = self.body(o)
        # deska stojí v rovině XZ, líc míří k −Y
        a, b = V.min(0), V.max(0)
        u, w = (V[:, 0] - a[0]) / (b[0] - a[0]), (V[:, 2] - a[2]) / (b[2] - a[2])
        cu, cw, ru, rw = 0.366, 0.722, 0.166, 0.266
        e = ((u - cu) / ru) ** 2 + ((w - cw) / rw) ** 2
        # deska má líc a rub: líc je plocha, na kterou se dívá paprsek zepředu jako první
        from mathutils import Vector
        from mathutils.bvhtree import BVHTree

        strom = BVHTree.FromPolygons([tuple(q) for q in V.tolist()], [tuple(q.vertices) for q in o.data.polygons])
        lic = np.zeros(len(V), bool)
        for i in np.where(e < 1)[0]:
            # paprsek přesně vrcholem může proklouznout škvírou mezi trojúhelníky, proto tři kousek vedle
            z = [strom.ray_cast(Vector((V[i, 0] + p, a[1] - 1, V[i, 2] + q)), Vector((0, 1, 0)))[0] for p, q in ((2.3e-3, 0.7e-3), (-1.9e-3, 1.7e-3), (0.6e-3, -2.4e-3))]
            z = [q.y for q in z if q is not None]
            lic[i] = bool(z) and V[i, 1] < min(z) + 0.05 * (b[0] - a[0])
        # světlý kámen kolem zkameněliny pryč podle barvy z fotografie
        t = next(x for x in o.data.materials[0].node_tree.nodes if x.type == 'TEX_IMAGE').image
        px = np.empty(t.size[0] * t.size[1] * t.channels, np.float32)
        t.pixels.foreach_get(px)
        px = px.reshape(t.size[1], t.size[0], t.channels)[..., :3].mean(-1)
        uv = np.empty(len(o.data.loops) * 2, np.float32)
        o.data.uv_layers.active.data.foreach_get('uv', uv)
        vi = np.empty(len(o.data.loops), np.int32)
        o.data.loops.foreach_get('vertex_index', vi)
        jas = np.zeros(len(V))
        uv = uv.reshape(-1, 2) % 1
        jas[vi] = px[(uv[:, 1] * (px.shape[0] - 1)).astype(int), (uv[:, 0] * (px.shape[1] - 1)).astype(int)]
        ne = ~((e < 1) & lic & ((jas < 0.42) | (e < 0.80)))
        import bmesh

        bm = bmesh.new()
        bm.from_mesh(o.data)
        bm.verts.ensure_lookup_table()
        bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.where(ne)[0]], context='VERTS')
        bm.to_mesh(o.data)
        bm.free()
        V = self.body(o)
        # hlava je nahoře (+Z desky) → x; líc → z
        Q = np.stack([V[:, 2], V[:, 0], -V[:, 1]], -1)
        Q -= (Q.min(0) + Q.max(0)) / 2
        Q /= Q[:, 0].max() - Q[:, 0].min()
        r = np.sqrt((Q[:, 0] / 0.5) ** 2 + (Q[:, 1] / 0.36) ** 2)
        Q[:, 2] = Q[:, 2] - np.percentile(Q[:, 2], 6) - 0.16 * np.clip(r - 0.62, 0, 1) ** 1.5  # okraj krunýře se skloní do bahna
        self.uloz(o, Q)
        o.hide_render = True
        self.T = o
        return o

    def poloz_trilobita(self, x, y, smer, delka):
        """najde poblízku rovné místo mírně skloněné ke kameře a posadí krunýř tak, aby jeho okraj zapadl do bahna"""
        from mathutils import Matrix, Vector

        f, r = np.meshgrid(np.linspace(0, 2 * math.pi, 24, endpoint=False), (0.35, 0.7, 1.0))
        u, w, okraj = (0.5 * delka * r * np.cos(f)).ravel(), (0.35 * delka * r * np.sin(f)).ravel(), (r == 1).ravel()
        X, Y = u * math.cos(smer) - w * math.sin(smer), u * math.sin(smer) + w * math.cos(smer)
        A = np.stack([X, Y, np.ones_like(X)], 1)
        nej = None
        for dx in np.linspace(-2.6, 2.6, 14):
            for dy in np.linspace(-2.6, 2.6, 14):
                Z = vyska(x + dx + X, y + dy + Y)
                k = np.linalg.lstsq(A, Z, rcond=None)[0]
                zb = Z - A @ k
                cena = 9 * np.abs(zb).max() / delka + abs(k[0]) + 1.4 * abs(k[1] - 0.22) + 0.03 * math.hypot(dx, dy)
                if nej is None or cena < nej[0]:
                    nej = (cena, x + dx, y + dy, k, float(np.percentile(zb[okraj], 12)))
        _, x, y, k, dolu = nej
        q = self.T.copy()
        self.B.sc.collection.objects.link(q)
        q.hide_render = False
        q.rotation_mode = 'XYZ'
        q.scale = (delka, delka, 1.25 * delka)  # sken je zploštělý jako každá zkamenělina, živý krunýř byl klenutější
        nn = Vector((-float(k[0]), -float(k[1]), 1)).normalized()
        d = Vector((math.cos(smer), math.sin(smer), 0))
        d = (d - nn * d.dot(nn)).normalized()
        q.rotation_euler = Matrix((d, nn.cross(d), nn)).transposed().to_euler()
        q.location = (x, y, float(k[2]) + dolu - 0.02 * delka)
        return q

    def houba(self, x, y, v, r, barva, sem, naklon=0.12):
        """trubicovitá houba s ústím nahoře, povrch mírně hrbolatý"""
        bpy = self.bpy
        rr = np.random.default_rng(sem)
        k, s = 46, 40
        t = np.linspace(0, 1, k)
        R = r * (0.34 + 0.66 * np.sin(np.clip(t * 1.25, 0, 1) * math.pi / 2) ** 0.8) * (1 + 0.05 * np.sin(t * 23 + sem))
        prof = [(a, h) for a, h in zip(R, t * v)] + [(R[-1] * q, v * (1 - d)) for q, d in ((0.93, -0.012), (0.80, 0.0), (0.74, 0.03), (0.70, 0.12), (0.62, 0.4))]
        f = np.linspace(0, 2 * math.pi, s, endpoint=False)
        V, F = [], []
        ph = rr.uniform(0, 6, 4)
        for a, h in prof:
            g = 1 + 0.05 * np.sin(5 * f + ph[0] + h) + 0.04 * np.sin(9 * f + ph[1] - 2.1 * h) + rr.normal(0, 0.012, s)
            V += [(a * g_ * math.cos(q), a * g_ * math.sin(q), h) for q, g_ in zip(f, g)]
        for i in range(len(prof) - 1):
            for j in range(s):
                F.append((i * s + j, i * s + (j + 1) % s, (i + 1) * s + (j + 1) % s, (i + 1) * s + j))
        me = bpy.data.meshes.new('houba')
        me.from_pydata(V, [], F)
        for p in me.polygons:
            p.use_smooth = True
        o = bpy.data.objects.new('houba', me)
        self.B.sc.collection.objects.link(o)
        m = bpy.data.materials.new('houba')
        m.use_nodes = True
        n, l = m.node_tree.nodes, m.node_tree.links
        b = next(q for q in n if q.type == 'BSDF_PRINCIPLED')
        vo, ra = n.new('ShaderNodeTexVoronoi'), n.new('ShaderNodeValToRGB')
        tc = n.new('ShaderNodeTexCoord')
        l.new(tc.outputs['Object'], vo.inputs['Vector'])
        vo.inputs['Scale'].default_value = 3.4
        ra.color_ramp.elements[0].position, ra.color_ramp.elements[0].color = 0.05, (*[c * 0.22 for c in barva], 1)
        ra.color_ramp.elements[1].position, ra.color_ramp.elements[1].color = 0.34, (*barva, 1)
        l.new(vo.outputs['Distance'], ra.inputs['Fac'])
        l.new(ra.outputs['Color'], b.inputs['Base Color'])
        bu = n.new('ShaderNodeBump')
        bu.inputs['Distance'].default_value, bu.inputs['Strength'].default_value = 0.25, 0.8
        l.new(vo.outputs['Distance'], bu.inputs['Height'])
        l.new(bu.outputs['Normal'], b.inputs['Normal'])
        b.inputs['Roughness'].default_value = 0.75
        b.inputs['Subsurface Weight'].default_value, b.inputs['Subsurface Scale'].default_value = 0.25, 0.8
        me.materials.append(m)
        o.location = (x, y, float(vyska(x, y)) - 0.4)
        o.rotation_euler = (rr.uniform(-naklon, naklon), rr.uniform(-naklon, naklon), rr.uniform(0, 6))
        return o

    def porost(self):
        """pérovníky a houby po stranách a v dálce"""
        r = np.random.default_rng(11)
        P = [j for j in self.D if j.startswith('Cube') and j not in ('Cube_0', 'Cube.001_0', 'Cube.002_0')]
        mista = [(-46, 18), (-52, 34), (-39, 44), (-62, 52), (-30, 66), (54, 30), (62, 48), (47, 60), (70, 74), (36, 88), (-74, 90), (-12, 104), (12, 128), (-46, 126), (84, 118), (58, 146), (-90, 160), (22, 176), (-24, 190), (-60, 214), (100, 200)]
        for i, (x, y) in enumerate(mista):
            for k in range(int(r.integers(2, 5))):
                px, py = x + r.normal(0, 6), y + r.normal(0, 7)
                o = self.D[P[(i * 3 + k) % len(P)]]
                q = o.copy()
                self.B.sc.collection.objects.link(q)
                V = self.body(o)
                a, b = V.min(0), V.max(0)
                m = r.uniform(11, 21) / (b[2] - a[2])
                q.scale = (m,) * 3
                q.rotation_euler = (r.normal(0, 0.10), r.normal(0, 0.10), r.uniform(0, 6.28))
                q.hide_render = False
                from mathutils import Vector

                q.location = Vector((px, py, float(vyska(px, py)) - 0.5)) - q.rotation_euler.to_matrix() @ Vector(((a[0] + b[0]) / 2 * m, (a[1] + b[1]) / 2 * m, a[2] * m))
        for i, (x, y, v, rr) in enumerate(((-33, 8, 9, 1.7), (-30.5, 10.5, 6.5, 1.3), (-36, 12, 12, 2.0), (39, 14, 11, 2.0), (42.5, 17, 7.5, 1.5), (36.5, 18, 6, 1.2), (-20, 58, 11, 2.2), (-16, 61, 8, 1.6), (26, 66, 13, 2.4), (30, 70, 9, 1.8), (-58, 78, 14, 2.6), (72, 96, 15, 2.8), (4, 96, 10, 2.2))):
            self.houba(x, y, v, rr, ((0.58, 0.36, 0.16), (0.52, 0.22, 0.20), (0.62, 0.50, 0.26))[i % 3], i)

    def svetla(self):
        bpy, B = self.bpy, self.B
        # slunce skrz zvlněnou hladinu: průsvitná deska s kaustikou, kterou kamera nevidí
        K = kaustika()
        cv2.imwrite('/tmp/kaustika.png', (255 * (0.13 + 0.87 * np.clip(1.5 * K, 0, 1))).astype(np.uint8))
        im = bpy.data.images.load('/tmp/kaustika.png', check_existing=False)
        im.colorspace_settings.name = 'Non-Color'
        me = bpy.data.meshes.new('hladina')
        s = 700
        me.from_pydata([(-s, -s, 0), (s, -s, 0), (s, s, 0), (-s, s, 0)], [], [(0, 1, 2, 3)])
        o = bpy.data.objects.new('hladina', me)
        B.sc.collection.objects.link(o)
        o.location = (0, 60, 170)
        m = bpy.data.materials.new('hladina')
        m.use_nodes = True
        n, l = m.node_tree.nodes, m.node_tree.links
        for q in list(n):
            if q.type == 'BSDF_PRINCIPLED':
                n.remove(q)
        out = next(q for q in n if q.type == 'OUTPUT_MATERIAL')
        t, g, mp, tx = n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeMapping'), n.new('ShaderNodeTexImage')
        tx.image = im
        mp.inputs['Scale'].default_value = (1 / 40,) * 3
        l.new(g.outputs['Position'], mp.inputs['Vector'])
        l.new(mp.outputs['Vector'], tx.inputs['Vector'])
        l.new(tx.outputs['Color'], t.inputs['Color'])
        l.new(t.outputs[0], out.inputs['Surface'])
        me.materials.append(m)
        o.visible_camera = o.visible_glossy = o.visible_diffuse = o.visible_transmission = False
        B.svetlo('SUN', (-60, 20, 200), (0, 34, 0), 27.0, (0.80, 1.0, 0.92), 0.006)
        # rozptýlené světlo z vody
        w = bpy.data.worlds.new('voda')
        return w

    def kamera(self):
        if self.vysku:
            self.B.kamera((0, -47, 11.0), (0, 40, 11.5), 24.5)
        else:
            self.B.kamera((0, -47, 10.4), (0, 40, 5.6), 25.0)
        self.B.sc.camera.data.clip_end = 3000

    def anomal(self):
        """Anomalocaris 38 cm; hlava míří doleva k nám"""
        J = ['anomalocaris_mouth_0', 'anomalocaris.001_0', 'anomalocaris.001_0.001']
        kam = (11.0, 9, 15.4) if not self.vysku else (1.5, 34, 27)
        e, O, Q = self.usad(J, kam, math.radians(207), 38, ('anomalocaris_mouth_0',), sklon=0.10, naklon=-0.16, jm='anomal')
        self.zv['anomal'] = (e, O, Q)

    def opab(self):
        """Opabinia 7 cm (i s chobotem); plave doprava, kousek před kamerou"""
        kam = (-8.6, -21, 8.3) if not self.vysku else (-1.2, -17, 8.4)
        e, O, Q = self.usad(['OPABINIA_0'], kam, math.radians(-20), 9.6, (0.42, -0.95), sklon=0.12, naklon=-0.45, jm='opabinia')
        self.zv['opabinia'] = (e, O, Q)

    def mavni(self, jm, f):
        """laloky po stranách těla se vlní odzadu dopředu; f = fáze 0–1"""
        e, O, Q = self.zv[jm]
        A, x0, x1, hrud, sir, vln = dict(anomal=(2.6, -15.0, 6.5, 2.6, 9.0, 0.95), opabinia=(0.42, -4.4, 1.2, 0.45, 1.1, 1.3))[jm]
        s = np.clip((np.abs(Q[:, 1]) - hrud) / (sir - hrud), 0, 1.4)
        k = np.clip((Q[:, 0] - x0) / 2.0, 0, 1) * np.clip((x1 - Q[:, 0]) / 2.0, 0, 1)
        fi = 2 * math.pi * (vln * (Q[:, 0] - x0) / (x1 - x0) - f)
        V = Q.copy()
        V[:, 2] += A * k * s**1.25 * np.sin(fi)
        V[:, 0] += 0.45 * A * k * s * np.cos(fi)
        # tělo se mírně prohýbá, ocas nejvíc
        o = np.clip((x1 - Q[:, 0]) / (x1 - x0), 0, 1.4)
        V[:, 2] += 0.22 * A * o**1.6 * np.sin(2 * math.pi * (0.35 * o + f))
        i = 0
        for q in O:
            m = len(q.data.vertices)
            self.uloz(q, V[i : i + m])
            i += m

    def ostatni(self):
        # Emeraldella (7 cm i s bodcem) leze po dně, Hallucigenia (3 cm) stojí na kameni
        k = 0.52 if self.vysku else 1.0  # na telefonu blíž ke středu
        x, y = -10.8 * k, -12.5 if k == 1 else -15.5  # pod 88 % výšky obrazu je pruh kina s titulky
        self.usad(['Cube_0', 'Cube.001_0', 'Cube.002_0'], (x, y, float(vyska(x, y)) + 1.0), math.radians(-24), 11.0, ('Cube.002_0',), jm='emeraldella')
        x, y = 10.6 * k, -10.5 if k == 1 else -13.0
        v = 4.2 if k == 1 else 3.6
        self.usad(['Hallucigenia_0'], (x, y, float(vyska(x, y)) + 0.4 * v), math.radians(194), v, (0.116, -0.75), jm='hallucigenia')
        self.trilobit()
        for x, y, s, d in ((0.6, -14.5, 2.6, 3.4), (5.6, -8.0, -2.3, 3.0), (-3.4, -6, 0.7, 2.8), (16.5, -11, 2.2, 3.1), (21.5, -4.5, 1.2, 2.7), (-19.5, -6, -0.4, 3.0), (8.8, 0.5, 3.4, 2.8), (-8, 7, 0.2, 2.9), (30, 6, 2.6, 2.8)):
            self.poloz_trilobita(x * k if abs(x) > 6 else x, y, s, d)

    def latky(self):
        M = {s.material for o in self.B.sc.objects if o.type == 'MESH' and o.name != 'hladina' for s in o.material_slots if s.material}
        for m in M:
            if m.name.startswith('anomalocaris'):
                barvi(m, 1.35, 1.25, (1.0, 0.66, 0.44), 0.34, 0.12)
            elif m.name.startswith('opabinia'):
                barvi(m, 1.35, 0.72, (1.0, 0.86, 0.72), 0.36, 0.15)
            elif m.name.startswith('material_4'):
                barvi(m, 1.35, 1.2, (1.0, 0.66, 0.44), 0.38, 0.15)
            elif m.name.startswith(('dno', 'houba')):
                pass
            else:  # sken trilobita: tmavá břidlice → hnědý krunýř
                barvi(m, 0.35, 4.2, (1.0, 0.56, 0.30), 0.27)
            do_vody(m)

    def svet(self, pruhledne):
        """voda ve všech směrech; kamera ji vidí jen v pozadí"""
        w = self.B.sc.world
        n, l = w.node_tree.nodes, w.node_tree.links
        bg = n['Background']
        g, o, m = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeMapRange')
        l.new(g.outputs['Incoming'], o.inputs[0])
        m.inputs['From Min'].default_value, m.inputs['From Max'].default_value = 0.30, -0.62
        l.new(o.outputs['Z'], m.inputs['Value'])
        l.new(prechod(n, l, m.outputs['Result']), bg.inputs['Color'])
        lp, x = n.new('ShaderNodeLightPath'), n.new('ShaderNodeMapRange')
        x.inputs['To Min'].default_value, x.inputs['To Max'].default_value = 1.15, 1.0
        l.new(lp.outputs['Is Camera Ray'], x.inputs['Value'])
        l.new(x.outputs['Result'], bg.inputs['Strength'])

    def rozmer(self, W):
        return (W, round(W * 16 / 9)) if self.vysku else (W, round(W * 9 / 16))

    def kresli(self, out, W, vz, jen=None, vyrez=None):
        B, bpy = self.B, self.bpy
        w, h = self.rozmer(W)
        r = B.sc.render
        if jen:
            e, O, _ = self.zv[jen]
            for q in B.sc.objects:
                if q.type == 'MESH':
                    q.visible_camera = q in O
        r.use_border = r.use_crop_to_border = bool(vyrez)
        if vyrez:
            r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = vyrez[0], vyrez[2], 1 - vyrez[3], 1 - vyrez[1]
        # svět nastaví rendruj, až po něm se dá připojit barva vody; proto vlastní volání
        puv = bpy.ops.render.render
        w0 = bpy.data.worlds.new('w')
        B.sc.world = w0
        w0.use_nodes = True
        self.svet(bool(jen))
        c = B.sc.cycles
        r.engine = 'CYCLES'
        c.device, c.samples, c.use_adaptive_sampling, c.adaptive_threshold = 'CPU', vz, True, 0.02
        c.use_denoising, c.denoiser, c.max_bounces = True, 'OPENIMAGEDENOISE', 5
        c.caustics_reflective = c.caustics_refractive = False
        r.resolution_x, r.resolution_y, r.film_transparent = w, h, bool(jen)
        r.image_settings.file_format, r.image_settings.color_mode = 'PNG', 'RGBA' if jen else 'RGB'
        B.sc.view_settings.view_transform, B.sc.view_settings.look, B.sc.view_settings.exposure = 'AgX', 'AgX - Medium High Contrast', 0.55
        r.filepath, r.threads_mode = out, 'AUTO'
        puv(write_still=True)

    def obrys(self, jm, W, okraj=0.012):
        """obdélník zvířete v obraze přes celé mávnutí (podíly šířky a výšky)"""
        from bpy_extras.object_utils import world_to_camera_view
        from mathutils import Vector

        w, h = self.rozmer(W)
        self.B.sc.render.resolution_x, self.B.sc.render.resolution_y = w, h
        self.bpy.context.view_layer.update()
        e, O, _ = self.zv[jm]
        m, M = [9, 9], [-9, -9]
        for f in np.linspace(0, 1, 8, endpoint=False):
            self.mavni(jm, f)
            for o in O:
                V = self.body(o)[::9]
                T = np.array(e.matrix_world)
                for p in V @ T[:3, :3].T + T[:3, 3]:
                    a = world_to_camera_view(self.B.sc, self.B.sc.camera, Vector(p))
                    m, M = [min(m[0], a.x), min(m[1], 1 - a.y)], [max(M[0], a.x), max(M[1], 1 - a.y)]
        return [m[0] - okraj, m[1] - okraj * 16 / 9, M[0] + okraj, M[1] + okraj * 16 / 9]


def scena(vysku, co):
    S = More(vysku)
    S.kamera()
    S.svetla()
    if co in ('pozadi', 'vse'):
        S.dno()
        S.porost()
        S.ostatni()
        S.anomal()
        S.opab()
        S.mavni('anomal', 0.3), S.mavni('opabinia', 0.6)
        if co == 'pozadi':  # plovoucí zvířata kreslí aplikace; na dně po nich zůstane stín
            for _, O, _ in S.zv.values():
                for q in O:
                    q.visible_camera = False
    else:
        dict(anomal=S.anomal, opabinia=S.opab)[co]()
    S.latky()
    return S


def rybka(slozka, W=260, vz=48, n=12):
    """předek z niti plave doleva; tělo se vlní do strany od hlavy k ocasu (model zivot_breh.rybka)"""
    from zivot_breh import B, rybka as model

    os.makedirs(slozka, exist_ok=True)
    for i in range(n):
        B.cisto()
        f = 2 * math.pi * i / n
        par = model(lambda u: 0.026 * u**1.5 * np.sin(2 * math.pi * 1.15 * u - f))
        par.rotation_euler = (0, 0, math.radians(-24))
        par.location = (-0.128, 0.05, 0)
        B.svetlo('AREA', (-0.5, -0.6, 2.4), (0, 0, 0), 34, (0.80, 1.0, 0.94), 0.8)
        B.svetlo('AREA', (1.4, 1.6, 0.9), (0, 0, 0), 9, (0.30, 0.78, 0.95), 1.2)
        B.svetlo('AREA', (0, -1.2, -1.2), (0, 0, 0), 3.0, (0.55, 0.75, 0.70), 1.4)
        B.kamera((0, -3.0, 0.02), (0, 0, 0.0), 320)
        B.rendruj(f'{slozka}/n{i:02d}.png', W, round(W * 0.42), vz, (0.05, 0.22, 0.28), 0.5, look='AgX - Medium High Contrast')


if __name__ == '__main__':
    a = sys.argv
    vy = 'vysku' in a
    a = [x for x in a if x != 'vysku']
    if a[1] in ('pozadi', 'vse'):
        S = scena(vy, a[1])
        S.kresli(a[2], int(a[3]) if len(a) > 3 else 1920, int(a[4]) if len(a) > 4 else 96)
    elif a[1] == 'zvire':
        jm, sl = a[2], a[3]
        W, vz, n = (int(a[i]) if len(a) > i else v for i, v in ((4, 1920), (5, 64), (6, N)))
        os.makedirs(sl, exist_ok=True)
        S = scena(vy, jm)
        ob = [round(float(x), 5) for x in S.obrys(jm, W)]
        json.dump(dict(vyrez=ob, n=n), open(sl + '/misto.json', 'w'))
        for i in range(n):
            f = f'{sl}/n{i:02d}.png'
            if not os.path.exists(f):
                S.mavni(jm, i / n)
                S.kresli(f, W, vz, jm, ob)
                print(i, flush=True)
    elif a[1] == 'rybka':
        rybka(a[2], *(int(q) for q in a[3:6]))
    else:
        sys.exit(__doc__)

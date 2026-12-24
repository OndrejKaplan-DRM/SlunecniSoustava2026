"""„I kos na zahradě je dinosaurus“ pro P15 (3.2): ranní zeď s listím, kos na uříznuté větvi a jeho stín, který se protáhne v tyranosaura.
python3 -I tools/ilustrace/kos.py zed|kos <výstup.png> [šířka] [vzorků]     zeď bez kosa (neprůhledná), kos s větví (průhledný)
python3 -I tools/ilustrace/kos.py stin [složka na kontrolu]       stín: 16 kroků od kosa k tyranosaurovi → dist/obr/p15_stin_kosa.webp, src/data/kos.json
python3 -I tools/ilustrace/kos.py rano <zeď.png> <výstup.png>                 zeď do teplého ranního světla (před uložením)
Pták je 3D sken špačka (Virtual Museums of Małopolska, CC0): na kosa je přebarvený do černa, má žlutý zobák a kroužek kolem oka,
delší ocas a kratší, silnější zobák. Větev Shrub 04 (Rico Cilliers, Poly Haven, CC0), omítka Poly Haven (CC0), obrys tyranosaura PhyloPic
(src/data/siluety.json). Jednotka = 1 m. Kamera hledí podél +x, vlevo v obraze je +y."""
import json
import math
import os
import sys

import cv2
import numpy as np

KDE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(KDE, '..', 'postavy'))
GLB = '/tmp/predlohy/glb/2aefae6ec2e84abe83d4710c47515c85.glb'
TEX, KER = os.environ.get('KTEX', '/tmp/hl/ks/tex'), '/tmp/ph/shrub_04/shrub_04.gltf'
ZED = 0.42  # zeď za ptákem
CIL, OD, F = (0.10, 0.212), 1.55, 87  # střed obrazu (y, z), vzdálenost kamery, ohnisko
AZ, EL = math.radians(41), math.radians(6.5)  # slunce: nízko, zprava zpředu
SVETLO = np.array([math.cos(EL) * math.cos(AZ), math.cos(EL) * math.sin(AZ), -math.sin(EL)])
# místa na skenu špačka: špička a osa zobáku, střed oka
SPICKA, OSA, OKO = np.array([0.0515, 0.0743, 0.3071]), np.array([0.7148, 0.6956, -0.0716]), np.array([0.0271, 0.0378, 0.3072])
P0, DO = np.array([-0.075, 0.188]), np.array([-0.70, -0.714])  # začátek a směr ocasu v (y, z)


def hl(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def uprav(V):
    """ze špačka kos: zobák kratší a silnější, hlava otočená víc do profilu, delší ocas, celý pták zrcadlově (na kameru okem).
    Vrací nové body a masky: zobák, oko, kroužek kolem oka (počítané na původním skenu)"""
    V = V.copy()
    r = V - SPICKA
    t = -r @ OSA
    rad = r + t[:, None] * OSA
    d = np.linalg.norm(rad, axis=1)
    zob = hl((0.0206 - 0.5 * rad[:, 2] - t) / 0.0012) * hl((0.0022 + 0.19 * np.maximum(t, 0) - d) / 0.0008) * (V[:, 2] > 0.29)
    e = np.linalg.norm(V - OKO, axis=1)
    oko = hl((0.00250 - e) / 0.00020)
    krouzek = hl((0.00335 - e) / 0.00030) * (1 - oko)
    k = (hl((0.020 - t) / 0.006) * (d < 0.012))[:, None]
    V = V - OSA * (0.020 - t)[:, None] * 0.13 * k + rad * 0.12 * k
    # hlava kolem svislé osy
    w = hl(((V[:, 1] - 0.012) * 0.55 + (V[:, 2] - 0.272) * 0.83 + 0.006) / 0.024) * math.radians(33)
    x, y = V[:, 0] - 0.012, V[:, 1] - 0.030
    V[:, 0], V[:, 1] = 0.012 + x * np.cos(w) - y * np.sin(w), 0.030 + x * np.sin(w) + y * np.cos(w)
    y, z = V[:, 1], V[:, 2]
    s = (y - P0[0]) * DO[0] + (z - P0[1]) * DO[1]
    n = (y - P0[0]) * DO[1] - (z - P0[1]) * DO[0]
    w = hl(s / 0.014) * hl((0.019 - n) / 0.008) * hl((n + 0.030) / 0.010) * (s > 0)
    V[:, 1] += DO[0] * s * 1.05 * w
    V[:, 2] += DO[1] * s * 1.05 * w
    V[:, 0] *= -1
    return V, zob, oko, krouzek


class Zahrada:
    def __init__(self):
        import blender_ruce as B

        self.B, self.bpy = B, B.bpy
        B.cisto()

    def ptak(self):
        bpy = self.bpy
        bpy.ops.import_scene.gltf(filepath=GLB)
        M = [o for o in bpy.data.objects if o.type == 'MESH']
        bpy.context.view_layer.objects.active = M[0]
        for o in bpy.data.objects:
            o.select_set(o.type == 'MESH')
        bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active
        bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
        bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
        import bmesh

        bm = bmesh.new()
        bm.from_mesh(o.data)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < 0.0235], context='VERTS')  # bez dřevěného podstavce
        bm.to_mesh(o.data)
        bm.free()
        V = np.empty(len(o.data.vertices) * 3, np.float32)
        o.data.vertices.foreach_get('co', V)
        V, *self.masky = uprav(V.reshape(-1, 3).astype(float))
        o.data.vertices.foreach_set('co', V.astype(np.float32).ravel())
        o.data.flip_normals()
        o.data.update()
        self.o, self.V = o, V
        return o

    def cerny(self):
        """barvy: tělo černé (kresba špačka zbude jen jako náznak pírek), zobák a oční kroužek žluté, větev původní"""
        o = self.o
        V = self.V
        y, z = V[:, 1], V[:, 2]
        zob, oko, krouzek = self.masky
        vet = hl((0.158 - z) / 0.004) * (y > -0.055)
        a = o.data.color_attributes.new('cast', 'FLOAT_COLOR', 'POINT')
        C = np.ones((len(V), 4), np.float32)
        C[:, 0], C[:, 1], C[:, 2] = np.maximum(zob, 0.92 * krouzek), vet, oko
        a.data.foreach_set('color', C.ravel())
        m = o.data.materials[0]
        n, l = m.node_tree.nodes, m.node_tree.links
        b = n['Principled BSDF'] if 'Principled BSDF' in n else next(q for q in n if q.type == 'BSDF_PRINCIPLED')
        zdroj = b.inputs['Base Color'].links[0].from_socket
        at, se, bw, mr, cr = (n.new(t) for t in ('ShaderNodeAttribute', 'ShaderNodeSeparateColor', 'ShaderNodeRGBToBW', 'ShaderNodeMapRange', 'ShaderNodeCombineColor'))
        at.attribute_name = 'cast'
        l.new(at.outputs['Color'], se.inputs[0])
        l.new(zdroj, bw.inputs[0])
        l.new(bw.outputs[0], mr.inputs['Value'])
        mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value = 0.0, 0.55
        mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = 0.005, 0.019
        for i, k in enumerate((1.0, 0.98, 1.04)):
            q = n.new('ShaderNodeMath')
            q.operation = 'MULTIPLY'
            q.inputs[1].default_value = k
            l.new(mr.outputs[0], q.inputs[0])
            l.new(q.outputs[0], cr.inputs[i])

        def mix(f, a_, b_):
            q = n.new('ShaderNodeMix')
            q.data_type = 'RGBA'
            l.new(f, q.inputs['Factor'])
            for k, v in ((6, a_), (7, b_)):
                if isinstance(v, tuple):
                    q.inputs[k].default_value = (*v, 1)
                else:
                    l.new(v, q.inputs[k])
            return q.outputs[2]

        c = mix(se.outputs[1], cr.outputs[0], zdroj)
        c = mix(se.outputs[0], c, (0.62, 0.235, 0.002))
        c = mix(se.outputs[2], c, (0.004, 0.003, 0.003))
        for q in list(b.inputs['Base Color'].links):
            l.remove(q)
        l.new(c, b.inputs['Base Color'])
        for jm, h in (('Roughness', 0.46), ('Metallic', 0.0), ('Specular IOR Level', 0.34), ('Specular Tint', (1, 1, 1, 1)), ('IOR', 1.5)):
            for q in list(b.inputs[jm].links):
                l.remove(q)
            b.inputs[jm].default_value = h
        q = n.new('ShaderNodeMapRange')  # oko lesklé, peří matné
        q.inputs['To Min'].default_value, q.inputs['To Max'].default_value = 0.46, 0.04
        l.new(se.outputs[2], q.inputs['Value'])
        l.new(q.outputs[0], b.inputs['Roughness'])

    def zed(self, kamera):
        bpy = self.bpy
        bpy.ops.mesh.primitive_plane_add(size=3.2, location=(ZED, 0.1, 0.2), rotation=(0, -math.pi / 2, 0))
        o = bpy.context.active_object
        m = bpy.data.materials.new('omitka')
        m.use_nodes = True
        n, l = m.node_tree.nodes, m.node_tree.links
        b = n['Principled BSDF']
        jm = os.environ.get('OMITKA', 'white_plaster_02')
        g, mp = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (3.2 / 0.95,) * 3
        l.new(g.outputs['UV'], mp.inputs[0])

        def tex(f, data=True):
            t = n.new('ShaderNodeTexImage')
            t.image = bpy.data.images.load(f'{TEX}/{jm}_{f}.jpg')
            if data:
                t.image.colorspace_settings.name = 'Non-Color'
            l.new(mp.outputs[0], t.inputs[0])
            return t.outputs[0]

        hs = n.new('ShaderNodeHueSaturation')
        hs.inputs['Saturation'].default_value, hs.inputs['Value'].default_value = 0.85, 1.12
        l.new(tex('diff', False), hs.inputs['Color'])
        l.new(hs.outputs[0], b.inputs['Base Color'])
        b.inputs['Roughness'].default_value = 0.9
        nm, bu = n.new('ShaderNodeNormalMap'), n.new('ShaderNodeBump')
        nm.inputs['Strength'].default_value = 1.6
        l.new(tex('nor'), nm.inputs['Color'])
        bu.inputs['Distance'].default_value, bu.inputs['Strength'].default_value = 0.012, 0.9
        l.new(tex('disp'), bu.inputs['Height'])
        l.new(nm.outputs[0], bu.inputs['Normal'])
        l.new(bu.outputs[0], b.inputs['Normal'])
        o.data.materials.append(m)
        o.visible_camera = kamera
        return o

    def listi(self, kamera):
        """větvičky v pravém horním rohu mezi ptákem a zdí a jejich stín na zdi"""
        bpy = self.bpy
        pred = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=KER)
        k = [o for o in set(bpy.data.objects) - pred if o.type == 'MESH'][0]
        me = k.data
        for q in set(bpy.data.objects) - pred:
            q.hide_render = True
        S = []
        for (x, y, z), rx, ry, rz, s in LISTI:
            q = bpy.data.objects.new('list', me)
            self.B.sc.collection.objects.link(q)
            q.location, q.rotation_euler, q.scale = (x, y, z), (rx, ry, rz), (s, s, s)
            q.visible_camera = kamera
            S.append(q)
        return S

    def svetla(self):
        s = self.B.svetlo
        d = SVETLO * -3
        s('SUN', tuple(d), (0, 0, 0), 7.4, (1.0, 0.66, 0.34), 0.0095)
        s('AREA', (-1.4, -0.5, 1.9), (0.1, 0.1, 0.2), 9.0, (0.62, 0.76, 1.0), 1.8)

    def kamera(self, clona):
        y, z = CIL
        self.B.kamera((-OD, y, z), (0.2, y, z), F, clona, OD - 0.005)


LISTI = [((0.20, -0.30, 0.47), 2.3, 0.0, 1.57, 0.72), ((0.12, -0.22, 0.50), 2.7, 0.2, 1.2, 0.66), ((0.26, -0.10, 0.52), 3.0, 0.1, 1.8, 0.60), ((-0.10, -0.62, 0.40), 2.4, 0.1, 1.4, 0.75)]


def obraz(co, out, W, vz):
    S = Zahrada()
    B = S.B
    H = round(W * 9 / 16)
    if co == 'zed':
        S.ptak()
        # na zeď padá jen stín větve; stín ptáka kreslí aplikace
        import bmesh

        bm = bmesh.new()
        bm.from_mesh(S.o.data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 0.1575 or v.co.y < -0.05], context='VERTS')
        bm.to_mesh(S.o.data)
        bm.free()
        S.o.visible_camera = False
        S.zed(True)
        S.listi(True)
        S.svetla()
        S.kamera(11)
    else:
        S.ptak()
        S.cerny()
        S.zed(False)
        S.listi(False)
        S.svetla()
        # obrys zezadu, ať se černý pták od stínu oddělí
        B.svetlo('AREA', (0.35, -0.55, 0.75), (0, 0, 0.24), 2.4, (1.0, 0.80, 0.55), 0.25)
        S.kamera(32)
    if os.environ.get('VYREZ'):
        a, b, c, d = map(float, os.environ['VYREZ'].split(','))
        r = B.sc.render
        r.use_border = r.use_crop_to_border = True
        r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = a, c, 1 - d, 1 - b
    B.rendruj(out, W, H, vz, (0.55, 0.70, 1.0), 0.42, pruhledne=co == 'kos', expozice=0.12, look='AgX - Medium High Contrast')


def rano(vstup, vystup):
    """zeď po vykreslení: teplé ranní světlo zprava, vlevo chladnější, větší kontrast"""
    a = cv2.imread(vstup)[..., ::-1].astype(np.float32) / 255
    h, w = a.shape[:2]
    x = np.linspace(0, 1, w, dtype=np.float32)[None, :, None]
    y = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    s = np.clip(0.25 + 0.95 * x - 0.35 * y, 0, 1)
    a = a * (1 - s) * np.array([0.99, 0.95, 0.88], np.float32) + a * s * np.array([1.22, 1.03, 0.76], np.float32)
    j = a.mean(-1, keepdims=True)
    a = np.clip(j + (a - j) * 1.12, 0, 1)
    a = a + 0.30 * (a * a * (3 - 2 * a) - a)
    cv2.imwrite(vystup, (np.clip(a, 0, 1)[..., ::-1] * 255 + 0.5).astype(np.uint8))


def obrys_trex(w, h):
    """maska tyranosaura z PhyloPic (cesta jen z relativních úseček), hledí vlevo"""
    d = json.load(open(os.path.join(KDE, '..', '..', 'src', 'data', 'siluety.json')))['trex']
    P, x, y = [], 0.0, 0.0
    import re

    for pis, cisla in re.findall(r'([MmLlZz])([^MmLlZz]*)', d['d']):
        c = [float(q) for q in re.findall(r'-?\d+(?:\.\d+)?', cisla)]
        for i in range(0, len(c) - 1, 2):
            if pis == 'M' and i == 0:
                x, y = c[0], c[1]
                P.append([])
            else:
                x, y = (c[i], c[i + 1]) if pis in 'ML' else (x + c[i], y + c[i + 1])
            P[-1].append((x, y))
    A = np.concatenate([np.array(p) for p in P])
    lo, hi = A.min(0), A.max(0)
    k = min(w / (hi[0] - lo[0]), h / (hi[1] - lo[1]))
    m = np.zeros((h, w), np.uint8)
    Q = [np.round(((np.array(p) - lo) * k + ((w - (hi[0] - lo[0]) * k) / 2, h - (hi[1] - lo[1]) * k)) * 16).astype(np.int32) for p in P]
    cv2.fillPoly(m, Q, 255, cv2.LINE_AA, 4)
    return m


def obraz_bodu(y, z, x):
    """poloha bodu v obraze (0–1, shora) pro kameru obrazu"""
    s = 36 / F * (x + OD)
    return 0.5 - (y - CIL[0]) / s, 0.5 - (z - CIL[1]) / (s * 9 / 16)


# stejná místa na těle: kos (y, z v metrech) a tyranosaurus (body na plátně 520 × 300, hledí vlevo)
STIN = (98, 96, 116)  # barva stínu na omítce (násobí se): modravý od oblohy
KOTVY = (
    ((0.0860, 0.3070), (2, 172)),  # špička zobáku, čenich
    ((0.0360, 0.3195), (62, 146)),  # temeno
    ((0.0400, 0.2870), (74, 196)),  # hrdlo
    ((0.0140, 0.2960), (106, 159)),  # týl
    ((0.0280, 0.2380), (122, 222)),  # hruď
    ((-0.0350, 0.2520), (200, 146)),  # hřbet
    ((-0.0200, 0.1950), (195, 235)),  # břicho
    ((-0.0800, 0.1900), (290, 190)),  # kořen ocasu
    ((-0.1525, 0.1097), (517, 203)),  # špička ocasu
    ((0.0200, 0.1580), (142, 297)),  # prsty
    ((-0.0050, 0.1560), (272, 297)),  # druhá noha
)


def posun(P, Q, W, H):
    """pro každý bod plátna, kde leží v předloze: klouzavá afinní proměna (moving least squares) z bodů P na body Q"""
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    v = np.stack([x, y], -1)[..., None, :]
    w = 1 / (((P - v) ** 2).sum(-1) + 4.0) ** 1.1
    w /= w.sum(-1, keepdims=True)
    p0, q0 = (w[..., None] * P).sum(-2), (w[..., None] * Q).sum(-2)
    p, q = P - p0[..., None, :], Q - q0[..., None, :]
    A = np.einsum('...i,...ij,...ik->...jk', w, p, p) + np.eye(2) * 1e-3
    B = np.einsum('...i,...ij,...ik->...jk', w, p, q)
    M = np.linalg.solve(A, B)
    return np.einsum('...j,...jk->...k', v[..., 0, :] - p0, M) + q0


def stin(slozka, N=16, W=520, HM=300):
    """stín ptáka na zdi a jeho proměna: obě siluety se ohýbají k sobě podle stejných míst na těle a mísí se vzdálenost k obrysu"""
    os.makedirs(slozka, exist_ok=True)
    S = Zahrada()
    S.ptak()
    V = S.V[(S.V[:, 2] > 0.1575) | (S.V[:, 1] < -0.05)]
    # tvar přesně zboku, ať je vidět zobák; posunutí stínu na zdi podle slunce
    dy, dz = SVETLO[1] / SVETLO[0] * ZED, SVETLO[2] / SVETLO[0] * ZED
    y, z = V[:, 1], V[:, 2]
    K = 2600  # bodů na metr
    y0, y1, z0, z1 = y.min(), y.max(), z.min(), z.max()
    m = np.zeros((int((z1 - z0) * K) + 3, int((y1 - y0) * K) + 3), np.uint8)
    m[((z1 - z) * K).astype(int) + 1, ((y1 - y) * K).astype(int) + 1] = 255
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    # prsty objímají větev a chybějí mezi patou a špičkou: doplnit
    b = lambda a_, c_: (int((y1 - a_) * K) + 1, int((z1 - c_) * K) + 1)
    cv2.line(m, b(-0.004, 0.1595), b(0.022, 0.1590), 255, 8, cv2.LINE_AA)
    u0, v0 = obraz_bodu(y1 + dy, z1 + dz, ZED)
    u1, v1 = obraz_bodu(y0 + dy, z0 + dz, ZED)
    k = HM * 0.96 / m.shape[0]
    a = cv2.resize(m, None, fx=k, fy=k, interpolation=cv2.INTER_AREA)
    A = np.zeros((HM, W), np.uint8)
    x0, h0 = (W - a.shape[1]) // 2, HM - a.shape[0]
    A[h0:, x0 : x0 + a.shape[1]] = a
    T = cv2.flip(obrys_trex(W, HM), 1)
    Pb = np.array([(x0 + (y1 - p[0]) * K * k, h0 + (z1 - p[1]) * K * k) for p, _ in KOTVY], np.float32)
    Pt = np.array([q for _, q in KOTVY], np.float32)
    sdf = lambda q: cv2.distanceTransform((q > 127).astype(np.uint8), cv2.DIST_L2, 5) - cv2.distanceTransform((q <= 127).astype(np.uint8), cv2.DIST_L2, 5)
    L, OKR = [], 14  # okraj, do kterého se rozplyne polostín
    for i in range(N):
        u = i / (N - 1)
        C = (1 - u) * Pb + u * Pt
        o = []
        for zdroj, P in ((A, Pb), (T, Pt)):
            f = posun(C, P, W, HM).astype(np.float32)
            o.append(sdf(cv2.remap(zdroj, f[..., 0], f[..., 1], cv2.INTER_LINEAR, borderValue=0)))
        h = float(hl(u))
        q = (np.clip(((1 - h) * o[0] + h * o[1]) / 1.6 + 0.5, 0, 1) * 255).astype(np.uint8)
        cv2.imwrite(f'{slozka}/n{i:02d}.png', q)
        # slunce není bod: okraj stínu je měkký; zvětšený stín má v archu menší rozostření
        L.append(cv2.GaussianBlur(cv2.copyMakeBorder(q, OKR, OKR, OKR, OKR, cv2.BORDER_CONSTANT), (0, 0), 2.6 - 0.9 * u))
    from PIL import Image

    w, h, sl = W + 2 * OKR, HM + 2 * OKR, 4
    arch = np.zeros((h * -(-N // sl), w * sl, 4), np.uint8)
    arch[..., :3] = STIN
    for i, q in enumerate(L):
        arch[i // sl * h : (i // sl + 1) * h, i % sl * w : (i % sl + 1) * w, 3] = q
    R_ = os.path.join(KDE, '..', '..')
    f = os.path.join(R_, 'dist', 'obr', 'p15_stin_kosa.webp')
    Image.fromarray(arch).save(f, quality=70, alpha_quality=70, method=6)
    r4 = lambda *a_: [round(float(q), 4) for q in a_]
    # ptak = obdélník stínu ptáka v obraze zdi; plocha = týž obdélník ve snímku archu; trex = totéž pro tyranosaura
    ram = lambda a_, b_, c_, d_: r4((a_ + OKR) / w, (b_ + OKR) / h, (c_ + OKR) / w, (d_ + OKR) / h)
    ty, tx = np.where(T > 127)
    d = {'n': N, 'sl': sl, 'w': w, 'h': h, 'ptak': r4(u0, v0, u1, v1), 'plocha': ram(x0, h0, x0 + a.shape[1], HM), 'trex': ram(tx.min(), ty.min(), tx.max() + 1, ty.max() + 1)}
    json.dump(d, open(os.path.join(R_, 'src', 'data', 'kos.json'), 'w'), separators=(',', ':'))
    print(d, os.path.getsize(f), 'B')


if __name__ == '__main__':
    co, out, *z = (sys.argv[1:] + [''])[: max(2, len(sys.argv) - 1)]
    if co == 'rano':
        rano(out, z[0])
    elif co == 'stin':
        stin(out if out else '/tmp/kos_stin')
    else:
        obraz(co, out, int(z[0]) if z else 1920, int(z[1]) if len(z) > 1 else 48)

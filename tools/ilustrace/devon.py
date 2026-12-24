"""Ryba s nohama pro P15 „Dvacátého prvního prosince“ (3.2): zarostlá mělčina devonské řeky a Acanthostega v Cycles.
python3 -I tools/ilustrace/devon.py telo                                       jednou: tvar zvířete do /tmp/hl/dv/telo.npz
python3 -I tools/ilustrace/devon.py obraz <výstup.png> [šířka] [vzorků] [vysku]
python3 -I tools/ilustrace/devon.py pas ocas|hlava <složka> [šířka obrazu] [vzorků] [počet snímků] [vysku]
    výřez téhož obrazu, ve kterém se hýbe jen ocas, nebo dýchá hrdlo; okraj výřezu na obraz přesně navazuje
python3 -I tools/ilustrace/zabal_pas.py <složka> p15_devon_ocas 84             snímky → dist/obr/ a src/data/ilustrace.json
Předloha: sken velemloka japonského (Darwinovo muzeum Moskva, CC BY 4.0) – má podobnou hlavu, tělo i chůzi po dně. Podle zkamenělin
je upravený: osm prstů na noze a blána mezi nimi (Coates a Clack 1990), dlouhý ocas s ploutví, oči nahoře na hlavě, délka asi 60 cm.
Barvu nikdo nezná. Kmeny a kořeny Poly Haven (CC0), dno coral_mud_01 (CC0). Jednotka = 1 cm."""
import json
import math
import os
import sys

import cv2
import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'postavy'))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kambrium as K  # noqa: E402  (dno, kaustika)

GLB = os.environ.get('GLB', '/tmp/predlohy/glb')
PH = os.environ.get('PH', '/tmp/ph')
DV = os.environ.get('DV', '/tmp/hl/dv')
MLOK = 'e43652edad5845b1862434a961088950'
MLHA = float(os.environ.get('MLHA', 170))  # cm: na jaké délce voda zakryje 63 % obrazu
HLADINA = 33.0
PLOCHO = 0.5  # říční dno je plošší než mořské
MERITKO = 0.80


# ---------- tvar zvířete ----------
def tlapa(zap, d, n, m=1.0):
    """osm prstů ve vějíři s blánou: zap = zápěstí, d = směr nohy, n = hřbet tlapy; vrátí síť (V, F)"""
    from skimage.measure import marching_cubes

    d = np.asarray(d, float) / np.linalg.norm(d)
    n = np.asarray(n, float)
    n = n - d * (n @ d)
    n /= np.linalg.norm(n)
    s = np.cross(n, d)
    h = 0.07
    ax = [np.arange(-2.6, 6.4, h), np.arange(-5.0, 5.0, h), np.arange(-1.9, 1.7, h)]
    X, Y, Z = np.meshgrid(*ax, indexing='ij')
    P = np.stack([X, Y, Z], -1)

    def kapsle(a, b, r0, r1):
        a, b = np.asarray(a, float), np.asarray(b, float)
        ab = b - a
        t = np.clip(((P - a) @ ab) / (ab @ ab), 0, 1)
        return np.linalg.norm(P - a - t[..., None] * ab, axis=-1) - (r0 + (r1 - r0) * t)

    def spoj(a, b, k):
        q = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
        return b * (1 - q) + a * q - k * q * (1 - q)

    # hřbet tlapy a zápěstí, které zapadne do nohy
    D = np.sqrt((X - 0.7) ** 2 / 1.75**2 + Y**2 / 1.75**2 + Z**2 / 0.62**2) - 1
    D = D * 0.62
    D = spoj(D, kapsle((-2.2, 0, 0.1), (0.4, 0, 0.05), 1.15, 0.85), 0.5)
    uh = np.radians(np.linspace(-68, 64, 8))
    L = np.array([1.9, 2.6, 3.05, 3.3, 3.35, 3.15, 2.7, 2.0])
    r = np.random.default_rng(8)
    pr = []
    for a, l in zip(uh, L):
        a = a + r.normal(0, 0.03)
        w = np.array([math.cos(a), math.sin(a), 0])
        z0 = np.array([0.7, 0, 0]) + w * 1.15
        # prst se prohne přes hranu kmene: tři články
        p = [z0, z0 + w * l * 0.42 + [0, 0, 0.14], z0 + w * l * 0.75 + [0, 0, 0.02], z0 + w * l + [0, 0, -0.42]]
        pr.append(p)
        for (q0, q1), (r0, r1) in zip(zip(p[:-1], p[1:]), ((0.40, 0.36), (0.36, 0.31), (0.31, 0.22))):
            D = spoj(D, kapsle(q0, q1, r0, r1), 0.16)
    # blána mezi prsty do poloviny jejich délky
    for a, b in zip(pr[:-1], pr[1:]):
        for t in np.linspace(0.0, 1.0, 9):
            u = lambda p: p[0] * (1 - t) + (p[0] + (p[2] - p[0]) * 0.62) * t
            D = np.minimum(D, kapsle(u(a), u(b), 0.13, 0.13))
    V, F, _, _ = marching_cubes(D, 0, spacing=(h, h, h))
    V = V + [ax[0][0], ax[1][0], ax[2][0]]
    return np.asarray(zap) + m * (V[:, :1] * d + V[:, 1:2] * s + V[:, 2:] * n), F[:, ::-1]


def telo():
    """sken → ocas s ploutví, osmiprsté tlapy, oči; jedna uzavřená síť a barva z fotografie skenu"""
    import blender_ruce as B
    import bpy
    from scipy.spatial import cKDTree

    os.makedirs(DV, exist_ok=True)
    B.cisto()
    bpy.ops.import_scene.gltf(filepath=f'{GLB}/{MLOK}.glb')
    bpy.context.view_layer.update()
    V, F, C, k = [], [], [], 0
    for o in [q for q in bpy.data.objects if q.type == 'MESH']:
        me, M = o.data, np.array(o.matrix_world)
        v = np.empty(len(me.vertices) * 3, np.float32)
        me.vertices.foreach_get('co', v)
        v = v.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
        me.calc_loop_triangles()
        f = np.empty(len(me.loop_triangles) * 3, np.int32)
        me.loop_triangles.foreach_get('vertices', f)
        uv = np.empty(len(me.loops) * 2, np.float32)
        me.uv_layers.active.data.foreach_get('uv', uv)
        vi = np.empty(len(me.loops), np.int32)
        me.loops.foreach_get('vertex_index', vi)
        t = next(x for x in me.materials[0].node_tree.nodes if x.type == 'TEX_IMAGE' and x.image.colorspace_settings.name == 'sRGB').image
        px = np.empty(t.size[0] * t.size[1] * t.channels, np.float32)
        t.pixels.foreach_get(px)
        px = px.reshape(t.size[1], t.size[0], t.channels)[..., :3]
        uv = uv.reshape(-1, 2) % 1
        c = np.zeros((len(v), 3), np.float32)
        c[vi] = px[(uv[:, 1] * (px.shape[0] - 1)).astype(int), (uv[:, 0] * (px.shape[1] - 1)).astype(int)]
        V.append(v / 10), F.append(f.reshape(-1, 3) + k), C.append(c)
        k += len(v)
    V, F, C = np.vstack(V), np.vstack(F), np.vstack(C)
    # tlapky na bližší straně pryč, nahradí je osm prstů
    NOHY = [((-27.4, -81.6, 0.7), (-0.80, -0.62, -0.16), (-0.18, -0.42, 0.89), 4.9, 1.0), ((5.9, -81.8, -0.4), (-0.16, -0.95, -0.24), (0.10, -0.34, 0.93), 5.2, 1.0)]
    ven = np.zeros(len(V), bool)
    for z, d, n, r, _ in NOHY:
        q = V - z
        ven |= (q @ (np.array(d) / np.linalg.norm(d)) > 0.2) & (np.linalg.norm(q, axis=1) < r) & (V[:, 1] < z[1] + 2.6)
    F = F[~ven[F].any(1)]
    V0, C0 = V, C  # barvu dá nejbližší bod původního skenu
    # sken je otevřený (ležel na břiše) a na okrajích roztřepený: uzavřít ho hladkou plochou
    import pymeshlab

    ms = pymeshlab.MeshSet()
    ms.add_mesh(pymeshlab.Mesh(V, F))
    ms.meshing_remove_unreferenced_vertices()
    ms.compute_normal_per_vertex()
    ms.generate_surface_reconstruction_screened_poisson(depth=9, samplespernode=2.0, pointweight=3.0, preclean=True)
    V, F = ms.current_mesh().vertex_matrix().astype(np.float64), ms.current_mesh().face_matrix()
    print('uzavřený sken', V.shape, F.shape, V.min(0).round(1), V.max(0).round(1), flush=True)
    puv = cKDTree(V0[~ven]).query(V)[1]  # který bod skenu patří ke kterému bodu uzavřené plochy
    # ocas: delší, vysoký a tenký, s ploutví
    x0, x1 = 13.0, V[:, 0].max()
    t = np.clip((V[:, 0] - x0) / (x1 - x0), 0, 1)
    xs = np.linspace(x0, x1, 40)
    zs = np.array([np.median(V[np.abs(V[:, 0] - x) < 0.5][:, 2]) for x in xs])
    zs = np.convolve(np.pad(zs, 4, 'edge'), np.ones(9) / 9, 'valid')
    ys = np.array([np.median(V[np.abs(V[:, 0] - x) < 0.5][:, 1]) for x in xs])
    ys = np.convolve(np.pad(ys, 4, 'edge'), np.ones(9) / 9, 'valid')
    zc, yc = np.interp(V[:, 0], xs, zs), np.interp(V[:, 0], xs, ys)
    e = np.clip(np.sin(np.pi * 0.97 * t**0.8), 0, 1) ** 0.7
    V[:, 2] = np.where(t > 0, zc + (V[:, 2] - zc) * (1 + 0.80 * e) * (1 - 0.50 * t**2.2), V[:, 2])
    V[:, 1] = np.where(t > 0, yc + (V[:, 1] - yc) * (1 - 0.35 * t) - (yc - ys[0]) * 0.55 * t, V[:, 1])
    V[:, 0] = np.where(t > 0, x0 + (V[:, 0] - x0) * (1 + 0.62 * t), V[:, 0])
    dily = [(V, F)] + [tlapa(z, d, n, m) for z, d, n, _, m in NOHY]
    # oči: kopeček kůže na temeni a v něm koule
    strom = cKDTree(V[:, :2])
    OCI = []
    for sy in (-1, 1):
        x, y = -36.6, -71.8 + sy * 2.15
        z = V[strom.query_ball_point((x, y), 0.35)][:, 2].max()
        OCI.append((x, y + sy * 0.12, z + 0.05))
        u, w = np.mgrid[0 : 2 * math.pi : 41j, 0 : math.pi : 21j]
        q = np.stack([np.cos(u) * np.sin(w) * 1.55, np.sin(u) * np.sin(w) * 1.25, np.cos(w) * 1.02], -1).reshape(-1, 3) + (x + 0.15, y, z - 0.28)
        i = np.arange(41 * 21).reshape(41, 21)
        f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
        dily.append((q, np.vstack([f[:, [0, 1, 2]], f[:, [0, 2, 3]]])))
    VV, FF, k = [], [], 0
    for v, f in dily:
        VV.append(v), FF.append(f + k)
        k += len(v)
    VV, FF = np.vstack(VV), np.vstack(FF)
    me = bpy.data.meshes.new('telo')
    me.vertices.add(len(VV)), me.vertices.foreach_set('co', VV.astype(np.float32).ravel())
    me.loops.add(FF.size), me.loops.foreach_set('vertex_index', FF.astype(np.int32).ravel())
    me.polygons.add(len(FF)), me.polygons.foreach_set('loop_start', np.arange(0, FF.size, 3, dtype=np.int32))
    me.update()
    me.validate()
    o = bpy.data.objects.new('telo', me)
    B.sc.collection.objects.link(o)
    r = o.modifiers.new('r', 'REMESH')
    r.mode, r.voxel_size, r.use_smooth_shade = 'VOXEL', 0.115, True
    s = o.modifiers.new('s', 'SMOOTH')
    s.factor, s.iterations = 0.5, 5
    w = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    P = np.empty(len(w.vertices) * 3, np.float32)
    w.vertices.foreach_get('co', P)
    P = P.reshape(-1, 3)
    w.calc_loop_triangles()
    T = np.empty(len(w.loop_triangles) * 3, np.int32)
    w.loop_triangles.foreach_get('vertices', T)
    T = T.reshape(-1, 3)
    # jen největší souvislý kus: drobné odštěpky okraje skenu pryč
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components

    n, je = connected_components(coo_matrix((np.ones(len(T) * 2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), shape=(len(P),) * 2), directed=False)
    nej = np.bincount(je).argmax()
    drz = je == nej
    nov = np.cumsum(drz) - 1
    T = nov[T[drz[T].all(1)]]
    P = P[drz]
    _, i = cKDTree(V).query(P, k=5)
    B_ = C0[~ven][puv[i]].mean(1)
    np.savez_compressed(DV + '/telo.npz', V=P, F=T, C=B_, oci=np.array(OCI), dlane=np.array([z for z, *_ in NOHY]))
    print('tělo', P.shape, T.shape, 'kusů', n, 'meze', P.min(0).round(1), P.max(0).round(1))


# ---------- voda ----------
def prechod(n, l, hod):
    """barva vody podle směru: dole temná zeleň, k hladině zlatozelené světlo"""
    c = n.new('ShaderNodeValToRGB')
    e = c.color_ramp.elements
    e[0].position, e[0].color = 0.0, (0.0045, 0.0165, 0.0095, 1)
    e[1].position, e[1].color = 1.0, (0.42, 0.56, 0.22, 1)
    for p, b in ((0.30, (0.0135, 0.050, 0.027, 1)), (0.50, (0.040, 0.128, 0.062, 1)), (0.72, (0.125, 0.285, 0.115, 1))):
        q = e.new(p)
        q.color = b
    l.new(hod, c.inputs['Fac'])
    return c.outputs['Color']


def smer(n, l):
    g, o, m = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeMapRange')
    l.new(g.outputs['Incoming'], o.inputs[0])
    m.inputs['From Min'].default_value, m.inputs['From Max'].default_value = 0.34, -0.42
    l.new(o.outputs['Z'], m.inputs['Value'])
    return prechod(n, l, m.outputs['Result'])


def do_vody(m, delka=None):
    """látka se s délkou pohledu ztrácí v barvě vody; platí i pro to, co se odráží na hladině"""
    n, l = m.node_tree.nodes, m.node_tree.links
    out = next(x for x in n if x.type == 'OUTPUT_MATERIAL' and x.is_active_output)
    pov = out.inputs['Surface'].links[0].from_socket
    kam, q, x = n.new('ShaderNodeCameraData'), n.new('ShaderNodeMath'), n.new('ShaderNodeMath')
    q.operation, q.inputs[1].default_value, x.operation = 'DIVIDE', -(delka or MLHA), 'EXPONENT'
    l.new(kam.outputs['View Distance'], q.inputs[0])
    l.new(q.outputs[0], x.inputs[0])
    lp, inv, ne, nas = (n.new(k) for k in ('ShaderNodeLightPath', 'ShaderNodeMath', 'ShaderNodeMath', 'ShaderNodeMath'))
    inv.operation, inv.inputs[0].default_value = 'SUBTRACT', 1.0
    l.new(x.outputs[0], inv.inputs[1])
    ne.operation, ne.inputs[0].default_value = 'SUBTRACT', 1.0
    l.new(lp.outputs['Is Diffuse Ray'], ne.inputs[1])
    nas.operation = 'MULTIPLY'
    l.new(inv.outputs[0], nas.inputs[0])
    l.new(ne.outputs[0], nas.inputs[1])
    em, mi = n.new('ShaderNodeEmission'), n.new('ShaderNodeMixShader')
    l.new(smer(n, l), em.inputs['Color'])
    l.new(nas.outputs[0], mi.inputs['Fac'])
    l.new(pov, mi.inputs[1])
    l.new(em.outputs[0], mi.inputs[2])
    l.new(mi.outputs[0], out.inputs['Surface'])


# ---------- scéna ----------
class Reka:
    def __init__(self, vysku=False):
        import blender_ruce as B
        import bpy

        self.bpy, self.B, self.vysku = bpy, B, vysku
        B.cisto()
        self.mista()

    def mista(self):
        """kamera a kam se postaví zvíře (otočení kolem svislé osy a posun)"""
        if self.vysku:
            self.kam, self.cil, self.f = (-6.0, -74.0, 18.0), (-3.0, 0, 13.0), 40
            self.natoc, self.pos = math.radians(38), (6.0, 6.0, 7.2)
        else:
            self.kam, self.cil, self.f = (-6.0, -71.0, 22.5), (-1.5, 0, 9.0), 33
            self.natoc, self.pos = math.radians(27), (5.5, 3.0, 8.6)
        self.B.kamera(self.kam, self.cil, self.f)
        self.B.sc.camera.data.clip_end = 3000
        self.B.sc.render.resolution_x, self.B.sc.render.resolution_y = (1080, 1920) if self.vysku else (1920, 1080)

    def sit(self, jm, V, F, barva=None):
        bpy = self.bpy
        me = bpy.data.meshes.new(jm)
        F = np.asarray(F)
        me.vertices.add(len(V)), me.vertices.foreach_set('co', np.asarray(V, np.float32).ravel())
        me.loops.add(F.size), me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel())
        me.polygons.add(len(F)), me.polygons.foreach_set('loop_start', np.arange(0, F.size, F.shape[1], dtype=np.int32))
        me.update()
        me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
        if barva is not None:
            a = me.color_attributes.new('bar', 'FLOAT_COLOR', 'POINT')
            a.data.foreach_set('color', np.hstack([barva, np.ones((len(V), 1))]).astype(np.float32).ravel())
        o = bpy.data.objects.new(jm, me)
        self.B.sc.collection.objects.link(o)
        return o

    def latka(self, jm):
        m = self.bpy.data.materials.new(jm)
        m.use_nodes = True
        n, l = m.node_tree.nodes, m.node_tree.links
        return m, n, l, next(q for q in n if q.type == 'BSDF_PRINCIPLED')

    # --- zvíře
    def zvire(self):
        d = np.load(DV + '/telo.npz')
        V, C = d['V'].astype(np.float64), d['C']
        s0 = np.array([-2.0, -71.0, -3.0])
        V, ryha = self.usta(V, d['F'])
        self.V0, self.oci = self.krk((V - s0) * MERITKO), self.krk((d['oci'] - s0) * MERITKO)
        bpy = self.bpy
        o = self.sit('zvire', self.V0, d['F'], np.clip(C, 0, 1))
        at = o.data.attributes.new('ryha', 'FLOAT', 'POINT')
        at.data.foreach_set('value', ryha.astype(np.float32))
        m, n, l, b = self.latka('kuze')
        at, hs, tc = n.new('ShaderNodeAttribute'), n.new('ShaderNodeHueSaturation'), n.new('ShaderNodeTexCoord')
        at.attribute_name = 'bar'
        hs.inputs['Saturation'].default_value, hs.inputs['Value'].default_value = 1.1, 1.0
        l.new(at.outputs['Color'], hs.inputs['Color'])
        # skvrny ve dvou velikostech a světlejší břicho
        s1, s2, r1, r2 = n.new('ShaderNodeTexNoise'), n.new('ShaderNodeTexNoise'), n.new('ShaderNodeValToRGB'), n.new('ShaderNodeValToRGB')
        s1.inputs['Scale'].default_value, s1.inputs['Detail'].default_value, s1.inputs['Roughness'].default_value = 0.42, 5, 0.6
        s2.inputs['Scale'].default_value, s2.inputs['Detail'].default_value = 2.1, 4
        for s in (s1, s2):
            l.new(tc.outputs['Object'], s.inputs['Vector'])
        for r, (p0, c0), (p1, c1) in ((r1, (0.42, (0.040, 0.040, 0.016, 1)), (0.60, (0.25, 0.20, 0.075, 1))), (r2, (0.43, (0.36, 0.34, 0.28, 1)), (0.58, (1.15, 1.08, 0.95, 1)))):
            r.color_ramp.elements[0].position, r.color_ramp.elements[0].color = p0, c0
            r.color_ramp.elements[1].position, r.color_ramp.elements[1].color = p1, c1
        l.new(s1.outputs[0], r1.inputs[0])
        l.new(s2.outputs[0], r2.inputs[0])
        x1, x2, x3 = (n.new('ShaderNodeMix') for _ in range(3))
        for x, t in ((x1, 'MULTIPLY'), (x2, 'MIX'), (x3, 'MIX')):
            x.data_type, x.blend_type = 'RGBA', t
        x1.inputs['Factor'].default_value = 1
        l.new(r1.outputs[0], x1.inputs['A'])
        l.new(r2.outputs[0], x1.inputs['B'])
        x2.inputs['Factor'].default_value = 0.30
        l.new(x1.outputs['Result'], x2.inputs['A'])
        l.new(hs.outputs[0], x2.inputs['B'])
        no, sx, mr = n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeMapRange')
        l.new(no.outputs['Normal'], sx.inputs[0])
        l.new(sx.outputs['Z'], mr.inputs['Value'])
        mr.inputs['From Min'].default_value, mr.inputs['From Max'].default_value, mr.inputs['To Min'].default_value, mr.inputs['To Max'].default_value = 0.05, -0.75, 0.0, 0.62
        l.new(mr.outputs['Result'], x3.inputs['Factor'])
        l.new(x2.outputs['Result'], x3.inputs['A'])
        x3.inputs['B'].default_value = (0.36, 0.30, 0.15, 1)
        ry, x4 = n.new('ShaderNodeAttribute'), n.new('ShaderNodeMix')
        ry.attribute_name = 'ryha'
        x4.data_type = 'RGBA'
        l.new(ry.outputs['Fac'], x4.inputs['Factor'])
        l.new(x3.outputs['Result'], x4.inputs['A'])
        x4.inputs['B'].default_value = (0.012, 0.010, 0.005, 1)
        l.new(x4.outputs['Result'], b.inputs['Base Color'])
        # zrnitá mokrá kůže a paprsky v ocasní ploutvi
        zr, bu, bu2, vl, mp, ma = (n.new(k) for k in ('ShaderNodeTexVoronoi', 'ShaderNodeBump', 'ShaderNodeBump', 'ShaderNodeTexWave', 'ShaderNodeMapping', 'ShaderNodeMapRange'))
        zr.inputs['Scale'].default_value = 3.1
        l.new(tc.outputs['Object'], zr.inputs['Vector'])
        bu.inputs['Strength'].default_value, bu.inputs['Distance'].default_value = 0.55, 0.07
        l.new(zr.outputs['Distance'], bu.inputs['Height'])
        mp.inputs['Rotation'].default_value = (0, math.radians(-24), 0)
        vl.bands_direction, vl.inputs['Scale'].default_value, vl.inputs['Distortion'].default_value = 'X', 1.15, 2.2
        l.new(tc.outputs['Object'], mp.inputs['Vector'])
        l.new(mp.outputs[0], vl.inputs['Vector'])
        sp, mu = n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeMath')
        l.new(tc.outputs['Object'], sp.inputs[0])
        l.new(sp.outputs['X'], ma.inputs['Value'])
        ma.inputs['From Min'].default_value, ma.inputs['From Max'].default_value = 14.0, 22.0
        mu.operation = 'MULTIPLY'
        l.new(vl.outputs[0], mu.inputs[0])
        l.new(ma.outputs['Result'], mu.inputs[1])
        bu2.inputs['Strength'].default_value, bu2.inputs['Distance'].default_value = 0.45, 0.10
        l.new(mu.outputs[0], bu2.inputs['Height'])
        l.new(bu.outputs[0], bu2.inputs['Normal'])
        l.new(bu2.outputs[0], b.inputs['Normal'])
        b.inputs['Roughness'].default_value, b.inputs['Specular IOR Level'].default_value = 0.36, 0.30
        b.inputs['Subsurface Weight'].default_value, b.inputs['Subsurface Scale'].default_value = 0.14, 0.6
        b.inputs['Subsurface Radius'].default_value = (1.0, 0.55, 0.28)
        o.data.materials.append(m)
        # oči: tmavá zornička, zlatavá duhovka
        self.O = []
        m, n, l, b = self.latka('oko')
        tc, sp, rr = n.new('ShaderNodeTexCoord'), n.new('ShaderNodeSeparateXYZ'), n.new('ShaderNodeValToRGB')
        l.new(tc.outputs['Object'], sp.inputs[0])
        l.new(sp.outputs['Z'], rr.inputs[0])
        e = rr.color_ramp.elements
        e[0].position, e[0].color = 0.62, (0.02, 0.015, 0.006, 1)
        e[1].position, e[1].color = 0.905, (0.002, 0.002, 0.002, 1)
        for p, c in ((0.72, (0.50, 0.30, 0.05, 1)), (0.88, (0.62, 0.42, 0.10, 1))):
            q = e.new(p)
            q.color = c
        l.new(rr.outputs[0], b.inputs['Base Color'])
        b.inputs['Roughness'].default_value, b.inputs['Specular IOR Level'].default_value = 0.05, 0.7
        u, w = np.mgrid[0 : 2 * math.pi : 49j, 0 : math.pi : 33j]
        Q = np.stack([np.cos(u) * np.sin(w), np.sin(u) * np.sin(w), np.cos(w)], -1).reshape(-1, 3)
        i = np.arange(49 * 33).reshape(49, 33)
        FQ = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
        for sy, p in zip((-1, 1), self.oci):
            q = self.sit('oko', Q, FQ)
            q.data.materials.append(m)
            q.scale = (0.72,) * 3
            q.location = p
            from mathutils import Vector

            q.rotation_euler = Vector((-0.30, 0.86 * sy, 0.42)).to_track_quat('Z', 'Y').to_euler()
            self.O.append(q)
        e = bpy.data.objects.new('drzak', None)
        self.B.sc.collection.objects.link(e)
        for q in (o, *self.O):
            q.parent = e
        e.rotation_mode = 'ZYX'
        e.rotation_euler = (0, math.radians(3.5), self.natoc)
        e.location = self.pos
        self.zv, self.e = o, e
        self.dlane = (d['dlane'] - s0) * MERITKO
        self.mavni(0.12)
        return o

    @staticmethod
    def usta(V, F):
        """čára tlamy a nozdry, které se při uzavírání skenu vyhladily: rýha v povrchu a její stín"""
        x, y, z = V[:, 0], V[:, 1] + 71.8, V[:, 2]
        zm = np.interp(x, (-42.5, -41.0, -39.0, -36.5, -34.0), (2.35, 2.15, 1.75, 1.20, 0.95)) + 0.05 * np.sin(3.1 * x)
        r = np.exp(-(((z - zm) / 0.105) ** 2)) * np.clip((-33.8 - x) / 1.6, 0, 1)
        for s in (-1, 1):
            r = np.maximum(r, 0.9 * np.exp(-((x + 42.0) ** 2 + (y - 1.75 * s) ** 2 + (z - 3.55) ** 2) / 0.022))
        n = np.zeros_like(V)
        a, b, c = V[F[:, 0]], V[F[:, 1]], V[F[:, 2]]
        k = np.cross(b - a, c - a)
        for i in range(3):
            np.add.at(n, F[:, i], k)
        n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
        return V - 0.17 * r[:, None] * n, r

    @staticmethod
    def krk(V):
        """hlava se otočí k nám a zvedne; otáčí se kolem krku, přechod je plynulý"""
        t = np.clip((-9.0 - V[:, 0]) / 13.0, 0, 1)
        t = t * t * (3 - 2 * t)
        Q = V.copy()
        a, b = math.radians(17) * t, math.radians(2.5) * t
        x, y = V[:, 0] + 9.0, V[:, 1]
        Q[:, 0], Q[:, 1] = x * np.cos(a) - y * np.sin(a) - 9.0, x * np.sin(a) + y * np.cos(a)
        Q[:, 2] = V[:, 2] - (Q[:, 0] + 9.0) * np.sin(b)
        return Q

    def mavni(self, f):
        """tělo se vlní do strany, od předních nohou k ocasu víc; přední noha stojí na kmeni"""
        V = self.V0
        x = V[:, 0]
        a = lambda q: 6.0 * np.clip((q - 7) / 34, 0, 1.2) ** 1.4  # tlapy zůstávají na kmeni, hýbe se ocas
        fi = lambda q: 2 * math.pi * (q / 60 - f)
        dy = a(x) * np.sin(fi(x))
        sk = (a(x + 0.1) * np.sin(fi(x + 0.1)) - a(x - 0.1) * np.sin(fi(x - 0.1))) / 0.2
        Q = V.copy()
        Q[:, 1] += dy
        Q[:, 0] -= sk * V[:, 1]
        # dýchá hrdlem a hlavou nepatrně kývá
        h = np.clip((-13.0 - x) / 7.0, 0, 1) * np.clip((x + 31.0) / 7.0, 0, 1)
        dech = 0.5 - 0.5 * math.cos(2 * math.pi * f)
        Q[:, 2] -= 0.75 * dech * h * np.clip((3.6 - V[:, 2]) / 3.0, 0, 1)
        self.zv.data.vertices.foreach_set('co', Q.astype(np.float32).ravel())
        self.zv.data.update()

    # --- prostředí
    def polyhaven(self, jm):
        pred = set(self.bpy.data.objects)
        self.bpy.ops.import_scene.gltf(filepath=f'{PH}/{jm}/{jm}.gltf')
        self.bpy.context.view_layer.update()
        O = [q for q in self.bpy.data.objects if q not in pred and q.type == 'MESH']
        for o in O:
            o.data.transform(o.matrix_world)
            o.parent = None
            o.matrix_world.identity()
        for q in [q for q in self.bpy.data.objects if q not in pred and q.type != 'MESH']:
            self.bpy.data.objects.remove(q, do_unlink=True)
        return O

    def poloz(self, O, m, poloha, otoc, stred=(0.5, 0.5, 0.5), kopie=False):
        """předměty O zvětší m×, místo „stred“ jejich kvádru dá do počátku, otočí a posune"""
        from mathutils import Euler, Matrix, Vector

        if kopie:  # síť zůstává společná, jinak dojde paměť
            O2 = []
            for o in O:
                q = o.copy()
                self.B.sc.collection.objects.link(q)
                O2.append(q)
            O = O2
        P = np.vstack([K.More.body(None, o) for o in O])
        c = P.min(0) + (P.max(0) - P.min(0)) * np.array(stred)
        M = Matrix.Translation(Vector(poloha)) @ Euler(otoc, 'XYZ').to_matrix().to_4x4() @ Matrix.Diagonal((m, m, m, 1)) @ Matrix.Translation(-Vector(c))
        for o in O:
            o.matrix_world = M
        return O

    def dno(self):
        K.TEX = os.environ.get('TEX', '/tmp/hl/kb/tex')
        o = K.More.dno(self, 0.52)
        o.scale = (1, 1, PLOCHO)
        m = o.data.materials[0]
        hs = next(q for q in m.node_tree.nodes if q.type == 'HUE_SAT')
        hs.inputs['Saturation'].default_value, hs.inputs['Value'].default_value = 0.70, 0.27
        return o

    def porost(self):
        """padlý kmen pod přední nohou, druhý v pozadí, kořeny z břehu, vodní rostliny"""
        from mathutils import Vector

        self.bpy.context.view_layer.update()
        T = self.e.matrix_world
        p = T @ Vector(self.dlane[0])
        self.kmeny = []
        km = self.polyhaven('dead_tree_trunk')
        r = max((K.More.body(None, km[0]).max(0) - K.More.body(None, km[0]).min(0)))
        self.kmeny += self.poloz(km, 118 / r, (p.x + 5, p.y + 3.0, p.z - 7.4), (0.2, 0.03, math.radians(31)))
        self.prisun(self.kmeny[0], p)
        k2 = self.polyhaven('dead_tree_trunk_02')
        r = max((K.More.body(None, k2[0]).max(0) - K.More.body(None, k2[0]).min(0)))
        self.kmeny += self.poloz(k2, 170 / r, (46, 74, 12), (0.1, 0.22, math.radians(28)))
        ko = self.polyhaven('root_cluster_02')
        r = max((K.More.body(None, ko[0]).max(0) - K.More.body(None, ko[0]).min(0)))
        for i, (x, y, z, m, a) in enumerate(((-58, 46, 33, 74, 0.4), (62, 30, 35, 60, 2.2), (18, 118, 34, 95, 4.0), (-24, 150, 35, 100, 1.1))):
            self.kmeny += self.poloz(ko, m / r, (x, y, z), (math.pi, 0, a), (0.5, 0.5, 0.12), kopie=True)
        for q in ko:
            self.bpy.data.objects.remove(q, do_unlink=True)
        for m in {s.material for o in self.kmeny for s in o.material_slots if s.material}:
            K.barvi(m, 0.62, 0.62, (0.80, 0.92, 0.55), 0.6)
        self.rostliny()

    def prisun(self, o, p):
        """posune předmět svisle tak, aby jeho povrch pod bodem p ležel těsně pod tlapou"""
        from mathutils import Matrix, Vector

        T = o.matrix_world.inverted()
        z = []
        for dx in (-2.6, -1.3, 0, 1.0):
            for dy in (-2.2, -1.1, 0):
                a, b = T @ Vector((p.x + dx, p.y + dy, p.z + 30)), T @ Vector((p.x + dx, p.y + dy, p.z - 60))
                h, mi, *_ = o.ray_cast(a, (b - a).normalized())
                if h:
                    z.append((o.matrix_world @ mi).z)
        o.matrix_world = Matrix.Translation((0, 0, p.z - 0.75 - float(np.median(z)))) @ o.matrix_world

    def rostliny(self):
        """pásy listů, které stojí ve vodě a ohýbají se v proudu"""
        r = np.random.default_rng(21)
        V, F, B = [], [], []
        k = 0
        trs = [(-44, 26), (-52, 40), (40, 40), (52, 52), (30, 78), (-30, 84), (-66, 78), (70, 90), (0, 120), (-46, 130), (48, 140), (90, 150), (-90, 120), (12, 170), (-20, 190), (66, 200)]
        if self.vysku:
            trs += [(-20, 40), (22, 46), (-14, 70), (16, 96)]
        for cx, cy in trs:
            for _ in range(int(r.integers(9, 18))):
                x, y = cx + r.normal(0, 7), cy + r.normal(0, 7)
                h, w = r.uniform(16, 38), r.uniform(0.45, 1.15)
                z0, a, oh = PLOCHO * float(K.vyska(x, y)) - 0.5, r.uniform(0, 2 * math.pi), r.uniform(0.05, 0.42)
                n = 16
                t = np.linspace(0, 1, n)
                px = x + oh * h * t**2 + 0.8 * np.sin(t * 5 + a)
                py = y + 0.8 * np.cos(t * 4 + a * 2)
                pz = z0 + h * (t - 0.22 * oh * t**2)
                sir = w * np.sin(np.pi * np.clip(t * 0.93 + 0.07, 0, 1)) ** 0.6
                b = a + 1.4 * t
                L = np.stack([px - sir * np.cos(b), py - sir * np.sin(b), pz], -1)
                P = np.stack([px + sir * np.cos(b), py + sir * np.sin(b), pz], -1)
                V += [L, P]
                i = np.arange(n - 1)
                F.append(np.stack([k + i, k + n + i, k + n + i + 1, k + i + 1], -1))
                c = np.array([0.20, 0.34, 0.07]) * r.uniform(0.6, 1.25) * np.array([r.uniform(0.7, 1.5), 1, 1])
                B += [np.tile(c, (2 * n, 1))]
                k += 2 * n
        o = self.sit('rostliny', np.vstack(V), np.vstack(F), np.vstack(B))
        m, n, l, b = self.latka('list')
        at = n.new('ShaderNodeAttribute')
        at.attribute_name = 'bar'
        l.new(at.outputs['Color'], b.inputs['Base Color'])
        b.inputs['Roughness'].default_value = 0.5
        tr, mi = n.new('ShaderNodeBsdfTranslucent'), n.new('ShaderNodeMixShader')
        l.new(at.outputs['Color'], tr.inputs['Color'])
        mi.inputs['Fac'].default_value = 0.55
        out = next(q for q in n if q.type == 'OUTPUT_MATERIAL')
        l.new(b.outputs[0], mi.inputs[1])
        l.new(tr.outputs[0], mi.inputs[2])
        l.new(mi.outputs[0], out.inputs['Surface'])
        o.data.materials.append(m)
        return o

    def hladina(self):
        """zvlněná hladina zespodu: šikmo je to zrcadlo, ve kterém je vidět dno, nad hlavou okno do nebe"""
        x, y = np.linspace(-190, 190, 500), np.concatenate([np.linspace(-90, 60, 420), np.linspace(60, 420, 420)[1:]])
        X, Y = np.meshgrid(x, y)
        r = np.random.default_rng(5)
        Z = np.zeros_like(X)
        for _ in range(34):
            L, a = r.uniform(5, 42), r.uniform(-0.9, 0.9) + math.pi / 2
            Z += 0.0085 * L * r.uniform(0.5, 1.2) * np.sin(2 * math.pi * (X * math.cos(a) + Y * math.sin(a)) / L + r.uniform(0, 6.3))
        V = np.stack([X, Y, HLADINA + Z * 0.62], -1).reshape(-1, 3)
        i = np.arange(len(V)).reshape(X.shape)
        o = self.sit('hladina', V, np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4))
        m, n, l, b = self.latka('hladina')
        n.remove(b)
        g = n.new('ShaderNodeBsdfGlass')
        g.inputs['IOR'].default_value, g.inputs['Roughness'].default_value = 1.33, 0.0
        l.new(g.outputs[0], next(q for q in n if q.type == 'OUTPUT_MATERIAL').inputs['Surface'])
        o.data.materials.append(m)
        o.visible_shadow = o.visible_diffuse = False
        return o

    def svetla(self):
        bpy, B = self.bpy, self.B
        Q = K.kaustika()
        cv2.imwrite('/tmp/kaustika_reka.png', (255 * (0.16 + 0.84 * np.clip(1.35 * Q, 0, 1))).astype(np.uint8))
        im = bpy.data.images.load('/tmp/kaustika_reka.png', check_existing=False)
        im.colorspace_settings.name = 'Non-Color'
        s = 700
        o = self.sit('clona', [(-s, -s, 0), (s, -s, 0), (s, s, 0), (-s, s, 0)], [(0, 1, 2, 3)])
        o.location = (0, 60, 150)
        m, n, l, b = self.latka('clona')
        n.remove(b)
        out = next(q for q in n if q.type == 'OUTPUT_MATERIAL')
        t, g, mp, tx = n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeNewGeometry'), n.new('ShaderNodeMapping'), n.new('ShaderNodeTexImage')
        tx.image = im
        mp.inputs['Scale'].default_value = (1 / 46,) * 3
        l.new(g.outputs['Position'], mp.inputs['Vector'])
        l.new(mp.outputs['Vector'], tx.inputs['Vector'])
        l.new(tx.outputs['Color'], t.inputs['Color'])
        l.new(t.outputs[0], out.inputs['Surface'])
        o.data.materials.append(m)
        o.visible_camera = o.visible_glossy = o.visible_diffuse = o.visible_transmission = False
        B.svetlo('SUN', (44, 70, 150), (-4, 0, 8), 19.0, (1.0, 0.93, 0.66), 0.008)
        B.svetlo('AREA', (-62, -58, 44), (-16, -4, 11), 34000, (0.80, 1.0, 0.72), 40)

    def svet(self):
        """voda ve všech směrech; nahoru skrz hladinu jasné nebe"""
        w = self.B.sc.world
        n, l = w.node_tree.nodes, w.node_tree.links
        bg = n['Background']
        l.new(smer(n, l), bg.inputs['Color'])
        lp, neb, mi, out = n.new('ShaderNodeLightPath'), n.new('ShaderNodeBackground'), n.new('ShaderNodeMixShader'), next(q for q in n if q.type == 'OUTPUT_WORLD')
        neb.inputs['Color'].default_value, neb.inputs['Strength'].default_value = (0.92, 1.0, 0.80, 1), 1.6
        bg.inputs['Strength'].default_value = 1.05
        l.new(lp.outputs['Is Transmission Ray'], mi.inputs['Fac'])
        l.new(bg.outputs[0], mi.inputs[1])
        l.new(neb.outputs[0], mi.inputs[2])
        l.new(mi.outputs[0], out.inputs['Surface'])

    def latky(self):
        for m in {s.material for o in self.B.sc.objects if o.type == 'MESH' and o.name != 'clona' for s in o.material_slots if s.material}:
            do_vody(m, MLHA * 0.72 if m.name == 'hladina' else None)

    def kresli(self, out, W, vz, vyrez=None):
        B, bpy = self.B, self.bpy
        w, h = (W, round(W * 16 / 9)) if self.vysku else (W, round(W * 9 / 16))
        r, c = B.sc.render, B.sc.cycles
        r.use_border = r.use_crop_to_border = bool(vyrez)
        if vyrez:
            r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = vyrez[0], vyrez[2], 1 - vyrez[3], 1 - vyrez[1]
        B.sc.world = bpy.data.worlds.new('w')
        B.sc.world.use_nodes = True
        self.svet()
        r.engine = 'CYCLES'
        c.device, c.samples, c.use_adaptive_sampling, c.adaptive_threshold = 'CPU', vz, True, 0.02
        c.use_denoising, c.denoiser, c.max_bounces = True, 'OPENIMAGEDENOISE', 5
        c.caustics_reflective = c.caustics_refractive = False
        r.resolution_x, r.resolution_y, r.film_transparent = w, h, False
        r.image_settings.file_format, r.image_settings.color_mode = 'PNG', 'RGB'
        B.sc.view_settings.view_transform, B.sc.view_settings.look, B.sc.view_settings.exposure = 'AgX', 'AgX - Medium High Contrast', 0.62
        r.filepath, r.threads_mode = out, 'AUTO'
        bpy.ops.render.render(write_still=True)


# výřezy obrazu, ve kterých je pohyb: u0, v0, u1, v1
VYREZY = {('ocas', False): (0.62, 0.225, 0.985, 0.52), ('hlava', False): (0.185, 0.30, 0.46, 0.53), ('ocas', True): (0.5, 0.3, 1.0, 0.5), ('hlava', True): (0.1, 0.4, 0.7, 0.62)}

if __name__ == '__main__':
    a = sys.argv
    vy = 'vysku' in a
    a = [x for x in a if x != 'vysku']
    if len(a) < 2 or a[1] not in ('telo', 'obraz', 'pas'):
        sys.exit(__doc__)
    if a[1] == 'telo':
        telo()
        sys.exit()
    S = Reka(vy)
    S.zvire()
    S.dno()
    S.porost()
    S.hladina()
    S.svetla()
    S.latky()
    vyr = [float(q) for q in os.environ['VYREZ'].split(',')] if os.environ.get('VYREZ') else None
    S.mavni(0)
    if a[1] == 'obraz':
        S.kresli(a[2], int(a[3]) if len(a) > 3 else 1920, int(a[4]) if len(a) > 4 else 40, vyrez=vyr)
    else:
        W, vz, n = (int(a[i]) if len(a) > i else v for i, v in ((4, 1920), (5, 24), (6, 20)))
        os.makedirs(a[3], exist_ok=True)
        ob = vyr or VYREZY[a[2], vy]
        json.dump(dict(vyrez=ob, n=n), open(a[3] + '/misto.json', 'w'))
        for i in range(n):
            f = f'{a[3]}/n{i:02d}.png'
            if not os.path.exists(f):
                S.mavni(i / n)
                S.kresli(f, W, vz, vyrez=ob)
                print(i, flush=True)

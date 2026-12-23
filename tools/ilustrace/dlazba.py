"""Pražská mozaika na Václavském náměstí a kulička o průměru 1,2 cm (P16, 3.2): Cycles.
python3 tools/ilustrace/dlazba.py shora2|shora3|kulicka|kulicka_v <výstup.png> [šířka] [vzorků]
shora2 = 19 m, shora3 = 1,9 m kolmo shora (navazuje na mesto.py shora1); kulicka = záběr zblízka. Vlastní modely, metry."""
import json
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'postavy'))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import blender_ruce as B  # noqa: E402
from blender_ruce import cisto, kamera, rendruj, svetlo  # noqa: E402

K = 0.064  # rozteč kostek
R_JADRO = 0.0119 / 2
MISTO = (0.262, -0.187)  # kde kulička leží (spára blízko středu náměstí), metry od středu obrazu


def sum2(x, y, s, sem=0):
    """hladký šum 0–1 z několika vln (bez knihoven)"""
    r = np.random.default_rng(sem)
    v = 0
    for _ in range(9):
        a, f, p = r.uniform(0, 2 * np.pi), r.uniform(0.5, 1.8) / s, r.uniform(0, 6.28)
        v = v + np.sin((np.cos(a) * x + np.sin(a) * y) * f * 6.28 + p)
    return 0.5 + 0.5 * np.tanh(v / 3)


def kostky(x0, x1, y0, y1):
    """kostky mozaiky v řadách: poloha, natočení, náklon, barva podle vzoru čtverců 8 × 8 kostek"""
    I, J = np.meshgrid(np.arange(math.floor(x0 / K), math.ceil(x1 / K)), np.arange(math.floor(y0 / K), math.ceil(y1 / K)), indexing='ij')
    I, J = I.ravel(), J.ravel()
    h = lambda k: np.modf(np.abs(np.sin(I * 12.9898 + J * 78.233 + k * 37.719) * 43758.5453))[0]
    x = (I + 0.5) * K + (h(1) - 0.5) * 0.007
    y = (J + 0.5) * K + (h(2) - 0.5) * 0.007
    a = (h(3) - 0.5) * 0.16
    s = K * (0.44 + 0.035 * (h(4) - 0.5))
    sy = K * (0.44 + 0.035 * (h(5) - 0.5))
    z = (h(6) - 0.5) * 0.0055 + 0.004 * (sum2(x, y, 1.3, 5) - 0.5)
    vz = (np.floor((I + 4) / 8) + np.floor((J + 4) / 8)) % 2
    sv = np.array([0.46, 0.44, 0.41]) * (0.72 + 0.5 * h(7))[:, None]
    tm = np.array([0.085, 0.092, 0.108]) * (0.7 + 0.8 * h(8))[:, None]
    cr = np.array([0.26, 0.135, 0.105]) * (0.7 + 0.7 * h(9))[:, None]
    C = np.where(vz[:, None] > 0.5, sv, np.where((h(10) < 0.16)[:, None], cr, tm))
    return x, y, z, a, s, sy, (h(11) - 0.5) * 0.10, (h(12) - 0.5) * 0.10, C


def sit_kostek(P, jemne):
    """síť kostek: horní plocha s oblými hranami, boky dolů; barva v atributu"""
    x, y, z, a, s, sy, nx, ny, C = P
    n = 13 if jemne else 3
    t = np.linspace(-1, 1, n)
    U, V = np.meshgrid(t, t, indexing='ij')
    U, V = U.ravel(), V.ravel()
    e = np.maximum(np.abs(U), np.abs(V))
    # zaoblení hran a rohů (nadkružnice) a mírné vyboulení hlavy kostky
    q = (np.abs(U) ** 6 + np.abs(V) ** 6 + 1e-12) ** (1 / 6)
    k = np.where(e > 0, e / q, 1)
    U, V = U * k, V * k
    zt = -0.0016 * e**2 - 0.0085 * np.clip(e - 0.62, 0, 1) ** 2 / 0.144 * (e > 0.62)
    m = len(U)
    F = [(i * n + j, (i + 1) * n + j, (i + 1) * n + j + 1, i * n + j + 1) for i in range(n - 1) for j in range(n - 1)]
    ob = [i * n for i in range(n)] + [(n - 1) * n + j for j in range(1, n)] + [i * n + n - 1 for i in range(n - 2, -1, -1)] + [j for j in range(n - 2, 0, -1)]
    U = np.r_[U, U[ob] * 0.97]
    V = np.r_[V, V[ob] * 0.97]
    zt = np.r_[zt, np.full(len(ob), -0.045)]
    F += [(ob[i], m + i, m + (i + 1) % len(ob), ob[(i + 1) % len(ob)]) for i in range(len(ob))]
    F = np.array(F)
    ca, sa = np.cos(a)[:, None], np.sin(a)[:, None]
    X, Y = U[None] * s[:, None], V[None] * sy[:, None]
    if jemne:
        nz = np.random.default_rng(3)
        fz = nz.uniform(0, 6.28, (len(x), 6))
        fr = nz.uniform(1.4, 3.4, (len(x), 6))
        # hlava kostky je štípaná: pár mělkých vln a drobná zrna
        vl = sum(np.sin(U[None] * fr[:, k, None] + V[None] * fr[:, k + 3, None] * (1 if k % 2 else -1) + fz[:, k, None]) * a for k, a in ((0, 0.0011), (1, 0.0008), (2, 0.0006)))
        ZT = zt[None] + np.where(np.arange(len(U)) < m, 1, 0)[None] * (vl + nz.normal(0, 0.00016, (len(x), len(U))))
    else:
        ZT = zt[None]
    Vv = np.stack([x[:, None] + X * ca - Y * sa, y[:, None] + X * sa + Y * ca, z[:, None] + ZT + X * nx[:, None] + Y * ny[:, None]], -1)
    n0 = Vv.shape[1]
    Fv = (F[None] + (np.arange(len(x)) * n0)[:, None, None]).reshape(-1, 4)
    me = bpy.data.meshes.new('kostky')
    me.vertices.add(Vv.shape[0] * n0)
    me.vertices.foreach_set('co', Vv.astype(np.float32).ravel())
    me.loops.add(Fv.size)
    me.loops.foreach_set('vertex_index', Fv.astype(np.int32).ravel())
    me.polygons.add(len(Fv))
    me.polygons.foreach_set('loop_start', np.arange(0, Fv.size, 4, dtype=np.int32))
    me.polygons.foreach_set('loop_total', np.full(len(Fv), 4, np.int32))
    me.update()
    me.polygons.foreach_set('use_smooth', np.ones(len(Fv), bool))
    at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    at.data.foreach_set('color', np.c_[np.repeat(C, n0, 0), np.ones(len(x) * n0)].astype(np.float32).ravel())
    o = bpy.data.objects.new('kostky', me)
    B.sc.collection.objects.link(o)
    o.data.materials.append(kamen())
    return o


def kamen():
    m = bpy.data.materials.new('kamen')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    a = n.new('ShaderNodeVertexColor')
    a.layer_name = 'Col'
    g = n.new('ShaderNodeNewGeometry')
    s = n.new('ShaderNodeTexNoise')
    s.inputs['Scale'].default_value = 420
    s.inputs['Detail'].default_value = 8
    l.new(g.outputs['Position'], s.inputs['Vector'])
    r = n.new('ShaderNodeMapRange')
    r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = 0.3, 0.7
    r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = 0.62, 1.30
    l.new(s.outputs['Fac'], r.inputs['Value'])
    x = n.new('ShaderNodeMix')
    x.data_type = 'RGBA'
    x.blend_type = 'MULTIPLY'
    x.inputs['Factor'].default_value = 1
    l.new(a.outputs['Color'], x.inputs[6])
    l.new(r.outputs['Result'], x.inputs[7])
    l.new(x.outputs[2], b.inputs['Base Color'])
    # vlhko: místy lesklé
    v = n.new('ShaderNodeTexNoise')
    v.inputs['Scale'].default_value = 3.2
    v.inputs['Detail'].default_value = 4
    l.new(g.outputs['Position'], v.inputs['Vector'])
    w = n.new('ShaderNodeMapRange')
    w.inputs['From Min'].default_value, w.inputs['From Max'].default_value = 0.40, 0.62
    w.inputs['To Min'].default_value, w.inputs['To Max'].default_value = 0.20, 0.62
    l.new(v.outputs['Fac'], w.inputs['Value'])
    l.new(w.outputs['Result'], b.inputs['Roughness'])
    u = n.new('ShaderNodeBump')
    u.inputs['Strength'].default_value = 0.5
    u.inputs['Distance'].default_value = 0.0012
    l.new(s.outputs['Fac'], u.inputs['Height'])
    l.new(u.outputs['Normal'], b.inputs['Normal'])
    return m


def spara(r):
    """písek se sněhem ve spárách"""
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=2, y_subdivisions=2, size=2 * r, location=(0, 0, -0.0125))
    o = bpy.context.object
    m = bpy.data.materials.new('spara')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    g = n.new('ShaderNodeNewGeometry')
    s = n.new('ShaderNodeTexNoise')
    s.inputs['Scale'].default_value = 5
    s.inputs['Detail'].default_value = 9
    l.new(g.outputs['Position'], s.inputs['Vector'])
    c = n.new('ShaderNodeValToRGB')
    c.color_ramp.elements[0].position, c.color_ramp.elements[1].position = 0.44, 0.56
    c.color_ramp.elements[0].color = (0.055, 0.045, 0.036, 1)
    c.color_ramp.elements[1].color = (0.62, 0.66, 0.72, 1)
    l.new(s.outputs['Fac'], c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.9
    o.data.materials.append(m)


def jadro(x, y, z=None, zar=1.4):
    """skleněná kulička s teplým středem"""
    z = R_JADRO - 0.0045 if z is None else z
    bpy.ops.mesh.primitive_uv_sphere_add(segments=96, ring_count=48, radius=R_JADRO, location=(x, y, z))
    o = bpy.context.object
    bpy.ops.object.shade_smooth()
    m = bpy.data.materials.new('sklo')
    m.use_nodes = True
    b = next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (1.0, 0.50, 0.26, 1)
    b.inputs['Transmission Weight'].default_value = 1
    b.inputs['Roughness'].default_value = 0.02
    b.inputs['IOR'].default_value = 1.5
    o.data.materials.append(m)
    # žilka uvnitř: tři zkroucené listy jako ve skleněnkách
    Vz, Fz = [], []
    for k in range(3):
        n0 = len(Vz)
        for i in range(33):
            t = i / 32 * 2 - 1
            q = 0.60 * R_JADRO * math.sqrt(max(0, 1 - t * t))
            f = k * 2 * math.pi / 3 + t * 1.5
            for w in (0.10, 1.0):
                Vz.append((q * w * math.cos(f), q * w * math.sin(f), t * R_JADRO * 0.72))
        Fz += [(n0 + 2 * i, n0 + 2 * i + 1, n0 + 2 * i + 3, n0 + 2 * i + 2) for i in range(32)]
    me = bpy.data.meshes.new('zilka')
    me.from_pydata(Vz, [], Fz)
    me.polygons.foreach_set('use_smooth', np.ones(len(Fz), bool))
    i = bpy.data.objects.new('zilka', me)
    B.sc.collection.objects.link(i)
    i.location = (x, y, z)
    i.rotation_euler = (1.05, 0.35, 0.6)
    e = bpy.data.materials.new('zar')
    e.use_nodes = True
    b = next(q for q in e.node_tree.nodes if q.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (0.95, 0.20, 0.05, 1)
    b.inputs['Emission Color'].default_value = (1.0, 0.24, 0.05, 1)
    b.inputs['Emission Strength'].default_value = zar
    i.data.materials.append(e)
    return z


def shora(out, W=1400, vz=48, sirka=19.0):
    cisto()
    r = sirka / 2 * 1.04
    P = kostky(-r, r, -r, r)
    sit_kostek(P, sirka < 3)
    spara(r + 1)
    if sirka < 3:
        jadro(*MISTO)
    else:
        from lide import chodec, strom

        for k, (x, y, a) in enumerate(((-3.4, 2.6, 1.5), (-2.75, 2.75, 1.55), (4.6, -1.2, -1.4), (6.9, 5.8, -1.7), (-6.6, -5.2, 1.2), (2.2, 6.4, 0.2), (-1.4, -6.9, 1.8), (7.6, -6.6, 2.9))):
            chodec(x, y, a, 11 + k)
        for k, (x, y) in enumerate(((-5.6, -0.8), (-5.6, 7.6), (5.8, 2.4), (5.8, -8.2))):
            strom(x, y, 40 + k)
            bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, 0.004))
            bpy.context.object.scale = (1.5, 1.5, 0.02)
            m = bpy.data.materials.new('mriz')
            m.use_nodes = True
            next(q for q in m.node_tree.nodes if q.type == 'BSDF_PRINCIPLED').inputs['Base Color'].default_value = (0.03, 0.03, 0.032, 1)
            bpy.context.object.data.materials.append(m)
    # stejné světlo jako na náměstí: teplé lampy po stranách, chladný měsíc
    svetlo('AREA', (-9.5, 5, 6.5) if sirka > 3 else (-5, 3, 6.5), (0, 0, 0), 1500 if sirka > 3 else 760, (1.0, 0.66, 0.36), 0.5)
    svetlo('AREA', (9.5, -7, 6.5) if sirka > 3 else (5, -4, 6.5), (0, 0, 0), 1150 if sirka > 3 else 420, (1.0, 0.66, 0.36), 0.5)
    svetlo('SUN', (-700, -300, 800), (0, 0, 0), 0.10, (0.52, 0.66, 1.0), 0.03)
    kamera((0, 0, 9), (0, 0.0001, 0), 50)
    c = B.sc.camera
    c.data.type = 'ORTHO'
    c.data.ortho_scale = sirka
    c.rotation_euler = (0, 0, 0)
    rendruj(out, W, W, vz, pozadi=(0.05, 0.08, 0.17), sila=0.25, pruhledne=False, expozice=0.35, look='AgX - Medium High Contrast')


def kulicka(out, W=1920, vz=96, vysku=False, zlato=False, plakat=False):
    """záběr od země: kulička mezi kostkami, za ní rozostřená světla náměstí a nasvícené muzeum"""
    cisto()
    sit_kostek(kostky(-0.62, 0.62, -0.35, 1.5), True)
    P = kostky(-4, 4, 1.5, 9)
    sit_kostek(P, False)
    spara(30)
    # kulička leží ve spáře mezi čtyřmi kostkami
    x0, y0 = 0.0, 0.0
    z = jadro(x0, y0, R_JADRO - 0.0030, 0.55)
    Rz = 750 * 7e-15 / 1.3e-10 / 2  # jádro zlata ve stejném měřítku: průměr 4,0 cm
    zp = (0.049, 0.016, Rz + 0.0005)
    if zlato:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=Rz, location=zp)
        bpy.ops.object.shade_smooth()
        m = bpy.data.materials.new('zlato')
        m.use_nodes = True
        b = next(t for t in m.node_tree.nodes if t.type == 'BSDF_PRINCIPLED')
        b.inputs['Base Color'].default_value = (1.0, 0.62, 0.20, 1)
        b.inputs['Metallic'].default_value = 1
        b.inputs['Roughness'].default_value = 0.16
        bpy.context.object.data.materials.append(m)

    def zar(jm, p, r, b, s):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=8, radius=r, location=p)
        m = bpy.data.materials.new(jm)
        m.use_nodes = True
        q = next(t for t in m.node_tree.nodes if t.type == 'BSDF_PRINCIPLED')
        q.inputs['Base Color'].default_value = (0, 0, 0, 1)
        q.inputs['Emission Color'].default_value = (*b, 1)
        q.inputs['Emission Strength'].default_value = s
        bpy.context.object.data.materials.append(m)
    rnd = np.random.default_rng(64)
    for k in range(13):
        y = 9 + k * 24
        for s in (-1, 1):
            zar('lampa', (s * 15 + 1.5, y + (12 if s > 0 else 0), 6.8), 0.26, (1.0, 0.58, 0.24), 190)
    for k in range(70):  # výlohy a okna po stranách
        s = 1 if k % 2 else -1
        y = rnd.uniform(26, 300)
        c = [(1.0, 0.70, 0.38), (1.0, 0.86, 0.66), (0.6, 0.8, 1.0), (1.0, 0.32, 0.22), (0.4, 1.0, 0.6)][rnd.choice(5, p=[0.46, 0.32, 0.10, 0.08, 0.04])]
        zar('okno', (s * rnd.uniform(27, 30), y, rnd.choice([2.2, 2.4, 8, 12, 16, 19])), rnd.uniform(0.35, 0.8), c, rnd.uniform(5, 30))
    # Národní muzeum: hmota s nasvíceným průčelím a kopulí
    m = bpy.data.materials.new('muz')
    m.use_nodes = True
    b = next(t for t in m.node_tree.nodes if t.type == 'BSDF_PRINCIPLED')
    b.inputs['Emission Color'].default_value = (1.0, 0.70, 0.38, 1)
    b.inputs['Emission Strength'].default_value = 0.62
    b.inputs['Base Color'].default_value = (0.4, 0.3, 0.2, 1)
    for p, q in (((0, 380, 21), (53, 8, 13)), ((0, 378, 40), (10, 9, 10)), ((-46, 378, 36), (7, 8, 5)), ((46, 378, 36), (7, 8, 5))):
        bpy.ops.mesh.primitive_cube_add(size=2, location=p)
        bpy.context.object.scale = q
        bpy.context.object.data.materials.append(m)
    zar('kopule', (0, 378, 52), 9, (0.55, 0.9, 0.8), 0.7)
    svetlo('AREA', (-0.50, 0.55, 0.42), (0, 0, 0), 4.6, (1.0, 0.62, 0.30), 0.10)
    svetlo('AREA', (0.62, 0.75, 0.40), (0, 0, 0), 4.2, (1.0, 0.68, 0.38), 0.16)
    svetlo('AREA', (-0.35, -0.75, 0.55), (0, 0, 0), 1.7, (1.0, 0.80, 0.62), 0.35)
    svetlo('AREA', (0.6, -0.6, 0.9), (0, 0, 0), 2.2, (0.50, 0.66, 1.0), 0.7)
    B.sc.cycles.caustics_refractive = True
    H = int(W * 16 / 9) if vysku else int(W * 9 / 16)
    if plakat:  # plakát příběhu: od země, kulička proti světlům náměstí v horní půlce obrazu, dole zůstane místo na název
        kamera((-0.012, -0.120, 0.0165), (0.0045, 0.10, -0.0115), 43, 6.5, 0.124)
    elif vysku and zlato:  # o kus dál a doprava, ať se zlatá koule vejde celá
        kamera((0.008, -0.225, 0.060), (0.0262, 0.1, 0.030), 45, 3.4, 0.225)
    elif vysku:
        kamera((-0.004, -0.205, 0.058), (0.006, 0.1, 0.030), 52, 3.4, 0.205)
    else:
        kamera((-0.030, -0.168, 0.041), (0.016 if not zlato else 0.034, 0.1, 0.020), 44, 3.4, 0.171)
    B.sc.camera.data.clip_start = 0.005
    B.sc.camera.data.clip_end = 2000
    rendruj(out, W, H, vz, pozadi=(0.012, 0.020, 0.050), sila=1.0, pruhledne=False, expozice=0.2, look='AgX - Medium High Contrast')
    from bpy_extras.object_utils import world_to_camera_view as w2c
    from mathutils import Vector

    P = lambda a: w2c(B.sc, B.sc.camera, Vector(a))
    q, e = P((x0, y0, z)), P((x0 + R_JADRO, y0, z))
    o = dict(x=round(q.x, 4), y=round(1 - q.y, 4), r=round(abs(e.x - q.x), 5), w=W, h=H)
    if zlato:
        q, e = P(zp), P((zp[0] + Rz, zp[1], zp[2]))
        o.update(zx=round(q.x, 4), zy=round(1 - q.y, 4), zr=round(abs(e.x - q.x), 5))
    json.dump(o, open(out.rsplit('.', 1)[0] + '.json', 'w'))


SCENY = dict(shora2=shora, shora3=lambda *a: shora(*a, sirka=1.9), kulicka=kulicka, kulicka_p=lambda *a: kulicka(*a, plakat=True), kulicka_v=lambda *a: kulicka(*a, vysku=True), zlato=lambda *a: kulicka(*a, zlato=True), zlato_v=lambda *a: kulicka(*a, vysku=True, zlato=True))
if __name__ == '__main__':
    SCENY[sys.argv[1]](os.path.abspath(sys.argv[2]), *[int(x) for x in sys.argv[3:]])

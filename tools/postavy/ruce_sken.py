"""Ruce z 3D skenů skutečných rukou (3.2, po Ondřejově připomínce 23. 12. 2026: žádné vlastní pózy od oka).
Zdroje (CC BY 4.0, Sketchfab přes Objaverse, viz zdroje/ILUSTRACE.md): „Hand“ sk1kko (úchop), „Hand Nadia“ 3dscanservice (dlaň).
Stažení: python3 -I tools/predlohy/hledej.py stahni 0ff4e44f1e5a4553adec13d308b9ca72 40f791e5bb8b469d8c196255f9198068
python3 tools/postavy/ruce_sken.py soska <výstup.png> [šířka] [vzorků] [snímek 0–7] [rychlý náhled 0/1]"""
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import blender_ruce as B  # noqa: E402
from blender_ruce import cisto, kamera, rendruj, sit, svetlo  # noqa: E402

GLB = '/tmp/predlohy/glb/'
UCHOP, DLAN = '0ff4e44f1e5a4553adec13d308b9ca72', '40f791e5bb8b469d8c196255f9198068'


def sken(kod):
    """vrcholy (mm) a trojúhelníky skenu; svařené, uložené do mezipaměti"""
    c = f'{GLB}{kod}.npz'
    if not os.path.exists(c):
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=f'{GLB}{kod}.glb')
        bpy.context.view_layer.update()
        V, F, n = [], [], 0
        for o in bpy.context.scene.objects:
            if o.type != 'MESH':
                continue
            m = np.array(o.matrix_world)
            v = np.empty(len(o.data.vertices) * 3)
            o.data.vertices.foreach_get('co', v)
            o.data.calc_loop_triangles()
            f = np.empty(len(o.data.loop_triangles) * 3, int)
            o.data.loop_triangles.foreach_get('vertices', f)
            V.append(v.reshape(-1, 3) @ m[:3, :3].T + m[:3, 3])
            F.append(f.reshape(-1, 3) + n)
            n += len(V[-1])
        V, F = np.concatenate(V), np.concatenate(F)
        _, i, j = np.unique((V * 200).round().astype(np.int64), axis=0, return_index=True, return_inverse=True)
        V, F = V[i], j.ravel()[F]
        F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 2] != F[:, 0])]
        np.savez(c, V=V, F=F)
    d = np.load(c)
    return d['V'], d['F']


def osy(predlokti, dlan):
    """matice ze skenu do světa: kam míří předloktí (od ruky k lokti) a kam kouká dlaň"""
    f = -np.array(predlokti, float)
    f /= np.linalg.norm(f)
    n = np.array(dlan, float)
    n -= f * (n @ f)
    n /= np.linalg.norm(n)
    return np.stack([np.cross(f, n), -n, f], 1)  # sken: x = strana palce, −y = dlaň, z = k prstům


def kuze(jm, b=(0.60, 0.36, 0.25), sss=0.35):
    """kůže: tvar a vrásky má sken, materiál přidá jen barvu, průsvitnost a lesk"""
    m = bpy.data.materials.new(jm)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    p = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    g = n.new('ShaderNodeNewGeometry')
    s = n.new('ShaderNodeTexNoise')
    s.inputs['Scale'].default_value, s.inputs['Detail'].default_value = 4.5, 8
    l.new(g.outputs['Position'], s.inputs['Vector'])
    r = n.new('ShaderNodeValToRGB')
    e = r.color_ramp.elements
    e[0].position, e[0].color = 0.32, (b[0] * 0.80, b[1] * 0.66, b[2] * 0.62, 1)
    e[1].position, e[1].color = 0.68, (min(1, b[0] * 1.12), b[1] * 1.12, b[2] * 1.12, 1)
    l.new(s.outputs['Fac'], r.inputs['Fac'])
    # rýhy tmavší a červenější
    pt = n.new('ShaderNodeMapRange')
    pt.inputs['From Min'].default_value, pt.inputs['From Max'].default_value = 0.44, 0.52
    l.new(g.outputs['Pointiness'], pt.inputs['Value'])
    mx = n.new('ShaderNodeMix')
    mx.data_type = 'RGBA'
    mx.inputs[6].default_value = (b[0] * 0.42, b[1] * 0.24, b[2] * 0.20, 1)
    l.new(pt.outputs['Result'], mx.inputs['Factor'])
    l.new(r.outputs['Color'], mx.inputs[7])
    l.new(mx.outputs[2], p.inputs['Base Color'])
    p.inputs['Roughness'].default_value = 0.46
    p.inputs['Subsurface Weight'].default_value = sss
    p.inputs['Subsurface Radius'].default_value = (1.0, 0.28, 0.14)
    p.inputs['Subsurface Scale'].default_value = 0.055
    return m


def rukav(W0, E, r0, r1, delka, sem, chlup=True):
    """kožešinový rukáv: zakryje řez skenu v zápěstí a vede předloktí ven z obrazu"""
    E = np.array(E, float)
    E /= np.linalg.norm(E)
    a = np.cross(E, [0, 0, 1.0])
    a /= np.linalg.norm(a)
    b = np.cross(E, a)
    T, S = 44, 40
    rn = np.random.default_rng(sem)
    ph = rn.uniform(0, 6.28, 6)
    V = []
    for i in range(T):
        u = i / (T - 1)
        r = r0 + (r1 - r0) * u**0.8 + 0.018 * math.sin(u * 23 + ph[0]) * min(1, u * 6) + 0.012 * math.sin(u * 41 + ph[1])
        for k in range(S):
            f = k / S * 2 * math.pi
            q = r * (1 + 0.035 * math.sin(3 * f + ph[2] + u * 5) + 0.02 * math.sin(5 * f + ph[3] - u * 9))
            V.append(W0 + E * delka * u + a * math.cos(f) * q + b * math.sin(f) * q)
    F = [(i * S + k, i * S + (k + 1) % S, (i + 1) * S + (k + 1) % S, (i + 1) * S + k) for i in range(T - 1) for k in range(S)]
    o = sit('rukav', np.array(V), F, None, 1)
    m = bpy.data.materials.new('kozesina')
    m.use_nodes = True
    p = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value = (0.115, 0.058, 0.030, 1)
    p.inputs['Roughness'].default_value = 0.6
    o.data.materials.append(m)
    if chlup:
        ps = o.modifiers.new('srst', 'PARTICLE_SYSTEM').particle_system
        s = ps.settings
        s.type = 'HAIR'
        s.count, s.hair_length, s.hair_step = 11000, 0.115, 4
        s.use_advanced_hair = True
        s.normal_factor, s.tangent_factor = 0.05, 0.0
        s.object_align_factor = tuple(-E * 0.050)
        s.factor_random, s.brownian_factor = 0.022, 0.010
        s.child_type, s.rendered_child_count = 'INTERPOLATED', 5
        s.clump_factor, s.roughness_2 = 0.35, 0.03
        s.root_radius, s.tip_radius, s.radius_scale = 1.0, 0.1, 0.0046
        ps.seed = sem
    return o


# držení: PRAVÁ hněte hlavu a ramena, LEVÁ (zrcadlený sken) drží soška za boky; předloktí = od ruky k lokti
def ruce(snimek, chlup=True):
    k, q = math.sin(snimek * 2.1), math.cos(snimek * 1.7)
    V, F = sken(UCHOP)
    stred, zap = np.array([66.0, -34, 21]), np.array([10.0, 38, -84])
    for jm, zrc, E, N, P, sem in (
        ('prava', 1, (0.52, -0.62, -0.60), (-0.82, -0.30, -0.25), (0.168 + 0.006 * k, 0.0, 0.22 + 0.012 * q), 3),
        ('leva', -1, (-0.62, -0.52, -0.52), (0.80, -0.20, -0.45), (-0.178, 0.0, -0.22 + 0.010 * k), 8),
    ):
        M = osy((E[0] * zrc, E[1] + 0.02 * q, E[2] + 0.02 * k), (N[0] * zrc, N[1], N[2]))
        X = (V - stred) @ M.T / 100
        Z = (zap - stred) @ M.T / 100
        if zrc < 0:
            X[:, 0] *= -1
            Z[0] *= -1
        o = sit(jm, X + P, F if zrc > 0 else F[:, ::-1], None, 0)
        o.data.materials.append(kuze('kuze' + jm))
        rukav(Z + P, E, 0.37, 0.52, 3.8, sem, chlup)


def soska(out, W=1340, vz=56, snimek=0, nahled=0):
    from venuse import sit as vsit

    ruka = sken(UCHOP)  # načíst před založením scény (import maže scénu)
    assert len(ruka[0]) > 1000
    cisto()
    V, F = vsit(0.0075, [0.0, 0.30, 0.52, 0.70, 0.84, 0.94, 1.0, 1.0][snimek])
    o = sit('venuse', V, F, None, 0)
    o.data.materials.append(B.hlina('hlina'))
    ruce(snimek, not nahled)
    svetlo('AREA', (0.4, 5.2, 1.2), (0, 0, 0), 1500, (1.0, 0.52, 0.18), 5.5)
    svetlo('AREA', (-4.6, 2.4, 2.2), (0, 0, 0), 620, (1.0, 0.50, 0.16), 1.4)
    svetlo('AREA', (4.6, 2.6, 1.6), (0, 0, 0), 520, (1.0, 0.56, 0.22), 1.4)
    svetlo('AREA', (-2.4, -5.0, 3.2), (0, 0, 0), 330, (1.0, 0.70, 0.46), 2.2)
    kamera((0, -6.2, 2.0), (0.0, 0, -0.14), float(os.environ.get('SOSKA_OHN', 56)))
    rendruj(out, W, int(W * 0.86), vz, expozice=-0.1, look='AgX - Medium High Contrast')


def pletenina(W0, E, r0, r1, delka, barva):
    """pletený rukáv s lemem: zakryje řez skenu v zápěstí (žebrovaný lem, pak hladká pletenina)"""
    E = np.array(E, float) / np.linalg.norm(E)
    a = np.cross(E, [0, 1.0, 0])
    a /= np.linalg.norm(a)
    b = np.cross(E, a)
    T, S = 520, 288
    u = np.linspace(0, 1, T)[:, None]
    f = np.linspace(0, 2 * np.pi, S, endpoint=False)[None]
    lem = np.clip((0.55 - u * delka) / 0.05, 0, 1)  # první půldecimetr žebrovaný
    r = r0 + (r1 - r0) * np.clip((u * delka - 0.5) / 1.2, 0, 1) ** 0.7 + 0.055 * np.exp(-(((u * delka - 0.62) / 0.16) ** 2))
    r = r - 0.05 * np.exp(-u * delka / 0.05)
    r = r + lem * 0.016 * np.abs(np.sin(f * 36)) + (1 - lem) * 0.009 * np.abs(np.sin(f * 48 + (u * delka * 9 % 1 - 0.5) * 0)) * (0.7 + 0.3 * np.sin(u * delka * 2 * np.pi * 11))
    r = r + (1 - lem) * (0.030 * np.sin(u * delka * 7 + 1.4 * np.sin(f * 2)) + 0.014 * np.sin(u * delka * 17 + f * 3))
    X = W0 + E * (u * delka)[..., None] + (np.cos(f) * r)[..., None] * a + (np.sin(f) * r)[..., None] * b
    i = np.arange(T * S).reshape(T, S)
    F = np.stack([i[:-1], np.roll(i, -1, 1)[:-1], np.roll(i, -1, 1)[1:], i[1:]], -1).reshape(-1, 4)
    o = sit('rukav', X.reshape(-1, 3), F, None, 0)
    m = bpy.data.materials.new('vlna')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    p = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value = (*barva, 1)
    p.inputs['Roughness'].default_value = 0.9
    p.inputs['Sheen Weight'].default_value = 0.5
    p.inputs['Sheen Roughness'].default_value = 0.5
    t = n.new('ShaderNodeTexNoise')
    t.inputs['Scale'].default_value, t.inputs['Detail'].default_value = 60, 4
    g = n.new('ShaderNodeNewGeometry')
    l.new(g.outputs['Position'], t.inputs['Vector'])
    bu = n.new('ShaderNodeBump')
    bu.inputs['Strength'].default_value, bu.inputs['Distance'].default_value = 0.35, 0.01
    l.new(t.outputs['Fac'], bu.inputs['Height'])
    l.new(bu.outputs['Normal'], p.inputs['Normal'])
    o.data.materials.append(m)
    return o


# konce prstů skenu dlaně (x, z v mm) a směr prstu: podle nich se zbarví nehty
PRSTY = (((-20, 89), (-0.52, 0.86)), ((-50, 79), (-0.66, 0.75)), ((-58, 63), (-0.70, 0.71)), ((-71, 16), (-0.90, 0.43)))


def dlan(out, W=900, vz=72, detail=False):
    """hřbet pravé ruky na okenním skle, pohled z pokoje (P16): sken „Hand Nadia“, zápěstí v rukávu svetru"""
    from bpy_extras.object_utils import world_to_camera_view as w2c
    from mathutils import Vector

    V, F = sken(DLAN)
    cisto()
    N = np.zeros_like(V)
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    for i in range(3):
        np.add.at(N, F[:, i], n)
    N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
    neh = np.zeros(len(V))
    for (tx, tz), (dx, dz) in PRSTY:
        q = V[:, [0, 2]] - [tx - dx * 8.5, tz - dz * 8.5]
        l, w = q @ [dx, dz], q @ [-dz, dx]
        neh = np.maximum(neh, np.clip(1.6 - 1.6 * np.sqrt((l / 7.6) ** 2 + (w / 6.0) ** 2) * 0.8, 0, 1) * np.clip((N[:, 1] - 0.15) / 0.3, 0, 1))
    uh = math.radians(-42)  # předloktí svisle zdola, jako když se člověk opře o okno
    c, s = math.cos(uh), math.sin(uh)
    M = np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]) @ np.diag([-1.0, -1.0, 1.0])
    stred = np.array([14.0, 0, 8])
    X = (V - stred) @ M.T / 100
    o = sit('ruka', X, F, None, 0)
    at = o.data.color_attributes.new('nehet', 'FLOAT_COLOR', 'POINT')
    at.data.foreach_set('color', np.repeat(neh, 4).astype(np.float32))
    m = kuze('kuze', (0.74, 0.47, 0.35), 0.25)
    n, l = m.node_tree.nodes, m.node_tree.links
    p = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    ca = n.new('ShaderNodeVertexColor')
    ca.layer_name = 'nehet'
    mx = n.new('ShaderNodeMix')
    mx.data_type = 'RGBA'
    z = p.inputs['Base Color'].links[0].from_socket
    l.new(ca.outputs['Color'], mx.inputs['Factor'])
    l.new(z, mx.inputs[6])
    mx.inputs[7].default_value = (0.92, 0.62, 0.54, 1)
    l.new(mx.outputs[2], p.inputs['Base Color'])
    r = n.new('ShaderNodeMapRange')
    r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = 0.46, 0.20
    l.new(ca.outputs['Color'], r.inputs['Value'])
    l.new(r.outputs['Result'], p.inputs['Roughness'])
    o.data.materials.append(m)
    E = M @ np.array([0.62, 0.02, -0.78])
    zap = (np.array([36.0, -3, -46]) - stred) @ M.T / 100
    pletenina(zap, E, 0.375, 0.50, 5.0, (0.045, 0.085, 0.150))
    # pokoj: lampa vlevo za kamerou; venku studené světlo, které prosvítí okraje prstů
    if detail:  # P15: prsty s nehty zblízka v denním světle (jen výřez, 11,1 bodu na milimetr při W=2600)
        svetlo('AREA', (-7, -7.5, 7), (0, 0, 0.5), 1500, (1.0, 0.95, 0.88), 3.2)
        svetlo('AREA', (8, -7, 2), (0, 0, 0.3), 260, (0.72, 0.84, 1.0), 5)
        B.sc.render.use_border = B.sc.render.use_crop_to_border = True
        x0, x1, y0, y1 = (float(q) for q in os.environ.get('VYREZ', '0.30,0.80,0.05,0.33').split(','))  # palec pro P01: 0.24,0.66,0.225,0.50
        B.sc.render.border_min_x, B.sc.render.border_max_x = x0, x1
        B.sc.render.border_min_y, B.sc.render.border_max_y = 1 - y1, 1 - y0
        H = int(W * 1.62)
        kamera((0, -13.5, 0.2), (0.0, 0, -0.62), 128)
        return rendruj(out, W, H, vz, expozice=0.0, look='AgX - Medium High Contrast')
    svetlo('AREA', (-9, -5.4, 3.4), (0, 0, 0.1), 1500, (1.0, 0.83, 0.66), 1.9)
    svetlo('AREA', (8, -8, -4), (0, 0, 0), 130, (0.55, 0.68, 1.0), 5)
    svetlo('AREA', (5.5, 4.2, 4.5), (0, 0, 0.6), 430, (0.55, 0.70, 1.0), 3.6)
    svetlo('AREA', (-5.5, 4.6, 1.5), (0, 0, 0.4), 300, (0.48, 0.66, 1.0), 2.2)
    H = int(W * 1.62)
    kamera((0, -13.5, 0.2), (0.0, 0, -0.62), 128)
    rendruj(out, W, H, vz, expozice=0.0, look='AgX - Medium High Contrast')
    L = lambda q: w2c(B.sc, B.sc.camera, Vector([float(v) for v in q]))
    a, b, c = (L((np.array(q) - stred) @ M.T / 100) for q in ((14, 12, 4), (52, 10, 12), (-28, 8, -4)))
    print('STRED', round(a.x, 4), round(1 - a.y, 4), 'SIRKA', round(math.hypot(b.x - c.x, (b.y - c.y) * H / W), 4), 'POMER', H / W)


def mlha(ruka, out):
    """dech sražený na skle kolem ruky: z obrysu vykreslené dlaně, okraj 1/7 šířky navíc"""
    from PIL import Image
    from scipy.ndimage import distance_transform_edt, gaussian_filter

    a = np.array(Image.open(ruka).convert('RGBA'))[..., 3] / 255
    a = a[::2, ::2]
    o = round(a.shape[1] / 7)
    a = np.pad(a, o)
    r = np.random.default_rng(16)
    d = distance_transform_edt(a < 0.5)
    s = sum(gaussian_filter(r.normal(size=a.shape), q) * q * k for q, k in ((2, 0.5), (7, 0.9), (22, 1.4)))
    s = (s - s.mean()) / s.std()
    y = np.linspace(0, 1, a.shape[0])[:, None]
    m = np.exp(-(((d + 6 * s) / (o * 0.42)).clip(0) ** 1.35)) * np.clip(2.2 - 3.4 * y, 0, 1)
    k = (gaussian_filter((r.random(a.shape) > 0.985).astype(float), 0.6) * 1.6).clip(0, 1)  # jemné orosení
    m = (m * (0.62 + 0.13 * s) + 0.35 * k * (m > 0.12)).clip(0, 1)
    q = np.zeros((*a.shape, 4), np.uint8)
    q[..., :3] = (214, 228, 246)
    q[..., 3] = (gaussian_filter(m, 0.7) * 215).astype(np.uint8)
    Image.fromarray(q).save(out)


if __name__ == '__main__':
    if sys.argv[1] == 'mlha':
        mlha(*sys.argv[2:4])
    else:
        dict(soska=soska, dlan=dlan, nehty=lambda o, W=2600, vz=48: dlan(o, W, vz, True))[sys.argv[1]](os.path.abspath(sys.argv[2]), *[int(x) for x in sys.argv[3:]])

"""Obrazy k příběhu P14 Slza stará 13,8 miliardy let (3.2), vlastní modely v Cycles.
python3 tools/ilustrace/slza.py <scéna> <výstup.png> [šířka] [vzorků] [snímek okna]
kapka (slza, která láme obraz zimního okna vzhůru nohama), kapka_casa (táž slza před zbytkem hvězdy), kapky (rosa na skle), sklenice (voda na parapetu), voda (16 natočení molekuly vody), deuterium (8 natočení molekuly
s těžkým vodíkem), jadra (proton, neutron, deuterium, helium, lithium), hvezda (hmotná hvězda v řezu), zrna (prach v ledu)."""
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from zivot import B, LOOK, bpy, mista, rampa, uzly  # noqa: E402
from blender_ruce import cisto, rendruj, sit, svetlo  # noqa: E402
from blender_ruce import kamera as kamera_  # noqa: E402
from mikro import koule_sit, lesk, sklenena  # noqa: E402


def orto(sirka, dal=20):
    """rovnoběžná kamera zepředu (mřížky předmětů); sirka = šířka záběru"""
    o = kamera_((0, -dal, 0), (0, 0, 0), 50)
    o.data.type = 'ORTHO'
    o.data.ortho_scale = sirka
    return o


def otoceni(r):
    q = r.normal(size=4)
    q /= np.linalg.norm(q)
    w, x, y, z = q
    return np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])


HDR = '/tmp/hdr/zima4k.hdr'  # Poly Haven „Stierberg Sunrise“ (G. Wronkowski), CC0; stejné panorama jako okno příběhu


def svet_hdr(az, sila=1.0):
    """okolí z panoramatu; kamera hledí po ose +y a vidí azimut az (0 = střed panoramatu)"""
    w = bpy.data.worlds.new('pano')
    B.sc.world = w
    w.use_nodes = True
    N, l = w.node_tree.nodes, w.node_tree.links
    N.clear()
    c, m, t, g, u = (N.new(q) for q in ('ShaderNodeTexCoord', 'ShaderNodeMapping', 'ShaderNodeTexEnvironment', 'ShaderNodeBackground', 'ShaderNodeOutputWorld'))
    t.image = bpy.data.images.load(HDR)
    m.inputs['Rotation'].default_value[2] = math.radians(-90 - az)
    g.inputs['Strength'].default_value = sila
    l.new(c.outputs['Generated'], m.inputs['Vector'])
    l.new(m.outputs['Vector'], t.inputs['Vector'])
    l.new(t.outputs['Color'], g.inputs['Color'])
    l.new(g.outputs['Background'], u.inputs['Surface'])


def voda_material(jm='voda', ior=1.333, barva_=(1, 1, 1)):
    m = bpy.data.materials.new(jm)
    m.use_nodes = True
    b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*barva_, 1)
    b.inputs['Roughness'].default_value = 0.0
    b.inputs['Transmission Weight'].default_value = 1.0
    b.inputs['IOR'].default_value = ior
    return m


def rendruj_hdr(out, W, H, vz, expozice=0.0, pohled=('AgX', 'AgX - Medium High Contrast')):
    """jako rendruj(), ale okolí zůstane z panoramatu a sklo je neprůhledné (obraz okolí je v lomu)"""
    sc = B.sc
    sc.render.engine = 'CYCLES'
    sc.render.film_transparent = True
    sc.cycles.film_transparent_glass = False
    sc.render.resolution_x, sc.render.resolution_y, sc.cycles.samples = W, H, vz
    sc.view_settings.view_transform, sc.view_settings.look = pohled
    sc.view_settings.exposure = expozice
    sc.cycles.transmission_bounces = sc.cycles.max_bounces = 14
    sc.cycles.caustics_refractive = sc.cycles.caustics_reflective = False
    sc.cycles.use_denoising = True
    sc.render.image_settings.file_format, sc.render.image_settings.color_mode = 'PNG', 'RGBA'
    sc.render.filepath = out
    bpy.ops.render.render(write_still=True)


def slza_sit():
    n = 200
    T = np.linspace(0, math.pi, n)
    r = np.sin(T) * np.sin(T / 2) ** 1.55
    r = r / r.max() * 0.80
    z = np.cos(T) * 1.32 + 0.10 * np.exp(-((T / 0.35) ** 2))
    S = 200
    V = [(q * math.cos(a), -q * math.sin(a) * 0.74, h) for q, h in zip(r, z) for a in np.linspace(0, 2 * math.pi, S, endpoint=False)]
    F = [(i * S + k, i * S + (k + 1) % S, (i + 1) * S + (k + 1) % S, (i + 1) * S + k) for i in range(n - 1) for k in range(S)]
    sit('slza', np.array(V), F, None, 0).data.materials.append(voda_material())


def kapka(out, W=900, vz=128):
    """slza na skle: krajina za oknem je v ní převrácená; okolí průhledné"""
    cisto()
    slza_sit()
    svet_hdr(44)
    kamera_((0, -9, 0.05), (0, 0, 0.02), 108)
    rendruj_hdr(out, W, int(W * 1.42), vz, -1.1)


def kapka_casa(out, W=900, vz=160, dal=14, sila=180, uhel=150):
    """táž slza před zbytkem po výbuchu hvězdy Cassiopeia A (snímek dalekohledu Webb, dist/obr/p14_casa.webp): láme ho vzhůru nohama.
    Snímek je svítící deska za slzou, kamera ji nevidí; malé okno vlevo nahoře dělá odlesk hladiny."""
    from PIL import Image

    cisto()
    slza_sit()
    Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../dist/obr/p14_casa.webp')).convert('RGB').save('/tmp/casa.png')

    def deska(jm, stred, rozmer, sila, obraz=None):
        a, b = rozmer[0] / 2, rozmer[1] / 2
        x, y, z = stred
        o = sit(jm, np.array([(x - a, y, z - b), (x + a, y, z - b), (x + a, y, z + b), (x - a, y, z + b)]), [(0, 1, 2, 3)], None, 0)
        me = o.data
        uv = me.uv_layers.new(name='uv')
        for i, q in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
            uv.data[i].uv = q
        m = bpy.data.materials.new(jm)
        m.use_nodes = True
        N, l = m.node_tree.nodes, m.node_tree.links
        N.clear()
        e, u = N.new('ShaderNodeEmission'), N.new('ShaderNodeOutputMaterial')
        e.inputs['Strength'].default_value = sila
        if obraz:
            t = N.new('ShaderNodeTexImage')
            t.image = bpy.data.images.load(obraz)
            t.extension = 'CLIP'
            l.new(t.outputs['Color'], e.inputs['Color'])
        l.new(e.outputs[0], u.inputs['Surface'])
        me.materials.append(m)
        o.visible_camera = o.visible_diffuse = o.visible_shadow = False
        return o

    deska('casa', (0, dal, 0), (dal * uhel / 100, dal * uhel / 100 * 1.145), sila / 100, '/tmp/casa.png').visible_glossy = False
    m = bpy.data.materials.new('odlesk')
    m.use_nodes = True
    N, l = m.node_tree.nodes, m.node_tree.links
    N.clear()
    e, u = N.new('ShaderNodeEmission'), N.new('ShaderNodeOutputMaterial')
    e.inputs['Strength'].default_value = 24
    l.new(e.outputs[0], u.inputs['Surface'])
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, location=(-5.5, -5.2, 5.2))
    o = bpy.context.object
    o.scale = (0.8, 0.8, 1.5)
    o.data.materials.append(m)
    o.visible_camera = o.visible_transmission = False
    kamera_((0, -9, 0.05), (0, 0, 0.02), 108)
    rendruj_hdr(out, W, int(W * 1.42), vz, 0.0, ('Standard', 'None'))


def kapky(out, W=2000, vz=48):
    """rosa na okenní tabulce: stovky kapek, dole a u krajů víc (16 : 9, průhledné okolí)"""
    cisto()
    r = np.random.default_rng(7)
    voda_ = voda_material()
    B0, A = 16.0, 9.0
    P = []
    for _ in range(26000):
        x, z = r.uniform(-B0 / 2, B0 / 2), r.uniform(-A / 2, A / 2)
        k = max((abs(x) / (B0 / 2)) ** 3, ((-z + 0.6) / (A / 2 + 0.6)) ** 2 if z < 0.6 else 0, 0.35 * (max(0, z) / (A / 2)) ** 4)
        if r.random() > 0.04 + 0.96 * k:
            continue
        q = 0.018 + 0.10 * r.random() ** 5 * (0.4 + k)
        if all((x - a) ** 2 + (z - b) ** 2 > (q + c) ** 2 * 1.25 for a, b, c in P[-900:]):
            P.append((x, z, q))
        if len(P) >= 1500:
            break
    V, F = [], []
    U, W_ = 9, 20
    for x, z, q in P:
        f = r.uniform(0, 6.28, 3)
        i0 = len(V)
        for i in range(U):
            t = (i / (U - 1)) * math.pi / 2
            for k in range(W_):
                a = 2 * math.pi * k / W_
                R = q * (1 + 0.13 * math.sin(2 * a + f[0]) + 0.07 * math.sin(3 * a + f[1]))
                V.append((x + R * math.cos(t) * math.cos(a), -q * 0.55 * math.sin(t), z + R * math.cos(t) * math.sin(a) * 1.08 - q * 0.15 * math.sin(t)))
        for i in range(U - 1):
            for k in range(W_):
                F.append((i0 + i * W_ + k, i0 + i * W_ + (k + 1) % W_, i0 + (i + 1) * W_ + (k + 1) % W_, i0 + (i + 1) * W_ + k))
        i1 = len(V)
        V.append((x, 0.0, z))
        F += [(i0 + (k + 1) % W_, i0 + k, i1) for k in range(W_)]
    sit('kapky', np.array(V), F, None, 0).data.materials.append(voda_)
    svet_hdr(44)
    o = kamera_((0, -20, 0), (0, 0, 0), 50)
    o.data.type = 'ORTHO'
    o.data.ortho_scale = B0
    rendruj_hdr(out, W, W * 9 // 16, vz, -1.1)


def sklenice(out, W=900, vz=160):
    """sklenice vody na okenním parapetu; okolí průhledné kromě parapetu"""
    cisto()
    S = 160
    R, H, t = 0.78, 2.3, 0.045

    def rot(prof, jm, mat):
        V = [(q * math.cos(a), -q * math.sin(a), h) for q, h in prof for a in np.linspace(0, 2 * math.pi, S, endpoint=False)]
        F = [(i * S + k, i * S + (k + 1) % S, (i + 1) * S + (k + 1) % S, (i + 1) * S + k) for i in range(len(prof) - 1) for k in range(S)]
        o = sit(jm, np.array(V), F, None, 0)
        o.data.materials.append(mat)
        return o

    e = np.linspace(0, math.pi, 9)
    sklo_ = [(1e-4, 0), (R * 0.86 - 0.03, 0), (R * 0.86, 0.03)] + [(R * (0.86 + 0.14 * u), 0.03 + (H - 0.03) * u) for u in np.linspace(0.05, 0.985, 24)]
    sklo_ += [(R - t / 2 + t / 2 * math.cos(a), H + t / 2 * math.sin(a)) for a in e]
    sklo_ += [(R * (0.86 + 0.14 * u) - t, 0.03 + (H - 0.03) * u) for u in np.linspace(0.98, 0.09, 24)] + [(R * 0.80, 0.16), (1e-4, 0.15)]
    rot(sklo_[::-1], 'sklo', voda_material('sklo', 1.48, (0.97, 0.99, 1.0)))
    hl = 0.66  # hladina
    vo = [(1e-4, 0.147), (R * 0.80 + 0.004, 0.157)] + [(R * (0.86 + 0.14 * u) - t + 0.004, 0.03 + (H - 0.03) * u) for u in np.linspace(0.09, hl, 24)]
    vo += [(R * (0.86 + 0.14 * hl) - t - 0.03, 0.03 + (H - 0.03) * hl - 0.02), (1e-4, 0.03 + (H - 0.03) * hl - 0.024)]
    rot(vo[::-1], 'voda', voda_material('voda', 1.333, (0.94, 0.98, 1.0)))
    # parapet
    m, b, N, l = uzly('parapet')
    b.inputs['Base Color'].default_value = (0.20, 0.115, 0.06, 1)
    b.inputs['Roughness'].default_value = 0.42
    g = N('ShaderNodeNewGeometry')
    x = N('ShaderNodeMapping')
    x.inputs['Scale'].default_value = (0.35, 5.0, 1)
    l.new(g.outputs['Position'], x.inputs['Vector'])
    s = N('ShaderNodeTexNoise', Scale=2.2, Detail=10, Roughness=0.65, Distortion=0.5)
    l.new(x.outputs['Vector'], s.inputs['Vector'])
    c = rampa(N, [(0.32, (0.055, 0.028, 0.014)), (0.60, (0.27, 0.155, 0.080)), (0.8, (0.34, 0.21, 0.12))])
    l.new(s.outputs['Fac'], c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Base Color'])
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.2, -0.2))
    o = bpy.context.object
    o.scale = (14, 3.4, 0.4)
    o.data.materials.append(m)
    svet_hdr(44)
    kamera_((0.1, -9.5, 2.6), (0, 0, 1.05), 82)
    rendruj_hdr(out, W, int(W * 1.1), vz, -0.7)


ROH = math.radians(104.45)


def molekuly(out, W, vz, sl, rd, tezka, sd):
    cisto()
    r = np.random.default_rng(sd)
    ky, vo, de = lesk('kyslik', (0.80, 0.035, 0.022), 0.22, 0.25), lesk('vodik', (0.98, 0.985, 1.0), 0.22, 0.30, em=0.10), lesk('deuterium', (0.10, 0.52, 1.0), 0.20, 0.30, em=0.55)
    X = {k: [] for k in 'OHD'}
    for i in range(sl * rd):
        c = np.array([(i % sl - (sl - 1) / 2) * 4.6, 0, ((rd - 1) / 2 - i // sl) * 4.6])
        M = otoceni(r)
        if tezka:  # těžký vodík vždy k divákovi
            for _ in range(200):
                d = M @ np.array([math.cos(ROH / 2), 0, -math.sin(ROH / 2)])
                if d[1] < -0.25 and abs(d[0]) > 0.35:
                    break
                M = otoceni(r)
        t = np.array([0.28, 0, 0])
        X['O'].append(c + M @ (np.zeros(3) - t))
        X['H'].append(c + M @ (np.array([math.cos(ROH / 2), 0, math.sin(ROH / 2)]) * 0.98 - t))
        X['D' if tezka else 'H'].append(c + M @ (np.array([math.cos(ROH / 2), 0, -math.sin(ROH / 2)]) * 0.98 - t))
    koule_sit('O', X['O'], 1.42, ky, 6)
    koule_sit('H', X['H'], 1.02, vo, 6)
    if X['D']:
        koule_sit('D', X['D'], 1.10, de, 6)
    svetlo('SUN', (-3, -5, 6), (0, 0, 0), 2.6, (1.0, 0.95, 0.88), 0.25)
    svetlo('SUN', (5, 2, -3), (0, 0, 0), 2.0, (0.35, 0.62, 1.0), 0.4)
    orto(4.6 * sl)
    rendruj(out, W, W * rd // sl, vz, pozadi=(0.12, 0.24, 0.42), sila=1.1, expozice=0.35, look=LOOK)


def voda(out, W=1024, vz=48):
    molekuly(out, W, vz, 4, 4, False, 18)


def deuterium(out, W=1280, vz=64):
    molekuly(out, W, vz, 4, 2, True, 2)


def hrdina(out, W=1400, vz=96):
    """velká molekula zblízka, vlevo obyčejná voda, vpravo s jedním deuteriem (stejné natočení)"""
    cisto()
    ky, vo, de = lesk('kyslik', (0.80, 0.030, 0.020), 0.20, 0.25), lesk('vodik', (0.98, 0.985, 1.0), 0.20, 0.30, em=0.10), lesk('deuterium', (0.05, 0.40, 1.0), 0.18, 0.30, em=0.45)
    f, k = math.radians(-14), math.radians(16)
    Ry = np.array([[math.cos(f), 0, math.sin(f)], [0, 1, 0], [-math.sin(f), 0, math.cos(f)]])
    Rx = np.array([[1, 0, 0], [0, math.cos(k), -math.sin(k)], [0, math.sin(k), math.cos(k)]])
    for i, x in enumerate((-2.6, 2.6)):
        c = np.array([x, 0, -0.35])
        h = [Rx @ Ry @ (np.array([s * math.sin(ROH / 2), -0.12, math.cos(ROH / 2)]) * 1.12) for s in (-1, 1)]
        koule_sit('O' + str(i), [c], 1.46, ky, 7)
        koule_sit('H' + str(i), [c + h[0]], 1.04, vo, 7)
        koule_sit('X' + str(i), [c + h[1]], 1.04 if i == 0 else 1.10, vo if i == 0 else de, 7)
    svetlo('AREA', (-6, -7, 8), (0, 0, 0), 900, (1.0, 0.95, 0.88), 4, 6)
    svetlo('AREA', (7, 1, -4), (0, 0, 0), 500, (0.35, 0.62, 1.0), 4, 6)
    orto(10.4)
    rendruj(out, W, W // 2, vz, pozadi=(0.12, 0.24, 0.42), sila=1.1, expozice=0.35, look=LOOK)


def jadra(out, W=1280, vz=64):
    """mřížka 5 × 3: proton, neutron, 3× deuterium | 5× helium | 3× lithium, 2× tritium"""
    cisto()
    r = np.random.default_rng(20)
    pr, ne = lesk('proton', (1.0, 0.30, 0.035), 0.22, 0.3, em=0.16), lesk('neutron', (0.42, 0.52, 0.66), 0.20, 0.25, em=0.03)
    P, N = [], []

    def dej(i, body, druh):
        c = np.array([(i % 5 - 2) * 5.0, 0, (1 - i // 5) * 5.0])
        M = otoceni(r)
        for b, d in zip(np.array(body, float), druh):
            (P if d == 'p' else N).append(c + M @ b)

    s = 1 / math.sqrt(2)
    D = [(-0.84, 0, 0), (0.84, 0, 0)]
    HE = np.array([(1, 0, -s), (-1, 0, -s), (0, 1, s), (0, -1, s)]) * 0.92
    LI = np.array([(1, 0, -s), (-1, 0, -s), (0, 1, s), (0, -1, s), (1.05, 1.05, 0.9), (-1.05, 0.95, -1.0), (1.0, -1.15, -0.75)]) * 0.86
    T = np.array([(0, 0, 1.0), (0.87, 0, -0.5), (-0.87, 0, -0.5)]) * 0.98
    dej(0, [(0, 0, 0)], 'p')
    dej(1, [(0, 0, 0)], 'n')
    for i in (2, 3, 4):
        dej(i, D, 'pn')
    for i in range(5, 10):
        dej(i, HE, 'ppnn')
    for i in (10, 11, 12):
        dej(i, LI, 'pppnnnn')
    for i in (13, 14):
        dej(i, T, 'pnn')
    koule_sit('p', P, 1.0, pr, 6)
    koule_sit('n', N, 1.0, ne, 6)
    svetlo('SUN', (-3, -5, 6), (0, 0, 0), 2.4, (1.0, 0.95, 0.88), 0.25)
    svetlo('SUN', (5, 2, -3), (0, 0, 0), 2.6, (1.0, 0.62, 0.32), 0.4)
    orto(25.0)
    rendruj(out, W, W * 3 // 5, vz, pozadi=(0.34, 0.20, 0.12), sila=0.9, expozice=0.1, look=LOOK)


def hvezda(out, W=1200, vz=48):
    """hmotná hvězda před výbuchem v řezu: slupky jako cibule (vodík, helium, uhlík, neon a kyslík, křemík, železné jádro).
    Slupky jsou kvůli viditelnosti zvětšené, ve skutečnosti je jádro proti obalu nepatrné."""
    cisto()
    R = 1.0
    f0, f1 = math.radians(-128), math.radians(-8)  # výřez směrem ke kameře (−y)
    # povrch bez výřezu
    A, T_ = 220, 120
    V, F = [], []
    fi = np.linspace(f1, f0 + 2 * math.pi, A)
    for t in np.linspace(0, math.pi, T_):
        for f in fi:
            V.append((math.sin(t) * math.cos(f), math.sin(t) * math.sin(f), math.cos(t)))
    for i in range(T_ - 1):
        for k in range(A - 1):
            F.append((i * A + k, i * A + k + 1, (i + 1) * A + k + 1, (i + 1) * A + k))
    m, b, N, l = uzly('povrch')
    g = N('ShaderNodeNewGeometry')
    s = N('ShaderNodeTexNoise', Scale=3.2, Detail=10, Roughness=0.62, Distortion=0.6)
    l.new(g.outputs['Position'], s.inputs['Vector'])
    vo = N('ShaderNodeTexVoronoi', Scale=9)
    l.new(g.outputs['Position'], vo.inputs['Vector'])
    x = N('ShaderNodeMath', operation='MULTIPLY_ADD')
    x.inputs[1].default_value, x.inputs[2].default_value = -0.35, 0.16
    l.new(vo.outputs['Distance'], x.inputs[0])
    y = N('ShaderNodeMath', operation='ADD')
    l.new(s.outputs['Fac'], y.inputs[0])
    l.new(x.outputs[0], y.inputs[1])
    c = rampa(N, [(0.30, (0.20, 0.012, 0.002)), (0.52, (0.80, 0.10, 0.012)), (0.72, (1.0, 0.36, 0.06)), (0.88, (1.0, 0.70, 0.26))])
    l.new(y.outputs[0], c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 1.15
    b.inputs['Base Color'].default_value = (0.05, 0.01, 0.0, 1)
    sit('povrch', np.array(V), F, None, 0).data.materials.append(m)
    # dvě plochy řezu: barva podle vzdálenosti od středu
    mr, b, N, l = uzly('rez')
    g = N('ShaderNodeNewGeometry')
    d = N('ShaderNodeVectorMath', operation='LENGTH')
    l.new(g.outputs['Position'], d.inputs[0])
    s = N('ShaderNodeTexNoise', Scale=5.5, Detail=9, Roughness=0.62, Distortion=1.2)
    l.new(g.outputs['Position'], s.inputs['Vector'])
    a = N('ShaderNodeMath', operation='MULTIPLY_ADD')
    a.inputs[1].default_value, a.inputs[2].default_value = 0.050, -0.025
    l.new(s.outputs['Fac'], a.inputs[0])
    e = N('ShaderNodeMath', operation='ADD')
    l.new(d.outputs['Value'], e.inputs[0])
    l.new(a.outputs[0], e.inputs[1])
    SL = [0.155, 0.275, 0.415, 0.555, 0.715, 1.0]
    BA = [(0.62, 0.78, 1.0), (0.86, 0.90, 1.0), (1.0, 0.92, 0.62), (1.0, 0.66, 0.22), (1.0, 0.40, 0.08), (0.62, 0.095, 0.015)]
    c = N('ShaderNodeValToRGB')
    el = c.color_ramp.elements
    P = []
    for i, (r1, col) in enumerate(zip(SL, BA)):
        r0 = 0 if i == 0 else SL[i - 1]
        P += [(r0 + 0.008, tuple(q * 1.0 for q in col)), (r1 - 0.010, tuple(q * 0.62 for q in col))]
    while len(el) < len(P):
        el.new(0.5)
    for q, (p, col) in zip(el, P):
        q.position, q.color = min(1, max(0, p)), (*col, 1)
    l.new(e.outputs[0], c.inputs['Fac'])
    j = N('ShaderNodeMapRange')
    j.inputs['To Min'].default_value, j.inputs['To Max'].default_value = 0.55, 1.5
    l.new(s.outputs['Fac'], j.inputs['Value'])
    l.new(c.outputs['Color'], b.inputs['Emission Color'])
    sil = N('ShaderNodeMath', operation='MULTIPLY')
    sil.inputs[1].default_value = 1.35
    l.new(j.outputs[0], sil.inputs[0])
    l.new(sil.outputs[0], b.inputs['Emission Strength'])
    b.inputs['Base Color'].default_value = (0, 0, 0, 1)
    for f in (f0, f1):
        V = [(0, 0, 0)]
        F = []
        for i, t in enumerate(np.linspace(0, math.pi, 121)):
            V.append((math.sin(t) * math.cos(f) * R, math.sin(t) * math.sin(f) * R, math.cos(t) * R))
            if i:
                F.append((0, i, i + 1))
        sit('rez', np.array(V), F, None, 0, False).data.materials.append(mr)
    # železné jádro celé, svítí nejvíc
    mj, b, N, l = uzly('jadro')
    b.inputs['Emission Color'].default_value = (0.66, 0.82, 1.0, 1)
    b.inputs['Emission Strength'].default_value = 2.6
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=SL[0] * 0.97)
    bpy.ops.object.shade_smooth()
    bpy.context.object.data.materials.append(mj)
    svetlo('AREA', (-3, -4, 3), (0, 0, 0), 30, (1.0, 0.8, 0.6), 3)
    kamera_((0.75, -7.2, 2.1), (0, 0, 0), 112)
    jm = ['zelezo', 'kremik', 'kyslik', 'uhlik', 'helium', 'vodik']
    u = np.array([math.cos(f1), math.sin(f1), 0])
    mista(out, stred=(0, 0, 0), **{q: u * ((0 if i == 0 else SL[i - 1]) + SL[i]) / 2 * 0.80 + np.array([0, 0, ((0 if i == 0 else SL[i - 1]) + SL[i]) / 2 * 0.60]) for i, q in enumerate(jm)})
    rendruj(out, W, W, vz, expozice=0.0, look=LOOK)


def zrna(out, W=1290, vz=48, s_ledem=1):
    """šest zrnek prachu obalených ledem (3 × 2): tmavé kamenné jádro, průsvitná slupka; s_ledem 0 = holá jádra"""
    cisto()
    r = np.random.default_rng(260)
    ka, b, N, l = uzly('kamen')
    g = N('ShaderNodeNewGeometry')
    s = N('ShaderNodeTexNoise', Scale=1.6, Detail=10, Roughness=0.7)
    l.new(g.outputs['Position'], s.inputs['Vector'])
    c = rampa(N, [(0.35, (0.035, 0.022, 0.016)), (0.65, (0.24, 0.14, 0.085))])
    l.new(s.outputs['Fac'], c.inputs['Fac'])
    l.new(c.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.85
    u = N('ShaderNodeBump', Strength=1.0, Distance=0.25)
    l.new(s.outputs['Fac'], u.inputs['Height'])
    l.new(u.outputs['Normal'], b.inputs['Normal'])
    led = sklenena('led', (0.62, 0.84, 1.0), (0.60, 0.86, 1.0), 0.16, 1.9, 0.30)
    b = next(x for x in led.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    b.inputs['Roughness'].default_value = 0.10
    n, l = led.node_tree.nodes, led.node_tree.links
    s = n.new('ShaderNodeTexNoise')
    s.inputs['Scale'].default_value, s.inputs['Detail'].default_value = 3.0, 8
    g = n.new('ShaderNodeNewGeometry')
    l.new(g.outputs['Position'], s.inputs['Vector'])
    u = n.new('ShaderNodeBump')
    u.inputs['Strength'].default_value, u.inputs['Distance'].default_value = 0.6, 0.12
    l.new(s.outputs['Fac'], u.inputs['Height'])
    l.new(u.outputs['Normal'], b.inputs['Normal'])
    jin = lesk('jinovatka', (0.86, 0.95, 1.0), 0.3, 0.3, em=0.20)
    for i in range(6):
        c = np.array([(i % 3 - 1) * 4.2, 0, (0.5 - i // 3) * 4.2])
        q = r.normal(size=(9, 3)) * np.array([1.3, 2.2, 3.6, 1.0, 1.8, 2.9, 4.6, 0.8, 6.0])[:, None] * 0.55
        k = r.uniform(0, 6.28, 9)
        for ra, sila, mat, de in ((0.98, 0.30, ka, 6), (1.62, 0.20, led, 6))[: 1 + s_ledem]:
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=de, radius=1)
            o = bpy.context.object
            for v in o.data.vertices:
                p = np.array(v.co)
                h = sum(math.sin(float(p @ a) * 1.6 + b_) / (1 + 0.45 * j) for j, (a, b_) in enumerate(zip(q, k))) / 2.6
                v.co = p * ra * (1 + sila * h)
            o.location = c
            bpy.ops.object.shade_smooth()
            o.data.materials.append(mat)
            if mat is led:
                o.visible_shadow = o.visible_diffuse = o.visible_glossy = False
                X = np.array([v.co for v in o.data.vertices])
                X = X[r.integers(0, len(X), 130)] * 1.004 + c
                koule_sit('jin', X, r.uniform(0.012, 0.045, len(X)), jin, 1)
    svetlo('SUN', (-4, -3.5, 5), (0, 0, 0), 3.4, (0.80, 0.90, 1.0), 0.15)
    svetlo('SUN', (5, 3.0, -2), (0, 0, 0), 3.0, (1.0, 0.52, 0.30), 0.3)
    B.sc.cycles.transparent_max_bounces = 10
    orto(12.6)
    rendruj(out, W, W * 2 // 3, vz, pozadi=(0.05, 0.08, 0.14), sila=0.8, expozice=0.15, look=LOOK)


SCENY = dict(hrdina=hrdina, kapka=kapka, kapka_casa=kapka_casa, kapky=kapky, sklenice=sklenice, voda=voda, deuterium=deuterium, jadra=jadra, hvezda=hvezda, zrna=zrna)
if __name__ == '__main__':
    SCENY[sys.argv[1]](os.path.abspath(sys.argv[2]), *[int(x) if x.isdigit() else x for x in sys.argv[3:]])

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
    p.inputs['Base Color'].default_value = (0.075, 0.036, 0.018, 1)
    p.inputs['Roughness'].default_value = 0.6
    o.data.materials.append(m)
    if chlup:
        ps = o.modifiers.new('srst', 'PARTICLE_SYSTEM').particle_system
        s = ps.settings
        s.type = 'HAIR'
        s.count, s.hair_length, s.hair_step = 9000, 0.20, 4
        s.use_advanced_hair = True
        s.normal_factor, s.tangent_factor = 0.05, 0.0
        s.object_align_factor = tuple(-E * 0.085)
        s.factor_random, s.brownian_factor = 0.022, 0.010
        s.child_type, s.rendered_child_count = 'INTERPOLATED', 5
        s.clump_factor, s.roughness_2 = 0.35, 0.03
        s.root_radius, s.tip_radius, s.radius_scale = 1.0, 0.1, 0.006
        ps.seed = sem
    return o


# držení: PRAVÁ hněte hlavu a ramena, LEVÁ (zrcadlený sken) drží soška za boky; předloktí = od ruky k lokti
def ruce(snimek, chlup=True):
    k, q = math.sin(snimek * 2.1), math.cos(snimek * 1.7)
    V, F = sken(UCHOP)
    stred, zap = np.array([66.0, -34, 21]), np.array([10.0, 38, -84])
    for jm, zrc, E, N, P, sem in (
        ('prava', 1, (0.52, -0.62, -0.60), (-0.82, -0.30, -0.25), (0.185 + 0.006 * k, 0.0, 0.22 + 0.012 * q), 3),
        ('leva', -1, (-0.62, -0.52, -0.52), (0.80, -0.20, -0.45), (-0.195, 0.0, -0.22 + 0.010 * k), 8),
    ):
        M = osy((E[0] * zrc, E[1] + 0.02 * q, E[2] + 0.02 * k), (N[0] * zrc, N[1], N[2]))
        X = (V - stred) @ M.T / 100
        Z = (zap - stred) @ M.T / 100
        if zrc < 0:
            X[:, 0] *= -1
            Z[0] *= -1
        o = sit(jm, X + P, F if zrc > 0 else F[:, ::-1], None, 0)
        o.data.materials.append(kuze('kuze' + jm))
        rukav(Z + P, E, 0.43, 0.66, 3.6, sem, chlup)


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


if __name__ == '__main__':
    dict(soska=soska)[sys.argv[1]](os.path.abspath(sys.argv[2]), *[int(x) for x in sys.argv[3:]])

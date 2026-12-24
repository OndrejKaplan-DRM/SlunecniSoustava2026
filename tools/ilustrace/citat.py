"""Rutherfordův výrok pro P16 (3.2): patnáctipalcový granát a arch hedvábného papíru, vlastní modely, metry.
python3 tools/ilustrace/citat.py papir0|papir1|granat <výstup.png> [šířka] [vzorků]
python3 tools/ilustrace/citat.py navrat <složka> [šířka] [vzorků] [od] [do]   návrat střely do kamery, NAVRAT snímků
papir0 = visící papír, papir1 = tentýž papír prohnutý nárazem, granat = střela ráže 38,1 cm (15 palců), průhledné pozadí.
Kamera je u všech tří stejná; aplikace (src/render/pribehy/atom_folie.js) posouvá střelu po ose x."""
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'postavy'))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import blender_ruce as B  # noqa: E402
from blender_ruce import cisto, kamera, rendruj, sit, svetlo  # noqa: E402
from mikro import lesk  # noqa: E402
from predmety import kov, kvadr, valec  # noqa: E402

STRED = (0.0, 0.0, 1.42)  # kam střela míří
SIR, VYS, HORE = 2.7, 2.35, 2.62  # arch papíru a výška šňůry


def papir_material():
    m = bpy.data.materials.new('papir')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    for x in list(n):
        n.remove(x)
    o = n.new('ShaderNodeOutputMaterial')
    d, t, mx, pr, mx2 = [n.new(q) for q in ('ShaderNodeBsdfDiffuse', 'ShaderNodeBsdfTranslucent', 'ShaderNodeMixShader', 'ShaderNodeBsdfTransparent', 'ShaderNodeMixShader')]
    d.inputs[0].default_value = (0.90, 0.87, 0.82, 1)
    t.inputs[0].default_value = (0.98, 0.93, 0.84, 1)
    mx.inputs[0].default_value = 0.62
    # vlákna: jemně proměnlivá průsvitnost
    g = n.new('ShaderNodeNewGeometry')
    s = n.new('ShaderNodeTexNoise')
    s.inputs['Scale'].default_value = 9
    s.inputs['Detail'].default_value = 12
    s.inputs['Roughness'].default_value = 0.7
    l.new(g.outputs['Position'], s.inputs['Vector'])
    r = n.new('ShaderNodeMapRange')
    r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = 0.02, 0.22
    l.new(s.outputs['Fac'], r.inputs['Value'])
    l.new(d.outputs[0], mx.inputs[1])
    l.new(t.outputs[0], mx.inputs[2])
    l.new(r.outputs['Result'], mx2.inputs[0])
    l.new(mx.outputs[0], mx2.inputs[1])
    l.new(pr.outputs[0], mx2.inputs[2])
    l.new(mx2.outputs[0], o.inputs[0])
    return m


def sum2(Y, Z, sem, okt):
    """hladký šum v rovině papíru"""
    from scipy.ndimage import map_coordinates

    r = np.random.default_rng(sem)
    o = np.zeros_like(Y)
    for n, a in okt:
        A = r.random((n + 3, n + 3))
        o += a * map_coordinates(A, [(Z - Z.min()) / np.ptp(Z) * n + 1, (Y - Y.min()) / np.ptp(Y) * n + 1], order=3, mode='nearest')
    return o


def papir(naraz):
    ny, nz = 520, 460
    y, z = np.meshgrid(np.linspace(-SIR / 2, SIR / 2, ny), np.linspace(HORE - VYS, HORE, nz))
    dole = (HORE - z) / VYS  # 0 nahoře u šňůry, 1 dole
    # zavěšení na třech kolících: jemné záhyby od kolíků a prověšení mezi nimi
    x = 0.030 * dole**0.6 * np.cos(y * 7.4) + 0.05 * dole * np.sin(y * 2.1 + 0.6)
    z = z - 0.030 * (1 - dole) * np.sin(np.abs(y) / (SIR / 2) * 2 * math.pi - math.pi / 2) * 0.5 - 0.015 * (1 - dole)
    # přehyby ze složení archu
    for y0 in (-0.675, 0.0, 0.675):
        x = x + 0.012 * np.exp(-np.abs(y - y0) / 0.02)
    for z0 in (0.86, 1.45, 2.04):
        x = x - 0.012 * np.exp(-np.abs(z - z0) / 0.02)
    # pomačkání: ostré hřebínky
    s = sum2(y, z, 3, [(9, 1.0), (17, 0.55), (34, 0.3)])
    x = x + 0.085 * np.abs(s - np.median(s)) ** 0.8
    t = sum2(y, z, 8, [(60, 1.0), (120, 0.6)])
    x = x + 0.010 * np.abs(t - np.median(t))
    if naraz:
        ro = np.hypot(y - STRED[1], z - STRED[2])
        f = np.arctan2(z - STRED[2], y - STRED[1])
        x = x + 0.52 * np.exp(-((ro / 0.40) ** 1.5)) + 0.045 * np.exp(-((ro - 0.45) ** 2) / 0.09) * np.cos(f * 13 + np.sin(f * 3) * 1.3)
        # okraje se přitáhnou k místu nárazu
        y = y - 0.10 * (y - STRED[1]) * np.exp(-((ro / 0.9) ** 2))
        z = z - 0.10 * (z - STRED[2]) * np.exp(-((ro / 0.9) ** 2))
    V = np.c_[x.ravel(), y.ravel(), z.ravel()]
    i = (np.arange(nz - 1)[:, None] * ny + np.arange(ny - 1)[None]).ravel()
    F = np.c_[i, i + 1, i + ny + 1, i + ny]
    me = bpy.data.meshes.new('papir')
    me.from_pydata(V.tolist(), [], F.tolist())
    me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    o = bpy.data.objects.new('papir', me)
    B.sc.collection.objects.link(o)
    me.materials.append(papir_material())
    return o


def zaves():
    provaz = lesk('provaz', (0.32, 0.24, 0.15), 0.8)
    drevo = lesk('kolik', (0.42, 0.26, 0.13), 0.55)
    valec(0.006, 14, (0.0, -7, HORE + 0.012), provaz, (0, 1, 0), 12)
    for y in (-1.18, 0.0, 1.18):
        for s in (-1, 1):
            o = kvadr((s * 0.011, y, HORE - 0.012), (0.012, 0.022, 0.13), drevo, 0.004)
            o.rotation_euler = (0, s * 0.10, 0)


def granat():
    """střela: dno, vodicí obroučky z mědi, válcové tělo, ogivální špička a mosazný zapalovač; osa x, špička v počátku"""
    R, L = 0.1905, 1.45
    prof = [(0.0, 0), (0.150, 0), (0.168, 0.02), (0.184, 0.10), (0.184, 0.128)]
    telo = [(0.184, 0.226), (R, 0.24), (R, 0.80)]
    for k in range(1, 25):
        u = k / 24
        telo.append((R * math.sqrt(max(0, 1 - u**2.0)) ** 0.92 if u < 0.93 else R * 0.33 * (1 - (u - 0.93) / 0.07 * 0.12), 0.80 + 0.58 * u * 1.0))
    ocel = kov('ocel', (0.20, 0.215, 0.235), 0.34, 0.75, 0.12)
    med = kov('med', (0.72, 0.30, 0.14), 0.22, 1.0, 0.06)
    mosaz = kov('mosaz', (0.80, 0.55, 0.20), 0.20, 1.0, 0.05)
    cerv = lesk('cervena', (0.50, 0.018, 0.012), 0.35)
    bila = lesk('bila', (0.72, 0.70, 0.64), 0.4)

    def rotace(P, m, seg=96):
        P = np.array(P, float)
        f = np.linspace(0, 2 * math.pi, seg, endpoint=False)
        V = np.array([[L * 0 + x - 1.45, r * math.cos(a), r * math.sin(a)] for r, x in P for a in f])
        n = len(P)
        F = [(i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j) for i in range(n - 1) for j in range(seg)]
        o = sit('gr', V, F, None, 0)
        o.data.materials.append(m)
        try:
            bpy.context.view_layer.objects.active = o
            o.select_set(True)
            bpy.ops.object.shade_smooth_by_angle(angle=0.5)
            o.select_set(False)
        except Exception:
            pass
        return o

    ot = [rotace(prof, ocel), rotace(telo, ocel)]
    # dvě měděné obroučky s rýhami
    for x0 in (0.128, 0.182):
        ot.append(rotace([(0.184, x0), (0.198, x0 + 0.004), (0.198, x0 + 0.036), (0.184, x0 + 0.040)], med))
    ot.append(rotace([(0.184, 0.168), (0.186, 0.170), (0.186, 0.180), (0.184, 0.182)], ocel))
    ot.append(rotace([(0.184, 0.222), (0.186, 0.223), (0.184, 0.226)], ocel))
    # barevné proužky na špičce
    pol = lambda x: float(np.interp(x, [q[1] for q in telo], [q[0] for q in telo]))
    for x0, x1, m in ((0.90, 0.935, cerv), (0.955, 0.968, bila)):
        ot.append(rotace([(pol(x0) + 0.0012, x0), (pol(x1) + 0.0012, x1)], m))
    r0 = telo[-1][0]
    ot.append(rotace([(r0 + 0.004, 1.372), (r0 + 0.004, 1.392), (r0 * 0.86, 1.396), (r0 * 0.62, 1.425), (r0 * 0.36, 1.443), (0.0, 1.45)], mosaz))
    return ot


NAVRAT = 20


def draha(s):
    """střed střely a úhel (kolem svislé osy) při návratu: od papíru do kamery, špička se cestou otočí na diváka;
    stejný vzorec má src/render/pribehy/atom_folie.js"""
    A, Z = (-0.30, 0.0, 1.42), (-3.13, -4.08, 1.52)
    e = s * s * (3 - 2 * s)
    return tuple(a + (z - a) * s for a, z in zip(A[:2], Z[:2])) + (A[2] + (Z[2] - A[2]) * s + 0.22 * math.sin(math.pi * s),), -math.radians(122.4) * e


def main(co, out, W=1600, vz=64, od=0, do=NAVRAT):
    cisto()
    H = int(W * 9 / 16)
    P = (-3.75, -5.05, 1.62)
    osa = None
    if co == 'granat':
        for o in granat():
            o.location = (-1.0, 0, STRED[2])
    elif co == 'navrat':
        osa = bpy.data.objects.new('osa', None)
        B.sc.collection.objects.link(osa)
        for o in granat():
            o.location = (0.725, 0, 0)  # střed střely do počátku
            o.parent = osa
    else:
        papir(co == 'papir1')
        zaves()
        # tmavá podlaha, na kterou papír vrhá světlo
        kvadr((0, 0, -0.05), (60, 60, 0.1), kov('podlaha', (0.018, 0.016, 0.016), 0.34, 0.0, 0.14), 0.001)
    # teplé světlo zezadu papír prosvítí, studené shora vykreslí střelu
    svetlo('AREA', (1.5, 0.35, 1.55), (0, 0, 1.40), 62, (1.0, 0.66, 0.34), 0.5)
    svetlo('AREA', (-2.6, 3.0, 3.6), (-1.6, 0, 1.4), 190 if co.startswith('papir') else 460, (0.58, 0.74, 1.0), 1.2)
    svetlo('AREA', (-3.6, -4.0, 4.2), (-1.4, 0, 1.4), 46 if co.startswith('papir') else 420, (1.0, 0.90, 0.76), 1.6)
    k = kamera(P, (-0.55, 0, 1.34), 44, 4.0 if co.startswith('papir') else None, 6.0)
    k.data.shift_y = 0.02
    if osa:
        os.makedirs(out, exist_ok=True)
        for i in range(od, do):
            c, f = draha(i / (NAVRAT - 1))
            osa.location = c
            osa.rotation_euler = (0.9 * i / NAVRAT, 0, f)
            rendruj('%s/n%02d.png' % (out, i), W, H, vz, pozadi=(0.006, 0.007, 0.012), sila=1.0, pruhledne=True, expozice=0.05, look='AgX - Medium High Contrast')
        return
    rendruj(out, W, H, vz, pozadi=(0.006, 0.007, 0.012), sila=1.0, pruhledne=co == 'granat', expozice=0.05, look='AgX - Medium High Contrast')
    from mesto import zapis_kameru

    zapis_kameru(out, W, H)


if __name__ == '__main__':
    a = sys.argv[1:]
    main(a[0], a[1], int(a[2]) if len(a) > 2 else 1600, int(a[3]) if len(a) > 3 else 64, *[int(x) for x in a[4:6]])

"""Obrazy pro P17 Elektron není kulička (3.2) v Cycles: python3 tools/ilustrace/elektron.py <scéna> <výstup.png> [šířka] [vzorků] [volby přes čárku]
stul = noční stůl se svíčkou, trubicí s vodíkem, spektroskopem a oknem (obloha za oknem je průhledná, kreslí ji aplikace);
  volby: vodik (trubice svítí), vysku (telefon), natoceni=<podíl 0–1> (0 svíčka, 0,5 trubice, 1 okno), otaceni=N (složka výřezů)
Cizí modely (autor, licence a adresa v src/data/obrazy.js): sken spektroskopu a kalamáře (Virtual Museums of Małopolska), lampa
(Tijerín Art Studio), kytara (davidstr), svícen, stůl, brýle, knihy a textury Poly Haven. Trubici, cívku, okno, pero, desku se
štěrbinami, stínítko a medaile staví tento skript."""
import glob
import json
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'postavy'))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import blender_ruce as B  # noqa: E402
from blender_ruce import cisto, kamera, rendruj, sit, svetlo  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402
from mikro import lesk, sklenena  # noqa: E402
from predmety import kov, kvadr, valec  # noqa: E402

PH = os.environ.get('PH', '/tmp/p17/ph')
GLB = os.environ.get('GLB', '/tmp/pred/glb')
SPEKTROSKOP, KYTARA = '0005df571e71437991594d0affec9c2b', '2c65b393c6bf4064a1c48423e08f6112'


# ---------- stavební kameny ----------
def model(cesta, meritko, p, rz=0.0, jen=None, rx=0.0, ry=0.0, stred=True):
    """načte GLTF, vybere díly podle jména, posadí je středem základny na bod p a natočí; vrací (prázdný rodič, díly)"""
    pred = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=cesta)
    nove = [o for o in bpy.data.objects if o not in pred]
    bpy.context.view_layer.update()
    dily = [o for o in nove if o.type == 'MESH' and (jen is None or jen(o.name))]
    for o in dily:
        M = o.matrix_world.copy()
        o.parent = None
        o.matrix_world = M
    for o in nove:
        if o not in dily:
            bpy.data.objects.remove(o, do_unlink=True)
    bpy.context.view_layer.update()
    P = np.array([o.matrix_world @ Vector(c) for o in dily for c in o.bound_box])
    a, b = P.min(0), P.max(0)
    c = Vector(((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2])) if stred else Vector((0, 0, 0))
    e = bpy.data.objects.new('rodic', None)
    B.sc.collection.objects.link(e)
    for o in dily:
        o.matrix_world = Matrix.Translation(-c) @ o.matrix_world
        o.parent = e
    e.scale = (meritko,) * 3
    e.rotation_euler = (rx, ry, rz)
    e.location = p
    bpy.context.view_layer.update()
    return e, dily


ph = lambda jm: glob.glob(f'{PH}/{jm}/*.gltf')[0]


def soustruh(prof, m, p=(0, 0, 0), osa=(0, 0, 1), seg=48, jm='soustruh'):
    """rotační těleso z profilu [(poloměr, výška), …]"""
    V, F = [], []
    for i in range(seg):
        a = 2 * math.pi * i / seg
        V += [(r * math.cos(a), r * math.sin(a), z) for r, z in prof]
    k = len(prof)
    for i in range(seg):
        j = (i + 1) % seg
        F += [(i * k + s, j * k + s, j * k + s + 1, i * k + s + 1) for s in range(k - 1)]
    me = bpy.data.meshes.new(jm)
    me.from_pydata(V, [], F)
    me.validate()
    o = bpy.data.objects.new(jm, me)
    B.sc.collection.objects.link(o)
    o.location = p
    if tuple(osa) != (0, 0, 1):
        o.rotation_euler = Vector(osa).to_track_quat('Z', 'Y').to_euler()
    me.materials.append(m)
    for q in me.polygons:
        q.use_smooth = True
    return o


def drat(body, r, m, jm='drat'):
    """ohnutý drát nebo hadička přes body"""
    c = bpy.data.curves.new(jm, 'CURVE')
    c.dimensions = '3D'
    c.bevel_depth, c.bevel_resolution, c.resolution_u = r, 4, 14
    s = c.splines.new('NURBS')
    s.points.add(len(body) - 1)
    for q, b in zip(s.points, body):
        q.co = (*b, 1)
    s.use_endpoint_u, s.order_u = True, 4
    o = bpy.data.objects.new(jm, c)
    B.sc.collection.objects.link(o)
    c.materials.append(m)
    return o


def deska(jm, m=1.0, jas=1.0, sytost=1.0, hr=None, rot=0.0, hrb=0.6):
    """materiál z textur Poly Haven, promítaný podle polohy (kvádrová projekce); m = kolikrát se zopakuje na jednotku"""
    d = f'{PH}/{jm}'
    M = bpy.data.materials.new(jm)
    M.use_nodes = True
    n, l = M.node_tree.nodes, M.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    g = n.new('ShaderNodeNewGeometry')
    mp = n.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (m, m, m)
    mp.inputs['Rotation'].default_value = (0, 0, rot)
    l.new(g.outputs['Position'], mp.inputs['Vector'])

    def obr(vzor, barva):
        f = [x for x in glob.glob(d + '/*') if os.path.basename(x).startswith(vzor)]
        if not f:
            return None
        t = n.new('ShaderNodeTexImage')
        t.image = bpy.data.images.load(f[0])
        t.projection, t.projection_blend = 'BOX', 0.2
        if not barva:
            t.image.colorspace_settings.name = 'Non-Color'
        l.new(mp.outputs['Vector'], t.inputs['Vector'])
        return t

    t = obr('diff', True)
    h = n.new('ShaderNodeHueSaturation')
    h.inputs['Saturation'].default_value, h.inputs['Value'].default_value = sytost, jas
    l.new(t.outputs['Color'], h.inputs['Color'])
    l.new(h.outputs['Color'], b.inputs['Base Color'])
    r = obr('rough', False)
    if r and hr is None:
        l.new(r.outputs['Color'], b.inputs['Roughness'])
    elif hr is not None:
        b.inputs['Roughness'].default_value = hr
    v = obr('disp', False)
    if v:
        u = n.new('ShaderNodeBump')
        u.inputs['Strength'].default_value, u.inputs['Distance'].default_value = hrb, 0.03
        l.new(v.outputs['Color'], u.inputs['Height'])
        l.new(u.outputs['Normal'], b.inputs['Normal'])
    return M


def cire_sklo(D):
    """sklo brýlí a lamp z cizích modelů: bez lomu, jinak zčerná"""
    for o in D:
        for i, m in enumerate(o.data.materials):
            if 'glass' in m.name:
                o.data.materials[i] = sklenena('cire', (0.6, 0.7, 0.8), (0.9, 0.95, 1.0), 0.03, 3.0, 0.05)


def pruhledny_stin(o):
    o.visible_shadow = False
    return o


def zapis(out, W, H, **body):
    """matice kamery a pojmenované body (0–1 v obraze) vedle obrázku"""
    c = B.sc.camera
    P = np.array(c.calc_matrix_camera(bpy.context.evaluated_depsgraph_get(), x=W, y=H)) @ np.array(c.matrix_world.inverted())
    d = dict(m=[[round(float(v), 7) for v in r] for r in P])
    for k, q in body.items():
        if isinstance(q, (list, tuple)) and len(q) == 3 and not isinstance(q[0], (list, tuple)):
            w = P @ np.array([*q, 1.0])
            d[k] = [round(float((w[0] / w[3] + 1) / 2), 5), round(float((1 - w[1] / w[3]) / 2), 5)]
        else:
            d[k] = q
    json.dump(d, open(out.rsplit('.', 1)[0] + '.json', 'w'))
    return d


def bez_ploch(o, vadi):
    """smaže plochy, pro které vadi(střed ve světě, číslo materiálu) platí"""
    import bmesh

    M = o.matrix_world
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[f for f in bm.faces if vadi(M @ f.calc_center_median(), f.material_index)], context='FACES')
    bm.to_mesh(o.data)
    bm.free()


# ---------- noční stůl se spektroskopem ----------
def trubice(p, sviti, mosaz, drevo):
    """Plückerova trubice s vodíkem: nahoře a dole širší baňky, mezi nimi vlásečnice; stojánek a svorky"""
    x, y, z = p
    kvadr((x, y, z + 0.13), (1.25, 1.0, 0.26), drevo, 0.05)
    valec(0.055, 3.75, (x, y + 0.36, z + 0.24), mosaz)
    prof = [(0.0, 0.0), (0.06, 0.0), (0.13, 0.05), (0.16, 0.16), (0.16, 0.72), (0.13, 0.86), (0.06, 0.96), (0.045, 1.04), (0.045, 2.16), (0.06, 2.24), (0.13, 2.34), (0.16, 2.48), (0.16, 3.04), (0.13, 3.15), (0.06, 3.2), (0.0, 3.2)]
    z0 = z + 0.52
    pruhledny_stin(soustruh(prof, sklenena('sklo', (0.75, 0.85, 1.0), (0.85, 0.93, 1.0), 0.05, 2.0, 0.05), (x, y, z0)))
    if sviti:
        B_ = [(max(0.0, r - 0.035), h) for r, h in prof]
        soustruh([q for q in B_ if 0.9 <= q[1] <= 2.32], lesk('zar', (1.0, 0.13, 0.34), 0.5, em=26), (x, y, z0))
        for a, b in ((0.0, 1.0), (2.2, 3.2)):
            s = soustruh([q for q in B_ if a <= q[1] <= b], sklenena('mlha', (1.0, 0.16, 0.34), (1.0, 0.12, 0.33), 0.34, 1.0, 1.5), (x, y, z0))
            pruhledny_stin(s)
    for h in (-0.10, 3.14):
        valec(0.085, 0.16, (x, y, z0 + h), mosaz)
        valec(0.03, 0.38, (x, y, z0 + h + 0.08), mosaz, osa=(0, 1, 0))
        valec(0.10, 0.12, (x, y + 0.36, z0 + h + 0.02), mosaz)
    return (x, y, z0 + 1.6)


def civka(p, rz, mosaz, drevo):
    """Ruhmkorffova cívka: zdroj vysokého napětí pro trubici"""
    e = bpy.data.objects.new('civka', None)
    B.sc.collection.objects.link(e)
    cerna = lesk('ebonit', (0.012, 0.011, 0.012), 0.22)
    vinuti = lesk('vinuti', (0.05, 0.075, 0.055), 0.55)
    D = [kvadr((0, 0, 0.16), (3.1, 1.5, 0.32), drevo, 0.05)]
    D.append(valec(0.52, 1.9, (-0.95, 0, 0.98), vinuti, osa=(1, 0, 0), seg=72))
    for k in range(46):
        D.append(valec(0.535, 0.018, (-0.93 + k * 0.0405, 0, 0.98), cerna if k % 2 else vinuti, osa=(1, 0, 0), seg=48, zkos=0.004))
    for q in (-1.02, 0.95):
        D.append(valec(0.66, 0.085, (q, 0, 0.98), cerna, osa=(1, 0, 0), seg=72))
        D.append(valec(0.05, 0.62, (q + 0.04, 0, 1.55), mosaz))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=0.13, location=(q + 0.04, 0, 2.25))
        s = bpy.context.object
        bpy.ops.object.shade_smooth()
        s.data.materials.append(mosaz)
        D.append(s)
    for o in D:
        o.parent = e
    e.location, e.rotation_euler = p, (0, 0, rz)
    bpy.context.view_layer.update()
    M = e.matrix_world
    return [tuple(M @ Vector((q + 0.04, 0, 2.3))) for q in (-1.02, 0.95)]


def okno(x0, x1, z0, z1, y, zed, ram, parapet):
    """zeď s oknem: rám, kříž, parapet a sníh na venkovní římse; za sklem nic (průhledno)"""
    for a, b in (((-16, z0 - 14), (x0, z1 + 9)), ((x1, z0 - 14), (22, z1 + 9)), ((x0, z0 - 14), (x1, z0)), ((x0, z1), (x1, z1 + 9))):
        kvadr(((a[0] + b[0]) / 2, y + 0.9, (a[1] + b[1]) / 2), (b[0] - a[0], 1.8, b[1] - a[1]), zed, 0.02)
    t = 0.34
    ys = y + 0.75
    for c, s in (
        (((x0 + t / 2), ys, (z0 + z1) / 2), (t, 0.4, z1 - z0)),
        (((x1 - t / 2), ys, (z0 + z1) / 2), (t, 0.4, z1 - z0)),
        (((x0 + x1) / 2, ys, z0 + t / 2), (x1 - x0, 0.4, t)),
        (((x0 + x1) / 2, ys, z1 - t / 2), (x1 - x0, 0.4, t)),
        (((x0 + x1) / 2, ys, (z0 + z1) / 2), (0.3, 0.34, z1 - z0)),
        (((x0 + x1) / 2, ys, z0 + (z1 - z0) * 0.66), (x1 - x0, 0.3, 0.2)),
    ):
        kvadr(c, s, ram, 0.05)
    kvadr(((x0 + x1) / 2, y + 0.15, z0 - 0.09), (x1 - x0 + 0.8, 1.7, 0.18), parapet, 0.05)
    # sníh na římse za sklem
    n = 90
    r = np.random.default_rng(5)
    h = np.convolve(r.random(n + 12), np.ones(12) / 12, 'valid')[: n + 1]
    X = np.linspace(x0 + 0.1, x1 - 0.1, n + 1)
    V, F = [], []
    for i in range(n + 1):
        v = z0 + 0.36 + (h[i] - 0.5) * 0.7
        V += [(X[i], y + 1.0, z0 + 0.1), (X[i], y + 1.05, v - 0.08), (X[i], y + 1.3, v), (X[i], y + 1.9, v - 0.05), (X[i], y + 2.1, z0)]
    for i in range(n):
        F += [(i * 5 + k, i * 5 + 5 + k, i * 5 + 6 + k, i * 5 + 1 + k) for k in range(4)]
    s = sit('snih', V, F, None, 1)
    s.data.materials.append(lesk('snih', (0.80, 0.86, 0.95), 0.7, sss=0.4))


def spektroskop(p, meritko):
    """sken přístroje rozdělený na stojan (stojí) a hlavu s tubusem (otáčí se kolem sloupku); vrací rodiče hlavy"""
    e, D = model(f'{GLB}/{SPEKTROSKOP}.glb', 1, (0, 0, 0), stred=False)
    osa = np.array([0.0005, -0.0105])
    stoj, hlava = bpy.data.objects.new('stojan', None), bpy.data.objects.new('hlava', None)
    for q in (stoj, hlava):
        B.sc.collection.objects.link(q)
    for o in D:
        M = np.array(o.matrix_world)
        me = o.data
        V = np.zeros(len(me.vertices) * 3, np.float32)
        me.vertices.foreach_get('co', V)
        V = V.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
        S = np.zeros(len(me.polygons) * 3, np.float32)
        me.polygons.foreach_get('center', S)
        S = S.reshape(-1, 3) @ M[:3, :3].T + M[:3, 3]
        stat = (S[:, 2] < 0.16) | ((np.hypot(S[:, 0] - osa[0], S[:, 1] - osa[1]) < 0.052) & (S[:, 2] < 0.275))
        for cast, rodic in ((stat, stoj), (~stat, hlava)):
            if not cast.any():
                continue
            k = o.copy()
            k.data = me.copy()
            B.sc.collection.objects.link(k)
            if not cast.all():
                import bmesh

                bm = bmesh.new()
                bm.from_mesh(k.data)
                bm.faces.ensure_lookup_table()
                bmesh.ops.delete(bm, geom=[f for f, c in zip(bm.faces, cast) if not c], context='FACES')
                bm.to_mesh(k.data)
                bm.free()
            k.parent = rodic
            k.matrix_world = Matrix.Translation((-osa[0], -osa[1], 0)) @ Matrix(M.tolist())
    for o in D + [e]:
        bpy.data.objects.remove(o, do_unlink=True)
    for q in (stoj, hlava):
        q.scale, q.location = (meritko,) * 3, p
    stoj.rotation_euler = (0, 0, 1.9)
    bpy.context.view_layer.update()
    return hlava


KNOT = (0.004, 3.476)  # špička knotu proti středu svícnu (změřeno na hotovém obraze)


def stul(out, W=1920, vz=64, volby=()):
    """volba otaceni=N: výstup je složka s N snímky výřezu, na kterých se přístroj otočí od svíčky přes trubici k oknu"""
    cisto()
    vysku, sviti = 'vysku' in volby, 'vodik' in volby
    cislo = lambda jm, v: next((float(x.split('=')[1]) for x in volby if x.startswith(jm + '=')), v)
    nat, snimku = cislo('natoceni', 0.0), int(cislo('otaceni', 0))
    H = round(W * 16 / 9) if vysku else round(W * 9 / 16)
    mosaz = kov('mosaz', (0.72, 0.46, 0.17), 0.26, 1, 0.1)
    drevo = deska('dark_wood', 0.34, 0.85, 1.0, 0.36)
    Z = 8.0  # výška desky stolu
    model(ph('wooden_table_02'), 10, (0, 0.2, 0))
    top = Z
    # okno vpravo za stolem
    X0, X1, Z0, Z1, YO = (0.55, 6.3, 9.0, 17.6, 4.4) if not vysku else (-0.9, 4.3, 10.2, 19.5, 4.4)
    okno(X0, X1, Z0, Z1, YO, deska('plaster_grey_04', 0.10, 0.62, 1.0, 0.9), lesk('ram', (0.42, 0.38, 0.32), 0.42), deska('dark_wood', 0.3, 1.0, 1.0, 0.4))
    # svíčka v mosazném svícnu
    SV = (-3.5, 1.1, top) if not vysku else (-2.35, 1.2, top)
    e, D = model(ph('brass_candleholders'), 10, SV, jen=lambda j: j.endswith('_01'))
    for o in D:  # plamen svícnu je plochá kartička; živý plamen kreslí aplikace
        bez_ploch(o, lambda c, m, o=o: 'flame' in o.data.materials[m].name)
    zp = max((o.matrix_world @ Vector(c)).z for o in D for c in o.bound_box)
    plamen = (SV[0], SV[1], zp + 0.10)
    knot = (SV[0] + KNOT[0], SV[1], SV[2] + KNOT[1])
    # trubice s vodíkem a cívka
    TR = (-0.95, 1.5, top) if not vysku else (-0.25, 1.35, top)
    stred = trubice(TR, sviti, mosaz, drevo)
    kon = civka((TR[0] - 0.35, 2.55, top) if not vysku else (TR[0] - 1.5, 2.6, top), 0.06, mosaz, drevo)
    guma = lesk('izolace', (0.10, 0.035, 0.02), 0.6)
    drat([kon[0], (kon[0][0] - 0.1, kon[0][1] - 0.3, kon[0][2] + 0.5), (TR[0] - 0.9, TR[1] + 0.3, top + 4.5), (TR[0] - 0.05, TR[1], top + 3.9)], 0.028, guma)
    drat([kon[1], (kon[1][0] + 0.35, kon[1][1] - 0.2, kon[1][2] + 0.1), (TR[0] + 1.1, TR[1] + 0.3, top + 0.9), (TR[0] + 0.06, TR[1], top + 0.5)], 0.028, guma)
    # spektroskop: konec se štěrbinou (+x modelu) míří na cíl
    SP = (0.95, -2.2, top) if not vysku else (0.0, -2.0, top)
    cile = [plamen, stred, ((X0 + X1) / 2 + 0.4, YO + 1, 13.0)]
    uh = [math.atan2(c[1] - SP[1], c[0] - SP[0]) for c in cile]
    smer = lambda u: uh[0] + (uh[1] - uh[0]) * u * 2 if u <= 0.5 else uh[1] + (uh[2] - uh[1]) * (u - 0.5) * 2
    hlava = spektroskop(SP, 5.3)
    hlava.rotation_euler = (0, 0, smer(nat))
    # světla: svíčka, výboj, modrá noc z okna, slabé teplo pokoje zezadu
    svetlo('POINT', plamen, (0, 0, 0), 150, (1.0, 0.52, 0.20), 0.10)
    if sviti:
        svetlo('POINT', (stred[0], stred[1] - 0.25, stred[2]), (0, 0, 0), 34, (1.0, 0.20, 0.42), 0.25)
    svetlo('AREA', ((X0 + X1) / 2, YO + 3.5, 15), (0.2, -1.5, top), 260, (0.36, 0.52, 1.0), 5.0)
    svetlo('AREA', (-6.5, -9.0, 15.5), (0.6, -1.5, top + 1), 420, (1.0, 0.70, 0.44), 2.2)
    svetlo('AREA', (8.5, -5.5, 13.5), (0.8, -2.0, top + 2), 190, (0.62, 0.74, 1.0), 1.6)
    if vysku:
        kamera((0.1, -11.6, top + 5.6), (0.1, 1.0, top + 1.75), 43)
    else:
        kamera((0.2, -9.6, top + 4.5), (0.3, 1.0, top + 1.05), 35)
    B.sc.camera.data.clip_end = 200
    r = B.sc.render
    vyr = (0.28, 0.33, 0.88, 0.98) if not vysku else (0.06, 0.40, 0.96, 0.80)  # okolí přístroje v obraze (x0, y0, x1, y1 shora)
    if snimku:
        r.use_border = r.use_crop_to_border = True
        r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = vyr[0], vyr[2], 1 - vyr[3], 1 - vyr[1]
    zapis(out, W, H, plamen=plamen, knot=knot, vodik=stred, vodik0=(stred[0], stred[1], stred[2] - 1.6), vodik1=(stred[0], stred[1], stred[2] + 1.6), okno0=(X0, YO, Z1), okno1=(X1, YO, Z0), pristroj=(SP[0], SP[1], top + 2.4), vyrez=vyr)
    o = dict(pozadi=(0.03, 0.05, 0.11), sila=0.5, pruhledne=True, expozice=0.15, look='AgX - Medium High Contrast')
    for i in range(snimku):
        hlava.rotation_euler = (0, 0, smer(i / (snimku - 1)))
        rendruj(f'{out}/{i:02d}.png', W, H, vz, **o)
    if not snimku:
        rendruj(out, W, H, vz, **o)


# ---------- struna na kytaře ----------
def struna(out, W=1920, vz=64, volby=()):
    """klasická kytara zblízka bez struny A mezi pražcem a kobylkou: kmitající strunu kreslí aplikace. Na šířku krk vlevo,
    s volbou vysku krk nahoře. V JSON jsou konce struny v obraze."""
    cisto()
    vysku = 'vysku' in volby
    H = round(W * 16 / 9) if vysku else round(W * 9 / 16)
    e, D = model(f'{GLB}/{KYTARA}.glb', 1, (0, 0, 0), stred=False)
    P0, P1 = -0.3935, 0.3745  # kobylka a nultý pražec (z modelu)
    a5 = next(o for o in D if o.name.startswith('A5'))
    V = np.array([a5.matrix_world @ v.co for v in a5.data.vertices])
    konec = lambda z0: V[np.abs(V[:, 2] - z0) < 0.006].mean(0)
    K, N = konec(P0 + 0.004), konec(P1 - 0.004)
    bez_ploch(a5, lambda c, m: P0 < c.z < P1)
    e.scale = (10, 10, 10)
    e.rotation_euler = (0, 0 if vysku else -math.pi / 2, 0)
    bpy.context.view_layer.update()
    k, n = [tuple(e.matrix_world @ Vector(q)) for q in (K, N)]
    kvadr((0, 2.4, 0), (30, 0.3, 30), deska('dark_wood', 0.16, 0.5, 0.9, 0.55), 0.01)
    svetlo('AREA', (-6.5, -5.0, 6.0), (0.5, 0, 0), 330, (1.0, 0.62, 0.32), 1.3)
    svetlo('AREA', (7.5, -3.0, 3.5), (2.5, 0, 0), 46, (1.0, 0.70, 0.42), 1.0)
    svetlo('AREA', (-1.0, -3.0, -7.5), (-1, 0, 0), 70, (0.42, 0.58, 1.0), 2.2)
    c = ((k[0] + n[0]) / 2, 0, (k[2] + n[2]) / 2)
    if vysku:
        kamera((c[0] + 0.2, -13.2, c[2] - 0.5), (c[0] + 0.2, 0, c[2] - 0.1), 50)
    else:
        kamera((c[0] + 0.1, -11.6, c[2] - 1.6), (c[0] + 0.1, 0, c[2] - 0.25), 47)
    zapis(out, W, H, kobylka=k, prazec=n)
    rendruj(out, W, H, vz, pozadi=(0.02, 0.025, 0.04), sila=0.6, pruhledne=False, expozice=0.05, look='AgX - Medium High Contrast')


# ---------- dvě štěrbiny ----------
STIN = dict(y=5.0, x=3.3, z0=0.85, z1=4.05)  # stínítko: poloviční šířka a výšky plochy, na kterou padají elektrony
STERB = 0.24  # vzdálenost štěrbiny od osy


def stojan(x, y, z, sirka, mosaz, tmava):
    valec(0.055, z + 0.05, (x, y, 0), mosaz)
    valec(0.30, 0.10, (x, y, 0), tmava, zkos=0.03)
    kvadr((x, y, z), (sirka, 0.12, 0.10), mosaz, 0.03)


def ramecek(y, x, z0, z1, t, m, hl=0.16):
    for c, r in (((0, y, z0 - t / 2), (2 * x + 2 * t, hl, t)), ((0, y, z1 + t / 2), (2 * x + 2 * t, hl, t)), ((-x - t / 2, y, (z0 + z1) / 2), (t, hl, z1 - z0)), ((x + t / 2, y, (z0 + z1) / 2), (t, hl, z1 - z0))):
        kvadr(c, r, m, 0.03)


def tenke_sklo(jm, stred=(0.93, 0.97, 1.0), kraj=(0.42, 0.50, 0.58), hr=0.035):
    """tenké sklo baňky: průhledné, na okraji tmavší a odráží podle úhlu (Fresnel); žádná mléčná blána"""
    m = bpy.data.materials.new(jm)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    out = next(x for x in n if x.type == 'OUTPUT_MATERIAL')
    t, x = n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeMixShader')
    g = n.new('ShaderNodeBsdfAnisotropic')
    g.inputs['Roughness'].default_value = hr
    f, w, q, c = n.new('ShaderNodeFresnel'), n.new('ShaderNodeLayerWeight'), n.new('ShaderNodeMath'), n.new('ShaderNodeMix')
    f.inputs['IOR'].default_value = 1.5
    w.inputs['Blend'].default_value = 0.5
    q.operation, q.inputs[1].default_value = 'POWER', 3.0
    c.data_type = 'RGBA'
    c.inputs['A'].default_value, c.inputs['B'].default_value = (*stred, 1), (*kraj, 1)
    l.new(w.outputs['Facing'], q.inputs[0])
    l.new(q.outputs[0], c.inputs['Factor'])
    l.new(c.outputs['Result'], t.inputs['Color'])
    l.new(f.outputs[0], x.inputs[0])
    l.new(t.outputs[0], x.inputs[1])
    l.new(g.outputs[0], x.inputs[2])
    l.new(x.outputs[0], out.inputs['Surface'])
    return m


def hladky_profil(B_, n=72):
    """profil soustruhu proložený hladkou křivkou (bez lomů, které na skle vypadají jako boule)"""
    from scipy.interpolate import PchipInterpolator

    P = np.array(B_, float)
    s_ = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]
    q = np.linspace(0, s_[-1], n)
    return [(max(0.0, float(a)), float(b)) for a, b in zip(PchipInterpolator(s_, P[:, 0])(q), PchipInterpolator(s_, P[:, 1])(q))]


def deska_s_dirami(x0, x1, z0, z1, y, tl, diry, m, zkos=0.006):
    """plech s obdélníkovými otvory z jednoho kusu (skládaný z kvádrů má na spojích světlé čáry); diry = [(x0, x1, z0, z1), …]"""
    X = sorted({x0, x1, *[a for d in diry for a in d[:2]]})
    Z = sorted({z0, z1, *[a for d in diry for a in d[2:]]})
    V = [(x, y - tl / 2, z) for z in Z for x in X]
    F = []
    for j in range(len(Z) - 1):
        for i in range(len(X) - 1):
            cx, cz = (X[i] + X[i + 1]) / 2, (Z[j] + Z[j + 1]) / 2
            if not any(a < cx < b and c < cz < d for a, b, c, d in diry):
                k = j * len(X) + i
                F.append((k, k + 1, k + 1 + len(X), k + len(X)))
    o = sit('plech', V, F, None, 0)
    a = o.modifiers.new('t', 'SOLIDIFY')
    a.thickness, a.offset = tl, -1
    b = o.modifiers.new('b', 'BEVEL')
    b.width, b.segments, b.limit_method, b.angle_limit = zkos, 2, 'ANGLE', 0.7
    o.data.materials.append(m)
    return o


def zare(out, sila=0.55):
    """záře kolem přepálených míst jako v objektivu: rozmazané jasy ve třech měřítkách"""
    import cv2

    A = cv2.imread(out, cv2.IMREAD_UNCHANGED).astype(np.float32) / 255
    J = np.clip(A[..., :3] - 0.80, 0, 1) / 0.20
    k = A.shape[1] / 1920
    Z_ = sum(w * cv2.GaussianBlur(J, (0, 0), s_ * k) for s_, w in ((7, 0.9), (26, 0.75), (80, 0.6)))
    A[..., :3] = 1 - (1 - A[..., :3]) * (1 - np.clip(Z_ * sila, 0, 0.95))
    cv2.imwrite(out, (A * 255 + 0.5).astype(np.uint8))


def pristroj(out, W=1920, vz=64, volby=()):
    """zdroj elektronů v popředí, deska se dvěma štěrbinami a za ní stínítko jako filmové plátno; volba stinitko = jen stínítko zepředu"""
    cisto()
    vysku, zepredu = 'vysku' in volby, 'stinitko' in volby
    H = round(W * 16 / 9) if vysku else round(W * 9 / 16)
    mosaz = kov('mosaz', (0.72, 0.46, 0.17), 0.26, 1, 0.1)
    tmava = kov('tmava', (0.055, 0.055, 0.062), 0.40, 1, 0.1)
    plech = kov('plech', (0.30, 0.29, 0.29), 0.36, 1, 0.12)
    # deska stolu a dvě mosazné kolejnice
    kvadr((0, 0.5, -0.16), (13 if zepredu else 34, 17, 0.3), deska('dark_wood', 0.22, 0.55, 0.8, 0.4, rot=math.pi / 2), 0.04)
    if not zepredu:
        # laboratoř v šeru: omítka a dřevěné obložení za stolem, dřív stál stůl v prázdnu
        kvadr((0, 9.6, 6), (60, 0.6, 26), deska('plaster_grey_04', 0.12, 0.62, 0.9, 0.95), 0.01)
        kvadr((0, 9.22, 0.62), (60, 0.16, 1.5), deska('dark_wood', 0.3, 0.75, 0.9, 0.42), 0.02)
        kvadr((0, 9.14, 1.42), (60, 0.30, 0.12), deska('dark_wood', 0.3, 0.75, 0.9, 0.36), 0.03)
    for x in (-0.75, 0.75):
        valec(0.045, 11.4, (x, -5.6, 0.10), mosaz, osa=(0, 1, 0))
    # stínítko: skleněná deska s vrstvou, která po dopadu zasvítí
    S = STIN
    ramecek(S['y'], S['x'], S['z0'], S['z1'], 0.17, mosaz)
    kvadr((0, S['y'] + 0.02, (S['z0'] + S['z1']) / 2), (2 * S['x'], 0.05, S['z1'] - S['z0']), lesk('vrstva', (0.020, 0.036, 0.034), 0.34), 0.005)
    for x in (-2.2, 2.2):
        valec(0.07, S['z0'], (x, S['y'], 0), mosaz)
        valec(0.34, 0.10, (x, S['y'], 0), tmava, zkos=0.03)
    if not zepredu:
        # deska se dvěma štěrbinami, které nejdou přes celou výšku
        z0, z1, q, s_ = 0.85, 2.55, 1.75, 0.035
        deska_s_dirami(-q, q, z0, z1, 0, 0.07, [(k - s_, k + s_, z0 + 0.44, z1 - 0.44) for k in (-STERB, STERB)], plech)
        ramecek(0, q, z0, z1, 0.10, mosaz, 0.14)
        for x in (-1.2, 1.2):
            valec(0.055, z0, (x, 0, 0), mosaz)
            valec(0.27, 0.10, (x, 0, 0), tmava, zkos=0.03)
        # zdroj: skleněná baňka se žhavým vláknem a mosazná hlaveň s otvorem
        yz, zz = -3.5, 1.72
        prof = [(0.0, 0.0), (0.26, 0.02), (0.30, 0.10), (0.32, 0.24), (0.43, 0.46), (0.54, 0.76), (0.55, 1.00), (0.45, 1.32), (0.31, 1.54), (0.25, 1.64), (0.24, 1.72)]
        pruhledny_stin(soustruh(hladky_profil(prof), tenke_sklo('sklo'), (0, yz - 1.62, zz), (0, 1, 0), 128))
        valec(0.33, 0.30, (0, yz - 1.80, zz), mosaz, osa=(0, 1, 0))
        valec(0.30, 0.95, (0, yz + 0.02, zz), mosaz, osa=(0, 1, 0), vnitrni=0.10, uhly=(0, 359.99))
        valec(0.36, 0.10, (0, yz + 0.05, zz), mosaz, osa=(0, 1, 0), vnitrni=0.10, uhly=(0, 359.99))
        valec(0.36, 0.10, (0, yz + 0.84, zz), mosaz, osa=(0, 1, 0), vnitrni=0.10, uhly=(0, 359.99))
        # žhavé vlákno: tenká spirála napříč mezi dvěma přívody, jako v žárovce
        zh, yv, n = lesk('vlakno', (1.0, 0.50, 0.16), 0.5, em=30), yz - 0.86, 150
        soubezne = [(-0.23 + 0.46 * k / n, yv + 0.050 * math.cos(k / n * 2 * math.pi * 12), zz + 0.050 * math.sin(k / n * 2 * math.pi * 12)) for k in range(n + 1)]
        drat(soubezne, 0.0105, zh)
        for x in (-0.23, 0.23):
            drat([(x * 0.55, yz - 1.6, zz), (x * 0.6, yz - 1.35, zz), (x, yz - 1.12, zz), (x, yv, zz)], 0.013, mosaz)
        for yy in (yz - 1.45, yz + 0.45):
            valec(0.055, zz - 0.28, (0, yy, 0), mosaz)
            valec(0.24, 0.10, (0, yy, 0), tmava, zkos=0.03)
        svetlo('POINT', (0, yz - 0.7, zz), (0, 0, 0), 26, (1.0, 0.42, 0.14), 0.1)
    svetlo('AREA', (-7.0, -6.5, 6.0), (0, 0, 1.4), 560, (1.0, 0.68, 0.40), 1.6)
    svetlo('AREA', (7.5, 1.0, 5.5), (0, 0.0, 1.2), 330, (0.42, 0.58, 1.0), 2.0)
    svetlo('AREA', (0.5, -2.2, 7.5), (0, 3.5, 1.5), 60, (0.65, 0.78, 1.0), 2.5)
    if zepredu:
        kamera((0, -9.5, (S['z0'] + S['z1']) / 2), (0, 5, (S['z0'] + S['z1']) / 2), 70 if not vysku else 41)
    elif vysku:
        kamera((-1.6, -14.4, 8.6), (0.0, 1.6, 1.55), 40)
    else:
        kamera((-2.7, -11.3, 5.5), (0.10, 0.9, 1.42), 30.5)  # celé stínítko i zdroj mezi pruhy kina
    zapis(out, W, H, zdroj=(0, -2.6, 1.72))
    rendruj(out, W, H, vz, pozadi=(0.02, 0.03, 0.06), sila=0.35, pruhledne=False, expozice=0.35 if zepredu else 0.62, look='AgX - Medium High Contrast')
    if not zepredu:
        zare(out)


# ---------- Balmerův stůl ----------
LAMPA, KALAMAR = 'c932f6165fef40029c3f18afe19b9934', '645285f324d143de9251b369bd08f423'


def kresba(druh, f, W=1300, H=960):
    """plánky na papírech kolem: chram = půdorys Šalamounova chrámu (60 × 20 loktů, 1. Královská 6), kostel = geometrie půdorysu
    kostela s kružnicemi, list = nepopsaný papír; inkoust s lehce roztřesenou linkou"""
    import cairocffi as cairo
    import cv2

    r = np.random.default_rng(1885 + len(druh))
    pl = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    c = cairo.Context(pl)
    c.set_source_rgb(1, 1, 1)
    c.paint()
    c.set_source_rgb(0, 0, 0)

    def cara(*b, w=2.4):
        c.set_line_width(w)
        for i, (x, y) in enumerate(b):
            (c.line_to if i else c.move_to)(x, y)
        c.stroke()

    def kota(x0, y0, x1, y1, t, posun):
        n = np.array([y0 - y1, x1 - x0], float)
        n = n / np.linalg.norm(n) * posun
        a, b = np.array([x0, y0]) + n, np.array([x1, y1]) + n
        cara(a, b, w=1.3)
        for q, z_ in ((a, (x0, y0)), (b, (x1, y1))):
            cara(q + n * 0.14, z_, w=0.9)
            d = (b - a) / np.linalg.norm(b - a) * 9
            cara(q - d * 0.6 + n / abs(posun) * 6, q + d * 0.6 - n / abs(posun) * 6, w=2.2)
        c.save()
        m = (a + b) / 2 + n / abs(posun) * 26
        c.translate(*m)
        c.rotate(0 if abs(x1 - x0) > abs(y1 - y0) else -math.pi / 2)
        c.select_font_face('Meddon')
        c.set_font_size(44)
        e = c.text_extents(t)
        c.move_to(-e[2] / 2, 14)
        c.show_text(t)
        c.restore()

    if druh == 'chram':
        k, x0, y0 = 14.5, 200, 300
        R = lambda a, b, d, e, w=5.0: cara((x0 + a * k, y0 + b * k), (x0 + d * k, y0 + b * k), (x0 + d * k, y0 + e * k), (x0 + a * k, y0 + e * k), (x0 + a * k, y0 + b * k), w=w)
        R(0, 0, 60, 20)
        R(-1.4, -1.4, 61.4, 21.4)
        cara((x0 + 40 * k, y0), (x0 + 40 * k, y0 + 8 * k), w=5), cara((x0 + 40 * k, y0 + 12 * k), (x0 + 40 * k, y0 + 20 * k), w=5)
        cara((x0 - 10 * k, y0), (x0, y0), w=5), cara((x0 - 10 * k, y0 + 20 * k), (x0, y0 + 20 * k), w=5)
        for q in (5, 15):
            c.arc(x0 - 12.2 * k, y0 + q * k, 15, 0, 2 * math.pi)
            c.stroke()
        for q in range(12):
            for u in (-6.4, 21.4):
                R(-1.4 + q * 5.23, u, -1.4 + (q + 1) * 5.23, u + 5, 2.0)
        cara((x0 + 40 * k, y0), (x0 + 60 * k, y0 + 20 * k), w=1.0), cara((x0 + 40 * k, y0 + 20 * k), (x0 + 60 * k, y0), w=1.0)
        kota(x0, y0 + 27 * k, x0 + 60 * k, y0 + 27 * k, '60', 44)
        kota(x0 + 40 * k, y0 - 6.4 * k, x0 + 60 * k, y0 - 6.4 * k, '20', -40)
        kota(x0, y0 - 6.4 * k, x0 + 40 * k, y0 - 6.4 * k, '40', -40)
        kota(x0 + 66.4 * k, y0 + 20 * k, x0 + 66.4 * k, y0, '20', 34)
    elif druh == 'kostel':
        cx, cy, a = W * 0.5, H * 0.50, 88.0
        P = [(-4.3, -1.9), (0.6, -1.9), (0.6, -2.9), (2.0, -2.9), (2.0, -1.2), (3.4, -1.2), (4.25, -0.55), (4.25, 0.55), (3.4, 1.2), (2.0, 1.2), (2.0, 2.9), (0.6, 2.9), (0.6, 1.9), (-4.3, 1.9), (-4.3, -1.9)]
        cara(*[(cx + x * a, cy + y * a) for x, y in P], w=6)
        for q in (-0.95, 0.95):
            for i in range(7):
                x, y = cx + (-3.7 + i * 0.68) * a, cy + q * a
                c.rectangle(x - 7, y - 7, 14, 14)
                c.fill()
            cara((cx - 4.3 * a, cy + q * a), (cx + 0.6 * a, cy + q * a), w=1.1)
        for y in (-1.45, 1.45):
            cara(*[(cx + (-4.3 + u) * a, cy + (y + v) * a) for u, v in ((0, -0.45), (0.95, -0.45), (0.95, 0.45), (0, 0.45))], w=4)
        for x, y, r_ in ((-1.85, 0, 1.9), (-1.85, 0, 2.45), (1.3, 0, 1.9), (1.3, 0, 0.95), (3.05, 0, 1.2)):
            c.set_line_width(1.2)
            c.arc(cx + x * a, cy + y * a, r_ * a, 0, 2 * math.pi)
            c.stroke()
        cara((cx - 4.3 * a, cy + 1.9 * a), (cx + 1.3 * a, cy - 1.9 * a), (cx + 1.3 * a, cy + 1.9 * a), (cx - 4.3 * a, cy - 1.9 * a), w=1.1)
        cara((cx - 5.1 * a, cy), (cx + 5.0 * a, cy), w=1.0)
    A = np.frombuffer(bytes(pl.get_data()), np.uint8).reshape(H, W, 4)[..., 0].astype(np.float32) / 255
    # roztřesená linka a proměnlivý přítlak pera
    n1, n2 = [cv2.resize(r.random((H // 60, W // 60)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) - 0.5 for _ in range(2)]
    X, Y = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    A = cv2.remap(A, X + n1 * 5, Y + n2 * 5, cv2.INTER_LINEAR, borderValue=1)
    A = 1 - (1 - A) * np.clip(0.80 + n1 * 0.9, 0.45, 1)
    # papír: zažloutlý, ke krajům tmavší, jemná vlákna
    g = sum(cv2.resize(r.random((max(2, H // q), max(2, W // q))).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) * w for q, w in ((200, 0.5), (60, 0.3), (12, 0.12), (3, 0.08)))
    d = np.minimum(np.minimum(X, W - 1 - X), np.minimum(Y, H - 1 - Y)) / 90
    st = (0.90 + 0.10 * np.clip(d, 0, 1) ** 0.7) * (0.90 + 0.14 * g)
    barva = np.stack([0.86 * st, 0.78 * st, 0.62 * st], -1)
    ink = np.array([0.075, 0.045, 0.040])
    o = barva * A[..., None] + ink * (1 - A[..., None])
    cv2.imwrite(f, (np.clip(o[..., ::-1], 0, 1) * 255).astype(np.uint8))
    return f


def papir_m(f, i):
    m = bpy.data.materials.new('papir%d' % i)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    t = n.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(f)
    l.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.85
    b.inputs['Subsurface Weight'].default_value = 0.1
    return m


def list_na_stole(x, y, w, h, uhel, m, z=0.0, zved=0.05, sem=1, n=26):
    """papír ležící na stole: rohy se lehce zvedají; vrací rohy (levý horní, pravý horní, pravý dolní, levý dolní)"""
    r = np.random.default_rng(sem)
    q = r.random(4) ** 1.5
    ca, sa = math.cos(uhel), math.sin(uhel)
    V, UV = [], []
    for i in range(n + 1):
        for k in range(n + 1):
            u, v = k / n, i / n
            zz = sum(q[j] * max(0.0, 1 - math.hypot(u - a, v - b) / 0.42) ** 2 for j, (a, b) in enumerate(((0, 0), (1, 0), (1, 1), (0, 1))))
            X, Y = (u - 0.5) * w, (0.5 - v) * h
            V.append((x + X * ca - Y * sa, y + X * sa + Y * ca, z + zved * zz + 0.004 * math.sin(u * 7 + sem) * math.sin(v * 5)))
    F = [(i * (n + 1) + k, (i + 1) * (n + 1) + k, (i + 1) * (n + 1) + k + 1, i * (n + 1) + k + 1) for i in range(n) for k in range(n)]
    uv = lambda j: ((j % (n + 1)) / n, 1 - (j // (n + 1)) / n)
    o = sit('list', np.array(V), F, [[uv(j) for j in f] for f in F], 0)
    o.data.materials.append(m)
    t = o.modifiers.new('t', 'SOLIDIFY')
    t.thickness = 0.006
    return [V[0], V[n], V[(n + 1) * (n + 1) - 1], V[(n + 1) * n]]


def pero(p, uhel, mosaz, drevo, delka=2.0):
    """násadka s ocelovým perem"""
    e = bpy.data.objects.new('pero', None)
    B.sc.collection.objects.link(e)
    D = [soustruh([(0.0, 0.0), (0.035, 0.01), (0.05, 0.2), (0.062, 0.6), (0.058, 1.1), (0.04, 1.7), (0.02, delka - 0.02), (0.0, delka)], drevo, (0, 0, 0), (1, 0, 0), 24)]
    D.append(valec(0.058, 0.16, (-0.08, 0, 0), mosaz, osa=(1, 0, 0), seg=24, zkos=0.004))
    ocel = kov('ocel', (0.30, 0.31, 0.34), 0.25)
    D.append(soustruh([(0.045, 0.0), (0.05, 0.10), (0.038, 0.24), (0.0, 0.42)], ocel, (-0.06, 0, 0), (-1, 0, 0), 20))
    for o in D:
        o.parent = e
    e.location, e.rotation_euler = p, (0, 0.03, uhel)
    return e


def psaci_stul(top, vysku, shora, mosaz, drevo):
    """papíry, kalamář, pero, brýle, hodinky a knihy kolem hlavního listu; vrací rohy hlavního listu"""
    import tempfile

    T = tempfile.mkdtemp()
    m = {d: papir_m(kresba(d, f'{T}/{d}.png'), i) for i, d in enumerate(('list', 'chram', 'kostel'))}
    if vysku and shora:
        hl = list_na_stole(0, 0, 5.0, 6.9, 0.018, m['list'], top + 0.11, 0.05, 3)
        list_na_stole(-2.2, 5.0, 4.6, 3.4, 0.16, m['chram'], top + 0.012, 0.04, 5)
        list_na_stole(2.6, 5.2, 4.6, 3.4, -0.20, m['kostel'], top + 0.030, 0.04, 7)
        kal, bry, hod, per = (3.0, 3.75, top), (-2.0, -4.6, top + 0.03), (2.2, -4.5, top + 0.08), ((2.0, -3.75, top + 0.10), 0.32)
    else:
        hl = list_na_stole(0, 0, 7.0, 4.75, 0.016, m['list'], top + 0.11, 0.05, 3)
        list_na_stole(-5.2, 1.5, 4.8, 3.55, 0.20, m['chram'], top + 0.012, 0.04, 5)
        list_na_stole(5.4, 1.1, 4.8, 3.55, -0.17, m['kostel'], top + 0.010, 0.04, 7)
        kal, bry, hod, per = (3.0, 3.35, top), (-4.4, -1.75, top + 0.06), (5.0, -1.9, top + 0.08), ((3.9, -1.5, top + 0.13), 0.42)
    model(f'{GLB}/{KALAMAR}.glb', 6.2, kal, rz=-0.5)
    cire_sklo(model(ph('round_spectacles'), 9.2, bry, rz=0.5)[1])
    model(ph('pocket_watch'), 9.5, hod, rz=0.3, rx=-math.pi / 2)
    pero(*per, mosaz, drevo)
    return hl


def papir(out, W=1920, vz=64, volby=()):
    """Balmerův stůl shora: prázdný list uprostřed, čísla a vzorec na něj píše aplikace (rohy listu v JSON)"""
    cisto()
    vysku = 'vysku' in volby
    H = round(W * 16 / 9) if vysku else round(W * 9 / 16)
    mosaz = kov('mosaz', (0.72, 0.46, 0.17), 0.26, 1, 0.1)
    drevo = lesk('nasadka', (0.10, 0.022, 0.012), 0.25)
    kvadr((0, 0, -0.2), (30, 30, 0.4), deska('dark_wood', 0.17, 1.0, 1.0, 0.38), 0.02)
    hl = psaci_stul(0.0, vysku, True, mosaz, drevo)
    svetlo('AREA', (-6.0, 7.0, 9.5), (0, 0, 0), 1750, (1.0, 0.72, 0.43), 1.7)
    svetlo('AREA', (7.5, 4.0, 9.0), (1, 0, 0), 180, (0.45, 0.60, 1.0), 3.0)
    if vysku:
        kamera((0, 0.35, 22), (0, 0.35, 0), 50)
    else:
        kamera((0, -0.3, 18), (0, -0.3, 0), 51)
    zapis(out, W, H, list=[list(q) for q in hl])
    d = json.load(open(out.rsplit('.', 1)[0] + '.json'))
    P = np.array(d['m'])
    d['list'] = [[round(float((w[0] / w[3] + 1) / 2), 5), round(float((1 - w[1] / w[3]) / 2), 5)] for w in (P @ np.array([*q, 1.0]) for q in hl)]
    json.dump(d, open(out.rsplit('.', 1)[0] + '.json', 'w'))
    rendruj(out, W, H, vz, pozadi=(0.03, 0.03, 0.05), sila=0.6, pruhledne=False, expozice=0.1, look='AgX - Medium High Contrast')


def tabule(f, W=1500, H=1000):
    """školní tabule: kružnice s vepsaným šestiúhelníkem, Pythagorova věta, rozmazaná křída"""
    import cairocffi as cairo
    import cv2

    r = np.random.default_rng(60)
    pl = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    c = cairo.Context(pl)
    c.set_source_rgb(0, 0, 0)
    c.paint()
    c.set_source_rgb(1, 1, 1)

    def cara(*b, w=5):
        c.set_line_width(w)
        for i, (x, y) in enumerate(b):
            (c.line_to if i else c.move_to)(x, y)
        c.stroke()

    cx, cy, R = 1060, 470, 270
    c.set_line_width(5)
    c.arc(cx, cy, R, 0, 2 * math.pi)
    c.stroke()
    S = [(cx + R * math.cos(k * math.pi / 3 + 0.2), cy + R * math.sin(k * math.pi / 3 + 0.2)) for k in range(7)]
    cara(*S)
    for k in range(3):
        cara(S[k], S[k + 3], w=3)
    a, b = 150, 200
    P = [(300, 560), (300 + b, 560), (300, 560 - a)]
    cara(*P, P[0], w=6)
    cara((300, 560), (300, 560 + b), (300 + b, 560 + b), (300 + b, 560))
    cara((300, 560), (300 - a, 560), (300 - a, 560 - a), (300, 560 - a))
    n = np.array([a, -b], float) * 1.0
    cara(P[1], tuple(np.array(P[1]) + n), tuple(np.array(P[2]) + n), P[2])
    c.select_font_face('Meddon')
    c.set_font_size(70)
    for t, x, y in (('3', 215, 505), ('4', 380, 680), ('5', 455, 390)):
        c.move_to(x, y), c.show_text(t)
    A = np.frombuffer(bytes(pl.get_data()), np.uint8).reshape(H, W, 4)[..., 0].astype(np.float32) / 255
    zr = r.random((H, W)).astype(np.float32)
    A = np.clip(cv2.GaussianBlur(A, (0, 0), 1.4) * (0.45 + 0.9 * cv2.GaussianBlur(zr, (0, 0), 1.0)), 0, 1)
    sm = sum(cv2.resize(r.random((H // q, W // (3 * q))).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC) * w for q, w in ((160, 0.6), (50, 0.4)))
    v = 0.028 + 0.035 * sm + 0.62 * A + 0.10 * cv2.GaussianBlur(A, (0, 0), 22)
    cv2.imwrite(f, (np.clip(np.stack([v * 1.02, v * 1.06, v], -1), 0, 1) ** (1 / 2.2) * 255).astype(np.uint8))
    return f


def kniha(x, y, z, w, h, t, uhel, barva):
    """ležící kniha: desky, ořízka, zlaté proužky na hřbetu"""
    e = bpy.data.objects.new('kniha', None)
    B.sc.collection.objects.link(e)
    kuze_ = lesk('kuze', barva, 0.48)
    D = [kvadr((0, 0, 0.03), (w, h, 0.06), kuze_, 0.02), kvadr((0, 0, t - 0.03), (w, h, 0.06), kuze_, 0.02), kvadr((0, -h / 2 + 0.03, t / 2), (w, 0.07, t - 0.02), kuze_, 0.03)]
    D.append(kvadr((0, 0.05, t / 2), (w - 0.16, h - 0.16, t - 0.10), lesk('orizka', (0.62, 0.53, 0.38), 0.8), 0.01))
    for q in (-0.36, -0.28, 0.28, 0.36):
        D.append(kvadr((w * q, -h / 2 - 0.004, t / 2), (0.035, 0.012, t - 0.03), kov('zl', (0.9, 0.6, 0.2), 0.3), 0.002))
    for o in D:
        o.parent = e
    e.location, e.rotation_euler = (x, y, z), (0, 0, uhel)
    return z + t


def basilej(y0):
    """silueta města za oknem: střechy a katedrála se dvěma věžemi (Georgsturm 67,3 m a Martinsturm 65,5 m) z cihlového pískovce"""
    r = np.random.default_rng(1356)
    hm = lesk('noc_domy', (0.020, 0.024, 0.040), 0.9)
    ok = lesk('noc_okna', (1.0, 0.62, 0.25), 0.5, em=1.3)
    k = 0.105  # jednotek na metr v této vzdálenosti
    zem = 4.6

    def strecha(x, y, w, d, h, s):
        V = [(-w / 2, -d / 2, 0), (w / 2, -d / 2, 0), (w / 2, d / 2, 0), (-w / 2, d / 2, 0), (-w / 2, -d / 2, h), (w / 2, -d / 2, h), (w / 2, d / 2, h), (-w / 2, d / 2, h), (-w / 2, 0, h + s), (w / 2, 0, h + s)]
        F = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 9, 8), (6, 7, 8, 9), (5, 6, 9), (7, 4, 8)]
        o = sit('dum', np.array(V) + np.array([x, y, zem]), F, None, 0, False)
        o.data.materials.append(hm)

    for i in range(46):
        x = -16 + i * 0.86 + r.uniform(-0.2, 0.2)
        w, h = r.uniform(0.9, 1.6), k * r.uniform(9, 17)
        yy = y0 + r.uniform(-4, 3)
        strecha(x, yy, w, 1.4, h, k * r.uniform(5, 9))
        if r.random() < 0.55:
            for _ in range(int(r.integers(1, 3))):
                kvadr((x + r.uniform(-0.3, 0.3) * w, yy - 0.72, zem + h * r.uniform(0.35, 0.85)), (0.07, 0.02, 0.11), ok, 0.002)
    kvadr((0, y0 + 2, zem - 6), (60, 9, 12.02), hm, 0.01)
    cx = 1.15  # katedrála
    strecha(cx + 3.4, y0 + 1, 5.6, 2.6, k * 22, k * 15)
    strecha(cx + 6.2, y0 + 1, 1.6, 2.0, k * 20, k * 12)
    for dx, vys in ((0.0, 67.3), (1.75, 65.5)):
        s_ = 0.42
        kvadr((cx + dx, y0, zem + k * 19), (2 * s_, 2 * s_, k * 38), hm, 0.01)
        soustruh([(s_ * 1.02, 0), (s_ * 0.92, k * 9), (s_ * 0.98, k * 9.3), (s_ * 0.55, k * 14), (s_ * 0.30, k * 20), (0.05, k * (vys - 40)), (0.0, k * (vys - 38))], hm, (cx + dx, y0, zem + k * 38), seg=8)
        for a in range(4):
            u = math.pi / 4 + a * math.pi / 2
            soustruh([(0.10, 0), (0.09, k * 7), (0.0, k * 13)], hm, (cx + dx + s_ * 1.15 * math.cos(u), y0 + s_ * 1.15 * math.sin(u), zem + k * 37), seg=6)


def ucebna(out, W=1920, vz=64, volby=()):
    """učitelský stůl u okna v Basileji: petrolejová lampa svítí, obloha za oknem je průhledná a kreslí ji aplikace"""
    import tempfile

    cisto()
    vysku = 'vysku' in volby
    H = round(W * 16 / 9) if vysku else round(W * 9 / 16)
    mosaz = kov('mosaz', (0.72, 0.46, 0.17), 0.26, 1, 0.1)
    drevo = lesk('nasadka', (0.10, 0.022, 0.012), 0.25)
    top = 7.7
    kvadr((0, 0.4, top - 0.22), (17, 9.4, 0.44), deska('dark_wood', 0.17, 1.0, 1.0, 0.36), 0.08)
    kvadr((0, 0.4, top - 1.2), (16, 8.6, 1.6), deska('dark_wood', 0.17, 0.7, 1.0, 0.45), 0.03)
    X0, X1, Z0, Z1, YO = (-1.6, 6.0, 9.3, 18.6, 6.2) if not vysku else (-2.6, 3.6, 10.0, 20.5, 6.2)
    okno(X0, X1, Z0, Z1, YO, deska('plaster_grey_04', 0.10, 0.60, 1.0, 0.9), lesk('ram', (0.36, 0.33, 0.28), 0.42), deska('dark_wood', 0.3, 1.0, 1.0, 0.4))
    for o in [q for q in bpy.data.objects if q.name.startswith('snih')]:
        bpy.data.objects.remove(o, do_unlink=True)
    basilej(46.0)
    t = kvadr((-8.4, YO - 0.12, 12.6), (8.6, 0.16, 5.4), papir_m(tabule(tempfile.mkdtemp() + '/t.png'), 9), 0.001)
    uvl = t.data.uv_layers.active or t.data.uv_layers.new(name='UV')
    for l_ in t.data.loops:
        q = t.matrix_world @ t.data.vertices[l_.vertex_index].co
        uvl.data[l_.index].uv = ((q.x + 8.4 + 4.3) / 8.6, (q.z - 12.6 + 2.7) / 5.4)
    ramek = deska('dark_wood', 0.3, 0.8, 1.0, 0.4)
    for c, r_ in (((-8.4, YO - 0.14, 15.4), (9.0, 0.3, 0.26)), ((-8.4, YO - 0.18, 9.8), (9.0, 0.5, 0.26)), ((-12.8, YO - 0.14, 12.6), (0.26, 0.3, 5.6)), ((-4.0, YO - 0.14, 12.6), (0.26, 0.3, 5.6))):
        kvadr(c, r_, ramek, 0.03)
    psaci_stul(top, False, False, mosaz, drevo)
    zz = top
    for w, h, t_, u, b in ((3.3, 2.4, 0.42, 0.12, (0.10, 0.022, 0.016)), (3.0, 2.2, 0.34, -0.10, (0.022, 0.045, 0.030)), (2.7, 2.0, 0.40, 0.22, (0.055, 0.030, 0.014))):
        zz = kniha(5.9, 3.55, zz, w, h, t_, u, b)
    # lampa: mléčné stínidlo se pozná podle světlé textury a svítí
    LP = (-4.7, 3.1, top) if not vysku else (-2.5, 3.2, top)
    e, D = model(f'{GLB}/{LAMPA}.glb', 0.105, LP, rz=4.35)
    o = D[0]
    img = next(n.image for m in o.data.materials for n in m.node_tree.nodes if n.type == 'TEX_IMAGE' and n.outputs['Color'].is_linked and any('Base' in l_.to_socket.name or l_.to_node.type.startswith('MIX') for l_ in n.outputs['Color'].links))
    px = np.array(img.pixels[:]).reshape(img.size[1], img.size[0], -1)[..., :3]
    o.data.materials.append(lesk('stinidlo', (1.0, 0.66, 0.32), 0.35, em=2.3))
    L = o.data.uv_layers.active.data
    Zs = []
    for q in o.data.polygons:
        u = np.mean([L[i].uv for i in q.loop_indices], 0)
        c = px[int(np.clip(u[1], 0, 0.9999) * px.shape[0]), int(np.clip(u[0], 0, 0.9999) * px.shape[1])]
        if c.min() > 0.45 and c.max() - c.min() < 0.16:
            q.material_index = len(o.data.materials) - 1
            Zs.append(o.matrix_world @ q.center)
    Zs = np.array(Zs)
    print('STINIDLO', len(Zs), Zs.min(0).round(2), Zs.max(0).round(2))
    st = (Zs.min(0) + Zs.max(0)) / 2
    svetlo('POINT', (st[0], st[1], Zs.min(0)[2] - 0.15), (0, 0, 0), 620, (1.0, 0.62, 0.30), 0.45)
    svetlo('AREA', ((X0 + X1) / 2, YO + 3.0, 15.5), (0, 0, top), 520, (0.42, 0.52, 1.0), 6.0)
    svetlo('AREA', (7.0, -9.0, 15.0), (0, 1, top + 1), 110, (1.0, 0.72, 0.50), 3.0)
    if vysku:
        kamera((-0.2, -16.5, 13.6), (0.3, 1.5, 11.2), 40)
    else:
        kamera((-1.4, -13.0, 12.7), (0.25, 1.6, 10.0), 33)
    B.sc.camera.data.clip_end = 400
    zapis(out, W, H, okno0=(X0, YO, Z1), okno1=(X1, YO, Z0), lampa=tuple(float(v) for v in st))
    rendruj(out, W, H, vz, pozadi=(0.05, 0.06, 0.12), sila=0.6, pruhledne=True, expozice=0.35, look='AgX - Medium High Contrast')


# ---------- dvě medaile (vlastní návrh, ne podoba Nobelovy medaile) ----------
def medaile(out, W=720, vz=64, volby=()):
    """volba castice nebo vlna; reliéf kreslí cairo písmem Fraunces z aplikace"""
    import cairocffi as cairo
    from PIL import Image, ImageDraw, ImageFont

    druh = 'vlna' if 'vlna' in volby else 'castice'
    N = 1400
    pl = cairo.ImageSurface(cairo.FORMAT_ARGB32, N, N)
    c = cairo.Context(pl)
    c.set_source_rgb(0, 0, 0)
    c.paint()
    c.translate(N / 2, N / 2)
    c.scale(N / 2, N / 2)

    def kruh(r, w, a):
        c.set_source_rgb(a, a, a)
        c.set_line_width(w)
        c.arc(0, 0, r, 0, 2 * math.pi)
        c.stroke()

    kruh(0.955, 0.07, 1.0)
    kruh(0.900, 0.012, 0.7)
    # vavřín: dvě ratolesti od spodku k vrcholu
    for str_ in (-1, 1):
        for k in range(13):
            f = math.radians(84 - k * 10.4)
            for vni in (-1, 1):
                x, y = 0.60 * math.cos(f) * str_, 0.60 * math.sin(f)
                c.save()
                c.translate(x, y)
                sm = math.atan2(-math.cos(f), math.sin(f) * str_) if False else (-(math.pi / 2 - f) if str_ > 0 else math.pi + (math.pi / 2 - f))
                c.rotate(sm + vni * 0.55 * str_)
                c.scale(1, 0.42)
                c.arc(0.070, 0, 0.076, 0, 2 * math.pi)
                g = cairo.LinearGradient(0, -0.08, 0, 0.08)
                g.add_color_stop_rgb(0, 0.35, 0.35, 0.35), g.add_color_stop_rgb(0.5, 0.95, 0.95, 0.95), g.add_color_stop_rgb(1, 0.45, 0.45, 0.45)
                c.set_source(g)
                c.fill()
                c.restore()
        c.set_source_rgb(0.6, 0.6, 0.6)
        c.set_line_width(0.014)
        c.save()
        c.scale(str_, 1)
        c.arc_negative(0, 0, 0.60, math.radians(88), math.radians(-44))
        c.stroke()
        c.restore()
    # znak uprostřed: jedna tečka, nebo vlna
    if druh == 'castice':
        g = cairo.RadialGradient(0, -0.10, 0, 0, -0.10, 0.17)
        for k in range(9):
            u = k / 8
            v = math.sqrt(max(0, 1 - u * u))
            g.add_color_stop_rgb(u, v, v, v)
        c.set_source(g)
        c.arc(0, -0.10, 0.17, 0, 2 * math.pi)
        c.fill()
    else:
        for w, a in ((0.062, 0.45), (0.040, 0.75), (0.018, 1.0)):
            c.set_source_rgb(a, a, a)
            c.set_line_width(w)
            for i in range(161):
                u = i / 160
                x, y = -0.40 + 0.80 * u, -0.10 - 0.155 * math.sin(u * 3 * 2 * math.pi) * math.sin(math.pi * u) ** 0.6
                (c.line_to if i else c.move_to)(x, y)
            c.stroke()
    A = np.frombuffer(bytes(pl.get_data()), np.uint8).reshape(N, N, 4)[..., 0].copy()
    # nápisy: slovo uprostřed, jméno obloukem nahoře, rok dole
    im = Image.fromarray(A)
    d = ImageDraw.Draw(im)
    pis = lambda v: ImageFont.truetype(os.environ.get('FRAUNCES', '/tmp/p17/fraunces.ttf'), int(v * N / 2))
    slovo = 'ČÁSTICE' if druh == 'castice' else 'VLNA'
    d.text((N / 2, N / 2 * 1.235), slovo, font=pis(0.185), fill=255, anchor='mm', stroke_width=3)
    jmeno, rok = ('J. J. THOMSON', '1906') if druh == 'castice' else ('GEORGE THOMSON', '1937')

    def oblouk(t, r, stred, f, dole=False):
        L = [f.getlength(q) * 1.10 for q in t]
        a = stred - (1 if not dole else -1) * sum(L) / 2 / (r * N / 2)
        for q, l_ in zip(t, L):
            a += (1 if not dole else -1) * l_ / 2 / (r * N / 2)
            k = Image.new('L', (int(0.24 * N), int(0.24 * N)))
            ImageDraw.Draw(k).text((k.width / 2, k.height / 2), q, font=f, fill=255, anchor='mm', stroke_width=3)
            k = k.rotate(-math.degrees(a) if not dole else -math.degrees(a) + 180, resample=Image.BICUBIC)
            x, y = N / 2 + r * N / 2 * math.sin(a), N / 2 - r * N / 2 * math.cos(a)
            im.paste(255, (int(x - k.width / 2), int(y - k.height / 2)), k)
            a += (1 if not dole else -1) * l_ / 2 / (r * N / 2)

    oblouk(jmeno, 0.775, 0.0, pis(0.142))
    oblouk(rok, 0.775, math.pi, pis(0.142), True)
    import cv2

    R = cv2.GaussianBlur(np.asarray(im).astype(np.float32) / 255, (0, 0), 1.7)
    R = 0.7 * R + 0.3 * cv2.GaussianBlur(R, (0, 0), 6)
    # síť: mřížka vytlačená podle reliéfu, oříznutá do kruhu
    cisto()
    n = 760
    u = np.linspace(-1, 1, n)
    X, Y = np.meshgrid(u, u)
    Zr = cv2.remap(R, ((X + 1) / 2 * (N - 1)).astype(np.float32), ((1 - Y) / 2 * (N - 1)).astype(np.float32), cv2.INTER_LINEAR)
    V = np.stack([X, Y, Zr * 0.062], -1).reshape(-1, 3)
    uvnitr = (X**2 + Y**2 < 0.985).reshape(-1)
    I = np.arange(n * n).reshape(n, n)
    F = np.stack([I[:-1, :-1], I[:-1, 1:], I[1:, 1:], I[1:, :-1]], -1).reshape(-1, 4)
    F = F[uvnitr[F].all(1)]
    me = bpy.data.meshes.new('medaile')
    me.vertices.add(len(V)), me.vertices.foreach_set('co', V.astype(np.float32).ravel())
    me.loops.add(F.size), me.loops.foreach_set('vertex_index', F.astype(np.int32).ravel())
    me.polygons.add(len(F)), me.polygons.foreach_set('loop_start', np.arange(0, F.size, 4, dtype=np.int32))
    me.update()
    me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    zlato = kov('zlato', (0.98, 0.56, 0.16), 0.23, 1, 0.07)
    me.materials.append(zlato)
    o = bpy.data.objects.new('medaile', me)
    B.sc.collection.objects.link(o)
    valec(0.998, 0.12, (0, 0, -0.085), zlato, seg=200, zkos=0.03)
    svetlo('AREA', (-3.4, 3.4, 1.7), (0, 0, 0), 190, (1.0, 0.86, 0.66), 1.1)
    svetlo('AREA', (3.8, -1.4, 1.2), (0, 0, 0), 52, (0.62, 0.76, 1.0), 1.0)
    svetlo('AREA', (-1.2, 2.6, 5.0), (0, 0, 0), 62, (1.0, 0.92, 0.80), 1.6)
    kamera((0, -0.9, 7.6), (0, 0, 0), 118)
    rendruj(out, W, W, vz, pozadi=(0.05, 0.05, 0.07), sila=0.6, pruhledne=True, expozice=0.0, look='AgX - Medium High Contrast')


if __name__ == '__main__':
    sc_, out_ = sys.argv[1:3]
    W_ = int(sys.argv[3]) if len(sys.argv) > 3 else 1920
    V_ = int(sys.argv[4]) if len(sys.argv) > 4 else 64
    vo_ = tuple(sys.argv[5].split(',')) if len(sys.argv) > 5 else ()
    globals()[sc_](out_, W_, V_, vo_)

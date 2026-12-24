"""Mosazný planetostroj pro P17 „jako planeta obíhá Slunce“ (3.2): pás snímků, který v půlce věty vystřídá kreslený atom.
python3 -I tools/ilustrace/planetostroj.py snimek <výstup.png> <kolikátý z 50> [šířka] [vzorků]
python3 -I tools/ilustrace/planetostroj.py pas <složka> [šířka] [vzorků] [od] [do]
python3 -I tools/ilustrace/planetostroj.py sloz <složka> [kvalita]   → dist/obr/p17_planetostroj.webp a _v (telefon), src/data/planetostroj.json
Model „orrery“ (korolevalidia, CC BY 4.0, Objaverse/Sketchfab d0458d3a…) stáhne tools/predlohy/hledej.py. Skript ho rozebere na díly
a každé rameno otáčí zvlášť. Kamera má sklon 27,4° (sin = 0,46), aby dráha modré planety padla na elipsu, kterou kreslí elektron_pad.js;
Slunce ve středu je lampa, jakou staré planetostroje opravdu mívaly."""
import json
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'postavy'))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
GLB = os.environ.get('GLB', '/tmp/predlohy/glb') + '/d0458d3a7d544596893891fc227d23d2.glb'
KOREN = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SKLON = math.asin(0.46)
ZS = 27.71  # výška středu Slunce; do téže výšky je zvednutá modrá planeta
RP = 27.42  # poloměr dráhy modré planety (jednotky modelu, 1 = 1 cm)
SIR, POMER = 92.0, 1.74  # záběr: šířka v jednotkách modelu a poměr stran
DOLU = 0.385  # jak vysoko v obraze leží střed (podíl výšky shora)
# konečný úhel ramene (stupně, 0 = vpravo, proti směru hodin při pohledu shora) a rychlost vůči modré planetě
KONEC = {'D': 146.0, 'A': 40.0, 'B': 300.0, 'C': 340.0, 'E': 200.0, 'I': 100.0}
RYCH = {'D': 1.0, 'A': 0.7, 'B': 0.85, 'C': 1.24, 'E': 0.6, 'I': 2.2}
ZAKLAD = {'A': 0.0, 'B': 270.0, 'C': 90.0, 'D': 180.0, 'E': 140.4, 'I': 0.0}  # úhel ramene v modelu
# pohyb: stálá rychlost a dojezd do klidu; snímky jsou po 1/FPS sekundy
FPS, N, SL = 15, 50, 5
OMEGA, DOJEZD = 50.0, 1.4  # stupňů za sekundu, sekund


def zbyva(t):
    """kolik stupňů zbývá modré planetě v čase t (s) do konce; konec je v t = (N − 1)/FPS"""
    z = (N - 1) / FPS - t
    return 0.0 if z <= 0 else OMEGA * z * z / (2 * DOJEZD) if z < DOJEZD else OMEGA * (z - DOJEZD / 2)


def scena():
    import bpy
    import blender_ruce as B
    from mathutils import Matrix, Vector

    B.cisto()
    bpy.ops.import_scene.gltf(filepath=GLB)
    ob = [o for o in B.sc.objects if o.type == 'MESH']
    bpy.context.view_layer.update()
    for o in ob:
        M = o.matrix_world.copy()
        o.parent = None
        o.matrix_world = M
    for o in [o for o in B.sc.objects if o.type != 'MESH']:
        bpy.data.objects.remove(o, do_unlink=True)
    bpy.ops.object.select_all(action='SELECT')
    bpy.context.view_layer.objects.active = ob[0]
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    bpy.ops.object.join()
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.remove_doubles(threshold=0.0005)
    bpy.ops.mesh.customdata_custom_splitnormals_clear()
    bpy.ops.mesh.separate(type='LOOSE')
    bpy.ops.object.mode_set(mode='OBJECT')
    dily = [o for o in B.sc.objects if o.type == 'MESH']
    rodic = {}
    for k in KONEC:
        e = bpy.data.objects.new('rameno_' + k, None)
        B.sc.collection.objects.link(e)
        rodic[k] = e
    slunce = planeta = None
    for o in dily:
        n = len(o.data.vertices)
        V = np.empty(n * 3, np.float32)
        o.data.vertices.foreach_get('co', V)
        V = V.reshape(-1, 3)
        a, b = V.min(0), V.max(0)
        c, d = (a + b) / 2, b - a
        r = math.hypot(c[0], c[1])
        u = math.degrees(math.atan2(c[1], c[0])) % 360
        blizko = lambda k: abs((u - ZAKLAD[k] + 180) % 360 - 180) < 14
        if max(d[0], d[1]) > 40 and d[2] > 30:
            sk = None  # stůl a sloup
        elif r < 2.8 and c[2] > 24.5:
            sk = None  # Slunce s prstencem a držáky
            if min(d) > 6:
                slunce = o
        elif max(d[0], d[1]) > 24 and d[2] < 1.3:
            sk = next((k for k in 'ABCDE' if blizko(k)), 'I') if not (abs(c[1] + 5.34) < 0.1 and c[2] > 11) else 'I'
        elif r > 17:
            sk = next((k for k in 'ABCDE' if blizko(k)), 'I')
        else:
            sk = 'I'
        if sk == 'D':
            if min(d) > 4:
                planeta = o
                o.location.z += ZS - c[2]
            elif d[2] > 9:  # tyčka pod planetou se protáhne nahoru
                q = (d[2] + ZS - 20.91) / d[2]
                o.data.transform(Matrix.Translation((0, 0, a[2])) @ Matrix.Diagonal((1, 1, q, 1)) @ Matrix.Translation((0, 0, -a[2])))
        if sk:
            o.parent = rodic[sk]
        for p in o.data.polygons:
            p.use_smooth = True
        o.data.set_sharp_from_angle(angle=math.radians(38))  # hladké jen oblé plochy, jinak deska stolu svítí po klínech
    # Slunce je lampa z mléčného skla, planeta z modrého smaltu
    m = bpy.data.materials.new('lampa')
    m.use_nodes = True
    e = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    e.inputs['Base Color'].default_value = (1.0, 0.62, 0.28, 1)
    e.inputs['Emission Color'].default_value = (1.0, 0.50, 0.17, 1)
    # okraj koule svítí méně než střed, aby zůstala kulatá
    N, K = m.node_tree.nodes, m.node_tree.links
    lw, rm = N.new('ShaderNodeLayerWeight'), N.new('ShaderNodeMapRange')
    lw.inputs['Blend'].default_value = 0.5
    rm.inputs['To Min'].default_value, rm.inputs['To Max'].default_value = 4.2, 0.9
    K.new(lw.outputs['Facing'], rm.inputs['Value'])
    K.new(rm.outputs['Result'], e.inputs['Emission Strength'])
    bm = N.new('ShaderNodeMix')
    bm.data_type = 'RGBA'
    bm.inputs['A'].default_value, bm.inputs['B'].default_value = (1.0, 0.66, 0.30, 1), (1.0, 0.24, 0.035, 1)
    K.new(lw.outputs['Facing'], bm.inputs['Factor'])
    K.new(bm.outputs['Result'], e.inputs['Emission Color'])
    slunce.data.materials.clear()
    slunce.data.materials.append(m)
    m = bpy.data.materials.new('smalt')
    m.use_nodes = True
    e = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    e.inputs['Base Color'].default_value = (0.035, 0.13, 0.50, 1)
    e.inputs['Roughness'].default_value = 0.22
    e.inputs['Coat Weight'].default_value = 0.6
    planeta.data.materials.clear()
    planeta.data.materials.append(m)
    # kov z modelu je tmavý a matný: trochu zesvětlit a vyhladit
    for mt in {s.material for o in dily for s in o.material_slots if s.material and s.material.name[:4] in ('plan', 'stol')}:
        n, l = mt.node_tree.nodes, mt.node_tree.links
        b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
        z = b.inputs['Base Color'].links[0].from_socket
        h = n.new('ShaderNodeHueSaturation')
        stul = mt.name.startswith('stol')
        h.inputs['Saturation'].default_value, h.inputs['Value'].default_value = (1.15, 1.25) if stul else (1.2, 2.0)
        l.new(z, h.inputs['Color'])
        t = n.new('ShaderNodeMix')  # kov do mosazna
        t.data_type, t.blend_type = 'RGBA', 'MULTIPLY'
        t.inputs['Factor'].default_value, t.inputs['B'].default_value = 0.0 if stul else 0.8, (1.0, 0.74, 0.42, 1)
        l.new(h.outputs['Color'], t.inputs['A'])
        l.new(t.outputs['Result'], b.inputs['Base Color'])
    B.svetlo('POINT', (0, 0, ZS), (0, 0, 0), 12500, (1.0, 0.60, 0.28), 3.6)
    slunce.visible_shadow = False
    B.svetlo('AREA', (-85, -70, 95), (0, 0, 12), 125000, (1.0, 0.74, 0.46), 26)
    B.svetlo('AREA', (95, 62, 58), (0, 0, 16), 190000, (0.40, 0.58, 1.0), 34)
    B.svetlo('AREA', (0, 120, 70), (0, 0, 18), 70000, (0.62, 0.76, 1.0), 40)
    # kamera: dlouhé ohnisko z dálky, dráha planety je skoro přesná elipsa
    L = 900.0
    posun = (0.5 - DOLU) * SIR / POMER  # střed záběru leží pod Sluncem
    nahoru = Vector((0, math.sin(SKLON), math.cos(SKLON)))
    cil = Vector((0, 0, ZS)) - nahoru * posun
    f = 36.0 * L / SIR
    B.kamera(tuple(cil + Vector((0, -math.cos(SKLON), math.sin(SKLON))) * L), tuple(cil), f, 36.0 * L / SIR / 5.2, L)
    B.sc.camera.data.clip_end = 4000
    return B, rodic, planeta


def nastav(rodic, t):
    """ramena v čase t (s) od začátku pásu"""
    for k, e in rodic.items():
        e.rotation_euler = (0, 0, math.radians(KONEC[k] - ZAKLAD[k] - zbyva(t) * RYCH[k]))


def klice(rodic, t):
    """rozmazání pohybem: poloha na začátku a na konci otevřené závěrky"""
    import bpy

    for f, q in ((0, t - 1 / FPS), (1, t), (2, t + 1 / FPS)):
        nastav(rodic, q)
        for e in rodic.values():
            e.keyframe_insert('rotation_euler', frame=f)
    for e in rodic.values():
        for ch in e.animation_data.action.layers[0].strips[0].channelbags[0].fcurves if hasattr(e.animation_data.action, 'layers') else e.animation_data.action.fcurves:
            for kp in ch.keyframe_points:
                kp.interpolation = 'LINEAR'
    bpy.context.scene.frame_set(1)


def vykresli(out, i, W, vz, S=None):
    B, rodic, _ = S or scena()
    klice(rodic, i / FPS)
    B.sc.render.use_motion_blur, B.sc.render.motion_blur_shutter = i < N - 1, 0.45
    B.rendruj(out, W, round(W / POMER), vz, pozadi=(0.010, 0.014, 0.028), sila=0.5, pruhledne=False, expozice=0.15, look='AgX - Medium High Contrast')
    return B, rodic, _


def sloz(slozka, q=82):
    import cv2

    S = sorted(f for f in os.listdir(slozka) if f.startswith('o') and f.endswith('.png'))
    A = [cv2.imread(os.path.join(slozka, f)) for f in S]
    h, w = A[0].shape[:2]
    # okraje do černé a záře lampy; pozadí se odečte, protože v aplikaci se pás ke tmavému pozadí přičítá
    x, y = np.linspace(0, 1, w), np.linspace(0, 1, h)
    s = lambda v: np.clip(v, 0, 1) ** 2 * (3 - 2 * np.clip(v, 0, 1))
    M = (s(np.minimum(x, 1 - x) / 0.10)[None] * s(y / 0.12)[:, None])[..., None].astype(np.float32)
    poz = np.float32([14, 6, 3])

    def uprav(a):
        a = np.clip(a.astype(np.float32) - poz, 0, None)
        m = cv2.resize(np.clip(a - 150, 0, None), (w // 4, h // 4), interpolation=cv2.INTER_AREA)
        z = sum(k * cv2.GaussianBlur(m, (0, 0), r) for r, k in ((w / 220, 0.30), (w / 70, 0.34), (w / 26, 0.42)))
        return np.clip((a + cv2.resize(z, (w, h))) * M, 0, 255).astype(np.uint8)

    A = [uprav(a) for a in A]
    for jm, sir in (('p17_planetostroj', w), ('p17_planetostroj_v', 520)):
        B_ = A if sir == w else [cv2.resize(a, (sir, round(sir / POMER)), interpolation=cv2.INTER_AREA) for a in A]
        vv, ss = B_[0].shape[:2]
        at = np.zeros((-(-len(B_) // SL) * vv, SL * ss, 3), np.uint8)
        for i, a in enumerate(B_):
            at[i // SL * vv : i // SL * vv + vv, i % SL * ss : i % SL * ss + ss] = a
        ven = os.path.join(KOREN, 'dist/obr', jm + '.webp')
        cv2.imwrite(ven, at, [cv2.IMWRITE_WEBP_QUALITY, q])
        print(ven, at.shape, os.path.getsize(ven), 'B')
    d = dict(n=len(A), sl=SL, fps=FPS, pomer=round(w / h, 5), r=round(RP / SIR, 5), y=DOLU, konec=KONEC['D'], omega=OMEGA, dojezd=DOJEZD)
    json.dump(d, open(os.path.join(KOREN, 'src/data/planetostroj.json'), 'w'), separators=(',', ':'))
    print(d)


if __name__ == '__main__':
    a = sys.argv
    if a[1] == 'snimek':
        vykresli(a[2], int(a[3]), int(a[4]) if len(a) > 4 else 840, int(a[5]) if len(a) > 5 else 48)
    elif a[1] == 'pas':
        os.makedirs(a[2], exist_ok=True)
        W, vz, od, do = (int(a[i]) if len(a) > i else v for i, v in ((3, 840), (4, 48), (5, 0), (6, N)))
        S = scena()
        for i in range(od, do):
            f = os.path.join(a[2], f'o{i:03d}.png')
            if not os.path.exists(f):
                S = vykresli(f, i, W, vz, S)
                print(i, flush=True)
    else:
        sloz(a[2], *(int(x) for x in a[3:]))

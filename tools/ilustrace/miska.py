"""Skleněná miska se 40 000 bílými kuličkami, z nichž jedna (nebo šest) modře svítí – P14, scény „pole“ (3.2).
Kuličky jsou opravdu nasypané (tools/ilustrace/misky/nasyp.c) a je jich přesně tolik, kolik říká popisek; modrých je 1 nebo 6.
python3 -I tools/ilustrace/miska.py cela <kuličky.raw> <výstup.png> <modrých 1|6> [otočení °] [šířka] [vzorků]
python3 -I tools/ilustrace/miska.py detail <kuličky.raw> <výstup.png> <modrých> [otočení °] [šířka] [vzorků]     výřez kolem první modré
Vedle PNG vznikne .json: polohy modrých v obraze [u, v, poloměr podle šířky], u detailu i výřez [u0, v0, u1, v1]."""
import json
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'postavy'))
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import blender_ruce as B  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402
from elektron import hladky_profil, soustruh  # noqa: E402
from mathutils import Vector  # noqa: E402

POMER = 1.52  # šířka : výška obrazu celé misky
SKLON = math.radians(33)
# kde mají modré ležet (v poloměrech kuličky od středu); vybere se nejbližší kulička na hladině
MISTA = [(24, -20), (-58, 6), (-16, 50), (60, 30), (-34, -52), (72, -30)]
DETAIL = 0.24  # výřez detailu: podíl šířky celého obrazu


def mat(jm, barva, hr, sv=0.0, em=None):
    m = bpy.data.materials.new(jm)
    m.use_nodes = True
    e = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED')
    e.inputs['Base Color'].default_value = (*barva, 1)
    e.inputs['Roughness'].default_value = hr
    if sv:
        e.inputs['Emission Color'].default_value, e.inputs['Emission Strength'].default_value = (*em, 1), sv
    return m


def sklo():
    """průhledné sklo bez lomu; odraz podle Schlicka z úhlu pohledu. Uzel Fresnel tu nejde: na zadní straně stěny počítá úplný odraz a
    sklo má černá pole s ostrou hranou."""
    m = bpy.data.materials.new('sklo')
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    out = next(x for x in n if x.type == 'OUTPUT_MATERIAL')
    t, g, x = n.new('ShaderNodeBsdfTransparent'), n.new('ShaderNodeBsdfAnisotropic'), n.new('ShaderNodeMixShader')
    w, q, a = n.new('ShaderNodeLayerWeight'), n.new('ShaderNodeMath'), n.new('ShaderNodeMath')
    t.inputs['Color'].default_value = (0.955, 0.985, 1.0, 1)
    g.inputs['Roughness'].default_value = 0.03
    w.inputs['Blend'].default_value = 0.5
    q.operation, q.inputs[1].default_value = 'POWER', 5.0
    a.operation, a.inputs[1].default_value, a.inputs[2].default_value = 'MULTIPLY_ADD', 0.90, 0.04
    l.new(w.outputs['Facing'], q.inputs[0])
    l.new(q.outputs[0], a.inputs[0])
    l.new(a.outputs[0], x.inputs[0])
    l.new(t.outputs[0], x.inputs[1])
    l.new(g.outputs[0], x.inputs[2])
    l.new(x.outputs[0], out.inputs['Surface'])
    return m


def koule(jm, m, r=0.985, dil=3):
    import bmesh

    b = bmesh.new()
    bmesh.ops.create_icosphere(b, subdivisions=dil, radius=r)
    me = bpy.data.meshes.new(jm)
    b.to_mesh(me)
    b.free()
    for p in me.polygons:
        p.use_smooth = True
    me.materials.append(m)
    o = bpy.data.objects.new(jm, me)
    B.sc.collection.objects.link(o)
    return o


def nasyp(jm, P, m):
    me = bpy.data.meshes.new(jm)
    me.from_pydata([tuple(p) for p in P.tolist()], [], [])
    o = bpy.data.objects.new(jm, me)
    B.sc.collection.objects.link(o)
    k = koule(jm + '_k', m)
    k.parent = o
    o.instance_type = 'VERTS'
    return o


def scena(raw, kolik, oto):
    B.cisto()
    P = np.fromfile(raw, np.float32).reshape(-1, 3).astype(np.float64)
    a = math.radians(oto)
    P[:, :2] = P[:, :2] @ np.array([[math.cos(a), math.sin(a)], [-math.sin(a), math.cos(a)]])
    vyb = []
    for x, y in MISTA[:kolik]:
        d = np.hypot(P[:, 0] - x, P[:, 1] - y)
        o = np.where(d < 4.5)[0]
        i = int(o[np.argmax(P[o, 2])])
        vyb.append(i)
    M = P[vyb].copy()
    M[:, 2] += 0.35  # leží na hladině, ne pod ní
    bile = np.delete(P, vyb, 0)
    assert len(bile) + len(M) == len(P)
    nasyp('bile', bile, mat('perla', (0.76, 0.84, 0.95), 0.17))
    nasyp('modre', M, mat('modra', (0.05, 0.30, 0.95), 0.2, 7.0, (0.03, 0.30, 1.0)))
    for x, y, z in M:
        B.svetlo('POINT', (x, y, z + 2.4), (0, 0, 0), 4200, (0.04, 0.32, 1.0), 1.0).visible_camera = False
    sk = soustruh(
        hladky_profil([(0.0, -3.4), (60, -3.4), (96, -3.3), (101.2, -2.2), (103.4, 1.2), (103.8, 8), (103.9, 20), (103.8, 25.6), (103.0, 26.6), (101.8, 26.2), (101.1, 25), (100.9, 16), (100.8, 5), (100.3, 1.4), (98.8, 0.0), (90, -0.12), (0.0, -0.12)], 120),
        sklo(), seg=256)
    sk.visible_shadow = False
    # zabroušený okraj a silnější dno: podle nich oko pozná sklo
    bpy.ops.mesh.primitive_torus_add(major_radius=102.4, minor_radius=1.25, major_segments=256, minor_segments=20, location=(0, 0, 26.2))
    okraj = bpy.context.object
    okraj.data.materials.append(mat('okraj', (0.42, 0.58, 0.70), 0.08, 0.16, (0.55, 0.78, 1.0)))
    okraj.visible_shadow = False
    for q in okraj.data.polygons:
        q.use_smooth = True
    # světlo: velké teplé okno vlevo vzadu, studené zprava, slabé zepředu
    B.svetlo('AREA', (-190, 170, 230), (0, 0, 4), 1.5e6, (1.0, 0.90, 0.78), 60)
    B.svetlo('AREA', (260, 120, 110), (0, 0, 4), 9.0e5, (0.34, 0.60, 1.0), 70)
    B.svetlo('AREA', (-40, -330, 200), (0, 0, 4), 1.6e5, (0.45, 0.68, 1.0), 130)
    L = 900.0
    sir = 218.0  # záběr v poloměrech kuličky
    cil = Vector((0, 0, 7.5))
    B.kamera(tuple(cil + Vector((0, -math.cos(SKLON), math.sin(SKLON))) * L), tuple(cil), 36.0 * L / sir)
    B.sc.camera.data.clip_end = 4000
    bpy.context.view_layer.update()
    return M


def polohy(M, W, H):
    B.sc.render.resolution_x, B.sc.render.resolution_y = W, H
    v = []
    for p in M:
        a = world_to_camera_view(B.sc, B.sc.camera, Vector(p))
        v.append([round(a.x, 5), round(1 - a.y, 5), round(1 / 218.0, 6)])
    return v


def hlavni(druh, raw, out, kolik, oto=0.0, W=1700, vz=64):
    M = scena(raw, kolik, oto)
    H = round(W / POMER)
    d = dict(b=polohy(M, W, H), pomer=POMER, n=40000)
    B.sc.render.film_transparent = True
    B.sc.cycles.film_transparent_glass = True
    if druh == 'detail':
        u, v = d['b'][0][:2]
        du, dv = DETAIL / 2, DETAIL / 2 * 9 / 16 * POMER * 1.25
        d['vyrez'] = [round(q, 5) for q in (u - du, v - dv, u + du, v + dv)]
        r = B.sc.render
        r.use_border = r.use_crop_to_border = True
        r.border_min_x, r.border_max_x, r.border_min_y, r.border_max_y = u - du, u + du, 1 - v - dv, 1 - v + dv
        W, H = round(W / DETAIL), round(W / DETAIL / POMER)
    B.rendruj(out, W, H, vz, pozadi=(0.03, 0.09, 0.19), sila=0.55, pruhledne=True, expozice=-0.35, neutralni=True)
    json.dump(d, open(out.rsplit('.', 1)[0] + '.json', 'w'))
    print(d)


if __name__ == '__main__':
    a = sys.argv
    hlavni(a[1], a[2], a[3], int(a[4]), float(a[5]) if len(a) > 5 else 0.0, int(a[6]) if len(a) > 6 else 1700, int(a[7]) if len(a) > 7 else 64)

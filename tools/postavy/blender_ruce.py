#!/usr/bin/env python3
"""Vykreslené ruce (3.2) v Blenderu (bpy, Cycles na procesoru): dlaň na skle pro P16, prst pro P15, ruce se soškou pro P01.
  python3 tools/postavy/blender_ruce.py <scéna> <výstup.png> [šířka] [vzorky]
Kůže: MakeHuman system assets (CC0), síť hm08 (CC0)."""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: E402
import numpy as np  # noqa: E402
from ruce import Ruka, natoc, nk  # noqa: E402

SKIN = os.environ.get('SKIN', '/tmp/mh/skins')
NEHTY = os.environ.get('MH', '/tmp/mh/repo') + '/src/mpfb/data/textures/mpfb_fingernails.jpg'
sc = bpy.context.scene


def cisto():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    global sc
    sc = bpy.context.scene


def sit(jm, V, F, UV=None, sub=2, hladce=True):
    me = bpy.data.meshes.new(jm)
    fl = [tuple(dict.fromkeys(int(i) for i in f)) for f in F]
    me.from_pydata([tuple(float(c) for c in v) for v in V], [], fl)
    if UV is not None:
        uv = me.uv_layers.new(name='UV')
        k = 0
        for f, u in zip(F, UV):
            for c in range(len(tuple(dict.fromkeys(int(i) for i in f)))):
                uv.data[k].uv = (float(u[c][0]), float(u[c][1]))
                k += 1
    me.update()
    o = bpy.data.objects.new(jm, me)
    sc.collection.objects.link(o)
    if hladce:
        for p in me.polygons:
            p.use_smooth = True
    if sub:
        m = o.modifiers.new('s', 'SUBSURF')
        m.levels = m.render_levels = sub
    return o


def kuze(jm, obraz, jas=1.0, sytost=1.0, sss=0.22, hr=0.42, vras=0.5, teplo=(1, 1, 1)):
    m = bpy.data.materials.new(jm)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    t = n.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(f'{SKIN}/{obraz}')
    t.interpolation = 'Cubic'
    h = n.new('ShaderNodeHueSaturation')
    h.inputs['Saturation'].default_value = sytost
    h.inputs['Value'].default_value = jas
    l.new(t.outputs['Color'], h.inputs['Color'])
    mx = n.new('ShaderNodeMix')
    mx.data_type = 'RGBA'
    mx.blend_type = 'MULTIPLY'
    mx.inputs['Factor'].default_value = 1
    l.new(h.outputs['Color'], mx.inputs[6])
    mx.inputs[7].default_value = (*teplo, 1)
    l.new(mx.outputs[2], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = hr
    b.inputs['Subsurface Weight'].default_value = sss
    b.inputs['Subsurface Radius'].default_value = (1.0, 0.32, 0.18)
    b.inputs['Subsurface Scale'].default_value = 0.09
    b.inputs['Specular IOR Level'].default_value = 0.42
    # drobné rýhy kůže: šum ve třech velikostech, natažený napříč prstem, a kresba ze snímku kůže
    co = n.new('ShaderNodeTexCoord')
    v = n.new('ShaderNodeTexVoronoi')
    v.feature = 'DISTANCE_TO_EDGE'
    v.inputs['Scale'].default_value = 62
    l.new(co.outputs['Object'], v.inputs['Vector'])
    r = n.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].position = 0.0
    r.color_ramp.elements[1].position = 0.09
    l.new(v.outputs['Distance'], r.inputs['Fac'])
    s = n.new('ShaderNodeTexNoise')
    s.inputs['Scale'].default_value = 26
    s.inputs['Detail'].default_value = 8
    l.new(co.outputs['Object'], s.inputs['Vector'])
    bw = n.new('ShaderNodeRGBToBW')
    l.new(t.outputs['Color'], bw.inputs['Color'])
    a1 = n.new('ShaderNodeMath')
    a1.operation = 'MULTIPLY_ADD'
    l.new(r.outputs['Color'], a1.inputs[0])
    a1.inputs[1].default_value = 0.03
    l.new(s.outputs['Fac'], a1.inputs[2])
    a2 = n.new('ShaderNodeMath')
    a2.operation = 'MULTIPLY_ADD'
    l.new(bw.outputs['Val'], a2.inputs[0])
    a2.inputs[1].default_value = 2.4
    l.new(a1.outputs['Value'], a2.inputs[2])
    bu = n.new('ShaderNodeBump')
    bu.inputs['Strength'].default_value = vras
    bu.inputs['Distance'].default_value = 0.02
    l.new(a2.outputs['Value'], bu.inputs['Height'])
    l.new(bu.outputs['Normal'], b.inputs['Normal'])
    # nehty podle masky MPFB (CC0): hladší, světlejší, bez rýh kůže
    nt = n.new('ShaderNodeTexImage')
    nt.image = bpy.data.images.load(NEHTY)
    nt.image.colorspace_settings.name = 'Non-Color'
    nr = n.new('ShaderNodeMapRange')
    l.new(nt.outputs['Color'], nr.inputs['Value'])
    nr.inputs['From Min'].default_value, nr.inputs['From Max'].default_value = 0.15, 0.85
    nr.inputs['To Max'].default_value = 0.7
    mr = n.new('ShaderNodeMix')
    mr.data_type = 'FLOAT'
    l.new(nr.outputs['Result'], mr.inputs['Factor'])
    mr.inputs[2].default_value, mr.inputs[3].default_value = hr, 0.16
    l.new(mr.outputs[0], b.inputs['Roughness'])
    mb = n.new('ShaderNodeMix')
    mb.data_type = 'RGBA'
    l.new(nr.outputs['Result'], mb.inputs['Factor'])
    l.new(mx.outputs[2], mb.inputs[6])
    mb.inputs[7].default_value = (0.74 * jas, 0.45 * jas, 0.36 * jas, 1)
    l.new(mb.outputs[2], b.inputs['Base Color'])
    ms = n.new('ShaderNodeMath')
    ms.operation = 'MULTIPLY_ADD'
    l.new(nr.outputs['Result'], ms.inputs[0])
    ms.inputs[1].default_value, ms.inputs[2].default_value = -vras * 0.92, vras
    l.new(ms.outputs['Value'], bu.inputs['Strength'])
    return m


def svetlo(typ, p, cil, energie, barva, vel=1.0, tvar=None):
    d = bpy.data.lights.new('s', typ)
    d.energy = energie
    d.color = barva
    if typ == 'AREA':
        d.size = vel
        if tvar:
            d.shape = 'RECTANGLE'
            d.size_y = tvar
    elif typ == 'SUN':
        d.angle = vel
    else:
        d.shadow_soft_size = vel
    o = bpy.data.objects.new('s', d)
    sc.collection.objects.link(o)
    o.location = p
    mir(o, cil)
    return o


def mir(o, cil):
    from mathutils import Vector

    q = (Vector(cil) - o.location).to_track_quat('-Z', 'Y')
    o.rotation_euler = q.to_euler()


def kamera(p, cil, f_mm, clona=None, ostri=None):
    c = bpy.data.cameras.new('k')
    c.lens = f_mm
    c.sensor_width = 36
    c.sensor_fit = 'AUTO'
    o = bpy.data.objects.new('k', c)
    sc.collection.objects.link(o)
    o.location = p
    mir(o, cil)
    if clona:
        c.dof.use_dof = True
        c.dof.aperture_fstop = clona
        c.dof.focus_distance = ostri
    sc.camera = o
    return o


def rendruj(out, W, H, vz, pozadi=(0, 0, 0), sila=0.0, pruhledne=True, expozice=0.0, look=None, neutralni=False):
    if pozadi is not None:  # None = scéna už má vlastní svět (mlha v lese)
        w = bpy.data.worlds.new('w')
        sc.world = w
        w.use_nodes = True
        bg = w.node_tree.nodes['Background']
        bg.inputs[0].default_value = (*pozadi, 1)
        bg.inputs[1].default_value = sila
    r = sc.render
    r.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = vz
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.02
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 6
    sc.cycles.caustics_reflective = sc.cycles.caustics_refractive = False
    r.resolution_x, r.resolution_y = W, H
    r.film_transparent = pruhledne
    r.image_settings.file_format = 'PNG'
    r.image_settings.color_mode = 'RGBA' if pruhledne else 'RGB'
    sc.view_settings.view_transform = 'Khronos PBR Neutral' if neutralni else 'AgX'  # neutrální drží sytost žhavých barev
    if look:
        sc.view_settings.look = look
    sc.view_settings.exposure = expozice
    r.filepath = out
    r.threads_mode = 'AUTO'
    bpy.ops.render.render(write_still=True)


ZENA = [('macrodetails/caucasian-female-young', 1), ('macrodetails/universal-female-young-averagemuscle-averageweight', 1)]
MUZ = [('macrodetails/caucasian-male-young', 1), ('macrodetails/universal-male-young-averagemuscle-averageweight', 1)]
OBOJI = [(k, 0.5) for k, _ in ZENA + MUZ]  # ruka „tvoje“: mezi mužskou a ženskou


def dlan(out, W=900, vz=96):
    """hřbet pravé ruky opřené o okenní sklo, pohled z pokoje; zápěstí jde za spodní okraj obrazu"""
    cisto()
    r = Ruka('R', OBOJI)
    V = r.poza(natoc('R', (-1, 0, 0), (0.0, -0.035, 1)), (0, 0, 0), [(3.5, 1, 3, 4), (0.2, -1, 2, 4), (-2.5, 0, 3, 5), (-6.5, 2, 6, 7)], (-4, 0, 4, 6), (-9, 4))
    v, f = r.sit(V)
    o = sit('ruka', v, f, r.UV, 3)
    o.data.materials.append(kuze('kuze', 'young_lightskinned_male_diffuse2.png', 0.98, 0.98, vras=0.34))
    # pokoj: lampa vlevo za kamerou, slabé teplo zprava; venku studené měsíční světlo, které prosvítí okraje prstů
    svetlo('AREA', (-9, -5.4, 3.4), (0, 0, 0.1), 1650, (1.0, 0.83, 0.66), 1.9)
    svetlo('AREA', (8, -8, -4), (0, 0, 0), 130, (0.55, 0.68, 1.0), 5)
    svetlo('AREA', (5.5, 4.2, 4.5), (0, 0, 0.6), 430, (0.55, 0.70, 1.0), 3.6)
    svetlo('AREA', (-5.5, 4.6, 1.5), (0, 0, 0.4), 260, (0.48, 0.66, 1.0), 2.2)
    H = int(W * 1.62)
    kamera((0, -13.5, 0.2), (0.02, 0, -0.42), 128)
    rendruj(out, W, H, vz, expozice=0.0, look='AgX - Medium High Contrast')
    # poloha dlaně v obraze (střed dlaně a šířka přes klouby) pro příběh
    from bpy_extras.object_utils import world_to_camera_view as w2c
    from mathutils import Vector

    L = lambda q: w2c(sc, sc.camera, Vector(q))
    M = natoc('R', (-1, 0, 0), (0.0, -0.035, 1))
    a, b, c = L((0, 0, 0)), L(M @ np.array([0.42, 0.25, 0])), L(M @ np.array([-0.42, 0.25, 0]))
    print('STRED', round(a.x, 4), round(1 - a.y, 4), 'SIRKA', round(abs(b.x - c.x), 4), 'POMER', H / W)


def hlina(jm):
    m = bpy.data.materials.new(jm)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = next(x for x in n if x.type == 'BSDF_PRINCIPLED')
    co = n.new('ShaderNodeTexCoord')
    s = n.new('ShaderNodeTexNoise')
    s.inputs['Scale'].default_value = 9
    s.inputs['Detail'].default_value = 9
    l.new(co.outputs['Object'], s.inputs['Vector'])
    r = n.new('ShaderNodeValToRGB')
    r.color_ramp.elements[0].color = (0.090, 0.056, 0.038, 1)
    r.color_ramp.elements[1].color = (0.230, 0.145, 0.096, 1)
    l.new(s.outputs['Fac'], r.inputs['Fac'])
    l.new(r.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.46
    j = n.new('ShaderNodeTexNoise')
    j.inputs['Scale'].default_value = 34
    j.inputs['Detail'].default_value = 5
    l.new(co.outputs['Object'], j.inputs['Vector'])
    bu = n.new('ShaderNodeBump')
    bu.inputs['Strength'].default_value = 0.35
    bu.inputs['Distance'].default_value = 0.02
    l.new(j.outputs['Fac'], bu.inputs['Height'])
    l.new(bu.outputs['Normal'], b.inputs['Normal'])
    return m


TVURCE = [('macrodetails/caucasian-female-old', 0.35), ('macrodetails/universal-female-young-averagemuscle-averageweight', 1), ('macrodetails/caucasian-female-young', 0.65)]


def soska(out, W=900, vz=32, snimek=0, snimku=8):
    """ruce tvarují z hroudy Věstonickou venuši; světlo ohně je za nimi (okraje prstů prosvítají)"""
    from venuse import sit as vsit

    cisto()
    u = snimek / (snimku - 1)
    hot = [0.0, 0.30, 0.52, 0.70, 0.84, 0.94, 1.0, 1.0][snimek] if snimku == 8 else u
    V, F = vsit(0.0075, hot)
    o = sit('venuse', V, F, None, 0)
    o.data.materials.append(hlina('hlina'))
    k = math.sin(snimek * 2.1)  # palce při práci: každý snímek trochu jinde
    q = math.cos(snimek * 1.7)
    A = dict(x=(0.25, -0.45, 0.85), y=(0.18, 0.80, 0.42), p=(-0.62 - 0.015 * q, 0.05, -0.42 + 0.03 * k), f=[(2, 28 + 3 * k, 42, 25), (0, 36 + 2 * q, 46, 28), (-2, 42, 48, 30), (-5, 46, 50, 30)], t=(30 + 3 * q, 8 + 6 * k, 18 + 5 * q, 20), z=(-22, 6))
    B = dict(x=(-0.25, -0.45, 0.85), y=(-0.16, 0.82, 0.40), p=(0.655 + 0.012 * k, 0.0, 0.02 + 0.05 * q), f=[(3, 30 - 3 * k, 40, 25), (0, 38, 46, 28), (-2, 46, 50, 30), (-5, 50, 52, 30)], t=(34 - 3 * k, 10 + 6 * q, 16 + 6 * k, 16), z=(20, -10))
    for st, h in (('L', A), ('R', B)):
        r = Ruka(st, TVURCE)
        v, f = r.sit(r.poza(natoc(st, h['x'], h['y']), h['p'], h['f'], h['t'], h['z']))
        o = sit('ruka' + st, v, f, r.UV, 3)
        o.data.materials.append(kuze('kuze' + st, 'middleage_lightskinned_male_diffuse.png', 0.72, 1.0, sss=0.45, hr=0.5, vras=0.7, teplo=(1.0, 0.80, 0.66)))
    # oheň za rukama: velká teplá plocha a dvě boční; zepředu jen slabý odraz od stěny jeskyně
    svetlo('AREA', (0.4, 5.2, 1.2), (0, 0, 0), 1500, (1.0, 0.52, 0.18), 5.5)
    svetlo('AREA', (-4.6, 2.4, 2.2), (0, 0, 0), 620, (1.0, 0.50, 0.16), 1.4)
    svetlo('AREA', (4.6, 2.6, 1.6), (0, 0, 0), 520, (1.0, 0.56, 0.22), 1.4)
    svetlo('AREA', (-2.4, -5.0, 3.2), (0, 0, 0), 210, (1.0, 0.64, 0.38), 2.2)
    H = int(W * 0.86)
    kamera((0, -6.2, 2.0), (0.0, 0, -0.14), float(os.environ.get("SOSKA_OHN", 100)))
    rendruj(out, W, H, vz, expozice=-0.1, look='AgX - Medium High Contrast')


SC = dict(dlan=dlan, soska=soska)
if __name__ == '__main__':
    SC[sys.argv[1]](os.path.abspath(sys.argv[2]), *[int(x) for x in sys.argv[3:]])

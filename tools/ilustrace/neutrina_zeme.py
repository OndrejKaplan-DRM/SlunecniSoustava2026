"""Řez Zemí k příběhu P02 Slunce o půlnoci (3.2): vrstvy ve skutečných poloměrech (PREM), vlastní model v Cycles.
python3 tools/ilustrace/neutrina_zeme.py rez <výstup.png> [šířka] [vzorků]
Detektory a důl: neutrina.py."""
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from zivot import B, bpy, mista, rampa, uzly  # noqa: E402
from blender_ruce import cisto, kamera, rendruj, sit, svetlo  # noqa: E402
from neutrina import KOREN  # noqa: E402


# ---------------------------------------------------------------- Země v řezu
def rez(out, W=1500, vz=64):
    """polovina Země za rovinou poledníku 15° v. d. – 165° z. d. (o půlnoci v ní leží pozorovatel, střed Země i Slunce);
    osa x obrazu = rovina řezu, pozorovatel (50,5° s. š.) je nahoře. Vrstvy ve skutečných poloměrech (PREM 1981)."""
    cisto()
    R1, R2 = 1221.5 / 6371, 3480 / 6371
    fi = math.radians(50.52)
    # povrch: polokoule s mapou, za rovinou řezu (y > 0 = od kamery)
    n1, n2 = 200, 200
    V, F, U = [], [], []
    for i in range(n1 + 1):
        t = math.pi * i / n1  # od pozorovatele (nahoře) k protinožci
        for k in range(n2 + 1):
            f = math.pi * k / n2  # 0 = pravý okraj, π = levý okraj řezu, dozadu
            V.append((math.sin(t) * math.cos(f), math.sin(t) * math.sin(f), math.cos(t)))
    V = np.array(V)

    def zemepis(p):
        """bod modelu → šířka, délka: z = pozorovatel, x = v rovině poledníku (k severu záporné), y = kolmo na rovinu (na východ)"""
        nah = np.array([math.cos(fi), 0, math.sin(fi)])  # pozorovatel v soustavě (poledník 15°, východ, pól)
        jih = np.array([math.sin(fi), 0, -math.cos(fi)])  # vodorovně k jihu
        q = p[:, 2:3] * nah + p[:, 0:1] * jih + p[:, 1:2] * np.array([0, 1.0, 0])
        return np.degrees(np.arcsin(np.clip(q[:, 2], -1, 1))), np.degrees(np.arctan2(q[:, 1], q[:, 0])) + 15.22

    sir, dél = zemepis(V)
    u, w = (dél + 180) / 360, (sir + 90) / 180
    for i in range(n1):
        for k in range(n2):
            q = (i * (n2 + 1) + k, (i + 1) * (n2 + 1) + k, (i + 1) * (n2 + 1) + k + 1, i * (n2 + 1) + k + 1)
            uu = [u[j] for j in q]
            m = max(uu)
            uu = [x + 1 if m - x > 0.5 else x for x in uu]
            F.append(q)
            U.append([(x, w[j]) for x, j in zip(uu, q)])
    m, b, N, l = uzly('povrch')
    t = N('ShaderNodeTexImage')
    t.image = bpy.data.images.load(zeme_png())
    l.new(t.outputs['Color'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.7
    sit('povrch', V, F, U, 0).data.materials.append(m)
    kotouc('plast', R2, 1.0, 0.0, plast_material())
    # vnější jádro je zapuštěné, vnitřní vystupuje jako koule
    H = 0.05
    S = 256
    a = np.linspace(0, 2 * math.pi, S, endpoint=False)
    V = [(R2 * math.cos(q), y, R2 * math.sin(q)) for y in (0.0, H) for q in a]
    sit('hrana', np.array(V), [(k, (k + 1) % S, S + (k + 1) % S, S + k) for k in range(S)], None, 0).data.materials.append(zhave('hrana', (1.0, 0.36, 0.06), 0.9))
    kotouc('jadro', 0.0, R2, H, jadro_material(R2))
    bpy.ops.mesh.primitive_uv_sphere_add(segments=128, ring_count=64, radius=R1, location=(0, H, 0))
    bpy.ops.object.shade_smooth()
    bpy.context.object.data.materials.append(vnitrni_material())
    # dvě rozlehlé oblasti u dna pláště: pod Afrikou a pod Tichým oceánem
    for jm, (a0, a1, v) in OBLASTI.items():
        hrbol(jm, R2, a0, a1, v)
    svetlo('SUN', (-6, -7, 5), (0, 0, 0), 1.2, (1.0, 0.97, 0.92), 0.02)
    svetlo('SUN', (-7, 1.5, 6), (0, 0, 0), 5.5, (1.0, 0.98, 0.95), 0.02)
    svetlo('AREA', (5, -6, -2), (0, 0, 0), 120, (0.45, 0.62, 1.0), 4)
    kamera((-4.6, -6.5, 2.5), (0.0, 0.10, 0.0), 122)
    B.sc.render.film_transparent = True
    rendruj(out, W, W, vz, (0.10, 0.13, 0.20), 0.35, True, -0.15, neutralni=True)
    b_ = {f'k{i}': (math.sin(q), 0, math.cos(q)) for i, q in enumerate(np.linspace(0, 2 * math.pi, 12, endpoint=False))}
    ul = math.radians(180 - 2 * (90 - 62.9))
    # cesta neutrina: tětiva od vstupu v Tichém oceánu k pozorovateli; cN = podíl cesty v setinách (záporné = ještě před Zemí)
    vs = np.array([math.sin(ul), 0, math.cos(ul)])
    b_.update({f'c{round(q * 100)}': vs + (np.array([0, 0, 1.0]) - vs) * q for q in (-1.4, -0.7, -0.3, 0, 0.165, 0.3307, 0.5, 0.6693, 0.835, 1, 1.12)})
    mista(out, stred=(0, 0, 0), ty=(0, 0, 1), vstup=(math.sin(ul), 0, math.cos(ul)), osax=(1, 0, 0), j1=(R2, 0, 0), afrika=stred_oblasti('afrika', R2), pacifik=stred_oblasti('pacifik', R2), **b_)


def uhel(sirka, strana):
    """poloha na obvodu řezu (rad od pozorovatele po směru x > 0 = k jihu) pro šířku na poledníku 15° v. d. (0) nebo 165° z. d. (1)"""
    return math.radians(50.52 - sirka) if strana == 0 else math.radians(50.52 + 180 + sirka)


# střed asi 15° j. š. pod Afrikou a 10° j. š. pod Tichým oceánem, výška až 1 000 km (Garnero a McNamara 2008)
OBLASTI = dict(afrika=(uhel(12, 0), uhel(-42, 0), 1000 / 6371), pacifik=(uhel(-34, 1), uhel(18, 1), 700 / 6371))


def stred_oblasti(jm, r):
    a0, a1, v = OBLASTI[jm]
    a = (a0 + a1) / 2
    q = r + v * 0.45
    return (q * math.sin(a), -0.02, q * math.cos(a))


def hrbol(jm, r, a0, a1, v):
    """rozlehlá hromada na hranici jádra a pláště: v rovině řezu, mírně vystouplá"""
    rr = np.random.default_rng(len(jm) * 7)
    A, K = 90, 12
    f = [rr.uniform(0, 6.28) for _ in range(5)]
    V, F = [], []
    for i in range(A + 1):
        u = i / A
        a = a0 + (a1 - a0) * u
        ob = math.sin(math.pi * u) ** 0.42 * (0.72 + 0.14 * math.sin(5 * u * 3.1 + f[0]) + 0.10 * math.sin(11 * u * 3.1 + f[1]) + 0.05 * math.sin(23 * u * 3.1 + f[2]))
        for k in range(K + 1):
            w = k / K
            q = r + v * ob * w
            V.append((q * math.sin(a), -0.055 * math.sin(math.pi * min(1, w * 0.92 + 0.08)) ** 0.6 * math.sin(math.pi * u) ** 0.3, q * math.cos(a)))
    F = [(i * (K + 1) + k, i * (K + 1) + k + 1, (i + 1) * (K + 1) + k + 1, (i + 1) * (K + 1) + k) for i in range(A) for k in range(K)]
    m, b, N, l = uzly('oblast')
    c, no = N('ShaderNodeTexCoord'), N('ShaderNodeTexNoise', Scale=16.0, Detail=8.0, Roughness=0.65)
    l.new(c.outputs['Object'], no.inputs['Vector'])
    rp = rampa(N, [(0.32, (0.045, 0.010, 0.012)), (0.52, (0.12, 0.022, 0.016)), (0.72, (0.30, 0.055, 0.02))])
    l.new(no.outputs[0], rp.inputs[0])
    l.new(rp.outputs[0], b.inputs['Base Color'])
    l.new(rp.outputs[0], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 0.5
    b.inputs['Roughness'].default_value = 0.75
    bu = N('ShaderNodeBump', Strength=0.7, Distance=0.03)
    l.new(no.outputs[0], bu.inputs['Height'])
    l.new(bu.outputs[0], b.inputs['Normal'])
    sit(jm, np.array(V), F, None, 0).data.materials.append(m)


def zeme_png():
    from PIL import Image

    f = '/tmp/r/zeme4k.png'
    if not os.path.exists(f):
        Image.open(os.path.join(KOREN, 'dist/maps/hi/earth.webp')).convert('RGB').resize((4096, 2048)).save(f)
    return f


def kotouc(jm, r0, r1, y, m, S=360, K=60):
    V, F = [], []
    for i in range(K + 1):
        q = r0 + (r1 - r0) * i / K
        for k in range(S):
            a = k / S * 2 * math.pi
            V.append((q * math.sin(a), y, q * math.cos(a)))
    F = [(i * S + k, i * S + (k + 1) % S, (i + 1) * S + (k + 1) % S, (i + 1) * S + k) for i in range(K) for k in range(S)]
    sit(jm, np.array(V), F, None, 0, False).data.materials.append(m)


def zhave(jm, barva, sila):
    m, b, N, l = uzly(jm)
    b.inputs['Base Color'].default_value = (*barva, 1)
    b.inputs['Emission Color'].default_value = (*barva, 1)
    b.inputs['Emission Strength'].default_value = sila
    return m


def polomer(N, l):
    c = N('ShaderNodeTexCoord')
    d = N('ShaderNodeVectorMath')
    d.operation = 'LENGTH'
    l.new(c.outputs['Object'], d.inputs[0])
    return c, d


def plast_material():
    """kamenný plášť: k jádru žhavější, stoupající a klesající proudy (zkreslený šum), rozhraní 660 km, tenká kůra"""
    m, b, N, l = uzly('plast')
    c, d = polomer(N, l)
    n1 = N('ShaderNodeTexNoise', Scale=5.5, Detail=7.0, Roughness=0.62, Distortion=1.9)
    n2 = N('ShaderNodeTexNoise', Scale=34.0, Detail=8.0, Roughness=0.7)
    for q in (n1, n2):
        l.new(c.outputs['Object'], q.inputs['Vector'])
    k = N('ShaderNodeMath')
    k.operation = 'MULTIPLY_ADD'
    k.inputs[1].default_value = 0.16
    l.new(n1.outputs[0], k.inputs[0])
    l.new(d.outputs['Value'], k.inputs[2])
    k2 = N('ShaderNodeMath')
    k2.operation = 'MULTIPLY_ADD'
    k2.inputs[1].default_value = 0.05
    l.new(n2.outputs[0], k2.inputs[0])
    l.new(k.outputs[0], k2.inputs[2])
    # vstup = poloměr + 0,105 (průměr šumu); poloha v rampě = vstup / 1,25
    rp = rampa(
        N,
        [
            ((q + 0.105) / 1.25, c_)
            for q, c_ in (
                (0.540, (1.0, 0.33, 0.045)),
                (0.60, (0.86, 0.20, 0.026)),
                (0.70, (0.58, 0.105, 0.018)),
                (0.82, (0.34, 0.058, 0.016)),
                (0.885, (0.24, 0.044, 0.016)),
                (0.915, (0.155, 0.034, 0.018)),
                (1.0, (0.105, 0.030, 0.020)),
            )
        ],
    )
    kk = N('ShaderNodeMath')
    kk.operation = 'DIVIDE'
    kk.inputs[1].default_value = 1.25
    l.new(k2.outputs[0], kk.inputs[0])
    l.new(kk.outputs[0], rp.inputs[0])
    # kůra a oceán na samém okraji
    kr = rampa(N, [(0.0, (0, 0, 0)), (0.9925, (0, 0, 0)), (0.9945, (1, 1, 1)), (1.0, (1, 1, 1))])
    l.new(d.outputs['Value'], kr.inputs[0])
    mx = N('ShaderNodeMixRGB')
    mx.inputs['Color2'].default_value = (0.32, 0.25, 0.20, 1)
    l.new(kr.outputs[0], mx.inputs['Fac'])
    l.new(rp.outputs[0], mx.inputs['Color1'])
    l.new(mx.outputs[0], b.inputs['Base Color'])
    l.new(rp.outputs[0], b.inputs['Emission Color'])
    es = rampa(N, [(0.0, (1, 1, 1)), (0.546, (0.85, 0.85, 0.85)), (0.75, (0.38, 0.38, 0.38)), (0.985, (0.12, 0.12, 0.12)), (1.0, (0, 0, 0))])
    l.new(d.outputs['Value'], es.inputs[0])
    l.new(es.outputs[0], b.inputs['Emission Strength'])
    b.inputs['Roughness'].default_value = 0.72
    bu = N('ShaderNodeBump', Strength=0.55, Distance=0.02)
    l.new(k2.outputs[0], bu.inputs['Height'])
    l.new(bu.outputs[0], b.inputs['Normal'])
    return m


def jadro_material(r):
    """vnější jádro: tekuté železo, žhavé víry"""
    m, b, N, l = uzly('jadro')
    c, d = polomer(N, l)
    n = N('ShaderNodeTexNoise', Scale=7.0, Detail=9.0, Roughness=0.58, Distortion=3.2)
    l.new(c.outputs['Object'], n.inputs['Vector'])
    k = N('ShaderNodeMath')
    k.operation = 'MULTIPLY_ADD'
    k.inputs[1].default_value = -0.9
    k.inputs[2].default_value = 1.05
    l.new(d.outputs['Value'], k.inputs[0])
    q = N('ShaderNodeMath')
    q.operation = 'MULTIPLY_ADD'
    q.inputs[1].default_value = 0.75
    l.new(n.outputs[0], q.inputs[0])
    l.new(k.outputs[0], q.inputs[2])
    rp = rampa(N, [(0.50, (0.62, 0.085, 0.006)), (0.74, (0.90, 0.25, 0.010)), (0.90, (0.98, 0.44, 0.030)), (1.0, (1.0, 0.64, 0.12))])
    o = N('ShaderNodeMath')
    o.operation = 'DIVIDE'
    o.inputs[1].default_value = 1.35
    l.new(q.outputs[0], o.inputs[0])
    l.new(o.outputs[0], rp.inputs[0])
    l.new(rp.outputs[0], b.inputs['Base Color'])
    l.new(rp.outputs[0], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 0.72
    b.inputs['Roughness'].default_value = 0.35
    return m


def vnitrni_material():
    m, b, N, l = uzly('vnitrni')
    c = N('ShaderNodeTexCoord')
    n = N('ShaderNodeTexNoise', Scale=9.0, Detail=6.0)
    l.new(c.outputs['Object'], n.inputs['Vector'])
    rp = rampa(N, [(0.3, (1.0, 0.52, 0.12)), (0.65, (1.0, 0.80, 0.40))])
    l.new(n.outputs[0], rp.inputs[0])
    l.new(rp.outputs[0], b.inputs['Base Color'])
    l.new(rp.outputs[0], b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value = 1.15
    b.inputs['Roughness'].default_value = 0.3
    b.inputs['Metallic'].default_value = 0.4
    return m


SCENY = dict(rez=rez)
if __name__ == '__main__':
    a = sys.argv
    SCENY[a[1]](a[2], *(int(q) for q in a[3:]))

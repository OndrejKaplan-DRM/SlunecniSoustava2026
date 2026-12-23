"""Obrazy k příběhu P02 Slunce o půlnoci (3.2), 2. část: korková nástěnka s podezřelými a hora nad detektorem.
python3 tools/ilustrace/nastenka.py <scéna> <výstup.png> [šířka] [vzorků]
nastenka (prázdné fotky a lístky, obsah do nich kreslí aplikace; rohy ploch v JSON), hora (řez horou Ikenojama podle výškových
dat AWS Terrain Tiles / SRTM, /tmp/dem/ikeno.npy: 15,4 m na bod; nádrž Super-Kamiokande ve skutečné velikosti kilometr pod vrcholem)."""
import math
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from predmety import kov, kvadr, valec  # noqa: E402
from zivot import B, LOOK, bpy, mista, rampa, uzly  # noqa: E402
from blender_ruce import cisto, kamera, rendruj, sit, svetlo  # noqa: E402
from mikro import koule_sit, lesk  # noqa: E402


def korek():
    m, b, N, l = uzly('korek')
    c = N('ShaderNodeTexCoord')
    v1, v2, n = N('ShaderNodeTexVoronoi', Scale=46.0), N('ShaderNodeTexVoronoi', Scale=120.0), N('ShaderNodeTexNoise', Scale=26.0, Detail=9.0, Roughness=0.7)
    for q in (v1, v2, n):
        l.new(c.outputs['Object'], q.inputs['Vector'])
    sp = N('ShaderNodeSeparateColor')
    l.new(v1.outputs['Color'], sp.inputs[0])
    r1 = rampa(N, [(0.0, (0.115, 0.050, 0.018)), (0.16, (0.25, 0.125, 0.048)), (0.55, (0.36, 0.195, 0.082)), (0.9, (0.47, 0.285, 0.135)), (1.0, (0.60, 0.40, 0.21))])
    l.new(sp.outputs[0], r1.inputs[0])
    r2 = rampa(N, [(0.30, (0.45, 0.42, 0.40)), (0.62, (1, 1, 1))])
    l.new(n.outputs[0], r2.inputs[0])
    mx = N('ShaderNodeMixRGB')
    mx.blend_type = 'MULTIPLY'
    mx.inputs['Fac'].default_value = 0.75
    l.new(r1.outputs[0], mx.inputs['Color1'])
    l.new(r2.outputs[0], mx.inputs['Color2'])
    l.new(mx.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.9
    bu = N('ShaderNodeBump', Strength=0.55, Distance=0.006)
    l.new(v2.outputs['Distance'], bu.inputs['Height'])
    l.new(bu.outputs[0], b.inputs['Normal'])
    return m


def list_papiru(x, y, w, h, uhel, m, z=0.012, zved=0.02, n=14):
    """papír přišpendlený nahoře: dole odstává; vrací rohy (levý horní, pravý horní, pravý dolní, levý dolní)"""
    ca, sa = math.cos(uhel), math.sin(uhel)
    V = []
    for i in range(n + 1):
        for k in range(n + 1):
            u, v = (k / n - 0.5) * w, (0.5 - i / n) * h
            q = i / n
            V.append((x + u * ca - v * sa, y + u * sa + v * ca, z + zved * q * q + 0.35 * zved * (abs(k / n - 0.5) * 2) ** 3 * q))
    F = [(i * (n + 1) + k, (i + 1) * (n + 1) + k, (i + 1) * (n + 1) + k + 1, i * (n + 1) + k + 1) for i in range(n) for k in range(n)]
    o = sit('papir', np.array(V), F, None, 0)
    o.data.materials.append(m)
    s = o.modifiers.new('t', 'SOLIDIFY')
    s.thickness = 0.0025
    return [V[0], V[n], V[(n + 1) * (n + 1) - 1], V[(n + 1) * n]]


def polaroid(jm, x, y, v, uhel, mista_, z=0.014):
    bily, cerny = lesk('ram', (0.80, 0.77, 0.70), 0.55), lesk('plocha', (0.008, 0.008, 0.010), 0.25)
    w, h = v, v * 1.20
    list_papiru(x, y, w, h, uhel, bily, z, 0.022)
    ca, sa = math.cos(uhel), math.sin(uhel)
    p = v * 0.88
    dy = h * 0.5 - v * 0.06 - p / 2
    R = list_papiru(x - dy * sa, y + dy * ca, p, p, uhel, cerny, z + 0.0032, 0.0135)
    for k, q in enumerate(R):
        mista_[f'{jm}{k}'] = q
    mista_[f'{jm}t'] = (x + (h * 0.5 - v * 0.105) * sa, y - (h * 0.5 - v * 0.105) * ca, z + 0.02)
    spendlik(x - (h * 0.5 - 0.022) * sa, y + (h * 0.5 - 0.022) * ca, mista_, jm + 's')


def spendlik(x, y, mista_, jm, barva=(0.62, 0.020, 0.016)):
    m = lesk('hl' + jm, barva, 0.22)
    koule_sit('hlava', [(x, y, 0.072)], [0.024], m, 4)
    valec(0.0045, 0.06, (x, y, 0.004), kov('jehla', (0.7, 0.7, 0.72), 0.2), seg=10)
    mista_[jm] = (x, y, 0.072)


def nastenka(out, W=1700, vz=56):
    cisto()
    M = {}
    V = [(-3, -2, 0), (3, -2, 0), (3, 2, 0), (-3, 2, 0)]
    sit('deska', np.array(V), [(0, 1, 2, 3)], None, 0, False).data.materials.append(korek())
    zluty, bily, seda = lesk('zluty', (0.72, 0.60, 0.34), 0.85), lesk('bily', (0.74, 0.72, 0.66), 0.85), lesk('novin', (0.52, 0.49, 0.43), 0.9)
    # podklad: výstřižky a mapa pod fotkami, jen kousky u krajů
    for x, y, w, h, a, m in ((-1.62, 0.62, 0.62, 0.46, 0.10, seda), (1.66, -0.56, 0.60, 0.52, -0.12, seda), (-1.60, -0.66, 0.50, 0.36, -0.07, bily), (1.58, 0.70, 0.52, 0.36, 0.09, zluty)):
        list_papiru(x, y, w, h, a, m, 0.006, 0.012)
        spendlik(x + 0.02, y + h * 0.42, {}, f'x{x}{y}', (0.05, 0.16, 0.42))
    pruhy = lesk('radky', (0.12, 0.115, 0.11), 0.9)
    rr = np.random.default_rng(4)
    for x, y, w, h, a in ((-1.62, 0.62, 0.62, 0.46, 0.10), (1.66, -0.56, 0.60, 0.52, -0.12)):
        for sl in (-0.25, 0.25):
            for k in range(15):
                u, v = sl * w, h * (0.30 - k * 0.046)
                d = w * 0.40 * (1 if k % 5 != 4 else rr.uniform(0.3, 0.8))
                u0 = u - w * 0.20
                ca, sa = math.cos(a), math.sin(a)
                P = [(u0, v), (u0 + d, v), (u0 + d, v - h * 0.018), (u0, v - h * 0.018)]
                sit('r', np.array([(x + p * ca - q * sa, y + p * sa + q * ca, 0.0205 + 0.012 * (0.5 - q / h) ** 2) for p, q in P]), [(0, 3, 2, 1)], None, 0, False).data.materials.append(pruhy)
    polaroid('a', -0.92, 0.10, 0.80, 0.055, M)
    polaroid('b', 0.92, 0.08, 0.80, -0.050, M)
    polaroid('c', 0.0, 0.36, 0.52, 0.02, M, 0.02)
    # lístky se jmény a otázka
    for jm, x, y, w, h, a, m in (('la', -0.90, -0.515, 0.74, 0.19, -0.03, zluty), ('lb', 0.95, -0.525, 0.74, 0.19, 0.035, zluty), ('lc', 0.02, -0.20, 0.52, 0.27, -0.025, bily)):
        for k, q in enumerate(list_papiru(x, y, w, h, a, m, 0.014, 0.014)):
            M[f'{jm}{k}'] = q
        spendlik(x - (h * 0.5 - 0.02) * math.sin(a) * -1, y + (h * 0.5 - 0.022) * math.cos(a), {}, jm, (0.05, 0.16, 0.42))
    # lupa vpravo dole
    mosaz = kov('mosaz', (0.62, 0.42, 0.16), 0.25)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.17, minor_radius=0.014, major_segments=96, minor_segments=16, location=(1.36, -0.86, 0.06))
    bpy.context.object.data.materials.append(mosaz)
    svetlo('SPOT', (-1.5, 1.7, 3.0), (0.0, -0.05, 0), 330, (1.0, 0.80, 0.55), 0.16)
    bpy.context.scene.objects[-1].data.spot_size = math.radians(72)
    bpy.context.scene.objects[-1].data.spot_blend = 0.85
    svetlo('AREA', (2.5, -1.0, 3.2), (0, 0, 0), 14, (0.45, 0.60, 1.0), 2.5)
    k = kamera((0, 0, 6.0), (0, 0, 0), 64)
    k.rotation_euler = (0, 0, 0)
    rendruj(out, W, round(W * 0.62), vz, (0.01, 0.012, 0.02), 0.4, False, 0.7, LOOK)
    mista(out, **M)


def les(Z, X, Y, n=260000):
    """zasněžené jehličnany v chomáčích na svazích; na hřebenech, sesuvech a pasekách nejsou"""
    import cv2

    r = np.random.default_rng(8)
    sum_ = lambda s: (lambda a: (a - a.mean()) / a.std())(cv2.GaussianBlur(r.random((900, 1200)).astype(np.float32), (0, 0), s))
    pole = 0.62 * sum_(34) + 0.55 * sum_(11) + 0.45 * sum_(4)
    y = np.where(r.random(n) < 0.72, r.random(n) * 2.6, 2.6 + r.random(n) * 3.9)
    x = r.uniform(X[0], X[-1], n)
    ix = (x - X[0]) / (X[-1] - X[0]) * (len(X) - 1)
    iy = np.interp(y, Y, np.arange(len(Y)))
    odecti = lambda A: cv2.remap(A.astype(np.float32), ix.astype(np.float32).reshape(-1, 1000), iy.astype(np.float32).reshape(-1, 1000), cv2.INTER_LINEAR).ravel()
    z, gx = odecti(Z), odecti(np.gradient(Z, X, axis=1))
    q = pole[np.clip((y / 6.6 * 899).astype(int), 0, 899), np.clip(((x - X[0]) / (X[-1] - X[0]) * 1199).astype(int), 0, 1199)]
    ano = (q > -0.55 + 0.9 * np.clip(z - 1.15, 0, 1) + 0.6 * np.clip(np.abs(gx) - 0.75, 0, 1)) & (y > 0.012)
    P = np.stack([x, y, z], -1)[ano]
    v = 0.020 * r.uniform(0.6, 1.35, len(P))
    # dva kužely nad sebou, 7 stran
    V, F = [(0, 0, 1.0)], []
    for (r0, z0, z1) in ((0.20, 0.42, 1.0), (0.30, 0.04, 0.70)):
        i0 = len(V)
        V.append((0, 0, z1))
        V += [(r0 * math.cos(k / 7 * 2 * math.pi), r0 * math.sin(k / 7 * 2 * math.pi), z0) for k in range(7)]
        F += [(i0, i0 + 1 + k, i0 + 1 + (k + 1) % 7) for k in range(7)]
    o = sit('smrk', np.array(V), F, None, 0, False)
    m, b, N, l = uzly('smrk')
    ge, sx, no = N('ShaderNodeNewGeometry'), N('ShaderNodeSeparateXYZ'), N('ShaderNodeTexNoise', Scale=60.0, Detail=2.0)
    l.new(ge.outputs['Normal'], sx.inputs[0])
    so = N('ShaderNodeMath')
    l.new(sx.outputs['Z'], so.inputs[0])
    l.new(no.outputs[0], so.inputs[1])
    ra = rampa(N, [(0.62, (0.016, 0.030, 0.026)), (0.88, (0.055, 0.080, 0.082)), (1.0, (0.42, 0.48, 0.55))])
    l.new(so.outputs[0], ra.inputs[0])
    l.new(ra.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.9
    o.data.materials.append(m)
    # instance na ploškách: velikost plošky = velikost stromu, natočení náhodné (260 tisíc objektů by Blender neunesl)
    n, f = len(P), r.uniform(0, 2 * math.pi, len(P))
    print('stromů', n)
    ca, sa = np.cos(f) * v / 2, np.sin(f) * v / 2
    Q = np.stack([P + np.stack([a, b_, np.zeros(n)], -1) for a, b_ in ((ca - sa, sa + ca), (-ca - sa, -sa + ca), (-ca + sa, -sa - ca), (ca + sa, sa - ca))], 1).reshape(-1, 3)
    nos = sit('nosic', Q, np.arange(4 * n).reshape(-1, 4), None, 0, False)
    nos.instance_type = 'FACES'
    nos.use_instance_faces_scale = True
    nos.show_instancer_for_render = False
    o.parent = nos


def hora(out, W=1700, vz=48):
    """jednotka = 1 km; řez od západu k východu přes detektor (36,426° s. š., 137,310° v. d.), hledíme k severu"""
    cisto()
    A = np.load('/tmp/dem/ikeno.npy')
    px, py, dm = 402.47, 480.02, 0.0154
    import cv2

    A = cv2.GaussianBlur(A, (0, 0), 1.0)
    n1, n2, S = 1000, 640, 4.4
    X = np.linspace(-S, S, n1)
    Y = np.linspace(0, 1, n2) ** 1.35 * 6.6
    mx, my = np.meshgrid(px + X / dm, py - Y / dm)
    Z = cv2.remap(A, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE) / 1000
    print('nad detektorem', Z[0, n1 // 2], 'max řezu', Z[0].max(), 'min', Z[0].min())
    gx, gy = np.meshgrid(X, Y)
    V = np.stack([gx, gy, Z], -1).reshape(-1, 3)
    i, k = np.meshgrid(np.arange(n2 - 1), np.arange(n1 - 1), indexing='ij')
    a = (i * n1 + k).ravel()
    F = np.stack([a, a + 1, a + n1 + 1, a + n1], -1)
    me = bpy.data.meshes.new('teren')
    me.from_pydata(V.tolist(), [], F.tolist())
    me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    o = bpy.data.objects.new('teren', me)
    B.sc.collection.objects.link(o)
    m, b, N, l = uzly('snih')
    c, ge = N('ShaderNodeTexCoord'), N('ShaderNodeNewGeometry')
    sn = N('ShaderNodeSeparateXYZ')
    l.new(ge.outputs['Normal'], sn.inputs[0])
    n0 = N('ShaderNodeTexNoise', Scale=9.0, Detail=10.0, Roughness=0.72)
    l.new(c.outputs['Object'], n0.inputs['Vector'])
    # sníh: jemně modravý, na strmém prosvítá skála
    sm = rampa(N, [(0.58, (0.13, 0.12, 0.115)), (0.72, (0.62, 0.68, 0.76)), (0.86, (0.80, 0.85, 0.92))])
    l.new(sn.outputs['Z'], sm.inputs[0])
    l.new(sm.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.8
    bu = N('ShaderNodeBump', Strength=0.35, Distance=0.02)
    l.new(n0.outputs[0], bu.inputs['Height'])
    l.new(bu.outputs[0], b.inputs['Normal'])
    me.materials.append(m)
    les(Z, X, Y)
    # řez skálou
    dno = -1.0
    V, F = [], []
    K = 90
    for q, x in enumerate(X):
        for w in range(K + 1):
            V.append((x, 0, dno + (Z[0, q] - dno) * w / K))
    F = [(q * (K + 1) + w, (q + 1) * (K + 1) + w, (q + 1) * (K + 1) + w + 1, q * (K + 1) + w + 1) for q in range(n1 - 1) for w in range(K)]
    m, b, N, l = uzly('skala')
    c = N('ShaderNodeTexCoord')
    # zvrásněná rula: pásy, které se stáčejí a vyklínují; do hloubky tmavne
    n1_, n2_ = N('ShaderNodeTexNoise', Scale=0.55, Detail=4.0, Roughness=0.55), N('ShaderNodeTexNoise', Scale=16.0, Detail=10.0, Roughness=0.72)
    l.new(c.outputs['Object'], n1_.inputs['Vector'])
    l.new(c.outputs['Object'], n2_.inputs['Vector'])
    vl = N('ShaderNodeTexWave', Scale=0.62, Distortion=19.0, Detail=11.0)
    vl.inputs['Detail Scale'].default_value = 0.42
    vl.inputs['Detail Roughness'].default_value = 0.66
    vl.bands_direction = 'Z'
    mp = N('ShaderNodeMapping')
    mp.inputs['Rotation'].default_value = (0, 0.42, 0)
    l.new(c.outputs['Object'], mp.inputs['Vector'])
    l.new(mp.outputs[0], vl.inputs['Vector'])
    pas = rampa(N, [(0.0, (0.050, 0.046, 0.047)), (0.30, (0.085, 0.075, 0.071)), (0.48, (0.135, 0.114, 0.100)), (0.62, (0.092, 0.081, 0.078)), (0.82, (0.180, 0.153, 0.130)), (1.0, (0.110, 0.097, 0.092))])
    l.new(vl.outputs['Color'], pas.inputs[0])
    sk = rampa(N, [(0.32, (0.45, 0.45, 0.48)), (0.68, (1.15, 1.08, 1.0))])
    l.new(n1_.outputs[0], sk.inputs[0])
    m1 = N('ShaderNodeMixRGB')
    m1.blend_type = 'MULTIPLY'
    m1.inputs['Fac'].default_value = 1.0
    l.new(pas.outputs[0], m1.inputs['Color1'])
    l.new(sk.outputs[0], m1.inputs['Color2'])
    sz = N('ShaderNodeSeparateXYZ')
    l.new(c.outputs['Object'], sz.inputs[0])
    hl = N('ShaderNodeMapRange')
    hl.inputs['From Min'].default_value, hl.inputs['From Max'].default_value = -0.95, 0.35
    l.new(sz.outputs['Z'], hl.inputs['Value'])
    m2 = N('ShaderNodeMixRGB')
    m2.inputs['Color1'].default_value = (0.0012, 0.0010, 0.0014, 1)
    l.new(hl.outputs[0], m2.inputs['Fac'])
    l.new(m1.outputs[0], m2.inputs['Color2'])
    l.new(m2.outputs[0], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = 0.8
    bu = N('ShaderNodeBump', Strength=0.8, Distance=0.05)
    l.new(n2_.outputs[0], bu.inputs['Height'])
    l.new(bu.outputs[0], b.inputs['Normal'])
    sit('rez', np.array(V), F, None, 0, False).data.materials.append(m)
    # nádrž ve skutečné velikosti: 39 m napříč, 41 m vysoká, strop asi 1 000 m pod vrcholem
    z0 = 0.33
    zl = lesk('zlato', (1.0, 0.62, 0.16), 0.3, em=9.0)
    valec(0.0195, 0.041, (0, -0.004, z0), zl, seg=48)
    st = lesk('stola', (0.9, 0.62, 0.30), 0.6, em=0.9)
    zap = int(np.argmin(np.abs(Z[0, n1 // 2 :] - 0.37))) + n1 // 2 if (Z[0, n1 // 2 :] < 0.38).any() else None
    vych = n1 // 2 - int(np.argmin(np.abs(Z[0, : n1 // 2][::-1] - 0.37))) if (Z[0, : n1 // 2] < 0.38).any() else None
    print('ústí štoly', zap and X[zap], vych and X[vych])
    konec = [X[q] for q in (zap, vych) if q]
    if konec:
        x1 = min(konec, key=abs)
        kvadr((x1 / 2, -0.002, z0 + 0.043), (abs(x1), 0.004, 0.004), st, 0)
    svetlo('SUN', (-5, -3.2, 3.0), (0, 0, 0), 4.2, (1.0, 0.86, 0.68), 0.01)
    svetlo('SUN', (4, -6, 3.0), (0, 0, 0.5), 0.55, (0.55, 0.70, 1.0), 0.2)
    kamera((0.5, -9.2, 2.35), (0.0, 0, 0.56), 58)
    rendruj(out, W, round(W * 9 / 16), vz, (0.30, 0.44, 0.72), 0.55, True, 0.2, LOOK)
    mista(out, nadrz=(0, 0, z0 + 0.02), vrchol=(0, 0, Z[0, n1 // 2]), hora=(X[int(Z[0].argmax())], 0, Z[0].max()), vlevo=(-3, 0, 0), vpravo=(3, 0, 0))


SCENY = dict(nastenka=nastenka, hora=hora)
if __name__ == '__main__':
    a = sys.argv
    SCENY[a[1]](a[2], *(int(q) for q in a[3:]))

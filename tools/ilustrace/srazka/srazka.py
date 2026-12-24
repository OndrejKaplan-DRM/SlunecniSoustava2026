# Srážka mladé Země s Theií: ze snímků simulace (sph.c) přes vykreslení (obraz.c) na pás snímků pro P15 a P02.
#   python3 -I srazka.py textury <složka>                              kotouče těles z dist/obr do .raw
#   python3 -I srazka.py plan <složka simulace> <plan.txt> <draha.json> [snímků šířka výška]
#   ./obraz <složka simulace> zeme.raw theia.raw plan.txt <složka výstupu>
#   python3 -I srazka.py sloz <složka výstupu> <pas.webp> <sloupců> [kvalita]
# Kamera: před dotykem stojí, potom se vzdaluje, aby bylo vidět rameno trosek. Dráha obou těles před dotykem jde do draha.json,
# podle ní letí v příběhu ostré obrázky těles; první snímek pásu na ně navazuje.
import cv2, json, os, sys, numpy as np

DT = np.dtype([(k, '<f4') for k in ('x', 'y', 'z', 'vx', 'vy', 'vz', 'm', 'u', 'x0', 'y0', 'z0')] + [('t', '<i4')])
KROK, NK, REPO = 0.05, 0.56, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')


def nacti(d, k):
    b = open('%s/s%04d.bin' % (d, k), 'rb').read()
    n = int(np.frombuffer(b, '<i4', 1)[0])
    return np.frombuffer(b, DT, n, 4)


def hl(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def pohled(p, w):
    """střed skupiny částic v rovině obrazu"""
    y = p['y'] * np.cos(NK) - p['z'] * np.sin(NK)
    return np.array([np.average(p['x'], weights=w), np.average(y, weights=w)])


def textury(out):
    # v obrázku p15_lava má kotouč poloměr 0,45 a v p15_theia 0,46 šířky; okraj se bere o kousek uvnitř
    for n, r in (('lava', None), ('theia', None)):
        i = cv2.imread(REPO + '/dist/obr/p15_%s.webp' % n, -1)
        a = i[:, :, 3] > 200
        xs, ys = np.where(a.any(0))[0], np.where(a.any(1))[0]
        x0, x1, y0, y1 = xs[0], xs[-1] + 1, ys[0], ys[-1] + 1
        print(n, i.shape, 'kotouč', x0, x1, y0, y1, 'poloměr', (x1 - x0) / 2 / i.shape[1])
        k = cv2.resize(i[y0:y1, x0:x1], (900, 900), interpolation=cv2.INTER_AREA)
        k = cv2.cvtColor(k, cv2.COLOR_BGRA2RGBA)
        with open('%s/%s.raw' % (out, 'zeme' if n == 'lava' else 'theia'), 'wb') as f:
            f.write(np.array([900, 900], '<i4').tobytes() + k.tobytes())


def plan(sim, ven, draha, n=45, W=768, H=432):
    p0 = nacti(sim, 0)
    jz, jt = p0['t'] < 2, p0['t'] >= 2
    rp = lambda q: float(np.percentile(np.sqrt(q['x0'] ** 2 + q['y0'] ** 2 + q['z0'] ** 2), 98.5)) + 0.12
    RZ, RT = rp(p0[jz]), rp(p0[jt])
    pos = sorted(int(f[1:5]) for f in os.listdir(sim) if f.startswith('s') and f.endswith('.bin'))
    cas = np.array(pos) * KROK
    Z, T = [], []
    for k in pos:
        p = nacti(sim, k)
        j = p['t'] == 1  # jádro Země drží pohromadě a určuje její střed
        Z.append(pohled(p[j], p['m'][j]))
        T.append(pohled(p[jt], p['m'][jt]))
    Z, T = np.array(Z), np.array(T)
    d = np.hypot(*(Z - T).T)
    prv = int(np.argmax(d < (RZ + RT) * 0.97))  # první snímek, kde se kotouče v obraze překrývají
    dot = float(np.interp((RZ + RT) * 0.97, [d[prv], d[prv - 1]], [cas[prv], cas[prv - 1]]))
    # hladká dráha středu Země
    for _ in range(3):
        Z[1:-1] = (Z[:-2] + 2 * Z[1:-1] + Z[2:]) / 4
    r0, r1 = 0.15, 0.06  # poloměr Země v šířkách obrazu na začátku a na konci
    e0, e1 = np.array([0.42, 0.62]), np.array([0.66, 0.38])  # kde je v obraze Země
    od, do = dot - 0.02, min(5.2, cas[-2])
    # čas: kolem dotyku hustě, potom zrychlení
    s = np.linspace(0, 1, n)
    t = od + (do - od) * (0.42 * s + 0.58 * s ** 2.3)
    rad = []
    for i, tt in enumerate(t):
        u = hl(((tt - dot - 0.02) / 2.5) ** 0.68) if tt > dot + 0.02 else 0.0
        r = np.exp(np.log(r0) * (1 - u) + np.log(r1) * u)
        e = e0 * (1 - u) + e1 * u
        mer = r * W / RZ
        z = np.array([np.interp(tt, cas, Z[:, 0]), np.interp(tt, cas, Z[:, 1])])
        c = z + np.array([(0.5 - e[0]) * W, (e[1] - 0.5) * H]) / mer
        rad.append('%d %.4f %.4f %.4f %.5f %d %d' % (i, tt, c[0], c[1], mer, W, H))
    open(ven, 'w').write('\n'.join(rad) + '\n')
    # dráha před dotykem v podílech šířky pásu, od středu Země
    k = cas <= od + 0.12
    m0 = r0 / RZ
    json.dump({'zeme': [float(e0[0]), float(e0[1]), r0], 'rt': RT * m0, 'cas': [round(float(c), 3) for c in cas[k]], 'dotyk': round(dot, 3),
               'x': [round(float(v), 4) for v in (T - Z)[k][:, 0] * m0], 'y': [round(float(-v), 4) for v in (T - Z)[k][:, 1] * m0],
               'casy': [round(float(v), 3) for v in t], 'konec': [float(e1[0]), float(e1[1]), r1]}, open(draha, 'w'))
    print('dotyk %.2f h, poloměry %.2f %.2f, snímky %.2f–%.2f h' % (dot, RZ, RT, t[0], t[-1]))


def snimek(f):
    b = open(f, 'rb').read()
    w, h = np.frombuffer(b, '<i4', 2)
    return np.frombuffer(b, '<f4', w * h * 4, 8).reshape(h, w, 4).copy()


def vyvolej(i):
    """záře kolem svítících míst, tónování, průhlednost"""
    c, a = i[:, :, :3], i[:, :, 3]
    h, w = a.shape
    sv = np.maximum(0, c - 0.75)
    mal = cv2.resize(sv, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    z = 0
    for s, k in ((1.2, 0.14), (3.5, 0.1), (10, 0.07), (24, 0.035)):
        z = z + k * cv2.GaussianBlur(mal, (0, 0), s)
    z = cv2.resize(z, (w, h), interpolation=cv2.INTER_CUBIC)
    c = c + np.maximum(0, z)
    c = c * 0.78
    c = (c * (2.51 * c + 0.03)) / (c * (2.43 * c + 0.59) + 0.14)  # filmové tónování (Narkowicz 2015)
    c = np.clip(c, 0, 1)
    s = np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)
    al = np.clip(np.maximum(a, s.max(2) * 1.05), 0, 1)
    # okraj snímku do ztracena, aby v obraze nebyl vidět obdélník
    x, y = np.arange(w) / w, np.arange(h) / h
    kr = lambda v: hl(np.minimum(v, 1 - v) / 0.07)
    ok = (hl(x / 0.17) * kr(x))[None, :] * kr(y)[:, None]  # vlevo dlouze: tam vylétá sprška z obrazu ven
    rgb = np.where(al[..., None] > 1e-3, s / np.maximum(al, 1e-3)[..., None], 0)
    return np.dstack([np.clip(rgb, 0, 1)[:, :, ::-1], al * ok])


def sloz(d, ven, sl, q=82):
    F = sorted(f for f in os.listdir(d) if f.endswith('.raw'))
    S = [(vyvolej(snimek(d + '/' + f)) * 255 + 0.5).astype(np.uint8) for f in F]
    h, w = S[0].shape[:2]
    while len(S) % sl:
        S.append(np.zeros_like(S[0]))
    at = np.vstack([np.hstack(S[i:i + sl]) for i in range(0, len(S), sl)])
    cv2.imwrite(ven, at, [cv2.IMWRITE_WEBP_QUALITY, int(q)] if ven.endswith('webp') else [])
    print(ven, at.shape, len(F), 'snímků', os.path.getsize(ven), 'B')


if __name__ == '__main__':
    k, A = sys.argv[1], sys.argv[2:]
    if k == 'textury':
        textury(A[0])
    elif k == 'plan':
        plan(A[0], A[1], A[2], *[int(x) for x in A[3:]])
    else:
        sloz(A[0], A[1], int(A[2]), *[int(x) for x in A[3:]])

"""Ověření stínů z reliéfu (src/render/relief.js) proti přesnému obzoru z původních výšek.

Použití: python3 -I tools/maps/over_stiny.py <id> <zdroj výšek> [mapa.webp]   (zdroje viz relief.py; paměť asi 1 GB)
Vezme 40 000 náhodných míst a směrů. „Přesně“ = krok po jednom bodu mapy přímo ve výškách. „Aplikace“ = totéž, co dělá shader: 14 kroků,
součet sklonů z uložené mapy a jejích zmenšených úrovní. Po změně kroků v relief.js změnit i tady (KROKU, NASOBEK, PRVNI, UROVEN)."""
import contextlib, io, os, sys
import numpy as np
from PIL import Image

D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, D)
import relief as T

KROKU, NASOBEK, PRVNI, UROVEN = 14, 1.32, 0.7, -0.5
i, f = sys.argv[1:3]
W, H = 5760, 2880
with contextlib.redirect_stdout(io.StringIO()):
    h = T.nacti(i, f, W)
    if i in ('ceres', 'vesta'):
        h = T.bez_elipsoidu(h)
R, K = T.TELESA[i]
h = h / np.float32(R)
im = np.asarray(Image.open(sys.argv[3] if len(sys.argv) > 3 else os.path.join(D, '../../dist/maps/hi', i + '_relief.webp')).convert('L'), np.float32)


def urovne(a):
    L = [(a - 128) / K]
    while L[-1].shape[0] > 45:
        b = L[-1]
        L.append(b.reshape(b.shape[0] // 2, 2, b.shape[1] // 2, 2).mean((1, 3)))
    return L


SE, SN = urovne(im[:H]), urovne(im[H:])


def cti(a, x, y):
    n, m = a.shape
    u, v = x * m - 0.5, y * n - 0.5
    x0, y0 = np.floor(u).astype(int), np.floor(v).astype(int)
    p, q = u - x0, v - y0
    g = lambda r, s: a[np.clip(r, 0, n - 1), s % m]
    return (g(y0, x0) * (1 - p) + g(y0, x0 + 1) * p) * (1 - q) + (g(y0 + 1, x0) * (1 - p) + g(y0 + 1, x0 + 1) * p) * q


misto = lambda q: (np.arctan2(q[1], q[0]) / (2 * np.pi) + 0.5, 0.5 - np.arcsin(np.clip(q[2], -1, 1)) / np.pi)
vyska = lambda q: cti(h, *misto(q))


def sklon(q, l):
    x, y = misto(q)
    l = min(max(l, 0), len(SE) - 1.001)
    a, t = int(l), l - int(l)
    e = [cti(L, x - 0.5 / W, y) for L in SE[a : a + 2]]
    n = [cti(L, x, y + 0.5 / H) for L in SN[a : a + 2]]
    return e[0] * (1 - t) + e[1] * t, n[0] * (1 - t) + n[1] * t


def smery(q):
    e = np.stack([-q[1], q[0], 0 * q[0]])
    e /= np.linalg.norm(e, axis=0) + 1e-12
    return e, np.cross(q.T, e.T).T


r = np.random.default_rng(3)
M = 40000
la, lo, az = np.arcsin(r.uniform(-0.9, 0.9, M)), r.uniform(-np.pi, np.pi, M), r.uniform(0, 2 * np.pi, M)
o = np.stack([np.cos(la) * np.cos(lo), np.cos(la) * np.sin(lo), np.sin(la)])
e, n = smery(o)
d = e * np.sin(az) + n * np.cos(az)
px = 2 * np.pi / W
a, v, ap, da = 0.0, np.zeros(M), -np.ones(M), px * PRVNI
s = sklon(o, 0)
g0 = s[0] * np.sin(az) + s[1] * np.cos(az)
for k in range(KROKU):
    a1 = a + da
    q, dq = o * np.cos(a1) + d * np.sin(a1), d * np.cos(a1) - o * np.sin(a1)
    eq, nq = smery(q)
    s = sklon(q, np.log2(da / px) + UROVEN)
    g1 = s[0] * (dq * eq).sum(0) + s[1] * (dq * nq).sum(0)
    v += 0.5 * (g0 + g1) * da
    ap = np.maximum(ap, v / a1 - 0.5 * a1)
    g0, a, da = g1, a1, da * NASOBEK
h0, ex = vyska(o), -np.ones(M)
for k in range(1, int(a / px) + 1):
    ex = np.maximum(ex, (vyska(o * np.cos(k * px) + d * np.sin(k * px)) - h0) / (k * px) - 0.5 * k * px)
print('%s: dosah %.0f km, chyba výšky obzoru ve stupních: polovina míst do %.2f, 90 %% do %.2f' % (i, a * R / 1000, *np.degrees(np.percentile(np.abs(ap - ex), (50, 90)))))
for t in (1, 3, 6, 10):
    A, B = ap > np.tan(np.radians(t)), ex > np.tan(np.radians(t))
    print('  Slunce %2d° nad obzorem: ve stínu přesně %4.1f %%, v aplikaci %4.1f %%, shoda %.1f %% míst' % (t, B.mean() * 100, A.mean() * 100, (A == B).mean() * 100))

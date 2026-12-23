"""Řez kůží jako snímek z fluorescenčního mikroskopu (P15): buňky pokožky po vrstvách, od sloupcových u bazální membrány po ploché
odumřelé nahoře. Hranice buněk = nejbližší střed v míře dané vrstvy (Voronoi), jádra fialová, blány zelené, membrána růžová.
Rozměry vrstev podle učebnicových hodnot, tloušťka rohové vrstvy zmenšená (na prstu bývá mnohem silnější). Ilustrace.
python3 tools/ilustrace/kuze.py <výstup.png> [šířka]   vedle uloží JSON s polohami buněk spodní vrstvy (podíly obrazu)"""
import json
import sys

import cairocffi as cairo
import cv2
import numpy as np

W = int(sys.argv[2]) if len(sys.argv) > 2 else 2048
H = W * 9 // 16
UM = W / 215.0  # bodů na mikrometr
r = np.random.default_rng(1855)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
x1 = np.arange(W, dtype=np.float32)
yp = (0.135 * H + 0.010 * H * np.sin(x1 / W * 9 + 1) + 0.005 * H * np.sin(x1 / W * 23)).astype(np.float32)  # povrch
yb1 = (0.665 * H + 0.075 * H * np.sin(x1 / W * 2 * np.pi * 2.15 + 0.55) + 0.018 * H * np.sin(x1 / W * 2 * np.pi * 5.3 + 2)).astype(np.float32)  # membrána
yb = np.interp

# vrstvy odspodu: (výška, šířka buňky v µm, druh)
V = [(12.5, 7.6, 'baz')] + [(10.5 - 0.35 * i, 11.5 + 0.7 * i, 'trn') for i in range(4)] + [(8.2, 15.5, 'trn'), (6.6, 18.5, 'zrn'), (5.0, 22, 'zrn'), (3.6, 26, 'zrn')] + [(1.75, 34 + 4 * r.random(), 'roh') for _ in range(9)]
h = np.array([v[0] for v in V])
kraj = np.r_[0, np.cumsum(h)] / h.sum()  # podíl tloušťky pokožky
bunky = []
best = np.full((H, W), 9e9, np.float32)
druhy = best.copy()
kdo = np.full((H, W), -1, np.int32)
for n, (hv, wv, d) in enumerate(V):
    xs = [-30 * UM]
    while xs[-1] < W + 30 * UM:
        xs.append(xs[-1] + wv * UM * r.uniform(0.80, 1.22))
    xs = np.array(xs, np.float32)
    e = (kraj[n] + kraj[n + 1]) / 2
    yy = np.interp(xs, x1, yb1) * (1 - e) + np.interp(xs, x1, yp) * e + r.normal(0, 0.10 if d != 'roh' else 0.18, len(xs)) * hv * UM
    i0 = len(bunky)
    for x, y in zip(xs, yy):
        bunky.append((float(x), float(y), wv * UM, hv * UM, d))
    a, b = max(0, int(yy.min() - 2.2 * hv * UM - 8)), min(H, int(yy.max() + 2.2 * hv * UM + 8))
    P = X[a:b]
    j = np.searchsorted(xs, P)
    for dj in (-2, -1, 0, 1):
        q = np.clip(j + dj, 0, len(xs) - 1)
        D = ((P - xs[q]) / (wv * UM)) ** 2 + ((Y[a:b] - yy[q]) / (hv * UM)) ** 2
        B, S, K = best[a:b], druhy[a:b], kdo[a:b]
        m = D < B
        m2 = ~m & (D < S) & (q + i0 != K)
        S[m] = B[m]
        S[m2] = D[m2]
        K[m] = (q + i0)[m]
        B[m] = D[m]
bun = np.array([(b[0], b[1], b[2], b[3], dict(baz=0, trn=1, zrn=2, roh=3)[b[4]]) for b in bunky], np.float32)
YB, YP = np.broadcast_to(yb1, (H, W)), np.broadcast_to(yp, (H, W))
uvn = ((Y < YB) & (Y > YP)).astype(np.float32)
hr = np.sqrt(druhy) - np.sqrt(best)  # 0 na hranici dvou buněk
typ = bun[kdo, 4]
sir = np.where(typ == 3, 0.115, np.where(typ == 2, 0.085, 0.062))
blana = np.exp(-((hr / sir) ** 1.5))
sum_ = lambda f, sd: cv2.resize(np.random.default_rng(sd).random((max(2, H * f // W), f)).astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC)
sm = 0.5 * sum_(90, 1) + 0.3 * sum_(260, 2) + 0.2 * sum_(700, 3)
vys = np.clip((YB - Y) / (YB - YP), 0, 1)
jas = np.random.default_rng(9).uniform(0.72, 1.18, len(bun)).astype(np.float32)[kdo]

O = np.zeros((H, W, 3), np.float32)  # R G B


def pridej(m, c, k=1.0):
    for i in range(3):
        O[..., i] += m * (c[i] * k)


pridej(blana * uvn * (0.65 + 0.5 * sm) * np.where(typ == 3, 0.42, 0.80) * jas, (0.16, 0.95, 0.62))
pridej(uvn * (0.055 + 0.11 * sm) * jas * np.where(typ == 3, 0.7, 1.0), (0.10, 0.75, 0.62))
pridej(uvn * (typ == 3) * (0.20 + 0.8 * sm) * jas * 0.20, (1.0, 0.74, 0.36))
pridej(blana * uvn * (typ == 3) * jas * (0.4 + sm), (1.0, 0.72, 0.34), 0.62)
# jádra: uprostřed skutečné plochy buňky, velikost podle jejích momentů, nikdy nepřečnívají blánu
kdo = np.maximum(kdo, 0)
sel = kdo.ravel()
wg = uvn.ravel()
n_ = len(bun)
A0 = np.bincount(sel, wg, n_) + 1e-6
cx, cy = np.bincount(sel, wg * X.ravel(), n_) / A0, np.bincount(sel, wg * Y.ravel(), n_) / A0
xx = np.bincount(sel, wg * X.ravel() ** 2, n_) / A0 - cx**2
yy_ = np.bincount(sel, wg * Y.ravel() ** 2, n_) / A0 - cy**2
xy = np.bincount(sel, wg * X.ravel() * Y.ravel(), n_) / A0 - cx * cy
th = 0.5 * np.arctan2(2 * xy, xx - yy_) + r.normal(0, 0.14, n_)
l1 = np.sqrt(np.maximum(1, (xx + yy_) / 2 + np.sqrt(((xx - yy_) / 2) ** 2 + xy**2)))
l2 = np.sqrt(np.maximum(1, (xx + yy_) / 2 - np.sqrt(((xx - yy_) / 2) ** 2 + xy**2)))
kv = r.uniform(0.92, 1.10, n_)
ra, rb = 1.06 * l1 * kv, 1.10 * l2 * kv
vyj = np.array([(np.interp(a, x1, yb1) - b) / (np.interp(a, x1, yb1) - np.interp(a, x1, yp)) for a, b in zip(cx, cy)])
sila = r.uniform(0.66, 1.0, n_) * np.where(bun[:, 4] < 2, 1, np.clip(1 - (vyj - 0.62) / 0.24, 0, 1)) * (bun[:, 4] < 3) * (A0 > 40 * UM)
dx, dy = X - cx[kdo].astype(np.float32), Y - cy[kdo].astype(np.float32)
co, si = np.cos(th)[kdo].astype(np.float32), np.sin(th)[kdo].astype(np.float32)
q = np.sqrt(((dx * co + dy * si) / ra[kdo]) ** 2 + ((-dx * si + dy * co) / rb[kdo]) ** 2)
J = (np.clip((1.0 - q) * rb[kdo] / (0.55 * UM), 0, 1) * np.clip(hr / 0.16, 0, 1) * sila[kdo] * uvn).astype(np.float32)
J = cv2.GaussianBlur(J, (0, 0), 0.09 * UM)
baz = [(cx[i] / W, cy[i] / H, 4 * l2[i] / W, 4 * l1[i] / H, float(th[i])) for i in range(n_) if bun[i, 4] == 0 and 0.01 < cx[i] / W < 0.99]
zr = 0.55 + 0.75 * sum_(520, 4) * 0.7 + 0.35 * sum_(1100, 5)
lem = np.clip(1 - np.abs(q - 0.93) / 0.10, 0, 1) * (J > 0.3)
O *= (1 - 0.86 * J)[..., None]
pridej(J * zr, (0.42, 0.30, 1.0), 0.95)
pridej(lem * sila[kdo], (0.55, 0.42, 1.0), 0.25)
# jadérka
for i in np.nonzero(sila > 0.3)[0]:
    for _ in range(r.integers(1, 3)):
        a, b = cx[i] + r.normal(0, 0.30) * l1[i], cy[i] + r.normal(0, 0.30) * l2[i]
        if 4 < a < W - 4 and 4 < b < H - 4 and J[int(b), int(a)] > 0.4:
            z = np.exp(-((X[int(b) - 18 : int(b) + 18, int(a) - 18 : int(a) + 18] - a) ** 2 + (Y[int(b) - 18 : int(b) + 18, int(a) - 18 : int(a) + 18] - b) ** 2) / (0.45 * UM) ** 2)
            if z.shape == (36, 36):
                for k, c in enumerate((0.55, 0.30, 0.55)):
                    O[int(b) - 18 : int(b) + 18, int(a) - 18 : int(a) + 18, k] += z * c * 0.55
# zrníčka v zrnité vrstvě
Z = np.zeros((H, W), np.float32)
ix = np.nonzero(bun[:, 4] == 2)[0]
for i in ix:
    x, y, w, v, _ = bun[i]
    for _ in range(9):
        a, b = x + r.normal(0, 0.20) * w, y + r.normal(0, 0.17) * v
        if 0 <= a < W and 0 <= b < H:
            cv2.circle(Z, (int(a), int(b)), max(1, int(r.uniform(0.25, 0.55) * UM * 0.5)), 1.0, -1, cv2.LINE_AA)
pridej(cv2.GaussianBlur(Z, (0, 0), 0.8), (1.0, 0.45, 0.75), 0.75)
# bazální membrána
bm = np.exp(-(((Y - YB) / (0.55 * UM)) ** 2))
pridej(bm * (0.75 + 0.5 * sm), (1.0, 0.22, 0.58), 1.15)
pridej(np.exp(-np.abs(Y - YB) / (5 * UM)) * (Y > YB), (1.0, 0.22, 0.58), 0.13)
# škára: vlákna kolagenu, vlásečnice, pár jader
s = cairo.ImageSurface(cairo.FORMAT_A8, W, H)
g = cairo.Context(s)
g.set_line_cap(cairo.LINE_CAP_ROUND)
for _ in range(520):
    x, y = r.uniform(-60, W + 60), r.uniform(0.62, 1.06) * H
    a, d = r.normal(0, 0.55), r.uniform(18, 60) * UM
    f, k = r.uniform(0, 6), r.uniform(0.6, 2.2)
    g.set_line_width(r.uniform(0.25, 1.1) * UM)
    for i in range(25):
        t = i / 24 - 0.5
        q = np.sin(t * 9 * k + f) * 1.7 * UM
        (g.line_to if i else g.move_to)(x + np.cos(a) * d * t - np.sin(a) * q, y + np.sin(a) * d * t + np.cos(a) * q)
    g.set_source_rgba(0, 0, 0, r.uniform(0.10, 0.42))
    g.stroke()
s.flush()
K = np.frombuffer(s.get_data(), np.uint8).reshape(H, s.get_stride())[:, :W].astype(np.float32) / 255
pod = np.clip((Y - YB) / (3 * UM), 0, 1)
pridej(cv2.GaussianBlur(K, (0, 0), 0.7) * pod, (0.24, 0.42, 0.80), 0.55)
s = cairo.ImageSurface(cairo.FORMAT_A8, W, H)
g = cairo.Context(s)
vrch = [i for i in range(40, W - 40) if yb1[i] == yb1[max(0, i - 200) : i + 200].min()]
krv = np.zeros((H, W), np.float32)
for cx_ in vrch:
    yk = yb1[cx_] + 7.5 * UM
    B_ = [(cx_ - 8 * UM, H + 40), (cx_ - 12 * UM, yk + 24 * UM), (cx_ - 7.5 * UM, yk), (cx_, yk), (cx_ + 7.5 * UM, yk), (cx_ + 11 * UM, yk + 24 * UM), (cx_ + 7 * UM, H + 40)]
    cesta = []
    for a in (0, 3):
        for t in np.linspace(0, 1, 60):
            c_ = ((1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t**3)
            cesta.append(sum(np.array(B_[a + k]) * c_[k] for k in range(4)))
    cesta = np.array(cesta)
    for sirka, al in ((8.0 * UM, 1.0),):
        g.set_line_width(sirka)
        for k, b in enumerate(cesta):
            (g.line_to if k else g.move_to)(*b)
        g.set_source_rgba(0, 0, 0, al)
        g.stroke()
    d_ = np.r_[0, np.cumsum(np.linalg.norm(np.diff(cesta, axis=0), axis=1))]
    z = 2 * UM
    while z < d_[-1]:
        p_ = np.array([np.interp(z, d_, cesta[:, k]) for k in (0, 1)]) + r.normal(0, 0.45, 2) * UM
        t_ = np.array([np.interp(z + 4, d_, cesta[:, k]) - np.interp(z - 4, d_, cesta[:, k]) for k in (0, 1)])
        uh = np.degrees(np.arctan2(t_[1], t_[0])) + 90 + r.normal(0, 16)
        os_ = (int(3.1 * UM), int(r.uniform(1.2, 2.2) * UM))
        c_ = (int(p_[0]), int(p_[1]))
        v = float(r.uniform(0.6, 1.0))
        cv2.ellipse(krv, c_, os_, uh, 0, 360, v, -1, cv2.LINE_AA)
        cv2.ellipse(krv, c_, (int(os_[0] * 0.5), int(os_[1] * 0.45)), uh, 0, 360, v * 0.55, -1, cv2.LINE_AA)
        z += r.uniform(3.0, 5.2) * UM
s.flush()
C = np.frombuffer(s.get_data(), np.uint8).reshape(H, s.get_stride())[:, :W].astype(np.float32) / 255
C = cv2.GaussianBlur(C, (0, 0), 0.35 * UM)
nk = max(3, int(0.9 * UM) | 1)
ok = np.clip(1.3 * (C - cv2.erode(C, np.ones((nk, nk)))), 0, 1)
krv = cv2.GaussianBlur(krv, (0, 0), 0.22 * UM) * np.clip(C * 1.4 - 0.3, 0, 1)
O *= (1 - 0.80 * C * pod)[..., None]
pridej(C * pod, (0.20, 0.030, 0.035), 0.55)
pridej(ok * pod * (0.7 + 0.5 * sm), (0.30, 0.62, 0.95), 0.75)
pridej(krv * pod * (0.75 + 0.4 * sm), (1.0, 0.17, 0.12), 1.15)
# mikroskop: záře, šum, okraje
O = np.clip(O, 0, 4)
m = cv2.resize(O, (W // 4, H // 4), interpolation=cv2.INTER_AREA)
O += 0.32 * cv2.resize(cv2.GaussianBlur(m, (0, 0), 7), (W, H)) + 0.16 * cv2.resize(cv2.GaussianBlur(m, (0, 0), 28), (W, H))
O += 0.016 * np.random.default_rng(3).normal(size=O.shape).astype(np.float32) * (0.4 + np.sqrt(O))
O = 1 - np.exp(-np.clip(O, 0, 9) * 1.45)
O = O * (1 - 0.35 * np.clip(np.hypot((X - W / 2) / W, (Y - H / 2) / H) * 1.5 - 0.35, 0, 1)[..., None])
O += np.array([0.004, 0.012, 0.022])
A = (np.clip(O, 0, 1) ** (1 / 1.35) * 255).astype(np.uint8)
cv2.imwrite(sys.argv[1], A[..., ::-1])
p = lambda a: [round(float(q), 4) for q in a]
json.dump(
    dict(
        baz=[p(b) for b in baz],
        hrana=[p((x / W, np.interp(x, x1, yb1) / H)) for x in np.linspace(0, W - 1, 60)],
        povrch=[p((x / W, np.interp(x, x1, yp) / H)) for x in np.linspace(0, W - 1, 30)],
        roh=round(float(1 - kraj[len(V) - 9]), 4),
    ),
    open(sys.argv[1].rsplit('.', 1)[0] + '.json', 'w'),
)
print(A.shape, len(bunky), len(baz))

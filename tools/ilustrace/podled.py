"""Pod ledem sněhové koule (P15): spodek mořského ledu, kterým prosvítá denní světlo, trhlina s otevřenou vodou, dole tma a horké
prameny. Rovina ledu nad kamerou a dno pod ní, paprsek po paprsku. Ilustrace.
python3 tools/ilustrace/podled.py <výstup.png> [šířka]"""
import sys

import cv2
import numpy as np
from scipy.spatial import cKDTree

W = int(sys.argv[2]) if len(sys.argv) > 2 else 1600
H = W * 9 // 16
r = np.random.default_rng(635)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
f = 0.92
dx, dy = (X / W - 0.5) / f * 1.0, (0.60 - Y / H) * (H / W) / f
dz = np.ones_like(dx)


def sum_(P, Q, okt=6, f0=1.0, sd=0):
    s = np.random.default_rng(sd)
    o, a = 0, 1.0
    for k in range(okt):
        T = s.random((256, 256)).astype(np.float32)
        u, v = (P * f0 * 2**k * 4 + 1000 + k * 17), (Q * f0 * 2**k * 4 + 1000)
        o = o + a * cv2.remap(np.tile(T, (2, 2)), np.mod(u, 256).astype(np.float32), np.mod(v, 256).astype(np.float32), cv2.INTER_LINEAR)
        a *= 0.55
    return o / 2.1


O = np.zeros((H, W, 3), np.float32)
hl = np.array([0.010, 0.050, 0.105], np.float32)
O[:] = hl * (0.35 + 0.85 * np.exp(-np.abs(Y / H - 0.44) * 3.0))[..., None]
# strop: led 1 jednotka nad kamerou
m = dy > 0.004
d = np.where(m, 1.0 / np.maximum(dy, 0.004), 0)
P, Q = dx * d, dz * d
s1, s2 = sum_(P, Q, 6, 0.16, 1), sum_(P, Q, 5, 0.75, 2)
C = np.c_[r.uniform(-40, 40, 5200), r.uniform(0, 90, 5200)]
T = cKDTree(C)
pq = np.stack([P + 0.5 * (s2 - 0.5), Q + 0.5 * (s1 - 0.5)], -1)[m]
D, _ = T.query(pq, 2)
hr = np.zeros((H, W), np.float32)
hr[m] = np.exp(-((D[:, 1] - D[:, 0]) / 0.055) ** 1.2)
tl = np.clip(0.25 + 1.5 * (s1 - 0.32), 0.05, 1)  # tloušťka ledu
# trhlina: klikatá čára dozadu, uprostřed otevřená voda
osa = 0.9 + 0.16 * Q + 0.55 * np.sin(Q * 0.55) + 0.25 * np.sin(Q * 1.7 + 1) + 0.12 * np.sin(Q * 4.1)
trh = np.exp(-np.maximum(0, np.abs(P - osa) - 0.16 - 0.05 * np.sin(Q * 2.2)) / 0.10)
zar = np.exp(-np.abs(P - osa) / 1.5)
led = (0.62 * np.exp(-1.9 * tl) + 0.20 * s2 * np.exp(-1.2 * tl)) * (1 + 0.55 * hr) + 0.16 * zar
mlh = np.exp(-d * 0.085)
b1, b2 = np.array([0.03, 0.52, 0.90]), np.array([0.70, 0.96, 1.0])
L = led[..., None] * (b1 + (b2 - b1) * np.clip(led * 1.5, 0, 1)[..., None]) * 1.25 + trh[..., None] * np.array([0.92, 1.0, 0.98]) * 1.35
O = np.where(m[..., None], O * (1 - mlh[..., None]) + L * mlh[..., None], O)
# bublinky vzduchu zachycené pod ledem
bu = np.clip((sum_(P, Q, 3, 3.0, 5) - 0.72) * 6, 0, 1) * m
O += (bu * mlh * 0.30)[..., None] * np.array([0.8, 0.95, 1.0])
# dno: tmavé, horké prameny svítí
n = dy < -0.02
d2 = np.where(n, 1.35 / np.maximum(-dy, 0.02), 0)
P2, Q2 = dx * d2, dz * d2
g = sum_(P2, Q2, 6, 0.5, 7)
ml2 = np.exp(-d2 * 0.16)
O = np.where(n[..., None], O * (1 - ml2[..., None]) + (g * 0.075)[..., None] * np.array([0.35, 0.62, 0.72]) * ml2[..., None], O)
m2 = cv2.resize(np.clip(O, 0, 3), (W // 4, H // 4), interpolation=cv2.INTER_AREA)
O += 0.22 * cv2.resize(cv2.GaussianBlur(m2, (0, 0), 6), (W, H)) + 0.22 * cv2.resize(cv2.GaussianBlur(m2, (0, 0), 26), (W, H))
O += 0.006 * r.normal(size=(H, W, 1)).astype(np.float32)
A = (np.clip(1 - np.exp(-np.clip(O, 0, 9) * 1.25), 0, 1) ** (1 / 1.75) * 255).astype(np.uint8)
cv2.imwrite(sys.argv[1], A[..., ::-1])
print(A.shape)

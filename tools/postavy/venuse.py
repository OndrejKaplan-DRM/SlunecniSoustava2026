"""Věstonická venuše jako 3D tvar (3.2): vlastní model z funkcí vzdálenosti podle fotografií originálu (Moravské zemské muzeum,
výška 111 mm, šířka 43 mm, pálená hlína, asi 29 000 let). Hlava přechází v krk, šikmé štěrbiny očí, svěšená prsa, tukové
záhyby na bocích, rýha pásu, nohy bez chodidel oddělené rýhou, na zádech dvě dvojice šikmých rýh. Jednotka: decimetr."""
import numpy as np
from skimage import measure


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b + (a - b) * h - k * h * (1 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def elip(P, c, r):
    q = (P - np.array(c)) / np.array(r)
    l = np.linalg.norm(q, axis=-1)
    g = np.linalg.norm(q / np.array(r), axis=-1) + 1e-9
    return l * (l - 1) / g


def kaps(P, a, b, ra, rb=None):
    rb = ra if rb is None else rb
    a, b = np.array(a, float), np.array(b, float)
    d = b - a
    t = np.clip(((P - a) @ d) / (d @ d), 0, 1)
    return np.linalg.norm(P - a - t[..., None] * d, axis=-1) - (ra + (rb - ra) * t)


def tvar(P, hotovo=1.0):
    """vzdálenost; hotovo 0–1: 0 = hrouda hlíny, 1 = hotová soška (mezistavy pro proměnu)"""
    z = P.copy()
    z[..., 0] = np.abs(z[..., 0])  # souměrná podle svislé roviny
    m = lambda *v: np.array(v) / 1000 * 10  # mm → dm
    d = kaps(P, m(0, 0, 41), m(0, 0, 47.5), 0.088, 0.083)  # hlava a krk v jednom, nahoře zakulacená
    d = smin(d, kaps(P, m(0, 0.5, 30), m(0, 0, 42), 0.085, 0.078), 0.05)
    d = smin(d, elip(P, m(0, 1, 26.5), m(20.5, 9.2, 8.5)), 0.05)  # ramena
    d = smin(d, elip(P, m(0, 1.5, 12), m(16.5, 9.5, 18)), 0.06)  # hrudník
    d = smin(d, kaps(z, m(18.8, 1.5, 25), m(20.6, 0.5, 4), 0.048, 0.040), 0.035)  # náznak paží
    d = smin(d, elip(z, m(9.4, -8.6, 9.5), m(9.4, 8.6, 14.5)), 0.018)  # prsa (dopředu = −y)
    d = smin(d, elip(P, m(0, -1.5, -8), m(18.5, 12.5, 13)), 0.05)  # břicho
    d = smin(d, elip(z, m(14.0, 0.5, -4.5), m(8.3, 9.8, 6.2)), 0.02)  # záhyby na bocích
    d = smin(d, elip(z, m(13.6, 1.0, -13.5), m(8.6, 10.8, 7.6)), 0.018)
    d = smin(d, elip(z, m(8.6, 4.5, -14), m(9.5, 9.5, 11)), 0.04)  # hýždě
    d = smin(d, elip(z, m(8.6, 0.6, -28), m(9.4, 9.6, 18)), 0.03)  # stehna
    d = smin(d, kaps(z, m(6.4, 0.6, -38), m(4.6, 0.4, -53), 0.062, 0.036), 0.05)  # lýtka, chodidla chybí
    # rýhy
    o = kaps(z, m(1.9, -9.0, 45.6), m(6.7, -6.4, 42.6), 0.0085)  # oči
    d = smax(d, -o, 0.010)
    d = smax(d, -np.linalg.norm(P - m(0, -14.4, -6.5), axis=-1) + 0.019, 0.014)  # pupek
    ny = np.abs(P[..., 0]) - 0.0065  # rýha mezi nohama vpředu i vzadu
    ny = np.maximum(ny, P[..., 2] + 0.165)
    ny = np.maximum(ny, 0.045 - np.abs(P[..., 1]))
    d = smax(d, -ny, 0.018)
    pas = np.maximum(np.abs(P[..., 2] + 0.205 + 0.10 * np.abs(P[..., 0])) - 0.006, 0.05 - np.abs(P[..., 1]))  # rýha pásu
    pv = np.maximum(pas, -(d + 0.018))
    d = smax(d, -pv, 0.012)
    for a, b in ((22, 14), (17, 9)):
        d = smax(d, -kaps(z, m(3.5, 10.2, a), m(12, 9.6, b), 0.009), 0.010)
    if hotovo < 1:
        hr = elip(P, m(0, 0, -4), m(22, 15, 42)) + 0.018 * np.sin(P[..., 0] * 23 + 1) * np.sin(P[..., 2] * 17) + 0.012 * np.sin(P[..., 1] * 31 + P[..., 2] * 9)
        w = np.clip(hotovo, 0, 1)
        d = d * w + hr * (1 - w)
    return d


def sit(krok=0.0075, hotovo=1.0):
    r = np.array([[-0.30, 0.30], [-0.24, 0.24], [-0.66, 0.66]])
    os = [np.arange(a, b, krok) for a, b in r]
    G = np.stack(np.meshgrid(*os, indexing='ij'), -1)
    D = tvar(G, hotovo)
    V, F, _, _ = measure.marching_cubes(D, 0.0, spacing=(krok,) * 3)
    return V + r[:, 0], F[:, ::-1]

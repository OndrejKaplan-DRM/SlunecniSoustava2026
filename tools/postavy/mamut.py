"""Mamut stínohry (P01) podle naskenované kostry: Smithsonian, Mammuthus primigenius (CC0), pohled z boku v metrech.
Kly a klouby mají souřadnice z kostry (tools/predlohy, 3d-api.si.edu 341c96cd-f967-4540-8ed1-d3fc56d31f12), svaly, srst a chobot
jsou dokreslené. Chůze: klouby v kyčli, koleni a kotníku, sled zadní–přední noha téže strany jako u slona.
python3 tools/postavy/mamut.py <složka výstupu> [náhled.png] [kostra.npz pro kontrolu]"""
import json
import math
import sys

import cairocffi as cairo
import cv2
import numpy as np

K, W, H, XO, YO = 113.0, 709, 504, 338.0, 266.0  # bodů na metr, rozměr snímku, počátek kostry
N, KROK, OPORA = 24, 1.62, 0.66  # snímků, délka dvojkroku v metrech, podíl opory


def px(p):
    p = np.asarray(p, float)
    return np.stack([XO + p[..., 0] * K, YO - p[..., 1] * K], -1)


def krivka(P, n=9, uz=True):
    """hladká čára body (Catmull-Rom)"""
    P = np.array(P, float)
    m = len(P)
    o = []
    for i in range(m if uz else m - 1):
        a, b, c, d = (P[(i + j) % m] if uz else P[min(m - 1, max(0, i + j))] for j in (-1, 0, 1, 2))
        for t in np.linspace(0, 1, n, endpoint=False):
            o.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
    if not uz:
        o.append(P[-1])
    return np.array(o)


def cesta(g, P, zavri=True):
    for i, (x, y) in enumerate(px(P)):
        (g.line_to if i else g.move_to)(x, y)
    if zavri:
        g.close_path()


def pas(P, s, n=8):
    """tvar kolem osy: body osy a šířky v metrech → obrys"""
    C = krivka(P, n, False)
    w = np.interp(np.linspace(0, 1, len(C)), np.linspace(0, 1, len(s)), s) / 2
    t = np.gradient(C, axis=0)
    t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9
    q = np.stack([-t[:, 1], t[:, 0]], 1) * w[:, None]
    return np.concatenate([C + q, (C - q)[::-1]])


def srst(g, P, hust, d0, d1, smer, sem, roz=0.35, sir=0.020, ven=0.35):
    """chomáče srsti podél lomené čáry P; smer = kam visí, ven = o kolik se odklání od těla"""
    r = np.random.default_rng(sem)
    P = np.asarray(P, float)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
    n = int(s[-1] * hust)
    u = np.sort(r.uniform(0, s[-1], n))
    B = np.stack([np.interp(u, s, P[:, i]) for i in (0, 1)], 1)
    t = np.stack([np.interp(u, s, np.gradient(P[:, i])) for i in (0, 1)], 1)
    t /= np.linalg.norm(t, axis=1)[:, None] + 1e-9
    nor = np.stack([-t[:, 1], t[:, 0]], 1)
    for b, q in zip(B, nor):
        d = np.array(smer, float) + q * ven + r.normal(0, roz, 2) * 0.5
        d /= np.linalg.norm(d)
        l = r.uniform(d0, d1)
        k = np.array([-d[1], d[0]]) * sir * r.uniform(0.6, 1.5)
        o = b - d * 0.03
        e = b + d * l + np.array(smer) * l * 0.25
        g.move_to(*px(o - k))
        g.curve_to(*px(b + d * l * 0.45 - k * 0.8), *px(b + d * l * 0.8), *px(e))
        g.curve_to(*px(b + d * l * 0.75 + k * 0.3), *px(b + d * l * 0.4 + k), *px(o + k))
        g.close_path()
    g.fill()


def ik(a, c, l1, l2, ohyb):
    """kloub mezi a a c; ohyb +1 = dozadu (k ocasu), −1 = dopředu"""
    d = np.subtract(c, a)
    L = min(np.linalg.norm(d), l1 + l2 - 1e-4)
    d = d / np.linalg.norm(d)
    x = (l1 * l1 - l2 * l2 + L * L) / (2 * L)
    y = math.sqrt(max(0, l1 * l1 - x * x))
    q = np.array([-d[1], d[0]])
    if q[0] * ohyb < 0:
        q = -q
    return np.array(a) + d * x + q * y, np.array(a) + d * L


def chod(u):
    """poloha kotníku vůči středu kroku: opora rovnoměrně dozadu, přenos dopředu se zdvihem a pokrčením"""
    u %= 1
    s = KROK * OPORA
    if u < OPORA:
        return s * (u / OPORA - 0.5), 0.0
    w = (u - OPORA) / (1 - OPORA)
    return s * (0.5 - w * w * (3 - 2 * w)), math.sin(math.pi * w) ** 1.2


# klouby podle kostry (m): kořen, délka kosti, délka druhé kosti, střed došlapu, na kterou stranu se ohýbá, fáze
NOHY = dict(
    zz=((1.84, 0.42), 1.14, 0.84, 1.92, -1, 0.50), pz=((-0.12, 0.45), 0.98, 0.84, -0.12, 1, 0.75),
    zb=((1.80, 0.42), 1.14, 0.84, 1.86, -1, 0.00), pb=((-0.20, 0.45), 0.98, 0.84, -0.22, 1, 0.25),
)
SIRKY = dict(z=(0.98, 0.86, 0.60, 0.46, 0.42), p=(0.72, 0.66, 0.56, 0.46, 0.42))
TELO = [(-1.16, 1.30), (-1.13, 1.52), (-1.02, 1.74), (-0.86, 1.87), (-0.68, 1.82), (-0.56, 1.62), (-0.45, 1.47), (-0.24, 1.55), (0.02, 1.71), (0.27, 1.76), (0.55, 1.69), (0.90, 1.54), (1.25, 1.36), (1.58, 1.16), (1.86, 0.94), (2.05, 0.68), (2.16, 0.36), (2.18, 0.02), (2.08, -0.22), (1.75, -0.24), (1.30, -0.27), (0.85, -0.33), (0.40, -0.35), (0.02, -0.33), (-0.30, -0.22), (-0.52, 0.04), (-0.66, 0.34), (-0.80, 0.50), (-0.96, 0.47), (-1.08, 0.52), (-1.14, 0.66), (-1.20, 0.95)]
KEL = [(-1.20, 0.70), (-1.31, 0.50), (-1.48, 0.325), (-1.72, 0.235), (-1.98, 0.33), (-2.22, 0.57), (-2.40, 0.86), (-2.49, 1.10)]
KEL_S = (0.060, 0.160, 0.160, 0.150, 0.130, 0.102, 0.070, 0.012)


def noha(g, jm, u, mezera):
    a, l1, l2, x0, oh, f = NOHY[jm]
    dx, zd = chod(u + f)
    kot = np.array([x0 + dx, -1.36 + 0.30 * zd])
    kol, kot = ik(a, kot, l1, l2, oh)
    k = (1 if oh < 0 else -1) * -0.0
    pata = kot + np.array([-0.06 + 0.16 * zd * (1 if oh > 0 else 0.6) + k, -0.22])
    s = SIRKY[jm[0]]
    obr = pas([np.array(a) + (0, 0.25), (np.array(a) + kol) / 2, kol, (kol + kot) / 2, kot, kot + (0.0, -0.17)], (*s, 0.43))
    # chodidlo: polštář s náznakem nehtů, při zdvihu se sklopí
    t = 0.55 * zd * (1 if oh > 0 else 0.7)
    c, q_ = math.cos(t), math.sin(t)
    F = np.array([(-0.20, 0.17), (-0.235, 0.03), (-0.285, -0.11), (-0.255, -0.17), (0.0, -0.17), (0.20, -0.17), (0.235, -0.12), (0.215, 0.03), (0.19, 0.17), (0.0, 0.24)])
    F = kot + np.array([0.0, -0.22]) + F @ np.array([[c, q_], [-q_, c]]) + (0.10 * t, 0.04 * t)
    F = krivka(F, 6)
    if mezera:  # světelná spára kolem bližší nohy, nahoře se ztrácí
        g.push_group()
        g.set_source_rgba(0, 0, 0, 1)
        g.set_line_width(5.5)
        cesta(g, obr)
        g.stroke()
        cesta(g, F)
        g.stroke()
        vz = g.pop_group()
        m = cairo.LinearGradient(0, *[YO + 0.42 * K, 0, YO + 0.75 * K])
        m.add_color_stop_rgba(0, 0, 0, 0, 0)
        m.add_color_stop_rgba(1, 0, 0, 0, 1)
        g.save()
        g.set_operator(cairo.OPERATOR_DEST_OUT)
        g.set_source(vz)
        g.mask(m)
        g.restore()
    g.set_source_rgba(0, 0, 0, 1)
    cesta(g, obr)
    g.fill()
    cesta(g, F)
    g.fill()
    # srst na zadní straně nohy a nad chodidlem
    if mezera:
        # nehty: tři světlé obloučky vpředu
        g.save()
        g.set_operator(cairo.OPERATOR_DEST_OUT)
        g.set_line_width(1.7)
        for x0 in (-0.235, -0.155, -0.065):
            q = kot + np.array([0, -0.22]) + np.array([(x0 - 0.034, -0.150), (x0 - 0.030, -0.098), (x0, -0.082), (x0 + 0.030, -0.098), (x0 + 0.034, -0.150)]) @ np.array([[c, q_], [-q_, c]]) + (0.10 * t, 0.04 * t)
            cesta(g, krivka(q, 5, False), False)
            g.stroke()
        g.restore()
        return
    zad = obr[: len(obr) // 2] if obr[2][0] > obr[-3][0] else obr[len(obr) // 2 :][::-1]
    pre = obr[len(obr) // 2 :][::-1] if obr[2][0] > obr[-3][0] else obr[: len(obr) // 2]
    srst(g, zad[int(len(zad) * 0.35) :], 62, 0.05, 0.13, (0.25, -1), hash(jm[0]) % 7 + 3, 0.3, 0.014, 0.0)
    srst(g, pre[int(len(pre) * 0.45) :], 50, 0.03, 0.08, (-0.15, -1), 11, 0.3, 0.012, 0.0)


def chobot(u):
    """osa chobotu: od čela dolů mezi kly, konec zatočený dopředu; kývá se jako zavěšený řetěz"""
    p = np.array([-0.93, 1.33])
    P = [p]
    for i, st in enumerate((-137, -112, -99, -91, -86, -85, -93, -120)):
        a = math.radians(st + (1.2 + 1.5 * i) * math.sin(2 * math.pi * u - 0.62 * i))
        p = p + (0.30 if i else 0.36) * np.array([math.cos(a), math.sin(a)])
        P.append(p)
    return P


def snimek(u):
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H)
    g = cairo.Context(s)
    g.set_antialias(cairo.ANTIALIAS_BEST)
    g.set_line_join(cairo.LINE_JOIN_ROUND)
    g.set_source_rgba(0, 0, 0, 1)
    dy = 0.016 * math.sin(4 * math.pi * u)
    for j in ('zz', 'pz'):
        noha(g, j, u, False)
    g.save()
    g.translate(0, -dy * K)
    # vzdálenější kel, ocas
    cesta(g, pas([(x * 0.93 - 0.115, z * 0.95 + 0.175) for x, z in KEL[1:]], [q * 0.92 for q in KEL_S[1:]]))
    g.fill()
    v = 0.09 * math.sin(2 * math.pi * u + 1)
    oc = [(1.86, 0.74), (2.05, 0.58), (2.24, 0.35), (2.34 + v * 0.5, 0.05), (2.36 + v, -0.32)]
    cesta(g, pas(oc, (0.06, 0.20, 0.13, 0.08, 0.05)))
    g.fill()
    srst(g, krivka(oc, 8, False)[22:], 70, 0.14, 0.34, (0.06, -1), 5, 0.22, 0.014, 0.0)
    # trup s hlavou
    T = krivka(TELO, 9)
    cesta(g, T)
    g.fill()
    d = lambda a, b: T[a * 9 : b * 9 + 1]
    srst(g, d(1, 5), 95, 0.04, 0.085, (0.75, 0.20), 21, 0.35, 0.016, 0.30)  # chochol na temeni
    srst(g, d(6, 14), 85, 0.04, 0.11, (1, -0.10), 22, 0.25, 0.015, 0.18)  # hřbet
    srst(g, d(14, 18), 80, 0.07, 0.18, (0.35, -1), 23, 0.25, 0.017, 0.10)
    srst(g, d(17, 25), 105, 0.20, 0.42, (0.10, -1), 24, 0.16, 0.020, 0.0)  # sukně na břiše
    srst(g, d(18, 24), 60, 0.10, 0.25, (0.05, -1), 25, 0.2, 0.020, 0.0)
    srst(g, d(24, 28), 95, 0.12, 0.30, (0.12, -1), 26, 0.2, 0.018, 0.05)  # hruď a brada
    # chobot
    C = pas(chobot(u), (0.10, 0.50, 0.47, 0.405, 0.35, 0.30, 0.25, 0.200, 0.045), 7)
    cesta(g, C)
    g.fill()
    zad = C[: len(C) // 2] if C[4][0] > C[-5][0] else C[len(C) // 2 :][::-1]
    srst(g, zad[8:40], 60, 0.03, 0.09, (0.3, -1), 31, 0.3, 0.012, 0.0)
    # světelné zářezy jako u vystřihované loutky: bližší kel až ke koutku tlamy, tlama, oko, ucho
    kel = pas(KEL, KEL_S)
    g.save()
    g.set_operator(cairo.OPERATOR_DEST_OUT)
    g.set_line_width(7)
    cesta(g, kel)
    g.stroke()
    g.set_line_cap(cairo.LINE_CAP_ROUND)
    g.set_line_width(2.6)
    cesta(g, krivka([(-1.13, 0.61), (-1.03, 0.585), (-0.92, 0.62), (-0.86, 0.68)], 6, False), False)
    g.stroke()
    g.set_line_width(2.8)
    cesta(g, krivka([(-0.74, 1.20), (-0.60, 1.14), (-0.535, 0.98), (-0.56, 0.80), (-0.655, 0.70)], 7, False), False)
    g.stroke()
    g.translate(*px((-1.02, 1.09)))
    g.rotate(0.5)
    g.scale(4.4, 2.5)
    g.arc(0, 0, 1, 0, 7)
    g.fill()
    g.restore()
    cesta(g, kel)
    g.fill()
    g.restore()
    for j in ('zb', 'pb'):
        noha(g, j, u, True)
    # sukně srsti přes kořeny nohou
    g.save()
    g.translate(0, -dy * K)
    srst(g, T[18 * 9 : 25 * 9 + 1] + [0, 0.10], 70, 0.18, 0.40, (0.08, -1), 41, 0.16, 0.020, 0.0)
    g.restore()
    s.flush()
    return np.frombuffer(s.get_data(), np.uint8).reshape(H, W, 4)[..., 3].copy()


if __name__ == '__main__':
    out = sys.argv[1]
    S = [snimek(k / N) for k in range(N)]
    sl = min(N, 4096 // W)
    rd = (N + sl - 1) // sl
    G = np.zeros((rd * H, sl * W), np.uint8)
    for i, m in enumerate(S):
        G[(i // sl) * H : (i // sl + 1) * H, (i % sl) * W : (i % sl + 1) * W] = m
    G = (np.round(G / 17) * 17).astype(np.uint8)
    cv2.imwrite(f'{out}/mamut.webp', np.dstack([np.full_like(G, 2), np.full_like(G, 12), np.full_like(G, 43), G]), [cv2.IMWRITE_WEBP_QUALITY, 101])
    M = dict(w=W, h=H, n=N, sl=sl, zem=int(H - (YO + 1.75 * K)), krok=round(KROK * K, 1), doba=2.6)
    json.dump(M, open(f'{out}/mamut.json', 'w'))
    print(M)
    if len(sys.argv) > 2:
        P = [np.dstack([255 - m] * 3) for m in (S[0], S[6], S[12], S[18])]
        if len(sys.argv) > 3:  # kontrola: kostra přes první snímek
            d = np.load(sys.argv[3])
            q = np.stack([XO + d['V'][:, 1] * K, YO - d['V'][:, 2] * K], 1)
            L = np.zeros((H, W), np.uint8)
            for t in d['F']:
                cv2.fillConvexPoly(L, (q[t] * 16).astype(np.int32), 255, cv2.LINE_AA, 4)
            P[0] = np.where(L[..., None] > 0, (P[0] * 0.35 + np.array([90, 190, 255]) * 0.65).astype(np.uint8), P[0])
        cv2.imwrite(sys.argv[2], np.vstack([np.hstack(P[:2]), np.hstack(P[2:])]))

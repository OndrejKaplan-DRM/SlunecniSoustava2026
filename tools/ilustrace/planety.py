"""Planety pro příběh P15 (3.2) spočítané ze skutečných map: python3 -I tools/ilustrace/planety.py <ocean|voda|koule|mesic|theia> <výstup.png> [šířka]
ocean = Země krátce po vzniku (oceán, sopečné ostrovy, narudlý opar), voda = Země před sněhovou koulí (holé pevniny),
koule = zamrzlá Země (pukliny ledu podle skutečné ledové kůry měsíce Europa), mesic = mladý Měsíc, theia = těleso velké asi jako Mars.
Láva na noční straně Měsíce a Theie: dist/obr/p15_lava.webp (tools/ilustrace/zivot.py lava). Mraky: skutečná oblačnost z dist/maps/hi/earth_clouds.webp (Solar System Scope podle NASA, CC BY 4.0), Měsíc: odvrácená strana (vysočiny plné kráterů, bez
mladších moří) z dist/maps/hi/moon.webp a sklonů moon_relief.webp (LRO), theia: povrch Merkuru (MESSENGER).
Pobřeží je náhodné pole s přírodním spektrem. Slunce svítí zleva shora, poloměr koule = 0,449 šířky obrázku (tak ho čeká aplikace)."""
import math
import os
import sys

import cv2
import numpy as np

M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'dist', 'maps', 'hi')
L = np.array([-0.60, 0.42, 0.68])
L = L / np.linalg.norm(L)
sat = lambda a: np.clip(a, 0, 1)
stupen = lambda a, b, x: (lambda q: q * q * (3 - 2 * q))(sat((x - a) / (b - a)))
lin = lambda im: (((im.astype(np.float32) / 255 + 0.055) / 1.055) ** 2.4)


class Koule:
    """viditelná polokoule: normála v pohledu N, bod na planetě P, souřadnice do mapy a místní východ a sever"""

    def __init__(s, W, sirka, delka, otoc, ss=2):
        s.W, s.ss = W, ss
        n = W * ss
        q = (np.arange(n, dtype=np.float32) + 0.5 - n / 2) / (0.449 * n)
        s.x, s.y = np.meshgrid(q, -q)
        s.ro = np.hypot(s.x, s.y)
        s.uvnitr = s.ro < 1
        z = np.sqrt(np.maximum(0, 1 - s.ro**2))
        s.mi = z
        la, lo, ro = [math.radians(a) for a in (sirka, delka, otoc)]
        ven = np.array([math.cos(la) * math.cos(lo), math.cos(la) * math.sin(lo), math.sin(la)])
        vych = np.array([-math.sin(lo), math.cos(lo), 0])
        sev = np.cross(ven, vych)
        X, Y = math.cos(ro) * vych + math.sin(ro) * sev, -math.sin(ro) * vych + math.cos(ro) * sev
        s.R = np.stack([X, Y, ven])  # řádky = osy pohledu v soustavě planety
        s.P = [(s.x * s.R[0, i] + s.y * s.R[1, i] + z * s.R[2, i]).astype(np.float32) for i in range(3)]
        s.Lp = L @ s.R
        s.cos = sum(s.P[i] * float(s.Lp[i]) for i in range(3))
        s.lat, s.lon = np.arcsin(np.clip(s.P[2], -1, 1)), np.arctan2(s.P[1], s.P[0])
        c = np.maximum(1e-3, np.hypot(s.P[0], s.P[1]))
        s.E = [-s.P[1] / c, s.P[0] / c, np.zeros_like(c)]
        s.S = [-s.P[2] * s.P[0] / c, -s.P[2] * s.P[1] / c, c]

    def mapa(s, im, dE=0, dS=0):
        """vzorek válcové mapy (střed 0°, východ vpravo), případně posunutý o úhel k východu a severu"""
        h, w = im.shape[:2]
        o = np.concatenate([im, im[:, : max(4, w // 64)]], 1)
        u = ((s.lon + dE / np.maximum(0.05, np.cos(s.lat))) / (2 * math.pi) + 0.5) * w - 0.5
        v = (0.5 - (s.lat + dS) / math.pi) * h - 0.5
        return cv2.remap(o, np.mod(u, w).astype(np.float32), np.clip(v, 0, h - 1).astype(np.float32), cv2.INTER_LINEAR)

    def sklon(s, e, n):
        """osvětlení povrchu nakloněného o sklony e, n (k východu a severu)"""
        d = np.sqrt(1 + e * e + n * n)
        return sum((s.P[i] - e * s.E[i] - n * s.S[i]) * float(s.Lp[i]) for i in range(3)) / d

    def pole(s, seed, kmin=2.2, kmax=170, n=360, spad=1.75, pruh=1.0):
        """náhodné pole s mocninným spektrem na kouli (přírodní pobřeží), směrodatná odchylka 1"""
        r = np.random.default_rng(seed)
        o = np.zeros_like(s.x, np.float32)
        for k in np.exp(r.uniform(math.log(kmin), math.log(kmax), n)):
            d = r.normal(size=3)
            d *= k / np.linalg.norm(d)
            d[2] *= pruh
            f = r.uniform(0, 2 * math.pi)
            o += (k**-spad * k**0.5 * 1.0) * np.sin(s.P[0] * float(d[0]) + s.P[1] * float(d[1]) + s.P[2] * float(d[2]) + f, dtype=np.float32)
        v = o[s.uvnitr]
        return (o - v.mean()) / v.std()

    def hotovo(s, C, vzduch, out, sila=1.0, expo=1.0, vys=0.010, noc=0.004, zavoj=0.045):
        """vzduch nad diskem i za okrajem, tónování, zmenšení a uložení s průhledností"""
        den = stupen(-0.16, 0.30, s.cos)
        zav = (1 - np.exp(-zavoj * sila / np.maximum(0.045, s.mi))) * den
        V = np.array(vzduch, np.float32)
        C = C * (1 - 0.75 * zav[..., None]) + V * (0.62 * zav)[..., None]
        C += noc * np.array([0.5, 0.7, 1.0], np.float32)
        # záře za okrajem: slunce na okraji = směr od středu
        k = np.maximum(1e-6, s.ro)
        cl = (s.x * L[0] + s.y * L[1]) / k
        za = np.exp(-np.maximum(0, s.ro - 1) / vys) * stupen(-0.25, 0.55, cl) * sila
        ven = V * (0.62 * za)[..., None]
        uv = s.uvnitr[..., None].astype(np.float32)
        F = C * uv + ven * (1 - uv)
        a = np.where(s.uvnitr, 1.0, sat(ven.max(-1) * 1.6)).astype(np.float32)
        F = 1 - np.exp(-1.55 * expo * F)
        n = s.W
        F = cv2.resize(F * a[..., None], (n, n), interpolation=cv2.INTER_AREA)
        a = cv2.resize(a, (n, n), interpolation=cv2.INTER_AREA)
        F = sat(F / np.maximum(1e-4, a)[..., None])
        G = np.where(F <= 0.0031308, 12.92 * F, 1.055 * F ** (1 / 2.4) - 0.055)
        cv2.imwrite(out, np.dstack([G[..., ::-1] * 255, a * 255]).round().astype(np.uint8))


def nacti(jm):
    return cv2.imread(os.path.join(M, jm))[..., ::-1]


def mraky(s, C, barva, hust=1.0, objem=1.0):
    """skutečná oblačnost: stín na povrchu, objem podle sklonu horní vrstvy a měkký přechod do noci"""
    m = cv2.imread(os.path.join(M, 'earth_clouds.webp'), 0).astype(np.float32) / 255
    # u pólů je v mapě led a šedý pás bez dat: tam mraky rozplynout
    h = m.shape[0]
    la = np.abs((np.arange(h) + 0.5) / h - 0.5) * 180
    m *= (1 - stupen(63, 74, la))[:, None].astype(np.float32)
    mm = cv2.GaussianBlur(m, (0, 0), 3.0)
    kr = lambda v: stupen(0.10, 0.74, v) * hust
    Le = sum(float(s.Lp[i]) * s.E[i] for i in range(3))
    Ls = sum(float(s.Lp[i]) * s.S[i] for i in range(3))
    d = 0.011 / np.maximum(0.22, s.cos)
    st = kr(s.mapa(mm, Le * d, Ls * d))
    a = kr(s.mapa(m))
    e = 0.006
    ge, gs = (s.mapa(mm, e) - s.mapa(mm, -e)) / (2 * e), (s.mapa(mm, 0, e) - s.mapa(mm, 0, -e)) / (2 * e)
    sv = s.sklon(0.020 * objem * ge, 0.020 * objem * gs)
    j = sat(0.25 * stupen(-0.12, 0.25, s.cos) + 0.95 * np.maximum(0, sv) ** 0.85)
    C = C * (1 - 0.62 * st)[..., None]
    B = np.array(barva, np.float32) * (0.86 * j)[..., None]
    return C * (1 - a[..., None]) + B * a[..., None]


def voda_(s, barva, melka=None):
    """hladina: barva vody, odlesk Slunce rozostřený vlnami a odraz oblohy u okraje"""
    N = [s.x, s.y, s.mi]
    H = np.array([L[0], L[1], L[2] + 1])
    H = H / np.linalg.norm(H)
    nh = sum(N[i] * float(H[i]) for i in range(3))
    a2 = 0.30**4
    D = a2 / (math.pi * ((nh * nh) * (a2 - 1) + 1) ** 2)
    den = sat(s.cos)
    C = np.array(barva, np.float32) * (0.12 + 0.88 * den)[..., None] if melka is None else melka * (0.12 + 0.88 * den)[..., None]
    C = C * stupen(-0.10, 0.12, s.cos)[..., None]
    return C + np.array([1.0, 0.93, 0.80], np.float32) * (0.020 * D * den)[..., None]


def ocean(W, out):
    s = Koule(W, -12, -34, 14)
    p = s.pole(31, 5, 260, 420, 1.35)
    h = p - 2.62  # jen pár sopečných ostrovů
    more = np.array([0.004, 0.040, 0.066], np.float32)
    melka = more + np.array([0.012, 0.115, 0.105], np.float32) * (np.exp(-np.maximum(0, -h) * 5.0) * 0.9)[..., None]
    C = voda_(s, more, melka)
    zeme = stupen(0.0, 0.05, h)[..., None]
    k = np.array([0.050, 0.034, 0.026], np.float32) * (0.5 + 1.1 * np.maximum(0, s.cos))[..., None] * stupen(-0.1, 0.2, s.cos)[..., None]
    C = C * (1 - zeme) + k * zeme
    C = mraky(s, C, (1.0, 0.90, 0.80), 0.97)
    s.hotovo(C, (1.0, 0.66, 0.44), out, 1.05, 1.15, zavoj=0.020)


def voda(W, out):
    s = Koule(W, 12, 150, -12)
    p = s.pole(77, 1.7, 230, 520, 1.62)
    h = p - 0.62
    more = np.array([0.004, 0.026, 0.066], np.float32)
    melka = more + np.array([0.010, 0.105, 0.120], np.float32) * (np.exp(-np.maximum(0, -h) * 9.0) * 0.8)[..., None]
    C = voda_(s, more, melka)
    q = s.pole(5, 3, 240, 420, 1.45)
    zeme = stupen(0.0, 0.03, h)[..., None]
    n = s.x.shape[0]
    gy, gx = np.gradient(cv2.GaussianBlur(p, (0, 0), 1.2 * s.ss))
    st = 0.55 * (gx * L[0] - gy * L[1]) * (-0.449 * n) * 0.045
    pal = np.array([[0.30, 0.185, 0.105], [0.235, 0.125, 0.070], [0.36, 0.255, 0.165], [0.13, 0.085, 0.062]], np.float32)
    t = sat(0.5 + 0.28 * q) * 2.999
    i, f = t.astype(int), (t % 1)[..., None]
    B = pal[i] * (1 - f) + pal[np.minimum(i + 1, 3)] * f
    B = B * (np.maximum(0, s.cos) * np.clip(1 + st, 0.45, 1.7) + 0.02)[..., None]
    C = C * (1 - zeme) + B * zeme
    C = mraky(s, C, (0.97, 0.98, 1.0), 0.97)
    s.hotovo(C, (0.30, 0.55, 1.0), out, 1.15, 1.15, zavoj=0.034)


def koule(W, out):
    """sněhová Země: mořský led popraskaný jako ledová kůra Europy, holý modrý led v tropech, návěje a řídké mraky"""
    s = Koule(W, 14, 160, -14)
    led, jem = s.pole(21, 2, 160, 420, 1.6), s.pole(22, 30, 420, 520, 1.0)
    e = cv2.cvtColor(cv2.imread(os.path.join(M, 'europa.webp')), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    k = e.shape[1] / 4096
    o = cv2.copyMakeBorder(e, 200, 200, 200, 200, cv2.BORDER_WRAP)
    hp = (o / cv2.GaussianBlur(o, (0, 0), 26 * k))[200:-200, 200:-200]
    h = s.mapa(hp.astype(np.float32))
    puk, hreb = stupen(0.025, 0.22, 1 - h), stupen(0.03, 0.20, h - 1)
    trop = np.exp(-((s.lat / 0.40) ** 2))
    holy = stupen(0.10, 1.05, led + 1.15 * trop - 0.35)
    B = np.array([0.80, 0.86, 0.92], np.float32) * (1 + 0.04 * jem)[..., None]
    B = B * (1 - holy[..., None]) + np.array([0.27, 0.47, 0.63], np.float32) * (1 + 0.06 * jem)[..., None] * holy[..., None]
    B = B * (1 - (0.80 * puk)[..., None]) + np.array([0.10, 0.26, 0.40], np.float32) * (0.80 * puk)[..., None]
    B = B + (np.array([0.93, 0.96, 1.0], np.float32) - B) * (0.55 * hreb)[..., None]
    n = s.x.shape[0]
    gy, gx = np.gradient(cv2.GaussianBlur(0.5 * led + 2.2 * h, (0, 0), 1.0 * s.ss))
    st = (gx * L[0] - gy * L[1]) * (-0.449 * n) * 0.020
    C = B * (sat(np.maximum(0, s.cos) ** 0.9) * np.clip(1 + st, 0.6, 1.4) + 0.015)[..., None] * 0.80
    C = mraky(s, C, (0.98, 0.99, 1.0), 0.40, 0.5)
    s.hotovo(C, (0.40, 0.66, 1.0), out, 0.85, 1.02)


def kamen(W, out, mapa, sirka, delka, otoc, odstin, jas, relief=None, zhave=None, kontrast=1.0):
    s = Koule(W, sirka, delka, otoc)
    im = nacti(mapa)
    A = lin(s.mapa(im)).mean(-1)
    A = A / A[s.uvnitr].mean()
    if relief:
        r = cv2.imread(os.path.join(M, relief), 0)
        k = r.shape[0] // 2
        e, n = (s.mapa(r[:k]).astype(np.float32) - 128) / 160, (s.mapa(r[k:]).astype(np.float32) - 128) / 160
        cs = s.sklon(1.9 * e, 1.9 * n)
    else:
        cs = s.cos
    m0 = np.maximum(0, cs) * stupen(-0.02, 0.06, s.cos)
    ls = m0 / np.maximum(0.05, m0 + s.mi) * 1.55  # odraz prašného povrchu (Lommel–Seeliger): kotouč bez ztmavení okraje
    C = np.array(odstin, np.float32) * (jas * A**kontrast * (0.62 * ls + 0.38 * m0))[..., None]
    if zhave is not None:
        # ještě nevychladlý: na noční straně prosvítá láva v puklinách kůry
        g = cv2.imread(os.path.join(M, '..', '..', 'obr', 'p15_lava.webp'), cv2.IMREAD_UNCHANGED)[..., 2::-1]
        g = cv2.rotate(g, zhave)
        n = s.x.shape[0]
        G = lin(cv2.resize(g, (n, n), interpolation=cv2.INTER_CUBIC))
        zar_ = stupen(0.02, 0.30, G[..., 0] - 1.6 * G[..., 2])
        w = stupen(0.30, -0.06, s.cos) * stupen(0.985, 0.90, s.ro) * stupen(-1.0, 0.7, s.pole(41 + zhave, 2, 12, 80, 1.1))
        C = C + G * (1.5 * zar_ * w)[..., None]
    s.hotovo(C, (0, 0, 0), out, 0.0, 1.15, noc=0.003)


SCENY = dict(
    ocean=ocean,
    voda=voda,
    koule=koule,
    mesic=lambda W, o: kamen(W, o, 'moon.webp', -6, -138, 24, (1.0, 0.94, 0.86), 0.40, 'moon_relief.webp', cv2.ROTATE_180, 1.05),
    theia=lambda W, o: kamen(W, o, 'mercury.webp', -18, 110, -18, (1.0, 0.72, 0.54), 0.34, None, cv2.ROTATE_90_CLOCKWISE, 0.55),
)
if __name__ == '__main__':
    SCENY[sys.argv[1]](int(sys.argv[3]) if len(sys.argv) > 3 else 1300, sys.argv[2])

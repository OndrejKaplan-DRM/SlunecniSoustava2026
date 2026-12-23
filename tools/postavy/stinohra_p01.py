#!/usr/bin/env python3
"""Postavy stínohry příběhu P01 (F-SLU-10): z těla MakeHuman a snímaných pohybů CMU udělá listy snímků (masky) do dist/pribehy/stin/.
  python3 tools/postavy/stinohra_p01.py <výstup> [jméno,…] [--list náhled.png]
Každý list je WebP bez ztráty (jen průhlednost), snímky vedle sebe v mřížce; popis (rozměr, počet, krok) jde do postavy.json."""
import json
import sys

from loutky import *
from telo import _baze

S = 26.0  # bodů na decimetr (postava 1,7 m = 440 bodů)
UP = np.array([0, 1.0, 0])


def smer(v):
    v = np.array([v[0], 0, v[2]], float)
    return v / np.linalg.norm(v)


def poza(T, C, R0):
    return [(R0[C.mapa[i]] if C.mapa[i] >= 0 else np.eye(3)) @ C.A[i] for i in range(len(T.jm))]


def otoc(T, R, kosti, M):
    """otočí kosti (i s potomky) o světovou matici M"""
    for i in range(len(T.jm)):
        if any(_podk(T, i, T.ix[k]) for k in kosti):
            R[i] = M @ R[i]
    return R


def _podk(T, i, k):
    while i >= 0:
        if i == k:
            return True
        i = T.rod[i]
    return False


def hlava(T, R, d, uhel):
    st = np.cross(d, UP)
    for k, w in (('Neck', 0.3), ('Neck1', 0.3), ('Head', 0.4)):
        R = otoc(T, R, [k], Ro(st, uhel * w))
    return R


def pest(T, R, strana, uhel=75):
    """sevře prsty v pěst (osa přes klouby)"""
    V = _baze()['VG']
    s = 'r' if strana == 'Right' else 'l'
    a = T.V[V[f'joint-{s}-finger-5-1']].mean(0)
    b = T.V[V[f'joint-{s}-finger-2-1']].mean(0)
    osa = (a - b) if strana == 'Right' else (b - a)
    for k in (strana + 'FingerBase', strana + 'HandFinger1'):
        if k in T.ix:
            R = otoc(T, R, [k], Ro(R[T.ix[k]] @ osa, uhel))
    return R


def predklon(T, R, d, uhel):
    """předkloní trup od pasu (úhel dopředu)"""
    st = np.cross(d, UP)
    for k, w in (('LowerBack', 0.45), ('Spine', 0.35), ('Spine1', 0.2)):
        R = otoc(T, R, [k], Ro(st, -uhel * w))
    return R


class Akter:
    def __init__(self, druh, poh, f0, per, n, d, navic=(), vyska=1.0, seed=1):
        self.T = telo_druh(druh, navic)
        self.L = Loutka(self.T, S * vyska, seed)
        self.P = Pohyb(f'{BVHD}/{poh}.bvh')
        self.C = Prevod(self.T, self.P)
        self.n, self.per = n, per
        self.d = smer(d)
        self.sm = smycka(self.P, f0, per, n) if n > 1 else [(self.P.svet(f0)[0], None, 0)]

    def pozy(self, uprav=None):
        for k in range(len(self.sm)):
            R = poza(self.T, self.C, self.sm[k][0])
            if uprav:
                R = uprav(self, R, self.sm[k][2])
            yield k, R

    def J(self, R):
        return self.T.deformuj(R)[1]


BVHD = '/tmp/mh/bvh'
V = {}


def sada(f):
    V[f.__name__] = f
    return f


def list_snimku(jm, A, uprav, kostym, W, H, zem=10, na_krok=1.0, koren_zem=True):
    """vykreslí všechny snímky smyčky; krok v bodech = o kolik se postava posune za jednu smyčku"""
    o, zemy = [], []
    pos = [(k, R) for k, R in A.pozy(uprav)]
    # chodidlo v opoře drží zem: výška kořene podle nejnižšího bodu těla v každém snímku
    for k, R in pos:
        Kr = Kresba(A.L, R, A.d, W, H, zem)
        Kr.Rm = R
        ks = kostym(A, Kr, R, k / A.n) if callable(kostym) else kostym
        o.append(oblec(Kr, dict(ks)))
    # délka kroku: posun chodidla proti kyčli ve směru chůze (nejrychlejší pohyb dozadu = opora)
    x = []
    for k, R in pos:
        J = A.J(R)
        x.append([J[A.T.ix['LeftFoot']] @ A.d - J[0] @ A.d, J[A.T.ix['RightFoot']] @ A.d - J[0] @ A.d])
    x = np.array(x)
    dx = np.roll(x, -1, 0) - x
    krok = float(-np.minimum(dx.min(1), 0).sum()) * A.L.s
    return dict(jm=jm, sn=o, w=W, h=H, zem=zem, krok=krok * na_krok, doba=A.per * A.P.dt)


# ------------------------------------------------------------------ 160 000 let: lovci
NEAN = dict(sukne=(0.36, 0.60, 0.12), tunika=(0.46, 0.875, 0.25), kalhoty=0.02, boty=0.16, boty_do=0.2, srst=9, vlasy=19, vousy=12)


def _s_ostepem(a, sklon=0.16, vpred=1.55, dolu=0.2, hl=34):
    def uprav(A, R, u):
        T, d = A.T, A.d
        R = hlava(T, R, d, hl)
        J = A.J(R)
        os = d + UP * sklon
        os /= np.linalg.norm(os)
        st = np.cross(d, UP)
        c = J[T.ix['Spine1']] + d * vpred - UP * dolu
        A.os = (c - os * a[0], c + os * a[1])
        A.uch = (c - os * 1.9, c + os * 2.9)
        R = ik(T, R, J, 'Right', c - os * 2.35 + st * 0.5 + UP * 0.35, -UP - d * 0.6)
        return ik(T, R, A.J(R), 'Left', c + os * 2.35 - st * 0.2 + UP * 0.1, -UP)

    return uprav


def _kos(kostym, sirka=2.6):
    def k(A, K, R, u):
        os = A.os

        def nakresli(K):
            p = K.pr(np.array(os))
            ostep(K, p[0], p[1], sirka=sirka)

        u = K.pr(np.array(A.uch))
        return dict(kostym, pred=nakresli, drzi=dict(P=u[0], L=u[1]))

    return k


@sada
def lovec1():
    A = Akter('neandertalec', '17_03', 4020, 340, 20, (-0.61, 0, -0.79), seed=3)
    return list_snimku('lovec1', A, _s_ostepem((7.5, 9.0)), _kos(NEAN), 700, 480)


@sada
def lovec2():
    A = Akter('neandertalec', '17_04', 2690, 350, 20, (0.22, 0, 0.98), navic=[('stomach/stomach-tone-decr', 0.6)], vyska=0.97, seed=8)
    return list_snimku('lovec2', A, _s_ostepem((6.5, 9.5), sklon=0.05, dolu=0.6, hl=30), _kos(dict(NEAN, vlasy=26, vousy=17)), 700, 480)


# ------------------------------------------------------------------ 45 000 let: lidé jako my
PARKA = dict(sukne=(0.36, 0.60, 0.34), tunika=(0.46, 0.885, 0.46), ramena=4.4, rukav=0.34, kalhoty=0.24, boty=0.24, boty_do=0.15, srst=8)


def _hul(strana, vpred, dolu, vys_dolu, vys_nahoru, hrot, sirka=2.6, sklon=0.05):
    """jedna ruka drží svislou hůl nebo oštěp"""

    def uprav(A, R, u):
        T, d = A.T, A.d
        J = A.J(R)
        s = 1 if strana == 'Right' else -1
        st = np.cross(d, UP) * s
        kyv = np.sin(2 * np.pi * u) * 0.35
        c = J[T.ix[strana + 'Arm']] + d * (vpred + kyv) - UP * dolu + st * 0.3
        os = UP + d * (sklon + kyv * 0.12)
        os /= np.linalg.norm(os)
        A.os = (c - os * vys_dolu, c + os * vys_nahoru, hrot, sirka)
        A.uch = c
        A.strana = 'P' if strana == 'Right' else 'L'
        return ik(T, R, J, strana, c - d * 0.55 - UP * 0.1, -UP - d * 0.5)

    return uprav


def _kos_hul(kostym):
    def k(A, K, R, u):
        def nakresli(K):
            p = K.pr(np.array(A.os[:2]))
            ostep(K, p[0], p[1], hrot=A.os[2], sirka=A.os[3])

        dr = {A.strana: K.pr(A.uch[None])[0]} if getattr(A, 'uch', None) is not None else None
        return dict(kostym, pred=nakresli, drzi=dr)

    return k


def _ranec(vel, vys=0.62, role=True):
    """ranec na zádech: měkký vak a svinutá kůže nahoře, popruh přes rameno"""

    def pozadi(K):
        T = K.L.t
        a, b = K.kloub('Spine'), K.kloub('Neck')
        o = b - a
        o = o / np.linalg.norm(o)
        z = np.array([-abs(o[1]), 0]) * 0 + np.array([o[1], -o[0]])  # dozadu od páteře
        s = K.L.s
        c = a + (b - a) * vys + z * s * (0.75 + vel * 0.55)
        uh = np.degrees(np.arctan2(o[1], o[0])) + 90
        K.P.elipsa(c[0], c[1], s * vel * 0.95, s * vel * 1.45, uh)
        if role:
            r = c - o * -1 * s * vel * 1.55
            r = c + o * s * vel * 1.5
            K.P.elipsa(r[0], r[1], s * vel * 1.05, s * vel * 0.5, uh)

    return pozadi


@sada
def muz():
    A = Akter('muz', '07_01', 43, 132, 18, (0.01, 0, 1), seed=4)
    ks = dict(PARKA, vlasy=11, vousy=5, pozadi=_ranec(1.25))
    return list_snimku('muz', A, _hul('Right', 2.4, 1.6, 9.2, 9.6, True), _kos_hul(ks), 380, 640)


@sada
def zena():
    A = Akter('zena', '08_01', 90, 120, 18, (-0.01, 0, 1), vyska=0.96, seed=5)
    ks = dict(PARKA, sukne=(0.24, 0.60, 0.36), drdol=0.62, vlasy=5, pozadi=_ranec(1.05, 0.7, False))
    return list_snimku('zena', A, None, ks, 380, 500)


@sada
def dite():
    A = Akter('dite', '35_01', 120, 135, 18, (-0.02, 0, 1), vyska=0.98, seed=6)
    ks = dict(PARKA, kapuce=0.36, srst=7)
    return list_snimku('dite', A, None, ks, 330, 400)


@sada
def stary():
    A = Akter('stary', '36_01', 90, 195, 20, (0.02, 0, 1), vyska=0.97, seed=7)

    def u(A, R, uu):
        R = predklon(A.T, R, A.d, 17)
        R = hlava(A.T, R, A.d, 16)
        return _hul('Left', 3.0, 3.1, 8.6, 1.4, False, 3.0, -0.12)(A, R, uu)

    ks = dict(PARKA, kapuce=0.38, vousy=15)
    return list_snimku('stary', A, u, _kos_hul(ks), 380, 500)


@sada
def divka():
    A = Akter('zena', '35_01', 120, 135, 18, (-0.02, 0, 1), vyska=0.93, seed=9)

    def u(A, R, uu):
        T, d = A.T, A.d
        J = A.J(R)
        st = np.cross(d, UP)
        c = J[T.ix['Head']] + UP * 2.6 + d * 0.4
        A.kos = c
        R = ik(T, R, J, 'Right', c + st * 1.15 - UP * 0.4, d * 0.2 - UP * 0.3 + st)
        return R

    def ks(A, K, R, uu):
        def kos(K):
            s = K.L.s
            c = K.pr(A.kos[None])[0]
            K.P.mnoho([c + s * np.array(p) for p in ((-1.7, -1.0), (1.7, -1.0), (1.35, 0.9), (-1.35, 0.9))])
            for x in np.linspace(-1.45, 1.45, 7):
                K.P.elipsa(c[0] + x * s, c[1] - (1.0 + 0.28 * (x * 7.3 % 1)) * s, 0.36 * s, 0.30 * s)
            for y in (-0.55, 0.0, 0.5):
                K.P.cara([c + s * np.array([-1.5, y]), c + s * np.array([1.5, y])], 1.1, 0)

        return dict(PARKA, sukne=(0.28, 0.60, 0.34), vlasy=30, vlasy_grav=1.4, pozadi=kos)

    return list_snimku('divka', A, u, ks, 330, 560)


# ------------------------------------------------------------------ 4 500 let: Egypt
SENDYT = dict(sukne=(0.36, 0.57, 0.06), ramena=0)


def _tahac(poh, f0, per, d, jm, sklon, seed, druh='muz'):
    A = Akter(druh, poh, f0, per, 18, d, seed=seed, vyska=0.78)

    def u(A, R, uu):
        T, d = A.T, A.d
        for k in ('Hips',):
            R = otoc(T, R, [k], Ro(np.cross(d, UP), -sklon * 0.55))
        # nohy zpátky ke svislici, trup v náklonu
        for k in ('LeftUpLeg', 'RightUpLeg'):
            R = otoc(T, R, [k], Ro(np.cross(d, UP), sklon * 0.30))
        R = predklon(T, R, d, sklon * 0.5)
        R = hlava(T, R, d, sklon * 0.8)
        J = A.J(R)
        st = np.cross(d, UP)
        c = J[T.ix['RightArm']] + d * 1.75 - UP * 0.75
        A.lano = (c + d * 0.15, c + d * 1.45 - UP * 0.35)
        R = ik(T, R, J, 'Right', c - d * 0.35, -UP - d * 0.2)
        return ik(T, R, A.J(R), 'Left', c + d * 0.95 - st * 0.3 - UP * 0.3, -UP)

    L = []

    def ks(A, K, R, uu):
        p = K.pr(np.array(A.lano))
        L.append(p[0])
        return dict(SENDYT, vlasy=3.5, vlas=2.2, drzi=dict(P=p[0], L=p[1]))

    r = list_snimku(jm, A, u, ks, 330, 380)
    r['lano'] = [round(float(x), 1) for x in np.mean(L, 0)]
    return r


@sada
def tahac1():
    return _tahac('08_01', 90, 120, (-0.01, 0, 1), 'tahac1', 46, 11)


@sada
def tahac2():
    return _tahac('07_01', 43, 132, (0.01, 0, 1), 'tahac2', 50, 12)


@sada
def dozorce():
    A = Akter('muz', '13_28', 700, 1, 1, (0, 0, 1), vyska=0.78, seed=13)
    f = A.P.svet(700)[0][0] @ np.array([0, 0, 1.0])
    A.d = smer(f)

    def u(A, R, uu):
        T, d = A.T, A.d
        J = A.J(R)
        c = J[T.ix['RightArm']] + d * 3.6 + UP * 1.5
        A.os = (c - d * 0.4 - UP * 0.3, c + d * 4.2 + UP * 2.3, False, 2.4)
        R = ik(T, R, J, 'Right', c, -UP)
        J = A.J(R)
        A.uch, A.strana = c + d * 0.2, 'P'
        return ik(T, R, J, 'Left', J[T.ix['LeftUpLeg']] - np.cross(d, UP) * 0.9 + UP * 1.4 - d * 0.2, -d - np.cross(d, UP))

    return list_snimku('dozorce', A, u, _kos_hul(dict(SENDYT, sukne=(0.24, 0.57, 0.1), vlasy=9, vlas=3.0)), 420, 420)


# ------------------------------------------------------------------ rok 1612: Galileo kreslí obraz Slunce
@sada
def galileo():
    A = Akter('stary', '13_28', 700, 1, 1, (0, 0, 1), navic=[('stomach/stomach-tone-decr', 0.8)], vyska=1.0, seed=21)
    A.d = smer(A.P.svet(700)[0][0] @ np.array([0, 0, 1.0]))
    n = 16
    A.sm = [(A.sm[0][0], None, k / n) for k in range(n)]
    A.n = n

    def u(A, R, uu):
        T, d = A.T, A.d
        R = predklon(T, R, d, 7)
        R = hlava(T, R, d, -4)
        J = A.J(R)
        st = np.cross(d, UP)
        a = 2 * np.pi * uu
        c = J[T.ix['RightArm']] + d * (4.2 + 0.22 * np.cos(a)) + UP * (-1.25 + 0.30 * np.sin(a))
        A.pero = c + d * 0.55 + UP * 0.1
        R = ik(T, R, J, 'Right', c - d * 0.3, -UP)
        J = A.J(R)
        A.levy = J[T.ix['LeftArm']] + d * 3.6 - UP * 2.2
        return ik(T, R, J, 'Left', A.levy, -UP - d * 0.4)

    def ks(A, K, R, uu):
        p = K.pr(np.array([A.pero, A.levy]))
        s = K.L.s

        def navic(K):
            # brk: krátká násadka k papíru a zahnuté pero nad rukou
            q = p[0]
            K.P.zuz([q + s * np.array([0.55, 0.42]), q, q - s * np.array([0.55, 1.0]), q - s * np.array([1.35, 1.9])], 1.5, 3.4)
            K.P.zuz([q - s * np.array([0.7, 1.15]), q - s * np.array([1.2, 1.85]), q - s * np.array([1.95, 2.5])], 6.5, 1.0)

        def limec(K):
            a, b = K.kloub('Neck'), K.kloub('Neck1')
            c = (a + b) / 2
            K.P.mnoho([c + s * np.array(q) for q in ((-1.25, 0.1), (-0.7, -0.35), (0.75, -0.25), (1.45, 0.35), (1.0, 0.95), (-1.0, 0.85))])
            K.P.cara([c + s * np.array([-1.15, 0.25]), c + s * np.array([0.1, 0.42]), c + s * np.array([1.35, 0.42])], 1.5, 0)

        return dict(
            sukne=(0.05, 0.60, 0.55),
            tunika=(0.40, 0.875, 0.42),
            ramena=4.2,
            rukav=0.45,
            boty=0.05,
            vlasy=6,
            vousy=17,
            vlasy_grav=0.9,
            srst=0,
            pred=limec,
            drzi=dict(P=p[0]),
            navic=navic,
        )

    return list_snimku('galileo', A, u, ks, 420, 500)


# ------------------------------------------------------------------ před chvílí: narodíš se ty
@sada
def narozeni():
    """máma zvedá miminko k obličeji (oba z profilu, čelo k čelu); 16 snímků pomalého houpání"""
    sc = 1.85
    A = Akter('zena', '13_28', 700, 1, 1, (0, 0, 1), navic=[('head/head-oval', 0.6), ('chin/chin-width-decr', 0.3)], vyska=sc, seed=31)
    A.d = smer(A.P.svet(700)[0][0] @ np.array([0, 0, 1.0]))
    M = telo_druh('miminko')
    kk = 0.98
    Lm = Loutka(M, S * sc * kk, 32)
    d, st = A.d, np.cross(A.d, UP)
    n, W, H, o = 16, 1000, 1000, []
    # klidové tělo stojí čelem k +Z; otočení do směru d a miminko proti ní
    Q = mezi_smer(np.array([0, 0, 1.0]), d)
    Qm = mezi_smer(np.array([0, 0, 1.0]), -d)
    for k in range(n):
        a = 2 * np.pi * k / n
        z = 0.10 * np.sin(a)
        R = poza(A.T, A.C, A.sm[0][0])
        R = predklon(A.T, R, d, -5 + 0.8 * np.sin(a))
        R = hlava(A.T, R, d, 10 - 1.5 * np.sin(a))
        J = A.J(R)
        hl = J[A.T.ix['Head']]
        c = hl + d * (2.75 + 0.5 * z) + UP * (-0.75 + z)  # střed hrudníku miminka
        R = ik(A.T, R, J, 'Right', c - d * 0.15 + st * 0.75 - UP * 0.55, -UP + st * 0.6)
        R = ik(A.T, R, A.J(R), 'Left', c - d * 0.15 - st * 0.75 - UP * 0.55, -UP - st * 0.6)
        K = Kresba(A.L, R, d, W, H, 0, y0=hl[1] - 13.2, x0=hl @ d + 0.4)
        K.Rm = R
        # miminko: kyčle a kolena pokrčené, ruce k mámě
        r = [Qm.copy() for _ in M.jm]
        sm = np.cross(-d, UP)
        r = otoc(M, r, ['Hips'], Ro(sm, -16 + 3 * np.sin(a)))
        r = otoc(M, r, ['Neck'], Ro(sm, 12))
        for s_, up in (('Left', 62 + 8 * np.sin(a + 0.6)), ('Right', 48 + 10 * np.sin(a))):
            r = otoc(M, r, [s_ + 'UpLeg'], Ro(sm, up))
            r = otoc(M, r, [s_ + 'Leg'], Ro(sm, -72 + 10 * np.sin(a + 1)))
        km = c + UP * 0.9
        # kořen miminka: hrudník do bodu km
        V0, J0 = M.deformuj(r)
        kor = J0[0] + (km / kk * 1.0 - J0[M.ix['Spine1']])
        V1, J1 = M.deformuj(r, kor)
        r = ik(M, r, J1, 'Right', (hl + d * 0.95 - UP * 0.35 + st * 0.6) / kk, -UP)
        V1, J1 = M.deformuj(r, kor)
        r = ik(M, r, J1, 'Left', (hl + d * 1.0 + UP * 0.2 - st * 0.6) / kk, -UP)
        ks = dict(sukne=(0.05, 0.60, 0.3), tunika=(0.40, 0.875, 0.16), ramena=4.2, rukav=0.16, dlouhe=1, vlasy=6, vlas=1.6, vlasy_grav=1.2, srst=0)

        def pozadi(K0):
            # miminko kreslí stejné plátno: tělo, plena, čepička z vlásků
            Km = Kresba(Lm, r, d, W, H, 0, y0=(hl[1] - 13.2) / kk, x0=(hl @ d + 0.4) / kk, koren=kor)
            Km.Rm = r
            Km.P = K0.P
            Km.telo()
            Km.latka('helper-tights', 0.36, 0.56, 0.5)
            v = Lm.klid
            h = Lm.h(v[:, 1])
            B = Lm.body
            Km.kozich(B[h[B] > 0.968], 3.4, 1.0, grav=0.5, bok=0.6, podil=0.45)

        ks['pozadi'] = pozadi
        o.append(oblec(K, ks, mez=3.0))
    return dict(jm='narozeni', sn=o, w=W, h=H, zem=0, krok=0, doba=4.0)


def mezi_smer(a, b):
    from telo import mezi

    if a @ b < -0.999:
        return Ro(UP, 180)
    return mezi(a, b)


if __name__ == '__main__':
    out = sys.argv[1]
    jen = sys.argv[2].split(',') if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else list(V)
    nahled = sys.argv[sys.argv.index('--list') + 1] if '--list' in sys.argv else None
    try:
        M = json.load(open(f'{out}/postavy.json'))
    except FileNotFoundError:
        M = {}
    N = []
    for jm in jen:
        r = V[jm]()
        n = len(r['sn'])
        sl = min(n, max(1, 4096 // r['w']))
        rd = (n + sl - 1) // sl
        G = np.zeros((rd * r['h'], sl * r['w']), np.uint8)
        for i, m in enumerate(r['sn']):
            G[(i // sl) * r['h'] : (i // sl + 1) * r['h'], (i % sl) * r['w'] : (i % sl + 1) * r['w']] = m
        G = (np.round(G / 17) * 17).astype(np.uint8)  # 16 stupňů okraje: menší soubor
        rgba = np.dstack([np.full_like(G, 2), np.full_like(G, 12), np.full_like(G, 43), G])
        cv2.imwrite(f'{out}/{jm}.webp', rgba, [cv2.IMWRITE_WEBP_QUALITY, 101])
        M[jm] = dict(w=r['w'], h=r['h'], n=n, sl=sl, zem=r['zem'], krok=round(r['krok'], 1), doba=round(r['doba'], 2), **({'lano': r['lano']} if 'lano' in r else {}))
        print(jm, M[jm])
        N.append(np.hstack([255 - r['sn'][(k * n) // 3 if n > 2 else 0] for k in range(3)]))
    json.dump(M, open(f'{out}/postavy.json', 'w'), indent=0)
    if nahled:
        hh = max(a.shape[0] for a in N)
        N = [np.pad(a, ((hh - a.shape[0], 0), (0, 12)), constant_values=255) for a in N]
        rad, cur, w = [], [], 0
        for a in N:
            if w + a.shape[1] > 3800 and cur:
                rad.append(np.hstack(cur))
                cur, w = [], 0
            cur.append(a)
            w += a.shape[1]
        rad.append(np.hstack(cur))
        ww = max(a.shape[1] for a in rad)
        cv2.imwrite(nahled, np.vstack([np.pad(a, ((0, 10), (0, ww - a.shape[1])), constant_values=255) for a in rad]))

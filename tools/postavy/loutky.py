"""Loutky stínohry (3.2, F-SLU-10): z těla (telo.py) udělá obrys oblečené postavy – kožešina, vlasy, plnovous, sukně, rekvizity.
Kreslí se do velké masky (ss×) a zmenší, takže okraj je měkký a prameny srsti drží na těle i v pohybu (kořen = vrchol sítě)."""
import cv2
import numpy as np
from scipy.spatial.transform import Rotation

from telo import Pohyb, Prevod, Ro, Telo, _baze


def maska_ix(skupina):
    return _baze()['VG'][skupina]


def normaly(V, F4):
    a, b, c = V[F4[:, 0]], V[F4[:, 1]], V[F4[:, 2]]
    n = np.cross(b - a, c - a)
    N = np.zeros_like(V)
    for k in range(4):
        np.add.at(N, F4[:, k], n)
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-9)


class Platno:
    def __init__(self, W, H, ss=3):
        self.W, self.H, self.ss = W, H, ss
        self.m = np.zeros((H * ss, W * ss), np.uint8)

    def plochy(self, q, F, barva=255):
        p = np.round(q * self.ss * 16).astype(np.int32)
        for f in F:
            cv2.fillConvexPoly(self.m, p[f], barva, lineType=cv2.LINE_8, shift=4)

    def mnoho(self, b, barva=255):
        p = np.round(np.asarray(b, float) * self.ss * 16).astype(np.int32)
        cv2.fillPoly(self.m, [p], barva, lineType=cv2.LINE_8, shift=4)

    def cara(self, b, sirka, barva=255):
        p = np.round(np.asarray(b, float) * self.ss * 16).astype(np.int32)
        cv2.polylines(self.m, [p], False, barva, max(1, int(round(sirka * self.ss))), lineType=cv2.LINE_8, shift=4)

    def zuz(self, b, s0, s1, barva=255):
        """čára, která se zužuje z šířky s0 na s1"""
        b = np.asarray(b, float)
        n = len(b)
        for i in range(n - 1):
            s = s0 + (s1 - s0) * (i + 0.5) / (n - 1)
            self.cara(b[i : i + 2], s, barva)

    def elipsa(self, x, y, a, b, u=0, barva=255):
        s = self.ss
        cv2.ellipse(self.m, (int(x * s * 16), int(y * s * 16)), (int(a * s * 16), int(b * s * 16)), u, 0, 360, barva, -1, cv2.LINE_8, 4)

    def hotovo(self):
        return cv2.resize(self.m, (self.W, self.H), interpolation=cv2.INTER_AREA)


class Loutka:
    """telo = Telo; odev = seznam úprav; meritko = bodů na decimetr"""

    def __init__(self, telo, meritko, seed=1):
        self.t, self.s = telo, meritko
        b = _baze()
        self.rng = np.random.default_rng(seed)
        self.body = maska_ix('body')
        self.F = {g: np.array(b['F'], dtype=object)[b['G'][g]] for g in ('body', 'helper-tights', 'helper-skirt', 'helper-hair')}
        self.F = {g: np.array([list(f) + [f[-1]] * (4 - len(f)) for f in v]) for g, v in self.F.items()}
        self.klid = telo.V
        yb = self.klid[self.body][:, 1]
        self.y0, self.y1 = yb.min(), yb.max()
        self.nah = self.rng.random((len(self.klid), 4))

    def h(self, y):
        """výška v klidu 0 (chodidla) – 1 (temeno)"""
        return (y - self.y0) / (self.y1 - self.y0)

    def vyber(self, skup, od=0.0, do=1.0, x=99.0):
        """plochy skupiny, jejichž všechny vrcholy leží v klidu ve výšce od–do a do vzdálenosti x od osy"""
        f = self.F[skup]
        y, xx = self.h(self.klid[f][..., 1]), np.abs(self.klid[f][..., 0])
        return f[(y >= od).all(1) & (y <= do).all(1) & (xx <= x).all(1)]


def promitni(V, d, s, W, H, x0, y0, sklon=0.0):
    """boční pohled: osa x obrazu = směr d, y nahoru"""
    k = np.cross(d, [0, 1.0, 0])
    x = V @ d
    y = V[:, 1] + sklon * (V @ k)
    return np.stack([(x - x0) * s + W / 2, H - (y - y0) * s], 1)


def srst(P, q, Nq, ix, delka, sirka, nah, grav=0.9, bok=0.5):
    """prameny z vrcholů ix: q = body obrazu, Nq = normály promítnuté do obrazu"""
    for i in ix:
        r = nah[i]
        n = Nq[i] * bok + np.array([(r[0] - 0.5) * 0.5, grav])
        n = n / (np.linalg.norm(n) + 1e-9)
        l = delka * (0.55 + 0.7 * r[1])
        a = q[i]
        b = a + n * l * 0.55
        c = b + (n * 0.6 + np.array([(r[2] - 0.5) * 0.4, 0.8])) * l * 0.5
        P.zuz([a, b, c], sirka * (0.8 + 0.5 * r[3]), sirka * 0.3)


def smycka(poh, f0, per, n, mich=0.22):
    """n pozic jednoho kroku (f0 … f0 + per) se zavřenou smyčkou: konec se prolne do snímků před f0"""
    o = []
    for k in range(n):
        u = k / n
        f = f0 + u * per
        R, p = poh.svet(int(round(f)))
        w = max(0.0, (u - (1 - mich)) / mich)
        if w > 0:
            R2, p2 = poh.svet(int(round(f - per)))
            r1, r2 = Rotation.from_matrix(R), Rotation.from_matrix(R2)
            d = (r2 * r1.inv()).as_rotvec() * w
            R = (Rotation.from_rotvec(d) * r1).as_matrix()
        o.append((R, p, u))
    return o


def najdi_krok(poh, od, do, pmin, pmax, krok=4, rovne=0.9, celem=0.93):
    """nejlepší smyčka: malý rozdíl póz na začátku a konci, pohyb rovně. Vrátí (f0, perioda, směr, dráha v jednotkách BVH)"""
    od, do = int(od), int(min(do, poh.n - 1))
    fr = list(range(od, do, krok))
    P, Fa = [], []
    for f in fr:
        r, p = poh.svet(f)
        P.append(p)
        c = r[0] @ np.array([0, 0, 1.0])
        c[1] = 0
        Fa.append(c / (np.linalg.norm(c) + 1e-9))
    P = np.array(P)
    kor = P[:, 0].copy()
    best = None
    for a in range(len(fr)):
        for b in range(a + pmin // krok, min(len(fr), a + pmax // krok)):
            v = kor[b] - kor[a]
            v[1] = 0
            L = np.linalg.norm(v)
            if L < 1e-3:
                continue
            draha = np.linalg.norm(np.diff(kor[a : b + 1][:, [0, 2]], axis=0), axis=1).sum()
            if L / (draha + 1e-6) < rovne:
                continue
            if min(Fa[a] @ v, Fa[b] @ v, Fa[(a + b) // 2] @ v) / L < celem:
                continue
            q1, q2 = P[a] - P[a, 0], P[b] - P[b, 0]
            e = np.linalg.norm(q1 - q2, axis=1).mean() / 1.0
            if a > 1 and b + 1 < len(fr):
                e += 0.5 * np.linalg.norm((P[a] - P[a - 1]) - (P[b] - P[b - 1]), axis=1).mean()
            sk = e
            if best is None or sk < best[0]:
                best = (sk, fr[a], fr[b] - fr[a], v / L, L)
    return best


# ---------------------------------------------------------------- oblečení a kreslení jedné postavy
def telo_druh(druh, navic=(), rig='cmu_mb'):
    """tělo podle druhu: 'muz', 'zena', 'neandertalec', 'dite', 'stary', 'miminko'"""
    M = 'macrodetails/'
    Z = {
        'muz': [(M + 'caucasian-male-young', 1), (M + 'universal-male-young-averagemuscle-averageweight', 1)],
        'zena': [(M + 'caucasian-female-young', 1), (M + 'universal-female-young-averagemuscle-averageweight', 1)],
        'stary': [(M + 'caucasian-male-old', 1), (M + 'universal-male-old-averagemuscle-averageweight', 1)],
        'dite': [(M + 'caucasian-male-child', 1), (M + 'universal-male-child-averagemuscle-averageweight', 1)],
        'miminko': [(M + 'caucasian-male-baby', 1), (M + 'universal-male-baby-averagemuscle-maxweight', 1)],
        'neandertalec': [
            (M + 'caucasian-male-young', 1),
            (M + 'universal-male-young-maxmuscle-averageweight', 0.75),
            (M + 'universal-male-young-averagemuscle-averageweight', 0.25),
            ('torso/torso-scale-depth-incr', 0.7),
            ('torso/torso-scale-horiz-incr', 0.6),
            ('forehead/forehead-trans-backward', 1.0),
            ('nose/nose-volume-incr', 1.0),
            ('head/head-scale-depth-incr', 0.7),
        ],
    }[druh]
    return Telo(rig, list(Z) + list(navic))


class Kresba:
    """jedna poza postavy připravená ke kreslení"""

    def __init__(self, L, R, d, W, H, zem=8, sklon=0.0, ss=3, x0=None, y0=None, koren=None):
        self.L = L
        V, J = L.t.deformuj(R, koren)
        self.V, self.J = V, J
        self.d = d
        b = V[L.body]
        self.x0 = J[0] @ d if x0 is None else x0
        self.y0 = b[:, 1].min() if y0 is None else y0
        self.W, self.H, self.zem = W, H - zem, zem
        self.sklon = sklon
        self.P = Platno(W, H, ss)
        self.q = self.pr(V)
        self.N = None

    def pr(self, V):
        return promitni(V, self.d, self.L.s, self.W, self.H, self.x0, self.y0, self.sklon)

    def kloub(self, k):
        return self.pr(self.J[self.L.t.ix[k]][None])[0]

    def konec(self, k):
        i = self.L.t.ix[k]
        return self.pr((self.J[i] + self.Rm[i] @ (self.L.t.konce[i] - self.L.t.hlavy[i]))[None])[0]

    def normaly2(self):
        if self.N is None:
            n = normaly(self.V, self.L.F['body'])
            n2 = normaly(self.V, np.concatenate([self.L.F['helper-tights'], self.L.F['helper-skirt'], self.L.F['helper-hair']]))
            n[maska_ix('HelperGeometry')] = n2[maska_ix('HelperGeometry')]
            self.N3 = n
            self.N = np.stack([n @ self.d, -n[:, 1]], 1)
        return self.N

    def telo(self):
        self.P.plochy(self.q, self.L.F['body'])

    def latka(self, skup, od, do, nafouk=0.15, x=99):
        """plocha oblečení odsazená od těla o nafouk (dm)"""
        self.normaly2()
        f = self.L.vyber(skup, od, do, x)
        self.P.plochy(self.pr(self.V + self.N3 * nafouk), f)
        return np.unique(f)

    def kozich(self, ix, delka, sirka=1.6, grav=0.9, bok=0.5, podil=1.0):
        N = self.normaly2()
        ix = np.asarray(ix)
        if podil < 1:
            ix = ix[self.L.nah[ix, 0] < podil]
        srst(self.P, self.q, N, ix, delka, sirka, self.L.nah, grav, bok)

    # --- končetiny
    def casti(self, kosti, skup='body'):
        """plochy, které patří hlavně k daným kostem"""
        L = self.L
        w = L.t.W[:, [L.t.ix[k] for k in kosti if k in L.t.ix]].sum(1)
        f = L.F[skup]
        return f[(w[f] > 0.5).all(1)]


def ik(T, R, P, strana, cil, loket=None):
    """natočí paži a předloktí (strana 'Right' / 'Left') tak, aby ruka byla v bodě cil; loket = směr, kam má mířit loket"""
    a, b, c = T.ix[strana + 'Arm'], T.ix[strana + 'ForeArm'], T.ix[strana + 'Hand']
    S0, l1, l2 = P[a], np.linalg.norm(T.hlavy[b] - T.hlavy[a]), np.linalg.norm(T.hlavy[c] - T.hlavy[b])
    v = cil - S0
    D = min(np.linalg.norm(v), (l1 + l2) * 0.985)
    v = v / (np.linalg.norm(v) + 1e-9)
    h = np.array([0, -1.0, 0]) if loket is None else np.asarray(loket, float)
    h = h - v * (h @ v)
    h = h / (np.linalg.norm(h) + 1e-9)
    ca = np.clip((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1)
    E = S0 + v * l1 * ca + h * l1 * np.sqrt(1 - ca * ca)
    H = S0 + v * D
    from telo import mezi

    d1 = R[a] @ (T.hlavy[b] - T.hlavy[a])
    Q1 = mezi(d1, E - S0)
    Rb0 = Q1 @ R[b]
    Q2 = mezi(Rb0 @ (T.hlavy[c] - T.hlavy[b]), H - E)
    deti = [i for i in range(len(T.jm)) if _pod(T, i, b)]
    for i in deti:
        R[i] = Q2 @ Q1 @ R[i]
    R[a] = Q1 @ R[a]
    return R


def _pod(T, i, k):
    while i >= 0:
        if i == k:
            return True
        i = T.rod[i]
    return False


PRAVA_RUKA = ['RightArm', 'RightForeArm', 'RightHand', 'RightFingerBase', 'RightHandFinger1', 'RThumb']
LEVA_RUKA = [k.replace('Right', 'Left').replace('RThumb', 'LThumb') for k in PRAVA_RUKA]
PRAVA_NOHA = ['RightUpLeg', 'RightLeg', 'RightFoot', 'RightToeBase']
LEVA_NOHA = [k.replace('Right', 'Left') for k in PRAVA_NOHA]


def oblec(K, k, mez=2.0):
    """nakreslí oblečenou postavu jako vystřihovánku: bližší ruka a noha mají kolem sebe úzkou světlou mezeru.
    k = dict(tunika=(od, do), sukne=(od, do), rukav, kalhoty, boty, vlasy, vousy, srst, kapuce, …)"""
    L, P = K.L, K.P
    v = L.klid
    h = L.h(v[:, 1])
    B = L.body
    sr = k.get('srst', 0)
    N = K.normaly2()
    q0 = K.q

    def vrstvy(co, mezera):
        """co = [(plochy, odsazení od těla dm)]: nejdřív vymaže úzký lem kolem celku, pak ho vyplní"""
        co = [(f, K.pr(K.V + K.N3 * n) if n else q0) for f, n in co if len(f)]
        if mezera:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1), (0.7, 0.7), (-0.7, 0.7), (0.7, -0.7), (-0.7, -0.7)):
                for f, q in co:
                    P.plochy(q + np.array([dx, dy]) * mezera, f, 0)
        for f, q in co:
            P.plochy(q, f)

    def noha(kosti, mezera):
        co = [(K.casti(kosti), 0)]
        if k.get('kalhoty'):
            co.append((K.casti(kosti[:2], 'helper-tights'), k['kalhoty']))
        if k.get('boty'):
            g = K.casti([kosti[1]])
            g = g[(h[g] < k.get('boty_do', 0.12)).all(1)]
            co += [(K.casti(kosti[2:]), k['boty']), (g, k['boty'])]
        vrstvy(co, mezera)
        if sr and k.get('kalhoty'):
            K.kozich(np.unique(co[1][0]), sr * 0.5, 1.4, podil=0.5)
        if sr and k.get('boty'):
            K.kozich(np.unique(co[-1][0]), sr * 0.6, 1.5, podil=0.7)

    def ruka(kosti, mezera):
        drzi = (k.get('drzi') or {}).get('P' if kosti is PRAVA_RUKA else 'L')
        co = [(K.casti(kosti[:3] if drzi is not None else kosti), 0)]
        if k.get('rukav'):
            co.append((K.casti(kosti[:2], 'helper-tights'), k['rukav']))
        vrstvy(co, mezera)
        if drzi is not None:
            a, b = K.kloub('RightHand' if kosti is PRAVA_RUKA else 'LeftHand'), np.asarray(drzi, float)
            r = 0.46 * L.s
            P.cara([a, b], 0.62 * L.s)
            P.elipsa(b[0], b[1], r, r * 0.86, 20)
        if sr and k.get('rukav'):
            K.kozich(np.unique(co[1][0]), sr * 0.55, 1.4, podil=0.5)

    ruka(LEVA_RUKA, 0)
    noha(LEVA_NOHA, 0)
    if 'pozadi' in k:
        k['pozadi'](K)
    noha(PRAVA_NOHA, mez)
    P.plochy(q0, np.concatenate([K.casti([c for c in L.t.jm if c not in PRAVA_NOHA + LEVA_NOHA + PRAVA_RUKA + LEVA_RUKA])]))
    if 'sukne' in k:
        od, do, nf = k['sukne']
        a = K.latka('helper-skirt', od, do, nf)
        if sr:
            K.kozich(a, sr, 1.7, podil=0.85)
    if 'tunika' in k:
        od, do, nf = k['tunika']
        a = K.latka('helper-tights', od, do, nf, k.get('ramena', 2.3))
        if sr:
            K.kozich(a, sr, 1.7, podil=0.85)
    hz = B[(h[B] > 0.925) & (v[B][:, 2] < 0.95) | ((h[B] > 0.872) & (v[B][:, 2] < 0.15) & (np.abs(v[B][:, 0]) < 1.1))]
    if k.get('vlasy'):
        K.kozich(hz, k['vlasy'], k.get('vlas', 1.8), grav=k.get('vlasy_grav', 1.1), bok=0.5, podil=0.8)
    if k.get('dlouhe'):
        P.plochy(K.pr(K.V + K.N3 * 0.05), L.F['helper-hair'])
    if k.get('drdol'):
        t = q0[B[np.argmin(np.abs(h[B] - 0.955) + 3 * np.maximum(0, v[B][:, 2] + 0.2))]]
        P.elipsa(t[0] - 0.05 * L.s, t[1], k['drdol'] * L.s, k['drdol'] * L.s * 0.9)
    if k.get('kapuce'):
        f = L.F['body'][(h[L.F['body']] > 0.875).all(1)]
        g = f[(v[f][..., 2] < 1.05).all(1)]
        P.plochy(K.pr(K.V + K.N3 * k['kapuce']), g)
        lem = np.unique(g)
        lem = lem[(v[lem][:, 2] > 0.55)]
        K.kozich(lem, 7, 1.7, grav=0.25, bok=1.0, podil=0.9)
        K.kozich(np.unique(g), 4, 1.5, podil=0.5)
    if k.get('vousy'):
        vo = B[(h[B] > 0.868) & (h[B] < 0.905) & (v[B][:, 2] > 0.75) & (np.abs(v[B][:, 0]) < 0.75)]
        K.kozich(vo, k['vousy'], 1.7, grav=1.0, bok=0.45)
    if 'pred' in k:
        k['pred'](K)
    ruka(PRAVA_RUKA, mez)
    if 'navic' in k:
        k['navic'](K)
    return P.hotovo()


def ostep(K, a, b, hrot=True, sirka=2.4):
    """oštěp z bodu a do b (body obrazu) s kamenným hrotem u b, omotaným šlachou"""
    a, b = np.asarray(a, float), np.asarray(b, float)
    u = (b - a) / np.linalg.norm(b - a)
    n = np.array([-u[1], u[0]])
    K.P.zuz([a, (a + b) / 2, b], sirka * 0.8, sirka)
    if hrot:
        w = sirka * 2.0
        K.P.mnoho([b - u * w * 0.8 + n * w * 0.42, b + u * w * 1.2 + n * w * 1.0, b + u * w * 3.0 + n * w * 0.75, b + u * w * 5.6, b + u * w * 3.1 - n * w * 0.8, b + u * w * 1.3 - n * w * 0.95, b - u * w * 0.8 - n * w * 0.42])

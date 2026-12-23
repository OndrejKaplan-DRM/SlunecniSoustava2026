"""Ruce pro ilustrace (3.2): dlaň na skle (P16), ruce, které tvarují Věstonickou venuši (P01), prst (P15).
Síť MakeHuman (CC0) s kostrou prstů; póza = poloha a natočení dlaně + ohnutí každého prstu."""
import cv2
import numpy as np

from telo import Ro, Telo, _baze


def nk(v):
    return v / (np.linalg.norm(v) + 1e-12)


class Ruka:
    """strana 'R' / 'L'. Místní soustava dlaně: x = k palci, y = k prstům, z = z dlaně ven (kam dlaň „kouká“)."""

    def __init__(self, strana='R', morfy=(), delka_predlokti=1.0):
        self.s = strana
        self.T = Telo('default', morfy)
        T = self.T
        l = strana.lower()
        VG = _baze()['VG']
        j = lambda a: T.V[VG[f'joint-{l}-{a}']].mean(0)
        self.zap = j('hand')
        self.kl = [j(f'finger-{k}-1') for k in range(1, 6)]
        y = nk(self.kl[2] - self.zap)
        x = nk(self.kl[1] - self.kl[4])  # od malíčku k ukazováku = k palci
        x = nk(x - y * (x @ y))
        z = np.cross(x, y) if strana == 'R' else np.cross(y, x)
        # z má mířit z dlaně ven: palec v klidu leží na dlaňové straně
        pal = j('finger-1-4') - self.kl[1]
        if pal @ z < 0:
            z = -z
        self.B = np.stack([x, y, z], 1)  # sloupce = osy dlaně ve světě (klid)
        self.stred = (self.kl[2] + self.kl[3] + self.zap * 1.2) / 3.2
        # plochy: ruka a předloktí
        kost = [k for k in T.jm if k.endswith('.' + strana) and ('finger' in k or 'wrist' in k or 'metacarpal' in k or 'lowerarm' in k or 'hand' in k)]
        self.kosti = kost
        w = T.W[:, [T.ix[k] for k in kost]].sum(1)
        b = _baze()
        ix = b['G']['body']
        F = np.array([b['F'][i] for i in ix])
        ma = (w[F] > 0.5).all(1)
        self.F = F[ma]
        self.UV = b['VT'][np.array([b['FT'][i] for i in ix])[ma]]  # (ploch, 4, 2)

    def poza(self, M, p, prsty, palec=(0, 0, 0, 0), zapesti=(0, 0)):
        """M = otočení (místní osy dlaně → svět), p = poloha středu dlaně, prsty = 4× (rozevření°, ohyb1, ohyb2, ohyb3)
        pro ukazovák…malíček, palec = (opozice°, ohyb1, ohyb2, ohyb3), zapesti = ohyb předloktí (dozadu°, do strany°)"""
        T = self.T
        s = self.s
        G = np.eye(3)
        R = [np.eye(3) for _ in T.jm]
        x, y, z = self.B.T

        def pod(kost, Q):
            i0 = T.ix[kost]
            for i in range(len(T.jm)):
                k = i
                while k >= 0:
                    if k == i0:
                        R[i] = Q @ R[i]
                        break
                    k = T.rod[k]

        for f, (roz, a, b, c) in zip((2, 3, 4, 5), prsty):
            for n, uh in ((1, a), (2, b), (3, c)):
                k = f'finger{f}-{n}.{s}'
                i = T.ix[k]
                d = nk(R[i] @ (T.konce[i] - T.hlavy[i]))
                os = nk(np.cross(d, R[i] @ z))
                Q = Ro(os, uh)
                if n == 1 and roz:
                    Q = Q @ Ro(z, roz * (1 if s == 'R' else -1))
                pod(k, Q)
        op, a, b, c = palec
        k = f'finger1-1.{s}'
        pod(k, Ro(y, -op if s == 'R' else op))
        for n, uh in ((1, a), (2, b), (3, c)):
            k = f'finger1-{n}.{s}'
            i = T.ix[k]
            d = nk(R[i] @ (T.konce[i] - T.hlavy[i]))
            os = nk(np.cross(d, R[i] @ nk(z * 0.45 - x)))
            pod(k, Ro(os, uh))
        # předloktí: kosti nad zápěstím se otočí opačně
        kor = [k for k in T.jm if k.startswith('lowerarm') and k.endswith('.' + s)]
        Z = Ro(x, zapesti[0]) @ Ro(z, zapesti[1])
        for k in kor:
            R[T.ix[k]] = Z @ R[T.ix[k]]
        # polohy: zápěstí pevné, předloktí se skládá od něj zpátky
        P = np.zeros((len(T.jm), 3))
        rk = [i for i in range(len(T.jm))]
        hot = {}

        def pol(i):
            if i in hot:
                return hot[i]
            r = T.rod[i]
            k = T.jm[i]
            if k.startswith('wrist'):
                q = T.hlavy[i]
            elif k in kor:
                q = self.zap + Z @ (T.hlavy[i] - self.zap)
            elif r < 0 or k not in self.kosti:
                q = T.hlavy[i]
            else:
                q = pol(r) + R[r] @ (T.hlavy[i] - T.hlavy[r])
            hot[i] = q
            return q

        for i in rk:
            P[i] = pol(i)
        V = np.zeros_like(T.V)
        for i in rk:
            w = T.W[:, i]
            m = w > 0
            if m.any():
                V[m] += w[m, None] * ((T.V[m] - T.hlavy[i]) @ R[i].T + P[i])
        # do světa
        L = (V - self.stred) @ self.B  # místní souřadnice dlaně
        return L @ np.asarray(M).T + np.asarray(p)

    def sit(self, V):
        """(vrcholy, plochy) jen použitých vrcholů"""
        ix, inv = np.unique(self.F, return_inverse=True)
        return V[ix], inv.reshape(self.F.shape)


def osy(x, y):
    """matice s místní osou x a y dlaně v daných směrech světa (z = dlaň ven; pravá ruka: z = x × y, levá zrcadlově)"""
    y = nk(np.asarray(y, float))
    x = np.asarray(x, float)
    x = nk(x - y * (x @ y))
    return x, y


def nahled(site, W, H, oko, cil, fov, barvy, svetlo=(0.4, -0.6, 0.8), nahoru=(0, 0, 1)):
    """rychlý stínovaný náhled (malířův algoritmus): site = [(V, F)], z nahoru"""
    oko, cil = np.array(oko, float), np.array(cil, float)
    f = nk(cil - oko)
    r = nk(np.cross(f, nahoru))
    u = np.cross(r, f)
    k = H / 2 / np.tan(np.radians(fov / 2))
    im = np.full((H, W, 3), 245, np.uint8)
    pol = []
    l = nk(np.array(svetlo, float))
    for (V, F), b in zip(site, barvy):
        c = V - oko
        X = np.stack([c @ r, c @ u, c @ f], 1)
        q = np.stack([W / 2 + X[:, 0] / X[:, 2] * k, H / 2 - X[:, 1] / X[:, 2] * k], 1)
        n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
        n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
        ce = V[F].mean(1) - oko
        n = np.where((n * ce).sum(1, keepdims=True) > 0, -n, n)
        s = 0.35 + 0.65 * np.clip(n @ l, 0, 1)
        z = X[F][:, :, 2].mean(1)
        for i in range(len(F)):
            pol.append((z[i], q[F[i]], s[i], b))
    pol.sort(key=lambda a: -a[0])
    for z, q, s, b in pol:
        cv2.fillConvexPoly(im, np.round(q * 16).astype(np.int32), tuple(float(c * s) for c in b), cv2.LINE_AA, 4)
    return im


def natoc(strana, x, y):
    x, y = osy(x, y)
    z = np.cross(x, y) if strana == 'R' else np.cross(y, x)
    return np.stack([x, y, z], 1)

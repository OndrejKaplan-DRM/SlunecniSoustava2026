"""Zimní půlnoc za oknem (P02, P16; 3.2): z denního panoramatu Poly Haven „Snowy Hillside“ (A. Mischok, CC0) noční krajina.
python3 tools/ilustrace/noc.py <panorama 8k .hdr> <výstup .webp>
Den byl zatažený, světlo tedy skoro bez stínů: jas snímku ≈ odrazivost povrchu. Tu nasvítíme znovu – hvězdnou oblohou, okny
a lampami vesnice v údolí a světlem z okna, u kterého stojí posluchač. Oblohu vyřízneme (průhlednost), hvězdy počítá aplikace.
Výstup: panorama 5120 × 2560 oříznuté na výšky +62° až −90°, RGBA."""
import math
import os
import sys

import cv2
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from foto import LUM, rozmaz, ton  # noqa: E402

W, H = 5120, 2560
HORNI = 62.0


def r(e):
    return int((0.5 - e / 180) * H)


def s(a):
    return int((a / 360 + 0.5) * W)


def hladce(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def maska(b):
    """1 = země, 0 = nebe; ve větvích spojitě"""
    L = np.maximum(b @ LUM, 1e-3)
    l = np.log2(L)
    m = cv2.blur(l, (5, 5))
    T = cv2.blur(np.sqrt(np.maximum(cv2.blur(l * l, (5, 5)) - m * m, 0)), (5, 5))
    ref = cv2.resize(cv2.GaussianBlur(cv2.resize(l, (W // 16, H // 16), interpolation=cv2.INTER_AREA), (0, 0), 10), (W, H))
    z = ((T > 0.075) | (l < ref - 1.3)).astype(np.uint8)
    z = cv2.morphologyEx(z, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    z[r(2.5) :] = 1
    z[: r(60)] = 0
    _, lab = cv2.connectedComponents(z, connectivity=8)
    z = (lab == lab[r(0), W // 2]).astype(np.uint8)
    z = cv2.morphologyEx(z, cv2.MORPH_CLOSE, np.ones((13, 13), np.uint8))
    # kopce v otevřeném výhledu: jen souvislá země odspodu, bez utržených okrajů mraků
    for x in range(s(-19), s(141)):
        q = z[: r(2.5), x]
        k = len(q) - 1
        while k > 0 and q[k]:
            k -= 1
        # maska kresby je o pár bodů širší: dolů až tam, kde jas opravdu klesne pod jas nebe
        S0 = np.median(L[max(0, k - 34) : max(1, k - 8), max(0, x - 3) : x + 4])
        j = k
        while j < len(q) - 6 and j < k + 70 and not np.all(L[j : j + 3, max(0, x - 1) : x + 2].mean(1) < 0.74 * S0):
            j += 1
        q[: j if j < k + 70 else k] = 0
    vrch = np.array([int(np.argmax(z[:, x] > 0)) for x in range(s(-19), s(141))], np.float32)
    klid = cv2.medianBlur(vrch.reshape(1, -1), 5).ravel()
    for x, y in zip(range(s(-19), s(141)), klid):
        y = max(int(y) + 1, r(4.95)) if x < s(41.5) else int(y) + 1  # nad levým hřebenem visel cár mraku
        z[:y, x] = 0
        z[y:, x] = 1
    # koruny stromů: co má jas oblohy za nimi, je mezera ve větvích
    vaha = (1 - z).astype(np.float32)
    vaha[r(3) :] = 0
    S = np.exp2(rozmaz(l * vaha, 90) / np.maximum(rozmaz(vaha, 90), 1e-3))
    ven = np.ones(W, bool)
    ven[s(-19) : s(141)] = False
    mez = 1 - hladce(np.abs(L - S) / S, 0.10, 0.42)
    vys = hladce((0.5 - (np.arange(H) + 0.5) / H) * 180, 4.5, 9)[:, None]
    A = z.astype(np.float32) * (1 - mez * vys * ven[None])
    return cv2.GaussianBlur(A, (0, 0), 0.7)


def vesnice(b, A, rr):
    """okna a lampy: stěny pozná podle tmavé plochy pod zasněženou střechou"""
    L = b @ LUM
    snih = np.median(L[r(-12) : r(-20)])
    st = cv2.boxFilter(L, -1, (3, 3))
    zed = np.zeros((H, W), bool)
    for d in range(4, 13, 2):
        zed |= np.roll(st, d, 0) > 0.62 * snih
    zed &= (st < 0.40 * snih) & (st > 0.03 * snih)
    zed[: r(1.8)] = False
    zed[r(-7.8) :] = False
    zed[:, : s(4)] = False
    zed[:, s(121) :] = False
    zed = cv2.erode(zed.astype(np.uint8), np.ones((3, 4), np.uint8)) > 0
    Y, X = np.nonzero(zed)
    I = np.zeros((H, W, 3), np.float32)
    print('stěn', len(Y))
    vol = np.ones((H, W), np.uint8)
    n = 0
    for k in rr.permutation(len(Y)):
        y, x = Y[k], X[k]
        if not vol[y, x]:
            continue
        cv2.circle(vol, (int(x), int(y)), 11, 0, -1)
        teplo = [np.array((1.0, 0.56, 0.20)), np.array((1.0, 0.66, 0.32)), np.array((1.0, 0.76, 0.48)), np.array((0.72, 0.80, 1.0))][rr.choice(4, p=[0.42, 0.33, 0.19, 0.06])]
        v = 2 if y < r(-1.5) else 3
        for i in range(rr.choice([1, 2, 2, 3])):
            xx = x + i * (v + 3)
            if xx < W - 4 and zed[y, min(W - 1, xx)]:
                I[y - v // 2 : y + v - v // 2 + 1, xx : xx + v] = teplo * rr.uniform(1.3, 3.8)
        n += 1
        if n >= 74:
            break
    lampy = np.zeros((H, W, 3), np.float32)
    m = 0
    while m < 34:
        a, e = rr.uniform(6, 118), rr.uniform(-4.6, 0.6)
        y, x = r(e), s(a)
        if L[y, x] > 0.75 * snih and A[y, x] > 0.9:
            lampy[y - 9 : y - 7, x : x + 2] = np.array((1.0, 0.60, 0.26)) * rr.uniform(5, 11)
            m += 1
    return I + lampy, lampy


def svetlo_okna(az0):
    """teplé světlo z okna za posluchačem na sněhu před ním: obdélník s křížem, rozbíhá se a slábne"""
    e = np.radians((0.5 - (np.arange(H) + 0.5) / H) * 180)[:, None]
    a = np.radians(((np.arange(W) + 0.5) / W - 0.5) * 360 - az0)[None]
    dolu = np.maximum(np.tan(np.maximum(-e, 1e-3)), 1e-3)
    d = np.minimum(1.55 / dolu, 60)  # vzdálenost na zemi (oko 1,55 m)
    x, y = d * np.sin(a), d * np.cos(a)
    # okno 1,2 × 1,3 m, lampa 2,2 m za ním: světlo dopadá od 1,3 m
    k = (y + 2.2) / 2.2
    u, v = x / k / 0.62, (y - 0.9) / 3.6
    mek = 0.05 + 0.045 * np.maximum(y, 0)
    o = hladce(1 - np.abs(u), -mek, mek) * hladce(v, -0.02, 0.10) * (1 - hladce(v, 0.72, 1.12))
    kriz = np.minimum(hladce(np.abs(u), 0.035, 0.035 + mek * 0.9), hladce(np.abs(v - 0.40), 0.018, 0.02 + mek * 0.5))
    return (o * (0.35 + 0.65 * kriz) / (1 + 0.16 * np.maximum(y, 0) ** 1.6)).astype(np.float32) * (y > 0)


def snih_zblizka(N=2048, vel=4.0):
    """periodický kus sněhu vel × vel m: hrbolky podle mocninného spektra, stínované šikmým světlem"""
    r_ = np.random.default_rng(5)
    f = np.hypot(np.fft.fftfreq(N)[:, None], np.fft.fftfreq(N)[None]) * N / vel  # vlnových čísel na metr
    S = np.where(f > 0, 1 / (1 + (f / 1.6) ** 2) ** 1.05, 0) * np.exp(-((f / 90) ** 2))
    h = np.fft.ifft2(np.fft.fft2(r_.normal(size=(N, N))) * S).real
    gx, gy = np.roll(h, -1, 1) - np.roll(h, 1, 1), np.roll(h, -1, 0) - np.roll(h, 1, 0)
    st = gx * 0.8 + gy * 0.6
    st = st / st.std()
    v = 0.80 * (1 + 0.075 * st + 0.05 * h / h.std())
    return np.repeat(np.clip(v, 0.35, 1.05).astype(np.float32)[..., None], 3, -1) * np.array((0.985, 1.0, 1.02), np.float32)


def pod_nohama(alb):
    """pod stativem má panorama rozmazané kruhy: nahradit čistým sněhem v rovině země"""
    vy, vel = 1.55, 4.0
    e = np.radians((0.5 - (np.arange(H) + 0.5) / H) * 180)[:, None]
    a = np.radians(((np.arange(W) + 0.5) / W - 0.5) * 360)[None]
    od = r(-14)
    d = vy / np.tan(np.maximum(-e[od:], 1e-3))
    P = snih_zblizka(2048, vel)
    N = P.shape[0]
    P = np.pad(P, ((0, 1), (0, 1), (0, 0)), mode='wrap')
    zb = lambda q: ((q / vel) % 1.0 * N).astype(np.float32)  # noqa: E731
    Q = cv2.remap(P, zb(d * np.sin(a)), zb(d * np.cos(a)), cv2.INTER_LINEAR)
    sp = np.degrees(a)
    spatne = np.maximum(hladce(sp, 132, 158), 1 - hladce(sp, -112, -86))
    el = np.degrees(e[od:])
    m = np.maximum(1 - hladce(el, -52, -38), spatne * (1 - hladce(el, -27, -15)))[..., None].astype(np.float32)
    alb[od:] = alb[od:] * (1 - m) + Q * m
    return alb


def main(zdroj, vystup, az_okna=60.0):
    a = cv2.imread(zdroj, cv2.IMREAD_ANYDEPTH | cv2.IMREAD_COLOR)[..., ::-1]
    b = cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32)
    del a
    A = maska(b)
    L = b @ LUM
    snih = np.median(L[r(-12) : r(-20)])
    # odrazivost: jas dne dělený osvětlením (hladká složka na sněhu v popředí), sníh asi 0,85
    osv = rozmaz(np.clip(L, 0.35 * snih, 1.4 * snih), 420)
    alb = np.clip(b / np.maximum(osv, 0.3 * snih)[..., None] * 0.82, 0, 1.15)
    alb = pod_nohama(alb)
    alb = 0.35 * (alb @ LUM)[..., None] + 0.65 * alb  # skoro bez barev: potmě oko barvy nevidí
    rr = np.random.default_rng(21)
    zdr, lampy = vesnice(b, A, rr)
    noc = np.array((0.30, 0.44, 0.80), np.float32) * 0.050
    # záře vesnice: měkké světlo na sněhu a stráních kolem
    zv = rozmaz(zdr, 26) * 0.9 + rozmaz(zdr, 90) * 1.9 + rozmaz(zdr, 330) * 2.6
    zl = cv2.GaussianBlur(lampy, (0, 0), 7) * 3.0
    okno = svetlo_okna(az_okna)[..., None] * np.array((1.0, 0.60, 0.27), np.float32) * 0.62
    e = (0.5 - (np.arange(H) + 0.5) / H) * 180
    dal = (1 - hladce(np.abs(e + 1.5), 0, 9))[:, None, None]  # opar v údolí
    v = alb * (noc + zv + zl + okno) + zdr
    v += dal * (np.array((0.30, 0.42, 0.72), np.float32) * 0.006 + rozmaz(zdr, 120) * 0.30)
    v = v + cv2.GaussianBlur(zdr, (0, 0), 2.2) * 0.6 + cv2.GaussianBlur(zdr, (0, 0), 11) * 0.5
    o = ton(v[r(HORNI) :], 1.55, 1.22, 1.10, 0.06)
    A = A[r(HORNI) :]
    g = np.dstack([np.clip(o, 0, 1), A])
    g = (g * 255 + 0.5).astype(np.uint8)
    from PIL import Image

    Image.fromarray(g, 'RGBA').save(vystup, quality=82, method=6, alpha_quality=88)
    print(vystup, g.shape, os.path.getsize(vystup))


if __name__ == '__main__':
    main(*sys.argv[1:3])

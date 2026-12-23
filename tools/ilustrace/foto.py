"""Skutečné snímky k příběhům (3.2): výřezy z panoramat Poly Haven (CC0, HDR 16k) a snímky ESA/Webb a ESO (CC BY 4.0).
python3 tools/ilustrace/foto.py <složka se zdroji> <výstupní složka> [jméno …]
Zdroje: <složka>/<panorama>.hdr z api.polyhaven.com (16k, pro okna P01 a P15 stačí 8k), <složka>/<id>.jpg z cdn.esawebb.org a cdn.eso.org (large).
HDR čte hdrcrop.c (jen potřebný obdélník), tónování je AgX s místním kontrastem a září kolem Slunce."""
import math
import os
import subprocess
import sys

import cv2
import numpy as np

TADY = os.path.dirname(os.path.abspath(__file__))
M = np.array([[0.842479062253094, 0.0423282422610123, 0.0423756549057051], [0.0784335999999992, 0.878468636469772, 0.0784336], [0.0792237451477643, 0.0791661274605434, 0.879142973793104]], np.float32)
MI, LUM = np.linalg.inv(M), np.array([0.2126, 0.7152, 0.0722], np.float32)


def rozmaz(a, s):
    k, (h, w) = max(1, int(s / 4)), a.shape[:2]
    b = cv2.resize(a, (w // k, h // k), interpolation=cv2.INTER_AREA) if k > 1 else a
    b = cv2.GaussianBlur(b, (0, 0), s / k)
    return cv2.resize(b, (w, h), interpolation=cv2.INTER_LINEAR) if k > 1 else b


def agx(x):
    v = np.clip((np.log2(np.maximum(x @ M, 1e-10)) + 12.47393) / 16.5, 0, 1)
    v2 = v * v
    v4 = v2 * v2
    return np.clip(15.5 * v4 * v2 - 40.14 * v4 * v + 31.96 * v4 - 6.868 * v2 * v + 0.4298 * v2 + 0.1191 * v - 0.00232, 0, 1)


def ton(v, ev=0.0, sat=1.15, kon=1.08, zar=0.10, strop=60, teplo=(1, 1, 1), lok=0.35):
    """HDR RGB → sRGB 0–1"""
    v = np.clip(v, 0, None) * (2.0**ev) * np.array(teplo, np.float32)
    h, W = np.minimum(v, strop), v.shape[1]
    b = sum(rozmaz(h, W * s) * g for s, g in ((0.004, 0.45), (0.018, 0.30), (0.07, 0.25)))
    v = h * (1 - zar) + b * zar
    L = np.log2(np.maximum(v @ LUM, 1e-4))
    B = rozmaz(L, W * 0.03)
    v = v * (2.0 ** ((L - B) * lok * np.clip(1.6 - np.abs(B) * 0.25, 0, 1)))[..., None]
    o = np.clip(agx(v) @ MI, 0, 1)
    l = (o @ LUM)[..., None]
    return np.clip(0.42 + (l + (o - l) * sat - 0.42) * kon, 0, 1)


def pano(zdroj, az, el, fov, W, H, naklon=0.0):
    """pohled kamery do panoramatu HDR (lineární RGB)"""
    b = '/tmp/hdrcrop'
    if not os.path.exists(b):
        subprocess.run(['gcc', '-O3', '-march=native', '-o', b, os.path.join(TADY, 'hdrcrop.c'), '-lm'], check=True)
    pw, ph = map(int, subprocess.run([b, zdroj, '0', '-1', '0', '0', '-'], capture_output=True, text=True, check=True).stdout.split())
    f = W / 2 / math.tan(math.radians(fov) / 2)
    x, y = np.meshgrid(np.arange(W, dtype=np.float32) - (W - 1) / 2, np.arange(H, dtype=np.float32) - (H - 1) / 2)
    a, e, z = math.radians(naklon), math.radians(el), math.radians(az)
    x, y = x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)
    dy, dz = -y * math.cos(e) + f * math.sin(e), f * math.cos(e) + y * math.sin(e)
    mx = ((np.arctan2(x, dz) + z) / (2 * math.pi) + 0.5) * pw - 0.5
    my = (0.5 - np.arcsin(dy / np.sqrt(x * x + dy * dy + dz * dz)) / math.pi) * ph - 0.5
    c0, c1, r0, r1 = int(mx.min()) - 4, int(mx.max()) + 6, max(0, int(my.min()) - 4), min(ph, int(my.max()) + 6)
    raw = '/tmp/pano.raw'
    subprocess.run([b, zdroj, str(r0), str(r1), str(c0), str(c1), raw], check=True, stdout=subprocess.DEVNULL)
    A = np.fromfile(raw, np.float32).reshape(r1 - r0, c1 - c0, 3)
    os.remove(raw)
    m = max(1.0, (c1 - c0) / W)  # zmenšení: napřed rozmazat, ať se netřpytí
    if m > 1.4:
        A = cv2.GaussianBlur(A, (0, 0), 0.42 * m)
    return np.clip(cv2.remap(A, mx - c0, my - r0, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), 0, None)


def snimek(cesta, x0, y0, x1, y1, W, zmensi=1):
    """výřez fotografie (podíly 0–1) na šířku W; RGB 0–1"""
    a = cv2.imread(cesta, {1: cv2.IMREAD_COLOR, 2: cv2.IMREAD_REDUCED_COLOR_2, 4: cv2.IMREAD_REDUCED_COLOR_4}[zmensi])
    h, w = a.shape[:2]
    a = a[int(y0 * h) : int(y1 * h), int(x0 * w) : int(x1 * w)]
    return cv2.resize(a, (W, round(W * a.shape[0] / a.shape[1])), interpolation=cv2.INTER_AREA)[..., ::-1].astype(np.float32) / 255


def zmizi(a, cx=0.5, cy=0.5, r0=0.36, r1=0.5, tma=(4, 4, 10)):
    """okraje snímku ztmavit do prostoru, aby na černém pozadí nebyl vidět rám"""
    h, w = a.shape[:2]
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.maximum(np.abs(x / w - cx), np.abs(y / h - cy))
    m = 1 - np.clip((d - r0) / (r1 - r0), 0, 1)
    m = (m * m * (3 - 2 * m))[..., None]
    return a * m + np.array(tma, np.float32) / 255 * (1 - m)


Z = '.'
z = lambda n: os.path.join(Z, n)


G = (0.49294, 0.50062)  # JADES-GS-z14-0 ve snímku eso2507a (žlutooranžová tečka vedle modravé galaxie v popředí)


def pole(okoli):
    """Pole kolem JADES-GS-z14-0 bez vyznačeného čtverce a čar k okénku (změřené v obraze, zahlazené); okoli = přiblížení"""
    r = 1 if okoli else 2
    a = cv2.imread(z('eso2507a.jpg'), {1: cv2.IMREAD_COLOR, 2: cv2.IMREAD_REDUCED_COLOR_2}[r])
    h, w = a.shape[:2]
    s = w / 4872
    m = np.zeros((h, w), np.uint8)
    b = lambda x, y: (round(x * s), round(y * s))
    c = [(0.4872 * 4872 - 60 + x / 5, 0.5085 * 2284 - 60 + y / 5) for x, y in ((420, 97), (555, 207), (448, 338), (312, 227))]
    for i in range(4):
        cv2.line(m, b(*c[i]), b(*c[(i + 1) % 4]), 255, round(5 * s + 2))
    for (x, y), k, q in ((c[0], -0.64705, 2670.10), (c[2], 0.64553, -382.36)):
        cv2.line(m, b(x, y), b(0.688 * 4872, k * 0.688 * 4872 + q), 255, round(5 * s + 3))
    if okoli:
        x0, y0 = round(G[0] * w) - 620, round(G[1] * h) - 340
        a, m = a[y0 : y0 + 700, x0 : x0 + 1120], m[y0 : y0 + 700, x0 : x0 + 1120]
        a = cv2.inpaint(a, m, 7, cv2.INPAINT_TELEA)
        print('galaxie v podílu obrazu', 620 / 1120, 340 / 700)
        return cv2.resize(a, (1680, 1050), interpolation=cv2.INTER_LANCZOS4)[..., ::-1].astype(np.float32) / 255
    a = cv2.inpaint(a[:, : int(w * 0.684)], m[:, : int(w * 0.684)], 5, cv2.INPAINT_TELEA)
    print('galaxie v podílu obrazu', G[0] * w / a.shape[1], G[1])
    return cv2.resize(a, (2400, round(2400 * h / a.shape[1])), interpolation=cv2.INTER_AREA)[..., ::-1].astype(np.float32) / 255


def cmb(W=1600, H=900, fov=70, surove=False):
    """reliktní záření: skutečná mapa WMAP po 9 letech měření (ILC, NASA LAMBDA), výřez oblohy mimo Mléčnou dráhu"""
    import healpy as hp

    m = hp.smoothing(hp.read_map(z('ilc.fits'), field=0), fwhm=math.radians(0.6))
    x, y = np.meshgrid((np.arange(W) - W / 2) / (W / 2) * math.tan(math.radians(fov / 2)), (H / 2 - np.arange(H)) / (W / 2) * math.tan(math.radians(fov / 2)))
    e = math.radians(50)  # střed výřezu 50° nad rovinou Galaxie
    v = np.stack([math.cos(e) - y * math.sin(e), x, math.sin(e) + y * math.cos(e)], -1)
    v /= np.linalg.norm(v, axis=-1, keepdims=True)
    t = hp.get_interp_val(m, np.arccos(v[..., 2]), np.arctan2(v[..., 1], v[..., 0]))
    t = np.clip((t - t.mean()) / t.std() / 2.6 * 0.5 + 0.5, 0, 1)[..., None]
    if surove:
        return t
    a, b, c = np.array([0.05, 0.16, 0.42]), np.array([0.62, 0.78, 0.86]), np.array([1.0, 0.62, 0.26])
    return np.where(t < 0.5, a + (b - a) * t * 2, b + (c - b) * (t * 2 - 1)).astype(np.float32)


def zar():
    """tytéž skvrny reliktního záření v barvách žáru (pec prvních minut)"""
    t = cmb(1200, 675, 46, True)
    a, b, c = np.array([0.72, 0.22, 0.05]), np.array([1.0, 0.62, 0.30]), np.array([1.0, 0.95, 0.86])
    return np.where(t < 0.5, a + (b - a) * t * 2, b + (c - b) * (t * 2 - 1)).astype(np.float32)


def vlocky():
    """dvanáct sněhových vloček Wilsona Bentleyho (fotografie z roku 1902, volné dílo): průhledné pozadí, list 6 × 2"""
    a = cv2.imread(z('bentley.jpg'), cv2.IMREAD_GRAYSCALE).astype(np.float32) / 255
    h, w = a.shape
    S = [(0.123, 0.0945), (0.4915, 0.0965), (0.857, 0.0945), (0.123, 0.3625), (0.497, 0.3615), (0.862, 0.3635), (0.123, 0.6275), (0.497, 0.6255), (0.862, 0.6225), (0.130, 0.8935), (0.497, 0.8845), (0.862, 0.8855)]
    r, v = 158, 220
    O = np.zeros((2 * v, 6 * v, 4), np.uint8)
    for i, (x, y) in enumerate(S):
        cx, cy = x * w, y * h
        M = np.array([[2 * r / v, 0, cx - r], [0, 2 * r / v, cy - r]], np.float32)
        c = cv2.warpAffine(a, M, (v, v), flags=cv2.INTER_AREA | cv2.WARP_INVERSE_MAP, borderValue=0)
        yy, xx = np.mgrid[0:v, 0:v]
        d = np.hypot(xx - v / 2, yy - v / 2) / (v / 2)
        n = np.zeros((v, v), np.uint8)
        b = (cv2.GaussianBlur(c, (0, 0), 1.0) > 0.23).astype(np.uint8)
        k, l, st, _ = cv2.connectedComponentsWithStats(b, connectivity=8)
        j = l[v // 2 - 6 : v // 2 + 6, v // 2 - 6 : v // 2 + 6].ravel()
        j = np.bincount(j[j > 0]).argmax() if (j > 0).any() else 1 + st[1:, 4].argmax()
        n[l == j] = 1  # jen vločka, bez čísla a rámečku
        n = cv2.morphologyEx(n, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
        al = cv2.GaussianBlur(n.astype(np.float32), (0, 0), 0.8) * (d < 1.0) * np.clip(0.30 + 0.85 * c, 0, 1)
        q = O[(i // 6) * v : (i // 6 + 1) * v, (i % 6) * v : (i % 6 + 1) * v]
        q[..., :3] = (np.clip(0.72 + 0.5 * c, 0, 1)[..., None] * np.array([1.0, 0.985, 0.96]) * 255).astype(np.uint8)
        q[..., 3] = (np.clip(al, 0, 1) * 255).astype(np.uint8)
    return O


def rok(v=200, H=1000):
    """dvanáct měsíců vesmíru jako dvanáct oken: sloupce ze skutečných snímků (dist/sky, viz zdroje/OBLOHA.md) a z desek P14 a P15"""
    D = os.path.join(TADY, '..', '..', 'dist')
    S = [  # soubor, střed výřezu (podíl), výška výřezu (podíl výšky)
        ('obr/p14_cmb', 0.40, 0.5, 0.75),
        ('obr/p14_pole', 0.90, 0.46, 0.42),
        ('sky/tykadla_1', 0.5, 0.5, 0.95),
        ('sky/m51_1', 0.47, 0.5, 0.95),
        ('sky/m104_1', 0.5, 0.47, 0.80),
        ('sky/orli_1', 0.42, 0.52, 0.98),
        ('obr/p14_casa', 0.62, 0.40, 0.55),
        ('obr/p14_mracno', 0.60, 0.5, 0.98),
        ('obr/p15_voda', 0.52, 0.5, 0.60),
        ('obr/p15_sinice', 0.56, 0.42, 0.98),
        ('obr/p15_bunka', 0.52, 0.5, 0.80),
        ('obr/p14_zima', 0.36, 0.52, 0.86),
    ]
    O = np.zeros((H, v * len(S), 3), np.float32)
    for i, (f, x, y, q) in enumerate(S):
        a = cv2.imread(os.path.join(D, f + '.webp'), cv2.IMREAD_UNCHANGED).astype(np.float32)
        if a.shape[2] == 4:
            a = a[..., :3] * (a[..., 3:] / 255) + np.array([92, 84, 14], np.float32) * (1 - a[..., 3:] / 255)
        if i == 0:  # leden: žhavý začátek, stejné skvrny v barvách ohně
            t = np.clip(a[..., 2:] / 255 * 1.25 - 0.1, 0, 1)
            a = np.concatenate([40 + 190 * t**3, 70 + 175 * t**1.4, 190 + 65 * t**0.5], -1)
        h, w = a.shape[:2]
        k = q * h / H  # bodů snímku na bod okna
        M = np.array([[k, 0, x * w - k * v / 2], [0, k, y * h - k * H / 2]], np.float32)
        a = cv2.GaussianBlur(a, (0, 0), 0.4 * k) if k > 1.3 else a
        O[:, i * v : (i + 1) * v] = cv2.warpAffine(a, M, (v, H), flags=cv2.INTER_LINEAR | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)
    return (O[..., ::-1] / 255).astype(np.float32)


def bez_dratu(a, oblasti, n=13):
    """tenké tmavé dráty a stožáry na jasné obloze: morfologické uzavření jen v zadaných obdélnících (podíly x0, y0, x1, y1)"""
    h, w = a.shape[:2]
    b = rozmaz(cv2.morphologyEx(a.astype(np.float32), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))), 4.0)
    L, Lb = a @ LUM, b @ LUM
    rozd = np.clip((Lb - L) / np.maximum(Lb, 1e-4), 0, 1)
    m = np.clip((rozd - 0.0015) / 0.006, 0, 1)
    k = np.zeros((h, w), np.float32)
    for x0, y0, x1, y1 in oblasti:
        k[int(y0 * h) : int(y1 * h), int(x0 * w) : int(x1 * w)] = 1
    m = cv2.GaussianBlur(cv2.dilate(m.astype(np.float32), np.ones((3, 3))), (0, 0), 1.4) * cv2.GaussianBlur(k, (0, 0), 7)
    return a * (1 - m[..., None]) + b * m[..., None]


def svit():
    """okno P01: květnové svítání nad zlatou loukou v mlze (Spruit Sunrise, G. Zaal); dráty vedení pryč"""
    a = pano(z('spruit_sunrise.8k.hdr'), 28, 5.5, 74, 2000, 1300)
    return ton(bez_dratu(a, [(0.43, 0, 1, 0.41), (0.66, 0.40, 0.73, 0.47), (0.73, 0.40, 0.885, 0.505), (0.972, 0.40, 1, 0.49), (0.512, 0.40, 0.66, 0.605)]), -0.75, sat=1.2, zar=0.13)


def slunce_sdo(W=1100):
    """dnešní Slunce ze sondy SDO (AIA 171 Å, sdo.gsfc.nasa.gov/assets/img/latest): bez vloženého data, koróna do ztracena;
    poloměr kotouče = 0,4004 šířky obrazu"""
    a = cv2.imread(z('sdo_aia171_20261223.jpg'))
    h, w = a.shape[:2]
    # nápis s datem vlevo dole: řádky nad ním, rozmazané
    y0, x1 = int(h * 0.957), int(w * 0.62)
    pas = cv2.GaussianBlur(a[2 * y0 - h : y0, :x1][::-1], (0, 0), 9)
    a[y0:, :x1] = pas[: h - y0]
    c, r = (w - 1) / 2, 0.3968 * w
    q = r / 0.4004 / 2
    a = a[int(c - q) : int(c + q) + 1, int(c - q) : int(c + q) + 1].astype(np.float32) / 255
    n = a.shape[0]
    y, x = np.mgrid[0:n, 0:n].astype(np.float32)
    d = np.hypot(x - n / 2, y - n / 2) / (0.4004 * n)
    f = np.clip((1.245 - d) / 0.16, 0, 1)
    a *= (f * f * (3 - 2 * f))[..., None]
    return (cv2.resize(a, (W, W), interpolation=cv2.INTER_AREA) * 255 + 0.5).astype(np.uint8)


def svit_noc():
    """tatáž louka o půlnoci: jas svítání vydělený, zbyde kresba krajiny; obloha a hvězdy se dokreslí v aplikaci (alfa = země)"""
    a = bez_dratu(pano(z('spruit_sunrise.8k.hdr'), 28, 5.5, 74, 2000, 1300), [(0.43, 0, 1, 0.41), (0.66, 0.40, 0.73, 0.47), (0.73, 0.40, 0.885, 0.505), (0.972, 0.40, 1, 0.49), (0.512, 0.40, 0.66, 0.605)])
    l = np.log2(np.maximum(a @ LUM, 1e-4))
    h, w = l.shape
    l = np.minimum(l, np.percentile(l[: int(0.3 * h)], 60) + 0.35)  # Slunce a jeho záře pryč
    y = (np.arange(h) / h)[:, None]
    # nebe: hladké a jasné; odhad pozadí = velký rozmaz jen přes horní část
    v = np.clip((0.40 - y) / 0.02, 0, 1) * np.ones((1, w))
    poz = cv2.GaussianBlur(cv2.dilate(l.astype(np.float32), np.ones((61, 61), np.uint8)), (0, 0), 24)
    zem = np.clip((poz - l - 0.10) / 0.42, 0, 1)
    p = np.clip((y - 0.47) / 0.19, 0, 1)  # v mezeře mezi stromy přechází nebe do mlhy pozvolna, bez vodorovné hrany
    zem = np.maximum(zem, p * p * (3 - 2 * p))
    zem = cv2.GaussianBlur(zem.astype(np.float32), (0, 0), 0.8)
    m = rozmaz(l.astype(np.float32), 70)
    k = np.exp2((l - m) * 0.85)
    barva = np.array((0.30, 0.44, 0.80), np.float32)
    o = 0.030 * k[..., None] * barva * (0.75 + 0.5 * np.clip((y - 0.5) / 0.4, 0, 1))[..., None]
    o = ton(o.astype(np.float32), 0.9, 1.15, 1.05, 0.04)
    return (np.dstack([o[..., ::-1], zem]) * 255 + 0.5).clip(0, 255).astype(np.uint8)


def jaro():
    """okno P15: jarní ráno, louka, smrky a modré nebe (Immenstädter Horn, A. Mischok); trávu do svěží zelené"""
    o = ton(pano(z('immenstadter_horn.8k.hdr'), -128, 14, 78, 2000, 1300), 0.55, sat=1.12, zar=0.07)
    hsv = cv2.cvtColor(o.astype(np.float32), cv2.COLOR_RGB2HSV)
    H_, S_, V_ = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    tr = np.clip(1.5 - np.abs(H_ - 62) / 30, 0, 1) * np.clip((S_ - 0.10) / 0.12, 0, 1) * np.clip(0.25 + (V_ - 0.34) / 0.2, 0.25, 1)
    H_ += tr * np.clip(96 - H_, 0, 34)
    S_ *= 1 + 0.55 * tr
    V_ *= 1 + 0.12 * tr
    mo = np.clip(1 - np.abs(H_ - 214) / 40, 0, 1) * np.clip((V_ - 0.35) / 0.3, 0, 1)
    S_ *= 1 + 0.55 * mo
    return np.clip(cv2.cvtColor(np.dstack([H_, np.clip(S_, 0, 1), np.clip(V_, 0, 1)]).astype(np.float32), cv2.COLOR_HSV2RGB), 0, 1)


def koral(W=1500):
    """devonský rohovitý korál Heliophyllum halli (Yale Peabody Museum, YPM IP 009158, foto Susan H. Butts, CC0); na korálech
    tohoto druhu počítal denní proužky J. W. Wells (1963). Pozadí a měřítko pryč, zůstane alfa"""
    a = cv2.imread(z('ypm_009158_heliophyllum.jpg'))
    h, w = a.shape[:2]
    g = cv2.GaussianBlur(a.max(2), (0, 0), 3)
    m = (g > 46).astype(np.uint8)
    m[int(h * 0.73) :, int(w * 0.26) : int(w * 0.55)] = 0  # stojánek s měřítkem
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (41, 41)))
    n, l, st, _ = cv2.connectedComponentsWithStats(m)
    k = 1 + int(np.argmax(st[1:, 4]))
    m = (l == k).astype(np.uint8) * 255
    # vyplnit díry a obrys o kousek stáhnout
    c, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    m = cv2.drawContours(np.zeros_like(m), c, -1, 255, -1)
    m = cv2.GaussianBlur(cv2.erode(m, np.ones((5, 5), np.uint8)), (0, 0), 2.2)
    x, y, vw, vh = st[k, :4]
    o = 24
    x0, y0, x1, y1 = max(0, x - o), max(0, y - o), min(w, x + vw + o), min(h, y + vh + o)
    b = np.dstack([ton_jemne(a), m])[y0:y1, x0:x1]
    return cv2.resize(b, (W, round(W * b.shape[0] / b.shape[1])), interpolation=cv2.INTER_AREA)


def ton_jemne(a):
    """místní kontrast (CLAHE v jasu), aby byly vidět přírůstkové proužky"""
    q = cv2.cvtColor(a, cv2.COLOR_BGR2LAB)
    q[..., 0] = cv2.createCLAHE(2.4, (10, 10)).apply(q[..., 0])
    return cv2.cvtColor(q, cv2.COLOR_LAB2BGR)


def pol(W=900):
    """Země od severního pólu (mapa z dist/maps/hi, NASA Blue Marble): otáčí se v rovině obrazu, hodí se k slapům"""
    m = cv2.imread(os.path.join(TADY, '../../dist/maps/hi/earth.webp'))
    h, w = m.shape[:2]
    t = np.linspace(-1.004, 1.004, 2 * W, dtype=np.float32)
    x, y = np.meshgrid(t, t)
    r = np.hypot(x, y)
    zz = np.sqrt(np.clip(1 - r * r, 0, 1))
    sir, delka = np.arcsin(np.clip(zz, 0, 1)), np.arctan2(x, y)  # Greenwich dolů, východ proti směru hodin
    u = ((delka / (2 * np.pi) + 0.5) * w).astype(np.float32) % w
    v = ((0.5 - sir / np.pi) * h).astype(np.float32)
    b = cv2.remap(cv2.copyMakeBorder(m, 0, 0, 4, 4, cv2.BORDER_WRAP), u + 4, v, cv2.INTER_AREA)
    b = b.astype(np.float32) / 255
    st = (0.30 + 0.85 * zz ** 0.55)[..., None]
    b = np.clip(b**0.86 * st * 1.12, 0, 1)
    al = np.clip((1 - r) * W + 0.5, 0, 1)
    return cv2.resize((np.dstack([b, al]) * 255 + 0.5).astype(np.uint8), (W, W), interpolation=cv2.INTER_AREA)


def mesic_den(v=640):
    """Měsíc na denní obloze 28. 5. 2027 v 6:28 letního času nad Českým rájem (JPL Horizons: střed kotouče 355,25° v. d., 1,29° j. š.,
    Slunce v nadhlavníku 270,04° v. d.; severní pól 14° po směru hodin od svislice). Mapa a sklony LRO z dist/maps/hi, na černé (přičítá se)"""
    D = os.path.join(TADY, '..', '..', 'dist', 'maps', 'hi')
    M = cv2.imread(os.path.join(D, 'moon.webp'))[..., ::-1].astype(np.float32) / 255
    S = cv2.imread(os.path.join(D, 'moon_relief.webp'), cv2.IMREAD_GRAYSCALE).astype(np.float32)
    h = S.shape[0] // 2
    Sv, Ss = (S[:h] - 128) / 160, (S[h:] - 128) / 160
    n = v * 2
    y, x = np.mgrid[0:n, 0:n].astype(np.float32)
    x, y = (x - (n - 1) / 2) / (n / 2 * 0.985), -(y - (n - 1) / 2) / (n / 2 * 0.985)
    q = x * x + y * y
    zz = np.sqrt(np.clip(1 - q, 0, 1))
    f = math.radians(14.4)  # sever kotouče doprava
    xx, yy = x * math.cos(f) - y * math.sin(f), x * math.sin(f) + y * math.cos(f)
    lo, la = math.radians(355.249 - 360), math.radians(-1.286)
    # osy: vpravo = východ, nahoru = sever, k nám = střed kotouče
    E = np.array([-math.sin(lo), math.cos(lo), 0])
    N = np.array([-math.sin(la) * math.cos(lo), -math.sin(la) * math.sin(lo), math.cos(la)])
    C = np.array([math.cos(la) * math.cos(lo), math.cos(la) * math.sin(lo), math.sin(la)])
    p = xx[..., None] * E + yy[..., None] * N + zz[..., None] * C
    lon, lat = np.arctan2(p[..., 1], p[..., 0]), np.arcsin(np.clip(p[..., 2], -1, 1))
    def vz(A):
        return cv2.remap(A, ((lon / (2 * math.pi) + 0.5) * A.shape[1] - 0.5).astype(np.float32), ((0.5 - lat / math.pi) * A.shape[0] - 0.5).astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    a, sv, ss = vz(M), vz(Sv), vz(Ss)
    ve = np.stack([-np.sin(lon), np.cos(lon), 0 * lon], -1)
    vs = np.stack([-np.sin(lat) * np.cos(lon), -np.sin(lat) * np.sin(lon), np.cos(lat)], -1)
    nn = p - ve * sv[..., None] - vs * ss[..., None]
    nn /= np.linalg.norm(nn, axis=-1, keepdims=True)
    slo, sla = math.radians(270.04), math.radians(1.4485)
    s = np.array([math.cos(sla) * math.cos(slo), math.cos(sla) * math.sin(slo), math.sin(sla)])
    m0, m = np.clip(nn @ s, 0, 1), np.clip(zz, 0.03, 1)
    b = np.where(p @ s > -0.03, 2 * m0 / (m0 + m), 0)
    o = (a**2.2) * b[..., None] * 1.5
    o = np.clip(o, 0, 1.2) ** (1 / 2.2) * np.clip((1 - np.sqrt(q)) * n * 0.5 * 0.985 + 0.5, 0, 1)[..., None]
    o = cv2.resize(o.astype(np.float32), (v, v), interpolation=cv2.INTER_AREA)
    return np.clip(o * np.array([1.0, 0.985, 0.95], np.float32), 0, 1)


OBRAZY = {
    'p01_svit': svit,
    'p01_noc': svit_noc,
    'p02_slunce': slunce_sdo,
    'p15_jaro': jaro,
    'p15_koral': koral,
    'p15_pol': pol,
    'p15_mesicek': mesic_den,
    # okno P14: zimní ráno (Stierberg Sunrise, G. Wronkowski; pohraničí u Broumovska)
    'p14_zima': lambda: ton(pano(z('stierberg_sunrise.hdr'), 47, 5, 62, 2000, 1500), -1.5, zar=0.14, teplo=(1, 1, 1.05)),
    'p14_more': lambda: ton(pano(z('umhlanga_sunrise.hdr'), 30, 4, 56, 2000, 1250), -1.5, zar=0.12, sat=1.12),
    'p14_mraky': lambda: ton(pano(z('umhlanga_sunrise.hdr'), 48, 30, 74, 1600, 1000), -1.9, zar=0.1, sat=1.15, kon=1.2),
    'p14_potok': lambda: ton(pano(z('monbachtal_riverbank.hdr'), 2, -7, 56, 1600, 1000), 0.0, zar=0.08),
    'p14_les': lambda: ton(pano(z('snowy_forest_path_02.hdr'), 18, 3, 62, 1600, 1000), -1.4, zar=0.12, teplo=(0.94, 1, 1.12)),
    'p14_casa': lambda: zmizi(snimek(z('weic2330a.jpg'), 0, 0, 1, 1, 1800, 4)),
    'p14_wr124': lambda: zmizi(snimek(z('weic2307a.jpg'), 0, 0, 1, 1, 1500, 2)),
    'p14_mracno': lambda: snimek(z('weic2303a.jpg'), 0, 0, 1, 1, 2400, 2),
    'p14_pole': lambda: pole(0),
    'p14_pole2': lambda: pole(1),
    'p14_disk': lambda: zmizi(snimek(z('eso1436a.jpg'), 0.04, 0.02, 1, 0.98, 1200), tma=(3, 2, 4)),
    'p14_cmb': cmb,
    'p14_zar': zar,
    'p14_rok': rok,  # až po uložení ostatních do dist/obr
    'p14_vlocky': vlocky,
    'p14_kyslik': lambda: snimek(z('eso2507a.jpg'), 0.6884, 0.2222, 0.9505, 0.7780, 420, 4),
}

if __name__ == '__main__':
    Z, ven = sys.argv[1], sys.argv[2]
    for n in sys.argv[3:] or OBRAZY:
        o = OBRAZY[n]()
        cv2.imwrite(os.path.join(ven, n + '.png'), o if o.dtype == np.uint8 else (o[..., ::-1] * 255 + 0.5).astype(np.uint8))
        print(n, o.shape)

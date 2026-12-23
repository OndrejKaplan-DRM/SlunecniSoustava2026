"""Skutečné snímky k příběhům (3.2): výřezy z panoramat Poly Haven (CC0, HDR 16k) a snímky ESA/Webb a ESO (CC BY 4.0).
python3 tools/ilustrace/foto.py <složka se zdroji> <výstupní složka> [jméno …]
Zdroje: <složka>/<panorama>.hdr z api.polyhaven.com (16k), <složka>/<id>.jpg z cdn.esawebb.org a cdn.eso.org (large).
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


OBRAZY = {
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

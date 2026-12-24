"""Celý povrch Slunce v čáře H-alfa a protuberance u okraje: mapy z denních snímků sítě GONG (NSO/NISP) za jednu otočku.
python3 -I tools/slunce/halfa.py stahni /tmp/ha            # 28 dní po 7 snímcích (80 MB, 2048 × 2048)
python3 -I tools/slunce/halfa.py mapa /tmp/ha vystup.png   # 4096 × 2048, střed = Carringtonova délka 0°, východ mapy vpravo;
#                                                    vedle ní slunce_ha.webp, slunce_ha_m.webp a slunce_prot.webp
Postup: z každého dne nejostřejší snímek, z něj jen pás kolem středového poledníku (tam je pohled kolmý), natočení a sklon Slunce
podle J. Meeuse (Astronomical Algorithms, kap. 29), různá rychlost otáčení podle šířky (Snodgrass a Ulrich 1990), vyrovnaný jas.
Data: GONG H-alpha, NISP/NSO/AURA/NSF s přispěním NOAA."""
import sys, os, re, glob, subprocess, datetime as dt, concurrent.futures as cf
import numpy as np, cv2

ZAC, DNI, ADR = dt.date(2024, 8, 3), 28, 'https://gong2.nso.edu/HA/hag/'
RAD = np.pi / 180
STR, POL = 1024.0, 900.0  # střed a poloměr kotouče ve snímcích GONG (sever nahoře, východ Slunce vlevo)


def stahni(D):
    os.makedirs(D, exist_ok=True)

    def den(d):
        s = d.strftime('%Y%m%d'); u = f'{ADR}{s[:6]}/{s}/'
        h = subprocess.run(['curl', '-s', '-m', '60', u], capture_output=True, text=True).stdout
        f = sorted(set(re.findall(r'href="(\d{14}\wh\.jpg)"', h)))
        return [(u + x, x) for x in sorted({min(f, key=lambda x: abs(int(x[8:10]) * 60 + int(x[10:12]) - H * 60)) for H in (1, 5, 9, 12, 15, 18, 21)})] if f else []

    def st(a):
        p = f'{D}/{a[1]}'
        if not os.path.exists(p) or os.path.getsize(p) < 20000: subprocess.run(['curl', '-s', '-m', '90', '-o', p, a[0]])
    with cf.ThreadPoolExecutor(8) as ex:
        L = [y for x in ex.map(den, [ZAC + dt.timedelta(i) for i in range(DNI)]) for y in x]
        list(ex.map(st, L))
    print(len(L), 'snímků')


def slunce(jd):
    """sklon osy B0 a délka středu kotouče L0 (Meeus, kap. 29)"""
    T = (jd - 2451545.0) / 36525
    M = (357.52911 + 35999.05029 * T) * RAD
    C = (1.914602 - 0.004817 * T) * np.sin(M) + 0.019993 * np.sin(2 * M) + 0.000289 * np.sin(3 * M)
    lam = 280.46646 + 36000.76983 * T + C - 0.00569
    th = (jd - 2398220.0) * 360 / 25.38
    K = 73.6667 + 1.3958333 * (jd - 2396758.0) / 36525
    a, I = (lam - K) * RAD, 7.25 * RAD
    return np.arcsin(np.sin(a) * np.sin(I)) / RAD, (np.arctan2(-np.sin(a) * np.cos(I), -np.cos(a)) / RAD - th) % 360


def cas(f):
    s = os.path.basename(f)[:14]
    d = dt.datetime.strptime(s, '%Y%m%d%H%M%S')
    return 2451545.0 + (d - dt.datetime(2000, 1, 1, 12)).total_seconds() / 86400


def ostrost(f):
    """rychlé pořadí snímků: jemná a střední kresba uprostřed kotouče"""
    a = cv2.imread(f, 0)
    if a is None or a.shape != (2048, 2048): return None
    c = a[560:1488, 560:1488].astype(np.float32)
    g = cv2.GaussianBlur(c, (0, 0), 1.2)
    return float(np.std(c - cv2.GaussianBlur(c, (0, 0), 1.6))), float(np.std(g - cv2.GaussianBlur(c, (0, 0), 9)))


def nacti(f):
    a = cv2.imread(f, 0).astype(np.float32)
    yy, xx = np.ogrid[0:2048, 0:2048]
    m = ((xx - STR) ** 2 + (yy - STR) ** 2 < (0.985 * POL) ** 2).astype(np.float32)
    # bílé body uvnitř skvrn (přetečení při zpracování): nahradit tmavým okolím
    mn = cv2.erode(a, np.ones((7, 7), np.uint8))
    vad = ((a > 175) & (mn < 62)) | ((a > 105) & (cv2.erode(a, np.ones((5, 5), np.uint8)) < 40))
    a[cv2.dilate(vad.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = 46
    # jas pozadí: odečíst rozmazaný obraz (jen v kotouči, spočítaný v osminové velikosti)
    ma = ((a > 92) & (a < 182)).astype(np.float32) * m
    mala = lambda x: cv2.GaussianBlur(cv2.resize(x, (256, 256), interpolation=cv2.INTER_AREA), (0, 0), 9)
    # nejdřív tmavnutí k okraji (medián v mezikružích), potom zbylé nerovnosti
    r = np.sqrt((xx - STR) ** 2 + (yy - STR) ** 2) / POL
    k = np.minimum((r * 200).astype(int), 199); p = np.zeros(200, np.float32)
    v4, k4, m4 = a[::3, ::3].ravel(), k[::3, ::3].ravel(), m[::3, ::3].ravel() > 0
    o = np.argsort(k4[m4], kind='stable'); kk, vv = k4[m4][o], v4[m4][o]; h = np.searchsorted(kk, np.arange(201))
    for i in range(200):
        p[i] = np.median(vv[h[i]:h[i + 1]]) if h[i + 1] - h[i] > 20 else p[max(0, i - 1)]
    p[:4] = p[4]; p[int(0.98 * 200):] = p[int(0.98 * 200) - 1]
    p = cv2.GaussianBlur(p[None], (0, 0), 1.5)[0]
    a = a - np.interp(r, (np.arange(200) + 0.5) / 200, p).astype(np.float32)
    poz = cv2.resize(mala(a * ma) / np.maximum(mala(ma), 1e-3), (2048, 2048), interpolation=cv2.INTER_CUBIC)
    return (a - poz) * m


PRST, RAD_V, VYS, SL = 28, 54, 0.12, 4096  # kolik pohledů kolem Slunce, řádků na výšku 0,12 R, sloupců kolem okraje


def prstence(vyb, ven):
    """protuberance nad okrajem: pro 28 délek pohledu (po 12,86°) prstenec okraje rozvinutý do pásu; sloupec = úhel od severu
    ve směru rostoucí délky, řádek = výška nad okrajem 0,002 až 0,122 poloměru (dole okraj)"""
    fi = (np.arange(SL) + 0.5) / SL * 2 * np.pi
    r = POL * (1.002 + (np.arange(RAD_V) + 0.5) / RAD_V * VYS)
    X, Y = np.outer(r, np.sin(fi)), np.outer(r, np.cos(fi))
    L = np.array([slunce(cas(x))[1] for _, x, _ in vyb]); T = []
    for k in range(PRST):
        c = k * 360 / PRST; q = int(np.argmin(np.abs((L - c + 540) % 360 - 180)))
        a = cv2.imread(vyb[q][1], 0).astype(np.float32)
        p = cv2.remap(a, (STR + X).astype(np.float32), (STR - Y).astype(np.float32), cv2.INTER_LINEAR)
        # pozadí oblohy: medián okolí ±14° v téže výšce (úzké protuberance ho nezvednou)
        m = np.concatenate([p[:, -SL // 25:], p, p[:, :SL // 25]], 1)[:, ::8]; w = SL // 25 // 8
        md = np.stack([np.median(m[:, max(0, j - w):j + w + 1], 1) for j in range(w, m.shape[1] - w)], 1).astype(np.float32)
        md = cv2.resize(cv2.GaussianBlur(md, (0, 0), 4), (SL, RAD_V), interpolation=cv2.INTER_LINEAR)
        b = p - md; sum_ = np.median(np.abs(b[RAD_V // 2:]))
        b = np.clip((b - max(5, 3.2 * sum_)) / 95, 0, 1)
        b[:3] = np.minimum(b[:3], b[3:4])  # bílá linka okraje ve snímku
        T.append((b ** 0.85 * 255).astype(np.uint8)[::-1])
    A = np.concatenate(T, 0)
    cv2.imwrite(ven, A, [cv2.IMWRITE_WEBP_QUALITY, 74]); print('protuberance', A.shape, os.path.getsize(ven))


def mapa(D, ven, W=4096):
    H = W // 2
    f = sorted(glob.glob(D + '/*h.jpg')); dny = {}
    for x in f:
        # Z = složenina s nerovným pozadím, ta se nehodí; Big Bear (B) má nejrovnoměrnější kresbu, proto přednost;
        # z jednoho místa rozhoduje kontrast (bez mraků a oparu)
        n = None if x[-6] == 'Z' else ostrost(x)
        if n: n = ((1 if x[-6] == 'B' else 0) + n[1] / 30, n[1])
        if n: dny.setdefault(os.path.basename(x)[:8], []).append((n[0], x, n[1]))
    vyb = [max(v) for _, v in sorted(dny.items())]
    prstence(vyb, os.path.dirname(ven) + '/slunce_prot.webp')
    B = (90 - (np.arange(H) + 0.5) * 180 / H).astype(np.float32)
    rnd = np.random.default_rng(3)
    n1 = np.interp(np.arange(H), np.linspace(0, H, 60), rnd.normal(size=60)) * 1.6 + np.interp(np.arange(H), np.linspace(0, H, 260), rnd.normal(size=260)) * 0.5
    S = np.zeros((H, W), np.float32); Q = np.full((H, W), 1e-9, np.float32)
    D0 = 215.03  # vzdálenost Země v poloměrech Slunce
    for o, x, s in vyb:
        b = nacti(x) * (9.0 / max(s, 1))
        B0, L0 = slunce(cas(x)); print(os.path.basename(x), f'B0 {B0:.2f} L0 {L0:.2f} ostrost {o:.2f} kontrast {s:.2f}')
        lam = (np.arange(W) + 0.5) * 360 / W - 180
        d = (lam - L0 + 540) % 360 - 180
        sl = np.where(np.abs(d) < 19)[0]
        dd, BB = np.meshgrid(d[sl], B)
        w0 = 14.713 - 2.396 * np.sin(BB * RAD) ** 2 - 1.787 * np.sin(BB * RAD) ** 4  # Snodgrass a Ulrich 1990, stupně za den
        l = dd * (1 + (w0 - 14.1844) / 13.1988) * RAD; bb = BB * RAD; b0 = B0 * RAD
        X = np.cos(bb) * np.sin(l); Y = np.sin(bb) * np.cos(b0) - np.cos(bb) * np.cos(l) * np.sin(b0); Z = np.sin(bb) * np.sin(b0) + np.cos(bb) * np.cos(l) * np.cos(b0)
        k = np.sqrt(D0 * D0 - 1) / (D0 - Z) * POL
        v = cv2.remap(b, (STR + X * k).astype(np.float32), (STR - Y * k).astype(np.float32), cv2.INTER_CUBIC)
        w = np.exp(-((dd + n1[:, None]) ** 2) / (2 * 2.1 ** 2)) * np.clip((Z - 0.19) / 0.08, 0, 1)
        S[:, sl] += (v * w).astype(np.float32); Q[:, sl] += w.astype(np.float32)
    M = S / Q
    # póly odvrácené od Země: zrcadlo sousedních šířek, u samého pólu slabší kresba (jinak by se sbíhala do hvězdy)
    ok = np.where(Q.min(1) > 1e-7)[0]; j0, j1 = ok.min() + 6, ok.max() - 6
    print(f'skutečná data od šířky {B[j1]:.1f}° do {B[j0]:.1f}°')
    def zrcadlo(z):  # kus od okraje se zrcadlo pootočí, aby nebyla vidět souměrnost
        u = np.clip(np.arange(len(z)) / 14, 0, 1)[:, None]; u = u * u * (3 - 2 * u)
        return (z * (1 - u) + np.roll(z, int(W * 0.37), 1) * u) / np.sqrt((1 - u) ** 2 + u ** 2)
    n = H - 1 - j1
    M[:j0] = zrcadlo(M[j0:2 * j0])[::-1]; M[j1 + 1:] = zrcadlo(M[j1 - 1:j1 - 1 - n:-1])
    M *= (0.45 + 0.55 * np.clip((90 - np.abs(B)) / 9, 0, 1))[:, None]
    # jádra skvrn ven: polohy skvrn má aplikace vlastní (stejné ve všech filtrech), plage a filamenty zůstávají
    tm = (cv2.GaussianBlur(M, (0, 0), 1.2) < -115).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(tm); sk = np.zeros(M.shape, np.uint8)
    for q in range(1, n):
        x, y, w, h, pl = st[q]
        if (pl > 60 and M[y:y + h, x:x + w][lab[y:y + h, x:x + w] == q].min() < -165) or (pl > 5 and pl / (w * h) > 0.34 and max(w, h) / min(w, h) < 3): sk[y:y + h, x:x + w][lab[y:y + h, x:x + w] == q] = 1
    # penumbra a zbytky tmavých bodů těsně kolem jádra
    oko = cv2.dilate(sk, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (27, 27))) & (cv2.GaussianBlur(M, (0, 0), 1.0) < -34).astype(np.uint8)
    sk = cv2.dilate(sk | oko, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    e = np.clip(128 + 127 * np.tanh(M / 78), 0, 255).astype(np.uint8)
    e8 = cv2.inpaint(e, sk, 7, cv2.INPAINT_TELEA)
    zr = np.roll(e, 300, 1).astype(np.float32); zr -= cv2.GaussianBlur(zr, (0, 0), 6)  # zrno klidného povrchu do vyplněných míst
    e = np.where(sk > 0, np.clip(e8 + np.clip(zr, -30, 30) * 0.8, 0, 255), e8).astype(np.uint8)
    print('jader skvrn', int(cv2.connectedComponents(sk)[0]) - 1)
    cv2.imwrite(ven, e)
    for j, w, q in (('slunce_ha', 4096, 70), ('slunce_ha_m', 2048, 72)):  # telefon a úsporná třída menší
        cv2.imwrite(os.path.dirname(ven) + f'/{j}.webp', cv2.resize(e, (w, w // 2), interpolation=cv2.INTER_AREA), [cv2.IMWRITE_WEBP_QUALITY, q])


if __name__ == '__main__':
    b, l = slunce(2448908.50068); assert abs(b - 5.99) < 0.02 and abs(l - 238.63) < 0.05, (b, l)  # Meeus, příklad 29.a
    if sys.argv[1] == 'stahni': stahni(sys.argv[2])
    else: mapa(sys.argv[2], sys.argv[3])

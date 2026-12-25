"""Reliéf těles z oběžné dráhy (verze 3.3): sklony terénu ze skutečných výškových map → dist/maps/hi/<id>_relief.webp.

Použití: python3 -I tools/maps/relief.py <id> <zdroj> <výstup.webp> [šířka=5760] [kvalita=86]
Shader (BODY_FS, tRel, uRel) podle sklonů nakloní normálu a ze sklonů sečtených směrem ke Slunci počítá stíny hor a kráterů u rozhraní
dne a noci. Sklony jsou skutečné, bez převýšení.

Zdroje (volná díla NASA, USGS, NOAA; u Ceres a Vesty NASA/JPL-Caltech/UCLA/MPS/DLR/IDA):
  moon     LRO LOLA, 16 bodů na stupeň, int16 × 0,5 m, délka 0–360°
           https://pds-geosciences.wustl.edu/lro/lro-l-lola-3-rdr-v1/lrolol_1xxx/data/lola_gdr/cylindrical/img/ldem_16.img
  mars     MGS MOLA MEGDR, 16 bodů na stupeň, výška nad areoidem, int16 big-endian, délka 0–360°
           https://pds-geosciences.wustl.edu/mgs/mgs-m-mola-5-megdr-l3-v1/mgsl_300x/meg016/megt90n000eb.img
  mercury  USGS, MESSENGER, výškový model 665 m   https://planetarymaps.usgs.gov/mosaic/Mercury_Messenger_USGS_DEM_Global_665m_v2.tif
  earth    NOAA ETOPO 2022, 60″, povrch ledu, dno moří se zarovná na 0   https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/60s/
           60s_surface_elev_gtif/ETOPO_2022_v1_60s_N90W180_surface.tif
  ceres    DLR, Dawn FC HAMO, 60 bodů na stupeň   https://planetarymaps.usgs.gov/mosaic/Ceres_Dawn_FC_HAMO_DTM_DLR_Global_60ppd_Oct2016.tif
  vesta    DLR, Dawn FC HAMO, 48 bodů na stupeň   https://planetarymaps.usgs.gov/mosaic/Vesta_Dawn_HAMO_DTM_DLR_Global_48ppd.tif
planetarymaps.usgs.gov přesměrovává: curl s -L, jinak se uloží 288 bajtů HTML s kódem 0.

Zápis: šedý obrázek šířka × šířka, nahoře sklon k východu, dole k severu (barevné kanály WebP mají poloviční rozlišení). Hodnota =
128 + sklon · K, K je v tabulce TELESA a v src/render/relief.js (stejná čísla). Zápis je rovnoměrný: zmenšené úrovně textury jsou pak
průměrem sklonů, tedy skutečným převýšením přes větší kus terénu, a stíny se z nich dají sečíst. Sklon je rozdíl dvou sousedních bodů a
patří MEZI ně (východní o půl bodu k východu, severní o půl bodu k severu; čtení v relief.js s tím počítá): součet sklonů po cestě je
přesný rozdíl výšek. Rozdíl přes dva body (do 25. 12. 2026) nejjemnější kresbu zahladil a na Marsu při Slunci 1° chyběla třetina stínů."""
import os, sys
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
TELESA = {'moon': (1737.4e3, 160), 'mars': (3389.5e3, 254), 'mercury': (2439.4e3, 200), 'earth': (6371.0e3, 420), 'ceres': (469.7e3, 160), 'vesta': (262.7e3, 140)}

# o kolik stupňů k východu pootočit zdroj, aby seděl na barevné mapě aplikace (změřeno korelací se zapečeným stínováním mapy, sedi_relief.py):
# Merkur a Ceres mají ve zdroji uprostřed 180°, Vesta má navíc jiný nultý poledník (kráter Claudia)
POSUN = {'mercury': 180, 'ceres': 180, 'vesta': -150}


def zmensi(a, n, k, nd):
    """průměr n × n po pásech (soubory mají i 1 GB, do paměti se vejde jen výsledek)"""
    H, W = a.shape[0] // n, a.shape[1] // n
    o = np.empty((H, W), np.float32)
    bez = 0
    for r in range(0, H, 64):
        e = min(H, r + 64)
        b = np.array(a[r * n : e * n, : W * n], np.float32)
        if nd is not None:
            m = b == nd
            bez += int(m.sum())
            b[m] = np.nan
        b = b.reshape(e - r, n, W, n)
        o[r:e] = (np.nanmean(b, axis=(1, 3)) if nd is not None else b.mean((1, 3))) * k
    print('zmenšeno %d× na %d × %d, bez dat %d bodů' % (n, W, H, bez))
    if np.isnan(o).any():
        o = np.where(np.isnan(o), np.nanmean(o, axis=1, keepdims=True), o)
    return o


def nacti(i, f, W):
    """výšky v metrech, W × W/2, střed mapy 0° délky, východ vpravo"""
    H = W // 2
    if i in ('mars', 'moon'):
        h = np.fromfile(f, dtype='>i2' if i == 'mars' else '<i2').reshape(2880, 5760).astype(np.float32)
        h = np.roll(h, 2880, 1) * (1 if i == 'mars' else 0.5)
    else:
        import tifffile

        p = tifffile.TiffFile(f).pages[0]
        k = 0.5 if i == 'mercury' else 1.0
        if i == 'earth':
            a = np.maximum(p.asarray(), 0)  # stlačený po dlaždicích: celý do paměti (0,9 GB)
            nd = None
        else:
            a = np.memmap(f, p.dtype, 'r', offset=p.dataoffsets[0], shape=p.shape)
            nd = -32768 if p.dtype == np.int16 else np.float32(-3.4028226550889045e38)
        h = zmensi(a, max(1, a.shape[1] // W), k, nd)
        del a
    if h.shape != (H, W):
        h = np.array(Image.fromarray(h).resize((W, H), Image.LANCZOS))
    return np.roll(h, round(POSUN.get(i, 0) / 360 * W), 1)


def bez_elipsoidu(h):
    """odečte průměr a členy 2. stupně: zploštění a protažení tělesa kreslí aplikace sama (sim.shape), do sklonů terénu nepatří"""
    H, W = h.shape
    b = np.radians(90 - (np.arange(H) + 0.5) * 180 / H)[::16, None]
    l = np.radians((np.arange(W) + 0.5) * 360 / W - 180)[None, ::16]
    Y = lambda b, l: [np.ones(np.broadcast(b, l).shape), 1.5 * np.sin(b) ** 2 - 0.5 + 0 * l, np.sin(2 * b) * np.cos(l), np.sin(2 * b) * np.sin(l), np.cos(b) ** 2 * np.cos(2 * l), np.cos(b) ** 2 * np.sin(2 * l)]
    w = np.sqrt(np.cos(b) + 0 * l).ravel()
    k = np.linalg.lstsq(np.stack([y.ravel() * w for y in Y(b, l)], 1), h[::16, ::16].ravel() * w, rcond=None)[0]
    print('odečtený elipsoid (m):', ' '.join('%.0f' % v for v in k))
    l = np.radians((np.arange(W) + 0.5) * 360 / W - 180)[None, :]
    for r in range(0, H, 64):
        b = np.radians(90 - (np.arange(r, min(H, r + 64)) + 0.5) * 180 / H)[:, None]
        h[r : r + 64] -= sum(c * y for c, y in zip(k, Y(b, l))).astype(np.float32)
    return h


def sklony(h, R):
    H, W = h.shape
    d = 2 * np.pi * R / W
    c = np.maximum(np.cos(np.radians(90 - (np.arange(H, dtype=np.float32) + 0.5) * 180 / H)), 0.05)[:, None]
    yield (np.roll(h, -1, 1) - h) / (d * c).astype(np.float32)
    s = np.zeros_like(h)
    s[1:] = (h[:-1] - h[1:]) / np.float32(d)
    yield s


if __name__ == '__main__':
    i, f, out = sys.argv[1:4]
    W = int(sys.argv[4]) if len(sys.argv) > 4 else 5760
    q = int(sys.argv[5]) if len(sys.argv) > 5 else 86
    R, K = TELESA[i]
    h = nacti(i, f, W)
    if i in ('ceres', 'vesta'):
        h = bez_elipsoidu(h)
    z = h.mean(1)
    print('výška m: %.0f až %.0f; průměr po rovnoběžkách %.0f až %.0f' % (h.min(), h.max(), z.min(), z.max()))
    if '--vysky' in sys.argv:
        np.save(out + '.vysky.npy', h[:: max(1, W // 1440), :: max(1, W // 1440)])
    img = []
    for n, s in zip('EN', sklony(h, R)):
        a = np.abs(s)
        print(n, 'sklon', ' '.join('p%g %.4f' % (p, np.percentile(a[::3, ::3], p)) for p in (50, 90, 99, 99.9)), 'nad rozsah %.4f %%' % ((a > 127 / K).mean() * 100))
        img.append(np.clip(np.round(128 + s * K), 0, 255).astype(np.uint8))
    del h
    Image.fromarray(np.concatenate(img, 0)).save(out, 'WEBP', quality=q, method=4)
    print(out, os.path.getsize(out), 'B')

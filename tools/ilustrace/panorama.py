"""Výřez z panoramatu (CC0, Poly Haven) pohledem kamery (3.2). python3 -I tools/ilustrace/panorama.py <panorama.jpg> <výstup.png>
<azimut °> <výška °> <zorné pole ° vodorovně> <šířka> <výška px> [náklon °] – panorama se čte zmenšené na polovinu, stačí to."""
import math
import sys

import cv2
import numpy as np

Image = None


def nacti(cesta, zmensi=2):
    f = {1: cv2.IMREAD_COLOR, 2: cv2.IMREAD_REDUCED_COLOR_2, 4: cv2.IMREAD_REDUCED_COLOR_4}[zmensi]
    a = cv2.imread(cesta, f)
    if a is None:
        raise SystemExit('nejde přečíst ' + cesta)
    return a


def vyrez(pan, az, el, fov, W, H, naklon=0.0):
    h, w = pan.shape[:2]
    f = W / 2 / math.tan(math.radians(fov) / 2)
    x, y = np.meshgrid(np.arange(W, dtype=np.float32) - (W - 1) / 2, np.arange(H, dtype=np.float32) - (H - 1) / 2)
    a = math.radians(naklon)
    x, y = x * math.cos(a) - y * math.sin(a), x * math.sin(a) + y * math.cos(a)
    e, z = math.radians(el), math.radians(az)
    dx, dy, dz = x, -y, np.full_like(x, f)
    dy, dz = dy * math.cos(e) + dz * math.sin(e), dz * math.cos(e) - dy * math.sin(e)
    lon = np.arctan2(dx, dz) + z
    lat = np.arcsin(dy / np.sqrt(dx * dx + dy * dy + dz * dz))
    mx = ((lon / (2 * math.pi) + 0.5) % 1) * w - 0.5
    my = (0.5 - lat / math.pi) * h - 0.5
    return cv2.remap(pan, mx.astype(np.float32), my.astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_WRAP)


if __name__ == '__main__':
    p, v, az, el, fov, W, H = sys.argv[1], sys.argv[2], *map(float, sys.argv[3:8])
    cv2.imwrite(v, vyrez(nacti(p), az, el, fov, int(W), int(H), float(sys.argv[8]) if len(sys.argv) > 8 else 0))

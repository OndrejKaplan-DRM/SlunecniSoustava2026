"""Složí dlaždice fasád (tools/krajina/fasady.py) a tři hotové povrchy (ambientCG, CC0) do dist/krajina/fasady.webp.

python3 -I tools/krajina/fasady_sklad.py <složka s dlaždicemi> <složka s povrchy ambientCG> [náhled.jpg]
Sloupce = vrstvy v pořadí VRSTVY, řádky: barva, maska omítky, noční jas oken, doplňková barva, normála doprava, normála nahoru
(všechno kromě barvy je šedé, aby se kanály ve ztrátovém WebP neslily). Vrstvy čte src/render/fasady.js."""
import os
import sys

import cv2
import numpy as np
from PIL import Image

VRSTVY = ['cin_a', 'cin_b', 'cin_p', 'cin_d', 'cin_v', 'rimsa', 'pan_o', 'pan_l', 'pan_p', 'pan_s', 'ves_o', 'ves_h', 'ves_d', 'such_o', 'such_d', 'sklo']
POVRCHY = ['RoofingTiles011A', 'PavingStones070', 'Road012A']
N = 256
D, A = sys.argv[1], sys.argv[2]
cti = lambda f: cv2.imread(f, cv2.IMREAD_COLOR)
zm = lambda a: cv2.resize(a, (N, N), interpolation=cv2.INTER_AREA)
sl = []
for jm in VRSTVY:
    b, n, m, q = (zm(cti(f'{D}/{jm}_{k}.png')) for k in ('barva', 'noc', 'maska', 'norm'))
    seda = cv2.cvtColor(n, cv2.COLOR_BGR2GRAY)
    s = [b, m[..., 2], seda, m[..., 1], q[..., 2], q[..., 1]]
    sl.append(np.vstack([x if x.ndim == 3 else cv2.cvtColor(x, cv2.COLOR_GRAY2BGR) for x in s]))
for jm in POVRCHY:
    b, q = zm(cti(f'{A}/{jm}/{jm}_1K-JPG_Color.jpg')), zm(cti(f'{A}/{jm}/{jm}_1K-JPG_NormalGL.jpg'))
    nic = np.zeros((N, N), np.uint8)
    s = [b, nic, nic, nic, q[..., 2], q[..., 1]]
    sl.append(np.vstack([x if x.ndim == 3 else cv2.cvtColor(x, cv2.COLOR_GRAY2BGR) for x in s]))
o = np.hstack(sl)
cil = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'dist', 'krajina', 'fasady.webp')
Image.fromarray(o[..., ::-1]).save(cil, quality=86, method=6)
print(o.shape, os.path.getsize(cil), 'B')
if len(sys.argv) > 3:
    Image.fromarray(o[: 3 * N, :, ::-1]).resize((o.shape[1] // 2, 3 * N // 2)).save(sys.argv[3], quality=88)

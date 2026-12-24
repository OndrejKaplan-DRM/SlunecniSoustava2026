"""Snímky výřezu, ve kterém se část obrazu hýbe → jeden arch s měkkým okrajem, aby výřez na obraz navázal beze švu.
python3 -I tools/ilustrace/zabal_pas.py <složka s nNN.png a misto.json> <jméno obrázku> [kvalita] [okraj v bodech] [zmenšení]
Zapíše dist/obr/<jméno>.webp a do src/data/ilustrace.json klíč <jméno> = {n, sl, w, h, v: [u0, v0, u1, v1]}
(n snímků po sl v řadě, w × h bodů, v = místo v obraze). Kreslí ho D.pohyb() v render/pribehy/dio.js."""
import json
import os
import sys

import cv2
import numpy as np

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
slozka, jmeno = sys.argv[1], sys.argv[2]
q, okraj, zm = int(sys.argv[3]) if len(sys.argv) > 3 else 84, int(sys.argv[4]) if len(sys.argv) > 4 else 26, float(sys.argv[5]) if len(sys.argv) > 5 else 1.0
S = [cv2.imread(os.path.join(slozka, f), 1) for f in sorted(os.listdir(slozka)) if f.endswith('.png')]
m = json.load(open(slozka + '/misto.json'))
if zm != 1:
    S = [cv2.resize(s, None, fx=zm, fy=zm, interpolation=cv2.INTER_AREA) for s in S]
h, w = S[0].shape[:2]
sl = min(len(S), max(1, int(4096 // w)))
# průhlednost klesá k okrajům výřezu, kromě okrajů, které leží na kraji obrazu
u0, v0, u1, v1 = m['vyrez']
x, y = np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32)
nic = np.full(1, 1e6, np.float32)
d = np.minimum(np.minimum(x if u0 > 0 else nic, w - 1 - x if u1 < 1 else nic)[None], np.minimum(y if v0 > 0 else nic, h - 1 - y if v1 < 1 else nic)[:, None])
a = np.clip(d / okraj, 0, 1)
a = np.broadcast_to((255 * a * a * (3 - 2 * a)).astype(np.uint8), (h, w))
arch = np.zeros((h * -(-len(S) // sl), w * sl, 4), np.uint8)
for i, s in enumerate(S):
    X, Y = i % sl * w, i // sl * h
    arch[Y : Y + h, X : X + w] = np.dstack([s, a])
ven = os.path.join(R, 'dist', 'obr', jmeno + '.webp')
cv2.imwrite(ven, arch, [cv2.IMWRITE_WEBP_QUALITY, q])
f = os.path.join(R, 'src', 'data', 'ilustrace.json')
D = json.load(open(f, encoding='utf-8'))
D[jmeno] = dict(n=len(S), sl=sl, w=w, h=h, v=[round(float(c), 5) for c in m['vyrez']])
open(f, 'w', encoding='utf-8').write(json.dumps(D, ensure_ascii=False, separators=(',', ':'), sort_keys=True))
print(ven, arch.shape, os.path.getsize(ven), 'B,', len(S), 'snímků')

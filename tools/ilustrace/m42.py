"""Mlhovina v Orionu do okna příběhu P17: python3 -I tools/ilustrace/m42.py <heic0601a.jpg>  →  dist/obr/p17_m42.webp a p17_m42_oko.webp
Hubbleova mozaika heic0601a (NASA, ESA, M. Robberto a tým Orion Treasury, CC BY 4.0): střed 5h 35m 9,73s, −5° 24′ 50,3″, pole
30,03′ × 30,03′, sever nahoře (údaje ze stránky esahubble.org). Okraje se vytrácejí do černé, aplikace obraz k obloze přičítá. „Oko“: tyčinky vidí hlavně zelenomodrou a červenou skoro vůbec,
drobnosti splývají a slabé okraje se ztrácejí (váhy barev podle křivky nočního vidění, rozmazání asi 1,2 úhlové minuty)."""
import os
import sys

import cv2
import numpy as np

DO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'dist', 'obr')
A = cv2.imread(sys.argv[1]).astype(np.float32) / 255
h, w = A.shape[:2]
W = 1000
H = round(W * h / w)
A = cv2.resize(A, (W, H), interpolation=cv2.INTER_AREA) ** 2.2
X, Y = np.meshgrid((np.arange(W) + 0.5) / W * 2 - 1, (np.arange(H) + 0.5) / H * 2 - 1)
kr = np.clip((1.0 - np.hypot(X, Y)) / 0.38, 0, 1)
kr = (kr * kr * (3 - 2 * kr))[..., None].astype(np.float32)
poz = np.percentile(A.reshape(-1, 3), 4, axis=0)
F = np.clip(A - poz * 0.9, 0, None) * kr
cv2.imwrite(DO + '/p17_m42.webp', (np.clip(F * 1.08, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 84])
o = 0.42 * F[..., 0] + 0.54 * F[..., 1] + 0.04 * F[..., 2]
s = W / 30.03 * 1.2
o = 0.75 * cv2.GaussianBlur(o, (0, 0), s) + 0.25 * cv2.GaussianBlur(o, (0, 0), s * 0.35)
o = np.clip(o / np.percentile(o, 99.7), 0, 1)
o = o**1.55 * 0.66
O = np.stack([o * 0.93, o * 1.0, o * 0.90], -1)
O = cv2.resize(O, (W // 2, H // 2), interpolation=cv2.INTER_AREA)
cv2.imwrite(DO + '/p17_m42_oko.webp', (np.clip(O, 0, 1) ** (1 / 2.2) * 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 88])
for f in ('p17_m42', 'p17_m42_oko'):
    print(f, os.path.getsize(f'{DO}/{f}.webp'))

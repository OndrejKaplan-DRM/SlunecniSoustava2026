"""Výšky dun z duny.c → dist/krajina/duny.png (512 × 512, dlaždice navazuje).

gcc -O3 -march=native tools/krajina/duny.c -o /tmp/duny/duny -lm && /tmp/duny/duny /tmp/duny/d.raw 512 800 4.2 11 22 0.4
python3 -I tools/krajina/duny.py /tmp/duny/d.raw [náhled.png]
R, G = výška 16 bitů (0–65535), B = největší výška v metrech. Rozteč bodů 5 m, takže strmý svah má u sebe asi 33°."""
import os
import sys

import cv2
import numpy as np

A = 5.0
z = np.fromfile(sys.argv[1], np.float32)
n = int(len(z) ** 0.5)
z = z.reshape(n, n)
P = 24
w = np.pad(z, P, mode='wrap')
# zrnitost po jednotlivých destičkách pryč, hrany sesuvných svahů zůstanou
for _ in range(3):
    w = cv2.bilateralFilter(w, 9, 0.9, 2.6)
w = cv2.GaussianBlur(w, (0, 0), 0.8)[P:-P, P:-P]
w = (w - w.min()) * A
mx = int(np.ceil(w.max()))
q = np.round(w / mx * 65535).astype(np.uint32)
o = np.dstack([np.full((n, n), mx, np.uint32), q & 255, q >> 8]).astype(np.uint8)  # BGR
cil = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'dist', 'krajina', 'duny.png')
cv2.imwrite(cil, o, [cv2.IMWRITE_PNG_COMPRESSION, 9])
gx = (np.roll(w, -1, 1) - np.roll(w, 1, 1)) / 2 / A
gy = (np.roll(w, -1, 0) - np.roll(w, 1, 0)) / 2 / A
print(f'{n} × {n}, výška do {w.max():.1f} m, směrodatná odchylka {w.std():.1f} m, nejstrmější svah {np.degrees(np.arctan(np.hypot(gx, gy).max())):.0f}°, {os.path.getsize(cil)} B')
if len(sys.argv) > 2:
    e = np.radians(16)
    nn = np.dstack([-gx, -gy, np.ones_like(gx)])
    nn /= np.linalg.norm(nn, axis=2, keepdims=True)
    s = np.clip(nn @ np.array([-0.8 * np.cos(e), -0.6 * np.cos(e), np.sin(e)]), 0, 1)
    cv2.imwrite(sys.argv[2], cv2.resize((np.clip(0.18 + 1.6 * s, 0, 1) * 255).astype(np.uint8), (1024, 1024), interpolation=cv2.INTER_CUBIC))

"""Převod vykreslených PNG na WebP do dist/obr/: python3 tools/ilustrace/uloz.py <vstup.png> <jméno> [šířka] [kvalita] [ořez x0,y0,x1,y1 0–1]
Pro dlaň navíc mlha dechu na skle: python3 tools/ilustrace/uloz.py mlha <ruka.png> <jméno> [šířka]"""
import os
import sys

import cv2
import numpy as np

DO = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'dist', 'obr')


def zapis(jm, A, q):
    os.makedirs(DO, exist_ok=True)
    f = os.path.join(DO, jm + '.webp')
    cv2.imwrite(f, A, [cv2.IMWRITE_WEBP_QUALITY, q])
    print(f, A.shape[1], A.shape[0], os.path.getsize(f))


def sum2(h, w, f, sem):
    r = np.random.default_rng(sem)
    A = np.zeros((h, w), np.float32)
    a = 1.0
    for k in range(6):
        n = max(2, int(f * 2**k))
        A += a * cv2.resize(r.random((max(2, n * h // w), n)).astype(np.float32), (w, h), interpolation=cv2.INTER_CUBIC)
        a *= 0.55
    A -= A.min()
    return A / A.max()


def mlha(vstup, jm, w=420):
    """sražený dech kolem ruky na studeném skle: neostrý lem kolem obrysu, zrnitý, dole víc"""
    A = cv2.imread(vstup, cv2.IMREAD_UNCHANGED)
    h = int(w * A.shape[0] / A.shape[1])
    a = cv2.resize(A[..., 3], (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    P = 60
    a = cv2.copyMakeBorder(a, P, P, P, P, cv2.BORDER_CONSTANT)
    a[h + P :] = a[h + P - 1]
    H, W = a.shape
    s = cv2.GaussianBlur(a, (0, 0), 11) * 0.75 + cv2.GaussianBlur(a, (0, 0), 24) * 0.7
    n = 0.62 + 0.55 * sum2(H, W, 9, 3)
    zr = 0.86 + 0.28 * np.random.default_rng(5).random((H, W)).astype(np.float32)
    m = np.clip(s * n * zr, 0, 1) ** 1.25
    O = np.zeros((H, W, 4), np.uint8)
    O[..., :3] = (236, 224, 210)
    O[..., 3] = (np.clip(m, 0, 1) * 150).astype(np.uint8)
    zapis(jm, O, 60)
    print('okraj', P / w)


if __name__ == '__main__':
    if sys.argv[1] == 'mlha':
        mlha(sys.argv[2], sys.argv[3], *[int(x) for x in sys.argv[4:5]])
    else:
        A = cv2.imread(sys.argv[1], cv2.IMREAD_UNCHANGED)
        if len(sys.argv) > 5:
            x0, y0, x1, y1 = [float(v) for v in sys.argv[5].split(',')]
            H, W = A.shape[:2]
            A = A[int(y0 * H) : int(y1 * H), int(x0 * W) : int(x1 * W)]
        w = int(sys.argv[3]) if len(sys.argv) > 3 else A.shape[1]
        if w != A.shape[1]:
            A = cv2.resize(A, (w, round(A.shape[0] * w / A.shape[1])), interpolation=cv2.INTER_AREA)
        zapis(sys.argv[2], A, int(sys.argv[4]) if len(sys.argv) > 4 else 82)

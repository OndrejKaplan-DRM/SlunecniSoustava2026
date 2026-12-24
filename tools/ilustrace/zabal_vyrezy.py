"""Snímky pohybu s průhledným pozadím → jeden obrázek s výřezy (každý jen tak velký, jak je předmět na něm) a jejich místa.
python3 -I tools/ilustrace/zabal_vyrezy.py <složka s PNG> <jméno obrázku> [kvalita] [šířka archu]
Zapíše dist/obr/<jméno>.webp a do src/data/ilustrace.json klíč <jméno> = {W, H, r: [[sx, sy, w, h, x, y], …]}
(sx, sy = místo v archu, x, y = místo ve snímku W × H)."""
import json, os, sys, numpy as np, cv2

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
slozka, jmeno = sys.argv[1], sys.argv[2]
q = int(sys.argv[3]) if len(sys.argv) > 3 else 86
SIR = int(sys.argv[4]) if len(sys.argv) > 4 else 2048
S = [cv2.imread(os.path.join(slozka, f), -1) for f in sorted(os.listdir(slozka)) if f.endswith('.png')]
H, W = S[0].shape[:2]
V = []
for i, s in enumerate(S):
    ys, xs = np.where(s[:, :, 3] > 3)
    x0, x1, y0, y1 = max(0, xs.min() - 2), min(W, xs.max() + 3), max(0, ys.min() - 2), min(H, ys.max() + 3)
    V.append((i, s[y0:y1, x0:x1], x0, y0))
r, x, y, rad = [None] * len(V), 0, 0, 0
kde = []
for i, s, x0, y0 in sorted(V, key=lambda v: -v[1].shape[0]):  # od nejvyšších, po řádcích
    h, w = s.shape[:2]
    if x + w > SIR:
        x, y, rad = 0, y + rad + 2, 0
    r[i] = [int(v) for v in (x, y, w, h, x0, y0)]
    kde.append((s, x, y))
    x, rad = x + w + 2, max(rad, h)
arch = np.zeros((y + rad, SIR, 4), np.uint8)
for s, x, y in kde:
    arch[y:y + s.shape[0], x:x + s.shape[1]] = s
ven = os.path.join(R, 'dist', 'obr', jmeno + '.webp')
cv2.imwrite(ven, arch, [cv2.IMWRITE_WEBP_QUALITY, q])
f = os.path.join(R, 'src', 'data', 'ilustrace.json')
d = json.load(open(f, encoding='utf-8'))
d[jmeno] = {'W': W, 'H': H, 'r': r}
open(f, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, separators=(',', ':'), sort_keys=True))
print(ven, arch.shape, os.path.getsize(ven), 'B,', len(r), 'snímků')

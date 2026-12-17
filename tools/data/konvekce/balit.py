"""Snímky proudění (konvekce.c) → dist/nitro/konvekce_0–3.webp: 160 snímků 1024 × 160, 40 pod sebou v jednom obrázku.
Posledních 28 spočítaných snímků se prolne do prvních 28, aby smyčka navazovala. Řádek 0 snímku = dno vrstvy.
Spuštění: python3 tools/data/konvekce/balit.py <S.raw> [kvalita]"""
import sys, os, numpy as np, cv2
src, q = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 62
N, P, W, H = 160, 28, 1024, 160
S = np.fromfile(src, np.uint8).reshape(-1, H, W)
assert len(S) >= N + P, len(S)
V = S[P:P + N].copy()                       # smyčka = snímky P … P+N−1; na konci se blíží k začátku:
for i in range(P):                           # posledních P snímků smyčky se prolne do snímků 0 … P−1 (předchůdci začátku)
    a = (i + 1) / (P + 1); a = a * a * (3 - 2 * a)
    V[N - P + i] = cv2.addWeighted(S[N + i], 1 - a, S[i], a, 0)
os.makedirs('dist/nitro', exist_ok=True)
b = 0
for k in range(4):
    f = f'dist/nitro/konvekce_{k}.webp'
    cv2.imwrite(f, V[40 * k:40 * k + 40].reshape(40 * H, W), [cv2.IMWRITE_WEBP_QUALITY, q]); b += os.path.getsize(f)
    R = cv2.imread(f, 0).astype(int) - V[40 * k:40 * k + 40].reshape(40 * H, W).astype(int); print(f, os.path.getsize(f), 'B, odchylka průměr', round(float(np.abs(R).mean()), 2), 'max', np.abs(R).max())
print('celkem', b, 'B')

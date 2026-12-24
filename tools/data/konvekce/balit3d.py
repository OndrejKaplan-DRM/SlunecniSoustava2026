"""3D proudění (konvekce3d.c) → dist/nitro/varic.webp: 64 vodorovných vrstev 256 × 256 jako dlaždice 8 × 8 (vrstva 0 = dno vlevo nahoře).
Hodnota = odchylka od střední teploty dané výšky (128 = střed, víc = horký stoupající plyn, míň = chladný klesající).
Spuštění: python3 tools/data/konvekce/balit3d.py <teplota.raw> [kvalita] [výstup]"""
import sys, os, numpy as np, cv2
src, q = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 86
ven = sys.argv[3] if len(sys.argv) > 3 else 'dist/nitro/varic.webp'
D = np.fromfile(src, np.uint8).reshape(64, 256, 256).astype(np.float32)
prum, odch = D.mean((1, 2), keepdims=True), D.std((1, 2), keepdims=True)
# odchylka od střední teploty dané výšky; u dna a u stropu je rozptyl větší, proto se částečně vyrovná
Q = (D - prum) / (0.35 * odch[20:44].mean() + 0.65 * odch)
m = np.percentile(np.abs(Q), 99.7)
D = np.clip(Q / m * 120 + 128, 0, 255).astype(np.uint8)
at = np.vstack([np.hstack([D[8 * r + s] for s in range(8)]) for r in range(8)])
cv2.imwrite(ven, at, [cv2.IMWRITE_WEBP_QUALITY, q])
R = cv2.imread(ven, 0).astype(int) - at.astype(int)
print(ven, at.shape, os.path.getsize(ven), 'B, rozsah', round(float(m), 2), 'odchylka', round(float(np.abs(R).mean()), 2))

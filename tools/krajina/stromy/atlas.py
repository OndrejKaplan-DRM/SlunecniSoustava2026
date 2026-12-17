#!/usr/bin/env python3
"""Atlas stromů (3.0b): 8 pohledů × varianta z bake.mjs → dist/krajina/stromy_a.webp (barva + alfa) a stromy_n.webp
(normála, poloviční rozlišení) a src/data/stromy.js (tabulka variant).

Pohled 768 px se zmenší 4× (průměr s alfou jako vahou = vyhlazené okraje), barva a normála se pak „rozlijí“ do průhledných
míst, aby zmenšeniny textury (mipmapy) nedostaly tmavé nebo modré lemy. Použití:
  python3 -I tools/krajina/stromy/atlas.py /tmp/stromy_raw
"""
import json, os, sys
import numpy as np
from PIL import Image

src = sys.argv[1] if len(sys.argv) > 1 else '/tmp/stromy_raw'
REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
CELL, VIEWS, COLS = 192, 8, 16


def zmensi(rgba, k):
    """průměr k×k s alfou jako vahou; vrací (barva, pokrytí)"""
    h, w = rgba.shape[:2]
    a = rgba[..., 3:4] / 255.0
    c = rgba[..., :3] * a
    c = c.reshape(h // k, k, w // k, k, 3).mean(axis=(1, 3))
    a = a.reshape(h // k, k, w // k, k, 1).mean(axis=(1, 3))
    return np.where(a > 1e-4, c / np.maximum(a, 1e-4), 0), a[..., 0]


def rozlij(c, a, kroku=24):
    """barvu průhledných texelů doplní z okolí (aby zmenšeniny neměly lem)"""
    c = c.copy()
    m = a > 0.02
    for _ in range(kroku):
        if m.all():
            break
        s = np.zeros_like(c)
        n = np.zeros(m.shape)
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            mm = np.roll(m, (dy, dx), axis=(0, 1))
            s += np.roll(c, (dy, dx), axis=(0, 1)) * mm[..., None]
            n += mm
        nove = (~m) & (n > 0)
        c[nove] = s[nove] / n[nove][:, None]
        m = m | nove
    return c


def main():
    M = json.load(open(os.path.join(src, 'seznam.json')))
    n = len(M) * VIEWS
    rows = (n + COLS - 1) // COLS
    A = np.zeros((rows * CELL, COLS * CELL, 4), np.uint8)
    N = np.zeros((rows * CELL // 2, COLS * CELL // 2, 3), np.uint8)
    out = []
    for vi, m in enumerate(M):
        for v in range(VIEWS):
            c = vi * VIEWS + v
            col, row = c % COLS, c // COLS
            ra = np.asarray(Image.open(os.path.join(src, f"{m['id']}_{m['var']}_{v}_a.png")).convert('RGBA'), np.float64)
            rn = np.asarray(Image.open(os.path.join(src, f"{m['id']}_{m['var']}_{v}_n.png")).convert('RGBA'), np.float64)
            k = ra.shape[0] // CELL
            ca, aa = zmensi(ra, k)
            ca = rozlij(ca, aa)
            rn[..., 3] = ra[..., 3]
            cn, an = zmensi(rn, k * 2)
            cn = rozlij(cn, an)
            y, x = row * CELL, col * CELL
            A[y:y + CELL, x:x + CELL, :3] = np.clip(ca + 0.5, 0, 255)
            A[y:y + CELL, x:x + CELL, 3] = np.clip(aa * 255 + 0.5, 0, 255)
            N[y // 2:y // 2 + CELL // 2, x // 2:x // 2 + CELL // 2] = np.clip(cn + 0.5, 0, 255)
        out.append({'id': m['id'], 'c': vi * VIEWS, 'h': [m['hMin'], m['hMax']],
                    'f': round(m['h'] / m['H'], 4), 'y0': round(m['y0'] / m['H'], 4)})
    os.makedirs(os.path.join(REPO, 'dist', 'krajina'), exist_ok=True)
    pa = os.path.join(REPO, 'dist', 'krajina', 'stromy_a.webp')
    pn = os.path.join(REPO, 'dist', 'krajina', 'stromy_n.webp')
    # alfa bez ztrát (ztrátová alfa dává ve zmenšeninách textury tečkované obdélníky) a bez šumu pod 3 %
    A[..., 3] = np.where(A[..., 3] < 8, 0, A[..., 3])
    Image.fromarray(A, 'RGBA').save(pa, quality=88, alpha_quality=100, method=6)
    Image.fromarray(N, 'RGB').save(pn, quality=90, method=6)
    druhy = {}
    for o in out:
        druhy.setdefault(o['id'], []).append([o['c'], o['f'], o['y0']])
    h = {o['id']: o['h'] for o in out}
    js = ('// Vygenerováno tools/krajina/stromy/atlas.py – atlas stromů (EZ-Tree, MIT; palma vlastní). Nepřepisovat ručně.\n'
          '// druh: [výška v m od–do, varianty [první buňka atlasu, velikost rámečku / výška stromu, spodek rámečku / výška]]\n'
          f'export const ATLAS = {{ cols: {COLS}, rows: {rows}, views: {VIEWS}, cell: {CELL} }};\n'
          'export const DRUHY = ' + json.dumps({k: [h[k], v] for k, v in druhy.items()}, ensure_ascii=False) + ';\n')
    open(os.path.join(REPO, 'src', 'data', 'stromy.js'), 'w', encoding='utf8').write(js)
    print('atlas', A.shape[1], '×', A.shape[0], 'variant', len(M), 'buněk', n,
          'velikost %.2f + %.2f MB' % (os.path.getsize(pa) / 1e6, os.path.getsize(pn) / 1e6))


if __name__ == '__main__':
    main()

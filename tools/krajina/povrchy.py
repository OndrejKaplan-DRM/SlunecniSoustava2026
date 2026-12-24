"""Skeny povrchů pro krajinu (3.3): z volných skenů (Poly Haven, ambientCG; vše CC0) složí dist/krajina/povrchy.webp – šedý obraz,
vrstvy pod sebou, v každé čtyři čtverce vedle sebe: světlost (průměr 0,5, lineárně), sklon do u, sklon do v (0,5 = rovina, rozsah
±1,5) a drsnost (u lávy místo ní žár). Ve hře z nich vznikne pole textur RGBA (src/render/povrchy.js).
python3 -I tools/krajina/povrchy.py <složka se skeny> [strana=512] [kvalita=82]
Skeny: Poly Haven <id>_d, _n, _r (1k jpg), ambientCG rozbalené do z_<id>/. Stažení: tools/archiv/sesna_2026-12-24/skeny_povrchu.py"""
import os
import sys
import numpy as np
from PIL import Image

PH, AC = 'ph', 'ac'
# pořadí vrstev = pořadí v src/render/povrchy.js
VRSTVY = [
    ('kamen', PH, 'rock_boulder_dry'),
    ('skala', PH, 'rock_face_03'),
    ('regolit', PH, 'moon_macro_01'),
    ('sterk', PH, 'gravelly_sand'),
    ('snih', PH, 'snow_02'),
    ('led', AC, 'Ice003'),
    ('pisek', PH, 'damp_beach_sand'),
    ('oblazky', PH, 'dry_river_pebbles'),
    ('cedic', PH, 'seaside_rock'),
    ('lava', AC, 'Lava005'),
]


def nacti(p, n):
    return Image.open(p).convert('RGB').resize((n, n), Image.LANCZOS)


def lin(a):
    a = np.asarray(a, np.float32) / 255
    return np.where(a <= 0.04045, a / 12.92, ((a + 0.055) / 1.055) ** 2.4)


def main():
    D, n, q = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 512, int(sys.argv[3]) if len(sys.argv) > 3 else 82
    out = np.zeros((n * len(VRSTVY), n * 4), np.uint8)
    for k, (jm, kde, kod) in enumerate(VRSTVY):
        f = (lambda t: f'{D}/{kod}_{t}.jpg') if kde == PH else (lambda t: f"{D}/z_{kod}/{kod}_1K-JPG_{dict(d='Color', n='NormalGL', r='Roughness', e='Emission')[t]}.jpg")
        c = lin(nacti(f('d'), n)) @ np.array([0.2126, 0.7152, 0.0722], np.float32)
        c = np.clip(0.5 * c / c.mean(), 0, 1)
        N = np.asarray(nacti(f('n'), n), np.float32) / 255 * 2 - 1
        nz = np.maximum(N[..., 2], 0.15)
        # řádky obrazu jdou dolů = +v; normála OpenGL má +Y nahoru
        su, sv = -N[..., 0] / nz, N[..., 1] / nz
        su, sv = su - su.mean(), sv - sv.mean()
        enc = lambda s: np.clip(0.5 + s / 3, 0, 1)
        r = lin(nacti(f('e'), n)) @ np.array([0.45, 0.45, 0.10], np.float32) if jm == 'lava' else np.asarray(nacti(f('r'), n), np.float32)[..., 0] / 255
        if jm == 'lava':
            r = np.clip((r / np.percentile(r, 99.5)) ** 0.5, 0, 1)
        for i, a in enumerate((c, enc(su), enc(sv), r)):
            out[k * n : (k + 1) * n, i * n : (i + 1) * n] = np.round(a * 255)
        print(jm, kod, 'sklon', round(float(np.hypot(su, sv).mean()), 3), 'drsnost', round(float(r.mean()), 3), 'světlost σ', round(float(c.std() * 2), 3))
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'dist', 'krajina', 'povrchy.webp')
    Image.fromarray(out).save(p, quality=q, method=6)
    print(out.shape, os.path.getsize(p))


if __name__ == '__main__':
    main()

"""Sedí reliéf na barevné mapě tělesa? python3 -I tools/maps/sedi_relief.py <id>[=soubor.webp] …

Barevné mapy mají zapečené stínování, takže jejich jemná kresba souvisí se sklony terénu. Korelace při posunu v délce (krok 0,125°) musí mít
vrchol u nuly; jiný posun znamená, že zdroj výšek začíná jinde nebo má jiný nultý poledník (Vesta: 150°)."""
import os, sys
import numpy as np
from PIL import Image, ImageFilter

Image.MAX_IMAGE_PIXELS = None
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../dist/maps/hi')
W = 2880


def jemne(im):
    return (np.asarray(im, np.float32) - np.asarray(im.filter(ImageFilter.GaussianBlur(9)), np.float32))[W // 10 : W * 2 // 5]


for a in sys.argv[1:]:
    i, _, f = a.partition('=')
    r = Image.open(f or os.path.join(D, i + '_relief.webp')).convert('L')
    w = r.size[0]
    M = jemne(Image.open(os.path.join(D, i + '.webp')).convert('L').resize((W, W // 2), Image.LANCZOS))
    for n, y in (('k východu', 0), ('k severu', w // 2)):
        s = jemne(r.crop((0, y, w, y + w // 2)).resize((W, W // 2), Image.BOX))
        c = np.fft.irfft(np.fft.rfft(M, axis=1) * np.conj(np.fft.rfft(s, axis=1)), axis=1).sum(0) / np.sqrt((M**2).sum() * (s**2).sum())
        k = int(np.argmax(np.abs(c)))
        print('%-8s sklon %-9s vrchol %+.3f při posunu %+.3f°, bez posunu %+.3f' % (i, n, c[k], ((k + W // 2) % W - W // 2) * 360 / W, c[0]))

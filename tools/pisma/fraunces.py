"""Titulkové písmo příběhů: Fraunces (SIL OFL 1.1) ořezané na češtinu, tři řezy po ~20 kB.
python3 tools/pisma/fraunces.py <složka package/files z @fontsource-variable/fraunces> dist/fonts"""
import os
import sys
import tempfile

from fontTools.merge import Merger
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ZN = ''.join(chr(c) for c in range(0x20, 0x7F)) + 'áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽäöüÄÖÜ„“‚‘’”«»–—…·×÷±−≈≤≥→°′″µ½¼¾²³¹€©§ø\u00a0\u2009\u202f'
D, V = sys.argv[1], sys.argv[2]
for jm, rez, w in (('fraunces-420', 'normal', 420), ('fraunces-650', 'normal', 650), ('fraunces-420i', 'italic', 420)):
    casti = []
    videt = set()
    for cast in ('latin', 'latin-ext'):
        f = TTFont(f'{D}/fraunces-{cast}-full-{rez}.woff2')
        f.flavor = None
        f = instantiateVariableFont(f, dict(opsz=96, SOFT=70, WONK=0, wght=w))
        o = Options()
        o.layout_features = ['kern', 'liga', 'lnum', 'locl', 'mark', 'mkmk', 'ccmp']
        o.notdef_outline = True
        s = Subsetter(o)
        cm = set(f.getBestCmap())
        z = {ord(c) for c in ZN} & cm - videt
        videt |= z
        s.populate(unicodes=z)
        s.subset(f)
        t = tempfile.mktemp('.ttf')
        f.save(t)
        casti.append(t)
    m = Merger().merge(casti)
    for r in m['name'].names:
        if r.nameID in (1, 4, 16):
            r.string = 'S200 Fraunces'
    m.flavor = 'woff2'
    c = os.path.join(V, jm + '.woff2')
    m.save(c)
    print(c, os.path.getsize(c), 'chybí:', ''.join(x for x in ZN if ord(x) not in m.getBestCmap()))

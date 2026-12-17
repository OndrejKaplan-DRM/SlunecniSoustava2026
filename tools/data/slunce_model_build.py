#!/usr/bin/env python3
"""Nitro Slunce pro řez, ponor a vzorek (3.1): z Modelu S udělá src/data/slunce_model.js.

Zdroj: Model S, J. Christensen-Dalsgaard a kol. (1996), Science 272, 1286–1292, soubor fgong.l5bi.d.15
(https://users-phys.au.dk/~jcd/solar_models/). Formát FGONG: 5 řádků hlavičky, pak 25 veličin na bod (5 sloupců E16.9).
Veličiny (popis formátu tamtéž): 1 r, 2 ln q, 3 T, 4 p, 5 ρ, 6 X, 7 L_r, 8 κ, 9 ε, 16 r_X (rychlost úbytku vodíku), 17 Z – vše v CGS.
Vybere uzly, spočítá je interpolací a ověří, že aplikace z nich dostane totéž co z plného modelu (chyba do 1 %).
Použití: python3 -I tools/data/slunce_model_build.py [fgong.l5bi.d.15]   (bez souboru si ho stáhne do /tmp)
"""
import os, re, sys, urllib.request
import numpy as np

URL = 'https://users-phys.au.dk/~jcd/solar_models/fgong.l5bi.d.15'
f = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fgong.l5bi.d.15'
if not os.path.exists(f):
    urllib.request.urlretrieve(URL, f)
L = open(f).read().split('\n')
nn, iconst, ivar, _ = map(int, L[4].split())
v = [float(x) for x in re.findall(r'[-+ ]?\d\.\d{9}E[-+]\d{2}', ''.join(l.ljust(80) for l in L[5:] if l.strip()))]
M, R, LS = v[:3]
V = np.array(v[iconst:iconst + nn * ivar]).reshape(nn, ivar)
V = V[np.argsort(V[:, 0])]
r = V[:, 0] / R
sl = {'T': V[:, 2], 'rho': V[:, 4], 'p': V[:, 3], 'X': V[:, 5], 'Z': V[:, 16], 'L': V[:, 6] / LS, 'kap': V[:, 7], 'eps': V[:, 8],
      'tau': V[:, 5] / np.maximum(np.abs(V[:, 15]), 1e-60) / 3.15576e7}
uz = sorted(set([0.0, 0.01, 0.02, 0.03, 0.04] + [round(x, 3) for x in np.arange(0.05, 0.70, 0.05)] + [0.7, 0.713, 0.75, 0.8, 0.85, 0.9, 0.95, 0.98, 0.99,
                0.995, 0.999, 1.0]))
LOG = {'T', 'rho', 'p', 'kap', 'eps', 'tau'}


def hod(k, x):
    y = sl[k]
    if k in LOG:
        return float(np.exp(np.interp(x, r, np.log(np.maximum(y, 1e-30)))))
    return float(np.interp(x, r, y))


# uzly se přidávají tam, kde je interpolace nejhorší, dokud chyba T, ρ i p neklesne pod 1 %
xs = np.linspace(0.0005, 0.999, 6000)
plne = {k: np.exp(np.interp(xs, r, np.log(sl[k]))) for k in ('T', 'rho', 'p')}
while True:
    nej = (0, 0, '')
    for k in plne:
        a = np.exp(np.interp(xs, uz, [np.log(hod(k, x)) for x in uz]))
        e = np.abs(a / plne[k] - 1)
        if e.max() > nej[0]: nej = (float(e.max()), float(xs[e.argmax()]), k)
    if nej[0] < 0.01 or len(uz) > 160: break
    uz = sorted(set(uz + [round(nej[1], 4)]))
print(f'největší odchylka interpolace {100 * nej[0]:.2f} % ({nej[2]}, r = {nej[1]:.4f})')
tab = [[x] + [hod(k, x) for k in ('T', 'rho', 'p', 'X', 'Z', 'L', 'kap', 'eps')] for x in uz]
fmt = lambda x: f'{x:.4g}'
out = ['// Nitro Slunce po vrstvách – GENEROVÁNO skriptem tools/data/slunce_model_build.py, neupravovat ručně.',
       '// Zdroj: Model S, Christensen-Dalsgaard a kol. (1996), Science 272, 1286 (fgong.l5bi.d.15). Sloupce:',
       '// r/R, T [K], ρ [g/cm³], p [bar], podíl vodíku X, podíl těžších prvků Z, podíl výkonu vzniklý uvnitř L/L☉, opacita κ [cm²/g],',
       '// výkon ε [erg/(g·s)].',
       f'export const MODEL_R = {R / 1e5:.0f}; /* poloměr v modelu, km */',
       'export const MODEL = [']
for q in tab:
    q = list(q); q[3] *= 1e-6
    if q[8] < 1e-9: q[8] = 0
    out.append('  [' + ', '.join(fmt(x) for x in q) + '],')
out.append('];')
# stáří protonu v samém středu a čtvrtinová, poloviční, 99% hranice výkonu
out.append(f'/* průměrná doba, než proton v daném místě shoří: střed {hod("tau", 0) / 1e9:.1f} mld. let, 0,1 R {hod("tau", .1) / 1e9:.0f} mld. let */')
p = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../src/data/slunce_model.js')
open(p, 'w', encoding='utf8').write('\n'.join(out) + '\n')
print('uzlů', len(tab), '→', os.path.normpath(p))
for fr in (.5, .9, .99):
    print(f'{fr:.0%} výkonu vzniká do r = {float(np.interp(fr, sl["L"], r)):.3f} R')

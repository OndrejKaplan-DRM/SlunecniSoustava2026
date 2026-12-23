"""Sloučí údaje ke snímkům (matice kamery, poloha a velikost kuličky) do src/data/ilustrace.json: python3 -I tools/ilustrace/data.py <složka s PNG a JSON>"""
import glob
import json
import os
import sys

f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'data', 'ilustrace.json')
d = json.load(open(f)) if os.path.exists(f) else {}
for q in sorted(glob.glob(sys.argv[1] + '/*.json')):
    jm = os.path.basename(q)[:-5]
    if jm.endswith('_m') or jm.endswith('_m_v'):
        continue
    o = json.load(open(q))
    o.pop('w', None), o.pop('h', None)
    if 'm' in o:
        o['m'] = [[round(v, 7) for v in r] for r in o['m']]
    d[jm] = o
json.dump(d, open(f, 'w'), separators=(',', ':'), sort_keys=True)
print(list(d), os.path.getsize(f))

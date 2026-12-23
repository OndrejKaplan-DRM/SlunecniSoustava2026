"""Body lidí na Zemi pro kostku cukru (P16, 3.2): 3 600 bodů vybraných podle velikosti sídel (Natural Earth, 10m populated places,
volné dílo), rozptýlených kolem sídel; výstup src/data/lide_svet.json = [délka·10, šířka·10, …]"""
import json
import math
import os
import random
import sys

random.seed(8)
d = json.load(open(sys.argv[1]))['features']
P = [(f['geometry']['coordinates'], max(f['properties'].get('pop_max') or 0, 3000)) for f in d]
w = [p**0.82 for _, p in P]
o = []
for (lo, la), p in random.choices(P, w, k=3600):
    r = random.gauss(0, 1.15)
    f = random.uniform(0, 2 * math.pi)
    o += [round((lo + r * math.cos(f) / max(0.3, math.cos(math.radians(la)))) * 10), round((la + r * math.sin(f)) * 10)]
f = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'data', 'lide_svet.json')
json.dump(o, open(f, 'w'), separators=(',', ':'))
print(len(o) // 2, os.path.getsize(f))

#!/usr/bin/env python3
"""Číslo slunečních skvrn pro model Slunce (3.0): zdroje → src/data/slunce_ssn.js.

Vstupy (stažené 17. 12. 2026, kopie v zdroje/slunce_cyklus/):
  - NOAA SWPC observed-solar-cycle-indices.json: měsíční číslo skvrn (SILSO, verze 2) od 1749-01,
  - NOAA SWPC predicted-solar-cycle.json: předpověď cyklu 25 do 2030-12,
  - SILSO snytotcsv: roční průměry od 1700.
Výstup: měsíční řada (celá čísla), roční 1700–1748, předpověď, začátky cyklů (minima 13měsíčního
vyhlazení, nalezená stejně jako SILSO) a průměrná výška cyklu pro ilustraci mimo data.
Použití: python3 -I tools/data/slunce_ssn.py <obs.json> <pred.json> <rocne.csv>
"""
import json, sys

obs, pred, roc = sys.argv[1:4]
o = json.load(open(obs)); p = json.load(open(pred))
assert o[0]['time-tag'] == '1749-01'
m = [max(0.0, x['ssn']) for x in o]
last = o[-1]['time-tag']
pp = [x for x in p if x['time-tag'] > last]
yr = {}
for line in open(roc):
    a = [s.strip() for s in line.split(';')]
    if len(a) > 1 and a[0]:
        yr[float(a[0])] = max(0.0, float(a[1]))
y0 = [yr[y + 0.5] for y in range(1700, 1749)]
n = len(m)
sm = [None] * n
for i in range(6, n - 6):
    sm[i] = (0.5 * m[i - 6] + 0.5 * m[i + 6] + sum(m[i - 5:i + 6])) / 12
mins = []
for i in range(6, n - 6):
    lo, hi = max(6, i - 48), min(n - 7, i + 48)
    if all(sm[i] <= sm[j] for j in range(lo, hi + 1)):
        if not mins or i - mins[-1] >= 60:
            mins.append(i)
starts = [round(1749 + i / 12, 3) for i in mins]
maxs = []
for a, b in zip(mins, mins[1:]):
    maxs.append(max(sm[a:b]))
avg = sum(maxs) / len(maxs)
# Lepší začátek cyklu 26 než konec předpovědi zatím není: minimum předpovědi (NOAA)
pmin = min(range(len(pp)), key=lambda i: pp[i]['predicted_ssn'])
start26 = 2026 + 11 / 12 + (pmin + 1) / 12
js = f"""// Soustava 200 – číslo slunečních skvrn (SILSO, verze 2) pro model Slunce. Generuje tools/data/slunce_ssn.py, neupravovat ručně.
// Měsíční řada od 1749-01 do {last} (NOAA SWPC, data SILSO / Royal Observatory of Belgium), roční průměry 1700–1748 (SILSO),
// předpověď NOAA SWPC do {pp[-1]['time-tag']}. Začátky cyklů = minima 13měsíčního vyhlazení (shodují se s tabulkou SILSO).
export const SSN_M0 = 1749; // rok prvního měsíce
export const SSN_M = {json.dumps([round(v) for v in m], separators=(',', ':'))};
export const SSN_Y0 = 1700;
export const SSN_Y = {json.dumps([round(v, 1) for v in y0], separators=(',', ':'))};
export const SSN_P = {json.dumps([round(x['predicted_ssn'], 1) for x in pp], separators=(',', ':'))}; // od měsíce po {last}
export const CYKLY = {json.dumps(starts + [round(start26, 3)], separators=(',', ':'))}; // začátky cyklů 1–26 (desetinný rok)
export const PRUMER_MAX = {round(avg, 1)}; // průměrná výška vyhlazeného maxima cyklů 1–24
"""
open('src/data/slunce_ssn.js', 'w').write(js)
print('měsíců', n, 'poslední', last, 'předpověď', len(pp), 'cyklů', len(starts) + 1, 'průměr max', round(avg, 1), 'start 26 ~', round(start26, 2))

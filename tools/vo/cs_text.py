"""Pomocné funkce pro český mluvený text (3.0): čísla slovy, normalizace pro porovnání s přepisem, dělení na věty.
Shodné s tools/vo/namluv.py a se src/core/rec.js (vety)."""
import re

JEDN = 'nula jedna dva tři čtyři pět šest sedm osm devět'.split()
NAST = 'deset jedenáct dvanáct třináct čtrnáct patnáct šestnáct sedmnáct osmnáct devatenáct'.split()
DES = ['', '', 'dvacet', 'třicet', 'čtyřicet', 'padesát', 'šedesát', 'sedmdesát', 'osmdesát', 'devadesát']
STA = ['', 'sto', 'dvě stě', 'tři sta', 'čtyři sta', 'pět set', 'šest set', 'sedm set', 'osm set', 'devět set']


def cislo(n):
    """celé číslo slovy (jen pro porovnání přepisu – tvar nemusí sedět s pádem)"""
    if n < 10: return JEDN[n]
    if n < 20: return NAST[n - 10]
    if n < 100: return DES[n // 10] + ('' if n % 10 == 0 else ' ' + JEDN[n % 10])
    if n < 1000: return STA[n // 100] + ('' if n % 100 == 0 else ' ' + cislo(n % 100))
    if n < 10000:
        t = n // 1000
        return ('tisíc' if t == 1 else cislo(t) + (' tisíce' if t < 5 else ' tisíc')) + ('' if n % 1000 == 0 else ' ' + cislo(n % 1000))
    return str(n)


def norm(s):
    s = s.lower().replace('–', ' ').replace('-', ' ')
    s = re.sub(r'(\d+),(\d+)', lambda m: cislo(int(m.group(1))) + ' celé ' + ' '.join(cislo(int(c)) for c in m.group(2)), s)
    s = re.sub(r'\d+', lambda m: cislo(int(m.group(0))), s)
    s = re.sub(r'[^\w\s]', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


def vety(t):
    """rozdělí text na věty; dlouhé věty (> 34 slov) ještě u středníku, dvojtečky nebo pomlčky"""
    t = re.sub(r'\s+', ' ', t.strip())
    out = []
    for v in re.split(r'(?<=[.!?…])\s+(?=[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ„"(0-9])', t):
        if len(v.split()) > 34:
            out += [x.strip() for x in re.split(r'(?<=[;:])\s+|\s+–\s+', v) if x.strip()]
        else:
            out.append(v)
    return out



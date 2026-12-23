"""Vlastní ikonové písmo aplikace (3.2): znaky emoji a symboly rozhraní dostanou jednotný dvoutónový tvar v barvě textu, stejný ve
Windows, na telefonu i v obrázku. Předlohy: Phosphor Icons 2.1.1, řez duotone (MIT, github.com/phosphor-icons/core), hvězdářské
ikony (dalekohled, fáze Měsíce, zatmění, kometa, galaxie, planetka, družice…) vlastní kresba níže.
  npm pack @phosphor-icons/core && tar xzf …            (rozbalené assets)
  python3 tools/ikony/build.py <složka assets> dist/fonts/ikony.woff2
Výstup: COLRv1 (dvě vrstvy v barvě textu: výplň 26 %, kresba 100 %); prohlížeč bez COLRv1 ukáže jen kresbu."""
import re
import sys

from fontTools.colorLib.builder import buildCOLR
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path

ASSETS, OUT = sys.argv[1], sys.argv[2]
EM = 1000
K = 1180 / 256  # kresba 1,18 em, posazená kousek pod účaří
POSUN = -225
SIRKA = 1240

# znak → jméno ikony Phosphor (duotone), nebo „*jméno“ = vlastní kresba
M = {
    '☰': 'list', '🚀': 'rocket-launch', '▶': 'play', '🔭': '*dalekohled', '☀': 'sun', '🎯': 'crosshair', '📍': 'map-pin', '✕': 'x', '🛬': '*pristani',
    '🌑': '*nov', '✨': 'sparkle', '⏸': 'pause', '✓': 'check', '📚': 'books', '🪨': '*planetka', '⏩': 'fast-forward', '🌍': 'globe-hemisphere-east',
    '🔊': 'speaker-high', '🎧': 'headphones', '☁': 'cloud', '⌂': 'house-simple', '🎬': 'film-slate', '📏': 'ruler', '📷': 'camera', '☄': '*kometa',
    '⭐': 'star', '🕰': 'clock-counter-clockwise', '💍': 'planet', '⚖': 'scales', '🪐': 'planet', '🧒': 'smiley', '🎵': 'music-notes', '🌕': '*uplnek',
    '💥': '*vybuch', '🌫': 'cloud-fog', '🛸': 'flying-saucer', '⏪': 'rewind', '💡': 'lightbulb', '🦘': 'arrow-fat-lines-up', '🎨': 'palette', '🧭': 'compass',
    '✅': 'check-circle', '🎓': 'graduation-cap', '🗂': 'cards-three', '🌅': 'sun-horizon', '🌙': 'moon', '✔': 'check', '🌊': 'waves', '🟠': 'circle',
    '🙈': 'eye-slash', '🌌': '*galaxie', '🔎': 'magnifying-glass-plus', '🔆': 'sun-dim', '🔥': 'fire', '🛰': '*druzice', '🔍': 'magnifying-glass', '🌐': 'globe',
    '🔦': 'flashlight', '🔄': 'arrows-clockwise', '⌃': 'caret-up', '⏭': 'skip-forward', '◯': 'circle', '🚶': 'person-simple-walk', '⛶': 'corners-out',
    '🧊': 'cube', '⌗': 'hash', '📋': 'clipboard-text', '🔪': 'knife', '⚪': 'circle', '◀': '*zpet', '🪩': 'sphere', '🛠': 'wrench', '⌄': 'caret-down',
    '🌬': 'wind', '👉': 'hand-pointing', '⏯': 'play-pause', '🌋': '*sopka', '💨': 'wind', '⛈': 'cloud-lightning', '🏔': 'mountains', '💚': 'heart',
    '💜': 'heart', '💛': 'heart', '🏋': 'barbell', '🫥': 'circle-dashed', '📓': 'notebook', '🏷': 'tag', '👆': 'hand-tap', '🤏': 'arrows-in-simple',
    '🎖': 'medal-military', '🏅': 'medal', '🏆': 'trophy', '↻': 'arrow-clockwise', '🫧': 'circles-three', '🎂': 'cake', '✈': 'airplane-tilt', '🌗': '*ctvrt',
    '🗺': 'map-trifold', '⏎': 'key-return', '🚗': 'car', '🖖': 'hand-waving', '🔇': 'speaker-slash', '🐬': 'fish', '🃏': 'cards', '🖥': 'monitor',
    '🧰': 'toolbox', '📐': 'triangle', '🧍': 'person-simple', '🧾': 'receipt', '🌘': '*srpek', '↩': 'arrow-u-up-left', '⏱': 'timer', '❓': 'question',
    '🎲': 'dice-five', '📝': 'note-pencil', '🕐': 'clock', '🌡': 'thermometer', '📱': 'device-mobile', '🤖': 'robot', '⚙': 'gear-six', '🌠': 'shooting-star',
    '🧲': 'magnet', '⚡': 'lightning', '💧': 'drop', '❄': 'snowflake', '🧪': 'flask', '🧬': 'dna', '⚛': 'atom', '🌱': 'plant', '👶': 'baby', '🦕': 'footprints',
    '🏠': 'house', '⏳': 'hourglass-medium', '📖': 'book-open-text', '🎤': 'microphone', '🔒': 'lock-simple', '✏': 'pencil-simple', '🎁': 'gift', '🔔': 'bell',
    '\ue001': '*dioda', '\ue002': '*konvice', '\ue003': 'train', '\ue004': 'nuclear-plant', '\ue005': 'cooking-pot', '\ue006': 'hourglass-medium', '\ue007': 'mouse', '\ue008': 'mouse-scroll', '\ue009': 'mouse-left-click', '\ue00a': 'hand-swipe-right', '\ue00b': 'arrows-out-simple',
    '🌒': '*srpek2', '🌓': '*ctvrt2', '🌔': '*dorust', '🌖': '*couva', '🔗': 'link-simple', '👁': 'eye', '🧑': 'user', '🎈': 'balloon', '🏁': 'flag-checkered',
}
kr = lambda x, y, r: f'M{x - r},{y}a{r},{r},0,1,0,{2 * r},0a{r},{r},0,1,0,{-2 * r},0Z'
kd = lambda x, y, r: f'M{x - r},{y}a{r},{r},0,1,1,{2 * r},0a{r},{r},0,1,1,{-2 * r},0Z'  # opačný směr = díra
mk = lambda x, y, r, t=8: kr(x, y, r + t) + kd(x, y, r - t)  # mezikruží
# vlastní kresby v poli 256 × 256: (výplň, kresba); tah 16 jako u Phosphoru
V = {
    'dalekohled': ('M52,132L176,60L200,102L76,174Z', 'M172.7,49a8,8,0,0,1,10.9,2.9l28,48.5a8,8,0,0,1-2.9,10.9L84.5,183a8,8,0,0,1-10.9-2.9L45.6,131.6a8,8,0,0,1,2.9-10.9ZM173.7,66.8L63.4,130.5L83.5,165.2L193.8,101.5ZM204,37a8,8,0,0,1,10.9,2.9l28,48.5a8,8,0,0,1-13.9,8L201,47.9A8,8,0,0,1,204,37ZM33,138.6a8,8,0,0,1,10.9,2.9l14,24.3a8,8,0,0,1-13.9,8L30,149.5A8,8,0,0,1,33,138.6ZM128,150a8,8,0,0,1,8,8v66a8,8,0,0,1-16,0V158A8,8,0,0,1,128,150ZM112.6,152.4a8,8,0,0,1,3,10.9L79.8,227.7a8,8,0,1,1-14-7.8l35.9-64.4A8,8,0,0,1,112.6,152.4ZM143.4,152.4a8,8,0,0,1,10.9,3.1l35.9,64.4a8,8,0,1,1-14,7.8L140.4,163.3A8,8,0,0,1,143.4,152.4Z'),
    'pristani': ('M96,40h64l-8,88h-48Z', 'M128,24a8,8,0,0,1,8,8V148.7l34.3-34.4a8,8,0,0,1,11.4,11.4l-48,48a8,8,0,0,1-11.4,0l-48-48a8,8,0,0,1,11.4-11.4L120,148.7V32A8,8,0,0,1,128,24ZM40,208c24,-20,56,-28,88,-28s64,8,88,28a8,8,0,0,1-10.4,12.2c-20-17-48-24.2-77.6-24.2s-57.6,7.2-77.6,24.2A8,8,0,0,1,40,208Z'),
    'nov': (kr(128, 128, 92), mk(128, 128, 92)),
    'uplnek': (kr(128, 128, 92), mk(128, 128, 92) + mk(100, 100, 18, 6) + mk(160, 142, 26, 6) + mk(104, 170, 10, 5) + mk(158, 84, 8, 4)),
    'ctvrt': ('M128,36a92,92,0,0,0,0,184Z', mk(128, 128, 92) + 'M120,40h16v176h-16Z'),
    'ctvrt2': ('M128,36a92,92,0,0,1,0,184Z', mk(128, 128, 92) + 'M120,40h16v176h-16Z'),
    'srpek': ('M128,36a92,92,0,0,0,0,184c-34,-24,-52,-54,-52,-92S94,60,128,36Z', 'M131,28a100,100,0,1,0,0,200a8,8,0,0,0,1.6-14.6C102,193.6,84,163.5,84,128S102,62.4,132.6,42.6A8,8,0,0,0,131,28ZM103.6,48.3C80.3,69.2,68,96.6,68,128s12.3,58.8,35.6,79.7a84,84,0,0,1,0-159.4Z'),
    'srpek2': ('M128,36a92,92,0,0,1,0,184c34,-24,52,-54,52,-92S162,60,128,36Z', 'M125,28a100,100,0,1,1,0,200a8,8,0,0,1-1.6-14.6C154,193.6,172,163.5,172,128S154,62.4,123.4,42.6A8,8,0,0,1,125,28ZM152.4,48.3C175.7,69.2,188,96.6,188,128s-12.3,58.8-35.6,79.7a84,84,0,0,0,0-159.4Z'),
    'dorust': ('M128,36a92,92,0,0,1,0,184c-34,-24,-52,-54,-52,-92S94,60,128,36Z', mk(128, 128, 92) + 'M124,42c-28,22,-44,52,-44,86s16,64,44,86l10,-12c-24,-19,-38,-45,-38,-74s14,-55,38,-74Z'),
    'couva': ('M128,36a92,92,0,0,0,0,184c34,-24,52,-54,52,-92S162,60,128,36Z', mk(128, 128, 92) + 'M132,42c28,22,44,52,44,86s-16,64,-44,86l-10,-12c24,-19,38,-45,38,-74s-14,-55,-38,-74Z'),
    'planetka': ('M84,52L150,38L206,78L222,138L186,196L120,216L56,186L34,124Z', 'M148.3,30.2a8,8,0,0,1,6.3,1.3l56,40a8,8,0,0,1,3.1,4.4l16,60a8,8,0,0,1-.9,6.3l-36,58a8,8,0,0,1-4.5,3.4l-66,20a8,8,0,0,1-5.7-.4l-64-30a8,8,0,0,1-4.1-4.6l-22-62a8,8,0,0,1,.7-6.8l50-72a8,8,0,0,1,4.9-3.3ZM88.7,59.2L42.8,125.2L62.6,180L120.6,207.4L180.9,189L213.4,136.8L199.2,83.5L148.1,46.9Z' + mk(108, 112, 20, 7) + mk(160, 150, 13, 6) + mk(160, 90, 7, 4)),
    'kometa': (kr(88, 168, 48), mk(88, 168, 48) + 'M122.3,106.3L205.7,22.9A8,8,0,0,1,217,34.3L133.7,117.7A8,8,0,0,1,122.3,106.3ZM146.3,138.3L229.7,54.9A8,8,0,0,1,241,66.3L157.7,149.7A8,8,0,0,1,146.3,138.3ZM88.3,92.3L149.7,30.9A8,8,0,0,1,161,42.3L99.7,103.7A8,8,0,0,1,88.3,92.3Z'),
    'saturn': (kr(128, 128, 58), 'M128,62a66,66,0,1,0,66,66A66,66,0,0,0,128,62Zm0,116a50,50,0,1,1,50,-50A50,50,0,0,1,128,178Z' + 'M239.6,72.2c-6.5,-13.6,-27,-15.6,-56.6,-7.6l4.2,15.4c22.6,-6.1,35.7,-4.6,38,-0.9c3.8,8,-18.8,31.6,-66.6,56.8c-47.9,25.2,-80.3,29.6,-85.4,23.1c-0.7,-1.5,-0.6,-9.2,16.2,-24.3l-10.7,-11.9c-19.2,17.3,-26.4,32.5,-20.3,43.4c4,7.9,13.6,11.4,27,11.4c20.7,0,50.5,-9.3,80.6,-25.6C214.8,125.4,249.5,93.4,239.6,72.2Z'),
    'vybuch': ('M128,60L144,100L186,86L164,124L200,148L158,152L160,196L128,168L96,196L98,152L56,148L92,124L70,86L112,100Z', 'M128,28a8,8,0,0,1,7.4,5L150,69.4L187.4,57a8,8,0,0,1,9.4,11.6L177.2,102.5L213.1,126.4a8,8,0,0,1-3.7,14.6L167.2,145L169.2,188a8,8,0,0,1-13.3,6.4L128,170.6L100.1,194.4A8,8,0,0,1,86.8,188L88.8,145L46.6,141a8,8,0,0,1-3.7-14.6L78.8,102.5L59.2,68.6A8,8,0,0,1,68.6,57L106,69.4L120.6,33A8,8,0,0,1,128,28ZM128,57.5L117.9,82.6a8,8,0,0,1-9.9,4.6L84,79.2L96.5,100.9a8,8,0,0,1-2.5,10.6L71.4,126.6L97.8,129.1a8,8,0,0,1,7.2,8.3L103.7,170.6L122.8,154.2a8,8,0,0,1,10.4,0L152.3,170.6L151,137.4a8,8,0,0,1,7.2,-8.3L184.6,126.6L162,111.5a8,8,0,0,1,-2.5,-10.6L172,79.2L148,87.2a8,8,0,0,1,-9.9,-4.6Z'),
    'galaxie': (kr(128, 128, 30), mk(128, 128, 24) + 'M128,48c52,0,88,34,88,78c0,38,-28,66,-62,74a8,8,0,0,1,-4,-15.5c27,-6.5,50,-28.5,50,-58.5c0,-35,-29,-62,-72,-62a8,8,0,0,1,0,-16ZM128,208c-52,0,-88,-34,-88,-78c0,-38,28,-66,62,-74a8,8,0,0,1,4,15.5c-27,6.5,-50,28.5,-50,58.5c0,35,29,62,72,62a8,8,0,0,1,0,16ZM86,90a8,8,0,0,1,11.3,1c-8,7,-15,20,-15,37a8,8,0,0,1,-16,0C66.300,111,74,98,86,90ZM170,166a8,8,0,0,1,-11.3,-1c8,-7,15,-20,15,-37a8,8,0,0,1,16,0C189.7,145,182,158,170,166Z'),
    'druzice': ('M104,104L128,80L176,128L152,152Z', 'M122.3,74.300a8,8,0,0,1,11.4,0l48,48a8,8,0,0,1,0,11.4l-24,24a8,8,0,0,1-11.4,0l-48,-48a8,8,0,0,1,0,-11.4ZM128,91.300L115.300,104L152,140.700L164.700,128ZM54.300,34.300a8,8,0,0,1,11.400,0l44,44a8,8,0,0,1,0,11.400l-28,28a8,8,0,0,1-11.400,0l-44,-44a8,8,0,0,1,0,-11.400ZM60,51.300L43.300,68L76,100.700L92.700,84ZM174.300,138.300a8,8,0,0,1,11.400,0l44,44a8,8,0,0,1,0,11.400l-28,28a8,8,0,0,1-11.400,0l-44,-44a8,8,0,0,1,0,-11.400ZM180,155.300L163.300,172L196,204.700L212.700,188ZM94.300,161.700a8,8,0,0,1,0,-11.400l12,-12a8,8,0,0,1,11.400,11.400l-12,12A8,8,0,0,1,94.300,161.700ZM40,152a8,8,0,0,1,8,8a48,48,0,0,0,48,48a8,8,0,0,1,0,16a64,64,0,0,1,-64,-64A8,8,0,0,1,40,152ZM72,152a8,8,0,0,1,8,8a16,16,0,0,0,16,16a8,8,0,0,1,0,16a32,32,0,0,1,-32,-32A8,8,0,0,1,72,152Z'),
    'sopka': ('M96,112H160L216,212H40Z', 'M89,108.100A8,8,0,0,1,96,104H160a8,8,0,0,1,7,4.100l56,100A8,8,0,0,1,216,220H40a8,8,0,0,1,-7,-11.900ZM100.700,120L53.600,204H202.400L155.300,120ZM120,40a8,8,0,0,1,16,0V80a8,8,0,0,1,-16,0ZM78.300,50.300a8,8,0,0,1,11.400,0l20,24a8,8,0,0,1,-12.300,10.300l-20,-24A8,8,0,0,1,78.300,50.300ZM177.700,50.300a8,8,0,0,1,1,10.300l-20,24a8,8,0,0,1,-12.300,-10.300l20,-24A8,8,0,0,1,177.700,50.300ZM128,132a8,8,0,0,1,8,8v20a8,8,0,0,1,-16,0V140A8,8,0,0,1,128,132Z'),
    'zpet': ('M192,40V216L56,128Z', 'M196,33a8,8,0,0,1,4,7V216a8,8,0,0,1-12.300,6.700l-136,-88a8,8,0,0,1,0,-13.400l136,-88A8,8,0,0,1,196,33ZM184,54.700L70.700,128L184,201.300Z'),
}


# spirální galaxie: dvě ramena logaritmické spirály, která se ke konci zužují, a jádro
def rameno(f0):
    import math

    A, B = [], []
    for i in range(49):
        u = i / 48
        t = 0.35 + u * 3.55
        r = 24 + 70 * u**0.9
        w = 10.5 * (1 - 0.72 * u)
        for L, z in ((A, 1), (B, -1)):
            L.append((128 + (r + z * w) * math.cos(f0 + t) * 1.12, 128 + (r + z * w) * math.sin(f0 + t) * 0.86))
    P = A + B[::-1]
    return 'M' + 'L'.join('%.1f,%.1f' % p for p in P) + 'Z'


V['galaxie'] = ('M128,34C190,34,236,76,236,128S190,222,128,222S20,180,20,128S66,34,128,34Z', kr(128, 128, 22) + rameno(0) + rameno(3.14159) + kr(48, 66, 7) + kr(208, 190, 7) + kr(196, 52, 5))
# kresby z tahů: lomené čáry a oblouky → obrys tahu 16 jednotek se zaoblenými konci
def tah(*cary, w=8):
    from shapely.geometry import LineString
    from shapely.ops import unary_union

    g = unary_union([LineString(c).buffer(w, quad_segs=10) for c in cary])
    o = ''
    for q in getattr(g, 'geoms', [g]):
        for r in [q.exterior] + list(q.interiors):
            o += 'M' + 'L'.join('%.1f,%.1f' % p for p in list(r.coords)[:-1]) + 'Z'
    return o


def obl(cx, cy, r, a, b, n=24):
    import math

    return [(cx + r * math.cos(math.radians(a + (b - a) * i / n)), cy + r * math.sin(math.radians(a + (b - a) * i / n))) for i in range(n + 1)]


V['dioda'] = ('M88,112a40,40,0,0,1,80,0v44H88Z', tah([(88, 156), (88, 112)] + obl(128, 112, 40, 180, 360) + [(168, 112), (168, 156)], [(72, 156), (184, 156)], [(108, 156), (108, 224)], [(148, 156), (148, 208)], [(196, 76), (220, 60)], [(204, 112), (232, 112)], [(60, 76), (36, 60)], [(52, 112), (24, 112)]))
V['konvice'] = ('M76,76H156L172,204H60Z', tah([(76, 76), (156, 76), (172, 204), (60, 204), (76, 76)], [(73, 100), (36, 84), (52, 130), (68, 146)], [(100, 76), (100, 56), (132, 56), (132, 76)], [(160, 96), (196, 96), (212, 112), (212, 160), (196, 176), (170, 176)], [(84, 164), (148, 164)]))
V['nov'] = (kr(128, 128, 92), mk(128, 128, 92))
V['uplnek'] = (kr(128, 128, 84) + kd(100, 100, 18) + kd(160, 144, 25) + kd(102, 168, 11) + kd(156, 84, 9), mk(128, 128, 92, 6))
V['ctvrt'] = ('M128,42a86,86,0,0,0,0,172Z', mk(128, 128, 92, 6))
V['ctvrt2'] = ('M128,42a86,86,0,0,1,0,172Z', mk(128, 128, 92, 6))
V['srpek'] = ('M128,42a86,86,0,0,0,0,172c-32,-22,-50,-51,-50,-86S96,64,128,42Z', mk(128, 128, 92, 6))
V['srpek2'] = ('M128,42a86,86,0,0,1,0,172c32,-22,50,-51,50,-86S160,64,128,42Z', mk(128, 128, 92, 6))
V['dorust'] = ('M128,42a86,86,0,0,1,0,172c-32,-22,-50,-51,-50,-86S96,64,128,42Z', mk(128, 128, 92, 6))
V['couva'] = ('M128,42a86,86,0,0,0,0,172c32,-22,50,-51,50,-86S160,64,128,42Z', mk(128, 128, 92, 6))
# krytí výplně: osvětlená část Měsíce musí být plná; čárové značky jsou bez výplně
KRYTI = {k: 0.92 for k in ('*uplnek', '*ctvrt', '*ctvrt2', '*srpek', '*srpek2', '*dorust', '*couva')}
BEZ = {'x', 'check', 'hash', 'caret-up', 'caret-down', 'corners-out', 'arrows-in-simple', 'list', 'key-return', 'arrow-clockwise', 'arrows-clockwise', 'arrow-u-up-left', 'wind', 'waves'}


def glyf(d):
    p = TTGlyphPen(None)
    parse_path(d, TransformPen(Cu2QuPen(p, 1.0, reverse_direction=True), (K, 0, 0, -K, (SIRKA - 256 * K) / 2, 256 * K + POSUN)))
    return p.glyph()


def cesty(jm):
    if jm[0] == '*':
        return V[jm[1:]]
    s = open(f'{ASSETS}/duotone/{jm}-duotone.svg').read()
    v, k = '', ''
    for m in re.finditer(r'<path([^>]*)/?>', s):
        d = re.search(r'\bd="([^"]+)"', m.group(1)).group(1)
        if 'opacity' in m.group(1):
            v += d
        else:
            k += d
    return v, k


G, cmap, colr, adv = ['.notdef'], {}, {}, {}
gl = {'.notdef': TTGlyphPen(None).glyph()}
hot = {}
for z, jm in M.items():
    cp = ord(z)
    if jm in hot:
        cmap[cp] = hot[jm]
        continue
    v, k = cesty(jm)
    if jm in BEZ:
        v = ''
    n = 'i%04x' % cp
    G += [n, n + '.v']
    gl[n], gl[n + '.v'] = glyf(k), glyf(v) if v else TTGlyphPen(None).glyph()
    cmap[cp] = hot[jm] = n
    FG = lambda a: {'Format': 2, 'PaletteIndex': 0xFFFF, 'Alpha': a}  # PaintSolid v barvě textu
    vr = ([{'Format': 10, 'Glyph': n + '.v', 'Paint': FG(KRYTI.get(jm, 0.26))}] if v else []) + [{'Format': 10, 'Glyph': n, 'Paint': FG(1.0)}]
    colr[n] = {'Format': 1, 'Layers': vr}  # PaintColrLayers

f = FontBuilder(EM, isTTF=True)
f.setupGlyphOrder(G)
f.setupCharacterMap(cmap)
f.setupGlyf(gl)
f.setupHorizontalMetrics({g: (SIRKA if g != '.notdef' else 600, 0) for g in G})
# svislá míra jako u běžného písma, aby ikona nezvětšila řádek
f.setupHorizontalHeader(ascent=905, descent=-212)
f.setupNameTable({'familyName': 'S200 Ikony', 'styleName': 'Regular', 'copyright': 'Phosphor Icons (MIT) a vlastní kresby, Soustava 200'})
f.setupOS2(sTypoAscender=905, sTypoDescender=-212, sTypoLineGap=0, usWinAscent=1000, usWinDescent=260)
f.setupPost()
from fontTools.colorLib.builder import buildCPAL

f.font['CPAL'] = buildCPAL([[(1, 1, 1, 1)]])
f.font['COLR'] = buildCOLR(colr, version=1, glyphMap=f.font.getReverseGlyphMap())
# lsb podle skutečných obrysů
for g in G:
    q = f.font['glyf'][g]
    f.font['hmtx'][g] = (f.font['hmtx'][g][0], getattr(q, 'xMin', 0) or 0)
f.font.flavor = 'woff2'
f.save(OUT)
import os

print(len(M), 'znaků,', len(colr), 'ikon,', os.path.getsize(OUT), 'B')
print('U+' + ', U+'.join('%X' % c for c in sorted(cmap)))
# seznam znaků pro zkoušku (test:fakta hlídá, že texty nepoužívají ikonu, kterou písmo nemá)
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'znaky.txt'), 'w', encoding='utf-8').write(''.join(chr(c) for c in sorted(cmap) if c > 0x2000) + '\n')

"""Předloha dřív než vlastní model: hledání v 708 tisících volně použitelných 3D modelech (Objaverse 1.0, Hugging Face).
python3 -I tools/predlohy/hledej.py index                      jednou: přehled jmen a licencí (cc0, by) do /tmp/predlohy
python3 -I tools/predlohy/hledej.py najdi 'regulární výraz' ['vynechat']   kód, licence, oblíbenost, plochy, jméno, autor, adresa
python3 -I tools/predlohy/hledej.py stahni kód …                GLB do /tmp/predlohy/glb (po jednom, s pauzou při 429)
python3 -I tools/predlohy/hledej.py nahled kód …                tři pohledy na model (Blender Workbench) a mřížka
Další ověřené zdroje: 3d-api.si.edu (Smithsonian, CC0), download.blender.org/demo/asset-bundles (lidské postavy, CC0),
PhyloPic (siluety), Poly Haven (povrchy). Autor, licence a adresa použitého modelu patří do zdroje/ILUSTRACE.md a CREDITS.md."""
import concurrent.futures as cf
import glob
import gzip
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

D = '/tmp/predlohy'
HF = 'https://huggingface.co/datasets/allenai/objaverse/resolve/main/'


def cti(u):
    for k in range(6):
        try:
            return urllib.request.urlopen(HF + u, timeout=280).read()
        except urllib.error.HTTPError as e:
            if e.code != 429:
                raise
            time.sleep(20 * (k + 1))
    raise SystemExit('server dál odmítá (429), zkus později')


def index():
    os.makedirs(D + '/index', exist_ok=True)

    def jeden(i):
        f = f'{D}/index/{i:03d}.json'
        if os.path.exists(f):
            return
        d = json.loads(gzip.decompress(cti(f'metadata/000-{i:03d}.json.gz')))
        o = [[u, m.get('name', '')[:90], m['license'], (m.get('user') or {}).get('displayName', '')[:40], m.get('faceCount'), m.get('likeCount') or 0, [t.get('name', '') for t in m.get('tags', [])][:12], m.get('viewerUrl', '')] for u, m in d.items() if m.get('license') in ('cc0', 'by')]
        json.dump(o, open(f, 'w'))

    with cf.ThreadPoolExecutor(2) as ex:
        list(ex.map(jeden, range(160)))
    open(D + '/cesty.json.gz', 'wb').write(cti('object-paths.json.gz'))


def najdi(v, n=None, kolik=40):
    V, N = re.compile(v, re.I), n and re.compile(n, re.I)
    o = [r for f in sorted(glob.glob(D + '/index/*.json')) for r in json.load(open(f)) if V.search(r[1] + ' ' + ' '.join(r[6])) and not (N and N.search(r[1]))]
    print(len(o))
    for r in sorted(o, key=lambda r: -r[5])[:kolik]:
        print(r[0], r[2], r[5], r[4], '|', r[1], '|', r[3], '|', r[7])


def stahni(*kody):
    P = json.load(gzip.open(D + '/cesty.json.gz'))
    os.makedirs(D + '/glb', exist_ok=True)
    for u in kody:
        f = f'{D}/glb/{u}.glb'
        if not os.path.exists(f):
            open(f, 'wb').write(cti(P[u]))
        print(u, os.path.getsize(f) // 1024, 'kB')


def nahled(*kody):
    import bpy
    import numpy as np
    from mathutils import Vector

    for u in kody:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_scene.gltf(filepath=f'{D}/glb/{u}.glb')
        sc = bpy.context.scene
        ob = [o for o in sc.objects if o.type == 'MESH']
        bpy.context.view_layer.update()
        P = np.array([o.matrix_world @ Vector(c) for o in ob for c in o.bound_box])
        a, b = P.min(0), P.max(0)
        c, R = Vector((a + b) / 2), float(np.linalg.norm(b - a)) / 2
        sc.render.engine = 'BLENDER_WORKBENCH'
        sc.display.shading.color_type = 'TEXTURE'
        sc.display.shading.show_cavity = True
        sc.render.resolution_x = sc.render.resolution_y = 330
        cam = bpy.data.objects.new('c', bpy.data.cameras.new('c'))
        sc.collection.objects.link(cam)
        sc.camera = cam
        cam.data.lens, cam.data.clip_end, cam.data.clip_start = 70, R * 50, R * 0.01
        for i, d in enumerate(((0.3, -1, 0.25), (1, 0.25, 0.25), (-0.5, 0.9, 0.35))):
            d = Vector(d).normalized()
            cam.location = c + d * R * 3.9
            cam.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
            sc.render.filepath = f'{D}/glb/{u}_{i}.png'
            bpy.ops.render.render(write_still=True)
        print(u, (b - a).round(3), sum(len(o.data.polygons) for o in ob))


if __name__ == '__main__':
    PRIKAZ = dict(index=index, najdi=najdi, stahni=stahni, nahled=nahled)
    if len(sys.argv) < 2:
        print(__doc__)
    elif sys.argv[1] in PRIKAZ:
        PRIKAZ[sys.argv[1]](*sys.argv[2:])
    else:
        najdi(*sys.argv[1:])  # samotné slovo = hledání

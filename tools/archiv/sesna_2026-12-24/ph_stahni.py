"""ph.py <2k|1k|4k> model … – stáhne model z Poly Haven (gltf) do /tmp/ph/<jm>/"""
import json, sys, os, urllib.request as U
r=sys.argv[1]
def cti(u): return U.urlopen(U.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=120).read()
for jm in sys.argv[2:]:
    d=json.loads(cti('https://api.polyhaven.com/files/'+jm)); g=d['gltf'][r]['gltf']; ven='/tmp/ph/'+jm; os.makedirs(ven,exist_ok=True); s=0
    open(f'{ven}/{jm}.gltf','wb').write(cti(g['url']))
    for k,v in g['include'].items():
        os.makedirs(os.path.dirname(f'{ven}/{k}'),exist_ok=True); b=cti(v['url']); s+=len(b); open(f'{ven}/{k}','wb').write(b)
    print(jm,s//1024,'kB')

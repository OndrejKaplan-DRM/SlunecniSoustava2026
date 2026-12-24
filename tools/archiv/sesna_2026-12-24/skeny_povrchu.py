import json,os,sys,urllib.request,subprocess
D='/tmp/g3/tx/src'
def get(u,p):
    if os.path.exists(p) and os.path.getsize(p)>1000: return
    subprocess.run(['curl','-s','-m','120','-A','Mozilla/5.0','-o',p,u],check=True)
for a in sys.argv[1:]:
    j=f'{D}/{a}.json'; get(f'https://api.polyhaven.com/files/{a}',j)
    d=json.load(open(j)); i=f'{D}/{a}_info.json'; get(f'https://api.polyhaven.com/info/{a}',i); inf=json.load(open(i))
    out=[]
    for k,z in (('Diffuse','d'),('nor_gl','n'),('Rough','r'),('AO','a'),('Displacement','h')):
        if k in d:
            f=d[k]['1k']; q=f.get('jpg') or f.get('png'); u=q['url']; p=f'{D}/{a}_{z}.'+u.rsplit('.',1)[1]; get(u,p); out.append((z,os.path.getsize(p)))
    print(a,inf.get('authors'),inf.get('dimensions'),out)
